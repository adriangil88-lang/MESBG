'use strict';
// Tambores de Moria [02-p165 Goblin Drummers, p166 Blackshield Drummers]
// El Tambor es un Objeto Pesado (d.heavy) que lleva un modelo (m.carrying). Defensa 10, 3 Heridas.
const G=require('./geom');
const gap=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)-a.r-b.r;
const eng=(S,m)=>S.models.some(x=>x.alive&&x.side!==m.side&&gap(m,x)<=1+1e-9&&!x.inert);
const drums=S=>S.models.filter(m=>m.alive&&m.carrying&&m.carrying.drum&&!m.carrying.destroyed).map(m=>m.carrying);
// ¿Suena el Tambor? Goblin: un Tamborilero empezó el turno en contacto y sin Trabar, y el Tambor no se ha movido. Blackshield: Tamborilero y Portador en contacto de peana.
function played(S,d){const h=d.holder;if(!h||!h.alive||d.destroyed)return false;const mate=h.drumMate;if(!mate||!mate.alive)return false;
  if(d.kind==='blackshield')return gap(h,mate)<=0.05;                  // Run and Drum [02-p166]
  return !!d.startPlay&&h.moved<=1e-9&&!eng(S,mate)}                  // Drums in the Deep [02-p165]
function snapshot(S){for(const d of drums(S)){const h=d.holder,m=h&&h.drumMate;d.startPlay=!!(m&&m.alive&&gap(h,m)<=0.05&&!eng(S,m));
  d.touchers=S.models.filter(x=>x.alive&&x.side!==h.side&&gap(x,h)<=0.05).map(x=>x.id)}}
// ¿Algún Tambor que suena de este bando a menos de range del combate (con un Moria Goblin amigo en él)?
function duelReroll(S,side,fight){if(!fight.some(f=>f.side===side&&(f.kw||[]).includes('Moria')&&(f.kw||[]).includes('Goblin')))return false;
  return drums(S).some(d=>d.holder.side===side&&played(S,d)&&fight.some(f=>gap(d.holder,f)<=d.range+1e-9))}
// +1 Valor a los Moria Goblin amigos de un Tambor que suena (en todo el tablero); -1 a los enemigos (no acumulable) [02-p165]
function courage(S,m){let b=0;for(const d of drums(S)){if(!played(S,d))continue;
  if(d.holder.side===m.side){if((m.kw||[]).includes('Moria')&&(m.kw||[]).includes('Goblin'))b=Math.max(b,1)}else b=Math.min(b,-1)}return b}
// Destruir el Tambor: un enemigo que pasa el turno entero en contacto sin hacer nada más [02-p165]
function endTurn(S){for(const d of drums(S)){const h=d.holder;
  for(const id of d.touchers||[]){const x=S.models.find(o=>o.id===id);
    if(x&&x.alive&&gap(x,h)<=0.05&&x.moved<=1e-9&&!x.shotDone&&!x.fought&&!x.castThisTurn){d.destroyed=true;S.emit({e:'drumDestroyed',id:h.id,by:x.id},'02-p165');break}}}}
// Take up the Drum: si muere un Tamborilero/Portador pasa su equipo a otro Moria Goblin Guerrero sin Trabar a 1"
function onDeath(S,v){if(!v.role)return false;const d=v.carrying&&v.carrying.drum?v.carrying:null;
  const r=S.models.filter(x=>x.alive&&x!==v&&x.side===v.side&&!x.role&&!x.carrying&&(x.kw||[]).includes('Moria')&&(x.kw||[]).includes('Goblin')&&(x.kw||[]).includes('Warrior')&&!x.hero&&gap(x,v)<=1+1e-9&&!eng(S,x)).sort((a,b)=>gap(a,v)-gap(b,v))[0];
  const mate=v.drumMate;
  if(r){r.role=v.role;r.drumMate=mate;if(mate)mate.drumMate=r;if(d){d.holder=r;r.carrying=d;v.carrying=null}S.emit({e:'takeUpDrum',id:r.id,from:v.id},'02-p165');v.role=null;return true}
  if(d){d.destroyed=true;v.carrying=null;S.emit({e:'drumLost',id:v.id},'02-p165')}   // sin relevo el Tambor queda inservible (limitación: no se puede recoger)
  if(mate)mate.drumMate=null;v.role=null;return false}
function courageParts(S,m){let bon=0,pen=0;for(const d of drums(S)){if(!played(S,d))continue;
  if(d.holder.side===m.side){if((m.kw||[]).includes('Moria')&&(m.kw||[]).includes('Goblin'))bon=1}else pen=1}return{bon,pen}}   // +1 de un Tambor amigo y -1 de uno enemigo son independientes [02-p165]
module.exports={drums,played,snapshot,duelReroll,courage,courageParts,endTurn,onDeath};
