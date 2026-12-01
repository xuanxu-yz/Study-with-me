/* Real, independently painted hair frames over a pixel-stable original cabin.
 * No interpolation, mesh deformation, body/face transforms or animated fitting.
 * Only explicitly masked free hair tips are taken from the new PNG sheets.
 */
(function(global){
'use strict';
const ROOT='assets/art/driving-v3/';
const CONFIG={
 listening:{src:ROOT+'hair-wind-listening-v3.png',rows:3,count:12,fps:8},
 watching:{src:ROOT+'hair-wind-watching-v3.png',rows:4,count:16,fps:10.6666667},
 resting:{src:ROOT+'hair-wind-resting-v3.png',rows:4,count:16,fps:10.6666667}
};
const ID=['listening','watching','resting'];
const create=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const loadImage=src=>new Promise((ok,no)=>{if(src&&typeof src==='object'&&(src.width||src.naturalWidth))return ok(src);const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(new Error('Hair frame missing: '+src));im.src=src;});
const inside=(x,y,poly)=>{let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;};
const protectedFace=(x,y)=>((x>.23&&x<.425&&y>.045&&y<.30)||(x>.64&&x<.895&&y>.10&&y<.35)||(x>.41&&x<.65&&y>.30&&y<.58));
// All polygons deliberately exclude faces, ears, glasses, hands and clothing.
// Hair roots lie outside the animated masks and remain exactly the old raster.
const REGIONS=[
 {name:'qing',poly:[[.690,.486],[.76,.478],[.85,.482],[.985,.475],[.995,.635],[.90,.704],[.79,.675],[.725,.602],[.690,.555]],root:[.43,.305,.15,.115],color:(r,g,b)=>r<178&&g<140&&b<132&&r>g+5&&g>b+2},
 {name:'jennifer',poly:[[.875,.09],[.995,.09],[.995,.345],[.941,.358],[.914,.303],[.918,.22]],root:[.675,.12,.14,.055],color:(r,g,b)=>r>140&&r>g+13&&g>b+10&&g<225},
 {name:'minato',poly:[[.215,.004],[.441,.004],[.490,.053],[.489,.187],[.453,.218],[.427,.166],[.434,.093],[.215,.043]],root:[.25,.045,.13,.065],color:(r,g,b)=>r<170&&g<145&&b<135&&r>g+5&&g>b+2}
];
function extract(image,col,row,columns,rows,size){
 const c=create(size,size),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
 const x=Math.round(image.width*col/columns)+1,y=Math.round(image.height*row/rows)+1,w=Math.round(image.width*(col+1)/columns)-x-1,h=Math.round(image.height*(row+1)/rows)-y-1;
 g.drawImage(image,x,y,w,h,0,0,size,size);const p=g.getImageData(0,0,size,size),d=p.data;
 for(let i=0;i<d.length;i+=4){const r=d[i],gg=d[i+1],b=d[i+2],n=i/4,face=protectedFace(n%size/size,Math.floor(n/size)/size);if(d[i+3]<24||(!face&&((r>225&&gg<75&&b<100)||(r>220&&gg>212&&b<60)||(r>225&&b>225&&gg<75)||(gg>235&&b>235&&r<40)||(b>235&&r<45&&gg<105))))d[i+3]=0;}
 // Retain the single connected cabin/people silhouette, rejecting matte debris.
 const seen=new Uint8Array(size*size),queue=new Int32Array(size*size);let largest=[];
 for(let n=0;n<seen.length;n++){if(seen[n]||d[n*4+3]<45)continue;let head=0,tail=1;queue[0]=n;seen[n]=1;const cells=[];while(head<tail){const at=queue[head++],x=at%size,y=(at/size)|0;cells.push(at);for(let yy=Math.max(0,y-1);yy<=Math.min(size-1,y+1);yy++)for(let xx=Math.max(0,x-1);xx<=Math.min(size-1,x+1);xx++){const nn=yy*size+xx;if(!seen[nn]&&d[nn*4+3]>=45){seen[nn]=1;queue[tail++]=nn;}}}if(cells.length>largest.length)largest=cells;}
 const keep=new Uint8Array(size*size);largest.forEach(n=>keep[n]=1);for(let n=0;n<keep.length;n++)if(!keep[n])d[n*4+3]=0;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){if(protectedFace(x/size,y/size))continue;const at=(y*size+x)*4;if(d[at]>246&&d[at+1]>246&&d[at+2]>246){let empty=0;for(const [dx,dy]of[[-2,0],[2,0],[0,-2],[0,2]]){const xx=x+dx,yy=y+dy;if(xx<0||xx>=size||yy<0||yy>=size||!keep[yy*size+xx])empty++;}if(empty>=1)d[at+3]=0;}}
 // Generated atlas matte sometimes forms an opaque, connected white fringe.
 // Only the head-space edge is decontaminated; protected face/ear areas are exact.
 const stableAlpha=new Uint8Array(size*size);for(let n=0;n<stableAlpha.length;n++)stableAlpha[n]=d[n*4+3];
 for(let y=0;y<size*.38;y++)for(let x=0;x<size;x++){
  const nx=x/size,ny=y/size;if(protectedFace(nx,ny))continue;
  const p=(y*size+x)*4,r=d[p],gg=d[p+1],b=d[p+2],white=Math.min(r,gg,b)>195&&Math.max(r,gg,b)-Math.min(r,gg,b)<32,marker=(r-gg>75&&r-b>90)||(r-b>100&&gg-b>70&&b<120);
  let edge=false;if(white||marker)for(let yy=Math.max(0,y-5);yy<=Math.min(size-1,y+5)&&!edge;yy++)for(let xx=Math.max(0,x-5);xx<=Math.min(size-1,x+5);xx++)if(stableAlpha[yy*size+xx]<32){edge=true;break;}
  if(d[p+3]<210||((white||marker)&&edge))d[p+3]=0;
 }
 for(let n=0;n<d.length;n+=4)if(!d[n+3]){d[n]=0;d[n+1]=0;d[n+2]=0;}
 g.putImageData(p,0,0);return{canvas:c,pixels:p};
}
function register(reference,frame,root,size,color){
 const x0=Math.round(root[0]*size),y0=Math.round(root[1]*size),x1=Math.round((root[0]+root[2])*size),y1=Math.round((root[1]+root[3])*size),a=reference.data,b=frame.data,range=Math.round(size*.035);
 let best={x:0,y:0,score:Infinity};
 for(let dy=-range;dy<=range;dy++)for(let dx=-range;dx<=range;dx++){
  let err=0,n=0;for(let y=y0;y<y1;y+=2)for(let x=x0;x<x1;x+=2){const p=(y*size+x)*4;if(!color(a[p],a[p+1],a[p+2])||a[p+3]<150)continue;const xx=x-dx,yy=y-dy;if(xx<0||xx>=size||yy<0||yy>=size)continue;const q=(yy*size+xx)*4;err+=Math.abs(a[p]-b[q])+Math.abs(a[p+1]-b[q+1])+Math.abs(a[p+2]-b[q+2])+(b[q+3]<150?150:0);n++;}
  const score=n?err/n+Math.abs(dx)*.04+Math.abs(dy)*.04:Infinity;if(score<best.score)best={x:dx,y:dy,score};
 }return best;
}
function edgeWeight(x,y,poly,size){
 if(!inside(x/size,y/size,poly))return 0;let distance=Infinity;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const ax=poly[i][0]*size,ay=poly[i][1]*size,bx=poly[j][0]*size,by=poly[j][1]*size,dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy))),dd=Math.hypot(x-ax-t*dx,y-ay-t*dy);distance=Math.min(distance,dd);
 }return Math.max(0,Math.min(1,(distance-.5)/3));
}
class DrivingHairV3{
 constructor(){this.sequences={};this.ready=false;this.errors={};this.lastFrame=null;this.paths=['assets/frames/together-near.png',ROOT+'hair-cleanplate-v3.png',...ID.map(k=>CONFIG[k].src)];}
 async load(resolve=p=>(global.STUDY_ASSETS||{})[p]||p){
  try{
   const files=await Promise.all(this.paths.map(async p=>loadImage(await resolve(p)))),source=files[0],clean=files[1],size=Math.round(source.width/4)-2;this.size=size;
   for(let a=0;a<ID.length;a++){
    const action=ID[a],spec=CONFIG[action],fixed=extract(source,0,a,4,3,size),plate=extract(clean,0,a,4,3,size),base=fixed.pixels.data.slice(),old=fixed.pixels.data,cl=plate.pixels.data,erase=new Uint8Array(size*size);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){const p=(y*size+x)*4;for(const r of REGIONS)if(inside(x/size,y/size,r.poly)&&old[p+3]>24&&r.color(old[p],old[p+1],old[p+2])){erase[y*size+x]=1;break;}}
    // The static clean plate replaces the whole free-tip region, removing old
    // highlights as well as dark outlines. Face/body regions are never included.
    for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(REGIONS.some(r=>inside(x/size,y/size,r.poly))){const p=(y*size+x)*4;base.set(cl.subarray(p,p+4),p);}
    const weights=new Float32Array(size*size);for(let y=0;y<size;y++)for(let x=0;x<size;x++)weights[y*size+x]=Math.max(...REGIONS.map(r=>edgeWeight(x,y,r.poly,size)));
    const frames=[],metadata=[],painted=Array.from({length:spec.count},(_,f)=>extract(files[2+a],f%4,(f/4)|0,4,spec.rows,size));
    const offsets=REGIONS.map(r=>{const all=painted.map(f=>register(fixed.pixels,f.pixels,r.root,size,r.color)),middle=Math.floor(all.length/2);return{x:all.map(v=>v.x).sort((a,b)=>a-b)[middle],y:all.map(v=>v.y).sort((a,b)=>a-b)[middle]};});
    for(let f=0;f<spec.count;f++){
     const drawn=painted[f],data=base.slice(),regions=[];
     for(const r of REGIONS){
      const offset=offsets[REGIONS.indexOf(r)],mask=new Uint8Array(size*size),d=drawn.pixels.data;let written=0;
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){if(!inside(x/size,y/size,r.poly))continue;const xx=x-offset.x,yy=y-offset.y;if(xx<0||xx>=size||yy<0||yy>=size)continue;const q=(yy*size+xx)*4;if(d[q+3]>=45&&r.color(d[q],d[q+1],d[q+2]))mask[y*size+x]=1;}
      // Close tiny colour gaps so a highlighted lock stays a solid painted lock.
      const dilated=new Uint8Array(mask.length),closed=new Uint8Array(mask.length);
      for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++){for(let yy=y-1;yy<=y+1;yy++)for(let xx=x-1;xx<=x+1;xx++)if(mask[yy*size+xx])dilated[y*size+x]=1;}
      for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++){let full=true;for(let yy=y-1;yy<=y+1&&full;yy++)for(let xx=x-1;xx<=x+1;xx++)if(!dilated[yy*size+xx]){full=false;break;}if(full)closed[y*size+x]=1;}
      if(r.name==='qing')for(let x=0;x<size;x++){let top=size,bottom=-1;for(let y=0;y<size;y++)if(closed[y*size+x]){top=Math.min(top,y);bottom=Math.max(bottom,y);}if(bottom>top)for(let y=top;y<=bottom;y++)closed[y*size+x]=1;}
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){if(!closed[y*size+x]||!inside(x/size,y/size,r.poly))continue;const xx=x-offset.x,yy=y-offset.y;if(xx<0||xx>=size||yy<0||yy>=size)continue;const q=(yy*size+xx)*4;if(d[q+3]<45)continue;const p=(y*size+x)*4;data.set(d.subarray(q,q+4),p);written++;}
      regions.push({name:r.name,x:offset.x,y:offset.y,pixels:written});
     }
     // A fixed three-pixel registration seam joins the original strands to the
     // redrawn tips. This blends spatial layer edges, never animation frames.
     for(let n=0;n<weights.length;n++){const w=weights[n];if(w>=1)continue;const p=n*4;for(let k=0;k<4;k++)data[p+k]=Math.round(old[p+k]*(1-w)+data[p+k]*w);}
     for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(protectedFace(x/size,y/size)){const p=(y*size+x)*4;data.set(old.subarray(p,p+4),p);}
     for(let n=0;n<data.length;n+=4)if(!data[n+3]){data[n]=0;data[n+1]=0;data[n+2]=0;}
     const c=create(size,size),g=c.getContext('2d'),p=g.createImageData(size,size);p.data.set(data);g.putImageData(p,0,0);frames.push(c);metadata.push({frame:f,regions});
    }
    this.sequences[action]={frames,fps:spec.fps,count:spec.count,metadata,cycleMs:1500};delete this.errors[action];
   }
   this.ready=true;return{ready:true,counts:Object.fromEntries(ID.map(k=>[k,this.sequences[k].count])),fixedBody:true,hairOnly:true};
  }catch(e){this.errors.load=e.message;return{ready:false,errors:this.errors};}
 }
 frameAt(action,time){const s=this.sequences[action]||this.sequences.listening;if(!s)return null;const index=Math.floor((((Number(time)||0)%1500)+1500)%1500/1500*s.count);return{action:ID.includes(action)?action:'listening',index,count:s.count,image:s.frames[index],cycleMs:1500};}
 draw(ctx,action,time,rect){const f=this.frameAt(action,time);if(!f)return false;const r=Array.isArray(rect)?{x:rect[0],y:rect[1],width:rect[2],height:rect[3]}:rect;ctx.drawImage(f.image,0,0,this.size,this.size,r.x,r.y||0,r.width,r.height);this.lastFrame={action:f.action,index:f.index,independentFrames:f.count,fixedFace:true,fixedBody:true,hairOnly:true,cycleMs:1500};return this.lastFrame;}
}
DrivingHairV3.REGIONS=REGIONS.map(r=>({name:r.name,polygon:r.poly}));
DrivingHairV3.FACE_GUARDS=[[.23,.045,.425,.30],[.64,.10,.895,.35],[.41,.30,.65,.58]];
DrivingHairV3.FILES=CONFIG;
global.DrivingHairV3=DrivingHairV3;
})(typeof window==='undefined'?globalThis:window);

