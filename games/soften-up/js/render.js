// Generic ink-style drawing primitives and the per-frame draw loop. Prop
// shapes here (tree/bench/crate/stall) are reusable building blocks; WHERE
// they're placed, and the rest of a specific scene's layout, is level
// knowledge (see levels/gathering.js's scenery function).
import {drawCarried} from './interiors.js?v=6.10';
import { ctx as worldContext } from './canvas.js?v=6.10';
import { W, H, ink, paper, sage, clay } from './constants.js?v=6.10';
import {view,scale} from './camera.js?v=6.10';
import { idleMotionScale } from './motion.js?v=6.10';

// Drawn ink: quiet, slightly bowed contours, one fine offset pen pass,
// and open paper. No random noise: marks stay attached to moving objects.
let g=worldContext;
const TAU=Math.PI*2;
const isInk=c=>c===ink||c==='#302f29';
const wave=n=>Math.sin(n*1.73);
function stroke(color,width){
 g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke();
}
function contour(points,closed=false){
 g.beginPath();
 if(!points.length)return;
 g.moveTo(...points[0]);
 for(let i=1;i<points.length+(closed?1:0);i++){
  const [ax,ay]=points[i-1], [bx,by]=points[i%points.length],dx=bx-ax,dy=by-ay;
  const l=Math.hypot(dx,dy);
  if(l<5){g.lineTo(bx,by);continue;}
  const bow=Math.min(3.1,l*.047)*wave(ax*.19+ay*.13+bx*.07+by*.17);
  g.quadraticCurveTo((ax+bx)/2-dy/l*bow,(ay+by)/2+dx/l*bow,bx,by);
 }
 if(closed)g.closePath();
}
function echo(points,color,width){
 if(!isInk(color)||width<1.05||g.getLineDash().length)return;
 // A fine, incomplete second pass, like the pencil/pen trace in the duck study.
 for(let i=1;i<points.length;i++){
  const [ax,ay]=points[i-1], [bx,by]=points[i],dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy);
  if(L<18)continue;
  const sign=wave(ax*.13+by*.23)>0?1:-1, nx=-dy/L*sign,ny=dx/L*sign;
  g.beginPath();g.moveTo(ax+dx*.12+nx*.55,ay+dy*.12+ny*.55);
  g.quadraticCurveTo(ax+dx*.5+nx*1.55,ay+dy*.5+ny*1.55,ax+dx*.85+nx*.75,ay+dy*.85+ny*.75);
  stroke('#39352d92',Math.min(.52,width*.28));
 }
}
export function line(points,color=ink,width=1.7){
 if(points.length<2)return;
 contour(points);stroke(color,isInk(color)?width*1.1:width);echo(points,color,width);
}
export function oval(x,y,rx,ry,fill=paper,outline=ink,width=1.6){
 g.beginPath();
 // Flat shadows and interactive rings keep their original geometry.
 if(!outline||!isInk(outline)||Math.min(rx,ry)<3||g.getLineDash().length){
  g.ellipse(x,y,rx,ry,0,0,TAU);
 }else{
  const e=Math.min(.9,rx*.06),f=Math.min(.7,ry*.06);
  g.moveTo(x-rx,y+f);g.bezierCurveTo(x-rx-e,y-ry*.57,x-rx*.51,y-ry-f,x+e,y-ry);
  g.bezierCurveTo(x+rx*.61,y-ry+f,x+rx+e,y-ry*.52,x+rx,y);
  g.bezierCurveTo(x+rx-e,y+ry*.64,x+rx*.48,y+ry+f,x,y+ry);
  g.bezierCurveTo(x-rx*.55,y+ry-f,x-rx+e,y+ry*.48,x-rx,y+f);g.closePath();
 }
 if(fill){g.fillStyle=fill;g.fill();}
 if(outline){stroke(outline,isInk(outline)?width*1.1:width);}
 if(isInk(outline)&&width>=1.2&&Math.min(rx,ry)>10&&!g.getLineDash().length){
  g.beginPath();g.moveTo(x-rx*.85,y-ry*.45);g.bezierCurveTo(x-rx*.52,y-ry*1.01,x+rx*.37,y-ry*1.04,x+rx*.79,y-ry*.57);stroke('#39352d85',.48);
 }
}
export function poly(points,fill=paper,outline=ink,width=1.8){
 contour(points,true);
 if(fill){g.fillStyle=fill;g.fill();}
 if(outline){stroke(outline,isInk(outline)?width*1.12:width);echo([...points,points[0]],outline,width);}
}

export function tree(x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  oval(12, 4, 35, 10, '#302f2914', null);
  poly([[-6, 0], [-9, -55], [0, -64], [7, -48], [6, 0]]);
  line([[-3, -4], [-5, -42], [-18, -58]]);
  line([[3, -17], [3, -43], [20, -62]]);
  // A single loose silhouette, with overlapping lobes instead of a sawtooth.
  g.save();g.translate(0,-70);g.scale(1+.08*wave(x),1+.09*wave(y));g.translate(0,70);
  g.beginPath();g.moveTo(-39,-62);
  g.bezierCurveTo(-56,-79,-41,-94,-27,-95);
  g.bezierCurveTo(-28,-111,-4,-113,7,-101);
  g.bezierCurveTo(21,-113,45,-98,41,-84);
  g.bezierCurveTo(56,-71,44,-52,31,-49);
  g.bezierCurveTo(19,-39,7,-42,-2,-48);
  g.bezierCurveTo(-19,-39,-39,-46,-39,-62);g.closePath();
  g.fillStyle='#e9eadb';g.fill();stroke(ink,2.1);
  g.beginPath();g.moveTo(-40,-68);g.bezierCurveTo(-49,-87,-34,-98,-26,-97);
  g.moveTo(9,-103);g.bezierCurveTo(24,-110,43,-96,43,-84);stroke('#3b362d8c',.6);
  for(const [x,y,r] of [[-27,-77,8],[-12,-91,6],[15,-78,9],[29,-63,6],[-10,-61,7],[4,-53,5]]){
   g.beginPath();g.moveTo(x-r,y);g.quadraticCurveTo(x,y-r*.85,x+r,y-1);stroke('#5c5948',.9);
   g.beginPath();g.moveTo(x-r*.45,y+3);g.quadraticCurveTo(x,y+1,x+r*.4,y+3);stroke('#77705b80',.55);
  }
  g.restore();
  line([[-5,-6],[-7,-24],[-5,-43]],ink,.8);
  g.restore();
}

export function bench(x, y) {
  poly([[x - 48, y - 26], [x + 28, y - 43], [x + 43, y - 30], [x - 34, y - 12]]);
  poly([[x - 48, y - 45], [x + 28, y - 62], [x + 28, y - 43], [x - 48, y - 26]]);
  for (let i = 0; i < 3; i++) line([[x - 45, y - 41 + i * 5], [x + 26, y - 57 + i * 5]], ink, 1);
  line([[x - 34, y - 12], [x - 34, y + 6], [x - 39, y + 7]]);
  line([[x + 43, y - 30], [x + 43, y - 11], [x + 37, y - 10]]);
  line([[x-38,y-24],[x-5,y-31],[x+22,y-36]],ink,.65);
  line([[x-27,y-17],[x+5,y-24],[x+29,y-30]],'#625847',.6);
  for(const dx of [-41,23])oval(x+dx,y-36-(dx+41)*.22,1.1,.9,null,ink,.65);
}

export function crate(x, y, solved) {
  const fill = solved ? sage : paper;
  poly([[x - 27, y - 18], [x + 4, y - 33], [x + 31, y - 18], [x, y - 3]], fill);
  poly([[x - 27, y - 18], [x, y - 3], [x, y + 28], [x - 27, y + 12]], fill);
  poly([[x, y - 3], [x + 31, y - 18], [x + 31, y + 12], [x, y + 28]], fill);
  line([[x - 23, y - 12], [x - 4, y + 20]]);
  line([[x + 4, y + 20], [x + 26, y - 12]]);
  for(let i=0;i<3;i++){
   line([[x-24,y-6+i*6],[x-6,y+4+i*6]],'#706956',.65);
   line([[x+8,y+1+i*6],[x+25,y-7+i*6]],'#706956',.65);
  }
  line([[x-18,y-20],[x+3,y-28],[x+15,y-22]],ink,.6);
}

// A small swimming duck — purely decorative, autonomous (the level drives
// its position each frame; this just draws it at whatever point it's
// reached). `heading` in radians points the bill the way it's travelling.
export function duck(x,y,heading,bob=0){
 g.save();g.translate(x,y+bob);g.scale(Math.cos(heading)<0?.82:-.82,.82);
 // Hand-traced interpretation of Ayo's duck study: upright rounded head,
 // broad tapered bill, neck band, folded wing and an upturned tail.
 g.beginPath();g.moveTo(-15,-24);
 g.bezierCurveTo(-11,-34,5,-35,11,-26);
 g.bezierCurveTo(16,-18,8,-9,6,-4);
 g.bezierCurveTo(17,-8,29,-9,35,-3);
 g.quadraticCurveTo(42,2,46,-8);
 g.bezierCurveTo(44,8,36,15,23,17);
 g.bezierCurveTo(5,21,-12,18,-19,8);
 g.bezierCurveTo(-24,1,-14,-8,-14,-13);
 g.quadraticCurveTo(-14,-20,-15,-24);g.closePath();
 g.fillStyle=paper;g.fill();stroke(ink,1.85);
 g.beginPath();g.moveTo(-15,-25);g.bezierCurveTo(-26,-20,-33,-23,-34,-21);
 g.bezierCurveTo(-29,-16,-21,-12,-15,-13);g.quadraticCurveTo(-12,-14,-15,-25);g.closePath();
 g.fillStyle='#eee7d4';g.fill();stroke(ink,2);
 oval(-7,-24,1.45,1.45,paper,ink,1);
 g.beginPath();g.moveTo(-14,-10);g.quadraticCurveTo(-4,-8,8,-9);
 g.moveTo(-15,-6);g.quadraticCurveTo(-5,-4,6,-5);stroke(ink,1.65);
 g.beginPath();g.moveTo(-9,9);g.bezierCurveTo(-12,17,12,16,28,10);
 g.moveTo(5,1);g.bezierCurveTo(14,-3,20,-1,24,2);
 g.moveTo(34,7);g.quadraticCurveTo(42,4,44,-4);stroke(ink,1.65);
 // Fine, shorter echo contours give the impression of pen pressure.
 g.beginPath();g.moveTo(-13,-25);g.bezierCurveTo(-7,-34,5,-32,10,-25);
 g.moveTo(6,-3);g.bezierCurveTo(4,3,6,5,9,6);
 g.moveTo(7,1);g.quadraticCurveTo(16,-3,23,2);
 g.moveTo(-17,-1);g.quadraticCurveTo(-20,3,-17,7);stroke('#39352d',.55);
 g.restore();
}

// Tall flexible reeds and blunt cattail heads from the same study.
export function reeds(x,y,s=1,variant=0){
 g.save();g.translate(x,y);g.scale(s,s);
 for(let i=0;i<6;i++){
  const xx=(i-2.5)*6,hh=18+((i*17+variant*13)%27),bend=wave(i+variant)*7;
  g.beginPath();g.moveTo(xx,0);g.bezierCurveTo(xx+bend*.5,-hh*.3,xx+bend,-hh*.72,xx+bend,-hh);stroke(ink,i%3===0?1.25:.78);
  if(i%3===1){g.beginPath();g.moveTo(xx+1.5,-1);g.quadraticCurveTo(xx+bend+2,-hh*.55,xx+bend+1.5,-hh*.86);stroke('#5b5546',.45);}
  if(i%3===0){g.beginPath();g.moveTo(xx+bend-1.8,-hh+4);g.quadraticCurveTo(xx+bend-2.6,-hh-4,xx+bend-1,-hh-8);g.quadraticCurveTo(xx+bend+2.5,-hh-10,xx+bend+2.1,-hh-4);g.lineTo(xx+bend+1.8,-hh+3);g.quadraticCurveTo(xx+bend,-hh+6,xx+bend-1.8,-hh+4);g.closePath();g.fillStyle=paper;g.fill();stroke(ink,1.25);}
 }
 g.restore();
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
  for(let i=0;i<6;i++){const xx=-27+i*15,yy=5-i*3.8;
   line([[xx,yy],[xx+.5,yy+27]],'#746c5b',.72);
   if(i%2===0)line([[xx+3,yy+10],[xx+2.5,yy+21]],'#746c5b80',.48);
  }
  line([[-34,5],[9,-5],[59,-18]],ink,.65);
  g.beginPath();g.moveTo(-65,-87);g.quadraticCurveTo(-35,-93,-9,-100);stroke('#39352d99',.55);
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
 g.beginPath();g.moveTo(-2.5,chin-1);g.quadraticCurveTo(-4,-14,-w,shoulder);
 g.quadraticCurveTo(-w-.8,-6,-bottom,hem);g.quadraticCurveTo(0,hem+1.1,bottom,hem);
 g.quadraticCurveTo(w+.7,-8,w,shoulder);g.quadraticCurveTo(5,-14,2.5,chin-1);g.closePath();
 g.fillStyle=c.top;g.fill();stroke(ink,1.25);
 line([[-bottom+1.4,hem-1.5],[-2,hem-.7]],'#5d5446',.5);
 line([[-w+2,-10],[-w+2.5,-5]],ink,.65);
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
 oval(0,headY,6.2,7.2,c.skin,ink,.8);
 // An open cheek contour avoids a dark beard-like outline below the smile.
 g.beginPath();g.moveTo(-5.9,headY-1);g.quadraticCurveTo(-6.1,headY+3,-3.6,headY+5.6);g.moveTo(5.9,headY-1);g.quadraticCurveTo(6.1,headY+3,3.6,headY+5.6);g.strokeStyle=ink;g.lineWidth=.6;g.stroke();
 g.beginPath();g.moveTo(-6.1,headY-1);
 g.quadraticCurveTo(-7.2,headY-9,0,headY-8);
 g.quadraticCurveTo(7.4,headY-9,6.2,headY-1);
 g.quadraticCurveTo(c.style==='side'?1:-2,headY-6,-6.1,headY-1);
 g.fillStyle=c.hair;g.fill();
 // A few paper-coloured pen gaps, rather than a perfectly solid cap of hair.
 g.beginPath();g.moveTo(-4.7,headY-4.7);g.quadraticCurveTo(-2.5,headY-7,1,headY-6.8);
 g.moveTo(2.2,headY-6.5);g.quadraticCurveTo(4.2,headY-6,5,headY-4.1);stroke('#f7f5edaa',.48);
 if(c.style==='bun')oval(3,headY-9,3.5,3.3,c.hair,ink,.65);
 if(c.style==='puffs'){oval(-6,headY-6,3.6,3.5,c.hair,ink,.6);oval(6,headY-6,3.6,3.5,c.hair,ink,.6);}
 if(c.style==='curl')for(const x of [-4,0,4])oval(x,headY-7,2.6,2.7,c.hair,null);
 if(c.style==='cap'){oval(0,headY-6,7.5,3.8,sage,ink,.7);line([[-7,headY-5],[8,headY-5]],ink,1.3);}
 oval(-2.3,headY-.5,.63,.73,paper,ink,.77);oval(2.3,headY-.5,.63,.73,paper,ink,.77);
 // The mouth sits well above the chin, never touching the face outline.
 g.beginPath();g.moveTo(-1.6,headY+2.7);g.quadraticCurveTo(0,headY+4,1.6,headY+2.7);stroke(ink,.75);
 if(c.glasses){oval(-2.6,headY-.5,2.2,1.8,null,ink,.55);oval(2.6,headY-.5,2.2,1.8,null,ink,.55);line([[-.4,headY-.5],[.4,headY-.5]],ink,.55);}
 g.restore();
 if(player){g.fillStyle=ink;g.font='10px system-ui';g.textAlign='center';g.fillText(state.playerName||'YOU',p.x,p.y+21);}
}

export function avatarPreview(canvas,key){
 const previous=g,ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,80,100);ctx.save();ctx.translate(40,90);ctx.scale(1.52,1.52);
 try{g=ctx;person({name:key,x:0,y:0,walk:0,phase:0},{player:null,invited:[],done:[true,true,true],clock:0});}
 finally{g=previous;ctx.restore();}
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
 reeds(pond.x-pond.rx*.72,pond.y-pond.ry*.57,.85,1);reeds(pond.x+pond.rx*.4,pond.y-pond.ry*.7,.78,3);duck(pond.x-17,pond.y-7,0,0);g.save();g.translate(pond.x+35,pond.y+12);g.scale(.68,.68);duck(0,0,Math.PI,0);g.restore();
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

