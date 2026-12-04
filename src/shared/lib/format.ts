/** Minutos decimales → "m:ss". */
export function formatPace(minutes: number | null): string {
  if (minutes == null || !isFinite(minutes)) return '—';
  const s = Math.round(minutes * 60);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Segundos → "h:mm:ss". */
export function formatDuration(seconds: number | null): string {
  if (seconds == null || !isFinite(seconds)) return '—';
  const s = Math.round(seconds);
  return `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export const formatCoords = (q: { lat: number; lon: number }) =>
  `${Math.abs(q.lat).toFixed(4)}° ${q.lat >= 0 ? 'N' : 'S'} · ${Math.abs(q.lon).toFixed(4)}° ${q.lon >= 0 ? 'E' : 'W'}`;

const MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

/** Timestamp ms → "22 MAR 2026" (UTC). */
export function formatDate(ms: number | null): string {
  if (!ms) return '';
  const d = new Date(ms);
  return `${String(d.getUTCDate()).padStart(2, '0')} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** Texto → slug para nombres de archivo ("Maratón" → "maraton"). */
export function slugify(text: string, fallback = 'traceart'): string {
  const slug = text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || fallback;
}
