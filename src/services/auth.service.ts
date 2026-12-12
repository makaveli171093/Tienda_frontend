import { apiClient } from './api.client';
import type { AuthResponse, ChangePasswordPayload, LoginPayload } from '@/types/auth.types';

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
    return data;
  },

  async refresh(): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/refresh');
    return data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async changePassword(payload: ChangePasswordPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/change-password', payload);
    return data;
  },
};
