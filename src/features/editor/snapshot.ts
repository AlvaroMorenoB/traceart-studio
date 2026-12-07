import { DEFAULT_RACE, getRace, loadRacePoints } from '@/features/races/catalog';
import { decodeDeltaRoute, encodeDeltaRoute } from '@/features/route/defaultRoute';
import { PRIVACY_TRIM_OPTIONS, type PrivacyTrim } from '@/features/route/privacy';
import type { TrackPoint } from '@/features/route/types';
import { createInitialSettings } from '@/features/poster/defaults';
import type { PosterSettings } from '@/features/poster/types';
import { getTemplate } from '@/features/templates/catalog';
import type { useEditorStore } from './store';

/**
 * Un diseño completo en forma serializable: lo que se guarda en el navegador y lo
 * que viaja en los enlaces para compartir.
 */
export interface DesignSnapshot {
  v: 1;
  /** Solo los ajustes que difieren del diseño inicial (más corto y aguanta cambios de versión). */
  settings: Partial<PosterSettings>;
  templateId: string | null;
  finishTime: number | null;
  privacyTrim: PrivacyTrim;
  /** Carrera precargada (por id) o recorrido propio (codificado en deltas). */
  route: { race: string } | { track: number[][]; fileName: string; noEle?: boolean } | null;
}

type EditorState = ReturnType<typeof useEditorStore.getState>;

/** Ajustes de referencia para calcular diferencias: siempre los mismos, sea cual sea la ruta. */
const BASE_SETTINGS = createInitialSettings({ ...DEFAULT_RACE, points: [{ lat: 0, lon: 0 }] });

export function diffSettings(settings: PosterSettings): Partial<PosterSettings> {
  const out: Partial<PosterSettings> = {};
  for (const k of Object.keys(settings) as (keyof PosterSettings)[]) {
    if (settings[k] !== BASE_SETTINGS[k]) (out as Record<string, unknown>)[k] = settings[k];
  }
  return out;
}

/**
 * Valida unos ajustes que vienen de fuera (enlace o almacenamiento): solo se aceptan
 * las claves conocidas y con el mismo tipo que el valor por defecto.
 */
export function sanitizeSettings(raw: unknown): Partial<PosterSettings> {
  const out: Record<string, unknown> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw)) {
    if (!(k in BASE_SETTINGS)) continue;
    const ref = BASE_SETTINGS[k as keyof PosterSettings];
    if (typeof v !== typeof ref) continue;
    if (typeof v === 'number' && !Number.isFinite(v)) continue;
    if (typeof v === 'string' && v.length > 300) continue;
    out[k] = v;
  }
  return out as Partial<PosterSettings>;
}

/** Memo del último recorrido codificado: codificar una ruta larga en cada guardado sería un desperdicio. */
let encodedFor: TrackPoint[] | null = null;
let encoded: number[][] = [];

export function snapshotOf(s: EditorState, options: { withTrack?: boolean } = {}): DesignSnapshot {
  const { withTrack = true } = options;
  let route: DesignSnapshot['route'] = null;
  if (s.route.race) route = { race: s.route.race.id };
  else if (withTrack) {
    if (encodedFor !== s.route.points) {
      encoded = encodeDeltaRoute(s.route.points);
      encodedFor = s.route.points;
    }
    route = { track: encoded, fileName: s.route.fileName, ...(s.route.points.every((p) => p.ele == null) ? { noEle: true } : {}) };
  }
  return {
    v: 1,
    settings: diffSettings(s.settings),
    templateId: s.activeTemplateId,
    finishTime: s.finishTime,
    privacyTrim: s.privacyTrim,
    route,
  };
}

/** Diseño ya listo para aplicar al editor (con los puntos del recorrido resueltos). */
export interface ResolvedDesign {
  settings: Partial<PosterSettings>;
  templateId: string | null;
  finishTime: number | null;
  privacyTrim: PrivacyTrim;
  route: { kind: 'race'; raceId: string; points: TrackPoint[] } | { kind: 'track'; fileName: string; points: TrackPoint[] } | null;
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Valida un diseño de origen desconocido y descarga el recorrido si es de una carrera. */
export async function resolveSnapshot(raw: unknown): Promise<ResolvedDesign | null> {
  if (!raw || typeof raw !== 'object' || (raw as DesignSnapshot).v !== 1) return null;
  const snap = raw as DesignSnapshot;
  let route: ResolvedDesign['route'] = null;
  const r = snap.route as Record<string, unknown> | null;
  if (r && typeof r.race === 'string') {
    const race = getRace(r.race);
    if (race) route = { kind: 'race', raceId: race.id, points: await loadRacePoints(race) };
  } else if (r && Array.isArray(r.track) && r.track.length > 1) {
    const rows = r.track as unknown[];
    if (rows.every((row) => Array.isArray(row) && row.length >= 3 && row.every(isNum))) {
      let points = decodeDeltaRoute(rows as number[][]);
      if (r.noEle) points = points.map((p) => ({ ...p, ele: null }));
      route = { kind: 'track', fileName: typeof r.fileName === 'string' ? r.fileName.slice(0, 200) : 'Ruta', points };
    }
  }
  return {
    settings: sanitizeSettings(snap.settings),
    templateId: typeof snap.templateId === 'string' && getTemplate(snap.templateId) ? snap.templateId : null,
    finishTime: isNum(snap.finishTime) && snap.finishTime > 0 ? snap.finishTime : null,
    privacyTrim: (PRIVACY_TRIM_OPTIONS as readonly number[]).includes(snap.privacyTrim) ? snap.privacyTrim : 0,
    route,
  };
}

export { BASE_SETTINGS };
