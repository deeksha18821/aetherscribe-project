import api from './api';
import { ApiResponse } from '../types/auth';

export interface TranscriptionResponseData {
  transcript: string;
  language: string;
  duration?: number;
}

export const speechService = {
  transcribeAudio: async (audioBlob: Blob, language: string = 'en'): Promise<TranscriptionResponseData> => {
    const formData = new FormData();
    const ext = audioBlob.type.includes('mp4') || audioBlob.type.includes('m4a') ? 'm4a' : 'webm';
    formData.append('audio', audioBlob, `recording.${ext}`);
    formData.append('language', language);

    const response = await api.post<ApiResponse<TranscriptionResponseData>>('/speech/transcribe', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to transcribe audio recording');
    }

    return response.data.data;
  },
};
