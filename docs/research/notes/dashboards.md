# Dashboard references: skeuomorphic control desk for the factory

Research notes for a full-screen 1080p factory control dashboard in the PureAV style (wood, leather, brushed metal, glossy pill buttons with LEDs, LED bar meters, physical sliders, d-pad controls). All URLs were checked on 2026-12-02 and loaded. DeviantArt, Dribbble and CodePen block scripted fetches, so those were verified in a real browser.

## 1. PureAV (Lance Thackeray) on DeviantArt

- **Gallery (all 62 pieces, 5 pages)** - https://www.deviantart.com/pureav/gallery/all
  The "All GUI" and "VST GUI" folders hold the interface work. Older pages (3 to 5) have the classic glossy hardware look.
- **GUIFX Elements Pack 'Victor'** - https://www.deviantart.com/pureav/art/GUIFX-Elements-Pack-%27Victor%27-153994653
  The closest to the brief: warm wood and leather tones, pill buttons, round knobs, sliders and small LED meters on one sheet. Borrow the whole palette and the component set as our base kit. His most popular UI piece (85k views).
- **GUIFX Elements Pack 'Lars'** - https://www.deviantart.com/pureav/art/GUIFX-Elements-Pack-%27Lars%27.-142001773
  The same kit in brushed silver: vertical faders, twin rotary dials, segmented LED level bars and a list box. Borrow the fader and LED bar meter for per-project activity.
- **GUIFX Elements Pack 'Dean'** - https://www.deviantart.com/pureav/art/GUIFX-Elements-Pack-Dean-142001571
  The dark version of the same kit, with cyan and magenta LED bars. Good as a night theme for the same components.
- **StudioRack** - https://www.deviantart.com/pureav/art/StudioRack-70291391
  Six identical rack units in a grid, each with an LED meter, a time readout and play/stop buttons. This is the layout model for "one rack unit per plugin project".
- **Adam - Sci-Fi Element Pack** - https://www.deviantart.com/pureav/art/Adam---Sci-Fi-Element-Pack-266452100
  Includes a d-pad, small toggles, sliders and labelled button rows. Borrow the d-pad for moving between projects and agents.
- **XDJ II - Updated** - https://www.deviantart.com/pureav/art/XDJ-II---Updated-184595591
  A DJ deck skin with twin platters, a central mixer and a track list underneath (85k views). Borrow the "two big devices plus a shared centre strip" composition.
- **Xion 1.5 Default Skin** - https://www.deviantart.com/pureav/art/Xion-1.5-Default-Skin-369853238
  A stacked hi-fi player: LCD readout, a graphic-EQ slider bank and a playlist. Borrow the LCD display style for status text.
- **Sylenth1 - LT Skin** - https://www.deviantart.com/pureav/art/Sylenth1---LT-Skin-%5BUPDATED%5D-430769010 and **Getlow Synth for Kontakt** - https://www.deviantart.com/pureav/art/Getlow-Synth-for-Kontakt-742313633
  Newer, denser synth panels with many knobs, labelled sections and LED strips. Borrow the way they group sections with engraved labels.

## 2. Other skeuomorphic dashboards and control panels

Live HTML/CSS (CodePen and similar):

- **Ultimate Lighting Console (CodePen, tofjadesign)** - https://codepen.io/tofjadesign/pen/KwagOgb
  Six channel faders, each with its own readout and a segmented LED meter that lights up in the channel colour, plus a master fader. The closest working HTML to "one fader strip per project". Borrow the meter-segment JS and the fader markup.
- **Deep Carbon Premium Aesthetics Control Interface (CodePen, dermalhealth)** - https://codepen.io/dermalhealth/pen/yygvgdx
  A dark dashboard with a large milled rotary dial and vertical faders. Borrow the milled-ring dial (CSS gradients only) for a global "concurrency" knob.
- **Interactive DJ Booth (CodePen, Avoloch)** - https://codepen.io/Avoloch/pen/azbvQev
  Turntables, mixer, a 10-segment LED volume meter and glowing round LEDs, all in HTML/CSS/JS. Borrow the LED glow and the 10-segment meter.
- **Web OP-1 (CodePen, liva_raita)** - https://codepen.io/liva_raita/pen/zYxpLjJ, write-up: https://dev.to/liva_raita/a-neuromorphic-op-1-in-html-and-css-2cd
  A Teenage Engineering OP-1 rebuilt in plain HTML/CSS. Borrow the flat, clean Teenage Engineering key and encoder style if we want a lighter alternative theme.

Static designs (Dribbble / DeviantArt):

- **Skeuomorphic Sound Panel (Dribbble, Hossein Saleki)** - https://dribbble.com/shots/16713126-Skeuomorphic-Sound-Panel
  A hardware-style audio panel. Use it as a reference for knob and panel depth.
- **Remote Audio Mixing Console (Dribbble, Agbodoroba Oghenetejiri)** - https://dribbble.com/shots/20847275-Remote-Audio-Mixing-Console
  A mixing console as a remote-control UI, which is our use case: a screen that drives machines elsewhere.
- **Skeuomorphic Dashboard UI (Dribbble, Sonali Bose)** - https://dribbble.com/shots/26838304-Skeuomorphic-Dashboard-UI
  A recent take on a skeuomorphic web dashboard. Shows how cards and data fit into the style.
- **EP-133 K.O. II teenage engineering (Dribbble, Stefano Fois)** - https://dribbble.com/shots/25396213-EP-133-K-O-II-teenage-engineering and **Braun Inspired UI (Dribbble, Fakhrul Faris)** - https://dribbble.com/shots/23913454-Braun-Inspired-UI
  Teenage Engineering and Braun style references: square rubber pads, an orange accent, small mono labels. Borrow them for a minimal "pad grid" of agents.
- **SPAWN - 3D Audio Interface Elements (Dribbble, Julian Behrens)** - https://dribbble.com/shots/26550543-SPAWN-3D-Audio-Interface-Elements
  Rendered 3D knobs, switches and buttons with strong lighting. Use it as a quality target for the glossy pill buttons.
- **NETA: Modern virtual instrument UI Kit (DeviantArt, TIT0)** - https://www.deviantart.com/tit0/art/NETA-Modern-virtual-instrument-UI-Kit-615100449 and **Pro Retina Audio UI (DeviantArt, Rafael-Olivra)** - https://www.deviantart.com/rafael-olivra/art/Pro-Retina-Audio-UI-352761744
  Audio UI kits from the same DeviantArt scene as PureAV, with knobs, bars and screens. They are extra component references.

## 3. Real dashboards for running AI coding agents and deploy fleets

- **Claude Code Desktop** - https://code.claude.com/docs/en/desktop (closed source)
  A session sidebar, one git worktree per session, a Browser pane with a "Dev servers" start/stop menu (`.claude/launch.json`), a Changes card with diff counts, a Context usage card, PR CI status, and a notification when a session finishes. Borrow: per-agent "changes / context / CI" mini cards, and dev-server start/stop next to each agent.
- **Cline Kanban** - https://github.com/cline/kanban, docs: https://docs.cline.bot/kanban/overview (open source, Apache 2.0, research preview)
  A browser board where every card is a task with its own worktree and terminal. It runs Claude Code, Codex, Cline CLI and others, and each card shows the agent's latest message or tool call. Borrow: the "last action" line on each card, which maps to an LCD ticker on each rack unit.
- **Vibe Kanban** - https://github.com/BloopAI/vibe-kanban (open source, Apache 2.0, the README says it is sunsetting)
  A kanban of tasks. Each workspace gets a branch, a terminal and a dev server, plus a built-in preview browser and inline diff review. Borrow: the "open preview" button per task and the To Do / Running / Review / Done column states, shown as LED colours.
- **Sculptor (Imbue)** - https://github.com/imbue-ai/sculptor (open source, MIT)
  Parallel agents in isolated workspaces, a built-in terminal, per-chat model and effort controls, change review and commit, GitHub PR tracking, and a Cmd+K palette. Borrow: the model and effort selector, rendered as a rotary switch per agent.
- **Conductor** - https://www.conductor.build/ (Mac app, not open source as far as the site says)
  Runs Claude Code, Codex and Cursor agents side by side in isolated workspaces, with an at-a-glance activity view and review-and-merge. Borrow: the compact list of all agents with status, and the one-click merge.
- **Crystal / Nimbalyst** - https://github.com/stravu/crystal (MIT, deprecated in favour of https://nimbalyst.com)
  A desktop app for parallel Claude Code and Codex sessions in git worktrees. It is useful as small, readable open-source code to study, but it is no longer developed.
- **Coolify** - https://github.com/coollabsio/coolify (open source, Apache 2.0) and **Dokploy** - https://github.com/Dokploy/dokploy (open source)
  Self-hosted deploy panels: projects, environments (test / production), domains, deploy and redeploy buttons, and a live deploy log. Borrow: the "environment row" with a URL, a status LED and a deploy button for test and production per plugin.
- **Portainer** - https://github.com/portainer/portainer (open source CE, zlib) and **Netdata** - https://github.com/netdata/netdata (open source, GPL-3.0)
  Portainer shows a container list with start/stop/restart and health. Netdata shows real-time per-second metric charts. Borrow: Portainer's quick-action icon row, and Netdata's live sparklines, drawn as LED bar meters for CPU, tokens or test runs.
- Also worth a look: **Grafana** https://github.com/grafana/grafana (AGPL) for the panel grid and threshold colours, and **Claude Squad** https://github.com/smtg-ai/claude-squad (AGPL) for a terminal UI managing many Claude Code sessions in tmux and worktrees.

## 4. CSS techniques for skeuomorphic UI without image files

- **Creating Patterns with SVG Filters (CSS-Tricks, Bence Szabo)** - https://css-tricks.com/creating-patterns-with-svg-filters/
  Opens with wood texture as the problem. It shows `feTurbulence` with stretched `baseFrequency` (for example "0.001 1") plus colour mapping to get grain. This is our wood panel recipe.
- **SVG Filter Effects: Creating Texture with feTurbulence (Codrops)** - https://tympanus.net/codrops/2019/02/19/svg-filter-effects-creating-texture-with-feturbulence/
  A deep explanation of `baseFrequency`, `numOctaves` and `feDisplacementMap`. Use it for leather (fine fractal noise plus `feDiffuseLighting` for relief) and worn edges.
- **Brushed Metal (simurai)** - https://simurai.com/lab/2011/08/21/brushed-metal, live: https://codepen.io/simurai/pen/DwJdq
  Brushed metal from three `repeating-linear-gradient`s of different lengths (plus a radial version for knobs). Use it for faceplates and knob caps.
- **Grainy Gradients (CSS-Tricks)** - https://css-tricks.com/grainy-gradients/
  Adds SVG noise on top of gradients so large surfaces don't look flat and plastic. Use it on the leather and metal panels.
- **Realistic red switch in pure CSS (DEV, Yoav Kadosh)** - https://dev.to/ykadosh/how-i-made-this-realistic-red-switch-pure-css-49g2
  A checkbox-driven physical toggle with box-shadow bezel, perspective tilt and a gradient LED. Use it as the pattern for the LED pill buttons (state lives in `:checked`, no JS needed).
- Bonus library: **skeuos-css** - https://github.com/daniruiz/skeuos-css, a small CSS library with skeuomorphic buttons, inputs and panels. It is lighter in style than PureAV, but useful for form controls.
