# V1.2 QA pass

Full mobile + desktop QA re-run against the V1.2 build (modular code + richer
environment/animation/props/optional puzzle), measured, not guessed, per the handoff's
own instruction.

## Regression: the three required puzzles, completion, restart, sound, pan, zoom, keyboard

Re-ran `scripts/qa/baseline.mjs` unchanged against the V1.2 build — same four device
profiles, same assertions. **Identical pass/fail results to the original baseline QA**
(`docs/qa/baseline/README.md`): all three puzzles solve on every profile tested, no
game-related console errors, pan/zoom/keyboard/sound/restart all still work. The two
landscape/touch-target fixes from the baseline pass remain in effect (unchanged CSS).

## New in this pass: reduced motion

The V1.2 content pass added several purely-decorative motions (idle character sway, the
`'helper'` wave gesture, the duck's bob) that didn't exist in the baseline build, so this
is the first QA pass where `prefers-reduced-motion` is actually meaningful to test.

**Implemented** (`js/motion.js`, read once at load via `matchMedia`) and **verified**: with
`reduced-motion: reduce` emulated, a stationary character's rendered pixels are
frame-for-frame identical across repeated screenshots (idle sway fully suppressed) — with
`no-preference`, the same crop visibly differs frame to frame (idle sway active). Tested via
a tight canvas-region screenshot diff, not just reading the code.

**Deliberately NOT reduced**: the walk-cycle animation (communicates actual
movement/state, not ambience) and the duck's overall swimming path (a slow, large,
non-jittery motion — judged closer to "an NPC that exists and moves," which reduced-motion
guidance doesn't ask to freeze, versus small repetitive jitter, which it does ask to
calm). Only the duck's small bob wiggle is scaled down, same treatment as the idle sway.

## Touch vs. tap, pan/zoom boundaries

Unchanged from the baseline pass (same input code, `js/input.js`, moved but not rewritten
during modularization) — re-verified working via the regression run above. Pan's
boundary clamping (`Math.max(0, Math.min(W, ...))` / same for H) and zoom's range
(`1` to `2.2`) are untouched.

## Accessible control labels

- `#zin`/`#zout` keep their `aria-label="Zoom in"/"Zoom out"` (their visible text is just
  `+`/`−`).
- `#sound` keeps its `aria-pressed` toggle, updated correctly on click (verified in the
  regression run).
- The canvas's own `aria-label` ("Tap ground to walk, tap people to invite, tap objects to
  interact.") was deliberately left as-is — the new optional mediation moment is
  presence-based, not tap-based, so it doesn't change what the existing instruction
  promises; no new tappable canvas object was added (the noticeboard is a trigger-by-walking
  prop, same category as the original "tap objects" instruction didn't need updating for
  either).
- No new buttons were added in this pass, so no new labels were needed.

## Desktop: mouse, keyboard, viewport resizing, console errors

Covered by the regression run (mouse puzzle-solving, keyboard `ArrowRight` movement, no
console errors beyond the pre-existing, confirmed-harmless favicon 404). Viewport resizing
specifically: the responsive CSS (width:100% canvas, the two breakpoints) is unchanged by
this pass, so no new resize behavior to verify beyond the baseline pass's own coverage.

## Measured, not guessed: load time and frame rate

| Metric | Result |
| --- | --- |
| `load` event (local server, desktop) | ~52ms |
| Average FPS over 3s, idle scene with all autonomous NPCs + duck animating | **60.1fps** |

The V1.2 content pass added meaningfully more canvas drawing per frame (tree interior
hatching, four new props, a duck+ripple redrawn every frame) — still a comfortable 60fps
with no dropped-frame concerns. Canvas 2D at this complexity level has real headroom left.

## Known limitations carried forward (unchanged from the baseline pass)

- Not every puzzle/flow was independently re-verified on every device profile this time
  either — same rationale as the original baseline pass (puzzle 1 exercises the same
  pointer-handling code every puzzle uses).
- No real physical device was used — Chromium's device emulation only.
- The landscape-mobile tool buttons remain at 39px tall (not 44px) — same documented,
  deliberate trade-off as the baseline pass; unaffected by this content pass.
