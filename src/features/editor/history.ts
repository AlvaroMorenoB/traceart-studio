import { useEffect } from 'react';
import { create } from 'zustand';
import type { PosterSettings } from '@/features/poster/types';
import { useEditorStore } from './store';

/**
 * Deshacer / rehacer del diseño (ajustes, plantilla y tiempo).
 *
 * Los cambios seguidos (arrastrar un deslizador, escribir un título) se agrupan en
 * un solo paso: se guarda un punto de deshacer cuando hay un cambio tras una pausa.
 * Cambiar de recorrido vacía el historial: deshacer solo los textos de la ruta
 * anterior sin su recorrido dejaría un póster incoherente.
 */
interface Entry {
  settings: PosterSettings;
  activeTemplateId: string | null;
  finishTime: number | null;
}

const LIMIT = 100;
const GROUP_MS = 700;

interface HistoryState {
  past: Entry[];
  future: Entry[];
  undo: () => void;
  redo: () => void;
}

const current = (): Entry => {
  const { settings, activeTemplateId, finishTime } = useEditorStore.getState();
  return { settings, activeTemplateId, finishTime };
};

let applying = false;
const apply = (e: Entry) => {
  applying = true;
  useEditorStore.setState(e);
  applying = false;
};

export const useHistory = create<HistoryState>((set, get) => ({
  past: [],
  future: [],
  undo: () => {
    const { past, future } = get();
    const prev = past[past.length - 1];
    if (!prev) return;
    set({ past: past.slice(0, -1), future: [...future, current()] });
    apply(prev);
    lastChange = 0;
  },
  redo: () => {
    const { past, future } = get();
    const next = future[future.length - 1];
    if (!next) return;
    set({ past: [...past, current()], future: future.slice(0, -1) });
    apply(next);
    lastChange = 0;
  },
}));

let lastChange = 0;
let started = false;

export function startHistory() {
  if (started) return;
  started = true;
  useEditorStore.subscribe((s, prev) => {
    if (applying) return;
    if (s.route !== prev.route) {
      useHistory.setState({ past: [], future: [] });
      lastChange = 0;
      return;
    }
    if (s.settings === prev.settings && s.activeTemplateId === prev.activeTemplateId && s.finishTime === prev.finishTime) return;
    const now = Date.now();
    if (now - lastChange > GROUP_MS) {
      const entry: Entry = { settings: prev.settings, activeTemplateId: prev.activeTemplateId, finishTime: prev.finishTime };
      useHistory.setState((h) => ({ past: [...h.past, entry].slice(-LIMIT), future: [] }));
    } else if (useHistory.getState().future.length) {
      useHistory.setState({ future: [] });
    }
    lastChange = now;
  });
}

const isTextField = (el: Element | null) =>
  el instanceof HTMLTextAreaElement ||
  (el instanceof HTMLInputElement && !['range', 'checkbox', 'radio', 'button', 'color', 'file'].includes(el.type)) ||
  (el instanceof HTMLElement && el.isContentEditable);

/** ⌘Z / Ctrl+Z deshace; ⌘⇧Z / Ctrl+Y rehace. En un campo de texto se deja el deshacer del propio campo. */
export function useUndoShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey || isTextField(document.activeElement)) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        useHistory.getState().undo();
      } else if ((key === 'z' && e.shiftKey) || key === 'y') {
        e.preventDefault();
        useHistory.getState().redo();
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);
}
