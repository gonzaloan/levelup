// The whole path as one metro line: a station per module, coloured by its topic, climbing a level
// at each phase. What you have studied is solid line; what is left is a hollow one, so the network
// gets built as you learn. The yellow station is where you are. Drawn SVG, no images.
import { pathOf, routeShape, slice, type RouteShape } from "@/lib/route-map";

export interface RouteModule { id: string; t: string; line: string; total: number; done: number }
export interface RoutePhase { label: string; modules: RouteModule[] }

function Drawing({ shape, phases, modules, here, className }: { shape: RouteShape; phases: RoutePhase[]; modules: RouteModule[]; here: number; className: string }) {
  const tall = className === "rm-tall";
  const at = here >= 0 ? shape.stops[here] : null;
  // The name of the station you are at sits over the line, on the side with room for it.
  const side = at && at.x > shape.width / 2 ? "end" : "start";
  return (
    <svg className={`route-map ${className}`} viewBox={`0 0 ${shape.width} ${shape.height}`} aria-hidden="true">
      {modules.map((m, i) => {
        const s = shape.stops[i], share = m.total ? m.done / m.total : 0;
        const all = pathOf(slice(shape.line, s.from, s.to));
        return (
          <g key={m.id} data-line={m.line}>
            <path d={all} className="rm-tube" />
            {share < 1 && <path d={share ? pathOf(slice(shape.line, s.from + (s.to - s.from) * share, s.to)) : all} className="rm-hollow" />}
          </g>
        );
      })}
      {modules.map((m, i) => i !== here && <circle key={m.id} cx={shape.stops[i].x} cy={shape.stops[i].y} r={tall ? 6.5 : 7.5} className={m.done === m.total && m.total ? "rm-stop done" : "rm-stop"} />)}
      {at && (
        <g className="rm-here">
          <circle cx={at.x} cy={at.y} r="15" className="rm-pulse" />
          <circle cx={at.x} cy={at.y} r="12" className="rm-train" />
          <text x={side === "end" ? at.x + 12 : at.x - 12} y={at.y - 22} textAnchor={side}>{modules[here].t}</text>
        </g>
      )}
      {shape.tiers.map((t, p) => {
        const done = phases[p].modules.reduce((n, m) => n + m.done, 0), total = phases[p].modules.reduce((n, m) => n + m.total, 0);
        return (
          <text key={p} x={t.x - 7} y={t.y + 34} className="rm-phase">
            <tspan className="rm-n">{p + 1}</tspan><tspan dx="7">{phases[p].label}</tspan>
            {total > 0 && <tspan dx="8" className="rm-count">{done}/{total}</tspan>}
          </text>
        );
      })}
    </svg>
  );
}

export function RouteMap({ phases, here }: { phases: RoutePhase[]; here: number }) {
  const modules = phases.flatMap((p) => p.modules), counts = phases.map((p) => p.modules.length);
  return (
    <>
      <Drawing className="rm-wide" shape={routeShape(counts, "wide")} phases={phases} modules={modules} here={here} />
      <Drawing className="rm-tall" shape={routeShape(counts, "tall")} phases={phases} modules={modules} here={here} />
    </>
  );
}
