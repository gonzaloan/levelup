// npm run market: reads open postings from companies' public job boards and prints how many senior
// ones ask for each skill, next to the concepts that teach it. Advisory: word counts, never facts to quote.
import { readFileSync } from "node:fs";
import { family, share, unique } from "./market-lib.mjs";

const { boards, skills } = JSON.parse(readFileSync(new URL("./market.json", import.meta.url), "utf8"));
const PARALLEL = 24;
const TIMEOUT_MS = 20_000;

const ENTITIES = { lt: "<", gt: ">", amp: "&", quot: '"', "#39": "'", nbsp: " " };
const plain = (html = "") => html
  .replace(/&(lt|gt|amp|quot|#39|nbsp);/g, (_, e) => ENTITIES[e]).replace(/<[^>]+>/g, " ")
  .replace(/&(amp|nbsp|#39|quot);/g, (_, e) => ENTITIES[e]).replace(/\s+/g, " ");

const SOURCES = {
  greenhouse: {
    url: (c) => `https://boards-api.greenhouse.io/v1/boards/${c}/jobs?content=true`,
    read: (d) => d.jobs.map((j) => ({ title: j.title, text: plain(j.content) })),
  },
  ashby: {
    url: (c) => `https://api.ashbyhq.com/posting-api/job-board/${c}`,
    read: (d) => d.jobs.map((j) => ({ title: j.title, text: j.descriptionPlain ?? plain(j.descriptionHtml) })),
  },
  lever: {
    url: (c) => `https://api.lever.co/v0/postings/${c}?mode=json`,
    read: (d) => d.map((j) => ({
      title: j.text,
      text: [j.descriptionPlain, ...(j.lists ?? []).map((l) => `${l.text} ${plain(l.content)}`), j.additionalPlain].join(" "),
    })),
  },
};

const queue = Object.entries(boards).flatMap(([source, companies]) => companies.map((company) => ({ source, company })));
const total = queue.length;
const postings = [];
const failed = [];

async function worker() {
  for (let next = queue.shift(); next; next = queue.shift()) {
    const { source, company } = next;
    try {
      const res = await fetch(SOURCES[source].url(company), { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      for (const p of SOURCES[source].read(await res.json())) postings.push({ company, ...p });
    } catch (e) {
      failed.push(`${company} (${e.message})`);
    }
  }
}
await Promise.all(Array.from({ length: PARALLEL }, worker));

const FAMILIES = { customer: "Customer", ai: "AI staff", backend: "Backend" };
const groups = Object.fromEntries(Object.keys(FAMILIES).map((f) => [f, []]));
for (const p of unique(postings)) {
  const f = family(p);
  if (f) groups[f].push(p);
}

console.log(`${postings.length} open postings from ${total - failed.length} of ${total} boards, ${new Date().toISOString().slice(0, 10)}`);
for (const [f, name] of Object.entries(FAMILIES)) {
  console.log(`  ${name}: ${groups[f].length} senior postings, ${new Set(groups[f].map((p) => p.company)).size} companies`);
}
if (failed.length) console.log(`  Not read: ${failed.join(", ")}`);

const pct = (x) => `${Math.round(x * 100)}%`.padStart(9);
console.log(`\n${"Skill".padEnd(38)}${Object.values(FAMILIES).map((n) => n.padStart(9)).join("")}   Concepts`);
skills
  .map((s) => ({ ...s, shares: Object.keys(FAMILIES).map((f) => share(groups[f], s.match)) }))
  .sort((a, b) => Math.max(...b.shares) - Math.max(...a.shares))
  .forEach((s) => console.log(`${s.title.padEnd(38)}${s.shares.map(pct).join("")}   ${s.concepts.join(", ") || "NONE: a gap"}`));
if (!postings.length) process.exitCode = 1;
