import { formatCoords } from '@/shared/lib/format';
import type { PresetRoute } from '@/features/route/defaultRoute';
import { DEFAULT_TEMPLATE_ID, getTemplate } from '@/features/templates/catalog';
import type { PosterSettings } from './types';

/** Encuadre neutro del recorrido. */
export const DEFAULT_FRAMING = { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 } as const;

/** Diseño inicial del editor: la plantilla por defecto con los textos de la ruta predeterminada. */
export function createInitialSettings(preset: PresetRoute): PosterSettings {
  return {
    ...getTemplate(DEFAULT_TEMPLATE_ID)!.style,
    ...DEFAULT_FRAMING,
    title: preset.title,
    subtitle: preset.subtitle,
    date: preset.date,
    coords: formatCoords(preset.points[0]),
    athleteName: '',
    bibNumber: '',
    statDistance: true,
    statTime: true,
    statPace: true,
    statElevation: true,
    showBranding: true,
  };
}
