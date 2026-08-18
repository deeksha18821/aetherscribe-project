from app.services.preprocessing_service import preprocessing_service
from app.services.provider_abstraction import get_ai_provider
from app.schemas.summarize import SummarizeResponse
from app.utils.logging import get_logger

logger = get_logger("aetherscribe.summarization_service")

class SummarizationService:
    def summarize(self, text: str) -> SummarizeResponse:
        cleaned_text = preprocessing_service.preprocess_clinical_text(text)
        provider = get_ai_provider()
        summary = provider.generate_summary(cleaned_text)
        entities = provider.extract_entities(cleaned_text)
        logger.info(f"Summarization complete (summary length: {len(summary)})")
        return SummarizeResponse(
            summary=summary,
            entities=entities,
        )

summarization_service = SummarizationService()
