import type { PosterModel } from '../usePosterModel';

/** Capas del póster. Cada una recibe el modelo completo y dibuja su parte. */
type LayerProps = { m: PosterModel };

export function PatternLayer({ m }: LayerProps) {
  const { settings: S, pattern, ink } = m;
  if (!pattern) return null;
  const topo = S.pattern === 'topo';
  return (
    <g clipPath="url(#cp)" fill="none" stroke={ink} strokeOpacity={topo ? 0.11 : 0.07} strokeWidth={topo ? 1.2 : 1}>
      {pattern.map((d, i) => <path key={i} d={d} />)}
    </g>
  );
}

export function StreetsLayer({ m }: LayerProps) {
  const { settings: S, streets, ink, layout } = m;
  if (!streets) return null;
  return (
    <g
      clipPath="url(#mapClip)"
      fill="none"
      stroke={S.streetColor === 'auto' ? ink : S.streetColor}
      strokeOpacity={S.streetOpacity}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={streets.minor} strokeWidth={layout.W * 0.0011} />
      <path d={streets.major} strokeWidth={layout.W * 0.0025} />
    </g>
  );
}

export function HeaderLayer({ m }: LayerProps) {
  const { settings: S, layout: L, font: F, ink } = m;
  return (
    <>
      <text x={L.pad} y={L.titleY} fontSize={L.titleSize} fill={ink} fontFamily={F.family} fontWeight={F.weight} letterSpacing={F.letterSpacing}>
        {S.title}
      </text>
      <text x={L.pad} y={L.subtitleY} fontSize={L.subtitleSize} fill={ink} fillOpacity=".7" fontFamily={F.family} fontStyle={F.style} letterSpacing="3">
        {S.subtitle}
      </text>
    </>
  );
}

export function RouteLayer({ m }: LayerProps) {
  const { settings: S, routePoints: pts, routePath, colors } = m;
  return (
    <g clipPath="url(#mapClip)" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={S.lineWidth}>
      {colors && colors.length === pts.length - 1 ? (
        pts.slice(1).map((q, i) => <line key={i} x1={pts[i][0]} y1={pts[i][1]} x2={q[0]} y2={q[1]} stroke={colors[i]} />)
      ) : (
        <path d={routePath} stroke={S.routeColor} />
      )}
    </g>
  );
}

export function MarkersLayer({ m }: LayerProps) {
  const { settings: S, routePoints: pts, ink } = m;
  if (!S.showMarkers) return null;
  const start = pts[0];
  const end = pts[pts.length - 1];
  return (
    <g clipPath="url(#mapClip)">
      <circle cx={start[0]} cy={start[1]} r={4.5 + S.lineWidth * 0.8} fill={ink} />
      <circle cx={end[0]} cy={end[1]} r={9 + S.lineWidth * 0.8} fill="none" stroke={ink} strokeWidth="1.8" />
    </g>
  );
}

export function ElevationLayer({ m }: LayerProps) {
  const { elevation: el, layout: L, font: F, ink } = m;
  if (!el) return null;
  return (
    <g>
      <path d={el.area} fill={ink} fillOpacity=".09" />
      <path d={el.line} fill="none" stroke={ink} strokeOpacity=".8" strokeWidth="1.8" strokeLinejoin="round" />
      <text x={L.pad} y={L.elevY - 6} fontSize={L.W * 0.011} fill={ink} fillOpacity=".5" fontFamily={F.family} letterSpacing="3">
        ELEVACIÓN · MÍN {Math.round(el.min)} M · MÁX {Math.round(el.max)} M
      </text>
    </g>
  );
}

export function StatsLayer({ m }: LayerProps) {
  const { stats, hasStatsBar, layout: L, font: F, ink } = m;
  if (!hasStatsBar) return null;
  const { W, pad, statsY: st } = L;
  const colW = (W - 2 * pad) / stats.length;
  return (
    <g>
      <line x1={pad} x2={W - pad} y1={st + W * 0.012} y2={st + W * 0.012} stroke={ink} strokeOpacity=".3" />
      {stats.map((s, i) => (
        <g key={s.key}>
          <text x={pad + i * colW} y={st + W * 0.075} fontSize={W * 0.042} fontWeight={F.weight} fill={ink} fontFamily={F.family}>
            {s.value}
            <tspan fontSize={W * 0.016} fillOpacity=".6" dx="4">{s.unit}</tspan>
          </text>
          <text x={pad + i * colW} y={st + W * 0.105} fontSize={W * 0.011} fill={ink} fillOpacity=".55" fontFamily={F.family} letterSpacing="3">
            {s.label.toUpperCase()}
          </text>
        </g>
      ))}
    </g>
  );
}

export function FooterLayer({ m }: LayerProps) {
  const { settings: S, layout: L, font: F, ink } = m;
  return (
    <>
      <text x={L.pad} y={L.footerY} fontSize={L.footerSize} fill={ink} fontFamily={F.family} letterSpacing={3} fillOpacity={0.75}>
        {S.date}
      </text>
      <text x={L.W - L.pad} y={L.footerY} fontSize={L.footerSize * 0.9} fill={ink} fontFamily={F.family} letterSpacing={2} fillOpacity={0.55} textAnchor="end">
        {S.coords}
      </text>
    </>
  );
}
