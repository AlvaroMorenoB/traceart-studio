import { BACKGROUND_COLORS, STREET_COLORS } from '@/features/poster/catalog/colors';
import type { BackgroundPattern, StreetsMode } from '@/features/poster/types';
import { OsmStatus } from '@/features/streets/OsmStatus';
import { AutoColorSwatches, ColorSwatches } from '@/shared/ui/ColorSwatches';
import { Field, Section, Segmented, Slider, Toggle } from '@/shared/ui/controls';
import { useEditorStore } from '../store';
import type { SectionProps } from './types';

const STREET_MODES: [StreetsMode, string][] = [['off', 'Sin calles'], ['osm', 'Reales (OSM)'], ['gen', 'Abstractas']];
const PATTERNS: [BackgroundPattern, string][] = [['topo', 'Topográfico'], ['grid', 'Cuadrícula']];
const pct = (v: number) => `${Math.round(v * 100)}%`;

export function BackgroundSection({ index, defaultOpen }: SectionProps) {
  const S = useEditorStore((s) => s.settings);
  const set = useEditorStore((s) => s.setSetting);
  return (
    <Section index={index} title="Fondo y calles" open={defaultOpen}>
      <Field label="Color de fondo" group>
        <ColorSwatches colors={BACKGROUND_COLORS} value={S.background} onChange={(v) => set('background', v)} />
      </Field>
      <Toggle
        label="Degradado de fondo"
        value={!!S.background2}
        onChange={(v) => set('background2', v ? '#050507' : '')}
      />
      {S.background2 && (
        <Field label="Color inferior del degradado" group>
          <ColorSwatches colors={BACKGROUND_COLORS} value={S.background2} onChange={(v) => set('background2', v)} />
        </Field>
      )}
      <Field label="Calles de fondo (automáticas desde tu GPX)" group>
        <Segmented value={S.streets} options={STREET_MODES} onChange={(v) => set('streets', v)} />
      </Field>
      {S.streets === 'osm' && <OsmStatus />}
      {S.streets !== 'off' && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Slider label={`Opacidad · ${pct(S.streetOpacity)}`} min={0.05} max={0.9} step={0.05} value={S.streetOpacity} onChange={(v) => set('streetOpacity', v)} />
            <Slider label={`Grosor · ${pct(S.streetWidth)}`} min={0.4} max={3} step={0.1} value={S.streetWidth} onChange={(v) => set('streetWidth', v)} />
          </div>
          <Field label="Color de las calles" group>
            <AutoColorSwatches colors={STREET_COLORS} value={S.streetColor} onChange={(v) => set('streetColor', v)} />
          </Field>
        </>
      )}
      <Toggle label="Trama decorativa de fondo" value={S.showPattern} onChange={(v) => set('showPattern', v)} />
      {S.showPattern && <Segmented value={S.pattern} options={PATTERNS} onChange={(v) => set('pattern', v)} />}
    </Section>
  );
}
