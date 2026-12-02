# The current software factory (context for researchers)

One person (the owner) runs a folder of small products (WordPress plugins so far: Hook Fuse, Table Block Sort,
SpeedUp Meta Tables), each in its own folder and its own public GitHub repo. Everything runs in Claude Code in a
terminal.

- One interface agent (`.claude/agents/factory.md`): the owner talks only to it. It picks the project, reads the
  project's rules, does the work itself, starts subagents only for parallel work or unanchored review, verifies on the
  running product (WordPress Playground or a local lab), reports what was checked and what was not.
- A generator (`bin/factory new|adopt|sync|check|status`, about 200 lines of Python) creates a project from a kit:
  CLAUDE.md, a skill (SKILL.md with layout and decisions, design.md, status.md, working-rules.md, wordpress-org.md),
  hooks, a slop checker for AI-sounding text, and an SVN staging script. Shared rules live in `templates/kit` and are
  synced into every project.
- State lives in markdown: status.md (where things stand), checklist.md (one table per release, closed with evidence),
  decisions recorded in SKILL.md so the next session continues.
- Gates: the owner approves every commit, push, release, unrequested bug fix, install or data-sending change.
  `bin/factory check` must pass before a commit is shown.
- Hooks: a SessionStart status line, slop check on edits, commit messages and replies.
- Ideas come from a separate private workspace (idea-finder).
- The interface today is the Claude Code CLI only: chat text and file paths. No dashboard, no notifications, no view
  of what agents are doing, no history the owner can browse except git and markdown files.
- It grew out of `claude-infra-guide` (a public guide for a team setup: task workspaces with worktrees, a page
  verifier, a UAT gate, a slop checker, a menu bar inbox, daily automation). The owner wants software-factory to become
  its own repo after it is refined.

Pain points seen so far: long sessions run out of context and get summarized; the owner cannot see what is running or
why something takes long; reports are text walls; approvals happen in chat; work is mostly serial; verification is
manual and depends on the agent's honesty; benchmark and release work took many hours of agent time.
