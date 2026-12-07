import { useEffect, useState } from 'react';
import { RACES, type Race } from '@/features/races/catalog';
import { Icon } from '@/shared/ui/icons';
import { PRIVACY_TRIM_OPTIONS, type PrivacyTrim } from '@/features/route/privacy';
import { formatDuration, formatPace, parseDuration } from '@/shared/lib/format';
import { Field, inputClass, Section, Segmented } from '@/shared/ui/controls';
import { cx } from '@/shared/ui/cx';
import { StravaImport } from '@/features/strava/StravaImport';
import { useEditorStore } from '../store';
import type { SectionProps } from './types';

const COARSE_POINTER = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

const TRIM_OPTIONS = PRIVACY_TRIM_OPTIONS.map(
  (m) => [`${m}` as `${PrivacyTrim}`, m === 0 ? 'No' : m < 1000 ? `${m} m` : `${m / 1000} km`] as const,
);

export function GpxSection({ index, defaultOpen }: SectionProps) {
  const route = useEditorStore((s) => s.route);
  const error = useEditorStore((s) => s.error);
  const loadGpx = useEditorStore((s) => s.loadGpx);
  const privacyTrim = useEditorStore((s) => s.privacyTrim);
  const setPrivacyTrim = useEditorStore((s) => s.setPrivacyTrim);
  const [drag, setDrag] = useState(false);

  const onFile = async (f?: File) => {
    if (f) loadGpx(await f.text(), f.name);
  };

  return (
    <Section index={index} title="Tu carrera" open={defaultOpen}>
      <RacePicker />
      {route.race && <FinishTimeInput km={route.race.km} />}
      <div className="flex items-center gap-2 pt-1 text-[10px] uppercase tracking-wider text-neutral-600">
        <span className="h-px flex-1 bg-white/10" />o sube tu propia ruta<span className="h-px flex-1 bg-white/10" />
      </div>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          onFile(e.dataTransfer.files[0]);
        }}
        className={cx(
          'flex flex-col items-center gap-1.5 border border-dashed rounded-lg py-4 cursor-pointer text-center transition',
          drag ? 'border-[#ff5a47] bg-[#ff5a47]/10' : 'border-white/20 hover:border-white/40',
        )}
      >
        <Icon name="upload" size={20} />
        <span className="text-sm font-medium">
          <span className="lg:hidden">Toca para elegir tu .GPX</span>
          <span className="hidden lg:inline">Arrastra tu .GPX o haz clic</span>
        </span>
        <span className="text-[11px] text-neutral-500">Strava · Garmin · Adidas Running · Coros</span>
        <input
          type="file"
          // En móviles el filtro por extensión deja los .gpx en gris (iOS y algunos Android no
          // conocen el tipo), así que allí no se filtra: el parser avisa si el archivo no es GPX.
          accept={COARSE_POINTER ? undefined : '.gpx,.xml'}
          className="hidden"
          onChange={(e) => {
            onFile(e.target.files?.[0]);
            e.target.value = ''; // permite volver a subir el mismo archivo
          }}
        />
      </label>
      <StravaImport />
      {error && <div className="text-xs text-red-400 bg-red-950/40 border border-red-500/30 rounded p-2">{error}</div>}
      {!route.race && (
        <>
          <div className="text-[11px] text-neutral-500 break-all">
            {route.fileName} · {route.points.length} puntos GPS
          </div>
          <Field label="Privacidad · ocultar el inicio y el final" group>
            <Segmented<`${PrivacyTrim}`>
              value={`${privacyTrim}`}
              options={TRIM_OPTIONS}
              onChange={(v) => setPrivacyTrim(Number(v) as PrivacyTrim)}
            />
          </Field>
          <p className="text-[11px] text-neutral-500 -mt-2">
            Si sales de casa, oculta los primeros y últimos metros para que tu póster no muestre dónde vives. Los datos de la carrera no cambian.
          </p>
        </>
      )}
    </Section>
  );
}

/** Carreras precargadas: un toque y el póster ya tiene su recorrido. */
function RacePicker() {
  const activeId = useEditorStore((s) => s.route.race?.id ?? null);
  const loadingId = useEditorStore((s) => s.loadingRaceId);
  const loadRace = useEditorStore((s) => s.loadRace);
  return (
    <Field label="Elige tu carrera" group>
      <div className="flex flex-col gap-1">
        {RACES.map((r: Race) => {
          const active = activeId === r.id && !loadingId;
          const loading = loadingId === r.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => loadRace(r)}
              aria-pressed={active}
              className={cx(
                'flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left transition cursor-pointer',
                active ? 'bg-[#ff5a47]/15 ring-1 ring-[#ff5a47]/60' : 'bg-neutral-800/60 hover:bg-neutral-800',
              )}
            >
              <span
                className={cx(
                  'shrink-0 w-10 text-center text-[10px] font-semibold rounded py-0.5',
                  active ? 'bg-[#ff5a47] text-white' : 'bg-white/10 text-neutral-300',
                )}
              >
                {r.badge}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-xs font-medium truncate">{r.name}</span>
                <span className="block text-[11px] text-neutral-500 truncate">{r.city}</span>
              </span>
              {loading && (
                <span className="h-3 w-3 shrink-0 rounded-full border-2 border-white/20 border-t-white animate-spin" />
              )}
            </button>
          );
        })}
      </div>
    </Field>
  );
}

/** Tiempo final del corredor: con eso y la distancia oficial salen las estadísticas del póster. */
function FinishTimeInput({ km }: { km: number }) {
  const finishTime = useEditorStore((s) => s.finishTime);
  const setFinishTime = useEditorStore((s) => s.setFinishTime);
  const [text, setText] = useState(() => (finishTime ? formatDuration(finishTime) : ''));
  const parsed = parseDuration(text);
  const invalid = text.trim() !== '' && parsed == null;

  // Al cambiar de carrera llega un tiempo nuevo: lo mostramos.
  useEffect(() => {
    setText((t) => (parseDuration(t) === finishTime ? t : finishTime ? formatDuration(finishTime) : ''));
  }, [finishTime]);

  return (
    <Field label="Tu tiempo oficial">
      <input
        className={cx(inputClass, 'text-base font-medium tabular-nums', invalid && 'border-red-500/60 focus:border-red-500')}
        value={text}
        inputMode="numeric"
        placeholder="h:mm:ss"
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          setText(e.target.value);
          const v = parseDuration(e.target.value);
          if (v != null || e.target.value.trim() === '') setFinishTime(v);
        }}
      />
      <span className={cx('block text-[11px] mt-1', invalid ? 'text-red-400' : 'text-neutral-500')}>
        {invalid
          ? 'Escríbelo como h:mm:ss, por ejemplo 3:45:10'
          : parsed
            ? `Ritmo medio ${formatPace(parsed / 60 / km)} /km · el póster se actualiza al momento`
            : 'Escríbelo como h:mm:ss'}
      </span>
    </Field>
  );
}
