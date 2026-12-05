/* Independent drawn PNG poses. Playback selects source rectangles only. */
(function(global){
'use strict';
const ACTIONS=['writing','reading','typing','idle-a','idle-b','angry','happy','neutral'];
const ROWS={writing:['core',0],reading:['core',1],typing:['core',2],neutral:['core',3],'idle-a':['extra',0],'idle-b':['extra',1],angry:['extra',2],happy:['extra',3]};
const ids=['jennifer','qing','minato'];
function image(src){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(new Error('Missing animation: '+src));i.src=src;});}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function frameIndex(progress,count=4){return Math.min(count-1,Math.floor((((Number(progress)||0)%1)+1)%1*count));}
function cleanFrame(source,col,row,columns,rows,windowGlass=false){
 const sw=Math.round(source.width/columns),sh=Math.round(source.height/rows),out=canvas(sw,sh),c=out.getContext('2d',{willReadFrequently:true});
 c.imageSmoothingEnabled=false;c.drawImage(source,Math.round(col*source.width/columns),Math.round(row*source.height/rows),sw,sh,0,0,sw,sh);
 let data;try{data=c.getImageData(0,0,sw,sh);}catch{return {canvas:out,width:sw,height:sh,bottom:sh-1};}
 const a=data.data,mask=new Uint8Array(sw*sh),seen=new Uint8Array(mask.length),queue=new Int32Array(mask.length),parts=[];
 for(let i=0;i<mask.length;i++){const p=i*4,r=a[p],g=a[p+1],b=a[p+2];const marker=(r>210&&g<110&&b<120&&r-g>115)||(r>170&&g>155&&b<102&&Math.min(r,g)>b*1.8);const neutral=windowGlass&&r>122&&Math.max(r,g,b)-Math.min(r,g,b)<38;
  if(a[p+3]<35||marker||neutral)a[p+3]=0;else if(a[p+3]>55)mask[i]=1;
 }
 for(let start=0;start<mask.length;start++){if(!mask[start]||seen[start])continue;let head=0,tail=1;queue[0]=start;seen[start]=1;const points=[];while(head<tail){const at=queue[head++],x=at%sw,y=(at/sw)|0;points.push(at);for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){if(!ox&&!oy)continue;const xx=x+ox,yy=y+oy;if(xx<0||yy<0||xx>=sw||yy>=sh)continue;const n=yy*sw+xx;if(mask[n]&&!seen[n]){seen[n]=1;queue[tail++]=n;}}}parts.push(points);}
 parts.sort((x,y)=>y.length-x.length);const keep=new Uint8Array(mask.length),min=Math.max(24,(parts[0]?.length||0)*.0015);parts.forEach((p,i)=>{if(i===0||p.length>min)p.forEach(at=>keep[at]=1);});
 let bottom=0;for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){const at=y*sw+x;if(!a[at*4+3])continue;let ok=keep[at];for(let oy=-1;oy<=1&&!ok;oy++)for(let ox=-1;ox<=1;ox++){const xx=x+ox,yy=y+oy;if(xx>=0&&yy>=0&&xx<sw&&yy<sh&&keep[yy*sw+xx]){ok=1;break;}}if(!ok)a[at*4+3]=0;else if(a[at*4+3]>100)bottom=y;}
 c.putImageData(data,0,0);return {canvas:out,width:sw,height:sh,bottom};
}
function registerRow(frames){
 const w=frames[0].width,h=frames[0].height;let x0=w,y0=h,x1=0,y1=0;
 for(const f of frames){const d=f.canvas.getContext('2d').getImageData(0,0,w,h).data;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>120){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}}
 const sh=y1-y0+1,sw=x1-x0+1,scale=h*.95/sh;
 // One registration for the entire row, never a per-frame animated fit.
 return frames.map(f=>{const out=canvas(w,h),c=out.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(f.canvas,x0,y0,sw,sh,(w-sw*scale)/2,h*.985-sh*scale,sw*scale,sh*scale);return {...f,canvas:out};});
}
class DrawnFrameAtlas{
 constructor(){this.sheets={};this.errors=[];this.ready=false;}
 async load(resolve=x=>(global.STUDY_ASSETS||{})[x]||x,options={}){
  const selectedIds=options.ids||(options.nearOnly?['jennifer','qing']:ids),parts=options.nearOnly?['core','extra']:['core','extra','window'];
  await Promise.all(selectedIds.flatMap(id=>parts.map(async part=>{const cols=4,rows=part==='window'?8:4,key=id+'-'+part;if(this.sheets[key])return;try{const src=await image(await resolve('assets/frames/'+key+'.png'));this.sheets[key]={image:src,frames:Array.from({length:rows},(_,r)=>Array.from({length:cols},(_,c)=>cleanFrame(src,c,r,cols,rows))),columns:cols,rows};}catch(e){this.errors.push(e.message);}})));
  await Promise.all((options.nearOnly?(selectedIds.includes('qing')?['qing-smoking']:[]):['qing-smoking','minato-listening']).map(async key=>{if(this.sheets[key])return;try{const src=await image(await resolve('assets/frames/'+key+'.png'));this.sheets[key]={image:src,frames:[0,1].map(r=>[0,1,2,3].map(c=>cleanFrame(src,c,r,4,2))),columns:4,rows:2};}catch(e){this.errors.push(e.message);}}));
  if(this.sheets['minato-listening'])this.sheets['minato-listening'].frames[1]=registerRow(this.sheets['minato-listening'].frames[1]);
  if((!options.nearOnly||selectedIds.includes('qing'))&&!this.windowFrames)try{const src=await image(await resolve('assets/frames/qing-window-open.png'));this.windowFrames=[0,1].map(row=>[0,1,2,3].map(col=>cleanFrame(src,col,row,4,2,true)));}catch(e){this.errors.push(e.message);}
  this.ready=true;return {loaded:Object.keys(this.sheets),errors:this.errors};
 }
 async loadOpening(resolve=x=>(global.STUDY_ASSETS||{})[x]||x){if(this.windowFrames)return{cached:true};const src=await image(await resolve('assets/frames/qing-window-open.png'));this.windowFrames=[0,1].map(row=>[0,1,2,3].map(col=>cleanFrame(src,col,row,4,2,true)));return{openingFrames:8};}
 get(id,action,progress=0,view='near'){
  const a=ACTIONS.includes(action)?action:'neutral',n=frameIndex(progress);
  const special=id==='qing'&&a==='idle-a'?'qing-smoking':id==='minato'&&a==='idle-b'?'minato-listening':null;
  if(special&&this.sheets[special])return this.sheets[special].frames[view==='window'?1:0][n];
  if(view==='window')return this.sheets[id+'-window']?.frames[ACTIONS.indexOf(a)]?.[n];
  const [part,row]=ROWS[a];return this.sheets[id+'-'+part]?.frames[row]?.[n];
 }
 draw(ctx,id,action,progress,box,view='near'){
  const f=this.get(id,action,progress,view);if(!f)return null;
  const height=box.height,width=box.width||height*f.width/f.height;
  const x=box.centerX-width*.5,y=box.bottomY-height;
  ctx.imageSmoothingEnabled=false;ctx.drawImage(f.canvas,x,y,width,height);
  return {x,y,width,height,frameIndex:frameIndex(progress),action,scene:id,view};
 }
 drawOpening(ctx,progress,box,inside=false){const f=this.windowFrames?.[inside?1:0]?.[Math.min(3,Math.floor(Math.max(0,Math.min(1,progress))*3.999))];if(!f)return;ctx.imageSmoothingEnabled=false;ctx.drawImage(f.canvas,box.x,box.y,box.width,box.height);}
}
class PortraitRenderer{
 constructor(target){this.canvas=target;this.ctx=target.getContext('2d');this.width=1672;this.height=941;this.dpr=1;this.frames=new DrawnFrameAtlas();this.minato=new global.MinatoNearV4();this.soloNear=global.NearSceneV7?new global.NearSceneV7():null;this.lastBounds=null;this.errors={};}
 async load(resolve,scene){const resolver=typeof resolve==='function'?resolve:x=>(global.STUDY_ASSETS||{})[x]||x;const tasks=[this.soloNear.load(resolver,scene)];if(!scene||scene==='qing')tasks.push(this.frames.loadOpening(resolver));return Promise.all(tasks);}

 resize(width,height){this.width=width;this.height=height;this.canvas.width=width;this.canvas.height=height;this.ctx.imageSmoothingEnabled=false;return this;}
 render(timestamp,o={}){const c=this.ctx,w=this.width,h=this.height;c.clearRect(0,0,w,h);this.lastBounds=null;if(o.scene==='together')return;if(this.soloNear?.images[o.scene]){const rect={x:w*(o.split||.425),y:0,width:w*(1-(o.split||.425)),height:h};this.lastBounds=this.soloNear.draw(c,o,rect);return;}if(o.scene==='minato'&&this.minato.ready){this.lastBounds=this.minato.draw(c,o,{x:w*(o.split||.425),y:0,width:w*(1-(o.split||.425)),height:h});return;}const a=o.anchor||{};c.save();c.beginPath();c.rect(w*(o.split||.425),0,w,h);c.clip();
  c.filter=o.period==='night'?'brightness(.86) saturate(.90) sepia(.045)':o.period==='dusk'?'sepia(.12) saturate(.86)':o.weather==='rainy'?'saturate(.85) brightness(.92)':'none';
  this.lastBounds=this.frames.draw(c,o.scene,o.action,o.progress??0,{centerX:(a.centerX||.725)*w,bottomY:(a.bottomY||.91)*h,height:(a.height||.78)*h});
  c.restore();
 }
 getBounds(){return this.lastBounds;}
 hitTest(x,y){const b=this.lastBounds;return !!b&&x>=b.x&&x<b.x+b.width&&y>=b.y&&y<b.y+b.height;}
 destroy(){this.ctx.clearRect(0,0,this.width,this.height);}
}
global.DrawnFrameAtlas=DrawnFrameAtlas;global.PortraitRenderer=PortraitRenderer;global.animationFrameIndex=frameIndex;global.cleanAnimationFrame=cleanFrame;
if(typeof module!=='undefined')module.exports={frameIndex,ACTIONS,ROWS};
})(typeof window!=='undefined'?window:globalThis);
