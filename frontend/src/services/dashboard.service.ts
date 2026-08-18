import api from './api';
import { ApiResponse } from '../types/auth';
import { DashboardStats, DashboardAnalytics } from '../types/dashboard';

export const dashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    const response = await api.get<ApiResponse<DashboardStats>>('/dashboard/stats');
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to fetch dashboard statistics');
    }
    return response.data.data;
  },

  getAnalytics: async (days: number = 7, from?: string, to?: string): Promise<DashboardAnalytics> => {
    const params = new URLSearchParams();
    params.append('days', days.toString());
    if (from) params.append('from', from);
    if (to) params.append('to', to);

    const response = await api.get<ApiResponse<DashboardAnalytics>>(`/dashboard/analytics?${params.toString()}`);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to fetch clinical analytics');
    }
    return response.data.data;
  },
};
