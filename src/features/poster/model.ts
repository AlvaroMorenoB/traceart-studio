import { boundingBox } from '@/features/route/geo';
import { createProjector, projectRoute, type Box, type Framing } from '@/features/route/projection';
import type { LatLon, RouteAnalysis } from '@/features/route/types';
import { generateStreets } from '@/features/streets/generated';
import { STREETS_BBOX_PAD, type StreetPaths, type StreetWay } from '@/features/streets/types';
import { inkFor } from '@/shared/lib/color';
import { minMax } from '@/shared/lib/math';
import type { TextMeasurer } from '@/shared/lib/text';
import { toPath, type Point } from '@/shared/lib/svgPath';
import { gridPaths, topoPaths } from './backgrounds';
import { FONTS } from './catalog/fonts';
import { computeLayout, displayText, type PosterLayout } from './layout';
import { segmentColors } from './routeColors';
import { activeStats, statsLine, type PosterStat } from './stats';
import type { PosterSettings } from './types';

/**
 * Funciones puras que convierten (ajustes + ruta) en lo que hay que dibujar.
 * Las usa el hook del póster (con caché por partes) y las miniaturas de plantillas.
 */

export const framingOf = (S: PosterSettings): Framing => ({
  rotation: S.rotation,
  zoom: S.zoom,
  offsetX: S.offsetX,
  offsetY: S.offsetY,
});

export function buildStreets(
  S: PosterSettings,
  points: readonly LatLon[],
  osmWays: readonly StreetWay[] | null,
  routeBox: Box,
  W: number,
  H: number,
  /** Puntos con los que se encaja el recorrido (el tramo visible, si se oculta inicio/final). */
  fitPoints: readonly LatLon[] = points,
): StreetPaths | null {
  if (S.streets === 'gen') {
    return generateStreets(W, H, Math.round(Math.abs(points[0].lat * 1e4 + points[0].lon * 1e3)));
  }
  if (S.streets === 'osm' && osmWays) {
    const proj = createProjector(fitPoints, routeBox, framingOf(S));
    const minor: string[] = [];
    const major: string[] = [];
    for (const way of osmWays) {
      (way.major ? major : minor).push(toPath(way.coords.map(([lon, lat]) => proj(lon, lat))));
    }
    // Zona con datos completos: el recuadro de la descarga, un poco hacia dentro.
    const bb = boundingBox(points, STREETS_BBOX_PAD.ratio, STREETS_BBOX_PAD.min);
    const inLat = (bb.north - bb.south) * 0.04;
    const inLon = (bb.east - bb.west) * 0.04;
    const coverage = [
      proj(bb.west + inLon, bb.north - inLat),
      proj(bb.east - inLon, bb.north - inLat),
      proj(bb.east - inLon, bb.south + inLat),
      proj(bb.west + inLon, bb.south + inLat),
    ];
    return { minor: minor.join(''), major: major.join(''), coverage };
  }
  return null;
}

export function buildPattern(S: PosterSettings, L: PosterLayout): string[] | null {
  if (!S.showPattern) return null;
  return S.pattern === 'topo' ? topoPaths(L.W, L.H) : gridPaths(L.W, L.H, L.pad);
}

export function buildElevation(analysis: RouteAnalysis, L: PosterLayout) {
  const e = analysis.ele;
  const { elevY: ey, elevHeight: eh, pad, W } = L;
  if (!eh || !e) return null;
  const [mn, mx] = minMax(e);
  const total = analysis.cum[e.length - 1];
  const X = (i: number) => pad + (analysis.cum[i] / total) * (W - 2 * pad);
  const Y = (v: number) => ey + eh - 4 - ((v - mn) / (mx - mn || 1)) * (eh - 22);
  const line = toPath(e.map((v, i) => [X(i), Y(v)] as const));
  return { line, area: line + `L${W - pad} ${ey + eh}L${pad} ${ey + eh}Z`, min: mn, max: mx };
}

export interface PosterModel {
  settings: PosterSettings;
  layout: PosterLayout;
  font: (typeof FONTS)[keyof typeof FONTS];
  /** Color de los textos y elementos gráficos. */
  ink: string;
  /** Color del título. */
  titleInk: string;
  /** Textos tal y como se dibujan (con mayúsculas si procede). */
  text: { title: string; subtitle: string; date: string };
  routePoints: Point[];
  routePath: string;
  colors: string[] | null;
  streets: StreetPaths | null;
  pattern: string[] | null;
  elevation: ReturnType<typeof buildElevation>;
  stats: PosterStat[];
  hasStatsBar: boolean;
}

export interface PosterModelInput {
  settings: PosterSettings;
  points: readonly LatLon[];
  analysis: RouteAnalysis;
  osmWays: readonly StreetWay[] | null;
  measure: TextMeasurer;
}

/** Partes del modelo que solo dependen de ajustes sencillos (baratas de calcular). */
export function modelBasics(S: PosterSettings) {
  const font = FONTS[S.font];
  const ink = S.textColor === 'auto' ? inkFor(S.background) : S.textColor;
  const titleInk = S.titleColor === 'auto' ? ink : S.titleColor;
  const text = {
    title: displayText(S.title, S.uppercase),
    subtitle: displayText(S.subtitle, S.uppercase),
    date: displayText(S.date, S.uppercase),
  };
  return { font, ink, titleInk, text };
}

/** Construye el modelo completo de una vez (sin caché). Útil para miniaturas. */
export function buildPosterModel({ settings: S, points, analysis, osmWays, measure }: PosterModelInput): PosterModel {
  const stats = activeStats(S, analysis);
  const hasStatsBar = S.showStats && stats.length > 0;
  const layout = computeLayout({ settings: S, hasStatsBar, hasElevationData: !!analysis.ele, statsText: statsLine(stats), statsItems: stats, measure });
  const routePoints = projectRoute(points, layout.routeBox, Math.round(S.smoothing), framingOf(S));
  return {
    settings: S,
    layout,
    ...modelBasics(S),
    routePoints,
    routePath: toPath(routePoints),
    colors: S.routeColorMode === 'solid' ? null : segmentColors(analysis, S.routeColorMode, S.palette),
    streets: buildStreets(S, points, osmWays, layout.routeBox, layout.W, layout.H),
    pattern: buildPattern(S, layout),
    elevation: buildElevation(analysis, layout),
    stats,
    hasStatsBar,
  };
}
