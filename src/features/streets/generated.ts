import { seededRandom } from '@/shared/lib/random';
import type { StreetPaths } from './types';

/** Genera una trama de calles abstracta y determinista para un lienzo W×H. */
export function generateStreets(W: number, H: number, seed: number): StreetPaths {
  const r = seededRandom(seed);
  const minor: string[] = [];
  const major: string[] = [];
  const L = Math.hypot(W, H);
  const a0 = r() * 0.6 - 0.3;

  const family = (ang: number, step: number, out: string[]) => {
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    let o = -L / 2;
    while (o < L / 2) {
      o += step * (0.6 + 0.8 * r());
      const px = W / 2 - s * o;
      const py = H / 2 + c * o;
      const ph = r() * 6;
      let d = '';
      for (let i = 0; i <= 24; i++) {
        const t = -L / 2 + (i * L) / 24;
        const w = Math.sin(i * 0.5 + ph) * step * 0.5;
        d += (i ? 'L' : 'M') + (px + c * t - s * w).toFixed(0) + ' ' + (py + s * t + c * w).toFixed(0);
      }
      out.push(d);
    }
  };

  family(a0, W * 0.024, minor);
  family(a0 + 1.3 + r() * 0.25, W * 0.03, minor);
  family(a0 + 0.55, W * 0.12, major);
  family(a0 + 2.1, W * 0.15, major);
  return { minor: minor.join(''), major: major.join('') };
}
