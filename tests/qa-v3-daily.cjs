const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),S=Function(fs.readFileSync(root+'/src/core.js','utf8')+'\nreturn SW;')(),days=365,t0=Date.UTC(2026,0,1)/864e5;
let runs=0,ended=0;const seeds=new Set(),maps=new Set(),samples=[];
function one(seed){const g=S.create('daily',seed);let j=0;
 for(;g.state==='run'&&j<115*120;j++){const h=j*.009,fire=j%61===0;S.tick(g,[{x:Math.cos(h),y:Math.sin(h),aim:h+.86,fire,boost:j%577===0}])}
 const p=g.cars[0];assert(g.state==='end');assert(Number.isFinite(g.score)&&p.balls.every(b=>Number.isFinite(b.x)&&Number.isFinite(b.y)));
 return [g.score,g.wave,g.hits,Math.round(g.clock*1000),g.rem===0?1:0,g.map,p.hp,j];}
for(let ix=0;ix<days;ix++){
 const seed=Math.imul(t0+ix,1664525)+1013904223>>>0;assert(!seeds.has(seed));seeds.add(seed);
 const a=one(seed),b=one(seed);assert.deepEqual(a,b);runs+=2;ended+=a[4];maps.add(a[5]);samples.push({utc:new Date((t0+ix)*864e5).toISOString().slice(0,10),seed,score:a[0],wave:a[1],hits:a[2],ms:a[3],timeExpired:!!a[4],map:a[5],hp:a[6],ticks:a[7]});
}
const d=root+'/evidence/qa-v3';fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/daily-365.json',JSON.stringify({runs,days,distinctSeeds:seeds.size,timerEnds:ended,rows:samples},null,2));
console.log('PASS',days,'UTC dates × 2 identical replays;',runs,'runs;',ended,'reached the 90s clock, others ended by damage; maps',Array.from(maps));
