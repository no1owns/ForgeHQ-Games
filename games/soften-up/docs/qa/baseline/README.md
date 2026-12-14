# Baseline QA — Soften Up V1.1

Real-browser testing (Chromium via Playwright, the environment's pre-installed browser),
run against the approved `index.html` + `assets/title-screen.png` served statically
(`python3 -m http.server`, matching the README's own run instructions, at
`/games/soften-up/`). This replaces the handoff's "simulated DOM/pointer smoke test" with
actual browser automation: real pointer events, a real canvas, real layout/paint, real
console/network observation.

Script: `games/soften-up/scripts/qa/baseline.mjs` (see that directory's own README for how
to re-run it). Screenshots in this directory are its actual output, not staged/edited.

## What was tested, and the result

| Area | Desktop (1280×800) | iPhone 13 portrait | iPhone 13 landscape | Small Android portrait (360×740) |
| --- | --- | --- | --- | --- |
| Title screen loads, artwork decodes | ✅ | ✅ | ✅ | ✅ |
| Play control clear and reachable | ✅ | ✅ | ✅ (after fix — see below) | ✅ |
| Puzzle 1 (invite the isolated figure → bench) | ✅ mouse | ✅ touch | ✅ touch | ✅ touch |
| Puzzle 2 (invite both helpers → crate) | ✅ mouse | — (not re-tested per device; see limitations) | — | — |
| Puzzle 3 (tap the closed stall) | ✅ mouse | — | — | — |
| Completion screen appears, all 3 marks shown done | ✅ | — | — | — |
| Restart (`#again` / `#reset`) clears state | ✅ | — | — | — |
| Sound toggle (`aria-pressed`, WebAudio beep) | ✅ | — | — | — |
| Pan mode (drag actually moves the camera) | ✅ — before/after screenshots differ | — | — | — |
| Zoom in/out | ✅ | — | — | — |
| Keyboard movement (arrow keys) | ✅ | n/a | n/a | n/a |
| Console errors (game-related) | none | none | none | none |
| Touch target size (`#tools` buttons) | n/a | ✅ 44×44px min (after fix) | 39px tall (see limitations) | ✅ 44×44px min (after fix) |

Puzzles 2/3, completion, restart, sound, pan, and zoom were run end-to-end once on desktop
(the full ten-step sequence) and puzzle 1 plus touch-target measurement were run on each
mobile profile — not because the others don't work on mobile (they use the same pointer
event handlers as puzzle 1, which did pass on every touch profile), but to keep the matrix
honest about exactly what was independently re-verified on each device versus what's
inferred from shared code paths. See "Limitations" below.

## One real bug found and fixed: landscape-mobile layout overflow

**Before the fix:** on a landscape phone viewport (iPhone 13 landscape, 750×342 logical
px), the canvas rendered at its full aspect-ratio-derived height (~574px) inside a page
that also stacked a header, HUD, tools row, and footer — total page height ~723px against
a 342px-tall viewport. The browser auto-scrolled the page by 298px just to bring the Play
button into view (Playwright's own actionability check surfaced this: it had to scroll to
click `#play`, which a real player would have to do manually, by feel). After Play, the
header and HUD scrolled out of view entirely during gameplay — see
`mobile-iphone13-landscape-02-gameplay-start.png` *before* this fix (reproduced via a
scoped debug run, not kept in this directory's final screenshot set, which reflects the
fixed state).

**Root cause:** `canvas{width:100%}` with no height constraint — on a wide-but-short
landscape viewport, 100%-width forces a tall canvas that doesn't fit the available height.

**Fix:** a scoped media query, `@media (max-height:520px) and (orientation:landscape)`,
constrains the canvas to `width:min(100%, 54dvh * (1000/680));height:auto` — i.e., whichever
is smaller: the full container width (unchanged behavior on every other viewport this query
doesn't match) or the width implied by fitting the canvas's real aspect ratio into 54% of
the viewport's height. The same query tightens header/HUD/tools padding and hides the
footer (redundant copy, not functional) to free up vertical space. Verified: page
`scrollHeight` now exactly equals `viewport height` (342px, zero slack) with no auto-scroll
on Play — see `mobile-iphone13-landscape-02-gameplay-start.png`.

**No other viewport is affected** — the fix is scoped to `max-height:520px and
(orientation:landscape)`; the full before/after regression re-run (table above) confirms
every other profile is pixel-for-pixel unchanged in behavior.

## Second fix: mobile touch target size

The zoom `+`/`−` buttons measured 31×35px on the two portrait mobile profiles tested —
under the ~44×44px minimum touch-target guideline (WCAG 2.5.5 / Apple HIG / Material
Design all converge on ~44px). Fixed: `#tools button{min-width:44px;min-height:44px}`
added to the existing `max-width:600px` mobile breakpoint. Verified via re-measurement
(table above) — all six tool buttons now measure at least 44×44px on both portrait mobile
profiles tested.

**Not fully fixed: the landscape-mobile breakpoint's tool buttons measure 39px tall**, not
44px. Bumping them to 44px within the already-tight landscape vertical budget would
reintroduce the overflow this QA pass just fixed (the landscape layout currently has zero
vertical slack — see the root-cause section above). This is a genuine, acknowledged
trade-off between "the whole game visibly fits with no scrolling" and "every touch target
hits the 44px guideline in the single tightest case (a phone held sideways)." Landscape
phone play is a secondary orientation for this kind of casual browser game (portrait is
primary on mobile); fitting the full scene and controls without scrolling was judged the
higher-value fix. Flagged here, not silently decided — if 44px landscape touch targets
matter more than the current trade-off, that's a design call worth a second look.

## Limitations of this QA pass

- **Not every puzzle/flow was independently re-verified on every device profile.** Puzzle 1
  was chosen as the representative pointer-handling test across all three touch profiles
  because it exercises the same `pointerdown`/`pointerup` handlers, the same 30px hit-radius
  logic, and the same `go()` movement code that puzzles 2 and 3 also use — there is no
  device-specific code path for puzzle 2/3 that puzzle 1 doesn't also exercise. Still, this
  is inference from reading the source, not independent per-device observation; a fuller
  pass would re-run the complete ten-step desktop sequence on each mobile profile too.
- **No real physical device was used** — this is Chromium's built-in mobile emulation
  (touch event synthesis, viewport/DPR spoofing, `devices['iPhone 13']` presets), which is
  accurate for layout/CSS/touch-event-handling but cannot catch real-device-only issues
  (actual touch latency, real browser quirks like iOS Safari's address-bar show/hide
  affecting viewport height, haptics, etc.).
- **Reduced-motion preference was not tested in this pass** — deferred to the V1.2 QA pass
  (Task tracked separately), since the current build has no `prefers-reduced-motion` handling
  to test yet.
- **The two desktop console errors are not a game bug.** Isolated and confirmed (see
  `games/soften-up/scripts/qa/` investigation): both are the browser's own automatic
  `GET /favicon.ico` request, 404ing because the repository has no favicon at any level —
  this happens on every page of the site, not just this game, and is cosmetic (a blank
  browser tab icon), not a functional defect. Not fixed in this pass (a favicon touches
  visual identity, however minor, so it's noted here rather than silently added — see the
  PR for this as an open, low-stakes decision if a favicon is wanted).

## Load/render measurement

Page `load` event on desktop: ~55–100ms across repeated runs, served locally (expect
higher over real network latency for the ~2.5MB `title-screen.png`, the dominant payload by
far — see "Known limitations" in the top-level handoff notes for a flagged follow-up on
whether that PNG should be compressed/resized before any real deployment). No dropped
frames or visible jank observed during puzzle-solving or pan/zoom in any manual screenshot
review; a proper frame-timing measurement was not instrumented in this pass (canvas
`requestAnimationFrame` loop has no built-in FPS counter to read).
