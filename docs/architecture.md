# AetherScribe — System Architecture Specification

## 1. System Overview
**AetherScribe** is an enterprise-grade, multi-tier AI-assisted clinical documentation and medical summarization system designed to streamline clinical note generation, reduce physician cognitive burden, and maintain structured medical records.

The architecture is divided into four distinct tiers:
1. **Presentation Tier (React SPA + Nginx)**: High-performance user interface for physicians and administrators with responsive dashboards, audio recording controls, and rich clinical editors.
2. **Application Tier (Node.js + Express API)**: Secure API gateway handling authentication, role-based authorization, CRUD operations, clinical analytics, alert dispatching, and audit trail generation.
3. **AI & Speech Service Tier (Python + FastAPI Microservice)**: Dedicated asynchronous NLP microservice executing medical entity extraction, clinical text summarization, structured SOAP generation, and speech-to-text transcription.
4. **Data Persistence Tier (PostgreSQL + Prisma ORM)**: ACID-compliant relational database with strictly typed models and referential cascade rules.

---

## 2. Complete Architecture Topology

```
+-----------------------------------------------------------------------------------+
|                                  WEB BROWSER                                      |
|    - React 18 + TypeScript + Tailwind CSS + Lucide Icons + Recharts               |
|    - MediaRecorder API (Clinical Audio Capture)                                   |
+-----------------------------------------------------------------------------------+
                                         │
                                         │ HTTP/1.1 on Port 3000
                                         ▼
+-----------------------------------------------------------------------------------+
|                        FRONTEND NGINX CONTAINER (PORT 80)                         |
|    - Serves Static React SPA Production Bundle                                    |
|    - Reverse Proxies `/api/*` requests to http://backend:5000                     |
+-----------------------------------------------------------------------------------+
                                         │
                                         │ Internal Docker Bridge Network
                                         ▼
+-----------------------------------------------------------------------------------+
|                      NODE.JS EXPRESS BACKEND CONTAINER (PORT 5000)                |
|    - Helmet Security Headers & CORS Policy                                        |
|    - Rate Limiting (Global 500/15min, Auth 50/15min)                              |
|    - JWT Authentication & RBAC (`DOCTOR` / `ADMIN`)                               |
|    - Audit Logging Middleware                                                     |
|    - Multer Memory Storage (Audio upload max 25MB)                                |
+-----------------------------------------------------------------------------------+
             │                                                  │
             │ Prisma ORM / SQL                                 │ HTTP JSON Proxied
             ▼                                                  ▼
+-----------------------------+        +--------------------------------------------+
|  POSTGRESQL 16 CONTAINER    |        |       FASTAPI AI MICROSERVICE (PORT 8000)  |
|  - Users & Credentials      |        |  - Speech-to-Text Pipeline (Whisper/Mock)  |
|  - Patients & Consultations |        |  - Medical Entity Extraction (4 types)     |
|  - Clinical Summaries       |        |  - Concise Clinical Summarizer             |
|  - SOAP Reports (Signed)    |        |  - Structured SOAP Generator               |
|  - Alerts & Audit Logs      |        |  - Source-Faithfulness Protection Prompts  |
|  - Volume: `postgres_data`  |        +--------------------------------------------+
+-----------------------------+                             │
                                                            │ HTTPS External API (if enabled)
                                                            ▼
                                               +-------------------------+
                                               |  OpenAI API / Cloud LLM |
                                               +-------------------------+
```

---

## 3. Clinical Data Workflows

### 3.1 Voice-Based Clinical Documentation Workflow
```mermaid
sequenceDiagram
    autonumber
    actor Doctor
    participant Browser as React Frontend
    participant Nginx as Frontend Nginx
    participant Backend as Express API
    participant AI as FastAPI AI Service
    participant DB as PostgreSQL

    Doctor->>Browser: Click "Start Recording" & speak encounter notes
    Doctor->>Browser: Click "Stop Recording" (WAV/WebM Blob generated)
    Browser->>Nginx: POST /api/speech/transcribe (multipart audio)
    Nginx->>Backend: Forward to backend:5000
    Backend->>AI: Forward audio buffer to /speech/transcribe
    AI-->>Backend: Return transcribed text
    Backend-->>Browser: Return transcript JSON
    Note over Doctor,Browser: Doctor reviews & edits raw transcript in UI
    Doctor->>Browser: Click "Generate AI SOAP"
    Browser->>Backend: POST /api/ai/generate-soap + /api/ai/extract-entities
    Backend->>AI: Process clinical text with faithfulness rules
    AI-->>Backend: Return Subjective, Objective, Assessment, Plan & Entities
    Backend-->>Browser: Return structured clinical note
    Note over Doctor,Browser: Doctor edits, validates, and signs clinical note
    Doctor->>Browser: Click "Save & Finalize Consultation"
    Browser->>Backend: PUT /api/ai/soap/:id & POST /api/consultations
    Backend->>DB: Persist Consultation, ClinicalSummary, SOAPReport, AuditLog
    DB-->>Backend: Success confirmation
    Backend-->>Browser: 200 OK (Encounter Finalized)
```

---

## 4. AI & NLP Processing Architecture

### 4.1 Processing Modules
1. **Medical Entity Extraction**:
   - Classifies input text into 4 key clinical dimensions:
     - **Symptoms**: Subjective complaints (e.g. cough, fever, nausea).
     - **Diagnoses**: Identified medical conditions (e.g. diabetes mellitus, hypertension).
     - **Medications**: Prescriptions with dosages (e.g. metformin 500mg, lisinopril).
     - **Procedures**: Diagnostic or therapeutic interventions (e.g. chest X-ray, ECG).
2. **Clinical Summarization**:
   - Synthesizes verbose or unstructured transcripts into concise, grammatically coherent clinical summaries highlighting key timeline and symptom progression.
3. **Structured SOAP Generator**:
   - Formats notes according to standard clinical documentation guidelines:
     - **Subjective (S)**: Patient's stated history, chief complaint, duration.
     - **Objective (O)**: Vital signs, physical examination, laboratory observations explicitly provided.
     - **Assessment (A)**: Diagnostic impression or differential diagnosis.
     - **Plan (P)**: Prescriptions, lifestyle modifications, referrals, follow-up schedule.

### 4.2 Source-Faithfulness & Anti-Hallucination Safeguards
- **Negative Constraints**: System prompts explicitly forbid the AI from inventing vital signs (blood pressure, heart rate, SPO2), physical examination findings, unmentioned medications, or unstated diagnoses.
- **Explicit Omission Handling**: When clinical categories are omitted from the source text, the model is instructed to output `"None reported"` or `"Not provided"` rather than synthesizing plausible medical details.
- **Clinical Review Requirement**: Every AI-generated report carries an explicit disclaimer:
  > *AI-assisted clinical note. Requires physician verification and signature.*

---

## 5. Security & Isolation Architecture

- **Multi-Tenant Doctor Isolation**: Each consultation record is linked to a `doctorId`. When non-admin physicians query or mutate consultations, the query is scoped with `WHERE doctorId = req.user.userId`. Unauthorized cross-doctor access attempts are blocked with `403 Forbidden`.
- **Admin Privilege Boundaries**: Administrative actions (role management, account deactivation, audit inspection) are protected by `authorizeRoles('ADMIN')`.
- **Last-Admin Safeguard**: A backend guard prevents an administrator from demoting or disabling the only remaining active administrator account.
- **Audit Trails**: All state mutations generate persistent `AuditLog` rows recording user ID, action type, target entity, client IP address, and timestamp.
