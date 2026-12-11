# Roles: prepare for the job, not the topic (spec, draft 2026-12)

## Problem
levelup teaches topics well (concepts, coding, design rounds, the Gym), but companies hire for a
**role** and test it through a **loop**: a recruiter screen, a practical technical screen, a take-home
whose README is graded like a PR, a written interview, a system design, a deep dive into a past
project, values and leadership conversations, sometimes a paid trial. A reader can't answer the two
questions that matter: *"what does this role need?"* and *"am I ready for its loop?"*.
Evidence: the owner's survey of five open roles (Supabase, Provectus, Playrix, Canonical, Automattic,
checked 2026-12-08) plus the role research in `docs/research/` (sources dated).

## Principles
1. **Role first.** You pick a target role (and a date). Ruta, Hoy and Práctica adapt to it.
2. **Every stage has a practice.** Each loop stage maps to a levelup practice with the rubric real
   interviewers use: no stage of a real loop is left without a rehearsal.
3. **Evidence, dated.** A role's skills and stages come from real postings and hiring pages, each with
   a URL and a checked date; `npm run stale` flags the old ones. No invented processes or pay.
4. **Readiness you can see.** One number per role (0–100 %) from what you've actually done, with the
   next gap named. Gamified, but honest: it measures coverage and practice, not a promise of an offer.
5. **Still four places.** No fifth destination: the role is chosen in Tú (and on first visit), shows in
   Ruta's header and Hoy's mission, and its loop lives in Práctica › Simulacros.

## Data: `content/roles/<id>.json` (validated by the content gate)
| Field | What |
|---|---|
| `id`, `title`, `summary` (en/es) | e.g. `ai-platform-engineer` · "AI Platform Engineer" |
| `levels` | what changes at senior / staff / principal (scope, ambiguity, influence), cited |
| `skills[]` | `{ id, title, weight: core \| plus, evidence: "6/8 postings", concepts[], patterns[], projects[], labs[] }` — every id must exist |
| `loop[]` | `{ stage, title, format, graded, practice }` — `stage` ∈ screen, coding, practical, take-home, written, system-design, deep-dive, behavioral, pitch, trial; `practice` names a levelup practice (route or mode) |
| `examples[]` | `{ company, url, checked, note }` — real postings that show the role, dated |
| `sources[]` | `{ title, url, checked }` |

Archetypes (first set): AI Engineer · AI Platform Engineer · Forward Deployed / AI Solutions Architect ·
ML Engineer · Staff Software Engineer · Principal / Architect. (Final list after research.)

## Readiness (pure, unit-tested: `src/lib/readiness.ts`)
`readiness(role, state) = Σ weight(skill) × coverage(skill) + stage practice`, where a skill's coverage
counts its concepts studied, its problem patterns solved and its project milestones done; each loop
stage counts once you've done its practice. Core skills weigh 2×, plus skills 1×. Output: the %,
the weakest core skill, and the next stage to rehearse.

## Where it shows (no new nav)
- **Tú › Tu objetivo**: pick role + interview date (replaces `/plan`'s three coarse roles; the plan
  keeps its time model and uses the role's concepts).
- **Ruta**: header "Objetivo: AI Platform Engineer · 34 % listo" and a switch "Solo mi rol"; the role's
  concepts first, the rest after.
- **Hoy**: the learn task picks the next concept of your role; a fourth optional line, "Tu loop",
  names the next stage to rehearse when the core concepts are covered.
- **Práctica › Simulacros**: "Tu loop": the role's stages in order, each with its practice, rubric and
  done-mark.
- **Role page** `/roles/<id>`: what the job is, skills (with your coverage), the loop, real examples,
  sources. Reached from Tú, search and the library.

## New practices (one per stage that has none yet)
| Stage | Practice | Graded on (rubric) |
|---|---|---|
| take-home | brief + timebox + your repo link; write the README as an RFC in the app | summary, decisions/trade-offs, how to run, tests, security, what's next, time spent |
| written | a prompt per role (e.g. "a technical decision and its trade-offs", "your AI workflow") with a word target; no paste | point first, evidence with numbers, clarity, length |
| deep-dive | guided walkthrough of a project you built (problem → architecture → your decisions → incident → what you'd change), timed, out loud | scope, depth on demand, trade-offs, ownership |
| pitch | discovery-to-architecture in 15 min for a client brief | users, metrics, options, cost, risks, phased plan |
| async | a Slack-style thread (blocked, status, disagreement) | point first, what you tried, what you need, by when |
| practical screen | practical problems (rate limiter, SQL/RLS, slow query, debugging) in the browser | correctness + thinking aloud checklist |

Existing practices keep their place: coding (problems, re-solve, mock), system design rounds (+ peer
mode), STAR story bank, the Gym, projects.

## New content (from the gap list; final after research)
Postgres in practice (RLS policies, reading EXPLAIN ANALYZE, safe migrations) · Linux and Kubernetes
troubleshooting · LLM judge agreement with human labels · agent incident postmortem · LLM gateway
design (deeper) · secure remote MCP servers · forward-deployed discovery · take-home and written
interview craft · async communication.

## Steps
A. Research + this spec (now). B. Role data + validator + 2 roles end to end. C. Readiness + Ruta/Hoy/Tú.
D. Stage practices. E. Content gaps. F. All roles + review loop with two reviewers.
