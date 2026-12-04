/** Formatos de póster: tamaño base del lienzo SVG en px. */
export const FORMATS = {
  '3:4': { size: [900, 1200], label: '3:4 Póster' },
  '1:1': { size: [1000, 1000], label: '1:1 Cuadrado' },
  '9:16': { size: [900, 1600], label: '9:16 Stories' },
} as const satisfies Record<string, { size: readonly [number, number]; label: string }>;

export type FormatKey = keyof typeof FORMATS;

/** Factor de escala de la exportación PNG. */
export const PNG_EXPORT_SCALE = 3;
