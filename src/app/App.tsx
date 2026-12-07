import { useRef } from 'react';
import { Sidebar } from '@/features/editor/Sidebar';
import { AppHeader } from './AppHeader';
import { PosterPreview } from '@/features/poster/components/PosterPreview';
import { usePosterModel } from '@/features/poster/usePosterModel';
import { useAutoLoadStreets } from '@/features/streets/useAutoLoadStreets';
import { useUndoShortcuts } from '@/features/editor/history';

export function App() {
  const svgRef = useRef<SVGSVGElement>(null);
  const model = usePosterModel();
  useAutoLoadStreets();
  useUndoShortcuts();

  return (
    // Escritorio: panel a la izquierda y póster a la derecha.
    // Móvil: cabecera, póster fijo arriba (media pantalla) y controles debajo.
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col lg:flex-row text-neutral-200">
      <AppHeader compact className="lg:hidden order-1" />
      <Sidebar className="order-3 lg:order-none" svgRef={svgRef} posterWidth={model.layout.W} posterHeight={model.layout.H} />
      <PosterPreview className="order-2 lg:order-none" model={model} svgRef={svgRef} />
    </div>
  );
}
