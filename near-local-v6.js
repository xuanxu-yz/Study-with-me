/* Front-facing desks. Original actor positions, hands and props stay registered. */
(function(global){'use strict';
const CELL=627,BACK=480,TOP=420,FILE='assets/repairs-v6/front-desks-v6.png',SMILES={qing:[0,0,3,3],jennifer:[0,0,2,3]},cache=new WeakMap();let desk,loading;
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
function load(resolve=p=>global.STUDY_ASSETS?.[p]||p){if(desk)return Promise.resolve({ready:true});if(loading)return loading;return loading=new Promise((ok,no)=>{const im=new Image();im.onload=()=>{desk=im;ok({ready:true,frontFacing:true});};im.onerror=()=>no(Error('Missing front desk'));Promise.resolve(resolve(FILE)).then(src=>im.src=src);});}
function inside(x,y,poly){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;}
const JARM=[[350,420],[525,420],[521,455],[505,478],[479,482],[447,479],[418,470],[390,462],[365,456],[350,448]];
const QARM=[[400,420],[555,420],[555,455],[538,480],[510,495],[484,490],[452,479],[428,474],[411,462]];
const QLEFT=[[182,420],[287,420],[286,449],[267,466],[225,478],[199,471],[183,455]];
const JBOOK=[[112,420],[335,420],[345,449],[328,477],[277,487],[191,470],[112,456]];
const QBOOK=[[177,420],[417,420],[431,459],[416,481],[278,488],[178,464]];
function objectsFor(scene,action){const polygons=[];if(scene==='jennifer'){
 polygons.push(JARM.map(([x,y])=>[x,Math.min(480,y)]));
 if(action==='typing')polygons.push([[92,420],[343,420],[345,455],[339,477],[235,493],[119,471]]);
 else if(action==='reading')polygons.push([[142,420],[356,420],[373,448],[344,468],[286,484],[209,463],[157,453],[144,440]]);
 else if(action==='idle-a')polygons.push([[154,420],[418,420],[399,448],[381,466],[343,480],[175,480],[164,461]]);
 else{polygons.push(JBOOK);if(action==='neutral')polygons.push([[309,477],[389,477],[385,490],[359,501],[337,498],[317,491]]);}
 }else{
 polygons.push(QARM,QLEFT);
 if(action==='typing')polygons.push([[140,420],[420,420],[429,477],[427,497],[300,517],[179,490]]);
 else if(action==='reading')polygons.push([[230,420],[420,420],[437,473],[428,501],[335,515],[292,506],[248,471]]);
 else if(action==='idle-b')polygons.push([[280,454],[505,454],[511,480],[490,507],[349,514],[274,501]]);
 else if(action!=='idle-a'&&action!=='neutral')polygons.push(QBOOK);
 if(action==='idle-a')polygons.push([[349,479],[445,479],[448,493],[395,501],[349,491]]);
 if(action==='neutral')polygons.push([[230,476],[302,476],[304,489],[274,496],[237,490]],[[358,477],[443,477],[433,490],[382,495]]);
 polygons.push([[39,444],[151,444],[161,481],[154,526],[65,538],[39,520]]);
 }
 return polygons;
}

function layer(im,scene,action,index){let map=cache.get(im);if(!map){map=new Map();cache.set(im,map);}if(map.has(index))return map.get(index);
 const original=canvas(CELL,CELL),o=original.getContext('2d'),sx=index%2*CELL,sy=Math.floor(index/2)*CELL;o.imageSmoothingEnabled=false;o.drawImage(im,sx,sy,CELL,CELL,0,0,CELL,CELL);
 const out=canvas(CELL,CELL),g=out.getContext('2d');g.imageSmoothingEnabled=false;const row=scene==='qing'?0:1;g.drawImage(desk,2,row*desk.height/2+2,desk.width-4,desk.height/2-4,0,TOP,CELL,CELL-TOP);
 const mask=canvas(CELL,CELL),m=mask.getContext('2d');m.fillStyle='#fff';for(const p of objectsFor(scene,action)){m.beginPath();p.forEach(([x,y],i)=>i?m.lineTo(x,y):m.moveTo(x,y));m.closePath();m.fill();}
 const lamp=scene==='qing'?[54,({writing:434,reading:438,typing:439,'idle-a':450,'idle-b':433,angry:440,happy:452,neutral:439}[action]||438),49,13]:[52,441,54,15];m.beginPath();m.ellipse(...lamp,0,0,Math.PI*2);m.fill();m.fillRect(lamp[0]-8,TOP,16,lamp[1]-TOP);
 if(scene==='qing'){
  const pots={writing:[45,532],reading:[48,548],typing:[45,550],'idle-a':[55,563],'idle-b':[45,546],angry:[44,531],happy:[47,558],neutral:[44,549]},pot=pots[action]||pots.writing;m.beginPath();m.ellipse(pot[0],pot[1],36,23,0,0,Math.PI*2);m.fill();
  const p=o.getImageData(0,TOP,175,CELL-TOP),d=p.data;for(let y=TOP;y<CELL;y++)for(let x=0;x<175;x++){const i=((y-TOP)*175+x)*4,r=d[i],v=d[i+1],b=d[i+2];if((y<560||(x>60&&x<125))&&v>r*.93&&b<v*.8)m.fillRect(x,y,1,1);}
  if(action==='idle-a'){m.beginPath();m.ellipse(296,501,33,16,0,0,Math.PI*2);m.fill();}
 }
 // No colour removal is applied to the person. These source contours keep the
 // native hands, sleeves and props intact, without moving or fitting them.
 const objects=canvas(CELL,CELL),c=objects.getContext('2d');c.drawImage(original,0,0);c.globalCompositeOperation='destination-in';c.drawImage(mask,0,0);c.globalCompositeOperation='source-over';
 const matte=c.getImageData(0,0,CELL,CELL),md=matte.data,smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 for(let y=TOP;y<CELL;y++)for(let x=0;x<CELL;x++){const z=(y*CELL+x)*4;if(!md[z+3])continue;const lampPart=((x-lamp[0])/lamp[2])**2+((y-lamp[1])/lamp[3])**2<1||(Math.abs(x-lamp[0])<9&&y<lamp[1]);const reading=scene==='qing'&&action==='reading'&&inside(x,y,[[250,420],[418,420],[430,473],[424,497],[337,509],[294,501],[252,469]]);if(lampPart||reading)continue;const r=md[z],v=md[z+1],b=md[z+2],wood=smooth((v/(b+1)-1.45)/.35)*smooth((r/(v+1)-1.12)/.25);md[z+3]*=1-wood;}
 c.putImageData(matte,0,0);g.save();g.beginPath();g.rect(0,TOP,CELL,CELL-TOP);g.clip();g.drawImage(objects,0,0);g.restore();map.set(index,out);return out;
}
function draw(near,ctx,visual,rect){const smile=visual.action==='happy'&&SMILES[visual.scene],phase=Number.isFinite(visual.progress)?visual.progress:0,pos=Math.floor(((phase%1+1)%1)*4),selection=smile?{...visual,progress:(smile[pos]+.5)/4}:visual,frame=near.draw(ctx,selection,rect);if(!frame||!desk)return frame;const im=near.images[frame.scene]?.[frame.action];if(!im)return frame;const span=Math.max(rect.width,rect.height),x=rect.x+(rect.width-span)/2,y=rect.y+(rect.height-span)/2;ctx.save();ctx.beginPath();ctx.rect(rect.x,rect.y,rect.width,rect.height);ctx.clip();ctx.imageSmoothingEnabled=false;ctx.filter=visual.period==='night'?'brightness(.85) saturate(.92)':visual.period==='dusk'?'sepia(.07) saturate(.96)':'none';ctx.drawImage(layer(im,frame.scene,frame.action,frame.frameIndex),1,1,CELL-2,CELL-2,x,y,span,span);ctx.restore();return frame;}
function deskMask(scene,action,rect){const polygons=[[[0,TOP-2],[CELL,TOP-2],[CELL,CELL],[0,CELL]]];if(!rect)return polygons;const span=Math.max(rect.width,rect.height),x=rect.x+(rect.width-span)/2,y=rect.y+(rect.height-span)/2,scale=span/(CELL-2);return polygons.map(poly=>poly.map(([u,v])=>[x+(u-1)*scale,y+(v-1)*scale]));}
global.NearLocalV6=Object.freeze({load,draw,deskMask,ASSETS:[FILE],frontFacing:true,actorTransform:false});
})(typeof window==='undefined'?globalThis:window);
