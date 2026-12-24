# ISEE Detective Training Room (Milestone 1)
A self-contained, original question bank and browser-based learning workspace. No backend, account, analytics, or child identifiers. All progress is stored in localStorage under `ccc.training.v1`. The page is `games/curious-case-club/training/`.

## Modules
- 12-question untimed diagnostic, with explanations after submission.
- Nine-question fraction lab, including interactive click-to-shade grids.
- Eight-question pattern lab, including tables and interrupted sequences.
- Six-question sprint, with a 6m24s section clock, flags, question navigation, and review.
- Parent-facing local progress report showing accuracy by skill and question timing.

## Manual QA checklist
1. Launch training/index.html via a local HTTP server (not file://). Verify navigation, mobile, and no console errors.
2. Start checkup, answer some, pin a question, skip, jump backward, and submit. Confirm deferred feedback and progress.
3. Shade a fraction grid; toggle a cell on and off, check an incorrect count, revisit, and solve another.
4. Complete a pattern clue and verify explanations; test hint interactions.
5. Start timed sprint; pin, skip, return, finish, and check elapsed time. Refresh midway and verify state persists.
6. Review dashboard; verify answered-only accuracy, correct/total summary, median time, and clear-progress confirmation.
7. Revisit Where's Miso? and verify unchanged functionality.

## Constraints
Official ISEE questions are not copied; prompts are original skill-aligned practice. This is not an official exam simulator or score predictor. The read-question control uses browser speech synthesis and depends on installed voices. The child and parent views use the same on-device storage, with no login or access controls in v1. The clock continues after a browser refresh or tab switch during a sprint. Do not deploy to main without release approval.
