// The story (docs/specs/story.md): Recado, one episode per module. What is open or finished is
// derived from what you have studied, never stored; this browser only remembers which scenes you
// have seen, your guesses, and whether you want the story at all (fg.series.v1). Pure and
// client-safe: the texts come from content/series.json through src/lib/content.ts.
import { asRecord, isNum, isObj, recordOf } from "./storage";

export type Who = "vera" | "leo" | "elsa" | "tomas" | "rita" | "bruno" | "amara" | "nadia" | "pio" | "new" | "you";
export type Mood = "calm" | "happy" | "worried" | "wow";
/** One line of dialogue, in the reader's language. */
export interface Line { who: Who; name: string; mood: Mood; say: string }
export interface Guess { who: Who; name: string; q: string; options: { t: string; re: Line }[] }
/** What any screen needs to point at an episode: its number, name and the line that hooks you. */
export interface EpisodeCard { id: string; no: number; t: string; line: string; stamp: string; hook: Line }

export const SERIES_KEY = "fg.series.v1";
export const SERIES_EVENT = "fg-series";
/** seen: 1 the opening scene, 2 the letter at the end too. guess: the option you picked. */
export interface SeriesState { seen: Record<string, number>; guess: Record<string, number>; off?: boolean }

export function loadSeries(): SeriesState {
  try {
    const raw = JSON.parse(localStorage.getItem(SERIES_KEY) ?? "null");
    if (isObj(raw)) return { seen: recordOf(asRecord(raw.seen), isNum), guess: recordOf(asRecord(raw.guess), isNum), ...(raw.off === true ? { off: true } : {}) };
  } catch { /* private mode or a broken record: start fresh */ }
  return { seen: {}, guess: {} };
}
export function saveSeries(s: SeriesState) {
  try { localStorage.setItem(SERIES_KEY, JSON.stringify(s)); } catch { /* private mode: lasts this page */ }
  try { window.dispatchEvent(new CustomEvent(SERIES_EVENT)); } catch { /* no window */ }
}

/** Pío gains something as episodes close (the drawings: tools/art-lib.mjs, held equal by a test). */
export const GEAR = [
  { at: 1, en: "a letter to deliver", es: "una carta que entregar" },
  { at: 3, en: "a scarf", es: "una bufanda" },
  { at: 5, en: "a courier bag", es: "un bolso de reparto" },
  { at: 9, en: "glasses", es: "unos lentes" },
  { at: 14, en: "a cap", es: "una gorra" },
  { at: 20, en: "a tie", es: "una corbata" },
  { at: 26, en: "a medal", es: "una medalla" },
  { at: 32, en: "a crown", es: "una corona" },
] as const;
/** How many things Pío wears after `closed` episodes, and the next one to earn. */
export const gearOf = (closed: number) => ({ n: GEAR.filter((g) => closed >= g.at).length, next: GEAR.find((g) => closed < g.at) ?? null });

/** An episode closes when every concept of its module is studied. */
export const isClosed = (ids: string[], studied: (id: string) => boolean) => ids.length > 0 && ids.every(studied);
