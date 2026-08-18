# AetherScribe — AI-Powered Clinical Documentation System

[![Node.js](https://img.shields.io/badge/Node.js-20.x-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.x-cyan.svg)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-teal.svg)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue.svg)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.22-indigo.svg)](https://www.prisma.io/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED.svg)](https://www.docker.com/)

---

## 1. Project Overview
**AetherScribe** is a production-grade, AI-assisted clinical documentation and medical encounter summarization platform. It enables healthcare providers to capture consultations through voice recordings or structured text, convert speech into editable transcripts, extract medical entities using NLP, and generate structured **SOAP (Subjective, Objective, Assessment, Plan)** notes.

The platform provides a secure, role-based environment with dedicated physician workspaces, an administrative control panel, real-time database-driven clinical analytics, and an audit trail.

> **Clinical Disclaimer**: *AetherScribe is an AI-assisted clinical documentation tool designed to support healthcare providers. It does not provide medical diagnoses, treatment decisions, or replace the professional judgment of a licensed physician. All AI-generated notes must be reviewed, verified, and signed by a medical practitioner.*

---

## 2. Problem Statement
Physicians spend up to **50% of their working day on Electronic Health Record (EHR) data entry**, leading to clinical burnout, reduced face-to-face patient time, and documentation delays. 

**AetherScribe solves this problem by:**
- Eliminating manual transcription and formatting through automated Speech-to-Text and NLP.
- Generating standardized 4-part SOAP reports with medical entity classification.
- Enforcing source-faithfulness safeguards to prevent clinical hallucination of unmentioned vitals or diagnoses.
- Offering interactive physician review and edit controls before notes are finalized.

---

## 3. Key Features
- **Authentication & RBAC**: Stateless JWT authentication with distinct `DOCTOR` and `ADMIN` roles.
- **Patient Management**: Full patient profile CRUD, unique `patientCode` generation, search, and demographic tracking.
- **Consultation Workflows**: Dual-mode input (`TEXT` and `VOICE`) with `DRAFT`, `COMPLETED`, and `ARCHIVED` lifecycle states.
- **Voice Recording & Transcription**: In-browser audio capture with batch speech-to-text processing via OpenAI Whisper or fallback providers.
- **Transcript Review**: Interactive transcript editor allowing doctors to correct terminology prior to AI generation.
- **Medical Entity Extraction**: Automated classification of `symptoms`, `diagnoses`, `medications`, and `procedures`.
- **Structured SOAP Generation**: Automated drafting of Subjective, Objective, Assessment, and Plan clinical sections.
- **Physician SOAP Editing**: Full manual editing and persistent signature of AI-generated SOAP notes.
- **Clinical Analytics Dashboard**: Real-time aggregation of consultation volume, documentation modalities, and 7/30/90-day trends.
- **Clinical Alert System**: Workflow notices for allergies, follow-ups, and documentation alerts with read status tracking.
- **Admin Control Center**: Operational metrics, user directory management, account activation toggles, and role assignment.
- **Audit Logging**: Relational activity tracking capturing user actions, affected entities, IP addresses, and timestamps.
- **Multi-Stage Docker Orchestration**: Production-ready containerization for frontend (Nginx), backend (Node.js), AI service (FastAPI), and database (PostgreSQL).

---

## 4. System Architecture
AetherScribe is architected as a distributed 4-tier microservices application:

```
[ Web Browser ]
      │
      │ HTTP/1.1 (Port 3000)
      ▼
[ Frontend Nginx Container ]
      │ (Reverse proxy /api requests)
      ▼
[ Node.js / Express Backend Container (Port 5000) ]
      ├── (Prisma ORM / SQL) ──► [ PostgreSQL 16 Container (Port 5432) ]
      └── (HTTP JSON Proxy)   ──► [ FastAPI AI Microservice Container (Port 8000) ]
                                          │
                                          └──► [ Cloud LLM / Whisper API (Optional) ]
```

### Complete Voice Documentation Flow:
```
Doctor Audio ──► MediaRecorder (Blob) ──► POST /api/speech/transcribe ──► Whisper Engine
                                                                               │
AI Processing (SOAP + Entities) ◄── Doctor Transcript Review & Edit ◄──────────┘
      │
      ▼
Doctor Review & Signature ──► PUT /api/ai/soap/:id ──► PostgreSQL Persistent Storage
```

---

## 5. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts, Axios, React Router v6 |
| **Reverse Proxy** | Nginx 1.25 Alpine |
| **Backend API** | Node.js 20, Express, TypeScript, Prisma ORM, Zod, JWT, bcryptjs, Multer |
| **AI / NLP Microservice**| Python 3.11, FastAPI, Uvicorn, Pydantic, Requests, Pytest |
| **Database** | PostgreSQL 16 Alpine |
| **Containerization** | Docker, Docker Compose, Multi-stage Dockerfiles |

---

## 6. Frontend Architecture (`/frontend`)
- **Single Page Application (SPA)**: Built with React 18 and TypeScript with strict type checking.
- **Component Design**: Modular structure with reusable clinical components (`StatCard`, `AudioRecorder`, `SOAPEditor`, `AlertBadge`, `PatientSearch`).
- **Nginx Reverse Proxy**: Production multi-stage build serving static assets with gzip compression, security headers (`X-Frame-Options`, `CSP`), and reverse proxying `/api` traffic to the backend container.
- **State & Route Guards**: React Context for Auth state and Alert polling; role-based route wrappers (`<ProtectedRoute requiredRole="ADMIN" />`).

---

## 7. Backend Architecture (`/backend`)
- **RESTful API Gateway**: Modular Express application with typed routers, controllers, and services.
- **Middleware Pipeline**:
  - `helmet()` for secure HTTP headers.
  - `cors()` with origin filtering.
  - `express-rate-limit` for global (500 req/15min) and authentication (50 req/15min) throttling.
  - `authenticateJWT` verifying active status and extracting token claims.
  - `authorizeRoles` enforcing RBAC boundaries.
  - Centralized `errorHandler` converting exceptions into standardized JSON responses.

---

## 8. AI Microservice (`/ai-service`)
- **FastAPI Framework**: High-throughput asynchronous Python microservice.
- **Clinical Preprocessing & Parsing**: Text sanitization and prompt construction for clinical entity recognition.
- **Source-Faithfulness Guardrails**: Prompts explicitly forbid hallucination of unmentioned vitals, lab values, or diagnoses. Omitted fields are cleanly labeled `"None reported"` or `"Not provided"`.
- **Multi-Provider Architecture**: Supports `AI_PROVIDER=openai` for production LLM integration or `AI_PROVIDER=mock` for deterministic offline testing.

---

## 9. Speech-to-Text (`/api/speech`)
- **Audio Ingestion**: Accepts multipart audio payloads up to 25MB (`audio/wav`, `audio/mp3`, `audio/webm`, `audio/ogg`).
- **Provider Abstraction**: Configured via `SPEECH_PROVIDER=whisper` (OpenAI API) or `SPEECH_PROVIDER=fallback` (offline development).
- **Error Transparency**: When using `whisper`, missing API keys or transcription failures immediately return structured error responses (`500/502`) without silently inventing fake transcripts.

---

## 10. Database Architecture (`PostgreSQL 16`)
Managed via Prisma ORM with the following models:
- **`User`**: System accounts, password hashes, roles (`DOCTOR`, `ADMIN`), and active flags.
- **`Patient`**: Demographics, unique `patientCode`, blood groups, allergies, and medical history.
- **`Consultation`**: Encounters linked to `Patient` and `User` (doctor) with `inputType` (`TEXT`/`VOICE`) and status (`DRAFT`/`COMPLETED`).
- **`ClinicalSummary`**: 1-to-1 relation with `Consultation` storing synthesized summaries and JSON entity arrays.
- **`SOAPReport`**: 1-to-1 relation storing finalized Subjective, Objective, Assessment, and Plan text with update timestamps.
- **`Alert`**: Clinical warnings linked to patients and consultations with severity ratings (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`).
- **`AuditLog`**: System audit trail tracking user actions, entity types, target IDs, IP addresses, and timestamps.

---

## 11. Authentication & RBAC
- **Password Security**: Passwords hashed with `bcryptjs` (cost factor 10).
- **Stateless Tokens**: Signed with `HMAC-SHA256` containing `userId`, `email`, and `role`.
- **Role Isolation**:
  - `DOCTOR`: Access to patient records, consultation workflows, personal analytics, and alerts. Strictly blocked from viewing other doctors' consultations or accessing admin endpoints.
  - `ADMIN`: Platform overview metrics, user directory management, role promotion/demotion, and audit log inspection.
- **Last-Admin Protection**: Demoting the last active admin account is blocked with `400 Bad Request`.

---

## 12. Clinical Analytics Dashboard
- **Live Database Calculations**: Aggregates patient counts, total consultations, voice vs. text ratios, and completed SOAP reports directly from PostgreSQL.
- **Historical Trends**: Provides 7-day, 30-day, and 90-day time-series breakdowns visualized via Recharts.
- **Data Scoping**: Physicians only see metrics derived from their own clinical encounters.

---

## 13. Alert System
- **Event-Driven Clinical Alerts**: Triggers notifications for documented medication allergies, required follow-up dates, and incomplete documentation.
- **Management API**: List alerts (`GET /api/alerts`), mark individual alerts read (`PUT /api/alerts/:id/read`), or mark all read (`PUT /api/alerts/read-all`).

---

## 14. Admin Module
- **Platform Analytics**: Total users, active doctors, registered patients, cumulative consultations, and system-wide alert statistics.
- **User Administration**: View registered accounts, toggle active status (`isActive`), and assign roles.

---

## 15. Audit Logging
- **Compliance Trail**: Automatic database logging of critical events (`LOGIN`, `CREATE_PATIENT`, `UPDATE_PATIENT`, `CREATE_CONSULTATION`, `GENERATE_SOAP`).
- **Queryable Logs**: Paginated administrative API supporting filtering by action, user ID, and date ranges.

---

## 16. Docker Container Architecture
The platform is orchestrated via `docker-compose.yml` with 4 isolated containers:

| Container | Base Image | Internal Port | Host Port | Health Check |
| :--- | :--- | :--- | :--- | :--- |
| **`aetherscribe-frontend`** | `nginx:1.25-alpine` | 80 | 3000 | `wget -q --spider http://127.0.0.1:80/` |
| **`aetherscribe-backend`** | `node:20-alpine` | 5000 | 5000 | `curl -f http://127.0.0.1:5000/api/health` |
| **`aetherscribe-ai-service`**| `python:3.11-slim`| 8000 | 8000 | `curl -f http://127.0.0.1:8000/health` |
| **`aetherscribe-postgres`** | `postgres:16-alpine`| 5432 | Internal | `pg_isready` |

- **Network**: Private bridge network `aetherscribe-network`.
- **Persistence**: Named volume `postgres_data` ensures database persistence across container restarts.

---

## 17. Installation & Prerequisites
- **Node.js**: `v20.x` or higher
- **Python**: `3.11.x` or higher
- **PostgreSQL**: `16.x` (or Docker)
- **Docker & Docker Compose**: (Recommended for deployment)

---

## 18. Environment Variables
Create `.env` files based on `.env.example`:

```env
# Database Configuration
POSTGRES_USER=aetherscribe
POSTGRES_PASSWORD=aetherscribe_secure_password
POSTGRES_DB=aetherscribe_db
DATABASE_URL="postgresql://aetherscribe:aetherscribe_secure_password@localhost:5432/aetherscribe_db?schema=public"

# Backend Authentication
PORT=5000
NODE_ENV=development
JWT_SECRET=your_super_secret_jwt_key_at_least_32_chars
CORS_ORIGIN=http://localhost:3000

# AI & Speech Microservice
AI_SERVICE_URL=http://localhost:8000
AI_PROVIDER=mock                # 'mock' or 'openai'
AI_API_KEY=                      # Required if AI_PROVIDER=openai
LLM_MODEL=gpt-4o

SPEECH_PROVIDER=fallback        # 'fallback' or 'whisper'
SPEECH_API_KEY=                  # Required if SPEECH_PROVIDER=whisper
SPEECH_MODEL=whisper-1
```

---

## 19. Local Development

### 1. Database Setup
```bash
# Start PostgreSQL locally and sync schema
cd backend
npm install
npx prisma db push
```

### 2. Start Backend API
```bash
cd backend
npm run dev
# Backend runs at http://localhost:5000
```

### 3. Start AI Microservice
```bash
cd ai-service
python -m venv venv
source venv/bin/activate # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
# AI service runs at http://localhost:8000
```

### 4. Start Frontend Application
```bash
cd frontend
npm install
npm run dev
# Frontend runs at http://localhost:3000
```

---

## 20. Docker Deployment

### Start the Complete Stack
```bash
# Build and start all 4 containers in detached mode
docker compose up -d --build
```

### Verify Service Status
```bash
docker compose ps
```

### Inspect Logs
```bash
docker compose logs -f backend
docker compose logs -f ai-service
```

### Stop the Stack (Preserving Data)
```bash
docker compose down
```

---

## 21. Testing & Quality Assurance

### Verified Test Results

| Test Suite | Scope | Result | Status |
| :--- | :--- | :--- | :--- |
| **AI Unit Tests (`pytest`)** | Health, Entity Extraction, Summarization, SOAP Generation, Source Faithfulness | 7 / 7 Passed | ✅ **100%** |
| **Backend Build (`tsc`)** | TypeScript strict compilation | 0 Errors | ✅ **100%** |
| **Frontend Build (`vite`)** | TypeScript & Production bundle packaging | 0 Errors | ✅ **100%** |
| **Master Integration (`Phase 9`)**| End-to-End Auth, CRUD, STT, AI, Analytics, Alerts, Admin, RBAC | 39 / 39 Passed | ✅ **100%** |
| **Docker Stack (`Phase 10`)** | Live multi-container networking & persistence validation | 39 / 39 Passed | ✅ **100%** |

### Run Tests Locally
```bash
# Backend compilation
cd backend && npm run build

# Frontend compilation
cd frontend && npm run build

# AI test suite
cd ai-service && pytest
```

---

## 22. Security & Compliance
- **Data Protection**: Input sanitization via Zod schemas and SQL injection protection via Prisma parameterization.
- **Doctor Data Isolation**: Enforces tenant boundaries ensuring physicians cannot inspect or modify other practitioners' records.
- **Audit Logging**: Captures mutation timestamps, user identifiers, and IP addresses.
- **Secret Isolation**: Secrets managed via environment variables; excluded from all container images via `.dockerignore`.

---

## 23. Current System Limitations
1. **Batch Audio Processing**: Audio is processed as complete recordings; real-time streaming speech recognition is not implemented.
2. **External API Dependence**: Real-time AI and Whisper modes require active third-party API keys and internet connectivity.
3. **In-Memory Rate Limiter**: Rate limiting is tracked in-memory; multi-instance horizontal scaling requires a Redis store.
4. **Local / Compose Scope**: Docker configuration is designed for single-host Docker Compose rather than Kubernetes/cloud infrastructure.

---

## 24. Future Enhancements
- **WebSocket Streaming Transcription**: Real-time word-by-word transcription during patient encounters.
- **FHIR / HL7 EHR Integration**: Direct export of signed SOAP notes to hospital electronic health record systems.
- **Multi-Factor Authentication (MFA)**: TOTP / Authenticator app support for enhanced physician account security.
- **Automated Medical Coding**: Automated suggestion of ICD-10 diagnostic codes and CPT billing codes from extracted entities.
- **Redis Cache & Session Invalidation**: Centralized token blocklist for immediate stateless session revocation.
