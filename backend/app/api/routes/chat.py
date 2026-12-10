from fastapi import APIRouter
from app.models.schemas import ChatRequest, ChatResponse
from app.services import llm_service

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("", response_model=ChatResponse)
def chat(payload: ChatRequest):
    reply, conv_id = llm_service.chat(payload.message, payload.conversation_id)
    return ChatResponse(reply=reply, conversation_id=conv_id)
