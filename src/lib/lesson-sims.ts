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
