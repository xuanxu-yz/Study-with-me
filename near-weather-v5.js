/* Static indoor weather on the measured glass cells of the new close cameras.
   Window bars, curtains, faces and desk lamps are excluded from every mask. */
(function(global){'use strict';
const polygon=(c,p)=>{c.beginPath();for(const q of p){q.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();}};
function drawNearWeatherV5(ctx,state,near,exterior,environment,width=1672,height=941,split=.425){
 if(!near?.images[state.scene])return;const rect={x:width*split,y:0,width:width*(1-split),height},polys=near.glassPolygons(state,rect);if(!polys.length)return;
 const xs=polys.flat().map(p=>p[0]),ys=polys.flat().map(p=>p[1]),box={x:Math.min(...xs),y:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)};
 ctx.save();polygon(ctx,polys);ctx.clip();ctx.imageSmoothingEnabled=false;
 const cell=exterior?.cell(state);
 if(cell&&(state.weather!=='sunny'||state.period!=='day')){
  const [sx,sy,sw,sh]=cell.source,region=state.scene==='qing'?[.70,.07,.29,.42]:[.78,.05,.21,.27];
  ctx.drawImage(cell.im,sx+sw*region[0],sy+sh*region[1],sw*region[2],sh*region[3],box.x,box.y,box.width,box.height);
 }
 if(state.weather==='rainy'){ctx.globalAlpha=.64;environment.drawFrame(ctx,'glass',0,{...state,weatherElapsed:0},[0,0,width,height]);}
 ctx.restore();
 return{polygons:polys,static:true,weather:state.weather,period:state.period};
}
global.drawNearWeatherV5=drawNearWeatherV5;
})(typeof window==='undefined'?globalThis:window);
