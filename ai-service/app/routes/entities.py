from fastapi import APIRouter, HTTPException, status
from app.schemas.entities import EntityExtractionRequest, EntityExtractionResponse
from app.services.entity_service import entity_service
from app.utils.logging import get_logger

router = APIRouter(tags=["Medical Entity Extraction"])
logger = get_logger("aetherscribe.routes.entities")

@router.post("/ai/extract-entities", response_model=EntityExtractionResponse)
def extract_entities(request: EntityExtractionRequest):
    try:
        entities = entity_service.extract_entities(request.text)
        return EntityExtractionResponse(
            symptoms=entities.symptoms,
            diagnoses=entities.diagnoses,
            medications=entities.medications,
            procedures=entities.procedures,
            observations=entities.observations,
        )
    except ValueError as ve:
        logger.warning(f"Validation error in extract_entities: {str(ve)}")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        logger.error(f"Internal error during entity extraction: {str(e)}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to extract medical entities")
