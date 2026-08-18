from app.services.preprocessing_service import preprocessing_service
from app.services.provider_abstraction import get_ai_provider
from app.schemas.entities import ClinicalEntities
from app.utils.logging import get_logger

logger = get_logger("aetherscribe.entity_service")

class EntityService:
    def extract_entities(self, text: str) -> ClinicalEntities:
        cleaned_text = preprocessing_service.preprocess_clinical_text(text)
        provider = get_ai_provider()
        entities = provider.extract_entities(cleaned_text)
        logger.info(f"Extracted entities: {len(entities.symptoms)} symptoms, {len(entities.diagnoses)} diagnoses, {len(entities.medications)} meds")
        return entities

entity_service = EntityService()
