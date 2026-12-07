import { useRef, type RefObject } from 'react';
import { MapStatusOverlay } from '@/features/streets/MapStatusOverlay';
import { FRAMES, frameGeometry, SCENE, sceneLayout, useMockup, type FrameKey } from '@/features/mockup/mockup';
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
  const view = useMockup((m) => m.view);
  const frameKey = useMockup((m) => m.frame);
  const wall = view === 'wall';

  // Tamaño "ajustado" (zoom 100 %): el póster entero visible con su marco.
  const outer = window.innerWidth < 640 ? 16 : 24; // margen alrededor del marco
  let posterH: number;
  let frame: number; // passe-partout (vista póster) o grosor del marco (vista pared)
  let mat = 0;
  // Habitación de fondo y altura donde empieza el sofá (el cuadro cuelga por encima).
  const room = sceneLayout(vw, vh);
  if (wall) {
    // El cuadro sigue la forma del póster y ocupa como mucho el 62 % del ancho y el 80 % de la pared,
    // igual que en la imagen descargable.
    const geo = frameGeometry(W, H);
    const totalW = W + 2 * (geo.frame + geo.mat);
    const totalH = H + 2 * (geo.frame + geo.mat);
    const k = vw
      ? Math.min((vw * SCENE.maxWidthFill) / totalW, (room.apexY * SCENE.maxWallFill) / totalH) * z.zoom
      : 0;
    posterH = H * k;
    frame = geo.frame * k;
    mat = geo.mat * k;
  } else {
    frame = Math.min(24, Math.max(10, window.innerWidth * 0.018));
    const availW = Math.max(0, vw - 2 * outer - 2 * frame);
    const availH = Math.max(0, vh - 2 * outer - 2 * frame);
    const fitH = vw ? Math.max(MIN_FIT_HEIGHT, Math.min(MAX_FIT_HEIGHT, availH, (availW * H) / W)) : 0;
    posterH = fitH * z.zoom;
  }
  const posterW = (posterH * W) / H;
  const f = FRAMES[frameKey];
  // El cuadro se centra en la pared, dejando un margen sobre el sofá.
  const wallPadBottom = Math.max(outer, vh - room.apexY * (1 - SCENE.sofaGap));

  return (
    // sticky (móvil, fijo arriba mientras se editan los controles) y relative (escritorio)
    // sirven de referencia al contenedor absoluto de scroll.
    <main
      className={cx(
        'sticky top-0 z-20 shrink-0 h-[52svh] border-b border-white/10 lg:border-b-0 lg:relative lg:z-auto lg:shrink lg:flex-1 lg:h-full overflow-hidden',
        className,
      )} style={{ background: '#0e1115' }}>
      {/* Foto de la habitación: fondo fijo anclado abajo (el sofá), no se desplaza con el zoom. */}
      {wall && vw > 0 && (
        <img
          src={room.scene.src}
          alt=""
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
          style={{ objectPosition: 'center bottom' }}
        />
      )}
      <div
        ref={scrollRef}
        className={cx(
          'absolute inset-0 overflow-auto touch-pan-x touch-pan-y',
          !wall && 'grid-bg',
          z.dragging ? 'cursor-grabbing select-none' : z.zoom > 1 && 'cursor-grab',
        )}
      >
        {/* margin:auto centra el póster cuando cabe y permite desplazarse cuando no */}
        <div
          className="flex min-h-full min-w-full"
          // En la pared el cuadro va algo por encima del centro, a la altura de la vista.
          style={{ width: 'max-content', padding: outer, paddingBottom: wall ? wallPadBottom : outer }}
        >
          <div
            className="m-auto shrink-0"
            style={
              wall
                ? {
                    background: `linear-gradient(135deg, ${f.light}, ${f.dark})`,
                    padding: frame,
                    // Luz difusa de interior: sombra corta de contacto y otra suave y amplia.
                    boxShadow: '0 1px 2px rgba(20,20,30,.28), 0.15vw 0.7vw 2vw rgba(30,30,40,.2)',
                  }
                : { background: '#f7f5f0', padding: frame, boxShadow: '0 30px 80px rgba(0,0,0,.65),0 4px 14px rgba(0,0,0,.5)' }
            }
          >
            <div style={wall ? { background: SCENE.mat, padding: mat, boxShadow: 'inset 0 3px 5px -3px rgba(0,0,0,.28)' } : undefined}>
              <div className="relative" style={{ width: posterW, height: posterH, outline: wall ? '1px solid rgba(0,0,0,.12)' : undefined }}>
                <PosterSvg ref={svgRef} model={model} />
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Fuera del área con scroll: siempre visible arriba, aunque se haga zoom. */}
      <MapStatusOverlay />
      <ViewToggle />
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

const VIEWS = [
  ['poster', 'Póster'],
  ['wall', 'En la pared'],
] as const;

/** Cambia entre el póster solo y el póster enmarcado en una pared. */
function ViewToggle() {
  const view = useMockup((m) => m.view);
  const setView = useMockup((m) => m.setView);
  const frame = useMockup((m) => m.frame);
  const setFrame = useMockup((m) => m.setFrame);
  const pill = 'flex items-center gap-1 rounded-lg border border-white/10 bg-neutral-900/80 p-0.5 sm:p-1 shadow-xl backdrop-blur';
  return (
    // En móvil los marcos van encima de la vista para no chocar con la barra de zoom.
    <div className="absolute bottom-2 left-2 sm:bottom-4 sm:left-4 z-30 flex flex-col-reverse sm:flex-row items-start sm:items-center gap-1">
      <div className={pill}>
        {VIEWS.map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setView(k)}
            aria-pressed={view === k}
            className={cx(
              'h-7 sm:h-8 px-2 sm:px-2.5 rounded-md text-[11px] sm:text-xs font-medium transition cursor-pointer',
              view === k ? 'bg-white text-black' : 'text-neutral-300 hover:bg-white/10 hover:text-white',
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {view === 'wall' && (
        <div className={cx(pill, 'px-1 sm:px-1.5 h-8 sm:h-10')} role="radiogroup" aria-label="Marco">
          {(Object.keys(FRAMES) as FrameKey[]).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={frame === k}
              title={`Marco ${FRAMES[k].label.toLowerCase()}`}
              aria-label={`Marco ${FRAMES[k].label.toLowerCase()}`}
              onClick={() => setFrame(k)}
              className={cx(
                'h-5 w-5 sm:h-6 sm:w-6 rounded-full border transition cursor-pointer',
                frame === k ? 'border-white ring-2 ring-white/40' : 'border-white/20 hover:border-white/60',
              )}
              style={{ background: `linear-gradient(135deg, ${FRAMES[k].light}, ${FRAMES[k].dark})` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
