// The small models behind the lesson games: pure, so the tests can replay what a lesson shows.
import { mulberry32 } from "./practice/rng";

/** How often each pair of neighbours appears, most frequent first (ties: first seen). */
export function pairCounts(words: string[][]): [string, string, number][] {
  const seen = new Map<string, [string, string, number]>();
  for (const w of words) for (let i = 0; i + 1 < w.length; i++) {
    const key = `${w[i]} ${w[i + 1]}`, p = seen.get(key);
    if (p) p[2]++; else seen.set(key, [w[i], w[i + 1], 1]);
  }
  return [...seen.values()].sort((a, b) => b[2] - a[2]);
}

/** One byte-pair-encoding merge, left to right. */
export function mergePair(word: string[], a: string, b: string): string[] {
  const out: string[] = [];
  for (let i = 0; i < word.length; i++) if (word[i] === a && word[i + 1] === b) { out.push(a + b); i++; } else out.push(word[i]);
  return out;
}

/** The `n` points closest to point `i`, nearest first. */
export function nearest(points: { x: number; y: number }[], i: number, n: number): number[] {
  const d = (k: number) => Math.hypot(points[k].x - points[i].x, points[k].y - points[i].y);
  return points.map((_, k) => k).filter((k) => k !== i).sort((a, b) => d(a) - d(b)).slice(0, n);
}

/** Scores → probabilities. A low temperature sharpens them, a high one spreads them. */
export function chances(scores: number[], temperature = 1): number[] {
  const top = Math.max(...scores), e = scores.map((s) => Math.exp((s - top) / temperature)), sum = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / sum);
}

/** Top-p: keep the most likely ones until they add up to p, then share the rest among them. */
export function topP(probs: number[], p: number): number[] {
  const order = probs.map((_, k) => k).sort((a, b) => probs[b] - probs[a]);
  const keep = new Set<number>(); let sum = 0;
  for (const k of order) { if (sum >= p - 1e-9) break; keep.add(k); sum += probs[k]; }
  return probs.map((x, k) => (keep.has(k) ? x / sum : 0));
}

/** `n` picks at random, the same ones for the same seed. */
export function picks(probs: number[], n: number, seed: number): number[] {
  const rnd = mulberry32(seed);
  return Array.from({ length: n }, () => { let r = rnd(); const k = probs.findIndex((p) => (r -= p) < 0); return k < 0 ? probs.indexOf(Math.max(...probs)) : k; });
}

/** A saved start is reused only up to the first block that changes. */
export function reused(blocks: { tokens: number; changes?: boolean }[]): number {
  const cut = blocks.findIndex((b) => b.changes);
  return blocks.slice(0, cut < 0 ? undefined : cut).reduce((a, b) => a + b.tokens, 0);
}

/** How many of the words you remember from the start, the middle and the end of a list. */
export function remembered(n: number, chosen: number[]): number[] {
  const third = n / 3;
  return [0, 1, 2].map((k) => chosen.filter((i) => i < n && Math.floor(i / third) === k).length);
}

// ---- Search (the RAG lessons) ----

const COMMON = new Set(
  "a an and are as at be can do does for from how i in is it my of on or that the this to was what when where which who will with you your al con como cual cuando cuantos de del donde el en es esta hay la las lo los me mi mis para por que quien se su sus te tu tus un una y".split(" "),
);
const WORD = /[\p{L}\p{N}]+(?:[-_.][\p{L}\p{N}]+)*/gu;
const plain = (w: string) => w.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** The words of a text a search would keep: no accents, no capitals, no filler. A code stays whole. */
export const terms = (text: string): string[] => (text.match(WORD) ?? []).map(plain).filter((w) => !COMMON.has(w));

/** The text cut into pieces, telling which ones are words of the search. */
export function marked(text: string, query: string): { text: string; hit: boolean }[] {
  const want = new Set(terms(query)), out: { text: string; hit: boolean }[] = []; let at = 0;
  for (const m of text.matchAll(WORD)) if (want.has(plain(m[0]))) {
    if (m.index > at) out.push({ text: text.slice(at, m.index), hit: false });
    out.push({ text: m[0], hit: true }); at = m.index + m[0].length;
  }
  return at < text.length ? [...out, { text: text.slice(at), hit: false }] : out;
}

/** Points for one word that appears `tf` times in a text `len` words long (BM25 without the rarity). */
export const repeats = (tf: number, len = 1, average = 1, k1 = 1.2, b = 0.75) => (tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * len) / average));

/** BM25 with Lucene's rarity: rare words count more, repeats less each time, long texts a bit less. */
export function bm25(docs: string[], query: string): number[] {
  const bags = docs.map(terms), n = docs.length, average = bags.reduce((a, b) => a + b.length, 0) / n;
  return bags.map((bag) => [...new Set(terms(query))].reduce((sum, w) => {
    const tf = bag.filter((x) => x === w).length, df = bags.filter((x) => x.includes(w)).length;
    return tf ? sum + Math.log(1 + (n - df + 0.5) / (df + 0.5)) * repeats(tf, bag.length, average) : sum;
  }, 0));
}

/** The positions that scored something, best first (ties: as they came). */
export const ranking = (scores: number[]): number[] => scores.map((_, k) => k).filter((k) => scores[k] > 0).sort((a, b) => scores[b] - scores[a]);

/** Reciprocal rank fusion: each list gives 1 / (60 + place). */
export function rrf(lists: number[][], n: number, k = 60): number[] {
  const out = Array<number>(n).fill(0);
  for (const l of lists) l.forEach((d, i) => { out[d] += 1 / (k + i + 1); });
  return out;
}

/** A slow, careful reader puts the first `pool` of a quick search back in order; the rest stay behind. */
export function rerank(fast: number[], careful: number[], pool: number): number[] {
  const first = ranking(fast);
  return [...first.slice(0, pool).sort((a, b) => careful[b] - careful[a]), ...first.slice(pool)];
}

/** The pieces a text ends up in, and the topics in each. `cuts[i]` = there is a cut after line i. */
export function pieces(topics: number[], cuts: boolean[]): { lines: number[]; topics: number[] }[] {
  const out: { lines: number[]; topics: number[] }[] = [{ lines: [], topics: [] }];
  topics.forEach((x, i) => {
    const p = out.at(-1)!; p.lines.push(i); if (!p.topics.includes(x)) p.topics.push(x);
    if (cuts[i] && i < topics.length - 1) out.push({ lines: [], topics: [] });
  });
  return out;
}

/** What a program gets out of a two-column page. */
export function readPage(p: { head: string; left: string[]; right: string[]; foot: string }, how: "across" | "columns" | "clean"): string {
  const body = how === "across" ? p.left.flatMap((l, i) => [l, p.right[i]]) : [...p.left, ...p.right];
  return (how === "clean" ? body : [p.head, ...body, p.foot]).join(" ");
}

/** Results in order, some not allowed. Dropped after choosing the first `keep`, or skipped before. */
export function gate(n: number, can: number[], keep: number, before: boolean): ("in" | "drop" | "skip" | "unseen")[] {
  let got = 0;
  return Array.from({ length: n }, (_, k) => {
    if (before ? got === keep : k >= keep) return "unseen";
    if (!can.includes(k)) return before ? "skip" : "drop";
    got++; return "in";
  });
}

/** What code can check about a citation: the source is there, and the sentence is in it. */
export function checkQuote(sources: { id: string; text: string }[], id: string, quote: string): "ok" | "no-source" | "no-quote" {
  const s = sources.find((x) => x.id === id);
  return !s ? "no-source" : s.text.toLowerCase().includes(quote.toLowerCase()) ? "ok" : "no-quote";
}

/** The share of runs that arrive when each step works `rate`% of the time. With `again`, code notices every failure and the step gets one more try. */
export const arrive = (rate: number, steps: number, again = false): number => (again ? 1 - (1 - rate / 100) ** 2 : rate / 100) ** steps;

/** What each action of an agent finds: it needs earlier results, and doing it twice finds nothing new. */
export function explore(needs: number[][], log: number[]): ("got" | "early" | "again")[] {
  const have = new Set<number>();
  return log.map((a) => {
    if (have.has(a)) return "again";
    if (!needs[a].every((n) => have.has(n))) return "early";
    have.add(a); return "got";
  });
}

/** The fewest actions that reach `end`: that one and everything it rests on. */
export function fewest(needs: number[][], end: number): number {
  const all = new Set([end]);
  for (const a of all) needs[a].forEach((n) => all.add(n));
  return all.size;
}

/** When each task starts and ends, one after another or all at once. A limit cuts the ones that take longer. */
export function schedule(lengths: number[], atOnce: boolean, limit = Infinity): { start: number; end: number; cut: boolean }[] {
  let now = 0;
  return lengths.map((n) => {
    const start = atOnce ? 0 : now, end = start + Math.min(n, limit);
    now = end; return { start, end, cut: n > limit };
  });
}

/** Does this vote raise the flag? */
export const flagged = (votes: boolean[], rule: "any" | "most" | "all"): boolean => {
  const n = votes.filter(Boolean).length;
  return rule === "any" ? n > 0 : rule === "all" ? n === votes.length : n > votes.length / 2;
};

/** Connectors to build: one per pair, or one per app and one per system. */
export const connectors = (apps: number, systems: number, shared: boolean): number => (shared ? apps + systems : apps * systems);

// ---- Measuring quality ----

/** `n` out of `of`, as a whole percentage. */
export const share = (n: number, of: number): number => Math.round((100 * n) / of);

/** What a filter gets right when it acts from `cut` points up: hits, everything it flagged, everything there was. */
export function atCut(items: { score: number; bad: boolean }[], cut: number): { hits: number; flagged: number; real: number } {
  const on = items.filter((x) => x.score >= cut);
  return { hits: on.filter((x) => x.bad).length, flagged: on.length, real: items.filter((x) => x.bad).length };
}

/** One measurement with `n` questions: how many come out right when each one does `rate`% of the time. */
export function sample(rate: number, n: number, seed: number): number {
  const rnd = mulberry32(seed * 7919 + n);
  return Array.from({ length: n }, rnd).filter((x) => x < rate / 100).length;
}

/** The chance that a task works in all of `k` tries, or in at least one of them. */
export const inARow = (rate: number, k: number, all: boolean): number => (all ? (rate / 100) ** k : 1 - (1 - rate / 100) ** k);

// ---- In production ----

/** Seconds until the last of `n` words, when the first one takes `first` seconds and the others come every `gap` ms. */
export const lasts = (n: number, first: number, gap: number): number => first + ((n - 1) * gap) / 1000;

/** Words on the screen `at` seconds after asking. With `whole`, nothing shows until all of them are ready. */
export function written(n: number, first: number, gap: number, at: number, whole = false): number {
  if (at + 1e-9 < (whole ? lasts(n, first, gap) : first)) return 0;
  return whole ? n : Math.min(n, 1 + Math.floor(((at - first) * 1000) / gap + 1e-6));
}

/** One number for many waits: the average, or what half (p50) or 95% (p95) of them don't go over. */
export function typical(waits: number[], by: "mean" | "p50" | "p95"): number {
  if (by === "mean") return waits.reduce((a, b) => a + b, 0) / waits.length;
  return [...waits].sort((a, b) => a - b)[Math.ceil((by === "p50" ? 0.5 : 0.95) * waits.length - 1e-9) - 1];
}

/** A word every `gap` ms, and after `lead` ms something long to read (`read` ms) in one piece or several: each piece rides with one word. */
export function stall(gap: number, read: number, pieces: number, lead: number, total: number): { ticks: number[]; blocks: [number, number][]; longest: number; first: number; lead: number } {
  const ticks: number[] = [], blocks: [number, number][] = [];
  let now = 0;
  while (now + gap <= lead) ticks.push((now += gap));
  const from = now;
  for (let k = 0; k < pieces; k++) { blocks.push([now, now + read / pieces]); ticks.push((now += read / pieces + gap)); }
  const first = now;
  while (now + gap <= total) ticks.push((now += gap));
  return { ticks, blocks, longest: Math.max(...ticks.map((x, k) => x - (ticks[k - 1] ?? 0))), first, lead: from };
}

export interface Part { tokens: number; out?: boolean }
export interface Save { part: number; by: number }

/** What each part of a request costs in a month, after some savings. Prices are per million tokens: sent, written. */
export const bill = (parts: Part[], price: [number, number], times: number, saves: Save[]): number[] =>
  parts.map((p, k) => (p.tokens * price[p.out ? 1 : 0] * times * saves.filter((x) => x.part === k).reduce((a, x) => a * x.by, 1)) / 1e6);

// ---- Security ----

/** Private data, text from strangers, a way out. */
export const LEGS = 3;

/** Which of the three legs these tools bring, all of them together. */
export const legs = (tools: { has: number[] }[], on: number[]): boolean[] => Array.from({ length: LEGS }, (_, k) => on.some((i) => tools[i].has.includes(k)));

export const DISGUISES = ["plain", "numbers", "dots", "base64", "story"] as const;
export type Disguise = (typeof DISGUISES)[number];

const NUMBERS: Record<string, string> = { a: "4", e: "3", i: "1", o: "0" };

/** The same request, dressed up. A story is written by hand, so it isn't one of these. */
export function disguise(text: string, how: Exclude<Disguise, "story">): string {
  if (how === "numbers") return text.replace(/[aeio]/gi, (x) => NUMBERS[x.toLowerCase()]);
  if (how === "dots") return text.split(" ").map((w) => (w.length > 3 ? [...w].join(".") : w)).join(" ");
  if (how === "base64") return btoa(String.fromCharCode(...new TextEncoder().encode(text)));
  return text;
}

/** A filter that looks for one word, capitals or not. */
export const blocked = (text: string, word: string): boolean => text.toLowerCase().includes(word.toLowerCase());

export interface Said { text: string; as?: string }

/** A ticket for each piece that points to a person, and the vault that knows whose it is. */
export function cover(parts: Said[]): { tickets: (string | null)[]; vault: Record<string, string> } {
  const vault: Record<string, string> = {};
  const tickets = parts.map((x) => { if (!x.as) return null; const t = `[${x.as}_${Object.keys(vault).length}]`; vault[t] = x.text; return t; });
  return { tickets, vault };
}

/** Put the real values back where the tickets are. */
export const giveBack = (text: string, vault: Record<string, string>): string => Object.entries(vault).reduce((a, [ticket, value]) => a.replaceAll(ticket, value), text);

// ---- The whole picture ----

/** A sum in steps: the total after each line. With `up`, the last one is rounded up (nobody buys half a pizza). */
export function napkin(lines: { op?: "×" | "÷"; n: number }[], up = false): number[] {
  const out: number[] = [];
  for (const { op, n } of lines) out.push(op === "×" ? out.at(-1)! * n : op === "÷" ? out.at(-1)! / n : n);
  return up ? [...out.slice(0, -1), Math.ceil(out.at(-1)! - 1e-9)] : out;
}

/** How often it's right (%), how long the slow ones wait (s), what 1,000 questions cost ($). */
export interface Setup { quality: number; wait: number; cost: number }

/** The ones that meet both minimums, and the cheapest of them. */
export function choose(options: Setup[], quality: number, wait: number): { pass: number[]; best: number | null } {
  const pass = options.flatMap((x, k) => (x.quality >= quality && x.wait <= wait ? [k] : []));
  return { pass, best: pass.length ? pass.reduce((a, b) => (options[b].cost < options[a].cost ? b : a)) : null };
}

/** For each one, the cheapest that is as good or better in all three (and better in one), if there is any. */
export const beaten = (options: Setup[]): (number | null)[] =>
  options.map((x) => {
    const by = options.flatMap((y, k) => (y.quality >= x.quality && y.wait <= x.wait && y.cost <= x.cost && (y.quality > x.quality || y.wait < x.wait || y.cost < x.cost) ? [k] : []));
    return by.length ? by.reduce((a, b) => (options[b].cost < options[a].cost ? b : a)) : null;
  });

// ---- Choosing a model and making it yours ----

/** Notes before the answer, with room for `room` lines: none at all, cut half-way (no answer), or finished. */
export const scribble = (notes: number, room: number): { lines: number; state: "quick" | "cut" | "done" } =>
  ({ lines: Math.min(notes, room), state: !room ? "quick" : room < notes ? "cut" : "done" });

/** 3 × 5 letters: each digit is a row, its three bits the dots. */
const FONT: Record<string, string> = {
  A: "25755", B: "65656", C: "34443", D: "65556", E: "74647", F: "74644", G: "34553", H: "55755", I: "72227", J: "11152", K: "55655", L: "44447", M: "57755",
  N: "65555", O: "25552", P: "65644", Q: "25563", R: "65655", S: "34216", T: "72222", U: "55557", V: "55552", W: "55775", X: "55255", Y: "55222", Z: "71247",
  0: "75557", 1: "26227", 2: "61247", 3: "61216", 4: "55711", 5: "74616", 6: "34652", 7: "71122", 8: "75757", 9: "25316", " ": "00000",
};
/** A line on the receipt: its strokes are `scale` dots thick. */
export interface Printed { text: string; scale: number }
export interface Printout { w: number; dots: number[][]; at: { y: number; h: number; scale: number }[] }

/** The receipt, dot by dot (1 is ink): 64 × 48, one line under the other, each starting where it can be shrunk cleanly. */
export function layout(prints: Printed[]): Printout {
  const w = 64, dots = Array.from({ length: 48 }, () => Array<number>(w).fill(0)), at: Printout["at"] = [];
  let y = 0;
  for (const { text, scale } of prints) {
    y = Math.ceil((y + 2) / scale) * scale; at.push({ y, h: 5 * scale, scale });
    [...text].forEach((c, k) => { for (let r = 0; r < 5 * scale; r++) for (let q = 0; q < 3 * scale; q++) { const x = 4 * k * scale + q; if (x < w && Number(FONT[c][Math.floor(r / scale)]) & (4 >> Math.floor(q / scale))) dots[y + r][x] = 1; } });
    y += 5 * scale;
  }
  return { w, dots, at };
}

/** Every `by` × `by` dots become one, with their average ink. */
export const shrink = ({ dots, w }: Printout, by: number): number[][] =>
  Array.from({ length: Math.ceil(dots.length / by) }, (_, y) => Array.from({ length: Math.ceil(w / by) }, (_, x) => { let ink = 0; for (let r = 0; r < by; r++) for (let q = 0; q < by; q++) ink += dots[y * by + r]?.[x * by + q] ?? 0; return ink / by ** 2; }));

/** What it costs to send (squares of 8 × 8 dots) and which lines survive: those with strokes at least as thick as a new dot. */
export function send(img: Printout, by: number, crop?: number): { squares: number; reads: boolean[] } {
  const count = (w: number, h: number) => Math.ceil(w / 8) * Math.ceil(h / 8);
  return { squares: count(img.w / by, img.dots.length / by) + (crop === undefined ? 0 : count(img.w, img.at[crop].h)), reads: img.at.map((x, k) => x.scale >= by || k === crop) };
}

/** The habits that more than half of the examples have. */
export const imitate = (examples: number[][], habits: number): number[] =>
  Array.from({ length: habits }, (_, h) => h).filter((h) => examples.filter((x) => x.includes(h)).length * 2 > examples.length);

/** The table that comes out of a column and a row: each cell, one times the other. */
export const outer = (side: number[], top: number[]): number[][] => side.map((a) => top.map((b) => a * b));

/** `n` messages, each with one option of every ingredient at random: which ones, and how many are different. */
export function brew(sizes: number[], n: number): { made: number[][]; different: number } {
  const rnd = mulberry32(11), made = Array.from({ length: n }, () => sizes.map((k) => { const r = rnd(); return Math.floor(r * k); }));
  return { made, different: new Set(made.map((x) => x.join("-"))).size };
}

// ---- Searching your documents, in depth ----

export interface Spot { x: number; y: number }
const apart = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
const closestTo = (target: Spot, points: Spot[], among = points.map((_, k) => k)): number[] => [...among].sort((a, b) => apart(points[a], target) - apart(points[b], target));

/** Look for the point closest to the target without looking at them all: open the closest one you know, meet its neighbours, and keep only the
 *  `keep` closest in mind; stop when all of those are open. It's how an HNSW index searches its lowest floor. */
export function hop(points: Spot[], links: [number, number][], start: number, target: Spot, keep: number): { opened: number[]; met: number[][]; best: number } {
  const opened: number[] = [], met = [[start]], known = new Set([start]);
  let mind = [start];
  for (let next: number | undefined = start; next !== undefined; next = mind.find((k) => !opened.includes(k))) {
    const at = next, fresh = links.flatMap(([a, b]) => (a === at ? [b] : b === at ? [a] : [])).filter((k) => !known.has(k));
    opened.push(at); met.push(fresh); fresh.forEach((k) => known.add(k));
    mind = closestTo(target, points, [...mind, ...fresh]).slice(0, keep);
  }
  return { opened, met, best: mind[0] };
}

/** Points split into zones, each around its centre: open only the `open` zones closest to the target and look at what's inside (an IVF index). */
export function zones(points: Spot[], centers: Spot[], target: Spot, open: number): { opened: number[]; seen: number[]; best: number } {
  const opened = closestTo(target, centers).slice(0, open), seen = points.flatMap((p, k) => (opened.includes(closestTo(p, centers)[0]) ? [k] : []));
  return { opened, seen, best: closestTo(target, points, seen)[0] };
}

/** The closest of all, comparing with every one. */
export const truly = (points: Spot[], target: Spot): number => closestTo(target, points)[0];

/** The border of a zone on a 10 × 10 map: what's closer to its centre than to any other. */
export function border(centers: Spot[], k: number): Spot[] {
  let shape: Spot[] = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }];
  const a = centers[k];
  for (const c of centers) if (c !== a) {
    const side = (p: Spot) => (p.x - (a.x + c.x) / 2) * (c.x - a.x) + (p.y - (a.y + c.y) / 2) * (c.y - a.y); // over 0: closer to the other
    shape = shape.flatMap((p, i) => { const q = shape[(i + 1) % shape.length], u = side(p), v = side(q), f = u / (u - v); return [...(u <= 0 ? [p] : []), ...(u * v < 0 ? [{ x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f }] : [])]; });
  }
  return shape;
}

/** The place where the right document came out for each question (0: it didn't): how many were found, how many the model reads, and the average of 1 / place (MRR). */
export const grade = (places: number[], reads: number): { found: number; read: number; mrr: number } =>
  ({ found: places.filter((p) => p > 0).length, read: places.filter((p) => p > 0 && p <= reads).length, mrr: places.reduce((a, p) => a + (p ? 1 / p : 0), 0) / places.length });

/** The shortest way from one name to another through the links, if there is one. */
export function route(links: [number, number][], from: number, to: number): number[] | null {
  const ways = [[from]], been = new Set([from]);
  for (const way of ways) {
    const at = way.at(-1)!;
    if (at === to) return way;
    for (const [a, b] of links) { const next = a === at ? b : b === at ? a : null; if (next !== null && !been.has(next)) { been.add(next); ways.push([...way, next]); } }
  }
  return null;
}

/** Word by word: for each word of the question, its best match in the text; and all of them added up (MaxSim). */
export function wordByWord(close: number[][]): { best: number[]; total: number } {
  return { best: close.map((r) => r.indexOf(Math.max(...r))), total: close.reduce((a, r) => a + Math.max(...r), 0) };
}

export type Sync = "none" | "all" | "changed" | "both";
/** A copy of some pages after one way of bringing it up to date: how each page is left, and how many pieces had to be done again. */
export function resync(pages: { pieces: number; touched: number; gone?: boolean }[], how: Sync): { state: ("same" | "new" | "old" | "ghost" | "out")[]; redone: number } {
  return {
    state: pages.map((p) => (p.gone ? (how === "all" || how === "both" ? "out" : "ghost") : !p.touched ? "same" : how === "none" ? "old" : "new")),
    redone: pages.reduce((a, p) => a + (p.gone || how === "none" ? 0 : how === "all" ? p.pieces : p.touched), 0),
  };
}

// ---------- Several steps, several agents

/** What's on the table for one step of the work: what's missing, what's in the way, and whether it fits. */
export function onTable(papers: { size: number }[], on: number[], needs: number[], room: number): { used: number; fits: boolean; missing: number[]; extra: number[] } {
  const used = on.reduce((a, k) => a + papers[k].size, 0);
  return { used, fits: used <= room, missing: needs.filter((k) => !on.includes(k)), extra: on.filter((k) => !needs.includes(k)) };
}

/** A list of tasks against what the job really needed. */
export const crew = (needs: number[], plan: number[]): { done: number[]; wasted: number[]; missing: number[] } =>
  ({ done: plan.filter((k) => needs.includes(k)), wasted: plan.filter((k) => !needs.includes(k)), missing: needs.filter((k) => !plan.includes(k)) });

export interface Demand { max?: number; has?: string; not?: string }
/** Does a text meet a demand that a program can check? Case doesn't count. */
export function meets(text: string, d: Demand): boolean {
  const low = text.toLowerCase();
  return (d.max === undefined || text.length <= d.max) && (!d.has || low.includes(d.has.toLowerCase())) && (!d.not || !low.includes(d.not.toLowerCase()));
}
/** The draft that meets the most demands; between two equals, the first one. */
export const bestDraft = (drafts: string[], ds: Demand[]): number => { const n = drafts.map((x) => ds.filter((d) => meets(x, d)).length); return n.indexOf(Math.max(...n)); };

export type Turn = "on" | "again" | "change";
/** A plan of `n` steps where step `breaks` turns out to be impossible, and `rest` is what would have to be done instead from there. Everything that gets done, in order. */
export function replan(n: number, breaks: number, rest: number, how: Turn): { log: { step: number; fresh: boolean; state: "ok" | "bad" | "twice" }[]; ok: boolean } {
  const run = (from: number, to: number, fresh: boolean, state: "ok" | "bad" | "twice") => Array.from({ length: to - from }, (_, k) => ({ step: from + k, fresh, state }));
  const before = [...run(0, breaks, false, "ok"), ...run(breaks, breaks + 1, false, "bad")];
  if (how === "on") return { log: [...before, ...run(breaks + 1, n, false, "bad")], ok: false };
  return { log: [...before, ...(how === "again" ? run(0, breaks, false, "twice") : []), ...run(0, rest, true, "ok")], ok: true };
}

export type Jot = "all" | "facts" | "last";
/** What stays in the notebook after some messages: every message, every fact, or only the last fact about each thing. */
export function jot(says: { about?: string }[], how: Jot): number[] {
  const facts = says.flatMap((x, k) => (x.about ? [k] : []));
  return how === "all" ? says.map((_, k) => k) : how === "facts" ? facts : facts.filter((k) => !facts.some((j) => j > k && says[j].about === says[k].about));
}

export type Half = { height: number; thick: number; rail: "bars" | "crosses" };
/** Two people build half a bridge each. What nobody told them, each one decides alone. */
export function halves(told: boolean[]): [Half, Half] {
  const left: Half = { height: 42, thick: 6, rail: "bars" }, right: Half = { height: 60, thick: 13, rail: "crosses" };
  return [left, { height: told[0] ? left.height : right.height, thick: told[1] ? left.thick : right.thick, rail: told[2] ? left.rail : right.rail }];
}

/** Steps done one after another, with power cuts. A cut always comes before the last step was written down.
 *  `save`: go back to the last thing written, not to the start. `number`: a payment that was already made isn't made again. */
export function powerCuts(pays: boolean[], events: ("go" | "cut")[], { save, number }: { save: boolean; number: boolean }): { at: number; ran: number; paid: number } {
  let at = 0, ran = 0, paid = 0;
  for (const e of events) {
    if (e === "cut") at = save ? Math.max(0, at - 1) : 0;
    else if (at < pays.length) { if (pays[at] && !(number && paid)) paid++; ran++; at++; }
  }
  return { at, ran, paid };
}

/** What's on a screen at one square: the last thing drawn there, or nothing. */
export function under(items: { x: number; y: number; w: number; h?: number }[], x: number, y: number): number | null {
  const k = items.findLastIndex((i) => x >= i.x && x < i.x + i.w && y >= i.y && y < i.y + (i.h ?? 1));
  return k < 0 ? null : k;
}

// ---------- Serving a model: memory, speed and money

/** How the memory of some cards is shared out, in GB: the model once, something set aside on each card, and the rest in equal rooms. */
export function load(cards: number, card: number, aside: number, model: number, each: number): { free: number; people: number } {
  const free = cards * (card - aside) - model;
  return { free, people: Math.max(0, Math.floor(free / each)) };
}

/** Answers of different lengths on a few seats. `wait`: nobody gets on until everyone has got off. The seat and the moment of each one. */
export function ride(steps: number[], seats: number, wait: boolean): { rides: { seat: number; from: number }[]; end: number } {
  const free = Array<number>(seats).fill(0);
  const rides = steps.map((n, k) => {
    if (wait && k % seats === 0) free.fill(Math.max(...free));
    const seat = wait ? k % seats : free.indexOf(Math.min(...free)), from = free[seat];
    free[seat] += n;
    return { seat, from };
  });
  return { rides, end: Math.max(...free) };
}

/** Groups that come into a room: each one gets a whole table, or (`grow`) as many tables as it needs. The chairs of each group that fits. */
export function seating(groups: number[], room: number, table: number, grow: boolean): number[] {
  const given: number[] = [];
  let left = room;
  for (const g of groups) {
    const n = grow ? Math.ceil(g / table) * table : table;
    if (n > left) break;
    given.push(n); left -= n;
  }
  return given;
}

/** A big square of numbers added up piece by piece, across and then down. After `done` pieces: each row's total so far, and the last piece. */
export function ledger(rows: number[][], piece: number, done: number): { totals: number[]; last: [number, number] | null } {
  const across = rows[0].length / piece, totals = rows.map(() => 0);
  let last: [number, number] | null = null;
  for (let k = 0; k < done; k++) {
    const r = Math.floor(k / across) * piece, c = (k % across) * piece;
    last = [r, c];
    for (let i = r; i < r + piece; i++) for (let j = c; j < c + piece; j++) totals[i] += rows[i][j];
  }
  return { totals, last };
}

const DIGITS: Record<string, string[]> = { "2": ["###", "..#", "###", "#..", "###"], "4": ["#.#", "#.#", "###", "..#", "..#"], h: ["#..", "#..", "###", "#.#", "#.#"] };
/** A small picture, 40 × 24, as light from 0 to 1: the sky, the sun, two hills, and a sign with faint letters. */
export function shade(x: number, y: number): number {
  if (x >= 23 && x < 38 && y >= 13 && y < 22) {
    const at = [..."24h"].findIndex((_, k) => x >= 25 + 4 * k && x < 28 + 4 * k), d = at >= 0 && y >= 15 && y < 20 ? DIGITS["24h"[at]][y - 15][x - 25 - 4 * at] : ".";
    return d === "#" ? 0.845 : 0.92;
  }
  if (Math.hypot(x - 9, y - 6) < 3.6) return 1;
  const near = 17 - 4 * Math.sin((x + 4) / 9), far = 13 - 3 * Math.sin((x - 14) / 7);
  if (y > near) return 0.12 + 0.01 * (y - near);
  if (y > far) return 0.3 + 0.012 * (y - far);
  return 0.5 + 0.02 * y - 0.004 * Math.hypot(x - 9, y - 6);
}
/** The same light, with only as many steps as fit in that many bits. */
export const flatten = (v: number, bits: number): number => Math.round(v * (2 ** bits - 1)) / (2 ** bits - 1);

/** Numbers saved in few bits: whole numbers, and one ruler (the size of a step) for each group. What is saved, and what comes back. */
export function squeeze(values: number[], bits: number, group: number): { saved: number[]; back: number[] } {
  const saved: number[] = [], back: number[] = [], top = 2 ** (bits - 1) - 1;
  for (let k = 0; k < values.length; k += group) {
    const part = values.slice(k, k + group), step = Math.max(...part.map(Math.abs)) / top;
    for (const v of part) { const n = Math.round(v / step) || 0; saved.push(n); back.push(n * step); }
  }
  return { saved, back };
}

/** Writing with a helper that guesses `k` words: the big one keeps them up to the first wrong one, and writes the next word itself. One entry per turn. */
export function guesses(right: boolean[], k: number): { kept: number; thrown: number; own: boolean }[] {
  const turns: { kept: number; thrown: number; own: boolean }[] = [];
  for (let at = 0; at < right.length;) {
    const tried = Math.min(k, right.length - at);
    let kept = 0;
    while (kept < tried && right[at + kept]) kept++;
    at += kept;
    const own = at < right.length;
    if (own) at++;
    turns.push({ kept, thrown: tried - kept, own });
  }
  return turns;
}

export type Watch = "chef" | "queue" | "clock";
export interface Morning { before: number; after: number; at: number; each: number; kitchens: number; minutes: number }
/** Orders jump at minute `at`. How many are waiting at the end of each minute, by what makes you open more kitchens and how long one takes to warm up.
 *  When they open, they open enough of them for the new orders and two more, to catch up. */
export function rush({ before, after, at, each, kitchens, minutes }: Morning, watch: Watch, warm: number): number[] {
  const out: number[] = [];
  let queue = 0, ready = watch === "clock" ? at : Infinity;
  for (let m = 0; m < minutes; m++) {
    if (watch === "queue" && ready === Infinity && queue > 0) ready = m + warm;
    queue = Math.max(0, queue + (m < at ? before : after) - each * (m >= ready ? Math.ceil(after / each) + 2 : kitchens));
    out.push(queue);
  }
  return out;
}

export type Again = "new" | "same" | "gaps";
/** A job sent again after some items failed: how many rows each one ends up with, and how many you pay for twice. */
export const resend = (got: boolean[], how: Again): { rows: number[]; twice: number } =>
  ({ rows: got.map((ok) => (ok && how === "new" ? 2 : 1)), twice: how === "gaps" ? 0 : got.filter(Boolean).length });

export type Door = "large" | "small" | "sure" | "check";
/** Who sees each case, which ones are left badly answered, and the cost, with the big one's price as 100. The small one gets the hard ones wrong. */
export function triage(cases: { hard: boolean; sure: boolean }[], how: Door, small: number): { by: ("small" | "large" | "both")[]; wrong: boolean[]; cost: number } {
  const by = cases.map((c) => (how === "large" ? "large" : how === "small" || (how === "sure" ? c.sure : !c.hard) ? "small" : "both") as "small" | "large" | "both");
  return { by, wrong: cases.map((c, k) => c.hard && by[k] === "small"), cost: by.reduce((a, x) => a + (x === "large" ? 100 : x === "small" ? small : small + 100), 0) };
}

/** A saved answer and new questions: which ones get it, and whether they were asking the same thing. */
export const binder = (asks: { close: number; same: boolean }[], cut: number): ("right" | "wrong" | "new")[] =>
  asks.map((x) => (x.close < cut ? "new" : x.same ? "right" : "wrong"));

/** Everyone shares so many tokens a minute, first come, first served. How many calls of each team get through. */
export function quota(teams: { calls: number; size: number }[], room: number, cap: { calls?: number; tokens?: number } = {}): number[] {
  let left = room;
  return teams.map(({ calls, size }) => {
    const n = Math.min(calls, cap.calls ?? calls, Math.floor((cap.tokens ?? Infinity) / size), Math.floor(left / size));
    left -= n * size;
    return n;
  });
}

// ---------- Quality again: people who agree, sources, repeated tries, two versions side by side

/** Two people mark the same things: how many they agree on, and Cohen's kappa, which takes away what luck alone would give. */
export function agree(a: boolean[], b: boolean[]): { same: number; kappa: number } {
  const n = a.length, same = a.filter((x, k) => x === b[k]).length, yes = (v: boolean[]) => v.filter(Boolean).length / n, luck = yes(a) * yes(b) + (1 - yes(a)) * (1 - yes(b));
  return { same, kappa: luck === 1 ? 0 : (same / n - luck) / (1 - luck) };
}

/** Tasks tried several times ("." went right, "x" went wrong): how many went right in every one of their first `k` tries. */
export const streak = (tries: string[], k: number): number => tries.filter((t) => !t.slice(0, k).includes("x")).length;

/** The lead of B over A after each day, in points, when both are the same thing. `margin` is what luck alone explains on the last day. */
export function wander(seed: number, days: number, margin: number): { lead: number; luck: number }[] {
  const next = mulberry32(seed), out: { lead: number; luck: number }[] = [];
  let sum = 0;
  for (let d = 1; d <= days; d++) {
    sum += Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
    const luck = margin * Math.sqrt(days / d);
    out.push({ lead: ((sum / Math.sqrt(d)) * luck) / 1.96, luck });
  }
  return out;
}
/** The first day that the lead looks real, or 0 if it never does. */
export const fooled = (walk: { lead: number; luck: number }[]): number => walk.findIndex((x) => Math.abs(x.lead) > x.luck) + 1;

/** Does a change get through? Its scores before and after, by group; `slack`: how many points it may lose. */
export function enters(before: number[], after: number[], by: "mean" | "group", slack: number): boolean {
  const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
  return by === "mean" ? mean(before) - mean(after) <= slack : before.every((x, k) => x - after[k] <= slack);
}

/** The answers given so far, from the most repeated to the least. */
export function tally(answers: string[]): { text: string; votes: number }[] {
  const votes = new Map<string, number>();
  for (const x of answers) votes.set(x, (votes.get(x) ?? 0) + 1);
  return [...votes].map(([text, n]) => ({ text, votes: n })).sort((a, b) => b.votes - a.votes);
}

/** A detector and `n` people, `bad` of them with something to hide. `catches` and `clears`: out of 100, how many of each kind it gets right. */
export function sift(n: number, bad: number, catches: number, clears: number): { caught: number; missed: number; alarms: number } {
  const caught = Math.round((bad * catches) / 100), alarms = Math.round(((n - bad) * (100 - clears)) / 100);
  return { caught, missed: bad - caught, alarms };
}

// ---- Learning from examples -----------------------------------------------------------------------------------------------

/** The curve of this degree that misses the points by the least (least squares): 0 is one number for all, 1 a straight line. */
export function curve(points: Spot[], degree: number): (x: number) => number {
  const lo = Math.min(...points.map((p) => p.x)), hi = Math.max(...points.map((p) => p.x)), u = (x: number) => (2 * (x - lo)) / (hi - lo) - 1, n = degree + 1;
  const m = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => points.reduce((a, p) => a + u(p.x) ** (i + j), 0)), points.reduce((a, p) => a + p.y * u(p.x) ** i, 0)]);
  for (let i = 0; i < n; i++) {
    const top = m.slice(i).reduce((a, r, k) => (Math.abs(r[i]) > Math.abs(m[a][i]) ? k + i : a), i); [m[i], m[top]] = [m[top], m[i]];
    for (let r = 0; r < n; r++) if (r !== i) { const f = m[r][i] / m[i][i]; for (let c = i; c <= n; c++) m[r][c] -= f * m[i][c]; }
  }
  return (x) => m.reduce((a, r, i) => a + (r[n] / r[i]) * u(x) ** i, 0);
}

/** By how much a curve misses these points, on average. */
export const misses = (points: Spot[], f: (x: number) => number): number => points.reduce((a, p) => a + Math.abs(p.y - f(p.x)), 0) / points.length;

/** Down a valley whose floor is at 0, feeling only the slope under your feet: every place you stand on. */
export function downhill(start: number, stride: number, steps: number): number[] {
  const at = [start]; for (let k = 0; k < steps; k++) at.push(at[k] - stride * at[k]); return at;
}

export interface Fence { from: [number, number]; to: [number, number] }
/** Which side of a straight fence a point is on: the good side is on the left, walking from one end to the other. */
export const goodSide = ({ from: [ax, ay], to: [bx, by] }: Fence, x: number, y: number): boolean => (bx - ax) * (y - ay) - (by - ay) * (x - ax) <= 0;

/** What's left of a field once every fence cuts off its bad side. */
export function field(corners: [number, number][], fences: Fence[]): [number, number][] {
  const far = ({ from: [ax, ay], to: [bx, by] }: Fence, [x, y]: [number, number]) => (bx - ax) * (y - ay) - (by - ay) * (x - ax);
  return fences.reduce((shape, f) => shape.flatMap((p, k) => {
    const q = shape[(k + 1) % shape.length], a = far(f, p), b = far(f, q), cut: [number, number][] = a * b < 0 ? [[p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)]] : [];
    return a <= 0 ? [p, ...cut] : cut;
  }), corners);
}

/** Guess by small corrections: start from the mean and, at each question, move every row a part of what its group still lacks. */
export function boost(rows: { value: number; has: boolean[] }[], asked: number[], rate: number): number[] {
  const mean = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0), start = mean(rows.map((r) => r.value));
  return asked.reduce((guess, q) => { const lack = (yes: boolean) => mean(rows.flatMap((r, k) => (r.has[q] === yes ? [r.value - guess[k]] : []))); return guess.map((g, k) => g + rate * lack(rows[k].has[q])); }, rows.map(() => start));
}
export const offBy = (rows: { value: number }[], guess: number[]): number => rows.reduce((a, r, k) => a + Math.abs(r.value - guess[k]), 0) / rows.length;
/** The question that leaves the smallest mistakes, right now. */
export function bestQuestion(rows: { value: number; has: boolean[] }[], asked: number[], rate: number): number {
  const err = rows[0].has.map((_, q) => { const g = boost(rows, [...asked, q], rate); return rows.reduce((a, r, k) => a + (r.value - g[k]) ** 2, 0); }); return err.indexOf(Math.min(...err));
}

/** Days with a forecast: how many you carry the umbrella for nothing, how many you get wet, and what it costs. */
export function umbrella(days: { says: number; days: number; rain: number }[], cut: number, wet: number): { extra: number; soaked: number; cost: number } {
  const extra = days.reduce((a, d) => a + (d.says >= cut ? d.days - d.rain : 0), 0), soaked = days.reduce((a, d) => a + (d.says >= cut ? 0 : d.rain), 0);
  return { extra, soaked, cost: extra + wet * soaked };
}

/** Put things in order only by asking which of two is better: what's known so far, and the next pair to ask about. */
export function duel(n: number, answers: boolean[]): { order: number[]; ask: [number, number] | null } {
  const order = [0]; let used = 0;
  for (let k = 1; k < n; k++) {
    let lo = 0, hi = order.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (used === answers.length) return { order, ask: [k, order[mid]] }; if (answers[used++]) hi = mid; else lo = mid + 1; }
    order.splice(lo, 0, k);
  }
  return { order, ask: null };
}

/** A shelf for a week: how many see each place, and how many of those take what's there. */
export const sold = (order: number[], likes: number[], seen: number[]): number[] => order.map((item, place) => Math.round((seen[place] * likes[item]) / 100));

/** A hidden list of good and bad lunches for each stall, so that every visit has its own luck. */
export function lunches(rates: number[], visits: number, seed: number): boolean[][] {
  return rates.map((r, k) => { const rnd = mulberry32(seed + 101 * k); return Array.from({ length: visits }, () => rnd() < r); });
}
/** Thompson sampling: imagine how good each stall could be, given what's been seen, and go to the best one. Good lunches, on average. */
export function thompson(rates: number[], visits: number, runs: number, seed: number): number {
  const rnd = mulberry32(seed), could = (good: number, bad: number) => Array.from({ length: good + bad + 1 }, rnd).sort((a, b) => a - b)[good]; let all = 0;
  for (let r = 0; r < runs; r++) { const seen = rates.map(() => [0, 0]); for (let v = 0; v < visits; v++) { const x = seen.map(([g, b]) => could(g, b)), k = x.indexOf(Math.max(...x)), good = rnd() < rates[k]; seen[k][good ? 0 : 1]++; if (good) all++; } }
  return all / runs;
}

/** Slide a small stencil over a drawing of 0s and 1s: the sum at each place. */
export function stamp(image: number[][], stencil: number[][]): number[][] {
  const n = stencil.length; return Array.from({ length: image.length - n + 1 }, (_, y) => Array.from({ length: image[0].length - n + 1 }, (_, x) => stencil.reduce((a, row, j) => a + row.reduce((b, w, i) => b + w * image[y + j][x + i], 0), 0)));
}

/** One round of the party: each photo and its own caption move closer, and away from everyone else's. */
export function mingle(photos: Spot[], texts: Spot[]): { photos: Spot[]; texts: Spot[] } {
  const all = [...photos, ...texts], n = photos.length, keep = (v: number) => Math.min(94, Math.max(6, v));
  const moved = all.map((p, i) => { const mate = all[(i + n) % (2 * n)]; let dx = 0.35 * (mate.x - p.x), dy = 0.35 * (mate.y - p.y);
    all.forEach((q, j) => { if (j % n === i % n) return; const ex = p.x - q.x, ey = p.y - q.y, d2 = ex * ex + ey * ey + 1, f = 130 / d2; dx += f * ex; dy += f * ey; }); return { x: keep(p.x + dx), y: keep(p.y + dy) }; });
  return { photos: moved.slice(0, n), texts: moved.slice(n) };
}

/** From pure noise to a picture. This "model" knows a few drawings by heart, so its guess is exact: the average of the drawings,
 *  each one weighing what the noise suggests. Every step, it removes a part of the noise that it thinks there is. */
export function develop(drawings: number[][], seed: number, steps: number): { noisy: number[]; guess: number[] }[] {
  const rnd = mulberry32(seed), size = drawings[0].length, level = (t: number) => Math.cos((t * Math.PI) / 2), loud = (t: number) => Math.sin((t * Math.PI) / 2);
  let x = Array.from({ length: size }, () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd())); const out: { noisy: number[]; guess: number[] }[] = [];
  for (let k = 0; k <= steps; k++) {
    const t = Math.max(0.02, 0.98 * (1 - k / steps)), a = level(t), s = loud(t), logs = drawings.map((d) => -d.reduce((sum, v, i) => sum + (x[i] - a * v) ** 2, 0) / (2 * s * s)), top = Math.max(...logs), w = logs.map((l) => Math.exp(l - top)), total = w.reduce((p, q) => p + q, 0);
    const guess = x.map((_, i) => drawings.reduce((sum, d, j) => sum + (w[j] / total) * d[i], 0)); out.push({ noisy: x, guess });
    const u = Math.max(0.02, 0.98 * (1 - (k + 1) / steps)); x = x.map((v, i) => level(u) * guess[i] + loud(u) * ((v - a * guess[i]) / s));
  }
  return out;
}

/** How often a model is right in a given month, when it was last taught in month `taught`: the world moves a bit each month. */
export const upkeep = (top: number, falls: number[], taught: number, month: number) => Math.max(40, top - falls.slice(taught, month).reduce((a, b) => a + b, 0));

/** What was known at a given moment: the last thing written before it (or -1). */
export const asOf = (writes: number[], at: number) => writes.reduce((a, w, k) => (w <= at && (a < 0 || w >= writes[a]) ? k : a), -1);

/** How many rows of two columns disagree, and how far apart their averages are. */
export const twins = (a: number[], b: number[]) => ({ differ: a.filter((v, k) => v !== b[k]).length, means: [a, b].map((x) => x.reduce((p, q) => p + q, 0) / x.length) });

/** PSI: how much a mix has changed from a reference, both in percent. */
export const psi = (before: number[], now: number[]) => before.reduce((a, b, k) => { const p = Math.max(b, 0.01) / 100, q = Math.max(now[k], 0.01) / 100; return a + (q - p) * Math.log(q / p); }, 0);

/** The day somebody finds out: the first dial that moves, or the last day of the month. */
export const noticed = (days: (number | null)[], dials: number[], end: number) => Math.min(end, ...dials.map((d) => days[d] ?? end));

/** The next page of videos: the one you liked takes the place of a topic you've liked less. With `fresh`, the last place always goes to something that isn't there. */
export function nextFeed(cards: number[], likes: number[], topics: number, fresh: boolean, round: number) {
  const liked = likes.at(-1)!, count = (t: number) => likes.filter((x) => x === t).length, fixed = fresh ? cards.length - 1 : cards.length, out = [...cards];
  let at = -1;
  for (let k = fixed - 1; k >= 0; k--) if (out[k] !== liked && (at < 0 || count(out[k]) < count(out[at]))) at = k;
  if (at >= 0) out[at] = liked;
  if (fresh) { const shown = out.slice(0, fixed), rest = Array.from({ length: topics }, (_, k) => k).filter((k) => !shown.includes(k)); out[fixed] = rest[(topics - 1 - round + 10 * rest.length) % rest.length]; }
  return out;
}

/** Which pipes carry mud, if it comes in at `mud` and there's a filter at `filter` (each node after the ones it drinks from). */
export function muddy(nodes: { from: number[] }[], mud: number, filter: number) {
  const dirty: boolean[] = [];
  nodes.forEach((n, k) => { dirty.push(k !== filter && (k === mud || n.from.some((f) => dirty[f]))); });
  return dirty;
}

/** Two ticket offices and a phone line that goes down: what happens to each person who asks for a seat. */
export type Sale = "sold" | "taken" | "no" | "twice";
export function offices(people: { at: 0 | 1; seat: number }[], cut: [number, number], how: "call" | "own"): Sale[] {
  const lists = [new Set<number>(), new Set<number>()], share = () => { for (const x of [...lists[0], ...lists[1]]) lists.forEach((l) => l.add(x)); };
  return people.map(({ at, seat }, k) => {
    const down = k >= cut[0] && k < cut[1]; if (!down) share();
    if (how === "call" && down) return "no";
    if (lists[at].has(seat)) return "taken";
    const twice = lists[1 - at].has(seat); lists[at].add(seat); return twice ? "twice" : "sold";
  });
}

/** Copies that get your message late (`lags`, in seconds): which copy each look goes to, and whether the message is there. */
export type Look = "any" | "same" | "mine" | "all";
export const looks = (lags: number[], times: number[], how: Look): { copy: number; seen: boolean }[] =>
  times.map((t, k) => { const copy = how === "same" ? 1 : how === "mine" ? 0 : k % lags.length; return { copy, seen: how === "all" || t >= lags[copy] }; });

/** A main notebook and its copies: how many orders each copy has, and how many are lost if the main one burns. */
export function heirs(n: number, behind: number[], wait: number): { copies: number[]; lost: number } {
  const copies = behind.map((b, k) => (k < wait ? n : Math.max(0, n - b)));
  return { copies, lost: n - Math.max(...copies) };
}

/** Which drawer each order goes to: by its day, by its customer, or shuffled (a hash). */
export type Drawer = "day" | "who" | "mix";
export const drawers = (orders: { who: number; day: number }[], how: Drawer, n: number): number[] => orders.map((o, k) => (how === "day" ? o.day : how === "who" ? o.who : (((k + 1) * 2654435761) >>> 0) >>> 16) % n);

/** A round table: who serves each guest, counting (1, 2, 3, 1…) or by the next waiter round the table. */
export const served = (guests: number[], waiters: number[], how: "count" | "round"): number[] =>
  guests.map((g, k) => (how === "count" ? k % waiters.length : waiters.map((w) => (w - g + 360) % 360).reduce((a, d, i, all) => (d < all[a] ? i : a), 0)));

/** More than half of everybody, not of those who are here. */
export const majority = (n: number): number => Math.floor(n / 2) + 1;

/** Pages read and written in a month, with an index for each question in `on`. */
export const tabs = (pages: number, rows: number, asks: number[], on: number[]): { read: number; written: number } =>
  ({ read: asks.reduce((a, times, k) => a + times * (on.includes(k) ? 3 : pages), 0), written: rows * (1 + on.length) });

/** The balance after the first `upto` movements: nothing is kept but the movements. */
export const balance = (moves: number[], upto = moves.length): number => moves.slice(0, upto).reduce((a, b) => a + b, 0);

/** Minutes for looking up `n` numbers one by one, or for copying the whole book. */
export const errand = (n: number, each: number, whole: number): { one: number; all: number } => ({ one: n * each, all: whole });

/** What a screen shows you: everything, unless somebody filters it (each screen on its own, or the table itself). */
export const shown = (rows: { who: number }[], me: number, forgot: boolean, guard: "screen" | "table"): number[] =>
  rows.map((_, k) => k).filter((k) => rows[k].who === me || (forgot && guard === "screen"));

/** Seconds each person waits at a corridor (one arrives every second) when somebody needs it empty: standing in line for it, or giving up soon and trying again. */
export function doorway({ slow, from, work, limit, gap, end }: { slow: number; from: number; work: number; limit: number; gap: number; end: number }, how: "wait" | "try"): number[] {
  const shut: [number, number][] = [];
  if (how === "wait") shut.push([from, Math.max(slow, from) + work]);
  else for (let at = from; at < end; at += gap) {
    const free = at + limit >= slow;
    shut.push([at, free ? Math.max(at, slow) + work : at + limit]);
    if (free) break;
  }
  return Array.from({ length: end }, (_, k) => { const x = shut.find(([a, b]) => k >= a && k < b); return x ? x[1] - k : 0; });
}

/** Which orders were already on the counter: the ones you chose, or always the last ones somebody asked for (LRU). */
export function tray(orders: number[], room: number, mine: number[] | null): { hits: boolean[]; end: number[] } {
  let on = mine ?? []; const hits = orders.map((x) => { const hit = on.includes(x); if (!mine) on = [x, ...on.filter((y) => y !== x)].slice(0, room); return hit; });
  return { hits, end: on };
}

/** Who has read each order, tap by tap: from a rail (whoever takes it keeps it) or from a book (everyone has a bookmark). */
export function rail(orders: number, people: number, taps: number[], how: "rail" | "book"): number[][] {
  const got: number[][] = Array.from({ length: people }, () => []); let next = 0;
  for (const p of taps) { const x = how === "rail" ? next : got[p].length; if (x < orders) { got[p].push(x); next = Math.max(next, x + 1); } }
  return got;
}

/** How many payments go through after pressing "send" n times. */
export const arrived = (n: number, how: "none" | "new" | "same"): number => (how === "same" ? Math.min(1, n) : n);

/** Calls each minute to a place where everyone gets a busy signal at once. Too many calls also keep the staff from serving. */
export type Redial = "now" | "double" | "random";
export function redial(people: number, can: number, minutes: number, how: Redial): { calls: number[]; served: number[] } {
  const rnd = mulberry32(5), due = Array.from({ length: people }, () => ({ at: 0, tries: 0 })), calls: number[] = [], served: number[] = [];
  for (let m = 0; m < minutes; m++) {
    const now = due.filter((x) => x.at === m), ok = now.length <= can ? now.length : Math.max(1, can - Math.ceil((now.length - can) / 3));
    calls.push(now.length); served.push(ok);
    now.forEach((x, k) => { x.tries++; const top = 2 ** (x.tries - 1); x.at = k < ok ? -1 : m + (how === "now" ? 1 : how === "double" ? top : 1 + Math.floor(rnd() * top * 2)); });
  }
  return { calls, served };
}

/** A card that fills up a little every minute: each move is a game (what it costs) or a minute of waiting (0). */
export function refill(room: number, per: number, moves: number[]): { left: number; played: boolean[] } {
  let left = room; const played = moves.map((c) => { if (c === 0) { left = Math.min(room, left + per); return true; } if (c > left) return false; left -= c; return true; });
  return { left, played };
}

/** A restaurant where more people come than it can serve. People leave when they've waited too long, but their order stays. */
export function door({ can, come, patience, room, turns }: { can: number; come: number; patience: number; room: number; turns: number }, how: "all" | "limit"): { line: number; eaten: number; wasted: number; no: number }[] {
  let line: number[] = [];
  return Array.from({ length: turns }, (_, t) => {
    const free = how === "all" ? come : Math.min(come, can + room - line.length); line.push(...Array(free).fill(t));
    const now = line.slice(0, can); line = line.slice(can);
    const eaten = now.filter((at) => t - at <= patience).length;
    return { line: line.length, eaten, wasted: now.length - eaten, no: come - free };
  });
}

/** Minutes of work in each lane, and three ways to choose the lane: in turns, the shortest one, or the best there can be. */
export const minutesIn = (carts: number[], placed: number[], lanes: number): number[] => Array.from({ length: lanes }, (_, l) => placed.reduce((a, at, k) => a + (at === l ? carts[k] : 0), 0));
export const shortest = (carts: number[], lanes: number): number[] => carts.reduce<number[]>((placed) => { const l = minutesIn(carts, placed, lanes); return [...placed, l.indexOf(Math.min(...l))]; }, []);

/** Hours of work lost: since the last copy. `every` 0: each change is copied at once. */
export const rewind = (every: number, at: number): number => (every ? at % every : 0);

/** Water for each flat when one of them wants too much: a shared tank, the same tank with a limit per flat, or a tank each. */
export function water(wants: number[], room: number, how: "shared" | "limit" | "own"): number[] {
  const all = wants.reduce((a, b) => a + b, 0); if (how === "own") return wants.map((w) => Math.min(w, room / wants.length));
  if (all <= room) return wants;
  if (how === "shared") return wants.map((w) => Math.round((w * room) / all));
  const got = wants.map(() => 0); let left = room, open = wants.map((_, k) => k);
  while (open.length && left > 0) { const each = left / open.length, full = open.filter((k) => wants[k] - got[k] <= each); if (!full.length) { open.forEach((k) => (got[k] += each)); break; } full.forEach((k) => { left -= wants[k] - got[k]; got[k] = wants[k]; }); open = open.filter((k) => !full.includes(k)); }
  return got.map(Math.round);
}

/** Asking for something that takes `takes` seconds: stay on the line (it is cut at `cut`), ask now and then, or be called. */
export function hold(takes: number, cut: number, every: number, how: "stay" | "ask" | "call"): { open: number; asks: number; knows: number | null } {
  if (how === "stay") return { open: Math.min(takes, cut), asks: 0, knows: takes < cut ? takes : null };
  const asks = how === "ask" ? Math.ceil(takes / every) : 0;
  return { open: 0, asks, knows: how === "ask" ? asks * every : takes };
}

/** How many people reach each stall: the sign sends them only to those with the right name that are open. */
export function guests(stalls: { flag: boolean; open: boolean }[], people: number): number[] {
  const n = stalls.filter((x) => x.flag && x.open).length; return stalls.map((x) => (x.flag && x.open ? people / n : 0));
}

/** Where each order of the same book comes from: the printer far away (2), the region's depot (1) or the city's own shop (0). */
export type Stock = "printer" | "shops" | "depot";
export function stock(orders: number[], how: Stock): number[] {
  const here = new Set<number>(); let depot = false;
  return orders.map((city) => { if (how === "printer") return 2; if (here.has(city)) return 0; here.add(city); if (how === "depot" && depot) return 1; depot = true; return 2; });
}

/** A file going up, minute by minute: the network works (true) or drops (false), and a drop loses the part that was on its way. */
export function upload(minutes: boolean[], size: number, part: number): { done: number; sent: number } {
  let done = 0, sent = 0;
  for (const ok of minutes) { if (done >= size) break; if (ok) { done++; sent++; } else done -= done % part; }
  return { done, sent };
}

/** Papers put away one by one: each straight into its place (tray 0), or into a tray that is sorted and stapled when it fills up. */
export function filing(papers: number[], tray: number, merged: boolean): { tray: number[]; packs: number[][]; trips: number; places: number; again: number } {
  const up = (v: number[]) => [...v].sort((a, b) => a - b);
  if (!tray) return { tray: [], packs: papers.length ? [up(papers)] : [], trips: papers.length, places: Math.min(1, papers.length), again: 0 };
  const full = Math.floor(papers.length / tray), packs = Array.from({ length: full }, (_, k) => up(papers.slice(k * tray, (k + 1) * tray))), left = papers.slice(full * tray), one = merged && full > 1;
  return { tray: left, packs: one ? [up(packs.flat())] : packs, trips: full + (one ? 1 : 0), places: (left.length ? 1 : 0) + (one ? 1 : full), again: one ? full * tray : 0 };
}

/** A guest list made of lamps (a Bloom filter): each guest turns on a few. Somebody whose lamps are all on may be a guest. */
export const lamps = (guests: number[][]): Set<number> => new Set(guests.flat());
export const mayBe = (on: Set<number>, at: number[]): boolean => at.every((x) => on.has(x));

/** Messages with the time on each sender's watch, and with a number that goes up by one from the last message they've seen (Lamport). */
export function watches(messages: { who: number; at: number; after: number | null }[], fast: number[]): { time: number[]; count: number[]; byTime: number[]; byCount: number[] } {
  const last: number[] = [], count: number[] = [];
  messages.forEach((m, k) => { count[k] = Math.max(last[m.who] ?? 0, m.after === null ? 0 : count[m.after]) + 1; last[m.who] = count[k]; });
  const time = messages.map((m) => m.at + fast[m.who]), sorted = (v: number[]) => messages.map((_, k) => k).sort((a, b) => v[a] - v[b] || a - b);
  return { time, count, byTime: sorted(time), byCount: sorted(count) };
}

/** The minute in which each person hears a piece of news: everyone who knows it tells a few others, at random, every minute. */
export function rumor(people: number, tells: number, seed = 4): number[] {
  const rnd = mulberry32(seed), when: number[] = Array(people).fill(-1); when[0] = 0;
  for (let m = 1; when.includes(-1) && m < 99; m++) when.filter((w) => w >= 0 && w < m).forEach(() => { for (let k = 0; k < tells; k++) { const x = Math.floor(rnd() * people); if (when[x] < 0) when[x] = m; } });
  return when;
}

/** A pen that is lent for a while. If whoever has it falls asleep for longer, somebody else gets it, and the first one wakes up and writes. */
export function pen(lent: number, nap: number, checks: boolean): { taken: boolean; refused: boolean; lost: boolean } {
  const taken = nap > lent;
  return { taken, refused: taken && checks, lost: taken && !checks };
}

/** Requests counted per minute. Some arrive minutes after they happened: count them when they arrive, or when they happened and wait a bit. */
export function tunnel(real: number[], late: { at: number; arrives: number; n: number }[], by: "arrived" | "happened", wait: number): { counted: number[]; missed: number } {
  const counted = real.map((n, m) => n - late.reduce((a, x) => a + (x.at === m ? x.n : 0), 0)); let missed = 0;
  for (const x of late) { if (by === "arrived") counted[x.arrives] += x.n; else if (x.arrives - x.at <= wait) counted[x.at] += x.n; else missed += x.n; }
  return { counted, missed };
}

/** Parcels that arrive during an hour, and trips down to look: every few minutes, or only when the bell rings (0). */
export function mailbox(parcels: number[], every: number, minutes: number): { trips: number[]; empty: number; longest: number } {
  if (!every) return { trips: parcels, empty: 0, longest: 0 };
  const trips = Array.from({ length: Math.floor(minutes / every) }, (_, k) => (k + 1) * every), found = trips.map((t) => parcels.filter((p) => p <= t && p > t - every).length);
  return { trips, empty: found.filter((n) => !n).length, longest: Math.max(...parcels.map((p) => Math.ceil(p / every) * every - p)) };
}

/** The closest place: measure them all (reach -1), only those in my square (0), or also those in the squares around it (1). */
export function around(me: [number, number], places: [number, number][], cell: number, reach: number): { looked: number[]; nearest: number } {
  const at = (v: number) => Math.floor(v / cell), far = (p: [number, number]) => Math.hypot(p[0] - me[0], p[1] - me[1]);
  const looked = places.map((_, k) => k).filter((k) => reach < 0 || Math.max(Math.abs(at(places[k][0]) - at(me[0])), Math.abs(at(places[k][1]) - at(me[1]))) <= reach);
  return { looked, nearest: looked.reduce((a, k) => (a < 0 || far(places[k]) < far(places[a]) ? k : a), -1) };
}

/** Who gets through a hotel door: anyone with a card (0), only if the card opens that door (1), or also asking the desk if it's still good (2). */
export type Badge = { card: boolean; opens: number[]; gone: boolean };
export const lets = (b: Badge, door: number, check: number): boolean => b.card && (check === 0 || b.opens.includes(door)) && (check < 2 || !b.gone);

/** The oldest secret writing: every letter moves a few places along the alphabet. */
export const cipher = (text: string, key: number): string => text.replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + key + 26) % 26) + 65));

/** Complaints among the people who have tried something new, and the ones there would have been anyway. */
export const complaints = (people: number, percent: number): number => Math.round((people * percent) / 100);

// ------------------------------------------------------------------ puzzles that need a method

/** A maze, seen from above: `#` is wall, `S` the way in and `E` the way out. `group` splits up at every fork; `alone` walks each corridor to the end and comes back. */
export function maze(rows: string[], how: "group" | "alone"): { at: number[][]; seen: number[]; path: number[] } {
  const w = rows[0].length, cells = rows.join(""), start = cells.indexOf("S"), exit = cells.indexOf("E");
  const near = (c: number) => [c + 1, c + w, c - 1, c - w].filter((d, k) => d >= 0 && d < cells.length && cells[d] !== "#" && (k % 2 || Math.floor(d / w) === Math.floor(c / w)));
  const from = new Map<number, number>([[start, -1]]), at: number[][] = [[start]];
  if (how === "group") for (let here = [start]; !from.has(exit); at.push(here)) here = here.flatMap((c) => near(c).filter((d) => !from.has(d) && from.set(d, c)));
  else {
    const walk = (c: number): boolean => c === exit || near(c).some((d) => { if (from.has(d)) return false; from.set(d, c); at.push([d]); if (walk(d)) return true; at.push([c]); return false; });
    walk(start);
  }
  const path = [exit]; while (path[0] !== start) path.unshift(from.get(path[0])!);
  return { at, seen: [...from.keys()], path };
}

/** How many of the things each task needs aren't done yet. The ones that say 0 can go now; if none does, they're waiting for each other. */
export function waiting(needs: number[][], done: number[]): number[] {
  return needs.map((n) => n.filter((k) => !done.includes(k)).length);
}

/** Teams that join. Each person follows somebody (or themselves: a captain). `small` puts the smaller team under the bigger one; asking makes everyone on the way remember the captain. */
export function captains(people: number, joins: [number, number][], small: boolean, asked: number[] = []): number[] {
  const boss = Array.from({ length: people }, (_, k) => k), size = Array(people).fill(1);
  for (const [x, y] of joins) {
    const [a, b] = [chain(boss, x).at(-1)!, chain(boss, y).at(-1)!]; if (a === b) continue;
    const [under, over] = small && size[a] > size[b] ? [b, a] : [a, b]; boss[under] = over; size[over] += size[under];
  }
  for (const x of asked) { const way = chain(boss, x); way.forEach((k) => { boss[k] = way.at(-1)!; }); }
  return boss;
}
/** Everyone between a person and their captain, both included. */
export function chain(boss: number[], x: number): number[] { const way = [x]; while (boss[way.at(-1)!] !== way.at(-1)) way.push(boss[way.at(-1)!]); return way; }

/** The cheapest way from one place to every other: go on, always, from the place that has been cheapest to reach. */
export function cheapest(places: number, roads: { a: number; b: number; cost: number }[], from: number): { cost: number[]; order: number[]; path: (to: number) => number[] } {
  const cost: number[] = Array(places).fill(Infinity), prev: number[] = Array(places).fill(-1), order: number[] = []; cost[from] = 0;
  while (order.length < places) {
    const here = cost.map((_, k) => k).filter((k) => !order.includes(k)).sort((x, y) => cost[x] - cost[y] || x - y)[0]; order.push(here);
    for (const r of roads) if (r.a === here || r.b === here) { const next = r.a === here ? r.b : r.a; if (cost[here] + r.cost < cost[next]) { cost[next] = cost[here] + r.cost; prev[next] = here; } }
  }
  return { cost, order, path: (to) => { const way = [to]; while (prev[way[0]] >= 0) way.unshift(prev[way[0]]); return way; } };
}

/** Every way to climb a few steps, one or two at a time. */
export function climbs(steps: number): number[][] { return steps < 0 ? [] : steps === 0 ? [[]] : [1, 2].flatMap((x) => climbs(steps - x).map((way) => [x, ...way])); }
/** The questions you answer to count them, when you don't write anything down: "how many from step 3?" comes back again and again. */
export function questions(steps: number): number { let [a, b] = [1, 1]; for (let k = 2; k <= steps; k++) [a, b] = [b, a + b + 1]; return b; }

/** Paying an amount: always with the biggest coin that fits, and with as few coins as possible. */
export function change(coins: number[], amount: number): { big: number[]; best: number[] } {
  const big: number[] = []; let left = amount;
  for (const c of [...coins].sort((x, y) => y - x)) while (c <= left) { big.push(c); left -= c; }
  const best: (number[] | null)[] = [[]];
  for (let k = 1; k <= amount; k++) best[k] = coins.filter((c) => c <= k && best[k - c]).map((c) => [...best[k - c]!, c]).sort((x, y) => x.length - y.length)[0] ?? null;
  return { big, best: best[amount]!.sort((x, y) => y - x) };
}

/** Which of these cats see each other: same row, same column, or on a diagonal. Cells are numbered row by row. */
export function quarrels(size: number, cats: number[]): [number, number][] {
  const see = (a: number, b: number) => { const [r, c, q, d] = [Math.floor(a / size), a % size, Math.floor(b / size), b % size]; return r === q || c === d || Math.abs(r - q) === Math.abs(c - d); };
  return cats.flatMap((a, i) => cats.slice(i + 1).filter((b) => see(a, b)).map((b): [number, number] => [a, b]));
}
/** All the ways to seat one per row, and how many half-built boards you look at. */
export function seatings(size: number): { ways: number[][]; looked: number } {
  const ways: number[][] = []; let looked = 0;
  const go = (cats: number[]) => { looked++; if (cats.length === size) { ways.push(cats); return; } for (let c = 0; c < size; c++) { const next = [...cats, cats.length * size + c]; if (!quarrels(size, next).length) go(next); } };
  go([]); return { ways, looked };
}

/** What starts with these letters, and which letters can come next. */
export function starts(names: string[], typed: string): { found: string[]; next: string[] } {
  const found = names.filter((n) => n.startsWith(typed));
  return { found, next: [...new Set(found.map((n) => n[typed.length]).filter(Boolean))].sort() };
}

export type Pile = "pile" | "list" | "both";
/** A shelf with room for a few books. The last one used goes to the left; when there's no room, the one at the right end leaves. `looks` is what each way of keeping them costs. */
export function shelfOf(asks: number[], room: number, how: Pile): { books: number[]; looks: number[]; out: number | null } {
  let books: number[] = [], out: number | null = null; const looks: number[] = [];
  for (const x of asks) {
    const at = books.indexOf(x), full = at < 0 && books.length === room;
    looks.push(how === "both" ? 1 : how === "pile" ? (at < 0 ? books.length : at + 1) : 1 + (full ? room : 0));
    out = full ? books[room - 1] : null; books = [x, ...books.filter((b) => b !== x)].slice(0, room);
  }
  return { books, looks, out };
}

/** Dinner on Fridays with several plans, in order. A plan fails on some nights, and one you never tried also fails the first time you need it. Which plan gave dinner each night: -1 is none. */
export function fridays(plans: number[][], have: number, tried: boolean, nights: number): number[] {
  const used = new Set<number>();
  return Array.from({ length: nights }, (_, n) => { for (let p = 0; p < have; p++) { if (plans[p].includes(n)) continue; if (p && !tried && !used.has(p)) { used.add(p); continue; } return p; } return -1; });
}

export type Carry = { limit: number | null; only: boolean };
/** Somebody runs an errand for you with a list that a stranger has written on. What each stop lets through, and what you lose. */
export function helper(stops: { price: number; yours: boolean }[], carry: Carry): { ok: boolean[]; lost: number } {
  const ok = stops.map((x) => (carry.limit === null || x.price <= carry.limit) && (!carry.only || x.yours));
  return { ok, lost: stops.reduce((a, x, k) => a + (ok[k] && !x.yours ? x.price : 0), 0) };
}

/** A kitchen with things ready beforehand: whole plates, sauces, chopped vegetables. Each order starts from the most finished thing there is. */
export function mise(orders: { dish: number; sauce: number }[], ready: boolean[], minutes: number[]): { from: number; minutes: number }[] {
  const dishes = new Set<number>(), sauces = new Set<number>(); let chopped = false;
  return orders.map((o) => { const from = ready[0] && dishes.has(o.dish) ? 0 : ready[1] && sauces.has(o.sauce) ? 1 : ready[2] && chopped ? 2 : 3; dishes.add(o.dish); sauces.add(o.sauce); chopped = true; return { from, minutes: minutes[from] }; });
}

export type Tasting = { old: number; good: number; bad: number; mends?: number; spoils?: [number, number] };
/** A new cook makes your dishes. `mends` is the note that puts a dish right; `spoils` is a note that ruins it, and the one that saves it. */
export function tasting(dishes: Tasting[], notes: number[]): { right: boolean[]; marks: number[]; old: number; now: number } {
  const right = dishes.map((d) => (d.mends === undefined || notes.includes(d.mends)) && !(d.spoils && notes.includes(d.spoils[0]) && !notes.includes(d.spoils[1]))), marks = dishes.map((d, k) => (right[k] ? d.good : d.bad)), mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
  return { right, marks, old: mean(dishes.map((d) => d.old)), now: mean(marks) };
}

/** A restaurant that mends one thing a month. `causes`: how many of every 100 leave unhappy because of each. Happy people come back and bring others. */
export function wheel(causes: number[], order: number[], months: number): { diners: number; unhappy: number; left: number[] }[] {
  let diners = 100, left = causes; const all = [{ diners, unhappy: causes.reduce((a, b) => a + b, 0), left }];
  for (let m = 0; m < months; m++) { left = left.map((x, k) => (k === order[m] ? 0 : x)); const per = left.reduce((a, b) => a + b, 0); diners = Math.round(diners * (0.6 + 0.6 * (1 - per / 100))); all.push({ diners, unhappy: Math.round((diners * per) / 100), left }); }
  return all;
}

/** Look for the photo most like yours with rough black-and-white sketches, and then compare the best few with the real photos. */
export function sketches(yours: number[], photos: number[][], keep: number): { order: number[]; pick: number; real: number } {
  const far = (a: number[], b: number[]) => a.reduce((d, x, k) => d + (x - b[k]) ** 2, 0), dots = (v: number[]) => v.map((x) => (x >= 5 ? 1 : 0)), all = photos.map((_, k) => k);
  const best = (list: number[]) => list.reduce((a, k) => (far(yours, photos[k]) < far(yours, photos[a]) ? k : a)), rough = photos.map((p) => far(dots(yours), dots(p))), order = [...all].sort((a, b) => rough[a] - rough[b] || a - b);
  return { order, pick: keep ? best(order.slice(0, keep)) : order[0], real: best(all) };
}

export type Moment = { hard?: boolean; secret?: boolean; tunnel?: boolean; times?: number };
/** A calculator in your pocket, or a call to somebody who knows a lot. What happens with each question. */
export function pocket(m: Moment, call: boolean): { right: boolean; told: boolean; seconds: number; cost: number } {
  const n = m.times ?? 1, reached = call && !m.tunnel;
  return { right: call ? reached : !m.hard, told: reached && !!m.secret, seconds: (call ? 60 : 5) * n, cost: reached ? n : 0 };
}

/** A building with several counters where you can ask for things. Without a check at that counter, whoever asks gets it, even if it belongs to another flat. */
export function building(visits: { door: number; own: boolean }[], checked: boolean[]): ("own" | "leak" | "stopped")[] {
  return visits.map((v) => (v.own ? "own" : checked[v.door] ? "stopped" : "leak"));
}

/** A house you try to break into. After mending what you found and painting, some spots open again. */
export function house(spots: { open: boolean; again?: boolean }[], mended: number[], painted: boolean): boolean[] {
  return spots.map((x, k) => (painted && !!x.again) || (x.open && !mended.includes(k)));
}

/** A call says that one lot was bad. Which dishes did you throw away: who falls ill, and what was wasted? */
export function jars(dishes: { lot: string }[], bad: string, thrown: number[]): { ill: number; wasted: number } {
  return { ill: dishes.filter((d, k) => d.lot === bad && !thrown.includes(k)).length, wasted: dishes.filter((d, k) => d.lot !== bad && thrown.includes(k)).length };
}

/** An automatic door that sees some groups better than others: how many of each it opens for, all together, and next to the group it sees best. */
export function entrance(groups: { people: number; seen: number[] }[], at: number): { all: number; each: number[]; next: number[] } {
  const each = groups.map((g) => g.seen[at] / g.people), top = Math.max(...each), people = groups.reduce((a, g) => a + g.people, 0);
  return { all: groups.reduce((a, g) => a + g.seen[at], 0) / people, each, next: each.map((x) => x / top) };
}

/** A child with a crayon walks around a flat of `w` columns. `room`: the cells of the bedroom; with the door closed nobody leaves it. The walk is always the same. */
export function crayon(w: number, h: number, room: number[], from: number, steps: number, how: "anywhere" | "open" | "closed", door: [number, number]): number[] {
  let at = from, seed = 683; const path = [at], inside = (c: number) => room.includes(c);
  const can = (a: number, b: number) => how === "anywhere" || inside(a) === inside(b) || (how === "open" && door.includes(a) && door.includes(b));
  for (let k = 0; k < steps; k++) {
    const x = at % w, y = Math.floor(at / w), next = [[x + 1, y], [x, y + 1], [x - 1, y], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < w && b < h).map(([a, b]) => b * w + a).filter((c) => can(at, c)), fresh = next.filter((c) => !path.includes(c)), go = fresh.length ? fresh : next;
    seed = (seed * 48271) % 2147483647; at = go[seed % go.length]; path.push(at);
  }
  return path;
}

/** Four letters that depend on every character of a text: change one, and they change. */
export function seal(text: string): string {
  let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return Array.from({ length: 4 }, (_, k) => "ABCDEFGHJKLMNPQRSTUVWXYZ"[Math.floor(h / 24 ** k) % 24]).join("");
}

/** A trivia team: every friend reads every book, so `readings` = friends × books, and every friend has dinner on every night you play. Misses fall with both, less and less. */
export function trivia(friends: number, readings: number, nights: number, dinner: number): { books: number; misses: number; dinners: number; total: number } {
  const books = Math.round(readings / friends), dinners = friends * nights * dinner;
  return { books, misses: Math.round(5 + 80 / Math.sqrt(friends) + 80 / Math.sqrt(books)), dinners, total: readings + dinners };
}

/** A repair shop with `experts` desks: each thing goes to two of them. How many land on each desk, always with the same two or shared out? */
export function repairs(things: number, experts: number, shared: boolean): number[] {
  const load = Array<number>(experts).fill(0);
  for (let k = 0; k < things * 2; k++) load[shared ? k % experts : k % 2]++;
  return load;
}

/** A cook who wants a critic's best mark adds a pinch of salt each time. With the original recipe at hand, nobody goes further than `leash`. */
export const salty = (times: number, held: boolean, leash: number) => (held ? Math.min(times, leash) : times);

/** What does a writer learn from pairs of letters? Everything the ones you liked had more of than the others. */
export function drafted(start: { warm: number; long: number }, pairs: { warm: number; long: number }[], shown: number[]): { warm: number; long: number } {
  return shown.reduce((a, k) => ({ warm: a.warm + pairs[k].warm, long: a.long + pairs[k].long }), start);
}

/** Eight tries at an exercise: how many come out, at each skill. If all or none do, nothing stands out and nothing is learned. */
export function attempts(comes: number[], skill: number): { right: number; next: number } {
  const right = comes[skill];
  return { right, next: right > 0 && right < 8 ? Math.min(skill + 1, comes.length - 1) : skill };
}

export type Card = { kind: "good" | "copy" | "near" | "bad" | "exam" };
/** A box of cards to teach a child animals. Bad cards do harm, repeated ones waste time, and the ones from the exam make the mark lie. */
export function tidied(cards: Card[], out: Card["kind"][]): { left: boolean[]; minutes: number; knows: number; mark: number } {
  const left = cards.map((c) => !out.includes(c.kind)), n = (kind: Card["kind"]) => cards.filter((c, k) => left[k] && c.kind === kind).length;
  const knows = 90 - 9 * n("bad") - 2 * (n("copy") + n("near"));
  return { left, minutes: left.filter(Boolean).length * 2, knows, mark: Math.min(100, knows + 11 * n("exam")) };
}

/** Ten days at the piano. What you practise goes up, what you leave goes down; `keep`: every fifth day is for the old pieces. */
export function piano(days: number, keep: boolean, gentle: boolean): { fresh: number; old: number } {
  let fresh = 2, old = 9;
  for (let d = 1; d <= days; d++) {
    if (keep && d % 5 === 0) old = Math.min(9, old + 2);
    else { fresh = Math.min(9.5, fresh + (gentle ? 0.6 : 0.8)); old = Math.max(1, old - (gentle ? 0.25 : 0.6)); }
  }
  return { fresh: Math.round(fresh * 10) / 10, old: Math.round(old * 10) / 10 };
}

/** Which of these can you do abroad, with what you're taking? */
export const abroad = (tasks: { by: number[] }[], taken: number[]) => tasks.map((x) => x.by.some((k) => taken.includes(k)));

/** A puzzle too big for one table: how much lands on each table, and does it fit? */
export function tables(need: number, room: number, n: number, how: "copy" | "share"): { each: number; fits: boolean; free: number } {
  const each = how === "copy" ? need : need / n;
  return { each, fits: each <= room, free: room - each };
}

/** Two people at a cloakroom's counter give a number to each coat. How do they choose it? `clash`: the coat that repeats a number, or -1. */
export function cloakroom(how: "luck" | "one" | "books", coats: number, luck: number[]): { numbers: number[]; clash: number } {
  const numbers = Array.from({ length: coats }, (_, k) => (how === "luck" ? luck[k] : how === "one" ? k + 1 : (k % 2) * 100 + Math.floor(k / 2) + 1));
  return { numbers, clash: numbers.findIndex((x, k) => numbers.indexOf(x) !== k) };
}

/** News on paper: a copy in every letterbox, one on a board in the square, or a bit of each. How many copies are carried, and how many stops does a reader make? */
export function carried(how: "push" | "pull" | "mix", followers: number, star: boolean, follows: { friends: number; stars: number }): { copies: number; stops: number } {
  return { copies: how === "push" || (how === "mix" && !star) ? followers : 1, stops: how === "push" ? 1 : how === "pull" ? follows.friends + follows.stars : 1 + follows.stars };
}

export type Texted = { who: number; sent: number; gets: number[] };
/** In what order does `reader` see a group's messages: by each phone's clock, as they arrive, or by the number the carrier wrote (the order they were sent in)? */
export function saidIn(msgs: Texted[], clocks: number[], how: "clock" | "arrival" | "number", reader: number): number[] {
  const at = (m: Texted, k: number) => (how === "clock" ? m.sent + clocks[m.who] : how === "arrival" ? m.gets[reader] : k);
  return msgs.map((_, k) => k).sort((a, b) => at(msgs[a], a) - at(msgs[b], b) || a - b);
}

export type Note = { kind: "ad" | "friend" | "code" | "alarm"; twin?: boolean };
/** Ten past eleven at night, and everything arrives at once. Which ones ring, and in what order? */
export function rings(notes: Note[], rules: { first: boolean; once: boolean; quiet: boolean }): number[] {
  const urgent = (k: number) => notes[k].kind === "code" || notes[k].kind === "alarm";
  const left = notes.map((_, k) => k).filter((k) => !(rules.once && notes[k].twin) && !(rules.quiet && notes[k].kind === "ad"));
  return rules.first ? [...left.filter(urgent), ...left.filter((k) => !urgent(k))] : left;
}

/** Finishing somebody's sentence: the three most ordered dishes that start like this, and how many tickets you went through to know. */
export function finish(orders: { word: string; n: number }[], said: string, ready: boolean): { top: string[]; read: number } {
  const fit = said ? orders.filter((x) => x.word.toLowerCase().startsWith(said)) : [];
  return { top: [...fit].sort((a, b) => b.n - a.n).slice(0, 3).map((x) => x.word), read: !said ? 0 : ready ? 1 : fit.reduce((a, x) => a + x.n, 0) };
}

/** A film on a train, in pieces of `secs` seconds. Each piece weighs what its quality says; if it isn't there in time, the film stops. */
export function onTrain(signal: number[], picks: number[], secs: number): { stored: number; stop: number }[] {
  let stored = 0;
  return picks.map((size, k) => {
    const takes = (size / signal[k]) * secs, stop = k ? Math.max(0, takes - stored) : 0;
    stored = Math.max(0, stored - (k ? takes : 0)) + secs;
    return { stored, stop };
  });
}
/** What a player does: the best quality that, with the last signal it saw, arrives well before what's stored runs out. */
export const rung = (sizes: number[], last: number, stored: number, secs: number) => [...sizes].reverse().find((x) => (x / last) * secs <= stored * 0.6) ?? sizes[0];

/** The shortest way by road in a town with a river: you can't cross where there's water. */
export function drive(rows: string[], from: number, to: number): number[] {
  const wide = rows[0].length, cells = rows.join(""), before = new Map<number, number>([[from, -1]]), line = [from];
  for (const c of line) {
    if (c === to) break;
    for (const d of [c - wide, c + wide, ...(c % wide ? [c - 1] : []), ...((c + 1) % wide ? [c + 1] : [])]) if (d >= 0 && d < cells.length && cells[d] !== "~" && !before.has(d)) { before.set(d, c); line.push(d); }
  }
  const path: number[] = [];
  for (let c = to; c !== -1 && before.has(c); c = before.get(c)!) path.unshift(c);
  return path;
}

/** Tourists ask what's nearby. Whoever asks from a place that already has its list takes that one: is it the exact spot, the block or the whole city? */
export function lists(people: [number, number][], block: number): { made: boolean[]; keys: string[] } {
  const keys = people.map(([x, y]) => (block ? `${Math.floor(x / block)},${Math.floor(y / block)}` : `${x},${y}`));
  return { keys, made: keys.map((k, i) => keys.indexOf(k) === i) };
}

/** Two people change the same sentence at once: one erases `gone`, the other adds `more` before `spot`. What does each of them end up reading? */
export function bothWrote(text: string, gone: string, more: string, spot: string, how: "last" | "asis" | "shift"): [string, string] {
  const at = text.indexOf(spot), out = text.indexOf(gone), put = (x: string, p: number) => x.slice(0, p) + more + x.slice(p), cut = (x: string) => x.replace(gone, "");
  const first = put(text, at), second = cut(text);
  if (how === "last") return [second, second];
  return [cut(first), put(second, how === "shift" && out < at ? at - gone.length : at)];
}

/** Free ice creams: so many for each family a day, at several stands, and four children who run to all of them at once. How many does each stand give in each round? */
export function scoops(how: "alone" | "look" | "step", stands: number, limit: number, rounds: number): number[] {
  const given = Array.from({ length: stands }, () => 0);
  for (let r = 0; r < rounds; r++) {
    const board = given.reduce((a, b) => a + b, 0);
    for (let k = 0; k < stands; k++) if ((how === "alone" ? given[k] : how === "look" ? board : given.reduce((a, b) => a + b, 0)) < limit) given[k]++;
  }
  return given;
}

export type Recipe = { house: number; page: number };
/** Copying a street's recipes with several helpers, a minute for each. Do they take them as they turn up, or is there a line for each door? What's copied each minute? */
export function doorsteps(found: Recipe[], helpers: number, byHouse: boolean, once: boolean): Recipe[][] {
  const same = (a: Recipe, b: Recipe) => a.house === b.house && a.page === b.page, list = once ? found.filter((x, k) => found.findIndex((y) => same(x, y)) === k) : found, minutes: Recipe[][] = [];
  if (!byHouse) for (let k = 0; k < list.length; k += helpers) minutes.push(list.slice(k, k + helpers));
  else for (const x of list) { let m = 0; while (minutes[m] && (minutes[m].length === helpers || minutes[m].some((y) => y.house === x.house) || minutes.slice(m + 1).some((v) => v.some((y) => y.house === x.house)))) m++; (minutes[m] ??= []).push(x); }
  return minutes;
}

/** Neighbours who each keep your note. How many have to say "noted", how many do you ask, and is the last one out? The worst luck: you ask the ones who noted it last. */
export function keepers(n: number, write: number, read: number, out: boolean): { wrote: number[]; asked: number[]; saw: boolean; sure: boolean } {
  const home = Array.from({ length: n - (out ? 1 : 0) }, (_, k) => k), wrote = home.length < write ? [] : home.slice(0, write), asked = !wrote.length || home.length < read ? [] : home.slice(-read);
  return { wrote, asked, saw: asked.some((k) => wrote.includes(k)), sure: write + read > n };
}

/** Ten waiters who each know a part of the menu by heart. Of a hundred questions, how many does each one answer, and how many end up in the kitchen? */
export function byHeart(waiters: number, knows: number, missing: boolean, spare: boolean, soup: number): { each: number[]; kitchen: number } {
  const each = Array.from({ length: waiters }, (_, k) => (100 - soup) / waiters + (k === 0 ? soup : 0)), gone = missing && !spare ? each.at(-1)! : 0;
  return { each: each.map((x, k) => (gone && k === waiters - 1 ? 0 : x)), kitchen: Math.round(((100 - gone) * (100 - knows)) / 100 * 10 + gone * 10) / 10 };
}

/** A cake shop's till: Ana pressed twice, the bank went quiet, and then it said "paid" two times. How much is charged and how many cakes go out? */
export function till(right: boolean[]): { charged: number; cakes: number } {
  const again = (right[0] === false ? 1 : 0) + (right[1] === false ? 1 : 0);
  return { charged: 1 + again, cakes: 1 + again + (right[2] === false ? 1 : 0) };
}

/** Money that goes from one bank to another. Which step is first, is it noted as being on the way, does the light go out halfway, and is it back? */
export function courier(how: "give" | "take" | "note", from: number, to: number, n: number, cut: boolean, back: boolean): { from: number; way: number; to: number } {
  if (!cut || (how === "note" && back)) return { from: from - n, way: 0, to: to + n };
  return how === "give" ? { from, way: 0, to: to + n } : { from: from - n, way: how === "note" ? n : 0, to };
}

export type Fan = { who: string; seat: number; at: number; pays: number | null };
export type Seated = { at: number; who: string; what: "sit" | "move" | "none" | "pay" | "clash"; seat: number };
/** A cinema with few seats. You leave your jacket on one and go to pay. Is the jacket worth nothing, does it last for ever, or only some minutes? */
export function jackets(fans: Fan[], seats: number, rule: "none" | "ever" | "timed", mins: number): Seated[] {
  const sold: (string | null)[] = Array(seats).fill(null), held: { who: string; until: number }[] = [], out: Seated[] = [], due: { at: number; who: string; seat: number }[] = [];
  const pay = (now: number) => { for (const d of due.splice(0).sort((a, b) => a.at - b.at)) if (d.at > now) due.push(d); else { const ok = sold[d.seat] === null; if (ok) sold[d.seat] = d.who; out.push({ at: d.at, who: d.who, what: ok ? "pay" : "clash", seat: d.seat }); } };
  for (const f of fans) {
    pay(f.at);
    const free = (k: number) => sold[k] === null && (rule === "none" || !held[k] || held[k].until < f.at), seat = free(f.seat) ? f.seat : Array.from({ length: seats }, (_, k) => k).findIndex(free);
    out.push({ at: f.at, who: f.who, what: seat < 0 ? "none" : seat === f.seat ? "sit" : "move", seat });
    if (seat < 0) continue;
    held[seat] = { who: f.who, until: rule === "ever" ? Infinity : f.at + mins };
    if (f.pays !== null) due.push({ at: f.at + f.pays, who: f.who, seat });
  }
  pay(Infinity);
  return out;
}

/** Feeding the dog in a house of three. How many suppers does it get, depending on the rule and on what happens to Leo? */
export function supper(rule: "none" | "name" | "clock" | "bowl", leo: "well" | "before" | "after"): number {
  const his = leo === "before" ? 0 : 1;
  return rule === "none" ? his + 1 : rule === "name" ? his : rule === "clock" ? (leo === "well" ? 1 : his + 1) : 1;
}

/** Cut a text into pieces: every so many letters, or after each comma. */
export const cutUp = (text: string, byComma: boolean, size: number) => (byComma ? text.match(/[^,]+,?\s*/g) ?? [] : text.match(new RegExp(`.{1,${size}}`, "g")) ?? []);
/** Which pieces of the new version did the other side not have? */
export const unseen = (before: string[], now: string[]) => now.map((x) => !before.includes(x));
export type Mail = { who: number; n: number };
/** Letters shared out over several lines, and each line with one clerk (one of them is slow). Which clerk hands each one over, and in which minute? */
export function clerks(mail: Mail[], lines: number, workers: number, byName: boolean): { line: number; by: number; done: number }[] {
  const busy = Math.min(workers, lines), clock = Array.from({ length: busy }, () => 0);
  return mail.map((m, k) => { const line = (byName ? m.who : k) % lines, by = line % busy; clock[by] += by === 0 ? 2 : 1; return { line, by, done: clock[by] }; });
}

/** A fridge's temperature, minute by minute. What's written down: everything, only the changes, or a dot when it's the same? Null is a broken thermometer. */
export function fridge(temps: (number | null)[], how: "all" | "skip" | "dot"): string[] {
  let last: number | null = null;
  return temps.map((x, k) => {
    if (x === null) return "";
    const was = last, full = `10:${String(k).padStart(2, "0")} ${x}°`; last = x;
    return how === "all" || was === null ? full : how === "skip" ? (x === was ? "" : full) : x === was ? "·" : `${x > was ? "+" : "−"}${Math.abs(x - was)}`;
  });
}

/** Flyers counted minute by minute: some handed in twice, a minute that's gone over again, and one that comes in late. What does the day's count say, and the night's? */
export function flyers(real: number[], twice: number, late: number, byNumber: boolean, replace: boolean): { minutes: number[]; night: number } {
  return { minutes: real.map((x, k) => (k === 1 ? (x + (byNumber ? 0 : twice)) * (replace ? 1 : 2) : k === real.length - 1 ? x - late : x)), night: real.reduce((a, b) => a + b, 0) };
}

/** A vote in several classes. Does each one count its own votes, or all the votes for some of the flavours? And how many names does it send? */
export function ballots(votes: number[][], shared: boolean, first: number): { lists: { what: number; n: number; sent: boolean }[][]; winner: { what: number; n: number } } {
  const classes = votes.length, all = votes[0].map((_, f) => votes.reduce((a, v) => a + v[f], 0));
  const lists = votes.map((v, c) => (shared ? all : v).map((n, what) => ({ what, n })).filter((x) => (shared ? x.what % classes === c : x.n > 0)).sort((a, b) => b.n - a.n).map((x, k) => ({ ...x, sent: k < first })));
  const sum = all.map((_, what) => ({ what, n: lists.flat().filter((x) => x.sent && x.what === what).reduce((a, x) => a + x.n, 0) }));
  return { lists, winner: sum.reduce((a, x) => (x.n > a.n ? x : a)) };
}

/** People in a line by points. How many things do you look at to know your place, and how many are rewritten when the one in `from` goes up to `to`? */
export function lineup(way: "count" | "shirt" | "signs", place: number, every: number, from: number, to: number): { looks: number; writes: number } {
  if (way === "count") return { looks: place - 1, writes: 0 };
  if (way === "shirt") return { looks: 1, writes: from - to + 1 };
  return { looks: Math.floor((place - 1) / every) + ((place - 1) % every), writes: Math.floor((from - 1) / every) - Math.floor((to - 1) / every) };
}

/** At some minute of the day, one person loses a key and another is given one. The assistant looks at a list that's copied every so often. For how many minutes is each of them treated as before? */
export function keylist(at: number, every: number, ring: boolean): { lost: number; given: number } {
  const wait = Math.ceil(at / every) * every - at || every;
  return { lost: ring ? 0 : wait, given: wait };
}

export type Claim = { own: boolean; amount: number; trick: boolean };
/** Somebody asks for their money back. Who decides: a kind heart, a sign with a limit, or a till that looks at whose ticket it is? */
export function refunds(claims: Claim[], way: "heart" | "sign" | "till", limit: number): ("paid" | "no" | "boss")[] {
  return claims.map((c) => way === "heart" ? "paid" : way === "sign" ? (c.trick || c.amount <= limit ? "paid" : "no") : !c.own ? "no" : c.amount <= limit ? "paid" : "boss");
}

export type Guest = { trips: number; plate: number };
/** A buffet, in rounds, with so many grams of food. What does each guest eat if there's no rule, a limit of trips, or a limit of grams? */
export function buffet(guests: Guest[], food: number, rule: "none" | "trips" | "grams", limit: number): { eaten: number[]; left: number } {
  const eaten = guests.map(() => 0); let left = food;
  for (let trip = 0; trip < Math.max(...guests.map((g) => g.trips)); trip++) guests.forEach((g, k) => {
    if (trip >= g.trips || (rule === "trips" && trip >= limit)) return;
    const take = Math.min(g.plate, left, rule === "grams" ? limit - eaten[k] : Infinity); eaten[k] += take; left -= take;
  });
  return { eaten, left };
}

/** Somebody types, stops for a moment after each word, and a friend whispers what comes next. After which letters does the friend think, and after which do they get there in time? */
export function whisper(text: string, wait: number, think: number, key = 120, pause = 900): { asked: number[]; shown: number[] } {
  const letters = [...text].map((c, k) => ({ c, k })).filter((x) => x.c !== " "), gap = (k: number) => (k === text.length - 1 ? Infinity : text[k + 1] === " " ? pause : key);
  const asked = letters.map((x) => x.k).filter((k) => gap(k) > wait);
  return { asked, shown: asked.filter((k) => gap(k) > wait + think) };
}

export type Sold = { ticket: number; price: number; back?: boolean };
/** What was sold, a line for each thing, and in each line also the ticket's total. Which column do you add up, and do you take off what was given back? */
export function totals(lines: Sold[], byTicket: boolean, less: boolean): number {
  const all = (n: number) => lines.filter((l) => l.ticket === n).reduce((a, l) => a + l.price, 0);
  return lines.filter((l) => !(less && l.back)).reduce((a, l) => a + (byTicket ? all(l.ticket) : l.price), 0);
}

export type Paper = { lines: number[]; total: number; account: string; known: string | null };
/** What was read off some invoices. Which ones does each check stop: the sum, the account's last digit (the sum of the others), and the account you already know? */
export function smudges(papers: Paper[], checks: ("sum" | "digit" | "known")[]): boolean[] {
  const fails = { sum: (p: Paper) => p.lines.reduce((a, b) => a + b, 0) !== p.total, digit: (p: Paper) => [...p.account.slice(0, -1)].reduce((a, d) => a + Number(d), 0) % 10 !== Number(p.account.at(-1)), known: (p: Paper) => p.known !== null && p.known !== p.account };
  return papers.map((p) => checks.some((c) => fails[c](p)));
}

/** Some opinions, each with what it mentions and whether it liked it. A stroke for each one. */
export function poll(says: { what: number; good: boolean }[][], things: number): { good: number; bad: number }[] {
  return Array.from({ length: things }, (_, k) => ({ good: says.filter((r) => r.some((x) => x.what === k && x.good)).length, bad: says.filter((r) => r.some((x) => x.what === k && !x.good)).length }));
}

/** Some questions to look into at the library, and some friends. How long do they take, how many have nothing to do, and how many pages land on your desk? */
export function library(questions: number, friends: number, hours: number, pages: number): { hours: number; idle: number; pages: number } {
  return { hours: Math.ceil(questions / friends) * hours, idle: Math.max(0, friends - questions), pages: questions * pages };
}

/** You ring several shops, all at once or one after another, and hang up on whoever takes too long. How many answer, and how long do you wait? */
export function phones(times: number[], limit: number, together: boolean): { answered: number; wait: number } {
  const each = times.map((x) => Math.min(x, limit));
  return { answered: times.filter((x) => x <= limit).length, wait: together ? Math.max(...each) : each.reduce((a, b) => a + b, 0) };
}

/** Somebody talks and stops now and then. If you speak after so many seconds of silence, after which sentences do you interrupt? And if you only do it when the sentence sounds finished? */
export function silence(says: { pause: number; done: boolean }[], wait: number, meaning: boolean): number[] {
  return says.map((_, k) => k).filter((k) => !says[k].done && !meaning && says[k].pause > wait);
}

/** Where some arrows landed. How many hit the target, if it's painted before throwing? And if it's painted afterwards, round each arrow? */
export function target(arrows: number[], from: number, to: number, after: boolean): number {
  return after ? arrows.length : arrows.filter((x) => x >= from && x <= to).length;
}

/** Some teams who take taxis. Something happens today: how many teams have a problem, if each has its own account, if they all share a card, or if reception does the ringing? */
export function reception(teams: number, way: "each" | "shared" | "desk", event: "lost" | "bill" | "strike"): number {
  return way === "desk" || (way === "each" && event === "lost") ? 1 : teams;
}

/** Two robots pick up crumbs, taking turns on the same floor. Are the crumbs put back before each go? */
export function vacuums(a: number[], b: number[], crumbs: number, again: boolean): { a: number[]; b: number[] } {
  let floor = crumbs; const go = (can: number) => { if (again) floor = crumbs; const got = Math.min(can, floor); floor -= got; return got; }, out = { a: [] as number[], b: [] as number[] };
  a.forEach((x, k) => { out.a.push(go(x)); out.b.push(go(b[k])); });
  return out;
}

export type Client = { at: number; cut: string };
/** Some hairdressers who remember the cuts they've already done. Does each person go to whoever's free, to whoever knows their cut, or to whoever would finish first? */
export function barbers(clients: Client[], chairs: number, way: "free" | "usual" | "wise", known: number, fresh: number): { who: number; told: boolean; minutes: number }[] {
  const until = Array(chairs).fill(0) as number[], knows = until.map(() => new Set<string>());
  return clients.map((c) => {
    const start = (k: number) => Math.max(c.at, until[k]), takes = (k: number) => (knows[k].has(c.cut) ? known : fresh), least = (f: (k: number) => number) => until.map((_, k) => k).reduce((m, k) => (f(k) < f(m) ? k : m)), mine = knows.findIndex((x) => x.has(c.cut));
    const who = way === "wise" ? least((k) => start(k) + takes(k)) : way === "usual" && mine >= 0 ? mine : least(start), told = !knows[who].has(c.cut), end = start(who) + takes(who);
    until[who] = end; knows[who].add(c.cut); return { who, told, minutes: end - c.at };
  });
}

export type Boot = { size: number; sold: "no" | "before" | "today" };
/** Some boxes, the most similar to what you ask for first. Which ones do you get, if the size is asked for before or after going to the storeroom, and if today's sales are on the list or not? */
export function boots(boxes: Boot[], size: number, bring: number, before: boolean, live: boolean): number[] {
  const ok = (k: number) => boxes[k].size === size && boxes[k].sold !== "before" && !(live && boxes[k].sold === "today"), all = boxes.map((_, k) => k);
  return before ? all.filter(ok).slice(0, bring) : all.slice(0, bring).filter(ok);
}

/** A bookshop that recommends. How many hours of reading a day, if the books are read for each customer, or once, writing a card? */
export function bookshop(books: number, customers: number, read: number, card: number, once: boolean): number {
  return once ? books * read + (customers * books * card) / 60 : customers * books * read;
}

export type Post = { like: number; comment: number; hide: number };
/** Some posts, and what 100 people do on seeing each one. In what order do they go, depending on what you count? */
export function mixer(posts: Post[], w: Post): { k: number; score: number }[] {
  return posts.map((p, k) => ({ k, score: p.like * w.like + p.comment * w.comment + p.hide * w.hide })).sort((a, b) => b.score - a.score);
}

export type Offer = { pays: number; of: number; guess: number };
/** Some shops want your wall. Each pays when something happens, and out of 10,000 people it happens to so many. Who gets it, and how much do you really earn? */
export function poster(offers: Offer[], way: "pays" | "liked" | "both", wrong: boolean): { who: number; earns: number } {
  const n = (o: Offer) => (wrong ? o.guess : o.of), worth = (o: Offer) => (way === "pays" ? o.pays : way === "liked" ? n(o) : o.pays * n(o));
  const who = offers.reduce((m, o, k) => (worth(o) > worth(offers[m]) ? k : m), 0); return { who, earns: offers[who].pays * offers[who].of };
}

export type Order = { amount: number; doubt: number };
export type Reply = "yes" | "ask" | "no";
/** What it costs you, on average, to say yes, to ask for proof or to say no to an order that you doubt so much. You earn 3 of every 10 dollars, and somebody annoyed costs you 20. */
export function doubtCost({ amount, doubt }: Order, reply: Reply): number {
  const p = doubt / 100; return reply === "yes" ? p * amount : reply === "ask" ? 5 + p * amount * 0.1 : (1 - p) * (amount * 0.3 + 20);
}
/** What's answered to each order: yes to all of them, no to anybody who's doubted more than so much, or whatever's cheapest for each one. */
export function doubts(orders: Order[], rule: "all" | "line" | "each", line: number): { reply: Reply; cost: number }[] {
  return orders.map((o) => { const reply: Reply = rule === "all" ? "yes" : rule === "line" ? (o.doubt > line ? "no" : "yes") : (["yes", "ask", "no"] as const).reduce((m, x) => (doubtCost(o, x) < doubtCost(o, m) ? x : m)); return { reply, cost: doubtCost(o, reply) }; });
}

export type Notes = { known: number; clear: number; close: number; hard: number };
/** Some notes to check, and three sieves you can put before the people. How many does the careful reader read, and how many reach a person? */
export function sieves(n: Notes, on: ("list" | "quick" | "careful")[]): { read: number; people: number } {
  const has = (x: "list" | "quick" | "careful") => on.includes(x), left = { ...n };
  if (has("list")) left.known = 0;
  if (has("quick")) left.clear = 0;
  const read = has("careful") ? left.known + left.clear + left.close + left.hard : 0;
  return { read, people: has("careful") ? left.hard : left.known + left.clear + left.close + left.hard };
}

/** Somebody learns to drive. What do they practise: what comes up most, a bit of everything, or what goes worst? Each lesson takes away a fifth of what's missing. */
export function learner(skills: number[], share: number[], lessons: number, how: "most" | "even" | "worst"): number[] {
  const miss = skills.map((x) => 100 - x), top = (v: number[]) => v.indexOf(Math.max(...v));
  for (let k = 0; k < lessons; k++) miss[how === "most" ? top(share) : how === "even" ? k % miss.length : top(miss)] *= 0.8;
  return miss.map((x) => 100 - x);
}

/** Some days in a kitchen. You cook every day, or you spend a day teaching each of the first `teach` cooks, who make so many more dishes from the next day on. */
export function chef(days: number, mine: number, cooks: number, each: number, more: number, teach: number): number {
  let n = cooks * each * days; for (let d = 0; d < days; d++) n += (d < teach ? 0 : mine) + Math.min(d, teach) * more;
  return n;
}

/** Some questions that come up in a shared flat. Which ones are still open, if they're talked over one by one, if there's a nice wish on the fridge, or if there's a rule that settles some of them? */
export function motto(settled: boolean[], way: "talk" | "wish" | "rule"): number[] {
  return settled.map((_, k) => k).filter((k) => way !== "rule" || !settled[k]);
}

/** Some people who look at the plan of a house. Each sees a fault (or none). What you didn't ask about is found once the house is built. */
export function blueprint(faults: number[], shown: number[]): { late: number[]; cost: number } {
  const late = faults.map((_, k) => k).filter((k) => faults[k] > 0 && !shown.includes(k)); return { late, cost: late.reduce((a, k) => a + faults[k], 0) };
}

/** Some odd things in an old house. Some still do their job. Do you take them all away, leave them all, or read the note? */
export function oddities(needed: boolean[], way: "take" | "leave" | "read"): ("right" | "broken" | "useless")[] {
  return needed.map((x) => (way === "read" ? "right" : way === "take" ? (x ? "broken" : "right") : x ? "right" : "useless"));
}

export type Choosing = { undo: number; wrong: boolean };
/** Some decisions; your first idea is wrong in some of them, and undoing it takes so many days. Do you think all of them over, none, or only the ones that are hard to undo? */
export function tattoo(list: Choosing[], think: number, way: "all" | "none" | "hard", line: number): { slow: number[]; thinking: number; undoing: number } {
  const slow = list.map((_, k) => k).filter((k) => way === "all" || (way === "hard" && list[k].undo > line));
  return { slow, thinking: slow.length * think, undoing: list.reduce((a, x, k) => a + (x.wrong && !slow.includes(k) ? x.undo : 0), 0) };
}

/** Your own moped or a delivery company. How much does each one cost after so many months, looking only at the purchase or at everything? */
export function moped(buy: number, keep: number, rent: number, months: number, all: boolean): { own: number; hire: number } {
  return { own: buy + (all ? keep * months : 0), hire: rent * months };
}

/** Some neighbours vote. Whoever has a worry votes no, unless you've been to see them first and sorted it out. */
export function neighbours(worried: boolean[], seen: number[]): boolean[] { return worried.map((x, k) => !x || seen.includes(k)); }

/** Somebody listens for so many seconds. Which sentences do they get to hear whole? */
export function mechanic(secs: number[], order: number[], patience: number): number[] {
  let t = 0; return order.filter((k) => { t += secs[k]; return t <= patience; });
}

export type Mess = { ugly: number; minutes: number; times: number; hours: number };
/** Some untidy places and a few hours. Which ones do you tidy up, and how many minutes a month do you save? */
export function mess(places: Mess[], hours: number, way: "ugly" | "lost"): { done: number[]; saved: number } {
  const worth = (p: Mess) => (way === "ugly" ? p.ugly : p.minutes * p.times); let left = hours;
  const done = places.map((_, k) => k).sort((a, b) => worth(places[b]) - worth(places[a])).filter((k) => { if (places[k].hours > left || !worth(places[k])) return false; left -= places[k].hours; return true; });
  return { done, saved: done.reduce((a, k) => a + places[k].minutes * places[k].times, 0) };
}

export type Job = { wow: number; marks: number[] };
/** The first job for a robot: the most striking one, the one with most points, or the one with the biggest product, where a single low mark drags it down? */
export function robot(jobs: Job[], way: "wow" | "add" | "times"): number[] {
  return jobs.map((j) => (way === "wow" ? j.wow : way === "add" ? j.marks.reduce((a, b) => a + b, 0) : j.marks.reduce((a, b) => a * b, 1)));
}

/** An app that promises to save you time. How many minutes does it save: by how it feels, against last month, or against somebody without it, in the same weeks? */
export function gps(me: [number, number], friend: [number, number], felt: number, way: "feel" | "before" | "friend"): number {
  return way === "feel" ? felt : me[0] - me[1] - (way === "friend" ? friend[0] - friend[1] : 0);
}

/** A juice stall, month by month. Which one is the worst, if you look at what you spent or at what each glass cost you? */
export function lemonade(months: { spent: number; cups: number }[], way: "total" | "each"): { values: number[]; worst: number } {
  const values = months.map((m) => (way === "total" ? m.spent : m.spent / m.cups)); return { values, worst: values.lastIndexOf(Math.max(...values)) };
}

/** A pipe has burst. How many minutes does the water run, depending on what's done first and on whether somebody's in charge? */
export function leak(find: number, tap: number, muddle: number, first: "find" | "tap", chief: boolean): number { return (first === "find" ? find : tap) + (chief ? 0 : muddle); }

export type Piece = { secs: number; tells: "where" | "mine" | "did" | "end" | "learnt" | null };
/** A story told in pieces. How long does it take, and what do its listeners find out? */
export function tale(pieces: Piece[], kept: number[]): { secs: number; told: string[] } {
  const on = pieces.filter((_, k) => kept.includes(k)); return { secs: on.reduce((a, p) => a + p.secs, 0), told: on.flatMap((p) => p.tells ?? []) };
}

/** A parade float in pieces. One piece is new to everybody, and its size changes the ones already made: those are made again. Weeks in which each is ready, and in all. */
export function parade(weeks: number[], fresh: number, order: number[]): { ends: number[]; again: number; total: number } {
  let at = 0;
  const ends = order.map((k) => (at += weeks[k])), again = order.slice(0, order.indexOf(fresh)).reduce((a, k) => a + weeks[k], 0);
  return { ends, again, total: at + again };
}

/** You leave so many minutes before. On how many of those days would you have arrived in time, and how long would you have waited, on average? */
export function airport(days: number[], minutes: number): { ok: number; wait: number } {
  const good = days.filter((d) => d <= minutes);
  return { ok: good.length, wait: good.length ? good.reduce((a, d) => a + minutes - d, 0) / good.length : 0 };
}

export type Fault = { cost: number; days: number };
/** Each broken thing costs you so much a day until it's repaired, and you repair them one by one. What do you lose, in this order? */
export function faults(list: Fault[], order: number[]): { ends: number[]; total: number } {
  let at = 0;
  const ends = order.map((k) => (at += list[k].days));
  return { ends, total: order.reduce((a, k, i) => a + list[k].cost * ends[i], 0) };
}

/** What a child does when you pay for toys picked up, for minutes tidying, or when you just look at the room together. */
export function toys(floor: number, speed: number, hour: number, by: "toys" | "minutes" | "room"): { picked: number; minutes: number; left: number } {
  if (by === "toys") return { picked: speed * hour, minutes: hour, left: floor }; // what's picked up is dropped again, to pick it up once more
  return { picked: floor, minutes: by === "minutes" ? hour * 2 : Math.round(floor / speed), left: 0 };
}

export type Remark = { minutes: number; key: boolean };
/** Your friend corrects what you say, in the order you say it, until there's no time left. What gets corrected? */
export function resume(notes: Remark[], order: number[], time: number): number[] {
  let at = 0;
  return order.filter((k) => (at += notes[k].minutes) <= time);
}

/** Marks said out loud: whoever comes after the first moves so far towards that mark. With `first` null, each one writes before anybody talks. */
export function jury(marks: number[], first: number | null, pull: number): number[] {
  return marks.map((m, k) => (first === null || k === first ? m : m + (marks[first] - m) * pull));
}

/** What you did yourself, and what you only watched: for each thing you could tell, how many of their questions can you answer? */
export function treehouse(answers: boolean[][]): number[] {
  return answers.map((a) => a.filter(Boolean).length);
}

/** The house is cold for one of several reasons, and each answer rules some out. Which ones could it still be? */
export function chilly(fits: boolean[][], asked: number[]): number[] {
  return fits.map((_, k) => k).filter((k) => asked.every((q) => fits[k][q]));
}

/** A friend's plan has a few things that will go wrong, and there's time to say only some. How many hours of the trip are lost? */
export function camping(harm: number[], said: number[]): number {
  return harm.reduce((a, h, k) => a + (said.includes(k) ? 0 : h), 0);
}

/** An exam with a calculator that has a key that sticks: by hand, trusting it, or looking at each answer. Using it when it isn't allowed is worth nothing. */
export function calculator(sums: number, minutes: number, way: { per: number; slips: number; uses: boolean }, allowed: boolean): { done: number; wrong: number; marks: number } {
  const done = Math.min(sums, Math.floor(minutes / way.per)), wrong = way.slips ? Math.floor(done / way.slips) : 0;
  return { done, wrong, marks: way.uses && !allowed ? 0 : done - wrong };
}

/** A project for the science fair: each part takes minutes and earns points, and going over the time costs you. */
export function fair(jobs: { minutes: number; points: number }[], chosen: number[], time: number, fine: number): { minutes: number; points: number; over: number } {
  const minutes = chosen.reduce((a, k) => a + jobs[k].minutes, 0), over = Math.max(0, minutes - time);
  return { minutes, over, points: Math.max(0, chosen.reduce((a, k) => a + jobs[k].points, 0) - (over ? fine : 0)) };
}

/** You write from far away: each thing you left out is a question, and each question takes so many hours to come and go. */
export function catsitter(pieces: number, said: number[], gap: number): number {
  return (pieces - said.length) * gap;
}

/** Something on loan for a few weeks. Is there a number agreed on before, and which week do you look at? With no number, nobody decides anything. */
export function trial(weeks: number[], bar: number | null, look: "first" | "last"): { uses: number; keep: boolean | null } {
  const uses = weeks[look === "first" ? 0 : weeks.length - 1];
  return { uses, keep: bar === null ? null : uses >= bar };
}

/** You show things in some order to somebody who leaves after a while. Which ones did they see to the end? */
export function showing(mins: number[], order: number[], stays: number): number[] {
  let at = 0;
  return order.filter((k) => (at += mins[k]) <= stays);
}

/** One person's card in two address books, for a week. On Tuesday morning somebody writes the new phone in the first; that afternoon somebody else
 * corrects the street in the second. They're copied every so many days (0: at once). Without an owner for each thing, the card written last wins whole. */
export function books(every: number, owner: boolean): { phone: boolean; street: boolean; wrong: number } {
  const a = { phone: false, street: false, at: 0 }, b = { ...a };
  const copy = () => {
    if (owner) { b.phone = a.phone; a.street = b.street; }
    else if (a.at > b.at) Object.assign(b, a);
    else Object.assign(a, b);
  };
  let wrong = 0;
  for (let day = 1; day <= 7; day++) {
    if (day === 2) { Object.assign(a, { phone: true, at: 1 }); if (!every) copy(); Object.assign(b, { street: true, at: 2 }); if (!every) copy(); }
    if (day > 1 && !(a.phone && a.street && b.phone && b.street)) wrong++;
    if (every && day % every === 0) copy(); // at night, once the day's over
  }
  return { phone: a.phone && b.phone, street: a.street && b.street, wrong };
}

/** You cook for several homes and a recipe needs correcting: in your kitchen, going to each of theirs, or leaving a sheet that some take a while to read. */
export function kitchen(homes: number, way: "mine" | "visit" | "leaflet", hours: number, slow: number): { hours: number; leaves: boolean; old: number } {
  return { hours: way === "visit" ? hours * homes : hours, leaves: way === "mine", old: way === "leaflet" ? Math.floor(homes / slow) : 0 };
}

/** Of so many people, how many get past each step; `fix` makes one step easier. */
export function funnel(people: number, rates: number[], fix: { step: number; to: number } | null): number[] {
  let left = people;
  return rates.map((r, k) => Math.round((left *= (fix?.step === k ? fix.to : r) / 100)));
}

/** So many children and one hour: first you talk, then each one needs a few minutes with somebody holding the saddle. With `help`, whoever can already ride holds one too. */
export function bikes(kids: number, hour: number, talk: number, each: number, help: boolean): { ride: number; minutes: number } {
  let ride = 0, minutes = talk;
  while (ride < kids && minutes + each <= hour) { ride = Math.min(kids, ride + 1 + (help ? ride : 0)); minutes += each; }
  return { ride, minutes };
}
