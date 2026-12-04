/* Study with me — transparent, resolution-independent pixel animation layer.
 * x/y in drawCompanion are the bottom centre. Its model space is 64 × 96.
 * PixelWorld anchors accept CSS pixels or { normalized:true, x:0…1, y:0…1 }.
 * Anchor scale is in model pixels at a 1672 × 941 design resolution.
 * No audio, timers, persistent state, networking, or UI is owned by this module.
 */
(function (global) {
  'use strict';

  const TAU = Math.PI * 2;
  const palettes = {
    jennifer: { skin:'#f7cfaf',shade:'#d7977f',light:'#ffe3c6',hair:'#ddc99c',hairLight:'#f1deb3',hairShade:'#b7a27f',ink:'#554644',top:'#ccb18f',topLight:'#e4c9a4',topShade:'#a78c72',pants:'#394451',shoe:'#a85d55',eye:'#424756',accent:'#9d4849' },
    qing: { skin:'#f0c7ae',shade:'#ce947d',light:'#ffe0ca',hair:'#3d3030',hairLight:'#655049',hairShade:'#251f25',ink:'#453335',top:'#e9dec9',topLight:'#fff3dc',topShade:'#b8aa9c',pants:'#e5d5bf',shoe:'#d1bfa9',eye:'#6b4a34',accent:'#b7b9b8' },
    minato: { skin:'#d7a37d',shade:'#b77a5e',light:'#edbd92',hair:'#46352e',hairLight:'#6b5040',hairShade:'#2c2829',ink:'#3d3430',top:'#5c6950',topLight:'#899376',topShade:'#3f4c40',pants:'#929391',shoe:'#e8dfca',eye:'#39322d',accent:'#485773' }
  };
  const noop = () => {};
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const lerp = (a,b,t) => a+(b-a)*t;
  const beat = (t,speed=1) => Math.sin(t*speed*TAU);
  const pix = (c,x,y,w,h,col) => { c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h))); };
  function poly(c,points,color) { c.fillStyle=color;c.beginPath();points.forEach((p,i)=>i?c.lineTo(Math.round(p[0]),Math.round(p[1])):c.moveTo(Math.round(p[0]),Math.round(p[1])));c.closePath();c.fill(); }
  function pixelLine(c,x1,y1,x2,y2,color,width=1) {
    const n=Math.max(Math.abs(Math.round(x2-x1)),Math.abs(Math.round(y2-y1)),1);
    for(let i=0;i<=n;i++)pix(c,lerp(x1,x2,i/n),lerp(y1,y2,i/n),width,width,color);
  }
  function limb(c,points,outer,inner,width=6) {
    for(let i=1;i<points.length;i++)pixelLine(c,points[i-1][0],points[i-1][1],points[i][0],points[i][1],outer,width);
    if(inner)for(let i=1;i<points.length;i++)pixelLine(c,points[i-1][0]+1,points[i-1][1]+1,points[i][0]+1,points[i][1]+1,inner,Math.max(1,width-2));
  }
  function disc(c,x,y,r,color) {
    for(let yy=-r;yy<=r;yy++) { const w=Math.floor(Math.sqrt(r*r-yy*yy));pix(c,x-w,y+yy,w*2+1,1,color); }
  }
  function hoop(c,x,y,col='#c7c7c2') {
    pix(c,x-2,y,5,1,col);pix(c,x-3,y+1,1,6,col);pix(c,x+3,y+1,1,6,col);pix(c,x-2,y+7,5,1,col);pix(c,x-2,y+1,1,1,'#fff1d6');pix(c,x+2,y+7,1,1,'#777f83');
  }
  function clover(c,x,y,scale=1,four=false,col='#8d9d75') {
    c.save();c.translate(x,y);c.scale(scale,scale);
    if(four){
      const leaf=[[1,1],[6,1],[9,3],[10,5],[10,7],[8,9],[6,9],[4,7],[2,7],[1,5]];
      for(const sx of [-1,1])for(const sy of [-1,1]){
        poly(c,leaf.map(([xx,yy])=>[xx*sx,yy*sy]),col);
        pix(c,3*sx-1,3*sy-1,2,1,'#b7c69e');
      }
      pix(c,-1,-1,3,3,col);pixelLine(c,0,3,3,14,col,1);c.restore();return;
    }
    const leaves=four?[[-4,-4],[4,-4],[-4,4],[4,4]]:[[0,-5],[-5,2],[5,2]];
    leaves.forEach(([xx,yy])=>{disc(c,xx-1,yy,4,col);disc(c,xx+1,yy,4,col);pix(c,xx,yy+3,1,3,col);pix(c,xx-2,yy-2,2,1,'#afbd97');});
    pixelLine(c,0,3,3,12,col,2);c.restore();
  }
  function face(c,id,p,o,t,headX,headY) {
    const back=o.direction==='back',side=o.direction==='side';
    const action=o.action||'standing',happy=action==='happy'||o.mood==='happy';
    const angry=action==='angry'||o.mood==='angry';
    const closed=happy||(id==='minato'&&action==='idle-b');
    const look=action==='reading'||action==='typing'?Math.floor(((t*.24)%1)*3)-1:0;
    c.save();c.translate(headX,headY);
    // Rounded, stepped silhouette: the face has a chibi scale and deliberately simple eyes.
    poly(c,[[-13,-13],[-9,-17],[8,-17],[13,-12],[14,4],[10,11],[4,15],[-6,14],[-12,8]],p.ink);
    if(!back) {
      poly(c,[[-11,-12],[-7,-15],[7,-15],[12,-10],[12,4],[8,10],[3,13],[-5,12],[-10,7]],p.skin);
      pix(c,-9,-10,3,10,p.light);pix(c,8,3,3,6,p.shade);pix(c,0,11,7,2,p.shade);
      if(id==='jennifer'){pix(c,-8,4,1,1,p.shade);pix(c,-5,5,1,1,p.shade);pix(c,5,4,1,1,p.shade);pix(c,8,5,1,1,p.shade);}
      const eyes=side?[[4,-1]]:[[-6,-1],[5,-1]];
      eyes.forEach(([x,y],i)=>{
        if(closed){pix(c,x-2,y,4,1,p.eye);pix(c,x-3,y+1,1,1,p.eye);pix(c,x+2,y+1,1,1,p.eye);}
        else {
          const h=id==='minato'?2:3;
          pix(c,x+look,y,2,h,p.eye);if(id==='jennifer')pix(c,x+look,y,1,1,'#98bdca');
          if(angry){pix(c,x-2,y-3+(i?0:1),3,1,p.hairShade);pix(c,x+(i?0:-2),y-2,2,1,p.hairShade);}
          else if(id==='jennifer')pix(c,x-2,y-4,4,1,'#cab78f');
          else pix(c,x-2,y-4,4,1,p.hairLight);
        }
      });
      if(id==='jennifer') {
        // Square, red frames. The lenses never cover the bean eyes.
        [[-11,-5],[1,-5]].forEach(([x,y])=>{pix(c,x,y,10,1,p.accent);pix(c,x,y+7,10,1,p.accent);pix(c,x,y+1,1,6,p.accent);pix(c,x+9,y+1,1,6,p.accent);});pix(c,-1,-3,3,1,p.accent);pix(c,-14,-4,3,1,p.accent);
      }
      if(o.sunglasses) {pix(c,-12,-4,11,6,'#2f3440');pix(c,1,-4,11,6,'#2f3440');pix(c,-2,-3,4,2,'#2f3440');pix(c,-10,-3,5,1,'#68737d');pix(c,3,-3,5,1,'#68737d');}
      if(happy){pix(c,-4,6,8,1,p.shade);pix(c,-3,7,6,2,'#bd7770');pix(c,-2,7,4,1,'#ffebd4');pix(c,-10,5,3,1,'#e8a091');pix(c,8,5,3,1,'#e8a091');}
      else if(angry&&id==='jennifer'){pix(c,-1,7,4,1,p.shade);pix(c,0,6,2,1,p.shade);}
      else if(action==='listening'&&id==='minato'){const mouth=Math.floor(t*3)%3;pix(c,mouth===1?-3:-1,6,mouth===1?6:3,mouth===2?2:4,'#79504a');pix(c,-1,6,2,1,p.light);}
      else if(action==='resting'&&id==='jennifer'){pix(c,-2,7,4,1+Math.floor(t*2)%2,p.shade);pix(c,5,7,1,1,'#edcb77');pix(c,7,9,1,1,'#edcb77');}
      else if(action==='idle-b'&&id==='jennifer'){pix(c,-3,7,6,1,p.shade);pix(c,3,6,2,1,p.shade);}
      else {pix(c,-2,7,5,1,p.shade);if(!angry)pix(c,3,6,1,1,p.shade);}
      if(id==='qing'){hoop(c,-14,5);if(!side)hoop(c,13,5);}
      if(id==='jennifer'){pix(c,12,3,2,5,'#f4ecdc');pix(c,13,7,1,4,'#e6dfd0');}
    }
    if(id==='jennifer') {
      // A matte shoulder-length bob; no hair ties, buns, or tufts.
      poly(c,[[-16,-10],[-15,-15],[-10,-19],[3,-20],[12,-17],[16,-10],[17,10],[13,19],[7,18],[7,11],[12,4],[11,-10],[3,-14],[-6,-12],[-11,-5],[-10,10],[-6,18],[-13,17],[-17,9]],p.hairShade);
      poly(c,[[-15,-10],[-13,-15],[-7,-18],[4,-18],[12,-15],[14,-9],[15,10],[12,16],[9,16],[12,8],[12,-9],[3,-13],[-6,-10],[-11,-4],[-11,9],[-8,16],[-13,14],[-15,8]],p.hair);
      pixelLine(c,-9,-15,0,-17,p.hairLight,2);pixelLine(c,1,-16,10,-13,p.hairLight,2);pixelLine(c,-14,-4,-13,9,p.hairLight,1);pixelLine(c,14,1,13,12,p.hairLight,1);
      if(back){poly(c,[[-14,-12],[-8,-18],[5,-18],[13,-13],[15,8],[11,17],[-9,17],[-15,9]],p.hair);pix(c,-8,-13,4,24,p.hairLight);pix(c,4,-10,2,24,p.hairShade);pix(c,-10,15,19,2,p.hairShade);}
    } else if(id==='qing') {
      poly(c,[[-15,-7],[-14,-15],[-9,-20],[6,-20],[13,-15],[16,-7],[15,14],[11,18],[10,-4],[6,-9],[-5,-10],[-11,-6],[-11,16],[-15,14]],p.hairShade);
      poly(c,[[-14,-8],[-12,-15],[-8,-18],[6,-18],[12,-14],[14,-6],[13,10],[11,13],[11,-5],[6,-10],[-5,-11],[-12,-6],[-12,11],[-14,12]],p.hair);
      pix(c,-9,-14,2,5,p.hairLight);pix(c,3,-17,6,1,p.hairLight);
      if(!back){poly(c,[[-11,-10],[-10,-3],[-7,-6],[-5,-2],[-3,-6],[0,-3],[2,-7],[5,-4],[5,-11]],p.hair);}
      else {poly(c,[[-13,-13],[-8,-18],[6,-18],[13,-12],[14,15],[-13,16]],p.hair);pix(c,-9,-9,2,22,p.hairLight);pix(c,8,-12,2,26,p.hairShade);}
    } else {
      // Discrete loose curls, with neither braids nor a tied ponytail.
      const shapes=[[-16,-10,7,8],[-17,-17,8,8],[-12,-21,9,10],[-7,-24,9,9],[1,-23,9,10],[8,-20,9,10],[12,-14,7,10],[10,-6,7,9],[-17,-5,6,9],[-8,-14,7,9],[0,-15,8,9],[6,-10,7,7]];
      shapes.forEach(([x,y,w,h],i)=>{pix(c,x+1,y,w-2,h,p.hairShade);pix(c,x,y+2,w,h-4,p.hair);if(i%2===0)pix(c,x+2,y+2,w-4,2,p.hairLight);});
      if(back){poly(c,[[-14,-15],[-8,-22],[6,-21],[15,-13],[16,5],[10,13],[-8,13],[-15,5]],p.hair);[[-10,-14],[-2,-18],[7,-12],[-11,-2],[0,0],[8,5]].forEach(([x,y])=>{pix(c,x,y,6,2,p.hairLight);pix(c,x+4,y+2,2,3,p.hairShade);});}
    }
    if(id==='minato'&&(action==='idle-b'||o.headphones)) {
      pix(c,-17,-12,2,15,p.accent);pix(c,16,-12,2,15,p.accent);pixelLine(c,-15,-16,12,-20,p.accent,3);pix(c,-19,-3,5,10,p.accent);pix(c,15,-3,5,10,p.accent);pix(c,-18,-2,2,8,'#72829a');pix(c,16,-2,2,8,'#72829a');
    }
    c.restore();
  }

  function drawProps(c,id,p,action,t,o) {
    if(o.props===false)return;
    const back=o.direction==='back';
    if(action==='writing'||action==='reading') {
      const x=back?15:7,y=back?-40:-29;
      poly(c,[[x,y],[x+20,y-3],[x+32,y+2],[x+30,y+13],[x+15,y+9],[x,y+12]],'#b7a38a');
      poly(c,[[x+1,y],[x+17,y-2],[x+17,y+8],[x+1,y+10]],'#f5e9cf');
      poly(c,[[x+18,y-2],[x+31,y+2],[x+29,y+11],[x+18,y+8]],'#fff0d4');
      pixelLine(c,x+17,y-1,x+17,y+8,'#c8b795');
      for(let i=0;i<3;i++){pixelLine(c,x+4,y+2+i*2,x+13,y+i*2,'#b4ab94');pixelLine(c,x+21,y+1+i*2,x+27,y+3+i*2,'#b4ab94');}
      if(action==='reading'&&((t/9)%1)>.91){const f=((t/9)%1-.91)/.09;poly(c,[[x+17,y-2],[x+17+14*Math.sin(f*Math.PI),y-12*Math.sin(f*Math.PI)],[x+17+12*Math.sin(f*Math.PI),y+7-10*Math.sin(f*Math.PI)],[x+17,y+8]],'#f6e9cf');}
    }
    if(action==='typing') {
      const x=back?13:2,y=back?-39:-27;
      poly(c,[[x,y],[x+31,y+2],[x+37,y+11],[x+5,y+10]],'#b7bdc3');
      poly(c,[[x+1,y-22],[x+28,y-22],[x+31,y+2],[x+3,y]],'#727a85');
      poly(c,[[x+3,y-20],[x+26,y-20],[x+28,y-1],[x+5,y-2]],back?'#a9c2ce':'#909aa5');
      if(back){for(let i=0;i<4;i++)pix(c,x+7,y-15+i*3,12+(i%2)*3,1,'#e2edf0');}
      for(let i=0;i<3;i++)for(let j=0;j<6;j++)pix(c,x+8+j*4,y+3+i*2,2,1,'#6d7784');
      // The computer is intentionally completely unbranded.
    }
    if(id==='jennifer'&&action==='idle-a') {
      c.save();c.translate(13,-33);c.rotate(-.15);
      poly(c,[[-14,-8],[-8,-12],[0,-10],[4,-4],[2,1],[7,7],[5,15],[-3,19],[-13,16],[-18,10],[-17,1]],'#78433f');
      poly(c,[[-12,-6],[-6,-9],[0,-7],[1,0],[4,8],[2,13],[-5,16],[-13,12],[-15,5]],'#ad6252');
      poly(c,[[-7,-2],[0,-3],[3,10],[-5,12],[-11,7]],'#e0d6bf');
      poly(c,[[-2,-4],[20,-35],[24,-33],[2,0]],'#a4885e');poly(c,[[20,-35],[20,-42],[27,-42],[28,-35],[24,-30]],'#ae956a');
      pixelLine(c,-6,9,24,-38,'#d8d4c9',1);pixelLine(c,-4,10,25,-37,'#d8d4c9',1);pix(c,-9,7,11,2,'#6b5747');pix(c,-3,2,4,3,'#4e4847');
      c.restore();
    }
    if(id==='qing'&&action==='idle-a') {
      pix(c,19,-26,14,3,'#d6d1c7');pix(c,20,-28,12,2,'#f4eee1');pix(c,23,-27,4,1,'#9a9388');pix(c,28,-28,2,1,'#7f7b76');
      const cycle=(t%9)/9;
      if(cycle>.25&&cycle<.7){const k=(cycle-.25)/.45;c.save();c.globalAlpha=(1-k)*.7;for(let i=0;i<14;i++){const u=i/14;const px=-7-k*30-u*18,py=-64-k*13-Math.sin(u*5+k*2)*4;disc(c,px,py,Math.round(1+u*3+k*2),'#cdd3d0');}c.restore();}
    }
  }

  function drawCompanion(c,id,x,y,scale=1,config={}) {
    id=palettes[id]?id:'qing';
    const p=palettes[id],o=Object.assign({direction:'front',action:'standing',props:true},config);
    const t=Number(o.time)||0;
    const action=o.action;
    const moving=['running','run','walking','walk'].includes(action);
    const seated=o.seated!==undefined?!!o.seated:!moving&&!['standing','select'].includes(action);
    const back=o.direction==='back';
    const stride=moving?beat(t,action==='running'||action==='run'?2.5:1.4):0;
    const bounce=moving?Math.abs(stride)*(id==='minato'?2.8:2):beat(t,.22)*.35;
    const bob=action==='listening'?(id==='jennifer'?beat(t,1.05)*1.2:beat(t,.9)*.5):0;
    const wind=beat(t,.55)*.7+beat(t,.23)*.4;
    c.save();c.translate(x,y-bounce);c.scale(scale,scale);
    if(o.flip)c.scale(-1,1);
    c.imageSmoothingEnabled=false;
    if(o.shadow!==false){c.save();c.globalAlpha=.13;poly(c,[[-19,0],[-12,-3],[15,-3],[24,0],[15,3],[-12,3]],'#3f4246');c.restore();}
    // Long hair is drawn behind the jacket and limbs.
    if(id==='qing') {
      poly(c,[[-13,-77],[11,-80],[15+wind,-31],[10+wind,-24],[-12+wind,-27],[-16,-57]],p.hairShade);
      poly(c,[[-12,-74],[9,-77],[12+wind,-32],[7+wind,-26],[-11+wind,-29],[-14,-57]],p.hair);
      pixelLine(c,-8,-62,-9+wind,-31,p.hairLight,1);pixelLine(c,8,-65,9+wind,-31,p.hairLight,1);
    }
    // Legs are articulated, not frames of the complete character sliding around.
    if(!seated) {
      const legY=id==='qing'?-25:-29;
      [[-10,0],[5,Math.PI]].forEach(([xx,phase],index)=>{
        const st=moving?Math.sin(t*TAU*(action==='running'||action==='run'?2.5:1.4)+phase):0;
        const footX=xx+st*(action==='running'||action==='run'?8:5),footY=-5-Math.max(0,st)*(action==='running'||action==='run'?5:2);
        limb(c,[[xx,legY],[xx+st*3,-14],[footX,footY]],p.ink,p.pants,7);
        if(id==='jennifer')limb(c,[[xx,-19],[footX,footY]],p.shade,p.skin,5);
        pix(c,footX-2,footY,10,5,p.shoe);pix(c,footX-2,footY+4,10,2,id==='jennifer'?'#e8d8bd':'#b8b2a8');
      });
    } else {
      const knee=back?[-6,-12]:[6,-17];
      limb(c,[[-9,-31],[-9,-14],[knee[0],-7]],p.ink,id==='jennifer'?p.skin:p.pants,8);
      limb(c,[[6,-32],[12,-15],[16,-7]],p.ink,id==='jennifer'?p.skin:p.pants,8);
      pix(c,knee[0]-1,-6,11,5,p.shoe);pix(c,15,-6,12,5,p.shoe);pix(c,knee[0]-1,-2,11,2,'#e5dac5');pix(c,15,-2,12,2,'#e5dac5');
      if(o.chair){pix(c,-20,-18,40,5,'#5a524c');pix(c,-3,-12,5,12,'#6d6d6a');pixelLine(c,-14,1,15,1,'#777b7b',2);pix(c,-17,0,5,3,'#43494b');pix(c,15,0,5,3,'#43494b');}
    }
    const torsoY=-61+(seated?5:0);
    let torsoX=0;
    if(action==='idle-a'&&id==='minato')torsoX=-3;
    if(action==='watching'&&id==='minato')torsoX=5;
    poly(c,[[torsoX-15,torsoY],[torsoX-20,torsoY+9],[torsoX-17,-29],[torsoX+17,-29],[torsoX+20,torsoY+10],[torsoX+13,torsoY]],p.ink);
    poly(c,[[torsoX-14,torsoY+1],[torsoX-18,torsoY+11],[torsoX-15,-30],[torsoX+15,-30],[torsoX+17,torsoY+10],[torsoX+12,torsoY+1]],p.top);
    pix(c,torsoX-13,torsoY+4,4,21,p.topLight);pix(c,torsoX+11,torsoY+8,4,17,p.topShade);
    if(id==='qing') {
      poly(c,[[-13,torsoY],[-4,torsoY+5],[-7,-31],[-16,-17],[-20,-23],[-18,torsoY+13]],p.topLight);
      poly(c,[[11,torsoY],[3,torsoY+6],[6,-31],[18,-18],[20,-25],[17,torsoY+10]],p.topLight);
      pix(c,-4,torsoY+9,8,25,'#e5d6be');pix(c,-18,-28,6,11,p.topShade);pix(c,13,-29,5,11,p.topShade);
    } else if(id==='jennifer') {
      poly(c,[[-12,torsoY],[-8,torsoY-4],[7,torsoY-4],[13,torsoY],[7,torsoY+8],[-7,torsoY+8]],p.topShade);
      poly(c,[[-11,torsoY],[-7,torsoY-2],[6,torsoY-2],[11,torsoY],[5,torsoY+5],[-6,torsoY+5]],p.topLight);
      if(!back){pix(c,-5,torsoY+7,1,12,p.topShade);pix(c,5,torsoY+7,1,12,p.topShade);pix(c,-7,-37,15,1,p.topShade);}
      pix(c,-12,-29,25,4,p.pants);
    } else {
      if(!back){pix(c,-4,torsoY+1,8,25,'#f1e8d6');pix(c,-2,torsoY+4,4,24,'#f8f0de');pix(c,-6,torsoY+2,2,26,p.topShade);pix(c,5,torsoY+2,2,26,p.topShade);[11,18,25].forEach(v=>pix(c,4,torsoY+v,2,2,'#d4c6ac'));
        pixelLine(c,9,torsoY+13,9,torsoY+21,'#dfd3b6',2);pixelLine(c,9,torsoY+13,12,torsoY+17,'#dfd3b6',2);pixelLine(c,12,torsoY+17,15,torsoY+13,'#dfd3b6',2);pixelLine(c,15,torsoY+13,15,torsoY+21,'#dfd3b6',2);
      }
      pix(c,-17,-31,34,3,p.topShade);pix(c,-17,-32,34,1,'#c5baa0');
      if(action!=='idle-b'&&!o.headphones){pix(c,-11,torsoY+3,5,10,p.accent);pix(c,6,torsoY+3,5,10,p.accent);pixelLine(c,-7,torsoY+9,6,torsoY+11,p.accent,3);}
    }
    // Neck and head follow the shoulder, with only sub-pixel breathing and a slow bob.
    pix(c,torsoX-4,torsoY-9,9,12,p.shade);pix(c,torsoX-3,torsoY-9,7,11,p.skin);
    let headX=torsoX,headY=torsoY-15+bob;
    if(id==='minato'&&action==='idle-a'){headX-=4;headY-=1;}
    if(id==='jennifer'&&action==='watching'){headX+=7;headY+=4;}
    if(action==='angry'&&id==='minato')headY-=2;
    face(c,id,p,o,t,headX,headY);
    const sleeve=id==='minato'?'#ddceb5':p.top;
    const sleeveShade=id==='minato'?'#b5a68f':p.topShade;
    function arm(points,handAt,hand=true){limb(c,points,sleeveShade,sleeve,7);if(hand&&handAt){pix(c,handAt[0],handAt[1],6,5,p.shade);pix(c,handAt[0]+1,handAt[1],4,3,p.skin);}}
    const left=[-19,torsoY+6],right=[14,torsoY+6];
    if(moving) {
      arm([left,[-20-stride*5,-38],[-16-stride*8,-29]],[-16-stride*8,-29]);
      arm([right,[15+stride*5,-41],[12+stride*8,-31]],[12+stride*8,-31]);
    } else if(action==='writing') {
      const progress=(t*.28)%1,handX=18+progress*15,handY=back?-36:-25;
      arm([left,[-11,-32],[9,-29]],[9,-29]);arm([right,[24,-37],[handX,handY]],[handX,handY]);
      drawProps(c,id,p,action,t,o);pix(c,handX+4,handY-4,1,10,'#6a5141');pix(c,handX+4,handY+6,1,2,'#bf9f60');
    } else if(action==='reading') {
      arm([left,[-12,-32],[9,-24]],[9,-24]);arm([right,[24,-35],[30,-23]],[30,-23]);drawProps(c,id,p,action,t,o);
    } else if(action==='typing') {
      const a=Math.floor(t*5)%2;arm([left,[-10,-31],[12,-25-a]],[12,-25-a]);arm([right,[26,-33],[29,-25+a]],[29,-25+a]);drawProps(c,id,p,action,t,o);
    } else if(action==='idle-a'&&id==='jennifer') {
      drawProps(c,id,p,action,t,o);arm([left,[-9,-34],[11,-23+beat(t,1.7)*2]],[11,-23+beat(t,1.7)*2]);arm([right,[28,-47],[34,-62]],[34,-62]);
    } else if(action==='idle-b'&&id==='jennifer') {
      arm([left,[-14,-30],[0,-27]],[0,-27]);arm([right,[27,-39],[25,-45]],[25,-45]);
      c.save();c.translate(28,-43);c.rotate(t*1.8);pix(c,-1,-10,2,20,'#5e6666');pix(c,-1,-9,1,12,'#e0ccb3');pix(c,-1,9,2,2,'#bb945a');c.restore();pix(c,24,-43,6,4,p.skin);
    } else if(action==='idle-a'&&id==='qing') {
      const cycle=(t%9)/9,smokeHand=cycle<.23?[-9,-65]:cycle>.74?[26,-34]:[-4,-56];
      arm([left,[-23,-37],smokeHand],smokeHand);pix(c,smokeHand[0]+2,smokeHand[1]-3,12,1,'#eeeadd');pix(c,smokeHand[0]+13,smokeHand[1]-3,2,1,'#c78362');
      arm([right,[27,-34],[29,-27]],[29,-27]);drawProps(c,id,p,action,t,o);
    } else if((action==='idle-b'||action==='angry')&&id==='qing') {
      arm([left,[-25,-39],[-15,-70]],[-15,-70]);const tap=Math.max(0,beat(t,.7))*2;arm([right,[27,-37],[30,-27-tap]],[30,-27-tap]);pix(c,35,-25-tap,2,5,p.skin);
    } else if(action==='idle-a'&&id==='minato') {
      arm([left,[-30,-64],[-15,-76]],[-15,-76]);arm([right,[27,-66],[13,-77]],[13,-77]);
    } else if(action==='idle-b'&&id==='minato') {
      const tap=Math.max(0,beat(t,1))*3;arm([left,[-13,-30],[8,-26-tap]],[8,-26-tap]);arm([right,[25,-34],[28,-27+tap*.3]],[28,-27+tap*.3]);
    } else if(action==='angry'&&id==='minato') {
      arm([left,[-15,-40],[14,-39]],[14,-39]);arm([right,[16,-33],[-10,-39]],[-10,-39]);
    } else if(action==='angry') {
      arm([left,[-13,-31],[5,-26]],[5,-26]);const tap=Math.max(0,beat(t,.95))*3;arm([right,[26,-40],[26,-26-tap]],[26,-26-tap]);pix(c,31,-24-tap,2,4,p.skin);
    } else if(action==='listening') {
      if(id==='minato'){arm([left,[-31,-69],[-38,-82]],[-38,-82]);arm([right,[34,-68],[41,-82]],[41,-82]);}
      else if(id==='qing'){arm([left,[-13,-35],[6,-38]],[6,-38]);arm([right,[25,-36],[25,-40-Math.max(0,beat(t,1))*2]],[25,-40]);}
      else {arm([left,[-19,-31],[-7,-24]],[-7,-24]);arm([right,[24,-28],[16,-23]],[16,-23]);}
    } else if(action==='watching') {
      arm([left,[-12,-35],[13,-36]],[13,-36]);arm([right,[28,-35],[34,-45]],[34,-45]);
    } else if(action==='resting') {
      if(id==='minato') {
        const phase=(t%7)/7,k=phase<.25?phase/.25:phase<.55?1:phase<.8?1-(phase-.55)/.25:0;
        const bx=lerp(25,4,k),by=lerp(-25,-65,k);
        arm([right,[23,-39],[bx,by]],[bx,by]);arm([left,[-15,-29],[0,-24]],[0,-24]);
        pix(c,bx+2,by-12,7,18,'#b2d3d6');pix(c,bx+3,by-13,5,3,'#e3e7dc');pix(c,bx+3,by-10,5,6,'#d4e4e3');pix(c,bx+3,by-2,5,5,'#8fb5c0');
      } else if(id==='jennifer') {
        arm([left,[-13,-31],[-2,-26]],[-2,-26]);arm([right,[23,-34],[9,-44]],[9,-44]);
        poly(c,[[-5,-43],[16,-42],[19,-18],[-8,-18]],'#ba8c5e');pix(c,-5,-39,20,14,'#e1b982');c.fillStyle='#69513f';c.font='5px monospace';c.textAlign='center';c.fillText('chips',5,-30);
      } else {arm([left,[-14,-35],[5,-36]],[5,-36]);arm([right,[27,-37],[29,-39]],[29,-39]);pix(c,2,-67,8,3,'#e8c477');pix(c,8,-66,2,2,'#b89452');}
    } else {
      arm([left,[-20,-36],[-13,-29]],[-13,-29]);arm([right,[21,-36],[14,-28]],[14,-28]);
    }
    // A chair-back can be requested separately for a rear-facing seated sprite.
    if(seated&&back&&o.chair){poly(c,[[-19,-41],[-15,-46],[12,-46],[18,-41],[17,-20],[-17,-20]],'#554b48');pix(c,-14,-42,26,19,'#776861');pix(c,-10,-40,2,14,'#928079');}
    if(back&&id==='qing'){poly(c,[[-12,-66],[12,-67],[13+wind,-33],[8+wind,-27],[-11+wind,-29],[-13,-48]],p.hair);pixelLine(c,-8,-60,-9+wind,-32,p.hairLight,1);}
    if(o.label){c.fillStyle=o.labelColor||'#48563a';c.font='9px monospace';c.textAlign='center';c.fillText(o.label,0,14);}
    c.restore();
  }

  function drawDog(c,x,y,scale,t,running=false,facing=1,wagging=false) {
    c.save();c.translate(x,y);c.scale(scale*facing,scale);
    if(!running&&!wagging){const breath=beat(t,.25)*.3;poly(c,[[-18,-5],[-14,-13],[-3,-16],[12,-12],[16,-6],[10,-1],[-13,-1]],'#d7ae67');pix(c,-10,-12,15,8,'#e8c17d');poly(c,[[4,-8],[8,-16],[17,-16],[23,-9],[21,-3],[9,-2]],'#e6bf7c');pix(c,16,-10,5,1,'#6c573e');pix(c,21,-7,3,2,'#66513e');pix(c,7,-14,4,9,'#be904e');pixelLine(c,-14,-5,-19,-10,'#c99756',4);pix(c,-8,-3-breath,18,3,'#edcc91');c.restore();return;}
    const stride=running?beat(t,3.8):0,bounce=running?Math.abs(stride)*1.3:0;
    c.translate(0,-bounce);
    const body='#dbae62',light='#edc87f',shade='#b98b49';
    poly(c,[[-15,-18],[-9,-22],[8,-22],[15,-17],[13,-8],[-13,-8]],body);pix(c,-9,-21,15,4,light);pix(c,-13,-10,24,3,shade);
    [-10,-3,7,12].forEach((xx,i)=>{const st=running?Math.sin(t*TAU*3.8+(i%2)*Math.PI):0;pixelLine(c,xx,-10,xx+st*5,-2-Math.max(0,st)*2,shade,3);pix(c,xx+st*5-1,-2-Math.max(0,st)*2,5,2,light);});
    poly(c,[[8,-22],[13,-29],[23,-29],[28,-24],[28,-15],[23,-11],[12,-13]],light);pix(c,12,-27,5,15,shade);pix(c,23,-23,2,3,'#514738');pix(c,27,-18,4,3,'#61533d');pix(c,24,-13,3,3,'#cb8878');pix(c,23,-20,1,1,'#fff0c7');
    const wag=wagging?beat(t,4/3):beat(t,1.8)*.3;limb(c,[[-15,-17],[-22,-19+wag*4],[-25,-25+wag*5]],shade,light,3);
    c.restore();
  }

  function drawPalm(c,x,y,size,t=0) {
    c.save();c.translate(x,y);c.scale(size,size);
    poly(c,[[-2,0],[2,0],[4,-42],[8,-75],[5,-76],[0,-45]],'#8f8d71');
    for(let i=0;i<8;i++)pix(c,1+i*.5,-8-i*8,3,2,'#b7b294');
    const wind=beat(t,.4)*1.2;
    [[-40,-64],[-30,-83],[-10,-91],[17,-91],[38,-78],[45,-61]].forEach(([xx,yy],i)=>{
      const root=[6,-75],tip=[xx+wind,yy];poly(c,[root,[xx*.4,-80-Math.abs(xx)*.1],tip,[xx*.7,-71+Math.abs(xx)*.12],root],i%2?'#82936d':'#607a60');pixelLine(c,6,-75,tip[0],tip[1],'#a2ad7e');
    });c.restore();
  }

  function drawCar(c,x,y,scale,t,action='listening',companionRenderer=drawCompanion) {
    c.save();c.translate(x,y+beat(t,4)*.45);c.scale(scale,scale);
    const blue='#9bc9dc',light='#c1e0e8',mid='#7faec3',shadow='#5c899d',ink='#4d626e';
    c.save();c.globalAlpha=.16;poly(c,[[-126,27],[-84,42],[100,29],[129,7],[101,-4],[-101,8]],'#425a66');c.restore();
    // Rear seats and the far sill precede the occupants in depth order.
    poly(c,[[-77,-58],[92,-62],[116,-42],[101,-18],[-87,-22],[-109,-40]],ink);
    poly(c,[[-65,-57],[82,-60],[100,-45],[87,-30],[-74,-30],[-93,-43]],'#d7d9cf');
    pix(c,13,-60,37,20,'#c8c7b8');pix(c,53,-61,38,20,'#c8c7b8');pix(c,16,-58,31,6,'#e9e4d2');pix(c,56,-59,32,6,'#e9e4d2');
    c.save();c.beginPath();c.rect(-118,-150,250,113);c.clip();
    // Jennifer takes the sea-side rear seat (right); Minato is nearer the road.
    companionRenderer(c,'minato',29,-29,.61,{action,direction:'front',time:t,headphones:action==='listening',seated:true,shadow:false,props:false});
    companionRenderer(c,'jennifer',73,-32,.61,{action,direction:action==='watching'?'side':'front',time:t,seated:true,shadow:false,props:false});
    companionRenderer(c,'qing',-43,-4,.7,{action,direction:'side',flip:true,time:t,sunglasses:action!=='watching',seated:true,shadow:false,props:false});
    c.restore();
    // Windscreen has only a slim rim, so the driver's hands remain visible.
    poly(c,[[-100,-44],[-73,-70],[-23,-66],[-6,-35],[-13,-34],[-27,-61],[-70,-64],[-91,-42]],shadow);
    pixelLine(c,-91,-45,-70,-63,'#e0edf0',2);pixelLine(c,-70,-63,-27,-61,'#c8e2e7',2);
    // Steering wheel in front of Qing's hands.
    c.strokeStyle='#535e61';c.lineWidth=3;c.beginPath();c.ellipse(-65,-38,11,6,-.25,0,TAU);c.stroke();pixelLine(c,-65,-38,-63,-31,'#535e61',2);
    // Long convertible body, perspective highlights, and lowered sea-side window.
    poly(c,[[-116,-30],[-91,-45],[-10,-35],[105,-44],[120,-27],[110,16],[-91,28],[-120,10]],ink);
    poly(c,[[-115,-29],[-90,-42],[-11,-32],[105,-41],[116,-26],[106,13],[-90,24],[-116,8]],blue);
    poly(c,[[-112,-29],[-90,-39],[-13,-30],[-10,-15],[-101,-14]],light);
    poly(c,[[-101,-13],[-10,-15],[112,-28],[108,-17],[-9,-4],[-101,-1]],mid);
    poly(c,[[-100,1],[-9,-3],[108,-16],[106,12],[-89,23],[-114,7]],mid);
    pixelLine(c,-9,-4,-7,16,shadow);pixelLine(c,47,-10,49,11,shadow);pixelLine(c,52,-6,66,-8,'#d8e4e1',2);
    pixelLine(c,-91,-40,-13,-31,'#ecf5ee',2);pixelLine(c,-12,-31,103,-40,'#d3e8e9',2);
    // Visible wheels. Wheel spokes rotate, not the entire car.
    [[-74,18],[81,7]].forEach(([wx,wy])=>{disc(c,wx,wy,13,'#38434b');disc(c,wx,wy,8,'#8797a0');disc(c,wx,wy,5,'#d5d7ce');for(let i=0;i<4;i++){const a=t*8+i*Math.PI/2;pixelLine(c,wx,wy,wx+Math.cos(a)*6,wy+Math.sin(a)*6,'#5d6e78',1);}disc(c,wx,wy,2,'#697782');});
    // Front face, clover badge, and requested license plate.
    poly(c,[[-116,-9],[-102,-13],[-101,8],[-114,5]],'#b6d9e0');pix(c,-114,-7,9,4,'#fff1c9');pix(c,-105,2,12,3,'#587384');pix(c,-114,8,24,3,'#d2e5e5');
    clover(c,-104,-19,.4,true,'#687f65');
    poly(c,[[-108,10],[-71,15],[-71,22],[-108,17]],'#e3e5d7');c.save();c.translate(-90,16);c.rotate(.12);c.fillStyle='#50636a';c.font='5px monospace';c.textAlign='center';c.fillText('run with me',0,0);c.restore();
    pix(c,109,-17,5,6,'#cb8d81');pix(c,111,-15,2,3,'#f0b6a1');
    c.restore();
  }

  class PixelWorld {
    constructor(canvas) {
      this.canvas=canvas;this.ctx=canvas&&canvas.getContext?canvas.getContext('2d'):null;
      this.width=1672;this.height=941;this.dpr=1;
      if(this.ctx)this.ctx.imageSmoothingEnabled=false;
    }
    resize(width,height) {
      this.width=Math.max(1,Number(width)||1672);this.height=Math.max(1,Number(height)||941);
      this.dpr=Math.min(2,global.devicePixelRatio||1);
      if(this.canvas){this.canvas.width=Math.round(this.width*this.dpr);this.canvas.height=Math.round(this.height*this.dpr);this.canvas.style.width=this.width+'px';this.canvas.style.height=this.height+'px';}
      if(this.ctx)this.ctx.imageSmoothingEnabled=false;
      return this;
    }
    anchor(input,fallback) {
      const a=Object.assign({},fallback,input||{}),norm=a.normalized===true||(a.normalized!==false&&Math.abs(a.x)<=1&&Math.abs(a.y)<=1);
      return {x:norm?a.x*this.width:a.x,y:norm?a.y*this.height:a.y,scale:(a.scale||1)*this.width/1672,direction:a.direction||'back',chair:a.chair||false,props:a.props!==false,flip:a.flip===true};
    }
    render(timestamp,options={}) {
      const c=this.ctx;if(!c)return;
      const t=(Number(timestamp)||0)/1000,w=this.width,h=this.height,scene=options.scene||'qing';
      c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,w,h);c.imageSmoothingEnabled=false;
      if(options.screen==='select') {
        const list=options.selectionPositions||[{id:'jennifer',x:.27,y:.68},{id:'qing',x:.45,y:.68},{id:'minato',x:.63,y:.68}];
        list.forEach(a=>drawCompanion(c,a.id,a.x*w,a.y*h,(a.scale||2.3)*w/1672,{direction:'front',action:'standing',time:t,shadow:true}));
        clover(c,.8*w,.55*h,4.3*w/1672,false,'#84986b');return;
      }
      if(options.loading||options.screen==='loading') {
        const selected=options.selection||scene;
        if(selected==='all'||selected==='all of them!'||selected==='together') {
          const specs=[['minato',.087,'walking'],['qing',.157,'walking'],['jennifer',.227,'walking']];
          specs.forEach(([id,x,action])=>drawCompanion(c,id,x*w,.87*h,1.12*w/1672,{direction:'side',action,time:t*(id==='jennifer'?1.13:1),headphones:id==='minato',seated:false}));
        } else drawCompanion(c,selected,.12*w,.87*h,1.2*w/1672,{direction:'side',action:'running',time:t,seated:false});
        return;
      }
      c.save();c.beginPath();c.rect(0,0,w*(options.split||.425),h);c.clip();
      if(scene==='together') {
        if(options.animateTrees!==false)for(let i=0;i<5;i++){const z=((t*.12+i*.2)%1),depth=z*z;drawPalm(c,(.19-depth*.24)*w,(.38+depth*.62)*h,(.2+depth*2.1)*w/1672,t+i);}
        const a=this.anchor(options.carAnchor,{x:.221,y:.765,scale:2.07,normalized:true});drawCar(c,a.x,a.y,a.scale,t,options.action||'listening',options.companionRenderer);
      } else {
        const defaults={qing:{x:.115,y:.597,scale:1.13},jennifer:{x:.325,y:.603,scale:1.13},minato:{x:.065,y:.75,scale:1.12}};
        const outside={qing:{x:.087,y:.595,scale:.61,direction:'front'},jennifer:{x:.266,y:.342,scale:.54,direction:'front'},minato:{x:.133,y:.699,scale:.68,direction:'front'}};
        const a=this.anchor(options.anchor,Object.assign({normalized:true},options.view==='exterior'?outside[scene]:defaults[scene]));
        if(options.showCompanion!==false)drawCompanion(c,scene,a.x,a.y,a.scale,{direction:a.direction,action:options.action||'writing',mood:options.mood,time:t,chair:a.chair,props:a.props,flip:a.flip,shadow:options.view!=='exterior'});
        if(scene==='jennifer'&&options.view==='exterior'&&options.showDog!==false) {
          const d=this.anchor(options.dogAnchor,{x:.18,y:.87,scale:1.45,normalized:true});
          if(options.weather==='snowy'){
            const cycle=t%12,range=(options.dogAnchor&&options.dogAnchor.range)||.145*w;
            let u,dir,wag;
            if(cycle<4.5){u=1-cycle/4.5;dir=-1;wag=false;}
            else if(cycle<6){u=0;dir=-1;wag=true;}
            else if(cycle<10.5){u=(cycle-6)/4.5;dir=1;wag=false;}
            else{u=1;dir=1;wag=true;}
            drawDog(c,d.x+(u-.5)*range,d.y,d.scale,t,!wag,dir,wag);
          } else drawDog(c,d.x,d.y,d.scale,t,false,1,false);
        }
      }
      c.restore();
    }
    destroy(){if(this.ctx){this.ctx.setTransform(1,0,0,1,0,0);this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height);}this.ctx=null;}
  }
  global.drawCompanion=drawCompanion;
  global.drawPixelClover=clover;
  global.drawPixelDog=drawDog;
  global.drawPixelCar=drawCar;
  global.PixelWorld=PixelWorld;
})(typeof window!=='undefined'?window:globalThis);
