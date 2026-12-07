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

/** Pared y suelo de la escena. */
export const SCENE = {
  wallTop: '#ece7df',
  wallBottom: '#d6cec2',
  baseboard: '#f5f2ed',
  floorTop: '#b99b78',
  floorBottom: '#8f7455',
  /** Alto de la pared respecto a la escena (el resto es rodapié y suelo). */
  wallRatio: 0.86,
  mat: '#fbf9f5',
};

/** Grosor del marco y del paspartú, en fracción del lado largo del póster. */
export const frameGeometry = (posterW: number, posterH: number) => {
  const long = Math.max(posterW, posterH);
  return { frame: long * 0.032, mat: long * 0.075 };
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

/** Dibuja la escena con el póster enmarcado y la descarga como JPG. */
export async function downloadMockup(svg: SVGSVGElement, width: number, height: number, title: string, frameKey: FrameKey) {
  const canvas = document.createElement('canvas');
  canvas.width = OUT_W;
  canvas.height = OUT_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Tu navegador no ha podido crear la imagen.');

  // Pared con luz suave desde arriba a la izquierda.
  const wallH = OUT_H * SCENE.wallRatio;
  let g = ctx.createLinearGradient(0, 0, 0, wallH);
  g.addColorStop(0, SCENE.wallTop);
  g.addColorStop(1, SCENE.wallBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, OUT_W, wallH);
  const light = ctx.createRadialGradient(OUT_W * 0.3, OUT_H * 0.1, 0, OUT_W * 0.3, OUT_H * 0.1, OUT_W * 0.9);
  light.addColorStop(0, 'rgba(255,255,255,.45)');
  light.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, OUT_W, wallH);

  // Rodapié y suelo.
  const base = OUT_H * 0.014;
  ctx.fillStyle = SCENE.baseboard;
  ctx.fillRect(0, wallH, OUT_W, base);
  g = ctx.createLinearGradient(0, wallH + base, 0, OUT_H);
  g.addColorStop(0, SCENE.floorTop);
  g.addColorStop(1, SCENE.floorBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, wallH + base, OUT_W, OUT_H - wallH - base);

  // Tamaño del cuadro: cabe en el 62 % del ancho y el 68 % del alto de la pared.
  const geo = frameGeometry(width, height);
  const totalW = width + 2 * (geo.frame + geo.mat);
  const totalH = height + 2 * (geo.frame + geo.mat);
  const k = Math.min((OUT_W * 0.62) / totalW, (wallH * 0.72) / totalH);
  const fw = totalW * k;
  const fh = totalH * k;
  const fx = (OUT_W - fw) / 2;
  const fy = (wallH - fh) * 0.45;
  const frame = geo.frame * k;
  const mat = geo.mat * k;

  // Sombra del cuadro sobre la pared.
  ctx.save();
  ctx.shadowColor = 'rgba(40,28,15,.38)';
  ctx.shadowBlur = OUT_W * 0.03;
  ctx.shadowOffsetX = OUT_W * 0.004;
  ctx.shadowOffsetY = OUT_W * 0.014;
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
