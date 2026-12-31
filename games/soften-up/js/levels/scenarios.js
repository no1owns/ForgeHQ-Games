import {line,poly,oval,tree,bench,stall,crate,duck} from '../render.js?v=6.10';
import {foliage,fence,planter,flowerPatch,bicycle,umbrella,building,wheelbarrow,wateringCan,paving,steam} from '../scenery.js?v=6.10';
import {ctx as g} from '../canvas.js?v=6.10';
import {paper,ink,sage} from '../constants.js?v=6.10';

const scenarios = [
 {name:'The Busy Café',intro:'The picnic crowd has come for tea. Jo could use a hand before the kettle gives up!',skills:['Active listening','Clear communication','Adaptability'],people:[
 {x:265,y:310,name:'Sam',cue:'I only wanted tea. Two sugars, no milk. Somehow we’ve got to talking about soup.',choices:['Let me guess. Coffee?','Tea, two sugars, no milk. Did I get that right?','We’re busy. Tell me later.'],correct:1,feedback:'Sam: Two sugars, no milk. You remembered! Thanks for listening.',target:[290,330]},
 {x:625,y:300,name:'Jo',task:'orders',cue:'I had a system. Then the customers arrived! Can you sort the ready drinks from the ones I’m still making?',choices:['Explain where completed orders are placed','Tell Jo to work faster','Assume Jo will figure it out'],correct:0,feedback:'Clear communication: specific directions help people coordinate.',target:[625,275]},
 {x:790,y:410,name:'Lee',cue:'Oh dear. That table is soaking wet. Where shall we sit now?',choices:['Let’s sit at the wet table anyway.','Well, that’s the weather’s fault.','Let’s find everyone a dry seat.'],correct:2,feedback:'Lee: A dry seat and good company. That will do nicely.',target:[830,335]}]},
 {name:'The Community Garden',intro:'Mabel is growing flowers for the next picnic. Everyone has a different plan.',skills:['Collaboration','Constructive feedback','Conflict resolution'],people:[
 {x:240,y:330,name:'Sam',cue:'I brought the seeds, but this bag of soil weighs more than my bicycle. Could we share the work?',choices:['Tell Sam to finish alone','I’ll help with the soil. You bring the seeds.','Take the seeds without asking'],correct:1,feedback:'Sam: Much easier with two pairs of hands. I owe you a cup of tea.',target:[300,330]},
 {x:515,y:420,name:'Pip',cue:'I gave the seedlings a REALLY big drink. They don’t look happy. What should I do?',choices:['Point out the mistake in front of everyone','Say nothing','Let’s try a little water at a time, Pip.'],correct:2,feedback:'Pip: A little water at a time. I think I’ve got it!',target:[555,400]},
 {x:775,y:340,name:'Mabel',cue:'I want tomatoes. My neighbor wants flowers. Surely this little patch has room for both?',choices:['Could we plant tomatoes and flowers together?','Choose a winner immediately','Avoid the conversation'],correct:0,feedback:'Mabel: Tomatoes AND flowers. The bees will be delighted.',target:[790,390]}]}
];
function label(t,x,y,size=13){g.font=size+'px Georgia';g.fillStyle=ink;g.textAlign='center';g.fillText(t,x,y);}
function bed(x,y){
 oval(x+10,y+12,92,23,'#302f2912',null);
 poly([[x-85,y],[x+50,y-42],[x+85,y-12],[x-50,y+30]],'#e2dfc8');
 poly([[x-85,y],[x-50,y+30],[x-50,y+42],[x-85,y+12]],'#c8c0a9');
 poly([[x-50,y+30],[x+85,y-12],[x+85,y],[x-50,y+42]],'#e7ddc6');
 line([[x-45,y+34],[x+15,y+16],[x+80,y-4]],'#786f5d',.8);
 for(let i=0;i<7;i++){
  const a=x-60+i*20,b=y-4-i*5+(i%2)*13,h=10+(i*7+Math.round(x))%10;
  g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a-3,b-h*.5,a+1,b-h);g.strokeStyle=ink;g.lineWidth=1.15;g.stroke();
  for(const k of [-1,1]){
   g.beginPath();g.moveTo(a,b-h*.4);g.quadraticCurveTo(a+k*13,b-h*1.2,a+k*10,b-h*.8);g.quadraticCurveTo(a+k*6,b-h*.25,a,b-h*.4);
   g.fillStyle='#b9c3a0';g.fill();g.strokeStyle=ink;g.lineWidth=.7;g.stroke();
  }
  line([[a-9,b+3],[a-3,b+2]],'#847961',.6);
 }
}
function table(x,y){oval(x+8,y+16,42,12,'#302f2915',null);line([[x-23,y],[x-23,y+30]],ink,2);line([[x+23,y],[x+23,y+30]],ink,2);oval(x,y,39,20,'#e7dcc5',ink);oval(x-8,y-4,7,5,paper,ink,1);oval(x+12,y+4,6,4,paper,ink,1);}
function dog(x,y){
 oval(x,y+9,29,7,'#302f2912',null);g.save();g.translate(x,y);
 // Near and far legs, shoulder and hip, tapered muzzle, folded ear.
 line([[-13,-2],[-12,7],[-16,13],[-10,13]],'#8d806a',1.5);
 line([[13,-3],[17,8],[15,13],[21,13]],'#8d806a',1.5);
 g.beginPath();g.moveTo(-22,-7);g.quadraticCurveTo(-31,-17,-37,-11);g.quadraticCurveTo(-31,-8,-24,-1);
 g.bezierCurveTo(-24,4,-19,10,-14,8);g.quadraticCurveTo(-11,8,-10,12);g.lineTo(-4,12);g.quadraticCurveTo(-5,8,-4,4);
 g.bezierCurveTo(1,8,9,9,13,5);g.quadraticCurveTo(14,8,14,13);g.lineTo(20,13);g.quadraticCurveTo(19,8,22,0);
 g.quadraticCurveTo(25,-4,29,-5);g.lineTo(39,-6);g.lineTo(39,-11);g.lineTo(31,-13);
 g.quadraticCurveTo(26,-21,19,-18);g.quadraticCurveTo(14,-17,10,-8);
 g.bezierCurveTo(0,-15,-16,-14,-22,-7);g.closePath();g.fillStyle='#e9dfc7';g.fill();g.strokeStyle=ink;g.lineWidth=1.4;g.stroke();
 g.beginPath();g.moveTo(19,-16);g.quadraticCurveTo(10,-15,16,-3);g.quadraticCurveTo(25,-4,23,-14);g.fillStyle='#bba78b';g.fill();g.stroke();
 oval(29,-13,1.3,1.3,ink,null);oval(38,-10,1.8,1.4,ink,null);
 line([[32,-6],[36,-7]],ink,.6);line([[-17,-5],[-13,-7],[-10,-5]],'#9b8a72',.8);g.restore();
}
export function makeLevel(index){
 const d=scenarios[index];
 return {NAME:d.name,INTRO_HINT:d.intro,SKILLS:d.skills,SPOTS:[],spawn:index===0?[455,375]:[465,350],depthProps:[{x:12,y:195,s:1.1},{x:988,y:165,s:1.2},{x:8,y:680,s:1.55},{x:990,y:680,s:1.55}],
 createRoster(){return [...d.people.map((p,i)=>({...p,id:i,home:[p.x,p.y],role:'scenario',phase:i*2,walk:0})),...(index===0?[[155,290,'Mabel'],[365,310,'Pip'],[690,335,'Customer'],[690,385,'Customer'],[520,455,'Guest'],[905,320,'Guest'],[420,540,'Walker']]:[[175,320,'Jo'],[390,310,'Neighbor'],[670,330,'Neighbor'],[850,395,'Neighbor'],[235,540,'Gardener'],[470,550,'Walker'],[725,570,'Walker']]).map(([x,y,name],i)=>({id:i+3,x,y,name,home:[x,y],role:'friend',walk:0,phase:i*2}))];},
 postSolveTarget(p,done){return p.id<3&&done[p.id]?{x:p.target[0],y:p.target[1],speed:70}:null;},
 scenery(state){g.fillStyle=paper;g.fillRect(0,0,1000,680);
 g.beginPath();g.moveTo(0,540);g.bezierCurveTo(310,470,650,530,1000,480);g.strokeStyle='#dfd7c6';g.lineWidth=75;g.stroke();g.strokeStyle='#f1ecdf';g.lineWidth=69;g.stroke();
 for(let i=0;i<140;i++){let x=(i*137)%997,y=(i*83)%675;line([[x,y],[x+3,y-4],[x+6,y]],'#a5a08d66',.8);}
 if(index===0){
  paving(0,130,1000,390);paving(0,580,1000,100);
  building(45,145,260,115);building(330,145,300,115);building(660,145,270,115);
  label('THE CORNER CAFÉ',480,24,19);
  stall(340,225,false,false);stall(690,225,false,false);label('COFFEE',340,167);label('PICKUP',690,167);
  for(const [x,y] of [[110,255],[465,265],[875,265],[360,435],[650,465],[70,635],[420,630],[850,630]]){table(x,y);steam(x-8,y-12,state.clock);}
  for(const [x,y,k] of [[70,405,.85],[940,450,.9],[265,620,.85],[700,635,.8]])umbrella(x,y,k);
  for(const [x,y] of [[15,175],[570,205],[985,220],[180,550],[800,560]])planter(x,y);
  for(const [x,y] of [[90,185],[975,365],[530,620]])bicycle(x,y,.85);
  fence(30,570,5,30,0);fence(820,570,6,30,0);
  if(!state.done[2]){oval(650,465,32,13,'#a5b8af66',null);for(let i=0;i<4;i++)line([[635+i*10,455],[631+i*10,461]],'#82978c',1);label('Wet table',650,493,11);}
  if(!state.done[1]){for(let i=0;i<5;i++){const x=665+i*12,y=210+(i%2)*6;poly([[x-4,y-7],[x+4,y-7],[x+3,y+2],[x-3,y+2]],i%2?paper:'#dfc9a5');}label('Which is ready?',690,251,11);}
  if(state.done[1]){
   for(let i=0;i<3;i++){const x=674+i*15,y=207-i*3;poly([[x-5,y-8],[x+5,y-8],[x+4,y+1],[x-4,y+1]],paper);oval(x,y-8,5,2,'#d6c4a6',ink,.8);}
   g.font='bold 10px system-ui';g.fillStyle='#566647';g.textAlign='center';g.fillText('READY ✓',690,248);
  }
 }else{
  g.fillStyle='#e5e7d4';g.fillRect(0,0,1000,135);g.fillRect(0,590,1000,90);
  fence(20,125,28,36,0);
  building(65,132,160,82,'shed');building(790,128,150,78,'shed');
  label('COMMUNITY GARDEN',500,64,20);
  g.beginPath();g.moveTo(460,140);g.bezierCurveTo(420,265,620,370,470,620);g.strokeStyle='#d8cbb5';g.lineWidth=43;g.stroke();g.strokeStyle='#f0e8d8';g.lineWidth=39;g.stroke();
  for(const [x,y] of [[170,225],[380,225],[620,225],[835,225],[105,490],[340,485],[620,520],[870,510],[270,625],[750,630]])bed(x,y);
  for(const [x,y] of [[70,165],[940,175],[140,560],[870,600]]){crate(x,y,false);wateringCan(x+35,y+10);}
  wheelbarrow(65,370);wheelbarrow(910,435);
  bench(110,440);bench(930,310);
  for(const [x,y] of [[25,290],[975,345],[65,625],[490,665],[940,660],[530,105]])flowerPatch(x,y,1.1);
  for(const [x,y] of [[20,100],[980,110],[50,580],[950,570]])foliage(x,y,1.15);
 }
 dog(110+Math.sin(state.clock*.3)*45,570); 
 for(const p of state.people.filter(p=>p.id<3)){if(!state.done[p.id]){oval(p.x,p.y-49,12,9,paper,ink,1);label('?',p.x,p.y-45,12);}else{oval(p.x,p.y-49,12,9,sage,ink,1);label('✓',p.x,p.y-45,12);}}
 },
 inviteAction(p,state){const lines={Mabel:'Mabel: A cup of tea makes almost anything better.',Pip:'Pip: Is that Pickle over there?',Jo:'Jo: No spilled tea today. A personal record!'};return {type:'none',text:p.id<3?(state.done[p.id]?p.feedback:p.cue):(lines[p.name]||'A neighbor enjoying the day.')};},
 interaction(p,state){return p.id<3&&!state.done[p.id]?p:null;},
 checkPuzzles(){},checkExtras(){},tryInteractAt(){return false;},
 hintText(state){let i=state.done.findIndex(v=>!v);return i<0?'All three conversations completed.':d.people[i].name+': '+d.people[i].cue;}
 };
}
export const cafe=makeLevel(0);
export const garden=makeLevel(1);

