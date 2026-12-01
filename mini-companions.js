/* New chibi companions. Uses only the supplied 3 × 3 bitmap atlas.
 * Columns: Jennifer / Qing / Minato. Rows: front standing / seated back / side run.
 * draw() x/y = bottom centre; height = final CSS-pixel character height.
 * Seated-back and standing sprites are strictly static, even with animate:true.
 */
(function(global){
  'use strict';
  const IDS=['jennifer','qing','minato'];
  const ROWS={front:0,back:1,side:2};
  const PI=Math.PI,TAU=PI*2;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  const rect=(ctx,x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
  function polygon(ctx,points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(Math.round(p[0]),Math.round(p[1])):ctx.moveTo(Math.round(p[0]),Math.round(p[1])));ctx.closePath();ctx.fill();}
  function line(ctx,x1,y1,x2,y2,color,thickness=1){const n=Math.max(Math.abs(Math.round(x2-x1)),Math.abs(Math.round(y2-y1)),1);for(let i=0;i<=n;i++)rect(ctx,x1+(x2-x1)*i/n,y1+(y2-y1)*i/n,thickness,thickness,color);}
  function circle(ctx,x,y,r,color){for(let yy=-r;yy<=r;yy++){const dx=Math.floor(Math.sqrt(r*r-yy*yy));rect(ctx,x-dx,y+yy,2*dx+1,1,color);}}

  function regions(mask,w,h){
    const seen=new Uint8Array(w*h),queue=new Int32Array(w*h),result=[];
    for(let at=0;at<mask.length;at++){
      if(!mask[at]||seen[at])continue;
      let head=0,tail=1;queue[0]=at;seen[at]=1;
      let minX=w,minY=h,maxX=-1,maxY=-1;const pixels=[];
      while(head<tail){const n=queue[head++],x=n%w,y=(n/w)|0;pixels.push(n);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
        for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){if(!ox&&!oy)continue;const xx=x+ox,yy=y+oy;if(xx<0||yy<0||xx>=w||yy>=h)continue;const ni=yy*w+xx;if(mask[ni]&&!seen[ni]){seen[ni]=1;queue[tail++]=ni;}}
      }
      result.push({pixels,area:pixels.length,minX,minY,maxX,maxY});
    }
    return result.sort((a,b)=>b.area-a.area);
  }
  function extract(image,col,row,columns=3,rows=3){
    const x0=Math.round(image.width*col/columns)+2,y0=Math.round(image.height*row/rows)+2;
    const x1=Math.round(image.width*(col+1)/columns)-2,y1=Math.round(image.height*(row+1)/rows)-2;
    const w=x1-x0,h=y1-y0,c=canvas(w,h),ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingEnabled=false;ctx.drawImage(image,x0,y0,w,h,0,0,w,h);
    let pixels;
    try{pixels=ctx.getImageData(0,0,w,h);}catch(error){
      return {canvas:c,bounds:{x:0,y:0,width:w,height:h},width:w,height:h,readable:false};
    }
    const d=pixels.data,mask=new Uint8Array(w*h);
    for(let i=0;i<mask.length;i++){
      const p=i*4,r=d[p],g=d[p+1],b=d[p+2];
      // Pure marker specks are excluded without touching the muted red glasses.
      const marker=(r>230&&g<60&&b<80)||(r>220&&g>210&&b<45);
      if(d[p+3]<25||marker)d[p+3]=0;else if(d[p+3]>52)mask[i]=1;
    }
    const parts=regions(mask,w,h),body=parts[0];
    if(!body)throw new Error('The chibi atlas cell is empty ('+col+','+row+').');
    const keep=new Uint8Array(w*h),threshold=Math.max(30,body.area*.0015);
    parts.forEach((p,i)=>{
      const near=p.minX<=body.maxX+14&&p.maxX>=body.minX-14&&p.minY<=body.maxY+14&&p.maxY>=body.minY-14;
      if(i===0||(near&&p.area>=threshold))p.pixels.forEach(n=>keep[n]=1);
    });
    let minX=w,minY=h,maxX=-1,maxY=-1;
    for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){
      const n=yy*w+xx;if(!d[n*4+3])continue;let adjacent=!!keep[n];
      for(let oy=-1;oy<=1&&!adjacent;oy++)for(let ox=-1;ox<=1;ox++){const x=xx+ox,y=yy+oy;if(x>=0&&y>=0&&x<w&&y<h&&keep[y*w+x]){adjacent=true;break;}}
      if(!adjacent){d[n*4+3]=0;continue;}
      minX=Math.min(minX,xx);maxX=Math.max(maxX,xx);minY=Math.min(minY,yy);maxY=Math.max(maxY,yy);
    }
    ctx.putImageData(pixels,0,0);
    return {canvas:c,bounds:{x:minX,y:minY,width:maxX-minX+1,height:maxY-minY+1},width:w,height:h,readable:true};
  }

  function notebook(ctx,writing){
    polygon(ctx,[[-26,-8],[-1,-13],[24,-6],[25,11],[0,5],[-26,12]],'#8f7c65');
    polygon(ctx,[[-25,-8],[-1,-11],[-1,3],[-25,9]],'#efe5cf');
    polygon(ctx,[[0,-11],[23,-5],[23,9],[0,3]],'#fff2d6');
    line(ctx,-1,-10,-1,4,'#c4b196');
    for(let i=0;i<4;i++){line(ctx,-21,-5+i*3,-7,-7+i*3,'#bcb5a1');line(ctx,4,-7+i*3,18,-3+i*3,'#bcb5a1');}
    if(writing){line(ctx,-14,-15,-4,0,'#5b5148',2);rect(ctx,-5,0,2,3,'#ad8d4e');}
  }
  function openBook(ctx){
    polygon(ctx,[[-25,-17],[-2,-12],[22,-18],[25,8],[0,15],[-25,8]],'#825a50');
    polygon(ctx,[[-23,-17],[-1,-12],[-1,11],[-23,6]],'#eee2c8');
    polygon(ctx,[[1,-12],[20,-17],[23,6],[1,11]],'#fff1d3');
    for(let i=0;i<4;i++){line(ctx,-20,-12+i*4,-5,-8+i*4,'#afa28d');line(ctx,5,-8+i*4,17,-12+i*4,'#afa28d');}
    line(ctx,0,-11,0,12,'#bca98a');
  }
  function laptop(ctx){
    polygon(ctx,[[-26,-24],[19,-24],[25,6],[-21,6]],'#66717c');
    polygon(ctx,[[-23,-21],[16,-21],[21,2],[-18,2]],'#afc6cf');
    rect(ctx,-18,-17,18,2,'#eef4e9');rect(ctx,-17,-12,27,1,'#e5efea');rect(ctx,-16,-8,23,1,'#e5efea');rect(ctx,-15,-4,16,1,'#e5efea');
    polygon(ctx,[[-21,6],[25,6],[32,16],[-18,16]],'#b9c2c5');
    for(let y=0;y<3;y++)for(let x=0;x<8;x++)rect(ctx,-13+x*4,8+y*2,2,1,'#7e8991');
    rect(ctx,-1,13,10,2,'#d7dbd3');
    // No logo, initials, stickers, or manufacturer mark on the laptop.
  }
  function guitar(ctx){
    ctx.save();ctx.rotate(-.3);
    polygon(ctx,[[-11,-9],[-3,-13],[5,-10],[6,-3],[13,4],[13,13],[5,20],[-6,20],[-15,13],[-14,3],[-8,-3]],'#6c413d');
    polygon(ctx,[[-10,-7],[-3,-10],[3,-7],[3,1],[10,6],[10,12],[3,17],[-6,16],[-12,10],[-11,4],[-5,-3]],'#a7584b');
    polygon(ctx,[[-3,-5],[21,-42],[26,-39],[3,1]],'#ae946d');polygon(ctx,[[20,-43],[21,-50],[28,-50],[30,-42],[25,-37]],'#d3b98b');
    polygon(ctx,[[-6,-3],[2,-4],[6,7],[1,14],[-8,10]],'#e6d7bc');
    line(ctx,-4,11,25,-45,'#dedac7');line(ctx,-2,12,27,-45,'#dedac7');rect(ctx,-7,8,10,2,'#5c5047');
    ctx.restore();
  }
  function headphones(ctx){
    ctx.strokeStyle='#4d5970';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-7,16,PI,TAU);ctx.stroke();
    rect(ctx,-19,-9,8,16,'#59657e');rect(ctx,11,-9,8,16,'#59657e');rect(ctx,-17,-8,3,12,'#8491a5');rect(ctx,13,-8,3,12,'#8491a5');
  }
  function ashtray(ctx){
    polygon(ctx,[[-14,-3],[-8,-7],[12,-7],[18,-2],[15,5],[-11,5]],'#aaa99f');
    polygon(ctx,[[-12,-4],[-7,-8],[11,-8],[16,-3],[11,1],[-7,1]],'#f2efe2');
    rect(ctx,-3,-5,2,1,'#9a958b');rect(ctx,2,-3,2,1,'#a39a88');rect(ctx,5,-5,1,1,'#8f8e85');
    line(ctx,-12,-11,8,-5,'#f7f2e4',2);rect(ctx,-13,-12,3,2,'#b8957d');
  }
  function propFor(ctx,id,action){
    if(action==='writing')notebook(ctx,true);
    else if(action==='reading')openBook(ctx);
    else if(action==='typing')laptop(ctx);
    else if(action==='idle-a'){
      if(id==='jennifer')guitar(ctx);else if(id==='qing')ashtray(ctx);else headphones(ctx);
    }else if(action==='idle-b'){
      if(id==='jennifer'){line(ctx,-15,-7,15,2,'#5f5d59',2);rect(ctx,14,2,2,2,'#b49861');}
      else if(id==='minato')headphones(ctx);
    }
  }

  class MiniCompanions{
    constructor(){this.frames={};this.ready=false;this.loading=null;this.url='';this.lastBounds=null;}
    async load(url='assets/art/chibi-atlas.png'){
      if(this.ready&&url===this.url)return {loaded:true,url,frames:21};
      if(this.loading)return this.loading;
      const read=src=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Missing chibi animation: '+src));image.src=src;});
      const gaitUrl=(global.STUDY_ASSETS||{})['assets/frames/chibi-gait.png']||'assets/frames/chibi-gait.png';
      this.loading=Promise.all([read(url),read(gaitUrl)]).then(([image,gait])=>{
        const frames={},running={};IDS.forEach((id,col)=>{frames[id]={};Object.entries(ROWS).forEach(([name,row])=>frames[id][name]=extract(image,col,row));running[id]=[0,1,2,3].map(i=>extract(gait,i,col,4,3));});
        this.frames=frames;this.running=running;this.ready=true;this.url=url;return {loaded:true,url,frames:21};
      }).finally(()=>{this.loading=null;});return this.loading;
    }
    draw(ctx,id,x,y,height,options={}){
      if(!this.ready||!this.frames[id])return null;
      const direction=ROWS[options.direction]!==undefined?options.direction:'front';
      const timeSeconds=(Number(options.time)||0)/(options.timeUnit==='ms'?1000:1);
      const gait=direction==='side'&&options.animate===true&&this.running?.[id];
      const frame=gait?gait[Math.floor(timeSeconds*(options.action==='walking'?3:5))%4]:this.frames[id][direction],original=gait?{x:0,y:0,width:frame.width,height:frame.height}:frame.bounds;
      const crop=clamp(Number.isFinite(options.cropBottom)?options.cropBottom:(direction==='back'?.14:0),0,.4);
      const b={x:original.x,y:original.y,width:original.width,height:Math.max(1,Math.round(original.height*(1-crop)))};
      height=Math.max(1,Number(height)||110);
      const s=height/b.height,width=b.width*s,flip=options.flip?-1:1;
      let time=Number(options.time)||0;if(options.timeUnit==='ms')time/=1000;
      const bounce=0; // Any body rise is drawn into the independent PNG pose.
      const originX=x-width*.5,originY=y-height-bounce;
      const wantsProps=options.props!==undefined?options.props:direction==='back';
      let propBounds=null;
      // Props are static and independently anchored to the actual scene tabletop.
      if(wantsProps){
        const a=options.propsAnchor||{};
        const px=Number.isFinite(a.x)?a.x:x+height*.23*flip;
        const py=Number.isFinite(a.y)?a.y:y-height*.38;
        const propScale=(height/110)*(Number.isFinite(a.scale)?a.scale:1);
        ctx.save();ctx.translate(px,py);ctx.rotate(Number(a.angle)||0);ctx.scale(propScale*(a.flip?-1:1),propScale);ctx.imageSmoothingEnabled=false;propFor(ctx,id,options.action||'writing');ctx.restore();
        propBounds={x:px-33*propScale,y:py-50*propScale,width:66*propScale,height:72*propScale};
      }
      ctx.save();ctx.imageSmoothingEnabled=false;
      ctx.translate(x,y-bounce);ctx.scale(flip,1);
      ctx.drawImage(frame.canvas,b.x,b.y,b.width,b.height,-width*.5,-height,width,height);
      ctx.restore();
      this.lastBounds={x:originX,y:originY,width,height,props:propBounds,id,direction};
      return Object.assign({},this.lastBounds);
    }
  }
  global.MiniCompanions=MiniCompanions;
})(typeof window!=='undefined'?window:globalThis);
