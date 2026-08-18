import api from './api';
import { ApiResponse } from '../types/auth';
import { AlertsResponseData, AlertItem } from '../types/alert';

export const alertService = {
  getAlerts: async (unreadOnly: boolean = false, limit: number = 20): Promise<AlertsResponseData> => {
    const params = new URLSearchParams();
    if (unreadOnly) params.append('unreadOnly', 'true');
    params.append('limit', limit.toString());

    const response = await api.get<ApiResponse<AlertsResponseData>>(`/alerts?${params.toString()}`);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to fetch alerts');
    }
    return response.data.data;
  },

  markAsRead: async (alertId: string): Promise<AlertItem> => {
    const response = await api.put<ApiResponse<AlertItem>>(`/alerts/${alertId}/read`);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to mark alert as read');
    }
    return response.data.data;
  },

  markAllAsRead: async (): Promise<{ updatedCount: number }> => {
    const response = await api.put<ApiResponse<{ updatedCount: number }>>('/alerts/read-all');
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to mark all alerts as read');
    }
    return response.data.data;
  },
};
