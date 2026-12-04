import { clamp } from './math';

const hexToRgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

/** Interpola un color sobre una rampa de colores hex. t en 0..1. */
export function rampColor(stops: readonly string[], t: number): string {
  t = clamp(t, 0, 1) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(t));
  const f = t - i;
  const a = hexToRgb(stops[i]);
  const b = hexToRgb(stops[i + 1]);
  return 'rgb(' + a.map((v, j) => Math.round(v + (b[j] - v) * f)).join(',') + ')';
}

/** Luminancia percibida 0..1 de un color hex #RRGGBB. */
export function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}

export const isLight = (hex: string) => luminance(hex) > 0.5;

/** Color de tinta legible (oscuro o claro) para un fondo dado. */
export const inkFor = (bg: string) => (isLight(bg) ? '#16181B' : '#F3F1EB');
