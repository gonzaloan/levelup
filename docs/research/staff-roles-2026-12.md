# Staff / Principal SWE and Software / AI Architect: postings and loops

Checked 2026-12-11. 22 live postings read in full from the companies' own job-board APIs (Greenhouse, Ashby,
amazon.jobs); loops from official pages where they exist, otherwise prep guides and candidate reports (marked).
Extends the owner's survey (`docs/specs/roles.md`); its five companies are not repeated.

**Headlines**
- At staff+, the loop keeps the senior rounds but adds a **past-project deep dive or presentation**, and guides
  agree the **system design round decides the level** (down-levelling to senior is the common outcome).
- Postings ask for **multi-team leadership without authority** (7/7 infra postings), **setting technical direction**
  (7/8 AI-team postings) and **turning ambiguity into a sequenced plan** far more than for any single technology.
- AI changed loops in two opposite directions: **AI-assisted coding rounds** (Canva, Meta, Datadog, some OpenAI)
  vs **AI-free / in-person rounds** (Anthropic default, Google ≥1 in-person round, Cloudflare in-person at offer).
- "Applied AI Architect" is a customer-facing title whose seniority varies from 3+ years (Anthropic) to 10+ (Datadog
  "Distinguished"); internal "Architect" titles sit at principal level (Twilio: 15+ years).

## 1. Archetypes

| ID | Archetype | The job in 2 lines |
|---|---|---|
| A | Staff/Principal backend, platform, infra | Owns the technical direction of a critical area (storage, deploy safety, compute fleet, DR). Leads multi-team, multi-quarter work and still codes on the critical path. |
| B | Staff+ on AI product/platform teams | Same as A, applied to agent runtimes, model serving, evals and AI features; partners with research and product, and must use AI tools daily. |
| C1 | Internal software architect | Principal-level owner of a platform's primitives, contracts and standards (RFC → production), hands-on. |
| C2 | Customer-facing applied-AI architect | Technical owner for a customer portfolio: discovery, architecture, prototypes, evals, path to production; feeds product. |

**Level differences (from postings and published ladders)**

| | Staff | Senior Staff / Principal |
|---|---|---|
| Scope | "multi-year, multi-team product or platform goals" (Dropbox IC5) | "org/company-wide multi-year, multi-team goals" (Dropbox IC6) |
| Reach | "increasingly influencing the roadmaps of other … teams" (IC5) | "influence the technical strategy of a group"; "transcend organizational boundaries" (IC6) |
| Strategy | turn "an ambiguous problem into an architecture and a sequenced plan that several engineers can execute in parallel" (GitLab Staff) | "target state, principles, priorities, and migration sequencing" (GitLab Principal); "multi-year technical strategy", "primary technical decision-maker … org-wide scope" (Anthropic Sr Staff API) |
| People | grow engineers "through design reviews and mentorship" (GitLab Staff) | "Mentor … Staff-level engineers" (Anthropic Sr Staff); "coach Senior and Staff Engineers" (GitLab Principal) |
| Years stated | 8+ (Anthropic Staff+), 10+ (Stripe, Databricks Staff) | 10+ (Cloudflare, GitLab, OpenAI, AWS Principal); 12+ (Anthropic, Databricks Sr Staff); 15+ incl. 5+ as architect (Twilio) |
| Code | Dropbox: code-fluency expectations do not rise past IC4 | yet every posting stays hands-on: "move fluidly between writing production code, designing new systems, and reviewing the proposals of other senior engineers" (Cloudflare Principal) |

Level is often set during the loop: GitLab's Senior-or-Staff posting says "The level will be determined during the hiring process"; Cohere hires "Staff/Senior Staff" and AWS "Principal, Senior Principal and Distinguished" on one req.

## Postings read (all live 2026-12-11; range = first range as posted: salary, or OTE for commissioned roles; currency as posted)

| ID | Company, title | Location | Range |
|---|---|---|---|
| A1 | Stripe, Staff SWE, High Availability & DR | US/Canada remote-eligible | n/p |
| A2 | Datadog, Staff SWE, Transactional Storage | Madrid, hybrid | n/p |
| A3 | Cloudflare, Principal SWE, Distributed Systems (Config, Test, Deploy) | Hybrid US | $230–288K |
| A4 | GitLab, Staff Backend, Database Automation (Go) | Remote US/CA | $152.8–259.2K |
| A5 | Databricks, Principal Eng, Compute Fleet Mgmt | Bellevue | $264.3–322.3K |
| A6 | Anthropic, Staff+ SWE, Distributed Systems | SF/NYC | $320–485K |
| A7 | GitLab, Principal Eng, Monetization | Remote US/CA | $223–317K |
| B1 | Anthropic, Staff+ SWE, Claude Managed Agents | SF/NYC | $405–485K |
| B2 | Databricks, Sr Staff SWE, Agentic Applications | Mountain View | $198.2–272.6K |
| B3 | Databricks, Staff Backend SWE, AI Platform (Model Serving) | SF | $192–260K |
| B4 | GitLab, Staff Backend, Trusted Agentic Development | Remote Poland | n/p |
| B5 | Stripe, Staff Eng, ML Platform | SF/SEA/NYC | n/p |
| B6 | Cohere, Staff/Sr Staff SWE, Agent Infrastructure | Toronto, remote | $240–360K |
| B7 | OpenAI, Principal SWE, ChatGPT Education & Learning | SF/NYC | $459–536K |
| B8 | AWS, Principal/Sr Principal/Distinguished Eng, Agentic AI | Bellevue | base $200.1–270.6K + RSU |
| C1 | Twilio, Architect, Software Engineering | Remote US | $274.2–308.5K (SF) |
| C2 | Coinbase, Sr Staff Technical Architect, Unified Trading | Remote US | $253.9–298.7K |
| C3 | Anthropic, Applied AI Architect, Commercial | SF/NYC | $240–315K |
| C4 | OpenAI, Applied AI Architect | NYC | $156.6–276K + commission |
| C5 | Databricks, Applied AI Architect | US | $180–247.5K |
| C6 | AWS, Principal GenAI Specialist SA, UKI | London | n/p |
| C7 | Datadog, Distinguished Architect, AI | NY/SF | $330–440K |

Also read for level evidence: Anthropic Senior Staff SWE, API.

## 2. Skills tables

**A. Backend/platform/infra (n=7)**

| Skill | Count | Req/plus |
|---|---|---|
| Design and operate large distributed systems: HA, replication, failover, SLOs (e.g. 99.99%) | 7/7 | req |
| Lead multi-team, multi-quarter initiatives; drive consensus without authority | 7/7 | req |
| Ambiguous problem → architecture + sequenced plan / migration path | 6/7 | req |
| Cost/capacity trade-offs or targets (Databricks: ≥60% utilization) | 4/7 | req |
| Safe change: progressive release, health-mediated deploys, upgrades validated by replaying production traffic, no "big bang" rewrite | 3/7 | req |
| Mentor engineers, incl. seniors, often through design reviews | 4/7 | req |
| Use LLMs/agents to plan, write, review and test code | 3/7 | req |
| Build infra *for* agent workloads (agent-driven DB provisioning, agent sandboxes with egress control, audit) | 2/7 | req |
| IaC and multi-cloud | 3/7 | req/plus |
| Operate what you build in production (on-call named by GitLab) | 3/7 | req |
| Strong written async communication | 2/7 (both all-remote GitLab) | req |
| Public evidence: talks, OSS, widely read posts | 1/7 | plus |

**B. Staff+ on AI teams (n=8)**

| Skill | Count | Req/plus |
|---|---|---|
| Set technical direction for a 0→1 or multi-team AI initiative | 7/8 | req |
| Distributed systems or scalable-services depth: durability, consistency, failure modes, cost | 6/8 | req |
| Built LLM/agent systems in production (tool execution, context management, memory, multi-agent) | 7/8 (3 required, 4 preferred) | mixed |
| Product sense: API design "as a craft", partner PM/design, map non-engineers' workflows to agent architecture | 5/8 | req |
| Mentoring | 5/8 | req |
| Use AI coding tools as a core workflow; "opinions about what makes an agent harness good" (B1) | 4/8 | req |
| Partner with research teams | 4/8 | req |
| Evals for non-deterministic output: per-workflow quality criteria, behavioral regression suites, learning from what humans approve/edit/reject (B2); harness evals vs research baselines (B1); catching code that passes tests but is wrong (B4) | 3/8 | req/plus |
| Human-in-the-loop as a system property: proposal/commit separation, diff review, approval routing, audit log, guardrails (B2); agent identity and trust boundaries (B6) | 2/8 | req |
| Model serving/inference: routing, caching, autoscaling, CPU/GPU, low latency | 3/8 | req |
| Sandboxed code execution (microVMs, gVisor, Firecracker) and multi-tenant isolation | 2/8 | req/plus |
| Durable long-running sessions/workflow engines (resume after disconnect) | 2/8 | req/plus |

**C. Architects (n=7: C1–C2 internal, C3–C7 customer-facing)**

| Skill | Count | Req/plus |
|---|---|---|
| Distributed systems / cloud architecture depth | 7/7 (1 as plus) | req |
| Hands-on: prototypes, working code (6/7; Datadog asks for hands-on credibility and whiteboarding); Databricks: "you must demonstrate live coding" (Python, SQL) | 7/7 | req |
| LLM app patterns: RAG, tool calling, multi-agent, MCP/A2A (C6) | 6/7 | req |
| Executive/customer discovery, whiteboarding, presentations | 5/7 | req |
| Reusable blueprints/patterns and structured feedback to product | 5/7 | req |
| Eval frameworks and success criteria (accuracy, latency, cost, safety) | 4/7 | req/plus |
| Guardrails, governance, security/privacy, responsible AI | 3/7 | req |
| Travel (occasional to 50%) | 3/7 | req |
| Build consensus and standards across teams; RFC → production; build-vs-buy | 2/2 internal | req |
| Judgment on "when to accelerate with AI and when to apply deep" expertise (C1); "responsible use of generative AI, with human oversight" (C2) | 2/2 internal | req |

## 3. Interview loops

| Company (level) | Stages | Signature test | Graded on | Source |
|---|---|---|---|---|
| Anthropic (Staff+ SWE) | Recruiter 15–30 min → ~90 min CodeSignal OA, 4 progressive levels (some roles) → 50–60 min screen → virtual onsite: coding, system design, past-project deep dive, HM behavioral, culture → references, team match | Review an existing design doc (batch sampling service), then deep dive on failure handling and overload protection | Extending code without breaking earlier levels; failure modes; own views on mission trade-offs. **No AI** in take-homes or live interviews unless told; a performance take-home was redesigned (Jan 2026) after Claude Opus 4.5 matched top candidates | Unofficial guide; 1 candidate report; AI policy official |
| OpenAI (SWE, incl. senior+) | Résumé review (~1 week) → intro call → skills assessment (pair coding, take-home or test) → finals 4–6 h with 4–6 people over 1–2 days, virtual by default | 45-min project presentation with slides, mostly follow-up questions; practical multi-part coding | Official: "well-designed solutions, high-quality code, optimal performance, and good test coverage", collaboration. Guide: direct ownership, real scale, stakeholders. Some rounds allow AI | Official page + unofficial guide |
| Google (L6) | Hiring assessment → recruiter → 2×45 min coding → onsite: 1–2 coding, 2×60 min system design, role-related knowledge, Googleyness & Leadership → committee → team match | Two design rounds | Global-scale trade-offs; influence without authority; L5 offer if design is senior-level | Unofficial guide; ≥1 in-person round (CEO, Jun 2025) |
| Meta (E6) | Recruiter → 1 h screen → 4–5 rounds: coding (classic + 60 min AI-enabled, multi-file), 2 design/product architecture, behavioral, optional project retrospective | AI-enabled coding in CoderPad | Behavioral "blast radius" (teams affected, conflicts resolved); design sets level | Unofficial guide; press (404 Media, 29 Jul 2025) |
| Amazon (Principal) | Individual "interview loop"; LPs probed in every round; a Bar Raiser from another team | 1–2 stories per Leadership Principle (16) plus design | LPs; Principal Engineering tenets (9, e.g. "Respect what came before") | Official; round counts unverified |
| Stripe (Staff) | Recruiter 30 min → 1 h tech screen → recruiter → onsite: coding, system design, bug bash, **presentation** (replaces integration at staff+), behavioral with HM or a "Leveler" | 1-page doc on a past project, presented to a staff engineer + note-taker | Business context, scoping, decisions under changing constraints, influence without authority; weak business framing → lower level | Unofficial guide (interviewing.io) |
| Databricks (backend, all levels) | Recruiter 30 min → 1 h tech screen → team match → 4–6×1 h panel → committee → references → offer | Domain Deep Dive on "architectural and scaling challenges you've solved"; System Programming (threads, I/O, caching in pseudocode) | Production code with tests and Big-O; consistency, replication, failure handling; cross-team leadership "relevant to your career level" | Official PDF (Apr 2025) |
| GitLab (Staff Backend, all-remote) | 30 min recruiter → 90 min technical with an engineer → 60 min EM → 60 min Director | Level set in process | Written async communication (posting) | Official handbook |
| Linear (Senior/Staff, remote) | Recruiter/HM → 3–4 interviews ("coding, architecture, and design decisions") → paid 2–5 day work trial | Work trial with a project team on internal tools | Independent feedback, blind vote, prefers unanimous; 4–6 weeks total | Official (28 Apr 2026) |
| Datadog | Screen → face-to-face rounds → take-home (some) → executive (some) | AI-assisted coding interview for some roles, announced in advance | "how effectively you leverage AI to solve problems, reason through solutions"; AI banned in other rounds; take-homes defended live | Official (AI page 13 May 2026) |
| Canva (backend, frontend, ML) | AI-Assisted Coding replaces the CS-fundamentals screen | Ambiguous multi-step build (e.g. airport takeoff/landing control) | Decomposition, judgment, finding bugs in AI output, production standard | Official (11 Jun 2025) |
| AWS Solutions Architect (incl. Principal L7) | OA (sometimes) → recruiter → 45–60 min tech screen → 4–6 interviews | 30–60 min presentation (own project or given scenario) or written work sample (debug CloudFormation + customer proposal) | 2–3 LPs per interviewer, Bar Raiser veto; trade-offs, cost, RTO/RPO; GenAI increasingly in design | Unofficial guide |

Cloudflare's postings state offer-stage candidates "may be asked to attend an in-person interview" (official).

## 4. Recurring interview tasks

| Task | Seen in | How it is graded |
|---|---|---|
| Past-project deep dive / presentation (45–60 min; slides or a 1-pager) | Stripe, OpenAI, Anthropic, Databricks, Meta E6 (optional), AWS SA; Ashby's own loop | A project you "led and made critical decisions for"; alternatives and trade-offs; real metrics and scale; business link; recall of specifics (data model, milestones). Weak: CRUD, unreleased, pure migration, politics (Ashby) |
| System design at staff depth (2 rounds at Google, Meta); guides say it sets the level | Google, Meta, Databricks, OpenAI, Anthropic, Stripe | Staff "lead almost the entire interview", depth "in multiple areas", name limits of own design (Hello Interview); failure modes, multi-region, evolution |
| Design-doc / code review | Anthropic (reported); Larson's staff loop | Rank highest-risk gaps, propose a revision; review feedback judged on "empathy, clarity and usefulness" |
| Practical, extending coding (not puzzles) | OpenAI, Anthropic, Stripe (integration in unfamiliar repo, bug bash), Databricks, Meta | Working code fast, tests, earlier behavior kept, systematic debugging |
| AI-assisted coding | Canva, Meta, Datadog, some OpenAI | When to use AI, catching its bugs, explaining choices |
| Cross-team leadership behavioral | Meta, Google, Amazon, Stripe, Databricks | Teams affected, inter-team conflict, influence without authority, owning failures |
| Mission/values round | Anthropic, OpenAI | Own view on AI risk and trade-offs, "not just agree" (candidate quote) |
| Written artifact or work trial | Stripe 1-pager, AWS work sample, Linear paid trial | Clarity, scoping, delivery in real tooling |
| Domain depth | Google RRK, Databricks "Database Papers" (open-book seminar) | Depth in one area |

Recurring design prompts (candidate/guide-reported): rate limiter (Stripe coding; OpenAI "distributed rate limiter for an LLM inference API"); webhook delivery and metrics collector (Stripe); payment system with idempotency (OpenAI, Databricks); job scheduler (OpenAI); large model file distribution and batched model runs (Anthropic); chat app at 100–1,000× load (OpenAI).

## 5. What separates staff/principal, and how loops test it

| Signal | Postings/ladders | Tested by |
|---|---|---|
| Scope and blast radius | Dropbox IC5 vs IC6; Meta "blast radius" | Deep dive (project scope, impact); behavioral (how many teams) |
| Ambiguity → plan | GitLab Staff; Datadog, Stripe, Databricks postings | Vague design prompt; candidate drives requirements and sequencing |
| Influence without authority | 7/7 infra postings; Cloudflare "driving consensus … across multiple teams" | Google G&L, Stripe presentation, Amazon LPs |
| Technical strategy | GitLab Principal "target state … migration sequencing"; Anthropic Sr Staff "multi-year" | Follow-ups on how the design evolves; deep-dive questions on sequencing |
| Judgment over knowledge | Hello Interview: "not just knowledge, but wisdom"; Larson signals: self-awareness, judgment, collaboration, communication, development | Design-doc review, trade-off defence, failure stories |

Larson's four staff archetypes (Tech Lead, Architect, Solver, Right Hand) explain why loops vary; he advises asking what each round evaluates, since early-career panels rarely produce Staff+ offers.

## 6. Implications for levelup
- Drills: project deep dive (1-pager + 45-min follow-up rubric), design-doc review (rank risks, revise), design mock the learner leads.
- Two coding modes: AI-assisted (judge the AI's output) and AI-off.
- Story bank with blast-radius fields (teams affected, conflict, decision, outcome), mapped to Amazon's 16 LPs.
- Agent-platform design prompts from B1/B2/B6: sandboxed execution, durable sessions, HITL approval, eval regression.

**Unverified:** Zendesk's staff document-writing exercise (page returned 403); Microsoft's "As Appropriate" principal round (third-party only); Amazon principal round counts (2022 forum post); which AI tools Meta's round offers (sources conflict); which Google roles get the in-person round.

## Sources (all checked 2026-12-11)

Postings (job-board APIs; URLs are the public listings)
- A1 https://stripe.com/jobs/search?gh_jid=8209967 · A2 https://careers.datadoghq.com/detail/8441588/ · A3 https://boards.greenhouse.io/cloudflare/jobs/8038898 · A4 https://job-boards.greenhouse.io/gitlab/jobs/8770702002 · A5 https://databricks.com/company/careers/open-positions/job?gh_jid=8334738002 · A6 https://job-boards.greenhouse.io/anthropic/jobs/5424404008 · A7 https://job-boards.greenhouse.io/gitlab/jobs/8895468002
- B1 https://job-boards.greenhouse.io/anthropic/jobs/5395767008 · B2 https://databricks.com/company/careers/open-positions/job?gh_jid=8635182002 · B3 https://databricks.com/company/careers/open-positions/job?gh_jid=8367021002 · B4 https://job-boards.greenhouse.io/gitlab/jobs/8978340002 · B5 https://stripe.com/jobs/search?gh_jid=7939868 · B6 https://jobs.ashbyhq.com/cohere/529b2dd6-4be3-49db-97cd-781f4897540b · B7 https://jobs.ashbyhq.com/openai/40de0618-fb19-443d-85fd-ba690d3721a8 · B8 https://www.amazon.jobs/en/jobs/10602945 · Sr Staff API https://job-boards.greenhouse.io/anthropic/jobs/5134895008
- C1 https://job-boards.greenhouse.io/twilio/jobs/8448058 · C2 https://www.coinbase.com/careers/positions/8144772 · C3 https://job-boards.greenhouse.io/anthropic/jobs/5192805008 · C4 https://jobs.ashbyhq.com/openai/e665817a-bf86-4208-8cf3-c1754c28b401 · C5 https://databricks.com/company/careers/open-positions/job?gh_jid=8933544002 · C6 https://www.amazon.jobs/en/jobs/10606370 · C7 https://careers.datadoghq.com/detail/7966795/

Official hiring pages and ladders
- OpenAI interview guide: https://openai.com/interview-guide/
- Anthropic candidate AI guidance: https://www.anthropic.com/candidate-ai-guidance ; AI-resistant take-homes (21 Jan 2026): https://www.anthropic.com/engineering/AI-resistant-technical-evaluations
- Databricks interview prep (Apr 2025): https://www.databricks.com/sites/default/files/2025-04/engineering-careers-site-interview-prep-april-2025-002.pdf
- GitLab Backend Engineer job family + hiring process: https://handbook.gitlab.com/job-families/engineering/backend-engineer/
- Linear, How we hire (28 Apr 2026): https://linear.app/now/how-we-hire-at-linear
- Datadog candidate experience: https://careers.datadoghq.com/candidate-experience ; AI guidelines (13 May 2026): https://careers.datadoghq.com/candidate-experience/interviewing-at-datadog-ai-guidelines/
- Canva, AI in interviews (11 Jun 2025): https://www.canva.dev/blog/engineering/yes-you-can-use-ai-in-our-interviews
- Amazon interview loop: https://atoz.amazon/en-us/jobs/hiring-process/interview-loop ; Bar Raisers (22 May 2024): https://www.aboutamazon.com/news/workplace/amazon-job-interview-questions-tips-bar-raisers ; PE tenets: https://atoz.amazon/en-us/jobs/principal-engineering-community/tenets
- Dropbox career framework IC5/IC6: https://dropbox.github.io/dbx-career-framework/ic5_staff_software_engineer.html , https://dropbox.github.io/dbx-career-framework/ic6_principal_software_engineer.html
- Ashby past-projects deep dive (25 Jul 2025): https://www.ashbyhq.com/resources/engineer-past-projects-deep-dive

Press
- 404 Media on Meta AI-enabled interviews (29 Jul 2025): https://www.404media.co/meta-is-going-to-let-job-candidates-use-ai-during-coding-tests/
- Entrepreneur on Google in-person round (18 Aug 2025): https://www.entrepreneur.com/business-news/google-mckinsey-reintroduce-in-person-interviews-due-to-ai/496041

Unofficial guides and candidate reports
- Hello Interview: Anthropic staff https://www.hellointerview.com/guides/anthropic/staff ; Google L6 https://www.hellointerview.com/guides/google/l6 ; Meta E6 https://www.hellointerview.com/guides/meta/e6 ; level expectations https://www.hellointerview.com/blog/the-system-design-interview-what-is-expected-at-each-level
- interviewing.io Stripe: https://interviewing.io/stripe-interview-questions ; Meta AI round: https://interviewing.io/blog/how-to-use-ai-in-meta-s-ai-assisted-coding-interview-with-real-prompts-and-examples
- Aced (ex-Exponent): OpenAI SWE https://www.aced.io/guides/openai-software-engineer-interview ; Stripe https://www.aced.io/companies/stripe ; AWS SA https://www.aced.io/guides/amazon-solutions-architect-interview ; Anthropic staff report https://www.aced.io/experiences/anthropic-staff-software-engineer-interview-243751
- Will Larson: staff-plus loop (2020) https://lethain.com/staff-plus-interview-process/ ; interviewing for staff-plus (2020) https://lethain.com/interviewing-staff-plus-roles/ ; archetypes https://staffeng.com/guides/staff-archetypes/
