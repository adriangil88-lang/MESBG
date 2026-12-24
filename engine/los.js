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
function inConv(pt,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const xi=P[i][0],yi=P[i][1],xj=P[j][0],yj=P[j][1];if((yi>pt.y)!==(yj>pt.y)&&pt.x<(xj-xi)*(pt.y-yi)/(yj-yi)+xi)c=!c}return c}
// tramo [t0,t1] del segmento p→q dentro del polígono (cruces con sus aristas; robusto ante polígonos casi colineales tras el redondeo)
function clipConv(p,q,P){const ts=[];for(let i=0,j=P.length-1;i<P.length;j=i++){const t=segSeg(p,q,{x:P[j][0],y:P[j][1]},{x:P[i][0],y:P[i][1]});if(t!==null)ts.push(t)}
  if(inConv(p,P))ts.push(0);if(inConv(q,P))ts.push(1);return ts.length?[Math.min(...ts),Math.max(...ts)]:null}
function sightBlocks(f,a,b,q,e,hz){if(inConv(a.pos,f.poly)||inConv(b.pos,f.poly))return false;const c=clipConv(a.pos,q,f.poly);if(!c)return false;
  const h0=lineH(e,hz,c[0]),h1=lineH(e,hz,c[1]);return Math.max(h0,h1)>=f.lo&&Math.min(h0,h1)<=f.hi}
function seen(S,a,b,all){const T=S.terrain||[];const e=(a.height||1)*(a.prone?0.5:1)*0.9,H=(b.height||1)*(b.prone?0.5:1);   // [01-p33] un modelo Tumbado cuenta como de la MITAD de su altura para la Línea de Visión (observador y blanco)
  
  const targets=[{x:b.pos.x,y:b.pos.y},{x:b.pos.x+b.r*0.9,y:b.pos.y},{x:b.pos.x-b.r*0.9,y:b.pos.y},{x:b.pos.x,y:b.pos.y+b.r*0.9},{x:b.pos.x,y:b.pos.y-b.r*0.9}];
  // Un punto del blanco (altura hz, posición q) se ve si la MISMA línea esquiva a la vez obstáculos, zonas altas y estorbos de vista
  for(const q of targets)for(const hz of [H,H*.75,H*.5,H*.25]){let ok=true;
    for(const f of T){
      if(f.type==='sight'){if(sightBlocks(f,a,b,q,e,hz)){ok=false;break}}
      else if(f.type==='obstacle'&&f.a&&f.b){const t=segSeg(a.pos,q,f.a,f.b);if(t!==null&&lineH(e,hz,t)<=f.h+1e-9){ok=false;break}}
      else if((f.type==='block'||(f.type==='difficult'&&f.h))&&f.c){
        // los modelos dentro de la zona la ven por dentro; fuera, la zona bloquea si la línea queda por debajo
        const inA=Math.hypot(a.pos.x-f.c.x,a.pos.y-f.c.y)<f.r,inB=Math.hypot(b.pos.x-f.c.x,b.pos.y-f.c.y)<f.r;
        if(!inA&&!inB&&segCircle(a.pos,q,f.c,f.r)&&lineH(e,hz,0.5)<=f.h+1e-9){ok=false;break}}}
    if(all){if(!ok)return false}else if(ok)return true}   // all: la vista debe estar completamente despejada (Pasos Sigilosos [01-p107])
  return !!all}
// [01-p16/p107/p105] Vista; Sigilo (parcialmente oculto: invisible a más de 6"); Vista Maligna (no necesita LdV para cargar)
function los(S,a,b,opts){opts=opts||{};
  if(b.invisible&&!(a.sr&&a.sr['Will of Evil']&&b.ringWorn&&!b.shroudCh))return false;   // [01-p108] el portador del Anillo no es invisible para un modelo con Voluntad del Mal
                                    // Manto de Sombras
  if(a.sr&&a.sr['Master of Birds'])return true;                  // Radagast [doc10-p79]: siempre tiene Línea de Visión a cualquier punto
  if(opts.charge&&a.sr&&a.sr['Fell Sight'])return true;         // [01-p105]
  const ok=seen(S,a,b);
  if(((b.sr&&b.sr['Stalk Unseen'])||(S.scenarioHooks&&S.scenarioHooks.stalk&&S.scenarioHooks.stalk(S,b))||require('./armybonus').birdNear(S,b))&&!b.cav&&G.gap(a,b)>6&&!require('./armybonus').ignoresStalk(S,a,b,opts)){          // [01-p107] a más de 6" solo se ve con vista completamente despejada
    const clear=ok&&seen(S,a,b,true)&&(S.terrain||[]).every(f=>!segBlocks(f,a,b))&&!(S.models||[]).some(n=>n.alive&&(n.siege||n.charge)&&segCircle(a.pos,b.pos,n.pos,n.r));return clear}   // [06-p41] máquinas y cargas cuentan como terreno para Pasos Sigilosos
  return ok}
function segBlocks(f,a,b){if(f.type==='obstacle'&&f.a)return segSeg(a.pos,b.pos,f.a,f.b)!==null;if(f.type==='sight')return false;if(f.c&&f.r)return segCircle(a.pos,b.pos,f.c,f.r);return false}
module.exports={los,seen};
