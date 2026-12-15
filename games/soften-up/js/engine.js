// Ties the modules together: owns reset/solve/update/the frame loop. Main.js
// wires DOM events to the functions exported here; nothing in here touches
// the DOM except the HUD text/marks and the end screen, which are the
// game's actual status display, not input.
import {bound} from './camera.js';
import { state } from './state.js';
import { $ } from './dom.js';
import { effect } from './audio.js';
import { draw } from './render.js';
import { go, updatePeople } from './characters.js';
import * as gathering from './levels/gathering.js';
import {cafe,garden} from './levels/scenarios.js';
export const levels=[{...gathering,SKILLS:['Empathy & inclusion','Collaboration','Problem solving']},cafe,garden];
export let level=levels[0];
export let levelIndex=0;
let completed={};
try {completed=JSON.parse(localStorage.getItem('soften-up-passport-v3')||'{}')||{};} catch {}
export function passport(){
 const list=$('passport-list'); list.replaceChildren();
 for(const l of levels) for(const skill of l.SKILLS){
  const item=document.createElement('li');item.textContent=(completed[skill]?'✓ ':'○ ')+skill;
  if(![...list.children].some(x=>x.textContent===item.textContent))list.append(item);
 }
}
export function selectLevel(index){levelIndex=index;level=levels[index];reset();}
let run=0;

export function hud(text) {
  if (text) $('hint').textContent = text;
  [...$('marks').children].forEach((el, i) => {
    el.className = state.done[i] ? 'done' : '';
    el.textContent = state.done[i] ? '✓' : String(i + 1);
  });
}

export function reset() {
  run++;
  $('choice').hidden=true;
  $('level-name').textContent=level.NAME;
  document.querySelectorAll('[data-level]').forEach(card=>card.setAttribute('aria-current',Number(card.dataset.level)===levelIndex?'true':'false'));
  $('next').hidden=levelIndex===levels.length-1;
  $('end-copy').textContent='You practiced '+level.SKILLS.join(', ')+'. Try these skills in your next real conversation.';
  [...$('marks').children].forEach((el,i)=>el.title=level.SKILLS[i]);
  state.people = level.createRoster();
  state.player = { x: 460, y: 340, tx: 460, ty: 340, walk: 0, role: 'player' };
  state.done = [false, false, false];
  state.invited = [];
  state.keys = {};
  state.fx = [];
  state.zoom = 1;
  state.cam = { x: 500, y: 340 };
  bound();
  state.extras = { mediation: false };
  $('end').hidden = true;
  hud(level.INTRO_HINT);
}

export function solve(i, x, y, text) {
  if (state.done[i]) return;
  state.done[i] = true;
  completed[level.SKILLS[i]]=true;
  try {localStorage.setItem('soften-up-passport-v3',JSON.stringify(completed));}catch {}
  passport();
  state.fx.push({ x, y, life: 1 });
  effect(state.done.every(Boolean)?'complete':'solve',state.sound);
  hud(text);
  if (state.done.every(Boolean)) {
    const current=run;
    setTimeout(() => {
      if (current===run && state.done.every(Boolean)) { $('choice').hidden=true; $('end').hidden = false; }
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
  if (!state.started || $('menu').open || $('passport-dialog').open || !$('choice').hidden || !$('end').hidden) return;
  state.clock += dt;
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
