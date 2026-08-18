import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "aetherscribe-ai-service"

def test_extract_entities_valid():
    payload = {"text": "Patient has fever, cough and diabetes and takes metformin."}
    response = client.post("/ai/extract-entities", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "fever" in [s.lower() for s in data["symptoms"]]
    assert "cough" in [s.lower() for s in data["symptoms"]]
    assert "diabetes" in [d.lower() for d in data["diagnoses"]]
    assert "metformin" in [m.lower() for m in data["medications"]]

def test_summarize_valid():
    payload = {"text": "Patient is a 45yo female with shortness of breath and wheezing. BP 130/82 mmHg. Diagnosed with Asthma. Prescribed Albuterol."}
    response = client.post("/ai/summarize", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "summary" in data
    assert "entities" in data
    assert "disclaimer" in data

def test_summarize_empty_input():
    payload = {"text": "   "}
    response = client.post("/ai/summarize", json=payload)
    assert response.status_code in [400, 422]

def test_generate_soap_valid():
    payload = {"text": "Patient reports sharp chest tightness after exercise. BP 138/88 mmHg, HR 78 bpm. Lungs clear. Suspected chest wall strain. Prescribed OTC Antacid."}
    response = client.post("/ai/generate-soap", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "subjective" in data
    assert "objective" in data
    assert "assessment" in data
    assert "plan" in data
    assert "disclaimer" in data

def test_invalid_request_missing_text():
    response = client.post("/ai/summarize", json={})
    assert response.status_code == 422
