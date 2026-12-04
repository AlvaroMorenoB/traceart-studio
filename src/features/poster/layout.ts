import type { Box } from '@/features/route/projection';
import { FONTS } from './catalog/fonts';
import { FORMATS } from './catalog/formats';
import type { PosterSettings } from './types';

/** Posiciones y tamaños de cada bloque del póster, en px del lienzo. */
export interface PosterLayout {
  W: number;
  H: number;
  pad: number;
  /** Tamaño de fuente del título, subtítulo y pie. */
  titleSize: number;
  subtitleSize: number;
  footerSize: number;
  /** Líneas base del título, subtítulo y pie. */
  titleY: number;
  subtitleY: number;
  footerY: number;
  /** Límite superior e inferior de la zona del mapa. */
  mapTop: number;
  mapBottom: number;
  /** Zona de la barra de estadísticas (0 de alto si no se muestra). */
  statsY: number;
  statsHeight: number;
  /** Zona del perfil de elevación (0 de alto si no se muestra). */
  elevY: number;
  elevHeight: number;
  /** Caja donde se encaja la ruta. */
  routeBox: Box;
}

interface LayoutInput {
  settings: Pick<PosterSettings, 'format' | 'font' | 'title' | 'showElevation'>;
  hasStatsBar: boolean;
  hasElevationData: boolean;
}

/** Calcula la maqueta del póster. Función pura: mismo input → mismo layout. */
export function computeLayout({ settings, hasStatsBar, hasElevationData }: LayoutInput): PosterLayout {
  const [W, H] = FORMATS[settings.format].size;
  const F = FONTS[settings.font];
  const pad = W * 0.08;

  const len = Math.max(settings.title.length, 1);
  const titleSize = Math.max(24, Math.min(F.maxSize * (W / 900), ((W - 2 * pad) / len - F.letterSpacing) / F.charWidth));
  const subtitleSize = W * 0.018;
  const titleY = pad + titleSize * 0.85;
  const subtitleY = titleY + subtitleSize * 2.1;
  const mapTop = subtitleY + subtitleSize * 1.4;

  const footerY = H - pad * 0.85;
  const footerSize = W * 0.016;
  const footerTop = footerY - footerSize * 3.2;

  const statsHeight = hasStatsBar ? W * 0.12 : 0;
  const statsY = footerTop - statsHeight;
  const elevHeight = settings.showElevation && hasElevationData ? H * 0.082 : 0;
  const elevY = statsY - (hasStatsBar ? W * 0.03 : 0) - elevHeight;
  const mapBottom = elevY - (elevHeight ? W * 0.03 : W * 0.02);

  const routeBox: Box = {
    x: pad + 12,
    y: mapTop + 12,
    w: W - 2 * pad - 24,
    h: Math.max(80, mapBottom - mapTop - 24),
  };

  return {
    W, H, pad,
    titleSize, subtitleSize, footerSize,
    titleY, subtitleY, footerY,
    mapTop, mapBottom,
    statsY, statsHeight,
    elevY, elevHeight,
    routeBox,
  };
}
