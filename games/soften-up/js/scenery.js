// Shared scenic vocabulary: architectural and botanical vignettes.
// Each prop uses the same oblique projection as the original park furniture.
import {line,poly,oval} from './render.js?v=6.10';
import {ctx as g} from './canvas.js?v=6.10';
import {ink,paper,sage} from './constants.js?v=6.10';
export function shadow(x,y,rx,ry){oval(x+8,y+5,rx,ry,'#302f2915',null);}
export function foliage(x,y,s=1){
 g.save();g.translate(x,y);g.scale(s,s);shadow(0,0,30,9);
 // Loose continuous shrub contour, not a pile of repeated circles.
 g.beginPath();g.moveTo(-30,0);g.bezierCurveTo(-37,-8,-28,-19,-19,-16);
 g.bezierCurveTo(-20,-28,-7,-28,0,-20);g.bezierCurveTo(7,-32,20,-25,20,-17);
 g.bezierCurveTo(34,-21,39,-8,29,-1);g.quadraticCurveTo(1,8,-30,0);g.closePath();
 g.fillStyle='#e8eadb';g.fill();g.strokeStyle=ink;g.lineWidth=1.65;g.stroke();
 for(const [xx,yy] of [[-22,-9],[-11,-16],[2,-13],[15,-17],[25,-7]]){
  g.beginPath();g.moveTo(xx-4,yy+2);g.quadraticCurveTo(xx,yy-4,xx+4,yy);g.strokeStyle=ink;g.lineWidth=.85;g.stroke();
 }
 line([[-28,-3],[-31,-7],[-28,-12]],'#625c4ca0',.55);
 g.restore();
}
export function fence(x,y,n=7,dx=34,dy=-5){
 for(let i=0;i<n-1;i++){let a=x+i*dx,b=y+i*dy;poly([[a,b-25],[a+dx,b+dy-25],[a+dx,b+dy-19],[a,b-19]],'#e4dfce');poly([[a,b-10],[a+dx,b+dy-10],[a+dx,b+dy-5],[a,b-5]],'#e4dfce');}
 for(let i=0;i<n;i++){let a=x+i*dx,b=y+i*dy;poly([[a-3,b],[a-3,b-32],[a+1,b-37],[a+5,b-32],[a+5,b]],paper);}
}
export function planter(x,y,s=1){
 g.save();g.translate(x,y);g.scale(s,s);shadow(0,5,30,10);
 poly([[-25,-12],[12,-22],[28,-9],[-10,2]],'#c6b99e');
 poly([[-25,-12],[-10,2],[-10,14],[-22,3]],'#d2bda6');
 poly([[-10,2],[28,-9],[25,4],[-10,14]],'#e4d3b9');
 for(let i=0;i<5;i++){let xx=-14+i*8,yy=-9-i*1.8;line([[xx,yy],[xx-5,yy-13],[xx,yy-8],[xx+5,yy-17]],'#68775b',1.3);oval(xx-4,yy-12,4,2,sage,'#68775b',.7);}
 g.restore();
}
export function building(x,y,w=230,h=100,kind='cafe'){
 const d=32,r=22;
 shadow(x+w/2,y+6,w*.62,20);
 poly([[x,y-h],[x+w,y-h],[x+w+d,y-h-r],[x+d,y-h-r]],'#d8cbb4');
 poly([[x+w,y-h],[x+w+d,y-h-r],[x+w+d,y-r],[x+w,y]],'#d7d0bd');
 poly([[x,y-h],[x+w,y-h],[x+w,y],[x,y]],'#eee7d7');
 for(let i=0;i<Math.floor(w/23);i++){const a=x+8+i*23;line([[a,y-h-3],[a+16,y-h-r+3]],'#796d59',.65);}
 line([[x+3,y-h+4],[x+w*.45,y-h+3],[x+w-4,y-h+4]],ink,.75);
 for(let i=0;i<Math.floor(w/24);i++){const a=x+6+i*24;line([[a,y-6],[a+13,y-8]],'#8e816d',.65);}
 if(kind==='cafe'){
  for(let i=0;i<3;i++){let a=x+18+i*(w-36)/3,b=y-h+25,ww=(w-36)/3-12;poly([[a,b],[a+ww,b],[a+ww,b+37],[a,b+37]],'#d9e0d5');line([[a+ww/2,b],[a+ww/2,b+37]],'#77796c',1);line([[a,b+18],[a+ww,b+18]],'#77796c',1);}
  poly([[x-8,y-h+19],[x+w+8,y-h+19],[x+w+18,y-h+37],[x-18,y-h+37]],'#eee6d5');
  for(let i=0;i<Math.floor(w/20);i++){let a=x+i*20;poly([[a,y-h+20],[a+9,y-h+20],[a+11,y-h+36],[a-2,y-h+36]],'#b7c0a1');}
 }else{
  for(let i=0;i<Math.floor(w/17);i++){const a=x+5+i*17;line([[a,y-h+5],[a+Math.sin(i)*1.6,y-4]],'#817664',.9);if(i%3===1)line([[a+3,y-h+16],[a+4,y-h+39],[a+3,y-9]],'#81766480',.55);}
  poly([[x+w*.42,y],[x+w*.42,y-h+25],[x+w*.7,y-h+25],[x+w*.7,y]],'#c4b69d');oval(x+w*.65,y-h*.35,2,2,ink,null);
 }
}
export function umbrella(x,y,s=1){
 g.save();g.translate(x,y);g.scale(s,s);shadow(0,0,43,13);line([[0,3],[0,-65]],ink,2);
 g.beginPath();g.moveTo(-48,-49);g.quadraticCurveTo(-34,-85,0,-88);g.quadraticCurveTo(34,-85,48,-49);g.quadraticCurveTo(0,-36,-48,-49);g.fillStyle='#e4d4b9';g.fill();g.strokeStyle=ink;g.lineWidth=1.4;g.stroke();
 for(const a of [-32,-16,16,32])line([[0,-88],[a*.7,-70],[a,-46]],'#897e68',.9);
 g.restore();
}
export function bicycle(x,y,s=1){
 g.save();g.translate(x,y);g.scale(s,s);shadow(0,1,29,6);for(const a of [-20,20]){oval(a,-12,12,12,null,ink,1.2);line([[a-10,-12],[a+10,-12]],'#aaa18c',.7);line([[a,-23],[a,-1]],'#aaa18c',.7);}
 line([[-20,-12],[-6,-29],[7,-12],[-20,-12],[0,-12],[13,-31],[20,-12]],'#69785e',1.8);line([[-12,-30],[-2,-30]],ink,2);line([[13,-31],[9,-36],[17,-36]],ink,1.4);g.restore();
}
export function wheelbarrow(x,y){
 shadow(x,y,32,9);oval(x+23,y-2,9,9,'#b3b29e',ink,1.2);poly([[x-30,y-23],[x+18,y-28],[x+28,y-14],[x-18,y-9]],'#c2c9ad');poly([[x-30,y-23],[x-18,y-9],[x+15,y-5],[x+28,y-14]],'#a9b492');line([[x-16,y-9],[x-26,y+8],[x-30,y+8]],ink,1.4);line([[x-20,y-10],[x-40,y-3]],ink,2);
}
export function wateringCan(x,y){
 oval(x,y+3,13,4,'#302f2915',null);oval(x,y-6,11,9,'#c9cdb5',ink,1.2);oval(x-9,y-7,8,8,null,ink,1.2);line([[x+8,y-6],[x+20,y-17],[x+24,y-17]],ink,2);oval(x,y-14,5,2,paper,ink,.8);
}
export function paving(x,y,w,h){
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#e8e1d2';g.fillRect(x,y,w,h);
 for(let yy=y;yy<y+h;yy+=24){line([[x,yy],[x+w,yy]],'#bcb3a2',.7);for(let xx=x+((yy-y)/24%2)*23;xx<x+w;xx+=46)line([[xx,yy],[xx,yy+24]],'#bcb3a2',.7);}
 g.restore();
}
export function steam(x,y,clock){
 for(let i=0;i<2;i++){let z=Math.sin(clock*1.6+i*2)*3;line([[x+i*5,y],[x+i*5+z,y-7],[x+i*5-z,y-14]],'#948f8070',.9);}
}
export function flowerPatch(x,y,s=1){
 g.save();g.translate(x,y);g.scale(s,s);oval(0,0,37,12,'#dfe3ce','#a6aa91',.8);
 for(let i=0;i<9;i++){let xx=-29+i*7,yy=Math.sin(i*2.2)*5;line([[xx,yy],[xx+2,yy-10]],'#79856a',.9);oval(xx+2,yy-11,3.5,2.8,i%3===0?'#c4a18c':'#f2ead6','#a09078',.6);}
 g.restore();
}

