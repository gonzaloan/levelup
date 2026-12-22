// Coding practice state in this browser: which problems are solved, the drafts in progress, and
// when each solved problem comes back to be re-solved from memory (src/lib/practice/resolve.ts).
import type { Reviews } from "./resolve";
import { asRecord, isNum, isObj, isStr, recordOf } from "../storage";

export const CODE_KEY = "fg.code.v1";
export interface CodeSaved { solved: Record<string, number>; drafts: Record<string, string>; reviews: Reviews }

export function parseCode(raw: unknown): CodeSaved {
  const s = asRecord<unknown>(raw);
  return { solved: recordOf(s.solved, isNum), drafts: recordOf(s.drafts, isStr), reviews: recordOf(s.reviews, (x) => isObj(x) && isNum(x.due) && isNum(x.n)) };
}
export function loadCode(): CodeSaved {
  try { return parseCode(JSON.parse(localStorage.getItem(CODE_KEY) ?? "null")); } catch { return parseCode(null); }
}
export function saveCode(s: CodeSaved) { try { localStorage.setItem(CODE_KEY, JSON.stringify(s)); } catch { /* ignore */ } }
