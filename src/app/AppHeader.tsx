import { BrandLogo } from '@/shared/brand/BrandLogo';
import { LOGO } from '@/shared/brand/logo';
import { useHistory } from '@/features/editor/history';
import { cx } from '@/shared/ui/cx';
import { Icon } from '@/shared/ui/icons';
import { APP_CONFIG } from './config';

const IS_MAC = typeof navigator !== 'undefined' && /Mac|iP(hone|ad|od)/.test(navigator.platform);
const MOD = IS_MAC ? '⌘' : 'Ctrl+';

/** Botones de deshacer y rehacer. */
function UndoRedo() {
  const canUndo = useHistory((h) => h.past.length > 0);
  const canRedo = useHistory((h) => h.future.length > 0);
  const undo = useHistory((h) => h.undo);
  const redo = useHistory((h) => h.redo);
  const btn = (enabled: boolean) =>
    cx(
      'h-7 w-7 flex items-center justify-center rounded-md transition',
      enabled ? 'text-neutral-300 hover:bg-white/10 hover:text-white cursor-pointer' : 'text-neutral-600 cursor-not-allowed',
    );
  return (
    <div className="flex items-center gap-0.5">
      <button type="button" onClick={undo} disabled={!canUndo} className={btn(canUndo)} title={`Deshacer (${MOD}Z)`} aria-label="Deshacer">
        <Icon name="undo" size={15} />
      </button>
      <button
        type="button"
        onClick={redo}
        disabled={!canRedo}
        className={btn(canRedo)}
        title={`Rehacer (${IS_MAC ? '⌘⇧Z' : 'Ctrl+Y'})`}
        aria-label="Rehacer"
      >
        <Icon name="redo" size={15} />
      </button>
    </div>
  );
}

interface Props {
  /** Versión compacta (barra superior en móvil): logo más pequeño y sin eslogan. */
  compact?: boolean;
  className?: string;
}

/** Cabecera con el logo. En escritorio va dentro del panel; en móvil, arriba del todo. */
export function AppHeader({ compact = false, className }: Props) {
  return (
    <header
      className={cx(
        'border-b border-white/10 flex items-center justify-between bg-neutral-900/95 backdrop-blur',
        compact ? 'px-4 py-3' : 'px-5 py-5',
        className,
      )}
    >
      <div>
        <h1 className="text-white leading-none">
          <BrandLogo logo={LOGO} height={compact ? 18 : 22} ink="#ffffff" title={APP_CONFIG.name} />
        </h1>
        {!compact && <div className="text-xs text-neutral-500 mt-1.5">{APP_CONFIG.tagline}</div>}
      </div>
      <div className="flex items-center gap-2">
        <UndoRedo />
        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-white/10 text-neutral-300">
          {APP_CONFIG.version}
        </span>
      </div>
    </header>
  );
}
