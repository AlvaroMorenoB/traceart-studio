import type { PosterSettings } from '@/features/poster/types';
import { Field, inputClass, Section, Toggle } from '@/shared/ui/controls';
import { useEditorStore } from '../store';
import type { SectionProps } from './types';

type TextKey = keyof Pick<PosterSettings, 'title' | 'subtitle' | 'date' | 'coords'>;

function TextInput({ field, label }: { field: TextKey; label: string }) {
  const value = useEditorStore((s) => s.settings[field]);
  const setSetting = useEditorStore((s) => s.setSetting);
  return (
    <Field label={label}>
      <input className={inputClass} value={value} onChange={(e) => setSetting(field, e.target.value)} />
    </Field>
  );
}

export function TextSection({ index, defaultOpen }: SectionProps) {
  const uppercase = useEditorStore((s) => s.settings.uppercase);
  const set = useEditorStore((s) => s.setSetting);
  return (
    <Section index={index} title="Textos" open={defaultOpen}>
      <TextInput field="title" label="Título principal" />
      <TextInput field="subtitle" label="Subtítulo / ubicación" />
      <div className="grid grid-cols-2 gap-2">
        <TextInput field="date" label="Fecha" />
        <TextInput field="coords" label="Coordenadas" />
      </div>
      <Toggle label="Todo en mayúsculas" value={uppercase} onChange={(v) => set('uppercase', v)} />
    </Section>
  );
}
