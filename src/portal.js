/* Optional Poki bridge. Standalone and HTML5 distribution have no SDK loader.
 * Local absence or failed initialization never prevents play. An actual pending
 * SDK ad request has no timer which could unlock gameplay during playback. */
function Portal(sdk,block,{loadTimeout=4500,initTimeout=4500}={}){
 let ready=false,want=false,playing=false,waiting=false,boot=null;
 // A host page's stray global loader cannot activate ads in the ad-free editions.
 const allowLoader=typeof EDITION==='undefined'||EDITION==='poki';
 function guarded(f){try{f()}catch(e){}}
 function bounded(p,ms){return new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('SDK startup limit')),ms);Promise.resolve(p).then(v=>{clearTimeout(t);ok(v)},e=>{clearTimeout(t);no(e)})})}
 function reconcile(){
  if(!ready)return;
  const should=want&&!waiting;
  if(should===playing)return;
  playing=should;guarded(()=>should?sdk.gameplayStart():sdk.gameplayStop());
 }
 function init(){
  return boot??=(async()=>{
   try{
    if(!sdk&&allowLoader&&typeof globalThis.__scrapSdkReady!=='undefined'){
     if(await bounded(globalThis.__scrapSdkReady,loadTimeout)!==true)return;
     sdk=globalThis.PokiSDK;
    }
    if(!sdk||typeof sdk.init!=='function')return;
    await bounded(sdk.init(),initTimeout);
    ready=true;guarded(()=>sdk.gameLoadingFinished());reconcile()
   }catch(e){ready=false}
  })();
 }
 function active(on){want=Boolean(on);reconcile()}
 async function request(reward=false){
  if(!ready||waiting)return false;
  const ad=reward?sdk.rewardedBreak:sdk.commercialBreak;
  if(typeof ad!=='function')return false;
  want=false;reconcile();waiting=true;guarded(()=>block(true));
  let live=true;
  const started=()=>{if(live)guarded(()=>block(true))};
  try{
   const result=await ad.call(sdk,started);
   return reward&&result===true
  }catch(e){return false}
  finally{live=false;waiting=false;guarded(()=>block(false));reconcile()}
 }
 return {init,active,request,canReward:()=>ready&&!waiting&&typeof sdk.rewardedBreak==='function'};
}
