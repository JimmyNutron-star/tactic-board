Overview
Tactical Pitch Pro is a browser-based football tactics board. It lets you build, view, and compare team shapes across four tactical phases — BASE, IP (In Possession), OOP (Out of Possession), and TRANS (Transition) — for both Home and Away teams, with free positioning of every player, curved pressing/passing arrows, pitch overlays, and full undo/redo plus local save/load.

No build step or external dependencies are required. Open `index.html` directly in a modern browser or serve the folder with any static web server.

Quick start
Keep `index.html`, `styles.css`, and `app.js` together.

Double-click `index.html` to open it in Chrome, Edge, Firefox, or Safari, or serve the folder with a static server.

The pitch appears immediately; the app fits the viewport with no scrolling.

Type a formation code (e.g. 4-3-3, 3-2-5) into a team's BASE field to populate the pitch.

File structure
The project uses one HTML entry point and external presentation/application assets:

text
tactic-board/
├── index.html   — Semantic UI markup and asset references
├── styles.css   — Design tokens, layout, components, responsive styles
└── app.js       — Error reporting and all application logic (IIFE, strict mode)
Feature list
Phases & formations
Four independent phases per team: BASE, IP, OOP, TRANS.

BASE is the default visible phase.

Independent typed inputs for each phase (BASE, IP, OOP, TRANS) per team — type any code or pick from the dropdown.

Formation code parser: accepts any X-Y-Z… where the line counts sum to 10 outfielders (11 players including GK).

Built-in preset library: 10 base formations + 5 in-possession shapes.

If a phase has no shape set, the pitch falls back to BASE so it is never empty.

Morph slider per team interpolates continuously between IP and OOP (disabled on BASE/TRANS).

Pitch & interaction
Full pitch rendering: stripes, touchlines, halfway line, centre circle, penalty areas, goal areas, corner arcs, goals.

Draggable players — drag edits the currently displayed phase.

Single shared ball — draggable, hideable, recenterable.

Curved arrows — pressing triggers (dashed red) and passing lines (solid blue), each a quadratic Bézier with a draggable midpoint handle to bend it.

Team visibility toggles — hide/show Home or Away independently.

Mirror Phase — flip current phase vertically.

Reset Phase — restore current phase to its configured shape.

Matchup presets — one-click Home IP · Away OOP and Away IP · Home OOP.

Zones overlay (thirds) and Defensive Line overlay (vertical markers) as toggles, off by default.

Editing & persistence
Undo / Redo (up to 60 steps).

Save / Load to browser local storage (key tacticalPitchPro_v6).

Reset All — clears teams, phases, drawings, overlays.

Live phase pill — e.g. HOME BASE · 4-3-3 · AWAY IP · 2-3-5.

UI & design
Viewport-locked layout: the app always fits the screen with no scrollbars.

Pitch auto-scales to fill remaining space while preserving 1000:650 aspect.

Dark professional theme with CSS design tokens.

Per-phase colour coding: Home (greens), Away (oranges) with distinct BASE / IP / OOP / TRANS shades.

Responsive compact mode on short screens (max-height: 760px and 640px).

prefers-reduced-motion support.

On-screen JavaScript error reporter in the status bar.

Formations reference
BASE presets: 4-3-3, 4-4-2, 3-5-2, 4-2-3-1, 5-3-2, 4-1-4-1, 3-4-3, 4-5-1, 5-4-1, 4-2-2-2

IP presets: 2-3-5, 2-4-4, 3-2-5, 5-2-3, 2-2-4-2

Custom codes accepted for any field where line counts sum to 10.

Architecture overview
Coordinate system: pitch dimensions 1000 × 650; inner field with 42px padding. Player positions stored as relative (0..1) x/y, converted to canvas pixels on draw.

Pointer mapping: canvasCoords() uses getBoundingClientRect() + canvas.width / rect.width so dragging works at any CSS scale.

State model: state.home / state.away each hold { base, ip, oop, trans, phase, morph, pos: { BASE, IP, OOP, TRANS } }. UI state lives in state.ui.

Display resolution: playersOf(team) returns the active player list — BASE, TRANS, IP/OOP (or Base fallback), or an interpolated morph.

Edit target: dragArrayOf(team) returns the array that should receive drags, always matching what's visible.

History: JSON snapshots pushed on every committed change; applySnap() restores them.

Persistence: JSON saved/loaded to localStorage under tacticalPitchPro_v6.

Keyboard & mouse reference (current)
Action	How
Move a player	Click & drag the token
Move the ball	Click & drag the ball
Draw a pressing trigger	Click Pressing Trigger, then drag on pitch
Draw a passing line	Click Passing Line, then drag on pitch
Bend a line	Drag the small circular midpoint handle
Apply formation	Type code in BASE/IP/OOP/TRANS field, press Enter
Revert input	Press Esc while focused
Switch phase	Click BASE / IP / OOP / TRANS button
Hide a team	Click the 👁 button in that team's phase block
Hide / show ball	Click ✕ Hide / ◉ Show
Known limitations (current version)
No animations — everything snaps instantly.

No multi-select, grouping, or snapping while dragging.

No keyboard shortcuts for main actions.

Modals are used for save/load/validation feedback (not toasts).

Ball position is a single shared point, not per-phase.

No simulation features (pass animation, ball carrier, pressing playback).

Browser support
Chrome, Edge, Firefox, Safari — current versions. Requires <datalist> support (all modern browsers) and input.showPicker for the dropdown arrow (graceful fallback otherwise).