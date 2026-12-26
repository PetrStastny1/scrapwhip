/* Dependency-free closed-bundle build. No downloads, publication or credentials. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),zlib=require('node:zlib');
const root=path.join(__dirname,'..'),buildRoot=path.resolve(process.env.SCRAP_BUILD_ROOT||root),pokiURL='https://game-cdn.poki.com/scripts/v2/poki-sdk.js';
const txt=file=>fs.readFileSync(path.join(root,file),'utf8'),b64=file=>fs.readFileSync(path.join(root,file)).toString('base64');
const list=['core','art','arena','scene','title','icons','sfx','portal','main','control'];
const data={BOLD:b64('fonts/BarlowCondensed_700Bold.ttf'),ITALIC:b64('fonts/BarlowCondensed_700Bold_Italic.ttf'),STYLES:txt('src/style.css'),
 CODE:list.map(k=>txt('src/'+k+'.js')).join('\n').replace(/<\/script/gi,'<\\/script'),ART:b64('art/key.webp'),LICENSE:txt('fonts/OFL.txt').replaceAll('--','- -')};
const sdkInit='globalThis.__scrapSdkReady=new Promise(done=>{const el=document.createElement("script");el.src='+JSON.stringify(pokiURL)+';el.async=true;el.onload=()=>done(true);el.onerror=()=>done(false);document.head.appendChild(el)})';
const editions=['offline','html5','crazygames-basic','poki'],manifest={revision:2,files:{}};
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
for(const edition of editions){
 const rel=edition==='offline'?'dist/index.html':'out/'+edition+'/index.html',dest=path.join(buildRoot,rel);
 fs.mkdirSync(path.dirname(dest),{recursive:true});
 // Loader is local JS; only the designated Poki variant can contact this SDK URL.
 data.SDK=edition==='poki'?'<script>'+sdkInit+'</script>':'';
 data.EDITION=edition;
 let html=txt('src/index.html').replace(/@([A-Z]+)@/g,(_,tag)=>{if(!(tag in data))throw Error('Missing resource '+tag);return data[tag]});
 html=html.replace(/<html\b/i,'<html data-edition="'+edition+'"').replace(/<\/head>/i,'<link rel="icon" href="data:,"></head>');
 if(/@[A-Z]+@/.test(html))throw Error('Unresolved resource marker');
 const scripts=Array.from(html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi),m=>m[1]);for(const code of scripts)new vm.Script(code,{filename:edition+'.js'});
 if(!scripts.length)throw Error('No bundled game script');
 const b=Buffer.from(html);fs.writeFileSync(dest,b);manifest.files[edition]={path:rel,rootEntry:'index.html',sha256:hash(b),bytes:b.length,gzipBytes:zlib.gzipSync(b).length,externalSDK:edition==='poki'?pokiURL:null};
 console.log(edition,b.length,'bytes',manifest.files[edition].gzipBytes,'gzip bytes');
}
fs.writeFileSync(path.join(buildRoot,'build-manifest.json'),JSON.stringify(manifest,null,2)+'\n');
