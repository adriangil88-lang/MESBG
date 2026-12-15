'use strict';
// Posiciones defendidas: barreras [01-p49..p51]. Elevadas (f.elevated, f.top = lado alto) y puertas (f.kind 'door', hueco f.gap) [01-p52].
const G=require('./geom');const T=require('./tables');
const H=m=>m.height||1;
function closest(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy||1;let t=((p.x-a.x)*dx+(p.y-a.y)*dy)/L2;t=Math.max(0,Math.min(1,t));return{x:a.x+t*dx,y:a.y+t*dy,t}}
const segDist=(p,f)=>{const c=closest(p,f.a,f.b);return Math.hypot(p.x-c.x,p.y-c.y)};
const side=(p,f)=>Math.sign((f.b.x-f.a.x)*(p.y-f.a.y)-(f.b.y-f.a.y)*(p.x-f.a.x));
const isBarrier=f=>(f.type==='obstacle'&&f.kind&&f.kind!=='none')||f.type==='door';
const EPS=0.08;
const touchesB=(m,f)=>segDist(m.pos,f)<=m.r+EPS;
// ¿def defiende la barrera f frente a att? [01-p49]: def toca la barrera; att al otro lado, tocándola y a <=1" de def
function defends(S,att,def,pos){pos=pos||att.pos;
  if(def.prone)return null;   // [06-p38] un Tumbado no tiene Zona de Control: no defiende la barrera
  if(!att.charged&&!att.barAtt)return null; // solo el que cargó es Atacante; el otro es Defensor
  if(att.ladderRide!==undefined&&att.ladderRide===S.turn)return null;   // Raise the Ladders! [02-p183]: el defensor no recibe beneficio de la obstáculo el turno en que se alza la escala
  for(const f of (S.terrain||[])){if(!isBarrier(f))continue;
    if(f.type==='door'){ // [01-p52] Puertas: defiende si el enemigo no puede pasar sin contacto de peana con el defensor
      if(!touchesB(def,f))continue;
      const L=Math.hypot(f.b.x-f.a.x,f.b.y-f.a.y)||1,t=closest(def.pos,f.a,f.b).t*L,lg=t-def.r,rg=L-t-def.r;
      if(Math.max(lg,rg)>=2*att.r-1e-9)continue;   // puede pasar sin tocarle: combate normal, ignorando la puerta
      if(side(pos,f)===side(def.pos,f)&&segDist(def.pos,f)>0.02)continue;
      if(Math.hypot(pos.x-def.pos.x,pos.y-def.pos.y)-att.r-def.r>1+1e-9)continue;
      return f}
    if(f.elevated){ // [01-p52] Posición elevada: al menos la mitad de la altura del enemigo; el defensor está arriba y el atacante abajo, ambos junto al borde
      if(f.h<H(att)/2-1e-9)continue;if(!touchesB(def,f))continue;
      if(side(def.pos,f)!==f.top||side(pos,f)===f.top||segDist(pos,f)>att.r+EPS)continue;
      if(Math.hypot(pos.x-def.pos.x,pos.y-def.pos.y)-att.r-def.r>1+1e-9)continue;
      return f}
    if(f.h<H(att)/2-1e-9)continue;            // al menos la mitad de la altura del atacante
    if(f.h>H(def)+1e-9)continue;              // el defensor debe ver por encima
    if(H(att)>2*f.h+1e-9)continue;            // más del doble de alto que la barrera: la ignora [01-p49]
    if(!touchesB(def,f))continue;
    if(side(pos,f)===side(def.pos,f)||segDist(pos,f)>att.r+EPS)continue;
    if(Math.hypot(pos.x-def.pos.x,pos.y-def.pos.y)-att.r-def.r>1+1e-9)continue;
    return f}
  return null}
// puntos de carga a un defensor protegido: contacto con la cara opuesta de la barrera a <=1" del defensor
function chargeSpots(S,att,def){const out=[];
  for(const f of (S.terrain||[])){if(!isBarrier(f))continue;if(!touchesB(def,f))continue;
    const L=Math.hypot(f.b.x-f.a.x,f.b.y-f.a.y)||1,nx=-(f.b.y-f.a.y)/L,ny=(f.b.x-f.a.x)/L;
    const sd=side(def.pos,f);const sgn=-sd*(side({x:f.a.x+nx,y:f.a.y+ny},f)||1);
    const c=closest(def.pos,f.a,f.b);
    for(let k=-6;k<=6;k++){const t=k*0.25;const px=c.x+(f.b.x-f.a.x)/L*t,py=c.y+(f.b.y-f.a.y)/L*t;
      const p={x:px+nx*sgn*(att.r+0.02),y:py+ny*sgn*(att.r+0.02)};
      if(defends(S,att,def,p))out.push({p,f})}}
  return out}
// ¿cruzar f en el punto x está dentro de la ZC extendida de un defensor enemigo? [01-p49]
function crossBlocked(S,m,f,x){
  for(const d of S.models){if(!d.alive||d.side===m.side||!touchesB(d,f))continue;
    if(Math.hypot(x.x-d.pos.x,x.y-d.pos.y)-d.r<=1+1e-9)return true}return false}
const itw=f=>T.INTHEWAY[f.kind]||T.INTHEWAY.wall;
module.exports={defends,chargeSpots,crossBlocked,itw,closest,side,touchesB,segDist,isBarrier};
