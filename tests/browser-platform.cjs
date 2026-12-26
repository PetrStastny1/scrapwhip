/** Real Playwright Chromium with local-only runtime. Vendor SDK, when selected,
 * is fulfilled or blocked by a local route handler, never contacted. */
const {chromium}=require('playwright'),fs=require('node:fs/promises'),p=require('node:path'),os=require('node:os'),http=require('node:http'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url'),{createHash}=require('node:crypto');
const R=p.resolve(__dirname,'..'),B=p.resolve(process.env.SCRAP_BUILD_ROOT||R),D=p.resolve(process.env.SCRAP_DELIVERY_DIR||p.join(R,'delivery'));
const TEST_DIR=process.env.SCRAP_PLATFORM_EVIDENCE||p.join(R,'evidence');
const SDK='https://game-cdn.poki.com/scripts/v2/poki-sdk.js';
const mkMock=initFail=>`globalThis.__sdkEvents=[];globalThis.PokiSDK={init:async()=>{${initFail?'throw Error("simulated unavailable")':'__sdkEvents.push("init")'}},gameLoadingFinished:()=>__sdkEvents.push("loaded"),gameplayStart:()=>__sdkEvents.push("start"),gameplayStop:()=>__sdkEvents.push("stop"),rewardedBreak:f=>{f();__sdkEvents.push("reward");return Promise.resolve(false)},commercialBreak:f=>{f();__sdkEvents.push("mid");return Promise.resolve()}};`;
const quant=(vals,f)=>[...vals].sort((a,b)=>a-b)[Math.min(vals.length-1,Math.floor(vals.length*f))],round=n=>Math.round(n*100)/100;
(async()=>{
const temp=await fs.mkdtemp(p.join(os.tmpdir(),'scrapwhip-browser-zip-')),map={'offline':p.join(B,'dist/index.html'),'html5':p.join(B,'out/html5/index.html'),'crazygames-basic':p.join(B,'out/crazygames-basic/index.html'),'poki':p.join(B,'out/poki/index.html')};
if(process.argv.includes('--zip')){
 map.offline=p.join(D,'Scrapwhip.html');
 for(const [k,n] of [['html5','Web'],['crazygames-basic','CrazyGames-Basic'],['poki','Poki-UNVERIFIED']]){
  execFileSync('python3',['-m','zipfile','-e',p.join(D,'Scrapwhip-'+n+'.zip'),p.join(temp,k)]);map[k]=p.join(temp,k,'index.html');
 }
}
const tested={};for(const [k,v] of Object.entries(map))tested[k]={bytes:(await fs.stat(v)).size,sha256:createHash('sha256').update(await fs.readFile(v)).digest('hex')};
const server=http.createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://127.0.0.1'),k=u.searchParams.get('ed'),body=k&&u.pathname==='/frame'&&map[k]?Buffer.from('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{display:block;width:100dvw;height:100dvh;border:0}</style><iframe '+(u.searchParams.get('sandbox')==='1'?'sandbox="allow-scripts" ':'')+'src="/nested/deep/'+k+'/index.html"></iframe>'):null;
  if(body){res.writeHead(200,{'content-type':'text/html','content-length':body.length});return res.end(body)}
  const m=u.pathname.match(/^\/nested\/deep\/([a-z0-9-]+)\/index\.html$/);if(!m||!map[m[1]]){res.writeHead(404);return res.end()}
  const data=await fs.readFile(map[m[1]]);res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store','content-length':data.length});res.end(data)
 }catch(e){res.writeHead(404);res.end()}
});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,...(process.env.SCRAP_CHROMIUM?{executablePath:process.env.SCRAP_CHROMIUM}:{}),args:['--disable-dev-shm-usage']});
const errors=[],unexpected=[],runs=[],cold=[],active=[];
const action=(f,a)=>f.locator('[data-action="'+a+'"]').first();
async function route(ctx,ed,mode){let interceptions=0;
 await ctx.route(/^https?:\/\//,async r=>{const url=r.request().url();if(url.startsWith(base+'/'))return r.continue();if(ed==='poki'&&url===SDK){interceptions++;return mode==='blocked'?r.abort('blockedbyclient'):r.fulfill({contentType:'text/javascript',body:mkMock(mode==='init-failed')})}unexpected.push(url);return r.abort()});return()=>interceptions}
try{
 if(!process.argv.includes('--perf-only'))for(const v of [{ed:'offline',w:907,h:510},{ed:'html5',w:390,h:844,touch:true,dpr:2},{ed:'crazygames-basic',w:800,h:450},{ed:'poki',w:907,h:510,mode:'mock'},{ed:'poki',w:430,h:932,mode:'blocked',touch:true,dpr:2},{ed:'poki',w:907,h:510,mode:'init-failed'},{ed:'html5',w:390,h:844,noStorage:true},{ed:'html5',w:430,h:932,noStorage:true,sandbox:true,touch:true,dpr:2}]){
  const ctx=await browser.newContext({viewport:{width:v.w,height:v.h},isMobile:!!v.touch,hasTouch:!!v.touch,deviceScaleFactor:v.dpr||1}),page=await ctx.newPage(),getInterceptions=await route(ctx,v.ed,v.mode);
  page.on('pageerror',e=>errors.push(v.ed+': '+String(e)));
  if(v.noStorage&&!v.sandbox)await ctx.addInitScript(()=>{for(const n of ['getItem','setItem'])Object.defineProperty(Storage.prototype,n,{value(){throw new DOMException('QA storage unavailable','SecurityError')},configurable:true})});
  try{
   if(v.ed==='offline')await page.goto(pathToFileURL(map.offline).href);else await page.goto(base+'/frame?ed='+v.ed+(v.sandbox?'&sandbox=1':''));
   const f=v.ed==='offline'?page.mainFrame():page.frames().find(x=>x!==page.mainFrame());assert.ok(f);
   await action(f,'solo').waitFor({timeout:15000});
   const ed=await f.locator('html').getAttribute('data-edition'),callsBefore=await f.evaluate(()=>window.__sdkEvents||[]);assert.equal(ed,v.ed);if(v.noStorage){const denied=await f.evaluate(()=>{try{localStorage.getItem('scrap-test');return false}catch{return true}});assert.equal(denied,true)}
   assert.ok(!callsBefore.includes('start'),'start cannot be reported at title page');
   const c=await f.locator('#screen').boundingBox();assert.ok(c&&c.width>v.w*.95&&c.height>v.h*.95);
   // Actual title action, input and pause/resume. For touch, tap the arena; for desktop, press and hold an arrow.
   if(v.touch)await action(f,'solo').tap();else await action(f,'solo').click();
   await action(f,'pause').waitFor();await page.waitForTimeout(100);
   const r=await f.locator('#screen').boundingBox();
   if(v.touch)await page.touchscreen.tap(r.x+r.width*.73,r.y+r.height*.33);
   else{await page.keyboard.down('ArrowRight');await page.waitForTimeout(240);await page.keyboard.up('ArrowRight')}
   await page.waitForTimeout(150);const afterDrive=await f.evaluate(()=>window.__sdkEvents||[]);
   if(v.ed==='poki'&&v.mode==='mock')assert.ok(afterDrive.includes('start'));
   // Simulated lifecycle events are explicit here, not claimed as OS background test.
   await f.evaluate(()=>window.dispatchEvent(new Event('blur')));await action(f,'resume').waitFor();
   await f.evaluate(()=>window.dispatchEvent(new Event('focus')));assert.ok(await action(f,'resume').isVisible(),'focus must not resume unexpectedly');
   await action(f,'resume').click();await action(f,'pause').waitFor();
   await f.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});await action(f,'resume').waitFor();
   await f.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});assert.ok(await action(f,'resume').isVisible(),'visibility restoration must not auto resume');
   await action(f,'home').click();await action(f,'solo').waitFor();await action(f,'lang').click();const lang=await f.locator('html').getAttribute('lang');
   const beforeReload=await f.evaluate(()=>window.__sdkEvents||[]); 
   if(v.ed==='poki'&&v.mode==='mock'){assert.equal(beforeReload.filter(x=>x==='init').length,1);assert.equal(beforeReload.filter(x=>x==='loaded').length,1);const life=beforeReload.filter(x=>x==='start'||x==='stop');assert.deepEqual(life,['start','stop','start','stop']);assert.ok(!beforeReload.includes('mid')&&!beforeReload.includes('reward'))}
   if(v.noStorage){assert.ok(await action(f,'solo').isVisible())}
   else{await page.reload();const f2=v.ed==='offline'?page.mainFrame():page.frames().find(x=>x!==page.mainFrame());await action(f2,'solo').waitFor({timeout:15000});assert.equal(await f2.locator('html').getAttribute('lang'),lang,'persisted language on reload')}
   runs.push({...v,ed,canvas:[c.width,c.height],languageReload:v.noStorage?'intentionally denied / playable':'preserved',sdkInterceptions:getInterceptions(),sdkCalls:beforeReload,focusPolicy:'paused until explicit resume',visibility:'simulated hidden/visible paused until explicit resume'});
   console.log('PASS',v.ed,v.mode||'',v.w+'x'+v.h);
  }finally{await ctx.close()}
 }
 if(!process.argv.includes('--browser-only')){
  for(let n=0;n<3;n++){
   const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}),page=await ctx.newPage(),cdp=await ctx.newCDPSession(page);await route(ctx,'html5','none');
   await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:80,downloadThroughput:500000,uploadThroughput:250000,connectionType:'cellular4g'});
   const transfers=[],urls=new Map();cdp.on('Network.requestWillBeSent',e=>urls.set(e.requestId,e.request.url));cdp.on('Network.loadingFinished',e=>{if(urls.get(e.requestId)?.startsWith(base+'/'))transfers.push(e.encodedDataLength)});page.on('pageerror',e=>errors.push(String(e)));
   await page.addInitScript(()=>{const obs=new MutationObserver(()=>{if(!window.__menuAt&&document.querySelector('[data-action=solo]'))window.__menuAt=performance.now()});obs.observe(document,{subtree:true,childList:true})});
   await page.goto(base+'/nested/deep/html5/index.html');await action(page.mainFrame(),'solo').waitFor();const time=await page.evaluate(()=>({interactiveMs:window.__menuAt,paintMs:performance.getEntriesByName('first-contentful-paint')[0]?.startTime??null,encodedBodyBytes:performance.getEntriesByType('navigation')[0]?.encodedBodySize,transferBytes:performance.getEntriesByType('navigation')[0]?.transferSize}));
   cold.push({...time,wireBytes:transfers.reduce((a,b)=>a+b,0),mbps:4,latencyMs:80});await ctx.close()
  }
  for(const v of [{w:907,h:510,dpr:1,cpu:1,touch:false},{w:390,h:844,dpr:2,cpu:1,touch:true},{w:800,h:450,dpr:1,cpu:4,touch:false}]){
   const ctx=await browser.newContext({viewport:{width:v.w,height:v.h},deviceScaleFactor:v.dpr,isMobile:v.touch,hasTouch:v.touch}),page=await ctx.newPage(),cdp=await ctx.newCDPSession(page);await route(ctx,'html5','none');await cdp.send('Emulation.setCPUThrottlingRate',{rate:v.cpu});page.on('pageerror',e=>errors.push(String(e)));
   await page.addInitScript(()=>{const rr=requestAnimationFrame.bind(window);window.__frames=[];window.__inputSamples=[];let inputAt=null;window.addEventListener('keydown',e=>{if(!e.repeat&&/^Arrow/.test(e.code))inputAt=performance.now()},true);window.addEventListener('pointerdown',e=>{if(e.target.id==='screen')inputAt=performance.now()},true);window.requestAnimationFrame=fn=>rr(t=>{if(fn.name!=='loop')return fn(t);const start=performance.now();try{return fn(t)}finally{const end=performance.now();__frames.push([t,end-start]);if(inputAt!==null){__inputSamples.push(end-inputAt);inputAt=null}}})});
   await page.goto(base+'/nested/deep/html5/index.html');await action(page.mainFrame(),'solo').click();await action(page.mainFrame(),'pause').waitFor();
   const c=await page.locator('#screen').boundingBox();if(v.touch)await page.touchscreen.tap(c.x+c.width*.69,c.y+c.height*.40);else await page.mouse.click(c.x+c.width*.69,c.y+c.height*.40);await page.waitForTimeout(200);await page.evaluate(()=>{__frames.length=0;__inputSamples.length=0});
   const heap0=await cdp.send('Runtime.getHeapUsage');
   for(let j=0;j<12;j++){if(v.touch){const a=j*Math.PI/6;await page.touchscreen.tap(c.x+c.width*(.5+.18*Math.cos(a)),c.y+c.height*(.5+.18*Math.sin(a)));await page.waitForTimeout(200)}else{const k=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'][j%4];await page.keyboard.down(k);await page.waitForTimeout(160);await page.keyboard.up(k);await page.waitForTimeout(40)}}
   const heap1=await cdp.send('Runtime.getHeapUsage');
   const {frames,inputs}=await page.evaluate(()=>({frames:__frames,inputs:__inputSamples})),gaps=frames.slice(1).map((a,i)=>a[0]-frames[i][0]),work=frames.map(a=>a[1]);assert.ok(frames.length>4,'game animation frames absent');
   active.push({...v,samples:gaps.length,meanRafHz:round(1000*gaps.length/gaps.reduce((a,b)=>a+b,0)),p95FrameGapMs:round(quant(gaps,.95)),worstGapMs:round(Math.max(...gaps)),callbackP95Ms:round(quant(work,.95)),inputSamples:inputs.length,inputToNextCallbackP95Ms:inputs.length?round(quant(inputs,.95)):null,heapStart:heap0.usedSize,heapEnd:heap1.usedSize});await ctx.close()
  }
 }
 assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
 const out={date:new Date().toISOString(),chromium:browser.version(),fixture:process.argv.includes('--zip')?'local delivery ZIPs extracted into fresh temporary directory':'isolated build folders',tested,runs,cold,active,pageErrors:errors,unapprovedRemoteRequests:unexpected,limitations:'Local Chromium headless, desktop and touch emulation. SDK mocked or blocked. Hidden/visibility events deliberately simulated. Shared Linux and software renderer; CDP network/CPU throttle not physical devices or live portal. FPS refers to real game requestAnimationFrame callbacks, not display hardware; memory is a short snapshot, not leak proof.'};
 await fs.mkdir(TEST_DIR,{recursive:true});await fs.writeFile(p.join(TEST_DIR,process.argv.includes('--perf-only')?'platform-performance.json':'platform-browser.json'),JSON.stringify(out,null,2)+'\n');
 console.log(JSON.stringify({scenarios:runs.length,cold,active,pageErrors:errors.length,unexpected:unexpected.length},null,2))
}finally{await browser.close();await new Promise(r=>server.close(r));await fs.rm(temp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exit(1)});
