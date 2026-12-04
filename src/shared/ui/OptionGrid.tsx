import type { ReactNode } from 'react';
import { cx } from './cx';

export interface GridOption<T extends string> {
  value: T;
  /** Contenido visual del botón (muestra, icono…). */
  preview: ReactNode;
  label: string;
  hint?: string;
}

/** Rejilla de opciones visuales (tipografías, formatos…). */
export function OptionGrid<T extends string>({
  value,
  options,
  onChange,
  columns = 3,
}: {
  value: T;
  options: readonly GridOption<T>[];
  onChange: (v: T) => void;
  columns?: 2 | 3 | 4;
}) {
  return (
    <div className={cx('grid gap-1.5', columns === 2 ? 'grid-cols-2' : columns === 4 ? 'grid-cols-4' : 'grid-cols-3')}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          title={o.hint ? `${o.label} · ${o.hint}` : o.label}
          className={cx(
            'flex flex-col items-center justify-center gap-1 rounded-md border px-1 py-2 transition cursor-pointer',
            value === o.value ? 'border-white/60 bg-white/15 text-white' : 'border-white/10 text-neutral-400 hover:border-white/30 hover:text-white',
          )}
        >
          {o.preview}
          <span className="text-[10px] leading-none">{o.label}</span>
          {o.hint && <span className="text-[9px] leading-none text-neutral-500">{o.hint}</span>}
        </button>
      ))}
    </div>
  );
}
