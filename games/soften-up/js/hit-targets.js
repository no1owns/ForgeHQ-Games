// World-space footprints with CSS-pixel touch tolerance. The shed is drawn
// from its LEFT foundation corner, unlike the centered stalls and tables.
export function padding(scale=1){return Math.min(46,Math.max(8,16/Math.max(.1,scale)));}
export function boundsFor(t,kind='prop'){
 const {x,y,name=''}=t;
 if(kind==='person'||Number.isInteger(t.id))return {left:x-17,right:x+17,top:y-60,bottom:y+13};
 if(name==='Tool shed')return {left:x-5,right:x+185,top:y-104,bottom:y+42};
 if(name==='Corner café'||/stand|stall|station|shelter/i.test(name)&&name!=='Water station'&&name!=='Watering station')return {left:x-65,right:x+65,top:y-95,bottom:y+22};
 if(/table|counter|bed|blanket|tray|bench|rack|shelf|sandcastle|umbrella|pitch|area|stage/i.test(name))return {left:x-65,right:x+65,top:y-58,bottom:y+38};
 return {left:x-42,right:x+42,top:y-58,bottom:y+26};
}
export function hitDistance(p,t,scale=1,kind='prop'){
 const b=boundsFor(t,kind),dx=Math.max(b.left-p.x,0,p.x-b.right),dy=Math.max(b.top-p.y,0,p.y-b.bottom),d=Math.hypot(dx,dy);
 if(d>padding(scale))return Infinity;
 return d+Math.hypot(p.x-(b.left+b.right)/2,p.y-(b.top+b.bottom)/2)*.08;
}
export function hit(p,t,scale=1,kind='prop'){return !!t&&Number.isFinite(hitDistance(p,t,scale,kind));}
export function nearest(p,targets,scale=1,kind='prop'){
 return targets.map(t=>({t,d:hitDistance(p,t,scale,kind)})).filter(v=>Number.isFinite(v.d)).sort((a,b)=>a.d-b.d)[0]?.t;
}
