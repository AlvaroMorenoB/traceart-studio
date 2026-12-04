import { useEffect } from 'react';
import { useEditorStore } from '@/features/editor/store';
import { useStreetsStore } from './store';

/** Descarga automáticamente las calles OSM cuando están activadas o cambia la ruta. */
export function useAutoLoadStreets() {
  const mode = useEditorStore((s) => s.settings.streets);
  const points = useEditorStore((s) => s.route.points);
  const load = useStreetsStore((s) => s.load);
  useEffect(() => {
    if (mode === 'osm') load(points);
  }, [mode, points, load]);
}
