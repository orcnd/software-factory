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
| `bin/factory adopt <slug> "<Name>" "<One sentence>"` | Adds the kit to a folder that already exists |
| `bin/factory sync [slug]` | Refreshes the shared files from `templates/kit` |
| `bin/factory check [slug]` | Missing or edited kit files, TODOs, local paths in public files, agent files in a zip or SVN, broken imports, checklist rows without evidence |
| `bin/factory status [--json]` | One line per product: version, uncommitted files, open checklist rows, kit state |
| `bin/factory exec <slug> -- <command>` | Runs a check and keeps its output as evidence |
| `bin/factory hook start\|stop` | The Claude Code hooks in `.claude/settings.json` |

No command commits, pushes or publishes. Tests: `python3 -m unittest discover -s tests`.

## Layout

```
bin/factory                 the generator and checker (Python, standard library only)
templates/kit/              shared rules, skill templates, hooks, slop checker, report shapes
.claude/agents/factory.md   the interface agent
.claude/settings.json       hooks for a factory session
docs/landing/               two research pages: how to improve the factory, how the agent should talk to the owner
docs/research/              the notes behind them, with sources
projects.json               the product list
tests/                      tests for bin/factory
```

Products, their SVN working copies, the local lab, `runs/` and `gates/` are not part of this repository.

## What comes next

The research in `docs/landing/` lists 17 improvements in three waves. The first wave is in: evidence capture, the
checklist lock, the Stop gate, the progress log, the report shapes, publishing safety and the run ledger. Next: a
fresh-context reviewer that cannot edit, hidden end-to-end scenarios kept outside the product repositories, an
approval queue instead of approvals in chat, and a local page that shows what is running and what waits for the
owner.

## License

MIT. See [LICENSE](LICENSE).
