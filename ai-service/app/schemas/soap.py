from pydantic import BaseModel, Field

class SOAPRequest(BaseModel):
    text: str = Field(..., min_length=1, description="Clinical encounter text to format as SOAP note")

class SOAPResponse(BaseModel):
    subjective: str = Field(..., description="Patient reported symptoms and history")
    objective: str = Field(..., description="Objective physical examination and vital signs findings")
    assessment: str = Field(..., description="Clinical impression and diagnosis status")
    plan: str = Field(..., description="Treatment plan, medications, orders, and follow up")
    disclaimer: str = "AI-generated SOAP report is for assistance only and must be reviewed by a qualified healthcare professional."
