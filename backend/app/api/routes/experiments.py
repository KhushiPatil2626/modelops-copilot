from fastapi import APIRouter, HTTPException
from app.models.schemas import Experiment, Run, MetricPoint
from app.services import mlflow_service

router = APIRouter(tags=["experiments"])


@router.get("/experiments", response_model=list[Experiment])
def list_experiments():
    return mlflow_service.list_experiments()


@router.get("/experiments/{experiment_id}/runs", response_model=list[Run])
def list_runs(experiment_id: str):
    return mlflow_service.list_runs(experiment_id)


@router.get("/runs/{run_id}/metrics/{metric_key}", response_model=list[MetricPoint])
def get_metric_history(run_id: str, metric_key: str):
    return mlflow_service.get_metric_history(run_id, metric_key)
