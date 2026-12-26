const {test,afterEach}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../src/portal.js'),'utf8'),Portal=Function(src+'\nreturn Portal')();
const later=()=>new Promise(r=>setImmediate(r));
afterEach(()=>{for(const k of ['__scrapGDEarly','__scrapGDReady','__scrapGDReceive','__scrapSdkReady','CrazyGames','gdsdk'])delete globalThis[k]});
function cgMock(){
 let logs=[],data=new Map(),api,sListener,aListener,reply;
 const sdk={init:async()=>logs.push('init'),environment:'local',user:{systemInfo:{locale:'cs-CZ'},addAuthListener:f=>aListener=f},
  data:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},game:{settings:{muteAudio:true},addSettingsChangeListener:f=>sListener=f,loadingStart:()=>logs.push('load'),loadingStop:()=>logs.push('loaded'),gameplayStart:()=>logs.push('start'),gameplayStop:()=>logs.push('stop')},ad:{requestAd:(kind,cb)=>{logs.push(kind);reply=cb}}};
 return {sdk,logs,data,get reply(){return reply},settings:v=>sListener(v),auth:()=>aListener()};
}
test('CG Basic no ads at all, correct load and gameplay events, locale, safe master mute',async()=>{
 const m=cgMock(),b=[],p=Portal(m.sdk,x=>b.push(x),{edition:'crazygames-basic'});let n=0;p.onSettings(()=>n++);await p.init();p.active(true);p.active(true);p.active(false);
 a.equal(p.canBreak(),false);a.equal(p.canReward(),false);a.equal(await p.request(true),false);a.equal(p.muted(),true);m.settings({muteAudio:false});a.equal(p.muted(),false);a.equal(n,2);a.equal(p.locale(),'cs-CZ');
 a.deepEqual(m.logs,['init','load','loaded','start','stop']);a.deepEqual(b,[]);
});
test('CG Full blocks inputs during ad; error/duplicate/start-after-finish and post-reward cooldown',async()=>{
 const m=cgMock(),b=[],p=Portal(m.sdk,x=>b.push(x),{edition:'crazygames-full'});await p.init();p.active(true);let q=p.request(true);a.equal(b.at(-1),true);a.equal(await p.request(),false);
 const first=m.reply;first.adStarted();first.adFinished();first.adError({code:'adCooldown'});a.equal(await q,true);a.equal(b.at(-1),false);first.adStarted();a.equal(b.at(-1),false);a.equal(p.canBreak(),false);
 q=p.request(true);m.reply.adError({code:'adCooldown'});a.equal(await q,false);a.equal(b.at(-1),false);a.equal(m.logs.filter(x=>x==='rewarded').length,2);a.equal(m.logs.filter(x=>x==='stop').length,1);
});
test('CG read failure never overwrites existing data, read-before-write, cross-account isolation and UTF8 byte ceiling',async()=>{
 const m=cgMock(),p=Portal(m.sdk,()=>{},{edition:'crazygames-full'});let n=0;p.onAccount(()=>n++);await p.init();
 m.data.set('a','first');a.equal(p.setItem('a','stale'),false);a.equal(m.data.get('a'),'first');m.auth();a.equal(n,1);a.equal(p.getItem('a'),'first');a.equal(p.setItem('a','modified'),true);
 m.data.set('a','second');m.auth();a.equal(p.getItem('a'),'second');a.equal(p.setItem('a','ž'.repeat(530000)),false);a.equal(m.data.get('a'),'second');
 let real=m.sdk.data.getItem;m.sdk.data.getItem=()=>{throw Error('offline')};m.auth();a.equal(p.getItem('a'),null);m.sdk.data.getItem=real;
 a.equal(p.setItem('a','blank'),false);a.equal(m.data.get('a'),'second');a.equal(p.limited(),true);
});
test('GD one preroll only, SDK pause survives promise settling; only reward-complete grants reward',async()=>{
 let commands=[],finish;const s={preloadAd:async()=>{},showAd:k=>{commands.push(k||'pre');return new Promise(ok=>finish=ok)}};
 const b=[],p=Portal(s,x=>b.push(x),{edition:'gamedistribution-test-only'});await p.init();await later();a.equal(p.canReward(),true);let q=p.preroll();
 globalThis.__scrapGDReceive('SDK_GAME_PAUSE');finish();await later();a.equal(b.at(-1),true);globalThis.__scrapGDReceive('SDK_GAME_START');a.equal(await q,false);a.equal(b.at(-1),false);a.equal(await p.preroll(),false);
 for(const watch of [false,true]){q=p.request(true);globalThis.__scrapGDReceive('SDK_GAME_PAUSE');if(watch)globalThis.__scrapGDReceive('SDK_REWARDED_WATCH_COMPLETE');globalThis.__scrapGDReceive('SDK_GAME_START');finish();a.equal(await q,watch);await later()}
 a.deepEqual(commands,['pre','rewarded','rewarded']);a.equal(b.at(-1),false)
});
test('GD SDK standalone unsolicited pause/resume idempotent and no accidental resume by unrelated controls',async()=>{
 const b=[],s={showAd:async()=>{}},p=Portal(s,x=>b.push(x),{edition:'gamedistribution'});await p.init();globalThis.__scrapGDReceive('SDK_GAME_PAUSE');globalThis.__scrapGDReceive('SDK_GAME_PAUSE');p.active(true);a.equal(p.canBreak(),false);globalThis.__scrapGDReceive('SDK_GAME_START');a.equal(p.canBreak(),true);a.deepEqual(b,[true,false])
});
