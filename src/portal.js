/* Each finished edition includes only its own driver.
 * Startup may time out; an actual advertisement never times out locally. */
function Portal(injected,block,{loadTimeout=4200,initTimeout=4200,deferLoaded=false,edition=typeof EDITION==='string'?EDITION:'poki'}={}){
 const safe=(fn,fallback)=>{try{return fn()}catch{return fallback}},noop=()=>{};
 const bounded=(p,ms)=>new Promise((yes,no)=>{const t=setTimeout(()=>no(Error('SDK startup timeout')),ms);Promise.resolve(p).then(v=>{clearTimeout(t);yes(v)},e=>{clearTimeout(t);no(e)})});
 const listeners=new Set(),accounts=new Set(),mem=new Map(),reads=new Set(),badReads=new Set();
 const emit=s=>{for(const f of s)safe(f)},sub=(s,f)=>{s.add(f);return()=>s.delete(f)};
 let loadedIntent=!deferLoaded,reported=false;
 let vendor=null,initP=null,wanted=false,playing=false,inAd=false,hostPause=false,master=false,pre=false,limited=false,epoch=0;
 const cloud=edition.startsWith('crazygames-'),gd=edition.startsWith('gamedistribution');
 const blocked=()=>inAd||hostPause;
 function reconcile(){if(!vendor)return;const next=wanted&&reported&&!blocked();if(next===playing)return;playing=next;safe(()=>vendor.play?.(next))}
 function changeLock(which,v){const was=blocked();if(which==='sdk')hostPause=v;else inAd=v;if(was===blocked())return;reconcile();safe(()=>block(blocked()))}
 function mute(v){if(master!==v){master=v;emit(listeners)}}
 function account(){epoch++;mem.clear();reads.clear();badReads.clear();limited=false;emit(accounts)}
 async function choose(){
  // <driver:poki>
  if(edition==='poki'){
   const sdk=injected||globalThis.PokiSDK;if(!sdk)return null;await bounded(sdk.init(),initTimeout);
   return {loaded:()=>sdk.gameLoadingFinished(),play:v=>sdk[v?'gameplayStart':'gameplayStop'](),
    canBreak:()=>typeof sdk.commercialBreak==='function',canReward:()=>typeof sdk.rewardedBreak==='function',
    ad:async(reward,begin)=>reward?(await sdk.rewardedBreak(begin))===true:(await sdk.commercialBreak(begin),false)};
  }
  // </driver:poki>
  // <driver:crazygames>
  if(cloud){
   const sdk=injected||globalThis.CrazyGames?.SDK;if(!sdk)return null;await bounded(sdk.init(),initTimeout);
   if(sdk.environment&&!['local','crazygames'].includes(sdk.environment))return null;
   const settings=s=>mute(s?.muteAudio===true);
   safe(()=>settings(sdk.game.settings));safe(()=>sdk.game.addSettingsChangeListener(settings));safe(()=>sdk.user.addAuthListener(account));
   const d={store:sdk.data,locale:sdk.user?.systemInfo?.locale,loading:()=>sdk.game.loadingStart?.(),loaded:()=>sdk.game.loadingStop?.(),play:v=>sdk.game[v?'gameplayStart':'gameplayStop']()};
   // <driver:cgfull>
   if(edition==='crazygames-full'){
    let lastAd=-Infinity;
    d.canBreak=()=>!sdk.game.isOfflineMode&&typeof sdk.ad?.requestAd==='function'&&Date.now()-lastAd>65000;
    d.canReward=()=>!sdk.game.isOfflineMode&&typeof sdk.ad?.requestAd==='function';
    d.ad=(reward,begin)=>new Promise(resolve=>{
     let done=false;const finish=v=>{if(done)return;done=true;resolve(reward&&v===true)};
     try{const p=sdk.ad.requestAd(reward?'rewarded':'midgame',{adStarted:()=>{if(!done){lastAd=Date.now();begin()}},adFinished:()=>finish(true),adError:()=>finish(false)});p?.catch?.(()=>finish(false))}catch{finish(false)}
    });
   }
   // </driver:cgfull>
   return d;
  }
  // </driver:crazygames>
  // <driver:gamedistribution>
  if(gd){
   if(globalThis.__scrapGDReady&&!(await bounded(globalThis.__scrapGDReady,initTimeout)))return null;
   const sdk=injected||globalThis.gdsdk;if(!sdk||typeof sdk.showAd!=='function')return null;
   let pending=null,rewardReady=false,active=false;
   const preload=()=>{rewardReady=false;if(sdk.preloadAd)Promise.resolve().then(()=>sdk.preloadAd('rewarded')).then(()=>rewardReady=true,noop)};
   function event(name){
    if(name==='SDK_GAME_PAUSE'){active=true;changeLock('sdk',true);pending?.begin()}
    else if(name==='SDK_REWARDED_WATCH_COMPLETE'&&pending?.reward)pending.watched=true;
    else if(name==='SDK_GAME_START'){active=false;changeLock('sdk',false);pending?.settle()}
    else if(name==='AD_ERROR'||name==='SDK_ERROR'){active=false;changeLock('sdk',false);if(pending){pending.error=true;pending.promiseDone=true;pending.settle()}}
   }
   globalThis.__scrapGDReceive=event;for(const name of (globalThis.__scrapGDEarly||[]))event(name);globalThis.__scrapGDEarly=[];preload();
   return {canBreak:()=>true,canReward:()=>rewardReady,ad:(reward,begin)=>new Promise(resolve=>{
    if(reward&&!rewardReady){resolve(false);return}
    const q={reward,begin,watched:false,error:false,promiseDone:false,settle(){if(active||!q.promiseDone||pending!==q)return;pending=null;if(reward)preload();resolve(reward&&!q.error&&q.watched)}};
    pending=q;
    try{Promise.resolve(reward?sdk.showAd('rewarded'):sdk.showAd()).then(()=>{q.promiseDone=true;q.settle()},()=>{q.error=true;q.promiseDone=true;q.settle()})}catch{q.error=true;q.promiseDone=true;q.settle()}
   })};
  }
  // </driver:gamedistribution>
  return null;
 }
 function init(){return initP??=(async()=>{
   try{if(!injected&&(edition==='poki'||cloud||gd)&&globalThis.__scrapSdkReady&&await bounded(globalThis.__scrapSdkReady,loadTimeout)!==true)return;
    vendor=await choose();if(vendor){safe(()=>vendor.loading?.());reportLoaded()}}
   catch{vendor=null}
 })()}
 function reportLoaded(){if(vendor&&loadedIntent&&!reported){reported=true;safe(()=>vendor.loaded?.());reconcile()}}
 function loaded(){loadedIntent=true;reportLoaded()}
 function active(on){wanted=!!on;reconcile()}
 const available=reward=>!blocked()&&safe(()=>!!vendor?.[reward?'canReward':'canBreak']?.(),false);
 async function request(reward=false){
  if(!available(reward))return false;
  wanted=false;reconcile();changeLock('app',true);let live=true;
  try{return (await vendor.ad(reward,()=>{if(live)safe(()=>block(true))}))===true}
  catch{return false}
  finally{live=false;changeLock('app',false);reconcile()}
 }
 const storage=()=>cloud?vendor?.store:globalThis.localStorage;
 function getItem(key){
  if(mem.has(key))return mem.get(key);try{const s=storage();if(!s)throw 0;const v=s.getItem(key);reads.add(key);if(v!=null)mem.set(key,v);return v}
  catch{limited=true;badReads.add(key);return null}
 }
 function setItem(key,value){
  const v=String(value);if(!cloud)mem.set(key,v);
  try{const s=storage();if(!s||cloud&&badReads.has(key))throw 0;
   if(cloud&&!reads.has(key)){const existing=s.getItem(key);if(existing!=null){mem.set(key,existing);limited=true;return false}reads.add(key)}
   if(cloud&&new TextEncoder().encode(v).length>=1048576)throw 0;s.setItem(key,v);mem.set(key,v);return true
  }catch{limited=true;mem.set(key,v);return false}
 }
 return {init,loaded,active,request,isGD:gd,canBreak:()=>available(false),canReward:()=>available(true),
  preroll:async()=>{if(!gd||pre)return false;pre=true;return request(false)},
  hasData:()=>cloud,muted:()=>master,locale:()=>vendor?.locale||'',limited:()=>limited,onSettings:f=>sub(listeners,f),onAccount:f=>sub(accounts,f),accountEpoch:()=>epoch,getItem,setItem};
}
