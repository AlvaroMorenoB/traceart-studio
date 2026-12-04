import { useEditorStore } from '@/features/editor/store';
import { Icon } from '@/shared/ui/icons';
import { MAX_ATTEMPTS, useStreetsStore } from './store';
import { OSM_ATTRIBUTION, OSM_COPYRIGHT_URL } from './types';

/** Estado de la descarga de calles de OpenStreetMap, con botón de recarga y atribución. */
export function OsmStatus() {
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
