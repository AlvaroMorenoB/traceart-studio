export type Point = readonly [number, number];

/** Lista de puntos → atributo `d` de un path SVG (M…L…L…). */
export const toPath = (pts: readonly Point[]) =>
  pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('');
