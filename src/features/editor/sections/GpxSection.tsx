import { useState } from 'react';
import { Icon } from '@/shared/ui/icons';
import { Section } from '@/shared/ui/controls';
import { cx } from '@/shared/ui/cx';
import { useEditorStore } from '../store';
import type { SectionProps } from './types';

export function GpxSection({ index, defaultOpen }: SectionProps) {
  const route = useEditorStore((s) => s.route);
  const error = useEditorStore((s) => s.error);
  const loadGpx = useEditorStore((s) => s.loadGpx);
  const loadDefaultRoute = useEditorStore((s) => s.loadDefaultRoute);
  const [drag, setDrag] = useState(false);

  const onFile = async (f?: File) => {
    if (f) loadGpx(await f.text(), f.name);
  };

  return (
    <Section index={index} title="Archivo GPX" open={defaultOpen}>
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
          'flex flex-col items-center gap-2 border border-dashed rounded-lg py-5 cursor-pointer text-center transition',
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
          accept=".gpx,.xml"
          className="hidden"
          onChange={(e) => {
            onFile(e.target.files?.[0]);
            e.target.value = ''; // permite volver a subir el mismo archivo
          }}
        />
      </label>
      <button
        type="button"
        onClick={loadDefaultRoute}
        className="w-full flex items-center justify-center gap-2 py-2 text-xs rounded-md bg-neutral-800 hover:bg-neutral-700 transition cursor-pointer"
      >
        <Icon name="play" size={12} />
        Restaurar Media Maratón de Madrid
      </button>
      {error && <div className="text-xs text-red-400 bg-red-950/40 border border-red-500/30 rounded p-2">{error}</div>}
      <div className="text-[11px] text-neutral-500 break-all">
        {route.fileName} · {route.points.length} puntos GPS
      </div>
    </Section>
  );
}
