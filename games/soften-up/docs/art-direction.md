# Ink study: visual direction (v6.9)

Reference: Ayo Akintilo's original two-duck and cattail drawing, shared on December 30, 2026.
The game artwork is a vector/canvas interpretation of this drawing, not a texture or a randomized roughness filter.

## Drawing vocabulary
- Primary contours: dark ink with generous curved silhouettes and slight, stable irregularity.
- Secondary marks: much finer incomplete parallel lines, selective hatching and open strokes.
- Details: small outlined eyes, continuous rounded forms, understated expressions, long curved grasses.
- Paper remains visible; sage and clay remain useful accents and are not the dominant illustration.
- Architecture keeps its readable projection, but uses broken grain, pen echoes and lightly bowed edges.
- Keep UI labels, interaction indicators and selection rings readable. Decorative line changes must not move hit-target anchors.
- Render the avatar selector with the same figure renderer used by the game.
- Do not introduce frame-to-frame roughness or jitter. Drawing details must remain attached to moving objects.

The duck and reed motifs in render.js establish the reference vocabulary. Shared primitives, trees, figures, outdoor structures and selected inventory illustrations use it across all nine chapters. Existing social thumbnails, chapter badges and passport art are not fully redrawn in this pass.
