(()=>{
'use strict';
const Q=QUESTIONS, M=MODULES, root=document.getElementById('view'), nav=[...document.querySelectorAll('[data-nav]')];
const STORE='ccc.training.v1';
const letters=['A','B','C','D'];
const num=n=>Number.isFinite(n)?n:0;
const read=()=>{try{return JSON.parse(localStorage.getItem(STORE))||{history:[],current:null}}catch{return {history:[],current:null}}};
let data=read(), current=data.current, route='home', clock=null;
const VOICE_PREF='ccc.training.voice.v1';
const readVoiceSettings=()=>{try{const p=JSON.parse(localStorage.getItem(VOICE_PREF));return {enabled:p?.enabled===true,locale:p?.locale==='en-AU'?'en-AU':'en-GB'}}catch{return {enabled:false,locale:'en-GB'}}};
let voiceSettings=readVoiceSettings();
let audioManifest=null,recordedPlayer=null;
const manifestReady=fetch('../voice/generated/manifest.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{audioManifest=Array.isArray(j?.clips)?j.clips:null}).catch(()=>{audioManifest=null});
function stopRecorded(){if(recordedPlayer){recordedPlayer.pause();recordedPlayer.currentTime=0;recordedPlayer=null}}
async function playRecorded(text){
 await manifestReady;
 if(!voiceSettings.enabled||voiceSettings.locale!=='en-GB')return;
 const prompt=text.split(' Options:')[0];
 const line=audioManifest?.find(x=>x.character==='narrator'&&x.text===prompt);
 if(!line){announceVoice('This question has no recorded narration yet.');return}
 stopRecorded();
 recordedPlayer=new Audio('../voice/generated/'+line.src);
 recordedPlayer.addEventListener('error',()=>announceVoice('Recorded narration did not load.'));
 try{await recordedPlayer.play()}catch{announceVoice('Tap Listen to question to hear the narration.')}
}

const voiceToggle=document.getElementById('voice-toggle'), accentSelect=document.getElementById('voice-accent'), voicePreview=document.getElementById('voice-preview');
const announceVoice=text=>{const out=document.getElementById('announce');if(out)out.textContent=text};
const hasSpeech=()=>typeof window!=='undefined'&&'speechSynthesis'in window&&typeof SpeechSynthesisUtterance!=='undefined';
function stopSpeaking(){stopRecorded();if(hasSpeech())try{window.speechSynthesis.cancel()}catch{}}
function selectedVoice(){
  if(!hasSpeech())return null;
  const voices=window.speechSynthesis.getVoices();
  const wanted=voiceSettings.locale.toLowerCase(), exact=voices.filter(v=>v.lang.toLowerCase().replace('_','-')===wanted);
  const regional=exact.length?exact:voices.filter(v=>v.lang.toLowerCase().replace('_','-').startsWith(wanted.slice(0,2)));
  return regional.sort((a,b)=>{
    const quality=v=>/premium|enhanced|siri|natural|neural/i.test(v.name)?2:v.localService?1:0;
    return quality(b)-quality(a);
  })[0]||null;
}
function voiceControlUI(){
  if(!voiceToggle||!accentSelect||!voicePreview)return;
  const supported=true;
  voiceToggle.disabled=!supported;
  voiceToggle.setAttribute('aria-pressed',String(voiceSettings.enabled));
  voiceToggle.textContent=voiceSettings.enabled?'🔊 Narration on':'🔈 Narration off';
  voiceToggle.setAttribute('aria-label',voiceSettings.enabled?'Turn spoken questions off':'Turn spoken questions on');
  accentSelect.value=voiceSettings.locale;
  accentSelect.disabled=!supported;
  voicePreview.disabled=!supported||!voiceSettings.enabled;
}
function rememberVoice(){try{localStorage.setItem(VOICE_PREF,JSON.stringify(voiceSettings))}catch{};voiceControlUI()}
function narrate(text,force=false){
  if(!voiceSettings.enabled&&!force)return;
  if(voiceSettings.locale==='en-GB'){stopSpeaking();playRecorded(text);return}
  if(!hasSpeech())return;
  stopSpeaking();
  const utter=new SpeechSynthesisUtterance(text);
  const v=selectedVoice();
  utter.lang=voiceSettings.locale;
  if(v){utter.voice=v;utter.lang=v.lang}
  utter.rate=.96;utter.pitch=1;utter.volume=1;
  utter.onerror=e=>{if(e.error!=='canceled'&&e.error!=='interrupted')announceVoice('Narration is unavailable on this device. You can keep playing with sound off.')};
  try{window.speechSynthesis.speak(utter)}catch{announceVoice('Narration is not available in this browser.')}
}
voiceToggle?.addEventListener('click',()=>{
  voiceSettings.enabled=!voiceSettings.enabled;
  if(!voiceSettings.enabled)stopSpeaking();
  rememberVoice();
  announceVoice(voiceSettings.enabled?'Narration on. You can listen to each question.':'Narration off.');
});
accentSelect?.addEventListener('change',()=>{
  voiceSettings.locale=accentSelect.value==='en-AU'?'en-AU':'en-GB';
  stopSpeaking();rememberVoice();
  announceVoice(voiceSettings.locale==='en-AU'?'Australian voice selected.':'British voice selected.');
  if(voiceSettings.enabled)narrate('Welcome to the Curious Case Club. Every clue is a chance to discover something new.');
});
voicePreview?.addEventListener('click',()=>narrate('Welcome to the Curious Case Club. Every clue is a chance to discover something new.'));
if(hasSpeech())window.speechSynthesis.addEventListener?.('voiceschanged',voiceControlUI);
voiceControlUI();
const save=()=>{data.current=current;try{localStorage.setItem(STORE,JSON.stringify(data))}catch{}};
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const secs=s=>Math.floor(Math.max(0,s)/60)+':'+String(Math.floor(Math.max(0,s)%60)).padStart(2,'0');
function elapsed(){return current?Math.max(0,Math.floor((Date.now()-current.startedAt)/1000)):0}
function qElapsed(id){return num(current?.seconds?.[id])+(current?.openedId===id?Math.max(0,(Date.now()-current.openedAt)/1000):0)}
function flushTime(){if(!current)return;if(current.openedId){current.seconds[current.openedId]=Math.round(qElapsed(current.openedId)*10)/10};current.openedId=null;current.openedAt=null;save()}
function setActiveQuestion(){if(!current)return;const id=(current.questions||Q[current.module])[current.index].id;if(current.openedId!==id){flushTime();current.openedId=id;current.openedAt=Date.now();save()}}
function completed(q){return current.answers[q.id]!==undefined}
function stat(){const qs=(current.questions||Q[current.module]);return {done:qs.filter(completed).length,total:qs.length,flagged:qs.filter(q=>current.flags[q.id]).length}}
function nudge(){document.getElementById('announce').textContent='';}
function navHighlight(){nav.forEach(b=>b.classList.toggle('active',b.dataset.nav===route))}
function paintGrid(v,q){const cells=v.cols*v.rows;let painted=current?.paint?.[q.id]||[];return '<div class="grid-visual" style="grid-template-columns:repeat('+v.cols+',1fr)" role="group" aria-label="'+(q.kind==='paint'?'Tap to shade squares':'Fraction diagram')+'">'+Array.from({length:cells},(_,i)=>{const shaded=v.interactive?painted.includes(i):i<v.shaded;return v.interactive?'<button type="button" class="cell paint '+(shaded?'shaded':'')+'" data-cell="'+i+'" aria-pressed="'+shaded+'" aria-label="Square '+(i+1)+'"></button>':'<span class="cell '+(shaded?'shaded':'')+'" aria-hidden="true"></span>'}).join('')+'</div>'}
function diagram(q){const v=q.visual;if(!v)return '';let body='';if(v.type==='grid')body=paintGrid(v,q);if(v.type==='series')body='<div class="tokens">'+v.values.map(x=>'<span class="tag purple">'+esc(x)+'</span> ').join('')+'</div>';if(v.type==='table')body='<table class="table-visual"><thead><tr>'+v.heads.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+v.rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';if(v.type==='tokens')body='<div class="tokens" aria-label="'+esc(v.label||'')+'">'+Array.from({length:v.count},()=>v.emoji).join('')+'</div>';return '<div class="visual">'+body+'</div>'}
function currentAnswer(q){return current.answers[q.id]}
function isRight(q,answer){return q.kind==='paint'?Number(answer)===q.target:Number(answer)===q.correct}
function renderHome(){
route='home';navHighlight(); const latest=data.history.at(-1);
root.innerHTML='<div class="eyebrow">WELCOME BACK, DETECTIVE</div><section class="intro"><div><h1>Every great detective starts with a question.</h1><p class="lead">Solve little mysteries, learn new math tricks, and practice finding your pace for test day.</p><button class="btn-primary" data-start="diagnostic">Open the detective checkup →</button></div><img src="../art/characters/jo.svg" alt="Jo, your detective guide"></section>'+
(current?'<div class="callout"><b>Case in progress:</b> '+esc(M[current.module].name)+' <button class="btn-soft" data-resume>Continue where you left off →</button></div>':'')+
'<div class="section-row"><h2>Choose a training case</h2><span class="support">Practice at your own pace</span></div><div class="cards">'+Object.entries(M).map(([key,m])=>'<article class="module"><div class="big-icon">'+m.symbol+'</div><h3>'+esc(m.name)+'</h3><p>'+esc(m.intro)+'</p><div class="module-meta">'+esc(m.label)+'</div><button data-start="'+key+'">Start case →</button></article>').join('')+'</div>'+
'<p class="footer-small">Progress stays on this device. These are original practice questions, not an official ISEE score predictor.'+(latest?' Last finished: '+esc(M[latest.module].short)+'.':'')+'</p>';
root.focus({preventScroll:true})
}
function start(key){stopSpeaking();if(!M[key])return;if(current && !confirm('Start a new case? Your unfinished case will be replaced. Completed results will stay saved.'))return;
let questions;
if(key==='repair'){
 const recent=[...data.history].reverse().find(r=>(r.questions||Q[r.module]||[]).some(q=>{const answer=r.answers[q.id];return answer===undefined||!isRight(q,answer)||r.wrongs?.[q.id]!==undefined}));
 if(!recent){renderDashboard();announceVoice('Finish an activity first to review your clues.');return}
 questions=(recent.questions||Q[recent.module]||[]).filter(q=>{const answer=recent.answers[q.id];return answer===undefined||!isRight(q,answer)||recent.wrongs?.[q.id]!==undefined}).map(q=>({...q}));
}else{questions=buildQuestions(key,data.history.filter(r=>r.module===key).length)}
current={module:key,questions,index:0,startedAt:Date.now(),answers:{},paint:{},wrongs:{},flags:{},hints:{},seconds:{},openedId:null,openedAt:null,feedback:{}};save();renderRound();window.scrollTo(0,0)}
function resume(){if(current)renderRound();else renderHome()}
function renderRound(){
if(!current){renderHome();return} route=current.module;navHighlight();const qs=(current.questions||Q[current.module]),q=qs[current.index],m=M[current.module];
if(m.timed&&elapsed()>=m.limit){finish(true);return}
setActiveQuestion();const s=stat(),answer=currentAnswer(q),wrong=current.wrongs?.[q.id],revealed=m.feedback==='immediate'&&(answer!==undefined||wrong!==undefined),correct=answer!==undefined&&isRight(q,answer),remaining=m.timed?m.limit-elapsed():0;
root.innerHTML='<div class="eyebrow">'+esc(m.name)+'</div><div class="round"><div class="round-top"><span class="tag">'+(current.index+1)+' OF '+qs.length+' CLUES</span><span class="support">'+s.done+' answered · '+s.flagged+' pinned</span><span class="timer" id="time-readout">'+(m.timed?'Time left '+secs(remaining):'Take your time')+'</span></div>'+
'<div class="meter" aria-hidden="true">'+qs.map((x,i)=>'<span class="'+(current.flags[x.id]?'pinned':completed(x)?'done':i===current.index?'now':'')+'"></span>').join('')+'</div>'+
'<div class="question-layout"><section><span class="tag purple">'+esc(q.skill)+'</span><h2 class="question-text">'+esc(q.stem)+'</h2>'+diagram(q)+'</section><section aria-label="Answer choices">'+
(q.kind==='choice'?'<div class="answer-grid">'+q.options.map((value,i)=>'<button data-answer="'+i+'" class="answer '+(answer===i?'selected':'')+(correct&&i===q.correct?' correct':'')+(wrong===i&&!correct?' incorrect':'')+'" '+(correct?'disabled':'')+'><small>'+letters[i]+'.</small> '+esc(value)+'</button>').join('')+'</div>':
'<p class="support">Tap squares to color them. You can change your selection before checking.</p><p class="tag">Shaded: <strong id="paint-count">'+(current.paint[q.id]||[]).length+'</strong> of '+(q.visual.cols*q.visual.rows)+'</p><div style="margin-top:18px"><button data-check-paint '+(correct?'disabled':'')+'>Check the shaded spaces</button></div>')+
(revealed?'<div class="feedback '+(correct?'':'error')+'" role="status"><b>'+(correct?'Clue solved!':'Not quite yet. Try again!')+'</b><p>'+esc(correct?q.explain:'Try a new approach. '+q.hint)+'</p></div>':'')+
(current.hints[q.id]?'<div class="hint"><b>Detective hint</b><p>'+esc(q.hint)+'</p></div>':'')+
'<div class="actions"><div class="action-group"><button class="btn-soft" data-flag aria-pressed="'+!!current.flags[q.id]+'">'+(current.flags[q.id]?'★ Pinned':'☆ Pin for later')+'</button><button class="btn-quiet" data-hint '+(m.feedback==='deferred'?'disabled title="Hints are available in learning labs"':'')+'>Need a hint?</button><button class="btn-quiet" data-read aria-label="Read current question aloud">🔊 Listen to question</button></div><div class="action-group"><button data-prev '+(current.index===0?'disabled':'')+'>← Back</button><button class="btn-primary" data-next>'+(current.index===qs.length-1?'Review / Finish':'Next clue →')+'</button></div></div></section></div>'+
'<div class="map-list" aria-label="Jump to a question">'+qs.map((x,i)=>'<button data-jump="'+i+'" aria-label="Question '+(i+1)+(current.flags[x.id]?', pinned':'')+'" class="'+(i===current.index?'current ':'')+(current.flags[x.id]?'flagged ':'')+(completed(x)?'answered':'')+'">'+(i+1)+(current.flags[x.id]?' ★':'')+'</button>').join('')+'</div></div><p class="footer-small">'+(m.timed?'Practice pacing: solve, pin, return. The section timer runs while you play.':'Learning mode: work carefully. Using hints is okay.')+'</p>';
tick();root.focus({preventScroll:true})
}
function changeIndex(index){if(!current)return;stopSpeaking();flushTime();current.index=index;save();renderRound();window.scrollTo({top:0,behavior:'instant'})}
function choose(i){const q=(current.questions||Q[current.module])[current.index];if(completed(q)||q.kind!=='choice')return;if(M[current.module].feedback==='immediate'&&!isRight(q,i)){if(current.wrongs[q.id]===undefined)current.wrongs[q.id]=i;save();renderRound();return}current.answers[q.id]=i;save();renderRound()}
function toggleCell(i){const q=(current.questions||Q[current.module])[current.index];if(q.kind!=='paint'||completed(q))return;const cells=q.visual.cols*q.visual.rows;if(i<0||i>=cells)return;const set=new Set(current.paint[q.id]||[]);if(set.has(i))set.delete(i);else set.add(i);current.paint[q.id]=[...set];save();const el=root.querySelector('[data-cell="'+i+'"]');el?.classList.toggle('shaded',set.has(i));el?.setAttribute('aria-pressed',String(set.has(i)));const count=root.querySelector('#paint-count');if(count)count.textContent=set.size}
function checkPaint(){const q=(current.questions||Q[current.module])[current.index];if(q.kind!=='paint'||completed(q))return;const count=(current.paint[q.id]||[]).length;if(!isRight(q,count)){if(current.wrongs[q.id]===undefined)current.wrongs[q.id]=count;save();renderRound();return}current.answers[q.id]=count;save();renderRound()}
function finish(auto=false){if(!current)return;stopSpeaking();flushTime();const qs=(current.questions||Q[current.module]),answered=qs.filter(completed),correct=answered.filter(q=>isRight(q,current.answers[q.id])).length,record={module:current.module,questions:qs,finishedAt:Date.now(),duration:elapsed(),total:qs.length,correct,answered:answered.length,flags:{...current.flags},answers:{...current.answers},hints:{...current.hints},wrongs:{...current.wrongs},seconds:{...current.seconds},auto};
data.history.push(record);data.history=data.history.slice(-40);current=null;save();renderResult(record)}
function reviewOrFinish(){if(!current)return;const s=stat();root.innerHTML='<div class="eyebrow">REVIEW YOUR CASE</div><div class="round"><h1>Ready to close the case?</h1><p class="lead">'+s.done+' of '+s.total+' questions answered. '+s.flagged+' pinned for later.</p>'+
(s.done<s.total?'<div class="callout">You have '+(s.total-s.done)+' unanswered questions. You can go back and try them, or submit your case as it is.</div>':'<div class="callout">Every clue has an answer. You can still revisit anything you pinned before finishing.</div>')+
'<div class="map-list">'+(current.questions||Q[current.module]).map((q,i)=>'<button data-jump="'+i+'" class="'+(completed(q)?'answered ':'')+(current.flags[q.id]?'flagged':'')+'">'+(i+1)+(current.flags[q.id]?' ★':'')+'</button>').join('')+'</div><div class="actions"><button data-resume>← Keep solving</button><button class="btn-primary" data-finish>Finish and review →</button></div></div>';root.focus({preventScroll:true})}
function renderResult(r){
 route='dashboard';navHighlight();
 const qs=r.questions||Q[r.module]||[];
 const wrong=qs.filter(q=>r.answers[q.id]===undefined||!isRight(q,r.answers[q.id])||r.wrongs?.[q.id]!==undefined);
 const firstCorrect=qs.length-wrong.length;
 const details=qs.map((q,i)=>{
  const a=r.answers[q.id],w=r.wrongs?.[q.id],right=a!==undefined&&isRight(q,a),firstRight=right&&w===undefined;
  const mine=w!==undefined?(q.kind==='paint'?w+' squares shaded':q.options[w]):a===undefined?'No answer':q.kind==='paint'?a+' squares shaded':q.options[a];
  const answer=q.kind==='paint'?q.target+' squares shaded':q.options[q.correct];
  return '<details class="review-item '+(firstRight?'review-right':'review-wrong')+'" '+(!firstRight?'open':'')+'><summary><span class="review-marker">'+(firstRight?'✓':'!')+'</span><span><b>Question '+(i+1)+'</b> · '+esc(q.skill)+'<small>'+(a===undefined?'Unanswered':firstRight?'Correct first try':right?'Solved after retry':'Needs review')+'</small></span></summary><div class="review-body"><p class="review-question">'+esc(q.stem)+'</p><div class="review-answers"><div><span>Your first answer</span><strong>'+esc(mine)+'</strong></div><div><span>Correct answer</span><strong>'+esc(answer)+'</strong></div></div><div class="review-explain"><b>How to solve it</b><p>'+esc(q.explain)+'</p></div><p class="support">Time: '+secs(num(r.seconds?.[q.id]))+(r.hints?.[q.id]?' · Used a hint':'')+'</p></div></details>';
 }).join('');
 root.innerHTML='<div class="eyebrow">CASE CLOSED</div><div class="intro"><div><h1>'+(r.auto?'Time is up, detective!':'Good investigating!')+'</h1><p>See what you got wrong and learn a new way to solve it.</p><button class="btn-primary" data-start="'+r.module+'">Try a new round ↗</button></div><img src="../art/characters/pip.svg" alt="Pip cheering"></div>'+
 '<div class="results"><div class="stat"><strong>'+r.correct+'/'+r.total+'</strong><span>Eventually correct</span></div><div class="stat"><strong>'+firstCorrect+'/'+r.total+'</strong><span>Correct first try</span></div><div class="stat"><strong>'+secs(r.duration)+'</strong><span>Time used</span></div></div>'+
 '<div class="round"><div class="section-row"><h2>Review your clues</h2>'+(wrong.length?'<button class="btn-primary" data-repair>Practise missed clues →</button>':'')+'</div><p>'+wrong.length+' question'+(wrong.length===1?'':'s')+' to revisit. Missed questions are expanded below.</p><div class="review-list">'+details+'</div></div>'+
 '<div class="actions"><button data-nav="dashboard">Parent progress report</button><button data-nav="home">Back to clubhouse</button></div>';
 root.focus({preventScroll:true})
}
function renderDashboard(){route='dashboard';navHighlight();const hs=data.history,records=hs.flatMap(r=>(r.questions||Q[r.module]||[]).map(q=>({q,r,correct:r.answers[q.id]!==undefined&&isRight(q,r.answers[q.id])&&r.wrongs?.[q.id]===undefined,answered:r.answers[q.id]!==undefined,seconds:num(r.seconds[q.id]),hint:!!r.hints[q.id]}))),names=[...new Set(records.map(x=>x.q.skill))];
const avg=records.filter(x=>x.answered);const rate=avg.length?Math.round(100*avg.filter(x=>x.correct).length/avg.length):0;const med=avg.map(x=>x.seconds).sort((a,b)=>a-b);const median=med.length?(med.length%2?med[Math.floor(med.length/2)]:(med[med.length/2-1]+med[med.length/2])/2):0;
root.innerHTML='<div class="eyebrow">PRIVATE CASE REPORT</div><div class="page-title"><h1>Detective progress</h1><p class="lead">A parent-facing look at what is improving and where a little more support helps. All records are saved only in this browser.</p></div>'+
(!hs.length?'<div class="empty"><h2>No finished cases yet</h2><p>Complete the detective checkup to see strengths, accuracy, and question timing here.</p><button data-start="diagnostic">Start the checkup</button></div>':
'<div class="results"><div class="stat"><strong>'+hs.length+'</strong><span>Completed rounds</span></div><div class="stat"><strong>'+rate+'%</strong><span>First-attempt accuracy of answered questions</span></div><div class="stat"><strong>'+secs(median)+'</strong><span>Median question time</span></div></div>'+
'<div class="round"><h2>Accuracy by skill</h2><p class="support">Small samples are directional only. A diagnostic score cannot predict an ISEE result.</p>'+names.map(name=>{const xs=records.filter(x=>x.q.skill===name),done=xs.filter(x=>x.answered),good=done.filter(x=>x.correct).length,pct=done.length?Math.round(100*good/done.length):0;return '<div class="skill-row"><div class="section-row"><span>'+esc(name)+'</span><span>'+good+'/'+xs.length+' correct'+(done.length<xs.length?' · '+(xs.length-done.length)+' skipped':'')+'</span></div><div class="bar"><span style="width:'+pct+'%"></span></div></div>'}).join('')+'</div>'+
'<div class="round" style="margin-top:18px"><h2>Recent cases</h2><table class="report-table"><thead><tr><th>Case</th><th>Correct</th><th>Time</th><th>Date</th></tr></thead><tbody>'+hs.slice(-10).reverse().map(r=>'<tr><td>'+esc(M[r.module].short)+'</td><td>'+r.correct+'/'+r.total+'</td><td>'+secs(r.duration)+'</td><td>'+new Date(r.finishedAt).toLocaleDateString()+'</td></tr>').join('')+'</tbody></table></div>')+
'<div class="callout"><b>Suggested next step:</b> '+(!hs.length?'Start with the untimed checkup.':rate<70?'Repeat a guided visual lab, then try one short sprint.':'Try a timed sprint and review any pinned questions afterward.')+'</div>'+
'<div class="actions"><button data-repair>Practice missed clues</button><button data-last-result>Review latest score</button><a class="game-link" href="../bakery/">Bake a Mystery Cake ↗</a></div><button class="btn-quiet" data-reset-history>Clear saved progress on this device</button><p class="footer-small">No account, name, or external analytics. To view progress on another device, data must be transferred separately.</p>';root.focus({preventScroll:true})
}
function tick(){if(!current||!M[current.module].timed)return;const el=document.getElementById('time-readout');if(!el)return;const remaining=M[current.module].limit-elapsed();if(remaining<=0){finish(true);return};el.textContent='Time left '+secs(remaining);el.classList.toggle('warning',remaining<60)}
function navigate(to){if(to==='home'){renderHome();return}if(to==='dashboard'){renderDashboard();return}if(M[to]){if(current&&current.module===to)renderRound();else start(to)}}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
if(b.dataset.start){start(b.dataset.start);return}if(b.hasAttribute('data-repair')){start('repair');return}if(b.hasAttribute('data-last-result')){const last=data.history.at(-1);if(last)renderResult(last);return}if(b.hasAttribute('data-resume')){resume();return}
if(b.dataset.nav){navigate(b.dataset.nav);return}
if(b.dataset.answer!==undefined){choose(Number(b.dataset.answer));return}
if(b.dataset.cell!==undefined){toggleCell(Number(b.dataset.cell));return}
if(b.hasAttribute('data-check-paint')){checkPaint();return}
if(b.hasAttribute('data-hint')&&current){current.hints[(current.questions||Q[current.module])[current.index].id]=true;save();renderRound();return}
if(b.hasAttribute('data-flag')&&current){const id=(current.questions||Q[current.module])[current.index].id;current.flags[id]=!current.flags[id];save();renderRound();return}
if(b.hasAttribute('data-next')&&current){if(current.index===(current.questions||Q[current.module]).length-1)reviewOrFinish();else changeIndex(current.index+1);return}
if(b.hasAttribute('data-prev')&&current){changeIndex(Math.max(0,current.index-1));return}
if(b.dataset.jump!==undefined&&current){changeIndex(Number(b.dataset.jump));return}
if(b.hasAttribute('data-finish')){finish();return}
if(b.hasAttribute('data-reset-history')){if(confirm('Clear all completed training history and the unfinished case from this device?')){data={history:[],current:null};current=null;save();renderDashboard()}return}
if(b.hasAttribute('data-read')&&current){const q=(current.questions||Q[current.module])[current.index];if(!voiceSettings.enabled){announceVoice('Narration is off. Turn it on in the top bar to hear this question.');return}narrate(q.stem+(q.kind==='choice'?' Options: '+q.options.join('. '):''));return}
});
window.addEventListener('keydown',e=>{if(!current||e.altKey||e.ctrlKey||e.metaKey)return;if(/^[1-4]$/.test(e.key)&&!e.target.matches('button,input,textarea')){const q=(current.questions||Q[current.module])[current.index];if(q.kind==='choice')choose(Number(e.key)-1)}});
window.addEventListener('pagehide',()=>{flushTime();stopSpeaking()});
clock=setInterval(tick,500);
renderHome();
})();