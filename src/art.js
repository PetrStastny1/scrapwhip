/* Hand-built artwork shared by the client and the video renderer. */
const Art = (make)=>{
 'use strict';
 const {clip,rng,TAU}=SW, {cos,sin,abs,round,floor,PI}=Math, Y=.84;
 const INK='#15212c',ICE='#f4fbfc',gold='#ffcf47';
 function path(c,a,fill,edge,w=1){
  c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
 }
 function line(c,x,y,u,v,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 function dot(c,x,y,r,f,s,w=1,ry=r){
  c.beginPath();c.ellipse(x,y,Math.max(0,r),Math.max(0,ry),0,0,TAU);
  if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 }
 function box(c,x,y,w,h,f,s,sw=1,r=0){
  c.beginPath();if(r)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);
  if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=sw;c.strokeStyle=s;c.stroke()}
 }
 function ramp(c,y1,y2,a,b){const g=c.createLinearGradient(0,y1,0,y2);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 function star(c,x,y,r,n,col,inner=.55,phase=0,edge,w=2){
   let a=[];for(let i=0;i<2*n;i++){let b=phase+PI*i/n,m=i%2?r*inner:r;a.push(x+cos(b)*m,y+sin(b)*m)}
   path(c,a,col,edge,w)
 }
 function text(c,t,x,y,size,fill='#fff',align='center',border=0,lim=1000,italic=true,font='Racing'){
  c.font=(italic?'italic ':'')+'700 '+size+'px '+font+', Arial, sans-serif';c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
  if(border){c.strokeStyle=INK;c.lineWidth=border;c.strokeText(String(t),x,y,lim)}
  c.fillStyle=fill;c.fillText(String(t),x,y,lim)
 }
 const cars=new Map(),showCars=new Map(),balls=new Map(),items=new Map();
 function sprite(set,k,w,h,dpr,draw){
   if(set.has(k))return set.get(k);
   const img=make(Math.ceil(w*dpr),Math.ceil(h*dpr)),g=img.getContext('2d');
   g.scale(dpr,dpr);g.translate(w/2,h/2);g.lineJoin='round';draw(g);
   if(set.size>=(set===showCars?8:150))set.delete(set.keys().next().value);set.set(k,img);return img
 }
 // Layered die-cast bodywork in a shallow three-quarter projection.
 // Body silhouettes, solid shadow faces and tire contacts distinguish the vehicle
 // families even without their paint jobs. Every sprite stays local and cached.
 const blend=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
 const across=(c,x0,y0,x1,y1,stops)=>{const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(([p,col])=>g.addColorStop(p,col));return g};
 const extraPaint=[
 ['Rivet King','#e1b45e','#866637','#394752'],['Kiln Hauler','#d76c43','#764039','#ffeeaf'],
 ['Switchback','#53e5b3','#267b85','#fbffda'],['Event Horizon','#9494ff','#473579','#5df4e0']
 ];
 const chiefPaint=[['#d84738','#8a313a','#ffe2a1'],['#e3ac43','#9c6238','#f4e3ba'],['#e66c34','#82493e','#f3c987'],['#91e5e3','#3d829c','#fff4d6'],['#458591','#1d554f','#efbd77'],['#eace55','#94713a','#303d45'],['#e9864e','#6b383d','#ffdbaa'],['#a66bd9','#473b78','#92f7de'],['#91a184','#4c6455','#ffe6ab'],['#b9bddb','#5b5c82','#77f8de']];
 // Footprint, wheelbase, tire and body proportions precede paint. Values are
 // ratios of the common wheel unit, not changes to game collision radii.
 const rigs={
  0:[1.03,.96,1,1],1:[.89,1.05,1.08,1.05],2:[.94,.76,1.12,1.18],3:[1.12,.87,.94,.87],
  4:[1.08,.76,1.18,.92],5:[1.07,1.04,1.02,1.08],6:[1.09,.93,.91,.74],7:[.89,1.08,1.33,1.30],
  14:[.99,1.12,1.1,1.12],15:[1.14,1.03,1.07,1.03],16:[1.13,.77,1.1,.69],17:[.99,1.08,.89,.76]
 };
   const rigOutline={
    0:[-32,-14,-26,-18,8,-17,27,-16,35,-9,34,10,26,16,6,17,-28,18,-32,13],
    1:[-25,-18,-20,-20,14,-19,25,-13,28,-6,28,8,24,14,14,19,-20,20,-25,17],
    2:[-25,-8,-17,-12,-6,-12,1,-10,14,-8,24,-5,31,-3,31,3,24,5,14,8,1,10,-6,12,-17,12,-25,8],
    3:[-34,-13,-26,-19,-10,-20,5,-15,22,-16,35,-8,37,5,29,14,6,16,-14,20,-27,18,-34,11],
    4:[-28,-12,-20,-16,-3,-16,3,-11,25,-8,35,-5,35,5,25,8,3,11,-3,16,-21,16,-28,12],
    5:[-35,-16,-32,-20,-4,-20,0,-18,18,-18,30,-15,34,-9,34,10,29,16,17,18,0,18,-3,20,-32,20,-35,16],
    6:[-32,-11,-24,-17,-15,-19,-2,-16,10,-14,23,-12,37,-3,38,2,26,12,10,14,-1,16,-15,19,-24,17,-32,11],
    7:[-24,-14,-16,-18,7,-18,22,-14,28,-8,28,10,21,15,7,18,-16,18,-24,14],
    14:[-34,-16,-28,-20,17,-20,26,-18,34,-10,34,10,26,18,17,20,-28,20,-34,16],
    15:[-36,-17,-32,-20,-3,-20,0,-16,8,-19,29,-18,34,-11,34,11,29,18,8,19,0,16,-3,20,-32,20,-36,17],
    16:[-31,-7,-13,-10,-5,-14,2,-14,13,-8,31,-5,39,-2,39,2,31,5,13,8,2,14,-5,14,-13,10,-31,7],
    17:[-33,-10,-26,-18,-11,-18,-3,-15,18,-13,37,-6,29,-1,36,6,17,13,-3,15,-11,18,-27,18,-33,10]
   };
 function carSprite(id,a,hq,grade=0){
   const chief=id>=100?id-100:-1,boss=(id>=11&&id<=13)||chief>=0,heavy=boss||[5,7,10,14,15].includes(id),buggy=[2,4,9,16].includes(id),truck=!heavy&&!buggy;
   const npc=id>=8&&id<=13||chief>=0,steps=hq?64:npc?24:40,pixel=hq?3:npc?1.25:1.75,dim=boss?126:118;
   const [name,main,side,stripe]=chief>=0?['Chief',...chiefPaint[chief%10]]:(SW.cars[id]||extraPaint[id-14]||SW.cars[0]),rig=rigs[id]||(chief>=0?[1+(chief%3)*.035,1+(chief%2)*.08,1.1,1.0]:[1,1,1,1]),k=((round(a*steps/TAU)%steps)+steps)%steps,angle=k*TAU/steps;
   const light=blend(main,'#fff5cd',.34),dark=blend(side,'#17212b',.32),trim='#7e8890';
   return sprite(hq?showCars:cars,id+'-'+k+'-'+hq+'-'+grade,dim,dim,pixel,(c)=>{
     const level=z=>{c.save();c.translate(0,-z*rig[3]);c.scale(1,Y);c.rotate(angle);c.scale(rig[0],rig[1])},end=()=>c.restore();
     const shell=rigOutline[id]||((heavy?[-35,-15,-31,-20,17,-20,31,-16,35,-8,35,8,31,16,17,20,-31,20,-35,15]:buggy?[-29,-8,-24,-13,4,-13,16,-14,29,-9,36,-4,36,4,29,9,16,14,4,13,-24,13,-29,8]:[-32,-14,-27,-18,11,-18,25,-17,33,-11,35,-6,35,6,33,11,25,17,11,18,-27,18,-32,14]));
     const F=heavy?23:21,B=heavy?-23:-22,T=buggy?16:18;
     // Underbody, axles and deeply grooved all-terrain tires.
     level(-3.2);path(c,shell,'#253039','#101922',2.2);end();
     for(const x of (id===15||chief===2||chief===5?[B,-2,F]:[B,F]))for(const sign of [-1,1]){
       const y=T*sign,tw=(heavy?11:buggy?10:10.4)*rig[2],th=(heavy?7.2:buggy?6.6:6.1)*rig[2];
       level(-.8);box(c,x-tw,y-th,tw*2,th*2.15,'#152027','#121921',1.8,3.8);end();
       level(2.6); box(c,x-tw,y-th,tw*2,th*2,across(c,x-tw,y-th,x+tw,y+th,[[0,'#5b6468'],[.25,'#29363e'],[.72,'#1c272f'],[1,'#3f4b51']]),'#18232a',1.2,3.4);
       for(let q=-3;q<=3;q++){
         const gx=x+q*2.65;line(c,gx-1.6,y-th+.8,gx+1,y,'#111a22',1.3);line(c,gx+1,y,gx-1.5,y+th-.7,'#151e25',1.35);line(c,gx-2,y-th+.6,gx,y-.45,'#79908b67',.67)
       }
       // Hub disc on the visible outer edge, half-shadowed under the rim.
       dot(c,x+1,y+sign*(th-1),3.2,'#19262e','#7c8b87',.6,1.9);dot(c,x+1,y+sign*(th-1),1.25,'#697c7c',null,0,.8);
       end();
     }
     // Side faces with contrasting bare-metal rocker rail and inset bolt heads.
     level(0);path(c,shell,dark,'#27313a',1.1);end();
     for(let z=2;z<=8;z+=2){level(z);path(c,shell,z===8?light:blend(side,main,z*.055),'#27313b',z===8?1.05:.65);end()}
     level(8.15);
     path(c,shell,across(c,-34,-19,30,18,[[0,light],[.23,main],[.55,main],[1,side]]),'#29353b',1.0);
     // Pressed hood and fender seams; broad specular stripe rather than flat fill.
     for(const sign of [-1,1]){
       const y=(buggy?13.5:15)*sign;
       path(c,[-29,y-1.5*sign,-22,y-4*sign,17,y-3.5*sign,27,y-5.3*sign,30,y-2*sign,27,y],blend(light,'#fffbe3',.22)+'a5');
       line(c,-24,y-1.2*sign,18,y-1.2*sign,blend(main,side,.37),1.35);
       // Reinforced flares and steel sill hardware.
       box(c,-10,sign*(buggy?12:16)-1.4,19,3.1,dark,'#4e585c',.7,1.1);line(c,-8,sign*(buggy?12:16),7,sign*(buggy?12:16),'#aab4ae',.65);
       for(const q of [-26,17,24]){dot(c,q,y-2*sign,1.12,'#66665d','#382f2a',.35);dot(c,q-.25,y-2*sign-.3,.5,'#fff1c1')}
       box(c,25,sign*10-3.2,7.7,6.4,'#29343b','#101d26',.8,1.5);box(c,26.5,sign*10-2.45,5.3,4.9,'#fff0c1','#5b686a',.7,1.5);line(c,26.7,sign*10-1,31.0,sign*10-1,'#fffae5',1.1);
       box(c,-32,sign*10-2.9,3.9,5.8,'#711d29','#2a2933',.8,1);box(c,-31.2,sign*10-2.05,2.1,4.1,'#ff8465');
       // Headlight buckets and sculpted collector panels.
       path(c,[14,sign*12,19,sign*8,25,sign*8,23,sign*14],blend(side,main,.33),'#6b5444',.52);
     }
     if(!heavy){path(c,[15,-10,27,-6,29,0,27,6,15,10,9,0],blend(main,light,.4),side,.65);line(c,12,-7,26,-4,'#fff3c780',1.3)}
     // A bolted fan grille, vents & vents' shadow.
     box(c,26,-6.8,5.2,13.6,'#23313a','#1a252b',.85,1);
     for(let i=0;i<5;i++)line(c,27,-5.7+i*2.8,30.4,-5.7+i*2.8,'#81918d',.6);
     if(buggy){for(const sign of [-1,1]){box(c,-24,sign*7-2.4,11,4.8,'#34414a','#1d2730',.7,1);line(c,-23,sign*7,-14,sign*7,'#c7c6a9',.85)}}
     else{box(c,-28,-10.7,8,21.4,'#263941','#202e36',1.1,1.6);for(let z=0;z<4;z++)line(c,-26.5+z*1.65,-9,-26.5+z*1.65,9,'#63746c',.75)}
     end();
     // Cabin: swept windshield at angled sides, reflected skylight, sculpted roof.
     const cab=heavy?[-23,-14,-10,-15,14,-13,20,-9,20,9,14,13,-10,15,-23,14]:buggy?[-15,-10,-9,-13,5,-11,13,-8,13,8,5,11,-9,13,-15,10]:[-20,-12,-12,-15,7,-14,17,-10,17,10,7,14,-12,15,-20,12];
     level(11);path(c,cab,'#20313c','#17252c',1.2);end();
     level(13);path(c,cab,across(c,-20,-12,20,12,[[0,'#73a7b7'],[.22,'#446e81'],[.55,'#1d3c50'],[.84,'#346378'],[1,'#163344']]),'#283943',1.0);
     const front=heavy?20:buggy?13:17,rear=heavy?-23:buggy?-15:-20;
     path(c,[front-7,-11,front-1,-8,front-1,8,front-7,11,front-11,7,front-11,-7],'#4f91ab','#24434f',.8);
     path(c,[front-8,-10,front-2,-7,front-2,-2,front-11,-5],'#bbe4e4b7');line(c,front-10,7,front-2,5,'#87c6d5aa',1.0);
     for(const sign of [-1,1])line(c,rear+4,sign*11,front-8,sign*12,'#a9cccbab',1.0);
     end();
     level(17.2);
     const endX=heavy?4:buggy?2:5,start=heavy?-21:buggy?-11:-15,half=heavy?11.2:buggy?7.8:10.4;
     const roof=[start,-half+2,start+3,-half,endX-3,-half,endX, -half+2,endX,half-2,endX-3,half,start+3,half,start,half-2];
     path(c,roof,across(c,start,-half,endX,half,[[0,light],[.42,main],[1,side]]),'#2d3b3e',1.2);
     line(c,start+2,-half+1.6,endX-3,-half+1.6,'#fff8d88f',1.25);line(c,start+2,half-1.6,endX-3,half-1.6,dark,1.0);
     // Original racing marks: a segmented center stripe and simple chevron; no brands.
     box(c,start+1,-2.0,Math.max(3,endX-start-2),4,stripe+'e9',null,1,1.2);
     if(id===0||id===7||id===8){path(c,[start+3,-half*.66,start+7,-half*.66,start+11,0,start+7,half*.66,start+3,half*.66,start+7,0],'#f4faf0d2');}
     if(heavy){box(c,start+3,-7,10,14,'#2b4245','#23353b',.9,1.5);for(let i=0;i<4;i++){line(c,start+4+i*2.25,-5,start+4+i*2.25,4,'#82958f',.85)} }
     if(id===5||id===10){box(c,endX-2,-11,5.5,22,'#8e9383','#384e50',1.0,1.4)}
     if(buggy){for(const sign of [-1,1]){line(c,start-3,sign*8,endX+1,sign*8,'#354148',2.6);line(c,start-3,sign*8-.7,endX+1,sign*8-.7,'#a4b0a7',.65)}}
     end();
     // Geometrically different front tooling: rally bullbar, narrow splitter,
     // wide armored snowplow and the purple dock boss's twin prongs.
     level(7.5);
     if(heavy||truck){box(c,31,-17.5,5.5,35,'#36424a','#1d2b31',1.35,1.2);box(c,32.2,-16,2.2,32,across(c,32,-16,34,16,[[0,'#dbe7db'],[.48,'#899891'],[1,'#596b6a']]),null,1,1);for(const q of [-11,11]){box(c,31.5,q-2.5,7.1,5.0,'#85958f','#26373b',1,1);dot(c,34.2,q,1.1,'#eff0cf')}}
     else{path(c,[24,-13,36,-7,39,0,36,7,24,13,28,2,28,-2],dark,'#28363a',1.2);line(c,35,-4,38,0,'#c8d7ce',1.1);line(c,38,0,35,4,'#839c94',1.1)}
     if(id===0||id===3||id===6||id===8||boss){box(c,-34,-17.3,6,34.6,'#444a49','#283338',1.1,1.3);line(c,-32.8,-15.8,-32.8,15.8,'#c5cfc4b0',.95)}
     if(boss&&chief<0){for(let q of [-1,1]){const xx=id===12?50:46;path(c,[26,q*9,37,q*5,xx,q*17,35,q*23,26,q*16],across(c,28,q*4,xx,q*23,[[0,'#c9d4c8'],[.35,id===12?'#c3edf1':'#a7aaa0'],[1,'#53666b']]),'#2c4047',1.5);line(c,29,q*10,xx-3,q*16,'#f3f5d6',1.5);if(id===13){line(c,30,q*15,xx-3,q*18,'#ff4491',2.5)}}}
     if(boss&&chief<0){for(let j=0;j<4;j++)path(c,[-29,-15+j*9,-37,-11+j*9,-29,-7+j*9],'#dce4d9','#384747',.85)}
     end();
     // Raised coachwork: unique original bodies and fittings, readable at a glance.
     const rail=(x,y,u,v)=>{line(c,x,y,u,v,'#253642',3.3);line(c,x,y-.6,u,v-.6,'#aebeb6',1.45)};
     const fin=(pts,col=main)=>{path(c,pts,col,'#20313a',1.2)};
     const lamp=(x,y,col)=>{dot(c,x,y,3,'#33434c','#1d2b37',.9);dot(c,x-.5,y-.45,2,col)};
     const vent=(x,y,n=4)=>{box(c,x-1,y-1,n*2.7+1,7,'#253c45','#708185',.65,1.2);for(let i=0;i<n;i++)line(c,x+i*2.7,y,x+i*2.7+1,y+4.4,'#a9b5b1',.9)};
     const wheel=(x,y,r)=>{dot(c,x,y,r,'#34414a','#1d2d38',1.35);dot(c,x,y,r*.58,'#788984','#bdc6b8',.8);dot(c,x,y,r*.26,'#33454b')};
     level(chief>=0?12:({0:10,1:18,2:15,3:13,4:10,5:14,6:14,7:17,14:10,15:15,16:11,17:11})[id]||15);
     if(id===0){ // Ridged bonnet and broad twin intake of a '70s fastback.
       for(const y of [-3.6,3.6]){box(c,12,y-2.7,13,5.3,'#503c36','#26343c',.7,1.5);box(c,13.4,y-2.0,9,1.6,'#d7c6a3')}
     }else if(id===1){ // Rally pod, insulated roof rack and chunky mudflaps.
       box(c,-15,-9,16,18,'#36535d','#1b3646',1,2);for(const y of [-8,-1,6])rail(-13,y,-1,y);
       for(const y of [-10.5,-3.6,3.6,10.5])lamp(10,y,'#fff2a1');
     }else if(id===2){ // Exposed space frame, single bucket and rear spare.
       wheel(-23,0,8.2);rail(-12,-11,11,-5);rail(-12,11,11,5);rail(-12,-11,-12,11);rail(10,-6,10,6);box(c,-5,-4,8,8,'#372e32','#c48b68',.7,1.5);
     }else if(id===3){ // Drift coupe: long ducktail, flared arches, rear brace.
       fin([-29,-24,-23,-24,-22,24,-29,24],dark);line(c,-27,-21,-27,21,'#e1e9d8',1.1);rail(-19,-8,-25,-14);rail(-19,8,-25,14);
     }else if(id===4){ // Hot rod: open chrome blower, six external pipes, cut top.
       box(c,11,-6,14,12,'#8a9498','#26333c',.9,1.8);for(let q=0;q<3;q++){lamp(13+q*4.5,0,'#2c3e44');for(const sig of [-1,1])rail(11+q*4,sig*9,8+q*4,sig*17)}
     }else if(id===5){ // Pickup: open ribbed bed behind forward cab.
       box(c,-29,-12,17,24,'#24363e',stripe,1.1,2);for(let q=0;q<4;q++)line(c,-26+q*3.4,-9,-26+q*3.4,9,'#667579',1.1);rail(-12,-14,-12,14);
     }else if(id===6){ // Mid-engine coupe: glasshouse and split flying buttresses.
       fin([-25,-15,-8,-13,-2,-7,-13,-8],light);fin([-25,15,-8,13,-2,7,-13,8],light);vent(-23,-3.5,5);for(const y of [-7.4,7.4])line(c,12,y,31,y*.54,'#df5f4e',1.5);
     }else if(id===7){ // Monster truck: tall chromed suspension and rooftop lights.
       rail(-22,-17,-9,-23);rail(-22,17,-9,23);rail(4,-11,4,11);for(const y of [-9,-3,3,9])lamp(6,y,'#ffe9a7');wheel(-22,0,8.6);
     }else if(id===14){ // Armored demo car with a broad chevron push blade.
       fin([25,-17,40,-23,38,-4,43,0,38,4,40,23,25,17,30,0],trim);for(let j=-15;j<=15;j+=6)line(c,32,j,38,j+2,'#e2be69',2.2);for(const y of [-8,5])vent(-16,y);
     }else if(id===15){ // Six-wheel kiln hauler: reinforced box bed, forward cab.
       box(c,-33,-17,35,34,'#815449','#253a42',1.2,2);for(let i=0;i<5;i++)rail(-29+i*6.7,-14,-29+i*6.7,14);box(c,5,-12,15,24,main,'#24343e',1.2,2);rail(6,-8,6,8);
     }else if(id===16){ // Open-wheel prototype: front/rear airfoils, solo canopy.
       fin([-30,-24,-20,-24,-19,24,-30,24],side);fin([23,-20,32,-21,34,-8,31,0,34,8,32,21,23,20,27,0],light);dot(c,-2,0,8.2,'#244652','#afced0',1,5.4);line(c,-11,0,14,0,stripe,1.6);
     }else if(id===17){ // Champion's split-nose, winglets, luminous induction ring.
       for(const sig of [-1,1])fin([-31,sig*11,-38,sig*25,-15,sig*25,25,sig*17,35,sig*7,8,sig*12],main);
       dot(c,-6,0,11,'#303b62','#6ceddf',2,9);dot(c,-6,0,6,'#529aa6','#d7fff1',1,4.7);for(const y of [-4,4])line(c,5,y,32,y*.7,'#91ffec',2.3);
     }else if(chief>=0){
       // Ten distinct industrial leaders: salvage roller, twin sails, forging
       // press, ice screw, gantry jaws, derrick, crucible, neon ring, mast, coils.
       const n=chief%10;
       if(n===0){box(c,19,-22,13,44,trim,INK,1.5,4);for(let i=-16;i<=16;i+=8)rail(20,i,32,i+4);wheel(-13,0,10)}
       if(n===1){for(const k of [-1,1])rail(-8,k*12,-8,k*20);for(const k of [-1,1])fin([-28,k*16,-9,k*24,23,k*18,10,k*11],stripe);for(let j=0;j<3;j++)rail(-26+j*6,-8,-26+j*6,8)}
       if(n===2){box(c,-23,-13,40,26,'#4e4e53',INK,1.2,2);rail(-17,-9,19,-9);rail(-17,9,19,9);box(c,14,-13,10,26,stripe,INK,1.2,3)}
       if(n===3){for(const k of [-1,1]){fin([15,k*6,21,k*17,42,k*16,50,k*10,34,k*9],light);for(let j=0;j<3;j++)rail(27+j*6,k*10,30+j*6,k*16)}}
       if(n===4){for(const k of [-1,1]){rail(-24,k*15,29,k*22);fin([23,k*21,42,k*22,48,k*10,43,k*8,37,k*15,24,k*16],stripe)}vent(-11,-4)}
       if(n===5){for(let j=0;j<5;j++){rail(-26+j*9,-10,-20+j*9,9);rail(-26+j*9,9,-20+j*9,-10)}box(c,-31,-14,9,28,stripe,INK,1,2)}
       if(n===6){dot(c,-8,0,15,'#4b3540',trim,2);dot(c,-8,0,11,'#ffb34e','#f9773d',2);for(let j=0;j<6;j++){const v=j*TAU/6;line(c,-8+cos(v)*9,sin(v)*9,-8+cos(v)*16,sin(v)*16,'#5e4d4a',2.8)}}
       if(n===7){dot(c,-6,0,15,'#32304a','#78f7c7',2.6,13);dot(c,-6,0,9,null,'#f195de',2,7.8);for(const k of [-1,1])fin([-25,k*16,-37,k*27,18,k*18,9,k*13],stripe)}
       if(n===8){for(const k of [-1,1])box(c,-23,k*9-2.5,34,5,'#67756c',INK,.8,1);rail(-17,-13,14,13);dot(c,7,0,7,'#dcdfbd',INK,1.1);line(c,7,0,16,-7,INK,1.5)}
       if(n===9){for(const k of [-1,1]){dot(c,-8,k*9,8,'#413c60','#8df5e0',2.2,6);fin([1,k*11,15,k*24,39,k*17,19,k*11],light)}lamp(16,0,'#c7ffed')}
     }
     end();
     if(grade>0){ // Visible staged restoration/motorsport modifications.
      level(11);for(const q of [-1,1]){line(c,-15,q*15,14,q*15,'#2c3b42',3);line(c,-14,q*15-.5,13,q*15-.5,'#c9d6c9',1.3);dot(c,-11,q*15,1.3,'#ecca81')}end();
      if(grade>=2){level(17);for(const q of [-1,1]){rail(-18,q*12,6,q*12);rail(-18,q*12,-20,q*7)}end()}
      if(grade>=3){level(10);for(const q of [-1,1]){wirePipe(-19,q*19,-34,q*23);lamp(28,q*14,'#beefea')}end()}
      if(grade>=4){level(21);for(const q of [-1,1]){rail(-17,q*10,3,-q*10);lamp(3,q*10,'#ffe7a4')}end()}
     }
     function wirePipe(x,y,u,v){line(c,x,y,u,v,'#253b43',4.5);line(c,x,y-.3,u,v-.3,'#b1bdb5',2.4);dot(c,u,v,2.1,'#334751','#c1ccbc',.65)}
     // A small fixed screen-space glint on the hood gives coherent daylight.
     c.save();c.globalAlpha=.22;dot(c,-4,-7,3.7,'#fff8cf',null,0,1.4);c.restore();
   })
 }
 function car(c,id,x,y,a,scale=1,hq=false,tuning=0){
   const sz=(id>=100||id>=11&&id<=13?126:118)*scale;const grade=tuning>=16?4:tuning>=9?3:tuning>=4?2:tuning>0?1:0;c.drawImage(carSprite(id,a,hq,grade),x-sz/2,y-sz/2,sz,sz)
 }
 function ball(c,x,y,r,a,kind='iron',energy=0){
   // Cast-metal wrecking sphere with worn flanges, thick riveted plate seams and
   // a bright lathed safety collar. The spikes reach the actual simulated edge.
   const img=sprite(balls,'cast-v3-'+kind,94,94,2.1,k=>{
     const outer=kind==='spike'?37:41,light=k.createRadialGradient(-13,-17,2,1,1,38);
     light.addColorStop(0,'#e1e9df');light.addColorStop(.24,'#96b3b7');light.addColorStop(.55,'#4c6877');light.addColorStop(.83,'#344c5c');light.addColorStop(1,'#172934');
     if(kind==='spike')for(let j=0;j<8;j++){k.save();k.rotate(TAU*j/8);path(k,[-6.3,-29.4,-2,-42.5,2,-44,7,-29.5],across(k,-7,-37,7,-34,[[0,'#ecedcf'],[.37,'#a0b7bc'],[1,'#445760']]),'#1b2b35',1.5);line(k,-3,-32,-.5,-41,'#fcf2d5',1.0);k.restore()}
     dot(k,0,0,outer,light,'#24333c',2.5);
     // Curved body panel lines follow the sphere, not a 2D decorative icon.
     k.save();k.beginPath();k.arc(0,0,outer-1.5,0,TAU);k.clip();
     for(let j=0;j<3;j++){const v=-20+j*20; k.beginPath();k.moveTo(-34,v*.68);k.quadraticCurveTo(0,v+9,34,v*.68);k.strokeStyle='#213845';k.lineWidth=1.6;k.stroke();k.beginPath();k.moveTo(-33,v*.68-1.25);k.quadraticCurveTo(0,v+8,33,v*.68-1.25);k.strokeStyle='#d5e0d386';k.lineWidth=.85;k.stroke()}
     k.beginPath();k.moveTo(-23,-29);k.bezierCurveTo(-31,-5,-26,19,0,35);k.strokeStyle='#243a45';k.lineWidth=2;k.stroke();
     k.beginPath();k.moveTo(6,-35);k.bezierCurveTo(32,-19,36,8,15,32);k.strokeStyle='#2e4450';k.lineWidth=1.8;k.stroke();
     // Orange factory warning band wraps the equator.
     k.beginPath();k.ellipse(0,1,35.6,24,-.26,0,PI*2);k.strokeStyle='#283844';k.lineWidth=7;k.stroke();k.strokeStyle='#b57336';k.lineWidth=4.5;k.stroke();k.strokeStyle='#f0c071';k.lineWidth=1.55;k.stroke();
     for(let i=0;i<9;i++){const a=i*TAU/9,x=cos(a)*25,y=sin(a)*21;dot(k,x,y,2.1,'#263c4b','#637f86',.7);dot(k,x-.55,y-.6,.85,'#dce1cb')}
     k.restore();
     dot(k,-9,-8,8.5,'#344955','#b8c5bb',1.35,7.1);dot(k,-9,-8,5.3,'#1d313e','#66808a',1.2,4.8);dot(k,-10.5,-9.6,2.0,'#e3e3cb');
     if(kind==='heavy'){for(const v of [-18,0,18]){box(k,-24,v-3,48,6,'#586875','#1e3344',1.4,2);dot(k,-18,v,1.5,'#d4d8c8');dot(k,18,v,1.5,'#d4d8c8')}}
     if(kind==='arc'){for(let j=0;j<5;j++){k.save();k.rotate(j*TAU/5);path(k,[-4,-8,4,-21,1,-21,7,-35,-5,-19,0,-18],'#8bf7ed','#203b5a',.9);k.restore()}}
     if(kind==='blast'){for(let j=0;j<6;j++){k.save();k.rotate(j*TAU/6);box(k,-5,-37,10,10,'#ed8758','#503c39',1.1,2);k.restore()}dot(k,0,0,9,'#804b39','#f2c07c',1.8)}
     if(kind==='magnet'){for(const s of [-1,1]){k.save();k.rotate(s*.57);box(k,-5,-32,10,20,'#99efe8','#223e4c',1.4,2);k.restore()}k.beginPath();k.arc(0,0,21,-.8,PI+.8);k.strokeStyle='#65d8d2';k.lineWidth=5;k.stroke()}
     if(kind==='yo-yo'){dot(k,0,0,32,null,'#af9cca',4);dot(k,0,0,24,null,'#d7cfe9',2);dot(k,0,0,5,'#7f83aa','#e6e9cf',1.6)}
     if(kind==='twin'){dot(k,-9,0,7,'#f3d37e','#4c595c',1.5);dot(k,9,0,7,'#acd5d5','#4c595c',1.5)}
     // Surface scuffs, purposeful machined scratches; bounded to the metal.
     for(const [x,y,l] of [[-21,-16,7],[-12,-23,5],[2,-17,3],[15,11,7],[20,5,4],[-14,21,5]])line(k,x,y,x+l,y-l*.5,'#fffceb68',1.1)
   });
   c.save();c.translate(x,y);c.rotate(a);c.drawImage(img,-r*1.07,-r*1.07,r*2.14,r*2.14);c.restore()
 }
 function cuboid(c,x,y,w,h,z,top,face,edge='#35232a',l=2){
  box(c,x-w/2,y-h/2-z,w,h+z,face,edge,l,2);box(c,x-w/2,y-h/2-z,w,h,top,edge,l,2);
  line(c,x-w/2+2,y-h/2-z+2,x+w/2-2,y-h/2-z+2,'#ffffff57',2)
 }
 function prop(c,x,y,type){
   const img=sprite(items,'v2-'+type,66,79,2,g=>{
    g.translate(0,5);const dark='#59483b';
    if(type==='box'){
     // Genuine salvaged shipping crate, with recessed end grain, galvanized guard
     // corners and individual wood screws. Large tan X remains the obstacle code.
     cuboid(g,0,0,38,32,12,'#ba8d5b','#8b6045','#344244',1.7);
     path(g,[-18,4,18,4,18,16,-18,16],across(g,-16,3,16,16,[[0,'#a5774c'],[1,'#75553f']]),'#43504b',.8);
     for(let i=0;i<5;i++){const x=-17+6.6*i;box(g,x,-24,6.1,26,i%2?'#daa76d':'#b9895d','#8c6b4c',.4,1);line(g,x+1,-22,x+1,0,'#f8cb8f7e',.6);line(g,x+4,-20,x+3.4,-5,'#805d4570',.7)}
     for(let i=0;i<6;i++)line(g,-14+i*4.8,-19+(i%3)*5,-9+i*4.8,-17+(i%3)*5,'#96704d89',.55);
     for(const [x,y,u,v] of [[-15,-22,15,2],[-15,2,15,-22]]){line(g,x,y,u,v,'#704e33',6.3);line(g,x,y-.5,u,v-.5,'#d7b27a',4.35);line(g,x,y-1.6,u,v-1.6,'#f7d49e',1.2)}
     for(const x of [-18,14])for(const y of [-27,1]){box(g,x,y,5,5,'#63746c','#354748',.65,1.2);dot(g,x+2.5,y+2.5,.9,'#d2d3b1')}
     line(g,-17,12,17,12,'#b89567',1.1);for(let i=0;i<3;i++){line(g,-12+i*11,7,-12+i*11,14,'#5e5243',.95)}
    }else{
     // Fuel/reclamation canister; curved enamel and bolted hoops. An amber
     // lightning stencil, as before, immediately distinguishes it from crates.
     dot(g,0,7,16,'#19455155',null,0,9);box(g,-15.8,-15,31.6,22,across(g,-15,-5,15,-5,[[0,'#783c36'],[.22,'#bb5c3c'],[.46,'#e88652'],[.77,'#ad5d40'],[1,'#6d4037']]),'#483d3a',1.1,2.4);
     dot(g,0,6,16,'#754538','#433d3b',1.25,8.5);dot(g,0,3.8,15.8,null,'#d89b67',1.55,7.7);
     box(g,-15.2,-4.8,30.4,8.8,'#dca85d',null,1,1);line(g,-14.5,-4,14.5,-4,'#f5d69c',1.45);
     dot(g,0,-13,15.6,across(g,-10,-20,12,-5,[[0,'#edc28a'],[.32,'#d58450'],[.8,'#b96942'],[1,'#9b5b40']]),'#4c5146',1.8,11.8);dot(g,0,-13,12.6,null,'#f0ca85',1.3,9.3);dot(g,8,-17,2.6,'#384b4c','#bcbc95',.65,1.65);
     path(g,[1,-21,-6,-12,-1,-12,-1,-5,7,-15,1,-15],'#fff4c2','#544c3e',1.05);
     line(g,-10,-1,-10,2,'#f2c17c',.9);line(g,11,-1,11,2,'#a16a49',.9);
    }
   });
   c.drawImage(img,x-33,y-39.5,66,79)
 }
 function nut(c,x,y,r){
  c.save();c.translate(x,y);star(c,0,r*.17,r,3,'#cd6018',1,0,'#743215',r*.27);star(c,0,0,r,3,'#ffd331',1,0,'#79331b',r*.125);
  line(c,-r*.51,-r*.75,r*.46,-r*.75,'#fff4a8',r*.2);
  dot(c,0,0,r*.41,'#75361b','#ffed76',r*.11);c.restore()
 }
 // Garage plates. Render the very same head used in play; each chain and
 // permanent component has its own illustrated engineering silhouette.
 function equipment(c,kind,id,x,y,scale=1){
  c.save();c.translate(x,y);c.scale(scale,scale);c.lineJoin='round';c.lineCap='round';
  dot(c,1,18,62,'#14232d77',null,0,15);
  const plate=(x,y,w,h,tint)=>cuboid(c,x,y,w,h,7,tint,'#47555a','#22303b',1.8);
  const gear=(x,y,r,n,col)=>{star(c,x,y,r,n,col,.83,.1,INK,2);dot(c,x,y,r*.54,'#364b53','#cbd6c3',1.1);dot(c,x,y,r*.19,'#9baba2',INK,1)};
  const bolt=(x,y)=>{dot(c,x,y,2.2,'#bfc9bf',INK,.9);line(c,x-1,y+1,x+1,y-1,'#52656b',.7)};
  const wire=(x,y,u,v,col,w=6)=>{line(c,x,y+1,u,v+1,INK,w+3);line(c,x,y,u,v,col,w);line(c,x,y-1.6,u,v-1.6,'#dde4c0',1)};
  if(kind==='ball'){
   wire(-80,-11,-42,-1,'#85999c',3);for(let i=0;i<5;i++){const xx=-83+i*10,yy=-11+i*2.3;dot(c,xx,yy,7,null,'#233541',3.3,i%2?4:2);dot(c,xx,yy-1,7,null,'#c1c9b5',1.65,i%2?4:2)}
   ball(c,7,0,51,-.24,id);
  }else if(kind==='chain'){
   const long=id==='long',short=id==='short',elastic=id==='elastic',col=short?'#d7a75c':long?'#828eac':elastic?'#86b6a8':'#abb9af';
   if(elastic){
    c.beginPath();for(let i=0;i<=150;i++){const xx=-76+i,yy=sin(i*PI/6)*10+cos(i/150*PI)*7;if(i)c.lineTo(xx,yy);else c.moveTo(xx,yy)}c.strokeStyle=INK;c.lineWidth=7;c.stroke();c.strokeStyle=col;c.lineWidth=4;c.stroke();
    for(let k of [-1,1]){box(c,k*71-6,-10,12,22,'#647c7c',INK,1.3,3);dot(c,k*82,0,8,null,metalColor(),3.4,6)}
   }else if(long){
    for(let i=0;i<3;i++){c.beginPath();for(let j=0;j<=140;j++){const xx=j-70,yy=8*sin(j/140*PI)+2.4*sin(j*.45+i*TAU/3);if(j)c.lineTo(xx,yy);else c.moveTo(xx,yy)}c.strokeStyle=[INK,col,'#d7ddd2'][i];c.lineWidth=[7,4.2,1.6][i];c.stroke()}
    for(let k of [-1,1]){box(c,k*69-7,-3,14,12,'#879398',INK,1,2);dot(c,k*82,1,10,null,col,4,6)}
   }else{for(let j=0;j<(short?7:10);j++){const n=short?6:9,xx=-72+j*144/n,yy=10*sin(j/n*PI);if(short)box(c,xx-12.5,yy-(j%2?9:5),25,j%2?18:10,null,INK,6,3);else dot(c,xx,yy,12.3,null,INK,6,j%2?7.2:3.6);if(short)box(c,xx-12,yy-(j%2?9:5)-1,24,j%2?18:10,null,col,3.8,3);else dot(c,xx,yy-1,12.3,null,col,3.5,j%2?7.2:3.6)}}
  }else{
   if(id==='engine'){plate(0,5,69,34,'#838f92');for(let k of [-1,1]){for(let j=-1;j<=1;j++){const xx=j*19;box(c,xx-7,k*18-6,14,14,'#5e7980',INK,1.1,2);wire(xx,k*17,xx+5,k*29,'#c9b77f',4)}}box(c,-9,-18,18,23,'#a4a99e',INK,1.1,2);for(let j=-1;j<=1;j++)line(c,j*5,-15,j*5,1,INK,1.3)}
   else if(id==='chassis'){wire(-45,-21,43,20,'#a1aeb0',6);wire(-45,21,43,-20,'#a1aeb0',6);for(let k of [-1,1]){gear(k*40,0,18,10,'#8e9ba2');plate(k*25,1,13,35,'#c6a567')}bolt(0,0)}
   else if(id==='armor'){path(c,[-44,-20,-24,-31,17,-29,42,-17,39,14,15,28,-19,30,-40,15],'#757d89',INK,2.4);path(c,[-34,-15,-18,-24,14,-23,34,-13,28,12,11,21,-16,21,-31,9],'#9da5a5','#515d68',1.5);for(let x of [-30,28])for(let y of [-12,10])bolt(x,y);for(let i=0;i<3;i++)path(c,[-14+i*10,-13,-9+i*10,-13,2+i*10,11,-3+i*10,11],'#c4ae7b')}
   else if(id==='nitro'){for(let k of [-1,1]){box(c,k*21-13,-20,26,47,'#438c97',INK,2,8);box(c,k*21-14,-12,28,8,'#a2b3af',INK,1.1,1);box(c,k*21-14,12,28,7,'#a2b3af',INK,1.1,1);box(c,k*21-5,-29,10,9,'#b5a374',INK,1.1,2);wire(k*21,-30,k*8,-35,'#bb945f',3)}}
   else if(id==='chain'){plate(0,5,88,35,'#7f8e8a');for(let k of [-1,1])gear(k*26,-5,20,10,'#b3afa0');wire(-25,-15,25,-15,'#99a5a4',4);wire(-25,7,25,7,'#99a5a4',4);for(let q=0;q<7;q++)line(c,-21+q*7,-18,-23+q*7,-13,INK,1)}
   else{ball(c,-14,0,29,-.4,'heavy');plate(25,2,25,43,'#a39d8b');for(let q of [-1,1])bolt(25,q*12)}
  }
  c.restore();
 }
 // One cached strip per link count/heat. Draw one strip for a taut chain,
 // three short strips for a slack catenary; equivalent geometry without
 // 20–80 repeated ellipse strokes per moving ball per display frame.
 const strips=new Map();
 function chainSpan(c,x,y,u,v,hot=false){
  const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);if(len<2)return;
  const count=Math.max(1,Math.min(22,Math.round(len/12))),w=count*12+4;
  const img=sprite(strips,count+':'+Number(hot),w,17,1.7,k=>{
   const begin=-w*.5+2,end=w*.5-2;line(k,begin,0,end,0,'#2a3c42',3.3);
   for(let j=0;j<count;j++){
    const q=begin+6+12*j,wide=(j%2)===0,ry=wide?4.1:2.1,rx=6.9;
    dot(k,q,0,rx+.55,null,'#243841',2.4,ry+.55);
    dot(k,q,0,rx,null,wide?(hot?'#ca975d':'#89999c'):(hot?'#f7d893':'#becac2'),2.45,ry);
    line(k,q-rx+1,-ry*.7,q+rx-1,-ry*.7,wide?'#dce4cb':'#f5e8bd',1.05);
    if(wide&&hot&&j%3===0)dot(k,q,-ry,1.4,'#ffe8ae')
   }
  });
  c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));c.drawImage(img,-2,-8.5,len+4,17);c.restore();
 }
 function contractObject(c,x,y,kind,world=0,hp=1,max=1,hit=0){
  const tone=['#d99d57','#d0a25f','#ab7559','#87bdc6','#62a2ae','#d3ac66','#bd805e','#a78dbb','#8e9d76','#8c9fb4'][world%10],targetTone=kind==='b'?'#d97155':kind==='a'?'#8192a3':tone;
  const dmg=hp<max;const surf=sprite(items,'scenepart-'+world+'-'+kind+'-'+dmg,94,105,2,k=>{
   // Perspective skid, rubber feet and metal angles bolt the objective
   // directly to the ground. At the smallest scale the badge remains visible.
   k.translate(0,7);const edge='#283c45',metal='#a0ada5',face='#586970';
   const unit=(x,y,w,h,z,t=targetTone)=>cuboid(k,x,y,w,h,z,t,face,edge,1.35);
   const steel=(a,b,u,v,t=3)=>{line(k,a,b+1,u,v+1,edge,t+2);line(k,a,b,u,v,metal,t);line(k,a,b-.5,u,v-.5,'#d7dbc0',.85)};
   const pin=(a,b,r=1.5)=>{dot(k,a,b,r,metal,edge,.7);dot(k,a-.35,b-.4,r*.35,'#f3edc6')};
   const vane=(a,b,r,col)=>{dot(k,a,b,r,edge,metal,1.05,r*.87);for(let j=0;j<5;j++){const v=j*TAU/5;path(k,[a+cos(v)*2,b+sin(v)*2,a+cos(v+.28)*(r-2),b+sin(v+.28)*(r-2)*.87,a+cos(v+.75)*(r-3),b+sin(v+.75)*(r-3)*.87],col)}pin(a,b,2.3)};
   dot(k,3,8,27,'#273b3e50',null,0,11);unit(0,7,44,16,5,'#63757b');for(let q of [-1,1]){box(k,q*18-3,8,6,6,'#323f46',edge,.8,1);pin(q*18,5)}
   if(kind==='b'){ // Sealed red energy bank, not a generic crate.
    for(let j of [-1,1]){const xx=j*10;box(k,xx-7,-23,14,30,'#ab503c',edge,1.2,4);dot(k,xx,-22,7,'#e89c62',edge,1.1,4.2);box(k,xx-7,-13,14,5,'#ccb16e',edge,.7,1);pin(xx,-22,2)}steel(-18,-28,18,-28,3);steel(-18,-28,-18,4,2.3);steel(18,-28,18,4,2.3);unit(0,-6,16,8,4,'#674b43')
   }else if(kind==='a'){ // Braced hard shelter; impact flashes on its side panel.
    path(k,[-23,3,-25,-14,-13,-29,13,-29,25,-14,22,6],dmg?'#687477':'#7f909c',edge,1.8);
    path(k,[-24,-14,-13,-28,11,-28,18,-13,-3,-7],dmg?'#a1a094':'#bac2bc',edge,.85);
    for(let v=-1;v<=1;v++){steel(v*10-3,-23,v*10+5,-12,1.8);pin(v*9,-3)}
    if(dmg)path(k,[4,-25,-3,-16,3,-15,-4,-7,8,-17,2,-18],edge);
   }else if(world===0){ // Exposed V-block in a beat-up engine shipping cradle.
    unit(0,1,39,20,12,'#8e755f');for(let v of [-1,1]){unit(v*11,-8,14,17,7,tone);for(let j=0;j<3;j++){dot(k,v*11,-19+j*6,3.8,edge,metal,.9,2.7);line(k,v*11-3,-20+j*6,v*11-1,-21+j*6,'#efddb1',.8)}}steel(-22,5,-22,-22,2.8);steel(22,5,22,-22,2.8);steel(-22,-23,22,-23,2.6);
   }else if(world===1){unit(0,0,34,25,11,'#aa8d65');vane(0,-16,15,tone);steel(-20,-2,-21,-28,2.2);steel(20,-2,21,-28,2.2)}
   else if(world===2){unit(0,0,37,22,10);for(let v of [-1,1]){steel(v*15,-2,v*15,-30,3.1);pin(v*15,-31,2)}unit(0,-29,42,12,5,'#9b8c76');unit(0,-14,23,10,6,'#c0ab79');steel(0,-31,0,-18,4)}
   else if(world===3){unit(0,0,37,20,11,'#8eabb0');for(let v of [-1,0,1])path(k,[v*10-7,-7,v*10-7,-21,v*10-(v?0:3),-32-(v?0:7),v*10+5,-21,v*10+5,-7],v===0?'#d4f1ed':'#9bd2d5',edge,1.3);steel(-20,-7,20,-7,2)}
   else if(world===4){unit(0,1,36,22,9);for(let j=-1;j<2;j++){dot(k,j*10,-13,8,'#3f5963',edge,1.2,13);dot(k,j*10+2,-13,7,'#a5b3a5',edge,1.1,11)}steel(-20,-10,20,-10,2.8);unit(-16,-23,7,10,4,'#c4b887')}
   else if(world===5){unit(0,1,39,24,7,'#bd9863');for(let v of [-1,1]){steel(v*19,3,v*7,-31,3);steel(v*15,-4,-v*9,-19,2)}unit(0,-29,26,10,5,'#d2ae66')}
   else if(world===6){unit(0,2,38,23,9,'#836663');dot(k,0,-12,16,'#925f4e',edge,1.7,10);dot(k,0,-15,13,'#edbb77',edge,1.2,7);for(let j=-1;j<2;j++)steel(j*8-2,-21,j*8+2,-10,1.7)}
   else if(world===7){unit(0,0,35,18,19,'#7c7693');box(k,-12,-28,24,14,'#27384b','#d5a5d2',1.35,2);for(let j=-1;j<2;j++){path(k,[j*6-4,-23,j*6+1,-22,j*6-3,-19,j*6,-19,j*6+4,-23,j*6,-25],'#a4e3db')}steel(-20,-3,-20,-28,2.4);steel(20,-3,20,-28,2.4)}
   else if(world===8){unit(0,0,33,23,8,'#8b9986');steel(0,-5,0,-24,3.8);path(k,[-18,-29,-6,-29,17,-16,10,-13,-3,-15,-13,-22],metal,edge,1.3);steel(-6,-19,1,-29,1.8);pin(1,-29,2.2)}
   else {unit(0,1,36,23,7,'#7f879d');for(let j=0;j<3;j++){dot(k,0,-9-j*8,15-j*2,'#616983',edge,1.35,7);line(k,-9+j,-9-j*8,9-j,-9-j*8,'#a2eddb',1.8)}path(k,[-4,-28,0,-35,5,-28,0,-23],'#b3e4e6',edge,.9)}
   // The same ochre/white crosshair can be recognized across all world art.
   const bx=0,by=4,sym=kind==='b'?'!':kind==='a'?String(hp):'×';
   box(k,-9,by-8,18,15,kind==='b'?'#82423a':'#3e4c4e',edge,1,2);
   text(k,sym,bx,by+.3,15,'#ffecb3','center',0,17,true);
  });
  c.drawImage(surf,x-47,y-52.5,94,105);
  if(hit>0){c.save();c.globalAlpha=Math.min(.65,hit);dot(c,x,y-9,24,'#fff2ba55','#fff1b1',1.8,18);c.restore()}
 }
 function metalColor(){return '#a6babb'}
 return {car,ball,equipment,contractObject,chainSpan,box,cuboid,line,path,dot,ramp,star,prop,nut,text,INK,ICE,gold,Y,make};
};
