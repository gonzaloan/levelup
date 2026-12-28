// Renders public/og.png (1200×630), the image shown when a link is shared, and the app icons
// (public/icon-192.png, icon-512.png, apple-touch-icon.png) with the look of docs/specs/look.md: the
// people of Recado under a navy sign, Anybody for the lettering, Pío's head as the mark.
// Run it by hand when the brand changes (needs Chromium); the output is committed.
import fs from "node:fs";
import path from "node:path";
import { ROOT, launchBrowser } from "./content-lib.mjs";
import { castSvg, markSvg } from "./art-lib.mjs";

const font = (...p) => fs.readFileSync(path.join(ROOT, ...p)).toString("base64");
const anybody = font("src", "app", "fonts", "anybody.woff2");
const sofia = font("node_modules", "@fontsource-variable", "sofia-sans", "files", "sofia-sans-latin-wght-normal.woff2");
const MARK = markSvg();

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face { font-family: "Anybody"; font-weight: 500 900; font-stretch: 75% 130%; src: url(data:font/woff2;base64,${anybody}) format("woff2"); }
  @font-face { font-family: "Sofia Sans"; font-weight: 1 1000; src: url(data:font/woff2;base64,${sofia}) format("woff2"); }
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; position: relative; background: #13213a; color: #ffffff; font-family: "Sofia Sans", sans-serif; }
  .cast { position: absolute; left: 0; bottom: 0; width: 1200px; height: 330px; overflow: hidden; }
  .cast svg { position: absolute; bottom: 0; left: 0; width: 1200px; height: 430px; }
  .stripe { position: absolute; left: 0; right: 0; bottom: 330px; height: 14px; background: repeating-linear-gradient(-45deg, #e23d2e 0 20px, #ffffff 20px 40px, #2458c6 40px 60px, #ffffff 60px 80px); }
  .copy { position: absolute; left: 60px; right: 60px; top: 44px; }
  .brand { display: flex; align-items: center; gap: 16px; font: 850 38px "Anybody"; }
  .brand svg { width: 60px; height: 60px; }
  h1 { margin-top: 34px; white-space: nowrap; font: 850 56px/1.04 "Anybody"; font-stretch: 90%; letter-spacing: -0.02em; }
  p { margin-top: 12px; font-size: 27px; color: #b7c4da; font-weight: 500; }
</style></head><body>
  <div class="cast">${castSvg()}</div><div class="stripe"></div>
  <div class="copy">
    <div class="brand">${MARK}<span>levelup</span></div>
    <h1>Staff interviews, one story at a time.</h1>
    <p>For Staff Engineers and AI Architects. English · Español</p>
  </div>
</body></html>`;

const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
const out = path.join(ROOT, "public", "og.png");
await page.screenshot({ path: out, type: "png" });
console.log("wrote", path.relative(ROOT, out));

// App icons: the plate fills the tile (the system rounds it), the head stays inside the maskable
// safe zone (centre 80%). iOS ignores the manifest and wants its own 180 px file.
const TILE = MARK.replace(/ rx="15"/, "");
for (const size of [180, 192, 512]) {
  const p = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await p.setContent(`<body style="margin:0"><style>svg{display:block;width:${size}px;height:${size}px}</style>${TILE}</body>`);
  const file = path.join(ROOT, "public", size === 180 ? "apple-touch-icon.png" : `icon-${size}.png`);
  await p.screenshot({ path: file, type: "png" });
  console.log("wrote", path.relative(ROOT, file));
}
await browser.close();
