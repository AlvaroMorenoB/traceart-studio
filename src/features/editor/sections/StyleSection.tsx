import { BACKGROUND_COLORS, PALETTES, ROUTE_COLORS, TEXT_COLORS, type PaletteKey } from '@/features/poster/catalog/colors';
import type { RouteColorMode } from '@/features/poster/types';
import { AutoColorSwatches, ColorSwatches } from '@/shared/ui/ColorSwatches';
import { Field, Section, Segmented, Slider } from '@/shared/ui/controls';
import { cx } from '@/shared/ui/cx';
import { useEditorStore } from '../store';
import type { SectionProps } from './types';

const COLOR_MODES: [RouteColorMode, string][] = [
  ['solid', 'Sólido'],
  ['pace', 'Por Ritmo'],
  ['ele', 'Por Altitud'],
];

export function StyleSection({ index }: SectionProps) {
  const S = useEditorStore((s) => s.settings);
  const set = useEditorStore((s) => s.setSetting);
  return (
    <Section index={index} title="Estilo visual y colores">
      <Field label="Color de fondo" group>
        <ColorSwatches colors={BACKGROUND_COLORS} value={S.background} onChange={(v) => set('background', v)} />
      </Field>
      <Field label="Color de la ruta" group>
        <Segmented value={S.routeColorMode} options={COLOR_MODES} onChange={(v) => set('routeColorMode', v)} />
      </Field>
      {S.routeColorMode === 'solid' ? (
        <ColorSwatches colors={ROUTE_COLORS} value={S.routeColor} onChange={(v) => set('routeColor', v)} />
      ) : (
        <div className="grid grid-cols-3 gap-1.5">
          {Object.entries(PALETTES).map(([name, stops]) => (
            <button
              key={name}
              type="button"
              onClick={() => set('palette', name as PaletteKey)}
              className={cx(
                'rounded-md p-1.5 text-[10px] transition cursor-pointer',
                S.palette === name ? 'bg-white/20 ring-1 ring-white/50' : 'hover:bg-white/10',
              )}
            >
              <div className="h-2.5 rounded" style={{ background: `linear-gradient(90deg,${stops.join(',')})` }} />
              <div className="mt-1 text-neutral-300">{name}</div>
            </button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Slider label={`Grosor · ${S.lineWidth} px`} min={1} max={8} step={0.5} value={S.lineWidth} onChange={(v) => set('lineWidth', v)} />
        <Slider label={`Suavizado · ${S.smoothing}`} min={0} max={12} step={1} value={S.smoothing} onChange={(v) => set('smoothing', v)} />
      </div>
      <Field label="Color de texto" group>
        <AutoColorSwatches colors={TEXT_COLORS} value={S.textColor} onChange={(v) => set('textColor', v)} />
      </Field>
    </Section>
  );
}
