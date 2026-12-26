/* Accelerated browser integration replay, empty persistent storage. Fixed 120Hz
 * game steps and ordinary DOM routing, no edits to player, level, rewards,
 * position, progress, targets, damage, clocks, or results. Speed multiplier
 * changes the number of unmodified fixed-steps per displayed frame ONLY.
 * Steering events are synthetic PointerEvents; menu selections via Playwright. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const D=path.resolve(__dirname,'..'),args=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')));
const src=path.resolve(args.file||D+'/dist/index.html'),ev=path.resolve(args.out||D+'/evidence/qa-v3/campaign-ui');fs.mkdirSync(ev,{recursive:true});
const inputAgent=function(){let key='',ray=0,sign=1,mark=0,nstep=0,held=false,variant=0,prevId=null,runId=0;
 function pointer(type,x,y){screenCanvas.dispatchEvent(new PointerEvent('pointer'+type,{pointerId:13,button:0,buttons:type==='up'?0:1,pointerType:'mouse',clientX:x,clientY:y,bubbles:true,cancelable:true,isPrimary:true}));}
 function point(worldX,worldY){const cam=scene.pose()||{x:0,y:0,s:1},r=screenCanvas.getBoundingClientRect();
  return {x:r.x+Math.max(3,Math.min(W-3,W*.5+(worldX-cam.x)*cam.s)),y:r.y+Math.max(4,Math.min(H-4,H*.5+(worldY*A.Y-6-cam.y)*cam.s))};}
 function down(){if(!game?.contract)return;const p=game.cars[0],z=point(p.x+38,p.y+22);pointer('down',z.x,z.y);held=true;nstep=0;key='';variant=prevId===game.contract.id?variant+1:0;prevId=game.contract.id;runId++;}
 function update(){
  if(!game?.contract||state!=='run')return;if((nstep++)%3!==0)return;
  const c=game.contract,n=Campaign.targets(game)[0],p=game.cars[0];if(!n)return;
  if(n.key!==key){key=n.key;ray=Math.atan2(n.y-p.y,n.x-p.x)+variant*.41;sign=1;mark=c.clock;}
  const d=Math.hypot(n.x-p.x,n.y-p.y);let x=n.x,y=n.y,speed=1;
  if('savbo'.includes(n.kind)){
   x+=113*Math.cos(ray)*sign;y+=113*Math.sin(ray)*sign;
   if(Math.hypot(x-p.x,y-p.y)<29||c.clock-mark>2.65){sign*=-1;mark=c.clock;if(sign>0)ray+=.51;}
   const b=p.balls[0];if(held&&Math.hypot(b.vx,b.vy)>115&&Math.hypot(b.x-n.x,b.y-n.y)<150&&nstep%21===1){
    const t=point(n.x,n.y);pointer('up',t.x,t.y);held=false;return;
   }
  }else if(n.kind==='d'||n.kind==='q'){
   const a=Math.atan2(p.y-n.y,p.x-n.x),r=n.kind==='q'?52:80,advance=d>145?.12:.78;x=n.x+r*Math.cos(a+advance);y=n.y+r*Math.sin(a+advance);
  }else if(n.kind==='h'&&n.phase){
   const a=Math.atan2(n.ey-n.y,n.ex-n.x);x=n.x+38*Math.cos(a);y=n.y+38*Math.sin(a);if(d<48)speed=.60;
  }
  const dx=x-p.x,dy=y-p.y,div=Math.hypot(dx,dy)||1;
  // Target close to car -> always visible, avoids any out-of-screen pointing.
  const len=26*speed,at=point(p.x+dx/div*len,p.y+dy/div*len);
  if(!held){pointer('down',at.x,at.y);held=true} else pointer('move',at.x,at.y);
 }
 return {down,update};
};
(async()=>{
const raw=fs.readFileSync(src,'utf8'),mult=Number(args.mult||46),dir=fs.mkdtempSync(path.join(os.tmpdir(),'qa3-campui-'));
assert(raw.includes('SW.tick(game,sample());')&&raw.includes('remainder+=dt;'));
const html=raw.replace('remainder+=dt;','remainder+=dt*'+mult+';').replace('SW.tick(game,sample());','__QAID.update(); SW.tick(game,sample());').replace('boot();','const __QAID=('+inputAgent.toString()+')();window.__QAStart=__QAID.down;window.__QARead=()=>({state,clock:game?.contract?.clock,id:game?.contract?.id,done:game?.contract?.done,goal:game?.contract&&Campaign.targets(game)[0]?.kind,result:game?.contract?.result,saveRecords:Object.keys(save.records||{}).length,stars:Object.values(save.records||{}).reduce((n,r)=>n+r.stars,0)});boot();');
fs.writeFileSync(dir+'/index.html',html);const b=await chromium.launch({executablePath:process.env.QA_CHROME||(fs.existsSync('/tmp/sw3-browser/chrome-headless-shell-linux64/chrome-headless-shell')?'/tmp/sw3-browser/chrome-headless-shell-linux64/chrome-headless-shell':undefined),args:['--disable-dev-shm-usage','--disable-gpu']});
const p=await b.newPage({viewport:{width:800,height:450},reducedMotion:'reduce'}),errors=[],runs=[];p.setDefaultTimeout(7500);p.on('pageerror',e=>errors.push(String(e)));
const get=()=>p.evaluate(()=>__QARead()),when=s=>p.waitForFunction(s=>window.__QARead?.().state===s,s,{polling:40,timeout:14000}),act=k=>p.locator('[data-action="'+k+'"]').first().click();
try{await p.goto(pathToFileURL(dir+'/index.html').href);await when('home');assert.equal((await get()).saveRecords,0);await act('contract-next');
const n=Number(args.limit||100);
for(let i=0;i<n;i++){
 let won=false;for(let attempt=0;attempt<5;attempt++){
  await when('ready');await p.evaluate(()=>__QAStart());await when('end');const r=await get();runs.push({i,attempt,...r});if(args.verbose||!r.result?.won)console.log(r.id,attempt,r.result,r.goal);
  if(r.result?.won){assert.equal(r.saveRecords,i+1);won=true;break;}
  await p.waitForTimeout(330);await act('retry');
 }
 if(!won)throw Error('No win through public controls at contract '+(i+1));
 if(i%10===9||i===0){await p.screenshot({path:ev+'/won-'+String(i+1).padStart(3,'0')+'.jpg',quality:87});console.log('completion',i+1,JSON.stringify(await get()));}
 if(i<n-1){await p.waitForTimeout(328);const list=await p.locator('button[data-action^="contract:"]').all();assert.equal(list.length,1);await list[0].click();}
}
await p.reload();await when('home');assert.equal((await get()).saveRecords,n);console.log('PASS',n,'campaign UI completions and reload');
}catch(e){console.error(String(e));errors.push(String(e));await p.screenshot({path:ev+'/failure.jpg',quality:88}).catch(()=>{});process.exitCode=1}
finally{await b.close();fs.rmSync(dir,{recursive:true,force:true});fs.writeFileSync(ev+'/campaign-ui.json',JSON.stringify({input:'synthetic DOM pointer steering, actual interface; speed-scaled accumulator and original 120Hz steps',sourceSHA256:require('crypto').createHash('sha256').update(raw).digest('hex'),mult,runs,errors},null,2));if(errors.length)process.exitCode=1}
})().catch(e=>{console.error(e);process.exit(1)});
