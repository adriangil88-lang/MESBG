'use strict';
// Bestias de Guerra [01-p81..p82]. m.warBeast={hits:N, crew:[models]}; el Comandante (crew[0]) es el conductor.
const G=require('./geom');
const isWB=m=>!!(m&&m.warBeast);
const crewOf=m=>(m.warBeast.crew||[]).filter(c=>c.alive);
const syncCrew=m=>{for(const c of crewOf(m))c.pos={x:m.pos.x,y:m.pos.y}};
// ¿Tiene conductor? Si el Comandante muere, otro de la tripulación toma su lugar [01-p81]
function driver(m){const c=crewOf(m);if(!c.length&&!m.warBeast.chariot)return m;   // sin tripulación la Bestia es su propio conductor (prueba de Valor propia) [01-p82]
  return (c[0]&&!c[0].paralysed)?c[0]:null}   // [06-p42] con el Comandante Paralizado la Bestia no puede moverse
// Una "oleada" de impactos de la Bestia contra n; hace N impactos a la Fuerza de la Bestia; la Caballería sufre en jinete y montura
function trampleHits(S,m,n,H){const N=m.warBeast.hits||1,SS=m.warBeast.str||m.P.S;
  for(let i=0;i<N&&n.alive;i++){
    if(n.cav&&n.mount){if(H.rollToWound(S,SS,n.mount.P.D,{victim:{}}))H.hurt(S,n,'mount','pisotón',m);if(n.alive&&H.rollToWound(S,SS,n.P.D,{victim:n}))H.inflictWound(S,n,'pisotón',m)}
    else if(H.rollToWound(S,SS,n.P.D,{victim:n}))H.inflictWound(S,n,'pisotón',m)}
  S.emit({e:'trampleHits',id:m.id,target:n.id,n:N},'01-p81')}
// Pisotón: avanza en línea recta dist (<=Mv) en dirección ang ignorando ZC. Devuelve distancia recorrida.
function trample(S,m,ang,H){
  if(!driver(m))return 0;
  const T=H.TR;const Mv=m.moveAllow-m.moved;const ch=!!(m.warBeast&&m.warBeast.chariot);const ux=Math.cos(ang),uy=Math.sin(ang);
  S.emit({e:'trample',id:m.id,ang},'01-p81');
  const others=S.models.filter(n=>n.alive&&n!==m&&!crewOf(m).includes(n));
  let t=0;const step=0.05;let used=0;
  while(used<Mv-1e-9){
    const nx=m.pos.x+ux*step,ny=m.pos.y+uy*step;
    // obstáculos >2" o infranqueables detienen; terreno difícil: media velocidad
    let blocked=false;
    if(ch){   // Carro [doc10-p33][02-p193]: no hace pruebas de Saltar/Trepar/Saltar un hueco/Nadar; el de las Colinas de Hierro tampoco entra en terreno difícil salvo agua poco profunda
      for(const f of (S.terrain||[])){
        if(f.type==='obstacle'&&f.a&&f.b){if(H.segSegHit(m.pos,{x:nx,y:ny},f.a,f.b)&&H.TR.obstacleKind(m,f)!=='free'){blocked=true;break}}
        else if(f.type==='gap'&&f.a&&f.b){if(H.segSegHit(m.pos,{x:nx,y:ny},f.a,f.b)){if(m.warBeast.chariot==='ih'){blocked=true;break}
            const cr=m._wCross||(m._wCross=new Set());if(!cr.has(f)){cr.add(f);const r=S.rng.d6();S.emit({e:'chariotCross',id:m.id,dice:r,why:'hueco'},'02-p193');if(r===1){if(H.chariotWreck)H.chariotWreck(S,m);m.moved+=used;return used}}}}
        else if(f.type==='difficult'&&(!f.only||f.only===m.side)&&G.featHit(f,nx,ny,m.r)){
          if(f.kind==='water'){if(f.deep){blocked=true;break}
            if(m.warBeast.chariot==='khandish'){const cr=m._wCross||(m._wCross=new Set());if(!cr.has(f)){cr.add(f);const r=S.rng.d6();S.emit({e:'chariotCross',id:m.id,dice:r,why:'agua'},'02-p193');if(r===1){if(H.chariotWreck)H.chariotWreck(S,m);m.moved+=used;return used}}}}
          else if(m.warBeast.chariot==='ih'){blocked=true;break}}}}
    else for(const f of (S.terrain||[])){if(f.type==='obstacle'&&f.a&&f.h>2){const d=H.segSegHit(m.pos,{x:nx,y:ny},f.a,f.b);if(d){blocked=true;if(f.gate&&!f.gate.destroyed&&f.gate.D>=9&&H.gateWound&&!m._gateClash){m._gateClash=true;   // [01-p81] contra una fortificación de Defensa 9+: 3 impactos de F9 a ella y 3 a la Bestia
          for(let i=0;i<3;i++){if(!f.gate.destroyed&&H.rollToWound(S,9,f.gate.D,{victim:{}}))H.gateWound(S,f,m);if(m.alive&&H.rollToWound(S,9,m.P.D,{victim:m}))H.inflictWound(S,m,'choque contra fortificación',null)}
          S.emit({e:'beastClash',a:m.id,gate:true},'01-p81');m._gateClash=false}break}}}
    if(blocked)break;
    if(H.clamp){const q=H.clamp(S,m,{x:nx,y:ny});if(Math.abs(q.x-nx)>1e-9||Math.abs(q.y-ny)>1e-9){if(m.stampedeNow)m.offTable=true;break}}   // [01-p82] el borde de la mesa detiene el pisotón; en estampida la Bestia sale y es baja
    const diff=(S.terrain||[]).some(f=>f.type==='difficult'&&(!f.only||f.only===m.side)&&G.featHit(f,nx,ny,m.r)&&!(ch&&m.warBeast.chariot==='ih'&&f.kind==='water'));   // el Carro de las Colinas de Hierro no se ve frenado por el agua poco profunda [doc10-p33]
    const c=diff?step*2:step;if(used+c>Mv+1e-9)break;
    // contacto
    const hit=others.find(n=>Math.hypot(nx-n.pos.x,ny-n.pos.y)<m.r+n.r-1e-6&&Math.hypot(m.pos.x-n.pos.x,m.pos.y-n.pos.y)>=m.r+n.r-1e-6-0.0001*0);
    if(hit){
      if(hit.side===m.side&&(ch||!isWB(hit))){if(!S.decide('trampleFriend',{model:m,target:hit,S},[true,false]))break}   // [01-p81] aliado: pisar o parar
      if(!ch&&isWB(hit)&&!hit.warBeast.chariot){const A=m,B=hit;for(let i=0;i<3;i++){if(B.alive&&H.rollToWound(S,9,B.P.D,{victim:B}))H.inflictWound(S,B,'choque de Bestias',A);if(A.alive&&H.rollToWound(S,9,A.P.D,{victim:A}))H.inflictWound(S,A,'choque de Bestias',B)}   // [01-p81] tres impactos de F9 cada una; el que ya ha muerto no los sufre más
        S.emit({e:'beastClash',a:A.id,b:B.id},'01-p81');break}
      trampleHits(S,m,hit,H);
      if(hit.alive)break;                // no muere: se detiene y combatirá (no cuenta como Carga)
      others.splice(others.indexOf(hit),1);}
    m.pos={x:nx,y:ny};used+=c;syncCrew(m)}
  m.moved+=used;m.trampled=true;syncCrew(m);return used}
// Resistencia: nada la derriba, hurla ni atrapa; nunca retrocede salvo ante otra Bestia
const immovable=m=>isWB(m);
// [06-p41] nunca se puede entrar en el Howdah de una Bestia enemiga
const canEnterHowdah=(m,beast)=>isWB(beast)&&m.side===beast.side;
module.exports={canEnterHowdah,isWB,crewOf,driver,trample,trampleHits,immovable,syncCrew};
