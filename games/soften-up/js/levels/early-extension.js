// Extra tasks layered onto the original scenes without replacing their mechanics.
import {line,poly,oval,crate} from '../render.js?v=6.10';
import {ctx as g} from '../canvas.js?v=6.10';
import {paper,ink,sage} from '../constants.js?v=6.10';
const q=(name,x,y,skill,cue,steps,reply,requires)=>({name,x,y,skill,cue,steps,reply,requires});
const additions=[
 {props:[['Picnic blanket',485,600],['Noticeboard',195,470],['Tea stand',905,300]],tasks:[
 q('Ren',430,325,'Planning','Our picnic blanket needs a little attention. Could you check what’s missing?', [['Picnic blanket','Check the picnic supplies'],['Tea stand','Collect spare cups'],['Picnic blanket','Set out the cups']],'Ren: Everything is ready for our guests.',[1,2]),
 q('Lee',700,420,'Inclusion','Some neighbors still don’t know where the picnic is.',[['Noticeboard','Find the picnic announcement'],['Mabel','Ask where guests can sit'],['Ren','Share the welcome plan']],'Lee: No one has to feel left out.',[0,3])
 ]},
 {props:[['Pickup counter',690,225],['Dry table',875,265],['Water station',190,405],['Menu board',340,225]],tasks:[
 q('Mabel',190,350,'Empathy','A visitor wants water but doesn’t know where to ask.',[['Water station','Collect a glass of water'],['Dry table','Place the water on the visitor’s table']],'Mabel: A small kindness, a big smile.',[2]),
 q('Pip',405,370,'Organization','Now Jo has sorted the drinks, can we help people find their orders?', [['Menu board','Check the order list'],['Pickup counter','Set out the pickup sign'],['Jo','Tell Jo the counter is ready']],'Pip: Nobody needs to guess anymore!',[1,3])
 ]},
 {props:[['Seed tray',140,560],['Watering station',870,600],['Garden bed',620,520],['Tool shed',790,128]],tasks:[
 q('Jo',220,410,'Planning','We need seeds and tools for the next garden bed.',[['Seed tray','Choose the seeds'],['Tool shed','Collect a trowel'],['Garden bed','Prepare the bed']],'Jo: Ready for planting!',[0]),
 q('Ren',710,405,'Responsibility','The new seedlings need care after everyone leaves.',[['Watering station','Check the watering supplies'],['Pip','Agree on a watering routine'],['Garden bed','Leave a care note']],'Ren: A little care every day.',[1,3]),
 q('Lee',850,450,'Negotiation','Two neighbors want to harvest the first tomatoes. Can we agree on a plan?', [['Mabel','Ask what she needs'],['Ren','Ask what the other neighbor needs'],['Garden bed','Agree to share the harvest']],'Lee: Enough to share, and more to grow.',[2,4])
 ]}
];
const text=(s,x,y)=>{g.font='12px Georgia';g.fillStyle=ink;g.textAlign='center';g.fillText(s,x,y);};
export function extendLevel(base,index){
 const d=additions[index],offset=base.SKILLS.length;
 const available=(state,i)=>!state.done[i+offset]&&d.tasks[i].requires.every(n=>state.done[n]);
 const target=(name,state)=>{const p=d.props.find(p=>p[0]===name);return p?{name:p[0],x:p[1],y:p[2]}:state.people.find(p=>p.name===name&&p.questIndex!==undefined)||state.people.find(p=>p.name===name);};
 const step=state=>{const a=state.extras?.earlyQuest;return a?d.tasks[a.i].steps[a.step]:null;};
 return {...base,SKILLS:[...base.SKILLS,...d.tasks.map(t=>t.skill)],
 createRoster(){const people=base.createRoster().filter(p=>!d.tasks.some(t=>t.name===p.name&&p.role==='friend'));return [...people,...d.tasks.map((t,i)=>({...t,id:100+i,questIndex:i,role:'quest',home:[t.x,t.y],walk:0,phase:i*2}))];},
 interaction(p,state){if(p.questIndex===undefined)return state.extras.earlyQuest?null:base.interaction?.(p,state);return !state.extras.earlyQuest&&available(state,p.questIndex)?{...p,task:'quest'}:null;},
 begin(p,state,hud){if(!available(state,p.questIndex))return false;state.extras.guideTarget=false;state.extras.earlyQuest={i:p.questIndex,step:0};hud('Next: '+p.steps[0][1]+' · '+p.steps[0][0]);return true;},
 questInteract(point,state,solve,hud){const s=step(state);if(!s)return false;const t=target(s[0],state);if(!t||Math.hypot(point.x-t.x,point.y-t.y+12)>65)return false;const a=state.extras.earlyQuest,q=d.tasks[a.i];(state.extras.changes??={})[s[0]]=(state.extras.changes?.[s[0]]||0)+1;state.extras.guideTarget=false;a.step++;if(a.step===q.steps.length){delete state.extras.earlyQuest;solve(offset+a.i,t.x,t.y,q.reply);}else{const n=q.steps[a.step];hud('Next: '+n[1]+' · '+n[0]);}return true;},
 inviteAction(p,state){if(state.extras.earlyQuest){const s=step(state);return {type:'none',text:s[1]+' · '+s[0]};}if(p.questIndex===undefined)return base.inviteAction(p,state);return {type:'none',text:state.done[offset+p.questIndex]?p.reply:p.name+': Let’s finish the other jobs first.'};},
 hintTarget(state){const s=step(state);if(s)return target(s[0],state);const i=state.done.slice(0,offset).findIndex(v=>!v);if(i>=0){if(index===0)return i===0?state.people[0]:i===1?state.people.find(p=>[2,3].includes(p.id)&&!state.invited.includes(p.id))||{x:520,y:440}:{x:905,y:275};return state.people.find(p=>p.id===i);}return state.people.find(p=>p.questIndex!==undefined&&available(state,p.questIndex));},
 hintText(state){const s=step(state);if(s)return s[1]+' · '+s[0];if(state.done.slice(0,offset).some(v=>!v))return base.hintText(state);const i=d.tasks.findIndex((_,i)=>available(state,i));return i<0?'All discoveries made.':'Talk to '+d.tasks[i].name+'.';},
 scenery(state){base.scenery(state);if(index===2){const a=state.extras.earlyQuest;if(a?.i===0&&a.step===1){g.save();g.setLineDash([5,4]);oval(865,139,79,20,null,'#788965',2);g.restore();text('Tool shed · tap to enter',865,167);}}if(index===1){const water=state.extras.inventory?.includes('Water glass'),a=state.extras.earlyQuest;if(a?.i===0){const x=a.step===0?190:875,y=a.step===0?405:265;oval(x,y+12,45,22,null,'#788965',2);text(a.step===0?'Water station':water?'Place water here':'Visitor’s table',x,y+42);}if(state.done[offset]){oval(875,262,5,3,'#d4e3de',ink,.8);line([[870,262],[871,252],[879,252],[880,262]],ink,1);}}for(const [name,x,y] of d.props){if(state.extras.changes?.[name]){for(let i=0;i<Math.min(3,state.extras.changes[name]);i++)oval(x-12+i*11,y+6,4,3,sage,ink,.6);}}const s=step(state);for(const p of state.people.filter(p=>p.questIndex!==undefined)){if(available(state,p.questIndex)||state.done[offset+p.questIndex]){oval(p.x,p.y-49,12,10,paper,sage,1.5);text(state.done[offset+p.questIndex]?'✓':'?',p.x,p.y-45);}}if(s&&state.extras.guideTarget){const t=target(s[0],state);if(t){oval(t.x,t.y+8,43,19,null,'#788965',2);text(s[0],t.x,t.y+32);}}}
 };
}

