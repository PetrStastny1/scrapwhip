'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const regression=fs.readFileSync(path.join(__dirname,'../src/progression.js'),'utf8'),P=Function(regression+';return Progression')();
const ids=Array.from({length:100},(_,i)=>'W'+String(1+Math.floor(i/10)).padStart(2,'0')+'-'+String(1+i%10).padStart(2,'0'));
const bank=(seed={})=>{const m=new Map(Object.entries(seed));return {m,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
const fresh=()=>P.from({}, {cs:true,reduce:true});
let s=fresh();
assert.equal(s.cs,true);assert.equal(s.reduce,true);assert.equal(s.sound,true);assert.equal(s.music,true);assert.equal(s.skin,0);
assert.deepEqual(P.summary(s),{completed:0,stars:0,vehicles:1,balls:1,chains:1,badges:0,grades:0});
assert.equal(P.nextReward(s).id,'short');assert.equal(P.isOpen(s,ids[0],ids),true);assert.equal(P.isOpen(s,ids[1],ids),false);
const old={skin:7,owned:[true,false,true,false,false,false,false,true],nuts:19000,best:30000,wave:9,daily:420,date:4100000000,sound:false,reduce:true,cs:false};
const db=bank({[P.legacyKey]:JSON.stringify(old)}),legacyRaw=db.getItem(P.legacyKey);
let migrated=P.read(db);assert.equal(migrated.skin,7);assert.equal(migrated.vehicle,'sunstrike');assert.equal(migrated.nuts,19000);assert.equal(migrated.daily,420);assert.equal(migrated.date,4100000000);assert.equal(migrated.best,30000);assert.deepEqual(migrated.owned,old.owned);assert.equal(migrated.cs,false);assert.equal(migrated.sound,false);assert.equal(migrated.reduce,true);assert.equal(migrated.achievements.includes('waves'),true);
assert.equal(P.write(db,migrated),true);assert.deepEqual(P.read(db),migrated);assert.equal(db.getItem(P.legacyKey),legacyRaw);
migrated.nuts=12345;assert.equal(P.write(db,migrated),true);db.m.set(P.key,'{trun');assert.equal(P.read(db).nuts,19000);
assert.equal(P.read(null).skin,0);assert.equal(P.write(null,fresh()),false);
const blocked={getItem(){throw Error('denied')},setItem(){throw Error('denied')}};assert.equal(P.read(blocked).vehicle,'yellowjacket');assert.equal(P.write(blocked,s),false);
const quota=bank({[P.key]:JSON.stringify({...migrated,serial:9})});quota.setItem=()=>{throw Error('quota')};assert.equal(P.write(quota,s),false);assert.equal(P.read(quota).serial,9);
assert.equal(P.read(bank({[P.key]:'{}',[P.previousKey]:'null',[P.legacyKey]:JSON.stringify({skin:2000,owned:[false],nuts:-3,best:'NaN'})})).nuts,0);
assert.equal(P.from({version:3,vehicle:'unknown',ball:'x',chain:null,owned:[],nuts:-13,records:{OTHER:{stars:5},'W01-01':{stars:-1}}}).skin,0);
assert.equal(P.complete(s,'TRAIN',3,9999,3).earned,0);assert.equal(P.complete(s,ids[0],3,9999,-1).earned,0);assert.equal(P.choose(s,'ball','does-not-exist'),false);
let gain=0;
for(let i=0;i<100;i++){
 assert.equal(P.isOpen(s,ids[i],ids),true);
 assert.equal(P.isOpen(s,ids[i]),true);
 if(i<99)assert.equal(P.isOpen(s,ids[i+1],ids),false);
 const first=P.complete(s,ids[i],1,1000+i,50);assert.equal(first.first,true);assert(first.earned>0);gain+=first.earned;
 const improved=P.complete(s,ids[i],3,2500+i,42.01);assert.equal(improved.first,false);assert.equal(improved.earned,32);gain+=improved.earned;
 const spam=P.complete(s,ids[i],3,1,80);assert.equal(spam.earned,0);assert.equal(s.records[ids[i]].ms,42010);assert.equal(s.records[ids[i]].score,2500+i);assert.equal(s.records[ids[i]].stars,3);
 if(i===0){assert(s.chains.includes('short'));assert.equal(P.choose(s,'chain','short'),true);assert.equal(P.loadout(s).chainLength,.82)}
 if(i===5){const x=P.from(s);x.nuts=999999;assert.equal(P.info(x,'vehicle','ghost').canBuy,false);assert.equal(P.info(x,'vehicle','event-horizon').canBuy,false);assert.equal(P.info(x,'ball','twin').canBuy,false)}
}
assert.equal(s.nuts,gain);assert.equal(P.summary(s).completed,100);assert.equal(P.summary(s).stars,300);assert(s.vehicles.includes('event-horizon'));assert(s.achievements.includes('gold'));assert(s.achievements.includes('crown'));assert.equal(s.achievements.length,new Set(s.achievements).size);
const priceTotals={};for(const [kind,catalog] of Object.entries({vehicle:P.vehicles,ball:P.balls,chain:P.chains,part:P.parts}))priceTotals[kind]=catalog.reduce((a,e)=>a+(e.grades?.reduce((a,b)=>a+b,0)??e.price),0);
const winnerBank=s.nuts;
for(const kind of ['vehicle','ball','chain'])for(const x of ({vehicle:P.vehicles,ball:P.balls,chain:P.chains}[kind])){
 assert.equal(P.choose(s,kind,x.id),true,kind+' '+x.id+' affordable after campaign');
 assert.equal(P.info(s,kind,x.id).active,true);
 const left=s.nuts;
 assert.equal(P.choose(s,kind,x.id),true);assert.equal(s.nuts,left,'equipping existing gear free');
 assert.equal(P.loadout(s)[kind],x.id);
}
assert(s.nuts>=0);assert.equal(P.nextReward(s),null);
const samples=P.vehicles.map(v=>{P.choose(s,'vehicle',v.id);let t=P.loadout(s);return [t.speed,t.accel,t.handling,t.grip,t.mass,t.hp,t.spin].join(',')});assert.equal(new Set(samples).size,12);assert.equal(new Set(P.vehicles.map(v=>v.skin)).size,12);
for(const v of P.vehicles){assert(v.en&&v.cs&&v.description.cs);assert.deepEqual(Object.keys(v.stats),['speed','accel','handling','grip','mass','hp','spin'])}
const upgradeSave=P.from(s);upgradeSave.nuts=999999;
const baseline=P.loadout(upgradeSave);
for(const p of P.parts){for(let i=0;i<4;i++){let before=upgradeSave.nuts;assert(P.choose(upgradeSave,'part',p.id));assert.equal(upgradeSave.nuts,before-p.grades[i]);assert.equal(upgradeSave.tuning[p.id],i+1)}assert.equal(P.choose(upgradeSave,'part',p.id),false)}
const tuned=P.loadout(upgradeSave);for(const field of ['speed','accel','handling','grip','hp','spin','boost','chainLength','ballMass','damage'])assert(tuned[field]>baseline[field],field);
assert.equal(tuned.visualGrade,24);assert(upgradeSave.achievements.includes('garage'));assert.equal(P.summary(upgradeSave).grades,24);assert.equal(P.write(db,upgradeSave),true);assert.deepEqual(P.read(db),upgradeSave);
for(const mode of ['training','campaign','duel','boss'])assert.equal(P.arenaPay({mode,loot:50,wave:3}),0);
let paid=0,previous=-1;for(let i=0;i<1000;i++){const total=P.arenaPay({mode:'solo',loot:i,wave:1+Math.floor(i/40)});assert(total>=previous);const delta=Math.max(0,total-paid);paid+=delta;assert.equal(paid,total);assert.equal(Math.max(0,total-paid),0);previous=total}
console.log('PASS 100 sequential gates, independent records/stars, five invalid saves/fallbacks, non-destructive v2 migration, idempotent rewards, 12 vehicles, 8 ball heads, 4 chains, 24 permanent upgrades, 1000 repeatable arena pay checks');
console.log(JSON.stringify({threeStarCampaign:gain,allGear:priceTotals.vehicle+priceTotals.ball+priceTotals.chain,allUpgrades:priceTotals.part,partsRemainingAfterAllGear:s.nuts,allCosts:priceTotals,gradeDefense:tuned.hp-baseline.hp}));
