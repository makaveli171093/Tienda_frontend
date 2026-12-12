import type { CurrencyCode, StoreStatus, UserRole } from './common.types';

export interface AuthUserStoreSummary {
  id: string;
  name: string;
  slug: string;
  status: StoreStatus;
  expiresAt: string;
  currency: CurrencyCode;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  mustChangePassword: boolean;
  store: AuthUserStoreSummary | null;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}
