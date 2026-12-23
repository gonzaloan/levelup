import { describe, expect, it } from "vitest";
// @ts-expect-error — plain ESM tooling module without types
import { loadDomains, listConceptFiles } from "../tools/content-lib.mjs";
import fs from "node:fs";
import { along, CHANGES, crossings, LOOP, NET, network, routeOf, ROUTES } from "@/lib/network";
import { pathOf, routeShape, slice } from "@/lib/route-map";

const lines: { id: string; concepts: string[] }[] = loadDomains();
const lineOf = (id: string) => lines.find((l) => l.concepts.includes(id))!;
const related = new Map<string, string[]>(listConceptFiles().map((f: string) => { const c = JSON.parse(fs.readFileSync(f, "utf8")); return [c.id, c.related]; }));
const net = network(lines);

describe("the network map", () => {
  it("draws every topic, always at 0°, 45° or 90°, inside the sheet", () => {
    expect(Object.keys(ROUTES).sort()).toEqual(lines.map((l) => l.id).sort());
    for (const id of Object.keys(ROUTES)) routeOf(id).forEach((p, i, r) => {
      expect(p.x > 0 && p.x < NET.width && p.y > 0 && p.y < NET.height, `${id} ${p.x},${p.y}`).toBe(true);
      if (!i) return;
      const dx = Math.abs(p.x - r[i - 1].x), dy = Math.abs(p.y - r[i - 1].y);
      expect(dx === 0 || dy === 0 || dx === dy, `${id}: piece ${i} is not octilinear`).toBe(true);
    });
  });
  it("every concept is one station, numbered in the topic's order along its line", () => {
    expect(net.stops.map((s) => s.id).sort()).toEqual(lines.flatMap((l) => l.concepts).sort());
    for (const l of lines) {
      const r = routeOf(l.id), at = net.stops.filter((s) => s.line === l.id).sort((a, b) => a.no - b.no);
      expect(at.map((s) => s.id)).toEqual(l.concepts);
      const run = at.map((s) => along(r, s));
      expect(run.every((x) => x >= 0), `${l.id}: a station off its line`).toBe(true);
      // The loop may start anywhere: at most one step goes back to the beginning.
      expect(run.filter((x, i) => i && x <= run[i - 1]).length, l.id).toBeLessThanOrEqual(l.id === LOOP ? 1 : 0);
    }
  });
  it("every change is real: two related concepts where their two lines cross", () => {
    for (const [a, b, x, y] of CHANGES) {
      expect(related.get(a)!.includes(b) || related.get(b)!.includes(a), `${a} ↔ ${b} are not related`).toBe(true);
      expect(crossings(routeOf(lineOf(a).id), routeOf(lineOf(b).id)).some((c) => Math.hypot(c.x - x, c.y - y) < 1), `${a} ↔ ${b}: no crossing at ${x},${y}`).toBe(true);
      for (const id of [a, b]) { const s = net.stops.find((p) => p.id === id)!; expect(Math.hypot(s.x - x, s.y - y), id).toBeLessThan(1); }
    }
  });
  it("stations keep room to be told apart and pointed at", () => {
    for (const [i, s] of net.stops.entries()) for (const o of net.stops.slice(i + 1)) {
      const d = Math.hypot(s.x - o.x, s.y - o.y);
      if (d >= 1) expect(d, `${s.id} · ${o.id}`).toBeGreaterThanOrEqual(12);
      else expect(CHANGES.some(([a, b]) => (a === s.id && b === o.id) || (a === o.id && b === s.id)), `${s.id} sits on ${o.id}`).toBe(true);
    }
  });
});

describe("your route (one station per module, a level per phase)", () => {
  it.each(["wide", "tall"] as const)("%s: every module has a station and the line is shared out without gaps", (shape) => {
    const r = routeShape([9, 11, 11], shape);
    expect(r.stops).toHaveLength(31);
    expect(r.tiers).toHaveLength(3);
    expect(r.stops[0].from).toBe(0);
    for (const [i, s] of r.stops.entries()) {
      expect(s.to).toBeGreaterThan(s.from);
      if (i) expect(s.from).toBeCloseTo(r.stops[i - 1].to);
      expect(s.x > 0 && s.x < r.width && s.y > 0 && s.y < r.height).toBe(true);
    }
    // Each phase stands above the one before: "level up", drawn.
    expect(r.tiers[1].y).toBeLessThan(r.tiers[0].y);
    expect(r.tiers[2].y).toBeLessThan(r.tiers[1].y);
  });
  it("cuts a piece of a line at the right places", () => {
    expect(pathOf(slice([[0, 0], [10, 0], [10, 10]], 5, 15))).toBe("M5 0L10 0L10 5");
  });
});
