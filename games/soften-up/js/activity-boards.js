// Hands-on activity boards: authored scenario-specific sorting, matching,
 // and sequencing puzzles. Touch select/place and mouse drag/drop share validation.
export const boards={
 'The Gathering:100':{title:'Set the picnic',mode:'match',items:[['Cup','Drinks'],['Plate','Food'],['Spoon','Drinks'],['Napkin','Food']],zones:['Food','Drinks']},
 'The Gathering:101':{title:'Welcome everyone',mode:'sequence',items:['Find a free seat','Meet the visitor','Introduce a neighbor']},
 'The Busy Café:100':{title:'Prepare a water tray',mode:'match',items:[['Clean glass','Tray'],['Water jug','Tray'],['Used cup','Wash up'],['Dirty spoon','Wash up']],zones:['Tray','Wash up']},
 'The Busy Café:101':{title:'Match the order tickets',mode:'match',items:[['Tea · Sam','Sam'],['Cocoa · Pip','Pip'],['Coffee · Lee','Lee']],zones:['Lee','Sam','Pip']},
 'The Community Garden:100':{title:'Prepare the garden bed',mode:'sequence',items:['Loosen the soil','Plant the seeds','Water gently']},
 'The Community Garden:101':{title:'Share the watering jobs',mode:'match',items:[['Dry seedlings','Water gently'],['Damp seedlings','Leave for now'],['Dry tomatoes','Water gently']],zones:['Water gently','Leave for now']},
 'The Community Garden:102':{title:'Share the harvest',mode:'match',items:[['Two ripe tomatoes','Share basket'],['Green tomato','Keep growing'],['Ripe tomato','Share basket'],['Small green tomato','Keep growing']],zones:['Share basket','Keep growing']},
 'The Lost Parcel:2':{title:'Match the clues',mode:'match',items:[['Leaf symbol','Garden'],['Blue ribbon','Courier'],['Seed order','Garden']],zones:['Courier','Garden','Café']},
 'The Lost Parcel:3':{title:'Deliver the parcel',mode:'sequence',items:['Confirm the recipient','Check the label','Hand over the parcel']},
 'The Rainy Afternoon:1':{title:'Pack the tea table',mode:'match',items:[['Cups','Shelter'],['Teapot','Shelter'],['Wet cloth','Drying rack'],['Soggy napkins','Drying rack']],zones:['Shelter','Drying rack']},
 'The Rainy Afternoon:4':{title:'Prepare a rainy-day gathering',mode:'match',items:[['Tea','Refreshments'],['Cocoa','Refreshments'],['Cards','Games'],['Dominoes','Games']],zones:['Games','Refreshments']},
 'Beach Day:0':{title:'Pack Kai’s lunch',mode:'match',items:[['Sandwich','Lunch bag'],['Water bottle','Lunch bag'],['Ice cream wrapper','Bin'],['Empty cup','Bin']],zones:['Lunch bag','Bin']},
 'Beach Day:1':{title:'Serve the beach snack stand',mode:'match',items:[['Lemonade','Pip'],['Sandwich','Mabel'],['Water bottle','Sam'],['Fruit cup','Pip'],['Tea','Mabel'],['Snack bar','Sam']],zones:['Pip','Mabel','Sam'],orders:{Pip:'Lemonade + fruit cup',Mabel:'Sandwich + tea',Sam:'Water + snack bar'}},
 'Beach Day:3':{title:'Make room on the sand',mode:'match',items:[['Family with a stroller','Wide space'],['Two friends with towels','Small space'],['Clear walkway','Keep open']],zones:['Small space','Keep open','Wide space']},
 'Beach Day:4':{title:'Build a sandcastle bridge',mode:'sequence',items:['Make two firm supports','Connect the supports','Smooth the bridge']},
 'Beach Day:5':{title:'Clean the beach',mode:'match',items:[['Plastic bottle','Recycling'],['Aluminum can','Recycling'],['Used tissue','Trash'],['Shell','Leave in nature'],['Food wrapper','Trash']],zones:['Trash','Leave in nature','Recycling']},
 'The Neighborhood Market:1':{title:'Share market space',mode:'match',items:[['Large produce baskets','Wide table'],['Small jewelry display','Small table'],['Visitor walkway','Keep open']],zones:['Small table','Wide table','Keep open']},
 'The Neighborhood Market:3':{title:'Share seedlings fairly',mode:'match',items:[['Seedling for first visitor','Visitor A'],['Seedling for second visitor','Visitor B'],['Extra seedling','Reserve']],zones:['Reserve','Visitor B','Visitor A']},
 'The Community Workshop:2':{title:'Match volunteers to jobs',mode:'match',items:[['Enjoys painting','Paint'],['Reads plans carefully','Check plan'],['Experienced assembler','Assembly']],zones:['Assembly','Paint','Check plan']},
 'The Community Workshop:5':{title:'Check the bench',mode:'sequence',items:['Check the assembly','Ask Sam for final approval','Arrange delivery']},
 'The Neighborhood Fair:4':{title:'Coordinate volunteers',mode:'match',items:[['Friendly greeter','Welcome'],['Musician','Stage'],['Experienced server','Tea stall'],['Patient listener','Quiet corner']],zones:['Stage','Quiet corner','Welcome','Tea stall']},
 'The Neighborhood Fair:6':{title:'Share the stage',mode:'match',items:[['Children’s choir · early','First slot'],['Band · later','Second slot'],['Sound check','Before both']],zones:['Second slot','Before both','First slot']}
};
export function boardFor(level,p){return boards[level.NAME+':'+p.id];}
// One board owns one drag. Dispose it whenever a conversation is replaced,
// closed, or a chapter resets. No body-level clone can outlive the activity.
let disposeActiveBoard=null;
export function closeBoard(){
 disposeActiveBoard?.();
 disposeActiveBoard=null;
 document.querySelectorAll('.drag-ghost').forEach(el=>el.remove());
}
export function openBoard(board,wrap,feedback,done,options={}){
 closeBoard();
 const placed=new Set((options.placed||[]).filter(i=>Number.isInteger(i)&&i>=0&&i<board.items.length));
 let selected=-1,drag=null,finished=false,disposed=false,ignoreClick=-1;
 const listeners=new AbortController(), signal=listeners.signal;
 const order=board.items.map((_,i)=>i).sort((a,b)=>((a*7+3)%11)-((b*7+3)%11));if(order.length>1&&order.every((v,i)=>v===i))order.reverse();
 const instructions=document.createElement('p');instructions.className='order-instruction';instructions.textContent=board.mode==='sequence'?'Build the plan in order.':'Drag each object to its destination, or select it and tap a destination.';
 const meter=document.createElement('div');meter.className='board-meter';const progress=document.createElement('progress');progress.max=board.items.length;progress.setAttribute('aria-label','Activity progress');const count=document.createElement('span');meter.append(progress,count);
 const source=document.createElement('div');source.className='physical-source';const zones=document.createElement('div');zones.className='physical-zones';wrap.replaceChildren(instructions,meter,source,zones);
 const say=s=>feedback.textContent=s;
 const name=i=>board.mode==='sequence'?board.items[i]:board.items[i][0];
 const art=i=>{const label=name(i).toLowerCase();let body;
  if(/tea|coffee|cocoa|latte|espresso|cup|glass|lemonade/.test(label))body='<path d="M8 17Q8 35 15 39H31Q38 35 38 17M38 19Q49 17 46 28Q44 33 36 31" fill="#f5e8cd" stroke="#514d3e" stroke-width="1.7"/><ellipse cx="23" cy="17" rx="15" ry="5" fill="#bd9975" stroke="#514d3e"/><ellipse cx="23" cy="40" rx="20" ry="4" fill="none" stroke="#a19479"/>';
  else if(/bottle|jug/.test(label))body='<path d="M19 5h13v9l7 9v21H12V23l7-9z" fill="#c4d6ca" stroke="#514d3e" stroke-width="1.6"/><path d="M18 28h16M18 33h16M19 6h13" stroke="#718a7f" stroke-width="1.8"/>';
  else if(/tomato|seedling|seed/.test(label))body='<path d="M25 17Q5 9 8 31Q12 47 25 43Q39 47 43 31Q45 13 25 17Z" fill="'+(/green|seed/.test(label)?'#a7b28e':'#c98265')+'" stroke="#514d3e" stroke-width="1.6"/><path d="M25 19l-9-7 9 3 8-8-3 10 10-1" fill="#788965" stroke="#514d3e"/>';
  else if(/sandwich|plate|napkin|cloth|wrapper|tissue|snack bar/.test(label))body='<path d="M7 35L23 10 44 35 26 43Z" fill="#e4c69a" stroke="#514d3e" stroke-width="1.6"/><path d="M9 32l17 5 16-6" stroke="#788965" stroke-width="3"/>';
  else body='<path d="M9 14L37 10 44 36 17 42Z" fill="#e2d2b5" stroke="#514d3e" stroke-width="1.6"/><path d="M16 20l18-3m-16 9 17-3m-15 9 11-2" stroke="#9a8a70" stroke-width="1.1"/>';
  return '<svg viewBox="0 0 52 48" aria-hidden="true">'+body+'</svg>';
 };
 function token(i,interactive){
  const b=document.createElement(interactive?'button':'span');b.className='physical-token'+(interactive?'':' placed');b.innerHTML=art(i);
  const t=document.createElement('span');t.textContent=name(i);b.append(t);
  if(options.status?.[i]){const status=document.createElement('small');status.textContent=options.status[i];b.append(status);}
  if(interactive){
   b.type='button';b.dataset.item=String(i);b.setAttribute('aria-pressed',String(selected===i));
   b.onclick=e=>{
    if(disposed||finished||drag)return;
    if(ignoreClick===i&&e.detail!==0){ignoreClick=-1;return;}
    if(board.mode==='sequence')choose(i);
    else{select(i);say('Now choose a destination.');}
   };
   if(board.mode!=='sequence'){
    b.onpointerdown=e=>{
     if(disposed||finished||drag||e.button!==0||e.isPrimary===false)return;
     ignoreClick=-1;
     drag={id:e.pointerId,i,x:e.clientX,y:e.clientY,el:b,ghost:null};
     // Touch has implicit capture; explicitly capture mouse when supported.
     // Document listeners also handle browsers that reject capture.
     try{b.setPointerCapture(e.pointerId);}catch{}
    };
    b.onlostpointercapture=e=>{if(drag?.id===e.pointerId&&drag.el===b)cancelDrag();};
   }
  }
  return b;
 }
 function select(i){
  selected=i;
  for(const el of source.querySelectorAll('[data-item]'))el.setAttribute('aria-pressed',String(Number(el.dataset.item)===i));
  zones.classList.toggle('has-selection',selected>=0);
 }
 function zoneAt(x,y){const z=document.elementFromPoint(x,y)?.closest('[data-zone]');return z&&zones.contains(z)?z:null;}
 function clearHighlights(){for(const z of zones.querySelectorAll('.drop-target'))z.classList.remove('drop-target');}
 function cancelDrag(){
  const d=drag;drag=null;
  clearHighlights();
  if(!d)return;
  if(d.ghost)ignoreClick=d.i;
  d.ghost?.remove();d.el.classList.remove('is-dragging');
  try{if(d.el.hasPointerCapture(d.id))d.el.releasePointerCapture(d.id);}catch{}
 }
 function choose(i,z){
  if(disposed||finished||placed.has(i)||!Number.isInteger(i)||i<0||i>=board.items.length)return;
  if(board.mode==='sequence'?i!==placed.size:board.items[i][1]!==z){
   say(board.mode==='sequence'?'Think about what needs to happen first.':'That object belongs somewhere else. Try another destination.');return;
  }
  cancelDrag();placed.add(i);selected=-1;options.onPlace?.(i,[...placed]);
  say('Nice work. '+placed.size+' of '+board.items.length+' done.');render();
  if(placed.size===board.items.length){
   finished=true;say(options.completeText||'All in place.');finishButton();
  }else{
   // Keyboard users can continue with the next item after the source reflows.
   source.querySelector('button')?.focus({preventScroll:true});
  }
 }
 function finishButton(){
  const b=document.createElement('button');b.className='board-finish';b.type='button';b.textContent='Continue';
  b.onclick=()=>{if(disposed)return;closeBoard();done();};wrap.append(b);b.focus({preventScroll:true});
 }
 function render(){
  cancelDrag();source.replaceChildren();zones.replaceChildren();
  progress.value=placed.size;count.textContent=placed.size+' / '+board.items.length;
  for(const i of order)if(!placed.has(i))source.append(token(i,true));
  if(!source.children.length){const p=document.createElement('p');p.textContent='Everything is in place.';source.append(p);}
  const labels=board.mode==='sequence'?['Your plan']:board.zones;
  for(const z of labels){
   const zone=document.createElement('div');zone.className='physical-zone';zone.dataset.zone=z;
   const heading=document.createElement('button');heading.type='button';heading.className='zone-label';heading.textContent=z;
   if(board.orders?.[z]){const order=document.createElement('small');order.textContent=board.orders[z];heading.append(order);}
   if(board.mode==='sequence')heading.disabled=true;
   else zone.onclick=()=>{if(drag)return;if(selected<0)say('Choose an object first.');else choose(selected,z);};
   zone.append(heading);
   const tray=document.createElement('div');tray.className='physical-tray';
   for(const i of placed)if(board.mode==='sequence'||board.items[i][1]===z){const b=token(i,false);b.dataset.placed=String(i);tray.append(b);}
   zone.append(tray);zones.append(zone);
  }
  select(selected);
 }
 function pointerMove(e){
  if(!drag||e.pointerId!==drag.id)return;
  if(e.pointerType==='mouse'&&e.buttons===0){cancelDrag();return;}
  const d=drag;
  if(!d.ghost&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>7){
   // Use a non-interactive representation, never a duplicate button.
   d.ghost=token(d.i,false);d.ghost.className='physical-token drag-ghost';
   d.ghost.setAttribute('aria-hidden','true');const rect=d.el.getBoundingClientRect();
   d.ghost.style.width=rect.width+'px';d.ghost.style.height=rect.height+'px';
   document.body.append(d.ghost);d.el.classList.add('is-dragging');select(d.i);
  }
  if(d.ghost){
   e.preventDefault();
   d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';
   const target=zoneAt(e.clientX,e.clientY);clearHighlights();target?.classList.add('drop-target');
  }
 }
 function pointerUp(e){
  if(!drag||e.pointerId!==drag.id)return;
  const d=drag,wasDragging=!!d.ghost||Math.hypot(e.clientX-d.x,e.clientY-d.y)>7;
  // Resolve the destination before releasing capture, then always clean up.
  const target=wasDragging?zoneAt(e.clientX,e.clientY):null;
  cancelDrag();
  if(!wasDragging)return; // Native click selects a tap or mouse click.
  ignoreClick=d.i;select(d.i);e.preventDefault();
  if(target)choose(d.i,target.dataset.zone);
  else say('Drop onto a destination, or tap a tray to place the selected object.');
 }
 function pointerCancel(e){if(drag?.id===e.pointerId)cancelDrag();}
 // Browsers may synthesize a click after a captured pointerup. Suppress only
 // that click; the next real press resets the guard and keyboard clicks pass.
 window.addEventListener('pointerdown',()=>{if(!drag)ignoreClick=-1;},{capture:true,signal});
 window.addEventListener('click',e=>{if(ignoreClick!==-1&&e.detail!==0&&wrap.contains(e.target)){ignoreClick=-1;e.preventDefault();e.stopImmediatePropagation();}},{capture:true,signal});
 window.addEventListener('pointermove',pointerMove,{capture:true,passive:false,signal});
 window.addEventListener('pointerup',pointerUp,{capture:true,signal});
 window.addEventListener('pointercancel',pointerCancel,{capture:true,signal});
 window.addEventListener('blur',cancelDrag,{signal});
 window.addEventListener('pagehide',cancelDrag,{signal});
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag){cancelDrag();say('Drag cancelled. Choose an object to try again.');}},{signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelDrag();},{signal});
 // A new board or any external DOM removal must also cancel an in-flight drag.
 const observer=new MutationObserver(()=>{if(!source.isConnected||wrap.closest('[hidden]'))closeBoard();});
 observer.observe(wrap,{childList:true});
 const panel=wrap.closest('#choice');if(panel)observer.observe(panel,{attributes:true,attributeFilter:['hidden']});
 disposeActiveBoard=()=>{disposed=true;listeners.abort();observer.disconnect();cancelDrag();};
 render();if(placed.size===board.items.length){finished=true;say(options.completeText||'All in place.');finishButton();}
}
