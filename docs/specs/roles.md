# Roles: prepare for the job, not the topic (spec, 2026-12)

## Problem
levelup teaches topics well (concepts, coding, design rounds, the Gym), but companies hire for a
**role** at a **level** and test it through a **loop**. A reader can't answer the two questions that
matter: *"what does this role need?"* and *"am I ready for its loop?"*.

Evidence (all dated, URLs inside):
- the owner's survey of five open roles (Supabase, Provectus, Playrix, Canonical, Automattic, 2026-12-08);
- `docs/research/ai-roles-2026-12.md`: 20 AI postings in 4 archetypes, 10 loops;
- `docs/research/staff-roles-2026-12.md`: 22 staff/principal/architect postings, 12 loops, published ladders.

## What the research says (drives every choice below)
1. **Evals are the one skill every AI archetype asks for** (16/20 postings), then Python (16/20),
   agents (14/20), observability with cost and latency (11/20). MCP is still niche (4/20).
2. **Staff+ is a level, not a role.** Postings ask for the same things across roles: multi-team
   leadership without authority (7/7 infra), setting technical direction (7/8 AI teams), turning
   ambiguity into a sequenced plan (6/7). Principal adds org-wide scope and multi-year strategy.
3. **At staff+, loops keep the senior rounds and add a past-project deep dive or presentation**
   (Stripe, OpenAI, Anthropic, Databricks, AWS). Guides agree the system design round sets the
   level; being offered the level below is the common outcome.
4. **Lab and FDE loops avoid puzzles.** They use coding that grows mid-interview, debugging an
   unfamiliar codebase, decomposing a vague customer problem ("improve NYC traffic" at both Palantir
   and Databricks), enterprise RAG design, "design the evals before launch" and a project deep dive.
5. **AI in the interview splits the market.** AI-assisted rounds grade how you verify AI output
   (Meta, Canva, Datadog, Google pilot); others ban AI unless told (Anthropic) or add in-person
   rounds (Google, Cloudflare). A reader must practise both.
6. **FDE and Applied AI are merging** (Anthropic's FDEs sit on Applied AI; Scale asks for "Dual
   Fluency"). The customer-facing "Applied AI Architect" belongs to the same family.
7. **Gaps in the evidence**, labelled as such in the product: no published loop for AI/ML Platform
   roles; no company publishes a staff-specific loop for AI roles; several loops rest on prep guides
   and candidate reports, not official pages.

## Principles
1. **Role and level first.** You pick a target role, a level (senior · staff · principal) and a date.
   Aprender, Inicio and Practicar adapt to them.
2. **Every stage has a practice.** Each stage of a real loop maps to a levelup practice graded with
   the rubric interviewers use. No stage is left without a rehearsal.
3. **Evidence, dated and graded.** Every skill count, stage and example carries a URL, a checked date
   and its strength: *official*, *guide* or *candidate-reported*. `npm run stale` flags old ones. No
   invented processes; pay only as posted, with its date.
4. **Readiness you can see, honestly.** One number per role and level (0–100 %) from what you have
   done, with the next gap named. It measures coverage and rehearsal, never a promise of an offer.
5. **Still four places.** No fifth destination: the role is chosen in Perfil (and on first visit),
   shows in Aprender's header and Inicio's mission, and its loop lives in Practicar › Simulacros.

## Roles (first set: 5 roles × 3 levels)
| Role | The job | Signature stages |
|---|---|---|
| **AI Engineer** (Applied AI) | Ships LLM features and agents into a product; owns their quality with evals; makes model, retrieval, cost and safety calls | practical coding, RAG/agent design, eval plan, deep dive |
| **AI Platform Engineer** | Builds the paved road others ship AI on: serving, gateway and routing, controlled rollouts, eval/trace/replay tooling, guardrails, cost | system design (staff loop, labelled: no published AI-platform loop), design-doc review, deep dive |
| **Forward Deployed Engineer / AI Solutions Architect** | Embeds with customers: discovery, scoping, building on their data, then codifying patterns for product | decomposition, customer roleplay, take-home with walkthrough, debugging, presentation |
| **ML Engineer** | Trains, fine-tunes, evaluates and ships models (ranking, search, domain LLMs) with offline analysis and online experiments | coding, ML system design, A/B statistics, deep dive |
| **Backend / Platform Engineer** | Owns a critical area (storage, deploy safety, fleet, DR); leads multi-team work; still codes on the critical path | coding (classic + AI-assisted), 2 system design rounds at staff, deep dive, cross-team behavioral |

**Levels** change the loop and the weights, not the role: staff adds the deep dive/presentation,
a second design round and behavioral graded on blast radius (teams affected, conflict, decision,
outcome); principal adds strategy follow-ups (target state, migration sequencing, what to defer).
Level wording comes from published ladders (Dropbox IC5/IC6, GitLab job family, Amazon PE tenets).

## Data: `content/roles/<id>.json` (validated by the content gate)
| Field | What |
|---|---|
| `id`, `title`, `summary` (en/es) | e.g. `ai-platform-engineer` · "AI Platform Engineer" |
| `levels` | `{ senior, staff, principal }`: what changes (scope, ambiguity, influence, strategy), each with a source |
| `skills[]` | `{ id, title, weight: core \| plus, evidence: "16/20 postings", concepts[], patterns[], projects[], labs[], levels? }`: every id must exist |
| `loop[]` | `{ stage, title, format, graded, practice, minLevel?, strength }`: `stage` from the list below; `practice` names a levelup route or mode; `strength` ∈ official, guide, reported, typical |
| `examples[]` | `{ company, title, url, checked, strength, ai: allowed \| banned \| assisted-round \| unknown, note }` |
| `sources[]` | `{ title, url, checked }` |

**Stages:** screen · coding · coding-ai (AI-assisted) · progressive (coding that grows) · debugging
(unfamiliar codebase) · take-home · written · system-design · ml-design · design-review ·
decomposition · customer · deep-dive · behavioral · values · trial.

## Readiness (pure, unit-tested: `src/lib/roles.ts`)
`readiness(role, level, state) = Σ weight(skill) × coverage(skill) + Σ stage rehearsed`. A skill's
coverage counts its concepts studied, its problem patterns solved and its project milestones done;
a stage counts once its practice has been done (and again, decaying, if not repeated in 30 days).
Core skills weigh 2×, plus 1×; stages above your level are skipped. Output: the %, the weakest core
skill, and the next stage to rehearse.

## Where it shows (no new nav)
- **Perfil › Tu objetivo**: role + level + interview date (replaces `/plan`'s three coarse roles; the
  plan keeps its time model and uses the role's concepts).
- **Aprender**: header "Objetivo: AI Engineer · Staff · 34 % listo" and a switch "Solo mi rol"; the
  role's concepts first, the rest after.
- **Inicio**: the learn task picks the next concept of your role; once the core skills are covered,
  a line "Tu loop" names the next stage to rehearse.
- **Practicar › Simulacros**: "Tu loop": the role's stages in order, each with its practice, rubric,
  done-mark and whether AI is allowed at the companies that use it.
- **Role page** `/roles/<id>`: what the job is, skills (with your coverage and the posting counts),
  the loop per level, real examples, sources. Reached from Perfil, search and the library.

## New practices, in order of evidence
| # | Stage | Practice | Graded on (rubric) | Seen in |
|---|---|---|---|---|
| 1 | deep-dive | 1-page project brief written in the app, then 45 min of timed follow-ups out loud (problem → your decisions → alternatives → metrics → incident → what you'd change); peer mode like the design round | ownership, real scale and numbers, trade-offs, recall of specifics, business link | Stripe, OpenAI, Anthropic, Databricks, AWS, Meta E6 |
| 2 | progressive | coding problems in 3–4 levels; each level adds tests and the earlier ones must keep passing | working code first, extension without breaking, tests | Anthropic, OpenAI, Scale, Palantir |
| 3 | debugging | a small Python service (one file, 40–90 lines) with 2–3 real bugs and a bug report, run in Pyodide | navigation, tracing, verifying each fix, priorities | Scale, Palantir, Stripe bug bash, Meta, Google |
| 4 | coding-ai | "review the assistant": a task, code an assistant proposed (with seeded, realistic bugs), tests to write; no AI needed in levelup | verify before trusting, find the bugs, explain choices | Meta, Canva, Datadog, Google |
| 5 | decomposition + customer | a vague brief → user, decision, data, v1 in a week, metrics, v2; customer mode with a scripted skeptical VP; peer mode | clarifying first, a named user, realistic v1, push-back handled | Palantir, Databricks, Anthropic, OpenAI FDE, AWS |
| 6 | design-review | a design doc with planted risks: rank the top risks, propose the revision | risk ranking, clarity, usefulness of feedback | Anthropic, Larson's staff loop |
| 7 | ml-design / eval plan | "design the evals before launch" as a design case | golden + regression sets, judge agreement, human review, online signals, thresholds | OpenAI FDE, Scale, Anthropic, Meta |
| 8 | take-home | brief + timebox + your repo link; README written as an RFC in the app | summary, decisions, how to run, tests, security, what's next, time spent | OpenAI FDE, owner's survey |
| 9 | written + async | a prompt per role with a word target, no paste; a Slack-style thread | point first, evidence with numbers, clarity, length | GitLab, Automattic, owner's survey |

The STAR story bank gains blast-radius fields and an LP/values map. Existing practices keep their
place: coding (problems, re-solve, mock), design rounds (+ peer mode), the Gym, projects.

## New content (only where the library has no concept yet)
Already covered: evals, LLM-as-judge, human eval, HITL, guardrails, LLM gateway, model routing,
model migrations, deployment strategies, A/B testing, recsys, learning to rank, feature store,
serving stack, observability, design docs.

To add:
- agent sandboxing (microVMs, gVisor, Firecracker, egress control);
- agent identity and trust boundaries (extends `agent-authz`);
- durable long-running agent sessions (extend `durable-agents`);
- Postgres in practice: RLS policies, reading EXPLAIN ANALYZE, safe migrations;
- Linux and Kubernetes troubleshooting;
- LLM judge agreement with human labels (extend `llm-as-judge`);
- agent incident postmortem;
- secure remote MCP servers;
- interview craft (leadership domain): project deep dive, problem decomposition and discovery, design-doc review, take-home and written answers, async communication.

## Steps (one at a time, each verified and pushed before the next)
- **A.** Research and this spec. Done.
- **B.** Role data, validator and 2 roles end to end (AI Engineer, Backend/Platform). Done.
- **C.** Readiness, then Aprender, Inicio and Perfil. Done.
- **D.** Stage practices, in the order above. Done: problem kinds (`levels`, `debug`, `ai-review`,
  docs/PROBLEMS.md), drills (deep dive, decomposition and customer, design review, take-home,
  written and async; docs/DRILLS.md) with a peer mode, and `case-eval-plan` as a design case.
- **E.** Content gaps. Done: 16 concepts (systems, security, evals, agents, leadership).
- **F.** All 5 roles, then a review loop with independent reviewers. Done.
