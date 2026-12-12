import { apiClient } from './api.client';
import type { HealthResponse } from '@/types/common.types';

export const healthService = {
  async check(): Promise<HealthResponse> {
    const { data } = await apiClient.get<HealthResponse>('/health');
    return data;
  },
};
