/* Reference completed attempts. This driver sends ordinary {x,y,boost,fire,target}
 * controls into the production fixed-step engine; it never edits the simulation.
 * The reference is a test policy, not a human player or an optimal solution. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),zlib=require('node:zlib'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const {SW,C}=Function(fs.readFileSync(path.join(root,'src/core.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'src/campaign.js'),'utf8')+'\nreturn {SW,C:Campaign}')();
const mag=Math.hypot,sin=Math.sin,cos=Math.cos,PI=Math.PI,dist=(a,b)=>mag(a.x-b.x,a.y-b.y);
const bossMode=process.argv.includes('--bosses'),masteryMode=process.argv.includes('--mastery');
function fresh(l,seed){const g=SW.create('solo',seed);C.start(g,l.id,{bossRush:bossMode});g.mode=bossMode?'boss':l.id==='TRAIN'?'training':'contract';if(bossMode){assert.equal(g.contract.total,1);assert.equal(C.targets(g)[0].kind,'o')}return g}
function run(l,seed,variant=0){
 let g=fresh(l,seed),c=g.contract,p=g.cars[0],last='',startAt=0,ray=0,rev=1,age0=0,firstClear=null,visits=[],raw=[];
 for(let tick=0;g.state==='run'&&tick<Math.ceil(c.limit*125);tick++){
  const targets=C.targets(g),n=targets[0];if(!n)throw Error('Missing target '+l.id);
  if(n.key!==last){last=n.key;startAt=c.clock;age0=c.clock;rev=1;ray=Math.atan2(n.y-p.y,n.x-p.x)+variant*.43;visits.push(n.key)}
  let tx=n.x,ty=n.y,fire=false,boost=false,speed=1;
  const d=dist(n,p);
  if('savbo'.includes(n.kind)){
   const R=113,elapsed=c.clock-age0;
   const offset=variant<5?0:((variant%2)*2-1)*(n.kind==='o'?39+(variant*11)%56:10+(variant*7)%41);
   tx+=R*cos(ray)*rev-offset*sin(ray);ty+=R*sin(ray)*rev+offset*cos(ray);
   if(mag(tx-p.x,ty-p.y)<29||elapsed>2.65){rev*=-1;age0=c.clock;if(rev>0)ray+=.51;}
   const b=p.balls[0],bv=mag(b.vx,b.vy),bd=mag(b.x-n.x,b.y-n.y);
   if(bv>115&&bd<150&&tick%21===0)fire=true;
   if(variant%2===1&&p.charge>.99&&d>75&&d<160)boost=true;
  }else if(n.kind==='d'||n.kind==='q'){
   const a=Math.atan2(p.y-n.y,p.x-n.x),r=n.kind==='q'?52:80,delta=d>145?.12:.78;
   tx=n.x+r*cos(a+delta);ty=n.y+r*sin(a+delta);
  }else if(n.kind==='h'&&n.phase){
   const a=Math.atan2(n.ey-n.y,n.ex-n.x);tx=n.x+38*cos(a);ty=n.y+38*sin(a);
   if(d<48)speed=.60;
  }else if(n.kind==='n'&&d<39){boost=p.charge>=.99}
  let dx=tx-p.x,dy=ty-p.y;
  if(variant>=5){
   // Alternative clean routes: bend the approach around a live patrol or a
   // telegraphed blast. No health/physics/AI state is mutated.
   const a0=Math.atan2(dy,dx),f=c.patrol,arcs=[...(f&&f.wake<=0?[{x:f.x,y:f.y,r:62+variant%37}]:[]),...c.warnings.filter(u=>u.t<.75).map(u=>({...u,r:u.r+32}))];
   if(n.kind==='o')arcs.push({x:n.x,y:n.y,r:59+(variant%11)});
   for(const v of arcs){const rx=p.x-v.x,ry=p.y-v.y,d0=mag(rx,ry)||1;
    if(d0<v.r+20){const k=Math.max(0,1-(d0-v.r)/20)*1.24,sg=Math.sign(Math.sin(a0-Math.atan2(ry,rx)))||1;dx=cos(a0)*115+k*(rx/d0+sg*(-ry/d0)*.64)*108;dy=sin(a0)*115+k*(ry/d0+sg*(rx/d0)*.64)*108;break}
   }
   if(variant>=125&&p.charge>=.998&&p.immune<.20){
    const ax=Math.atan2(dy,dx),lead=.23+(variant%11)*.016,fx=p.x+lead*265*cos(ax),fy=p.y+lead*265*sin(ax);
    if(n.kind==='o'&&mag(fx-n.x,fy-n.y)<p.r+n.r+12||c.patrol&&c.patrol.wake<=0&&mag(fx-c.patrol.x,fy-c.patrol.y)<67||c.warnings.some(v=>v.t<.51&&mag(fx-v.x,fy-v.y)<v.r+24))boost=true;
    if(l.world===8)for(const z of c.hazards){const a=c.clock*.65+z.off+.65*lead,rx=fx-z.x,ry=fy-z.y;if(mag(rx,ry)<140&&rx*cos(a)+ry*sin(a)>0&&Math.abs(rx*sin(a)-ry*cos(a))<23)boost=true}
   }
  }
  const den=mag(dx,dy)||1;
  const sx=Math.round(dx/den*speed*127),sy=Math.round(dy/den*speed*127),fx=Math.round(n.x*10),fy=Math.round(n.y*10);
  raw.push(sx&255,sy&255,(fire?1:0)|(boost?2:0));if(fire)raw.push(fx&255,(fx>>8)&255,fy&255,(fy>>8)&255);
  const input={x:sx/127,y:sy/127,boost,fire,...fire?{target:{x:fx/10,y:fy/10},aim:Math.atan2(fy/10-p.y,fx/10-p.x)}:{}};
  SW.tick(g,[input]);if(c.done&&!firstClear)firstClear=c.clock;
 }
 const bytes=Buffer.from(raw);return {id:l.id,seed,policyVariant:variant,won:c.result?.won??false,stars:c.result?.stars||0,seconds:+c.clock.toFixed(2),firstObjective:firstClear&&+firstClear.toFixed(2),damage:c.damage,objectives:c.done,total:c.total,score:g.score,chainReactions:c.chainReactions||0,lastStage:c.stage,lastObjective:visits.at(-1),inputSHA256:crypto.createHash('sha256').update(bytes).digest('hex'),data:bytes.toString('base64')};
}
function replay(l,r){const b=Buffer.from(r.data,'base64'),g=fresh(l,r.seed),p=g.cars[0];let i=0;
 while(i<b.length){assert.equal(g.state,'run');const x=b.readInt8(i++)/127,y=b.readInt8(i++)/127,s=b[i++],input={x,y,boost:!!(s&2),fire:!!(s&1)};
  if(input.fire){input.target={x:b.readInt16LE(i)/10,y:b.readInt16LE(i+2)/10};i+=4;input.aim=Math.atan2(input.target.y-p.y,input.target.x-p.x)}
  SW.tick(g,[input])
 }
 assert.equal(g.state,'end');assert.equal(g.contract.result.won,true);assert.equal(g.contract.result.stars,r.stars);assert.equal(g.contract.result.score,r.score);assert.equal(g.contract.result.seconds,r.seconds);
}
assert.equal(C.worlds.length,10);assert.equal(C.levels.length,100);
assert.equal(new Set(C.levels.map(l=>l.id)).size,100);assert.equal(new Set(C.levels.map(l=>l.plan.replace(/[A-Z]/g,''))).size,100,'no repeated objective program even after ignoring positions');
for(let w=0;w<10;w++){assert.equal(C.levels.filter(l=>l.world===w).length,10);assert(C.levels[(w+1)*10-1].plan.includes('o'))}
const args=process.argv.slice(2),prefix=masteryMode?'mastery-v3':bossMode?'boss-v3':'campaign-v3',evidence=f=>path.join(root,'docs/evidence',prefix+'-'+f),sample=bossMode?C.levels.filter(l=>l.local===9):args.includes('--slice')?[C.train,C.levels[0],C.levels[9],C.levels[68],C.levels[99]]:args.find(v=>v.startsWith('W'))?[C.levels.find(l=>l.id===args.find(v=>v.startsWith('W')))]:[C.train,...C.levels];
if(args.includes('--saved')){
 const routes=JSON.parse(fs.readFileSync(evidence('routes.json'))).results,inputs=JSON.parse(zlib.gunzipSync(fs.readFileSync(evidence('inputs.json.gz')))).replays;
 for(const l of sample){const route=routes.find(r=>r.id===l.id),raw=inputs[l.id];assert.equal(route.seed,raw.seed);assert.equal(crypto.createHash('sha256').update(Buffer.from(raw.data,'base64')).digest('hex'),route.inputSHA256);replay(l,{...route,...raw})}
 console.log('PASS',sample.length,'previously stored input streams from disk; exact score, stars and time');process.exit(0);
}
const results=[],replays={};let repeated=0;
for(const l of sample){let result=null,attempts=[],seed=l.id==='TRAIN'?1009:l.index+1009*(1+l.world);for(let i=0;i<(masteryMode?1400:5);i++){const trial=run(l,seed,i);attempts.push({variant:i,won:trial.won,stars:trial.stars,seconds:trial.seconds});if(!result||trial.stars>result.stars||trial.stars===result.stars&&trial.seconds<result.seconds)result=trial;if(result.won&&(!masteryMode||result.stars===3))break}if(result.won){replay(l,result);repeated++}replays[l.id]={seed,data:result.data};delete result.data;result.attempts=attempts;results.push(result);if(!result.won||args.includes('--list'))console.log(result.id,result.won,result.stars,result.seconds,result.lastObjective,result.damage,result.objectives+'/'+result.total)}
const failed=results.filter(x=>!x.won);
if(args.includes('--write')){fs.mkdirSync(path.join(root,'docs/evidence'),{recursive:true});fs.writeFileSync(evidence('routes.json'),JSON.stringify({tickRate:120,method:'Production per-contract seed and unmodified fixed-step engine; input-only reference route and fresh independent replay of every recorded control stream. Per-level first successful reference variant, no state writes.',replayCount:repeated,results},null,2)+'\n');fs.writeFileSync(evidence('inputs.json.gz'),zlib.gzipSync(Buffer.from(JSON.stringify({format:'Per-tick int8 x/127, int8 y/127, flags (1 fire, 2 boost), optional signed LE16 target x*10, y*10. Buffers base64.',replays})),{level:9}));}
console.log(JSON.stringify({total:results.length,won:results.length-failed.length,repeated,stars:results.reduce((a,r)=>a+r.stars,0),min:Math.min(...results.map(x=>x.seconds)),max:Math.max(...results.map(x=>x.seconds)),failed:failed.map(x=>x.id)}));
if(failed.length)process.exitCode=1;
