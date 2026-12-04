import type { Box } from '@/features/route/projection';
import { LOGO } from '@/shared/brand/logo';
import { fitText, type FittedText, type TextFont, type TextMeasurer } from '@/shared/lib/text';
import { FONTS } from './catalog/fonts';
import { FORMATS } from './catalog/formats';
import type { PosterSettings } from './types';

/** Texto de la firma de marca en el pie del póster. */
export const BRAND_LABEL = 'HECHO CON';

/** Posiciones y tamaños de cada bloque del póster, en px del lienzo. */
export interface PosterLayout {
  W: number;
  H: number;
  pad: number;
  /** Ancho útil para textos (entre márgenes). */
  contentWidth: number;
  /** Textos ya ajustados para que nunca se salgan. */
  title: FittedText;
  subtitle: FittedText;
  date: FittedText;
  coords: FittedText;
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
  /** Firma "Hecho con Karta" centrada en el pie (null si está oculta). */
  brand: { labelX: number; labelSize: number; logoX: number; logoY: number; logoHeight: number; width: number } | null;
}

interface LayoutInput {
  settings: Pick<PosterSettings, 'format' | 'font' | 'title' | 'subtitle' | 'date' | 'coords' | 'showElevation' | 'showBranding'>;
  hasStatsBar: boolean;
  hasElevationData: boolean;
  /** Medidor de texto (inyectado para que el layout siga siendo una función pura). */
  measure: TextMeasurer;
}

/** Letter-spacing (px) de cada texto del póster. */
export const LETTER_SPACING = { subtitle: 3, date: 3, coords: 2, brand: 2 } as const;

/** Calcula la maqueta del póster. Función pura: mismo input → mismo layout. */
export function computeLayout({ settings, hasStatsBar, hasElevationData, measure }: LayoutInput): PosterLayout {
  const [W, H] = FORMATS[settings.format].size;
  const F = FONTS[settings.font];
  const pad = W * 0.08;
  // Pequeño margen de seguridad para diferencias de render entre navegadores.
  const contentWidth = (W - 2 * pad) * 0.98;

  const titleFont: TextFont = { family: F.family, weight: F.weight, style: 'normal' };
  const subtitleFont: TextFont = { family: F.family, weight: 400, style: F.style };
  const bodyFont: TextFont = { family: F.family, weight: 400, style: 'normal' };

  // --- Cabecera
  const title = fitText(settings.title, measure, titleFont, {
    maxWidth: contentWidth,
    maxSize: F.maxSize * (W / 900),
    minSize: W * 0.02,
    letterSpacing: F.letterSpacing,
  });
  // La posición vertical usa como mínimo un tamaño de referencia, para que un título
  // muy largo (y por tanto pequeño) no descoloque el resto del póster.
  const titleBlock = Math.max(title.size, F.maxSize * (W / 900) * 0.55);
  const subtitleSize = W * 0.018;
  const subtitle = fitText(settings.subtitle, measure, subtitleFont, {
    maxWidth: contentWidth,
    maxSize: subtitleSize,
    minSize: W * 0.009,
    letterSpacing: LETTER_SPACING.subtitle,
  });
  const titleY = pad + titleBlock * 0.85;
  const subtitleY = titleY + subtitleSize * 2.1;
  const mapTop = subtitleY + subtitleSize * 1.4;

  // --- Pie: fecha (izq.) · firma Karta (centro) · coordenadas (dcha.)
  const footerY = H - pad * 0.85;
  const footerSize = W * 0.016;
  const footerTop = footerY - footerSize * 3.2;

  let brand: PosterLayout['brand'] = null;
  if (settings.showBranding) {
    const labelSize = footerSize * 0.62;
    const logoHeight = footerSize * 0.74;
    const labelW = measure(BRAND_LABEL, bodyFont, labelSize) + LETTER_SPACING.brand * BRAND_LABEL.length;
    const gap = footerSize * 0.45;
    const logoW = (logoHeight * LOGO.width) / LOGO.height;
    const width = labelW + gap + logoW;
    const labelX = W / 2 - width / 2;
    brand = { labelX, labelSize, logoX: labelX + labelW + gap, logoY: footerY - logoHeight, logoHeight, width };
  }
  const sideWidth = brand ? contentWidth / 2 - brand.width / 2 - footerSize : contentWidth / 2 - footerSize;
  const date = fitText(settings.date, measure, bodyFont, {
    maxWidth: sideWidth,
    maxSize: footerSize,
    minSize: footerSize * 0.55,
    letterSpacing: LETTER_SPACING.date,
  });
  const coords = fitText(settings.coords, measure, bodyFont, {
    maxWidth: sideWidth,
    maxSize: footerSize * 0.9,
    minSize: footerSize * 0.5,
    letterSpacing: LETTER_SPACING.coords,
  });

  // --- Cuerpo: estadísticas, elevación y mapa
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
    W, H, pad, contentWidth,
    title, subtitle, date, coords,
    titleY, subtitleY, footerY,
    mapTop, mapBottom,
    statsY, statsHeight,
    elevY, elevHeight,
    routeBox,
    brand,
  };
}
