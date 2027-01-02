// Shared content loading + validation. Used by check-concept (authors), build-content (app build).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MOODS, PEOPLE, PLACES, STAMPS } from "./art-lib.mjs";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const CONTENT = path.join(ROOT, "content");
export const LEVELS = ["core", "advanced", "staff"];
export const LANGS = ["python", "typescript", "javascript", "sql", "yaml", "bash", "json", "text", "go", "java"];
// Every concept leads with its key points (the page folds `explain`).
export const REQUIRE_KEY_POINTS = true;

export function loadDomains() {
  return JSON.parse(fs.readFileSync(path.join(CONTENT, "domains.json"), "utf8"));
}

export function conceptPath(domain, id) {
  return path.join(CONTENT, "concepts", domain, `${id}.json`);
}

export function listConceptFiles() {
  const dir = path.join(CONTENT, "concepts");
  const out = [];
  for (const d of fs.readdirSync(dir)) {
    const sub = path.join(dir, d);
    if (!fs.statSync(sub).isDirectory()) continue;
    for (const f of fs.readdirSync(sub)) if (f.endsWith(".json") && !f.startsWith("_")) out.push(path.join(sub, f));
  }
  return out.sort();
}

const words = (s) => String(s || "").replace(/```[\s\S]*?```/g, " ").replace(/\[\[[a-z0-9-]+\|([^\]]+)\]\]/g, "$1").replace(/\[\[([a-z0-9-]+)\]\]/g, "x").replace(/[*_`#>\[\]()]/g, " ").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length; // punctuation alone is not a word

// Function words that are (nearly) exclusive to one language — a cheap "is this really Spanish" probe.
const EN_FW = /\b(the|and|with|which|that|this|of|is|are|you|your|for|when|it)\b/gi;
const ES_FW = /\b(el|la|los|las|y|con|que|de|es|son|tu|para|cuando|una|del)\b/gi;
function looksSpanish(s) {
  const en = (s.match(EN_FW) || []).length, es = (s.match(ES_FW) || []).length;
  return words(s) < 8 || es >= en;
}

/** One stop of a lesson (docs/AUTHORING.md, "The lesson"): short, with at most one thing to look at. */
function lessonStep(f, x, t, list, E) {
  for (const k of Object.keys(x ?? {})) if (!["title", "body", "show", "ask"].includes(k)) E(`${f}: unknown field "${k}"`);
  t(`${f}.title`, x?.title, { max: 9, es: false });
  t(`${f}.body`, x?.body, { min: 8, max: 75 });
  const s = x?.show, a = x?.ask;
  const nums = (v, max) => Array.isArray(v) && v.length >= 3 && v.length <= max && v.every(Number.isFinite);
  const rising = (v) => v.every((y, i) => !i || y > v[i - 1]);
  if (s?.kind === "slide") {
    if (!nums(s.values, 10) || !(s.size >= 2 && s.size < s.values.length)) E(`${f}.show: slide needs ≤ 10 numbers and a size smaller than the row`);
  } else if (s?.kind === "hunt") {
    if (!nums(s.values, 15) || !rising(s.values) || !s.values.includes(s.target)) E(`${f}.show: hunt needs ≤ 15 rising numbers that hold the target`);
  } else if (s?.kind === "pair") {
    const sums = nums(s.values, 8) && rising(s.values) ? s.values.flatMap((y, i) => s.values.slice(i + 1).map((z) => y + z)) : [];
    if (sums.filter((y) => y === s.target).length !== 1) E(`${f}.show: pair needs ≤ 8 rising numbers and exactly one pair that adds up to the target`);
  } else if (s?.kind === "growth") {
    if (!nums(s.sizes, 4) || !rising(s.sizes)) E(`${f}.show: growth needs 3-4 rising sizes`);
  } else if (s?.kind === "merge") {
    if (!Array.isArray(s.words) || s.words.length < 1 || s.words.length > 3 || !s.words.every((w) => /^\p{L}{3,10}$/u.test(w))) E(`${f}.show: merge needs 1-3 words of 3-10 letters`);
  } else if (s?.kind === "map") {
    list(`${f}.show.points`, s.points, 4, 10, (g, y) => {
      t(`${g}.label`, y.label, { max: 2, es: false });
      if (!(y.x >= 1 && y.x <= 9 && y.y >= 1 && y.y <= 9)) E(`${g}: want x and y from 1 to 9`);
    });
    if (!(s.near >= 1 && s.near <= 3)) E(`${f}.show.near: want 1-3`);
  } else if (s?.kind === "look") {
    list(`${f}.show.words`, s.words, 3, 9, (g, y) => t(g, y, { max: 2, es: false }));
    if (s.rows?.length !== s.words?.length) E(`${f}.show: look needs one row of weights per word`);
    (s.rows || []).forEach((y, i) => {
      if (y.weights?.length !== i + 1 || y.weights.reduce((p, q) => p + q, 0) !== 100) E(`${f}.show.rows[${i}]: want ${i + 1} weights that add up to 100`);
      t(`${f}.show.rows[${i}].note`, y.note, { max: 25 });
    });
  } else if (s?.kind === "desk") {
    list(`${f}.show.fixed`, s.fixed, 3, 3, (g, y) => t(`${g}.label`, y.label, { max: 5, es: false }));
    t(`${f}.show.turn.label`, s.turn?.label, { max: 3, es: false });
    if (!(s.size > (s.fixed || []).reduce((p, q) => p + q.tokens, 0) + 3 * s.turn?.tokens) || !(s.summary > 0 && s.summary < 2 * s.turn?.tokens)) E(`${f}.show: the desk must hold its fixed parts, 3 messages and a short summary`);
  } else if (s?.kind === "chances") {
    t(`${f}.show.text`, s.text, { max: 8, es: false });
    list(`${f}.show.words`, s.words, 3, 5, (g, y) => t(g, y, { max: 3, es: false }));
    if (s.scores?.length !== s.words?.length || !["temperature", "top-p"].includes(s.by) || !(s.options?.length >= 2 && s.options.length <= 5)) E(`${f}.show: chances needs one score per word, by "temperature" or "top-p", and 2-5 options`);
  } else if (s?.kind === "parts") {
    if (s.names) list(`${f}.show.names`, s.names, 2, 2, (g, y) => t(g, y, { max: 5, es: false }));
    t(`${f}.show.start`, s.start, { max: 15 }); t(`${f}.show.done`, s.done, { max: 30 });
    list(`${f}.show.parts`, s.parts, 2, 5, (g, y) => { t(`${g}.label`, y.label, { max: 4, es: false }); t(`${g}.adds`, y.adds, { max: 20, es: false }); });
    list(`${f}.show.out`, s.out, 2, 5, (g, y) => {
      if (!(y.part >= 0 && y.part < s.parts?.length)) E(`${g}.part: no such part`);
      t(`${g}.off`, y.off, { max: 20, es: false }); if (y.on) t(`${g}.on`, y.on, { max: 20, es: false });
    });
    if (new Set((s.out || []).map((y) => y.part)).size !== s.parts?.length) E(`${f}.show: every part must fix something`);
  } else if (s?.kind === "order") {
    list(`${f}.show.blocks`, s.blocks, 3, 5, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); if (!(y.tokens > 0)) E(`${g}.tokens: want a number`); });
    if (!s.blocks?.[0]?.changes || !s.blocks.some((b) => !b.changes)) E(`${f}.show: order starts with a block that changes, so there is something to fix`);
  } else if (s?.kind === "recall") {
    list(`${f}.show.words`, s.words, 9, 15, (g, y) => t(g, y, { max: 1, es: false }));
    list(`${f}.show.decoys`, s.decoys, 3, 8, (g, y) => t(g, y, { max: 1, es: false }));
    if (s.words?.length % 3) E(`${f}.show.words: want a multiple of 3`);
  } else if (s?.kind === "search") {
    list(`${f}.show.docs`, s.docs, 3, 6, (g, y) => t(g, y, { max: 14, es: false }));
    list(`${f}.show.queries`, s.queries, 1, 4, (g, y) => {
      t(`${g}.text`, y.text, { max: 8, es: false });
      if (y.close?.length !== s.docs?.length || !y.close.every((x) => x >= 0 && x <= 100)) E(`${g}.close: want one 0-100 per text`);
      if (!s.docs?.[y.want]) E(`${g}.want: no such text`);
    });
    if (!(s.by?.length >= 1) || !s.by.every((x) => ["words", "meaning", "both"].includes(x))) E(`${f}.show.by: want "words", "meaning" or "both"`);
  } else if (s?.kind === "rerank") {
    t(`${f}.show.q`, s.q, { max: 14, es: false });
    list(`${f}.show.docs`, s.docs, 4, 7, (g, y) => { t(`${g}.text`, y.text, { max: 14, es: false }); if (!(y.fast > 0 && y.fast <= 100 && y.careful >= 0 && y.careful <= 100)) E(`${g}: want fast and careful from 0 to 100`); });
    if (!s.docs?.[s.want] || !(s.keep >= 1 && s.keep < s.docs.length)) E(`${f}.show: rerank needs the text to find and how many to keep`);
    if (s.pools?.[0] !== 0 || !rising(s.pools) || s.pools.at(-1) > s.docs?.length || s.pools.length > 4) E(`${f}.show.pools: want 2-4 rising sizes from 0`);
  } else if (s?.kind === "cut") {
    list(`${f}.show.topics`, s.topics, 2, 4, (g, y) => t(g, y, { max: 3, es: false }));
    list(`${f}.show.lines`, s.lines, 4, 8, (g, y) => { t(`${g}.text`, y.text, { max: 12, es: false }); if (!s.topics?.[y.topic]) E(`${g}.topic: no such topic`); });
  } else if (s?.kind === "page") {
    for (const k of ["head", "foot"]) t(`${f}.show.${k}`, s[k], { max: 5, es: false });
    if (s.left?.length !== s.right?.length) E(`${f}.show: both columns need the same number of lines`);
    for (const k of ["left", "right"]) list(`${f}.show.${k}`, s[k], 2, 5, (g, y) => t(g, y, { max: 4, es: false }));
  } else if (s?.kind === "filter") {
    list(`${f}.show.docs`, s.docs, 5, 9, (g, y) => t(g, y, { max: 8, es: false }));
    list(`${f}.show.people`, s.people, 2, 3, (g, y) => { t(`${g}.label`, y.label, { max: 4, es: false }); if (!y.can?.length || !y.can.every((k) => s.docs?.[k])) E(`${g}.can: no such text`); });
    if (!(s.keep >= 2 && s.keep < s.docs?.length)) E(`${f}.show.keep: want at least 2`);
  } else if (s?.kind === "verify") {
    list(`${f}.show.sources`, s.sources, 2, 4, (g, y) => { t(`${g}.text`, y.text, { max: 16, es: false }); if (!/^S\d$/.test(y.id)) E(`${g}.id: want S1, S2…`); });
    list(`${f}.show.claims`, s.claims, 2, 5, (g, y) => {
      t(`${g}.text`, y.text, { max: 14, es: false }); t(`${g}.quote`, y.quote, { max: 10, es: false });
      const src = s.sources?.find((x) => x.id === y.id), hit = ["en", "es"].map((l) => !!src && src.text[l].toLowerCase().includes(y.quote[l].toLowerCase()));
      if (hit[0] !== hit[1]) E(`${g}.quote: it is in the source in one language only`);
      if (y.backs && !hit[0]) E(`${g}: it can't back the claim if the sentence isn't there`);
    });
  } else if (s?.kind === "quest") {
    t(`${f}.show.goal`, s.goal, { max: 20 }); t(`${f}.show.done`, s.done, { max: 30 });
    list(`${f}.show.actions`, s.actions, 3, 6, (g, y) => {
      t(`${g}.label`, y.label, { max: 8, es: false }); t(`${g}.got`, y.got, { max: 14, es: false }); if (y.early) t(`${g}.early`, y.early, { max: 14, es: false });
      if (!Array.isArray(y.needs) || !y.needs.every((k) => s.actions[k])) E(`${g}.needs: no such action`);
      if (!y.needs?.length === !!y.early) E(`${g}: say what happens too early if, and only if, it needs something first`);
    });
    if (!s.actions?.[s.end]) E(`${f}.show.end: no such action`);
  } else if (s?.kind === "talk") {
    list(`${f}.show.people`, s.people, 2, 4, (g, y) => t(g, y, { max: 4, es: false }));
    list(`${f}.show.runs`, s.runs, 1, 3, (g, y) => {
      if (s.runs.length > 1) t(`${g}.label`, y.label, { max: 4, es: false });
      t(`${g}.note`, y.note, { max: 35 });
      list(`${g}.lines`, y.lines, 3, 9, (h, l) => { t(`${h}.text`, l.text, { max: 20, es: false }); if (!s.people?.[l.who]) E(`${h}.who: nobody there`); });
    });
  } else if (s?.kind === "sort") {
    t(`${f}.show.q`, s.q, { max: 14 });
    list(`${f}.show.bins`, s.bins, 2, 5, (g, y) => t(g, y, { max: 5, es: false }));
    list(`${f}.show.items`, s.items, 4, 7, (g, y) => { t(`${g}.text`, y.text, { max: 16, es: false }); t(`${g}.why`, y.why, { max: 22 }); if (!s.bins?.[y.bin]) E(`${g}.bin: no such place`); });
    if (s.bins?.some((_, k) => !s.items?.some((y) => y.bin === k))) E(`${f}.show: every place needs something that goes there`);
    if (s.count && s.bins?.map((_, k) => s.items.filter((y) => y.bin === k).length).sort((p, q) => q - p).slice(0, 2).reduce((p, q) => p - q) < 1) E(`${f}.show: counting needs one group bigger than the rest`);
  } else if (s?.kind === "slices") {
    list(`${f}.show.versions`, s.versions, 2, 2, (g, y) => t(g, y, { max: 3, es: false }));
    list(`${f}.show.groups`, s.groups, 2, 5, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); if (y.pass?.length !== 2 || !y.pass.every((x) => Number.isInteger(x) && x >= 0 && x <= y.n)) E(`${g}.pass: want two whole counts up to n`); });
    const at = (v) => s.groups?.reduce((p, y) => p + y.pass[v], 0);
    if (!(at(1) > at(0)) || !s.groups.some((y) => y.pass[1] < y.pass[0])) E(`${f}.show: the total must go up while a group goes down`);
  } else if (s?.kind === "checks") {
    t(`${f}.show.q`, s.q, { max: 14 });
    list(`${f}.show.cases`, s.cases, 4, 7, (g, y) => t(`${g}.text`, y.text, { max: 16, es: false }));
    list(`${f}.show.checks`, s.checks, 2, 4, (g, y) => { t(`${g}.label`, y.label, { max: 6, es: false }); t(`${g}.note`, y.note, { max: 25 }); if (!Array.isArray(y.stops) || !y.stops.every((k) => s.cases?.[k])) E(`${g}.stops: no such answer`); });
    if (!s.cases?.some((y) => y.bad) || s.cases.every((y) => y.bad)) E(`${f}.show.cases: want some bad and some fine`);
  } else if (s?.kind === "cutoff") {
    t(`${f}.show.what`, s.what, { max: 2, es: false });
    list(`${f}.show.items`, s.items, 6, 10, (g, y) => { t(`${g}.text`, y.text, { max: 8, es: false }); if (!(y.score >= 0 && y.score <= 100)) E(`${g}.score: want 0 to 100`); });
    if (new Set(s.items?.map((y) => y.score)).size !== s.items?.length) E(`${f}.show.items: two with the same score`);
    if (!nums(s.cuts, 5) || !rising(s.cuts) || s.cuts.length < 3 || !s.cuts.every((c) => s.items?.some((y) => y.score >= c))) E(`${f}.show.cuts: want 3-5 rising cuts that flag something`);
  } else if (s?.kind === "luck") {
    if (!(s.rate >= 1 && s.rate < 100) || !nums(s.sizes, 4) || !rising(s.sizes) || s.sizes.length < 2) E(`${f}.show: luck needs a rate and 2-4 rising sizes`);
  } else if (s?.kind === "tries") {
    if (!nums(s.rates, 4) || !rising(s.rates) || !s.rates.every((x) => x > 0 && x < 100 && x % 10 === 0)) E(`${f}.show.rates: want 2-4 rising tens`);
    if (!nums(s.tries, 4) || !rising(s.tries) || s.tries[0] !== 1) E(`${f}.show.tries: want 2-4 rising counts from 1`);
  } else if (s?.kind === "live") {
    t(`${f}.show.answer`, s.answer, { min: 8, max: 30 });
    list(`${f}.show.options`, s.options, 2, 3, (g, y) => {
      t(`${g}.label`, y.label, { max: 6, es: false }); t(`${g}.note`, y.note, { max: 30 });
      if (!(y.first > 0 && y.gap >= 20 && y.gap <= 600)) E(`${g}: want first in seconds and gap from 20 to 600 ms`);
      for (const l of ["en", "es"]) if (y.first + (String(s.answer?.[l]).split(" ").length * y.gap) / 1000 > 9) E(`${g}: more than 9 seconds of waiting`);
    });
  } else if (s?.kind === "waits") {
    const w = [...(s.waits || [])].sort((p, q) => p - q);
    if (w.length !== 20 || !w.every((x) => x > 0) || !(w.reduce((p, q) => p + q, 0) / 20 > w[9] && w[18] > 3 * w[9])) E(`${f}.show.waits: want 20 waits, with a slow end that the average hides`);
  } else if (s?.kind === "stall") {
    list(`${f}.show.people`, s.people, 2, 4, (g, y) => t(g, y, { max: 2, es: false })); t(`${f}.show.long`, s.long, { max: 4, es: false });
    if (!(s.gap > 0 && s.read > 10 * s.gap && s.pieces >= 4)) E(`${f}.show: stall needs a long read, over ten times the gap, in 4 pieces or more`);
  } else if (s?.kind === "bill") {
    list(`${f}.show.parts`, s.parts, 3, 5, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); if (!(y.tokens > 0)) E(`${g}.tokens: want a number`); });
    if (s.price?.length !== 2 || !(s.price[1] > s.price[0]) || !(s.times > 0) || s.parts?.filter((y) => y.out).length !== 1) E(`${f}.show: want two prices, how many times, and one part the model writes`);
    list(`${f}.show.saves`, s.saves, 2, 4, (g, y) => { t(`${g}.label`, y.label, { max: 7, es: false }); t(`${g}.note`, y.note, { max: 25 }); if (!s.parts?.[y.part] || !(y.by > 0 && y.by < 1)) E(`${g}: want a part and a factor under 1`); });
  } else if (s?.kind === "versus") {
    t(`${f}.show.q`, s.q, { max: 14, es: false }); list(`${f}.show.amounts`, s.amounts, 3, 5, (g, y) => t(g, y, { max: 4, es: false }));
    list(`${f}.show.options`, s.options, 2, 2, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); if (y.costs?.length !== s.amounts?.length || !y.costs.every((x) => x > 0)) E(`${g}.costs: want one per amount`); });
    if (!(s.options?.[0]?.costs?.[0] < s.options?.[1]?.costs?.[0] && s.options[0].costs.at(-1) > s.options[1].costs.at(-1))) E(`${f}.show: the first way must start cheaper and end more expensive`);
  } else if (s?.kind === "trace") {
    t(`${f}.show.q`, s.q, { max: 16 }); t(`${f}.show.why`, s.why, { max: 35 });
    list(`${f}.show.spans`, s.spans, 3, 5, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); t(`${g}.saw`, y.saw, { max: 30, es: false }); if (y.takes !== undefined && !(y.takes > 0)) E(`${g}.takes: want seconds`); });
    if (!s.spans?.[s.guilty]) E(`${f}.show.guilty: no such step`);
  } else if (s?.kind === "mixed") {
    list(`${f}.show.pieces`, s.pieces, 2, 4, (g, y) => { t(`${g}.who`, y.who, { max: 5, es: false }); t(`${g}.text`, y.text, { max: 22, es: false }); });
  } else if (s?.kind === "legs") {
    list(`${f}.show.tools`, s.tools, 4, 7, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); if (!y.has?.length || !y.has.every((k) => [0, 1, 2].includes(k))) E(`${g}.has: want 0 (private data), 1 (strangers' text), 2 (a way out)`); });
    if (![0, 1, 2].every((k) => s.tools?.some((y) => y.has.length === 1 && y.has[0] === k))) E(`${f}.show.tools: want one tool with just each leg`);
  } else if (s?.kind === "sneak") {
    t(`${f}.show.ask`, s.ask, { max: 10, es: false }); t(`${f}.show.word`, s.word, { max: 1, es: false }); t(`${f}.show.story`, s.story, { max: 25, es: false }); t(`${f}.show.reply`, s.reply, { max: 20, es: false });
    for (const l of ["en", "es"]) { const has = (x) => String(x?.[l]).toLowerCase().includes(String(s.word?.[l]).toLowerCase()); if (!has(s.ask) || !has(s.reply) || has(s.story)) E(`${f}.show: the word must be in the request and the answer, and not in the story (${l})`); }
  } else if (s?.kind === "mask") {
    list(`${f}.show.parts`, s.parts, 5, 10, (g, y) => { t(`${g}.text`, y.text, { max: 8, es: false }); if (y.as !== undefined && !/^[A-Z]+$/.test(y.as)) E(`${g}.as: want a kind in capitals, such as PERSON`); });
    t(`${f}.show.reply`, s.reply, { max: 25, es: false });
    const real = (s.parts ?? []).filter((y) => y.as).map((y, k) => `[${y.as}_${k}]`);
    if (real.length < 2 || real.length > 4) E(`${f}.show.parts: want 2-4 that point to a person`);
    for (const l of ["en", "es"]) { const used = String(s.reply?.[l]).match(/\[[A-Z]+_\d+\]/g) ?? []; if (!used.length || !used.every((x) => real.includes(x))) E(`${f}.show.reply: want tickets that exist, ${real.join(" ")} (${l})`); }
  } else if (s?.kind === "copies") {
    list(`${f}.show.places`, s.places, 3, 7, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); t(`${g}.found`, y.found, { max: 16, es: false }); });
  } else if (s?.kind === "napkin") {
    list(`${f}.show.lines`, s.lines, 3, 5, (g, y) => {
      t(`${g}.label`, y.label, { max: 10, es: false }); if (y.gives) t(`${g}.gives`, y.gives, { max: 8, es: false });
      list(`${g}.options`, y.options, 1, 4, (h, o) => { if (!(o.n > 0)) E(`${h}.n: want a number`); if (typeof o.text !== "string") t(`${h}.text`, o.text, { max: 6, es: false }); });
    });
    for (const [k, y] of (s.lines ?? []).entries()) { if (!k !== !y.op || (y.op && !["×", "÷"].includes(y.op))) E(`${f}.show.lines[${k}].op: want × or ÷ in every line but the first`); if (k && !(y.gives?.en.includes("{}") && y.gives.es.includes("{}"))) E(`${f}.show.lines[${k}].gives: want {} where the total goes`); }
    list(`${f}.show.says`, s.says, 1, 4, (g, y) => t(`${g}.text`, y.text, { max: 25 }));
    if (s.says?.[0]?.from !== 0 || (s.says.length > 1 && !rising(s.says.map((y) => y.from)))) E(`${f}.show.says: want rising totals from 0`);
  } else if (s?.kind === "fit") {
    list(`${f}.show.options`, s.options, 4, 7, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); if (!(y.quality > 0 && y.quality <= 100 && y.wait > 0 && y.cost > 0)) E(`${g}: want quality (%), wait (s) and cost ($)`); });
    for (const k of ["quality", "wait"]) if (!nums(s[k], 4) || !rising(s[k]) || s[k].length < 2) E(`${f}.show.${k}: want 2-4 rising numbers`);
  } else if (s?.kind === "think") {
    list(`${f}.show.tasks`, s.tasks, 2, 3, (g, y) => {
      t(`${g}.label`, y.label, { max: 4, es: false }); t(`${g}.q`, y.q, { max: 35 });
      for (const k of ["quick", "end", "right"]) t(`${g}.${k}`, y[k], { max: 8, es: false });
      list(`${g}.notes`, y.notes, 3, 6, (h, x) => t(h, x, { max: 14, es: false }));
      for (const l of ["en", "es"]) if (y.end?.[l] !== y.right?.[l]) E(`${g}: with room for every note it must end up right (${l})`);
    });
    if (!nums(s.room, 4) || s.room[0] !== 0 || !rising(s.room) || !(s.room.at(-1) >= Math.max(...(s.tasks ?? []).map((y) => y.notes?.length ?? 0)))) E(`${f}.show.room: want rising lines from 0, with room for every note at the end`);
    if (!(s.each > 0)) E(`${f}.show.each: want the tokens of a line`);
  } else if (s?.kind === "photo") {
    list(`${f}.show.prints`, s.prints, 2, 4, (g, y) => {
      if (![1, 2, 4].includes(y.scale)) E(`${g}.scale: want 1, 2 or 4`);
      for (const l of ["en", "es"]) if (!/^[A-Z0-9 ]+$/.test(y.text?.[l] ?? "") || y.text[l].length * 4 * y.scale > 65) E(`${g}.text: want capitals and digits that fit in 64 dots (${l})`);
    });
    if (s.prints?.at(-1)?.scale !== 1) E(`${f}.show.prints: the last line is the small print (scale 1)`);
  } else if (s?.kind === "gap") {
    t(`${f}.show.before`, s.before, { max: 10, es: false }); t(`${f}.show.after`, s.after, { max: 18, es: false }); t(`${f}.show.why`, s.why, { max: 35 });
    list(`${f}.show.options`, s.options, 3, 3, (g, y) => t(g, y, { max: 3, es: false }));
    if (!(s.answer >= 0 && s.answer < 3)) E(`${f}.show.answer: no such option`);
  } else if (s?.kind === "folder") {
    t(`${f}.show.ask`, s.ask, { max: 15, es: false }); t(`${f}.show.before`, s.before, { max: 35 });
    list(`${f}.show.habits`, s.habits, 3, 5, (g, y) => t(`${g}.line`, y.line, { max: 12, es: false }));
    list(`${f}.show.examples`, s.examples, 4, 7, (g, y) => { t(`${g}.text`, y.text, { max: 25, es: false }); if (!Array.isArray(y.has) || !y.has.every((h) => s.habits?.[h])) E(`${g}.has: no such habit`); });
    if (!s.habits?.some((y) => y.bad) || s.habits.every((y) => y.bad)) E(`${f}.show.habits: want good and bad ones`);
  } else if (s?.kind === "strips") {
    if (!(s.size >= 4 && s.size <= 6)) E(`${f}.show.size: want 4 to 6`);
  } else if (s?.kind === "factory") {
    for (const [k, max] of [["ideas", 12], ["who", 5], ["how", 5]]) list(`${f}.show.${k}`, s[k], 3, 6, (g, y) => t(g, y, { max, es: false }));
    if (!(s.batch >= 6 && s.batch <= 20)) E(`${f}.show.batch: want 6 to 20`);
  } else if (s?.kind === "notes") {
    t(`${f}.show.q`, s.q, { max: 12, es: false });
    list(`${f}.show.pieces`, s.pieces, 3, 5, (g, y) => { t(`${g}.text`, y.text, { max: 14, es: false }); t(`${g}.title`, y.title, { max: 5, es: false }); t(`${g}.note`, y.note, { max: 14, es: false }); });
    if (!s.pieces?.[s.want]) E(`${f}.show.want: no such piece`);
  } else if (s?.kind === "hops" || s?.kind === "zones") {
    const spot = (y) => y?.x >= 0 && y.x <= 10 && y.y >= 0 && y.y <= 10, opens = s.kind === "hops" ? s.keeps : s.opens;
    if (!(s.points?.length >= 8 && s.points.length <= 30) || !s.points.every(spot) || !spot(s.star)) E(`${f}.show: want 8-30 points and a star, from 0 to 10`);
    if (!Array.isArray(opens) || opens.length < 1 || opens.length > 4 || !rising(opens)) E(`${f}.show: want 1-4 rising options`);
    if (s.kind === "hops" && (!s.points?.[s.start] || !(s.links || []).every(([a, b]) => a !== b && s.points[a] && s.points[b]))) E(`${f}.show.links: want pairs of points`);
    if (s.kind === "zones" && (!(s.centers?.length >= 3 && s.centers.length <= 8) || !s.centers.every(spot) || opens.at(-1) !== s.centers.length)) E(`${f}.show.centers: want 3-8 centres, and a last option that opens them all`);
  } else if (s?.kind === "ranks") {
    list(`${f}.show.questions`, s.questions, 3, 5, (g, y) => { t(`${g}.text`, y.text, { max: 10, es: false }); if (!(Number.isInteger(y.place) && y.place >= 0 && y.place <= 10)) E(`${g}.place: want 0 (not found) to 10`); });
    if (!(s.reads >= 2 && s.reads <= 8)) E(`${f}.show.reads: want 2 to 8`);
  } else if (s?.kind === "web") {
    t(`${f}.show.q`, s.q, { max: 15, es: false }); t(`${f}.show.answer`, s.answer, { max: 25 });
    list(`${f}.show.names`, s.names, 5, 9, (g, y) => { t(`${g}.label`, y.label, { max: 3, es: false }); if (!(y.x >= 1 && y.x <= 9 && y.y >= 1 && y.y <= 9)) E(`${g}: want x and y from 1 to 9`); });
    list(`${f}.show.docs`, s.docs, 4, 7, (g, y) => { t(`${g}.text`, y.text, { max: 14, es: false }); if (!y.links?.length || !y.links.every(([a, b]) => a !== b && s.names?.[a] && s.names[b])) E(`${g}.links: want pairs of names`); });
    if (!s.names?.[s.from] || !s.names[s.to] || s.from === s.to) E(`${f}.show: want two names to join`);
  } else if (s?.kind === "match") {
    list(`${f}.show.words`, s.words, 2, 5, (g, y) => t(g, y, { max: 2, es: false }));
    list(`${f}.show.texts`, s.texts, 2, 3, (g, y) => {
      t(`${g}.label`, y.label, { max: 7, es: false }); list(`${g}.words`, y.words, 3, 8, (h, x) => t(h, x, { max: 2, es: false }));
      if (y.close?.length !== s.words?.length || !y.close.every((r) => r.length === y.words?.length && r.every((x) => x >= 0 && x <= 100))) E(`${g}.close: want one row per word of the question, one 0-100 per word of the text`);
      if (!(y.one > 0 && y.one <= 100)) E(`${g}.one: want 0 to 100`);
    });
  } else if (s?.kind === "replica") {
    list(`${f}.show.pages`, s.pages, 3, 5, (g, y) => { t(`${g}.name`, y.name, { max: 5, es: false }); t(`${g}.was`, y.was, { max: 8, es: false }); if (y.now) t(`${g}.now`, y.now, { max: 8, es: false }); if (!(y.pieces > 0 && y.touched >= 0 && y.touched <= y.pieces)) E(`${g}: want its pieces, and how many changed`); });
    if (!s.pages?.some((y) => !y.now) || !s.pages.some((y) => y.touched)) E(`${f}.show.pages: want one that changed and one that was deleted`);
  } else if (s?.kind === "table") {
    list(`${f}.show.papers`, s.papers, 4, 8, (g, y) => { t(`${g}.label`, y.label, { max: 6, es: false }); if (!(y.size > 0)) E(`${g}.size: want how much room it takes`); });
    list(`${f}.show.jobs`, s.jobs, 2, 4, (g, y) => { t(`${g}.text`, y.text, { max: 14, es: false }); if (!y.needs?.length || !y.needs.every((k) => s.papers?.[k])) E(`${g}.needs: want papers`); else if (y.needs.reduce((a, k) => a + s.papers[k].size, 0) > s.room) E(`${g}: what it needs doesn't fit`); });
    if (s.papers?.reduce((a, y) => a + y.size, 0) <= s.room) E(`${f}.show.room: everything fits, so there's nothing to choose`);
  } else if (s?.kind === "crew") {
    list(`${f}.show.tasks`, s.tasks, 4, 9, (g, y) => t(g, y, { max: 6, es: false }));
    list(`${f}.show.jobs`, s.jobs, 2, 4, (g, y) => { t(`${g}.label`, y.label, { max: 8, es: false }); if (!y.needs?.length || !y.needs.every((k) => s.tasks?.[k])) E(`${g}.needs: want tasks`); });
    if (!s.fixed?.length || !s.fixed.every((k) => s.tasks?.[k])) E(`${f}.show.fixed: want the tasks that code always gives out`);
  } else if (s?.kind === "rounds") {
    t(`${f}.show.task`, s.task, { max: 20, es: false });
    list(`${f}.show.rules`, s.rules, 2, 4, (g, y) => { t(`${g}.label`, y.label, { max: 7, es: false }); if ([y.max, y.has, y.not].filter((x) => x !== undefined).length !== 1) E(`${g}: want one of max, has or not`); for (const k of ["has", "not"]) if (y[k]) t(`${g}.${k}`, y[k], { max: 3, es: false }); });
    list(`${f}.show.ways`, s.ways, 2, 3, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); list(`${g}.drafts`, y.drafts, 2, 4, (h, x) => { t(`${h}.text`, x.text, { max: 25, es: false }); t(`${h}.note`, x.note, { max: 20, es: false }); }); });
  } else if (s?.kind === "replan") {
    list(`${f}.show.steps`, s.steps, 4, 7, (g, y) => t(g, y, { max: 7, es: false })); list(`${f}.show.rest`, s.rest, 1, 5, (g, y) => t(g, y, { max: 7, es: false }));
    t(`${f}.show.news`, s.news, { max: 18, es: false }); if (!(s.breaks >= 1 && s.breaks < s.steps?.length - 1)) E(`${f}.show.breaks: want a step in the middle`);
  } else if (s?.kind === "notebook") {
    list(`${f}.show.says`, s.says, 4, 7, (g, y) => { t(`${g}.when`, y.when, { max: 3, es: false }); t(`${g}.text`, y.text, { max: 14, es: false }); if (!y.about !== !y.note) E(`${g}: a fact wants both about and note`); if (y.note) t(`${g}.note`, y.note, { max: 7, es: false }); });
    t(`${f}.show.ask`, s.ask, { max: 14, es: false });
    if (!(s.says?.filter((y) => y.about === s.about).length >= 2)) E(`${f}.show.about: want two facts that disagree about it`);
  } else if (s?.kind === "bridge") {
    // nothing to write: the two halves are drawn from src/lib/lesson-sims.ts
  } else if (s?.kind === "crash") {
    list(`${f}.show.steps`, s.steps, 4, 7, (g, y) => t(`${g}.label`, y.label, { max: 6, es: false }));
    if (s.steps?.filter((y) => y.pays).length !== 1) E(`${f}.show.steps: want exactly one that pays`);
  } else if (s?.kind === "screen") {
    t(`${f}.show.goal`, s.goal, { max: 16, es: false }); t(`${f}.show.done`, s.done, { max: 30 });
    list(`${f}.show.shots`, s.shots, 2, 5, (g, y) => {
      list(`${g}.items`, y.items, 2, 8, (h, x) => { t(`${h}.label`, x.label, { max: 6, es: false }); if (!(x.x >= 0 && x.y >= 0 && x.w >= 1 && x.x + x.w <= 5 && x.y + (x.h ?? 1) <= 6)) E(`${h}: outside the 5 x 6 screen`); });
      if (!y.items?.[y.want]) E(`${g}.want: no such thing on the screen`);
    });
  } else if (s?.kind === "load") {
    if (!(s.card > s.aside && s.aside > 0 && s.want > 0)) E(`${f}.show: want card > aside > 0, and how many people you want`);
    if (!(s.cards?.length >= 2 && s.cards.length <= 4) || !rising(s.cards)) E(`${f}.show.cards: want 2-4 rising counts`);
    list(`${f}.show.models`, s.models, 2, 4, (g, y) => { t(`${g}.label`, y.label, { max: 6, es: false }); if (!(y.size > 0)) E(`${g}.size: want GB`); });
    list(`${f}.show.each`, s.each, 1, 3, (g, y) => { t(`${g}.label`, y.label, { max: 6, es: false }); if (!(y.size > 0)) E(`${g}.size: want GB`); });
  } else if (s?.kind === "ride") {
    if (!(s.seats >= 2 && s.seats <= 4)) E(`${f}.show.seats: want 2-4`);
    list(`${f}.show.jobs`, s.jobs, 4, 9, (g, y) => { t(`${g}.label`, y.label, { max: 1, es: false }); if (!(Number.isInteger(y.steps) && y.steps >= 2 && y.steps <= 12)) E(`${g}.steps: want 2-12`); });
  } else if (s?.kind === "seating") {
    if (!(s.room % 8 === 0 && s.room <= 40 && s.big > s.small && s.small > 1 && s.groups?.length >= 4 && s.groups.length <= 9 && s.groups.every((x) => x > 0 && x <= s.big))) E(`${f}.show: want a room in rows of 8 (up to 40), big > small > 1, and 4-9 groups that fit at the big table`);
  } else if (s?.kind === "ledger") {
    if (!(s.rows?.length >= 4 && s.rows.length <= 6 && s.rows.length % s.piece === 0 && s.rows.every((r) => r.length === s.rows.length && r.every((x) => Number.isInteger(x) && x >= 0 && x < 10)))) E(`${f}.show.rows: want a square of 4-6 one-digit numbers that the piece divides`);
  } else if (s?.kind === "picture") {
    if (!(s.bits?.length >= 3 && s.bits.length <= 5 && s.bits[0] === 8 && s.bits.every((x, k) => x >= 1 && (!k || x < s.bits[k - 1])))) E(`${f}.show.bits: want 3-5, from 8 down`);
  } else if (s?.kind === "rulers") {
    if (!(s.values?.length === 2 * s.group && s.group >= 3 && s.group <= 4 && s.bits?.every((x) => x >= 2 && x <= 8))) E(`${f}.show: want two groups of 3-4 numbers, and bits from 2 to 8`);
  } else if (s?.kind === "guess") {
    list(`${f}.show.words`, s.words, 8, 16, (g, y) => t(g, y, { max: 2, es: false }));
    list(`${f}.show.wrong`, s.wrong, 1, 4, (g, y) => { t(`${g}.says`, y.says, { max: 2, es: false }); if (!(y.at > 0 && y.at < s.words?.length)) E(`${g}.at: no such word`); });
    if (!(s.sizes?.length >= 3 && s.sizes.length <= 4 && s.sizes[0] === 0) || !rising(s.sizes)) E(`${f}.show.sizes: want 3-4 rising from 0`);
  } else if (s?.kind === "rush") {
    const m = s.morning ?? {};
    if (!(m.before <= m.each * m.kitchens && m.after > m.each * m.kitchens && m.at > 0 && m.at < m.minutes && m.minutes <= 40)) E(`${f}.show.morning: want kitchens that manage before the jump and don't after it, in up to 40 minutes`);
    if (s.warms?.length !== 2 || s.watch?.length !== 3) E(`${f}.show: want two warm-up times and the three things to watch`);
  } else if (s?.kind === "resend") {
    if (!(s.items?.length >= 6 && s.items.length <= 10 && s.items.every((x) => ["ok", "error", "none"].includes(x)) && s.items.includes("ok") && s.items.includes("error") && s.items.includes("none"))) E(`${f}.show.items: want 6-10 of ok, error and none, with all three`);
  } else if (s?.kind === "triage") {
    list(`${f}.show.cases`, s.cases, 6, 10, (g, y) => t(`${g}.text`, y.text, { max: 12, es: false }));
    if (!s.cases?.some((y) => y.hard && y.sure) || !s.cases.some((y) => y.hard && !y.sure) || !s.cases.some((y) => !y.hard)) E(`${f}.show.cases: want easy ones, and hard ones with and without doubts`);
    if (!(s.small > 0 && s.small < 50) || !(s.doors?.length >= 3)) E(`${f}.show: want what the small one costs (out of 100), and 3-4 ways`);
  } else if (s?.kind === "binder") {
    t(`${f}.show.saved`, s.saved, { max: 14, es: false }); t(`${f}.show.answer`, s.answer, { max: 20, es: false });
    list(`${f}.show.asks`, s.asks, 5, 8, (g, y) => t(`${g}.text`, y.text, { max: 14, es: false }));
    if (!s.asks?.every((y, k) => !k || y.close < s.asks[k - 1].close)) E(`${f}.show.asks: want them from the most alike to the least`);
    if (!(s.cuts?.length >= 3 && s.cuts.length <= 4) || !rising(s.cuts)) E(`${f}.show.cuts: want 3-4 rising`);
  } else if (s?.kind === "quota") {
    list(`${f}.show.teams`, s.teams, 2, 4, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); if (!(y.calls > 0 && y.size > 0)) E(`${g}: want its calls and their size`); });
    if (!(s.room > 0 && s.calls >= s.teams?.[0]?.calls && s.tokens < s.teams[0].calls * s.teams[0].size)) E(`${f}.show: want a limit on calls that the first team doesn't reach, and one on tokens that it does`);
  } else if (s?.kind === "inspect") {
    t(`${f}.show.rule`, s.rule, { max: 25 }); if (s.people?.length !== 2) E(`${f}.show.people: want two names`);
    list(`${f}.show.first`, s.first, 5, 7, (g, y) => t(`${g}.text`, y.text, { max: 12, es: false }));
    list(`${f}.show.then`, s.then, 5, 7, (g, y) => t(`${g}.text`, y.text, { max: 12, es: false }));
    if (!(s.first?.filter((y) => y.a !== y.b).length * 2 >= s.first?.length)) E(`${f}.show.first: want the two to disagree about at least half`);
    if (s.then?.every((y) => y.ok) || !s.then?.some((y) => y.ok)) E(`${f}.show.then: want some ready and some not`);
  } else if (s?.kind === "highlight") {
    list(`${f}.show.notes`, s.notes, 3, 5, (g, y) => t(g, y, { max: 16, es: false }));
    list(`${f}.show.claims`, s.claims, 4, 7, (g, y) => { t(`${g}.text`, y.text, { max: 14, es: false }); if (y.twist) t(`${g}.twist`, y.twist, { max: 20 }); if (!(y.line >= -1 && y.line < s.notes?.length)) E(`${g}.line: no such line`); });
    if (!s.claims?.some((y) => y.line < 0 && y.twist) || !s.claims.some((y) => y.line >= 0 && y.twist)) E(`${f}.show.claims: want one true thing that no line says, and one false thing that a line does say`);
  } else if (s?.kind === "streak") {
    if (!(s.tries?.length === 10 && s.tries.every((y) => /^[.x]{8}$/.test(y)))) E(`${f}.show.tries: want 10 tasks with 8 tries each ("." or "x")`);
    if (!(s.looks?.length >= 3 && s.looks.length <= 4 && s.looks[0] === 1 && s.looks.at(-1) === 8) || !rising(s.looks)) E(`${f}.show.looks: want 3-4 rising from 1 to 8`);
  } else if (s?.kind === "peek") {
    if (!(s.days >= 7 && s.days <= 14 && s.margin > 0 && s.cafes === 100 && Number.isInteger(s.seed) && Number.isInteger(s.from))) E(`${f}.show: want 7-14 days, a margin, 100 cafés and two whole seeds`);
  } else if (s?.kind === "league") {
    list(`${f}.show.tests`, s.tests, 3, 4, (g, y) => { t(`${g}.label`, y.label, { max: 8, es: false }); t(`${g}.note`, y.note, { max: 30 }); });
    if (!(s.people?.length >= 3 && s.people.length <= 5 && s.people.every((y) => y.name && y.scores?.length === s.tests?.length && y.scores.every((n) => n >= 0 && n <= 100)))) E(`${f}.show.people: want 3-5, with one score per test`);
    else if (s.tests.some((_, k) => new Set(s.people.map((y) => y.scores[k])).size !== s.people.length)) E(`${f}.show.people: two of them draw`);
  } else if (s?.kind === "gate") {
    list(`${f}.show.groups`, s.groups, 2, 3, (g, y) => t(g, y, { max: 2, es: false }));
    list(`${f}.show.changes`, s.changes, 4, 6, (g, y) => { t(`${g}.label`, y.label, { max: 8, es: false }); if (y.after?.length !== s.groups?.length) E(`${g}.after: want one score per group`); });
    if (s.before?.length !== s.groups?.length || !(s.slacks?.length === 3) || !rising(s.slacks)) E(`${f}.show: want a score per group before, and three rising margins`);
  } else if (s?.kind === "pages") {
    list(`${f}.show.sheets`, s.sheets, 3, 4, (g, y) => t(g, y, { max: 20, es: false })); for (const k of ["trouble", "lost", "back"]) t(`${f}.show.${k}`, s[k], { max: 30 });
  } else if (s?.kind === "tally") {
    list(`${f}.show.cases`, s.cases, 2, 4, (g, y) => { t(`${g}.label`, y.label, { max: 6, es: false }); t(`${g}.note`, y.note, { max: 30 }); if (!(y.answers?.length >= 5 && y.answers.length <= 9)) E(`${g}.answers: want 5-9`); });
  } else if (s?.kind === "tune") {
    list(`${f}.show.rows`, s.rows, 3, 5, (g, y) => t(g, y, { max: 3, es: false })); list(`${f}.show.cols`, s.cols, 3, 3, (g, y) => t(g, y, { max: 3, es: false }));
    for (const k of ["mine", "others"]) if (!(s[k]?.length === s.rows?.length && s[k].every((r) => r.length === s.cols?.length) && new Set(s[k].flat()).size === s[k].flat().length)) E(`${f}.show.${k}: want a different score for each combination`);
    if (!(s.tries >= 3 && s.tries <= 6)) E(`${f}.show.tries: want 3-6`);
  } else if (s?.kind === "sift") {
    if (!(s.n === 200 && s.bad?.length === 3 && s.bad[0] === 0 && s.bad[2] <= 100 && s.catches > 50 && s.clears > 50) || !rising(s.bad)) E(`${f}.show: want 200 people, three rising counts from 0, and how often it's right`);
  } else if (s?.kind === "treehouse") {
    s.asks?.forEach((x, k) => t(`${f}.show.asks[${k}]`, x, { max: 9, es: false })); s.stories?.forEach((x, k) => { t(`${f}.show.stories[${k}].what`, x.what, { max: 7, es: false }); t(`${f}.show.stories[${k}].say`, x.say, { max: 30 }); x.answers?.forEach((a, j) => a && t(`${f}.show.stories[${k}].answers[${j}]`, a, { max: 14, es: false })); }); const known = s.stories?.map((x) => x.answers.filter(Boolean).length) ?? []; if (known.length !== 3 || s.asks?.length !== 5 || s.stories.some((x) => x.answers.length !== 5) || known.filter((n) => n === 5).length !== 1 || known.some((n) => n !== 5 && n > 2) || known[0] === 5) E(`${f}.show: want three stories and five questions; only one, not the first, answers them all`);
  } else if (s?.kind === "chilly") {
    s.causes?.forEach((c, k) => t(`${f}.show.causes[${k}].what`, c.what, { max: 8, es: false })); s.asks?.forEach((x, k) => { t(`${f}.show.asks[${k}].q`, x.q, { max: 8, es: false }); t(`${f}.show.asks[${k}].a`, x.a, { max: 16, es: false }); }); const left = s.causes?.filter((c) => c.fits.every(Boolean)) ?? []; if (s.causes?.length !== 6 || s.asks?.length !== 3 || left.length !== 1 || s.causes.some((c) => c.fits.length !== 3) || s.asks.some((_, q) => s.causes.filter((c) => c.fits[q]).length > 4) || !(left[0].cost * 10 <= Math.max(...s.causes.map((c) => c.cost)))) E(`${f}.show: want six causes and three questions; each rules out some, together they leave one, and it's cheap`);
  } else if (s?.kind === "camping") {
    s.notes?.forEach((n, k) => { t(`${f}.show.notes[${k}].text`, n.text, { max: 12, es: false }); t(`${f}.show.notes[${k}].then`, n.then, { max: 14, es: false }); }); if (!(s.notes?.length >= 5 && s.notes.length <= 7) || s.notes.filter((n) => n.harm > 0).length !== s.most || s.most !== 2) E(`${f}.show: want 5-7 remarks, and exactly the two you may say matter`);
  } else if (s?.kind === "calculator") {
    const n = (per) => Math.min(s.sums, Math.floor(s.minutes / per)); if (!(s.slips > 1) || !(n(s.hand) < s.sums) || n(s.check) !== s.sums || !(n(s.trust) - Math.floor(n(s.trust) / s.slips) < s.sums) || !(n(s.trust) - Math.floor(n(s.trust) / s.slips) > n(s.hand))) E(`${f}.show: want by hand not to finish, trusting it to lose marks, and checking to get them all`);
  } else if (s?.kind === "fair") {
    s.jobs?.forEach((j, k) => { t(`${f}.show.jobs[${k}].what`, j.what, { max: 9, es: false }); if (j.need) t(`${f}.show.jobs[${k}].need`, j.need, { max: 25 }); }); const best = s.jobs?.filter((j) => j.need) ?? [], sum = (v, x) => v.reduce((a, j) => a + j[x], 0); if (s.jobs?.length !== 6 || sum(best, "points") !== 100 || !(sum(best, "minutes") <= s.time) || s.jobs.some((j) => !j.need && sum(best, "minutes") + j.minutes <= s.time) || !(sum(s.jobs, "points") - s.fine < 100) || !(s.first?.length >= 1) || sum(s.first.map((k) => s.jobs[k]), "minutes") > s.time) E(`${f}.show: want six jobs; the ones that are needed add up to 100 and fit, and nothing else fits with them`);
  } else if (s?.kind === "catsitter") {
    s.pieces?.forEach((p, k) => { t(`${f}.show.pieces[${k}].what`, p.what, { max: 12, es: false }); t(`${f}.show.pieces[${k}].ask`, p.ask, { max: 8, es: false }); }); if (!(s.pieces?.length >= 3 && s.pieces.length <= 5) || !(s.gap > 0)) E(`${f}.show: want 3-5 things a message needs, each with the question it saves`);
  } else if (s?.kind === "trial") {
    if (!(s.weeks?.length >= 3 && s.weeks.length <= 5) || !(s.weeks[0] >= s.bar && s.weeks.at(-1) < s.bar) || !(s.price > 0)) E(`${f}.show: want 3-5 weeks: the first passes the number, and the last doesn't`);
  } else if (s?.kind === "showing") {
    s.pieces?.forEach((p, k) => t(`${f}.show.pieces[${k}].what`, p.what, { max: 8, es: false })); const own = s.pieces?.find((p) => p.theirs), rest = s.pieces?.filter((p) => !p.theirs) ?? []; if (s.pieces?.length !== 4 || rest.length !== 3 || !(own.mins < s.stays) || !(own.mins + Math.max(...rest.map((p) => p.mins)) > s.stays)) E(`${f}.show: want four things to show, just one of them theirs; it fits if it goes first, and not after the longest`);
  } else if (s?.kind === "books") {
    if (!(s.every?.length === 3 && s.every[0] === 7 && s.every[2] === 0)) E(`${f}.show.every: want once a week, something in between, and at once (0)`);
  } else if (s?.kind === "kitchen") {
    if (!(s.homes?.length === 3 && s.homes[0] === 1 && s.hours > 0 && s.slow > 1 && s.homes[1] >= s.slow) || !rising(s.homes)) E(`${f}.show: want three rising numbers of homes from 1, and some that are slow to read from the second on`);
  } else if (s?.kind === "funnel") {
    s.steps?.forEach((x, k) => t(`${f}.show.steps[${k}].what`, x.what, { max: 6, es: false })); s.fixes?.forEach((x, k) => t(`${f}.show.fixes[${k}].what`, x.what, { max: 9, es: false }));
    const end = (fix) => s.steps.reduce((a, x, k) => (a * (fix?.step === k ? fix.to : x.pass)) / 100, s.people) * s.worth - s.cost; if (s.steps?.length !== 3 || s.fixes?.length !== 3 || !(end() < 0) || s.fixes.filter((x) => end(x) > 0).length !== 1 || !(end(s.fixes[2]) > 0) || s.fixes.some((x) => !(x.to > s.steps[x.step]?.pass))) E(`${f}.show: want three steps and three changes, and only the last change to pay for itself`);
  } else if (s?.kind === "bikes") {
    if (!(s.talk?.length === 2 && s.talk[0] > s.talk[1] && s.talk[0] + 2 * s.each > s.hour) || !((s.hour - s.talk[1]) / s.each < s.kids) || !(2 ** Math.floor((s.hour - s.talk[1]) / s.each) > s.kids)) E(`${f}.show: want two lengths of talk: after the long one there's time for one child, and after the short one for all only if they help each other`);
  } else if (s?.kind === "parade") {
    s.pieces?.forEach((p, k) => t(`${f}.show.pieces[${k}].what`, p.what, { max: 4, es: false })); const sum = s.pieces?.reduce((a, p) => a + p.weeks, 0), before = s.pieces?.slice(0, s.fresh).reduce((a, p) => a + p.weeks, 0); if (s.pieces?.length !== 4 || s.fresh !== 3 || !(sum <= s.limit) || !(sum + before > s.limit)) E(`${f}.show: want four pieces, the new one last; in time if it goes first, late if it doesn't`);
  } else if (s?.kind === "airport") {
    const ok = (m) => s.days.filter((d) => d <= m).length; if (s.days?.length !== 10 || s.leave?.length !== 3 || !(ok(s.leave[0]) < s.need) || !(ok(s.leave[1]) >= s.need && ok(s.leave[1]) < 10) || ok(s.leave[2]) !== 10) E(`${f}.show: want ten days and three times to leave: too late, nearly always in time, and always`);
  } else if (s?.kind === "faults") {
    s.list?.forEach((x, k) => t(`${f}.show.list[${k}].what`, x.what, { max: 5, es: false })); if (s.list?.length !== 3 || new Set(s.list.map((x) => x.cost / x.days)).size !== 3 || s.list.reduce((m, x) => (x.cost > m.cost ? x : m)) === s.list.reduce((m, x) => (x.cost / x.days > m.cost / m.days ? x : m))) E(`${f}.show.list: want three; the one that costs most a day isn't the one to start with`);
  } else if (s?.kind === "toys") {
    if (!(s.floor > 0 && s.speed > 0 && s.coin > 0) || !(s.speed * s.hour > s.floor * 3) || !(s.floor / s.speed < s.hour / 2)) E(`${f}.show: want a room that's soon tidied, and many more toys paid for than there are`);
  } else if (s?.kind === "resume") {
    s.notes?.forEach((n, k) => t(`${f}.show.notes[${k}].text`, n.text, { max: 12, es: false })); const keys = s.notes?.filter((n) => n.key) ?? [], sum = (v) => v.reduce((a, n) => a + n.minutes, 0); if (!(s.notes?.length >= 5 && s.notes.length <= 7) || keys.length !== 2 || !(sum(s.notes) > s.time) || !(sum(keys) < s.time) || !(sum(s.notes.slice(0, s.notes.indexOf(keys[0]) + 1)) > s.time)) E(`${f}.show: want 5-7 remarks, two that matter; read in order, there's no time to reach them`);
  } else if (s?.kind === "jury") {
    s.judges?.forEach((x, k) => t(`${f}.show.judges[${k}]`, x, { max: 4, es: false })); const mean = (m, first) => m.reduce((a, x, k) => a + (first === null || k === first ? x : x + (m[first] - x) * s.pull), 0) / m.length; if (s.singers?.length !== 2 || s.judges?.length !== 4 || s.singers.some((x) => x.marks?.length !== 4) || !(mean(s.singers[0].marks, 0) > mean(s.singers[1].marks, 0)) || !(mean(s.singers[1].marks, null) > mean(s.singers[0].marks, null))) E(`${f}.show: want two singers and four judges; the first wins only when the first judge speaks before the others`);
  } else if (s?.kind === "chef") {
    const run = (days, teach) => { let n = 0; for (let d = 0; d < days; d++) n += (d < teach ? 0 : s.mine) + Math.min(d, teach) * s.more; return n; }; if (s.days?.length !== 2 || !(run(s.days[0], 0) > run(s.days[0], s.cooks)) || !(run(s.days[1], s.cooks) > run(s.days[1], 0))) E(`${f}.show: want two lengths; cooking wins the short one and teaching the long one`);
  } else if (s?.kind === "motto") {
    t(`${f}.show.wish`, s.wish, { max: 8, es: false }); t(`${f}.show.rule`, s.rule, { max: 18, es: false }); s.cases?.forEach((c, k) => { t(`${f}.show.cases[${k}].q`, c.q, { max: 9, es: false }); if (c.answer) t(`${f}.show.cases[${k}].answer`, c.answer, { max: 8, es: false }); }); if (s.cases?.length !== 6 || s.cases.filter((c) => !c.answer).length !== 1) E(`${f}.show.cases: want six, and just one that the rule doesn't settle`);
  } else if (s?.kind === "blueprint") {
    s.people?.forEach((p, k) => { t(`${f}.show.people[${k}].who`, p.who, { max: 5, es: false }); t(`${f}.show.people[${k}].sees`, p.sees, { max: 16, es: false }); }); if (!(s.people?.length >= 4 && s.people.length <= 5) || s.people.filter((p) => !p.costs).length !== 1) E(`${f}.show.people: want 4-5, and just one who only says nice things (costs 0)`);
  } else if (s?.kind === "oddities") {
    s.things?.forEach((x, k) => { t(`${f}.show.things[${k}].thing`, x.thing, { max: 8, es: false }); t(`${f}.show.things[${k}].note`, x.note, { max: 18, es: false }); t(`${f}.show.things[${k}].happens`, x.happens, { max: 10, es: false }); }); if (s.things?.length !== 4 || s.things.filter((x) => x.needed).length !== 2) E(`${f}.show.things: want four, two of them still needed`);
  } else if (s?.kind === "tattoo") {
    s.list?.forEach((x, k) => { t(`${f}.show.list[${k}].what`, x.what, { max: 7, es: false }); t(`${f}.show.list[${k}].back`, x.back, { max: 12, es: false }); }); if (s.list?.length !== 5 || !s.list.some((x) => x.wrong && x.undo > s.line) || !s.list.some((x) => x.wrong && x.undo <= s.line)) E(`${f}.show.list: want five decisions; the first idea fails in one that's easy to undo and in one that isn't`);
  } else if (s?.kind === "moped") {
    const n = s.months?.at(-1); if (s.months?.length !== 2 || !(s.buy < s.rent * n) || !(s.buy + s.keep * n > s.rent * n)) E(`${f}.show: want buying to look cheaper in the long run, and not to be so once everything's counted`);
  } else if (s?.kind === "neighbours") {
    s.people?.forEach((p, k) => { t(`${f}.show.people[${k}].who`, p.who, { max: 3, es: false }); if (p.fear) { t(`${f}.show.people[${k}].fear`, p.fear, { max: 14, es: false }); t(`${f}.show.people[${k}].fix`, p.fix, { max: 14, es: false }); } }); if (s.people?.length !== 5 || s.people.filter((p) => !p.fear).length !== 1 || !(s.need >= 3 && s.need < 5)) E(`${f}.show: want five neighbours, just one with no worries, and 3-4 votes needed`);
  } else if (s?.kind === "mechanic") {
    s.lines?.forEach((x, k) => t(`${f}.show.lines[${k}].text`, x.text, { max: 18, es: false })); const secs = s.lines?.map((x) => x.secs) ?? [], tells = s.lines?.filter((x) => x.tells) ?? [], sum = (v) => v.reduce((a, b) => a + b, 0); if (s.lines?.length !== 5 || tells.length !== 2 || !s.lines[4].tells || !s.lines[3].tells || s.patience?.length !== 2 || !(secs[3] + secs[4] <= s.patience[0]) || !(sum(secs.slice(0, 4)) > s.patience[0]) || !(sum(secs) <= s.patience[1])) E(`${f}.show: want five sentences, the two useful ones at the end, and two lengths: only those two fit in the short one`);
  } else if (s?.kind === "mess") {
    s.places?.forEach((p, k) => t(`${f}.show.places[${k}].what`, p.what, { max: 5, es: false })); if (s.places?.length !== 5 || s.places.some((p) => !(p.ugly >= 1 && p.ugly <= 5) || !(p.hours <= s.hours))) E(`${f}.show.places: want five, 1-5 ugly, that fit in the hours one by one`);
  } else if (s?.kind === "robot") {
    s.jobs?.forEach((j, k) => { t(`${f}.show.jobs[${k}].what`, j.what, { max: 4, es: false }); t(`${f}.show.jobs[${k}].then`, j.then, { max: 16, es: false }); }); const top = (g) => s.jobs.reduce((m, j) => (g(j) > g(m) ? j : m)); if (s.jobs?.length !== 4 || s.jobs.some((j) => j.marks?.length !== 3) || new Set([(j) => j.wow, (j) => j.marks.reduce((a, b) => a + b, 0), (j) => j.marks.reduce((a, b) => a * b, 1)].map(top)).size !== 3) E(`${f}.show.jobs: want four jobs, and a different first one for each way of choosing`);
  } else if (s?.kind === "gps") {
    if (!(s.me?.[0] > s.me?.[1]) || !(s.friend?.[0] - s.friend?.[1] > s.me[0] - s.me[1])) E(`${f}.show: want you to go faster than before, and your neighbour to have gained even more`);
  } else if (s?.kind === "lemonade") {
    s.months?.forEach((m, k) => t(`${f}.show.months[${k}].name`, m.name, { max: 2, es: false })); const worst = (g) => s.months.reduce((m, x) => (g(x) >= g(m) ? x : m)); if (s.months?.length !== 4 || worst((m) => m.spent) === worst((m) => m.spent / m.cups)) E(`${f}.show.months: want four, and a different worst one by total and by glass`);
  } else if (s?.kind === "leak") {
    if (!(s.tap < s.find) || !(s.rate > 0) || !(s.muddle > 0)) E(`${f}.show: turning off the tap has to be quicker than finding the hole`);
  } else if (s?.kind === "stuck") {
    s.people?.forEach((p, k) => { t(`${f}.show.people[${k}].who`, p.who, { max: 2, es: false }); t(`${f}.show.people[${k}].says`, p.says, { max: 28, es: false }); for (const x of ["tell", "ask", "open"]) t(`${f}.show.people[${k}].then.${x}`, p.then?.[x], { max: 20, es: false }); }); if (s.people?.length !== 3 || new Set(s.people.map((p) => p.needs)).size !== 3) E(`${f}.show.people: want three, each with a different need`);
  } else if (s?.kind === "tale") {
    s.pieces?.forEach((p, k) => t(`${f}.show.pieces[${k}].text`, p.text, { max: 14, es: false })); const sum = (v) => v.reduce((a, p) => a + p.secs, 0); if (s.pieces?.length !== 7 || new Set(s.pieces.flatMap((p) => p.tells ?? [])).size !== 5 || !(sum(s.pieces) > s.limit) || !(sum(s.pieces.filter((p) => p.tells)) <= s.limit)) E(`${f}.show: want seven pieces that don't all fit, five of them needed`);
  } else if (s?.kind === "reception") {
    if (s.teams?.length !== 6) E(`${f}.show.teams: want six teams`); s.teams?.forEach((x, k) => t(`${f}.show.teams[${k}]`, x, { max: 2, es: false }));
  } else if (s?.kind === "vacuums") {
    const sum = (v) => v.reduce((a, b) => a + b, 0); if (s.a?.length !== 5 || s.b?.length !== 5 || [...s.a, ...s.b].some((x) => !(x > 0 && x <= s.crumbs)) || !(s.a[0] > s.b[0]) || !(sum(s.a) < sum(s.b))) E(`${f}.show: want five goes each; the first robot wins the first go and loses overall`);
  } else if (s?.kind === "barbers") {
    s.clients?.forEach((c, k) => t(`${f}.show.clients[${k}].who`, c.who, { max: 3, es: false })); if (s.clients?.length !== 8 || s.names?.length !== 3 || !(s.known < s.fresh)) E(`${f}.show: want eight clients and three hairdressers, who are quicker with a cut they know`);
  } else if (s?.kind === "boots") {
    const ok = (b, live) => b.size === s.size && b.sold !== "before" && !(live && b.sold === "today"); if (!(s.boxes?.length >= 12 && s.boxes.length <= 16) || s.boxes.filter((b) => ok(b, true)).length < s.bring || s.boxes.slice(0, s.bring).filter((b) => ok(b, true)).length > 1 || !s.boxes.slice(0, s.bring).some((b) => ok(b, false) && b.sold === "today")) E(`${f}.show: want 12-16 boxes, enough in your size, and among the first ones at most one good and one sold today`);
  } else if (s?.kind === "bookshop") {
    if (s.customers?.length !== 3 || s.customers[0] !== 1 || !(s.books * s.read <= s.day * 3)) E(`${f}.show: want one, some or many customers`);
  } else if (s?.kind === "mixer") {
    s.posts?.forEach((p, k) => t(`${f}.show.posts[${k}].text`, p.text, { max: 6, es: false })); const top = (g) => s.posts.reduce((m, p) => (g(p) > g(m) ? p : m)); if (s.posts?.length !== 4 || new Set([(p) => p.like, (p) => p.comment, (p) => p.like * s.weights.like + p.comment * s.weights.comment + p.hide * s.weights.hide].map(top)).size !== 3) E(`${f}.show: want four posts, and a different one first for each way of counting`);
  } else if (s?.kind === "poster") {
    s.offers?.forEach((o, k) => { t(`${f}.show.offers[${k}].who`, o.who, { max: 3, es: false }); t(`${f}.show.offers[${k}].deal`, o.deal, { max: 8, es: false }); }); const top = (g) => s.offers.reduce((m, o) => (g(o) > g(m) ? o : m)); if (s.offers?.length !== 4 || new Set([(o) => o.pays, (o) => o.of, (o) => o.pays * o.of, (o) => o.pays * o.guess].map(top)).size !== 4) E(`${f}.show.offers: want four shops, and a different one first by price, by interest, by both and with a wrong guess`);
  } else if (s?.kind === "doubts") {
    s.orders?.forEach((o, k) => t(`${f}.show.orders[${k}].what`, o.what, { max: 3, es: false })); if (s.orders?.length !== 5 || s.orders.some((o) => !(o.doubt > 0 && o.doubt < 100 && o.amount > 0)) || !s.orders.some((o) => o.doubt > s.line && o.amount < 20) || !s.orders.some((o) => o.doubt <= s.line && o.amount > 500)) E(`${f}.show.orders: want five, with something cheap over the line and something expensive under it`);
  } else if (s?.kind === "sieves") {
    if (!s.notes || !(s.notes.clear > s.notes.close && s.notes.close > s.notes.hard && s.notes.hard > 0)) E(`${f}.show.notes: want most of them clear, some close and a few hard`);
  } else if (s?.kind === "learner") {
    s.roads?.forEach((x, k) => t(`${f}.show.roads[${k}]`, x, { max: 4, es: false })); const mean = s.skills?.reduce((a, x, k) => a + (x * s.share[k]) / 100, 0); if (s.roads?.length !== 4 || s.share?.reduce((a, b) => a + b, 0) !== 100 || !(mean >= s.pass) || !(Math.min(...(s.skills ?? [])) < s.floor)) E(`${f}.show: want four roads whose average passes from the start, with one below the minimum`);
  } else if (s?.kind === "keylist") {
    if (!(s.at > 60 && s.at < 1440 && s.at % 60 > 1) || s.every?.join() !== "1440,60,1" || s.people?.length !== 2) E(`${f}.show: want a change during the day, two people, and copies each night, hour and minute`);
  } else if (s?.kind === "refunds") {
    s.claims?.forEach((c, k) => { t(`${f}.show.claims[${k}].who`, c.who, { max: 5, es: false }); t(`${f}.show.claims[${k}].says`, c.says, { max: 15, es: false }); });
    const own = s.claims?.filter((c) => c.own) ?? []; if (s.claims?.length !== 4 || own.length !== 2 || !s.claims.some((c) => c.trick && !c.own) || s.limits?.length !== 3 || !(own.some((c) => c.amount <= s.limits[0]) && own.some((c) => c.amount > s.limits[1] && c.amount <= s.limits[2]))) E(`${f}.show: want four claims (two true, one small and one big; a trick) and three limits`);
  } else if (s?.kind === "buffet") {
    if (s.guests?.length !== 6 || s.guests.filter((g) => g.trips * g.plate > s.grams).length !== 1 || s.guests.reduce((a, g) => a + Math.min(g.trips * g.plate, s.grams), 0) > s.food) E(`${f}.show: want six guests, one with a pot, and food for everybody with the limit`);
  } else if (s?.kind === "whisper") {
    t(`${f}.show.text`, s.text, { max: 3, es: false }); if (["en", "es"].some((l) => s.text?.[l]?.split(" ").length !== 3) || !(s.wait > 120 && s.wait < 900) || s.think?.length !== 2) E(`${f}.show: want three words, a pause and two friends`);
  } else if (s?.kind === "totals") {
    s.lines?.forEach((l, k) => t(`${f}.show.lines[${k}].what`, l.what, { max: 2, es: false })); if (!(s.lines?.length >= 4 && s.lines.length <= 7) || s.lines.filter((l) => l.back).length !== 1 || new Set(s.lines.map((l) => l.ticket)).size === s.lines.length) E(`${f}.show.lines: want 4-7 lines, a ticket with several, and one thing given back`);
  } else if (s?.kind === "smudges") {
    if (s.papers?.length !== 5 || s.papers.filter((p) => p.wrong).length !== 3) E(`${f}.show.papers: want five invoices, three of them wrong`);
  } else if (s?.kind === "poll") {
    s.things?.forEach((x, k) => t(`${f}.show.things[${k}]`, x, { max: 3, es: false })); s.reviews?.forEach((r, k) => t(`${f}.show.reviews[${k}].text`, r.text, { max: 14, es: false })); if (s.things?.length !== 3 || s.reviews?.length !== 7 || s.reviews.filter((r) => r.trick).length !== 1) E(`${f}.show: want three things and seven opinions, one of them a prank`);
  } else if (s?.kind === "library") {
    if (s.friends?.length !== 3 || s.friends[0] !== 1 || s.friends[1] !== s.questions || !(s.friends[2] > s.questions) || !(s.questions * s.book > s.desk && s.questions * s.note < s.desk)) E(`${f}.show: want one friend, one for each question or too many; books that don't fit on the desk, and notes that do`);
  } else if (s?.kind === "phones") {
    if (s.times?.length !== 8 || s.limits?.length !== 3 || Math.max(...s.times) !== s.limits[2]) E(`${f}.show: want eight shops and three waits; with the last one, they all answer`);
  } else if (s?.kind === "silence") {
    s.says?.forEach((x, k) => t(`${f}.show.says[${k}].text`, x.text, { max: 10, es: false })); if (s.waits?.length !== 3 || !(s.says?.length >= 4) || s.waits.map((w) => s.says.filter((x) => !x.done && x.pause > w).length).join() !== "2,1,0") E(`${f}.show: want waits that interrupt twice, once and never`);
  } else if (s?.kind === "target") {
    if (s.archers?.length !== 2 || s.archers.some((a) => a.arrows?.length !== 6 || a.arrows.some((x) => !(x >= 0 && x < s.size))) || !(s.from < s.to)) E(`${f}.show: want two people with six arrows each, inside the wall`);
  } else if (s?.kind === "clerks") {
    if (s.lines !== 4 || s.people?.length !== 4 || s.workers?.join() !== "2,4,6" || s.mail?.length !== 8 || s.people.some((_, w) => s.mail.filter((m) => m.who === w).map((m) => m.n).join() !== "1,2")) E(`${f}.show: want four people with two letters each (1 before 2), four lines, and 2, 4 or 6 clerks`);
  } else if (s?.kind === "fridge") {
    if (s.temps?.length !== 12 || !s.temps.every(Number.isInteger) || s.temps[0] !== 5 || !(s.breaks > 0 && s.breaks < 12) || s.temps[s.breaks] !== s.temps[s.breaks - 1]) E(`${f}.show: want twelve whole temperatures from 5 up, and a thermometer that breaks when nothing's changing`);
  } else if (s?.kind === "flyers") {
    if (s.real?.length !== 3 || !(s.twice > 0) || s.late !== 1 || s.real.some((x) => !(x > 1))) E(`${f}.show: want three minutes, some flyers that come twice, and a late one`);
  } else if (s?.kind === "ballots") {
    s.flavours?.forEach((x, k) => t(`${f}.show.flavours[${k}]`, x, { max: 2, es: false })); if (s.votes?.length !== 3 || s.votes.some((v) => v.length !== s.flavours?.length)) E(`${f}.show.votes: want three classes, with a number for each flavour`);
  } else if (s?.kind === "lineup") {
    if (s.every !== 4 || s.you?.length !== 2 || !(s.you[0].place < s.every && s.you[1].place > s.size / 2) || !(s.from > s.to && s.from <= s.size)) E(`${f}.show: want signs every four, somebody at the front, somebody at the back, and somebody who overtakes`);
  } else if (s?.kind === "scoops") {
    if (s.stands !== 4 || !(s.limit > s.stands && s.limit < 2 * s.stands)) E(`${f}.show: want four stands, and a limit that isn't reached in the first round but is in the second`);
  } else if (s?.kind === "doorsteps") {
    const key = (x) => `${x.house}.${x.page}`; if (s.helpers !== 3 || s.houses?.[0] !== "Ana" || new Set(s.found?.map(key)).size !== s.found?.length - 2 || s.found.slice(0, 3).some((x) => x.house !== 0) || s.found.some((x) => !s.houses[x.house])) E(`${f}.show: want three helpers, a list with two repeats, and Ana's three first recipes at the top`);
  } else if (s?.kind === "keepers") {
    if (s.people?.length !== 3) E(`${f}.show.people: want three (the texts say so)`); for (const k of ["before", "now"]) t(`${f}.show.${k}`, s[k], { max: 8, es: false });
  } else if (s?.kind === "menu") {
    if (s.waiters !== 10 || s.knows !== 95 || !(s.soup > 0 && s.soup < 100) || !(s.most > 5 && s.most < 14.5)) E(`${f}.show: want ten waiters who know 95%, and a kitchen that can take a normal day but not one with a waiter missing`);
  } else if (s?.kind === "till") {
    if (!(s.price > 0)) E(`${f}.show.price: want what a cake costs`);
  } else if (s?.kind === "courier") {
    if (!(s.from >= s.n && s.n > 0 && s.to > 0)) E(`${f}.show: want somebody with enough money`);
  } else if (s?.kind === "jackets") {
    if (s.seats !== 3 || s.mins !== 10 || s.fans?.map((x) => x.who).join() !== "Maya,Leo,Sara,Tom" || s.fans.filter((x) => x.pays === null).length !== 1) E(`${f}.show: want three seats, jackets for 10 minutes, and Maya, Leo (who doesn't come back), Sara and Tom`);
  } else if (s?.kind === "supper") {
    if (Object.keys(s).length !== 1) E(`${f}.show: takes nothing`);
  } else if (s?.kind === "scissors") {
    for (const k of ["text", "more", "first"]) { t(`${f}.show.${k}`, s[k], { max: 14, es: false }); for (const l of ["en", "es"]) if (!s[k]?.[l]?.endsWith(", ")) E(`${f}.show.${k}.${l}: want it to end with a comma and a space`); } for (const l of ["en", "es"]) if (!s.text?.[l]?.includes(s.swap?.[0]?.[l]) || s.swap[0][l].length !== s.swap[1]?.[l]?.length) E(`${f}.show.swap: want a ${l} word of the list and another of the same length`);
  } else if (s?.kind === "coats") {
    const twin = s.luck?.findIndex((x, k) => s.luck.indexOf(x) !== k); if (s.luck?.length !== 10 || s.luck.some((x) => !(x >= 1 && x <= 50)) || twin !== 8 || s.seconds?.length !== 3 || !(s.seconds[1] > s.seconds[0] && s.seconds[2] === s.seconds[0])) E(`${f}.show: want ten numbers from 1 to 50 whose ninth is the first repeat, and three times: the shared notebook is the slow one`);
  } else if (s?.kind === "postcards") {
    if (s.friends !== 5 || s.fans !== 20000 || s.follows?.stars !== 1 || !(s.follows.friends >= 5)) E(`${f}.show: want 5 friends, 20000 fans, and one star among the people you follow (the texts say so)`);
  } else if (s?.kind === "replies") {
    if (s.people?.length !== 3 || s.clocks?.length !== 3) E(`${f}.show: want three people with a clock each`); list(`${f}.show.msgs`, s.msgs, 4, 4, (g, y) => { t(`${g}.text`, y.text, { max: 10, es: false }); if (!s.people?.[y.who] || y.gets?.length !== 3) E(`${g}: want who sent it and when each of the three gets it`); });
    if (s.msgs?.some((x, k) => k && x.sent <= s.msgs[k - 1].sent)) E(`${f}.show.msgs: want them in the order they were sent`);
  } else if (s?.kind === "doorbell") {
    list(`${f}.show.notes`, s.notes, 8, 8, (g, y) => { t(`${g}.text`, y.text, { max: 11, es: false }); if (!["ad", "friend", "code", "alarm"].includes(y.kind)) E(`${g}.kind: unknown`); }); const n = (k) => s.notes?.filter((x) => x.kind === k).length; if (n("ad") !== 4 || n("friend") !== 1 || n("code") !== 2 || n("alarm") !== 1 || s.notes.filter((x) => x.twin).length !== 1) E(`${f}.show.notes: want 4 adverts, a friend, the code and its twin, and an alarm`);
  } else if (s?.kind === "begins") {
    list(`${f}.show.orders`, s.orders, 6, 9, (g, y) => { t(`${g}.word`, y.word, { max: 3, es: false }); if (!(y.n > 0)) E(`${g}.n: want how many were ordered`); }); for (const l of ["en", "es"]) if (!s.spell || s.orders?.filter((x) => x.word?.[l]?.toLowerCase().startsWith(s.spell)).length < 2) E(`${f}.show.spell: want two or more ${l} words that start with it`);
  } else if (s?.kind === "film") {
    if (s.signal?.length !== 10 || s.signal.some((x) => !(x > 0)) || s.sizes?.length !== 3 || s.secs !== 6 || Math.min(...s.signal) !== s.sizes[0]) E(`${f}.show: want ten signals, three sizes and pieces of 6 seconds; the smallest still gets through where the signal's worst`);
  } else if (s?.kind === "taxis") {
    if (s.cars?.length !== 3 || s.rows?.some((x) => x.length !== s.rows[0].length) || s.rows?.filter((x) => !x.includes("~")).length !== 1 || [s.you, ...(s.cars ?? []).map((x) => x.at)].some((c) => (s.rows ?? []).join("")[c] !== ".")) E(`${f}.show: want three taxis and one person on the streets, and a river with a single bridge`);
  } else if (s?.kind === "tourists") {
    if (s.people?.length !== 8 || new Set(s.people.map(String)).size !== 8 || s.wide % s.block || s.tall % s.block || s.people.some(([x, y]) => x >= s.wide || y >= s.tall) || s.cafes?.length !== 3 || !(s.cafes[2] > 10 * s.cafes[1])) E(`${f}.show: want eight people in eight different spots of a map cut into blocks, and how many cafés each kind of list has`);
  } else if (s?.kind === "sheet") {
    for (const k of ["text", "gone", "more", "spot"]) t(`${f}.show.${k}`, s[k], { max: 12, es: false }); for (const l of ["en", "es"]) if (!s.text?.[l]?.startsWith(s.gone?.[l]) || !s.text[l].includes(s.spot?.[l]) || !s.more?.[l]?.endsWith(" ")) E(`${f}.show: want ${l} text that starts with what's erased and contains the spot, and an addition that ends with a space`);
  } else if (s?.kind === "trivia") {
    if (s.friends?.length !== 3 || !(s.friends[0] > s.friends[1] && s.friends[1] > s.friends[2]) || s.friends.some((x) => s.readings % x) || s.nights?.length !== 2 || !(s.nights[1] > s.nights[0]) || !(s.dinner > 0)) E(`${f}.show: want three teams from big to small that share the readings out exactly, two numbers of nights and a price`);
  } else if (s?.kind === "repairs") {
    list(`${f}.show.experts`, s.experts, 8, 8, (g, y) => t(g, y, { max: 2, es: false })); if (s.things?.length !== 3 || s.things[0] !== 1 || s.things[1] * 2 !== 8 || s.things[2] % 4 || !(s.minutes > 0)) E(`${f}.show.things: want one, exactly enough for every desk, and many`);
  } else if (s?.kind === "salt") {
    if (s.critic?.length !== 6 || s.diners?.length !== 6 || s.critic.some((x, k) => k && x <= s.critic[k - 1]) || s.diners[s.leash] !== Math.max(...s.diners) || !(s.diners[5] < s.diners[0])) E(`${f}.show: want six marks each: the critic's always up, the diners' best at the leash and in the end worse than at the start`);
  } else if (s?.kind === "drafts") {
    list(`${f}.show.pairs`, s.pairs, 4, 4, (g, y) => { t(`${g}.yes`, y.yes, { max: 22, es: false }); t(`${g}.no`, y.no, { max: 22, es: false }); if (!(Math.abs(y.warm) <= 2 && Math.abs(y.long) <= 2)) E(`${g}: want warm and long between -2 and 2`); }); list(`${f}.show.letters`, s.letters, 4, 4, (g, y) => t(g, y, { max: 32, es: false }));
    const all = (k) => s.start?.[k] + (s.pairs ?? []).reduce((a, p) => a + p[k], 0); if (!(all("warm") >= 2 && all("long") < 2) || !(s.pairs[0].warm + s.pairs[1].warm + s.start.warm >= 2 && s.pairs[0].long + s.pairs[1].long + s.start.long >= 2)) E(`${f}.show: want the first two pairs to teach friendly and long, and the four together friendly and short`);
  } else if (s?.kind === "attempts") {
    list(`${f}.show.levels`, s.levels, 3, 3, (g, y) => { t(`${g}.label`, y.label, { max: 4, es: false }); if (y.comes?.length !== s.levels[0].comes.length || y.comes.some((x) => !(x >= 0 && x <= 8))) E(`${g}.comes: want how many of 8 come out at each skill`); });
    const c = s.levels?.map((x) => x.comes); if (!c || c[0].some((x) => x !== 8) || c[2][0] !== 0 || !c[0].slice(0, -1).every((_, k) => c.some((x) => x[k] > 0 && x[k] < 8))) E(`${f}.show.levels: want an easy one that always comes out, a hard one that doesn't at first, and something to learn from at every skill`);
  } else if (s?.kind === "album") {
    list(`${f}.show.cards`, s.cards, 10, 12, (g, y) => { t(`${g}.label`, y.label, { max: 2, es: false }); if (!["good", "copy", "near", "bad", "exam"].includes(y.kind)) E(`${g}.kind: unknown`); }); for (const k of ["good", "copy", "near", "bad", "exam"]) if (!s.cards?.some((x) => x.kind === k)) E(`${f}.show.cards: want a ${k} one`);
  } else if (s?.kind === "piano") {
    if (s.days !== 10) E(`${f}.show.days: want 10`);
  } else if (s?.kind === "abroad") {
    list(`${f}.show.takes`, s.takes, 3, 3, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); if (!(y.weeks >= 0)) E(`${g}.weeks: want a number`); }); list(`${f}.show.tasks`, s.tasks, 5, 5, (g, y) => t(`${g}.label`, y.label, { max: 9, es: false }));
    const can = (...v) => s.tasks?.filter((x) => x.by.some((k) => v.includes(k))).length; if (can(0, 1) !== 4 || can(0, 1, 2) !== 5 || !(can(2) < 4)) E(`${f}.show: want the first two to do 4 of 5, and all three everything`);
  } else if (s?.kind === "flashcards") {
    list(`${f}.show.shelves`, s.shelves, 4, 6, (g, y) => t(g, y, { max: 3, es: false })); list(`${f}.show.ways`, s.ways, 4, 4, (g, y) => t(g, y, { max: 7, es: false })); list(`${f}.show.asks`, s.asks, 5, 6, (g, y) => { t(`${g}.label`, y.label, { max: 9, es: false }); if (y.goes?.length !== 4 || y.goes.some((x) => !s.shelves?.[x]) || !s.shelves?.[y.right]) E(`${g}: want a right shelf and one for each way`); });
    const n = [0, 1, 2, 3].map((w) => s.asks?.filter((a) => a.goes?.[w] === a.right).length); if (!(n[2] > n[0] && n[2] >= n[1] + 2 && n[3] < n[0])) E(`${f}.show: want the look-alike to be the best, and the most similar worse than nothing`);
  } else if (s?.kind === "tables") {
    if (s.counts?.length !== 4 || s.counts[0] !== 1 || !(s.need > s.room) || !(s.need / s.counts[1] <= s.room)) E(`${f}.show: want four numbers of tables from 1, and a puzzle that only fits when it's shared out`);
  } else if (s?.kind === "building") {
    list(`${f}.show.doors`, s.doors, 3, 3, (g, y) => t(g, y, { max: 3, es: false })); list(`${f}.show.visits`, s.visits, 5, 7, (g, y) => { t(`${g}.label`, y.label, { max: 11, es: false }); if (!s.doors?.[y.door]) E(`${g}.door: want one of the doors`); });
    if (!s.doors?.every((_, d) => s.visits?.some((v) => v.door === d && !v.own)) || !s.visits?.some((v) => v.own)) E(`${f}.show: want somebody who asks for what isn't theirs at every door, and somebody who asks for theirs`);
  } else if (s?.kind === "house") {
    list(`${f}.show.spots`, s.spots, 5, 7, (g, y) => t(`${g}.label`, y.label, { max: 5, es: false })); if (!(s.spots?.filter((x) => x.open).length >= 2) || s.spots.filter((x) => x.open && x.again).length !== 1) E(`${f}.show.spots: want two or more open ones, and exactly one that opens again after painting`);
  } else if (s?.kind === "jars") {
    list(`${f}.show.dishes`, s.dishes, 6, 8, (g, y) => { t(`${g}.label`, y.label, { max: 3, es: false }); if (!y.lot) E(`${g}.lot: want one`); }); const n = s.dishes?.filter((x) => x.lot === s.bad).length; if (!(n >= 2 && n <= 3)) E(`${f}.show: want two or three dishes from the bad lot`);
  } else if (s?.kind === "thumbs") {
    const one = (g, y) => { t(`${g}.q`, y?.q, { max: 16, es: false }); t(`${g}.honest`, y?.honest, { max: 14, es: false }); t(`${g}.nice`, y?.nice, { max: 14, es: false }); }; list(`${f}.show.cases`, s.cases, 3, 5, one); one(`${f}.show.fresh`, s.fresh); if (!(s.cases?.length % 2)) E(`${f}.show.cases: want an odd number, so that one side wins`);
  } else if (s?.kind === "entrance") {
    list(`${f}.show.groups`, s.groups, 3, 3, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); if (y.seen?.length !== 3 || y.seen.some((x, k) => x > y.people || x < (y.seen[k - 1] ?? 0))) E(`${g}.seen: want one for each height, never fewer lower down`); });
    if (s.heights?.length !== 3 || s.cats?.length !== 3 || s.groups?.reduce((a, g) => a + g.people, 0) !== 100 || !(s.groups[1].seen[0] / s.groups[1].people < 0.8)) E(`${f}.show: want three heights, 100 people, and a group that's badly served by the first one`);
  } else if (s?.kind === "uses") {
    list(`${f}.show.tools`, s.tools, 2, 3, (g, y) => t(g, y, { max: 6, es: false })); list(`${f}.show.uses`, s.uses, 4, 5, (g, y) => { t(`${g}.label`, y.label, { max: 9, es: false }); t(`${g}.duty`, y.duty, { max: 35, es: false }); }); if (![0, 1, 2, 3].every((k) => s.uses?.some((x) => x.tier === k))) E(`${f}.show.uses: want one for each of the four steps`);
  } else if (s?.kind === "inspector") {
    list(`${f}.show.asks`, s.asks, 5, 5, (g, y) => t(g, y, { max: 11, es: false })); list(`${f}.show.habits`, s.habits, 3, 3, (g, y) => { t(`${g}.label`, y.label, { max: 6, es: false }); if (y.shows?.length !== 5) E(`${g}.shows: want one for each question, empty if there's nothing to show`); (y.shows ?? []).forEach((z, k) => (z.en || z.es) && t(`${g}.shows[${k}]`, z, { max: 9, es: false })); });
    const n = (s.habits ?? []).map((h) => h.shows?.filter((x) => x.en).length); if (!(n[0] < n[1] && n[1] < n[2] && n[2] === 5 && s.habits[2].minutes < s.habits[1].minutes)) E(`${f}.show.habits: want memory, a notebook that forgets once and notes that write themselves`);
  } else if (s?.kind === "crayon") {
    list(`${f}.show.things`, s.things, 2, 4, (g, y) => { t(`${g}.label`, y.label, { max: 3, es: false }); if (!y.icon || !(y.at >= 0 && y.at < s.wide * s.tall)) E(`${g}: want an icon and a square of the flat`); });
    if (!s.room?.includes(s.from) || !s.room.includes(s.door?.[0]) || s.room.includes(s.door?.[1]) || !s.things?.some((x) => s.room.includes(x.at)) || !s.things.some((x) => !s.room.includes(x.at))) E(`${f}.show: want a start inside the room, a door from in to out, and valuable things on both sides`);
  } else if (s?.kind === "spot") {
    list(`${f}.show.signs`, s.signs, 4, 4, (g, y) => { t(`${g}.who`, y.who, { max: 3, es: false }); t(`${g}.text`, y.text, { max: 22, es: false }); if (y.later) { t(`${g}.later`, y.later, { max: 34, es: false }); for (const l of ["en", "es"]) if (y.later[l].split(" ").slice(0, 7).join(" ") !== y.text[l].split(" ").slice(0, 7).join(" ")) E(`${g}.later: want the same beginning (${l})`); } });
    if (s.signs?.filter((x) => x.later).length !== 1) E(`${f}.show.signs: want exactly one that changes`);
  } else if (s?.kind === "fridays") {
    list(`${f}.show.plans`, s.plans, 3, 4, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); if (!y.fails?.every((k) => k >= 0 && k < s.nights)) E(`${g}.fails: want nights that exist`); });
    if (s.nights !== 20 || !(s.plans?.[0].fails.length >= 3) || s.plans.at(-1).fails.length) E(`${f}.show: want 20 nights, a first plan that fails on three or more and a last one that never does`);
  } else if (s?.kind === "helper") {
    list(`${f}.show.stops`, s.stops, 3, 5, (g, y) => { t(`${g}.label`, y.label, { max: 7, es: false }); if (!(y.price > 0)) E(`${g}.price: want one`); });
    list(`${f}.show.carries`, s.carries, 3, 3, (g, y) => t(`${g}.label`, y.label, { max: 11, es: false }));
    if (!s.stops?.some((x) => x.yours) || s.stops.filter((x) => !x.yours).length !== 2 || !s.carries?.[2]?.only) E(`${f}.show: want two lines that aren't yours, and the paper that only allows yours at the end`);
  } else if (s?.kind === "mise") {
    list(`${f}.show.orders`, s.orders, 6, 9, (g, y) => t(`${g}.label`, y.label, { max: 2, es: false }));
    if (!(s.minutes?.length === 4 && s.minutes.every((x, k) => x > (s.minutes[k - 1] ?? 0)))) E(`${f}.show.minutes: want four that go up: plate, sauce, vegetables, from the beginning`);
  } else if (s?.kind === "newCook") {
    list(`${f}.show.notes`, s.notes, 3, 3, (g, y) => t(g, y, { max: 9, es: false }));
    list(`${f}.show.dishes`, s.dishes, 5, 7, (g, y) => { t(`${g}.label`, y.label, { max: 3, es: false }); if (y.mends !== undefined || y.spoils) t(`${g}.wrong`, y.wrong, { max: 7, es: false }); });
    const bad = (n) => (s.dishes ?? []).filter((d) => (d.mends !== undefined && !n.includes(d.mends)) || (d.spoils && n.includes(d.spoils[0]) && !n.includes(d.spoils[1]))), mean = (n) => (s.dishes ?? []).reduce((a, d) => a + (bad(n).includes(d) ? d.bad : d.good), 0) / s.dishes?.length;
    if (!(bad([]).length >= 2 && bad([0, 1]).length && !bad([0, 1, 2]).length && mean([]) > (s.dishes ?? []).reduce((a, d) => a + d.old, 0) / s.dishes?.length)) E(`${f}.show: want a better average that hides two bad dishes, a second note that spoils one, and a third that leaves them all right`);
  } else if (s?.kind === "wheel") {
    list(`${f}.show.causes`, s.causes, 4, 6, (g, y) => t(`${g}.label`, y.label, { max: 3, es: false }));
    if (s.guess?.length !== s.causes?.length || new Set(s.guess).size !== s.guess?.length || s.causes?.reduce((a, x) => a + x.per, 0) !== 30) E(`${f}.show: want an order with every cause once, and 30 unhappy people of every 100`);
  } else if (s?.kind === "sketches") {
    if (!(s.yours?.length === 9 && s.photos?.length === 9 && s.photos.every((p) => p.length === 9 && p.every((x) => x >= 0 && x <= 9)) && s.keeps?.length === 3 && !s.keeps[0])) E(`${f}.show: want nine photos of 3 × 3 greys from 0 to 9, and three amounts that start at 0`);
  } else if (s?.kind === "pocket") {
    list(`${f}.show.moments`, s.moments, 5, 7, (g, y) => t(`${g}.label`, y.label, { max: 14, es: false }));
    if (!s.moments?.some((m) => m.hard) || !s.moments.some((m) => m.tunnel) || !s.moments.some((m) => m.secret) || s.moments.some((m) => m.hard && m.tunnel)) E(`${f}.show.moments: want one hard, one with no signal and one that's private; never hard and with no signal`);
  } else if (s?.kind === "maze") {
    const w = s.rows?.[0]?.length, all = s.rows?.join("") ?? "";
    if (!(s.rows?.length >= 5 && s.rows.length <= 9 && w >= 7 && w <= 9 && s.rows.every((r) => r.length === w && /^[#.SE]+$/.test(r))) || all.split("S").length !== 2 || all.split("E").length !== 2) E(`${f}.show: want 5-9 rows of 7-9 squares (# . S E), with one way in and one way out`);
  } else if (s?.kind === "dress") {
    list(`${f}.show.things`, s.things, 5, 8, (g, y) => t(`${g}.label`, y.label, { max: 2, es: false })); t(`${f}.show.twist.label`, s.twist?.label, { max: 9 });
    const goes = (needs) => { const done = new Set(); for (let more = true; more; ) { more = false; needs.forEach((n, k) => { if (!done.has(k) && n.every((x) => done.has(x))) { done.add(k); more = true; } }); } return done.size; }, needs = s.things?.map((x) => x.needs) ?? [];
    if (goes(needs) !== needs.length || goes(needs.map((n, k) => (k === s.twist?.at ? [...n, s.twist.needs] : n))) >= needs.length) E(`${f}.show: want an order that works, and a twist that makes a circle`);
  } else if (s?.kind === "captains") {
    if (!(s.people?.length === 8 && s.joins?.length === 7 && s.joins.every((j) => j.length === 2 && j.every((k) => s.people[k])))) E(`${f}.show: want 8 people and 7 joins between them`);
  } else if (s?.kind === "journey") {
    list(`${f}.show.places`, s.places, 5, 7, (g, y) => { t(`${g}.label`, y.label, { max: 2, es: false }); if (!(y.x >= 8 && y.x <= 92 && y.y >= 8 && y.y <= 78)) E(`${g}: want x 8-92 and y 8-78`); });
    if (!(s.roads?.length >= 6 && s.roads.every((r) => s.places?.[r.a] && s.places[r.b] && r.cost > 0)) || !s.places?.[s.from] || !s.places[s.to]) E(`${f}.show: want roads between places, each with a price, and a from and a to`);
  } else if (s?.kind === "stairs") {
    if (!(s.steps >= 3 && s.steps <= 5)) E(`${f}.show.steps: want 3-5`);
  } else if (s?.kind === "coins") {
    list(`${f}.show.sets`, s.sets, 2, 2, (g, y) => { t(`${g}.label`, y.label, { max: 6, es: false }); if (!y.coins?.includes(1)) E(`${g}.coins: want a coin of 1, or some amounts can't be paid`); });
    const least = (c) => { const b = [0]; for (let k = 1; k <= s.amount; k++) b[k] = 1 + Math.min(...c.filter((x) => x <= k).map((x) => b[k - x])); return b[s.amount]; }, big = (c) => { let left = s.amount, n = 0; for (const x of [...c].sort((a, b) => b - a)) while (x <= left) { left -= x; n++; } return n; };
    if (s.sets?.length === 2 && (big(s.sets[0].coins) !== least(s.sets[0].coins) || big(s.sets[1].coins) <= least(s.sets[1].coins))) E(`${f}.show: the biggest coin first must be right with the first set, and wrong with the second`);
  } else if (s?.kind === "cats") {
    if (!(s.size >= 4 && s.size <= 5)) E(`${f}.show.size: want 4 or 5`);
  } else if (s?.kind === "contacts") {
    if (!(s.names?.length >= 10 && s.names.length <= 14 && s.names.includes("Carmen") && s.names.filter((x) => x.startsWith("Car")).length >= 3)) E(`${f}.show.names: want 10-14, Carmen among them and three that start with Car`);
  } else if (s?.kind === "shelfful") {
    list(`${f}.show.books`, s.books, 5, 7, (g, y) => t(g, y, { max: 2, es: false }));
    if (!(s.room >= 3 && s.room < s.books?.length && s.most >= 8 && s.most <= 14)) E(`${f}.show: want room for fewer books than there are, and 8-14 asks`);
  } else if (s?.kind === "stock") {
    list(`${f}.show.cities`, s.cities, 3, 4, (g, y) => t(g, y, { max: 2, es: false }));
    if (!(s.days?.length === 3 && s.days[0] < s.days[1] && s.days[1] < s.days[2] && s.most >= 8 && s.most <= 12)) E(`${f}.show: want the days from the shop, the depot and the printer, each longer, and 8-12 orders`);
  } else if (s?.kind === "upload") {
    if (!(s.size >= 8 && s.size <= 16 && s.part > 1 && s.part < s.size / 2 && s.size % s.part === 0 && s.mb > 0)) E(`${f}.show: want 8-16 minutes, cut into three or more equal parts`);
  } else if (s?.kind === "filing") {
    if (!(s.papers?.length >= 8 && s.papers.length <= 12 && new Set(s.papers).size === s.papers.length && s.papers.length % s.tray === 0 && s.papers.length / s.tray >= 3)) E(`${f}.show: want 8-12 different papers that fill the tray three times or more`);
  } else if (s?.kind === "lamps") {
    const ok = (y) => y.name && y.at?.length === 2 && y.at.every((x) => x >= 0 && x < s.size), lit = new Set(s.people?.slice(0, s.guests).flatMap((y) => y.at)), out = s.people?.slice(s.guests).map((y) => y.at?.every((x) => lit.has(x)));
    if (!(s.size >= 10 && s.size <= 16 && s.guests >= 3 && s.people?.every(ok)) || !out.includes(true) || !out.includes(false)) E(`${f}.show: want 10-16 lamps, two per person, and among the strangers one wrong "maybe" and one sure "no"`);
  } else if (s?.kind === "watches") {
    list(`${f}.show.messages`, s.messages, 3, 5, (g, y) => { t(`${g}.text`, y.text, { max: 10, es: false }); if (!s.people?.[y.who] || !(y.at >= 0 && y.at + s.fast < 60) || (y.after !== null && !s.messages?.[y.after])) E(`${g}: want who, a minute and the message it answers`); });
    if (!s.messages?.some((m) => m.after !== null && s.messages[m.after].who === 0 && m.who === 1 && s.messages[m.after].at + s.fast > m.at)) E(`${f}.show.fast: not enough to put an answer before its question`);
  } else if (s?.kind === "rumor") {
    if (!(s.sizes?.length === 2 && s.sizes[1] === s.sizes[0] * 10 && s.sizes[1] <= 300 && s.tells >= 2 && s.tells <= 4)) E(`${f}.show: want two sizes, ten times apart, up to 300, and 2-4 people told each time`);
  } else if (s?.kind === "pen") {
    if (!(s.people?.length === 2 && s.naps?.length === 2 && s.naps[0] < s.lent && s.naps[1] > s.lent + 5 && s.first > 0 && s.writes?.length === 2 && s.writes[0] < s.writes[1])) E(`${f}.show: want two people, a short nap and a long one, and what each one writes`);
  } else if (s?.kind === "tunnel") {
    const need = Math.max(...(s.late ?? []).map((x) => x.arrives - x.at));
    if (!(s.real?.length >= 5 && s.real.length <= 7 && s.late?.length && s.late.every((x) => x.n > 0 && x.n <= s.real[x.at] && x.arrives > x.at && s.real[x.arrives] !== undefined))) E(`${f}.show: want 5-7 minutes, and late ones that belong to one of them`);
    else if (!(s.waits?.length === 3 && s.waits[0] === 0 && s.waits[1] < need && s.waits[2] === need)) E(`${f}.show.waits: want 0, one that isn't enough and the one that is (${need})`);
  } else if (s?.kind === "mailbox") {
    if (!(rising(s.parcels) && s.parcels.length >= 3 && s.parcels.at(-1) <= s.minutes && s.every?.length === 2 && s.every[0] > s.every[1] && s.every.every((x) => s.minutes % x === 0))) E(`${f}.show: want 3 or more parcels in order, and two ways of going down, the slow one first`);
  } else if (s?.kind === "nearby") {
    const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), box = (p) => p.map((v) => Math.floor(v / s.cell)), best = s.spots?.map((x) => [...s.places].sort((a, b) => far(a, x.at) - far(b, x.at))[0]), same = s.spots?.map((x, k) => `${box(x.at)}` === `${box(best[k])}`);
    list(`${f}.show.spots`, s.spots, 2, 2, (g, y) => t(`${g}.label`, y.label, { max: 6, es: false }));
    if (!(s.places?.length >= 20 && s.places.length <= 40 && s.size % s.cell === 0 && s.metres > 0) || same?.[0] !== true || same[1] !== false) E(`${f}.show: want 20-40 places; the closest one in my square from the first spot, and across the line from the second`);
  } else if (s?.kind === "badges") {
    list(`${f}.show.doors`, s.doors, 3, 3, (g, y) => t(g, y, { max: 2, es: false })); list(`${f}.show.people`, s.people, 4, 5, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); if (typeof y.card !== "boolean" || typeof y.gone !== "boolean" || !y.opens?.every((x) => s.doors?.[x])) E(`${g}: want card, opens and gone`); });
    if (s.people?.filter((y) => y.gone).length !== 1 || s.people.filter((y) => y.gone)[0].opens.length !== 1 || !s.people.some((y) => !y.card)) E(`${f}.show: want somebody without a card, and one person who's gone and whose card opens one door`);
  } else if (s?.kind === "cipher") {
    if (["en", "es"].some((l) => !/^[A-Z ]{8,30}$/.test(s.text?.[l] ?? "")) || s.most !== 25) E(`${f}.show: want a short text in capitals without accents, and 25 keys`);
  } else if (s?.kind === "rollout") {
    list(`${f}.show.recipes`, s.recipes, 2, 2, (g, y) => t(`${g}.label`, y.label, { max: 4, es: false }));
    if (!(rising(s.steps) && s.steps.length >= 3 && s.steps.at(-1) === 100 && s.people >= 500 && s.people % 100 === 0) || !(s.recipes?.[0].complain > s.usual * 4) || s.recipes?.[1].complain !== s.usual) E(`${f}.show: want rising steps up to 100, a bad recipe first and one that is as good as always`);
  } else if (s?.kind === "tray") {
    list(`${f}.show.items`, s.items, 5, 6, (g, y) => t(g, y, { max: 2, es: false }));
    if (!(s.orders?.length >= 10 && s.orders.length <= 14 && s.orders.every((x) => s.items?.[x])) || s.room !== 3 || !(s.near > 0 && s.far >= s.near * 5)) E(`${f}.show: want 10-14 orders of those things, room for 3, and a back room at least 5 times slower`);
  } else if (s?.kind === "rail") {
    list(`${f}.show.orders`, s.orders, 5, 6, (g, y) => t(g, y, { max: 2, es: false })); list(`${f}.show.people`, s.people, 3, 3, (g, y) => t(g, y, { max: 2, es: false }));
  } else if (s?.kind === "presses") {
    if (!s.who || !(s.amount > 0) || !(s.lost >= 1 && s.lost <= 3)) E(`${f}.show: want a name, an amount, and 1-3 answers that get lost`);
  } else if (s?.kind === "redial") {
    if (!(s.people >= 20 && s.people <= 60 && s.can * 3 < s.people && s.minutes >= 15 && s.minutes <= 30)) E(`${f}.show: want 20-60 people, a line that fits less than a third of them, and 15-30 minutes`);
  } else if (s?.kind === "refill") {
    list(`${f}.show.games`, s.games, 2, 3, (g, y) => { t(`${g}.label`, y.label, { max: 3, es: false }); if (!(y.costs > 0 && y.costs <= s.room)) E(`${g}.costs: want something that fits on the card`); });
    if (!(s.room >= 5 && s.room <= 12 && s.per >= 1 && s.per < s.room / 2)) E(`${f}.show: want room for 5-12, and a refill of less than half`);
  } else if (s?.kind === "door") {
    if (!(s.come > s.can && s.patience >= 1 && s.room <= s.can * s.patience && s.turns >= 6 && s.turns <= 9 && s.each > 0) || (s.come - s.can) * (s.turns - 1) <= s.can * s.patience) E(`${f}.show: want more people than dishes, a limit that keeps the wait short, and enough turns for the line to go wrong`);
  } else if (s?.kind === "lanes") {
    const r = s.carts?.map((_, k) => k % s.lanes), top = (p) => Math.max(...Array.from({ length: s.lanes }, (_, l) => s.carts.reduce((a, c, k) => a + (p[k] === l ? c : 0), 0)));
    if (!(s.carts?.length >= 7 && s.carts.length <= 9 && s.lanes === 3) || !(top(r) > s.best * 1.8)) E(`${f}.show: want 7-9 carts, 3 lanes, and "in turns" clearly worse than the best`);
  } else if (s?.kind === "allowance") {
    list(`${f}.show.weeks`, s.weeks, 4, 5, (g, y) => { t(`${g}.label`, y.label, { max: 4, es: false }); if (!(y.costs > s.quiet)) E(`${g}.costs: want more than a quiet week`); });
    if (!(s.minutes > 0 && s.quiet >= 0) || !(s.weeks?.reduce((a, w) => a + w.costs, 0) > s.minutes)) E(`${f}.show: launching everything must go over`);
  } else if (s?.kind === "rewind") {
    list(`${f}.show.ways`, s.ways, 3, 4, (g, y) => { t(`${g}.label`, y.label, { max: 7, es: false }); t(`${g}.note`, y.note, { max: 35 }); if (!(y.every >= 0 && y.every <= 24 && y.shut >= 0 && y.costs > 0)) E(`${g}: want hours between copies, hours shut and a cost`); });
    if (!(s.hours?.length >= 2 && s.hours.length <= 4 && s.hours.every((h) => h > 0 && h < 24)) || s.ways?.some((w, k) => k && !(w.costs > s.ways[k - 1].costs && w.shut < s.ways[k - 1].shut))) E(`${f}.show: want 2-4 hours of the day, and each way dearer and quicker than the one before`);
  } else if (s?.kind === "cross") {
    if (s.q?.length !== 2) E(`${f}.show.q: want two questions`); else s.q.forEach((q, k) => t(`${f}.show.q[${k}]`, q, { max: 10 }));
    list(`${f}.show.a`, s.a, 2, 3, (g, y) => t(g, y, { max: 6, es: false })); list(`${f}.show.b`, s.b, 2, 4, (g, y) => t(g, y, { max: 7, es: false }));
    if (s.cells?.length !== s.a?.length || s.cells.some((r) => r.length !== s.b?.length)) E(`${f}.show.cells: want one for each pair`);
    else s.cells.forEach((r, i) => r.forEach((c, j) => { const g = `${f}.show.cells[${i}][${j}]`; t(`${g}.note`, c.note, { max: 35 }); list(`${g}.rows`, c.rows, 1, 3, (h, z) => { t(`${h}.label`, z.label, { max: 6, es: false }); if (!z.value || !(z.size >= 0 && z.size <= 100)) E(`${h}: want a value and a size of 0-100`); }); }));
  } else if (s?.kind === "panels") {
    list(`${f}.show.parts`, s.parts, 3, 5, (g, y) => { t(`${g}.label`, y.label, { max: 4, es: false }); if (!(y.was > 0 && y.now > 0)) E(`${g}: want the usual minutes and today's`); }); list(`${f}.show.notes`, s.notes, 3, 5, (g, y) => t(`${g}.text`, y.text, { max: 14, es: false }));
    list(`${f}.show.says`, s.says, 3, 3, (g, y) => t(g, y, { max: 14 })); t(`${f}.show.why`, s.why, { max: 35 });
    if (!(s.hours?.length >= 4 && s.hours.length <= 6) || s.parts?.filter((y) => y.now > y.was * 1.5).length !== 1 || s.parts.reduce((a, y) => a + y.now, 0) !== s.hours?.at(-1)?.min) E(`${f}.show: want 4-6 hours, one part that got slower, and parts that add up to the last hour`);
  } else if (s?.kind === "tank") {
    list(`${f}.show.flats`, s.flats, 4, 4, (g, y) => { t(`${g}.label`, y.label, { max: 2, es: false }); if (!(y.wants > 0 && y.wants <= s.room / 4)) E(`${g}.wants: must fit in its own tank on a normal day`); });
    t(`${f}.show.big.label`, s.big?.label, { max: 5, es: false }); if (!s.flats?.[s.big?.flat] || !(s.big.wants > s.room) || s.costs?.length !== 3 || !(s.costs[2] > s.costs[0])) E(`${f}.show: want one flat that asks for more than the whole tank, and three costs`);
  } else if (s?.kind === "hold") {
    list(`${f}.show.orders`, s.orders, 3, 3, (g, y) => t(`${g}.label`, y.label, { max: 7, es: false }));
    if (!(s.cut > 0 && s.every > 0 && s.orders?.[0].takes < s.every && s.orders[1].takes > s.cut) || !rising(s.orders.map((o) => o.takes))) E(`${f}.show: want something quick, and two that outlast the line`);
  } else if (s?.kind === "checkup") {
    list(`${f}.show.stations`, s.stations, 4, 5, (g, y) => { t(`${g}.label`, y.label, { max: 3, es: false }); if (!(y.busy >= 0 && y.busy <= 100 && y.line >= 0 && y.broken >= 0)) E(`${g}: want busy %, line and broken`); }); t(`${f}.show.why`, s.why, { max: 35 });
    const g = s.stations?.[s.guilty]; if (!g || s.stations.some((y) => y !== g && y.line >= g.line) || !s.stations.some((y) => y !== g && y.busy > g.busy)) E(`${f}.show: the guilty one has the longest line, and somebody else is busier`);
  } else if (s?.kind === "kiosk") {
    if (!(s.stalls?.length === 3 && s.stalls.every((y) => y.name && typeof y.flag === "boolean" && typeof y.open === "boolean")) || s.stalls.filter((y) => y.flag && y.open).length !== 1 || s.people % 6) E(`${f}.show: want three stalls, one of them right at the start, and people that split evenly`);
  } else if (s?.kind === "offices") {
    if (!(s.people?.length >= 6 && s.people.length <= 9 && s.people.every((p) => (p.at === 0 || p.at === 1) && p.seat > 0 && p.seat < 100)) || !(s.cut?.[0] > 0 && s.cut[1] - s.cut[0] === 3 && s.cut[1] < s.people.length)) E(`${f}.show: want 6-9 people at two offices, and a cut of 3 of them in the middle`);
    else if (new Set(s.people.slice(...s.cut).map((p) => p.seat)).size === 3) E(`${f}.show: during the cut, both offices must want the same seat`);
  } else if (s?.kind === "mirrors") {
    if (!(s.lags?.length === 3 && s.lags[0] === 0) || !rising(s.lags) || !(s.times?.length >= 5 && s.times.length <= 7) || !rising(s.times)) E(`${f}.show: want three copies, from 0 s late on, and 5-7 looks in order`);
  } else if (s?.kind === "heirs") {
    list(`${f}.show.names`, s.names, 2, 2, (g, y) => t(g, y, { max: 1, es: false }));
    if (!(s.behind?.length === 2 && s.behind.every((n) => n >= 1 && n <= 3)) || !(s.each?.length === 3) || !rising(s.each) || !(s.most >= 6 && s.most <= 9)) E(`${f}.show: want two copies 1-3 behind, seconds for each of the three ways, and 6-9 orders at most`);
  } else if (s?.kind === "drawers") {
    list(`${f}.show.who`, s.who, 4, 4, (g, y) => t(g, y, { max: 1, es: false })); list(`${f}.show.days`, s.days, 4, 4, (g, y) => t(g, y, { max: 1, es: false }));
    if (!(s.orders?.length >= 12 && s.orders.length <= 20 && s.orders.every((o) => o.who >= 0 && o.who < 4 && o.day >= 0 && o.day < 4)) || s.orders.filter((o) => o.who === 0).length * 5 < s.orders.length * 2) E(`${f}.show.orders: want 12-20, and the first customer with at least 40%`);
  } else if (s?.kind === "round") {
    if (!(s.guests?.length === 12 && s.waiters?.length >= 3 && s.waiters.length <= 4) || [...s.guests, ...s.waiters, s.extra].some((x) => !(x >= 0 && x < 360)) || new Set([...s.guests, ...s.waiters, s.extra]).size !== 13 + s.waiters.length) E(`${f}.show: want 12 guests, 3-4 waiters and one more, each at its own angle`);
  } else if (s?.kind === "council") {
    list(`${f}.show.names`, s.names, 5, 5, (g, y) => t(g, y, { max: 1, es: false }));
    if (String(s.sizes) !== "3,4,5") E(`${f}.show.sizes: want 3, 4 and 5, so the even one can disappoint`);
  } else if (s?.kind === "closet") {
    list(`${f}.show.coats`, s.coats, 6, 8, (g, y) => { if (!(y.no > 0)) E(`${g}.no: missing`); list(`${g}.tags`, y.tags, 2, 3, (h, z) => t(h, z, { max: 2, es: false })); });
    list(`${f}.show.asks`, s.asks, 3, 4, (g, y) => { t(`${g}.text`, y.text, { max: 8, es: false }); if (!s.coats?.some((c) => (y.no !== undefined ? c.no === y.no : y.tags?.every((x) => c.tags.some((z) => z.en === x))))) E(`${g}: no coat answers it`); });
    if (s.asks?.filter((y) => y.no !== undefined).length !== 1) E(`${f}.show.asks: want one by number, and the rest by what the coat is like`);
  } else if (s?.kind === "tabs") {
    list(`${f}.show.asks`, s.asks, 3, 4, (g, y) => t(`${g}.text`, y.text, { max: 6, es: false }));
    const pays = s.asks?.filter((y) => y.times * (s.pages - 3) > s.rows).length;
    if (!(s.pages >= 50 && s.rows > 0) || !(pays >= 1 && pays < s.asks?.length)) E(`${f}.show: want some tabs that pay for themselves, and at least one that doesn't`);
  } else if (s?.kind === "statement") {
    list(`${f}.show.moves`, s.moves, 4, 7, (g, y) => { t(`${g}.day`, y.day, { max: 1, es: false }); t(`${g}.text`, y.text, { max: 3, es: false }); });
    list(`${f}.show.asks`, s.asks, 3, 4, (g, y) => { t(`${g}.text`, y.text, { max: 10 }); t(`${g}.says`, y.says, { max: 25 }); if (y.upto !== undefined && !(y.upto > 0 && y.upto < s.moves?.length)) E(`${g}.upto: want a moment before the end`); if (y.marks?.some((k) => !s.moves?.[k])) E(`${g}.marks: no such movement`); });
    if (s.asks?.[0]?.upto !== undefined || s.asks?.[0]?.marks || s.asks?.slice(1).some((y) => y.upto === undefined && !y.marks)) E(`${f}.show.asks: the first asks what is left; the rest need the movements`);
  } else if (s?.kind === "unwind") {
    list(`${f}.show.steps`, s.steps, 3, 3, (g, y) => { t(`${g}.label`, y.label, { max: 3, es: false }); t(`${g}.undo`, y.undo, { max: 5, es: false }); if (!(y.costs >= 0)) E(`${g}.costs: missing`); });
    t(`${f}.show.reason`, s.reason, { max: 8, es: false }); if (!(s.fee > 0)) E(`${f}.show.fee: want what is not given back`);
  } else if (s?.kind === "errand") {
    if (!(s.says * s.each < s.whole && s.real * s.each > s.whole * 2)) E(`${f}.show: one by one must win with what you believe, and lose clearly with what is true`);
  } else if (s?.kind === "doors") {
    list(`${f}.show.people`, s.people, 2, 2, (g, y) => t(g, y, { max: 3, es: false })); list(`${f}.show.rows`, s.rows, 4, 6, (g, y) => { t(`${g}.text`, y.text, { max: 6, es: false }); if (!s.people?.[y.who]) E(`${g}.who: no such one`); });
    list(`${f}.show.screens`, s.screens, 3, 4, (g, y) => t(`${g}.label`, y.label, { max: 4, es: false }));
    if (s.screens?.filter((y) => y.forgot).length !== 1 || s.screens[0].forgot) E(`${f}.show.screens: want exactly one that forgets, not the first`);
  } else if (s?.kind === "doorway") {
    if (!(s.from > 0 && s.slow > s.from + s.gap && s.end > s.slow + s.gap && s.end <= 60 && s.limit > 0 && s.limit < s.gap && s.work >= 1)) E(`${f}.show: want the slow one to outlast at least one try, and up to 60 s`);
  } else if (s?.kind === "upkeep") {
    if (!(s.top > 80 && s.top <= 100 && s.falls?.length === 12 && s.falls.every((n) => n >= 0 && n <= 15))) E(`${f}.show: want a mark from 80 to 100, and what is lost in each of 12 months`);
  } else if (s?.kind === "asof") {
    if (!(s.writes?.length >= 3 && s.writes.length <= 5 && s.writes[0].at === 0) || !rising(s.writes.map((w) => w.at)) || !(s.writes.at(-1).at < s.end)) E(`${f}.show.writes: want 3-5 of them, from 0 on, before the end`);
    if (!(s.asks?.length >= 2 && s.asks.length <= 4) || s.asks?.some((a) => s.writes?.some((w) => w.at === a))) E(`${f}.show.asks: want 2-4 moments, none of them right at a change`);
  } else if (s?.kind === "twins") {
    list(`${f}.show.clues`, s.clues, 3, 4, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); if (y.study?.length !== s.rows?.length || y.live?.length !== s.rows?.length) E(`${g}: want one number per row, twice`); else if (Math.abs(y.study.reduce((a, b) => a + b, 0) - y.live.reduce((a, b) => a + b, 0)) > 0.05) E(`${g}: the averages have to be the same`); });
    if (!(s.rows?.length >= 4 && s.rows.length <= 7) || s.clues?.filter((y) => String(y.study) !== String(y.live)).length !== 1) E(`${f}.show: want 4-7 rows, and exactly one clue that doesn't match`);
    t(`${f}.show.why`, s.why, { max: 35 });
  } else if (s?.kind === "shift") {
    list(`${f}.show.groups`, s.groups, 3, 5, (g, y) => t(g, y, { max: 4, es: false }));
    if (!(s.weeks?.length >= 3 && s.weeks.length <= 5) || [s.before, ...(s.weeks ?? [])].some((w) => w?.length !== s.groups?.length || w.reduce((a, b) => a + b, 0) !== 100)) E(`${f}.show: want 3-5 weeks, and every mix adding up to 100`);
  } else if (s?.kind === "labels") {
    list(`${f}.show.labels`, s.labels, 5, 7, (g, y) => t(g, y, { max: 7, es: false }));
    list(`${f}.show.asks`, s.asks, 3, 5, (g, y) => { t(`${g}.text`, y.text, { max: 16 }); t(`${g}.yes`, y.yes, { max: 16 }); t(`${g}.no`, y.no, { max: 16 }); if (!s.labels?.[y.needs]) E(`${g}.needs: no such label`); });
    if (new Set(s.asks?.map((y) => y.needs)).size !== s.room || !(s.room < s.labels?.length)) E(`${f}.show.room: want room for exactly what the questions need`);
  } else if (s?.kind === "bake") {
    list(`${f}.show.sugar`, s.sugar, 3, 3, (g, y) => t(g, y, { max: 3, es: false })); list(`${f}.show.time`, s.time, 3, 3, (g, y) => t(g, y, { max: 3, es: false }));
    if (![s.marks, s.other].every((m) => m?.length === 3 && m.every((r) => r.length === 3 && r.every((v) => v > 0 && v <= 100))) || s.marks.some((r, i) => r.some((v, j) => v - s.other[i][j] < 10)) || !(s.tries >= 3 && s.tries <= 6)) E(`${f}.show: want 3 × 3 marks, twice, the second always at least 10 lower, and 3-6 tries`);
  } else if (s?.kind === "dials") {
    list(`${f}.show.dials`, s.dials, 4, 6, (g, y) => t(g, y, { max: 8, es: false }));
    list(`${f}.show.cases`, s.cases, 3, 5, (g, y) => { t(`${g}.text`, y.text, { max: 14 }); if (y.days?.length !== s.dials?.length || !y.days.some((d) => d !== null) || y.days.some((d) => d !== null && !(d > 0 && d <= s.end))) E(`${g}.days: want a day or null for each dial`); });
    if (!(s.room >= 2 && s.room < s.dials?.length)) E(`${f}.show.room: want at least 2, and fewer than the dials`);
  } else if (s?.kind === "counter") {
    list(`${f}.show.items`, s.items, 3, 4, (g, y) => { t(`${g}.label`, y.label, { max: 6, es: false }); list(`${g}.ways`, y.ways, 3, 3, (h, z) => { t(`${h}.note`, z.note, { max: 22 }); if (!(z.happy >= 0 && z.happy <= y.people && z.thrown >= 0)) E(`${h}: want no more happy people than people`); }); if (new Set(y.ways?.map((z) => z.happy)).size !== 3) E(`${g}.ways: want one clear winner`); });
    if (new Set(s.items?.map((y) => y.ways.findIndex((z) => z.happy === Math.max(...y.ways.map((v) => v.happy))))).size !== 3) E(`${f}.show.items: want each of the three ways to win somewhere`);
  } else if (s?.kind === "feed") {
    list(`${f}.show.topics`, s.topics, 5, 5, (g, y) => { t(`${g}.label`, y.label, { max: 2, es: false }); if (!y.face) E(`${g}.face: missing`); });
    if (!(s.rounds >= 5 && s.rounds <= 8)) E(`${f}.show.rounds: want 5-8`);
  } else if (s?.kind === "pipes") {
    list(`${f}.show.nodes`, s.nodes, 5, 8, (g, y) => { t(`${g}.label`, y.label, { max: 4, es: false }); if (!Array.isArray(y.from) || y.from.some((k) => !(k >= 0 && k < s.nodes.indexOf(y)))) E(`${g}.from: only nodes that come before it`); });
    list(`${f}.show.filters`, s.filters, 2, 4, (g, y) => { t(`${g}.label`, y.label, { max: 6, es: false }); t(`${g}.note`, y.note, { max: 28 }); if (!s.nodes?.[y.at]) E(`${g}.at: no such node`); });
    if (s.nodes?.[s.mud]?.from.length !== 0) E(`${f}.show.mud: it comes in where nothing else does`);
  } else if (s?.kind === "curve") {
    if (!(s.known?.length >= 6 && s.known.length <= 10 && s.fresh?.length >= 5 && s.fresh.length <= 10) || String(s.bends?.slice(0, 2)) !== "0,1" || s.bends.length !== 3 || s.bends[2] !== s.known.length - 1) E(`${f}.show: want 6-10 known dots, 5-10 new ones, and three bends: 0, 1 and one that touches every dot`);
  } else if (s?.kind === "downhill") {
    if (!(s.start > 0 && s.start < 5 && s.strides?.length === 3) || !rising(s.strides)) E(`${f}.show: want a start between 0 and 5, and three rising strides`);
  } else if (s?.kind === "nights") {
    if (!(s.practice?.length >= 7 && s.practice.length <= 12 && s.exam?.length === s.practice.length && [...s.practice, ...s.exam].every((n) => n >= 40 && n <= 100)) || !rising(s.practice)) E(`${f}.show: want 7-12 nights, both marks from 40 to 100, and the practice one always rising`);
    else if (new Set(s.exam).size !== s.exam.length || s.exam.indexOf(Math.max(...s.exam)) >= s.exam.length - 2) E(`${f}.show.exam: the best night has to be a single one, and not among the last two`);
  } else if (s?.kind === "fences") {
    if (!(s.fences?.length >= 3 && s.fences.length <= 5 && s.sheep?.length >= 5 && s.others?.length >= 6)) E(`${f}.show: want 3-5 fences, 5 sheep and 6 wolves`);
    else if ([...s.sheep, ...s.others].some(([x, y]) => !(x > 2 && x < 98 && y > 2 && y < 68))) E(`${f}.show: every animal inside a field of 100 × 70`);
  } else if (s?.kind === "boost") {
    list(`${f}.show.questions`, s.questions, 2, 4, (g, y) => t(g, y, { max: 5, es: false }));
    list(`${f}.show.rows`, s.rows, 4, 6, (g, y) => { t(`${g}.label`, y.label, { max: 7, es: false }); if (!(y.value > 0) || y.has?.length !== s.questions?.length) E(`${g}: want a value and one yes or no per question`); });
    if (!(s.rate > 0 && s.rate <= 1 && s.enough > 0)) E(`${f}.show: want a rate from 0 to 1, and when it's close enough`);
  } else if (s?.kind === "clues") {
    list(`${f}.show.clues`, s.clues, 4, 7, (g, y) => { t(`${g}.label`, y.label, { max: 8, es: false }); t(`${g}.note`, y.note, { max: 28 }); if (!Number.isFinite(y.old) || !Number.isFinite(y.now)) E(`${g}: want what it adds before and now`); });
    if (!s.clues?.some((y) => y.old - y.now > 5) || !(s.clues.filter((y) => y.now > 0).length >= 2)) E(`${f}.show.clues: want one that comes too late, and two that help`);
  } else if (s?.kind === "umbrella") {
    list(`${f}.show.wets`, s.wets, 2, 3, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); if (!(y.cost >= 1)) E(`${g}.cost: want 1 or more`); });
    if (!(s.days?.length === 4 && s.days.every((d) => d.days === 10 && d.rain >= 0 && d.rain <= 10)) || !rising(s.days.map((d) => d.says))) E(`${f}.show.days: want four rising forecasts of 10 days each`);
  } else if (s?.kind === "duel") {
    list(`${f}.show.items`, s.items, 5, 5, (g, y) => t(g, y, { max: 4, es: false }));
  } else if (s?.kind === "shelf") {
    list(`${f}.show.items`, s.items, 4, 5, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); if (!(y.likes > 0 && y.likes <= 100)) E(`${g}.likes: from 1 to 100`); });
    if (s.seen?.length !== s.items?.length || !rising([...(s.seen ?? [])].reverse()) || !rising(s.items.map((y) => y.likes))) E(`${f}.show: want fewer eyes the lower the place, and the best one at the bottom`);
  } else if (s?.kind === "stalls") {
    list(`${f}.show.names`, s.names, 3, 3, (g, y) => t(g, y, { max: 4, es: false }));
    if (!(s.rates?.length === 3 && s.rates.every((r) => r > 0 && r < 1) && s.visits >= 15 && s.visits <= 25 && Number.isInteger(s.seed))) E(`${f}.show: want three rates, 15-25 visits and a whole seed`);
  } else if (s?.kind === "stencil") {
    list(`${f}.show.stencils`, s.stencils, 2, 4, (g, y) => { t(`${g}.label`, y.label, { max: 5, es: false }); t(`${g}.note`, y.note, { max: 28 }); if (!(y.cells?.length === 3 && y.cells.every((r) => r.length === 3))) E(`${g}.cells: want 3 × 3`); });
    if (!(s.drawing?.length >= 8 && s.drawing.length <= 14 && s.drawing.every((r) => /^[.#]+$/.test(r) && r.length === s.drawing[0].length))) E(`${f}.show.drawing: want 8-14 rows of "." and "#", all as wide`);
  } else if (s?.kind === "party") {
    list(`${f}.show.pairs`, s.pairs, 4, 4, (g, y) => { t(`${g}.text`, y.text, { max: 1, es: false }); if (!y.photo) E(`${g}.photo: missing`); });
    list(`${f}.show.asks`, s.asks, 2, 4, (g, y) => { t(`${g}.text`, y.text, { max: 5, es: false }); if (!(y.at >= 0 && y.at < 4)) E(`${g}.at: no such pair`); });
    if (s.start?.photos?.length !== 4 || s.start?.texts?.length !== 4 || !(s.rounds >= 4 && s.rounds <= 10)) E(`${f}.show: want a start for 4 photos and 4 texts, and 4-10 rounds`);
  } else if (s?.kind === "develop") {
    list(`${f}.show.drawings`, s.drawings, 2, 4, (g, y) => { t(`${g}.label`, y.label, { max: 2, es: false }); if (!(y.rows?.length === 10 && y.rows.every((r) => /^[.#]{10}$/.test(r)))) E(`${g}.rows: want 10 × 10 of "." and "#"`); });
    if (!(s.steps?.length >= 2 && s.steps.length <= 3 && s.steps[0] === 1) || !rising(s.steps) || !(s.seeds?.length >= 3)) E(`${f}.show: want 2-3 rising step counts from 1, and at least 3 seeds`);
  } else if (s?.kind === "odds") {
    if (!(s.rates?.length >= 2 && s.rates.length <= 4) || !rising(s.rates) || !s.rates.every((x) => x > 0 && x < 100)) E(`${f}.show.rates: want 2-4 rising percentages`);
    if (!(s.steps?.length >= 2 && s.steps.length <= 4) || !rising(s.steps) || !s.steps.every((x) => Number.isInteger(x) && x > 0)) E(`${f}.show.steps: want 2-4 rising counts`);
  } else if (s?.kind === "clock") {
    list(`${f}.show.tasks`, s.tasks, 2, 5, (g, y) => { t(`${g}.label`, y.label, { max: 4, es: false }); if (!(y.time > 0)) E(`${g}.time: want a number`); });
    if (!["s", "min"].includes(s.unit)) E(`${f}.show.unit: want "s" or "min"`);
    if (s.limit !== undefined && s.tasks?.filter((y) => y.time > s.limit).length !== 1) E(`${f}.show.limit: want it to cut exactly one task`);
  } else if (s?.kind === "vote") {
    list(`${f}.show.voters`, s.voters, 3, 5, (g, y) => t(g, y, { max: 3, es: false }));
    list(`${f}.show.cases`, s.cases, 4, 7, (g, y) => { t(`${g}.text`, y.text, { max: 10, es: false }); if (y.votes?.length !== s.voters?.length) E(`${g}.votes: want one per reviewer`); });
    if (!s.cases?.some((y) => y.bad) || s.cases.every((y) => y.bad)) E(`${f}.show.cases: want some bad and some fine`);
  } else if (s?.kind === "plugs") {
    for (const k of ["apps", "systems"]) list(`${f}.show.${k}`, s[k], 2, 6, (g, y) => t(g, y, { max: 2, es: false }));
    list(`${f}.show.sizes`, s.sizes, 2, 3, (g, y) => { if (!(y?.[0] >= 2 && y[0] <= s.apps?.length && y[1] >= 2 && y[1] <= s.systems?.length)) E(`${g}: bigger than the lists`); });
  } else if (s?.kind === "pick") {
    t(`${f}.show.q`, s.q, { max: 25 }); if (s.out) t(`${f}.show.out`, s.out, { max: 5, es: false });
    list(`${f}.show.options`, s.options, 2, 4, (g, y) => {
      t(`${g}.label`, y.label, { max: 6, es: false }); t(`${g}.note`, y.note, { max: 40 });
      if (!y.rows === !y.text) E(`${g}: want rows or text, one of the two`);
      if (y.text) t(`${g}.text`, y.text, { max: 45 });
      if (y.rows) list(`${g}.rows`, y.rows, 1, 5, (h, r) => {
        t(`${h}.label`, r.label, { max: 9, es: false });
        if (!(r.size >= 0 && r.size <= 100)) E(`${h}.size: want 0-100`);
        if (typeof r.value !== "string") t(`${h}.value`, r.value, { max: 6, es: false });
      });
    });
  } else if (s?.kind === "spans") {
    list(`${f}.show.frames`, s.frames, 2, 12, (g, y) => {
      const n = y.bars?.length ?? 0;
      if (!n || n > 6 || !y.bars.every(([p, q]) => p >= 0 && p < q && q <= s.max)) E(`${g}: want 1-6 bars [start, end] inside 0-${s.max}`);
      for (const k of [...(y.at ?? []), ...(y.mark ?? []), ...(y.out ?? [])]) if (!(k >= 0 && k < n)) E(`${g}: ${k} is not a bar`);
      if (y.now !== undefined && !(y.now >= 0 && y.now <= s.max)) E(`${g}: now is outside 0-${s.max}`);
      t(`${g}.note`, y.note, { max: 30 });
    });
  } else if (s?.kind === "frames") {
    if (s.shape !== undefined && !["chain", "tree", "chips"].includes(s.shape)) E(`${f}.show: unknown shape "${s.shape}"`);
    const most = { chain: 5, tree: 7, chips: 14 }[s.shape] ?? 10, least = s.shape === "chips" ? 1 : 2;
    if (s.tray) t(`${f}.show.tray`, s.tray, { max: 5, es: false });
    list(`${f}.show.frames`, s.frames, 2, 12, (g, y) => {
      const v = y.values ?? s.values, n = v?.length ?? 0, ok = (k) => k >= 0 && k < n && v[k] !== null;
      if (n < least || n > most) E(`${g}: want ${least}-${most} values`);
      if (s.shape !== "tree" && v?.includes(null)) E(`${g}: only a tree has empty places`);
      if ((y.from === undefined) !== (y.to === undefined) || (y.from !== undefined && !(y.from >= 0 && y.from <= y.to && y.to < n))) E(`${g}: the window is outside the row`);
      for (const k of [...(y.at ?? []), ...(y.out ?? []), ...(y.mark ?? []), ...(y.on ?? [])]) if (!ok(k)) E(`${g}: there is nothing at ${k}`);
      if (y.from !== undefined && (y.out ?? []).some((k) => k >= y.from && k <= y.to)) E(`${g}: an item that left can't be in the window`);
      if (y.arrows && (s.shape !== "chain" || y.arrows.length !== n - 1 || !y.arrows.every((x) => ["→", "←", ""].includes(x)))) E(`${g}: a chain of ${n} has ${n - 1} arrows ("→", "←" or "")`);
      if (y.items && !s.tray) E(`${g}: items need a tray with a name`);
      t(`${g}.note`, y.note, { max: 30 });
    });
  } else if (s?.kind === "code") {
    if (!LANGS.includes(s.lang) || typeof s.source !== "string" || !s.source.trim() || s.source.split("\n").length > 14) E(`${f}.show: code needs a known lang and at most 14 lines`);
    t(`${f}.show.title`, s.title, { max: 10, es: false });
  } else if (s) E(`${f}.show: unknown kind "${s.kind}"`);
  if (a) {
    t(`${f}.ask.q`, a.q, { max: 35 });
    list(`${f}.ask.options`, a.options, 2, 4, (g, y) => t(g, y, { max: 14, es: false }));
    if (!(Number.isInteger(a.answer) && a.options?.[a.answer])) E(`${f}.ask.answer must be the index of an option`);
    t(`${f}.ask.why`, a.why, { max: 40 });
  }
}

/** Validate one concept object. Returns {errors, warnings}. */
export function validateConcept(c, file, domains) {
  const errors = [], warnings = [];
  const E = (m) => errors.push(m), W = (m) => warnings.push(m);
  const ids = new Map();
  for (const d of domains) for (const id of d.concepts) ids.set(id, d.id);
  const base = path.basename(file || "", ".json");

  if (!c || typeof c !== "object") return { errors: ["not an object"], warnings };
  if (file && c.id !== base) E(`id "${c.id}" != filename "${base}"`);
  if (!ids.has(c.id)) E(`id "${c.id}" not in domains.json`);
  else if (ids.get(c.id) !== c.domain) E(`domain "${c.domain}" but domains.json puts it in "${ids.get(c.id)}"`);
  if (file && path.basename(path.dirname(file)) !== c.domain) E(`file is not under content/concepts/${c.domain}/`);
  if (!LEVELS.includes(c.level)) E(`level must be one of ${LEVELS}`);

  const isCase = c.domain === "design" || c.domain === "sysdesign";
  const t = (field, v, { min = 0, max = Infinity, req = true, es = true } = {}) => {
    if (v == null) { if (req) E(`${field} missing`); return; }
    if (typeof v !== "object" || typeof v.en !== "string" || typeof v.es !== "string") return E(`${field} must be {en, es} strings`);
    if (!v.en.trim() || !v.es.trim()) return E(`${field} has an empty language`);
    const n = words(v.en);
    if (n < min) E(`${field}: ${n} words < ${min}`);
    if (n > max) E(`${field}: ${n} words > ${max}`);
    if (es && n >= 12 && v.en.trim() === v.es.trim()) E(`${field}: es is identical to en`);
    if (es && !looksSpanish(v.es)) E(`${field}: es does not read as Spanish`);
    if (/\.show\b|\.ask\.options\b|\.title$/.test(field) && /`[^`]+`|\*\*|\[\[/.test(v.en + v.es)) E(`${field}: games, options and titles show plain text, so no backticks, ** or [[links]]`);
    for (const m of (v.en + " " + v.es).matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)) if (!ids.has(m[1])) E(`${field}: [[${m[1]}]] is not a concept id`);
  };
  const list = (field, arr, min, max, each) => {
    if (!Array.isArray(arr)) return E(`${field} must be an array`);
    if (arr.length < min || arr.length > max) E(`${field}: ${arr.length} items, want ${min}-${max}`);
    arr.forEach((x, i) => each(`${field}[${i}]`, x));
  };

  t("title", c.title, { min: 1, max: 10, es: false });
  list("aliases", c.aliases, 1, 12, (f, x) => { if (typeof x !== "string" || !x.trim()) E(`${f} must be a string`); });
  t("tldr", c.tldr, { min: 8, max: 45 });
  list("lesson", c.lesson, 3, 8, (f, x) => lessonStep(f, x, t, list, E));
  t("explain", c.explain, { min: 60, max: isCase ? 460 : 270 });
  // The page leads with these; `explain` is the folded "full explanation".
  if (c.keyPoints !== undefined || REQUIRE_KEY_POINTS) list("keyPoints", c.keyPoints, 3, 5, (f, x) => t(f, x, { min: 4, max: 20 }));
  t("example", c.example, { min: 25, max: 170 });
  t("whenToUse", c.whenToUse, { max: 55 });
  t("whenNotToUse", c.whenNotToUse, { max: 55 });
  list("pros", c.pros, 2, 5, (f, x) => t(f, x, { max: 40 }));
  list("cons", c.cons, 2, 5, (f, x) => t(f, x, { max: 40 }));
  list("numbers", c.numbers ?? [], 0, 6, (f, x) => t(f, x, { max: 45 }));
  list("pitfalls", c.pitfalls, 2, 5, (f, x) => t(f, x, { max: 45 }));
  list("interview", c.interview, 2, 4, (f, x) => { t(`${f}.q`, x?.q, { max: 40 }); t(`${f}.a`, x?.a, { min: 25, max: 150 }); });
  if (c.deepDive != null) list("deepDive", c.deepDive, 1, 7, (f, x) => { t(`${f}.title`, x?.title, { max: 10, es: false }); t(`${f}.body`, x?.body, { min: 20, max: 170 }); });
  list("related", c.related, 2, 7, (f, x) => { if (!ids.has(x)) E(`${f}: "${x}" is not a concept id`); if (x === c.id) E(`${f}: self-reference`); });
  list("sources", c.sources, 1, 5, (f, x) => {
    if (!x || typeof x.title !== "string" || !/^https?:\/\/\S+$/.test(x.url || "")) E(`${f} needs {title, url}`);
  });

  if (c.diagram == null) W("no diagram");
  else {
    if (typeof c.diagram.code !== "string" || !/^(flowchart|graph|sequenceDiagram|stateDiagram|classDiagram|erDiagram|timeline|quadrantChart|xychart|mindmap)/.test(c.diagram.code.trim())) E("diagram.code must be a mermaid diagram");
    if (/\b(style|classDef|click)\b\s/.test(c.diagram.code)) E("diagram: no style/classDef/click");
    if (/[[({]"\s*"[\])}]/.test(c.diagram.code)) E("diagram: a box with no text (the walkthrough reads every box)");
    t("diagram.caption", c.diagram.caption, { max: 40 });
  }
  if (c.code != null) {
    if (!LANGS.includes(c.code.lang)) E(`code.lang must be one of ${LANGS}`);
    if (typeof c.code.source !== "string" || !c.code.source.trim()) E("code.source missing");
    else if (c.code.source.split("\n").length > 40) E(`code.source: ${c.code.source.split("\n").length} lines > 40`);
    t("code.title", c.code.title, { max: 14, es: false });
  }
  const known = new Set(["id","domain","level","title","aliases","tldr","lesson","explain","keyPoints","diagram","code","example","deepDive","pros","cons","whenToUse","whenNotToUse","numbers","pitfalls","interview","related","sources"]);
  for (const k of Object.keys(c)) if (!known.has(k)) E(`unknown field "${k}"`);
  return { errors, warnings };
}

/** Launch Chromium: default Playwright browser, else the preinstalled one (cloud containers). */
export async function launchBrowser() {
  const { chromium } = await import("playwright");
  try { return await chromium.launch(); }
  catch { return await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || "/opt/pw-browsers/chromium", args: ["--headless", "--no-sandbox"] }); }
}

import crypto from "node:crypto";
/** Bump when the diagram theme changes so every SVG re-renders. */
export const DIAGRAM_THEME_VERSION = "6"; // 6: Inter labels (look.md); 5: kinds, colors and emoji stickers (tools/render-diagrams.mjs)
export const DIAGRAMS = path.join(CONTENT, "diagrams");
export function diagramHash(code) {
  return crypto.createHash("sha1").update(DIAGRAM_THEME_VERSION + "\n" + code).digest("hex").slice(0, 12);
}
/** The top-to-bottom twin of a left-to-right flowchart (shown on phones), or null. */
const SIDEWAYS = /^(\s*(?:flowchart|graph))\s+(?:LR|RL)\b/;
export const narrowCode = (code) => SIDEWAYS.test(code) ? code.replace(SIDEWAYS, "$1 TB") : null;
export function readDiagramHash(file) {
  if (!fs.existsSync(file)) return null;
  const m = fs.readFileSync(file, "utf8").match(/^<!-- h:([0-9a-f]+) -->/);
  return m ? m[1] : null;
}

/* ---------------------------------------------------------------- exercises
 * content/exercises/<domain>/<concept>.json = { concept, items: [...] }. Every item is graded
 * deterministically in the browser (no LLM). Option order is shuffled at render, so the authored
 * index of the correct answer carries no signal; the length check below guards the other classic
 * tell (the correct option being visibly the longest/most qualified one). */
export const EXERCISE_TYPES = ["mcq", "multi", "order", "match", "numeric", "code"];
export const EXERCISES = path.join(CONTENT, "exercises");

export function listExerciseFiles() {
  if (!fs.existsSync(EXERCISES)) return [];
  const out = [];
  for (const d of fs.readdirSync(EXERCISES)) {
    const sub = path.join(EXERCISES, d);
    if (!fs.statSync(sub).isDirectory()) continue;
    for (const f of fs.readdirSync(sub)) if (f.endsWith(".json") && !f.startsWith("_")) out.push(path.join(sub, f));
  }
  return out.sort();
}

const optLen = (o) => (typeof o.text === "string" ? o.text : o.text?.en ?? "").length;

export function validateExercises(x, file, domains) {
  const errors = [], warnings = [];
  const E = (m) => errors.push(m), W = (m) => warnings.push(m);
  const ids = new Map();
  for (const d of domains) for (const id of d.concepts) ids.set(id, d.id);
  const base = path.basename(file || "", ".json");
  if (!x || typeof x !== "object") return { errors: ["not an object"], warnings };
  if (file && x.concept !== base) E(`concept "${x.concept}" != filename "${base}"`);
  if (!ids.has(x.concept)) E(`concept "${x.concept}" not in domains.json`);
  else if (file && path.basename(path.dirname(file)) !== ids.get(x.concept)) E(`file must live under content/exercises/${ids.get(x.concept)}/`);
  if (!Array.isArray(x.items) || x.items.length < 2 || x.items.length > 6) E("items: want 2-6");
  const t = (f, v, { min = 1, max = Infinity } = {}) => {
    if (!v || typeof v.en !== "string" || typeof v.es !== "string" || !v.en.trim() || !v.es.trim()) return E(`${f} must be {en, es}`);
    const n = words(v.en);
    if (n < min) E(`${f}: ${n} words < ${min}`);
    if (n > max) E(`${f}: ${n} words > ${max}`);
    if (n >= 10 && v.en.trim() === v.es.trim()) E(`${f}: es is identical to en`);
    if (n >= 8 && !looksSpanish(v.es)) E(`${f}: es does not read as Spanish`);
    for (const m of (v.en + " " + v.es).matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)) if (!ids.has(m[1])) E(`${f}: [[${m[1]}]] is not a concept id`);
  };
  const seen = new Set();
  (x.items || []).forEach((it, i) => {
    const f = `items[${i}]`;
    if (typeof it.id !== "string" || !it.id.startsWith(`${x.concept}.`)) E(`${f}.id must start with "${x.concept}."`);
    else if (seen.has(it.id)) E(`${f}.id duplicated`); else seen.add(it.id);
    if (!EXERCISE_TYPES.includes(it.type)) return E(`${f}.type must be one of ${EXERCISE_TYPES}`);
    t(`${f}.prompt`, it.prompt, { min: 4, max: 70 });
    t(`${f}.explain`, it.explain, { min: 10, max: 100 });
    const opts = (n0, n1, codeText = false) => {
      if (!Array.isArray(it.options) || it.options.length < n0 || it.options.length > n1) return E(`${f}.options: want ${n0}-${n1}`);
      const texts = new Set();
      it.options.forEach((o, j) => {
        if (codeText) { if (typeof o.text !== "string" || !o.text.trim()) E(`${f}.options[${j}].text must be a code string`); }
        else t(`${f}.options[${j}].text`, o.text, { max: 40 });
        if (o.why != null) t(`${f}.options[${j}].why`, o.why, { max: 45 });
        const key = typeof o.text === "string" ? o.text : o.text?.en;
        if (texts.has(key)) E(`${f}.options[${j}] duplicates another option`); texts.add(key);
      });
    };
    if (it.type === "mcq" || it.type === "code") {
      opts(3, 5, it.type === "code");
      if (!Number.isInteger(it.answer) || it.answer < 0 || it.answer >= (it.options?.length ?? 0)) E(`${f}.answer out of range`);
      else {
        const lens = it.options.map(optLen), right = lens[it.answer], others = lens.filter((_, j) => j !== it.answer);
        if (others.length && right > 1.6 * Math.max(...others)) W(`${f}: correct option is much longer than every distractor (a tell)`);
      }
      if (it.type === "code") {
        if (typeof it.lang !== "string" || !LANGS.includes(it.lang)) E(`${f}.lang must be one of ${LANGS}`);
        if (typeof it.code !== "string" || (it.code.match(/____/g) || []).length !== 1) E(`${f}.code must contain exactly one ____ gap`);
        else if (it.code.split("\n").length > 22) E(`${f}.code: keep it under 22 lines`);
      }
    }
    if (it.type === "multi") {
      opts(4, 6);
      const a = it.answers;
      if (!Array.isArray(a) || a.length < 2 || new Set(a).size !== a.length || a.some((k) => !Number.isInteger(k) || k < 0 || k >= (it.options?.length ?? 0))) E(`${f}.answers: want ≥2 distinct valid indexes`);
      else if (a.length === it.options.length) E(`${f}.answers: not every option can be correct`);
    }
    if (it.type === "order") {
      if (!Array.isArray(it.steps) || it.steps.length < 3 || it.steps.length > 7) E(`${f}.steps: want 3-7, in the correct order`);
      else it.steps.forEach((s, j) => t(`${f}.steps[${j}]`, s, { max: 22 }));
    }
    if (it.type === "match") {
      // 2 pairs is solvable by elimination after one guess: always ≥ 3, prefer 4.
      if (!Array.isArray(it.pairs) || it.pairs.length < 3 || it.pairs.length > 5) E(`${f}.pairs: want 3-5`);
      else it.pairs.forEach((p, j) => { t(`${f}.pairs[${j}].left`, p.left, { max: 10 }); t(`${f}.pairs[${j}].right`, p.right, { max: 26 }); });
    }
    if (it.type === "numeric") {
      if (typeof it.answer !== "number" || !Number.isFinite(it.answer) || it.answer <= 0) E(`${f}.answer must be a positive number`);
      if (typeof it.tolerance !== "number" || it.tolerance <= 0 || it.tolerance > 0.5) E(`${f}.tolerance: relative, in (0, 0.5]`);
      if (it.unit != null && typeof it.unit !== "string") E(`${f}.unit must be a string`);
    }
    const known = new Set(["id", "type", "prompt", "explain", "options", "answer", "answers", "steps", "pairs", "tolerance", "unit", "lang", "code"]);
    for (const k of Object.keys(it)) if (!known.has(k)) E(`${f}: unknown field "${k}"`);
  });
  return { errors, warnings };
}


/* ------------------------------------------------------------------ coding problems
 * content/problems/<id>.json: an original problem for a coding pattern, run in the browser with
 * Pyodide. tools/check-problems.mjs runs every reference solution (must pass) and starter (must
 * fail) with the same harness the learner gets. */
export const PROBLEM_COMPARE = ["exact", "unordered", "unordered-nested", "float"];
export function validateProblem(p, ids) {
  const errors = [];
  const E = (m) => errors.push(m);
  const both = (f, v, min, max) => {
    if (!v || typeof v.en !== "string" || typeof v.es !== "string") return E(`${f}: needs en and es`);
    const n = words(v.en);
    if (n < min || n > max) E(`${f}: ${n} words, want ${min}-${max}`);
    if (v.en.trim() === v.es.trim() && n > 3) E(`${f}: es is identical to en`);
  };
  if (!/^[a-z0-9-]+$/.test(p.id ?? "")) E("id must be kebab-case");
  if (!ids.has(p.concept)) E(`concept "${p.concept}" is not a concept id`);
  if (!["easy", "medium", "hard"].includes(p.difficulty)) E("difficulty must be easy, medium or hard");
  both("title", p.title, 1, 8);
  const KINDS = ["levels", "debug", "ai-review"];
  if (p.kind !== undefined && !KINDS.includes(p.kind)) E(`kind must be one of ${KINDS.join(", ")}`);
  // A bug report or an assistant's brief needs more words than a puzzle; levels prompt each step.
  both("prompt", p.prompt, 15, p.kind === "debug" || p.kind === "ai-review" ? 230 : 180);
  both("explain", p.explain, 12, 90);
  if (!/^[a-z_][a-z0-9_]*$/.test(p.fn ?? "")) E("fn must be a Python identifier");
  for (const k of ["starter", "solution"]) if (typeof p[k] !== "string" || !p[k].includes(`def ${p.fn}(`)) E(`${k} must define def ${p.fn}(`);
  if (!Array.isArray(p.tests) || p.tests.length < 6 || p.tests.length > 20) E("tests: want 6-20");
  else {
    p.tests.forEach((t, i) => { if (!Array.isArray(t.args) || !("expected" in t)) E(`tests[${i}]: needs args[] and expected`); });
    const vis = p.tests.filter((t) => t.visible).length;
    if (p.kind === "levels") {
      // Coding that grows: 3-4 levels, each with its own tests (one visible at least); a level's
      // tests keep running at the next level, so a later change can't break an earlier one.
      const L = Array.isArray(p.levels) ? p.levels.length : 0;
      if (L < 3 || L > 4) E("levels: want 3-4");
      (p.levels ?? []).forEach((l, i) => { both(`levels[${i}].title`, l.title, 1, 8); both(`levels[${i}].prompt`, l.prompt, 10, 140); });
      p.tests.forEach((t, i) => { if (!Number.isInteger(t.level) || t.level < 1 || t.level > L) E(`tests[${i}]: level must be 1-${L}`); });
      for (let k = 1; k <= L; k++) {
        const of = p.tests.filter((t) => t.level === k);
        if (of.length < 2) E(`level ${k}: want at least 2 tests`);
        if (!of.some((t) => t.visible)) E(`level ${k}: want a visible test`);
      }
    } else {
      if (p.levels !== undefined) E("levels: only with kind \"levels\"");
      if (p.tests.some((t) => t.level !== undefined)) E("tests: level only with kind \"levels\"");
      if (vis < 2 || vis > 4) E(`tests: ${vis} visible, want 2-4 (the rest are hidden checks)`);
    }
    if (p.kind === "debug" && String(p.starter ?? "").split("\n").length < 30) E("debug: the starter is the unfamiliar code, want 30+ lines");
    // The levels' final solution stays readable in an interview: 60 code lines of yours (no blanks,
    // comments or the provided driver).
    if (p.kind === "levels" && p.perf) E("levels: no perf block (the large input would face every level's code)");
    if (p.kind === "levels") { const n = String(p.solution ?? "").split(/^# --- provided/m)[0].split("\n").filter((l) => l.trim() && !l.trim().startsWith("#")).length; if (n > 60) E(`levels: solution has ${n} code lines, want at most 60`); }
  }
  if (!PROBLEM_COMPARE.includes(p.compare ?? "exact")) E(`compare must be one of ${PROBLEM_COMPARE}`);
  if (!Array.isArray(p.hints) || p.hints.length < 1 || p.hints.length > 3) E("hints: want 1-3");
  else p.hints.forEach((h, i) => both(`hints[${i}]`, h, 4, 40));
  if (!p.complexity?.time || !p.complexity?.space) E("complexity needs time and space");
  if (p.perf !== undefined) {
    const q = p.perf;
    if (typeof q.gen !== "string" || !q.gen.includes("def gen(")) E("perf.gen must define def gen(): returning the args list");
    if (typeof q.naive !== "string" || !q.naive.includes(`def ${p.fn}(`)) E(`perf.naive must define def ${p.fn}( (a correct but slow solution)`);
    if (!Number.isInteger(q.limitMs) || q.limitMs < 50 || q.limitMs > 2000) E("perf.limitMs: an integer, 50-2000");
    if (!/^[0-9a-f]{16}$/.test(q.sha ?? "")) E("perf.sha: run node tools/check-problems.mjs --write-sha <file>");
    both("perf.size", q.size, 1, 6);
    for (const k of Object.keys(q)) if (!["gen", "naive", "limitMs", "sha", "size"].includes(k)) E(`perf: unknown field "${k}"`);
  }
  const known = new Set(["id", "concept", "difficulty", "title", "prompt", "fn", "starter", "tests", "compare", "hints", "solution", "complexity", "explain", "perf", "kind", "levels"]);
  for (const k of Object.keys(p)) if (!known.has(k)) E(`unknown field "${k}"`);
  return errors;
}

export function listProblemFiles() {
  const dir = path.join(CONTENT, "problems");
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => path.join(dir, f)) : [];
}

/* Code step by step (content/cells/<concept>.json): small cells that run, before the blank page. */
export const CELLS = path.join(CONTENT, "cells");
export const listCellFiles = () => (fs.existsSync(CELLS) ? fs.readdirSync(CELLS).filter((f) => f.endsWith(".json")).map((f) => path.join(CELLS, f)) : []);

/** A text or a code that may be one for both languages or one per language. */
export const inLang = (x, l) => (typeof x === "string" ? x : x?.[l]);

export function validateCells(c, conceptIds, problems) {
  const errors = [];
  const E = (m) => errors.push(m);
  const words = (x) => x.trim().split(/\s+/).length;
  const both = (x, what, most) => { for (const l of ["en", "es"]) { if (!x?.[l]?.trim()) E(`${what}.${l} is missing`); else if (words(x[l]) > most) E(`${what}.${l}: ${words(x[l])} words, ${most} at most`); } };
  const only = (x, keys, what) => { for (const k of Object.keys(x)) if (!keys.includes(k)) E(`${what}: unknown field "${k}"`); };
  only(c, ["concept", "problem", "llm", "cells", "yours"], "file");
  if (!conceptIds.has(c.concept)) E(`unknown concept ${c.concept}`);
  const p = problems.get(c.problem);
  if (!p) E(`unknown problem ${c.problem}`); else if (p.concept !== c.concept || p.kind) E("problem must be a plain problem of this concept");
  both(c.yours?.title, "yours.title", 6); both(c.yours?.body, "yours.body", 35);
  if (!Array.isArray(c.cells) || c.cells.length < 3 || c.cells.length > 7) { E("3 to 7 cells"); return errors; }
  // What an example model answers, in order, one per call (only where the cells talk to a model).
  const replies = (x, what) => {
    if (!c.llm) { if (x !== undefined) E(`${what}.replies: only with "llm": true`); return; }
    if (!Array.isArray(x) || !x.length) { E(`${what}.replies: one per call to the model`); return; }
    for (const r of x) if (!inLang(r.text, "en") || !inLang(r.text, "es") || !(r.in > 0) || !(r.out > 0) || !["stop", "length", undefined].includes(r.stop)) E(`${what}.replies: text, in, out and, if it was cut, stop: "length"`);
  };
  c.cells.forEach((x, i) => {
    const at = `cells[${i}]`;
    only(x, ["title", "body", "code", "say", "replies", "swaps", "gap", "watch"], at);
    both(x.title, `${at}.title`, 7); both(x.body, `${at}.body`, 35);
    if (!inLang(x.code, "en")?.trim() || !inLang(x.code, "es")?.trim()) { E(`${at}.code is missing`); return; }
    if (typeof x.code !== "string" && !c.llm) E(`${at}.code: one code for both languages, unless it writes to a model`);
    const langs = typeof x.code === "string" ? ["en"] : ["en", "es"], lines = inLang(x.code, "en").split("\n");
    for (const l of langs) {
      // A cell is a mouthful: what the learner reads before pressing Run. The whole function comes last, replayed.
      const rows = inLang(x.code, l).split("\n");
      if (rows.length > (x.watch ? 14 : 8)) E(`${at}.code: ${rows.length} lines, ${x.watch ? 14 : 8} at most`);
      for (const r of rows) if (r.length > 36) E(`${at}.code: "${r.trim().slice(0, 20)}…" has ${r.length} characters; a phone shows 36`);
      if (x.gap && inLang(x.code, l).split("____").length !== 2) E(`${at}.code needs one ____`);
      for (const [k, w] of (x.swaps ?? []).entries()) if (inLang(x.code, l).split(inLang(w.from, l)).length !== 2) E(`${at}.swaps[${k}].from must appear once in the code`);
    }
    if ([x.gap, x.watch].filter(Boolean).length > 1) E(`${at}: a gap or a watch, not both`);
    if (x.gap) {
      if (!(x.gap.options?.length >= 2 && x.gap.options.length <= 4)) E(`${at}.gap needs 2 to 4 options`);
      if (!x.gap.options?.[x.gap.answer]) E(`${at}.gap.answer is not an option`);
      x.gap.options?.forEach((o, k) => { if (!o.code) E(`${at}.gap.options[${k}].code is missing`); both(o.say, `${at}.gap.options[${k}].say`, 35); replies(o.replies, `${at}.gap.options[${k}]`); });
      if (x.swaps || x.say || x.replies) E(`${at}: each option of a gap has its own words`);
    } else if (x.watch) {
      if (!x.watch.fn || !Array.isArray(x.watch.args)) E(`${at}.watch needs fn and args`);
      for (const [n, l] of Object.entries(x.watch.lines ?? {})) { if (!lines[n - 1]) E(`${at}.watch.lines: there is no line ${n}`); both(l.say, `${at}.watch.lines.${n}.say`, 20); if (l.end) both(l.end, `${at}.watch.lines.${n}.end`, 20); }
      if (x.swaps || x.say || x.replies || typeof x.code !== "string") E(`${at}: a watch says it line by line, with one code and no model`);
    } else {
      if (inLang(x.code, "en").includes("____")) E(`${at}: ____ needs a gap`);
      both(x.say, `${at}.say`, 35); replies(x.replies, at);
      for (const [k, w] of (x.swaps ?? []).entries()) { both(w.say, `${at}.swaps[${k}].say`, 35); replies(w.replies, `${at}.swaps[${k}]`); }
    }
  });
  if (!c.cells.some((x) => x.gap)) E("at least one cell with a gap");
  if (!c.cells.at(-1).watch) E("the last cell is the whole function, replayed (watch)");
  return errors;
}

/* Projects (content/projects/<id>.json): one real build per path phase, plus role projects
   (`role`: a role id) for roles no phase project fits, with milestones that say when they are done. Facts stay in the concepts each milestone names; a project adds none. */
export function listProjectFiles() {
  const dir = path.join(CONTENT, "projects");
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => path.join(dir, f)) : [];
}

export function validateProject(p, conceptIds, phaseIds, file, roleIds) {
  const errors = [];
  const E = (m) => errors.push(m);
  const both = (x, what) => { if (!x?.en?.trim() || !x?.es?.trim()) E(`${what} needs en and es`); };
  if (!/^[a-z0-9-]+$/.test(p.id ?? "")) E("id must be kebab-case");
  if (file && path.basename(file, ".json") !== p.id) E(`file name must be ${p.id}.json`);
  if (!phaseIds.has(p.phase)) E(`unknown phase "${p.phase}"`);
  if (p.role !== undefined && roleIds && !roleIds.has(p.role)) E(`unknown role "${p.role}"`);
  for (const k of ["title", "pitch", "why", "story"]) both(p[k], k);
  if (!Array.isArray(p.milestones) || p.milestones.length < 3 || p.milestones.length > 8) E("needs 3–8 milestones");
  for (const [i, m] of (p.milestones ?? []).entries()) {
    both(m.title, `milestone ${i + 1} title`);
    both(m.done, `milestone ${i + 1} "done when"`);
    if (!m.concepts?.length) E(`milestone ${i + 1} names no concept`);
    for (const c of m.concepts ?? []) if (!conceptIds.has(c)) E(`milestone ${i + 1}: unknown concept "${c}"`);
  }
  for (const k of ["deliverables", "stretch"]) {
    if (!Array.isArray(p[k]) || !p[k].length) E(`needs ${k}`);
    for (const [i, x] of (p[k] ?? []).entries()) both(x, `${k} ${i + 1}`);
  }
  const known = new Set(["id", "phase", "title", "pitch", "why", "milestones", "deliverables", "stretch", "story", "role"]);
  for (const k of Object.keys(p)) if (!known.has(k)) E(`unknown field "${k}"`);
  return errors;
}

/* Roles (content/roles/*.json): a job and its interview loop, from dated postings and hiring
   pages (docs/specs/roles.md). Practices come from content/practices.json. */
export const ROLE_STAGES = ["screen", "coding", "coding-ai", "levels", "debugging", "take-home", "written", "system-design", "ml-design", "design-review", "decomposition", "customer", "deep-dive", "behavioral", "values", "trial"];
export const ROLE_STRENGTH = ["official", "guide", "reported", "typical"];
export const ROLE_LEVELS = ["senior", "staff", "principal"];

export function listRoleFiles() {
  const dir = path.join(CONTENT, "roles");
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => path.join(dir, f)) : [];
}

export function loadPractices() {
  const f = path.join(CONTENT, "practices.json");
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : [];
}

export function validatePractices(list) {
  const errors = [], seen = new Set();
  for (const p of list) {
    if (!/^[a-z0-9-]+$/.test(p.id ?? "")) errors.push(`practice id "${p.id}" must be kebab-case`);
    if (seen.has(p.id)) errors.push(`practice "${p.id}" is listed twice`);
    seen.add(p.id);
    if (typeof p.route !== "string" || p.route.startsWith("/") || !/\/(#[a-z-]+)?$/.test(p.route)) errors.push(`practice ${p.id}: route must be relative and end in / (or /#anchor)`);
    for (const k of ["title", "sub"]) if (!p[k]?.en?.trim() || !p[k]?.es?.trim()) errors.push(`practice ${p.id}: ${k} needs en and es`);
  }
  return errors;
}

const isoDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s ?? "") && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));

export function validateRole(r, { conceptIds, caseIds, projectIds, practiceIds, today = new Date().toISOString().slice(0, 10) }, file) {
  const errors = [];
  const E = (m) => errors.push(m);
  const both = (x, what, min = 1, max = 400) => {
    if (!x?.en?.trim() || !x?.es?.trim()) return E(`${what} needs en and es`);
    const n = words(x.en);
    if (n < min || n > max) E(`${what}: ${n} words, want ${min}-${max}`);
  };
  const dated = (d, what) => { if (!isoDay(d)) E(`${what}: checked must be YYYY-MM-DD`); else if (d > today) E(`${what}: checked ${d} is in the future`); };
  if (!/^[a-z0-9-]+$/.test(r.id ?? "")) E("id must be kebab-case");
  if (file && path.basename(file, ".json") !== r.id) E(`file name must be ${r.id}.json`);
  both(r.title, "title", 1, 8);
  both(r.summary, "summary", 15, 70);
  for (const l of ROLE_LEVELS) both(r.levels?.[l], `levels.${l}`, 8, 60);
  for (const k of Object.keys(r.levels ?? {})) if (!ROLE_LEVELS.includes(k)) E(`levels: unknown level "${k}"`);

  const skills = Array.isArray(r.skills) ? r.skills : [];
  if (skills.length < 5 || skills.length > 10) E("needs 5–10 skills");
  if (skills.filter((s) => s.weight === "core").length < 3) E("needs at least 3 core skills");
  const sid = new Set();
  for (const s of skills) {
    const at = `skill ${s.id}`;
    if (!/^[a-z0-9-]+$/.test(s.id ?? "")) E(`skill id "${s.id}" must be kebab-case`);
    if (sid.has(s.id)) E(`${at}: duplicate id`);
    sid.add(s.id);
    both(s.title, `${at} title`, 1, 8);
    both(s.evidence, `${at} evidence`, 2, 30);
    if (!["core", "plus"].includes(s.weight)) E(`${at}: weight must be core or plus`);
    if (!Array.isArray(s.concepts) || s.concepts.length < 2 || s.concepts.length > 12) E(`${at}: needs 2–12 concepts`);
    for (const c of s.concepts ?? []) if (!conceptIds.has(c)) E(`${at}: unknown concept "${c}"`);
    for (const p of s.projects ?? []) if (!projectIds.has(p)) E(`${at}: unknown project "${p}"`);
    for (const k of Object.keys(s)) if (!["id", "title", "weight", "evidence", "concepts", "projects"].includes(k)) E(`${at}: unknown field "${k}"`);
  }

  const loop = Array.isArray(r.loop) ? r.loop : [];
  if (loop.length < 4 || loop.length > 10) E("loop needs 4–10 stages");
  for (const [i, st] of loop.entries()) {
    const at = `loop[${i}]`;
    if (!ROLE_STAGES.includes(st.stage)) E(`${at}: stage must be one of ${ROLE_STAGES.join(", ")}`);
    both(st.title, `${at} title`, 1, 10);
    both(st.format, `${at} format`, 1, 16);
    both(st.graded, `${at} graded`, 3, 30);
    if (!practiceIds.has(st.practice)) E(`${at}: unknown practice "${st.practice}" (content/practices.json)`);
    if (st.case !== undefined && !caseIds.has(st.case)) E(`${at}: case "${st.case}" is not a design case`);
    if (st.from !== undefined && !["staff", "principal"].includes(st.from)) E(`${at}: from must be staff or principal`);
    if (!ROLE_STRENGTH.includes(st.strength)) E(`${at}: strength must be one of ${ROLE_STRENGTH.join(", ")}`);
    for (const k of Object.keys(st)) if (!["stage", "title", "format", "graded", "practice", "case", "from", "strength"].includes(k)) E(`${at}: unknown field "${k}"`);
  }

  const ex = Array.isArray(r.examples) ? r.examples : [];
  if (ex.length < 3 || ex.length > 8) E("needs 3–8 examples");
  for (const [i, x] of ex.entries()) {
    const at = `examples[${i}]`;
    if (!x.company?.trim() || !x.title?.trim()) E(`${at}: needs company and title`);
    if (!/^https:\/\//.test(x.url ?? "")) E(`${at}: url must be https`);
    dated(x.checked, at);
    if (!["company", "mirror"].includes(x.source)) E(`${at}: source must be company (its own job board) or mirror`);
    if (x.ai !== undefined && !["allowed", "banned", "assisted-round", "unknown"].includes(x.ai)) E(`${at}: ai must be allowed, banned, assisted-round or unknown`);
    both(x.note, `${at} note`, 3, 40);
    for (const k of Object.keys(x)) if (!["company", "title", "url", "checked", "source", "ai", "note"].includes(k)) E(`${at}: unknown field "${k}"`);
  }
  const src = Array.isArray(r.sources) ? r.sources : [];
  if (src.length < 1 || src.length > 10) E("needs 1–10 sources");
  for (const [i, s] of src.entries()) {
    if (!s.title?.trim() || !/^https:\/\//.test(s.url ?? "")) E(`sources[${i}]: needs title and an https url`);
    dated(s.checked, `sources[${i}]`);
  }
  for (const k of Object.keys(r)) if (!["id", "title", "summary", "levels", "skills", "loop", "examples", "sources"].includes(k)) E(`unknown field "${k}"`);
  return errors;
}

/* Drills (content/drills/*.json): the written and spoken stages of a loop — project deep dive,
   decomposing a vague brief (and the customer roleplay), reviewing a design doc, a take-home
   README, written and async answers. Graded by the learner against a rubric, with a reference. */
export const DRILL_KINDS = ["deep-dive", "decomposition", "design-review", "take-home", "written", "async"];
/** The practice (content/practices.json) each kind of drill rehearses. */
export const DRILL_PRACTICE = { "deep-dive": "deep-dive", decomposition: "decomposition", "design-review": "design-review", "take-home": "take-home", written: "written", async: "written" };

export function listDrillFiles() {
  const dir = path.join(CONTENT, "drills");
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => path.join(dir, f)) : [];
}

export function validateDrill(d, conceptIds, file) {
  const errors = [];
  const E = (m) => errors.push(m);
  const both = (x, what, min, max) => {
    if (!x || typeof x.en !== "string" || typeof x.es !== "string" || !x.en.trim() || !x.es.trim()) return E(`${what} needs en and es`);
    const n = words(x.en);
    if (n < min || n > max) E(`${what}: ${n} words, want ${min}-${max}`);
    if (x.en.trim() === x.es.trim() && n > 3) E(`${what}: es is identical to en`);
  };
  if (!/^[a-z0-9-]+$/.test(d.id ?? "")) E("id must be kebab-case");
  if (file && path.basename(file, ".json") !== d.id) E(`file name must be ${d.id}.json`);
  if (!DRILL_KINDS.includes(d.kind)) E(`kind must be one of ${DRILL_KINDS.join(", ")}`);
  both(d.title, "title", 1, 10);
  // A design review's brief is the design doc itself; everything else is a short brief.
  both(d.brief, "brief", 20, d.kind === "design-review" ? 650 : 260);
  if (!Number.isInteger(d.minutes) || d.minutes < 5 || d.minutes > 90) E("minutes: an integer, 5-90");
  const fields = Array.isArray(d.fields) ? d.fields : [];
  if (fields.length < 1 || fields.length > 8) E("fields: want 1-8");
  const fid = new Set();
  for (const [i, f] of fields.entries()) {
    if (!/^[a-z0-9-]+$/.test(f.id ?? "") || fid.has(f.id)) E(`fields[${i}]: id must be kebab-case and unique`);
    fid.add(f.id);
    both(f.label, `fields[${i}].label`, 1, 10);
    both(f.hint, `fields[${i}].hint`, 4, 45);
    if (f.words !== undefined && !(Array.isArray(f.words) && f.words.length === 2 && f.words[0] >= 0 && f.words[1] > f.words[0])) E(`fields[${i}].words: [min, max]`);
  }
  const fu = d.followUps ?? [];
  if (["deep-dive", "decomposition", "design-review"].includes(d.kind) && (fu.length < 3 || fu.length > 8)) E("followUps: want 3-8 (the interviewer's push-back)");
  fu.forEach((q, i) => both(q, `followUps[${i}]`, 4, 45));
  const rubric = Array.isArray(d.rubric) ? d.rubric : [];
  if (rubric.length < 3 || rubric.length > 6) E("rubric: want 3-6 dimensions");
  for (const [i, r] of rubric.entries()) {
    both(r.title, `rubric[${i}].title`, 1, 6);
    both(r.strong, `rubric[${i}].strong`, 5, 40);
    both(r.weak, `rubric[${i}].weak`, 5, 40);
  }
  both(d.reference, "reference", 40, 420);
  if (!Array.isArray(d.concepts) || d.concepts.length < 1 || d.concepts.length > 5) E("concepts: want 1-5");
  for (const c of d.concepts ?? []) if (!conceptIds.has(c)) E(`unknown concept "${c}"`);
  for (const [i, s] of (d.sources ?? []).entries()) if (!s.title || !/^https:\/\//.test(s.url ?? "")) E(`sources[${i}]: needs title and an https url`);
  const known = new Set(["id", "kind", "title", "brief", "minutes", "fields", "followUps", "rubric", "reference", "concepts", "sources"]);
  for (const k of Object.keys(d)) if (!known.has(k)) E(`unknown field "${k}"`);
  return errors;
}

/* The story (content/series.json, docs/specs/story.md): Recado, one episode per module of the path,
   in its order. Lines are short because they are read one tap at a time on a phone. */
export function validateSeries(s, phases) {
  const errors = [];
  const E = (m) => errors.push(m);
  const both = (x, what, max) => {
    if (!x?.en?.trim() || !x?.es?.trim()) return E(`${what} needs en and es`);
    for (const l of ["en", "es"]) if (words(x[l]) > max) E(`${what}: ${words(x[l])} words in ${l}, want ${max} at most`);
    if (x.en.trim() === x.es.trim() && words(x.en) > 3) E(`${what}: es is identical to en`);
  };
  const who = (x, what, speaker) => { if (![...PEOPLE, "pio"].includes(x) && !(speaker && x === "you")) E(`${what}: nobody is called "${x}" (tools/art-lib.mjs)`); };
  const line = (l, what, max = 30) => {
    who(l?.who, what, true);
    if (l?.mood !== undefined && !MOODS.includes(l.mood)) E(`${what}: mood must be one of ${MOODS.join(", ")}`);
    both(l?.say, what, max);
  };
  const scene = (ls, what, min, max) => {
    if (!Array.isArray(ls) || ls.length < min || ls.length > max) return E(`${what}: want ${min}-${max} lines`);
    ls.forEach((l, i) => line(l, `${what}[${i}]`));
  };
  if (!s.company?.name) E("company.name is missing");
  both(s.company?.about, "company.about", 50);
  for (const x of s.cast ?? []) { who(x.id, "cast"); if (!x.name) E(`cast ${x.id}: name is missing`); both(x.role, `cast ${x.id}.role`, 14); both(x.line, `cast ${x.id}.line`, 20); }
  if (JSON.stringify((s.seasons ?? []).map((x) => x.phase)) !== JSON.stringify(phases.map((p) => p.id))) E("seasons: one per phase of the path, in its order");
  for (const x of s.seasons ?? []) { both(x.title, `season ${x.phase}.title`, 5); both(x.about, `season ${x.phase}.about`, 30); }
  const modules = phases.flatMap((p) => p.modules.map((m) => m.id));
  if (JSON.stringify((s.episodes ?? []).map((e) => e.id)) !== JSON.stringify(modules)) E("episodes: one per module of content/path.json, in its order");
  for (const e of s.episodes ?? []) {
    if (!PLACES.includes(e.place)) E(`${e.id}: place must be one of ${PLACES.join(", ")}`);
    if (!STAMPS.includes(e.id)) E(`${e.id}: no stamp drawn in tools/art-lib.mjs`);
    both(e.title, `${e.id}.title`, 8);
    both(e.stamp, `${e.id}.stamp (what the drawing shows)`, 10);
    line(e.hook, `${e.id}.hook`, 18);
    scene(e.before, `${e.id}.before`, 4, 7);
    who(e.guess?.who, `${e.id}.guess`);
    both(e.guess?.q, `${e.id}.guess.q`, 18);
    if (e.guess?.options?.length !== 2) E(`${e.id}.guess: want 2 options`);
    (e.guess?.options ?? []).forEach((o, i) => { both(o.t, `${e.id}.guess.options[${i}]`, 12); line(o.re, `${e.id}.guess.options[${i}].re`); });
    scene(e.after, `${e.id}.after`, 4, 7);
  }
  return errors;
}
