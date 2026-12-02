# Interfaces for managing and watching AI coding agents (state at 2 December 2026)

Question: what can the owner use, beyond a plain Claude Code CLI chat, to manage and watch the factory's agents?
Context: one person, Claude Code only, state in markdown, every commit, push and release gated by the owner
(see `../context.md`).

Method: web search and reading of vendor docs, changelogs, READMEs and press, done on 2 December 2026. Nothing here
was installed or tried. Where only a secondary source was found, it says so. Vendor pages are marketing, so feature
claims are "as described by the vendor".

## 1. Products and tools

### 1.1 Anthropic: Claude Code surfaces (the owner already pays for these)

**Agent view (`claude agents`), terminal, research preview**
- URL: https://code.claude.com/docs/en/agent-view, launch post https://claude.com/blog/agent-view-in-claude-code
- What you see: a full-screen list of background sessions. Each row has a state icon, a name, a one-line summary
  written by a small model and refreshed at most every 15 seconds, the age, and a PR label such as `#1234` coloured
  by PR status. Rows are grouped as Pinned, Ready for review, Needs input, Working, Completed; a header counts
  sessions awaiting input, working and completed. `Ctrl+S` groups by directory instead.
  (https://code.claude.com/docs/en/agent-view)
- States: Working, Needs input (question, permission, sandbox or MCP prompt), Idle, Completed, Failed, Stopped.
  (https://code.claude.com/docs/en/agent-view)
- Intervene: `Space` peeks (full question, result, linked PRs, how long it has waited); you can reply from the peek
  panel, pick numbered choices, send `/stop`; permission dialogs need a full attach with `→`. Typing in the bottom
  input dispatches a new session. (https://code.claude.com/docs/en/agent-view)
- Notifications: while agent view is open, a terminal notification fires when a session needs input, completes or
  fails, and the `Notification` hook fires with `agent_needs_input` or `agent_completed`.
  (https://code.claude.com/docs/en/agent-view)
- Parallel: dispatched sessions move into their own worktree under `.claude/worktrees/`; background sessions are told
  to commit, push and open a draft PR but never push to main, force-push or merge. A supervisor process keeps them
  running after the terminal closes. (https://code.claude.com/docs/en/agent-view)
- Scripting: `claude agents --json`, `claude --bg "<prompt>"`, `claude --bg --exec 'pytest -x'` for a non-model shell
  job shown as a row, `claude logs`, `claude stop`, `claude attach`. (https://code.claude.com/docs/en/agent-view)
- Cost: each background session uses subscription quota on its own. (https://code.claude.com/docs/en/agent-view)
- Needs Claude Code v2.1.139 or later (secondary source:
  https://rits.shanghai.nyu.edu/ai/anthropic-ships-agent-view-a-multi-session-dashboard-for-claude-code/).

**Claude Code desktop app (Code tab), redesigned 14 April 2026**
- URL: https://claude.com/blog/claude-code-desktop-redesign, docs https://code.claude.com/docs/en/desktop
- What you see: a sidebar of active and recent sessions, filterable by status, project or environment; sessions
  archive themselves when their PR merges or closes. Drag-and-drop panes for terminal, preview (HTML, PDF, local dev
  servers), diff viewer and chat. Three view modes (Verbose, Normal, Summary) for how much tool activity is shown. A
  usage button shows context window and session usage. A side chat branches off without polluting the main thread.
  (https://claude.com/blog/claude-code-desktop-redesign)
- Parallel: sessions run locally or in the cloud; SSH to remote machines. Plugins work as in the terminal.
  (https://claude.com/blog/claude-code-desktop-redesign)
- Price: included in Pro, Max, Ultra, Team, Enterprise. (https://claude.com/blog/claude-code-desktop-redesign)
- Screenshot description (from the post): a left sidebar of sessions, a chat pane in the middle, and a grid of
  terminal, diff and preview panes the user arranges.

**Remote Control (phone and browser window into a local session)**
- URL: https://code.claude.com/docs/en/remote-control
- What you see: the local session mirrored at claude.ai/code and in the Claude iOS and Android app; conversation and
  subagent progress stay in sync on all devices; you can send messages, photos and files from the phone. The machine
  must stay on. (https://code.claude.com/docs/en/remote-control)
- Parallel: server mode `claude remote-control` serves up to 32 sessions by default, optionally each in its own
  worktree (`--spawn worktree`). (https://code.claude.com/docs/en/remote-control)
- Phone notifications: push when a long task finishes or Claude needs a decision, enabled in `/config`, Claude Code
  v2.1.110 or later (as summarised in search results from the Remote Control and mobile docs,
  https://code.claude.com/docs/en/mobile.md). Whether permission prompts can be approved from the phone is reported
  inconsistently: an open feature request asks for it (https://github.com/anthropics/claude-code/issues/18189), and
  community tools fill the gap with hooks plus ntfy, showing Approve / Always approve / Deny buttons
  (https://github.com/yuuichieguchi/claude-remote-approver, https://adrian-gomez.github.io/claude-ntfy-hook/).
  Verify on the owner's version before relying on it.
- Security: optional Trusted Devices with biometric prompt every 18 hours. (https://code.claude.com/docs/en/remote-control)
- Plans: Pro, Max, Ultra, Team, Enterprise; not API keys. (https://code.claude.com/docs/en/remote-control)

**Projects in Claude Code (cloud coordinator), public beta**
- URL: https://code.claude.com/docs/en/claude-projects, post https://claude.com/blog/projects-redesigned
- What you see: one ongoing conversation in which Claude starts a thread (a cloud session) per task. An Overview pane
  lists threads by state: Ready for review (PR open), Waiting on you (needs reply, approval, or failed), Working.
  A Context tab holds files threads produced. Project memory and instructions carry across threads.
  (https://code.claude.com/docs/en/claude-projects)
- Intervene: write in a thread's own message box to steer it; threads can be checked and steered from the phone.
  (https://code.claude.com/docs/en/claude-projects)
- Notifications: the desktop app notifies when Claude posts, a thread errors, or a thread needs input.
  (https://code.claude.com/docs/en/claude-projects)
- Limits: cloud threads do not see files or tools that exist only on your machine; a thread can be run on your own
  computer through Remote Control, but then it does not load project memory files.
  (https://code.claude.com/docs/en/claude-projects)
- Plans: public beta on Pro, Max, Ultra, Team, Enterprise, rolling out with a waitlist.
  (https://code.claude.com/docs/en/claude-projects)

**Telemetry (OpenTelemetry export, no built-in dashboard)**
- URL: https://code.claude.com/docs/en/monitoring-usage
- Exports metrics: sessions, cost in USD per request, tokens by type, lines added and removed, commits, PRs, edit
  accept/reject decisions, active time; and events: user prompts (redacted by default), each tool result with
  duration, each API request with cost, API errors. Send to any OTLP backend or a Prometheus endpoint.
  (https://code.claude.com/docs/en/monitoring-usage)

### 1.2 OpenAI Codex

**Codex app (macOS from 2 Feb 2026, Windows from 4 Mar 2026)**
- URL: https://openai.com/index/introducing-the-codex-app/, docs https://developers.openai.com/codex/app/features
- What you see: threads grouped by project; a diff pane per thread; you can comment on the diff or open it in your
  editor. Threads are Local, Worktree or Cloud. Skills have their own management screen. Automations run on a schedule
  and drop results into a review queue. (https://openai.com/index/introducing-the-codex-app/, thread types from
  search summary of https://developers.openai.com/codex/app/features.md)
- Approvals: agents edit only their folder or branch by default and ask before elevated commands such as network
  access. (https://openai.com/index/introducing-the-codex-app/)
- Price: included in ChatGPT Plus, Pro, Business, Enterprise, Edu, with extra credits for sale.
  (https://openai.com/index/introducing-the-codex-app/)

**Codex in the ChatGPT mobile app (preview, 14 May 2026)**
- URL: https://openai.com/index/work-with-codex-from-anywhere/
- From the phone you can work across all threads, review outputs, approve commands, change models, or start new
  work, while code runs on your own machine through a secure relay. iOS and Android, all plans; Windows host support
  "coming soon". (https://openai.com/index/work-with-codex-from-anywhere/)

### 1.3 Cursor

- **Agents Window (Cursor 3.0, 2 April 2026)**: runs many agents in parallel across repos and environments (local,
  worktree, cloud, remote SSH) from one window. (https://cursor.com/changelog/3-0) Split panes for several agents side
  by side, layout persists (forum, secondary: https://forum.cursor.com/t/cursor-3-window/156634/10). Worktree support
  and one-click "promote to foreground" were reported in April (secondary:
  https://forum.cursor.com/t/worktrees-in-agents-window/158956/3).
- **Cloud / background agents**: isolated cloud VMs; since February 2026 each has a desktop and browser so it can
  test UI (secondary: https://dev.to/jangwook_kim_e31e7291ad98/cursor-3-review-background-agents-and-the-agent-first-ide-7me).
- **Web and mobile**: cursor.com/agents works from any browser and installs as a PWA; a mobile inbox shows agents
  started on any device; Slack notification on completion; `@Cursor` in Slack starts agents.
  (https://cursor.com/blog/agent-web, https://docs.cursor.com/get-started/web-and-mobile-agent) A native iPhone app in
  public beta for paid users, with screenshot review and PR merge, was reported in June 2026 by one source only
  (https://www.techrepublic.com/article/news-spacex-cursor-ai-coding-agents-iphone/).
- Price: paid Cursor plans; parallel runs multiply token spend
  (https://futurumgroup.com/insights/cursor-3-2-reframes-the-ide-as-an-agent-execution-runtime/).

### 1.4 GitHub Copilot: Agent HQ and Mission Control

- URL: https://github.blog/news-insights/company-news/welcome-home-agents/,
  https://blog.github.com/ai-and-ml/github-copilot/how-to-orchestrate-agents-using-mission-control/
- What you see: one place to assign tasks across repos, pick a custom agent per task, watch real-time session logs
  that show reasoning, and jump to the PR an agent produced. You can pause, refine or restart an agent mid-run.
  (https://blog.github.com/ai-and-ml/github-copilot/how-to-orchestrate-agents-using-mission-control/)
- Agents tab per repository lists that repo's sessions (https://github.blog/changelog/2026-01-26-introducing-the-agents-tab-in-your-repository).
- Third-party agents (Claude, Codex and others) run inside Agent HQ (https://github.blog/news-insights/company-news/welcome-home-agents/).
- Surfaces: GitHub.com, VS Code, GitHub Mobile, Copilot CLI; Copilot Pro+ and Enterprise
  (search summary of https://github.blog/news-insights/company-news/welcome-home-agents/ and
  https://docs.github.com/en/copilot/concepts/agents/coding-agent/agent-management).
- Fit note: centred on GitHub PRs as the review surface, which matches the factory's public repos.

### 1.5 Devin (Cognition)

- URL: https://cognition.com/blog/introducing-devin-2-2
- Devin 2.2 (24 Feb 2026) has a "fully rebuilt interface that unifies every part of the development lifecycle";
  Devin has its own Linux desktop, tests apps and returns screen recordings after you approve testing; Devin Review
  Autofix checks its own PR before opening it. (https://cognition.com/blog/introducing-devin-2-2)
- Windsurf was renamed Devin Desktop in June 2026 and acts as one place to command the cloud agent (secondary:
  https://awesomeagents.ai/reviews/review-devin-desktop/).
- Price: sources conflict; one October 2026 guide says Max $200/month and Teams from $80/month
  (https://www.digitalapplied.com/blog/devin-2-desktop-code-review-ai-engineer-guide). Check devin.ai/pricing.
- Pattern worth copying: verification evidence as a screen recording attached to the PR.

### 1.6 Google Jules (being shut down) and Antigravity

- Jules: plan first, owner approves the plan, then edits in a cloud VM and returns a diff and PR
  (https://techcrunch.com/2025/08/06/googles-ai-coding-agent-jules-is-now-out-of-beta).
- Status: Google announced the wind-down on 29 Oct 2026; read-only from 11 Nov 2026, full shutdown 31 Dec 2026,
  data export offered, work folded into Antigravity (https://techradar.com/pro/google-kills-off-jules-its-ai-coding-agent-which-promised-to-do-all-the-jobs-you-didnt-want-to,
  https://smartscope.blog/en/blog/google-jules-shutting-down-december-31-read-only-2026/). Do not adopt.
- Antigravity Agent Manager: an inbox where each task is a thread with status, requests needing intervention (such as
  a terminal command) collected there with OS notifications; agents produce Artifacts (task lists, implementation
  plans, screenshots, browser recordings) and a final Walkthrough summarising changes and verification
  (https://developers.googleblog.com/en/build-with-google-antigravity-our-new-agentic-development-platform/,
  https://www.antigravity.google/docs/artifacts, https://www.antigravity.google/docs/walkthrough; inbox details are
  from secondary guides: https://betterstack.com/community/guides/ai/antigravity-ai-ide/).
- Pattern worth copying: "artifacts and walkthrough" as the unit of review instead of a chat transcript.

### 1.7 Issue trackers as the control surface

- **Linear**: assign an issue to an agent (Cursor, Copilot, Codex, Devin and others appear as users); session status
  shows on the issue; follow-ups in the thread continue the session (https://linear.app/enablement/guide/ai-agents,
  https://developers.openai.com/codex/integrations/linear). Since June 2026 Linear Agent itself writes code with Claude
  Code or Codex in the cloud, returns a diff for review with preview links, and can attempt fixes on newly reported
  bugs; uses AI credits on Basic, Business, Enterprise (https://linear.app/changelog/2026-06-11-coding-sessions).
- Jira: no 2026 agent integration was researched in depth here. The owner's work setup already joins Jira with
  sessions through its own `aim board`.
- Fit note: the factory keeps state in markdown on purpose; a hosted tracker would duplicate status.md and
  checklist.md. Worth copying the idea "issue = agent session", not the product.

### 1.8 Third-party desktop and terminal orchestrators

| Tool | URL | What you see | Intervene | Open source | Price / status |
|---|---|---|---|---|---|
| Conductor (Melty Labs) | https://www.conductor.build/docs | Mac app, one isolated workspace per agent, branch and diff review per task; supports Claude Code, Codex, Cursor, OpenCode (search summary of docs) | review diff, then PR | no | free app, you pay your own model subscription (secondary: https://www.morphllm.com/conductor-ai-coding); "Conductor Cloud" announced (https://www.conductor.build/workflows/run-parallel-claude-codes) |
| Vibe Kanban (bloop) | https://github.com/BloopAI/vibe-kanban | kanban of issues; each workspace has branch, terminal, dev server; diff review with inline comments sent to the agent; built-in browser preview with devtools; 10 agents supported | comment on diff, open PR | Apache-2.0 | **sunsetting**: bloop shut down, announced 10 April 2026, now community maintained (https://vibekanban.com/blog/shutdown) |
| Crystal (Stravu) | https://github.com/stravu/crystal | desktop app, parallel Claude Code / Codex sessions in worktrees | diff, merge | yes | **ended**: final release v0.3.5 on 26 Feb 2026, successor Nimbalyst (https://nimbalyst.com/crystal) |
| Nimbalyst | https://nimbalyst.com/parallel-claude-code-sessions/ | session board (one card per Claude Code session, filter by phase and tag), task board for plans, bugs, ideas; files changed per session; inline diff review; iOS app to watch sessions, review diffs and answer questions | answer from phone, review diff | says open source, license not stated | free for individuals (vendor) |
| Sculptor (Imbue) | https://imbue.com/sculptor/ | desktop UI for Claude Code, each agent in its own container; Pairing Mode syncs an agent's container into your local IDE | pair, edit together | repo at https://github.com/imbue-ai/sculptor | free in beta, bring your own Claude subscription (secondary: https://rywalker.com/research/sculptor) |
| Claude Squad | https://github.com/smtg-ai/claude-squad | TUI: session list, preview pane, diff pane; supports Claude Code, Codex, Gemini, Aider | `n` new, `↵` attach, `s` commit and push, `c` pause, `r` resume; experimental auto-yes | AGPL-3.0, about 8.9k stars | free |
| Superset | https://superset.sh/ | desktop "IDE for the agents era": parallel CLI agents in worktrees, built-in terminal, review, open in editor (https://hn.svelte.dev/item/48236770) | review | Apache-2.0 per its docs (https://mintlify.com/superset-sh/superset/introduction), one directory says Elastic 2.0 | free, cloud coming |
| Omnara | https://github.com/omnara-ai/omnara | started as a phone command center for Claude Code and Codex with push alerts and one-tap approvals (https://apps.apple.com/us/app/id6748426727); the repo now describes a self-hostable agent platform | approve from phone | Apache-2.0, about 3.5k stars | YC profile listed free 10 sessions/month, $20/month unlimited (https://ycombinator.com/companies/omnara); product direction has changed |
| Terragon | https://vibed-lab-agents.pages.dev/agent/terragon-labs-terragon-oss | cloud orchestrator for Claude Code, Codex and others | | code released as an unmaintained snapshot | **shut down** 9 Feb 2026 (secondary source above) |

### 1.9 Kanban boards built for coding agents (all open source)

- **Kanban Code (LangWatch)**: native macOS (SwiftUI, macOS 26) and Windows (Tauri). Columns: Backlog, In Progress,
  Waiting (plan approval or permission prompt), In Review (PR open, CI, review), Done (merged, worktree can be cleaned),
  All Sessions (searchable archive). A card links a Claude session, worktree, tmux terminals and PR, and shows CI
  checks, review decision and unresolved threads; cards from GitHub issues use the issue body as the prompt. Cards move
  automatically. Notifications on Mac and a companion iPhone app over APNs, or Pushover. Apache-2.0.
  (https://github.com/langwatch/kanban-code)
- **Cline Kanban** (`npx kanban`, research preview): local web board; each card gets a worktree and terminal; the
  card shows the agent's latest message or tool call; click a card for the agent's TUI and a diff with checkpointing
  ("diff since my last message"); click lines to comment back to the agent; Commit or Open PR buttons, optional
  auto-commit / auto-PR; link cards so finishing one starts the next. Warns it bypasses permissions. Apache-2.0.
  (https://raw.githubusercontent.com/cline/kanban/main/README.md)
- **Claude Code Kanban (NikiforovAll)**: observational only; watches the task files and logs Claude Code writes in
  `~/.claude` and streams them to a browser board (https://github.com/NikiforovAll/claude-code-kanban).
- Others found but not checked: Kangentic (https://www.producthunt.com/products/kangentic-kanban-for-claude-code),
  kanbots, agent-kanban (https://github.com/saltbo/agent-kanban), Docker agent board
  (https://docs.docker.com/ai/docker-agent/features/board/).

### 1.10 Observability tools (traces and cost, not control)

- **Langfuse**: Claude Code integration through hooks (Stop hook reads the transcript, one trace per turn grouped by
  session, cost from token usage), or through its gateway; hooks keep subscription billing
  (https://langfuse.com/integrations/developer-tools/claude-code,
  https://langfuse.com/resources/engineering/claude-code-usage-cost-tracking). Open source, self-hostable.
- **LangSmith**: Claude Code plugin; each message a trace, a session a thread; also covers Codex, Cursor, Copilot
  (https://docs.langchain.com/langsmith/trace-claude-code,
  https://langchain.com/blog/your-coding-agents-are-a-black-box-heres-how-to-crack-them-open).
- **Arize Phoenix**: `coding-harness-tracing` plugin hooks Claude Code lifecycle events and streams spans to Phoenix,
  turns as traces grouped by session (https://arize.com/docs/phoenix/integrations/coding-agents/claude-code).
- **AgentOps**: no Claude Code specific integration found in this search.
- **Plain OTel**: Claude Code's own export into Grafana, Better Stack or OpenObserve
  (https://code.claude.com/docs/en/monitoring-usage, https://betterstack.com/docs/logs/claude-code/).
- Fit note: these answer "why did this take long and what did it cost" (a stated pain point), but they are
  developer debugging UIs, not a place to approve or steer.

### 1.11 Churn signal

In 2026 alone: Terragon shut down (Feb), Crystal ended (Feb), Amp dropped its editor extensions and says it "ceases to
be a coding agent" (https://ampcode.com/news/the-coding-agent-is-dead, 19 Feb), Vibe Kanban's company shut down
(Apr), Omnara changed direction, Jules is shutting down (Dec). Meanwhile the model vendors (Anthropic, OpenAI, Cursor,
GitHub) each shipped their own multi-agent view, phone access and worktree isolation. Building on a small third-party
orchestrator carries real abandonment risk.

## 2. Recurring interface patterns

| Pattern | Seen in | What it solves |
|---|---|---|
| Session list grouped by state (Needs input / Working / Ready for review / Done) | Claude agent view, Claude Projects Overview, Antigravity inbox, Kanban Code, Cursor Agents Window | "what is running, what needs me" |
| Task board (cards move by agent state, linked to branch and PR) | Kanban Code, Cline Kanban, Nimbalyst, Vibe Kanban | planning plus status in one view |
| One-line live summary per agent | Claude agent view (model-written, 15 s refresh), Cline Kanban (latest tool call on card) | watch many without reading logs |
| Peek, then attach | Claude agent view, Claude Squad | cheap glance, full control when needed |
| Approval inbox (permission, plan, command) | Antigravity, Codex mobile, Omnara, Kanban Code "Waiting", Claude Projects "Waiting on you" | approvals leave the chat scroll |
| Plan approval before code | Jules, Antigravity review policy, Kanban Code | catch wrong direction early |
| Diff review with line comments sent back to the agent | Codex app, Vibe Kanban, Cline Kanban, Nimbalyst, Claude desktop | precise steering |
| Diff since last message (checkpoint) | Cline Kanban | review increments, not the whole branch |
| Live preview of the running product | Claude desktop preview pane, Vibe Kanban browser, Cursor cloud agent desktop | see the product, not only the code |
| Evidence artifact (screenshots, recording, walkthrough) | Devin desktop recordings, Antigravity walkthrough | verification that does not rely on the agent's word |
| Worktree or container per agent | nearly all | parallel work without collisions |
| PR as the review and archive unit | Claude agent view PR label, Mission Control, Kanban Code, Claude desktop auto-archive | git is the history |
| Phone push plus reply / approve | Claude Remote Control, Codex in ChatGPT app, Cursor PWA, Kanban Code iPhone, ntfy hooks | leave the desk |
| Scheduled runs with a review queue | Codex Automations, Claude cloud scheduled tasks | daily chores without a chat |
| Cost / usage meter | Claude desktop usage button, Claude OTel, Langfuse | "why so expensive" |
| Trace timeline (turn, tool calls, durations) | Langfuse, LangSmith, Phoenix, Mission Control logs | "why did it take long" |
| Summary / verbose view toggle | Claude desktop three view modes | reports that are not text walls |

## 3. Which fit a one-person factory of small products

Strong fit (address the stated pain points directly):
1. **State-grouped session list with a one-line summary** ("can't see what is running"). Already exists in
   `claude agents`; no need to build.
2. **Approval inbox** ("approvals happen in chat"). The factory's gates (commit, push, release, install, data-sending
   change, unrequested fix) are exactly the items an inbox should hold, each with its evidence attached.
3. **Phone push for needs-input and done** (leave the desk). Remote Control push, or a Notification hook to ntfy.
4. **Evidence artifact per change** ("verification depends on the agent's honesty"). Screenshots from WordPress
   Playground and the `bin/factory check` output attached to the approval item, in the spirit of Antigravity's
   walkthrough and Devin's recordings.
5. **Per-product status board** built from status.md and checklist.md, since that state already exists in markdown.
6. **Cost and duration per task** ("benchmark and release work took many hours"). OTel or a Langfuse hook, rolled up
   per project.

Medium fit:
- Diff review with line comments: valuable, but the Claude desktop app and GitHub PRs already provide it.
- Live preview: the desktop app's preview pane can open a local Playground URL.
- Task board with drag and drop: useful once work is parallel; today work is mostly serial, so a status-grouped list
  is enough at first.

Weak fit:
- Hosted trackers (Linear, Jira) as the control surface: duplicate the markdown state.
- Team governance (Mission Control policies, org roles).
- Full LLM observability platforms as a daily screen: good for a post-mortem on a slow run, too detailed for daily use.
- Auto-commit / auto-PR chains (Cline Kanban): conflict with the owner's gate on every commit.

## 4. Sketch of a factory interface

A local web page (or a Claude artifact / menu bar app) that reads files and official CLI output, never the agents'
private state. Five screens:

**Screen 1. Factory home (one row per product)**
```
Product              Status (status.md)        Release checklist   Agents now   Waiting on you   Cost 7d
Hook Fuse            1.3 in review             8/11 closed         1 working    1 approval       $4.10
Table Block Sort     released 2.0              done                0            0                $0.30
SpeedUp Meta Tables  benchmark running         3/9 closed          2 working    0                $12.80
```
Click a row for Screen 2. A red dot when anything waits.

**Screen 2. Product page**
Left: status.md rendered, open decisions from SKILL.md, current checklist table with evidence links per row.
Right: this product's sessions (from `claude agents --json --cwd`), each with the one-line summary, age, PR label.

**Screen 3. Inbox (the gates)**
One card per pending gate: "Commit 'fix sort on empty table' to table-block-sort". The card holds the diff stat and
link, `bin/factory check` result, slop check result, Playground screenshot(s), what was verified and what was not.
Buttons: Approve, Reject with comment, Open session. Same items pushed to the phone.

**Screen 4. Run timeline**
For one session: prompts, tool calls with durations, subagents, compactions, cost per step, from OTel events or a
Langfuse trace. Answers "why did it take long" and "where did the context go".

**Screen 5. Evidence gallery and history**
Per product: screenshots, check outputs and release evidence by date; links to commits and PRs. Replaces scrolling
through chat to find what was checked.

## 5. Build vs reuse

Reuse (already available to the owner, no new vendor):
- `claude agents` for the live session list, peek, reply, dispatch and worktree isolation
  (https://code.claude.com/docs/en/agent-view).
- Claude desktop app for diff viewer, preview pane, terminal, usage meter, side chat
  (https://claude.com/blog/claude-code-desktop-redesign).
- Remote Control and the Claude mobile app for reading and steering from the phone
  (https://code.claude.com/docs/en/remote-control).
- Claude Code OTel export for cost, tokens, tool durations (https://code.claude.com/docs/en/monitoring-usage).
- GitHub PRs as the diff review and archive, since every product has a public repo.
- Optionally ntfy for phone pushes from hooks if built-in push or remote approval does not cover gates
  (https://adrian-gomez.github.io/claude-ntfy-hook/).
- Optionally Langfuse (self-hosted, open source) for the run timeline instead of building one
  (https://langfuse.com/integrations/developer-tools/claude-code).

Build (thin, factory-specific, on files the factory already writes):
- `bin/factory status --json`: per product status, checklist progress, pending gates; join with
  `claude agents --json`. Most of Screen 1 and 2 is this plus a template.
- A gate file convention: when the factory agent reaches a gate it writes `gates/<id>.md` (or JSON) with the action,
  diff link, check output and screenshot paths, then stops. The inbox screen lists these files; Approve writes a
  decision the agent reads on its next turn (or the owner replies in the session). This keeps the gate rule in the
  factory's hands, not a third-party tool's.
- A small static page (or a Claude artifact, or the menu bar inbox idea from claude-infra-guide) that renders the
  JSON. No server state; regenerated on demand or by a hook.
- Evidence capture: save Playground screenshots and check outputs under a per-release folder that checklist.md links.

Do not adopt as a foundation: Vibe Kanban, Crystal, Terragon, Jules (ended or ending), Omnara (direction changed).
Worth a short trial if a board is wanted later: Kanban Code (Apache-2.0, Claude Code native, iPhone push, Waiting
column maps to gates) or Nimbalyst (free, iOS app). Both should stay optional views over the same worktrees and PRs,
so dropping them loses nothing.
