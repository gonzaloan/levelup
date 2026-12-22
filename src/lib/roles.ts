// Roles on the client: the target (role + level), the practices you have rehearsed, and how ready
// you are for the role's loop (docs/specs/roles.md). Readiness is pure and unit-tested; the data
// comes from the lazy src/generated/roles-<locale>.json, built from content/roles by the gate.

import { asRecord, isNum, recordOf } from "./storage";

export type Level = "senior" | "staff" | "principal";
export const LEVELS: Level[] = ["senior", "staff", "principal"];
/** Display names (the same in both languages; a server page can import this, unlike a client module). */
export const LEVEL_NAME: Record<"en" | "es", Record<Level, string>> = {
  en: { senior: "Senior", staff: "Staff", principal: "Principal" },
  es: { senior: "Senior", staff: "Staff", principal: "Principal" },
};

export interface SkillView { id: string; t: string; core: boolean; concepts: string[]; problems: string[]; projects: { id: string; n: number }[] }
export interface StageView { stage: string; t: string; fmt: string; practice: string; route: string; from?: "staff" | "principal" }
export interface RoleView { id: string; t: string; sum: string; skills: SkillView[]; loop: StageView[]; scope: string[] }
export interface PracticeView { id: string; route: string; icon: string; t: string; sub: string }
/** `order`: every concept id in study-path order. */
export interface RolesData { order: string[]; roles: RoleView[]; practices: PracticeView[] }

/** A stage marked `from: "staff"` is part of the loop at staff and principal, not senior. */
export const stageApplies = (st: Pick<StageView, "from">, level: Level) => !st.from || LEVELS.indexOf(level) >= LEVELS.indexOf(st.from);

/* ---------- Readiness ---------- */

/** A rehearsal counts fully for this long; after that, half: interview skills fade too. */
export const FRESH_DAYS = 30;
/** Learning the skills is most of being ready; rehearsing each stage of the loop is the rest. */
export const SKILL_SHARE = 0.7;
/** Problems that show a coding skill is practiced, not only read about. */
const PROBLEMS_FOR_FULL = 3;

export interface ReadinessInput {
  role: RoleView;
  level: Level;
  studied: (concept: string) => boolean;
  solved: (problem: string) => boolean;
  /** Milestones done in a project. */
  milestones: (project: string) => number;
  /** When a practice was last done (ms), if ever. */
  practiced: (practice: string) => number | undefined;
  /** Concepts in study-path order: the next concept follows it. */
  order: string[];
  now: number;
}
export interface SkillScore { id: string; t: string; core: boolean; cov: number }
export interface Readiness {
  pct: number;
  skills: SkillScore[];
  /** One entry per stage of the loop at this level: 1 fresh, 0.5 stale, 0 never. */
  stages: { stage: StageView; done: number }[];
  weakest: SkillScore | null;
  nextConcept: string | null;
  nextStage: StageView | null;
}

export function skillCoverage(s: SkillView, i: Pick<ReadinessInput, "studied" | "solved" | "milestones">): number {
  let got = s.concepts.filter(i.studied).length, of = s.concepts.length;
  if (s.problems.length) { of += 1; got += Math.min(1, s.problems.filter(i.solved).length / Math.min(PROBLEMS_FOR_FULL, s.problems.length)); }
  for (const p of s.projects) { of += 1; got += Math.min(1, i.milestones(p.id) / p.n); }
  return of ? got / of : 0;
}

export function readiness(i: ReadinessInput): Readiness {
  const skills = i.role.skills.map((s) => ({ id: s.id, t: s.t, core: s.core, cov: skillCoverage(s, i) }));
  const w = (core: boolean) => (core ? 2 : 1);
  const totalW = skills.reduce((n, s) => n + w(s.core), 0);
  const skillPart = totalW ? skills.reduce((n, s) => n + w(s.core) * s.cov, 0) / totalW : 0;
  const fresh = FRESH_DAYS * 86_400_000;
  const stages = i.role.loop.filter((st) => stageApplies(st, i.level)).map((stage) => {
    const at = i.practiced(stage.practice);
    return { stage, done: at === undefined ? 0 : i.now - at <= fresh ? 1 : 0.5 };
  });
  const stagePart = stages.length ? stages.reduce((n, s) => n + s.done, 0) / stages.length : 0;
  const pct = Math.round(100 * (SKILL_SHARE * skillPart + (1 - SKILL_SHARE) * stagePart));
  const open = skills.filter((s) => s.core && s.cov < 1);
  const weakest = open.length ? open.reduce((a, b) => (b.cov < a.cov ? b : a)) : null;
  const core = new Set(i.role.skills.filter((s) => s.core).flatMap((s) => s.concepts));
  const all = new Set(i.role.skills.flatMap((s) => s.concepts));
  const nextConcept = i.order.find((id) => core.has(id) && !i.studied(id)) ?? i.order.find((id) => all.has(id) && !i.studied(id)) ?? null;
  const nextStage = (stages.find((s) => s.done === 0) ?? stages.find((s) => s.done < 1))?.stage ?? null;
  return { pct, skills, stages, weakest, nextConcept, nextStage };
}

/** The study path with the role's concepts first (path order inside each group). */
export function roleFirst(order: string[], scope: string[]): string[] {
  const inRole = new Set(scope);
  return [...order.filter((id) => inRole.has(id)), ...order.filter((id) => !inRole.has(id))];
}

/* ---------- Target and rehearsals (this browser) ---------- */

/** The target lives in the interview plan's record, so the plan, Inicio and Aprender agree. */
export const PLAN_KEY = "fg.plan.v1";
export const TARGET_EVENT = "fg-target";
export interface Target { role: string; level: Level }
/** Plans saved before roles existed used three coarse roles. */
const LEGACY: Record<string, string> = { swe: "backend-engineer", ai: "ai-engineer", both: "ai-engineer" };

export function parseTarget(raw: unknown): Target | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as { role?: unknown; level?: unknown };
  if (typeof r.role !== "string" || !r.role) return null;
  const level = LEVELS.includes(r.level as Level) ? (r.level as Level) : "staff";
  return { role: LEGACY[r.role] ?? r.role, level };
}

export function loadTarget(): Target | null {
  try { return parseTarget(JSON.parse(localStorage.getItem(PLAN_KEY) ?? "null")); } catch { return null; }
}

export function saveTarget(t: Target | null) {
  try {
    let cur: Record<string, unknown> = {};
    try { cur = asRecord(JSON.parse(localStorage.getItem(PLAN_KEY) ?? "null")); } catch { /* corrupt: start a new one */ }
    if (t) Object.assign(cur, t); else { delete cur.role; delete cur.level; }
    localStorage.setItem(PLAN_KEY, JSON.stringify(cur));
  } catch { /* private mode: the choice lasts this page */ }
  try { window.dispatchEvent(new CustomEvent(TARGET_EVENT)); } catch { /* ignore */ }
  if (t) markAnswered();
}

/** The home asks for a role once. "Not sure yet" is an answer too: it is kept here so the question
 *  does not come back on every visit. */
export const ASK_KEY = "fg.ask.v1";
export function loadAskSkipped(): boolean {
  try { return localStorage.getItem(ASK_KEY) === "skip"; } catch { return false; }
}
export function saveAskSkipped(skip: boolean) {
  try { if (skip) localStorage.setItem(ASK_KEY, "skip"); else localStorage.removeItem(ASK_KEY); } catch { /* private mode: lasts this page */ }
  if (skip) markAnswered();
}
/** `<html data-target>`: the root layout sets it before paint when this browser has a target or
 *  skipped the question; set it too when that happens later, so the home never flashes the question. */
function markAnswered() {
  try { document.documentElement.dataset.target = "1"; } catch { /* no document */ }
}

export const LOOP_KEY = "fg.loop.v1";
export const LOOP_EVENT = "fg-loop";
export type Rehearsals = Record<string, number>;

export function loadRehearsals(): Rehearsals {
  try { const v = JSON.parse(localStorage.getItem(LOOP_KEY) ?? "null"); return recordOf<number>(v, isNum); } catch { return {}; }
}

/** `fromSync` marks a write made by sync itself, so it doesn't schedule another push. */
export function saveRehearsals(r: Rehearsals, opts: { fromSync?: boolean } = {}) {
  try { localStorage.setItem(LOOP_KEY, JSON.stringify(r)); } catch { /* ignore */ }
  try { window.dispatchEvent(new CustomEvent(LOOP_EVENT, { detail: { fromSync: !!opts.fromSync } })); } catch { /* ignore */ }
}

/** Records that a practice was done now (a stage of a loop rehearsed). */
export function markPractice(id: string, now = Date.now()) {
  const r = loadRehearsals();
  r[id] = now;
  saveRehearsals(r);
}

/** Union of two browsers' rehearsals for sync: the latest time wins. */
export function mergeRehearsals(a: Rehearsals, b: Rehearsals): Rehearsals {
  const out: Rehearsals = { ...a };
  for (const [k, v] of Object.entries(b)) if (typeof v === "number" && v > (out[k] ?? 0)) out[k] = v;
  return out;
}
