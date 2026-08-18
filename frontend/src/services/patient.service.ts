import api from './api';
import {
  Patient,
  CreatePatientInput,
  UpdatePatientInput,
  PatientListResponse,
  PatientQueryParams,
} from '../types/patient';
import { ApiResponse } from '../types/auth';

export const patientService = {
  getPatients: async (params: PatientQueryParams = {}): Promise<PatientListResponse> => {
    const response = await api.get<ApiResponse<PatientListResponse>>('/patients', { params });
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to fetch patients list');
    }
    return response.data.data;
  },

  getPatientById: async (id: string): Promise<Patient> => {
    const response = await api.get<ApiResponse<{ patient: Patient }>>(`/patients/${id}`);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to fetch patient details');
    }
    return response.data.data.patient;
  },

  createPatient: async (data: CreatePatientInput): Promise<Patient> => {
    const response = await api.post<ApiResponse<{ patient: Patient }>>('/patients', data);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to register patient');
    }
    return response.data.data.patient;
  },

  updatePatient: async (id: string, data: UpdatePatientInput): Promise<Patient> => {
    const response = await api.put<ApiResponse<{ patient: Patient }>>(`/patients/${id}`, data);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to update patient record');
    }
    return response.data.data.patient;
  },

  deletePatient: async (id: string): Promise<void> => {
    const response = await api.delete<ApiResponse>(`/patients/${id}`);
    if (!response.data.success) {
      throw new Error(response.data.error?.message || 'Failed to delete patient record');
    }
  },
};
