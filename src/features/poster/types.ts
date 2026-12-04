import type { FontKey } from './catalog/fonts';
import type { FormatKey } from './catalog/formats';
import type { PaletteKey } from './catalog/colors';

export type RouteColorMode = 'solid' | 'pace' | 'ele';
export type StreetsMode = 'off' | 'osm' | 'gen';
export type BackgroundPattern = 'topo' | 'grid';
export type TextAlign = 'left' | 'center' | 'right';
export type HeaderPosition = 'top' | 'bottom';
export type MapShape = 'rect' | 'rounded' | 'circle';
export type FrameStyle = 'none' | 'line' | 'double';
export type RouteEffect = 'none' | 'glow' | 'outline';
export type ElevationStyle = 'area' | 'line';
export type StatsStyle = 'bar' | 'inline';
/** Color hex o 'auto' (se calcula a partir del fondo). */
export type AutoColor = string | 'auto';

/**
 * Todo lo que define el diseño de un póster.
 * Es serializable (JSON) para poder guardarlo, compartirlo o enviarlo a imprenta.
 */
export interface PosterSettings {
  // --- Contenido
  title: string;
  subtitle: string;
  date: string;
  coords: string;
  /** Nombre del corredor (opcional). */
  athleteName: string;
  /** Dorsal con el que corrió (opcional). */
  bibNumber: string;
  /** Muestra los textos en mayúsculas (se guardan tal y como se escriben). */
  uppercase: boolean;

  // --- Tipografía y textos
  font: FontKey;
  /** Escala del título (1 = tamaño por defecto). Siempre se limita para que quepa. */
  titleScale: number;
  subtitleScale: number;
  /** Escala de la fecha, coordenadas y firma del pie. */
  footerScale: number;
  textAlign: TextAlign;
  /** Título y subtítulo encima o debajo del mapa. */
  headerPosition: HeaderPosition;
  textColor: AutoColor;
  /** Color propio del título ('auto' = el color de texto). */
  titleColor: AutoColor;
  /** Espaciado extra entre letras del título (0 = normal, 1 = muy espaciado). */
  titleTracking: number;

  // --- Formato y composición
  format: FormatKey;
  /** Escala de los márgenes (1 = normal). */
  margin: number;
  frame: FrameStyle;
  mapShape: MapShape;

  // --- Recorrido
  /** Tamaño del recorrido dentro del mapa (1 = encaja justo). */
  zoom: number;
  /** Desplazamiento del recorrido (fracción del área del mapa, −0.5…0.5). */
  offsetX: number;
  offsetY: number;
  rotation: number;
  routeColorMode: RouteColorMode;
  routeColor: string;
  palette: PaletteKey;
  lineWidth: number;
  smoothing: number;
  routeEffect: RouteEffect;
  showMarkers: boolean;

  // --- Fondo y calles
  background: string;
  /** Segundo color de fondo para un degradado vertical ('' = color liso). */
  background2: string;
  streets: StreetsMode;
  streetColor: AutoColor;
  streetOpacity: number;
  /** Escala del grosor de las calles. */
  streetWidth: number;
  showPattern: boolean;
  pattern: BackgroundPattern;

  // --- Datos de la carrera
  showElevation: boolean;
  elevationStyle: ElevationStyle;
  /** Escala de la altura del perfil de elevación. */
  elevationScale: number;
  /** Etiqueta "ELEVACIÓN · MÍN … · MÁX …" sobre el perfil. */
  elevationLabel: boolean;
  showStats: boolean;
  /** Barra grande con columnas o una sola línea discreta. */
  statsStyle: StatsStyle;
  statsScale: number;
  statDistance: boolean;
  statTime: boolean;
  statPace: boolean;
  statElevation: boolean;

  // --- Marca
  /** Firma "Hecho con Karta" en el pie (en el futuro, quitarla podría ser una opción de pago). */
  showBranding: boolean;
}

export type StatKey = 'statDistance' | 'statTime' | 'statPace' | 'statElevation';

/** Ajustes de encuadre del recorrido (dependen de cada ruta, no del estilo). */
export const FRAMING_KEYS = ['zoom', 'offsetX', 'offsetY', 'rotation'] as const satisfies readonly (keyof PosterSettings)[];
