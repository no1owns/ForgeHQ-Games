# Soften Up

People are the puzzle.

## V1: The Gathering

A hand-drawn social puzzle game. The approved V1 gameplay is in `index.html`, and the approved title artwork is in `assets/title-screen.png`. No npm, backend, or paid services are required. The HTML was compared against the original standalone prototype and matches exactly after replacing its embedded PNG data URI with the relative asset path. The asset's presence is verified; fresh browser QA is pending.

## Run locally

From the repository root: `python3 -m http.server 8000`, then open `http://localhost:8000/games/soften-up/`.

## Development

Work on `develop/soften-up` and review draft PR #1. Keep main, existing games, redirects, DNS, and hosting configuration unchanged until Ayo approves publishing. Intended public route: `/games/soften-up/`.

Art direction: organic black ink on warm paper, restrained clay and sage, expressive simple human figures, rich layered environments with depth. KIDS is a character/motion reference; Hidden Folks is a spatial/illustration reference. Create original assets. Gameplay prioritizes exploration, direct manipulation, group behavior and consequences over text or quizzes.

See `CLAUDE-HANDOFF.md` for the next build and acceptance criteria.
