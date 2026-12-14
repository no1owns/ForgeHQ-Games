// Read once at load — a game session doesn't need to react to the OS
// setting changing mid-play, just honor it from the start. Used to scale
// down PURELY decorative motion (idle sway, idle gestures, the duck's
// bob/ripple) — not the walk cycle or camera pan/zoom, which communicate
// actual state changes, not just ambience.
export const reducedMotion = typeof window.matchMedia === 'function'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const idleMotionScale = reducedMotion ? 0 : 1;
