// Entry point: wires DOM controls to the engine/input modules and starts
// the game loop. Loaded as a module from index.html.
import {bindViewport,zoomBy,overview,focus} from './camera.js?v=6.10';
import {chapterArt} from './chapter-art.js?v=6.10';
import { $ } from './dom.js?v=6.10';
import { state } from './state.js?v=6.10';
import { reset, hud, loop, level, levelIndex, selectLevel, passport, startGuide, stopGuide, levels, clearChapter } from './engine.js?v=6.10';
import {closeBoard} from './activity-boards.js?v=6.10';
import {avatarOptions,avatarPreview} from './render.js?v=6.10';
import { bindPointerInput, bindKeyboardInput, deliverCurrent } from './input.js?v=6.10';
import { beep, setSound, setScene, stopConversation } from './audio.js?v=6.10';

try{state.sound=localStorage.getItem('soften-up-sound')!=='off';}catch{state.sound=true;}
$('sound').textContent=state.sound?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',String(state.sound));
try{const profile=JSON.parse(localStorage.getItem('soften-up-player')||'{}');state.avatar=avatarOptions.includes(profile.avatar)?profile.avatar:'Lee';state.playerName=typeof profile.name==='string'?profile.name.slice(0,18):'';}catch{state.avatar='Lee';state.playerName='';}
let draftAvatar='Lee';
function chooseAvatar(){draftAvatar=state.avatar||'Lee';$('player-name').value=state.playerName||'';const grid=$('avatar-grid');grid.replaceChildren();avatarOptions.forEach((key,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Character '+(i+1));b.setAttribute('aria-pressed',String(key===draftAvatar));const c=document.createElement('canvas');c.width=80;c.height=100;avatarPreview(c,key);b.append(c);b.onclick=()=>{draftAvatar=key;for(const el of grid.children)el.setAttribute('aria-pressed',String(el===b));};grid.append(b);});$('avatar-dialog').showModal();}
$('avatar-start').onclick=chooseAvatar;
$('avatar-menu').onclick=()=>{$('menu').close();chooseAvatar();};
$('avatar-save').onclick=()=>{state.avatar=draftAvatar;state.playerName=$('player-name').value.trim().slice(0,18);try{localStorage.setItem('soften-up-player',JSON.stringify({avatar:state.avatar,name:state.playerName}));}catch{}$('avatar-dialog').close();};
$('deliver-now').onclick=deliverCurrent;
let hintStep = 0;
let hintPuzzle = -1;
function start() {
  hintStep = 0;
  hintPuzzle = -1;
  reset();
  state.started = true;
  setScene(levelIndex);
  setSound(state.sound);
  $('title').hidden = true;
  startGuide();
}

for(let i=3;i<levels.length;i++){const l=levels[i],b=document.createElement('button');b.className='chapter-card';b.dataset.level=String(i);const art=document.createElement('span');art.className='chapter-art';art.innerHTML=chapterArt(i);const label=document.createElement('span');const title=document.createElement('strong');title.textContent=l.NAME;const desc=document.createElement('small');desc.textContent=l.SKILLS.length+' discoveries';const number=document.createElement('small');number.textContent=String(i+1).padStart(2,'0');label.append(number,title,desc);const arrow=document.createElement('span');arrow.className='card-arrow';arrow.textContent='›';arrow.setAttribute('aria-hidden','true');b.append(art,label,arrow);$('chapter-cards').append(b);}
document.querySelectorAll('[data-level]').forEach(card=>card.onclick=()=>{$('menu').close();selectLevel(Number(card.dataset.level));start();});
$('next').onclick=()=>{selectLevel(levelIndex+1);start();};
$('passport').onclick=()=>{$('menu').close();passport();$('passport-dialog').showModal();};
$('guide-skip').onclick=()=>stopGuide();
$('tutorial').onclick=()=>{$('menu').close();selectLevel(0);start();startGuide(true);};
$('end-passport').onclick=()=>{passport();$('passport-dialog').showModal();};
$('passport-close').onclick=()=>$('passport-dialog').close();
$('choice-close').onclick=()=>{closeBoard();$('choice').hidden=true;stopConversation();};
$('play').onclick = start;
$('again').onclick = ()=>{clearChapter();start();};
$('reset').onclick = ()=>{$('menu').close();clearChapter();start();};
$('menu-open').onclick=()=>{document.querySelectorAll('[data-level]').forEach(card=>card.setAttribute('aria-current',Number(card.dataset.level)===levelIndex?'true':'false'));$('menu').showModal();};
$('menu-close').onclick=()=>$('menu').close();
$('overview').onclick=()=>{state.extras.followCamera=false;overview();};

$('zin').onclick=()=>zoomBy(1.25);
$('zout').onclick=()=>zoomBy(.8);

$('help').onclick = () => {
  if(level.hintTarget && (levelIndex!==0 || state.done.slice(0,3).every(Boolean) || state.extras.earlyQuest)){const p=level.hintTarget(state);if(p){state.extras.followCamera=false;state.extras.guideTarget=true;focus(p.x,p.y);}hud(level.hintText(state));return;}
  if(levelIndex!==0){const i=state.done.findIndex(v=>!v);if(i>=0){const p=state.people.find(p=>p.id===i);if(p)focus(p.x,p.y);}hud(level.hintText(state));return;}
  const puzzle = state.done.findIndex(v => !v);
  if (puzzle !== hintPuzzle) { hintStep = 0; hintPuzzle = puzzle; }
  const clues = [
    ['Can you spot someone who is alone?', 'Look for the person sitting apart from the others.', 'Tap that person, then tap the marked bench.'],
    ['Some jobs are easier with a friend.', 'Find the two people near the wooden box.', 'Tap both helpers, then tap the marked box.'],
    ['Can you help people who are waiting?', 'There is an empty tea stand beside the busy one.', 'Tap the closed tea stand to open it.']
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
  try{localStorage.setItem('soften-up-sound',state.sound?'on':'off');}catch{}
  beep(state.sound);
};

const textSetting=$('large-text');
function setReadingMode(on){document.documentElement.classList.toggle('large-text',on);textSetting.checked=on;try{localStorage.setItem('soften-up-large-text',on?'1':'0');}catch{}}
try{setReadingMode(localStorage.getItem('soften-up-large-text')==='1');}catch{}
textSetting.onchange=()=>setReadingMode(textSetting.checked);
bindPointerInput();
bindKeyboardInput();
reset();
bindViewport();
requestAnimationFrame(loop);

