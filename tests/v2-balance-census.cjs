// Independent deterministic policy comparison. The policies observe only the
// current simulation state, never future RNG, route scripts or internal setters.
// Usage: node tests/v2-balance-census.cjs --root=/path/to/source --out=...json
const fs=require('node:fs'),path=require('node:path'),{performance}=require('node:perf_hooks'),{createHash}=require('node:crypto');
const args=process.argv.slice(2);
const arg=(n,d)=>args.find(x=>x.startsWith('--'+n+'='))?.slice(n.length+3)??d;
const root=path.resolve(arg('root',path.join(__dirname,'..')));
const fn=path.join(root,'src/core.js'),core=fs.readFileSync(fn,'utf8'),S=Function(core+'\nreturn SW;')();
const horizon=Number(arg('seconds','180')),seeds=Number(arg('seeds','16')),mode=arg('mode','solo');
const TIMESTEP=1/120,TAU=2*Math.PI;
const all=['idle','randomTap','randomDrive','squareRepeat','simple','planner'];
const policies=arg('policies',all.join(',')).split(',');
const mean=a=>a.length?a.reduce((p,n)=>p+n,0)/a.length:null,percentile=(a,q)=>a.length?[...a].sort((a,b)=>a-b)[Math.min(a.length-1,Math.floor(a.length*q))]:null;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),norm=(x,y)=>{const d=Math.hypot(x,y)||1;return[x/d,y/d]},unit=a=>[Math.cos(a),Math.sin(a)],angle=(x,y)=>Math.atan2(y,x);
const rng=seed=>()=>{let t=seed+=0x6d2b79f5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
function policy(kind,seed){
 const random=rng(seed^0x56b0af2d);
 let command={},until=0,aimUntil=0,shoot=0,phase=0,frame=-1,lastWave=0;
 const rdir=()=>random()*TAU;
 let heading=0,flip=1,waypoint=null,releaseAt=-1,driveAgain=-1;
 return (g,j)=>{
  const p=g.cars[0],near=g.foes.reduce((z,f)=>!z||Math.hypot(f.x-p.x,f.y-p.y)<Math.hypot(z.x-p.x,z.y-p.y)?f:z,null);
  if(lastWave!==g.wave){lastWave=g.wave;until=0;heading=0;frame=-1;command={};waypoint=null;}
  if(kind==='idle')return {};
  if(kind==='randomTap')return {aim:shoot>0?heading:0,fire:(j%60===0?(heading=rdir(),shoot++,true):false)};
  if(kind==='randomDrive'||kind==='steerOnly'){
   if(j>=until){heading=rdir();until=j+Math.floor(70+random()*140);}
   const [x,y]=unit(heading);return kind==='steerOnly'?{x,y,aim:heading}:{x,y,aim:heading,repeat:true,fire:j%47===0,boost:j%577===0};
  }
  if(kind==='squareRepeat'){
   const a=Math.floor(g.clock/1.49)*Math.PI/2,[x,y]=unit(a);return {x,y,repeat:true,fire:j%180===0};
  }
  if(!near)return {};
  const d=Math.hypot(near.x-p.x,near.y-p.y),a=angle(near.x-p.x,near.y-p.y);
  if(kind==='simple'){
   // Literal reactive player, no lead, no lookahead, no prop/upgrade strategy.
   // Approach slam range, pause briefly, move away from very close threats.
   const h=d>p.reach+16?a:d<110?a+Math.PI:null;
   const [x,y]=h!==null?unit(h):[0,0];
   return {x,y,aim:a,fire:j%48===0&&d<=p.reach+58,boost:d<62&&p.charge>=1};
  }
  if(kind==='planner'||kind==='touchPlanner'){
   // Aim prediction only for the nominal chain response time. Steering only
   // examines immediate 0.30s risk/collision/spacing, never simulates future AI.
   // This policy is a skill proxy, not a proof of player enjoyment.
   const predict=.17;
   if(j>=frame+8||frame<0){
    frame=j;
    // Favor the nearest threatened or vulnerable enemy. Health and visible
    // positions are public in the game HUD/art.
    const threat=f=>{
     const dx=f.x-p.x,dy=f.y-p.y,r=Math.hypot(dx,dy),future=Math.hypot(dx+f.vx*.12,dy+f.vy*.12);
     return Math.max(0,r-p.reach-25)*2 + Math.abs(r-p.reach*.8)*.70 + (f.hp||1)*8 + (f.k===3?-26:0) - (future<r?Math.min(18,r-future):0);
    };
    const target=g.foes.reduce((z,f)=>!z||threat(f)<threat(z)?f:z,near);
    const td=Math.hypot(target.x-p.x,target.y-p.y),ta=angle(target.x-p.x,target.y-p.y);
    const repair=(p.hp<=p.max-2)?g.drops.filter(o=>o.type==='repair'&&Math.hypot(o.x-p.x,o.y-p.y)<300).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]:null;
    const directions=[[0,0],...Array.from({length:16},(_,i)=>unit(i*TAU/16))];
    let best=-Infinity,vec=[0,0];
    for(const [x,y] of directions){
     const ms=p.boost>0?400:236,px=clamp(p.x+x*ms*.31,-g.limitX+p.r,g.limitX-p.r),py=clamp(p.y+y*ms*.31,-g.limitY+p.r,g.limitY-p.r);
     const fx=target.x+target.vx*.24,fy=target.y+target.vy*.24,dist=Math.hypot(fx-px,fy-py);
     const desired=Math.max(126,Math.min(240,p.reach*.80));
     let v=-Math.abs(dist-desired)*.75-(dist>p.reach+85?(dist-p.reach-85)*.65:0);
     for(const f of g.foes){const rr=f.r+p.r+23,ex=f.x+f.vx*.25,ey=f.y+f.vy*.25,n=Math.hypot(ex-px,ey-py);
      if(n<rr+48)v-=(rr+48-n)*2.1;
      if(f.mark>0||f.ram>0){const cx=f.x+Math.cos(f.a)*Math.min(129,Math.max(0,.35-f.mark)*433),cy=f.y+Math.sin(f.a)*Math.min(129,Math.max(0,.35-f.mark)*433);const n=Math.hypot(cx-px,cy-py);if(n<96)v-=(96-n)*1.8}
     }
     for(const m of g.mines)if(m.t<.66){const n=Math.hypot(m.x-px,m.y-py);if(n<m.r+p.r+31)v-=(m.r+p.r+31-n)*2.5;}
     if(repair)v+=Math.max(-90,Math.min(90,(Math.hypot(repair.x-p.x,repair.y-p.y)-Math.hypot(repair.x-px,repair.y-py))*1.12));
     const margin=Math.min(g.limitX-Math.abs(px),g.limitY-Math.abs(py));if(margin<90)v-=(90-margin)*.9;
     const side=Math.sin(angle(x,y)-ta);if(x||y)v+=side*flip*4;
     if(v>best){best=v;vec=[x,y];}
    }
    const [x,y]=vec;
    const leadX=target.x+target.vx*predict-(p.x+x*236*predict),leadY=target.y+target.vy*predict-(p.y+y*236*predict);
    const aimed=angle(leadX,leadY),range=Math.hypot(leadX,leadY);
    const activate=range<=p.reach+target.r+p.br-8&&range>=Math.max(15,p.r*.45);
    const imminent=g.foes.some(f=>Math.hypot(f.x-p.x,f.y-p.y)<f.r+p.r+22&&f.stun<.06);
    const trap=g.mines.some(m=>m.t<.26&&Math.hypot(m.x-p.x,m.y-p.y)<m.r+p.r+7);
    command={x,y,aim:aimed,activate,boost:p.charge>=1&&(imminent||trap)};
    flip=Math.sin(g.clock*.25)>.0?1:-1;
   }
   if(kind==='touchPlanner'){
    // One-finger-compatible abstraction: stop the steering gesture, wait 70ms,
    // tap the aimed target, then re-engage steering after 90ms. Cannot steer &
    // throw independently on the same tick. This is core simulation, not UI.
    if(releaseAt>=0&&j>=releaseAt){releaseAt=-1;driveAgain=j+11;return {aim:command.aim,fire:command.activate,boost:command.boost};}
    if(releaseAt>=0||j<driveAgain)return {aim:command.aim,boost:command.boost};
    if(command.activate&&p.cooldown<.009){releaseAt=j+9;return {aim:command.aim,boost:command.boost};}
    return {x:command.x,y:command.y,aim:command.aim,boost:command.boost};
   }
   return {x:command.x,y:command.y,aim:command.aim,fire:command.activate&&p.cooldown<.009,boost:command.boost};
  }
  throw Error('Unknown policy '+kind);
 };
}
function chooseUpgrade(g){
 // Identical state-aware policy across all drivers; no cherry-picking seeds.
 const p=g.cars[0];
 if(p.hp<=2&&g.offers.includes('repair'))return 'repair';
 if(p.hp<=3&&g.offers.includes('armor'))return 'armor';
 return ['mass','twin','cable','motor','armor','storm','ram','turbo','loot','repair'].find(k=>g.offers.includes(k))??g.offers[0];
}
function sample(seed,kind){
 const counts={},waveLog=[],maps=new Set(),wreckRoles={},bossMaps=new Set(),first={wreck:null,hurt:null,upgrade:null,whip:null,repair:null};
 let world,gClock=0,tickIndex=0,first30=null;
 const emit=(type,object)=>{
  counts[type]=(counts[type]||0)+1;
  if(type==='wreck'&&Number.isInteger(object?.k))wreckRoles[String(object.k)]=(wreckRoles[String(object.k)]||0)+1;
  if(type==='boss'&&world)bossMaps.add(world.map);
  if(Object.hasOwn(first,type)&&first[type]===null)first[type]=world?.clock??gClock;
 };
 world=S.create(mode,seed,0,emit);maps.add(world.map);
 const drive=policy(kind,seed),beg=performance.now();
 function metrics(){const p=world.cars[0];return {clock:world.clock,wave:world.wave,wrecks:world.hits,score:world.score,hp:p.hp,max:p.max,loot:world.loot,peak:world.peak,hurt:counts.hurt||0,whips:counts.whip||0,repairs:counts.repair||0,boosts:counts.boost||0};}
 for(let j=0;j<horizon*120;j++){
  tickIndex=j+1;gClock=world.clock;
  const input=drive(world,j);S.tick(world,[input],TIMESTEP);
  if(world.state==='shop'){const key=chooseUpgrade(world);waveLog.push({wave:world.wave,time:world.clock,score:world.score,kills:world.hits,health:world.cars[0].hp,upgrade:key});if(first.upgrade===null)first.upgrade=world.clock;S.upgrade(world,key);}
  maps.add(world.map);
  if(j===30*120-1)first30=metrics();
  if(world.state==='end'){if(first30===null)first30=metrics();break;}
 }
 if(!first30)first30=metrics();
 return {seed,kind,timeBudget:horizon,ticks:tickIndex,terminal:world.state==='end',completedTime:world.clock,...metrics(),first,first30,waveLog,counts,maps:[...maps],wreckRoles,bossMaps:[...bossMaps],cpuMs:performance.now()-beg};
}
function summary(runs){
 const props=['clock','wave','wrecks','score','hp','loot','peak','hurt','whips','repairs','boosts'];
 return {count:runs.length,survive:runs.filter(r=>!r.terminal).length/runs.length,wave1Clear:runs.filter(r=>r.wave>=2).length/runs.length,wave3Reached:runs.filter(r=>r.wave>=3).length/runs.length,
  medianWave:percentile(runs.map(r=>r.wave),.5),minWave:Math.min(...runs.map(r=>r.wave)),maxWave:Math.max(...runs.map(r=>r.wave)),
  mean:Object.fromEntries(props.map(k=>[k,mean(runs.map(r=>r[k]))])),
  firstWreckRate:runs.filter(r=>r.first.wreck!==null).length/runs.length,
  firstWreckWithin10:runs.filter(r=>r.first.wreck!==null&&r.first.wreck<=10).length/runs.length,
  firstWreckMedian:percentile(runs.map(r=>r.first.wreck).filter(x=>x!==null),.5),
  firstUpgradeRate:runs.filter(r=>r.first.upgrade!==null).length/runs.length,
  firstUpgradeMedian:percentile(runs.map(r=>r.first.upgrade).filter(x=>x!==null),.5),
  arenaCounts:runs.reduce((a,r)=>(a[r.maps.length]=(a[r.maps.length]||0)+1,a),{}),
  bossMapUnion:[...new Set(runs.flatMap(r=>r.bossMaps))],
  wreckRoles:runs.reduce((a,r)=>(Object.entries(r.wreckRoles).forEach(([k,v])=>a[k]=(a[k]||0)+v),a),{}),
  first30:Object.fromEntries(props.map(k=>[k,mean(runs.map(r=>r.first30[k]))]))
 };
}
const results={},started=performance.now();
for(const kind of policies){
 const runs=[];for(let i=0;i<seeds;i++){const seed=(0x31415927+i*104729)>>>0;runs.push(sample(seed,kind));}
 const s=summary(runs);results[kind]={summary:s,runs};console.log(kind,JSON.stringify({survive:s.survive,wave:s.mean.wave,kills:s.mean.wrecks,score:s.mean.score,firstWreckMedian:s.firstWreckMedian,firstUpgradeMedian:s.firstUpgradeMedian,first30:s.first30}));
}
const data={protocol:'scrapwhip-independent-v2.1',root:'src/core.js',sha256:createHash('sha256').update(core).digest('hex'),mode,seeds,horizon,tickRate:120,note:'CPU simulation only; policies do not represent measured human skill. Kills from props count as wrecks. First30 is the first 30 simulated tick-seconds or terminal if earlier. Survival means no terminal at budget, not completion.',elapsedMs:performance.now()-started,results};
const dest=arg('out',null);if(dest){fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,JSON.stringify(data,null,2)+'\n');}
