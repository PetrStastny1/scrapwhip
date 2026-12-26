/* Scrapwhip | deterministic 120 Hz arena simulation. World coordinates are ground-plane pixels. */
const SW = (() => {
'use strict';
const TAU=Math.PI*2,cos=Math.cos,sin=Math.sin,hyp=Math.hypot,ang=Math.atan2;
const clip=(v,l,h)=>Math.max(l,Math.min(h,v)),turn=(a,b)=>ang(sin(b-a),cos(b-a)),sq=x=>x*x;
function rng(seed){let i=seed>>>0;return ()=>{i=(Math.imul(i,1664525)+1013904223)>>>0;return i/4294967296}}
const cars=[
 ['Yellowjacket','#ffcb18','#ff8209','#172038',0],
 ['Icebreaker','#28e3fa','#087cca','#e6fbff',110],
 ['Firecracker','#ff4537','#bc162f','#ffe99a',270],
 ['Acid Rush','#b9f82b','#54a321','#17243a',450],
 ['Afterglow','#fa6dcd','#8425b9','#fff1ec',750],
 ['Midnight','#404672','#1e213d','#ffcc1a',1100],
 ['Ghost','#f8f6df','#77a5bf','#f35325',1600],
 ['Sunstrike','#ff7722','#ce2c15','#3d1839',2200],
 ['Raider','#e93940','#ac1634','#39273a'],
 ['Lancer','#a465fa','#7028ad','#34ffff'],
 ['Hauler','#558395','#304562','#ff7149'],
 ['Mad Axle','#ff422f','#a51034','#151933'],
 ['Icebreaker','#087adf','#163fa1','#adffff'],
 ['Nightfall','#2d254d','#09112b','#ff339f']
];
const perks=[
 ['mass',3,'HEAVY METAL','HEAVY METAL','Ball size +25%; active strikes +1 damage','Koule o 25 % větší; aktivní švihy +1 k zásahu','ball'],
 ['cable',3,'LONG REACH','DELŠÍ DOSAH','Chain reach +20%','Dosah řetězu +20 %','chain'],
 ['motor',3,'OVERDRIVE','VYŠŠÍ OTÁČKY','Throw rate +24%','Frekvence švihů +24 %','bolt'],
 ['armor',3,'ROLL CAGE','PANCÍŘ','Max health +2 and repair 2','Max. zdraví +2 a oprava 2','shield'],
 ['turbo',3,'FAST REFILL','TURBO','Boost recharges 22% faster','Nitro se dobíjí o 22 % rychleji','boost'],
 ['twin',1,'DOUBLE TROUBLE','DVOJITÁ RÁNA','Add a second wrecking ball','Přidá druhou demoliční kouli','twin'],
 ['repair',9,'PIT STOP','OPRAVA','Repair all damage now','Okamžitě obnoví celé zdraví','heart'],
 ['storm',2,'SHOCKWAVE','RÁZOVÁ VLNA','Wrecks damage nearby cars','Vraky poškodí okolní auta','burst'],
 ['ram',2,'BULL BAR','BERANIDLO','Nitro ram deals +3 damage','Náraz s nitrem má sílu +3','car'],
 ['loot',2,'SALVAGE','MAGNET','Bigger magnet and 50% more nuts','Větší magnet a o 50 % víc matic','nut']
];
const weather=[['DUST PIT','PÍSEČNÁ JÁMA'],['ICE QUARRY','LEDOVÝ LOM'],['NIGHT DOCKS','NOČNÍ DOKY']];
const maps=[
 [[-385,-238],[385,238],[285,-282],[-285,282],[0,338],[0,-338],[-510,0],[510,0]],
 [[-300,-280],[300,280],[300,-280],[-300,280],[-490,-90],[490,90],[-110,-305],[110,305]],
 [[-445,-205],[445,205],[-445,205],[445,-205],[0,270],[0,-270],[-275,0],[275,0]]
];
function pilot(x,y,dir,skin,id){
 return {x,y,id,a:dir,skin,r:29,vx:0,vy:0,dx:0,dy:0,hp:7,max:7,immune:0,boost:0,charge:1,skid:0,
 perks:Object.fromEntries(perks.map(e=>[e[0],0])),orbit:dir+Math.PI,speed:3.85,reach:112,br:22,balls:[],spin:0,spike:0};
}
function create(mode='solo',seed=234,skin=0,emit=()=>{}){
 let g={mode,seed,random:rng(seed),emit,clock:0,age:0,wave:1,map:0,score:0,loot:0,hits:0,chain:0,peak:0,multi:1,streak:0,
 state:'run',cars:[pilot(0,0,-.36,skin,0)],shots:[],foes:[],stuff:[],debris:[],drops:[],mines:[],flash:0,pace:1,rem:90,
 offers:[],kills:0,shake:0,freeze:0,rings:[],serial:1,duel:mode==='duel',daily:mode==='daily',win:[0,0],bout:1,winner:-1};
 if(g.daily){g.map=(seed>>>5)%3;g.cars[0].perks[['motor','twin','mass','storm','cable'][seed%5]]=1;g.cars[0].hp=g.cars[0].max=9}
 if(g.duel)g.cars.push(pilot(0,0,Math.PI,skin===1?2:1,1));
 arena(g);return g;
}
function arena(g){
 const d=g.duel,p=g.cars[0];g.age=0;g.foes=[];g.stuff=[];g.mines=[];g.drops=[];g.shots=[];g.rings=[];g.shake=0;g.flash=0;g.freeze=0;
 g.limitX=d?347:627;g.limitY=d?250:485;g.total=6+g.wave*2+Math.min(6,g.wave-1);g.spawned=0;g.beat=0;g.boss=g.wave%3===0;
 g.bossArrived=false;g.kills=0;g.state='run';g.comboTime=0;g.chain=0;g.multi=1;g.wait=0;g.quiet=0;g.nextMine=4;
 if(!g.daily)g.map=d?(g.bout-1)%3:Math.floor((g.wave-1)/3)%3;
 for(let k of g.cars){
   k.x=d?(k.id?173:-173):0;k.y=0;k.px=k.x;k.py=k.y;k.a=d?k.id*Math.PI:-.36;k.orbit=k.a+Math.PI;k.vx=k.vy=k.dx=k.dy=k.boost=k.skid=0;
   if(d){k.hp=k.max=4}k.immune=d?.75:1.55;k.charge=1;k.speed=3.85;k.spin=0;k.balls=[];chain(g,k,0);
 }
 function item(x,y,type){g.stuff.push({x,y,type,r:type==='barrel'?16:20})}
 if(d){for(let i of [-1,1]){item(i*241,i*149,'box');item(-i*81,i*158,'box')}return}
 const R=g.random;
 let h=0;
 for(const [x,y] of maps[g.map]){
    item(x,y,h%3===1?'barrel':'box');item(x+42,y,'box');if(h%2===0)item(x,y-42,h===2?'barrel':'box');h++;
 }
 const clusters=[
  [-101,-95,0],[103,91,1],[-244,10,1],[224,-148,0],
  [-74,188,0],[175,234,1],[12,-251,1],[-188,-223,0],
  [376,-32,1],[-398,114,0],[420,-210,0],[-477,-278,0],[495,333,1],[-192,-392,1],[219,-400,0],[-130,392,1]
 ];
 for(const [x,y,t] of clusters){
  if(g.stuff.some(o=>hyp(o.x-x,o.y-y)<48))continue;
  item(x,y,t?'barrel':'box');
  const q=x+(x<0?-42:42);
  if(!g.stuff.some(o=>hyp(o.x-q,o.y-y)<39))item(q,y,'box');
  if(!t&&Math.abs(x)>115&&!g.stuff.some(o=>hyp(o.x-x,o.y-(y-40))<38))item(x,y-40,'box')
 }
 if(g.wave===1){
  for(const [x,y,delay] of [[155,-46,0],[-208,89,.75]]){
   spawn(g,0,x,y);const e=g.foes[g.foes.length-1];e.speed*=.85;e.stun=delay;e.entry=0
  }
 }else for(let j=0;j<Math.min(8,4+g.wave);j++){
   const a=j*2.39+R()*.66,d=213+R()*92;spawn(g,kind(g),cos(a)*d,sin(a)*d);
   g.foes[j].stun=j*.17;g.foes[j].entry=0
 }
 g.stuff=g.stuff.filter(o=>!g.foes.some(e=>hyp(e.x-o.x,e.y-o.y)<e.r+29));
 g.beat=g.wave===1?2.9:1.55;g.mineDelay=3.8;
}
function kind(g){const r=g.random();return g.wave>=3&&r<.2?2:g.wave>=2&&r<.43?1:0}
function spawn(g,k,x,y){
 const R=g.random,b=k===3,scale=1+Math.min(1.85,(g.wave-1)*.082);
 const hp=[1+Math.floor((g.wave-1)/4),2+Math.floor(g.wave/6),4+Math.floor(g.wave/4),11+Math.ceil(g.wave*1.35)][k];
 g.foes.push({x,y,r:[25,23,31,47][k],id:g.serial++,skin:8+k+(b?g.map:0),k,hp,max:hp,a:ang(-y,-x),vx:0,vy:0,dx:0,dy:0,
  speed:[81+R()*28,113,77,82][k]*scale,mark:0,ram:0,blink:0,stun:0,target:0,wait:.75+R()*1.5,ring:b?1.15:0,cool:0,entry:.35,side:R()>.5?1:-1});
 if(!b)g.spawned++;else{g.bossArrived=true;g.emit('boss',{x,y})}
}
function edge(g,k){
 const p=g.cars[0],R=g.random;let x,y;
 for(let i=0;i<16;i++){
   const lead=(g.wave>=2&&hyp(p.vx,p.vy)>100&&R()<.68),a=lead?ang(p.vy,p.vx)+(R()>.5?1:-1)*(.46+R()*.95):R()*TAU,d=282+118*R();
   x=clip(p.x+d*cos(a),-g.limitX+55,g.limitX-55);
   y=clip(p.y+d*sin(a),-g.limitY+55,g.limitY-55);
   if(hyp(x-p.x,y-p.y)>260&&!g.foes.some(z=>hyp(z.x-x,z.y-y)<60))break;
 }
 if(hyp(x-p.x,y-p.y)<210){x=p.x>=0?-405:405;y=p.y>=0?-243:243}
 spawn(g,k,x,y)
}
function reachFor(g,p){
 return (g.duel?151:187)*(1+.20*p.perks.cable)*(p.boost>0?1.12:1)
}
const ease=t=>t*t*(3-2*t);
function chain(g,p,dt){
 // Steering drags a weighted cable, while a deliberate attack draws the mass
 // into a short wind-up and takes it through a visible, curved strike arc.
 // Only the outward portion is armed. The endpoint remains the selected ray
 // even if the body turns or reverses while the mass follows through.
 const q=p.perks;
 p.ax=p.x;p.ay=p.y;
 p.reach=reachFor(g,p);p.br=(g.duel?23:28)*(1+.25*q.mass);
 if(!dt){
  p.power=false;p.swing=null;p.cooldown=0;p.buffer=null;p.held=0;
  p.orbit=p.a+Math.PI;p.omega=0;p.length=p.reach*.68;p.sweep=1;p.aim=p.a;p.sight=0;p.lastInput=null;p.hitDuringSwing=new Set();p.passiveHits=new Set();
 }
 const s=p.swing;
 let u=cos(p.orbit)*p.length,v=sin(p.orbit)*p.length;
 p.power=false;p.strikeForce=0;
 if(s){
   if(s.target&&!s.impact){const dx=s.target.x-p.x,dy=s.target.y-p.y;if(hyp(dx,dy)>34){const a=ang(dy,dx);if(Math.abs(turn(s.a,a))<.8)s.a=a;p.aim=s.a;}}
   s.t+=dt*(1+.13*q.motor);
   const t=s.t,pull=.050,snap=.111;
   if(t<pull){
    const f=ease(clip(t/pull,0,1));
    p.orbit=s.from+turn(s.from,s.a+s.side*.72)*f;
    p.length=s.length+(Math.min(32,p.reach*.27)-s.length)*f;
   }else{
    const f=clip((t-pull)/snap,0,1),e=1-(1-f)**1.55;
    p.orbit=s.a+s.side*.72*(1-ease(f));
    p.length=Math.min(32,p.reach*.27)+(p.reach-Math.min(32,p.reach*.27))*e;
    p.power=true;p.strikeForce=1;
    if(f>=1&&!s.impact){s.impact=true;g.emit('snap',{x:clip(p.x+cos(p.orbit)*p.length,-g.limitX+p.br,g.limitX-p.br),y:clip(p.y+sin(p.orbit)*p.length,-g.limitY+p.br,g.limitY-p.br),a:s.a})}
    if(t>=.234){p.swing=null;p.omega=-s.side*3.35;p.sweep=-s.side}
   }
   u=cos(p.orbit)*p.length;v=sin(p.orbit)*p.length;
 }else if(dt){
   const speed=hyp(p.vx,p.vy),ahead=speed>10?ang(p.vy,p.vx):p.a;
   let da=turn(p.orbit,ahead+Math.PI);
   if(Math.abs(da)>2.94&&Math.abs(p.omega)>1)da=Math.sign(p.omega)*Math.abs(da);
   p.omega+=dt*(da*29-p.omega*7.7);
   p.orbit+=p.omega*dt;
   const rest=p.reach*(.70+.08*Math.min(1,speed/240)+.12*Math.min(1,Math.abs(p.omega)*.14));
   p.length+=(rest-p.length)*clip(dt*6.8,0,1);
   u=cos(p.orbit)*p.length;v=sin(p.orbit)*p.length;
   // A passive cable is neither a static weapon nor an automatic damage aura.
   // Only forceful drift arcs contact enemies; tow-speed alone doesn't arm it.
   if(speed>150&&Math.abs(p.omega)>3.65)p.strikeForce=clip((Math.abs(p.omega)-1.4)/4.3,0,.8);
 }
 for(let i=0;i<1+q.twin;i++){
  const sign=i?-1:1,r=p.br;
  const x=clip(p.ax+u*sign,-g.limitX+r,g.limitX-r),y=clip(p.ay+v*sign,-g.limitY+r,g.limitY-r);
  let b=p.balls[i];if(!b)b=p.balls[i]={x,y,trail:[],cool:0};
  b.px=b.x;b.py=b.y;b.vx=(x-b.x)/(dt||1);b.vy=(y-b.y)/(dt||1);b.x=x;b.y=y;b.r=r;b.a=p.orbit+i*Math.PI;b.force=p.strikeForce;b.active=p.power;
  if((g.ticks||0)%2===0){b.trail.push([x,y]);if(b.trail.length>8)b.trail.shift()}
 }
 if(!p.swing&&!p.power&&!p.strikeForce)p.passiveHits.clear();
}
function lash(g,p,a,target=null){
 if(target&&hyp(target.x-p.x,target.y-p.y)>18)a=ang(target.y-p.y,target.x-p.x);
 const side=Math.sign(sin(p.orbit-a))||p.sweep;
 p.swing={a,x:cos(p.orbit)*p.length,y:sin(p.orbit)*p.length,from:p.orbit,length:p.length,t:0,side,target};
 p.hitDuringSwing.clear();p.passiveHits.clear();
 p.cooldown=.48/(1+.24*p.perks.motor);p.reload=p.cooldown;p.buffer=null;p.sight=.27;
 p.aim=a;p.held=1.03/(1+.24*p.perks.motor);
 g.emit('whip',p)
}
// Swept tip against the opponent's swept center; no frame-dependent tunneling.
function ballTouches(b,e){
 const x=b.px-(e.px??e.x),y=b.py-(e.py??e.y),vx=(b.x-e.x)-x,vy=(b.y-e.y)-y,d=vx*vx+vy*vy;
 const t=d>1e-10?clip(-(x*vx+y*vy)/d,0,1):0;
 return (x+t*vx)**2+(y+t*vy)**2<=(b.r+e.r)**2;
}
function cableContact(p,e,id){
 const touching=p.balls.some(b=>ballTouches(b,e));
 if(!touching){p.passiveHits.delete(id);return 0;}
 if(p.power){if(p.hitDuringSwing.has(id))return 0;p.hitDuringSwing.add(id);p.passiveHits.add(id);return 2+p.perks.mass+(p.boost>0?1:0);}
 if(p.strikeForce>.31&&!p.passiveHits.has(id)){p.passiveHits.add(id);return 1;}
 return 0;
}
function walls(g,p){
 const x=g.limitX-p.r,y=g.limitY-p.r;
 if(Math.abs(p.x)>x){p.x=clip(p.x,-x,x);p.dx=-Math.sign(p.x)*Math.max(33,Math.abs(p.vx)*.43);p.vx=0}
 if(Math.abs(p.y)>y){p.y=clip(p.y,-y,y);p.dy=-Math.sign(p.y)*Math.max(33,Math.abs(p.vy)*.43);p.vy=0}
}
function drive(g,p,input,dt){
 const rawX=Number.isFinite(input.x)?input.x:0,rawY=Number.isFinite(input.y)?input.y:0,div=Math.max(1,hyp(rawX,rawY)),x=rawX/div,y=rawY/div,len=hyp(x,y),ice=g.map===1;
 p.px=p.x;p.py=p.y;
 p.immune=Math.max(0,p.immune-dt);p.boost=Math.max(0,p.boost-dt);p.cooldown=Math.max(0,p.cooldown-dt);
 p.sight=Math.max(0,p.sight-dt);p.held=Math.max(0,p.held-dt);
 p.charge=Math.min(1,p.charge+dt/(3.8*Math.pow(.78,p.perks.turbo)));
 const facing=len>.035?ang(y,x):p.a;
 const diff=turn(p.a,facing);
 // Travel follows input from the very first step. Only the body artwork eases into a skid.
 const t=diff*(1-Math.exp(-dt*38));
 p.a+=t;p.skid+=(t/dt-p.skid)*dt*9;
 if(input.boost&&p.charge>=1){p.boost=.42;p.charge=0;p.immune=Math.max(p.immune,.53);g.emit('boost',p)}
 const v=p.boost>0?427:len>.035?Math.min(1,len)*238:0;
 const grip=ice?.64:.91;
 const amount=1-Math.pow(1-grip,dt*120);
 p.vx+=(v*cos(facing)-p.vx)*amount;p.vy+=(v*sin(facing)-p.vy)*amount;
 if(Math.abs(p.vx)<.05)p.vx=0;if(Math.abs(p.vy)<.05)p.vy=0;
 p.x+=(p.vx+p.dx)*dt;p.y+=(p.vy+p.dy)*dt;p.dx*=1-dt*9;p.dy*=1-dt*9;walls(g,p);
 const aimed=Number.isFinite(input.aim),a=aimed?input.aim:facing;
 if(aimed||len>.035){p.aim=a;p.sight=.075}
 const next=input.fire||(input.repeat&&p.held<=0&&len>.035);
 if(next){
  // The second arrow in a diagonal chord may arrive one frame after the first.
  if(p.swing&&p.swing.t<.055&&input.repeat){p.swing.a=a;p.aim=a}
  else p.buffer={a,target:Number.isFinite(input.target?.x)&&Number.isFinite(input.target?.y)?{x:input.target.x,y:input.target.y}:null,ttl:.5}
 }
 if(p.buffer){
  if(p.buffer.target){const dx=p.buffer.target.x-p.x,dy=p.buffer.target.y-p.y;if(hyp(dx,dy)>20)p.buffer.a=ang(dy,dx);}
  p.buffer.ttl-=dt;
  if(p.cooldown<=.00001)lash(g,p,p.buffer.a,p.buffer.target);
  else if(p.buffer.ttl<=0)p.buffer=null
 }
 chain(g,p,dt);
 if(hyp(p.vx,p.vy)>60&&(g.ticks%5===0))g.emit('trail',p)
}
function hurt(g,p,source,force=215){
 if(g.daily||g.duel||g.mode==='solo'){
  if(p.immune>0||p.hp<=0)return;
  p.hp--;p.immune=g.duel?1.24:1.56;
  g.comboTime=0;g.chain=0;g.multi=1;g.flash=.29;g.shake=Math.max(g.shake,8);g.freeze=.018;
  const a=ang(p.y-source.y,p.x-source.x);p.dx=cos(a)*force;p.dy=sin(a)*force;
  g.emit('hurt',p)
 }
}
function reward(g,x,y,type,value=1){
 g.drops.push({x,y,type,v:value,t:0,dir:g.random()*TAU});
}
function punch(g,e,force,a){
 e.dx=cos(a)*force;e.dy=sin(a)*force;e.stun=e.k===3?.09:.21;e.blink=.15;e.ram=e.mark=0
}
function strike(g,e,n,a=0,burst=false){
 if(e.dead||e.cool>0)return;
 const p=g.cars[0],q=p.perks;
 e.hp-=n;e.cool=e.k===3?.16:.235;
 if(e.hp>0){
  punch(g,e,e.k===3?68:190,a);g.shake=Math.max(g.shake,2.3);g.emit('hit',e);return
 }
 e.dead=true;g.quiet=0;g.hits++;if(e.k!==3)g.kills++;else g.crowns=(g.crowns||0)+1;
 g.chain=g.comboTime>0?g.chain+1:1;
 g.peak=Math.max(g.peak,g.chain);g.comboTime=3.25;g.multi=Math.min(6,g.chain);
 e.points=[100,160,240,1250][e.k]*g.multi;
 g.score+=e.points;p.charge=Math.min(1,p.charge+.065);
 g.shake=Math.max(g.shake,e.k===3?13:5.7);g.freeze=Math.max(g.freeze,e.k===3?.067:.009);
 g.emit('wreck',e);reward(g,e.x,e.y,'nut',e.k===3?22:e.k+2);
 if((g.hits%(g.wave<4?18:26)===0||e.k===3||(g.wave===1&&g.kills===4&&p.hp<=4))&&p.hp<p.max)reward(g,e.x+22,e.y-16,'repair');
 if(q.storm&&!burst){
   const rr=104+q.storm*34;
   g.emit('nova',{x:e.x,y:e.y,r:rr});
   for(const f of g.foes)if(!f.dead&&hyp(f.x-e.x,f.y-e.y)<rr)strike(g,f,q.storm,ang(f.y-e.y,f.x-e.x),true);
 }
}
function collide(a,b,extra=0){return sq(a.x-b.x)+sq(a.y-b.y)<sq(a.r+b.r+extra)}
function smash(g,o){
 if(o.dead)return;
 o.dead=true;
 if(o.type==='barrel'){
  g.emit('boom',o);g.shake=Math.max(g.shake,5);
  for(const z of g.foes)if(hyp(z.x-o.x,z.y-o.y)<164)strike(g,z,4,ang(z.y-o.y,z.x-o.x),true);
  for(const f of g.stuff)if(f!==o&&!f.dead&&hyp(f.x-o.x,f.y-o.y)<80)smash(g,f)
 } else g.emit('box',o);
 if(g.duel)return;
 const roll=g.random();reward(g,o.x,o.y,o.type==='barrel'?'nut':roll<(g.wave<4?.043:.011)?'repair':roll<(g.wave<4?.078:.023)?'shield':roll<.12?'charge':'nut',2)
}
function bots(g,dt){
 const p=g.cars[0];
 for(const f of g.foes){
  f.px=f.x;f.py=f.y;
  f.blink=Math.max(0,f.blink-dt);f.cool=Math.max(0,f.cool-dt);f.entry=Math.max(0,f.entry-dt);f.stun=Math.max(0,f.stun-dt);f.wait-=dt;
  const d=hyp(p.x-f.x,p.y-f.y);
  if(f.k===3){
   f.ring-=dt;
   if(f.ring<0){
    const warn=(x,y,r,t)=>g.mines.push({x:clip(x,-g.limitX+26,g.limitX-26),y:clip(y,-g.limitY+26,g.limitY-26),r,t,max:t,zone:g.map});
    if(g.map===0)warn(f.x,f.y,186,1.30);
    if(g.map===1){
     const a=ang(p.y-f.y,p.x-f.x);
     for(const i of [1,2,3])warn(f.x+i*131*cos(a),f.y+i*131*sin(a),80,.85+i*.26)
    }
    if(g.map===2){
     const a=p.a;
     for(const n of [-1,0,1])warn(p.x+n*116*sin(a),p.y-n*116*cos(a),86,1.25)
    }
    f.ring=f.hp<=f.max*.5?2.75:3.64
   }
  }
  let v=f.speed;
  if(f.stun>0){v=0}
  else if(f.mark>0){
   f.mark-=dt;v=0;
   if(f.mark<=0){f.ram=f.k===3?.87:.65;f.wait=f.k===1?Math.max(2.15,3.05-g.wave*.095):3.1;g.emit('dash',f)}
  }else if(f.ram>0){f.ram-=dt;v=f.k===3?395:462}
  else {
   // Break stale pursuit orbits. Drivers anticipate the next corner when a wave stalls.
   const late=g.quiet>3.0||g.age>19;
   if(late)v+=Math.min(155,Math.max(0,d-96)*.57+g.quiet*6);
   else if(g.wave>=2&&d>145)v+=Math.min(46,(d-145)*.22);
   const lead=late?.62:f.k===1?.60:f.k===3?.34:g.wave>=2?.46:.27;
   const a=ang(p.y+p.vy*lead-f.y,p.x+p.vx*lead-f.x)+(d>170&&!late?f.side*.16:0);
   f.a+=clip(turn(f.a,a),-dt*4,dt*4);
   if((f.k===1||f.k===3||(g.quiet>5.5&&f.k===0))&&f.wait<0&&d>110&&d<391){
    f.mark=f.k===3?.78:.61;f.a=f.k===1?ang(p.y+p.vy*.62-f.y,p.x+p.vx*.62-f.x):a;v=0;
   }
  }
  f.vx+=(cos(f.a)*v-f.vx)*dt*10;f.vy+=(sin(f.a)*v-f.vy)*dt*10;
  f.x+=(f.vx+f.dx)*dt;f.y+=(f.vy+f.dy)*dt;f.dx*=1-6*dt;f.dy*=1-6*dt;
  for(let z of g.foes){
   if(z===f)break;
   if(z.dead||!collide(f,z,4))continue;
   const xx=f.x-z.x,yy=f.y-z.y,dd=hyp(xx,yy)||1,F=(f.r+z.r+4-dd)/dd;
   const w=f.k===3?.08:z.k===3?.92:.5;
   f.x+=xx*F*w;f.y+=yy*F*w;z.x-=xx*F*(1-w);z.y-=yy*F*(1-w)
  }
  walls(g,f);
  if(f.entry>.27)continue;
  if(f.cool<=0){const force=cableContact(p,f,f.id);if(force){const hit=ang(f.y-p.y,f.x-p.x);
   if(f.k===2&&!p.power){f.blink=.16;f.cool=.18;f.dx=cos(hit)*62;f.dy=sin(hit)*62;g.emit('shield',f);}
   else strike(g,f,force,hit,!p.power);
  }}
  if(f.dead)continue;
  if(collide(p,f)){
   const a=ang(f.y-p.y,f.x-p.x);
   if(p.boost>0)strike(g,f,2+3*p.perks.ram,a);
   else if(f.stun<=0&&p.immune<=0)hurt(g,p,f);
   if(!f.dead){
    punch(g,f,f.k===3?154:296,a);
    const sep=p.r+f.r+2-hyp(f.x-p.x,f.y-p.y);
    f.x+=cos(a)*sep;f.y+=sin(a)*sep;walls(g,f)
   }
  }
 }
 g.foes=g.foes.filter(f=>!f.dead);
}
function upgradeOptions(g){
 const p=g.cars[0];let list=perks.filter(([k,max])=>p.perks[k]<max&&(k!=='repair'||p.hp<=3||(g.wave%2===0&&p.max-p.hp>=2))&&(k!=='twin'||g.wave>=2));
 let opts=[];
 function add(k){if(list.some(v=>v[0]===k)){opts.push(k);list=list.filter(v=>v[0]!==k)}}
 if(p.hp<=3)add('repair');
 if(g.wave===1)add('mass');
 if(g.wave===2||g.wave===4)add('twin');
 if(g.wave===3)add('storm');
 while(opts.length<3&&list.length)add(list[Math.floor(g.random()*list.length)][0]);
 if(!opts.length)opts=['repair'];return opts
}
function upgrade(g,key){
 if(g.state!=='shop'||!g.offers.includes(key))return false;
 const p=g.cars[0];p.perks[key]++;
 if(key==='armor'){p.max+=2;p.hp+=2}
 if(key==='repair')p.hp=p.max;
 g.wave++;arena(g);return true
}
function collect(g,drop){
 const p=g.cars[0],v=drop.v;
 if(drop.type==='repair'&&p.hp<p.max){p.hp=Math.min(p.max,p.hp+(g.wave<5?2:1));g.emit('repair',drop)}
 else if(drop.type==='shield'){p.immune=Math.max(p.immune,4.2);g.emit('shield',drop)}
 else if(drop.type==='charge'){p.charge=1;g.emit('charge',drop)}
 else{g.loot+=Math.ceil(v*(1+.5*p.perks.loot));g.score+=v*10;g.emit('nut',drop)}
}
function tick(g,inputs,dt=1/120){
 if(g.state!=='run')return;
 if(g.daily){g.rem=Math.max(0,g.rem-dt);if(g.rem<.00001){g.rem=0;g.state='end';g.emit('finish',g);return}}
 if(g.freeze>0){g.freeze-=dt; if(!inputs.some(v=>v&&(v.fire||v.boost||v.x||v.y)))return;g.freeze=0}
 g.clock+=dt;g.age+=dt;g.quiet+=dt;g.ticks=(g.ticks||0)+1;
 g.comboTime=Math.max(0,g.comboTime-dt);if(g.comboTime===0){g.chain=0;g.multi=1}
 g.shake=Math.max(0,g.shake-dt*32);g.flash=Math.max(0,g.flash-dt);
 const p=g.cars[0];
 for(const car of g.cars)drive(g,car,inputs[car.id]||{},dt);
 for(const o of g.stuff)for(const car of g.cars)if(!o.dead){
   const body=collide(o,car),tip=(car.power||car.strikeForce>.31)&&car.balls.some(b=>ballTouches(b,o));
   if(tip||(body&&(o.type==='box'||car.boost>0)))smash(g,o);
   else if(body){const a=ang(car.y-o.y,car.x-o.x),q=Math.max(0,car.r+o.r-hyp(car.x-o.x,car.y-o.y));car.x+=cos(a)*q*.4;car.y+=sin(a)*q*.4;walls(g,car);}
 }
 g.stuff=g.stuff.filter(o=>!o.dead);
 if(g.duel){
   const b=g.cars[1];
   if(g.age>16){g.limitX=Math.max(144,347-(g.age-16)*9);g.limitY=Math.max(103,250-(g.age-16)*6.5)}
   for(let c of g.cars){const other=g.cars[1-c.id];if(other.immune<=0&&(cableContact(c,other,'duelist'+other.id)||(c.boost>0&&collide(c,other))))hurt(g,other,c)}
   if(collide(p,b)){
    const a=ang(b.y-p.y,b.x-p.x);
    p.dx-=cos(a)*34;p.dy-=sin(a)*34;b.dx+=cos(a)*34;b.dy+=sin(a)*34
   }
   if(p.hp<=0||b.hp<=0||g.age>=55){
    g.winner=p.hp===b.hp?-1:p.hp>b.hp?0:1;
    if(g.winner!==-1)g.win[g.winner]++;
    g.state=g.win.includes(2)?'end':'bout';g.emit('duelEnd',g)
   }return
 }

 if(g.wait>0){
   g.wait-=dt;
   if(g.wait<=0){
    for(const drop of g.drops)collect(g,drop);
    g.drops=[];g.loot+=4+g.wave*2;g.score+=g.wave*120;
    if(g.daily){g.wave++;arena(g)}
    else{g.state='shop';g.offers=upgradeOptions(g);g.emit('clear',g)}
   }return
 }
 g.beat-=dt;
 if(g.beat<=0&&g.spawned<g.total&&g.foes.length<Math.min(6+g.wave,14)){
   edge(g,kind(g));g.beat=(g.wave===1?3.15:Math.max(.70,1.72-g.wave*.076))*(g.daily?.62:1);
 }
 if(g.boss&&!g.bossArrived&&g.kills>=Math.floor(g.total*.55))edge(g,3);
 if(g.map===2||g.wave>=3||g.age>18){
   g.mineDelay-=dt;
   if(g.mineDelay<=0){
    // Mortar predicts continued steering. Change direction or spend boost to avoid its blast.
    g.mineDelay=Math.max(2.45,5-g.wave*.22)+g.random()*.55;
    const t=g.wave<4?1.52:1.34,a=clip(p.skid,-2.8,2.8)*t*.5;
    const k=(Math.abs(a)<.01?1:Math.sin(a)/a)*t*.88;
    const x=clip(p.x+k*(p.vx*cos(a)-p.vy*sin(a)),-g.limitX+45,g.limitX-45);
    const y=clip(p.y+k*(p.vy*cos(a)+p.vx*sin(a)),-g.limitY+45,g.limitY-45);
    g.mines.push({x,y,r:Math.min(149,85+g.wave*6),t,max:t});
   }
 }
 bots(g,dt);
 for(const m of g.mines){
  m.t-=dt;if(m.t<=0){
    if(hyp(m.x-p.x,m.y-p.y)<m.r+p.r*.4)hurt(g,p,m);g.emit('blast',m)
  }
 }
 g.mines=g.mines.filter(m=>m.t>0);
 for(const d of g.drops){
  d.t+=dt;
  const dis=hyp(p.x-d.x,p.y-d.y);
  if(dis<30){
    collect(g,d);d.dead=true
  }else if(dis<134+82*p.perks.loot||d.t>5){
    const t=Math.min(1,dt*480/dis);d.x+=(p.x-d.x)*t;d.y+=(p.y-d.y)*t
  }
 }
 g.drops=g.drops.filter(d=>!d.dead);
 if(p.hp<=0){g.state='end';g.emit('finish',g);return}
 if(g.spawned>=g.total&&!g.foes.length&&(!g.boss||g.bossArrived)){
  g.wait=.90;g.mines=[];p.immune=1.2;
 }
}
function nextBout(g){if(g.state!=='bout')return false;g.bout++;arena(g);return true}
return {create,perks,cars,weather,upgrade,tick,rng,nextBout,clip,TAU};
})();
