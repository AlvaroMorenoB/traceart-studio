import { useEditorStore } from '@/features/editor/store';
import { useStreetsStore } from './store';

/** Estado del mapa de calles reales, para avisar al usuario mientras se carga. */
export function useMapStatus() {
  const mode = useEditorStore((s) => s.settings.streets);
  const loading = useStreetsStore((s) => s.loading);
  const error = useStreetsStore((s) => s.error);
  const active = mode === 'osm';
  return {
    /** El mapa real está activado pero aún no se ha dibujado. */
    loading: active && loading,
    /** Falló la descarga y no hay calles que mostrar. */
    failed: active && !loading && !!error,
  };
}
