// The Gym result as an image (1200×630, the size link previews use): drawn on a canvas in the
// browser, then shared as a file (phones) or downloaded. Same facts as the text share: day number,
// score, time, one square per rep, streak — never the answers. Layout is pure and tested; the
// drawing takes any 2D context.
import { clock, gymNumber, type Challenge } from "./share";

export const CARD = { w: 1200, h: 630 } as const;
const COLORS = { ok: "#58d68d", mid: "#ffd000", bad: "#ff8a80" };
export const squareColor = (s: number) => (s >= 1 ? COLORS.ok : s > 0 ? COLORS.mid : COLORS.bad);

/** Square size and positions for n reps, centered, wrapping after 10. */
export function squaresLayout(n: number) {
  const perRow = Math.min(Math.max(n, 1), 10), size = 72, gap = 16;
  const rowW = perRow * size + (perRow - 1) * gap;
  const x0 = (CARD.w - rowW) / 2, y0 = 300;
  return Array.from({ length: n }, (_, i) => ({ x: x0 + (i % perRow) * (size + gap), y: y0 + Math.floor(i / perRow) * (size + gap), size }));
}

export function drawCard(ctx: CanvasRenderingContext2D, c: Challenge, scores: number[], streak: number, host: string, locale: "en" | "es") {
  const es = locale === "es";
  const font = (weight: number, px: number) => `${weight} ${px}px "Sofia Sans Variable", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  // The black overhead sign (docs/specs/look.md), with the yellow stripe that says "this way".
  ctx.fillStyle = "#0b0d0f"; ctx.fillRect(0, 0, CARD.w, CARD.h);
  ctx.fillStyle = "#ffd000"; ctx.fillRect(0, 0, CARD.w, 14);
  ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffffff"; ctx.font = font(750, 38);
  ctx.fillText(`levelup Gym #${gymNumber(c.date)}`, CARD.w / 2, 96);
  ctx.fillStyle = "#ffffff"; ctx.font = font(850, 132);
  ctx.fillText(`${c.pct}%`, CARD.w / 2, 228);
  ctx.fillStyle = "#b9c1c5"; ctx.font = font(500, 30);
  ctx.fillText(`${clock(c.secs)}${streak > 1 ? `  ·  ${streak} ${es ? "días seguidos" : "days in a row"}` : ""}`, CARD.w / 2, 272);
  for (const [i, p] of squaresLayout(scores.length).entries()) {
    ctx.fillStyle = squareColor(scores[i]);
    ctx.beginPath(); ctx.roundRect(p.x, p.y, p.size, p.size, 10); ctx.fill();
  }
  ctx.fillStyle = "#b9c1c5"; ctx.font = font(500, 26);
  ctx.fillText(es ? "Sin IA, sin calculadora · ¿me ganas?" : "No AI, no calculator · can you beat it?", CARD.w / 2, 520);
  ctx.fillStyle = "#ffffff"; ctx.font = font(600, 28);
  ctx.fillText(host, CARD.w / 2, 572);
}

/** The card as a PNG blob, or null where canvas isn't available. */
export async function cardBlob(c: Challenge, scores: number[], streak: number, host: string, locale: "en" | "es"): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = CARD.w; canvas.height = CARD.h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  drawCard(ctx, c, scores, streak, host, locale);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));
}
