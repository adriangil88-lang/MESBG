'use strict';
// Línea de Visión [01-p16]: se ve al blanco si se distingue parte de su cabeza, cuerpo, brazos o piernas.
// Modelo geométrico 3D: ojo del observador a altura 0.9*altura; puntos del blanco de 0 a su altura; bloquean
// obstáculos lineales (f.type 'obstacle', f.h), zonas altas (f.type 'block': círculo c,r y altura h; casas, rocas, bosques f.h) y terreno 'wall'.
const G=require('./geom');
const segSeg=(p,q,a,b)=>{const d=(q.x-p.x)*(b.y-a.y)-(q.y-p.y)*(b.x-a.x);if(Math.abs(d)<1e-12)return null;
  const t=((a.x-p.x)*(b.y-a.y)-(a.y-p.y)*(b.x-a.x))/d,u=((a.x-p.x)*(q.y-p.y)-(a.y-p.y)*(q.x-p.x))/d;return(t>=0&&t<=1&&u>=0&&u<=1)?t:null};
const segCircle=(p,q,c,r)=>{const dx=q.x-p.x,dy=q.y-p.y,L2=dx*dx+dy*dy||1e-12;let t=((c.x-p.x)*dx+(c.y-p.y)*dy)/L2;t=Math.max(0,Math.min(1,t));
  const x=p.x+dx*t,y=p.y+dy*t;return Math.hypot(x-c.x,y-c.y)<r};
// altura de la línea de visión a fracción t del recorrido, hacia un punto del blanco a altura hz
const lineH=(e,hz,t)=>e+(hz-e)*t;
// Estorbos de vista (troncos, follaje bajo, arbustos): polígono convexo con alturas lo..hi; tapan si la línea de visión pasa por dentro a esa altura
function clipConv(p,q,P){let t0=0,t1=1;const dx=q.x-p.x,dy=q.y-p.y;let s=0;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[j],b=P[i];s+=(b[0]-a[0])*(b[1]+a[1])}
  const sg=s<0?1:-1;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[j],b=P[i],ex=b[0]-a[0],ey=b[1]-a[1];const nx=-ey*sg,ny=ex*sg;   // normal hacia dentro
    const num=(p.x-a[0])*nx+(p.y-a[1])*ny,den=dx*nx+dy*ny;if(Math.abs(den)<1e-12){if(num<0)return null;continue}
    const t=-num/den;if(den>0){if(t>t0)t0=t}else{if(t<t1)t1=t}if(t0>t1)return null}return[t0,t1]}
function inConv(pt,P){return clipConv(pt,{x:pt.x+1e-6,y:pt.y},P)!==null&&clipConv(pt,{x:pt.x,y:pt.y+1e-6},P)!==null&&clipConv(pt,{x:pt.x-1e-6,y:pt.y},P)!==null}
function sightBlocks(f,a,b,q,e,hz){if(inConv(a.pos,f.poly)||inConv(b.pos,f.poly))return false;const c=clipConv(a.pos,q,f.poly);if(!c)return false;
  const h0=lineH(e,hz,c[0]),h1=lineH(e,hz,c[1]);return Math.max(h0,h1)>=f.lo&&Math.min(h0,h1)<=f.hi}
function seen(S,a,b){const T=S.terrain||[];const e=(a.height||1)*0.9,H=b.height||1;
  const targets=[{x:b.pos.x,y:b.pos.y},{x:b.pos.x+b.r*0.9,y:b.pos.y},{x:b.pos.x-b.r*0.9,y:b.pos.y},{x:b.pos.x,y:b.pos.y+b.r*0.9},{x:b.pos.x,y:b.pos.y-b.r*0.9}];
  const SG=T.filter(f=>f.type==='sight');
  for(const q of targets){let ok=true;
    if(SG.length&&!(opts_h=>[H,H*.75,H*.5,H*.25].some(hz=>!SG.some(f=>sightBlocks(f,a,b,q,e,hz))))())ok=false;
    if(ok)for(const f of T){if(f.type==='sight')continue;
      if(f.type==='obstacle'&&f.a&&f.b){const t=segSeg(a.pos,q,f.a,f.b);if(t!==null&&lineH(e,H,t)<=f.h+1e-9)ok=false}
      else if((f.type==='block'||(f.type==='difficult'&&f.h))&&f.c){
        // los modelos dentro de la zona la ven por dentro; fuera, la zona bloquea si la línea (punto más alto del blanco) queda por debajo
        const inA=Math.hypot(a.pos.x-f.c.x,a.pos.y-f.c.y)<f.r,inB=Math.hypot(b.pos.x-f.c.x,b.pos.y-f.c.y)<f.r;
        if(!inA&&!inB&&segCircle(a.pos,q,f.c,f.r)&&lineH(e,H,0.5)<=f.h+1e-9)ok=false}}
    if(ok)return true}
  return false}
// [01-p16/p107/p105] Vista; Sigilo (parcialmente oculto: invisible a más de 6"); Vista Maligna (no necesita LdV para cargar)
function los(S,a,b,opts){opts=opts||{};
  if(b.invisible)return false;                                  // Manto de Sombras
  if(a.sr&&a.sr['Master of Birds'])return true;                  // Radagast [doc10-p79]: siempre tiene Línea de Visión a cualquier punto
  if(opts.charge&&a.sr&&a.sr['Fell Sight'])return true;         // [01-p105]
  const ok=seen(S,a,b);
  if(((b.sr&&b.sr['Stalk Unseen'])||(S.scenarioHooks&&S.scenarioHooks.stalk&&S.scenarioHooks.stalk(S,b)))&&!b.cav&&G.gap(a,b)>6&&!require('./armybonus').ignoresStalk(S,a,b)){          // [01-p107] a más de 6" solo se ve con vista completamente despejada
    const free=seen(Object.assign({},S,{terrain:[]}),a,b);const clear=ok&&(S.terrain||[]).every(f=>!segBlocks(f,a,b))&&!(S.models||[]).some(n=>n.alive&&(n.siege||n.charge)&&segCircle(a.pos,b.pos,n.pos,n.r));return clear}   // [06-p41] máquinas y cargas cuentan como terreno para Pasos Sigilosos
  return ok}
function segBlocks(f,a,b){if(f.type==='obstacle'&&f.a)return segSeg(a.pos,b.pos,f.a,f.b)!==null;if(f.type==='sight')return false;if(f.c&&f.r)return segCircle(a.pos,b.pos,f.c,f.r);return false}
module.exports={los,seen};
