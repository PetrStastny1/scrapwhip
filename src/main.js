const $=id=>document.getElementById(id);
const screenCanvas=$('screen'),ctx=screenCanvas.getContext('2d',{alpha:false}),ui=$('ui'),pic=$('hero');
const mk=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
const A=Art(mk),title=Title(A),motor=Motor(),scene=Scene(A,motor.sound);
const storageKey=Progression.key,lowMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
let stored=false;
function localStore(){try{return localStorage}catch(e){return null}}
const saveDefaults={cs:/^cs|^sk/.test(navigator.language),reduce:lowMotion};
let profileStorage=localStore();
let save=Progression.read(profileStorage,saveDefaults);
function persist(){stored=Progression.write(profileStorage,save)}
async function hydratePortal(){
 const lang=bridge.locale?.(),defaults={...saveDefaults,cs:lang?/^cs|^sk/i.test(lang):saveDefaults.cs};
 if(EDITION.startsWith('crazygames')&&bridge.hasData?.()){
  profileStorage={getItem:k=>bridge.getItem(k),setItem:(k,v)=>{if(!bridge.setItem(k,v))throw Error('Storage unavailable')}};
  save=Progression.read(profileStorage,defaults);
  bridge.onAccount?.(()=>{game=null;clearKeys();save=Progression.read(profileStorage,defaults);go('home');soundState()});
 }else save=Progression.read(profileStorage,defaults);
 bridge.onSettings?.(soundState);soundState();persist();bridge.loaded?.();
}
const L=(en,cs)=>save.cs?cs:en,fmt=x=>Math.round(x).toLocaleString(save.cs?'cs-CZ':'en-US');
const dayNumber=()=>Math.floor(Date.now()/86400000);
function dailySeed(){return Math.imul(dayNumber(),1664525)+1013904223>>>0}
let recordAtStart=0,game=null,state='load',previous='ready',menuTime=0,dirty=true,W=800,H=450,dpr=1,banked=0,newRecord=false,bonus=0,
    stopped=false,blocked=false,chosen=0,lastPaint=0,last=0,remainder=0,armed=0,snapshot=false;
let mouse=null;const pending=[null,null];
const keys=new Set(),sticks=new Map(),nitro=[false,false],lastTap=[-1e4,-1e4];
function clearKeys(){keys.clear();sticks.clear();pending.fill(null);mouse=null;nitro.fill(false);lastTap.fill(-1e4);remainder=0}
function soundState(){motor.set(save.sound,blocked||stopped||document.hidden||!!bridge.muted?.(),save.music!==false)}
const bridge=Portal(EDITION==='poki'?window.PokiSDK:null,b=>{blocked=b;if(b)clearKeys();soundState()},{edition:EDITION,deferLoaded:true});
let contractRecorded=false,contractAward=0,contractUnlocks=[],lastGDAttempt=false,celebrateUntil=0;
function deposit(complete=false){
 if(!game||game.duel)return;
 if(game.contract){
  if(complete&&!contractRecorded&&game.contract.result?.won&&game.mode==='contract'){
   const r=game.contract.result,previousItems=new Set([...save.vehicles,...save.balls,...save.chains,...save.achievements]);
   const outcome=Progression.complete(save,game.contract.id,r.stars,r.score,r.seconds);contractAward=outcome?.earned||0;
   contractUnlocks=[...Progression.vehicles,...Progression.balls,...Progression.chains,...Progression.badges].filter(x=>!previousItems.has(x.id)&&[...save.vehicles,...save.balls,...save.chains,...save.achievements].includes(x.id));
   contractRecorded=true;persist();
  }
  return;
 }
 const bounty=Progression.arenaPay?Progression.arenaPay(game):Math.max(0,Math.floor(Math.sqrt(Math.max(0,game.loot))*4));
 const gain=bounty-banked;if(gain>0){save.nuts+=gain;banked=bounty}
 if(!game.daily)save.wave=Math.max(save.wave,game.wave);
 if(game.daily){
  if(save.date!==game.seed){save.date=game.seed;save.daily=0}
  save.daily=Math.max(save.daily,game.score);
 }else save.best=Math.max(save.best,game.score);
 if(complete)newRecord=game.score>recordAtStart;
 Progression.sync(save);persist();
}
async function start(mode,seed,id){
 if(bridge.isGD&&!lastGDAttempt){
  lastGDAttempt=true;await bridge.preroll?.();
 }
 banked=0;newRecord=false;bonus=0;contractRecorded=false;contractAward=0;contractUnlocks=[];
 const isContract=['contract','training','boss'].includes(mode);
 const level=id&&Campaign.levels.find(l=>l.id===id);
 const actualSeed=seed??(mode==='daily'?dailySeed():isContract?((level?.index??0)+1009*(1+(level?.world??0)))>>>0:Math.floor(Math.random()*4294967296));
 game=SW.create(isContract?'solo':mode,actualSeed,save.skin,scene.effect,Progression.loadout(save));
 if(isContract){Campaign.start(game,id||'TRAIN',{bossRush:mode==='boss'});game.mode=mode;if(level)mapWorld=level.world;}
 recordAtStart=game.daily?(save.date===game.seed?save.daily:0):save.best;
 scene.set(game,save.reduce);go('ready');
}
function go(next){
 if(state==='ad'&&blocked)return;
 if(next!=='run'){motor.drive();clearKeys()}
 if(next==='shop'||next==='pause')deposit();
 if(next==='end'){deposit(true);bonus=0}
 if(next==='celebrate'){deposit(true);celebrateUntil=performance.now()+(save.reduce?350:900)}
 if(next==='garage'){garageKind='vehicle';garageIndex=Math.max(0,Progression.vehicles.findIndex(v=>v.skin===save.skin));chosen=save.skin}
 if(['home','map','bosses','achievements'].includes(next)){if(game&&state!=='end')deposit(true);game=null}
 state=next;armed=performance.now()+((state==='shop'||state==='bout'||state==='end')?295:0);
 bridge.active(state==='run');remainder=0;dirty=true;renderUI();
 if(state==='run'&&document.hidden)pause();
}
function pause(){
 if(state!=='ready'&&state!=='run')return;
 previous=state;go('pause')
}
function resume(){if(state==='pause')go(previous)}
function openDrive(){if(state==='ready'){motor.unlock();go('run')}}
function uiButton(k,label,kind='slab',aria=''){
 return '<button type="button" class="'+kind+'" data-action="'+k+'" '+(aria?'aria-label="'+aria+'"':'')+'>'+label+'</button>'
}
function options(nuts=false){
 return '<div class="tools">'+(nuts?'<div class="coin">'+icon('nut')+fmt(save.nuts)+'</div>':'')+
 uiButton('lang',L('EN','CZ'),'tool',L('Switch to Czech','Přepnout do angličtiny'))+
 uiButton('sound',icon(save.sound?'sound':'mute'),'tool',save.sound?L('Mute effects','Ztlumit efekty'):L('Enable effects','Zapnout efekty'))+uiButton('music',save.music!==false?'♪':'♪×','tool music-tool',L('Toggle music','Přepnout hudbu'))+'</div>'
}
function wrap(html){return '<div class="veil"><div class="panel">'+html+'</div></div>'}
function controls(){
 if(game?.duel)return coarse?L('Drag on your half. Turn sharply to whip. Double-tap to boost.','Táhni na své polovině. Prudce zatoč pro švih. Dvakrát klepni pro nitro.'):L('P1: WASD + Shift. P2: Arrows + Enter. Turn sharply to whip.','P1: WASD + Shift. P2: Šipky + Enter. Prudce zatoč pro švih.');
 return coarse?L('Hold and drag to drive. Turn sharply to build ball speed; lift to guide a moving ball.','Drž a táhni pro jízdu. Prudce zatoč pro roztočení koule; puštěním usměrni roztočenou kouli.'):L('Steer with mouse, arrows or WASD. Turn sharply to build momentum. Space boosts.','Řiď myší, šipkami nebo WASD. Prudce zatoč a roztoč kouli. Mezerník spouští nitro.');
}
function tip(){
 return [L('Build momentum by driving, then swing past a target.','Rozjeď se, prudce zatoč a švihni kolem cíle.'),
 L('Ram through cars with nitro. Each wreck refills it a bit.','S nitrem můžeš prorazit auta. Za každý vrak se trochu dobije.'),
 L('Keep wrecking cars to build a score multiplier.','Nič auta rychle za sebou a zvyš násobič skóre.'),
 L('Crates can repair you. Exploding barrels damage nearby enemies.','Bedny tě můžou opravit. Výbušné sudy poškodí auta v okolí.'),
 L('Watch the red warning circles and move out of their way.','Pozor na červené varovné kruhy. Včas z nich vyjeď.')][Math.min(4,Math.max(0,game.wave-1))]
}
const escUI=x=>String(x??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
const statusCell=(key,label,value,cls='')=>`<div class="status-cell ${cls}"><small>${label}</small><strong data-hud="${key}">${value}</strong></div>`;
function healthHUD(id,p,label){
 return `<div class="health-hud p${id}" data-health="${id}" role="group" aria-label="${label}"><div><small>${icon('heart')}${label}</small><strong data-hud="hp${id}">${p.hp}/${p.max}</strong></div><div class="health-meter"><i data-hud="hpbar${id}" style="--pct:${100*p.hp/Math.max(1,p.max)}%"></i></div></div>`;
}
function gameplayHUD(){
 const p=game.cars[0],ready=state==='ready';
 const brief=game.duel?(coarse?L('Drag on your half • Turn sharply','Táhni na své polovině • Prudce zatoč'):L('P1 WASD + Shift • P2 Arrows + Enter','P1 WASD + Shift • P2 šipky + Enter')):L('Drive • Turn • Whip','Rozjeď se • Zatoč • Švihni');
 const detail=game.duel?(coarse?L('Double-tap to boost','Dvakrát klepni pro nitro'):L('Momentum powers the ball','Koule získává sílu jízdou')):L('Build ball speed, swing past targets','Roztoč kouli a švihni kolem cílů');
 const mission=game.contract?Campaign.hud(game,save.cs):null;
 const label=mission?mission.title:game.daily?L('DAILY RUN','DENNÍ JÍZDA'):game.duel?L('2 PLAYER DUEL','DUEL 2 HRÁČŮ'):L('SOLO RUN','Sólo jízda');
 return `<section class="game-hud ${game.duel?'duel-hud':'solo-hud'}" aria-label="${label}">
  <div class="hud-top">${game.duel?
   '<div class="duel-racer"><b>P1</b>'+healthHUD(0,p,L('HEALTH','ZDRAVÍ'))+'<strong data-hud="match0">'+game.win[0]+'</strong></div>'+statusCell('clock',L('ROUND '+game.bout,'KOLO '+game.bout),Math.ceil(55-game.age),'timer')+'<div class="duel-racer"><b>P2</b>'+healthHUD(1,game.cars[1],L('HEALTH','ZDRAVÍ'))+'<strong data-hud="match1">'+game.win[1]+'</strong></div>'
  :'<div class="score-wrap">'+statusCell('score',L('SCORE','SKÓRE'),fmt(game.score),'score-cell')+healthHUD(0,p,L('HEALTH','ZDRAVÍ'))+'</div><div class="hud-target">'+statusCell('wave',game.daily||mission?L('TIME','ČAS'):L('WAVE','VLNA'),mission?Math.ceil(mission.remaining)+'s':game.daily?Math.ceil(game.rem)+'s':game.wave,'wave-cell')+'<div class="wreck-progress"><small>'+icon('car')+'<span data-hud="wrecks">'+game.kills+'/'+game.total+'</span></small><div class="health-meter"><i data-hud="wreckbar" style="--pct:0%"></i></div></div></div>'+statusCell('loot',L('PARTS','DÍLY'),fmt(game.loot),'loot-cell')
  }${uiButton('pause',icon('pause'),'action pause-button',L('Pause','Pauza'))}</div>
  ${mission?`<div class="mission-hud"><strong data-hud="objective">${escUI(mission.objective)}</strong><span data-hud="missionProgress">${escUI(mission.progress)}</span><small data-hud="missionBonus">${escUI(mission.bonus)}</small></div>`:''}
  ${game.duel?'':`<div class="combo-pill" data-hud="combo" hidden></div>`}
  ${game.duel?'':`<div class="energy-hud"><div><b>${L('BALL ENERGY','ENERGIE KOULE')}</b><strong data-hud="energy">0%</strong></div><i><em data-hud="energybar"></em></i><small data-hud="tension">${L('Build speed by turning','Roztoč kouli zatáčením')}</small></div>`}
  <div class="hud-bottom"><div class="drive-guide" id="driveGuide" ${ready?'':'hidden'}><i class="guide-emblem">${icon(coarse?'gesture':'mouse')}</i><div><b data-hud="guide-main">${brief}</b><small data-hud="guide-sub">${detail}</small></div></div>
  ${game.duel?'':uiButton('nitro',`<span class="nitro-icon">${icon('boost')}</span><span class="nitro-caption">NITRO</span><strong data-hud="nitro">100%</strong><i class="nitro-fill" data-hud="nitrobar"></i>`,'action nitro-button','Nitro')}
  </div></section>`;
}
let hudLast=-1e9,hudScore=-1;
function updateHud(force=false){
 if(!game||!['ready','run'].includes(state))return;
 const now=performance.now();if(!force&&now-hudLast<70)return;hudLast=now;
 const get=k=>ui.querySelector('[data-hud="'+k+'"]');
 const txt=(k,v)=>{const a=get(k);if(a&&a.textContent!==String(v))a.textContent=String(v)};
 const pct=(k,v)=>{const a=get(k);if(a)a.style.setProperty('--pct',Math.max(0,Math.min(100,v))+'%')};
 for(const [id,p] of game.cars.entries()){
   txt('hp'+id,p.hp+'/'+p.max);pct('hpbar'+id,100*p.hp/Math.max(1,p.max));
   const h=ui.querySelector('[data-health="'+id+'"]');if(h)h.classList.toggle('low',p.hp<=2);
 }
 if(game.duel){txt('clock',Math.max(0,Math.ceil(55-game.age))+'s');txt('match0',game.win[0]);txt('match1',game.win[1]);return}
 const p=game.cars[0];txt('score',fmt(game.score));txt('wave',game.contract?Math.max(0,Math.ceil(Campaign.hud(game,save.cs).remaining))+'s':game.daily?Math.max(0,Math.ceil(game.rem))+'s':game.wave);txt('wrecks',game.kills+'/'+game.total);pct('wreckbar',100*game.kills/Math.max(1,game.total));txt('loot',fmt(game.loot));
 const sc=get('score');if(sc&&hudScore>=0&&hudScore!==game.score&&!save.reduce){sc.classList.remove('score-pop');void sc.offsetWidth;sc.classList.add('score-pop')}hudScore=game.score;
 const combo=get('combo');if(combo){combo.hidden=!(game.chain>=2&&game.comboTime>0);if(!combo.hidden){combo.style.setProperty('--pct',100*Math.min(1,game.comboTime/3.25)+'%');const s='×'+game.multi+' '+L('COMBO','SÉRIE');if(combo.textContent!==s)combo.textContent=s}}
 const charge=100*Math.floor(Math.max(0,Math.min(1,p.charge))*100+.01)/100,boost=ui.querySelector('[data-action=nitro]');pct('nitrobar',charge);txt('nitro',p.charge>=.999?L('READY','PŘIPRAVENO'):fmt(charge)+'%');if(boost){boost.classList.toggle('charged',p.charge>=.999);boost.setAttribute('aria-label','Nitro '+(p.charge>=.999?L('ready','připraveno'):fmt(charge)+'%'))}
 const energy=Math.min(100,Math.round((p.energy||0)*100));txt('energy',energy+'%');pct('energybar',energy);
 txt('tension',p.crit>0?L('CRITICAL HIT!','KRITICKÝ ZÁSAH!'):(p.tension||0)>.6?L('CHAIN TAUT','ŘETĚZ NAPNUTÝ'):energy>50?L('WHIP READY','ŠVIH PŘIPRAVEN'):L('Build speed','Roztoč kouli'));
 if(game.contract){const m=Campaign.hud(game,save.cs);txt('objective',m.objective);txt('missionProgress',m.progress+' · '+Math.ceil(m.remaining??0)+'s');txt('missionBonus',m.bonus)}
 const guide=$('driveGuide');if(guide&&state==='run'){
   const early=game.wave===1&&game.clock<7&&game.hits===0;
   guide.hidden=!early;
   if(early){txt('guide-main',L('Turn sharply to build speed!','Prudce zatoč a roztoč kouli!'));txt('guide-sub',L('Momentum powers every hit','Síla každého zásahu vzniká jízdou'))}
 }
}
function renderUI(){
 document.documentElement.lang=L('en','cs');dirty=true;hudLast=-1e9;hudScore=-1;
 ui.className=['pause','end','shop','bout','ad','map','bosses','achievements','garage'].includes(state)?'dim':'';
 ui.dataset.screen=state;
 const b=uiButton,home=b('home',icon('home')+L('MENU','MENU')),again=b('retry',icon('retry')+L('PLAY AGAIN','HRÁT ZNOVU'),'slab hot');
 let html='';
 if(state==='home'){
  html=homeV3();
 }else if(state==='run'||state==='ready'){
  html=gameplayHUD();
 }else if(state==='garage'){
  html=garageV3();
 }else if(state==='map'){
  html=mapV3(false);
 }else if(state==='bosses'){
  html=mapV3(true);
 }else if(state==='achievements'){
  html=achievementsV3();
 }else if(state==='pause'){
  html=options()+wrap('<div class="poster-kicker">'+L('TAKE A BREATHER','ODPOČINEK')+'</div><h1>'+L('PAUSED','PAUZA')+'</h1><div class="control-help">'+icon(coarse?'gesture':'mouse')+'<p>'+controls()+'</p></div><p class="gold tip-line">'+(game.duel?L('First to two wins. Watch the walls close in.','Vyhrává první se dvěma body. Pozor na stěny.'):tip())+'</p>'+
   b('resume',icon('play')+L('RESUME','POKRAČOVAT'),'slab hot')+
   '<div class="row">'+b('retry',icon('retry')+L('RESTART','ZNOVU'))+home+'</div>'+b('shake',icon('eye')+L('Camera shake','Otřesy kamery')+' '+(save.reduce?L('OFF','VYP'):L('ON','ZAP')),'minor'));
 }else if(state==='shop'){
  html='<section class="inShop"><div class="shop-head"><span class="poster-kicker">'+(game.boss?(game.crowns===3?L('TRIPLE CROWN','TROJITÁ KORUNA'):L('BOSS WRECKED','BOSS ZNIČEN')):L('WAVE ','VLNA ')+game.wave+L(' CLEARED',' ZDOLÁNA'))+'</span><h1>'+L('CHOOSE YOUR UPGRADE','VYBER VYLEPŠENÍ')+'</h1><div class="pit-score">'+icon('trophy')+fmt(game.score)+' <span>'+icon('heart')+' '+game.cars[0].hp+'/'+game.cars[0].max+'</span></div></div><div class="cards">'+game.offers.map((key,i)=>{
    const r=SW.perks.find(e=>e[0]===key),n=game.cars[0].perks[key],col=['#ffda2e','#71e7ed','#ff9860'][i%3];
    return '<button class="card" style="--tone:'+col+'" data-action="perk'+i+'"><i class="perk-symbol">'+icon(r[6])+'</i><div class="perk-detail"><span class="perk-level">'+(key==='repair'?L('INSTANT HEAL','HNED OPRAVÍ'):L('LEVEL ','ÚROVEŇ ')+(n+1))+'</span><b>'+escUI(r[save.cs?3:2])+'</b><small>'+escUI(r[save.cs?5:4])+'</small></div><span class="pick-perk">'+L('SELECT','VYBRAT')+' '+icon('right')+'</span></button>'
   }).join('')+'</div><div class="extra">'+L('Your car gets stronger for the next wave.','Auto bude v další vlně silnější.')+' '+icon('nut')+' '+fmt(save.nuts)+'</div>'+
   b('home',icon('home'),'homeBack',L('Menu','Menu'))+'</section>';
 }else if(state==='bout'||state==='end'){
   if(game.contract){
    html=contractEndV3();
   }else if(game.duel){
    const who=game.winner<0?L('DRAW','REMÍZA'):'P'+(game.winner+1)+L(' WINS!',' VÍTĚZÍ!');
    html=wrap('<div class="poster-kicker">'+(state==='bout'?L('ROUND ','KOLO ')+game.bout:L('MATCH OVER','KONEC DUELU'))+'</div><h1>'+who+'</h1><div class="score">'+game.win.join(' − ')+'</div>'+
     (state==='bout'?b('next',icon('play')+L('NEXT ROUND','DALŠÍ KOLO'),'slab hot'):again)+home);
   }else{
    const endName=game.daily?(game.rem<=0?L('TIME UP!','ČAS VYPRŠEL!'):L('WRECKED','NA ŠROT')):L('WRECKED','NA ŠROT');
    const line=newRecord?icon('trophy')+L(' NEW RECORD!',' NOVÝ REKORD!'):(game.daily?L('BEST TODAY ','DNES NEJLÍP '):L('BEST ','REKORD '))+fmt(game.daily?save.daily:save.best);
    const ad=bridge.canReward()&&banked&&bonus===0?b('bonus',icon('ad')+L('AD · DOUBLE PARTS','REKLAMA · 2× DÍLY'),'slab reward'):bonus===-1?'<p>'+L('No video available.','Video není dostupné.')+'</p>':'';
    html=wrap('<div class="poster-kicker">'+L('RUN OVER','KONEC JÍZDY')+'</div><h1>'+endName+'</h1><div class="score">'+fmt(game.score)+'</div><div class="gold record">'+line+'</div><div class="data">'+
     [[L('WAVE','VLNA'),game.wave],[L('WRECKS','VRAKŮ'),game.hits],[L('STREAK','SÉRIE'),game.peak],[icon('nut'),(bonus===1?'2× ':'+')+fmt(banked)]].map(([k,v])=>'<div>'+k+'<b>'+(typeof v==='number'?fmt(v):escUI(v))+'</b></div>').join('')+'</div>'+
     again+ad+'<div class="row">'+b('garage',icon('car')+L('GARAGE','GARÁŽ'))+home+'</div>');
   }
 }else if(state==='celebrate'){html='<div class="win-ribbon">'+starIcons(game.contract.result.stars)+'<b>'+L('CONTRACT COMPLETE','ZAKÁZKA SPLNĚNA')+'</b>'+b('celebrate-skip',L('CONTINUE','POKRAČOVAT'),'slab hot')+'</div>'
 }else if(state==='ad'){html='<div class="veil"><div class="kicker">'+L('One moment…','Okamžik…')+'</div></div>'}
 ui.innerHTML=html;layout();updateHud(true);
 if(state==='garage'){const eq=$('equipment-model');if(eq&&A.equipment)A.equipment(eq.getContext('2d'),garageKind,catalogue()[garageIndex].id,210,83,1.3)}
 if(state==='home'){
  const cv=ui.querySelector('.word');title.logo(cv.getContext('2d'),500,263,969)
 }
}
function layout(){
 // CSS flex/grid handles safe areas, orientation and minimum touch targets.
 // Gameplay controls stay on screen margins; no dependence on camera projection.
}
function resize(){
 W=innerWidth||800;H=innerHeight||450;
 dpr=Math.min(devicePixelRatio||1,coarse?1.65:2,Math.sqrt(2457600/(W*H)));
 screenCanvas.width=Math.round(W*dpr);screenCanvas.height=Math.round(H*dpr);
 ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;layout()
}

// V3 campaign and garage views share the same immediate input and UI state.
let garageKind='vehicle',garageIndex=0,mapWorld=0;
const localized=x=>Array.isArray(x)?x[save.cs?1:0]:x&&typeof x==='object'?x[save.cs?'cs':'en']:String(x??'');
const ids=()=>Campaign.levels.map(l=>l.id);
const unlocked=l=>Progression.isOpen(save,l.id,ids());
const nextLevel=()=>Campaign.levels.find(l=>!save.records[l.id]&&unlocked(l))||Campaign.levels[0];
function starIcons(n){return '<span class="stars" aria-label="'+n+' / 3">'+[0,1,2].map((x)=>'<span class="'+(x<n?'on':'off')+'">'+(x<n?'★':'☆')+'</span>').join('')+'</span>'}
function homeV3(){
 const b=uiButton,s=Progression.summary(save),n=nextLevel(),r=Progression.nextReward(save);
 return options()+'<section class="home home-v3" id="startMenu"><div class="poster-kicker"><i></i>'+L('THE WRECKING ARENA','DEMOLIČNÍ ARÉNA')+'</div><canvas class="word" width="1000" height="548" aria-label="Scrapwhip"></canvas><p class="home-line">'+L('Drive hard. Swing wide. Wreck everything.','Rozjeď se. Roztoč kouli. Rozbij všechno.')+'</p>'+
 b('contract-next',icon('play')+'<span><b>'+L(s.completed?'CONTINUE':'PLAY CAMPAIGN',s.completed?'POKRAČOVAT':'HRÁT KAMPAŇ')+'</b><small>'+escUI(localized(n?.title||n?.name))+' · '+s.completed+'/'+Campaign.levels.length+'</small></span>','slab hot play')+
 '<div class="row">'+b('map',icon('trophy')+'<span><b>'+L('MAP','MAPA')+'</b><small>'+s.stars+' ★</small></span>','slab')+b('solo',icon('boost')+'<span><b>'+L('ENDLESS','ARÉNA')+'</b><small>'+L('Waves','Vlny')+'</small></span>','slab')+'</div>'+
 '<div class="row">'+b('daily',icon('watch')+'<span><b>'+L('DAILY','DENNÍ')+'</b><small>90s</small></span>','slab daily')+b('duel',icon('duo')+'<span><b>'+L('DUEL','DUEL')+'</b><small>2P</small></span>','slab duel')+'</div>'+
 '<div class="row small-row">'+b('training',L('TRAINING','TRÉNINK'),'slab')+b('bosses',L('BOSSES','BOSSOVÉ'),'slab')+b('achievements',L('BADGES','ODZNAKY'),'slab')+'</div>'+
 b('garage',icon('car')+'<span><b>'+L('GARAGE','GARÁŽ')+'</b><small>'+(r?escUI(localized(r))+' · '+(r.need?L(r.need+' contracts',r.need+' zakázek'):fmt(r.shortfall)+' '+L('parts','dílů')):'')+'</small></span><span class="gain">'+icon('nut')+fmt(save.nuts)+'</span>','slab garage')+
 '<div class="best">'+icon('trophy')+L('BEST','REKORD')+' <strong>'+fmt(save.best)+'</strong></div></section>';
}
function mapV3(bosses){
 const b=uiButton,summary=Progression.summary(save),w=Campaign.worlds[mapWorld]||Campaign.worlds[0];
 const levels=Campaign.levels.filter(l=>l.world===w.id),listed=bosses?Campaign.levels.filter(l=>l.id.endsWith('-10')):levels;
 return options(true)+b('home',icon('back'),'homeBack',L('Back to menu','Zpět do menu'))+
 '<main class="v3-board"><header><span class="poster-kicker">'+L('THE ROAD TO THE FOUNDRY','CESTA DO SLÉVÁRNY')+'</span><h1>'+L(bosses?'BOSS GARAGE':'CONTRACT MAP',bosses?'BOSSOVÉ':'MAPA ZAKÁZEK')+'</h1><p>'+summary.completed+'/'+Campaign.levels.length+' · '+summary.stars+' ★</p></header>'+
 (bosses?'':'<nav class="districts" aria-label="'+L('Worlds','Světy')+'">'+Campaign.worlds.map(w=>b('world:'+w.id,'<span>'+String(w.id+1).padStart(2,'0')+'</span><small>'+escUI(localized(w.name))+'</small>','district'+(w.id===mapWorld?' selected':''))).join('')+'</nav><div class="world-hero" style="--district:'+w.color+'"><strong>'+escUI(localized(w.name))+'</strong><span>'+escUI(localized(w.mechanic))+'</span>'+worldStamp(w.id,w.color)+'</div>')+
 '<div class="contract-grid">'+listed.map((l,i)=>{const done=save.records[l.id],allowed=bosses?!!done:unlocked(l),world=Campaign.worlds[l.world],name=bosses?localized(world.boss):localized(l.title||l.name);return '<button class="contract-card '+(allowed?'':'locked')+(done?' completed':'')+'" data-action="'+(bosses?'boss:':'contract:')+l.id+'" '+(allowed?'':'disabled')+' style="--district:'+world.color+'"><span class="route-number">'+(bosses?('B'+(l.world+1)):l.id.slice(-2))+' '+(allowed?'':icon('lock'))+'</span><b>'+escUI(name)+'</b>'+starIcons(done?.stars||0)+(done?'<small>'+((done.ms||0)/1000).toFixed(1)+'s · '+fmt(done.score)+'</small>':'<small>'+L(allowed?'READY':'LOCKED',allowed?'PŘIPRAVENO':'UZAMČENO')+'</small>')+'</button>'}).join('')+'</div></main>';
}
function worldStamp(i,color){
 const shapes=[
 'M0 50L0 29 18 29 18 14 35 14 35 39 48 39 48 22 70 22 70 47 90 47 90 50Z M15 14L27 3 39 14Z M53 20L61 5 66 20Z',
 'M0 50V39L18 17 42 39 54 27 75 4 96 35V50Z M18 17L31 35 19 30 10 34Z',
 'M0 50V24H18V13H25V24L42 11V25L62 11V25H82V4H88V31H96V50Z',
 'M0 50V34L17 6 36 38 48 15 74 42 90 23 96 30V50Z M17 6L23 22 18 17 14 22Z',
 'M0 50V37H24V22H49V38H71V15H92V50Z M61 14H83V7H61Z M67 14V2H73V14Z',
 'M0 50V42H21V25H42V35H59V17H83V50Z M50 15H55V0H96V5H55Z',
 'M0 50V39L21 23 36 29 47 6 62 1 77 30 96 34V50Z M49 5L62 1 65 15 59 12 51 18Z',
 'M0 50V18H15V31H24V6H38V25H50V11H66V34H75V3H89V26H96V50Z',
 'M0 50V27H22V9H30V27H47V19H69V27H96V50Z M26 9L34 2 41 9Z M70 20H90V25H70Z',
 'M0 50V35H13V17H26V9H38V35H56V4H73V26H85V14H96V50Z M20 17L32 2 44 17Z'];
 return '<svg class="world-stamp" viewBox="0 0 96 50" aria-hidden="true"><path fill="'+color+'" opacity=".60" d="'+shapes[i%10]+'"/><path d="M0 49H96" stroke="'+color+'" stroke-width="2"/></svg>';
}
function catalogue(){return ({vehicle:Progression.vehicles,ball:Progression.balls,chain:Progression.chains,part:Progression.parts})[garageKind]||Progression.vehicles}
function garageV3(){
 const b=uiButton,list=catalogue(),item=list[Math.min(garageIndex,list.length-1)],stat=Progression.info(save,garageKind,item.id),summary=Progression.summary(save);
 chosen=garageKind==='vehicle'?item.skin:save.skin;
 const can=stat.owned||stat.canBuy,part=garageKind==='part',active=stat.active||part&&stat.owned;
 const label=active?L(part?'MAX LEVEL':'EQUIPPED',part?'MAXIMUM':'VYBRÁNO'):!stat.eligible?L('Finish '+stat.need+' more contracts','Dokonči ještě '+stat.need+' zakázek'):stat.owned?L('EQUIP','VYBRAT'):L(part?'UPGRADE':'UNLOCK',part?'VYLEPŠIT':'ODEMKNOUT')+' · '+fmt(stat.price)+' '+icon('nut');
 const metrics=item.stats?Object.entries(item.stats).filter(([k])=>['speed','accel','handling','grip','mass','hp','spin','ballMass','ballRadius','damage','chainLength','chainDamping'].includes(k)):[], labels={speed:['SPEED','RYCHLOST'],accel:['ACCEL','ZRYCHLENÍ'],handling:['STEER','ŘÍZENÍ'],grip:['GRIP','PŘILNAVOST'],mass:['MASS','HMOTNOST'],hp:['HEALTH','ZDRAVÍ'],spin:['COUPLING','ŠVIH'],ballMass:['MASS','HMOTNOST'],ballRadius:['SIZE','VELIKOST'],damage:['IMPACT','NÁRAZ'],chainLength:['REACH','DOSAH'],chainDamping:['DAMPING','TLUMENÍ']};
 const view=garageKind==='vehicle'?'<div class="showcase v3-showcase"><canvas id="model" width="660" height="430" aria-label="'+escUI(item.name)+'"></canvas></div>':'<div class="equipment-art" style="--equipment:'+(item.color||'#ffcf34')+'">'+'<canvas id="equipment-model" width="420" height="166" aria-label="'+escUI(localized(item))+'"></canvas><span>'+L('FOUNDRY EQUIPMENT','VÝBAVA SLÉVÁRNY')+'</span></div>';
 return options(true)+b('home',icon('back'),'homeBack',L('Back to menu','Zpět do menu'))+'<main class="v3-board garage-v3"><header><h1>'+L('WORKSHOP','DÍLNA')+'</h1><p>'+summary.vehicles+'/'+Progression.vehicles.length+' '+L('vehicles','vozidel')+' · '+summary.balls+'/'+Progression.balls.length+' '+L('balls','koulí')+'</p></header>'+
 '<nav class="garage-tabs">'+[['vehicle','VEHICLES','AUTA'],['ball','BALLS','KOULE'],['chain','CHAINS','ŘETĚZY'],['part','TUNING','TUNING']].map(([id,en,cs])=>b('garage-tab:'+id,L(en,cs),'district'+(garageKind===id?' selected':''))).join('')+'</nav>'+
 '<div class="garage-body">'+view+'<div class="garage-info"><div class="garage-arrows">'+b('garage-prev',icon('left'),'district',L('Previous','Předchozí'))+'<h2 style="color:'+(item.color||'#ffda58')+'">'+escUI(localized(item))+'</h2>'+b('garage-next',icon('right'),'district',L('Next','Další'))+'</div><p>'+escUI(localized(item.description))+'</p>'+
 (part?'<div class="grade">'+L('UPGRADE LEVEL','ÚROVEŇ')+' '+stat.level+'/'+stat.max+'</div>':'<div class="metrics">'+metrics.map(([k,v])=>'<div><small>'+L(...labels[k])+'</small><b>'+v.toFixed(k==='hp'?0:2)+'</b><i style="--pct:'+Math.min(100,(k==='hp'?v/12:v/1.6)*100)+'%"></i></div>').join('')+'</div>')+
 '<button class="slab '+(can&&!active?'hot':'')+'" data-action="garage-choose" '+(!can||active?'disabled':'')+'>'+label+'</button>'+(!stat.owned&&stat.eligible&&stat.price>save.nuts?'<small>'+L('Missing parts: ','Chybí díly: ')+fmt(stat.price-save.nuts)+'</small>':'')+'</div></div>'+
 '<div class="equipment-list">'+list.map((i,j)=>{const a=Progression.info(save,garageKind,i.id);return b('garage-item:'+j,'<span>'+escUI(localized(i))+'</span><small>'+(a.active?'✓':a.owned?L('OWNED','VLASTNÍŠ'):a.eligible?fmt(a.price):icon('lock')+' '+a.need)+'</small>','district '+(garageIndex===j?'selected':''))}).join('')+'</div></main>';
}
function achievementsV3(){
 const b=uiButton;return options()+b('home',icon('back'),'homeBack',L('Back to menu','Zpět do menu'))+'<main class="v3-board"><header><h1>'+L('HALL OF FAME','SÍŇ SLÁVY')+'</h1><p>'+save.achievements.length+'/'+Progression.badges.length+'</p></header><div class="badge-grid">'+Progression.badges.map(x=>'<article class="badge-card '+(save.achievements.includes(x.id)?'earned':'')+'">'+icon(save.achievements.includes(x.id)?'trophy':'lock')+'<b>'+escUI(localized(x))+'</b><small>'+escUI(localized(x.description))+'</small></article>').join('')+'</div></main>';
}
function contractEndV3(){
 const b=uiButton,r=game.contract.result||{won:false,stars:0,score:game.score,seconds:game.clock,reason:'stopped'},level=Campaign.levels.find(l=>l.id===game.contract.id),next=level&&Campaign.levels[Campaign.levels.indexOf(level)+1],train=game.mode==='training',boss=game.mode==='boss';
 return wrap('<div class="poster-kicker">'+escUI(localized(level?.title||level?.name||L('TRAINING','TRÉNINK')))+'</div><h1>'+L(r.won?'CONTRACT COMPLETE':'TRY AGAIN',r.won?'ZAKÁZKA SPLNĚNA':'ZKUS TO ZNOVU')+'</h1><div class="result-stars">'+starIcons(r.stars||0)+'</div><div class="score">'+fmt(r.score||0)+'</div><p>'+fmt(r.seconds||0)+'s · '+(contractAward?('+'+contractAward+' '+L('parts','dílů')):L('Practice makes perfect','Trénink dělá mistry'))+'</p>'+
 (contractUnlocks.length?'<div class="unlock-banner">'+icon('trophy')+' '+L('UNLOCKED: ','ODEMČENO: ')+contractUnlocks.map(x=>escUI(localized(x))).join(' · ')+'</div>':'')+
 (r.won&&train?b('contract-next',L('START CAMPAIGN','SPUSTIT KAMPAŇ'),'slab hot'):r.won&&!boss&&next?b('contract:'+next.id,L('NEXT CONTRACT','DALŠÍ ZAKÁZKA'),'slab hot'):r.won&&!boss&&!next?b('map',L('CAMPAIGN COMPLETE!','KAMPAŇ DOKONČENA!'),'slab hot'):'')+
 b('retry',icon('retry')+L('REPLAY','OPAKOVAT'),'slab'+(!r.won?' hot':''))+'<div class="row">'+b(boss?'bosses':'map',L('MAP','MAPA'))+b('garage',L('GARAGE','GARÁŽ'))+b('home',L('MENU','MENU'))+'</div>');
}
function actV3(k){
 if(k==='celebrate-skip'&&state==='celebrate'){go('end');return true}
 if(k==='music'){save.music=save.music===false;soundState();persist();renderUI();return true}
 if(k==='map'||k==='bosses'||k==='achievements'){go(k);return true}
 if(k.startsWith('world:')){mapWorld=Math.max(0,Math.min(Campaign.worlds.length-1,Number(k.split(':')[1])||0));renderUI();return true}
 if(k==='training'){start('training',null,'TRAIN');return true}
 if(k==='contract-next'){const l=nextLevel();if(l)start('contract',null,l.id);return true}
 if(k.startsWith('contract:')||k.startsWith('boss:')){
  const id=k.split(':')[1],l=Campaign.levels.find(v=>v.id===id),boss=k.startsWith('boss:');
  if(l&&(boss?save.records[id]:unlocked(l))){
   const begin=()=>start(boss?'boss':'contract',null,id);
   if(state==='end'&&bridge.canBreak?.()){go('ad');Promise.resolve(bridge.request(false)).finally(begin)}else begin();
  }return true
 }
 if(state==='garage'){
  if(k.startsWith('garage-tab:')){garageKind=k.split(':')[1];garageIndex=0;renderUI();return true}
  if(k==='garage-prev'||k==='garage-next'||k==='left'||k==='right'){const n=catalogue().length;garageIndex=(garageIndex+(k==='garage-next'||k==='right'?1:n-1))%n;renderUI();return true}
  if(k.startsWith('garage-item:')){garageIndex=Math.min(catalogue().length-1,Math.max(0,+k.split(':')[1]||0));renderUI();return true}
  if(k==='garage-choose'||k==='equip'){const item=catalogue()[garageIndex];if(item&&Progression.choose(save,garageKind,item.id)){motor.sound('buy');persist()}renderUI();return true}
 }
 return false
}
