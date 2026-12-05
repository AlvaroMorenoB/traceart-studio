import { create } from 'zustand';
import { getDefaultRoute } from '@/features/route/defaultRoute';
import { parseGpx } from '@/features/route/parseGpx';
import { routeCenter, type PrivacyTrim } from '@/features/route/privacy';
import type { Route } from '@/features/route/types';
import { createInitialSettings, DEFAULT_FRAMING } from '@/features/poster/defaults';
import type { PosterSettings } from '@/features/poster/types';
import { useStreetsStore } from '@/features/streets/store';
import { DEFAULT_TEMPLATE_ID, type Template } from '@/features/templates/catalog';
import { formatCoords, formatDate } from '@/shared/lib/format';

interface EditorState {
  route: Route;
  settings: PosterSettings;
  activeTemplateId: string | null;
  /** Metros ocultos al inicio y al final del recorrido dibujado (privacidad). */
  privacyTrim: PrivacyTrim;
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
  loadGpx: (text: string, fileName: string) => void;
  loadDefaultRoute: () => void;
  showNotice: (message: string) => void;
}

const preset = getDefaultRoute();
let noticeTimer: ReturnType<typeof setTimeout> | undefined;

export const useEditorStore = create<EditorState>((set) => ({
  route: { points: preset.points, fileName: preset.fileName, presetStreetsUrl: preset.presetStreetsUrl },
  settings: createInitialSettings(preset),
  activeTemplateId: DEFAULT_TEMPLATE_ID,
  privacyTrim: 0,
  error: '',
  notice: '',

  setPrivacyTrim: (privacyTrim) => set({ privacyTrim }),
  setSetting: (key, value) => set((s) => ({ settings: { ...s.settings, [key]: value } })),
  setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
  resetFraming: () => set((s) => ({ settings: { ...s.settings, ...DEFAULT_FRAMING } })),

  applyTemplate: (template) =>
    set((s) => ({
      activeTemplateId: template.id,
      settings: { ...s.settings, ...template.style },
    })),

  loadGpx: (text, fileName) => {
    try {
      const parsed = parseGpx(text);
      useStreetsStore.getState().reset();
      set((s) => ({
        route: { points: parsed.points, fileName },
        error: '',
        settings: {
          ...s.settings,
          ...DEFAULT_FRAMING,
          coords: formatCoords(routeCenter(parsed.points)),
          ...(parsed.name ? { title: parsed.name } : {}),
          ...(parsed.points[0].t ? { date: formatDate(parsed.points[0].t) } : {}),
        },
      }));
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e) });
    }
  },

  loadDefaultRoute: () => {
    const def = getDefaultRoute();
    useStreetsStore.getState().reset();
    set((s) => ({
      route: { points: def.points, fileName: def.fileName, presetStreetsUrl: def.presetStreetsUrl },
      error: '',
      settings: {
        ...s.settings,
        ...DEFAULT_FRAMING,
        title: def.title,
        subtitle: def.subtitle,
        date: def.date,
        coords: formatCoords(routeCenter(def.points)),
      },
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
