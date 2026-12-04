/** Fuente con la que se mide un texto. */
export interface TextFont {
  family: string;
  weight: number;
  style: 'normal' | 'italic';
}

/** Mide el ancho (px) de un texto a un tamaño dado, sin letter-spacing. */
export type TextMeasurer = (text: string, font: TextFont, size: number) => number;

let ctx: CanvasRenderingContext2D | null = null;

/** Medidor basado en canvas: usa las mismas fuentes web que el SVG. */
export const canvasMeasurer: TextMeasurer = (text, font, size) => {
  ctx ??= document.createElement('canvas').getContext('2d');
  if (!ctx) return text.length * size * 0.6;
  ctx.font = `${font.style} ${font.weight} ${size}px ${font.family}`;
  return ctx.measureText(text).width;
};

export interface FittedText {
  size: number;
  /** Solo si ni al tamaño mínimo cabe: ancho al que el SVG debe comprimir el texto. */
  textLength?: number;
}

/**
 * Calcula el mayor tamaño de fuente (≤ maxSize) con el que `text` cabe en `maxWidth`.
 * Si ni con `minSize` cabe, devuelve `textLength` para que el SVG lo comprima y nunca se salga.
 */
export function fitText(
  text: string,
  measure: TextMeasurer,
  font: TextFont,
  opts: { maxWidth: number; maxSize: number; minSize: number; letterSpacing?: number },
): FittedText {
  const { maxWidth, maxSize, minSize, letterSpacing = 0 } = opts;
  if (!text) return { size: maxSize };
  const chars = [...text].length;
  const perPx = measure(text, font, 100) / 100;
  if (perPx <= 0) return { size: maxSize };
  const size = Math.min(maxSize, (maxWidth - letterSpacing * chars) / perPx);
  if (size >= minSize) return { size };
  return { size: minSize, textLength: maxWidth };
}
