async function act(k){
 if(!k||blocked||state==='ad'||performance.now()<armed)return;
 if(k==='nitro'){openDrive();nitro[0]=true;return}
 motor.unlock();if(k!=='sound')motor.sound('tap');
 if(typeof actV3==='function'&&actV3(k))return;
 switch(k){
 case 'sound':
   save.sound=!save.sound;soundState();motor.unlock();motor.sound('tap');persist();renderUI();return;
 case 'lang':save.cs=!save.cs;persist();renderUI();return;
 case 'shake':save.reduce=!save.reduce;persist();scene.reduce(save.reduce);renderUI();return;
 case 'solo':case 'daily':case 'duel':start(k);return;
 case 'home':go('home');return;
 case 'pause':pause();return;
 case 'resume':resume();return;
 case 'garage':go('garage');return;
 case 'left':case 'right':
   chosen=(chosen+(k==='left'?7:1))%8;renderUI();return;
 case 'equip':
  if(!save.owned[chosen]){
    const cost=SW.cars[chosen][4];if(save.nuts<cost)return;
    save.nuts-=cost;save.owned[chosen]=true;motor.sound('buy')
  }
  save.skin=chosen;persist();renderUI();return;
 case 'next':
  if(SW.nextBout(game)){scene.set(game,save.reduce);go('ready')}return;
 case 'retry':
  if(state==='end'&&bridge.canBreak?.()){go('ad');await bridge.request()}
  if(state==='pause')deposit(true);
  if(game.contract)start(game.mode,game.seed,game.contract.id);else start(game.mode);return;
 case 'bonus':
  if(state!=='end'||bonus!==0||!bridge.canReward()||game.duel||game.contract||banked<1)return;
  go('ad');const awarded=await bridge.request(true);
  bonus=awarded?1:-1;
  if(awarded){save.nuts+=banked;persist();motor.sound('buy')}
  state='end';renderUI();return;
 }
 if(k.startsWith('skin')&&state==='garage'){chosen=Number(k.slice(-1));renderUI()}
 if(k.startsWith('perk')&&state==='shop'){
  const key=game.offers[Number(k.slice(-1))];if(!key)return;
  if(game.boss&&bridge.canBreak?.()){go('ad');await bridge.request()}
  if(SW.upgrade(game,key)){scene.set(game,save.reduce);go('ready')}
 }
}
// The pause button accepts deliberate taps/clicks, not the end of a
// steering gesture or a swipe that started on the button.
let pausePress=null;
function pauseMove(e){
 if(!pausePress||pausePress.id!==e.pointerId)return;
 if(Math.hypot(e.clientX-pausePress.x,e.clientY-pausePress.y)>12)pausePress.valid=false;
}
ui.addEventListener('pointerdown',e=>{
 const button=e.target.closest('button'),k=button?.dataset.action;
 if(k==='pause'&&e.button===0)pausePress={id:e.pointerId,x:e.clientX,y:e.clientY,button,valid:true,up:false};
 if(k==='nitro'){e.preventDefault();act('nitro')}
});
addEventListener('pointermove',pauseMove,true);
addEventListener('pointerup',e=>{
 if(!pausePress||pausePress.id!==e.pointerId)return;
 pauseMove(e);
 const b=pausePress.button.getBoundingClientRect();
 pausePress.up=e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom;
},true);
addEventListener('pointercancel',e=>{if(pausePress?.id===e.pointerId)pausePress=null},true);
ui.addEventListener('click',e=>{
 const button=e.target.closest('button'),k=button?.dataset.action;
 if(k==='nitro'&&e.detail>0)return;
 if(k==='pause'){
  const press=pausePress;pausePress=null;
  if(e.detail>0&&!(press?.button===button&&press.valid&&press.up))return;
 }
 act(k)
});
addEventListener('contextmenu',e=>e.preventDefault());
function keyPilot(code){return game?.duel&&(code.startsWith('Arrow')||code==='Enter'||code==='NumpadEnter'||code==='ShiftRight')?1:0}
const moves=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
const boostCodes=['ShiftLeft','ShiftRight','Space','Enter','NumpadEnter'];
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||blocked)return;
 const code=e.code,driving=state==='ready'||state==='run';
 if(state==='celebrate'&&['Enter','Escape','Space'].includes(code)){e.preventDefault();if(!e.repeat)go('end');return;}
 if(!driving&&e.target.closest?.('button')&&(code==='Space'||code==='Enter'))return;
 if(driving&&(code==='KeyX'||code==='Slash')){
  e.preventDefault();if(!e.repeat){openDrive();const id=game.duel&&code==='Slash'?1:0;requestThrow(id,game.cars[id].a,true)}return;
 }
 if(driving&&(moves.includes(code)||boostCodes.includes(code))){
  e.preventDefault();if(e.repeat)return;openDrive();if(moves.includes(code)){mouse=null;keyChanged(code,true)}
  if(boostCodes.includes(code))nitro[keyPilot(code)]=true;
  return
 }
 if(e.repeat)return;
 if(code==='Escape'||code==='KeyP'){
   if(driving)pause();else if(state==='pause')resume();else if(state==='garage'||state==='shop')go('home');
   e.preventDefault()
 }else if(code==='Enter'||code==='Space'){
  e.preventDefault();
  if(state==='home')act('contract-next');else if(state==='end')act('retry');else if(state==='bout')act('next');else if(state==='pause')act('resume');else if(state==='garage')act('equip')
 }else if(state==='shop'&&/^Digit[123]$/.test(code)){act('perk'+(Number(code.slice(-1))-1))}
 else if(state==='garage'&&code.startsWith('Arrow')){act(code==='ArrowLeft'?'left':'right')}
 else if(code==='KeyM'&&state!=='ad')act('sound')
});
addEventListener('keyup',e=>{if(keys.has(e.code)&&game)keyChanged(e.code,false);else keys.delete(e.code)});
const key=k=>keys.has(k)?1:0;
function keyAxis(id){
 const useWASD=id===0,useArrows=id===1||!game.duel;
 return {x:(useWASD?key('KeyD')-key('KeyA'):0)+(useArrows?key('ArrowRight')-key('ArrowLeft'):0),
 y:(useWASD?key('KeyS')-key('KeyW'):0)+(useArrows?key('ArrowDown')-key('ArrowUp'):0)}
}
function keyChanged(code,down){
 // Direction keys only steer: heading changes no longer trigger attacks.
 if(down)keys.add(code);else keys.delete(code);
}
function requestThrow(id,angle,keyboard=false,target=null){
 if(!Number.isFinite(angle))return;
 pending[id]={angle,keyboard,target};
}
function worldPoint(tx,ty){
 // Invert the exact last displayed ground-plane projection. Coordinates of an
 // intentional tap are captured on press so following-camera movement cannot
 // move the target before the release event is sampled by the simulation.
 const cam=scene.pose()||{x:0,y:0,s:1},rect=screenCanvas.getBoundingClientRect?.();
 if(rect?.width>0&&rect?.height>0){tx=(tx-rect.left)*W/rect.width;ty=(ty-rect.top)*H/rect.height;}
 const scale=Math.max(.001,cam.s||1);
 return {x:(tx-W*.5)/scale+cam.x,y:((ty-H*.5)/scale+cam.y+6)/A.Y};
}
function toward(id,point,last){
 const p=game.cars[id],dx=point.x-p.x,dy=point.y-p.y,d=Math.hypot(dx,dy);
 return {dx,dy,d,angle:d>8?Math.atan2(dy,dx):Number.isFinite(last)?last:p.a};
}
function atPoint(id,tx,ty,last){
 return toward(id,worldPoint(tx,ty),last);
}
function updateStick(s,final=false){
 if(s.absolute){
  const moved=Math.hypot(s.tx-s.startX,s.ty-s.startY)>4.5;
  s.moved||=moved;const held=performance.now()-s.downAt>=49;
  // Before an absolute hold receives pointer motion, drive toward the visible
  // world point. Once the pointer is actively steered, reproject the latest
  // position and let the car chase the user's current cursor direction.
  const point=s.moved?worldPoint(s.tx,s.ty):s.target;
  const v=toward(s.player,point,s.angle),drive=s.isMouse||s.moved||held;
  s.dx=drive&&v.d>=4?v.dx/Math.max(28,v.d):0;s.dy=drive&&v.d>=4?v.dy/Math.max(28,v.d):0;
  s.angle=v.angle;s.previewTarget=point;return;
 }
 const sx=s.tx-s.prevX,sy=s.ty-s.prevY,travel=Math.hypot(sx,sy);
 const slant=Math.hypot(sx,sy/A.Y);
 if(final&&s.moved&&travel<2.8)return; // lift jitter is not steering
 if(travel>=2.6){
  // A decisive lateral or backward flick pivots the virtual stick at the
  // last accepted touch point. No crossing a full joystick diameter first.
  const old=Math.hypot(s.dx,s.dy),dot=old>0?(sx*s.dx+sy/A.Y*s.dy)/Math.max(.001,slant*old):1;
  if(s.moved&&dot<.24){s.x=s.prevX;s.y=s.prevY;}
  s.prevX=s.tx;s.prevY=s.ty;
 }
 if(Math.hypot(s.tx-s.startX,s.ty-s.startY)>5)s.moved=true;
 const dx=s.tx-s.x,dy=(s.ty-s.y)/A.Y,d=Math.hypot(dx,dy);
 const n=Math.max(s.moved?17:24,d);s.dx=d<2.8?0:dx/n;s.dy=d<2.8?0:dy/n;
 if(d>=2.8)s.angle=Math.atan2(dy,dx);
 const m=Math.hypot(dx,dy*A.Y);
 if(m>20){s.x=s.tx-dx*20/m;s.y=s.ty-dy*A.Y*20/m;}
}
screenCanvas.addEventListener('pointerdown',e=>{
 if(blocked||!['ready','run'].includes(state))return;
 if(e.button===2&&e.pointerType==='mouse'&&!game.duel){e.preventDefault();openDrive();nitro[0]=true;return}
 if(e.button!==0)return;
 const player=game.duel&&e.clientX>W/2?1:0;
 if([...sticks.values()].some(s=>s.player===player))return;
 e.preventDefault();try{screenCanvas.setPointerCapture(e.pointerId)}catch{}
 openDrive();
 const target=worldPoint(e.clientX,e.clientY),a=toward(player,target,game.cars[player].aim).angle;
 const s={player,x:e.clientX,y:e.clientY,tx:e.clientX,ty:e.clientY,startX:e.clientX,startY:e.clientY,prevX:e.clientX,prevY:e.clientY,dx:0,dy:0,target,angle:a,absolute:!game.duel,isMouse:e.pointerType==='mouse',downAt:performance.now(),moved:false};
 mouse=null;updateStick(s);sticks.set(e.pointerId,s);
});
screenCanvas.addEventListener('pointermove',e=>{
 const s=sticks.get(e.pointerId);
 if(!s){if(e.pointerType==='mouse'&&game&&!game.duel&&['ready','run'].includes(state))mouse={x:e.clientX,y:e.clientY};return}
 s.tx=e.clientX;s.ty=e.clientY;updateStick(s);
});
screenCanvas.addEventListener('pointerleave',()=>{mouse=null});
screenCanvas.addEventListener('pointerup',e=>{
 const s=sticks.get(e.pointerId);if(!s)return;
 // A down/up without a received move still counts as a directional swipe.
 s.tx=e.clientX;s.ty=e.clientY;updateStick(s,true);
 if(!s.moved){
  s.angle=toward(s.player,s.target,s.angle).angle;
  if(!s.absolute){const time=performance.now();if(game.duel&&time-lastTap[s.player]<290)nitro[s.player]=true;lastTap[s.player]=time;}
 }
 if(s.absolute&&s.isMouse)mouse={x:s.tx,y:s.ty};
 const target=s.absolute?(s.previewTarget||s.target):s.moved?null:s.target;
 requestThrow(s.player,s.angle,false,target);sticks.delete(e.pointerId);
});
for(const evt of ['pointercancel','lostpointercapture'])screenCanvas.addEventListener(evt,e=>{if(sticks.has(e.pointerId)){sticks.delete(e.pointerId);mouse=null;}});
function sample(){
 const inputs=game.cars.map((p,id)=>{
   const v=keyAxis(id),has=v.x||v.y,a=pending[id],hover=id===0&&mouse&&!has;
   const obj={...v,boost:nitro[id],repeat:false,fire:!!a,target:a?.target,aim:a?a.angle:has?Math.atan2(v.y,v.x):hover?atPoint(id,mouse.x,mouse.y,p.aim).angle:undefined};
   if(a&&!a.keyboard)obj.repeat=false;
   return obj
 });
 for(const s of sticks.values()){
  if(s.absolute)updateStick(s);
  let u=inputs[s.player];u.x=s.dx;u.y=s.dy;u.repeat=false;if(!u.fire)u.aim=s.angle;
 }
 pending.fill(null);nitro.fill(false);return inputs
}
// Mobile browsers and embedded webviews can lose window focus during a
// normal touch or browser-chrome interaction while the game stays visible.
// Such a blur must not enter the manual pause screen or cancel a live drag.
// Release keyboard/hover input to avoid stuck controls; genuine backgrounding
// below still clears all input, stops sound, and prompts the player to resume.
function blurInput(){
 keys.clear();mouse=null;
 for(const [id,s] of sticks)if(s.isMouse)sticks.delete(id);
 for(let i=0;i<pending.length;i++)if(pending[i]?.keyboard)pending[i]=null;
}
function lose(){stopped=true;soundState();clearKeys();pause()}
function back(){if(!document.hidden){stopped=false;soundState()}}
addEventListener('blur',blurInput);addEventListener('focus',back);
addEventListener('pagehide',()=>{deposit();lose()});
addEventListener('pageshow',back);
document.addEventListener('visibilitychange',()=>{if(document.hidden)lose();else back()});
addEventListener('resize',resize);
function showroom(){
 const v=$('model');if(!v)return;const q=v.getContext('2d');
 q.clearRect(0,0,v.width,v.height);
 const t=save.reduce?0:menuTime*.51;
 q.save();q.translate(330,238);q.lineJoin='round';
 const col=SW.cars[chosen][1];
 for(const [a,b,f,e] of [[292,144,'#09162c','#455770'],[279,135,'#202e49',col],[255,120,'#13253c','#425378']])A.dot(q,0,13,a,f,e,5,b);
 q.save();q.scale(1,.48);
 for(let i=0;i<38;i++){q.rotate(SW.TAU/38);A.line(q,257,22,274,16,i%3===0?col:'#697b90',7)}q.restore();
 A.dot(q,0,15,168,'#081225cc',null,0,91);
 A.car(q,chosen,0,0,Math.PI-.42+Math.sin(t)*.32,5.3,true,Progression.loadout(save).visualGrade);q.restore()
}
function draw(dt,now){
 if(state==='home'){
  if(!dirty&&(save.reduce||now-lastPaint<42))return;
  title.splash(ctx,W,H,pic.complete&&pic.naturalWidth?pic:null,W/H<1.08,false,save.reduce?0:menuTime)
 }else if(['map','bosses','achievements'].includes(state)){
  if(!dirty)return;title.field(ctx,W,H)
 }else if(state==='garage'){
  if(!dirty&&(save.reduce||now-lastPaint<38))return;
  if(dirty)title.field(ctx,W,H);showroom()
 }else if(game){
  if(!dirty&&state!=='run'&&state!=='celebrate')return;
  scene.draw(ctx,W,H,L('en','cs'),{ready:state==='ready',touch:coarse,sticks:[...sticks.values()].filter(s=>!s.absolute),touchPoint:[...sticks.values()].find(s=>s.absolute&&!s.isMouse)?[...sticks.values()].find(s=>s.absolute&&!s.isMouse):null,clean:!['run','ready','celebrate'].includes(state),htmlHUD:true},dt)
 }
 dirty=false;lastPaint=now
}
function loop(ms){
 const dt=Math.max(0,Math.min(.125,(ms-last)/1000||0));last=ms;menuTime+=dt;
 if(!document.hidden&&state==='run'&&!blocked){
  remainder+=dt;
  while(remainder>=1/120){
   SW.tick(game,sample());remainder-=1/120;scene.update(1/120);
   if(game.state!=='run'){go(game.contract?.result?.won?'celebrate':game.state);break}
  }
  if(state==='run'){
   const p=game.cars[0];motor.drive(Math.hypot(p.vx,p.vy),p.boost>0,true)
  }
 }
 if(!document.hidden&&state==='celebrate'){
  // Animate only presentation. Physics, objectives and time records are frozen.
  scene.update(dt);dirty=true;
  if(performance.now()>=celebrateUntil)go('end');
 }
 if(typeof updateHud==='function')updateHud();
 if(!document.hidden)draw(dt,ms);
 requestAnimationFrame(loop)
}
async function boot(){
 soundState();
 const sdk=bridge.init();
 resize();
 try{await Promise.all([document.fonts.load('italic 700 20px Racing'),document.fonts.load('700 20px Racing'),pic.decode()])}catch(e){}
 await sdk;if(typeof hydratePortal==='function')await hydratePortal();else persist();go('home');requestAnimationFrame(loop)
}
boot();
