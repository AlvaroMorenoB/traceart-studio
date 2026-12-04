import { movingAverage } from '@/shared/lib/math';
import { haversine } from './geo';
import type { RouteAnalysis, TrackPoint } from './types';

/** Velocidad máxima plausible (m/s) para descartar saltos de GPS. */
const MAX_SPEED_MS = 12;
/** Umbral (m) para acumular desnivel positivo y filtrar ruido. */
const CLIMB_THRESHOLD_M = 1.2;

export function analyzeRoute(p: readonly TrackPoint[]): RouteAnalysis {
  const n = p.length;
  const cum = [0];
  const raw: (number | null)[] = [];
  for (let i = 1; i < n; i++) {
    const d = haversine(p[i - 1], p[i]);
    cum.push(cum[i - 1] + d);
    const dt = p[i].t && p[i - 1].t ? (p[i].t! - p[i - 1].t!) / 1000 : 0;
    raw.push(dt > 0 && d / dt < MAX_SPEED_MS ? d / dt : null);
  }

  const hasTime = !!(p[0].t && p[n - 1].t && raw.some((v) => v != null));
  const spd = hasTime ? raw.map((_, i) => movingAverage(raw, i, 4) || 0) : null;

  const hasEle = p.every((q) => q.ele != null);
  const rawEle = p.map((q) => q.ele);
  const ele = hasEle ? p.map((_, i) => movingAverage(rawEle, i, 2)!) : null;

  let up = 0;
  if (ele) {
    for (let i = 1; i < n; i++) {
      const d = ele[i] - ele[i - 1];
      if (d > CLIMB_THRESHOLD_M) up += d;
    }
  }

  const time = hasTime ? (p[n - 1].t! - p[0].t!) / 1000 : null;
  const km = cum[n - 1] / 1000;
  return { cum, spd, ele, up, time, km, pace: time && km > 0 ? time / 60 / km : null };
}
