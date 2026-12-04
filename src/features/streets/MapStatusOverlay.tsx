import { useEffect, useState } from 'react';
import { useEditorStore } from '@/features/editor/store';
import { Icon } from '@/shared/ui/icons';
import { MAX_ATTEMPTS, useStreetsStore } from './store';
import { useMapStatus } from './useMapStatus';

function useElapsedSeconds(since: number | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (since == null) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [since]);
  return since == null ? 0 : Math.max(0, Math.floor((now - since) / 1000));
}

/** true solo si `flag` lleva activo más de `delayMs` (evita parpadeos en cargas rápidas). */
function useDelayedFlag(flag: boolean, delayMs: number) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!flag) {
      setOn(false);
      return;
    }
    const id = setTimeout(() => setOn(true), delayMs);
    return () => clearTimeout(id);
  }, [flag, delayMs]);
  return flag && on;
}

/**
 * Capa sobre el póster que avisa de que el mapa de calles se está cargando
 * (o de que ha fallado), para que nadie se quede con el póster sin calles.
 */
export function MapStatusOverlay() {
  const { loading, failed } = useMapStatus();
  const since = useStreetsStore((s) => s.loadingSince);
  const attempt = useStreetsStore((s) => s.attempt);
  const load = useStreetsStore((s) => s.load);
  const route = useEditorStore((s) => s.route);
  const elapsed = useElapsedSeconds(loading ? since : null);
  const showLoading = useDelayedFlag(loading, 300);

  if (showLoading) {
    return (
      <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/45 backdrop-blur-[3px] animate-[fadeIn_.25s_ease-out]">
        <div role="status" aria-live="polite" className="w-[88%] max-w-[300px] rounded-xl border border-white/10 bg-neutral-900/95 px-4 py-4 sm:px-5 sm:py-5 text-center shadow-2xl">
          <div className="mx-auto mb-3 h-10 w-10 rounded-full border-[3px] border-white/15 border-t-[#ff5a47] animate-spin" />
          <div className="text-sm font-semibold text-white">Dibujando el mapa de tu ruta</div>
          <div className="mt-1 text-xs text-neutral-400">
            {attempt > 1
              ? 'Los servidores de mapas van lentos, seguimos intentándolo…'
              : 'Descargando las calles reales de OpenStreetMap…'}
          </div>
          <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-1/3 rounded-full bg-[#ff5a47] animate-[indeterminate_1.4s_ease-in-out_infinite]" />
          </div>
          <div className="mt-2 text-[11px] text-neutral-500">
            {elapsed < 4 ? 'Suele tardar unos segundos' : `${elapsed} s · ¡Merece la pena esperar!`}
            {attempt > 1 && ` · intento ${attempt} de ${MAX_ATTEMPTS}`}
          </div>
        </div>
      </div>
    );
  }

  if (failed) {
    return (
      <div className="absolute inset-x-0 top-[22%] z-10 flex justify-center px-4">
        <div role="alert" className="flex items-center gap-3 rounded-lg border border-red-500/30 bg-neutral-900/95 px-3 py-2 text-xs text-neutral-200 shadow-xl">
          <span>Los servidores de mapas están saturados.</span>
          <button
            type="button"
            onClick={() => load(route, true)}
            className="flex items-center gap-1.5 rounded-md bg-[#ff5a47] px-2.5 py-1 font-medium text-white transition hover:bg-[#ff6f5e] cursor-pointer"
          >
            <Icon name="refresh" size={12} />
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return null;
}
