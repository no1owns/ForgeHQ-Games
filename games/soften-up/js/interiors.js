import {nearest} from './hit-targets.js?v=6.10';
// Enterable illustrated close-up rooms, shared inventory and physical handoffs.
const rooms={
 'The Gathering':[{name:'Tea stand',x:905,y:300,items:['Cup','Tea','Napkin']}],
 'The Busy Café':[{name:'Corner café',x:340,y:225,items:['Tea','Coffee','Cocoa','Water glass','Napkin']},{name:'Water station',x:190,y:405,items:['Water glass']}],
 'The Community Garden':[{name:'Tool shed',x:790,y:128,items:['Trowel','Watering can','Seeds','Gloves']},{name:'Seed tray',x:140,y:560,items:['Seeds','Seedling']}],
 'The Lost Parcel':[{name:'Parcel desk',x:500,y:195,items:['Parcel','Address label','Ribbon']}],
 'The Rainy Afternoon':[{name:'Shelter',x:105,y:195,items:['Tea','Cups','Cards','Umbrella']},{name:'Tea table',x:300,y:195,items:['Tea','Cups']}],
 'Beach Day':[{name:'Snack stand',x:105,y:195,items:['Sandwich','Water bottle','Lemonade','Fruit cup','Tea','Snack bar']}],
 'The Neighborhood Market':[{name:'Produce stall',x:500,y:195,items:['Tomatoes','Seedling','Basket']},{name:'Tea stall',x:300,y:195,items:['Cups','Tea']},{name:'Supply table',x:105,y:195,items:['Cups','Basket']}],
 'The Community Workshop':[{name:'Tool bench',x:700,y:195,items:['Hammer','Wood','Paint brush']},{name:'Wood rack',x:300,y:195,items:['Wood','Small board']},{name:'Supply shelf',x:895,y:195,items:['Wood','Small board']}],
 'The Neighborhood Fair':[{name:'Tea stall',x:500,y:195,items:['Tea','Cups','Sandwich']},{name:'Supply table',x:700,y:420,items:['Ribbon','Paper flags']}]
};
const deliveries={
 'Beach Day:0:0':{collect:['Sandwich','Water bottle'],room:'Snack stand'},
 'Beach Day:0:1':{give:['Sandwich','Water bottle'],recipient:'Kai'},
 'The Busy Café:100:0':{collect:['Water glass'],room:'Water station'},
 'The Busy Café:100:1':{give:['Water glass'],recipient:'the visitor'},
 'The Community Garden:100:0':{collect:['Seeds'],room:'Seed tray'},
 'The Community Garden:100:1':{collect:['Trowel'],room:'Tool shed'},
 'The Community Garden:100:2':{give:['Seeds','Trowel'],recipient:'the garden bed'},
 'The Lost Parcel:3:0':{collect:['Parcel'],room:'Parcel desk'},
 'The Lost Parcel:3:1':{give:['Parcel'],recipient:'Mabel'},
 'The Rainy Afternoon:1:0':{collect:['Cups'],room:'Tea table'},
 'The Rainy Afternoon:1:1':{give:['Cups'],recipient:'the shelter'},
 'The Neighborhood Market:0:0':{collect:['Cups'],room:'Supply table'},
 'The Neighborhood Market:0:1':{give:['Cups'],recipient:'Jo'},
 'The Community Workshop:3:1':{collect:['Wood'],room:'Supply shelf'},
 'The Community Workshop:3:2':{give:['Wood'],recipient:'the tool bench'},
 'The Gathering:100:1':{collect:['Cup'],room:'Tea stand'},
 'The Gathering:100:2':{give:['Cup'],recipient:'the picnic blanket'},
 'The Neighborhood Fair:5:0':{collect:['Ribbon'],room:'Supply table'},
 'The Neighborhood Fair:5:1':{give:['Ribbon'],recipient:'the music stage'}
};
export const roomList=level=>rooms[level.NAME]||[];
export function roomAt(level,p,scale=1){return nearest(p,roomList(level),scale);}
export function activeDelivery(level,state){const a=state.extras.quest||state.extras.earlyQuest;if(!a)return null;const id=state.extras.quest?a.id:100+a.i;return deliveries[level.NAME+':'+id+':'+a.step]||null;}
export const inventory=state=>state.extras.inventory??=[];
export function hasItems(state,items){return items.every(i=>inventory(state).includes(i));}
export function takeItem(state,item){const bag=inventory(state);if(bag.includes(item)||bag.length>=4)return false;bag.push(item);return true;}
export function giveItems(state,items){if(!hasItems(state,items))return false;for(const item of items)inventory(state).splice(inventory(state).indexOf(item),1);return true;}
export function itemArt(name){
 const s=name.toLowerCase();let a;
 if(/water glass/.test(s))a='<path d="M15 13Q30 10 46 13L40 49Q30 54 21 49Z" fill="#e8efea"/><path d="M18 29Q30 32 43 29L40 49Q30 53 21 49Z" fill="#c4d7d2"/><path d="M19 17l3 23m-1-26 3 21M25 47q7 2 13 0" fill="none" stroke-width=".7"/>';
 else if(/watering can/.test(s))a='<path d="M17 25C0 9 -5 42 17 42M42 28Q51 28 56 13L61 15Q56 35 44 40" fill="none" stroke-width="3"/><path d="M16 24Q31 18 44 24L43 47Q30 54 17 47Z" fill="#bdc9ad"/><path d="M22 22q-1-16 7-15t9 15M21 28l1 15m2-14 1 12" fill="none"/><path d="M55 12l8 3" stroke-width="4"/>';
 else if(/water bottle/.test(s))a='<path d="M20 8h14v9l7 10v24H13V27l7-10z" fill="#bdd0c4"/><path d="M18 32h18m-18 6h18" stroke="#849c8b"/>';
 else if(/tea|coffee|cocoa|lemonade|cup|glass/.test(s))a='<path d="M10 20q0 25 8 27h22q8-3 8-27M48 24q15-5 13 9q-2 9-15 8" fill="#f4e6ca"/><ellipse cx="29" cy="20" rx="19" ry="6" fill="'+(/lemonade/.test(s)?'#e2c777':'#b89b75')+'"/><path d="M7 49q23 7 45 0" fill="none"/>';
 else if(/sandwich|snack bar/.test(s))a='<path d="M8 38L32 10 57 37 32 51Z" fill="#e2c08e"/><path d="M10 38l22 8 23-9" stroke="#81936e" stroke-width="4"/><path d="M22 29l5-4m12 7 4-4" stroke="#a38860"/>';
 else if(/seedling/.test(s))a='<path d="M19 35l6 17h15l6-17z" fill="#d8c2a5"/><path d="M32 35Q31 20 35 9M32 24Q10 24 12 10Q30 8 32 24M33 17Q39 1 53 8Q51 22 33 17" fill="#a7b28e"/><path d="M17 15l12 7m8-6 10-5m-23 28 3 9" fill="none" stroke-width=".7"/>';
 else if(/seeds/.test(s))a='<path d="M14 12Q33 9 48 13L50 49Q33 53 13 49Z" fill="#f7f3e6"/><path d="M15 17q17 3 32-1M15 45q17 -3 34 0" fill="none"/><path d="M31 39Q28 27 37 22M31 32Q17 32 22 23Q34 23 31 32M33 28Q38 18 44 22Q44 30 33 28" fill="#a7b28e"/>';
 else if(/fruit|tomato/.test(s))a='<path d="M12 31q0-17 19-12q19-5 20 12q0 22-20 20q-19 2-19-20z" fill="#c98265"/><path d="M30 20l-9-8 9 4 9-7-3 10 10 1" fill="#91a17c"/>';
 else if(/wood|board/.test(s))a='<path d="M8 22L49 10 57 35 16 48Z" fill="#d8bc94"/><path d="M18 29l31-10m-26 18 29-9" stroke="#9d805a"/>';
 else if(/trowel/.test(s))a='<path d="M14 50q-5-4 0-9l18-20 5 5-18 23q-2 4-5 1" fill="#c5a17d"/><path d="M32 21Q31 11 49 4Q60 0 58 11Q55 29 39 30Z" fill="#e1e1d5"/><path d="M40 23l12-14m-9 17 11-13" stroke-width=".7" fill="none"/>';
 else if(/hammer|brush/.test(s))a='<path d="M13 48l27-30 5 5-26 30z" fill="#c5a17d"/><path d="M31 10l12-7 14 13-12 13z" fill="#b4b8ad"/>';
 else a='<path d="M9 18L46 10 57 28 20 38Z M9 18v24l11 11V38m0 15 37-11V28" fill="#e1ceb0"/><path d="M28 14l11 19v16" stroke="#85956f" stroke-width="3"/>';
 return '<svg viewBox="0 0 64 60" aria-hidden="true"><g stroke="#25231f" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+a+'</g></svg>';
}
let current=null;
const el=id=>document.getElementById(id);
export function closeRoom(){current=null;el('interior').hidden=true;}
export function renderBag(state,hud){const bag=inventory(state),wrap=el('inventory');wrap.replaceChildren();wrap.hidden=!bag.length;for(const name of bag){const b=document.createElement('button');b.className='bag-item';b.innerHTML=itemArt(name);const label=document.createElement('span');label.textContent=name;b.append(label);b.setAttribute('aria-label','Put away '+name);b.onclick=()=>{const rule=current?.rule; if(rule?.collect?.includes(name)){el('interior-feedback').textContent='Keep this item for your delivery.';return;}if(confirm('Put away '+name+'? You can collect it again.')){bag.splice(bag.indexOf(name),1);renderBag(state,hud);hud('Put away '+name+'.');}};wrap.append(b);}}
export function openRoom(room,level,state,hud,onCollect){
 const rule=activeDelivery(level,state);current={room,rule};const panel=el('interior'),shelf=el('interior-shelf'),tray=el('interior-tray');
 el('interior-name').textContent=room.name;panel.dataset.room=room.name;panel.hidden=false;
 const required=rule?.room===room.name?rule.collect:null;
 el('interior-note').textContent=required?'Collect '+required.join(' and ')+', then take them outside.':'Explore the shelves. Choose something to carry.';
 function refresh(){shelf.replaceChildren();tray.replaceChildren();for(const item of room.items){const b=document.createElement('button');b.className='shelf-item';b.innerHTML=itemArt(item);const t=document.createElement('span');t.textContent=item;b.append(t);b.disabled=inventory(state).includes(item);b.onclick=()=>{if(takeItem(state,item)){el('interior-feedback').textContent=item+' is on your tray.';renderBag(state,hud);hud();refresh();}else el('interior-feedback').textContent='Your tray is full. Put something away first.';};shelf.append(b);}
 for(const item of inventory(state)){const b=document.createElement('button');b.className='shelf-item';b.innerHTML=itemArt(item);const t=document.createElement('span');t.textContent=item;b.append(t);b.onclick=()=>{if(required?.includes(item)){el('interior-feedback').textContent='Keep this item for your delivery.';return;}inventory(state).splice(inventory(state).indexOf(item),1);renderBag(state,hud);hud();refresh();};tray.append(b);}
 el('interior-exit').textContent=required&&hasItems(state,required)?'Take these outside':'Return outside';
 }
 el('interior-feedback').textContent='';el('interior-exit').onclick=()=>{const ready=required&&hasItems(state,required);closeRoom();if(ready)onCollect();renderBag(state,hud);hud();};refresh();el('interior-exit').focus({preventScroll:true});
}
export function drawCarried(g,state){const bag=state.extras.inventory||[];if(!bag.length)return;g.save();g.translate(state.player.x,state.player.y);g.strokeStyle='#514d3e';g.lineWidth=1;g.fillStyle='#d4b891';g.beginPath();g.ellipse(15,1,12,5,0,0,Math.PI*2);g.fill();g.stroke();bag.slice(0,4).forEach((item,i)=>{const x=8+i*5,y=-4-(i%2)*3;if(/water|cup|tea|coffee|lemonade/i.test(item)){g.fillStyle='#e2e9d8';g.fillRect(x,y-6,4,8);g.strokeRect(x,y-6,4,8);}else{g.fillStyle='#dfbf8f';g.beginPath();g.moveTo(x,y);g.lineTo(x+3,y-5);g.lineTo(x+6,y);g.closePath();g.fill();g.stroke();}});g.restore();}

