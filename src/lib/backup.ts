// Backup, restore and erase of everything levelup keeps in this browser. A backup is every `fg.*`
// key except sign-in tokens and per-device settings. Restoring never loses work: what can be merged
// is merged (the same unions sync uses), and only what can't be takes the backup's value.
import { asRecord, isObj, isStr } from "./storage";
import { STUDY_KEY, loadState, merge, parseState, saveState } from "./practice/store";
import { CODE_KEY, loadCode, parseCode, saveCode } from "./practice/code-store";
import { mergeCode } from "./practice/resolve";
import { GYM_KEY, loadGym, mergeGym, parseGym, saveGym } from "./gym/store";
import { LOOP_KEY, loadRehearsals, mergeRehearsals, saveRehearsals } from "./roles";
import { LLM_KEY, forgetModel } from "./practice/llm";
import { STORIES_KEY, mergeStories, parseStories } from "./story-store";

export interface Backup { app: "levelup"; v: 2; at: string; data: Record<string, unknown> }

/** Never exported: sign-in secrets, and what describes this device rather than the reader. */
const PRIVATE = new Set(["fg.auth.v1", "fg.pkce", "fg.oauth-state", "fg.return-to", "fg.offline.v1", "fg.sw", LLM_KEY]);
/** Kept when erasing: the device's settings and session (signing out is its own button). */
const KEEP = new Set([...PRIVATE, "fg.theme", "fg.lang"]);
KEEP.delete(LLM_KEY); // an API key is the reader's, not the device's

const keys = () => Object.keys(localStorage).filter((k) => k.startsWith("fg."));
const parse = (raw: string | null): unknown => { try { return JSON.parse(raw ?? "null"); } catch { return raw; } };

export function makeBackup(now = new Date()): Backup {
  const data: Record<string, unknown> = {};
  try { for (const k of keys()) if (!PRIVATE.has(k)) data[k] = parse(localStorage.getItem(k)); } catch { /* storage blocked: nothing to save */ }
  return { app: "levelup", v: 2, at: now.toISOString(), data };
}

/** Two values of a key with no merge of its own: lists are joined without repeats, objects keep both
 *  sides' fields (the backup's on conflict), and anything else takes the backup's value. */
export function union(here: unknown, inc: unknown): unknown {
  if (Array.isArray(here) && Array.isArray(inc)) {
    const seen = new Set(here.map((x) => JSON.stringify(x)));
    return [...here, ...inc.filter((x) => !seen.has(JSON.stringify(x)))];
  }
  if (isObj(here) && isObj(inc)) {
    const out: Record<string, unknown> = { ...here };
    for (const [k, v] of Object.entries(inc)) out[k] = k in out ? union(out[k], v) : v;
    return out;
  }
  return inc;
}

/** Restores a backup file (this format, or the older one that held only the study state).
 *  Returns false, changing nothing, when the text is not a levelup backup. */
export function restoreBackup(text: string): boolean {
  const raw = parse(text);
  if (!isObj(raw)) return false;
  const old = parseState(raw);
  if (!old && !(raw.app === "levelup" && raw.v === 2 && isObj(raw.data))) return false;
  const data = old ? { [STUDY_KEY]: old } : asRecord<unknown>(raw.data);
  for (const [k, v] of Object.entries(data)) {
    if (!k.startsWith("fg.") || PRIVATE.has(k) || v === null || v === undefined) continue;
    if (k === STUDY_KEY) { const s = parseState(v); if (s) saveState(merge(loadState(), s)); }
    else if (k === GYM_KEY) saveGym(mergeGym(loadGym(), parseGym(v)));
    else if (k === CODE_KEY) {
      const here = loadCode(), inc = parseCode(v);
      saveCode({ ...mergeCode(here, inc), drafts: { ...inc.drafts, ...here.drafts } }); // a draft here may be work in progress
    }
    else if (k === LOOP_KEY) saveRehearsals(mergeRehearsals(loadRehearsals(), asRecord(v)));
    else {
      try {
        const here = parse(localStorage.getItem(k));
        const next = k === STORIES_KEY ? mergeStories(parseStories(here), parseStories(v)) : union(here, v);
        localStorage.setItem(k, isStr(next) ? next : JSON.stringify(next));
      } catch { /* full or blocked storage: keep what is here */ }
    }
  }
  return true;
}

/** Erases the reader's progress, drafts and plan from this browser. */
export function eraseLocal() {
  forgetModel();
  try { for (const k of keys()) if (!KEEP.has(k)) localStorage.removeItem(k); } catch { /* storage blocked: nothing kept */ }
}
