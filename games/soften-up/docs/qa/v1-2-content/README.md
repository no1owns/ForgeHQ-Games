# V1.2 content pass

Built on top of the modular structure (`docs/architecture.md`). Covers four of the
handoff's milestones together, since they turned out to be one coherent pass rather than
four separable ones: richer environment, character animation/autonomy, interactive props,
and deeper social puzzle design.

Screenshots in this directory (desktop scene overview, the new mediation moment resolved,
and a mobile-portrait pass) are real output from the browser, not mockups.

## Richer environment (Task: illustration)

- **Interior canopy hatching** added to every tree, closer to the approved title art's
  cross-hatched density (`js/render.js`'s `tree()` — a second, sparser ring of ink ticks
  nested inside the existing outline hatching).
- **Four new props drawn with the same ink-primitive language** as the existing
  bench/crate/stall: a **signpost**, a **picnic blanket + basket**, a **noticeboard**, and a
  swimming **duck** — all built from `line`/`oval`/`poly`, nothing imported or traced from
  a reference image (see `js/render.js`'s `signpost`/`blanket`/`noticeboard`/`duck`/
  `ripple`). These are the same details visible in the approved title screen (a signpost,
  a noticeboard with pinned squares, a picnic scene) that weren't yet in the playable scene
  — this pass is specifically about closing that fidelity gap between title art and
  gameplay art that the handoff named directly.
- **Depth**: the existing y-sort (characters drawn back-to-front by vertical position) was
  already in place and is preserved; new static props are placed with the same
  "midground scattered among trees and path" logic as the original scene, not layered on
  top as an afterthought.

## Expressive animation + autonomous behavior (Task: character animation)

- **Idle motion for every character, not just walkers**: previously, a standing-still
  character was a perfectly frozen cutout (`p.walk` gated 100% of the body-bob animation).
  Now there's always a slow idle sway (`js/render.js`'s `person()`, the `idle` term) —
  small enough not to fight the existing walk-cycle bob, present whenever a character isn't
  actively moving.
- **A role gets a distinct gesture, not just a distinct label**: `'helper'` characters now
  raise a hand in a small animated wave while their puzzle is unsolved (previously only
  `'lonely'` and `'queue'` had a visible cue; `'helper'` was visually silent despite being
  just as central to puzzle 2).
- **The 'friend' character is no longer inert.** It previously had a role name and a home
  position but matched no movement branch at all — it just stood still, forever, no matter
  what. It now drifts gently near the pond (`js/characters.js`'s `updatePeople`, the new
  `'friend'` branch — a small-amplitude version of the existing wander pattern, reused via
  `wanderTarget`'s new `amp` parameter rather than a new formula).
- **A genuinely autonomous decorative animation**: the duck swims a continuous elliptical
  path in the pond, purely time-driven (`levels/gathering.js`'s `duckPose`), with a trailing
  ripple — alive and moving even if the player never interacts with it at all.
- **New visual language, not reused:** the two 'tense' characters (see below) get a
  distinct closed-off body-language cue — body language only, never a drawn face with an
  expression, matching the existing visual vocabulary where feeling is always shown through
  posture/gesture, never a face.

## Interactive environmental props (Task: interactive props)

- **The noticeboard** is the one new prop that's actually interactive, not just decorative
  (see the puzzle below) — it visibly changes (a small pinned note appears) once resolved.
- Signpost, blanket, and duck are deliberately **not** interactive — not every discoverable
  detail needs a mechanic; Hidden Folks' own density comes partly from things that are just
  *there* to look at, not click. Flagged here as a deliberate choice, not an oversight.

## Deeper social puzzle design (Task: puzzle depth)

**A fourth moment — "mediation" — was added, but as optional bonus content, not a fourth
required puzzle.** Two characters stand apart near the noticeboard with a visible tension
cue (a small jagged clay-colored line between them, plus each figure's own closed-off
posture). Walking the player's own character between them resolves it — direct
presence/proximity, no tapping, no dialogue, no reading — and the two figures visibly move
closer together near the board, the board gets a small pinned note, and the hint/HUD text
acknowledges it once, quietly.

**Why optional, not required:** the existing ending copy ("Three little changes. One
happier gathering.") and the 3-circle HUD tracker are both approved, existing content.
Making this a fourth *required* puzzle would mean either changing that copy to "four little
changes" (a copy/branding change, not mine to make silently) or leaving it inaccurate.
Making it optional/discoverable content serves the brief's own "multiple paths where
feasible" and "short optional hints" language without touching anything approved. This is
flagged explicitly as a decision, not hidden in a diff — if a required fourth puzzle (with
updated copy) is wanted instead, that's a one-line change to `state.done`'s length plus the
ending text, and worth a look together rather than guessed at.

This directly matches language from the handoff's own puzzle-depth bullet: "inclusion of
isolated characters, mediation, collaboration and crowd flow" — mediation specifically
named, now present.

**The existing three required puzzles are completely unchanged in their solve conditions**
— verified by the full baseline smoke test passing identically after this pass (see
`scripts/qa/README.md`; results quoted in the PR). Adding two new roster entries
(`role:'tense'`) shifts the array *indices* of the characters after them, but nothing in
the puzzle logic depends on array position — only on `role` and the first seven
characters' stable `id`s (0 through 6), which are unchanged since the new entries were
appended after id 6 and before the wander characters.

## What this pass did not attempt

- No new *required* puzzle (see above).
- No crowd-flow mechanic beyond what already existed (the queue dispersing once the second
  stall opens) — a richer crowd-flow system (e.g., people actively avoiding crowding, or
  reacting to the player's presence in groups) would be a substantial follow-on, not
  something to improvise into this pass without discussing scope first.
- No sound beyond the existing single procedural beep — a fuller sound pass (ambient park
  sound, distinct tones per puzzle) wasn't asked for in this milestone and would need its
  own design pass.
