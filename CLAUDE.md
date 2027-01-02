# levelup — Staff Engineer & AI Architect Field Guide

A bilingual (ES/EN) study guide and interview cheatsheet for Staff/Principal Software Engineers and
AI Architects: coding patterns, system design, distributed systems, AI systems, leadership.
Static Next.js export, content-as-data, no backend, no tracking. Read this before changing anything.

## The product, in one line
Every concept on one page, in the same order: one-sentence TL;DR → **lesson** (step by step from a
small case, with things to try; `docs/AUTHORING.md`, gold: `sliding-window`) → **key points** (3–5 bullets) → diagram, its caption first → **check yourself** (its exercises, inline) → everything else folded
(full explanation, code, example, trade-offs, numbers, pitfalls, interview Q&A, deep dive) →
related → sources. The owner wants it **concise, scannable and interactive**: essentials first,
detail one tap away. The study path answers one question first: "what do I do next?".

## Run & verify
- `npm run dev` — local dev (tolerates concepts that are not written yet).
- `npm run verify` — **the gate**: content validation + typecheck + lint + unit tests.
- `npm run build` — strict content gate, then static export to `out/`, then the offline file
  lists (`tools/offline-list.mjs` → `out/offline-<locale>.json`), then `tools/check-site.mjs`: a
  broken internal link or anchor fails the build.
- `npm run diagrams` — re-render Mermaid → SVG (needs Chromium; outputs are committed).
- `npm run art` — redraws the story's faces, places and stamps (`tools/art-lib.mjs` → `public/art`, committed).
- `npm run links` — source-URL liveness (curl; 403s from bot-blocking sites are reported apart).
- `npm run stale` — facts that age (vendor prices, spec versions, product status) with no date or a
  date older than 12 months: the list to re-verify. Advisory; `--strict` fails on undated prices.
- `npm run market` — what senior postings ask for today: reads ~120 companies' public job boards and prints,
  per skill, the share of postings that name it and the concepts that teach it (`NONE: a gap` = what to write
  next). Boards, skills and words: `tools/market.json`. Word counts: a compass, never a figure to quote in content.
- `npm run review` — regenerates `docs/review/checklist.md`: every concept (core first) with its
  facts and sources and four boxes, for a human expert's pass. Tick boxes there and commit.
- `npm run e2e` — Playwright smoke tests against `out/` (build first; always `--workers=1`; served by
  `tools/serve-out.mjs`, which `npm start` also uses), plus
  `tests/e2e/a11y.spec.ts`: axe on the key screens in both themes (a concept page: dark on desktop, light
  on the phone, so CI stays under its 30 minutes), no serious/critical WCAG A/AA issue,
  and `tests/e2e/robust.spec.ts`: corrupt or blocked storage, 320 px, backup, install, error page.
- CI: `.github/workflows/ci.yml` runs `verify`, then `build` + `e2e` (two halves side by side,
  `--shard`), on every push and PR (read-only token, actions pinned to SHAs); on `main` it then
  deploys (see Deploy).
- `node tools/check-concept.mjs --mermaid <files>` — validate specific concept files.

## Where things live
- `content/domains.json` — the topics, their order and the ordered concept ids (the syllabus).
- `content/architecture-map.json` — the clickable reference-architecture map (`/map`): layers +
  cross-cutting bands, each a list of concept ids (validated by the content gate).
- `content/path.json` — the study path (`/path`): 3 phases → modules → every concept exactly once,
  in learning order (the gate fails on a missing or duplicated concept).
- `content/exercises/<domain>/<id>.json` — authored practice items per concept (rules:
  `docs/EXERCISES.md`, gold: `content/exercises/rag/reranking.json`, validate with
  `node tools/check-exercises.mjs`). The build adds auto items: "which concept is this?",
  "rebuild the diagram" (from `content/diagrams/<id>.graph.json`) and interview flashcards.
- `content/concepts/<domain>/<id>.json` — one concept per file. Schema: `src/lib/types.ts`.
  Authoring rules and limits: `docs/AUTHORING.md`. Gold example: `content/concepts/rag/reranking.json`.
- `content/diagrams/<id>.{dark,light}.svg` — pre-rendered diagrams (generated, committed; each file
  starts with a hash of its source + `DIAGRAM_THEME_VERSION`, so stale ones fail the build). The
  renderer tags each node with its kind from its label/shape (`KINDS` in `tools/render-diagrams.mjs`:
  user, model, store, cache, queue, search, security, decision…): `globals.css` colors the kind and
  an emoji sticker marks it. Changing the style means bumping `DIAGRAM_THEME_VERSION` and re-rendering.
  A left-to-right flowchart also gets a top-to-bottom twin (`<id>.<mode>.n.svg`) that phones show
  (≤ 640 px), kept only when much narrower; otherwise that file holds just the hash.
- `tools/content-lib.mjs` — the validator (single source of truth for the content contract).
- `tools/build-content.mjs` — the gate; also writes `src/generated/` (search + practice indexes,
  gitignored, regenerated on dev/build).
- `src/lib/` — content loading (server-only), search, i18n, markdown, highlighting, progress.
- `src/app/[locale]/` — routes: `/`, `/path`, `/map`, `/d/[domain]`, `/c/[id]`, `/cheatsheet`,
  `/interview`, `/questions`, `/practice`, `/practice/play?mode=…`, `/plan`. `/auth` is the OAuth
  callback. `src/app/sitemap.ts` + `robots.ts` are generated statically. Every page builds its
  metadata with `pageMeta` (`src/lib/meta.ts`: canonical, language alternates, Open Graph, Twitter).
  A page file may only export what Next expects: shared constants live in `src/lib/`.
- `src/components/Nav.tsx` — four places (Inicio, Aprender, Entrevista, Perfil — routes `/`, `/path`, `/interview`, `/me`; `docs/specs/simplify.md`), two
  shapes: header links (desktop) and a bottom tab bar (≤ 900 px). Everything else is reached from
  those four, search or the Library in Perfil: don't add a fifth destination. Every screen below
  the four opens with `Back` (`src/components/Bits.tsx`, "‹ Parent"); long lists fold like the path's
  modules (`docs/specs/look.md`).
- `src/lib/practice/` — the practice engine, pure and unit-tested: graders, seeded shuffles, FSRS
  state (ts-fsrs), sessions, XP/levels/streak, union `merge` for sync.
- `content/projects/<id>.json` — one real build per path phase (at most one each), plus role projects
  (`"role": "<role id>"`) for roles no phase project fits, linked from that role's skills (validated by
  `validateProject` in `tools/content-lib.mjs`): pitch, why, 3–8 milestones each with a measurable
  "done when" and the concepts it uses, deliverables, stretch, how to tell it in an interview. No new
  facts: they live in the concepts. A phase project is the last card of its phase in Aprender; every
  project shows in Entrevista › Construir and at `/projects/<id>`; milestone checks are local (`fg.projects.v1`, `src/lib/projects.ts`) and pay
  XP once into the study state (which syncs).
- `content/labs.json` + `src/components/labs/<id>.tsx` — interactive labs (`/labs`): controls left,
  live result right, built on `src/components/labs/ui.tsx` (gold: `capacity.tsx`). Facts come from
  the concepts each lab names; toy values are labelled. The gate checks ids, concepts, files and
  `registry.tsx` match. Motion comes from `src/components/labs/motion.tsx` (step player, sweep
  clock, counting numbers, code highlight, gliding pointers; gold: `loops.tsx`): every animation
  shows the mechanism, honours `prefers-reduced-motion` (no autoplay, final state at once), and
  continuous loops sleep off-screen and in hidden tabs. A lab's own styles go in
  `src/components/labs/<id>.module.css`, using the theme tokens and `var(--spring)`. The AI labs
  (`/labs/agent`, `/labs/judge`) are scripted models, never real ones, and say so: their engines
  (`src/lib/agent-sim.ts`, `src/lib/judge-sim.ts`) are pure, and their tests prove each mission has
  exactly one full solution and that every decision in it is needed.
- `content/tech.json` — logos (CC0) of the tools and companies a concept mentions, drawn as static SVG at
  build time by `src/lib/visuals.ts`.
- **The look** (`docs/specs/look.md`, read it before touching a screen): the post. A topic is a line
  (`data-line="<topic id>"` → `--line`, `--line-ink`; codes in `src/lib/lines.ts`), a concept is a numbered
  stop (`Station`, `Bullet` in `src/components/Station.tsx`), a module is a stamp, yellow only means "this
  way". `/graph` is the network map (`src/lib/network.ts`, hand-drawn routes; every change is a real
  `related` pair). After a brand change: `node tools/make-og.mjs`.
- **The story** (`docs/specs/story.md`): `content/series.json`, one episode of Recado per path module (same
  id and order: a new module needs an episode and a stamp). `src/components/series/`, `/story`,
  `/story/<module>`, state in `fg.series.v1` (`src/lib/series.ts`, local only; stamps are derived from
  what is studied). Drawings: `tools/art-lib.mjs` → `npm run art` → `public/art` (committed, never
  hand-edited; the gate fails if stale). It frames the lessons, never blocks them, and can be turned off.
- `content/problems/<id>.json` — original coding problems per pattern (rules: `docs/PROBLEMS.md`),
  solved in the browser at `/practice/code`: Pyodide (MPL-2.0, self-hosted from node_modules into
  `public/pyodide/` by the build) runs in a module Web Worker (`public/py/worker.mjs`) with a 5 s
  limit; `public/py/runner.mjs` is the harness, shared with `tools/check-problems.mjs` (part of
  `npm run verify`): every reference solution must pass and every starter must fail. A `perf` block
  adds one large timed input (online-judge style): the gate proves the reference passes with 20×
  headroom and the brute force (`perf.naive`) misses the limit; correct but too slow is not solved.
  `kind` adds interview formats, listed apart (`#levels`, `#debug`, `#ai-review`) and kept out of the
  mock, the Gym and re-solving: `levels` (coding that grows: tests carry a level, passing one unlocks
  the next, `fg.levels.v1`, `src/lib/practice/levels.ts`), `debug` (a buggy service + a bug report),
  `ai-review` (an assistant's confident, subtly wrong code to verify and fix).
- `content/cells/<concept>.json` — code step by step: the cells that lead to a concept's problem in "Code it"
  (run, change, fill the gap, watch it run; rules: `docs/PROBLEMS.md`, gold: `sliding-window`). What each tap
  shows is recorded by `tools/check-cells.mjs --write` and re-run by the gate. `src/components/practice/`
  `CodeSteps`, `Cells` and `Trace`, which replays any run line by line, the learner's own code included.
  With `"llm": true` the cells call a real model with the reader's own API key (`Connect`,
  `src/lib/practice/llm.ts`), kept in memory only: **never store, sync, log or back it up**. Without a key they
  show labelled example answers. No server, no cost for us. Tests mock the provider.
- **Code in the editor is untrusted** (people paste it): the Python worker starts from a `blob:` URL so the page's
  CSP covers it, loses storage, network and nested workers before any Python runs (`public/py/worker.mjs`), and gets
  the key once, at birth, inside a closure (`connect` in `public/py/llm.mjs`, at most 12 calls a run). A new
  outside host goes in the CSP. `tests/e2e/robust.spec.ts` attacks it: keep those attacks failing.
- `/practice/code/review` — re-solve from memory: a solved problem comes back after 3, 7, 16, 35 and
  75 days (`src/lib/practice/resolve.ts`, a Leitner ladder; forgetting restarts it tomorrow), blank
  starter, no paste. Schedule in `fg.code.v1` (`reviews`), synced with the solved marks in the login
  item (`k`, `mergeCode`); the count shows on Coding, Practice and /plan.
- `/practice/code/mock` — mock coding interview (two problems, 45 minutes, no hints) from the lazy
  `src/generated/problems-<locale>.json`; every `CodeRunner` on a page shares one Python worker.
- `/gym` — the Gym (spec: `docs/specs/gym.md`): a daily workout of manual reps for the skills AI
  does for you — estimate, trace code, spot the bug, Big-O, explain cold, code from a blank page.
  Generators are pure and seeded in `src/lib/gym/` (same date → same workout); `tests/gym.test.ts`
  runs every generated trace/debug snippet in Pyodide, so a shown answer can never be wrong. Paste is
  blocked in answer fields by design. State: localStorage `fg.gym.v1` (`src/lib/gym/store.ts`), synced
  inside the same login item (`y` in the packed blob, `mergeGym`). The workout adds one rep of the
  weakest trained skill (`focusSkill`, fitness < 0.7 after ≥ 3 reps), chosen when the day starts.
  A finished day shares Wordle-style (`src/lib/gym/share.ts`: squares, no answers) with a `?vs=`
  challenge link, or as a 1200×630 image (`src/lib/gym/card.ts`, canvas → share sheet or download);
  the Gym compares you with that friend. No server: a challenge is a claim.
- `/plan` — interview plan (`src/lib/plan.ts`, pure and unit-tested): date + role + minutes per
  day → today's work and the weeks ahead. Its time model is a labelled assumption. "Add to calendar"
  downloads an .ics (`src/lib/calendar.ts`): a daily study block with an alarm until the day before,
  plus the interview day — the reminder without a server.
- `public/sw.js` + `src/lib/offline.ts` + `src/components/Offline.tsx` — offline mode: visited
  pages work offline (network-first, cached copies gzipped), "Save for offline" stores a whole
  language. The cache names are shared between the worker and `offline.ts`. Kill switch:
  `deploy/sw-kill.js` (see `deploy/README.md`).
- `/practice/design/<case>` — 45-minute system design round (`src/lib/design-round.ts` phases +
  rubric; references come from the case's own file, built by `src/components/practice/designCase.tsx`);
  `/practice/design/<case>/interviewer/` is the same round for a friend who interviews you (peer
  mock): reference open, push-back questions, rubric → `feedbackText` to send. `/interview/stories` — STAR story bank
  (`src/lib/stories.ts`: Amazon's 16 LPs, checked 2026-11-22, + Staff themes). Both local-only.
- `content/roles/<id>.json` + `content/practices.json` — target roles (spec: `docs/specs/roles.md`,
  research in `docs/research/`): what postings ask (skills → concepts), the interview loop stage by
  stage (each names a practice and how strong its evidence is), levels, dated examples and sources;
  validated by `validateRole`. `/roles`, `/roles/<id>`; the build writes the lazy
  `src/generated/roles-<locale>.json`. Readiness (`src/lib/roles.ts`, pure, tested): 70% skills
  (concepts studied, problems solved, milestones) + 30% loop stages rehearsed in the last 30 days.
  The target (role + level) lives in `fg.plan.v1`, so Inicio, Aprender, Perfil, /plan and
  Simulacros adapt; with none, Inicio asks for it first (`src/components/RoleAsk.tsx`, skip in `fg.ask.v1`); rehearsals in `fg.loop.v1` (`markPractice`), synced in the login item (`l`).
- `content/drills/<id>.json` — the talking and writing stages (rules: `docs/DRILLS.md`, gold:
  `decompose-late-deliveries.json`, `node tools/check-drills.mjs`): project deep dive,
  decomposition, design-doc review, take-home README, written and async answers. `/practice/drills`,
  `/practice/drills/<id>` (timed, paste off, push-back, rubric, reference; `src/lib/drills.ts`,
  `fg.drills.v1`) and `/interviewer/` for a peer.
- `/pro` — levelup Pro, stage 1 only: what stays free, what Pro would add, and a waitlist link to an
  external form (`NEXT_PUBLIC_PRO_FORM_URL`; empty → "opens soon"). Pro itself would be a separate
  private repo with a backend; this repo stays free and static. Runbook: `docs/business/stage-1.md`
  (form, `deploy/usage.sh` counts, Search Console; CloudFront's free plan has no logs).
- `src/lib/storage.ts` — shape guards for localStorage. Every loader goes through them: a malformed
  record is dropped, never thrown. A new `fg.*` key needs one too.
- `src/lib/backup.ts` — backup, restore (merges, never replaces) and erase of every `fg.*` key (sign-in
  tokens excluded), from Perfil and from the error page (`src/components/Recover.tsx`, which also
  reloads once when a tab older than the last deploy asks for a file that is gone). Never add Next's
  `error.tsx`/`global-error.tsx`: their chunk arrives late and breaks hydration (React #418);
  `src/components/PageBoundary.tsx`, in the layout, does that job.
- `/privacy`, `/terms` — `src/components/Legal.tsx`. They describe what the code stores: changing what
  is stored, synced or sent means changing them and `LEGAL_DATE`. Contact: `NEXT_PUBLIC_CONTACT_EMAIL`
  (empty → GitHub issues only).
- Security: a `<meta>` CSP in `src/app/layout.tsx` (a new outside host must be added there) and the
  CDN's headers in `deploy/security-headers.sh` (the owner runs it).
- `src/lib/sync.ts` — optional login + sync, reusing get-certified's Cognito user pool. Inert
  without `NEXT_PUBLIC_*` config (see `.env.example`, `deploy/sync-config.sh`). The browser writes
  its own item in a PROVISIONED DynamoDB table via an identity pool (no API, no Lambda): the
  server side is `deploy/get-certified/levelup-sync.diff`.

## Rules
- **Edit content as JSON, then validate.** Never hand-edit `content/diagrams` — run `npm run diagrams`.
- **Both languages, always.** Spanish is authored (neutral LatAm, `tú`), not machine-literal.
  Diagrams and code are shared; diagram labels are English.
- **Facts must be real.** The reader repeats this in interviews. No invented figures; `~` for
  approximations; prices carry a date or are labelled as assumptions.
- **Zero JS for content.** Diagrams, maps and logos are static SVG, code is highlighted at
  build time (shiki). Client JS only for search, theme, progress, filters, practice and labs (each
  lab is its own chunk, loaded only on its page), plus the service worker registration.
- **Search and practice indexes load lazily** (`import()` of `src/generated/*.json`), never inlined
  into every page.
- **localStorage only for per-reader convenience** (theme, mastered, practice boxes), every access in
  try/catch.
- **Phones first.** Most studying happens on a phone: check every screen at 390 px, keep touch
  targets ≥ 44 px, and never ship an icon without a name.
- **Two themes** via `[data-theme]` on `<html>`; every color is a token in `globals.css`. A topic's colour
  comes only from `data-line` (never a literal), and `tests/lines.test.ts` holds it to WCAG AA.
- **Derive counts from the data**, never hardcode them (the e2e suite reads `domains.json`).
- **Same shape everywhere.** Every concept has the same sections in the same order; the validator
  enforces it. A field that doesn't add value is left out, never padded.

## Practice rules (learning science + integrity)
- **Retrieval practice + spacing** are the core (FSRS, target retention 0.9). Confidence is asked
  before checking: a correct guess schedules as Hard, not Good.
- **Grade on ORIGINAL indexes, display in a seeded shuffle** (`src/lib/practice/rng.ts`, seed =
  item + reps). Authored content tends to put the right answer first; order/match displays use
  `derange` so the authored order never shows as-is. A 2-pair match is solvable by elimination:
  the validator requires ≥ 3 pairs.
- **The correct option must not be the visibly longest** (validator warns at 1.6×).
- Exercises take facts only from their concept file; never a new statistic.
- The streak forgives one missed day per rolling week: punishing a single bad day teaches people
  to quit.

## Content fleets (if you author many concepts with sub-agents)
- Give each agent ≤5 concepts, the brief, and the rule to Write one file per concept and run the
  validator. Always forbid the Skill tool (AI-topic text triggers skills).
- Let authors use WebSearch/WebFetch **only to verify** specific figures, dates and URLs. Authoring
  from memory alone needed a full second review pass: it found stale specs (MCP, A2A, OWASP 2026),
  deprecated model ids, moved docs URLs and misattributions in every one of 12 domains.
- Then `npm run links`, and a per-domain review for anything authored without verification.
- AI facts go stale in months: date every price, spec version and product status.

## Cost ceiling
**AWS spend for levelup must never exceed $5/month, worst case included** (owner's rule). Bound it
by construction, not by alarms: fixed provisioned capacity, no autoscaling, no pay-per-request
service a browser can call (API Gateway, Lambda, on-demand tables), CloudFront on the Free
flat-rate plan. State the worst-case math before adding any AWS resource.

## Deploy
Automatic on every push to `main` once CI is green (`deploy` job in `.github/workflows/ci.yml`: OIDC
role from `deploy/github-oidc.yaml`, `SITE_ONLY=1 deploy/deploy.sh`, then it checks the live build).
Infrastructure changes stay manual and are the owner's (`deploy/README.md`). Merging to `main` is
deploying: never push to `main` without the owner's go-ahead. Don't run deploys or `aws` yourself.
