// Pointer (mouse + touch, via the Pointer Events API) and keyboard input.
// Owns the generic "find the nearest person, toggle invited" mechanism and
// the pan-drag/world-coordinate math; defers to the active level for
// whether a given person/tap should actually do anything right now.
import {point,scale,bound,zoomAt,frameConversation,focus} from './camera.js?v=6.10';
import { canvas } from './canvas.js?v=6.10';
import { W, H } from './constants.js?v=6.10';
import { state } from './state.js?v=6.10';
import { hud, solve, level, guideUpdate } from './engine.js?v=6.10';
import {roomAt,openRoom,activeDelivery,hasItems,giveItems,renderBag} from './interiors.js?v=6.10';
import {boardFor,openBoard,closeBoard} from './activity-boards.js?v=6.10';
import { beep, effect, conversation, stopConversation } from './audio.js?v=6.10';

import {hit,nearest,hitDistance} from './hit-targets.js?v=6.10';
function worldPoint(e){return point(e.clientX,e.clientY);}

function nearestPerson(p){return nearest(p,state.people,scale(),'person');}

const pointers=new Map();
let moved=false,lastTap=0,lastPos=null;
function blocked(){return !state.started||!document.getElementById('interior').hidden||!document.getElementById('choice').hidden||document.getElementById('avatar-dialog').open||document.getElementById('menu').open||document.getElementById('passport-dialog').open||!document.getElementById('end').hidden;}
function handlePointerDown(e){
 if(blocked()||e.button>0)return;
 canvas.setPointerCapture(e.pointerId);
 if(!pointers.size)moved=false;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY});
 if(pointers.size>1)moved=true;
}
function handlePointerMove(e){
 const old=pointers.get(e.pointerId);
 if(!old){if(e.pointerType==='mouse'&&state.started)canvas.style.cursor=(nearestPerson(worldPoint(e))||roomAt(level,worldPoint(e),scale()))?'pointer':'grab';return;}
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
 if(Math.hypot(next.x-next.startX,next.y-next.startY)>(e.pointerType==='touch'?12:6))moved=true;
 if(moved){state.extras.followCamera=false;if(state.guide===1){state.guidePan=true;guideUpdate();}state.cam.x-=(next.x-old.x)/scale();state.cam.y-=(next.y-old.y)/scale();bound();canvas.style.cursor='grabbing';}
}
function handlePointerUp(e){
 if(!pointers.has(e.pointerId))return;
 pointers.delete(e.pointerId);canvas.style.cursor='grab';
 if(moved||pointers.size||blocked())return;
 const p=worldPoint(e);
 state.pendingArrival=null;
 const rule=activeDelivery(level,state);
 const room=roomAt(level,p,scale());
 const personHit=nearestPerson(p);
 const targetStep=level.hintTarget?.(state);
 const active=state.extras.quest||state.extras.earlyQuest;
 const nearStep=active&&hit(p,targetStep,scale());
 if(rule?.give&&nearStep){deliverCurrent();return;}
 if(room&&(!personHit||rule?.collect&&room.name===rule.room||hitDistance(p,room,scale())<hitDistance(p,personHit,scale(),'person'))&&(!nearStep||rule?.collect&&rule.room===room.name||!state.extras.quest&&!state.extras.earlyQuest)&&!(level.NAME==='The Gathering'&&!state.done[2]&&!rule)){
  state.extras.followCamera=true;state.player.tx=Math.min(975,room.x+24);state.player.ty=Math.min(645,room.y+35);
  state.pendingArrival=()=>{frameConversation(room.x,room.y);openRoom(room,level,state,hud,()=>{level.questInteract({x:room.x,y:room.y},state,solve,hud);});};return;
 }
 if(rule?.collect&&nearStep){const entry=roomAt(level,{x:targetStep.x,y:targetStep.y},scale());if(entry?.name===rule.room){state.extras.followCamera=true;state.player.tx=Math.min(975,entry.x+24);state.player.ty=Math.min(645,entry.y+35);state.pendingArrival=()=>{frameConversation(entry.x,entry.y);openRoom(entry,level,state,hud,()=>level.questInteract({x:entry.x,y:entry.y},state,solve,hud));};return;}hud('Enter '+rule.room+' and collect the items from its shelves.');return;}
 state.pendingArrival=null;
 const now=performance.now();
 if(!state.extras.quest&&!state.extras.earlyQuest&&now-lastTap<320&&lastPos&&Math.hypot(e.clientX-lastPos.x,e.clientY-lastPos.y)<25&&!nearestPerson(p)){
   zoomAt(state.zoom*1.35,e.clientX,e.clientY);lastTap=0;return;
 }
 lastTap=now;lastPos={x:e.clientX,y:e.clientY};
  // Destination taps must take precedence over nearby characters during guidance.
  const destination=state.invited.includes(0)&&!state.done[0]?[235,310]:state.invited.includes(2)&&state.invited.includes(3)&&!state.done[1]?[520,440]:null;
  if(level.NAME==='The Gathering'&&destination&&hit(p,{x:destination[0],y:destination[1],name:destination[0]===235?'bench':'crate'},scale())){
    state.extras.followCamera=true;state.extras.arrival=destination;state.player.tx=destination[0]+30;state.player.ty=destination[1]+28;return;
  }
  if(nearStep&&!rule?.collect&&!rule?.give&&level.questInteract?.({x:targetStep.x,y:targetStep.y},state,solve,hud)){state.extras.followCamera=true;state.player.tx=Math.max(25,Math.min(975,p.x+24));state.player.ty=Math.max(120,Math.min(645,p.y+24));effect('open',state.sound);return;}
  const target = nearestPerson(p);
  if (target) {
    const encounter=level.interaction?.(target,state);
    if(encounter){openConversation(encounter);return;}
    const action = level.inviteAction(target, state);
    if (action.type === 'uninvite') {
      state.invited = state.invited.filter((i) => i !== target.id);
    } else if (action.type === 'invite') {
      state.invited.push(target.id);
      beep(state.sound);
    }
    hud(action.text);
    conversation(target.name,action.text,state.sound);
    if(state.guide&&target.id===0){if(action.type==='invite')focus(235,310);guideUpdate();}
    return;
  }

  if(p.x<0||p.x>W||p.y<0||p.y>H)return;
  if (level.tryInteractAt(p, state, solve)) return;

  state.extras.followCamera=true;state.extras.arrival=null;
  state.player.tx = Math.max(20, Math.min(980, p.x));
  state.player.ty = Math.max(40, Math.min(650, p.y));
}

export function deliverCurrent(){
 const rule=activeDelivery(level,state),target=level.hintTarget?.(state);
 if(!rule?.give||!target)return;
 if(!hasItems(state,rule.give)){hud('Collect '+rule.give.join(' and ')+' first.');return;}
 state.extras.followCamera=true;state.player.tx=Math.min(975,target.x+24);state.player.ty=Math.min(645,target.y+24);
 hud('Taking '+rule.give.join(' and ')+' to '+rule.recipient+'…');
 state.pendingArrival=()=>{if(!hasItems(state,rule.give))return;if(!level.questInteract({x:target.x,y:target.y},state,solve,hud))return;giveItems(state,rule.give);(state.extras.handoffs??=[]).push({x:target.x,y:target.y,items:rule.give});renderBag(state,hud);hud(rule.recipient+' received '+rule.give.join(' and ')+'.');effect('solve',state.sound);};
}
function openConversation(p){
 closeBoard();
 document.getElementById('choice').classList.remove('physical-activity');
 frameConversation(p.x,p.y);
 conversation(p.name,p.cue,state.sound);
 const $=id=>document.getElementById(id);
 $('choice-name').textContent=p.name;
 $('choice-cue').textContent=p.cue;
 $('choice-feedback').textContent='';
 $('choice-options').replaceChildren();
 if(p.task==='quest'){
  const board=boardFor(level,p);
  const add=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{fn();if(!$('choice').hidden&&!$('choice').classList.contains('physical-activity'))conversation(p.name,$('choice-feedback').textContent,state.sound);else stopConversation();};$('choice-options').append(b);return b;};
  const startTask=()=>{if(level.begin(p,state,hud)){$('choice').hidden=true;$('choice').classList.remove('physical-activity');}};
  add('What needs to happen first?',()=>{$('choice-feedback').textContent=p.steps[0][1]+'. Then we can work out the rest.';});
  add('Who or what else is involved?',()=>{$('choice-feedback').textContent='Let’s check '+[...new Set(p.steps.map(s=>s[0]))].join(', ')+'.';});
  add(board?board.title:p.steps[0][1],()=>{if(board){$('choice').classList.add('physical-activity');$('choice-cue').textContent=board.title;$('choice-feedback').textContent='';openBoard(board,$('choice-options'),$('choice-feedback'),()=>{effect('solve',state.sound);startTask();},{placed:state.extras.boards?.[p.id]||[],onPlace:(i,placed)=>{(state.extras.boards??={})[p.id]=placed;hud();}});}else startTask();});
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
   conversation(p.name,p.feedback,state.sound);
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
 const orders=state.extras.orders??=[{name:'Tea',ready:true,placed:false},{name:'Latte',ready:false,placed:false},{name:'Coffee',ready:true,placed:false},{name:'Cocoa',ready:true,placed:false},{name:'Espresso',ready:false,placed:false}];
 const board={title:'Sort the drinks',mode:'match',items:orders.map(o=>[o.name,o.ready?'Pickup tray':'Preparation counter']),zones:['Pickup tray','Preparation counter']};
 $('choice').classList.add('physical-activity');
 openBoard(board,$('choice-options'),$('choice-feedback'),()=>{ $('choice').hidden=true;$('choice').classList.remove('physical-activity');solve(p.id,p.x,p.y,'Jo: People are getting the drinks they actually ordered. Revolutionary!');},{
 placed:orders.flatMap((o,i)=>o.placed?[i]:[]),status:orders.map(o=>o.ready?'Ready':'Still making'),onPlace:i=>{orders[i].placed=true;effect('open',state.sound);hud();},completeText:'All five drinks are on their correct counters.'
 });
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

