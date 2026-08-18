from app.services.preprocessing_service import preprocessing_service
from app.services.provider_abstraction import get_ai_provider
from app.schemas.soap import SOAPResponse
from app.utils.logging import get_logger

logger = get_logger("aetherscribe.soap_service")

class SOAPService:
    def generate_soap(self, text: str) -> SOAPResponse:
        cleaned_text = preprocessing_service.preprocess_clinical_text(text)
        provider = get_ai_provider()
        soap_dict = provider.generate_soap(cleaned_text)
        logger.info("SOAP report generated successfully")
        return SOAPResponse(
            subjective=soap_dict.get("subjective", "Not reported in encounter notes"),
            objective=soap_dict.get("objective", "Not reported in encounter notes"),
            assessment=soap_dict.get("assessment", "Not reported in encounter notes"),
            plan=soap_dict.get("plan", "Not reported in encounter notes"),
        )

soap_service = SOAPService()
