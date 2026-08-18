import { Patient } from './patient';

export type InputType = 'TEXT' | 'VOICE';
export type ConsultationStatus = 'DRAFT' | 'COMPLETED' | 'ARCHIVED';

export interface DoctorSummary {
  id: string;
  name: string;
  specialty?: string | null;
  email?: string;
}

export interface Consultation {
  id: string;
  patientId: string;
  doctorId: string;
  consultationDate: string;
  inputType: InputType;
  rawText?: string | null;
  transcript?: string | null;
  status: ConsultationStatus;
  createdAt: string;
  updatedAt: string;
  patient?: Patient;
  doctor?: DoctorSummary;
  clinicalSummary?: any;
  soapReport?: any;
}

export interface CreateConsultationInput {
  patientId: string;
  inputType?: InputType;
  rawText?: string;
  transcript?: string;
  status?: ConsultationStatus;
}

export interface UpdateConsultationInput {
  inputType?: InputType;
  rawText?: string;
  transcript?: string;
  status?: ConsultationStatus;
}

export interface ConsultationListResponse {
  consultations: Consultation[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ConsultationQueryParams {
  patientId?: string;
  doctorId?: string;
  status?: string;
  inputType?: string;
  search?: string;
  page?: number;
  limit?: number;
}
