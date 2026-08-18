# AetherScribe Database Architecture & Data Dictionary

## 1. Overview
AetherScribe utilizes **PostgreSQL 16** managed via **Prisma ORM**. The schema is engineered to ensure data isolation, referential integrity, and efficient querying across clinical encounters, patient records, and system audit trails.

---

## 2. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    User ||--o{ Consultation : "conducts (doctor)"
    User ||--o{ AuditLog : "initiates"
    Patient ||--o{ Consultation : "receives"
    Patient ||--o{ Alert : "associated with"
    Consultation ||--o| ClinicalSummary : "generates"
    Consultation ||--o| SOAPReport : "generates"
    Consultation ||--o{ Alert : "triggers"

    User {
        String id PK "UUID"
        String name "Full Name"
        String email UK "Unique email"
        String passwordHash "Bcrypt hash"
        String role "DOCTOR | ADMIN"
        Boolean isActive "Account status"
        String specialty "Optional specialty"
        DateTime createdAt "Timestamp"
        DateTime updatedAt "Timestamp"
    }

    Patient {
        String id PK "UUID"
        String patientCode UK "e.g. PAT-928371"
        String name "Patient Full Name"
        DateTime dateOfBirth "DOB"
        Int age "Calculated age"
        String gender "Gender"
        String phone "Contact number"
        String email "Contact email"
        String bloodGroup "e.g. O+, A-"
        String allergies "Allergies list"
        String medicalHistory "Past conditions"
        DateTime createdAt "Timestamp"
        DateTime updatedAt "Timestamp"
    }

    Consultation {
        String id PK "UUID"
        String patientId FK "References Patient.id"
        String doctorId FK "References User.id"
        DateTime consultationDate "Encounter timestamp"
        String inputType "TEXT | VOICE"
        String rawText "Original notes"
        String transcript "STT transcribed text"
        String status "DRAFT | COMPLETED | ARCHIVED"
        DateTime createdAt "Timestamp"
        DateTime updatedAt "Timestamp"
    }

    ClinicalSummary {
        String id PK "UUID"
        String consultationId FK, UK "1-to-1 with Consultation"
        String summary "Structured summary"
        String entities "JSON string of extracted entities"
        DateTime createdAt "Timestamp"
    }

    SOAPReport {
        String id PK "UUID"
        String consultationId FK, UK "1-to-1 with Consultation"
        String subjective "Subjective section"
        String objective "Objective section"
        String assessment "Assessment section"
        String plan "Plan section"
        DateTime createdAt "Timestamp"
        DateTime updatedAt "Timestamp"
    }

    Alert {
        String id PK "UUID"
        String patientId FK "References Patient.id"
        String consultationId FK "References Consultation.id"
        String type "Alert category"
        String severity "LOW | MEDIUM | HIGH | CRITICAL"
        String message "Alert text"
        Boolean isRead "Read status"
        DateTime createdAt "Timestamp"
    }

    AuditLog {
        String id PK "UUID"
        String userId FK "References User.id"
        String action "Action type"
        String entity "Target table/resource"
        String entityId "Target UUID"
        String ipAddress "Client IP address"
        DateTime createdAt "Timestamp"
    }
```

---

## 3. Data Models Specification

### 3.1 Model: `User`
Stores system accounts for physicians and platform administrators.

| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String` | `@id @default(uuid())` | Primary key UUID. |
| `name` | `String` | | Full name of the user / physician. |
| `email` | `String` | `@unique` | Unique login email address. |
| `passwordHash` | `String` | | Salted bcrypt password hash. |
| `role` | `String` | `@default("DOCTOR")` | Access control role (`DOCTOR`, `ADMIN`). |
| `isActive` | `Boolean` | `@default(true)` | Active status flag; disabled users cannot authenticate. |
| `specialty` | `String?` | Optional | Medical specialty (e.g., General Practice, Pediatrics). |
| `createdAt` | `DateTime` | `@default(now())` | Account creation timestamp. |
| `updatedAt` | `DateTime` | `@updatedAt` | Timestamp of last profile update. |

---

### 3.2 Model: `Patient`
Stores patient demographic and baseline clinical profiles.

| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String` | `@id @default(uuid())` | Primary key UUID. |
| `patientCode` | `String` | `@unique, @index` | Human-readable unique identifier (`PAT-XXXXXX`). |
| `name` | `String` | `@index` | Patient full name. |
| `dateOfBirth` | `DateTime` | | Patient date of birth. |
| `age` | `Int` | | Patient age in years. |
| `gender` | `String` | | Gender identity. |
| `phone` | `String?` | Optional | Contact telephone number. |
| `email` | `String?` | Optional | Contact email address. |
| `bloodGroup` | `String?` | Optional | Blood type (e.g., A+, O-, AB+). |
| `allergies` | `String?` | Optional | Documented drug or environmental allergies. |
| `medicalHistory` | `String?` | Optional | Documented chronic medical conditions. |
| `createdAt` | `DateTime` | `@default(now())` | Registration timestamp. |
| `updatedAt` | `DateTime` | `@updatedAt` | Last modification timestamp. |

---

### 3.3 Model: `Consultation`
Represents an individual clinical encounter between a physician and patient.

| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String` | `@id @default(uuid())` | Primary key UUID. |
| `patientId` | `String` | `@index, FK -> Patient.id` | Foreign key referencing the patient. |
| `doctorId` | `String` | `@index, FK -> User.id` | Foreign key referencing the consulting physician. |
| `consultationDate` | `DateTime` | `@default(now())` | Date and time the encounter occurred. |
| `inputType` | `String` | `@default("TEXT")` | Documentation modality (`TEXT`, `VOICE`). |
| `rawText` | `String?` | Optional | Physician's typed clinical notes. |
| `transcript` | `String?` | Optional | Transcribed audio text. |
| `status` | `String` | `@default("DRAFT")` | Lifecycle state (`DRAFT`, `COMPLETED`, `ARCHIVED`). |
| `createdAt` | `DateTime` | `@default(now())` | Encounter creation timestamp. |
| `updatedAt` | `DateTime` | `@updatedAt` | Last update timestamp. |

---

### 3.4 Model: `ClinicalSummary`
1-to-1 relation with `Consultation` containing NLP summaries and extracted entities.

| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String` | `@id @default(uuid())` | Primary key UUID. |
| `consultationId` | `String` | `@unique, FK -> Consultation.id` | Foreign key to Consultation (`onDelete: Cascade`). |
| `summary` | `String` | | Synthesized medical encounter summary. |
| `entities` | `String?` | Optional | JSON string of extracted symptoms, diagnoses, medications, procedures. |
| `createdAt` | `DateTime` | `@default(now())` | Generation timestamp. |

---

### 3.5 Model: `SOAPReport`
1-to-1 relation with `Consultation` containing the finalized 4-part clinical note.

| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String` | `@id @default(uuid())` | Primary key UUID. |
| `consultationId` | `String` | `@unique, FK -> Consultation.id` | Foreign key to Consultation (`onDelete: Cascade`). |
| `subjective` | `String` | | Patient symptoms and chief complaints. |
| `objective` | `String` | | Physical findings, vitals, and observations. |
| `assessment` | `String` | | Diagnostic impressions and differential diagnosis. |
| `plan` | `String` | | Treatment regimen, medications, and follow-up. |
| `createdAt` | `DateTime` | `@default(now())` | Creation timestamp. |
| `updatedAt` | `DateTime` | `@updatedAt` | Timestamp of physician edit / signing. |

---

### 3.6 Model: `Alert`
Stores clinical and workflow notifications triggered during documentation.

| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String` | `@id @default(uuid())` | Primary key UUID. |
| `patientId` | `String` | `@index, FK -> Patient.id` | Foreign key to Patient. |
| `consultationId` | `String?` | Optional, FK -> Consultation.id | Optional reference to specific encounter. |
| `type` | `String` | | Alert category (e.g. `ALLERGY_WARNING`, `FOLLOW_UP`). |
| `severity` | `String` | `@default("MEDIUM")` | `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`. |
| `message` | `String` | | Clinical alert message text. |
| `isRead` | `Boolean` | `@default(false), @index` | Read / dismissed status. |
| `createdAt` | `DateTime` | `@default(now())` | Generation timestamp. |

---

### 3.7 Model: `AuditLog`
Records mutations and security events across the platform.

| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String` | `@id @default(uuid())` | Primary key UUID. |
| `userId` | `String` | `@index, FK -> User.id` | User who initiated the action. |
| `action` | `String` | | Action performed (e.g. `CREATE_PATIENT`, `LOGIN`). |
| `entity` | `String` | | Affected entity (e.g. `PATIENT`, `SOAP_REPORT`). |
| `entityId` | `String?` | Optional | ID of the affected resource. |
| `ipAddress` | `String?` | Optional | Client IP address. |
| `createdAt` | `DateTime` | `@default(now()), @index` | Event timestamp. |

---

## 4. Schema Synchronization Strategy
- **Development & Container Startup**: Schema is synchronized using `npx prisma db push --skip-generate` in `backend/docker-entrypoint.sh`. This ensures safe, idempotent schema synchronization against existing and fresh PostgreSQL instances without data destruction.
- **Production Evolution**: When strict schema revision rollback tracking is required in CI/CD pipelines, baseline migrations can be generated with `npx prisma migrate dev`.
