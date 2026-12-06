#!/usr/bin/env node
/**
 * Descarga de OpenStreetMap (Overpass) las calles alrededor de una ruta predeterminada
 * y las guarda en un archivo estático compacto en public/data/streets/.
 * Así la ruta de ejemplo muestra el mapa al instante, sin depender de Overpass.
 *
 * Uso:  npm run build:streets
 *
 * La consulta (tipos de vía y margen) debe mantenerse igual que en
 * src/features/streets/overpass.ts para que el resultado sea el mismo que en vivo.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** Rutas predeterminadas con fondo de calles precargado. */
const PRESETS = [
  {
    id: 'madrid-half-2026',
    route: 'src/data/routes/madrid-half-2026.delta.json',
    out: 'public/data/streets/madrid-half-2026.json',
  },
  // Carreras generadas con `npm run build:races` (src/features/races/catalog.ts).
  ...['valencia-marathon', 'valencia-half', 'behobia', 'san-silvestre-vallecana'].map((id) => ({
    id,
    route: `public/data/routes/${id}.json`,
    out: `public/data/streets/${id}.json`,
  })),
];

// Solo los presets indicados por línea de comandos (p. ej. `npm run build:streets -- behobia`).
const only = process.argv.slice(2);
if (only.length) PRESETS.splice(0, PRESETS.length, ...PRESETS.filter((p) => only.includes(p.id)));

// --- Igual que src/features/streets/overpass.ts y src/features/route/geo.ts
const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];
const HIGHWAY_TYPES = 'motorway|trunk|primary|secondary|tertiary|residential|unclassified|pedestrian|cycleway|path';
const MAJOR_RE = /motorway|trunk|primary|secondary/;
const PAD_RATIO = 0.35;
const MIN_PAD = 0.008;
/** Escala de coordenadas (1e5 ≈ 1 m de precisión). */
const SCALE = 1e5;

function decodeDeltaRoute(rows) {
  let lat = 0, lon = 0;
  return rows.map((d, i) => {
    if (i === 0) [lat, lon] = d;
    else { lat += d[0]; lon += d[1]; }
    return { lat: lat / 1e7, lon: lon / 1e7 };
  });
}

function boundingBox(points) {
  let s = Infinity, w = Infinity, n = -Infinity, e = -Infinity;
  for (const p of points) {
    if (p.lat < s) s = p.lat;
    if (p.lat > n) n = p.lat;
    if (p.lon < w) w = p.lon;
    if (p.lon > e) e = p.lon;
  }
  const padLat = Math.max(MIN_PAD, (n - s) * PAD_RATIO);
  const padLon = Math.max(MIN_PAD, (e - w) * PAD_RATIO);
  return [s - padLat, w - padLon, n + padLat, e + padLon];
}

const ROUNDS = 6;
const WAIT_MS = 20_000;

/** Prueba todos los servidores; si fallan todos, espera y vuelve a intentarlo. */
async function fetchOverpass(query) {
  let lastErr;
  for (let round = 1; round <= ROUNDS; round++) {
    try {
      return await fetchOnce(query);
    } catch (err) {
      lastErr = err;
      if (round < ROUNDS) {
        console.log(`  Ronda ${round}/${ROUNDS} fallida; reintento en ${WAIT_MS / 1000} s…`);
        await new Promise((r) => setTimeout(r, WAIT_MS));
      }
    }
  }
  throw lastErr;
}

async function fetchOnce(query) {
  let lastErr;
  for (const url of ENDPOINTS) {
    try {
      console.log(`  → ${new URL(url).host}`);
      const res = await fetch(url, {
        method: 'POST',
        body: 'data=' + encodeURIComponent(query),
        headers: { 'User-Agent': 'karta-preset-builder/1.0' },
        signal: AbortSignal.timeout(90_000),
      });
      if (!res.ok) throw Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data.elements)) throw Error('respuesta no válida');
      return data.elements;
    } catch (err) {
      console.log(`    falló: ${err.message}`);
      lastErr = err;
    }
  }
  throw lastErr;
}

/** Codifica cada vía como [mayor(0|1), lon0, lat0, dlon1, dlat1, …] en enteros. */
function encodeWays(elements) {
  return elements
    .filter((el) => el.type === 'way' && el.geometry && el.geometry.length > 1)
    .map((el) => {
      const out = [MAJOR_RE.test(el.tags?.highway || '') ? 1 : 0];
      let px = 0, py = 0;
      for (const g of el.geometry) {
        const x = Math.round(g.lon * SCALE);
        const y = Math.round(g.lat * SCALE);
        out.push(x - px, y - py);
        px = x;
        py = y;
      }
      return out;
    });
}

for (const preset of PRESETS) {
  console.log(`Preset ${preset.id}`);
  const rows = JSON.parse(await readFile(resolve(ROOT, preset.route), 'utf8'));
  const bbox = boundingBox(decodeDeltaRoute(rows));
  const query = `[out:json][timeout:60];way["highway"~"^(${HIGHWAY_TYPES})$"](${bbox.map((v) => v.toFixed(5)).join(',')});out geom;`;
  const ways = encodeWays(await fetchOverpass(query));
  const file = {
    version: 1,
    source: '© OpenStreetMap contributors (ODbL)',
    generatedAt: new Date().toISOString().slice(0, 10),
    scale: SCALE,
    ways,
  };
  const outPath = resolve(ROOT, preset.out);
  await mkdir(dirname(outPath), { recursive: true });
  const json = JSON.stringify(file);
  await writeFile(outPath, json);
  console.log(`  ✓ ${ways.length} vías · ${(json.length / 1024).toFixed(0)} KB → ${preset.out}`);
}
