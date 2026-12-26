const assert=require('node:assert/strict'),fs=require('fs');
const S=Function(fs.readFileSync('src/core.js','utf8')+'\nreturn SW')();
const driver=require('./drivers.cjs');
const Portal=Function(fs.readFileSync('src/portal.js','utf8')+'\nreturn Portal')();
function positioned(g){
 for(let f of [...g.cars,...g.foes,...g.drops,...g.cars.flatMap(c=>c.balls)]){
  assert(Number.isFinite(f.x+f.y));assert(Math.abs(f.x)<900&&Math.abs(f.y)<700)
 }
}
function solo(){
 const bosses=[],maps=new Set(),g=S.create('solo',12343,0,(k,o)=>{if(k==='boss')bosses.push(g.foes.find(v=>v.k===3).skin)});
 for(let j=0;j<120*240;j++){
  S.tick(g,[driver(g,j,'pro')]);maps.add(g.map);if(j%40===0)positioned(g);
  if(g.state==='shop'){
   assert(!S.upgrade(g,'none'));assert(new Set(g.offers).size===g.offers.length);
   if(g.wave===2)assert(g.offers.includes('twin'));if(g.wave===3)assert.equal(g.cars[0].balls.length,2);
   const item=g.offers[0];assert(S.upgrade(g,item));assert(!S.upgrade(g,item))
  }
  if(g.state==='end')break
 }
 assert.equal(maps.size,3);assert.deepEqual(bosses.slice(0,3),[11,12,13]);assert(g.crowns>=3);
 console.log('PASS solo, arenas',...maps,'bosses',bosses.join(','),'wave',g.wave,'wrecks',g.hits,'points',g.score)
}
function daily(seed){
 const g=S.create('daily',seed);let ticks=0;
 for(;ticks<90*120&&g.state!=='end';ticks++){
   S.tick(g,[driver(g,ticks,'pro')]);if(ticks%41===0)positioned(g)
 }
 assert.equal(g.state,'end');assert.equal(g.rem,0);assert.equal(ticks,90*120);
 return [g.score,g.wave,g.map,g.hits]
}
function duel(){
 const g=S.create('duel',789);
 for(let j=0;j<120*120;j++){
  const [a,b]=g.cars,ang=Math.atan2(b.y-a.y,b.x-a.x);
  const close=Math.hypot(b.x-a.x,b.y-a.y)<150;
  S.tick(g,[{x:close?0:Math.cos(ang),y:close?0:Math.sin(ang),aim:ang,fire:j%50===1},{}]);
  if(g.state==='bout'){assert(S.nextBout(g));assert.equal(g.cars[1].hp,4)}
  if(g.state==='end')break
 }
 assert.deepEqual(g.win,[2,0]);assert.equal(g.state,'end');
 const z=S.create('duel',3);for(let n=0;n<56*120;n++)S.tick(z,[{},{}]);
 assert.equal(z.state,'bout');assert.equal(z.winner,-1);assert(z.limitX<150);
 console.log('PASS local duel, first to two, draw and arena contraction')
}
async function portal(){
 const events=[],mute=[];let reward=false;
 const mock={init:async()=>{},gameLoadingFinished:()=>events.push('load'),gameplayStart:()=>events.push('start'),gameplayStop:()=>events.push('stop'),
  commercialBreak:async f=>{f();events.push('mid');throw Error('offline')},rewardedBreak:async f=>{f();events.push('reward');return reward}};
 const m=Portal(mock,b=>mute.push(b));await m.init();m.active(true);m.active(true);m.active(false);m.active(false);
 assert.equal(await m.request(),false);assert.equal(await m.request(true),false);reward=true;
 assert.equal(await m.request(true),true);m.active(true);
 assert(!mute.at(-1));assert.deepEqual(events,['load','start','stop','mid','reward','reward','start']);
 const n=Portal(null,()=>{});await n.init();assert.equal(n.canReward(),false);assert.equal(await n.request(),false);
 console.log('PASS Poki API mock, paired gameplay signals, reject/skip/reward, no SDK')
}
async function run(){
 solo();duel();
 for(const seed of [0,32,64,233,452]){const r=daily(seed);assert.deepEqual(daily(seed),r);console.log('PASS daily 90s, repeated seed',seed,'score',r[0],'arena',r[2])}
 await portal();
 for(const path of ['dist/index.html','out/html5/index.html','out/crazygames-basic/index.html','out/poki/index.html']){
  const html=fs.readFileSync(path,'utf8');
  assert(!html.includes('bench.html'));assert(!html.includes('fetch('));assert(!html.includes('XMLHttpRequest'));assert(!html.includes('sendBeacon('));
  if(!path.includes('poki'))assert(!html.includes('src="http'));
  assert(html.length<1e6)
 }
 console.log('PASS release packaging, file size and resource references')
}
run().catch(e=>{console.error(e);process.exitCode=1});
