import { BrandLogo } from '@/shared/brand/BrandLogo';
import { LOGO } from '@/shared/brand/logo';
import { cx } from '@/shared/ui/cx';
import { APP_CONFIG } from './config';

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
      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-white/10 text-neutral-300">
        {APP_CONFIG.version}
      </span>
    </header>
  );
}
