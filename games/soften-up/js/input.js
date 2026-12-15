// Pointer (mouse + touch, via the Pointer Events API) and keyboard input.
// Owns the generic "find the nearest person, toggle invited" mechanism and
// the pan-drag/world-coordinate math; defers to the active level for
// whether a given person/tap should actually do anything right now.
import {point,scale,bound,zoomAt,frameConversation} from './camera.js';
import { canvas } from './canvas.js';
import { W, H } from './constants.js';
import { state } from './state.js';
import { hud, solve, level } from './engine.js';
import { beep, effect } from './audio.js';

function worldPoint(e){return point(e.clientX,e.clientY);}

function nearestPerson(p) {
  return state.people
    .filter((n) => Math.hypot(n.x - p.x, n.y - 12 - p.y) < Math.max(30,22/scale()))
    .sort((a, b) => Math.hypot(a.x - p.x, a.y - 12 - p.y) - Math.hypot(b.x - p.x, b.y - 12 - p.y))[0];
}

const pointers=new Map();
let moved=false,lastTap=0,lastPos=null;
function blocked(){return !state.started||!document.getElementById('choice').hidden||document.getElementById('menu').open||document.getElementById('passport-dialog').open||!document.getElementById('end').hidden;}
function handlePointerDown(e){
 if(blocked()||e.button>0)return;
 canvas.setPointerCapture(e.pointerId);
 if(!pointers.size)moved=false;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY});
 if(pointers.size>1)moved=true;
}
function handlePointerMove(e){
 const old=pointers.get(e.pointerId);
 if(!old){if(e.pointerType==='mouse'&&state.started)canvas.style.cursor=nearestPerson(worldPoint(e))?'pointer':'grab';return;}
 const before=[...pointers.values()];
 const next={...old,x:e.clientX,y:e.clientY};
 pointers.set(e.pointerId,next);
 if(pointers.size===2){
  const after=[...pointers.values()],dist=a=>Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);
  const center=a=>({x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2});
  const a=center(before),b=center(after);
  state.cam.x-=(b.x-a.x)/scale();state.cam.y-=(b.y-a.y)/scale();
  if(dist(before)>5)zoomAt(state.zoom*dist(after)/dist(before),b.x,b.y);
  moved=true;return;
 }
 if(pointers.size!==1)return;
 if(Math.hypot(next.x-next.startX,next.y-next.startY)>6)moved=true;
 if(moved){state.cam.x-=(next.x-old.x)/scale();state.cam.y-=(next.y-old.y)/scale();bound();canvas.style.cursor='grabbing';}
}
function handlePointerUp(e){
 if(!pointers.has(e.pointerId))return;
 pointers.delete(e.pointerId);canvas.style.cursor='grab';
 if(moved||pointers.size||blocked())return;
 const p=worldPoint(e);
 const now=performance.now();
 if(now-lastTap<320&&lastPos&&Math.hypot(e.clientX-lastPos.x,e.clientY-lastPos.y)<25&&!nearestPerson(p)){
   zoomAt(state.zoom*1.35,e.clientX,e.clientY);lastTap=0;return;
 }
 lastTap=now;lastPos={x:e.clientX,y:e.clientY};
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

  if(p.x<0||p.x>W||p.y<0||p.y>H)return;
  if (level.tryInteractAt(p, state, solve)) return;

  state.player.tx = Math.max(20, Math.min(980, p.x));
  state.player.ty = Math.max(40, Math.min(650, p.y));
}

function openConversation(p){
 frameConversation(p.x,p.y);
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
 $('choice-options').firstElementChild.focus({preventScroll:true});
}
export function bindPointerInput() {
  canvas.addEventListener('wheel',e=>{if(blocked())return;e.preventDefault();zoomAt(state.zoom*Math.exp(-e.deltaY*.0015),e.clientX,e.clientY);},{passive:false});
  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerup', handlePointerUp);
  canvas.addEventListener('pointercancel', e=>{pointers.delete(e.pointerId);moved=true;});
  canvas.addEventListener('lostpointercapture',e=>pointers.delete(e.pointerId));
}

const MOVE_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'];

export function bindKeyboardInput() {
  window.addEventListener('keydown', (e) => {
    if (!blocked() && !['INPUT','SELECT','BUTTON','TEXTAREA'].includes(document.activeElement?.tagName) && MOVE_KEYS.includes(e.key)) {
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
