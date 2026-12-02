---
name: {{SLUG}}
description: Use when working on {{NAME}} in any way - changing its code or readme, fixing a bug, adding a feature, testing it, drawing its banner, icon or screenshots, or releasing it to WordPress.org and GitHub.
---

# {{NAME}}

{{SUMMARY}}

## Files next to this one

| File | Read it when |
|---|---|
| `working-rules.md` | Always (loaded through CLAUDE.md): approvals, commits, text, verification |
| `status.md` | Always (loaded through CLAUDE.md): where things stand, what comes next |
| `progress.md` | At the start of a session: what earlier sessions did, newest last; append before the end |
| `report.md` | Before a report or a request for the owner's approval |
| `design.md` | Before touching the UI, the readme text or any image |
| `wordpress-org.md` | Before a release or anything that goes to WordPress.org |

## Layout

| Path | Holds |
|---|---|
| `readme.txt` | Directory listing; must pass the readme validator |
| `verify/` | Playground blueprint and the verification steps |
| `checklist.md` | One table per release, closed with evidence |
| `bin/build-zip.sh` | Builds `dist/{{SLUG}}.zip` with only the files the plugin needs |
| `bin/svn-stage.sh` | Prepares the SVN folder, never commits |

## Decisions

TODO: each decision with its reason, so a later session does not undo it.
