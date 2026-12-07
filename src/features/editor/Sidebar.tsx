import type { RefObject } from 'react';
import { AppHeader } from '@/app/AppHeader';
import { cx } from '@/shared/ui/cx';
import { ExportSection } from './sections/ExportSection';
import { SharedDesignBanner } from './SharedDesignBanner';
import { GpxSection } from './sections/GpxSection';
import { BackgroundSection } from './sections/BackgroundSection';
import { DataSection } from './sections/DataSection';
import { LayoutSection } from './sections/LayoutSection';
import { RouteSection } from './sections/RouteSection';
import { TemplatesSection } from './sections/TemplatesSection';
import { TextSection } from './sections/TextSection';
import { TypographySection } from './sections/TypographySection';

/**
 * Secciones del panel, en orden, y si empiezan desplegadas. La de exportación va siempre al final.
 * Todas abiertas: queremos que se vean todas las opciones y que apetezca personalizar.
 */
const SECTIONS = [
  { Component: GpxSection, open: true },
  { Component: TemplatesSection, open: true },
  { Component: TextSection, open: true },
  { Component: TypographySection, open: true },
  { Component: RouteSection, open: true },
  { Component: BackgroundSection, open: true },
  { Component: LayoutSection, open: true },
  { Component: DataSection, open: true },
];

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
      <SharedDesignBanner />

      {/* El orden de SECTIONS es el orden del panel; la numeración se calcula sola. */}
      {SECTIONS.map(({ Component, open }, i) => (
        <Component key={i} index={String(i + 1)} defaultOpen={open} />
      ))}
      <ExportSection index={String(SECTIONS.length + 1)} svgRef={svgRef} width={posterWidth} height={posterHeight} />
    </aside>
  );
}
