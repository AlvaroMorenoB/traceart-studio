import type { RouteAnalysis } from '@/features/route/types';
import { formatDuration, formatPace } from '@/shared/lib/format';
import type { PosterSettings, StatKey } from './types';

export interface PosterStat {
  key: StatKey;
  label: string;
  value: string;
  unit: string;
}

/** Definición de cada métrica disponible en la barra de estadísticas. */
export const STAT_DEFS: { key: StatKey; label: string; shortLabel: string; get: (a: RouteAnalysis) => [string, string] }[] = [
  { key: 'statDistance', label: 'Distancia', shortLabel: 'Distancia', get: (a) => [a.kmLabel ?? a.km.toFixed(2), 'km'] },
  { key: 'statTime', label: 'Tiempo', shortLabel: 'Tiempo', get: (a) => [formatDuration(a.time), ''] },
  { key: 'statPace', label: 'Ritmo medio', shortLabel: 'Ritmo', get: (a) => [formatPace(a.pace), '/km'] },
  { key: 'statElevation', label: 'Desnivel +', shortLabel: 'Desnivel', get: (a) => [a.ele ? String(Math.round(a.up)) : '—', 'm'] },
];

export function activeStats(settings: PosterSettings, analysis: RouteAnalysis): PosterStat[] {
  return STAT_DEFS.filter((d) => settings[d.key]).map((d) => {
    const [value, unit] = d.get(analysis);
    return { key: d.key, label: d.label, value, unit };
  });
}

/** Texto compacto de una métrica para la versión en una sola línea. */
export function inlineStat(s: PosterStat): string {
  switch (s.key) {
    case 'statDistance': return `${s.value} KM`;
    case 'statPace': return `${s.value} /KM`;
    case 'statElevation': return s.value === '—' ? '' : `+${s.value} M`;
    default: return s.value;
  }
}

/** Línea de datos: "23.74 KM · 1:54:42 · 4:50 /KM · +8 M". */
export const statsLine = (stats: PosterStat[]) => stats.map(inlineStat).filter(Boolean).join('   ·   ');
