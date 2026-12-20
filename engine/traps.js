'use strict';
// Trampas del libro 13 [13-p64-67]: marcadores de 25 mm boca abajo; un enemigo que termine a 1" se detiene y se revela.
const G=require('./geom');
const R=0.49;                                         // marcador de 25 mm
const KINDS=['Tripwire','Snare','Pitfall','Dummy'];
const isMonster=m=>(m.kw||[]).includes('Monster')||m.warBeast||(m.P&&m.P.W>=10);
const isCav=m=>!!m.cav||(m.kw||[]).includes('Cavalry');
function place(S,owner,kind,pos){S.traps=S.traps||[];const t={id:S.traps.length+1,owner,kind,pos:{x:pos.x,y:pos.y},face:false,gone:false,r:R};S.traps.push(t);return t}
// Colocación legal [13-p66]: a 3" de otra Trampa; no en Zona de Control enemiga; no en la zona de despliegue enemiga (lo decide quien llama: zone); no solapada con modelos
function canPlace(S,owner,pos,extra){const tr=(S.traps||[]).filter(t=>!t.gone);
  if(tr.some(t=>G.dist(t.pos,pos)<3-1e-9))return false;
  if(S.models.some(m=>m.alive&&m.pos&&m.side!==owner&&G.dist(m.pos,pos)-m.r<=1+1e-9+0))return false;     // Zona de Control (1") enemiga
  if(S.models.some(m=>m.alive&&m.pos&&G.dist(m.pos,pos)<m.r+R))return false;
  if(extra&&!extra(pos))return false;return true}
// primer punto de la trayectoria A->B en que el modelo queda a 1" (borde a borde) de una Trampa enemiga
function firstTrap(S,m,A,B){let best=null;const dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy);if(L<1e-9)return null;
  for(const t of S.traps||[]){if(t.gone||t.owner===m.side)continue;
    const reach=1+m.r+t.r;                                    // distancia entre centros a la que queda a 1" de borde a borde
    // intersección de la recta con el círculo de radio reach
    const fx=A.x-t.pos.x,fy=A.y-t.pos.y,a=dx*dx+dy*dy,b=2*(fx*dx+fy*dy),c=fx*fx+fy*fy-reach*reach;
    if(c<=0&&!t.face)continue;                                // ya estaba dentro al empezar (no se activa de nuevo salvo cruzar otra)
    const disc=b*b-4*a*c;if(disc<0)continue;const s=(-b-Math.sqrt(disc))/(2*a);if(s<0||s>1)continue;
    if(!best||s<best.s)best={s,t}}
  return best}
function reveal(S,m,t){const D6=()=>S.rng.d6();t.face=true;const cav=isCav(m),mon=isMonster(m);let stops=true;
  S.emit({e:'trapRevealed',id:m.id,kind:t.kind,trap:t.id},'13-p66');
  const H=()=>require('./game');
  if(t.kind==='Dummy'){if(cav||m.warBeast)stops=false;t.gone=true;S.emit({e:'trapDummy',id:m.id},'13-p67');return stops}
  if(mon){stops=false;if(t.kind!=='Pitfall')t.gone=true;S.emit({e:'trapMonster',id:m.id},'13-p67');return stops}
  const r=D6(),need=cav?4:2,ok=r>=need;S.emit({e:'trapRoll',id:m.id,kind:t.kind,dice:r,need},'13-p67');
  if(t.kind==='Tripwire'){if(ok){H().hit3T(S,m,2);if(m.alive)H().knockProneT(S,m)}t.gone=true}
  else if(t.kind==='Snare'){if(ok){H().hit3T(S,m,1);if(m.alive){H().knockProneT(S,m);m.snared=true;m.trapByTrap=true}}t.gone=true}
  else if(t.kind==='Pitfall'){if(ok&&!S.traps.some(x=>x!==t&&x.occupant&&x.occupant.alive&&x.kind==='Pitfall'&&x===t)){if(t.occupant&&t.occupant.alive){/*solo uno a la vez*/}else{t.occupant=m;m.inPit=t;m.trapByTrap=true}}}
  return stops}
// Se llama tras cada movimiento (tryMove) con el punto de partida A; devuelve true si el modelo fue detenido
function afterMove(S,m,A){if(!S.traps||!S.traps.length||!m.alive||S.spec)return false;const B={x:m.pos.x,y:m.pos.y};
  // Foso ya revelado: cruzarlo exige una prueba de Salto; si falla, cae
  const f=firstTrap(S,m,A,B);if(!f)return false;const dx=B.x-A.x,dy=B.y-A.y;
  m.pos={x:A.x+dx*f.s,y:A.y+dy*f.s};                          // se detiene al llegar a 1"
  const stop=reveal(S,m,f.t);
  if(!stop){m.pos=B;return false}
  m.moved=Math.max(m.moved||0,m.moveAllow||0);S.emit({e:'trapStop',id:m.id},'13-p66');return true}
// Inicio de la fase de Movimiento de un modelo en un Foso: 4+ sale a coste de la mitad de su Movimiento
function pitEscape(S,m){if(!m.inPit)return;const r=S.rng.d6();S.emit({e:'pitEscape',id:m.id,dice:r,need:4},'13-p67');
  if(r>=4){const t=m.inPit;t.occupant=null;m.inPit=null;m.trapByTrap=false;m.moved=(m.moved||0)+m.P0.Mv/2}else m.moved=m.moveAllow=Math.max(m.moved||0,m.moveAllow||0)}
// Fase Final: un modelo en un Cepo tira un D6; si saca ≤ Fuerza se libera y se levanta
function snareEnd(S){for(const m of S.models){if(!m.alive||!m.snared)continue;const r=S.rng.d6();S.emit({e:'snareEscape',id:m.id,dice:r,need:m.P.S},'13-p67');if(r<=m.P.S){m.snared=false;m.trapByTrap=false;m.prone=false}}}
module.exports={place,canPlace,firstTrap,reveal,afterMove,pitEscape,snareEnd,KINDS,R};
