import {chapters} from './chapter-data.js?v=6.5.1';
import {line,poly,oval,stall,bench,crate,tree} from '../render.js?v=6.5.1';
import {building,umbrella,planter,flowerPatch,fence,paving,bicycle,wheelbarrow,wateringCan} from '../scenery.js?v=6.5.1';
import {ctx as g} from '../canvas.js?v=6.5.1';
import {paper,ink,sage} from '../constants.js?v=6.5.1';
const slots=[[105,270],[300,270],[500,270],[700,270],[895,270],[105,490],[300,490],[500,490],[700,490],[895,490],[105,610],[300,610],[500,610],[700,610],[895,610],[205,380],[400,380],[600,380],[800,380]];
const label=(t,x,y,size=13)=>{g.font=size+'px Georgia';g.fillStyle=ink;g.textAlign='center';g.fillText(t,x,y);};
const names={parcel:['Noticeboard','Seed shelf','Parcel desk','Note table'],rain:['Shelter','Tea table','Umbrella rack','Path sign','Game shelf','Noticeboard'],beach:['Snack stand','Lifeguard station','Queue sign','Towel patch','Sandcastles','Family A','Family B','Umbrella area','Bins','Safety board'],market:['Supply table','Tea stall','Produce stall','Craft stall','Noticeboard','Open pitch'],workshop:['Plan table','Wood rack','Paint table','Tool bench','Supply shelf','Delivery area'],fair:['Delivery area','Quiet corner','Tea stall','Queue sign','Welcome desk','Flower stall','Noticeboard','Music stage','Supply table','Bins']};
const propSlots=[[105,195],[300,195],[500,195],[700,195],[895,195],[105,420],[300,420],[500,420],[700,420],[895,420]];
function propsFor(d){return names[d.id].map((name,i)=>({name,x:propSlots[i][0],y:propSlots[i][1]}));}
function drawProp(p,theme,active,done){
 const {x,y,name}=p;
 if(name.includes('stall')||name==='Snack stand')stall(x,y,false,false);
 else if(name==='Lifeguard station'){
  poly([[x-40,y-70],[x+35,y-78],[x+35,y-20],[x-40,y-12]],'#e5d4b9');
  poly([[x-48,y-75],[x+30,y-90],[x+49,y-76],[x-30,y-58]],'#c5cdaa');
  line([[x-30,y-12],[x-30,y+16],[x-14,y+16],[x-14,y-14]],ink,2);
  oval(x+19,y-47,10,10,'#f8f5e9','#ae7658',3);
 }else if(name==='Shelter'||name==='Umbrella area')umbrella(x,y,1.05);
 else if(name==='Sandcastles'){
  for(const k of [-30,22]){poly([[x+k-18,y],[x+k-18,y-29],[x+k-10,y-29],[x+k-10,y-22],[x+k,y-22],[x+k,y-29],[x+k+10,y-29],[x+k+10,y]],'#e0c69a');}
  if(done)line([[x-20,y-8],[x+8,y-17],[x+30,y-8]],'#9a805b',3);
 }else if(name.includes('board')||name.includes('sign')){
  poly([[x-39,y-48],[x+38,y-50],[x+36,y-10],[x-38,y-8]],'#e8d9b9');
  line([[x-29,y-9],[x-29,y+13],[x+27,y+13],[x+27,y-10]],ink,2);
  for(let i=0;i<3;i++)line([[x-24,y-39+i*9],[x+20-i*3,y-40+i*9]],'#8d806a',1);
 }else if(name==='Towel patch')poly([[x-52,y-15],[x+25,y-30],[x+50,y-5],[x-25,y+12]],'#d5bda0');
 else if(name==='Bins'){for(const k of [-22,22]){poly([[x+k-14,y-30],[x+k+13,y-30],[x+k+10,y],[x+k-10,y]],k<0?'#b7c2a0':'#d9c4a3');line([[x+k-17,y-30],[x+k+16,y-30]],ink,2);}}
 else if(name==='Quiet corner')bench(x,y);
 else if(name==='Music stage'){poly([[x-57,y-24],[x+30,y-43],[x+58,y-12],[x-30,y+7]],'#dec9a8');line([[x-45,y-30],[x-45,y-80],[x+40,y-78],[x+40,y-25]],ink,2);label('♫',x,y-42,26);}
 else if(name==='Family A'||name==='Family B')umbrella(x,y,.8);
 else if(name==='Open pitch')oval(x,y,55,23,'#e4e5d0','#a4aa92',1);
 else{crate(x-24,y,false);crate(x+27,y-6,false);if(name.includes('table')||name.includes('desk')||name.includes('bench')){poly([[x-56,y-28],[x+33,y-41],[x+57,y-18],[x-30,y-3]],'#e3d3b7');line([[x-30,y-3],[x-30,y+15],[x+52,y-17],[x+52,y+2]],ink,1.5);}}
 label(name,x,y+32,13);
 if(active){g.save();g.setLineDash([5,4]);oval(x,y+8,64,29,null,'#788965',2.3);g.restore();oval(x,y-83,13,11,paper,'#788965',1.5);label('↓',x,y-79,15);}
}
export function activeStep(state,d){const a=state.extras?.quest;if(!a)return null;return d.tasks[a.id]?.steps[a.step]||null;}
export function makeChapter(d){
 const props=propsFor(d);
 const people=d.tasks.map((t,i)=>({...t,id:i,x:slots[i][0],y:slots[i][1],role:'quest',home:slots[i],walk:0,phase:i*1.7}));
 const extraNames=['Neighbor','Visitor','Friend','Pickle’s walker'];
 const extras=slots.slice(d.tasks.length,Math.min(slots.length,d.tasks.length+4)).map(([x,y],i)=>({id:d.tasks.length+i,name:extraNames[i],x,y,home:[x,y],role:'friend',walk:0,phase:i*2}));
 const getTarget=(name,state)=>props.find(p=>p.name===name)||state.people.find(p=>p.name===name);
 function advance(name,state,solve,hud){
  const a=state.extras.quest;if(!a)return false;
  const t=d.tasks[a.id],step=t.steps[a.step];if(!step||step[0]!==name)return false;
  (state.extras.changes??={})[name]=(state.extras.changes?.[name]||0)+1;
  state.extras.guideTarget=false;
  a.step++;
  if(a.step===t.steps.length){state.extras.quest=null;solve(a.id,state.player.x,state.player.y,t.reply);}
  else hud('Next: '+t.steps[a.step][1]+' · '+t.steps[a.step][0]);
  return true;
 }
 return {id:d.id,NAME:d.name,INTRO_HINT:d.intro,END:d.end,SKILLS:d.tasks.map(t=>t.skill),spawn:[450,560],chapter:d,
 createRoster:()=>[...people,...extras].map(p=>({...p})),
 postSolveTarget(p,done){if(d.id==='beach'&&done[1]&&p.role==='friend'){return {x:130+(p.id-d.tasks.length)*43,y:335,speed:65};}return null;},checkPuzzles(){},checkExtras(){},
 getTarget(name,state){return getTarget(name,state);},
 available(state,i){return !state.done[i]&&d.tasks[i].requires.every(k=>state.done[k]);},
 begin(p,state,hud){if(!this.available(state,p.id))return false;state.extras.guideTarget=false;state.extras.quest={id:p.id,step:0};hud('Next: '+p.steps[0][1]+' · '+p.steps[0][0]);return true;},
 interaction(p,state){if(p.role!=='quest'||state.done[p.id])return null;if(state.extras.quest)return null;if(!this.available(state,p.id))return null;return {...p,task:'quest'};},
 questInteract(point,state,solve,hud){
  const step=activeStep(state,d);if(!step)return false;
  const target=getTarget(step[0],state);if(!target)return false;
  if(Math.hypot(point.x-target.x,point.y-target.y+12)<72)return advance(step[0],state,solve,hud);
  return false;
 },
 inviteAction(p,state){const a=state.extras.quest;if(a)return {type:'none',text:'Next: '+d.tasks[a.id].steps[a.step][1]+' · '+d.tasks[a.id].steps[a.step][0]};if(p.role==='quest'&&!state.done[p.id])return {type:'none',text:p.name+': Let’s finish a few other jobs first.'};return {type:'none',text:p.role==='quest'?p.reply:'A neighbor smiles and waves.'};},
 tryInteractAt(){return false;},
 hintText(state){const step=activeStep(state,d);if(step)return step[1]+' · '+step[0];const i=d.tasks.findIndex((t,i)=>this.available(state,i));return i<0?'All discoveries made.':'Find '+d.tasks[i].name+' and ask how you can help.';},
 hintTarget(state){const step=activeStep(state,d);if(step)return getTarget(step[0],state);return state.people.find(p=>p.role==='quest'&&this.available(state,p.id));},
 scenery(state){
 g.fillStyle=paper;g.fillRect(0,0,1000,680);
 if(d.theme==='beach'){
  g.fillStyle='#e9dfc7';g.fillRect(0,0,1000,680);g.fillStyle='#cbdad3';g.fillRect(0,0,1000,105);
  for(let i=0;i<4;i++){g.beginPath();g.moveTo(0,70+i*11);for(let x=0;x<=1000;x+=20)g.lineTo(x,70+i*11+Math.sin(x*.025+state.clock*.4+i)*4);g.strokeStyle='#f8f5e9';g.lineWidth=2;g.stroke();}
 }else{g.fillStyle='#e4e6d3';g.fillRect(0,0,1000,105);g.fillRect(0,650,1000,30);fence(15,88,28,35,0);for(const x of [35,965])tree(x,105,.8);}
 if(d.theme==='market'||d.theme==='parcel'||d.theme==='workshop')paving(0,310,1000,45);
 if(d.theme==='rain'){for(let i=0;i<32;i++){const x=(i*137)%1000,y=100+(i*71)%530;line([[x,y],[x-4,y+10]],'#a4b5ac66',1);}}
 if(d.theme==='fair'){line([[50,80],[250,104],[500,80],[750,104],[950,80]],ink,1);for(let i=0;i<22;i++){const x=55+i*41,y=86+Math.sin(i)*10;poly([[x,y],[x+17,y],[x+8,y+16]],i%2?sage:'#d7b59b');}}
 for(let i=0;i<100;i++){const x=(i*137)%1000,y=110+(i*83)%540;line([[x,y],[x+3,y-2]],'#918a7555',.8);}
 const step=activeStep(state,d);
 for(const p of props)drawProp(p,d.theme,state.extras.guideTarget&&step?.[0]===p.name,Boolean(state.extras.changes?.[p.name]));
 if(d.id==='beach'){
  const snack=props.find(p=>p.name==='Snack stand'),sand=props.find(p=>p.name==='Towel patch'),station=props.find(p=>p.name==='Lifeguard station');
  if(!state.done[5])for(let i=0;i<6;i++){const x=sand.x-60+i*23,y=sand.y+54+(i%2)*13;poly([[x,y],[x+8,y-4],[x+11,y+4],[x+2,y+7]],i%2?'#d5bda0':'#f8f5e9');}
  if(state.done[0]){oval(station.x+44,station.y+8,14,7,'#c6ad79',ink,1);poly([[station.x+36,station.y-6],[station.x+46,station.y-6],[station.x+46,station.y+6],[station.x+36,station.y+6]],paper);}
  if(state.done[1])label('Order here · Pickup →',snack.x,snack.y+49,11);
 }
 for(const p of props){if(state.extras.changes?.[p.name]){for(let i=0;i<Math.min(3,state.extras.changes[p.name]);i++)oval(p.x-16+i*12,p.y+5,4,3,sage,ink,.6);}}
 for(const p of state.people){if(p.role!=='quest')continue;const active=state.extras.guideTarget&&step?.[0]===p.name;const available=this.available(state,p.id);if(active||available||state.done[p.id]){oval(p.x,p.y-49,13,10,paper,'#788965',1.3);label(active?'↓':state.done[p.id]?'✓':'?',p.x,p.y-45,14);}}
 }
 };
}
export const newLevels=chapters.map(makeChapter);
