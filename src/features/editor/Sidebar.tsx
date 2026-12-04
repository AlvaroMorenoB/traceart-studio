import type { RefObject } from 'react';
import { AppHeader } from '@/app/AppHeader';
import { cx } from '@/shared/ui/cx';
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
  className?: string;
}

/** Panel lateral de controles. Para añadir una sección nueva, créala en ./sections y añádela a SECTIONS. */
export function Sidebar({ svgRef, posterWidth, posterHeight, className }: Props) {
  return (
    <aside
      className={cx(
        'w-full lg:w-[385px] lg:shrink-0 lg:h-full lg:overflow-y-auto bg-neutral-900 lg:border-r border-white/10',
        className,
      )}
    >
      {/* En móvil la cabecera va arriba del todo (ver App.tsx). */}
      <AppHeader className="hidden lg:flex sticky top-0 z-10" />

      {/* El orden de SECTIONS es el orden del panel; la numeración se calcula sola. */}
      {SECTIONS.map((Section, i) => (
        <Section key={i} index={String(i + 1)} />
      ))}
      <ExportSection index={String(SECTIONS.length + 1)} svgRef={svgRef} width={posterWidth} height={posterHeight} />
    </aside>
  );
}
