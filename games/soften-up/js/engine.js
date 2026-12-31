// Ties the modules together: owns reset/solve/update/the frame loop. Main.js
// wires DOM events to the functions exported here; nothing in here touches
// the DOM except the HUD text/marks and the end screen, which are the
// game's actual status display, not input.
import {stamps,readStamps,writeStamps,stampArt,skillStamps} from './achievements.js?v=6.10';
import {bound,focus} from './camera.js?v=6.10';
import { state } from './state.js?v=6.10';
import { $ } from './dom.js?v=6.10';
import { effect } from './audio.js?v=6.10';
import {closeRoom,renderBag,activeDelivery,hasItems} from './interiors.js?v=6.10';
import {closeBoard} from './activity-boards.js?v=6.10';
import { draw } from './render.js?v=6.10';
import { go, updatePeople } from './characters.js?v=6.10';
import * as gathering from './levels/gathering.js?v=6.10';
import {cafe,garden} from './levels/scenarios.js?v=6.10';
import {newLevels} from './levels/chapters.js?v=6.10';
import {extendLevel} from './levels/early-extension.js?v=6.10';
export const levels=[...[{...gathering,SKILLS:['Empathy & inclusion','Collaboration','Problem solving']},cafe,garden].map(extendLevel),...newLevels];
const chapterIds=['park','cafe','garden',...newLevels.map(l=>l.id)];
export let level=levels[0];
export let levelIndex=0;
let completed={};
try {completed=JSON.parse(localStorage.getItem('soften-up-passport-v3')||'{}')||{};} catch {}
const earned=readStamps();
for(const id of skillStamps(completed))earned[id]=true;
writeStamps(earned);
let toastTimer;
function award(id){
 if(earned[id])return;
 const stamp=stamps.find(s=>s[0]===id);if(!stamp)return;
 earned[id]=true;writeStamps(earned);
 const toast=$('stamp-toast');toast.replaceChildren();
 const art=document.createElement('span');art.innerHTML=stampArt(id);
 const copy=document.createElement('div');const label=document.createElement('small');label.textContent='NEW STAMP · YOUR PASSPORT';
 const title=document.createElement('strong');title.textContent=stamp[1];copy.append(label,title);toast.append(art,copy);toast.hidden=false;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,4200);
}
export function passport(){
 const gallery=$('stamp-gallery');gallery.replaceChildren();
 $('stamp-count').textContent=stamps.filter(s=>earned[s[0]]).length+' of '+stamps.length+' stamps collected';
 for(const [id,name,criterion,icon] of stamps){
  const item=document.createElement('div');item.className='stamp-item'+(earned[id]?'':' locked');
  const art=document.createElement('span');art.innerHTML=stampArt(id);
  const title=document.createElement('strong');title.textContent=name;
  const desc=document.createElement('small');desc.textContent=(earned[id]?'Collected: ':'To collect: ')+criterion;
  item.append(art,title,desc);gallery.append(item);
 }
 const memories=$('chapter-memories');memories.replaceChildren();
 const notes=[['park','A place at the picnic','Pip found a friend. Sam found some help. And somehow there was enough tea for everyone.'],['cafe','A cup of kindness','Jo found a better way to serve the morning crowd, and everyone had a chance to be heard.'],['garden','Room to grow','Tomatoes and flowers now share a patch. A little patience made room for both.']];
 for(const [id,title,body] of [...notes,...newLevels.map(l=>[l.id,l.NAME,l.END])]){if(!earned[id])continue;
  const article=document.createElement('article');const heading=document.createElement('strong');heading.textContent=title;const text=document.createElement('p');text.textContent=body;article.append(heading,text);memories.append(article);
 }
 const list=$('passport-list'); list.replaceChildren();
 for(const l of levels) for(const skill of l.SKILLS){
  const item=document.createElement('li');item.textContent=(completed[skill]?'✓ ':'○ ')+skill;
  if(![...list.children].some(x=>x.textContent===item.textContent))list.append(item);
 }
}
export function selectLevel(index){if(!levels[index])return;saveChapter();levelIndex=index;level=levels[index];reset();}
let run=0;
const SAVE='soften-up-chapters-v62';
function readSaves(){try{return JSON.parse(localStorage.getItem(SAVE)||'{}')||{};}catch{return {};}}
function saveChapter(){if(!state.started||!state.done?.length)return;try{const all=readSaves();const {guideTarget,followCamera,arrival,...extras}=state.extras||{};all[chapterIds[levelIndex]]={done:state.done.slice(),extras,player:{x:state.player.x,y:state.player.y}};localStorage.setItem(SAVE,JSON.stringify(all));}catch{}}
export function clearChapter(){try{const all=readSaves();delete all[chapterIds[levelIndex]];localStorage.setItem(SAVE,JSON.stringify(all));}catch{}}

export function hud(text) {
  if (text) $('hint-copy').textContent = text;
  const n=state.done.filter(Boolean).length,total=state.done.length;
  $('chapter-count').textContent=n+' / '+total+' discoveries';
  $('chapter-progress').max=total||1;$('chapter-progress').value=n;
  const active=state.extras?.quest||state.extras?.earlyQuest;
  const p=active?state.people.find(p=>state.extras.quest?p.id===active.id:p.questIndex===active.i):null;
  $('task-meter').hidden=!p;
  if(p){$('task-count').textContent=p.name+' · '+active.step+' / '+p.steps.length+' steps';$('task-progress').max=p.steps.length;$('task-progress').value=active.step;}
  const rule=activeDelivery(level,state),deliver=$('deliver-now');
  deliver.hidden=!(rule?.give&&hasItems(state,rule.give));
  if(!deliver.hidden)deliver.textContent='Deliver '+rule.give.join(' and ');
  saveChapter();
}

export function stopGuide(remember=true){
 state.guide=0;$('guide').hidden=true;
 if(remember)try{localStorage.setItem('soften-up-guide-v1','1');}catch{}
}
export function startGuide(force=false){
 if(levelIndex!==0||state.done[0])return;
 let seen=false;try{seen=localStorage.getItem('soften-up-guide-v1')==='1';}catch{}
 if(seen&&!force)return;
 state.guide=1;state.guidePan=false;focus(125,395);guideUpdate();
}
export function guideUpdate(){
 if(!state.guide)return;
 if(state.done[0]){stopGuide();return;}
 const step=state.invited.includes(0)?3:state.guidePan?2:1;
 state.guide=step;
 $('guide-step').textContent='FIRST DISCOVERY · '+step+'/3';
 $('guide-text').textContent=['','Slide a finger across the park to look around. On a computer, click and drag.','Tap or click the person with the ? above their head.','Tap the marked bench. The person you invited will follow you.'][step];
 $('guide').hidden=false;
}
export function reset() {
  run++;state.pendingArrival=null;closeBoard();closeRoom();
  stopGuide(false);
  $('stamp-toast').hidden=true;clearTimeout(toastTimer);
  $('choice').hidden=true;
  $('level-name').textContent=level.NAME;
  document.querySelectorAll('[data-level]').forEach(card=>card.setAttribute('aria-current',Number(card.dataset.level)===levelIndex?'true':'false'));
  $('next').hidden=levelIndex===levels.length-1;
  $('end-copy').textContent=level.END||['Pip has a new friend, the picnic is ready, and there’s tea for everyone.','Jo’s café is running smoothly. Time for a well-earned cup of tea.','Tomatoes and flowers, growing side by side. What a lovely little neighborhood.'][levelIndex];
  $('end-skills').textContent=level.SKILLS.join(' · ');

  state.people = level.createRoster();
  const [x,y]=level.spawn||[460,340];
  state.player = {x,y,tx:x,ty:y,walk:0,role:'player'};
  state.done = level.SKILLS.map(()=>false);
  state.invited = [];
  state.keys = {};
  state.fx = [];
  state.zoom = 1;
  state.cam = { x: 500, y: 340 };
  bound();
  state.extras = { mediation: false,followCamera:false };
  const saved=readSaves()[chapterIds[levelIndex]];
  if(saved&&Array.isArray(saved.done)&&saved.done.length===state.done.length){
   state.done=saved.done.map(Boolean);Object.assign(state.extras,saved.extras||{});
   if(Number.isFinite(saved.player?.x)&&Number.isFinite(saved.player?.y)){state.player.x=state.player.tx=saved.player.x;state.player.y=state.player.ty=saved.player.y;state.cam={x:state.player.x,y:state.player.y};bound();}
   for(const p of state.people){const t=level.postSolveTarget?.(p,state.done,state.extras);if(t){p.x=t.x;p.y=t.y;}}
  }
  renderBag(state,hud);
  $('end').hidden = !state.done.every(Boolean);
  hud(state.extras.quest||state.extras.earlyQuest?level.hintText(state):level.INTRO_HINT);
}

export function solve(i, x, y, text) {
  if (!Number.isInteger(i)||i<0||i>=state.done.length||state.done[i]) return;
  state.done[i] = true;
  completed[level.SKILLS[i]]=true;
  try {localStorage.setItem('soften-up-passport-v3',JSON.stringify(completed));}catch {}
  for(const id of skillStamps(completed))award(id);
  if(i===1&&levelIndex===1)award('clear');
  if(level.id==='beach'){if(i===0)award('beach-help');if(i===4)award('beach-castle');if(i===5)award('beach-clean');}
  if(state.done.every(Boolean)){
   award(chapterIds[levelIndex]);
   if(chapterIds.every(id=>earned[id]))award('neighborhood');
   if(['park','cafe','garden'].every(id=>earned[id]))award('all');
  }
  guideUpdate();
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
    state.extras.followCamera=true;state.extras.arrival=null;
    state.player.tx = Math.max(20, Math.min(980, state.player.x + dx * 35));
    state.player.ty = Math.max(40, Math.min(650, state.player.y + dy * 35));
  }
}

export function update(dt) {
  if (!state.started || !$('interior').hidden || $('avatar-dialog').open || $('menu').open || $('passport-dialog').open || !$('choice').hidden || !$('end').hidden) return;
  state.clock += dt;
  movePlayerByKeys();
  go(state.player, state.player.tx, state.player.ty, dt, 190);
  if(state.extras.followCamera){const k=1-Math.exp(-dt*6);state.cam.x+=(state.player.x-state.cam.x)*k;state.cam.y+=(state.player.y-state.cam.y)*k;bound();}
  if(state.pendingArrival&&Math.hypot(state.player.x-state.player.tx,state.player.y-state.player.ty)<4){const next=state.pendingArrival;state.pendingArrival=null;next();}
  updatePeople(state, dt, level);
  state.fx = state.fx.filter((f) => (f.life -= dt * 0.75) > 0);
  level.checkPuzzles(state, solve);
  level.checkExtras(state, hud);
  if(state.extras.mediation&&levelIndex===0&&!earned.quiet){award('quiet');passport();}
}

export function loop(t) {
  const dt = Math.min(0.05, (t - (state.last || t)) / 1000);
  state.last = t;
  update(dt);
  draw(state, level);
  requestAnimationFrame(loop);
}

