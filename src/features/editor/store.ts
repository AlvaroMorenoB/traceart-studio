import { create } from 'zustand';
import { DEFAULT_RACE, getRace, loadRacePoints, type Race } from '@/features/races/catalog';
import { getDefaultRoutePoints } from '@/features/route/defaultRoute';
import { parseGpx } from '@/features/route/parseGpx';
import { routeCenter, type PrivacyTrim } from '@/features/route/privacy';
import type { Route, TrackPoint } from '@/features/route/types';
import { createInitialSettings, DEFAULT_FRAMING } from '@/features/poster/defaults';
import type { PosterSettings } from '@/features/poster/types';
import { useStreetsStore } from '@/features/streets/store';
import { track } from '@/shared/lib/analytics';
import { DEFAULT_TEMPLATE_ID, type Template } from '@/features/templates/catalog';
import { formatCoords, formatDate } from '@/shared/lib/format';
import { BASE_SETTINGS, type ResolvedDesign } from './snapshot';

interface EditorState {
  route: Route;
  settings: PosterSettings;
  activeTemplateId: string | null;
  /** Metros ocultos al inicio y al final del recorrido dibujado (privacidad). */
  privacyTrim: PrivacyTrim;
  /** Tiempo final (s) que escribe el corredor en una carrera precargada. */
  finishTime: number | null;
  /** Carrera cuyo recorrido se está descargando. */
  loadingRaceId: string | null;
  /** Error a mostrar en la sección de archivo GPX. */
  error: string;
  /** Mensaje temporal de confirmación (p. ej. tras una descarga). */
  notice: string;

  setSetting: <K extends keyof PosterSettings>(key: K, value: PosterSettings[K]) => void;
  setSettings: (patch: Partial<PosterSettings>) => void;
  /** Devuelve el recorrido a su tamaño, posición y rotación originales. */
  resetFraming: () => void;
  applyTemplate: (template: Template) => void;
  setPrivacyTrim: (meters: PrivacyTrim) => void;
  setFinishTime: (seconds: number | null) => void;
  loadGpx: (text: string, fileName: string) => void;
  /** Carga un recorrido ya parseado (p. ej. de un GPX). */
  loadTrack: (points: TrackPoint[], fileName: string, title: string | null) => void;
  loadRace: (race: Race) => Promise<void>;
  showNotice: (message: string) => void;
  /** Aplica un diseño guardado o compartido (ver snapshot.ts). */
  restoreDesign: (design: ResolvedDesign) => void;
}

const raceRoute = (race: Race, points: TrackPoint[]): Route => ({
  points,
  fileName: race.name,
  presetStreetsUrl: race.streetsUrl,
  race: { id: race.id, km: race.km, kmLabel: race.kmLabel, elevationGain: race.elevationGain },
});
const initialPoints = getDefaultRoutePoints();
/** Textos que identifican la ruta y al corredor: un enlace de solo estilo no los trae. */
export const ROUTE_TEXT_KEYS = ['title', 'subtitle', 'date', 'coords', 'athleteName', 'bibNumber'] as const;
const pickTexts = (s: PosterSettings) => Object.fromEntries(ROUTE_TEXT_KEYS.map((k) => [k, s[k]])) as Partial<PosterSettings>;
let noticeTimer: ReturnType<typeof setTimeout> | undefined;

export const useEditorStore = create<EditorState>((set) => ({
  route: raceRoute(DEFAULT_RACE, initialPoints),
  settings: createInitialSettings({ ...DEFAULT_RACE, points: initialPoints }),
  activeTemplateId: DEFAULT_TEMPLATE_ID,
  privacyTrim: 0,
  finishTime: DEFAULT_RACE.exampleTime,
  loadingRaceId: null,
  error: '',
  notice: '',

  setPrivacyTrim: (privacyTrim) => set({ privacyTrim }),
  setFinishTime: (finishTime) => set({ finishTime }),
  setSetting: (key, value) => set((s) => ({ settings: { ...s.settings, [key]: value } })),
  setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
  resetFraming: () => set((s) => ({ settings: { ...s.settings, ...DEFAULT_FRAMING } })),

  applyTemplate: (template) => {
    track('plantilla', { plantilla: template.id });
    set((s) => ({
      activeTemplateId: template.id,
      settings: { ...s.settings, ...template.style },
    }));
  },

  loadGpx: (text, fileName) => {
    try {
      const parsed = parseGpx(text);
      useEditorStore.getState().loadTrack(parsed.points, fileName, parsed.name);
      track('gpx-subido');
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e) });
    }
  },

  loadTrack: (points, fileName, title) => {
    useStreetsStore.getState().reset();
    set((s) => ({
      route: { points, fileName },
      loadingRaceId: null,
      error: '',
      settings: {
        ...s.settings,
        ...DEFAULT_FRAMING,
        coords: formatCoords(routeCenter(points)),
        // El subtítulo de una carrera precargada ("VALENCIA • SPAIN") no vale para una ruta propia.
        ...(s.route.race ? { subtitle: '' } : {}),
        ...(title ? { title } : {}),
        ...(points[0].t ? { date: formatDate(points[0].t) } : {}),
      },
    }));
  },

  loadRace: async (race) => {
    track('carrera', { carrera: race.id });
    set({ loadingRaceId: race.id, error: '' });
    try {
      const points = await loadRacePoints(race);
      // Si mientras tanto el usuario eligió otra carrera o subió un GPX, no pisamos su elección.
      if (useEditorStore.getState().loadingRaceId !== race.id) return;
      useStreetsStore.getState().reset();
      set((s) => ({
        route: raceRoute(race, points),
        finishTime: race.exampleTime,
        privacyTrim: 0,
        loadingRaceId: null,
        settings: {
          ...s.settings,
          ...DEFAULT_FRAMING,
          title: race.title,
          subtitle: race.subtitle,
          date: race.date,
          coords: formatCoords(routeCenter(points)),
        },
      }));
    } catch (e) {
      if (useEditorStore.getState().loadingRaceId !== race.id) return;
      set({ loadingRaceId: null, error: e instanceof Error ? e.message : String(e) });
    }
  },

  restoreDesign: (d) => {
    const race = d.route?.kind === 'race' ? getRace(d.route.raceId) : null;
    let route: Route | null = null;
    if (d.route?.kind === 'race' && race) route = raceRoute(race, d.route.points);
    else if (d.route?.kind === 'track') route = { points: d.route.points, fileName: d.route.fileName };
    if (route) useStreetsStore.getState().reset();
    set((s) => ({
      ...(route ? { route, loadingRaceId: null } : {}),
      settings: { ...BASE_SETTINGS, ...d.settings },
      activeTemplateId: d.templateId,
      finishTime: d.finishTime,
      privacyTrim: d.privacyTrim,
      error: '',
      // Sin recorrido (enlace de solo estilo) se conservan los textos de la ruta actual.
      ...(route ? {} : { settings: { ...BASE_SETTINGS, ...d.settings, ...pickTexts(s.settings) } }),
    }));
  },

  showNotice: (message) => {
    clearTimeout(noticeTimer);
    set({ notice: message });
    noticeTimer = setTimeout(() => set({ notice: '' }), 3000);
  },
}));

/** Atajo: lee un ajuste concreto del póster. */
export const useSetting = <K extends keyof PosterSettings>(key: K) => useEditorStore((s) => s.settings[key]);
