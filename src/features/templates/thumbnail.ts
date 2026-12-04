import { projectRoute } from '@/features/route/projection';
import type { LatLon } from '@/features/route/types';
import { toPath } from '@/shared/lib/svgPath';

export interface ThumbnailRoute {
  path: string;
  segments: [string, string, string, string][];
  start: readonly [number, number];
  end: readonly [number, number];
}

/** Ruta simplificada (~85 puntos) proyectada en la caja de las miniaturas (90×120). */
export function buildThumbnailRoute(route: readonly LatLon[]): ThumbnailRoute {
  const step = Math.max(1, Math.floor(route.length / 85));
  const sub = route.filter((_, i) => i % step === 0);
  if (sub[sub.length - 1] !== route[route.length - 1]) sub.push(route[route.length - 1]);
  const pts = projectRoute(sub, { x: 12, y: 23, w: 66, h: 68 }, 1, 0, 1);
  const segments: ThumbnailRoute['segments'] = [];
  for (let i = 1; i < pts.length; i++) {
    segments.push([pts[i - 1][0].toFixed(1), pts[i - 1][1].toFixed(1), pts[i][0].toFixed(1), pts[i][1].toFixed(1)]);
  }
  return { path: toPath(pts), segments, start: pts[0], end: pts[pts.length - 1] };
}
