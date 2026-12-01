/* Local near-view glass-wall/mouth overlays. Source 32 pose frames stay unchanged. */
(function(global){'use strict';
const ACTIONS=['writing','reading','typing','idle-a','idle-b','angry','happy','neutral'];
const BASE='assets/minato-near-glass-v6/',FILES={glass:BASE+'glass-wall-conditions-v6.png',mouth:BASE+'happy-mouth-local-v6.png'};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const image=src=>new Promise((yes,no)=>{const im=new Image();im.onload=()=>yes(im);im.onerror=()=>no(Error('Missing Minato glass patch '+src));im.src=src;});
const index=state=>Math.floor((((state.progress||0)%1)+1)%1*4);
function makeBackgroundMask(frame,clearPictureReference){
 const w=frame.width,h=frame.height,source=frame.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
 const mask=new Uint8Array(w*h),candidate=new Uint8Array(w*h),queue=new Int32Array(w*h);
 const top=59,bottom=330;
 for(let y=top;y<bottom;y++)for(let x=20;x<w;x++){const i=y*w+x,p=i*4,r=source[p],g=source[p+1],b=source[p+2];candidate[i]=r>g+12&&g>b+5&&r>120&&g>70?1:0;}
 let head=0,tail=0;
 const seed=(x,y)=>{const i=y*w+x;if(candidate[i]&&!mask[i]){mask[i]=1;queue[tail++]=i;}};
 for(let x=22;x<w-2;x+=3)seed(x,65);
 while(head<tail){const i=queue[head++],x=i%w;for(const j of [i-1,i+1,i-w,i+w])if(j>=0&&j<mask.length&&Math.abs(j%w-x)<=1&&candidate[j]&&!mask[j]){mask[j]=1;queue[tail++]=j;}}
 // The two old art frames are background, not furniture. The rightmost edge
 // is trimmed against the existing dark hair boundary, not a fitted torso.
 for(let y=105;y<202;y++)for(let x=130;x<250;x++)mask[y*w+x]=1;
 for(let y=129;y<193;y++){
  let boundary=294,run=0;
  const ref=(y*w+254)*4;
  for(let x=335;x>=275;x--){const p=(y*w+x)*4;let low=255,high=0;for(let dy=-1;dy<=1;dy++)for(let dx=-2;dx<=2;dx++){const r=source[((y+dy)*w+x+dx)*4];low=Math.min(low,r);high=Math.max(high,r);}const isWall=Math.abs(source[p]-source[ref])<36&&Math.abs(source[p+1]-source[ref+1])<32&&Math.abs(source[p+2]-source[ref+2])<32&&high-low<45;run=isWall?run+1:0;if(run>=4&&x<=314){boundary=x+4;break;}}
  const end=Math.max(275,Math.min(317,boundary-2));for(let x=260;x<end;x++)mask[y*w+x]=1;
 }
 // Idle-a exposes the old picture's upper corner. A strict local match can
 // identify residual frame pixels without cutting the overlapping hair.
 if(clearPictureReference)for(let y=129;y<160;y++)for(let x=278;x<319;x++){
  const i=y*w+x;if(mask[i])continue;const p=i*4;let max=0,error=0;
  for(let k=0;k<3;k++)max=Math.max(max,Math.abs(source[p+k]-clearPictureReference[p+k]));
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)for(let k=0;k<3;k++){const q=((y+dy)*w+x+dx)*4+k;error+=Math.abs(source[q]-clearPictureReference[q]);}
  if(max<29&&error/27<18)mask[i]=1;
 }
 // Native ceiling corner shade is also wall. Keep the overhead lamps below.
 for(let y=59;y<100;y++)for(let x=22;x<103;x++)mask[y*w+x]=1;
 for(let y=59;y<80;y++)for(let x=103;x<w;x++)mask[y*w+x]=1;
 // Preserve sofa/table/chairs and every original plant highlight. The large
 // sofa is a solid foreground object; its warm upholstery can match the wall.
 for(let y=220;y<330;y++)for(let x=26;x<345;x++)mask[y*w+x]=0;
 for(let y=90;y<270;y++)for(let x=0;x<120;x++){const i=y*w+x,p=i*4,r=source[p],g=source[p+1],b=source[p+2];if(g>r*.78&&b<g*.83)mask[i]=0;}
 // Skin and cream/olive fabric have warmer highlights than the wall model.
 // They remain source pixels even if a tiny outline gap joins a flood region.
 for(let y=130;y<330;y++)for(let x=280;x<550;x++){const i=y*w+x,p=i*4,r=source[p],g=source[p+1],b=source[p+2],skin=x>=320&&x<=465&&y>=145&&y<=285&&r>155&&r-g>45&&g-b>31,fabric=y>=245&&r-g<=55&&g-b>=20;if(skin||fabric)mask[i]=0;}
 for(const box of [[355,178,414,245],[360,250,450,325]])for(let y=box[1];y<box[3];y++)for(let x=box[0];x<box[2];x++)mask[y*w+x]=0;
 // Coffee display parts are warm, so colour alone cannot distinguish them
 // from plaster. These tight, registered object regions are always original.
 const coffeeBoxes=[[492,81,532,120],[530,97,558,120],[557,76,595,120],[597,92,627,120],[486,115,627,130],[467,142,505,230],[507,145,618,229],[456,225,627,330],[604,202,627,258]];
 for(const box of coffeeBoxes)for(let y=box[1];y<box[3];y++)for(let x=box[0];x<box[2];x++)mask[y*w+x]=0;
 // The right recessed lights are original ceiling/furniture pixels.
 for(const box of [[490,63,505,71],[536,63,550,72]])for(let y=box[1];y<box[3];y++)for(let x=box[0];x<box[2];x++)mask[y*w+x]=0;
 const out=canvas(w,bottom-top),ctx=out.getContext('2d'),pixels=ctx.createImageData(w,bottom-top);
 for(let y=top;y<bottom;y++)for(let x=0;x<w;x++)if(mask[y*w+x]){const p=((y-top)*w+x)*4;pixels.data[p]=255;pixels.data[p+1]=255;pixels.data[p+2]=255;pixels.data[p+3]=255;}
 ctx.putImageData(pixels,0,0);return{image:out,width:w,height:bottom-top,top,fullHeight:h};
}
class MinatoNearGlassV6{
 constructor(){this.ready=false;this.images={};this.masks={};this.happy=[];this.cache=new Map();this.sourceFrames={};}
 async load(resolve=p=>global.STUDY_ASSETS?.[p]||p,near){
  await Promise.all(Object.entries(FILES).map(async([k,p])=>this.images[k]=await image(await resolve(p))));
  await Promise.all(ACTIONS.map(async action=>this.sourceFrames[action]=near?.images?.[action]||await image(await resolve('assets/minato-near-v4/minato-near-'+action+'-animation-v4.png'))));
  const reference=canvas(627,627),referenceContext=reference.getContext('2d',{willReadFrequently:true}),referenceImage=this.sourceFrames['idle-a'];referenceContext.drawImage(referenceImage,0,0,referenceImage.width/2,referenceImage.height/2,0,0,627,627);const pictureReference=referenceContext.getImageData(0,0,627,627).data;
  for(const action of ACTIONS){const im=this.sourceFrames[action];this.masks[action]=[];
   for(let i=0;i<4;i++){const w=Math.round(im.width/2),h=Math.round(im.height/2),f=canvas(w,h),c=f.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(im,i%2*im.width/2,Math.floor(i/2)*im.height/2,im.width/2,im.height/2,0,0,w,h);this.masks[action].push(makeBackgroundMask(f,pictureReference));}
  }
  for(let i=0;i<4;i++){const c=canvas(120,100),ctx=c.getContext('2d'),im=this.images.mouth;ctx.imageSmoothingEnabled=false;ctx.drawImage(im,i%2*im.width/2,Math.floor(i/2)*im.height/2,im.width/2,im.height/2,0,0,120,100);const m=canvas(120,100),mc=m.getContext('2d');mc.filter='blur(1px)';mc.fillStyle='#000';mc.beginPath();mc.ellipse(52,44,24,20,0,0,Math.PI*2);mc.fill();ctx.globalCompositeOperation='destination-in';ctx.drawImage(m,0,0);this.happy.push(c);}
  this.ready=true;return{ready:true,backgroundMasks:32,glassConditions:9,mouthOnlyPatches:4,sourcePoseFramesRewritten:false};
 }
 _condition(state){return(state.period==='night'?6:state.period==='dusk'?3:0)+(state.weather==='snowy'?2:state.weather==='rainy'?1:0);}
 getMeta(rect){return{backgroundROI:{x:rect.x,y:rect.y+59/627*rect.height,width:rect.width,height:271/627*rect.height},glassPlane:[[0,59/627],[1,59/627],[1,330/627],[0,330/627]],mouthROI:{x:328,y:184,width:120,height:100,units:'native pose-cell pixels'},happyRecommendation:{calmStaticFrame:0,keepOriginalFourFrames:true,mouthOnly:true},sourceFrameSize:[627,627],maskMethod:'per-frame wall-connected component plus explicit ceiling/art-frame and furniture protection; original foreground pixels remain unchanged'};}
 getMask(action,frameIndex=0){return this.masks[action]?.[frameIndex]||null;}
 drawBackground(ctx,state,rect){if(!this.ready||state.scene!=='minato')return null;const action=this.masks[state.action]?state.action:'neutral',i=index(state),condition=this._condition(state),key=action+':'+i+':'+condition,m=this.masks[action][i];let overlay=this.cache.get(key);
  if(!overlay){overlay=canvas(m.width,m.height);const c=overlay.getContext('2d'),im=this.images.glass;c.imageSmoothingEnabled=false;c.drawImage(im,condition%3*im.width/3,Math.floor(condition/3)*im.height/3,im.width/3,im.height/3,0,0,m.width,m.height);c.globalCompositeOperation='destination-in';c.drawImage(m.image,0,0);this.cache.set(key,overlay);if(this.cache.size>12)this.cache.delete(this.cache.keys().next().value);}
  const box=this.getMeta(rect).backgroundROI;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(overlay,box.x,box.y,box.width,box.height);ctx.restore();return{...box,action,frameIndex:i,condition,backgroundOnly:true};
 }
 drawHappyMouth(ctx,state,rect){if(!this.ready||state.scene!=='minato'||state.action!=='happy')return null;const i=index(state),x=rect.x+328/627*rect.width,y=rect.y+184/627*rect.height;ctx.save();ctx.imageSmoothingEnabled=false;ctx.filter=state.period==='night'?'brightness(.85) saturate(.92)':state.period==='dusk'?'sepia(.07) saturate(.96)':'none';ctx.drawImage(this.happy[i],x,y,120/627*rect.width,100/627*rect.height);ctx.restore();return{x,y,width:120/627*rect.width,height:100/627*rect.height,frameIndex:i,mouthOnly:true};}
 draw(ctx,state,rect,options={}){const background=this.drawBackground(ctx,state,rect);const mouth=options.happyMouth===false?null:this.drawHappyMouth(ctx,state,rect);return{background,mouth};}
}
MinatoNearGlassV6.ASSETS=Object.values(FILES);MinatoNearGlassV6.ACTIONS=ACTIONS;global.MinatoNearGlassV6=MinatoNearGlassV6;
})(typeof window==='undefined'?globalThis:window);
