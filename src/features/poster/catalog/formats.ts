export interface PosterFormat {
  /** Tamaño base del lienzo SVG en px. */
  size: readonly [number, number];
  label: string;
  /** Para qué sirve, en pocas palabras. */
  hint: string;
}

/** Formatos de póster. El PNG se exporta a PNG_EXPORT_SCALE × este tamaño. */
export const FORMATS = {
  '3:4': { size: [900, 1200], label: '3:4', hint: 'Póster' },
  '2:3': { size: [900, 1350], label: '2:3', hint: '50×75 · 40×60' },
  A: { size: [900, 1273], label: 'A4 · A3', hint: 'Imprenta ISO' },
  '4:5': { size: [960, 1200], label: '4:5', hint: 'Feed Instagram' },
  '1:1': { size: [1000, 1000], label: '1:1', hint: 'Cuadrado' },
  '9:16': { size: [900, 1600], label: '9:16', hint: 'Stories' },
  '4:3': { size: [1200, 900], label: '4:3', hint: 'Horizontal' },
  '3:2': { size: [1350, 900], label: '3:2', hint: 'Panorámico' },
} as const satisfies Record<string, PosterFormat>;

export type FormatKey = keyof typeof FORMATS;

/** Factor de escala de la exportación PNG. */
export const PNG_EXPORT_SCALE = 3;
