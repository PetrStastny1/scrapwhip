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
 function carSprite(id,a,hq){
   const boss=id>=11,heavy=boss||id===10||id===5,buggy=id===9||id===4||id===3||id===6,truck=!heavy&&!buggy;
   const [name,main,side,stripe]=SW.cars[id],k=round(a*80/TAU+80*20000)%80,angle=k*TAU/80;
   const light=blend(main,'#fff5cd',.34),dark=blend(side,'#17212b',.32),trim='#7e8890';
   return sprite(hq?showCars:cars,id+'-'+k+'-'+hq,130,130,hq?4:2,(c)=>{
     const level=z=>{c.save();c.translate(0,-z);c.scale(1,Y);c.rotate(angle)},end=()=>c.restore();
     const shell=heavy?[-35,-15,-31,-20,17,-20,31,-16,35,-8,35,8,31,16,17,20,-31,20,-35,15]:buggy?[-29,-8,-24,-13,4,-13,16,-14,29,-9,36,-4,36,4,29,9,16,14,4,13,-24,13,-29,8]:[-32,-14,-27,-18,11,-18,25,-17,33,-11,35,-6,35,6,33,11,25,17,11,18,-27,18,-32,14];
     const F=heavy?23:21,B=heavy?-23:-22,T=buggy?16:18;
     // Underbody, axles and deeply grooved all-terrain tires.
     level(-3.2);path(c,shell,'#253039','#101922',2.2);end();
     for(const x of [B,F])for(const sign of [-1,1]){
       const y=T*sign,tw=heavy?11:buggy?10:10.4,th=heavy?7.2:buggy?6.6:6.1;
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
     if(boss){for(let q of [-1,1]){const xx=id===12?50:46;path(c,[26,q*9,37,q*5,xx,q*17,35,q*23,26,q*16],across(c,28,q*4,xx,q*23,[[0,'#c9d4c8'],[.35,id===12?'#c3edf1':'#a7aaa0'],[1,'#53666b']]),'#2c4047',1.5);line(c,29,q*10,xx-3,q*16,'#f3f5d6',1.5);if(id===13){line(c,30,q*15,xx-3,q*18,'#ff4491',2.5)}}}
     if(boss){for(let j=0;j<4;j++)path(c,[-29,-15+j*9,-37,-11+j*9,-29,-7+j*9],'#dce4d9','#384747',.85)}
     end();
     // A small fixed screen-space glint on the hood gives coherent daylight.
     c.save();c.globalAlpha=.22;dot(c,-4,-7,3.7,'#fff8cf',null,0,1.4);c.restore();
   })
 }
 function car(c,id,x,y,a,scale=1,hq=false){
   const sz=130*scale;c.drawImage(carSprite(id,a,hq),x-sz/2,y-sz/2,sz,sz)
 }
 function ball(c,x,y,r,a){
   // Cast-metal wrecking sphere with worn flanges, thick riveted plate seams and
   // a bright lathed safety collar. The spikes reach the actual simulated edge.
   const img=sprite(balls,'spike-v2',94,94,3,k=>{
     const outer=37,light=k.createRadialGradient(-13,-17,2,1,1,38);
     light.addColorStop(0,'#e1e9df');light.addColorStop(.24,'#96b3b7');light.addColorStop(.55,'#4c6877');light.addColorStop(.83,'#344c5c');light.addColorStop(1,'#172934');
     for(let j=0;j<8;j++){k.save();k.rotate(TAU*j/8);path(k,[-6.3,-29.4,-2,-42.5,2,-44,7,-29.5],across(k,-7,-37,7,-34,[[0,'#ecedcf'],[.37,'#a0b7bc'],[1,'#445760']]),'#1b2b35',1.5);line(k,-3,-32,-.5,-41,'#fcf2d5',1.0);k.restore()}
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
 return {car,ball,box,cuboid,line,path,dot,ramp,star,prop,nut,text,INK,ICE,gold,Y,make};
};
