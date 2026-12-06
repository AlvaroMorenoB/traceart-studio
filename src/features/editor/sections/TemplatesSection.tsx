import { useDeferredValue, useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { FONT_PRELOAD } from '@/features/poster/catalog/fonts';
import { withRaceResult } from '@/features/route/analyze';
import { useStreetsStore } from '@/features/streets/store';
import { TEMPLATES } from '@/features/templates/catalog';
import { TemplateThumb, type ThumbContent } from '@/features/templates/TemplateThumb';
import { buildThumbnailData, thumbnailWays } from '@/features/templates/thumbnail';
import { useFontsReady } from '@/shared/lib/useFontsReady';
import { Section } from '@/shared/ui/controls';
import { useEditorStore } from '../store';
import type { SectionProps } from './types';

export function TemplatesSection({ index, defaultOpen }: SectionProps) {
  const route = useEditorStore((s) => s.route);
  const finishTime = useEditorStore((s) => s.finishTime);
  const activeId = useEditorStore((s) => s.activeTemplateId);
  const applyTemplate = useEditorStore((s) => s.applyTemplate);
  const osmWays = useStreetsStore((s) => s.ways);
  const fontsVersion = useFontsReady(FONT_PRELOAD);

  const data = useMemo(() => {
    const d = buildThumbnailData(route.points);
    return { ...d, analysis: withRaceResult(d.analysis, route, finishTime) };
  }, [route, finishTime]);
  const ways = useMemo(() => thumbnailWays(osmWays), [osmWays]);
  // Solo los textos y métricas del usuario afectan a las miniaturas (no el resto de ajustes):
  // nos suscribimos únicamente a ellos para no redibujar 16 pósters en cada cambio.
  const liveContent = useEditorStore(
    useShallow(
      (s): ThumbContent => ({
        title: s.settings.title, subtitle: s.settings.subtitle, date: s.settings.date, coords: s.settings.coords,
        athleteName: s.settings.athleteName, bibNumber: s.settings.bibNumber,
        statDistance: s.settings.statDistance, statTime: s.settings.statTime, statPace: s.settings.statPace,
        statElevation: s.settings.statElevation, showBranding: s.settings.showBranding,
      }),
    ),
  );

  // Las miniaturas se actualizan con prioridad baja: escribir el título no se nota más lento.
  const content = useDeferredValue(liveContent);

  return (
    <Section index={index} title="Plantillas" open={defaultOpen}>
      <p className="text-[11px] text-neutral-500 -mt-1">Pulsa una para aplicarla; después puedes ajustar cualquier detalle.</p>
      <div className="grid grid-cols-3 gap-2">
        {TEMPLATES.map((t) => (
          <TemplateThumb
            key={t.id}
            template={t}
            active={activeId === t.id}
            content={content}
            data={data}
            ways={ways}
            fontsVersion={fontsVersion}
            onSelect={applyTemplate}
          />
        ))}
      </div>
    </Section>
  );
}
