import { useEffect } from 'react';
import { useEditorStore } from '@/features/editor/store';
import { useStreetsStore } from './store';

/** Descarga automáticamente las calles OSM cuando están activadas o cambia la ruta. */
export function useAutoLoadStreets() {
  const mode = useEditorStore((s) => s.settings.streets);
  const route = useEditorStore((s) => s.route);
  const load = useStreetsStore((s) => s.load);
  useEffect(() => {
    if (mode === 'osm') load(route);
  }, [mode, route, load]);
}
