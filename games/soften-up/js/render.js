// Generic ink-style drawing primitives and the per-frame draw loop. Prop
// shapes here (tree/bench/crate/stall) are reusable building blocks; WHERE
// they're placed, and the rest of a specific scene's layout, is level
// knowledge (see levels/gathering.js's scenery function).
import {drawCarried} from './interiors.js';
import { ctx as g } from './canvas.js';
import { W, H, ink, paper, sage, clay } from './constants.js';
import {view,scale} from './camera.js';
import { idleMotionScale } from './motion.js';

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

export function poly(points, fill = paper) {
  g.beginPath();
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = ink;
  g.lineWidth = 1.8;
  g.stroke();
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

export function person(p, state) {
  const { x, y } = p;
  const phase = p.phase || state.clock * 9;
  const walking = Math.sin(state.clock * 9 + phase) * p.walk * 2;
  // A slow idle breathing/shifting motion, always present (even standing
  // still, nobody is a frozen cutout) — small enough not to fight the
  // walk-cycle bob when p.walk is active.
  const idle = Math.sin(state.clock * 1.6 + phase) * (1 - p.walk) * 0.8 * idleMotionScale;
  const b = walking + idle;
  g.save();
  g.translate(x, y);
  oval(0, 11, 12, 4, '#302f2912', null);
  const active = p === state.player || state.invited.includes(p.id);
  if (active) oval(0, 10, 19, 9, null, sage, 2.8);
  if (p.role === 'lonely' && !state.done[0]) {
    line([[-10, -36], [-14, -42]], clay, 2);
    line([[0, -39], [0, -45]], clay, 2);
  }
  if (p.role === 'queue' && !state.done[2]) {
    line([[-6, -37], [0, -44], [5, -38], [10, -45]], clay, 2);
  }
  if (p.role === 'helper' && !state.done[1]) {
    // A small raised-hand "ready to help" wave, gently animated.
    const wave = Math.sin(state.clock * 4 + phase) * 3 * idleMotionScale;
    line([[9, -5], [16, -16 + wave], [20, -14 + wave]], sage, 2);
  }
  if (p.role === 'tense' && !state.extras.mediation) {
    // Arms folded, a small closed-off posture rather than a face — this
    // game never draws an angry/sad face, only body language.
    line([[-9, -6], [2, -2], [-7, 2]], clay, 2);
  }
  // Small individual details keep the ink characters recognizable at phone zoom.
  const persona={Pip:1,Sam:2,Jo:3,Mabel:4,Lee:0};
  const variant=p===state.player?0:(persona[p.name]??(p.id||0)%5);
  const skin=['#f0ddc3','#d9bb98','#b89071','#e9cfad','#c8a184'][variant];
  oval(0,-22+b,6.1,7.3,skin);
  g.beginPath();
  g.moveTo(-6.2,-23+b);
  g.quadraticCurveTo(-7,-31+b,0,-30+b);
  g.quadraticCurveTo(7,-30+b,6.2,-24+b);
  if(variant===1)g.lineTo(4,-28+b);
  else if(variant===2)g.lineTo(-4,-26+b);
  else g.quadraticCurveTo(0,-26+b,-6.2,-23+b);
  g.fillStyle=p.name==='Mabel'?'#a5a092':variant===3?'#9d8064':'#4e493d';g.fill();g.strokeStyle=ink;g.lineWidth=.8;g.stroke();
  oval(-3,-22+b,.8,.9,ink,null);oval(3,-22+b,.8,.9,ink,null);
  const happy=(p.role==='scenario'&&state.done[p.id])||(p.role==='lonely'&&state.done[0]);
  line(happy?[[-3,-17+b],[0,-15+b],[3,-17+b]]:[[-2,-17+b],[2,-17+b]],ink,.8);
  if(variant===4){oval(-3,-22+b,3,2.3,null,ink,.7);oval(3,-22+b,3,2.3,null,ink,.7);}

  // A neck, sloping shoulders, distinct waist and hip, long articulated limbs.
  // Body shapes vary naturally by individual instead of one circular silhouette.
  const w=[8,6.8,8.8,7.4,9][variant],a=Math.sin(state.clock*10+phase)*p.walk*4;
  const cloth=p===state.player?sage:['#f8f5e9','#dce1cf','#e8d9c0','#e0c9bb','#e7e2d0'][variant];
  poly([[-2.5,-16+b],[2.5,-16+b],[3,-11+b],[-3,-11+b]],skin,ink,.9);
  for(const side of [-1,1]){
   const foot=side*4+side*a;
   poly([[side*1,1],[side*5,1],[side*5+side*a*.4,9],[foot,18],[foot+side*3,18],[side*3,8]],'#b6af9c',ink,.9);
   oval(foot+side*1.4,18,3.3,1.7,'#514d3e',ink,.7);
  }
  g.beginPath();g.moveTo(-3,-12+b);g.quadraticCurveTo(-w,-11+b,-w,-7+b);g.lineTo(-w+1.5,-1+b);
  g.quadraticCurveTo(-w+1,2+b,-6,5+b);g.lineTo(6,5+b);g.quadraticCurveTo(w-1,2+b,w-1.5,-1+b);g.lineTo(w,-7+b);g.quadraticCurveTo(w,-11+b,3,-12+b);g.closePath();g.fillStyle=cloth;g.fill();g.strokeStyle=ink;g.lineWidth=1.1;g.stroke();
  for(const side of [-1,1]){
   const elbow=side*(w+2.2),hand=side*(w+1.4)+side*a*.55;
   if(side===1&&p.role==='helper'&&!state.done[1])continue;
   line([[side*(w-1),-9+b],[elbow,-2+b],[hand,4+b]],ink,2.7);
   line([[side*(w-1),-9+b],[elbow,-2+b]],cloth,2);
   oval(hand,4+b,1.8,2.3,skin,ink,.7);
  }
  if(variant===1||variant===3)line([[-w+2,-4],[w-2,-4]],'#827b6966',.8);
  else if(variant===2){line([[0,-10],[0,4]],'#827b69',.8);oval(2,-2,1,1,ink,null);}
  if(p.name==='Jo'){poly([[-5,-5],[5,-5],[6,5],[-6,5]],'#c3b18e',ink,.7);}
  if (p === state.player) {
    g.fillStyle = ink;
    g.font = '10px system-ui';
    g.textAlign = 'center';
    g.fillText('YOU', 0, 32);
  }
  g.restore();
}

// `level.scenery(state)` draws everything in world space behind the
// characters (ground, path, props) using the primitives above.
export function draw(state, level) {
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
