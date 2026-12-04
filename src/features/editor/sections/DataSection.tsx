import { STAT_DEFS } from '@/features/poster/stats';
import type { ElevationStyle, StatsStyle } from '@/features/poster/types';
import { Section, Segmented, Slider, Toggle } from '@/shared/ui/controls';
import { cx } from '@/shared/ui/cx';
import { useEditorStore } from '../store';
import type { SectionProps } from './types';

const ELEV_STYLES: [ElevationStyle, string][] = [['area', 'Relleno'], ['line', 'Solo línea']];
const STATS_STYLES: [StatsStyle, string][] = [['bar', 'Barra con columnas'], ['inline', 'Una línea discreta']];
const pct = (v: number) => `${Math.round(v * 100)}%`;

export function DataSection({ index, defaultOpen }: SectionProps) {
  const S = useEditorStore((s) => s.settings);
  const set = useEditorStore((s) => s.setSetting);
  return (
    <Section index={index} title="Datos de la carrera" open={defaultOpen}>
      <Toggle label="Perfil de elevación" value={S.showElevation} onChange={(v) => set('showElevation', v)} />
      {S.showElevation && (
        <div className="space-y-3 pl-3 border-l border-white/10">
          <Segmented value={S.elevationStyle} options={ELEV_STYLES} onChange={(v) => set('elevationStyle', v)} />
          <Slider label={`Altura del perfil · ${pct(S.elevationScale)}`} min={0.5} max={2.5} step={0.1} value={S.elevationScale} onChange={(v) => set('elevationScale', v)} />
          <Toggle label="Mostrar altitud mínima y máxima" value={S.elevationLabel} onChange={(v) => set('elevationLabel', v)} />
        </div>
      )}
      <Toggle label="Barra de estadísticas" value={S.showStats} onChange={(v) => set('showStats', v)} />
      {S.showStats && (
        <div className="space-y-3 pl-3 border-l border-white/10">
          <Segmented value={S.statsStyle} options={STATS_STYLES} onChange={(v) => set('statsStyle', v)} />
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            {STAT_DEFS.map(({ key, shortLabel }) => (
              <button
                key={key}
                type="button"
                onClick={() => set(key, !S[key])}
                className={cx(
                  'py-1.5 px-2 rounded border text-left transition cursor-pointer',
                  S[key] ? 'bg-white/10 border-white/30 text-white' : 'border-white/10 text-neutral-500',
                )}
              >
                {S[key] ? '✓ ' : '+ '}
                {shortLabel}
              </button>
            ))}
          </div>
          <Slider label={`Tamaño de los datos · ${pct(S.statsScale)}`} min={0.6} max={1.5} step={0.05} value={S.statsScale} onChange={(v) => set('statsScale', v)} />
        </div>
      )}
    </Section>
  );
}
