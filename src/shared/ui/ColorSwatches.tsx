import { cx } from './cx';

/** Par [nombre, hex] para las muestras de color. */
export type NamedColor = readonly [name: string, hex: string];

/** Muestras de color + selector libre. */
export function ColorSwatches({ colors, value, onChange }: { colors: readonly NamedColor[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2 items-center">
      {colors.map(([name, c]) => (
        <button
          key={c}
          type="button"
          title={name}
          onClick={() => onChange(c)}
          className={cx('sw', value.toLowerCase() === c.toLowerCase() && 'on')}
          style={{ background: c }}
        />
      ))}
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} title="Color libre" />
    </div>
  );
}

/** Igual que ColorSwatches, con opción "Automático" (valor 'auto'). */
export function AutoColorSwatches({ colors, value, onChange }: { colors: readonly NamedColor[]; value: string; onChange: (v: string) => void }) {
  const isAuto = value === 'auto';
  return (
    <div className="space-y-2">
      <ColorSwatches colors={colors} value={isAuto ? '#888888' : value} onChange={onChange} />
      <button
        type="button"
        onClick={() => onChange('auto')}
        className={cx(
          'text-[11px] px-2 py-1 rounded transition cursor-pointer',
          isAuto ? 'bg-white text-black' : 'bg-neutral-800 text-neutral-400 hover:text-white',
        )}
      >
        Automático
      </button>
    </div>
  );
}
