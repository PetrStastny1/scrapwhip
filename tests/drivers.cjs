function nearest(g){
 const p=g.cars[0],dist=f=>Math.hypot(f.x-p.x,f.y-p.y);
 return g.foes.reduce((z,f)=>!z||dist(f)<dist(z)?f:z,null)
}
function driver(g,j,kind){
 let p=g.cars[0],t=g.clock;
 const z=nearest(g);
 if(kind==='idle')return {};
 if(kind==='keys'){
  const a=Math.floor(t/1.49)*Math.PI/2;
  return {x:Math.cos(a),y:Math.sin(a),repeat:true,fire:j%180===0}
 }
 if(!z)return {};
 const d=Math.hypot(z.y-p.y,z.x-p.x),aim=Math.atan2(z.y-p.y,z.x-p.x);
 if(kind==='tap'){
   return {aim,fire:j%120===15}
 }
 if(kind==='touch'){
  const a=aim+(d<95?2:0);
  return j%97<69?{x:Math.cos(a),y:Math.sin(a),aim:a}:{aim,fire:j%97===69};
 }
 if(kind==='arrows'){
  const a=Math.round(aim/(Math.PI/4))*Math.PI/4;
  return {x:Math.cos(a),y:Math.sin(a),aim:a,repeat:true,fire:j%57===0}
 }
 if(kind==='pro'){
  const a=aim+(d<120?2.45:d<214?1.59:.3);
  const x=z.x-p.x+(z.vx-p.vx)*.10,y=z.y-p.y+(z.vy-p.vy)*.10;
  return {x:Math.cos(a),y:Math.sin(a),aim:Math.atan2(y,x),fire:d<p.reach+46&&p.cooldown<.009,boost:(g.mines.some(m=>m.t<.14&&Math.hypot(m.x-p.x,m.y-p.y)<m.r+15)||d<72)&&p.charge>=1}
 }
 return {}
}
module.exports=driver;
