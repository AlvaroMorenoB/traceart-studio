import madridDelta from '@/data/routes/madrid-half-2026.delta.json';
import type { TrackPoint } from './types';

export interface PresetRoute {
  points: TrackPoint[];
  fileName: string;
  title: string;
  subtitle: string;
  date: string;
  /** Calles precargadas (generadas con `npm run build:streets`). */
  presetStreetsUrl: string;
}

/**
 * Decodifica una ruta codificada en deltas enteros:
 * primera fila absoluta [lat·1e7, lon·1e7, ele·10, t(s)], resto incrementos.
 */
function decodeDeltaRoute(rows: number[][]): TrackPoint[] {
  let lat = 0, lon = 0, ele = 0, t = 0;
  return rows.map((d, i) => {
    if (i === 0) [lat, lon, ele, t] = d;
    else {
      lat += d[0];
      lon += d[1];
      ele += d[2];
      t += d[3];
    }
    return { lat: lat / 1e7, lon: lon / 1e7, ele: ele / 10, t: t * 1000 };
  });
}

/** Ruta predeterminada: Media Maratón de Madrid 2026. */
export function getDefaultRoute(): PresetRoute {
  return {
    points: decodeDeltaRoute(madridDelta as number[][]),
    fileName: "Media Madrid 26' (Predeterminada)",
    title: 'MEDIA MARATÓN DE MADRID',
    subtitle: 'MADRID • SPAIN',
    date: '22 MAR 2026',
    presetStreetsUrl: `${import.meta.env.BASE_URL}data/streets/madrid-half-2026.json`,
  };
}
