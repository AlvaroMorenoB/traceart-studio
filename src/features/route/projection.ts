import type { Point } from '@/shared/lib/svgPath';
import type { LatLon } from './types';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Projector = (lon: number, lat: number) => [number, number];

/** Encuadre del recorrido dentro de su caja. */
export interface Framing {
  /** Rotación en grados. */
  rotation?: number;
  /** Tamaño (1 = encaja justo en la caja). */
  zoom?: number;
  /** Desplazamiento como fracción del ancho/alto de la caja. */
  offsetX?: number;
  offsetY?: number;
}

/**
 * Crea una proyección equirectangular que encaja los puntos en `box`,
 * con rotación, tamaño y desplazamiento.
 */
export function createProjector(p: readonly LatLon[], box: Box, framing: Framing = {}): Projector {
  const { rotation: rotDeg = 0, zoom = 1, offsetX = 0, offsetY = 0 } = framing;
  const k = Math.cos(((p.reduce((s, q) => s + q.lat, 0) / p.length) * Math.PI) / 180);
  const rad = (rotDeg * Math.PI) / 180;
  const cosR = Math.cos(rad);
  const sinR = Math.sin(rad);

  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const q of p) {
    const x = q.lon * k;
    const y = -q.lat;
    const rx = x * cosR - y * sinR;
    const ry = x * sinR + y * cosR;
    if (rx < x0) x0 = rx;
    if (rx > x1) x1 = rx;
    if (ry < y0) y0 = ry;
    if (ry > y1) y1 = ry;
  }
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const scale = Math.min(box.w / (x1 - x0 || 1e-9), box.h / (y1 - y0 || 1e-9)) * zoom;
  const boxCx = box.x + box.w / 2 + offsetX * box.w;
  const boxCy = box.y + box.h / 2 + offsetY * box.h;

  return (lon, lat) => {
    const x = lon * k;
    const y = -lat;
    const rx = x * cosR - y * sinR;
    const ry = x * sinR + y * cosR;
    return [boxCx + (rx - cx) * scale, boxCy + (ry - cy) * scale];
  };
}

/** Proyecta la ruta y aplica suavizado por media móvil de ventana ±smoothW. */
export function projectRoute(p: readonly LatLon[], box: Box, smoothW: number, framing: Framing = {}): Point[] {
  const proj = createProjector(p, box, framing);
  const pts = p.map((q) => proj(q.lon, q.lat));
  if (!smoothW) return pts;
  return pts.map((pt, i) => {
    if (i === 0 || i === pts.length - 1) return pt;
    let sx = 0, sy = 0, n = 0;
    for (let j = Math.max(0, i - smoothW); j <= Math.min(pts.length - 1, i + smoothW); j++) {
      sx += pts[j][0];
      sy += pts[j][1];
      n++;
    }
    return [sx / n, sy / n] as [number, number];
  });
}
