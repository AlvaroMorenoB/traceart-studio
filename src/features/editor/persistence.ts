import { create } from 'zustand';
import { track } from '@/shared/lib/analytics';
import { resolveSnapshot, snapshotOf, type DesignSnapshot } from './snapshot';
import { ROUTE_TEXT_KEYS, useEditorStore } from './store';

/**
 * Guardado automático del diseño en el navegador (localStorage) y apertura de
 * diseños compartidos por enlace (#d=…).
 *
 * Todo va envuelto en try/catch: en modo privado, con el almacenamiento lleno o
 * bloqueado, la app funciona igual, solo que sin recordar el diseño.
 */
const KEY = 'karta:diseno:v1';
/** Copia del diseño propio cuando se abre uno compartido, para poder recuperarlo. */
const BACKUP_KEY = 'karta:diseno-anterior:v1';
const SAVE_DELAY_MS = 400;

const read = (key: string): unknown => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};
const remove = (key: string) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // nada que hacer
  }
};

// --- Enlaces para compartir ---------------------------------------------------------------

const toBase64Url = (text: string) => {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromBase64Url = (s: string) => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

/**
 * Enlace con el diseño actual. Con una carrera precargada lleva el diseño completo;
 * con una ruta propia solo el estilo: nunca se publica el GPX de nadie (podría revelar dónde vive).
 */
export function buildShareLink(): { url: string; withRoute: boolean } {
  const s = useEditorStore.getState();
  const snap = snapshotOf(s, { withTrack: false });
  const withRoute = snap.route != null;
  if (!withRoute) {
    for (const k of ROUTE_TEXT_KEYS) delete snap.settings[k];
  }
  const url = new URL(location.href);
  url.search = '';
  url.hash = `d=${toBase64Url(JSON.stringify(snap))}`;
  return { url: url.toString(), withRoute };
}

function readSharedFromUrl(): unknown {
  const m = location.hash.match(/^#d=([A-Za-z0-9_-]+)/);
  if (!m) return null;
  // Se quita del URL: si el usuario recarga, sigue con su diseño (ya guardado) y no vuelve al compartido.
  history.replaceState(null, '', location.pathname + location.search);
  try {
    return JSON.parse(fromBase64Url(m[1]));
  } catch {
    return null;
  }
}

// --- Aviso de diseño compartido ----------------------------------------------------------

interface SharedState {
  /** Se abrió un diseño compartido y el propio quedó guardado como copia. */
  hasBackup: boolean;
  dismiss: () => void;
  restoreBackup: () => Promise<void>;
}

export const useSharedDesign = create<SharedState>((set) => ({
  hasBackup: false,
  dismiss: () => {
    remove(BACKUP_KEY);
    set({ hasBackup: false });
  },
  restoreBackup: async () => {
    const design = await resolveSnapshot(read(BACKUP_KEY)).catch(() => null);
    if (design) useEditorStore.getState().restoreDesign(design);
    remove(BACKUP_KEY);
    set({ hasBackup: false });
  },
}));

// --- Arranque y guardado ------------------------------------------------------------------

/**
 * Antes de pintar la app: abre el diseño del enlace (si lo hay) o el último guardado.
 * Nunca falla: ante cualquier problema, la app arranca con el diseño por defecto.
 */
export async function restoreOnStartup(): Promise<void> {
  const saved = read(KEY);
  const shared = readSharedFromUrl();
  const source = shared ?? saved;
  if (!source) return;
  const design = await resolveSnapshot(source).catch(() => null);
  if (!design) return;
  useEditorStore.getState().restoreDesign(design);
  if (shared) {
    track('enlace-abierto', { ruta: design.route?.kind === 'race' ? design.route.raceId : 'solo-estilo' });
    if (saved) {
      write(BACKUP_KEY, saved);
      useSharedDesign.setState({ hasBackup: true });
    }
  }
}

let saveTimer: ReturnType<typeof setTimeout> | undefined;
let started = false;

/** Guarda el diseño cada vez que cambia (agrupando los cambios seguidos). */
export function startAutosave() {
  if (started) return;
  started = true;
  const save = () => {
    const s = useEditorStore.getState();
    if (s.loadingRaceId) return; // se guardará al terminar de cargar
    const snap: DesignSnapshot = snapshotOf(s);
    // Una ruta enorme puede no caber: entonces se guarda al menos el estilo.
    if (!write(KEY, snap)) write(KEY, { ...snap, route: null });
  };
  useEditorStore.subscribe((s, prev) => {
    if (
      s.settings === prev.settings &&
      s.route === prev.route &&
      s.activeTemplateId === prev.activeTemplateId &&
      s.finishTime === prev.finishTime &&
      s.privacyTrim === prev.privacyTrim &&
      s.loadingRaceId === prev.loadingRaceId
    )
      return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, SAVE_DELAY_MS);
  });
  // Al salir (p. ej. redirección a Strava) no se espera al temporizador.
  addEventListener('pagehide', () => {
    clearTimeout(saveTimer);
    save();
  });
}
