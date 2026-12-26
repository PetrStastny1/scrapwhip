/* Campaign-specific negative controls. A separate five-policy wave comparison
 * lives in tests/qa-v3-strategies.cjs. This script uses no hidden mission logic
 * to tune a motor, and supplies only run-time controls. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),{SW,C}=Function(fs.readFileSync(path.join(root,'src/core.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'src/campaign.js'),'utf8')+'\nreturn {SW,C:Campaign}')();
const trials=process.argv.includes('--full')?8:1;
function run(l,kind,seed){
 const g=SW.create('solo',l.index+1009*(1+l.world)),c=C.start(g,l),R=SW.rng(seed);g.mode='contract';
 let next=0,dx=0,dy=0,boost=false;
 for(let j=0;g.state==='run'&&j<c.limit*121;j++){
  let input;
  if(kind==='stationary'){const f=C.targets(g)[0]||g.cars[0];input={x:0,y:0,fire:j%36===0,target:{x:f.x,y:f.y}}}
  else if(kind==='circle'){const a=seed*.113+j/120*.93;input={x:Math.cos(a),y:Math.sin(a),boost:false}}
  else{if(j>=next){const a=Math.floor(R()*8)*Math.PI/4;dx=Math.cos(a);dy=Math.sin(a);next=j+Math.floor(12+R()*76);boost=R()<.22}
   input={x:dx,y:dy,boost};boost=false;
  }
  SW.tick(g,[input])
 }
 return {win:!!c.result?.won,stars:c.result?.stars||0,objectives:c.done,damage:c.damage};
}
const all=[],total={};
for(const kind of ['stationary','random','circle']){
 const group=C.worlds.map(w=>({id:w.id+1,trials:0,wins:0,stars:0}));let n=0,won=0;
 for(const l of C.levels){
  const N=kind==='stationary'?1:trials,world=group[l.world];let wins=0,stars=0,maxObjectives=0;
  for(let i=0;i<N;i++){const r=run(l,kind,24907+i*17);n++;wins+=+r.win;stars+=r.stars;maxObjectives=Math.max(maxObjectives,r.objectives)}
  all.push({id:l.id,kind,trials:N,wins,stars,maxObjectives});won+=wins;world.trials+=N;world.wins+=wins;world.stars+=stars;
 }total[kind]={trials:n,wins:won,worlds:group};console.log(kind,won+'/'+n);
}
assert.equal(total.stationary.wins,0,'standing/tap may not win a contract');
if(process.argv.includes('--write'))fs.writeFileSync(path.join(root,'docs/evidence/campaign-v3-controls.json'),JSON.stringify({seed:'24907+17*i',method:'Same fixed initial map/vehicle per contract; stationary taps nearest objective every 0.30s, deterministic random eight-way keys plus occasional nitro, or constant rotation of steering. All play until game ends.',total,levels:all},null,2)+'\n');
