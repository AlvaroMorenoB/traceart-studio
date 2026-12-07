import { create } from 'zustand';
import type { TrackPoint } from '@/features/route/types';
import { useEditorStore } from '@/features/editor/store';
import { track } from '@/shared/lib/analytics';

/**
 * Importar actividades de Strava.
 *
 * Flujo OAuth: el navegador va a Strava, vuelve con ?code=…, la función
 * /api/strava/token lo cambia por un token (necesita la clave secreta) y desde ahí
 * el navegador habla directamente con la API de Strava. El token solo se guarda en
 * esta pestaña (sessionStorage) y caduca a las 6 horas; no se guarda en ningún servidor.
 */
const CLIENT_ID = import.meta.env.VITE_STRAVA_CLIENT_ID as string | undefined;
export const STRAVA_ENABLED = !!CLIENT_ID;

const API = 'https://www.strava.com/api/v3';
const TOKEN_KEY = 'karta:strava-token';
const STATE_KEY = 'karta:strava-state';
const PER_PAGE = 30;

interface Token {
  access_token: string;
  expires_at: number;
  athlete: { firstname: string } | null;
}

export interface StravaActivity {
  id: number;
  name: string;
  sport_type: string;
  start_date: string;
  distance: number;
  moving_time: number;
  map?: { summary_polyline?: string | null };
}

const ss = {
  get: (k: string) => {
    try {
      return sessionStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      sessionStorage.setItem(k, v);
    } catch {
      // sin almacenamiento: la conexión dura hasta recargar
    }
  },
  del: (k: string) => {
    try {
      sessionStorage.removeItem(k);
    } catch {
      // nada que hacer
    }
  },
};

let memoryToken: Token | null = null;
function validToken(): Token | null {
  if (!memoryToken) {
    try {
      memoryToken = JSON.parse(ss.get(TOKEN_KEY) ?? 'null');
    } catch {
      memoryToken = null;
    }
  }
  // Margen de un minuto antes de que caduque.
  if (memoryToken && memoryToken.expires_at * 1000 > Date.now() + 60_000) return memoryToken;
  return null;
}

const redirectUri = () => location.origin + location.pathname;

/** Va a Strava a pedir permiso. Al volver, handleStravaCallback termina la conexión. */
export function connectStrava() {
  if (!CLIENT_ID) return;
  const state = crypto.getRandomValues(new Uint32Array(4)).join('-');
  ss.set(STATE_KEY, state);
  track('strava-conectar');
  const url = new URL('https://www.strava.com/oauth/authorize');
  url.search = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: redirectUri(),
    response_type: 'code',
    approval_prompt: 'auto',
    // read_all: también las actividades privadas (muchos corredores las tienen así por privacidad).
    scope: 'activity:read_all',
    state,
  }).toString();
  location.assign(url.toString());
}

/** Si venimos de Strava (?code=…&state=…), cambia el código por un token y limpia el URL. */
export async function handleStravaCallback(): Promise<void> {
  const params = new URLSearchParams(location.search);
  const state = params.get('state');
  const code = params.get('code');
  const denied = params.get('error');
  if (!state || (!code && !denied)) return;
  const expected = ss.get(STATE_KEY);
  ss.del(STATE_KEY);
  history.replaceState(null, '', location.pathname + location.hash);
  if (state !== expected) return; // no lo pedimos nosotros: se ignora

  if (denied || !code) {
    useStrava.setState({ error: 'No se ha conectado con Strava: hace falta tu permiso para leer tus actividades.' });
    return;
  }
  if (!(params.get('scope') ?? '').includes('activity:read')) {
    useStrava.setState({ error: 'Para importar tus rutas, marca el permiso de ver tus actividades al conectar con Strava.' });
    return;
  }
  const res = await fetch('/api/strava/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  }).catch(() => null);
  const data = (await res?.json().catch(() => null)) as (Token & { error?: string }) | null;
  if (!res?.ok || !data?.access_token) {
    useStrava.setState({ error: data?.error ?? 'No se ha podido conectar con Strava. Inténtalo de nuevo.' });
    return;
  }
  memoryToken = { access_token: data.access_token, expires_at: data.expires_at, athlete: data.athlete };
  ss.set(TOKEN_KEY, JSON.stringify(memoryToken));
  track('strava-conectado');
  useStrava.setState({ connected: true, athlete: data.athlete?.firstname ?? null, error: '', justConnected: true });
}

async function api<T>(path: string): Promise<T> {
  const token = validToken();
  if (!token) {
    useStrava.getState().disconnect();
    throw Error('La conexión con Strava ha caducado. Vuelve a conectar.');
  }
  const res = await fetch(API + path, { headers: { Authorization: `Bearer ${token.access_token}` } }).catch(() => null);
  if (!res) throw Error('No se ha podido contactar con Strava. Revisa tu conexión.');
  if (res.status === 401) {
    useStrava.getState().disconnect();
    throw Error('La conexión con Strava ha caducado. Vuelve a conectar.');
  }
  if (res.status === 429) throw Error('Strava está recibiendo demasiadas peticiones. Prueba en unos minutos.');
  if (!res.ok) throw Error('Strava no ha respondido bien. Inténtalo de nuevo.');
  return res.json() as Promise<T>;
}

interface Streams {
  latlng?: { data: [number, number][] };
  altitude?: { data: number[] };
  time?: { data: number[] };
}

/** Recorrido completo de una actividad (no el resumen: los streams tienen todos los puntos GPS). */
async function fetchTrack(a: StravaActivity): Promise<TrackPoint[]> {
  const s = await api<Streams>(`/activities/${a.id}/streams?keys=latlng,altitude,time&key_by_type=true`);
  const latlng = s.latlng?.data ?? [];
  if (latlng.length < 2) throw Error('Esta actividad no tiene recorrido GPS.');
  const start = Date.parse(a.start_date);
  return latlng.map(([lat, lon], i) => ({
    lat,
    lon,
    ele: s.altitude?.data[i] ?? null,
    t: s.time && Number.isFinite(start) ? start + s.time.data[i] * 1000 : null,
  }));
}

interface StravaState {
  connected: boolean;
  /** Recién vuelto de Strava: se muestra la lista abierta. */
  justConnected: boolean;
  athlete: string | null;
  activities: StravaActivity[];
  page: number;
  hasMore: boolean;
  loadingList: boolean;
  loadingId: number | null;
  error: string;
  loadMore: () => Promise<void>;
  importActivity: (a: StravaActivity) => Promise<void>;
  disconnect: () => void;
}

const initial = validToken();

export const useStrava = create<StravaState>((set, get) => ({
  connected: !!initial,
  justConnected: false,
  athlete: initial?.athlete?.firstname ?? null,
  activities: [],
  page: 0,
  hasMore: true,
  loadingList: false,
  loadingId: null,
  error: '',

  loadMore: async () => {
    const { loadingList, hasMore, page } = get();
    if (loadingList || !hasMore) return;
    set({ loadingList: true, error: '' });
    try {
      const list = await api<StravaActivity[]>(`/athlete/activities?per_page=${PER_PAGE}&page=${page + 1}`);
      set((s) => ({
        // Solo las que tienen recorrido (no cinta, rodillo, gimnasio…).
        activities: [...s.activities, ...list.filter((a) => a.map?.summary_polyline)],
        page: page + 1,
        hasMore: list.length === PER_PAGE,
      }));
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e) });
    } finally {
      set({ loadingList: false });
    }
  },

  importActivity: async (a) => {
    if (get().loadingId) return;
    set({ loadingId: a.id, error: '' });
    try {
      const points = await fetchTrack(a);
      useEditorStore.getState().loadTrack(points, `Strava · ${a.name}`, a.name);
      track('strava-importada', { tipo: a.sport_type });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e) });
    } finally {
      set({ loadingId: null });
    }
  },

  disconnect: () => {
    memoryToken = null;
    ss.del(TOKEN_KEY);
    set({ connected: false, justConnected: false, athlete: null, activities: [], page: 0, hasMore: true, loadingId: null });
  },
}));
