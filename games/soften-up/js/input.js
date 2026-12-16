// Pointer (mouse + touch, via the Pointer Events API) and keyboard input.
// Owns the generic "find the nearest person, toggle invited" mechanism and
// the pan-drag/world-coordinate math; defers to the active level for
// whether a given person/tap should actually do anything right now.
import {point,scale,bound,zoomAt,frameConversation,focus} from './camera.js';
import { canvas } from './canvas.js';
import { W, H } from './constants.js';
import { state } from './state.js';
import { hud, solve, level, guideUpdate } from './engine.js';
import {boardFor,openBoard} from './activity-boards.js';
import { beep, effect } from './audio.js';

function worldPoint(e){return point(e.clientX,e.clientY);}

function nearestPerson(p) {
  return state.people
    .filter((n) => Math.hypot(n.x - p.x, n.y - 12 - p.y) < Math.min(62,Math.max(30,24/scale())))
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
 if(moved){if(state.guide===1){state.guidePan=true;guideUpdate();}state.cam.x-=(next.x-old.x)/scale();state.cam.y-=(next.y-old.y)/scale();bound();canvas.style.cursor='grabbing';}
}
function handlePointerUp(e){
 if(!pointers.has(e.pointerId))return;
 pointers.delete(e.pointerId);canvas.style.cursor='grab';
 if(moved||pointers.size||blocked())return;
 const p=worldPoint(e);
 const now=performance.now();
 if(!state.extras.quest&&!state.extras.earlyQuest&&now-lastTap<320&&lastPos&&Math.hypot(e.clientX-lastPos.x,e.clientY-lastPos.y)<25&&!nearestPerson(p)){
   zoomAt(state.zoom*1.35,e.clientX,e.clientY);lastTap=0;return;
 }
 lastTap=now;lastPos={x:e.clientX,y:e.clientY};
  // Destination taps must take precedence over nearby characters during guidance.
  const destination=state.invited.includes(0)&&!state.done[0]?[235,310]:state.invited.includes(2)&&state.invited.includes(3)&&!state.done[1]?[520,440]:null;
  if(level.NAME==='The Gathering'&&destination&&Math.hypot(p.x-destination[0],p.y-destination[1]-15)<55){
    state.extras.arrival=destination;state.player.tx=destination[0]+30;state.player.ty=destination[1]+28;return;
  }
  if(level.questInteract?.(p,state,solve,hud)){effect('open',state.sound);return;}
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
    if(state.guide&&target.id===0){if(action.type==='invite')focus(235,310);guideUpdate();}
    return;
  }

  if(p.x<0||p.x>W||p.y<0||p.y>H)return;
  if (level.tryInteractAt(p, state, solve)) return;

  state.extras.arrival=null;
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
 if(p.task==='quest'){
  const board=boardFor(level,p);
  const add=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;$('choice-options').append(b);return b;};
  const startTask=()=>{if(level.begin(p,state,hud)){$('choice').hidden=true;}};
  add('What needs to happen first?',()=>{$('choice-feedback').textContent=p.steps[0][1]+'. Then we can work out the rest.';});
  add('Who or what else is involved?',()=>{$('choice-feedback').textContent='Let’s check '+[...new Set(p.steps.map(s=>s[0]))].join(', ')+'.';});
  add(board?board.title:p.steps[0][1],()=>{if(board){$('choice-cue').textContent=board.title;$('choice-feedback').textContent='';openBoard(board,$('choice-options'),$('choice-feedback'),()=>{effect('solve',state.sound);startTask();});}else startTask();});
  $('choice').hidden=false;$('choice-options').firstElementChild.focus({preventScroll:true});return;
 }
 if(p.task==='orders'){
  openOrders(p,$);
  $('choice').hidden=false;
  $('choice-options').querySelector('button')?.focus({preventScroll:true});
  return;
 }
 p.choices.forEach((choice,i)=>{
  const b=document.createElement('button');b.textContent=choice;
  b.onclick=()=>{
   if(i!==p.correct){effect('retry',state.sound);$('choice-feedback').textContent='Think about how the other person feels. Try another choice.';b.disabled=true;return;}
   $('choice-feedback').textContent=p.feedback;
   [...$('choice-options').children].forEach(el=>el.disabled=true);
   solve(p.id,p.x,p.y,p.feedback);
  };
  $('choice-options').append(b);
 });
 $('choice').hidden=false;
 $('choice-options').firstElementChild.focus({preventScroll:true});
}
// Tap-to-select and tap-to-place is the accessible alternative to dragging.
function openOrders(p,$){
 const wrap=$('choice-options');
 const orders=state.extras.orders??=[{name:'Tea',ready:true,placed:false},{name:'Latte',ready:false,placed:false},{name:'Coffee',ready:true,placed:false},{name:'Cocoa',ready:true,placed:false},{name:'Espresso',ready:false,placed:false}];
 let selected=-1;
 const board=document.createElement('div');board.className='order-board';
 const instruction=document.createElement('p');instruction.className='order-instruction';instruction.textContent='Tap a drink. Then tap where it belongs.';
 const source=document.createElement('div');source.className='order-source';
 const zones=document.createElement('div');zones.className='order-zones';
 wrap.append(instruction,board);board.append(source,zones);
 function refresh(){
  source.replaceChildren();zones.replaceChildren();
  orders.forEach((o,i)=>{
   if(o.placed)return;
   const b=document.createElement('button');b.className='order-token';b.draggable=true;b.setAttribute('aria-pressed',String(selected===i));
   b.innerHTML='<svg viewBox="0 0 30 26" aria-hidden="true"><path d="M5 6h17l-2 16H8zM22 9q11-1 5 8l-6 1" fill="#eee5d1" stroke="#302f29" stroke-width="1.5"/><ellipse cx="13.5" cy="6" rx="8.5" ry="3" fill="#c5ac88" stroke="#302f29"/></svg>';
   const t=document.createElement('span');t.textContent=o.name;b.append(t);
   const status=document.createElement('small');status.textContent=o.ready?'Ready':'Still making';b.append(status);
   b.onclick=()=>{selected=i;refresh();source.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});};
   b.ondragstart=e=>{selected=i;e.dataTransfer.setData('text/plain',String(i));};
   source.append(b);
  });
  for(const ready of [true,false]){
   const b=document.createElement('button');b.className='order-zone';
   b.textContent=(ready?'Ready for pickup':'Still being made')+' ('+orders.filter(o=>o.placed&&o.ready===ready).length+')';
   b.onclick=()=>place(ready);
   b.ondragover=e=>e.preventDefault();
   b.ondrop=e=>{e.preventDefault();const raw=e.dataTransfer.getData('text/plain');if(raw!=='')selected=Number(raw);place(ready);};
   zones.append(b);
  }
 }
 function place(ready){
  const o=orders[selected];
  if(!o||o.placed){$('choice-feedback').textContent='Tap a drink first.';return;}
  if(o.ready!==ready){$('choice-feedback').textContent=ready?'That drink is not ready yet. Try the other area.':'That drink is ready. Put it where customers can find it.';effect('retry',state.sound);return;}
  o.placed=true;selected=-1;effect('open',state.sound);refresh();
  $('choice-feedback').textContent='Good. Now the team knows where that order belongs.';
  if(orders.every(o=>o.placed)){
   wrap.replaceChildren();const done=document.createElement('p');done.textContent='The pickup area is clear. Jo can find every ready drink.';wrap.append(done);
   $('choice-feedback').textContent='Jo: Brilliant! The pickup counter makes sense again.';
   solve(p.id,p.x,p.y,'Jo: People are getting the drinks they actually ordered. Revolutionary!');
  }
 }
 refresh();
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
