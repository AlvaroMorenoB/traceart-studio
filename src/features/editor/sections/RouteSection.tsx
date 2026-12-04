import { PALETTES, ROUTE_COLORS, type PaletteKey } from '@/features/poster/catalog/colors';
import type { RouteColorMode, RouteEffect } from '@/features/poster/types';
import { ColorSwatches } from '@/shared/ui/ColorSwatches';
import { Field, Section, Segmented, Slider, Toggle } from '@/shared/ui/controls';
import { cx } from '@/shared/ui/cx';
import { Icon } from '@/shared/ui/icons';
import { useEditorStore } from '../store';
import type { SectionProps } from './types';

const COLOR_MODES: [RouteColorMode, string][] = [['solid', 'Sólido'], ['pace', 'Por ritmo'], ['ele', 'Por altitud']];
const EFFECTS: [RouteEffect, string][] = [['none', 'Ninguno'], ['glow', 'Brillo neón'], ['outline', 'Contorno']];
const pct = (v: number) => `${Math.round(v * 100)}%`;
const signedPct = (v: number) => `${v > 0 ? '+' : ''}${Math.round(v * 100)}%`;

export function RouteSection({ index, defaultOpen }: SectionProps) {
  const S = useEditorStore((s) => s.settings);
  const set = useEditorStore((s) => s.setSetting);
  const resetFraming = useEditorStore((s) => s.resetFraming);
  const framed = S.zoom !== 1 || S.offsetX !== 0 || S.offsetY !== 0 || S.rotation !== 0;

  return (
    <Section index={index} title="Recorrido" open={defaultOpen}>
      <Slider label={`Tamaño del recorrido · ${pct(S.zoom)}`} min={0.15} max={2.5} step={0.05} value={S.zoom} onChange={(v) => set('zoom', v)} />
      <div className="grid grid-cols-2 gap-3">
        <Slider label={`Mover ↔ · ${signedPct(S.offsetX)}`} min={-0.5} max={0.5} step={0.01} value={S.offsetX} onChange={(v) => set('offsetX', v)} />
        <Slider label={`Mover ↕ · ${signedPct(S.offsetY)}`} min={-0.5} max={0.5} step={0.01} value={S.offsetY} onChange={(v) => set('offsetY', v)} />
      </div>
      <Slider label={`Rotación · ${S.rotation}°`} min={-180} max={180} step={5} value={S.rotation} onChange={(v) => set('rotation', v)} />
      <button
        type="button"
        onClick={resetFraming}
        disabled={!framed}
        className={cx(
          'w-full flex items-center justify-center gap-2 py-1.5 text-xs rounded-md bg-neutral-800 transition',
          framed ? 'hover:bg-neutral-700 cursor-pointer' : 'opacity-40 cursor-not-allowed',
        )}
      >
        <Icon name="fit" size={12} />
        Recentrar recorrido
      </button>

      <Field label="Color del recorrido" group>
        <Segmented value={S.routeColorMode} options={COLOR_MODES} onChange={(v) => set('routeColorMode', v)} />
      </Field>
      {S.routeColorMode === 'solid' ? (
        <ColorSwatches colors={ROUTE_COLORS} value={S.routeColor} onChange={(v) => set('routeColor', v)} />
      ) : (
        <div className="grid grid-cols-4 gap-1.5">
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
              <div className="mt-1 text-neutral-300 truncate">{name}</div>
            </button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Slider label={`Grosor · ${S.lineWidth} px`} min={1} max={10} step={0.5} value={S.lineWidth} onChange={(v) => set('lineWidth', v)} />
        <Slider label={`Suavizado · ${S.smoothing}`} min={0} max={20} step={1} value={S.smoothing} onChange={(v) => set('smoothing', v)} />
      </div>
      <Field label="Efecto" group>
        <Segmented value={S.routeEffect} options={EFFECTS} onChange={(v) => set('routeEffect', v)} />
      </Field>
      <Toggle label="Marcadores de salida y meta" value={S.showMarkers} onChange={(v) => set('showMarkers', v)} />
    </Section>
  );
}
