import { forwardRef } from 'react';
import type { PosterModel } from '../usePosterModel';
import {
  AttributionLayer, BrandLayer, ElevationLayer, FooterLayer, HeaderLayer, MarkersLayer, PatternLayer, RouteLayer, StatsLayer, StreetsLayer,
} from './layers';

interface Props {
  model: PosterModel;
}

/**
 * El póster en sí, como SVG puro. Es lo que se exporta a PNG/SVG,
 * así que no debe contener nada de la interfaz del editor.
 */
export const PosterSvg = forwardRef<SVGSVGElement, Props>(function PosterSvg({ model: m }, ref) {
  const { W, H, pad, mapTop, mapBottom } = m.layout;
  const ink = m.ink;
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <clipPath id="cp">
          <rect x={pad * 0.45} y={pad * 0.45} width={W - pad * 0.9} height={H - pad * 0.9} />
        </clipPath>
        <clipPath id="mapClip">
          <rect x={pad * 0.5} y={mapTop} width={W - pad} height={Math.max(40, mapBottom - mapTop)} />
        </clipPath>
      </defs>
      <rect width={W} height={H} fill={m.settings.background} />

      <PatternLayer m={m} />
      <StreetsLayer m={m} />
      <AttributionLayer m={m} />

      <rect x={pad * 0.45} y={pad * 0.45} width={W - pad * 0.9} height={H - pad * 0.9} fill="none" stroke={ink} strokeOpacity=".28" />

      <HeaderLayer m={m} />
      <RouteLayer m={m} />
      <MarkersLayer m={m} />
      <ElevationLayer m={m} />
      <StatsLayer m={m} />
      <FooterLayer m={m} />
      <BrandLayer m={m} />
    </svg>
  );
});
