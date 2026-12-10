from fastapi import APIRouter
from app.models.schemas import DashboardStats
from app.services import mlflow_service

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats", response_model=DashboardStats)
def get_stats():
    return mlflow_service.get_dashboard_stats()
