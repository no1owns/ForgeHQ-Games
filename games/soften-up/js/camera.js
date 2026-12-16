// Responsive world camera: independent viewport, cursor-anchored zoom and bounds.
// Uses standard Canvas 2D and Pointer Events; no runtime dependency.
import {canvas} from './canvas.js?v=6.5.1';
import {W,H} from './constants.js?v=6.5.1';
import {state} from './state.js?v=6.5.1';
export const view={width:1000,height:680,dpr:1,base:1};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function scale(){return view.base*state.zoom;}
export function bound(){
 const x=view.width/(2*scale()),y=view.height/(2*scale());
 state.cam.x=x>=W/2?W/2:clamp(state.cam.x,x,W-x);
 state.cam.y=y>=H/2?H/2:clamp(state.cam.y,y,H-y);
}
export function resize(){
 const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
 view.width=r.width;view.height=r.height;view.dpr=Math.min(2,window.devicePixelRatio||1);
 view.base=Math.max(r.width/W,r.height/H);
 const w=Math.round(r.width*view.dpr),h=Math.round(r.height*view.dpr);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 bound();
}
export function point(x,y){
 const r=canvas.getBoundingClientRect(),s=scale();
 return {x:(x-r.left-view.width/2)/s+state.cam.x,y:(y-r.top-view.height/2)/s+state.cam.y};
}
export function zoomAt(z,x,y){
 const a=point(x,y);
 state.zoom=clamp(z,Math.min(view.width/W,view.height/H)/view.base,2.7);
 const b=point(x,y);state.cam.x+=a.x-b.x;state.cam.y+=a.y-b.y;bound();
}
export function zoomBy(f){const r=canvas.getBoundingClientRect();zoomAt(state.zoom*f,r.left+r.width/2,r.top+r.height/2);}
export function overview(){state.zoom=Math.min(view.width/W,view.height/H)/view.base;state.cam={x:W/2,y:H/2};bound();}
export function focus(x,y){state.zoom=Math.max(state.zoom,1);state.cam={x,y};bound();}
export function frameConversation(x,y){state.extras.followCamera=false;state.zoom=Math.max(state.zoom,1.35);state.cam={x,y:y+view.height*.19/scale()};bound();}
export function bindViewport(){new ResizeObserver(resize).observe(canvas);window.addEventListener('resize',resize);resize();}
