from fastapi import APIRouter, HTTPException, status
import logging
from app.models.ai_models import (
    TextProcessRequest,
    EntityExtractionResponse,
    SummaryResponse,
    SOAPResponse,
)
from app.services.nlp_engine import nlp_engine

router = APIRouter(tags=["AI Clinical Processing"])
logger = logging.getLogger("aetherscribe.ai_routes")

@router.post("/extract-entities", response_model=EntityExtractionResponse)
def extract_entities(request: TextProcessRequest):
    """
    Extracts clinical entities (symptoms, diagnoses, medications, procedures, observations)
    from clinical text or transcript.
    """
    try:
        logger.info(f"Processing entity extraction request (text length: {len(request.text)})")
        entities = nlp_engine.extract_entities(request.text)
        return EntityExtractionResponse(entities=entities)
    except Exception as e:
        logger.error(f"Error during entity extraction: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to extract clinical entities from text."
        )

@router.post("/summarize", response_model=SummaryResponse)
def summarize_clinical_text(request: TextProcessRequest):
    """
    Generates a documentation-oriented medical summary and extracts clinical entities.
    """
    try:
        logger.info(f"Processing clinical summarization request (text length: {len(request.text)})")
        summary = nlp_engine.generate_summary(request.text)
        entities = nlp_engine.extract_entities(request.text)
        return SummaryResponse(
            summary=summary,
            entities=entities
        )
    except Exception as e:
        logger.error(f"Error during summarization: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate clinical summary."
        )

@router.post("/generate-soap", response_model=SOAPResponse)
def generate_soap_report(request: TextProcessRequest):
    """
    Generates a structured SOAP (Subjective, Objective, Assessment, Plan) report.
    """
    try:
        logger.info(f"Processing SOAP generation request (text length: {len(request.text)})")
        soap = nlp_engine.generate_soap(request.text)
        return SOAPResponse(soap=soap)
    except Exception as e:
        logger.error(f"Error during SOAP report generation: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate structured SOAP report."
        )
