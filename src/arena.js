/* Original three miniature industrial arenas, painted to one cached surface.
 * Ground in game coordinates; all decorative machinery is outside the collision
 * boundary or flush with the ground (not disguised gameplay obstacles). */
function makeArena(A,zone,duel){
 const {make,INK,ICE,gold,path,line,star,dot,box,ramp,cuboid,Y,car}=A;
 const {PI,cos,sin,round,min,max}=Math,R=SW.rng(811+zone*21),TAU=PI*2;
 const width=2100,height=1580,surface=make(width,height),c=surface.getContext('2d',{alpha:false});
 c.translate(width/2,height/2);c.lineJoin='round';c.lineCap='round';
 const X=duel?347:627,V=(duel?250:485)*Y;
 const p=[{ground:'#b3946c',lo:'#987655',hi:'#e3c18e',shade:'#65513c',dust:'#ffebae',paint:'#f0dcad',steel:'#576b68',outer:'#534a3e',wall:'#ad6c4b',stripe:'#e5b657',lit:'#f8de93',shadow:'#3a3731'},
 {ground:'#638a9a',lo:'#82a8b7',hi:'#c6decd',shade:'#41697e',dust:'#f3f5e4',paint:'#eef0d3',steel:'#51738a',outer:'#355767',wall:'#9ebdc1',stripe:'#e9be65',lit:'#e5fade',shadow:'#263f52'},
 {ground:'#253d4a',lo:'#35545d',hi:'#567477',shade:'#20333f',dust:'#b0c1ad',paint:'#cfdfa3',steel:'#526d70',outer:'#1c2f40',wall:'#35545d',stripe:'#e0a653',lit:'#f4d28b',shadow:'#122638'}][zone]||{};
 const grad=(x,y,u,v,a,b)=>{const g=c.createLinearGradient(x,y,u,v);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 function blob(x,y,r,col,flat=.68){const pts=[];for(let i=0;i<9;i++){let a=TAU*i/9,d=r*(.55+R()*.48);pts.push(x+cos(a)*d,y+sin(a)*d*flat)}path(c,pts,col)}
 function pool(x,y,r,ink){c.save();c.translate(x,y);c.scale(1,.68);const g=c.createRadialGradient(0,0,r*.12,0,0,r);g.addColorStop(0,ink+'72');g.addColorStop(.68,ink+'28');g.addColorStop(1,ink+'00');dot(c,0,0,r,g);c.restore()}
 function rivet(x,y,r=1.5){dot(c,x,y,r+1,'#24374170');dot(c,x,y-.5,r,'#a1a99a');dot(c,x-.35,y-.9,r*.36,'#ece8c1')}
 function rail(x,y,u,v,t,shadow=true){if(shadow)line(c,x+3,y+3,u+3,v+3,'#1023315a',t+5);line(c,x,y,u,v,'#253d42',t+2);line(c,x,y,u,v,'#82948b',t);line(c,x-1,y-1,u-1,v-1,'#cccfb394',max(1,t*.25))}
 function tire(x,y,sz=1,stacks=1){c.save();c.translate(x,y);c.scale(sz,sz);pool(11,7,27,'#122733');for(let j=0;j<stacks;j++){const v=-7*j;dot(c,0,v+2,18,'#25343a','#17272e',1.8,11.8);box(c,-18,v-5,36,9,grad(-18,v,18,v,'#1c2d34','#4f5c60'),null,1,3);dot(c,0,v-5,18,grad(-15,v-13,15,v+4,'#74837f','#34464e'),'#203239',1.4,11.7);dot(c,0,v-5,9.3,'#132b36','#798d86',1.1,5.8);dot(c,0,v-5,11.8,null,'#a0a7a76c',1.1,7.8);for(let z=0;z<12;z++){let a=TAU*z/12;line(c,cos(a)*14,v-5+sin(a)*9,cos(a)*17,v-5+sin(a)*10.8,'#192c35c0',1.1)}}c.restore()}
 function container(x,y,a,tint){c.save();c.translate(x,y);c.rotate(a);box(c,-72,-23,163,78,'#10282a43',null,1,4);cuboid(c,0,0,148,51,24,grad(-73,-51,72,8,tint,p.steel),p.shadow,'#2a4044',2.2);for(let q=-62;q<=64;q+=9){line(c,q,-47,q,0,'#1e3d465e',3.3);line(c,q+2,-47,q+2,0,'#f5e7b45b',1.3);line(c,q,3,q,20,'#a4a9965a',1.8)}for(let q of [-70,66]){box(c,q,-48,5,71,'#a1a797','#31484b',1.0,1.3);rivet(q+2,-45);rivet(q+2,20)}line(c,-63,3,61,3,'#c2cbb35d',1.1);c.restore()}
 function tank(x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);pool(6,7,34,'#0e2931');box(c,-18,-39,36,44,'#4e6d70','#2b4449',2,3);dot(c,0,5,18,'#465b62','#29404b',1.4,11);box(c,-16,-40,32,41,grad(-16,-20,16,-20,'#637d7b','#94a6a0'),null,1,4);dot(c,0,-40,18,grad(0,-50,0,-31,'#c3cdb3','#6b8586'),'#385962',1.7,10);dot(c,0,-40,10,null,'#e1e1ba',1.5,6.1);for(let j=0;j<4;j++)line(c,-16,-32+j*9,16,-32+j*9,'#354f5369',1.5);rail(-22,-7,-22,-55,3,false);rail(-14,-7,-14,-55,3,false);for(let i=0;i<8;i++)line(c,-22,-9-i*6,-14,-9-i*6,'#a4ad97',1.5);c.restore()}
 function crane(x,y,s,flip=false,industrial=false){c.save();c.translate(x,y);c.scale(flip?-s:s,s);pool(4,16,76,'#10282d');cuboid(c,-20,8,56,40,9,p.steel,p.shadow,'#304348',2);for(let i=-1;i<=1;i++)rail(-39,i*10,-3,i*10,3,false);
 const color=industrial?'#be7a4d':'#bb995b';path(c,[-32,-11,-19,-83,-6,-83,9,-11],color,'#344448',2);for(let j=0;j<7;j++){const yy=-21-j*8;line(c,-29+(j*1.6),yy,4-j*1.3,yy-7,'#374f4d',1.8)}
 path(c,[-49,-75,-48,-89,82,-93,86,-80],color,'#304b4b',2.1);for(let j=0;j<9;j++){const q=-42+j*14;line(c,q,-77,q+12,-87,'#334949',1.9);line(c,q+2,-88,q+12,-79,'#475952',1.2)}line(c,-47,-89,83,-91,'#ead89b',1.7);box(c,-12,-81,22,18,'#6e8580','#283f46',1.3,1.2);box(c,-8,-78,9,10,'#bac8b5','#536e70',.7,1);
 line(c,68,-79,68,-40,'#233c42',2.2);box(c,64,-45,8,7,'#e4b85e','#384e4c',1,1);c.beginPath();c.arc(68,-34,5.4,0,PI*1.6);c.strokeStyle='#34494c';c.lineWidth=2.7;c.stroke();c.restore()}
 function rock(x,y,s,icy=false){c.save();c.translate(x,y);c.scale(s,s);const pts=[-27,5,-29,-10,-15,-24,8,-25,23,-12,28,5,13,16,-13,15];path(c,pts,icy?'#759ba5':'#91765f','#465b5d',1.4);path(c,[-27,-10,-16,-24,8,-25,23,-12,12,0,-6,3,-17,-5],icy?'#d8e3d5':'#cfac84');path(c,[12,0,23,-12,28,5,13,16,-13,15,-6,3],icy?'#638293':'#695746');line(c,-17,-5,-6,3,icy?'#f4f3d9':'#e0c397',1.0);c.restore()}
 box(c,-width/2,-height/2,width,height,p.outer);
 // Outside the arena: distinctly dusty canyon, alpine quarry or nocturnal quay.
 for(let i=0;i<410;i++)blob((R()-.5)*width,(R()-.5)*height,18+R()*130,R()<.5?p.shadow+'1d':p.dust+'0d');
 if(zone===0){
   for(let j=0;j<40;j++){let side=j%4,x=side%2?(side===1?1:-1)*(X+58+R()*190):(R()-.5)*(X+200)*2,y=side%2?(R()-.5)*(V+160)*2:(side===0?1:-1)*(V+52+R()*126);rock(x,y,1.1+R()*1.7)}
   for(const side of [-1,1]){crane(side*(X-73),-V-80,1.28,side===1,true);for(let q=0;q<5;q++)tire(side*(X+75+q*18),V-65-q*31,.9,2+q%3);for(let q=0;q<3;q++){const x=side*(X-207+q*100),y=V+59+q*27;car(c,[2,6,8][q],x,y,.33*q+side*1.8,1.15);tire(x+18,y+12,.8,2)}}
 }else if(zone===1){
   for(let j=0;j<50;j++){let side=j%4,x=side%2?(side===1?1:-1)*(X+39+R()*186):(R()-.5)*(X+220)*2,y=side%2?(R()-.5)*(V+160)*2:(side===0?1:-1)*(V+45+R()*163);rock(x,y,1+R()*1.8,true)}
   for(const side of [-1,1]){for(let j=0;j<3;j++)tank(side*(X+70+j*55),-V+42+j*69,1.08);crane(side*(X-70),-V-67,1.1,side===1);for(let j=0;j<3;j++)container(side*(X-155+j*112),V+65+j%2*58,0,['#97b6b7','#5e889d','#6d8b8b'][j]);}
 }else{
   // Dark open water outside the raised loading deck.
   const water=grad(-X-60,-V-90,X+110,V+100,'#1c3748','#183442');box(c,-width/2,-height/2,width,height,water);for(let i=0;i<190;i++){const x=(R()-.5)*width,y=(R()-.5)*height;line(c,x,y,x+14+R()*44,y-.7,p.dust+'18',.7+R()*1.5)}
   box(c,-X-100,-V-97,X*2+200,V*2+194,'#34464b','#142831',3,20);box(c,-X-91,-V-86,X*2+182,V*2+173,null,'#81958c70',4,17);
   for(const side of [-1,1]){crane(side*(X-58),-V-66,1.13,side===1);for(let i=0;i<5;i++){container(side*(X-33-i*131),V+60,i%2*.035,['#b67757','#588589','#6e737c'][i%3]);if(i%2===0)container(side*(X-33-i*131)+3,V+38,0,['#987b55','#517d86'][i%2])}for(let i=0;i<4;i++)tire(side*(X+60),-V+63+i*95,1.0,2)}
 }
 // Terrain base: restrained texture underneath the sharp vehicle silhouettes.
 c.save();c.beginPath();c.rect(-X,-V,X*2,V*2);c.clip();const floor=c.createRadialGradient(-X*.15,-V*.4,20,0,0,max(X,V)*1.22);floor.addColorStop(0,p.hi);floor.addColorStop(.59,p.ground);floor.addColorStop(1,p.lo);box(c,-X,-V,X*2,V*2,floor);
 for(let i=0;i<1200;i++){const x=(R()-.5)*X*2,y=(R()-.5)*V*2,r=R()**3*66+4;blob(x,y,r,R()<.5?p.shade+'0d':p.dust+'21',.35+R()*.3)}
 for(let i=0;i<1850;i++){const x=(R()-.5)*X*2,y=(R()-.5)*V*2;dot(c,x,y,.6+R()**3*2.7,R()<.67?p.shade+'1a':p.dust+'37',null,0,.4+R()*.7)}
 // Different floor construction: old concrete plates in Dust Pit, cracks in Ice
 // Quarry, long cargo loading deck with inlaid channels at the Night Docks.
 if(zone===0){
   for(let y=-V+70;y<V;y+=142){line(c,-X,y,X,y,p.shade+'32',2.6);line(c,-X,y-1,X,y-1,p.dust+'70',1.2);for(let x=-X+145+(round(y/142)%2)*44;x<X;x+=220){line(c,x,y-142,x,y,p.shade+'38',2);line(c,x+1,y-142,x+1,y,p.dust+'52',1)}}
   for(let i=0;i<16;i++){const x=(R()-.5)*X*1.8,y=(R()-.5)*V*1.8;pool(x,y,20+R()*55,p.shade)}
   // Weathered parking slab: color from aged concrete, individual pits and
   // chipped grain along pour joints. No fake raised obstacle is introduced.
   for(let i=0;i<350;i++){const x=(R()-.5)*X*2,y=(R()-.5)*V*2,r=1.1+R()*2.9;dot(c,x+.6,y+.8,r,p.shade+'45',null,0,r*.53);dot(c,x,y-.3,r*.72,p.dust+'70',null,0,r*.4)}
   for(let i=0;i<23;i++){const x=(R()-.5)*X*1.9,y=(R()-.5)*V*1.9;for(let j=0;j<4;j++)line(c,x+j*4.8,y+j%2,x+j*4.8+1.5+R()*8,y+9+R()*4,p.shade+'28',1.0)}
 }else if(zone===1){
   for(let i=0;i<82;i++){let x=(R()-.5)*X*2,y=(R()-.5)*V*2,theta=R()*TAU,pts=[x,y];for(let j=0;j<5;j++){theta+=R()*.8-.4;x+=cos(theta)*(7+R()*21);y+=sin(theta)*(6+R()*18);pts.push(x,y)}c.beginPath();c.moveTo(pts[0],pts[1]);for(let q=2;q<pts.length;q+=2)c.lineTo(pts[q],pts[q+1]);c.strokeStyle='#41697643';c.lineWidth=1.4;c.stroke();c.translate(0,-.8);c.strokeStyle='#f5fbdb90';c.lineWidth=.85;c.stroke();c.translate(0,.8)}
   for(let i=0;i<100;i++){const x=(R()-.5)*X*2,y=(R()-.5)*V*2;if(absEdge(x,y,X,V)<50)blob(x,y,12+R()*39,'#ebf3db7b',.59)}
 }else{
   for(let y=-V+40;y<V;y+=114){line(c,-X,y,X,y,'#162f3a90',2.65);line(c,-X,y+1,X,y+1,'#9cc0ad42',1.2);for(let x=-X+30;x<X;x+=166){line(c,x,y-114,x,y,'#1c384070',2.1);for(let j=0;j<3;j++)rivet(x+3,y-15-j*35,1.0)}}
   for(let i=-2;i<=2;i++){if(!i)continue;const y=i*V*.39;line(c,-X,y,X,y,'#1d334c55',11);line(c,-X,y-3,X,y-3,'#8ea99670',1.1);line(c,-X,y+3,X,y+3,'#a4bb9b4e',1.2)}
   for(const x of [-X*.65,X*.65])for(const y of [-V*.8,V*.8])pool(x,y,106,'#8b8869');
 }
 function absEdge(x,y,X,V){return min(X-Math.abs(x),V-Math.abs(y))}
 // Scuffed double-track arcs and embedded drain grates in the foreground;
 // their shallow contrast intentionally preserves all aiming graphics.
 for(let i=0;i<15;i++){
   const x=(R()-.5)*X*1.84,y=(R()-.5)*V*1.94,a=R()*TAU,b=a+.37+R()*1.48,r=55+R()*185;
   for(let lane=0;lane<2;lane++){c.beginPath();c.ellipse(x,y,r+lane*28,(r+lane*28)*Y,0,a,b);c.strokeStyle=p.shade+'28';c.lineWidth=6;c.stroke();c.strokeStyle=p.shade+'37';c.lineWidth=1.0;c.stroke()}
 }
 function grate(x,y,k=1){c.save();c.translate(x,y);c.scale(k,k);box(c,-26,-17,52,34,'#2c404853',p.shade+'9b',2,3);box(c,-24,-15,48,30,grad(-24,-15,24,15,p.steel,p.ground),p.shade,1.2,3);for(let j=0;j<7;j++){const q=-19+6.2*j;box(c,q,-10,3.8,20,p.shadow,null,1,1.4);line(c,q+2.6,-10,q+2.6,10,p.dust+'69',.75)}for(const u of [-21,21])for(const v of [-12,12])rivet(u,v,1.5);c.restore()}
 for(const a of [-1,1])for(const b of [-1,1]){grate(a*min(316,X*.73),b*min(186,V*.69),.91);if(!duel)grate(a*519,b*310,.73)}
 // In the close portrait camera the eye still sees a genuine industrial floor:
 // long flush service covers, rubbed crossing lines and stamped plates.
 for(const sign of [-1,1]){
   const yy=sign*(duel?150:225),span=duel?113:186;
   if(zone===0){
    box(c,-span,yy-9,span*2,18,p.shade+'36',p.shade+'49',1.2,3);line(c,-span+5,yy-8,span-5,yy-8,p.dust+'9c',1.5);line(c,-span+5,yy+7,span-5,yy+7,p.shade+'b5',1.2);
    for(let i=-span+12;i<span;i+=19){box(c,i,yy-5.3,9,10.6,p.ground+'80',p.shade+'9b',.9,1.5);line(c,i+2,yy-3.5,i+7,yy+3.5,p.dust+'82',.9)}
    for(const xx of [-span+4,span-5])for(const y of [-6,6])rivet(xx,yy+y,1.6);
    for(let j=0;j<3;j++){const x=-18+19*j;path(c,[x-9,yy+sign*25,x,yy+sign*33,x+9,yy+sign*25,x+9,yy+sign*19,x,yy+sign*27,x-9,yy+sign*19],p.paint+'a0')}
   }else if(zone===1){
    const xx=sign*54,yy2=yy*.96;line(c,xx-span*.57,yy2,xx+span*.57,yy2,p.steel+'b0',3);for(let i=-2;i<=2;i++){const x=xx+i*25;path(c,[x-9,yy2-10,x+7,yy2-11,x+10,yy2-1,x+8,yy2+10,x-8,yy2+9,x-11,yy2-1],p.dust+'78',p.steel+'b8',1.15);line(c,x-4,yy2,x+4,yy2,'#597b85',1.4);}
   }else{
    box(c,-span,yy-14,span*2,28,'#243b4c83','#93a99a78',1.5,4);for(let i=-span+9;i<span-5;i+=21){box(c,i,yy-9,13,18,'#536d72','#233b43',.8,1.4);line(c,i+3,yy-6,i+10,yy+6,'#a8bea17a',1.4)}for(const xx of [-span+5,span-5]){rivet(xx,yy);box(c,xx-2,yy+sign*18,5,4,p.lit+'c0')}
   }
 }
 // Central factory inspection island: physically flat. Different structure,
 // size and motifs for every district, not just another colored skull.
 c.save();c.scale(1,Y);
 const r=duel?104:138;
 if(zone===0){
   dot(c,0,0,r+8,p.shade+'29');dot(c,0,0,r,p.ground+'80',p.dust+'a5',3);dot(c,0,0,r-17,null,p.shade+'55',1.55);dot(c,0,0,r-25,null,p.dust+'6c',1.3);
   for(let j=0;j<20;j++){const a=j*TAU/20,r0=r-6,x=cos(a)*r0,y=sin(a)*r0;line(c,x,y,cos(a)*(r0-9),sin(a)*(r0-9),p.shade+'8e',2.4);if(j%2===0){dot(c,cos(a)*(r-28),sin(a)*(r-28),2.3,p.shade+'a0',p.dust+'8a',.6)}}
   // Alternating faded yellow inspection band, with gaps rubbed back by tires.
   for(let i=0;i<12;i++){const a=i*TAU/12;c.beginPath();c.arc(0,0,r+8,a+.06,a+.26);c.lineWidth=7.4;c.strokeStyle=i%3===0?p.stripe+'a1':p.paint+'74';c.stroke();c.lineWidth=1.05;c.strokeStyle=p.shade+'55';c.stroke()}
   // Stencil crossed industrial wrenches: deliberately subtle below cars.
   c.save();c.rotate(-.64);for(let side of [-1,1]){c.rotate(side*PI/2);box(c,-5,-47,10,89,p.shade+'34',null,1,4);path(c,[-5,-38,-14,-47,-14,-60,-5,-57,-5,-49,5,-49,5,-57,14,-60,14,-47,5,-38],p.shade+'4d');dot(c,0,45,11,p.shade+'40');dot(c,0,45,4,p.hi+'82')}c.restore();
 }else if(zone===1){
   const pts=[];for(let i=0;i<8;i++){const a=TAU*i/8+PI/8;pts.push(cos(a)*r,sin(a)*r)}path(c,pts,p.shade+'29',p.dust+'8a',3);const in0=pts.map(n=>n*.85);path(c,in0,null,p.steel+'85',1.5);
   for(let j=0;j<6;j++){const a=j*TAU/6;line(c,cos(a)*16,sin(a)*16,cos(a)*63,sin(a)*63,p.dust+'ad',4.2);for(let h of [-1,1])line(c,cos(a)*43,sin(a)*43,cos(a+h*.37)*56,sin(a+h*.37)*56,p.dust+'99',3.2)}
 }else{
   box(c,-r*.92,-r*.86,r*1.84,r*1.72,p.shadow+'42',p.dust+'71',3,10);box(c,-r*.78,-r*.72,r*1.56,r*1.44,null,p.steel,2,6);for(let i=0;i<8;i++){const y=-r*.64+i*r*.18;line(c,-r*.7,y,r*.7,y,p.steel+'a0',2)}
   for(const q of [-1,1])for(const v of [-1,1]){for(let j=0;j<3;j++)line(c,q*(r*.54+j*8),v*r*.55,q*(r*.58+j*8),v*r*.67,p.stripe+'8b',3.5)}
 }
 c.restore();
 c.globalAlpha=.7;box(c,-X+27,-V+24,X*2-54,V*2-48,null,p.paint,3.2,29);c.setLineDash([17,14]);box(c,-X+37,-V+34,X*2-74,V*2-68,null,p.paint,1.4,21);c.setLineDash([]);
 for(const k of [-1,1]){
   for(let j=0;j<3;j++){const x=k*(X-68-j*22);path(c,[x,-28,x-k*14,0,x,28,x-k*8,28,x-k*26,0,x-k*8,-28],p.paint+'a3')}
   for(let i=-7;i<=7;i++){const x=i*(X-60)/8;box(c,x,k*(V-48),14,5,p.paint+'a6')}
 }
 c.globalAlpha=1;
 // Painted warning lanes next to actual physical walls.
 for(const k of [-1,1]){box(c,-X,k*(V-12)-5,X*2,10,p.shadow+'48');for(let j=-X;j<X;j+=24){path(c,[j,k*(V-14)-4,j+12,k*(V-14)-4,j+19,k*(V-14)+4,j+7,k*(V-14)+4],p.stripe+'98')}}
 // Warm central light spot in quarry/docks; same hue transparent gradient.
 if(zone!==0){for(const x of [-X*.72,X*.72])for(const y of [-V*.68,V*.68]){const rr=110,g=c.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,p.lit+'25');g.addColorStop(1,p.lit+'00');box(c,x-rr,y-rr,rr*2,rr*2,g)}}
 c.restore();
 // Actual collision boundary: concrete Jersey barrier, snowy steel bank or dock
 // rail with reflector studs. Edge hardware never encroaches into play area.
 function beam(x,y,w,h,tint,up,vertical=false){
   pool(x+4,y+6,max(w,h)*.58,p.shadow);cuboid(c,x,y,w,h,up,grad(x-w*.5,y-h*.5,x+w*.5,y+h*.5,tint,p.steel),p.shadow,'#2a4147',1.65);
   if(vertical){line(c,x-w/2+3,y-h/2-up+3,x-w/2+3,y+h/2-up-3,'#e0e0b68a',1.4);for(let i=-h/2+7;i<h/2-2;i+=19){path(c,[x-w/2+1,y+i-up,x+w/2-1,y+i-up+8,x+w/2-1,y+i-up+13,x-w/2+1,y+i-up+5],p.shadow+'c3')}}
   else{line(c,x-w/2+4,y-h/2-up+3,x+w/2-4,y-h/2-up+3,'#f9e3b18a',1.5);for(let i=-w/2+4;i<w/2-13;i+=22)path(c,[x+i,y+h/2-up-1,x+i+8,y-h/2-up+1,x+i+16,y-h/2-up+1,x+i+8,y+h/2-up-1],p.shadow+'af')}
 }
 for(const side of [-1,1]){
   const n=duel?10:17,wi=(X*2+32)/n,y=side*(V+13);
   for(let j=0;j<n;j++){const x=-X-16+wi*(j+.5);if(j%5===1)beam(x,y,wi-2,24,p.stripe,10);else{const tint=zone===0?(j%2===0?'#d2b798':'#b96c57'):zone===1?(j%2===0?'#cce2d2':'#82a2b0'):j%2===0?'#748b8b':'#45606b';cuboid(c,x,y,wi-1,24,10,tint,p.shadow,'#2d4346',1.8);box(c,x-wi*.41,y-15,wi*.82,3,p.lit+'8a');line(c,x-wi*.4,y+4,x+wi*.4,y+4,tint,2.4)}if(zone===2)box(c,x-wi*.40,y-9,wi*.8,2.7,j%2?'#e7b777':'#85d5ce')}
   const m=duel?6:11,hh=V*2/m,xx=side*(X+14);
   for(let j=0;j<m;j++){const y=-V+hh*(j+.5);beam(xx,y,25,hh-1,j%4===0?p.stripe:p.wall,9,true);if(zone===2)box(c,xx-2,y-hh*.37,3.5,hh*.74,j%2?'#d7ad72':'#7fc5c3')}
   for(const b of [-1,1]){tire(side*(X+8),b*(V+8),.9,2);tire(side*(X+29),b*(V+8)-4,.91,3);tire(side*(X+52),b*(V+13),.79,1)}
 }
 // Floodlights beyond the court, lit weathered steel; do not obstruct vehicles.
 for(const side of [-1,1])for(const b of [-1,1]){
   const x=side*(X+48),y=b*(V+38);pool(x,y,28,p.shadow);cuboid(c,x,y,21,17,6,p.steel,p.shadow,'#364c50',1.2);rail(x,y-2,x,y-53,4,false);box(c,x-13,y-59,26,12,'#637a7b','#263c45',1.4,2);for(let j=0;j<3;j++)box(c,x-10+j*7.0,y-57,5,7,p.lit,'#8d9f90',.7,1);
   if(zone===2){const g=c.createRadialGradient(x,y-53,0,x,y-53,53);g.addColorStop(0,'#ffdea05e');g.addColorStop(1,'#ffdea000');box(c,x-53,y-106,106,106,g)}
 }
 return surface;
}
