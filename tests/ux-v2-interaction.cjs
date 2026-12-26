/** Browser input and component regression on an isolated copy of the bundled HTML.
 * Real gestures, actual game physics, read-only hooks for locating opponents; synthetic
 * shop/end fixtures used ONLY after real play checks, to test UI presentation and buttons.
 * No external network or real ads. Run tools/build.cjs first. */
const fs=require('node:fs/promises'),p=require('node:path'),A=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{const out=process.env.SCRAP_UX_OUTPUT||p.join(__dirname,'../evidence/ux'),input=p.resolve(__dirname,'../dist/index.html');await fs.mkdir(out,{recursive:true});
 let html=await fs.readFile(input,'utf8');
 // Insert hooks within the temporary test copy of the bundle, never production sources/build.
 const hook=`
 window.__read=()=>{const z=scene.pose()||{x:0,y:0,s:1},f=game?.cars?.[0];return {state,mode:game?.mode,score:game?.score,hits:game?.hits,wave:game?.wave,clock:game?.clock,hp:f?.hp,perk:f?.perks,position:f?{x:f.x,y:f.y}:null,skin:f?.skin,targets:(game?.foes||[]).map(t=>({x:W*.5+(t.x-z.x)*z.s,y:H*.5+(t.y*A.Y-z.y)*z.s,dist:Math.hypot(t.x-f.x,t.y-f.y),id:t.id}))}};
 window.__fixture=kind=>{if(kind==='shop'){start('solo',123);game.state='shop';game.score=360;game.wave=1;game.cars[0].hp=4;game.offers=['mass','twin','repair'];go('shop')}else if(kind==='end'){start('solo',123);game.state='end';game.score=580;game.hits=4;game.loot=5;game.peak=3;go('end')}};
 boot();`;
 if(html.lastIndexOf('boot();')===-1)throw Error('Missing boot');const a=html.lastIndexOf('boot();');html=html.slice(0,a)+hook+html.slice(a+7);
 const file=p.join(out,'isolated-test-only.html');await fs.writeFile(file,html);
 const b=await chromium.launch({executablePath:process.env.QA_CHROME||undefined,args:['--disable-dev-shm-usage']});let cases=[],errs=[],net=[];
 try{
 for(const [w,h,cs,mobile] of [[360,640,false,true],[430,932,true,true],[640,360,true,true],[800,450,false,false]]){
  const c=await b.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1}),page=await c.newPage();page.setDefaultTimeout(7500);page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error')errs.push(m.text())});await page.route(/^https?:/,r=>{net.push(r.request().url());return r.abort()});await page.goto(pathToFileURL(file).href);
  const state=async k=>page.locator('#ui[data-screen='+k+']').waitFor();
  const tap=async k=>{const el=page.locator('[data-action='+JSON.stringify(k)+']:visible').last();if(mobile)await el.tap();else await el.click()};
  const read=()=>page.evaluate(()=>__read());
  const shot=async n=>page.screenshot({path:p.join(out,'interaction-'+w+'x'+h+'-'+(cs?'cs':'en')+'-'+n+'.png')});
  try{await state('home');if(await page.locator('html').getAttribute('lang')!==(cs?'cs':'en'))await tap('lang');
   await tap('solo');await state('ready');await page.waitForTimeout(100);let initial=await read(),t=initial.targets.filter(t=>t.x>8&&t.x<w-8&&t.y>75&&t.y<h-80).sort((a,b)=>a.dist-b.dist)[0];A.ok(t,'No visible target available');
   if(mobile)await page.touchscreen.tap(t.x,t.y);else await page.mouse.click(t.x,t.y);
   await state('run');await page.waitForTimeout(460);let action=await read();
   if(action.hits===0){for(let j=0;j<4&&action.hits===0;j++){const v=action.targets.filter(x=>x.x>8&&x.x<w-8&&x.y>75&&x.y<h-80).sort((x,y)=>x.dist-y.dist)[0];if(!v)break;if(mobile)await page.touchscreen.tap(v.x,v.y);else await page.mouse.click(v.x,v.y);await page.waitForTimeout(700);action=await read();}}
   A.ok(action.hits>0||action.score>0,'No first success through real gesture');
   const displayed=(await page.locator('[data-hud=score]').textContent()).replace(/[^0-9]/g,'');A.equal(Number(displayed),Math.round(action.score));await shot('first-wreck');
   await tap('pause');await state('pause');await tap('resume');await state('run');await tap('nitro');await page.waitForTimeout(120);const boostText=await page.locator('[data-hud=nitro]').textContent();A.ok(boostText.includes('%'),'Nitro charge did not respond');await tap('pause');await tap('home');await state('home');
   await tap('daily');await state('ready');A.equal((await read()).mode,'daily');await tap('pause');await tap('home');await tap('duel');await state('ready');A.equal((await read()).mode,'duel');await tap('pause');await tap('home');await state('home');
   // Synthetic presentation fixture: use real upgrade click to exercise controller and subsequent HUD.
   await page.evaluate(()=>__fixture('shop'));await page.waitForTimeout(380);await state('shop');A.equal(await page.locator('.card').count(),3);await shot('shop');
   for(const el of await page.locator('.card').all()){const r=await el.boundingBox();A.ok(r.width>=44&&r.height>=44&&r.x>=0&&r.y>=0&&r.x+r.width<=w+1&&r.y+r.height<=h+1,'Upgrade clipped');A.ok((await el.innerText()).length>15)}
   await tap('perk1');await state('ready');let upgrade=await read();A.equal(upgrade.perk.twin,1);A.equal(upgrade.wave,2);
   await page.evaluate(()=>__fixture('end'));await page.waitForTimeout(380);await state('end');A.equal(await page.locator('.panel .score').innerText(),'580');await shot('end');await tap('retry');await state('ready');
   cases.push({width:w,height:h,locale:cs?'cs':'en',touch:mobile,firstWreck:action.hits,firstScore:action.score,boostText,modeChecks:true,syntheticShopUiUpgrade:true,syntheticEndUiRetry:true});
  }finally{await c.close()}
 }
 const report={browser:b.version(),realGameplayInputs:true,cases,consoleErrors:errs,network:net};await fs.writeFile(p.join(out,'interaction-audit.json'),JSON.stringify(report,null,2));A.equal(errs.length,0);A.equal(net.length,0);console.log('PASS',JSON.stringify(report));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
