/* Local HTTP measured bytes & time, Linux software Chromium. No physical
 * devices and no claim of photon latency. No production instrumentation. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{performance:clock}=require('node:perf_hooks'),{chromium}=require('playwright');
const D=path.resolve(__dirname,'..'),file=path.resolve(process.argv[2]||D+'/dist/index.html'),ev=process.env.QA_OUT||D+'/evidence/qa-v3/perf';
const data=fs.readFileSync(file),sha=require('crypto').createHash('sha256').update(data).digest('hex'),opts={executablePath:process.env.QA_CHROME||(fs.existsSync('/tmp/sw3-browser/chrome-headless-shell-linux64/chrome-headless-shell')?'/tmp/sw3-browser/chrome-headless-shell-linux64/chrome-headless-shell':undefined),args:['--disable-gpu','--disable-dev-shm-usage']};
const server=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store','content-length':data.length});r.end(data)});
const nap=ms=>new Promise(r=>setTimeout(r,ms)),round=n=>+n.toFixed(2),perc=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*p))];
async function trial(b,base,w,h,dpr,slow=1){const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dpr,hasTouch:w<h,isMobile:w<h,locale:'en-US'}),p=await c.newPage(),client=await c.newCDPSession(p);let errors=[],wire=0;
 p.on('pageerror',e=>errors.push(String(e)));client.on('Network.loadingFinished',e=>wire+=e.encodedDataLength);
 await client.send('Network.enable');await client.send('Performance.enable');await client.send('Network.emulateNetworkConditions',{offline:false,latency:80,downloadThroughput:500000,uploadThroughput:500000});await client.send('Emulation.setCPUThrottlingRate',{rate:slow});
 await p.addInitScript(()=>{window.__perf={t:[],inputs:[],active:false};const at=window.__perf;let last=0;
 const fr=t=>{if(at.active&&last)at.t.push(t-last);last=t;requestAnimationFrame(fr)};requestAnimationFrame(fr);
 for(const k of ['pointerdown','pointermove','keydown'])addEventListener(k,e=>{if(at.active&&e.isTrusted){const since=performance.now();requestAnimationFrame(()=>at.inputs.push(performance.now()-since))}},true);
 });
 const start=clock.now();await p.goto(base);await p.locator('[data-action=solo]').waitFor();const ready=round(clock.now()-start);let wireAtReady=wire;
 await p.locator('[data-action=solo]').click();await p.keyboard.down('ArrowDown');await p.locator('#ui[data-screen=run]').waitFor();await client.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});await nap(450);
 await p.evaluate(()=>{__perf.active=true});let last='ArrowDown',j=0;const keys=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'],t0=clock.now();
 while(clock.now()-t0<8500){await p.keyboard.up(last);last=keys[j++%4];await p.keyboard.down(last);await nap(150)}
 await p.keyboard.up(last);const sample=await p.evaluate(()=>{__perf.active=false;return {gaps:__perf.t,inputs:__perf.inputs,screen:document.querySelector('#ui').dataset.screen}});
 const readHeap=async()=>{await client.send('HeapProfiler.collectGarbage');const r=await client.send('Performance.getMetrics');return Object.fromEntries(r.metrics.map(x=>[x.name,x.value]))};
 const memory=[];for(let i=0;i<5;i++){
  const screen=await p.locator('#ui').getAttribute('data-screen');if(screen==='run'||screen==='ready')await p.locator('[data-action=pause]').click();
  if(await p.locator('[data-action=home]').count())await p.locator('[data-action=home]').first().click();await p.locator('[data-action=solo]').waitFor();const met=await readHeap();memory.push({heapMiB:round(met.JSHeapUsedSize/1048576),nodes:met.Nodes,listeners:met.JSEventListeners});await p.locator('[data-action=solo]').click();await p.keyboard.press('ArrowRight');await nap(100);
 }
 await c.close();
 return {w,h,dpr,cpuThrottle:slow,readyMs4Mbps80ms:ready,rawFileBytes:data.length,wireBytesAtReady:wireAtReady,timing:{wallMs:round(clock.now()-t0),frames:sample.gaps.length,durationMs:round(sample.gaps.reduce((a,b)=>a+b,0)),meanHz:round(1000*sample.gaps.length/sample.gaps.reduce((a,b)=>a+b,0)),p95FrameMs:round(perc(sample.gaps,.95)),worstFrameMs:round(Math.max(...sample.gaps)),samples:sample.inputs.length,inputToNextCallbackP95Ms:round(perc(sample.inputs,.95)),inputWorstMs:round(Math.max(...sample.inputs)),endState:sample.screen},memoryAfterForcedGC:memory,errors};
}
(async()=>{fs.mkdirSync(ev,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch(opts),rows=[];try{for(const t of [[1280,720,1,1],[390,844,2,1],[390,844,2,4]]){const r=await trial(b,'http://127.0.0.1:'+server.address().port+'/nested/deep/index.html',...t);rows.push(r);console.log(JSON.stringify(r));}}finally{await b.close();server.close();fs.writeFileSync(ev+'/performance.json',JSON.stringify({fileSHA256:sha,browser:'Chromium Linux software rendering, no physical device',method:'No cache or gzip, 500000 bytes/s and 80ms emulated, rAF intervals while steering, trusted keys to next callback, not pixel latency; 5 restart cycles/forced GC samples cannot establish absence of long term leakage.',rows},null,2))}})().catch(e=>{console.error(e);process.exit(1)});
