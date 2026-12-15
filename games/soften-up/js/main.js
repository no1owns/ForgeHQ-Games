// Entry point: wires DOM controls to the engine/input modules and starts
// the game loop. Loaded as a module from index.html.
import {bindViewport,zoomBy,overview,focus} from './camera.js';
import { $ } from './dom.js';
import { state } from './state.js';
import { reset, hud, loop, level, levelIndex, selectLevel, passport, startGuide, stopGuide } from './engine.js';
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
  startGuide();
}

document.querySelectorAll('[data-level]').forEach(card=>card.onclick=()=>{$('menu').close();selectLevel(Number(card.dataset.level));start();});
$('next').onclick=()=>{selectLevel(levelIndex+1);start();};
$('passport').onclick=()=>{$('menu').close();passport();$('passport-dialog').showModal();};
$('guide-skip').onclick=()=>stopGuide();
$('tutorial').onclick=()=>{$('menu').close();selectLevel(0);start();startGuide(true);};
$('end-passport').onclick=()=>{passport();$('passport-dialog').showModal();};
$('passport-close').onclick=()=>$('passport-dialog').close();
$('choice-close').onclick=()=>$('choice').hidden=true;
$('play').onclick = start;
$('again').onclick = start;
$('reset').onclick = ()=>{$('menu').close();start();};
$('menu-open').onclick=()=>{document.querySelectorAll('[data-level]').forEach(card=>card.setAttribute('aria-current',Number(card.dataset.level)===levelIndex?'true':'false'));$('menu').showModal();};
$('menu-close').onclick=()=>$('menu').close();
$('overview').onclick=overview;

$('zin').onclick=()=>zoomBy(1.25);
$('zout').onclick=()=>zoomBy(.8);

$('help').onclick = () => {
  if(levelIndex!==0){const i=state.done.findIndex(v=>!v);if(i>=0){const p=state.people.find(p=>p.id===i);if(p)focus(p.x,p.y);}hud(level.hintText(state));return;}
  const puzzle = state.done.findIndex(v => !v);
  if (puzzle !== hintPuzzle) { hintStep = 0; hintPuzzle = puzzle; }
  const clues = [
    ['Inclusion: Who seems left out?', 'Look for the isolated person on the left.', 'Invite that person, then walk toward the bench.'],
    ['Collaboration: Some tasks need more than one person.', 'Look for two people raising their hands near the crate.', 'Invite both helpers, then walk to the crate.'],
    ['Problem solving: Notice where people are waiting.', 'There is an unused stall beside the busy one.', 'Click or tap the closed tea stall to open it.']
  ];
  if (puzzle < 0) { hud(level.hintText(state)); return; }
  if(hintStep>=1){const p=puzzle===0?state.people[0]:puzzle===1?state.people.find(p=>[2,3].includes(p.id)&&!state.invited.includes(p.id))||{x:520,y:440}:{x:905,y:275};focus(p.x,p.y);}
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
bindViewport();
requestAnimationFrame(loop);
