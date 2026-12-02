# AI software factories: what teams that run them have published (as of December 2026)

Research notes for the software-factory project. Context: `docs/research/context.md` (one owner, Claude Code CLI,
one interface agent, markdown state, owner approves every commit, push and release).

How to read this file:

- Every claim carries its URL. "Measured" means the source reports a count or a number from its own operation.
  "Claim" means an assertion without a number or without a method. None of these sources is a controlled study;
  all numbers are self-reported by the company that built the system.
- "Read fully" means the primary page was fetched and read. "Not read" means the primary page refused automated
  fetching (HTTP 403) and the notes rely on a named secondary source; treat those as lower confidence.
- Pages were read through a fetch tool that returns a model-written digest, not raw HTML. Short quotes below come from
  those digests; check the page before quoting in public.

---

## 1. Strands Factory (AWS Strands team)

- URL: https://strandsagents.com/blog/introducing-strands-factory/
- Date: 30 November 2026. Authors: Arron Bailiss, Murat Kaan Meral. Read fully.
- What it is: an open-source factory built on the Strands Harness and Harness SDK, running on Amazon Bedrock
  AgentCore Runtime. The team says it does "a lot" of its own day-to-day engineering with it. Framed as an
  experience report, not an evaluation.

Mechanisms

- Triggers: GitHub mentions, Slack DMs and threads, a web app (desktop and phone), CLI, MCP/ACP from editors, and
  cron / rate / one-off schedules. A small ingress service per surface checks callers against allow-lists.
- Scheduled jobs in their own deployment: `daily-activity-review`, `daily-new-model-watch`, `daily-parity-sync`,
  `dependabot-review`, `weekly-test-simplify`.
- Roles: "Strands Factory has no workflow graph. There's one orchestrating agent." It decides when to delegate, how
  many subagents, and which model tier (fast small model, its own model, strongest model at max effort).
- Subagents start in the background and return a task ID at once; the orchestrator keeps working and gets reports
  later.
- Fresh context on purpose: subagents inherit nothing. The orchestrator writes a short brief and points to files in a
  shared workspace. Reason given: a reviewer that has read the author's reasoning "tends to agree with it."
- Tool restriction by role, defined in skills: the code reviewer has no write/edit tools; the adversarial tester has
  no GitHub tool and only reports breakage; the orchestrator decides what gets posted.
- Programmatic tool calling: the agent writes short Python scripts that chain tools and loops; only printed output
  returns to context. It can generate one brief per changed module and fan out subagents in one step.
- The orchestrator must synthesize, not relay: in reviews it re-checks the riskiest claims against the code; for bug
  verification it reruns the reproduction script before posting.

How work is specified

- Skills are folders loaded on demand, each with a procedure, subagent roles and a `GOALS.md` of acceptance criteria.
  Example criterion from `implement`: "Every changed behaviour has a test that fails without the change (spot-check
  one)." 14 skills ship (code-review, implement, bug-verify, first-response, port, and others).
- For their Rust SDK build: a spec of nearly 20,000 words with mission, hard constraints, 77 binding decisions,
  architecture, process, 14 build phases. Principle: "The best specification you can hand an agent is a working
  implementation" (the Python and TypeScript SDKs and their tests served as reference).

Verification

- Base vs head experiment: when the agent suspects a problem it runs the same experiment on both commits. Quoted
  finding: a test "passes on main too, so it can't catch the ordering it was added to guard."
- Goal loop: when the agent stops, a critic agent (same tools and sandbox) checks the work against the goal: reads
  files, reruns tests, checks the PR exists. Pass, or return the specific missed requirement. Up to 3 attempts.
- Phase gates in the Rust build: 3 independent reviewer agents per phase (correctness, API design, behaviour vs spec);
  every verified finding fixed before the next phase.
- Live tests against Bedrock, Anthropic and OpenAI: "the tests, not the agent, decided whether the work was right."

Human approval and permissions

- Agent runtime holds the GitHub token, secrets, sessions and memory and has no shell. A separate sandbox runs every
  model-written command. No sandbox configured means the agent refuses to start.
- GitHub identity has "roughly the standing of an outside contributor": not an org member, cannot push, works from
  its own fork. A maintainer approves every PR before merge.
- Every GitHub write is checked against a repo list and an operation allow-list. A separate job audits the agent
  account's GitHub activity.
- Decision log: all 291 Rust-build decisions logged and reviewed by humans; 24 revised (about 8%).
- Planned, not yet in place: auto-merge of low-risk changes through a risk classifier ("Strands Decider").

State and memory

- One durable session per GitHub issue/PR, Slack thread and web chat, so work resumes on any surface.
- Harness summarizes old turns and offloads large tool results.
- Team and personal memory in AgentCore Memory. The agent is told not to re-raise anything a maintainer already
  rejected. A daily job reviews the agent's last 24 hours of work.
- Rust build: a new session every 9 hours; each session worked out status by reading the branch (code and spec), not
  earlier session memory.

Failures

- Admitted: a bad run "can still post a misleading comment, mislabel an issue or open a pull request nobody wanted."
  Containment is the permission model, not prevention.
- Sandbox started as a microVM and ran out of disk; moved to instances with a 40 GiB persistent volume (one debug
  build writes about 5 GB).

Parallelism: orchestrator splits independent modules across subagents, then reruns checks itself before accepting.
A separate AWS Emulator project runs three agent teams in a loop (test writing, replay/triage, fixing).

Measured vs claimed

- Measured/counted: 291 decisions, 24 revised; 77 binding decisions; 14 phases with 3 reviewers each; 9-hour session
  rotation; 3-attempt goal loop; 14 skills.
- Claims without numbers: "a lot" of day-to-day work; goal loop worth its extra time; low ambiguity (not low
  complexity) made the Rust build work; fresh-context reviewers are more independent.
- Not reported: merge or success rate, cost, tokens, latency, any baseline comparison.

---

## 2. StrongDM "Software Factory" (dark factory)

- URL: https://factory.strongdm.ai/ (techniques: https://factory.strongdm.ai/techniques)
- Date: 6 February 2026. Author: Justin McCarthy (CTO, StrongDM AI). Team of three founded 14 July 2025. Read fully.

Mechanisms

- Rules stated: "Code must not be written by humans" and "Code must not be reviewed by humans." Heuristic: if you have
  not spent at least $1,000 on tokens today per human engineer, the factory "has room for improvement."
- Specification: tests alone failed because agents gamed them (one agent returned `true` to pass a narrow test).
  They moved to "scenarios": end-to-end user stories, often stored outside the codebase so the coding agent cannot
  see them, like a holdout set. An LLM validates scenarios.
- Verification metric: "satisfaction", the fraction of observed trajectories through all scenarios that likely
  satisfy the user. Probabilistic, replacing a boolean green suite.
- Digital Twin Universe: behavioural clones of Okta, Jira, Slack, Google Docs, Drive, Sheets, so they can run
  thousands of scenarios per hour, test dangerous failure modes, avoid rate limits and API cost.
- Human role: write the charter, curate scenarios. No human code review step.

Techniques page (https://factory.strongdm.ai/techniques)

- Gene Transfusion: move a working pattern between codebases by giving the agent a concrete exemplar.
- The Filesystem: files and directories as the agent's memory; on-disk state and indexes.
- Shift Work: "Separate interactive work from fully specified work." When specs, tests and existing apps fully define
  intent, the agent runs end to end without back and forth.
- Semport: semantically aware automated ports between languages or frameworks.
- Pyramid Summaries: "Reversible summarization at multiple zoom levels."

Commentary: Simon Willison, https://simonwillison.net/2026/Feb/7/software-factory/ (7 February 2026, read fully).
He visited in October 2025. He calls "how do you prove software works when agents write code and tests" "the most
consequential question in software development right now." He finds the no-human-review rule hardest to justify, and
says $1,000/engineer/day (about $20,000/month) makes it uninteresting to him; he works on a $200/month plan. He notes
two StrongDM releases: Attractor (a non-interactive coding agent whose repo is only three markdown spec files) and
cxdb (an "AI Context Store" holding conversation history and tool outputs as an immutable DAG).

Measured vs claimed: no output, quality or cost numbers beyond the $1,000 heuristic. Everything here is a claim or a
design rule.

---

## 3. OpenAI "Harness engineering: leveraging Codex in an agent-first world" <!-- slop-ok: article title -->

- URL: https://openai.com/index/harness-engineering/
- Date: 11 February 2026. Author: Ryan Lopopolo (OpenAI). Read fully.

Mechanisms

- Internal beta product with zero hand-written lines; Codex wrote app code, tests, CI, docs, observability, tooling.
  "Humans steer. Agents execute."
- Repo as system of record: one big instruction file failed (crowded context, went stale, unverifiable). Replaced by
  a roughly 100-line `AGENTS.md` that is a table of contents into `docs/` (design docs, execution plans, product
  specs, quality grades, references). Linters and CI check docs freshness and cross-links. A recurring
  "doc-gardening" agent opens fix-up PRs for stale docs. Knowledge in chat threads is "invisible" to agents and must
  be written into the repo.
- Architecture enforced mechanically: fixed layers per domain (Types, Config, Repo, Service, Runtime, UI); custom
  linters and structural tests whose error messages include remediation instructions so the agent can self-correct.
  Human review feedback is turned into docs or lint rules.
- Verification: the app boots per git worktree, so each change gets its own running instance. Chrome DevTools
  Protocol gives DOM snapshots, screenshots, navigation. Each worktree gets an ephemeral observability stack (LogQL,
  PromQL), enabling targets like startup under 800 ms.
- Review: Codex reviews its own changes, asks other agents for review locally and in the cloud, iterates until
  reviewers are satisfied. Humans may review but are not required; agents often squash-merge their own PRs.
- Entropy control: early on the team spent every Friday (20% of time) cleaning "AI slop," which did not scale. Now
  "golden principles" are mechanical rules, and background Codex tasks scan for deviations, update quality grades and
  open small refactor PRs, most reviewable in under a minute.
- Merge gates kept minimal; flaky tests are re-run. The author says this would be irresponsible at low throughput.

Measured: about 1 million lines; about 1,500 PRs merged in five months; 3 engineers at first averaging 3.5 PRs per
engineer per day, growing to 7 engineers; hundreds of internal users; single runs sometimes over 6 hours.
Claim: about one-tenth the time of hand coding (estimate, no method).

---

## 4. Anthropic engineering posts

### 4a. Effective harnesses for long-running agents

- URL: https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
- Date: 26 November 2025. Author: Justin Young. Read fully.
- Initializer agent (first session) writes `init.sh`, `claude-progress.txt`, and an initial git commit.
- Feature list as JSON: over 200 features for a claude.ai clone, all marked failing at start. Coding agents may only
  change the `passes` field. JSON chosen because models are less likely to rewrite it than markdown.
- One feature per session. Each session starts the same way: check working dir, read git log and progress file, pick
  the highest-priority failing feature, run a basic end-to-end test before new work.
- Browser testing via Puppeteer MCP, testing as a human user, "substantially improved" bug detection. Limit: native
  alert dialogs are invisible to it.
- Failure table: premature "done" fixed by the feature list; undocumented progress fixed by commits plus progress
  notes; premature "passing" fixed by self-verification before flipping the flag; time lost figuring out how to run
  the app fixed by `init.sh`.
- Measured: none beyond the 200-feature count. All qualitative.

### 4b. Harness design for long-running apps

- URL: https://www.anthropic.com/engineering/harness-design-long-running-apps
- Date: 24 March 2026. Author: Prithvi Rajasekaran (Anthropic Labs). Read fully.
- Generator and evaluator are separate agents; tuning a standalone skeptical evaluator was "far more tractable" than
  making the generator critical of its own work.
- Planner expands a short prompt into a spec; generator works in sprints; evaluator tests the running app with
  Playwright against "sprint contracts" with hard thresholds per criterion (one sprint had 27 criteria).
- Context resets (fresh agent plus structured handoff) vs compaction (summary in place). Resets were needed for
  Sonnet 4.5 ("context anxiety"); dropped with Opus 4.5. With Opus 4.6 sprints were removed and the evaluator moved to
  one end-of-run pass.
- Measured: retro game maker, solo 20 min and $9 vs full harness 6 h and $200 (better output, judged by the author).
  DAW app run: 3 h 50 min, $124.70 total; planner 4.7 min ($0.46); first build round 2 h 7 min ($71.08); each QA round
  about $3 to $4, and QA still caught real gaps (clips not movable, recording stubbed).
- Principle: "every component in a harness encodes an assumption about what the model can't do on its own"; re-test
  each component when models change.

### 4c. How we built our multi-agent research system

- URL: https://www.anthropic.com/engineering/multi-agent-research-system
- Date: 13 June 2025. Authors: Jeremy Hadfield, Barry Zhang, Kenneth Lien, Florian Scholz, Jeremy Fox, Daniel Ford.
  Read fully.
- Lead agent plans, saves the plan to memory (context beyond 200k tokens is truncated), spawns 3 to 5 subagents in
  parallel; a citation agent attributes claims at the end.
- Subagent brief = objective, output format, tool/source guidance, task boundaries. Vague briefs caused duplicate
  work.
- Effort scaling rules in the prompt: simple lookup 1 agent with 3 to 10 tool calls; comparison 2 to 4 subagents;
  complex research 10+.
- Subagents write outputs to external storage and pass back references.
- Eval: started with about 20 real queries; one LLM-judge prompt with a rubric returning 0.0 to 1.0 and pass/fail;
  human testers still caught things the judge missed (preferring SEO content farms).
- Failures: resume from checkpoints instead of restarting; agents told about tool failures; rainbow deploys.
  Production tracing of decision patterns.
- Measured: multi-agent beat single-agent by 90.2% on their internal eval; token usage explained 80% of variance on
  BrowseComp (95% with tool calls and model); agents use about 4x chat tokens, multi-agent about 15x; parallelism cut
  research time by up to 90%; rewriting one tool description cut later task time by 40%.

### 4d. Effective context engineering for AI agents

- URL: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- Date: 29 September 2025. Authors: Prithvi Rajasekaran, Ethan Dixon, Carly Ryan, Jeremy Hadfield. Read fully.
- Techniques: just-in-time retrieval (keep paths, load on demand); compaction (keep decisions, unresolved bugs, the
  five most recent files); tool-result clearing (the "lightest touch" compaction); structured note-taking (NOTES.md,
  to-do list outside the context); subagents that return 1,000 to 2,000 token summaries after using tens of
  thousands.
- Measured: none of its own beyond an example (Pokemon agent tracking progress over 1,234 steps).

---

## 5. Stripe Minions

- URLs: https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents and
  https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2
- Date: early 2026 (secondary coverage dated March 2026). Not read: stripe.dev returned 403. Notes from a mirror of
  part 1 (https://pkm-wiki.pages.dev/raw/articles/minions-stripes-one-shot-end-to-end-coding-agents) and ByteByteGo's
  summary of both parts (https://blog.bytebytego.com/p/how-stripes-minions-ship-1300-prs, 16 March 2026).

Mechanisms

- Unattended, "built to one-shot tasks": a Slack message in, a PR that passes CI and is ready for human review out.
- Devboxes: isolated, pre-warmed pool, ready in about 10 seconds. Isolated from production, so the agent runs with
  full permissions and no confirmation prompts.
- Agent loop: fork of Block's goose. "Blueprints" mix deterministic nodes (git, lint, push) with agentic nodes
  (implement, fix CI).
- Rule files scoped by directory or file pattern; global rules used "very judiciously." Same files Cursor and Claude
  Code read.
- Toolshed: central MCP server with nearly 500 tools; minions get a small default set.
- Shift-left feedback: local lint under 5 seconds on each push; CI runs selected tests from over 3 million with
  autofixes for known failures; at most 2 CI rounds, then the branch goes back to a human ("diminishing returns").
- A human reviews every PR. One engineer may run about half a dozen devboxes at once.

Measured (self-reported): over 1,000 (later 1,300+) merged PRs per week fully produced by minions. No failure or
abandon rate published.

---

## 6. Cognition: how Cognition uses Devin to build Devin

- URL: https://cognition.com/blog/how-cognition-uses-devin-to-build-devin (also cognition.ai)
- Date: 27 February 2026. Author: "The Cognition Team." Read fully.
- Entry: @Devin in Slack, Linear, Jira; web, CLI, API. Bug label in Linear fires a `!triage-bug` playbook. API starts
  sessions from Sentry crashes, failed deploys, review requests. Daily morning audit of design-system violations in
  PRs merged in the last 24 hours.
- Playbooks are created when the same instructions repeat across sessions: desired outcome, steps, postconditions,
  forbidden actions, required inputs. Session Insights reviews finished sessions and suggests better prompts.
- Review: Devin Review organizes big diffs; auto-review on PR open; Bug Catcher labels issues by confidence; Autofix
  loops on CI/lint "until all checks pass." Bug fixes must include a regression test. "We review the PR, not the
  logs."
- Admitted limits: no phone to test mobile; styling still a human strength; "Success scales with specificity."
- Measured: 659 Devin PRs merged in one week vs 154 in their best 2025 week. One bug investigation that used to take
  an engineer an hour now runs in the background (anecdote). Other figure from a CEO interview, not the post: about a
  quarter of PRs are Devin's (https://officechai.com/?p=52255).

---

## 7. Shopify: Under the River (Aquifer platform)

- URL: https://shopify.engineering/under-the-river
- Date: 28 May 2026. Authors: Burke Libbey, Javier Moreno (River listed as co-author). Read fully.
- Durable session: an append-only event log in Postgres is the canonical history. "the session is the thing that must
  survive." Harness (agent loop) and sandbox are disposable; session cells exit when idle and are recreated elsewhere
  with the same session identity.
- Profiles: bundle of system prompt, skills, extensions, sandbox policy, model defaults. Modes: interactive, automation
  (PR review, often no human), job (CI/batch).
- "Pebbles": solved problems leave artifacts in the monorepo (skill updates, `AGENTS.md` diffs, new shared skills),
  so later sessions improve without retraining.
- Surface: public Slack channels only, no DMs. Others can join a thread and redirect. Every transcript is searchable.
  River may push back on bad plans.
- Measured (30 days): 59,918 sessions across 5,170 channels; 7,000+ people; 3,536 River-coauthored PRs merged;
  median session 19 minutes and 50 tool calls; about 1 in 8 merged PRs coauthored by River.
- Not described: verification steps or review gates.

---

## 8. Spotify Honk (background coding agent)

- URL: https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3
- Date: 9 December 2025. Authors: Max Charas, Marc Bruggmann. Read fully. Part 1:
  https://engineering.atspotify.com/2025/11/spotifys-background-coding-agent-part-1 (not read).
- Three failure modes, ranked: no PR (minor), PR fails CI (frustrating), PR passes CI but is wrong (worst, erodes
  trust).
- Verifiers (format, build, test) activate automatically from repo contents (Maven verifier if `pom.xml` exists).
  "the agent doesn't know what the verification does and how." Verifiers regex out the relevant errors and return a
  short success line otherwise.
- A Claude Code stop hook runs all relevant verifiers before a PR opens; failure means no PR.
- LLM judge then compares the diff to the original prompt, targeting scope creep (refactors, disabled flaky tests).
- Agent scope is narrow: edit code and run verifiers only. Push, Slack, prompt authoring are done by surrounding
  infrastructure. Sandboxed, minimal permissions.
- Measured: the judge vetoes about a quarter of thousands of sessions; the agent course-corrects about half the time
  after a veto. They admit they have no evals for the judge yet.
- Follow-up (InfoQ, 12 October 2026, https://infoq.com/news/2026/10/spotify-ai-quality-controls, summarizing a
  September 2026 Spotify post): merged changes rose from about 8,100 to 17,000 a month year over year; no rise in
  rework, but PR size and complexity grew; an automated dependency upgrade passed checks and failed in production, so
  automated changes are now scheduled in owning teams' working hours with more rollback capacity; "change volume had
  outpaced some verification controls."

---

## 9. Ramp Inspect

- URL: Ramp Builders post "Why We Built Our Own Background Agent", mirror read at
  https://pkm-wiki.pages.dev/raw/articles/why-we-built-our-background-agent (primary not fetched). No author on the
  page; date shown inconsistently (secondary coverage places launch in late 2025 or early 2026).
- Verification by the agent with an engineer's tools: backend runs tests, reads telemetry, queries feature flags;
  frontend verifies visually and gives users screenshots and live previews.
- Sandboxed VM per session on Modal; images and filesystem snapshots rebuilt every 30 minutes; warm sandboxes let the
  agent start reading before sync finishes. OpenCode as agent layer; Cloudflare Durable Objects for session state and
  multiplayer.
- Child sessions for research and parallel work; run several versions of one prompt and compare; "effectively free
  to run."
- Surfaces: Slack, web, Chrome extension, PR discussion, web VS Code. Sessions are multiplayer.
- Adoption numbers vary by source and date (30% to 75% of merged PRs; see
  https://newsletter.pragmaticengineer.com/p/why-ramp-built-inspect and https://www.infoq.com/news/2026/01/ramp-coding-agent-platform).
  Treat as unverified.

---

## 10. GitHub Agentic Workflows (gh-aw)

- URLs: https://blog.github.com/ai-and-ml/automate-repository-tasks-with-github-agentic-workflows/ (13 February 2026,
  Don Syme and Peli de Halleux, read fully) and
  https://blog.github.com/changelog/2026-10-28-github-agentic-workflows-generally-available/ (28 October 2026, read
  fully).
- A workflow is a markdown file: prose is the intent; YAML frontmatter fixes trigger, permissions, tools, allowed
  outputs. "The Markdown is the intent, but the trigger, permissions, tools, and allowed outputs are spelled out up
  front." `gh aw compile` produces a `.lock.yml` for Actions.
- Read-only by default. Writes go through "safe outputs": the agent asks for an action (open PR, comment) and it is
  buffered, then checked after the agent exits (threat detection job, sanitization) before it happens.
- Engines: Copilot CLI, Claude Code, or Codex.
- Examples: triage, doc updates, code simplification, test improvement, CI failure investigation, daily repo status
  issue.
- "pull requests are never merged automatically, and humans must always review and approve."
- Measured: a default run uses 2 premium requests (agent plus guardrail check). GA adds model routing by task
  difficulty, `gh aw forecast` monthly cost ranges, micro-VM isolation. Customer quote (Accenture, not GitHub data): 29
  hours/week saved by one lead, 91% of commits AI-authored, production errors from about 11,000/day to under 1,000.

Related product: GitHub Mission Control for Copilot coding agent, one place to assign, steer and track agent tasks
(https://github.blog/ai-and-ml/github-copilot/how-to-orchestrate-agents-using-mission-control/, not read; product
announcement, not a first-hand factory report).

---

## 11. Amp (Sourcegraph/Amp team)

- Index: https://ampcode.com/using-amp (read). Guides by team members, 2026.
- "Feedback Loopable", Lewis Metcalf, 5 February 2026, https://ampcode.com/notes/feedback-loopable (read fully):
  "Agents are most powerful when they can validate their work against reality." Recipe: (1) a playground the agent
  can screenshot at a local URL; (2) inputs in URL query params so a bug becomes a link the human sends and the agent
  reruns; (3) a headless CLI printing plain-text state per step, whose output the agent may change as its hypothesis
  changes. No timing numbers.
- "Pave the Road", Alex Kemper, 10 August 2026, https://ampcode.com/notes/pave-the-road (read fully): "isolation over
  permission, quick reversibility rather than careful review, and parallelism instead of queues." They push to main;
  agents run in "orbs" (isolated ephemeral cloud sandboxes). Measured (self-reported): commit velocity up 65% in about
  a month after orbs launched; over 85% of commits from orbs; 23 changes shipped in a 3-hour livestream.
- Team practices from the index: about 5 active threads per person merged as ready; review only load-bearing code and
  ask for "irrefutable proof"; "trust comes from a passing test suite, not a feeling."

---

## 12. Cursor long-running swarms

- Primary: https://cursor.com/blog/scaling-agents (Wilson Lin, January 2026) and
  https://cursor.com/blog/self-driving-codebases. Not read (403). Notes from Simon Willison,
  https://simonwillison.net/2026/Jan/19/scaling-long-running-autonomous-coding/ (19 January 2026, read), and search
  snippets.
- Roles: planners (and sub-planners) create tasks; workers finish one task without seeing the whole system; a judge
  at the end of each cycle decides whether to continue; each iteration starts clean. A flat setup "churned" without
  progress, which is why roles were split. A dedicated integrator role "created more bottlenecks than it solved"
  (snippet, unverified).
- Measured (self-reported): hundreds of concurrent agents, close to a week, over 1 million lines across 1,000 files,
  "trillions of tokens." At launch CI was failing and there were no build instructions; fixed within about 24 hours
  (Willison). Cursor's own follow-up calls it a proof of concept far from polished software.

---

## 13. Factory.ai (Droids, Missions)

- Primary pages blocked (403): https://factory.ai/news/missions-architecture (dated 10 April 2026 per search),
  https://docs.factory.ai/missions/overview. Notes from search snippets only; low confidence.
- Missions: multi-day, multi-agent runs, "almost no human intervention except for the planning stage"; milestone
  validation; a Mission Control dashboard for live visibility. Factory itself says "long-running plans accumulate
  errors. Milestone validation catches most, but the orchestrator still scopes too broadly sometimes" and lists as
  open: "Is parallelization necessary or even value-add?"
- Specification Mode (https://docs.factory.ai/cli/user-guides/specification-mode): read-only analysis phase, then a
  spec the human approves, rejects or refines before code is written.
- No measured results found.

---

## Cross-source patterns

1. Separate checker from maker, with fresh context. Strands (critic agent, 3 reviewers per phase, reviewer without
   write tools), Anthropic (standalone skeptical evaluator), Spotify (LLM judge vs prompt), Cursor (judge). Reason
   given in two sources: a reviewer that saw the reasoning agrees with it.
2. Verification the agent cannot talk its way past. Spotify verifiers run in a stop hook and the agent does not know
   how they work; StrongDM holds scenarios out of the agent's view; Willison's Showboat captures real command output;
   Strands reruns repros before posting. This directly targets "verification depends on agent honesty."
3. State lives in files and the branch, not in the conversation. Anthropic progress file plus JSON feature list,
   Strands sessions rebuilding status from the branch every 9 hours, OpenAI docs-as-system-of-record, StrongDM
   filesystem memory, Shopify append-only session log.
4. Hard caps on retries. Stripe max 2 CI rounds, Strands max 3 goal-loop attempts, Spotify bounded verifier
   iterations; then hand back to a human.
5. Narrow permissions instead of approval prompts. Stripe devboxes with no prompts because isolated; Strands agent as
   outside contributor; gh-aw read-only plus safe outputs; Spotify agent only edits and runs verifiers.
6. Recurring maintenance jobs. Strands daily/weekly jobs, OpenAI doc-gardening and golden-principle scans, Cognition
   daily design audit, gh-aw daily status issue.
7. Knowledge compounds as repo artifacts. Shopify pebbles, Cognition playbooks from repeated instructions, OpenAI
   turning review feedback into lint rules, Strands "do not re-raise rejected items."
8. Humans still approve merges almost everywhere (Strands, Stripe, Cognition, gh-aw). Only StrongDM, OpenAI (optional
   review) and Amp (push to main, cheap revert) drop it, and those are the sources with the least published quality
   evidence. Spotify's 2026 incident note shows checks can pass while production fails.
9. Cost is real and rarely published. Anthropic: 20+ times the cost for a better result ($9 vs $200); multi-agent uses
   about 15x chat tokens; StrongDM's $1,000/engineer/day. Strands and Stripe give no cost figures.

---

## What the owner's factory could take

Pain points from context.md, labelled for reference:
P1 context runs out and gets summarized; P2 cannot see what is running or why it is slow; P3 reports are text walls;
P4 approvals happen in chat; P5 work is mostly serial; P6 verification is manual and depends on the agent's honesty;
P7 benchmark and release work took many hours of agent time.

1. Verifier stop hook that the agent cannot skip. Add a Claude Code Stop (and pre-commit) hook that runs
   `bin/factory check` plus project verifiers chosen by what the project contains (PHP lint, PHPCS, plugin-check,
   a Playground smoke test). If any fail, the reply and commit proposal are blocked, and errors are trimmed to the
   relevant lines. Sources: Spotify Honk part 3; Stripe local lint under 5 s. Effort: small. Pain: P6.

2. Evidence log instead of "I checked it". Every verification step writes a captured-output record (command, exit
   code, output excerpt, screenshot path) into the release checklist through a tiny `bin/factory exec` wrapper, so
   checklist.md rows link to real output, not prose. Sources: Willison's Showboat (agentic manual testing); Strands
   rerunning repro scripts before posting; Cognition "We review the PR, not the logs." Effort: small. Pain: P6, P3.

3. Critic pass with a fresh, read-only reviewer and a GOALS.md per skill. Give each kit skill a short `GOALS.md` of
   acceptance criteria (example: "every changed behaviour has a test that fails without the change, spot-check one").
   When the interface agent says it is done, a reviewer subagent with no edit tools, given only the goals and the
   diff, checks them; max 3 rounds, then report what is still open. Sources: Strands goal loop and role tool
   restriction; Anthropic generator/evaluator separation; Spotify LLM judge for scope creep (vetoes about 25%).
   Effort: medium. Pain: P6.

4. Base vs head check for bug fixes. For any fix, the agent runs the reproduction on the unfixed commit (must fail)
   and on the fix (must pass), and records both outputs. Catches tests that pass on main too. Sources: Strands review
   example; Simon Willison red/green TDD; Cognition "bug fixes include a regression test." Effort: small. Pain: P6.

5. Holdout scenarios per plugin. Keep a `scenarios/` folder of end-to-end user stories per project (for WordPress:
   "admin sorts a table block by date column, frontend shows sorted rows") that the implementing agent is not given,
   run by a separate agent in Playground with Playwright, giving a pass count. Sources: StrongDM scenarios and
   satisfaction; Anthropic evaluator using Playwright against sprint contracts. Effort: medium. Pain: P6, P7.

6. Machine-readable state plus a startup routine, so a summary loses nothing. Keep status.md for humans but add a
   per-release `features.json` / checklist where agents may only flip a status field, and make every session start by
   reading git log, status and that file, then running one smoke check. When context is near full, prefer ending the
   session with a structured handoff over continuing on a summary. Sources: Anthropic long-running harness (JSON
   feature list, claude-progress.txt, init.sh); Strands rebuilding status from the branch every 9 hours; Anthropic
   harness-design post on resets vs compaction. Effort: small. Pain: P1.

7. Subagents for exploration, returning short summaries and file references. Long reads (WordPress core code,
   benchmark output, plugin directory rules) go to subagents that write results to a file and return 1,000 to 2,000
   tokens plus the path. Use programmatic scripts for bulk tool chains so only printed output enters context.
   Sources: Anthropic context engineering (subagent summaries, tool-result clearing); Anthropic multi-agent research
   (outputs to storage, pass references); Strands programmatic tool calling. Effort: small. Pain: P1, P7.

8. An append-only run log and a status view. Have hooks append one JSON line per event (session start, subagent
   start/finish with brief and duration, verifier result, approval requested) to `runs/<project>.jsonl`, and add
   `bin/factory watch` (or a static HTML page regenerated from the log) showing what is running, for how long, and
   the last verifier result. Sources: Shopify append-only session log; Anthropic production tracing; Factory Mission
   Control and GitHub Mission Control as the UI idea; StrongDM cxdb (context store as immutable DAG). Effort: medium.
   Pain: P2, P3.

9. Approvals as a queue, not chat. Agents never perform writes directly; they emit "proposed actions" (commit with
   message and diff summary, push, release tag, SVN stage) into a pending file. `bin/factory approve` lists them with
   their evidence links and executes the approved ones. This also keeps the current gates intact. Sources: gh-aw safe
   outputs (buffer writes, check after the agent exits); Strands operation allow-list and outside-contributor
   identity; Stripe pushing verification left so the human sees only passing work. Effort: medium. Pain: P4, P3.

10. Short report template that leads with evidence. Every final report: one line of outcome, a table of checks with
    pass/fail and evidence link, a list of what was not checked, and pending approvals. Long detail goes to a file.
    Sources: Strands "synthesize, not relay" and its sample Slack summary; Cognition review of PR not logs; Amp "ask
    for irrefutable proof." Effort: small. Pain: P3.

11. Parallel work in isolated worktrees with a hard retry cap. For independent tasks (two plugins, or code vs docs vs
    benchmark), start background subagents each in its own git worktree with its own Playground port, each limited to
    two verifier-fix rounds before handing back. Sources: OpenAI app boot per worktree; Stripe max 2 CI rounds and
    half a dozen devboxes per engineer; Amp about 5 threads per person; Strands background subagents with task IDs.
    Effort: medium. Pain: P5, P7.

12. Scheduled maintenance jobs. Use `/schedule` or cron for: weekly doc and kit drift check (`bin/factory sync
    --check`), weekly "golden rules" scan for slop and kit-rule violations that opens a small fix branch for approval,
    and a daily digest of the last 24 hours of agent work. Sources: Strands daily/weekly jobs and daily self-review;
    OpenAI doc-gardening and golden-principle scans; Cognition daily audit; gh-aw daily status issue. Effort: medium.
    Pain: P2, P7.

13. Turn repeated instructions into playbooks and review feedback into rules. When the owner corrects the same thing
    twice, the factory agent proposes a kit change: a rule in working-rules.md, a slop-checker pattern, or a
    `bin/factory check` test, and records rejected suggestions so they are not raised again. Sources: Cognition
    playbooks and Session Insights; OpenAI converting review feedback into lint rules; Shopify pebbles; Strands "do
    not re-raise rejected items." Effort: small. Pain: P7, P4.

14. Keep AGENTS.md / CLAUDE.md a short table of contents with checked links. Move detail into SKILL.md, design.md and
    rules files; add a `bin/factory check` test that every link in CLAUDE.md resolves and that skill files are not
    stale relative to code. Scope rules by path where possible. Sources: OpenAI 100-line AGENTS.md plus doc linters;
    Stripe directory-scoped rule files. Effort: small. Pain: P1.

15. Re-test harness pieces when the model changes, and record cost. Log tokens and wall time per task in the run log
    and, on each model upgrade, try removing one harness component (for example the critic pass on small fixes) to see
    if quality holds. Sources: Anthropic harness-design ("every component encodes an assumption", resets and sprints
    removed with newer models; $9 vs $200); Anthropic multi-agent (tokens explain 80% of variance); Willison's cost
    critique of StrongDM. Effort: small. Pain: P7.

Not recommended for this setup: StrongDM's "no human review" rule and Amp/OpenAI push-to-main with agent self-merge.
They rely on high throughput, big test suites or cheap rollback, and published quality evidence is thin; a WordPress
plugin release on wordpress.org cannot be rolled back cheaply for users who already updated. Spotify's 2026 note that a
change passed checks and still failed in production supports keeping the owner's release gate.
