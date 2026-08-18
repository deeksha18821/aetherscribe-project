from fastapi import APIRouter, HTTPException, status
from app.schemas.soap import SOAPRequest, SOAPResponse
from app.services.soap_service import soap_service
from app.utils.logging import get_logger

router = APIRouter(tags=["Structured SOAP Report"])
logger = get_logger("aetherscribe.routes.soap")

@router.post("/ai/generate-soap", response_model=SOAPResponse)
def generate_soap_report(request: SOAPRequest):
    try:
        response = soap_service.generate_soap(request.text)
        return response
    except ValueError as ve:
        logger.warning(f"Validation error in generate_soap: {str(ve)}")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        logger.error(f"Internal error during SOAP report generation: {str(e)}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to generate structured SOAP report")
