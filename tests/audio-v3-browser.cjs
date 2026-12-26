/* Measure the real game Web Audio graph (no microphone or speaker required). */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const options={headless:true,args:['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']};if(process.env.SCRAP_CHROMIUM)options.executablePath=process.env.SCRAP_CHROMIUM;
 const b=await chromium.launch(options);try{
 const p=await b.newPage();await p.setContent('<button id="s">start</button>');await p.addScriptTag({content:fs.readFileSync(path.resolve(__dirname,'../src/sfx.js'),'utf8')});
 const r=await p.evaluate(async()=>{
  const Raw=AudioContext;let ctx,an;
  window.AudioContext=class extends Raw{constructor(...args){super(...args);ctx=this;an=this.createAnalyser();an.fftSize=2048;const comp=this.createDynamicsCompressor.bind(this);this.createDynamicsCompressor=()=>{const v=comp();v.connect(an);return v}}};
  const m=Motor();m.set(false,false,true);m.unlock();await ctx.resume();
  const wait=t=>new Promise(r=>setTimeout(r,t));async function read(ms,v,fx){const a=new Float32Array(an.fftSize);let ss=0,n=0,peak=0;for(let i=0;i<ms/25;i++){m.drive(v,false,true);if(fx&&i%3===0)m.sound('hit');await wait(25);an.getFloatTimeDomainData(a);for(const x of a){ss+=x*x;n++;peak=Math.max(peak,Math.abs(x))}}return {rms:Math.sqrt(ss/n),peak}}
  const musicOnly=await read(1100,150,false);m.set(false,true,true);await wait(200);const hostMute=await read(500,150,true);
  m.set(true,false,false);const fxOnly=await read(450,150,true);m.set(false,false,false);await wait(220);const neither=await read(400,150,true);await ctx.close();return {musicOnly,fxOnly,hostMute,neither};
 });assert(r.musicOnly.rms>.001);assert(r.fxOnly.rms>.001);assert(r.hostMute.peak<.00001);assert(r.neither.peak<.00001);const out={version:b.version(),sourceSha256:require('node:crypto').createHash('sha256').update(fs.readFileSync(path.resolve(__dirname,'../src/sfx.js'))).digest('hex'),method:'Actual locally synthesized Web Audio graph to analyser in headless Chromium; not human listening or physical device speakers.',...r};const ev=path.resolve(__dirname,'../docs/evidence-v3');fs.mkdirSync(ev,{recursive:true});fs.writeFileSync(path.join(ev,'audio.json'),JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify(out));}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
