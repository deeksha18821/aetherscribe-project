# AetherScribe - Development Roadmap & Phase Plan

## Overview

This document outlines the step-by-step implementation plan for AetherScribe. The application is built incrementally in distinct phases to ensure architectural integrity, modularity, code quality, and verifiable milestones.

---

## Phase Breakdown

### Phase 1: Requirements Analysis & System Architecture (Current Phase)
- **Status**: Completed / Pending Review
- **Deliverables**:
  - `docs/architecture.md`: High-level system architecture, technology stack, security boundaries, and folder structure.
  - `docs/database-design.md`: ERD definitions, table schemas, and Prisma ORM configuration.
  - `docs/api-design.md`: REST API specifications, request/response contracts, and status code conventions.
  - `docs/development-roadmap.md`: Implementation phase details and milestones.

---

### Phase 2: Project Scaffolding & Infrastructure
- **Objective**: Establish the core folder structure, package dependencies, environment configurations, and base application containers.
- **Deliverables**:
  - `frontend/`: React + TypeScript + Vite project initialized with Tailwind CSS, React Router, Lucide React, Axios, Recharts.
  - `backend/`: Node.js + Express + TypeScript project initialized with Prisma, Zod, JWT, bcryptjs, CORS, Helmet.
  - `ai-service/`: Python 3.11 FastAPI project with Pydantic, uvicorn, and service adapters.
  - `docker-compose.yml`: Multi-container configuration for PostgreSQL, Backend, Frontend, and AI Service.
  - `.env.example` files across root, backend, frontend, and ai-service.

---

### Phase 3: Database & Core Backend REST API
- **Objective**: Configure Prisma database migrations, seed data, and build all REST endpoints with validation, auth guards, and audit logging.
- **Deliverables**:
  - Prisma migrations & seed script generating synthetic users (Doctor, Admin) and patients.
  - Authentication routes (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`).
  - Patient CRUD routes (`/api/patients`).
  - Consultation CRUD routes (`/api/consultations`).
  - Dashboard stats & analytics endpoints (`/api/dashboard`).
  - Alerts API & Audit logging middleware.

---

### Phase 4: Python FastAPI AI & Speech Service
- **Objective**: Build NLP entity extractor, clinical summarizer engine, SOAP report generator, and speech-to-text transcription service.
- **Deliverables**:
  - FastAPI router endpoints (`/speech/transcribe`, `/ai/summarize`, `/ai/generate-soap`, `/ai/extract-entities`).
  - NLP entity parser isolating symptoms, diagnoses, medications, procedures.
  - Prompt pipeline adapters supporting OpenAI/Groq or fallback local clinical algorithms.
  - Speech-to-Text adapter with audio file handling (WAV, MP3, WebM).
  - Backend API integration proxying `/api/ai/*` and `/api/speech/*` to the FastAPI service.

---

### Phase 5: Frontend Design System & Authentication UI
- **Objective**: Build the healthcare-focused design system, global styles, components, layout shells, and auth flows.
- **Deliverables**:
  - Tailwind CSS dark/light theme, clinical typography, reusable UI components (Card, Button, Modal, Table, Input, Badge, Toast, Loader).
  - Top Navbar and Sidebar navigation for Doctor and Admin roles.
  - Public Landing Page featuring system capabilities and AI clinical workflow explanation.
  - Login & Register pages with React Hook Form & Zod schema validation.

---

### Phase 6: Doctor Workspace & AI Consultation Workflows
- **Objective**: Build patient management views and full clinical consultation recording, transcription, summarization, and SOAP editor features.
- **Deliverables**:
  - Patient list view with search, filter, pagination, and "Add Patient" modal.
  - Patient detail page with clinical timeline and history.
  - New Consultation Workflow:
    - Manual clinical note text editor.
    - Live voice recorder component with browser MediaRecorder API, microphone access indicator, audio playback, and waveform visualization.
    - Speech-to-text transcript generator and live transcript editor.
    - "Generate AI Summary & SOAP" triggers.
    - Interactive SOAP report viewer & editor with structured S/O/A/P inputs.
    - Mandatory AI disclaimer badge.
    - Save Consultation workflow storing record in PostgreSQL.

---

### Phase 7: Analytics Dashboard & Automated Alerts
- **Objective**: Implement interactive statistics, clinical trends, charts, and alert management.
- **Deliverables**:
  - Doctor Dashboard cards (Total Patients, Today's Consultations, AI Summaries, SOAP Reports, Alerts).
  - Recharts visual charts (Consultation trends over time, Patient demographics, Common symptoms distribution).
  - Alerts feed drawer/page with filter by severity and "Mark as read" functionality.

---

### Phase 8: Admin Module, Audit Logs & System Settings
- **Objective**: Implement administrative controls for user management, audit verification, and system settings.
- **Deliverables**:
  - Admin Dashboard overview metrics.
  - User management table (Create doctor accounts, edit role, deactivate).
  - System Audit Log viewer displaying security timestamps, user actions, and targeted entities.
  - System Settings panel (AI prompt parameters, speech recognition thresholds, notification settings).

---

### Phase 9: End-to-End Integration, Dockerization & Verification
- **Objective**: Verify full stack integration, validate synthetic data pipelines, run build checks, test Docker containers, and complete project documentation.
- **Deliverables**:
  - E2E functional test verification across frontend, backend, database, and AI service.
  - Comprehensive `README.md` with complete setup instructions, architecture diagrams, API docs, and Docker guides.
