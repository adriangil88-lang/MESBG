'use strict';
// Asalto a la fortaleza [01-p123..p124]: atacar puertas, arietes, escalas de asedio (levantar, empujarlas, caer de ellas).
// deps = {rollToWound, inflictWound, fallDamage, fx, isEngaged}. Estado: puertas = rasgos de S.terrain con f.gate={D,W,owner}; escalas en S.ladders.
const G=require('./geom');
const segDist=(p,f)=>{const dx=f.b.x-f.a.x,dy=f.b.y-f.a.y,L2=dx*dx+dy*dy||1;let t=((p.x-f.a.x)*dx+(p.y-f.a.y)*dy)/L2;t=Math.max(0,Math.min(1,t));return Math.hypot(p.x-(f.a.x+t*dx),p.y-(f.a.y+t*dy))};
const gates=S=>(S.terrain||[]).filter(f=>f.gate&&!f.gate.destroyed);
const touchesGate=(m,f)=>segDist(m.pos,f)<=m.r+0.08;
// Puerta [01-p123]: un modelo en contacto de peana con ella la ataca en la Fase de Lucha como si fuese un enemigo: gana automáticamente y hiere contra su Defensa; cada Herida con éxito = 1 Herida de la puerta
function wound(S,f,why,by){f.gate.W--;S.emit({e:'gateWound',left:f.gate.W,by:by&&by.id},why);if(f.gate.W<=0){f.gate.destroyed=true;S.terrain=S.terrain.filter(x=>x!==f);S.emit({e:'gateDestroyed'},'01-p123')}}
function fightGates(S,d){
  for(const r of S.rams||[]){const cs=(r.carriers||[]).filter(c=>c.alive);if(!cs.length||r.done===S.turn)continue;   // Ariete: debe acabar su movimiento tocando la puerta; golpea automáticamente 1 vez [01-p124]
    const f=gates(S).find(g=>cs.every(c=>touchesGate(c,g))&&g.gate.owner!==cs[0].side);if(f){r.done=S.turn;ramAttack(S,f,cs,d)}}
  // Escalas no portadas (en el suelo, sin levantar) pueden ser atacadas: Defensa 8, 2 Heridas, pierden automáticamente los Duelos [01-p123]
  for(const l of S.ladders||[]){if(l.destroyed||l.raised||l.holder||(l.carriers&&l.carriers.length)||l.noDef)continue;   // l.noDef: sin Defensa, no se la puede atacar [15-p26]
    for(const m of S.models.filter(x=>x.alive&&!x.inert&&x.side!==l.side&&!x.prone&&G.dist(x.pos,l.pos)<=x.r+0.5&&!d.isEngaged(S,x)&&!x.gateDone)){if(l.destroyed)break;if(!S.decide('attackLadder',{model:m,ladder:l,S},[true,false]))continue;
      m.gateDone=true;const q=d.fx(m);for(let a=0;a<q.A&&!l.destroyed;a++)if(d.rollToWound(S,q.S,l.def,{by:m})){l.wounds--;S.emit({e:'ladderWound',left:l.wounds},'01-p123');if(l.wounds<=0){l.destroyed=true;S.emit({e:'ladderDestroyed',id:l.id},'01-p123')}}}}
  for(const f of gates(S)){
  const crewR=new Set();for(const r of S.rams||[])for(const c of r.carriers||[])crewR.add(c);   // los portadores de un ariete lo manejan: su Ataque es el del ariete [01-p124], no atacan además por su cuenta
  const att=S.models.filter(m=>m.alive&&!m.inert&&m.side!==f.gate.owner&&!m.prone&&touchesGate(m,f)&&!d.isEngaged(S,m)&&!m.gateDone&&!crewR.has(m));
  for(const m of att){if(!f.gate||f.gate.destroyed)break;if(!S.decide('attackGate',{model:m,gate:f,S},[true,false]))continue;
    m.gateDone=true;const x=d.fx(m);for(let a=0;a<x.A&&!f.gate.destroyed;a++){if(d.rollToWound(S,x.S,f.gate.D,{by:m}))wound(S,f,'01-p123',m)}}}}
// Disparos de Fuerza 5 o más pueden dañar puertas; F4 o menos no [01-p123]
function shootGate(S,f,str,d,by){if(!f.gate||f.gate.destroyed||str<5)return false;if(d.rollToWound(S,str,f.gate.D,{by}))wound(S,f,'01-p123',by);return true}
// Ariete [01-p124]: Fuerza = la del portador más fuerte +1 por cada portador adicional (máx. 10); si superaría 10 repite los fallos; golpea automáticamente 1 Ataque
function ramStrength(carriers){const ss=carriers.map(m=>m.P.S).sort((a,b)=>b-a);const raw=ss[0]+(ss.length-1);return{str:Math.min(10,raw),reroll:raw>10}}
function ramAttack(S,f,carriers,d){if(!f.gate||f.gate.destroyed)return false;const r=ramStrength(carriers);
  let ok=d.rollToWound(S,r.str,f.gate.D,{by:carriers[0]});if(!ok&&r.reroll)ok=d.rollToWound(S,r.str,f.gate.D,{by:carriers[0]});
  S.emit({e:'ramHit',str:r.str,ok},'01-p124');if(ok)wound(S,f,'01-p124',carriers[0]);return ok}
// Escalas de asedio [01-p123]: Objeto Pesado D8, 2 Heridas, pierden automáticamente los Duelos; si los portadores llegan a un muro la escala se levanta sola
function newLadder(S,o){S.ladders=S.ladders||[];const l=Object.assign({id:'ladder'+(S.ladders.length+1),heavy:true,ladder:true,def:8,wounds:2,raised:false,destroyed:false,climbers:[],top:null,pos:{x:0,y:0}},o);S.ladders.push(l);return l}
function raise(S,l,pos){l.raised=true;l.pos=pos;l.holder=null;S.emit({e:'ladderRaised',id:l.id},'01-p123')}

// Objetos Pesados de asedio con varios portadores [01-p110/p123/p124]: `carriers` mueven juntos sin penalización; la escala se levanta sola al llegar al muro
const togetherCarry=o=>!!(o&&o.carriers&&o.carriers.filter(c=>c.alive).length>=(o.need||2));   // Objeto Pesado: 2 o más portadores; la Escala de asedio de «Raise the Ladders» exige 4 [15-p26]
function carryTogether(S,o,models){o.carriers=models.slice();o.holder=models[0];for(const m of models)m.carrying=o;S.emit({e:'carryTogether',obj:o.id,n:models.length},'01-p110')}
const isWall=f=>f.type==='obstacle'&&/wall|muro|battlement/i.test(f.kind||'');
// Trepar [01-p123][01-p30]: pie de la escala = a 1" del muro hacia el lado del modelo; subir cuesta la altura; si hay un defensor en contacto con lo alto, es una Carga como Combate a través de Barrera [01-p48]
function ladderFoot(l,from){const w=l.wall;if(!w||!w.a)return{x:l.top.x,y:l.top.y-1};const dx=w.b.x-w.a.x,dy=w.b.y-w.a.y,L=Math.hypot(dx,dy)||1;let nx=-dy/L,ny=dx/L;const side=(from.x-l.top.x)*nx+(from.y-l.top.y)*ny;if(side<0){nx=-nx;ny=-ny}return{x:l.top.x+nx,y:l.top.y+ny}}
function climb(S,m,l,d){const foot=ladderFoot(l,m.pos),cost=Math.hypot(m.pos.x-foot.x,m.pos.y-foot.y)+(l.h||4);m.moved=Math.min(m.moveAllow||cost,(m.moved||0)+cost);
  const def=S.models.find(x=>x.alive&&x.side!==m.side&&Math.hypot(x.pos.x-l.top.x,x.pos.y-l.top.y)<=x.r+m.r+0.3);
  m.pos={x:l.top.x,y:l.top.y};S.emit({e:'climbLadder',id:m.id,ladder:l.id,fight:!!def},'01-p123');
  if(def){l.climbers.push(m);m.onLadder=l;m.charged=true;m.barAtt=true;m.chargedAt=def.id}}   // si la escala se alzó este turno (Raise the Ladders!), ladderRide ya anula la barrera   // el defensor no tiene beneficio de barrera si la escala se acaba de alzar; si no, Combate a través de Barrera
// Montaje de escenarios de asedio: puerta (rasgo de terreno que bloquea el paso y se puede atacar) y escalas/arietes iniciales
function addGate(S,o){const f={type:'obstacle',kind:'gate',scalable:false,a:o.a,b:o.b,h:o.h||5,gate:{D:o.D||10,W:o.W||3,owner:o.owner||'good'}};S.terrain=S.terrain||[];S.terrain.push(f);return f}
function addRam(S,carriers){S.rams=S.rams||[];const r={carriers};S.rams.push(r);return r}
// Destinos de contacto para portadores: escala -> muro más cercano; ariete -> puerta enemiga, repartidos a lo largo de ella [01-p123][01-p124]
function contactDests(S,m,A){const out=[];const o=m.carrying;const feats=S.terrain||[];
  const near=(f,p)=>{const dx=f.b.x-f.a.x,dy=f.b.y-f.a.y,L2=dx*dx+dy*dy||1;let t=((p.x-f.a.x)*dx+(p.y-f.a.y)*dy)/L2;t=Math.max(0,Math.min(1,t));return{x:f.a.x+t*dx,y:f.a.y+t*dy,t}};
  const place=(f,t)=>{const dx=f.b.x-f.a.x,dy=f.b.y-f.a.y,L=Math.hypot(dx,dy)||1;const cp={x:f.a.x+dx*t,y:f.a.y+dy*t};let nx=-dy/L,ny=dx/L;if((m.pos.x-cp.x)*nx+(m.pos.y-cp.y)*ny<0){nx=-nx;ny=-ny}
    return{x:cp.x+nx*(m.r+0.03),y:cp.y+ny*(m.r+0.03)}};
  const free=d=>S.models.every(n=>n===m||!n.alive||Math.hypot(n.pos.x-d.x,n.pos.y-d.y)>=n.r+m.r-1e-6);
  const ok=d=>Math.hypot(d.x-m.pos.x,d.y-m.pos.y)<=A+1e-9&&Math.hypot(d.x-m.pos.x,d.y-m.pos.y)>0.05&&free(d);
  if(o&&o.ladder&&!o.raised)for(const f of feats){if(!isWall(f))continue;const c=near(f,m.pos);const d=place(f,c.t);if(ok(d))out.push(d)}
  for(const r of S.rams||[]){const cs=(r.carriers||[]).filter(c=>c.alive);const k=cs.indexOf(m);if(k<0)continue;
    for(const f of gates(S)){if(f.gate.owner===m.side)continue;const d=place(f,(k+0.5)/cs.length);if(ok(d))out.push(d)}}
  return out}
function afterMove(S,m){const o=m.carrying;if(!o||!o.ladder||o.raised||!m.alive)return;
  const RR=S.scenarioHooks&&S.scenarioHooks.ladderRaiseRange;   // «Raise the Ladders» [15-p26]: una escala movida a ≤3" del muro PUEDE alzarse contra él
  if(RR){const w=(S.terrain||[]).find(f=>isWall(f)&&segDist(m.pos,f)-m.r<=RR+1e-9);if(!w)return;if(o.raiseDeclined===S.turn&&o.raiseDeclinedBy===m.id)return;
    if(!S.decide('raiseLadder',{model:m,ladder:o,S},[true,false])){o.raiseDeclined=S.turn;o.raiseDeclinedBy=m.id;return}
    const dx=w.b.x-w.a.x,dy=w.b.y-w.a.y,L2=dx*dx+dy*dy||1;let t=((m.pos.x-w.a.x)*dx+(m.pos.y-w.a.y)*dy)/L2;t=Math.max(0,Math.min(1,t));const top={x:w.a.x+t*dx,y:w.a.y+t*dy};
    const cr=(o.carriers||[m]).slice();raise(S,o,top);o.top=top;o.wall=w;for(const c of cr){c.carrying=null}o.carriers=[];o.holder=null;if(S.scenarioHooks.afterRaise)S.scenarioHooks.afterRaise(S,o,cr);return}
  const w=(S.terrain||[]).find(f=>isWall(f)&&segDist(m.pos,f)<=m.r+0.08);if(!w)return;
  raise(S,o,{x:m.pos.x,y:m.pos.y});o.top={x:m.pos.x,y:m.pos.y};o.wall=w;for(const c of (o.carriers||[m])){c.carrying=null}o.carriers=[];o.holder=null}   // alzada automáticamente en contacto con el muro [01-p123]
// Empujar una escala abajo [01-p123]: en la Fase de Movimiento, si no hay atacante en lo alto; gasta el movimiento restante; D6 4+, +1 por cada ayudante, -1 por cada modelo en la escala; los Monstruos modifican en 3
function pushDown(S,m,l,helpers,d){helpers=helpers||[];if(!l.raised||l.destroyed)return false;m.moved=m.moveAllow;
  const dm=x=>x.monster||(x.kw||[]).includes('Monster')?3:1;   // Monstruo: modifica 3 en lugar de 1
  const mod=helpers.reduce((a,h)=>a+dm(h),0)+(dm(m)===3?3:0)-l.climbers.filter(c=>c.alive).reduce((a,c)=>a+dm(c),0);
  let r=S.rng.d6(),tot=r+mod;
  if(tot<4&&S.ladderRr&&S.ladderRr.test(m.name||'')&&S.decide('ladderRr',{model:m,ladder:l,S},[true,false])){const r2=S.rng.d6();S.emit({e:'ladderRr',id:m.id,old:r,dice:r2},'15-p58');r=r2;tot=r+mod}   // campaña War in Rohan [15-p58]: Aragorn, Legolas y Gimli repiten el D6
  const ok=tot>=4;S.emit({e:'pushLadder',id:m.id,ladder:l.id,dice:r,total:tot,ok},'01-p123');
  if(ok){l.raised=false;for(const c of l.climbers.filter(x=>x.alive)){c.onLadder=null;d.fallDamage(S,c,l.h||4)}l.climbers=[]}return ok}
// Perder un Combate en una escala [01-p123]: D6, 1-3 cae y sufre daño de caída; además tira D6 por cada modelo debajo: 1-3 también cae
function ladderFall(S,l,loser,d){if(!l.climbers.includes(loser))return;const r=S.rng.d6();S.emit({e:'ladderFall',id:loser.id,dice:r},'01-p123');if(r>3)return;
  const idx=l.climbers.indexOf(loser),below=l.climbers.slice(0,idx).filter(x=>x.alive);   // orden de subida: los primeros están más abajo
  const fall=[loser];for(const b of below){const q=S.rng.d6();S.emit({e:'ladderFall',id:b.id,dice:q,below:true},'01-p123');if(q<=3)fall.push(b)}
  for(const x of fall){l.climbers=l.climbers.filter(c=>c!==x);x.onLadder=null;d.fallDamage(S,x,l.h||4)}}
// Objetivos-puerta para disparar: enemigas (no del dueño), a alcance, y arma de Fuerza >= 5 [01-p123]
function gateTargets(S,m,w){if(!w||w.str<5)return[];return gates(S).filter(f=>f.gate.owner!==m.side&&segDist(m.pos,f)-m.r<=w.range+1e-9)}
module.exports={wound,contactDests,addGate,addRam,ladderFoot,climb,togetherCarry,carryTogether,afterMove,gateTargets,gates,fightGates,shootGate,ramStrength,ramAttack,newLadder,raise,pushDown,ladderFall,wound};
