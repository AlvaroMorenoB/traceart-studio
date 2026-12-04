import type { Box } from '@/features/route/projection';
import { LOGO } from '@/shared/brand/logo';
import { fitText, type FittedText, type TextFont, type TextMeasurer } from '@/shared/lib/text';
import { FONTS } from './catalog/fonts';
import { FORMATS } from './catalog/formats';
import type { MapShape, PosterSettings, TextAlign } from './types';

/** Texto de la firma de marca en el pie del póster. */
export const BRAND_LABEL = 'HECHO CON';

/**
 * Tamaño de la firma "Hecho con Karta", en fracción del lado corto del póster.
 * Fijo a propósito: visible para quien mire el póster, pero discreto.
 */
export const BRAND_SIZE = { logo: 0.017, label: 0.0105, gap: 0.007 } as const;

/** Letter-spacing (px) de cada texto del póster. */
export const LETTER_SPACING = { subtitle: 3, date: 3, coords: 2, brand: 2 } as const;

/** Zona del mapa y su forma de recorte. */
export type MapArea =
  | { shape: 'rect'; x: number; y: number; w: number; h: number; r: number }
  | { shape: 'circle'; cx: number; cy: number; r: number };

/** Posiciones y tamaños de cada bloque del póster, en px del lienzo. */
export interface PosterLayout {
  W: number;
  H: number;
  /** Unidad de medida: el lado corto del póster. Todos los tamaños escalan con ella. */
  U: number;
  pad: number;
  /** Ancho útil para textos (entre márgenes). */
  contentWidth: number;
  /** Alineación horizontal de cabecera, elevación y estadísticas. */
  align: { x: number; anchor: 'start' | 'middle' | 'end' };
  /** Textos ya ajustados para que nunca se salgan. */
  title: FittedText;
  subtitle: FittedText;
  date: FittedText;
  coords: FittedText;
  /** Líneas base del título, subtítulo y pie. */
  titleY: number;
  subtitleY: number;
  footerY: number;
  footerSize: number;
  /** Límites verticales de la zona del mapa. */
  mapTop: number;
  mapBottom: number;
  /** Recorte del mapa (calles, recorrido y marcadores). */
  mapArea: MapArea;
  /** Marco decorativo: rectángulos a dibujar (0, 1 o 2). */
  frameRects: { x: number; y: number; w: number; h: number }[];
  /** Espaciado entre letras del título (px). */
  titleLetterSpacing: number;
  /** Línea "NOMBRE · DORSAL 1234" bajo el subtítulo (null si no hay ninguno). */
  athlete: (FittedText & { text: string; y: number }) | null;
  /** Escala real de las estadísticas en barra (la pedida, limitada para que cada valor quepa en su columna). */
  statsK: number;
  /** Línea de datos ajustada (solo con estilo "en línea"). */
  statsLine: FittedText | null;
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

export type LayoutSettings = Pick<
  PosterSettings,
  | 'format' | 'font' | 'title' | 'subtitle' | 'date' | 'coords' | 'athleteName' | 'bibNumber' | 'uppercase'
  | 'titleScale' | 'subtitleScale' | 'footerScale' | 'textAlign' | 'headerPosition'
  | 'margin' | 'frame' | 'mapShape'
  | 'showElevation' | 'elevationScale' | 'statsScale' | 'statsStyle' | 'titleTracking' | 'showBranding'
>;

interface LayoutInput {
  settings: LayoutSettings;
  hasStatsBar: boolean;
  hasElevationData: boolean;
  /** Texto de la línea de datos (para el estilo "en línea"). */
  statsText?: string;
  /** Valores de la barra de estadísticas (para que quepan en sus columnas). */
  statsItems?: { value: string; unit: string }[];
  /** Medidor de texto (inyectado para que el layout siga siendo una función pura). */
  measure: TextMeasurer;
}

/** Texto tal y como se dibuja (mayúsculas opcionales). */
export const displayText = (text: string, uppercase: boolean) => (uppercase ? text.toUpperCase() : text);

/** "Álvaro Moreno · Dorsal 1234" (o solo uno de los dos), o '' si no hay ninguno. */
export function athleteLine(name: string, bib: string, uppercase: boolean): string {
  const parts = [name.trim(), bib.trim() ? `Dorsal ${bib.trim()}` : ''].filter(Boolean);
  return displayText(parts.join('  ·  '), uppercase);
}

function alignment(align: TextAlign, W: number, pad: number): PosterLayout['align'] {
  if (align === 'center') return { x: W / 2, anchor: 'middle' };
  if (align === 'right') return { x: W - pad, anchor: 'end' };
  return { x: pad, anchor: 'start' };
}

function mapAreaFor(shape: MapShape, W: number, pad: number, top: number, bottom: number, U: number): MapArea {
  const h = Math.max(40, bottom - top);
  if (shape === 'circle') {
    const r = Math.min(W - 2 * pad, h) / 2;
    return { shape: 'circle', cx: W / 2, cy: top + h / 2, r };
  }
  if (shape === 'rounded') return { shape: 'rect', x: pad, y: top, w: W - 2 * pad, h, r: U * 0.035 };
  return { shape: 'rect', x: pad * 0.5, y: top, w: W - pad, h, r: 0 };
}

/** Caja donde encajar el recorrido según la forma del mapa. */
function routeBoxFor(area: MapArea, W: number, pad: number, U: number): Box {
  if (area.shape === 'circle') {
    // Cuadrado inscrito con algo de aire para que la ruta no toque el borde del círculo.
    const side = area.r * 2 * 0.68;
    return { x: area.cx - side / 2, y: area.cy - side / 2, w: side, h: side };
  }
  // Rectángulo: la ruta se alinea con los márgenes del texto, con un poco de aire.
  const inset = U * (area.r ? 0.04 : 12 / 900);
  const x = pad + inset;
  return { x, y: area.y + inset, w: W - 2 * x, h: Math.max(80, area.h - 2 * inset) };
}

/** Calcula la maqueta del póster. Función pura: mismo input → mismo layout. */
export function computeLayout({ settings: S, hasStatsBar, hasElevationData, statsText = '', statsItems = [], measure }: LayoutInput): PosterLayout {
  const [W, H] = FORMATS[S.format].size;
  const U = Math.min(W, H);
  const F = FONTS[S.font];
  const pad = U * 0.08 * S.margin;
  // Pequeño margen de seguridad para diferencias de render entre navegadores.
  const contentWidth = (W - 2 * pad) * 0.98;
  const align = alignment(S.textAlign, W, pad);
  const text = (t: string) => displayText(t, S.uppercase);

  const titleFont: TextFont = { family: F.family, weight: F.weight, style: 'normal' };
  const subtitleFont: TextFont = { family: F.family, weight: F.bodyWeight, style: F.style };
  const bodyFont: TextFont = { family: F.family, weight: F.bodyWeight, style: 'normal' };

  // --- Cabecera (título + subtítulo)
  const titleMax = F.maxSize * (U / 900) * S.titleScale;
  const titleLetterSpacing = F.letterSpacing + S.titleTracking * U * 0.03;
  const title = fitText(text(S.title), measure, titleFont, {
    maxWidth: contentWidth,
    maxSize: titleMax,
    minSize: Math.min(titleMax, U * 0.02),
    letterSpacing: titleLetterSpacing,
  });
  // La altura de la cabecera usa un mínimo de referencia, para que un título muy largo
  // (y por tanto pequeño) no descoloque el resto del póster.
  const titleBlock = Math.max(title.size, titleMax * 0.55);
  const subtitleNominal = U * 0.018 * S.subtitleScale;
  const subtitle = fitText(text(S.subtitle), measure, subtitleFont, {
    maxWidth: contentWidth,
    maxSize: subtitleNominal,
    minSize: Math.min(subtitleNominal, U * 0.009),
    letterSpacing: LETTER_SPACING.subtitle,
  });
  // Línea opcional del corredor: "ÁLVARO MORENO · DORSAL 1234".
  const athleteText = athleteLine(S.athleteName, S.bibNumber, S.uppercase);
  const athleteGap = athleteText ? subtitleNominal * 1.9 : 0;
  const athleteFit = athleteText
    ? fitText(athleteText, measure, bodyFont, {
        maxWidth: contentWidth,
        maxSize: subtitleNominal * 0.95,
        minSize: Math.min(subtitleNominal, U * 0.009),
        letterSpacing: LETTER_SPACING.subtitle,
      })
    : null;
  const headerHeight = titleBlock * 0.85 + subtitleNominal * 2.1 + athleteGap + subtitleNominal * 1.4;

  // --- Pie: fecha (izq.) · firma Karta (centro) · coordenadas (dcha.)
  const footerSize = U * 0.016 * S.footerScale;
  const footerY = H - pad * 0.85;
  const footerTop = footerY - footerSize * 3.2;

  let brand: PosterLayout['brand'] = null;
  if (S.showBranding) {
    // Tamaño fijo (no depende de "Pie"): la marca siempre se ve igual en todos los pósters.
    const labelSize = U * BRAND_SIZE.label;
    const logoHeight = U * BRAND_SIZE.logo;
    const labelW = measure(BRAND_LABEL, bodyFont, labelSize) + LETTER_SPACING.brand * BRAND_LABEL.length;
    const gap = U * BRAND_SIZE.gap;
    const logoW = (logoHeight * LOGO.width) / LOGO.height;
    const width = labelW + gap + logoW;
    const labelX = W / 2 - width / 2;
    brand = { labelX, labelSize, logoX: labelX + labelW + gap, logoY: footerY - logoHeight, logoHeight, width };
  }
  const sideWidth = brand ? contentWidth / 2 - brand.width / 2 - U * 0.016 : contentWidth / 2 - footerSize;
  const date = fitText(text(S.date), measure, bodyFont, {
    maxWidth: sideWidth,
    maxSize: footerSize,
    minSize: footerSize * 0.55,
    letterSpacing: LETTER_SPACING.date,
  });
  const coords = fitText(S.coords, measure, bodyFont, {
    maxWidth: sideWidth,
    maxSize: footerSize * 0.9,
    minSize: footerSize * 0.5,
    letterSpacing: LETTER_SPACING.coords,
  });

  // --- Bloques inferiores: estadísticas y elevación (de abajo arriba)
  const inline = S.statsStyle === 'inline';
  // En barra, cada valor ("1:54:42 h") tiene que caber en su columna: limitamos la escala si hace falta.
  let statsK = S.statsScale;
  if (hasStatsBar && !inline && statsItems.length) {
    const colW = (W - 2 * pad) / statsItems.length;
    const valueFont: TextFont = { family: F.family, weight: F.weight, style: 'normal' };
    const widest = Math.max(
      ...statsItems.map((it) => measure(it.value, valueFont, U * 0.042) + (it.unit ? measure(it.unit, bodyFont, U * 0.016) + 4 : 0)),
    );
    if (widest > 0) statsK = Math.min(statsK, (colW * 0.9) / widest);
  }
  const statsHeight = hasStatsBar ? U * (inline ? 0.05 * S.statsScale : 0.12 * statsK) : 0;
  const statsLine =
    hasStatsBar && inline
      ? fitText(statsText, measure, bodyFont, {
          maxWidth: contentWidth,
          maxSize: U * 0.017 * S.statsScale,
          minSize: U * 0.009,
          letterSpacing: 3,
        })
      : null;
  const statsY = footerTop - statsHeight;
  const elevHeight = S.showElevation && hasElevationData ? H * 0.082 * S.elevationScale : 0;
  const elevY = statsY - (hasStatsBar ? U * 0.03 : 0) - elevHeight;
  const lowerTop = elevY - (elevHeight ? U * 0.03 : U * 0.02);

  // --- Cabecera arriba o abajo, y el mapa ocupa el resto
  let titleY: number, subtitleY: number, mapTop: number, mapBottom: number;
  if (S.headerPosition === 'bottom') {
    subtitleY = lowerTop - subtitleNominal * 0.9 - athleteGap;
    titleY = subtitleY - subtitleNominal * 2.1;
    mapTop = pad * 0.75;
    mapBottom = titleY - titleBlock * 0.85 - U * 0.035;
  } else {
    titleY = pad + titleBlock * 0.85;
    subtitleY = titleY + subtitleNominal * 2.1;
    mapTop = pad + headerHeight;
    mapBottom = lowerTop;
  }
  const mapArea = mapAreaFor(S.mapShape, W, pad, mapTop, mapBottom, U);
  const routeBox = routeBoxFor(mapArea, W, pad, U);

  // --- Marco decorativo
  const inset = pad * 0.45;
  const frameRects: PosterLayout['frameRects'] = [];
  if (S.frame !== 'none') frameRects.push({ x: inset, y: inset, w: W - 2 * inset, h: H - 2 * inset });
  if (S.frame === 'double') {
    const i2 = inset + U * 0.009;
    frameRects.push({ x: i2, y: i2, w: W - 2 * i2, h: H - 2 * i2 });
  }

  return {
    W, H, U, pad, contentWidth, align,
    title, subtitle, date, coords, titleLetterSpacing, statsLine, statsK,
    athlete: athleteFit && { ...athleteFit, text: athleteText, y: subtitleY + athleteGap },
    titleY, subtitleY, footerY, footerSize,
    mapTop, mapBottom, mapArea, frameRects,
    statsY, statsHeight,
    elevY, elevHeight,
    routeBox,
    brand,
  };
}
