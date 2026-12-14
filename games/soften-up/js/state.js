// A single shared, mutable state object. Every module that needs game state
// imports this object and reads/writes its properties directly — the same
// "flat shared mutable state" shape as the original single-file prototype,
// just made explicit instead of relying on co-located script-tag globals.
export const state = {
  people: null,
  player: null,
  done: null,
  invited: null,
  started: false,
  mode: 'move',
  zoom: 1,
  cam: { x: 500, y: 340 },
  drag: null,
  last: 0,
  clock: 0,
  fx: [],
  sound: false,
  keys: {},
  // Optional, non-required moments — distinct from `done` (the three
  // required puzzles the HUD counts and the ending copy refers to as
  // "three little changes"). Bonus content the player can find or skip.
  extras: { mediation: false },
};
