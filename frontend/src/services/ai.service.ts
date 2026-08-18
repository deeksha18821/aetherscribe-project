import api from './api';
import { ApiResponse } from '../types/auth';

export interface ClinicalEntities {
  symptoms: string[];
  diagnoses: string[];
  medications: string[];
  procedures: string[];
  observations: string[];
}

export interface SummarizeResponseData {
  summary: string;
  entities: ClinicalEntities;
  disclaimer: string;
}

export interface SOAPResponseData {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  disclaimer: string;
}

export const aiService = {
  extractEntities: async (text: string): Promise<ClinicalEntities> => {
    const response = await api.post<ApiResponse<ClinicalEntities>>('/ai/extract-entities', { text });
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to extract entities');
    }
    return response.data.data;
  },

  summarize: async (consultationId: string, text?: string): Promise<SummarizeResponseData> => {
    const response = await api.post<ApiResponse<SummarizeResponseData>>('/ai/summarize', {
      consultationId,
      text,
    });
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to generate clinical summary');
    }
    return response.data.data;
  },

  generateSoap: async (consultationId: string, text?: string): Promise<SOAPResponseData> => {
    const response = await api.post<ApiResponse<SOAPResponseData>>('/ai/generate-soap', {
      consultationId,
      text,
    });
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to generate SOAP report');
    }
    return response.data.data;
  },

  updateSoap: async (
    consultationId: string,
    soapData: { subjective: string; objective: string; assessment: string; plan: string }
  ): Promise<SOAPResponseData> => {
    const response = await api.put<ApiResponse<SOAPResponseData>>(`/ai/soap/${consultationId}`, soapData);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to update SOAP report');
    }
    return response.data.data;
  },
};
