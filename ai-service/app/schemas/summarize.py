from pydantic import BaseModel, Field
from app.schemas.entities import ClinicalEntities

class SummarizeRequest(BaseModel):
    text: str = Field(..., min_length=1, description="Clinical encounter text to summarize")

class SummarizeResponse(BaseModel):
    summary: str = Field(..., description="Concise clinical summary")
    entities: ClinicalEntities
    disclaimer: str = "AI-generated documentation is for assistance only and must be reviewed by a qualified healthcare professional."
