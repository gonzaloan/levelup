// The path as a small illustrated map: three islands (the phases) on a dotted trail, gold where
// you've been, a marker where you are. Drawn SVG, no images; it reads the progress it's given.
// Sibling of CloudForge's world map (docs/specs/look.md).

export interface TrailPhase { label: string; done: number; total: number }

const ISLES = [
  { x: 118, y: 198, r: 80 },
  { x: 300, y: 138, r: 72 },
  { x: 464, y: 80, r: 64 },
];

function Isle({ x, y, r, i }: { x: number; y: number; r: number; i: number }) {
  const h = r * 0.62;
  return (
    <g>
      <ellipse cx={x} cy={y + h + 10} rx={r * 0.7} ry={7} fill="#041d20" opacity="0.55" />
      <path d={`M${x - r} ${y} Q${x - r * 0.72} ${y + h * 0.8} ${x - r * 0.18} ${y + h} L${x + r * 0.22} ${y + h * 0.95} Q${x + r * 0.78} ${y + h * 0.7} ${x + r} ${y} Z`} fill="#7a5a3e" />
      <path d={`M${x - r * 0.18} ${y + h} L${x + r * 0.22} ${y + h * 0.95} Q${x + r * 0.78} ${y + h * 0.7} ${x + r} ${y} L${x + r * 0.35} ${y} Z`} fill="#5f4430" />
      <ellipse cx={x} cy={y} rx={r} ry={r * 0.32} fill="#6f9d6a" />
      <ellipse cx={x} cy={y - 2} rx={r * 0.93} ry={r * 0.26} fill="#89b67f" />
      {i === 0 && <>{tree(x - r * 0.45, y - 4, 13)}{tree(x - r * 0.25, y - 8, 10)}<rect x={x + r * 0.25} y={y - 26} width="8" height="22" rx="2" fill="#f4efe2" /><rect x={x + r * 0.25 - 2} y={y - 30} width="12" height="5" rx="1.5" fill="#c9533f" /></>}
      {i === 1 && <>{tree(x - r * 0.5, y - 6, 12)}{tree(x - r * 0.3, y - 9, 15)}{tree(x + r * 0.42, y - 6, 12)}<path d={`M${x - 4} ${y - 4} l14 -22 l14 22 Z`} fill="#e9dcc0" /><path d={`M${x + 10} ${y - 26} v22`} stroke="#7a5a3e" strokeWidth="1.5" /></>}
      {i === 2 && <>{tree(x - r * 0.45, y - 6, 12)}<rect x={x - 8} y={y - 42} width="22" height="38" rx="2" fill="#f4efe2" /><rect x={x - 12} y={y - 46} width="30" height="7" rx="1.5" fill="#e3d6b8" /><rect x={x - 1} y={y - 22} width="8" height="18" rx="4" fill="#5f4430" /><path d={`M${x + 3} ${y - 46} v-20`} stroke="#f4efe2" strokeWidth="1.6" /><path d={`M${x + 3} ${y - 66} l14 5 l-14 5 Z`} fill="var(--gold-2)" /></>}
    </g>
  );
}
const tree = (x: number, y: number, s: number) => <path d={`M${x} ${y - s * 1.6} l${s * 0.6} ${s * 1.6} h${-s * 1.2} Z`} fill="#3f7a5a" />;

export function Trail({ phases, current, title }: { phases: TrailPhase[]; current: number; title: string }) {
  const seg = (a: (typeof ISLES)[number], b: (typeof ISLES)[number]) => `M${a.x + a.r * 0.6} ${a.y - 6} Q${(a.x + b.x) / 2} ${Math.min(a.y, b.y) - 56} ${b.x - b.r * 0.6} ${b.y - 6}`;
  const here = ISLES[Math.min(current, ISLES.length - 1)];
  return (
    <svg className="trail" viewBox="0 0 560 300" role="img" aria-label={title}>
      {[[40, 40], [150, 70], [228, 24], [380, 34], [520, 150], [500, 230], [210, 270], [60, 120], [338, 252]].map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r={k % 3 ? 1.2 : 1.8} fill="#f4efe2" opacity={k % 2 ? 0.35 : 0.6} />
      ))}
      <path d="M44 150 q14 -18 34 -8 q10 -14 28 -4 q16 -2 16 12 h-78 Z" fill="#f4efe2" opacity="0.06" />
      <path d="M392 230 q14 -18 34 -8 q10 -14 28 -4 q16 -2 16 12 h-78 Z" fill="#f4efe2" opacity="0.05" />
      {/* The horizon: two slow waves under the islands, as on CloudForge's map. */}
      <path d="M0 262 C 70 244, 140 280, 210 262 S 350 244, 420 262 S 520 280, 560 264 V300 H0 Z" fill="#f4efe2" opacity="0.05" />
      <path d="M0 280 C 80 266, 160 294, 240 280 S 400 266, 480 280 S 540 290, 560 284 V300 H0 Z" fill="#f4efe2" opacity="0.05" />
      {ISLES.slice(0, -1).map((a, k) => (
        <path key={k} d={seg(a, ISLES[k + 1])} fill="none" stroke={k < current ? "var(--gold-1)" : "#f4efe2"} strokeOpacity={k < current ? 0.95 : 0.4}
          strokeWidth={k < current ? 3 : 2.4} strokeLinecap="round" strokeDasharray={k < current ? "none" : "1 9"} />
      ))}
      {ISLES.map((p, k) => <Isle key={k} {...p} i={k} />)}
      <g className="trail-here">
        <circle cx={here.x} cy={here.y - 2} r="16" fill="var(--gold-1)" opacity="0.22" className="trail-pulse" />
        <circle cx={here.x} cy={here.y - 2} r="7.5" fill="var(--gold-1)" stroke="#2a1d05" strokeWidth="2" />
      </g>
      {ISLES.map((p, k) => (
        <text key={k} x={p.x} y={p.y + p.r * 0.62 + 24} textAnchor="middle" className="trail-label">
          <tspan>{phases[k]?.label.toUpperCase()}</tspan>
          <tspan x={p.x} dy="17" className="trail-count">{phases[k] ? `${phases[k].done}/${phases[k].total}` : ""}</tspan>
        </text>
      ))}
    </svg>
  );
}
