import fs from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
// @ts-expect-error -- plain .mjs without types
import { validateSeries } from "../tools/content-lib.mjs";
// @ts-expect-error -- plain .mjs without types
import { allArt, GEAR as DRAWN } from "../tools/art-lib.mjs";
import { GEAR, gearOf, isClosed, loadSeries, SERIES_KEY } from "@/lib/series";
import { albumSeasons, episodeCards, episodeScenes, getPath } from "@/lib/content";

const raw = () => JSON.parse(fs.readFileSync("content/series.json", "utf8"));
const phases = JSON.parse(fs.readFileSync("content/path.json", "utf8")).phases;
const modules = getPath().flatMap((p) => p.modules);

describe("the story", () => {
  it("is valid, and the validator can fail", () => {
    expect(validateSeries(raw(), phases)).toEqual([]);
    const swapped = raw(); [swapped.episodes[0], swapped.episodes[1]] = [swapped.episodes[1], swapped.episodes[0]];
    expect(validateSeries(swapped, phases).join()).toContain("one per module");
    const stranger = raw(); stranger.episodes[3].before[0].who = "gina";
    expect(validateSeries(stranger, phases).join()).toContain('nobody is called "gina"');
    const long = raw(); long.episodes[2].hook.say.es = "una ".repeat(40);
    expect(validateSeries(long, phases).join()).toContain("words in es");
  });

  it("gives every module an episode with a number, a hook, two scenes and a guess, in both languages", () => {
    for (const locale of ["en", "es"] as const) {
      const cards = episodeCards(locale);
      expect(modules.map((m) => cards[m.id].no)).toEqual(modules.map((_, i) => i + 1));
      expect(albumSeasons(locale).flatMap((s) => s.episodes).length).toBe(modules.length);
      for (const m of modules) {
        const s = episodeScenes(m.id, locale)!;
        for (const l of [cards[m.id].hook, ...s.before, ...s.after, ...s.guess.options.map((o) => o.re)]) { expect(l.name, `${m.id}: ${l.who}`).toBeTruthy(); expect(l.say).toBeTruthy(); }
      }
    }
  });

  it("has every drawing it names, as the generator draws it", () => {
    const art: Record<string, string> = allArt();
    for (const [f, svg] of Object.entries(art)) expect(fs.readFileSync(`public/art/${f}`, "utf8"), f).toBe(svg);
    expect(fs.readdirSync("public/art", { recursive: true }).filter((f) => String(f).endsWith(".svg")).length).toBe(Object.keys(art).length);
    for (const e of raw().episodes) for (const l of [e.hook, ...e.before, ...e.after, ...e.guess.options.map((o: { re: unknown }) => o.re)]) if (l.who !== "you") expect(art[`face/${l.who}-${l.mood ?? "calm"}.svg`], `${e.id}: ${l.who} ${l.mood}`).toBeTruthy();
    expect(fs.readFileSync("src/app/icon.svg", "utf8")).toBe(art["mark.svg"]);
  });

  it("dresses Pío as episodes close, up to the last one", () => {
    expect(DRAWN.length).toBe(GEAR.length);
    expect(gearOf(0)).toMatchObject({ n: 0, next: { at: 1 } });
    expect(gearOf(5).n).toBe(3);
    expect(gearOf(modules.length)).toEqual({ n: GEAR.length, next: null });
    expect(GEAR.at(-1)!.at).toBe(modules.length);
  });

  it("closes an episode only when every concept is studied", () => {
    expect(isClosed(["a", "b"], (x) => x === "a")).toBe(false);
    expect(isClosed(["a", "b"], () => true)).toBe(true);
    expect(isClosed([], () => true)).toBe(false);
  });
});

describe("what this browser remembers of the story", () => {
  let box: Record<string, string> = {};
  beforeEach(() => { box = {}; vi.stubGlobal("localStorage", { getItem: (k: string) => box[k] ?? null, setItem: (k: string, v: string) => { box[k] = v; } }); });
  it("drops what is malformed instead of failing", () => {
    for (const bad of ["", "{", "[]", "7", '"x"', "null"]) { box[SERIES_KEY] = bad; expect(loadSeries()).toEqual({ seen: {}, guess: {} }); }
    box[SERIES_KEY] = JSON.stringify({ seen: { a: 2, b: "x", c: null }, guess: [1], off: "yes" });
    expect(loadSeries()).toEqual({ seen: { a: 2 }, guess: {} });
    box[SERIES_KEY] = JSON.stringify({ seen: {}, guess: { a: 1 }, off: true });
    expect(loadSeries()).toEqual({ seen: {}, guess: { a: 1 }, off: true });
  });
});
