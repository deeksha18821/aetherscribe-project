import re
from app.utils.logging import get_logger

logger = get_logger("aetherscribe.preprocessing")

class PreprocessingService:
    @staticmethod
    def preprocess_clinical_text(text: str) -> str:
        """
        Cleans and normalizes clinical text without removing medical terminology or altering clinical meaning.
        - Trims whitespace
        - Normalizes multiple spaces and tabs to single space
        - Preserves line breaks for structured templates (e.g. SOAP headers)
        - Handles empty/invalid inputs by raising ValueError
        """
        if not text or not isinstance(text, str):
            logger.warning("Empty or non-string clinical text supplied")
            raise ValueError("Clinical text must be a non-empty string")

        cleaned = text.strip()
        if not cleaned:
            logger.warning("Whitespace-only clinical text supplied")
            raise ValueError("Clinical text cannot be blank or whitespace-only")

        # Replace tabs and multiple horizontal spaces with single space
        cleaned = re.sub(r'[ \t]+', ' ', cleaned)

        # Replace 3 or more consecutive newlines with 2 newlines (preserve paragraphs)
        cleaned = re.sub(r'\n{3,}', '\n\n', cleaned)

        logger.info(f"Clinical text preprocessed successfully (length: {len(cleaned)} chars)")
        return cleaned

preprocessing_service = PreprocessingService()
