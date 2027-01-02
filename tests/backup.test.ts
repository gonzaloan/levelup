import { beforeEach, describe, expect, it, vi } from "vitest";
import { eraseLocal, makeBackup, restoreBackup, union } from "@/lib/backup";
import { emptyState, loadState, saveState } from "@/lib/practice/store";
import { loadCode, saveCode } from "@/lib/practice/code-store";
import { loadGym } from "@/lib/gym/store";
import { loadDrills } from "@/lib/drills";
import { loadProjects } from "@/lib/projects";
import { loadRehearsals, loadTarget, saveTarget } from "@/lib/roles";
import { parseStories } from "@/lib/story-store";

/** A localStorage whose keys are listed by Object.keys, like the browser's. */
function fakeStorage(): Storage {
  const s = Object.create({
    getItem(k: string) { return Object.hasOwn(this, k) ? this[k] : null; },
    setItem(k: string, v: string) { this[k] = String(v); },
    removeItem(k: string) { delete this[k]; },
  });
  return s as Storage;
}
beforeEach(() => { vi.stubGlobal("localStorage", fakeStorage()); });
const put = (k: string, v: unknown) => localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
const card = { due: "2026-12-01T00:00:00.000Z", stability: 1, difficulty: 5, scheduled_days: 1, reps: 2, lapses: 0, learning_steps: 0, state: 2 };
const story = { id: "s1", title: "T", s: "", t: "", a: "did", r: "", b: "", l: "", tags: ["ownership"], updatedAt: 5 };

describe("backup", () => {
  it("round-trips everything the reader made, and leaves sign-in secrets out", () => {
    saveState({ ...emptyState(), read: { rag: 10 }, cards: { "rag.q1": card } });
    saveCode({ solved: { "two-sum": 7 }, drafts: { "two-sum": "print(1)" }, reviews: {} });
    put("fg.stories.v1", [story]); put("fg.plan.v1", { role: "ai-engineer", level: "staff", date: "2027-02-01" });
    put("fg.design.notes.case-rag", { req: "notes" }); put("fg.auth.v1", { id_token: "secret" }); put("fg.llm.v1", { key: "secret" }); put("fg.gym.explain", "voice");
    const file = JSON.stringify(makeBackup());
    expect(file).not.toContain("secret");
    vi.stubGlobal("localStorage", fakeStorage());
    expect(restoreBackup(file)).toBe(true);
    expect(loadState().read).toEqual({ rag: 10 });
    expect(loadState().cards["rag.q1"].reps).toBe(2);
    expect(loadCode()).toMatchObject({ solved: { "two-sum": 7 }, drafts: { "two-sum": "print(1)" } });
    expect(parseStories(JSON.parse(localStorage.getItem("fg.stories.v1")!))).toEqual([story]);
    expect(loadTarget()).toEqual({ role: "ai-engineer", level: "staff" });
    expect(localStorage.getItem("fg.gym.explain")).toBe("voice");
    expect(JSON.parse(localStorage.getItem("fg.design.notes.case-rag")!)).toEqual({ req: "notes" });
  });
  it("adds to what is here instead of replacing it", () => {
    saveState({ ...emptyState(), read: { rag: 10 } });
    const file = JSON.stringify(makeBackup());
    saveState({ ...emptyState(), read: { cap: 20 } });
    saveCode({ solved: {}, drafts: { p: "newer" }, reviews: {} });
    expect(restoreBackup(file)).toBe(true);
    expect(loadState().read).toEqual({ rag: 10, cap: 20 });
    expect(loadCode().drafts.p).toBe("newer");
  });
  it("still reads the first backup format (the study state alone)", () => {
    expect(restoreBackup(JSON.stringify({ ...emptyState(), read: { rag: 1 } }))).toBe(true);
    expect(loadState().read).toEqual({ rag: 1 });
  });
  it("refuses a file that is not a backup, and never writes foreign or secret keys", () => {
    for (const bad of ["", "{", "[]", "null", '{"a":1}', '{"app":"levelup","v":9,"data":{}}']) expect(restoreBackup(bad)).toBe(false);
    restoreBackup(JSON.stringify({ app: "levelup", v: 2, data: { other: 1, "fg.auth.v1": { id_token: "x" } } }));
    expect(localStorage.getItem("other")).toBeNull();
    expect(localStorage.getItem("fg.auth.v1")).toBeNull();
  });
  it("erases the reader's data and keeps theme, language and session", () => {
    for (const k of ["fg.study.v1", "fg.stories.v1", "fg.plan.v1", "fg.ask.v1", "fg.theme", "fg.lang", "fg.auth.v1", "fg.llm.v1", "other"]) put(k, "x");
    eraseLocal();
    expect(Object.keys(localStorage).sort()).toEqual(["fg.auth.v1", "fg.lang", "fg.theme", "other"]);
  });
  it("joins lists without repeats and objects field by field", () => {
    expect(union([{ a: 1 }], [{ a: 1 }, { a: 2 }])).toEqual([{ a: 1 }, { a: 2 }]);
    expect(union({ x: 1, y: { p: 1 } }, { x: 2, y: { q: 1 } })).toEqual({ x: 2, y: { p: 1, q: 1 } });
  });
});

describe("malformed storage costs the bad record, not the page", () => {
  it("study state: keeps good records, drops broken ones", () => {
    put("fg.study.v1", { v: 1, cards: { ok: card, bad: null, worse: { due: "?" } }, days: { "2026-12-01": { xp: 1, n: 1, ok: 1 }, "2026-12-02": 3 }, read: { rag: 1, x: "no" }, goal: "?" });
    const s = loadState();
    expect(Object.keys(s.cards)).toEqual(["ok"]);
    expect(Object.keys(s.days)).toEqual(["2026-12-01"]);
    expect(s.read).toEqual({ rag: 1 });
    expect(s.goal).toBe(60);
  });
  it("every loader answers with its empty shape", () => {
    for (const v of ["{oops", "null", "[1,null]", "7", '"x"', '{"v":1}', '{"v":1,"cards":null,"days":[],"skills":1,"solved":[],"drafts":null,"attempts":{},"done":null}']) {
      for (const k of ["study", "code", "gym", "drills", "projects", "loop", "plan"]) put(`fg.${k}.v1`, v);
      expect(loadState().cards).toEqual({});
      expect(loadCode()).toEqual({ solved: {}, drafts: {}, reviews: {} });
      expect(loadGym()).toEqual({ v: 1, days: {}, skills: {} });
      expect(loadDrills()).toEqual({ drafts: {}, attempts: [] });
      expect(loadProjects()).toEqual({ done: {}, paid: {} });
      expect(Object.values(loadRehearsals()).every((x) => typeof x === "number")).toBe(true);
      expect(loadTarget()).toBeNull();
    }
    expect(parseStories([1, null, { id: "a" }, { id: "b", a: "x" }]).map((s) => s.id)).toEqual(["b"]);
  });
  it("a corrupt plan does not stop the reader from choosing a role", () => {
    put("fg.plan.v1", "{oops");
    vi.stubGlobal("window", { dispatchEvent: () => true });
    saveTarget({ role: "ai-engineer", level: "staff" });
    expect(loadTarget()?.role).toBe("ai-engineer");
  });
});
