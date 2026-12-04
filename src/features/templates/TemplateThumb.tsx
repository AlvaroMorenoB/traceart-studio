import { getPalette } from '@/features/poster/catalog/colors';
import { inkFor, isLight, rampColor } from '@/shared/lib/color';
import { cx } from '@/shared/ui/cx';
import type { Template } from './catalog';
import type { ThumbnailRoute } from './thumbnail';

interface Props {
  template: Template;
  active: boolean;
  route: ThumbnailRoute;
  onClick: () => void;
}

/** Miniatura de una plantilla, dibujada con la ruta real del usuario. */
export function TemplateThumb({ template, active, route, onClick }: Props) {
  const s = template.style;
  const ink = inkFor(s.background);
  const pal = getPalette(s.palette);
  const segs = route.segments;

  return (
    <button
      type="button"
      onClick={onClick}
      title={template.name}
      className={cx(
        'group rounded-lg overflow-hidden border transition text-left cursor-pointer flex flex-col',
        active ? 'border-white ring-2 ring-[#ff5a47]' : 'border-white/15 hover:border-white/50',
      )}
      style={{ background: s.background }}
    >
      <div className="w-full h-24 relative flex items-center justify-center p-1.5">
        <svg viewBox="0 0 90 120" className="w-full h-full overflow-visible">
          <rect x="4" y="4" width="82" height="112" fill="none" stroke={ink} strokeOpacity="0.28" strokeWidth="1" />

          {s.showPattern && s.pattern === 'grid' && (
            <g stroke={ink} strokeOpacity="0.12" strokeWidth="0.7">
              <line x1="22" y1="4" x2="22" y2="116" /><line x1="45" y1="4" x2="45" y2="116" /><line x1="68" y1="4" x2="68" y2="116" />
              <line x1="4" y1="32" x2="86" y2="32" /><line x1="4" y1="60" x2="86" y2="60" /><line x1="4" y1="88" x2="86" y2="88" />
            </g>
          )}

          {s.showPattern && s.pattern === 'topo' && (
            <g fill="none" stroke={ink} strokeOpacity="0.16" strokeWidth="0.8">
              <ellipse cx="52" cy="56" rx="14" ry="18" transform="rotate(-15 52 56)" />
              <ellipse cx="52" cy="56" rx="25" ry="31" transform="rotate(-15 52 56)" />
              <ellipse cx="52" cy="56" rx="36" ry="44" transform="rotate(-15 52 56)" />
            </g>
          )}

          {s.streets === 'osm' && (
            <g stroke={ink} strokeOpacity="0.24" strokeWidth="0.8" strokeLinecap="round">
              <line x1="8" y1="36" x2="82" y2="48" />
              <line x1="12" y1="74" x2="78" y2="62" />
              <line x1="30" y1="22" x2="22" y2="96" />
              <line x1="62" y1="20" x2="68" y2="96" />
              <line x1="10" y1="54" x2="80" y2="82" />
            </g>
          )}

          <rect x="10" y="10" width={s.font === 'cond' ? 36 : 46} height="3.2" rx="1" fill={ink} fillOpacity="0.88" />
          <rect x="10" y="15.5" width="26" height="1.8" rx="0.8" fill={ink} fillOpacity="0.45" />

          <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={Math.max(2, s.lineWidth * 0.72)}>
            {s.routeColorMode === 'solid' ? (
              <path d={route.path} stroke={s.routeColor} />
            ) : (
              segs.map((seg, i) => (
                <line key={i} x1={seg[0]} y1={seg[1]} x2={seg[2]} y2={seg[3]} stroke={rampColor(pal, i / Math.max(1, segs.length - 1))} />
              ))
            )}
          </g>

          <circle cx={route.start[0]} cy={route.start[1]} r="2.2" fill={ink} />
          <circle cx={route.end[0]} cy={route.end[1]} r="3.4" fill="none" stroke={ink} strokeWidth="1" />

          {s.showElevation && <path d="M10 101 Q28 93 45 97 T80 94 L80 103 L10 103 Z" fill={ink} fillOpacity="0.22" />}
          <g fill={ink} fillOpacity="0.55">
            <rect x="10" y="107" width="12" height="2.4" rx="0.6" />
            <rect x="30" y="107" width="12" height="2.4" rx="0.6" />
            <rect x="50" y="107" width="12" height="2.4" rx="0.6" />
            <rect x="70" y="107" width="10" height="2.4" rx="0.6" />
          </g>
        </svg>
      </div>
      <div
        className="px-2 py-1.5 text-[10px] font-medium leading-tight truncate border-t"
        style={{ color: ink, borderColor: isLight(s.background) ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)' }}
      >
        {template.name}
      </div>
    </button>
  );
}
