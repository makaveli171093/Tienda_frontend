import type { BorderRadiusPreset, StoreThemeConfig } from '@/types/common.types';

const HEX_REGEX = /^#[0-9A-Fa-f]{6}$/;

const RADIUS_MAP: Record<BorderRadiusPreset, string> = {
  sm: '0.375rem',
  md: '0.75rem',
  lg: '1.125rem',
};

export function getAccessibleTextColor(hexColor: string): '#FFFFFF' | '#0F172A' {
  if (!HEX_REGEX.test(hexColor)) return '#FFFFFF';
  const r = parseInt(hexColor.slice(1, 3), 16) / 255;
  const g = parseInt(hexColor.slice(3, 5), 16) / 255;
  const b = parseInt(hexColor.slice(5, 7), 16) / 255;

  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.45 ? '#0F172A' : '#FFFFFF';
}

export function buildStoreThemeCssVars(theme: StoreThemeConfig): React.CSSProperties {
  const safePrimary = HEX_REGEX.test(theme.primaryColor) ? theme.primaryColor : '#2563EB';
  const safeAccent = HEX_REGEX.test(theme.accentColor) ? theme.accentColor : '#0F172A';
  const safeBg = HEX_REGEX.test(theme.backgroundColor) ? theme.backgroundColor : '#F8FAFC';

  return {
    '--store-primary': safePrimary,
    '--store-primary-text': getAccessibleTextColor(safePrimary),
    '--store-accent': safeAccent,
    '--store-bg': safeBg,
    '--store-radius': RADIUS_MAP[theme.borderRadius] ?? RADIUS_MAP.md,
    fontFamily: `'${theme.fontFamily}', system-ui, sans-serif`,
  } as React.CSSProperties;
}
