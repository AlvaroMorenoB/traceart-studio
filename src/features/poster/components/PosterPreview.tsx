import { useRef, type RefObject } from 'react';
import { MapStatusOverlay } from '@/features/streets/MapStatusOverlay';
import { cx } from '@/shared/ui/cx';
import type { PosterModel } from '../usePosterModel';
import { PosterSvg } from './PosterSvg';
import { useElementSize, usePreviewZoom } from './usePreviewZoom';
import { ZoomControls } from './ZoomControls';

interface Props {
  model: PosterModel;
  svgRef: RefObject<SVGSVGElement>;
  className?: string;
}

/** Tamaño máximo del póster ajustado (px de alto). */
const MAX_FIT_HEIGHT = 960;
const MIN_FIT_HEIGHT = 280;

/** Zona derecha: el póster enmarcado sobre fondo cuadriculado, con zoom. */
export function PosterPreview({ model, svgRef, className }: Props) {
  const { W, H } = model.layout;
  const scrollRef = useRef<HTMLDivElement>(null);
  const { width: vw, height: vh } = useElementSize(scrollRef);
  const z = usePreviewZoom(scrollRef);

  // Tamaño "ajustado" (zoom 100 %): el póster entero visible con su marco.
  const outer = window.innerWidth < 640 ? 16 : 24; // margen alrededor del marco
  const frame = Math.min(24, Math.max(10, window.innerWidth * 0.018)); // passe-partout
  const availW = Math.max(0, vw - 2 * outer - 2 * frame);
  const availH = Math.max(0, vh - 2 * outer - 2 * frame);
  const fitH = vw ? Math.max(MIN_FIT_HEIGHT, Math.min(MAX_FIT_HEIGHT, availH, (availW * H) / W)) : 0;
  const posterH = fitH * z.zoom;
  const posterW = (posterH * W) / H;

  return (
    // sticky (móvil, fijo arriba mientras se editan los controles) y relative (escritorio)
    // sirven de referencia al contenedor absoluto de scroll.
    <main
      className={cx(
        'sticky top-0 z-20 shrink-0 h-[52svh] border-b border-white/10 lg:border-b-0 lg:relative lg:z-auto lg:shrink lg:flex-1 lg:h-full overflow-hidden',
        className,
      )} style={{ background: '#0e1115' }}>
      <div
        ref={scrollRef}
        className={cx(
          'absolute inset-0 overflow-auto grid-bg touch-pan-x touch-pan-y',
          z.dragging ? 'cursor-grabbing select-none' : z.zoom > 1 && 'cursor-grab',
        )}
      >
        {/* margin:auto centra el póster cuando cabe y permite desplazarse cuando no */}
        <div className="flex min-h-full min-w-full" style={{ width: 'max-content', padding: outer }}>
          <div
            className="m-auto shrink-0"
            style={{ background: '#f7f5f0', padding: frame, boxShadow: '0 30px 80px rgba(0,0,0,.65),0 4px 14px rgba(0,0,0,.5)' }}
          >
            <div className="relative" style={{ width: posterW, height: posterH }}>
              <PosterSvg ref={svgRef} model={model} />
            </div>
          </div>
        </div>
      </div>
      {/* Fuera del área con scroll: siempre visible arriba, aunque se haga zoom. */}
      <MapStatusOverlay />
      <ZoomControls
        zoom={z.zoom}
        onZoomIn={z.zoomIn}
        onZoomOut={z.zoomOut}
        onReset={z.reset}
        canZoomIn={z.canZoomIn}
        canZoomOut={z.canZoomOut}
      />
    </main>
  );
}
