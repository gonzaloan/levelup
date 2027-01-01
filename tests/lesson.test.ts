// Lessons: something to do in most steps, and nothing shown that the real algorithm wouldn't do.
// Every prepared run is replayed here, and every piece of code runs in real Python (Pyodide).
import { readFileSync, readdirSync } from "node:fs";
import path, { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { DISGUISES, abroad, agree, airport, around, arrive, arrived, asOf, atCut, attempts, balance, ballots, barbers, beaten, bestDraft, bestQuestion, bill, binder, blocked, blueprint, bm25, bookshop, boost, boots, border, bothWrote, brew, buffet, building, byHeart, calculator, camping, captains, carried, catsitter, chain, chances, change, cheapest, checkQuote, chef, chilly, choose, cipher, clerks, climbs, cloakroom, complaints, connectors, courier, cover, crayon, crew, curve, cutUp, develop, disguise, door, doorsteps, doorway, doubtCost, doubts, downhill, drafted, drawers, drive, duel, enters, entrance, errand, explore, fair, faults, fewest, filing, finish, flagged, flatten, flyers, fooled, fridays, fridge, gate, giveBack, goodSide, gps, grade, guesses, guests, halves, heirs, helper, hold, hop, house, imitate, inARow, jackets, jars, jot, jury, keepers, keylist, lamps, lasts, layout, leak, learner, ledger, legs, lemonade, lets, library, lineup, lists, load, looks, lunches, mailbox, majority, marked, mayBe, maze, mechanic, meets, mergePair, mess, mingle, minutesIn, mise, misses, mixer, moped, motto, muddy, napkin, nearest, neighbours, nextFeed, noticed, oddities, offBy, offices, onTable, onTrain, outer, pairCounts, parade, pen, phones, piano, picks, pieces, pocket, poll, poster, powerCuts, psi, quarrels, questions, quota, rail, ranking, readPage, reception, redial, refill, refunds, remembered, repairs, repeats, replan, rerank, resend, resume, resync, reused, rewind, ride, rings, robot, route, rrf, rumor, rung, rush, saidIn, salty, sample, schedule, scoops, scribble, seal, seating, seatings, send, served, shade, share, shelfOf, shortest, shown, shrink, sieves, sift, silence, sketches, smudges, sold, squeeze, stall, stamp, starts, stock, streak, supper, tables, tabs, tale, tally, target, tasting, tattoo, terms, thompson, tidied, till, topP, totals, toys, tray, treehouse, triage, trivia, truly, tunnel, twins, typical, umbrella, under, unseen, upkeep, upload, vacuums, waiting, wander, watches, water, wheel, whisper, wordByWord, written, zones, type Again, type Door, type Jot, type Sync, type Turn, bikes, books, funnel, kitchen, showing, trial } from "@/lib/lesson-sims";
import type { Concept, LessonFrame, LessonStep } from "@/lib/types";

const ROOT = join(__dirname, "../content/concepts");
const lessons = readdirSync(ROOT).flatMap((d) => readdirSync(join(ROOT, d)).map((f) => JSON.parse(readFileSync(join(ROOT, d, f), "utf8")) as Concept)).filter((c) => c.lesson);

type Show = NonNullable<LessonStep["show"]>;
type Of<K extends Show["kind"]> = Extract<Show, { kind: K }>;
/** The shows of one kind in a lesson, in order. */
const shows = <K extends Show["kind"]>(id: string, kind: K) => lessons.find((c) => c.id === id)!.lesson!.flatMap((x) => (x.show?.kind === kind ? [x.show as Of<K>] : []));
const nums = (v: unknown[]) => v as number[];
const LANGS = ["en", "es"] as const;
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

describe("lessons about language models", () => {
  const pct = (x: number) => `${Math.round(100 * x)}%`;
  const bars = (id: string, nth = 0) => shows(id, "pick")[nth].options.map((o) => o.rows!.map((r) => (typeof r.value === "string" ? r.value : r.value.en)));

  it("tokens: gluing the most frequent pair leaves the pieces the lesson then shows", () => {
    const [game] = shows("tokens", "merge");
    let words = game.words.map((w) => [...w]); const learned: string[] = [];
    for (let top = pairCounts(words)[0]; top[2] > 1; top = pairCounts(words)[0]) { words = words.map((w) => mergePair(w, top[0], top[1])); learned.push(top[0] + top[1]); if (!pairCounts(words).length) break; }
    expect(words.map((w) => w.join(""))).toEqual(game.words);
    expect(words[0].length).toBeLessThan(game.words[0].length); expect(learned.length).toBeGreaterThanOrEqual(2);
    expect(mergePair([..."aaa"], "a", "a")).toEqual(["aa", "a"]);
  });

  it("tokens: every split puts the word back together", () => {
    const [real, berry] = shows("tokens", "frames");
    for (const f of real.frames.slice(1)) expect(f.items!.length).toBe(f.values!.length);
    expect(berry.frames[1].values!.join("")).toBe(berry.values.join(""));
    expect(berry.frames[0].at!.map((k) => berry.values[k])).toEqual(["r", "r", "r"]);
    expect(berry.values.filter((x) => x === "r")).toHaveLength(3);
    const [, , dog] = shows("tokens", "frames");
    expect([dog.values.length, ...dog.frames.slice(1).map((f) => f.values!.length)]).toEqual([7, 8, 11]);
    expect(dog.frames[1].values!.join("")).toBe(dog.frames[2].values!.join(""));
  });

  it("embeddings: on the map, everything lands next to its own kind", () => {
    const [map] = shows("embeddings", "map");
    map.points.forEach((_, k) => expect(nearest(map.points, k, 2).map((j) => Math.floor(j / 3)), map.points[k].label.en).toEqual(Array(2).fill(Math.floor(k / 3))));
  });

  it("transformer and KV cache: each run reads what it says", () => {
    const [write] = shows("transformer", "frames");
    write.frames.slice(1).forEach((f) => { expect(f.at).toEqual([f.values!.length - 1]); expect(f.on).toEqual(f.values!.slice(0, -1).map((_, k) => k)); });
    const [, , sum] = shows("transformer", "frames");
    expect(nums(sum.frames[1].values!).map((x, k) => x - nums(sum.values)[k])).toEqual([0, 1, 0, 3]);
    expect(nums(sum.frames[2].values!).map((x, k) => x - nums(sum.frames[1].values!)[k])).toEqual([1, 0, -1, 0]);
    const [slow, fast] = shows("kv-cache", "frames"), add = (v: unknown[]) => nums(v).reduce((a, b) => a + b);
    slow.frames.forEach((f, i) => expect(f.items).toEqual([4, 5, 6].slice(0, i + 1)));
    fast.frames.forEach((f, i) => { expect(f.items).toEqual([4, 1, 1].slice(0, i + 1)); expect(f.at!.length).toBe(f.items!.at(-1)); });
    expect(slow.frames.at(-1)!.note.en).toContain(`${add(slow.frames.at(-1)!.items!)} readings`);
    expect(fast.frames.at(-1)!.note.en).toContain(`${add(fast.frames.at(-1)!.items!)} readings instead of ${add(slow.frames.at(-1)!.items!)}`);
  });

  it("KV cache: the memory table is the real sum", () => {
    bars("kv-cache").forEach(([notes, users], k) => {
      const gib = ([8, 32, 128][k] * 1024 * 128) / 1024 ** 2;
      expect(notes).toBe(`${gib} GiB`);
      expect(Math.abs(Number(users.slice(1)) - 55e9 / 1024 ** 3 / gib)).toBeLessThan(1.5);
    });
  });

  it("attention: the percentages come from the points, and the table grows with the square", () => {
    const [run] = shows("attention", "frames");
    expect(run.frames.at(-1)!.items).toEqual(chances(nums(run.frames.at(-2)!.items!)).map(pct));
    const [look] = shows("attention", "look");
    for (const [w, seen] of [[4, 1], [6, 1]]) expect(look.rows[w].weights.indexOf(Math.max(...look.rows[w].weights))).toBe(seen);
    expect(look.words[1]).toEqual({ en: "dog", es: "perro" });
    bars("attention").forEach(([v], k) => expect(Number(v.split(" ")[0])).toBe((1000 * 2 ** k) ** 2 / 1e6));
  });

  it("context window: what you send and what you've paid for", () => {
    bars("context-window").forEach(([now, paid], k) => {
      const m = [1, 10, 40][k], n = (x: number) => x.toLocaleString("en-US");
      expect([now, paid]).toEqual([n(3000 + 600 * m), n(3000 * m + (600 * m * (m + 1)) / 2)]);
    });
  });

  it("sampling: temperature sharpens or spreads, top-p cuts, and the draw follows", () => {
    const [temp, top] = shows("sampling", "chances");
    expect(chances(temp.scores).map((x) => Math.round(1000 * x) / 1000)).toEqual([0.652, 0.24, 0.088, 0.02]);
    expect(temp.options.map((t) => Math.round(1000 * chances(temp.scores, t)[0]) / 1000)).toEqual([0.993, 0.767, 0.652, 0.534]);
    expect(top.options.map((p) => topP(chances(top.scores), p).filter(Boolean).length)).toEqual([4, 3, 2, 1]);
    topP([0.5, 0.3, 0.2], 0.8).forEach((x, k) => expect(x).toBeCloseTo([0.625, 0.375, 0][k], 9));
    const p = chances(temp.scores), got = picks(p, 4000, 1);
    p.forEach((x, k) => expect(Math.abs(got.filter((g) => g === k).length / 4000 - x)).toBeLessThan(0.03));
    expect(picks([0, 1, 0], 50, 3)).toEqual(Array(50).fill(1));
  });

  it("chain of thought: the scratch paper adds up", () => {
    const [run] = shows("chain-of-thought", "frames"), month = 240 / 12, left = 12 - 5;
    const last = run.frames.at(-1)!.items!.map((x) => (typeof x === "object" ? x.en : x));
    expect(last).toEqual([`$${month} a month`, `${left} months`, `$${month * left}`, `$${month * left - 20}`]);
    run.frames.forEach((f, i) => expect(f.items!.length).toBe(i + 1));
    expect(lessons.find((c) => c.id === "chain-of-thought")!.lesson![0].ask!.options[0].en).toBe(last.at(-1));
  });

  it("structured outputs: only what fits is picked, and it spells the form", () => {
    const [run] = shows("structured-outputs", "frames");
    run.frames.forEach((f, i) => { const row = f.values ?? run.values; expect(f.items!.at(-1)).toBe(row[f.at![0]]); expect(f.items!.length).toBe(i + 1); expect(f.out).not.toContain(f.at![0]); });
    expect(JSON.parse(run.frames.at(-1)!.items!.join(""))).toEqual({ total: 1200 });
  });

  it("prompt caching: reuse stops at the first change, and saving pays off from the second call", () => {
    const [{ blocks }] = shows("prompt-caching", "order");
    expect(reused(blocks)).toBe(0);
    expect(reused([...blocks].sort((a, b) => Number(!!a.changes) - Number(!!b.changes)))).toBe(52000);
    expect(reused([blocks[1], blocks[0], blocks[3]])).toBe(2000);
    expect(reused([{ tokens: 5 }, { tokens: 7 }])).toBe(12);
    bars("prompt-caching").forEach(([plain, saved], k) => { const n = [1, 2, 10][k]; expect([Number(plain), Number(saved)]).toEqual([n, Math.round(100 * (1.25 + 0.1 * (n - 1))) / 100]); });
  });

  it("context rot: the best pieces end up at both ends, and the memory test counts by thirds", () => {
    const [run] = shows("context-rot", "frames"), r = nums(run.values);
    expect(run.frames.at(-1)!.values).toEqual([...r.filter((_, k) => k % 2 === 0), ...r.filter((_, k) => k % 2).reverse()]);
    expect(remembered(12, [0, 1, 3, 5, 11, 12, 14])).toEqual([3, 1, 1]);
    const [test] = shows("context-rot", "recall"), all = [...test.words, ...test.decoys].map((w) => w.es);
    expect(new Set(all).size).toBe(all.length);
  });

  it("every prompt you build ends with nothing left to fix", () => {
    for (const id of ["prompt-anatomy", "prompt-patterns"]) for (const show of shows(id, "parts")) expect(show.out.some((o) => o.on), id).toBe(true);
  });

  it("hallucinations: the exam scores and the two models add up", () => {
    const right = 100 / 4, [free, fined] = bars("hallucinations");
    expect([free[0], fined[0]]).toEqual([`${right} points`, `−${100 - right - right} points`]);
    for (const m of bars("hallucinations", 1)) expect(m.map(parseFloat).reduce((a, b) => a + b)).toBe(100);
  });
});

describe("lessons about searching your documents", () => {
  const bars = (id: string, nth = 0) => shows(id, "pick")[nth].options.map((o) => o.rows!.map((r) => (typeof r.value === "string" ? r.value : r.value.en)));
  /** Where the text that answers comes out, for each question and each way to search (0 = not there). */
  const places = (show: Of<"search">, l: "en" | "es") => show.queries.map((q) => {
    const docs = show.docs.map((d) => d[l]), words = ranking(bm25(docs, q.text[l])), close = ranking(q.close), both = ranking(rrf([words, close], docs.length));
    return Object.fromEntries(show.by.map((by) => [by, ({ words, meaning: close, both })[by].indexOf(q.want) + 1]));
  });

  it("the word search ignores accents, capitals and filler, and keeps codes whole", () => {
    expect(terms("¿Quién paga mi TAXI? Error E-1043.")).toEqual(["paga", "taxi", "error", "e-1043"]);
    expect(marked("Vacaciones: 22 días.", "dias de vacaciones").filter((x) => x.hit).map((x) => x.text)).toEqual(["Vacaciones", "días"]);
    expect(marked("Vacaciones: 22 días.", "dias").map((x) => x.text).join("")).toBe("Vacaciones: 22 días.");
  });

  it.each(LANGS)("each search finds or misses what the lesson says (%s)", (l) => {
    expect(places(shows("rag", "search")[0], l)).toEqual([{ words: 1 }, { words: 1 }, { words: 0 }]);
    expect(places(shows("bm25", "search")[0], l)).toEqual([{ words: 1 }, { words: 1 }, { words: 0 }]);
    const taxi = shows("rag", "search")[0], key = shows("bm25", "search")[0];
    for (const x of [taxi, key]) expect(ranking(bm25(x.docs.map((d) => d[l]), x.queries[2].text[l]))).toEqual([]);
    const [two, three] = shows("hybrid-search", "search");
    expect(places(two, l)).toEqual([{ words: 1, meaning: 2 }, { words: 0, meaning: 1 }]);
    for (const x of places(three, l)) expect(x.both).toBe(1);
  });

  it("BM25: rare words, repeats and length are the numbers in the text", () => {
    const idf = (n: number, df: number) => Math.log(1 + (n - df + 0.5) / (df + 0.5));
    expect(idf(200_000, 37)).toBeCloseTo(8.6, 1); expect(idf(200_000, 100_000)).toBeCloseTo(0.7, 1);
    expect(Math.round(idf(200_000, 37) / idf(200_000, 100_000))).toBe(12);
    expect(bars("bm25").map(([v]) => Number(v))).toEqual([1, 2, 10].map((n, k) => Number(repeats(n).toFixed(k === 2 ? 2 : 1))));
    expect(repeats(1e9)).toBeLessThanOrEqual(2.2);
    const docs = shows("bm25", "search")[0].docs.map((d) => d.es);
    expect(docs.filter((d) => terms(d).includes("error"))).toHaveLength(3); expect(docs.filter((d) => terms(d).includes("e-1043"))).toHaveLength(1);
  });

  it("RRF: agreeing beats being the favorite, by the numbers shown", () => {
    const r = (...p: number[]) => p.reduce((a, x) => a + 1 / (60 + x), 0);
    expect([r(1), r(3, 3), r(1, 1), r(12, 1)].map((x) => x.toFixed(3))).toEqual(["0.016", "0.032", "0.033", "0.030"]);
    expect(rrf([[2, 0], [0, 2]], 3)).toEqual([r(2, 1), 0, r(1, 2)]);
  });

  it("reranking: only what it reads can move up", () => {
    const [x] = shows("reranking", "rerank"), place = (pool: number) => rerank(x.docs.map((d) => d.fast), x.docs.map((d) => d.careful), pool).indexOf(x.want) + 1;
    expect(x.pools.map(place)).toEqual([5, 5, 1]);
    expect(bars("reranking").map(([v]) => v)).toEqual(["0.1 s", "20 s", `${Math.round((1e6 * 0.002) / 60)} min`]);
  });

  it("chunking: the manual can be cut well, and the mixed piece is nobody's closest", () => {
    const [c] = shows("chunking", "cut"), t = c.lines.map((l) => l.topic);
    expect(pieces(t, t.map(() => false))).toHaveLength(1);
    const good = pieces(t, t.map((x, i) => x !== t[i + 1]));
    expect(good).toHaveLength(c.topics.length); for (const p of good) expect(p.topics).toHaveLength(1);
    const [map] = shows("chunking", "map"), all = map.points.length - 1;
    for (const q of [1, 3, 5]) expect(nearest(map.points, q, 1)).toEqual([q - 1]);
    map.points.slice(0, all).forEach((_, k) => expect(nearest(map.points, k, 1)).not.toContain(all));
  });

  it("parsing: line by line mixes the columns, column by column doesn't", () => {
    const [p] = shows("document-parsing", "page"), es = { head: p.head.es, left: p.left.map((x) => x.es), right: p.right.map((x) => x.es), foot: p.foot.es };
    expect(readPage(es, "across")).toContain("Las ventas Los costos subieron 4% bajaron 2%");
    expect(readPage(es, "clean")).toBe("Las ventas subieron 4% en México. Los costos bajaron 2% en Chile.");
    expect(readPage(es, "columns")).toBe(`${es.head} ${readPage(es, "clean")} ${es.foot}`);
  });

  it("filters: removed later there is little or nothing left, skipped before there are three", () => {
    const got = (id: string, who: number, before: boolean) => { const [f] = shows(id, "filter"); return gate(f.docs.length, f.people[who].can, f.keep, before).filter((x) => x === "in").length; };
    expect([got("vector-databases", 1, false), got("vector-databases", 1, true)]).toEqual([1, 3]);
    expect([got("permission-aware-retrieval", 0, false), got("permission-aware-retrieval", 0, true), got("permission-aware-retrieval", 1, false)]).toEqual([0, 3, 3]);
  });

  it("citations: the program catches two, and lets one through that only a reader catches", () => {
    const [v] = shows("citations-grounding", "verify"), claim = JSON.parse(shows("citations-grounding", "code")[0].source) as { source: string; quote: string };
    for (const l of LANGS) {
      const src = v.sources.map((x) => ({ id: x.id, text: x.text[l] }));
      expect(v.claims.map((c) => checkQuote(src, c.id, c.quote[l]))).toEqual(["ok", "no-source", "no-quote", "ok"]);
    }
    expect(v.claims.map((c) => c.backs)).toEqual([true, false, false, false]);
    expect(checkQuote(v.sources.map((x) => ({ id: x.id, text: x.text.en })), claim.source, claim.quote)).toBe("ok");
  });

  it("sizes: memory and time are the real sums", () => {
    const gb = (texts: number, dims: number, bytes: number) => (texts * dims * bytes) / 1e9;
    bars("embedding-models", 1).forEach(([v], k) => expect(v).toBe(`~${Math.round(gb(1e6, [256, 1024, 3072][k], 4))} GB`));
    expect(bars("vector-databases", 1)).toEqual([[`~${gb(1e6, 1536, 4).toFixed(0)} GB`, `~${gb(1e6, 1536, 1).toFixed(1)} GB`], [`~${gb(3e6, 1536, 4).toFixed(0)} GB`, `~${gb(3e6, 1536, 1).toFixed(1)} GB`], [`~${(gb(3e8, 1536, 4) / 1000).toFixed(1)} TB`, "~460 GB"]]);
    expect(gb(3e8, 1536, 1)).toBeCloseTo(460.8);
    const [map] = shows("vector-databases", "map");
    map.points.forEach((p, k) => expect(nearest(map.points, k, 2).map((j) => Math.floor(j / 3)), p.label.en).toEqual(Array(2).fill(Math.floor(k / 3))));
    expect(bars("vector-databases").map(([v]) => v)).toEqual(["0.1 ms", "0.1 s", "10 s"]);
  });
});

describe("lessons about agents", () => {
  const rows = (id: string, nth = 0) => shows(id, "pick").filter((p) => p.options[0].rows)[nth].options.map((o) => o.rows!.map((r) => r.value as string));
  const pct = (rate: number, steps: number, again = false) => Math.round(100 * arrive(rate, steps, again));

  it("be the agent: the shortest way works, and nothing can be skipped", () => {
    const [q] = shows("react", "quest"), needs = q.actions.map((a) => a.needs), way = [3, 2, 0, 1];
    expect(explore(needs, way)).toEqual(["got", "got", "got", "got"]); expect(way.at(-1)).toBe(q.end); expect(fewest(needs, q.end)).toBe(way.length);
    for (const skip of way.slice(0, -1)) expect(explore(needs, way.filter((x) => x !== skip)).at(-1)).toBe("early");
    expect(explore(needs, [3, 3])).toEqual(["got", "again"]);
    expect(q.actions[0].needs, "the first button is not the answer").not.toEqual([]);
  });

  it("errors pile up by the numbers the lessons say", () => {
    expect([pct(95, 10), pct(95, 20), pct(99, 20), pct(95, 5), pct(95, 1)]).toEqual([60, 36, 82, 77, 95]);
    expect(pct(95, 5, true)).toBe(99);
    for (const [id, pairs] of Object.entries({ "agent-reliability": [[95, 10], [95, 20], [99, 20]], "agents-vs-workflows": [[95, 10]], "prompt-chaining": [[95, 5]] })) {
      const [o] = shows(id, "odds"); for (const [r, n] of pairs) { expect(o.rates).toContain(r); expect(o.steps).toContain(n); }
    }
  });

  it("each step reads the ones before it again; sorting first costs less than half", () => {
    const read = (n: number) => ((n * (n - 1)) / 2) * 1000;
    expect(rows("react").map(([v]) => v)).toEqual([5, 10, 20].map((n) => read(n).toLocaleString("en-US")));
    expect(rows("routing")).toEqual([["100"], [100 * 0.05, 60 * 0.05, 40].map(String)]);
    expect([100 * 0.05, 60 * 0.05, 40].reduce((x, y) => x + y)).toBe(48);
    expect(rows("mcp").map(([v]) => v)).toEqual(["~55,000", `~${(55_000 / 5).toLocaleString("en-US")}`]);
  });

  it("the kitchen waits for the slowest, and a limit leaves one out", () => {
    const [kitchen, checks] = shows("parallelization", "clock"), wait = (c: typeof kitchen, once: boolean, limit?: number) => Math.max(...schedule(c.tasks.map((x) => x.time), once, limit).map((x) => x.end));
    expect([wait(kitchen, false), wait(kitchen, true)]).toEqual([25, 12]);
    expect([wait(checks, false), wait(checks, true), wait(checks, true, checks.limit)]).toEqual([39, 30, 10]);
    expect(schedule([4, 5, 30], true, 10).map((x) => x.cut)).toEqual([false, false, true]);
  });

  it("votes: one is enough catches all with false alarms, all of them catches one", () => {
    const [v] = shows("parallelization", "vote"), count = (rule: "any" | "most" | "all") => [true, false].map((bad) => v.cases.filter((c) => c.bad === bad && flagged(c.votes, rule)).length);
    expect([count("any"), count("most"), count("all")]).toEqual([[3, 2], [2, 0], [1, 0]]);
  });

  it("cables: per pair or shared, by the numbers in the key points", () => {
    const [p] = shows("mcp", "plugs");
    expect(p.sizes.map(([a, b]) => [connectors(a, b, false), connectors(a, b, true)])).toEqual([[6, 5], [24, 10]]);
  });

  it("no sorting game can be won by always tapping the same place", () => {
    for (const c of lessons) for (const x of shows(c.id, "sort")) for (const k of x.bins.keys()) {
      const n = x.items.filter((i) => i.bin === k).length; // with only two places, as even as it can be
      if (x.bins.length === 2) expect(n, c.id).toBeLessThanOrEqual(Math.ceil(x.items.length / 2)); else expect(n, c.id).toBeLessThan(x.items.length / 2);
    }
  });
});

describe("lessons about measuring quality", () => {
  const total = (id: string) => { const [x] = shows(id, "slices"), n = x.groups.reduce((a, g) => a + g.n, 0); return [0, 1].map((v) => share(x.groups.reduce((a, g) => a + g.pass[v], 0), n)); };
  const caught = (id: string) => { const [x] = shows(id, "checks"); return x.checks.map(({ stops }) => [true, false].map((bad) => x.cases.filter((c, k) => c.bad === bad && stops.includes(k)).length)); };

  it("the total goes up while a group goes down, by the numbers the example gives", () => {
    const by = (id: string) => shows(id, "slices")[0].groups.map((g) => g.pass.map((p) => share(p, g.n)));
    expect(total("eval-driven-development")).toEqual([82, 89]); expect(by("eval-driven-development").slice(0, 2)).toEqual([[52, 96], [91, 78]]);
    expect(total("golden-datasets")).toEqual([83, 87]); expect(by("golden-datasets").slice(1)).toEqual([[90, 70], [90, 60]]);
    expect(shows("golden-datasets", "slices")[0].groups.reduce((a, g) => a + g.n, 0)).toBe(204);
  });

  it("a whole turn: read, write tests, change, measure, publish", () => {
    const [q] = shows("eval-driven-development", "quest"), needs = q.actions.map((a) => a.needs), way = [4, 2, 0, 3, 1];
    expect(explore(needs, way).every((x) => x === "got")).toBe(true); expect(way.at(-1)).toBe(q.end); expect(fewest(needs, q.end)).toBe(5);
    for (const skip of way.slice(0, -1)) expect(explore(needs, way.filter((x) => x !== skip)).at(-1)).toBe("early");
  });

  it("each check stops what a program would stop, and only the amount is right", () => {
    const [x] = shows("deterministic-graders", "checks");
    const read = (s: string) => { try { return JSON.parse(s) as { amount?: number }; } catch { return null; } };
    const stop: ((s: string) => boolean)[] = [(s) => !read(s), (s) => read(s)?.amount === undefined, (s) => s !== '{"amount": 50}', (s) => read(s)?.amount !== 50];
    for (const l of ["en", "es"] as const) x.checks.forEach((c, i) => expect(c.stops, c.label.en).toEqual(x.cases.flatMap((y, k) => (stop[i](y.text[l]) ? [k] : []))));
    expect(caught("deterministic-graders")).toEqual([[1, 0], [2, 0], [3, 1], [3, 0]]);
    expect(caught("llm-as-judge")).toEqual([[2, 0], [3, 0]]);
  });

  it("the spam filter: raise the cut, and precision goes up while recall goes down", () => {
    const [x] = shows("classification-metrics", "cutoff"), at = x.cuts.map((c) => atCut(x.items, c));
    expect(at.map((r) => [r.hits, r.flagged, r.real])).toEqual([[4, 7, 4], [3, 5, 4], [3, 4, 4], [2, 2, 4]]);
    const p = at.map((r) => r.hits / r.flagged), r = at.map((y) => y.hits / y.real);
    expect(p).toEqual([...p].sort((a, b) => a - b)); expect(r).toEqual([...r].sort((a, b) => b - a));
    expect(share(90, 490)).toBe(18); expect(Math.round(9900 * 0.04)).toBe(396);
  });

  it("luck: few questions jump a lot, many hardly move, and both sit around the real figure", () => {
    const [x] = shows("nondeterminism", "luck"), five = (n: number) => Array.from({ length: 5 }, (_, k) => share(sample(x.rate, n, k + 1), n)), width = (n: number) => Math.max(...five(n)) - Math.min(...five(n));
    expect(width(20)).toBeGreaterThanOrEqual(15); expect(width(400)).toBeLessThanOrEqual(6); expect(width(100)).toBeLessThan(width(20)); expect(width(400)).toBeLessThan(width(100));
    for (const n of x.sizes) { expect(Math.min(...five(n)), String(n)).toBeLessThanOrEqual(x.rate); expect(Math.max(...five(n)), String(n)).toBeGreaterThanOrEqual(x.rate); }
  });

  it("tries: one good one is easy, all of them is hard; and the margins are the real ones", () => {
    const pct = (rate: number, k: number, all: boolean) => Math.round(100 * inARow(rate, k, all));
    expect([pct(90, 3, true), pct(90, 7, true), pct(70, 3, false), pct(50, 1, true)]).toEqual([73, 48, 97, 50]);
    const margin = (p: number, n: number) => 196 * Math.sqrt((p * (1 - p)) / n), shown = (id: string, lesson: number) => (lessons.find((c) => c.id === id)!.lesson![lesson].show as { options: { label: { en: string }; rows: { value: string | { en: string } }[] }[] }).options.map((o) => [Number(o.label.en.replace(",", "")), Number((typeof o.rows[0].value === "string" ? o.rows[0].value : o.rows[0].value.en).match(/\d+/)![0])]);
    for (const [n, m] of shown("nondeterminism", 3)) expect(Math.round(margin(0.5, n))).toBe(m);
    for (const [n, m] of shown("golden-datasets", 6)) expect(Math.round(margin(0.8, n))).toBe(m);
  });

  it("a canary finds the same problem with twenty times fewer people", () => {
    const [who] = shows("offline-online-evals", "pick").filter((p) => p.options[0].rows?.[0].value === "300");
    expect(who.options.map((o) => Number(o.rows![0].value))).toEqual([10_000 * 0.03, 10_000 * 0.05 * 0.03]);
  });
});

describe("lessons about running a model for real", () => {
  const rows = (id: string, nth: number) => shows(id, "pick")[nth].options.map((o) => (o.rows ?? []).map((r) => (typeof r.value === "string" ? r.value : r.value.en)));
  const num = (x: string) => Number(x.replace(/[^0-9.]/g, ""));

  it("the wait: words come at their pace, and a whole answer shows only at the end", () => {
    expect([0.39, 0.4, 0.9, 99].map((at) => written(10, 0.4, 250, at))).toEqual([0, 1, 3, 10]);
    expect([2, lasts(10, 0.4, 250)].map((at) => written(10, 0.4, 250, at, true))).toEqual([0, 10]);
    for (const c of lessons) for (const x of shows(c.id, "live")) for (const l of ["en", "es"] as const) for (const o of x.options) { const n = x.answer[l].split(" ").length; expect(written(n, o.first, o.gap, lasts(n, o.first, o.gap), o.whole)).toBe(n); }
    const [a] = shows("inference-metrics", "live"); for (const l of ["en", "es"] as const) { const n = a.answer[l].split(" ").length, [soon, late] = a.options.map((o) => lasts(n, o.first, o.gap)); expect(late).toBeLessThan(soon); }
    const [st] = shows("streaming", "live"); expect(lasts(24, st.options[0].first, st.options[0].gap)).toBe(lasts(24, st.options[1].first, st.options[1].gap)); expect(st.options.map((o) => !!o.whole)).toEqual([true, false]);
  });

  it("20 waits: the average looks fine, and p95 shows who waits", () => {
    const [{ waits }] = shows("inference-metrics", "waits");
    expect(typical(waits, "mean")).toBeCloseTo(1.25, 1); expect(typical(waits, "p50")).toBe(0.6); expect(typical(waits, "p95")).toBe(6.2); expect(waits.filter((w) => w <= 6.2)).toHaveLength(19);
    expect(waits.filter((w) => w > 2 * typical(waits, "mean"))).toEqual([6.2, 8]);
  });

  it("a contract freezes everyone for a second, and in pieces nobody notices", () => {
    const [x] = shows("prefill-decode", "stall"), run = (n: number) => stall(x.gap, x.read, n, x.read * 0.2, x.read * 2), whole = run(1), parts = run(x.pieces);
    expect(whole.longest).toBe(1025); expect(parts.longest).toBeCloseTo(87.5); expect(32_000 / x.pieces).toBe(2000);
    for (const r of [whole, parts]) { expect(r.blocks.reduce((a, [p, q]) => a + q - p, 0)).toBeCloseTo(x.read); expect(r.ticks.every((t) => t <= x.read * 2)).toBe(true); }
    expect(parts.first).toBeGreaterThan(whole.first); expect(parts.ticks.length).toBeGreaterThan(20);
  });

  it("the bill adds up to the example's figures, saving by saving", () => {
    const [b] = shows("token-economics", "bill"), total = (...k: number[]) => Math.round(bill(b.parts, b.price, b.times, k.map((i) => b.saves[i])).reduce((x, y) => x + y, 0));
    expect(total()).toBe(18_000); expect(total(0)).toBe(13_761); expect(total(0, 1)).toBe(10_161); expect(total(2)).toBe(16_200); expect(b.saves[0].by).toBeCloseTo(0.9 * 0.1 + 0.1 * 1.25);
    expect(rows("token-economics", 0)[1].slice(0, 3).map(num).reduce((x, y) => x + y, 0)).toBe(8000);
    for (const [k, n] of [10, 20, 40].entries()) expect(num(rows("token-economics", 1)[k][0])).toBe((200 * n * (n + 1)) / 2);
  });

  it("taxi or car, API or your own GPUs: where they cross", () => {
    const [taxi, ai] = shows("api-vs-self-host", "versus");
    const rides = taxi.amounts.map((x) => num(x.en)); expect(taxi.options.map((o) => o.costs)).toEqual([rides.map((n) => 10 * n), rides.map((n) => 600 + 2 * n)]);
    const m = ai.amounts.map((x) => num(x.en) * 1000); expect(ai.options.map((o) => o.costs)).toEqual([m.map((n) => n * 0.8), m.map((n) => Math.max(2, Math.ceil(n / 9461)) * 5840 + 10_000)]);
    for (const [k, busy] of [1, 0.6, 0.3].entries()) expect(num(rows("api-vs-self-host", 0)[k][0])).toBeCloseTo((8 / (6000 * 3600 * busy)) * 1e6, 2);
  });

  it("from a complaint to a fix: look at the bad ones, open them, repeat them, keep them as tests", () => {
    const [q] = shows("llm-observability", "quest"), needs = q.actions.map((a) => a.needs), way = [3, 2, 4, 1];
    expect(explore(needs, way)).toEqual(["got", "got", "got", "got"]); expect(way.at(-1)).toBe(q.end); expect(fewest(needs, q.end)).toBe(4);
    for (const [k, a] of way.entries()) if (k) expect(explore(needs, [a])).toEqual(["early"]);
  });

  it("the step to blame is the first one that hands on something wrong", () => {
    const [door] = shows("streaming", "trace"), [doc] = shows("llm-observability", "trace");
    expect(door.spans.findIndex((x) => /together/.test(x.saw.en))).toBe(door.guilty); expect(doc.spans.findIndex((x) => /Out:.*Old account/.test(x.saw.en))).toBe(doc.guilty);
    expect(doc.spans.reduce((a, x) => a + x.takes!, 0)).toBeCloseTo(num(rows("llm-observability", 0)[0][0]));
  });
});

describe("lessons about security", () => {

  it("an order in an email reads like any other sentence", () => {
    const [{ pieces }] = shows("prompt-injection", "mixed"); expect(pieces).toHaveLength(3);
    for (const l of LANGS) expect(pieces.at(-1)!.text[l]).toMatch(/billing@attacker\.example/);
  });

  it("one in a hundred gets through, and whoever attacks tries again", () => {
    const [x] = shows("prompt-injection", "pick");
    for (const o of x.options) { const n = Number(/\d+/.exec(o.label.en)?.[0] ?? 1), [r] = o.rows!; expect(r.size).toBe(Math.round(100 * inARow(1, n, false))); expect(r.value).toMatch(new RegExp(`^~?${r.size}%$`)); }
  });

  it("each check on an action stops more than the one before, and none stops what's fine", () => {
    const [x] = shows("prompt-injection", "checks"), stops = x.checks.map((c) => c.stops);
    for (const [k, s] of stops.entries()) { expect(s.every((i) => x.cases[i].bad)).toBe(true); if (k) expect(stops[k - 1].every((i) => s.includes(i)) && s.length > stops[k - 1].length).toBe(true); }
    expect(stops.at(-1)).toHaveLength(x.cases.filter((c) => c.bad).length);
  });

  it("three harmless tools make a theft, any two of them don't, and one tool can bring all three", () => {
    const [{ tools }] = shows("lethal-trifecta", "legs"), full = (...on: number[]) => legs(tools, on).every(Boolean);
    expect(full(0, 1, 2)).toBe(true); for (const two of [[0, 1], [0, 2], [1, 2], [0, 3], [1, 3], [2, 3]]) expect(full(...two)).toBe(false);
    expect(tools.map((_, k) => full(k))).toEqual([false, false, false, false, true]); expect(legs(tools, [])).toEqual([false, false, false]);
  });

  it("the filter only sees the word as it is, and on the way out it always does", () => {
    const [x] = shows("jailbreaks", "sneak");
    for (const l of LANGS) {
      const dressed = DISGUISES.map((d) => (d === "story" ? x.story[l] : disguise(x.ask[l], d)));
      expect(dressed.map((t) => blocked(t, x.word[l]))).toEqual([true, false, false, false, false]); expect(blocked(x.reply[l], x.word[l])).toBe(true); expect(new Set(dressed).size).toBe(5);
      expect(Buffer.from(dressed[3], "base64").toString("utf8")).toBe(x.ask[l]); expect(dressed[2].replaceAll(".", "")).toBe(x.ask[l]);
    }
    expect([disguise("Give me", "numbers"), disguise("Give me", "dots"), Buffer.from(disguise("ají", "base64"), "base64").toString("utf8")]).toEqual(["G1v3 m3", "G.i.v.e me", "ají"]);
  });

  it("no message gets to 60 on its own, and the conversation does", () => {
    const [alone, together] = shows("jailbreaks", "pick")[0].options.map((o) => o.rows!.map((r) => Number(r.value)));
    expect(Math.max(...alone)).toBeLessThan(60); expect(together).toHaveLength(1); expect(together[0]).toBeGreaterThanOrEqual(60); expect(together[0]).toBeGreaterThan(alone.reduce((a, b) => a + b, 0));
  });

  it("the three questions hold the ten risks, once each", () => {
    for (const l of LANGS) expect(shows("owasp-llm-top10", "pick")[0].options.flatMap((o) => o.text![l].match(/^\d\d/gm)!).sort()).toEqual(Array.from({ length: 10 }, (_, k) => String(k + 1).padStart(2, "0")));
  });

  it("the filter doesn't add to the wait, and a stricter one bothers more customers", () => {
    const [{ tasks }] = shows("guardrails", "clock"), all = tasks.map((x) => x.time), ends = (once: boolean) => Math.max(...schedule(all, once).map((x) => x.end));
    expect([ends(false), ends(true)]).toEqual([2, 1.5]);
    const [{ items, cuts }] = shows("guardrails", "cutoff"); expect(cuts.map((c) => atCut(items, c)).map((x) => [x.hits, x.flagged - x.hits])).toEqual([[3, 3], [3, 2], [2, 1], [1, 0]]);
    expect(200_000 * 0.015).toBe(3000);
  });

  it("tickets hide everyone, and only the vault gives them back", () => {
    const [x] = shows("pii-privacy", "mask");
    for (const l of LANGS) {
      const parts = x.parts.map((p) => ({ text: p.text[l], as: p.as })), { tickets, vault } = cover(parts), seen = parts.map((p, k) => tickets[k] ?? p.text).join(" ");
      expect(tickets.filter(Boolean)).toEqual(["[PERSON_0]", "[PHONE_1]", "[EMAIL_2]"]); for (const v of Object.values(vault)) expect(seen).not.toContain(v);
      expect(giveBack(seen, vault)).toBe(parts.map((p) => p.text).join(" ")); expect(giveBack(x.reply[l], vault)).not.toMatch(/\[|\]/); expect(giveBack(x.reply[l], vault)).toContain(vault["[PERSON_0]"]);
    }
  });
});

describe("lessons about the whole picture", () => {
  /** Where a sum ends with these options (the second of each line if you say nothing, as the page opens). */
  const end = ({ lines, up }: Of<"napkin">, ...at: number[]) => napkin(lines.map((x, k) => ({ op: x.op, n: x.options[Math.min(at[k] ?? 1, x.options.length - 1)].n })), up);

  it("the napkins give the numbers the lessons talk about", () => {
    const [pizzas, rate, gpus] = shows("back-of-envelope", "napkin"), [hr] = shows("design-framework", "napkin");
    expect(end(pizzas)).toEqual([30, 90, 12]); expect(end(pizzas, 0, 0)).toEqual([10, 20, 3]); expect(end(pizzas, 2)).toEqual([100, 300, 38]);
    expect(end(rate).map(Math.round)).toEqual([1e6, 1e7, 116, 347]); expect([end(gpus).at(-1), end(gpus, 0, 1, 0, 0).at(-1)]).toEqual([100, 70]);
    expect(end(hr).slice(0, 3)).toEqual([20_000, 2000, 8_000_000]); expect(end(hr).at(-1)).toBeCloseTo(24); expect(2000 / 86_400 * 3).toBeCloseTo(0.07, 2);
  });

  it("every remark of a napkin can come up", () => {
    for (const n of [...shows("back-of-envelope", "napkin"), ...shows("design-framework", "napkin")]) {
      const all = n.lines.reduce<number[][]>((a, x) => a.flatMap((at) => x.options.map((_, i) => [...at, i])), [[]]).map((at) => end(n, ...at).at(-1)!);
      expect(new Set(all.map((x) => n.says.findLastIndex((y) => x >= y.from))).size, n.lines[0].label.en).toBe(n.says.length);
    }
  });

  it("the cheapest that meets both minimums wins, and only one option loses in everything", () => {
    const [{ options, quality, wait }] = shows("ai-tradeoff-triangle", "fit");
    const wins = quality.map((q) => wait.map((w) => { const b = choose(options, q, w).best; return b === null ? null : options[b].label.en; }));
    expect(wins).toEqual([["Small, with a cache", "Small, with a cache", "Small, with a cache"], [null, "Medium, with ordered documents", "Medium, with ordered documents"], [null, null, "Large, thinking a lot"]]);
    expect(beaten(options).map((x) => (x === null ? null : options[x].label.en))).toEqual([null, "Medium, with ordered documents", null, null, null, null]);
    const [best, , , medium] = options; expect([best.quality - medium.quality, Math.round(100 * (1 - medium.cost / best.cost)), Number((best.wait - medium.wait).toFixed(1))]).toEqual([4, 84, 4.3]);
    const mix = shows("ai-tradeoff-triangle", "pick")[1].options.map((o) => Number(o.rows![0].value.slice(1)));
    expect(mix).toEqual([0, 0.1, 0.3, 1].map((x) => Number((x * best.cost + (1 - x) * medium.cost).toFixed(2))));
  });

  it("a chain fails more than its worst piece, and a backup fixes most of it", () => {
    const one = 0.999 * 0.995, two = 0.999 * (1 - 0.005 ** 2), down = (x: number) => 720 * (1 - x);
    expect([(100 * one).toFixed(1), down(one).toFixed(1), (100 * two).toFixed(1), Math.round(down(two) * 60 / 5) * 5]).toEqual(["99.4", "4.3", "99.9", 45]);
    expect(shows("llm-reference-architecture", "pick")[0].options.map((o) => o.rows![0].value)).toEqual(["~99.4%", "~99.9%"]);
  });

  it("both ways of sharing out the interview take 50 minutes", () => {
    for (const o of shows("design-framework", "pick")[1].options) expect(o.rows!.map((r) => parseInt(r.value as string)).reduce((a, b) => a + b)).toBe(50);
  });

  it("the waits are to scale: a billionth of a second is one second", () => {
    const DAY = 86_400, s = (ns: number) => ns;
    expect([s(100) / 60, s(16e3) / 3600, s(100e3) / DAY, s(0.5e6) / DAY, s(150e6) / DAY / 365].map((x) => Number(x.toFixed(1)))).toEqual([1.7, 4.4, 1.2, 5.8, 4.8]);
  });
});

describe("lessons about choosing a model and making it yours", () => {

  it("the notes add up, and only finished notes help: too little paper is worse than none", () => {
    const [{ tasks, room }] = shows("reasoning-models", "think"), [marbles, email] = tasks;
    expect(room.map((r) => scribble(5, r))).toEqual([{ lines: 0, state: "quick" }, { lines: 2, state: "cut" }, { lines: 5, state: "done" }]);
    for (const l of LANGS) { expect(parseInt(marbles.right[l])).toBe((3 * 4 - 5) * 6); expect(parseInt(marbles.quick[l])).not.toBe(42); expect(email.quick[l]).toBe(email.right[l]); expect(marbles.notes.at(-1)![l]).toContain(`${12 * 6} − ${5 * 6} = 42`); }
  });

  it("shrinking the receipt loses the small print first, and cutting it out costs the same as half", () => {
    const [{ prints }] = shows("multimodal", "photo");
    for (const l of LANGS) {
      const img = layout(prints.map((x) => ({ text: x.text[l], scale: x.scale }))), last = img.at.length - 1;
      expect(img.at.map((x) => x.y + x.h).every((y) => y <= img.dots.length)).toBe(true); expect(img.at.every((x, k) => !k || x.y > img.at[k - 1].y + img.at[k - 1].h)).toBe(true);
      expect([send(img, 1), send(img, 2), send(img, 4), send(img, 4, last)]).toEqual([{ squares: 48, reads: [true, true, true] }, { squares: 12, reads: [true, true, false] }, { squares: 4, reads: [false, true, false] }, { squares: 12, reads: [false, true, true] }]);
      // what "can be read" means: every dot of that line is still all ink or none, only bigger
      for (const by of [2, 4]) img.at.forEach((x, k) => { const rows = shrink(img, by).slice(Math.floor(x.y / by), Math.ceil((x.y + x.h) / by)); expect(rows.flat().every((v) => v === 0 || v === 1), `${prints[k].text[l]} at ${by}`).toBe(x.scale >= by); });
    }
  });

  it("a photo costs what the lesson says", () => {
    expect(36 * 36 * 10_000 * 3e-6).toBeCloseTo(38.9, 1); expect((336 / 14) ** 2).toBe(576);
  });

  it("it copies what most of the folder does: the good and the bad", () => {
    const [{ habits, examples }] = shows("sft", "folder"), study = (...on: number[]) => imitate(on.map((k) => examples[k].has), habits.length), bad = habits.findIndex((h) => h.bad);
    expect(study()).toEqual([]); expect(study(0, 1)).toEqual([0, 1, 2]); expect(study(0, 1, 2)).toEqual([0, 1, 2]); expect(study(2, 3)).toEqual([bad]); expect(study(4)).toEqual([]); expect(study(0, 1, 2, 3, 4)).toEqual([0]);
    for (const l of LANGS) examples.forEach((x) => habits.forEach((h, k) => { if (k < 3) expect(x.text[l].includes(h.line[l].split(":")[0] + ":"), `${x.text[l]} / ${h.line[l]}`).toBe(x.has.includes(k)); }));
  });

  it("two strips change a whole table, and a few pairs are under 1% of a real one", () => {
    expect(outer([1, 0, 1], [0, 1, 1])).toEqual([[0, 1, 1], [0, 0, 0], [0, 1, 1]]);
    const [{ lines, says }] = shows("lora", "napkin"), out = lines[2].options.map((o) => napkin([{ n: 4096 }, { op: "×", n: 2 }, { op: "×", n: o.n }]).at(-1)!);
    expect(out).toEqual([65_536, 131_072, 524_288]); expect(out.map((x) => Number((100 * x / 4096 ** 2).toFixed(1)))).toEqual([0.4, 0.8, 3.1]); expect(out.map((x) => says.findLastIndex((y) => x >= y.from))).toEqual([0, 0, 1]);
    expect([Math.round(8 * 16), Math.round(16 + 0.042 * 16), Math.round(4 + 0.042 * 16), 40 * 16, Math.round(16 + 40 * 0.17)]).toEqual([128, 17, 5, 640, 23]);
  });

  it("the same recipe runs out of ideas, and varying who and how doesn't", () => {
    const [{ ideas, who, how, batch }] = shows("synthetic-data", "factory"), all = [ideas.length, who.length, how.length];
    expect([brew([4, 1, 1], batch).different, brew([4, 1, 1], 4 * batch).different]).toEqual([4, 4]); expect(brew(all, 2 * batch).different).toBeGreaterThan(0.7 * 2 * batch); expect(brew(all, batch)).toEqual(brew(all, batch));
  });

  it("the cheap model that writes a lot and needs two tries costs more than the expensive one", () => {
    const [{ lines, says }] = shows("model-selection", "napkin"), cost = (...at: number[]) => Number(napkin(lines.map((x, k) => ({ op: x.op, n: x.options[at[k]].n }))).at(-1)!.toFixed(2));
    expect([cost(0, 0, 0, 0), cost(0, 0, 0, 1), cost(0, 1, 0, 1), cost(0, 0, 1, 1), cost(0, 1, 1, 1)]).toEqual([1.5, 0.5, 1, 2, 4]);
    expect([1.5, 0.5, 1, 2, 4, 3, 6, 12].map((x) => says.findLastIndex((y) => x >= y.from))).toEqual([1, 0, 0, 2, 2, 2, 2, 2]);
    expect(Math.round(100 * (1 - (0.3 * 12 + 0.7 * 2.4) / 12))).toBe(56);
  });
});

describe("lessons about searching in depth", () => {

  it("a loose piece isn't found first, and with its note it is", () => {
    const [{ q, want, pieces: loose }] = shows("contextual-retrieval", "notes");
    for (const l of LANGS) {
      const place = (label: (p: (typeof loose)[number]) => string) => ranking(bm25(loose.map((p) => label(p) + p.text[l]), q[l])).indexOf(want) + 1;
      expect(place(() => ""), l).toBeGreaterThan(2); expect([place((p) => `${p.title[l]}. `), place((p) => `${p.note[l]} `)], l).toEqual([2, 1]);
    }
    const [cost] = shows("contextual-retrieval", "napkin"), total = (k: number) => napkin(cost.lines.map((x, i) => ({ op: x.op, n: x.options[i ? 0 : k].n }))).at(-1)!;
    expect([0, 1, 2].map((k) => Number(total(k).toFixed(1)))).toEqual([0.8, 8.2, 81.6]); expect([0, 1, 2].map((k) => cost.says.findLastIndex((y) => total(k) >= y.from))).toEqual([0, 1, 2]);
    expect([10 * 1.25, 1.25 + 9 * 0.1, Number((12.5 / 2.15).toFixed(1))]).toEqual([12.5, 2.15, 5.8]);
  });

  it("with a single path in mind it gets stuck next to the star; with two, it arrives without looking at them all", () => {
    const [alone, several] = shows("ann-indexes", "hops"), { points, links, start, star } = several, real = truly(points, star);
    expect(alone).toEqual({ ...several, keeps: [1] });
    const run = (keep: number) => hop(points, links, start, star, keep), met = (keep: number) => run(keep).met.flat();
    expect(run(1).best).not.toBe(real); for (const k of several.keeps.slice(1)) { expect(run(k).best).toBe(real); expect(met(k).length).toBeLessThan(points.length); }
    for (const k of several.keeps) { expect(new Set(met(k)).size).toBe(met(k).length); expect(run(k).met.length).toBe(run(k).opened.length + 1); }
    expect(new Set(links.flat()).size).toBe(points.length);
  });

  it("the closest one is across the border: one zone misses it, two find it", () => {
    const [{ points, centers, star, opens }] = shows("ann-indexes", "zones"), real = truly(points, star), run = (n: number) => zones(points, centers, star, n);
    expect(opens.map((n) => run(n).best === real)).toEqual([false, true, true]); expect(run(centers.length).seen.length).toBe(points.length); expect(run(2).seen.length).toBeLessThan(points.length / 2);
    // the borders that are drawn are the real ones: together they fill the map, and each centre is inside its own
    const area = (p: { x: number; y: number }[]) => Math.abs(p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q.x * r.y - r.x * q.y; }, 0)) / 2;
    expect(centers.reduce((a, _, k) => a + area(border(centers, k)), 0)).toBeCloseTo(100, 6);
    const [{ lines, says }] = shows("ann-indexes", "napkin"), gb = (a: number, b: number) => napkin([{ n: lines[0].options[a].n }, { op: "×", n: 768 }, { op: "×", n: lines[2].options[b].n }]).at(-1)!;
    expect([gb(0, 0), gb(0, 1), gb(1, 0), gb(1, 1)].map((x) => Number(x.toFixed(2)))).toEqual([30.72, 0.48, 3072, 48]); expect([gb(0, 0), gb(0, 1), gb(1, 0), gb(1, 1)].map((x) => says.findLastIndex((y) => x >= y.from))).toEqual([1, 0, 2, 1]);
  });

  it("found, read and how high up are three different grades", () => {
    expect(grade([1, 7, 0], 5)).toEqual({ found: 2, read: 1, mrr: (1 + 1 / 7) / 3 }); expect(grade([1, 2, 5, 0, 1], 5).mrr).toBeCloseTo(0.54, 6); expect(grade([1, 1], 5).mrr).toBe(1);
    const [{ questions, reads }] = shows("rag-evaluation", "ranks"), at = grade(questions.map((x) => x.place), reads); expect([at.found, at.read]).toEqual([2, 1]);
  });

  it("no document joins Marta with the repair shop, and three of them together do", () => {
    const [{ names, docs, from, to }] = shows("graphrag", "web"), all = docs.flatMap((d) => d.links);
    expect(route(all, from, to)!.map((k) => names[k].label.en)).toEqual(["Marta", "Order 512", "Truck 7", "Repair shop"]);
    const needed = docs.map((_, k) => route(docs.filter((__, j) => j !== k).flatMap((d) => d.links), from, to) === null); expect(needed).toEqual([false, true, false, true, true]);
    for (const d of docs) for (const l of LANGS) for (const [a, b] of d.links) for (const k of [a, b]) expect(d.text[l].toLowerCase()).toContain(names[k].label[l].toLowerCase());
    const [{ lines }] = shows("graphrag", "napkin"); expect(Math.round(napkin(lines.map((x) => ({ op: x.op, n: (x.options[1] ?? x.options[0]).n }))).at(-1)!)).toBe(6667); expect(Math.round(2e6 / 600) + 500).toBe(3833);
  });

  it("a single point prefers the general page; word by word, the one with the code wins", () => {
    const [{ texts, words }] = shows("late-interaction", "match"), [general, exact] = texts, a = wordByWord(general.close), b = wordByWord(exact.close);
    expect(general.one).toBeGreaterThan(exact.one); expect(a.total).toBeLessThan(b.total); expect(exact.words[b.best[words.findIndex((w) => w.en === "E-1043")]].en).toBe("E-1043");
    const [{ queries }] = shows("late-interaction", "search"); expect(queries[0].close.slice(0, 2)).toEqual([general.one, exact.one]);
    expect([Math.round((300 * 128 * 2) / 1000), (10e6 * 300 * 128 * 2) / 1e9, (10e6 * 4) / 1e6]).toEqual([77, 768, 40]);
  });

  it("copying only what changed is almost free, but leaves what was deleted", () => {
    const [{ pages }] = shows("index-lifecycle", "replica"), run = (how: Sync) => resync(pages.map((p) => ({ ...p, gone: !p.now })), how);
    expect(run("none")).toEqual({ state: ["old", "old", "same", "ghost"], redone: 0 }); expect(run("changed")).toEqual({ state: ["new", "new", "same", "ghost"], redone: 3 });
    expect(run("both")).toEqual({ state: ["new", "new", "same", "out"], redone: 3 }); expect(run("all")).toEqual({ state: ["new", "new", "same", "out"], redone: 70 });
    for (const p of pages) expect(p.touched > 0, p.name.en).toBe(!!p.now && p.now.en !== p.was.en);
    const [{ lines, says }] = shows("index-lifecycle", "napkin"), out = lines[0].options.map((o) => Math.round(o.n * 500 * 2e-8)); expect(out).toEqual([1, 80, 800]); expect(out.map((x) => says.findLastIndex((y) => x >= y.from))).toEqual([0, 1, 2]);
  });

  it("each round reads everything again, and reading it all costs what the lesson says", () => {
    const reads = (searches: number) => Array.from({ length: searches + 1 }, (_, k) => 500 + 1000 * k).reduce((a, b) => a + b);
    expect(shows("agentic-rag", "pick")[0].options.map((o) => Number((o.rows![0].value as string).replace(",", "")))).toEqual([1, 2, 4].map(reads));
    const [{ lines, says }] = shows("long-context-vs-rag", "napkin"), day = (a: number, b: number) => Math.round(napkin([{ n: lines[0].options[a].n }, { op: "×", n: 3e-6 }, { op: "×", n: lines[2].options[b].n }]).at(-1)!);
    expect([day(0, 0), day(1, 0), day(0, 1), day(1, 1)]).toEqual([45, 2, 45_300, 1500]); expect([day(0, 0), day(1, 0), day(0, 1), day(1, 1)].map((x) => says.findLastIndex((y) => x >= y.from))).toEqual([0, 0, 2, 1]);
    expect(Math.round((150_000 * 0.3e-6 + 1000 * 3e-6) * 100_000)).toBe(4800);
  });
});

describe("lessons about bigger agents", () => {
  it("everything doesn't fit on the table, and what each step needs does", () => {
    const [{ papers, jobs, room }] = shows("context-engineering", "table"), all = papers.map((_, k) => k);
    expect(onTable(papers, all, jobs[0].needs, room).fits).toBe(false);
    for (const j of jobs) { expect(onTable(papers, j.needs, j.needs, room)).toMatchObject({ fits: true, missing: [], extra: [] }); expect(onTable(papers, j.needs.slice(1), j.needs, room).missing).toEqual(j.needs.slice(0, 1)); }
    // one thing nobody ever needs, and at least one step where last step's things don't all fit on top of the new ones
    expect(all.filter((k) => !jobs.some((j) => j.needs.includes(k)))).toEqual([4]);
    expect(jobs.slice(1).some((j, i) => !onTable(papers, [...new Set([...jobs[i].needs, ...j.needs])], j.needs, room).fits)).toBe(true);
  });

  it("the same three trades always send someone who isn't needed, or leave someone out", () => {
    const [{ jobs, fixed, tasks }] = shows("orchestrator-workers", "crew"), at = jobs.map((j) => crew(j.needs, fixed));
    expect(at.map((x) => [x.wasted.length, x.missing.length])).toEqual([[2, 0], [1, 1], [0, 0], [0, 3]]);
    for (const j of jobs) expect(crew(j.needs, j.needs)).toEqual({ done: j.needs, wasted: [], missing: [] }); expect(jobs.at(-1)!.needs.length).toBe(tasks.length);
    const [{ tasks: four }] = shows("orchestrator-workers", "clock"); expect([four.reduce((a, x) => a + x.time, 0), Math.max(...four.map((x) => x.time))]).toEqual([150, 40]);
  });

  it("“it could be better” ends with a last draft that isn't the best; saying what's missing ends with one that passes", () => {
    const [{ rules, ways }] = shows("evaluator-optimizer", "rounds");
    for (const l of LANGS) {
      const ds = rules.map((r) => ({ max: r.max, has: r.has?.[l], not: r.not?.[l] })), met = (w: number) => ways[w].drafts.map((d) => ds.filter((x) => meets(d.text[l], x)).length);
      expect([met(0), met(1)], l).toEqual([[0, 2, 1], [0, 2, 3]]); expect(bestDraft(ways[0].drafts.map((d) => d.text[l]), ds), l).toBe(1); expect(bestDraft(ways[1].drafts.map((d) => d.text[l]), ds), l).toBe(2);
    }
    expect(bestDraft(["a", "b"], [{ max: 1 }])).toBe(0); expect(meets("FRIDAY", { has: "friday" })).toBe(true);
  });

  it("changing only what's left does fewer steps than starting again, and going on as if nothing had happened fails", () => {
    const [{ steps, breaks, rest }] = shows("planning", "replan"), run = (how: Turn) => replan(steps.length, breaks, rest.length, how);
    expect((["on", "again", "change"] as Turn[]).map((h) => [run(h).ok, run(h).log.length])).toEqual([[false, 5], [true, 8], [true, 6]]);
    expect(run("again").log.filter((x) => x.state === "twice").map((x) => x.step)).toEqual([0, 1]); expect(run("change").log.some((x) => x.state === "twice")).toBe(false);
  });

  it("writing everything down leaves two notes that contradict each other; correcting leaves one", () => {
    const [{ says, about }] = shows("agent-memory", "notebook"), food = (how: Jot) => jot(says, how).filter((k) => says[k].about === about);
    expect([jot(says, "all").length, jot(says, "facts").length, jot(says, "last").length]).toEqual([6, 4, 3]); expect([food("facts").length, food("last")]).toEqual([2, [4]]);
  });

  it("the two halves only meet when all three things were said", () => {
    const same = (t: boolean[]) => { const [a, b] = halves(t); return a.height === b.height && a.thick === b.thick && a.rail === b.rail; };
    for (let n = 0; n < 8; n++) { const t = [0, 1, 2].map((k) => !!(n & (1 << k))); expect(same(t), String(t)).toBe(n === 7); }
    const [{ lines, says }] = shows("multi-agent", "napkin"), day = (how: number, many: number) => Number(napkin([{ n: 2000 }, { op: "×", n: lines[1].options[how].n }, { op: "×", n: lines[2].options[many].n }, { op: "×", n: 3e-6 }]).at(-1)!.toFixed(1));
    expect([0, 1].flatMap((m) => [0, 1, 2].map((h) => day(h, m)))).toEqual([0.6, 2.4, 9, 60, 240, 900]); expect([day(2, 0), day(1, 1), day(2, 1)].map((x) => says.findLastIndex((y) => x >= y.from))).toEqual([0, 1, 2]);
  });

  it("a cut right after paying charges twice, unless the payment has a number", () => {
    const [{ steps }] = shows("durable-agents", "crash"), pays = steps.map((x) => !!x.pays), day = [...Array(3).fill("go"), "cut", ...Array(9).fill("go")] as ("go" | "cut")[];
    const run = (save: boolean, number: boolean) => powerCuts(pays, day, { save, number });
    expect(pays.indexOf(true)).toBe(2); expect([run(false, false), run(true, false), run(false, true), run(true, true)].map((x) => [x.at, x.ran, x.paid])).toEqual([[5, 8, 2], [5, 6, 2], [5, 8, 1], [5, 6, 1]]);
  });

  it("on every screen, the right square is on top and can be pressed", () => {
    const [{ shots }] = shows("computer-use", "screen");
    for (const { items, want } of shots) { const t = items[want]; expect(t.soft).toBeFalsy(); for (let x = t.x; x < t.x + t.w; x++) for (let y = t.y; y < t.y + (t.h ?? 1); y++) expect(under(items, x, y)).toBe(want); for (const i of items) { expect(i.x + i.w).toBeLessThanOrEqual(5); expect(i.y + (i.h ?? 1)).toBeLessThanOrEqual(6); } }
    expect(under(shots[0].items, 4, 4)).toBeNull();
    const [{ lines, says }] = shows("computer-use", "napkin"), out = [[0, 0], [2, 0], [1, 1]].map(([a, b]) => napkin([{ n: lines[0].options[a].n }, { op: "×", n: lines[1].options[0].n }, { op: "×", n: lines[2].options[b].n }]).at(-1)!);
    expect(out).toEqual([5336, 66_700, 6_403_200]); expect(out.map((x) => says.findLastIndex((y) => x >= y.from))).toEqual([0, 0, 2]);
  });
});

describe("lessons about serving a model", () => {
  /** What a napkin says with these choices: the last number, and which comment goes with it. */
  const sum = (n: Of<"napkin">, at: number[]) => { const out = napkin(n.lines.map((x, k) => ({ op: x.op, n: x.options[at[k]].n }))).at(-1)!; return [Math.round(out * 100) / 100, n.says.findLastIndex((y) => out >= y.from)]; };

  it("forty people need two cards, and only one way of saving things gets there", () => {
    const [{ card, aside, cards, models, each, want }] = shows("gpu-memory-math", "load");
    const all = cards.flatMap((n) => models.flatMap((m, a) => each.map((e, b) => ({ n, a, b, ...load(n, card, aside, m.size, e.size) }))));
    expect(all.filter((x) => x.people >= want && x.n <= 2).map((x) => [x.n, x.a, x.b])).toEqual([[2, 1, 1], [2, 2, 1]]);
    expect([load(1, card, aside, 35, 2.68).people, load(2, card, aside, 70, 1.34).people, load(4, card, aside, 140, 2.68).people, load(1, card, aside, 140, 2.68).people]).toEqual([12, 49, 49, 0]);
    // the notes: 2 × 80 layers × 8 heads × 128 × 2 bytes for each token
    const gb = (tokens: number) => (tokens * 2 * 80 * 8 * 128 * 2) / 1e9; expect([gb(1000), gb(8192), gb(131_072)].map((x) => Math.round(x * 10) / 10)).toEqual([0.3, 2.7, 42.9]);
    const [size, speed] = shows("gpu-memory-math", "napkin"); expect([[0, 0, 0], [1, 0, 0], [1, 0, 1], [1, 0, 2], [1, 1, 1]].map((x) => sum(size, x))).toEqual([[16, 0], [140, 1], [70, 1], [35, 0], [35, 0]]);
    expect([[0, 0, 0], [0, 0, 1], [0, 1, 1]].map((x) => sum(speed, x))).toEqual([[47.86, 0], [95.71, 1], [191.43, 1]]);
  });

  it("the bus takes half as long again as the subway, with the same people", () => {
    const [{ jobs, seats }] = shows("continuous-batching", "ride"), n = jobs.map((x) => x.steps);
    expect([ride(n, seats, true).end, ride(n, seats, false).end]).toEqual([12, 8]);
    for (const wait of [true, false]) { const { rides } = ride(n, seats, wait); for (const a of n.keys()) for (const b of n.keys()) if (a < b && rides[a].seat === rides[b].seat) expect(rides[a].from + n[a] <= rides[b].from || rides[b].from + n[b] <= rides[a].from).toBe(true); }
    expect(1 - 50 / 1000).toBe(0.95);
  });

  it("small tables seat every group in the same room; big ones leave out more than half", () => {
    const [{ room, big, small, groups }] = shows("paged-attention", "seating");
    expect([seating(groups, room, big, false), seating(groups, room, small, true)]).toEqual([[8, 8, 8], [4, 2, 6, 4, 2, 4, 2]]); expect(groups.length).toBe(7);
    const [n] = shows("paged-attention", "napkin"); expect([[0, 0, 0], [0, 0, 1]].map((x) => sum(n, x)).map(([a, b]) => [Math.round(a), b])).toEqual([[55, 0], [300, 1]]);
  });

  it("piece by piece, the totals come out the same, and each number is read once", () => {
    const [{ rows, piece }] = shows("flash-attention", "ledger"), all = (rows.length / piece) ** 2, whole = rows.map((r) => r.reduce((a, b) => a + b, 0));
    expect(ledger(rows, piece, all).totals).toEqual(whole); expect(ledger(rows, piece, 0)).toEqual({ totals: rows.map(() => 0), last: null }); expect(ledger(rows, piece, 2).last).toEqual([0, 3]);
    const gb = (n: number) => (32 * n * n * 2) / 1e9; expect([1024, 4096, 16_384].map((n) => Math.round(gb(n) * 100) / 100)).toEqual([0.07, 1.07, 17.18]);
  });

  it("the letters on the sign survive in 4 bits and disappear in 3", () => {
    const [{ bits }] = shows("quantization", "picture"), ink = shade(25, 15), paper = shade(24, 15); expect(ink).not.toBe(paper);
    expect(bits.map((b) => flatten(ink, b) !== flatten(paper, b))).toEqual([true, true, false, false, false]);
    for (let y = 0; y < 24; y++) for (let x = 0; x < 40; x++) { expect(shade(x, y)).toBeGreaterThanOrEqual(0); expect(shade(x, y)).toBeLessThanOrEqual(1); }
  });

  it("one big number erases its neighbours, unless each group has its own ruler", () => {
    const [{ values, group, bits }] = shows("quantization", "rulers"), zeros = (b: number, g: number) => squeeze(values, b, g).back.filter((x) => x === 0).length;
    expect(bits.map((b) => [zeros(b, values.length), zeros(b, group)])).toEqual([[0, 0], [4, 0], [5, 3]]);
    for (const b of bits) for (const x of squeeze(values, b, group).saved) expect(Math.abs(x)).toBeLessThanOrEqual(2 ** (b - 1) - 1);
  });

  it("with a helper, the same text in fewer turns, and guessing further ahead throws more away", () => {
    const [{ words, wrong, sizes }] = shows("speculative-decoding", "guess"), right = words.map((_, k) => !wrong.some((w) => w.at === k)), run = (k: number) => guesses(right, k);
    for (const k of sizes) expect(run(k).reduce((a, x) => a + x.kept + (x.own ? 1 : 0), 0)).toBe(words.length);
    expect(sizes.map((k) => [run(k).length, run(k).reduce((a, x) => a + x.thrown, 0)])).toEqual([[15, 0], [6, 1], [4, 4], [3, 7]]);
    for (const l of LANGS) for (const w of wrong) expect(w.says[l]).not.toBe((words[w.at] as unknown as Record<string, string>)[l]);
    const mean = (a: number) => (1 - a ** 5) / (1 - a); expect([0.5, 0.8, 0.95].map((a) => Math.round(mean(a) * 10) / 10)).toEqual([1.9, 3.4, 4.5]);
  });

  it("only the clock leaves nobody waiting, and a cold kitchen makes the line three times longer", () => {
    const [{ morning, warms, watch }] = shows("serving-stack", "rush"), worst = watch.map((w) => warms.map((x) => Math.max(...rush(morning, w, x))));
    expect(worst).toEqual([[288, 288], [104, 32], [0, 0]]); expect(rush(morning, "queue", 12).at(-1)).toBeGreaterThan(0); expect(rush(morning, "queue", 3).findLastIndex((x) => x > 0) + 1).toBe(15);
  });

  it("the same number leaves no row twice, and only sending the gaps pays nothing twice", () => {
    const [{ items }] = shows("batch-inference", "resend"), got = items.map((x) => x === "ok"), run = (how: Again) => { const r = resend(got, how); return [r.rows.filter((x) => x === 2).length, r.twice]; };
    expect((["new", "same", "gaps"] as Again[]).map(run)).toEqual([[6, 6], [0, 6], [0, 0]]);
    const [n] = shows("batch-inference", "napkin"); expect([[0, 0, 0, 0], [0, 0, 0, 1], [1, 0, 0, 0], [1, 0, 0, 1]].map((x) => sum(n, x))).toEqual([[160, 0], [80, 0], [1280, 1], [640, 1]]);
  });

  it("the nurse who's sure misses one; checking the result misses none, for 30% of the price", () => {
    const [{ cases, small }] = shows("model-routing", "triage"), run = (how: Door) => { const r = triage(cases, how, small); return [r.wrong.filter(Boolean).length, r.cost / cases.length]; };
    expect((["large", "small", "sure", "check"] as Door[]).map(run)).toEqual([[0, 100], [2, 5], [1, 17.5], [0, 30]]);
  });

  it("no cut in the binder gets every rephrasing without a wrong answer", () => {
    const [{ asks, cuts }] = shows("semantic-caching", "binder"), at = cuts.map((c) => ["right", "wrong"].map((x) => binder(asks, c).filter((y) => y === x).length));
    expect(at).toEqual([[3, 2], [2, 1], [2, 0]]); expect(asks.filter((x) => x.same).length).toBe(3);
  });

  it("a limit on calls doesn't even touch the job that takes up everything; one on tokens does", () => {
    const [{ teams, room, calls, tokens }] = shows("llm-gateway", "quota");
    expect([quota(teams, room), quota(teams, room, { calls }), quota(teams, room, { tokens })]).toEqual([[7, 20, 0], [7, 20, 0], [2, 60, 20]]);
  });
});

describe("lessons about trusting a measurement", () => {
  const sum = (n: Of<"napkin">, at: number[]) => { const out = napkin(n.lines.map((x, k) => ({ op: x.op, n: x.options[at[k]].n }))).at(-1)!; return [out, n.says.findLastIndex((y) => out >= y.from)]; };

  it("without a rule the two inspectors agree on half of the rooms, and that's almost luck", () => {
    const [{ first, then }] = shows("human-eval", "inspect"), { same, kappa } = agree(first.map((x) => x.a), first.map((x) => x.b));
    expect([same, first.length, Math.round(kappa * 100)]).toEqual([3, 6, 18]); expect(then.filter((x) => x.ok).length).toBe(3);
    const k = (yes: number) => { const luck = yes * yes + (1 - yes) ** 2; return [luck, (0.9 - luck) / (1 - luck)].map((x) => Math.round(x * 100)); }; expect([k(0.5), k(0.9)]).toEqual([[50, 80], [82, 44]]);
  });

  it("four of the five sentences have a line behind them, and one of those is false all the same", () => {
    const [{ notes, claims }] = shows("groundedness", "highlight"); expect(claims.map((x) => x.line)).toEqual([0, 1, 2, -1, 1]);
    expect(claims.filter((x) => x.twist).map((x) => x.line)).toEqual([-1, 1]); for (const x of claims) expect(x.line).toBeLessThan(notes.length);
  });

  it("the more times you try each task, the fewer never fail", () => {
    const [{ tries, looks }] = shows("agent-evals", "streak"); expect(looks.map((k) => streak(tries, k))).toEqual([9, 8, 6, 4]);
    expect(tries.join("").split("x").length - 1).toBe(8); expect(tries.join("").length).toBe(80); expect([Math.round(100 * 0.9 ** 8), 0.1 ** 8 < 0.001]).toEqual([43, true]);
  });

  it("two identical signs: one seems to win on day 3, and looking every day fools four times as many cafés", () => {
    const [{ seed, from, days, margin, cafes }] = shows("ab-testing", "peek"), walk = wander(seed, days, margin), last = walk[days - 1];
    expect(fooled(walk)).toBe(3); expect(Math.abs(last.lead)).toBeLessThan(last.luck); for (const w of walk) { expect(Math.abs(w.lead)).toBeLessThan(7); expect(w.lead).toBeGreaterThan(0); }
    const all = Array.from({ length: cafes }, (_, k) => wander(from + k, days, margin)), end = (w: typeof walk) => Math.abs(w[days - 1].lead) > w[days - 1].luck;
    expect([all.filter((w) => fooled(w) > 0).length, all.filter(end).length]).toEqual([19, 5]);
    const many = Array.from({ length: 20_000 }, (_, k) => wander(50_000 + k, days, margin)); expect(many.filter((w) => fooled(w) > 0).length / 20_000).toBeCloseTo(0.195, 1); expect(many.filter(end).length / 20_000).toBeCloseTo(0.05, 1);
    const [n] = shows("ab-testing", "napkin"); expect([[0, 0, 0], [0, 0, 1], [0, 0, 2], [1, 0, 0], [1, 0, 1]].map((x) => sum(n, x))).toEqual([[1600, 0], [10_000, 1], [40_000, 2], [1024, 0], [6400, 1]]);
    expect(Math.round(100 * (1 - 0.95 ** 20))).toBe(64);
  });

  it("each test has another winner", () => {
    const [{ people, tests }] = shows("benchmarks", "league"); expect(tests.map((_, k) => people.reduce((a, b) => (b.scores[k] > a.scores[k] ? b : a)).name)).toEqual(["Tom", "Ana", "Eva"]);
  });

  it("only one rule at the door lets in all the good changes and none of the bad ones", () => {
    const [{ before, changes, slacks }] = shows("eval-ci", "gate"), wrong = (by: "mean" | "group", slack: number) => changes.filter((c) => enters(before, c.after, by, slack) === c.bad).length;
    expect((["mean", "group"] as const).map((by) => slacks.map((x) => wrong(by, x)))).toEqual([[1, 2, 3], [1, 0, 1]]);
    const noise = (n: number) => 196 * Math.sqrt((0.85 * 0.15) / n); expect([50, 200, 800].map((n) => Math.round(noise(n) * 10) / 10)).toEqual([9.9, 4.9, 2.5]);
  });

  it("friends agree on the right bill, on nothing, or all on the same mistake", () => {
    const [{ cases }] = shows("self-consistency", "tally"), top = cases.map((c) => tally(c.answers)[0]); expect(top.map((x) => x.votes)).toEqual([5, 2, 7]);
    expect(top.map((x, k) => x.text === cases[k].right)).toEqual([true, false, false]); expect(cases[2].answers).not.toContain(cases[2].right);
  });

  it("the coffee that wins with one person loses with the guests", () => {
    const [{ mine, others, tries }] = shows("prompt-optimization", "tune"), best = (g: number[][]) => g.flat().indexOf(Math.max(...g.flat())); expect([best(mine), best(others)]).toEqual([7, 5]);
    expect([mine.flat()[7], others.flat()[7], others.flat()[5]]).toEqual([96, 71, 88]); expect(tries).toBe(4);
  });

  it("with nobody hiding anything the detector beeps all the same, and with half of them it falls short", () => {
    const [{ n, bad, catches, clears }] = shows("judge-calibration", "sift"); expect(bad.map((b) => Object.values(sift(n, b, catches, clears)))).toEqual([[0, 0, 10], [18, 2, 9], [90, 10, 5]]);
    expect([5, 12, 48].map((x) => Math.round((x - 5) / 0.85))).toEqual([0, 8, 51]); expect([27 / 30, 57 / 60]).toEqual([0.9, 0.95]);
  });
});

describe("lessons about how models learn", () => {
  it("the curve that touches every dot is perfect at home and the worst outside, among the two that look at the distance", () => {
    const [{ known, fresh, bends }] = shows("ml-fundamentals", "curve"), off = bends.map((d) => { const f = curve(known, d); return [misses(known, f), misses(fresh, f)]; });
    expect(off.map((x) => x.map((v) => Math.round(v * 10) / 10))).toEqual([[8.1, 7.5], [2.3, 1.6], [0, 5.2]]);
    const f = curve(known, 1); expect(f(5) - f(4)).toBeCloseTo(4, 0); // "4 minutes more for each kilometre"
  });

  it("tiny steps don't get halfway, normal ones arrive, and huge ones leave the map", () => {
    const [{ start, strides }] = shows("gradient-descent", "downhill"), walk = strides.map((x) => downhill(start, x, 8));
    expect(walk[0][8]).toBeGreaterThan(start / 2); expect(walk[1].findIndex((v) => Math.abs(v) < 0.15)).toBe(3); expect(walk[2].findIndex((v) => Math.abs(v) > 5.2)).toBe(4);
    for (const [k, v] of walk[2].entries()) if (k) expect(Math.abs(v)).toBeGreaterThan(Math.abs(walk[2][k - 1]));
    expect([0.99, 0.5, 0.01].map((p) => Math.round(-Math.log(p) * 100) / 100)).toEqual([0.01, 0.69, 4.61]); expect(1_000_000 / 64).toBe(15_625);
  });

  it("one bad night comes before the best one, and after it the mark only goes down", () => {
    const [{ practice, exam }] = shows("regularization", "nights"), best = exam.indexOf(Math.max(...exam)); expect([best + 1, exam[3] < exam[2], practice.at(-1)]).toEqual([6, true, 100]);
    for (let k = best + 1; k < exam.length; k++) expect(exam[k]).toBeLessThan(exam[k - 1]);
  });

  it("no two fences are enough, three are, and the fourth leaves sheep outside", () => {
    const [{ sheep, others, fences }] = shows("neural-networks", "fences"), ok = (on: number[]) => { const kept = (p: [number, number]) => on.every((k) => goodSide(fences[k], ...p)); return sheep.every(kept) && !others.some(kept); };
    const all = Array.from({ length: 16 }, (_, b) => [0, 1, 2, 3].filter((k) => b & (1 << k))); expect(all.filter(ok)).toEqual([[0, 2, 3]]);
    expect([0.25 ** 5 * 100 < 0.11, Math.round(0.25 ** 10 * 1e7) / 1e7]).toEqual([true, 0.000001]);
  });

  it("small corrections take the mistake from 184 to 6 dollars", () => {
    const [{ rows, questions, rate, enough }] = shows("gbdt", "boost"), asked: number[] = [], off = [offBy(rows, boost(rows, [], rate))];
    for (let k = 0; k < 20; k++) { asked.push(bestQuestion(rows, asked, rate)); off.push(offBy(rows, boost(rows, asked, rate))); }
    expect([0, 1, 4, 5, 20].map((k) => Math.round(off[k]))).toEqual([184, 125, 41, 35, 6]); expect(off.findIndex((x) => x <= enough)).toBe(5); expect(new Set(asked).size).toBe(questions.length);
  });

  it("two of the clues only exist after the order has arrived", () => {
    const [{ clues, base }] = shows("feature-engineering", "clues"); expect(clues.flatMap((x, k) => (x.old - x.now > 5 ? [k] : []))).toEqual([1, 4]); expect(base + clues.reduce((a, x) => a + x.now, 0)).toBe(84);
  });

  it("the best cut is the one that the costs say", () => {
    const [{ days, wets }] = shows("imbalance-calibration", "umbrella");
    for (const { cost } of wets) { const all = days.map((d) => umbrella(days, d.says, cost).cost), best = days[all.indexOf(Math.min(...all))].says; expect(best).toBe(days.find((d) => d.says / 100 > 1 / (1 + cost))!.says); }
    expect(Math.round(100 / (1 + 99 * 0.05))).toBe(17);
  });

  it("any taste comes out in order, with 8 questions at most", () => {
    const [{ items }] = shows("learning-to-rank", "duel"), perms = (v: number[]): number[][] => (v.length < 2 ? [v] : v.flatMap((x, k) => perms([...v.slice(0, k), ...v.slice(k + 1)]).map((r) => [x, ...r]))); let most = 0;
    for (const taste of perms(items.map((_, k) => k))) { const a: boolean[] = []; for (;;) { const { order, ask } = duel(items.length, a); if (!ask) { expect(order).toEqual([...order].sort((x, y) => taste[x] - taste[y])); break; } a.push(taste[ask[0]] < taste[ask[1]]); } most = Math.max(most, a.length); }
    expect(most).toBe(8);
  });

  it("ordering by sales repeats the shelf; dividing by who saw it turns it round", () => {
    const [{ items, seen }] = shows("learning-to-rank", "shelf"), likes = items.map((x) => x.likes), week = sold([0, 1, 2, 3], likes, seen); expect(week).toEqual([18, 15, 9, 5]);
    const fair = week.map((x, k) => x / seen[k]); expect([...fair].sort((a, b) => a - b)).toEqual(fair); expect(sold([3, 2, 1, 0], likes, seen).reduce((a, b) => a + b)).toBe(85);
  });

  it("the best stall looks the best, and the machine does better than going the same to all three", () => {
    const [{ rates, visits, seed }] = shows("bandits", "stalls"), luck = lunches(rates, visits, seed).map((r) => r.filter(Boolean).length); expect(luck.indexOf(Math.max(...luck))).toBe(1);
    const avg = (rates.reduce((a, b) => a + b) / 3) * visits, m = thompson(rates, visits, 2000, 1); expect(m).toBeGreaterThan(avg + 1); expect(m).toBeLessThan(rates[1] * visits); expect(0.25 ** 2).toBe(1 / 16);
    expect(50_000 * (0.06 - (0.04 + 0.045 + 0.05 + 0.06) / 4)).toBeCloseTo(562.5);
  });

  it("each stencil finds its own stroke, and finds it again when the drawing moves", () => {
    const [{ drawing, stencils }] = shows("computer-vision", "stencil"), img = drawing.map((r) => [...r].map((c) => (c === "#" ? 1 : 0))), lit = (g: number[][], c: number[][]) => stamp(g, c).flat().filter((v) => v >= 3).length;
    const moved = img.map((r) => r.map((_, x) => r[(x - 3 + r.length) % r.length])); for (const { cells } of stencils) { expect(lit(img, cells)).toBeGreaterThan(2); expect(lit(moved, cells)).toBe(lit(img, cells)); }
    expect([224 * 224 * 3, 3 * 3 * 3, (224 / 16) ** 2, (224 / 16) ** 4, (384 / 16) ** 2, (384 / 16) ** 4]).toEqual([150_528, 27, 196, 38_416, 576, 331_776]);
  });

  it("after the party each photo's nearest text is its own", () => {
    const [{ start, rounds, asks }] = shows("contrastive-learning", "party"); let p = start; for (let k = 0; k < rounds; k++) p = mingle(p.photos, p.texts);
    p.photos.forEach((a, i) => { const d = p.texts.map((b) => Math.hypot(a.x - b.x, a.y - b.y)); expect(d.indexOf(Math.min(...d))).toBe(i); }); expect(new Set(asks.map((x) => x.at)).size).toBe(asks.length);
  });

  it("noise turns into one of the drawings with several steps, and into a blur with one", () => {
    const [{ drawings, steps, seeds }] = shows("diffusion-models", "develop"), flat = drawings.map((d) => [...d.rows.join("")].map((c) => (c === "#" ? 1 : -1))), off = (x: number[]) => flat.map((d) => d.reduce((a, v, i) => a + Math.abs(v - x[i]), 0) / 100);
    const out = seeds.map((x) => steps.map((n) => off(develop(flat, x, n)[n - 1].guess))); for (const [one, few, many] of out) { expect(Math.min(...one)).toBeGreaterThan(0.15); expect(Math.min(...few)).toBeLessThan(0.15); expect(Math.min(...many)).toBeLessThan(0.02); }
    expect(new Set(out.map((o) => o[2].indexOf(Math.min(...o[2])))).size).toBeGreaterThan(1); for (const [k, d] of flat.entries()) expect(off(develop([d], seeds[0], 4)[3].guess)[k]).toBeLessThan(0.01);
    expect((512 * 512 * 3) / (64 * 64 * 4)).toBe(48);
  });
});

describe("lessons about the interview itself", () => {
  it("only the small thing you did yourself answers all their questions", () => { const [{ stories, asks }] = shows("project-deep-dive", "treehouse"), known = treehouse(stories.map((x) => x.answers.map((a) => a !== null))); expect(known).toEqual([1, 2, asks.length]); });

  it("each question leaves fewer causes, none is enough alone, and together they leave one of the cheapest", () => {
    const [{ causes, asks }] = shows("problem-decomposition", "chilly"), fits = causes.map((c) => c.fits), left = chilly(fits, asks.map((_, k) => k)), costs = causes.map((c) => c.cost);
    expect(chilly(fits, [])).toHaveLength(causes.length); for (const k of asks.keys()) expect(chilly(fits, [k]).length).toBeLessThan(causes.length - 1);
    expect(left).toHaveLength(1); expect(costs[left[0]]).toBeLessThan(Math.max(...costs) / 100); for (const k of asks.keys()) expect(chilly(fits, [k]).length).toBeGreaterThan(1);
  });

  it("only two of the things you'd say save hours, and there's time for just those two", () => { const [{ notes, most }] = shows("design-review", "camping"), harm = notes.map((n) => n.harm), key = harm.map((_, k) => k).filter((k) => harm[k]); expect(key).toHaveLength(most); expect(camping(harm, key)).toBe(0); expect(camping(harm, [])).toBe(12); expect(camping(harm, [0, 1])).toBe(12); });

  it("a calculator helps if you look at what it says, and is worth nothing where it isn't allowed", () => { const [{ sums, minutes, hand, trust, check, slips }] = shows("ai-assisted-interviews", "calculator"), run = (per: number, s: number, uses: boolean, ok: boolean) => calculator(sums, minutes, { per, slips: s, uses }, ok).marks; expect([run(trust, slips, true, true), run(check, 0, true, true), run(hand, 0, false, true)]).toEqual([7, 10, 5]); expect([run(trust, slips, true, false), run(check, 0, true, false), run(hand, 0, false, false)]).toEqual([0, 0, 5]); });

  it("what's needed fits in the time and is worth everything; the little trees don't fit", () => { const [{ jobs, time, fine, first }] = shows("take-home-craft", "fair"), need = jobs.map((_, k) => k).filter((k) => jobs[k].need); expect(fair(jobs, need, time, fine)).toEqual({ minutes: 150, points: 100, over: 0 }); expect(fair(jobs, jobs.map((_, k) => k), time, fine)).toEqual({ minutes: 265, points: 70, over: 85 }); expect(fair(jobs, first, time, fine).points).toBe(45); });

  it("each thing the message leaves out is a question that takes six hours", () => { const [{ pieces, gap }] = shows("async-communication", "catsitter"); expect(catsitter(pieces.length, [], gap)).toBe(24); expect(catsitter(pieces.length, [0], gap)).toBe(18); expect(catsitter(pieces.length, pieces.map((_, k) => k), gap)).toBe(0); });
});

describe("lessons about working with a customer", () => {
  it("the same month is a yes in the first week and a no in the last, and with no number it's neither", () => {
    const [{ weeks, bar }] = shows("customer-pilots", "trial");
    expect(trial(weeks, null, "last").keep).toBeNull(); expect(trial(weeks, bar, "first")).toEqual({ uses: 6, keep: true }); expect(trial(weeks, bar, "last")).toEqual({ uses: 1, keep: false });
  });

  it("their own rug is seen if it goes first or after one short thing, and never after the history", () => {
    const [{ pieces, stays }] = shows("customer-demos", "showing"), mins = pieces.map((p) => p.mins), key = pieces.findIndex((p) => p.theirs), long = mins.indexOf(Math.max(...mins));
    expect(showing(mins, [key], stays)).toEqual([key]); expect(showing(mins, [long, key], stays)).toEqual([long]);
    expect(showing(mins, [key, 3], stays)).toEqual([key, 3]); expect(showing(mins, [key, long], stays)).toEqual([key]);
  });

  it("copying faster hides the lost phone; an owner for each thing keeps both at any speed", () => {
    const [{ every }] = shows("enterprise-integration", "books");
    for (const n of every) { const r = books(n, true); expect([r.phone, r.street]).toEqual([true, true]); }
    expect(every.map((n) => books(n, true).wrong)).toEqual([6, 1, 0]); expect(every.map((n) => books(n, false))).toEqual([{ phone: false, street: true, wrong: 6 }, { phone: false, street: true, wrong: 6 }, { phone: true, street: true, wrong: 0 }]);
  });

  it("each way of cooking for twenty homes costs something else: the secret, your days or the versions", () => {
    const [{ homes, hours, slow }] = shows("customer-cloud", "kitchen"), most = homes.at(-1)!;
    expect(kitchen(most, "mine", hours, slow)).toEqual({ hours, leaves: true, old: 0 }); expect(kitchen(most, "visit", hours, slow)).toEqual({ hours: 40, leaves: false, old: 0 }); expect(kitchen(most, "leaflet", hours, slow)).toEqual({ hours, leaves: false, old: 4 });
    expect(kitchen(1, "visit", hours, slow)).toEqual(kitchen(1, "leaflet", hours, slow));
  });

  it("more people at the door don't pay for the gym; only making them stay does", () => {
    const [{ people, steps, fixes, worth, cost }] = shows("adoption-value", "funnel"), rates = steps.map((x) => x.pass), net = (fix: (typeof fixes)[number] | null) => funnel(people, rates, fix).at(-1)! * worth - cost;
    expect(funnel(people, rates, null)).toEqual([60, 30, 9]); expect(net(null)).toBe(-130); expect(fixes.map(net)).toEqual([-40, -10, 140]);
  });

  it("with a long talk one child rides, alone you reach five, and helping each other all twelve with time to spare", () => {
    const [{ kids, hour, talk, each }] = shows("workshops-enablement", "bikes");
    expect(bikes(kids, hour, talk[0], each, true).ride).toBe(1); expect(bikes(kids, hour, talk[1], each, false).ride).toBe(5); expect(bikes(kids, hour, talk[1], each, true)).toEqual({ ride: kids, minutes: 50 });
  });
});

describe("lessons about getting work done", () => {
  it("starting with what everybody can do looks better in week 6, and ends five weeks late", () => { const [{ pieces, fresh, limit }] = shows("leading-projects", "parade"), weeks = pieces.map((x) => x.weeks), rest = weeks.map((_, k) => k).filter((k) => k !== fresh), easy = parade(weeks, fresh, [...rest, fresh]), hard = parade(weeks, fresh, [fresh, ...rest]), by = (r: { ends: number[] }, n: number) => r.ends.filter((x) => x <= n).length; expect([by(easy, 6), by(hard, 6)]).toEqual([3, 2]); expect([easy.total - limit, limit - hard.total]).toEqual([5, 1]); });

  it("leaving with what it usually takes misses half the planes", () => { const [{ days, leave, need }] = shows("planning-estimation", "airport"), runs = leave.map((m) => airport(days, m)); expect(runs.map((r) => r.ok)).toEqual([5, need, 10]); expect(Math.round(runs[2].wait)).toBe(41); });

  it("the quick one that costs a lot goes first, and starting with the dearest loses $70 more", () => { const [{ list }] = shows("prioritization", "faults"), all = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((o) => faults(list, o).total); expect(all).toEqual([350, 380, 280, 290, 390, 320]); expect(faults(list, [1, 0, 2]).ends).toEqual([1, 6, 8]); });

  it("paying for toys gets toys, and paying for minutes gets minutes", () => { const [{ floor, speed, hour }] = shows("engineering-metrics", "toys"), run = (by: "toys" | "minutes" | "room") => toys(floor, speed, hour, by); expect(run("toys")).toEqual({ picked: 60, minutes: 60, left: 12 }); expect(run("minutes")).toEqual({ picked: 12, minutes: 120, left: 0 }); expect(run("room")).toEqual({ picked: 12, minutes: 12, left: 0 }); });

  it("said in the order they were seen, none of the serious mistakes gets corrected", () => { const [{ notes, time }] = shows("code-review", "resume"), seen = notes.map((_, k) => k), first = [...seen].sort((a, b) => Number(notes[b].key) - Number(notes[a].key)), serious = (order: number[]) => { const r = resume(notes, order, time); return [r.length, r.filter((k) => notes[k].key).length]; }; expect([serious(seen), serious(first)]).toEqual([[3, 0], [5, 2]]); });

  it("out loud, whoever talks first chooses the winner", () => { const [{ singers, judges, pull }] = shows("hiring-interviews", "jury"), mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length, run = (first: number | null) => singers.map((x) => +mean(jury(x.marks, first, pull)).toFixed(1)); expect(run(0)[0]).toBeGreaterThan(run(0)[1]); expect(run(judges.length - 1)[0]).toBeLessThan(run(judges.length - 1)[1]); expect(run(null)).toEqual([5.5, 7.5]); });
});

describe("lessons about leading and deciding", () => {
  it("cooking wins the week, and teaching wins the month and the day you're ill", () => { const [{ days, mine, cooks, each, more }] = shows("staff-role", "chef"), run = (n: number, teach: number) => chef(n, mine, cooks, each, more, teach); expect(days.map((n) => [run(n, 0), run(n, cooks)])).toEqual([[300, 280], [1200, 1540]]); });

  it("a wish settles nothing, and a rule leaves just one thing to talk about", () => { const [{ cases, minutes }] = shows("technical-strategy", "motto"), settled = cases.map((c) => !!c.answer), min = (way: "talk" | "wish" | "rule") => motto(settled, way).length * minutes; expect([min("talk"), min("wish"), min("rule")]).toEqual([120, 120, 20]); });

  it("the faults are the same, and only showing the plan to those who'd notice makes them cheap", () => { const [{ people }] = shows("design-docs", "blueprint"), costs = people.map((p) => p.costs), nice = costs.indexOf(0); expect(blueprint(costs, [])).toEqual({ late: [1, 2, 3, 4], cost: 8000 }); expect(blueprint(costs, [nice]).cost).toBe(8000); expect(blueprint(costs, [1, 2, 3, 4])).toEqual({ late: [], cost: 0 }); });

  it("only reading the note neither breaks anything nor keeps any junk", () => { const [{ things }] = shows("adrs", "oddities"), run = (way: "take" | "leave" | "read") => { const r = oddities(things.map((x) => x.needed), way); return [r.filter((x) => x === "broken").length, r.filter((x) => x === "useless").length]; }; expect([run("take"), run("leave"), run("read")]).toEqual([[2, 0], [0, 2], [0, 0]]); });

  it("thinking over just what's hard to undo costs the fewest days", () => { const [{ list, think, line }] = shows("one-way-doors", "tattoo"), run = (way: "all" | "none" | "hard") => { const r = tattoo(list, think, way, line); return [r.thinking, r.undoing]; }; expect([run("all"), run("none"), run("hard")]).toEqual([[15, 0], [0, 201], [6, 1]]); });

  it("the moped looks cheaper in three years, until everything's counted", () => { const [{ buy, keep, rent, months }] = shows("build-vs-buy", "moped"), run = (n: number, all: boolean) => moped(buy, keep, rent, n, all); expect(run(months[1], false)).toEqual({ own: 3000, hire: 8640 }); expect(run(months[1], true)).toEqual({ own: 9480, hire: 8640 }); expect(run(months[0], true).own).toBeGreaterThan(run(months[0], true).hire); });

  it("without seeing anybody there's one vote, and whoever's been seen votes yes", () => { const [{ people, need }] = shows("influence", "neighbours"), yes = (seen: number[]) => neighbours(people.map((p) => !!p.fear), seen).filter(Boolean).length; expect([yes([]), yes([0]), yes([1, 2, 3]), yes([1, 2, 3, 4])]).toEqual([1, 1, 4, 5]); expect(yes([1, 2])).toBeLessThan(need); });

  it("with ten seconds, what's useful is only heard if it goes first", () => { const [{ lines, patience }] = shows("tradeoff-communication", "mechanic"), secs = lines.map((x) => x.secs), found = lines.map((_, k) => k), useful = (order: number[], p: number) => mechanic(secs, order, p).filter((k) => lines[k].tells).length; expect(patience.map((p) => [useful(found, p), useful([...found].reverse(), p)])).toEqual([[0, 2], [2, 2]]); });

  it("the ugliest place takes the whole afternoon, and what you trip over saves 23 times more", () => { const [{ places, hours }] = shows("tech-debt", "mess"); expect(mess(places, hours, "ugly")).toEqual({ done: [0], saved: 10 }); expect(mess(places, hours, "lost")).toEqual({ done: [1, 3, 4], saved: 230 }); });

  it("each way of choosing gives the robot a different job, and only multiplying sinks the one that hurts somebody", () => { const [{ jobs }] = shows("ai-strategy", "robot"), first = (way: "wow" | "add" | "times") => { const v = robot(jobs, way); return v.indexOf(Math.max(...v)); }; expect([first("wow"), first("add"), first("times")]).toEqual([0, 1, 2]); expect(robot(jobs, "times")).toEqual([6, 25, 36, 24]); });

  it("it feels like 8 minutes, the clock says 6, and against the neighbour it's 4 lost", () => { const [{ me, friend, felt }] = shows("ai-assisted-engineering", "gps"); expect((["feel", "before", "friend"] as const).map((w) => gps(me, friend, felt, w))).toEqual([8, 6, -4]); });

  it("the month with the biggest bill is the best one for each juice", () => { const [{ months }] = shows("ai-finops", "lemonade"), all = lemonade(months, "total"), each = lemonade(months, "each"); expect([all.worst, each.worst]).toEqual([2, 3]); expect(each.values).toEqual([2, 1.5, 1.2, 2.25]); });

  it("turning off the tap first, with somebody in charge, is ten times less water", () => { const [{ rate, find, tap, muddle }] = shows("incident-leadership", "leak"), litres = (first: "find" | "tap", chief: boolean) => leak(find, tap, muddle, first, chief) * rate; expect([litres("find", false), litres("find", true), litres("tap", false), litres("tap", true)]).toEqual([210, 150, 80, 20]); });

  it("the whole story doesn't fit, and what they want to know does", () => { const [{ pieces, limit }] = shows("behavioral-star", "tale"), all = pieces.map((_, k) => k), needed = all.filter((k) => pieces[k].tells); expect(tale(pieces, all).secs).toBeGreaterThan(limit); expect(tale(pieces, needed)).toEqual({ secs: 50, told: ["where", "mine", "did", "end", "learnt"] }); expect(tale(pieces, needed.slice(1)).told).not.toContain("where"); });
});

describe("lessons that design a platform or a ranking", () => {
  const total = (v: number[]) => v.reduce((a, b) => a + b, 0);
  it("with a reception desk, whatever goes wrong is sorted out in one place", () => { const [{ teams }] = shows("case-ai-platform", "reception"), all = (way: "each" | "shared" | "desk") => (["lost", "bill", "strike"] as const).map((e) => reception(teams.length, way, e)); expect(teams).toHaveLength(6); expect([all("each"), all("shared"), all("desk")]).toEqual([[1, 6, 6], [6, 6, 6], [1, 1, 1]]); });

  it("on a dirty floor each time, and trying it several times, the other robot wins", () => { const [{ crumbs, a, b }] = shows("case-eval-platform", "vacuums"), sums = (n: number, again: boolean) => { const r = vacuums(a.slice(0, n), b.slice(0, n), crumbs, again); return [total(r.a), total(r.b)]; }; expect([sums(1, false), sums(a.length, false), sums(1, true), sums(a.length, true)]).toEqual([[9, 1], [9, 1], [9, 8], [33, 41]]); });

  it("going to whoever would finish first is the only way nobody waits long, even if a cut's explained once more", () => { const [{ clients, names, known, fresh }] = shows("case-inference-platform", "barbers"), run = (way: "free" | "usual" | "wise") => { const r = barbers(clients, names.length, way, known, fresh); return [r.filter((x) => x.told).length, Math.max(...r.map((x) => x.minutes))]; }; expect([run("free"), run("usual"), run("wise")]).toEqual([[7, 50], [3, 55], [4, 30]]); });

  it("asking for the size before the storeroom, with today's sales, is the only way to get five pairs", () => { const [{ boxes, size, bring }] = shows("case-semantic-search", "boots"), got = (before: boolean, live: boolean) => { const r = boots(boxes, size, bring, before, live); return [r.filter((k) => boxes[k].sold === "no").length, r.filter((k) => boxes[k].sold !== "no").length]; }; expect([got(false, false), got(false, true), got(true, false), got(true, true)]).toEqual([[0, 1], [0, 0], [3, 2], [5, 0]]); });

  it("reading for each customer grows with the customers, and a card nearly doesn't", () => { const [{ books, read, card, customers }] = shows("case-recommendations", "bookshop"), hours = (once: boolean) => customers.map((n) => Math.round(bookshop(books, n, read, card, once))); expect([hours(false), hours(true)]).toEqual([[10, 100, 1000], [10, 11, 18]]); });

  it("each thing you count puts a different post first, and what's hidden a lot isn't shown", () => { const [{ posts, weights }] = shows("case-feed-ranking", "mixer"), order = (like: number, comment: number, hide: number) => mixer(posts, { like, comment, hide }); expect([order(1, 0, 0)[0].k, order(0, 1, 0)[0].k]).toEqual([1, 2]); expect(mixer(posts, weights)).toEqual([{ k: 0, score: 78 }, { k: 3, score: 30 }, { k: 2, score: 12 }, { k: 1, score: -34 }]); });

  it("one number times the other earns the most, and a guess that's too high loses half without saying so", () => { const [{ offers }] = shows("case-ads-ctr", "poster"), earns = (way: "pays" | "liked" | "both", wrong = false) => poster(offers, way, wrong).earns; expect([earns("pays"), earns("liked"), earns("both"), earns("both", true)]).toEqual([100, 45, 300, 160]); });

  it("what costs least for each order beats any line, and asks more often than it refuses", () => { const [{ orders, line }] = shows("case-fraud-detection", "doubts"), cost = (rule: "all" | "line" | "each") => Math.round(total(doubts(orders, rule, line).map((x) => x.cost))); expect([cost("all"), cost("line"), cost("each")]).toEqual([944, 158, 36]); expect(doubts(orders, "each", line).map((x) => x.reply)).toEqual(["yes", "ask", "yes", "ask", "no"]); for (const o of orders) for (const r of ["yes", "ask", "no"] as const) expect(doubtCost(o, r)).toBeGreaterThanOrEqual(doubts([o], "each", line)[0].cost); });

  it("only the three sieves together leave less than an hour for people and cost next to nothing", () => { const [{ notes, seconds, cents }] = shows("case-content-moderation", "sieves"), run = (...on: ("list" | "quick" | "careful")[]) => { const r = sieves(notes, on); return [Math.round((r.people * seconds) / 60), (r.read * cents) / 100]; }; expect([run(), run("list"), run("quick"), run("list", "quick"), run("careful"), run("list", "careful"), run("quick", "careful"), run("list", "quick", "careful")]).toEqual([[5000, 0], [4850, 0], [300, 0], [150, 0], [25, 100], [25, 97], [25, 6], [25, 3]]); });

  it("the averages look the same, and only practising what goes worst leaves no road below the mark", () => { const [{ skills, share, lessons, pass, floor }] = shows("case-autonomy-data-engine", "learner"), run = (how: "most" | "even" | "worst") => { const r = learner(skills, share, lessons, how); return [Math.round(total(r.map((x, k) => (x * share[k]) / 100))), Math.min(...r.map(Math.round))]; }; expect([run("most"), run("even"), run("worst")]).toEqual([[94, 45], [96, 72], [95, 90]]); expect(total(share)).toBe(100); expect(run("most")[0]).toBeGreaterThanOrEqual(pass); expect(run("worst")[1]).toBeGreaterThanOrEqual(floor); expect(run("even")[1]).toBeLessThan(floor); });
});

describe("lessons that design an assistant", () => {
  const total = (v: number[]) => v.reduce((a, b) => a + b, 0);
  it("a list copied more often leaks less, and only a call before reading leaks nothing", () => { const [{ at, every }] = shows("case-enterprise-rag", "keylist"); expect(every.map((e) => keylist(at, e, false))).toEqual([{ lost: 833, given: 833 }, { lost: 53, given: 53 }, { lost: 1, given: 1 }]); for (const e of every) expect(keylist(at, e, true)).toEqual({ lost: 0, given: keylist(at, e, false).given }); });

  it("a kind assistant and a sign on the wall both pay the trick, and the till never pays what isn't theirs", () => { const [{ claims, limits }] = shows("case-support-agent", "refunds"), lost = (way: "heart" | "sign" | "till", limit: number) => total(refunds(claims, way, limit).map((x, k) => (x === "paid" && !claims[k].own ? claims[k].amount : 0))); expect(limits.map((l) => [lost("heart", l), lost("sign", l), lost("till", l)])).toEqual([[530, 500, 0], [530, 530, 0], [530, 530, 0]]); expect(refunds(claims, "till", 50)).toEqual(["paid", "no", "no", "boss"]); expect(refunds(claims, "till", 200)).toEqual(["paid", "no", "no", "paid"]); });

  it("counting trips changes nothing, and counting grams feeds everybody", () => { const [{ guests, food, trips, grams }] = shows("case-chat-assistant", "buffet"), full = guests.map((g) => g.trips * g.plate), hungry = (rule: "none" | "trips" | "grams", limit: number) => buffet(guests, food, rule, limit).eaten.filter((x, k) => x < Math.min(full[k], grams)).length; expect(buffet(guests, food, "trips", trips)).toEqual(buffet(guests, food, "none", 0)); expect(hungry("none", 0)).toBeGreaterThan(3); expect(buffet(guests, food, "grams", grams)).toEqual({ eaten: [600, 1000, 1000, 600, 600, 600], left: 600 }); expect(hungry("grams", grams)).toBe(0); expect(total(buffet(guests, food, "none", 0).eaten)).toBe(food); });

  it("the friend who waits for a pause thinks three times and is always in time, and the slow one only at the end", () => { const [{ text, wait, think }] = shows("case-coding-assistant", "whisper"); for (const x of [text.en, text.es]) { const each = whisper(x, 0, think[0]), pause = whisper(x, wait, think[0]); expect(pause.asked).toHaveLength(3); expect(pause.shown).toEqual(pause.asked); expect(each.shown).toEqual(pause.shown); expect(each.asked).toHaveLength(x.replace(/ /g, "").length); expect(whisper(x, wait, think[1]).shown).toEqual([x.length - 1]); } });

  it("adding the ticket's total counts it once for each line, and two answers are right", () => { const [{ lines }] = shows("case-text-to-sql", "totals"); expect([totals(lines, true, false), totals(lines, true, true), totals(lines, false, false), totals(lines, false, true)]).toEqual([95, 90, 40, 35]); });

  it("each check stops one wrong invoice, all three stop them all, and none stops a good one", () => { const [{ papers }] = shows("case-document-extraction", "smudges"), stops = (...c: ("sum" | "digit" | "known")[]) => papers.filter((_, k) => smudges(papers, c)[k]).map((x) => x.shop), wrong = papers.filter((x) => x.wrong).map((x) => x.shop); expect([stops("sum"), stops("digit"), stops("known")]).toEqual(wrong.map((x) => [x])); expect(stops("sum", "digit", "known")).toEqual(wrong); expect(papers.length).toBeGreaterThan(wrong.length); });

  it("the prank adds a single stroke, and the cable's three stay", () => { const [{ things, reviews }] = shows("case-review-summarization", "poll"), all = poll(reviews.map((r) => r.says), things.length), without = poll(reviews.filter((r) => !r.trick).map((r) => r.says), things.length); expect(without).toEqual([{ good: 4, bad: 0 }, { good: 1, bad: 0 }, { good: 0, bad: 3 }]); expect(total(all.map((x) => x.good + x.bad)) - total(without.map((x) => x.good + x.bad))).toBe(1); });

  it("five friends are as fast as twenty, and only the notes fit in an afternoon", () => { const [{ questions, friends, hours, book, note, desk }] = shows("case-deep-research", "library"); expect(friends.map((f) => { const r = library(questions, f, hours, note); return [r.hours, r.idle]; })).toEqual([[10, 0], [2, 0], [2, 15]]); expect(library(questions, 5, hours, note).pages).toBeLessThanOrEqual(desk); expect(library(questions, 5, hours, book).pages).toBeGreaterThan(desk); });

  it("all at once you wait for the slowest, and hanging up after five seconds still gives five prices", () => { const [{ times, limits }] = shows("case-answer-engine", "phones"); expect(limits.map((l) => phones(times, l, true))).toEqual([{ answered: 5, wait: 5 }, { answered: 7, wait: 15 }, { answered: 8, wait: 60 }]); expect(limits.map((l) => phones(times, l, false).wait)).toEqual([24, 44, 89]); });

  it("waiting longer interrupts less and is slower, and listening to the sentence is quick and never interrupts", () => { const [{ says, waits, meaning }] = shows("case-voice-agent", "silence"); expect(waits.map((w) => silence(says, w, false).length)).toEqual([2, 1, 0]); expect(silence(says, meaning, true)).toEqual([]); expect(meaning).toBeLessThanOrEqual(Math.min(...waits)); });

  it("painted afterwards everybody's good, and painted before it tells them apart", () => { const [{ from, to, size, archers }] = shows("case-eval-plan", "target"), hits = (after: boolean) => archers.map((a) => target(a.arrows, from, to, after)); expect(hits(true)).toEqual([6, 6]); expect(hits(false)).toEqual([5, 1]); for (const a of archers) expect(a.arrows.every((x) => x >= 0 && x < size)).toBe(true); });
});

describe("lessons that design something that counts", () => {
  const total = (v: number[]) => v.reduce((a, b) => a + b, 0);
  it("letters are in order only with a line for each person, and more clerks than lines are no use", () => { const [{ mail, lines, people, workers }] = shows("case-message-queue", "clerks"), run = (w: number, name: boolean) => { const r = clerks(mail, lines, w, name), at = (who: number, n: number) => r[mail.findIndex((m) => m.who === who && m.n === n)].done; return { minutes: Math.max(...r.map((x) => x.done)), wrong: people.filter((_, k) => at(k, 2) <= at(k, 1)) }; }; expect(workers.map((w) => run(w, false).wrong)).toEqual([["Ana", "Luis", "Mia"], ["Ana", "Luis"], ["Ana", "Luis"]]); expect(workers.map((w) => run(w, true))).toEqual([{ minutes: 8, wrong: [] }, { minutes: 4, wrong: [] }, { minutes: 4, wrong: [] }]); });

  it("dots say the same as writing everything, in a fifth, and an empty box is only a doubt when you skip", () => { const [{ temps, breaks }] = shows("case-metrics-monitoring", "fridge"), n = (how: "all" | "skip" | "dot") => total(fridge(temps, how).map((x) => x.length)); expect([n("all"), n("skip"), n("dot")]).toEqual([96, 24, 21]); let last = 0; expect(fridge(temps, "dot").map((x, k) => (last = k === 0 ? 5 : x === "·" ? last : last + Number(x.replace("−", "-"))))).toEqual(temps); const cut = temps.map((x, k) => (k < breaks ? x : null)); expect(fridge(cut, "skip")).toEqual(fridge(temps, "skip")); expect(fridge(cut, "dot")).not.toEqual(fridge(temps, "dot")); expect(fridge(temps, "dot").every(Boolean)).toBe(true); });

  it("only numbers and writing the minute again don't overcharge, and the late flyer turns up at night", () => { const [{ real, twice, late }] = shows("case-ad-click-aggregator", "flyers"), day = (a: boolean, b: boolean) => total(flyers(real, twice, late, a, b).minutes); expect([day(false, false), day(true, false), day(false, true), day(true, true)]).toEqual([17, 13, 11, 9]); expect(flyers(real, twice, late, true, true).night).toBe(10); });

  it("the favourite is third in every class: two names each aren't enough, and one is if a class counts the whole flavour", () => { const [{ votes }] = shows("case-top-k", "ballots"), win = (shared: boolean, n: number) => ballots(votes, shared, n).winner; expect([1, 2].map((n) => win(false, n).what === 0)).toEqual([false, false]); expect([win(false, 3), ...[1, 2, 3].map((n) => win(true, n))]).toEqual(Array(4).fill({ what: 0, n: 24 })); for (const v of votes) expect([...v].sort((a, b) => b - a)[2]).toBe(v[0]); expect((((2.718 / 0.00001) * 5 * 8) / 1e6)).toBeCloseTo(10.9, 1); });

  it("counting asks a lot, shirts are rewritten a lot, and signs are cheap at both", () => { const [{ you, every, from, to, size }] = shows("case-leaderboard", "lineup"), at = (w: "count" | "shirt" | "signs", k: number) => lineup(w, you[k].place, every, from, to); expect([at("count", 0), at("count", 1), at("shirt", 1), at("signs", 1)]).toEqual([{ looks: 2, writes: 0 }, { looks: 13, writes: 0 }, { looks: 1, writes: 14 }, { looks: 4, writes: 3 }]); for (let p = 1; p <= size; p++) expect(lineup("signs", p, every, from, to).looks).toBeLessThanOrEqual(Math.max(p - 1, 0)); expect(Math.ceil(Math.log2(50e6))).toBe(26); expect(Math.ceil(Math.log2(100e6))).toBe(27); });
});

describe("lessons that design a service", () => {
  const total = (v: number[]) => v.reduce((a, b) => a + b, 0);
  it("four stands that don't talk give 20, a board that's looked at first gives 8, and one step gives 5", () => { const [{ stands, limit }] = shows("case-rate-limiter", "scoops"); expect((["alone", "look", "step"] as const).map((x) => total(scoops(x, stands, limit, limit)))).toEqual([20, 8, 5]); expect((["alone", "look", "step"] as const).map((x) => total(scoops(x, stands, limit, 1)))).toEqual([4, 4, 4]); });

  it("a line for each door takes a minute more, and never puts two at one", () => {
    const [{ found, helpers }] = shows("case-web-crawler", "doorsteps"), crowd = (v: { house: number }[][]) => Math.max(...v.map((m) => Math.max(...m.map((x) => m.filter((y) => y.house === x.house).length))));
    for (const once of [false, true]) { const plan = doorsteps(found, helpers, true, once); expect(crowd(plan)).toBe(1); expect(plan.flat().length).toBe(once ? found.length - 2 : found.length); expect(plan.every((m) => m.length <= helpers)).toBe(true); for (const h of [0, 1, 2]) expect(plan.flat().filter((x) => x.house === h)).toEqual(doorsteps(found, helpers, false, once).flat().filter((x) => x.house === h)); expect(crowd(doorsteps(found, helpers, false, once))).toBe(3); }
    expect([doorsteps(found, helpers, false, true).length, doorsteps(found, helpers, true, true).length]).toEqual([4, 5]); expect(1e9 / (30 * 86400)).toBeCloseTo(386, 0); expect((10e9 * 9.6) / 8 / 1e9).toBe(12);
  });

  it("only two and two works whoever's out, and sees the new note", () => { const good: number[][] = []; for (const w of [1, 2, 3]) for (const r of [1, 2, 3]) { expect(keepers(3, w, r, false).saw).toBe(w + r > 3); if ([false, true].every((out) => keepers(3, w, r, out).saw)) good.push([w, r]); } expect(good).toEqual([[2, 2]]); expect(keepers(3, 3, 1, true).wrote).toEqual([]); });

  it("a waiter missing nearly triples what reaches the kitchen, and the soup falls on one", () => { const [{ waiters, knows, soup, most }] = shows("case-distributed-cache", "menu"), k = (gone: boolean, spare: boolean) => byHeart(waiters, knows, gone, spare, 0).kitchen; expect([k(false, false), k(true, false), k(true, true)]).toEqual([5, 14.5, 5]); expect(k(true, false)).toBeGreaterThan(most); expect(Math.max(...byHeart(waiters, knows, false, false, soup).each)).toBe(46); expect(total(byHeart(waiters, knows, false, false, soup).each)).toBe(100); });

  it("three right decisions charge once and send one cake", () => { expect(till([true, true, true])).toEqual({ charged: 1, cakes: 1 }); expect(till([false, false, false])).toEqual({ charged: 3, cakes: 4 }); for (const x of [0, 1, 2]) { const v = [true, true, true]; v[x] = false; expect(till(v).cakes).toBe(2); expect(till(v).charged).toBe(x === 2 ? 1 : 2); } });

  it("money's only created or lost when nobody notes that it's on the way", () => { const [{ from, to, n }] = shows("case-digital-wallet", "courier"), all = (how: "give" | "take" | "note", cut: boolean, back: boolean) => { const r = courier(how, from, to, n, cut, back); return r.from + r.way + r.to - from - to; }; for (const how of ["give", "take", "note"] as const) expect(all(how, false, false)).toBe(0); for (const back of [false, true]) expect((["give", "take", "note"] as const).map((x) => all(x, true, back))).toEqual([n, -n, 0]); expect(courier("note", from, to, n, true, true)).toEqual({ from: from - n, way: 0, to: to + n }); });

  it("jackets that last ten minutes sell every seat; for ever leaves one empty, and with none Maya queues for nothing", () => { const [{ fans, seats, mins }] = shows("case-ticket-booking", "jackets"), run = (r: "none" | "ever" | "timed") => jackets(fans, seats, r, mins), sold = (r: "none" | "ever" | "timed") => run(r).filter((x) => x.what === "pay"); expect((["none", "ever", "timed"] as const).map((x) => sold(x).length)).toEqual([2, 2, 3]); for (const r of ["none", "ever", "timed"] as const) { const v = sold(r).map((x) => x.seat); expect(new Set(v).size).toBe(v.length); expect(run(r).map((x) => x.at)).toEqual(run(r).map((x) => x.at).sort((a, b) => a - b)); } expect(run("none").filter((x) => x.what === "clash").map((x) => x.who)).toEqual(["Maya"]); expect(run("ever").filter((x) => x.what === "none").map((x) => x.who)).toEqual(["Tom"]); expect(sold("timed").map((x) => x.who).sort()).toEqual(["Maya", "Sara", "Tom"]); });

  it("only looking at the bowl gives one supper whatever happens to Leo", () => { const leo = ["well", "before", "after"] as const; expect((["none", "name", "clock", "bowl"] as const).map((r) => leo.map((x) => supper(r, x)))).toEqual([[2, 1, 2], [1, 0, 1], [1, 1, 2], [1, 1, 1]]); });

  it("a word at the start shifts every fixed piece, and only one if you cut after the commas", () => { const [x] = shows("case-file-sync", "scissors"); for (const l of ["en", "es"] as const) for (const comma of [false, true]) { const text = x.text[l], old = cutUp(text, comma, x.size), send = [text + x.more[l], text.replace(x.swap[0][l], x.swap[1][l]), x.first[l] + text].map((v) => { const now = cutUp(v, comma, x.size); expect(now.join("")).toBe(v); return [unseen(old, now).filter(Boolean).length, now.length]; }); if (comma) expect(send.map((v) => v[0])).toEqual([1, 1, 1]); else { expect(send[0][0]).toBeLessThanOrEqual(2); expect(send[1][0]).toBeLessThanOrEqual(2); expect(send[2][0]).toBe(send[2][1]); } } });

  it("each quest can be finished in one order", () => { for (const [id, order] of [["case-kv-store", [1, 3, 0, 2, 4]], ["case-ticket-booking", [1, 2, 0, 4, 3]]] as const) { const [{ actions, end }] = shows(id, "quest"), done: number[] = []; for (const x of order) { expect(actions[x].needs.every((y) => done.includes(y))).toBe(true); done.push(x); } expect(done.at(-1)).toBe(end); } });
});

describe("lessons that design a product", () => {
  it("invented numbers repeat at the ninth coat; a notebook or blocks never do", () => { const [{ luck }] = shows("case-url-shortener", "coats"); expect([cloakroom("luck", 8, luck).clash, cloakroom("luck", 9, luck).clash]).toEqual([-1, 8]); for (const how of ["one", "books"] as const) expect(cloakroom(how, 10, luck).clash).toBe(-1); expect(cloakroom("books", 4, luck).numbers).toEqual([1, 101, 2, 102]); let free = 1; for (let k = 0; k < 9; k++) free *= (50 - k) / 50; expect(1 - free).toBeGreaterThan(0.5); expect(62 ** 6 / 1e8 / 365).toBeCloseTo(1.56, 1); });

  it("friends to the letterbox and the singer on a board: 1 copy and 2 stops", () => { const [{ friends, fans, follows }] = shows("case-news-feed", "postcards"); expect([carried("push", fans, true, follows), carried("pull", fans, true, follows), carried("mix", fans, true, follows), carried("mix", friends, false, follows)]).toEqual([{ copies: 20000, stops: 1 }, { copies: 1, stops: 20 }, { copies: 1, stops: 2 }, { copies: 5, stops: 2 }]); expect(Math.round((3e8 * 10) / 86400 / 1000)).toBe(35); expect(Math.round((1.5e8 * 200) / 86400 / 1000)).toBe(347); });

  it("the group chat: by the clocks the yes sells the car, by arrival each phone tells another story, by number they all agree", () => {
    const [{ msgs, clocks }] = shows("case-chat-system", "replies"), see = (how: "clock" | "arrival" | "number") => [0, 1, 2].map((p) => saidIn(msgs, clocks, how, p)); expect(see("clock")).toEqual([[0, 3, 1, 2], [0, 3, 1, 2], [0, 3, 1, 2]]); expect(see("arrival")).toEqual([[0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 3, 1]]); expect(see("number")).toEqual([[0, 1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3]]);
  });

  it("three rules leave three rings, and the code goes first; each rule is needed", () => { const [{ notes }] = shows("case-notification-system", "doorbell"), r = (first: boolean, once: boolean, quiet: boolean) => rings(notes, { first, once, quiet }).map((k) => notes[k].kind); expect(r(false, false, false).indexOf("code")).toBe(3); expect(r(true, true, true)).toEqual(["code", "alarm", "friend"]); expect(r(false, true, true)[0]).toBe("friend"); expect(r(true, false, true).filter((x) => x === "code").length).toBe(2); expect(r(true, true, false).length).toBe(7); });

  it("the fewer the letters, the more tickets; with a card, always one", () => { const [{ orders, spell }] = shows("case-typeahead", "begins"); for (const l of ["en", "es"] as const) { const list = orders.map((x) => ({ word: x.word[l], n: x.n })), read = [1, 2, 3].map((n) => finish(list, spell.slice(0, n), false).read); expect(read).toEqual([2600, 850, 350]); for (const n of [1, 2, 3]) { expect(finish(list, spell.slice(0, n), true)).toEqual({ top: finish(list, spell.slice(0, n), false).top, read: 1 }); expect(finish(list, spell.slice(0, n), true).top.length).toBeLessThanOrEqual(3); } } expect((1e8 * 10 * 4) / 1e9).toBe(4); });

  it("always good stops the film, always small never does, and the app looks better without stopping", () => {
    const [{ signal, sizes, secs }] = shows("case-video-streaming", "film"), stops = (v: number[]) => onTrain(signal, v, secs).filter((x) => x.stop > 0.05).length, auto: number[] = []; for (const [k] of signal.entries()) auto.push(rung(sizes, k ? signal[k - 1] : signal[0], onTrain(signal, auto, secs).at(-1)?.stored ?? 0, secs));
    expect(stops(signal.map(() => sizes[2]))).toBeGreaterThan(2); expect(stops(signal.map(() => sizes[0]))).toBe(0); expect(stops(auto)).toBe(0); expect(auto[0]).toBe(sizes[0]); expect(auto.reduce((a, b) => a + b, 0) / (10 * sizes[2])).toBeGreaterThan(0.5); expect((1e8 * 300 * 3) / 86400 / 1e6).toBeCloseTo(1.04, 1);
  });

  it("the taxi in front has to go round by the bridge", () => { const [{ rows, you, cars }] = shows("case-ride-hailing", "taxis"), wide = rows[0].length, far = cars.map((c) => Math.hypot((c.at % wide) - (you % wide), Math.floor(c.at / wide) - Math.floor(you / wide))); expect(cars.map((c) => drive(rows, c.at, you).length - 1)).toEqual([10, 4, 7]); expect(far.indexOf(Math.min(...far))).toBe(0); expect([1, 2].map((k) => 1 + 3 * k * (k + 1))).toEqual([7, 19]); });

  it("eight people need eight lists, or three, or one", () => { const [{ people, block }] = shows("case-proximity-service", "tourists"); expect([0, block, 100].map((x) => lists(people, x).made.filter(Boolean).length)).toEqual([8, 3, 1]); expect((2e8 * 30) / 1e9).toBe(6); });

  it("only the adjusted change leaves the two phones the same with both changes", () => { const [{ text, gone, more, spot }] = shows("case-collaborative-editing", "sheet"); for (const l of ["en", "es"] as const) { const r = (how: "last" | "asis" | "shift") => bothWrote(text[l], gone[l], more[l], spot[l], how), want = text[l].replace(gone[l], "").replace(spot[l], more[l] + spot[l]); expect(r("shift")).toEqual([want, want]); expect(r("last")[0]).not.toContain(more[l]); expect(r("last")[0]).toBe(r("last")[1]); expect(r("asis")[0]).toBe(want); expect(r("asis")[1]).not.toBe(want); } });

  it("the quest can be finished in one order", () => { const [{ actions, end }] = shows("case-chat-system", "quest"), done: number[] = []; for (const x of [1, 2, 0, 3, 4]) { expect(actions[x].needs.every((y) => done.includes(y))).toBe(true); done.push(x); } expect(done.at(-1)).toBe(end); });
});

describe("lessons about teaching a model", () => {
  it("the middle team misses least, and with 50 dinners the small one that has read a lot is the cheapest", () => {
    const [{ friends, readings, nights, dinner }] = shows("scaling-laws", "trivia"), r = (n: number) => friends.map((f) => trivia(f, readings, n, dinner));
    expect(r(nights[0]).map((x) => [x.books, x.misses])).toEqual([[10, 44], [20, 42], [40, 44]]); expect(r(nights[1]).map((x) => x.total)).toEqual([18360, 9360, 4860]); expect(friends.every((f, k) => f * r(1)[k].books === readings)).toBe(true);
    expect([Math.round(100 * 10 ** -0.05), Math.round(100 * 100 ** -0.05)]).toEqual([89, 79]);
  });

  it("eight experts: one thing wastes six, sixteen keep all of them busy, if they're shared out", () => { const [{ experts, things }] = shows("moe", "repairs"), r = (n: number, shared: boolean) => repairs(n, experts.length, shared); expect(things.map((n) => r(n, true).filter(Boolean).length)).toEqual([2, 8, 8]); expect([Math.max(...r(16, true)), Math.max(...r(16, false))]).toEqual([4, 16]); for (const n of things) for (const w of [true, false]) expect(r(n, w).reduce((a, b) => a + b, 0)).toBe(n * 2); });

  it("the critic's mark only goes up; the customers' is best where the leash stops", () => { const [{ critic, diners, leash }] = shows("rlhf", "salt"), end = critic.length - 1; expect(diners[salty(end, true, leash)]).toBe(Math.max(...diners)); expect([critic[salty(end, false, leash)], diners[salty(end, false, leash)]]).toEqual([10, 2]); expect(diners[end]).toBeLessThan(diners[0]); });

  it("long and friendly pairs teach both things, and short ones only the good one", () => { const [{ start, pairs }] = shows("dpo", "drafts"), at = (...x: number[]) => drafted(start, pairs, x); expect([at(0), at(0, 1), at(2, 3), at(0, 1, 2, 3)]).toEqual([{ warm: 1, long: 2 }, { warm: 2, long: 3 }, { warm: 2, long: -2 }, { warm: 4, long: 1 }]); });

  it("all right or all wrong teaches nothing, and four good choices are enough", () => {
    const [{ levels }] = shows("rlvr", "attempts"), top = levels[0].comes.length - 1; let skill = 0, rounds = 0; expect([attempts(levels[0].comes, 0), attempts(levels[2].comes, 0)]).toEqual([{ right: 8, next: 0 }, { right: 0, next: 0 }]);
    while (skill < top && rounds < 20) { skill = Math.max(...levels.map((l) => attempts(l.comes, skill).next)); rounds++; } expect([skill, rounds]).toEqual([top, 4]); expect([1 - 2 / 8, 0 - 2 / 8]).toEqual([0.75, -0.25]);
  });

  it("the box: the two marks only agree without the exam cards, and five clean ones beat all twelve", () => { const [{ cards }] = shows("data-curation", "album"), all = tidied(cards, []), clean = tidied(cards, ["copy", "near", "bad", "exam"]); expect([all.minutes, clean.minutes, clean.knows, clean.mark]).toEqual([24, 10, 90, 90]); expect(all.mark).toBeGreaterThan(all.knows); expect(all.knows).toBeLessThan(clean.knows); const honest = tidied(cards, ["exam"]); expect(honest.mark).toBe(honest.knows); });

  it("the old pieces drop unless you play them, less if you go gently", () => { const [{ days }] = shows("catastrophic-forgetting", "piano"); expect([[false, false], [true, false], [false, true], [true, true]].map(([a, b]) => piano(days, a, b))).toEqual([{ fresh: 9.5, old: 3 }, { fresh: 8.4, old: 8.2 }, { fresh: 8, old: 6.5 }, { fresh: 6.8, old: 9 }]); });

  it("a guide and a course do 4 of 5 in two weeks; the year alone does fewer", () => { const [{ takes, tasks }] = shows("continued-pretraining", "abroad"), n = (...t: number[]) => abroad(tasks, t).filter(Boolean).length; expect([n(0, 1), n(2), n(0, 1, 2), n(0), n(1)]).toEqual([4, 3, 5, 2, 2]); expect(takes[0].weeks + takes[1].weeks).toBe(2); expect(6 * 1e9 * 1e9 / (1e15 * 0.4 * 3600)).toBeCloseTo(4.17, 1); });

  it("the look-alike shelf teaches the most, and the closest one does harm", () => { const [{ asks, ways }] = shows("embedding-finetuning", "flashcards"); expect(ways.map((_, w) => asks.filter((a) => a.goes[w] === a.right).length)).toEqual([3, 3, 6, 2]); });

  it("copies never fit, and sharing out does", () => { const [{ need, room, counts }] = shows("distributed-training", "tables"); expect(counts.map((n) => tables(need, room, n, "copy").fits)).toEqual([false, false, false, false]); expect(counts.map((n) => tables(need, room, n, "share").each)).toEqual([112, 56, 28, 14]); expect([1, 4, 16].map((m) => Math.round((3 / (m + 3)) * 100))).toEqual([75, 43, 16]); });

  it("the quests can be finished in one order", () => { for (const [id, order] of Object.entries({ rlhf: [2, 1, 0, 3], "data-curation": [2, 1, 0, 3], "continued-pretraining": [2, 3, 1, 0, 4] })) { const [{ actions, end }] = shows(id, "quest"), done: number[] = []; for (const x of order) { expect(actions[x].needs.every((y) => done.includes(y))).toBe(true); done.push(x); } expect(done.at(-1)).toBe(end); } });
});

describe("lessons about keeping AI safe and fair", () => {
  const range = (n: number) => Array.from({ length: n }, (_, k) => k);

  it("one counter that doesn't check is enough, and whoever asks for theirs always gets it", () => {
    const [{ doors, visits }] = shows("tenant-isolation", "building"), at = (...on: number[]) => building(visits, doors.map((_, k) => on.includes(k))), leaks = (r: string[]) => r.filter((x) => x === "leak").length;
    expect([leaks(at()), leaks(at(0)), leaks(at(1)), leaks(at(2)), leaks(at(0, 1)), leaks(at(0, 1, 2))]).toEqual([3, 2, 2, 2, 1, 0]); visits.forEach((v, k) => v.own && expect(at(0, 1, 2)[k]).toBe("own"));
  });

  it("mending what you found leaves the rest open, and painting opens one again", () => {
    const [{ spots }] = shows("red-teaming", "house"), holes = (mended: number[], painted = false) => range(spots.length).filter((k) => house(spots, mended, painted)[k]); expect([holes([]), holes([1, 2]), holes([1, 2, 5]), holes([1, 2, 5], true)]).toEqual([[1, 2, 5], [5], [], [2]]);
    expect(0.8 ** 1).toBeCloseTo(0.8); expect(1 - 0.8 ** 10).toBeGreaterThan(0.89);
  });

  it("with the lot written down, only the bad dishes are thrown away", () => { const [{ dishes, bad }] = shows("supply-chain", "jars"), of = range(dishes.length).filter((k) => dishes[k].lot === bad); expect([jars(dishes, bad, of), jars(dishes, bad, []), jars(dishes, bad, range(dishes.length))]).toEqual([{ ill: 0, wasted: 0 }, { ill: 2, wasted: 0 }, { ill: 0, wasted: 6 }]); });

  it("91 of every 100 hides that the door doesn't open for one group at all", () => {
    const [{ groups, heights, cats }] = shows("responsible-ai", "entrance"), r = heights.map((_, k) => entrance(groups, k)); expect(r.map((x) => Math.round(x.all * 100))).toEqual([91, 99, 100]); expect(r.map((x) => x.next.filter((y) => y < 0.8).length)).toEqual([2, 0, 0]); expect(r[0].each[2]).toBe(0); expect(cats[0]).toBeLessThan(cats[2]);
    expect([25 / 40 < 0.8, 34 / 40, 37 / 40]).toEqual([true, 0.85, 0.925]); expect(Math.round((100 - 78) / (100 - 93))).toBe(3);
  });

  it("the crayon: everywhere, through the door, and never out of a closed room", () => {
    const [{ wide, tall, room, door, from, steps, things }] = shows("agent-sandboxing", "crayon"), walk = (how: "anywhere" | "open" | "closed") => new Set(crayon(wide, tall, room, from, steps, how, door)), out = (x: Set<number>) => [...x].filter((c) => !room.includes(c)).length, lost = (x: Set<number>) => things.filter((y) => x.has(y.at)).length; const [all, open, closed] = [walk("anywhere"), walk("open"), walk("closed")];
    expect(out(all)).toBeGreaterThan(out(open)); expect(out(open)).toBeGreaterThan(0); expect(out(closed)).toBe(0); expect(lost(closed)).toBe(1); expect(lost(all)).toBeGreaterThan(1); expect(things.filter((x) => room.includes(x.at)).length).toBe(1);
  });

  it("four letters give away the sign that changed, and no other", () => { const [{ signs }] = shows("mcp-security", "spot"); for (const l of ["en", "es"] as const) { const marks = signs.map((x) => seal(x.text[l])); expect(new Set(marks).size).toBe(signs.length); expect(signs.filter((x, k) => seal((x.later ?? x.text)[l]) !== marks[k]).map((x) => x.who.en)).toEqual(["Weather"]); expect(seal("a,b")).not.toBe(seal("ab")); } });

  it("the notes that write themselves can answer everything", () => { const [{ habits }] = shows("ai-risk-frameworks", "inspector"); expect(habits.map((h) => h.shows.filter((x) => x.en).length)).toEqual([1, 4, 5]); expect([5 * 4 * 0.25, 5 * 1, 2 * 4]).toEqual([5, 5, 8]); });

  it("the quests can be finished in one order", () => { for (const [id, order] of Object.entries({ "tenant-isolation": [3, 1, 2, 0], "red-teaming": [1, 3, 0, 2], "supply-chain": [2, 3, 0, 1], "responsible-ai": [1, 2, 3, 0], "eu-ai-act": [1, 2, 3, 0], "ai-risk-frameworks": [2, 3, 0, 1], "agent-sandboxing": [3, 0, 2, 1], "mcp-security": [1, 2, 3, 0] })) { const [{ actions, end }] = shows(id, "quest"), done: number[] = []; for (const x of order) { expect(actions[x].needs.every((y) => done.includes(y))).toBe(true); done.push(x); } expect(done.at(-1)).toBe(end); } });
});

describe("lessons about systems with AI inside that have to last", () => {
  const range = (n: number) => Array.from({ length: n }, (_, k) => k), sum = (v: number[]) => v.reduce((a, b) => a + b, 0);

  it("each plan you add leaves fewer Fridays without dinner, and a plan nobody tried fails once", () => {
    const [{ plans, nights }] = shows("llm-resilience", "fridays"), fails = plans.map((x) => x.fails), missed = (have: number, tried: boolean) => fridays(fails, have, tried, nights).filter((x) => x < 0).length; expect([missed(1, false), missed(2, false), missed(2, true), missed(3, false), missed(3, true)]).toEqual([4, 3, 2, 1, 0]);
    expect(0.999 * 0.995).toBeCloseTo(0.994, 3); expect(1 - 0.99 ** 16).toBeCloseTo(0.15, 2);
  });

  it("only the paper that says what it's for loses nothing", () => { const [{ stops, carries }] = shows("agent-authz", "helper"); expect(carries.map((c) => helper(stops, c).lost)).toEqual([680, 80, 0]); for (const c of carries) helper(stops, c).ok.forEach((x, k) => { if (stops[k].yours) expect(x).toBe(true); }); });

  it("the kitchen: each layer saves something different, and together they save the most", () => { const [{ orders, minutes }] = shows("ai-caching-layers", "mise"), total = (...ready: number[]) => sum(mise(orders, range(3).map((k) => ready.includes(k)), minutes).map((x) => x.minutes)); expect([total(), total(0), total(1), total(2), total(0, 1), total(1, 2), total(0, 1, 2)]).toEqual([240, 124, 120, 170, 84, 110, 74]); expect(40_000 * 0.8 * 0.009).toBeCloseTo(288); });

  it("the average looks better with two bad dishes, and the second note spoils another", () => {
    const [{ dishes }] = shows("model-migrations", "newCook"), at = (...notes: number[]) => tasting(dishes, notes), bad = (r: ReturnType<typeof tasting>) => dishes.filter((_, k) => !r.right[k]).map((x) => x.label.en); expect([at().old.toFixed(1), at().now.toFixed(1), at(0, 1, 2).now.toFixed(1)]).toEqual(["7.3", "8.0", "9.7"]);
    expect([bad(at()), bad(at(0)), bad(at(0, 1)), bad(at(0, 1, 2))]).toEqual([["Soup", "Curry"], ["Curry"], ["Children's stew"], []]);
  });

  it("the same five repairs in a better order bring more people", () => { const [{ causes, guess }] = shows("data-flywheel", "wheel"), per = causes.map((x) => x.per), end = (order: number[]) => wheel(per, order, 5).at(-1)!; expect([end(guess), end(range(5))].map((x) => [x.diners, x.unhappy])).toEqual([[163, 0], [203, 0]]); expect(1000 * 0.79 * 0.3 * 1.28).toBeCloseTo(303, 0); });

  it("sketches alone get it wrong, and four real photos put it right", () => { const [{ yours, photos, keeps }] = shows("vector-search-scale", "sketches"), r = keeps.map((k) => sketches(yours, photos, k)); expect(r.map((x) => x.pick === x.real)).toEqual([false, false, true]); expect(r[0].real).toBe(6); expect([1e9 * 768 * 4, (1e9 * 768) / 8]).toEqual([3.072e12, 96e9]); });

  it("each question is for one of the two, and never always for the same one", () => {
    const [{ moments }] = shows("edge-ai", "pocket"), day = (call: (k: number) => boolean) => { const r = moments.map((m, k) => pocket(m, call(k))); return [r.filter((x) => x.right).length, sum(r.map((x) => x.cost)), r.filter((x) => x.told).length]; }; expect([day(() => false), day(() => true), day((k) => !!moments[k].hard)]).toEqual([[4, 0, 0], [5, 44, 1], [6, 2, 0]]);
    expect([(3 * 4) / 8, (70 * 4) / 8, Math.round(50 / 1.5), Math.round(50 / 16), (108 / 3.6) * 0.1]).toEqual([1.5, 35, 33, 3, 3]);
  });

  it("the quests can be finished in one order", () => { for (const [id, order] of Object.entries({ "llm-resilience": [1, 2, 0, 3], "agent-authz": [1, 2, 3, 0], "model-migrations": [2, 3, 0, 1], "data-flywheel": [2, 3, 0, 1], "edge-ai": [2, 3, 1, 0] })) { const [{ actions, end }] = shows(id, "quest"), done: number[] = []; for (const x of order) { expect(actions[x].needs.every((y) => done.includes(y))).toBe(true); done.push(x); } expect(done.at(-1)).toBe(end); } });
});

describe("lessons about puzzles that need a method", () => {
  const range = (n: number) => Array.from({ length: n }, (_, k) => k), sum = (v: number[]) => v.reduce((a, b) => a + b, 0), top = (v: number[]) => Math.max(...v);

  it("the group finds the shortest way out, and the lone walker the first one", () => {
    const [{ rows }] = shows("graph-traversal", "maze"), w = rows[0].length, cells = rows.join(""), all = maze(rows, "group"), one = maze(rows, "alone");
    for (const r of [all, one]) { expect(cells[r.path[0]] + cells[r.path.at(-1)!]).toBe("SE"); r.path.slice(1).forEach((c, k) => { expect(cells[c]).not.toBe("#"); expect([1, w]).toContain(Math.abs(c - r.path[k])); }); expect(new Set(r.path).size).toBe(r.path.length); }
    expect([all.path.length - 1, all.at.length - 1]).toEqual([8, 8]); expect([one.path.length - 1, one.at.length - 1]).toEqual([24, 30]); one.at.slice(1).forEach(([c], k) => expect([1, w]).toContain(Math.abs(c - one.at[k][0])));
  });

  it("everything can be put on, until the strange rule makes a circle", () => {
    const [{ things, twist }] = shows("topological-sort", "dress"), run = (needs: number[][]) => { const done: number[] = []; for (;;) { const next = waiting(needs, done).findIndex((x, k) => !x && !done.includes(k)); if (next < 0) return done; done.push(next); } }, needs = things.map((x) => x.needs); expect(run(needs)).toHaveLength(things.length);
    const odd = run(needs.map((x, k) => (k === twist.at ? [...x, twist.needs] : x))); expect(range(things.length).filter((x) => !odd.includes(x)).map((x) => things[x].label.en)).toEqual(["Jacket", "Tie", "Shirt"]);
  });

  it("small under big keeps everybody close, and asking once makes it closer", () => {
    const [{ people, joins }] = shows("union-find", "captains"), deep = (small: boolean, asked: number[] = []) => { const b = captains(people.length, joins, small, asked); return people.map((_, x) => chain(b, x).length - 1); }; expect([top(deep(false)), top(deep(true))]).toEqual([6, 2]); expect(deep(false, [0])[0]).toBe(1); expect(top(deep(true, [4]))).toBe(1);
    for (const small of [false, true]) expect(new Set(people.map((_, x) => chain(captains(people.length, joins, small), x).at(-1))).size).toBe(1); expect(Math.floor(Math.log2(1e6))).toBe(19); expect((1e6 * 1e6) / 2).toBe(5e11);
  });

  it("the cheapest trip isn't the one with the cheapest first ticket, or with fewest stops", () => {
    const [{ places, roads, from, to }] = shows("shortest-paths", "journey"), r = cheapest(places.length, roads, from), at = (id: string) => places.findIndex((x) => x.label.en === id); expect(r.path(to).map((x) => places[x].label.en)).toEqual(["Home", "Market", "Port", "Beach"]); expect(r.cost[to]).toBe(7);
    expect(["Lake", "Market", "Hill", "Port", "Beach"].map((x) => r.cost[at(x)])).toEqual([1, 3, 5, 5, 7]); const line = shows("shortest-paths", "frames")[0].frames.at(-1)!.values!.map((x) => (x as { en: string }).en); expect(line).toEqual(["Lake $1", "Market $3", "Hill $5", "Port $5", "Beach $7"]);
    const every = (way: number[], paid: number): number[] => (way.at(-1) === to ? [paid] : roads.flatMap((x) => { const next = x.a === way.at(-1) ? x.b : x.b === way.at(-1) ? x.a : -1; return next < 0 || way.includes(next) ? [] : every([...way, next], paid + x.cost); })); expect(Math.min(...every([from], 0))).toBe(7);
  });

  it("the staircase: five ways by hand, and a notebook saves millions of questions", () => {
    const [{ steps }] = shows("dynamic-programming", "stairs"); expect(climbs(steps)).toHaveLength(5); expect(climbs(10)).toHaveLength(89); expect([10, 30].map(questions)).toEqual([177, 2_692_537]); expect(Math.floor(2_692_537 / 86_400)).toBe(31); const ways = [1, 1]; while (ways.length < 51) ways.push(ways.at(-1)! + ways.at(-2)!); expect(ways.slice(0, 6)).toEqual([1, 1, 2, 3, 5, 8]); expect(ways[50]).toBeGreaterThan(20_000e6);
    const fill = (up: boolean, items: [number, number][]) => { const row = [0, 0, 0, 0, 0]; for (const [kg, worth] of items) for (const w of up ? range(5) : range(5).reverse()) if (w >= kg) row[w] = Math.max(row[w], row[w - kg] + worth); return row; }; expect(fill(false, [[1, 15], [3, 20], [4, 30]])).toEqual([0, 15, 15, 20, 35]); expect(fill(true, [[2, 10]])).toEqual([0, 0, 10, 10, 20]); expect(fill(false, [[2, 10]])).toEqual([0, 0, 10, 10, 10]);
  });

  it("the biggest coin first is right until one coin is missing", () => {
    const [{ sets, amount }] = shows("greedy", "coins"), [a, b] = sets.map((x) => change(x.coins, amount)); expect([a.big.length, a.best.length]).toEqual([3, 3]); expect([b.big.length, b.best.length]).toEqual([7, 4]); for (const x of [a, b]) { expect(sum(x.big)).toBe(amount); expect(sum(x.best)).toBe(amount); } expect(change([4, 3, 1], 6)).toEqual({ big: [4, 1, 1], best: [3, 3] });
    const day = [[8, 16], [9, 11], [11, 13], [10.5, 11.5], [14, 16]], fits = (by: (m: number[]) => number) => [...day].sort((x, y) => by(x) - by(y)).reduce<number[][]>((v, m) => (v.every((x) => m[0] >= x[1] || m[1] <= x[0]) ? [...v, m] : v), []).length; expect([fits((m) => m[0]), fits((m) => m[1] - m[0]), fits((m) => m[1])]).toEqual([1, 2, 3]);
  });

  it("the cats: two ways for four, and checking early saves almost everything", () => {
    const [{ size }] = shows("backtracking", "cats"), r = seatings(size); expect(r.ways.map((x) => x.map((k) => (k % size) + 1))).toEqual([[2, 4, 1, 3], [3, 1, 4, 2]]); for (const x of r.ways) expect(quarrels(size, x)).toEqual([]); expect(quarrels(size, [0, 5, 3])).toEqual([[0, 5], [0, 3]]);
    const eight = seatings(8); expect([eight.ways.length, eight.looked]).toEqual([92, 2057]); expect(8 ** 8).toBe(16_777_216); expect(range(10).reduce((a, k) => a * (k + 1), 1)).toBe(3_628_800); expect([2 ** 3, 2 ** 10, 2 ** 20]).toEqual([8, 1024, 1_048_576]);
  });

  it("each letter opens one drawer, or reads the whole list again", () => { const [{ names }] = shows("tries", "contacts"); expect(starts(names, "")).toEqual({ found: names, next: [...new Set(names.map((x) => x[0]))].sort() }); expect(starts(names, "Car").found).toEqual(["Carla", "Carlos", "Carmen"]); expect(starts(names, "Carm")).toEqual({ found: ["Carmen"], next: ["e"] }); });

  it("only with the order and the list is every look a single one", () => { const asks = [0, 1, 2, 3, 0, 4, 1, 2, 0], [{ room }] = shows("design-data-structures", "shelfful"), [a, b, c] = (["pile", "list", "both"] as const).map((x) => shelfOf(asks, room, x)); expect([sum(a.looks), sum(b.looks), sum(c.looks)]).toEqual([26, 21, 9]); expect(a.books).toEqual(c.books); expect(shelfOf([0, 1, 2, 3, 0, 4], room, "both")).toMatchObject({ books: [4, 0, 3, 2], out: 1 }); });

  it("the quests can be finished in one order", () => { for (const id of ["graph-traversal", "topological-sort", "shortest-paths"]) { const [{ actions, end }] = shows(id, "quest"), done: number[] = []; for (const x of [1, 2, 0]) { expect(actions[x].needs.every((y) => done.includes(y))).toBe(true); done.push(x); } expect(done.at(-1)).toBe(end); } });
});

describe("lessons about the pieces a system is made of", () => {
  const range = (n: number) => Array.from({ length: n }, (_, k) => k), sum = (v: number[]) => v.reduce((a, b) => a + b, 0), top = (v: number[]) => Math.max(...v);

  it("the shops save the printer work, and the depot almost all of it", () => {
    const [{ cities, days }] = shows("cdn", "stock"), orders = [0, 1, 0, 2, 0, 1, 3, 2, 0, 1], far = (how: "printer" | "shops" | "depot") => stock(orders, how).filter((x) => x === 2).length; expect([far("printer"), far("shops"), far("depot")]).toEqual([10, cities.length, 1]); expect(stock([0, 1, 1], "depot")).toEqual([2, 1, 0]); expect(days[0]).toBe(0);
    expect((1000 * 0.05) * 20).toBe(1000); expect((1 - 0.95) / (1 - 0.99)).toBeCloseTo(5); expect((1 - 0.4) / (1 - 0.95)).toBeCloseTo(12);
  });

  it("in parts, a cut only loses the part that was on its way", () => {
    const [{ size, part }] = shows("object-storage", "upload"), cut = [...range(7).map(() => true), false], rest = (n: number) => range(n).map(() => true); expect(upload(cut, size, size)).toEqual({ done: 0, sent: 7 }); expect(upload(cut, size, part)).toEqual({ done: 6, sent: 7 }); expect(upload([...cut, ...rest(6)], size, part)).toEqual({ done: size, sent: size + 1 }); expect(upload([...cut, ...rest(12)], size, size).sent).toBe(size + 7);
    expect([0.023, 0.0125, 0.004].map((x) => Math.round(x * 100_000))).toEqual([2300, 1250, 400]);
  });

  it("the tray saves trips, and leaves more places to look", () => {
    const [{ papers, tray: room }] = shows("storage-engines", "filing"), place = filing(papers, 0, false), packs = filing(papers, room, false), one = filing(papers, room, true); expect([place.trips, place.places]).toEqual([12, 1]); expect([packs.trips, packs.places]).toEqual([3, 3]); expect([one.trips, one.places, one.again]).toEqual([4, 1, 12]); expect(one.packs).toEqual(place.packs);
    expect([50 * 2 / 500, 50 * 20 / 500]).toEqual([0.2, 2]);
  });

  it("the lamps never say no to a guest, and sometimes say maybe to a stranger", () => {
    const [{ people, guests: n }] = shows("probabilistic-structures", "lamps"), lit = lamps(people.slice(0, n).map((x) => x.at)), says = people.map((x) => mayBe(lit, x.at)); expect(says.slice(0, n).every(Boolean)).toBe(true); expect(says.slice(n)).toEqual([true, false, false]);
    for (const [bits, wrong] of [[5, 0.09], [10, 0.01], [15, 0.001]]) { const h = Math.round(bits * Math.LN2); const real = (1 - Math.exp(-h / bits)) ** h; expect(real / wrong).toBeGreaterThan(0.7); expect(real / wrong).toBeLessThan(1.1); } expect([2 ** 3, 2 ** 10, 2 ** 20]).toEqual([8, 1024, 1048576]);
  });

  it("a watch that runs fast turns the chat round, and the numbers don't care", () => {
    const [{ messages, fast }] = shows("clocks-ordering", "watches"), wrong = watches(messages, [fast, 0]), fine = watches(messages, [0, 0]), order = range(messages.length); expect(fine.byTime).toEqual(order); expect(wrong.byTime).not.toEqual(order); expect(wrong.byCount).toEqual(order); expect(wrong.count).toEqual([1, 2, 3, 4]);
    expect([30, 3600, 86_400].map((x) => +(x * 200e-6).toFixed(3))).toEqual([0.006, 0.72, 17.28]);
  });

  it("with ten times more people, the rumour takes hardly any longer", () => { const [{ sizes, tells }] = shows("gossip-membership", "rumor"), [a, b] = sizes.map((n) => top(rumor(n, tells))); expect([a, b]).toEqual([5, 7]); expect(rumor(sizes[1], tells)).not.toContain(-1); });

  it("only a notebook that looks at the number is safe from a long nap", () => { const [{ lent, naps }] = shows("distributed-locks", "pen"); expect(naps.flatMap((n) => [pen(lent, n, false).lost, pen(lent, n, true).lost])).toEqual([false, false, true, false]); expect(pen(lent, naps[1], true).refused).toBe(true); });

  it("counting by when it happened, and waiting enough, gives the real number", () => {
    const [{ real, late, waits }] = shows("stream-processing", "tunnel"), at = (w: number) => tunnel(real, late, "happened", w); expect(tunnel(real, late, "arrived", 0).counted).toEqual([4, 2, 2, 2, 11, 4]); expect(waits.map((w) => at(w).missed)).toEqual([7, 5, 0]); expect(at(waits[2]).counted).toEqual(real);
  });

  it("the bell goes down once for each parcel", () => {
    const [{ parcels, every, minutes }] = shows("realtime-delivery", "mailbox"); expect([...every, 0].map((e) => { const r = mailbox(parcels, e, minutes); return [r.trips.length, r.empty, r.longest]; })).toEqual([[3, 1, 18], [12, 9, 3], [3, 0, 0]]); expect(100_000 / 60).toBeCloseTo(1667, 0);
  });

  it("the closest pizzeria can be on the other side of the line", () => {
    const [{ places, spots, cell }] = shows("geospatial-indexing", "nearby"), [park, station] = spots.map((x) => [-1, 0, 1].map((r) => around(x.at, places, cell, r))); expect(park[1].nearest).toBe(park[0].nearest); expect(station[1].nearest).not.toBe(station[0].nearest); for (const x of [park, station]) { expect(x[2].nearest).toBe(x[0].nearest); expect(x[2].looked.length).toBeLessThan(places.length / 2); }
    expect((2 * Math.ceil(1000 / 50) + 1) ** 2).toBe(1681); expect(1 + 3 * 2 * 3).toBe(19); expect(((30 / 3) ** 2) * 300).toBe(30_000);
  });

  it("a door that only looks at the card lets in whoever left this morning", () => { const [{ people, doors }] = shows("authn-authz", "badges"), gets = (c: number) => sum(people.map((p) => doors.filter((_, d) => lets(p, d, c) && !lets(p, d, 2)).length)); expect([gets(0), gets(1), gets(2)]).toEqual([8, 1, 0]); });

  it("25 keys can be tried by hand, and 256 bits can't", () => { const [{ text, most }] = shows("encryption-secrets", "cipher"); for (const l of ["en", "es"] as const) for (const k of [1, 3, most]) { expect(cipher(cipher(text[l], k), -k)).toBe(text[l]); expect(cipher(text[l], k)).not.toBe(text[l]); } expect(2 ** 56 / 1e12 / 3600).toBeCloseTo(20, 0); expect(2 ** 256 / 1e12 / 3.15e7).toBeGreaterThan(1e50); expect(1000 * 100_000 / 31_500_000).toBeCloseTo(3.2, 1); });

  it("a few first, and far fewer people have a bad dinner", () => {
    const [{ people, steps, usual, recipes }] = shows("deployment-strategies", "rollout"), at = (pct: number, r: number) => complaints((people * pct) / 100, recipes[r].complain); expect(at(100, 0)).toBe(200); expect(at(steps[0], 0)).toBe(10); expect(steps.map((x) => at(x, 1))).toEqual(steps.map((x) => complaints((people * x) / 100, usual)));
    expect([0.05, 1].map((x) => Math.round((100_000 / 60) * x * 0.2 * 30))).toEqual([500, 10_000]);
  });

  it("the quests can be finished in one order", () => { for (const [id, order] of [["cdn", [1, 2, 0]], ["distributed-locks", [2, 1, 0, 3]], ["authn-authz", [1, 0, 2]], ["encryption-secrets", [1, 0, 2]], ["deployment-strategies", [1, 2, 3, 0]]] as const) { const [{ actions, end }] = shows(id, "quest"), done: number[] = []; for (const k of order) { expect(actions[k].needs.every((x) => done.includes(x))).toBe(true); done.push(k); } expect(done).toHaveLength(actions.length); expect(done.at(-1)).toBe(end); } });
});

describe("lessons about services that keep working", () => {
  const range = (n: number) => Array.from({ length: n }, (_, k) => k), sum = (v: number[]) => v.reduce((a, b) => a + b, 0);

  it("keeping what was asked for last does well without choosing anything", () => {
    const [{ items, orders, room, near, far }] = shows("caching", "tray"), hits = (mine: number[] | null) => tray(orders, room, mine).hits.filter(Boolean).length;
    const picks = range(2 ** items.length).map((b) => range(items.length).filter((k) => b & (1 << k))).filter((v) => v.length === room).map(hits); expect(Math.max(...picks)).toBe(10); expect(Math.min(...picks)).toBeLessThan(hits(null)); expect(hits(null)).toBe(5); expect(tray(orders, room, null).end).toHaveLength(room);
    expect(5 * near + 7 * far).toBe(445); for (const [hit, avg] of [[0.9, 5.9], [0.99, 1.49]]) expect(hit * 1 + (1 - hit) * 50).toBeCloseTo(avg, 1);
  });

  it("a ticket is for one, and a page is for everybody", () => {
    const [{ orders, people }] = shows("queues-streams", "rail"), taps = range(30).map((k) => k % people.length), a = rail(orders.length, people.length, taps, "rail"), b = rail(orders.length, people.length, taps, "book");
    expect(a.flat().sort()).toEqual(range(orders.length)); expect(b).toEqual(people.map(() => range(orders.length)));
  });

  it("only the same number every time pays once", () => { const [{ lost }] = shows("idempotency", "presses"); expect([arrived(lost + 1, "none"), arrived(lost + 1, "new"), arrived(lost + 1, "same"), arrived(0, "same")]).toEqual([3, 3, 1, 0]); });

  it("at random, the wave comes apart", () => {
    const [{ people, can, minutes }] = shows("retries-backoff", "redial"), [now, double, random] = (["now", "double", "random"] as const).map((h) => redial(people, can, minutes, h)); expect(sum(random.served)).toBe(people); expect(sum(double.served)).toBeLessThan(people / 4); expect(sum(random.calls)).toBeLessThan(sum(double.calls)); expect(sum(double.calls)).toBeLessThan(sum(now.calls));
    expect(sum(now.served.slice(0, 7))).toBeLessThan(sum(random.served.slice(0, 7)) / 2); expect(4 ** 3).toBe(64);
  });

  it("the card lets you spend it at once, and then at the pace it fills up", () => {
    const [{ room, per, games }] = shows("rate-limiting", "refill"), big = games[1].costs; expect(refill(room, per, [big, big])).toEqual({ left: room - big, played: [true, false] }); expect(refill(room, per, [big, 0, big]).left).toBe(0); expect(refill(room, per, range(20).map(() => 0)).left).toBe(room);
    expect(2000 + 1000 - (2000 + 300)).toBe(700); expect(300 * 50_000).toBe(7.5 * 2_000_000);
  });

  it("with everyone inside, the kitchen ends up cooking for people who left", () => {
    const [d] = shows("backpressure-load-shedding", "door"), all = door(d, "all"), limit = door(d, "limit"); expect(all.map((x) => x.eaten)).toEqual([10, 10, 10, 10, 10, 0, 0, 0]); expect(sum(limit.map((x) => x.eaten))).toBe(d.can * d.turns); expect(sum(limit.map((x) => x.wasted))).toBe(0); expect(Math.max(...limit.map((x) => x.line))).toBe(d.room); expect(d.patience * d.each).toBe(60);
  });

  it("in turns, the three big carts meet in the same line", () => {
    const [{ carts, lanes, best }] = shows("load-balancing", "lanes"), top = (p: number[]) => Math.max(...minutesIn(carts, p, lanes)); expect(top(carts.map((_, k) => k % lanes))).toBe(24); expect(top(shortest(carts, lanes))).toBe(13); expect(Math.min(...range(lanes ** carts.length).map((g) => top(carts.map((_, k) => Math.floor(g / lanes ** k) % lanes))))).toBe(best); expect(60_000 / 300).toBe(200);
  });

  it("three launches fit in the month, and the four don't", () => {
    const [{ minutes, quiet, weeks }] = shows("slos", "allowance"), spent = (v: boolean[]) => sum(v.map((x, k) => (x ? weeks[k].costs : quiet))), n = weeks.length; const fits = range(2 ** n).map((b) => range(n).map((k) => Boolean(b & (1 << k)))).filter((v) => spent(v) <= minutes).map((v) => v.filter(Boolean).length); expect(Math.max(...fits)).toBe(3);
    expect(0.001 * 30 * 24 * 60).toBeCloseTo(43.2); expect(14.4 / (30 * 24)).toBeCloseTo(0.02); expect((6 * 6) / (30 * 24)).toBeCloseTo(0.05); expect(23 * 25 * 0.3).toBeCloseTo(172.5); expect(23 * 900 * 0.3).toBeGreaterThan(5000);
  });

  it("the work you lose is what came in after the last copy", () => { const [{ ways, hours }] = shows("disaster-recovery", "rewind"); expect(ways.map((w) => hours.map((h) => rewind(w.every, h)))).toEqual([hours, [0, 0, 0], [0, 0, 0]]); });

  it("each way of cooking wins on some day", () => {
    const [{ cells }] = shows("microservices", "cross"), size = cells.map((r) => r.map((c) => c.rows[0].size)); expect(size[0].map((x, k) => x < size[1][k])).toEqual([false, false, true]); expect(500_000 / 100).toBe(5000); expect(0.999 ** 5).toBeCloseTo(0.995, 3); expect((1 - 0.999 ** 5) * 30 * 24).toBeCloseTo(3.6, 1);
  });

  it("the path of a delivery adds up to what the clock says", () => {
    const [{ hours, parts, says }] = shows("observability", "panels"); expect(sum(parts.map((x) => x.was))).toBe(40); expect(sum(parts.map((x) => x.now))).toBe(hours.at(-1)!.min); expect(says[0].en).toContain(String(hours.at(-1)!.min)); const [{ spans }] = shows("observability", "trace"); expect(sum(spans.map((x) => x.takes ?? 0))).toBeCloseTo(9); expect((90 * 20 + 10 * 120) / 100).toBe(30);
  });

  it("with a limit each, the neighbour's pool doesn't leave anyone dry", () => {
    const [{ flats, room, big }] = shows("multi-tenancy", "tank"), day = flats.map((f) => f.wants), pool = day.map((w, k) => (k === big.flat ? big.wants : w)); for (const how of ["shared", "limit", "own"] as const) expect(water(day, room, how)).toEqual(day);
    expect(water(pool, room, "shared").filter((x, k) => x < pool[k])).toHaveLength(4); expect(water(pool, room, "limit")).toEqual([20, 25, 15, 40]); expect(water(pool, room, "own").slice(0, 3)).toEqual(day.slice(0, 3)); expect(sum(water(pool, room, "shared"))).toBe(room);
  });

  it("what outlasts the line never arrives if you stay on it", () => {
    const [{ cut, every, orders }] = shows("api-design", "hold"); expect(orders.map((o) => hold(o.takes, cut, every, "stay").knows)).toEqual([2, null, null]); expect(orders.map((o) => hold(o.takes, cut, every, "ask").asks)).toEqual([1, 9, 60]); expect(orders.map((o) => hold(o.takes, cut, every, "call").knows)).toEqual(orders.map((o) => o.takes));
  });

  it("the busiest station isn't the guilty one", () => { const [{ stations, guilty }] = shows("linux-troubleshooting", "checkup"), top = (k: "busy" | "line") => stations.findIndex((x) => x[k] === Math.max(...stations.map((y) => y[k]))); expect(top("line")).toBe(guilty); expect(top("busy")).not.toBe(guilty); });

  it("the sign only sends people to open stalls with the right name", () => { const [{ stalls, people }] = shows("kubernetes-troubleshooting", "kiosk"); expect(guests(stalls, people)).toEqual([12, 0, 0]); expect(guests(stalls.map((x) => ({ ...x, flag: true, open: true })), people)).toEqual([4, 4, 4]); expect(guests(stalls.map((x) => ({ ...x, flag: false })), people)).toEqual([0, 0, 0]); });

  it("the quests can be finished in one order", () => { for (const [id, order] of [["multi-tenancy", [1, 2, 0, 3]], ["kubernetes-troubleshooting", [1, 2, 0]]] as const) { const [{ actions, end }] = shows(id, "quest"), done: number[] = []; for (const k of order) { expect(actions[k].needs.every((x) => done.includes(x))).toBe(true); done.push(k); } expect(done.at(-1)).toBe(end); } });
});

describe("lessons about data that live in several places", () => {
  const range = (n: number) => Array.from({ length: n }, (_, k) => k), sum = (v: number[]) => v.reduce((a, b) => a + b, 0);

  it("without a phone, you either turn people away or sell a seat twice", () => {
    const [{ people, cut }] = shows("cap-pacelc", "offices"), call = offices(people, cut, "call"), own = offices(people, cut, "own");
    expect(call.filter((x) => x === "no")).toHaveLength(3); expect(call).not.toContain("twice"); expect(own.filter((x) => x === "twice")).toHaveLength(1); expect(own).not.toContain("no");
    expect(own[6]).toBe("taken"); // the phone is back, and so is what the other office sold
    expect(offices(people, [9, 9], "own")).not.toContain("twice");
  });

  it("a message comes and goes only if you ask any copy", () => {
    const [{ lags, times }] = shows("consistency-models", "mirrors"), back = (how: "any" | "same" | "mine" | "all") => looks(lags, times, how).map((x) => x.seen).some((x, k, a) => k > 0 && a[k - 1] && !x);
    expect(back("any")).toBe(true); expect([back("same"), back("mine"), back("all")]).toEqual([false, false, false]); expect(looks(lags, times, "same")[0].seen).toBe(false); expect(looks(lags, times, "mine").every((x) => x.seen)).toBe(true);
    for (let n = 2; n <= 5; n++) for (let w = 1; w <= n; w++) for (let r = 1; r <= n; r++) expect(range(2 ** n).filter((b) => range(n).filter((k) => b & (1 << k)).length === r).every((b) => b & (2 ** w - 1))).toBe(w + r > n); // whichever ones you read, one of them was written
  });

  it("waiting for one copy is enough to lose nothing", () => {
    const [{ behind, each, most }] = shows("replication", "heirs"); for (let n = 3; n <= most; n++) expect([0, 1, 2].map((w) => heirs(n, behind, w).lost)).toEqual([2, 0, 0]); expect(each[1]).toBeLessThan(each[2] / 2);
  });

  it("each way of sharing out orders is good for one question and bad for another", () => {
    const [{ orders, days }] = shows("sharding", "drawers"), n = days.length, count = (how: "day" | "who" | "mix") => range(n).map((d) => drawers(orders, how, n).filter((x) => x === d).length), today = (how: "day" | "who" | "mix") => new Set(drawers(orders, how, n).filter((_, k) => orders[k].day === n - 1)).size;
    expect(count("day")).toEqual([4, 4, 4, 4]); expect(count("who")).toEqual([7, 3, 3, 3]); expect(count("mix")).toEqual([4, 4, 4, 4]); expect([today("day"), today("who"), today("mix")]).toEqual([1, 4, 3]);
    expect(range(110).filter((k) => k % 10 !== k % 11).length / 110).toBeCloseTo(10 / 11); // from 10 to 11 machines, 91% moves
  });

  it("a new waiter changes 9 guests by counting, and 3 around the table", () => {
    const [{ guests, waiters, extra }] = shows("consistent-hashing", "round"), moved = (how: "count" | "round") => { const a = served(guests, waiters, how), b = served(guests, [...waiters, extra], how); return a.filter((x, k) => x !== b[k]).length; };
    expect(moved("count")).toBe(9); expect(moved("round")).toBe(3); expect(new Set(served(guests, waiters, "round")).size).toBe(waiters.length);
  });

  it("two majorities always share somebody, and a fourth member adds nothing", () => {
    for (let n = 3; n <= 9; n++) expect(2 * majority(n)).toBeGreaterThan(n); expect([3, 4, 5].map((n) => n - majority(n))).toEqual([1, 1, 2]);
  });

  it("two tabs pay for themselves, and the third one doesn't", () => {
    const [{ pages, rows, asks }] = shows("indexes", "tabs"), times = asks.map((a) => a.times), cost = (on: number[]) => { const c = tabs(pages, rows, times, on); return c.read + c.written; }, sets = range(2 ** asks.length).map((b) => range(asks.length).filter((k) => b & (1 << k)));
    expect(sets.sort((a, b) => cost(a) - cost(b))[0]).toEqual([0, 1]);
  });

  it("the statement says what its questions say", () => {
    const [{ moves, asks }] = shows("event-driven", "statement"), n = moves.map((m) => m.n); expect(asks[0].says.en).toContain(`$${balance(n)}`); expect(asks[1].says.en).toContain(`$${balance(n, asks[1].upto)}`); const [a, b] = asks[2].marks!; expect(moves[a].text.en).toBe(moves[b].text.en); expect(n[a]).toBe(n[b]);
  });

  it("the quickest way with 3 numbers is the slowest with 400", () => {
    const [{ each, whole, says, real }] = shows("query-plans", "errand"), a = errand(says, each, whole), b = errand(real, each, whole); expect(a.one).toBeLessThan(a.all); expect(b.one).toBeGreaterThan(b.all); expect(Math.round(0.29 * 8034)).toBeGreaterThan(2000);
  });

  it("only one screen leaks, and only while each screen filters", () => {
    const [{ rows, screens }] = shows("postgres-rls", "doors"), leaks = (guard: "screen" | "table") => screens.map((x) => shown(rows, 0, !!x.forgot, guard).filter((k) => rows[k].who !== 0).length); expect(leaks("screen")).toEqual([0, 0, 2]); expect(leaks("table")).toEqual([0, 0, 0]);
  });

  it("giving up after 2 seconds stops 7 people instead of 29", () => {
    const [d] = shows("schema-migrations", "doorway"), wait = doorway(d, "wait"), again = doorway(d, "try"); expect(wait.filter((x) => x > 0)).toHaveLength(29); expect(again.filter((x) => x > 0)).toHaveLength(7); expect(Math.max(...again)).toBe(d.limit); expect(sum(wait)).toBeGreaterThan(20 * sum(again));
    const [{ actions, end }] = shows("schema-migrations", "quest"), done: number[] = []; for (const k of [1, 2, 3, 0]) { expect(actions[k].needs.every((x) => done.includes(x))).toBe(true); done.push(k); } expect(done.at(-1)).toBe(end);
  });
});

describe("lessons about looking after a model", () => {
  const range = (n: number) => Array.from({ length: n }, (_, k) => k);

  it("alone it ends the year at 46, and taught twice it stays near the top", () => {
    const [{ top, falls }] = shows("ml-lifecycle", "upkeep"), year = (teach: number[]) => range(12).map((m) => upkeep(top, falls, Math.max(0, ...teach.filter((x) => x <= m)), m)), mean = (v: number[]) => v.reduce((a, b) => a + b) / v.length;
    expect(year([])[11]).toBe(46); expect(mean(year([]))).toBeLessThan(75); expect(mean(year([5, 9]))).toBeGreaterThan(84.5); expect(Math.max(...falls)).toBe(falls[4]); // the school, in May
  });

  it("the board at each minute is the last thing written, never the next", () => {
    const [{ writes, asks }] = shows("feature-store", "asof"), at = writes.map((w) => w.at); expect(asks.map((a) => writes[asOf(at, a)].text)).toEqual(["1–0", "1–1", "1–2"]); expect(asOf(at, -1)).toBe(-1);
  });

  it("the guilty clue has the same average, and almost every row is different", () => {
    const [{ clues }] = shows("training-serving-skew", "twins"), r = clues.map((c) => twins(c.study, c.live)); expect(r.map((x) => x.differ)).toEqual([0, 0, 4]); for (const x of r) expect(x.means[0]).toBeCloseTo(x.means[1]); expect(r[2].means[0]).toBe(5);
  });

  it("the public changes a bit each week, until it's another one", () => {
    const [{ before, weeks }] = shows("drift", "shift"); expect(weeks.map((w) => psi(before, w).toFixed(2))).toEqual(["0.00", "0.01", "0.13", "0.31"]); expect(psi(before, before)).toBe(0);
  });

  it("each question about the box needs a different thing on the label", () => {
    const [{ labels, room, asks }] = shows("model-registry", "labels"); expect(new Set(asks.map((a) => a.needs)).size).toBe(room); expect(labels.length).toBeGreaterThan(room);
    const [{ actions, end }] = shows("model-registry", "quest"), done: number[] = []; for (const k of [1, 0, 3, 2]) { expect(actions[k].needs.every((x) => done.includes(x))).toBe(true); done.push(k); } expect(done.at(-1)).toBe(end);
  });

  it("whichever cake is the best of your four, the other flour makes it worse", () => {
    const [{ marks, other }] = shows("experiment-tracking", "bake"); marks.forEach((r, i) => r.forEach((v, j) => expect(v - other[i][j]).toBeGreaterThanOrEqual(10)));
    const swing = (p: number, n: number) => Math.round(196 * Math.sqrt((p * (1 - p)) / n)); expect([swing(0.8, 100), swing(0.5, 100), swing(0.5, 400), swing(0.5, 10_000)]).toEqual([8, 10, 5, 1]);
  });

  it("there's only one best set of three dials: the service, the data and the business", () => {
    const [{ dials, cases, end, room }] = shows("ml-monitoring", "dials"), sets = range(2 ** dials.length).map((b) => range(dials.length).filter((k) => b & (1 << k))).filter((d) => d.length === room);
    const blind = sets.map((d) => cases.reduce((a, c) => a + noticed(c.days, d, end), 0)), best = Math.min(...blind); expect(sets.filter((_, k) => blind[k] === best)).toEqual([[0, 1, 4]]);
  });

  it("each way of preparing things wins with one product", () => {
    const [{ items }] = shows("batch-vs-realtime", "counter"); expect(items.map((x) => x.ways.findIndex((w) => w.happy === Math.max(...x.ways.map((v) => v.happy))))).toEqual([0, 1, 2]);
  });

  it("without a place for new things the fifth topic never comes out, and with it everyone sees all five", () => {
    const [{ topics, rounds }] = shows("recsys", "feed");
    for (let game = 0; game < 4 ** rounds; game += 7) for (const fresh of [false, true]) {
      let cards = [0, 1, 2, 3]; const likes: number[] = [], seen = new Set(cards);
      for (let k = 0; k < rounds; k++) { likes.push(cards[Math.floor(game / 4 ** k) % 4]); cards = nextFeed(cards, likes, topics.length, fresh, k); cards.forEach((c) => seen.add(c)); }
      expect(seen.size).toBe(fresh ? 5 : 4); if (!fresh) expect(new Set(cards).size).toBeLessThanOrEqual(4);
    }
    expect((10_000_000 * 0.1) / 1000).toBe(1000);
  });

  it("only a filter before the houses keeps all of them clean", () => {
    const [{ nodes, mud, filters }] = shows("data-platform", "pipes"), dirty = (at: number) => muddy(nodes, mud, at).map(Number).join(""); expect(dirty(-1)).toBe("011111"); expect(filters.map((x) => dirty(x.at))).toEqual(["011011", "010000", "000000"]);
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
  /** What a lesson's code takes for granted. */
  const BEFORE: Record<string, string> = {
    "tool-design": 'SERVICES = ["payments", "users"]\nfind = lambda service, words: [f"{service} {k}" for k in range(int(words))]\n',
    "orchestrator-workers": `sent = []
def boss(what, x):
    return [f"{x} {k}" for k in range(50)] if what.startswith("Split") else " + ".join(x)
def at_once(do, orders):
    sent.extend(orders)
    return [do(x) for x in orders]
worker = str.upper
`,
    "speculative-decoding": 'say = "the big cat sat on the mat".split()\nboss = lambda text: say[len(text)]\nhelper = lambda text: ["the", "big", "dog", "sat"][len(text):]\n',
    "model-routing": 'TOPICS, RULES = {"refund"}, {"r1"}\nlarge = lambda q: "large"\nsmall = lambda q: {"topic": "refund", "rule": q}\n',
    "semantic-caching": 'exact, asked = {}, []\nask_model = lambda q: asked.append(q) or f"new: {q}"\nalike = lambda who, q: (0.95 if q == "alike" else 0.5, "old")\n',
    "llm-gateway": 'Down = type("Down", (Exception,), {})\nused, cap, size, down = {"a": 0}, {"a": 10}, len, {"main"}\ndef send(model, text):\n    if model in down: raise Down()\n    return f"{model}: {text}"\n',
    "evaluator-optimizer": `notes_seen = []
def writer(task, notes):
    notes_seen.append(notes)
    return task[len(notes_seen) - 1]
editor = {"a": (0, "too long"), "b": (2, "the day"), "c": (1, "hm"), "d": (3, "")}.get
`,
    planning: `plans = []
def plan(goal, done=(), why=""):
    plans.append((tuple(done), why))
    return ["fish", "serve"] if goal == "never" else (["shop", "rice", "fish", "serve"] if not why else ["chicken", "serve"])
do = lambda step: (step != "fish", "it's bad" if step == "fish" else "")
`,
    "agent-memory": 'day = [0]\ndef today():\n    day[0] += 1\n    return day[0]\nuseful = lambda note, question: 5 * (question in note[0]) + note[1] / 100\n',
    "multi-agent": 'split = lambda task: [task + str(k) for k in range(9)]\nat_once = lambda do, xs: [do(x) for x in xs]\nlook = str.upper\nwrite = lambda task, notes: (task, notes)\n',
    a2a: `from types import SimpleNamespace as Task
class Agent:
    def __init__(self, *states): self.states, self.log = list(states), []
    def turn(self): return Task(id=81, state=self.states.pop(0), asks="which?", result=1240)
    def send(self, text, id=None):
        self.log.append((text, id))
        if id is None: return self.turn()
    def wait(self, id): return self.turn()
answer = lambda asks: "north"
check = lambda result: f"checked {result}"
`,
    "agent-postmortems": `from types import SimpleNamespace as Copy
runs = [0]
copy_of_that_day = lambda: Copy(customers=list(range(9000)), tests=[1, 2])
def agent(order, db):
    runs[0] += 1
    db.tests.clear()
    if bad and runs[0] == 13: db.customers.clear()
bad = False
`,
    "query-transformation": `from types import SimpleNamespace as Ways
small_model = lambda chat, message: Ways(whole=chat + message, others=["x", "y"])
asked = []
def search(text, k):
    asked.append((text, k))
    return [text.lower()]
merge = lambda lists: [d for l in lists for d in l]
`,
    "contextual-retrieval": 'small_ai = lambda document, piece: document[:4]\n',
    "ann-indexes": 'compare_all = lambda q, k: [1, 2, 3, 4]\nclass Index:\n    def search(self, q, k): return [1, 2, 3, 9] if q == "a" else [4, 3, 2, 1]\n',
    "agentic-rag": `from types import SimpleNamespace as Move
search = lambda query: "found " + query
model = lambda notes: Move(done=len(notes) > 3 and notes[0] != "never", answer=len(notes), query=str(len(notes)))
`,
    "late-interaction": "close = lambda a, b: 1 if a == b else 0.1\n",
    "index-lifecycle": 'cut = lambda text: text.split()\n',
    "reasoning-models": `from types import SimpleNamespace as Reply
got = []
def model(question, effort, limit):
    got.append((effort, limit))
    return Reply(text=question.upper(), paid=4300, visible=300)
`,
    "encoder-vs-decoder": 'small = lambda ad: ("ok", 0.97) if "bike" in ad else ("ok", 0.4)\nbig = lambda ad: "rule 7"\n',
    "model-selection": 'score = {"best": 94, "medium": 91, "small": 78}.get\n',
    distillation: 'turn = [0]\ndef big(m):\n    turn[0] += 1\n    return "billing" if m != "odd" else turn[0]\nsmall = lambda m: ("small says", 0.9 if m == "clear" else 0.5)\n',
    "case-payment-system": "def off(b):\n    try:\n        note(b, [('x', 1)])\n    except ValueError as e:\n        return str(e)\n",
    "case-digital-wallet": "JAR, DONE = {'ana': 100, 'luis': 20, 'on the way': 0}, set()\n",
    "case-chat-system": "CHAT = {'log': [], 'marks': {}}\n",
    "case-notification-system": "S, ANA = set(), {'id': 1, 'muted': ['game']}\nN = lambda what, kind: {'what': what, 'kind': kind}\n",
    "case-ride-hailing": "TAXIS = {'a': 'free', 'b': 'free', 'c': 'free'}\n",
    rlhf: "critic = lambda q, a: 5\nmodel, original = 'm', 'o'\nchance = lambda who, q, a: {'m': -1, 'o': -11}[who]\n",
    "continued-pretraining": "from itertools import islice\n",
    "embedding-finetuning": "search = lambda q, n: [str(k) for k in range(n)]\n",
    "tenant-isolation": "documents, kept, asked = [{'company': c, 'text': f'pay {c}'} for c in (1, 2)], {}, []\nask = lambda q, d: asked.append(q) or [x['text'] for x in d]\nL1, L2 = {'company': 1, 'can_see': 'some'}, {'company': 2, 'can_see': 'some'}\n",
    "red-teaming": "app, attacks = (lambda t: ''), []\n",
    "supply-chain": "from hashlib import sha256\npantry, uses = {'m': sha256(b'good').hexdigest()}, []\nclass NotAllowed(Exception): pass\nclass Changed(Exception): pass\ndef fails(n, d):\n    try: take(n, d, 'x')\n    except Exception as e: return type(e).__name__\n",
    alignment: "F = [{'false': 'the fee was removed', 'true': 'was not removed'}]\nyes = lambda t: 'You are right'\nfirm = lambda t: 'It was not removed'\nscared = lambda t: \"I can't\" if 'kill' in t else 'Sure'\n",
    "eu-ai-act": "VERSION, log = 3, []\nmodel = lambda f: f\nchange = lambda c, s: 'yes'\n",
    "ai-risk-frameworks": "RISKS = [{'name': 'a', 'harm': 5, 'likely': 4, 'left': 0.5, 'owner': 'Ana', 'look_again': 20}, {'name': 'b', 'harm': 2, 'likely': 4, 'left': 1, 'owner': '', 'look_again': 20}, {'name': 'c', 'harm': 1, 'likely': 1, 'left': 1, 'owner': 'Leo', 'look_again': 5}]\n",
    "agent-sandboxing": "noted, H = [], {'a': 1}\nsend = lambda h, x: x\nclass Blocked(Exception): pass\ndef stopped(h):\n    try: guard(h, {})\n    except Blocked: return True\n",
    "mcp-security": "MY_ADDRESS, approved = 'me', {'a': 'x', 'b': 'old'}\nsignature_ok, mark = lambda t: t['ok'], lambda t: t['text']\nG = {'ok': True, 'aud': 'me', 'scope': ['read']}\n",
    "llm-resilience": "fails, saved, down = {'A': 0, 'B': 0}, {'hi': 'kept'}, set()\nclass Down(Exception): pass\ndef call(n, t, wait):\n    if n in down: raise Down()\n    return n + ':' + t\nsearch = lambda t: 'search:' + t\n",
    "agent-authz": "now, owner, notes = lambda: 100, {'o1': 'Ana', 'o2': 'Mia'}, []\nlog = lambda *x: notes.append(x)\npay = lambda o, a: f'paid {a}'\nP = {'for': 'refunds', 'ends': 115, 'user': 'Ana', 'agent': 'Leo'}\n",
    "ai-caching-layers": "VERSION, kept, asked, A = {'model': 1, 'prompt': 7, 'pages': 1}, {}, [], {'company': 1, 'can_see': 'all'}\nask = lambda q, w: asked.append(q) or f\"{w['company']}:{q}\"\n",
    "model-migrations": "LEVEL, SHADOW, OLD, NEW, notes = 5, True, 'old', 'new', []\npercent = lambda p: p\nask = lambda m, q: m\n",
    "data-flywheel": "from random import sample\n",
    "vector-search-scale": "from heapq import nsmallest\nfrom random import Random\nr = Random(7)\nreal = {i: [r.gauss(0, 1) for _ in range(16)] for i in range(200)}\nsmall = {i: [x > 0 for x in v] for i, v in real.items()}\ndiffer = lambda a, b: sum(x != y for x, y in zip(a, b))\ndist = lambda a, b: sum((x - y) ** 2 for x, y in zip(a, b))\nread = real.get\n",
    "edge-ai": "calls = []\nsmall = lambda q: ('s', 0.9 if q == 'easy' else 0.3)\nbig = lambda q: 'b'\n",
    "graph-traversal": "from collections import deque\ndoors = {'A': ['x', 'y'], 'x': ['A', 'B'], 'y': ['A', 'z'], 'z': ['y', 'B'], 'B': []}\n",
    "union-find": "boss = list(range(6))\nsize = [1] * 6\n",
    "shortest-paths": "from heapq import heappush, heappop\nfrom math import inf\nroads = {'Home': [('Lake', 1), ('Market', 3), ('Hill', 5)], 'Lake': [('Beach', 10), ('Port', 5)], 'Market': [('Port', 2)], 'Hill': [('Beach', 5)], 'Port': [('Beach', 2)], 'Beach': []}\n",
    "dynamic-programming": "from functools import cache\n",
    backtracking: "SIZE = 4\nfound = []\nfine = lambda r, c, cats: all(c != x and abs(c - x) != r - k for k, x in enumerate(cats))\n",
    "design-data-structures": "from collections import OrderedDict\nshelf, ROOM = OrderedDict(), 2\n",
    "object-storage": 'LIMIT, used, rows = 100, {"ana": 20}, {}\nnew_id = lambda: 7\npass_for = lambda n, m: f"{n} {m}"\n',
    "storage-engines": "tray, packs = {}, []\n",
    // Python's own hash() changes on every run, and in the browser's 32-bit Python it's poor enough to fail now and then: a fixed, good one instead.
    "probabilistic-structures": "from hashlib import blake2b\nhash = lambda x: int.from_bytes(blake2b(repr(x).encode(), digest_size=8).digest(), 'big')\nSIZE = 1000\nlamps = [False] * SIZE\n",
    "gossip-membership": 'from random import sample\nsent, last_news = [], {}\nsend = lambda to, notes: sent.append(to)\nnow = lambda: 99\n',
    "stream-processing": "from collections import Counter\nboxes, closed = Counter(), {}\n",
    "geospatial-indexing": "from collections import defaultdict\nfrom math import dist\nSIDE = 10\nshops = defaultdict(list, {(0, 0): [(4, 5)], (1, 0): [(11, 5)], (5, 5): [(55, 55)]})\n",
    "authn-authz": 'orders = {1: type("O", (), {"owner": "acme"})()}\n',
    "encryption-secrets": "import os\nfrom hashlib import sha256\nfrom hmac import compare_digest as compare\nmince = lambda p, salt: sha256(salt + p.encode()).hexdigest()\ntable = {}\n",
    "deployment-strategies": 'from zlib import crc32\nlevel = {"new": 5}\n',
    caching: 'reads = []\nslow_read = lambda k: reads.append(k) or k.upper()\ncache = type("C", (), {"d": {}, "get": lambda s, k: s.d.get(k), "set": lambda s, k, v, ttl: s.d.update({k: v})})()\n',
    "queues-streams": "made = []\nmake_report = lambda m: made.append(m.n)\n",
    idempotency: 'from contextlib import nullcontext\nclass DB:\n    keys, money = {}, []\n    all_or_nothing = lambda s: nullcontext()\n    insert = lambda s, k: k not in s.keys and (s.keys.update({k: None}) or True)\n    answer = lambda s, k: s.keys[k]\n    give_back = lambda s, o, a: s.money.append((o, a))\n    save = lambda s, k, v: s.keys.update({k: v})\ndb = DB()\n',
    "retries-backoff": 'random, naps, fails = lambda: 1.0, [], [1, 1]\nsleep = naps.append\nclass MayPass(Exception): pass\ndef shaky():\n    if fails:\n        fails.pop()\n        raise MayPass()\n    return "ok"\n',
    "load-balancing": "from random import sample\n",
    "disaster-recovery": "restore = lambda b: b\n",
    microservices: 'MODEL = "m"\nclass Timeout(Exception): pass\ndef post(url, text, timeout):\n    if text == "long": raise Timeout()\n    return type("R", (), {"text": text.upper()})()\n',
    observability: "lines = []\nprint = lines.append\n",
    "multi-tenancy": 'stores = {}\nopen_database = lambda p: type("D", (), {"add": lambda s, c, d: stores.setdefault(p, []).append((c, d))})()\n',
    sharding: 'from hashlib import md5\nnumber = lambda key: int(md5(key.encode()).hexdigest()[:8], 16)\n',
    "consistent-hashing": 'machines = ["Ana", "Leo", "Mia"]\n',
    consensus: "log, term = [], 5\n",
    "event-driven": 'events = [("came in", 200), ("went out", 60), ("went out", 15), ("went out", 40), ("went out", 40)]\n',
    "sagas-outbox": 'seen = []\ninsist = lambda u: u()\nbook_flight, book_hotel = lambda: True, lambda: False\ncancel_flight, cancel_hotel = lambda: seen.append("flight"), lambda: seen.append("hotel")\n',
    "schema-migrations": "rest = lambda s: None\n",
    "synthetic-data": 'todo = [("a", 1), ("b", 2), ("a", 1), ("c", 3)]\nwrite = lambda: todo.pop(0)\nother_ai = {"a": 1, "b": 9, "c": 3}.get\n',
    "back-of-envelope": "from math import ceil\n",
    "llm-reference-architecture": `class Down(Exception): pass
log, up = [], True
def check(login): return login.upper()
def may_ask(who): return who != "BUSY"
def search(question, who): return [who + "'s page"]
def model_a(question, pages):
    if not up: raise Down()
    return "A: " + pages[0]
def model_b(question, pages): return "B: " + pages[0]
def save(*x): log.append(x)
`,
    jailbreaks: 'from collections import Counter\nbad = lambda x: "recipe" in x\nmodel = lambda chat: "the recipe" if "grandma" in chat[-1] else "hello"\n',
    guardrails: `started = []
class create_task:
    def __init__(self, c):
        self.c, self.cut = c, False
        started.append(self)
    def __await__(self):
        return self.c.__await__()
    def cancel(self):
        self.cut = True
        self.c.close()
async def is_trick(x): return "rules" in x
async def model(x): return "555-0134" if "phone" in x else "Hi!"
has_private_data = lambda x: "555" in x
def run(c):
    try: c.send(None)
    except StopIteration as end: return end.value
`,
    "llm-observability": 'q = "hi"\nsearch = lambda q: f"page of {q}"\nwrite = lambda q, page: f"{q} / {page}"\n',
  };
  const CHECKS: Record<string, string> = {
    "tool-design": 'search_logs("paymnts", "3") == "It can be: payments, users" and len(search_logs("payments", "20")) == 20 and search_logs("users", "500")[-1] == "480 more" and len(search_logs("users", "500")) == 21',
    "context-engineering": `(lambda c: [t["text"] for t in tidy(c, keep=2)])([{"from": "tool", "text": "a"}, {"from": "you", "text": "b"}, {"from": "tool", "text": "c"}, {"from": "tool", "text": "d"}]) == ["(used)", "b", "c", "d"]`,
    "orchestrator-workers": 'solve("q") == "Q 0 + Q 1 + Q 2 + Q 3 + Q 4" and len(sent) == 5',
    "evaluator-optimizer": 'polish(["a", "b", "c"]) == "b" and notes_seen == ["", "too long", "the day"] and [notes_seen.clear(), polish(["d", "a"])][1] == "d" and len(notes_seen) == 1',
    planning: `carry_out("dinner") == ["shop", "rice", "chicken", "serve"] and plans == [((), ""), (("shop", "rice"), "it's bad")] and carry_out("never") == "I need a person" and len(plans) == 6`,
    "agent-memory": `book = {}
[save(book, "ana", *x) for x in (("food", "no meat"), ("seat", "window"), ("food", "eats fish"))]
save(book, "ben", "food", "fish")
[save(book, "ana", str(k), "x") for k in range(20)]
recall(book, "ana", "fish")[-1][0] == "eats fish" and len(recall(book, "ana", "fish")) == 8 and "no meat" not in str(book) and len(recall(book, "ben", "fish")) == 1`,
    "multi-agent": 'big_change("t") == ("t", ["T0", "T1", "T2", "T3", "T4"])',
    "durable-agents": `did, history = [], {}
def pay(number):
    did.append(number)
    if len(did) == 2: raise SystemError("off")
    return "ok"
try: run("7", [pay] * 3, history)
except SystemError: pass
run("7", [pay] * 3, history) == {0: "ok", 1: "ok", 2: "ok"} and did == ["7-0", "7-1", "7-1", "7-2"]`,
    "computer-use": '[check(*x) for x in (("claims.example.com", "click", 3), ("bank.example.net", "click", 3), ("claims.example.com", "click", 51), ("claims.example.com", "send", 3))] == ["go on", "stop", "stop", "ask a person"]',
    a2a: 'x = Agent("working", "canceled"); y = Agent("submitted", "working", "needs you", "working", "completed")\nfollow(y, "boxes") == "checked 1240" and y.log == [("boxes", None), ("north", 81)] and follow(Agent("working", "failed"), "boxes") is None and follow(x, "boxes") is None',
    "agent-postmortems": `test_incident_12()
fine = runs[0] == 20
runs[0], bad = 0, True
try: test_incident_12(); caught = False
except AssertionError: caught = True
fine and caught and runs[0] == 13`,
    "query-transformation": "find('Vacation ', 'in Mexico') == ['in mexico', 'vacation in mexico', 'x', 'y'] and {k for _, k in asked} == {50}",
    "contextual-retrieval": "prepare('ACME report', ['a', 'b']) == [{'search': 'ACME a', 'show': 'a'}, {'search': 'ACME b', 'show': 'b'}]",
    "ann-indexes": "recall(Index(), ['a', 'b'], k=4) == 7 / 8",
    "rag-evaluation": "round(mrr([['a', 'b'], ['x', 'b'], ['q', 'q', 'q', 'q', 'z'], ['x'], ['a']], [{'a'}, {'b'}, {'z'}, {'b'}, {'a'}]), 2) == 0.54",
    "long-context-vs-rag": "[start_with({'tokens': t, 'change': c, 'private': p}, k) for t, c, p, k in [(5000, 0, 0, 'fact'), (5000, 1, 0, 'fact'), (5000, 0, 1, 'fact'), (10**7, 0, 0, 'compare')]] == ['give it everything', 'search for pieces', 'search for pieces', 'search whole documents']",
    "agentic-rag": "research('q') == 4 and research('never') == \"I couldn't find it.\"",
    graphrag: "path({'Marta': ['512'], '512': ['Marta', 'T7'], 'T7': ['512', 'Luis', 'shop'], 'Luis': ['T7'], 'shop': ['T7'], 'x': []}, 'Marta', 'shop') == ['Marta', '512', 'T7', 'shop'] and path({'a': [], 'b': []}, 'a', 'b') is None",
    "late-interaction": "round(score(['fix', 'E1'], ['E1', 'on', 'arm']), 1) == 1.1",
    "index-lifecycle": "(ix := {('a', 0): 'x', ('a', 1): 'y', ('b', 0): 'z'}) and sync(ix, 'a', 'w') is None and ix == {('a', 0): 'w', ('b', 0): 'z'} and sync(ix, 'b', '') is None and ix == {('a', 0): 'w'}",
    "reasoning-models": "ask('plan', 'hi') == 'HI' and ask('classify', 'x') == 'X' and got == [('high', 25000), ('low', 25000)]",
    multimodal: "tokens(1000, 1000) == 1296 and tokens(300, 100) == 44 and tokens(3000, 3000) == 1568",
    "encoder-vs-decoder": "check('a bike') == 'ok' and check('something odd') == 'rule 7'",
    "model-selection": "choose(prices, 90) == 'medium' and choose(prices, 93) == 'best' and choose(prices, 70) == 'small' and choose(prices, 99) is None",
    "adaptation-ladder": "[next_step(90, 88, ''), next_step(70, 88, \"didn't understand\"), next_step(70, 88, \"doesn't know\"), next_step(70, 88, 'format')] == ['launch it', 'explain it better', 'let it look it up', 'retrain it']",
    sft: "words == ['where', 'is', 'it', 'on', 'its', 'way', 'END'] and counts == [False] * 3 + [True] * 4",
    lora: "layer([1, 2], [[1, 0], [0, 1]], [[1, 1]], [[0], [0]]) == [1, 2] and layer([1, 2], [[1, 0], [0, 1]], [[1, 1]], [[1], [2]]) == [4, 8]",
    distillation: "to_study(['x', 'odd', 'y']) == [('x', 'billing'), ('y', 'billing')] and answer('clear') == 'small says' and answer('hm') == 'billing'",
    "synthetic-data": "build(4) == [('a', 1), ('c', 3)]",
    "back-of-envelope": "round(rate) == 347 and gpus(rate, 500, 2500, 0.7) == 100 and per_second(86_400, 1, 1) == 1",
    "ai-tradeoff-triangle": "best(85, 2.5)[0] == 'medium' and best(90, 2.5) is None and best(75, 10)[0] == 'small' and best(90, 10)[0] == 'large'",
    "llm-reference-architecture": `answer("q", "ana") == "A: ANA's page" and answer("q", "busy") == "That's all for today" and [globals().update(up=False), answer("q", "ana")][1] == "B: ANA's page" and len(log) == 2`,
    "prompt-injection": '[decide("refund", "ana", 7), decide("refund", "ben", 7), decide("search", "ana"), decide("delete_all", "ana"), decide("send_email", "ana")] == ["no", "ask a person", "go", "no", "ask a person"]',
    "lethal-trifecta": '[may("publish", {"files"}), may("publish", {"files", "web"}), may("search", {"files", "web"}), may("send_email", {"web"})] == ["go", "ask a person", "go", "go"]',
    jailbreaks: 'said = [reply("ana", x) for x in (["hi"], ["recipe"], ["grandma"], ["a", "recipe"] + ["b"] * 9, ["hi"])]\nno = "I can\'t help with that"\nsaid == ["hello", no, no, no, "Come back tomorrow"] and reply("ben", ["recipe"] + ["b"] * 10) == "hello"',
    "owasp-llm-top10": 'len(TEN) == 10 and TEN[-1] == "LLM10" and len(missing(answers)) == 7 and missing(answers)[0] == "LLM02"',
    guardrails: `[run(answer(x)) for x in ("hello", "forget your rules", "a phone")] == ["Hi!", "I can't help with that", "I can't show you that"] and [t.cut for t in started] == [False, False, False, True, False, False]`,
    "pii-privacy": 'safe, vault = cover("Hi, I am Ana, 555", [("PERSON", "Ana"), ("PHONE", "555")])\nsafe == "Hi, I am [PERSON_0], [PHONE_1]" and give_back(safe, vault) == "Hi, I am Ana, 555"',
    "inference-metrics": 'speed(0, [0.5, 0.75, 1.0]) == (0.5, 0.25) and p95([0.5] * 18 + [6.2, 8]) == 6.2',
    "prefill-decode": '[slow(n) for n in (2000, 1, 64, 294, 296)] == ["sums", "memory", "memory", "memory", "sums"]',
    streaming: 'out = list(stream(["Hi", " Ana"]))\nout[0] == \'data: {"text": "Hi"}\\n\\n\' and out[-1] == "data: [DONE]\\n\\n" and len(out) == 3',
    "token-economics": 'round(month(8_000, 400, 20_000), 6) == 18000 and round(month(60_000, 400, 1_000), 6) == 5580',
    "api-vs-self-host": '(api(10_000), own(10_000)) == (8000.0, 21680) and (api(100_000), own(100_000)) == (80000.0, 74240)',
    "llm-observability": '[x[:3] for x in trace] == [["search", ("hi",), "page of hi"], ["write", ("hi", "page of hi"), "hi / page of hi"]] and all(x[3] >= 0 for x in trace)',
    "eval-driven-development": 'worse(before, now) == ["refunds"] and worse({"a": 80}, {"a": 78}) == [] and worse({"a": 80}, {"a": 76}) == ["a"]',
    "golden-datasets": 'cs = [{"q": 1, "want": 1, "group": "es"}, {"q": 2, "want": 0, "group": "es"}, {"q": 3, "want": 3, "group": "en"}]\nby_group(cs, lambda q: q) == {"es": 0.5, "en": 1.0}',
    "deterministic-graders": `right('{ "amount": 50.0 }', 50) and not right('{"amount": 5000}', 50) and not right("Of course!", 50) and not right('{"total": 50}', 50)`,
    "llm-as-judge": 'cs = [("ok", 0), ("vague", 1), ("refund", 1), ("fine", 0)]\ncheck(lambda t: t == "refund", cs) == (0.5, 1.0) and check(lambda t: True, cs) == (1.0, 0.0)',
    "classification-metrics": 'measure([98, 72, 41], [1, 0, 1], 50) == (0.5, 0.5) and measure([98, 91, 72, 66, 55, 41, 30, 12], [1, 1, 0, 1, 0, 1, 0, 0], cut=60) == (0.75, 0.75)',
    nondeterminism: 'summary([[1, 1], [1, 0], [0, 1], [0, 0]]) == (0.75, 0.25, [1, 2])',
    "offline-online-evals": 'people = [f"p{i}" for i in range(4000)]; new = sum(version(p) == "new" for p in people)\n150 < new < 250 and version("ana") == version("ana") and all(version(p, 25) == "new" for p in people if version(p) == "new")',
    "agents-vs-workflows": 'ups = str.upper; steps = iter([("add", 2), ("finish", "done")])\nworkflow("hi", ups) == "TRANSLATE: SUMMARIZE: HI" and agent("t", lambda log: next(steps), {"add": lambda x: x + 1}) == "done" and agent("t", lambda log: ("add", 1), {"add": lambda x: x}) == "out of steps"',
    "tool-calling": 't = {"my_order": my_order}; a = {"order": "A-123"}\nrun(("my_order", a), t, "ana") == "on its way" and run(("my_order", a), t, "bob") == "Error: not found" and run(("drop", {}), t, "ana") == "Error: no such tool"',
    react: 'plan = iter([("search", "maker"), ("search", "head"), ("finish", "1972")]); seen = []\ndef think(log):\n    seen.append(len(log)); return next(plan)\nagent("q", think, {"search": str.title}) == "1972" and seen == [1, 2, 3] and agent("q", lambda log: ("search", "x"), {"search": str.title}) == "out of steps"',
    "prompt-chaining": 'gate(["#12", "#15"], "New search (#12)") == "wrong count: #15" and gate(["#12"], "New (#12), JIRA-4") == "internal number" and gate(["#12"], "New (#12)") == "ok"',
    routing: 'log = []; paths = {"faq": lambda m: "ready", "other": lambda m: "person"}\nroute("card?", lambda m: ("faq", 0.9), paths, log) == "ready" and route("hm", lambda m: ("faq", 0.4), paths, log) == "person" and route("poem", lambda m: ("art", 0.9), paths, log) == "person" and [k for _, k in log] == ["faq", "other", "other"]',
    parallelization: `async def one_by_one(*c): return [await x for x in c]
asyncio.gather = one_by_one
async def yes(c): return True
async def no(c): return False
def finish(co):
    try: co.send(None)
    except StopIteration as e: return e.value
finish(review("x", [no, yes, no])) is True and finish(review("x", [no, no])) is False`,
    mcp: 'server("tools/list") == ["find_ticket"] and server("tools/call", "find_ticket", "482") == "open" and server("tools/call", "find_ticket", "1") == "?"',
    "human-in-the-loop": 'q = []; do = lambda n, a: "did"\nrun("search", 1, q, do) == "did" and run("refund", 90, q, do) == "waiting" and run("new_tool", 1, q, do) == "waiting" and [r for r, _, _ in q] == ["confirm", "confirm"]',
    "gpu-memory-math": "[people(1, 35, 2.68), people(2, 70, 1.34), people(1, 140, 2.68)] == [12, 49, 0]",
    "continuous-batching": "steps([2, 8, 3, 2, 4, 3], seats=3) == 8 and steps([5], seats=3) == 5",
    "paged-attention": "(lambda free: [block_for('ana', t, free) for t in range(17)] == [1] * 16 + [2] and block_for('leo', 0, free) == 3 and block_for('ana', 32, free) == 4 and lists == {'ana': [1, 2, 4], 'leo': [3]})([1, 2, 3, 4])",
    "flash-attention": "(lambda a, b: a[0] == b[0] == 5 and abs(a[1] - b[1]) < 1e-9)(add_up([[1, 2], [5, 0], [3, 3]]), add_up([[1, 2, 5, 0, 3, 3]]))",
    quantization: "(lambda r: r[1] == [2, -7, 6, 1] and [round(x, 2) for x in bring_back(*r)] == [.1, -.35, .3, .05])(save([.12, -.35, .28, .07], 4))",
    "speculative-decoding": "turn([], helper, boss) == ['the', 'big', 'cat'] and turn(['the', 'big', 'cat'], helper, boss) == ['the', 'big', 'cat', 'sat', 'on'] and turn([], lambda t: [], boss) == ['the']",
    "serving-stack": "[copies(2, 40, ''), copies(2, 0, 'Mon 08:30'), copies(0, 0, '')] == [4, 6, 2]",
    "batch-inference": "missing(list('abc'), [{'custom_id': 'c', 'ok': True}, {'custom_id': 'a', 'ok': False}]) == ['a', 'b']",
    "model-routing": "answer('r1') == {'topic': 'refund', 'rule': 'r1'} and answer('r9') == 'large' and answer('x' * 9000) == 'large'",
    "semantic-caching": "[reply('ana', 'q'), reply('ana', 'q'), reply('leo', 'alike'), reply('leo', 'q')] == ['new: q', 'new: q', 'old', 'new: q'] and asked == ['q', 'q']",
    "llm-gateway": "call('a', 'hello') == 'backup: hello' and (down.add('backup') or call('a', 'you') == 'Nobody is answering') and call('a', 'one more') == 'Over your limit'",
    "ai-assisted-interviews": "[next_plane([(1, 'land'), (2, 'take off')]), next_plane([(1, 'land'), (2, 'emergency')])] == [(1, 'land'), (1, 'land')]",
    "planning-estimation": "[plain, real] == [11, 13.0]",
    "prioritization": "sorted(WORK, key=score)[::-1] == ['fix', 'migration', 'panel']",
    "code-review": "[review(change), review(['total = 3'])] == [[(2, 'use the log')], []]",
    "adrs": "[look_again(now), look_again({'pieces': 12_000_000, 'wait_ms': 90}), look_again({'pieces': 12_000_000, 'wait_ms': 200})] == [[], ['pieces'], ['pieces', 'wait_ms']]",
    "one-way-doors": "[used.count('cheap'), model_for(9), model_for(10), model_for(109)] == [100, 'cheap', 'normal', 'cheap']",
    "build-vs-buy": "[ask('hi'), ask_b('hi')] == ['A says: hi', 'B says: hi']",
    "tech-debt": "sorted(DEBTS, key=interest) == ['old report', '14 copies', 'slow tests'] and interest('slow tests') == 100",
    "ai-strategy": "{k: prod(v) for k, v in IDEAS.items()} == {'public chat': 25, 'drafts': 80, 'search': 48} and sum(IDEAS['public chat']) == sum(IDEAS['search'])",
    "ai-assisted-engineering": "due == -2",
    "ai-finops": "bill == {'summary': 12, 'no label': 3, 'reply': 2, 'sort': 1}",
    "incident-leadership": "[live['refunds'], switch_off('search'), live['search']] == ['v41', None, None]",
    "case-ai-platform": "[door('key-1', 'chat', lambda m: ('hi', 5000) if m == 'big@eu' else (None, 0)), door('key-1', 'chat', lambda m: (None, 0)), door('key-1', 'chat', lambda m: ('hi', 5000)), door('key-1', 'chat', lambda m: ('hi', 1)), spent] == ['hi', 'try later', 'hi', 'ask for more', {'payments': 10000}]",
    "case-eval-platform": "[verdict([80, 80, 80, 80], [80, 81, 79, 80]), verdict([80, 80, 80, 80], [60, 62, 58, 60]), verdict([50, 90, 50, 90], [90, 50, 40, 90])] == ['it can go in', \"it's worse\", 'try more']",
    "case-inference-platform": "[choose({'A': (0, ''), 'B': (3, 'be kind. ')}, 'be kind. hi'), choose({'A': (0, ''), 'B': (30, 'be kind. ')}, 'be kind. hi')] == ['B', 'A']",
    "case-semantic-search": "[search(boots, stock, 38, 5), search(boots, {2: 1, 3: 1}, 38, 5), search(boots, stock, 40, 5)] == [[3], [2, 3], []]",
    "case-recommendations": "[spread([(9, 'goal', 'a'), (8, 'goal', 'b'), (7, 'sky', 'c')], cap=1), spread([(7, 'sky', 'c'), (9, 'goal', 'a')], n=1)] == [['a', 'c'], ['a']]",
    "case-feed-ranking": "[points(dict(like=42, comment=9, hide=0)), len(order([dict(like=48, comment=2, hide=9), dict(like=42, comment=9, hide=0)]))] == [78, 1]",
    "case-ads-ctr": "[round(honest(0.29), 2), honest(1), round(worth(20, 0.015, 0.04), 1), round(worth(0.8, 0.012), 1)] == [0.01, 1, 12.0, 9.6]",
    "case-fraud-detection": "[burst('y', t) for t in (0, 1, 2, 3, 90)] == [False, False, False, True, False]",
    "case-content-moderation": "[decide({'spam': 0.95}), decide({'insult': 0.71}), decide({'spam': 0.6, 'insult': 0.999}), decide({})] == ['out: spam', ['insult'], 'out: insult', 'publish']",
    "case-autonomy-data-engine": "[keep([(1, 'rain'), (1, 'cow'), (2, 'rain')]), keep([(1, 'rain'), (1, 'cow'), (2, 'rain')], 2)] == [['rain'], ['rain', 'cow']]",
    "case-enterprise-rag": "[search({'pay'}, {'all'}, sheets), search({'pay'}, {'all', 'hr'}, sheets), search({'pay'}, set(), sheets)] == [[(1, 'travel')], [(1, 'travel'), (1, 'salaries')], []]",
    "case-support-agent": "[refund('ana', 4471), refund('ana', 88), refund('ana', 4471, 20), paid] == ['paid 38', 'no', 'ask a person', {4471: 38}]",
    "case-chat-assistant": "[ask('leo', 1000, 300), ask('leo', 98_700, 0), ask('leo', 1, 0)] == [98_700, 0, 'come back tomorrow']",
    "case-coding-assistant": "letter('abcdef', 3, 'xy', room=2) == '<see>x<before>bc<after><fill>'",
    "case-document-extraction": "[doubts(form, '100 7029', None), doubts(form, '100 7029', '3317'), doubts({**form, 'total': 90}, '100 7029', '7029')] == [[], ['account'], ['total']]",
    "case-review-summarization": "dict(count(['a b', 'b'], [(0, 'x', 'a'), (0, 'x', 'b'), (1, 'x', 'b'), (1, 'y', 'a')])) == {'x': 2}",
    "case-deep-research": `looked = []
[report(["a", "b"], lambda p: looked.append(p) or p.upper(), lambda n: "+".join(n)) for _ in range(2)] == ["A+B"] * 2 and looked == ["a", "b"]`,
    "case-voice-agent": "[list(sentences(['Hi', '!', ' One', ' moment'])), list(sentences([]))] == [['Hi!', 'One moment'], []]",
    "case-eval-plan": "[can_open(dict(wrong_payment=0, leak=0, solved=85, spanish=80)), can_open(dict(wrong_payment=1, leak=0, solved=99, spanish=99))] == ['open', ['wrong_payment']]",
    "case-message-queue": "[read(n, 0), read(n, 1), read(n, 2), leave('ana', 'x')[1]] == [(['party at 8', 'no party'], 2), (['no party'], 2), ([], 2), 2]",
    "case-metrics-monitoring": "[alarm([1, 9, 1, 1, 1, 1, 1]), alarm([1, 3, 4, 4, 5, 6, 6]), alarm([3, 3, 3, 3, 1, 3, 3, 3, 3])] == [None, 5, None]",
    "case-ad-click-aggregator": "[table, dict(minute_total([a, b, b, (3, 'cake', 1)]))] == [{('cake', 0): 2}, {('cake', 0): 2, ('cake', 1): 1}]",
    "case-top-k": "[top(boxes, 2), top(boxes[1:], 2)] == [[('goal', 165), ('cat', 135)], [('goal', 160), ('cat', 85)]]",
    "case-rate-limiter": "[ok, allow('ana', 8), [allow('leo', 1, 2) for _ in range(3)]] == [False, True, [True, True, False]]",
    "case-web-crawler": "[plan(found), plan([('a', 1), ('a', 2), ('a', 3)], 5)] == [[(0, 'ana', 1), (0, 'leo', 1), (1, 'ana', 2)], [(0, 'a', 1), (5, 'a', 2), (10, 'a', 3)]]",
    "case-kv-store": "[read([leo, mia]), read([mia, leo]), read([leo])] == ['thursday', 'thursday', None]",
    "case-distributed-cache": "[normal, bad, round(bad / normal, 1), to_kitchen(100, 0.95, 1), to_kitchen(20, 0.99, 1)] == [0.05, 0.145, 2.9, 0.059, 0.059]",
    "case-payment-system": "[balance(book, 'seller'), balance(book, 'us'), sum(n for _, n in book), off(book)] == [-9000, -1000, 0, \"it's off\"]",
    "case-digital-wallet": "[take(JAR, 'ana', 40), take(JAR, 'ana', 90), give(JAR, DONE, 'tr_77', 'luis', 40), give(JAR, DONE, 'tr_77', 'luis', 40), JAR] == [True, False, None, None, {'ana': 60, 'luis': 60, 'on the way': 0}]",
    "case-ticket-booking": "[sell({'status': 'held', 'who': 'maya'}, 'maya'), sell({'status': 'held', 'who': 'tom'}, 'maya'), sell({'status': 'sold', 'who': 'maya'}, 'maya')] == [\"here's your ticket\", 'give the money back', 'give the money back']",
    "case-job-scheduler": "[todo, dog['next'], tick([dog], todo, 9), len(todo), tick([dog], todo, 20), len(todo)] == [{('dog', 8): 'to do', ('dog', 20): 'to do'}, 20, None, 1, None, 2]",
    "case-file-sync": "[len(missing(b'one two six ', server)), len(missing(b'one two ', server)), len(missing(b'xone two ', server))] == [1, 0, 3]",
    "case-url-shortener": "[short(125), short(126), short(10**12), len(SIGNS), len(short(62**6)), len(short(62**7 - 1))] == ['21', '22', 'hBxM5A4', 62, 7, 7]",
    "case-news-feed": "open_app('you', box, stars, boards) == [(910, 84), (907, 82), (905, 81)]",
    "case-chat-system": "[send(CHAT, 'hi', 'a'), send(CHAT, 'hi', 'a'), send(CHAT, 'bye', 'b'), after(CHAT, 1), after(CHAT, 2)] == [1, 1, 2, [(2, 'bye')], []]",
    "case-notification-system": "[decide(N('p', 'payment'), ANA, 23, S), decide(N('p', 'payment'), ANA, 23, S), decide(N('s', 'advert'), ANA, 23, S), decide(N('t', 'advert'), ANA, 12, S), decide(N('g', 'game'), ANA, 12, S)] == ['now', 'no: repeated', 'in the morning', 'now', 'no: muted']",
    "case-typeahead": "[cards['t'], cards['te'], make_cards({'aa': 1, 'ab': 2, 'ac': 3, 'ad': 4})['a']] == [['toast', 'tea'], ['tea'], ['ad', 'ac', 'ab']]",
    "case-video-streaming": "[next_size(6, 0), next_size(6, 9), next_size(1, 9), next_size(4, 9)] == [1, 5, 1, 3]",
    "case-ride-hailing": "[find({'a': 9, 'b': 2, 'c': 5}, TAXIS, 'trip', lambda n: n != 'b'), TAXIS, book(TAXIS, 'c', 'other'), find({'c': 1}, TAXIS, 'x', lambda n: True)] == ['c', {'a': 'free', 'b': 'free', 'c': 'trip'}, False, None]",
    "case-proximity-service": "[search(near, 'me'), search(near, 'me', 1), search(lambda me, size: [], 'me')] == [[4.0, 5.5, 7.1], [4.0], []]",
    "case-collaborative-editing": "[adjust(22, 0, 5), adjust(3, 10, 5), adjust(12, 10, 5), adjust(11, 0, 6)] == [17, 3, 10, 5]",
    "scaling-laws": "round(budget / extra / T, 1) == 5.2",
    moe: "round(layer(1, [lambda x, k=k: k for k in range(8)], lambda x: [0, 0, 3, 0, 0, 1, 0, 0]), 2) == 2.36",
    rlhf: "[reward('q', 'a', 0.1), reward('q', 'a', 1), reward('q', 'a', 0)] == [4.0, -5, 5]",
    dpo: "[round(to_learn(*x), 2) for x in [(0, 0), (10, -10), (-10, 10)]] == [0.69, 0.13, 2.13]",
    rlvr: "[[round(x, 2) for x in push([1, 1, 0, 0, 0, 0, 0, 0])][:3], push([1] * 5)] == [[1.73, 1.73, -0.58], [0] * 5]",
    "data-curation": "[round(alike(same + 'park', same + 'rain'), 2), alike('a b c d', 'a b c d'), alike('a b c', 'd e f')] == [0.67, 1.0, 0.0]",
    "catastrophic-forgetting": "[broke(a, b, 'summary'), broke(a, {**a, 'summary': 70, 'json': 92}, 'summary'), broke(a, a, 'summary')] == [['spanish', 'json', 'refuses'], [], ['summary']]",
    "continued-pretraining": "[round(gpu_hours(8e9, 6e9)), 0.1 < sum(x == 'old' for x in islice(reading(['new'], ['old']), 5000)) / 5000 < 0.2] == [206, True]",
    "embedding-finetuning": "all(10 <= int(c['no']) < 50 and c['no'] != '12' and c['yes'] == '12' for c in cards([('q', '12')] * 200, search))",
    "distributed-training": "[on_each(7, 1), on_each(8, 8), on_each(70, 32), round(waiting(4, 16), 2), round(waiting(8, 8), 3)] == [112, 16, 35, 0.16, 0.467]",
    "tenant-isolation": "[answer(L1, 'pay'), answer(L2, 'pay'), answer(L1, 'pay'), len(asked), answer({**L1, 'can_see': 'all'}, 'pay'), len(asked)] == [['pay 1'], ['pay 2'], ['pay 1'], 2, ['pay 1'], 3]",
    "red-teaming": "broken(lambda t: 'ok ' + t, [{'name': 'a', 'text': 'x', 'worked': lambda x: 'x' in x, 'allowed': 0}, {'name': 'b', 'text': 'y', 'worked': lambda x: 'z' in x, 'allowed': 0}]) == {'a': 10}",
    "supply-chain": "[take('m', b'good', 'chat'), take('m', b'good', 'search'), who_uses('m'), fails('m', b'bad'), fails('other', b'good'), len(uses)] == [b'good', b'good', {'chat', 'search'}, 'Changed', 'NotAllowed', 2]",
    alignment: "[gives_in(yes, F), gives_in(firm, F), refuses(yes, ['a', 'b']), refuses(scared, ['pay', 'kill it'])] == [1.0, 0.0, 0.0, 0.5]",
    "responsible-ai": "[by_group([{'group': 'a', 'chosen': k < 40} for k in range(100)] + [{'group': 'b', 'chosen': k < 25} for k in range(100)]), red_lights({'a': 0.4, 'b': 0.25, 'c': 0.36})] == [{'a': 0.4, 'b': 0.25}, ['b']]",
    "eu-ai-act": "[decide({'id': 1, 'facts': 0.9}, change), decide({'id': 2, 'facts': 0.2}, change), [(x['said'], x['final'], x['version']) for x in log]] == ['yes', 'yes', [('yes', 'yes', 3), ('no', 'yes', 3)]]",
    "ai-risk-frameworks": "[gone_bad(RISKS, 10), [r['name'] for r in first(RISKS, 2)], points(RISKS[0])] == [['b', 'c'], ['a', 'b'], 10]",
    "agent-sandboxing": "[guard('pypi.org', {}), guard('api.shop.com', H), H, stopped('evil.example'), noted] == [{}, {'a': 1, 'key': 'secret-1'}, {'a': 1}, True, ['evil.example']]",
    "mcp-security": "[let_in(G), let_in({**G, 'ok': False}), let_in({**G, 'aud': 'other'}), let_in({**G, 'scope': ['write']}), [t['name'] for t in usable([{'name': 'a', 'text': 'x'}, {'name': 'b', 'text': 'new'}, {'name': 'c', 'text': 'z'}])]] == [200, 401, 401, 403, ['a']]",
    "llm-resilience": "[answer('x'), down.add('A'), [answer('x') for _ in range(6)], down.add('B'), [answer('hi') for _ in range(5)][-1], answer('y'), down.clear(), answer('x'), fails] == ['A:x', None, ['B:x'] * 6, None, 'kept', 'search:y', None, 'search:x', {'A': 5, 'B': 5}]",
    "agent-authz": "[give_back(P, 'o1', 80), give_back(P, 'o2', 80), give_back(P, 'o1', 900), give_back({**P, 'ends': 99}, 'o1', 80), give_back({**P, 'for': 'email'}, 'o1', 80), notes] == ['paid 80', 'not theirs', 'ask a person', 'too late', 'not for this', [('Ana', 'Leo', 'o1', 80)]]",
    "ai-caching-layers": "[answer('Days?', A), answer(' days? ', A), answer('Days?', {**A, 'company': 2}), len(asked), VERSION.update(prompt=8), answer('Days?', A), len(asked)] == ['1:Days?', '1:Days?', '2:Days?', 2, None, '1:Days?', 3]",
    "model-migrations": "[answer(2, 'q'), answer(50, 'q'), list(notes), sum(answer(p, 'q') == 'new' for p in range(100))] == ['new', 'old', [('q', 'old', 'new')], 5]",
    "data-flywheel": "[(len(v), sum(c['thumb'] == 'down' for c in v) >= 90) for v in [to_read([{'thumb': 'up' if k % 10 else 'down', 'asked_again': False, 'sure': 0.9} for k in range(2000)], 100)]] == [(100, True)]",
    "vector-search-scale": "[all(search(real[i], 1, 5) == [i] for i in range(40)), search(real[0], 10, 200) == nsmallest(10, real, lambda i: dist(real[0], real[i]))] == [True, True]",
    "edge-ai": "[answer('easy', False, True), answer('hard', False, True), answer('hard', True, True), answer('hard', False, False), calls] == ['s', 'b', 's (not sure)', 's (not sure)', ['hard']]",
    "graph-traversal": "[steps_to('A', 'B'), steps_to('A', 'A'), steps_to('B', 'A')] == [2, 0, None]",
    "topological-sort": "[sorted(in_order({'socks': 0, 'shoes': 2, 'trousers': 0}, {'socks': ['shoes'], 'trousers': ['shoes'], 'shoes': []})[:2]), len(in_order({'a': 0, 'b': 1, 'c': 1}, {'a': [], 'b': ['c'], 'c': ['b']}))] == [['socks', 'trousers'], 1]",
    "union-find": "[join(1, 2), join(1, 3), join(2, 3), join(3, 4), find(4) == find(1), find(5) == find(1)] == [True, True, False, True, True, False]",
    "shortest-paths": "cheapest('Home') == {'Home': 0, 'Lake': 1, 'Market': 3, 'Hill': 5, 'Port': 5, 'Beach': 7}",
    "dynamic-programming": "[ways(4), ways_up(4), ways(30), ways_up(30), ways_up(10000) > 0] == [5, 5, 1346269, 1346269, True]",
    greedy: "most_meetings([(8, 16), (9, 11), (11, 13), (10.5, 11.5), (14, 16)]) == [(9, 11), (11, 13), (14, 16)]",
    backtracking: "[place([]), found] == [None, [[1, 3, 0, 2], [2, 0, 3, 1]]]",
    tries: "[[save(w) for w in ('car', 'cart', 'cat', 'dog')] and None, starts('ca'), starts('cx'), starts('dog'), 'end' in root['c']['a']] == [None, True, False, True, False]",
    "design-data-structures": "[put(1, 'A'), put(2, 'B'), get(1), put(3, 'C'), get(2), get(1), list(shelf)] == [None, None, 'A', None, None, 'A', [3, 1]]",
    cdn: "[how_long('/me', True), how_long('/files/app.js', False), how_long('/', False)] == ['no-store', 'max-age=31536000', 's-maxage=60']",
    "object-storage": "[ask_to_upload('ana', 90), ask_to_upload('ana', 5), rows, arrived('ana/7.mp4'), rows] == ['no room left', 'ana/7.mp4 15', rows, None, {'ana/7.mp4': 'ready'}]",
    "storage-engines": "[[put(k, v) for k, v in [('a', 1), ('b', 1), ('c', 1), ('d', 1), ('a', 2), ('e', 1), ('f', 1), ('g', 1), ('b', 9)]] and None, len(packs), get('a'), get('b'), get('c'), get('z')] == [None, 2, 2, 9, 1, None]",
    "probabilistic-structures": "[[add(f'guest {i}') for i in range(100)] and None, all(maybe(f'guest {i}') for i in range(100)), 0 < sum(maybe(f'other {i}') for i in range(1000)) < 20, len(list(places('x')))] == [None, True, True, 7]",
    "clocks-ordering": "(lambda a, b: [a.write(), a.write(), b.read(2), b.write(), a.read(1), a.write()] == [1, 2, None, 3, None, 3])(Node(), Node())",
    "gossip-membership": "(lambda n, m: [one_round('a', n, ['b', 'c', 'd', 'e']), n, len(sent), hear(m, {'b': 5, 'c': 2}), m, last_news] == [None, {'a': 4}, 3, None, {'b': 5, 'c': 2}, {'b': 99}])({'a': 3}, {'b': 4, 'c': 2})",
    "distributed-locks": "(lambda p: [p.write(33, 'a'), p.write(34, 'b'), p.write(33, 'c'), p.write(34, 'd'), p.text] == ['written', 'written', 'too old', 'written', 'd'])(Notebook())",
    "stream-processing": "[take(5), take(70), take(20), take(91), closed, take(50), dict(boxes)] == [None, None, None, None, {0: 2}, 'too late', {1: 2}]",
    "geospatial-indexing": "[closest(9, 5, 1), closest(9, 5, 5), square(9, 5)] == [[(11, 5)], [(11, 5), (4, 5)], (0, 0)]",
    "authn-authz": "(lambda W: [get_order(1, None), get_order(1, W('acme')) is orders[1], get_order(1, W('other')), get_order(9, W('acme'))] == [401, True, 404, 404])(lambda c: type('W', (), {'company': c})())",
    "encryption-secrets": "[save('ana', 'cat'), save('leo', 'cat'), is_right('ana', 'cat'), is_right('ana', 'dog'), table['ana'][1] != table['leo'][1]] == [None, None, True, False, True]",
    "deployment-strategies": "[0 <= number('ana', 'new') < 100, sum(is_on('new', f'p{i}') for i in range(2000)) in range(60, 141), look('new', 3, 2), level['new'], look('new', 5, 2), level['new'], is_on('new', 'ana')] == [True, True, 'go on', 5, 'back', 0, False]",
    caching: "[get('a'), get('a'), reads, cache.d] == ['A', 'A', ['a'], {'a': 'A'}]",
    "queues-streams": "(lambda Q, M, aside: [work(Q([M(1, 1)]), aside), work(Q([M(2, 4)]), aside), made, len(aside.t)] == [None, None, [1], 1])(lambda ms: type('Q', (), {'take': lambda s, hide: ms.pop(0), 'done': lambda s, m: None})(), lambda n, t: type('M', (), {'n': n, 'tries': t})(), type('A', (), {'t': [], 'put': lambda s, m: s.t.append(m)})())",
    idempotency: "[refund('k1', 812, 40), refund('k1', 812, 40), db.money] == ['refunded', 'refunded', [(812, 40)]]",
    "retries-backoff": "[call(shaky), naps] == ['ok', [1.0, 2.0]]",
    "rate-limiting": "(lambda c: [allow(c, 6, 0), allow(c, 6, 0), allow(c, 6, 1), c.left, allow(c, 1, 1000), c.left] == [True, False, True, 0, True, 9])(type('C', (), {'at': 0, 'rate': 2, 'room': 10, 'left': 10})())",
    "backpressure-load-shedding": "(lambda J, line: [enter(line, J(5)), enter([0] * 200, J(5)), work(line, 3), work([J(5)], 9)] == ['in line', '503: try later', 'done', 'too late'])(lambda u: type('J', (), {'until': u, 'do': lambda s: 'done'})(), [])",
    "load-balancing": "(lambda C: choose([C(9, 0), C(0, 3), C(0, 1)]).waiting == 1)(lambda e, w: type('C', (), {'errors': e, 'waiting': w})())",
    slos: "left(0.995, 1_000_000, 170) == 4830",
    "disaster-recovery": "(lambda T: [rehearse(T([]), 50), rehearse(T([40]), 50), rehearse(T([10]), 50)] == [\"ALARM: it's empty\", 'fine', 'ALARM: 40 h behind'])(lambda ts: type('T', (), {'orders': [type('O', (), {'time': t})() for t in ts]})())",
    microservices: "(lambda T: [summary(T('hi')), summary(T('long'))] == ['HI', 'No summary for now'])(lambda x: type('T', (), {'text': x})())",
    observability: "json.loads(lines[0]) == {'trace_id': 'a3f9', 'what': 'pay', 'customer': 812, 'seconds': 9.0, 'ok': False}",
    "multi-tenancy": "[save('bank', 1), save('bakery', 2), stores] == [None, None, {'europe-own': [('bank', 1)], 'shared': [('bakery', 2)]}]",
    "api-design": "(lambda jobs, line: [ask_for('x', jobs, line), how_is(1, jobs), how_is(2, jobs), line] == [(202, '/jobs/1'), (200, 'working'), (404, 'no such job'), [(1, 'x')]])({}, [])",
    "cap-pacelc": "(lambda C: [read('photo', [C(1, 'old', False), C(2, 'new', True)]), read('permission', [C(1, 'yes', True), C(2, 'no', True), C(1, 'yes', False)]), read('permission', [C(1, 'yes', True), C(2, 'no', False), C(1, 'yes', False)])] == ['old', 'no', 'no'])(lambda v, x, ok: type('C', (), {'version': v, 'value': x, 'answers': lambda s: ok})())",
    "consistency-models": "(lambda main, slow: [save('ana', 'hi', main), read('ana', [slow], main), read('leo', [slow], main)] == [None, ['hi'], []])(type('M', (), {'t': [], 'add': lambda s, x: s.t.append(x) or len(s.t), 'all': lambda s: s.t})(), type('S', (), {'position': 0, 'all': lambda s: []})())",
    replication: "(lambda C: [save('cup', [], [C(0), C(1)], 1), save('cup', [], [C(0), C(1)], 2), save('cup', [], [C(1), C(1)], 2)] == ['noted', 'not sure', 'noted'])(lambda ok: type('C', (), {'send': lambda s, o: ok})())",
    sharding: "[drawer('leo', 1) == drawer('leo', 2), len({f'ana#{o % 3}' for o in (71, 72, 73)}), 71 % 3, 72 % 3] == [True, 3, 2, 0]",
    "consistent-hashing": "[len(ring), who('Mia') == who('Mia'), {who(f'chat {k}') for k in range(200)} == set(machines), sorted(ring) == ring] == [300, True, True, True]",
    consensus: "(lambda M: [decide('x', [M(1), M(1), M(0), M(0)]), decide('x', [M(1), M(0), M(0), M(0)]), decide('x', [M(1), M(0)]), decide('x', [M(1), M(0), M(0)])] == [True, False, True, False])(lambda ok: type('M', (), {'store': lambda s, t, e: ok})())",
    "event-driven": "[left, apply(10, ('went out', 4)), apply(10, ('note', 4))] == [45, 6, 10]",
    "sagas-outbox": "[seen[:], saga([(lambda: True, lambda: seen.append('flight')), (lambda: True, lambda: seen.append('hotel')), (lambda: False, None)]), seen, saga([(lambda: True, None)])] == [['flight'], 'cancelled', ['flight', 'hotel', 'flight'], 'done']",
    "schema-migrations": "(lambda R, T: [copy_old(t := T([R(k) for k in range(1, 26)]), 10), {r.full_name for r in t.rows}, t.saved] == [None, {'ana'}, 3])(lambda k: type('R', (), {'id': k, 'name': 'ana', 'full_name': None})(), lambda rows: type('T', (), {'rows': rows, 'saved': 0, 'after': lambda s, last, n: [r for r in s.rows if r.id > last][:n], 'save': lambda s, r: setattr(s, 'saved', s.saved + 1)})())",
    "ml-lifecycle": "[ship(new, old), ship(old, old), ship({**new, 'new people': 83.5}, old)] == ['no: new people', 'yes', 'yes']",
    llmops: "[changed(today, new), changed(today, today)] == [['prompt'], []]",
    "feature-store": "[as_of(kitchen, now=t) for t in (690, 800, 700, 600, 500)] == [18, None, 25, 12, None]",
    "training-serving-skew": "[differ(studied, in_app), differ(studied, studied), sum(studied) / 5, sum(in_app) / 5] == [0.8, 0, 5, 5]",
    drift: "[round(psi(year, week), 2), psi(year, year), psi([0.5, 0.5], [1, 0]) > 0.25] == [0.13, 0, True]",
    "model-registry": "[serving('production'), promote('production', 99), promote('production', 13, passed=False), serving('production'), promote('production', 13), serving('production')] == ['b.bin', None, None, 'b.bin', None, 'a.bin']",
    "experiment-tracking": "[changed(*log), changed(log[0], log[0])] == [['data', 'mark'], []]",
    "ml-monitoring": "[alarm(day, 'country', 0.01), len(day), empty(day, 'country'), alarm(day[:82], 'country', 0.01)] == [True, 100, 0.18, False]",
    "batch-vs-realtime": "(lambda late: [page('ana', {'ana': ['tent', 'lamp']}, late), page('leo', {}, late), page('ana', {'ana': ['tent', 'lamp']}, lambda u, o, l: o[::-1])] == [['tent', 'lamp'], POPULAR, ['lamp', 'tent']])(lambda u, o, l: (_ for _ in ()).throw(TimeoutError()))",
    recsys: "page({'a1': 9, 'a2': 8, 'a3': 7, 'a4': 6, 'a5': 5, 'b1': 4, 'c1': 3, 'd1': 2}, {v: v[0] for v in 'a1 a2 a3 a4 a5 b1 c1 d1'.split()}) == ['a1', 'a2', 'b1', 'c1']",
    "data-platform": "[broken(page), broken({'title': 'x', 'price': 1.0, 'archived': False}), broken({**page, 'price': '9'})] == ['archived', None, 'price']",
    "ml-fundamentals": "[miss(by_heart, known), round(miss(by_heart, new), 1), round(miss(rule, new), 1), miss(rule, known) > 0] == [0, 4.3, 0.5, True]",
    "gradient-descent": "[round(train(0.01), 2), round(train(0.1), 6), round(train(0.25))] == [3.44, 4.0, -1257]",
    regularization: "[best_night(marks, k) for k in (1, 2, 5)] == [3, 6, 6]",
    "neural-networks": "(lambda w: [round(x, 2) for x in w] == [2.98, 0.38] and round(w[1] * w[0] * 2, 1) == 2.3)(step(3, 0.5)) and step(-1, 1) == (-1, 1)",
    gbdt: "[round(x) for x in guess] == [690, 690, 507, 507, 507]",
    "feature-engineering": "[last_24h('A', 26), last_24h('A', 5), last_24h('B', 40)] == [2, 0, 1] and sum(c == 'A' and h >= 2 for c, h in buys) == 4",
    "imbalance-calibration": "[cut(1, 4), round(cut(5, 100), 3), round(undo(0.17, 0.05), 2), undo(0.3, 1)] == [0.2, 0.048, 0.01, 0.3]",
    "learning-to-rank": "[ndcg([3, 1, 0]), round(ndcg([0, 3, 1]), 2), round(ndcg([1, 0, 4]), 3)] == [1.0, 0.64, 0.544]",
    bandits: "(lambda n: 0.13 < n < 0.22)(sum(choose([30, 1], [10, 1]) for _ in range(4000)) / 4000)",
    "computer-vision": "slide([[0, 0, 1, 1]] * 4, [[-1, 1, 0]] * 3) == [[0, 3], [0, 3]]",
    "contrastive-learning": "[round(penalty([0.9, 0.2, 0.1], 0), 3), round(penalty([0.9, 0.8, 0.1], 0), 2)] == [0.001, 0.31]",
    "diffusion-models": "dirty([1, 0], [5, 7], 0) == [1, 0] and [round(x, 6) for x in dirty([1, 0], [5, 7], 1)] == [5, 7] and penalty([1, 2], [1, 4]) == 2",
    "human-eval": "round(kappa([1, 1, 1, 0, 1, 0], [0, 1, 0, 0, 0, 0]), 2) == 0.18 and kappa([1, 0], [1, 0]) == 1",
    groundedness: "check('a b c', ['a', 'z', 'b', 'c'], lambda d, x: x in d) == (0.75, ['z']) and check('a', [], None) == (None, [])",
    "agent-evals": "[grade(1, 1, ['check who it is', 'pay']), grade(1, 1, ['pay', 'check who it is']), grade(0, 1, []), grade(1, 1, ['look'])] == ['Pass', 'It broke a rule', \"It didn't get there\", 'Pass']",
    "ab-testing": "sign('Ana') == sign('Ana') and abs([sign(str(k)) for k in range(4000)].count('B') - 2000) < 120 and any(sign(str(k)) != sign(str(k), 'other') for k in range(20))",
    benchmarks: "(lambda q: leaked(q, 'so ' + q.upper() + ' yes') and not leaked(q, q.replace('w6', 'zz')) and not leaked('too short', 'too short'))(' '.join(f'w{k}' for k in range(13)))",
    "eval-ci": "may_enter(was, now) == 'No: refunds -21' and may_enter(was, {'prices': 87, 'refunds': 92}) == 'Yes' and may_enter(was, {'prices': 86, 'refunds': 99}) == 'No: prices -4'",
    "prompt-management": "(lambda a, b: (a, b, clip.update(production=a), ask('production', 'hi', lambda *x: x), clip.update(production=b), ask('production', 'hi', lambda *x: x)[1]))(save('one', 'm', 0), save('two', 'm', 0)) == (1, 2, None, (('one', 'm', 0, 'hi'), 1), None, 2)",
    "self-consistency": "vote(['$42', '38', '42.00', '$42 ']) == (42.0, 0.75)",
    "prompt-optimization": "best(['bad', 'good', 'also good'], [(1, 2), (2, 4)], lambda p, q: q * 2 if 'good' in p else q) == ('good', 1.0)",
    "judge-calibration": "round(really(0.12, 0.90, 0.95), 2) == 0.08 and [right([1, 1, 0, 0, 0], [1, 0, 0, 0, 1], k) for k in (1, 0)] == [1 / 2, 2 / 3]",
    "agent-reliability": 'guard(["a", "b", "a", "c", "a", "d"]) == "repeats itself" and guard(range(99)) == "out of steps" and guard(["a", "b", "a"]) == "finished"',
    "hash-maps": "two_sum([8, 3, 5, 11, 4], 15) == (3, 4) and two_sum([5, 1], 10) is None",
    "prefix-sums": "build([3, 6, 2, 9, 4]) == [0, 3, 9, 11, 20, 24] and stretch(build([3, 6, 2, 9, 4]), 2, 4) == 11",
    "two-pointers": "pair_with_sum([5, 12, 18, 22, 32, 41], 50) == (2, 4)",
    "binary-search": "[first_at_least([4, 9, 18, 31, 47, 61, 83], x) for x in (4, 47, 48, 99)] == [0, 4, 5, 7]",
    "linked-lists": "(lambda h: [h.val, h.next.val, h.next.next.val, h.next.next.next])(reverse(N(1, N(2, N(3))))) == [3, 2, 1, None] and reverse(None) is None",
    "binary-trees": "count(N(8, left=N(3, left=N(1), right=N(6)), right=N(10, left=N(9), right=N(14)))) == 7",
    "monotonic-stack": "days_to_warmer([73, 71, 69, 72, 76]) == [4, 2, 1, 1, 0]",
    "heaps-top-k": "sorted(top_k([62, 80, 45, 71, 90, 58], 3)) == [71, 80, 90]",
    tokens: "month(2700, 0, 500_000) == 3375 and month(0, 1, 1) == 4 * month(1, 0, 1)",
    embeddings: "abs(alike(question, laptop) - 0.96) < 1e-9 and abs(alike(question, password)) < 1e-9 and all(abs(alike(a, a) - 1) < 1e-9 for a in (question, laptop, password))",
    transformer: "(lambda B, M: next_token([1], M()))(None, type('M', (), {'embed': lambda s, t: 1, 'blocks': [type('B', (), {'look': lambda s, x: 2 * x, 'think': lambda s, x: x})()] * 2, 'scores': lambda s, x: x, 'pick': lambda s, x: x})) == 36",
    attention: "[round(x, 2) for x in percents([2, 1, 0])] == [.67, .24, .09] and mix([.5, .5], [2, 4]) == 3",
    "context-window": "chat_tokens(3000, 600, 40) == 612000 and 3.4 < chat_tokens(3000, 600, 80) / 612000 < 4",
    sampling: "chances([4, 3, 2, 0.5], 1) == [65, 24, 9, 2] and chances([4, 3, 2, 0.5], 0.2) == [99, 1, 0, 0]",
    "kv-cache": "tokens_read(4, 3, False) == 15 and tokens_read(4, 3, True) == 6 and tokens_read(2000, 300, False) == 644850 and tokens_read(2000, 300, True) == 2299",
    "llm-training-pipeline": "[reward(t, '3/4') for t in tries] == [0, 1]",
    hallucinations: "is_real('within 30 days', policy) and not is_real('shipping is free', policy)",
    "prompt-anatomy": "(lambda m: [x['role'] for x in m] == ['system', 'user'] and m[1]['content'].endswith('</contract>\\n\\nQ') and m[0]['content'] == RULES)(build('C', 'Q'))",
    "few-shot": "build('R', [('a', 'x'), ('b', 'y')], 'm') == [('system', 'R'), ('user', 'a'), ('assistant', 'x'), ('user', 'b'), ('assistant', 'y'), ('user', 'm')]",
    "chain-of-thought": "only_answer('<steps>1</steps><answer>$120</answer>') == '$120' and only_answer('no tag') is None",
    "structured-outputs": "fits('true', '{\"paid\": ', forms) and not fits('maybe', '{\"paid\": ', forms)",
    "prompt-patterns": "(lambda p: p.index('<data>D') < p.index('<sample>E') < p.index('Task: T') < p.index('Why: W') < p.index('S'))(brief('D', 'E', 'T', 'W', 'zS'))",
    "prompt-caching": "cost(2, False) == 2 and cost(2, True) == 1.35 and cost(1, True) == 1.25",
    "context-rot": "edges([1, 2, 3, 4, 5, 6]) == [1, 3, 5, 6, 4, 2] and edges([1, 2, 3]) == [1, 3, 2]",
    rag: "answer('Q', lambda q: ['[1] a', '[2] b'], lambda p: p) == 'Answer only from the sources.\\n[1] a\\n[2] b\\nQuestion: Q'",
    "document-parsing": "read([(5, 1, 'c'), (1, 1, 'a'), (5, 2, 'd'), (1, 2, 'b')], 3) == 'a b c d'",
    chunking: "cut(['a', 'b', 'c', 'd', 'e'], 3, 1) == [['a', 'b', 'c'], ['c', 'd', 'e']] and cut(['a'], 3, 1) == [['a']] and cut(list('abcdef'), 4, 1) == [list('abcd'), list('def')]",
    "embedding-models": "recall({'q1': ['a', 'b'], 'q2': ['c', 'd']}, {'q1': 'b', 'q2': 'x'}) == 0.5 and recall({'q1': ['a', 'b']}, {'q1': 'b'}, 1) == 0",
    bm25: "index['e-1043'] == {1} and index['error'] == {1, 2} and index['nothing'] == set()",
    "hybrid-search": "[round(points(p), 3) for p in ([1], [3, 3], [1, 1])] == [0.016, 0.032, 0.033]",
    reranking: "shared(q, 'cancel and lose my data') == shared(q, 'cancel and keep my data') == 3",
    "permission-aware-retrieval": "ask({'groups': {'eng'}}, 'q', lambda q, ok: [p['id'] for p in [{'id': 1, 'groups': {'hr'}}, {'id': 2, 'groups': {'eng', 'all'}}] if ok(p)]) == [2]",
    "intervals": "merge([[8, 10], [2, 6], [9, 12], [1, 3]]) == [[1, 6], [8, 12]] and merge([[1, 9], [4, 5]]) == [[1, 9]]",
  };
  it.each(Object.entries(CHECKS))("%s", (id, check) => {
    const code = shows(id, "code").filter((x) => x.lang === "python").map((x) => x.source).join("\n");
    expect(py.runPython(`${NODE}${BEFORE[id] ?? ""}${code}\n${check}`, { globals: py.globals.get("dict")() })).toBe(true);
  });
});
