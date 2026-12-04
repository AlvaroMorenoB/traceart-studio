import type { NamedColor } from '@/shared/ui/ColorSwatches';

export const BACKGROUND_COLORS: NamedColor[] = [
  ['Charcoal', '#14171A'], ['Off-White Paper', '#F4F1EA'], ['Warm Sand', '#E6DEC8'],
  ['Deep Navy', '#0F172A'], ['Forest Green', '#14241E'], ['Blueprint', '#0B3A6B'],
  ['Ocean', '#0B1F33'], ['Violeta noche', '#1B1030'], ['Negro puro', '#0A0A0A'],
  ['Blanco', '#FFFFFF'], ['Rosa pastel', '#F6E3E0'], ['Salvia', '#DDE5D3'],
];

export const ROUTE_COLORS: NamedColor[] = [
  ['Coral Neón', '#FF5A47'], ['Oro', '#D4A537'], ['Blanco', '#FFFFFF'], ['Tinta', '#111111'],
  ['Azul eléctrico', '#2F6BFF'], ['Verde neón', '#39FF14'], ['Rojo suizo', '#E4002B'],
  ['Magenta', '#E91E8C'], ['Cian', '#22D3EE'], ['Naranja', '#FF8A00'], ['Verde bosque', '#2F6B3A'], ['Terracota', '#B4452E'],
];

export const TEXT_COLORS: NamedColor[] = [
  ['Blanco', '#FFFFFF'], ['Crema', '#F3F1EB'], ['Negro', '#111111'], ['Oro', '#D4A537'], ['Coral', '#FF5A47'],
  ['Rojo suizo', '#E4002B'], ['Cian', '#22D3EE'], ['Verde neón', '#39FF14'],
];

export const STREET_COLORS: NamedColor[] = [...ROUTE_COLORS.slice(0, 5), ['Gris', '#8A8F98']];

/** Paletas de degradado para colorear la ruta por ritmo o altitud. */
export const PALETTES = {
  'Clásico': ['#3b82f6', '#22c55e', '#eab308', '#ef4444'],
  'Fuego': ['#fde047', '#f97316', '#dc2626', '#7f1d1d'],
  'Océano': ['#a7f3d0', '#22d3ee', '#3b82f6', '#1e3a8a'],
  'Neón': ['#22d3ee', '#a78bfa', '#f472b6', '#facc15'],
  'Atardecer': ['#fde68a', '#fb923c', '#db2777', '#6d28d9'],
  'Mono': ['#555555', '#999999', '#dddddd', '#ffffff'],
  'Montaña': ['#52b788', '#b7e4c7', '#fefae0', '#ffb703'],
  'Dorado': ['#7a5c1e', '#d4a537', '#f5d77a', '#fff8e1'],
} as const satisfies Record<string, readonly string[]>;

export type PaletteKey = keyof typeof PALETTES;

export const getPalette = (key: string): readonly string[] =>
  PALETTES[key as PaletteKey] ?? PALETTES['Clásico'];
