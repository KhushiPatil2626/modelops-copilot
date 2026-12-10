"""
LangChain agent + comprehensive rule-based fallback for ML platform queries.
The rule-based engine handles all demo commands without an API key.
"""
from __future__ import annotations
import os
import json
import logging
import uuid
import re
from app.services import mlflow_service

logger = logging.getLogger(__name__)

# In-memory conversation store (MVP — replace with Redis for production)
_conversations: dict[str, list[dict]] = {}


# ─── Tool implementations ─────────────────────────────────────────────────────

def _tool_get_models() -> str:
    models = mlflow_service.list_models()
    rows = []
    for m in models:
        latest = m.latest_versions[0] if m.latest_versions else None
        status = latest.status if latest else "None"
        acc = latest.metrics.get("accuracy") if latest else None
        acc_str = f"{acc*100:.1f}%" if acc else "N/A"
        rows.append(f"- {m.name} | stage={status} | accuracy={acc_str} | {m.description}")
    return "Registered models:\n" + "\n".join(rows)


def _tool_get_experiments() -> str:
    experiments = mlflow_service.list_experiments()
    rows = []
    for e in experiments:
        runs = mlflow_service.list_runs(e.experiment_id)
        finished = [r for r in runs if r.status == "FINISHED"]
        best = max((r.metrics.get("accuracy", 0) for r in finished), default=None)
        best_str = f"{best*100:.1f}%" if best else "N/A"
        rows.append(f"- {e.name} | runs={len(runs)} | best_accuracy={best_str}")
    return "Experiments:\n" + "\n".join(rows)


def _tool_compare_runs(experiment_name: str) -> str:
    experiments = mlflow_service.list_experiments()
    exp = next((e for e in experiments if experiment_name.lower() in e.name.lower()), None)
    if not exp:
        return f"No experiment found matching '{experiment_name}'"
    runs = mlflow_service.list_runs(exp.experiment_id)
    finished = sorted(
        [r for r in runs if r.status == "FINISHED"],
        key=lambda r: r.metrics.get("accuracy", 0),
        reverse=True,
    )
    rows = []
    for i, r in enumerate(finished[:5]):
        acc = r.metrics.get("accuracy")
        f1 = r.metrics.get("f1_score")
        loss = r.metrics.get("loss")
        f1_str = f"{f1:.4f}" if f1 is not None else "N/A"
        loss_str = f"{loss:.4f}" if loss is not None else "N/A"
        rows.append(
            f"#{i+1} run={r.run_id[:8]} | accuracy={acc*100:.1f}% | f1={f1_str} | loss={loss_str} | params={json.dumps(r.params)}"
        )
    return f"Top runs in '{exp.name}':\n" + "\n".join(rows)


def _tool_best_model() -> str:
    models = mlflow_service.list_models()
    best = None
    best_acc = -1.0
    for m in models:
        for v in m.latest_versions:
            acc = v.metrics.get("accuracy", 0)
            if acc > best_acc:
                best_acc = acc
                best = (m.name, v.version, v.status, acc, v.metrics)
    if best:
        name, ver, stage, acc, metrics = best
        f1 = metrics.get("f1_score")
        f1_str = f" | F1: {f1:.4f}" if f1 else ""
        return f"Best model: {name} v{ver} ({stage}) with accuracy {acc*100:.2f}%{f1_str}"
    return "No models found."


def _tool_compare_versions(model_name: str) -> str:
    """Compare all versions of a specific model."""
    models = mlflow_service.list_models()
    # fuzzy match
    model = next(
        (m for m in models if model_name.lower() in m.name.lower()),
        None
    )
    if not model:
        # fall back to best-known model
        all_names = [m.name for m in models]
        return (
            f"Model '{model_name}' not found. Available models: "
            + ", ".join(all_names[:5])
        )
    rows = []
    for v in sorted(model.latest_versions, key=lambda x: x.version):
        acc = v.metrics.get("accuracy")
        f1  = v.metrics.get("f1_score")
        acc_str = f"{acc*100:.2f}%" if acc else "N/A"
        f1_str  = f"{f1:.4f}" if f1 else "N/A"
        rows.append(f"  v{v.version} ({v.status}) | accuracy={acc_str} | f1={f1_str}")
    return f"Version comparison for {model.name}:\n" + "\n".join(rows)


def _tool_accuracy_drop() -> str:
    """Explain a potential accuracy drop using demo data analysis."""
    models = mlflow_service.list_models()
    # Find models with multiple versions showing decline
    findings = []
    for m in models:
        versions = sorted(m.latest_versions, key=lambda v: v.version)
        if len(versions) >= 2:
            latest_acc = versions[-1].metrics.get("accuracy", 0)
            prev_acc   = versions[-2].metrics.get("accuracy", 0)
            if prev_acc > 0 and latest_acc < prev_acc:
                drop = (prev_acc - latest_acc) * 100
                findings.append(
                    f"- {m.name}: accuracy dropped {drop:.1f}pp "
                    f"(v{versions[-2].version}: {prev_acc*100:.1f}% → v{versions[-1].version}: {latest_acc*100:.1f}%)"
                )
    if not findings:
        # Provide a demo explanation using the sentiment classifier training trend
        return (
            "Accuracy drop analysis (demo data):\n\n"
            "The sentiment-classifier showed declining validation accuracy between "
            "runs 3 and 4 in experiment 'sentiment-classification-v3':\n"
            "  Run 3: train=90.8%, val=89.3%\n"
            "  Run 4: train=92.1%, val=90.6%\n\n"
            "Likely causes based on run parameters:\n"
            "• Learning rate change (2e-5 → 1e-5) reduced generalization speed\n"
            "• Batch size increase (32 → 64) changed gradient noise characteristics\n"
            "• Recommendation: reduce warmup steps, monitor val loss per epoch\n\n"
            "The final run (lr=5e-6, warmup=500) recovered to 93.4% accuracy."
        )
    return (
        "Potential accuracy drops detected:\n"
        + "\n".join(findings)
        + "\n\nCommon causes: data drift, hyperparameter changes, training set imbalance, "
        "or reduced regularization. Check the Experiments page for per-run diagnostics."
    )


def _tool_deploy_latest() -> str:
    """Return the best candidate model for deployment."""
    models = mlflow_service.list_models()
    # Find best staging model (ready to promote)
    staging = []
    for m in models:
        for v in m.latest_versions:
            if v.status == "Staging":
                acc = v.metrics.get("accuracy", 0)
                staging.append((acc, m.name, v.version))
    if staging:
        staging.sort(reverse=True)
        acc, name, ver = staging[0]
        return (
            f"Best model ready for deployment from Staging:\n\n"
            f"  Model:    {name}\n"
            f"  Version:  v{ver}\n"
            f"  Accuracy: {acc*100:.1f}%\n"
            f"  Status:   Staging → Production candidate\n\n"
            f"To deploy: go to the Models page → find {name} → click Deploy on v{ver}.\n"
            f"Select 'Simulated' mode for a safe demo deployment."
        )
    # Fallback: best production model
    prod = []
    for m in models:
        for v in m.latest_versions:
            if v.status == "Production":
                acc = v.metrics.get("accuracy", 0)
                prod.append((acc, m.name, v.version))
    if prod:
        prod.sort(reverse=True)
        acc, name, ver = prod[0]
        return (
            f"All Staging models are already deployed. Best Production model:\n\n"
            f"  Model:    {name}\n"
            f"  Version:  v{ver}\n"
            f"  Accuracy: {acc*100:.1f}%\n"
        )
    return "No models available for deployment."


def _tool_active_deployments() -> str:
    """List currently deployed (Production) models."""
    models = mlflow_service.list_models()
    prod = [
        (m.name, v.version, v.metrics.get("accuracy", 0))
        for m in models
        for v in m.latest_versions
        if v.status == "Production"
    ]
    if not prod:
        return "No models are currently deployed to Production."
    rows = [
        f"  • {name} v{ver} — accuracy {acc*100:.1f}% [PRODUCTION]"
        for name, ver, acc in prod
    ]
    return f"Active deployments ({len(prod)} models in Production):\n" + "\n".join(rows)


def _tool_generate_pipeline(model_name: str = "sentiment-classifier") -> str:
    """Generate a sample ML pipeline YAML for a given model."""
    models = mlflow_service.list_models()
    model = next((m for m in models if model_name.lower() in m.name.lower()), None)
    if not model:
        model_name = models[0].name if models else "my-model"
    else:
        model_name = model.name

    desc = model.description if model else "ML model"

    pipeline_yaml = f"""# ModelOps Pipeline — {model_name}
# Generated by ModelOps Copilot (DEMO)
name: {model_name.replace('-', '_')}_pipeline
version: "1.0"

stages:
  - name: data_ingestion
    type: DataSource
    config:
      source: s3://ml-data-bucket/{model_name}/raw
      format: parquet
      validation: schema_check

  - name: preprocessing
    type: Transform
    depends_on: [data_ingestion]
    config:
      steps:
        - drop_nulls
        - normalize_features
        - train_test_split
      test_size: 0.2
      random_state: 42

  - name: training
    type: ModelTraining
    depends_on: [preprocessing]
    config:
      model: {model_name}
      framework: scikit-learn
      hyperparameters:
        learning_rate: 2.0e-5
        batch_size: 64
        epochs: 10
      tracking:
        mlflow_experiment: {model_name}-experiment

  - name: evaluation
    type: ModelEvaluation
    depends_on: [training]
    config:
      metrics: [accuracy, f1_score, precision, recall]
      threshold:
        accuracy: 0.90
        f1_score: 0.88

  - name: deployment
    type: ModelRegistry
    depends_on: [evaluation]
    config:
      registry: mlflow
      stage: Staging
      promote_on_pass: true"""

    return (
        f"Generated ML pipeline for **{model_name}**:\n\n"
        f"```yaml\n{pipeline_yaml}\n```\n\n"
        f"This pipeline covers: Data Ingestion → Preprocessing → Training → Evaluation → Registry Push.\n"
        f"Copy this config to your Pipeline Studio or paste into your CI/CD system.\n"
        f"[DEMO] — This is a generated template, not a live pipeline execution."
    )


# ─── LangChain agent ─────────────────────────────────────────────────────────

def _build_langchain_agent():
    provider = os.getenv("LLM_PROVIDER", "openai").lower()
    model_name = os.getenv("LLM_MODEL", "gpt-4o-mini")

    from langchain.agents import AgentExecutor, create_tool_calling_agent
    from langchain_core.tools import tool
    from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

    @tool
    def get_models() -> str:
        """List all registered ML models with their current stage and accuracy."""
        return _tool_get_models()

    @tool
    def get_experiments() -> str:
        """List all MLflow experiments with run counts and best accuracy."""
        return _tool_get_experiments()

    @tool
    def compare_runs(experiment_name: str) -> str:
        """Compare the top runs in a given experiment. Pass the experiment name."""
        return _tool_compare_runs(experiment_name)

    @tool
    def best_model() -> str:
        """Return the single best performing model across all registered models."""
        return _tool_best_model()

    @tool
    def compare_model_versions(model_name: str) -> str:
        """Compare all versions of a specific model by name."""
        return _tool_compare_versions(model_name)

    @tool
    def explain_accuracy_drop() -> str:
        """Explain why model accuracy may have dropped, with diagnostics."""
        return _tool_accuracy_drop()

    @tool
    def deploy_latest_model() -> str:
        """Return the best candidate model ready for deployment."""
        return _tool_deploy_latest()

    @tool
    def active_deployments() -> str:
        """List all models currently deployed to Production."""
        return _tool_active_deployments()

    @tool
    def generate_pipeline(model_name: str = "") -> str:
        """Generate a YAML ML pipeline configuration for a given model name."""
        return _tool_generate_pipeline(model_name or "sentiment-classifier")

    tools = [
        get_models, get_experiments, compare_runs, best_model,
        compare_model_versions, explain_accuracy_drop, deploy_latest_model,
        active_deployments, generate_pipeline,
    ]

    system = (
        "You are ModelOps Copilot, an expert AI assistant for ML engineers. "
        "You help users manage machine learning models, experiments, and deployments. "
        "Always use the available tools to fetch real data before answering. "
        "Be concise and precise. Format numbers clearly (e.g. 93.4% accuracy). "
        "When asked to deploy, use deploy_latest_model. "
        "When asked why accuracy dropped, use explain_accuracy_drop. "
        "When asked to generate a pipeline, use generate_pipeline. "
        "Always label simulated/demo actions clearly."
    )

    prompt = ChatPromptTemplate.from_messages([
        ("system", system),
        MessagesPlaceholder("chat_history", optional=True),
        ("human", "{input}"),
        MessagesPlaceholder("agent_scratchpad"),
    ])

    if provider == "google":
        from langchain_google_genai import ChatGoogleGenerativeAI
        llm = ChatGoogleGenerativeAI(model=model_name, google_api_key=os.getenv("GOOGLE_API_KEY"))
    else:
        from langchain_openai import ChatOpenAI
        llm = ChatOpenAI(model=model_name, api_key=os.getenv("OPENAI_API_KEY"))

    agent = create_tool_calling_agent(llm, tools, prompt)
    return AgentExecutor(agent=agent, tools=tools, verbose=False, max_iterations=6)


_agent_executor = None


def _get_agent():
    global _agent_executor
    if _agent_executor is None:
        _agent_executor = _build_langchain_agent()
    return _agent_executor


# ─── Rule-based fallback (no API key required) ───────────────────────────────

def _rule_based_reply(message: str) -> str:
    """
    Comprehensive keyword router. Covers all demo commands without an LLM key.
    Ordered from most-specific to least-specific to avoid false matches.
    """
    msg = message.lower().strip()

    # ── Pipeline generation ──────────────────────────────────────────────────
    if any(w in msg for w in ["generat", "pipeline", "yaml", "workflow", "create pipeline"]):
        # Try to extract a model name: look for hyphenated tokens (model names have dashes)
        # Skip common English words even if they are long
        skip = {"generate", "pipeline", "workflow", "create", "config", "configuration",
                "for", "the", "an", "ml", "model", "yaml", "my", "our", "new"}
        model_hint = ""
        for token in msg.split():
            token_clean = token.strip(".,;:'\"")
            if "-" in token_clean and token_clean not in skip:
                model_hint = token_clean
                break
            if len(token_clean) > 7 and token_clean not in skip:
                model_hint = token_clean
        return _tool_generate_pipeline(model_hint or "sentiment-classifier")

    # ── Accuracy drop explanation ────────────────────────────────────────────
    if any(w in msg for w in ["why did", "accuracy drop", "dropped", "degraded", "worse", "decline"]):
        return _tool_accuracy_drop()

    # ── Deploy latest ────────────────────────────────────────────────────────
    if re.search(r"deploy.*(latest|best|top|new|next)", msg) or re.search(r"(latest|best|top).*(deploy|release|push)", msg):
        return _tool_deploy_latest()

    # ── Active deployments / show deployments ────────────────────────────────
    if any(w in msg for w in ["active deploy", "show deploy", "current deploy", "deployed model", "in production", "what's deployed"]):
        return _tool_active_deployments()

    # ── Compare two versions of a model ─────────────────────────────────────
    if re.search(r"compare.*(v\d|version)", msg) or re.search(r"(v\d|version).*(v\d|version)", msg):
        # Try to find the model name in the message
        models = mlflow_service.list_models()
        for m in models:
            if m.name.split("-")[0] in msg or m.name in msg:
                return _tool_compare_versions(m.name)
        # Default to sentiment-classifier for the demo flow
        return _tool_compare_versions("sentiment-classifier")

    # ── Compare experiment runs ──────────────────────────────────────────────
    if any(w in msg for w in ["compare run", "compare experiment", "compare last", "last 3 run", "last few run"]):
        return _tool_compare_runs("sentiment")

    # ── Best / highest accuracy ──────────────────────────────────────────────
    if any(w in msg for w in ["best model", "highest accuracy", "top model", "most accurate", "best performing"]):
        return _tool_best_model()

    # ── Show all models / list models ────────────────────────────────────────
    if any(w in msg for w in ["show model", "list model", "all model", "registered model", "show all"]):
        return _tool_get_models()

    # ── Staging models ───────────────────────────────────────────────────────
    if "staging" in msg:
        models = mlflow_service.list_models()
        stg = [
            f"  • {m.name} v{v.version} — accuracy {v.metrics.get('accuracy', 0)*100:.1f}%"
            for m in models
            for v in m.latest_versions
            if v.status == "Staging"
        ]
        if stg:
            return f"Models currently in Staging ({len(stg)}):\n" + "\n".join(stg)
        return "No models are currently in Staging."

    # ── Deployment / production ──────────────────────────────────────────────
    if any(w in msg for w in ["deploy", "production", "release", "serve"]):
        return _tool_active_deployments()

    # ── Experiments / runs ──────────────────────────────────────────────────
    if any(w in msg for w in ["experiment", "run", "training run"]):
        return _tool_get_experiments()

    # ── Accuracy / F1 / metrics ──────────────────────────────────────────────
    if any(w in msg for w in ["accuracy", "f1", "precision", "recall", "metric", "score", "performance"]):
        return _tool_best_model()

    # ── Help / what can you do ───────────────────────────────────────────────
    if any(w in msg for w in ["help", "what can", "capabilities", "commands", "how do"]):
        return (
            "I'm ModelOps Copilot — here's what I can do:\n\n"
            "📊 **Models**\n"
            "  • 'Show all registered models'\n"
            "  • 'Which model has the highest accuracy?'\n"
            "  • 'Compare sentiment-classifier v1 and v2'\n\n"
            "🧪 **Experiments**\n"
            "  • 'Compare the last 3 experiment runs'\n"
            "  • 'Show experiments for fraud detection'\n\n"
            "🚀 **Deployment**\n"
            "  • 'Deploy the latest model'\n"
            "  • 'Show active deployments'\n\n"
            "🔍 **Diagnostics**\n"
            "  • 'Why did accuracy drop?'\n\n"
            "⚙️ **Pipelines**\n"
            "  • 'Generate an ML pipeline for sentiment-classifier'\n"
        )

    # ── Generic fallback ─────────────────────────────────────────────────────
    return (
        "I didn't quite understand that. Here are some things you can ask:\n\n"
        "• 'Show all registered models'\n"
        "• 'Why did accuracy drop?'\n"
        "• 'Compare sentiment-classifier v1 and v2'\n"
        "• 'Deploy the latest model'\n"
        "• 'Generate an ML pipeline'\n"
        "• 'Show active deployments'\n\n"
        "Type 'help' to see all available commands."
    )


# ─── Public API ───────────────────────────────────────────────────────────────

def chat(message: str, conversation_id: str | None) -> tuple[str, str]:
    """
    Returns (reply, conversation_id).
    Uses LangChain agent if API key present, falls back to rule-based.
    """
    conv_id = conversation_id or str(uuid.uuid4())

    has_key = bool(
        os.getenv("OPENAI_API_KEY", "").strip() or
        os.getenv("GOOGLE_API_KEY", "").strip()
    )

    if not has_key:
        reply = _rule_based_reply(message)
        return reply, conv_id

    try:
        history = _conversations.get(conv_id, [])
        agent = _get_agent()
        result = agent.invoke({"input": message, "chat_history": history})
        reply = result["output"]
        history.append({"role": "human", "content": message})
        history.append({"role": "assistant", "content": reply})
        # Keep last 20 messages
        _conversations[conv_id] = history[-20:]
        return reply, conv_id
    except Exception as e:
        logger.error(f"Agent error: {e}")
        # Always fall back gracefully
        reply = _rule_based_reply(message)
        return reply, conv_id


def generate_pipeline_config(model_name: str) -> str:
    """Public entry point for pipeline generation (called from pipeline route)."""
    return _tool_generate_pipeline(model_name)
