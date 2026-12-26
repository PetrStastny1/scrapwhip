/* Local rendered art audit. Galaxy of contact sheets is a reference sheet, not
   advertised as screenshots of normal gameplay. No production endpoints. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'evidence/art-v3');
(async()=>{fs.mkdirSync(out,{recursive:true});let b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--disable-dev-shm-usage']});
try{const p=await b.newPage({viewport:{width:1250,height:1040},deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
await p.setContent('<style>*{box-sizing:border-box}html,body{margin:0;background:#162731;color:#f5e8cf;font:600 19px/1.1 Arial}canvas{display:block}</style><canvas id="s"></canvas>');
for(let m of ['progression','core','art','arena','scene'])await p.addScriptTag({path:path.join(root,'src/'+m+'.js')});
const result=await p.evaluate(()=>{
 const mk=(w,h)=>{let b=document.createElement('canvas');b.width=w;b.height=h;return b},A=Art(mk),cv=document.querySelector('canvas'),ctx=cv.getContext('2d',{alpha:false});
 window.RigArt=A;const names=['Salvage Yard','Dune Circuit','Pressworks','Glacier Quarry','Container Bay','Skyhook Site','Caldera Run','Neon Belt','Signal Depot','Ion Foundry'],stats=[];
 cv.width=1250;cv.height=2140;ctx.fillStyle='#13202a';ctx.fillRect(0,0,1250,2140);
 for(let i=0;i<10;i++){let start=performance.now(),surf=contractArena(A,i);stats.push({world:names[i],ms:Math.round((performance.now()-start)*10)/10,width:surf.width,height:surf.height});let x=(i%2)*625,y=Math.floor(i/2)*428;
 ctx.drawImage(surf,surf.width/2-725,surf.height/2-490,1450,980,x,y,625,402);
 ctx.fillStyle='#172630';ctx.fillRect(x,y+402,625,26);ctx.font='bold 14px sans-serif';ctx.fillStyle='#fbebc5';ctx.fillText(String(i+1).padStart(2,'0')+'   '+names[i].toUpperCase(),x+11,y+419);
 surf.width=1;surf.height=1;
 }
 return stats;
});
await p.locator('canvas').first().screenshot({path:path.join(out,'world-atlas.jpg'),type:'jpeg',quality:90});
await p.evaluate(()=>{
const A=window.RigArt,cv=document.querySelector('canvas'),c=cv.getContext('2d');cv.width=1250;cv.height=820;c.fillStyle='#263a42';c.fillRect(0,0,1250,820);
const label=(s,x,y)=>{c.fillStyle='#f8edd0';c.font='bold 15px sans-serif';c.textAlign='center';c.fillText(s,x,y)};
const ids=[0,1,2,3,4,5,6,7,14,15,16,17];
for(let i=0;i<ids.length;i++){const x=105+(i%6)*208,y=78+Math.floor(i/6)*153;A.car(c,ids[i],x,y,-.55,1.9,true);label(Progression.vehicles[i].name,x,y+57)}
for(let i=0;i<10;i++){const x=125+(i%5)*249,y=392+Math.floor(i/5)*141;A.car(c,100+i,x,y,-.61,1.81,true);label('Chief '+(i+1),x,y+50)}
for(let j=0;j<8;j++){const x=85+j*154,y=708,k=Progression.balls[j];A.ball(c,x,y,43,-.1,k.id,.7);label(k.name,x,y+65)}
});
await p.locator('canvas').first().screenshot({path:path.join(out,'rigs-and-balls.jpg'),type:'jpeg',quality:92});
const equipment=await p.evaluate(()=>{
 const A=window.RigArt,cv=document.querySelector('canvas'),c=cv.getContext('2d');cv.width=1110;cv.height=920;c.fillStyle='#243943';c.fillRect(0,0,cv.width,cv.height);let n=0;
 for(const [kind,items] of [['ball',Progression.balls],['chain',Progression.chains],['part',Progression.parts]])for(const item of items){const x=110+(n%5)*222,y=85+Math.floor(n/5)*155;A.equipment(c,kind,item.id,x,y,1);c.textAlign='center';c.fillStyle='#f8edd0';c.font='bold 17px sans-serif';c.fillText(item.name||item.id,x,y+65);n++}
 for(const [i,t] of [0,6,12,18,24].entries()){const x=110+i*222,y=762;A.car(c,0,x,y,-.55,2,true,t);c.fillStyle='#f8edd0';c.fillText('TUNE '+t,x,y+67)}return n
});
await p.locator('canvas').first().screenshot({path:path.join(out,'equipment-and-tuning.jpg'),type:'jpeg',quality:90});
assert.equal(equipment,18);
assert.equal(result.length,10);assert.equal(errors.length,0);const checksums={};for(const f of ['world-atlas.jpg','rigs-and-balls.jpg','equipment-and-tuning.jpg'])checksums[f]=crypto.createHash('sha256').update(fs.readFileSync(path.join(out,f))).digest('hex');
fs.writeFileSync(path.join(out,'atlas-report.json'),JSON.stringify({engine:b.version(),device:'headless desktop Linux; not physical mobile',worlds:result,rigs:12,bossRigs:10,balls:8,equipment,tuningViews:5,errors,checksums},null,2));console.log(JSON.stringify({version:b.version(),worlds:result,errors,checksums}));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
