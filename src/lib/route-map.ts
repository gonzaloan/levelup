// The geometry of the route map (src/components/RouteMap.tsx): every module of the path is a
// station on one line that climbs a level per phase, "level up" drawn literally. Pure: points in,
// SVG paths out. Two shapes: a staircase for wide screens, a rising zigzag for phones.
export type Pt = [number, number];

const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** The piece of a polyline between two distances from its start. */
export function slice(pts: Pt[], from: number, to: number): Pt[] {
  const out: Pt[] = [];
  let at = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], len = dist(a, b);
    const cut = (d: number): Pt => { const k = len ? (d - at) / len : 0; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
    if (at + len > from && at < to) {
      if (!out.length) out.push(cut(Math.max(from, at)));
      out.push(cut(Math.min(to, at + len)));
    }
    at += len;
  }
  return out;
}

export const pathOf = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${+x.toFixed(1)} ${+y.toFixed(1)}`).join("");

export interface RouteStop { x: number; y: number; from: number; to: number }
export interface RouteShape { width: number; height: number; line: Pt[]; stops: RouteStop[]; tiers: { x: number; y: number }[] }

/** `counts`: how many modules each phase has. */
export function routeShape(counts: number[], shape: "wide" | "tall"): RouteShape {
  const wide = shape === "wide";
  const width = wide ? 1080 : 358, pad = wide ? 22 : 18, rise = wide ? 84 : 92, top = 40, below = 52;
  const height = top + rise * (counts.length - 1) + below;
  const line: Pt[] = [], at: Pt[] = [], tiers: { x: number; y: number }[] = [];
  // Wide: one step for every gap, with a 45° climb between phases. Tall: a row per phase, turning.
  const gap = wide ? (width - 2 * pad - rise * (counts.length - 1)) / Math.max(1, counts.reduce((n, c) => n + c - 1, 0)) : 0;
  const turn = 16, span = width - 2 * pad - 2 * turn;
  let x = pad;
  counts.forEach((n, p) => {
    const y = top + rise * (counts.length - 1 - p);
    if (wide) {
      for (let i = 0; i < n; i++) at.push([x + i * gap, y]);
      line.push([x, y], [x + (n - 1) * gap, y]);
      tiers.push({ x, y });
      x += (n - 1) * gap + rise;
    } else {
      const back = p % 2 === 1, left = pad + turn, right = left + span, step = span / Math.max(1, n - 1);
      for (let i = 0; i < n; i++) at.push([back ? right - i * step : left + i * step, y]);
      line.push([back ? right : left, y], [back ? left : right, y]);
      tiers.push({ x: left, y });
      if (p < counts.length - 1) {
        const out = back ? left - turn : right + turn;
        line.push([out, y - turn], [out, y - rise + turn]);
      }
    }
  });
  // Each station owns the line from halfway to the previous one to halfway to the next.
  const along: number[] = [];
  let run = 0, k = 0;
  for (let i = 0; i < line.length; i++) {
    if (i) {
      const a = line[i - 1], b = line[i], len = dist(a, b);
      while (k < at.length && Math.abs(dist(a, at[k]) + dist(at[k], b) - len) < 0.01) along.push(run + dist(a, at[k++]));
      run += len;
    }
  }
  const stops = at.map(([sx, sy], i) => ({ x: sx, y: sy, from: i ? (along[i - 1] + along[i]) / 2 : 0, to: i < at.length - 1 ? (along[i] + along[i + 1]) / 2 : run }));
  return { width, height, line, stops, tiers };
}
