// "Coding that grows" (problems with `kind: "levels"`): one task in 3-4 levels, each unlocked by
// passing every test of the levels before it. Earlier tests keep running, so a change for level 3
// that breaks level 1 is caught. The unlocked level per problem lives in this browser only.
import { isNum, recordOf } from "../storage";

const KEY = "fg.levels.v1";
export const LEVELS_EVENT = "fg-levels";

type Test = { level?: number };

/** The tests that run at `unlocked`: every level up to and including it. */
export const activeTests = <T extends Test>(tests: T[], unlocked: number): T[] => tests.filter((t) => (t.level ?? 1) <= unlocked);

/** After a run at `unlocked` of `total` levels: the level to show next, and whether the problem is solved. */
export function levelOutcome(allPass: boolean, unlocked: number, total: number): { unlocked: number; solved: boolean } {
  if (!allPass) return { unlocked, solved: false };
  if (unlocked < total) return { unlocked: unlocked + 1, solved: false };
  return { unlocked: total, solved: true };
}

function loadAll(): Record<string, number> {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? "null"); return recordOf<number>(v, isNum); } catch { return {}; }
}

/** The highest unlocked level of a problem (1 when never started). */
export function loadLevel(id: string): number {
  const v = loadAll()[id];
  return Number.isInteger(v) && v >= 1 ? v : 1;
}

export function saveLevel(id: string, level: number) {
  const all = loadAll();
  all[id] = level;
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* ignore */ }
  try { window.dispatchEvent(new CustomEvent(LEVELS_EVENT, { detail: { id, level } })); } catch { /* ignore */ }
}
