import { useState, type RefObject } from 'react';
import { PNG_EXPORT_SCALE } from '@/features/poster/catalog/formats';
import { downloadPng, downloadSvg } from '@/features/export/exportPoster';
import { useMapStatus } from '@/features/streets/useMapStatus';
import { Section } from '@/shared/ui/controls';
import { cx } from '@/shared/ui/cx';
import { Icon } from '@/shared/ui/icons';
import { useEditorStore } from '../store';
import type { SectionProps } from './types';

interface Props extends SectionProps {
  svgRef: RefObject<SVGSVGElement>;
  width: number;
  height: number;
}

export function ExportSection({ index, svgRef, width, height }: Props) {
  const title = useEditorStore((s) => s.settings.title);
  const notice = useEditorStore((s) => s.notice);
  const showNotice = useEditorStore((s) => s.showNotice);
  // No dejamos exportar mientras el mapa se carga: saldría el póster sin calles.
  const { loading: mapLoading } = useMapStatus();

  const [busy, setBusy] = useState<'png' | 'svg' | null>(null);

  const run = async (kind: 'png' | 'svg') => {
    const svg = svgRef.current;
    if (!svg || busy) return;
    setBusy(kind);
    try {
      const file =
        kind === 'png'
          ? await downloadPng(svg, width, height, title, PNG_EXPORT_SCALE)
          : await downloadSvg(svg, width, height, title);
      showNotice(`Descargado: ${file}`);
    } catch (e) {
      showNotice(e instanceof Error ? e.message : 'Error al exportar.');
    } finally {
      setBusy(null);
    }
  };
  const onPng = () => run('png');
  const onSvg = () => run('svg');

  return (
    <Section index={index} title="Exportación">
      {mapLoading && (
        <div className="flex items-center gap-2 text-[11px] text-amber-300 bg-amber-950/30 border border-amber-400/20 rounded-md p-2.5">
          <span className="h-3 w-3 shrink-0 rounded-full border-2 border-amber-300/30 border-t-amber-300 animate-spin" />
          Espera a que cargue el mapa de calles para descargar tu póster completo.
        </div>
      )}
      <button
        type="button"
        onClick={onPng}
        disabled={mapLoading}
        className={cx(
          'w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-md bg-[#ff5a47] text-white transition',
          mapLoading ? 'opacity-40 cursor-not-allowed' : 'hover:bg-[#ff6f5e] cursor-pointer',
        )}
      >
        <Icon name="download" />
        {busy === 'png' ? 'Preparando PNG…' : `Descargar PNG Alta Resolución (${PNG_EXPORT_SCALE}x)`}
      </button>
      <button
        type="button"
        onClick={onSvg}
        disabled={mapLoading}
        className={cx(
          'w-full flex items-center justify-center gap-2 py-2.5 text-sm rounded-md bg-neutral-800 transition',
          mapLoading ? 'opacity-40 cursor-not-allowed' : 'hover:bg-neutral-700 cursor-pointer',
        )}
      >
        <Icon name="layers" />
        {busy === 'svg' ? 'Preparando SVG…' : 'Descargar SVG Vectorial (Imprenta)'}
      </button>
      <div className="text-[11px] text-neutral-500">
        {width * PNG_EXPORT_SCALE} × {height * PNG_EXPORT_SCALE} px · Procesado 100% privado en tu navegador
      </div>
      {notice && <div className="text-xs text-emerald-400 font-medium">{notice}</div>}
    </Section>
  );
}
