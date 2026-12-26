const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),{SW,P}=Function(['progression','core'].map(n=>fs.readFileSync(path.join(root,'src/'+n+'.js'),'utf8')).join('\n')+'\nreturn {SW,P:Progression}')();
const all=[],expected=P.vehicles.length*P.balls.length*P.chains.length;assert.equal(expected,384);
for(const v of P.vehicles)for(const b of P.balls)for(const c of P.chains){const s=P.from({});s.vehicle=v.id;s.ball=b.id;s.chain=c.id;
 const load=P.loadout(s),g=SW.create('solo',31337,v.skin,()=>{},load);const p=g.cars[0];assert.equal(p.max,load.hp);assert.equal(p.ballType,b.id);assert.equal(p.chainType,c.id);let peak=0,maxReach=0;
 for(let j=0;j<840;j++){
  const a=j<200?.4:j<360?2.36:j/120*1.41;SW.tick(g,[{x:Math.cos(a),y:Math.sin(a),boost:j===400,fire:j%69===0,aim:a-.28}]);
  for(const z of p.balls){assert([z.x,z.y,z.vx,z.vy,z.energy,z.tension].every(Number.isFinite));peak=Math.max(peak,z.speed);maxReach=Math.max(maxReach,Math.hypot(z.x-p.ax,z.y-p.ay));}
 }
 assert(peak>70&&p.balls.length===(b.id==='twin'?2:1));all.push({vehicle:v.id,ball:b.id,chain:c.id,peak:+peak.toFixed(2),maximumObservedReach:+maxReach.toFixed(2),hits:g.hits});
}
const d=path.join(root,'evidence/qa-v3');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/loadouts.json',JSON.stringify({seed:31337,stepsPerLoadout:840,runs:all},null,2));
console.log('PASS '+all.length+' equipment combinations, 840 production ticks each; all finite, observed motion, correct ball count and assigned HP. No physical device claim.');
