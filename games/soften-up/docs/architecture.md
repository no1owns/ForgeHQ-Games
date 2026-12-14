# Soften Up — code structure

No framework, no build step, no npm — just native ES modules (`<script type="module">`),
loaded directly by the browser from a static server. Matches the game's own "no account or
network required" footer: open `index.html` through any static file server and it runs.

```
index.html              shell: markup + <link> to css/soften-up.css + <script type=module src=js/main.js>
css/soften-up.css       all styling, including the two responsive breakpoints
js/
  constants.js          world resolution (W,H) + the approved ink/paper/sage/clay palette
  canvas.js             the one <canvas> element and its 2D context, shared by every drawing module
  dom.js                a one-line $(id) helper
  state.js              the single shared, mutable game-state object
  audio.js               beep() — one procedural confirmation tone, no audio files
  characters.js          generic movement: go() (seek-and-ease), wanderTarget(), followTarget(),
                          updatePeople() (drives every non-player character each frame)
  render.js               generic ink-style drawing primitives (line/oval/poly/tree/bench/crate/
                          stall/person) + the per-frame draw() loop
  levels/gathering.js    level 01, "The Gathering": the roster, the park scene layout, the three
                          puzzles' solve conditions and hint text — everything specific to THIS
                          park, built on render.js's primitives and characters.js's movement
  engine.js              ties it together: reset()/solve()/hud()/update()/loop(), importing the
                          active level
  input.js               pointer (mouse+touch) and keyboard handling; asks the active level
                          whether a tap on a person/object should do anything
  main.js                entry point: wires DOM buttons to engine/state, starts the loop
```

## Why split this way

The handoff asked for CSS / engine / render / characters / levels / audio / input as
separable concerns. The boundary that mattered most in practice: **render.js and
characters.js know nothing about "The Gathering" specifically** — they only know generic
drawing primitives and generic movement patterns (seek a target, wander around a home
point, follow in formation). Everything that makes this level *this* level — where the
bench/crate/stall are, which role needs what, what counts as solved, the hint copy — lives
in `levels/gathering.js`, which composes the generic pieces. A second level would be a
sibling file with the same shape (`createRoster`, `scenery`, `postSolveTarget`,
`checkPuzzles`, `inviteAction`, `tryInteractAt`, `hintText`), swapped in by changing one
import in `engine.js`.

## Verifying the split changed nothing

This refactor (the commit that introduced these files) touched **only structure**, not
behavior — every formula, constant, and code path was moved, not altered. Verified by
re-running `scripts/qa/baseline.mjs` (the same baseline QA pass documented in
`docs/qa/baseline/README.md`) against the modularized build: identical results on every
metric (puzzles solved, completion, restart, sound, pan producing a different frame, zoom,
keyboard movement, touch-target sizes, console errors) across all four device profiles, and
a visual diff of the gameplay screenshot against the pre-refactor baseline is pixel-for-pixel
identical. The committed screenshots in `docs/qa/baseline/` are deliberately left as the
pre-refactor originals (not re-captured) — this document, not a duplicate screenshot set, is
the evidence trail for the refactor itself.
