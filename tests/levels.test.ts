import { describe, expect, it } from "vitest";
import { activeTests, levelOutcome } from "../src/lib/practice/levels";

describe("coding that grows", () => {
  const tests = [{ level: 1 }, { level: 2 }, { level: 1 }, { level: 3 }];

  it("runs every level up to the unlocked one, earlier tests included", () => {
    expect(activeTests(tests, 1)).toEqual([{ level: 1 }, { level: 1 }]);
    expect(activeTests(tests, 2)).toHaveLength(3);
    expect(activeTests(tests, 3)).toHaveLength(4);
  });

  it("unlocks the next level only when everything passes", () => {
    expect(levelOutcome(false, 1, 3)).toEqual({ unlocked: 1, solved: false });
    expect(levelOutcome(true, 1, 3)).toEqual({ unlocked: 2, solved: false });
    expect(levelOutcome(true, 3, 3)).toEqual({ unlocked: 3, solved: true });
    expect(levelOutcome(false, 3, 3)).toEqual({ unlocked: 3, solved: false });
  });
});
