# How an agent should talk to the person it works for (research notes, December 2026)

Scope: communication methods and the evidence behind them. Agent dashboards and products are covered in a separate
note. Every claim has a URL. Where I only saw a search snippet or abstract, not the full text, it says so.

## 1. Short answer

1. Explanations do not automatically help. Long or hard-to-check explanations make people accept the agent's answer
   more often whether it is right or wrong. What helps is output that is cheap to check, an honest statement of
   uncertainty, and a prompt that makes the person think before approving.
2. Approval on every step does not work. People start rubber-stamping. Ask rarely, ask at the level of the plan or the
   irreversible step, and put the evidence needed to decide in the question itself.
3. Interruptions cost stress even when work quality holds. Deliver at natural breakpoints, batch the rest into a few
   digests a day, and keep "interrupt now" for things that are urgent, important and need a human.
4. Lead with the bottom line, then let the reader open details (progressive disclosure). Pictures help when they are
   built for the question (before/after, a diagram of what changed), not as decoration.
5. Tools to do this now exist: Claude Code hooks and channels for push and remote approval, ntfy/Pushover/Telegram for
   phone notifications with buttons, artifacts and MCP Apps for rich pages, Mermaid/D2/Excalidraw for diagrams,
   Playwright MCP for screenshots, video and traces.

## 2. Guidelines and research

### 2.1 Microsoft HAX: Guidelines for Human-AI Interaction (CHI 2019)

- Source: https://www.microsoft.com/en-us/haxtoolkit/ai-guidelines/ and the full list at
  https://www.microsoft.com/en-us/haxtoolkit/library/ ; paper:
  https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/
- The idea: 18 guidelines, grouped by when they apply: at first use, during interaction, when the system is wrong, and
  over time. Microsoft calls them "evidence-based best practices" (from the paper's validation with practitioners).
- The ones that matter most for an agent reporting to one owner:
  - G2 Make clear how well the system can do what it can do: say what you are good and bad at.
  - G3 Time services based on context, G4 Show contextually relevant information: do not interrupt mid-task with
    unrelated things.
  - G9 Support efficient correction, G8 Support efficient dismissal: every message should be easy to answer "no" or
    "change this" to.
  - G10 Scope services when in doubt: when unsure, ask or do less, not more.
  - G11 Make clear why the system did what it did.
  - G16 Convey the consequences of user actions: an approval request should say what happens if the owner says yes.
  - G17 Provide global controls, G18 Notify users about changes.
- Evidence: the CHI paper validated the guidelines with 49 practitioners testing 20 products (paper page above; I did
  not reread the numbers in full text).

### 2.2 Google PAIR People + AI Guidebook, Explainability + Trust chapter

- Source: https://pair.withgoogle.com/chapter/explainability-trust/
- The ideas:
  - The goal is calibrated trust: the user should trust the system "in some situations, but to double-check it when
    needed".
  - Show explanations right after a user action, when cause and effect is easiest to learn.
  - "Don't say 'what' without saying 'why' in a high stakes scenario."
  - "The best explanation is likely a partial one": explain the parts that affect the decision, leave out the rest.
  - Confidence displays: only show them if they change what the user does; categorical labels (high/medium/low) must
    say what to do at each level; numbers need context.
  - Telling users what data the system did not have helps them know when to use their own judgment. This is the
    basis for a "what I did not check" section.
- Evidence: design guidance from Google product teams, not a controlled study.

### 2.3 Anthropic on agent transparency and oversight

- "Our framework for developing safe and trustworthy agents":
  https://www.anthropic.com/news/our-framework-for-developing-safe-and-trustworthy-agents
  Five principles: keep humans in control, align with human values, secure interactions, transparency, privacy.
  Example of transparency: Claude Code's to-do checklist that the user can watch in real time.
- "Trustworthy agents" (April 9, 2026): https://www.anthropic.com/research/trustworthy-agents
  - Plan Mode "shifts the user's level of oversight from the individual step to the overall strategy".
  - Per-action permissions: always allow, needs approval, block.
  - Agents should pause on questions only the user can answer, but pausing too often loses the point of an agent.
  - Open problem: with parallel subagents the work is harder to follow as one thread, so harder to steer.
- "Measuring AI agent autonomy in practice" (February 2026): https://www.anthropic.com/research/measuring-agent-autonomy
  - Why Claude stops itself: present a choice between approaches 35%, gather diagnostic info 21%, clarify vague
    request 13%, ask for credentials/access 12%, ask approval before acting 11%.
  - Why humans interrupt: give missing context or corrections 32%, agent slow/hanging/excessive 17%.
  - On the most complex tasks Claude stops to ask more than twice as often as humans interrupt it.
  - Experienced users auto-approve more but interrupt more: they move from approving steps to watching and stepping
    in.
  - Recommendation: requiring approval of every action "adds friction without clearly improving safety"; invest in
    "trustworthy visibility into what agents are doing" and easy ways to redirect.
  - Note for the owner: 17% of interruptions are about the agent being slow or stuck. That is exactly the "I cannot
    see what is running or why it takes long" pain point in context.md.

### 2.4 OpenAI, "Practices for Governing Agentic AI Systems" (2023/2024)

- Source: https://openai.com/index/practices-for-governing-agentic-ai-systems/ (PDF:
  https://cdn.openai.com/papers/practices-for-governing-agentic-ai-systems.pdf)
- The idea: a list of practices including constraining the action space and requiring approval (section 4.2),
  legibility of agent activity (4.4), and interruptibility (4.7). I could only confirm the section titles, not read
  the body text, in this session.
- Related warning on approval fatigue: a European Commission Futurium paper describes "confirmation fatigue: the user
  is bombarded with approval requests until they begin rubber-stamping everything", so "maximal confirmation
  requirements generate minimal substantive oversight": https://futurium.ec.europa.eu/en/comment/5905
- A Bloomberg Law commentary: "An approval right without information is a rubber stamp":
  https://news.bloomberglaw.com/tech-and-telecom-law/rogue-ai-agents-are-here-companies-must-rethink-governance

### 2.5 Trust calibration and automation bias

- Lee and See (2004), "Trust in Automation: Designing for Appropriate Reliance", Human Factors 46(1):
  https://pubmed.ncbi.nlm.nih.gov/15151155/ . Misuse (trusting too much) and disuse (too little) are both failures;
  the goal is trust matched to actual reliability. How information is displayed shapes trust (summary in
  https://arxiv.org/pdf/2204.13828).
- Parasuraman and Manzey (2010), "Complacency and Bias in Human Use of Automation": https://pubmed.ncbi.nlm.nih.gov/21077562/
  Automation bias produces omission errors (missing what the system did not flag) and commission errors (following a
  wrong suggestion). Experts are affected too, practice does not remove it, and it is worse when the person is
  juggling several tasks. Relevant: an owner running several projects at once is the high-risk case.
- Bansal et al. (CHI 2021), "Does the Whole Exceed its Parts?": https://arxiv.org/abs/2006.14779
  Explanations did not beat simply showing the AI's confidence, and they raised acceptance of the AI's answer whether
  or not it was correct.
- Buçinca, Malaya, Gajos (CSCW 2021), "To Trust or to Think": https://arxiv.org/abs/2102.09692
  Cognitive forcing (for example ask the person to decide before seeing the AI's answer, or slow the decision down)
  reduced overreliance compared to plain explanations. People liked these designs least. 199 participants.
- Vasconcelos et al. (CSCW 2023), "Explanations Can Reduce Overreliance": https://arxiv.org/abs/2212.06823 , coverage
  at https://hai.stanford.edu/news/ai-overreliance-problem-are-explanations-solution
  Five studies, N=731. People decide whether checking is worth the effort. Explanations reduce overreliance when they
  make verification cheaper than doing the task yourself. Design rule: make the evidence quick to check (a screenshot,
  a test result, a one-line diff summary) instead of long reasoning.
- Kim, Liao et al. (FAccT 2024), "I'm Not Sure, But...": https://arxiv.org/abs/2405.00623
  N=404, pre-registered. First-person uncertainty ("I'm not sure, but...") lowered agreement with the AI and raised
  accuracy, by reducing overreliance on wrong answers. Impersonal hedges ("It's not clear...") had weaker, not
  significant effects. So: the agent should say "I did not verify X" in first person, specifically.

### 2.6 Studies of coding agents specifically

- Controlled study of coding agents vs copilots: https://arxiv.org/html/2507.08149 . Productivity rose, but
  understanding of agent output lagged; the authors name transparency as a goal.
- "Why AI Agents Still Need You" (19 developers on real issues): https://arxiv.org/html/2506.12347v3 . Wider agent scope
  raises the load of following both reasoning and code changes.
- Rasoi, visual diffs for structural changes by coding agents: https://arxiv.org/pdf/2611.16293 . 12 people. Visual
  diffs raised confidence in understanding the codebase, but only 2 of 12 said it raised trust in the agent. Visuals
  help understanding, they do not by themselves prove the work is right.
- Agent PR description accuracy (23,247 agent PRs): https://arxiv.org/html/2601.04886v2 . PRs whose description did not
  match the code had 28.3% acceptance vs 80.0%, and took 3.5 times longer to merge. Most common mismatch: claiming
  changes that were never made. Correlational. For the owner: a report that claims more than the diff shows is the
  most damaging kind of report.
- Copilot for PRs (18,256 PRs): https://arxiv.org/pdf/2402.08967 . Developers often edit AI-written descriptions.
- DroidRetriever (mobile agent with a progress dashboard): https://arxiv.org/pdf/2505.03364 . 11 of 13 participants found
  the progress view clear; progress visibility and takeover were central to feeling in control. Small sample.

### 2.7 Mixed-initiative interfaces

- Horvitz (CHI 1999), "Principles of Mixed-Initiative User Interfaces": https://erichorvitz.com/chi99horvitz.pdf ,
  abstract at https://erichorvitz.com/uiact.htm
- The idea (from the paper and its summaries, the 12 principles were not fully retrieved here): weigh the expected
  value of acting against the cost of being wrong and the cost of asking; when uncertain, start a short dialog to
  resolve the uncertainty; consider timing and the user's attention; let the user easily invoke, refine or cancel the
  automated action; scope down when unsure. Same core as HAX G3, G8, G9, G10.

### 2.8 Interruption and notification research

- Mark, Gudith, Klocke (CHI 2008), "The Cost of Interrupted Work: More Speed and Stress":
  https://www.ics.uci.edu/~gmark/chi08-mark.pdf . Interrupted people finished as fast with similar quality, but
  reported more stress, frustration, time pressure and effort.
- Iqbal and Bailey (2007/2008), notification scheduling at breakpoints: https://www.ideals.illinois.edu/items/83111 .
  Delivering notifications at task breakpoints reduced frustration and reaction time vs delivering immediately. What
  the notification is about decides which kind of breakpoint suits it.
- Adamczyk and Bailey (CHI 2004), "If Not Now, When?": https://hci.rwth-aachen.de/materials/conferences/CHI2004/1p271.pdf .
  Interrupting at different moments in a task changes performance, emotion and how the interrupter is judged.
- Fitz, Kushlev et al. (2019), "Batching smartphone notifications can improve well-being":
  https://static1.squarespace.com/static/57a40c19414fb54f51f8095f/t/614a55faa7b89e25f4e48ad1/1632261627146/2019+Fitz+Batching.pdf ,
  summary https://communities.springernature.com/posts/batching-notifications-can-improve-attention-well-being-and-productivity .
  Field experiment, 237 people. Batching three times a day (9am, 3pm, 9pm) made people happier, less stressed, more
  productive and more in control. Hourly batching did little. No notifications at all raised worry about missing
  things.
- Alert fatigue in medicine: clinical alerts are overridden 49% to 96% of the time
  (https://link.springer.com/10.1186/s12911-017-0430-8 , JAMIA 2018 inpatient study 73.3%:
  https://academic.oup.com/jamia/article/25/5/476/4569609). Evidence on whether volume itself causes overrides is mixed.
- Google SRE on paging: alert only on things that are urgent, important, actionable and real; frequent pages make
  people skim or ignore them. Book chapter: https://sre.google/sre-book/monitoring-distributed-systems/ ; Rob
  Ewaschuk's "My Philosophy on Alerting" (the basis of the chapter):
  https://docs.google.com/document/d/199PqyG3UsyXlwieHaqbGiWVa8eMWi8zzAn0YfcApr8Q/mobilebasic

### 2.9 Writing and decision conventions

- BLUF, bottom line up front (US military correspondence standard): https://en.wikipedia.org/wiki/BLUF_(communication) .
  Main point and requested action first. Bryan Garner's caveat: for some readers "problem first, answer next" is <!-- slop-ok: person's name -->
  better: https://www.abajournal.com/columns/article/should-the-bottom-line-be-up-front-only-with-context-says-bryan-garner
- Progressive disclosure (Nielsen Norman Group): https://nngroup.com/articles/progressive-disclosure/ . Show the
  essential first, defer the rest to a second level; improves learnability, efficiency and error rate.
- Diagrams: Larkin and Simon (1987), "Why a Diagram is (Sometimes) Worth Ten Thousand Words":
  https://mechanism.ucsd.edu/bill/teaching/F12/cs200/Readings/larkin.whyadiagramissometimesworth.1987.pdf . Diagrams
  help because related information sits together in space, so less searching; but an arbitrary diagram does not help,
  it must be built for the question.
- Reversible vs irreversible decisions (Bezos, Type 1 / Type 2, "one-way and two-way doors", 2015 Amazon letter;
  summary https://www.businessinsider.in/jeff-bezos-there-are-two-types-of-decisions-to-make-and-dont-confuse-them/articleshow/51706758.cms).
  Irreversible decisions deserve care and consultation; reversible ones should be made fast by whoever is closest.
  This maps directly to "what needs the owner's approval".
- Async practice: GitLab handbook, write it down first, link to the single source of truth, and after about three
  back-and-forths switch to a live conversation:
  https://handbook.gitlab.com/handbook/company/culture/all-remote/asynchronous/ and
  https://handbook.gitlab.com/handbook/company/culture/all-remote/management

## 3. Formats that make agent work understandable

| Format | What it is | Evidence / source |
|---|---|---|
| Structured status update | Fixed fields: state, done, next, blocked, ETA | Anthropic's to-do checklist as transparency example: https://www.anthropic.com/news/our-framework-for-developing-safe-and-trustworthy-agents ; progress view clarity: https://arxiv.org/pdf/2505.03364 |
| Decision card | Question, 2 to 4 options, consequence of each, agent's recommendation, reversibility | HAX G16 consequences: https://www.microsoft.com/en-us/haxtoolkit/library/ ; 35% of Claude's own stops are "choose between approaches": https://www.anthropic.com/research/measuring-agent-autonomy ; Claude Code AskUserQuestion takes 2 to 4 options plus "Other": https://code.claude.com/docs/en/agent-sdk/user-input |
| Plan preview | Show the plan, owner approves once, agent runs | Plan Mode: https://www.anthropic.com/research/trustworthy-agents |
| Before/after visual | Two screenshots side by side, or a visual diff | Cheap verification reduces overreliance: https://arxiv.org/abs/2212.06823 ; visual diffs help understanding: https://arxiv.org/pdf/2611.16293 |
| Generated diagram | Mermaid/D2/Excalidraw of what changed | Larkin and Simon: diagram must be built for the question (above) |
| Annotated screenshot, screen recording | Proof of behavior on the running product | Playwright MCP video and traces: https://playwright.dev/mcp/tools/video , https://playwright.dev/agents/traces-and-screenshots |
| Interactive page (artifact, generative UI) | Report as a page with sections, tables, collapsible details | Claude Code artifacts: https://code.claude.com/docs/en/artifacts ; MCP Apps: https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/ |
| Progressive disclosure | One line, then a short paragraph, then the full details | NN/g: https://nngroup.com/articles/progressive-disclosure/ ; PAIR "partial explanation" |
| Plain-language diff summary | What changed for a user of the product, then file list | PR description mismatch cuts acceptance: https://arxiv.org/html/2601.04886v2 |
| Confidence and "not checked" | First-person, specific: "I did not test on PHP 7.4" | Kim, Liao et al.: https://arxiv.org/abs/2405.00623 ; PAIR on telling users what the system lacks |
| Think-first prompt | Ask the owner to look at one thing before approving | Cognitive forcing: https://arxiv.org/abs/2102.09692 (costs some satisfaction) |

## 4. Communication rhythm

- Interrupt only when all of: the agent cannot continue without the owner, the answer changes what happens, and
  waiting costs something real. Same test as SRE paging (urgent, important, actionable, real):
  https://sre.google/sre-book/monitoring-distributed-systems/
- Otherwise queue it and deliver at a breakpoint (end of a task, end of a session) or in a digest:
  https://www.ideals.illinois.edu/items/83111
- Digests: a few a day work better than hourly or none:
  https://communities.springernature.com/posts/batching-notifications-can-improve-attention-well-being-and-productivity
- Keep working while waiting where the work is reversible (two-way door); block only on one-way doors. Anthropic
  recommends oversight that monitors and can redirect, not approval of every action:
  https://www.anthropic.com/research/measuring-agent-autonomy
- Escalate when stuck, not only when done: "slow, hanging or excessive" is 17% of human interruptions, so the agent
  should report long runs itself (same source).
- How to ask questions well:
  - One question per card; give 2 to 4 concrete options and a recommended one
    (https://code.claude.com/docs/en/agent-sdk/user-input).
  - Say what happens for each option and whether it can be undone (HAX G16; Bezos one-way/two-way doors).
  - Put the evidence in the question, so approving is not a blind act (Bloomberg Law "rubber stamp" quote above).
  - Batch related questions into one message instead of a series.
  - If a thread goes back and forth more than about three times, switch format: a call, a page, a demo (GitLab rule:
    https://handbook.gitlab.com/handbook/company/culture/all-remote/management).
- Watch for rubber-stamping: very fast approvals with no changes are a signal; the Futurium paper suggests measuring
  approval latency and approval rates: https://futurium.ec.europa.eu/en/comment/5905

## 5. Tools

### Generative UI and rich pages

- Claude Code artifacts: publish a session's work as a live page on claude.ai, private by default, shareable, each
  publish a version: https://code.claude.com/docs/en/artifacts , sharing:
  https://support.claude.com/en/articles/9547008-share-artifacts
- ChatGPT canvas (Oct 2024): side-by-side editable document or code next to chat:
  https://openai.com/index/introducing-canvas/
- Vercel AI SDK generative UI: tool results rendered as React components:
  https://ai-sdk.dev/docs/ai-sdk-ui/generative-user-interfaces
- MCP Apps (SEP-1865, stable 2026-01-26, built on MCP-UI and OpenAI Apps SDK): tools return interactive UI that
  renders in the conversation: https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/ , spec
  https://modelcontextprotocol.io/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp , repo
  https://github.com/modelcontextprotocol/ext-apps
- A2UI (Google): declarative UI described as data, client renders from an approved component catalog, so no
  arbitrary code; 1.0 announced November 2026 (GitHub README may still say 0.9):
  https://developers.googleblog.com/a2ui-10-build-delightful-fast-reliable-agentic-experiences/ ,
  https://github.com/google/A2UI
- AG-UI (CopilotKit and others): event-based protocol between agent backend and frontend, about 16 event types,
  includes human-in-the-loop pauses: https://github.com/ag-ui-protocol/ag-ui (the interrupt/approval detail came from a
  third-party tutorial, https://www.datacamp.com/tutorial/ag-ui ).

### Diagrams

- Mermaid: renders natively in GitHub Markdown, issues and PRs: https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams
- D2: declarative diagram language, favors readability and better default visuals, no native GitHub rendering:
  https://d2lang.com/tour/design/ , https://www.thoughtworks.com/en-au/radar/tools/d2
- Excalidraw MCP: official server streams hand-drawn diagrams into chat: https://github.com/excalidraw/excalidraw-mcp ;
  community server with CLI and a screenshot tool so the agent can check its own diagram:
  https://github.com/yctimlin/mcp_excalidraw

### Screenshots, video, traces

- Playwright MCP: screenshots, WebM video and trace files (DOM, network, console) the owner can replay:
  https://playwright.dev/mcp/tools/video , https://playwright.dev/agents/traces-and-screenshots ,
  https://playwright.dev/mcp/tools/tracing . A trace is the better evidence for "what happened"; a video is better for
  "what would a user see".

### Push notifications and remote approval

- Claude Code hooks: Notification event fires when Claude waits for input or permission; Stop fires when a reply
  ends: https://code.claude.com/docs/en/hooks-guide
- ntfy: self-hostable push; up to three action buttons per message, including an http button that POSTs to a URL
  (usable as approve/reject): https://docs.ntfy.sh/publish/ . Ready hook: https://pypi.org/project/claude-code-ntfy-notification-hook/ .
  Delivery to iOS can be delayed without the upstream setting:
  https://dev.to/felipeelias/perfect-claude-code-notifications-setup-with-tailscale-and-ntfy-1ii1
- Pushover: priority levels; emergency priority repeats until acknowledged, with receipts and callbacks:
  https://pushover.net/api/receipts
- Telegram bots: inline keyboard buttons send a callback to the bot; the bot can edit the message to show the result:
  https://core.telegram.org/bots/features , https://core.telegram.org/bots/api/types/inlinekeyboardbutton.md
- Slack Block Kit approval cards that resume a paused agent (LangGraph interrupt, Vercel Workflow webhook):
  https://docs.langchain.com/oss/python/langgraph/human-in-the-loop ,
  https://vercel.com/kb/guide/human-in-the-loop-with-chat-sdk-and-workflow-sdk . Verify signatures and restrict who
  can click.
- Claude Code channels (research preview): Telegram, Discord, iMessage feed messages into a running session; channels
  that declare permission relay forward permission prompts so you can approve or deny from the phone:
  https://code.claude.com/docs/en/channels , https://code.claude.com/docs/en/channels-reference

### Voice

- Hook a TTS engine (macOS `say`, Kokoro, cloud TTS) to Stop or Notification: examples
  https://dev.classmethod.jp/en/articles/claude-code-kokoro-tts-local-voice-response/ ,
  https://github.com/praneybehl/claude-code-voice-hook , per-agent voices
  https://bennycheung.github.io/hear-your-ai-agents-work . Community projects, no research on voice summaries for
  agent work found. Best use: a one-sentence spoken headline, never a full report.

## 6. A communication model for the owner's factory

Design rules taken from the above:

- Every message starts with one line that stands alone (BLUF). Details sit below, collapsed or linked.
- Every message has a type. The type decides channel and urgency, not the agent's mood.
- Ask only for one-way doors and things only the owner knows. Reversible work goes ahead and shows up in the report.
- Evidence goes inside the message (screenshot, test output, link to trace), so approval is a real check.
- Say what was not checked, in first person, specifically.
- Never claim a change the diff does not show. `bin/factory check` could compare the report's claims list with the
  diff and the checklist evidence.

### Message types

| Type | When | What it looks like | Channel | Tools |
|---|---|---|---|---|
| 1. Heartbeat / progress | Long run, every phase change or every N minutes; also when stuck | One line: `[hook-fuse] 3/7 checklist rows done, running Playground tests (4 min). Next: readme.` | Status line in terminal; live progress page if one is open. No push. | SessionStart/status line hook, TodoWrite list, a small `status.json` the factory writes |
| 2. Question (needs info) | The agent cannot continue without a fact or preference only the owner has | One question, 2 to 4 options, a recommended one, "Other". One line of why it matters. | Terminal (AskUserQuestion). If owner is away: push with the question text; answer via channel. | AskUserQuestion; Claude Code channels (Telegram); ntfy with view link |
| 3. Decision request (approval gate) | Commit, push, release, install, data-sending change, unrequested fix: the existing gates | Decision card: headline; what will happen; options with consequences; reversible or not; evidence (check output, screenshot, diff summary in plain words); what was not checked; recommended option. | Terminal for commits; for releases a page (artifact) with the card plus push notification linking to it. Approve in terminal or with a button that the factory verifies. | Artifact page; ntfy/Telegram buttons calling a local endpoint, or channels permission relay; `bin/factory check` output embedded |
| 4. Report (work done) | End of a task or session | Top: 1 line result. Then 3 to 5 bullets: what changed for users, what was verified and how, what was not checked, what is next. Then collapsible: before/after screenshots, diagram if structure changed, plain-language diff summary, file list, trace link. | Short version in chat; full version as an artifact page or a markdown file in the project linked from status.md | Playwright MCP screenshots/video/trace, Mermaid/D2, artifacts, status.md |
| 5. Alert | Something broke or is at risk: check failing on main, a release blocked, a security issue, a run stuck for long | One line: what, impact, what the agent is doing, what it needs. Only when urgent, important, actionable. | Push with high priority (Pushover emergency for real incidents only; ntfy high otherwise) | Notification/Stop hooks, ntfy, Pushover |
| 6. Digest | Two or three times a day, or at session end | Per project: state, finished, waiting for owner (with links to decision cards), risks. Most reversible work is reported here, not interrupted for. | Artifact page or markdown digest; one push "Digest ready: 2 decisions waiting" | A scheduled job building the page from status.md and checklist.md |
| 7. Explainer (on request) | Owner asks "how does this work" or "why did it take long" | Diagram first (Mermaid/D2/Excalidraw), then short text; for UI behavior, a short screen recording | Artifact page | Excalidraw MCP, Mermaid, Playwright video |

### Example decision card (text form)

```
DECISION: Release SpeedUp Meta Tables 1.3.0 to wordpress.org?   [one-way door: public SVN tag]
Recommend: Yes.
What happens if yes: SVN tag 1.3.0 is created, users get the update within hours.
Evidence: bin/factory check passed (link). Playground: activate, migrate 10k rows, deactivate: OK (screenshots).
Not checked by me: PHP 7.4, multisite, sites with an object cache.
Options:  [Release]  [Release after multisite test]  [Not now]
```

### Rhythm for the factory

- While the owner is in the terminal: progress in the status line, questions and decisions inline, report at the end.
- When the owner is away: only types 3 and 5 push. Everything else waits for the digest.
- Digest at fixed times (for example 9:00, 15:00, 21:00, following the batching study), plus on demand.
- A decision request that has waited longer than a set time is repeated once in the digest, not re-pushed repeatedly.
- Track approval speed and change rate per gate. If gates are approved in seconds with no changes, the gate is either
  unnecessary (make it automatic) or the card is not showing enough evidence.

### What to build first (smallest steps)

1. A message template for report and decision card in the kit (`templates/kit`), with the "not checked" section
   required, checked by the slop checker or `bin/factory check`.
2. Notification and Stop hooks that send ntfy pushes for types 3 and 5 only.
3. Reports and decision cards published as artifact pages, with Playwright screenshots embedded, and the link written
   into status.md.
4. Later: approve from the phone (Claude Code channels permission relay, or ntfy/Telegram buttons to a local endpoint),
   and a scheduled digest.
