/* Original cut-metal logotype and splash layout. */
function Title(A){
 const {path,box,line,ramp,star,dot,INK,ICE,gold}=A;
 const letters={
 S:[[11,0,58,0,58,17,19,17,19,27,48,27,58,37,58,65,47,76,0,76,0,59,39,59,39,48,11,48,0,38,0,11]],
 C:[[10,0,60,0,60,24,41,24,41,18,20,18,20,58,41,58,41,51,60,51,60,76,11,76,0,65,0,11]],
 R:[[0,0,49,0,60,11,60,37,49,47,62,76,40,76,29,50,20,50,20,76,0,76],[20,17,20,34,40,34,40,17]],
 A:[[0,76,15,0,51,0,65,76,45,76,43,60,23,60,20,76],[26,44,40,44,34,15,31,15]],
 P:[[0,0,50,0,60,10,60,45,49,55,20,55,20,76,0,76],[20,17,20,38,40,38,40,17]],
 W:[[0,0,21,0,26,48,35,0,54,0,62,48,68,0,89,0,75,76,53,76,44,39,36,76,13,76]],
 H:[[0,0,21,0,21,28,40,28,40,0,61,0,61,76,40,76,40,47,21,47,21,76,0,76]],
 I:[[0,0,21,0,21,76,0,76]]
 };
 function logo(c,x,y,width){
  c.save();c.translate(x,y);let s=width/386;c.scale(s,s);c.rotate(-.07);c.transform(1,0,-.17,1,0,0);c.lineJoin='round';
  function word(chars,sz,l,h,low){
   c.save();c.translate(l,h);c.scale(sz,1);
   c.beginPath();let x=0;
   for(const letter of chars){
    for(const contour of letters[letter]){
     const a=contour;
     c.moveTo(a[0]+x,a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i]+x,a[i+1]);c.closePath()
    }
    x+=Math.max(...letters[letter][0].filter((_,i)=>!(i%2)))+5;
   }
   for(let [d,w,t] of [[11,16,'#080e20'],[7,12,low?'#ba3618':'#536383'],[0,9,'#0b1429'],[0,3.8,low?'#fff08c':'#f6fcff']]){
    c.save();c.translate(0,d);c.lineWidth=w;c.strokeStyle=t;c.stroke();c.restore()
   }
   const g=ramp(c,0,76,low?'#fff454':'#ffffff',low?'#ff8b0e':'#c7e4f4');
   g.addColorStop(.51,low?'#ffdf23':'#f0fcff');g.addColorStop(.52,low?'#ffc413':'#bbdaeb');
   c.fillStyle=g;c.fill('evenodd');c.restore()
  }
  path(c,[-180,-54,-130,-62,-120,28,-187,31,-140,40,-166,74,-104,63,126,60,186,32,122,23,143,-27,193,-61,116,-58],'#ff7125','#0b1429',9);
  word('SCRAP',1,-162,-83,false);
  word('WHIP',1.11,-136,2,true);
  for(let i of [-1,1])for(let n=0;n<3;n++)path(c,[145*i,4+22*n,(185-8*n)*i,4+22*n,(168-8*n)*i,19+22*n,145*i,19+22*n],'#ffaf10','#10162b',3);
  star(c,-130,-83,18,4,'#fff',.21,.1);star(c,117,6,13,4,'#fff',.16,.06);
  c.restore()
 }
 function field(c,w,h,t=0){
   const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#233d4c');g.addColorStop(.43,'#192e3c');g.addColorStop(1,'#111f2a');box(c,0,0,w,h,g);
   const v=Math.max(w,h);
   c.save();c.translate(w*.37,h*.31);c.rotate(-.27);
   for(let n=-12;n<=12;n++){
    const yy=h*n*.15;
    path(c,[-v*2,yy,v,yy-2,v,yy+1,-v*2,yy+3],'#b4d4d514');
    path(c,[-v*2,yy+5,v,yy+4,v,yy+7,-v*2,yy+8],'#06172357')
   }
   c.restore();c.save();c.transform(1,-.08,-.28,1,0,0);
   const a=Math.max(26,h*.067);
   for(let n=-1;n<=Math.ceil(h*1.35/a);n++)for(let m=0;m<Math.ceil((w+h)/a);m++){
    if((n+m)%2===0)box(c,m*a,n*a,a,a,'#9cc5bb0c');
    if((n+m)%4===1){dot(c,m*a+3,n*a+3,1.35,'#9ac7c033');dot(c,m*a+5,n*a+5,1.1,'#07172088')}
   }c.restore();
   const halo=c.createRadialGradient(w*.18,h*.16,0,w*.18,h*.24,Math.max(w,h)*.8);halo.addColorStop(0,'#bbd2b515');halo.addColorStop(1,'#040f1800');box(c,0,0,w,h,halo);
 }
 function splash(c,w,h,pic,portrait=false,cover=false,t=0){
  field(c,w,h);c.save();
  if(portrait){
    const height=cover?w:Math.max(h*.47,Math.min(w,h*.58));
    const a=Math.max(w,height);
    path(c,[0,0,w,0,w,height-.08*w,0,height-.02*w],'#10152c');c.clip();
    if(pic)c.drawImage(pic,(w-a)*.53,(height-a)*.32,a,a);
    c.restore();path(c,[0,height-.105*w,w,height-.171*w,w,height,0,height+.05*w],ramp(c,height-.175*w,height,'#142d3800','#172c39'));
    line(c,0,height-3,w,height-.07*w,'#ffb20a',5);
    line(c,w*.06,height+5,w*.77,height-.052*w,'#ed4d1f',2);
    if(cover)logo(c,w*.5,h*.795,w*.88)
  }else{
    const right=w*.57,slant=Math.min(h*.133,w*.09);
    const base=w-right,px=base+slant/2;
    const aw=Math.max(right+slant*.5,h),ah=aw;
    const left=base-slant*.5;
    path(c,[px,0,w,0,w,h,left,h],'#0e1a31');c.clip();
    if(pic)c.drawImage(pic,left-(aw-(w-left))*.18,(h-ah)*.42,aw,ah);
    c.restore();
    for(let i=0;i<5;i++)line(c,px-6-i*8,0,left-6-i*8,h,['#101e29','#ffd354','#ed8131','#172b37','#3a5056'][i],i===0?13:i<3?10:4);
    if(cover)logo(c,w*.206,h*.46,w*.39);
    for(let i=0;i<38;i++){
      const n=(t*.07+i*.543)%1,y=h*(1-n),x=left+n*slant+Math.cos(i*107)*.053*w;
      c.globalAlpha=.38+Math.sin(n*Math.PI)*.57;
      line(c,x,y,x+h*.012,y-h*.017,i%2?'#ffec75':'#ff9220',i%3+1)
    }c.globalAlpha=1
  }
 }
 return {field,logo,splash};
}
