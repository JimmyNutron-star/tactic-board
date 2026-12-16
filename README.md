Overview
Tactical Pitch Pro is a browser-based football tactics board and turn-based match simulator. Build and compare team shapes across BASE, IP (In Possession), OOP (Out of Possession), and TRANS (Transition), then play Home vs Away or take on the Away AI with action-point turns, passing, interceptions, pressing, shots, and a live score.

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
Full pitch rendering: stripes, touchlines, halfway line, centre circle, penalty areas, goal areas, corner arcs, and goals.

Draggable players and ball, with player hover/lift feedback, drag snapping, and visible snap guides.

Shift-click and Shift-drag box selection support multi-select and group movement.

Curved pressing and passing arrows support draggable endpoints and bend handles, selectable end styles, and right-click context actions.

The ball can attach to a player as a carrier. The Pass tool animates a ball movement between players; hold V while hovering a player to preview passing options.

Team visibility, phase mirror, view flip, draggable defensive-line markers, and five zone overlay choices (Off, Thirds, Half-spaces, Final third, Build-up zone).

Mini-map and role badges can be toggled in the View controls.

Turn-based match
Each team turn starts with 4 action points. Moving a player, drawing a tactical line, passing, and shooting spend action points; player moves are limited by the active phase. Use End Turn to switch teams. Home attacks right and Away attacks left.

Passes follow a curved path and can be intercepted by visible opponents. Pressing triggers nudge a nearby opponent. IP, OOP, and TRANS phases adjust pass reach, interception range, and movement reach.

Give the active team's ball carrier the ball and move into shooting range (Home x > 0.72; Away x < 0.28) to use Shoot. Goalkeepers and defenders can save or block shots. Goals update the scoreboard and reset players to kickoff.

Choose 2P Pass & Play or vs AI. The Away AI moves, presses, passes, and shoots during its turn. Choose a 10-turn, 20-turn, or unlimited match; the app announces the result and offers a rematch when a limited match ends. Recent moves and match events appear in the turn log. Reduced-motion preference removes AI action delays without skipping actions.

Editing & persistence
Undo / Redo (up to 60 steps), including phase changes, turn state, score, and committed tactical edits.

Save / Load uses browser local storage (`tacticalPitchPro_v8`), including match mode, score, turn, and action log. v6 and v7 saves are read and migrated with defaults for newly added fields.

Reset All clears teams, phases, drawings, overlays, and view preferences.

Non-blocking toasts, inline formation validation, a live status line, custom tooltips, and a first-run quick-start card provide feedback and guidance.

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

Persistence: JSON saved/loaded to localStorage under `tacticalPitchPro_v8`; `tacticalPitchPro_v6` and `tacticalPitchPro_v7` are supported as migration sources.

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
Select players	Shift-click; Shift-drag on empty pitch to box-select
Show passing options	Hold V while hovering a player; click a teammate to add a line
Keyboard actions	U undo · R redo · S save · L load · 1–4 Home phases · Shift+1–4 Away phases
Other shortcuts	C center ball · H hide/show ball · Z zones · D defensive line · M mirror phase · ? quick-start/help
Pass action	Choose ▶ Pass, then click an active-team source and a teammate; opponents may intercept
Shoot	Assign the ball to an active-team player in shooting range, then use Shoot · 1 AP
End a turn	Click End Turn; in vs AI mode the Away turn is played automatically
Open context actions	Right-click a player, ball, line, or empty pitch

Known limitations
The ball position is shared between phases, not stored separately per team or phase.

The AI controls the Away team; there is no selectable AI difficulty or Home-side AI.

The mini-map is a non-interactive overview; it does not pan or zoom the main pitch.

Match play uses compact rule checks for movement, interceptions, pressing, and shot blocks; it is a tactical board game rather than a full football physics simulation.

Browser support
Chrome, Edge, Firefox, Safari — current versions. Requires <datalist> support (all modern browsers) and input.showPicker for the dropdown arrow (graceful fallback otherwise).