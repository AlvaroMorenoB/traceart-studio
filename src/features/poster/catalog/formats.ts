export interface PosterFormat {
  /** Tamaño base del lienzo SVG en px. */
  size: readonly [number, number];
  label: string;
  /** Para qué sirve, en pocas palabras. */
  hint: string;
}

/** Formatos de póster. El PNG se exporta escalado según EXPORT_SIZES. */
export const FORMATS = {
  '3:4': { size: [900, 1200], label: '3:4', hint: '30×40 · 45×60' },
  '2:3': { size: [900, 1350], label: '2:3', hint: '40×60 · 50×75' },
  A: { size: [900, 1273], label: 'A4 · A3', hint: 'Imprenta ISO' },
  '4:5': { size: [960, 1200], label: '4:5', hint: 'Feed Instagram' },
  '1:1': { size: [1000, 1000], label: '1:1', hint: 'Cuadrado' },
  '9:16': { size: [900, 1600], label: '9:16', hint: 'Stories' },
  '4:3': { size: [1200, 900], label: '4:3', hint: 'Horizontal' },
  '3:2': { size: [1350, 900], label: '3:2', hint: 'Panorámico' },
} as const satisfies Record<string, PosterFormat>;

export type FormatKey = keyof typeof FORMATS;

/** Resolución de impresión de referencia. */
export const PRINT_DPI = 300;

/**
 * Tamaños de exportación PNG, definidos por el lado largo en px.
 * A 300 ppp: 4800 px = 40,6 cm (30×40 en 3:4) y 7200 px = 61 cm (45×60 en 3:4).
 */
export const EXPORT_SIZES = {
  social: { longSide: 2160, label: 'Redes', hint: 'Instagram, WhatsApp' },
  print: { longSide: 4800, label: 'Impresión', hint: 'Hasta 30×40 cm' },
  printLarge: { longSide: 7200, label: 'Impresión grande', hint: 'Hasta 45×60 cm' },
} as const;

export type ExportSizeKey = keyof typeof EXPORT_SIZES;

/** Escala de exportación para que el lado largo del póster mida `longSide` px. */
export const exportScale = (width: number, height: number, size: ExportSizeKey) =>
  EXPORT_SIZES[size].longSide / Math.max(width, height);

/** px → cm a la resolución de impresión. */
export const pxToCm = (px: number) => (px / PRINT_DPI) * 2.54;
