import { apiClient } from './api.client';
import type {
  AdminDashboardSummary,
  AdminStoreItem,
  AuditLogItem,
  HostingPlan,
  PaginatedResponse,
  StoreStatusFilter,
} from '@/types/admin.types';
import type { CurrencyCode, StoreStatus } from '@/types/common.types';

export interface CreatePlanInput {
  name: string;
  slug?: string;
  description?: string;
  priceCents: number;
  currency: CurrencyCode;
  durationDays: number;
  maxProducts: number;
  maxImagesPerProduct: number;
  allowCustomTheme: boolean;
  isFeatured: boolean;
  isActive: boolean;
}

export type UpdatePlanInput = Partial<CreatePlanInput>;

export interface CreateStoreAdminInput {
  storeName: string;
  slug?: string;
  description?: string;
  currency: CurrencyCode;
  whatsappNumber?: string;
  address?: string;
  status: StoreStatus;
  planId: string;
  expiresAt?: string;
  notes?: string;
  ownerFullName: string;
  ownerEmail: string;
  ownerPassword: string;
  ownerPhone?: string;
}

export interface UpdateStoreAdminInput {
  name?: string;
  slug?: string;
  description?: string;
  currency?: CurrencyCode;
  whatsappNumber?: string;
  address?: string;
  status?: StoreStatus;
  expiresAt?: string;
  ownerFullName?: string;
  ownerIsActive?: boolean;
}

export interface AssignPlanInput {
  planId: string;
  extendFromCurrentExpiry: boolean;
  customExpiresAt?: string;
  notes?: string;
}

export const adminService = {
  async getDashboardSummary(): Promise<AdminDashboardSummary> {
    const { data } = await apiClient.get<AdminDashboardSummary>('/admin/dashboard/summary');
    return data;
  },

  // Planes
  async listPlans(): Promise<HostingPlan[]> {
    const { data } = await apiClient.get<HostingPlan[]>('/admin/plans');
    return data;
  },

  async createPlan(payload: CreatePlanInput): Promise<HostingPlan> {
    const { data } = await apiClient.post<HostingPlan>('/admin/plans', payload);
    return data;
  },

  async updatePlan(id: string, payload: UpdatePlanInput): Promise<HostingPlan> {
    const { data } = await apiClient.patch<HostingPlan>(`/admin/plans/${id}`, payload);
    return data;
  },

  async deletePlan(id: string): Promise<void> {
    await apiClient.delete(`/admin/plans/${id}`);
  },

  // Tiendas
  async listStores(params: {
    page?: number;
    limit?: number;
    search?: string;
    statusFilter?: StoreStatusFilter;
  }): Promise<PaginatedResponse<AdminStoreItem>> {
    const { data } = await apiClient.get<PaginatedResponse<AdminStoreItem>>('/admin/stores', {
      params,
    });
    return data;
  },

  async createStore(payload: CreateStoreAdminInput): Promise<AdminStoreItem> {
    const { data } = await apiClient.post<AdminStoreItem>('/admin/stores', payload);
    return data;
  },

  async updateStore(id: string, payload: UpdateStoreAdminInput): Promise<AdminStoreItem> {
    const { data } = await apiClient.patch<AdminStoreItem>(`/admin/stores/${id}`, payload);
    return data;
  },

  async assignPlan(storeId: string, payload: AssignPlanInput): Promise<AdminStoreItem> {
    const { data } = await apiClient.post<AdminStoreItem>(
      `/admin/stores/${storeId}/assign-plan`,
      payload,
    );
    return data;
  },

  async resetVendorPassword(storeId: string, newPassword: string): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>(
      `/admin/stores/${storeId}/reset-vendor-password`,
      { newPassword },
    );
    return data;
  },

  // Auditoría
  async listAuditLogs(params: {
    page?: number;
    limit?: number;
    search?: string;
    entityType?: string;
  }): Promise<PaginatedResponse<AuditLogItem>> {
    const { data } = await apiClient.get<PaginatedResponse<AuditLogItem>>('/admin/audit-logs', {
      params,
    });
    return data;
  },
};
