import { useState, type RefObject } from 'react';
import { EXPORT_SIZES, exportScale, pxToCm, type ExportSizeKey } from '@/features/poster/catalog/formats';
import { downloadPng, downloadSvg } from '@/features/export/exportPoster';
import { useMapStatus } from '@/features/streets/useMapStatus';
import { track } from '@/shared/lib/analytics';
import { Field, Section } from '@/shared/ui/controls';
import { cx } from '@/shared/ui/cx';
import { Icon } from '@/shared/ui/icons';
import { downloadMockup, useMockup } from '@/features/mockup/mockup';
import { buildShareLink } from '../persistence';
import { useEditorStore } from '../store';
import type { SectionProps } from './types';

interface Props extends SectionProps {
  svgRef: RefObject<SVGSVGElement>;
  width: number;
  height: number;
}

const SIZE_KEYS = Object.keys(EXPORT_SIZES) as ExportSizeKey[];
const cm = (px: number) => Math.round(pxToCm(px));

export function ExportSection({ index, svgRef, width, height }: Props) {
  const title = useEditorStore((s) => s.settings.title);
  const notice = useEditorStore((s) => s.notice);
  const showNotice = useEditorStore((s) => s.showNotice);
  // No dejamos exportar mientras el mapa se carga: saldría el póster sin calles.
  const { loading: mapLoading } = useMapStatus();

  const [size, setSize] = useState<ExportSizeKey>('print');
  const [busy, setBusy] = useState<'png' | 'svg' | 'wall' | null>(null);
  const isRace = useEditorStore((s) => !!s.route.race);
  const frame = useMockup((m) => m.frame);

  const scale = exportScale(width, height, size);
  const outW = Math.round(width * scale);
  const outH = Math.round(height * scale);

  const run = async (kind: 'png' | 'svg' | 'wall') => {
    const svg = svgRef.current;
    if (!svg || busy) return;
    setBusy(kind);
    try {
      const file =
        kind === 'png'
          ? await downloadPng(svg, width, height, title, size)
          : kind === 'svg'
            ? await downloadSvg(svg, width, height, title)
            : await downloadMockup(svg, width, height, title, frame);
      const { activeTemplateId, route } = useEditorStore.getState();
      track('descarga', {
        formato: kind === 'wall' ? 'mockup' : kind,
        medida: kind === 'png' ? size : kind === 'svg' ? 'vectorial' : `marco-${frame}`,
        plantilla: activeTemplateId ?? 'personalizada',
        ruta: route.race?.id ?? 'gpx-propio',
      });
      showNotice(`Descargado: ${file}`);
    } catch (e) {
      showNotice(e instanceof Error ? e.message : 'Error al exportar.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <Section index={index} title="Exportación">
      {mapLoading && (
        <div className="flex items-center gap-2 text-[11px] text-amber-300 bg-amber-950/30 border border-amber-400/20 rounded-md p-2.5">
          <span className="h-3 w-3 shrink-0 rounded-full border-2 border-amber-300/30 border-t-amber-300 animate-spin" />
          Espera a que cargue el mapa de calles para descargar tu póster completo.
        </div>
      )}
      <Field label="Tamaño del PNG" group>
        <div className="grid grid-cols-3 gap-1 p-1 bg-neutral-800/70 rounded-lg">
          {SIZE_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setSize(k)}
              className={cx(
                'flex flex-col items-center gap-0.5 py-1.5 px-1 rounded-md transition cursor-pointer',
                size === k ? 'bg-white text-black' : 'text-neutral-400 hover:text-white',
              )}
            >
              <span className="text-xs font-medium leading-tight">{EXPORT_SIZES[k].label}</span>
              <span className={cx('text-[9px] leading-tight', size === k ? 'text-neutral-600' : 'text-neutral-500')}>
                {EXPORT_SIZES[k].hint}
              </span>
            </button>
          ))}
        </div>
      </Field>
      <button
        type="button"
        onClick={() => run('png')}
        disabled={mapLoading}
        className={cx(
          'w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-md bg-[#ff5a47] text-white transition',
          mapLoading ? 'opacity-40 cursor-not-allowed' : 'hover:bg-[#ff6f5e] cursor-pointer',
        )}
      >
        <Icon name="download" />
        {busy === 'png' ? 'Preparando PNG…' : 'Descargar PNG'}
      </button>
      <div className="text-[11px] text-neutral-500 -mt-1.5 text-center">
        {outW} × {outH} px
        {size !== 'social' && ` · ${cm(outW)} × ${cm(outH)} cm a 300 ppp`}
      </div>
      <button
        type="button"
        onClick={() => run('svg')}
        disabled={mapLoading}
        className={cx(
          'w-full flex items-center justify-center gap-2 py-2.5 text-sm rounded-md bg-neutral-800 transition',
          mapLoading ? 'opacity-40 cursor-not-allowed' : 'hover:bg-neutral-700 cursor-pointer',
        )}
      >
        <Icon name="layers" />
        {busy === 'svg' ? 'Preparando SVG…' : 'Descargar SVG vectorial (cualquier tamaño)'}
      </button>
      <button
        type="button"
        onClick={() => run('wall')}
        disabled={mapLoading}
        className={cx(
          'w-full flex items-center justify-center gap-2 py-2.5 text-sm rounded-md bg-neutral-800 transition',
          mapLoading ? 'opacity-40 cursor-not-allowed' : 'hover:bg-neutral-700 cursor-pointer',
        )}
      >
        <Icon name="frame" />
        {busy === 'wall' ? 'Preparando imagen…' : 'Descargar imagen en la pared (redes)'}
      </button>
      <ShareButton isRace={isRace} onDone={showNotice} />
      <div className="text-[11px] text-neutral-500">Procesado 100% privado en tu navegador</div>
      {notice && <div className="text-xs text-emerald-400 font-medium">{notice}</div>}
    </Section>
  );
}

/** Copia un enlace con el diseño. Con una ruta propia solo comparte el estilo, nunca el recorrido. */
function ShareButton({ isRace, onDone }: { isRace: boolean; onDone: (msg: string) => void }) {
  const share = async () => {
    const { url, withRoute } = buildShareLink();
    track('enlace-creado', { tipo: withRoute ? 'carrera' : 'solo-estilo' });
    try {
      await navigator.clipboard.writeText(url);
      onDone(withRoute ? 'Enlace copiado: quien lo abra verá tu póster tal cual.' : 'Enlace copiado con el estilo de tu póster (sin tu ruta).');
    } catch {
      // Sin portapapeles (p. ej. sin permiso): se muestra para copiarlo a mano.
      window.prompt('Copia este enlace:', url);
    }
  };
  return (
    <div>
      <button
        type="button"
        onClick={share}
        className="w-full flex items-center justify-center gap-2 py-2.5 text-sm rounded-md bg-neutral-800 hover:bg-neutral-700 transition cursor-pointer"
      >
        <Icon name="link" />
        {isRace ? 'Copiar enlace del diseño' : 'Copiar enlace del estilo'}
      </button>
      {!isRace && (
        <p className="text-[11px] text-neutral-500 mt-1.5">
          Tu ruta no viaja en el enlace: así nunca compartes por dónde corres. Quien lo abra verá tu estilo con su propio recorrido.
        </p>
      )}
    </div>
  );
}
