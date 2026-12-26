const fs=require('node:fs'),assert=require('node:assert/strict');
const S=Function(fs.readFileSync('src/core.js','utf8')+'\nreturn SW')(),driver=require('./drivers.cjs');
const testFixture=(T=()=>{})=>{const events=[],g=S.create('solo',123,0,(k,o)=>events.push(k));g.stuff=[];g.mines=[];g.spawned=g.total;g.beat=99999;g.foes=g.foes.slice(0,1);const e=g.foes[0];Object.assign(e,{speed:0,entry:0,stun:99999,k:0,hp:20,max:20,cool:0,vx:0,vy:0,dx:0,dy:0});T(g,e,g.cars[0]);return{g,e,p:g.cars[0],events}};
// Passive contact is force-based. A stationary chain overlapping an enemy
// indefinitely must neither score nor damage it.
{const {g,e,p}=testFixture((g,e,p)=>{e.x=p.balls[0].x;e.y=p.balls[0].y});for(let i=0;i<240;i++)S.tick(g,[{}]);assert.equal(e.hp,20);assert.equal(g.hits,0);}
// Deliberate strikes don't hit during the draw-in, and deal one chunk to a
// durable target during the outward arc even if its own cooldown is cleared.
{const {g,e,p}=testFixture((g,e)=>{e.x=104;e.y=0});let before=e.hp;for(let i=0;i<42;i++){e.cool=0;S.tick(g,[{aim:0,fire:i===0}]);if(i<4)assert.equal(e.hp,before,'wind-up contact not armed');}assert.equal(e.hp,before-2);}
// A selected world point remains the strike direction while the vehicle moves
// perpendicular to it, and actually damages the selected stationary fixture.
for(let i=0;i<16;i++){const a=i*Math.PI/8,point={x:170*Math.cos(a),y:170*Math.sin(a)},move={x:Math.cos(a+Math.PI/2),y:Math.sin(a+Math.PI/2)};const {g,e,p}=testFixture((g,e)=>{Object.assign(e,point)});let error=null;for(let t=0;t<27;t++){S.tick(g,[{...move,aim:a,target:point,fire:t===0}]);if(p.swing?.impact)error=Math.abs(Math.atan2(Math.sin(p.swing.a-Math.atan2(point.y-p.y,point.x-p.x)),Math.cos(p.swing.a-Math.atan2(point.y-p.y,point.x-p.x))));}assert.equal(e.hp,18,'moving ray missed '+a);assert(error<.08,'moving ray angle error '+error);}
// High-angular-velocity tow contact is earned by motion. An armored Hauler
// deflects the exact same glancing impact that wounds a normal pursuer.
for(let armored of [false,true]){const {g,e,p,events}=testFixture((g,e,p)=>{p.a=0;p.orbit=Math.PI;p.omega=5.8;p.length=p.reach*.75;p.balls[0].x=p.x-p.length;p.balls[0].y=p.y;e.x=p.x-p.length;e.y=p.y;e.k=armored?2:0;});S.tick(g,[{x:1,y:0}]);assert(p.strikeForce>.31);assert.equal(e.hp,armored?20:19);assert.equal(events.includes('shield'),armored);}
// Eight enemies in the first shift arrive progressively rather than finishing
// during the first brief swipe. Actual policy, no game-state cheat.
let outcomes=[];for(let seed=12343;seed<12349;seed++){const g=S.create('solo',seed);assert.equal(g.total,8);assert.equal(g.foes.length,2);let first=null;for(let i=0;i<120*85;i++){S.tick(g,[driver(g,i,'pro')]);if(g.hits&&!first)first=g.clock;if(g.state==='shop'||g.state==='end')break;}assert(g.state==='shop'&&g.clock>=18&&g.clock<=48);outcomes.push({seed,firstWreck:Math.round(first*1000)/1000,firstUpgrade:Math.round(g.clock*1000)/1000})}
console.log('PASS static passive overlap, per-swing damage, 16 moving target rays, armored vs normal glancing contact, staged first wave',JSON.stringify(outcomes));
