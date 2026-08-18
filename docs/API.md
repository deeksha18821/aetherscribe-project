# AetherScribe REST API Documentation

## Overview
The AetherScribe backend exposes a secure RESTful API built on Node.js and Express. All protected endpoints require a valid JSON Web Token (JWT) provided in the `Authorization` header using the `Bearer <token>` scheme.

- **Base URL**: `http://localhost:5000/api` (or `http://localhost:3000/api` when routed through the Nginx reverse proxy)
- **Content Type**: `application/json` (except `/api/speech/transcribe` which uses `multipart/form-data`)

---

## Response Format Standard

### Success Response
```json
{
  "success": true,
  "message": "Operation description",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "message": "Detailed error explanation",
    "details": [ ... ]
  }
}
```

---

## 1. Health Endpoint

### `GET /api/health`
- **Authentication**: None (Public)
- **Authorization**: Public
- **Purpose**: Microservice health check and uptime probe.
- **Request**: None
- **Response**: `200 OK`
```json
{
  "success": true,
  "message": "AetherScribe Backend API is operational",
  "data": {
    "status": "healthy",
    "service": "aetherscribe-backend",
    "timestamp": "2026-08-18T08:50:55.582Z",
    "uptime": 45.12
  }
}
```

---

## 2. Authentication API (`/api/auth`)

### `POST /api/auth/register`
- **Authentication**: None (Public)
- **Authorization**: Public
- **Purpose**: Register a new physician or admin account.
- **Request Body**:
```json
{
  "name": "Dr. Jane Foster",
  "email": "jane.foster@hospital.org",
  "password": "Password123!",
  "role": "DOCTOR",
  "specialty": "Cardiology"
}
```
- **Response**: `201 Created`
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "token": "eyJhbGciOi...",
    "user": {
      "id": "uuid",
      "name": "Dr. Jane Foster",
      "email": "jane.foster@hospital.org",
      "role": "DOCTOR",
      "specialty": "Cardiology",
      "isActive": true,
      "createdAt": "2026-08-18T...",
      "updatedAt": "2026-08-18T..."
    }
  }
}
```

### `POST /api/auth/login`
- **Authentication**: None (Public)
- **Authorization**: Public
- **Purpose**: Authenticate user credentials and issue a signed JWT.
- **Request Body**:
```json
{
  "email": "jane.foster@hospital.org",
  "password": "Password123!"
}
```
- **Response**: `200 OK`
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOi...",
    "user": {
      "id": "uuid",
      "name": "Dr. Jane Foster",
      "email": "jane.foster@hospital.org",
      "role": "DOCTOR",
      "specialty": "Cardiology",
      "isActive": true
    }
  }
}
```

### `GET /api/auth/me`
- **Authentication**: Required (`Bearer <JWT>`)
- **Authorization**: Any active authenticated user
- **Purpose**: Retrieve profile details of the currently authenticated user.
- **Response**: `200 OK`

---

## 3. Patient Management API (`/api/patients`)

### `POST /api/patients`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: Create a new patient record with an auto-generated `patientCode`.
- **Request Body**:
```json
{
  "name": "Eleanor Vance",
  "dateOfBirth": "1985-04-12",
  "gender": "Female",
  "phone": "+1-555-0199",
  "email": "eleanor.vance@example.com",
  "bloodGroup": "A+",
  "allergies": "Penicillin",
  "medicalHistory": "Mild asthma"
}
```
- **Response**: `201 Created`

### `GET /api/patients`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: Retrieve a paginated list of patients with optional search query (`?search=Eleanor`).
- **Response**: `200 OK`

### `GET /api/patients/:id`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: Fetch a single patient record by UUID along with their consultation history.
- **Response**: `200 OK`

### `PUT /api/patients/:id`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: Update an existing patient's clinical profile.
- **Response**: `200 OK`

### `DELETE /api/patients/:id`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: Remove a patient record.
- **Response**: `200 OK`

---

## 4. Consultation Management API (`/api/consultations`)

### `POST /api/consultations`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: Create a consultation encounter with notes/transcript.
- **Request Body**:
```json
{
  "patientId": "patient-uuid",
  "inputType": "VOICE",
  "rawText": "Patient reports sore throat and fever for 2 days.",
  "transcript": "Patient reports sore throat and fever for 2 days.",
  "status": "DRAFT"
}
```
- **Response**: `201 Created`

### `GET /api/consultations`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: List consultations. Enforces doctor isolation (doctors only receive their own consultations; admins can view all).
- **Response**: `200 OK`

### `GET /api/consultations/:id`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: Fetch a consultation with attached `ClinicalSummary` and `SOAPReport`.
- **Response**: `200 OK` (or `403 Forbidden` if accessed by an unauthorized doctor).

### `PUT /api/consultations/:id`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: Update consultation content, transcript, or status (`DRAFT` → `COMPLETED`).
- **Response**: `200 OK`

---

## 5. Speech-to-Text API (`/api/speech`)

### `POST /api/speech/transcribe`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: Transcribe an uploaded audio file into clinical text.
- **Request**: `multipart/form-data` with field `audio` (WAV, MP3, WebM, OGG; max 25MB).
- **Response**: `200 OK`
```json
{
  "success": true,
  "message": "Audio transcribed successfully",
  "data": {
    "transcript": "Patient presents with persistent dry cough and mild fever.",
    "durationSeconds": 14.2,
    "provider": "whisper"
  }
}
```

---

## 6. AI & NLP Processing API (`/api/ai`)

### `POST /api/ai/extract-entities`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: Extract structured clinical entities (`symptoms`, `diagnoses`, `medications`, `procedures`).
- **Request Body**:
```json
{
  "text": "Patient has hypertension and takes lisinopril 10mg daily."
}
```
- **Response**: `200 OK`
```json
{
  "success": true,
  "message": "Entities extracted successfully",
  "data": {
    "entities": {
      "symptoms": [],
      "diagnoses": ["hypertension"],
      "medications": ["lisinopril 10mg"],
      "procedures": []
    },
    "disclaimer": "AI-generated output. Requires clinical review."
  }
}
```

### `POST /api/ai/summarize`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: Generate a concise clinical summary from raw text or transcript.
- **Request Body**:
```json
{
  "consultationId": "consultation-uuid",
  "text": "Full consultation text..."
}
```
- **Response**: `200 OK`

### `POST /api/ai/generate-soap`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: Generate a complete 4-part SOAP report (Subjective, Objective, Assessment, Plan).
- **Request Body**:
```json
{
  "consultationId": "consultation-uuid",
  "text": "Patient reports productive cough, lungs clear to auscultation, acute bronchitis suspected, rest and hydration advised."
}
```
- **Response**: `200 OK`
```json
{
  "success": true,
  "message": "SOAP report generated successfully",
  "data": {
    "soapReport": {
      "subjective": "Productive cough for several days.",
      "objective": "Lungs clear to auscultation bilaterally.",
      "assessment": "Acute bronchitis.",
      "plan": "Adequate hydration, rest, return if dyspnea develops."
    },
    "disclaimer": "AI-assisted clinical note. Physician signature required."
  }
}
```

### `PUT /api/ai/soap/:consultationId`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: Save physician edits and finalize a SOAP report in the database.
- **Request Body**:
```json
{
  "subjective": "Updated subjective notes...",
  "objective": "Updated objective vitals...",
  "assessment": "Updated clinical assessment...",
  "plan": "Updated treatment plan..."
}
```
- **Response**: `200 OK`

---

## 7. Clinical Analytics & Dashboard API (`/api/dashboard`)

### `GET /api/dashboard/stats`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: Fetch real-time aggregated metrics computed from PostgreSQL.
- **Response**: `200 OK`
```json
{
  "success": true,
  "data": {
    "totalPatients": 42,
    "totalConsultations": 118,
    "voiceConsultations": 64,
    "textConsultations": 54,
    "soapReportsGenerated": 112,
    "activeAlerts": 3
  }
}
```

### `GET /api/dashboard/analytics`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: Retrieve historical consultation trends over a configurable time range (`?range=7d` | `30d` | `90d`).
- **Response**: `200 OK`
```json
{
  "success": true,
  "data": {
    "range": "30d",
    "trends": [
      { "date": "2026-08-01", "total": 4, "voice": 2, "text": 2 },
      { "date": "2026-08-02", "total": 6, "voice": 4, "text": 2 }
    ]
  }
}
```

---

## 8. Clinical Alert API (`/api/alerts`)

### `GET /api/alerts`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: List unread and read clinical alerts.
- **Response**: `200 OK`

### `PUT /api/alerts/:id/read`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: Mark a specific alert as read.
- **Response**: `200 OK`

### `PUT /api/alerts/read-all`
- **Authentication**: Required
- **Authorization**: `DOCTOR`, `ADMIN`
- **Purpose**: Mark all pending alerts as read.
- **Response**: `200 OK`

---

## 9. Admin & Security API (`/api/admin`)

*Strict Guard*: All endpoints in this router require a valid JWT with the `ADMIN` role. Requests from users with the `DOCTOR` role return `403 Forbidden`.

### `GET /api/admin/stats`
- **Purpose**: System-wide operational statistics (total users, doctors, admins, patients, encounters, summaries, alerts).
- **Response**: `200 OK`

### `GET /api/admin/users`
- **Purpose**: List all system users with roles, active statuses, and creation timestamps.
- **Response**: `200 OK`

### `GET /api/admin/users/:id`
- **Purpose**: Get specific user details and activity counts.
- **Response**: `200 OK`

### `PUT /api/admin/users/:id/status`
- **Purpose**: Activate or deactivate a user account (`{ "isActive": false }`).
- **Response**: `200 OK`

### `PUT /api/admin/users/:id/role`
- **Purpose**: Promote/demote a user (`{ "role": "ADMIN" }` or `{ "role": "DOCTOR" }`).
- **Safety Rule**: Demoting the last active administrator is strictly rejected with `400 Bad Request`.
- **Response**: `200 OK`

### `GET /api/admin/audit-logs`
- **Purpose**: Retrieve paginated audit logs with search, user filtering, and action filtering (`?page=1&limit=20&action=CREATE_PATIENT`).
- **Response**: `200 OK`
