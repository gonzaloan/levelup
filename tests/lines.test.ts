import { describe, expect, it } from "vitest";
import fs from "node:fs";
// @ts-expect-error — plain ESM tooling module without types
import { loadDomains } from "../tools/content-lib.mjs";
import { LINE_CODE } from "@/lib/lines";

const ids: string[] = loadDomains().map((d: { id: string }) => d.id);
const css = fs.readFileSync("src/app/globals.css", "utf8");
const rule = (id: string) => Object.fromEntries([...(css.match(new RegExp(`^\\[data-line="${id}"\\] \\{([^}]*)\\}`, "m"))?.[1] ?? "").matchAll(/--([\w-]+): (#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
const token = (theme: string, name: string) => css.match(new RegExp(`\\[data-theme="${theme}"\\] \\{[^}]*?--${name}: (#[0-9a-f]{6})`))![1];
const lum = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

describe("the lines (one per topic)", () => {
  it("every topic has a code and a colour of its own, and nothing else does", () => {
    expect(Object.keys(LINE_CODE).sort()).toEqual([...ids].sort());
    expect(new Set(Object.values(LINE_CODE)).size).toBe(ids.length);
    for (const code of Object.values(LINE_CODE)) expect(code).toMatch(/^[A-Z]{2,3}$/);
    expect(new Set(ids.map((id) => rule(id).line)).size).toBe(ids.length);
  });
  it("no topic is painted the yellow that means \"you are here\"", () => {
    const here = css.match(/--here: (#[0-9a-f]{6})/)![1];
    for (const id of ids) expect(rule(id).line, id).not.toBe(here);
  });
  it("what is printed on a plate, and the colour used as text, pass WCAG AA in both themes", () => {
    for (const id of ids) {
      const r = rule(id);
      expect(contrast(r.line, r["line-ink"]), `${id}: ink on its plate`).toBeGreaterThanOrEqual(4.5);
      for (const ground of ["bg", "surface"]) {
        expect(contrast(r["line-day"], token("light", ground)), `${id}: light ${ground}`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(r["line-night"], token("dark", ground)), `${id}: dark ${ground}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
