/* Locked-camera coastal driving layer, v2.
 * Actor/car frames are independent raster frames. No mesh, bob, rotation, or
 * animated rescaling is applied to the car, cabin, or people.
 * The entire road/shoulder/terrain shares one rolling world projection.
 * Distant sky/headland stays fixed; plant wind uses drawn PNG keyframes.
 */
(function(global){
 'use strict';
 const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mod=(v,n)=>((v%n)+n)%n;
 const ROOT='assets/art/driving-v2/';
 const ROAD_ROOT='assets/art/driving-v4/';
 const FILES={road:ROAD_ROOT+'horizon-v4.png',car:ROOT+'car-rear-v2.png',palm:ROOT+'palm-v2.png',seaClear:'assets/repairs-v10/ocean-sunny.png',listening:ROOT+'right-listening-v2.png',watching:ROOT+'right-watching-v2.png',resting:ROOT+'right-resting-v2.png',roadConditions:ROAD_ROOT+'horizon-v4.png',groundTiles:ROAD_ROOT+'ground-tiles-v4.png',plantSway:ROAD_ROOT+'plant-sway-v4.png',sun:ROOT+'sun-disk-v2.png',carSheet:'assets/driving-v5/car-occupants-v5.png',referenceCarSheet:ROOT+'car-occupants-v2.png'};
 const ACTIONS=['listening','watching','resting'];
 const LOOP=1472,SPEED=14,NEAR=18;
 const createCanvas=(w,h)=>{const out=document.createElement('canvas');out.width=Math.max(1,Math.ceil(w));out.height=Math.max(1,Math.ceil(h));return out;};
 const readImage=src=>new Promise((resolve,reject)=>{if(src&&typeof src==='object'&&(src.width||src.naturalWidth)){resolve(src);return;}const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('Unable to load '+src));img.src=src;});
 function polygon(ctx,points){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();}
 function ellipse(ctx,x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill();}
 function splitComponents(mask,w,h){
  const seen=new Uint8Array(mask.length),queue=new Int32Array(mask.length),all=[];
  for(let n=0;n<mask.length;n++){
   if(!mask[n]||seen[n])continue;let a=0,b=1;queue[0]=n;seen[n]=1;const cells=[];let minX=w,minY=h,maxX=-1,maxY=-1;
   while(a<b){const p=queue[a++],x=p%w,y=(p/w)|0;cells.push(p);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=w||yy>=h)continue;const i=yy*w+xx;if(mask[i]&&!seen[i]){seen[i]=1;queue[b++]=i;}}
   }
   all.push({cells,area:cells.length,minX,minY,maxX,maxY});
  }
  return all.sort((a,b)=>b.area-a.area);
 }
 function prepareTransparent(image,crop,options={}){
  const source=crop||{x:0,y:0,width:image.width,height:image.height},w=Math.round(source.width),h=Math.round(source.height);
  const out=createCanvas(w,h),ctx=out.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=false;ctx.drawImage(image,source.x,source.y,source.width,source.height,0,0,w,h);
  let pixels;try{pixels=ctx.getImageData(0,0,w,h);}catch(error){return{image:out,width:w,height:h,bounds:{x:0,y:0,width:w,height:h},rootX:.5,readable:false};}
  const d=pixels.data,mask=new Uint8Array(w*h);
  for(let i=0;i<mask.length;i++){
   const p=i*4,r=d[p],g=d[p+1],b=d[p+2];
   const marker=(r>225&&g<75&&b<100)||(r>220&&g>212&&b<60)||(b>235&&r<45&&g<105)||(g>235&&b>235&&r<40)||(r>225&&b>225&&g<75)||(options.plant&&g>218&&r<110&&b<110);
   if(d[p+3]<24||marker)d[p+3]=0;else if(d[p+3]>45)mask[i]=1;
  }
  const parts=splitComponents(mask,w,h),main=parts[0];if(!main)return{image:out,width:w,height:h,bounds:{x:0,y:0,width:w,height:h},rootX:.5,readable:true};
  const keep=new Uint8Array(w*h),minArea=options.palm?18:Math.max(24,main.area*.00006);
  parts.forEach((p,i)=>{if(i===0||(p.area>=minArea&&p.minX<main.maxX+30&&p.maxX>main.minX-30&&p.minY<main.maxY+30&&p.maxY>main.minY-30))p.cells.forEach(n=>keep[n]=1);});
  let minX=w,minY=h,maxX=-1,maxY=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x;if(!d[i*4+3])continue;let near=!!keep[i];
   for(let yy=-1;yy<=1&&!near;yy++)for(let xx=-1;xx<=1;xx++){const nx=x+xx,ny=y+yy;if(nx>=0&&nx<w&&ny>=0&&ny<h&&keep[ny*w+nx]){near=true;break;}}
   if(!near){d[i*4+3]=0;continue;}
   // Remove isolated hot-white matte pixels only at the transparent edge.
   if(options.sheet&&d[i*4]>248&&d[i*4+1]>248&&d[i*4+2]>248){let empty=0;for(const [xx,yy]of [[-2,0],[2,0],[0,-2],[0,2]]){const nx=x+xx,ny=y+yy;if(nx<0||nx>=w||ny<0||ny>=h||d[(ny*w+nx)*4+3]<20)empty++;}if(empty>=2){d[i*4+3]=0;continue;}}
   minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
  }
  ctx.putImageData(pixels,0,0);
  const bounds={x:minX,y:minY,width:maxX-minX+1,height:maxY-minY+1};
  let sum=0,total=0;for(let y=Math.max(minY,maxY-Math.round(bounds.height*.035));y<=maxY;y++)for(let x=minX;x<=maxX;x++){const alpha=d[(y*w+x)*4+3]/255;if(alpha>.5){sum+=x;total++;}}
  const rootX=total?(sum/total-minX)/bounds.width:.5;
  return{image:out,width:w,height:h,bounds,rootX,readable:true};
 }

 class DrivingLoop{
  constructor(config={}){
   this.width=config.width||1672;this.height=config.height||941;this.split=config.split||.425;
   this.applyLighting=config.applyLighting!==false;this.debug=!!config.debug;this.assets={};this.errors={};this.ready=false;this.loading=null;this.sequences={};this.leftSequences={};this.lastFrame=null;
   this.resolve=path=>(global.STUDY_ASSETS||{})[path]||path;
   this.windowPolygon=[[0,0],[1,0],[1,1],[0,1]];
   this.wavelets=Array.from({length:420},(_,i)=>({x:mod(Math.sin((i+1)*12.9898)*43758.5453,1),depth:mod(Math.sin((i+5)*9.413)*12923.831,1),phase:mod(Math.sin((i+3)*33.734)*47593.32,TAU)}));
  }
  resize(width,height,split){this.width=Math.max(1,Number(width)||this.width);this.height=Math.max(1,Number(height)||this.height);if(split!=null)this.split=clamp(split,.25,.65);return this;}
  async _resolve(path){return typeof this.resolve==='function'?await this.resolve(path):(this.resolve&&this.resolve[path])||path;}
  async _image(path){return readImage(await this._resolve(path));}
  async load(assetResolver){
   if(assetResolver)this.resolve=assetResolver;if(this.loading)return this.loading;
   this.loading=(async()=>{
    const Hair=global.DrivingPerformanceV5||global.DrivingHairV4;if(Hair){this.hair=new Hair();await this.hair.load(this.resolve);}
    await Promise.all(Object.entries(FILES).map(async([key,path])=>{
     if(this.assets[key])return;
     try{
      const image=await this._image(path);
      if(key==='referenceCarSheet'){const x0=1,x1=Math.round(image.width/4)-1,y0=1,y1=Math.round(image.height/3)-1;this.assets[key]=prepareTransparent(image,{x:x0,y:y0,width:x1-x0,height:y1-y0},{sheet:true});}
      else if(key==='nearSheet'||key==='carSheet'){
       const rows={};for(let row=0;row<3;row++){const frames=[];for(let col=0;col<4;col++){
        const x0=Math.round(image.width*col/4)+1,x1=Math.round(image.width*(col+1)/4)-1,y0=Math.round(image.height*row/3)+1,y1=Math.round(image.height*(row+1)/3)-1;
        frames.push(prepareTransparent(image,{x:x0,y:y0,width:x1-x0,height:y1-y0},{sheet:true}));
       }rows[ACTIONS[row]]=frames;}
       this.assets[key]=rows;
       ACTIONS.forEach(action=>(key==='nearSheet'?this.sequences:this.leftSequences)[action]={frames:rows[action],fps:action==='listening'?3.2:action==='resting'?1.5:1.0,layout:key==='nearSheet'?'panel':'car'});
       
      }else if(key==='plantSway'){
       const rows=[];for(let row=0;row<4;row++){const frames=[];for(let col=0;col<4;col++){
        const x0=Math.round(image.width*col/4)+2,x1=Math.round(image.width*(col+1)/4)-2,y0=Math.round(image.height*row/4)+2,y1=Math.round(image.height*(row+1)/4)-2;
        frames.push(prepareTransparent(image,{x:x0,y:y0,width:x1-x0,height:y1-y0},{plant:true,palm:true}));
       }rows.push(frames);}this.assets[key]=rows;
      }else if(key==='roadConditions'||key==='seaConditions'||key==='groundTiles'){
       const rows=key==='roadConditions'?1:3,frames=[];for(let row=0;row<rows;row++)for(let col=0;col<3;col++){
        const x0=Math.round(image.width*col/3)+1,x1=Math.round(image.width*(col+1)/3)-1,y0=Math.round(image.height*row/rows)+1,y1=Math.round(image.height*(row+1)/rows)-1;
        frames.push({x:x0,y:y0,width:x1-x0,height:y1-y0});
       }this.assets[key]={image,width:image.width,height:image.height,frames};
      }else if(['car','palm','sun',...ACTIONS].includes(key))this.assets[key]=prepareTransparent(image,null,{palm:key==='palm',sheet:key==='sun'});
      else this.assets[key]={image,width:image.width,height:image.height};
      delete this.errors[key];
     }catch(error){this.errors[key]=error.message;}
    }));
    this.ready=!!(this.assets.road&&this.assets.car&&this.assets.palm&&this.assets.seaClear&&(this.assets.listening||this.sequences.listening));
    return{ready:this.ready,assets:Object.keys(this.assets),errors:Object.assign({},this.errors),hasRightSequence:!!(this.hair?.ready||this.sequences.listening),hasLeftSequence:!!this.leftSequences.listening,hasWeatherAtlas:!!(this.assets.roadConditions&&this.assets.seaClear),independentFrames:this.hair?.ready?48:this.sequences.listening?12:0,leftIndependentFrames:this.leftSequences.listening?12:0};
   })().finally(()=>{this.loading=null;});return this.loading;
  }
  async registerSequence(action,descriptor){
   if(!ACTIONS.includes(action))throw new Error('Unknown driving activity: '+action);
   const options=Array.isArray(descriptor)?{frames:descriptor}:descriptor;
   let frames=[];
   if(options.frames){for(const source of options.frames){const image=await this._image(source);frames.push(prepareTransparent(image,null,{sheet:true}));}}
   else {
    const image=await this._image(options.src),columns=options.columns||4,rows=options.rows||1,row=options.row||0,count=options.count||columns;
    for(let i=0;i<count;i++){const col=i%columns,r=row+((i/columns)|0),x0=Math.round(image.width*col/columns)+1,x1=Math.round(image.width*(col+1)/columns)-1,y0=Math.round(image.height*r/rows)+1,y1=Math.round(image.height*(r+1)/rows)-1;frames.push(prepareTransparent(image,{x:x0,y:y0,width:x1-x0,height:y1-y0},{sheet:true}));}
   }
   this.sequences[action]={frames,fps:options.fps||2.5,layout:options.layout||'panel'};
   if(!this.assets.fixedCabin&&action==='listening')this._makeFixedCabin(frames[0]);return{action,frames:frames.length};
  }
  geometry(){
   const w=this.width,h=this.height,l=w*this.split;
   return{leftWidth:l,horizon:{x:l*.593,y:h*.43},car:{x:l*.503,y:h*.935,width:l*.342},right:{x:l,y:0,width:w-l,height:h},rightHorizon:h*.18};
  }
  _road(z){
   const g=this.geometry(),d=NEAR/Math.max(3,z+NEAR),yy=g.horizon.y+(this.height-g.horizon.y)*d;
   // The near lane is square to the existing car's rear axle. A slow bend is
   // confined to the distant coast; the vehicle never sits on a turning lane.
   const u=clamp((z-55)/350,0,1),bend=u*u*(3-2*u),laneAxis=g.car.x+g.leftWidth*.09*bend;
   const laneSpan=g.leftWidth*.43*d,left=laneAxis-laneSpan,median=laneAxis+laneSpan;
   return{d,y:yy,center:median,left,right:laneAxis+laneSpan*3,half:laneSpan*2,laneAxis};
  }
  _terrainHeight(x,worldZ){
   const inland=Math.max(0,-x-1.12);
   // Periodic in WORLD coordinates, including the grass/flower roots. The
   // shoulder stays flat while the inland ground rises into low soft slopes.
   return .075*(1-Math.exp(-inland*.55))*(.52+.30*Math.sin(TAU*mod(worldZ,LOOP)/368+.45)+.18*Math.cos(TAU*mod(worldZ,LOOP)/736));
  }
  _projectGround(x,z,worldZ,elevation=0){
   const p=this._road(z),g=this.geometry();
   return{x:p.laneAxis+x*g.leftWidth*.43*p.d,y:p.y-this.height*(this._terrainHeight(x,worldZ)+elevation)*p.d,d:p.d,z,worldZ:mod(worldZ,LOOP)};
  }
  _textureQuad(ctx,image,source,points,undercoat){
   const [p0,p1,p2,p3]=points;
   if(points.every(p=>p.y<-2)||points.every(p=>p.y>this.height+2)||points.every(p=>p.x<0)||points.every(p=>p.x>this.geometry().leftWidth))return;
   // Two affine patches are used ONLY on the moving ground. Neither camera,
   // car nor actor receives a transform or a frame-dependent fitted bound.
   if(undercoat){ctx.fillStyle=undercoat;polygon(ctx,points.map(p=>[p.x,p.y]));ctx.fill();}
   const triangle=(vertices,a,b,c,d,e,f)=>{
    if(Math.abs(a*d-b*c)<.00001)return;
    ctx.save();polygon(ctx,vertices.map(p=>[p.x,p.y]));ctx.clip();ctx.transform(a,b,c,d,e,f);
    ctx.drawImage(image,source.x,source.y,source.width,source.height,0,0,1,1);ctx.restore();
   };
   triangle([p0,p1,p2],p1.x-p0.x,p1.y-p0.y,p2.x-p1.x,p2.y-p1.y,p0.x,p0.y);
   triangle([p0,p2,p3],p2.x-p3.x,p2.y-p3.y,p3.x-p0.x,p3.y-p0.y,p0.x,p0.y);
  }
  _groundSurface(ctx,distance,condition){
   const atlas=this.assets.groundTiles;if(!atlas)return;
   const row=condition.row||0,g=this.geometry(),near=-7,far=900;
   const materials=[
    {column:1,x:[-12,-8,-4,-1.12]},
    {column:2,x:[-1.12,-1]},
    {column:0,x:[-1,3]},
    {column:2,x:[3,3.78]}
   ];
   const tones=[['#9dab69','#879359','#647a50'],['#93a0bd','#9995ac','#405b7c'],['#e4cbb7','#d8b5ad','#748399']];
   materials.forEach(material=>{const x0=material.x[0],x1=material.x[material.x.length-1],p=this._projectGround(x0,far,distance+far),q=this._projectGround(x1,far,distance+far);ctx.fillStyle=tones[material.column===1?0:material.column===0?1:2][row];polygon(ctx,[[g.horizon.x,g.horizon.y],[p.x,p.y],[q.x,q.y]]);ctx.fill();});
   // The depth unit differs from the lateral lane unit: at the near axle,
   // 46 depth units project to the same physical extent as 4 lateral units.
   // Mirrored 46-unit tiles (92-unit period) divide the 1472-unit loop exactly.
   // World Z, material V, slope height and object roots all advance together.
   for(let tile=Math.ceil((distance+far)/46);tile>=Math.floor((distance+near)/46);tile--){
    const tileZ=tile*46-distance,subdivisions=tileZ<80?8:tileZ<200?4:tileZ<450?2:1;
    for(let part=subdivisions-1;part>=0;part--){
    const step=46/subdivisions,wz=tile*46+part*step,z=wz-distance,z1=z+step;
    if(z1<near)continue;
    const reflected=mod(tile,2)===1,v0=part/subdivisions,v=reflected?1-v0-1/subdivisions:v0;
    materials.forEach(material=>{
     const f=atlas.frames[row*3+material.column];
     for(let j=0;j<material.x.length-1;j++){
      const x0=material.x[j],x1=material.x[j+1];let points=[this._projectGround(x0,z,wz),this._projectGround(x1,z,wz),this._projectGround(x1,z1,wz+step),this._projectGround(x0,z1,wz+step)];
      if(j%2)points=[points[1],points[0],points[3],points[2]];
      if(reflected)points=[points[3],points[2],points[1],points[0]];
      const source={x:f.x,y:f.y+v*f.height,width:f.width*Math.min(1,(x1-x0)/4),height:f.height/subdivisions};
      this._textureQuad(ctx,atlas.image,source,points,tones[material.column===1?0:material.column===0?1:2][row]);
     }
    });
    }
   }
   // Small, continuous solid road-edge lines; they have no moving UV pattern.
   const colors=condition.period==='night'?['#9896a3','#7f879a']:condition.period==='dusk'?['#eee0d4','#d2c7cc']:['#efeadf','#d1d9dd'];
   for(const x of [-.985,2.985]){
    ctx.fillStyle=colors[0];
    for(let z=1250;z>-7;z-=8){const p=this._projectGround(x,z,distance+z),q=this._projectGround(x,z-8,distance+z-8),pw=Math.max(.3,g.leftWidth*.006*p.d),qw=Math.max(.3,g.leftWidth*.006*q.d);polygon(ctx,[[p.x-pw,p.y],[p.x+pw,p.y],[q.x+qw,q.y],[q.x-qw,q.y]]);ctx.fill();}
   }
  }
  _laneMarks(ctx,distance){
   ctx.fillStyle='#f4f0de';
   for(let i=0;i<46;i++){
    const z=mod(i*32-distance,LOOP)-10,p=this._road(z),q=this._road(z+13);
    if(p.y<this.geometry().horizon.y+1||q.y>this.height*1.18)continue;
    const pw=Math.max(.45,p.half*.015),qw=Math.max(.35,q.half*.015);
    polygon(ctx,[[p.center-pw,p.y],[p.center+pw,p.y],[q.center+qw,q.y],[q.center-qw,q.y]]);ctx.fill();
   }
  }
  _guardrail(ctx,distance,condition){
   const colors=condition.period==='night'?['#7b8fa7','#526278','#3b4e64']:condition.period==='dusk'?['#e9c7b9','#9e9ab2','#747e99']:['#e5edf0','#a4b8c3','#6d8d9e'];
   const items=[];
   for(let i=0;i<92;i++){const worldZ=i*16,z=mod(worldZ-distance+8,LOOP)-8;if(z>1200||z<-6)continue;const p=this._projectGround(3.18,z,worldZ),q=this._projectGround(3.18,z+16,worldZ+16);if(p.x<0||q.x>this.geometry().leftWidth+60&&p.x>this.geometry().leftWidth+60)continue;items.push({p,q,z,worldZ});}
   items.sort((a,b)=>b.z-a.z);
   items.forEach(({p,q})=>{
    const hp=this.height*.050*p.d,hq=this.height*.050*q.d,wp=Math.max(.6,this.width*.003*p.d);
    ctx.fillStyle=colors[2];polygon(ctx,[[p.x-wp,p.y],[p.x+wp,p.y],[p.x+wp,p.y-hp],[p.x-wp,p.y-hp]]);ctx.fill();
    for(const level of [.94,.62]){const tp=Math.max(.8,this.height*.006*p.d),tq=Math.max(.6,this.height*.006*q.d);ctx.fillStyle=colors[level>.8?0:1];polygon(ctx,[[p.x,p.y-hp*level],[q.x,q.y-hq*level],[q.x,q.y-hq*level+tq],[p.x,p.y-hp*level+tp]]);ctx.fill();}
   });return items.length;
  }
  _makeRoadObjects(){
   const random=n=>mod(Math.sin((n+1)*127.1+311.7)*43758.5453,1),items=[];
   // Each object has a stable world root. Uneven density comes from this
   // deterministic distribution, never from random re-spawning per frame.
   for(let i=0;i<22;i++)items.push({worldZ:mod(i*LOOP/22+random(i)*39,LOOP),x:-1.40-random(i+41)*2.3,row:i%3===0?1:0,height:.58+random(i+63)*.37,phase:random(i+85)*4,seed:i});
   for(let i=0;i<188;i++){const r=random(i+201),row=i%5===0?3:2;items.push({worldZ:mod(i*LOOP/188+random(i+421)*6,LOOP),x:-1.18-r*r*4.8,row,height:row===3?.13+random(i+511)*.11:.055+random(i+611)*.065,phase:random(i+711)*4,seed:i+100});}
   // The seaward shoulder stays clear: no right-side grass or shrubs.
   return items;
  }
  _palms(ctx,distance,t=0,condition={period:'day'}){
   this._guardrail(ctx,distance,condition);
   const rows=this.assets.plantSway;if(!rows)return[];
   if(!this.roadObjects)this.roadObjects=this._makeRoadObjects();
   const items=[];
   this.roadObjects.forEach(object=>{
    const z=mod(object.worldZ-distance+16,LOOP)-16;if(z>1250||z<-15.5)return;
    const p=this._projectGround(object.x,z,object.worldZ),frames=rows[object.row],reference=frames[0],b=reference.bounds;
    const ht=this.height*object.height*p.d,ww=ht*b.width/b.height,x=p.x-ww*reference.rootX,y=p.y-ht;
    if(x+ww<0||x>this.geometry().leftWidth||p.y-ht>this.height||p.y<0||ht<1)return;
    items.push({...object,z,p,x,y,ht,ww,reference,frames});
   });
   items.sort((a,b)=>b.z-a.z);
   items.forEach(object=>{
    const {p,x,y,ht,ww,reference,frames}=object,b=reference.bounds;
    ctx.save();ctx.globalAlpha=1-clamp((object.z-900)/350,0,1);
    // Shadow is laid on the SAME local terrain plane as its plant root.
    const s1=this._projectGround(object.x-.035,object.z,object.worldZ),s2=this._projectGround(object.x+.35,object.z-3,object.worldZ-3),s3=this._projectGround(object.x+.48,object.z-4.2,object.worldZ-4.2),s4=this._projectGround(object.x+.025,object.z-1,object.worldZ-1);
    ctx.fillStyle=condition.period==='night'?'rgba(12,27,43,.18)':'rgba(49,74,68,.17)';polygon(ctx,[[s1.x,s1.y],[s2.x,s2.y],[s3.x,s3.y],[s4.x,s4.y]]);ctx.fill();
    const index=mod(Math.floor(t*1.6+object.phase),4),frame=frames[index],sx=ww/b.width,sy=ht/b.height,fullX=x-b.x*sx,fullY=y-b.y*sy;
    // The base/trunk comes from a static reference, so the root never jitters.
    // Independent hand-drawn wind frames replace only the upper foliage.
    const clipY=y+ht*(object.row<2?.66:.82);
    ctx.save();ctx.beginPath();ctx.rect(x-ww*.15,clipY,ww*1.3,ht*.55);ctx.clip();
    ctx.drawImage(reference.image,0,0,reference.width,reference.height,fullX,fullY,reference.width*sx,reference.height*sy);ctx.restore();
    ctx.save();ctx.beginPath();ctx.rect(x-ww*.15,y-ht*.15,ww*1.3,Math.max(1,clipY-y+ht*.15));ctx.clip();
    ctx.drawImage(frame.image,0,0,frame.width,frame.height,fullX,fullY,reference.width*sx,reference.height*sy);ctx.restore();
    ctx.restore();
   });
   return items.map(p=>({x:p.p.x,y:p.p.y,height:p.ht,z:p.z,worldZ:p.worldZ,row:p.row,rootLocked:true}));
  }
  _seaWaves(ctx,t,rect,period,clipPolygon,shimmer=false){
   const h=this.height;ctx.save();if(clipPolygon){polygon(ctx,clipPolygon);ctx.clip();}else{ctx.beginPath();ctx.rect(rect.x,rect.y,rect.width,rect.height);ctx.clip();}
   this.wavelets.forEach((wave,i)=>{
    const depth=wave.depth*wave.depth,y=rect.y+depth*(shimmer?Math.min(rect.height,h*.38):rect.height);
    const speed=1.1+depth*6.4,x=rect.x+mod(wave.x*rect.width+t*speed,rect.width),length=2+depth*11;
    const twinkle=Math.pow(.5+.5*Math.sin(t*(1.6+depth)+wave.phase),3);ctx.globalAlpha=(period==='night'?.15:.20)+.48*twinkle;ctx.fillStyle=period==='dusk'?(i%3?'#ffe8bf':'#f9c994'):(i%3?'#f0fff7':'#b9e7eb');ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(length),Math.max(1,Math.round((1+depth*.6)*h/941)));
    if(shimmer&&i%4===0&&twinkle>.48){const glint=(twinkle-.48)/.52;ctx.globalAlpha=(period==='night'?.45:.85)*glint;const reach=2+Math.round(depth*3);ctx.fillRect(Math.round(x)-reach,Math.round(y),reach*2+3,1);if(twinkle>.82)ctx.fillRect(Math.round(x)+1,Math.round(y)-1,1,3);}
   });ctx.restore();
  }
  _condition(period,weather){
   const row=period==='night'?2:period==='dusk'||period==='sunset'?1:0;
   const column=0; // Road trips always use clear weather; solo weather stays saved separately.
   return{row,column,index:row*3+column,period:row===2?'night':row===1?'dusk':'day',weather:column===1?'rainy':column===2?'snowy':'sunny'};
  }
  _roadBackground(ctx,condition,distance=0){
   const g=this.geometry(),a=this.assets.roadConditions||this.assets.road;
   if(a){
    // The new plate contains only distant sky/headland/open sea. It has NO
    // baked foreground grass, palms, flowers, road stripes or guardrail.
    const row=condition.row||0,f=a.frames?a.frames[row]:{x:Math.round(a.width*row/3)+1,y:1,width:Math.round(a.width/3)-2,height:a.height-2};
    const sourceHorizon=Math.round(f.height*.511),target=g.horizon.y;
    ctx.drawImage(a.image,f.x,f.y,f.width,sourceHorizon,0,0,g.leftWidth,target);
    ctx.drawImage(a.image,f.x,f.y+sourceHorizon,f.width,f.height-sourceHorizon,0,target,g.leftWidth,this.height-target);
   }
   this._groundSurface(ctx,distance,condition);
  }
  _sun(ctx,x,horizon,r,progress=0,visibility=1){
   const p=clamp(Number(progress)||0,0,1),asset=this.assets.sun;if(!asset||p>=1||visibility<=0)return{x,horizon,centerY:horizon+r*p,radius:r,progress:p,visible:false};
   const b=asset.bounds,centerY=horizon+r*p;
   ctx.save();ctx.beginPath();ctx.rect(x-r-1,horizon-r-1,r*2+2,r+1);ctx.clip();ctx.globalAlpha=visibility;
   ctx.drawImage(asset.image,b.x,b.y,b.width,b.height,x-r,centerY-r,r*2,r*2);ctx.restore();
   return{x,horizon,centerY,radius:r,progress:p,visible:true};
  }
  _reflection(ctx,x,horizon,t,progress,visibility=1){
   const strength=(1-clamp(Number(progress)||0,0,1))*visibility;if(strength<=0)return;
   ctx.save();ctx.fillStyle='#f4ce9d';
   for(let i=0;i<22;i++){const y=horizon+4+i*i*this.height*.00056,width=(3+i*.95)*this.width/1672,shift=Math.sin(t*.8+i*1.9)*i*.26;ctx.globalAlpha=strength*(.14-i*.0035);ctx.fillRect(Math.round(x-width*.5+shift),Math.round(y),Math.ceil(width),Math.max(1,Math.round(this.height/941)));}
   ctx.restore();
  }
  _rightSea(ctx,t,condition,options){
   const g=this.geometry(),a=this.assets.seaClear,target=g.rightHorizon,r=g.right,sh=a.height/3,sy=condition.row*sh,line=sh*.488;
   // The sky/horizon are locked. Only the ocean advects slowly behind the opaque occupants.
   ctx.drawImage(a.image,0,sy,a.width,line,r.x,0,r.width,target);
   const bands=48,water=sh-line,extent=this.height-target;
   for(let i=0;i<bands;i++){const u=i/bands,srcY=sy+line+water*u,srcH=water/bands,dstY=target+extent*u,dstH=extent/bands+.4,depth=Math.min(1,u/.35),offset=mod(Math.floor(t*(.45+depth*1.4))-(condition.row===1?Math.round(a.width*.048):0),a.width),first=a.width-offset;
    ctx.drawImage(a.image,offset,srcY,first,srcH,r.x,dstY,r.width*first/a.width,dstH);
    if(offset)ctx.drawImage(a.image,0,srcY,offset,srcH,r.x+r.width*first/a.width,dstY,r.width*offset/a.width,dstH);
   }
   let sun=null;
   // Shared sunset phase, with the close-camera projection in the clear gap
   // between the two back-seat heads rather than hidden behind Jennifer's hair.
   if(condition.period==='dusk'&&condition.column===0){sun=this._sun(ctx,r.x+r.width*.54,target,this.height*.029,options.sunsetProgress);this._reflection(ctx,r.x+r.width*.54,target,t,options.sunsetProgress);}
   this._seaWaves(ctx,t,{x:r.x,y:target,width:r.width,height:this.height-target},condition.period,this.windowPolygon.map(([x,y])=>[r.x+x*r.width,y*this.height]),true);
   return sun;
  }
  _weather(ctx,pane,rect,condition,options,time){
   if(typeof options.drawWeather!=='function')return;
   const opening=pane==='right'?this.windowPolygon.map(([x,y])=>[rect[0]+x*rect[2],rect[1]+y*rect[3]]):[[rect[0],rect[1]],[rect[0]+rect[2],rect[1]],[rect[0]+rect[2],rect[1]+rect[3]],[rect[0],rect[1]+rect[3]]];
   ctx.save();ctx.filter='none';polygon(ctx,opening);ctx.clip();
   options.drawWeather(ctx,{pane,rect:rect.slice(),windowPolygon:opening,weather:condition.weather,period:condition.period,time,weatherElapsed:Number.isFinite(options.weatherElapsed)?options.weatherElapsed:time,frameIndex:options.weatherFrameIndex});ctx.restore();
  }
  _foregroundFilter(condition){
   if(!this.applyLighting)return'none';
   return condition.period==='night'?'brightness(0.66) saturate(0.83)':condition.period==='dusk'?'brightness(0.96) sepia(0.07)':condition.column===1?'brightness(0.92) saturate(0.94)':'none';
  }
  _vehicle(ctx,carBox,t,options){
   const action=ACTIONS.includes(options.action)?options.action:'listening',sequence=this.leftSequences[action];
   const reference=this.assets.referenceCarSheet||(this.leftSequences.listening?this.leftSequences.listening.frames[0]:this.assets.car),b=reference.bounds;
   ctx.drawImage(reference.image,b.x,b.y,b.width,b.height,carBox.x,carBox.y,carBox.width,carBox.height);
   if(!sequence)return{action,index:0,independentFrames:1,lockedBody:true};
   const index=Number.isFinite(options.frameIndex)?mod(Math.floor(options.frameIndex),sequence.frames.length):Math.floor(t*sequence.fps)%sequence.frames.length,frame=sequence.frames[index];
   const scale=carBox.width/b.width,fullX=carBox.x-b.x*scale,fullY=carBox.y-b.y*scale,fullW=reference.width*scale,fullH=reference.height*scale;
   const interior=[[.20,.095],[.73,.095],[.82,.55],[.73,.605],[.26,.605],[.17,.55]].map(([x,y])=>[fullX+x*fullW,fullY+y*fullH]);
   // Only the cabin interior can change. Body, tyres, mirror outline and plate
   // are always the same reference raster, with no per-frame bounds fitting.
   ctx.save();polygon(ctx,interior);ctx.clip();ctx.drawImage(frame.image,0,0,frame.width,frame.height,fullX,fullY,fullW,fullH);ctx.restore();
   return{action,index,independentFrames:sequence.frames.length,lockedBody:true,interiorPolygon:interior};
  }
  _actor(ctx,t,options){
   const action=ACTIONS.includes(options.action)?options.action:'listening',g=this.geometry(),sequence=this.sequences[action];
   if(this.hair?.ready){const result=this.hair.draw(ctx,action,t*1000,{x:g.right.x,y:0,width:g.right.width,height:this.height});return{...result,hasRigidCabin:true};}
   const fixed=this.assets[action]||this.assets.listening;
   if(fixed)ctx.drawImage(fixed.image,0,0,fixed.width,fixed.height,0,0,this.width,this.height);
   return{action,index:0,independentFrames:1,hasRigidCabin:true};
  }
  render(ctx,time,options={}){
   if(!this.ready)return false;
   const t=options.timeUnit==='seconds'?Number(time)||0:(Number(time)||0)/1000;
   const phase=Number.isFinite(options.progress)?mod(options.progress,1):mod(t*SPEED,LOOP)/LOOP,distance=phase*LOOP,g=this.geometry(),condition=this._condition(options.period||'day',options.weather||'sunny');
   ctx.save();ctx.imageSmoothingEnabled=false;ctx.filter='none';
   ctx.save();ctx.beginPath();ctx.rect(0,0,g.leftWidth,this.height);ctx.clip();
   this._roadBackground(ctx,condition,distance);
   let leftSun=null;if(condition.period==='dusk'&&condition.column===0)leftSun=this._sun(ctx,g.leftWidth*.916,g.horizon.y,this.height*.024,options.sunsetProgress);
   this._laneMarks(ctx,distance);
   const seaClip=[[g.horizon.x,g.horizon.y],[g.leftWidth,g.horizon.y],[g.leftWidth,this.height],...[-7,0,12,35,80,180,450,1300].map(z=>{const p=this._projectGround(3.78,z,distance+z);return[p.x,p.y];})];
   this._seaWaves(ctx,t,{x:g.leftWidth*.60,y:g.horizon.y+1,width:g.leftWidth*.40,height:this.height*.55},condition.period,seaClip);
   ctx.save();ctx.filter=this._foregroundFilter(condition);const palms=this._palms(ctx,distance,t,condition);ctx.restore();
   this._weather(ctx,'left',[0,0,g.leftWidth,this.height],condition,options,t*1000);
   const reference=this.assets.referenceCarSheet||(this.leftSequences.listening?this.leftSequences.listening.frames[0]:this.assets.car),b=reference.bounds,carH=g.car.width*b.height/b.width;
   // A fixed contact shadow and fixed raster rectangle: the vehicle never drifts.
   ellipse(ctx,g.car.x,g.car.y-2,g.car.width*.46,g.car.width*.075,'rgba(44,60,75,.22)');
   ellipse(ctx,g.car.x-g.car.width*.36,g.car.y-2,g.car.width*.10,g.car.width*.018,'rgba(30,43,52,.30)');
   ellipse(ctx,g.car.x+g.car.width*.36,g.car.y-2,g.car.width*.10,g.car.width*.018,'rgba(30,43,52,.30)');
   const carBox={x:g.car.x-g.car.width*.5,y:g.car.y-carH,width:g.car.width,height:carH};
   ctx.save();ctx.filter=this._foregroundFilter(condition);const leftActor=this._vehicle(ctx,carBox,t,options);ctx.restore();ctx.restore();
   ctx.save();ctx.beginPath();ctx.rect(g.right.x,0,g.right.width,this.height);ctx.clip();
   const rightSun=this._rightSea(ctx,t,condition,options);
   this._weather(ctx,'right',[g.right.x,0,g.right.width,this.height],condition,options,t*1000);
   ctx.save();ctx.filter=this._foregroundFilter(condition);const actor=this._actor(ctx,t,options);ctx.restore();ctx.restore();
   ctx.fillStyle='#ece8d2';ctx.fillRect(Math.round(g.leftWidth)-2,0,4,this.height);
   if(this.debug||options.debug){ctx.filter='none';ctx.strokeStyle='#e9ae7d';ctx.lineWidth=1;ctx.strokeRect(carBox.x,carBox.y,carBox.width,carBox.height);ctx.fillStyle='#b45e61';ctx.fillRect(g.horizon.x-3,g.horizon.y-3,6,6);}
   ctx.restore();
   this.lastFrame={time:t,phase,distance,carBox,rightBox:Object.assign({},g.right),vanishingPoint:Object.assign({},g.horizon),palms,actor,leftActor,condition,sunset:{progress:clamp(Number(options.sunsetProgress)||0,0,1),left:leftSun,right:rightSun},cameraLocked:true};
   return this.lastFrame;
  }
 }
 DrivingLoop.FILES=Object.assign({},FILES);
 global.DrivingLoop=DrivingLoop;
})(typeof window!=='undefined'?window:globalThis);
