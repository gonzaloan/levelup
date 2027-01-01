// "Code step by step" gate (content/cells/<concept>.json): the schema, then every cell really runs.
// What the page shows when you press Run comes from here, recorded by the same Python the browser
// uses (public/py/runner.mjs), so the first tap answers at once and offline; edited code runs live.
// Usage: node tools/check-cells.mjs [--write] [files…]   (--write records; without it, a recording
// that no longer matches its code fails).
import fs from "node:fs";
import path from "node:path";
import { CELLS, ROOT, listCellFiles, loadDomains, validateCells, listProblemFiles } from "./content-lib.mjs";
import { runCells, runTrace } from "../public/py/runner.mjs";

const write = process.argv.includes("--write");
const argFiles = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const files = argFiles.length ? argFiles.map((f) => path.resolve(f)) : listCellFiles();
const ids = new Set(loadDomains().flatMap((d) => d.concepts));
const problems = new Map(listProblemFiles().map((f) => { const p = JSON.parse(fs.readFileSync(f, "utf8")); return [p.id, p]; }));
const { loadPyodide } = await import(path.join(ROOT, "node_modules", "pyodide", "pyodide.mjs"));
const py = await loadPyodide({ indexURL: path.join(ROOT, "node_modules", "pyodide") + "/" });

/** Everything a tap can show, in the order of the file. */
async function record(c, E) {
  const before = [], out = [];
  for (const [i, x] of c.cells.entries()) {
    const at = `cells[${i}]`, run = async (code) => runCells(py, { before, code });
    const clean = (r, what) => { if (r.error) E(`${at} ${what}: ${r.error}`); else if (!r.stdout.trim()) E(`${at} ${what}: prints nothing`); return r.stdout; };
    const rec = {};
    if (x.watch) {
      const pick = (k) => Object.fromEntries(Object.entries(x.watch.lines).filter(([, v]) => v[k]).map(([n, v]) => [n, v[k]]));
      const r = await runTrace(py, { code: x.code, fn: x.watch.fn, args: x.watch.args, frames: pick("box"), ends: pick("endBox") });
      if (r.error || r.more) E(`${at} watch: ${r.error ?? "too many steps: use a smaller case"}`);
      if (r.steps.length > 40) E(`${at} watch: ${r.steps.length} steps; 40 at most, use a smaller case`);
      const missing = [...new Set(r.steps.map((s) => s.line))].filter((n) => !x.watch.lines[n]);
      if (missing.length) E(`${at} watch: lines ${missing.join(", ")} run and have no words`);
      rec.steps = r.steps;
    } else if (x.gap) {
      rec.options = [];
      for (const o of x.gap.options) rec.options.push(clean(await run(x.code.replace("____", o.code)), `option ${o.code}`));
      const right = rec.options[x.gap.answer];
      rec.options.forEach((o, k) => { if (k !== x.gap.answer && o === right) E(`${at}: option ${x.gap.options[k].code} prints the same as the answer: change the case so the mistake shows`); });
    } else {
      rec.out = clean(await run(x.code), "code");
      rec.swaps = [];
      for (const s of x.swaps ?? []) rec.swaps.push(clean(await run(x.code.replace(s.from, s.to)), `swap ${s.to || s.from}`));
    }
    out.push(rec);
    before.push(x.gap ? x.code.replace("____", x.gap.options[x.gap.answer].code) : x.code);
  }
  return out;
}

let bad = 0;
for (const f of files) {
  const rel = path.relative(ROOT, f), errors = [];
  const c = JSON.parse(fs.readFileSync(f, "utf8"));
  errors.push(...validateCells(c, ids, problems));
  if (path.basename(f, ".json") !== c.concept) errors.push(`file name must be ${c.concept}.json`);
  if (!errors.length) {
    const now = JSON.stringify(await record(c, (m) => errors.push(m))) + "\n", at = path.join(CELLS, "recorded", `${c.concept}.json`);
    if (!errors.length && write) { fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, now); }
    else if (!errors.length && (!fs.existsSync(at) || fs.readFileSync(at, "utf8") !== now)) errors.push("the recording is stale: run node tools/check-cells.mjs --write");
  }
  if (errors.length) { bad++; console.log(`✗ ${rel}\n   ${errors.join("\n   ")}`); } else console.log(`✓ ${rel} (${c.cells.length} cells)`);
}
console.log(bad ? `\n${bad} of ${files.length} failed` : `\nall ${files.length} valid`);
process.exit(bad ? 1 : 0);
