'use strict';
// Terreno y movimiento especial. Citas: 01 = Rules Manual (página PDF), 06 = FAQ.
const G=require('./geom');const T=require('./tables');
// features: {type:'difficult',c:{x,y},r}  {type:'obstacle',a,b,h,kind}  {type:'gap',a,b,width}
// [01-p27] Terreno difícil: la distancia recorrida dentro cuenta doble si parte de la peana está dentro
function difficultExtra(S,m,path){
  const sr=m.sr||{};if(sr['Swift Movement'])return 0;
  if(S.waypoints&&require('./armybonus').onWaypoint(S,m))return 0;   // Waypoints [doc15]                          // [01-p108] ignora terreno difícil salvo agua/huecos
  const feats=(S.terrain||[]).filter(f=>f.type==='difficult'&&!(sr['Hunt Master']&&m.cav)&&!(sr['One with Nature']&&(m.kw||[]).includes('Infantry'))&&!(f.kind==='wood'&&sr['Woodland Creature']&&!m.cav)&&!(f.kind==='rocks'&&sr['Mountain Dweller'])&&!(f.kind==='water'&&sr['Spectral Walk']));   // Spectral Walk [14-p87]: el agua es terreno abierto   // [01-p107,p108]
  if(!feats.length)return 0;
  let extra=0;const step=0.05;
  for(let i=0;i+1<path.length;i++){const p=path[i],q=path[i+1];const L=Math.hypot(q.x-p.x,q.y-p.y);const n=Math.max(1,Math.ceil(L/step));
    for(let k=0;k<n;k++){const t=(k+0.5)/n;const x=p.x+(q.x-p.x)*t,y=p.y+(q.y-p.y)*t;
      // "alguna parte de la peana dentro" => centro a distancia < r_feature + r_modelo
      if(feats.some(f=>Math.hypot(x-f.c.x,y-f.c.y)<f.r+m.r))extra+=(m.cav?3:1)*L/n}} // [01-p58] Caballería: x4
  return extra}
function segIntersect(p,q,a,b){const d1x=q.x-p.x,d1y=q.y-p.y,d2x=b.x-a.x,d2y=b.y-a.y;const den=d1x*d2y-d1y*d2x;if(Math.abs(den)<1e-12)return null;
  const t=((a.x-p.x)*d2y-(a.y-p.y)*d2x)/den,u=((a.x-p.x)*d1y-(a.y-p.y)*d1x)/den;if(t>=0&&t<=1&&u>=0&&u<=1)return{t,u,x:p.x+t*d1x,y:p.y+t*d1y};return null}
// Primer cruce de obstáculo/hueco en un camino
function firstCrossing(S,path){let best=null;
  for(let i=0;i+1<path.length;i++){for(const f of (S.terrain||[])){if(f.type!=='obstacle'&&f.type!=='gap')continue;
    const x=segIntersect(path[i],path[i+1],f.a,f.b);if(x&&(!best||i<best.i||(i===best.i&&x.t<best.t)))best={i,t:x.t,x:x.x,y:x.y,f}}}
  return best}
// [01-p28] clasificación de un obstáculo según la altura del modelo (alto h_m)
function obstacleKind(m,f){const H=m.height||1;
  if(f.type==='gap'){ // [01-p30] hueco: ancho <= 2x altura
    return f.width<=2*H+1e-9&&true?'leap':'impassable'}
  if(f.h<H/2-1e-9)return'free';       // menos de la mitad de su altura: sin penalización
  if(f.h<=H+1e-9)return'jump';        // hasta su propia altura: prueba de Saltar [01-p29]
  return f.scalable===false?'impassable':'climb'} // [01-p31] mayor: Trepar (si es escalable)
// Resolución de una prueba de movimiento especial. Devuelve {res,roll}
const exports_={might:null};
function moveTest(S,m,kind){let r=S.rng.d6();let res;const sr=m.sr||{};
  if(sr['Venerable']&&kind!==undefined){const r2=S.rng.d6();S.emit({e:'venerable',id:m.id,dice:[r,r2]},'doc16-p60');r=Math.min(r,r2)}   // Dain: Jump/Leap/Climb, dos dados y el menor
  if(sr['Lumbering']&&(kind==='jump'||kind==='climb')&&r===6){S.emit({e:'lumbering',id:m.id},'doc10-bombur');r=S.rng.d6()}   // Bombur: repite 6 en Jump/Climb
  const plus=(sr['Cave Dweller']?1:0)+(sr['Supreme Agility']?2:0);   // Supreme Agility (Acolyte) +2 [doc16]                                         // [01-p105] Habitante de Cuevas +1 (el dado nunca pasa de 6 [01-p9])
  const rt=x=>{const q=Math.min(6,x+plus);return kind==='jump'?T.JUMP(q):kind==='leap'?T.LEAP(q):T.CLIMB(q)};
  res=rt(r);
  const canRe=sr['Mountain Dweller']||(sr['Expert Rider']&&m.cav&&kind==='jump');            // [01-p105,p107] repetir
  if(canRe&&(res==='fail'||res==='fall')&&S.decide('rerollMove',{model:m,kind,S},[false,true])){S.emit({e:'rerollMove',id:m.id,kind},'01-p107');r=S.rng.d6();res=rt(r)}
  if(m.hero&&(res==='fail'||res==='fall')&&r<6&&exports_.might){const sp=exports_.might(S,m,'prueba de '+kind,1);if(sp){r=Math.min(6,r+sp);res=rt(r)}}   // [01-p68] Poder en pruebas de Saltar/Trepar
  S.emit({e:kind+'Test',id:m.id,dice:r,res},kind==='jump'?'01-p29':kind==='leap'?'01-p30':'01-p31');return{res,roll:r}}
// [01-p32] caída: derribado; si cae más que su altura, 1 impacto F3 + 1 más por cada 1" extra
function fallDamage(S,m,drop,hit){const H=m.height||1;if(m.cav&&m.mount){ // [01-p59] la montura recibe los impactos de F3
    if(drop<=H+1e-9)return 0;const hits=1+Math.floor(drop-H+1e-9);
    const own=!S.deferThrown;if(own)S.deferThrown=new Set();
    for(let i=0;i<hits&&m.alive&&m.mount&&m.mount.wounds>0;i++)hit(S,m,3,'mount');
    if(own){const dt=S.deferThrown;S.deferThrown=null;
      if(dt.has(m)&&m.alive){   // [01-p59] si la montura muere, el jinete sufre el mismo número de impactos de F3 y después hace una prueba de Jinete Arrojado
        for(let i=0;i<hits&&m.alive;i++)hit(S,m,3);
        if(m.alive)hit(S,m,0,'thrown')}}
    return hits}
  m.prone=true;S.emit({e:'fall',id:m.id,drop},'01-p32');
  if(drop<=H+1e-9){S.emit({e:'fallDmg',id:m.id,drop,H,done:0,died:false},'01-p32');return 0}const hits=1+Math.floor(drop-H+1e-9);
  let done=0;for(let i=0;i<hits&&m.alive;i++){hit(S,m,3);done++}S.emit({e:'fallDmg',id:m.id,drop,H,done,died:!m.alive},'01-p32');return hits}
// [01-p33/34] Tumbado: gatear 1", levantarse cuesta la mitad del Movimiento
function standUp(S,m){if(!m.prone||m.laidDown)return false;   // [01-p34] no puede tumbarse y levantarse en la misma fase
  const cost=m.P.Mv/2;if(m.crawled){m.prone=false;m.stoodUp=true;S.emit({e:'standUp',id:m.id,afterCrawl:true},'01-p33');return true}   // [01-p33/34] tras gatear, lo único que puede hacer es levantarse
  if(m.moveAllow-m.moved<cost-1e-9)return false;m.prone=false;m.moved+=cost;m.stoodUp=true;S.emit({e:'standUp',id:m.id},'01-p34');return true}
function lieDown(S,m){if(m.prone||m.stoodUp)return false;const cost=m.P.Mv/2;if(m.moveAllow-m.moved<cost-1e-9)return false;m.prone=true;m.moved+=cost;m.laidDown=true;S.emit({e:'lieDown',id:m.id},'01-p34');return true}
function crawl(S,m,dest){if(!m.prone)return false;const L=Math.hypot(dest.x-m.pos.x,dest.y-m.pos.y);if(L>1+1e-9||m.moved>0)return false;if(S.models.some(o=>o!==m&&o.alive&&!o.riding&&!o.passenger&&Math.hypot(o.pos.x-dest.x,o.pos.y-dest.y)-o.r-m.r<-0.001))return false;if(m.ablaze){m.ablaze=false;S.emit({e:'extinguished',id:m.id,how:'gatear'},'01-p107')}   // [01-p107] tumbarse y gatear 1" apaga el fuego
  m.pos={x:dest.x,y:dest.y};m.moved=m.moveAllow;m.crawled=true;S.emit({e:'crawl',id:m.id},'01-p33');return true}
// [01-p46..48 / FAQ 06-038-014] Hacer sitio: un amigo libre se aparta <=1" para dejar espacio; es opcional
function makeWayCandidates(S,loser,cands){return cands}
module.exports={exports_,difficultExtra,firstCrossing,obstacleKind,moveTest,fallDamage,standUp,lieDown,crawl,segIntersect};
