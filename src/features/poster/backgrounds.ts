/** Curvas de nivel topográficas decorativas (paths SVG). */
export function topoPaths(W: number, H: number): string[] {
  const out: string[] = [];
  const cx = W * 0.62;
  const cy = H * 0.42;
  for (let k = 1; k <= 18; k++) {
    let d = '';
    for (let i = 0; i <= 80; i++) {
      const a = (i / 80) * 2 * Math.PI;
      const r = k * W * 0.04 * (1 + 0.22 * Math.sin(2 * a + k * 0.15) + 0.12 * Math.cos(3 * a - k * 0.2) + 0.06 * Math.sin(5 * a + k * 0.4));
      d += (i ? 'L' : 'M') + (cx + r * Math.cos(a) * 1.15).toFixed(1) + ' ' + (cy + r * Math.sin(a) * (H / W > 1.2 ? 1.3 : 1)).toFixed(1);
    }
    out.push(d + 'Z');
  }
  return out;
}

/** Cuadrícula técnica (paths SVG). */
export function gridPaths(W: number, H: number, pad: number): string[] {
  const out: string[] = [];
  for (let x = pad * 0.45; x < W; x += W / 15) out.push('M' + x + ' 0V' + H);
  for (let y = pad * 0.45; y < H; y += W / 15) out.push('M0 ' + y + 'H' + W);
  return out;
}
