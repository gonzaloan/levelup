import { describe, expect, it } from "vitest";
import { doneCount, emptyProjects, PROJECT_XP, toggleMilestone } from "@/lib/projects";

describe("project milestones", () => {
  it("a milestone pays its XP once, even if unchecked and checked again", () => {
    const st = emptyProjects();
    expect(toggleMilestone(st, "p", 0, 1)).toBe(PROJECT_XP);
    expect(doneCount(st, "p", 3)).toBe(1);
    expect(toggleMilestone(st, "p", 0, 2)).toBe(0);
    expect(doneCount(st, "p", 3)).toBe(0);
    expect(toggleMilestone(st, "p", 0, 3)).toBe(0);
    expect(doneCount(st, "p", 3)).toBe(1);
  });
  it("counts only this project's milestones", () => {
    const st = emptyProjects();
    toggleMilestone(st, "a", 1, 1);
    toggleMilestone(st, "b", 0, 1);
    expect(doneCount(st, "a", 4)).toBe(1);
  });
});
