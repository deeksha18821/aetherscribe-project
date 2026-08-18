# AetherScribe - API Design Specification

> **Note**: For the complete, implemented API endpoint reference, see [API.md](file:///c:/Users/Dee/OneDrive/Documents/mca/aetherscribe-project/docs/API.md).

## 1. Overview & Conventions

All backend APIs are served under the `/api` base path over HTTPS. Responses follow a standardized JSON format.

### 1.1 Headers
- `Content-Type: application/json` (or `multipart/form-data` for audio uploads)
- `Authorization: Bearer <JWT_TOKEN>` (for protected routes)

### 1.2 Standard Response Structure
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### 1.3 Standard Error Structure
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR | UNAUTHORIZED | NOT_FOUND | INTERNAL_ERROR",
    "message": "Detailed description of the error",
    "details": []
  }
}
```

---

## 2. Authentication Module (`/api/auth`)

### 2.1 Register User
- **Method**: `POST`
- **Path**: `/api/auth/register`
- **Access**: Public
- **Request Body**:
```json
{
  "name": "Dr. Eleanor Vance",
  "email": "eleanor.vance@aetherscribe.com",
  "password": "SecurePassword123!",
  "role": "DOCTOR",
  "specialty": "Cardiology"
}
```
- **Response** (`201 Created`):
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOi...",
    "user": {
      "id": "u-12345",
      "name": "Dr. Eleanor Vance",
      "email": "eleanor.vance@aetherscribe.com",
      "role": "DOCTOR",
      "specialty": "Cardiology"
    }
  }
}
```

### 2.2 Login User
- **Method**: `POST`
- **Path**: `/api/auth/login`
- **Access**: Public
- **Request Body**:
```json
{
  "email": "eleanor.vance@aetherscribe.com",
  "password": "SecurePassword123!"
}
```
- **Response** (`200 OK`): Token & User object.

### 2.3 Get Current User Profile
- **Method**: `GET`
- **Path**: `/api/auth/me`
- **Access**: Protected (`DOCTOR`, `ADMIN`)
- **Response** (`200 OK`): Authenticated user payload.

---

## 3. Users Management Module (`/api/users`)

### 3.1 List All Users
- **Method**: `GET`
- **Path**: `/api/users`
- **Access**: Protected (`ADMIN`)
- **Query Params**: `role`, `search`, `page`, `limit`

### 3.2 Get User Details
- **Method**: `GET`
- **Path**: `/api/users/:id`
- **Access**: Protected (`ADMIN` or self)

### 3.3 Update User
- **Method**: `PUT`
- **Path**: `/api/users/:id`
- **Access**: Protected (`ADMIN` or self)

### 3.4 Delete User
- **Method**: `DELETE`
- **Path**: `/api/users/:id`
- **Access**: Protected (`ADMIN`)

---

## 4. Patient Management Module (`/api/patients`)

### 4.1 Create Patient
- **Method**: `POST`
- **Path**: `/api/patients`
- **Access**: Protected (`DOCTOR`, `ADMIN`)
- **Request Body**:
```json
{
  "name": "Synthetic Patient Jane Doe",
  "dateOfBirth": "1985-04-12",
  "gender": "Female",
  "phone": "+1-555-0192",
  "email": "jane.doe@example.com",
  "bloodGroup": "O+",
  "allergies": "Penicillin, Latex",
  "medicalHistory": "Hypertension diagnosed 2020, Asthma"
}
```

### 4.2 List Patients
- **Method**: `GET`
- **Path**: `/api/patients`
- **Access**: Protected (`DOCTOR`, `ADMIN`)
- **Query Params**: `search` (name, patientCode, phone), `page`, `limit`

### 4.3 Get Patient by ID
- **Method**: `GET`
- **Path**: `/api/patients/:id`
- **Access**: Protected (`DOCTOR`, `ADMIN`)
- **Response**: Includes consultation history & alerts.

### 4.4 Update Patient
- **Method**: `PUT`
- **Path**: `/api/patients/:id`

### 4.5 Delete Patient
- **Method**: `DELETE`
- **Path**: `/api/patients/:id`

---

## 5. Consultations Module (`/api/consultations`)

### 5.1 Create Consultation
- **Method**: `POST`
- **Path**: `/api/consultations`
- **Access**: Protected (`DOCTOR`)
- **Request Body**:
```json
{
  "patientId": "p-98765",
  "inputType": "VOICE",
  "rawText": "Doctor's direct notes if typed...",
  "transcript": "Transcribed clinical narrative...",
  "status": "COMPLETED",
  "summary": "AI Generated summary text...",
  "soapReport": {
    "subjective": "Patient reports 3-day history of sharp chest tightness...",
    "objective": "BP 138/88 mmHg, HR 78 bpm, lungs clear...",
    "assessment": "Suspected chest wall strain vs. mild gastroesophageal reflux...",
    "plan": "Start OTC Antacid, ECG ordered, follow up in 1 week..."
  }
}
```

### 5.2 List Consultations
- **Method**: `GET`
- **Path**: `/api/consultations`
- **Query Params**: `patientId`, `doctorId`, `status`, `dateFrom`, `dateTo`, `search`

### 5.3 Get Consultation by ID
- **Method**: `GET`
- **Path**: `/api/consultations/:id`

### 5.4 Update Consultation
- **Method**: `PUT`
- **Path**: `/api/consultations/:id`

---

## 6. AI & Speech Service Integration Module (`/api/ai` & `/api/speech`)

### 6.1 Transcribe Speech to Text
- **Method**: `POST`
- **Path**: `/api/speech/transcribe`
- **Content-Type**: `multipart/form-data`
- **Body**: `audio` file (WAV/WebM/MP3)
- **Response**:
```json
{
  "success": true,
  "data": {
    "transcript": "Patient complains of persistent dry cough and mild fever lasting four days..."
  }
}
```

### 6.2 Summarize Clinical Text
- **Method**: `POST`
- **Path**: `/api/ai/summarize`
- **Request Body**:
```json
{
  "consultationId": "opt-123",
  "text": "Patient is a 45yo female with shortness of breath..."
}
```
- **Response**:
```json
{
  "success": true,
  "data": {
    "summary": "45-year-old female presenting with acute shortness of breath and wheezing...",
    "entities": {
      "symptoms": ["shortness of breath", "wheezing"],
      "diagnoses": ["Asthma exacerbation"],
      "medications": ["Albuterol inhaler"],
      "procedures": ["Pulse oximetry", "Spirometry"]
    },
    "disclaimer": "AI-generated documentation is for assistance only and must be reviewed by a qualified healthcare professional."
  }
}
```

### 6.3 Generate SOAP Report
- **Method**: `POST`
- **Path**: `/api/ai/generate-soap`
- **Request Body**:
```json
{
  "consultationId": "opt-123",
  "text": "Full clinical notes text..."
}
```
- **Response**:
```json
{
  "success": true,
  "data": {
    "subjective": "Patient reports progressive dyspnea on exertion over 48 hours.",
    "objective": "SpO2 94% on room air, bilateral expiratory wheezes.",
    "assessment": "Moderate asthma exacerbation.",
    "plan": "Nebulized albuterol, short course oral prednisone.",
    "disclaimer": "AI-generated documentation is for assistance only and must be reviewed by a qualified healthcare professional."
  }
}
```

---

## 7. Dashboard & Analytics Module (`/api/dashboard`)

### 7.1 Dashboard Key Stats
- **Method**: `GET`
- **Path**: `/api/dashboard/stats`
- **Response**:
```json
{
  "success": true,
  "data": {
    "totalPatients": 128,
    "todayConsultations": 14,
    "totalConsultations": 412,
    "aiSummariesGenerated": 389,
    "soapReportsGenerated": 375,
    "unreadAlerts": 3
  }
}
```

### 7.2 Analytics Data
- **Method**: `GET`
- **Path**: `/api/dashboard/analytics`
- **Response**: Consultation trends, patient age demographics, common symptoms breakdown.

---

## 8. Alerts Module (`/api/alerts`)

### 8.1 List Alerts
- **Method**: `GET`
- **Path**: `/api/alerts`
- **Query Params**: `isRead`, `severity`

### 8.2 Mark Alert as Read
- **Method**: `PUT`
- **Path**: `/api/alerts/:id/read`

---

## 9. Admin & Audit Logs Module (`/api/admin`)

### 9.1 Get Audit Logs
- **Method**: `GET`
- **Path**: `/api/admin/audit-logs`
- **Access**: `ADMIN`

### 9.2 Get / Update System Settings
- **Method**: `GET`, `PUT`
- **Path**: `/api/admin/system-settings`
- **Access**: `ADMIN`
