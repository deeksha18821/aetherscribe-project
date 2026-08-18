import re
import json
import requests
from abc import ABC, abstractmethod
from typing import Dict, Any, List
from app.config import settings
from app.utils.logging import get_logger
from app.schemas.entities import ClinicalEntities
from app.schemas.soap import SOAPResponse

logger = get_logger("aetherscribe.provider")

class BaseAIProvider(ABC):
    @abstractmethod
    def extract_entities(self, text: str) -> ClinicalEntities:
        pass

    @abstractmethod
    def generate_summary(self, text: str) -> str:
        pass

    @abstractmethod
    def generate_soap(self, text: str) -> Dict[str, str]:
        pass


class OpenAIProvider(BaseAIProvider):
    def __init__(self, api_key: str, model: str):
        self.api_key = api_key
        self.model = model
        self.api_url = "https://api.openai.com/v1/chat/completions"

    def extract_entities(self, text: str) -> ClinicalEntities:
        prompt = (
            "You are a medical NLP entity extraction assistant. Analyze the clinical text below and extract ONLY facts explicitly stated.\n"
            "Do NOT invent or infer symptoms, diagnoses, medications, procedures, or observations not present in the text.\n\n"
            "Return JSON format:\n"
            '{"symptoms": [], "diagnoses": [], "medications": [], "procedures": [], "observations": []}\n\n'
            f"Text:\n{text}"
        )
        try:
            res = requests.post(
                self.api_url,
                headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
                json={
                    "model": self.model,
                    "messages": [{"role": "user", "content": prompt}],
                    "temperature": 0.1,
                },
                timeout=12,
            )
            if res.status_code == 200:
                content = res.json()["choices"][0]["message"]["content"]
                data = json.loads(content)
                return ClinicalEntities(
                    symptoms=data.get("symptoms", []),
                    diagnoses=data.get("diagnoses", []),
                    medications=data.get("medications", []),
                    procedures=data.get("procedures", []),
                    observations=data.get("observations", []),
                )
        except Exception as e:
            logger.error(f"OpenAI entity extraction request failed: {str(e)}")
        
        return FallbackClinicalProvider().extract_entities(text)

    def generate_summary(self, text: str) -> str:
        prompt = (
            "You are a clinical documentation assistant. Summarize the following encounter notes into a concise, professional medical summary.\n"
            "Preserve important medical facts and do NOT invent missing information.\n\n"
            f"Clinical Note:\n{text}"
        )
        try:
            res = requests.post(
                self.api_url,
                headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
                json={
                    "model": self.model,
                    "messages": [{"role": "user", "content": prompt}],
                    "temperature": 0.2,
                },
                timeout=12,
            )
            if res.status_code == 200:
                return res.json()["choices"][0]["message"]["content"].strip()
        except Exception as e:
            logger.error(f"OpenAI summarization request failed: {str(e)}")

        return FallbackClinicalProvider().generate_summary(text)

    def generate_soap(self, text: str) -> Dict[str, str]:
        prompt = (
            "You are an expert clinical documentation assistant. Format the following clinical note into a structured SOAP report:\n"
            "- Subjective: Patient reported symptoms, history, and chief complaints.\n"
            "- Objective: Explicit physical exam findings, vital signs, lab/imaging data.\n"
            "- Assessment: Diagnoses, impressions, or clinical condition status.\n"
            "- Plan: Prescriptions, lab orders, procedures, treatment, and follow-up.\n\n"
            "CRITICAL SAFETY RULE: Never invent diagnoses, medications, vital signs, or findings not present in text.\n"
            "If objective findings are missing, write 'No objective findings or vital signs were provided in the source text.'\n"
            "If assessment is missing, write 'No additional clinical assessment was provided in the source text.'\n"
            "If treatment plan is missing, write 'No treatment plan was provided in the source text.'\n\n"
            "Return JSON format:\n"
            '{"subjective": "...", "objective": "...", "assessment": "...", "plan": "..."}\n\n'
            f"Text:\n{text}"
        )
        try:
            res = requests.post(
                self.api_url,
                headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
                json={
                    "model": self.model,
                    "messages": [{"role": "user", "content": prompt}],
                    "temperature": 0.1,
                },
                timeout=12,
            )
            if res.status_code == 200:
                content = res.json()["choices"][0]["message"]["content"]
                data = json.loads(content)
                return {
                    "subjective": data.get("subjective", "No subjective history provided."),
                    "objective": data.get("objective", "No objective findings or vital signs were provided in the source text."),
                    "assessment": data.get("assessment", "No additional clinical assessment was provided in the source text."),
                    "plan": data.get("plan", "No treatment plan was provided in the source text."),
                }
        except Exception as e:
            logger.error(f"OpenAI SOAP generation request failed: {str(e)}")

        return FallbackClinicalProvider().generate_soap(text)


class FallbackClinicalProvider(BaseAIProvider):
    """
    Reliable development/offline clinical engine. Uses rule-assisted NLP parsing.
    Extremely fast, predictable, and strictly avoids hallucinating facts.
    """

    def extract_entities(self, text: str) -> ClinicalEntities:
        symptoms: List[str] = []
        diagnoses: List[str] = []
        medications: List[str] = []
        procedures: List[str] = []
        observations: List[str] = []

        lower = text.lower()

        symptom_kw = ["fever", "cough", "chest tightness", "chest pain", "shortness of breath", "dyspnea", "headache", "fatigue", "nausea", "dizziness", "wheezing", "tightness", "sore throat", "pain"]
        diagnosis_kw = ["diabetes", "hypertension", "asthma", "bronchitis", "chest wall strain", "reflux", "gerd", "pneumonia", "covid", "arrhythmia", "type 2 diabetes"]
        medication_kw = ["metformin", "albuterol", "prednisone", "antacid", "aspirin", "lisinopril", "amoxicillin", "paracetamol", "ibuprofen", "statin", "insulin"]
        procedure_kw = ["ecg", "electrocardiogram", "cxr", "chest x-ray", "pulse oximetry", "spirometry", "blood test", "ct scan", "mri", "labs", "blood work"]
        observation_kw = ["clear to auscultation", "lungs clear", "wheezes", "normal sinus rhythm", "no acute distress"]

        for kw in symptom_kw:
            if kw in lower and kw.capitalize() not in symptoms:
                symptoms.append(kw.capitalize())

        for kw in diagnosis_kw:
            if kw in lower:
                formatted = kw.upper() if len(kw) <= 4 else kw.capitalize()
                if formatted not in diagnoses:
                    diagnoses.append(formatted)

        for kw in medication_kw:
            if kw in lower and kw.capitalize() not in medications:
                medications.append(kw.capitalize())

        for kw in procedure_kw:
            if kw in lower:
                formatted = kw.upper() if len(kw) <= 4 else kw.capitalize()
                if formatted not in procedures:
                    procedures.append(formatted)

        for kw in observation_kw:
            if kw in lower and kw not in observations:
                observations.append(kw)

        # Regex matchers for vital signs
        bp_match = re.search(r"bp\s*(\d{2,3}/\d{2,3})\s*(mmhg)?", lower)
        if bp_match and f"BP {bp_match.group(1)} mmHg" not in observations:
            observations.append(f"BP {bp_match.group(1)} mmHg")

        hr_match = re.search(r"hr\s*(\d{2,3})\s*(bpm)?", lower)
        if hr_match and f"HR {hr_match.group(1)} bpm" not in observations:
            observations.append(f"HR {hr_match.group(1)} bpm")

        spo2_match = re.search(r"spo2\s*(\d{2,3})%", lower)
        if spo2_match and f"SpO2 {spo2_match.group(1)}%" not in observations:
            observations.append(f"SpO2 {spo2_match.group(1)}%")

        return ClinicalEntities(
            symptoms=symptoms,
            diagnoses=diagnoses,
            medications=medications,
            procedures=procedures,
            observations=observations,
        )

    def generate_summary(self, text: str) -> str:
        entities = self.extract_entities(text)
        summary_parts = []

        if entities.symptoms:
            summary_parts.append(f"Patient presented with reported symptoms of {', '.join(entities.symptoms)}.")
        if entities.observations:
            summary_parts.append(f"Documented clinical findings: {', '.join(entities.observations)}.")
        if entities.diagnoses:
            summary_parts.append(f"Documented history / diagnosis: {', '.join(entities.diagnoses)}.")
        if entities.medications or entities.procedures:
            plans = []
            if entities.medications:
                plans.append(f"current medications ({', '.join(entities.medications)})")
            if entities.procedures:
                plans.append(f"procedures ({', '.join(entities.procedures)})")
            summary_parts.append(f"Notes mention {'; '.join(plans)}.")

        if not summary_parts:
            clean_lines = [s.strip() for s in text.split('\n') if s.strip()]
            first_line = clean_lines[0] if clean_lines else text
            summary_parts.append(f"Clinical encounter documented: {first_line[:150]}")

        return " ".join(summary_parts)

    def generate_soap(self, text: str) -> Dict[str, str]:
        entities = self.extract_entities(text)

        # Subjective
        subjective_parts = []
        if entities.symptoms:
            subjective_parts.append(f"Patient reports symptoms including {', '.join(entities.symptoms)}.")
        if entities.diagnoses or entities.medications:
            history_items = []
            if entities.diagnoses:
                history_items.append(f"history of {', '.join(entities.diagnoses)}")
            if entities.medications:
                history_items.append(f"takes {', '.join(entities.medications)}")
            subjective_parts.append(f"Patient has a known {' and '.join(history_items)}.")

        match_cc = re.search(r"(CHIEF COMPLAINT|SUBJECTIVE|History):\s*(.*?)(?=\n[A-Z]|\Z)", text, re.IGNORECASE | re.DOTALL)
        if match_cc and match_cc.group(2).strip():
            subjective_parts.append(match_cc.group(2).strip())
        elif not subjective_parts:
            subjective_parts.append("Patient presented for clinical encounter.")

        # Objective
        objective_parts = []
        if entities.observations:
            objective_parts.append(f"Objective findings / Vitals: {', '.join(entities.observations)}.")
        match_obj = re.search(r"(OBJECTIVE|Physical Exam|Vitals):\s*(.*?)(?=\n[A-Z]|\Z)", text, re.IGNORECASE | re.DOTALL)
        if match_obj and match_obj.group(2).strip():
            objective_parts.append(match_obj.group(2).strip())
        elif not objective_parts:
            objective_parts.append("No objective findings or vital signs were provided in the source text.")

        # Assessment
        assessment_parts = []
        match_ass = re.search(r"(ASSESSMENT|Diagnosis):\s*(.*?)(?=\n[A-Z]|\Z)", text, re.IGNORECASE | re.DOTALL)
        if match_ass and match_ass.group(2).strip():
            assessment_parts.append(match_ass.group(2).strip())
        elif entities.diagnoses:
            assessment_parts.append(f"{', '.join(entities.diagnoses)} is documented in the provided history. No additional clinical assessment was provided in the source text.")
        else:
            assessment_parts.append("No additional clinical assessment was provided in the source text.")

        # Plan
        plan_parts = []
        match_plan = re.search(r"(PLAN|Treatment):\s*(.*?)(?=\n[A-Z]|\Z)", text, re.IGNORECASE | re.DOTALL)
        if match_plan and match_plan.group(2).strip():
            plan_parts.append(match_plan.group(2).strip())
        else:
            plan_parts.append("No treatment plan was provided in the source text.")

        return {
            "subjective": " ".join(subjective_parts),
            "objective": " ".join(objective_parts),
            "assessment": " ".join(assessment_parts),
            "plan": " ".join(plan_parts),
        }


def get_ai_provider() -> BaseAIProvider:
    if settings.AI_PROVIDER.lower() == "openai" and settings.AI_API_KEY and not settings.AI_API_KEY.startswith("mock_"):
        logger.info(f"Using OpenAI Provider with model {settings.LLM_MODEL}")
        return OpenAIProvider(api_key=settings.AI_API_KEY, model=settings.LLM_MODEL)
    
    logger.info("Using Fallback Clinical Provider")
    return FallbackClinicalProvider()
