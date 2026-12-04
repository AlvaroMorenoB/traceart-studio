export interface PosterFont {
  label: string;
  family: string;
  weight: number;
  /** letter-spacing del título. */
  letterSpacing: number;
  /** Ancho medio de carácter relativo al tamaño (para ajustar el título). */
  charWidth: number;
  /** Tamaño máximo del título para un lienzo de 900 px de ancho. */
  maxSize: number;
  style: 'italic' | 'normal';
}

export const FONTS = {
  serif: { label: 'Editorial', family: '"Cormorant Garamond", Georgia, serif', weight: 600, letterSpacing: 3, charWidth: 0.52, maxSize: 72, style: 'italic' },
  sans: { label: 'Modern', family: '"Inter", "Helvetica Neue", Arial, sans-serif', weight: 800, letterSpacing: 1, charWidth: 0.68, maxSize: 58, style: 'normal' },
  cond: { label: 'Sport', family: '"Oswald", "Arial Narrow", sans-serif', weight: 700, letterSpacing: 2, charWidth: 0.48, maxSize: 82, style: 'normal' },
} as const satisfies Record<string, PosterFont>;

export type FontKey = keyof typeof FONTS;

/** Fuentes a precargar para poder medir los textos del póster con precisión. */
export const FONT_PRELOAD = [
  '600 16px "Cormorant Garamond"',
  'italic 600 16px "Cormorant Garamond"',
  '400 16px "Inter"',
  '800 16px "Inter"',
  '700 16px "Oswald"',
];
