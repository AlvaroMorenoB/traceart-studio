import type { RefObject } from 'react';
import type { PosterModel } from '../usePosterModel';
import { MapStatusOverlay } from '@/features/streets/MapStatusOverlay';
import { PosterSvg } from './PosterSvg';

interface Props {
  model: PosterModel;
  svgRef: RefObject<SVGSVGElement>;
}

/** Zona derecha: el póster enmarcado sobre fondo cuadriculado. */
export function PosterPreview({ model, svgRef }: Props) {
  const { W, H } = model.layout;
  return (
    <main
      className="sticky top-0 z-20 lg:static flex-1 lg:h-full grid-bg flex items-center justify-center p-4 sm:p-6 overflow-hidden"
      style={{ background: '#0e1115' }}
    >
      <div
        className="flex items-center justify-center max-w-full max-h-full"
        style={{ background: '#f7f5f0', padding: 'clamp(10px,1.8vw,24px)', boxShadow: '0 30px 80px rgba(0,0,0,.65),0 4px 14px rgba(0,0,0,.5)' }}
      >
        <div
          className="relative"
          style={{
            aspectRatio: `${W}/${H}`,
            height: 'min(84vh, 960px)',
            maxHeight: 'calc(100vh - 84px)',
            maxWidth: '100%',
            minHeight: 280,
            transition: 'all .25s',
          }}
        >
          <PosterSvg ref={svgRef} model={model} />
          <MapStatusOverlay />
        </div>
      </div>
    </main>
  );
}
