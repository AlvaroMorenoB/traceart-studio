import { Icon } from '@/shared/ui/icons';
import { useSharedDesign } from './persistence';

/** Aviso al abrir un diseño compartido: el propio sigue guardado y se puede recuperar. */
export function SharedDesignBanner() {
  const hasBackup = useSharedDesign((s) => s.hasBackup);
  const restoreBackup = useSharedDesign((s) => s.restoreBackup);
  const dismiss = useSharedDesign((s) => s.dismiss);
  if (!hasBackup) return null;
  return (
    <div className="mx-5 mt-4 flex items-start gap-2 rounded-md border border-[#ff5a47]/30 bg-[#ff5a47]/10 p-2.5 text-[11px] text-neutral-200">
      <span className="mt-0.5 shrink-0 text-[#ff5a47]">
        <Icon name="link" size={14} />
      </span>
      <span className="flex-1">
        Estás viendo un diseño compartido. Tu diseño anterior sigue guardado.{' '}
        <button type="button" onClick={restoreBackup} className="font-medium text-white underline underline-offset-2 cursor-pointer">
          Volver a mi diseño
        </button>
      </span>
      <button type="button" onClick={dismiss} aria-label="Cerrar aviso" className="shrink-0 text-neutral-400 hover:text-white cursor-pointer">
        <Icon name="x" size={14} />
      </button>
    </div>
  );
}
