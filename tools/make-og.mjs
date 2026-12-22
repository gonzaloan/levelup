// Renders public/og.png (1200×630), the image shown when a link is shared, and the app icons
// (public/icon-192.png, icon-512.png) for the web manifest, in the field-journal identity
// (docs/specs/look.md): spruce card, Fraunces with a gold italic, the staircase mark, the trail.
// Run it by hand after `npm run build` when the brand changes (needs Chromium); the output is committed.
import fs from "node:fs";
import path from "node:path";
import { ROOT, launchBrowser } from "./content-lib.mjs";

const font = (pkg, file) => fs.readFileSync(path.join(ROOT, "node_modules", pkg, "files", file)).toString("base64");
const FACES = `
  @font-face { font-family: "Fraunces"; font-weight: 100 900; src: url(data:font/woff2;base64,${font("@fontsource-variable/fraunces", "fraunces-latin-wght-normal.woff2")}) format("woff2"); }
  @font-face { font-family: "Fraunces"; font-style: italic; font-weight: 100 900; src: url(data:font/woff2;base64,${font("@fontsource-variable/fraunces", "fraunces-latin-wght-italic.woff2")}) format("woff2"); }
  @font-face { font-family: "Inter"; font-weight: 100 900; src: url(data:font/woff2;base64,${font("@fontsource-variable/inter", "inter-latin-wght-normal.woff2")}) format("woff2"); }`;

// The trail as drawn on Hoy, taken from the built page (its labels without counts).
const built = path.join(ROOT, "out", "en", "index.html");
const trail = fs.existsSync(built)
  ? (fs.readFileSync(built, "utf8").match(/<svg class="trail"[\s\S]*?<\/svg>/)?.[0] ?? "").replace(/<tspan[^>]*class="trail-count"[^>]*>[^<]*<\/tspan>/g, "")
  : "";

const MARK = (stroke) => `<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M4 19h5v-4.5h5V10h6V5" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="5" r="1.6" fill="${stroke}"/></svg>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>${FACES}
  * { box-sizing: border-box; margin: 0; }
  :root { --gold-1: #f9d77e; --gold-2: #efb846; }
  body { width: 1200px; height: 630px; overflow: hidden; color: #f4efe2; font-family: Inter, sans-serif; position: relative;
    background: radial-gradient(60% 70% at 18% 0%, rgb(84 170 160 / 0.30), transparent 70%), radial-gradient(50% 60% at 85% 10%, rgb(120 150 220 / 0.18), transparent 70%), linear-gradient(180deg, #0d3b3f, #082a2e); }
  .copy { position: absolute; left: 80px; top: 72px; width: 580px; display: grid; gap: 26px; }
  .brand { display: flex; align-items: center; gap: 16px; font: 700 40px/1 Fraunces, serif; letter-spacing: -0.02em; }
  .brand em { font-style: italic; font-weight: 400; color: #9fe5d8; }
  .mark { width: 60px; height: 60px; border-radius: 16px; background: #0a2f33; border: 1.5px solid rgb(249 215 126 / 0.35); padding: 12px; }
  .eyebrow { font: 650 18px Inter, sans-serif; letter-spacing: 0.16em; text-transform: uppercase; color: #b9cdc8; }
  h1 { font: 600 58px/1.06 Fraunces, serif; letter-spacing: -0.02em; }
  h1 em { font-style: italic; font-weight: 400; color: var(--gold-1); }
  .foot { position: absolute; left: 80px; bottom: 64px; font-size: 24px; color: #b9cdc8; }
  .trail { position: absolute; right: 16px; top: 160px; width: 500px; height: auto; }
  .trail-label { font: 700 13px Inter, sans-serif; letter-spacing: 0.12em; fill: #e8e1cf; }
  .waves { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 90px; }
  .waves path { fill: #f4efe2; opacity: 0.055; }
</style></head><body>
  <div class="copy">
    <div class="brand"><span class="mark">${MARK("#f9d77e")}</span><span>level<em>up</em></span></div>
    <div class="eyebrow">Staff Engineer &amp; AI Architect</div>
    <h1>Get interview‑ready, <em>one concept at a time.</em></h1>
  </div>
  ${trail}
  <svg class="waves" viewBox="0 0 1000 80" preserveAspectRatio="none"><path d="M0 34 C 120 14, 240 52, 380 34 S 640 14, 780 34 S 930 50, 1000 36 V80 H0 Z"/><path d="M0 54 C 140 40, 280 70, 440 54 S 720 38, 860 54 S 960 64, 1000 58 V80 H0 Z"/></svg>
  <div class="foot">Coding · system design · AI systems · leadership — EN · ES</div>
</body></html>`;

const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
const out = path.join(ROOT, "public", "og.png");
await page.screenshot({ path: out, type: "png" });
console.log("wrote", path.relative(ROOT, out), trail ? "(with trail)" : "(no build found: no trail)");

// App icons: the staircase on the spruce tile, inside the maskable safe zone (centre 80%). iOS
// ignores the manifest and wants its own 180 px file.
for (const size of [180, 192, 512]) {
  const p = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  const pad = Math.round(size * 0.24);
  await p.setContent(`<body style="margin:0;width:${size}px;height:${size}px;background:linear-gradient(180deg,#0d3b3f,#082a2e);display:grid;place-items:center"><div style="width:${size - 2 * pad}px;height:${size - 2 * pad}px">${MARK("#f9d77e")}</div></body>`);
  const file = path.join(ROOT, "public", size === 180 ? "apple-touch-icon.png" : `icon-${size}.png`);
  await p.screenshot({ path: file, type: "png" });
  console.log("wrote", path.relative(ROOT, file));
}
await browser.close();
