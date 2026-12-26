/* Private headless browser check — inputs go through the public HUD/canvas.
 * Optional observer reads existing application state. It cannot change the run.
 * Real browser engines on Linux; NOT measurements from a phone. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),assert=require('node:assert/strict');
const pw=require('playwright');
const root=path.resolve(__dirname,'..'),args=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')));
const src=path.resolve(args.file||path.join(root,'dist/index.html')),folder=path.resolve(args.out||path.join(root,'evidence/qa-v3/browser'));
fs.mkdirSync(folder,{recursive:true});
const observer=()=>{const p=game?.cars?.[0],b=p?.balls?.[0];return {state,mode:game?.mode,clock:game?.clock,wave:game?.wave,hits:game?.hits,
 hp:p?.hp,energy:p?.energy??0,tension:p?.tension??0,x:p?.x,y:p?.y,ball:b&&{x:b.x,y:b.y,vx:b.vx,vy:b.vy},save:typeof save==='undefined'?null:save.skin,stopped:typeof stopped==='undefined'?null:stopped,
 ins:typeof sticks==='undefined'?null:sticks.size,keyboard:typeof keys==='undefined'?null:keys.size,hidden:document.hidden,
 map:game?.map,foes:game?.foes?.length,detached:!document.querySelector('[data-screen]')?.isConnected}};
const source=fs.readFileSync(src,'utf8');let tag='boot();',ix=source.lastIndexOf(tag);assert(ix>=0,'boot missing in built game');const body=source.slice(0,ix)+'window.__swQA='+observer.toString()+';'+source.slice(ix);
const server=http.createServer((req,res)=>{if(req.url==='/fixture'){res.setHeader('content-type','text/html');res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0}button{height:44px;width:100%}iframe{display:block;width:100vw;height:calc(100dvh - 44px);border:0}</style><button id=p>Browser container focus</button><iframe src="/child/deep/index.html"></iframe>');return;}res.setHeader('content-type','text/html; charset=utf-8');res.end(body)});
const engines={
 chromium:{executablePath:process.env.QA_CHROME||(fs.existsSync('/tmp/sw3-browser/chrome-headless-shell-linux64/chrome-headless-shell')?'/tmp/sw3-browser/chrome-headless-shell-linux64/chrome-headless-shell':undefined),args:['--disable-dev-shm-usage','--disable-gpu']},
 firefox:{executablePath:process.env.QA_FIREFOX||(fs.existsSync('/tmp/scrapwhip-pw/firefox-1538/firefox/firefox')?'/tmp/scrapwhip-pw/firefox-1538/firefox/firefox':undefined),env:{...process.env,HOME:'/tmp/sw3-fxhome',XDG_RUNTIME_DIR:'/tmp/sw3-fxhome/run',XDG_CACHE_HOME:'/tmp/sw3-fxhome/cache',XDG_CONFIG_HOME:'/tmp/sw3-fxhome/config',GDK_BACKEND:'x11',MOZ_HEADLESS_WIDTH:'900',MOZ_HEADLESS_HEIGHT:'600',MOZ_HEADLESS:'1',MOZ_WEBRENDER:'0',MOZ_DISABLE_CONTENT_SANDBOX:'1',MOZ_DISABLE_RDD_SANDBOX:'1',MOZ_DISABLE_GMP_SANDBOX:'1',LIBGL_ALWAYS_SOFTWARE:'1'}},
 webkit:{executablePath:process.env.QA_WEBKIT||(fs.existsSync('/tmp/scrapwhip-pw/webkit-2336/pw_run.sh')?'/tmp/scrapwhip-pw/webkit-2336/pw_run.sh':undefined),env:{...process.env,WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS:'1'}}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function go(eng,fixture){
 const b=await pw[eng].launch({headless:true,timeout:30000,...engines[eng]}),result={engine:eng,version:b.version(),fixture,errors:[],externalRequests:[],checks:{},exceptions:[]};
 const touch=eng!=='firefox',width=touch?390:1100,height=touch?844:630;
 const ctx=await b.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:touch?2:1,locale:'en-US',reducedMotion:'reduce'}),p=await ctx.newPage();p.setDefaultTimeout(8000);
 const base='http://127.0.0.1:'+server.address().port;
 p.on('pageerror',err=>result.errors.push(String(err)));p.on('request',req=>{if(/^https?:/.test(req.url())&&!req.url().startsWith(base))result.externalRequests.push(req.url())});
 try {
 await p.goto(base+(fixture?'/fixture':'/nested/deep/index.html'));const f=fixture?(await p.locator('iframe').elementHandle()).contentFrame():p;const fr=await f;
 const snap=()=>fr.evaluate(()=>__swQA()),aft=(s)=>fr.waitForFunction(s=>window.__swQA?.().state===s,s,{polling:70,timeout:10000});
 const loc=k=>fr.locator('[data-action="'+k+'"]').first(),tap=async(k)=>{const a=loc(k);await a.scrollIntoViewIfNeeded();return touch?a.tap():a.click()};
 await aft('home');
 const actions=await fr.locator('button[data-action]:visible').evaluateAll(ns=>ns.map(n=>n.dataset.action));result.home=actions;
 result.checks.home=actions.length>0;
 const pre=fixture?'frame-':'';
 await p.screenshot({path:path.join(folder,pre+eng+'-home.png')});
 const mode=actions.includes('solo')?'solo':actions.find(k=>/endless|survival/.test(k))||'solo';await tap(mode);await aft('ready');
 const r=await fr.locator('#screen').boundingBox(),cx=r.x+r.width*.5,cy=r.y+r.height*.54;
 if(touch)await p.touchscreen.tap(cx,cy);else await p.mouse.click(cx,cy);await aft('run');
 const t0=await snap();await sleep(450);
 if(fixture){
  await p.locator('#p').click();const q=await snap();result.checks.visibleBlurDidNotPause=q.state==='run'&&q.hidden===false;
  if(q.state==='pause'){await tap('resume');await aft('run')}
 }
 await tap('pause');await aft('pause');let q=await snap();await sleep(160);result.checks.pauseActuallyFreezes=(await snap()).clock===q.clock;
 await tap('resume');await aft('run');
 await p.keyboard.down('ArrowLeft');await sleep(400);await p.keyboard.up('ArrowLeft');const moved=await snap();result.checks.arrowDrive=Math.hypot(moved.x-t0.x,moved.y-t0.y)>1;
 if(eng==='chromium'&&touch){
  const cdp=await ctx.newCDPSession(p),ev=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y])=>({x,y,id:9}))});
  let s=await snap();await ev('touchStart',[[cx,cy]]);await ev('touchMove',[[cx+r.width*.2,cy+r.height*.12]]);await sleep(250);
  const mid=await snap();await fr.evaluate(()=>window.dispatchEvent(new FocusEvent('blur')));await sleep(120);const blur=await snap();
  await ev('touchEnd',[]);result.checks.liveTouchSurvivesVisibleBlur=mid.ins===1&&blur.ins===1&&blur.state==='run'&&(await snap()).ins===0;
  result.touchDistance=+Math.hypot(blur.x-s.x,blur.y-s.y).toFixed(2);result.checks.touchDrives=result.touchDistance>1;
 }
 await p.screenshot({path:path.join(folder,pre+eng+'-drive.png')});
 await fr.evaluate(()=>{window.dispatchEvent(new PageTransitionEvent('pagehide'))});await aft('pause');await fr.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow')));result.checks.pagehideRequiresDeliberateResume=(await snap()).state==='pause';await tap('resume');await aft('run');
 await p.setViewportSize({width:touch?844:800,height:touch?390:450});await sleep(130);result.checks.orientationKeepsRun=(await snap()).state==='run';await tap('pause');await aft('pause');const paused=await snap();result.final=paused;
 const bounds=await fr.locator('button:visible').evaluateAll(ns=>ns.map(n=>{const r=n.getBoundingClientRect();return {k:n.dataset.action,x:r.x,y:r.y,w:r.width,h:r.height,off:r.x<-.5||r.y<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5};}));
 result.visibleButtons=bounds;result.checks.pauseButtonsInBounds=bounds.every(x=>!x.off);await p.screenshot({path:path.join(folder,pre+eng+'-pause-landscape.png')});
 await tap('home');await aft('home');await tap('daily');await aft('ready');result.checks.daily=(await snap()).mode==='daily';
 if(!fixture){await p.reload();await aft('home');await tap('duel');await aft('ready');result.checks.duel=(await snap()).mode==='duel';}
 }catch(e){result.exceptions.push(e.stack?.split('\n').slice(0,5).join('\n')||String(e));await p.screenshot({path:path.join(folder,(fixture?'frame-':'')+eng+'-failure.png'),timeout:2500}).catch(()=>{});}
 finally{await ctx.close();await b.close()}
 result.pass=!result.errors.length&&!result.externalRequests.length&&!result.exceptions.length&&Object.values(result.checks).every(Boolean);
 return result;
}
(async()=>{for(const sub of ['run','config','cache'])fs.mkdirSync('/tmp/sw3-fxhome/'+sub,{recursive:true,mode:0o700});await new Promise(r=>server.listen(0,'127.0.0.1',r));const all=[];
 try{for(const engine of (args.engines||'chromium,firefox,webkit').split(','))for(const fixture of (args.fixture==='1'?[true]:args.fixture==='0'?[false]:engine==='chromium'?[false,true]:[false])){
 try{const r=await go(engine,fixture);all.push(r);console.log(JSON.stringify({engine,fixture,pass:r.pass,checks:r.checks,exceptions:r.exceptions,errors:r.errors}));}catch(e){console.error(String(e));all.push({engine,fixture,pass:false,error:String(e)})};}}
 finally{server.close();fs.writeFileSync(path.join(folder,'browser-report.json'),JSON.stringify(all,null,2)+'\n');if(all.some(r=>!r.pass))process.exitCode=1;}
})()
