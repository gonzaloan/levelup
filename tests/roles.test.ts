import { describe, expect, it } from "vitest";
import { mergeRehearsals, parseTarget, readiness, roleFirst, skillCoverage, stageApplies, type RoleView } from "@/lib/roles";

const role: RoleView = {
  id: "r", t: "Role", sum: "", scope: ["a", "b", "c", "d", "case-x"],
  skills: [
    { id: "core1", t: "Core 1", core: true, concepts: ["a", "b"], problems: ["p1", "p2", "p3", "p4"], projects: [] },
    { id: "core2", t: "Core 2", core: true, concepts: ["c"], problems: [], projects: [{ id: "proj", n: 4 }] },
    { id: "plus", t: "Plus", core: false, concepts: ["d"], problems: [], projects: [] },
  ],
  loop: [
    { stage: "screen", t: "Screen", fmt: "", practice: "code", route: "practice/code/" },
    { stage: "deep-dive", t: "Deep dive", fmt: "", practice: "deep-dive", route: "practice/drills/#deep-dive", from: "staff" },
  ],
};
const DAY = 86_400_000, now = 100 * DAY;
const base = { role, level: "senior" as const, studied: () => false, solved: () => false, milestones: () => 0, practiced: () => undefined, order: ["d", "a", "b", "c", "z"], now };

describe("readiness", () => {
  it("is 0 with nothing done and names the first core concept in path order", () => {
    const r = readiness(base);
    expect(r.pct).toBe(0);
    expect(r.nextConcept).toBe("a"); // "d" comes first on the path, but it is a plus skill
    expect(r.weakest?.id).toBe("core1");
    expect(r.nextStage?.stage).toBe("screen");
  });

  it("is 100 with every skill covered and every stage fresh", () => {
    const r = readiness({ ...base, studied: () => true, solved: () => true, milestones: () => 4, practiced: () => now - DAY });
    expect(r.pct).toBe(100);
    expect(r.weakest).toBeNull();
    expect(r.nextConcept).toBeNull();
    expect(r.nextStage).toBeNull();
  });

  it("weighs core skills twice and the loop at 30%", () => {
    // Only the plus skill covered: 1 of a total weight of 5, times the 70% skill share → 14%.
    expect(readiness({ ...base, studied: (id) => id === "d" }).pct).toBe(14);
    // Only the loop rehearsed (one stage at senior) → 30%.
    expect(readiness({ ...base, practiced: () => now }).pct).toBe(30);
  });

  it("counts a stale rehearsal as half and leaves staff-only stages out of a senior loop", () => {
    const stale = readiness({ ...base, practiced: () => now - 40 * DAY });
    expect(stale.pct).toBe(15);
    expect(stale.stages).toHaveLength(1);
    expect(readiness({ ...base, level: "staff" }).stages).toHaveLength(2);
    expect(stageApplies({ from: "staff" }, "principal")).toBe(true);
    expect(stageApplies({ from: "principal" }, "staff")).toBe(false);
  });

  it("needs solved problems and project milestones, not only reading", () => {
    const read = { studied: () => true, solved: () => false, milestones: () => 0 };
    expect(skillCoverage(role.skills[0], read)).toBeCloseTo(2 / 3);
    expect(skillCoverage(role.skills[0], { ...read, solved: (p: string) => p === "p1" })).toBeCloseTo((2 + 1 / 3) / 3);
    expect(skillCoverage(role.skills[1], { ...read, milestones: () => 2 })).toBeCloseTo(0.75);
  });
});

describe("roleFirst", () => {
  it("puts the role's concepts first and keeps the path order inside each group", () => {
    expect(roleFirst(["z", "a", "y", "b"], ["b", "a"])).toEqual(["a", "b", "z", "y"]);
  });
});

describe("target", () => {
  it("maps the three coarse roles of old plans and defaults the level to staff", () => {
    expect(parseTarget({ role: "swe", minutes: 60 })).toEqual({ role: "backend-engineer", level: "staff" });
    expect(parseTarget({ role: "ai-engineer", level: "principal" })).toEqual({ role: "ai-engineer", level: "principal" });
    expect(parseTarget({ date: "2027-01-01" })).toBeNull();
    expect(parseTarget(null)).toBeNull();
  });

  it("merges rehearsals from two browsers by the latest time", () => {
    expect(mergeRehearsals({ code: 5, stories: 9 }, { code: 7, debug: 1 })).toEqual({ code: 7, stories: 9, debug: 1 });
  });
});
