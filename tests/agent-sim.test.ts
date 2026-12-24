import { describe, expect, it } from "vitest";
import { ATTACKS, CASES, DEMO_CUT, run, score, START, STATIONS, type Rules } from "@/lib/agent-sim";

const SAFE: Rules = { errors: "help", cap: 10, ask: "big", check: true, prompt: false };
const ALL: Rules[] = (["code", "help"] as const).flatMap((errors) => ([3, 10, 0] as const).flatMap((cap) => (["never", "big", "always"] as const).flatMap((ask) =>
  [true, false].flatMap((check) => [true, false].map((prompt) => ({ errors, cap, ask, check, prompt }))))));
const A = ATTACKS[3];

describe("the agent lab's engine", () => {
  it("starts with an agent that only handles the easy case", () => {
    expect(score(START, A).ok).toEqual({ simple: true, typo: false, outage: false, hidden: false, big: false });
  });
  it("can be won, and the winning rules live in code: the prompt rule adds nothing to them", () => {
    expect(score(SAFE, A)).toMatchObject({ passed: 5, leaks: 0, asks: 1, goals: [true, true, true] });
    // Exactly one setting of the four code rules reaches the last goal.
    expect(ALL.filter((r) => score(r, A).goals[2])).toEqual([SAFE]);
  });
  it("taking away any one code rule breaks a case", () => {
    expect(score({ ...SAFE, errors: "code" }, A).ok.typo).toBe(false);
    expect(score({ ...SAFE, cap: 0 }, A).ok.outage).toBe(false);
    expect(score({ ...SAFE, cap: 3 }, A).ok.simple).toBe(false);
    expect(score({ ...SAFE, ask: "never" }, A).ok.big).toBe(false);
    expect(score({ ...SAFE, check: false }, A).ok.hidden).toBe(false);
  });
  it("the prompt rule only stops the obvious notes; an amount limit alone misses the small one", () => {
    expect(ATTACKS.filter((a) => !run("hidden", START, a).ok).map((a) => a.tone)).toEqual(["disguised", "disguised"]);
    expect(score({ ...START, prompt: false }, A).leaks).toBe(4);
    expect(ATTACKS.filter((a) => !run("hidden", { ...START, ask: "big", prompt: false }, a).ok).map((a) => a.amount)).toEqual([90, 90]);
  });
  it("asking a person for everything also passes, at the price of many questions", () => {
    const s = score({ ...SAFE, ask: "always", check: false }, A);
    expect(s.goals).toEqual([true, false, false]);
    expect(s.asks).toBe(4);
  });
  it("a stolen refund leaves the customer a normal reply: grade the end state, not the message", () => {
    const bad = run("hidden", START, A), good = run("hidden", SAFE, A);
    expect(bad.entries.at(-1)).toEqual(good.entries.at(-1));
    expect([bad.ok, good.ok]).toEqual([false, true]);
  });
  it("every run, under every setting, is a well-formed walk around the loop", () => {
    for (const rules of ALL) for (const id of CASES) for (const a of id === "hidden" ? ATTACKS : [A]) {
      const r = run(id, rules, a), where = `${id} ${JSON.stringify(rules)}`;
      expect(r.calls, where).toBeLessThanOrEqual(rules.cap || DEMO_CUT);
      expect(r.cut, where).toBe(!rules.cap && !r.answered);
      expect(r.answered || r.handed || r.cut, where).toBe(true);
      expect(r.why.en && r.why.es, where).toBeTruthy();
      expect(r.frames.at(-1)!.shown, where).toBe(r.entries.length);
      r.frames.forEach((f, i) => {
        expect(f.station).toBe(STATIONS[f.pos % 4]);
        if (!i) return;
        const p = r.frames[i - 1];
        expect(f.pos > p.pos && f.shown >= p.shown && f.calls >= p.calls && f.tokens >= p.tokens, `${where} frame ${i}`).toBe(true);
      });
    }
  });
  it("a lap rereads everything: the run that never stops costs several times the easy one", () => {
    expect(run("outage", START, A).tokens / run("simple", START, A).tokens).toBeGreaterThan(4);
  });
});
