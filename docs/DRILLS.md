# Authoring drills

One file per drill: `content/drills/<id>.json`. A drill rehearses a written or spoken stage of a
real interview loop (docs/specs/roles.md): the learner writes (paste is off), timed, then answers
the interviewer's push-back, then grades themself against a rubric and sees a reference. A friend
can run it as the interviewer. Validate: `node tools/check-drills.mjs [files]`.
Gold example: `content/drills/decompose-late-deliveries.json` — read it first.

| field | rule |
|---|---|
| `id` | kebab-case, = file name |
| `kind` | `deep-dive` · `decomposition` · `design-review` · `take-home` · `written` · `async` |
| `title` | ≤ 10 words |
| `brief` | markdown, 20–260 words (a design review's brief **is** the design doc: ≤ 650 words, with `### headings`, and 4–6 planted risks of different severity, none named as such) |
| `minutes` | the time a real round gives this (5–90) |
| `fields` | 1–8 sections the learner writes: `{ id, label, hint (≤ 45 words), words?: [min, max] }` |
| `followUps` | 3–8 push-back questions the interviewer asks after (required for deep-dive, decomposition, design-review) |
| `rubric` | 3–6 dimensions: `{ title, strong, weak }`, each a concrete observable, not "good communication" |
| `reference` | markdown, 40–420 words: what a strong answer contains, specific to this brief |
| `concepts` | 1–5 concept ids the drill draws on |
| `sources` | optional `{ title, url }` (where the format is documented) |

Rules
- **Real formats only.** Model the drill on a stage seen in the research (docs/research/): say in
  `brief` what kind of round it is; never claim a company asks *this exact* prompt.
- **Original scenarios.** Invented companies and numbers are fine when they are clearly a scenario
  ("a regional grocer with 40 stores"); no real company's internal data.
- **Facts** in `reference` come from concept files or are textbook-universal; no new statistics.
- **Both languages**, Spanish authored (neutral LatAm, `tú`).
- `deep-dive` drills are about the learner's own project: the brief says how to pick one; the
  fields are the one-pager's sections; the reference describes what a strong one-pager has.
