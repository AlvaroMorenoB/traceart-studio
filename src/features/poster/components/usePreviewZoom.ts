import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 4;
/** Niveles por los que saltan los botones + y −. */
const STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];

const clampZoom = (z: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));

interface Anchor {
  /** Punto del viewport (px) que debe quedar quieto al hacer zoom. */
  vx: number;
  vy: number;
  /** Ese mismo punto en coordenadas del contenido, antes del zoom. */
  cx: number;
  cy: number;
  from: number;
}

/**
 * Zoom de la vista previa del póster (1 = ajustado a la pantalla).
 * - Ctrl/Cmd + rueda o pellizco en trackpad: zoom hacia el cursor.
 * - Arrastrar con el ratón (o un dedo): desplazarse cuando está ampliado.
 * - Pellizco con dos dedos en móvil/tablet.
 * - Teclas + / − / 0 (fuera de campos de texto).
 */
export function usePreviewZoom(scrollRef: RefObject<HTMLDivElement>) {
  const [zoom, setZoomState] = useState(1);
  const zoomRef = useRef(1);
  const anchor = useRef<Anchor | null>(null);

  /** Cambia el zoom manteniendo fijo el punto (vx, vy) del viewport (por defecto, el centro). */
  const zoomTo = useCallback(
    (next: number, vx?: number, vy?: number) => {
      const el = scrollRef.current;
      const z = clampZoom(next);
      if (!el || z === zoomRef.current) return;
      const x = vx ?? el.clientWidth / 2;
      const y = vy ?? el.clientHeight / 2;
      anchor.current = { vx: x, vy: y, cx: el.scrollLeft + x, cy: el.scrollTop + y, from: zoomRef.current };
      zoomRef.current = z;
      setZoomState(z);
    },
    [scrollRef],
  );

  const zoomIn = useCallback(() => zoomTo(STEPS.find((s) => s > zoomRef.current + 1e-3) ?? MAX_ZOOM), [zoomTo]);
  const zoomOut = useCallback(() => zoomTo([...STEPS].reverse().find((s) => s < zoomRef.current - 1e-3) ?? MIN_ZOOM), [zoomTo]);
  const reset = useCallback(() => zoomTo(1), [zoomTo]);

  // Tras renderizar con el nuevo tamaño, recolocamos el scroll para que el ancla no se mueva.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    const a = anchor.current;
    if (!el || !a) return;
    const k = zoom / a.from;
    el.scrollLeft = a.cx * k - a.vx;
    el.scrollTop = a.cy * k - a.vy;
    anchor.current = null;
  }, [zoom, scrollRef]);

  // Ctrl/Cmd + rueda y pellizco (el navegador lo envía como wheel con ctrlKey).
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      zoomTo(zoomRef.current * Math.exp(-e.deltaY * 0.01), e.clientX - rect.left, e.clientY - rect.top);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [scrollRef, zoomTo]);

  // Pellizco con dos dedos (móvil/tablet). Con un dedo, el scroll nativo desplaza el póster.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let pinch: { dist: number; zoom: number } | null = null;
    const distance = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const start = (e: TouchEvent) => {
      if (e.touches.length === 2) pinch = { dist: distance(e.touches), zoom: zoomRef.current };
    };
    const move = (e: TouchEvent) => {
      if (!pinch || e.touches.length !== 2) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;
      zoomTo(pinch.zoom * (distance(e.touches) / pinch.dist), midX, midY);
    };
    const end = (e: TouchEvent) => {
      if (e.touches.length < 2) pinch = null;
    };
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: false });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
    return () => {
      el.removeEventListener('touchstart', start);
      el.removeEventListener('touchmove', move);
      el.removeEventListener('touchend', end);
      el.removeEventListener('touchcancel', end);
    };
  }, [scrollRef, zoomTo]);

  // Atajos de teclado.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      if (e.ctrlKey || e.metaKey || e.altKey || t?.closest('input, textarea, select, [contenteditable]')) return;
      if (e.key === '+' || e.key === '=') zoomIn();
      else if (e.key === '-') zoomOut();
      else if (e.key === '0') reset();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomIn, zoomOut, reset]);

  // Arrastrar para desplazarse.
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let last: { x: number; y: number } | null = null;
    const canPan = () => el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight;
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || e.pointerType === 'touch' || !canPan()) return;
      if ((e.target as HTMLElement).closest('button, a, input')) return;
      last = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
      setDragging(true);
    };
    const move = (e: PointerEvent) => {
      if (!last) return;
      el.scrollLeft -= e.clientX - last.x;
      el.scrollTop -= e.clientY - last.y;
      last = { x: e.clientX, y: e.clientY };
    };
    const up = () => {
      last = null;
      setDragging(false);
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
  }, [scrollRef]);

  return { zoom, zoomIn, zoomOut, reset, dragging, canZoomIn: zoom < MAX_ZOOM, canZoomOut: zoom > MIN_ZOOM };
}

/** Tamaño disponible (px) de un elemento, actualizado al redimensionar. */
export function useElementSize(ref: RefObject<HTMLElement>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}
