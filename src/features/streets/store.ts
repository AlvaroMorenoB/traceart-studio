import { create } from 'zustand';
import type { Route, TrackPoint } from '@/features/route/types';
import { fetchOsmStreets } from './overpass';
import { fetchPresetStreets } from './preset';
import type { StreetWay } from './types';

interface StreetsState {
  ways: StreetWay[] | null;
  /** Clave de la ruta a la que pertenecen `ways`. */
  waysKey: string;
  /** Clave de la ruta que se está descargando (o se descargó por última vez). */
  requestKey: string;
  loading: boolean;
  /** Momento (ms) en que empezó la descarga en curso. */
  loadingSince: number | null;
  error: string;
  /** Carga las calles de la ruta: del archivo precargado si existe, si no de OpenStreetMap. */
  load: (route: Route, force?: boolean) => Promise<void>;
  reset: () => void;
}

const routeKey = (p: TrackPoint[]) => `${p[0].lat.toFixed(3)},${p[0].lon.toFixed(3)},${p.length}`;

/** Calles reales de OpenStreetMap para la ruta actual. */
export const useStreetsStore = create<StreetsState>((set, get) => ({
  ways: null,
  waysKey: '',
  requestKey: '',
  loading: false,
  loadingSince: null,
  error: '',

  async load(route, force = false) {
    const key = routeKey(route.points);
    const s = get();
    if (!force && ((s.ways && s.waysKey === key) || (s.loading && s.requestKey === key))) return;

    set({ loading: true, loadingSince: Date.now(), error: '', requestKey: key });
    try {
      let ways: StreetWay[] | null = null;
      if (route.presetStreetsUrl) {
        // Si el archivo precargado falla por lo que sea, seguimos con OpenStreetMap.
        ways = await fetchPresetStreets(route.presetStreetsUrl).catch(() => null);
      }
      ways ??= await fetchOsmStreets(route.points);
      // Si mientras tanto se pidió otra ruta, descartamos este resultado.
      if (get().requestKey === key) set({ ways, waysKey: key });
    } catch {
      if (get().requestKey === key)
        set({ error: 'No se pudieron cargar las calles de OpenStreetMap. Pulsa reintentar o revisa tu conexión.' });
    } finally {
      if (get().requestKey === key) set({ loading: false, loadingSince: null });
    }
  },

  reset: () => set({ ways: null, waysKey: '', requestKey: '', loading: false, loadingSince: null, error: '' }),
}));
