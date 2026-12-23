// Server-only: technology and company logos (Iconify "logos", CC0), inlined as static SVG at build
// time. Zero client JS.
import fs from "node:fs";
import path from "node:path";
import { replaceIDs } from "@iconify/utils";
import type { Concept } from "./types";

type IconSet = { icons: Record<string, { body: string; width?: number; height?: number }>; aliases?: Record<string, { parent: string }>; width?: number; height?: number };
let logos: IconSet | null = null;
const logoSet = (): IconSet => (logos ??= JSON.parse(fs.readFileSync(path.join(process.cwd(), "node_modules", "@iconify-json/logos", "icons.json"), "utf8")) as IconSet);

export interface Svg { body: string; viewBox: string; mono?: boolean }

/** A logo drawn only in near-black (Apple, GitHub, OpenAI…) disappears on the dark theme; the
 *  page inverts those (and only those) there. */
function isDarkOnly(body: string): boolean {
  const colors = [...body.matchAll(/(?:fill|stroke|stop-color)="(#[0-9a-fA-F]{3,6}|black|currentColor)"/g)].map((m) => m[1].toLowerCase());
  if (!colors.length) return !/fill=/.test(body); // no explicit color = default black fill
  return colors.every((c) => {
    if (c === "black" || c === "currentcolor") return true;
    const h = c.length === 4 ? c.slice(1).split("").map((x) => x + x).join("") : c.slice(1);
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    return Math.max(r, g, b) < 0.35; // near-black or dark gray, not a dark brand color
  });
}
/** "logos:redis". Ids are made unique so two icons never clash. */
export function svgOf(ref: string): Svg | null {
  const s = logoSet(), name0 = ref.replace(/^logos:/, "");
  const name = s.icons[name0] ? name0 : s.aliases?.[name0]?.parent;
  const icon = name ? s.icons[name] : undefined;
  if (!icon) return null;
  return {
    body: replaceIDs(icon.body, `${name}-`), viewBox: `0 0 ${icon.width ?? s.width ?? 16} ${icon.height ?? s.height ?? 16}`,
    mono: isDarkOnly(icon.body),
  };
}

/* ------------------------------------------------------------------ stack + real-world logos */
export interface Tech { id: string; kind: "tech" | "company"; name: string; icon: string; match: string[] }
let techs: Tech[] | null = null;
const allTech = (): Tech[] => (techs ??= JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "tech.json"), "utf8")) as Tech[]);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Technologies and companies the concept itself mentions, most-mentioned first. Derived from the
 *  content (no new claims): tools from anything incl. code; companies only from the prose. */
export function stackOf(c: Concept): { tech: Tech[]; companies: Tech[] } {
  const prose = [c.title.en, c.tldr.en, c.explain.en, c.example.en, ...(c.keyPoints ?? []).map((p) => p.en), ...(c.numbers ?? []).map((n) => n.en),
    ...(c.deepDive ?? []).map((d) => d.body.en), ...c.interview.map((q) => q.a.en)].join("\n");
  const all = `${prose}\n${c.aliases.join(" ")}\n${c.code?.source ?? ""}`;
  const count = (t: Tech, text: string) => t.match.reduce((n, m) => n + (text.match(new RegExp(`(?<![\\w-])${esc(m)}(?![\\w-])`, "g"))?.length ?? 0), 0);
  const rank = (kind: Tech["kind"], text: string, max: number) =>
    allTech().filter((t) => t.kind === kind).map((t) => ({ t, n: count(t, text) })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, max).map((x) => x.t);
  return { tech: rank("tech", all, 6), companies: rank("company", prose, 4) };
}
