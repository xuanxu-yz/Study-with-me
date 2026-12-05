/* Complete seated figure and registered furniture, four drawn frames per activity.
   No sliced torso, colour-threshold hands, ellipse tabletop or coffee overlay. */
(function(global){'use strict';
const BASE='assets/minato-near-v4/',ACTIONS=['writing','reading','typing','idle-a','idle-b','angry','happy','neutral'];
const FILES=Object.fromEntries(ACTIONS.map(a=>[a,BASE+'minato-near-'+a+'-animation-v4.png']));
const image=src=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error('Missing seated illustration '+src));im.src=src;});
class MinatoNearV4{
constructor(){this.ready=false;this.images={};this.lastFrame=null;}
async load(resolve=p=>(global.STUDY_ASSETS||{})[p]||p){if(this.ready)return{ready:true,cached:true};await Promise.all(Object.entries(FILES).map(async([k,p])=>this.images[k]=await image(await resolve(p))));this.ready=true;return{ready:true,independentMotionFrames:32,activities:8};}
draw(ctx,state,rect){if(!this.ready)return null;const action=FILES[state.action]?state.action:'neutral',im=this.images[action],index=Math.floor((((state.progress||0)%1)+1)%1*4),sw=im.width/2,sh=im.height/2;
ctx.save();ctx.imageSmoothingEnabled=false;ctx.beginPath();ctx.rect(rect.x,rect.y,rect.width,rect.height);ctx.clip();ctx.filter=state.period==='night'?'brightness(.85) saturate(.92)':state.period==='dusk'?'sepia(.07) saturate(.96)':'none';ctx.drawImage(im,index%2*sw,Math.floor(index/2)*sh,sw,sh,rect.x,rect.y,rect.width,rect.height);ctx.restore();this.lastFrame={scene:'minato',action,frameIndex:index,frameCount:4,integratedFurniture:true,coffee:false,x:rect.x+rect.width*.36,y:rect.y+rect.height*.14,width:rect.width*.61,height:rect.height*.86};return this.lastFrame;}
}
MinatoNearV4.ASSETS=Object.values(FILES);global.MinatoNearV4=MinatoNearV4;
})(typeof window==='undefined'?globalThis:window);
