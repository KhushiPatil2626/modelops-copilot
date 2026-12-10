"""
Realistic demo data returned when MLflow is unavailable or USE_DEMO_DATA=true.
All data is seeded deterministically so the UI always looks populated.
"""
from __future__ import annotations
import random
from datetime import datetime, timedelta
from app.models.schemas import (
    RegisteredModel, ModelVersion, Experiment, Run, DashboardStats, MetricPoint
)

_rng = random.Random(42)


def _iso(days_ago: float = 0, hours_ago: float = 0) -> str:
    dt = datetime.utcnow() - timedelta(days=days_ago, hours=hours_ago)
    return dt.isoformat() + "Z"


# ─── Models ───────────────────────────────────────────────────────────────────

DEMO_MODELS: list[RegisteredModel] = [
    RegisteredModel(
        name="sentiment-classifier",
        description="BERT-based sentiment analysis for product reviews",
        created_at=_iso(45),
        updated_at=_iso(0.1),
        tags={"team": "nlp", "domain": "text"},
        latest_versions=[
            ModelVersion(version="3", status="Production", run_id="a1b2c3d4",
                         created_at=_iso(1), metrics={"accuracy": 0.934, "f1_score": 0.931, "precision": 0.928, "recall": 0.934}),
            ModelVersion(version="2", status="Staging", run_id="e5f6g7h8",
                         created_at=_iso(5), metrics={"accuracy": 0.912, "f1_score": 0.909, "precision": 0.907, "recall": 0.912}),
            ModelVersion(version="1", status="Archived", run_id="i9j0k1l2",
                         created_at=_iso(20), metrics={"accuracy": 0.887, "f1_score": 0.882}),
        ],
    ),
    RegisteredModel(
        name="fraud-detector-v3",
        description="XGBoost ensemble for real-time transaction fraud detection",
        created_at=_iso(30),
        updated_at=_iso(0.5),
        tags={"team": "fintech", "domain": "tabular"},
        latest_versions=[
            ModelVersion(version="2", status="Production", run_id="m3n4o5p6",
                         created_at=_iso(2), metrics={"accuracy": 0.978, "f1_score": 0.961, "precision": 0.974, "recall": 0.949}),
            ModelVersion(version="1", status="Archived", run_id="q7r8s9t0",
                         created_at=_iso(15), metrics={"accuracy": 0.953, "f1_score": 0.941}),
        ],
    ),
    RegisteredModel(
        name="churn-predictor",
        description="Gradient boosted tree model for customer churn prediction",
        created_at=_iso(60),
        updated_at=_iso(3),
        tags={"team": "growth", "domain": "tabular"},
        latest_versions=[
            ModelVersion(version="4", status="Staging", run_id="u1v2w3x4",
                         created_at=_iso(3), metrics={"accuracy": 0.891, "f1_score": 0.874, "recall": 0.869}),
            ModelVersion(version="3", status="Production", run_id="y5z6a7b8",
                         created_at=_iso(10), metrics={"accuracy": 0.876, "f1_score": 0.861}),
        ],
    ),
    RegisteredModel(
        name="image-resnet50",
        description="ResNet-50 fine-tuned on custom product image classification dataset",
        created_at=_iso(25),
        updated_at=_iso(6),
        tags={"team": "cv", "domain": "image", "framework": "pytorch"},
        latest_versions=[
            ModelVersion(version="1", status="Staging", run_id="c9d0e1f2",
                         created_at=_iso(6), metrics={"accuracy": 0.923, "loss": 0.241, "val_accuracy": 0.901}),
        ],
    ),
    RegisteredModel(
        name="nlp-ner-bert",
        description="Named entity recognition using fine-tuned BERT",
        created_at=_iso(18),
        updated_at=_iso(2),
        tags={"team": "nlp", "domain": "text"},
        latest_versions=[
            ModelVersion(version="2", status="Production", run_id="g3h4i5j6",
                         created_at=_iso(2), metrics={"accuracy": 0.956, "f1_score": 0.948, "precision": 0.951, "recall": 0.945}),
            ModelVersion(version="1", status="Archived", run_id="k7l8m9n0",
                         created_at=_iso(12), metrics={"accuracy": 0.931, "f1_score": 0.924}),
        ],
    ),
    RegisteredModel(
        name="recommendation-engine",
        description="Collaborative filtering model for product recommendations",
        created_at=_iso(90),
        updated_at=_iso(14),
        tags={"team": "platform", "domain": "recommendation"},
        latest_versions=[
            ModelVersion(version="5", status="Production", run_id="o1p2q3r4",
                         created_at=_iso(14), metrics={"accuracy": 0.847, "f1_score": 0.831}),
        ],
    ),
    RegisteredModel(
        name="anomaly-detector",
        description="Isolation forest for infrastructure anomaly detection",
        created_at=_iso(40),
        updated_at=_iso(8),
        tags={"team": "platform", "domain": "timeseries"},
        latest_versions=[
            ModelVersion(version="2", status="Staging", run_id="s5t6u7v8",
                         created_at=_iso(8), metrics={"accuracy": 0.912, "precision": 0.934, "recall": 0.891}),
        ],
    ),
    RegisteredModel(
        name="price-forecaster",
        description="LSTM-based time series model for dynamic price forecasting",
        created_at=_iso(55),
        updated_at=_iso(20),
        tags={"team": "pricing", "domain": "timeseries", "framework": "tensorflow"},
        latest_versions=[
            ModelVersion(version="3", status="None", run_id="w9x0y1z2",
                         created_at=_iso(20), metrics={"loss": 0.034, "val_loss": 0.041}),
        ],
    ),
]


# ─── Experiments ──────────────────────────────────────────────────────────────

DEMO_EXPERIMENTS: list[Experiment] = [
    Experiment(experiment_id="1", name="sentiment-classification-v3", lifecycle_stage="active",
               artifact_location="mlflow-artifacts:/1", tags={"project": "nlp"}),
    Experiment(experiment_id="2", name="fraud-detection-xgb", lifecycle_stage="active",
               artifact_location="mlflow-artifacts:/2", tags={"project": "fintech"}),
    Experiment(experiment_id="3", name="churn-prediction-gbm", lifecycle_stage="active",
               artifact_location="mlflow-artifacts:/3"),
    Experiment(experiment_id="4", name="image-classification-resnet", lifecycle_stage="active",
               artifact_location="mlflow-artifacts:/4", tags={"framework": "pytorch"}),
    Experiment(experiment_id="5", name="ner-bert-finetune", lifecycle_stage="active",
               artifact_location="mlflow-artifacts:/5"),
    Experiment(experiment_id="6", name="price-forecasting-lstm", lifecycle_stage="deleted",
               artifact_location="mlflow-artifacts:/6"),
]


def _make_run(exp_id: str, run_index: int, days_ago: float,
              accuracy: float, f1: float, loss: float,
              params: dict, status: str = "FINISHED") -> Run:
    run_id = f"{'abcdef'[int(exp_id)-1]}{run_index:02d}{'0123456789abcdef'[run_index % 16]}"
    run_id = run_id.ljust(32, '0')
    return Run(
        run_id=run_id,
        experiment_id=exp_id,
        status=status,
        start_time=_iso(days_ago, 2),
        end_time=_iso(days_ago, 0) if status == "FINISHED" else None,
        metrics={
            "accuracy": round(accuracy, 4),
            "f1_score": round(f1, 4),
            "loss": round(loss, 4),
            "val_accuracy": round(accuracy - 0.015, 4),
            "val_loss": round(loss + 0.02, 4),
            "precision": round(accuracy + 0.003, 4),
            "recall": round(f1 - 0.005, 4),
        },
        params=params,
        artifact_uri=f"mlflow-artifacts:/{exp_id}/runs/{run_id}/artifacts",
    )


DEMO_RUNS: dict[str, list[Run]] = {
    "1": [
        _make_run("1", 1, 20, 0.871, 0.864, 0.342, {"lr": "1e-4", "batch_size": "32", "model": "bert-base"}),
        _make_run("1", 2, 15, 0.891, 0.884, 0.298, {"lr": "2e-5", "batch_size": "32", "model": "bert-base"}),
        _make_run("1", 3, 10, 0.908, 0.901, 0.261, {"lr": "2e-5", "batch_size": "64", "model": "bert-large"}),
        _make_run("1", 4, 5,  0.921, 0.916, 0.231, {"lr": "1e-5", "batch_size": "64", "model": "bert-large"}),
        _make_run("1", 5, 1,  0.934, 0.931, 0.198, {"lr": "5e-6", "batch_size": "64", "model": "bert-large", "warmup": "500"}),
    ],
    "2": [
        _make_run("2", 1, 25, 0.942, 0.921, 0.189, {"n_estimators": "100", "max_depth": "6"}),
        _make_run("2", 2, 18, 0.961, 0.944, 0.161, {"n_estimators": "200", "max_depth": "8"}),
        _make_run("2", 3, 10, 0.971, 0.953, 0.142, {"n_estimators": "300", "max_depth": "8", "subsample": "0.8"}),
        _make_run("2", 4, 2,  0.978, 0.961, 0.128, {"n_estimators": "500", "max_depth": "9", "subsample": "0.9"}),
    ],
    "3": [
        _make_run("3", 1, 30, 0.831, 0.814, 0.401, {"n_estimators": "50", "learning_rate": "0.1"}),
        _make_run("3", 2, 20, 0.854, 0.837, 0.374, {"n_estimators": "100", "learning_rate": "0.1"}),
        _make_run("3", 3, 10, 0.871, 0.856, 0.341, {"n_estimators": "200", "learning_rate": "0.05"}),
        _make_run("3", 4, 3,  0.891, 0.874, 0.312, {"n_estimators": "300", "learning_rate": "0.03"}),
    ],
    "4": [
        _make_run("4", 1, 15, 0.874, 0.861, 0.418, {"epochs": "10", "lr": "1e-3", "optimizer": "adam"}),
        _make_run("4", 2, 10, 0.901, 0.888, 0.321, {"epochs": "20", "lr": "5e-4", "optimizer": "adam"}),
        _make_run("4", 3, 6,  0.923, 0.911, 0.241, {"epochs": "30", "lr": "1e-4", "optimizer": "adamw"}),
    ],
    "5": [
        _make_run("5", 1, 14, 0.901, 0.891, 0.283, {"lr": "2e-5", "epochs": "3"}),
        _make_run("5", 2, 7,  0.931, 0.924, 0.241, {"lr": "1e-5", "epochs": "5"}),
        _make_run("5", 3, 2,  0.956, 0.948, 0.198, {"lr": "5e-6", "epochs": "8", "gradient_clip": "1.0"}),
    ],
    "6": [
        _make_run("6", 1, 50, 0.812, 0.794, 0.051, {"units": "64", "epochs": "20"}, "FAILED"),
        _make_run("6", 2, 40, 0.841, 0.829, 0.038, {"units": "128", "epochs": "30"}),
    ],
}


# ─── Dashboard stats ──────────────────────────────────────────────────────────

def get_demo_dashboard_stats() -> DashboardStats:
    all_runs = [r for runs in DEMO_RUNS.values() for r in runs]
    finished = [r for r in all_runs if r.status == "FINISHED"]
    best_acc = max((r.metrics.get("accuracy", 0) for r in finished), default=0.0)
    recent = [r for r in all_runs if _days_ago(r.start_time) <= 7]
    return DashboardStats(
        total_models=len(DEMO_MODELS),
        total_experiments=len(DEMO_EXPERIMENTS),
        total_runs=len(all_runs),
        active_deployments=3,
        best_accuracy=round(best_acc, 4),
        runs_this_week=len(recent),
    )


def _days_ago(iso: str) -> float:
    try:
        dt = datetime.fromisoformat(iso.replace("Z", "+00:00"))
        return (datetime.utcnow().replace(tzinfo=dt.tzinfo) - dt).total_seconds() / 86400
    except Exception:
        return 999


# ─── Metric history ───────────────────────────────────────────────────────────

def get_demo_metric_history(run_id: str, metric_key: str) -> list[MetricPoint]:
    """Generate synthetic per-step metric history for a run."""
    seed = sum(ord(c) for c in run_id + metric_key)
    rng = random.Random(seed)
    steps = 20
    points = []
    value = rng.uniform(0.5, 0.7) if "accuracy" in metric_key else rng.uniform(0.5, 1.0)
    for step in range(steps):
        noise = rng.gauss(0, 0.008)
        if "loss" in metric_key:
            value = max(0.01, value * 0.95 + noise)
        else:
            value = min(0.999, value + rng.uniform(0.005, 0.015) + noise)
        points.append(MetricPoint(step=step + 1, value=round(value, 5), timestamp=int(1_700_000_000 + step * 60)))
    return points
