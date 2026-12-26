/** Real-browser gameplay QA. Probe is appended inside original closed script to
 * observe read-only position, motion, score and wave. No game state setters,
 * direct SW.tick or sample() invoked. Actual CDP touch and Playwright mouse/
 * keyboard events. Fixed game seed by test-only Math.random; 60 real seconds.
 *
 * node tests/qa-v2-arena.cjs --file=/.../Scrapwhip.html --tag=v2 --touch
 * node tests/qa-v2-arena.cjs --file=/.../Scrapwhip.html --tag=v1
 */
const fs=require('fs'),path=require('path'),os=require('os'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),{chromium}=require('playwright');
const D=path.resolve(__dirname,'..'),ev=path.join(D,'evidence/qa');fs.mkdirSync(ev,{recursive:true});
const arg=(k,def)=>process.argv.find(s=>s.startsWith('--'+k+'='))?.slice(k.length+3)||def;
function probe(){
 const g=game,c=g?.cars?.[0],cam=scene.pose?.(),cb=c?.balls?.[0];
 return {state,mode:g?.mode,seed:g?.seed,clock:g?.clock||0,rem:g?.rem,age:g?.age,wave:g?.wave,score:g?.score,hits:g?.hits,kills:g?.kills,loot:g?.loot,total:g?.total,bouted:g?.bout,win:g?.win,offers:g?.offers,save:{...save},viewport:[W,H],Y:A.Y,cam,
 car:c&&{x:c.x,y:c.y,vx:c.vx,vy:c.vy,r:c.r,hp:c.hp,max:c.max,aim:c.aim,a:c.a,cooldown:c.cooldown,reach:c.reach,charge:c.charge,boost:c.boost,swing:c.swing&&{a:c.swing.a,t:c.swing.t},ball:cb&&{x:cb.x,y:cb.y,r:cb.r}},cars:g?.cars.map(p=>({x:p.x,y:p.y,vx:p.vx,vy:p.vy,r:p.r,hp:p.hp,aim:p.aim,charge:p.charge,swing:p.swing&&{a:p.swing.a,t:p.swing.t}})),foes:g?.foes?.filter(e=>!e.dead).map(f=>({id:f.id,x:f.x,y:f.y,vx:f.vx,vy:f.vy,r:f.r,hp:f.hp})),stuff:g?.stuff?.length};
}
const snap=p=>p.evaluate(()=>window.__qaProbe()),when=(p,name)=>p.waitForFunction(n=>window.__qaProbe?.().state===n,name,{timeout:10000,polling:50});
const wait=(p,ms)=>p.waitForTimeout(ms),btn=(p,id)=>p.locator('[data-action='+JSON.stringify(id)+']').first();
const proj=(s,o)=>({x:s.viewport[0]*.5+(o.x-s.cam.x)*s.cam.s,y:s.viewport[1]*.5+(o.y*s.Y-s.cam.y)*s.cam.s-6*s.cam.s});
const norm=o=>Math.hypot(o.x,o.y),dir=(x,y)=>Math.atan2(y,x),quant=(a,q)=>a.length?[...a].sort((a,b)=>a-b)[Math.min(a.length-1,Math.floor(a.length*q))]:0;
(async()=>{let b;try{
 const file=arg('file',path.resolve(D,'../scrapwhip-baseline/Scrapwhip.html')),tag=arg('tag','v1'),touch=process.argv.includes('--touch'),max=+arg('seconds',60),fixture=arg('fixture','solo');
 const raw=fs.readFileSync(file,'utf8'),marker='boot();';assert.equal(raw.split(marker).length,2,'unexpected packer boot');const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'qa-arena-')),instrumented=path.join(tmp,'probe.html');fs.writeFileSync(instrumented,raw.replace(marker,'window.__qaProbe='+probe.toString()+';'+marker));
 b=await chromium.launch({executablePath:process.env.QA_CHROME||'/tmp/scrapwhip-browser/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--disable-dev-shm-usage','--disable-gpu']});
 const absoluteTouch=tag!=='v1';
 const cfg=touch?{w:430,h:932,dpr:3}:{w:1366,h:768,dpr:1},c=await b.newContext({viewport:{width:cfg.w,height:cfg.h},deviceScaleFactor:cfg.dpr,isMobile:touch,hasTouch:touch,locale:'en-US',reducedMotion:'no-preference'}),p=await c.newPage(),cdp=await c.newCDPSession(p),errors=[],requests=[];const label=tag+'-'+(touch?'phone':'desktop')+'-'+fixture;
 p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});await p.route(/^https?:/,r=>{requests.push(r.request().url());return r.abort()});
 await p.addInitScript(()=>{Math.random=()=>.456123;const list=[];window.__qaRaf=list;const origin=performance.now();window.__qaT0=origin;const native=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>native(t=>{if(f.name==='loop'){const start=performance.now();try{return f(t)}finally{list.push({t,work:performance.now()-start});if(list.length>3000)list.shift()}}return f(t)})});
 const shot=async n=>p.screenshot({path:path.join(ev,label+'-'+n+'.png')});
 const send=async(type,points=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map((q,id)=>({x:q.x,y:q.y,id:q.id??id+1,radiusX:2,radiusY:2,force:1}))});
 const tap=async(pos)=>touch?p.touchscreen.tap(pos.x,pos.y):p.mouse.click(pos.x,pos.y);
 const hold=async(a,pos,ms=130)=>{if(touch){await send('touchStart',[a]);await send('touchMove',[pos]);await wait(p,ms);await send('touchEnd')}else{await p.mouse.move(pos.x,pos.y);await p.mouse.down();await wait(p,ms);await p.mouse.up()}};
 const open=async mode=>{await p.goto(pathToFileURL(instrumented).href);await btn(p,mode).waitFor({timeout:15000});await btn(p,mode).click();await when(p,'ready');await wait(p,180)};
 if(fixture==='controls'){
  const r={cfg,tag,browser:b.version(),measurements:{}};
  await open('solo');await shot('start');let s0=await snap(p);let car=proj(s0,s0.car),f=s0.foes.filter(x=>proj(s0,x).x>50&&proj(s0,x).x<cfg.w-50).sort((a,b)=>Math.hypot(a.x-s0.car.x,a.y-s0.car.y)-Math.hypot(b.x-s0.car.x,b.y-s0.car.y))[0],target=proj(s0,f);
  const a=performance.now();await tap(target);await wait(p,270);let won=await snap(p);r.measurements.tap={initialTarget:f,after:won,wallMs:performance.now()-a,hitIncrease:won.hits-s0.hits};await shot('first-strike');assert(r.measurements.tap.hitIncrease>=1,'first target did not wreck');
  // Touch directional drag, followed by immediate reversal; keyboard on desktop.
  if(touch){
    const now=await snap(p),m=proj(now,now.car),u={x:m.x,y:m.y+75},v={x:Math.min(cfg.w-20,m.x+125),y:m.y+75},w={x:Math.max(20,m.x-125),y:m.y+75};
    await send('touchStart',[u]);await send('touchMove',[v]);await wait(p,75);const right=await snap(p);await send('touchMove',[w]);await wait(p,65);const left=await snap(p);const lp=proj(left,left.car),expected=absoluteTouch?Math.atan2((w.y-lp.y)/left.Y,w.x-lp.x):Math.PI;await send('touchEnd');await wait(p,70);const release=await snap(p);r.measurements.reversal={right,left,release,angleErrorDegrees:Math.abs(Math.atan2(Math.sin((release.car.swing?.a??release.car.aim)-expected),Math.cos((release.car.swing?.a??release.car.aim)-expected)))*180/Math.PI};
  }else{
    await p.keyboard.down('ArrowRight');await wait(p,75);const right=await snap(p);await p.keyboard.up('ArrowRight');await p.keyboard.down('ArrowLeft');await wait(p,65);const left=await snap(p);await p.keyboard.up('ArrowLeft');r.measurements.reversal={right,left};
  }
  assert(r.measurements.reversal.right.car.vx>50&&r.measurements.reversal.left.car.vx<-50,'direction reversal did not apply promptly');if(touch&&absoluteTouch)assert(r.measurements.reversal.angleErrorDegrees<=20,'whip missed selected direction by >20 degrees');
  await btn(p,'pause').click();await when(p,'pause');const paused=await snap(p);await wait(p,350);const check=await snap(p);assert.equal(check.clock,paused.clock);await btn(p,'resume').click();await when(p,'run');await wait(p,120);assert((await snap(p)).clock>check.clock);await btn(p,'pause').click();await when(p,'pause');r.pause=true;const bank=(await snap(p)).save;await p.reload();await btn(p,'solo').waitFor({timeout:10000});const reloaded=await snap(p);assert.equal(reloaded.save.nuts,bank.nuts);assert.equal(reloaded.save.best,bank.best);await shot('reload-home');r.storage={before:bank,after:reloaded.save};
  await btn(p,'daily').click();await when(p,'ready');const day1=await snap(p);await btn(p,'pause').click();await when(p,'pause');await btn(p,'home').click();await btn(p,'daily').click();await when(p,'ready');const day2=await snap(p);assert.equal(day1.seed,day2.seed);assert.equal(day2.rem,90);r.daily={seed:day1.seed,seedRepeated:day2.seed,startTime:day2.rem};await shot('daily');
  await btn(p,'pause').click();await when(p,'pause');await btn(p,'home').click();await btn(p,'duel').click();await when(p,'ready');let duel0=await snap(p);const [lft,rgt]=duel0.cars;await shot('duel-ready');if(touch){const leftPos=proj(duel0,lft),rightPos=proj(duel0,rgt);let a={x:Math.min(cfg.w*.38,leftPos.x),y:cfg.h*.68,id:1},bb={x:Math.max(cfg.w*.57,rightPos.x),y:cfg.h*.68,id:2};await send('touchStart',[a,bb]);await send('touchMove',[{...a,x:a.x+42},{...bb,x:bb.x-42}]);await wait(p,210);await send('touchEnd');}else{await p.keyboard.down('KeyD');await p.keyboard.down('ArrowLeft');await wait(p,210);await p.keyboard.up('KeyD');await p.keyboard.up('ArrowLeft')}
  await wait(p,70);const duel1=await snap(p);assert(duel1.cars[0].x>lft.x&&duel1.cars[1].x<rgt.x,'split controls did not move both cars');r.duel={before:duel0.cars,after:duel1.cars,clock:duel1.clock};r.errors=errors;r.external=requests;fs.writeFileSync(path.join(ev,label+'.json'),JSON.stringify(r,null,2));console.log(JSON.stringify({profile:label,tapKills:r.measurements.tap.hitIncrease,right:r.measurements.reversal.right.car.vx,left:r.measurements.reversal.left.car.vx,paused:r.pause,duel:r.duel.after.map(x=>x.x),errors,requests}));return;
 }
 await open('solo');const initial=await snap(p);await shot('ready');let stats=[],kills=[],shops=[],lastHit=0,lastWave=1,start=performance.now(),end=null,actions=0,lastPhoto=-5;
 while(performance.now()-start<max*1000){
   let s=await snap(p),elapsed=(performance.now()-start)/1000;if(s.state==='end'){end=s;await shot('end');break}
   if(s.state==='shop'){await shot('shop-'+s.wave);shops.push({elapsed,wave:s.wave,offers:s.offers,score:s.score});await wait(p,360);const perk=p.locator('[data-action^=perk]:enabled').first();await perk.click();await when(p,'ready').catch(()=>{});await wait(p,120);continue}
   if(s.hits>lastHit){kills.push({elapsed,clock:s.clock,hits:s.hits,score:s.score,wave:s.wave});lastHit=s.hits;}
   if(elapsed-lastPhoto>=10&&elapsed>8){lastPhoto=elapsed;await shot('time-'+Math.round(elapsed))}
   if(!s.car){await wait(p,100);continue}
   if(s.wave!==lastWave){stats.push({elapsed,wave:s.wave,state:s.state});lastWave=s.wave;}
   const me=s.car;let options=s.foes.map(o=>({o,pos:proj(s,o),d:Math.hypot(o.x-me.x,o.y-me.y)})).filter(t=>t.pos.x>16&&t.pos.x<cfg.w-16&&t.pos.y>85&&t.pos.y<cfg.h-100).sort((a,b)=>a.d-b.d);let foe=options[0];
   if(foe&&foe.d<=me.reach+foe.o.r+13&&me.cooldown<.1){await tap(foe.pos);actions++;await wait(p,225);}
   else if(foe&&foe.d>me.reach+25){
    let a=dir(foe.o.x-me.x,foe.o.y-me.y),q={x:cfg.w*.45,y:cfg.h*.67},target={x:q.x+75*Math.cos(a),y:q.y+75*Math.sin(a)*s.Y};await hold(q,touch&&!absoluteTouch?target:foe.pos,180);actions++;await wait(p,50);
   }else if(!foe&&s.foes.length){let f=s.foes.reduce((a,f)=>!a||Math.hypot(f.x-me.x,f.y-me.y)<Math.hypot(a.x-me.x,a.y-me.y)?f:a,null),a=dir(f.x-me.x,f.y-me.y),q={x:cfg.w*.43,y:cfg.h*.65},t=touch&&absoluteTouch?{x:Math.max(18,Math.min(cfg.w-18,proj(s,me).x+160*Math.cos(a))),y:Math.max(92,Math.min(cfg.h-115,proj(s,me).y+160*Math.sin(a)*s.Y))}:{x:q.x+60*Math.cos(a),y:q.y+55*Math.sin(a)};await hold(q,t,160);actions++;await wait(p,90)}
   else {await wait(p,80)}
   stats.push({elapsed,clock:s.clock,wave:s.wave,health:s.car.hp,hits:s.hits,score:s.score,foes:s.foes.length,stuff:s.stuff,state:s.state});
 }
 end??=await snap(p);await shot('final');const stamps=await p.evaluate(()=>__qaRaf.slice()),intervals=stamps.slice(1).map((x,i)=>x.t-stamps[i].t),frames=stamps.map(x=>x.work);
 const out={label,cfg,browser:b.version(),wallSeconds:(performance.now()-start)/1000,initial,final:end,policy:'nearest visible foe; tap within reach; direct hold toward visible target in v2, relative gesture toward same target in v1; choose first visible upgrade',firstKill:kills[0]??null,kills,shops,actions,stats,perf:{sampledFrames:frames.length,avgFPS:intervals.length?1000/(intervals.reduce((a,z)=>a+z,0)/intervals.length):null,p95IntervalMs:quant(intervals,.95),longestIntervalMs:Math.max(...intervals),p95GameCallbackMs:quant(frames,.95)},errors,external:requests};
 fs.writeFileSync(path.join(ev,label+'.json'),JSON.stringify(out,null,2));console.log(JSON.stringify({profile:label,seconds:out.wallSeconds,gameplay:end.clock,hitFirst:out.firstKill,final:{state:end.state,wave:end.wave,score:end.score,hits:end.hits,hp:end.car.hp},shops:shops.length,actions,perf:out.perf,errors,requests}));await c.close();assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
 }finally{await b?.close()}})().catch(e=>{console.error(e);process.exit(1)});
