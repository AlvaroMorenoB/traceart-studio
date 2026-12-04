import { create } from 'zustand';
import type { Route, TrackPoint } from '@/features/route/types';
import { fetchOsmStreets } from './overpass';
import { fetchPresetStreets } from './preset';
import type { StreetWay } from './types';

/**
 * Esperas antes de cada intento contra OpenStreetMap (ms).
 * Los servidores públicos de Overpass suelen fallar la primera vez que se les pide
 * una zona nueva (tardan demasiado y cortan con 504), pero esa consulta les deja la
 * zona en caché y el siguiente intento suele salir bien. Por eso reintentamos solos
 * antes de mostrar un error.
 */
const RETRY_DELAYS_MS = [0, 1500, 4000, 8000];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length;

interface StreetsState {
  ways: StreetWay[] | null;
  /** Clave de la ruta a la que pertenecen `ways`. */
  waysKey: string;
  /** Clave de la ruta que se está descargando (o se descargó por última vez). */
  requestKey: string;
  loading: boolean;
  /** Momento (ms) en que empezó la descarga en curso. */
  loadingSince: number | null;
  /** Intento actual (1..MAX_ATTEMPTS) mientras se carga. */
  attempt: number;
  error: string;
  /** Carga las calles de la ruta: del archivo precargado si existe, si no de OpenStreetMap. */
  load: (route: Route, force?: boolean) => Promise<void>;
  reset: () => void;
}

const routeKey = (p: TrackPoint[]) => `${p[0].lat.toFixed(3)},${p[0].lon.toFixed(3)},${p.length}`;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Identificador de la carga en curso: solo la más reciente puede tocar el estado. */
let currentRequest = 0;

/** Calles reales de OpenStreetMap para la ruta actual. */
export const useStreetsStore = create<StreetsState>((set, get) => ({
  ways: null,
  waysKey: '',
  requestKey: '',
  loading: false,
  loadingSince: null,
  attempt: 0,
  error: '',

  async load(route, force = false) {
    const key = routeKey(route.points);
    const s = get();
    if (!force && ((s.ways && s.waysKey === key) || (s.loading && s.requestKey === key))) return;

    const id = ++currentRequest;
    const isCurrent = () => id === currentRequest;
    set({ loading: true, loadingSince: Date.now(), attempt: 1, error: '', requestKey: key });

    try {
      let ways: StreetWay[] | null = null;
      if (route.presetStreetsUrl) {
        // Si el archivo precargado falla por lo que sea, seguimos con OpenStreetMap.
        ways = await fetchPresetStreets(route.presetStreetsUrl).catch(() => null);
      }
      for (let i = 0; !ways && i < MAX_ATTEMPTS; i++) {
        if (RETRY_DELAYS_MS[i]) await sleep(RETRY_DELAYS_MS[i]);
        if (!isCurrent()) return; // se pidió otra ruta o un reintento manual
        set({ attempt: i + 1 });
        try {
          ways = await fetchOsmStreets(route.points);
        } catch (err) {
          if (i === MAX_ATTEMPTS - 1) throw err;
        }
      }
      if (isCurrent()) set({ ways, waysKey: key });
    } catch {
      if (isCurrent())
        set({ error: 'Los servidores de mapas de OpenStreetMap están saturados ahora mismo. Prueba de nuevo en unos segundos.' });
    } finally {
      if (isCurrent()) set({ loading: false, loadingSince: null, attempt: 0 });
    }
  },

  reset: () => {
    currentRequest++; // invalida cualquier carga en curso
    set({ ways: null, waysKey: '', requestKey: '', loading: false, loadingSince: null, attempt: 0, error: '' });
  },
}));
