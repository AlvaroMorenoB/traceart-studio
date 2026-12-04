export interface PosterFont {
  /** Nombre que ve el usuario. */
  label: string;
  /** Familia CSS (la primera es la fuente real; el resto, respaldo). */
  family: string;
  /** Peso del título y de los números de las estadísticas. */
  weight: number;
  /** Peso del resto de textos (subtítulo, fecha, etiquetas). */
  bodyWeight: number;
  /** letter-spacing del título. */
  letterSpacing: number;
  /** Tamaño máximo del título para un lienzo de 900 px de lado corto. */
  maxSize: number;
  /** Estilo del subtítulo. */
  style: 'italic' | 'normal';
}

/**
 * Tipografías del póster. Todas OFL, alojadas en el proyecto (ver shared/fonts).
 * Para añadir una: instala @fontsource/<fuente>, impórtala en shared/fonts/load.ts,
 * añade sus archivos en shared/fonts/embed.ts y una entrada aquí.
 */
export const FONTS = {
  cond: { label: 'Sport', family: '"Oswald", "Arial Narrow", sans-serif', weight: 700, bodyWeight: 700, letterSpacing: 2, maxSize: 82, style: 'normal' },
  display: { label: 'Impacto', family: '"Bebas Neue", "Oswald", sans-serif', weight: 400, bodyWeight: 400, letterSpacing: 2, maxSize: 104, style: 'normal' },
  light: { label: 'Fina', family: '"Inter", "Helvetica Neue", Arial, sans-serif', weight: 300, bodyWeight: 300, letterSpacing: 2, maxSize: 60, style: 'normal' },
  sans: { label: 'Moderna', family: '"Inter", "Helvetica Neue", Arial, sans-serif', weight: 800, bodyWeight: 400, letterSpacing: 1, maxSize: 58, style: 'normal' },
  tech: { label: 'Técnica', family: '"Space Grotesk", "Inter", sans-serif', weight: 700, bodyWeight: 400, letterSpacing: 0, maxSize: 62, style: 'normal' },
  serif: { label: 'Editorial', family: '"Cormorant Garamond", Georgia, serif', weight: 600, bodyWeight: 600, letterSpacing: 3, maxSize: 72, style: 'italic' },
  elegant: { label: 'Elegante', family: '"Playfair Display", Georgia, serif', weight: 700, bodyWeight: 400, letterSpacing: 1, maxSize: 66, style: 'italic' },
} as const satisfies Record<string, PosterFont>;

export type FontKey = keyof typeof FONTS;

/** Fuentes a precargar para poder medir los textos del póster con precisión. */
export const FONT_PRELOAD = [
  '700 16px "Oswald"',
  '400 16px "Bebas Neue"',
  '300 16px "Inter"',
  '400 16px "Inter"',
  '800 16px "Inter"',
  '400 16px "Space Grotesk"',
  '700 16px "Space Grotesk"',
  '600 16px "Cormorant Garamond"',
  'italic 600 16px "Cormorant Garamond"',
  '400 16px "Playfair Display"',
  'italic 400 16px "Playfair Display"',
  '700 16px "Playfair Display"',
];
