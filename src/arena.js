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

// Commissioned circuits. The original salvage yard, glacial quarry and
// container quay retain their detailed terrain; these seven are authored
// independently around different ground construction AND peripheral machinery.
// All static scenery is baked once per zone, never per animation frame.
function contractArena(A,world,duel=false){
 const legacy={0:0,3:1,4:2};
 if(Object.hasOwn(legacy,world))return makeArena(A,legacy[world],duel);
 const {make,box,path,dot,line,cuboid,Y,star,text}=A,{cos,sin,PI}=Math,tau=PI*2;
 const layouts={
  1:['#b97d51','#e8bf84','#81543c','#edcd8a','#f7e7b6','#b06848','#594b48'],
  2:['#41545b','#738388','#293a46','#d78c59','#c1ccbb','#ad7754','#23313c'],
  5:['#928b75','#cfc4a2','#606554','#dfaa46','#eee1ad','#9f8561','#424d49'],
  6:['#64535c','#998278','#433c4b','#f4ac62','#ecc39a','#68505b','#322d3d'],
  7:['#39405d','#65748b','#282b48','#ed91be','#a4e5e6','#565579','#201f38'],
  8:['#737d68','#a4ab91','#4b5c53','#e7c889','#d4ddbf','#697568','#35463e'],
  9:['#535879','#8994b0','#3a3b5a','#8cf0dc','#d0d5ed','#727793','#292c49']
 };
 const [base,hi,lo,accent,metal,wall,back]=layouts[world]||layouts[2],R=SW.rng(world*287+116);
 const art=make(2032,1512),c=art.getContext('2d',{alpha:false}),X=duel?347:627,V=(duel?250:485)*Y;
 c.translate(art.width/2,art.height/2);c.lineJoin='round';c.lineCap='round';
 const poly=(x,y,n,rx,ry,fill,edge,l=1,phase=0)=>{let pts=[];for(let i=0;i<n;i++){let a=phase+i*tau/n;pts.push(x+cos(a)*rx,y+sin(a)*ry)}path(c,pts,fill,edge,l)};
 const arc=(x,y,rx,ry,a,b,col,l)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,a,b);c.strokeStyle=col;c.lineWidth=l;c.stroke()};
 const triple=(x,y,u,v,col,w=4)=>{line(c,x+2,y+2,u+2,v+2,lo,w+3);line(c,x,y,u,v,col,w);line(c,x,y-.8,u,v-.8,metal+'b0',Math.max(.7,w*.3))};
 const smear=(x,y,r,fill)=>{dot(c,x,y,r,fill,null,0,r*.47)};
 const plates=(x,y,w,h,top=wall,height=12)=>{cuboid(c,x,y,w,h,height,top,lo,back,1.9);line(c,x-w/2+3,y-h/2-height+3,x+w/2-3,y-h/2-height+3,metal+'8d',1.25)};
 function spot(x,y,r,col,light=.20){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+Math.round(255*light).toString(16).padStart(2,'0'));g.addColorStop(1,col+'00');box(c,x-r,y-r,r*2,r*2,g)}
 function stanchion(x,y){smear(x+3,y+1,19,lo+'70');plates(x,y,18,16,wall,5);triple(x,y-3,x,y-46,wall,5);box(c,x-11,y-56,22,10,lo,back,1.2,2);for(let n=0;n<3;n++)box(c,x-9+n*6.5,y-54,5,5,accent);if(world===7||world===9)spot(x,y-52,36,accent,.22)}
 function rock(x,y,s,lit){c.save();c.translate(x,y);c.scale(s,s);
  const pts=[-27,6,-29,-6,-16,-23,2,-29,21,-17,30,-1,22,12,-2,18,-16,13];path(c,pts,lo,back,1.7);
  path(c,[-29,-6,-16,-23,2,-29,21,-17,6,-11,-5,-3,-16,-3],lit||hi);
  path(c,[21,-17,30,-1,22,12,8,14,6,-11],wall);path(c,[-5,-3,6,-11,8,14,-2,18,-16,13],base);line(c,-15,-22,2,-28,metal+'88',1);c.restore()}
 function tower(x,y,s=1){// power gantry / crane compressed to miniature perspective
   c.save();c.translate(x,y);c.scale(s,s);smear(8,4,43,back+'80');plates(0,0,48,31,wall,7);
   for(const k of [-1,1]){triple(k*17,-8,k*6,-94,wall,6);triple(k*15,-22,-k*11,-42,wall,3);triple(k*10,-46,-k*8,-66,metal,2)}
   plates(0,-90,36,17,wall,5);triple(-38,-94,40,-94,accent,6);for(const q of [-36,0,36]){triple(q,-93,q,-109,wall,2);dot(c,q,-112,4,metal,lo,1,3)}c.restore()}
 function stack(x,y,s,heat=false){c.save();c.translate(x,y);c.scale(s,s);smear(8,3,44,back+'78');plates(0,0,48,40,lo,8);
  path(c,[-19,-10,-12,-81,12,-81,20,-10],wall,back,2);for(let j=0;j<5;j++){const h=-19-j*12;line(c,-17+j,h,17-j,h,lo,2);line(c,-16+j,h-.9,16-j,h-.9,metal+'85',1)}dot(c,0,-80,14,hi,back,2,7);dot(c,0,-81,10,heat?'#ffc271':lo,null,0,4);if(heat)spot(0,-81,28,'#ffb770',.25);c.restore()}
 function derrick(x,y,s){c.save();c.translate(x,y);c.scale(s,s);smear(0,3,46,back+'80');plates(0,0,63,36,wall,8);for(let k of [-1,1])triple(k*22,-8,k*7,-66,accent,5);triple(-42,-69,45,-89,wall,8);for(let k=0;k<4;k++)triple(-31+k*16,-74-k*4,-18+k*16,-79-k*4,metal,1.3);triple(43,-90,43,-46,lo,1.7);c.restore()}
 function billboard(x,y,s){c.save();c.translate(x,y);c.scale(s,s);for(let k of [-1,1])triple(k*24,0,k*24,-55,wall,5);plates(0,-47,75,27,lo,6);box(c,-34,-63,68,24,back,accent,1.7,3);for(let j=0;j<5;j++)path(c,[-27+j*12,-58,-19+j*12,-51,-27+j*12,-44,-21+j*12,-44,-13+j*12,-51,-21+j*12,-58],j%2?metal:accent);spot(0,-50,60,accent,.15);c.restore()}
 function dome(x,y,s){c.save();c.translate(x,y);c.scale(s,s);smear(4,4,37,back+'80');plates(0,0,44,33,wall,9);dot(c,0,-20,26,hi,back,1.8,20);for(let j=-1;j<=1;j++){arc(0,-20,8+Math.abs(j)*8,19,-PI,0,lo,1.1);line(c,-24,-17+j*6,24,-17+j*6,wall,1.1)}triple(0,-36,0,-59,wall,2);lamp(0,-60);c.restore()}
 function lamp(x,y){dot(c,x,y,4.0,lo,back,1,3);dot(c,x,y-1.6,2.4,accent)}
 function pylon(x,y,s){c.save();c.translate(x,y);c.scale(s,s);smear(8,0,37,back+'90');for(let j=0;j<4;j++){const v=-7-j*13;poly(0,v,6,27-j*3,14-j,wall,back,1.4);poly(0,v-6,6,27-j*3,14-j,hi,back,1.3);arc(0,v-5,20-j*2,9-j*.6,0,PI,accent,1.9)}poly(0,-65,4,11,21,accent,back,1.6,PI/2);spot(0,-62,36,accent,.27);c.restore()}
 // Every object placed here sits OUTSIDE the physical deck. Objectives and
 // destructible items are drawn by the game inside the boundary.
 box(c,-1020,-770,2040,1540,back);
 for(let i=0;i<190;i++){const x=(R()-.5)*2040,y=(R()-.5)*1540,r=12+R()*85;smear(x,y,r,R()<.5?lo+'ab':hi+'19')}
 for(let sid of [-1,1])for(let n=0;n<13;n++){
  const x=-X+18+n*X*2/12,y=sid*(V+72+(n%3)*20),sc=.83+(n%4)*.13;
  if(world===1){if(n%3===0)derrick(x,y,sc);else rock(x,y,sc*1.1)}
  if(world===2){if(n%3===0)stack(x,y,sc,true);else if(n%3===1)tower(x,y,sc);else {plates(x,y,57,38,lo,19);for(let m=0;m<3;m++)triple(x-20,y-29+m*9,x+19,y-29+m*9,metal,2)}}
  if(world===5){if(n%4===0)derrick(x,y,sc*1.15);else if(n%2===0){for(let j=0;j<3;j++)plates(x+j*5,y-j*4,61,13,wall,5)}else tower(x,y,sc*.68)}
  if(world===6){rock(x,y,sc*1.4,n%3===0?'#dca571':hi);if(n%2===0){const u=x+17,v=y+12;spot(u,v,33,'#f8a35d',.5);line(c,u-12,v+3,u+10,v-3,'#f6b77c',3)}}
  if(world===7){if(n%2===0)billboard(x,y,sc);else{plates(x,y,62,47,wall,21);for(let j=0;j<5;j++)box(c,x-22+j*11,y-12,5,10,j%2?metal:accent)}}
  if(world===8){if(n%3===0)dome(x,y,sc);else if(n%3===1)tower(x,y,sc);else plates(x,y,58,27,wall,16)}
  if(world===9){if(n%2)pylon(x,y,sc);else {plates(x,y,63,36,lo,12);for(let j=0;j<4;j++)triple(x-20+j*13,y-25,x-22+j*13,y-4,accent,2)}}
 }
 const gr=c.createLinearGradient(-X,-V,X,V);gr.addColorStop(0,hi);gr.addColorStop(.59,base);gr.addColorStop(1,lo);
 c.save();c.beginPath();c.rect(-X,-V,2*X,2*V);c.clip();box(c,-X,-V,2*X,2*V,gr);
 for(let n=0;n<1850;n++){const x=(R()-.5)*X*2,y=(R()-.5)*V*2,r=.55+R()**3*6;dot(c,x,y,r,n%3===0?metal+'2b':lo+'27',null,0,.4+r*.35)}
 if(world===1){ // Wind-carved ripples, older tire trail crossing the dune.
  for(let f=0;f<120;f++){const x=(R()-.5)*X*2,y=(R()-.5)*V*2,l=12+R()*78;arc(x,y,l,l*.22,-2.8,-1.15,lo+'5c',2.4);arc(x,y-1.6,l,l*.22,-2.8,-1.15,metal+'81',1.3)}
  for(let i=-1;i<=1;i++)arc(-130,79,300+i*21,205+i*16,-2.8,1.23,lo+'48',5);
 }else if(world===2){ // Cast steel press beds, recessed rollers and coal dust.
  for(let i=-5;i<=5;i++){const x=i*149;line(c,x,-V,x,V,lo+'99',2.1);for(let j=-3;j<=3;j++){line(c,x,j*130,x+149,j*130,lo+'8c',2);dot(c,x+6,j*130+5,2.7,metal+'70',lo,1)}}
  for(const s of [-1,1]){let y=s*V*.55;box(c,-X,y-13,X*2,26,lo+'70',lo+'a0',1.8);for(let i=-X;i<X;i+=29){box(c,i,y-10,15,20,hi+'70',lo+'90',1,2);line(c,i+4,y-8,i+4,y+8,metal+'73',1.2)}}
 }else if(world===5){ // Incomplete slab outline, survey dimensions, chalk hatches.
  for(let j=-4;j<=4;j++){let y=j*110;line(c,-X,y,X,y,lo+'78',2);for(let i=0;i<6;i++)line(c,-X+i*220+(j%2)*89,y,-X+i*220+(j%2)*89,y+110,lo+'76',2)}
  c.setLineDash([12,6]);for(let m=-2;m<=2;m++)box(c,m*163-115,-V*.65,78,V*1.3,null,'#fff0c480',1.7);c.setLineDash([]);
  for(let n=0;n<28;n++){let x=(R()-.5)*X*1.7,y=(R()-.5)*V*1.7;line(c,x-5,y,x+5,y,metal+'aa',1.8);line(c,x,y-5,x,y+5,metal+'aa',1.8)}
 }else if(world===6){ // Basalt flows: shattered tessellations, warm fissures.
  for(let y=-V-50,j=0;y<V+80;y+=78,j++)for(let x=-X-60;x<X+100;x+=104){const u=x+(j%2)*52;poly(u,y,6,59,46,null,lo+'8a',2,PI/6);if(R()<.12)line(c,u+47,y+24,u+3,y+45,'#e5a678a0',2.2)}
  for(let f=0;f<18;f++){let x=(R()-.5)*X*2,y=(R()-.5)*V*2;for(let z=0;z<4;z++){let u=x+14+R()*33,v=y+R()*16-8;line(c,x,y,u,v,lo+'b0',4);line(c,x,y-.5,u,v-.5,'#f1ae778f',1.6);x=u;y=v}}
 }else if(world===7){ // Crosswalk paint, lane arrows and manhole grooves.
  for(const s of [-1,1]){const x=s*X*.64;box(c,x-6,-V,12,V*2,lo+'50');for(let n=-V;n<V;n+=72)box(c,x-2,n,4,34,metal+'a0');const y=s*V*.53;for(let m=-3;m<=3;m++)box(c,m*29-10,y-22,17,44,metal+'78')}
  for(let k=0;k<21;k++){const x=(R()-.5)*X*1.85,y=(R()-.5)*V*1.85;dot(c,x,y,11,lo+'75',metal+'65',1,8);for(let r=-1;r<=1;r++)line(c,x-7,y+3*r,x+7,y+3*r,hi,1.2)}
 }else if(world===8){ // Field airstrip with runway numbers and compass headings.
  box(c,-128,-V,256,2*V,lo+'3b');for(let x of [-131,131])line(c,x,-V,x,V,metal+'ad',2.3);
  for(let i=-V;i<V;i+=76)box(c,-2.5,i,5,30,metal+'a0');for(let f of [-1,1]){for(let n=-3;n<=3;n++)box(c,n*23-5,f*V*.7,10,37,metal+'85');text(c,f>0?'18':'36',0,f*V*.53,36,metal+'92')}
 }else if(world===9){ // Ion tracks: offset hexagonal graphite inserts with busbars.
  for(let j=-5;j<=5;j++)for(let i=-6;i<=6;i++){let x=i*112+(j%2)*56,y=j*73;poly(x,y,6,62,49,null,lo+'88',2,PI/6);if((i+j)%3===0)line(c,x-34,y-39,x+31,y-39,accent+'89',1.5)}
  for(let s of [-1,1]){let y=s*V*.53;line(c,-X,y,X,y,lo+'99',7);line(c,-X,y,X,y,accent+'82',2);for(let q=-X;q<X;q+=59)box(c,q,y-4,7,8,metal+'b0',lo,1,1)}
 }
 // Each circuit gets its own flush manufacturer stamp, readable in grayscale.
 c.save();c.scale(1,Y);const r=duel?89:119,n={1:3,2:4,5:4,6:6,7:8,8:12,9:6}[world]||7;
 poly(0,0,n,r,r,lo+'25',metal+'8b',3,world%2?PI*.5:PI*.25);
 poly(0,0,n,r*.87,r*.87,null,lo+'86',1.6,world%2?PI*.5:PI*.25);
 let ink=metal+'85',edge=lo+'bb';
 if(world===1){for(let k=-1;k<=1;k++){let x=k*25;path(c,[x-21,23,x,-28,x+21,23,x,8],ink,edge,1.3)}}
 if(world===2){for(let s of [-1,1]){box(c,-36,s*22-5,72,10,ink);for(let j=0;j<5;j++)path(c,[-29+j*13,s*19,-24+j*13,s*8,-19+j*13,s*19],ink)}}
 if(world===5){for(let s of [-1,1]){line(c,-44,s*23,44,-s*23,ink,7);line(c,-44,s*29,44,-s*17,edge,1.2)}}
 if(world===6){path(c,[-45,28,-10,-28,6,-12,16,-24,42,28,21,18,5,22,-9,12],ink,edge,1.5)}
 if(world===7){for(let j=-1;j<=1;j++)path(c,[-29+j*17,-24,-8+j*17,-24,21+j*17,0,-8+j*17,24,-29+j*17,24,0+j*17,0],ink,edge,1.1)}
 if(world===8){star(c,0,0,48,4,ink,.23,PI/2,edge,1.3);dot(c,0,0,29,null,ink,2)}
 if(world===9){for(let j=0;j<3;j++){c.save();c.rotate(j*tau/3);arc(0,0,48,16,0,tau,ink,3);c.restore()}dot(c,0,0,9,ink,edge,1.2)}
 c.restore();
 c.restore();
 for(const sg of [-1,1]){
  const y=sg*(V+11);for(let x=-X+28,i=0;x<X+30;x+=59,i++){
   let col=i%4===0?accent:wall;plates(x,y,57,18,col,8);if(world===7||world===9)box(c,x-22,y-11,44,2.5,i%2?accent:metal);
   else for(let j=0;j<3;j++)line(c,x-19+j*12,y-11,x-13+j*12,y-4,lo+'a9',2.6)
  }
  for(let j=-V+24;j<V+21;j+=50){plates(sg*(X+12),j,20,49,wall,7);lamp(sg*(X+13),j-7)}
  for(let i of [-1,1])stanchion(sg*(X+42),i*(V+29));
 }
 return art
}
