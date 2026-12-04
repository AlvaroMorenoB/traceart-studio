import type { RouteAnalysis } from '@/features/route/types';
import { rampColor } from '@/shared/lib/color';
import { minMax, percentile } from '@/shared/lib/math';
import { getPalette } from './catalog/colors';
import type { PosterSettings } from './types';

/**
 * Color de cada segmento de la ruta según el modo (ritmo o altitud).
 * Devuelve null para color sólido o si faltan datos.
 */
export function segmentColors(
  analysis: RouteAnalysis,
  mode: PosterSettings['routeColorMode'],
  paletteKey: string,
): string[] | null {
  const pal = getPalette(paletteKey);
  if (mode === 'pace' && analysis.spd) {
    const a = percentile(analysis.spd, 0.05);
    const b = percentile(analysis.spd, 0.95);
    return analysis.spd.map((v) => rampColor(pal, (v - a) / (b - a || 1)));
  }
  if (mode === 'ele' && analysis.ele) {
    const ele = analysis.ele;
    const [a, b] = minMax(ele);
    return ele.slice(1).map((v, i) => rampColor(pal, ((v + ele[i]) / 2 - a) / (b - a || 1)));
  }
  return null;
}
