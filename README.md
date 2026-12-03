# Software factory

How one person runs a folder of small products (WordPress plugins so far) with Claude Code: one interface agent the
owner talks to, a generator that gives every product the same kit of rules and hooks, and checks the agent cannot
talk its way past.

The products it has shipped, each in its own repository:

| Product | What it does |
|---|---|
| [Hook Fuse](https://github.com/orcnd/hook-fuse) | Wraps the hook callbacks of chosen plugins, so an uncaught error is logged instead of ending the request |
| [Table Block Sort](https://github.com/orcnd/table-block-sort) | Sorting, search, CSV download and phone cards for the core Table block |
| [SpeedUp Meta Tables](https://github.com/orcnd/speedup-meta-tables) | Answers slow postmeta and usermeta queries from narrow tables it builds on its own |

It grew out of [claude-infra-guide](https://github.com/orcnd/claude-infra-guide), a team setup for a multi-repo web
product. This repository is the one-person version, for many small public products.

## How it works

```mermaid
flowchart LR
    O(["Owner"]) <-->|requests, decisions| A["Interface agent<br/>.claude/agents/factory.md"]
    A -->|reads rules, works| P["Product folder<br/>own git repo + kit"]
    A -->|runs checks| E["bin/factory exec<br/>output kept as evidence"]
    E --> C["checklist.md rows<br/>cite ev- ids"]
    C --> K{"bin/factory check<br/>Stop hook"}
    K -->|ok| G["Decision request<br/>commit, push, release"]
    G -->|owner says yes| R[("GitHub, WordPress.org")]
```

- **One agent to talk to.** `.claude/agents/factory.md` takes a request, finds the product, reads its rules, does the
  work, verifies it on a running WordPress and reports what was checked and what was not.
- **A kit per product.** `bin/factory new` creates the folder, git, CLAUDE.md, a skill with the product's decisions,
  design rules, status and progress log, the shared working rules, hooks and a checker for AI-sounding text. Shared
  files live in `templates/kit` and are synced into every product; a session started inside a product folder needs
  nothing from the factory.
- **State in files.** `status.md` says where things stand, `progress.md` keeps one block per session, `checklist.md`
  has one table per release, decisions sit in `SKILL.md` with their reasons. A session that starts over, or comes
  back from a summary, reads these instead of trusting the conversation.
- **Evidence, not assurances.** `bin/factory exec <slug> -- <command>` runs a check in the product folder, prints its
  output and keeps it under `runs/evidence/` with an `ev-` id. `bin/factory check` refuses a checklist row closed
  without evidence, an `ev-` id that does not exist, and a row whose item or command changed in the same change that
  closes it. A Stop hook runs the check on every changed product and stops the agent's reply once if it fails.
- **The owner holds the one-way doors.** Every commit, push, release, install and change that sends data off a site
  waits for a decision request with its evidence (`templates/kit/report.md`). Release confirmation is on at
  WordPress.org, the SVN password stays in the keychain, and a session that read untrusted text does not publish.
- **A run ledger.** The Stop hook appends wall time and token use per session to `runs/sessions.jsonl`.

## Commands

| Command | Does |
|---|---|
| `bin/factory new <slug> "<Name>" "<One sentence>"` | New product folder with git and the full kit |
| `bin/factory adopt <slug> "<Name>" "<One sentence>" [path]` | Adds the kit to a folder that already exists, here or at any full path |
| `bin/factory sync [slug]` | Refreshes the shared files from `templates/kit` |
| `bin/factory check [slug]` | Missing or edited kit files, TODOs, local paths in public files, agent files in a zip or SVN, broken imports, checklist rows without evidence |
| `bin/factory status [--json]` | One line per product: version, uncommitted files, open checklist rows, kit state |
| `bin/factory exec <slug> -- <command>` | Runs a check and keeps its output as evidence |
| `bin/factory hook start\|stop` | The Claude Code hooks in `.claude/settings.json` |
| `bin/desk [--port 8770] [--open]` | The desk: a local page (127.0.0.1 only) that shows every product and runs the commands above, agents and decisions |

No command commits, pushes or publishes. Tests: `python3 -m unittest discover -s tests`.

## The desk

`bin/desk --open` serves `desk/` on this machine. The table is `bin/factory status --json` plus each plugin's public
WordPress.org record; the keys run `check`, `sync`, `exec`, `bin/build-zip.sh` and `bin/svn-stage.sh`; the form runs
`new` or `adopt`. The switch on a row starts a headless Claude Code session in that product's folder. An agent cannot
commit, push, publish or install: when it needs such a step it ends its turn with a decision that carries the exact
command, and only the owner's approval of that ticket runs it (the output is kept as evidence) before the agent is
resumed. Every agent reply has a compact version for the screen and a full one. The desk's records, the monthly budget
and the allow list are in `runs/desk/` (not in git).

### The product page

Double-click a row, or select it and press "Detay", to open that product's page (`#p/<slug>` in the address). On the
left is the conversation with the product's agent: what the owner wrote, what the agent answered, the desk's own
results and the decision blocks with their keys, in one thread. On the right are the cycle, the checklist (run a
row's command as evidence, or hand the row to the agent), the working tree (diff, a commit proposal from the agent, a
push ticket), release health, the product's tickets, kit and spend.

Agents show what they did instead of narrating it. Every reply carries a `steps` block (each thing done, in order,
with the command or evidence id that proves it), and when they apply `files` (lines added and removed), `checks`
(checklist rows), `facts` (the few numbers that matter) and `code` (at most 12 lines of real output). Text is one
sentence for the title, one for the lead and at most two per section. The contract is `PROTOCOL` and `SCHEMA` in
`bin/desk`; the page draws the blocks in `desk/app.js` (`G`).

### Removing a project, and reading a repository from GitHub

"Sil…" on the product page takes a product out of the factory once the owner types its slug (`bin/factory remove
SLUG` does the same). Its folder is moved to `runs/trash/<slug>-<time>/`, never deleted; a folder that lives outside
the factory is left where it is. The GitHub repository, the SVN folder and the WordPress.org listing are not touched.

In the new project form the repository field takes a name, `owner/name` or a github.com address. The desk asks
GitHub (`gh repo view`) as the owner types: when the repository exists, the empty fields (name, slug, sentence,
description, visibility) are filled from it and the ticket becomes `git remote add origin ...` instead of
`gh repo create`. Nothing is cloned.

### What the desk does around an agent

These came from reading Addy Osmani's articles on loops, harnesses and verification
(`docs/research/osmani/index.html`, notes next to it). Settings are in `runs/desk/config.json`.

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

`bin/factory audit` lists the shared rule files with their length, and the proposals agents made since the last
audit. Prune once a month: archive, remove, run a real task without the rule, keep or restore, then
`bin/factory audit --done`. `templates/kit/verification.md` holds the rules for checks: one `verify/run` command,
properties, comparisons with the old behaviour, and what an agent may not do to get a pass.

## What stays private

Every product has a `.factory/` folder that its own git ignores (`bin/factory check` fails if it could reach git, a zip
or SVN). `.factory/project.env` keeps the repository, CI/CD and server facts in a fixed order: empty values are filled
from the product's git, a value the owner writes is kept, and passwords do not belong in it. `.factory/rules.md` keeps
the rules that apply only when the factory works on that product. `bin/factory adopt` also takes the full path of a
folder outside the factory; that path is kept in `projects.local.json`, which the factory's git ignores.

## Layout

```
bin/factory                 the generator and checker (Python, standard library only)
bin/desk                    the desk server (Python, standard library only)
desk/                       the desk page it serves
templates/kit/              shared rules, skill templates, hooks, slop checker, report shapes
.claude/agents/factory.md   the interface agent
.claude/settings.json       hooks for a factory session
docs/landing/               two research pages: how to improve the factory, how the agent should talk to the owner
docs/research/              the notes behind them, with sources
tests/                      tests for bin/factory
```

Products, their SVN working copies, the local lab, `runs/` and `gates/` are not part of this repository. Neither is
your product list: `projects.json` is written by the first `bin/factory new` and ignored by git, and product folders
are listed in `.git/info/exclude`, so a clone starts empty and a fork never names its owner's products.

## What comes next

The research in `docs/landing/` lists 17 improvements in three waves. The first wave is in: evidence capture, the
checklist lock, the Stop gate, the progress log, the report shapes, publishing safety and the run ledger. Next: a
fresh-context reviewer that cannot edit, hidden end-to-end scenarios kept outside the product repositories, an
approval queue instead of approvals in chat, and a local page that shows what is running and what waits for the
owner.

## License

MIT. See [LICENSE](LICENSE).
