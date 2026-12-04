/* V5 local, drawn performance layers. V4 Minato/Jennifer hair cells are reused
   unchanged. Every face, fringe and steering pose is a separate PNG cell. */
(function(global){'use strict';
const ROOT='assets/driving-v5/',IDS=['listening','watching','resting'],W=1672,H=941,L=710;
const FILES=['watching-master','resting-master','watching-clean','resting-clean','qing-head-listening','qing-head-watching','blink-faces','steering-isolated','steering-clean','resting-expressions'].map(s=>ROOT+s+'-v5.png');
const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const loadImage=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('Missing local driving frame '+s));i.src=s;});
function polygon(c,p){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();}
function clipped(c,polys,draw){c.save();c.beginPath();for(const p of polys){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();}c.clip();draw();c.restore();}
function normalize(image){const c=make(W,H),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(image,0,0,image.width,image.height,0,0,W,H);return c;}
function cells(image,cols,rows){const out=[];for(let r=0;r<rows;r++){const row=[];for(let k=0;k<cols;k++){const x=Math.round(image.width*k/cols),y=Math.round(image.height*r/rows),w=Math.round(image.width*(k+1)/cols)-x,h=Math.round(image.height*(r+1)/rows)-y,c=make(w,h),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(image,x,y,w,h,0,0,w,h);const p=g.getImageData(0,0,w,h),d=p.data;for(let n=0;n<d.length;n+=4){if(d[n+3]<80||(d[n]>224&&d[n+1]<92&&d[n+2]<116)||(d[n]>220&&d[n+1]>211&&d[n+2]<72))d[n+3]=0;}g.putImageData(p,0,0);row.push(c);}out.push(row);}return out;}
const EDIT={watching:[[[805,357],[915,320],[1023,367],[1057,440],[1092,484],[1073,615],[915,648],[842,599],[814,499]]],resting:[[[710,201],[919,201],[923,293],[1006,308],[1066,351],[1079,585],[1023,674],[843,690],[710,438]],[[1300,314],[1412,307],[1455,354],[1486,453],[1466,561],[1340,577],[1305,479]],[[1119,542],[1197,537],[1223,574],[1163,606],[1115,580]]]};
const HEAD=[[1055,331],[1283,329],[1345,475],[1313,609],[1225,643],[1126,633],[1059,584],[1040,477]];
const UPPER=[[1063,325],[1319,325],[1326,488],[1265,489],[1219,473],[1172,474],[1131,485],[1106,505],[1072,501]];
const STEER=[[836,671],[895,650],[971,664],[1008,697],[1040,733],[1134,770],[1250,786],[1250,872],[1161,895],[1139,941],[1106,941],[1095,878],[1015,856],[930,827],[805,812],[816,746]];
const FACE_CLIPS={
 mListen:[[[899,225],[926,225],[931,248],[898,250]],[[940,225],[981,231],[989,253],[938,252]]],
 mWatch:[[[1121,231],[1151,229],[1155,257],[1119,258]]],
 jListen:[[[1337,298],[1365,286],[1371,312],[1351,324]],[[1375,273],[1417,260],[1423,287],[1382,305]]],
 jWatch:[[[1529,270],[1553,263],[1561,292],[1541,298]]],
 qListen:[[[1101,511],[1143,512],[1144,539],[1114,544]],[[1161,501],[1218,492],[1213,522],[1164,529]]],
 qWatch:[[[1113,467],[1138,467],[1143,497],[1121,505]],[[1150,463],[1186,463],[1201,482],[1176,500],[1150,492]]]
};
const BLINK={mListen:{row:0,m:[.73,0,0,.73,851,157]},mWatch:{row:1,m:[.60,0,0,.60,1050,184]},jListen:{row:2,m:[.551,-.068,.068,.551,1309.2,230.4]},jWatch:{row:3,m:[.55,0,0,.55,1471,227]},qListen:{row:4,m:[.75,0,0,.75,1080,430]},qWatch:{row:5,m:[.765,.14,-.14,.765,1092.8,392.9]}};
const MOUTH=[
 {row:0,clip:[[896,254],[932,251],[953,266],[955,288],[925,302],[896,287]],m:[.45,0,0,.45,869,157.3]},
 {row:1,clip:[[1163,545],[1182,541],[1202,546],[1208,556],[1197,569],[1177,569],[1161,562]],m:[.47,0,0,.47,1106.7,423.9]},
 {row:2,clip:[[1354,326],[1376,307],[1399,308],[1410,325],[1394,344],[1372,350],[1357,341]],m:[.47,0,0,.47,1303.8,214.26]}
];
class DrivingPerformanceV5 extends global.DrivingHairV4{
 constructor(){super();this.v5Ready=false;this.v5Scenes={};this.overlay=make(W,H);this.overlayCtx=this.overlay.getContext('2d');this.v5Loading=null;this.patchCache=new WeakMap();this.facialRepair=global.DrivingFacesV6?new global.DrivingFacesV6(this):null;}
 async load(resolve=p=>global.STUDY_ASSETS?.[p]||p){if(this.v5Ready)return this.loadedInfo;if(this.v5Loading)return this.v5Loading;this.v5Loading=(async()=>{
 this.connector=await loadImage(await resolve('assets/repairs-v9/qing-hair-connector.png'));const inherited=await super.load(resolve);if(!this.ready)return inherited;
 const data={};await Promise.all(FILES.map(async p=>data[p.slice(ROOT.length).replace('-v5.png','')]=await loadImage(await resolve(p))));
 this.heads={listening:cells(data['qing-head-listening'],4,2).flat(),watching:cells(data['qing-head-watching'],4,2).flat()};this.blinks=cells(data['blink-faces'],4,6);this.steering=cells(data['steering-isolated'],2,2).flat();this.steeringClean=data['steering-clean'];this.expressions=cells(data['resting-expressions'],4,3);
 for(const action of IDS){
 const def=global.DrivingHairV4.DEFS[action],original=normalize(await loadImage(await resolve('assets/art/driving-v2/right-'+action+'-v2.png'))),master=make(W,H),g=master.getContext('2d');g.drawImage(original,0,0);
 if(data[action+'-master']){const edit=normalize(data[action+'-master']);clipped(g,EDIT[action],()=>{g.clearRect(0,0,W,H);g.drawImage(edit,0,0);});}
 this._patch(g,this.steeringClean,[500/this.steeringClean.width,0,0,301/this.steeringClean.height,790,640],[[1051,818],[1084,799],[1225,806],[1232,883],[1170,921],[1051,930]]);
 const clean=normalize(data[action+'-clean']||await loadImage(await resolve('assets/art/driving-v4/hair-'+action+'-clean-v4.png')));
 const base=make(W,H),bc=base.getContext('2d');bc.drawImage(master,0,0);clipped(bc,def.hairPolygons,()=>{bc.clearRect(0,0,W,H);bc.drawImage(clean,0,0);});clipped(bc,def.rootUnderlay||[],()=>bc.drawImage(master,0,0));
 // The hairless backing must not cut an opening through the nape, or keep
 // a second, shifted profile underneath the approved native face.
 const support=action==='watching'?[[1056,198],[1188,198],[1188,338],[1056,338]]:[[1012,264],[1049,270],[1052,294],[1038,318],[1016,332],[997,330],[997,302]];
 clipped(bc,[support],()=>{if(action==='watching')bc.clearRect(0,0,W,H);bc.drawImage(master,0,0);});
 // Native source PNGs carry 251-254 alpha even in solid hair/skin. Seal only
 // the interior of this support; keep the real silhouette's soft edge intact.
 const x0=Math.min(...support.map(p=>p[0])),y0=Math.min(...support.map(p=>p[1])),sw=Math.max(...support.map(p=>p[0]))-x0,sh=Math.max(...support.map(p=>p[1]))-y0,mask=make(sw,sh),mg=mask.getContext('2d');mg.fillStyle='#fff';polygon(mg,support.map(([x,y])=>[x-x0,y-y0]));mg.fill();const allowed=mg.getImageData(0,0,sw,sh).data,source=g.getImageData(x0,y0,sw,sh).data,sealed=bc.getImageData(x0,y0,sw,sh);for(let k=3;k<allowed.length;k+=4)if(allowed[k]===255&&source[k]>=240)sealed.data[k]=255;bc.putImageData(sealed,x0,y0);
 // The original Jennifer foreground contains Qing's fixed hair tips. Rebuild
 // only that overlap from the hairless backing before drawing her moving hair.
 const front=make(W,H),fc=front.getContext('2d');clipped(fc,def.foreground.slice(0,action==='watching'?6:6),()=>fc.drawImage(master,0,0));
 clipped(fc,[def.hairPolygons[2]],()=>{fc.clearRect(0,0,W,H);fc.drawImage(clean,0,0);});
 const face=make(W,H),f=face.getContext('2d'),facePolys=action==='watching'?[def.foreground[2],def.foreground[3]]:[def.foreground[3],def.foreground[5]];
 clipped(f,facePolys,()=>f.drawImage(master,0,0));clipped(f,[UPPER],()=>f.clearRect(0,0,W,H));
 const cabin=make(W,H),cc=cabin.getContext('2d');clipped(cc,def.foreground.slice(action==='watching'?6:6,action==='watching'?9:9),()=>cc.drawImage(master,0,0));
 this.v5Scenes[action]={base,front,face,cabin,master,layers:this.scenes[action].layers};
 }
 if(this.facialRepair)await this.facialRepair.load(resolve);
 this.v5Ready=true;this.loadedInfo={...inherited,v5:true,blinkCells:24,bangCells:8,steeringCells:4,expressionCells:12,reusedHairFrames:32,localEdits:true};return this.loadedInfo;
 })().catch(e=>{this.errors.v5=e.message;return{ready:false,errors:this.errors};}).finally(()=>this.v5Loading=null);return this.v5Loading;}
 _hair(g,layer,index){const frame=layer.frames[(index+layer.phase)%layer.frames.length],[dx,dy,dw,dh]=layer.box,[fx,fy,fw,fh]=layer.reference,x=L+dx-fx*dw/fw,y=dy-fy*dh/fh;g.drawImage(frame.canvas,0,0,frame.width,frame.height,x,y,frame.width*dw/fw,frame.height*dh/fh);}
 _patch(g,frame,m,clip){let cache=this.patchCache.get(frame);if(!cache){cache=new Map();this.patchCache.set(frame,cache);}const key=JSON.stringify([m,clip]);let part=cache.get(key);if(!part){const minX=Math.max(0,Math.floor(Math.min(...clip.map(p=>p[0])))),minY=Math.max(0,Math.floor(Math.min(...clip.map(p=>p[1])))),w=Math.ceil(Math.max(...clip.map(p=>p[0])))-minX+1,h=Math.ceil(Math.max(...clip.map(p=>p[1])))-minY+1,c=make(w,h),f=c.getContext('2d');f.imageSmoothingEnabled=false;f.save();f.translate(-minX,-minY);polygon(f,clip);f.clip();f.transform(...m);f.drawImage(frame,0,0);f.restore();const p=f.getImageData(0,0,w,h),d=p.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){let dist=99;for(let k=0;k<clip.length;k++){const a=clip[k],b=clip[(k+1)%clip.length],vx=b[0]-a[0],vy=b[1]-a[1],u=Math.max(0,Math.min(1,((x+minX-a[0])*vx+(y+minY-a[1])*vy)/(vx*vx+vy*vy)));dist=Math.min(dist,Math.hypot(x+minX-a[0]-u*vx,y+minY-a[1]-u*vy));}d[(y*w+x)*4+3]*=Math.min(1,dist/4);}f.putImageData(p,0,0);part={canvas:c,x:minX,y:minY};cache.set(key,part);}g.drawImage(part.canvas,part.x,part.y);}
 _steer(g,index){const clean=this.steeringClean,scaleX=500/clean.width,scaleY=301/clean.height;for(const clip of [[[847,686],[891,667],[932,684],[949,711],[933,745],[865,753]],[[1094,835],[1135,817],[1199,821],[1215,848],[1202,872],[1114,898],[1085,885]]])this._patch(g,clean,[scaleX,0,0,scaleY,790,640],clip);
 if(!this.steeringWheelMask){const mask=make(W,H),m=mask.getContext('2d');m.beginPath();m.moveTo(814,740);m.bezierCurveTo(858,683,944,682,1015,730);m.bezierCurveTo(1092,778,1123,846,1125,942);m.lineWidth=34;m.strokeStyle='#fff';m.stroke();m.beginPath();m.moveTo(816,741);m.lineTo(896,819);m.lineTo(1085,855);m.lineWidth=13;m.stroke();m.globalCompositeOperation='source-in';m.drawImage(clean,790,640,500,301);this.steeringWheelMask=mask;}g.drawImage(this.steeringWheelMask,0,0);
 const frame=this.steering[index];g.drawImage(frame,0,0,frame.width,frame.height,755,653,frame.width*.54,frame.height*.54);}

 _blink(t,offset){const p=((t+offset)%2520+2520)%2520;if(p<50)return 1;if(p<120)return 2;if(p<185)return 3;return 0;}
 _head(frame){if(!this.headEdges)this.headEdges=new WeakMap();let c=this.headEdges.get(frame);if(c)return c;c=make(280,320);const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(frame,0,0,frame.width,frame.height,0,0,280,320);const p=g.getImageData(0,0,280,320),d=p.data,bottom=new Int16Array(280).fill(-1),right=new Int16Array(320).fill(-1);for(let y=0;y<320;y++)for(let x=0;x<280;x++)if(d[(y*280+x)*4+3]>128){bottom[x]=y;right[y]=x;}for(let y=0;y<320;y++)for(let x=0;x<280;x++){let edge=Math.min(1,(280-x)/30,(320-y)/45);if(y>100&&x>220)edge=Math.min(edge,Math.max(0,(right[y]-x)/18));if((x<112||x>220)&&y>220&&bottom[x]>220)edge=Math.min(edge,Math.max(0,(bottom[x]-y)/22));d[(y*280+x)*4+3]*=edge;}g.putImageData(p,0,0);this.headEdges.set(frame,c);return c;}
 draw(ctx,action,time,rect,options={}){if(!this.v5Ready)return super.draw(ctx,action,time,rect,options);const info=this.frameAt(action,time),scene=this.v5Scenes[info.action],g=this.overlayCtx,r=Array.isArray(rect)?{x:rect[0],y:rect[1],width:rect[2],height:rect[3]}:rect;
 g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;g.drawImage(scene.base,0,0);
 for(const l of scene.layers.filter(l=>l.id!=='qing'))this._hair(g,l,info.index);
 g.drawImage(scene.front,0,0);
 // Keep the original collar in front of Minato's windblown nape hair.
 // Jennifer's lower jaw uses one continuous native face, not two cutouts.
 if(info.action==='listening')clipped(g,[[[998,321],[1045,303],[1085,304],[1126,327],[1128,365],[1082,375],[1045,383],[996,365]]],()=>g.drawImage(scene.master,0,0));
 if(info.action==='resting')clipped(g,[[[1355,332],[1385,317],[1436,312],[1453,327],[1453,369],[1444,381],[1418,379],[1413,365],[1394,365],[1375,357],[1362,350],[1354,341]]],()=>g.drawImage(scene.base,0,0));
 this._hair(g,scene.layers.find(l=>l.id==='qing'),info.index);
 const bangIndex=Math.floor(((time%2400)+2400)%2400/300),head=this.heads[info.action==='watching'?'watching':'listening'][bangIndex];
 // Feather only the cropped back-hair borders into the complete wind layer.
 // The face and fringe stay opaque and registered; no head movement is added.
 g.drawImage(this._head(head),info.action==='watching'?1070:1050,325);
 // Original coat sits in front of the head/neck, with the moving back hair
 // staying above Jennifer's hoodie rather than trapped under a fixed patch.
 // Keep the lower/front locks tucked BEHIND the existing clean collar.
 clipped(g,[global.DrivingHairV4.DEFS[info.action].foreground[4]],()=>g.drawImage(scene.base,0,0));
 // A single drawn connector covers only the headrest-side discontinuity.
 if(this.connector)g.drawImage(this.connector,1287.5+(info.action==='watching'?20:0),412.5,50,132.5);

 const expressionIndex=Math.floor(((time%1440)+1440)%1440/360),blinkFrames=[390,1250,2090].map(o=>this._blink(time,o));
 if(this.facialRepair&&!options.nativeFaceOnly)this.facialRepair.draw(g,scene,info.action,time,bangIndex);
 const steeringIndex=Math.floor(((time%3200)+3200)%3200/800);this._steer(g,steeringIndex);
 g.drawImage(scene.cabin,0,0);
 // Preserve frame/chrome outline; the actual windscreen and wing-mirror glass
 // are dark, matte panes rather than a second moving sea reflection.
 g.fillStyle='#344453';polygon(g,[[711,470],[793,497],[715,787],[710,794]]);g.fill();
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.beginPath();ctx.rect(r.x,r.y||0,r.width,r.height);ctx.clip();ctx.drawImage(this.overlay,L,0,W-L,H,r.x,r.y||0,r.width,r.height);ctx.restore();
 this.lastFrame={action:info.action,index:info.index,independentFrames:16,fullHair:true,fixedFace:true,fixedBody:true,nativeWidth:W-L,nativeHeight:H,cycleMs:1600,bangIndex,bangFrames:8,blinkFrames,blinkCount:4,steeringIndex,steeringFrames:4,expressionIndex,expressionFrames:info.action==='resting'?4:0,localEdits:true};return this.lastFrame;}
 nativeFrame(action,index){const c=make(W-L,H);this.draw(c.getContext('2d'),action,index*100,{x:0,y:0,width:c.width,height:c.height});return c;}
}
DrivingPerformanceV5.ASSETS=FILES;global.DrivingPerformanceV5=DrivingPerformanceV5;
})(typeof window==='undefined'?globalThis:window);
