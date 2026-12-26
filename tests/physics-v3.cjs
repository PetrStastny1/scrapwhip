/* Physics regression at the same fixed step as the browser. Diagnostic isolated
   fixtures are distinguished from the unmodified player-policy benchmark. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const S=Function(read('src/core.js')+';return SW')();
const P=Function(read('src/progression.js')+';return Progression')();
const {hypot:h,atan2,cos,sin,PI}=Math,DT=1/120;
let checks=0;function test(name,fn){fn();checks++;console.log('PASS',name)}
function rig(loadout=null){
 const ev=[],g=S.create('solo',73844,loadout?.skin||0,(k,o)=>ev.push(k),loadout);
 g.foes=[];g.stuff=[];g.mines=[];g.spawned=0;g.beat=1e6;g.mineDelay=1e6;g.boss=false;g.limitX=g.limitY=7000;
 return {g,p:g.cars[0],ev,t:(input={})=>S.tick(g,[input],DT)};
}
function almost(a,b,epsilon=1e-8){A.ok(Math.abs(a-b)<epsilon,`${a} != ${b}`)}
const speed=p=>h(p.vx,p.vy);

test('1,200 stationary target taps generate no kinetic energy or damage',()=>{
 const {g,p,t,ev}=rig();let start=p.balls.map(b=>[b.x,b.y]);
 for(let i=0;i<1200;i++)t({fire:true,repeat:true,aim:i/32,target:{x:120*cos(i/32),y:120*sin(i/32)}});
 A.equal(p.energy,0);A.equal(p.tension<.1,true);A.equal(speed(p.balls[0]),0);
 A.deepEqual(p.balls.map(b=>[b.x,b.y]),start);A.equal(g.hits,0);A.equal(ev.includes('whip'),false);
});
test('drive responds in first fixed step; ball is towed, not teleported; stop preserves momentum',()=>{
 const {p,t}=rig(),body=p.x,b=p.balls[0],tip=b.x;t({x:1,y:0});A.ok(p.x>body);A.equal(b.x,tip);
 for(let i=0;i<100;i++)t({x:1});
 A.ok(b.speed>240);A.ok(p.tension>.95);
 const was=b.x,carSpeed=speed(p);t({x:-1});A.ok(b.x>was);A.ok(speed(p)<carSpeed);
 for(let i=0;i<16;i++)t({});A.ok(speed(p)<b.speed);A.ok(b.speed>100);
});
test('sustained carving and timed countersteer generate a higher-energy arc than towing',()=>{
 const r=rig(),q=rig();let maxCurve=0,maxTow=0,drift=0,omega=0;
 for(let i=0;i<420;i++){
  const a=i/120*2.7;r.t({x:cos(a),y:sin(a)});q.t({x:1,y:0});
  maxCurve=Math.max(maxCurve,r.p.balls[0].speed);maxTow=Math.max(maxTow,q.p.balls[0].speed);
  drift=Math.max(drift,r.p.drift);omega=Math.max(omega,Math.abs(r.p.omega));
  A.ok(h(r.p.balls[0].x-r.p.ax,r.p.balls[0].y-r.p.ay)<=r.p.reach+.000001);
 }
 A.ok(maxCurve>1.3*maxTow);A.ok(drift>.15);A.ok(omega>1);
});
test('aim assist rotates existing momentum, cannot add kinetic energy',()=>{
 const base=rig(),aim=rig();
 for(const r of [base,aim]){const b=r.p.balls[0];Object.assign(b,{x:r.p.x-85,y:r.p.y+12,vx:0,vy:174,speed:174});}
 base.t({});aim.t({fire:true,aim:0,target:{x:200,y:40}});
 almost(aim.p.balls[0].kinetic,base.p.balls[0].kinetic,1e-7);
 A.ok(aim.p.balls[0].vx>base.p.balls[0].vx);A.ok(aim.ev.includes('whip'));A.equal(base.ev.includes('whip'),false);
});
test('held directional input (even legacy repeat:true) does not issue automatic attacks',()=>{
 const a=rig(),b=rig();
 for(let i=0;i<480;i++){
  const v={x:cos(i*.01),y:sin(i*.01)};a.t({...v,repeat:true});b.t(v);
  almost(a.p.balls[0].x,b.p.balls[0].x);
 }
 A.equal(a.ev.includes('whip'),false);
 const src=read('src/control.js');
 const keyFn=src.slice(src.indexOf('function keyChanged('),src.indexOf('function requestThrow('));
 const keys=new Set();let throws=0;const changed=Function('keys','requestThrow',keyFn+';return keyChanged')(keys,()=>throws++);
 changed('ArrowLeft',true);A.ok(keys.has('ArrowLeft'));changed('ArrowLeft',false);A.equal(keys.size,0);A.equal(throws,0);
});
test('swept collisions, speed-based damage, non-tunnelling, separation and rebound',()=>{
 function collision(v,miss=0){const {p}=rig();p.physicsClock=2;
  const b=p.balls[0];Object.assign(b,{px:-70,py:0,x:70,y:0,vx:v,vy:0,speed:v,kinetic:.5*v*v,r:16});
  const enemy={x:0,y:miss,px:0,py:miss,vx:0,vy:0,r:8};
  const d=S.contact(p,enemy,'target');
  A.equal(S.contact(p,enemy,'target'),0);return {d,p,b};
 }
 A.equal(collision(0).d,0);A.equal(collision(320,25).d,0);
 const low=collision(152),hi=collision(368);A.ok(low.d>0&&hi.d>low.d);A.ok(hi.p.lastImpactCritical);A.ok(hi.b.vx<368);
});
test('12 rigs, 8 ball heads, four chains and six permanent upgrade paths reach the simulation',()=>{
 A.equal(P.vehicles.length,12);A.equal(P.balls.length,8);A.equal(P.chains.length,4);A.equal(P.parts.length,6);
 for(const v of P.vehicles){
  const r=rig({...v.stats,skin:v.skin,ball:'iron',chain:'stock'});A.equal(r.p.hp,v.stats.hp);
  A.equal(r.p.skin,v.skin);A.ok(S.cars[r.p.skin]);r.t({x:1});A.ok(r.p.vx>0);
 }
 for(const def of P.balls){const r=rig({ball:def.id,...def.stats});
  r.t({x:1});A.equal(r.p.balls.length,def.id==='twin'?2:1);A.equal(r.p.balls[0].kind,def.id);
 }
 for(const c of P.chains){const r=rig({chain:c.id,...c.stats});almost(r.p.reach,132*c.stats.chainLength);}
 const twin=rig({ball:'twin'});twin.p.perks.twin=1;twin.t({x:1});A.equal(twin.p.balls.length,3);
 A.notEqual(twin.p.balls[0].x,twin.p.balls[1].x);
});
test('different vehicle/ball masses and cables yield measurably different dynamics',()=>{
 const light=rig({ball:'iron',chain:'short',chainLength:.82,ballMass:.8,spin:1.10}),heavy=rig({ball:'heavy',chain:'long',chainLength:1.18,ballMass:1.35,spin:.89});
 for(let i=0;i<220;i++){const a=i*.017,v={x:cos(a),y:sin(a)};light.t(v);heavy.t(v);}
 A.ok(heavy.p.reach>light.p.reach+35);
 A.ok(h(light.p.balls[0].x-heavy.p.balls[0].x,light.p.balls[0].y-heavy.p.balls[0].y)>15);
});
test('new late-wave perk synergies work with mass, twin head and boost',()=>{
 const normal=rig(),up=rig({ball:'twin'});A.equal(S.perks.length,13);
 for(const r of [normal,up]){let b=r.p.balls[0];Object.assign(b,{x:r.p.x+13,y:r.p.y+72,vx:155,vy:88,speed:178});r.p.charge=.3;}
 up.p.perks.ratchet=2;up.p.perks.servo=2;up.p.perks.dynamo=2;
 normal.t({fire:true,aim:-.5});up.t({fire:true,aim:-.5});A.ok(up.p.flick>normal.p.flick+.06);A.ok(up.p.balls[0].kinetic>=normal.p.balls[0].kinetic);
 const b=up.p.balls[0];Object.assign(b,{x:10,y:15,px:0,py:15,vx:360,vy:0,speed:360,kinetic:64800});
 const before=up.p.charge;A.ok(S.contact(up.p,{x:8,y:15,r:9},'dynamo-fixture')>0);A.ok(up.p.charge>before+.15);
});
test('seeded replay remains identical; daily and duel ignore purchased power; finite state',()=>{
 function result(mode){const g=S.create(mode,123,0,()=>{},{skin:3,speed:1.8,hp:18,ball:'twin'});
  if(mode==='duel'||mode==='daily'){A.notEqual(g.cars[0].hp,18);A.notEqual(g.cars[0].ballType,'twin');}
  for(let i=0;i<2200&&g.state==='run';i++){
   const a=i*.019,inputs=g.cars.map((_,j)=>({x:cos(a+j),y:sin(a+j),fire:i%100===0,aim:a-.2,boost:i%444===0}));
   S.tick(g,inputs);for(const p of g.cars)for(const b of p.balls)A.ok(Number.isFinite(b.x+b.y+b.speed+b.kinetic));
  }
  return [g.clock,g.score,g.hits,g.rem,g.state,g.cars.map(p=>[p.x,p.y,p.hp,p.balls.map(b=>[b.x,b.y,b.energy])])];
 }
 for(const m of ['solo','daily','duel'])A.deepEqual(result(m),result(m));
});
console.log('PASS',checks,'physics/input/equipment regression groups');
