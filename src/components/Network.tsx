// The network as static SVG: every topic a line, every concept a station (src/lib/network.ts).
// `art` is the same drawing without links or names, for the first visit.
import type { Locale } from "@/lib/types";
import { t } from "@/lib/i18n";
import { getConcept, getDomains } from "@/lib/content";
import { lineCode } from "@/lib/lines";
import { CHANGES, NET, network } from "@/lib/network";

/** The name shown at each change: which of its two concepts, and where it fits without touching a
 *  line. Changes with no room for one stay unnamed: the sign under the map names every station. */
const LABEL: Record<string, [which: 0 | 1, dx: number, dy: number, anchor?: "end"]> = {
  "sampling": [0, 14, 27],
  "distributed-training": [0, -14, 28, "end"],
  "lora": [0, 14, 27],
  "feature-engineering": [1, 14, -17],
  "feature-store": [0, 14, 27],
  "rag-evaluation": [0, 14, 23],
  "context-engineering": [0, 12, -15],
  "self-consistency": [1, 22, 5],
  "long-context-vs-rag": [0, -14, 26, "end"],
  "prompt-chaining": [0, 14, 27],
  "orchestrator-workers": [0, -13, -14, "end"],
  "mcp": [0, 14, -14],
  "human-in-the-loop": [1, 16, -4],
  "judge-calibration": [0, 14, 27],
  "llm-gateway": [0, 14, 27],
  "llm-reference-architecture": [1, -14, 26, "end"],
  "case-distributed-cache": [0, 14, 27],
};
/** "Diseño: cache distribuida" → "Cache distribuida"; "LLM como juez (LLM-as-a-judge)" → "LLM como juez"; "Model
 *  Context Protocol (MCP)" → "MCP". */
const short = (s: string) => { const acronym = s.match(/\(([A-Z]{2,5})\)$/); if (acronym) return acronym[1]; const x = s.replace(/^(Diseño|Design|Patrón|Pattern): /, "").replace(/ \(.*\)$/, "").replace(/: .*$/, ""); return x[0].toUpperCase() + x.slice(1); };

export function Network({ locale, art }: { locale: Locale; art?: boolean }) {
  const domains = getDomains();
  const net = network(domains);
  const title = (id: string) => t(getConcept(id)!.title, locale);
  const lines = net.paths.map((p) => (
    <g key={p.line} data-line={p.line}><path className="net-case" d={p.d} /><path className="net-line" d={p.d} /></g>
  ));
  if (art) return (
    <svg className="net" viewBox={`0 0 ${NET.width} ${NET.height}`} aria-hidden="true">
      {lines}
      {net.stops.filter((s) => s.change).map((s) => <circle key={s.id} className="net-x" cx={s.x} cy={s.y} r="11" />)}
    </svg>
  );
  const changes = new Map(CHANGES.flatMap(([a, b, x, y]) => [[a, { x, y, d: `M${x} ${y - 11}A11 11 0 0 0 ${x} ${y + 11}Z` }], [b, { x, y, d: `M${x} ${y - 11}A11 11 0 0 1 ${x} ${y + 11}Z` }]]));
  return (
    <svg className="net" viewBox={`0 0 ${NET.width} ${NET.height}`} role="group" aria-label={locale === "es" ? "Mapa de conceptos" : "Concept map"}>
      {lines}
      {CHANGES.map(([a, , x, y]) => <circle key={a} className="net-stop" cx={x} cy={y} r="11" />)}
      {domains.map((d) => (
        <g key={d.id}>
          {net.stops.filter((s) => s.line === d.id).map((s) => {
            const c = changes.get(s.id);
            return (
              <a key={s.id} href={`/${locale}/c/${s.id}/`} className="gn" data-line={s.line} data-id={s.id} data-no={s.no} aria-label={title(s.id)}>
                <circle className="net-hit" cx={s.x} cy={s.y} r={c ? 0 : 15} />
                {c ? <path className="net-stop" d={c.d} /> : <circle className="net-stop" cx={s.x} cy={s.y} r="5" />}
              </a>
            );
          })}
        </g>
      ))}
      {CHANGES.map(([a, b, x, y]) => {
        const at = LABEL[a];
        return (
          <g key={a} className="net-change" aria-hidden="true">
            <circle className="net-ring" cx={x} cy={y} r="11" />
            {at && <text x={x + at[1]} y={y + at[2]} textAnchor={at[3]}>{short(title([a, b][at[0]]))}</text>}
          </g>
        );
      })}
      {net.paths.map((p) => (
        <a key={p.line} href={`/${locale}/d/${p.line}/`} className="net-end" data-line={p.line} aria-label={t(domains.find((d) => d.id === p.line)!.title, locale)}>
          <rect x={p.start.x - 24} y={p.start.y - 15} width="48" height="30" rx="5" />
          <text x={p.start.x} y={p.start.y + 5.5} textAnchor="middle">{lineCode(p.line)}</text>
        </a>
      ))}
    </svg>
  );
}
