// Shape guards for what comes back from localStorage. A value can be valid JSON and still be wrong
// (an older version, a half-written save, a backup edited by hand), and one bad record must cost that
// record, never the whole page.

/** The value as a plain object; {} for anything else (null, a list, text). */
export function asRecord<T>(v: unknown): Record<string, T> {
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, T>) : {};
}

/** The entries of an object whose value passes the check; the rest are dropped. */
export function recordOf<T>(v: unknown, ok: (x: unknown) => boolean): Record<string, T> {
  return Object.fromEntries(Object.entries(asRecord<unknown>(v)).filter(([, x]) => ok(x))) as Record<string, T>;
}

/** The items of a list that pass the check; [] for anything else. */
export function listOf<T>(v: unknown, ok: (x: Record<string, unknown>) => boolean): T[] {
  return Array.isArray(v) ? (v.filter((x) => x && typeof x === "object" && !Array.isArray(x) && ok(x as Record<string, unknown>)) as T[]) : [];
}

export const isNum = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
export const isStr = (x: unknown): x is string => typeof x === "string";
export const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
