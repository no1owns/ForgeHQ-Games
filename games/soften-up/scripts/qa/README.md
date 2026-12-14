# Soften Up — browser smoke test

A repeatable, real-browser (Playwright/Chromium) smoke test. No npm, no build step, no
framework — matches the game itself.

## Run it

1. From the repo root, start a static server:
   ```sh
   python3 -m http.server 8731
   ```
2. In another terminal, from this directory:
   ```sh
   node baseline.mjs
   ```
   (Requires the `playwright` package to be resolvable — it's pre-installed globally in
   Claude Code's cloud sandbox; outside that environment, run `npm install playwright`
   in this directory first, or point `NODE_PATH`/a local `node_modules` at an existing
   install.)

Override the server URL or output directory if needed:
```sh
BASE_URL=http://localhost:9000/games/soften-up/ QA_OUT_DIR=/tmp/qa-out node baseline.mjs
```

## What it does

Launches headless Chromium against four profiles — desktop (1280×800), iPhone 13 portrait,
iPhone 13 landscape, and a small Android phone (360×740 portrait) — and for each:

- Loads the title screen, confirms the title artwork decodes, screenshots it.
- Clicks/taps Play, screenshots the gameplay start.
- Solves puzzle 1 (invite the isolated figure, walk them to the bench) via real
  mouse clicks (desktop) or real touch taps (mobile), using world-space coordinates
  converted to screen pixels from the canvas's actual bounding box and the game's
  default camera/zoom.
- On the desktop pass only (chosen as the one profile that exercises every control, since
  puzzles 2/3 share the same pointer-handling code path as puzzle 1 — see
  `docs/qa/baseline/README.md`'s "Limitations" for why that's a documented inference, not
  independently re-verified per device): solves puzzles 2 and 3, confirms the completion
  screen, restarts, toggles sound, pans (and confirms the camera actually moved, by
  diffing before/after screenshots), zooms in/out, and exercises keyboard movement.
- Measures mobile tool-button sizes (for the 44×44px touch-target guideline).
- Collects every `console` error and `pageerror` per profile.
- Writes all screenshots plus a `results.json` log to `docs/qa/baseline/` (or
  `QA_OUT_DIR`).

## Known false positive

A `console` error reading `Failed to load resource: ... 404` on every run is the browser's
own automatic `GET /favicon.ico` request — the repository has no favicon anywhere, so this
happens on every page of the whole site, not just this game. It is not a game asset or
script failing to load. See `docs/qa/baseline/README.md` for how this was isolated and
confirmed (a separate network-logging run that showed zero requests to any URL under
`games/soften-up/` ever 404ing).

## Extending it

This script is deliberately a flat, linear sequence (not a test framework) so it stays
trivially readable and runnable with zero dependencies beyond `playwright` itself. If the
puzzle set or control scheme changes, update the relevant `clickWorld`/`tapWorld` calls and
the `getMarks`/`getHint` assertions to match — the coordinate-conversion helpers
(`worldToScreen`) only need updating if the canvas's logical resolution (currently
1000×680) or default camera (`cam={x:500,y:340}`, `zoom:1`) changes.
