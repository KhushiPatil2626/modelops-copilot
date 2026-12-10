from fastapi import APIRouter, HTTPException
from app.models.schemas import DeployRequest, DeployResult
import logging
import os

router = APIRouter(prefix="/deploy", tags=["deploy"])
logger = logging.getLogger(__name__)

# In-memory tracking of simulated deployments
_deployments: dict[str, dict] = {}


@router.post("", response_model=DeployResult)
def deploy_model(payload: DeployRequest):
    key = f"{payload.model_name}::{payload.version}"

    if payload.mode == "demo":
        # Simulated deployment — clearly marked
        port = payload.port or 8100
        endpoint = f"http://localhost:{port}/predict"
        _deployments[key] = {
            "model_name": payload.model_name,
            "version": payload.version,
            "mode": "demo",
            "endpoint": endpoint,
        }
        return DeployResult(
            success=True,
            mode="demo",
            endpoint=endpoint,
            message=(
                f"[SIMULATED] {payload.model_name} v{payload.version} deployed successfully.\n"
                f"This is a demo deployment — no real infrastructure was provisioned."
            ),
        )

    # Real Docker deployment
    try:
        import docker
        client = docker.from_env()
        image = os.getenv("MODEL_SERVING_IMAGE", "python:3.11-slim")
        container = client.containers.run(
            image,
            command=f'python -c "import http.server; http.server.test(port={payload.port or 8100})"',
            detach=True,
            name=f"modelops-{payload.model_name.replace('/', '-')}-v{payload.version}",
            ports={f"{payload.port or 8100}/tcp": payload.port or 8100},
            labels={
                "modelops": "true",
                "model_name": payload.model_name,
                "version": payload.version,
            },
        )
        endpoint = f"http://localhost:{payload.port or 8100}/predict"
        _deployments[key] = {
            "model_name": payload.model_name,
            "version": payload.version,
            "mode": "real",
            "container_id": container.id,
            "endpoint": endpoint,
        }
        return DeployResult(
            success=True,
            mode="real",
            endpoint=endpoint,
            container_id=container.short_id,
            message=f"{payload.model_name} v{payload.version} deployed to Docker container {container.short_id}.",
        )
    except ImportError:
        raise HTTPException(status_code=501, detail="Docker SDK not installed. Use 'demo' mode instead.")
    except Exception as e:
        logger.error(f"Docker deploy failed: {e}")
        raise HTTPException(status_code=500, detail=f"Deploy failed: {str(e)}")


@router.delete("/{model_name}/{version}")
def undeploy_model(model_name: str, version: str):
    key = f"{model_name}::{version}"
    deployment = _deployments.pop(key, None)
    if not deployment:
        raise HTTPException(status_code=404, detail="No active deployment found")

    if deployment["mode"] == "real":
        try:
            import docker
            client = docker.from_env()
            container = client.containers.get(deployment["container_id"])
            container.stop()
            container.remove()
        except Exception as e:
            logger.warning(f"Failed to stop container: {e}")

    return {"message": f"{model_name} v{version} undeployed successfully."}


@router.get("")
def list_deployments():
    return list(_deployments.values())
