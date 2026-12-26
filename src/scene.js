function Scene(A,sfx=()=>{}){
 const {make,INK,ICE,gold,path,line,star,dot,box,ramp,car,ball,nut,text,prop,Y}=A;
 const {abs,sin,cos,hypot:hyp,atan2:ang,PI,min,max,floor,round}=Math,{clip,TAU}=SW;
 const R=SW.rng(642);
 let wrecks=[],particles=[],labels=[],blasts=[],tracks=[],camera=null,art=null,arenaId='',flash=0,ix=0,shake=true;
 let world=null,lag=0,depth=[],banner='',bt=0,lastProjection=null;
 function set(g,reduce=false){world=g;shake=!reduce;camera=null;lastProjection=null;particles=[];tracks=[];wrecks=[];labels=[];blasts=[];bt=0;flash=0;ix=g.wave;resetMap()}
 function zone(g){return Number.isInteger(g?.contract?.level?.world)?g.contract.level.world:[0,3,4][g.map%3]??0}
 const themeShade=['#66513e','#8c6952','#334650','#416978','#203c4a','#6e6f5c','#51434e','#34364d','#566554','#424666'];
 const dustIn=['#d6b485','#efc795','#adaba0','#dceef0','#8faaa0','#d2c9a1','#b39b95','#aea9bd','#b2b69a','#bcbad9'];
 function resetMap(){
  const z=zone(world),k=z+'-'+world.duel;if(k!==arenaId){art=contractArena(A,z,world.duel);arenaId=k}
 }
 function ring(o,color,r){blasts.push({x:o.x,y:o.y,r,age:0,color})}
 function label(o,s,col,size=20){labels.push({x:o.x,y:o.y-28,s,col,size,t:0})}
 function spark(o,k,color,r,v=90,life=.4,z=8){
   if(particles.length>=290)return;
   const a=R()*TAU,speed=v*(.25+R()*.8);
   particles.push({x:o.x,y:o.y,z,vx:speed*cos(a),vy:speed*sin(a),vz:(k==='dust'?26:88)+R()*86,life,t:0,r,k,color,spin:R()*8})
 }
 function effect(type,o){
   if(type==='trail'){
     const a=o.a,s=sin(a)*17,k=cos(a)*17,x=o.x-1.40*k,y=o.y-1.40*s;
     for(let i of [-1,1]){
      const pos={x:x+i*s,y:y-i*k};
      if(Math.abs(o.skid)>.48||o.boost>0||zone(world)===3)tracks.push({...pos,a,at:world.clock});
      spark(pos,'dust',o.boost>0?'#ffe6a3':dustIn[zone(world)]||'#d6b485',6+R()*4,45,.55,0);
     }
     if(tracks.length>280)tracks.splice(0,tracks.length-280);return
   }
   if(type==='critical'){
     ring(o,'#ffc251',72);ring(o,'#fff5c3',42);flash=.15;
     labels.push({x:o.x,y:o.y-32,s:'CRIT!',col:'#ffd56e',size:28,t:0});
     for(let q=0;q<15;q++)spark(o,q%3?'spark':'chip',q%2?'#ffe9a0':'#fa9b61',q%3?2.8:4.2,243,.34);
   }
   if(type==='snap'){ring(o,'#fff4ad',31);for(let n=0;n<6;n++)spark(o,'spark','#fff893',1.9,147,.18)}
   if(type==='boss'){bt=1.55;banner=world.map;ring(o,'#ff4536',80)}
   if(type==='boost'){ring(o,'#7cffff',76);for(let n=0;n<10;n++)spark(o,'spark','#fff7a4',3,139,.29)}
   if(type==='wreck'||type==='boom'||type==='hurt'||type==='blast'||type==='hit'||type==='box'||type==='dash'||type==='nova'){
    const big=type==='wreck'||type==='boom'||type==='blast',hurt=type==='hurt',rad=o.k===3?123:type==='blast'?o.r:type==='boom'?135:type==='nova'?o.r:big?72:31;
    if(type==='wreck'){
     wrecks.push({x:o.x,y:o.y*Y,at:world.clock,a:o.a,r:22+R()*14,dx:25+R()*17,dy:18-R()*36});
     if(wrecks.length>14)wrecks.shift();
    }
    if(type==='wreck')label(o,'+'+o.points,o.points>=300?gold:ICE,o.k===3?33:23);
    if(type==='hurt')label(o,'−1','#ff6158',29);
    if(big||hurt||type==='nova')ring(o,type==='nova'?'#96f4ea':hurt?'#ff6e4c':'#ffc657',rad);
    for(let i=0;i<(big?25:9);i++){
     const k=i%4===0?'smoke':i%3===0?'chip':'spark';
     const color=k==='smoke'?['#746351','#4d5456','#b28861'][i%3]:k==='chip'?type==='box'?'#c2915f':i%2?'#718187':'#b85045':i%2?'#fff5cd':'#edac3c';
     spark(o,k,color,k==='smoke'?12:2.8+R()*3.5,big?242:147,big?.45+R()*.43:.25+R()*.28)
    }
   }
   if(type==='shield'||type==='charge'||type==='repair')ring(o,type==='repair'?'#59ffb0':'#b8ffff',45);
   sfx(type,o)
 }
 function update(dt){
   bt-=dt;flash-=dt;
   for(const p of particles){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
    p.vx*=1-dt*1.65;p.vy*=1-dt*1.65;
    if(p.k!=='smoke'&&p.k!=='dust'){p.vz-=459*dt;if(p.z<=0&&p.vz<0){p.vz*=-.39;p.z=0}}
   }
   for(const p of labels)p.t+=dt;
   for(const p of blasts)p.age+=dt;
   particles=particles.filter(p=>p.t<p.life);blasts=blasts.filter(p=>p.age<.42);labels=labels.filter(p=>p.t<.84);
 }
 // The framing follows the player's center, the real pendulum and the nearest
 // threat. Anticipate a swing's locked aim before the ball extends; only widen
 // when actual geometry requires it, so normal driving feels close and solid.
 function cameraAt(w,h,dt=1/60,ui={}){
  const g=world,p=g.cars[0],portrait=h>w;
  let target,tx,ty,ext=null,margins=null;
  if(g.duel){
   const b=g.cars[1],items=[p,b,...p.balls,...b.balls];
   const xs=items.map(o=>o.x),ys=items.map(o=>o.y*Y);
   target=min(w/max(405,max(...xs)-min(...xs)+111),h/max(340,max(...ys)-min(...ys)+132));
   tx=(p.x+b.x)*.5;ty=(p.y+b.y)*.5*Y;
  }else{
   const base=portrait?min(w/326,h/520):min(w/555,h/354),top=ui.htmlHUD?portrait?90:80:58,bottom=portrait?74:55;
   const screenW=max(140,w-34),screenH=max(140,h-top-bottom),pad=11;
   let x0=p.x-p.r*1.48,x1=p.x+p.r*1.48,y0=p.y*Y-p.r*1.7,y1=p.y*Y+p.r*1.14;
   const add=(x,y,r)=>{x0=min(x0,x-r);x1=max(x1,x+r);y0=min(y0,y*Y-r*.94-9);y1=max(y1,y*Y+r*.76+3)};
   for(const b of p.balls)add(b.x,b.y,b.r*1.09);
   if(!Number.isFinite(p.energy)&&(p.swing||p.sight>0)){const t=p.swing?.a??p.buffer?.a??p.aim;for(let i=0;i<p.balls.length;i++){const a=t+i*PI;add(clip(p.x+p.reach*cos(a),-g.limitX+p.br,g.limitX-p.br),clip(p.y+p.reach*sin(a),-g.limitY+p.br,g.limitY-p.br),p.br)}}
   // One initial/close opponent is the visible invitation to attack. In crowded
   // late waves, cap framing cost and use edge arrows for distant cars.
   const close=g.foes.filter(o=>o.entry<.25).sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y))[0];
   if(close&&hyp(close.x-p.x,close.y-p.y)<(ui.ready?220:150)){
    const r=close.r*1.14,nx=min(x0,close.x-r),xx=max(x1,close.x+r),ny=min(y0,close.y*Y-r),yy=max(y1,close.y*Y+r);
    if(min(screenW/(xx-nx+pad*2),screenH/(yy-ny+pad*2))>base*.76){x0=nx;x1=xx;y0=ny;y1=yy}
   }
   target=min(base*(1-.075*clip((hyp(p.vx,p.vy)-180)/350,0,1)),screenW/(x1-x0+pad*2),screenH/(y1-y0+pad*2));
   const preferredX=p.x+p.vx*.085,preferredY=p.y*Y+p.vy*.064;
   const halfW=screenW/(target*2),halfH=screenH/(target*2),shift=(top-bottom)/(target*2);
   tx=clip(preferredX,x1-halfW+pad,x0+halfW-pad);ty=clip(preferredY+shift,y1-halfH+pad,y0+halfH-pad)-shift;
   // Never center a nearby vehicle underneath the upper/lower HUD.
   ext={x0,x1,y0,y1};margins={x:17,top,bottom};
  }
  target=max(w/1760,h/1390,target);
  const k=camera?camera.s+(target-camera.s)*clip(dt*(target<camera.s?13.5:3.4),0,1):target;
  function bound(t,r,d){return clip(t,-max(0,r-d/2),max(0,r-d/2))}
  const x=bound(tx,g.duel?478:759,w/k),y=bound(ty,g.duel?398:555,h/k);
  if(!camera)camera={x,y,s:k};
  camera.s=k;camera.x+=(x-camera.x)*min(1,dt*11);camera.y+=(y-camera.y)*min(1,dt*10.5);
  if(ext){const {x0,x1,y0,y1}=ext,{x:pad,top,bottom}=margins,half=w/(2*k)-pad/k;
    if(x1-half<=x0+half)camera.x=clip(camera.x,x1-half,x0+half);
    const l=y1-(h/2-bottom)/k,u=y0+(h/2-top)/k;if(l<=u)camera.y=clip(camera.y,l,u);
    camera.x=bound(camera.x,759,w/k);camera.y=bound(camera.y,555,h/k)
  }
  return camera
 }
 const layout=(w,h)=>{let r=clip(min(w,h)*.081,32,55);return {bx:w-r-max(16,r*.55),by:h-r-max(18,r*.56),r,margin:clip(min(w,h)*.029,9,23)}};
 function draw(c,w,h,lang='en',ui={},dt=1/60){
  if(!world)return;
  const g=world,p=g.cars[0],cs=lang==='cs',duel=g.duel;
  if(ix!==g.wave||arenaId!==zone(g)+'-'+g.duel){camera=null;ix=g.wave;particles=[];labels=[];tracks=[];wrecks=[];blasts=[];resetMap()}
  const cam=cameraAt(w,h,dt,ui),z=cam.s;
  // Use the identical projection for the current pixels and input's world lookup.
  const j=shake?min(7,g.shake*z):0,jx=(R()-.5)*j*1.5,jy=(R()-.5)*j*1.5;
  const bx=w/2-z*cam.x+jx,by=h/2-z*cam.y+jy;
  lastProjection={x:cam.x-jx/z,y:cam.y-jy/z,s:z};
  const left=-bx/z,right=(w-bx)/z,topY=-by/z,botY=(h-by)/z;
  const on=(x,y,pad=80)=>x>=left-pad&&x<=right+pad&&y>=topY-pad&&y<=botY+pad;
  c.save();c.lineJoin='round';
  c.fillStyle=themeShade[zone(g)]||themeShade[0];c.fillRect(0,0,w,h);
  c.translate(bx,by);c.scale(z,z);
  c.drawImage(art,-art.width/2,-art.height/2);
  if(g.contract&&typeof Campaign!=='undefined'&&typeof Campaign.draw==='function')Campaign.draw(c,g,Y,cs,z,A);
  // Cap ambient overlay cost: four low contrast dust/steam/light accents,
  // always distinguishable from damage effects and gameplay indicators.
  if(shake){const zw=zone(g),clock=g.clock;
   if([1,3,6,7,9].includes(zw))for(let j=0;j<4;j++){
    const u=((clock*(zw===3?10:17)+j*292.9)%1210)-605,v=((j*163.8+clock*3)%756)-378;
    if(zw===1){line(c,u-18,v,u+14,v-2,'#f3dbb33b',1.6);line(c,u-6,v+3,u+21,v+1,'#ead3b333',1)}
    if(zw===3)dot(c,u,v,1.8,'#fafbf8a8');
    if(zw===6){dot(c,u,v-6*sin(clock+j),2.1,'#f4af7370');line(c,u,v,u+1,v+4,'#f4af7350',1)}
    if(zw===7||zw===9){const yy=(j%2?1:-1)*g.limitY*Y*.53;line(c,u-8,yy,u+13,yy,zw===7?'#ece2f25c':'#b0e8d976',1.8)}
   }
  }
  if(duel&&g.limitX<347){
   const x=g.limitX,y=g.limitY*Y;
   box(c,-350,-210,350-x,420,'#df204a70');box(c,x,-210,350-x,420,'#df204a70');
   box(c,-x,-210,x*2,210-y,'#df204a70');box(c,-x,y,x*2,210-y,'#df204a70');
   box(c,-x,-y,x*2,y*2,null,'#ff4a42',6);
  }
  for(const o of wrecks){
   const t=g.clock-o.at;if(t>10||!on(o.x,o.y,63))continue;
   c.save();c.translate(o.x,o.y);c.rotate(o.a);c.globalAlpha=clip(1-t/10,0,1)*.86;
   dot(c,0,0,o.r*1.35,'#31202c52',null,0,o.r*.65);
   dot(c,2,1,o.r,'#2d1f2c67',null,0,o.r*.52);
   line(c,7,10,26,12,'#48263084',4);line(c,-6,-2,-31,-7,'#3e2b328a',7);
   path(c,[-25,3,-8,6,-13,15,-26,12],'#992e2c','#482638',1.4);
   dot(c,o.dx,o.dy+3,10,INK,null,0,7);dot(c,o.dx,o.dy,10,'#364159',INK,1.3,7.2);
   dot(c,o.dx,o.dy,4.4,'#151931','#797889',1.2,3.8);c.restore()
  }
  for(const t of tracks){
   if(!on(t.x,t.y*Y,26))continue;const a=clip(1-(g.clock-t.at)/3.2,0,1);if(a===0)continue;
   c.globalAlpha=a*.29;line(c,t.x,t.y*Y,t.x-14*cos(t.a),(t.y-14*sin(t.a))*Y,'#263b43',6);c.globalAlpha=a*.15;line(c,t.x,t.y*Y-2,t.x-14*cos(t.a),(t.y-14*sin(t.a))*Y-2,'#dae5c7',.85)
  }c.globalAlpha=1;
  for(const o of g.mines){
    const y=o.y*Y;
    const edge=o.zone===1?'#004ca8':o.zone===2?'#ff86db':'#fb3846';
    const flare=o.zone===1?'#2397ef':o.zone===2?'#ff29ab':'#f14434';
    dot(c,o.x,y,o.r,flare+'2f',edge,3,o.r*Y);
    dot(c,o.x,y,o.r*(1-o.t/o.max),flare+'70',null,0,o.r*(1-o.t/o.max)*Y);
    text(c,'!',o.x,y,41,'#ff6154','center',6)
  }
  for(const f of g.foes)if(f.mark>0){
    const x=f.x,y=f.y*Y,d=f.k===3?370:295;
    c.save();c.translate(x,y);c.scale(1,Y);c.rotate(f.a);
    box(c,0,-13,d,26,'#d417335e');for(let t of [1,-1])line(c,0,t*12,d,t*12,'#ff2029',2);
    for(let k=45;k<d;k+=28)path(c,[k,-10,k+12,0,k,10,k+6,10,k+18,0,k+6,-10],'#fff4cf');c.restore()
  }
  for(const f of g.drops){
    const y=f.y*Y;if(!on(f.x,y,40))continue;
    dot(c,f.x,y+3,12,'#150c2c4a',null,0,6);const t=sin(f.t*6+f.dir)*3;
    if(f.type==='nut')nut(c,f.x,y-5+t,11);
    else{
     const fill={repair:'#00c783',shield:'#32cdff',charge:'#ffb11b'}[f.type];
     dot(c,f.x,y-6+t,17,fill,ICE,2);
     if(f.type==='repair'){
      box(c,f.x-10,y-9+t,20,6,ICE);box(c,f.x-3,y-16+t,6,20,ICE)
     }else if(f.type==='shield')path(c,[f.x,y-16+t,f.x+9,y-12+t,f.x+7,y-3+t,f.x,y+4+t,f.x-7,y-3+t,f.x-9,y-12+t],ICE)
     else path(c,[f.x+5,y-19+t,f.x-8,y-5+t,f.x,y-5+t,f.x-5,y+7+t,f.x+9,y-8+t,f.x+1,y-8+t],ICE)
    }
  }
  // A rendered target suggestion at the first freeze, not a scripted hit or a
  // substituted sim input. There is always a high-contrast landing ring for aim.
  if(ui.ready&&!duel&&!g.contract&&g.foes.length){
   const nearby=g.foes.filter(f=>{let fx=f.x*z+bx,fy=f.y*Y*z+by;return fx>28&&fx<w-28&&fy>(ui.htmlHUD?100:75)&&fy<h-65});
   const foe=[...nearby].sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y))[0];
   if(foe){const xx=foe.x,yy=foe.y*Y,rad=foe.r*1.55,dx=xx-p.x,dy=yy-p.y*Y,d=hyp(dx,dy),a=ang(dy,dx);
    // The opening chevrons bend PAST the rival: the player learns to drive
    // around it, not to tap the rival from a standstill.
    for(let i=1;i<=5;i++){const t=i/6,rOff=sin(t*PI)*Math.min(49,d*.47),ux=p.x+dx*t-sin(a)*rOff,uy=p.y*Y+dy*t+cos(a)*rOff-5;
     c.save();c.translate(ux,uy);c.rotate(a+cos(t*PI)*.5);path(c,[-3,-4,4,0,-3,4,-1,0],'#ffdf89','#3a4850',1.1);c.restore()}
    c.save();c.translate(xx,yy);c.lineCap='round';for(let j=0;j<4;j++){c.rotate(PI/2);line(c,-rad*.8,-rad*.44,-rad*.8,-rad*.8,'#182c35',6);line(c,-rad*.8,-rad*.8,-rad*.44,-rad*.8,'#182c35',6);line(c,-rad*.8,-rad*.44,-rad*.8,-rad*.8,'#f9dfa1',3);line(c,-rad*.8,-rad*.8,-rad*.44,-rad*.8,'#f9dfa1',3)}c.restore();
   }
  }
  depth=[];
  for(const e of g.stuff){if(!on(e.x,e.y*Y,58))continue;dot(c,e.x+4,e.y*Y+3,e.r*1.27,'#301d334b',null,0,e.r*.76);depth.push(e)}
  for(const v of [...g.cars,...g.foes]){
    const x=v.x,y=v.y*Y;if(!v.balls&&!on(x,y,v.k===3?110:74))continue;
    c.save();c.translate(x+4,y+6);c.scale(1,Y);c.rotate(v.a);
    box(c,-v.r*1.53,-v.r*.86,v.r*3.06,v.r*1.79,'#193d3b39',null,0,v.r*.52);
    box(c,-v.r*1.38,-v.r*.79,v.r*2.76,v.r*1.58,'#122c343f',null,0,v.r*.35);c.restore();
    depth.push(v);
    if(v.balls){
     if(v.immune>.01){
      const r=53+sin(g.clock*8)*2;
      dot(c,x,y-3,r,v.immune>.65?'#42edff25':'#ffffff21',v.immune>.65?'#79f8ff':'#fffad4',2.4,r*Y)
     }
     if(!Number.isFinite(v.energy)&&v.sight>0&&!v.swing){
      const theta=v.buffer?v.buffer.a:v.aim;
      const col=v.cooldown>.01?'#f5f2d5':v.id?'#99f7eb':'#ffe6a0';
      for(let j=0;j<v.balls.length;j++){
       const a=theta+j*PI,ex=clip(v.x+v.reach*cos(a),-g.limitX+v.br,g.limitX-v.br);
       const ey=clip(v.y+v.reach*sin(a),-g.limitY+v.br,g.limitY-v.br);
       const endX=ex-x,endY=ey*Y-y,d=hyp(endX,endY);
       if(d<48)continue;
       c.save();c.translate(x,y-6);c.rotate(ang(endY,endX));c.globalAlpha=v.cooldown>.01?.65:.94;
       for(let at=48;at<d-12;at+=17){line(c,at-4,0,at+4,0,'#1a3945',5);line(c,at-4,0,at+4,0,col,2.3)}
       path(c,[d+8,0,d-10,9,d-5,0,d-10,-9],col,INK,2.2);
       c.restore();
       dot(c,ex,ey*Y-6,v.br*.94,null,'#152c36e0',4.5,v.br*.94*Y);
       dot(c,ex,ey*Y-6,v.br*.94,'#e1dd9f17',col,2.4,v.br*.94*Y);dot(c,ex,ey*Y-6,3.4,col,'#2d4346',1.2)
      }
     }
     for(const b of v.balls){
      const en=clip(b.energy??(v.power?.9:0),0,1.6),tight=clip(b.tension??.8,0,1),hot=en>.84;
      const color=v.id===1?'#9cf8f5':en>.75?'#ffae53':en>.30?'#fae28e':'#c4c6b0',trail=b.trail||[];
      for(let j=1;j<trail.length;j++){
       const strength=(j/trail.length)*(.06+.36*Math.min(en,1.5)),a=trail[j-1],bb=trail[j];
       c.globalAlpha=strength;line(c,a[0],a[1]*Y-7,bb[0],bb[1]*Y-7,color,b.r*(.66+.23*en)*j/trail.length);
       if(hot){c.globalAlpha=strength*.82;line(c,a[0],a[1]*Y-9,bb[0],bb[1]*Y-9,'#fff5c8',max(1.7,b.r*.23*j/trail.length))}
      }
      // Short tangent tick, not an imaginary projectile endpoint. Legend
      // escalates from one to three dashes with energy, readable without hue.
      if(en>.28&&Number.isFinite(b.vx)&&Number.isFinite(b.vy)){
       c.globalAlpha=.6;const a=ang(b.vy*Y,b.vx),n=en>.94?3:en>.58?2:1;
       for(let j=0;j<n;j++){const d=b.r+5+j*8,ex=b.x+cos(a)*d,ey=b.y*Y-6+sin(a)*d;line(c,ex,ey,ex+cos(a)*4.5,ey+sin(a)*4.5,'#182e3b',3.3);line(c,ex,ey,ex+cos(a)*4.5,ey+sin(a)*4.5,color,1.6)}
      }
      c.globalAlpha=1;
      // Real cast-chain shadows and bright alternating oval steel links. Hollow
      // openings, beveled edges and a taut line of light make the mass legible.
      dot(c,b.x+4,b.y*Y+5,b.r*.99,'#17313a81',null,0,b.r*.64);
      dot(c,b.x,b.y*Y+3,b.r*.74,'#14293336',null,0,b.r*.47);
      const dx=b.x-v.ax,dy=(b.y-v.ay)*Y,length=hyp(dx,dy),link=Math.max(2,round(length/12.3)),a=ang(dy,dx);
      line(c,v.ax+3,v.ay*Y+3,b.x+3,b.y*Y+3,'#213d415e',7.0);
      const droop=(1-tight)*Math.min(12,length*.14);
      if(droop<1.6){A.chainSpan(c,v.ax,v.ay*Y-6,b.x,b.y*Y-6,hot)}
      else{let xx=v.ax,yy=v.ay*Y-6;for(let j=1;j<=3;j++){const f=j/3,nx=v.ax+dx*f,ny=v.ay*Y-6+dy*f+4*droop*f*(1-f);A.chainSpan(c,xx,yy,nx,ny,hot);xx=nx;yy=ny}}


     }
    }
  }
  depth.sort((a,b)=>a.y-b.y);
  for(const e of depth){
    const x=e.x,y=e.y*Y;
    if(e.type){prop(c,x,y,e.type);continue}
    const own=!!e.balls;
    if(own&&e.boost>0||!own&&e.ram>0){
     c.save();c.translate(x,y-4);c.scale(1,Y);c.rotate(e.a);
     for(const t of [-1,1]){
       const q=t*11;
       path(c,[-24,q-7,-50,q-7,-75-21*R(),q,-53,q+6,-25,q+6],own?'#03cefe':'#fb3616');
       path(c,[-23,q-5,-67-13*R(),q,-25,q+5],own?'#eaffff':'#ffdf23')
     }c.restore()
    }
    const size=own?1.30:[1.03,.96,1.26,1.72][e.k];
    if(!own&&e.entry>0&&!ui.ready)c.globalAlpha=1-e.entry*1.72;
    if(!own&&e.blink>.065)c.globalAlpha=.52;
    if(e.k===3||e.boost>0){
     c.save();c.translate(x,y-2);c.scale(1,Y);c.rotate(e.a);c.scale(size,size);
     for(const q of [-1,1])path(c,[31,q*9-3,75,q*10-10,81,q*11+9,31,q*9+3],e.k===3?'#ffc51078':'#fffdd68a');c.restore()
    }
    car(c,!own&&g.contract&&e.k===3?100+zone(g):e.skin,x,y,e.a,size,false,own?e.spec?.visualGrade||0:0);c.globalAlpha=1;
    if(!own&&e.max>1){
     const u=e.k===3?93:42,fy=y-32*size;
     box(c,x-u/2,fy,u,7,INK,INK,2,2);
     box(c,x-u/2+1,fy+1,(u-2)*max(0,e.hp/e.max),5,e.k===3?'#ffc735':'#fb5147');
     if(e.k===3)text(c,'BOSS',x,fy-13,19,'#ffdb3a','center',4)
    }
    if(own){
      let tint=e.id===1?'#58faff':gold;
      const yy=y-49+(shake?sin(g.clock*5)*1.4:0);
      path(c,[x-9,yy-7,x+9,yy-7,x,yy+1],tint,INK,2.5);
      if(duel||g.clock<1.6)text(c,duel?'P'+(e.id+1):cs?'TY':'YOU',x,yy-15,max(17,15/z),tint,'center',3.3)
    }
  }
  for(const v of g.cars)for(const b of v.balls){
    if(v.boost>0||v.power){dot(c,b.x,b.y*Y-7,b.r+3,'#ffe7a43c',v.id===1?'#9ffbf3':'#ffda78',2.4);dot(c,b.x,b.y*Y-7,b.r+6,null,v.id===1?'#99f7ec54':'#f1bc665e',1.2)}
    ball(c,b.x,b.y*Y-7,b.r,-(b.a||0)*1.08,b.kind||v.ballType||'iron',b.energy||0)
  }
  // A pair of sweep marks close around the sphere on a critical impact.
  if(shake&&flash>0){for(const v of g.cars)if(v.crit>0)for(const b of v.balls){const r=b.r+8+(1-flash/.15)*11;
    c.lineWidth=2.2;c.strokeStyle='#fff0c4';for(let j=0;j<3;j++){c.beginPath();c.ellipse(b.x,b.y*Y-7,r,r*.85,0,j*TAU/3+.15,j*TAU/3+1.1);c.stroke()}}}
  for(const o of blasts){
    const t=o.age/.42,r=(1-(1-t)**3)*o.r;
    c.globalAlpha=(1-t)*.92;
    if(t<.37){c.globalAlpha=(1-t/.37)*.75;dot(c,o.x,o.y*Y-6,r*.58,'#fff1c7',null,0,r*.48);for(let n=0;n<8;n++){const q=n*TAU/8+.17;line(c,o.x+cos(q)*r*.35,o.y*Y+sin(q)*r*.30,o.x+cos(q)*r,o.y*Y+sin(q)*r*.76,o.color,3.5*(1-t))}}
    c.globalAlpha=(1-t)*.83;dot(c,o.x,o.y*Y,r,null,o.color,4.2*(1-t),r*Y);dot(c,o.x,o.y*Y,r*.82,null,'#fff1c2',1.6*(1-t),r*.82*Y)
  }
  for(const a of particles){
    const t=a.t/a.life,x=a.x,y=a.y*Y-a.z;if(!on(x,y,40))continue;
    c.globalAlpha=min(1,(1-t)*1.5)*(a.k==='dust'?.42:a.k==='smoke'?.57:1);
    if(a.k==='dust'||a.k==='smoke'){
      dot(c,x,y,a.r*(.5+t*1.03),a.color,null,0,a.r*(t+.4));c.globalAlpha*=.42;dot(c,x-1.5,y-2,a.r*(.35+t*.74),'#eadabe',null,0,a.r*(t*.66+.29))
    }else if(a.k==='spark'){
      line(c,x,y,x-a.vx*.052,y-(a.vy*Y-a.vz)*.052,a.color,2.5);line(c,x,y,x-a.vx*.023,y-(a.vy*Y-a.vz)*.023,'#fff3d4',1.25)
    }else{c.save();c.translate(x,y);c.rotate(a.spin+a.t*12);box(c,-a.r,-a.r*.7,a.r*1.9,a.r*1.2,a.color,INK,1);c.restore()}
  }
  c.globalAlpha=1;
  for(const l of labels){
   c.globalAlpha=min(1,(.85-l.t)*3.8);text(c,l.s,l.x,l.y*Y-16-53*l.t,l.size*(1+max(.2-l.t,0)*2.1),l.col,'center',4)
  }
  c.restore();c.save();
  if(g.flash>.001&&shake){
    const grad=c.createRadialGradient(w/2,h/2,min(w,h)*.33,w/2,h/2,hyp(w,h)*.5);
    grad.addColorStop(0,'#ff353000');grad.addColorStop(1,'#ef1735');c.globalAlpha=min(.7,g.flash*3);box(c,0,0,w,h,grad);c.globalAlpha=1
  }
  if(!duel){
   // Cluster distant opponents by heading; stable dark-backed chevrons above
   // the phone's control strip show real threat direction, never fake enemies.
   const margin=w<550?17:24,top=ui.htmlHUD?94:60,bottom=ui.htmlHUD?83:65,bins=new Map();
   for(const f of g.foes){const fx=f.x*z+bx,fy=f.y*Y*z+by;if(fx>8&&fx<w-8&&fy>top&&fy<h-bottom)continue;
    const cx=w*.5,cy=(top+h-bottom)/2,a=ang(fy-cy,fx-cx),idx=round((a+PI)*12/TAU)%12,d=hyp(fx-cx,fy-cy),old=bins.get(idx);if(!old||d<old.d)bins.set(idx,{a,d,k:f.k,n:(old?.n||0)+1});else old.n++;
   }
   for(const o of bins.values()){
    const a=o.a,cx=w/2,cy=(top+h-bottom)/2,q=min((w/2-margin)/max(.001,abs(cos(a))),((h-top-bottom)/2-12)/max(.001,abs(sin(a))));if(q<=5)continue;
    c.save();c.translate(cx+q*cos(a),cy+q*sin(a));c.rotate(a);path(c,[11,0,-8,-10,-4,0,-8,10],o.k===3?'#ffc654':'#ed8263','#20323d',3);line(c,-2,-5,6,0,'#fff0c4',1.55);line(c,6,0,-2,5,'#fff0c4',1.3);c.restore();
   }
  }
  if(g.contract&&typeof Campaign!=='undefined'&&typeof Campaign.targets==='function'){
   const active=(Campaign.targets(g)||[]).filter(o=>Number.isFinite(o.x)&&Number.isFinite(o.y));
   let nearest=null,d=Infinity;for(const o of active){const dd=hyp(o.x-p.x,o.y-p.y);if(dd<d){nearest=o;d=dd}}
   if(nearest){const ex=nearest.x*z+bx,ey=nearest.y*Y*z+by,top=ui.htmlHUD?97:53,bot=ui.htmlHUD?81:53;
    if(ex<18||ex>w-18||ey<top||ey>h-bot){const cx=w*.5,cy=(top+h-bot)/2,theta=ang(ey-cy,ex-cx);const step=min((w*.5-24)/max(.001,abs(cos(theta))),max(18,(h-top-bot)*.5-16)/max(.001,abs(sin(theta))));
      c.save();c.translate(cx+step*cos(theta),cy+step*sin(theta));c.rotate(theta);path(c,[15,0,-2,-10,-9,0,-2,10],'#8ce8d9','#20323d',2.6);dot(c,-1,0,2.4,'#193d45');c.restore()}
   }
  }
  if(ui.hideHUD||ui.htmlHUD){
   if(ui.sticks)for(const stick of ui.sticks){dot(c,stick.x,stick.y,42,'#12234455','#ffffffaa',2);dot(c,stick.x+stick.dx*34,stick.y+stick.dy*34,19,'#fffbeee5',INK,1.7)}
   if(ui.touchPoint&&!duel){const q={x:ui.touchPoint.tx??ui.touchPoint.x,y:ui.touchPoint.ty??ui.touchPoint.y};dot(c,q.x,q.y,15,null,'#182f3a90',3);dot(c,q.x,q.y,15,null,'#f7dea4ca',1.6);dot(c,q.x,q.y,2.6,'#fff0b2')}
  }
  if(!ui.hideHUD&&!ui.htmlHUD)hud(c,w,h,cs,ui);c.restore()
 }
 function hud(c,w,h,cs,ui){
   const g=world,p=g.cars[0],s=min(w,h),t=clip(s/605,.72,1.26),{bx,by,r,margin:m}=layout(w,h);
   const compact=w<610,sz=44*t,y=m;
   function plate(x,y,w,h,fill='#10182aef'){
    path(c,[x+5,y,x+w,y,x+w-5,y+h,x,y+h],fill,INK,1.8)
   }
   function health(p,x,y,width,tint){
    for(let i=0;i<p.max;i++){
     const wi=width/p.max;
     path(c,[x+i*wi+3,y,x+(i+1)*wi-1,y,x+(i+1)*wi-4,y+11*t,x+i*wi,y+11*t],i<p.hp?tint:'#45445a')
    }
   }
   if(!g.duel){
    const width=min(166*t,w*.326),barw=min(201*t,w*.344),y2=y+sz+6;
    plate(m,y,width,sz);
    text(c,round(g.score).toLocaleString('en-US'),m+width*.5,y+sz*.45,34*t,ICE,'center',0,width-10);
    plate(m,y2,width-5,20*t);health(p,m+4,y2+4*t,width-14,p.hp<=2?'#ff4b45':'#79e96e');
    plate(m,y2+24*t,min(90*t,width),27*t);nut(c,m+15*t,y2+37*t,9*t);
    text(c,g.loot,m+29*t,y2+36*t,20*t,gold,'left');
    const cx=w*(compact?.569:.54),cy=y+sz*.46;
    plate(cx-barw/2,y,barw,sz);
    const st=g.daily?Math.max(0,Math.ceil(g.rem))+' s':(cs?'VLNA ':'WAVE ')+g.wave;
    text(c,st,cx-barw*.21,cy,compact?21*t:24*t,gold,'center',0,barw*.49);
    text(c,g.kills+' / '+g.total,cx+barw*.23,cy,20*t,ICE,'center',0,barw*.43);
    box(c,cx-barw/2+4,y+sz-5,barw-9,4,'#545366');
    box(c,cx-barw/2+4,y+sz-5,(barw-9)*g.kills/g.total,4,'#ff7629');
    if(g.chain>=2&&g.comboTime>0){
     c.save();c.translate(m+7,y+124*t);c.rotate(-.08);text(c,'×'+g.multi,0,0,42*t,gold,'left',6);
     text(c,'COMBO',52*t,4*t,23*t,ICE,'left',5);box(c,0,25*t,110*t,4,INK);box(c,0,25*t,110*t*g.comboTime/3.25,4,gold);c.restore()
    }
    if(!ui.clean){
     const on=p.charge>=1,col=on?gold:'#e8fbfe';
     dot(c,bx,by+3,r+4,'#060d1ccc');dot(c,bx,by,r,'#151c31e8',INK,2);
     c.beginPath();c.arc(bx,by,r-3,-PI/2,-PI/2+TAU*p.charge);c.lineWidth=5;c.strokeStyle=on?gold:'#30dcff';c.stroke();
     c.save();c.translate(bx,by);c.scale(r/46,r/46);
     for(let i of [-1,1])path(c,[i*9-9,-22,i*9+1,-22,i*9+12,-9,i*9+1,4,i*9-9,4,i*9+1,-9],col);
     text(c,on?'NITRO':Math.ceil(100*p.charge)+'%',0,17,17,col);
     c.restore()
    }
   }else{
    const bw=min(196*t,w*.31);
    for(const v of g.cars){
     const x=v.id?w-bw-m:m,clr=v.id?'#71f6ff':gold;
     plate(x,y,bw,sz);text(c,'P'+(1+v.id)+'   '+g.win[v.id],x+bw/2,y+sz*.33,sz*.55,clr);
     health(v,x+5,y+sz*.62,bw-14,clr);
     box(c,x+3,y+sz+3,(bw-6)*v.charge,4,clr,INK,1);
    }
    text(c,Math.max(0,Math.ceil(55-g.age)),w*.5,y+sz*.5,32*t,ICE,'center',5);
   }
   if(ui.clean)return;
   const szP=clip(t*43,39,55),px=g.duel?w*.5:w-m-szP*.5,py=g.duel?h-m-szP*.5:y+szP*.5;
   dot(c,px,py,szP*.5,'#10182aed',INK,1);
   for(let i of [-1,1])box(c,px-2.7*t+i*5.2*t,py-9*t,5.4*t,18*t,ICE);
   if(ui.sticks)for(const stick of ui.sticks){
    dot(c,stick.x,stick.y,42,'#12234455','#ffffffaa',2);dot(c,stick.x+stick.dx*34,stick.y+stick.dy*34,19,'#fffbeee5',INK,1.7)
   }
   if(ui.ready&&(g.wave===1&&g.bout===1)){
    const big=g.duel?(cs?'DUEL • NA DVĚ VÝHRY':'DUEL • BEST OF THREE'):g.daily?(cs?'DENNÍ VÝZVA • 90 S':'DAILY RUN • 90 S'):(ui.touch?(cs?'ZATOČ A NAPNI ŘETĚZ':'DRIVE IN A CURVE • LOAD THE CHAIN'):(cs?'ROZJEĎ SE A PRUDCE ZATOČ':'BUILD SPEED • TURN PAST YOUR RIVAL'));
    const tiny=ui.touch?(g.duel?(cs?'Táhni na své půlce. Pusť pro švih':'Drag on your half. Lift to strike'):(cs?'Objeď soupeře obloukem. Koule ho dostihne.':'Arc past a rival and let the ball catch up.')):g.duel?'P1  WASD + SHIFT     /     P2  '+(cs?'ŠIPKY':'ARROWS')+' + ENTER':(cs?'Řiď myší nebo šipkami. Klepnutí usměrní roztočenou kouli.':'Steer with mouse or arrows. A tap guides existing momentum.');
    const bh=70*t,ww=min(w-24,468*t),y0=g.duel?h-bh-76:h-bh-(compact&&h>w?r*2+45:16);
    plate((w-ww)*.5,y0,ww,bh);text(c,big,w/2,y0+bh*.328,27*t,gold,'center',0,ww-15);
    text(c,tiny,w/2,y0+bh*.708,Math.max(14,19*t),ICE,'center',0,ww-15,false)
   }else if(ui.ready){
    const l=g.duel?(cs?'KOLO ':'ROUND ')+g.bout:SW.weather[g.map][cs?1:0]+'   /   '+(cs?'VLNA ':'WAVE ')+g.wave;
    const y=g.duel?h-86:h*.78;
    text(c,l,w/2,y,30*t,gold,'center',5,w*.81);
    text(c,ui.touch?(cs?'Táhni pro start':'Drag to start'):(cs?'Klikni nebo stiskni šipku':'Click or tap an arrow'),w/2,y+26*t,21*t,ICE,'center',4,w*.81)
   }else if(bt>0||g.age<1.2&&g.wave>1&&!g.duel){
    const s=bt>0?['MAD AXLE','ICEBREAKER','NIGHTFALL'][banner]+' !':SW.weather[g.map][cs?1:0]+'   /   '+(cs?'VLNA ':'WAVE ')+g.wave;
    text(c,s,w/2,m+sz+23*t,28*t,bt>0?'#ff7450':ICE,'center',6,w*.55)
   }
 }
 return {draw,update,set,effect,layout,pose:()=>lastProjection||camera,reduce:v=>shake=!v};
}
