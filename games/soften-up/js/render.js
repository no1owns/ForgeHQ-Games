// Generic ink-style drawing primitives and the per-frame draw loop. Prop
// shapes here (tree/bench/crate/stall) are reusable building blocks; WHERE
// they're placed, and the rest of a specific scene's layout, is level
// knowledge (see levels/gathering.js's scenery function).
import {drawCarried} from './interiors.js?v=6.8';
import { ctx as g } from './canvas.js?v=6.8';
import { W, H, ink, paper, sage, clay } from './constants.js?v=6.8';
import {view,scale} from './camera.js?v=6.8';
import { idleMotionScale } from './motion.js?v=6.8';

export function line(points, color = ink, width = 1.7) {
  g.beginPath();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
}

export function oval(x, y, rx, ry, fill = paper, stroke = ink, width = 1.6) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = width;
    g.stroke();
  }
}

export function poly(points, fill = paper, stroke = ink, width = 1.8) {
  g.beginPath();
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  if(stroke){g.strokeStyle = stroke;
  g.lineWidth = width;
  g.stroke();}
}

export function tree(x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  oval(12, 4, 35, 10, '#302f2914', null);
  poly([[-6, 0], [-9, -55], [0, -64], [7, -48], [6, 0]]);
  line([[-3, -4], [-5, -42], [-18, -58]]);
  line([[3, -17], [3, -43], [20, -62]]);
  g.beginPath();
  for (let i = 0; i <= 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const r = 1 + 0.12 * Math.sin(i * 2.7) + 0.07 * Math.cos(i * 4.1);
    const xx = Math.cos(a) * 43 * r;
    const yy = -70 + Math.sin(a) * 34 * r;
    i ? g.lineTo(xx, yy) : g.moveTo(xx, yy);
  }
  g.closePath();
  g.fillStyle = '#e4e6d5';
  g.fill();
  g.strokeStyle = ink;
  g.lineWidth = 2;
  g.stroke();
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4, r = 8 + (i % 6) * 5;
    const xx = Math.cos(a) * r, yy = -70 + Math.sin(a) * r * 0.75;
    line([[xx - 3, yy], [xx, yy + 4], [xx + 4, yy]], ink, 1);
  }
  // Interior hatching for canopy depth, closer to the approved title art's
  // density — a sparser ring of ticks nested inside the outer foliage edge.
  for (let i = 0; i < 14; i++) {
    const a = i * 2.9 + 0.6, r = 4 + (i % 4) * 4;
    const xx = Math.cos(a) * r, yy = -70 + Math.sin(a) * r * 0.7;
    line([[xx - 2, yy], [xx + 2, yy + 2.5]], '#4a4940aa', 0.9);
  }
  g.restore();
}

export function bench(x, y) {
  poly([[x - 48, y - 26], [x + 28, y - 43], [x + 43, y - 30], [x - 34, y - 12]]);
  poly([[x - 48, y - 45], [x + 28, y - 62], [x + 28, y - 43], [x - 48, y - 26]]);
  for (let i = 0; i < 3; i++) line([[x - 45, y - 41 + i * 5], [x + 26, y - 57 + i * 5]], ink, 1);
  line([[x - 34, y - 12], [x - 34, y + 6], [x - 39, y + 7]]);
  line([[x + 43, y - 30], [x + 43, y - 11], [x + 37, y - 10]]);
}

export function crate(x, y, solved) {
  const fill = solved ? sage : paper;
  poly([[x - 27, y - 18], [x + 4, y - 33], [x + 31, y - 18], [x, y - 3]], fill);
  poly([[x - 27, y - 18], [x, y - 3], [x, y + 28], [x - 27, y + 12]], fill);
  poly([[x, y - 3], [x + 31, y - 18], [x + 31, y + 12], [x, y + 28]], fill);
  line([[x - 23, y - 12], [x - 4, y + 20]]);
  line([[x + 4, y + 20], [x + 26, y - 12]]);
}

// A small swimming duck — purely decorative, autonomous (the level drives
// its position each frame; this just draws it at whatever point it's
// reached). `heading` in radians points the bill the way it's travelling.
export function duck(x,y,heading,bob){
 g.save();g.translate(x,y+bob);g.scale(Math.cos(heading)<0?-1:1,1);
 // A floating duck: tapered tail, broad breast, connected neck and folded wing.
 g.beginPath();g.moveTo(-22,-5);g.quadraticCurveTo(-15,-1,-12,-5);g.bezierCurveTo(-6,-9,3,-8,8,-5);g.quadraticCurveTo(11,-9,10,-15);g.bezierCurveTo(8,-23,17,-27,23,-21);g.quadraticCurveTo(29,-16,23,-11);g.quadraticCurveTo(20,-7,22,-2);g.bezierCurveTo(18,8,-7,12,-18,2);g.closePath();g.fillStyle=paper;g.fill();g.strokeStyle=ink;g.lineWidth=1.25;g.stroke();
 poly([[24,-18],[32,-16],[31,-13],[23,-13]],'#c6ad79',ink,.8);
 oval(20,-19,1.15,1.15,ink,null);
 g.beginPath();g.moveTo(9,-3);g.bezierCurveTo(0,-7,-11,-3,-16,1);g.quadraticCurveTo(-3,7,7,2);g.strokeStyle=ink;g.lineWidth=1;g.stroke();
 for(let i=0;i<4;i++)line([[-11+i*3,1],[-6+i*3,3]],'#857b66',.65);
 line([[26,-15],[30,-15]],ink,.55);g.restore();
}

// A gentle expanding ripple behind a swimming duck.
export function ripple(x, y, age) {
  const r = 4 + age * 26;
  oval(x, y, r, r * 0.45, null, `rgba(48,47,41,${Math.max(0, 0.25 - age * 0.25)})`, 1);
}

// The community noticeboard — matches the approved title art's easel with
// pinned squares. `pinned` lights up with a small heart once the nearby
// mediation moment (see levels/gathering.js) has been resolved.
export function noticeboard(x, y, pinned) {
  g.save();
  g.translate(x, y);
  line([[-30, 40], [-24, -46], [24, -46], [30, 40]], ink, 2);
  poly([[-26, -44], [26, -44], [24, 2], [-24, 2]], paper);
  const squares = [[-14, -32], [8, -30], [-12, -14], [10, -12]];
  squares.forEach(([sx, sy], i) => {
    poly([[sx - 7, sy - 6], [sx + 7, sy - 6], [sx + 7, sy + 6], [sx - 7, sy + 6]], i === 3 && pinned ? sage : '#eeebdf');
  });
  if (pinned) {
    line([[6, -16], [10, -11], [16, -19]], clay, 2.2);
  }
  g.restore();
}

// A simple two-arm signpost — pure environmental detail, matches the
// approved title art, no interaction (yet).
export function signpost(x, y) {
  g.save();
  g.translate(x, y);
  line([[0, 40], [0, -40]], ink, 2.4);
  poly([[2, -34], [34, -30], [34, -18], [2, -22]], paper);
  poly([[-2, -20], [-34, -16], [-34, -4], [-2, -8]], paper);
  for (let i = 0; i < 2; i++) line([[6 + i * 10, -28], [26 + i * 2, -27]], ink, 0.9);
  for (let i = 0; i < 2; i++) line([[-6 - i * 10, -14], [-26 - i * 2, -13]], ink, 0.9);
  g.restore();
}

// A loose picnic blanket with a basket — decorative density near the van,
// matching the title art's gift-box/crate clutter.
export function blanket(x, y) {
  g.save();
  g.translate(x, y);
  poly([[-34, -10], [30, -16], [38, 14], [-26, 20]], '#eeebdf');
  line([[-20, -6], [-16, 16]], '#c8c2b4', 1);
  line([[2, -11], [6, 17]], '#c8c2b4', 1);
  line([[20, -14], [24, 15]], '#c8c2b4', 1);
  poly([[-6, -2], [16, -5], [18, 9], [-4, 12]], paper);
  line([[-4, -2], [-4, -9], [6, -9], [6, -2]], ink, 1.4);
  g.restore();
}

export function stall(x, y, second, solved) {
  const k = second ? 0.75 : 1;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  poly([[-58, -20], [40, -44], [63, -24], [-36, 1]]);
  poly([[-58, -20], [-36, 1], [-36, 39], [-58, 18]]);
  poly([[-36, 1], [63, -24], [63, 15], [-36, 39]], second && solved ? sage : paper);
  line([[-52, -20], [-52, -92]]);
  line([[57, -25], [57, -88]]);
  poly([[-65, -87], [35, -112], [70, -87], [-30, -61]], paper);
  for (let i = 0; i < 5; i++) line([[-61 + i * 20, -87 - i * 5], [-26 + i * 20, -64 - i * 5]], ink, 1.2);
  g.restore();
}

// Character identity comes from silhouette (hairstyle, accessories, build),
// not from a palette of skin/hair/clothing colors — the approved direction
// is original organic black ink on warm paper with only sage and clay as
// accents, never a multi-tone "character creator" cast. Every figure's
// skin and hair render in the same two ink-illustration tones; `top` is
// limited to paper/sage/clay so an outfit reads as an accent, not a hue.
const cast={
 Pip:{gender:'girl',skin:paper,hair:ink,style:'puffs',top:paper,height:.78,width:6.5},
 Sam:{gender:'man',skin:paper,hair:ink,style:'crop',top:sage,height:1.08,width:8},
 Jo:{gender:'woman',skin:paper,hair:ink,style:'bun',top:paper,height:1,width:7.4,apron:true},
 Mabel:{gender:'woman',skin:paper,hair:ink,style:'bob',top:clay,height:.94,width:8.2,glasses:true,skirt:true},
 Lee:{gender:'nonbinary',skin:paper,hair:ink,style:'side',top:sage,height:1.04,width:7},
 Ren:{gender:'man',skin:paper,hair:ink,style:'curl',top:paper,height:1,width:7.6},
 Ari:{gender:'nonbinary',skin:paper,hair:ink,style:'long',top:clay,height:1.06,width:7.5},
 Kim:{gender:'woman',skin:paper,hair:ink,style:'side',top:paper,height:1,width:7},
 Kai:{gender:'man',skin:paper,hair:ink,style:'cap',top:sage,height:1.1,width:8}
};
export const avatarOptions=Object.keys(cast);
const visitors=[cast.Kim,cast.Ren,cast.Ari,cast.Mabel,cast.Sam,cast.Lee,cast.Jo,cast.Pip,cast.Kai];
export function person(p,state){
 const player=p===state.player, c=player?{...(cast[state.avatar]||cast.Lee),top:state.avatar? (cast[state.avatar]||cast.Lee).top:sage}:cast[p.name]||visitors[(p.id||0)%visitors.length];
 const phase=p.phase||0,walk=p.walk||0,a=Math.sin(state.clock*10+phase)*walk*3,b=Math.sin(state.clock*9+phase)*walk*.9;
 const w=c.width,headY=-24,chin=-17,shoulder=-13,hem=2,feet=17;
 g.save();g.translate(p.x,p.y);
 oval(0,1,12,4,'#302f2912',null);
 if(player||state.invited.includes(p.id))oval(0,2,17,8,null,sage,1.8);
 g.scale(c.height,c.height);g.translate(0,-feet+b);
 // Legs first, then a clean garment silhouette. No heavy neck/jaw contour.
 for(const side of [-1,1]){
  const x=side*3.6,foot=x+side*a;
  line([[x,hem-2],[x+side*a*.35,9],[foot,feet]],'#8e897a',3.2);
  line([[foot,feet],[foot+side*2.8,feet]],ink,2.2);
 }
 const bottom=c.skirt?w+2:w-1;
 poly([[-2.5,chin-1],[-w,shoulder],[-bottom,hem],[bottom,hem],[w,shoulder],[2.5,chin-1]],c.top,ink,1);
 if(c.apron)poly([[-4,-10],[4,-10],[5,hem],[-5,hem]],'#efe4cc',ink,.7);
 for(const side of [-1,1]){
  const waving=side===1&&p.role==='helper'&&!state.done[1];
  const elbow=side*(w+2),hand=side*(w+2)+side*a*.45;
  const ey=waving?-17:-7,hy=waving?-22:0;
  line([[side*(w-.6),shoulder],[elbow,ey]],ink,3);
  line([[side*(w-.6),shoulder],[elbow,ey]],c.top,1.8);
  line([[elbow,ey],[hand,hy]],c.skin,2.6);
  oval(hand,hy,1.4,1.8,c.skin,null);
 }
 // Hair behind the face, then a small unoutlined neck and light face contour.
 if(['long','bob'].includes(c.style))oval(0,headY+3,7.7,c.style==='long'?12:8.8,c.hair,ink,.7);
 oval(0,chin+2,2.5,3,c.skin,null);
 oval(0,headY,6.2,7.2,c.skin,null);
 // An open cheek contour avoids a dark beard-like outline below the smile.
 g.beginPath();g.moveTo(-5.9,headY-1);g.quadraticCurveTo(-6.1,headY+3,-3.6,headY+5.6);g.moveTo(5.9,headY-1);g.quadraticCurveTo(6.1,headY+3,3.6,headY+5.6);g.strokeStyle='#96785f';g.lineWidth=.6;g.stroke();
 g.beginPath();g.moveTo(-6.1,headY-1);
 g.quadraticCurveTo(-7.2,headY-9,0,headY-8);
 g.quadraticCurveTo(7.4,headY-9,6.2,headY-1);
 g.quadraticCurveTo(c.style==='side'?1:-2,headY-6,-6.1,headY-1);
 g.fillStyle=c.hair;g.fill();
 if(c.style==='bun')oval(3,headY-9,3.5,3.3,c.hair,ink,.65);
 if(c.style==='puffs'){oval(-6,headY-6,3.6,3.5,c.hair,ink,.6);oval(6,headY-6,3.6,3.5,c.hair,ink,.6);}
 if(c.style==='curl')for(const x of [-4,0,4])oval(x,headY-7,2.6,2.7,c.hair,null);
 if(c.style==='cap'){oval(0,headY-6,7.5,3.8,sage,ink,.7);line([[-7,headY-5],[8,headY-5]],ink,1.3);}
 oval(-2.3,headY-.5,.65,.8,ink,null);oval(2.3,headY-.5,.65,.8,ink,null);
 // The mouth sits well above the chin, never touching the face outline.
 g.beginPath();g.moveTo(-1.6,headY+2.7);g.quadraticCurveTo(0,headY+4,1.6,headY+2.7);g.strokeStyle='#7b5141';g.lineWidth=.65;g.stroke();
 if(c.glasses){oval(-2.6,headY-.5,2.2,1.8,null,ink,.55);oval(2.6,headY-.5,2.2,1.8,null,ink,.55);line([[-.4,headY-.5],[.4,headY-.5]],ink,.55);}
 g.restore();
 if(player){g.fillStyle=ink;g.font='10px system-ui';g.textAlign='center';g.fillText(state.playerName||'YOU',p.x,p.y+21);}
}

export function avatarPreview(canvas,key){
 const c=cast[key]||cast.Lee,ctx=canvas.getContext('2d');
 // Origin sits near the BOTTOM of the canvas (92, not the vertical middle)
 // because every character's feet anchor at local y=0 regardless of height,
 // while heads extend upward by `c.height` — the tallest cast member (Kai,
 // height 1.1) needs headroom above the midpoint or his head draws above
 // y=0 and is clipped off the canvas entirely. Canvas is 80x100 (not 80x92)
 // for the same reason: a few extra px of headroom for every build.
 ctx.clearRect(0,0,80,100);ctx.save();ctx.translate(40,92);ctx.scale(1.5,1.5);
 ctx.strokeStyle=ink;ctx.lineWidth=.9;ctx.lineJoin='round';ctx.lineCap='round';
 const shape=(pts,color)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.stroke();};
 const ellipse=(x,y,rx,ry,color)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();};
 ctx.scale(c.height,c.height);shape([[-5,-15],[-5,0],[-1,0],[0,-13],[2,0],[6,0],[5,-15]],'#8e897a');
 shape([[-3,-35],[-c.width,-29],[-c.width,-13],[c.width,-13],[c.width,-29],[3,-35]],c.top);
 if(c.style==='long'||c.style==='bob')ellipse(0,-41,8,c.style==='long'?12:9,c.hair);
 ellipse(0,-42,6.5,7.4,c.skin);ellipse(0,-47,6.8,4,c.hair);
 if(c.style==='puffs'){ellipse(-7,-47,3.5,3.5,c.hair);ellipse(7,-47,3.5,3.5,c.hair);}
 if(c.style==='bun')ellipse(3,-51,3.5,3.5,c.hair);
 if(c.style==='cap')ellipse(0,-48,8,3,sage);
 ellipse(-2.4,-42,.65,.8,ink);ellipse(2.4,-42,.65,.8,ink);
 ctx.beginPath();ctx.moveTo(-1.7,-39);ctx.quadraticCurveTo(0,-37.8,1.7,-39);ctx.stroke();ctx.restore();
}
// `level.scenery`(state)` draws everything in world space behind the
// characters (ground, path, props) using the primitives above.
// Opening illustration uses the exact same primitives and cast as gameplay.
export function drawCover(state){
 g.setTransform(1,0,0,1,0,0);g.fillStyle=paper;g.fillRect(0,0,view.width*view.dpr,view.height*view.dpr);
 const portrait=view.height>view.width, w=portrait?400:900,h=portrait?700:550;
 const k=Math.min(view.width/w,view.height/h)*view.dpr;
 g.setTransform(k,0,0,k,(view.width*view.dpr-w*k)/2,(view.height*view.dpr-h*k)/2);
 g.fillStyle=paper;g.fillRect(0,0,w,h);
 const titleState={...state,player:null,invited:[],done:[true,true,true],extras:{},clock:0};
 // Water and paths belong to the ground plane. Trees have separate dry banks.
 const pond=portrait?{x:112,y:555,rx:78,ry:39}:{x:155,y:416,rx:108,ry:55};
 g.beginPath();g.moveTo(0,portrait?180:155);g.bezierCurveTo(w*.3,portrait?122:85,w*.7,portrait?195:190,w,portrait?145:130);g.strokeStyle='#e0d8c5';g.lineWidth=38;g.stroke();
 g.beginPath();g.moveTo(0,h-100);g.quadraticCurveTo(w*.52,h-145,w,h-90);g.strokeStyle='#e8e0d0';g.lineWidth=35;g.stroke();
 oval(pond.x,pond.y,pond.rx+5,pond.ry+5,'#e2e6d4','#a6ac90',1);
 oval(pond.x,pond.y,pond.rx,pond.ry,'#d6e2dc','#8d9d89',1.3);
 for(let i=0;i<5;i++)line([[pond.x-pond.rx*.6+i*pond.rx*.25,pond.y+12*Math.sin(i)],[pond.x-pond.rx*.6+i*pond.rx*.25+12,pond.y+12*Math.sin(i)-1]],'#8d9d89',.8);
 duck(pond.x-17,pond.y-7,0,0);g.save();g.translate(pond.x+35,pond.y+12);g.scale(.68,.68);duck(0,0,Math.PI,0);g.restore();
 const trees=portrait?[[34,125,.8],[359,140,.95],[352,680,.8]]:[[65,152,1.1],[830,164,1.15],[820,520,1.05]];
 for(const [x,y,z] of trees)tree(x,y,z);
 const bx=portrait?280:680,by=portrait?547:396;
 bench(portrait?90:235,portrait?221:214);
 stall(bx,by,false,true);
 const people=portrait?[['Pip',68,260],['Mabel',123,244],['Sam',307,225],['Lee',350,260],['Jo',280,602],['Kai',190,635]]:[['Pip',115,233],['Mabel',190,245],['Sam',738,223],['Lee',789,250],['Jo',660,459],['Kai',740,479]];
 for(const [name,x,y] of people)person({name,x,y,walk:0,phase:0},titleState);
 for(let i=0;i<36;i++){const x=12+(i*97)%(w-24),y=25+(i*71)%(h-50);if(Math.abs(x-w/2)<w*.24&&Math.abs(y-h/2)<120)continue;if(((x-pond.x)/pond.rx)**2+((y-pond.y)/pond.ry)**2<1.3)continue;line([[x-3,y],[x,y-4],[x+3,y]],'#a3a68d',.7);}
 g.setTransform(1,0,0,1,0,0);
}
export function draw(state, level) {
  if(!state.started){drawCover(state);return;}
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = paper;
  g.fillRect(0, 0, view.width*view.dpr, view.height*view.dpr);
  const s=scale()*view.dpr;
  g.setTransform(s,0,0,s,view.width*view.dpr/2-state.cam.x*s,view.height*view.dpr/2-state.cam.y*s);
  g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
  level.scenery(state);
  const actors = [...state.people, state.player].map(p=>({y:p.y, draw:()=>person(p,state)}));
  for (const prop of (level.depthProps || [])) actors.push({y:prop.y,draw:()=>tree(prop.x,prop.y,prop.s)});
  actors.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());
  drawCarried(g,state);
  for(const h of state.extras.handoffs||[]){oval(h.x+20,h.y+6,12,5,'#d4b891',ink,.8);for(let i=0;i<h.items.length;i++)oval(h.x+14+i*8,h.y+2,4,5,'#f1e3c4',ink,.7);}
  // Gentle discovery signals, drawn above scenery so they remain legible.
  if(state.started && level.NAME==='The Gathering'){
    const marker=(x,y,text)=>{
      const r=Math.max(11,15/scale());
      oval(x,y,r,r*.8,'#f8f5e9','#788965',1.5);
      g.fillStyle='#536747';g.textAlign='center';g.font='bold '+Math.max(11,14/scale())+'px Georgia';g.fillText(text,x,y+r*.34);
    };
    for(const p of state.people){
      if((p.role==='lonely'&&!state.done[0]&&!state.invited.includes(p.id))||(p.role==='helper'&&!state.done[1]&&!state.invited.includes(p.id)))marker(p.x,p.y-48,'?');
    }
    if(!state.done[2])marker(905,235,'!');
    const dest=state.invited.includes(0)&&!state.done[0]?[235,310]:state.invited.includes(2)&&state.invited.includes(3)&&!state.done[1]?[520,440]:null;
    if(dest){g.save();g.setLineDash([5,4]);oval(dest[0],dest[1]+15,42,18,null,'#788965',2);g.restore();marker(dest[0],dest[1]+42,'↓');}
  }
  for (const f of state.fx) {
    const r = 10 + (1 - f.life) * 70;
    oval(f.x, f.y, r, r * 0.6, null, `rgba(111,131,87,${f.life})`, 2);
  }
  g.restore();
  g.setTransform(1, 0, 0, 1, 0, 0);
}
