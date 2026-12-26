const assert=require('node:assert/strict'),fs=require('node:fs');
const code=fs.readFileSync('src/control.js','utf8');
const read=code.slice(code.indexOf('function blurInput()'),code.indexOf("addEventListener('resize',resize)"));
function fixture(){
 const win={},doc={},document={hidden:false,addEventListener:(k,fn)=>doc[k]=fn};
 const api=Function('document','addEventListener',`
 let stopped=false,state='run',sounds=0,deposits=0,cleared=0,mouse={x:1};
 const keys=new Set(['ArrowUp']),pending=[{keyboard:true},{keyboard:false}],sticks=new Map([[1,{isMouse:false}],[2,{isMouse:true}]]);
 function soundState(){sounds++}function deposit(){deposits++}
 function clearKeys(){cleared++;keys.clear();sticks.clear();pending.fill(null);mouse=null}
 function pause(){if(state==='ready'||state==='run')state='pause'}
 ${read}
 return {get:()=>({stopped,state,sounds,deposits,cleared,keys:keys.size,sticks:sticks.size,pending:[...pending],mouse}),resume:()=>{state='run'},pause};`)(document,(k,fn)=>win[k]=fn);
 return {...api,win,doc,document};
}
let f=fixture();
for(let i=0;i<30;i++){f.win.blur();f.win.focus()}
assert.equal(f.get().state,'run');assert.equal(f.get().cleared,0);assert.equal(f.get().sticks,1);assert.equal(f.get().keys,0);assert.equal(f.get().pending[0],null);assert.deepEqual(f.get().pending[1],{keyboard:false});assert.equal(f.get().mouse,null);
f.document.hidden=true;f.doc.visibilitychange();assert.equal(f.get().state,'pause');assert.equal(f.get().stopped,true);assert.equal(f.get().sticks,0);f.win.focus();assert.equal(f.get().stopped,true);
f.document.hidden=false;f.doc.visibilitychange();assert.equal(f.get().stopped,false);assert.equal(f.get().state,'pause');
f.resume();f.win.blur();assert.equal(f.get().state,'run');f.win.pagehide();assert.equal(f.get().state,'pause');assert.equal(f.get().deposits,1);
f.win.pageshow();assert.equal(f.get().stopped,false);assert.equal(f.get().state,'pause');
f=fixture();f.pause();f.win.blur();f.win.focus();assert.equal(f.get().state,'pause');
console.log('PASS 30 foreground focus cycles, touch preservation, stuck-key cleanup, hidden/page lifecycle, manual pause');
const input=code.slice(code.indexOf('let pausePress=null;'),code.indexOf("addEventListener('contextmenu'"));
function uiFixture(){
 const win={},events={},calls=[];
 const button={dataset:{action:'pause'},getBoundingClientRect:()=>({left:300,right:344,top:8,bottom:52})};
 const ui={addEventListener:(k,fn)=>events[k]=fn};
 Function('ui','act','addEventListener',input)(ui,k=>calls.push(k),(k,fn)=>win[k]=fn);
 const e=(x,y,detail=1)=>({pointerId:1,button:0,clientX:x,clientY:y,detail,target:{closest:()=>button}});
 return {win,events,calls,e};
}
let u=uiFixture();
u.events.click(u.e(320,25));assert.deepEqual(u.calls,[]);
u.events.pointerdown(u.e(320,25));u.win.pointermove(u.e(255,200));u.win.pointerup(u.e(320,25));u.events.click(u.e(320,25));assert.deepEqual(u.calls,[]);
u.events.pointerdown(u.e(320,25));u.win.pointerup(u.e(347,25));u.events.click(u.e(320,25));assert.deepEqual(u.calls,[]);
u.events.pointerdown(u.e(320,25));u.win.pointercancel(u.e(320,25));u.events.click(u.e(320,25));assert.deepEqual(u.calls,[]);
u.events.pointerdown(u.e(320,25));u.win.pointerup(u.e(323,27));u.events.click(u.e(323,27));assert.deepEqual(u.calls,['pause']);
u.events.click(u.e(320,25,0));assert.deepEqual(u.calls,['pause','pause']);
console.log('PASS intentional pause tap and accessible click; reject stray, dragged, out-of-bounds, cancelled clicks');
