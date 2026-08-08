import type { Subscription } from './types.js';

export const money = (value: number | string, currency: string = 'USD'): string => {
  const number = Number(value) || 0;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(number);
  } catch {
    return `${currency} ${number.toFixed(2)}`;
  }
};

export const moneyShort = (value: number | string, currency: string = 'USD'): string => {
  const number = Number(value) || 0;
  const abs = Math.abs(number);
  try {
    if (abs >= 1_000_000) {
      const fmt = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(number);
      return `${fmt} ${currency}`;
    }
    if (abs >= 10_000) {
      const fmt = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(number);
      return `${fmt} ${currency}`;
    }
  } catch {
    /* fall through to regular money */
  }
  return money(number, currency);
};

export const title = (value: string = ''): string =>
  value.length ? value[0].toUpperCase() + value.slice(1) : '';

export const initials = (name: string = ''): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'U';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const daysLeft = (date: string | Date | null): number | null => {
  if (!date) return null;
  const target = new Date(date);
  const now = new Date();
  return Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 86_400_000));
};

export const daysFromNow = (date: string | Date | null): number | null => {
  if (!date) return null;
  const target = new Date(date);
  const now = new Date();
  return Math.round((target.getTime() - now.getTime()) / 86_400_000);
};

export const formatDate = (date: string | Date | null, { withYear = true }: { withYear?: boolean } = {}): string => {
  if (!date) return '—';
  return new Date(date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: withYear ? 'numeric' : undefined,
  });
};

export const monthOf = (date: string | Date | null): string | null => {
  if (!date) return null;
  return new Date(date).toLocaleDateString('en-US', { month: 'short' });
};

export const monthlyEquivalent = (sub: Pick<Subscription, 'price' | 'frequency'>): number => {
  const price = Number(sub.price) || 0;
  const frequency = sub.frequency || 'monthly';
  switch (frequency) {
    case 'daily':   return price * 30;
    case 'weekly':  return price * 4.345;
    case 'monthly': return price;
    case 'yearly':  return price / 12;
    default:        return price;
  }
};

export const yearlyEquivalent = (sub: Pick<Subscription, 'price' | 'frequency'>): number => {
  const price = Number(sub.price) || 0;
  const frequency = sub.frequency || 'monthly';
  switch (frequency) {
    case 'daily':   return price * 365;
    case 'weekly':  return price * 52;
    case 'monthly': return price * 12;
    case 'yearly':  return price;
    default:        return price;
  }
};

export const shortFrequency = (frequency: string): string => {
  switch (frequency) {
    case 'daily':   return 'day';
    case 'weekly':  return 'wk';
    case 'monthly': return 'mo';
    case 'yearly':  return 'yr';
    default:        return frequency;
  }
};

export const relativeTime = (date: string | Date | null): string => {
  if (!date) return 'never';
  const diff = (new Date(date).getTime() - Date.now()) / 1000;
  const abs = Math.abs(diff);
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  if (abs < 60)        return rtf.format(Math.round(diff), 'second');
  if (abs < 3600)      return rtf.format(Math.round(diff / 60), 'minute');
  if (abs < 86400)     return rtf.format(Math.round(diff / 3600), 'hour');
  if (abs < 604800)    return rtf.format(Math.round(diff / 86400), 'day');
  if (abs < 2592000)   return rtf.format(Math.round(diff / 604800), 'week');
  if (abs < 31536000)  return rtf.format(Math.round(diff / 2592000), 'month');
  return rtf.format(Math.round(diff / 31536000), 'year');
};

export const CURRENCIES = ['USD', 'INR', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY'] as const;

export type AnyCurrency = typeof CURRENCIES[number] | string;

/**
 * Pick a display currency: user's default → most common currency in the list → USD.
 */
export const pickCurrency = (userDefault: string | undefined, subs: { currency?: string }[] = []): string => {
  if (userDefault) return userDefault;
  if (!subs.length) return 'USD';
  const counts: Record<string, number> = {};
  subs.forEach(s => {
    const c = (s.currency || 'USD').toUpperCase();
    counts[c] = (counts[c] || 0) + 1;
  });
  let best = 'USD';
  let bestN = 0;
  Object.entries(counts).forEach(([c, n]) => {
    if (n > bestN) { best = c; bestN = n; }
  });
  return best;
};

/**
 * Find the most-frequent currency in a list of subscriptions, ignoring any
 * user preference. Used to normalise the dashboard total.
 */
export const dominantCurrency = (subs: { currency?: string }[] = []): string => {
  if (!subs.length) return 'USD';
  const counts: Record<string, number> = {};
  subs.forEach(s => {
    const c = (s.currency || 'USD').toUpperCase();
    counts[c] = (counts[c] || 0) + 1;
  });
  let best = 'USD';
  let bestN = 0;
  Object.entries(counts).forEach(([c, n]) => {
    if (n > bestN) { best = c; bestN = n; }
  });
  return best;
};

/**
 * Mask a payment instrument: card number, UPI, account number.
 * Always shows the last 4 characters only, masks the rest with bullets.
 */
export const maskPaymentDetail = (value: string | undefined | null): string => {
  if (!value) return '—';
  const trimmed = String(value).trim();
  if (trimmed.length <= 4) return trimmed;
  const tail = trimmed.slice(-4);
  return `•••• ${tail}`;
};

export const maskCardholder = (name: string | undefined | null): string => {
  if (!name) return '';
  return name.toUpperCase().slice(0, 24);
};
