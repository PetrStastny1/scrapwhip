/* Native HTML controls: visible bounds, hit testing, and actual click-driven
 * transitions across viewport sizes. Fixture records unlock all 10 bosses only
 * in the second test, separately from first-install navigation. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),os=require('os'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const D=path.resolve(__dirname,'..'),file=path.resolve(process.argv[2]||D+'/dist/index.html'),ev=process.env.QA_OUT||D+'/evidence/qa-v3/ui';fs.mkdirSync(ev,{recursive:true});
const sizes=[[320,568],[360,640],[390,844],[430,932],[568,320],[640,360],[844,390],[800,450],[768,1024],[1024,768],[1366,768]];
const opts={executablePath:process.env.QA_CHROME||(fs.existsSync('/tmp/sw3-browser/chrome-headless-shell-linux64/chrome-headless-shell')?'/tmp/sw3-browser/chrome-headless-shell-linux64/chrome-headless-shell':undefined),args:['--disable-dev-shm-usage','--disable-gpu']};
function read(){
 const all=[...document.querySelectorAll('button:not(:disabled)')].filter(n=>n.getClientRects().length);
 const box=n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
 return {screen:document.querySelector('#ui').dataset.screen,buttons:all.map(n=>{const r=box(n),mid={x:r.x+r.w/2,y:r.y+r.h/2},inside=mid.x>=0&&mid.y>=0&&mid.x<innerWidth&&mid.y<innerHeight;
  const hit=inside?document.elementFromPoint(mid.x,mid.y):null;
  let p=n.parentElement,scroll=false;while(p){const style=getComputedStyle(p);if((style.overflowY==='auto'||style.overflowY==='scroll')&&p.scrollHeight>p.clientHeight+1)scroll=true;p=p.parentElement}
  return {act:n.dataset.action,rect:r,inside,scroll,hit:!!hit&&(n===hit||n.contains(hit)),small:r.h<43.9||r.w<43.9};
 }),tiny:[...document.querySelectorAll('#ui *')].filter(n=>[...n.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())&&n.getClientRects().length&&parseFloat(getComputedStyle(n).fontSize)<10.99).map(n=>({s:n.textContent.slice(0,30),px:parseFloat(getComputedStyle(n).fontSize)}))};
}
(async()=>{const b=await chromium.launch(opts);let results=[],errors=[];try{
for(const [w,h] of sizes){
 const c=await b.newContext({viewport:{width:w,height:h},hasTouch:w<=844,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(7500);
 try{
 await p.goto(pathToFileURL(file).href);await p.locator('[data-action=solo]').waitFor();const press=k=>p.locator('[data-action="'+k+'"]').first().click();
 for(let lang=0;lang<2;lang++){
  const language=await p.locator('html').getAttribute('lang');
  const grab=async(name)=>{let r=await p.evaluate(read);r.w=w;r.h=h;r.lang=language;r.name=name;results.push(r);if((w===390&&h===844||w===800&&h===450)&&lang===0)await p.screenshot({path:ev+'/'+w+'x'+h+'-'+name+'.png'});};
  await grab('home');for(const mode of ['map','bosses','achievements','garage']){await press(mode);await grab(mode);if(mode==='map'){await press('world:9');await grab('world10');}if(mode==='garage'){for(const k of ['ball','chain','part']){await press('garage-tab:'+k);await grab('garage-'+k);}}await press('home');}
  await press('training');await grab('training-ready');await press('pause');await grab('pause');await press('home');await press('lang');
 }
 }catch(e){errors.push(w+'x'+h+': '+String(e).slice(0,260))}
 await c.close();
}
}finally{await b.close()}
const problem=results.flatMap(r=>r.buttons.filter(a=>(!a.inside&&!a.scroll||a.inside&&!a.hit&&!a.scroll)).map(x=>[r.w,r.h,r.lang,r.name,x.act,x.rect]));
const small=results.flatMap(r=>r.buttons.filter(a=>a.small).map(x=>[r.w,r.h,r.lang,r.name,x.act,Math.round(x.rect.w),Math.round(x.rect.h)]));
const tiny=results.filter(r=>r.w===800&&r.h===450).flatMap(r=>r.tiny.map(x=>[r.name,r.lang,x]));
fs.writeFileSync(ev+'/ui-report.json',JSON.stringify({results,problem,small,tiny,errors},null,2));console.log(JSON.stringify({rendered:results.length,problems:problem.length,first:problem.slice(0,10),small:small.length,smallFirst:small.slice(0,8),tiny:tiny.slice(0,20),errors}));if(errors.length||problem.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
