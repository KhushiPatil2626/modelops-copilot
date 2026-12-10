from __future__ import annotations
from typing import Any
from pydantic import BaseModel, Field
from datetime import datetime


# ─── Model Registry ───────────────────────────────────────────────────────────

class ModelVersion(BaseModel):
    version: str
    status: str = "None"
    run_id: str = ""
    created_at: str
    metrics: dict[str, float] = Field(default_factory=dict)
    tags: dict[str, str] = Field(default_factory=dict)


class RegisteredModel(BaseModel):
    name: str
    description: str = ""
    latest_versions: list[ModelVersion] = Field(default_factory=list)
    created_at: str
    updated_at: str
    tags: dict[str, str] = Field(default_factory=dict)


# ─── Experiments ──────────────────────────────────────────────────────────────

class Experiment(BaseModel):
    experiment_id: str
    name: str
    artifact_location: str = ""
    lifecycle_stage: str = "active"
    tags: dict[str, str] = Field(default_factory=dict)


class RunMetrics(BaseModel):
    accuracy: float | None = None
    f1_score: float | None = None
    precision: float | None = None
    recall: float | None = None
    loss: float | None = None
    val_accuracy: float | None = None
    val_loss: float | None = None

    model_config = {"extra": "allow"}


class Run(BaseModel):
    run_id: str
    experiment_id: str
    status: str = "FINISHED"
    start_time: str
    end_time: str | None = None
    metrics: dict[str, float] = Field(default_factory=dict)
    params: dict[str, str] = Field(default_factory=dict)
    tags: dict[str, str] = Field(default_factory=dict)
    artifact_uri: str = ""


class MetricPoint(BaseModel):
    step: int
    value: float
    timestamp: int


# ─── Dashboard ────────────────────────────────────────────────────────────────

class DashboardStats(BaseModel):
    total_models: int
    total_experiments: int
    total_runs: int
    active_deployments: int
    best_accuracy: float
    runs_this_week: int


# ─── Chat ─────────────────────────────────────────────────────────────────────

class ChatRequest(BaseModel):
    message: str
    conversation_id: str | None = None


class ChatResponse(BaseModel):
    reply: str
    conversation_id: str


# ─── Deploy ───────────────────────────────────────────────────────────────────

class DeployRequest(BaseModel):
    model_name: str
    version: str
    mode: str = "demo"  # "demo" | "real"
    port: int | None = None


class DeployResult(BaseModel):
    success: bool
    mode: str
    endpoint: str | None = None
    container_id: str | None = None
    message: str
