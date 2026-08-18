export interface Patient {
  id: string;
  patientCode: string;
  name: string;
  dateOfBirth: string;
  age: number;
  gender: string;
  phone?: string | null;
  email?: string | null;
  bloodGroup?: string | null;
  allergies?: string | null;
  medicalHistory?: string | null;
  createdAt: string;
  updatedAt: string;
  consultations?: any[];
  alerts?: any[];
}

export interface CreatePatientInput {
  name: string;
  dateOfBirth: string;
  gender: string;
  phone?: string;
  email?: string;
  bloodGroup?: string;
  allergies?: string;
  medicalHistory?: string;
}

export type UpdatePatientInput = Partial<CreatePatientInput>;

export interface PatientListResponse {
  patients: Patient[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface PatientQueryParams {
  search?: string;
  gender?: string;
  bloodGroup?: string;
  page?: number;
  limit?: number;
}
