import { boundingBox } from '@/features/route/geo';
import type { LatLon } from '@/features/route/types';
import { STREETS_BBOX_PAD, type StreetWay } from './types';

/**
 * Servidores públicos de Overpass. Se consultan todos a la vez y se usa la primera
 * respuesta válida (si uno está lento o caído, no hace esperar al usuario).
 */
const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];
const HIGHWAY_TYPES = 'motorway|trunk|primary|secondary|tertiary|residential|unclassified|pedestrian|cycleway|path';
const MAJOR_RE = /motorway|trunk|primary|secondary/;
/** Tiempo máximo por intento (el espejo de mail.ru corta él solo a los ~20 s). */
const TIMEOUT_MS = 25000;

interface OverpassElement {
  type: string;
  geometry?: { lat: number; lon: number }[];
  tags?: { highway?: string };
}

async function queryEndpoint(url: string, query: string, signal: AbortSignal): Promise<StreetWay[]> {
  const res = await fetch(url, { method: 'POST', body: 'data=' + encodeURIComponent(query), signal });
  if (!res.ok) throw Error(`Overpass ${res.status}`);
  // Algunos espejos responden 200 con una página HTML de error: res.json() lo detecta.
  const data: { elements?: OverpassElement[] } = await res.json();
  if (!Array.isArray(data.elements)) throw Error('Respuesta de Overpass no válida');
  return data.elements
    .filter((el) => el.type === 'way' && el.geometry && el.geometry.length > 1)
    .map((el) => ({
      coords: el.geometry!.map((g) => [g.lon, g.lat] as [number, number]),
      major: MAJOR_RE.test(el.tags?.highway || ''),
    }));
}

/** Descarga las calles reales alrededor de la ruta desde OpenStreetMap (Overpass API). */
export async function fetchOsmStreets(points: readonly LatLon[]): Promise<StreetWay[]> {
  const bb = boundingBox(points, STREETS_BBOX_PAD.ratio, STREETS_BBOX_PAD.min);
  const bbox = [bb.south, bb.west, bb.north, bb.east].map((v) => v.toFixed(5)).join(',');
  const query = `[out:json][timeout:25];way["highway"~"^(${HIGHWAY_TYPES})$"](${bbox});out geom;`;

  const controllers = ENDPOINTS.map(() => new AbortController());
  const timer = setTimeout(() => controllers.forEach((c) => c.abort()), TIMEOUT_MS);
  try {
    return await Promise.any(ENDPOINTS.map((url, i) => queryEndpoint(url, query, controllers[i].signal)));
  } catch {
    throw Error('No se pudo conectar con OpenStreetMap');
  } finally {
    clearTimeout(timer);
    controllers.forEach((c) => c.abort()); // cancela las peticiones que siguen en curso
  }
}
