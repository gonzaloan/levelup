// Renders public/og.png (1200×630), the image shown when a link is shared, and the app icons
// (public/icon-192.png, icon-512.png, apple-touch-icon.png) in the metro identity (docs/specs/look.md):
// a black sign, Sofia Sans, the real network of topics, the yellow plate with the climbing line.
// Run it by hand after `npm run build` when the brand changes (needs Chromium); the output is committed.
import fs from "node:fs";
import path from "node:path";
import { ROOT, launchBrowser } from "./content-lib.mjs";

const read = (...p) => fs.readFileSync(path.join(ROOT, ...p));
const sofia = read("node_modules", "@fontsource-variable", "sofia-sans", "files", "sofia-sans-latin-wght-normal.woff2").toString("base64");

// The network and its colours come from the site itself, so the picture can never drift from it.
const built = path.join(ROOT, "out", "en", "graph", "index.html");
const network = fs.existsSync(built) ? fs.readFileSync(built, "utf8").match(/<svg class="net"[\s\S]*?<\/svg>/)?.[0] : null;
if (!network) { console.error("No network in out/en/graph/index.html: run `npm run build` first."); process.exit(1); }
const lines = read("src", "app", "globals.css").toString().match(/^\[data-line="[^\n]+$/gm).join("\n");

/** The mark: a line that climbs two steps and ends in a station (same drawing as src/app/icon.svg). */
const MARK = read("src", "app", "icon.svg").toString();

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face { font-family: "Sofia Sans"; font-weight: 1 1000; src: url(data:font/woff2;base64,${sofia}) format("woff2"); }
  ${lines}
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; position: relative; background: #0b0d0f; color: #ffffff; font-family: "Sofia Sans", sans-serif; }
  .net { position: absolute; left: 500px; top: -28px; width: 1010px; height: auto; }
  .net-line { fill: none; stroke: var(--line); stroke-width: 12; stroke-linejoin: round; stroke-linecap: round; }
  .net-case { fill: none; stroke: #0b0d0f; stroke-width: 20; stroke-linejoin: round; }
  .net-stop, .net-ring { fill: #ffffff; stroke: #0b0d0f; stroke-width: 2; }
  .net-ring { stroke-width: 4; }
  .net-hit, .net-end, .net text { display: none; }
  .fade { position: absolute; inset: 0; background: linear-gradient(90deg, #0b0d0f 38%, rgb(11 13 15 / 0.86) 50%, rgb(11 13 15 / 0) 66%); }
  .copy { position: absolute; left: 72px; top: 68px; bottom: 64px; width: 590px; display: flex; flex-direction: column; }
  .brand { display: flex; align-items: center; gap: 18px; font-weight: 850; font-size: 46px; letter-spacing: -0.02em; }
  .brand svg { width: 68px; height: 68px; }
  h1 { margin-top: 74px; font-weight: 850; font-size: 80px; line-height: 0.98; letter-spacing: -0.025em; }
  p { margin-top: 26px; font-size: 31px; line-height: 1.3; color: #b9c1c5; font-weight: 500; }
  .foot { margin-top: auto; font-size: 26px; font-weight: 700; }
</style></head><body>
  ${network}
  <div class="fade"></div>
  <div class="copy">
    <div class="brand">${MARK}<span>levelup</span></div>
    <h1>Your next stop: the interview.</h1>
    <p>One concept at a time, in order, for Staff Engineers and AI Architects.</p>
    <div class="foot">English · Español</div>
  </div>
</body></html>`;

const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
const out = path.join(ROOT, "public", "og.png");
await page.screenshot({ path: out, type: "png" });
console.log("wrote", path.relative(ROOT, out));

// App icons: the plate fills the tile (the system rounds it), the line stays inside the maskable
// safe zone (centre 80%). iOS ignores the manifest and wants its own 180 px file.
const TILE = MARK.replace(/ rx="[^"]+"/, "");
for (const size of [180, 192, 512]) {
  const p = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await p.setContent(`<body style="margin:0"><style>svg{display:block;width:${size}px;height:${size}px}</style>${TILE}</body>`);
  const file = path.join(ROOT, "public", size === 180 ? "apple-touch-icon.png" : `icon-${size}.png`);
  await p.screenshot({ path: file, type: "png" });
  console.log("wrote", path.relative(ROOT, file));
}
await browser.close();
