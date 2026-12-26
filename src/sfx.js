/* Original locally synthesized motor, SFX and adaptive instrumental "Flywheel Shift". No recording, sample library or network usage. */
function Motor(){
 let ac,master,fxBus,musicBus,buffer,drone,low,hum,rumble,driveGain,enabled=true,musicOn=true,blocking=false,lastClink=-1,nextBeat=0,step=0,running=false,energy=0;
 // An original 16-bar, 106 BPM shop-floor groove. Locomotive bass, soft
 // bell stabs, brushed metal and tuned motor pulse. Only the next 90ms
 // are scheduled; paused/hidden/advertisement states mute both buses.
 const bass=[34,34,41,37,34,39,42,37,34,46,41,32,39,37,44,41],beat=60/106/4;
 function note(hz,t,len,volume,type='triangle',bend=1){
  const o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.value=hz;
  if(bend!==1){o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*bend,t+len)}
  v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+.009);v.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(v);v.connect(musicBus);o.start(t);o.stop(t+len+.01);o.onended=()=>{o.disconnect();v.disconnect()}
 }
 function brush(t,hz,len,vol){
  const o=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();o.buffer=buffer;f.type='highpass';f.frequency.value=hz;
  v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(f);f.connect(v);v.connect(musicBus);o.start(t,.19);o.stop(t+len);o.onended=()=>{o.disconnect();f.disconnect();v.disconnect()}
 }
 function score(v){
  if(!ac||!running||blocking||!musicOn||ac.state!=='running')return;
  const now=ac.currentTime;if(nextBeat<now-.06)nextBeat=now+.018;
  energy=energy*.94+Math.min(1,v/240)*.06;
  while(nextBeat<now+.09){const b=step&15,bar=(step>>4)%16,root=bass[bar],t=nextBeat+(b%2?.009:0),hz=n=>440*2**((n-69)/12);
   if([0,5,8,11].includes(b))note(hz(root+(b===11?(bar%2?7:12):0)),t,b===0?.34:.17,.16,'triangle');
   if(b===0||b===10||bar%4===3&&b===14)note(108,t,.17,.22,'sine',.36);
   if(b===4||b===12){brush(t,1150,.085,.081);note(173,t,.09,.047,'triangle',.56)}
   if(b%2===0&&b!==4&&b!==12)brush(t,4300,.034,.027+(b===2?.014:0));
   if((b===3||b===13&&bar%2===0)&&bar%4!==2){const n=root+24+(bar%3===0?2:5);note(hz(n),t,.24,.048,'sine');note(hz(n+7),t+.035,.18,.021,'triangle')}
   if(energy>.47&&[6,14].includes(b))note(hz(root+19+(bar%2?0:3)),t,.088,.035,'triangle');
   nextBeat+=beat;step=(step+1)%256
  }
 }
 function set(on,block,music=true){
  enabled=!!on;musicOn=!!music;blocking=!!block;
  if(master){const t=ac.currentTime;
   master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(blocking?0:.62,t);
   fxBus.gain.setValueAtTime(enabled?1:0,t);musicBus.gain.setValueAtTime(!blocking&&musicOn&&running?.58:0,t)
  }
 }
 function unlock(){
  if((!enabled&&!musicOn)||blocking)return;
  try{
   if(!ac){
    const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;ac=new Context();
    master=ac.createGain();const comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;master.connect(comp);comp.connect(ac.destination);
    fxBus=ac.createGain();fxBus.connect(master);musicBus=ac.createGain();musicBus.connect(master);
    buffer=ac.createBuffer(1,ac.sampleRate*1.2,ac.sampleRate);
    const line=buffer.getChannelData(0);for(let n=0;n<line.length;n++)line[n]=Math.random()*2-1;
    driveGain=ac.createGain();driveGain.gain.value=0;driveGain.connect(fxBus);
    low=ac.createBiquadFilter();low.frequency.value=185;low.type='lowpass';low.connect(driveGain);
    rumble=ac.createBufferSource();rumble.buffer=buffer;rumble.loop=true;rumble.connect(low);rumble.start();
    drone=ac.createOscillator();drone.type='sawtooth';drone.frequency.value=43;drone.connect(low);drone.start();
    hum=ac.createOscillator();hum.type='triangle';hum.frequency.value=64;hum.connect(low);hum.start();
    set(enabled,blocking,musicOn)
   }
   if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{});
  }catch(e){enabled=false}
 }
 function drive(v=0,boost=false,active=false){
   if(!driveGain)return;
   if(running!==!!active){running=!!active;nextBeat=ac.currentTime+.015;musicBus.gain.setTargetAtTime(running&&musicOn&&!blocking?.58:.00001,ac.currentTime,.018)}
   if(active)score(v);
   const now=ac.currentTime,j=32+Math.min(1.7,v/250)*39+(boost?19:0);
   driveGain.gain.setTargetAtTime(active?.017+Math.min(.046,v*.00013):0,now,.055);
   drone.frequency.setTargetAtTime(j,now,.088);hum.frequency.setTargetAtTime(j*1.48,now,.096);
   low.frequency.setTargetAtTime(165+j*1.15,now,.068)
 }
 function sound(k,obj){
  if(!ac||!enabled||blocking||!master)return;
  const time=ac.currentTime;
  function envelope(source,node,vol,duration,delay=0){
    const t=time+delay,g=ac.createGain();node.connect(g);g.connect(fxBus);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);
    g.gain.exponentialRampToValueAtTime(.0001,t+duration);source.start(t);source.stop(t+duration+.01);source.onended=()=>{source.disconnect();if(node!==source)node.disconnect();g.disconnect()}
  }
  function sweep(f,end,v,d,typ='sine',delay=0){
    const x=ac.createOscillator();x.type=typ;x.frequency.setValueAtTime(f,time+delay);
    x.frequency.exponentialRampToValueAtTime(end,time+delay+d);envelope(x,x,v,d,delay)
  }
  function noise(f,end,v,d,delay=0){
   const src=ac.createBufferSource();src.buffer=buffer;
   const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.setValueAtTime(f,time+delay);
   b.frequency.exponentialRampToValueAtTime(end,time+d+delay);b.Q.value=.75;
   src.connect(b);envelope(src,b,v,d,delay)
  }
  switch(k){
   case 'tap':sweep(460,265,.12,.078,'triangle');noise(3200,1200,.08,.08);break;
   case 'whip':noise(440,5800,.28,.18);sweep(92,260,.19,.16,'triangle');break;
   case 'snap':noise(5700,1240,.14,.12);sweep(184,52,.16,.12);break;
   case 'boost':noise(400,6550,.3,.49);sweep(86,347,.21,.6,'triangle');break;
   case 'wreck':case 'blast':case 'boom':case 'nova':
    noise(2100,135,.71,.62);sweep(166,35,.48,.41);noise(6300,1770,.21,.33,.06);
    sweep(810+Math.random()*190,377,.079,.17,'triangle');break;
   case 'dash':noise(2050,311,.14,.26);break;
   case 'hurt':noise(1520,98,.73,.47);sweep(213,52,.24,.34,'sawtooth');break;
   case 'box':noise(974,238,.41,.19);sweep(156,73,.21,.097);break;
   case 'critical':case 'crit':noise(4950,440,.47,.29);sweep(254,44,.39,.25,'sine');sweep(1480,695,.09,.22,'triangle',.03);break;
   case 'ratchet':case 'chain':noise(3050,1650,.13,.07);sweep(764,449,.066,.09);break;
   case 'hit':noise(3800,1560,.38,.16);sweep(724,315,.12,.21,'triangle');sweep(129,41,.37,.22);break;
   case 'boss':sweep(172,88,.13,.8,'sawtooth');noise(192,443,.49,.78);break;
   case 'clear':case 'duelEnd':case 'buy':noise(890,4500,.23,.47);sweep(233,891,.21,.49,'triangle');break;
   case 'shield':case 'charge':case 'repair':sweep(347,1390,.115,.34);break;
   case 'nut':if(time-lastClink<.075)return;lastClink=time;sweep(1416,2004,.058,.132);sweep(2947,3045,.027,.093);break;
   case 'finish':sweep(285,43,.27,.87,'triangle');noise(1378,91,.59,.9);break;
  }
 }
 return {unlock,set,drive,sound};
}
