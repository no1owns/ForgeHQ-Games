// Original procedural soundscape. No downloads, samples or external services.
let ctx, master, music, timer, scene=0, step=0, enabled=false;
function init(){
 if(!ctx){
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
  music=ctx.createGain();music.gain.value=.38;music.connect(master);
 }
 return ctx;
}
function tone(hz,at,duration,volume,type='sine',bus=master){
 const o=ctx.createOscillator(),a=ctx.createGain();
 o.type=type;o.frequency.value=hz;o.connect(a);a.connect(bus);
 a.gain.setValueAtTime(.0001,at);a.gain.exponentialRampToValueAtTime(volume,at+Math.min(.07,duration*.2));
 a.gain.exponentialRampToValueAtTime(.0001,at+duration);o.start(at);o.stop(at+duration+.02);
}
const hz=n=>440*Math.pow(2,(n-69)/12);
const chords=[[48,55,60,64],[45,52,57,60],[53,60,65,69],[55,62,67,71]];
const patterns=[[0,2,1,3,2,1],[0,1,3,2,1,2],[0,2,3,1,2,3],[0,3,1,2,3,1],[2,1,0,2,1,0],[0,1,2,1,3,2],[0,2,3,2,1,3],[1,0,2,3,2,0],[0,2,1,3,1,2]];
function phrase(){
 if(!enabled||!ctx||ctx.state!=='running'||document.hidden)return;
 const now=ctx.currentTime+.03,c=chords[step%4],pattern=patterns[scene]||patterns[0];
 tone(hz(c[0]),now,3.7,.055,'sine',music);
 tone(hz(c[1]),now+.1,3.4,.027,'sine',music);
 pattern.forEach((n,i)=>{const t=now+i*.58;tone(hz(c[n]+12),t,1.25,.032,'sine',music);tone(hz(c[n]+24),t,.32,.004,'triangle',music);});
 // Small bird-like chirps in outdoor scenes; occasional cup-like tick in café.
 if(scene!==1){tone(1550,now+2.1,.10,.008,'sine',music);tone(1940,now+2.23,.12,.006,'sine',music);}
 else tone(1150,now+2.7,.07,.005,'triangle',music);
 if(scene===5){const n=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),data=n.getChannelData(0);let v=0;for(let i=0;i<data.length;i++){v=(v+Math.random()*.04-.02)*.98;data[i]=v;}const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=n;src.connect(gain);gain.connect(music);gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(.18,now+1.2);gain.gain.linearRampToValueAtTime(.001,now+3);src.start(now);}
 step++;
}
export function setScene(index){scene=index;step=0;}
export function setSound(on){
 enabled=on;
 if(timer){clearInterval(timer);timer=null;}
 try{
  if(!on&&!ctx)return;
  init();
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(on?.8:0,ctx.currentTime,.08);
  if(on){ctx.resume().then(()=>{if(enabled)phrase();}).catch(()=>{});timer=setInterval(phrase,4200);}
 }catch{}
}
export function effect(kind,on){
 if(!on)return;
 try{
  init();const t=ctx.currentTime;
  if(kind==='solve'){[60,64,67,72].forEach((n,i)=>tone(hz(n),t+i*.09,.45,.055));}
  else if(kind==='retry'){tone(220,t,.18,.035,'triangle');}
  else if(kind==='open'){tone(523,t,.13,.025);tone(659,t+.08,.20,.025);}
  else if(kind==='complete'){[60,64,67,72,76].forEach((n,i)=>tone(hz(n),t+i*.13,.85,.045));}
  else tone(440,t,.16,.025,'triangle');
 }catch{}
}
export function beep(on){effect('tap',on);}
document.addEventListener('visibilitychange',()=>{if(ctx){if(document.hidden)ctx.suspend().catch(()=>{});else if(enabled)ctx.resume().catch(()=>{});}});

// Short, original speech-like murmurs, not recorded or intelligible speech.
let voiceBus;
export function stopConversation(){if(voiceBus&&ctx){voiceBus.gain.cancelScheduledValues(ctx.currentTime);voiceBus.gain.setTargetAtTime(0,ctx.currentTime,.035);voiceBus=null;}}
export function conversation(name,text,on){
 if(!on||!enabled||!text)return;
 try{
  init();stopConversation();const bus=ctx.createGain();bus.gain.value=.48;bus.connect(master);voiceBus=bus;
  const hash=[...String(name||'Neighbor')].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
  const count=Math.max(3,Math.min(8,Math.ceil(String(text).split(/\s+/).length/3)));
  const at=ctx.currentTime+.025,base=145+hash%105;
  for(let i=0;i<count;i++){
   const t=at+i*.14+(i>3?.07:0),dur=.09+(hash+i*17)%45/1000;
   tone(base*(1+Math.sin(i*1.8+hash)*.12),t,dur,.023,'triangle',bus);
   const n=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*dur),ctx.sampleRate),data=n.getChannelData(0);
   for(let j=0;j<data.length;j++)data[j]=(Math.random()*2-1)*Math.sin(Math.PI*j/data.length);
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
   src.buffer=n;filter.type='bandpass';filter.frequency.value=650+(hash+i*123)%650;filter.Q.value=.8;gain.gain.value=.035;
   src.connect(filter);filter.connect(gain);gain.connect(bus);src.start(t);
  }
  setTimeout(()=>{if(voiceBus===bus)voiceBus=null;try{bus.disconnect();}catch{}},1800);
 }catch{}
}
