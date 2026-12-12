import { CURRENCIES, DEFAULT_CURRENCY } from '@/constants/marketplace.constants';
import type { CurrencyCode } from '@/types/common.types';

/**
 * Formatea un monto guardado en centavos (entero) con la moneda configurada de la tienda.
 */
export function formatMoney(
  amountCents: number,
  currency: CurrencyCode = DEFAULT_CURRENCY,
): string {
  const info = CURRENCIES[currency] ?? CURRENCIES.BOB;
  const amount = amountCents / 100;
  const formattedNumber = new Intl.NumberFormat(info.locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  return `${info.symbol} ${formattedNumber}`;
}
