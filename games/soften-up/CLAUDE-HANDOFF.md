# Claude Code handoff: Soften Up V1.1

Repository: `no1owns/ForgeHQ-Games`. Branch: `develop/soften-up`. Existing draft PR: #1, targeting main. Work within `games/soften-up/`. Do not merge to main or deploy without explicit approval. Preserve the other games, site routing, workflows, and custom domain.

## Baseline

All required V1 gameplay and title artwork are already in the branch: `index.html` and `assets/title-screen.png`. Do not ask Ayo for attachments. Read the code and inspect the PNG before changes. The HTML matches the approved standalone prototype after replacing the embedded image with a relative file reference. Earlier standalone testing was reported successful for all three puzzles, but repeat QA on this branch; no fresh browser test has been performed in the handoff session.

## Product and art direction

Soften Up. Tagline: People are the puzzle. First level: The Gathering, a community park. A game first, a learning tool second. No multiple-choice quizzes or long reading passages. Players observe, explore, manipulate people/objects, and see social consequences. References: Hidden Folks for rich illustrated spatial depth and discoverable detail; KIDS for expressive minimal human motion. Original organic irregular black ink, warm off-white paper, limited sage and clay accents; never generic corporate illustration or polished stock iconography. Preserve approved title screen. Improve the playable world's visual fidelity to that title artwork. Color and movement convey state, with non-color cues for accessibility.

## Execute in order

1. Pull the branch, inspect baseline files and existing deployment configuration, run a local static server, and capture desktop and mobile screenshots. Test title/start, each of the three social puzzles, completion, restart, sound, pan, zoom, and touch input. Record console errors, asset load status, and reproduction steps. Fix blockers without replacing working mechanics.
2. Preserve the original baseline in git history. If useful, separate CSS, game engine, rendering, characters, levels, audio and inputs into small modules without introducing a framework or build dependency. Keep static hosting compatible and relative asset paths working. Add repeatable browser smoke tests and a brief test README.
3. Improve V1.2 illustration and animation: layered perspective, ink texture/hatching, environmental detail, depth sorting, expressive gestures, distinct silhouettes, autonomous NPC behavior, visible feedback and discoverable interactive props. Use original lightweight SVG/canvas art assets. Avoid copying game assets from references.
4. Improve social puzzle depth: spatial observation, inclusion of isolated characters, mediation, collaboration and crowd flow. Favor direct manipulation and meaningful consequences, short optional hints, multiple paths where feasible. Do not claim validated skill assessment. Maintain replayability and a playable restart.
5. Mobile QA: test portrait and landscape, small screens, touch drag versus tap, pan/zoom boundaries, legible controls, reduced motion, accessible button labels, sound toggle. Desktop QA: mouse and keyboard where supported, viewport resizing, no console errors. Measure loading and rendering rather than guessing.
6. Commit incremental changes to the existing development branch; update PR #1 with screenshots, test results, remaining limitations and decisions requiring Ayo's input. No production merge, DNS changes, new repo, or external hosting. If design changes need approval, present options with screenshots in the PR rather than silently changing the approved branding.

## Acceptance gates

- Original title artwork loads without error; actual Play control is clear and accessible.
- All three existing puzzles can be solved, completion/restart work, and no regressions in existing games.
- Touch and desktop controls are tested, not merely assumed.
- Game remains visually driven and fun without reading paragraphs.
- Static deployment works at `/games/soften-up/` when approved.
- Document any new assets, licenses, limitations, and test evidence. Keep the PR draft until review.
