/* Scrapwhip 3 | local garage ledger. No network, SDK, or DOM dependency. */
const Progression=(()=>{
'use strict';
const key='scrapwhip.foundry.v3',previousKey=key+'.previous',legacyKey='scrapwhip.aim.v1';
const n=(x,lo=0,hi=999999999)=>Number.isFinite(x)?Math.max(lo,Math.min(hi,Math.floor(x))):lo;
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
const worldCount=()=>typeof Campaign!=='undefined'&&Campaign.worlds?.length||10;
const totalContracts=()=>typeof Campaign!=='undefined'&&Campaign.levels?.length||100;
const levelId=id=>typeof id==='string'&&/^W[0-9]{2}-[0-9]{2}$/.test(id)&&Number(id.slice(1,3))>=1&&Number(id.slice(1,3))<=worldCount()&&Number(id.slice(4))>=1&&Number(id.slice(4))<=Math.ceil(totalContracts()/worldCount());
const textPair=(en,cs)=>({en,cs});
const vSpec=[
 // id, name, skin, gate (# unique contracts), price, paint, speed, acceleration, handling, tire grip, mass, hp, reel coupling, English/Czech role.
 ['yellowjacket','Yellowjacket',0,0,0,'#ffcb18',1,1,1,1,1,7,1,'Muscle car • balanced pull, predictable slide.','Muscle car • vyrovnaný tah a čitelný smyk.'],
 ['icebreaker','Icebreaker',1,2,145,'#28e3fa',.94,1.08,1.12,1.19,.98,7,.94,'Rally hatch • grips hard; wide drifts take work.','Rally hatchback • drží stopu, do širokého smyku ho musíš poslat.'],
 ['firecracker','Firecracker',2,5,320,'#ff4537',1.04,1.24,1.20,.95,.75,5,1.04,'Buggy • explosive launch; light frame.','Bugina • ostrý start, ale lehký rám.'],
 ['acid-rush','Acid Rush',3,10,0,'#b9f82b',1.03,1.01,1.04,.74,.92,6,1.21,'Drift coupe • wide tailslides wind the chain fast.','Driftovací kupé • dlouhý smyk rychle roztočí řetěz.'],
 ['afterglow','Afterglow',4,17,660,'#fa6dcd',1.16,1.14,.91,.83,.98,5,1.06,'Hot rod • quick in a straight line, light on armor.','Hot rod • rychlý na rovince, slabší pancíř.'],
 ['midnight','Midnight',5,24,890,'#596187',.87,.91,.90,1.12,1.34,10,1.07,'Armored pickup • absorbs hits; turns slowly.','Obrněný pickup • snese náraz, zatáčí pomalu.'],
 ['ghost','Ghost',6,32,1150,'#f8f6df',1.17,1.07,1.10,1.13,.77,5,.88,'Sports coupe • precision and speed, less whip torque.','Sportovní kupé • přesná stopa a rychlost, menší síla švihu.'],
 ['sunstrike','Sunstrike',7,40,0,'#ff7722',.90,1.00,.87,1.07,1.41,9,1.17,'Monster truck • heavy pull; needs turning room.','Monster truck • těžký tah, potřebuje místo na otočku.'],
 ['rivet-king','Rivet King',14,48,1460,'#e6a14a',.91,.92,1.03,.96,1.22,8,1.21,'Demolition rig • powerful snap without top speed.','Demoliční speciál • prudký švih místo vysoké rychlosti.'],
 ['kiln-hauler','Kiln Hauler',15,60,1850,'#e87f65',.80,.84,.83,1.17,1.58,12,1.22,'Heavy hauler • deepest armor; brake early.','Tahač • nejtěžší pancíř, začni brzdit včas.'],
 ['switchback','Switchback',16,70,2260,'#9bfae5',1.20,1.13,1.17,1.16,.71,5,.86,'Track prototype • surgical slaloms, fragile hull.','Okruhový prototyp • přesný ve slalomu, křehká karoserie.'],
 ['event-horizon','Event Horizon',17,100,0,'#c7a6ff',1.08,1.07,1.11,.88,1.10,7,1.17,'Champion prototype • fast directional transitions with a loose rear.','Šampionský prototyp • rychle mění směr a rád přetáčí záď.']
];
const vehicles=vSpec.map(([id,name,skin,at,price,color,speed,accel,handling,grip,mass,hp,spin,en,cs])=>({id,name,skin,at,price,color,en:name,cs:name,description:textPair(en,cs),stats:{speed,accel,handling,grip,mass,hp,spin}}));
const balls=[
 // id, en, cs, gate, price, mass, radius, damage, color, EN/CZ sidegrade
 ['iron','Foundry iron','Litina',0,0,1,1,1,'#c1cbd2','Balanced head with a clean rebound.','Vyvážená koule s čitelným odrazem.'],
 ['heavy','Counterweight','Protizávaží',4,240,1.36,1.08,1.10,'#c89257','More impact; slower to redirect.','Tvrdší náraz, pomalejší změna směru.'],
 ['spike','Sawtooth','Pilový zub',10,430,1.08,.94,1.09,'#f1bc72','Small contact patch, punishing direct hits.','Menší zásahová plocha, tvrdší přímý zásah.'],
 ['arc','Arc coil','Výbojka',20,0,.92,.95,.88,'#77f1ff','A charged impact arcs to a nearby rival.','Při nabitém zásahu přeskočí výboj na blízkého soupeře.'],
 ['blast','Furnace core','Žárové jádro',35,980,1.19,1.08,.90,'#ff884d','Heavy impacts send a short blast outward.','Tvrdý zásah vyšle krátkou tlakovou vlnu.'],
 ['twin','Split axle','Dvojosa',50,0,.76,.83,.80,'#f6d554','Two smaller heads cover complementary arcs.','Dvě menší koule pokryjí různé části oblouku.'],
 ['magnet','Flux magnet','Magnet',59,1380,1.03,.94,.92,'#de86ff','Magnetic pull draws salvage into reach.','Magnet přitáhne díly na dosah.'],
 ['yo-yo','Return spring','Vratná pružina',80,0,.83,.88,.94,'#9bf6c9','Spring return trades raw force for a tighter reversal.','Pružný návrat mění sílu nárazu za hbitou změnu směru.']
].map(([id,en,cs,at,price,ballMass,ballRadius,damage,color,de,dc])=>({id,name:en,en,cs,at,price,color,description:textPair(de,dc),stats:{ballMass,ballRadius,damage}}));
const chains=[
 ['stock','Forged link','Kovaný řetěz',0,0,1,1,'An all-purpose towing chain.','Univerzální tažný řetěz.'],
 ['short','Box link','Krátký článkový',1,0,.82,1.17,'Shorter, tighter arc; easy near walls.','Kratší, přesnější oblouk pro jízdu podél stěn.'],
 ['long','Dock cable','Přístavní lano',13,450,1.18,.88,'Wide reach, longer recovery.','Širší dosah, delší návrat.'],
 ['elastic','Spring braid','Pružný oplet',30,0,1.03,.71,'Loose damping preserves the returning swing.','Slabší tlumení zachová energii vratného švihu.']
].map(([id,en,cs,at,price,chainLength,chainDamping,de,dc])=>({id,name:en,en,cs,at,price,description:textPair(de,dc),stats:{chainLength,chainDamping}}));
const parts=[
 ['engine','Engine','Motor','Acceleration and top speed','Zrychlení a rychlost'],
 ['chassis','Suspension','Podvozek','Steering response and tire grip','Odezva řízení a přilnavost'],
 ['armor','Roll cage','Pancíř','One extra health point per grade','Jeden bod zdraví za stupeň'],
 ['nitro','Nitro tank','Nitro','More effective boost','Účinnější nitro'],
 ['chain','Chain rig','Závěs řetězu','Reach and spin coupling','Dosah a přenos švihu'],
 ['ball','Striker plate','Plášť koule','Ball inertia and impact','Setrvačnost a síla zásahu']
].map(([id,en,cs,de,dc])=>({id,name:en,en,cs,description:textPair(de,dc),at:0,price:160,grades:[160,380,820,1420],max:4}));
const list={vehicle:vehicles,ball:balls,chain:chains,part:parts};
const field={vehicle:'vehicle',ball:'ball',chain:'chain'},inventory={vehicle:'vehicles',ball:'balls',chain:'chains'};
const defaults={vehicle:vehicles[0].id,ball:balls[0].id,chain:chains[0].id};
const count=s=>Object.keys(s.records||{}).length;
const starCount=s=>Object.values(s.records||{}).reduce((a,r)=>a+r.stars,0);
const badges=[
 ['first','First spark','První jiskra','Finish a contract.','Dokonči zakázku.',s=>count(s)>0],
 ['flawless','Three of a kind','Tři zlaté','Earn three stars on one contract.','Získej tři hvězdy za zakázku.',s=>Object.values(s.records).some(r=>r.stars===3)],
 ['boss','Big game','Velká kořist','Beat a district boss.','Poraz bosse čtvrti.',s=>Object.keys(s.records).some(id=>id.endsWith('-10'))],
 ['tuner','Hands dirty','Špinavé ruce','Fit the first permanent part.','Namontuj první trvalé vylepšení.',s=>Object.values(s.tuning).some(x=>x>0)],
 ['stable','Full pit lane','Plná boxová ulička','Own four vehicles.','Vlastni čtyři vozidla.',s=>s.vehicles.length>=4],
 ['toolbox','Toolbox','Výbava','Own four ball heads.','Vlastni čtyři typy koulí.',s=>s.balls.length>=4],
 ['waves','Against the tide','Proti přílivu','Reach wave five in the endless arena.','Dostaň se do páté nekonečné vlny.',s=>s.wave>=5],
 ['stars','Star chaser','Lovec hvězd','Collect 50 contract stars.','Nasbírej 50 hvězd za zakázky.',s=>starCount(s)>=50],
 ['half','Halfway home','V půli cesty','Finish 50 distinct contracts.','Dokonči 50 různých zakázek.',s=>count(s)>=50],
 ['garage','Master mechanic','Mistr mechanik','Max out three part types.','Vylepši tři součásti na maximum.',s=>Object.values(s.tuning).filter(x=>x===4).length>=3],
 ['crown','Foundry champion','Šampion slévárny','Finish every contract.','Dokonči všechny zakázky.',s=>count(s)>=totalContracts()],
 ['gold','Triple crown','Trojitá koruna','Earn all 300 stars.','Získej všech 300 hvězd.',s=>starCount(s)>=totalContracts()*3]
].map(([id,en,cs,de,dc,test])=>({id,name:en,en,cs,description:textPair(de,dc),test}));
const catalog=(kind,id)=>list[kind]?.find(x=>x.id===id);
const cleanRecord=r=>({stars:n(r.stars,1,3),score:n(r.score),ms:n(r.ms,0,86400000)});
const sync=s=>{
 for(const k of Object.keys(field)){
  const inv=s[inventory[k]],owned=new Set(inv);
  for(const entry of list[k])if(entry.price===0&&count(s)>=entry.at&&!owned.has(entry.id)){inv.push(entry.id);owned.add(entry.id)}
  if(!owned.has(s[k]))s[k]=defaults[k];
 }
 s.skin=catalog('vehicle',s.vehicle)?.skin||0;
 s.owned=vehicles.slice(0,8).map(car=>s.vehicles.includes(car.id));
 for(const b of badges)if(b.test(s)&&!s.achievements.includes(b.id))s.achievements.push(b.id);
 return s;
};
function from(raw={},opts={}){
 const a=obj(raw),old=a.version!==3,boolean=(k,f)=>typeof a[k]==='boolean'?a[k]:f;
 const s={version:3,serial:n(a.serial),skin:0,nuts:n(a.nuts),best:n(a.best),wave:n(a.wave),daily:n(a.daily),date:n(a.date,0,4294967295),sound:boolean('sound',true),music:boolean('music',true),cs:boolean('cs',!!opts.cs),reduce:boolean('reduce',!!opts.reduce),records:{},tuning:{},achievements:[]};
 for(const k of Object.keys(field)){
  const inv=inventory[k];
  s[inv]=[defaults[k],...list[k].filter(row=>row.id!==defaults[k]&&(!old&&Array.isArray(a[inv])&&a[inv].includes(row.id)||old&&k==='vehicle'&&row.skin<8&&a.owned?.[row.skin]===true)).map(row=>row.id)];
  if(!old&&Array.isArray(a[inv]))s[inv]=[...new Set([defaults[k],...a[inv].filter(id=>list[k].some(row=>row.id===id))])];
  s[k]=old?(k==='vehicle'?vehicles.slice(0,8).find(row=>row.skin===n(a.skin))?.id:defaults[k]):a[k];
 }
 for(const p of parts)s.tuning[p.id]=old?0:n(obj(a.tuning)[p.id],0,p.max);
 if(!old){
  for(const [id,r] of Object.entries(obj(a.records)))if(levelId(id)&&r&&typeof r==='object'&&Number.isInteger(r.stars)&&r.stars>0)s.records[id]=cleanRecord(r);
  s.achievements=[...new Set(Array.isArray(a.achievements)?a.achievements.filter(id=>badges.some(b=>b.id===id)):[])];
 }
 return sync(s);
}
function storedObject(storage,k){try{const v=JSON.parse(storage?.getItem(k)||'null');return v&&typeof v==='object'&&!Array.isArray(v)?v:null}catch{return null}}
function good(v){return v&&v.version===3&&Number.isInteger(v.serial)&&v.serial>=0&&v.records&&typeof v.records==='object'&&!Array.isArray(v.records)&&Array.isArray(v.vehicles)&&typeof v.nuts==='number'}
function read(storage,opts={}){const pair=[storedObject(storage,key),storedObject(storage,previousKey)].filter(good).sort((a,b)=>b.serial-a.serial);return from(pair[0]||storedObject(storage,legacyKey)||{},opts)}
function write(storage,s){
 if(!storage)return false;
 try{
  sync(s);
  // Preserve the most recent valid slot before replacing the primary. Do not
  // erase a good fallback when the primary is corrupt or quota is exhausted.
  const primary=storedObject(storage,key),backup=storedObject(storage,previousKey);
  const latest=Math.max(n(s.serial),good(primary)?n(primary.serial):0,good(backup)?n(backup.serial):0),serial=latest+1;
  const data=JSON.stringify({...s,serial});
  if(good(primary)&&(!good(backup)||primary.serial>=backup.serial))try{storage.setItem(previousKey,JSON.stringify(primary))}catch{}
  storage.setItem(key,data);s.serial=serial;return true;
 }catch{return false}
}
function info(s,k,id){
 const e=catalog(k,id);if(!e)return null;
 const part=k==='part',lv=part?n(s.tuning[id],0,e.max):0,max=part?e.max:1,owned=part?lv>=max:s[inventory[k]].includes(id);
 const at=part?[0,5,18,40][lv]??40:e.at,price=part?(lv<max?e.grades[lv]:0):e.price;
 const need=Math.max(0,at-count(s)),eligible=owned||need===0,active=!part&&s[k]===id,canBuy=eligible&&!owned&&s.nuts>=price;
 return {owned,eligible,active,price,at,need,level:lv,max,canBuy};
}
function choose(s,k,id){
 const t=info(s,k,id);if(!t||!t.owned&&!t.canBuy||k==='part'&&t.owned)return false;
 if(!t.owned){s.nuts-=t.price;if(k==='part')s.tuning[id]++;else s[inventory[k]].push(id)}
 if(k!=='part')s[k]=id;
 sync(s);return true;
}
function complete(s,id,stars,score,seconds){
 if(!levelId(id)||!Number.isInteger(stars)||stars<1||stars>3||!Number.isFinite(seconds)||seconds<=0)return {first:false,earned:0,stars:0};
 const o=s.records[id],first=!o,delta=Math.max(0,stars-(o?.stars||0)),world=Number(id.slice(1,3)),boss=id.endsWith('-10'),ms=n(Math.round(seconds*1000),1,86400000);
 const earned=(first?48+world*5+(boss?100:0):0)+delta*16;
 s.records[id]={stars:Math.max(o?.stars||0,stars),score:Math.max(o?.score||0,n(score)),ms:o?.ms?Math.min(o.ms,ms):ms};
 s.nuts=n(s.nuts+earned);sync(s);return {first,earned,stars:s.records[id].stars,score:s.records[id].score,seconds:s.records[id].ms/1000};
}
function isOpen(s,id,ids){if(!levelId(id))return false;if(s.records[id])return true;
 const i=ids?ids.indexOf(id):(Number(id.slice(1,3))-1)*10+Number(id.slice(4))-1;if(i<0)return false;if(!i)return true;
 const prev=ids?ids[i-1]:'W'+String(Math.floor((i-1)/10)+1).padStart(2,'0')+'-'+String((i-1)%10+1).padStart(2,'0');return !!s.records[prev]
}
function loadout(s){
 const v=catalog('vehicle',s.vehicle)||vehicles[0],b=catalog('ball',s.ball)||balls[0],c=catalog('chain',s.chain)||chains[0],t=s.tuning;
 const l={skin:v.skin,vehicle:v.id,ball:b.id,chain:c.id,...v.stats,...b.stats,...c.stats,boost:1+.055*t.nitro,visualGrade:Object.values(t).reduce((x,y)=>x+y,0)};
 l.speed*=1+.012*t.engine;l.accel*=1+.035*t.engine;l.handling*=1+.025*t.chassis;l.grip*=1+.012*t.chassis;l.hp+=t.armor;l.mass*=1+.014*t.armor;l.spin*=1+.023*t.chain;l.chainLength*=1+.018*t.chain;l.ballMass*=1+.025*t.ball;l.damage*=1+.018*t.ball;return l;
}
function nextReward(s){
 const done=count(s),choices=[];
 for(const k of ['vehicle','ball','chain'])for(const e of list[k])if(!s[inventory[k]].includes(e.id)){const t=info(s,k,e.id);choices.push({kind:k,id:e.id,name:e.name,en:e.en,cs:e.cs,at:t.at,need:t.need,price:t.price,shortfall:Math.max(0,t.price-s.nuts),done})}
 return choices.sort((a,b)=>(a.need>0)-(b.need>0)||a.need-b.need||a.shortfall-b.shortfall||a.price-b.price)[0]||null;
}
// The bank reads a lifetime-within-this-run quantity. Calling it repeatedly
// on pause/menu or collecting existing drops never renews earlier earnings.
function arenaPay(g){
 if(!g||!['solo','daily','endless'].includes(g.mode))return 0;
 const loot=n(g.loot),waves=n(g.wave-1);
 return Math.floor(Math.min(loot,12)+.65*Math.min(Math.max(0,loot-12),88)+.34*Math.min(Math.max(0,loot-100),300)+.16*Math.max(0,loot-400)+6*waves);
}
const summary=s=>({completed:count(s),stars:starCount(s),vehicles:s.vehicles.length,balls:s.balls.length,chains:s.chains.length,badges:s.achievements.length,grades:Object.values(s.tuning).reduce((a,b)=>a+b,0)});
return {key,legacyKey,previousKey,vehicles,balls,chains,parts,badges,from,read,write,sync,info,choose,complete,isOpen,summary,nextReward,loadout,arenaPay};
})();
