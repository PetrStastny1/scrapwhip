/* Capture ACTUAL rendered gameplay, no redraws, play-speed changes, voiceover,
 * external assets or injected commands. The sole injected function READS
 * current game/camera state to guide a real keyboard/mouse automatic player.
 * The world-gallery browser uses a QA-only unlocked local save, not a claim
 * that a human has organically completed the campaign. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),{execFileSync}=require('node:child_process'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const {driver}=require('./qa-v3-strategies.cjs');
const D=path.resolve(__dirname,'..'),args=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')));
const src=path.resolve(args.file||D+'/dist/index.html'),dst=path.resolve(args.out||D+'/evidence/qa-v3/media');fs.mkdirSync(dst,{recursive:true});
const ig=()=>{const p=game?.cars?.[0],b=p?.balls?.[0];return {state,cam:scene.pose(),W,H,Y:A.Y,clock:game?.clock||0,mode:game?.mode,world:game?.contract?.level?.world,contract:game?.contract?.id,wave:game?.wave,score:game?.score,hits:game?.hits,
 limitX:game?.limitX,limitY:game?.limitY,foes:game?.foes?.map(({id,x,y,vx,vy,r,dead})=>({id,x,y,vx,vy,r,dead})),mines:game?.mines?.map(({x,y,r,t})=>({x,y,r,t})),
 cars:p?[{x:p.x,y:p.y,vx:p.vx,vy:p.vy,r:p.r,reach:p.reach,br:p.br,charge:p.charge,energy:p.energy,tension:p.tension,balls:b?[{x:b.x,y:b.y}]:[]}]:[],goals:game?.contract?Campaign.targets(game).map(g=>({x:g.x,y:g.y,k:g.kind})):[]}};
const raw=fs.readFileSync(src,'utf8'),place=raw.lastIndexOf('boot();');assert(place>=0);const html=raw.slice(0,place)+'globalThis.__shot='+ig.toString()+';'+raw.slice(place);
const server=http.createServer((req,res)=>{res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end(html)});
const opts={executablePath:process.env.QA_CHROME||(fs.existsSync('/tmp/sw3-browser/chrome-headless-shell-linux64/chrome-headless-shell')?'/tmp/sw3-browser/chrome-headless-shell-linux64/chrome-headless-shell':undefined),args:['--disable-dev-shm-usage','--disable-gpu']};
const nap=t=>new Promise(r=>setTimeout(r,t));const engine=async()=>chromium.launch(opts);
function fixture(){
 const records={};for(let w=1;w<=10;w++)for(let n=1;n<=10;n++)records['W'+String(w).padStart(2,'0')+'-'+String(n).padStart(2,'0')]={stars:1,score:1,ms:60000};
 localStorage.setItem('scrapwhip.foundry.v3',JSON.stringify({version:3,serial:1,records,vehicles:[],nuts:0,cs:false,sound:false,music:false,reduce:false}));
}
async function context(b,w,h,unlocked=false){
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,locale:'en-US',reducedMotion:'no-preference',hasTouch:w<h,isMobile:w<h});
 if(unlocked)await c.addInitScript(fixture);else await c.addInitScript(()=>localStorage.setItem('scrapwhip.aim.v1',JSON.stringify({cs:false,sound:false,music:false})));
 const p=await c.newPage(),errors=[];p.setDefaultTimeout(7500);p.on('pageerror',e=>errors.push(String(e)));
 await p.goto('http://127.0.0.1:'+server.address().port+'/capture/index.html');await p.locator('[data-action=solo]').waitFor();return {c,p,errors};
}
const click=(p,k)=>p.locator('[data-action="'+k+'"]').first().click();const pos=s=>({x:s.W*.5+(s.cars[0].x-s.cam.x)*s.cam.s,y:s.H*.5+(s.cars[0].y*s.Y-6-s.cam.y)*s.cam.s});
async function feedback(p,s,drv,keyState){
 if(!s.cars.length||!['ready','run'].includes(s.state))return;
 let q=drv(s,Math.round(s.clock*120/6)*6),a=Math.atan2(q.y||0,q.x||0);
 if(!s.foes?.length&&s.goals?.length){const t=s.goals[0],z=s.cars[0],d=Math.hypot(t.x-z.x,t.y-z.y);a=Math.atan2(t.y-z.y,t.x-z.x)+(d<135?1.2:.11);q={x:Math.cos(a),y:Math.sin(a),boost:false}}
 const {x,y}=q;const next=new Set();if(x>.3)next.add('ArrowRight');if(x<-.3)next.add('ArrowLeft');if(y>.3)next.add('ArrowDown');if(y<-.3)next.add('ArrowUp');
 if(!next.size)next.add('ArrowRight');
 for(const k of keyState)if(!next.has(k)){await p.keyboard.up(k);keyState.delete(k)}
 for(const k of next)if(!keyState.has(k)){await p.keyboard.down(k);keyState.add(k)}
 if(q.boost)await p.keyboard.press('Space');
 const t=q.target;if(q.fire&&t){const sx=s.W*.5+(t.x-s.cam.x)*s.cam.s,sy=s.H*.5+(t.y*s.Y-6-s.cam.y)*s.cam.s;if(sx>65&&sx<s.W-80&&sy>100&&sy<s.H-95)await p.mouse.click(sx,sy)}
}
async function film(b,w,h,name,seconds){
 const {c,p,errors}=await context(b,w,h,false),temp=fs.mkdtempSync(path.join(os.tmpdir(),'qa-record-'));
 try{
 await click(p,'solo');await p.waitForFunction(()=>window.__shot().state==='ready');
 await p.keyboard.down('ArrowDown');const keys=new Set(['ArrowDown']),drv=driver('drift',0xfeeed,false);await p.waitForFunction(()=>__shot().state==='run');await nap(250);
 const cdp=await c.newCDPSession(p),frames=[];let serial=0,stopped=false,first=await p.evaluate(()=>__shot()),start=performance.now();
 cdp.on('Page.screencastFrame',async m=>{await cdp.send('Page.screencastFrameAck',{sessionId:m.sessionId}).catch(()=>{});if(stopped)return;const id=serial++,f='f'+String(id).padStart(5,'0')+'.jpg';fs.writeFileSync(path.join(temp,f),Buffer.from(m.data,'base64'));frames.push({f,t:m.metadata.timestamp,at:(performance.now()-start)/1000})});
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:90,maxWidth:w,maxHeight:h,everyNthFrame:1});
 let snapshot,lastShow=0;
 while(performance.now()-start<seconds*1000+160){snapshot=await p.evaluate(()=>__shot());if(snapshot.state==='shop'){await click(p,'perk0').catch(()=>{});keys.clear()}
 await feedback(p,snapshot,drv,keys);if(snapshot.hits>lastShow&&snapshot.cars[0]?.energy>.22){lastShow=snapshot.hits;if(lastShow===2||lastShow===5)await p.screenshot({path:path.join(dst,name+'-impact-'+lastShow+'.jpg'),quality:92})}await nap(55);}
 stopped=true;await cdp.send('Page.stopScreencast');const end=await p.evaluate(()=>__shot());assert(frames.length>30,'not enough real rendered frames: '+frames.length);
 let txt='ffconcat version 1.0\n';for(let i=0;i<frames.length;i++){const f=frames[i],next=frames[i+1];let duration=next?Math.max(.001,next.t-f.t):.04;txt+="file '"+f.f+"'\nduration "+duration.toFixed(7)+'\n';}
 txt+="file '"+frames.at(-1).f+"'\n";fs.writeFileSync(path.join(temp,'frames.ffconcat'),txt);
 execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',path.join(temp,'frames.ffconcat'),'-t',String(seconds),'-vf','fps=30,format=yuv420p','-an','-c:v','libx264','-preset','veryfast','-crf','21','-threads','3','-movflags','+faststart',path.join(dst,name+'.mp4')]);
 const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-show_format','-show_streams','-of','json',path.join(dst,name+'.mp4')]));
 for(const [tag,when] of [['start',.12],['middle',seconds/2],['end',seconds-.55]])execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-ss',String(when),'-i',path.join(dst,name+'.mp4'),'-frames:v','1','-vf','scale=360:-2','-q:v','4',path.join(dst,name+'-'+tag+'.jpg')]);
 return {name,width:w,height:h,nativeBrowserFrames:frames.length,capturedSeconds:frames.at(-1).t-frames[0].t,first:{time:first.clock,hits:first.hits},last:{time:end.clock,hits:end.hits,wave:end.wave,score:end.score},errors,metadata:meta};
 }finally{await c.close();fs.rmSync(temp,{recursive:true,force:true})}
}
async function square(b){
 const {c,p,errors}=await context(b,1080,1080,false),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'qa-record-square-')),seconds=5,fps=50,n=seconds*fps,name='Scrapwhip-3-Poki-square';
 try{
 await p.clock.install();await p.clock.pauseAt(new Date(Date.now()+1000));
 await p.locator('[data-action=solo]').evaluate(n=>n.click());await p.clock.runFor(50);
 await p.keyboard.down('ArrowDown');const keys=new Set(['ArrowDown']),drv=driver('drift',0xfeeed,false);await p.clock.runFor(200);
 const first=await p.evaluate(()=>__shot());let s,lastHash=null,distinct=0;
 for(let j=0;j<n;j++){if(j%4===0){s=await p.evaluate(()=>__shot());await feedback(p,s,drv,keys)}
 await p.clock.runFor(1000/fps);
 const bytes=await p.screenshot({type:'jpeg',quality:90,animations:'allow'}),h=require('crypto').createHash('sha256').update(bytes).digest('hex');
 if(h!==lastHash)distinct++;lastHash=h;fs.writeFileSync(path.join(tmp,'f'+String(j).padStart(4,'0')+'.jpg'),bytes);
 }
 s=await p.evaluate(()=>__shot());
 execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate',String(fps),'-i',path.join(tmp,'f%04d.jpg'),'-vf','format=yuv420p','-an','-c:v','libx264','-preset','veryfast','-crf','21','-threads','3','-movflags','+faststart',path.join(dst,name+'.mp4')]);
 const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-show_format','-show_streams','-of','json',path.join(dst,name+'.mp4')]));
 for(const [tag,when] of [['start',.12],['middle',2.5],['end',4.8]])execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-ss',String(when),'-i',path.join(dst,name+'.mp4'),'-frames:v','1','-vf','scale=360:-2','-q:v','4',path.join(dst,name+'-'+tag+'.jpg')]);
 return {name,method:'Real browser engine, ordinary public input and fixed simulated 20ms recording intervals; frame-by-frame capture, normal gameplay speed',nativeBrowserFrames:n,distinct,first:{time:first.clock,hits:first.hits},last:{time:s.clock,hits:s.hits,score:s.score},errors,metadata:meta};
 }finally{await c.close();fs.rmSync(tmp,{recursive:true,force:true})}
}
async function gallery(b){
 const result=[];for(let i=0;i<10;i++){const portrait=i%3===1,w=portrait?450:1280,h=portrait?800:720;const {c,p,errors}=await context(b,w,h,true);
 try{await click(p,'map');await click(p,'world:'+i);const id='W'+String(i+1).padStart(2,'0')+'-10';await click(p,'contract:'+id);await p.waitForFunction(()=>__shot().state==='ready');const keys=new Set(),drv=driver('drift',79+i,false);await p.keyboard.down('ArrowRight');keys.add('ArrowRight');let start=performance.now(),s;
 do{s=await p.evaluate(()=>__shot());await feedback(p,s,drv,keys);await nap(70)}while(performance.now()-start<2100);
 const filename='world-'+String(i+1).padStart(2,'0')+'-'+(portrait?'portrait':'landscape')+'.jpg';
 await p.screenshot({path:path.join(dst,filename),quality:95});s=await p.evaluate(()=>__shot());assert(s.contract===id&&s.world===i,'wrong world capture');result.push({file:filename,id,clock:s.clock,w,h,errors});
 }finally{await c.close()}}
 return result;
}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await engine(),results={sourceSHA256:require('crypto').createHash('sha256').update(raw).digest('hex'),browser:b.version()};try{
 if(!args.mode||args.mode==='trailer')results.trailer=await film(b,1920,1080,'Scrapwhip-3-Gameplay',18);
 if(args.mode==='portrait')results.trailer=await film(b,1080,1620,'Scrapwhip-3-Gameplay-portrait',18);
 if(args.mode==='square')results.trailer=await square(b);
 if(!args.mode||args.mode==='gallery')results.gallery=await gallery(b);
}finally{await b.close();server.close();fs.writeFileSync(path.join(dst,'capture-'+(args.mode||'all')+'.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({version:results.browser,trailer:results.trailer&&{frames:results.trailer.nativeBrowserFrames,end:results.trailer.last,seconds:results.trailer.metadata.format.duration},gallery:results.gallery?.length}))}})().catch(e=>{console.error(e);process.exit(1)});
