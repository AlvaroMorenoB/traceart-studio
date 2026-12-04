import type { PosterSettings } from '@/features/poster/types';
import { Field, inputClass, Section } from '@/shared/ui/controls';
import { useEditorStore } from '../store';
import type { SectionProps } from './types';

type TextKey = keyof Pick<PosterSettings, 'title' | 'subtitle' | 'date' | 'coords'>;

function TextInput({ field, label, uppercase = true }: { field: TextKey; label: string; uppercase?: boolean }) {
  const value = useEditorStore((s) => s.settings[field]);
  const setSetting = useEditorStore((s) => s.setSetting);
  return (
    <Field label={label}>
      <input
        className={inputClass}
        value={value}
        onChange={(e) => setSetting(field, uppercase ? e.target.value.toUpperCase() : e.target.value)}
      />
    </Field>
  );
}

export function TextSection({ index }: SectionProps) {
  return (
    <Section index={index} title="Textos del póster">
      <TextInput field="title" label="Título principal" />
      <TextInput field="subtitle" label="Subtítulo / ubicación" />
      <div className="grid grid-cols-2 gap-2">
        <TextInput field="date" label="Fecha" />
        <TextInput field="coords" label="Coordenadas" uppercase={false} />
      </div>
    </Section>
  );
}
