// Pointer (mouse + touch, via the Pointer Events API) and keyboard input.
// Owns the generic "find the nearest person, toggle invited" mechanism and
// the pan-drag/world-coordinate math; defers to the active level for
// whether a given person/tap should actually do anything right now.
import { canvas } from './canvas.js';
import { W, H } from './constants.js';
import { state } from './state.js';
import { hud, solve, level } from './engine.js';
import { beep, effect } from './audio.js';

function worldPoint(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) * W / r.width - W / 2) / state.zoom + state.cam.x,
    y: ((e.clientY - r.top) * H / r.height - H / 2) / state.zoom + state.cam.y,
  };
}

function nearestPerson(p) {
  return state.people
    .filter((n) => Math.hypot(n.x - p.x, n.y - 12 - p.y) < 30)
    .sort((a, b) => Math.hypot(a.x - p.x, a.y - 12 - p.y) - Math.hypot(b.x - p.x, b.y - 12 - p.y))[0];
}

function handlePointerDown(e) {
  if (!state.started || !document.getElementById('choice').hidden) return;
  canvas.setPointerCapture(e.pointerId);
  const p = worldPoint(e);
  state.drag = { x: e.clientX, y: e.clientY, cx: state.cam.x, cy: state.cam.y, p };
}

function handlePointerMove(e) {
  if (!state.drag) {
    if (e.pointerType === 'mouse' && state.started) canvas.style.cursor = nearestPerson(worldPoint(e)) || level.SPOTS.some(s => Math.hypot(s.x-worldPoint(e).x,s.y-worldPoint(e).y)<s.r) ? 'pointer' : 'grab';
    return;
  }
  if (Math.hypot(e.clientX-state.drag.x,e.clientY-state.drag.y)>7) state.drag.moved = true;
  if (!state.drag.moved) return;
  canvas.style.cursor = 'grabbing';
  const r = canvas.getBoundingClientRect();
  state.cam.x = Math.max(W/(2*state.zoom), Math.min(W-W/(2*state.zoom), state.drag.cx - (e.clientX - state.drag.x) * W / r.width / state.zoom));
  state.cam.y = Math.max(H/(2*state.zoom), Math.min(H-H/(2*state.zoom), state.drag.cy - (e.clientY - state.drag.y) * H / r.height / state.zoom));
}

function handlePointerUp(e) {
  if (!state.drag) return;
  const p = worldPoint(e);
  const moved = state.drag.moved;
  state.drag = null;
  canvas.style.cursor = 'grab';
  if (moved) return;

  const target = nearestPerson(p);
  if (target) {
    const conversation=level.interaction?.(target,state);
    if(conversation){openConversation(conversation);return;}
    const action = level.inviteAction(target, state);
    if (action.type === 'uninvite') {
      state.invited = state.invited.filter((i) => i !== target.id);
    } else if (action.type === 'invite') {
      state.invited.push(target.id);
      beep(state.sound);
    }
    hud(action.text);
    return;
  }

  if (level.tryInteractAt(p, state, solve)) return;

  state.player.tx = Math.max(20, Math.min(980, p.x));
  state.player.ty = Math.max(40, Math.min(650, p.y));
}

function openConversation(p){
 effect('open',state.sound);
 const $=id=>document.getElementById(id);
 $('choice-name').textContent=p.name;
 $('choice-cue').textContent=p.cue;
 $('choice-feedback').textContent='';
 $('choice-options').replaceChildren();
 p.choices.forEach((choice,i)=>{
  const b=document.createElement('button');b.textContent=choice;
  b.onclick=()=>{
   if(i!==p.correct){effect('retry',state.sound);$('choice-feedback').textContent='Consider what the other person needs. Try another response.';b.disabled=true;return;}
   $('choice-feedback').textContent=p.feedback;
   [...$('choice-options').children].forEach(el=>el.disabled=true);
   solve(p.id,p.x,p.y,p.feedback);
  };
  $('choice-options').append(b);
 });
 $('choice').hidden=false;
 $('choice-options').firstElementChild.focus();
}
export function bindPointerInput() {
  canvas.addEventListener('wheel', (e) => {
    if (!state.started) return;
    e.preventDefault();
    const p = worldPoint(e);
    state.zoom = Math.max(1, Math.min(2.2, state.zoom * Math.exp(-e.deltaY * 0.0015)));
    const q = worldPoint(e);
    state.cam.x = Math.max(W/(2*state.zoom), Math.min(W-W/(2*state.zoom),state.cam.x+p.x-q.x));
    state.cam.y = Math.max(H/(2*state.zoom), Math.min(H-H/(2*state.zoom),state.cam.y+p.y-q.y));
  }, {passive:false});
  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerup', handlePointerUp);
  canvas.addEventListener('pointercancel', () => (state.drag = null));
}

const MOVE_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'];

export function bindKeyboardInput() {
  window.addEventListener('keydown', (e) => {
    if (state.started && MOVE_KEYS.includes(e.key)) {
      e.preventDefault();
      state.keys[e.key] = true;
    }
  });
  window.addEventListener('keyup', (e) => {
    state.keys[e.key] = false;
  });
  window.addEventListener('blur', () => {
    state.keys = {};
  });
}
