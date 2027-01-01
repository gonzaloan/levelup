import { describe, expect, it } from "vitest";
import fs from "node:fs";
// @ts-expect-error — plain ESM tooling module without types
import { family, share, unique } from "../tools/market-lib.mjs";
// @ts-expect-error — plain ESM tooling module without types
import { loadDomains } from "../tools/content-lib.mjs";

const { boards, skills } = JSON.parse(fs.readFileSync("tools/market.json", "utf8")) as {
  boards: Record<string, string[]>;
  skills: { id: string; title: string; match: string; concepts: string[] }[];
};
const posting = (company: string, text: string, title = "Staff AI Engineer") => ({ company, title, text });

describe("the market reader", () => {
  it("sorts senior roles into families and leaves the rest out", () => {
    expect(family(posting("a", "Build LLM apps", "Forward Deployed Engineer"))).toBe("customer");
    expect(family(posting("a", "Sell storage", "Solutions Architect"))).toBeNull();
    expect(family(posting("a", "", "Staff Machine Learning Engineer"))).toBe("ai");
    expect(family(posting("a", "", "Principal Software Engineer, Storage"))).toBe("backend");
    expect(family(posting("a", "", "Software Engineer"))).toBeNull();
    expect(family(posting("a", "", "Principal Recruiter, AI"))).toBeNull();
  });

  it("counts a role published in many cities once", () => {
    expect(unique([posting("a", "same"), posting("a", "same"), posting("b", "same")])).toHaveLength(2);
  });

  it("weighs every company the same, however many roles it posts", () => {
    const big = Array.from({ length: 9 }, () => posting("big", "Kubernetes"));
    expect(share([...big, posting("small", "Python")], "kubernetes")).toBe(0.5);
    expect(share([], "python")).toBe(0);
  });

  it("names real concepts, valid patterns and each board once", () => {
    const known = new Set(loadDomains().flatMap((d: { concepts: string[] }) => d.concepts));
    for (const s of skills) {
      expect(() => new RegExp(s.match, "i"), s.id).not.toThrow();
      expect(s.concepts.filter((c) => !known.has(c)), s.id).toEqual([]);
    }
    expect(new Set(skills.map((s) => s.id)).size).toBe(skills.length);
    for (const list of Object.values(boards)) expect(new Set(list).size).toBe(list.length);
  });
});
