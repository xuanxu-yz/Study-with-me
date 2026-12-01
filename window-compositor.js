/* Same activity phase as the close portrait, drawn behind real window furniture. */
(function(global){
'use strict';
function path(ctx,points,w,h){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x*w,y*h):ctx.moveTo(x*w,y*h));ctx.closePath();}
class WindowCompositor{
 constructor(frames,environment,width=1672,height=941,openingFrames=frames){this.frames=frames;this.openingFrames=openingFrames;this.environment=environment;this.width=width;this.height=height;this.lastFrame=null;}
 opening(ctx,state,g,inside=false){if(state.scene!=='qing'||!state.windowOpen||!g?.polygon)return;const p=g.polygon,minX=Math.min(...p.map(q=>q[0]))*this.width,maxX=Math.max(...p.map(q=>q[0]))*this.width,minY=Math.min(...p.map(q=>q[1]))*this.height,maxY=Math.max(...p.map(q=>q[1]))*this.height;const ww=(maxX-minX)/.56,hh=(maxY-minY)/.79;this.openingFrames.drawOpening(ctx,state.windowOpen,{x:minX-ww*.22,y:minY-hh*.11,width:ww,height:hh},inside);}
 render(ctx,state){const e=this.environment,g=e.getWindowMeta(state);if(!g)return null;const w=this.width,h=this.height,person=g.person;
  ctx.save();path(ctx,g.opening||g.polygon,w,h);ctx.clip();
  if(state.scene==='qing'&&state.windowOpen){const p=g.opening||g.polygon,minX=Math.min(...p.map(q=>q[0]))*w,maxX=Math.max(...p.map(q=>q[0]))*w,minY=Math.min(...p.map(q=>q[1]))*h,maxY=Math.max(...p.map(q=>q[1]))*h;const light=ctx.createLinearGradient(minX,minY,maxX,maxY);light.addColorStop(0,state.period==='night'?'#4e403c':'#8a6b55');light.addColorStop(1,state.period==='night'?'#8c6244':'#bc9677');ctx.fillStyle=light;ctx.fillRect(minX,minY,maxX-minX,maxY-minY);}
  // The clean environment already contains the room behind the glass; no old
  // character is in that plate. The registered actor is inserted at room depth.
  ctx.filter=state.period==='night'?'brightness(.80) saturate(.83)':state.period==='dusk'?'sepia(.12) saturate(.86)':state.weather==='rainy'?'brightness(.92) saturate(.86)':'none';
  const b=this.frames.draw(ctx,state.scene,state.action,{centerX:person.x*w,bottomY:person.y*h,height:person.height*h},'front');ctx.restore();

  if(state.scene==='qing'&&state.windowOpen)e.restoreRegions(ctx,state,(g.occluders||[]).slice(-1),'left');else e.restoreWindowForeground(ctx,state,g);
  e.drawWindowReflection(ctx,state,g);
  this.opening(ctx,state,g,false);
  this.lastFrame={...b,windowOpen:state.windowOpen,geometry:g};return this.lastFrame;
 }
}
global.WindowCompositor=WindowCompositor;
})(typeof window!=='undefined'?window:globalThis);
