import { memo, useMemo } from 'react';
import { DEFAULT_FRAMING } from '@/features/poster/defaults';
import { PosterSvg } from '@/features/poster/components/PosterSvg';
import { buildPosterModel } from '@/features/poster/model';
import type { PosterSettings } from '@/features/poster/types';
import type { StreetWay } from '@/features/streets/types';
import { canvasMeasurer } from '@/shared/lib/text';
import { cx } from '@/shared/ui/cx';
import type { Template } from './catalog';
import { thumbnailSmoothing, type ThumbnailData } from './thumbnail';

/** Lo que la miniatura toma del diseño actual del usuario (sus textos y métricas). */
export type ThumbContent = Pick<
  PosterSettings,
  'title' | 'subtitle' | 'date' | 'coords' | 'athleteName' | 'bibNumber' | 'statDistance' | 'statTime' | 'statPace' | 'statElevation' | 'showBranding'
>;

interface Props {
  template: Template;
  active: boolean;
  content: ThumbContent;
  data: ThumbnailData;
  ways: readonly StreetWay[] | null;
  /** Cambia cuando cargan las fuentes, para volver a medir los textos. */
  fontsVersion: number;
  /** Función estable (se le pasa la plantilla) para no redibujar las miniaturas sin motivo. */
  onSelect: (template: Template) => void;
}

/** Miniatura de una plantilla: el póster real, con la ruta y los textos del usuario. */
export const TemplateThumb = memo(function TemplateThumb({ template, active, content, data, ways, fontsVersion, onSelect }: Props) {
  const model = useMemo(
    () =>
      buildPosterModel({
        settings: {
          ...template.style,
          ...DEFAULT_FRAMING,
          ...content,
          smoothing: thumbnailSmoothing(template.style.smoothing, data.step),
        },
        points: data.points,
        analysis: data.analysis,
        osmWays: ways,
        measure: canvasMeasurer,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [template, content, data, ways, fontsVersion],
  );
  const { W, H } = model.layout;
  const portrait = H >= W;

  return (
    <button
      type="button"
      onClick={() => onSelect(template)}
      title={`${template.name} — ${template.description}`}
      className={cx(
        'group rounded-lg overflow-hidden border transition text-left cursor-pointer flex flex-col bg-[#17181b]',
        active ? 'border-white ring-2 ring-[#ff5a47]' : 'border-white/10 hover:border-white/40',
      )}
    >
      {/* El póster con sus proporciones reales, "colgado" sobre una pared neutra como en la vista previa. */}
      <div className="w-full h-32 flex items-center justify-center p-2">
        <div
          className="shadow-[0_4px_12px_rgba(0,0,0,0.55)] transition-transform group-hover:scale-[1.03]"
          style={{ aspectRatio: `${W}/${H}`, height: portrait ? '100%' : 'auto', width: portrait ? 'auto' : '100%' }}
        >
          <PosterSvg model={model} />
        </div>
      </div>
      <div className="px-2 py-1.5 text-[10px] font-medium leading-tight truncate border-t border-white/5 text-neutral-300 group-hover:text-white">
        {template.name}
      </div>
    </button>
  );
});
