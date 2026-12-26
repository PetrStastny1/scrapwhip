/* Capture true screenshots from an unchanged game build; only storage is seeded for
  unlocked district access, not claims about playthrough results. All driving via
  input events. No screen overlays added. Re-run against a specified index.html. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const D=path.join(__dirname,'..'),file=path.resolve(process.argv[2]||path.join(D,'dist/index.html')),out=path.join(D,'evidence/art-v3');
(async()=>{fs.mkdirSync(out,{recursive:true});const buf=fs.readFileSync(file),s=http.createServer((q,r)=>{r.writeHead(200,{'Content-Type':'text/html'});r.end(buf)});await new Promise(r=>s.listen(0,'127.0.0.1',r));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--disable-dev-shm-usage']});
const errors=[],samples=[];try{
for(const mode of ['desktop','portrait']){
const mobile=mode==='portrait',cfg=mobile?{width:390,height:844}:{width:1000,height:620},ctx=await b.newContext({viewport:cfg,hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,locale:mobile?'cs-CZ':'en-US',reducedMotion:'reduce'}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(7500);
await p.addInitScript(()=>{if(!localStorage.getItem('scrapwhip.foundry.v3')){const records={};for(let w=1;w<=10;w++)for(let n=1;n<=10;n++)records['W'+String(w).padStart(2,'0')+'-'+String(n).padStart(2,'0')]={stars:1,score:400,ms:24000};
 localStorage.setItem('scrapwhip.foundry.v3',JSON.stringify({version:3,serial:3,nuts:10000,vehicles:['yellowjacket'],records,cs:navigator.language.startsWith('cs'),reduce:true}));}});
const act=k=>p.locator('[data-action="'+k+'"]').first().click(),screen=()=>p.locator('#ui').getAttribute('data-screen'),url='http://127.0.0.1:'+s.address().port;
for(const world of (mobile?[0,5,8,9]:[0,1,2,3,4,5,6,7,8,9])){await p.goto(url);await act('map');await act('world:'+world);const id='W'+String(world+1).padStart(2,'0')+'-03';await act('contract:'+id);await p.waitForFunction(()=>document.querySelector('#ui')?.dataset.screen==='ready');
if(mobile){await p.touchscreen.tap(cfg.width*.42,cfg.height*.54);const cd=await ctx.newCDPSession(p);await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cfg.width*.53,y:cfg.height*.55}]});await cd.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cfg.width*.72,y:cfg.height*.44}]});await p.waitForTimeout(330);await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cd.detach()}
else{await p.keyboard.down('ArrowRight');await p.waitForTimeout(380);await p.keyboard.up('ArrowRight');await p.keyboard.down('ArrowUp');await p.waitForTimeout(340);await p.keyboard.up('ArrowUp')}
await p.waitForTimeout(85);assert.equal(await screen(),'run');const name='play-'+mode+'-'+String(world+1).padStart(2,'0')+'.jpg';await p.screenshot({path:path.join(out,name),type:'jpeg',quality:90});samples.push({world:world+1,id,mode,name,state:await screen()})}
await p.goto(url);await act('garage');await p.waitForTimeout(230);await p.screenshot({path:path.join(out,'garage-'+mode+'.jpg'),type:'jpeg',quality:88});await ctx.close();
}
const f=path.join(out,'screenshots-report.json');fs.writeFileSync(f,JSON.stringify({artifact:require('node:crypto').createHash('sha256').update(buf).digest('hex'),browser:b.version(),notes:'Actual client and controls. Local unlocked test save used only to select worlds. Emulation, not physical hardware.',errors,samples},null,2));assert.equal(errors.length,0);console.log('PASS',samples.length,'real browser campaign screenshots + 2 garage captures. Runtime errors:',errors.length);
}finally{await b.close();s.close()}})().catch(e=>{console.error(e);process.exit(1)});
