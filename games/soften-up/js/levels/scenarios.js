import {line,poly,oval,tree,bench,stall,crate,duck} from '../render.js';
import {foliage,fence,planter,flowerPatch,bicycle,umbrella,building,wheelbarrow,wateringCan,paving,steam} from '../scenery.js';
import {ctx as g} from '../canvas.js';
import {paper,ink,sage} from '../constants.js';

const scenarios = [
 {name:'The Busy Café',intro:'The café is busy. Talk to people and notice what is getting in their way.',skills:['Active listening','Clear communication','Adaptability'],people:[
 {x:260,y:325,name:'Sam',cue:'Sam is trying to explain an order, but keeps getting interrupted.',choices:['Finish the sentence for Sam','Let Sam finish and repeat the order back','Guess what Sam wants'],correct:1,feedback:'Active listening: reflecting back what you heard reduces misunderstandings.',target:[355,280]},
 {x:570,y:395,name:'Jo',task:'orders',cue:'Ready drinks and unfinished orders are mixed together. Can you make the pickup area clear?',choices:['Explain where completed orders are placed','Tell Jo to work faster','Assume Jo will figure it out'],correct:0,feedback:'Clear communication: specific directions help people coordinate.',target:[650,310]},
 {x:785,y:455,name:'Lee',cue:'The outdoor seating is suddenly unavailable.',choices:['Keep the original seating plan','Blame the weather','Ask what guests need and reorganize seating'],correct:2,feedback:'Adaptability: adjust the plan when circumstances change.',target:[780,310]}]},
 {name:'The Community Garden',intro:'The garden needs attention. Discover what each neighbor needs.',skills:['Collaboration','Constructive feedback','Conflict resolution'],people:[
 {x:240,y:375,name:'Ari',cue:'Ari has seeds, but cannot prepare the garden bed alone.',choices:['Tell Ari to finish alone','Ask what help is needed and share the work','Take the seeds without asking'],correct:1,feedback:'Collaboration: agree on roles and combine resources.',target:[340,320]},
 {x:520,y:420,name:'Kim',cue:'Kim watered the seedlings too heavily and looks discouraged.',choices:['Point out the mistake in front of everyone','Say nothing','Privately explain what happened and suggest a gentler watering method'],correct:2,feedback:'Constructive feedback: be specific, kind and actionable.',target:[600,320]},
 {x:775,y:360,name:'Ren',cue:'Two gardeners want to use the same plot.',choices:['Ask each what they need and explore a shared solution','Choose a winner immediately','Avoid the conversation'],correct:0,feedback:'Conflict resolution: understand interests before proposing a solution.',target:[730,470]}]}
];
function label(t,x,y,size=13){g.font=size+'px Georgia';g.fillStyle=ink;g.textAlign='center';g.fillText(t,x,y);}
function bed(x,y){oval(x+10,y+12,92,23,'#302f2912',null);poly([[x-85,y],[x+50,y-42],[x+85,y-12],[x-50,y+30]],'#d9dac5');poly([[x-85,y],[x-50,y+30],[x-50,y+42],[x-85,y+12]],'#c8c0a9');poly([[x-50,y+30],[x+85,y-12],[x+85,y],[x-50,y+42]],'#e7ddc6');for(let i=0;i<5;i++){let a=x-50+i*26,b=y-i*7;line([[a-7,b-10],[a,b],[a+7,b-12]],'#617257',2);oval(a-5,b-8,5,3,sage,ink,.7);oval(a+5,b-10,5,3,sage,ink,.7);}}
function table(x,y){oval(x+8,y+16,42,12,'#302f2915',null);line([[x-23,y],[x-23,y+30]],ink,2);line([[x+23,y],[x+23,y+30]],ink,2);oval(x,y,39,20,'#e7dcc5',ink);oval(x-8,y-4,7,5,paper,ink,1);oval(x+12,y+4,6,4,paper,ink,1);}
function dog(x,y){oval(x,y+9,26,7,'#302f2912',null);g.save();g.translate(x,y);g.beginPath();g.moveTo(-20,-5);g.quadraticCurveTo(-28,-15,-33,-11);g.quadraticCurveTo(-26,-3,-20,1);g.bezierCurveTo(-16,9,7,8,14,0);g.lineTo(18,-9);g.quadraticCurveTo(25,-17,32,-9);g.lineTo(38,-5);g.lineTo(33,0);g.lineTo(23,0);g.lineTo(18,13);g.lineTo(13,13);g.lineTo(12,4);g.lineTo(-12,4);g.lineTo(-15,13);g.lineTo(-20,13);g.closePath();g.fillStyle='#e9dfc7';g.fill();g.strokeStyle=ink;g.lineWidth=1.4;g.stroke();oval(28,-8,1,1,ink,null);oval(20,-9,4,7,'#bba78b',ink,1);g.restore();}
export function makeLevel(index){
 const d=scenarios[index];
 return {NAME:d.name,INTRO_HINT:d.intro,SKILLS:d.skills,SPOTS:[],depthProps:[{x:12,y:195,s:1.1},{x:988,y:165,s:1.2},{x:8,y:680,s:1.55},{x:990,y:680,s:1.55}],
 createRoster(){return [...d.people.map((p,i)=>({...p,id:i,home:[p.x,p.y],role:'scenario',phase:i*2,walk:0})),...[[80,340],[170,505],[410,350],[475,585],[700,545],[910,375],[880,585],[100,200],[610,165]].map(([x,y],i)=>({id:i+3,x,y,home:[x,y],role:'wander',walk:0,phase:i*2}))];},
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
 inviteAction(p,state){return {type:'none',text:p.cue||'They seem content.'};},
 interaction(p,state){return p.id<3&&!state.done[p.id]?p:null;},
 checkPuzzles(){},checkExtras(){},tryInteractAt(){return false;},
 hintText(state){let i=state.done.findIndex(v=>!v);return i<0?'All three conversations completed.':d.people[i].name+': '+d.people[i].cue;}
 };
}
export const cafe=makeLevel(0);
export const garden=makeLevel(1);
