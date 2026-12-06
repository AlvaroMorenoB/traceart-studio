import madridDelta from '@/data/routes/madrid-half-2026.delta.json';
import type { TrackPoint } from './types';

/**
 * Decodifica una ruta codificada en deltas enteros: primera fila absoluta, resto incrementos.
 * Columnas: [lat·1e7, lon·1e7, ele·10] y, opcionalmente, t (s). Sin columna de tiempo, t = null.
 */
export function decodeDeltaRoute(rows: number[][]): TrackPoint[] {
  const hasTime = rows[0]?.length >= 4;
  let lat = 0, lon = 0, ele = 0, t = 0;
  return rows.map((d, i) => {
    if (i === 0) [lat, lon, ele, t = 0] = d;
    else {
      lat += d[0];
      lon += d[1];
      ele += d[2];
      t += d[3] ?? 0;
    }
    return { lat: lat / 1e7, lon: lon / 1e7, ele: ele / 10, t: hasTime ? t * 1000 : null };
  });
}

/** Puntos de la ruta predeterminada (Medio Maratón de Madrid), incluida en el bundle para un arranque instantáneo. */
export const getDefaultRoutePoints = (): TrackPoint[] => decodeDeltaRoute(madridDelta as number[][]);
