from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

# --- Request Models ---

class TextProcessRequest(BaseModel):
    text: str = Field(..., min_length=5, description="Raw clinical text or transcript to process")
    consultation_id: Optional[str] = Field(None, description="Optional consultation ID reference")

# --- Entity Extraction Models ---

class ClinicalEntities(BaseModel):
    symptoms: List[str] = Field(default_factory=list, description="Extracted patient symptoms and chief complaints")
    diagnoses: List[str] = Field(default_factory=list, description="Clinical diagnoses and conditions")
    medications: List[str] = Field(default_factory=list, description="Prescribed or reported drugs/medications")
    procedures: List[str] = Field(default_factory=list, description="Diagnostic tests, lab work, or medical procedures")
    observations: List[str] = Field(default_factory=list, description="Physical examination findings or lab values")

class EntityExtractionResponse(BaseModel):
    success: bool = True
    entities: ClinicalEntities
    disclaimer: str = "AI-generated entity extraction is for assistance only and must be reviewed by a qualified healthcare professional."

# --- Summarization Models ---

class SummaryResponse(BaseModel):
    success: bool = True
    summary: str = Field(..., description="Concise, documentation-oriented medical summary")
    entities: ClinicalEntities
    disclaimer: str = "AI-generated documentation is for assistance only and must be reviewed by a qualified healthcare professional."

# --- SOAP Report Models ---

class SOAPSections(BaseModel):
    subjective: str = Field(..., description="Subjective history and patient complaints")
    objective: str = Field(..., description="Objective physical examination findings and lab results")
    assessment: str = Field(..., description="Clinical assessment, differential diagnosis, and condition status")
    plan: str = Field(..., description="Treatment plan, medications, orders, and follow-up")

class SOAPResponse(BaseModel):
    success: bool = True
    soap: SOAPSections
    disclaimer: str = "AI-generated SOAP report is for assistance only and must be reviewed by a qualified healthcare professional."
