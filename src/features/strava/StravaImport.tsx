import { useEffect, useState } from 'react';
import { cx } from '@/shared/ui/cx';
import { connectStrava, STRAVA_ENABLED, useStrava, type StravaActivity } from './strava';

/** Naranja de Strava (botón "Conectar con Strava" según su guía de marca). */
const STRAVA_ORANGE = '#FC5200';

const dateFmt = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
const SPORT: Record<string, string> = {
  Run: 'Carrera',
  TrailRun: 'Trail',
  Walk: 'Caminata',
  Hike: 'Senderismo',
  Ride: 'Bici',
  GravelRide: 'Gravel',
  MountainBikeRide: 'BTT',
  Swim: 'Natación',
};

/** Importar una actividad de Strava sin exportar el GPX a mano. */
export function StravaImport() {
  const connected = useStrava((s) => s.connected);
  const justConnected = useStrava((s) => s.justConnected);
  const error = useStrava((s) => s.error);
  const [open, setOpen] = useState(justConnected);
  useEffect(() => {
    if (justConnected) setOpen(true);
  }, [justConnected]);

  if (!STRAVA_ENABLED) return null;

  if (!connected) {
    return (
      <div className="space-y-2">
        <button
          type="button"
          onClick={connectStrava}
          className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-md text-white transition hover:brightness-110 cursor-pointer"
          style={{ background: STRAVA_ORANGE }}
        >
          Conectar con Strava
        </button>
        {error && <p className="text-xs text-red-400">{error}</p>}
      </div>
    );
  }
  return open ? <ActivityList onClose={() => setOpen(false)} /> : (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-md text-white transition hover:brightness-110 cursor-pointer"
      style={{ background: STRAVA_ORANGE }}
    >
      Elegir una actividad de Strava
    </button>
  );
}

function ActivityList({ onClose }: { onClose: () => void }) {
  const { athlete, activities, hasMore, loadingList, loadingId, error, page } = useStrava();
  const loadMore = useStrava((s) => s.loadMore);
  const importActivity = useStrava((s) => s.importActivity);
  const disconnect = useStrava((s) => s.disconnect);

  useEffect(() => {
    if (page === 0) loadMore();
  }, [page, loadMore]);

  const pick = async (a: StravaActivity) => {
    await importActivity(a);
    if (!useStrava.getState().error) onClose();
  };

  return (
    <div className="rounded-lg border border-white/10 bg-neutral-800/40">
      <div className="flex items-center justify-between px-2.5 py-2 border-b border-white/10 text-[11px]">
        <span className="text-neutral-300">
          <span className="font-semibold" style={{ color: STRAVA_ORANGE }}>Strava</span>
          {athlete ? ` · ${athlete}` : ''}
        </span>
        <span className="flex gap-3">
          <button type="button" onClick={onClose} className="text-neutral-400 hover:text-white cursor-pointer">Cerrar</button>
          <button type="button" onClick={disconnect} className="text-neutral-400 hover:text-white cursor-pointer">Desconectar</button>
        </span>
      </div>
      <div className="max-h-64 overflow-y-auto p-1">
        {activities.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => pick(a)}
            disabled={loadingId != null}
            className={cx(
              'w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md text-left transition',
              loadingId == null ? 'hover:bg-white/10 cursor-pointer' : 'cursor-wait',
              loadingId === a.id && 'bg-white/10',
            )}
          >
            <span className="flex-1 min-w-0">
              <span className="block text-xs font-medium truncate">{a.name}</span>
              <span className="block text-[11px] text-neutral-500 truncate">
                {SPORT[a.sport_type] ?? a.sport_type} · {dateFmt.format(new Date(a.start_date))}
              </span>
            </span>
            <span className="shrink-0 text-xs tabular-nums text-neutral-300">{(a.distance / 1000).toFixed(1)} km</span>
            {loadingId === a.id && (
              <span className="h-3 w-3 shrink-0 rounded-full border-2 border-white/20 border-t-white animate-spin" />
            )}
          </button>
        ))}
        {!loadingList && activities.length === 0 && !error && (
          <p className="px-2 py-3 text-[11px] text-neutral-500">No hay actividades con recorrido GPS.</p>
        )}
        {loadingList && <p className="px-2 py-2 text-[11px] text-neutral-500">Cargando actividades…</p>}
        {hasMore && !loadingList && activities.length > 0 && (
          <button type="button" onClick={loadMore} className="w-full py-1.5 text-[11px] text-neutral-400 hover:text-white cursor-pointer">
            Ver más
          </button>
        )}
      </div>
      {error && <p className="px-2.5 pb-2 text-xs text-red-400">{error}</p>}
    </div>
  );
}
