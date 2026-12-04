import type { LatLon } from './types';

const EARTH_RADIUS_M = 6371e3;

/** Distancia haversine en metros entre dos coordenadas. */
export function haversine(a: LatLon, b: LatLon): number {
  const r = Math.PI / 180;
  const dl = (b.lat - a.lat) * r;
  const dn = (b.lon - a.lon) * r;
  return (
    2 * EARTH_RADIUS_M *
    Math.asin(Math.sqrt(Math.sin(dl / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) ** 2))
  );
}

/** Caja geográfica que envuelve los puntos, con margen. */
export function boundingBox(points: readonly LatLon[], padRatio: number, minPad: number) {
  let s = Infinity, w = Infinity, n = -Infinity, e = -Infinity;
  for (const p of points) {
    if (p.lat < s) s = p.lat;
    if (p.lat > n) n = p.lat;
    if (p.lon < w) w = p.lon;
    if (p.lon > e) e = p.lon;
  }
  const padLat = Math.max(minPad, (n - s) * padRatio);
  const padLon = Math.max(minPad, (e - w) * padRatio);
  return { south: s - padLat, west: w - padLon, north: n + padLat, east: e + padLon };
}
