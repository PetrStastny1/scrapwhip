// Controlled counterfactual skill fixtures, using the shipped deterministic
// engine. These fixtures modify test worlds on purpose; the full driver census
// separately plays unmodified production worlds with observable inputs.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const args=process.argv.slice(2),arg=(k,d)=>args.find(x=>x.startsWith('--'+k+'='))?.slice(k.length+3)??d;
const root=arg('root',path.join(__dirname,'..')),source=fs.readFileSync(path.join(root,'src/core.js'),'utf8'),S=Function(source+'\nreturn SW')();
const steps=(g,n,input,i=0)=>{for(let j=0;j<n;j++)S.tick(g,[input(j+i)],1/120)};
function isolated(a=0,dist=157,hp=1){
 const g=S.create('solo',73912),p=g.cars[0],e=g.foes[0];
 g.stuff=[];g.foes=[e];g.total=g.spawned;g.beat=999;
 Object.assign(e,{x:p.x+dist*Math.cos(a),y:p.y+dist*Math.sin(a),speed:0,entry:0,stun:999,hp,max:hp,ring:999,cool:0,vx:0,vy:0,dx:0,dy:0});
 return {g,p,e};
}
const passive=isolated();passive.g.foes=[];
steps(passive.g,120,()=>({}));
const e=passive.e,b=passive.p.balls[0];
Object.assign(e,{x:b.x,y:b.y,entry:0,stun:999,hp:1,max:1,speed:0});
passive.g.foes=[e];passive.g.wait=0;passive.g.state='run';
steps(passive.g,72,()=>({}));
const passiveWrecks=passive.g.hits;
let aimed=0,wrong=0,durableHits=[];
for(let i=0;i<32;i++){
 const a=i*Math.PI/16;
 const correct=isolated(a,157);steps(correct.g,32,j=>({aim:a,fire:j===0}));if(correct.g.hits===1)aimed++;
 const miss=isolated(a,157);steps(miss.g,32,j=>({aim:a+Math.PI*.82,fire:j===0}));if(miss.g.hits)wrong++;
 const tank=isolated(a,122,20);steps(tank.g,45,j=>({aim:a,fire:j===0}));durableHits.push(20-tank.e.hp);
}
let firstTarget=[];
for(let i=0;i<32;i++){
 let g,first=null;g=S.create('solo',37311+i*23,0,(k)=>{if(k==='wreck'&&first===null)first=g.clock;});
 const p=g.cars[0],target=g.foes[0],a=Math.atan2(target.y-p.y,target.x-p.x);
 steps(g,48,j=>({aim:a,fire:j===0}));firstTarget.push({seed:37311+i*23,wrecks:g.hits,first});
}
const initialSuccess=firstTarget.filter(f=>f.wrecks>=1&&f.first!==null&&f.first<=.40).length;
// Same forceful angular tow contact against normal/armored foes. A deliberate
// armed strike must still damage the hauler. This checks role behavior rather
// than just different maximum HP.
function glance(k){
 const {g,p,e}=isolated(0,157,3),b=p.balls[0],events=[];
 g.emit=(type)=>events.push(type);
 Object.assign(e,{k,x:b.x,y:b.y,hp:3,max:3,stun:999});
 p.omega=5;p.orbit=p.a+Math.PI;
 S.tick(g,[{x:Math.cos(p.a),y:Math.sin(p.a)}],1/120);
 return {damage:3-e.hp,shield:events.includes('shield')};
}
const normalGlance=glance(0),armoredGlance=glance(2),armoredDirect=isolated(0,157,3);
armoredDirect.e.k=2;steps(armoredDirect.g,32,j=>({aim:0,fire:j===0}));
const roleProof={normalGlance,armoredGlance,armoredDirectedDamage:3-armoredDirect.e.hp};
const report={sha256:createHash('sha256').update(source).digest('hex'),passiveWrecks,accurateHitCount:aimed,wrongAngleWrecks:wrong,durableHitDamageRange:[Math.min(...durableHits),Math.max(...durableHits)],firstTargetSuccess:initialSuccess,firstTargetWreckRange:[Math.min(...firstTarget.map(f=>f.first??Infinity)),Math.max(...firstTarget.map(f=>f.first??-Infinity))],firstTarget,durableHits,roleProof,method:'Controlled fixtures with no player movement, stationary foes except actual opening target. Wrong angle is 147.6° from the selected target. First-target test uses unmodified production spawn and a single aimed press.'};
if(args.includes('--verify-v2')){
 assert.equal(passiveWrecks,0,'resting chain must not kill');
 assert.equal(aimed,32,'full-power aimed hit must reach all 32 directions');
 assert.equal(wrong,0,'a deliberately wrong aim must not hit distant target');
 assert.equal(initialSuccess,32,'the obvious opening target should reward the correct first tap');
 assert.equal(roleProof.normalGlance.damage,1,'meaningful motion can still glance a normal foe');
 assert.equal(roleProof.armoredGlance.damage,0,'armored foe deflects passive contact');
 assert(roleProof.armoredGlance.shield,'armored deflect produces readable feedback signal');
 assert.equal(roleProof.armoredDirectedDamage,2,'armed deliberate strike gets through armor');
}
const out=arg('out',null);if(out){fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');}
console.log('PASS fixture census',JSON.stringify({...report,firstTarget:undefined,durableHits:undefined}));
