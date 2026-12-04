import { formatCoords } from '@/shared/lib/format';
import type { PresetRoute } from '@/features/route/defaultRoute';
import type { PosterSettings } from './types';

/** Diseño inicial del editor ("Mapa Nocturno" con la ruta predeterminada). */
export function createInitialSettings(preset: PresetRoute): PosterSettings {
  return {
    title: preset.title,
    subtitle: preset.subtitle,
    date: preset.date,
    coords: formatCoords(preset.points[0]),
    font: 'cond',
    format: '3:4',
    rotation: 0,
    zoom: 1,
    background: '#14171A',
    routeColorMode: 'solid',
    routeColor: '#FF5A47',
    palette: 'Clásico',
    lineWidth: 4,
    smoothing: 3,
    textColor: 'auto',
    streets: 'osm',
    streetColor: 'auto',
    streetOpacity: 0.4,
    showPattern: false,
    pattern: 'topo',
    showElevation: true,
    showMarkers: true,
    showStats: true,
    statDistance: true,
    statTime: true,
    statPace: true,
    statElevation: true,
    showBranding: true,
  };
}
