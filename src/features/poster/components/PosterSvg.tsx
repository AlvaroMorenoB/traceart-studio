import { forwardRef, useId, useMemo } from 'react';
import type { PosterModel } from '../model';
import {
  AttributionLayer, BackgroundLayer, BrandLayer, Defs, ElevationLayer, FooterLayer, FrameLayer, HeaderLayer, MapOutlineLayer,
  MarkersLayer, PatternLayer, RouteLayer, StatsLayer, StreetsLayer, type PosterIds,
} from './layers';

interface Props {
  model: PosterModel;
  className?: string;
}

/**
 * El póster en sí, como SVG puro. Es lo que se exporta a PNG/SVG,
 * así que no debe contener nada de la interfaz del editor.
 */
export const PosterSvg = forwardRef<SVGSVGElement, Props>(function PosterSvg({ model: m, className }, ref) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const ids = useMemo<PosterIds>(() => ({ frameClip: `cp${uid}`, mapClip: `map${uid}`, glow: `glow${uid}`, bg: `bg${uid}`, streetsFade: `fade${uid}` }), [uid]);
  const { W, H } = m.layout;
  const p = { m, ids };
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className={className} style={{ width: '100%', height: '100%', display: 'block' }}>
      <Defs {...p} />
      <BackgroundLayer {...p} />

      <PatternLayer {...p} />
      <StreetsLayer {...p} />
      <AttributionLayer {...p} />
      <MapOutlineLayer {...p} />
      <FrameLayer {...p} />

      <HeaderLayer {...p} />
      <RouteLayer {...p} />
      <MarkersLayer {...p} />
      <ElevationLayer {...p} />
      <StatsLayer {...p} />
      <FooterLayer {...p} />
      <BrandLayer {...p} />
    </svg>
  );
});
