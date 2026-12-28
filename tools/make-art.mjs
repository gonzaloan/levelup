// `npm run art`: writes the story's drawings (tools/art-lib.mjs) to public/art. Commit the result.
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./content-lib.mjs";
import { allArt } from "./art-lib.mjs";

const OUT = path.join(ROOT, "public", "art");
const files = allArt();
for (const [name, body] of Object.entries(files)) {
  const f = path.join(OUT, name);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, body);
}
console.log(`art: ${Object.keys(files).length} files, ${(Object.values(files).reduce((n, s) => n + s.length, 0) / 1024).toFixed(0)} KB`);
