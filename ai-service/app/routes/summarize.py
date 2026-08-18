from fastapi import APIRouter, HTTPException, status
from app.schemas.summarize import SummarizeRequest, SummarizeResponse
from app.services.summarization_service import summarization_service
from app.utils.logging import get_logger

router = APIRouter(tags=["Clinical Summarization"])
logger = get_logger("aetherscribe.routes.summarize")

@router.post("/ai/summarize", response_model=SummarizeResponse)
def summarize_clinical_text(request: SummarizeRequest):
    try:
        response = summarization_service.summarize(request.text)
        return response
    except ValueError as ve:
        logger.warning(f"Validation error in summarize: {str(ve)}")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        logger.error(f"Internal error during summarization: {str(e)}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to generate clinical summary")
