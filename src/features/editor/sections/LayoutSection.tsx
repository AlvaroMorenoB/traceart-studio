import { FONTS, type FontKey } from '@/features/poster/catalog/fonts';
import { FORMATS, type FormatKey } from '@/features/poster/catalog/formats';
import { Section, Segmented, Slider } from '@/shared/ui/controls';
import { useEditorStore } from '../store';
import type { SectionProps } from './types';

const FONT_OPTIONS = Object.entries(FONTS).map(([k, f]) => [k as FontKey, f.label] as const);
const FORMAT_OPTIONS = Object.entries(FORMATS).map(([k, f]) => [k as FormatKey, f.label] as const);

export function LayoutSection({ index }: SectionProps) {
  const S = useEditorStore((s) => s.settings);
  const set = useEditorStore((s) => s.setSetting);
  return (
    <Section index={index} title="Tipografía, formato y encuadre">
      <Segmented value={S.font} options={FONT_OPTIONS} onChange={(v) => set('font', v)} />
      <Segmented value={S.format} options={FORMAT_OPTIONS} onChange={(v) => set('format', v)} />
      <div className="grid grid-cols-2 gap-3 pt-1">
        <Slider label={`Rotación · ${S.rotation}°`} min={-180} max={180} step={5} value={S.rotation} onChange={(v) => set('rotation', v)} />
        <Slider
          label={`Zoom ruta · ${Math.round(S.zoom * 100)}%`}
          min={0.5}
          max={1.6}
          step={0.05}
          value={S.zoom}
          onChange={(v) => set('zoom', v)}
        />
      </div>
    </Section>
  );
}
