/* Facial repairs use the actual native face as the registration reference.
   No face-sized replacement or animated head transform is played. Local lip registration is fixed per approved pose. */
(function(global){'use strict';
function path(g,polys){g.beginPath();for(const p of polys){p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();}}
const J_LISTEN=[[{"box":[103,222,253,357],"scale":[0.2866666666666667,0.2866666666666667],"offset":[1300.4733333333334,226.34333333333336]},{"box":[255,132,439,272],"scale":[0.28804347826086957,0.28804347826086957],"offset":[1298.215579710145,224.98188405797097]}],[{"box":[104,222,253,357],"scale":[0.28859060402684567,0.28859060402684567],"offset":[1299.986577181208,225.78635346756155]},{"box":[255,133,438,272],"scale":[0.2896174863387978,0.2896174863387978],"offset":[1297.8142076502734,224.51912568306008]}],[{"box":[103,222,253,359],"scale":[0.2866666666666667,0.2866666666666667],"offset":[1300.4733333333334,226.0566666666667]},{"box":[255,132,439,272],"scale":[0.28804347826086957,0.28804347826086957],"offset":[1298.215579710145,224.98188405797097]}],[{"box":[104,222,253,359],"scale":[0.28859060402684567,0.28859060402684567],"offset":[1299.986577181208,225.49776286353472]},{"box":[255,132,437,272],"scale":[0.29120879120879123,0.29120879120879123],"offset":[1297.4084249084249,224.3424908424908]}]];
const M_CHEW={"source":[124,253,204,289],"target":[904,265,921.6666666666666,272.6666666666667],"scale":[0.22083333333333285,0.2129629629629635],"offset":[876.6166666666667,211.12037037037024]};
const EYES={
 minato:{clip:[[[1124,235],[1144,232],[1148,244],[1143,255],[1123,253]]],source:[105,99,58,32],target:[1120,234,30,19],row:1},
 jennifer:{clip:[[[1536,275],[1546,271],[1549,284],[1548,296],[1535,291]]],source:[85,98,65,40],target:[1530,272,22,24],row:3},
 qingLeft:{clip:[[[1116,468],[1130,468],[1140,478],[1137,493],[1120,496],[1113,484]]],source:[33,83,51,45],target:[1110,462,33,31],row:5},
 qingRight:{clip:[[[1153,477],[1165,473],[1181,475],[1191,481],[1184,492],[1156,491]]],source:[95,82,83,37],target:[1148,470,47,23],row:5}
};
const QFACE={listening:[[[1116,509],[1150,499],[1213,495],[1248,480],[1280,501],[1283,555],[1252,586],[1207,602],[1150,580],[1118,553]]],watching:[[[1116,480],[1140,474],[1172,470],[1212,473],[1251,480],[1285,501],[1288,552],[1253,581],[1202,590],[1156,572],[1120,543]]]};
const MOUTHS=[
 {matrix:[.471,.092,-.092,.471,884.1,145.2],clip:[[909,263],[920,261],[934,268],[936,279],[918,283],[909,278]]},
 {matrix:[.788,-.139,.139,.788,1027.4,352.5],clip:[[1166,547],[1205,541],[1210,564],[1166,569]]},
 {matrix:[.548,-.048,.048,.548,1290,203.7],clip:[[1370,327],[1413,309],[1421,330],[1375,348]]}
];
class DrivingFacesV6{
 constructor(renderer){this.renderer=renderer;this.lastFrame=null;this.parts=new Map();}
 async load(resolve){await Promise.all(['jennifer-listening','minato-chewing'].map(async id=>{const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;Promise.resolve(resolve('assets/repairs-v8/'+id+'.png')).then(p=>im.src=p);});this[id]=im;}));await Promise.all(['jennifer','minato','qing'].map(async id=>{const path=id==='qing'?'assets/near-v7/qing-watch-blink.png':'assets/repairs-v6/'+id+'-profile-blink-v6.png';this[id+'Profile']=await new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error('Missing registered profile blink'));Promise.resolve(resolve(path)).then(src=>im.src=src);});}));}
 _source(g,image,source,target,clip,alpha=1){g.save();path(g,clip);g.clip();g.globalAlpha=alpha;g.imageSmoothingEnabled=false;g.drawImage(image,...source,...target);g.restore();}
 _glasses(g,master){let layer=this.parts.get(master);if(!layer){layer=document.createElement('canvas');layer.width=40;layer.height=45;const c=layer.getContext('2d');c.drawImage(master,1520,260,40,45,0,0,40,45);const p=c.getImageData(0,0,40,45),d=p.data;for(let i=0;i<d.length;i+=4){const r=d[i],b=d[i+2],v=d[i+1];if(!(r>85&&r<185&&v<95&&b<100&&r>v*1.6&&r>b*1.6))d[i+3]=0;}c.putImageData(p,0,0);this.parts.set(master,layer);}g.drawImage(layer,1520,260);}
 _listenRims(g,master){let layer=this.parts.get(master);if(!layer){layer=document.createElement('canvas');layer.width=130;layer.height=78;const c=layer.getContext('2d');c.drawImage(master,1320,250,130,78,0,0,130,78);const p=c.getImageData(0,0,130,78),d=p.data;for(let i=0;i<d.length;i+=4){const r=d[i],v=d[i+1],b=d[i+2];if(!(r>90&&r<225&&v<145&&b>=v*.78&&r>v*1.45&&r>b*1.35))d[i+3]=0;}c.putImageData(p,0,0);this.parts.set(master,layer);}g.drawImage(layer,1320,250);}
 draw(g,scene,action,time,bangIndex){const h=this.renderer,watch=action==='watching',head=h.heads[watch?'watching':'listening'][0],hx=watch?1070:1050;
  // The head sprites supply only fringe movement. Keep the anatomical face,
  // earrings and eye sockets from ONE approved native pose throughout.
  this._source(g,head,[0,0,head.width,head.height],[hx,325,280,320],QFACE[watch?'watching':'listening']);
  const blink=[390,1250,2090].map(o=>h._blink(time,o));
  if(watch){if(blink[2]&&this.qingProfile){const im=this.qingProfile,cw=im.width/4;this._source(g,im,[blink[2]*cw+75,310,190,75],[1107.21,461.50,101.06,41.25],[[[1115,464],[1126,465],[1135,473],[1139,482],[1135,497],[1120,501],[1113,487]],[[1147,466],[1160,461],[1181,464],[1199,475],[1190,491],[1160,497],[1148,487]]]);}if(blink[0]&&this.minatoProfile){const im=this.minatoProfile,cw=im.width/4;this._source(g,im,[blink[0]*cw+240,190,100,78],[1116.30,238.25,20.37,19.5],[[[1116,242],[1129,237],[1135,242],[1137,253],[1130,259],[1117,255]]]);}if(blink[1]&&this.jenniferProfile){const im=this.jenniferProfile,cw=im.width/4;this._source(g,im,[blink[1]*cw+173,169,220,166],[1518.64,256.5,39.6,41.5],[[[1532,278],[1546,272],[1549,282],[1548,298],[1534,294]]]);this._glasses(g,scene.master);}}
  else if(action==='listening'&&blink[1]){
   const im=this['jennifer-listening'],cw=im.width/2,ch=im.height/2,f=blink[1],clips=[[[1329,303],[1356,292],[1367,293],[1370,310],[1355,328],[1331,326]],[[1377,277],[1403,262],[1422,261],[1427,281],[1404,302],[1380,302]]];
   J_LISTEN[f].forEach((fit,k)=>this._source(g,im,[f%2*cw,Math.floor(f/2)*ch,cw,ch],[fit.offset[0],fit.offset[1],cw*fit.scale[0],ch*fit.scale[1]],[clips[k]]));
   this._listenRims(g,scene.master);
  }
  const expressionIndex=Math.floor(((time%1440)+1440)%1440/360);
  if(action==='resting'&&expressionIndex){MOUTHS.forEach((spec,row)=>{
   // Only the lip/inner cheek region is animated; nose, jaw and glasses are
   // never part of the moving patch. Small scale matching is fixed per pose.
   if(row===0){const im=this['minato-chewing'],cw=im.width/2,ch=im.height/2,fit=M_CHEW;this._source(g,im,[expressionIndex%2*cw,Math.floor(expressionIndex/2)*ch,cw,ch],[fit.offset[0],fit.offset[1],cw*fit.scale[0],ch*fit.scale[1]],[[[904,261],[922,259],[934,266],[934,278],[917,282],[904,277]]]);}else{const im=h.expressions[row][expressionIndex];h._patch(g,im,spec.matrix,spec.clip);}
  });}
  this.lastFrame={nativeFacialReference:true,noFaceTransforms:true,blinkFrames:blink,expressionIndex,bangIndex};return this.lastFrame;
 }
}
global.DrivingFacesV6=DrivingFacesV6;
})(typeof window==='undefined'?globalThis:window);
