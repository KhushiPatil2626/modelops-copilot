"""
MLflow service: attempts to use real MLflow tracking server.
Falls back to demo data if unavailable or USE_DEMO_DATA=true.
"""
from __future__ import annotations
import os
import logging
from app.models.schemas import RegisteredModel, Experiment, Run, MetricPoint, DashboardStats
from app.services.demo_data import (
    DEMO_MODELS, DEMO_EXPERIMENTS, DEMO_RUNS,
    get_demo_dashboard_stats, get_demo_metric_history,
)

logger = logging.getLogger(__name__)


def _use_demo() -> bool:
    if os.getenv("USE_DEMO_DATA", "true").lower() == "true":
        return True
    if not os.getenv("MLFLOW_TRACKING_URI", "").strip():
        return True
    return False


def _get_mlflow_client():
    import mlflow
    uri = os.getenv("MLFLOW_TRACKING_URI", "http://localhost:5000")
    mlflow.set_tracking_uri(uri)
    from mlflow.tracking import MlflowClient
    return MlflowClient()


# ─── Models ───────────────────────────────────────────────────────────────────

def list_models() -> list[RegisteredModel]:
    if _use_demo():
        return DEMO_MODELS
    try:
        client = _get_mlflow_client()
        raw = client.search_registered_models()
        result = []
        for rm in raw:
            versions = []
            for v in rm.latest_versions:
                metrics: dict[str, float] = {}
                try:
                    run = client.get_run(v.run_id)
                    metrics = {k: float(val) for k, val in run.data.metrics.items()}
                except Exception:
                    pass
                versions.append(RegisteredModel(
                    version=v.version,
                    status=v.current_stage,
                    run_id=v.run_id,
                    created_at=_ms_to_iso(v.creation_timestamp),
                    metrics=metrics,
                    tags={t.key: t.value for t in v.tags},
                ))
            result.append(RegisteredModel(
                name=rm.name,
                description=rm.description or "",
                latest_versions=versions,
                created_at=_ms_to_iso(rm.creation_timestamp),
                updated_at=_ms_to_iso(rm.last_updated_timestamp),
                tags={t.key: t.value for t in rm.tags},
            ))
        return result
    except Exception as e:
        logger.warning(f"MLflow unavailable, using demo data: {e}")
        return DEMO_MODELS


def get_model(name: str) -> RegisteredModel | None:
    if _use_demo():
        return next((m for m in DEMO_MODELS if m.name == name), None)
    try:
        models = list_models()
        return next((m for m in models if m.name == name), None)
    except Exception:
        return next((m for m in DEMO_MODELS if m.name == name), None)


# ─── Experiments ──────────────────────────────────────────────────────────────

def list_experiments() -> list[Experiment]:
    if _use_demo():
        return DEMO_EXPERIMENTS
    try:
        client = _get_mlflow_client()
        raw = client.search_experiments()
        return [
            Experiment(
                experiment_id=e.experiment_id,
                name=e.name,
                artifact_location=e.artifact_location or "",
                lifecycle_stage=e.lifecycle_stage,
                tags={t.key: t.value for t in e.tags},
            )
            for e in raw
        ]
    except Exception as e:
        logger.warning(f"MLflow unavailable, using demo data: {e}")
        return DEMO_EXPERIMENTS


def list_runs(experiment_id: str) -> list[Run]:
    if _use_demo():
        return DEMO_RUNS.get(experiment_id, [])
    try:
        client = _get_mlflow_client()
        raw = client.search_runs(experiment_ids=[experiment_id])
        result = []
        for r in raw:
            result.append(Run(
                run_id=r.info.run_id,
                experiment_id=r.info.experiment_id,
                status=r.info.status,
                start_time=_ms_to_iso(r.info.start_time),
                end_time=_ms_to_iso(r.info.end_time) if r.info.end_time else None,
                metrics={k: float(v) for k, v in r.data.metrics.items()},
                params=dict(r.data.params),
                tags={k: v for k, v in r.data.tags.items() if not k.startswith("mlflow.")},
                artifact_uri=r.info.artifact_uri or "",
            ))
        return result
    except Exception as e:
        logger.warning(f"MLflow unavailable, using demo data: {e}")
        return DEMO_RUNS.get(experiment_id, [])


def get_metric_history(run_id: str, metric_key: str) -> list[MetricPoint]:
    if _use_demo():
        return get_demo_metric_history(run_id, metric_key)
    try:
        client = _get_mlflow_client()
        raw = client.get_metric_history(run_id, metric_key)
        return [MetricPoint(step=m.step, value=m.value, timestamp=m.timestamp) for m in raw]
    except Exception:
        return get_demo_metric_history(run_id, metric_key)


# ─── Dashboard ────────────────────────────────────────────────────────────────

def get_dashboard_stats() -> DashboardStats:
    if _use_demo():
        return get_demo_dashboard_stats()
    try:
        models = list_models()
        experiments = list_experiments()
        all_runs = []
        for exp in experiments:
            all_runs.extend(list_runs(exp.experiment_id))
        finished = [r for r in all_runs if r.status == "FINISHED"]
        best_acc = max((r.metrics.get("accuracy", 0) for r in finished), default=0.0)
        return DashboardStats(
            total_models=len(models),
            total_experiments=len(experiments),
            total_runs=len(all_runs),
            active_deployments=sum(
                1 for m in models for v in m.latest_versions if v.status == "Production"
            ),
            best_accuracy=round(best_acc, 4),
            runs_this_week=len(all_runs),
        )
    except Exception as e:
        logger.warning(f"Stats fallback to demo: {e}")
        return get_demo_dashboard_stats()


# ─── Helpers ──────────────────────────────────────────────────────────────────

def _ms_to_iso(ms: int | None) -> str:
    if not ms:
        return ""
    from datetime import datetime, timezone
    return datetime.fromtimestamp(ms / 1000, tz=timezone.utc).isoformat().replace("+00:00", "Z")
