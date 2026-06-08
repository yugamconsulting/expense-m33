// Currency formatting and conversion utilities

export interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
  locale: string;
  position: 'before' | 'after';
}

export const CURRENCIES: Record<string, CurrencyInfo> = {
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee', locale: 'en-IN', position: 'before' },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US', position: 'before' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', locale: 'de-DE', position: 'before' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB', position: 'before' },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen', locale: 'ja-JP', position: 'before' },
  AED: { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', locale: 'ar-AE', position: 'before' },
  SGD: { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', locale: 'en-SG', position: 'before' },
  AUD: { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', locale: 'en-AU', position: 'before' },
  CAD: { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', locale: 'en-CA', position: 'before' },
  CNY: { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', locale: 'zh-CN', position: 'before' },
};

/**
 * Format currency using locale-aware formatting
 */
export function formatCurrency(amount: number, currencyCode: string = 'INR'): string {
  const info = CURRENCIES[currencyCode] || CURRENCIES.INR;

  try {
    const formatted = new Intl.NumberFormat(info.locale, {
      maximumFractionDigits: 2,
      minimumFractionDigits: 0,
    }).format(amount);

    return info.position === 'before'
      ? `${info.symbol}${formatted}`
      : `${formatted}${info.symbol}`;
  } catch {
    return `${info.symbol}${amount.toFixed(0)}`;
  }
}

/**
 * Get currency symbol
 */
export function getCurrencySymbol(currencyCode: string = 'INR'): string {
  return (CURRENCIES[currencyCode] || CURRENCIES.INR).symbol;
}

/**
 * Compact format for large numbers (1.2K, 1.5L, 2.3Cr)
 */
export function formatCompact(amount: number, currencyCode: string = 'INR'): string {
  const info = CURRENCIES[currencyCode] || CURRENCIES.INR;
  const symbol = info.symbol;

  if (amount >= 10000000) {
    return `${symbol}${(amount / 10000000).toFixed(1)}Cr`;
  }
  if (amount >= 100000) {
    return `${symbol}${(amount / 100000).toFixed(1)}L`;
  }
  if (amount >= 1000) {
    return `${symbol}${(amount / 1000).toFixed(1)}K`;
  }
  return `${symbol}${amount.toFixed(0)}`;
}
