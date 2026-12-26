/** Real touch input on exact final offline file; instrument only Canvas ellipse
 * path/paint parameters to confirm the displayed touch reticle matches live finger. */
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),{chromium}=require('playwright');
const ev=path.resolve('evidence/qa');
(async()=>{let b;try{b=await chromium.launch({executablePath:process.env.QA_CHROME||'/tmp/scrapwhip-browser/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--disable-dev-shm-usage','--disable-gpu']});
 const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await c.newPage(),cdp=await c.newCDPSession(p);
 await p.addInitScript(()=>{let list=[],last=null;const P=CanvasRenderingContext2D.prototype,E=P.ellipse,S=P.stroke;
 window.__qaReticles=list;P.ellipse=function(x,y,rx,ry,...args){if(this.canvas.id==='screen'){let m=this.getTransform(),r=this.canvas.getBoundingClientRect();last={x:(m.a*x+m.c*y+m.e)*r.width/this.canvas.width,y:(m.b*x+m.d*y+m.f)*r.height/this.canvas.height,rx,ry};}return E.call(this,x,y,rx,ry,...args)};
 P.stroke=function(){if(this.canvas.id==='screen'&&last&&(String(this.strokeStyle).includes('247, 222, 164')||String(this.strokeStyle).toLowerCase().includes('#f7dea4'))&&Math.abs(last.rx-15)<.01&&Math.abs(last.ry-15)<.01)list.push({...last,t:performance.now(),stroke:this.strokeStyle});return S.apply(this,arguments)}
 });
 await p.goto(pathToFileURL(path.resolve(process.argv[2]||'delivery/Scrapwhip.html')).href);await p.locator('[data-action=solo]').click();await p.waitForTimeout(140);
 const A={x:100,y:500},B={x:300,y:610},send=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[{...q,id:1,radiusX:2,radiusY:2,force:1}]:[]});
 await send('touchStart',A);await p.waitForTimeout(120);const before=await p.evaluate(()=>__qaReticles.slice(-1)[0]??null);await send('touchMove',B);await p.waitForTimeout(140);const moved=await p.evaluate(()=>__qaReticles.slice(-1)[0]??null);await p.screenshot({path:path.join(ev,(process.argv[3]||'reticle')+'-drag.png')});await send('touchEnd',null);await p.waitForTimeout(100);
 const d=(a,b)=>a?Math.hypot(a.x-b.x,a.y-b.y):Infinity,out={before,expectedBefore:A,moved,expectedAfter:B,pixelErrorBefore:d(before,A),pixelErrorAfter:d(moved,B)};fs.mkdirSync(ev,{recursive:true});fs.writeFileSync(path.join(ev,(process.argv[3]||'reticle')+'.json'),JSON.stringify(out,null,2));console.log(JSON.stringify(out));assert(out.pixelErrorBefore<2&&out.pixelErrorAfter<2,'reticle drift');await c.close();
 }finally{await b?.close()}})().catch(e=>{console.error(e);process.exit(1)});
