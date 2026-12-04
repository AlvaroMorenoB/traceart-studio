import { useMemo } from 'react';
import { useEditorStore } from '@/features/editor/store';
import { analyzeRoute } from '@/features/route/analyze';
import { createProjector, projectRoute } from '@/features/route/projection';
import { generateStreets } from '@/features/streets/generated';
import { useStreetsStore } from '@/features/streets/store';
import type { StreetPaths } from '@/features/streets/types';
import { inkFor } from '@/shared/lib/color';
import { minMax } from '@/shared/lib/math';
import { canvasMeasurer } from '@/shared/lib/text';
import { useFontsReady } from '@/shared/lib/useFontsReady';
import { toPath } from '@/shared/lib/svgPath';
import { gridPaths, topoPaths } from './backgrounds';
import { FONT_PRELOAD, FONTS } from './catalog/fonts';
import { computeLayout } from './layout';
import { segmentColors } from './routeColors';
import { activeStats } from './stats';

/**
 * Reúne todo lo necesario para dibujar el póster a partir del estado del editor.
 * Separa el "qué dibujar" (este hook) del "cómo dibujarlo" (PosterSvg).
 */
export function usePosterModel() {
  const S = useEditorStore((s) => s.settings);
  const points = useEditorStore((s) => s.route.points);
  const osmWays = useStreetsStore((s) => s.ways);

  const analysis = useMemo(() => analyzeRoute(points), [points]);
  const stats = activeStats(S, analysis);
  const hasStatsBar = S.showStats && stats.length > 0;
  const hasElevationData = !!analysis.ele;

  // Al cargar las fuentes web se vuelve a medir el texto con la fuente real.
  const fontsVersion = useFontsReady(FONT_PRELOAD);
  const layout = useMemo(
    () => computeLayout({ settings: S, hasStatsBar, hasElevationData, measure: canvasMeasurer }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [S.format, S.font, S.title, S.subtitle, S.date, S.coords, S.showElevation, S.showBranding, hasStatsBar, hasElevationData, fontsVersion],
  );
  const { W, H, pad } = layout;
  const rb = layout.routeBox;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const routeBox = useMemo(() => rb, [rb.x, rb.y, rb.w, rb.h]);

  const font = FONTS[S.font];
  const ink = S.textColor === 'auto' ? inkFor(S.background) : S.textColor;

  const routePoints = useMemo(
    () => projectRoute(points, routeBox, Math.round(S.smoothing), S.rotation, S.zoom),
    [points, routeBox, S.smoothing, S.rotation, S.zoom],
  );
  const routePath = useMemo(() => toPath(routePoints), [routePoints]);

  const colors = useMemo(
    () => (S.routeColorMode === 'solid' ? null : segmentColors(analysis, S.routeColorMode, S.palette)),
    [analysis, S.routeColorMode, S.palette],
  );

  const streets = useMemo((): StreetPaths | null => {
    if (S.streets === 'gen') {
      return generateStreets(W, H, Math.round(Math.abs(points[0].lat * 1e4 + points[0].lon * 1e3)));
    }
    if (S.streets === 'osm' && osmWays) {
      const proj = createProjector(points, routeBox, S.rotation, S.zoom);
      const minor: string[] = [];
      const major: string[] = [];
      for (const way of osmWays) {
        (way.major ? major : minor).push(toPath(way.coords.map(([lon, lat]) => proj(lon, lat))));
      }
      return { minor: minor.join(''), major: major.join('') };
    }
    return null;
  }, [S.streets, osmWays, points, routeBox, W, H, S.rotation, S.zoom]);

  const pattern = useMemo(() => {
    if (!S.showPattern) return null;
    return S.pattern === 'topo' ? topoPaths(W, H) : gridPaths(W, H, pad);
  }, [S.showPattern, S.pattern, W, H, pad]);

  const elevation = useMemo(() => {
    const e = analysis.ele;
    const { elevY: ey, elevHeight: eh } = layout;
    if (!eh || !e) return null;
    const [mn, mx] = minMax(e);
    const total = analysis.cum[e.length - 1];
    const X = (i: number) => pad + (analysis.cum[i] / total) * (W - 2 * pad);
    const Y = (v: number) => ey + eh - 4 - ((v - mn) / (mx - mn || 1)) * (eh - 22);
    const line = toPath(e.map((v, i) => [X(i), Y(v)] as const));
    return { line, area: line + `L${W - pad} ${ey + eh}L${pad} ${ey + eh}Z`, min: mn, max: mx };
  }, [analysis, layout.elevY, layout.elevHeight, pad, W]);

  return { settings: S, layout, font, ink, routePoints, routePath, colors, streets, pattern, elevation, stats, hasStatsBar };
}

export type PosterModel = ReturnType<typeof usePosterModel>;
