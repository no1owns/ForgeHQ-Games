(() => {
'use strict';
const stage = document.getElementById('stage');
const find = selector => document.querySelector(selector);
const image = (path, alt = '', cls = '') =>
  `<img class="${cls}" src="art/${path}.svg" alt="${alt}" draggable="false">`;
const icon = name => image('icons/' + name);
const cast = ['Jo','Sam','Pip'];
const portrait = i => image('characters/'+cast[i].toLowerCase(), '', 'face');
const colors = ['sky','yellow','lav','coral','mint'];
const action = (key, text, cls = '') =>
  `<button type="button" data-do="${key}" class="${cls}">${text}</button>`;
const stepButton = (key, text) => action(key, text + icon('arrow'), 'cta');
const lines = (id, text) => `<span data-line="${id}">${text}</span>`;
const get = (key, fallback) => {
  try {return JSON.parse(localStorage.getItem('ccc.'+key)) ?? fallback}
  catch {return fallback}
};
function remember(key,value) {
  try {localStorage.setItem('ccc.'+key,JSON.stringify(value))} catch {}
}
let step = -1, solved = false, order = [], digits = '', feedback = '';
let fx = get('fx',true), reading = get('read',false), ctx, output;
let speaking = 0, currentUtterance, introTimers = [];
const synth = window.speechSynthesis;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
function notice(message='') {find('#notice').textContent=message}
function audioReady() {
  if(!fx) return;
  try {
    if(!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      output = ctx.createGain();
      output.connect(ctx.destination);
    }
    output.gain.value = .65;
    if(ctx.state==='suspended') ctx.resume().catch(()=>{});
  } catch {fx=false;controls();notice('Sound effects are unavailable here. You can keep playing.')}
}
function sound(name) {
  if(!fx || !output || ctx.state==='closed') return;
  const now = ctx.currentTime;
  function note(hz,t,d,end=hz,type='sine',level=.14) {
    const osc=ctx.createOscillator(), volume=ctx.createGain(), start=now+t;
    osc.type=type;
    osc.frequency.setValueAtTime(hz,start);
    osc.frequency.exponentialRampToValueAtTime(end,start+d*.82);
    volume.gain.setValueAtTime(.0001,start);
    volume.gain.exponentialRampToValueAtTime(level,start+.018);
    volume.gain.exponentialRampToValueAtTime(.0001,start+d);
    osc.connect(volume).connect(output);
    osc.start(start);osc.stop(start+d+.01);
  }
  if(name==='walk') [0,.17,.33].forEach((t,i)=>note(194+i*21,t,.14,68,'triangle',.17));
  if(name==='meow') {note(490,0,.26,870,'triangle',.11);note(840,.16,.54,395,'triangle',.11)}
  if(name==='hint') note(355,0,.26,238);
  if(name==='tap') note(510,0,.13,653);
  if(name==='good') [523,659,784].forEach((f,i)=>note(f,i*.1,.44));
  if(name==='win') [392,523,659,784,659,880,1047].forEach((f,i)=>note(f,i*.14,.68));
}
function controls() {
  const toggle=find('[data-do=fx]'), voice=find('[data-do=voice]');
  toggle.innerHTML=icon(fx?'sound':'mute')+'Sound '+(fx?'on':'off');
  toggle.setAttribute('aria-pressed',fx);
  voice.setAttribute('aria-pressed',reading);
  voice.innerHTML=icon('talk')+(reading?'Voice off':'Read to me');
  voice.setAttribute('aria-label',reading?'Turn voices off':'Read to me');
}
function hush() {
  speaking++;
  if(currentUtterance && synth) synth.cancel();
  currentUtterance=null;
  find('.reading')?.classList.remove('reading');
}
function speak(parts,person=0) {
  hush();
  if(!reading) return;
  if(!synth || !window.SpeechSynthesisUtterance) return voiceFailed();
  const ticket=speaking;
  const voices=synth.getVoices().filter(v=>/^en[-_]/i.test(v.lang));
  const distinct=voices.filter((v,i)=>voices.findIndex(x=>x.name===v.name)===i);
  function say(i) {
    if(ticket!==speaking) return;
    find('.reading')?.classList.remove('reading');
    if(i>=parts.length) {currentUtterance=null;return}
    const [key,spoken]=parts[i], el=find('[data-line="'+key+'"]');
    const text=spoken || el?.textContent;
    if(!text) return say(i+1);
    el?.classList.add('reading');
    const u=new SpeechSynthesisUtterance(text);
    currentUtterance=u;
    u.lang='en-US';
    if(distinct.length) {
      u.voice=distinct[person%distinct.length];
      u.lang=u.voice.lang;
    }
    u.pitch=[1.18,.94,1.32][person];
    u.rate=[.94,.84,.98][person];
    u.onend=()=>say(i+1);
    u.onerror=e=>{if(ticket===speaking && !['interrupted','canceled'].includes(e.error))voiceFailed()};
    try{synth.speak(u)}catch{voiceFailed()}
  }
  say(0);
}
function voiceFailed() {
  hush();reading=false;controls();
  notice('I couldn’t find a working voice here. Try another browser or enable an English voice on this device.');
}
function readScene() {
  if(find('#reveal')) return speak([['intro']]);
  if(step<0) return speak([['welcome'],['story'],['open','Open the case file to begin.']]);
  if(step===levels.length) return speak([['ending'],['home'],['badge'],['again','Play the mystery again.']],2);
  const l=levels[step];
  const parts=[['title'],['story'],['question']];
  if(l.describe) parts.push(['diagram',l.describe]);
  if(l.choices) l.choices.forEach((v,i)=>parts.push(['answer'+i,l.spoken?.[i]||v]));
  if(step===6) parts.push(['tiles','The pieces are bakery, treehouse, shelter, garden, and park.']);
  if(step===7) parts.push(['keys','Tap one digit at a time, then tap Check code.']);
  if(feedback) parts.push(['response',feedback]);
  if(solved) parts.push(['next',step===7?'Solve the mystery.':'Continue the case.']);
  speak(parts,l.who);
}
function stopIntro(animate=false) {
  introTimers.forEach(clearTimeout);introTimers=[];
  const div=find('#reveal');
  if(!div) return;
  hush();div.remove();stage.inert=false;find('header').inert=false;
  if(animate) find('.folder')?.classList.add('arrive');
  stage.focus({preventScroll:true});
  if(reading) readScene();
}
function intro() {
  hush();
  try{sessionStorage.setItem('ccc.seen','yes')}catch{}
  stage.inert=true;find('header').inert=true;
  const overlay=document.createElement('div');
  overlay.id='reveal';
  overlay.setAttribute('role','dialog');
  overlay.setAttribute('aria-label','The Curious Case Club introduction');
  overlay.innerHTML=`<div class="trail" aria-hidden="true">${[[7,77],[19,64],[23,43],[34,22],[63,16],[83,26]].map(([x,y],i)=>
    `<img src="art/icons/paw.svg" alt="" style="--x:${x}%;--y:${y}%;--t:${i*.33}s">`).join('')}</div>
    <div class="titlecard">
      <div class="portraits">${cast.map((c,i)=>`<img alt="" style="--t:${3+i*.32}s" src="art/characters/${c.toLowerCase()}.svg">`).join('')}</div>
      <div class="name" aria-label="The Curious Case Club"><small>The</small><strong>Curi</strong><span class="glass">o</span><strong>us<br>Case Club</strong></div>
      <p data-line="intro">Psst… we’ve got a mystery to solve!</p>
    </div><div class="buttons">${action('listen',icon('sound')+'Hear intro')}${action('skip','Skip intro '+icon('arrow'))}</div>`;
  document.body.append(overlay);
  find('[data-do=skip]').focus({preventScroll:true});
  const later=(fn,ms)=>introTimers.push(setTimeout(fn,ms));
  sound('meow');
  later(()=>sound('walk'),750);
  later(()=>sound('tap'),3250);
  later(()=>{if(!overlay.dataset.heard) readScene()},4200);
  later(()=>overlay.classList.add('leaving'),6250);
  later(()=>stopIntro(true),6800);
}
const clock = `<svg class="clock" viewBox="0 0 180 180" role="img" aria-label="Long hand points to six. Short hand is halfway between three and four.">
  <circle cx="90" cy="90" r="87" fill="#a8dce6" stroke="currentColor" stroke-width="4"/>
  <circle cx="90" cy="90" r="78" fill="#fff9e9" stroke="currentColor" stroke-width="2"/>
  ${Array.from({length:12},(_,i)=>`<text text-anchor="middle" fill="currentColor" x="${90+65*Math.sin(i*Math.PI/6)}" y="${95-65*Math.cos(i*Math.PI/6)}">${i||12}</text>`).join('')}
  <path d="M90 90L130 101" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>
  <path d="M90 90L90 144" stroke="#b74332" stroke-width="5" stroke-linecap="round"/>
  <circle cx="90" cy="90" r="5" fill="currentColor"/></svg>`;
const levels=[
  {title:'A kitten has vanished!',place:'shelter',who:0,icon:'clock',
   story:'Miso was here before the pet parade. A volunteer drew the clock just as Miso slipped out.',
   question:'What time does the clock show?',diagram:clock,describe:'The long hand points to six. The short hand is halfway between three and four.',
   choices:['3:00','3:30','6:15','12:30'],spoken:['Three o’clock','Three thirty','Six fifteen','Twelve thirty'],correct:1,
   hint:'The long hand points to 6. That means 30 minutes. Which hour did the short hand just pass?',
   yes:'Three thirty! Now we know when Miso left.',clue:'Shelter · 3:30'},
  {title:'Three hungry puppies',place:'shelter',who:1,icon:'bowl',
   story:'Wait! Each of these three puppies needs a food bowl. They can share one water bowl.',
   question:'How many bowls do we need altogether?',diagram:image('props/puppy','Puppy').repeat(3),
   choices:['2 bowls','3 bowls','4 bowls','6 bowls'],correct:2,
   hint:'Count one food bowl for each puppy, then add one for water.',
   yes:'Three plus one makes four. Tails are wagging! The puppies spotted Miso running toward the park.',clue:'4 bowls'},
  {title:'A flash of orange',place:'park',who:2,icon:'clock',
   story:'The park keeper saw an orange kitten chase a butterfly 20 minutes after Miso left at 3:30.',
   question:'What time did the park keeper see her?',
   choices:['3:20','3:50','4:10','4:30'],spoken:['Three twenty','Three fifty','Four ten','Four thirty'],correct:1,
   hint:'Count forward by ten minutes twice. The first jump takes you to 3:40.',
   yes:'At 3:50! Look down by the pond. Those little prints are still wet.',clue:'Park · 3:50'},
  {title:'Muddy paw prints',place:'trail',who:0,icon:'paw',
   story:'The park keeper marked every second paw print. One number washed away in a puddle.',
   question:'Which number is missing?',describe:'Two, four, six, blank, ten.',
   diagram:[2,4,6,'?',10].map(n=>`<span class="print">${icon('paw')}${n}</span>`).join(''),
   choices:['7','9','8','12'],correct:2,
   hint:'Each number is two more than the one before it. Try counting two steps after six.',
   yes:'Eight fits! The tracks lead to the bakery.',clue:'Print 8'},
  {title:'The bakery stop',place:'bakery',who:2,icon:'coin',
   story:'The baker saw Miso! Let’s buy a bag of kitten treats to coax her home. It costs 65 cents. We pay one dollar.',
   question:'How much change should we get?',diagram:icon('coin')+'<b>$1.00 − 65¢</b>',
   choices:['25¢','35¢','45¢','55¢'],spoken:['25 cents','35 cents','45 cents','55 cents'],correct:1,
   hint:'One dollar is 100 cents. Count up from 65 to 70, then from 70 to 100.',
   yes:'Five cents plus thirty cents makes 35 cents! The baker points to a garden gate.',clue:'35¢ change'},
  {title:'The secret garden',place:'garden',who:1,icon:'flower',
   story:'Miso squeezed through the gate. A note says, “Count the flowers to find the map.” There are 3 rows of 4.',
   question:'How many flowers are there?',diagram:'<div class="flowers">'+icon('flower').repeat(12)+'</div>',
   choices:['7','9','16','12'],correct:3,
   hint:'Count four for each row. Four plus four makes eight. Add one more row.',
   yes:'Three fours make twelve. Under flower twelve we found a map torn into pieces!',clue:'12 flowers'},
  {title:'The missing map',place:'garden',who:0,icon:'map',
   story:'Let’s piece the map back together. Start where Miso left, then trace our journey. The treehouse is the last stop.',
   question:'Tap the five map pieces in travel order.',
   hint:'We helped puppies, followed prints in the park, bought treats, then counted flowers. The treehouse comes last.',
   yes:'The path is complete! I hear a tiny meow from the treehouse.',clue:'Treehouse'},
  {title:'The treehouse lock',place:'treehouse',who:1,icon:'lock',
   story:'The park keeper has a spare key in this lockbox. Look in your notebook for the three numbers.',
   question:'Enter the bowl count, the missing print number, then the last digit of the flower count.',
   hint:'Use one digit per clue. For the flowers, look at the ones place in 12.',
   yes:'The key fits! Can you hear that purr?',clue:'Key found'}
];
const mapPath=['shelter','park','bakery','garden','treehouse'];
function notebook() {
  const clues=levels.slice(0,step+Number(solved));
  return `<div class="label">${icon('book')} Detective notebook</div><div class="tags">${clues.map((l,i)=>
    `<span class="chip" style="background:var(--${colors[i%5]})">${icon(l.icon)}${l.clue}</span>`).join('')||'Your clues will appear here.'}</div>`;
}
function inputs(l) {
  if(l.choices) return '<div class="choices">'+l.choices.map((v,i)=>action('pick'+i,lines('answer'+i,v))).join('')+'</div>';
  if(step===6) return `<div class="maptiles" data-line="tiles">${[2,4,0,3,1].map(i=>action('tile'+i,
    image('places/'+mapPath[i])+'<span>'+mapPath[i][0].toUpperCase()+mapPath[i].slice(1)+'</span>')).join('')}</div>
    <div id="route" aria-live="polite">0 of 5 pieces placed</div>${action('clear','Clear map','quiet')}`;
  return `<div class="digits" aria-live="polite"></div><div class="choices keys" data-line="keys">
    ${[1,2,3,4,5,6,7,8,9].map(i=>action('num'+i,i)).join('')}${action('erase','Undo')}${action('num0',0)}${action('check','Check')}</div>`;
}
const photo=`<div class="polaroid">${image('characters/miso','An orange and white kitten wearing a bell')}Miso</div>`;
function render() {
  hush();
  solved=false;order=[];digits='';feedback='';
  find('[data-do=reset]').hidden=step<0;
  find('[data-do=reset]').style.display=step<0?'none':'';
  if(step<0) {
    stage.innerHTML=`<section class="folder"><div class="sheet"><div>
      <div class="label">${icon('paw')} Missing kitten</div>
      <h1 data-line="welcome">Where’s <br>Miso?</h1>
      <p data-line="story">Miso slipped out before the pet parade. Join Jo, Sam and Pip to follow eight clues and bring her home.</p>
      ${stepButton('open','Open the case file')}</div>${photo}</div></section>
      <div class="buttons">${action('intro',icon('play')+'Replay intro','quiet')}</div>`;
  } else if(step===levels.length) {
    stage.innerHTML=`<section class="case end">${photo}<h1 data-line="ending">You found Miso!</h1>
      <p data-line="home">One shake of the treat bag and a sleepy nose peeks out of a blanket. Miso hops into her carrier. Just in time for the pet parade!</p>
      <div class="label" data-line="badge">${icon('badge')}Kindhearted Detective · 8 clues</div>
      ${stepButton('reset','Play the mystery again')}</section>`;
  } else {
    const l=levels[step];
    stage.innerHTML=`<section class="case"><div class="row">
      <div class="label">${icon(l.icon)} Clue ${step+1} of 8</div>
      <div class="track" aria-hidden="true">${levels.map((_,i)=>'<i class="'+(i<step?'done':i===step?'now':'')+'"></i>').join('')}</div>
      ${action('repeat',icon('talk')+'Listen again','quiet')}</div>
      <h2 data-line="title">${l.title}</h2><div class="grid"><div>
        <div class="taped">${image('places/'+l.place,l.place,'place')}</div>
        <div class="speaker">${portrait(l.who)}<div><b>${cast[l.who]}</b><p data-line="story">${l.story}</p></div></div>
      </div><section class="puzzle">
        ${l.diagram?'<div class="diagram" data-line="diagram">'+l.diagram+'</div>':''}
        <h3 data-line="question">${l.question}</h3><div id="controls">${inputs(l)}</div>
        <div class="feedback" role="status" aria-live="polite"></div>
      </section></div><aside class="note">${notebook()}</aside></section>`;
    if(step===7) showDigits();
  }
  window.scrollTo(0,0);
}
function move(to) {
  step=to;
  render();
  stage.focus({preventScroll:true});
  if(step===levels.length) sound('win');
  else if(step===7) sound('meow');
  else if(step>=0) sound('walk');
  if(reading) readScene();
}
function respond(ok,custom) {
  const l=levels[step], box=find('.feedback');
  solved=ok;
  feedback=custom || (ok?l.yes:'Try again. '+l.hint);
  sound(ok?'good':'hint');
  box.classList.toggle('good',ok);
  box.innerHTML=lines('response',feedback);
  if(ok) {
    document.querySelectorAll('#controls button').forEach(b=>b.disabled=true);
    find('.note').innerHTML=notebook();
    find('.now').className='done';
    box.insertAdjacentHTML('beforeend','<div>'+stepButton('next',step===7?'Solve the mystery':'Continue the case')+'</div>');
    find('[data-do=next]').focus({preventScroll:true});
  }
  box.scrollIntoView({block:'nearest'});
  speak(ok?[['response'],['next',step===7?'Solve the mystery':'Continue the case']]:[['response']],l.who);
}
function showDigits(){
  find('.digits').innerHTML=digits.padEnd(3,'_').split('').map(n=>'<b>'+n+'</b>').join('');
}
function clearFeedback() {
  feedback='';
  find('.feedback').replaceChildren();
}
function answer(key,button) {
  if(solved || !levels[step]) return;
  hush();
  const i=Number(key.slice(-1)), l=levels[step];
  if(key.startsWith('pick')) {
    find('.wrong')?.classList.remove('wrong');
    button.classList.add(l.correct===i?'right':'wrong');
    respond(l.correct===i);
  } else if(key.startsWith('tile')) {
    if(i!==order.length) return respond(false);
    clearFeedback();order.push(mapPath[i]);
    button.classList.add('selected');button.disabled=true;
    button.querySelector('span').prepend(order.length+'. ');
    find('#route').textContent=order.join(' → ');
    if(order.length===mapPath.length) respond(true);
    else {sound('tap');speak([['route',mapPath[i]+'. '+order.length+' of five.']],l.who)}
  } else if(key==='clear') {
    order=[];clearFeedback();find('#controls').innerHTML=inputs(l);
    sound('tap');
  } else if(key.startsWith('num') || key==='erase') {
    if(key!=='erase' && digits.length===3) return respond(false,'Tap Check to try your code or Undo to change it.');
    clearFeedback();digits=key==='erase'?digits.slice(0,-1):digits+i;
    sound('tap');showDigits();
    speak([['digits',digits.split('').join(', ') || 'Cleared']],l.who);
  } else if(key==='check') {
    if(digits.length!==3) return respond(false,'We need three digits. Try one for each clue.');
    if(digits==='482') return respond(true);
    digits='';showDigits();respond(false);
  }
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-do]');
  if(!button || button.disabled) return;
  const key=button.dataset.do;
  notice();
  if(key==='fx') {
    fx=!fx;remember('fx',fx);controls();
    if(!fx && output) output.gain.value=0;
    if(fx) {audioReady();sound('tap')}
    return;
  }
  if(key==='skip') return stopIntro();
  if(key==='listen') {
    find('#reveal').dataset.heard='yes';
    reading=true;controls();audioReady();sound('meow');readScene();return;
  }
  if(key==='voice'||key==='repeat') {
    reading=key==='repeat'||!reading;
    remember('read',reading);controls();
    if(reading)readScene();else hush();
    return;
  }
  audioReady();
  if(key==='intro') return intro();
  if(key==='reset') return move(-1);
  if(key==='open') return move(0);
  if(key==='next' && solved) return move(step+1);
  answer(key,button);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && find('#reveal'))stopIntro();
  else if(step===7 && !solved && !e.ctrlKey && !e.altKey && !e.metaKey) {
    if(/^\d$/.test(e.key)) find('[data-do=num'+e.key+']').click();
    if(e.key==='Backspace'){e.preventDefault();find('[data-do=erase]').click()}
  }
});
window.addEventListener('pagehide',hush);
if(document.body.hasAttribute('data-play')) step=0;
controls();
render();
let seen=false;
try{seen=sessionStorage.getItem('ccc.seen')==='yes'}catch{}
if(step<0 && !reduced && !seen) intro();
})();
