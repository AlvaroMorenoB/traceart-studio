import { TEXT_COLORS } from '@/features/poster/catalog/colors';
import { FONTS, type FontKey } from '@/features/poster/catalog/fonts';
import type { HeaderPosition, TextAlign } from '@/features/poster/types';
import { AutoColorSwatches } from '@/shared/ui/ColorSwatches';
import { Field, Section, Segmented, Slider } from '@/shared/ui/controls';
import { OptionGrid } from '@/shared/ui/OptionGrid';
import { useEditorStore } from '../store';
import type { SectionProps } from './types';

const FONT_OPTIONS = (Object.keys(FONTS) as FontKey[]).map((k) => ({
  value: k,
  label: FONTS[k].label,
  preview: (
    <span className="text-xl leading-none" style={{ fontFamily: FONTS[k].family, fontWeight: FONTS[k].weight }}>
      Aa
    </span>
  ),
}));
const ALIGN: [TextAlign, string][] = [['left', 'Izquierda'], ['center', 'Centro'], ['right', 'Derecha']];
const POSITION: [HeaderPosition, string][] = [['top', 'Arriba del mapa'], ['bottom', 'Debajo del mapa']];
const pct = (v: number) => `${Math.round(v * 100)}%`;

export function TypographySection({ index, defaultOpen }: SectionProps) {
  const S = useEditorStore((s) => s.settings);
  const set = useEditorStore((s) => s.setSetting);
  return (
    <Section index={index} title="Tipografía y posición" open={defaultOpen}>
      <Field label="Tipografía" group>
        <OptionGrid value={S.font} options={FONT_OPTIONS} onChange={(v) => set('font', v)} />
      </Field>
      <Slider label={`Tamaño del título · ${pct(S.titleScale)}`} min={0.4} max={1.8} step={0.05} value={S.titleScale} onChange={(v) => set('titleScale', v)} />
      <Slider label={`Espaciado del título · ${pct(S.titleTracking)}`} min={0} max={1} step={0.05} value={S.titleTracking} onChange={(v) => set('titleTracking', v)} />
      <div className="grid grid-cols-2 gap-3">
        <Slider label={`Subtítulo · ${pct(S.subtitleScale)}`} min={0.5} max={2.2} step={0.05} value={S.subtitleScale} onChange={(v) => set('subtitleScale', v)} />
        <Slider label={`Pie · ${pct(S.footerScale)}`} min={0.6} max={1.8} step={0.05} value={S.footerScale} onChange={(v) => set('footerScale', v)} />
      </div>
      <Field label="Alineación" group>
        <Segmented value={S.textAlign} options={ALIGN} onChange={(v) => set('textAlign', v)} />
      </Field>
      <Field label="Posición del título" group>
        <Segmented value={S.headerPosition} options={POSITION} onChange={(v) => set('headerPosition', v)} />
      </Field>
      <Field label="Color del texto" group>
        <AutoColorSwatches colors={TEXT_COLORS} value={S.textColor} onChange={(v) => set('textColor', v)} />
      </Field>
      <Field label="Color del título" group>
        <AutoColorSwatches colors={TEXT_COLORS} value={S.titleColor} onChange={(v) => set('titleColor', v)} />
      </Field>
    </Section>
  );
}
