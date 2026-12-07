#!/usr/bin/env node
/**
 * Genera las rutas de las carreras precargadas a partir de los mapas oficiales
 * que publica cada organización (Google My Maps → KML).
 *
 * Para cada carrera:
 *   1. descarga el KML del mapa oficial (o lee un GPX/KML oficial guardado en
 *      scripts/race-sources/, p. ej. el GPX que la organización publica en Strava) y toma la línea del recorrido;
 *   2. la remuestrea a un punto cada RESAMPLE_M metros (los mapas dibujados a mano
 *      tienen pocos vértices y el suavizado del póster trabaja por puntos);
 *   3. añade la altitud con el modelo digital del terreno Copernicus DEM (API de Open-Meteo);
 *   4. la guarda codificada en deltas en public/data/routes/<id>.json.
 *
 * Uso:  npm run build:races   (y después  npm run build:streets  para las calles)
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Mapa oficial de cada carrera y nombre de la línea del recorrido dentro del KML.
 * Con `file` (ruta relativa a scripts/race-sources/) se usa un GPX o KML local en vez de Google My Maps.
 */
export const RACES = [
  { id: 'valencia-marathon', mid: '1qUeKqQPfof79_pThXQS1L_hZRqMFLNQ', line: 'RACE LINE 42K' },
  { id: 'valencia-half', mid: '1CKuKRox6sCCCTBUAe8vb6H0xZ1IfqK0', line: 'RECORRIDO 21K 2026' },
  { id: 'behobia', mid: '1OjL6xpTU37-5sKQGsRz--zyczl_2_gI', line: '' },
  { id: 'san-silvestre-vallecana', mid: '1u0o01wS8evVtiMX2ibAqLQPekoNCJqo', line: 'Recorrido Popular' },
  // Ejemplo con archivo local (el GPX oficial se descarga en zurichmaratobarcelona.es → Recorrido):
  // { id: 'barcelona-marathon', file: 'barcelona-marathon.gpx', line: '' },
];

// Solo las carreras indicadas por línea de comandos (p. ej. `npm run build:races -- barcelona-marathon`).
const only = process.argv.slice(2);
if (only.length) RACES.splice(0, RACES.length, ...RACES.filter((r) => only.includes(r.id)));

const RESAMPLE_M = 10;
/** Cada cuántos metros se consulta la altitud (el resto se interpola). */
const ELEVATION_STEP_M = 100; // el DEM tiene 90 m de resolución
const ELEVATION_API = 'https://api.open-meteo.com/v1/elevation';

const toRad = (d) => (d * Math.PI) / 180;
function haversine(a, b) {
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Extrae los LineString del KML como { name, points }. */
function kmlLines(kml) {
  const lines = [];
  for (const pm of kml.split('<Placemark>').slice(1)) {
    const coords = pm.match(/<LineString>[\s\S]*?<coordinates>([\s\S]*?)<\/coordinates>/);
    if (!coords) continue;
    const name = (pm.match(/<name>([\s\S]*?)<\/name>/)?.[1] ?? '').trim();
    const points = coords[1]
      .trim()
      .split(/\s+/)
      .map((c) => c.split(',').map(Number))
      .map(([lon, lat]) => ({ lat, lon }));
    lines.push({ name, points });
  }
  return lines;
}

/** Track de un GPX (trkpt o rtept) como una sola línea. */
function gpxLines(gpx) {
  const points = [...gpx.matchAll(/<(?:trkpt|rtept)\b[^>]*>/g)].map(([tag]) => ({
    lat: Number(tag.match(/lat="([^"]+)"/)[1]),
    lon: Number(tag.match(/lon="([^"]+)"/)[1]),
  }));
  return points.length ? [{ name: '', points }] : [];
}

/** Puntos equiespaciados cada `step` metros a lo largo de la línea. */
function resample(points, step) {
  const out = [points[0]];
  let carry = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const d = haversine(a, b);
    let t = step - carry;
    while (t <= d) {
      const f = t / d;
      out.push({ lat: a.lat + (b.lat - a.lat) * f, lon: a.lon + (b.lon - a.lon) * f });
      t += step;
    }
    carry = d - (t - step);
  }
  const last = points[points.length - 1];
  if (haversine(out[out.length - 1], last) > 1) out.push(last);
  return out;
}

async function fetchElevations(samples) {
  const out = [];
  for (let i = 0; i < samples.length; i += 100) {
    const batch = samples.slice(i, i + 100);
    const lat = batch.map((p) => p.lat.toFixed(6)).join(',');
    const lon = batch.map((p) => p.lon.toFixed(6)).join(',');
    const url = `${ELEVATION_API}?latitude=${lat}&longitude=${lon}`;
    for (let attempt = 1; ; attempt++) {
      const res = await fetch(url, { headers: { 'User-Agent': 'karta-race-builder/1.0' } });
      if (res.ok) {
        const data = await res.json();
        out.push(...data.elevation.map((e) => (Number.isFinite(e) ? e : 0)));
        break;
      }
      if (attempt >= 5) throw Error(`Open-Meteo HTTP ${res.status}`);
      await new Promise((r) => setTimeout(r, 65_000)); // límite por minuto agotado
    }
    // Open-Meteo cuenta cada coordenada como una llamada (límite por minuto en la API gratuita).
    await new Promise((r) => setTimeout(r, 15_000));
  }
  return out;
}

/** Altitud para cada punto: consulta cada ELEVATION_STEP_M e interpola linealmente. */
async function addElevation(points) {
  const every = Math.max(1, Math.round(ELEVATION_STEP_M / RESAMPLE_M));
  const idx = [];
  for (let i = 0; i < points.length; i += every) idx.push(i);
  if (idx[idx.length - 1] !== points.length - 1) idx.push(points.length - 1);
  const ele = await fetchElevations(idx.map((i) => points[i]));
  return points.map((p, i) => {
    const k = Math.min(Math.floor(i / every), idx.length - 2);
    const [i0, i1] = [idx[k], idx[k + 1]];
    const f = i1 === i0 ? 0 : (i - i0) / (i1 - i0);
    return { ...p, ele: ele[k] + (ele[k + 1] - ele[k]) * f };
  });
}

/**
 * El DEM tiene 90 m de resolución y ruido de algún metro (edificios, puentes):
 * se suaviza con una media móvil de ±SMOOTH_M metros.
 */
const SMOOTH_M = 200;
function smoothElevation(points) {
  const w = Math.round(SMOOTH_M / RESAMPLE_M);
  const e = points.map((p) => p.ele);
  return points.map((p, i) => {
    let sum = 0, n = 0;
    for (let j = Math.max(0, i - w); j <= Math.min(e.length - 1, i + w); j++) {
      sum += e[j];
      n++;
    }
    return { ...p, ele: sum / n };
  });
}

/** Desnivel positivo con histéresis: solo cuentan subidas sostenidas de más de 5 m. */
function elevationGain(points) {
  let gain = 0;
  let low = points[0].ele;
  let high = low;
  for (const { ele } of points) {
    if (ele > high) high = ele;
    if (ele < high - 5) {
      gain += high - low;
      low = high = ele;
    } else if (ele < low) low = high = ele;
  }
  return Math.round(gain + (high - low));
}

/** Mismo formato que src/data/routes/*.delta.json, sin columna de tiempo: [lat·1e7, lon·1e7, ele·10]. */
function encodeDelta(points) {
  let prev = null;
  return points.map((p) => {
    const row = [Math.round(p.lat * 1e7), Math.round(p.lon * 1e7), Math.round(p.ele * 10)];
    const out = prev ? row.map((v, i) => v - prev[i]) : row;
    prev = row;
    return out;
  });
}

for (const race of RACES) {
  console.log(`Carrera ${race.id}`);
  let lines;
  if (race.file) {
    const text = await readFile(resolve(ROOT, 'scripts/race-sources', race.file), 'utf8');
    lines = race.file.toLowerCase().endsWith('.gpx') ? gpxLines(text) : kmlLines(text);
  } else {
    const res = await fetch(`https://www.google.com/maps/d/kml?mid=${race.mid}&forcekml=1`);
    if (!res.ok) throw Error(`KML HTTP ${res.status}`);
    lines = kmlLines(await res.text());
  }
  const line = lines.find((l) => l.name === race.line) ?? (race.line ? null : lines[0]);
  if (!line) throw Error(`No se encuentra la línea "${race.line}" (hay: ${lines.map((l) => l.name).join(', ')})`);

  const points = smoothElevation(await addElevation(resample(line.points, RESAMPLE_M)));
  let km = 0;
  for (let i = 1; i < points.length; i++) km += haversine(points[i - 1], points[i]) / 1000;

  const outPath = resolve(ROOT, `public/data/routes/${race.id}.json`);
  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, JSON.stringify(encodeDelta(points)));
  console.log(`  ✓ ${points.length} puntos · ${km.toFixed(2)} km · +${elevationGain(points)} m → public/data/routes/${race.id}.json`);
  console.log('    (pon ese desnivel en elevationGain de src/features/races/catalog.ts)');
}
