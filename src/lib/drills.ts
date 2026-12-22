// Drills (content/drills/*.json, docs/DRILLS.md): the talking and writing stages of a loop —
// project deep dive, decomposition, design-doc review, take-home README, written and async
// answers. Pure helpers here; the timed runner is src/components/practice/DrillRunner.tsx.
// Drafts and attempts stay in this browser (fg.drills.v1).

import { isNum, isObj, isStr, listOf, recordOf } from "./storage";

export type DrillKind = "deep-dive" | "decomposition" | "design-review" | "take-home" | "written" | "async";
export const DRILL_KINDS: DrillKind[] = ["deep-dive", "decomposition", "design-review", "take-home", "written", "async"];
/** The loop practice each kind rehearses (content/practices.json); async messages are written answers. */
export const DRILL_PRACTICE: Record<DrillKind, string> = { "deep-dive": "deep-dive", decomposition: "decomposition", "design-review": "design-review", "take-home": "take-home", written: "written", async: "written" };
/** Kinds rehearsed live with someone across the table; the others are read by a reviewer. */
export const LIVE_KINDS: DrillKind[] = ["deep-dive", "decomposition", "design-review"];

/** Self-assessment per rubric dimension: 1 weak, 2 partly, 3 strong. */
export const GRADES = 3;

export const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

/** Where a word count sits against a field's target range. */
export function wordState(n: number, words?: [number, number]): "short" | "ok" | "long" | null {
  if (!words) return null;
  return n < words[0] ? "short" : n > words[1] ? "long" : "ok";
}

/** A score in 0-100 from the self-assessment (unscored dimensions count as weak). */
export function drillScore(scores: Record<string, number>, dims: number): number {
  if (!dims) return 0;
  const sum = Object.values(scores).reduce((n, v) => n + Math.max(1, Math.min(GRADES, v)), 0) + (dims - Object.keys(scores).length);
  return Math.round(((sum - dims) / (dims * (GRADES - 1))) * 100);
}

export interface DrillAttempt { id: string; at: number; score: number; minutes: number }
export interface DrillSaved { drafts: Record<string, Record<string, string>>; attempts: DrillAttempt[] }

export const DRILLS_KEY = "fg.drills.v1";
export function loadDrills(): DrillSaved {
  try { const s = JSON.parse(localStorage.getItem(DRILLS_KEY) ?? "null"); if (isObj(s)) return { drafts: recordOf(s.drafts, isObj), attempts: listOf<DrillAttempt>(s.attempts, (a) => isStr(a.id) && isNum(a.score) && isNum(a.at)) }; } catch { /* ignore */ }
  return { drafts: {}, attempts: [] };
}
export function saveDrills(s: DrillSaved) {
  try { localStorage.setItem(DRILLS_KEY, JSON.stringify({ drafts: s.drafts, attempts: s.attempts.slice(-200) })); } catch { /* ignore */ }
}

/** The best score per drill, for the list. */
export function bestScores(attempts: DrillAttempt[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const a of attempts) out[a.id] = Math.max(out[a.id] ?? 0, a.score);
  return out;
}

/** Plain text of an answer, to send to a reviewer or keep. */
export function answerText(title: string, fields: { id: string; label: string }[], answers: Record<string, string>): string {
  const parts = [title, ""];
  for (const f of fields) if (answers[f.id]?.trim()) parts.push(`## ${f.label}`, answers[f.id].trim(), "");
  return parts.join("\n").trim();
}

export interface DrillFeedbackInput {
  title: string; locale: "en" | "es"; minutes: number;
  rubric: { title: string; strong: string; weak: string }[]; scores: Record<number, number>; notes: string;
}
/** The interviewer's write-up for the candidate (peer mode). */
export function drillFeedback(f: DrillFeedbackInput): string {
  const es = f.locale === "es";
  const name = es ? ["débil", "a medias", "fuerte"] : ["weak", "partly", "strong"];
  const lines = [`${f.title} · ${f.minutes} min (levelup)`, ""];
  f.rubric.forEach((d, i) => {
    const s = f.scores[i];
    lines.push(`${d.title}: ${s ? name[s - 1] : "–"}`);
    if (s && s < GRADES) lines.push(`  ${es ? "Para subir" : "To get there"}: ${d.strong}`);
  });
  const score = drillScore(Object.fromEntries(Object.entries(f.scores).map(([k, v]) => [k, v])), f.rubric.length);
  lines.push("", `${es ? "Puntaje" : "Score"}: ${score}/100`);
  if (f.notes.trim()) lines.push("", es ? "Notas" : "Notes", f.notes.trim());
  return lines.join("\n");
}
