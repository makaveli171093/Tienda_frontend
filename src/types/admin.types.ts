import type { CurrencyCode, StoreStatus, UserRole } from './common.types';

export interface HostingPlan {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  priceCents: number;
  currency: CurrencyCode;
  durationDays: number;
  maxProducts: number;
  maxImagesPerProduct: number;
  allowCustomTheme: boolean;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    currentStores: number;
    subscriptions: number;
  };
}

export interface StoreSubscriptionSummary {
  id: string;
  planNameSnapshot: string;
  priceCentsSnapshot: number;
  currencySnapshot: CurrencyCode;
  durationDaysSnapshot: number;
  maxProductsSnapshot: number;
  maxImagesSnapshot: number;
  allowCustomThemeSnapshot: boolean;
  isFeaturedSnapshot: boolean;
  startsAt: string;
  expiresAt: string;
  status: string;
  notes: string | null;
  createdAt: string;
}

export interface AdminStoreItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  currency: CurrencyCode;
  whatsappNumber: string | null;
  contactEmail: string | null;
  address: string | null;
  businessHours: string | null;
  status: StoreStatus;
  effectiveStatus: StoreStatus;
  daysRemaining: number;
  expiresAt: string;
  createdAt: string;
  owner: {
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
    isActive: boolean;
    mustChangePassword: boolean;
  };
  currentPlan: {
    id: string;
    name: string;
    priceCents: number;
    currency: CurrencyCode;
    durationDays: number;
  } | null;
  activeSubscription: StoreSubscriptionSummary | null;
  _count: {
    products: number;
    orders: number;
  };
}

export interface AuditLogItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  beforeJson: unknown;
  afterJson: unknown;
  ipAddress: string | null;
  createdAt: string;
  actor: {
    id: string;
    fullName: string;
    email: string;
    role: UserRole;
  } | null;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface AdminDashboardSummary {
  metrics: {
    totalStores: number;
    activeStores: number;
    expiringSoonStores: number;
    expiredStores: number;
    suspendedStores: number;
    totalProducts: number;
    totalOrders: number;
    activePlans: number;
  };
  expiringList: Array<{
    id: string;
    name: string;
    slug: string;
    status: StoreStatus;
    effectiveStatus: StoreStatus;
    daysRemaining: number;
    expiresAt: string;
    owner: { fullName: string; email: string };
    currentPlan: { name: string } | null;
  }>;
  recentAudits: AuditLogItem[];
}

export type StoreStatusFilter =
  | 'ALL'
  | 'ACTIVE'
  | 'EXPIRING_SOON'
  | 'EXPIRED'
  | 'SUSPENDED'
  | 'DRAFT';
