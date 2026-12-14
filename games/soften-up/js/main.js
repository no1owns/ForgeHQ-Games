// Entry point: wires DOM controls to the engine/input modules and starts
// the game loop. Loaded as a module from index.html.
import { $ } from './dom.js';
import { state } from './state.js';
import { reset, hud, loop, level } from './engine.js';
import { bindPointerInput, bindKeyboardInput } from './input.js';
import { beep } from './audio.js';

function start() {
  reset();
  state.started = true;
  $('title').hidden = true;
}

$('play').onclick = start;
$('again').onclick = start;
$('reset').onclick = start;

$('move').onclick = () => {
  state.mode = 'move';
  $('move').classList.add('active');
  $('pan').classList.remove('active');
};
$('pan').onclick = () => {
  state.mode = 'pan';
  $('pan').classList.add('active');
  $('move').classList.remove('active');
};

$('zin').onclick = () => {
  state.zoom = Math.min(2.2, state.zoom + 0.25);
};
$('zout').onclick = () => {
  state.zoom = Math.max(1, state.zoom - 0.25);
  if (state.zoom === 1) state.cam = { x: 500, y: 340 };
};

$('help').onclick = () => hud(level.hintText(state));

$('sound').onclick = () => {
  state.sound = !state.sound;
  $('sound').textContent = state.sound ? 'Sound on' : 'Sound off';
  $('sound').setAttribute('aria-pressed', state.sound);
  beep(state.sound);
};

bindPointerInput();
bindKeyboardInput();
reset();
requestAnimationFrame(loop);
