from fastapi import APIRouter, HTTPException
from app.models.schemas import RegisteredModel
from app.services import mlflow_service

router = APIRouter(prefix="/models", tags=["models"])


@router.get("", response_model=list[RegisteredModel])
def list_models():
    return mlflow_service.list_models()


@router.get("/{name}", response_model=RegisteredModel)
def get_model(name: str):
    model = mlflow_service.get_model(name)
    if not model:
        raise HTTPException(status_code=404, detail=f"Model '{name}' not found")
    return model
