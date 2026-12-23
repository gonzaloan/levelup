// The network map (/graph): the topics as metro lines and the concepts as stations. The lines are
// drawn by hand, always at 0°, 45° or 90°; a change is a point where two lines cross and two of
// their concepts are related in the content, so every transfer on the map is real. Stations keep
// the topic's order and spread evenly between changes. Pure, tested in tests/network.test.ts.
export const NET = { width: 1640, height: 1000 };
/** The one line that closes on itself: distributed systems, which everything else runs through. */
export const LOOP = "systems";

/** Each line's route, first station to last. */
export const ROUTES: Record<string, string> = {
  systems: "620,300 1020,300 1120,400 1120,600 1020,700 620,700 520,600 520,400",
  foundations: "1000,100 580,100 480,200 60,200",
  prompting: "560,40 660,40 700,80 700,200 780,280 780,360 880,460",
  rag: "380,40 380,300 500,420 700,420 760,480 760,620",
  agents: "560,220 1120,220 1240,340 1500,340 1580,420",
  evals: "880,40 880,380 820,440 820,560 620,760 560,760 460,860",
  training: "180,60 180,360 280,460 280,700",
  inference: "80,300 420,300 480,360 980,360 1060,440 1240,440 1360,560 1560,560",
  security: "1040,500 1340,500 1500,340 1500,60",
  architecture: "1220,540 1220,200 1300,120",
  design: "1340,60 1140,60 1080,120 1080,400 960,520 340,520 340,440 300,400 60,400",
  ml: "60,560 200,700 420,700 540,820 600,820",
  mlops: "460,420 400,480 400,840 340,900 100,900",
  sysdesign: "1560,720 1320,720 1180,580 720,580 640,660 640,820 500,960",
  coding: "1120,960 940,960 860,880 860,760 940,680 940,580",
  leadership: "1400,140 1400,620 1120,900 640,900",
};

/** Where you can change lines: two related concepts and the point where their lines cross. */
export const CHANGES: [a: string, b: string, x: number, y: number][] = [
  ["microservices", "serving-stack", 560, 360],
  ["consistency-models", "case-kv-store", 1120, 580],
  ["retries-backoff", "case-job-scheduler", 640, 700],
  ["encoder-vs-decoder", "embedding-models", 380, 200],
  ["sampling", "structured-outputs", 700, 100],
  ["distributed-training", "gradient-descent", 280, 700],
  ["lora", "gpu-memory-math", 180, 300],
  ["feature-engineering", "training-serving-skew", 400, 700],
  ["bandits", "ab-testing", 520, 800],
  ["feature-store", "case-ads-ctr", 400, 520],
  ["rag-evaluation", "groundedness", 760, 620],
  ["ann-indexes", "quantization", 380, 300],
  ["context-engineering", "tool-design", 720, 220],
  ["self-consistency", "llm-as-judge", 840, 420],
  ["long-context-vs-rag", "token-economics", 780, 360],
  ["prompt-chaining", "deterministic-graders", 880, 220],
  ["orchestrator-workers", "case-coding-assistant", 1080, 220],
  ["mcp", "agent-authz", 1220, 320],
  ["human-in-the-loop", "eu-ai-act", 1500, 340],
  ["judge-calibration", "case-eval-plan", 820, 520],
  ["model-routing", "ai-tradeoff-triangle", 1220, 440],
  ["semantic-caching", "tenant-isolation", 1300, 500],
  ["llm-gateway", "ai-finops", 1400, 560],
  ["llm-reference-architecture", "guardrails", 1220, 500],
  ["supply-chain", "ai-assisted-engineering", 1400, 440],
  ["case-distributed-cache", "design-data-structures", 940, 580],
];

export interface Pt { x: number; y: number }
export interface Stop extends Pt { id: string; line: string; no: number; change: boolean }
export interface Network { stops: Stop[]; paths: { line: string; d: string; start: Pt }[] }

const dist = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);
export function routeOf(line: string): Pt[] {
  const pts = ROUTES[line].split(" ").map((p) => { const [x, y] = p.split(",").map(Number); return { x, y }; });
  return line === LOOP ? [...pts, pts[0]] : pts;
}
const lengthOf = (r: Pt[]) => r.slice(1).reduce((n, p, i) => n + dist(r[i], p), 0);
/** How far along a route a point is, or -1 if the route does not pass through it. */
export function along(r: Pt[], p: Pt): number {
  let s = 0;
  for (let i = 1; i < r.length; i++) {
    const d = dist(r[i - 1], r[i]);
    if (Math.abs(dist(r[i - 1], p) + dist(p, r[i]) - d) < 0.05) return s + dist(r[i - 1], p);
    s += d;
  }
  return -1;
}
function at(r: Pt[], s: number): Pt {
  for (let i = 1; i < r.length; i++) {
    const d = dist(r[i - 1], r[i]);
    if (s <= d + 1e-6) return { x: r[i - 1].x + ((r[i].x - r[i - 1].x) * s) / d, y: r[i - 1].y + ((r[i].y - r[i - 1].y) * s) / d };
    s -= d;
  }
  return r[r.length - 1];
}
/** The points where two routes cross. */
export function crossings(a: Pt[], b: Pt[]): Pt[] {
  const out: Pt[] = [];
  for (let i = 1; i < a.length; i++) for (let j = 1; j < b.length; j++) {
    const p = a[i - 1], q = b[j - 1], r = { x: a[i].x - p.x, y: a[i].y - p.y }, s = { x: b[j].x - q.x, y: b[j].y - q.y };
    const det = r.x * s.y - r.y * s.x;
    if (!det) continue;
    const u = ((q.x - p.x) * s.y - (q.y - p.y) * s.x) / det, v = ((q.x - p.x) * r.y - (q.y - p.y) * r.x) / det;
    if (u < 0 || u > 1 || v < 0 || v > 1) continue;
    const c = { x: p.x + u * r.x, y: p.y + u * r.y };
    if (!out.some((o) => dist(o, c) < 1)) out.push(c);
  }
  return out;
}

/** A station this close to a plain crossing would read as a change that isn't one. */
const CLEAR = 17;

export function network(lines: { id: string; concepts: string[] }[]): Network {
  const routes = new Map(lines.map((l) => [l.id, routeOf(l.id)]));
  const stops: Stop[] = [];
  for (const { id: line, concepts } of lines) {
    const r = routes.get(line)!, total = lengthOf(r), n = concepts.length, loop = line === LOOP;
    // Fixed points: each change this line takes part in, by station index.
    const fixed = CHANGES.flatMap(([a, b, x, y]) => [a, b].filter((id) => concepts.includes(id)).map((id) => ({ i: concepts.indexOf(id), s: along(r, { x, y }) }))).sort((p, q) => p.s - q.s);
    const marks = loop ? [...fixed, { i: fixed[0].i + n, s: fixed[0].s + total }]
      : [...(fixed[0]?.i === 0 ? [] : [{ i: 0, s: 0 }]), ...fixed, ...(fixed[fixed.length - 1]?.i === n - 1 ? [] : [{ i: n - 1, s: total }])];
    const bridges = lines.filter((l) => l.id !== line).flatMap((l) => crossings(r, routes.get(l.id)!))
      .filter((c) => !CHANGES.some(([, , x, y]) => dist(c, { x, y }) < 1)).map((c) => along(r, c));
    for (let k = 1; k < marks.length; k++) {
      const p = marks[k - 1], q = marks[k];
      for (let i = p.i; i < q.i || (k === marks.length - 1 && !loop && i === q.i); i++) {
        let s = p.s + ((q.s - p.s) * (i - p.i)) / (q.i - p.i);
        const change = fixed.some((f) => f.i === i % n);
        const near = change ? undefined : bridges.find((c) => Math.abs(c - (loop ? s % total : s)) < CLEAR);
        if (near !== undefined) s = near + ((loop ? s % total : s) >= near ? CLEAR : -CLEAR);
        stops.push({ ...at(r, loop ? s % total : s), id: concepts[i % n], line, no: (i % n) + 1, change });
      }
    }
  }
  return {
    stops,
    paths: lines.map(({ id }) => ({ line: id, start: routes.get(id)![0], d: `M${ROUTES[id].replace(/ /g, "L")}${id === LOOP ? "Z" : ""}` })),
  };
}
