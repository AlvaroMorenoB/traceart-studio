import { useRef } from 'react';
import { Sidebar } from '@/features/editor/Sidebar';
import { PosterPreview } from '@/features/poster/components/PosterPreview';
import { usePosterModel } from '@/features/poster/usePosterModel';
import { useAutoLoadStreets } from '@/features/streets/useAutoLoadStreets';

export function App() {
  const svgRef = useRef<SVGSVGElement>(null);
  const model = usePosterModel();
  useAutoLoadStreets();

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col lg:flex-row text-neutral-200">
      <Sidebar svgRef={svgRef} posterWidth={model.layout.W} posterHeight={model.layout.H} />
      <PosterPreview model={model} svgRef={svgRef} />
    </div>
  );
}
