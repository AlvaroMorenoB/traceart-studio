import type { TrackPoint } from './types';

export interface ParsedGpx {
  points: TrackPoint[];
  /** Nombre del track o de los metadatos, si existe. */
  name: string | null;
}

/** Parsea el texto de un archivo GPX. Lanza Error con mensaje para el usuario. */
export function parseGpx(text: string): ParsedGpx {
  const doc = new DOMParser().parseFromString(text, 'text/xml');
  if (doc.querySelector('parsererror')) throw Error('El archivo no es un XML/GPX válido');

  const titleNode = doc.querySelector('trk > name') || doc.querySelector('metadata > name');
  const name = titleNode?.textContent?.trim() || null;

  let nodes = [...doc.getElementsByTagName('trkpt')];
  if (!nodes.length) nodes = [...doc.getElementsByTagName('rtept')];

  const points = nodes
    .map((e): TrackPoint => {
      const child = (k: string) => e.getElementsByTagName(k)[0]?.textContent ?? null;
      const t = child('time');
      const ele = child('ele');
      return {
        lat: +(e.getAttribute('lat') ?? NaN),
        lon: +(e.getAttribute('lon') ?? NaN),
        ele: ele != null ? +ele : null,
        t: t ? Date.parse(t) : null,
      };
    })
    .filter((q) => isFinite(q.lat) && isFinite(q.lon));

  if (points.length < 2) throw Error('El GPX no contiene suficientes puntos de ruta');
  return { points, name };
}
