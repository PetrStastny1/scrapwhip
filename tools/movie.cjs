/* Capture four continuous four-second shots from a single simulated run.
   No time scaling. UI-only pauses and the intervening sections are cut. */
const {once}=require('node:events');
const {SW,A,Scene,fs,createCanvas}=require('./draw.cjs'),driver=require('../tests/drivers.cjs');
async function render(w,h){
 const frame=createCanvas(w,h),c=frame.getContext('2d');
 const scene=Scene(A);
 let record=false;
 const g=SW.create('solo',12343,0,(k,o)=>{if(record)scene.effect(k,o)});
 const cuts=[[1,10],[3,290],[6,588],[9,851]];let sent=0,local=0;
 for(let j=0;j<17500;j++){
  const clip=cuts.find(v=>v[0]===g.wave);
  if(clip&&local===Math.max(0,clip[1]-45)){record=true;scene.set(g,true)}
  SW.tick(g,[driver(g,j,'pro')]);if(record)scene.update(1/120);
  if(clip&&local>=clip[1]&&local<clip[1]+480&&(local-clip[1])%5===0){
   scene.draw(c,w,h,'en',{clean:true},1/24);
   if(sent%96===18){
     const pv=createCanvas(w>h?640:326,w>h?360:489);pv.getContext('2d').drawImage(frame,0,0,pv.width,pv.height);
     fs.writeFileSync('shot'+w+'-'+g.wave+'.jpg',pv.toBuffer('image/jpeg',89))
   }
   if(!process.stdout.write(frame.data()))await once(process.stdout,'drain');
   sent++;if(sent===384)break
  }
  local++;
  if(g.state==='shop'){record=false;local=0;SW.upgrade(g,g.offers[0])}
  if(g.state==='end')break
 }
 if(sent!==384)throw Error('Incomplete clip, received '+sent+' frames');
}
render(...process.argv.slice(2).map(Number)).catch(e=>{console.error(e);process.exitCode=1});
