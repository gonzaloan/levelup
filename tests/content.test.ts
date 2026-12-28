import { describe, expect, it } from "vitest";
import fs from "node:fs";
// @ts-expect-error — plain ESM tooling module without types
import { loadDomains, listConceptFiles, validateConcept, listProjectFiles, validateProject } from "../tools/content-lib.mjs";

const domains = loadDomains();
const gold = JSON.parse(fs.readFileSync("content/concepts/rag/reranking.json", "utf8"));
const file = "content/concepts/rag/reranking.json";
const errs = (c: unknown) => validateConcept(c, file, domains).errors as string[];

describe("concept validator", () => {
  it("accepts the gold-standard concept", () => {
    expect(errs(gold)).toEqual([]);
  });
  it("rejects a dangling [[link]]", () => {
    const c = structuredClone(gold);
    c.explain.en += " See [[not-a-concept]].";
    expect(errs(c).join()).toMatch(/not-a-concept/);
  });
  it("rejects an untranslated Spanish field", () => {
    const c = structuredClone(gold);
    c.example.es = c.example.en;
    expect(errs(c).join()).toMatch(/example/);
  });
  it("rejects a related id that does not exist", () => {
    const c = structuredClone(gold);
    c.related = ["hybrid-search", "nope"];
    expect(errs(c).join()).toMatch(/nope/);
  });
  it("rejects styling in diagrams", () => {
    const c = structuredClone(gold);
    c.diagram.code += "\n  style Q fill:#f00";
    expect(errs(c).join()).toMatch(/style/);
  });
  it("rejects unknown fields (typos)", () => {
    const c = structuredClone(gold);
    c.exmaple = c.example;
    expect(errs(c).join()).toMatch(/unknown field/);
  });
});

describe("project validator", () => {
  const ids = new Set<string>(domains.flatMap((d: { concepts: string[] }) => d.concepts));
  const phases = new Set(["foundations", "build", "staff"]);
  const pfile = "content/projects/rag-with-evals.json";
  const good = JSON.parse(fs.readFileSync(pfile, "utf8"));
  const perrs = (p: unknown) => validateProject(p, ids, phases, pfile) as string[];
  it("accepts every shipped project", () => {
    for (const f of listProjectFiles() as string[]) expect(validateProject(JSON.parse(fs.readFileSync(f, "utf8")), ids, phases, f)).toEqual([]);
  });
  it("rejects a milestone that names an unknown concept", () => {
    const bad = structuredClone(good);
    bad.milestones[0].concepts.push("not-a-concept");
    expect(perrs(bad).join()).toMatch(/unknown concept/);
  });
  it("rejects a missing translation and an unknown phase", () => {
    const bad = { ...structuredClone(good), phase: "nope" };
    bad.milestones[1].done.es = "";
    expect(perrs(bad).join()).toMatch(/unknown phase/);
    expect(perrs(bad).join()).toMatch(/milestone 2 "done when" needs en and es/);
  });
  it("accepts a role project for a known role and rejects an unknown one", () => {
    const roles = new Set(["backend-engineer"]);
    expect(validateProject({ ...structuredClone(good), role: "backend-engineer" }, ids, phases, pfile, roles)).toEqual([]);
    expect((validateProject({ ...structuredClone(good), role: "nope" }, ids, phases, pfile, roles) as string[]).join()).toMatch(/unknown role/);
  });
});

describe("shipped content", () => {
  it("every concept file passes the validator", () => {
    const bad: string[] = [];
    for (const f of listConceptFiles()) {
      const c = JSON.parse(fs.readFileSync(f, "utf8"));
      for (const e of validateConcept(c, f, domains).errors) bad.push(`${c.id}: ${e}`);
    }
    expect(bad).toEqual([]);
  });
  it("concept ids are unique across domains", () => {
    const all = domains.flatMap((d: { concepts: string[] }) => d.concepts);
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("English", () => {
  it("is spelled one way everywhere: the US one", () => {
    const british = /\b(\w*(colour|favour|neighbour|behaviour|honour)\w*|practis(e|es|ed|ing)|(kilo)?metres?|litres?|centres?|\w*(organis|recognis|summaris)\w*|grey|travell(ed|ing)|cancell(ed|ing)|labell(ed|ing)|modell(ed|ing)|learnt|judgement|defence)\b/i;
    const texts = (o: unknown): string[] => !o || typeof o !== "object" ? [] : "en" in o ? [(o as { en: unknown }).en].flat().filter((x) => typeof x === "string") as string[] : Object.values(o).flatMap(texts);
    const files = (fs.readdirSync("content", { recursive: true }) as string[]).filter((f) => f.endsWith(".json") && !f.endsWith(".graph.json"));
    expect(files.length).toBeGreaterThan(500);
    const found = files.flatMap((f) => texts(JSON.parse(fs.readFileSync(`content/${f}`, "utf8"))).map((t) => british.exec(t.replace(/`[^`]*`|https?:\S+/g, ""))?.[0]).filter(Boolean).map((w) => `${f}: ${w}`));
    expect(found).toEqual([]);
  });
});
