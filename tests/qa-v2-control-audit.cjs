/** Opens byte-identical authorized offline original, real browser pointer/touch.
 * Read-only globals inspected to get objective positions/physics. No writes
 * to engine or direct calls to game input methods. */
const path=require('path'),fs=require('fs'),{pathToFileURL}=require('url'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),ev=path.join(root,'evidence/qa'),html=process.argv[2]||path.resolve(root,'../scrapwhip-baseline/Scrapwhip.html'),tag=process.argv[3]||'v2';
fs.mkdirSync(ev,{recursive:true});
const os=require('os');const browserPath=process.env.QA_CHROME||'/tmp/scrapwhip-browser/chrome-headless-shell-linux64/chrome-headless-shell';
function probe(){
 const g=game,c=g?.cars?.[0],cam=scene.pose?.(),ball=c?.balls?.[0];
 return {state,clock:g?.clock||0,seed:g?.seed??null,mode:g?.mode,wave:g?.wave,score:g?.score,hits:g?.hits,kills:g?.kills,loot:g?.loot,car:c&&{x:c.x,y:c.y,vx:c.vx,vy:c.vy,a:c.a,r:c.r,hp:c.hp,aim:c.aim,swing:c.swing&&{a:c.swing.a,t:c.swing.t},ball:ball&&{x:ball.x,y:ball.y,r:ball.r},reach:c.reach,charge:c.charge,boost:c.boost},cars:g?.cars?.map(c=>({x:c.x,y:c.y,aim:c.aim,r:c.r,hp:c.hp,swing:c.swing&&{a:c.swing.a,t:c.swing.t}})),foes:g?.foes?.filter(e=>!e.dead).map(e=>({x:e.x,y:e.y,id:e.id,r:e.r})),props:g?.stuff?.length,cam,viewport:[W,H],Y:A.Y};
}
async function snap(p){return p.evaluate(()=>window.__qaProbe())}
const wait=(p,ms)=>p.waitForTimeout(ms),btn=(p,id)=>p.locator('[data-action='+JSON.stringify(id)+']').first();
const project=(s,o)=>({x:s.viewport[0]*.5+(o.x-s.cam.x)*s.cam.s,y:s.viewport[1]*.5+(o.y*s.Y-s.cam.y)*s.cam.s-6*s.cam.s});
const norm=s=>Math.hypot(s.car.vx,s.car.vy);
(async()=>{let b;try{b=await chromium.launch({executablePath:browserPath,headless:true,args:['--disable-dev-shm-usage','--disable-gpu']});
 const results=[],tmp=fs.mkdtempSync(path.join(os.tmpdir(),'scrapwhip-baseline-')),instrumented=path.join(tmp,'probe.html');
 const raw=fs.readFileSync(html,'utf8');const marker='boot();';assert.equal(raw.split(marker).length,2);fs.writeFileSync(instrumented,raw.replace(marker,'window.__qaProbe='+probe.toString()+';'+marker));
 for(const cfg of [{name:'iphone-portrait',w:430,h:932,dpr:3,touch:true},{name:'desktop-landscape',w:1366,h:768,dpr:1,touch:false}]){
  const c=await b.newContext({viewport:{width:cfg.w,height:cfg.h},deviceScaleFactor:cfg.dpr,hasTouch:cfg.touch,isMobile:cfg.touch,locale:'en-US',reducedMotion:'no-preference'}),p=await c.newPage(),errors=[],requests=[];const session=await c.newCDPSession(p);
  p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});await p.route(/^https?:/,r=>{requests.push(r.request().url());return r.abort()});await p.addInitScript(()=>{Math.random=()=>.456123;const list=[];window.__qaRaf=list;let prev;const native=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>native(t=>{if(f.name==='loop'){const start=performance.now();try{return f(t)}finally{const g=window.__qaProbe?.();list.push({t,work:performance.now()-start,x:g?.car?.x,y:g?.car?.y,vx:g?.car?.vx,vy:g?.car?.vy,aim:g?.car?.aim,swing:g?.car?.swing,state:g?.state});if(list.length>2000)list.shift()}}return f(t)})});
  const photo=(name)=>p.screenshot({path:path.join(ev,tag+'-'+cfg.name+'-'+name+'.png')});
  const m=async(type,pt)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[{x:pt.x,y:pt.y,id:1,radiusX:2,radiusY:2,force:1}]});
  const down=async pt=>cfg.touch?m('touchStart',pt):(await p.mouse.move(pt.x,pt.y),p.mouse.down()),drag=async pt=>cfg.touch?m('touchMove',pt):p.mouse.move(pt.x,pt.y),up=async pt=>cfg.touch?m('touchEnd',pt):p.mouse.up();
  await p.goto(pathToFileURL(html).href);await btn(p,'solo').waitFor({timeout:8000});await photo('home-exact-original');await btn(p,'solo').click();await wait(p,200);await photo('arena-exact-original');
  await p.goto(pathToFileURL(instrumented).href);await btn(p,'solo').waitFor({timeout:8000});await photo('home');await btn(p,'solo').click();await p.waitForFunction(()=>window.__qaProbe?.().state==='ready');await wait(p,150);let initial=await snap(p);await photo('arena-ready');
  let res={cfg,browser:b.version(),initial,carDiameterCss:initial.car.r*2*initial.cam.s,chainReachCss:initial.car.reach*initial.cam.s};
  let foe=initial.foes.reduce((z,f)=>!z||Math.hypot(f.x-initial.car.x,f.y-initial.car.y)<Math.hypot(z.x-initial.car.x,z.y-initial.car.y)?f:z,null),target=project(initial,foe);
  // A beginner holds a finger or mouse on a car they want to approach.
  const t0=performance.now();await down(target);await wait(p,130);const hold=await snap(p);await wait(p,220);const hold2=await snap(p);await photo('held-target');await up(target);await wait(p,70);const release=await snap(p);await wait(p,250);const hit=await snap(p);res.hold={hold,hold2,release,hit,firstTarget:foe,target,elapsedMs:performance.now()-t0,travelWhileHeld:Math.hypot(hold2.car.x-initial.car.x,hold2.car.y-initial.car.y)};
  await btn(p,'pause').click();await btn(p,'home').click();await btn(p,'solo').click();await wait(p,120);const a=await snap(p);
  const x=a.viewport[0]*.36,y=a.viewport[1]*.72,b1={x,y},b2={x:x+115,y:y-30},b3={x:x+94,y:y-30};
  await down(b1);await wait(p,65);let atDown=await snap(p);await drag(b2);await wait(p,55);let go=await snap(p);await drag(b3);await wait(p,55);let reversed=await snap(p);await photo('drag-return');await up(b3);await wait(p,75);const lash=await snap(p);
  // True absolute sweep test, distinct from the original short relative-flick case.
  await btn(p,'pause').click();await btn(p,'home').click();await btn(p,'solo').click();await wait(p,150);const start2=await snap(p),car2=project(start2,start2.car);
  const rightPt={x:Math.min(cfg.w-40,car2.x+125),y:car2.y+50},leftPt={x:Math.max(28,car2.x-125),y:car2.y+50};
  const traceTime=()=>p.evaluate(()=>performance.now());
  let x0=await traceTime();await down(rightPt);await wait(p,190);const absoluteRight=await snap(p);let x1=await traceTime();await drag(leftPt);await wait(p,90);const absoluteLeft=await snap(p);
  const aimAtRelease=Math.atan2((leftPt.y-project(absoluteLeft,absoluteLeft.car).y)/absoluteLeft.Y,leftPt.x-project(absoluteLeft,absoluteLeft.car).x),releaseAt=await traceTime();
  await up(leftPt);await wait(p,105);const released2=await snap(p);await photo('absolute-release');
  let fullTrace=await p.evaluate(()=>__qaRaf.slice()),driveFrame=fullTrace.find(z=>z.t>=x0&&z.vx>35),reverseFrame=fullTrace.find(z=>z.t>=x1&&z.vx<-35),strikeFrame=fullTrace.find(z=>z.t>=releaseAt&&z.swing);
  res.absolute={x0,x1,releaseAt,absoluteRight,absoluteLeft,released2,firstMotionLatencyMs:driveFrame?driveFrame.t-x0:null,reversalLatencyMs:reverseFrame?reverseFrame.t-x1:null,strikeLatencyMs:strikeFrame?strikeFrame.t-releaseAt:null,releaseDirectionErrorDeg:Math.abs(Math.atan2(Math.sin((released2.car.swing?.a??released2.car.aim)-aimAtRelease),Math.cos((released2.car.swing?.a??released2.car.aim)-aimAtRelease)))*180/Math.PI};
  const intended=await snap(p),targetAng=Math.atan2((b3.y-project(reversed,reversed.car).y)/reversed.Y,b3.x-project(reversed,reversed.car).x),wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));res.drag={atDown,go,reversed,lash,relativeLiftDirectionDegrees:lash.car.swing?.a*180/Math.PI,absoluteLiftDirectionDegrees:targetAng*180/Math.PI,liftAngleErrorDegrees:Math.abs(wrap((lash.car.swing?.a??lash.car.aim)-targetAng))*180/Math.PI};
  await photo('first-interaction');const frames=await p.evaluate(()=>__qaRaf.slice(-120));res.frameIntervals=frames;res.errors=errors;res.external=requests;console.log(JSON.stringify({profile:cfg.name,carCss:res.carDiameterCss,holdTravel:res.hold.travelWhileHeld,holdSpeed:norm(hold2),hits:hit.hits,releaseSwing:release.car.swing,goVX:go.car.vx,revVX:reversed.car.vx,liftAngleError:res.drag.liftAngleErrorDegrees,absoluteHoldVX:res.absolute.absoluteRight.car.vx,absoluteReverseVX:res.absolute.absoluteLeft.car.vx,absoluteAngleError:res.absolute.releaseDirectionErrorDeg,absoluteLatency:res.absolute.firstMotionLatencyMs,reversalLatency:res.absolute.reversalLatencyMs,strikeLatency:res.absolute.strikeLatencyMs,font:p.url().startsWith('file:'),errors,external:requests}));results.push(res);await c.close();
 }
 fs.writeFileSync(path.join(ev,tag+'-control-audit.json'),JSON.stringify(results,null,2));
}finally{await b?.close()}})().catch(e=>{console.error(e);process.exit(1)});
