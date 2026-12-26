/* Self-contained, deterministic static builds. No network access or deployment. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),zlib=require('node:zlib');
const root=path.join(__dirname,'..'),buildRoot=path.resolve(process.env.SCRAP_BUILD_ROOT||root);
const text=f=>fs.readFileSync(path.join(root,f),'utf8'),b64=f=>fs.readFileSync(path.join(root,f)).toString('base64');
const list=['progression','core','campaign','art','arena','scene','title','icons','sfx','portal','main','control'];
const data={BOLD:b64('fonts/BarlowCondensed_700Bold.woff'),ITALIC:b64('fonts/BarlowCondensed_700Bold_Italic.woff'),STYLES:text('src/style.css'),
 ART:b64('art/key.webp'),LICENSE:text('fonts/OFL.txt').replaceAll('--','- -')};
const sdkUrls={poki:'https://game-cdn.poki.com/scripts/v2/poki-sdk.js',crazygames:'https://sdk.crazygames.com/crazygames-sdk-v3.js',gamedistribution:'https://html5.api.gamedistribution.com/main.min.js'};
const loadScript=url=>'globalThis.__scrapSdkReady=new Promise(done=>{const el=document.createElement("script");el.src='+JSON.stringify(url)+';el.async=true;el.onload=()=>done(true);el.onerror=()=>done(false);document.head.appendChild(el)})';
const gdRelay='globalThis.__scrapGDEarly=[];let gdReady;globalThis.__scrapGDReady=new Promise(r=>gdReady=r);const ev=name=>{if(name==="SDK_READY")gdReady(true);if(name==="SDK_ERROR")gdReady(false);if(typeof globalThis.__scrapGDReceive==="function")globalThis.__scrapGDReceive(name);else globalThis.__scrapGDEarly.push(name)};';
function sdk(ed,platform){
 if(ed==='gamedistribution-test-only')return '<script>{'+gdRelay+'document.documentElement.dataset.testOnly="true";globalThis.gdsdk={preloadAd:async()=>{},showAd:async k=>{ev("SDK_GAME_PAUSE");await new Promise(r=>setTimeout(r,60));if(k==="rewarded")ev("SDK_REWARDED_WATCH_COMPLETE");ev("SDK_GAME_START")}};globalThis.__scrapSdkReady=Promise.resolve(true);ev("SDK_READY");}</script>';
 if(ed==='gamedistribution')return '<script>{'+gdRelay+'globalThis.GD_OPTIONS={gameId:'+JSON.stringify(process.env.GD_GAME_ID.trim())+',onEvent:e=>ev(e.name)};'+loadScript(sdkUrls.gamedistribution)+';}</script>';
 return sdkUrls[platform]?'<script>'+loadScript(sdkUrls[platform])+'</script>':'';
}
function strip(source,platform,full){let stack=[true],out=[];for(const line of source.split('\n')){let tag=line.match(/^\s*\/\/ <driver:(\w+)>\s*$/);if(tag){stack.push(stack.at(-1)&&(tag[1]===platform||tag[1]==='cgfull'&&full));continue}if(/^\s*\/\/ <\/driver:\w+>/.test(line)){stack.pop();continue}if(stack.at(-1))out.push(line)}if(stack.length!==1)throw Error('Driver markers mismatched');return out.join('\n')}
const editions=['offline','html5','itch','crazygames-basic','crazygames-full','poki','gamedistribution-test-only'];
if(process.argv.includes('--gd-production')){const id=process.env.GD_GAME_ID?.trim()||'';if(!/^[a-f0-9]{32}$/i.test(id)||/^([0-9a-f])\1+$/i.test(id))throw Error('Missing/invalid assigned GD_GAME_ID: no production release.');editions.push('gamedistribution')}
const manifest={revision:3,files:{}},hash=b=>crypto.createHash('sha256').update(b).digest('hex');
for(const edition of editions){
 const platform=edition.split('-')[0],rel=edition==='offline'?'dist/index.html':'out/'+edition+'/index.html',dest=path.join(buildRoot,rel);
 fs.mkdirSync(path.dirname(dest),{recursive:true});data.SDK=sdk(edition,platform);data.EDITION=edition;
 data.CODE=list.map(k=>{let src=text('src/'+k+'.js');if(k==='portal')src=strip(src,platform,edition==='crazygames-full');return src}).join('\n').replace(/<\/script/gi,'<\\/script');
 let html=text('src/index.html').replace(/@([A-Z]+)@/g,(_,tag)=>{if(!(tag in data))throw Error('Missing resource '+tag);return data[tag]});
 html=html.replace(/data:font\/ttf/g,'data:font/woff').replace(/format\('truetype'\)/g,"format('woff')").replace(/<html\b/i,'<html data-edition="'+edition+'"').replace(/<\/head>/i,'<link rel="icon" href="data:,"></head>');
 if(/@[A-Z]+@/.test(html))throw Error('Unresolved resource marker');const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);for(const code of scripts)new vm.Script(code,{filename:edition+'.js'});if(!scripts.length)throw Error('No bundled game script');
 const b=Buffer.from(html);fs.writeFileSync(dest,b);manifest.files[edition]={path:rel,rootEntry:'index.html',sha256:hash(b),bytes:b.length,gzipBytes:zlib.gzipSync(b).length,externalSDK:edition==='gamedistribution-test-only'?null:sdkUrls[platform]||null};
 console.log(edition,b.length,'bytes',manifest.files[edition].gzipBytes,'gzip bytes');
}
fs.writeFileSync(path.join(buildRoot,'build-manifest.json'),JSON.stringify(manifest,null,2)+'\n');
