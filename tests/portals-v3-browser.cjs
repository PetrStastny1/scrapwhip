/* Each local release ZIP is extracted and its actual binary HTML is used inside
   a nested iframe. Only vendor SDK responses are mocked; no vendor contacted. */
const fs=require('node:fs/promises'),p=require('node:path'),os=require('node:os'),http=require('node:http'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url'),{createHash}=require('node:crypto'),{chromium}=require('playwright');
const root=p.resolve(__dirname,'..'),D=p.resolve(process.env.SCRAP_DELIVERY_DIR||p.join(root,'delivery-v3')),E=p.join(root,'docs/evidence-v3');
const URLS={poki:'https://game-cdn.poki.com/scripts/v2/poki-sdk.js',cg:'https://sdk.crazygames.com/crazygames-sdk-v3.js'};
const poki="globalThis.log=[];globalThis.PokiSDK={init:async()=>log.push('init'),gameLoadingFinished:()=>log.push('loaded'),gameplayStart:()=>log.push('start'),gameplayStop:()=>log.push('stop'),commercialBreak:async f=>{f();log.push('mid')},rewardedBreak:async f=>{f();log.push('reward');return false}}";
const cg="globalThis.log=[];let user='guest';globalThis.CrazyGames={SDK:{environment:'local',init:async()=>log.push('init'),game:{settings:{muteAudio:false},addSettingsChangeListener:f=>globalThis.settingsCallback=f,loadingStart:()=>log.push('load'),loadingStop:()=>log.push('loaded'),gameplayStart:()=>log.push('start'),gameplayStop:()=>log.push('stop')},user:{systemInfo:{locale:'cs-CZ'},addAuthListener:f=>{globalThis.switchAccount=x=>{user=x;f()}}},data:{getItem:k=>localStorage.getItem('mock.'+user+'.'+k),setItem:(k,v)=>localStorage.setItem('mock.'+user+'.'+k,v)},ad:{requestAd:(kind,c)=>{log.push('ad:'+kind);c.adStarted();setTimeout(()=>c.adFinished(),60)}}}}";
const archive={'html5':'Web','itch':'Itch','crazygames-basic':'CrazyGames-Basic','crazygames-full':'CrazyGames-Full','poki':'Poki','gamedistribution-test-only':'GameDistribution-TEST-ONLY'};
async function main(){
 const temp=await fs.mkdtemp(p.join(os.tmpdir(),'sw3-portal-zip-')),map={offline:p.join(D,'Scrapwhip-3.0.html')};
 for(const [ed,label] of Object.entries(archive)){const dir=p.join(temp,ed);execFileSync('python3',['-m','zipfile','-e',p.join(D,'Scrapwhip-3.0-'+label+'.zip'),dir]);map[ed]=p.join(dir,'index.html')}
 const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://127.0.0.1');if(u.pathname==='/frame'){const e=u.searchParams.get('ed');if(!(e in map))throw 0;res.writeHead(200,{'content-type':'text/html; charset=utf-8'});return res.end('<meta name="viewport" content="width=device-width, initial-scale=1"><style>*{box-sizing:border-box}body{margin:0}iframe{display:block;width:100vw;height:calc(100dvh - 33px);border:0}</style><button id="outside" style="height:33px">Outside game</button><iframe src="/subdir/games/'+e+'/index.html"></iframe>')}
  const m=u.pathname.match(/^\/subdir\/games\/([\w-]+)\/index.html$/);if(!m||!(m[1] in map))throw 0;const b=await fs.readFile(map[m[1]]);res.writeHead(200,{'content-type':'text/html; charset=utf-8','content-length':b.length,'cache-control':'no-store'});res.end(b)
 }catch{res.writeHead(404);res.end()}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const options={headless:true,args:['--disable-dev-shm-usage']};if(process.env.SCRAP_CHROMIUM)options.executablePath=process.env.SCRAP_CHROMIUM;let b;
 try{b=await chromium.launch(options);const results=[],runs=[...Object.keys(map).map(ed=>({ed,mode:'normal'})),{ed:'poki',mode:'blocked'},{ed:'crazygames-full',mode:'blocked'},{ed:'html5',mode:'storage-denied'}];
 for(const {ed,mode} of runs){
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,locale:'en-US',reducedMotion:'reduce'}),page=await c.newPage();page.setDefaultTimeout(7500);let frame,remote=[],unexpected=[],errors=[],seenConsole=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')seenConsole.push({text:m.text(),url:m.location().url||''})});
  const expected=ed==='poki'?URLS.poki:ed.startsWith('crazygames-')?URLS.cg:null;
  await c.route(/^https?:\/\//,route=>{const url=route.request().url();if(url.startsWith(base+'/'))return route.continue();if(url===expected){remote.push(url);return mode==='blocked'?route.abort('blockedbyclient'):route.fulfill({contentType:'text/javascript',body:ed==='poki'?poki:cg})}unexpected.push(url);return route.abort()});
  try{if(mode==='storage-denied')await c.addInitScript(()=>{for(const n of ['getItem','setItem'])Object.defineProperty(Storage.prototype,n,{value(){throw new DOMException('Denied','SecurityError')}})});
   await page.goto(ed==='offline'?pathToFileURL(map[ed]).href:base+'/frame?ed='+ed);frame=ed==='offline'?page.mainFrame():page.frames().find(f=>f!==page.mainFrame());const btn=k=>frame.locator('[data-action="'+k+'"]').first(),screen=()=>frame.locator('#ui').getAttribute('data-screen'),wait=s=>frame.waitForFunction(x=>document.querySelector('#ui')?.dataset.screen===x,s);
   await wait('home');assert.equal(await frame.locator('html').getAttribute('data-edition'),ed);await btn('music').tap();await btn('music').tap();await btn('solo').tap();await wait('ready');await frame.locator('#screen').tap({position:{x:170,y:380}});await wait('run');
   if(ed!=='offline'){await page.locator('#outside').click();assert.equal(await screen(),'run','visible focus loss must not pause');await frame.locator('#screen').tap({position:{x:170,y:380}})}
   await btn('pause').tap();await wait('pause');await btn('resume').tap();await wait('run');
   await frame.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});await wait('pause');await frame.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});assert.equal(await screen(),'pause');
   await btn('home').tap();await wait('home');const log=await frame.evaluate(()=>globalThis.log||[]);
   if(expected&&mode==='normal'){assert.equal(log.filter(v=>v==='init').length,1);assert.deepEqual(log.filter(x=>['start','stop'].includes(x)),['start','stop','start','stop']);assert(!log.some(x=>x.startsWith('ad:')))}
   let account=null;
   if(ed.startsWith('crazygames-')&&mode==='normal'){
    const initial=await frame.locator('html').getAttribute('lang');assert.equal(initial,'cs');await btn('lang').tap();
    const before=await frame.locator('html').getAttribute('lang');assert.equal(before,'en');
    await frame.evaluate(()=>globalThis.switchAccount('second'));await wait('home');
    const changed=await frame.evaluate(()=>JSON.parse(localStorage.getItem('mock.guest.scrapwhip.foundry.v3')||'null'));
    assert.equal(changed.cs,false);await frame.evaluate(()=>globalThis.switchAccount('guest'));await wait('home');assert.equal(await frame.locator('html').getAttribute('lang'),'en');account='guest/account switch and guest preference retained'
   }
   const consoleErrors=seenConsole.filter(x=>!(mode==='blocked'&&x.url===expected&&/ERR_BLOCKED_BY_CLIENT/.test(x.text)));assert.deepEqual(consoleErrors,[],'unexpected browser console errors');assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);assert.equal(remote.length,expected?1:0);
   const html=await fs.readFile(map[ed]);const row={edition:ed,mode,sha256:createHash('sha256').update(html).digest('hex'),bytes:html.length,requests:remote,log,account,uncaughtErrors:errors,consoleErrors:seenConsole,status:'PASS'};results.push(row);console.log('PASS',ed,mode)
  }catch(e){let snap={};try{snap={screen:await frame?.locator('#ui').getAttribute('data-screen',{timeout:500}),buttons:await frame?.locator('button').evaluateAll(a=>a.map(b=>b.dataset.action))}}catch{};results.push({edition:ed,mode,status:'FAIL',errors,reason:String(e).slice(0,800),snapshot:snap});console.log('FAIL',ed,mode,JSON.stringify(results.at(-1)))}finally{await c.close()}
 }
 await fs.mkdir(E,{recursive:true});await fs.writeFile(p.join(E,'portal-packages.json'),JSON.stringify({date:new Date().toISOString(),browser:b.version(),methods:'Offline file or extracted ZIP entry in nested local iframe; synthetic hidden events; desktop Linux Chromium mobile emulation. SDKs locally mocked or blocked, no external traffic, no physical iPhone.',results},null,2)+'\n');if(results.some(r=>r.status!=='PASS'))process.exitCode=1;
 }finally{await b?.close();await new Promise(r=>server.close(r));await fs.rm(temp,{recursive:true,force:true})}
}
main().catch(e=>{console.error(e);process.exit(1)});
