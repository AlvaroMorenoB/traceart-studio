import type { LatLon } from './types';

/** Opciones de "ocultar inicio y final" (metros recortados en cada extremo). */
export const PRIVACY_TRIM_OPTIONS = [0, 200, 500, 1000] as const;
export type PrivacyTrim = (typeof PRIVACY_TRIM_OPTIONS)[number];

/**
 * Tramo visible de la ruta tras ocultar `meters` al inicio y al final, para no
 * revelar dónde vive el corredor. Devuelve índices [from, to) sobre los puntos.
 * Nunca recorta más del 40 % de la ruta en total (siempre queda algo que dibujar).
 */
export function visibleRange(cum: readonly number[], meters: number): { from: number; to: number } {
  const n = cum.length;
  const total = cum[n - 1] ?? 0;
  const m = Math.min(meters, total * 0.2);
  if (!(m > 0) || n < 4) return { from: 0, to: n };
  let from = 0;
  while (from < n - 1 && cum[from] < m) from++;
  let to = n;
  while (to - 1 > from + 1 && total - cum[to - 1] < m) to--;
  return { from, to };
}

/** Centro de la caja de la ruta: coordenadas para el póster que no delatan la salida. */
export function routeCenter(points: readonly LatLon[]): LatLon {
  let s = Infinity, n = -Infinity, w = Infinity, e = -Infinity;
  for (const p of points) {
    if (p.lat < s) s = p.lat;
    if (p.lat > n) n = p.lat;
    if (p.lon < w) w = p.lon;
    if (p.lon > e) e = p.lon;
  }
  return { lat: (s + n) / 2, lon: (w + e) / 2 };
}
