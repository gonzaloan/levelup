// Drills gate: schema and references for content/drills/*.json (docs/DRILLS.md).
// Usage: node tools/check-drills.mjs [files...]
import fs from "node:fs";
import path from "node:path";
import { ROOT, listDrillFiles, loadDomains, validateDrill } from "./content-lib.mjs";

const args = process.argv.slice(2);
const files = args.length ? args.map((f) => path.resolve(f)) : listDrillFiles();
const ids = new Set(loadDomains().flatMap((d) => d.concepts));
let bad = 0;
for (const f of files) {
  const rel = path.relative(ROOT, f);
  let d;
  try { d = JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { console.log(`✗ ${rel}: invalid JSON (${e.message})`); bad++; continue; }
  const errors = validateDrill(d, ids, f);
  if (errors.length) { bad++; console.log(`✗ ${rel}\n   ${errors.join("\n   ")}`); } else console.log(`✓ ${rel}`);
}
console.log(bad ? `\n${bad} of ${files.length} drills failed` : `\nall ${files.length} drills valid`);
process.exit(bad ? 1 : 0);
