/* SCRAPWHIP | Hand-authored contract catalogue and deterministic objective runtime. */
const Campaign=(()=>{
'use strict';
const worlds=[
 ['Salvage Yard','Vrakoviště','Spring bumpers','Pružné nárazníky','Clawfoot','Pařátník','#f4ac52'],
 ['Dune Circuit','Okruh v dunách','Crosswind fans','Boční vítr','Sand Skater','Písečný kluzák','#f2ca65'],
 ['Pressworks','Lisovna','Conveyor lanes','Dopravní pásy','Stamp King','Král lisů','#ef884e'],
 ['Glacier Quarry','Ledovcový lom','Polished ice','Ledové plotny','Blue Mammoth','Modrý mamut','#9fe8ff'],
 ['Container Bay','Kontejnerový přístav','Ferry lanes','Dráhy trajektů','Harbormaster','Přístavní mistr','#64d1c9'],
 ['Skyhook Site','Staveniště Skyhook','Swinging loads','Houpající se břemena','Counterweight','Protizávaží','#efc359'],
 ['Caldera Run','Kaldera','Warning vents','Varovné průduchy','Cinder Roller','Žhavý válec','#ff935e'],
 ['Neon Belt','Neonový okruh','Charge lanes','Nabíjecí dráhy','Afterimage','Přelud','#d2a7ff'],
 ['Signal Depot','Signální depo','Scanning beams','Skenovací paprsky','Watchtower','Strážní věž','#b9ce7a'],
 ['Ion Foundry','Iontová slévárna','Magnetic wells','Magnetické studny','Split Horizon','Dvojí obzor','#a5d6ff']
].map((w,id)=>({id,name:w.slice(0,2),mechanic:w.slice(2,4),boss:w.slice(4,6),color:w[6]}));
// A floor plan, not RNG. Each line is a unique design: name, ordered stages,
// hand-placed world features, mastery-time seconds. "+" allows either order.
// Pairs of letters define origin and destination for a tow or a moving rival.
const rows=[
`First dent|První promáčklina|sT|F|15
Curb school|Škola smyku|gB dI gF|C|22
Twin teeth|Dvojitý chrup|sH+sD eC|BE|24
Hook and haul|Zahákni a táhni|tGM gE|BH|28
Crusher alley|Ulička drtičů|nA bO gG|FQ|25
Side-door delivery|Boční vjezd|gU tFJ sB|DA|35
Loose caboose|Ztracený vagon|vHC gC vDF|AQ|35
Keep the lights on|Udrž světla v chodu|qH sA+sN tEI|CL|38
Breaker's choice|Volba vrakáře|bH+vDE dB eO|AJG|42
Clawfoot's toll|Pařátníkovo mýto|sR oC|FHA|48`,
`Read the ribbons|Čti praporky|gP nB eK|AT|24
Sandbag shuffle|Pytle v písku|tHJ uC gL|FI|31
Dust slalom|Prašný slalom|gS nP gB nD eW|AHF|31
Fuel kite|Palivový drak|vPJ dC sD|HT|36
Tailwind tow|Odvoz po větru|nH tOV eA|SG|29
Split dunes|Mezi dunami|sO+vWL gI bC|AUF|43
Radio caravan|Rádiová karavana|hGD sB|EF|37
Mirage crossing|Přejezd přes miráž|uJ gT uF tML|BCD|41
Blowback|Zpětný vítr|dG bN nS vAP eC|RFH|46
Sand Skater|Písečný kluzák|nB uJ oD|HCA|51`,
`Shift change|Střídání směn|gT sC gQ|IR|22
Hot billet|Žhavý ingot|tAP bB|TC|30
Clockwork keys|Klíče od stroje|uH uB sP|GTA|29
Crate escalator|Výtah beden|hFN nC|UIK|38
Four presses|Čtyři lisy|sH+sB bC sL|TAE|42
Reversing line|Obrácená linka|nC tKG nO eH|IRF|38
Stamp on green|Lisuj na zelenou|uP vJD uL|BCW|40
Switchboard|Rozvodna|bG dI aA|SHR|46
Last shift|Poslední směna|tBG aO hFM eW|NUA|52
Stamp King's die|Matrice krále lisů|bH sB oI|GRQ|54`,
`Black ice|Ledová plotna|gU dI eP|R|24
Blue needle|Modrá jehla|nA uP nB|HST|25
Lakeside rescue|Záchrana u jezera|hDN eH|RE|37
Fracture line|Linie zlomu|sG bH sP eJ|TAU|34
Frozen winch|Zamrzlý naviják|tLC dB tAQ|IRE|43
Skate chase|Stíhání na ledě|vGH+vCD gV|AIT|42
Clean sweep|Čistý průjezd|dH+sA dD eM|GCR|46
Cold storage|Chladírna|uO aG tNA|HUS|45
Thin ice relay|Štafeta na tenkém ledě|qE nT sJ hCP|WRI|48
Blue Mammoth|Modrý mamut|tBH uP oC|GDA|57`,
`Pier pilot|Přístavní pilot|gB uC gD eL|QT|28
Harbor freight|Přístavní náklad|tGJ tCK|ERI|36
Last ferry|Poslední trajekt|hHQ uC|AD|35
Spool yard|Dvůr navijáků|dI vCK bD|HRT|41
Cut the moorings|Uvolni lana|sN+sK tGL eE|AUI|43
Across the wakes|Přes vlny|uG nB uJ nD|TFE|39
Crate regatta|Regata beden|vAH vCD tFE|BGR|42
Harbor escort|Přístavní doprovod|sB hAK aC|ITU|47
Backwater exchange|Výměna v zátoce|gM tFW uC bJ hBG|DHR|50
Harbormaster|Přístavní mistr|vGD bC oB|QRH|55`,
`Hook clearance|Projeď pod hákem|uT gB sC|DQ|26
Swing bridge|Kyvadlový most|gH dA uB|ISF|29
Safety inspector|Bezpečnostní technik|qA hBP eJ|TRQ|40
Steel delivery|Dodávka oceli|tON nH tBC|EUA|39
Lift control|Ovládání výtahu|sG uH aP|UBT|41
Drop zone|Dopadová zóna|gE bR qD vKC|IFW|47
Beam me up|Zvedni nosník|dS hHV uP eJ|ATG|44
Hook race|Závod háků|vFJ+gH nA aC|RTD|50
Overhead shift|Práce nad hlavou|sU tGM dE hDC|KFA|52
Counterweight|Protizávaží|uH dA oD|RBT|58`,
`Ash runner|Běžec v popelu|uA nP sB|TS|27
Lava courier|Lávový kurýr|tGN uH eJ|BDF|33
Redline|Červená čára|bD nB bA eO|RGU|40
No idle zone|Nezastavuj|qH vOC nP|FSA|38
Fault lines|Zlomové linie|sF+aC uA eX|RBH|46
Ember convoy|Konvoj uhlíků|hME vDK|WFR|42
Pressure relief|Odpusť tlak|aN dH bP uJ|ASI|46
Hot handoff|Žhavá předávka|tFK hCD bL|UAE|49
Firebreak|Protipožární pás|nM bF+bB qI eJ|DHR|51
Cinder Roller|Žhavý válec|uG bA nJ oD|TBK|61`,
`Light the strip|Rozsviť dráhu|nT nC uK|IQ|27
Pulse delivery|Pulzní zásilka|tOJ dB uD|ART|39
Ghost lanes|Přízračné dráhy|vHB vCD nE|IRF|43
Light painter|Malíř světla|dH dD bC|RAU|40
After-hours tow|Noční odtah|uV tON nH eP|SGA|41
Signal split|Rozděl signál|uA+uE sB nK|UTQ|45
Neon parade|Neonový průvod|nH hOC qC|ATD|47
Power grid|Rozvodná síť|sJ bC aN nV|BRG|53
Loop current|Proud ve smyčce|dH tAM vFL qE|UIK|52
Afterimage|Přelud|vBE dH oC|TRQ|61`,
`Sweep timing|Načasuj průjezd|gH uA qB|TR|30
Silent courier|Tichý kurýr|tHN uO tVF|AGS|44
Beacon patrol|Hlídka majáků|vAC sJ qD|RTU|41
Switch the feed|Přepoj signál|uG sH uJ aC|ASQ|49
Mobile mast|Pohyblivý stožár|hEC dB sJ|RFD|46
Dead channel|Hluchý kanál|bN qH vBP eK|UIT|48
Sweep crossing|Křížení paprsků|nF uG nA uP eJ|HRS|46
Spare transmitter|Záložní vysílač|sB+sG tNA hPJ|TUI|55
Four antennas|Čtyři antény|dG bO uP aJ vCD|HRA|55
Watchtower|Strážní věž|qH nA aB oC|ITG|64`,
`Polar pull|Polární přitažlivost|dI sB uJ|RU|31
Ion courier|Iontový kurýr|tHV nO uH tBC|STA|48
Gate inversion|Obrácená brána|uA nB dD eW|IRT|43
Counter orbit|Protioběžná dráha|vJL+dH sA uP|TUR|50
Phase transfer|Fázový přenos|hGO uH bA nC|RFA|51
Glass circuit|Skleněný okruh|qB vDC tKG dN|TIU|54
Twin capacitors|Dvojité kondenzátory|aF+aB nP bJ|IRT|57
Outer rim|Vnější okraj|vND uL hCK sJ dP|SRA|58
Blackout run|Jízda ve tmě|bH tGO qA nJ aC eL|UIT|63
Split Horizon|Dvojí obzor|dH bA hBJ oI|TSR|70`
];
const P={A:[0,-166],B:[174,-134],C:[264,0],D:[158,145],E:[0,177],F:[-173,144],G:[-265,0],H:[-163,-131],I:[0,0],J:[348,-212],K:[396,112],L:[237,280],M:[-218,283],N:[-385,99],O:[-352,-193],P:[103,-280],Q:[306,-80],R:[78,75],S:[-70,-72],T:[80,-70],U:[-90,76],V:[-232,-267],W:[20,313],X:[4,-329]};
const labels={
 g:['Drive through the gate','Projeď branou','›'],s:['Swing the moving ball into the target','Rozjeď se a tref cíl koulí','✕'],
 v:['Catch and strike the moving cart','Dojeď vozík a tref ho koulí','»'],d:['Drive an arc around the pylon','Objeď obloukem sloup','↻'],
 b:['Hit the red detonator with the ball','Roztočenou koulí tref červenou rozbušku','!'],
 t:['Collect the trailer; tow it to the bay','Připoj přívěs a odvez ho na značku','+'],
 h:['Meet the service rig and escort it','Přijeď k tahači a doprovoď ho','◆'],
 q:['Keep moving inside the marked ring','Pokračuj v jízdě uvnitř kruhu','◎'],
 n:['Cross the speed trap at pace','Projeď rychle měřicí branou','»'],
 a:['Land two hard hits on the armor','Dvakrát silně udeř do pancíře','Ⅱ'],
 u:['Cross when the barrier opens','Projeď, až se otevře závora','≡'],e:['Escape through the exit','Ujeď označeným výjezdem','›'],o:['Beat the district champion','Poraz šampiona čtvrti','★']
};
const levels=[];
for(let w=0;w<rows.length;w++)for(const [i,row] of rows[w].split('\n').entries()){
 const [en,cs,plan,features,par]=row.split('|'),id='W'+String(w+1).padStart(2,'0')+'-'+String(i+1).padStart(2,'0');
 levels.push({id,index:levels.length,world:w,local:i,title:[en,cs],plan,features,par:+par,clean:w<2?1:0});
}
const train={id:'TRAIN',index:-1,world:0,local:-1,title:['Chain school','Škola řetězu'],plan:'gT dI sB nD',features:'',par:34,clean:0};
// Hand-set mastery times after the first real route pass. Novice headroom
// remains ~2-5 times the reference drive. Failing par does not fail a job.
const mastery=[
 [15,18,21,21,24,32,22,32,29,34],[18,23,22,29,20,34,29,27,26,34],
 [19,20,18,25,27,26,24,27,32,34],[18,17,28,25,26,32,30,31,32,38],
 [19,26,26,24,37,26,28,31,35,35],[20,19,25,28,27,30,26,31,29,31],
 [20,25,29,26,30,26,34,26,32,39],[17,28,28,25,26,25,32,33,36,38],
 [24,26,31,37,28,31,25,33,34,39],[20,24,23,31,27,33,38,37,41,43]
];for(const l of levels){l.deadline=Math.max(65,l.par*2.7);l.par=mastery[l.world][l.local]}
const commands=new Map([...levels,train].map(l=>[l.id,l]));
const mag=Math.hypot,sin=Math.sin,cos=Math.cos,PI=Math.PI,dist=(a,b)=>mag(a.x-b.x,a.y-b.y),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
// Rows of scavengable stock guide curved approaches without walling off objectives.
// Authored district footprints: comb / leeward V / press bays / scree islands /
// container rows / beam trestles / vent crescents / pit chicanes / antenna pads / coils.
const salvage=[
 [[-145,-92,33,-4,3],[101,137,32,8,2],[-173,92,-7,34,2],[-342,218,35,-2,4],[214,-244,0,35,3],[402,180,-36,0,3]],
 [[-133,57,-29,-15,3],[118,83,27,-25,3],[-259,-175,-28,20,3],[302,-227,31,20,2],[-196,260,32,13,3],[299,246,-26,-22,3]],
 [[-144,-99,32,0,3],[120,81,0,36,3],[201,-219,35,0,4],[-368,122,0,35,4],[-250,238,32,0,3],[372,-70,0,35,3]],
 [[-126,-63,-28,-14,2],[70,128,26,18,3],[-97,168,-29,14,2],[178,-262,27,19,3],[294,215,-33,2,3],[-386,-140,23,-25,4]],
 [[-141,68,0,35,3],[123,-92,37,0,3],[157,108,0,36,2],[-356,-245,38,0,5],[198,230,38,0,5],[-386,121,0,35,3]],
 [[-146,-84,30,17,3],[105,120,31,-16,3],[-221,185,29,17,4],[270,-202,-28,-20,4],[306,172,-30,18,3],[-395,-173,29,-17,3]],
 [[-123,76,-16,-30,3],[122,69,20,-28,3],[-150,-130,-31,5,3],[215,245,32,-14,4],[354,-144,-19,-25,4],[-388,140,21,24,3]],
 [[-128,-95,30,15,3],[96,116,31,-17,3],[-243,152,-34,-10,5],[213,-213,32,12,4],[330,225,-27,-20,3],[-351,-216,29,-15,3]],
 [[-112,96,-33,0,3],[118,-108,0,35,3],[-162,-147,34,0,3],[251,202,0,36,3],[-341,172,34,0,4],[304,-241,-33,0,4]],
 [[-132,-64,-13,-33,3],[79,125,32,-9,3],[149,-86,16,30,3],[-245,216,-32,-11,3],[266,210,25,-25,4],[-301,-221,27,20,4]]
];
function scenery(g,c){
 const placed=[],ns=c.stages.flat(),world=c.level.world;
 for(const [j,row] of salvage[world].entries()){
  const [x,y,dx,dy,num]=row;
  for(let i=0;i<num;i++){const o={x:x+i*dx,y:y+i*dy,type:i===num-1&&j>=3&&j%2?'barrel':'box',r:19};
   if(mag(o.x,o.y)<72||ns.some(n=>dist(n,o)<n.r+24||((n.kind==='t'||n.kind==='h')&&mag(n.ex-o.x,n.ey-o.y)<38)))continue;
   if(placed.some(q=>dist(q,o)<31))continue;
   placed.push(o);
  }
 }
 g.stuff=placed;
}
function setFuses(g,n){
 if(n.fuses)return;
 // Three actual arena barrel objects. The engine's explosion radius propagates
 // between them. Either an energized ball or a nitro ram can light the fuse train.
 const a=Math.atan2(-n.oy,-n.ox)+.63;
 n.fuses=[0,1,2].map((j)=>({x:n.ox+j*56*cos(a),y:n.oy+j*56*sin(a),type:'barrel',r:16,missionFuse:n.key}));
 g.stuff.push(...n.fuses);
}
function collectScrap(g,dt){
 const p=g.cars[0];for(const d of g.drops){d.t+=dt;
  const dx=p.x-d.x,dy=p.y-d.y,dis=mag(dx,dy),magnetic=p.ballType==='magnet';
  if(dis<32){d.dead=true;if(d.type==='repair'&&p.hp<p.max){p.hp=Math.min(p.max,p.hp+1);g.emit('repair',d)}else if(d.type==='charge')p.charge=1;else if(d.type==='shield')p.immune=Math.max(2,p.immune);else{g.score+=10;g.loot+=d.v||1;g.emit('nut',d)}}
  else if(dis<(magnetic?230:95)){const k=Math.min(1,dt*(magnetic?470:325)/dis);d.x+=dx*k;d.y+=dy*k}
 }
 g.drops=g.drops.filter(d=>!d.dead&&d.t<15);
}
function node(tok,uid){
 const [kind,p1,p2]=tok.split(''),[x,y]=P[p1],[ex,ey]=P[p2]||P[p1];
 const hp=kind==='a'?4:kind==='o'?8:1;
 return {key:uid,kind,x,y,px:x,py:y,ox:x,oy:y,ex,ey,r:kind==='o'?37:kind==='q'||kind==='d'?75:kind==='e'?44:kind==='v'?24:kind==='a'?30:kind==='h'?27:27,symbol:labels[kind][2],done:false,used:0,hp,max:hp,hit:0,travel:0,phase:0,angle:0};
}
function start(g,id,opts={}){
 const l=typeof id==='string'?commands.get(id):id;if(!l)throw Error('Unknown contract '+id);
 let stages=l.plan.split(' ').map((s,si)=>s.split('+').map((token,j)=>node(token,l.id+':'+si+':'+j)));
 const bossRush=!!opts.bossRush&&l.local===9;
 if(bossRush)stages=[[stages.flat().find(n=>n.kind==='o')]];
 for(const n of stages.flat())if(n.kind==='o'){n.hp=n.max=7+Math.floor(l.world*.55)}
 g.foes=[];g.stuff=[];g.mines=[];g.shots=[];g.drops=[];g.boss=false;g.wait=0;g.age=0;g.clock=0;g.score=0;g.loot=0;g.hits=0;g.kills=0;g.wave=1;g.quiet=0;g.state='run';
 g.total=stages.flat().length;g.limitX=615;g.limitY=462;
 const p=g.cars[0],w=l.world;
 g.map=[0,0,2,1,2,0,0,2,1,2][w]; // base palette in v2 renderers
 const hazards=l.features.split('').map((a,i)=>({x:P[a][0],y:P[a][1],r:44,off:(i*1.7+.61*l.local)%5,idx:i}));
 g.contract={id:l.id,level:l,stages,stage:0,done:0,total:g.total,hazards,damage:0,warnings:[],clock:0,result:null,limit:l.deadline||110,bonus:0,bossRush,training:l.id==='TRAIN',particles:[],pulse:0,pulseAt:0,section:0};
 // Each district has a patrol with a different driving pattern, silhouette and signal.
 const j=[-400,365,-375,392,344,-354,373,-364,330,-368][w];
 if(l.local>=2&&l.local!==9){g.contract.patrol={x:j,y:w%2?184:-208,px:j,py:w%2?184:-208,ox:j,oy:w%2?184:-208,r:19,hp:1,wake:0,phase:.77*w,a:0}}
 scenery(g,g.contract);for(const n of stages[0])if(n.kind==='b')setFuses(g,n);
 p.immune=Math.max(1,p.immune||0);
 return g.contract;
}
function targets(g){
 const c=g.contract;if(!c||c.result)return [];
 return(c.stages[c.stage]||[]).filter(n=>!n.done).map(n=>(n.kind==='t'&&n.phase===1)?{...n,x:n.ex,y:n.ey,symbol:'↓'}:n);
}
function hud(g,cs=false){
 const c=g.contract,i=cs?1:0;
 if(!c)return {title:'',objective:'',progress:'',bonus:'',remaining:0};
 const ns=targets(g),n=ns[0],l=c.level;
 let objective=n?(n.kind==='t'&&n.phase?(cs?'Dovez přívěs na vykládku':'Deliver the trailer to the bay'):n.kind==='h'&&n.phase?(cs?'Zůstaň poblíž tahače':'Stay close to the service rig'):labels[n.kind][i]):(cs?'Hotovo':'Complete');
 if(ns.length>1)objective+=(cs?' • libovolné pořadí':' • any order');
 if(n?.kind==='o')objective=worlds[l.world].boss[i]+' · '+n.hp+'/'+n.max;
 if(n?.kind==='h'&&n.phase)objective+=' · '+Math.round(n.integrity??100)+'%';
 if(n?.kind==='q'||n?.kind==='d')objective+=' '+Math.min(100,Math.floor(100*n.used/(n.kind==='q'?2.25:2.9)))+'%';
 return {title:(c.bossRush?worlds[l.world].boss:l.title)[i],objective,progress:c.done+'/'+c.total,bonus:cs?'Hvězdy: do '+l.par+' s • škody ≤ '+l.clean:'Stars: '+l.par+'s par • damage ≤ '+l.clean,remaining:Math.max(0,Math.ceil(c.limit-c.clock))};
}
function hit(g,x,y){
 const c=g.contract,p=g.cars[0];if(p.immune>0||p.hp<1||c.training)return;
 c.damage++;p.hp--;p.immune=1.65;g.flash=.23;g.shake=5;g.emit('hurt',p);
}
function finish(g,won,reason){
 const c=g.contract;if(c.result)return;
 c.result={won,stars:won?1+Number(c.clock<=c.level.par)+Number(c.damage<=c.level.clean):0,seconds:Math.round(c.clock*100)/100,score:won?g.score+Math.round(Math.max(0,c.level.par*1.5-c.clock)*12)+Math.max(0,2-c.damage)*90:g.score,reason};
 g.score=c.result.score;g.state='end';g.emit('finish',g);
}
function pickup(g,n){
 n.done=true;const c=g.contract;c.done++;g.kills=c.done;g.score+=150+(n.kind==='o'?1100:n.kind==='t'||n.kind==='h'?160:0);c.pulse=.55;c.pulseAt=c.clock;
 g.emit('charge',n);
}
function direction(p,x,y,f,dt){const d=mag(p.x-x,p.y-y)||1;p.x+=(p.x-x)/d*f*dt;p.y+=(p.y-y)/d*f*dt}
function zonePos(z,t,w){
 return w===4?{x:z.x+82*sin(t*.71+z.off),y:z.y}:w===5?{x:z.x+52*cos(t*1.18+z.off),y:z.y+48*sin(t*1.18+z.off)}:z;
}
function hazards(g,dt){
 const c=g.contract,p=g.cars[0],w=c.level.world,t=c.clock;
 for(const z of c.hazards){
  const q=zonePos(z,t,w),d=dist(q,p),phase=(t+z.off)%4;
  switch(w){
   case 0: if(d<48&&d>0){direction(p,q.x,q.y,(48-d)*8,dt)}break;
   case 1: if(Math.abs(p.x-q.x)<85&&Math.abs(p.y-q.y)<44){p.y+=dt*(z.idx%2?-1:1)*56}break;
   case 2: if(Math.abs(p.x-q.x)<96&&Math.abs(p.y-q.y)<42){p.x+=dt*(z.idx%2?-1:1)*82}break;
   case 3: if(d<77){p.x+=p.vx*dt*.16;p.y+=p.vy*dt*.22}break;
   case 4: if(d<48){direction(p,q.x,q.y,95,dt);if(d<25)hit(g,q.x,q.y)}break;
   case 5: if(d<46){direction(p,q.x,q.y,94,dt);if(d<28)hit(g,q.x,q.y)}break;
   case 6: if(phase>2.9&&d<48)hit(g,q.x,q.y);break;
   case 7: if(d<65&&mag(p.vx,p.vy)>105)p.charge=Math.min(1,p.charge+dt*.44);break;
   case 8:{const a=t*.65+z.off,dx=p.x-z.x,dy=p.y-z.y;if(d<125&&dx*cos(a)+dy*sin(a)>0&&Math.abs(dx*sin(a)-dy*cos(a))<9&&phase>1.3)hit(g,q.x,q.y);break}
   case 9:if(d<130&&d>18){direction(p,q.x,q.y,-(130-d)*.61,dt)}break;
  }
 }
 p.x=clamp(p.x,-g.limitX+p.r,g.limitX-p.r);p.y=clamp(p.y,-g.limitY+p.r,g.limitY-p.r);
}
function patrol(g,dt){
 const c=g.contract,p=g.cars[0],f=c.patrol,w=c.level.world;if(!f)return;
 if(f.wake>0){f.wake-=dt;return}
 f.px=f.x;f.py=f.y;let a=angle(f,p),t=c.clock+f.phase,d=dist(f,p),s=60+w*3;
 switch(w){
  case 0:a+=.42*sin(t*1.8);break;
  case 1:a+=.93*sin(t*.8);s*=1.24;break;
  case 2:a=Math.abs(p.x-f.x)>65?Math.sign(p.x-f.x)>0?0:PI:Math.sign(p.y-f.y)*PI/2;break;
  case 3:a=Math.atan2(p.y+p.vy*.5-f.y,p.x+p.vx*.5-f.x);s*=1.12;break;
  case 4:a+=d<160?1.12:0;break;
  case 5:s*=t%4<1.6?.18:1.55;break;
  case 6:s*=d<130?1.75:.84;break;
  case 7:a+=.71*Math.sign(sin(t*1.45));break;
  case 8:a=Math.atan2(p.y+90*sin(t*.9)-f.y,p.x+90*cos(t*.9)-f.x);break;
  case 9:s*=.75+.54*(1+sin(t*1.8));a+=.38*sin(t*2.9);break;
 }
 f.a=a;f.x+=s*cos(a)*dt;f.y+=s*sin(a)*dt;
 if(SW.contact(p,f,'patrol:'+c.id)){g.score+=75;g.emit('box',f);f.x=f.ox;f.y=f.oy;f.wake=10;return}
 if(dist(f,p)<p.r+f.r-4){hit(g,f.x,f.y);direction(f,p.x,p.y,240,dt)}
}
function bossStep(g,n,dt){
 const c=g.contract,p=g.cars[0],w=c.level.world,t=c.clock,u=t*(.39+w*.018),phase=n.hp<=n.max/2?1:0,s=1+.22*phase;
 const route=[
  [42*sin(u),26*sin(2*u)],[88*sin(1.6*u),20*cos(u)],[64*Math.sin(u)**3,30*cos(2*u)],
  [84*cos(u),48*sin(u)],[70*sin(u),52*Math.sin(2*u)],[38*cos(1.8*u),73*sin(u)],
  [49*sin(u)+20*sin(3*u),39*cos(u)],[86*Math.tanh(2*sin(u)),30*cos(u)],
  [29*cos(u),29*sin(u)],[69*sin(u),56*sin(2*u+.6)]
 ][w];
 n.x=n.ox+route[0];n.y=n.oy+route[1];n.a=angle(n,p);n.beat=(n.beat??2)-dt;
 if(n.beat<=0){
  n.beat=(4.5-w*.065)/s;const a=angle(n,p),cx=p.x+.20*p.vx,cy=p.y+.20*p.vy;
  const warn=(x,y,r,delay)=>c.warnings.push({x,y,r,t:delay,max:delay});
  switch(w){
   case 0:warn(n.x,n.y,99,1.3);break;
   case 1:for(const d of [64,148])warn(n.x+cos(a)*d,n.y+sin(a)*d,48,1+d*.003);break;
   case 2:for(const v of [-1,0,1])warn(cx+92*v,cy,45,1.2+Math.abs(v)*.25);break;
   case 3:warn(cx,cy,61,1.55);warn(cx+p.vx*.48,cy+p.vy*.48,45,1.93);break;
   case 4:for(const v of [-1,1])warn(n.x+v*88*sin(a),n.y-v*88*cos(a),73,1.35);break;
   case 5:for(const v of [-1,1])warn(cx+v*52*cos(u),cy+v*52*sin(u),46,1.1);break;
   case 6:for(const v of [0,1,2])warn(n.x+98*cos(u+v*2.094),n.y+98*sin(u+v*2.094),52,1.25+v*.1);break;
   case 7:warn(n.x,n.y,75,1.05);warn(n.ox-route[0],n.oy-route[1],64,1.55);break;
   case 8:for(const v of [0,1,2])warn(n.x+148*cos(a-.45+v*.45),n.y+148*sin(a-.45+v*.45),44,1.1+v*.18);break;
   case 9:warn(cx,cy,55,1.25);for(const d of [-110,110])warn(n.x+d*cos(u),n.y+d*sin(u),59,1.62);break;
  }
 }
}
function step(g,dt){
 const c=g.contract;if(!c||c.result)return;
 c.clock+=dt;c.pulse=Math.max(0,c.pulse-dt);const p=g.cars[0];
 if(c.clock>=c.limit){finish(g,false,'time');return}
 hazards(g,dt);patrol(g,dt);collectScrap(g,dt);
 for(const w of c.warnings){w.t-=dt;if(w.t<=0){if(dist(w,p)<w.r+p.r*.25)hit(g,w.x,w.y);g.emit('blast',w)}}
 if(c.warnings.some(w=>w.t<=0))c.warnings=c.warnings.filter(w=>w.t>0);
 const speed=mag(p.vx,p.vy),ns=c.stages[c.stage]||[];
 for(const n of ns){if(n.done)continue;n.px=n.x;n.py=n.y;n.hit=Math.max(0,n.hit-dt);n.age=(n.age||0)+dt;
  if(n.kind==='o')bossStep(g,n,dt);
  if(n.kind==='v'){const k=.5-.5*cos(n.age*.80);n.x=n.ox+(n.ex-n.ox)*k;n.y=n.oy+(n.ey-n.oy)*k;n.a=Math.atan2(n.y-n.py,n.x-n.px)}
  n.vx=(n.x-n.px)/dt;n.vy=(n.y-n.py)/dt;
  const d=dist(n,p);
  if(n.kind==='b'){
   setFuses(g,n);
   if(!n.fuses[0].dead&&SW.contact(p,n,n.key)>0)SW.smash(g,n.fuses[0]);
   if(n.fuses.every(o=>o.dead)){
    const m=c.patrol;if(m&&n.fuses.some(o=>dist(m,o)<160)){g.score+=75;m.x=m.ox;m.y=m.oy;m.wake=10}
    for(const o of ns){if(o===n||o.done||!['s','a','v'].includes(o.kind))continue;if(n.fuses.some(f=>dist(o,f)<120)){o.hp=Math.max(0,o.hp-2);if(o.hp===0){g.hits++;g.emit('box',o);pickup(g,o)}}}
    c.chainReactions=(c.chainReactions||0)+1;g.hits++;pickup(g,n);
   }
   continue;
  }
  if(['s','a','o','v'].includes(n.kind)){
   const force=SW.contact(p,n,n.key);
   if(force>0&&n.hit<=0){n.hp=Math.max(0,n.hp-Math.min(force,n.kind==='a'?2:3));n.hit=.44;g.emit('hit',n);
    if(n.hp<=0){g.hits++;g.emit('box',n);pickup(g,n)}
   }else if(n.kind==='o'&&d<p.r+n.r-9)hit(g,n.x,n.y);
  }else if(n.kind==='g'||n.kind==='e'){
   if(n.kind==='e'){n.ring=clamp(670-n.age*35,78,670);if(d>n.ring+5)hit(g,n.x,n.y)}
   if(d<n.r+p.r*.65)pickup(g,n)
  }
  else if(n.kind==='n'){if(d<56&&speed>=178)pickup(g,n)}
  else if(n.kind==='u'){n.open=((c.clock+.27*c.level.world)%3.25)<1.95;if(d<47&&n.open)pickup(g,n)}
  else if(n.kind==='q'){
   if(d<97&&speed>65)n.used+=dt;else if(d>132)n.used=Math.max(0,n.used-dt*.24);
   if(n.used>=2.25)pickup(g,n);
  }else if(n.kind==='d'){
   const a=angle(n,p);
   if(d<133&&d>36&&speed>65&&n.hasAngle){const delta=Math.atan2(sin(a-n.angle),cos(a-n.angle));n.arc=(n.arc||0)+clamp(delta,-.14,.14);n.used=Math.abs(n.arc)}
   n.hasAngle=d<133&&d>36;n.angle=a;if(n.used>=2.9)pickup(g,n);
  }else if(n.kind==='t'){
   if(!n.phase&&d<55){n.phase=1;g.emit('charge',n)}
   if(n.phase){const x=p.x-35*cos(p.a),y=p.y-35*sin(p.a);n.x+=(x-n.x)*Math.min(1,dt*9);n.y+=(y-n.y)*Math.min(1,dt*9);
    n.a=p.a;if(mag(n.x-n.ex,n.y-n.ey)<64)pickup(g,n)}
  }else if(n.kind==='h'){
   if(!n.phase&&d<74){n.phase=1;n.integrity=100;g.emit('charge',n)}
   if(n.phase){
    n.integrity=clamp(n.integrity+dt*(d<135?7:-13),0,100);
    if(n.integrity<=0){finish(g,false,'escort');return}
    const dx=n.ex-n.x,dy=n.ey-n.y,rem=mag(dx,dy);
    if(rem<7){if(d<135)pickup(g,n)}else{n.x+=dx/rem*dt*105;n.y+=dy/rem*dt*105;n.a=Math.atan2(dy,dx)}
   }
  }
 }
 if(!p.hp){finish(g,false,'wreck');return}
 if(ns.every(n=>n.done)){c.stage++;if(c.stage>=c.stages.length)finish(g,true,'clear');else for(const next of c.stages[c.stage])if(next.kind==='b')setFuses(g,next)}
}
function draw(c,g,Y,cs,z,A){
 const k=g.contract;if(!k||!A)return;const w=k.level.world,t=k.clock,col=worlds[w].color,ink='#23303a';
 const ell=(x,y,rx,ry,fill,stroke,lw=2)=>{c.beginPath();c.ellipse(x,y,Math.max(1,rx),Math.max(1,ry),0,0,PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}};
 const line=(x,y,u,v,col,lw)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=lw;c.stroke()};
 const txt=(s,x,y,size,color,stroke=ink)=>{c.font='italic 700 '+size+'px Racing, sans-serif';c.textAlign='center';c.textBaseline='middle';if(stroke){c.lineWidth=3.5;c.strokeStyle=stroke;c.strokeText(s,x,y)}c.fillStyle=color;c.fillText(s,x,y)};
 const box=(x,y,a,b,fill,stroke=ink)=>{c.fillStyle=fill;c.fillRect(x,y,a,b);if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.strokeRect(x,y,a,b)}};
 c.save();c.lineJoin='round';c.lineCap='round';
 for(const h of k.hazards){
  const q=zonePos(h,t,w),x=q.x,y=q.y*Y,phase=(t+h.off)%4;
  if(w===0){ell(x,y,37,29,'#84472e',ink,3);ell(x,y-5,33,23,'#d58f42',ink);for(let n=0;n<6;n++){const a=n*PI/3;line(x+19*cos(a),y-6+14*sin(a),x+29*cos(a),y-6+20*sin(a),'#403c3d',5)}}
  if(w===1||w===2||w===7){box(x-79,y-23,158,43,w===2?'#4b5962':w===7?'#453263':'#af8e54');for(let n=0;n<5;n++){const s=x-64+(n*31+t*(w===2?26:41))%149;line(s-7,y-9,s+2,y,w===7?'#f4a8f4':'#e5c972',3);line(s+2,y,s-7,y+9,w===7?'#a7f9fa':'#f0d783',3)}}
  if(w===3){ell(x,y,73,53,'#aae8ff6d','#eefbffbb');line(x-48,y-9,x-26,y-3,'#f1ffff',2);line(x-26,y-3,x-5,y-13,'#f1ffff',2);line(x+15,y+3,x+43,y+9,'#f1ffff',2)}
  if(w===4||w===5){if(w===5){line(h.x,h.y*Y-48,x,y-10,'#555863',3);ell(h.x,h.y*Y-48,8,7,'#ffc85e',ink)}box(x-37,y-17,74,32,w===4?'#b55d43':'#e8ae43');for(let n=-24;n<=27;n+=13)line(x+n,y-12,x+n,y+10,'#564739',2);box(x-37,y+12,74,5,'#433c39')}
  if(w===6){ell(x,y,48,37,phase>2?'#fa6c3e6e':'#63463a',phase>2?'#ffe9a7':'#9e7464',3);for(let j=-1;j<2;j++)line(x-24,y+j*8,x+24,y+j*8,phase>2?'#ffe38b':'#443e45',3)}
  if(w===8||w===9){ell(x,y,30,22,w===8?'#657459':'#57476a',ink);const a=t*(w===8?.65:1.6)+h.off;ell(x,y-8,20,16,col,ink);if(w===8){line(x,y-8,x+121*cos(a),y+121*Y*sin(a),phase>1.3?'#ed6f5dc9':'#efc98069',4)}else{for(let v=0;v<3;v++)ell(x,y,42+22*v,30+16*v,null,'#b7b0ef88',1.5)}}
 }
 for(const h of k.warnings){ell(h.x,h.y*Y,h.r,h.r*Y,'#f3574534','#ff9e74',2);ell(h.x,h.y*Y,h.r*(1-h.t/h.max),h.r*Y*(1-h.t/h.max),null,'#fdd198',3);txt('!',h.x,h.y*Y,20,'#fff2bb')}
 const pt=k.patrol;if(pt&&pt.wake<=0){
  A.car(c,8+w%3,pt.x,pt.y*Y,pt.a,.64);ell(pt.x,pt.y*Y-26,3.8,3.8,'#ff7461',ink,1)
 }
 const ns=k.stages[k.stage]||[];
 for(const n of ns){if(n.done)continue;const x=n.x,y=n.y*Y,base=n.hit>0?'#fffbd7':col;
  if(n.kind==='v'||n.kind==='h'||n.kind==='t'){
   if(n.kind==='t'&&n.phase){const p=g.cars[0];line(p.x,p.y*Y,n.x,n.y*Y,'#363742',4)}
   if(n.kind==='h'||n.kind==='t'&&n.phase){ell(n.ex,n.ey*Y,44,32,'#7cdeb72e','#8df4bb',3);txt('↓',n.ex,n.ey*Y-1,31,'#def7d4')}
   c.save();c.translate(x,y);c.rotate((n.a||0)*.95);for(const i of [-1,1]){box(-20,i*12-3,13,7,'#25323a');box(8,i*12-3,12,7,'#25323a')}box(-23,-11,47,22,n.kind==='v'?'#d9754d':'#3eacaa');box(-17,-8,24,16,base);box(10,-6,9,12,'#8bd3d9');c.restore();txt(n.kind==='h'?'◆':n.kind==='t'?'+':'»',x,y-29,20,'#fff4c4');
  }else if(n.kind==='o'){
   A.car(c,100+w,x,y,n.a||0,1.40);box(x-33,y-46,66,8,'#452e38');box(x-31,y-44,62*n.hp/n.max,4,'#ffd56d',null);txt('★',x,y-58,18,'#ffdf78')
  }else if(['s','a','b'].includes(n.kind)){
   if(n.kind==='b'&&n.fuses){for(const [i,f] of n.fuses.entries()){if(i){const prev=n.fuses[i-1];line(prev.x,prev.y*Y,f.x,f.y*Y,'#f2cd7a',3)}}ell(x,y,36,26,null,'#ffb56a',3);if(A.contractObject)A.contractObject(c,x-21,y-8,'b',w,n.hp,n.max,n.hit);else txt('!',x,y-38,25,'#ffe178');continue}
   if(A.contractObject){A.contractObject(c,x,y,n.kind,w,n.hp,n.max,n.hit);continue}
   ell(x,y+5,29,17,'#24323c45');box(x-20,y-25,40,31,n.kind==='b'?'#bd5941':n.kind==='a'?'#465a75':'#927147');box(x-23,y-31,46,9,base);
   for(const v of [-1,1]){box(x+v*16-1,y-19,3,20,ink,null);ell(x+v*15,y-27,2,2,'#fff1c6',null)}txt(n.kind==='b'?'!':n.kind==='a'?String(n.hp):'×',x,y-8,20,'#fff1c6');
  }else{
   const r=n.kind==='d'||n.kind==='q'?n.r:n.r+9;
   if(n.kind==='e'&&n.ring){c.setLineDash([12,12]);ell(x,y,n.ring,n.ring*Y,null,'#eb976995',3);c.setLineDash([])}
   ell(x,y,r,r*Y,n.kind==='u'&&!n.open?'#e77d612a':'#5bd5b02a',n.kind==='u'&&!n.open?'#e99172':'#a2efbd',3);
   if(n.kind==='q'||n.kind==='d'){ell(x,y,10,7,base,ink);c.beginPath();c.ellipse(x,y,r,r*Y,0,-PI/2,-PI/2+PI*2*clamp(n.used/(n.kind==='q'?2.25:2.9),0,1));c.lineWidth=5;c.strokeStyle=col;c.stroke()}
   if(n.kind==='u'&&!n.open)line(x-29,y,x+29,y,'#e9876a',6);
   txt(n.symbol,x,y-4,24,'#fff5c3')
  }
 }
 c.restore();
}
return {worlds,levels,train,labels,start,hud,targets,step,draw};
})();
