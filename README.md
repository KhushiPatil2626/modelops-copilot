# ModelOps Copilot — AI DevOps for Machine Learning

> **College Project Competition Entry**
> A full-stack AI-powered MLOps platform that lets ML engineers manage models,
> track experiments, deploy, and diagnose issues using natural language.

---

## Problem Statement

Machine learning teams operate across dozens of tools — MLflow for tracking, Docker for
deployment, custom dashboards for monitoring. There is no single interface that lets an
engineer ask "why did accuracy drop?" or "deploy the best model" and get a meaningful,
data-backed answer. Context-switching between tools costs time and introduces errors,
especially during critical model releases.

---

## Proposed Solution

ModelOps Copilot is a unified AI command center for ML teams. It wraps your entire
ML infrastructure — model registry, experiment tracker, deployment system, monitoring —
behind a natural language interface powered by LangChain. Engineers can interact with
their models in plain English while the system executes the right backend operations.

**No API key required** — the system ships with a comprehensive rule-based fallback that
handles all demo commands without an LLM subscription.

---

## Features

| Feature | Description |
|---|---|
| **Dashboard** | Live KPI cards (models, runs, deployments), accuracy trend chart, top-model leaderboard, activity feed, inline AI command bar |
| **Model Registry** | 8 registered demo models with version history, accuracy metrics, stage badges, one-click deploy |
| **Experiments** | 6 experiments with run tables, trophy-highlighted best runs, metric comparison charts |
| **AI Copilot** | Full-page chat interface — 8 demo commands, YAML rendering, copy/download, no API key needed |
| **Simulated Deployment** | Deploy modal with Simulated/Docker modes, success state, endpoint display, Active Deployments tab |
| **Pipeline Studio** | AI-generated YAML pipeline configs, visual node diagram, copy and download |
| **Monitoring** | Latency/error rate charts, model health table, drift indicators, alert feed |
| **Settings** | LLM provider selector, notification toggles, appearance preferences |

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 5, TypeScript 5 |
| Styling | Tailwind CSS 3, custom dark-theme design system |
| Animations | Framer Motion |
| Charts | Recharts |
| UI Primitives | Radix UI (Tabs, Dialog, Select, ScrollArea) |
| Icons | Lucide React |
| Backend | Python 3.11, FastAPI 0.112 |
| AI / LLM | LangChain 0.2, OpenAI / Google Gemini (optional) |
| ML Tracking | MLflow 2.15 (optional — demo data used by default) |
| HTTP Client | Axios |
| Deployment | Render (backend), Vercel (frontend) |

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│   React SPA (Vite)                                          │
│   Dashboard · Models · Experiments · Copilot               │
│   Monitoring · Pipelines · Settings                        │
└──────────────────────┬──────────────────────────────────────┘
                       │  HTTP (Axios)  /api/*
                       │  dev: Vite proxy → localhost:8000
                       │  prod: VITE_API_BASE_URL env var
┌──────────────────────▼──────────────────────────────────────┐
│                   FastAPI Backend                            │
│                                                             │
│  /api/dashboard/stats    /api/models     /api/experiments   │
│  /api/chat               /api/deploy     /api/pipeline      │
│                                                             │
│  ┌─────────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │  LLM Service    │  │ MLflow Svc   │  │  Deploy Svc   │  │
│  │  LangChain +    │  │  Demo data   │  │  In-memory +  │  │
│  │  Rule fallback  │  │  or real     │  │  Docker SDK   │  │
│  └─────────────────┘  └──────────────┘  └───────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## Setup Instructions (Windows)

### Prerequisites

- **Node.js 18+** — https://nodejs.org
- **Python 3.11+** — https://python.org (check "Add to PATH" during install)
- Git

### 1. Clone the repository

```cmd
git clone https://github.com/your-username/modelops-copilot.git
cd modelops-copilot
```

### 2. Backend setup

```cmd
cd backend
copy .env.example .env
pip install -r requirements.txt
```

The `.env` file works out of the box for demo mode (no API key needed).

**Optional** — add an LLM key to `backend\.env` for full AI responses:
```
OPENAI_API_KEY=sk-...
```

Start the backend:
```cmd
uvicorn app.main:app --reload --port 8000
```

Verify: http://localhost:8000/api/health

### 3. Frontend setup

Open a **second** terminal:

```cmd
cd frontend
npm install
npm run dev
```

Open: **http://localhost:5173**

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check + config status |
| GET | `/api/dashboard/stats` | KPI summary |
| GET | `/api/models` | List all registered models |
| GET | `/api/models/{name}` | Get single model |
| GET | `/api/experiments` | List all experiments |
| GET | `/api/experiments/{id}/runs` | List runs for experiment |
| GET | `/api/runs/{run_id}/metrics/{key}` | Get metric history |
| POST | `/api/chat` | AI Copilot chat |
| POST | `/api/deploy` | Deploy a model (demo or Docker) |
| GET | `/api/deploy` | List active deployments |
| DELETE | `/api/deploy/{model}/{version}` | Undeploy |
| POST | `/api/pipeline` | Generate YAML pipeline config |
| GET | `/api/pipeline/{model_name}` | Generate pipeline via GET |

Interactive docs: http://localhost:8000/api/docs

---

## Demo Mode

Demo mode is **on by default**. All features work without any API keys:

- **Models/Experiments/Runs** — 8 models, 6 experiments, 22 runs (seeded demo data)
- **AI Copilot** — Comprehensive rule-based engine handles all 8 demo commands
- **Deployments** — Simulated mode records deployments in memory
- **Pipeline Studio** — Generates real YAML templates without LLM

**AI Copilot demo commands (no API key needed):**

| Command | What it does |
|---|---|
| `Show all registered models` | Lists 8 models with accuracy and stage |
| `Which model has the highest accuracy?` | Returns fraud-detector-v3 at 97.8% |
| `Compare sentiment-classifier v1 and v2` | Version comparison table |
| `Why did accuracy drop recently?` | Diagnostic analysis with run-level detail |
| `Deploy the latest model` | Returns best Staging candidate |
| `Show active deployments` | Lists Production models |
| `Generate an ML pipeline for sentiment-classifier` | Full YAML pipeline config |
| `Compare the last 3 runs` | Ranked run comparison |

---

## Deployment Instructions

### Backend → Render

1. Push code to GitHub
2. Create a new **Web Service** on https://render.com
3. Set **Root Directory** to `backend`
4. Set **Build Command**: `pip install -r requirements.txt`
5. Set **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
6. Add environment variables in Render dashboard:
   - `USE_DEMO_DATA` = `true`
   - `OPENAI_API_KEY` = your key (optional)
   - `FRONTEND_URL` = your Vercel URL (add after Step 2 of frontend deployment)

### Frontend → Vercel

1. Import the repository on https://vercel.com
2. Set **Root Directory** to `frontend`
3. Add environment variable:
   - `VITE_API_BASE_URL` = your Render backend URL (e.g. `https://modelops-copilot-api.onrender.com`)
4. Deploy — Vercel detects Vite automatically
5. Copy the Vercel deployment URL and set it as `FRONTEND_URL` in Render

The `frontend/vercel.json` handles SPA routing so all pages reload correctly.

### Local Docker (optional)

```cmd
cd docker
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- MLflow: http://localhost:5000

---

## Screenshots

> _Replace placeholders with actual screenshots before submission._

| Page | Screenshot |
|---|---|
| Dashboard — Command Center | `screenshots/dashboard.png` |
| AI Copilot — Pipeline Generation | `screenshots/copilot.png` |
| Model Registry — Deploy Modal | `screenshots/models-deploy.png` |
| Experiments — Metric Chart | `screenshots/experiments.png` |
| Pipeline Studio — YAML Output | `screenshots/pipelines.png` |
| Monitoring — Health Table | `screenshots/monitoring.png` |

---

## Future Scope

| Feature | Description |
|---|---|
| **Real MLflow integration** | Connect to a live MLflow tracking server |
| **Streaming Copilot responses** | Server-sent events for real-time token streaming |
| **GitHub Actions integration** | Auto-trigger pipelines on model code push |
| **Slack / Teams alerts** | Push monitoring alerts to team channels |
| **Model A/B testing** | Traffic splitting between model versions |
| **Cost tracking** | LLM API usage and infrastructure cost dashboard |
| **Multi-workspace** | Team collaboration with role-based access |

---

## Project Structure

```
modelops-copilot/
├── frontend/                   # React + Vite + TypeScript
│   ├── src/
│   │   ├── components/         # UI primitives + layout + deploy modal
│   │   ├── hooks/              # useModels, useExperiments, useDashboard
│   │   ├── lib/                # Axios API client, utilities
│   │   ├── pages/              # 7 pages: Dashboard, Models, Experiments,
│   │   │                       #  Copilot, Monitoring, Pipelines, Settings
│   │   └── types/              # Shared TypeScript interfaces
│   ├── vercel.json             # Vercel SPA routing
│   └── package.json
│
├── backend/                    # Python FastAPI
│   ├── app/
│   │   ├── api/routes/         # dashboard, models, experiments, chat,
│   │   │                       #  deploy, pipeline
│   │   ├── services/           # llm_service, mlflow_service, demo_data
│   │   └── models/schemas.py   # Pydantic models
│   ├── requirements.txt        # Full local dependencies
│   └── .env.example
│
├── docker/                     # Docker Compose setup
├── render.yaml                 # Render deployment config
└── README.md
```

---

## License

MIT — built for educational purposes as a college project.
