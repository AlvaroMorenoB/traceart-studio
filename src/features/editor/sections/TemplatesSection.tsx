import { useMemo } from 'react';
import { TEMPLATES } from '@/features/templates/catalog';
import { TemplateThumb } from '@/features/templates/TemplateThumb';
import { buildThumbnailRoute } from '@/features/templates/thumbnail';
import { Section } from '@/shared/ui/controls';
import { useEditorStore } from '../store';

export function TemplatesSection() {
  const points = useEditorStore((s) => s.route.points);
  const activeId = useEditorStore((s) => s.activeTemplateId);
  const applyTemplate = useEditorStore((s) => s.applyTemplate);
  const thumbRoute = useMemo(() => buildThumbnailRoute(points), [points]);

  return (
    <Section index="★" title="Plantillas con vista previa">
      <div className="grid grid-cols-3 gap-2">
        {TEMPLATES.map((t) => (
          <TemplateThumb key={t.id} template={t} active={activeId === t.id} route={thumbRoute} onClick={() => applyTemplate(t)} />
        ))}
      </div>
    </Section>
  );
}
