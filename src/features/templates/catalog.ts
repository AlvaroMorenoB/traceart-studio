import type { PosterSettings } from '@/features/poster/types';

/** Parte del diseño que una plantilla puede fijar (los textos nunca). */
export type TemplateStyle = Omit<PosterSettings, 'title' | 'subtitle' | 'date' | 'coords' | 'format' | 'statDistance' | 'statTime' | 'statPace' | 'statElevation' | 'textColor' | 'streetColor' | 'showBranding'> &
  Partial<Pick<PosterSettings, 'format'>>;

export interface Template {
  /** Identificador estable (no cambiar: se usará para guardar diseños/pedidos). */
  id: string;
  name: string;
  style: TemplateStyle;
  // Futuro: premium?: boolean; tags?: string[]; …
}

const BASE: Omit<TemplateStyle, 'background'> = {
  font: 'sans',
  routeColorMode: 'solid',
  routeColor: '#FFFFFF',
  palette: 'Clásico',
  lineWidth: 3.5,
  smoothing: 3,
  rotation: 0,
  zoom: 1,
  showPattern: false,
  pattern: 'topo',
  streets: 'off',
  streetOpacity: 0.35,
  showElevation: true,
  showStats: true,
  showMarkers: true,
};

const tpl = (id: string, name: string, style: Partial<TemplateStyle> & { background: string }): Template => ({
  id,
  name,
  style: { ...BASE, ...style },
});

export const TEMPLATES: Template[] = [
  tpl('editorial-gallery', 'Galería Editorial', { font: 'serif', background: '#F4F1EA', routeColor: '#111111', lineWidth: 3, showPattern: true }),
  tpl('night-map', 'Mapa Nocturno', { font: 'cond', background: '#14171A', routeColor: '#FF5A47', lineWidth: 4, streets: 'osm', streetOpacity: 0.4, showElevation: false }),
  tpl('light-map', 'Mapa Claro', { font: 'sans', background: '#F4F1EA', routeColor: '#E4002B', lineWidth: 4, streets: 'osm', streetOpacity: 0.45, showElevation: false }),
  tpl('neon-midnight', 'Neón Medianoche', { background: '#0F172A', routeColorMode: 'pace', palette: 'Neón', lineWidth: 4, streets: 'osm', streetOpacity: 0.25 }),
  tpl('neon-green', 'Verde Neón', { font: 'cond', background: '#0A0A0A', routeColor: '#39FF14', lineWidth: 4, streets: 'osm', streetOpacity: 0.25 }),
  tpl('blueprint', 'Blueprint', { background: '#0B3A6B', lineWidth: 3, showPattern: true, pattern: 'grid', streets: 'osm', streetOpacity: 0.3 }),
  tpl('sport-fire', 'Sport Fuego', { font: 'cond', background: '#14171A', routeColorMode: 'pace', palette: 'Fuego', lineWidth: 5, smoothing: 4 }),
  tpl('ocean', 'Océano', { background: '#0B1F33', routeColorMode: 'ele', palette: 'Océano', lineWidth: 4, showPattern: true }),
  tpl('sunset-stories', 'Atardecer Stories', { font: 'cond', background: '#1B1030', routeColorMode: 'pace', palette: 'Atardecer', lineWidth: 5, format: '9:16' }),
  tpl('sand-terracotta', 'Arena Terracota', { font: 'serif', background: '#E6DEC8', routeColor: '#B4452E', lineWidth: 3, showPattern: true, pattern: 'grid' }),
  tpl('forest-gold', 'Bosque Oro', { font: 'serif', background: '#14241E', routeColor: '#D4A537', showPattern: true }),
  tpl('minimal-ink', 'Tinta Minimal', { font: 'serif', background: '#F4F1EA', routeColor: '#111111', lineWidth: 2.5, showElevation: false }),
];

export const DEFAULT_TEMPLATE_ID = 'night-map';
