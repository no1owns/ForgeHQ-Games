# Soften Up — development operating guide and log

## Product direction
People are the puzzle. Make an enjoyable exploratory game first, a soft-skills learning experience second. Preserve original ink linework, organic shapes, warm paper, sage and earthy accents; no borrowed proprietary art. Use layered, inhabited environments and expressive characters and animals. Prefer observation, direct manipulation, cooperative actions and recoverable consequences over quizzes. The Skills Passport records practice, not a validated assessment.

## Engineering and release policy
Stay in this repository and GitHub Pages; avoid paid services and recurring costs. Evaluate free open-source technology by actual benefit, maintenance, license and integration cost; retain notices for borrowed code. Use separate branches and focused PRs. Test portrait and landscape mobile, tablet and desktop; verify camera/input, audio, persistence, puzzle completion, accessibility, performance and deployment. Distinguish unit/mock checks from real browser tests. Keep a release log. Make reversible decisions autonomously; seek approval for major direction changes, expenses or irreversible actions.

## V5 — 2026-12-14
- Full-viewport shell, floating HUD, pause menu, compact conversation panel.
- Responsive independent world camera, DPR cap, cursor-anchored zoom, multitouch pinch/pan, overview and conversation framing.
- Hint-based camera guidance and larger touch hit areas; reset movement state and pause simulation under menus.
- Existing three scenes, art, synthesized music and local passport retained.
- Native Canvas 2D, Pointer Events and ResizeObserver; no imported Phaser code or new runtime dependency.
- Camera math and JavaScript syntax checked in isolation; browser/device playback and performance remain unverified.
- Known limitations: quiz-style café/garden dialogues, procedural illustration assets, limited collision/pathfinding, audio controls not yet separated, camera framing and layout need device visual QA.

## Next milestone
Polish the three existing environments before adding more. First prototype a reversible direct-manipulation puzzle in the café (order sorting/coordination), then add cooperative garden actions, richer animation and environmental responses. Expand asset library and separate music/effects. Add automated browser screenshots and regression tests where available. Research skill learning sources and evaluate free tools against concrete needs before adoption.
