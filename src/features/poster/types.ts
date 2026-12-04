import type { FontKey } from './catalog/fonts';
import type { FormatKey } from './catalog/formats';
import type { PaletteKey } from './catalog/colors';

export type RouteColorMode = 'solid' | 'pace' | 'ele';
export type StreetsMode = 'off' | 'osm' | 'gen';
export type BackgroundPattern = 'topo' | 'grid';
/** Color hex o 'auto' (se calcula a partir del fondo). */
export type AutoColor = string | 'auto';

/**
 * Todo lo que define el diseño de un póster.
 * Es serializable (JSON) para poder guardarlo, compartirlo o enviarlo a imprenta.
 */
export interface PosterSettings {
  // Textos
  title: string;
  subtitle: string;
  date: string;
  coords: string;
  // Tipografía, formato y encuadre
  font: FontKey;
  format: FormatKey;
  rotation: number;
  zoom: number;
  // Estilo
  background: string;
  routeColorMode: RouteColorMode;
  routeColor: string;
  palette: PaletteKey;
  lineWidth: number;
  smoothing: number;
  textColor: AutoColor;
  // Mapa y fondo
  streets: StreetsMode;
  streetColor: AutoColor;
  streetOpacity: number;
  showPattern: boolean;
  pattern: BackgroundPattern;
  // Elementos
  showElevation: boolean;
  showMarkers: boolean;
  showStats: boolean;
  statDistance: boolean;
  statTime: boolean;
  statPace: boolean;
  statElevation: boolean;
  // Marca
  /** Firma "Hecho con Karta" en el pie (en el futuro, quitarla podría ser una opción de pago). */
  showBranding: boolean;
}

export type StatKey = 'statDistance' | 'statTime' | 'statPace' | 'statElevation';
