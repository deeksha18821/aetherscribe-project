import api from './api';
import { ApiResponse, Role } from '../types/auth';
import { AdminStats, AdminUsersResponse, AdminAuditLogsResponse, AdminUser } from '../types/admin';

export const adminService = {
  getStats: async (): Promise<AdminStats> => {
    const response = await api.get<ApiResponse<AdminStats>>('/admin/stats');
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to fetch admin system stats');
    }
    return response.data.data;
  },

  getUsers: async (params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    isActive?: boolean;
  }): Promise<AdminUsersResponse> => {
    const query = new URLSearchParams();
    if (params.page) query.append('page', params.page.toString());
    if (params.limit) query.append('limit', params.limit.toString());
    if (params.search) query.append('search', params.search);
    if (params.role) query.append('role', params.role);
    if (params.isActive !== undefined) query.append('isActive', params.isActive.toString());

    const response = await api.get<ApiResponse<AdminUsersResponse>>(`/admin/users?${query.toString()}`);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to fetch users');
    }
    return response.data.data;
  },

  getUserById: async (id: string): Promise<AdminUser> => {
    const response = await api.get<ApiResponse<{ user: AdminUser }>>(`/admin/users/${id}`);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to fetch user details');
    }
    return response.data.data.user;
  },

  updateUserStatus: async (id: string, isActive: boolean): Promise<AdminUser> => {
    const response = await api.put<ApiResponse<{ user: AdminUser }>>(`/admin/users/${id}/status`, { isActive });
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to update user status');
    }
    return response.data.data.user;
  },

  updateUserRole: async (id: string, role: Role): Promise<AdminUser> => {
    const response = await api.put<ApiResponse<{ user: AdminUser }>>(`/admin/users/${id}/role`, { role });
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to update user role');
    }
    return response.data.data.user;
  },

  getAuditLogs: async (params: {
    page?: number;
    limit?: number;
    action?: string;
    userId?: string;
    from?: string;
    to?: string;
  }): Promise<AdminAuditLogsResponse> => {
    const query = new URLSearchParams();
    if (params.page) query.append('page', params.page.toString());
    if (params.limit) query.append('limit', params.limit.toString());
    if (params.action) query.append('action', params.action);
    if (params.userId) query.append('userId', params.userId);
    if (params.from) query.append('from', params.from);
    if (params.to) query.append('to', params.to);

    const response = await api.get<ApiResponse<AdminAuditLogsResponse>>(`/admin/audit-logs?${query.toString()}`);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error?.message || 'Failed to fetch audit logs');
    }
    return response.data.data;
  },
};
