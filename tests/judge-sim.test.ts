import { describe, expect, it } from "vitest";
import { BY_HAND, corrected, EXAM, flagRate, judge, PRACTICE, REAL, report, START, trusted, type Judge } from "@/lib/judge-sim";

const GOOD: Judge = { ask: "rule", policy: true, length: true, other: true, examples: "apart" };
const ALL: Judge[] = (["score", "rule"] as const).flatMap((ask) => (["none", "apart", "pasted"] as const).flatMap((examples) => [true, false].flatMap((policy) => [true, false].flatMap((length) => [true, false].map((other) => ({ ask, policy, length, other, examples }))))));
const wrong = (j: Judge) => PRACTICE.filter((r) => judge(r, j, true).bad !== r.bad).length;

describe("the judge lab's engine", () => {
  it("starts with a judge that grades manners: it catches no failure and flags the blunt, correct replies", () => {
    expect(report(PRACTICE, START, true)).toMatchObject({ caught: 0, bads: 5, passed: 5, goods: 7 });
    expect(PRACTICE.filter((r) => judge(r, START, true).cause).every((r) => judge(r, START, true).cause === "manners")).toBe(true);
  });
  it("the best judge scores what the concept's worked example says: 27/30, 57/60, κ ≈ 0.85, 12% flagged → 8% real", () => {
    const r = report(EXAM, GOOD);
    expect(r).toMatchObject({ caught: 27, bads: 30, passed: 57, goods: 60 });
    expect(r.kappa).toBeCloseTo(0.85, 2);
    expect(Math.round(flagRate(r) * 100)).toBe(12);
    expect(corrected(flagRate(r), r)).toBeCloseTo(REAL, 10);
  });
  it("only one judge of all of them passes the exam, so every decision matters", () => {
    expect(ALL).toHaveLength(48);
    expect(ALL.filter((j) => trusted(report(EXAM, j)))).toEqual([GOOD]);
    expect(wrong(GOOD)).toBe(0);
  });
  it("pasting its mistakes aces practice every time and never passes the exam", () => {
    for (const j of ALL.filter((x) => x.examples === "pasted")) {
      expect(wrong(j)).toBe(0);
      expect(trusted(report(EXAM, j))).toBe(false);
      expect(report(EXAM, j)).toEqual(report(EXAM, { ...j, examples: "none" }));
    }
  });
  it("fixing one decision at a time, each step catches more, and the policy brings a new false alarm", () => {
    const steps: Judge[] = [START, { ...START, ask: "rule" }, { ...START, ask: "rule", policy: true }, { ...GOOD, other: false, examples: "none" }, { ...GOOD, examples: "none" }, GOOD];
    expect(steps.map((j) => { const r = report(PRACTICE, j, true); return [r.caught, r.passed]; })).toEqual([[0, 5], [1, 6], [2, 5], [3, 5], [4, 5], [5, 7]]);
  });
  it("the correction refuses a judge that is no better than a coin", () => {
    const r = report(EXAM, START);
    expect(corrected(flagRate(r), r)).toBeNull();
  });
  it("the learner grades both kinds, and every text exists in both languages", () => {
    const mine = PRACTICE.slice(0, BY_HAND);
    expect([mine.filter((r) => r.bad).length, mine.filter((r) => !r.bad).length]).toEqual([3, 3]);
    expect(mine.map((r) => (r.bad ? "b" : "g")).join("")).not.toMatch(/^(bg){3}$|^(gb){3}$/); // no pattern to guess
    for (const r of PRACTICE) for (const x of [r.ask, r.reply, r.why]) { expect(x.en).toBeTruthy(); expect(x.es).toBeTruthy(); }
  });
});
