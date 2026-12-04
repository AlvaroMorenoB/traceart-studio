import { useMemo } from 'react';
import { useEditorStore } from '@/features/editor/store';
import { analyzeRoute } from '@/features/route/analyze';
import { projectRoute } from '@/features/route/projection';
import { useStreetsStore } from '@/features/streets/store';
import { canvasMeasurer } from '@/shared/lib/text';
import { useFontsReady } from '@/shared/lib/useFontsReady';
import { toPath } from '@/shared/lib/svgPath';
import { FONT_PRELOAD } from './catalog/fonts';
import { computeLayout } from './layout';
import { buildElevation, buildPattern, buildStreets, framingOf, modelBasics, type PosterModel } from './model';
import { segmentColors } from './routeColors';
import { activeStats, statsLine } from './stats';

export type { PosterModel } from './model';

/**
 * Modelo del póster principal a partir del estado del editor.
 * Usa las mismas funciones puras que buildPosterModel, pero con caché por partes:
 * así mover un slider de color no vuelve a proyectar miles de calles.
 */
export function usePosterModel(): PosterModel {
  const S = useEditorStore((s) => s.settings);
  const points = useEditorStore((s) => s.route.points);
  const osmWays = useStreetsStore((s) => s.ways);

  const analysis = useMemo(() => analyzeRoute(points), [points]);
  const stats = activeStats(S, analysis);
  const hasStatsBar = S.showStats && stats.length > 0;
  const hasElevationData = !!analysis.ele;
  const statsText = statsLine(stats);

  // Al cargar las fuentes web se vuelve a medir el texto con la fuente real.
  const fontsVersion = useFontsReady(FONT_PRELOAD);
  const layout = useMemo(
    () => computeLayout({ settings: S, hasStatsBar, hasElevationData, statsText, statsItems: stats, measure: canvasMeasurer }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      S.format, S.font, S.title, S.subtitle, S.date, S.coords, S.athleteName, S.bibNumber, S.uppercase,
      S.titleScale, S.subtitleScale, S.footerScale, S.textAlign, S.headerPosition,
      S.margin, S.frame, S.mapShape, S.showElevation, S.elevationScale, S.statsScale, S.statsStyle, S.titleTracking,
      S.showBranding, hasStatsBar, hasElevationData, statsText, fontsVersion,
    ],
  );

  // Referencia estable de la caja de la ruta mientras no cambien sus números.
  const rb = layout.routeBox;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const routeBox = useMemo(() => rb, [rb.x, rb.y, rb.w, rb.h]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const framing = useMemo(() => framingOf(S), [S.rotation, S.zoom, S.offsetX, S.offsetY]);

  const routePoints = useMemo(
    () => projectRoute(points, routeBox, Math.round(S.smoothing), framing),
    [points, routeBox, S.smoothing, framing],
  );
  const routePath = useMemo(() => toPath(routePoints), [routePoints]);

  const colors = useMemo(
    () => (S.routeColorMode === 'solid' ? null : segmentColors(analysis, S.routeColorMode, S.palette)),
    [analysis, S.routeColorMode, S.palette],
  );

  const streets = useMemo(
    () => buildStreets(S, points, osmWays, routeBox, layout.W, layout.H),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [S.streets, osmWays, points, routeBox, layout.W, layout.H, framing],
  );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pattern = useMemo(() => buildPattern(S, layout), [S.showPattern, S.pattern, layout.W, layout.H, layout.pad]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const elevation = useMemo(() => buildElevation(analysis, layout), [analysis, layout.elevY, layout.elevHeight, layout.pad, layout.W]);

  return { settings: S, layout, ...modelBasics(S), routePoints, routePath, colors, streets, pattern, elevation, stats, hasStatsBar };
}
