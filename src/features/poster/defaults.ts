import { formatCoords } from '@/shared/lib/format';
import { routeCenter } from '@/features/route/privacy';
import type { LatLon } from '@/features/route/types';
import { DEFAULT_TEMPLATE_ID, getTemplate } from '@/features/templates/catalog';
import type { PosterSettings } from './types';

/** Encuadre neutro del recorrido. */
export const DEFAULT_FRAMING = { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 } as const;

/** Diseño inicial del editor: la plantilla por defecto con los textos de la ruta predeterminada. */
export function createInitialSettings(preset: { title: string; subtitle: string; date: string; points: LatLon[] }): PosterSettings {
  return {
    ...getTemplate(DEFAULT_TEMPLATE_ID)!.style,
    ...DEFAULT_FRAMING,
    title: preset.title,
    subtitle: preset.subtitle,
    date: preset.date,
    coords: formatCoords(routeCenter(preset.points)),
    athleteName: '',
    bibNumber: '',
    statDistance: true,
    statTime: true,
    statPace: true,
    statElevation: true,
    showBranding: true,
  };
}
