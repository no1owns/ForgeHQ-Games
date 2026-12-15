// Entry point: wires DOM controls to the engine/input modules and starts
// the game loop. Loaded as a module from index.html.
import { $ } from './dom.js';
import { state } from './state.js';
import { reset, hud, loop, level, levelIndex, selectLevel, passport } from './engine.js';
import { bindPointerInput, bindKeyboardInput } from './input.js';
import { beep, setSound, setScene } from './audio.js';

let hintStep = 0;
let hintPuzzle = -1;
function start() {
  hintStep = 0;
  hintPuzzle = -1;
  reset();
  state.started = true;
  setScene(levelIndex);
  $('title').hidden = true;
}

$('level-select').onchange=()=>{selectLevel(Number($('level-select').value));start();};
$('next').onclick=()=>{selectLevel(levelIndex+1);start();};
$('passport').onclick=()=>{passport();$('passport-dialog').showModal();};
$('passport-close').onclick=()=>$('passport-dialog').close();
$('choice-close').onclick=()=>$('choice').hidden=true;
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
  state.cam.x=Math.max(500/state.zoom,Math.min(1000-500/state.zoom,state.cam.x));
  state.cam.y=Math.max(340/state.zoom,Math.min(680-340/state.zoom,state.cam.y));
};

$('help').onclick = () => {
  if(levelIndex!==0){hud(level.hintText(state));return;}
  const puzzle = state.done.findIndex(v => !v);
  if (puzzle !== hintPuzzle) { hintStep = 0; hintPuzzle = puzzle; }
  const clues = [
    ['Inclusion: Who seems left out?', 'Look for the isolated person on the left.', 'Invite that person, then walk toward the bench.'],
    ['Collaboration: Some tasks need more than one person.', 'Look for two people raising their hands near the crate.', 'Invite both helpers, then walk to the crate.'],
    ['Problem solving: Notice where people are waiting.', 'There is an unused stall beside the busy one.', 'Click or tap the closed tea stall to open it.']
  ];
  if (puzzle < 0) { hud(level.hintText(state)); return; }
  hud('Hint ' + (Math.min(hintStep,2)+1) + '/3 · ' + clues[puzzle][Math.min(hintStep++,2)]);
};

$('sound').onclick = () => {
  state.sound = !state.sound;
  $('sound').textContent = state.sound ? 'Sound on' : 'Sound off';
  $('sound').setAttribute('aria-pressed', state.sound);
  setSound(state.sound);
  beep(state.sound);
};

bindPointerInput();
bindKeyboardInput();
reset();
requestAnimationFrame(loop);
