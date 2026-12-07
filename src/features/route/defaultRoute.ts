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

/**
 * Inverso de decodeDeltaRoute. Añade la columna de tiempo (s) solo si todos los puntos la tienen.
 * Precisión: ~1 cm en posición, 10 cm en altitud y 1 s en tiempo.
 */
export function encodeDeltaRoute(points: TrackPoint[]): number[][] {
  const withTime = points.length > 0 && points.every((p) => p.t != null);
  let prev: number[] | null = null;
  return points.map((p) => {
    const row = [Math.round(p.lat * 1e7), Math.round(p.lon * 1e7), Math.round((p.ele ?? 0) * 10)];
    if (withTime) row.push(Math.round(p.t! / 1000));
    const out = prev ? row.map((v, i) => v - prev![i]) : row;
    prev = row;
    return out;
  });
}

/** Puntos de la ruta predeterminada (Medio Maratón de Madrid), incluida en el bundle para un arranque instantáneo. */
export const getDefaultRoutePoints = (): TrackPoint[] => decodeDeltaRoute(madridDelta as number[][]);
