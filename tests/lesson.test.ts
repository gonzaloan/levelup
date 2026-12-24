import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Concept } from "@/lib/types";

const ROOT = join(__dirname, "../content/concepts");
const lessons = readdirSync(ROOT).flatMap((d) => readdirSync(join(ROOT, d)).map((f) => JSON.parse(readFileSync(join(ROOT, d, f), "utf8")) as Concept)).filter((c) => c.lesson);

describe("lessons", () => {
  it("every lesson gives you something to do", () => {
    expect(lessons.length).toBeGreaterThan(0);
    for (const c of lessons) expect(c.lesson!.filter((x) => x.show || x.ask).length, c.id).toBeGreaterThanOrEqual(c.lesson!.length / 2);
  });

  it("sliding window: the letters move exactly as the algorithm does", () => {
    const show = lessons.find((c) => c.id === "sliding-window")!.lesson!.map((x) => x.show).filter((x) => x?.kind === "frames")[1]!;
    if (show.kind !== "frames") throw new Error("expected frames");
    const s = show.values, run = show.frames.slice(0, -1);
    // left for each right, from the real algorithm
    const lefts = s.map((_, r) => { let l = r; while (l > 0 && !s.slice(l, r + 1).includes(s[l - 1])) l--; return l; });
    for (const f of run) {
      if (f.mark) { expect(new Set(f.mark.map((k) => s[k])).size).toBe(1); expect(f.mark).toContain(f.to); expect(f.from).toBe(lefts[f.to - 1]); }
      else expect(f.from, `window ending at ${f.to}`).toBe(lefts[f.to]);
    }
    run.reduce((a, b) => { expect(b.from).toBeGreaterThanOrEqual(a.from); expect(b.to).toBeGreaterThanOrEqual(a.to); return b; });
    const last = show.frames.at(-1)!;
    expect(last.to - last.from + 1).toBe(Math.max(...lefts.map((l, r) => r - l + 1)));
  });
});
