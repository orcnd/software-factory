<h1 align="center">Software factory</h1>

<p align="center">
  <b>One person, many small products, a team of Claude Code agents that cannot talk their way past the checks.</b><br>
  A generator, a rule kit, an evidence gate and a local desk where you read what agents did and approve what they may do.
</p>

<p align="center">
  <code>Python standard library only</code> · <code>no build step</code> · <code>127.0.0.1 only</code> · <code>66 tests</code> · <code>MIT</code>
</p>

<p align="center"><img src="docs/img/desk.jpg" alt="The factory desk: every product, its cycle, checklist, agent and the tickets that wait for the owner" width="100%"></p>

## What it is

- **A generator.** `bin/factory new` gives every product the same kit: its own git repository, a skill with the
  product's decisions and design rules, shared working rules, hooks and a checker for AI-sounding text.
- **A gate.** Checklist rows close only with evidence the factory itself captured. A Stop hook runs
  `bin/factory check` and stops an agent that claims more than it proved.
- **A desk.** `bin/desk` is a local page. Each product has an agent you talk to; the agent answers with charts
  instead of prose, and every commit, push, release, permission and choice comes to you as a ticket.

It was built for WordPress plugins and works for any small product that lives in its own folder. It grew out of
[claude-infra-guide](https://github.com/orcnd/claude-infra-guide), a team setup for a multi-repo web product; this is
the one-person version.

## Quick start

You need `python3`, `git`, the [GitHub CLI](https://cli.github.com) signed in, and
[Claude Code](https://claude.com/claude-code) (`claude` on the PATH).

```sh
git clone https://github.com/orcnd/software-factory && cd software-factory
bin/factory new my-plugin "My Plugin" "One sentence that says what it does."
bin/desk --open            # http://127.0.0.1:8770
```

A clone starts empty: your product list (`projects.json`) and your product folders never enter this repository.
The desk's interface is in Turkish today; the agent protocol, the kit and the code are in English.

## A tour of the desk

### 1. Every product on one screen

The table is `bin/factory status` plus each plugin's public WordPress.org record: version, release health, where
the product is in the design-code-test-CI-CD cycle, open checklist rows, uncommitted files, kit state, last
evidence and what its agent is doing. The gauges show this month's spend against the budget, waiting approvals and
running agents. Tickets that wait for you sit bottom right.

### 2. A product and its agent

<p align="center"><img src="docs/img/product.jpg" alt="A product page: the conversation with the agent on the left, cycle, checklist, working tree, tickets and kit on the right" width="100%"></p>

Double-click a row. On the left is the conversation with that product's agent; on the right the cycle, the
checklist (run a row's command as evidence, or hand the row to the agent as a goal), the working tree, release
health, this product's tickets, kit state and spend. Write a task and press Enter: a headless Claude Code session
starts in the product's folder.

### 3. Answers you can read in ten seconds

<p align="center"><img src="docs/img/card.jpg" alt="An agent reply as a card: rings for progress, steps with their proof, a flow, changed files, detail behind tabs" width="760"></p>

An agent's reply is a card: a title, one sentence, then charts. Rings for progress, steps with the command or
evidence id that proves each one, a flow from left to right, bars for what changed. The detail (goal, proof, risk,
the checker's notes) stays behind tabs until you open one. Older replies fold to one line. The contract an agent
must follow is `PROTOCOL` and `SCHEMA` in `bin/desk`: at most four charts on the card, at most three sections, one
sentence each, nothing said twice.

| Block | Shows |
|---|---|
| `facts`, `meter` | the two to four numbers that matter, as tiles or rings |
| `steps` | what was done, in order, each with its proof |
| `flow` | a path: how data moves, what blocks what, before and after |
| `files`, `diff`, `code` | lines added and removed, a before and after, at most 12 lines of real output |
| `checks`, `bars`, `stack`, `spark`, `tries` | checklist rows, comparisons, shares, one number over time, attempts |

### 4. Decisions come as tickets

Agents never commit, push, publish or install. When one needs such a step it ends its turn with a ticket that
carries the exact command; only your approval runs it, and the output is kept as evidence. A question with several
ways to go arrives with one key per way, the agent's recommendation marked (in the card above: A, B or C).

### 5. Permissions you grant from the page

<p align="center"><img src="docs/img/permission.jpg" alt="A permission ticket: the calls an agent was refused, each one readable, with one key to grant and apply them" width="760"></p>

When Claude Code refuses a tool call (a write under `.claude/`, a shell command that needs approval), the desk
gathers the refused calls of that turn into one ticket. Open a row to read exactly what would be written. Grant it
and the desk makes the calls as the agent wrote them, only inside the product folder, then the agent goes on.

### 6. The diff of one turn

<p align="center"><img src="docs/img/diff.jpg" alt="The diff viewer: files of one turn on the left, a syntax-coloured diff on the right" width="100%"></p>

A reply that changed files carries a Diff key. It opens what that turn changed and nothing that was uncommitted
before it, file by file, syntax coloured, in one column or side by side. The arrow keys move between files.

### 7. Starting, adopting and removing a product

<p align="center">
  <img src="docs/img/new.jpg" alt="The new project form filled from an existing GitHub repository" width="49%">
  <img src="docs/img/remove.jpg" alt="Removing a product: the folder is moved to a trash folder, the repository is left alone" width="49%">
</p>

The form runs `bin/factory new` or `adopt`. Type a repository name, `owner/name` or a github.com address and the desk
asks GitHub: when the repository exists the empty fields are filled from it and the ticket becomes
`git remote add origin ...` instead of `gh repo create`. Removing a product needs its slug typed; its folder is
moved to `runs/trash/`, never deleted, and the GitHub repository, SVN folder and WordPress.org listing are left
alone.

## How it works

```mermaid
flowchart LR
    O(["Owner"]) <-->|tasks, tickets| D["Desk<br/>bin/desk"]
    D -->|starts, resumes| A["Product agent<br/>headless Claude Code"]
    A -->|reads rules, works| P["Product folder<br/>own git repo + kit"]
    A -->|runs checks| E["bin/factory exec<br/>output kept as evidence"]
    E --> C["checklist.md rows<br/>cite ev- ids"]
    C --> K{"bin/factory check<br/>Stop hook"}
    A -->|turn ends| V["Checker agent<br/>fresh context, read only"]
    V --> D
    K -->|ok| G["Ticket<br/>commit, push, release"]
    G -->|owner approves| R[("GitHub, WordPress.org")]
```

- **A kit per product.** Shared files live in `templates/kit` and are synced into every product; a session started
  inside a product folder needs nothing from the factory.
- **State in files.** `status.md` says where things stand, `progress.md` keeps one block per session, `checklist.md`
  has one table per release, decisions sit in `SKILL.md` with their reasons. A session that starts over reads these
  instead of trusting the conversation.
- **Evidence, not assurances.** `bin/factory exec <slug> -- <command>` runs a check, prints its output and keeps it
  under `runs/evidence/` with an `ev-` id. `bin/factory check` refuses a checklist row closed without evidence, an
  `ev-` id that does not exist, and a row whose item or command changed in the same change that closes it.
- **The owner holds the one-way doors.** Every commit, push, release, install and change that sends data off a site
  waits for a ticket with its evidence.
- **One agent to talk to in the terminal, too.** `.claude/agents/factory.md` is the interface agent for a Claude Code
  session in this folder: it finds the product, reads its rules, does the work and reports what was and was not
  checked.

## What the desk does around an agent

| Rule | What happens | Setting |
|---|---|---|
| Maker and checker | After a turn that changed code, a second agent with a fresh context and read-only tools reads the diff. An objection turns the message into an error. Turns that touched only docs are not reviewed | `verify`, `verify_budget_usd` |
| Goal | "Ajana ver" on a checklist row sends the row as a goal: done when its command ends with exit 0, three attempts at most, the row and the tests may not be edited. The agent restates the goal in its reply | |
| Stop | The same command with the same result three times in a row stops the turn. A message warns at 85% of the monthly budget | `stall`, `budget_usd` |
| Ratchet | After each turn the desk compares checklist rows and tests with their state before it: a removed, reworded or added row, a deleted test or a skipped test is reported as an error | |
| Size | A turn over 100 changed lines is flagged and the owner is told to ask for a split | `diff_limit` |
| Limit | No more than three agents run at once | `max_agents` |
| Log | Turn starts, turn ends, decisions and evidence go to `runs/<slug>.jsonl`; a new turn starts with the last ten | |
| Decisions | An approved step that cannot be undone is appended to the product's `.claude/skills/<slug>/decisions.md` | |
| Pulse | Once a day: unanswered WordPress.org support threads, an outdated "Tested up to", a version that differs from the listed one. A finding is reported once. Once a week, the commits of the last seven days | `pulse_hours` |
| Proposal | An agent may end its reply with one rule it would add. It is shown in the message and kept for the audit | |

Several of these come from Addy Osmani's writing on loops, harnesses and verification
([addyosmani.com/blog](https://addyosmani.com/blog/)).

### Keeping a product in the factory's format

The format is whatever `templates/kit` holds today. When a folder is adopted, and again every `format_days` or as
soon as a kit file changes, the desk syncs the shared files into the product and starts an agent that compares the
rest with the format: skill files filled from the real product, checklist shape, `.gitignore`, `verify/run`,
`bin/build-zip.sh`. It repairs those files, never the product's code, and does not commit. The Format key on the
product page starts the same check by hand.

## Commands

| Command | Does |
|---|---|
| `bin/factory new <slug> "<Name>" "<One sentence>"` | New product folder with git and the full kit |
| `bin/factory adopt <slug> "<Name>" "<One sentence>" [path]` | Adds the kit to a folder that already exists, here or at any full path |
| `bin/factory remove <slug>` | Takes a product out; its folder goes to `runs/trash/` |
| `bin/factory sync [slug]` | Refreshes the shared files from `templates/kit` |
| `bin/factory check [slug]` | Missing or edited kit files, TODOs, local paths in public files, agent files in a zip or SVN, checklist rows without evidence |
| `bin/factory status [--json]` | One line per product: version, uncommitted files, open checklist rows, kit state |
| `bin/factory exec <slug> -- <command>` | Runs a check and keeps its output as evidence |
| `bin/factory audit [--done]` | The shared rule files with their length, and the rules agents proposed since the last audit |
| `bin/factory hook start\|stop` | The Claude Code hooks in `.claude/settings.json` |
| `bin/desk [--port 8770] [--open]` | The desk |

No command commits, pushes or publishes. Tests: `python3 -m unittest discover -s tests`.

## Settings

`runs/desk/config.json` overrides these defaults. The file is yours and is not in git.

| Key | Default | Meaning |
|---|---|---|
| `budget_usd` | 100 | Monthly spend after which no agent starts; a warning comes at 85% |
| `run_budget_usd` | 5 | Ceiling for one agent turn |
| `verify`, `verify_budget_usd` | true, 1 | The checker agent after a turn that changed code |
| `diff_limit` | 100 | Changed lines in one turn before the desk asks for a split |
| `max_agents` | 3 | Agents running at once |
| `stall` | 3 | Same command, same result, this many times: the turn is stopped |
| `pulse_hours` | 24 | How often release health is checked |
| `format_days` | 7 | How often each product is compared with the kit; 0 turns it off |
| `model` | none | Model for agents; empty uses Claude Code's default |
| `allow` | see `bin/desk` | Tools an agent may use without asking |

## What stays private

- The desk listens on 127.0.0.1 only and refuses requests from other pages.
- `projects.json`, `projects.local.json`, `runs/` (evidence, spend, conversations, diffs, trash) and your product
  folders are ignored by this repository. Product folder names go to `.git/info/exclude`, so a fork never names its
  owner's products.
- Every product has a `.factory/` folder its own git ignores: `project.env` for repository, CI/CD and server facts,
  `rules.md` for rules that apply only inside the factory. `bin/factory check` fails if it could reach git, a zip or
  SVN. Passwords do not belong in it.
- Agent files (`.claude/`, `CLAUDE.md`) are public in a product's GitHub repository and never go into a zip or SVN.

## Layout

```
bin/factory                 the generator and checker
bin/desk                    the desk server
desk/                       the page it serves (plain HTML, CSS and JavaScript)
templates/kit/              shared rules, skill templates, hooks, slop checker, report shapes
.claude/agents/factory.md   the interface agent for a terminal session
.claude/settings.json       hooks for a factory session
docs/img/                   the screenshots above
docs/landing/, docs/research/   the research behind the design, with sources
tests/                      tests for bin/factory and bin/desk, with a fake agent
```

## License

MIT. See [LICENSE](LICENSE).
