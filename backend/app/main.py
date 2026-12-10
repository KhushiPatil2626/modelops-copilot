from __future__ import annotations
import os
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s — %(message)s",
)

from app.api.routes import dashboard, models, experiments, chat, deploy, pipeline

app = FastAPI(
    title="ModelOps Copilot API",
    description="AI-powered MLOps platform backend",
    version="0.1.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

# ─── CORS ─────────────────────────────────────────────────────────────────────
# Always allow localhost for development.
# Add FRONTEND_URL env var in production (e.g. https://modelops-copilot.vercel.app)
_default_origins = [
    "http://localhost:5173",
    "http://localhost:4173",
    "http://localhost:3000",
]

_extra = os.getenv("FRONTEND_URL", "").strip()
origins: list[str] = _default_origins + ([_extra] if _extra else [])

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ──────────────────────────────────────────────────────────────────
app.include_router(dashboard.router, prefix="/api")
app.include_router(models.router,    prefix="/api")
app.include_router(experiments.router, prefix="/api")
app.include_router(chat.router,      prefix="/api")
app.include_router(deploy.router,    prefix="/api")
app.include_router(pipeline.router,  prefix="/api")


@app.get("/api/health")
def health():
    demo = os.getenv("USE_DEMO_DATA", "true").lower() == "true"
    mlflow_uri = os.getenv("MLFLOW_TRACKING_URI", "") or "not configured"
    return {
        "status": "ok",
        "demo_mode": demo,
        "mlflow_uri": mlflow_uri if not demo else "demo",
        "llm_provider": os.getenv("LLM_PROVIDER", "openai"),
        "llm_configured": bool(
            os.getenv("OPENAI_API_KEY", "").strip() or
            os.getenv("GOOGLE_API_KEY", "").strip()
        ),
    }
