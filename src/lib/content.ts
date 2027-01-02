// Server-only: reads the content-as-data at build time. Never import from a client component.
import fs from "node:fs";
import path from "node:path";
import type { Concept, Domain, I18n, Locale } from "./types";
import type { PItem } from "./practice/types";
import type { Call, TraceStep } from "./practice/python";
import { flowWalk, sequenceWalk, type WalkGraph, type WalkStep } from "./diagram-walk";
import { DRILL_KINDS, type DrillKind } from "./drills";
import type { EpisodeCard, Line, Mood, Who } from "./series";

const ROOT = process.cwd();
const CONTENT = path.join(ROOT, "content");

let cache: { domains: Domain[]; concepts: Map<string, Concept> } | null = null;

function load() {
  if (cache) return cache;
  const raw: Domain[] = JSON.parse(fs.readFileSync(path.join(CONTENT, "domains.json"), "utf8"));
  const concepts = new Map<string, Concept>();
  for (const d of raw) {
    for (const id of d.concepts) {
      const f = path.join(CONTENT, "concepts", d.id, `${id}.json`);
      if (fs.existsSync(f)) concepts.set(id, JSON.parse(fs.readFileSync(f, "utf8")));
    }
  }
  // Only list concepts that exist (lets `npm run dev` work while content is being authored).
  const domains = raw.map((d) => ({ ...d, concepts: d.concepts.filter((id) => concepts.has(id)) }));
  cache = { domains, concepts };
  return cache;
}

export const getDomains = () => load().domains;
export const getDomain = (id: string) => load().domains.find((d) => d.id === id);
export const getConcept = (id: string) => load().concepts.get(id);
export const allConcepts = () => load().domains.flatMap((d) => d.concepts.map((id) => load().concepts.get(id)!));
export const conceptsOf = (domainId: string) => (getDomain(domainId)?.concepts ?? []).map((id) => getConcept(id)!);
export const titleOf = (id: string) => getConcept(id)?.title;

/** Pre-rendered diagram SVGs (see tools/render-diagrams.mjs). */
export function getDiagram(id: string): { dark: string; light: string; narrow?: { dark: string; light: string } } | null {
  const read = (mode: string) => {
    const f = path.join(CONTENT, "diagrams", `${id}.${mode}.svg`);
    const svg = fs.existsSync(f) ? fs.readFileSync(f, "utf8").replace(/^<!--[^>]*-->\n/, "") : "";
    return svg.includes("<svg") ? svg : null;
  };
  const dark = read("dark"), light = read("light");
  if (!dark || !light) return null;
  // The top-to-bottom twin for phones, when the renderer kept one (tools/render-diagrams.mjs).
  const nd = read("dark.n"), nl = read("light.n");
  return nd && nl ? { dark, light, narrow: { dark: nd, light: nl } } : { dark, light };
}

/** The walkthrough of a diagram (see src/lib/diagram-walk.ts): flowcharts from their graph.json,
 *  sequence diagrams from their rendered messages. Null when there is nothing to step through. */
export function getDiagramWalk(id: string): { kind: "flow" | "seq"; steps: WalkStep[] } | null {
  const svg = getDiagram(id)?.dark;
  if (!svg) return null;
  const g = path.join(CONTENT, "diagrams", `${id}.graph.json`);
  if (fs.existsSync(g)) {
    const steps = flowWalk(JSON.parse(fs.readFileSync(g, "utf8")) as WalkGraph, svg);
    return steps.length >= 2 ? { kind: "flow", steps } : null;
  }
  if (svg.includes('aria-roledescription="sequence"')) {
    const steps = sequenceWalk(svg);
    return steps.length >= 2 ? { kind: "seq", steps } : null;
  }
  return null;
}

/** A concept's station: its line (topic) and its number on it (docs/specs/look.md). */
export function stationOf(id: string): { line: string; no: number } {
  const line = getConcept(id)!.domain;
  return { line, no: getDomain(line)!.concepts.indexOf(id) + 1 };
}
/** Domain position in the syllabus (0-based). */
export const domainIndex = (id: string) => load().domains.findIndex((d) => d.id === id);

export interface MapGroup { id: string; title: I18n; note?: I18n; items: string[] }
export interface ArchitectureMap { title: I18n; subtitle: I18n; hub: string; layers: MapGroup[]; crosscutting: MapGroup[] }

/** The clickable reference-architecture map (content/architecture-map.json); unknown ids are dropped. */
export function getArchitectureMap(): ArchitectureMap {
  const m: ArchitectureMap = JSON.parse(fs.readFileSync(path.join(CONTENT, "architecture-map.json"), "utf8"));
  const keep = (g: MapGroup) => ({ ...g, items: g.items.filter((id) => load().concepts.has(id)) });
  return { ...m, layers: m.layers.map(keep), crosscutting: m.crosscutting.map(keep) };
}

/** Previous and next concept on the study path: the order Hoy and Ruta follow. */
export function neighbors(id: string) {
  const list = getPath().flatMap((ph) => ph.modules.flatMap((m) => m.concepts));
  const i = list.indexOf(id);
  if (i < 0) return { prev: undefined, next: undefined };
  return { prev: list[i - 1] ? getConcept(list[i - 1]) : undefined, next: list[i + 1] ? getConcept(list[i + 1]) : undefined };
}

export interface PathModule { id: string; title: I18n; concepts: string[] }
export interface PathPhase { id: string; title: I18n; goal: I18n; modules: PathModule[] }

/** The line a module rides: the topic most of its concepts belong to. */
export const lineOfModule = (m: PathModule): string => topLines(m.concepts)[0];
/** The topics a set of concepts belongs to, the most used first. */
function topLines(ids: string[]): string[] {
  const uses = new Map<string, number>();
  for (const id of ids) { const d = getConcept(id)!.domain; uses.set(d, (uses.get(d) ?? 0) + 1); }
  return [...uses].sort((a, b) => b[1] - a[1]).map(([line]) => line);
}

/** The study path (content/path.json): every concept exactly once, in learning order. */
export function getPath(): PathPhase[] {
  const p = JSON.parse(fs.readFileSync(path.join(CONTENT, "path.json"), "utf8")) as { phases: PathPhase[] };
  return p.phases.map((ph) => ({ ...ph, modules: ph.modules.map((m) => ({ ...m, concepts: m.concepts.filter((id) => load().concepts.has(id)) })) }));
}

/* Authored practice items of one concept, already localized by the content build. They are passed to
 * the page's inline "check yourself" (a few hundred bytes), so the full practice index stays lazy. */
const practiceCache = new Map<Locale, PItem[]>();
export function checkItemsFor(id: string, locale: Locale): PItem[] {
  if (!practiceCache.has(locale)) {
    const f = path.join(ROOT, "src", "generated", `practice-${locale}.json`);
    practiceCache.set(locale, fs.existsSync(f) ? (JSON.parse(fs.readFileSync(f, "utf8")).items as PItem[]) : []);
  }
  return practiceCache.get(locale)!.filter((i) => i.c === id && !i.auto && i.type !== "recall");
}

/* Interactive labs (content/labs.json): each lab names the concepts it helps you feel. */
export interface Lab { id: string; icon: string; title: I18n; blurb: I18n; concepts: string[] }
export const getLabs = (): Lab[] => JSON.parse(fs.readFileSync(path.join(CONTENT, "labs.json"), "utf8"));
export const getLab = (id: string) => getLabs().find((l) => l.id === id);
export const labsFor = (conceptId: string) => getLabs().filter((l) => l.concepts.includes(conceptId));

/** Where a concept sits in the study path: phase, module (1-based) and position inside it. */
export function pathPosition(id: string) {
  let mi = 0;
  for (const ph of getPath()) for (const m of ph.modules) {
    mi++;
    const i = m.concepts.indexOf(id);
    if (i >= 0) return { phase: ph, module: m, moduleNo: mi, index: i + 1, size: m.concepts.length };
  }
  return null;
}

/* Projects (content/projects/*.json): one real build per path phase, plus role projects (`role`), validated by the content gate. */
export interface ProjectMilestone { title: I18n; done: I18n; concepts: string[] }
export interface Project {
  id: string; phase: string; title: I18n; pitch: I18n; why: I18n;
  milestones: ProjectMilestone[]; deliverables: I18n[]; stretch: I18n[]; story: I18n;
  /** A role project: built for that role, not shown as a phase's project. */
  role?: string;
}
let projects: Project[] | null = null;
/** Projects in path order (by phase). */
export function getProjects(): Project[] {
  if (projects) return projects;
  const dir = path.join(CONTENT, "projects");
  const all: Project[] = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))) : [];
  const order = getPath().map((p) => p.id);
  projects = all.sort((a, b) => order.indexOf(a.phase) - order.indexOf(b.phase));
  return projects;
}
export const linesOfProject = (p: Project, n = 5): string[] => topLines(p.milestones.flatMap((m) => m.concepts)).slice(0, n);
export const getProject = (id: string) => getProjects().find((p) => p.id === id);
export const projectOfPhase = (phase: string) => getProjects().find((p) => p.phase === phase && !p.role);

/* Coding problems (content/problems/*.json), run in the browser with Pyodide. */
export interface Problem {
  id: string; concept: string; difficulty: "easy" | "medium" | "hard"; title: I18n; prompt: I18n; fn: string; starter: string;
  tests: { args: unknown[]; expected: unknown; visible?: boolean; level?: number }[]; compare?: string; hints: I18n[]; solution: string;
  complexity: { time: string; space: string }; explain: I18n;
  /** An interview format besides pattern problems (docs/PROBLEMS.md): coding that grows, debugging, reviewing AI code. */
  kind?: ProblemKind; levels?: { title: I18n; prompt: I18n }[];
  /** One large, timed input (tools/check-problems.mjs proves the naive solution misses the limit). */
  perf?: { gen: string; naive: string; limitMs: number; sha: string; size: I18n };
}
export type ProblemKind = "levels" | "debug" | "ai-review";
export const PROBLEM_KINDS: ProblemKind[] = ["levels", "debug", "ai-review"];
let problems: Problem[] | null = null;
export function getProblems(): Problem[] {
  if (problems) return problems;
  const dir = path.join(CONTENT, "problems");
  const order = new Map(load().domains.flatMap((d) => d.concepts).map((id, i) => [id, i]));
  const rank = { easy: 0, medium: 1, hard: 2 };
  problems = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as Problem)
      .sort((a, b) => (order.get(a.concept) ?? 0) - (order.get(b.concept) ?? 0) || rank[a.difficulty] - rank[b.difficulty] || a.id.localeCompare(b.id))
    : [];
  return problems;
}
export const getProblem = (id: string) => getProblems().find((p) => p.id === id);
export const problemsFor = (conceptId: string) => getProblems().filter((p) => p.concept === conceptId);

/* Code step by step (content/cells/<concept>.json) with what each tap shows, recorded by Python
   itself (tools/check-cells.mjs). Few concepts have it yet: the others open on the problem. With
   `llm`, the cells talk to a model: what is recorded are example answers, one set per language. */
type Code = string | I18n;
interface CellStep {
  title: I18n; body: I18n; code: Code; say?: I18n; swaps?: { from: Code; to: Code; say: I18n }[];
  gap?: { options: { code: string; say: I18n }[]; answer: number };
  watch?: { fn: string; args: unknown[]; of?: string; lines: Record<string, { say: I18n; end?: I18n }> };
}
type Said = string | { out: string; calls: Call[] };
type CellRecord = { out?: Said; swaps?: Said[]; options?: Said[]; steps?: TraceStep[] };
interface CellFile { concept: string; problem: string; llm?: boolean; cells: CellStep[]; yours: { title: I18n; body: I18n } }

/** One tap in one language: the code it runs and what it shows. */
export interface Tap { code: string; say: string; out: string; calls?: Call[] }
export interface CellView { title: string; body: string; code: string; run?: Tap & { swaps: (Tap & { from: string; to: string })[] }; gap?: { options: (Tap & { label: string })[]; answer: number }; watch?: { of?: string; steps: TraceStep[]; notes: Record<number, { say: string; end?: string }> } }

/** A concept's cells as one page shows them: one language, each with its recorded answers. */
export function cellsFor(conceptId: string, l: Locale): { problem: string; llm: boolean; cells: CellView[]; yours: { title: string; body: string } } | null {
  const at = path.join(CONTENT, "cells", `${conceptId}.json`);
  if (!fs.existsSync(at)) return null;
  const read = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));
  const file = read(at) as CellFile, recorded = read(path.join(CONTENT, "cells", "recorded", `${conceptId}.json`)) as (CellRecord | Record<Locale, CellRecord>)[];
  const lang = (x: Code) => (typeof x === "string" ? x : x[l]);
  const cells = file.cells.map((x, i): CellView => {
    const r = (l in recorded[i] ? (recorded[i] as Record<Locale, CellRecord>)[l] : recorded[i]) as CellRecord, code = lang(x.code);
    const tap = (run: string, say: I18n, said: Said): Tap => ({ code: run, say: say[l], ...(typeof said === "string" ? { out: said } : said) });
    return {
      title: x.title[l], body: x.body[l], code,
      watch: x.watch && { of: x.watch.of, steps: r.steps!, notes: Object.fromEntries(Object.entries(x.watch.lines).map(([n, v]) => [n, { say: v.say[l], end: v.end?.[l] }])) },
      gap: x.gap && { answer: x.gap.answer, options: x.gap.options.map((o, k) => ({ label: o.code, ...tap(code.replace("____", o.code), o.say, r.options![k]) })) },
      run: x.watch || x.gap ? undefined : { ...tap(code, x.say!, r.out!), swaps: (x.swaps ?? []).map((w, k) => ({ from: lang(w.from), to: lang(w.to), ...tap(code.replace(lang(w.from), lang(w.to)), w.say, r.swaps![k]) })) },
    };
  });
  return { problem: file.problem, llm: !!file.llm, cells, yours: { title: file.yours.title[l], body: file.yours.body[l] } };
}

/* Roles (content/roles/*.json) and the practices their loops name (content/practices.json). */
export interface RoleSkill { id: string; title: I18n; weight: "core" | "plus"; evidence: I18n; concepts: string[]; projects?: string[] }
export interface RoleStage { stage: string; title: I18n; format: I18n; graded: I18n; practice: string; case?: string; from?: "staff" | "principal"; strength: "official" | "guide" | "reported" | "typical" }
export interface RoleExample { company: string; title: string; url: string; checked: string; source: "company" | "mirror"; ai?: "allowed" | "banned" | "assisted-round" | "unknown"; note: I18n }
/** The lines a role rides most: the topics its skills draw from, the most used first. */
export function linesOfRole(r: Role, n = 5): string[] {
  const uses = new Map<string, number>();
  for (const k of r.skills) for (const id of k.concepts) {
    const line = getConcept(id)?.domain;
    if (line) uses.set(line, (uses.get(line) ?? 0) + (k.weight === "core" ? 2 : 1));
  }
  return [...uses].sort((a, b) => b[1] - a[1]).slice(0, n).map(([line]) => line);
}
export interface Role {
  id: string; title: I18n; summary: I18n; levels: Record<"senior" | "staff" | "principal", I18n>;
  skills: RoleSkill[]; loop: RoleStage[]; examples: RoleExample[]; sources: { title: string; url: string; checked: string }[];
}
export interface Practice { id: string; route: string; icon: string; title: I18n; sub: I18n }
let roles: Role[] | null = null;
/** Roles in a fixed order: AI roles first, then the classic backend track. */
const ROLE_ORDER = ["ai-engineer", "ai-platform-engineer", "forward-deployed-engineer", "ml-engineer", "backend-engineer"];
export function getRoles(): Role[] {
  if (roles) return roles;
  const dir = path.join(CONTENT, "roles");
  const all: Role[] = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))) : [];
  const rank = (id: string) => (ROLE_ORDER.indexOf(id) + 1 || 99);
  roles = all.sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id));
  return roles;
}
export const getRole = (id: string) => getRoles().find((r) => r.id === id);
let practices: Practice[] | null = null;
export function getPractices(): Practice[] {
  if (practices) return practices;
  const f = path.join(CONTENT, "practices.json");
  practices = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : [];
  return practices!;
}

/* Drills (content/drills/*.json, docs/DRILLS.md): the talking and writing stages of a loop. */
export interface Drill {
  id: string; kind: DrillKind; title: I18n; brief: I18n; minutes: number;
  fields: { id: string; label: I18n; hint: I18n; words?: [number, number] }[];
  followUps?: I18n[]; rubric: { title: I18n; strong: I18n; weak: I18n }[]; reference: I18n; concepts: string[];
  sources?: { title: string; url: string }[];
}
let drills: Drill[] | null = null;
export function getDrills(): Drill[] {
  if (drills) return drills;
  const dir = path.join(CONTENT, "drills");
  const all: Drill[] = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))) : [];
  drills = all.sort((a, b) => DRILL_KINDS.indexOf(a.kind) - DRILL_KINDS.indexOf(b.kind) || a.minutes - b.minutes || a.id.localeCompare(b.id));
  return drills;
}
export const getDrill = (id: string) => getDrills().find((d) => d.id === id);

/* The story (content/series.json, docs/specs/story.md): one episode per module, in path order. */
interface RawLine { who: Who; mood?: Mood; say: I18n }
interface RawEpisode { id: string; place: string; title: I18n; stamp: I18n; hook: RawLine; before: RawLine[]; guess: { who: Who; q: I18n; options: { t: I18n; re: RawLine }[] }; after: RawLine[] }
interface RawSeries { company: { name: string; about: I18n }; cast: { id: Who; name: string; role: I18n; line: I18n }[]; seasons: { phase: string; title: I18n; about: I18n }[]; episodes: RawEpisode[] }
let series: RawSeries | undefined;
export const getSeries = (): RawSeries => (series ??= JSON.parse(fs.readFileSync(path.join(CONTENT, "series.json"), "utf8")) as RawSeries);
const nameOf = (who: Who, locale: Locale) => (who === "you" ? { en: "You", es: "Tú" }[locale] : who === "new" ? { en: "Someone new", es: "Alguien nuevo" }[locale] : getSeries().cast.find((x) => x.id === who)?.name ?? "");
const lineOf = (l: RawLine, locale: Locale): Line => ({ who: l.who, name: nameOf(l.who, locale), mood: l.mood ?? "calm", say: l.say[locale] });

/** Every episode's card by module id: number, name, colour and the line that hooks you. */
export function episodeCards(locale: Locale): Record<string, EpisodeCard> {
  const byId = new Map(getSeries().episodes.map((e) => [e.id, e]));
  return Object.fromEntries(getPath().flatMap((ph) => ph.modules).map((m, i) => { const e = byId.get(m.id)!; return [m.id, { id: m.id, no: i + 1, t: e.title[locale], line: lineOfModule(m), stamp: e.stamp[locale], hook: lineOf(e.hook, locale) }]; }));
}
/** An episode's scenes and guess, in one language. */
export function episodeScenes(id: string, locale: Locale) {
  const e = getSeries().episodes.find((x) => x.id === id);
  return e && { place: e.place, before: e.before.map((l) => lineOf(l, locale)), after: e.after.map((l) => lineOf(l, locale)),
    guess: { who: e.guess.who, name: nameOf(e.guess.who, locale), q: e.guess.q[locale], options: e.guess.options.map((o) => ({ t: o.t[locale], re: lineOf(o.re, locale) })) } };
}
/** The album's seasons: a phase each, with its episodes and their concepts. */
export function albumSeasons(locale: Locale) {
  const cards = episodeCards(locale);
  return getPath().map((ph) => { const s = getSeries().seasons.find((x) => x.phase === ph.id)!; return { id: ph.id, t: s.title[locale], about: s.about[locale], episodes: ph.modules.map((m) => ({ ...cards[m.id], module: m.title[locale], concepts: m.concepts })) }; });
}
