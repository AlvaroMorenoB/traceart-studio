import type { StreetWay } from './types';

/** Formato de public/data/streets/*.json (ver scripts/build-preset-streets.mjs). */
interface PresetStreetsFile {
  version: 1;
  scale: number;
  /** Cada vía: [mayor(0|1), lon0, lat0, dlon1, dlat1, …] en enteros (× scale). */
  ways: number[][];
}

/** Descarga y decodifica un archivo de calles precargadas. */
export async function fetchPresetStreets(url: string): Promise<StreetWay[]> {
  const res = await fetch(url);
  if (!res.ok) throw Error(`No se pudo cargar ${url} (${res.status})`);
  const file: PresetStreetsFile = await res.json();
  return file.ways.map((w) => {
    const coords: [number, number][] = [];
    let x = 0, y = 0;
    for (let i = 1; i < w.length; i += 2) {
      x += w[i];
      y += w[i + 1];
      coords.push([x / file.scale, y / file.scale]);
    }
    return { coords, major: w[0] === 1 };
  });
}
