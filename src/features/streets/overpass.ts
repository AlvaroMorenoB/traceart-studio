import { boundingBox } from '@/features/route/geo';
import type { LatLon } from '@/features/route/types';
import type { StreetWay } from './types';

const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];
const HIGHWAY_TYPES = 'motorway|trunk|primary|secondary|tertiary|residential|unclassified|pedestrian|cycleway|path';
const MAJOR_RE = /motorway|trunk|primary|secondary/;
const TIMEOUT_MS = 16000;

interface OverpassElement {
  type: string;
  geometry?: { lat: number; lon: number }[];
  tags?: { highway?: string };
}

/**
 * Descarga las calles reales alrededor de la ruta desde OpenStreetMap (Overpass API),
 * probando varios espejos en orden.
 */
export async function fetchOsmStreets(points: readonly LatLon[]): Promise<StreetWay[]> {
  const bb = boundingBox(points, 0.35, 0.008);
  const bbox = [bb.south, bb.west, bb.north, bb.east].map((v) => v.toFixed(5)).join(',');
  const query = `[out:json][timeout:18];way["highway"~"^(${HIGHWAY_TYPES})$"](${bbox});out geom;`;

  let lastErr: unknown = null;
  for (const url of ENDPOINTS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        method: 'POST',
        body: 'data=' + encodeURIComponent(query),
        signal: controller.signal,
      });
      if (!res.ok) continue;
      const data: { elements?: OverpassElement[] } = await res.json();
      return (data.elements || [])
        .filter((el) => el.type === 'way' && el.geometry && el.geometry.length > 1)
        .map((el) => ({
          coords: el.geometry!.map((g) => [g.lon, g.lat] as [number, number]),
          major: MAJOR_RE.test(el.tags?.highway || ''),
        }));
    } catch (err) {
      lastErr = err;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr || Error('No se pudo conectar con OpenStreetMap');
}
