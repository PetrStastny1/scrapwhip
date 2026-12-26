const assert=require('node:assert/strict'),fs=require('fs');
const S=Function(fs.readFileSync('src/core.js','utf8')+'\nreturn SW')();
const code=fs.readFileSync('src/control.js','utf8');
const read=code.slice(code.indexOf('const key=k=>'),code.indexOf('function lose()'));
function setup(duel=false,cam={x:0,y:0,s:1},W=390,H=800,rect=null){
 const actions={},sticks=new Map(),game=S.create(duel?'duel':'solo',123);let ms=0;
 const screenCanvas={addEventListener:(k,fn)=>actions[k]=fn,setPointerCapture:()=>{},getBoundingClientRect:()=>rect||{left:0,top:0,width:W,height:H}};
 const play=Function('screenCanvas','game','sticks','W','H','scene','A','performance',[
 "const keys=new Set(),pending=[null,null],nitro=[false,false],lastTap=[-1e4,-1e4];let mouse=null,state='run',blocked=false;",
 "function openDrive(){}function keyPilot(){return 0}",
 read,'return {sample,keyChanged}'
 ].join('\n'))(screenCanvas,game,sticks,W,H,{pose:()=>cam},{Y:.84},{now:()=>ms});
 return {game,...play,advance:n=>ms+=n,fire:(type,x,y,kind='touch',id=1)=>actions['pointer'+type]({pointerId:id,clientX:x,clientY:y,button:0,pointerType:kind,preventDefault(){}})}
}
const {sin,cos,hypot}=Math;
function dir(q,a){assert(q.fire);assert(hypot(cos(q.aim)-cos(a),sin(q.aim)-sin(a))<.0001,'wanted '+a+' got '+q.aim)}
// v2 change: solo/daily is direct tap/hold/drag; local split duel retains
// its floating joystick. 32 rotations and 32 transformed-camera samples.
for(let i=0;i<32;i++){
 const a=i/16*Math.PI,x=120*cos(a),y=.84*120*sin(a);
 let u=setup(true);u.fire('down',65,510);u.fire('move',65+x,510+y);
 const go=u.sample();assert(go[0].x*cos(a)+go[0].y*sin(a)>.91);
 u.fire('up',65+x,510+y);const snap=u.sample()[0];dir(snap,a);assert.equal(snap.x,0);assert(!u.sample()[0].fire);
 for(const kind of ['mouse','touch']){
  const cam={x:92,y:-82,s:1.55};
  u=setup(false,cam,1068,730);u.game.cars[0].x=110;u.game.cars[0].y=-160;
  const xx=534+(110+x-cam.x)*cam.s,yy=365+(-160*.84+y-6-cam.y)*cam.s;
  for(let evt of ['down','up'])u.fire(evt,xx,yy,kind);const q=u.sample()[0];dir(q,a);assert(hypot(q.target.x-(110+x),q.target.y-(-160+y/.84))<.00001)
 }
 // An actual drag moves immediately, with no press-time delay.
 u=setup();u.fire('down',195,394);u.fire('move',195+x,394+y);const m=u.sample()[0];assert(m.x*cos(a)+m.y*sin(a)>.96);u.fire('up',195+x,394+y);dir(u.sample()[0],a);
 // Stationary touch: fast tap is a pure swing; longer hold moves toward the captured world target.
 u=setup();u.fire('down',195+x,394+y);u.advance(40);assert.equal(hypot(u.sample()[0].x,u.sample()[0].y),0);let q=u.sample()[0];assert(hypot(cos(q.aim)-cos(a),sin(q.aim)-sin(a))<.0001);u.advance(35);q=u.sample()[0];assert(q.x*cos(a)+q.y*sin(a)>.96);u.fire('up',195+x,394+y);dir(u.sample()[0],a);
}
// Absolute steering reverses on a changed target; relative split retains
// short-stroke reversal and does not require crossing the old stick origin.
let u=setup();u.fire('down',195,394);u.fire('move',290,394);assert(u.sample()[0].x>0);u.fire('move',100,394);assert(u.sample()[0].x<0);u.fire('up',100,394);dir(u.sample()[0],Math.PI);
u=setup(true);u.fire('down',85,520);u.fire('move',170,520);u.sample();u.fire('move',160,520);assert(u.sample()[0].x<0);u.fire('up',159,520);dir(u.sample()[0],Math.PI);
u=setup();u.fire('down',115,424);u.fire('move',180,410);u.fire('cancel',180,410);let q=u.sample()[0];assert(!q.fire&&!q.x&&!q.y);
u=setup();u.keyChanged('ArrowRight',true);u.keyChanged('ArrowUp',true);dir(u.sample()[0],-Math.PI/4);
u=setup(true);u.fire('down',20,500);u.fire('down',350,500,'touch',2);u.fire('up',120,500);u.fire('up',290,500,'touch',2);
let t=u.sample();dir(t[0],0);dir(t[1],Math.PI);
// Press while the camera follows the car: storing a world point protects the
// original target. A subsequent drag deliberately chooses the new visible point.
let cam={x:20,y:10,s:1.3};u=setup(false,cam);u.fire('down',195+(130-cam.x)*cam.s,400+(-6-cam.y)*cam.s);u.game.cars[0].x=31;u.game.cars[0].y=36;cam.x=62;cam.y=42;cam.s=1.65;u.advance(50);u.fire('up',338,379.2);q=u.sample()[0];assert(hypot(q.target.x-130,q.target.y)<.00001);dir(q,Math.atan2(-36,99));
// Nonzero canvas bounding box: pointer coordinates are converted back to CSS scene coordinates.
u=setup(false,{x:0,y:0,s:1},390,800,{left:50,top:20,width:780,height:400});u.fire('down',50+2*(195+100),20+(394+42)/2);u.fire('up',50+2*(195+100),20+(394+42)/2);q=u.sample()[0];assert(hypot(q.target.x-100,q.target.y-50)<.00001);
console.log('PASS 32 split swipes, 64 absolute tap rays, 32 direct drags and 32 tap/hold transitions; reverse, camera drift, bounds, cancel, chord and two-player checks');
