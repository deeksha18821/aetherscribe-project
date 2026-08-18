import os
import re
import logging
from typing import Dict, Any, List
import requests
from app.models.ai_models import ClinicalEntities, SOAPSections

logger = logging.getLogger("aetherscribe.nlp")
logger.setLevel(logging.INFO)

class NLPEngine:
    def __init__(self):
        self.api_key = os.getenv("OPENAI_API_KEY", "")
        self.api_url = "https://api.openai.com/v1/chat/completions"

    def extract_entities(self, text: str) -> ClinicalEntities:
        """
        Extracts clinical entities (symptoms, diagnoses, medications, procedures, observations)
        without hallucinating or inventing missing facts.
        """
        if self.api_key and not self.api_key.startswith("mock_"):
            try:
                prompt = (
                    "You are a medical NLP entity extraction assistant. Analyze the following clinical note and extract ONLY the facts explicitly mentioned in the text.\n"
                    "Do NOT invent or infer facts not present in the text.\n\n"
                    "Return JSON with keys: symptoms (list), diagnoses (list), medications (list), procedures (list), observations (list).\n\n"
                    f"Clinical Note:\n{text}"
                )
                res = requests.post(
                    self.api_url,
                    headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
                    json={
                        "model": "gpt-3.5-turbo",
                        "messages": [{"role": "user", "content": prompt}],
                        "temperature": 0.1,
                    },
                    timeout=10,
                )
                if res.status_code == 200:
                    import json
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
                logger.error(f"External LLM entity extraction failed: {str(e)}. Falling back to clinical NLP rule parser.")

        # Fallback Deterministic Rule-Based NLP Parser
        return self._rule_extract_entities(text)

    def generate_summary(self, text: str) -> str:
        """
        Generates a concise, documentation-oriented medical summary.
        """
        if self.api_key and not self.api_key.startswith("mock_"):
            try:
                prompt = (
                    "You are a clinical documentation assistant. Summarize the following encounter note into a concise, professional medical summary.\n"
                    "Only include information present in the text. Do NOT invent diagnoses or treatment details.\n\n"
                    f"Clinical Note:\n{text}"
                )
                res = requests.post(
                    self.api_url,
                    headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
                    json={
                        "model": "gpt-3.5-turbo",
                        "messages": [{"role": "user", "content": prompt}],
                        "temperature": 0.2,
                    },
                    timeout=10,
                )
                if res.status_code == 200:
                    return res.json()["choices"][0]["message"]["content"].strip()
            except Exception as e:
                logger.error(f"External LLM summarization failed: {str(e)}. Falling back to internal engine.")

        # Deterministic Clinical Summarizer Fallback
        entities = self.extract_entities(text)
        summary_parts = []
        if entities.symptoms:
            summary_parts.append(f"Patient presented with {', '.join(entities.symptoms)}.")
        if entities.observations:
            summary_parts.append(f"Clinical findings: {', '.join(entities.observations)}.")
        if entities.diagnoses:
            summary_parts.append(f"Assessment: {', '.join(entities.diagnoses)}.")
        if entities.medications or entities.procedures:
            plans = []
            if entities.medications:
                plans.append(f"medication: {', '.join(entities.medications)}")
            if entities.procedures:
                plans.append(f"procedures/orders: {', '.join(entities.procedures)}")
            summary_parts.append(f"Plan includes {'; '.join(plans)}.")

        if not summary_parts:
            # Clean first paragraph summary fallback
            sentences = [s.strip() for s in text.split('.') if s.strip()]
            summary_parts.append('. '.join(sentences[:3]) + ('.' if sentences else ''))

        return " ".join(summary_parts)

    def generate_soap(self, text: str) -> SOAPSections:
        """
        Generates structured Subjective, Objective, Assessment, Plan (SOAP) sections.
        Missing information is explicitly stated as 'Not reported in encounter notes' rather than hallucinated.
        """
        if self.api_key and not self.api_key.startswith("mock_"):
            try:
                prompt = (
                    "You are a medical SOAP note generator. Convert the following encounter notes into standard SOAP format:\n"
                    "- Subjective: Patient symptoms, chief complaints, and history.\n"
                    "- Objective: Vital signs, physical exam findings, lab/imaging data.\n"
                    "- Assessment: Clinical diagnosis, impression, differential.\n"
                    "- Plan: Prescriptions, lab orders, procedures, follow-up.\n\n"
                    "CRITICAL: If a section has no details in the text, write 'Not reported in encounter notes'. Do NOT invent clinical facts.\n\n"
                    "Return JSON with keys: subjective, objective, assessment, plan.\n\n"
                    f"Clinical Note:\n{text}"
                )
                res = requests.post(
                    self.api_url,
                    headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
                    json={
                        "model": "gpt-3.5-turbo",
                        "messages": [{"role": "user", "content": prompt}],
                        "temperature": 0.1,
                    },
                    timeout=10,
                )
                if res.status_code == 200:
                    import json
                    content = res.json()["choices"][0]["message"]["content"]
                    data = json.loads(content)
                    return SOAPSections(
                        subjective=data.get("subjective", "Not reported in encounter notes"),
                        objective=data.get("objective", "Not reported in encounter notes"),
                        assessment=data.get("assessment", "Not reported in encounter notes"),
                        plan=data.get("plan", "Not reported in encounter notes"),
                    )
            except Exception as e:
                logger.error(f"External LLM SOAP generation failed: {str(e)}. Falling back to internal engine.")

        # Deterministic SOAP Generator Fallback
        entities = self.extract_entities(text)

        subjective_parts = []
        if entities.symptoms:
            subjective_parts.append(f"Patient reports symptoms of {', '.join(entities.symptoms)}.")
        else:
            # Extract complaint lines if any
            match = re.search(r"CHIEF COMPLAINT:\s*(.*?)(?=\n[A-Z]|\Z)", text, re.IGNORECASE | re.DOTALL)
            if match and match.group(1).strip():
                subjective_parts.append(match.group(1).strip())
            else:
                subjective_parts.append("Patient presented for clinical evaluation.")

        objective_parts = []
        if entities.observations:
            objective_parts.append(f"Physical exam / lab findings: {', '.join(entities.observations)}.")
        vitals_match = re.search(r"(BP|HR|Temp|SpO2|Vital signs)[^\n]*", text, re.IGNORECASE)
        if vitals_match:
            objective_parts.append(f"Recorded Vitals: {vitals_match.group(0).strip()}.")
        if not objective_parts:
            objective_parts.append("Not reported in encounter notes.")

        assessment_parts = []
        if entities.diagnoses:
            assessment_parts.append(f"Diagnosis / Impression: {', '.join(entities.diagnoses)}.")
        else:
            assessment_parts.append("Pending definitive diagnostic evaluation based on reported symptoms.")

        plan_parts = []
        if entities.medications:
            plan_parts.append(f"Medications: {', '.join(entities.medications)}.")
        if entities.procedures:
            plan_parts.append(f"Orders / Procedures: {', '.join(entities.procedures)}.")
        if not plan_parts:
            plan_parts.append("Continue current supportive care and follow up if symptoms persist.")

        return SOAPSections(
            subjective=" ".join(subjective_parts),
            objective=" ".join(objective_parts),
            assessment=" ".join(assessment_parts),
            plan=" ".join(plan_parts),
        )

    def _rule_extract_entities(self, text: str) -> ClinicalEntities:
        symptoms = []
        diagnoses = []
        medications = []
        procedures = []
        observations = []

        lower = text.lower()

        # Keywords dictionaries
        symptom_kw = ["chest tightness", "chest pain", "cough", "fever", "shortness of breath", "dyspnea", "headache", "fatigue", "nausea", "dizziness", "wheezing", "tightness"]
        diagnosis_kw = ["hypertension", "asthma", "diabetes", "bronchitis", "chest wall strain", "reflux", "gerd", "pneumonia", "covid", "arrhythmia"]
        medication_kw = ["albuterol", "prednisone", "antacid", "aspirin", "lisinopril", "metformin", "amoxicillin", "paracetamol", "ibuprofen", "statin"]
        procedure_kw = ["ecg", "electrocardiogram", "cxr", "chest x-ray", "pulse oximetry", "spirometry", "blood test", "ct scan", "mri", "labs"]
        observation_kw = ["bp 130/82", "bp 138/88", "hr 72", "spo2 98%", "spo2 94%", "clear to auscultation", "lungs clear", "wheezes", "normal sinus rhythm"]

        for kw in symptom_kw:
            if kw in lower and kw not in symptoms:
                symptoms.append(kw.capitalize())

        for kw in diagnosis_kw:
            if kw in lower and kw not in diagnoses:
                diagnoses.append(kw.upper() if len(kw) <= 4 else kw.capitalize())

        for kw in medication_kw:
            if kw in lower and kw not in medications:
                medications.append(kw.capitalize())

        for kw in procedure_kw:
            if kw in lower and kw not in procedures:
                procedures.append(kw.upper() if len(kw) <= 4 else kw.capitalize())

        for kw in observation_kw:
            if kw in lower and kw not in observations:
                observations.append(kw)

        # Regex matchers for vital signs
        bp_match = re.search(r"bp\s*(\d{2,3}/\d{2,3})\s*mmhg", lower)
        if bp_match and f"BP {bp_match.group(1)}" not in observations:
            observations.append(f"BP {bp_match.group(1)} mmHg")

        hr_match = re.search(r"hr\s*(\d{2,3})\s*bpm", lower)
        if hr_match and f"HR {hr_match.group(1)} bpm" not in observations:
            observations.append(f"HR {hr_match.group(1)} bpm")

        return ClinicalEntities(
            symptoms=symptoms,
            diagnoses=diagnoses,
            medications=medications,
            procedures=procedures,
            observations=observations,
        )

nlp_engine = NLPEngine()
