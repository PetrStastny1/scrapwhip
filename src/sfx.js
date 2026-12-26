/* All sound effects are synthesized locally. No samples, streams or music. */
function Motor(){
 let ac,master,buffer,drone,low,hum,rumble,driveGain,enabled=true,blocking=false,lastClink=-1;
 function set(on,block){
   enabled=on;blocking=block;
   if(master){master.gain.cancelScheduledValues(ac.currentTime);master.gain.setValueAtTime(enabled&&!blocking?.6:0,ac.currentTime)}
 }
 function unlock(){
  if(!enabled||blocking)return;
  try{
   if(!ac){
    const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;ac=new Context();
    master=ac.createGain();const comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;master.connect(comp);comp.connect(ac.destination);
    buffer=ac.createBuffer(1,ac.sampleRate*1.2,ac.sampleRate);
    const line=buffer.getChannelData(0);for(let n=0;n<line.length;n++)line[n]=Math.random()*2-1;
    driveGain=ac.createGain();driveGain.gain.value=0;driveGain.connect(master);
    low=ac.createBiquadFilter();low.frequency.value=185;low.type='lowpass';low.connect(driveGain);
    rumble=ac.createBufferSource();rumble.buffer=buffer;rumble.loop=true;rumble.connect(low);rumble.start();
    drone=ac.createOscillator();drone.type='sawtooth';drone.frequency.value=43;drone.connect(low);drone.start();
    hum=ac.createOscillator();hum.type='triangle';hum.frequency.value=64;hum.connect(low);hum.start();
    set(enabled,blocking)
   }
   if(ac.state==='suspended')ac.resume().catch(()=>{});
  }catch(e){enabled=false}
 }
 function drive(v=0,boost=false,active=false){
   if(!driveGain)return;
   const now=ac.currentTime,j=32+Math.min(1.7,v/250)*39+(boost?19:0);
   driveGain.gain.setTargetAtTime(active?.017+Math.min(.046,v*.00013):0,now,.055);
   drone.frequency.setTargetAtTime(j,now,.088);hum.frequency.setTargetAtTime(j*1.48,now,.096);
   low.frequency.setTargetAtTime(165+j*1.15,now,.068)
 }
 function sound(k,obj){
  if(!ac||!enabled||blocking||!master)return;
  const time=ac.currentTime;
  function envelope(source,node,vol,duration,delay=0){
    const t=time+delay,g=ac.createGain();node.connect(g);g.connect(master);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);
    g.gain.exponentialRampToValueAtTime(.0001,t+duration);source.start(t);source.stop(t+duration+.01)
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
