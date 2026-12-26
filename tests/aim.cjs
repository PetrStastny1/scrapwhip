const assert=require('node:assert/strict');
const S=Function(require('fs').readFileSync('src/core.js','utf8')+'\nreturn SW')();
const pi=Math.PI;
let strikes=0,reverse=0;
for(const a of Array.from({length:32},(_,i)=>i*pi/16)){
 const x=Math.cos(a),y=Math.sin(a);
 const g=S.create('solo',8302),p=g.cars[0];g.stuff=[];g.foes=[];
 S.tick(g,[{x,y}]);assert(p.vx*x+p.vy*y>205);
 S.tick(g,[{x:-x,y:-y}]);assert(p.vx*x+p.vy*y< -185);reverse++;
 for(let i=0;i<60;i++)S.tick(g,[{}]);
 S.tick(g,[{aim:a,fire:true}]);
 for(let j=1;j<21;j++)S.tick(g,[{}]);
 assert(Math.hypot(p.balls[0].x-p.x-x*p.reach,p.balls[0].y-p.y-y*p.reach)<.02);
 for(const d of [67,109,153,184]){
  const game=S.create('solo',303);game.stuff=[];
  const e=game.foes[0];Object.assign(e,{x:d*x,y:d*y,speed:0,entry:0});game.foes=[e];
  for(let j=0;j<24;j++)S.tick(game,[{aim:a,fire:j===0}]);
  assert.equal(game.hits,1,'missed angle '+a+' at '+d);strikes++
 }
}
const g=S.create('solo');g.stuff=[];g.foes=[];
for(let i=0;i<300;i++)S.tick(g,[{}]);
const a=g.cars[0].orbit;for(let i=0;i<120;i++)S.tick(g,[{}]);
assert(Math.abs(g.cars[0].orbit-a)<.00001);
console.log('PASS',strikes,'target hits across 32 angles × 4 distances;',reverse,'first-step reversals at 120 Hz; zero idle spin.');
