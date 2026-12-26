/* Identical paired-seed end-to-end simulation of player input. No modification of
 * health, positions, ball state, encounter timing, RNG, rewards or game clock.
 * Kinds represent explicit input policies, NOT human sessions or difficulty. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),os=require('node:os');
const {performance}=require('node:perf_hooks'),{Worker,isMainThread,workerData,parentPort}=require('node:worker_threads');
const kinds=['stationary','randomKeys','circle','targeted','drift'];
const TAU=Math.PI*2,cos=Math.cos,sin=Math.sin,hyp=Math.hypot,ang=Math.atan2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const e=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const ZERO={};
function driver(k,seed,legacyKeyboard=true){
 let rnd=rng(seed^0x198de34f),phase=0,held=0,heading=0,out={},activeId=-1,side=1,lastTurn=-1,at=0;
 return function(g,i){
  const p=g.cars[0];
  if(k==='randomKeys'){
   const change=i>=held;
   if(change){held=i+12+Math.floor(rnd()*84);heading=Math.floor(rnd()*8)*Math.PI/4;}
   return {x:cos(heading),y:sin(heading),aim:heading,fire:legacyKeyboard&&change,repeat:legacyKeyboard};
  }
  if(k==='circle'){const a=g.clock*1.14;return {x:cos(a),y:sin(a)};}
  if(i<at)return (out.fire||out.boost)?{...out,fire:false,boost:false}:out;at=i+6;
  let f=null,d=Infinity;
  for(const q of g.foes){if(q.dead)continue;const n=hyp(q.x-p.x,q.y-p.y);if(n<d){d=n;f=q;}}
  if(!f){out=ZERO;return out;}
  const a=ang(f.y-p.y,f.x-p.x);
  if(k==='stationary'){out={aim:a,fire:i%30===0,target:{x:f.x,y:f.y}};return out;}
  if(k==='targeted'){out={x:cos(a),y:sin(a),aim:a};return out;}
  // A lead driver attacks across, not head-on into, the nearest rival. Pick an
  // open side. Guide only when the target intersects the sweep. No internal
  // world rollouts, future RNG or stage-specific paths are used.
  const b=p.balls?.[0]||p,leadT=.20,fx=f.x+f.vx*leadT,fy=f.y+f.vy*leadT;
  const aa=ang(fy-p.y,fx-p.x),reach=p.reach||150,ballA=ang(b.y-p.y,b.x-p.x),distance=hyp(fx-p.x,fy-p.y),speed=hyp(p.vx,p.vy);
  if(f.id!==activeId||i-lastTurn>150){
   const sideMargin=s=>Math.min(g.limitX-Math.abs(p.x+cos(aa+s*1.4)*125),g.limitY-Math.abs(p.y+sin(aa+s*1.4)*125));
   const other=sideMargin(-side),cur=sideMargin(side);if(other>cur+35||f.id!==activeId&&sideMargin(1)>sideMargin(-1)+45)side=other>cur?-side:side;
   lastTurn=i;activeId=f.id;
  }
  const ell=clamp(1.48+(reach*.61-distance)/Math.max(28,reach*.37),.02,2.48);
  const orbit=aa+side*ell;
  let m=orbit,best=-Infinity;
  for(const offset of [0,.38,-.38,.8,-.8,1.3,-1.3]){
   const h=orbit+offset,x=p.x+cos(h)*78,y=p.y+sin(h)*78;
   let merit=-Math.abs(offset)*14;
   const wall=Math.min(g.limitX-Math.abs(x),g.limitY-Math.abs(y));if(wall<75)merit-=(75-wall)*1.5;
   for(const q of g.foes){let dd=hyp(x-q.x-q.vx*.17,y-q.y-q.vy*.17)-p.r-q.r;if(dd<26)merit-=(26-dd)*1.35;}
   for(const q of g.mines){const nd=hyp(x-q.x,y-q.y)-q.r;if(q.t<.58&&nd<30)merit-=30-nd;}
   if(merit>best){best=merit;m=h;}
  }
  const boost=p.charge>=.999&&(d<90||g.mines.some(q=>q.t<.38&&hyp(q.x-p.x,q.y-p.y)<q.r+39));
  const usable=d<=reach+f.r+(p.br||20)&&d>25;
  out={x:cos(m),y:sin(m),aim:aa,target:{x:fx,y:fy},fire:usable&&i%42===0,boost};
  return out;
 }
}
function choose(g){const p=g.cars[0],arr=g.offers;
 const priorities=p.hp<=Math.max(3,Math.floor(p.max*.36))?['repair','armor','twin','mass','storm','cable']:['twin','mass','storm','cable','armor','motor','turbo','loot','ram','repair'];
 return priorities.find(v=>arr.includes(v))||arr[0];
}
function run(S,kind,seed,sec,legacyKeyboard=true){
 let damage=0,first=null,g;g=S.create('solo',seed,0,(k,o)=>{if(k==='hurt')damage++;if(k==='wreck'&&first===null)first=g?.clock??0});
 const drive=driver(kind,seed,legacyKeyboard);let waves=0,steps=0,hasNaN=false;
 for(let i=0;i<sec*120;i++){
  const input=drive(g,i);S.tick(g,[input],1/120);steps++;
  if(g.state==='shop'){if(!S.upgrade(g,choose(g)))throw Error('Upgrade rejected at wave '+g.wave);waves++;}
  if(i%600===0){const p=g.cars[0];if(![p.x,p.y,...p.balls.flatMap(b=>[b.x,b.y])].every(Number.isFinite)){hasNaN=true;break;}}
  if(g.state==='end')break;
 }
 return {seed,completed:waves,wrecks:g.hits,survivedSeconds:+(steps/120).toFixed(3),damage,score:g.score,aliveAtCap:g.state!=='end',firstWreck:first===null?null:+first.toFixed(3),hasNaN};
}
function load(base){
 const fn=path.join(base,'src/core.js'),core=fs.readFileSync(fn,'utf8');
 const ctl=fs.readFileSync(path.join(base,'src/control.js'),'utf8'),keyFn=ctl.match(/function keyChanged[\s\S]*?function requestThrow/)[0],legacyKeyboard=keyFn.includes('requestThrow(id,Math.atan2');
 return {S:Function(core+'\nreturn SW;')(),legacyKeyboard,sha256:crypto.createHash('sha256').update(core).digest('hex')};
}
function summary(r){const mean=f=>r.reduce((n,x)=>n+(+x[f]),0)/r.length,sorted=f=>r.map(x=>+x[f]).sort((a,b)=>a-b);
 return {...Object.fromEntries(['completed','wrecks','survivedSeconds','damage','score','aliveAtCap'].map(f=>[f,+mean(f).toFixed(3)])),medianWaves:sorted('completed')[Math.floor(r.length/2)],maxWaves:Math.max(...r.map(x=>x.completed)),firstIn20:r.filter(x=>x.firstWreck!==null&&x.firstWreck<=20).length,firstWreckMedian:r.filter(x=>x.firstWreck!==null).sort((a,b)=>a.firstWreck-b.firstWreck)[Math.floor(r.filter(x=>x.firstWreck!==null).length/2)]?.firstWreck??null};
}
if(!isMainThread){
 const {root,kind,n,sec,offset}=workerData,{S,legacyKeyboard}=load(root);let runs=[];
 for(let i=offset;i<offset+n;i++){runs.push(run(S,kind,(0x31415927+i*104729)>>>0,sec,legacyKeyboard));}
 parentPort.postMessage({kind,runs,summary:summary(runs)});
}else if(require.main===module){
 (async()=>{const argv=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')));
 const root=path.resolve(argv.root||path.join(__dirname,'..')),n=+argv.seeds||100,sec=+argv.seconds||180,offset=+argv.offset||0,strategies=argv.kinds?argv.kinds.split(','):kinds;
 const begin=performance.now(),{sha256,legacyKeyboard}=load(root),result={protocol:'paired-scrapwhip-v3-1',coreSHA256:sha256,legacyKeyboard,policySHA256:crypto.createHash('sha256').update(fs.readFileSync(__filename)).digest('hex'),mode:'solo',step:1/120,horizon:sec,n,offset,policies:{}};
 await Promise.all(strategies.map(kind=>new Promise((res,rej)=>{const w=new Worker(__filename,{workerData:{root,kind,n,sec,offset}});w.on('message',m=>{result.policies[kind]=m;console.log(kind,JSON.stringify(m.summary));res()});w.on('error',rej);w.on('exit',c=>{if(c)rej(Error('worker '+c))});})));
 result.elapsedSeconds=+(performance.now()/1000-begin/1000).toFixed(3);
 if(argv.out){fs.mkdirSync(path.dirname(path.resolve(argv.out)),{recursive:true});fs.writeFileSync(argv.out,JSON.stringify(result,null,2)+'\n');}
 if(Object.values(result.policies).some(z=>z.runs.some(r=>r.hasNaN)))process.exitCode=2;
 })().catch(e=>{console.error(e);process.exit(1)});
}
module.exports={driver,run,load,summary,kinds};
