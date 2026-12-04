import type { RefObject } from 'react';
import { PNG_EXPORT_SCALE } from '@/features/poster/catalog/formats';
import { downloadPng, downloadSvg } from '@/features/export/exportPoster';
import { Section } from '@/shared/ui/controls';
import { Icon } from '@/shared/ui/icons';
import { useEditorStore } from '../store';

interface Props {
  svgRef: RefObject<SVGSVGElement>;
  width: number;
  height: number;
}

export function ExportSection({ svgRef, width, height }: Props) {
  const title = useEditorStore((s) => s.settings.title);
  const notice = useEditorStore((s) => s.notice);
  const showNotice = useEditorStore((s) => s.showNotice);

  const onPng = async () => {
    if (!svgRef.current) return;
    try {
      const file = await downloadPng(svgRef.current, width, height, title, PNG_EXPORT_SCALE);
      showNotice(`Descargado: ${file}`);
    } catch (e) {
      showNotice(e instanceof Error ? e.message : 'Error al exportar.');
    }
  };

  const onSvg = () => {
    if (!svgRef.current) return;
    showNotice(`Descargado: ${downloadSvg(svgRef.current, width, height, title)}`);
  };

  return (
    <Section index="6" title="Exportación">
      <button
        type="button"
        onClick={onPng}
        className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-md bg-[#ff5a47] hover:bg-[#ff6f5e] text-white transition cursor-pointer"
      >
        <Icon name="download" />
        Descargar PNG Alta Resolución ({PNG_EXPORT_SCALE}x)
      </button>
      <button
        type="button"
        onClick={onSvg}
        className="w-full flex items-center justify-center gap-2 py-2.5 text-sm rounded-md bg-neutral-800 hover:bg-neutral-700 transition cursor-pointer"
      >
        <Icon name="layers" />
        Descargar SVG Vectorial (Imprenta)
      </button>
      <div className="text-[11px] text-neutral-500">
        {width * PNG_EXPORT_SCALE} × {height * PNG_EXPORT_SCALE} px · Procesado 100% privado en tu navegador
      </div>
      {notice && <div className="text-xs text-emerald-400 font-medium">{notice}</div>}
    </Section>
  );
}
