from pydantic import BaseModel, Field
from typing import List

class ClinicalEntities(BaseModel):
    symptoms: List[str] = Field(default_factory=list, description="Extracted patient symptoms")
    diagnoses: List[str] = Field(default_factory=list, description="Clinical diagnoses and conditions")
    medications: List[str] = Field(default_factory=list, description="Prescribed or reported medications")
    procedures: List[str] = Field(default_factory=list, description="Diagnostic tests, lab work, or procedures")
    observations: List[str] = Field(default_factory=list, description="Physical exam findings or lab values")

class EntityExtractionRequest(BaseModel):
    text: str = Field(..., min_length=1, description="Raw clinical text")

class EntityExtractionResponse(BaseModel):
    symptoms: List[str]
    diagnoses: List[str]
    medications: List[str]
    procedures: List[str]
    observations: List[str]
