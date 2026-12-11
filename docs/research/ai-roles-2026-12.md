# AI-focused engineering roles: what is hired and how it is interviewed

Checked 2026-12-11. This extends the owner's survey (`docs/specs/roles.md`) without repeating it: Supabase and Playrix appear only as counted rows
(B4, B5). The sample is 20 postings in 4 archetypes and 10 loops; every source is in §6. A *closed* posting still
shows what the company asked for on its posting date.

**Key findings**
- **Evals are the one skill all four archetypes ask for** (16/20). Postings name the methods: golden sets, regression
  suites, LLM-as-judge, human eval, online A/B tests, release gates.
- **FDE and Applied AI are merging:** Anthropic's FDEs sit on Applied AI, and Scale asks for "Dual Fluency" in both.
- **Lab and FDE loops avoid LeetCode.** They use coding that grows mid-interview, debugging unfamiliar code,
  decomposition of a vague customer problem and a project deep dive.
- **AI-assisted rounds split the market:** Meta (Oct 2025) and Google (2026 pilot) grade how you use AI; Anthropic
  defaults to no AI.
- **MCP is still niche in postings** (4/20: Anthropic, Scale, Supabase, Playrix).

## 1. Archetypes

| Archetype and postings | The job | Level differences shown by sources |
|---|---|---|
| **AI / Applied AI Engineer**: A1 OpenAI Applied AI Eng, Enterprise · A2 Scale Staff Frontier Agents Eng · A3 Google Sr Software ML Eng, Gemini Enterprise · A4 Grafana Labs Staff AI Eng (US remote) | Builds LLM features and agents into a product or a customer system. Owns their quality with evals and makes the model, retrieval, cost and safety calls from prototype to production. | **Senior** (A3): 5 yrs of software + 2 of GenAI; leads design and code reviews. **Staff** (A2): 8+ yrs; finds "reusable patterns that become core capabilities across many enterprise deployments". **Staff** (A4): 7+ yrs; first role of its kind; sets AI governance beyond its own team. |
| **AI / ML Platform Engineer**: B1 Netflix Staff ML SWE (L6) · B2 Uber Staff SWE, Michelangelo · B3 Notion SWE, AI Platform · B4 Supabase · B5 Playrix | Builds the paved road other teams ship AI on: serving, model and provider rollout, eval/trace/replay tooling, guardrails, cost, reliability. | **Mid** (B3): builds primitives and paved paths. **Staff** (B2, 8+ yrs): sets technical direction for serving "thousands of production models". **Staff** (B1): drives programs "without formal authority", decides "what to invest in, defer, or leave alone" and shapes a multi-year roadmap. |
| **FDE / AI Solutions Architect**: C1 Anthropic FDE (Munich, London) · C2 Anthropic Staff FDE · C3 OpenAI FDE · C4 Databricks AI FDE · C5 Google Cloud FDE V · C6 AWS Sr Specialist SA, Agentic AI · C7 Cohere FDE | Embeds with enterprise customers: discovery, scoping, building on their data and systems, then codifying patterns for product. At clouds it leans pre-sales (PoCs, executives). | **FDE** (C1: 4+ yrs in London, 8+ in Munich; C3: 5+): builds production apps and ships MCP servers, sub-agents and agent skills. **Staff** (C2): owns technical strategy for an account or vertical; leads discovery "before a build starts"; sets the quality bar for partner work; unblocks other FDEs; talks to VPs and C-level. |
| **ML Engineer**: D1 Google Staff ML Eng, Ads · D2 Apple Sr/Staff MLE, Search · D3 Spotify Sr MLE, Personalization · D4 DoorDash Sr Staff MLE, Ads | Trains, fine-tunes, evaluates and ships models (ranking, ads, search, domain LLMs) with offline analysis, online experiments and on-call for model health. | **Senior** (D3): owns a ranking system end to end and mentors. **Staff** (D1): 8 yrs of development, 5 launching, 3 in architecture; "owning outcomes… solving ambiguous problems and influencing stakeholders". **Sr Staff** (D4): sets direction for ranking and relevance across teams. |

## 2. Skills table (n = 20)

Counts are postings naming the skill. R = required or core duty; P = plus.

| Skill (concrete) | AI Eng /4 | Platform /5 | FDE-SA /7 | MLE /4 | Total | R / P |
|---|---|---|---|---|---|---|
| LLM/agent evals: graders on representative data, golden sets, regression suites, LLM-as-judge, human eval, release gates | 4 | 4 | 6 | 2 | **16/20** | 15 / 1 |
| Production Python | 4 | 3 | 6 | 3 | **16/20** | 14 / 2 |
| Agents: tool use, planning (ReAct, Plan-and-Execute), multi-agent, human-in-the-loop | 4 | 3 | 6 | 1 | **14/20** | 13 / 1 |
| Observability and tracing, latency and cost per request, on-call | 3 | 5 | 1 | 2 | **11/20** | 7 / 4 |
| Customer discovery, scoping, success criteria, executive stakeholders | 2 | 0 | 7 | 0 | **9/20** | 9 / 0 |
| RAG, retrieval, vector search | 3 | 0 | 4 | 2 | **9/20** | 7 / 2 |
| ML fundamentals and frameworks (PyTorch, TF, XGBoost, scikit-learn) | 1 | 0 | 3 | 4 | **8/20** | 8 / 0 |
| Security, privacy, governance (IAM, PII/PHI de-identification, compliance) | 2 | 2 | 3 | 0 | **7/20** | 5 / 2 |
| Data engineering (SQL, Spark, BigQuery, pipelines) | 1 | 2 | 2 | 1 | **6/20** | 4 / 2 |
| Full-stack / TypeScript | 1 | 1 | 4 | 0 | **6/20** | 2 / 4 |
| ML serving and inference in production at scale | 0 | 3 | 2 | 1 | **6/20** | 4 / 2 |
| Fine-tuning and post-training (SFT, RLHF/DPO/GRPO, LoRA, distillation) | 2 | 0 | 2 | 1 | **5/20** | 4 / 1 |
| Online A/B experiments with statistics | 1 | 1 | 0 | 3 | **5/20** | 4 / 1 |
| MCP servers and integrations | 1 | 2 | 1 | 0 | **4/20** | 3 / 1 |
| Guardrails, fallbacks, hallucination reduction | 2 | 1 | 0 | 1 | **4/20** | 4 / 0 |
| Ranking, recommendation, search relevance | 0 | 1 | 0 | 3 | **4/20** | 3 / 1 |
| Model/provider routing, versioning, controlled rollouts | 0 | 3 | 0 | 0 | **3/20** | 3 / 0 |
| AI coding tools named (Claude Code, Codex, Cursor) | 0 | 0 | 1 | 2 | **3/20** | 3 / 0 |
| Travel to customer sites (20–50%, or every 4–8 weeks) | — | — | 5 | — | **5/7 FDE** | — |
| Cross-team influence, setting technical direction | — | — | — | — | **7/8 staff+** | R |

## 3. Interview loops

| Company (role) | Stages | Signature test | Graded on | Source |
|---|---|---|---|---|
| **OpenAI** (all technical) | Application → intro call → skills assessment (pair coding, take-home or technical tests; maybe more than one) → finals of 4–6 h with 4–6 people over 1–2 days → decision in about a week | Varies by team; some formats "intentionally" allow AI | "well-designed solutions…, high-quality code, optimal performance, and good test coverage"; communication | **Official** |
| **OpenAI** (FDE) | Recruiter 30 min → a 1-week take-home (code, running app, recorded walkthrough) or a Codex-enabled screen → coding 60 min, system design, project deep dive, behavioral | Semantic search over product data that ChatGPT queries; a credit ledger with expiry rules | Customer framing; correctness, then complexity; judgment on AI code; "what evals catch failures before launch" | Unofficial guide; questions candidate-reported |
| **Anthropic** (all roles) | Take-homes and live rounds without AI "unless we indicate otherwise" (policy updated 2025-07-10). Performance take-home cut from 4 h to 2 h, then rebuilt as puzzles | Optimize code for a simulated accelerator; score in clock cycles. Rebuilt because Claude Opus 4.5 "matched the best human performance in 2 hours" | Cycles under a threshold; "Judgment about how to invest in tooling" | **Official** (policy; blog 2026-01-21) |
| **Anthropic** (Applied AI / FDE) | Recruiter 30 min → Python 60 min → build of 3–4 h → customer roleplay 60–90 min → onsite 4–5 h (design, values, deep dive) | Discovery call where the interviewer plays a buyer (e.g. a VP of Engineering; the guide says to practise against "a skeptical fictional buyer"); a multi-tenant Claude deployment | Failure modes, ambiguity, an eval harness, safety reasoning | Unofficial (vendor blog 2026-05-29, from Glassdoor) |
| **Palantir** (FDSE) | Recruiter 30 min → screen (CodePair, Karat or HackerRank) → 3 × 60 min from decomposition, learning, coding, re-engineering, design → HM 60 min re-tests the weakest area | Decomposition: "improve traffic in NYC". Learning: extend an unfamiliar library from its docs | Structure, a named user, data (sources, schemas, APIs), a realistic v1; speed of learning | Unofficial guides |
| **Databricks** (AI FDE) | Recruiter → screen 45–60 min (SQL, a RAG workflow) → notebook coding 60 min → decomposition 60 min → values → hiring committee; remote, 4–6 weeks | A vague goal → KPI → pipeline → app | Clarifying for 5–15 min, business framing, six named values | Unofficial guide; threads report 6 rounds |
| **Scale AI** (FDE) | OA 60 min → recruiter → screen 60 min → onsite of 5: credo, coding, **debugging**, design, HM; about 2 months | Multi-file codebase with a live model endpoint and a prompt-hashing bug; claims backend from emails and PDFs | Completion over complexity, tracing, LLM cost; HM decides FDE vs SWE | Unofficial guide; questions candidate-reported |
| **Meta** (SWE, ML) | Recruiter → coding 45 min → 4–6 × 45 min onsite: coding (one may be AI-enabled, 60 min), ML design, behavioral → committee + team match | AI round: fix, extend, optimize a repo; candidate picks the model; the AI cannot edit. Design: Reels ranking, ads CTR | Verification vs "blind trust"; data, features, model, evaluation, deployment | Unofficial guide (2026-10-23); CoderPad (vendor) |
| **Google** (SWE, pilot) | In 2026, a Gemini "code comprehension" round for junior and mid levels on select US teams: read, debug and optimize code | "human-led, AI-assisted" | "AI fluency, including prompt engineering, output validation, and debugging skills" | Unofficial (BI report via guide; Google confirmed Gemini) |
| **AWS** (SA, GenAI) | Screen 45–60 min by an SA → loop of 4–6: design, deep dive, **presentation 30–60 min** (or a written work sample), LP rounds with a Bar Raiser who can veto | Present a delivered project; RAG over large docs; prompt vs retrieve vs fine-tune on Bedrock | Clarity, audience, composure; LP stories with numbers | Unofficial guide + Glassdoor |

## 4. Recurring interview tasks (more than one loop)

| Task | Loops | Graded on |
|---|---|---|
| **Decompose a vague customer problem** (traffic prompts: "improve traffic in NYC" in Palantir guides, "use city traffic data to reduce congestion" in Databricks guides) | Palantir, Databricks, Anthropic roleplay, OpenAI FDE, AWS | Clarifying first; a named user and decision; data and APIs; a v1 that ships in about a week; metrics; v2 |
| **Design enterprise RAG** | OpenAI FDE, Scale ("privacy and latency"), AWS, Databricks, Anthropic | Chunking and embeddings, retrieval quality, tenancy and privacy, cost and latency, fine-tune or not |
| **Design the evals before launch** | OpenAI FDE, Scale ("safety and helpfulness"), Anthropic, Meta ML design | Golden and regression sets, LLM-as-judge, human review, online signals, thresholds |
| **Coding that grows mid-interview** | OpenAI FDE, Scale, Palantir learning, Meta AI-enabled | Working code first, extension under new constraints, tests |
| **Read or debug an unfamiliar codebase** | Scale, Palantir, Meta, Google | Navigation, tracing, verifying each fix, prioritizing |
| **AI-assisted round** | Meta, Google, OpenAI FDE (reported); Anthropic does the opposite | Validating AI output, debugging, explaining your process |
| **Customer conversation or presentation** | Anthropic, AWS, Databricks (some loops) | Discovery, audience adaptation, composure under push-back |
| **Project deep dive** | OpenAI FDE, Anthropic, AWS, Meta L6 screen (candidate-reported) | Ownership; why each decision and its cost; how it was evaluated |
| **Values against a published list** | AWS (16 LPs), Scale credo, Databricks values, Anthropic mission | Stories mapped to the list, with numbers |
| **Take-home from a customer brief** | OpenAI FDE (1 week), Anthropic (3–4 h, no AI unless allowed) | Framing, build quality, write-up |

## 5. What separates staff and principal

| Dimension | Posting language | How loops test it |
|---|---|---|
| **Scope** | "Own technical strategy for a key account or vertical" (C2); "thousands of production models" (B2) | Project deep dive (OpenAI); an L6 screen on past work only (Meta, candidate-reported) |
| **Ambiguity** | "solving ambiguous problems" (D1); discovery "before a build starts" (C2) | Decomposition; customer roleplay; HM re-tests the weakest area (Palantir) |
| **Influence** | "without formal authority" (B1); "across multiple teams" (B2); VP and C-level (C2) | LP rounds graded on the scope of your role; Bar Raiser veto (AWS) |
| **Strategy** | "what to invest in, defer, or leave alone" (B1); codify reusable patterns (A2, C1, C3) | More design rounds: Meta E6 usually gets 2 ML design rounds, E4/E5 usually 1 (unofficial) |
| **Multiplier** | Unblock other FDEs, set the bar for partners (C2); mentor (A4, D3) | No dedicated round found |

No company publishes a staff-specific loop for these roles; this section rests on postings and candidate reports.

## 6. Sources (all checked 2026-12-11)

**Postings** (O = company or ATS page, M = mirror)
- A1 O [OpenAI Applied AI Eng](https://openai.com/careers/applied-ai-engineer-enterprise-san-francisco/) · A2 O [Scale Staff Frontier Agents Eng](https://job-boards.greenhouse.io/scaleai/jobs/4720487005) · A3 M [Google Gemini Enterprise](https://jobs.anitab.org/companies/google-24698/jobs/77666017-senior-software-ml-engineer-ai-ml-genai-gemini-enterprise) · A4 M [Grafana Staff AI Eng](https://builtin.com/job/staff-ai-engineer-people-technology-us-remote/8850720) (closed 2026-05-19)
- B1 M [Netflix L6](https://www.workingnomads.com/jobs/staff-ml-software-engineer-l6-platform-systems-aims-engineering-netflix-1858667) (expired) · B2 M [Uber Michelangelo](https://jobs.anitab.org/companies/uber/jobs/66919502-staff-software-engineer-ai-platform-michelangelo) (closed) · B3 M [Notion AI Platform](https://jobs.thrivecap.com/companies/notion-2/jobs/86411044-software-engineer-ai-platform) (posted 2026-07-15, closed) · B4–B5: the owner's survey (`docs/specs/roles.md`)
- C1 O [Anthropic FDE Munich](https://job-boards.greenhouse.io/anthropic/jobs/5391016008), M [London](https://jobs.generalcatalyst.com/companies/anthropic/jobs/93102649-forward-deployed-engineer) (2026-09-14) · C2 M [Anthropic Staff FDE](https://jobs.generalcatalyst.com/companies/anthropic-2-329084eb-3341-4fee-bf5f-ca45f33adaab/jobs/97105001-staff-forward-deployed-engineer) (2026-10-15) · C3 O [OpenAI FDE](https://openai.com/careers/forward-deployed-engineer-(fde)-sf-san-francisco/) · C4 O [Databricks AI FDE](https://www.databricks.com/company/careers/professional-services-operations/ai-engineer--forward-deployed-engineering-ai-fde-8546367002) · C5 M [Google FDE V](https://jobs.anitab.org/companies/google-2-6e248a84-5b9b-4601-aff7-7c2e9e285b9c/jobs/98941912-forward-deployed-engineer-v-genai-google-cloud) (2026-11-04) · C6 M [AWS SA Agentic AI](https://jobs.anitab.org/companies/amazon-3-60ad394d-c673-4474-9694-344b0cae748f/jobs/90513927-senior-specialist-solutions-architect-agentic-ai-ags-specialist-solutions-architects) (closed) · C7 M [Cohere FDE](https://builtin.com/job/forward-deployed-engineer-agentic-platform/9520808)
- D1 M [Google Staff ML](https://jobs.anitab.org/companies/google-24698/jobs/91240882-staff-ml-engineer-search-ads-auto-bidding) (2026-08-26, closed) · D2 M [Apple](https://jobs.anitab.org/companies/apple/jobs/77289903-senior-staff-machine-learning-engineer-apple-search-knowledge-platforms) (2026-01-21) · D3 M [Spotify](https://builtin.com/job/senior-machine-learning-engineer-personalization/8791412) (removed 2026-05-06) · D4 O [DoorDash](https://job-boards.greenhouse.io/doordashusa/jobs/7980080)

**Interview processes**
- Official: [OpenAI interview guide](https://openai.com/interview-guide/) · [Anthropic candidate AI guidance](https://www.anthropic.com/candidate-ai-guidance) · [Anthropic, AI-resistant technical evaluations](https://anthropic.com/engineering/AI-resistant-technical-evaluations)
- Unofficial guides: Aced on [OpenAI FDE](https://www.aced.io/guides/openai-forward-deployed-engineer-interview), [Palantir](https://www.aced.io/guides/palantir-forward-deployed-engineer-interview), [Databricks](https://www.aced.io/guides/databricks-forward-deployed-engineer-interview), [Scale](https://www.aced.io/guides/scale-ai-forward-deployed-engineer-interview), [AWS SA](https://www.aced.io/guides/amazon-solutions-architect-interview), [Google AI round](https://www.aced.io/blog/google-ai-coding-interview) · [DesignGurus, Palantir decomposition](https://www.designgurus.io/answers/detail/what-is-the-palantir-decomposition-interview-how-the-fde-round-works) · [Perspective AI, Anthropic](https://getperspective.ai/blog/anthropic-applied-ai-engineer-interview-process-frontier-lab-2026) · [Prepfully, Meta MLE](https://prepfully.com/interview-guides/meta-machine-learning-engineer.md) · [CoderPad, Meta](https://coderpad.io/blog/hiring-developers/ai-in-the-interview-is-not-cheating-it-is-the-job-according-to-meta/)
- Candidate reports seen only in search results: [Meta L6 (Glassdoor)](https://www.glassdoor.com/Interview/Meta-Interview-E40772-RVW103151353.htm) · [Databricks AI FDE (1point3acres)](https://www.1point3acres.com/interview/thread/1166124)

**Unverified or excluded:**
- Meta SWE-ML, Uber Staff MLE (GenAI) and Mistral postings appeared only in search snippets, and their pages were
  blocked, so they are not counted.
- No loop for AI/ML Platform roles was found. The ML-platform prompts that prep sites list (feature store, model
  serving) are unverified.
- Pay was not compiled.
- Perspective AI's "60%" filter rate and "strongest predictor" claim are unsourced and not used.
