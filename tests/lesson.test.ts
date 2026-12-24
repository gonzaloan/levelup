// Lessons: something to do in most steps, and nothing shown that the real algorithm wouldn't do.
// Every prepared run is replayed here, and every piece of code runs in real Python (Pyodide).
import { readFileSync, readdirSync } from "node:fs";
import path, { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import type { Concept, LessonFrame, LessonStep } from "@/lib/types";

const ROOT = join(__dirname, "../content/concepts");
const lessons = readdirSync(ROOT).flatMap((d) => readdirSync(join(ROOT, d)).map((f) => JSON.parse(readFileSync(join(ROOT, d, f), "utf8")) as Concept)).filter((c) => c.lesson);

type Show = NonNullable<LessonStep["show"]>;
type Of<K extends Show["kind"]> = Extract<Show, { kind: K }>;
/** The shows of one kind in a lesson, in order. */
const shows = <K extends Show["kind"]>(id: string, kind: K) => lessons.find((c) => c.id === id)!.lesson!.flatMap((x) => (x.show?.kind === kind ? [x.show as Of<K>] : []));
const nums = (v: unknown[]) => v as number[];
const win = (f: LessonFrame) => [f.from, f.to];

describe("lessons", () => {
  it("every lesson gives you something to do", () => {
    expect(lessons.length).toBeGreaterThan(0);
    for (const c of lessons) expect(c.lesson!.filter((x) => x.show || x.ask).length, c.id).toBeGreaterThanOrEqual(c.lesson!.length / 2);
  });

  it("sliding window: the letters move exactly as the algorithm does", () => {
    const show = shows("sliding-window", "frames")[1];
    const s = show.values, run = show.frames.slice(0, -1);
    // left for each right, from the real algorithm
    const lefts = s.map((_, r) => { let l = r; while (l > 0 && !s.slice(l, r + 1).includes(s[l - 1])) l--; return l; });
    for (const f of run) {
      if (f.mark) { expect(new Set(f.mark.map((k) => s[k])).size).toBe(1); expect(f.mark).toContain(f.to); expect(f.from).toBe(lefts[f.to! - 1]); }
      else expect(f.from, `window ending at ${f.to}`).toBe(lefts[f.to!]);
    }
    run.reduce((a, b) => { expect(b.from!).toBeGreaterThanOrEqual(a.from!); expect(b.to!).toBeGreaterThanOrEqual(a.to!); return b; });
    const last = show.frames.at(-1)!;
    expect(last.to! - last.from! + 1).toBe(Math.max(...lefts.map((l, r) => r - l + 1)));
  });

  it("hash maps: each name is looked up first and saved after, and so is each number", () => {
    const [slow, set, pair] = shows("hash-maps", "frames");
    slow.frames.slice(1, -1).forEach((f, i) => expect(win(f)).toEqual([0, i]));
    set.frames.forEach((f, i) => {
      const before = set.values.slice(0, i), x = set.values[i];
      expect(!!f.mark, String(x)).toBe(before.includes(x));
      expect(f.items).toEqual(before.includes(x) ? before : [...before, x]);
    });
    pair.frames.forEach((f, i) => {
      const before = nums(pair.values.slice(0, i)), x = nums(pair.values)[i], k = before.indexOf(15 - x);
      expect(f.at).toEqual(k < 0 ? [i] : [k, i]);
      expect(f.items).toEqual(k < 0 ? [...before, x] : before);
    });
  });

  it("prefix sums: the totals, the stretches and the notes add up", () => {
    const [build, take, count, spread] = shows("prefix-sums", "frames");
    const total = [0]; for (const x of nums(build.values)) total.push(total.at(-1)! + x);
    build.frames.forEach((f, i) => expect(f.items).toEqual(total.slice(0, i + 1)));
    for (const f of take.frames) {
      expect(f.items).toEqual(total);
      const sum = nums(take.values).slice(f.from, f.to! + 1).reduce((a, b) => a + b);
      expect(f.note.en).toContain(`${total[f.to! + 1]} − ${total[f.from!]} = ${sum}`);
    }
    const seen = [0]; let found = 0;
    count.frames.slice(1).forEach((f, i) => {
      const now = seen.at(-1)! + nums(count.values)[i], start = seen.indexOf(now - 3);
      expect(win(f), `total ${now}`).toEqual(start < 0 ? [undefined, undefined] : [start, i]);
      if (start >= 0) found++;
      seen.push(now); expect(f.items).toEqual(seen);
    });
    expect(count.frames.at(-1)!.note.en).toContain(`${found} stretches`);
    let run = 0; const notes = spread.frames[1].values!.map((x) => Number(String(x).replace("−", "-")));
    expect(notes.map((x) => (run += x))).toEqual(spread.frames[2].values);
  });

  it("two pointers: the slow one is halfway when the fast one arrives", () => {
    const [run] = shows("two-pointers", "frames");
    run.frames.forEach((f, i) => expect(f.at).toEqual([...new Set([i, 2 * i])]));
    expect(2 * (run.frames.length - 1)).toBe(run.values.length - 1);
  });

  it("binary search: always the middle one, and the truck sizes are the ones it would try", () => {
    const [cards, truck] = shows("binary-search", "frames");
    const a = nums(cards.values); let lo = 0, hi = a.length - 1;
    for (const f of cards.frames.slice(1)) {
      const mid = (lo + hi) >> 1; expect(win(f)).toEqual([lo, hi]); expect(f.at).toEqual([mid]);
      if (a[mid] < 47) lo = mid + 1; else if (a[mid] > 47) hi = mid - 1;
    }
    const days = (cap: number) => { let d = 1, load = 0; for (let w = 1; w <= 10; w++) { if (load + w > cap) { d++; load = 0; } load += w; } return d; };
    const caps = nums(truck.values), tried: number[] = []; let l = 10, h = 55;
    expect([caps[0], caps.at(-1)]).toEqual([l, h]);
    truck.frames.slice(1).forEach((f) => {
      const mid = (l + h) >> 1, ok = days(mid) <= 5; tried.push(mid);
      expect(f.note.en).toContain(ok ? `${mid} works` : `${mid} doesn't work`);
      if (ok) h = mid; else l = mid + 1;
      const kept = caps.map((c, k) => [c, k]).filter(([c]) => c >= l && c <= h).map(([, k]) => k);
      expect(win(f), `after ${mid}`).toEqual([kept[0], kept.at(-1)]);
      expect(f.out, `after ${mid}`).toEqual(caps.map((_, k) => k).filter((k) => !kept.includes(k)));
    });
    expect(l).toBe(h); expect(caps[truck.frames.at(-1)!.at![0]]).toBe(l);
    expect([...tried].sort((x, y) => x - y)).toEqual(caps.slice(1, -1));
  });

  it("linked lists: at each node, one arrow turns and nothing is lost", () => {
    const [, insert, back] = shows("linked-lists", "frames");
    expect(insert.frames[1].values).toEqual([7, 3, 4, 9, 5]);
    const n = back.values.length;
    expect(back.frames[0].arrows).toEqual(Array(n - 1).fill("→"));
    back.frames.slice(1).forEach((f, i) => expect(f.arrows).toEqual(Array.from({ length: n - 1 }, (_, k) => (k < i ? "←" : k === i ? "" : "→"))));
  });

  it("binary trees: heights, the queue and the search are the real ones", () => {
    const [, height, level, find] = shows("binary-trees", "frames"), t = nums(height.values);
    const h = (k: number): number => (k >= t.length ? 0 : 1 + Math.max(h(2 * k + 1), h(2 * k + 2)));
    for (const f of height.frames.slice(1)) expect(f.note.en).toContain(`${h(2 * f.at![0] + 1)} and ${h(2 * f.at![0] + 2)}. It answers`);
    expect(height.frames.at(-1)!.note.en).toContain(`= ${h(0)}`);
    const queue = [0];
    expect(level.frames[0].items).toEqual([t[0]]);
    for (const f of level.frames.slice(1)) { const k = queue.shift()!; expect(f.at).toEqual([k]); queue.push(2 * k + 1, 2 * k + 2); expect(f.items).toEqual(queue.map((x) => t[x])); }
    let k = 0; for (const f of find.frames) { expect(f.at).toEqual([k]); if (t[k] !== 6) k = 2 * k + (6 < t[k] ? 1 : 2); }
    const order = (x: number): number[] => (x >= t.length ? [] : [...order(2 * x + 1), t[x], ...order(2 * x + 2)]);
    expect(order(0)).toEqual([...t].sort((a, b) => a - b));
  });

  it("stacks: brackets and temperatures leave the pile when the algorithm says so", () => {
    const [pairs, days] = shows("monotonic-stack", "frames"), open: string[] = [];
    pairs.frames.forEach((f, i) => { const c = String(pairs.values[i]); if ("([".includes(c)) open.push(c); else expect("([".indexOf(open.pop()!)).toBe(")]".indexOf(c)); expect(f.items).toEqual(open); });
    const t = nums(days.values), pile: number[] = [];
    days.frames.slice(0, t.length).forEach((f, i) => {
      while (pile.length && t[pile.at(-1)!] < t[i]) { const j = pile.pop()!; expect(f.note.en).toMatch(new RegExp(`the ${t[j]} \\((waited )?${i - j}\\b`)); }
      pile.push(i); expect(f.items).toEqual(pile.map((k) => t[k]));
    });
  });

  it("heaps: the chairs hold the best three, and the tree keeps its rule", () => {
    const [chairs, tree] = shows("heaps-top-k", "frames"), v = nums(chairs.values);
    chairs.frames.forEach((f, i) => expect(f.items).toEqual(v.slice(0, i + 1).sort((a, b) => b - a).slice(0, 3).reverse()));
    const broken = (x: number[]) => x.map((_, k) => k).filter((k) => k && x[(k - 1) >> 1] > x[k]);
    for (const f of tree.frames) expect(broken(nums(f.values ?? tree.values))).toEqual(f.mark ?? []);
    // the hand-sized heap is the one heapq would build
    const up = [...nums(tree.values), 4]; for (let k = up.length - 1; k && up[(k - 1) >> 1] > up[k]; k = (k - 1) >> 1) [up[k], up[(k - 1) >> 1]] = [up[(k - 1) >> 1], up[k]];
    expect(tree.frames.at(-1)!.values).toEqual(up);
  });

  it("intervals: merging and counting give what the bars show", () => {
    const [sort, merge, rooms] = shows("intervals", "spans");
    const sorted = [...sort.frames[0].bars].sort((a, b) => a[0] - b[0]);
    expect(sort.frames[1].bars).toEqual(sorted);
    const out: number[][] = []; for (const [s, e] of sorted) { const last = out.at(-1); if (last && s <= last[1]) last[1] = Math.max(last[1], e); else out.push([s, e]); }
    expect(merge.frames.at(-1)!.bars).toEqual(out);
    let most = 0;
    for (const f of rooms.frames) {
      const on = f.bars.map(([s, e], k) => (s <= f.now! && f.now! < e ? k : -1)).filter((k) => k >= 0); most = Math.max(most, on.length);
      expect(f.at ?? [], `at ${f.now}`).toEqual(on);
      if (on.length) expect(f.note.en).toContain(`Counter at ${on.length}`);
    }
    expect(rooms.frames.at(-1)!.note.en).toContain(`you need ${most} rooms`);
  });
});

describe("the code in a lesson runs and does what the lesson says", () => {
  let py: { runPython: (code: string, o?: { globals: unknown }) => unknown; globals: { get: (k: string) => () => unknown } };
  beforeAll(async () => {
    const dir = path.join(process.cwd(), "node_modules", "pyodide");
    const { loadPyodide } = await import(path.join(dir, "pyodide.mjs"));
    py = await loadPyodide({ indexURL: dir + "/" });
  }, 120_000);

  const NODE = "class N:\n    def __init__(self, val=0, next=None, left=None, right=None):\n        self.val, self.next, self.left, self.right = val, next, left, right\n";
  const CHECKS: Record<string, string> = {
    "hash-maps": "two_sum([8, 3, 5, 11, 4], 15) == (3, 4) and two_sum([5, 1], 10) is None",
    "prefix-sums": "build([3, 6, 2, 9, 4]) == [0, 3, 9, 11, 20, 24] and stretch(build([3, 6, 2, 9, 4]), 2, 4) == 11",
    "two-pointers": "pair_with_sum([5, 12, 18, 22, 32, 41], 50) == (2, 4)",
    "binary-search": "[first_at_least([4, 9, 18, 31, 47, 61, 83], x) for x in (4, 47, 48, 99)] == [0, 4, 5, 7]",
    "linked-lists": "(lambda h: [h.val, h.next.val, h.next.next.val, h.next.next.next])(reverse(N(1, N(2, N(3))))) == [3, 2, 1, None] and reverse(None) is None",
    "binary-trees": "count(N(8, left=N(3, left=N(1), right=N(6)), right=N(10, left=N(9), right=N(14)))) == 7",
    "monotonic-stack": "days_to_warmer([73, 71, 69, 72, 76]) == [4, 2, 1, 1, 0]",
    "heaps-top-k": "sorted(top_k([62, 80, 45, 71, 90, 58], 3)) == [71, 80, 90]",
    "intervals": "merge([[8, 10], [2, 6], [9, 12], [1, 3]]) == [[1, 6], [8, 12]] and merge([[1, 9], [4, 5]]) == [[1, 9]]",
  };
  it.each(Object.entries(CHECKS))("%s", (id, check) => {
    const code = shows(id, "code").map((x) => x.source).join("\n");
    expect(py.runPython(`${NODE}${code}\n${check}`, { globals: py.globals.get("dict")() })).toBe(true);
  });
});
