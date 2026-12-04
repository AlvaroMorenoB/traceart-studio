import { FRAMING_KEYS, type PosterSettings } from '@/features/poster/types';

/**
 * Parte del diseño que fija una plantilla. No incluye los textos, las métricas
 * elegidas, la marca ni el encuadre del recorrido (tamaño, posición y rotación),
 * que dependen de cada ruta y de cada usuario.
 */
type NotInTemplate =
  | 'title' | 'subtitle' | 'date' | 'coords'
  | 'statDistance' | 'statTime' | 'statPace' | 'statElevation'
  | 'showBranding'
  | (typeof FRAMING_KEYS)[number];
export type TemplateStyle = Omit<PosterSettings, NotInTemplate>;

/** Para qué tipo de uso está pensada la plantilla (para filtrar en el futuro). */
export type TemplateUse = 'carrera' | 'decoracion' | 'redes' | 'regalo' | 'montana' | 'ciclismo' | 'imprenta';

export interface Template {
  /** Identificador estable (no cambiar: se usará para guardar diseños/pedidos). */
  id: string;
  name: string;
  /** Frase corta que explica para qué sirve. */
  description: string;
  use: TemplateUse;
  style: TemplateStyle;
  // Futuro: premium?: boolean;
}

/** Valores de partida de todas las plantillas: cada una cambia solo lo que necesita. */
const BASE: Omit<TemplateStyle, 'background'> = {
  uppercase: true,
  font: 'sans',
  titleScale: 1,
  subtitleScale: 1,
  footerScale: 1,
  textAlign: 'left',
  headerPosition: 'top',
  textColor: 'auto',
  titleColor: 'auto',
  format: '3:4',
  margin: 1,
  frame: 'line',
  mapShape: 'rect',
  routeColorMode: 'solid',
  routeColor: '#FFFFFF',
  palette: 'Clásico',
  lineWidth: 3.5,
  smoothing: 3,
  routeEffect: 'none',
  showMarkers: true,
  streets: 'off',
  streetColor: 'auto',
  streetOpacity: 0.35,
  streetWidth: 1,
  showPattern: false,
  pattern: 'topo',
  showElevation: true,
  elevationStyle: 'area',
  elevationScale: 1,
  showStats: true,
  statsScale: 1,
};

const tpl = (
  id: string,
  name: string,
  use: TemplateUse,
  description: string,
  style: Partial<TemplateStyle> & { background: string },
): Template => ({ id, name, use, description, style: { ...BASE, ...style } });

export const TEMPLATES: Template[] = [
  // --- Corredores: el póster de "mi carrera"
  tpl('night-map', 'Mapa Nocturno', 'carrera', 'El clásico: calles reales de noche y tu ruta en coral.', {
    font: 'cond', background: '#14171A', routeColor: '#FF5A47', lineWidth: 4, streets: 'osm', streetOpacity: 0.4,
  }),
  tpl('finisher', 'Finisher', 'carrera', 'Para celebrar la medalla: título enorme y datos grandes.', {
    font: 'display', background: '#0E0F12', routeColor: '#F5C542', lineWidth: 4.5, titleScale: 1.25,
    streets: 'osm', streetOpacity: 0.2, statsScale: 1.2, frame: 'none', routeEffect: 'outline',
  }),
  tpl('light-map', 'Mapa Claro', 'carrera', 'Calles sobre papel claro, ruta en rojo intenso.', {
    font: 'sans', background: '#F4F1EA', routeColor: '#E4002B', lineWidth: 4, streets: 'osm', streetOpacity: 0.45,
    elevationStyle: 'line',
  }),
  tpl('swiss', 'Suizo', 'carrera', 'Fondo rojo, tipografía rotunda y contraste máximo.', {
    font: 'sans', background: '#E4002B', routeColor: '#FFFFFF', textColor: '#FFFFFF', lineWidth: 4.5, titleScale: 1.3,
    streets: 'osm', streetOpacity: 0.22, streetColor: '#FFFFFF', frame: 'none', elevationStyle: 'line',
  }),

  // --- Decoración del hogar
  tpl('circle-city', 'Círculo Urbano', 'decoracion', 'Tu ciudad en un círculo, como un mapa de diseño.', {
    font: 'tech', background: '#F4F1EA', routeColor: '#E4002B', lineWidth: 3.5, mapShape: 'circle',
    streets: 'osm', streetOpacity: 0.55, textAlign: 'center', headerPosition: 'bottom', frame: 'none', margin: 1.15,
    showElevation: false, statsScale: 0.85,
  }),
  tpl('nordic', 'Nórdico', 'decoracion', 'Minimalismo cálido: mucho aire y tipografía elegante.', {
    font: 'elegant', uppercase: false, background: '#E9E4DA', routeColor: '#2B2B2B', lineWidth: 3, textAlign: 'center',
    titleScale: 0.9, margin: 1.5, frame: 'none', showElevation: false, statsScale: 0.85, showStats: true,
  }),
  tpl('editorial', 'Revista', 'decoracion', 'Portada de revista: título serif grande y doble marco.', {
    font: 'elegant', background: '#F4F1EA', routeColor: '#B4452E', lineWidth: 3.5, titleScale: 1.2, frame: 'double',
    streets: 'osm', streetOpacity: 0.18, elevationStyle: 'line',
  }),
  tpl('minimal-ink', 'Tinta Minimal', 'decoracion', 'Solo la línea de tu ruta. Para quien menos es más.', {
    format: 'A', font: 'sans', background: '#FFFFFF', routeColor: '#111111', lineWidth: 2.5, titleScale: 0.55,
    subtitleScale: 0.9, textAlign: 'center', headerPosition: 'bottom', frame: 'none', margin: 1.6,
    showElevation: false, showStats: false, showMarkers: false,
  }),
  tpl('retro', 'Retro', 'decoracion', 'Papel envejecido, curvas de nivel y aire vintage.', {
    font: 'cond', background: '#E6DEC8', routeColor: '#B4452E', textColor: '#3D3426', lineWidth: 4, textAlign: 'center',
    showPattern: true, pattern: 'topo', frame: 'double', streets: 'osm', streetOpacity: 0.2, streetColor: '#7A6A55',
  }),

  // --- Regalo
  tpl('gift-gold', 'Regalo Dorado', 'regalo', 'Azul noche y oro: un regalo para un día especial.', {
    font: 'serif', background: '#0F172A', routeColor: '#D4A537', textColor: '#E8D9A8', titleColor: '#D4A537',
    mapShape: 'circle', streets: 'osm', streetOpacity: 0.22, streetColor: '#D4A537', textAlign: 'center',
    headerPosition: 'bottom', frame: 'double', showElevation: false, showStats: false, routeEffect: 'glow', lineWidth: 3,
  }),

  // --- Redes sociales
  tpl('neon', 'Neón', 'redes', 'Brillo neón por ritmo: perfecto para compartir.', {
    font: 'display', background: '#05060A', routeColorMode: 'pace', palette: 'Neón', routeEffect: 'glow', lineWidth: 3.5,
    streets: 'osm', streetOpacity: 0.14, textAlign: 'center', titleScale: 1.15, frame: 'none',
  }),
  tpl('stories', 'Stories', 'redes', 'Formato vertical 9:16 con degradado atardecer.', {
    format: '9:16', font: 'display', background: '#1B1030', routeColorMode: 'pace', palette: 'Atardecer', routeEffect: 'glow',
    lineWidth: 5, textAlign: 'center', titleScale: 1.3, statsScale: 1.25, frame: 'none', margin: 0.8,
    streets: 'osm', streetOpacity: 0.16, showElevation: false,
  }),
  tpl('feed', 'Feed 4:5', 'redes', 'Tamaño ideal para el feed de Instagram, tono pastel.', {
    format: '4:5', font: 'tech', background: '#F6E3E0', routeColor: '#E94F37', textColor: '#3A2E2C', lineWidth: 4,
    mapShape: 'rounded', streets: 'osm', streetOpacity: 0.3, frame: 'none', elevationStyle: 'line', margin: 0.9,
  }),

  // --- Montaña y trail
  tpl('trail', 'Trail & Montaña', 'montana', 'Coloreado por altitud con un gran perfil de desnivel.', {
    font: 'cond', background: '#14241E', routeColorMode: 'ele', palette: 'Montaña', lineWidth: 4.5, showPattern: true,
    pattern: 'topo', elevationScale: 1.7, routeEffect: 'outline', frame: 'line',
  }),

  // --- Ciclismo
  tpl('cycling', 'Ciclismo Panorámico', 'ciclismo', 'Horizontal para rutas largas en bici.', {
    format: '3:2', font: 'cond', background: '#0F172A', routeColor: '#FF8A00', lineWidth: 4, streets: 'osm',
    streetOpacity: 0.25, frame: 'none', margin: 0.7, titleScale: 0.8, statsScale: 0.8, elevationScale: 0.85,
    elevationStyle: 'line', routeEffect: 'outline',
  }),

  // --- Imprenta / técnico
  tpl('blueprint', 'Blueprint', 'imprenta', 'Plano técnico con cuadrícula, listo para A3.', {
    format: 'A', font: 'tech', background: '#0B3A6B', routeColor: '#FFFFFF', lineWidth: 3, showPattern: true,
    pattern: 'grid', streets: 'osm', streetOpacity: 0.3, elevationStyle: 'line',
  }),
];

export const DEFAULT_TEMPLATE_ID = 'night-map';
export const getTemplate = (id: string) => TEMPLATES.find((t) => t.id === id);
