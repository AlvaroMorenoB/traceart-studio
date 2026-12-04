import { Icon } from '@/shared/ui/icons';
import { cx } from '@/shared/ui/cx';

interface Props {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  canZoomIn: boolean;
  canZoomOut: boolean;
}

const btn = 'h-7 min-w-7 px-1.5 sm:h-8 sm:min-w-8 sm:px-2 flex items-center justify-center rounded-md text-neutral-300 transition';

/** Barra flotante de zoom de la vista previa. */
export function ZoomControls({ zoom, onZoomIn, onZoomOut, onReset, canZoomIn, canZoomOut }: Props) {
  return (
    <div
      role="toolbar"
      aria-label="Zoom de la vista previa"
      className="absolute bottom-2 right-2 sm:bottom-4 sm:right-4 z-30 flex items-center gap-0.5 rounded-lg border border-white/10 bg-neutral-900/80 p-0.5 sm:p-1 shadow-xl backdrop-blur"
    >
      <button
        type="button"
        onClick={onZoomOut}
        disabled={!canZoomOut}
        title="Alejar (−)"
        aria-label="Alejar"
        className={cx(btn, canZoomOut ? 'hover:bg-white/10 hover:text-white cursor-pointer' : 'opacity-35 cursor-not-allowed')}
      >
        <Icon name="zoomOut" size={16} />
      </button>
      <button
        type="button"
        onClick={onReset}
        title="Ajustar a la pantalla (0)"
        className={cx(btn, 'w-12 sm:w-14 text-[11px] sm:text-xs font-medium tabular-nums hover:bg-white/10 hover:text-white cursor-pointer')}
      >
        {Math.round(zoom * 100)}%
      </button>
      <button
        type="button"
        onClick={onZoomIn}
        disabled={!canZoomIn}
        title="Acercar (+)"
        aria-label="Acercar"
        className={cx(btn, canZoomIn ? 'hover:bg-white/10 hover:text-white cursor-pointer' : 'opacity-35 cursor-not-allowed')}
      >
        <Icon name="zoomIn" size={16} />
      </button>
      <div className="mx-0.5 h-5 w-px bg-white/10" />
      <button
        type="button"
        onClick={onReset}
        title="Ajustar a la pantalla (0)"
        aria-label="Ajustar a la pantalla"
        className={cx(btn, zoom !== 1 ? 'text-[#ff5a47] hover:bg-white/10 cursor-pointer' : 'hover:bg-white/10 hover:text-white cursor-pointer')}
      >
        <Icon name="fit" size={15} />
      </button>
    </div>
  );
}
