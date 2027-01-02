# Authoring coding problems

One file per problem: `content/problems/<id>.json`. The learner writes a Python function in the
browser and it runs against the tests with Pyodide (no server). Gold example:
`content/problems/longest-run-without-repeats.json` — **read it first and match its quality.**
Validate: `node tools/check-problems.mjs [files]` — it checks the schema, runs your `solution`
(must pass every test) and your `starter` (must fail at least one) with the exact browser harness.

## Rules
- **Original wording.** Classic interview problems are fine, but write the statement in your own
  words with a generic name ("Longest run without repeats"), never copy a LeetCode/HackerRank text
  or title. Short, concrete, one paragraph + constraints.
- **Teaches its pattern.** `concept` is the coding pattern id (e.g. `sliding-window`); the intended
  solution uses that pattern, and `explain` (≤ 90 words) says why it works and the trap to avoid.
- **Function only, JSON in/out.** `fn` is the function name; `args` are JSON values (ints, strings,
  lists, nested lists, null). Graphs as `n` + edge list; grids as lists of strings or lists of lists.
  No classes, no I/O, no randomness, no imports beyond the standard library. SQL problems use
  `sqlite3` (in Pyodide's stdlib, SQLite 3.39): the function loads its table arguments into
  `:memory:` and the learner writes the query; ORDER BY for a deterministic result.
- **Tests.** 6–20 cases; 2–4 marked `"visible": true` (shown as examples), the rest hidden. Cover
  edge cases (empty, single element, duplicates, negatives, all-equal, disconnected…). Keep inputs
  small enough to read (no huge generated arrays). `compare`: `exact` (default), `unordered` (list
  order doesn't matter), `unordered-nested` (lists of lists, both levels unordered), `float`.
- **Starter.** A stub with the right signature (type hints), a one-line comment hinting the
  approach, and a placeholder return that fails the tests.
- **Solution.** Clean, idiomatic, optimal for the pattern, ≤ 25 lines, standard library only.
- **Hints.** 1–3, each ≤ 40 words, progressive: first the pattern, then the key move.
- **Complexity.** `{ "time": "O(…)", "space": "O(…)" }` of the reference solution.
- **Difficulty.** `easy` | `medium` | `hard`, honest.
- **Spanish** authored, neutral LatAm, `tú`; code identifiers stay in English.

## Linked lists, trees and class design
The harness passes JSON, so problems about node structures use a **provided wrapper**: the starter
defines the node class and a driver (`fn`) that builds the structure from JSON, calls the function
or class the learner writes, and converts the result back. Mark the two parts with comments
(`# --- provided: do not edit ---` / `# --- your code ---`); the learner's part comes first.
- Linked list: values as a list (`[1, 2, 3]`); cycles as a list plus the index the tail points to.
- Binary tree: level-order list with `null` for a missing child (`[3, 9, 20, null, null, 15, 7]`).
- Class design: a list of operations (`[["put", 1, 1], ["get", 1]]`); the driver returns the list
  of results (`null` for operations that return nothing).
The 25-line limit applies to the learner's part of the solution.

## Performance test (`perf`)
Optional but expected wherever brute force is the trap: one large input, timed, like an online
judge's time limit. The learner sees it after the tests pass; correct but too slow is not solved.
```json
"perf": {
  "size": { "en": "5,000 days", "es": "5.000 días" },
  "limitMs": 200,
  "sha": "<16 hex, filled by the checker>",
  "gen": "def gen():\n    return [[50] * 4999 + [51]]\n",
  "naive": "def days_until_warmer(temps):\n    ... the O(n²) double loop ...\n"
}
```
- `gen()` returns the args list, deterministic (`random.Random(seed)` is fine), the brute force's worst case.
- `naive` is the plausible brute force, correct on every test. The browser never receives it.
- The expected answer is stored as a digest (`sha`), so the page never ships a large output.
- `limitMs` is in reference-machine milliseconds: the harness times a small Python benchmark and
  scales the limit to the device (a slow phone gets more time, a fast laptop less), and the checker
  scales the same way, so its verdict doesn't depend on the machine it runs on.
- The checker proves the limit means something: the reference runs with ≥ 20× headroom (slow phones,
  other correct styles) and `naive` takes ≥ 2× the limit. Keep `naive` ≤ ~3 s: the gate runs it.
- Insert without reformatting: `node tools/set-perf.mjs <id> <perf.json>`, then
  `node tools/check-problems.mjs --write-sha content/problems/<id>.json` (`--write-sha` and `--strict`
  apply the authoring margins: 20× and 2×; the everyday gate uses wide tolerances, 8× and 1.25×,
  so timing noise never turns it red). Keep both strict margins ≥ ~1.5× when you author.
- Skip it when the only slower approach is a C-speed builtin barely slower than the reference
  (O(n) `list.index` vs O(log n) binary search): a timer can't tell them apart in Pyodide.

## Interview formats (`kind`)
Besides pattern problems, three formats rehearse stages of real loops (docs/specs/roles.md). They
are listed apart on `/practice/code/` (`#levels`, `#debug`, `#ai-review`), not in the pattern lists
or the mock. Everything above still applies unless said otherwise.
- **`"kind": "levels"` — coding that grows** (Anthropic's leveled OA, OpenAI's multi-part practical,
  per prep guides). One task in 3–4 `levels: [{ title, prompt }]`; `prompt` is the shared setup and
  each level adds requirements. Every test has `"level": k`; level k unlocks when all tests of levels
  ≤ k pass, and earlier tests keep running, so a later change can't break an earlier level. Each
  level: ≥ 2 tests, ≥ 1 visible. Usually class design through a driver (`simulate(ops)` → outputs).
  `solution` solves the last level; the starter fails level 1. Solution limit: 60 lines.
- **`"kind": "debug"` — debug unfamiliar code** (Scale's debugging round, Stripe's bug bash, per
  guides). `starter` is a small working-looking service (30–90 lines: a few functions or a class)
  with 2–3 real bugs; `prompt` is a bug report from a user or on-call, not a spec of the fix. The
  learner reads, reproduces with the tests and fixes. `solution` is the same code with the bugs
  fixed (and nothing else changed); `explain` names each bug and how a trace finds it.
- **`"kind": "ai-review"` — review the assistant** (AI-assisted rounds grade verifying AI output:
  Meta, Canva, Datadog). `prompt` gives the task as the learner asked an AI assistant, then says the
  code below is what it returned. `starter` is plausible, confident AI code with 2–3 subtle bugs of
  the kinds assistants make (an off-by-one at a boundary, a mutable default, a missed edge case, the
  wrong tie-break, a silently swallowed error). The learner writes no new design: finds and fixes.
  `explain` lists each bug and the test that would have caught it.

## Code step by step (`content/cells/<concept>.json`)

Nobody should meet a whole function cold. Where a concept has cells, "Code it" goes from a few lines to
the blank page: run → change one thing → fill the gap → watch the whole function run → write it. Gold:
`content/cells/sliding-window.json`. Few concepts have it yet; the others open on the problem.

- 3–7 `cells`, each `title` (≤ 7 words), `body` (≤ 35) and `code` (≤ 8 lines of ≤ 36 characters: what a
  phone shows). One new idea per cell, with the lesson's small case, its numbers and its words.
- A cell runs after the ones above it, always from a clean start: use what they left, never repeat it.
- Plain cell: `say` (what the output means) and up to two `swaps` (`from` → `to`, a change worth trying).
- `gap`: one `____` and 2–4 `options`. Every option runs, so each wrong one must print something different
  from the answer and its `say` explains what it did, with the number it should have been.
- Last cell, `watch`: the function on a case of ≤ 40 steps, with words per line (`{name}` is that value) and
  `box` / `endBox`, Python for the stretch to frame on the list named in `of`.
- `problem` is the one it leads to; names in the code must not read as another word in Spanish (`sales`).
- `"llm": true`: the cells talk to a model with `chat(text or messages, max_tokens=300)`, which gives back
  `.text`, `.tokens_in`, `.tokens_out` and `.stop`; `user()`, `assistant()` and `system()` make messages. Gold:
  `context-window`. What the reader writes to a model is in their language, so `code`, `from` and `to` may be
  `{ en, es }`. Each cell stands alone (running the ones above again would be paid again) and brings its
  `replies`, one per call: example answers, shown as such until the reader connects their own model. `say`
  must hold for any model's answer, so it never quotes one.
- `node tools/check-cells.mjs --write` runs everything and records what each tap shows in
  `content/cells/recorded/` (never by hand; the gate fails if it is stale).

The replay itself (`Trace`, recorded by `runTrace` in `public/py/runner.mjs`) needs no authoring: every
problem offers it on the learner's own code after a run, except in the mock, the Gym and re-solving.

## Plain statements (2026-12-13)

A `prompt` reads in this order, each part its own paragraph: one or two sentences of setup → the
task (`Write f(x)`: what it gets, what it returns) → **Example:** with the numbers worked out →
**Rules:** as bullets → the harness note last, in italics. Explain any term a reader may not know.
Gold: `content/problems/add-numbers-stored-as-digit-lists.json`.

