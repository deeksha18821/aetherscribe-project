import api from './api';
import {
  Consultation,
  CreateConsultationInput,
  UpdateConsultationInput,
  ConsultationListResponse,
  ConsultationQueryParams,
} from '../types/consultation';
import { ApiResponse } from '../types/auth';

export const consultationService = {
  getConsultations: async (params: ConsultationQueryParams = {}): Promise<ConsultationListResponse> => {
    const response = await api.get<ApiResponse<ConsultationListResponse>>('/consultations', { params });
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to fetch consultations list');
    }
    return response.data.data;
  },

  getConsultationById: async (id: string): Promise<Consultation> => {
    const response = await api.get<ApiResponse<{ consultation: Consultation }>>(`/consultations/${id}`);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to fetch consultation details');
    }
    return response.data.data.consultation;
  },

  createConsultation: async (data: CreateConsultationInput): Promise<Consultation> => {
    const response = await api.post<ApiResponse<{ consultation: Consultation }>>('/consultations', data);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to save consultation session');
    }
    return response.data.data.consultation;
  },

  updateConsultation: async (id: string, data: UpdateConsultationInput): Promise<Consultation> => {
    const response = await api.put<ApiResponse<{ consultation: Consultation }>>(`/consultations/${id}`, data);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to update consultation session');
    }
    return response.data.data.consultation;
  },
};
