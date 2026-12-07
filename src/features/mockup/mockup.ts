import { create } from 'zustand';
import { renderPng } from '@/features/export/exportPoster';
import { downloadBlob } from '@/shared/lib/download';
import { slugify } from '@/shared/lib/format';

/**
 * Mockup: el póster enmarcado y colgado en una pared. Se usa en la vista previa
 * (CSS) y para descargar una imagen lista para redes (canvas). Ambos comparten
 * las mismas proporciones para que lo que se ve sea lo que se descarga.
 */
export type PreviewView = 'poster' | 'wall';
export type FrameKey = 'black' | 'oak' | 'white';

export const FRAMES: Record<FrameKey, { label: string; light: string; dark: string }> = {
  black: { label: 'Negro', light: '#2a2a2a', dark: '#0e0e0e' },
  oak: { label: 'Roble', light: '#c99d6b', dark: '#8f6a42' },
  white: { label: 'Blanco', light: '#fbfaf7', dark: '#dedad2' },
};

/**
 * Habitaciones de fondo (fotos reales sin póster, en public/mockup). La vertical se usa en
 * pantallas altas y en la imagen descargable; la panorámica, en pantallas anchas.
 * `apex` es la altura (0–1) donde empieza el sofá: por encima queda la pared libre.
 */
interface Scene {
  src: string;
  w: number;
  h: number;
  apex: number;
}
const base = import.meta.env.BASE_URL;
export const SCENES = {
  portrait: { src: `${base}mockup/room-portrait.jpg`, w: 1400, h: 2138, apex: 0.751 },
  wide: { src: `${base}mockup/room-wide.jpg`, w: 2400, h: 1700, apex: 0.7247 },
} satisfies Record<string, Scene>;

export const SCENE = {
  mat: '#f8f6f2',
  /** Parte de la pared (hasta el sofá) que puede ocupar el cuadro como máximo. */
  maxWallFill: 0.8,
  /** Parte del ancho que puede ocupar el cuadro como máximo. */
  maxWidthFill: 0.62,
  /** El cuadro se centra en la pared menos este margen sobre el sofá (fracción de la pared). */
  sofaGap: 0.06,
};

/**
 * Escena elegida para una caja de `vw × vh` (imagen "cover" anclada abajo y centrada) y
 * la altura (px) donde empieza el sofá dentro de esa caja.
 */
export function sceneLayout(vw: number, vh: number) {
  const scene: Scene = vw / Math.max(vh, 1) >= 0.85 ? SCENES.wide : SCENES.portrait;
  const scale = Math.max(vw / scene.w, vh / scene.h);
  const apexY = vh - (1 - scene.apex) * scene.h * scale;
  return { scene, scale, apexY };
}

/**
 * Grosor del marco y del paspartú, en fracción del lado largo del póster. Como el marco
 * rodea al póster, su forma (vertical, cuadrada, apaisada) sigue siempre al formato elegido.
 */
export const frameGeometry = (posterW: number, posterH: number) => {
  const long = Math.max(posterW, posterH);
  return { frame: long * 0.024, mat: long * 0.04 };
};

interface MockupState {
  view: PreviewView;
  frame: FrameKey;
  setView: (v: PreviewView) => void;
  setFrame: (f: FrameKey) => void;
}

export const useMockup = create<MockupState>((set) => ({
  view: 'poster',
  frame: 'black',
  setView: (view) => set({ view }),
  setFrame: (frame) => set({ frame }),
}));

/** Tamaño de la imagen del mockup (4:5, el formato que mejor luce en el feed). */
const OUT_W = 2160;
const OUT_H = 2700;

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(Error('No se ha podido cargar la imagen de la habitación.'));
    img.src = src;
  });
}

/** Dibuja la escena con el póster enmarcado y la descarga como JPG. */
export async function downloadMockup(svg: SVGSVGElement, width: number, height: number, title: string, frameKey: FrameKey) {
  const canvas = document.createElement('canvas');
  canvas.width = OUT_W;
  canvas.height = OUT_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Tu navegador no ha podido crear la imagen.');

  // Habitación real de fondo (cover, anclada abajo).
  const { scene, scale, apexY } = sceneLayout(OUT_W, OUT_H);
  const img = await loadImage(scene.src);
  const dw = scene.w * scale;
  const dh = scene.h * scale;
  ctx.drawImage(img, (OUT_W - dw) / 2, OUT_H - dh, dw, dh);
  let g: CanvasGradient;

  // Tamaño del cuadro: cabe en el 62 % del ancho y en el 80 % de la pared.
  const geo = frameGeometry(width, height);
  const totalW = width + 2 * (geo.frame + geo.mat);
  const totalH = height + 2 * (geo.frame + geo.mat);
  const k = Math.min((OUT_W * SCENE.maxWidthFill) / totalW, (apexY * SCENE.maxWallFill) / totalH);
  const fw = totalW * k;
  const fh = totalH * k;
  const fx = (OUT_W - fw) / 2;
  const fy = (apexY * (1 - SCENE.sofaGap) - fh) / 2;
  const frame = geo.frame * k;
  const mat = geo.mat * k;

  // Sombra suave del cuadro sobre la pared (luz difusa, casi cenital).
  ctx.save();
  ctx.shadowColor = 'rgba(30,30,40,.22)';
  ctx.shadowBlur = OUT_W * 0.022;
  ctx.shadowOffsetX = OUT_W * 0.002;
  ctx.shadowOffsetY = OUT_W * 0.008;
  ctx.fillStyle = FRAMES[frameKey].dark;
  ctx.fillRect(fx, fy, fw, fh);
  ctx.restore();

  // Marco con un leve degradado (luz arriba a la izquierda).
  const f = FRAMES[frameKey];
  g = ctx.createLinearGradient(fx, fy, fx + fw, fy + fh);
  g.addColorStop(0, f.light);
  g.addColorStop(1, f.dark);
  ctx.fillStyle = g;
  ctx.fillRect(fx, fy, fw, fh);

  // Paspartú con sombra interior del marco.
  const mx = fx + frame;
  const my = fy + frame;
  ctx.fillStyle = SCENE.mat;
  ctx.fillRect(mx, my, fw - 2 * frame, fh - 2 * frame);
  g = ctx.createLinearGradient(0, my, 0, my + mat * 0.35);
  g.addColorStop(0, 'rgba(0,0,0,.16)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(mx, my, fw - 2 * frame, mat * 0.35);

  // Póster, rasterizado justo al tamaño al que se dibuja.
  const pw = width * k;
  const ph = height * k;
  const blob = await renderPng(svg, width, height, k);
  const bmp = await createImageBitmap(blob);
  ctx.drawImage(bmp, mx + mat, my + mat, pw, ph);
  bmp.close();
  // Bisel del paspartú alrededor del póster.
  ctx.strokeStyle = 'rgba(0,0,0,.12)';
  ctx.lineWidth = Math.max(1, OUT_W * 0.0008);
  ctx.strokeRect(mx + mat, my + mat, pw, ph);

  const out = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(Error('No se ha podido crear la imagen.'))), 'image/jpeg', 0.92),
  );
  const filename = `${slugify(title)}-en-la-pared.jpg`;
  downloadBlob(out, filename);
  return filename;
}
