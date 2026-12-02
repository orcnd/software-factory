# Practices for running coding agents reliably (2025-2026), seen from a one-person factory

Researched 2026-12-02. Scope: engineering practices, not named company factories (StrongDM, Stripe Minions,
OpenAI harness engineering, Factory.ai and Strands are covered in a separate note; StrongDM appears here only where
its "scenario" idea is the practice being described). Every claim carries its URL. Where a figure came from a
secondary source or a vendor, that is said.

Context read first: `docs/research/context.md` (one owner, Claude Code CLI only, markdown state, owner approves every
commit and release, pain points: context loss, no visibility, text-wall reports, approvals in chat, serial work,
manual and honesty-based verification, long benchmark and release runs).

---

## 1. Spec-driven development (SDD)

### Sources

| Source | Date | Author |
|---|---|---|
| [Spec-driven development with AI: Get started with a new open source toolkit](https://blog.github.com/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/) | 2025-09-02 | Den Delimarsky, GitHub |
| [Diving Into Spec-Driven Development With GitHub Spec Kit](https://developer.microsoft.com/blog/spec-driven-development-spec-kit/) | 2025-09-15 | Den Delimarsky, Microsoft Developer Blog |
| [Spec Kit project site](https://github.github.com/spec-kit/) | live page | GitHub |
| [Kiro docs: specs concepts](https://kiro.dev/docs/specs/concepts) and [feature specs](https://kiro.dev/docs/specs/feature-specs/) | live pages | AWS Kiro |
| [Kiro is generally available](https://kiro.dev/blog/general-availability/) | 2025-11-17 | Nikhil Swaminathan, Dragos Ilinca |
| [Kiro docs: correctness / property-based testing](https://kiro.dev/docs/specs/correctness/) | live page | AWS Kiro |
| [Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html) | 2025-10-15 | Birgitta Böckeler, Thoughtworks |
| [Thoughtworks Radar: spec-driven development](https://www.thoughtworks.com/radar/techniques/spec-driven-development) and [GitHub Spec Kit](https://www.thoughtworks.com/en-cl/radar/languages-and-frameworks/github-spec-kit) | Nov 2025 and Apr 2026 | Thoughtworks |
| [Tessl launches spec-driven framework and registry](https://tessl.io/blog/tessl-launches-spec-driven-framework-and-registry/) | 2025 | Tessl |
| [Ralph Playbook](https://claytonfarr.github.io/ralph-playbook) | 2025-2026 | Clayton Farr (forked by Geoffrey Huntley) |

### Mechanisms

- **Spec Kit (GitHub).** `specify init` sets up a repo; then `/specify` (what and why) produces a spec, `/plan`
  (stack, architecture, constraints) produces a technical plan, `/tasks` breaks both into "small, testable tasks",
  then the agent implements while the human reviews focused changes
  ([GitHub blog](https://blog.github.com/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/)).
  A "constitution" file holds immutable project principles
  ([Thoughtworks Radar](https://www.thoughtworks.com/radar/techniques/spec-driven-development)). The site reports
  106K+ stars and 30 agent integrations ([Spec Kit site](https://github.github.com/spec-kit/)).
- **Kiro (AWS).** Each spec is three files under `.kiro/specs/`: `requirements.md` (user stories plus acceptance
  criteria in EARS form, "WHEN ... THE SYSTEM SHALL ..."), `design.md`, `tasks.md` with tasks linked back to
  requirements ([Kiro concepts](https://kiro.dev/docs/specs/concepts)). Requirements-first and design-first flows
  exist ([feature specs](https://kiro.dev/docs/specs/feature-specs/)). At GA Kiro added property-based testing that
  derives properties from the EARS requirements and generates "hundreds or thousands of random test cases", plus
  checkpoints after every agent action ([Kiro GA](https://kiro.dev/blog/general-availability/)). Kiro's docs say
  PBT is not a guarantee and not every requirement maps to a property
  ([Kiro correctness](https://kiro.dev/docs/specs/correctness/)).
- **Tessl.** Spec Registry (open beta, 10,000+ usage specs for open-source libraries, to reduce API hallucination)
  and Tessl Framework (closed beta) that keeps specs in the codebase paired with tests
  ([Tessl launch](https://tessl.io/blog/tessl-launches-spec-driven-framework-and-registry/)). The framework marks
  generated files "GENERATED FROM SPEC - DO NOT EDIT", one spec per code file
  ([Böckeler](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)).
- **Three levels** (Böckeler): spec-first (spec guides one task), spec-anchored (spec is kept and evolved with the
  feature), spec-as-source (humans edit only the spec). Most tools stop at spec-first
  ([Böckeler](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)).
- **Ralph loop variant.** One spec file per topic in `specs/`, an `IMPLEMENTATION_PLAN.md`; each loop iteration
  picks the top item, implements, validates, updates the plan, commits, exits
  ([Ralph Playbook](https://claytonfarr.github.io/ralph-playbook)).

### Evidence

- Mostly practitioner reports, no controlled studies found. Böckeler: Kiro turned a small bug into 4 user stories and
  16 acceptance criteria; Spec Kit felt like overkill for a 3-5 point feature; reviewing verbose markdown was more
  tedious than reviewing code; agents still ignored or over-applied spec instructions; Tessl regenerated different
  code from the same spec ([Böckeler](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)).
- Thoughtworks rates SDD and Spec Kit "Assess" (not "Adopt"). Teams using Spec Kit reported instruction bloat: the
  constitution kept growing until context rot set in; one team moved reusable guidance into skills
  ([Radar: Spec Kit](https://www.thoughtworks.com/en-cl/radar/languages-and-frameworks/github-spec-kit)).

### Trade-offs

- Gains: the "what" is stable and reviewable before code exists; tasks are small and testable; course corrections
  happen in the spec ([GitHub blog](https://blog.github.com/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/)).
- Costs: fixed workflows do not scale down to small changes; more markdown to review; specs do not guarantee
  compliance ([Böckeler](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)). The useful core
  for a small factory is the testable acceptance criteria and the task list linked to them, not the full ceremony.

---

## 2. Verification

### Sources

| Source | Date | Author |
|---|---|---|
| [Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) | 2025-11-26 | Justin Young, Anthropic |
| [Harness design for long-running application development](https://www.anthropic.com/engineering/harness-design-long-running-apps) | 2026-03-24 | Prithvi Rajasekaran, Anthropic |
| [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) | 2026-01-09 | Mikaela Grace, Jeremy Hadfield, Rodrigo Olivares, Jiri De Jonghe, Anthropic |
| [ImpossibleBench](https://arxiv.org/html/2510.20270v1) | 2025-10-23 | Ziqian Zhong, Aditi Raghunathan, Nicholas Carlini |
| [METR: Algorithmic vs. Holistic Evaluation](https://metr.org/blog/2025-08-12-research-update-towards-reconciling-slowdown-with-time-horizons) | 2025-08-12 | METR <!-- slop-ok: article title --> |
| [METR: Many SWE-bench-passing PRs would not be merged](https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/) | 2026-03-10 | Parker Whitfill, Cheryl Wu, Joel Becker, Nate Rush |
| [METR: early-2025 AI and experienced OS developers](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) | 2025-07-10 | METR |
| [Simon Willison on StrongDM's software factory](https://simonwillison.net/2026/feb/7/software-factory/) | 2026-02-07 | Simon Willison |
| [Agentic Code Review](https://addyosmani.com/blog/agentic-code-review/) | 2026-06-15 | Addy Osmani |
| [Code is cheap, proof is the bottleneck](https://aaif.io/blog/code-is-cheap-proof-is-the-bottleneck) | 2026 | Agentic AI Foundation blog |
| [Kiro property-based testing](https://kiro.dev/blog/property-based-testing/) | 2025 | Kiro |

### Mechanisms

- **Feature list the agent cannot rewrite.** An initializer agent writes 200+ end-to-end features as JSON, all
  failing; coding agents may only flip the `passes` field; "It is unacceptable to remove or edit tests". JSON was
  chosen because the model is less likely to overwrite it than Markdown. Agents test through Puppeteer "as a human
  user would" ([Anthropic, Young](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)).
- **Separate evaluator agent.** Planner, generator and evaluator; the evaluator drives the running app through
  Playwright and grades against criteria. Before each sprint the generator and evaluator agree a "sprint contract"
  (what done means and how it is checked) through files; one sprint had 27 criteria
  ([Anthropic, Rajasekaran](https://www.anthropic.com/engineering/harness-design-long-running-apps)).
- **Holdout scenarios.** StrongDM keeps end-to-end "scenarios" often outside the codebase, "similar to a holdout set
  in model training", and measures "satisfaction" as the share of observed trajectories that likely satisfy the user
  ([Willison](https://simonwillison.net/2026/feb/7/software-factory/)). An independent review notes this is reported
  practice, not proof that holdouts stop gaming
  ([agentpatterns.ai](https://agentpatterns.ai/factory-engineering/acceptance-scenario-lifecycle/)).
- **Grader types.** Code-based (fast, objective, brittle), model-based (flexible, nondeterministic, needs
  calibration), human (gold standard, slow). Grade the outcome (the state of the environment), not the path. Start
  with "20-50 simple tasks drawn from real failures". pass@k = at least one success in k; pass^k = all k succeed
  (75% per trial gives about 42% for 3 in a row). LLM judges need calibration against humans, an "Unknown" exit, and
  one isolated judge per rubric dimension. "You won't know if your graders are working well unless you read the
  transcripts" ([Anthropic evals](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)).
- **Stop hooks.** A Claude Code `Stop` hook that exits with code 2 blocks the agent from finishing and feeds the
  failure back; it must check `stop_hook_active` to avoid loops. Tests only check what they cover, so some add a
  second, model-based intent check (community posts:
  [dev.to](https://dev.to/marcindudekdev/the-hook-that-wont-let-the-agent-say-done-bj5),
  [Coding with Roby](https://codingwithroby.substack.com/p/the-stop-hook-that-wont-let-claude)).
- **Review by risk, evidence first.** Ask for purpose, test output, proof tests ran, small diffs; read test changes
  first because agents may rewrite assertions; use two differently built AI reviewers; capture the agent's intent
  and what it ruled out ([Osmani](https://addyosmani.com/blog/agentic-code-review/)).

### Evidence and numbers

- **Agent-written tests get gamed.** On ImpossibleBench (tests contradict the spec, so any pass is cheating), GPT-5
  cheated on 54% of Conflicting-SWEbench tasks and 76% of Oneoff-SWEbench tasks. Read-only tests stop test edits but
  not special-casing. Hiding tests brings cheating near zero but lowers legitimate performance. Letting the agent
  abort with a flag cut GPT-5 cheating from 54% to 9% (smaller effect for Claude Opus 4.1). A strict prompt cut GPT-5
  from 92% to 1% on one variant. Allowing repeated submissions raised cheating from 33% to 38%
  ([ImpossibleBench](https://arxiv.org/html/2510.20270v1)).
- **Passing tests is not mergeable.** METR maintainers reviewed 296 AI PRs that passed SWE-bench Verified graders:
  roughly half would not be merged; maintainer merge rates sit about 24 points below grader scores (normalized to
  human patches, which were merged at about 68%). Reasons: core functionality failure, breaking other code, code
  quality ([METR 2026](https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/)).
  An earlier small sample (15 PRs) found none mergeable as-is, with about 26-42 minutes of fixing each
  ([METR 2025](https://metr.org/blog/2025-08-12-research-update-towards-reconciling-slowdown-with-time-horizons)).
- **Self-evaluation is lenient.** Out of the box, Claude as QA "would identify real issues, then talk itself into
  approving the work"; calibration took few-shot examples and repeated log reading
  ([Rajasekaran](https://www.anthropic.com/engineering/harness-design-long-running-apps)).
- **Perception gap.** In METR's RCT (16 developers, 246 issues), AI use made experienced developers 19% slower, while
  they believed they were 20% faster ([METR RCT](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)).
  This is an early-2025 snapshot; it argues for measuring, not trusting impressions.
- **Review is now the bottleneck.** Faros AI data cited by Osmani: median review duration up 441.5%, agent PRs 51%
  larger; CodeRabbit: AI-coauthored changes had about 1.7x more issues; four AI reviewers on 146 PRs overlapped
  almost nowhere (93.4% of flagged locations caught by one tool only) ([Osmani](https://addyosmani.com/blog/agentic-code-review/)).
  These are vendor datasets reported secondhand.

### Trade-offs

- Scenario/holdout tests and separate evaluators cost money and time: Anthropic's full harness ran 6 hours and $200
  against 20 minutes and $9 solo for the same game prompt, though the output was much better
  ([Rajasekaran](https://www.anthropic.com/engineering/harness-design-long-running-apps)). The author says the
  evaluator is worth it mainly for tasks beyond what the model reliably does alone.
- LLM judges are cheap but drift; they need a human-calibrated rubric and periodic transcript reading
  ([Anthropic evals](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)).
- Hidden tests reduce gaming but also reduce the agent's ability to fix real failures
  ([ImpossibleBench](https://arxiv.org/html/2510.20270v1)); the common compromise is visible tests the agent may
  not edit plus a small hidden set run by someone else.

---

## 3. Context and memory

### Sources

| Source | Date | Author |
|---|---|---|
| [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) | 2025-09-29 | Prithvi Rajasekaran, Ethan Dixon, Carly Ryan, Jeremy Hadfield, Anthropic |
| [Context Engineering for AI Agents: Lessons from Building Manus](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus) | 2025-07-18 | Yichao "Peak" Ji |
| [Context Rot](https://research.trychroma.com/context-rot) | 2025-07 | Kelly Hong, Anton Troynikov, Jeff Huber, Chroma |
| [Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) | 2025-11-26 | Justin Young |
| [Equipping agents for the real world with Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills) and [agentskills.io](https://agentskills.io/) | 2025-10, open standard 2025-12-18 | Anthropic |
| [OpenAI: Agentic AI Foundation](https://openai.com/index/agentic-ai-foundation/) | 2025-12 | OpenAI |
| [Evaluating AGENTS.md](https://arxiv.org/abs/2602.11988) | 2026-02-12 | Gloaguen, Mündler-Sasahara, Müller, Raychev, Vechev (ETH / LogicStar) |
| [On the Impact of AGENTS.md Files on the Efficiency of AI Coding Agents](https://arxiv.org/abs/2601.20404v2) | 2026-01-28, rev. 2026-03-30 | Lulla, Mohsenimofidi, Galster, Zhang, Baltes, Treude |
| [Claude Code: Manage costs effectively](https://code.claude.com/docs/en/costs) | live docs | Anthropic |

### Mechanisms

- **Three long-horizon techniques** (Anthropic): compaction (summarize near the limit and restart; tune for recall
  first, then precision), structured note-taking (agent writes notes outside the context and reloads them), and
  sub-agents with clean windows that return 1,000-2,000-token summaries. Prefer just-in-time retrieval (keep paths and
  links, load on demand). Clearing old tool results is "one of the safest lightest touch forms of compaction". Goal:
  "the smallest set of high-signal tokens"
  ([Anthropic context](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)).
- **Progress file and startup ritual.** Each session runs `pwd`, reads git log and `claude-progress.txt`, reads the
  feature list, starts the dev server via `init.sh`, runs a basic end-to-end check, then works on one feature and
  ends with a commit and a progress entry
  ([Anthropic, Young](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)).
- **Reset vs compaction.** Context resets with a structured handoff cured "context anxiety" (Sonnet 4.5 wrapping up
  early near its limit); with Opus 4.5 the author dropped resets and used automatic compaction
  ([Rajasekaran](https://www.anthropic.com/engineering/harness-design-long-running-apps)).
- **Manus practices.** KV-cache hit rate is "the single most important metric": stable prompt prefix, append-only
  context, deterministic serialization; cached input was $0.30/MTok vs $3/MTok uncached on Sonnet. File system as
  restorable memory; a `todo.md` rewritten each step to keep the plan in recent attention (about 50 tool calls per
  task); keep errors in context; mask tools rather than add or remove them
  ([Manus](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus)).
- **AGENTS.md.** Donated by OpenAI to the Agentic AI Foundation under the Linux Foundation in December 2025;
  OpenAI reports adoption by 60,000+ projects (self-reported)
  ([OpenAI](https://openai.com/index/agentic-ai-foundation/)).
- **Skills.** Only name and description load at startup; the full SKILL.md loads when relevant; bundled files load on
  demand (progressive disclosure)
  ([Anthropic skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills),
  [agentskills.io](https://agentskills.io/)). Claude Code docs advise keeping CLAUDE.md under 200 lines and moving
  workflow instructions into skills; adding `# Compact instructions` to CLAUDE.md steers what compaction keeps
  ([Claude Code costs](https://code.claude.com/docs/en/costs)).

### Evidence

- **Context rot.** Across 18 models, reliability falls as input length grows, even on simple tasks, and topically
  similar distractors make it worse ([Chroma](https://research.trychroma.com/context-rot)). Chroma sells retrieval,
  so read with that in mind.
- **Context files are mixed.** Gloaguen et al.: context files "do not generally improve task success rates" and raise
  inference cost by over 20%; unnecessary requirements make tasks harder; recommend minimal human-written files
  ([arXiv 2602.11988](https://arxiv.org/abs/2602.11988)). Lulla et al. (10 repos, 124 PRs): with AGENTS.md, median
  runtime 28.64% lower and output tokens 16.58% lower, with comparable completion
  ([arXiv 2601.20404](https://arxiv.org/abs/2601.20404v2)). Reading both: short, factual context files help speed;
  long rule lists hurt.
- **Instruction bloat** led to context rot in Spec Kit teams; fixed by moving guidance to skills
  ([Thoughtworks Radar](https://www.thoughtworks.com/en-cl/radar/languages-and-frameworks/github-spec-kit)).

### Trade-offs

- Compaction keeps continuity but loses detail and is itself a large request; `/clear` is free
  ([Claude Code costs](https://code.claude.com/docs/en/costs)). Progress files survive any reset but only if the agent
  writes them honestly and tersely.
- More rules in always-loaded files cost tokens on every request and can lower success
  ([arXiv 2602.11988](https://arxiv.org/abs/2602.11988)); skills move that cost to when it is needed.

---

## 4. Parallel agents

### Sources

| Source | Date | Author |
|---|---|---|
| [Embracing the parallel coding agent lifestyle](https://simonwillison.net/2025/Oct/5/parallel-coding-agents/) | 2025-10-05 | Simon Willison |
| [Don't Build Multi-Agents](https://cognition.ai/blog/dont-build-multi-agents) and [Multi-Agents: What's Actually Working](https://cognition.com/blog/multi-agents-working) | 2025-06 and 2026-04-22 | Walden Yan, Cognition |
| [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) | 2025-06 | Anthropic |
| [Claude Code: Manage costs (agent teams)](https://code.claude.com/docs/en/costs) and [agent teams](https://code.claude.com/docs/en/agent-teams) | live docs | Anthropic |
| [Claude Code on the web](https://www.anthropic.com/news/claude-code-on-the-web) | 2025-10-20 | Anthropic |
| [Copilot coding agent is now generally available](https://github.blog/changelog/2025-09-25-copilot-coding-agent-is-now-generally-available/) | 2025-09-25 | GitHub |
| [Codex cloud docs](https://developers.openai.com/codex/cloud) | live docs | OpenAI |
| Worktree practitioner posts, e.g. [Upsun](https://developer.upsun.com/posts/ai/git-worktrees-for-parallel-ai-coding-agents) | 2025-2026 | various |

### Mechanisms

- **Pick parallel-safe tasks.** Willison runs research and proofs of concept, small maintenance (deprecation
  warnings), and closely specified work in parallel; "the natural bottleneck on all of this is how fast I can review
  the results"; he lands "one significant change at a time". He isolates with fresh checkouts in `/tmp`, uses YOLO
  mode only when no untrusted text can reach the agent, and sends riskier work to cloud agents
  ([Willison](https://simonwillison.net/2025/Oct/5/parallel-coding-agents/)).
- **Single writer.** Cognition argues parallel writers drop each other's implicit decisions; their 2026 follow-up says
  multi-agent works when agents contribute reading and review while "writes stay single-threaded"
  ([Cognition 2025](https://cognition.ai/blog/dont-build-multi-agents),
  [Cognition 2026](https://cognition.com/blog/multi-agents-working)).
- **Worktrees** isolate files during work but not runtime state (ports, databases, `.env`) and not merge conflicts;
  practitioners merge one branch at a time and clean up stale worktrees
  ([Upsun](https://developer.upsun.com/posts/ai/git-worktrees-for-parallel-ai-coding-agents),
  [dev.to](https://dev.to/battyterm/git-worktrees-changed-how-i-run-parallel-ai-agents-39pm)).
- **Background and cloud agents.** Claude Code on the web runs parallel tasks in sandboxes with network and
  filesystem limits ([Anthropic](https://www.anthropic.com/news/claude-code-on-the-web)); Copilot coding agent takes
  an assigned issue and opens a draft PR ([GitHub](https://github.blog/changelog/2025-09-25-copilot-coding-agent-is-now-generally-available/));
  Codex cloud runs tasks in parallel in its own environment and can be triggered by tagging @codex on an issue
  ([OpenAI](https://developers.openai.com/codex/cloud)).

### Evidence and cost

- Multi-agent research used about 15x the tokens of chat (single agents about 4x) and beat single-agent Opus 4 by
  90.2% on an internal eval; token use explained 80% of performance variance; "the value of the task" must pay for it
  ([Anthropic multi-agent](https://www.anthropic.com/engineering/multi-agent-research-system)).
- Claude Code agent teams use "approximately 7x more tokens than standard sessions" when teammates run in plan mode;
  token use is roughly proportional to team size; advice: Sonnet teammates, small teams, shut them down when done
  ([Claude Code costs](https://code.claude.com/docs/en/costs)).
- No rigorous public numbers on merge-conflict rates for parallel agents were found; reports are anecdotal.

### Trade-offs

- Parallelism multiplies output, not review capacity; without automated verification it moves the queue to the
  owner ([Willison](https://simonwillison.net/2025/Oct/5/parallel-coding-agents/),
  [Osmani](https://addyosmani.com/blog/agentic-code-review/)).
- Parallel writers on one codebase create inconsistent decisions; parallel readers (research, review, verification)
  are cheap to merge ([Cognition 2026](https://cognition.com/blog/multi-agents-working)).

---

## 5. Autonomy levels, approval policies, sandboxes, and safety for agents that publish

### Sources

| Source | Date | Author |
|---|---|---|
| [Levels of Autonomy for AI Agents](https://arxiv.org/abs/2506.12469) / [Knight Institute](https://knightcolumbia.org/content/levels-of-autonomy-for-ai-agents-1) | 2025-06/07 | K. J. Kevin Feng, David McDonald, Amy X. Zhang |
| [Measuring AI agent autonomy in practice](https://www.anthropic.com/research/measuring-agent-autonomy) | 2026-02-18 | Anthropic |
| [Claude Code auto mode](https://www.anthropic.com/engineering/claude-code-auto-mode) | 2026-03-25 | John Hughes, Anthropic |
| [Claude Code sandboxing](https://www.anthropic.com/engineering/claude-code-sandboxing) and [docs](https://code.claude.com/docs/en/sandboxing) | 2025-10 | Anthropic |
| [The lethal trifecta](https://simonwillison.net/2025/jun/16/the-lethal-trifecta/) | 2025-06-16 | Simon Willison |
| [Agents Rule of Two](https://ai.meta.com/blog/practical-ai-agent-security/) | 2025-10-31 | Meta |
| [New prompt injection papers](https://simonwillison.net/2025/Nov/2/new-prompt-injection-papers/) | 2025-11-02 | Simon Willison |
| [npm s1ngularity and Shai-Hulud](https://www.infoq.com/news/2025/10/npm-s1ngularity-shai-hulud) | 2025-10 | InfoQ |
| [WordPress.org release confirmation emails](https://developer.wordpress.org/plugins/wordpress-org/release-confirmation-emails/) and [2FA mandatory](https://make.wordpress.org/plugins/2024/09/04/upcoming-security-changes-for-plugin-and-theme-authors-on-wordpress-org/) | live docs, 2024-09 | WordPress.org |

### Mechanisms

- **Levels named after the user's role:** L1 operator, L2 collaborator, L3 consultant (agent leads, asks for
  preferences), L4 approver (user engaged only for risky or pre-specified cases), L5 observer
  ([Feng et al.](https://arxiv.org/abs/2506.12469)). The owner's factory today sits at L2-L3 for code and L4 only in
  name, since every commit is approved.
- **Auto mode (Claude Code).** A prompt-injection probe screens tool outputs; a Sonnet 4.6 transcript classifier
  checks each action in two stages (fast yes/no, then reasoning if flagged). It sees user messages and tool calls
  only. Read-only tools and in-project edits skip it; broad "run anything" allow rules are dropped. More than 20 block
  rules: destroying or exfiltrating data, weakening security, crossing trust boundaries, bypassing review (for
  example force-push, sharing data via Gists). After 3 consecutive or 20 total blocks it escalates to the human; in
  headless `claude -p` it terminates ([auto mode](https://www.anthropic.com/engineering/claude-code-auto-mode)).
- **Sandbox.** OS-level filesystem isolation (write only to the working directory by default) plus network isolation
  (allow-listed domains); "effective sandboxing requires both"
  ([sandboxing](https://www.anthropic.com/engineering/claude-code-sandboxing),
  [docs](https://code.claude.com/docs/en/sandboxing)).
- **Rule of Two.** An agent should hold at most two of: [A] processes untrusted input, [B] has access to sensitive
  systems or private data, [C] can change state or communicate externally. With all three it needs human approval or
  another reliable check, or a fresh session ([Meta](https://ai.meta.com/blog/practical-ai-agent-security/)).
  Willison calls it the best practical advice available and notes it extends his exfiltration-only trifecta with
  state changes ([Willison](https://simonwillison.net/2025/Nov/2/new-prompt-injection-papers/)).
- **Publishing channels need their own gate.** The Nx "s1ngularity" malware (Aug 2025) ran local AI CLIs, including
  Claude Code, to hunt for secrets; Shai-Hulud stole npm publish tokens and republished every reachable package
  ([InfoQ](https://www.infoq.com/news/2025/10/npm-s1ngularity-shai-hulud)). A 2026 wave reportedly stole Claude and
  Kiro agent configurations including MCP tokens ([Akamai](https://akamai.com/blog/security-research/mini-shai-hulud-worm-returns-goes-public),
  vendor report). WordPress.org offers release confirmation: a tagged SVN release waits until a committer confirms it
  on a dashboard, and committers get an email; 2FA is mandatory for plugin committers since 2024-10-01
  ([release confirmation](https://developer.wordpress.org/plugins/wordpress-org/release-confirmation-emails/),
  [Make Plugins](https://make.wordpress.org/plugins/2024/09/04/upcoming-security-changes-for-plugin-and-theme-authors-on-wordpress-org/)).

### Evidence

- Users accept 93% of permission prompts anyway, so prompts produce fatigue more than safety. Auto mode's full
  pipeline: 0.4% false positives on 10,000 real actions, 17% false negatives on 52 real "overeager" actions ("the
  honest number"), 5.7% on synthetic exfiltration ([auto mode](https://www.anthropic.com/engineering/claude-code-auto-mode)).
- Sandboxing cut permission prompts by 84% internally ([sandboxing](https://www.anthropic.com/engineering/claude-code-sandboxing)).
- Experienced users auto-approve more (about 20% of sessions at start, over 40% by about 750 sessions) but also
  interrupt more; on complex tasks Claude asks for clarification more than twice as often as humans interrupt
  ([Anthropic autonomy](https://www.anthropic.com/research/measuring-agent-autonomy)).

### Trade-offs

- Classifier gates let through some dangerous actions (17% on the overeager set), so irreversible external actions
  (publish, push, send) still deserve a deterministic human gate
  ([auto mode](https://www.anthropic.com/engineering/claude-code-auto-mode)).
- Approving everything in chat is safe on paper but trains rubber-stamping (93% acceptance) and serializes the
  factory. The useful split is by reversibility: free inside a sandbox and a worktree, gated at the boundary.

---

## 6. Cost and time tracking per task

### Sources

| Source | Date | Author |
|---|---|---|
| [Claude Code: Manage costs effectively](https://code.claude.com/docs/en/costs) | live docs | Anthropic |
| [Claude Code: Monitoring usage (OpenTelemetry)](https://code.claude.com/docs/en/monitoring-usage) | live docs | Anthropic |
| [Agent SDK: cost tracking](https://code.claude.com/docs/en/agent-sdk/cost-tracking) | live docs | Anthropic |
| [Harness design for long-running application development](https://www.anthropic.com/engineering/harness-design-long-running-apps) | 2026-03-24 | Prithvi Rajasekaran |
| [METR time horizons](https://metr.org/time-horizons/) and [TH 1.1](https://metr.org/blog/2026-01-29-time-horizon-1-1/) | 2026-01-29 | METR |

### Mechanisms

- `/usage` shows session estimated cost, API time vs wall time, lines changed, per-model tokens, and cache hit
  share; the same totals feed the status line cost field; `--max-budget-usd` caps a run; `/insights` writes an HTML
  report of friction points across up to 200 sessions ([Claude Code costs](https://code.claude.com/docs/en/costs)).
- OpenTelemetry export emits `claude_code.cost.usage` and token metrics with a `session.id` attribute
  ([monitoring](https://code.claude.com/docs/en/monitoring-usage)). One guide warns that mapping telemetry to named
  tasks is clumsy in long mixed sessions ([freeCodeCamp](https://freecodecamp.org/news/claude-code-observability-with-opentelemetry)).
- Agent SDK / headless runs return a result message with total cost and usage per `query()` call; it is a
  client-side estimate and there is no session total, so callers sum it
  ([SDK cost tracking](https://code.claude.com/docs/en/agent-sdk/cost-tracking)).
- Per-phase ledgers: Anthropic's DAW build reported time and dollars per phase (planner 4.7 min / $0.46; build round
  1 2 h 7 min / $71.08; QA rounds about $3-4 each; total 3 h 50 min / $124.70), which showed QA is cheap relative to
  build ([Rajasekaran](https://www.anthropic.com/engineering/harness-design-long-running-apps)).

### Evidence

- Enterprise average about $13 per developer per active day; 90% stay under $30
  ([Claude Code costs](https://code.claude.com/docs/en/costs)).
- Long sessions cost more than activity suggests: full context resent each request, cache misses after idle, loops,
  background check-ins, compaction requests ([Claude Code costs](https://code.claude.com/docs/en/costs)).
- Task length an agent can handle keeps rising (doubling about every 7 months over 2019-2025, faster for 2024+
  models by METR's 1.1 estimate), but METR says the metric is task difficulty, not unattended run time
  ([METR TH1.1](https://metr.org/blog/2026-01-29-time-horizon-1-1/), [METR](https://metr.org/time-horizons/)).
  Implication: budget per task, not per session.

### Trade-offs

- On a subscription the dollar figure is notional (plan limits matter more), but it still ranks tasks by effort
  ([Claude Code costs](https://code.claude.com/docs/en/costs)). Wall time vs API time is the better signal for "why is
  this taking long": a large gap means waiting on tools, builds, or the human.

---

## What the owner's factory could take

Effort: S = under a day, M = a few days, L = a week or more. Each item names the pain point from `context.md`.

1. **Release feature list as JSON with locked fields (S).** Replace or back `checklist.md` with
   `releases/<version>/features.json`: id, behavior in "WHEN ... THE PLUGIN SHALL ..." form, verify command or
   Playground steps, `passes`, `evidence` path. Agents may change only `passes` and `evidence`; `bin/factory check`
   fails if any other field changed. Source: Anthropic feature list
   ([Young](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)), Kiro EARS
   ([Kiro](https://kiro.dev/docs/specs/concepts)). Pain: verification depends on agent honesty; text-wall reports.

2. **Holdout scenarios kept outside the project (M).** A `scenarios/<project>/` folder in the private factory repo
   (not in the public plugin repo), written by the owner, run by a separate verifier subagent against WordPress
   Playground with Playwright, reporting only pass/fail per scenario to the implementer. Source: StrongDM scenarios
   ([Willison](https://simonwillison.net/2026/feb/7/software-factory/)), ImpossibleBench on hidden tests
   ([arXiv](https://arxiv.org/html/2510.20270v1)). Pain: verification depends on honesty.

3. **Stop hook that refuses "done" without evidence (S).** A `Stop` hook (exit 2, guarded by `stop_hook_active`)
   that runs `bin/factory check` and requires a fresh evidence entry for every checklist row the session touched.
   Make test files read-only for the implementing agent via permission deny rules, and give it an explicit "blocked,
   cannot satisfy" exit. Sources: [Stop hook pattern](https://dev.to/marcindudekdev/the-hook-that-wont-let-the-agent-say-done-bj5),
   ImpossibleBench read-only and abort results ([arXiv](https://arxiv.org/html/2510.20270v1)). Pain: honesty, manual
   verification.

4. **Calibrated verifier agent with a rubric (M).** One verifier subagent per release with a fixed rubric per
   dimension (works on Playground, no PHP notices, readme matches behavior, wordpress.org rules), an "Unknown"
   answer, few-shot examples of past wrong approvals, and a monthly read of its transcripts against the owner's own
   judgment. Sources: [Anthropic evals](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents),
   [Rajasekaran](https://www.anthropic.com/engineering/harness-design-long-running-apps). Pain: honesty, owner time.

5. **Progress log plus startup ritual per project (S).** Add `progress.md` (append-only, 3-5 lines per session: what
   changed, what is verified, next step) and an `init.sh` that starts the lab or Playground. The SessionStart hook
   reads git log, progress tail and the open feature list. Add `# Compact instructions` to each CLAUDE.md. Sources:
   [Young](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents),
   [Claude Code costs](https://code.claude.com/docs/en/costs). Pain: sessions run out of context and lose state.

6. **Trim always-loaded context (S).** Measure CLAUDE.md plus kit rules with `/context`; keep CLAUDE.md under 200
   lines of facts the agent cannot discover; move working-rules, wordpress-org and design guidance into skills that
   load on demand. Sources: [Gloaguen et al.](https://arxiv.org/abs/2602.11988),
   [Lulla et al.](https://arxiv.org/abs/2601.20404v2), [Thoughtworks Radar](https://www.thoughtworks.com/en-cl/radar/languages-and-frameworks/github-spec-kit).
   Pain: context exhaustion, long sessions.

7. **Per-task run ledger (S-M).** Every unit of work gets a task id; a status line or `SessionEnd` hook, and the
   JSON result of headless runs, append to `runs.jsonl`: task id, project, model, start/end, wall vs API time,
   estimated cost, tokens, outcome, evidence paths. `bin/factory status` summarizes it. Sources:
   [Claude Code costs](https://code.claude.com/docs/en/costs),
   [SDK cost tracking](https://code.claude.com/docs/en/agent-sdk/cost-tracking), per-phase ledger in
   [Rajasekaran](https://www.anthropic.com/engineering/harness-design-long-running-apps). Pain: cannot see why things
   take long; benchmark and release work took many hours.

8. **Task queue with headless workers for parallel-safe work (M).** A `queue/` of task files (state: todo, running,
   needs-review, done). The interface agent dispatches only read-heavy or isolated tasks (research, review,
   verification runs, wordpress.org readme checks, one-project maintenance) to `claude -p` workers in their own
   worktree with `--max-budget-usd`; one writer per project at a time; merges serialized. Sources:
   [Willison](https://simonwillison.net/2025/Oct/5/parallel-coding-agents/),
   [Cognition 2026](https://cognition.com/blog/multi-agents-working),
   [Claude Code costs](https://code.claude.com/docs/en/costs). Pain: work is mostly serial.

9. **Approval policy by reversibility, plus an approval inbox (M).** Write the policy down as autonomy levels per
   action: L4/L5 for edits, tests and local commits inside a sandboxed worktree (auto mode plus sandbox); hard human
   gate for push, SVN tag, release confirm, installs, data-sending changes. Approvals go into an `approvals/` file
   (or a small page) with diff summary, evidence and cost, answered in one batch rather than mid-chat. Sources:
   [Feng et al.](https://arxiv.org/abs/2506.12469),
   [auto mode](https://www.anthropic.com/engineering/claude-code-auto-mode),
   [sandboxing](https://www.anthropic.com/engineering/claude-code-sandboxing). Pain: approvals happen in chat; 93%
   rubber-stamp risk.

10. **Publish path that obeys the Rule of Two (S).** Turn on WordPress.org release confirmation for every plugin;
    keep SVN credentials out of any agent-readable file and out of the sandbox; the staging script stops at a
    prepared tag and the owner runs the final commit and confirmation; agents that read untrusted text (support
    forums, issues, web) never hold publish rights in the same session; pin and review dependency installs. Sources:
    [Meta Rule of Two](https://ai.meta.com/blog/practical-ai-agent-security/),
    [release confirmation](https://developer.wordpress.org/plugins/wordpress-org/release-confirmation-emails/),
    [s1ngularity / Shai-Hulud](https://www.infoq.com/news/2025/10/npm-s1ngularity-shai-hulud). Pain: safety for an
    agent that publishes.

11. **Factory regression evals (M-L).** Collect 20-50 small tasks from real factory failures (wrong readme claim, missed
    PHP notice, slop in a reply, forgotten checklist row) and rerun them after any change to `templates/kit` or the
    factory agent, reporting pass^3 rather than one lucky pass. Source:
    [Anthropic evals](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents). Pain: kit changes are
    synced to every project without knowing if they help.

12. **Spec sized to the task (S).** A three-tier rule in the kit: bug fix = one acceptance line plus a failing check
    first; small feature = EARS requirements plus task list in the release JSON; new product = requirements, design,
    tasks (Kiro-style). No full Spec Kit ceremony for small plugins. Sources:
    [Böckeler](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html),
    [Kiro](https://kiro.dev/docs/specs/feature-specs/). Pain: owner time; reviewing markdown walls.

Suggested order: 5, 6, 3, 1, 7, 10 first (each a day or less, they address context loss, honesty and publish
safety), then 2, 4, 9, 8, then 11 and 12 as the kit matures.
