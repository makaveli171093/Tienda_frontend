export type CurrencyCode = 'BOB' | 'USD' | 'PEN' | 'ARS' | 'CLP' | 'MXN' | 'COP';

export type UserRole = 'SUPER_ADMIN' | 'VENDOR';

export type StoreStatus = 'ACTIVE' | 'EXPIRED' | 'SUSPENDED' | 'DRAFT';

export type ProductStatus = 'ACTIVE' | 'DRAFT' | 'OUT_OF_STOCK' | 'ARCHIVED';

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'DELIVERED' | 'CANCELLED' | 'SPAM';

export type ThemeFont =
  | 'Inter'
  | 'Plus Jakarta Sans'
  | 'DM Sans'
  | 'Outfit'
  | 'Playfair Display';

export type LayoutPreset = 'grid' | 'minimal' | 'editorial';
export type BorderRadiusPreset = 'sm' | 'md' | 'lg';

export interface StoreThemeConfig {
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  fontFamily: ThemeFont;
  layoutPreset: LayoutPreset;
  borderRadius: BorderRadiusPreset;
}

export interface ApiErrorResponse {
  statusCode: number;
  errorCode: string;
  message: string;
  details?: unknown;
  requestId?: string;
  timestamp?: string;
}

export interface HealthResponse {
  status: 'ok' | 'error';
  database: 'up' | 'down';
  uptimeSeconds: number;
  timestamp: string;
}
