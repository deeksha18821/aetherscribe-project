from fastapi import APIRouter
from pydantic import BaseModel
from datetime import datetime
from app.config import settings

router = APIRouter(tags=["Health"])

class HealthResponse(BaseModel):
    status: str
    service: str
    timestamp: str
    environment: str
    provider: str

@router.get("/health", response_model=HealthResponse)
def health_check():
    return HealthResponse(
        status="healthy",
        service="aetherscribe-ai-service",
        timestamp=datetime.utcnow().isoformat(),
        environment=settings.ENVIRONMENT,
        provider=settings.AI_PROVIDER,
    )
