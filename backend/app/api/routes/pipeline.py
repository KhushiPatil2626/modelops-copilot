from fastapi import APIRouter
from pydantic import BaseModel
from app.services import llm_service

router = APIRouter(prefix="/pipeline", tags=["pipeline"])


class PipelineRequest(BaseModel):
    model_name: str = "sentiment-classifier"


class PipelineResponse(BaseModel):
    model_name: str
    yaml_config: str
    message: str


@router.post("", response_model=PipelineResponse)
def generate_pipeline(payload: PipelineRequest):
    """Generate a YAML pipeline configuration for the given model."""
    full_text = llm_service.generate_pipeline_config(payload.model_name)
    # Extract just the YAML block for the structured field
    yaml_config = ""
    try:
        if "```yaml" in full_text:
            start = full_text.index("```yaml") + 7
            end   = full_text.index("```", start)
            yaml_config = full_text[start:end].strip()
    except ValueError:
        yaml_config = ""
    # If extraction failed, return the full text as yaml_config so the UI always
    # has something to display and copy
    if not yaml_config:
        yaml_config = full_text
    return PipelineResponse(
        model_name=payload.model_name,
        yaml_config=yaml_config,
        message=full_text,
    )


@router.get("/{model_name}", response_model=PipelineResponse)
def get_pipeline(model_name: str):
    """GET version for quick pipeline generation."""
    return generate_pipeline(PipelineRequest(model_name=model_name))
