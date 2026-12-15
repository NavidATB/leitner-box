export function nowIso(): string {
  return new Date().toISOString();
}

export function isPast(iso: string, now: number = Date.now()): boolean {
  const time = Date.parse(iso);
  return !Number.isNaN(time) && time <= now;
}

export function formatDateTime(iso: string): string {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return '—';
  return new Date(time).toLocaleString('fa-IR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return '۰ ثانیه';
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const parts: string[] = [];
  if (minutes > 0) parts.push(`${minutes} دقیقه`);
  parts.push(`${seconds} ثانیه`);
  return parts.join(' و ');
}

/** Human readable "time until" for the nearest review. */
export function formatTimeUntil(iso: string, now: number = Date.now()): string {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return '—';
  const diff = time - now;
  if (diff <= 0) return 'اکنون';
  const minutes = Math.ceil(diff / (60 * 1000));
  if (minutes < 60) return `${minutes} دقیقهٔ دیگر`;
  const hours = Math.ceil(minutes / 60);
  if (hours < 24) return `${hours} ساعت دیگر`;
  const days = Math.ceil(hours / 24);
  return `${days} روز دیگر`;
}