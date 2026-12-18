import { format, parseISO, isValid } from 'date-fns';

export function formatDate(dateStr, pattern = 'MMM d, yyyy') {
  if (!dateStr) return '—';
  try {
    const parsed = dateStr.includes('T') ? parseISO(dateStr) : parseISO(`${dateStr}T00:00:00`);
    if (!isValid(parsed)) return dateStr;
    return format(parsed, pattern);
  } catch {
    return dateStr;
  }
}

export function formatDateTime(isoStr) {
  if (!isoStr) return '—';
  try {
    const parsed = parseISO(isoStr);
    if (!isValid(parsed)) return isoStr;
    return format(parsed, 'MMM d, yyyy · HH:mm');
  } catch {
    return isoStr;
  }
}

export function formatTimeRange(start, end) {
  if (!start || !end) return '—';
  return `${start.slice(0, 5)} – ${end.slice(0, 5)}`;
}

export function todayIsoDate() {
  return format(new Date(), 'yyyy-MM-dd');
}

export function currentLocalTime() {
  return format(new Date(), 'HH:mm');
}

export function timeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
