export function padTime(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return '';
  const parts = timeStr.trim().split(':');
  if (parts.length < 2) return '';
  const h = String(Number(parts[0])).padStart(2, '0');
  const m = String(Number(parts[1])).padStart(2, '0');
  return `${h}:${m}`;
}

export function isValidTime(timeStr) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(padTime(timeStr));
}

export function isValidDate(dateStr) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''));
}

export function timeToMinutes(timeStr) {
  const padded = padTime(timeStr);
  const [h, m] = padded.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMins) {
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function getTodayLocalDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentLocalTime() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function addDaysLocal(offsetDays) {
  const dt = new Date();
  dt.setDate(dt.getDate() + offsetDays);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isSlotInPast(dateStr, startTime) {
  const today = getTodayLocalDate();
  if (dateStr < today) return true;
  if (dateStr > today) return false;
  return padTime(startTime) < getCurrentLocalTime();
}

export function addMinutes(timeStr, delta) {
  return minutesToTime(timeToMinutes(timeStr) + delta);
}
