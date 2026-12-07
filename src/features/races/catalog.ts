import { decodeDeltaRoute, getDefaultRoutePoints } from '@/features/route/defaultRoute';
import type { TrackPoint } from '@/features/route/types';

/**
 * Carreras precargadas: el corredor elige la suya, escribe su tiempo y listo.
 *
 * Los recorridos salen de los mapas oficiales que publica cada organización
 * (`npm run build:races`, ver scripts/build-race-routes.mjs) y sus calles se
 * precargan con `npm run build:streets`. Solo se usan el nombre de la carrera y
 * su recorrido; nunca logotipos ni marcas de la organización.
 */
export interface Race {
  id: string;
  /** Nombre en el selector. */
  name: string;
  city: string;
  /** Distancia oficial en km (para distancia y ritmo del póster). */
  km: number;
  /** Distancia tal y como se muestra en el póster ("42.195"). */
  kmLabel: string;
  /**
   * Desnivel positivo (m), estimado por `npm run build:races` con el modelo del terreno
   * (redondeado a decenas). Si la organización publica una cifra oficial, ponla aquí.
   */
  elevationGain: number;
  /** Distancia corta para el selector ("42K"). */
  badge: string;
  /** Textos por defecto del póster. */
  title: string;
  subtitle: string;
  /** Fecha de la última edición, editable en Textos. */
  date: string;
  /** Tiempo de ejemplo (s) hasta que el corredor escribe el suyo. */
  exampleTime: number;
  /** Recorrido: archivo estático en public/data/routes, o incluido en el bundle. */
  routeUrl: string | null;
  streetsUrl: string;
}

const base = import.meta.env.BASE_URL;
const data = (dir: string, id: string) => `${base}data/${dir}/${id}.json`;

const race = (r: Omit<Race, 'routeUrl' | 'streetsUrl'> & { bundled?: boolean; streetsId?: string }): Race => ({
  ...r,
  routeUrl: r.bundled ? null : data('routes', r.id),
  streetsUrl: data('streets', r.streetsId ?? r.id),
});

/** Ordenadas por número de corredores. */
export const RACES: Race[] = [
  race({
    id: 'valencia-marathon',
    name: 'Maratón Valencia',
    city: 'Valencia',
    km: 42.195,
    kmLabel: '42.195',
    badge: '42K',
    title: 'MARATÓN VALENCIA',
    subtitle: 'VALENCIA • SPAIN',
    date: '06 DIC 2026',
    exampleTime: 3 * 3600 + 45 * 60,
    elevationGain: 110,
  }),
  race({
    id: 'valencia-half',
    name: 'Medio Maratón Valencia',
    city: 'Valencia',
    km: 21.0975,
    kmLabel: '21.097',
    badge: '21K',
    title: 'MEDIO MARATÓN VALENCIA',
    subtitle: 'VALENCIA • SPAIN',
    date: '25 OCT 2026',
    exampleTime: 1 * 3600 + 45 * 60,
    elevationGain: 60,
  }),
  race({
    id: 'behobia',
    name: 'Behobia – San Sebastián',
    city: 'Irun → Donostia',
    km: 20,
    kmLabel: '20',
    badge: '20K',
    title: 'BEHOBIA – SAN SEBASTIÁN',
    subtitle: 'IRUN • DONOSTIA',
    date: '08 NOV 2026',
    exampleTime: 1 * 3600 + 40 * 60,
    elevationGain: 200,
  }),
  race({
    id: 'san-silvestre-vallecana',
    name: 'San Silvestre Vallecana',
    city: 'Madrid',
    km: 10,
    kmLabel: '10',
    badge: '10K',
    title: 'SAN SILVESTRE VALLECANA',
    subtitle: 'MADRID • SPAIN',
    date: '31 DIC 2025',
    exampleTime: 50 * 60,
    elevationGain: 50,
  }),
  race({
    id: 'madrid-half',
    streetsId: 'madrid-half-2026',
    bundled: true,
    name: 'Medio Maratón de Madrid',
    city: 'Madrid',
    km: 21.0975,
    kmLabel: '21.097',
    badge: '21K',
    title: 'MEDIO MARATÓN DE MADRID',
    subtitle: 'MADRID • SPAIN',
    date: '22 MAR 2026',
    exampleTime: 1 * 3600 + 54 * 60 + 42,
    elevationGain: 140,
  }),
];

export const DEFAULT_RACE = RACES.find((r) => r.id === 'madrid-half')!;

export const getRace = (id: string) => RACES.find((r) => r.id === id);

/** Recorrido de una carrera (descarga su archivo la primera vez). */
const cache = new Map<string, Promise<TrackPoint[]>>();
export function loadRacePoints(race: Race): Promise<TrackPoint[]> {
  if (!race.routeUrl) return Promise.resolve(getDefaultRoutePoints());
  let p = cache.get(race.id);
  if (!p) {
    p = fetch(race.routeUrl)
      .then((res) => {
        if (!res.ok) throw Error();
        return res.json() as Promise<number[][]>;
      })
      .then(decodeDeltaRoute)
      .catch(() => {
        cache.delete(race.id);
        throw Error('No se ha podido cargar el recorrido. Revisa tu conexión e inténtalo de nuevo.');
      });
    cache.set(race.id, p);
  }
  return p;
}
