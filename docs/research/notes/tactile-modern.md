# Tactile but dense: the modern form of the PureAV design language

Follow-up to `dashboards.md` (PureAV, wood and leather kit, agent dashboards, texture CSS). This note answers a narrower question: what does the same design logic look like in 2023-2026, when it has to be data-dense on one 1080p screen.

All URLs were opened on 2026-12-02 and loaded. Sites that block scripted fetches (Bloomberg, automation.com, CodePen, uxdesign.cc, uiverse, UA, Nothing Community) were checked in a real browser. Items marked "my calculation" or "my reading" are not statements from the source.

Short answer: the modern version keeps light, depth and physical controls, and drops materials. Surfaces are flat matte "anodised" panels in one or two neutrals, depth is spent only on things you can press or turn, readouts are segment or dot-matrix displays, and colour is kept for state. The closest hardware models are Teenage Engineering, Elektron and Softube Console 1, not a hi-fi rack.

## 1. The trend and what changed since 2010

- **Skeuomorphism (Nielsen Norman Group, Megan Chan, 2024-03-15)** - https://www.nngroup.com/articles/skeuomorphism/
  The baseline definition. The 2010 style failed because it added real-world detail that did no functional work (leather, bookshelves). Neumorphism, the first revival, failed for the opposite reason: low contrast and unclear clickability. Lesson: depth must mark what is pressable, and contrast must stay high.
- **Skeuomorphism Design Best Practices for 2026 (Clay, 2026-08-03)** - https://clay.global/blog/skeuomorphism-ui
  The clearest kept/dropped list. Kept: one consistent top-left light source, soft shadows, controls that visibly depress, believable motion. Dropped: bitmap textures (replaced by CSS gradients plus SVG noise), ornament without function, depth on every surface. Depth is limited to icons and primary actions.
- **The Renaissance of Skeuomorphic Design in Modern User Experiences (UXmatters, Magnus Eriksen, 2024-11-18)** - https://www.uxmatters.com/mt/archives/2024/11/the-renaissance-of-skeuomorphic-design-in-modern-user-experiences-bridging-the-digital-and-the-physi.php
  Modern skeuomorphism keeps the familiar physical metaphor and puts it into small interactions on an otherwise minimal, flat layout. The literal imitation of textures is gone.
- **Apple introduces a delightful and elegant new software design (Apple Newsroom, 2025-06-09)** - https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/ and **How Apple Quietly Brought Skeuomorphism Back to Life (Webdesigner Depot, 2025-06-12)** - https://webdesignerdepot.com/how-apple-quietly-brought-skeuomorphism-back-to-life/
  Liquid Glass: controls form "a distinct functional layer that sits above apps", with specular highlights and refraction. The second article frames it as skeuomorphism of light and material behaviour in place of stitched leather.
- **Liquid Glass Is Cracked, and Usability Suffers in iOS 26 (Nielsen Norman Group, Raluca Budiu, 2025-10-10)** - https://www.nngroup.com/articles/liquid-glass/
  The warning for us. Translucent controls over busy content lose legibility, constant animation distracts, crowded targets get harder to hit. For a dense dashboard: opaque panels, no translucency behind text, motion only on state change.
- **Why is skeuomorphism not dead yet in music production UI? (UX Collective)** - https://uxdesign.cc/why-is-skeuomorphism-hard-to-die-in-music-production-interface-design-a634efa3e089
  Explains why the PureAV scene never went flat: a knob-per-function panel carries a mental model and a sense of quality. It names the mixed form "neo-skeuomorphism" (physical controls inside a flat layout).
- **The Rise of Skeuomorphic Minimalism (Uiverse blog, 2024-11-27)** - https://uiverse.io/blog/the-rise-of-skeumorphic-minimalism-ui-designs-unexpected-comeback-in-2025 and **15 Skeuomorphic and Dimensional UI Design Trends (daisyUI trends)** - https://trends.daisyui.com/material-dimensional-ui/
  Two trend maps. The first names "skeuomorphic minimalism"; the second lists the neighbours (glassmorphism, claymorphism, Y2K techno-skeuomorphism, real-wood). Useful as vocabulary when searching for more references.

Summary of the change, as these sources describe it:

- Kept: a single light direction, raised and recessed surfaces, controls that look and move like switches, keys and knobs, glowing indicators, engraved labels.
- Dropped: wood, leather, stitching, brushed chrome bezels, large rounded rack frames, drop shadows on containers, decoration that carries no state.
- New: material is a flat colour with a little noise, depth is 1-3 px of bevel, displays are monochrome segment or dot-matrix, the layout sits on a strict grid.

## 2. Modern examples that are dense and tactile

Each item: what makes it work, then what to borrow for our dashboard (per-project progress, token cost, build-to-production pipeline, agent start/stop, approval queue).

- **Teenage Engineering EP-133 K.O. II** - https://teenage.engineering/products/ep-133
  A calculator-like grid of identical square keys, one orange accent, and a "super segment hybrid display" that packs icons and digits into fixed positions. Borrow: the fixed-position segment display as the header of each project strip. Every project shows the same glyphs in the same places (tokens, cost, stage), so the eye compares strips without reading labels.
- **Teenage Engineering OP-1 field** - https://teenage.engineering/products/op-1
  Four colour-coded encoders map to four colour-coded values on a flush display, so the hardware colour is the legend. Borrow: four fixed colours for four quantities (for example tokens, cost, tests, time) used on both the control and the readout, and nowhere else.
- **teenage engineering Design System (shadcn.io write-up of their website)** - https://www.shadcn.io/design/teenage-engineering
  A third-party token spec of the TE web style: black canvas, thin bitmap-style type, zero corner radius, no brand colour. Borrow: zero or 2 px radii and hairline dividers in place of card padding. This is where most of the wasted space in the wood version comes back.
- **Nothing OS Evolution (Nothing Community, official post)** - https://nothing.community/d/61774-nothing-os-evolution and **Nothing Design System (shadcn.io write-up)** - https://www.shadcn.io/design/nothing
  Monochrome plus one red, 8 px base unit, and the line "widgets became controls rather than decoration". Nothing now limits dot-matrix type to places "where it can define character rather than compromise readability" and uses a normal sans (Geist) for content. Borrow: dot-matrix only for big numerals (cost today, queue count), mono sans for everything else.
- **Elektron Digitakt II** - https://www.elektron.se/explore/digitakt-ii
  A 128 x 64 OLED plus a row of 16 trig keys whose LEDs show the pattern. Borrow: the 16-step LED key row as the pipeline. One key per stage (plan, build, test, review, test site, production), lit = done, blinking = running, red = failed, and the key itself is the button to rerun or open that stage.
- **Ableton Move** - https://www.ableton.com/en/move/ and **Ableton Push 3** - https://www.ableton.com/en/push/
  A grid of backlit pads where pad colour is state, with touch-sensitive encoders that are auto-mapped to whatever is selected. Borrow: a pad grid for agents (dim = idle, steady = running, pulsing = waiting for approval), and one shared set of encoders that acts on the selected pad, so controls are not repeated per agent.
- **Softube Console 1 Channel Mk III** - https://www.softube.com/console-1-channel-mk-iii
  "Knob-per-function": one channel strip of fixed sections (input, filters, shape, EQ, compressor, drive) with white LED rings as read-outs, plus a row of track-select LEDs. You select a channel and the same physical strip shows it. Borrow: a narrow overview strip per project plus one full "selected project" strip with all controls. This is the single biggest density win over one full rack unit per project.
- **Universal Audio LUNA** - https://www.uaudio.com/products/luna
  A software mixer that keeps console logic (identical vertical strips, meters at the same height) but draws it flat and thin. Borrow: strip width of 64-96 px with meter, value and name stacked, so 12-20 projects fit across 1920 px.
- **FabFilter Pro-Q 4** - https://www.fabfilter.com/products/pro-q-4-equalizer-plug-in
  The modern anti-skeuomorph of the plugin world: one large interactive display fills the window and controls are attached to the selected band. Borrow: let the data display take most of the surface and attach the knob to the selection, instead of a permanent bank of knobs.
- **Elgato Stream Deck +** - https://www.elgato.com/us/en/p/stream-deck-plus
  Eight LCD keys whose face shows their own state, a touch strip, and four push-encoders with their value shown above each dial. Borrow: LCD keycaps for the approval queue. Each pending approval is a key whose face shows project, action and age; press = approve, long-press = reject.
- **Linear: How we redesigned the Linear UI (part II), 2024-03-28** - https://linear.app/now/how-we-redesigned-the-linear-ui
  Density through alignment: every label, icon and button sits on shared vertical and horizontal lines, text contrast was raised, and themes are generated in LCH from three inputs (base, accent, contrast). Borrow: generate the whole panel palette from three LCH values so day and night themes cost nothing.
- **Vercel Geist: Materials** - https://vercel.com/geist/materials
  Depth as a small fixed scale: four surface levels and four floating levels, each with a set radius (6, 12, 16 px) and lift. Borrow: define exactly three depth tokens (recessed display, flush panel, raised key) and forbid any other shadow.
- **Family Values (Benji Taylor, 2024-07-08)** - https://benji.org/family-values and **Invisible Details of Interaction Design (Rauno Freiberg)** - https://rauno.me/craft/interaction-design
  Tactility through behaviour, not texture: motion that keeps continuity, interruptible transitions, and no animation on frequent keyboard actions. Borrow: key press travel of 1-2 px in under 100 ms, LED fade on state change, nothing else moves.
- **Railway** - https://railway.com/
  Each project is a canvas where "services and their connections render as a graph". Borrow: for the selected project, draw build to test site to production as connected physical modules (patch-cable logic) instead of a table row.
- **Grafana Stat panel** - https://grafana.com/docs/grafana/latest/panels-visualizations/visualizations/stat/ and **Datadog Query Value widget** - https://docs.datadoghq.com/dashboards/widgets/query_value/
  The control-room tile: one large value, a faint sparkline behind it, and background colour only when a threshold is crossed. Borrow: this is the modern LCD readout. Use it for token cost per project, with the sparkline as the last 24 hours and amber only when over budget.
- **Garmin Engine Indication System (pilot's guide)** - https://www8.garmin.com/manuals/webhelp/GUID-7317DC85-4516-4684-BBAF-FD7BE84D5E86/EN-US/GUID-AF4C9C87-8049-4138-98C0-B8220B0D66AB.html
  Glass cockpit strip of bar gauges: green band for the normal range, readouts turn yellow or red only outside it, and a red X replaces a gauge whose data is invalid. Borrow: a vertical bar gauge with a marked normal band for context-window use and spend rate, and an explicit "no data" mark for an agent that stopped reporting (never show a stale number as if it were live).
- **How Bloomberg Terminal UX designers conceal complexity (Bloomberg, 2022-12-06)** - https://www.bloomberg.com/company/stories/how-bloomberg-terminal-ux-designers-conceal-complexity/
  The density reference. The Terminal's look started as a 9 x 19 monospaced bitmap font copied from its hardware; a custom Matthew Carter typeface with finance glyphs replaced it, and changes are rolled out in small steps because layout stability matters to trained users. Borrow: one tabular monospaced face for all numbers, fixed cell positions, and never move a control between versions.

## 3. Density rules

- **Colour is for abnormal states only.** Source: How to Maximize Operator Effectiveness with a High-Performance HMI - https://www.automation.com/article/the-high-performance-hmi and High Performance HMI (ISA-101): Principles and Design - https://plcprogramming.io/blog/high-performance-hmi-isa-101 and Going Gray - https://control.com/technical-articles/going-gray/
  "Bright colors are used to draw attention to abnormal situations, not show normal ones", and alarm colours are never reused for anything else. The worst listed violation is red = off, green = on. For us: a running agent is a neutral lit LED (white or dim amber), not green; red and amber appear only for failure and for "needs you". A healthy screen should look almost monochrome.
- **Never rely on colour alone.** Same automation.com source: alarms should be "redundantly coded (shape, color, text)". For us: the approval LED also changes shape or position (for example a raised key cap with a count), so it works in peripheral vision and for colour-blind eyes.
- **Show values as analog indicators with a normal range, not bare numbers.** Same source: with a two-second glance at a bank of analog indicators an operator can tell which values are out of range and by how much; a bare number gives no trend or comparison. For us: every number (tokens, cost, progress) gets a small bar or sparkline with a budget mark next to it. LED meters are this rule in hardware form, which is why the PureAV look and the HMI rule agree.
- **Four levels, and level 1 is one screen.** Source: ISA-101: Toward a More Effective HMI Strategy (Yokogawa) - https://www.yokogawa.com/us/library/resources/media-publications/isa-101-toward-a-more-effective-hmi-strategy/ and Stephen Few's pitfalls, summarised at https://www.thedataschool.de/anh-vu/are-you-making-these-13-dashboard-design-mistakes/ (original paper: https://www.perceptualedge.com/articles/Whitepapers/Common_Pitfalls.pdf)
  ISA-101 allows at most four display levels, from a whole-operation overview down to diagnostics, and the overview is organised around the operator's own KPIs. Few's first pitfall is "exceeding the boundaries of a single screen" (no scrolling, no tabs for the overview), followed by inadequate context, excessive precision and meaningless variety. For us: the 1080p screen is level 1 (all projects, queue, spend); selecting a strip opens level 2 in place. Round numbers ($4.2, 38k tokens) and use the same widget type for the same kind of value everywhere.
- **Identical strips, aligned across, signal flowing one way.** Source: How to use a mixing console (MusicRadar) - https://www.musicradar.com/tutorials/music-production-tutorials/if-you-understand-the-workings-of-a-single-channel-then-youve-got-the-basics-of-the-entire-desk-how-to-use-a-mixing-console and Softube Console 1 above.
  Every channel strip is identical and lined up side by side, so "if you understand the workings of a single channel then you've got the basics of the entire desk". For us: one strip per project with the same rows at the same height (name, stage LEDs, progress meter, token meter, start/stop key). The eye then scans rows horizontally (all token meters at once), which is what lets 12 or more projects stay readable. Read top to bottom as input to output: task intake at the top, production at the bottom.
- **Maximise data-ink; make graphics word-sized.** Source: UI Density (Matt Strom-Awn) - https://mattstromawn.com/writing/ui-density/ and Sparkline theory and practice (Edward Tufte) - https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/
  Tufte's data-ink ratio should approach 1: add data or remove non-data ink. Strom-Awn adds that density is value divided by space and time, and that the Bloomberg Terminal feels dense mostly because it is instant. Sparklines are "small, intense, simple, word-sized" graphics that sit inline with numbers. For us: panel borders, bezels, screws and gloss are non-data ink, so keep them to 1-2 px or drop them; put a sparkline inside each LCD readout instead of a separate chart panel; keep updates instant.
- **Type size at 1080p (my calculation from a human-factors rule).** Source for the method: FHWA Human Factors Design Guidelines, chapter 11, symbol height as visual angle - https://www.fhwa.dot.gov/publications/research/safety/98057/ch11.cfm
  The method is height = distance x tan(visual angle). Guidance commonly quoted in this literature is about 16 arcminutes as a floor and 20-22 for comfortable reading (these two figures came from search summaries of the FHWA and FAA documents, not from text I read on the page). My calculation for a 24 inch 1080p monitor at 60 cm (0.277 mm per pixel): 16 arcmin is a character height of about 10 px and 20 arcmin about 13 px. As capital height is about 0.7 of font size, that means roughly 14 px minimum for values you must read, 18 px or more for key readouts, and 11-12 px uppercase only for static engraved labels. On a 27 inch 1080p monitor (0.311 mm per pixel) each figure is about one pixel smaller.
- **Grid (my reading of the examples above, not one source).** Nothing uses an 8 px base unit, Geist fixes radii at 6, 12 and 16 px, Linear aligns everything to shared lines, Bloomberg started from a 9 x 19 character cell. A workable rule for us: 4 px sub-grid, 8 px module, strip widths in multiples of 8, all numerals tabular monospaced and right-aligned, group by proximity and a hairline instead of a framed box.

## 4. Live code for modern tactile controls

CodePen pages were opened in a real browser; the code is visible on each page.

- **CSS Keyboard Cap (CodePen, kelsS)** - https://codepen.io/kelsS/pen/bGvEYdQ and **3D Keyboard Key (CodePen, Filanovich)** - https://codepen.io/Filanovich/pen/NWqGbbO
  Single key caps from a gradient plus a two-part box-shadow; the second one shrinks the shadow and shifts the key on `:active`. The base for agent start/stop keys and approval keys.
- **Building a Magical 3D Button with HTML and CSS (Josh W. Comeau)** - https://www.joshwcomeau.com/animation/3d-button/
  The reference tutorial for a pressable key: a fixed edge layer and a front layer moved with `transform: translateY` on hover and press. Explains timing and why to animate transform and not box-shadow.
- **Interactive 60% Keyboard (CodePen, 32bitkid)** - https://codepen.io/32bitkid/pen/LKZzMR
  A full grid of key caps with layered shadows that responds to real key presses. Shows how a dense key grid looks and how to bind physical keyboard shortcuts to on-screen keys.
- **Rotary Knob (CodePen, Lahcene Belbachir)** - https://codepen.io/paegasus/pen/GRBMbWd and **input-knob (GoogleChromeLabs, Apache-2.0)** - https://github.com/GoogleChromeLabs/input-knob
  The pen draws a flat knob with a `conic-gradient` value ring (the modern LED-ring look). input-knob is a web component that behaves like a range input and is styled through `::part(rotator)`, so the knob stays accessible.
- **Skeuomorphic Toggle Switch vol. 4 (CodePen, Nicolas Jesenberger)** - https://codepen.io/nicolasjesenberger/pen/WNaqEgp
  A metal toggle driven by a hidden checkbox, gradients and shadows only. Use for per-project "auto-approve" or "paused" switches.
- **DSEG (keshikan, SIL OFL 1.1)** - https://github.com/keshikan/DSEG and **retrolcd (andernunes)** - https://github.com/andernunes/retrolcd
  DSEG is a free 7-segment and 14-segment font family, the simplest way to get an LCD readout with unlit "ghost" segments behind the value. retrolcd is a small CSS recipe for the same look.
- **LED Dot Matrix Display (21st.dev, unlumen)** - https://21st.dev/@unlumen/components/matrix
  A dot-matrix display with SVG pixels, radial glow, digit presets and a VU meter mode. It is React, so use it as a reference for the dot grid and glow values, not as a drop-in.
- **dcy-skeuo-cards (dcybeldesign, MIT, 2026)** - https://github.com/dcybeldesign/dcy-skeuo-cards
  Sixteen dashboard cards with machined knobs, recessed-rail faders, amber LCD screens and VU needles, all CSS and SVG with no bitmaps. The faders are rotated `input[type=range]` and the buttons are real `<button>` elements. The closest open-source match to "PureAV, but built as a dashboard today".
- **glow-knobs (morozsm, MIT, early stage)** - https://github.com/morozsm/glow-knobs and **Skeuomorphic components demo page (Astro theme)** - https://ctrimm.github.io/astro-skeuomorphism-theme/components
  glow-knobs has bar, bipolar and knob value controls, LED buttons and segmented buttons in pure SVG and CSS (Svelte 5). The Astro demo page shows toggles, rotary knobs, LED segment displays and level meters on one page for quick comparison.
- **CSS OP-1 (CodePen, max ranieri)** - https://codepen.io/axmo/pen/WQLoKJ
  A second plain-CSS OP-1 (different from the one in `dashboards.md`), useful for the flat key and encoder proportions.
