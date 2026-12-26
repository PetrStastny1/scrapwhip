const S=Function(require('fs').readFileSync('src/core.js','utf8')+'\nreturn SW')();
const driver=require('./drivers.cjs');
for(const kind of ['idle','keys','tap','touch','arrows','pro']){
 let runs=[];
 for(let i=0;i<8;i++){
 const w=S.create('solo',12343+i);
 for(let j=0;j<120*220;j++){
  S.tick(w,[driver(w,j,kind)]);
  if(w.state==='shop')S.upgrade(w,w.offers[0]);
  if(w.state==='end')break
 }
 runs.push([w.clock.toFixed(0),w.wave,w.hits,w.cars[0].hp].join('/'));
 }console.log(kind,runs.join(' '))
}
