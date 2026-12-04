import type { PosterSettings } from '@/features/poster/types';
import { Field, inputClass, Section, Toggle } from '@/shared/ui/controls';
import { useEditorStore } from '../store';
import type { SectionProps } from './types';

type TextKey = keyof Pick<PosterSettings, 'title' | 'subtitle' | 'date' | 'coords' | 'athleteName' | 'bibNumber'>;

function TextInput({ field, label, placeholder, inputMode }: { field: TextKey; label: string; placeholder?: string; inputMode?: 'text' | 'numeric' }) {
  const value = useEditorStore((s) => s.settings[field]);
  const setSetting = useEditorStore((s) => s.setSetting);
  return (
    <Field label={label}>
      <input
        className={inputClass}
        value={value}
        placeholder={placeholder}
        inputMode={inputMode}
        onChange={(e) => setSetting(field, e.target.value)}
      />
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

      {/* Personalización del corredor: lo que convierte el póster en "el tuyo". */}
      <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3 space-y-2.5">
        <div className="text-[11px] text-neutral-300">
          <span className="font-medium text-white">Hazlo tuyo</span> · añade tu nombre y el dorsal con el que corriste
        </div>
        <div className="grid grid-cols-[1fr_90px] gap-2">
          <TextInput field="athleteName" label="Tu nombre" placeholder="Ej.: Álvaro Moreno" />
          <TextInput field="bibNumber" label="Dorsal" placeholder="Ej.: 1234" inputMode="numeric" />
        </div>
        <div className="text-[10px] text-neutral-500">Aparecerá bajo el subtítulo. Déjalo vacío si no lo quieres.</div>
      </div>

      <Toggle label="Todo en mayúsculas" value={uppercase} onChange={(v) => set('uppercase', v)} />
    </Section>
  );
}
