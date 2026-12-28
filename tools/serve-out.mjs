// Serves the static export for the browser tests and `npm start`: node tools/serve-out.mjs [port].
// Not `npx serve`: it leaves a file open for every request the browser cancels (Next cancels its
// prefetches all the time), and after a few hundred pages it dies with "too many open files".
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { pipeline } from "node:stream";

const ROOT = path.resolve("out"), port = Number(process.argv[2] ?? 4180);
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".mjs": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".wasm": "application/wasm", ".zip": "application/zip",
};
const isFile = (f) => { try { return fs.statSync(f).isFile(); } catch { return false; } };

/** The file a URL asks for, or null. A folder is its index.html, as on the CDN; nothing outside `out` is served. */
function resolve(url) {
  let name;
  try { name = decodeURIComponent(new URL(url, "http://x").pathname); } catch { return null; }
  const file = path.join(ROOT, name);
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) return null;
  return [file, path.join(file, "index.html")].find(isFile) ?? null;
}

if (!isFile(path.join(ROOT, "index.html"))) { console.error("serve-out: there is no out/. Run npm run build first."); process.exit(1); }
http.createServer((req, res) => {
  const found = resolve(req.url ?? "/"), file = found ?? path.join(ROOT, "404.html");
  res.writeHead(found ? 200 : 404, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream", "content-length": fs.statSync(file).size, "cache-control": "no-cache" });
  if (req.method === "HEAD") return void res.end();
  pipeline(fs.createReadStream(file), res, () => {}); // closes the file even when the browser hangs up
}).listen(port, () => console.log(`out/ on http://localhost:${port}`));
