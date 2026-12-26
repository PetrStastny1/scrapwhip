const $=id=>document.getElementById(id);
const screenCanvas=$('screen'),ctx=screenCanvas.getContext('2d',{alpha:false}),ui=$('ui'),pic=$('hero');
const mk=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
const A=Art(mk),title=Title(A),motor=Motor(),scene=Scene(A,motor.sound);
const storageKey='scrapwhip.aim.v1',lowMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
let stored=false;
function clampNumber(n){return Number.isSafeInteger(n)&&n>=0?n:0}
function readSave(){
 let a={};try{a=JSON.parse(localStorage.getItem(storageKey))||{}}catch(e){}
 const owned=Array.from({length:8},(_,i)=>!i||!!a.owned?.[i]);
 const skin=clampNumber(a.skin);
 return {skin:skin<8&&owned[skin]?skin:0,owned,nuts:clampNumber(a.nuts),best:clampNumber(a.best),wave:clampNumber(a.wave),daily:clampNumber(a.daily),date:clampNumber(a.date),
  sound:a.sound!==false,cs:typeof a.cs==='boolean'?a.cs:EDITION==='offline'||/^cs|^sk/.test(navigator.language),reduce:a.reduce??lowMotion};
}
let save=readSave();
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(save));stored=true}catch(e){stored=false}}
const L=(en,cs)=>save.cs?cs:en,fmt=x=>Math.round(x).toLocaleString(save.cs?'cs-CZ':'en-US');
const dayNumber=()=>Math.floor(Date.now()/86400000);
function dailySeed(){return Math.imul(dayNumber(),1664525)+1013904223>>>0}
let recordAtStart=0,game=null,state='load',previous='ready',menuTime=0,dirty=true,W=800,H=450,dpr=1,banked=0,newRecord=false,bonus=0,
    stopped=false,blocked=false,chosen=0,lastPaint=0,last=0,remainder=0,armed=0,snapshot=false;
let mouse=null;const pending=[null,null];
const keys=new Set(),sticks=new Map(),nitro=[false,false],lastTap=[-1e4,-1e4];
function clearKeys(){keys.clear();sticks.clear();pending.fill(null);mouse=null;nitro.fill(false);lastTap.fill(-1e4);remainder=0}
function soundState(){motor.set(save.sound,blocked||stopped||document.hidden)}
const bridge=Portal(EDITION==='poki'?window.PokiSDK:null,b=>{blocked=b;if(b)clearKeys();soundState()});
function deposit(complete=false){
 if(!game||game.duel)return;
 const gain=game.loot-banked;if(gain>0){save.nuts+=gain;banked=game.loot}
 if(!game.daily)save.wave=Math.max(save.wave,game.wave);
 if(game.daily){
  if(save.date!==game.seed){save.date=game.seed;save.daily=0}
  save.daily=Math.max(save.daily,game.score);
 }else save.best=Math.max(save.best,game.score);
 if(complete)newRecord=game.score>recordAtStart;
 persist()
}
function start(mode,seed){
 banked=0;newRecord=false;bonus=0;
 game=SW.create(mode,seed??(mode==='daily'?dailySeed():Math.floor(Math.random()*4294967296)),save.skin,scene.effect);
 recordAtStart=game.daily?(save.date===game.seed?save.daily:0):save.best;
 scene.set(game,save.reduce);go('ready')
}
function go(next){
 if(state==='ad'&&blocked)return;
 if(next!=='run'){motor.drive();clearKeys()}
 if(next==='shop'||next==='pause')deposit();
 if(next==='end'){deposit(true);bonus=0}
 if(next==='garage')chosen=save.skin;
 if(next==='home'){if(game&&state!=='end')deposit(true);game=null}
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
 uiButton('sound',icon(save.sound?'sound':'mute'),'tool',save.sound?L('Mute','Ztlumit'):L('Enable sound','Zapnout zvuk'))+'</div>'
}
function wrap(html){return '<div class="veil"><div class="panel">'+html+'</div></div>'}
function controls(){
 if(game?.duel)return coarse?L('Drag on your half to steer. Lift to whip. Double-tap to boost.','Táhni na své polovině pro jízdu. Pusť pro švih. Dvakrát klepni pro nitro.'):L('P1: WASD + Shift. P2: Arrows + Enter. Tap a direction to strike.','P1: WASD + Shift. P2: Šipky + Enter. Krátký stisk směru udeří.');
 return coarse?L('Tap a nearby car to swing at it. Hold to drive toward your finger; drag to steer, lift to swing.','Klepni na blízké auto a švihni po něm. Drž pro jízdu k prstu, táhni pro změnu směru, pusť pro švih.'):L('Hold mouse to steer; release to swing. Arrows or WASD also drive. Space boosts.','Drž myš pro jízdu, pusť pro švih. Jezdi i šipkami nebo WASD. Mezerník spouští nitro.');
}
function tip(){
 return [L('Swing at nearby cars. Each wreck earns parts for your garage.','Švihej po autech v dosahu. Za vraky dostaneš díly do garáže.'),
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
 const brief=game.duel?(coarse?L('Drag on your half • Lift to swing','Táhni na své polovině • Pusť pro švih'):L('P1 WASD + Shift • P2 Arrows + Enter','P1 WASD + Shift • P2 šipky + Enter')):coarse?L('Hold to drive • Lift to swing','Drž pro jízdu • Pusť pro švih'):L('Hold to steer • Release to swing','Drž myš pro jízdu • Pusť pro švih');
 const detail=game.duel?(coarse?L('Double-tap to boost','Dvakrát klepni pro nitro'):L('Tap a direction to strike','Krátkým stiskem směru udeř')):coarse?L('Tap a car in reach to swing at it','Klepni na auto v dosahu a švihni'):L('Tap a car or use arrow keys','Klikni na auto nebo použij šipky');
 const label=game.daily?L('DAILY RUN','DENNÍ JÍZDA'):game.duel?L('2 PLAYER DUEL','DUEL 2 HRÁČŮ'):L('SOLO RUN','Sólo jízda');
 return `<section class="game-hud ${game.duel?'duel-hud':'solo-hud'}" aria-label="${label}">
  <div class="hud-top">${game.duel?
   '<div class="duel-racer"><b>P1</b>'+healthHUD(0,p,L('HEALTH','ZDRAVÍ'))+'<strong data-hud="match0">'+game.win[0]+'</strong></div>'+statusCell('clock',L('ROUND '+game.bout,'KOLO '+game.bout),Math.ceil(55-game.age),'timer')+'<div class="duel-racer"><b>P2</b>'+healthHUD(1,game.cars[1],L('HEALTH','ZDRAVÍ'))+'<strong data-hud="match1">'+game.win[1]+'</strong></div>'
  :'<div class="score-wrap">'+statusCell('score',L('SCORE','SKÓRE'),fmt(game.score),'score-cell')+healthHUD(0,p,L('HEALTH','ZDRAVÍ'))+'</div><div class="hud-target">'+statusCell('wave',game.daily?L('TIME LEFT','ČAS'):L('WAVE','VLNA'),game.daily?Math.ceil(game.rem)+'s':game.wave,'wave-cell')+'<div class="wreck-progress"><small>'+icon('car')+'<span data-hud="wrecks">'+game.kills+'/'+game.total+'</span></small><div class="health-meter"><i data-hud="wreckbar" style="--pct:0%"></i></div></div></div>'+statusCell('loot',L('PARTS','DÍLY'),fmt(game.loot),'loot-cell')
  }${uiButton('pause',icon('pause'),'action pause-button',L('Pause','Pauza'))}</div>
  ${game.duel?'':`<div class="combo-pill" data-hud="combo" hidden></div>`}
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
 const p=game.cars[0];txt('score',fmt(game.score));txt('wave',game.daily?Math.max(0,Math.ceil(game.rem))+'s':game.wave);txt('wrecks',game.kills+'/'+game.total);pct('wreckbar',100*game.kills/Math.max(1,game.total));txt('loot',fmt(game.loot));
 const sc=get('score');if(sc&&hudScore>=0&&hudScore!==game.score&&!save.reduce){sc.classList.remove('score-pop');void sc.offsetWidth;sc.classList.add('score-pop')}hudScore=game.score;
 const combo=get('combo');if(combo){combo.hidden=!(game.chain>=2&&game.comboTime>0);if(!combo.hidden){combo.style.setProperty('--pct',100*Math.min(1,game.comboTime/3.25)+'%');const s='×'+game.multi+' '+L('COMBO','SÉRIE');if(combo.textContent!==s)combo.textContent=s}}
 const charge=100*Math.floor(Math.max(0,Math.min(1,p.charge))*100+.01)/100,boost=ui.querySelector('[data-action=nitro]');pct('nitrobar',charge);txt('nitro',p.charge>=.999?L('READY','PŘIPRAVENO'):fmt(charge)+'%');if(boost){boost.classList.toggle('charged',p.charge>=.999);boost.setAttribute('aria-label','Nitro '+(p.charge>=.999?L('ready','připraveno'):fmt(charge)+'%'))}
 const guide=$('driveGuide');if(guide&&state==='run'){
   const early=game.wave===1&&game.clock<5&&game.hits===0;
   guide.hidden=!early;
   if(early){txt('guide-main',coarse?L('Lift to swing!','Pusť prst pro švih!'):L('Release to swing!','Pusť myš pro švih!'));txt('guide-sub',L('Hold toward a target, then release','Drž směrem k cíli a pak pusť'))}
 }
}
function renderUI(){
 document.documentElement.lang=L('en','cs');dirty=true;hudLast=-1e9;hudScore=-1;
 ui.className=['pause','end','shop','bout','ad'].includes(state)?'dim':'';
 ui.dataset.screen=state;
 const b=uiButton,home=b('home',icon('home')+L('MENU','MENU')),again=b('retry',icon('retry')+L('PLAY AGAIN','HRÁT ZNOVU'),'slab hot');
 let html='';
 if(state==='home'){
  html=options()+'<section class="home" id="startMenu"><div class="poster-kicker"><i></i>'+L('THE WRECKING ARENA','DEMOLIČNÍ ARÉNA')+'</div><canvas class="word" width="1000" height="548" aria-label="Scrapwhip"></canvas><p class="home-line">'+L('Swing hard. Wreck rivals. Rule the arena.','Švihni koulí. Znič soupeře. Ovládni arénu.')+'</p>'+
   b('solo',icon('play')+'<span><b>'+L('PLAY','HRÁT')+'</b><small>'+L('Survive the waves','Přežij nájezdy soupeřů')+'</small></span>','slab hot play')+'<div class="row">'+
   b('daily',icon('watch')+'<span><b>'+L('DAILY 90','DENNÍ 90')+'</b><small>'+L('90-second run','90 sekund')+'</small></span>','slab daily')+b('duel',icon('duo')+'<span><b>'+L('2P DUEL','DUEL 2P')+'</b><small>'+L('Same device','Na jednom zařízení')+'</small></span>','slab duel')+'</div>'+
   b('garage',icon('car')+'<span><b>'+L('GARAGE','GARÁŽ')+'</b><small>'+L('Pick your ride','Vyber si vůz')+'</small></span><span class="gain">'+icon('nut')+fmt(save.nuts)+'</span>','slab garage')+
   '<div class="best">'+icon('trophy')+L('BEST','REKORD')+' <strong>'+fmt(save.best)+'</strong>'+(save.date===dailySeed()&&save.daily?' &nbsp; '+icon('watch')+' <strong>'+fmt(save.daily)+'</strong>':'')+'</div></section>';
 }else if(state==='run'||state==='ready'){
  html=gameplayHUD();
 }else if(state==='garage'){
  const selection=SW.cars.slice(0,8),[name,col,,,cost]=selection[chosen],own=save.owned[chosen],used=chosen===save.skin,allow=own||save.nuts>=cost, left=Math.max(0,cost-save.nuts),unlocked=save.owned.filter(Boolean).length;
  const txt=used?icon('check')+L('EQUIPPED','VYBRÁNO'):own?icon('check')+L('EQUIP','VYBRAT'):(allow?L('UNLOCK','ODEMKNOUT'):icon('lock'))+' '+icon('nut')+fmt(cost);
  html=options(true)+b('home',icon('back'),'homeBack',L('Back to menu','Zpět do menu'))+
   '<section class="gr"><header class="garage-head"><span class="poster-kicker">'+L('YOUR COLLECTION','TVÁ SBÍRKA')+'</span><h1 class="garageTitle">'+L('GARAGE','GARÁŽ')+'</h1><span class="garage-count">'+unlocked+' / '+selection.length+' '+L('OWNED','VLASTNÍŠ')+'</span></header><div class="showcase">'+
   '<div class="showroom-tag"><span>'+L('RIDE','VŮZ')+' '+String(chosen+1).padStart(2,'0')+'</span><b style="color:'+col+'">'+escUI(name)+'</b></div>'+
   b('left',icon('left'),'show-arrow prev',L('Previous car','Předchozí auto'))+'<canvas id="model" width="660" height="430" aria-label="'+escUI(name)+'"></canvas>'+b('right',icon('right'),'show-arrow next',L('Next car','Další auto'))+
   '</div><div class="garage-details"><div class="carName" style="color:'+col+'">'+escUI(name)+'</div><div class="spec-label">'+(used?L('ON THE STARTING GRID','PŘIPRAVEN K ZÁVODU'):own?L('READY TO EQUIP','PŘIPRAVEN K VÝBĚRU'):L('CUSTOM PAINT & TRIM','VLASTNÍ NÁTĚR'))+'</div><div class="swatches">'+selection.map(([v,f],i)=>
   '<button class="swatch" aria-label="'+escUI(v)+'" title="'+escUI(v)+'" aria-pressed="'+(i===chosen)+'" data-action="skin'+i+'" style="--paint:'+f+'"><i>'+((save.owned[i])?(save.skin===i?icon('check'):icon('car')):icon('lock'))+'</i></button>').join('')+
   '</div><button class="slab choice '+(allow&&!used?'hot':'')+'" data-action="equip" '+(allow&&!used?'':'disabled')+'>'+txt+'</button>'+(!allow?'<div class="cost-track"><small>'+icon('nut')+' '+fmt(left)+' '+L('more parts needed','dílů do odemčení')+'</small><i style="--pct:'+100*save.nuts/Math.max(1,cost)+'%"></i></div>':'')+'<div class="extra">'+
   (stored?L('All cars have the same performance. Earn parts in the arena.','Všechna auta mají stejný výkon. Díly získáš v aréně.'):L('Progress lasts only until you close this tab.','Postup se uchová jen do zavření karty.'))+'</div></div></section>';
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
   if(game.duel){
    const who=game.winner<0?L('DRAW','REMÍZA'):'P'+(game.winner+1)+L(' WINS!',' VÍTĚZÍ!');
    html=wrap('<div class="poster-kicker">'+(state==='bout'?L('ROUND ','KOLO ')+game.bout:L('MATCH OVER','KONEC DUELU'))+'</div><h1>'+who+'</h1><div class="score">'+game.win.join(' − ')+'</div>'+
     (state==='bout'?b('next',icon('play')+L('NEXT ROUND','DALŠÍ KOLO'),'slab hot'):again)+home);
   }else{
    const endName=game.daily?(game.rem<=0?L('TIME UP!','ČAS VYPRŠEL!'):L('WRECKED','NA ŠROT')):L('WRECKED','NA ŠROT');
    const line=newRecord?icon('trophy')+L(' NEW RECORD!',' NOVÝ REKORD!'):(game.daily?L('BEST TODAY ','DNES NEJLÍP '):L('BEST ','REKORD '))+fmt(game.daily?save.daily:save.best);
    const ad=bridge.canReward()&&game.loot&&bonus===0?b('bonus',icon('ad')+L('AD · DOUBLE PARTS','REKLAMA · 2× DÍLY'),'slab reward'):bonus===-1?'<p>'+L('No video available.','Video není dostupné.')+'</p>':'';
    html=wrap('<div class="poster-kicker">'+L('RUN OVER','KONEC JÍZDY')+'</div><h1>'+endName+'</h1><div class="score">'+fmt(game.score)+'</div><div class="gold record">'+line+'</div><div class="data">'+
     [[L('WAVE','VLNA'),game.wave],[L('WRECKS','VRAKŮ'),game.hits],[L('STREAK','SÉRIE'),game.peak],[icon('nut'),(bonus===1?'2× ':'+')+fmt(game.loot)]].map(([k,v])=>'<div>'+k+'<b>'+(typeof v==='number'?fmt(v):escUI(v))+'</b></div>').join('')+'</div>'+
     again+ad+'<div class="row">'+b('garage',icon('car')+L('GARAGE','GARÁŽ'))+home+'</div>');
   }
 }else if(state==='ad'){html='<div class="veil"><div class="kicker">'+L('One moment…','Okamžik…')+'</div></div>'}
 ui.innerHTML=html;layout();updateHud(true);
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
 dpr=Math.min(devicePixelRatio||1,2.25,Math.sqrt(3276800/(W*H)));
 screenCanvas.width=Math.round(W*dpr);screenCanvas.height=Math.round(H*dpr);
 ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;layout()
}
