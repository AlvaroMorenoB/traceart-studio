import { OSM_ATTRIBUTION } from '@/features/streets/types';
import { BRAND_ACCENT, LOGO } from '@/shared/brand/logo';
import type { FittedText } from '@/shared/lib/text';
import { BRAND_LABEL, LETTER_SPACING } from '../layout';
import type { PosterModel } from '../model';
import { statsLine } from '../stats';

/** Si el texto no cabe ni al tamaño mínimo, el SVG lo comprime al ancho disponible. */
const fitProps = (fit: FittedText) =>
  fit.textLength ? { textLength: fit.textLength, lengthAdjust: 'spacingAndGlyphs' as const } : {};

/** Identificadores SVG únicos de cada póster (puede haber varios en la página: miniaturas). */
export interface PosterIds {
  frameClip: string;
  mapClip: string;
  glow: string;
  bg: string;
  streetsFade: string;
}

/** ¿Está el punto dentro del polígono convexo? */
function insideConvex(poly: [number, number][], x: number, y: number) {
  let sign = 0;
  for (let i = 0; i < poly.length; i++) {
    const [ax, ay] = poly[i];
    const [bx, by] = poly[(i + 1) % poly.length];
    const cross = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
    if (cross !== 0) {
      if (sign === 0) sign = Math.sign(cross);
      else if (Math.sign(cross) !== sign) return false;
    }
  }
  return true;
}

/** ¿Cubren las calles descargadas toda la zona del mapa? Si no, hay que difuminar el borde. */
function streetsCoverMap(m: PosterModel) {
  const poly = m.streets?.coverage;
  // Solo al encoger el recorrido aparece el borde de la zona descargada; a tamaño normal,
  // las calles que sobresalen de ella rellenan el mapa y se dibuja igual que siempre.
  if (!poly || m.settings.zoom >= 1) return true;
  const a = m.layout.mapArea;
  const corners: [number, number][] =
    a.shape === 'circle'
      ? [[a.cx - a.r, a.cy - a.r], [a.cx + a.r, a.cy - a.r], [a.cx + a.r, a.cy + a.r], [a.cx - a.r, a.cy + a.r]]
      : [[a.x, a.y], [a.x + a.w, a.y], [a.x + a.w, a.y + a.h], [a.x, a.y + a.h]];
  return corners.every(([x, y]) => insideConvex(poly, x, y));
}

/** Fondo: color liso o degradado vertical. */
export function BackgroundLayer({ m, ids }: LayerProps) {
  const { W, H } = m.layout;
  const S = m.settings;
  return <rect width={W} height={H} fill={S.background2 ? `url(#${ids.bg})` : S.background} />;
}

/**
 * SVG suma el espaciado también tras la última letra; al centrar o alinear a la
 * derecha lo compensamos para que el texto quede realmente centrado.
 */
const trackingShift = (anchor: 'start' | 'middle' | 'end', ls: number) => (anchor === 'middle' ? ls / 2 : anchor === 'end' ? ls : 0);

/** Capas del póster. Cada una recibe el modelo completo y dibuja su parte. */
type LayerProps = { m: PosterModel; ids: PosterIds };

/** Recortes y filtros que usan las capas. */
export function Defs({ m, ids }: LayerProps) {
  const { W, H, pad, mapArea: a } = m.layout;
  const S = m.settings;
  return (
    <defs>
      {S.background2 && (
        <linearGradient id={ids.bg} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={S.background} />
          <stop offset="1" stopColor={S.background2} />
        </linearGradient>
      )}
      <clipPath id={ids.frameClip}>
        <rect x={pad * 0.45} y={pad * 0.45} width={W - pad * 0.9} height={H - pad * 0.9} />
      </clipPath>
      <clipPath id={ids.mapClip}>
        {a.shape === 'circle' ? (
          <circle cx={a.cx} cy={a.cy} r={a.r} />
        ) : (
          <rect x={a.x} y={a.y} width={a.w} height={a.h} rx={a.r} />
        )}
      </clipPath>
      {m.streets?.coverage && !streetsCoverMap(m) && (() => {
        const poly = m.streets.coverage;
        const xs = poly.map((p) => p[0]);
        const ys = poly.map((p) => p[1]);
        const blur = Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 0.06;
        return (
          <mask id={ids.streetsFade} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
            <filter id={`${ids.streetsFade}b`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={blur} />
            </filter>
            <polygon points={poly.map((p) => p.join(',')).join(' ')} fill="white" filter={`url(#${ids.streetsFade}b)`} />
          </mask>
        );
      })()}
      {S.routeEffect === 'glow' && (
        <filter id={ids.glow} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={Math.max(2, S.lineWidth * 1.8)} />
        </filter>
      )}
    </defs>
  );
}

export function PatternLayer({ m, ids }: LayerProps) {
  const { settings: S, pattern, ink } = m;
  if (!pattern) return null;
  const topo = S.pattern === 'topo';
  return (
    <g clipPath={`url(#${ids.frameClip})`} fill="none" stroke={ink} strokeOpacity={topo ? 0.11 : 0.07} strokeWidth={topo ? 1.2 : 1}>
      {pattern.map((d, i) => <path key={i} d={d} />)}
    </g>
  );
}

export function StreetsLayer({ m, ids }: LayerProps) {
  const { settings: S, streets, ink, layout: L } = m;
  if (!streets) return null;
  const fade = streets.coverage && !streetsCoverMap(m);
  return (
    <g clipPath={`url(#${ids.mapClip})`}>
    <g
      mask={fade ? `url(#${ids.streetsFade})` : undefined}
      fill="none"
      stroke={S.streetColor === 'auto' ? ink : S.streetColor}
      strokeOpacity={S.streetOpacity}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={streets.minor} strokeWidth={L.U * 0.0011 * S.streetWidth} />
      <path d={streets.major} strokeWidth={L.U * 0.0025 * S.streetWidth} />
    </g>
    </g>
  );
}

/** Borde de la zona del mapa cuando es redondeada o circular. */
export function MapOutlineLayer({ m }: LayerProps) {
  const { layout: L, ink } = m;
  const a = L.mapArea;
  if (a.shape === 'rect' && !a.r) return null;
  const common = { fill: 'none', stroke: ink, strokeOpacity: 0.35, strokeWidth: L.U * 0.0016 };
  return a.shape === 'circle' ? <circle cx={a.cx} cy={a.cy} r={a.r} {...common} /> : <rect x={a.x} y={a.y} width={a.w} height={a.h} rx={a.r} {...common} />;
}

/** Marco decorativo (ninguno, línea o doble línea). */
export function FrameLayer({ m }: LayerProps) {
  const { layout: L, ink } = m;
  return (
    <>
      {L.frameRects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill="none" stroke={ink} strokeOpacity={i ? 0.18 : 0.28} />
      ))}
    </>
  );
}

export function HeaderLayer({ m }: LayerProps) {
  const { layout: L, font: F, ink, titleInk, text } = m;
  const { x, anchor } = L.align;
  return (
    <>
      <text x={x + trackingShift(anchor, L.titleLetterSpacing)} y={L.titleY} textAnchor={anchor} fontSize={L.title.size} fill={titleInk} fontFamily={F.family} fontWeight={F.weight} letterSpacing={L.titleLetterSpacing} {...fitProps(L.title)}>
        {text.title}
      </text>
      <text x={x} y={L.subtitleY} textAnchor={anchor} fontSize={L.subtitle.size} fill={ink} fillOpacity=".7" fontFamily={F.family} fontWeight={F.bodyWeight} fontStyle={F.style} letterSpacing={LETTER_SPACING.subtitle} {...fitProps(L.subtitle)}>
        {text.subtitle}
      </text>
      {L.athlete && (
        <text x={x} y={L.athlete.y} textAnchor={anchor} fontSize={L.athlete.size} fill={ink} fillOpacity=".85" fontFamily={F.family} fontWeight={F.bodyWeight} letterSpacing={LETTER_SPACING.subtitle} {...fitProps(L.athlete)}>
          {L.athlete.text}
        </text>
      )}
    </>
  );
}

/** Trazo de la ruta (un path de color sólido o un segmento por color). */
function RouteStroke({ m }: { m: PosterModel }) {
  const { settings: S, routePoints: pts, routePath, colors } = m;
  return colors && colors.length === pts.length - 1 ? (
    <>{pts.slice(1).map((q, i) => <line key={i} x1={pts[i][0]} y1={pts[i][1]} x2={q[0]} y2={q[1]} stroke={colors[i]} />)}</>
  ) : (
    <path d={routePath} stroke={S.routeColor} />
  );
}

export function RouteLayer({ m, ids }: LayerProps) {
  const { settings: S, routePath } = m;
  const common = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <g clipPath={`url(#${ids.mapClip})`}>
      {S.routeEffect === 'outline' && (
        // Contorno del color del fondo: separa la ruta de las calles.
        <path d={routePath} {...common} stroke={S.background} strokeWidth={S.lineWidth + Math.max(4, S.lineWidth * 1.4)} />
      )}
      {S.routeEffect === 'glow' && (
        <g {...common} strokeWidth={S.lineWidth * 2.2} filter={`url(#${ids.glow})`} opacity={0.9}>
          <RouteStroke m={m} />
        </g>
      )}
      <g {...common} strokeWidth={S.lineWidth}>
        <RouteStroke m={m} />
      </g>
    </g>
  );
}

export function MarkersLayer({ m, ids }: LayerProps) {
  const { settings: S, routePoints: pts, ink } = m;
  if (!S.showMarkers) return null;
  const start = pts[0];
  const end = pts[pts.length - 1];
  return (
    <g clipPath={`url(#${ids.mapClip})`}>
      <circle cx={start[0]} cy={start[1]} r={4.5 + S.lineWidth * 0.8} fill={ink} />
      <circle cx={end[0]} cy={end[1]} r={9 + S.lineWidth * 0.8} fill="none" stroke={ink} strokeWidth="1.8" />
    </g>
  );
}

export function ElevationLayer({ m }: LayerProps) {
  const { elevation: el, layout: L, font: F, ink, settings: S } = m;
  if (!el) return null;
  const { x, anchor } = L.align;
  return (
    <g>
      {S.elevationStyle === 'area' && <path d={el.area} fill={ink} fillOpacity=".09" />}
      <path d={el.line} fill="none" stroke={ink} strokeOpacity=".8" strokeWidth={S.elevationStyle === 'line' ? 2.2 : 1.8} strokeLinejoin="round" />
      {S.elevationLabel && (
        <text x={x} y={L.elevY - 6} textAnchor={anchor} fontSize={L.U * 0.011} fill={ink} fillOpacity=".5" fontFamily={F.family} fontWeight={F.bodyWeight} letterSpacing="3">
          ELEVACIÓN · MÍN {Math.round(el.min)} M · MÁX {Math.round(el.max)} M
        </text>
      )}
    </g>
  );
}

export function StatsLayer({ m }: LayerProps) {
  const { stats, hasStatsBar, layout: L, font: F, ink, settings: S } = m;
  if (!hasStatsBar) return null;
  if (S.statsStyle === 'inline' && L.statsLine) {
    const { x, anchor } = L.align;
    return (
      <text x={x + trackingShift(anchor, 3)} y={L.statsY + L.statsHeight * 0.62} textAnchor={anchor} fontSize={L.statsLine.size} fill={ink} fillOpacity={0.8} fontFamily={F.family} fontWeight={F.bodyWeight} letterSpacing={3} {...fitProps(L.statsLine)}>
        {statsLine(stats)}
      </text>
    );
  }
  const { W, U, pad, statsY: st } = L;
  const k = L.statsK;
  const colW = (W - 2 * pad) / stats.length;
  const centered = S.textAlign === 'center';
  const colX = (i: number) => pad + i * colW + (centered ? colW / 2 : 0);
  const anchor = centered ? 'middle' : 'start';
  return (
    <g>
      <line x1={pad} x2={W - pad} y1={st + U * 0.012 * k} y2={st + U * 0.012 * k} stroke={ink} strokeOpacity=".3" />
      {stats.map((s, i) => (
        <g key={s.key}>
          <text x={colX(i)} y={st + U * 0.075 * k} textAnchor={anchor} fontSize={U * 0.042 * k} fontWeight={F.weight} fill={ink} fontFamily={F.family}>
            {s.value}
            <tspan fontSize={U * 0.016 * k} fillOpacity=".6" dx="4" fontWeight={F.bodyWeight}>{s.unit}</tspan>
          </text>
          <text x={colX(i)} y={st + U * 0.105 * k} textAnchor={anchor} fontSize={U * 0.011 * k} fill={ink} fillOpacity=".55" fontFamily={F.family} fontWeight={F.bodyWeight} letterSpacing="3">
            {s.label.toUpperCase()}
          </text>
        </g>
      ))}
    </g>
  );
}

export function FooterLayer({ m }: LayerProps) {
  const { settings: S, layout: L, font: F, ink, text } = m;
  return (
    <>
      <text x={L.pad} y={L.footerY} fontSize={L.date.size} fill={ink} fontFamily={F.family} fontWeight={F.bodyWeight} letterSpacing={LETTER_SPACING.date} fillOpacity={0.75} {...fitProps(L.date)}>
        {text.date}
      </text>
      <text x={L.W - L.pad} y={L.footerY} fontSize={L.coords.size} fill={ink} fontFamily={F.family} fontWeight={F.bodyWeight} letterSpacing={LETTER_SPACING.coords} fillOpacity={0.55} textAnchor="end" {...fitProps(L.coords)}>
        {S.coords}
      </text>
    </>
  );
}

/** Firma "Hecho con Karta" centrada en el pie. */
export function BrandLayer({ m }: LayerProps) {
  const { layout: L, font: F, ink } = m;
  const b = L.brand;
  if (!b) return null;
  const scale = b.logoHeight / LOGO.height;
  return (
    <g>
      <text x={b.labelX} y={L.footerY} fontSize={b.labelSize} fill={ink} fillOpacity={0.6} fontFamily={F.family} fontWeight={F.bodyWeight} letterSpacing={LETTER_SPACING.brand}>
        {BRAND_LABEL}
      </text>
      <g transform={`translate(${b.logoX} ${b.logoY}) scale(${scale})`}>
        <path d={LOGO.ink} fill={ink} fillOpacity={0.92} fillRule="evenodd" />
        <path d={LOGO.accent} fill={BRAND_ACCENT} fillRule="evenodd" />
      </g>
    </g>
  );
}

/**
 * Atribución de OpenStreetMap (obligatoria por la licencia ODbL) cuando el póster
 * muestra calles reales. En la esquina inferior derecha del mapa, discreta.
 */
export function AttributionLayer({ m }: LayerProps) {
  const { settings: S, streets, layout: L, font: F, ink } = m;
  if (S.streets !== 'osm' || !streets) return null;
  const a = L.mapArea;
  const right = a.shape === 'circle' ? L.W - L.pad : a.x + a.w - 6;
  const bottom = a.shape === 'circle' ? a.cy + a.r : a.y + a.h - 6;
  return (
    <text x={right} y={bottom} fontSize={L.U * 0.0085} fill={ink} fillOpacity={0.45} fontFamily={F.family} fontWeight={F.bodyWeight} letterSpacing={0.5} textAnchor="end">
      {OSM_ATTRIBUTION}
    </text>
  );
}
