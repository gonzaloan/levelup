// The behavioral stories kept in this browser (fg.stories.v1): their shape and a tolerant reader.
import { isNum, isStr, listOf } from "./storage";

// `b` is the blast radius (scope): Staff and Principal stories are judged on how far they reached.
export interface Story { id: string; title: string; s: string; t: string; a: string; r: string; b?: string; l: string; tags: string[]; updatedAt: number }
export const STORIES_KEY = "fg.stories.v1";

/** Every item that is a story, with missing fields filled in; anything else is dropped. */
export function parseStories(raw: unknown): Story[] {
  const text = (v: unknown) => (isStr(v) ? v : "");
  return listOf<Record<string, unknown>>(raw, (x) => isStr(x.id) && x.id !== "" && isStr(x.a)).map((x) => ({
    id: x.id as string, title: text(x.title), s: text(x.s), t: text(x.t), a: text(x.a), r: text(x.r), b: text(x.b), l: text(x.l),
    tags: Array.isArray(x.tags) ? x.tags.filter(isStr) : [], updatedAt: isNum(x.updatedAt) ? x.updatedAt : 0,
  }));
}

/** Two lists as one: the newer copy of a story wins. Newest first. */
export function mergeStories(a: Story[], b: Story[]): Story[] {
  const byId = new Map(a.map((s) => [s.id, s]));
  for (const s of b) { const x = byId.get(s.id); if (!x || s.updatedAt >= x.updatedAt) byId.set(s.id, s); }
  return [...byId.values()].sort((x, y) => y.updatedAt - x.updatedAt);
}
