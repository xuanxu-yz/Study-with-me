/* v4: native 941px master, complete independently drawn transparent hair layers.
 * Full PNG silhouettes are drawn, never colour-filtered, cropped to tip boxes,
 * warped or fitted frame by frame. Original faces, coats and cabin are front layers.
 */
(function(global){
'use strict';
const ROOT='assets/art/driving-v4/',ID=['listening','watching','resting'],CYCLE=1600;
const create=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const readImage=s=>new Promise((ok,no)=>{if(s&&typeof s==='object'&&(s.width||s.naturalWidth))return ok(s);const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Missing v4 hair asset '+s));i.src=s;});
const inside=(x,y,p)=>{let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;};
const COMMON_HAIR=[
 [[850,128],[1005,126],[1097,194],[1110,300],[1040,337],[954,343],[898,298],[847,222]],
 [[1254,190],[1449,190],[1575,222],[1669,319],[1645,389],[1544,428],[1395,435],[1280,382],[1245,284]],
 [[1030,330],[1184,324],[1282,357],[1334,447],[1393,518],[1590,529],[1648,639],[1592,777],[1427,807],[1253,676],[1080,643],[1030,538]]
];
const QING_FACE=[[1112,480],[1152,471],[1196,479],[1241,463],[1266,478],[1273,509],[1263,540],[1237,563],[1202,593],[1176,596],[1148,579],[1126,558],[1110,531]];
const QING_COAT=[[1098,590],[1160,608],[1198,601],[1228,579],[1274,611],[1324,638],[1377,693],[1407,776],[1344,830],[1224,875],[1090,860],[995,779],[981,722],[1017,656],[1057,613]];
const QING_EAR=[[1240,523],[1250,510],[1265,510],[1283,526],[1286,548],[1275,567],[1258,575],[1241,564],[1235,544]];
const CABIN=[
 [[710,941],[1672,941],[1672,638],[1313,804],[1074,883],[921,941]],
 [[710,430],[861,476],[882,500],[784,875],[741,941],[710,941],[710,863],[815,503],[710,458]],
 [[710,790],[917,805],[1048,841],[1149,941],[710,941]]
];
const NEAR_FACE=[
 [[909,211],[936,211],[957,224],[981,230],[1002,248],[1022,257],[1025,282],[997,306],[967,325],[942,323],[916,304],[902,280],[896,249]],
 [[1334,265],[1366,237],[1412,251],[1450,278],[1468,302],[1471,324],[1440,357],[1397,376],[1352,351],[1318,304]]
];
// Original hairline roots support the narrow transparent forehead aperture of
// the replacement wig. They sit BELOW the new bangs, never on the face layer.
const MINATO_ROOT=[[921,184],[958,184],[991,195],[1011,212],[1012,240],[1001,253],[983,246],[964,233],[943,225],[920,224],[904,228],[900,209]];
const JENNIFER_FRONT=[[1386,370],[1414,389],[1451,370],[1469,349],[1494,377],[1526,401],[1572,423],[1629,470],[1665,522],[1668,600],[1574,626],[1441,611],[1320,588],[1301,516],[1300,435],[1322,388],[1350,375]];
const WATCH_FACE=[
 [[1080,218],[1117,212],[1136,230],[1147,249],[1162,259],[1162,278],[1144,296],[1105,318],[1078,307],[1061,278],[1059,252]],
 [[1513,246],[1542,245],[1555,266],[1560,289],[1580,299],[1577,320],[1560,347],[1529,359],[1502,344],[1483,319],[1479,292]],
 [[1111,462],[1145,453],[1193,459],[1246,466],[1270,491],[1270,523],[1247,551],[1203,578],[1178,581],[1142,561],[1120,537],[1105,509]],
 [[1243,515],[1259,502],[1277,512],[1288,536],[1284,558],[1270,580],[1250,580],[1236,565],[1232,541]]
];
const QING_SHEETS=['qing-big-0','qing-cont-1','qing-cont-2','qing-cont-3'].map(k=>({src:ROOT+'hair-'+k+'-v4.png',columns:2,rows:2,count:4}));
const source=(src,columns=4,rows=4,count=16)=>[{src:ROOT+'hair-'+src+'-v4.png',columns,rows,count}];
const DEFS={
 listening:{hairPolygons:COMMON_HAIR,rootUnderlay:[MINATO_ROOT],foreground:[...NEAR_FACE,JENNIFER_FRONT,QING_FACE,QING_COAT,QING_EAR,...CABIN],
 layers:[
 {id:'minato',files:source('listening-minato'),box:[153,137,230,195],reference:[20,25,282,260],phase:5},
 {id:'jennifer',files:source('listening-jennifer-solid'),box:[520,205,372,215],reference:[0,35,304,247],phase:2},
 {id:'qing',files:QING_SHEETS,box:[353,338,572,390],reference:[35,70,660,418],phase:0}]},
 resting:{hairPolygons:COMMON_HAIR,rootUnderlay:[MINATO_ROOT],foreground:[...NEAR_FACE,JENNIFER_FRONT,QING_FACE,QING_COAT,QING_EAR,...CABIN,
 [[1121,549],[1162,543],[1184,549],[1163,573],[1135,586],[1120,578]],
 [[781,213],[866,208],[917,238],[921,273],[871,297],[792,284]]],
 layers:[
 {id:'minato',files:source('listening-minato'),box:[153,137,230,195],reference:[20,25,282,260],phase:5},
 {id:'jennifer',files:source('listening-jennifer-solid'),box:[520,205,372,215],reference:[0,35,304,247],phase:2},
 {id:'qing',files:QING_SHEETS,box:[353,338,572,390],reference:[35,70,660,418],phase:0}]},
 watching:{rootUnderlay:[[[1124,203],[1139,205],[1145,220],[1142,235],[1130,240],[1123,229]]],hairPolygons:[
 [[951,133],[1113,132],[1178,180],[1184,267],[1142,325],[1024,332],[962,291],[944,224]],
 [[1241,189],[1500,187],[1575,231],[1595,313],[1552,397],[1416,454],[1273,414],[1220,335]],
 [[1030,330],[1184,324],[1282,357],[1334,447],[1393,518],[1590,529],[1648,639],[1592,777],[1427,807],[1253,676],[1080,643],[1030,538]]
 ],foreground:[...WATCH_FACE,QING_COAT,
 [[1482,355],[1531,359],[1559,347],[1595,347],[1638,364],[1668,391],[1670,441],[1622,460],[1547,468],[1476,441],[1428,420],[1445,389]],
 ...CABIN],layers:[
 {id:'minato',files:source('watching-minato'),box:[247,143,210,180],reference:[32,42,252,217],phase:5},
 {id:'jennifer',files:source('watching-jennifer-solid'),box:[637,204,347,244],reference:[10,35,294,245],mirror:true,phase:2},
 {id:'qing',files:QING_SHEETS,box:[353,338,572,390],reference:[35,70,660,418],phase:0}]}
};
function raster(image,crop,mirror=false){
 const s=crop||{x:0,y:0,width:image.width,height:image.height},c=create(Math.round(s.width),Math.round(s.height)),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(image,s.x,s.y,s.width,s.height,0,0,c.width,c.height);
 const p=g.getImageData(0,0,c.width,c.height),d=p.data;
 // Pure alpha cleanup, not a hair colour mask. No face-colour thresholds.
 for(let n=0;n<d.length;n+=4){if(d[n+3]<128)d[n+3]=0;if(!d[n+3])d[n]=d[n+1]=d[n+2]=0;}
 if(mirror){const original=d.slice();for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)setPixel(d,(y*c.width+x)*4,original,(y*c.width+c.width-1-x)*4);}
 g.putImageData(p,0,0);return{canvas:c,pixels:p,width:c.width,height:c.height};
}
function setPixel(destination,n,source,q){destination[n]=source[q];destination[n+1]=source[q+1];destination[n+2]=source[q+2];destination[n+3]=source[q+3];}
class DrivingHairV4{
 constructor(){this.ready=false;this.assets={};this.scenes={};this.errors={};this.lastFrame=null;this.width=962;this.height=941;this.loading=null;}
 async load(resolve=p=>(global.STUDY_ASSETS||{})[p]||p){
  if(this.ready)return this.loadedInfo;
  if(this.loading)return this.loading;
  this.loading=(async()=>{
   const paths=new Set();
   ID.forEach(a=>{paths.add('assets/art/driving-v2/right-'+a+'-v2.png');paths.add(ROOT+'hair-'+a+'-clean-v4.png');DEFS[a].layers.forEach(l=>l.files.forEach(f=>paths.add(f.src)));});
   await Promise.all([...paths].map(async p=>{this.assets[p]=await readImage(await resolve(p));}));
   const hairCache={};
   for(const action of ID){
    const def=DEFS[action],master=raster(this.assets['assets/art/driving-v2/right-'+action+'-v2.png']),clean=raster(this.assets[ROOT+'hair-'+action+'-clean-v4.png']),left=710,w=master.width-left,h=master.height,base=create(w,h),front=create(w,h),bc=base.getContext('2d'),fc=front.getContext('2d'),b=bc.createImageData(w,h),f=fc.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=left;x<master.width;x++){
     const p=(y*w+x-left)*4,q=(y*master.width+x)*4,isHair=def.hairPolygons.some(poly=>inside(x,y,poly)),isRoot=(def.rootUnderlay||[]).some(poly=>inside(x,y,poly));
     if(isHair&&!isRoot){const xx=Math.min(clean.width-1,Math.round(x*clean.width/master.width)),yy=Math.min(clean.height-1,Math.round(y*clean.height/master.height));setPixel(b.data,p,clean.pixels.data,(yy*clean.width+xx)*4);}
     else setPixel(b.data,p,master.pixels.data,q);
     if(def.foreground.some(poly=>inside(x,y,poly))){setPixel(f.data,p,master.pixels.data,q);if(f.data[p+3]>=240)f.data[p+3]=255;}
    }
    bc.putImageData(b,0,0);fc.putImageData(f,0,0);
    const layers=[];
    for(const spec of def.layers){
     const frames=[];
     for(const sheet of spec.files){
      const cacheKey=sheet.src+(spec.mirror?'#mirror':'');
      if(!hairCache[cacheKey]){const image=this.assets[sheet.src],arr=[];for(let i=0;i<sheet.count;i++){const col=i%sheet.columns,row=(i/sheet.columns)|0,x=Math.round(image.width*col/sheet.columns),y=Math.round(image.height*row/sheet.rows),width=Math.round(image.width*(col+1)/sheet.columns)-x,height=Math.round(image.height*(row+1)/sheet.rows)-y,frame=raster(image,{x,y,width,height},!!spec.mirror);delete frame.pixels;arr.push(frame);}hairCache[cacheKey]=arr;}
      frames.push(...hairCache[cacheKey]);
     }
     layers.push({...spec,frames});
    }
    this.scenes[action]={width:w,height:h,base,foreground:front,layers};this.width=w;this.height=h;
   }
   this.assets={};this.ready=true;this.loadedInfo={ready:true,nativeHeight:941,nativeWidth:this.width,framesPerActivity:16,fullHair:true,colourMasks:false,animatedTransforms:false};return this.loadedInfo;
  })().catch(e=>{this.errors.load=e.message;this.ready=false;return{ready:false,errors:this.errors};}).finally(()=>{this.loading=null;});
  return this.loading;
 }
 frameAt(action,time){const a=ID.includes(action)?action:'listening',phase=(((Number(time)||0)%CYCLE)+CYCLE)%CYCLE/CYCLE;return{action:a,index:Math.floor(phase*16),count:16,cycleMs:CYCLE};}
 draw(ctx,action,time,rect,options={}){
  if(!this.ready)return false;const info=this.frameAt(action,time),scene=this.scenes[info.action],r=Array.isArray(rect)?{x:rect[0],y:rect[1],width:rect[2],height:rect[3]}:rect,sx=r.width/scene.width,sy=r.height/scene.height,ry=r.y||0;
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.beginPath();ctx.rect(r.x,ry,r.width,r.height);ctx.clip();ctx.drawImage(scene.base,0,0,scene.width,scene.height,r.x,ry,r.width,r.height);
  const layers=[];
  for(const layer of scene.layers){
   const index=(info.index+layer.phase)%layer.frames.length,frame=layer.frames[index],[dx,dy,dw,dh]=layer.box,[fx,fy,fw,fh]=layer.reference;
   // Draw the ENTIRE alpha cell, including every wisp outside its reference box.
   // This one fixed registration per pose never changes with animation time.
   const xx=dx-fx*dw/fw,yy=dy-fy*dh/fh,ww=frame.width*dw/fw,hh=frame.height*dh/fh;
   ctx.drawImage(frame.canvas,0,0,frame.width,frame.height,r.x+xx*sx,ry+yy*sy,ww*sx,hh*sy);layers.push({id:layer.id,index,count:layer.frames.length,x:xx,y:yy,width:ww,height:hh});
  }
  ctx.drawImage(scene.foreground,0,0,scene.width,scene.height,r.x,ry,r.width,r.height);ctx.restore();
  this.lastFrame={action:info.action,index:info.index,independentFrames:16,fullHair:true,fixedFace:true,fixedBody:true,nativeWidth:scene.width,nativeHeight:scene.height,layers,cycleMs:CYCLE};return this.lastFrame;
 }
 nativeFrame(action,index){const scene=this.scenes[action]||this.scenes.listening;if(!scene)return null;const c=create(scene.width,scene.height);this.draw(c.getContext('2d'),action,index*CYCLE/16,{x:0,y:0,width:c.width,height:c.height});return c;}
}
DrivingHairV4.DEFS=DEFS;DrivingHairV4.CYCLE=CYCLE;global.DrivingHairV4=DrivingHairV4;
})(typeof window==='undefined'?globalThis:window);

