import type { OrderStatus } from '../types';

/** Format a numeric amount in Nigerian Naira with 2 decimal places (e.g., ₦18,500.00). */
export function formatNaira(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Format an ISO-8601 timestamp into a readable campus local date & time. */
export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

/** Slugify a store name cleanly for optional slug previews. */
export function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; bgClass: string; textClass: string; dotClass: string }
> = {
  PENDING: {
    label: 'Pending',
    bgClass: 'bg-amber-50 border-amber-200',
    textClass: 'text-amber-800',
    dotClass: 'bg-amber-500',
  },
  PAID: {
    label: 'Paid',
    bgClass: 'bg-sky-50 border-sky-200',
    textClass: 'text-sky-800',
    dotClass: 'bg-sky-500',
  },
  PROCESSING: {
    label: 'Processing',
    bgClass: 'bg-indigo-50 border-indigo-200',
    textClass: 'text-indigo-800',
    dotClass: 'bg-indigo-500',
  },
  DELIVERED: {
    label: 'Delivered',
    bgClass: 'bg-emerald-50 border-emerald-200',
    textClass: 'text-emerald-800',
    dotClass: 'bg-emerald-500',
  },
  CANCELLED: {
    label: 'Cancelled',
    bgClass: 'bg-rose-50 border-rose-200',
    textClass: 'text-rose-800',
    dotClass: 'bg-rose-500',
  },
};

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  'PENDING',
  'PAID',
  'PROCESSING',
  'DELIVERED',
  'CANCELLED',
];
