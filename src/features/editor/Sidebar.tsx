import type { RefObject } from 'react';
import { APP_CONFIG } from '@/app/config';
import { BrandLogo } from '@/shared/brand/BrandLogo';
import { LOGO } from '@/shared/brand/logo';
import { ExportSection } from './sections/ExportSection';
import { GpxSection } from './sections/GpxSection';
import { LayoutSection } from './sections/LayoutSection';
import { MapSection } from './sections/MapSection';
import { StyleSection } from './sections/StyleSection';
import { TemplatesSection } from './sections/TemplatesSection';
import { TextSection } from './sections/TextSection';

/** Secciones del panel, en orden. La de exportación va siempre al final. */
const SECTIONS = [GpxSection, TemplatesSection, TextSection, LayoutSection, StyleSection, MapSection];

interface Props {
  svgRef: RefObject<SVGSVGElement>;
  posterWidth: number;
  posterHeight: number;
}

/** Panel lateral de controles. Para añadir una sección nueva, créala en ./sections y añádela a SECTIONS. */
export function Sidebar({ svgRef, posterWidth, posterHeight }: Props) {
  return (
    <aside className="w-full lg:w-[385px] lg:shrink-0 lg:h-full lg:overflow-y-auto bg-neutral-900 border-b lg:border-b-0 lg:border-r border-white/10">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between sticky top-0 z-10 bg-neutral-900/95 backdrop-blur">
        <div>
          <h1 className="text-white">
            <BrandLogo logo={LOGO} height={22} ink="#ffffff" title={APP_CONFIG.name} />
          </h1>
          <div className="text-xs text-neutral-500 mt-1.5">{APP_CONFIG.tagline}</div>
        </div>
        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-white/10 text-neutral-300">{APP_CONFIG.version}</span>
      </div>

      {/* El orden de SECTIONS es el orden del panel; la numeración se calcula sola. */}
      {SECTIONS.map((Section, i) => (
        <Section key={i} index={String(i + 1)} />
      ))}
      <ExportSection index={String(SECTIONS.length + 1)} svgRef={svgRef} width={posterWidth} height={posterHeight} />
    </aside>
  );
}
