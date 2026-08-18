from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_source_faithfulness_and_no_hallucination():
    exact_text = (
        "Patient reports fever and cough for three days. "
        "The patient has a known history of diabetes and currently takes metformin. "
        "No laboratory results, vital signs, physical examination findings, "
        "additional diagnosis, or treatment plan were provided."
    )

    # 1. Entity extraction
    res_entities = client.post("/ai/extract-entities", json={"text": exact_text})
    assert res_entities.status_code == 200
    entities = res_entities.json()
    assert "Fever" in entities["symptoms"]
    assert "Cough" in entities["symptoms"]
    assert "Diabetes" in entities["diagnoses"]
    assert "Metformin" in entities["medications"]
    assert len(entities["procedures"]) == 0
    assert len(entities["observations"]) == 0

    # 2. Summarize
    res_summary = client.post("/ai/summarize", json={"text": exact_text})
    assert res_summary.status_code == 200
    sum_data = res_summary.json()
    summary = sum_data["summary"].lower()
    assert "130/" not in summary
    assert "bpm" not in summary
    assert "spo2" not in summary

    # 3. SOAP Report
    res_soap = client.post("/ai/generate-soap", json={"text": exact_text})
    assert res_soap.status_code == 200
    soap = res_soap.json()

    # Check Objective, Assessment, Plan explicitly indicate unavailable facts
    assert "no objective findings" in soap["objective"].lower() or "not provided" in soap["objective"].lower()
    assert "diabetes" in soap["assessment"].lower()
    assert "no additional clinical assessment" in soap["assessment"].lower() or "not provided" in soap["assessment"].lower()
    assert "no treatment plan" in soap["plan"].lower() or "not provided" in soap["plan"].lower()
