// After `next build`: every internal link of the export must land on a real page, and every "#anchor"
// on a real id there. A broken link fails the build instead of reaching a reader.
//   node tools/check-site.mjs [dir]   (default: out/)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const unescape = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
const decode = (s) => { try { return decodeURIComponent(s); } catch { return s; } };

/** Problems found in an exported site: [{ from, to, why }]. */
export function checkSite(root) {
  const isFile = (f) => fs.existsSync(f) && fs.statSync(f).isFile();
  const ids = new Map(), links = [];
  for (const file of walk(root).filter((f) => f.endsWith(".html"))) {
    // Scripts carry Next's page payload, which repeats the markup as data.
    const html = fs.readFileSync(file, "utf8").replace(/<script[\s\S]*?<\/script>/g, "");
    const url = "/" + path.relative(root, file).split(path.sep).join("/").replace(/index\.html$/, "");
    ids.set(url, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => unescape(m[1]))));
    if (/^\/(404|_not-found)/.test(url)) continue; // Next's own copies of the error page
    for (const m of html.matchAll(/\s(?:href|src)="([/#][^"]*)"/g)) if (!m[1].startsWith("//")) links.push([url, unescape(m[1])]);
  }
  const bad = [];
  for (const [from, to] of links) {
    const [rest, hash] = to.split("#");
    const page = decode(rest.split("?")[0]) || from;
    const file = path.join(root, page);
    if (!isFile(file) && !isFile(path.join(file, "index.html"))) bad.push({ from, to, why: "no such page" });
    else if (hash && ids.has(page) && !ids.get(page).has(decode(hash))) bad.push({ from, to, why: "no such anchor" });
  }
  return { pages: ids.size, links: links.length, bad };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.resolve(process.argv[2] ?? "out");
  const { pages, links, bad } = checkSite(root);
  for (const b of bad.slice(0, 40)) console.error(`✗ ${b.from} → ${b.to}: ${b.why}`);
  if (bad.length || !pages) { console.error(`check-site: ${bad.length} broken internal links in ${pages} pages`); process.exit(1); }
  console.log(`check-site: ${links} internal links in ${pages} pages, all good`);
}
