import { FRAMING_KEYS, type PosterSettings } from '@/features/poster/types';

/**
 * Parte del diseño que fija una plantilla. No incluye los textos, las métricas
 * elegidas, la marca ni el encuadre del recorrido (tamaño, posición y rotación),
 * que dependen de cada ruta y de cada usuario.
 */
type NotInTemplate =
  | 'title' | 'subtitle' | 'date' | 'coords' | 'athleteName' | 'bibNumber'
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
  titleTracking: 0,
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
  background2: '',
  streets: 'off',
  streetColor: 'auto',
  streetOpacity: 0.35,
  streetWidth: 1,
  showPattern: false,
  pattern: 'topo',
  showElevation: true,
  elevationStyle: 'area',
  elevationScale: 1,
  elevationLabel: false,
  showStats: true,
  statsStyle: 'bar',
  statsScale: 1,
};

const tpl = (
  id: string,
  name: string,
  use: TemplateUse,
  description: string,
  style: Partial<TemplateStyle> & { background: string },
): Template => ({ id, name, use, description, style: { ...BASE, ...style } });

/**
 * Catálogo curado: pocas plantillas, cada una pensada para un uso y bonita por sí misma.
 * Orden de presentación: Mapa Nocturno siempre primero y Mapa Clásico segundo; el resto,
 * por lo que más puede gustar, alternando estilos (oscuras y claras, pósters e historias).
 */
export const TEMPLATES: Template[] = [
  tpl('night-map', 'Mapa Nocturno', 'carrera', 'El clásico: calles reales de noche y tu ruta en coral.', {
    font: 'cond', background: '#14171A', routeColor: '#FF5A47', lineWidth: 4, streets: 'osm', streetOpacity: 0.4,
  }),
  tpl('classic-map', 'Mapa Clásico', 'carrera', 'Papel crema, calles finas y tu ruta en rojo: sobrio y atemporal.', {
    font: 'sans', background: '#F3F0E8', textColor: '#1A1A1A', routeColor: '#D0103A', lineWidth: 2.8, smoothing: 3,
    streets: 'osm', streetOpacity: 0.38, streetWidth: 0.9, showElevation: false, frame: 'line', margin: 1,
  }),
  tpl('blueprint', 'Blueprint', 'carrera', 'Azul oscuro y letras blancas, con cuadrícula de plano técnico.', {
    font: 'tech', background: '#0B3A6B', textColor: '#FFFFFF', routeColor: '#FFFFFF', lineWidth: 3, showPattern: true,
    pattern: 'grid', streets: 'osm', streetOpacity: 0.3, elevationStyle: 'line',
  }),
  tpl('gallery', 'Galería', 'decoracion', 'Lámina de galería: papel cálido, mucho aire y letras espaciadas.', {
    format: 'A', font: 'light', background: '#F3EFE7', textColor: '#1D1D1F', routeColor: '#1D1D1F', lineWidth: 3.2,
    smoothing: 14, showMarkers: false, textAlign: 'center', headerPosition: 'bottom', titleScale: 0.8,
    titleTracking: 0.55, frame: 'none', margin: 1.4, showElevation: false, statsStyle: 'inline',
  }),
  tpl('story-sunset', 'Story Atardecer', 'redes', 'Para tu historia: degradado violeta y ruta encendida por ritmo.', {
    format: '9:16', font: 'display', background: '#3A1F52', background2: '#0C0812', textColor: '#F6EEF8',
    routeColorMode: 'pace', palette: 'Atardecer', routeEffect: 'glow', lineWidth: 4.5, smoothing: 4,
    streets: 'osm', streetOpacity: 0.12, textAlign: 'center', titleScale: 1.25, titleTracking: 0.12,
    frame: 'none', margin: 0.85, showElevation: false, statsScale: 1.15,
  }),
  tpl('circle-city', 'Círculo Urbano', 'decoracion', 'Tu ciudad en un círculo, como un mapa de diseño.', {
    font: 'tech', background: '#F4F1EA', textColor: '#1F1F1F', routeColor: '#E4002B', lineWidth: 3.5, smoothing: 6, mapShape: 'circle',
    streets: 'osm', streetOpacity: 0.5, textAlign: 'center', headerPosition: 'bottom', titleTracking: 0.15,
    frame: 'none', margin: 1.15, showElevation: false, statsStyle: 'inline',
  }),
  tpl('finisher', 'Finisher', 'carrera', 'Para celebrar la medalla: título enorme y datos grandes.', {
    font: 'display', background: '#0E0F12', routeColor: '#F5C542', lineWidth: 4.5, titleScale: 1.25, titleTracking: 0.08,
    streets: 'osm', streetOpacity: 0.2, statsScale: 1.2, frame: 'none', routeEffect: 'outline',
  }),
  tpl('forest', 'Bosque', 'decoracion', 'Verde profundo y crema: elegante en cualquier pared.', {
    font: 'elegant', background: '#1E2A24', textColor: '#E9DFC9', routeColor: '#E9DFC9', lineWidth: 3.5, smoothing: 12,
    streets: 'osm', streetOpacity: 0.16, streetColor: '#E9DFC9', mapShape: 'rounded', textAlign: 'center',
    headerPosition: 'bottom', titleTracking: 0.12, frame: 'none', margin: 1.2, showElevation: false,
    statsStyle: 'inline', showMarkers: false,
  }),
  tpl('editorial', 'Revista', 'decoracion', 'Portada de revista: título serif grande y doble marco.', {
    font: 'elegant', background: '#F4F1EA', textColor: '#1F1F1F', routeColor: '#B4452E', lineWidth: 3.5, titleScale: 1.2,
    frame: 'double', streets: 'osm', streetOpacity: 0.18, elevationStyle: 'line',
  }),
  tpl('light-map', 'Mapa Claro', 'carrera', 'Calles sobre papel claro, ruta en rojo intenso.', {
    font: 'sans', background: '#F4F1EA', textColor: '#1F1F1F', routeColor: '#E4002B', lineWidth: 4, streets: 'osm',
    streetOpacity: 0.45, elevationStyle: 'line',
  }),
  tpl('neon', 'Neón', 'redes', 'Brillo neón por ritmo: perfecto para compartir.', {
    font: 'display', background: '#0B0D18', background2: '#020204', routeColorMode: 'pace', palette: 'Neón',
    routeEffect: 'glow', lineWidth: 3.5, streets: 'osm', streetOpacity: 0.12, textAlign: 'center', titleScale: 1.15,
    titleTracking: 0.1, frame: 'none',
  }),
  tpl('nordic', 'Nórdico', 'decoracion', 'Arena y terracota, minimalismo cálido para el salón.', {
    font: 'elegant', background: '#ECE6DC', textColor: '#2A2723', routeColor: '#C0583F', lineWidth: 3.5, smoothing: 12,
    showMarkers: false, textAlign: 'center', titleScale: 0.85, titleTracking: 0.1, margin: 1.4, frame: 'none',
    elevationStyle: 'line', elevationScale: 0.7, statsStyle: 'inline',
  }),
  tpl('gift-gold', 'Regalo Dorado', 'regalo', 'Azul noche y oro: un regalo para un día especial.', {
    font: 'serif', background: '#0F172A', background2: '#0A0F1C', routeColor: '#D4A537', textColor: '#E8D9A8',
    titleColor: '#D4A537', titleTracking: 0.2, mapShape: 'circle', streets: 'osm', streetOpacity: 0.2,
    streetColor: '#D4A537', textAlign: 'center', headerPosition: 'bottom', frame: 'double', showElevation: false,
    statsStyle: 'inline', routeEffect: 'glow', lineWidth: 3, smoothing: 8,
  }),
  tpl('personal-best', 'Marca Personal', 'carrera', 'Tu tiempo y tu ritmo como protagonistas; el recorrido, de fondo.', {
    font: 'display', background: '#15161A', background2: '#060607', textColor: '#F3F1EB', titleColor: '#FF5A47',
    routeColor: '#F3F1EB', lineWidth: 3, smoothing: 4, showMarkers: false, streets: 'osm', streetOpacity: 0.1,
    textAlign: 'center', titleTracking: 0.1, frame: 'none', showElevation: false, statsScale: 2.3, margin: 1.05,
  }),
  tpl('atlas', 'Atlas', 'decoracion', 'Mapa de atlas antiguo: papel envejecido y tinta granate.', {
    font: 'elegant', background: '#E8DFCC', textColor: '#3B3226', routeColor: '#9E2B25', lineWidth: 3.5, smoothing: 8,
    streets: 'osm', streetOpacity: 0.22, streetColor: '#6B5B45', textAlign: 'center', titleTracking: 0.2,
    frame: 'double', showElevation: false, statsStyle: 'inline',
  }),
  tpl('trail', 'Trail & Montaña', 'montana', 'Coloreado por altitud con un gran perfil de desnivel.', {
    font: 'cond', background: '#14241E', routeColorMode: 'ele', palette: 'Montaña', lineWidth: 4.5, showPattern: true,
    pattern: 'topo', elevationScale: 1.7, elevationLabel: true, routeEffect: 'outline', frame: 'line',
  }),
  tpl('feed', 'Feed 4:5', 'redes', 'Tamaño ideal para el feed de Instagram, tono rosa empolvado.', {
    format: '4:5', font: 'tech', background: '#F4E3DD', textColor: '#3A2E2C', routeColor: '#D94F3D', lineWidth: 4,
    smoothing: 4, mapShape: 'rounded', streets: 'osm', streetOpacity: 0.28, streetColor: '#8A6F68', frame: 'none',
    titleTracking: 0.05, elevationStyle: 'line', statsStyle: 'inline', margin: 0.95,
  }),
  tpl('story-night', 'Story Noche', 'redes', 'Historia minimalista: tu ruta brillando sobre negro.', {
    format: '9:16', font: 'light', background: '#1C1D21', background2: '#060607', textColor: '#F3F1EB',
    routeColor: '#F3F1EB', routeEffect: 'glow', lineWidth: 3.2, smoothing: 12, showMarkers: false, textAlign: 'center',
    headerPosition: 'bottom', titleScale: 1.15, titleTracking: 0.3, subtitleScale: 1.35, frame: 'none', margin: 1,
    showElevation: false, statsStyle: 'inline', statsScale: 1.3, footerScale: 1.2,
  }),
  tpl('cycling', 'Ciclismo Panorámico', 'ciclismo', 'Horizontal para rutas largas en bici.', {
    format: '3:2', font: 'cond', background: '#0F172A', routeColor: '#FF8A00', lineWidth: 4, streets: 'osm',
    streetOpacity: 0.25, frame: 'none', margin: 0.7, titleScale: 0.8, statsScale: 0.8, elevationScale: 0.85,
    elevationStyle: 'line', routeEffect: 'outline',
  }),
];

export const DEFAULT_TEMPLATE_ID = 'night-map';
export const getTemplate = (id: string) => TEMPLATES.find((t) => t.id === id);
