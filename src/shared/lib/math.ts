/** Mínimo y máximo sin usar spread (seguro con arrays muy grandes). */
export function minMax(values: readonly number[]): [number, number] {
  let mn = Infinity;
  let mx = -Infinity;
  for (const v of values) {
    if (v < mn) mn = v;
    if (v > mx) mx = v;
  }
  return [mn, mx];
}

/** Percentil q (0..1) de un array numérico. */
export function percentile(values: readonly number[], q: number): number {
  const sorted = [...values].sort((x, y) => x - y);
  return sorted[Math.floor((sorted.length - 1) * q)];
}

/** Media móvil centrada de ventana ±w, ignorando valores null. */
export function movingAverage(values: readonly (number | null)[], i: number, w: number): number | null {
  let sum = 0;
  let count = 0;
  for (let j = Math.max(0, i - w); j <= Math.min(values.length - 1, i + w); j++) {
    const v = values[j];
    if (v != null) {
      sum += v;
      count++;
    }
  }
  return count ? sum / count : null;
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
