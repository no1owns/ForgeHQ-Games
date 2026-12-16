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

## V5.1 — 2026-12-14
- Replaced baked-in title controls with original portrait SVG and one functional button; recreated title typographically (not the original hand-lettered wordmark).
- Added three illustrated chapter cards, active scene state, lighter HUD and overview icon.
- Café: Jo's quiz replaced by five-drink sorting task with tap/select/place and desktop drag-and-drop, recoverable mistakes, persistent progress within the scene, and visible pickup counter update.
- Added character hair, clothing, facial details and completion expressions; still procedural, not final sprite library.
- Five changed JavaScript modules passed syntax checks; DOM IDs, three chapter cards and one Play control verified. Mocked order puzzle test passed wrong-placement recovery and completion. Actual browser visuals, touch, drag, audio and performance remain unverified.
- Next: improve scene art and title lettering, move more tasks into world-space, cooperative garden puzzle, browser/device QA.

## V5.2 — 2026-12-14
- First-time guided introduction: camera framing, pan, invite, destination tap; skippable and replayable via pause menu.
- Contextual question marks and destination rings in the park. Marked destinations take precedence over nearby people on tap.
- 13 collectible illustrated stamps covering skill practice, actual chapter completions and optional noticeboard discovery; local storage, existing skill migration and gentle unlock notification. Old skill records do not prove chapter completion, so chapter stamps require completion events.
- Passport gallery includes locked criteria and earned status; accessible from end-of-scene screen.
- Five JS modules pass syntax checks; DOM references, unique stamp definitions, mocked persistence and migration pass. Actual device onboarding, touch interaction and full gameplay remain unverified.
- Next: observe unassisted first-time players, refine cue visibility and add world-space cooperative tasks.

## V5.3 — all-ages and handmade Passport
- Audience: design for ages 8–80+, plain language, readable controls, forgiving actions, calm noncompetitive feedback. Preserve depth through optional discoveries.
- Replaced all 13 generic stamp symbols with individually composed original SVG ink vignettes, irregular borders and paper hatching. No new dependencies. Stamp IDs and saved progress unchanged.
- Larger default text/touch controls, optional persistent Larger text setting, two-column notebook gallery on phones. Simplified guide, hints and café task feedback.
- Four changed JS modules passed syntax checks; required DOM IDs, 13 unique SVG outputs and storage round-trip verified. Browser visuals, accessibility and age-diverse player testing remain outstanding. Artwork is hand-authored vector art, not scanned physical drawings.

## V5.4–V5.5 — neighborhood stories and staging
- Recurring named characters Pip, Mabel, Sam and Jo, consistent appearances, new chapter introductions, character-led dialogue, scene-specific completion stories and Passport memories.
- Purposeful spawn points, role-based ambient anchors, direction-aware following, distinct arrival positions and basic local separation. These are not a full collision/pathfinding system; static furniture occlusion and direct routes still need visual review.
- Café now shows mixed orders and a wet table before dialogue. Completion screen has a clear next-chapter action. Mobile interaction panel tightened while retaining larger text preference.
- New game-specific illustrated SVG favicon, raster 1200×630 social preview and 180×180 Apple icon, plus OG metadata. PNGs rendered from checked-in SVGs via branch-only GitHub Actions workflow (rsvg-convert).
- Six changed JS modules passed syntax checks; DOM IDs resolved, no initial NPC pairs closer than 25 world units in three rosters, all park tasks passed simulated follower/arrival tests from four start positions. Artwork PNG headers verified. Existing stamp IDs and storage unchanged. Live browser, social preview cache, actual device input and art direction review outstanding.

## V6 — nine chapters
- Six new chapters with 44 multi-step quests and 105 world interactions in total; nine chapters including the original three. Added ten stamps, dynamic progress counter, chapter navigation, beach surf audio and refined duck anatomy.
- Eight JS modules passed syntax checks. All six new chapter quest dependency graphs and target interactions passed simulated completion tests. Existing skill/stamp storage retained.
- Limitations: original three chapters remain their previous length; new quest actions are primarily guided world taps, not fully simulated physical puzzles. Browser/device gameplay, art refinement beyond duck, obstacle navigation and live deployment not independently verified.

## V6.1 — extended original chapters
- Gathering and Café now have five discoveries each; Garden has six. Seven added quests require 20 world interactions, with prerequisite chains and new conversation partners. Original activities remain intact.
- Refined Pickle’s illustration and prevented accidental double-tap zoom during quests.
- Six modules passed syntax checks; all seven additional quests passed simulated completion after the original tasks were marked complete. Browser/device playtesting and full obstacle-aware navigation remain outstanding.

## V6.2 — tangible activities and character refinement
- 22 authored matching/sorting/sequencing boards with 78 items, plus the revised five-drink café activity. Objects remain visible in trays; pointer drag and tap/select alternatives, progress meters, reduced-motion support. Beach snack stand serves three customer orders.
- Conversation questions replace the generic acceptance button for extended quests. Optional destination highlighting, camera follow during movement, closer conversation framing, chapter/task progress and local chapter saves.
- Beach scene reacts with litter removal, lunch at the station, queue repositioning and sandcastle bridge; other scenes have incremental visual feedback. Human proportions and dog silhouette revised.
- Syntax and DOM ID checks passed, 22 board definitions validated, all six newer chapter chains passed simulated world interactions. Actual browser dragging, camera feel, saved-state behavior, visual anatomy and mobile layouts require device review. Boards remain close-up panels, not freeform world physics; multiple solution paths and complete obstacle navigation are not implemented.

## V6.3 — enter and deliver
- 17 enterable location definitions across nine chapters, separate illustrated shelf/tray views, four-item inventory, arrival-triggered entry and handoff, visible carried tray and delivered objects. 19 collection/handoff rules linked to existing quests. Free exploration supported outside active conflicting quest steps.
- Syntax, room/item mapping and beach inventory handoff simulation passed. Interiors are shared close-up shelf layouts, not independently walkable room maps. Real-device entry hit areas, task transitions and art quality not verified.

## V6.4 — visual consistency
- Simplified cast artwork, lighter open cheek contours, nine named character designs with varied ages, gender identities, hairstyles, clothing and proportions. No default facial hair.
- Title cover uses actual gameplay drawing primitives and cast with portrait/landscape composition. Pond and trees occupy separate areas. Gathering pond and duck paths repositioned consistently, depth-sorted trees relocated onto dry ground.
- Mock canvas calls passed for four viewport sizes and nine named characters; park tree ground-point check passed. Actual browser screenshots and device visual review not performed. Gender identity metadata is not an inference from appearance and is not currently displayed in dialogue.
