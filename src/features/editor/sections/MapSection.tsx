import { STREET_COLORS } from '@/features/poster/catalog/colors';
import { STAT_DEFS } from '@/features/poster/stats';
import type { BackgroundPattern, StreetsMode } from '@/features/poster/types';
import { MAX_ATTEMPTS, useStreetsStore } from '@/features/streets/store';
import { OSM_ATTRIBUTION, OSM_COPYRIGHT_URL } from '@/features/streets/types';
import { AutoColorSwatches } from '@/shared/ui/ColorSwatches';
import { Field, Section, Segmented, Slider, Toggle } from '@/shared/ui/controls';
import { cx } from '@/shared/ui/cx';
import { Icon } from '@/shared/ui/icons';
import { useEditorStore } from '../store';
import type { SectionProps } from './types';

const STREET_MODES: [StreetsMode, string][] = [
  ['off', 'Sin calles'],
  ['osm', 'Reales (OSM)'],
  ['gen', 'Abstractas'],
];
const PATTERNS: [BackgroundPattern, string][] = [
  ['topo', 'Topográfico'],
  ['grid', 'Cuadrícula'],
];

function OsmStatus() {
  const route = useEditorStore((s) => s.route);
  const ways = useStreetsStore((s) => s.ways);
  const loading = useStreetsStore((s) => s.loading);
  const attempt = useStreetsStore((s) => s.attempt);
  const error = useStreetsStore((s) => s.error);
  const load = useStreetsStore((s) => s.load);
  return (
    <>
      <div className="text-[11px] text-neutral-300 bg-neutral-800/80 border border-white/10 p-2.5 rounded-md flex items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <Icon name="map" size={14} />
          {loading ? (attempt > 1 ? `Reintentando (${attempt}/${MAX_ATTEMPTS})…` : 'Descargando calles de OpenStreetMap…') : ways ? `Calles reales cargadas (${ways.length} vías)` : 'Listo para descargar'}
        </span>
        {!loading && (
          <button
            type="button"
            onClick={() => load(route, true)}
            title="Recargar calles desde OpenStreetMap"
            className="p-1 rounded hover:bg-white/10 text-neutral-400 hover:text-white transition cursor-pointer"
          >
            <Icon name="refresh" size={13} />
          </button>
        )}
      </div>
      {error && <div className="text-xs text-red-400 bg-red-950/40 border border-red-500/30 rounded p-2">{error}</div>}
      <div className="text-[10px] text-neutral-500">
        Datos del mapa{' '}
        <a href={OSM_COPYRIGHT_URL} target="_blank" rel="noopener noreferrer" className="underline hover:text-neutral-300">
          {OSM_ATTRIBUTION}
        </a>{' '}
        · licencia ODbL. La atribución se incluye en el póster.
      </div>
    </>
  );
}

export function MapSection({ index }: SectionProps) {
  const S = useEditorStore((s) => s.settings);
  const set = useEditorStore((s) => s.setSetting);
  return (
    <Section index={index} title="Mapa, calles y métricas">
      <Field label="Calles de fondo (automáticas desde tu GPX)" group>
        <Segmented value={S.streets} options={STREET_MODES} onChange={(v) => set('streets', v)} />
      </Field>
      {S.streets === 'osm' && <OsmStatus />}
      {S.streets !== 'off' && (
        <>
          <Slider
            label={`Opacidad calles · ${Math.round(S.streetOpacity * 100)}%`}
            min={0.05}
            max={0.9}
            step={0.05}
            value={S.streetOpacity}
            onChange={(v) => set('streetOpacity', v)}
          />
          <Field label="Color de calles" group>
            <AutoColorSwatches colors={STREET_COLORS} value={S.streetColor} onChange={(v) => set('streetColor', v)} />
          </Field>
        </>
      )}
      <Toggle label="Trama técnica de fondo" value={S.showPattern} onChange={(v) => set('showPattern', v)} />
      {S.showPattern && <Segmented value={S.pattern} options={PATTERNS} onChange={(v) => set('pattern', v)} />}
      <Toggle label="Perfil de elevación" value={S.showElevation} onChange={(v) => set('showElevation', v)} />
      <Toggle label="Marcadores inicio / meta" value={S.showMarkers} onChange={(v) => set('showMarkers', v)} />
      <Toggle label="Barra de estadísticas" value={S.showStats} onChange={(v) => set('showStats', v)} />
      {S.showStats && (
        <div className="grid grid-cols-2 gap-1.5 pt-1 text-xs">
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
      )}
    </Section>
  );
}
