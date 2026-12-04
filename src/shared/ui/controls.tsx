import type { ReactNode } from 'react';
import { Icon } from './icons';
import { cx } from './cx';

/** Clases de un input de texto estándar. */
export const inputClass =
  'w-full bg-neutral-800/70 border border-white/10 rounded-md px-3 py-2 text-sm text-neutral-100 focus:outline-none focus:border-white/40 transition';

/** Sección plegable del panel lateral. */
export function Section({ index, title, open = true, children }: { index: string; title: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="border-b border-white/10">
      <summary className="flex items-center justify-between px-5 py-3.5 cursor-pointer list-none text-[11px] tracking-[.18em] uppercase text-neutral-400 hover:text-white select-none transition">
        <span>{index} · {title}</span>
        <Icon name="chevron" size={14} />
      </summary>
      <div className="px-5 pb-5 space-y-3.5">{children}</div>
    </details>
  );
}

/**
 * Etiqueta + control. Usa `group` cuando el contenido son varios botones
 * (si no, un clic en la etiqueta activaría el primer botón).
 */
export function Field({ label, group = false, children }: { label: ReactNode; group?: boolean; children: ReactNode }) {
  const Tag = group ? 'div' : 'label';
  return (
    <Tag className="block">
      <span className="block text-[11px] text-neutral-500 mb-1.5">{label}</span>
      {children}
    </Tag>
  );
}

/** Control segmentado (un botón por opción). */
export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) {
  return (
    <div className="flex gap-1 p-1 bg-neutral-800/70 rounded-lg">
      {options.map(([k, label]) => (
        <button
          key={k}
          type="button"
          onClick={() => onChange(k)}
          className={cx(
            'flex-1 py-1.5 text-xs rounded-md transition cursor-pointer',
            value === k ? 'bg-white text-black font-medium' : 'text-neutral-400 hover:text-white',
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** Interruptor on/off con etiqueta. */
export function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className="w-full flex items-center justify-between text-sm text-neutral-300 hover:text-white transition cursor-pointer"
    >
      <span>{label}</span>
      <span className={cx('w-9 h-5 rounded-full p-0.5 transition', value ? 'bg-[#ff5a47]' : 'bg-neutral-700')}>
        <span className={cx('block w-4 h-4 rounded-full bg-white transition-transform', value && 'translate-x-4')} />
      </span>
    </button>
  );
}

/** Slider con etiqueta que muestra el valor. */
export function Slider({ label, value, min, max, step, onChange }: { label: ReactNode; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <Field label={label}>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
    </Field>
  );
}
