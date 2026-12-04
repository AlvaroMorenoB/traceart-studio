import { analyzeRoute } from '@/features/route/analyze';
import type { RouteAnalysis, TrackPoint } from '@/features/route/types';
import type { StreetWay } from '@/features/streets/types';

/**
 * Datos ligeros para dibujar las miniaturas de plantillas con el motor real del póster.
 * La idea: dibujar exactamente lo mismo que el póster grande, pero quitando el detalle
 * que a tamaño miniatura no se ve (puntos de ruta muy juntos, tramos de calle diminutos).
 */
export interface ThumbnailData {
  points: TrackPoint[];
  analysis: RouteAnalysis;
  /** Cada cuántos puntos de la ruta original nos quedamos con uno. */
  step: number;
}

/** Puntos de ruta en las miniaturas: de sobra para ~100 px de alto. */
const THUMB_POINTS = 600;

export function buildThumbnailData(route: readonly TrackPoint[]): ThumbnailData {
  const step = Math.max(1, Math.floor(route.length / THUMB_POINTS));
  const points = route.filter((_, i) => i % step === 0);
  if (points[points.length - 1] !== route[route.length - 1]) points.push(route[route.length - 1]);
  return { points, analysis: analyzeRoute(points), step };
}

/**
 * El suavizado se mide en "puntos vecinos". Como la miniatura tiene `step` veces menos
 * puntos, hay que dividirlo para obtener la misma forma que en el póster real.
 * (Con el mismo valor, la ruta se deforma: era el "garabato" de las plantillas suaves.)
 */
export const thumbnailSmoothing = (smoothing: number, step: number) => Math.round(smoothing / step);

/**
 * Calles simplificadas para miniaturas: se conservan todas (principales y secundarias),
 * pero quitando puntos separados menos de `minDeg` y los tramos más cortos que eso,
 * que a tamaño miniatura medirían menos de un píxel.
 */
export function thumbnailWays(ways: readonly StreetWay[] | null, minDeg = 0.00035): StreetWay[] | null {
  if (!ways) return null;
  const out: StreetWay[] = [];
  const min2 = minDeg * minDeg;
  for (const w of ways) {
    const c = w.coords;
    const kept: [number, number][] = [c[0]];
    let last = c[0];
    for (let i = 1; i < c.length - 1; i++) {
      const dx = c[i][0] - last[0];
      const dy = c[i][1] - last[1];
      if (dx * dx + dy * dy >= min2) {
        kept.push(c[i]);
        last = c[i];
      }
    }
    const end = c[c.length - 1];
    const dx = end[0] - c[0][0];
    const dy = end[1] - c[0][1];
    // Descarta calles cuyo recorrido total es menor que el umbral (invisibles en miniatura).
    if (kept.length === 1 && dx * dx + dy * dy < min2) continue;
    kept.push(end);
    out.push({ coords: kept, major: w.major });
  }
  return out;
}
