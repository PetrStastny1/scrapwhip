/* Genuine wall-clock soak of the exact offline HTML, no game-state hooks.
 * CPU/GPU process memory is not all game heap; keep those measures separate. */
const {chromium}=require('playwright'),fs=require('node:fs/promises'),p=require('node:path'),{pathToFileURL}=require('node:url'),{createHash}=require('node:crypto'),assert=require('node:assert/strict');
const root=p.resolve(__dirname,'..'),wait=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){
 const file=p.resolve(process.argv[2]||p.join(root,'dist/index.html')),duration=Number(process.env.SCRAP_SOAK_SECONDS||120),html=await fs.readFile(file),opts={headless:true,args:['--disable-dev-shm-usage']};if(process.env.SCRAP_CHROMIUM)opts.executablePath=process.env.SCRAP_CHROMIUM;
 const b=await chromium.launch(opts);try {
 const c=await b.newContext({viewport:{width:800,height:450},deviceScaleFactor:1}),page=await c.newPage(),cdp=await c.newCDPSession(page),system=await b.newBrowserCDPSession();page.setDefaultTimeout(2500);let errors=[],requests=[],samples=[],inputs=0,steps=0,restarts=0,manualCycles=0,checkpoint=0;
 page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('request',req=>{if(/^https?:\/\//.test(req.url()))requests.push(req.url())});
 await cdp.send('HeapProfiler.enable');await page.goto(pathToFileURL(file).href);const screen=()=>page.locator('#ui').getAttribute('data-screen'),btn=n=>page.locator('[data-action="'+n+'"]').first(),drive=()=>page.locator('#screen').click({position:{x:400,y:260}});await btn('solo').click();await drive();const t=Date.now();
 while(Date.now()-t<duration*1000){const s=await screen();
 if(s==='run'){if(steps>0&&steps%21===0){await btn('pause').click();await btn('resume').click();manualCycles++}
 const key=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','ArrowUp'][steps%8];await page.keyboard.down(key);if(steps%9===0)await page.keyboard.press('Space');await wait(250);await page.keyboard.up(key);await wait(90);inputs++;steps++}
 else if(s==='end'){await btn('retry').click();restarts++}
 else if(s==='ready'){await drive()}
 else if(s==='shop'){await page.locator('[data-action^=perk]').first().click()}
 else if(s==='pause'){throw Error('spontaneous pause')}
 else{throw Error('unexpected state '+s)}
 if(Date.now()-t>=checkpoint){await cdp.send('HeapProfiler.collectGarbage');const mem=await cdp.send('Runtime.getHeapUsage');const procs=await system.send('SystemInfo.getProcessInfo');let rssKB=0,reported=0;for(const x of procs.processInfo.filter(x=>x.type==='renderer')){try{const stat=await fs.readFile('/proc/'+x.id+'/status','utf8');const r=stat.match(/^VmRSS:\s+(\d+) kB/m);if(r){rssKB+=+r[1];reported++}}catch{}}
 samples.push({wallSec:Math.round((Date.now()-t)/1000),state:s,heapGCBytes:mem.usedSize,backingStorageBytes:mem.backingStorageSize||null,allRendererRSSBytes:reported?rssKB*1024:null});checkpoint+=10000}
 }
 assert(inputs>15);assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);const out={date:new Date().toISOString(),browser:b.version(),sha256:createHash('sha256').update(html).digest('hex'),wallSeconds:Math.round((Date.now()-t)/1000),inputs,manualCycles,restarts,errors,unexpectedNetwork:requests,samples,method:'Exact file, real-time desktop Chromium/Linux 800x450 DPR1, ordinary key/DOM inputs, forced-GC JS heap plus CDP renderer process RSS under Linux. No game-state override. A finite sample is not a leak proof, physical hardware test or multi-hour soak.'};await fs.mkdir(p.join(root,'docs/evidence-v3'),{recursive:true});await fs.writeFile(p.join(root,'docs/evidence-v3','stability.json'),JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify(out));}finally{await b.close()}
}main().catch(e=>{console.error(e);process.exit(1)});
