import type { CurrencyCode, StoreThemeConfig } from '@/types/common.types';

export const APP_ROUTES = {
  HOME: '/',
  STOREFRONT: '/tienda/:slug',
  PRODUCT_DETAIL: '/tienda/:slug/producto/:productSlug',
  CART: '/carrito',
  LOGIN: '/login',
  CHANGE_PASSWORD: '/cambiar-contrasena',
  VENDOR_DASHBOARD: '/vendedor',
  ADMIN_DASHBOARD: '/admin',
} as const;

export const CURRENCIES: Record<
  CurrencyCode,
  { code: CurrencyCode; symbol: string; name: string; locale: string }
> = {
  BOB: { code: 'BOB', symbol: 'Bs', name: 'Boliviano (BOB)', locale: 'es-BO' },
  USD: { code: 'USD', symbol: '$', name: 'Dólar (USD)', locale: 'en-US' },
  PEN: { code: 'PEN', symbol: 'S/', name: 'Sol peruano (PEN)', locale: 'es-PE' },
  ARS: { code: 'ARS', symbol: '$', name: 'Peso argentino (ARS)', locale: 'es-AR' },
  CLP: { code: 'CLP', symbol: '$', name: 'Peso chileno (CLP)', locale: 'es-CL' },
  MXN: { code: 'MXN', symbol: '$', name: 'Peso mexicano (MXN)', locale: 'es-MX' },
  COP: { code: 'COP', symbol: '$', name: 'Peso colombiano (COP)', locale: 'es-CO' },
};

export const DEFAULT_CURRENCY: CurrencyCode =
  (import.meta.env.VITE_DEFAULT_CURRENCY as CurrencyCode | undefined) || 'BOB';

export const DEFAULT_STORE_THEME: StoreThemeConfig = {
  primaryColor: '#2563EB',
  accentColor: '#0F172A',
  backgroundColor: '#F8FAFC',
  fontFamily: 'Plus Jakarta Sans',
  layoutPreset: 'grid',
  borderRadius: 'md',
};
