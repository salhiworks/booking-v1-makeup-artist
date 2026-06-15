import { format, isValid } from 'date-fns';

export function formatCurrency(value: number): string {
  if (typeof value !== 'number' || Number.isNaN(value)) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export function formatDuration(minutes: number): string {
  if (!minutes || minutes <= 0) return '—';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} hr`;
  return `${h} hr ${m} min`;
}

export function safeFormat(date: Date | null | undefined, pattern: string): string {
  if (!date || !(date instanceof Date) || !isValid(date)) return '';
  return format(date, pattern);
}

export function pad2(n: number): string {
  return n.toString().padStart(2, '0');
}

export function toIsoDate(date: Date): string {
  // Returns yyyy-MM-dd in local time (safe for date-only fields)
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  return `${y}-${m}-${d}`;
}

export function toTimeString(date: Date): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}:00`;
}

export function parseTimeOnDate(date: Date, timeStr: string): Date {
  // timeStr is "HH:mm" or "HH:mm:ss"
  const [hh = '0', mm = '0', ss = '0'] = timeStr.split(':');
  const d = new Date(date);
  d.setHours(Number(hh), Number(mm), Number(ss || 0), 0);
  return d;
}

export function statusTone(status: string): { bg: string; text: string; ring: string; label: string } {
  switch (status) {
    case 'pending':
      return {
        bg: 'bg-champagne-100',
        text: 'text-mauve-500',
        ring: 'ring-champagne-200',
        label: 'Pending',
      };
    case 'confirmed':
      return {
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        ring: 'ring-emerald-200',
        label: 'Confirmed',
      };
    case 'completed':
      return {
        bg: 'bg-mauve-50',
        text: 'text-mauve-500',
        ring: 'ring-mauve-100',
        label: 'Completed',
      };
    case 'cancelled':
      return {
        bg: 'bg-rose-50',
        text: 'text-rose-700',
        ring: 'ring-rose-200',
        label: 'Cancelled',
      };
    default:
      return {
        bg: 'bg-graphite-50',
        text: 'text-graphite-600',
        ring: 'ring-graphite-100',
        label: status,
      };
  }
}
