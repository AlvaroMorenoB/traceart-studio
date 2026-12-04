import { analyzeRoute } from '@/features/route/analyze';
import type { RouteAnalysis, TrackPoint } from '@/features/route/types';
import type { StreetWay } from '@/features/streets/types';

/** Datos ligeros para dibujar las miniaturas de plantillas con el motor real del póster. */
export interface ThumbnailData {
  points: TrackPoint[];
  analysis: RouteAnalysis;
}

/** Ruta simplificada (~250 puntos): suficiente para una miniatura y muy barata de dibujar. */
export function buildThumbnailData(route: readonly TrackPoint[]): ThumbnailData {
  const step = Math.max(1, Math.floor(route.length / 250));
  const points = route.filter((_, i) => i % step === 0);
  if (points[points.length - 1] !== route[route.length - 1]) points.push(route[route.length - 1]);
  return { points, analysis: analyzeRoute(points) };
}

/** En miniatura, las calles secundarias son ruido: dejamos solo las principales. */
export const thumbnailWays = (ways: readonly StreetWay[] | null) => (ways ? ways.filter((w) => w.major) : null);
