import { FORMATS, type FormatKey } from '@/features/poster/catalog/formats';
import type { FrameStyle, MapShape } from '@/features/poster/types';
import { Field, Section, Segmented, Slider } from '@/shared/ui/controls';
import { OptionGrid } from '@/shared/ui/OptionGrid';
import { useEditorStore } from '../store';
import type { SectionProps } from './types';

/** Silueta proporcional del formato (máx. 22 px de lado). */
function AspectIcon({ w, h }: { w: number; h: number }) {
  const k = 22 / Math.max(w, h);
  return <span className="block rounded-[2px] border border-current" style={{ width: w * k, height: h * k }} />;
}

const FORMAT_OPTIONS = (Object.keys(FORMATS) as FormatKey[]).map((k) => ({
  value: k,
  label: FORMATS[k].label,
  hint: FORMATS[k].hint,
  preview: <AspectIcon w={FORMATS[k].size[0]} h={FORMATS[k].size[1]} />,
}));
const SHAPES: [MapShape, string][] = [['rect', 'Rectángulo'], ['rounded', 'Redondeado'], ['circle', 'Círculo']];
const FRAMES: [FrameStyle, string][] = [['none', 'Sin marco'], ['line', 'Línea'], ['double', 'Doble']];

export function LayoutSection({ index, defaultOpen }: SectionProps) {
  const S = useEditorStore((s) => s.settings);
  const set = useEditorStore((s) => s.setSetting);
  return (
    <Section index={index} title="Formato y composición" open={defaultOpen}>
      <Field label="Formato" group>
        <OptionGrid value={S.format} options={FORMAT_OPTIONS} onChange={(v) => set('format', v)} columns={4} />
      </Field>
      <Field label="Forma del mapa" group>
        <Segmented value={S.mapShape} options={SHAPES} onChange={(v) => set('mapShape', v)} />
      </Field>
      <Field label="Marco" group>
        <Segmented value={S.frame} options={FRAMES} onChange={(v) => set('frame', v)} />
      </Field>
      <Slider label={`Márgenes · ${Math.round(S.margin * 100)}%`} min={0.5} max={1.8} step={0.05} value={S.margin} onChange={(v) => set('margin', v)} />
    </Section>
  );
}
