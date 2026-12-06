import { useEffect, useState } from 'react';
import { useEditorStore } from '@/features/editor/store';
import { Icon } from '@/shared/ui/icons';
import { useStreetsStore } from './store';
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
 * Aviso flotante, encima de la vista previa, de que el mapa de calles se está cargando
 * (o de que ha fallado). No tapa el póster ni bloquea nada: se puede seguir editando.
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
      <div className="pointer-events-none absolute inset-x-0 top-3 z-10 flex justify-center px-3">
        <div
          role="status"
          aria-live="polite"
          className="relative flex items-center gap-2.5 overflow-hidden rounded-full border border-white/10 bg-neutral-900/90 py-1.5 pl-2 pr-3.5 text-xs text-neutral-200 shadow-xl backdrop-blur animate-[fadeIn_.25s_ease-out]"
        >
          <span className="h-4 w-4 shrink-0 rounded-full border-2 border-white/15 border-t-[#ff5a47] animate-spin" />
          <span>
            <span className="font-medium text-white">Cargando las calles de tu mapa</span>
            <span className="text-neutral-400">
              {attempt > 1 ? ' · los servidores van lentos, seguimos intentándolo' : ' · puedes seguir editando'}
              {elapsed >= 4 && ` · ${elapsed} s`}
            </span>
          </span>
          <span className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden">
            <span className="block h-full w-1/3 bg-[#ff5a47] animate-[indeterminate_1.4s_ease-in-out_infinite]" />
          </span>
        </div>
      </div>
    );
  }

  if (failed) {
    return (
      <div className="absolute inset-x-0 top-3 z-10 flex justify-center px-3">
        <div role="alert" className="flex items-center gap-3 rounded-full border border-red-500/30 bg-neutral-900/95 py-1.5 pl-3.5 pr-1.5 text-xs text-neutral-200 shadow-xl">
          <span>No se han podido cargar las calles.</span>
          <button
            type="button"
            onClick={() => load(route, true)}
            className="flex items-center gap-1.5 rounded-full bg-[#ff5a47] px-2.5 py-1 font-medium text-white transition hover:bg-[#ff6f5e] cursor-pointer"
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
