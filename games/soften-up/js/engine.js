// Ties the modules together: owns reset/solve/update/the frame loop. Main.js
// wires DOM events to the functions exported here; nothing in here touches
// the DOM except the HUD text/marks and the end screen, which are the
// game's actual status display, not input.
import { state } from './state.js';
import { $ } from './dom.js';
import { beep } from './audio.js';
import { draw } from './render.js';
import { go, updatePeople } from './characters.js';
import * as level from './levels/gathering.js';

export { level };

export function hud(text) {
  if (text) $('hint').textContent = text;
  [...$('marks').children].forEach((el, i) => {
    el.className = state.done[i] ? 'done' : '';
    el.textContent = state.done[i] ? '✓' : String(i + 1);
  });
}

export function reset() {
  state.people = level.createRoster();
  state.player = { x: 460, y: 340, tx: 460, ty: 340, walk: 0, role: 'player' };
  state.done = [false, false, false];
  state.invited = [];
  state.fx = [];
  state.zoom = 1;
  state.cam = { x: 500, y: 340 };
  state.extras = { mediation: false };
  $('end').hidden = true;
  hud(level.INTRO_HINT);
}

export function solve(i, x, y, text) {
  if (state.done[i]) return;
  state.done[i] = true;
  state.fx.push({ x, y, life: 1 });
  beep(state.sound);
  hud(text);
  if (state.done.every(Boolean)) {
    setTimeout(() => {
      if (state.done.every(Boolean)) $('end').hidden = false;
    }, 1100);
  }
}

function movePlayerByKeys() {
  const k = state.keys;
  const dx = (k.ArrowRight || k.d ? 1 : 0) - (k.ArrowLeft || k.a ? 1 : 0);
  const dy = (k.ArrowDown || k.s ? 1 : 0) - (k.ArrowUp || k.w ? 1 : 0);
  if (dx || dy) {
    state.player.tx = Math.max(20, Math.min(980, state.player.x + dx * 35));
    state.player.ty = Math.max(40, Math.min(650, state.player.y + dy * 35));
  }
}

export function update(dt) {
  state.clock += dt;
  if (!state.started) return;
  movePlayerByKeys();
  go(state.player, state.player.tx, state.player.ty, dt, 190);
  updatePeople(state, dt, level);
  state.fx = state.fx.filter((f) => (f.life -= dt * 0.75) > 0);
  level.checkPuzzles(state, solve);
  level.checkExtras(state, hud);
}

export function loop(t) {
  const dt = Math.min(0.05, (t - (state.last || t)) / 1000);
  state.last = t;
  update(dt);
  draw(state, level);
  requestAnimationFrame(loop);
}
