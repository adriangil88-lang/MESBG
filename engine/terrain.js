'use strict';
// Terreno y movimiento especial. Citas: 01 = Rules Manual (página PDF), 06 = FAQ.
const G=require('./geom');const T=require('./tables');
// features: {type:'difficult',c:{x,y},r}  {type:'obstacle',a,b,h,kind}  {type:'gap',a,b,width}
// [01-p27] Terreno difícil: la distancia recorrida dentro cuenta doble si parte de la peana está dentro
// [01-p110] Agua: poco profunda = terreno difícil salvo caballos, Wargs, Caballería y Monstruos; la Bestia de Guerra y quien vuela no la sufren
const isMon=m=>!!m.monster||(m.kw||[]).includes('Monster');
function ignoresWater(m,f){const sr=m.sr||{};if(m.onBoat)return true;   // a bordo de un bote/transbordador no se está en el agua [17-p16]
  
  if(m.warBeast||sr['Spectral Walk']||(sr.Fly&&!m.cav&&!m.flyOff&&!m.prone))return true;
  if(f&&f.deep)return false;
  return !!(m.cav||isMon(m)||(m.kw||[]).some(k=>/^(Warg|Horse|Cavalry)$/.test(k))||/warg|horse/i.test(m.name||''))}
const inFeat=(m,f)=>f.poly?G.featHit(f,m.pos.x,m.pos.y,m.r-1e-9):Math.hypot(m.pos.x-f.c.x,m.pos.y-f.c.y)<f.r+m.r-1e-9;   // admite polígonos (río rectangular)
const inDeep=(S,m)=>!ignoresWater(m,{deep:true})&&(S.terrain||[]).some(f=>f.kind==='water'&&f.deep&&inFeat(m,f));
const inShallow=(S,m)=>(S.terrain||[]).some(f=>f.kind==='water'&&!f.deep&&inFeat(m,f));
// Prueba de Nadar [01-p110]: D6 + 1 montado, -1 armadura pesada o de enano, -1 armadura pesada de enano, -1 escudo, -1 estandarte (+ extra). 1 Se hunde; 2-5 mitad; 6 todo
function swimTest(S,m,extra){let mod=(extra||0)+((S.scenarioHooks&&S.scenarioHooks.swimMod)?S.scenarioHooks.swimMod(S,m):0)+(m.cav?1:0)-((m.armKind==='heavy'||m.armKind==='dwarf'||m.armKind==='heavydwarf')?1:0)-(m.armKind==='heavydwarf'?1:0)-((m.weapon&&m.weapon.shield)?1:0)-(m.banner?1:0);
  let d=S.rng.d6();   // [01-p105] Jinete Experto: montado puede repetir la prueba de Nadar (un dado no se repite dos veces)
  if(m.cav&&m.sr&&m.sr['Expert Rider']&&Math.min(6,d+mod)<6&&S.decide('rerollMove',{model:m,kind:'swim',S},[false,true])){S.emit({e:'rerollMove',id:m.id,kind:'swim'},'01-p105');d=S.rng.d6()}
  const t=Math.min(6,d+mod),res=t<=1?'sink':t>=6?'full':'half';
  S.emit({e:'swimTest',id:m.id,dice:d,mod,total:t,res},'01-p110');return res}
function difficultExtra(S,m,path){
  const sr=m.sr||{};const swift=!!sr['Swift Movement'];   // [01-p108] Movimiento Veloz: ignora el terreno difícil salvo agua y huecos
  if(S.waypoints&&require('./armybonus').onWaypoint(S,m))return 0;   // Waypoints [doc15]                          // [01-p108] ignora terreno difícil salvo agua/huecos
  const feats=(S.terrain||[]).filter(f=>f.type==='difficult'&&(!f.only||f.only===m.side)&&(!f.cavOnly||m.cav)&&(!f.needFlag||m[f.needFlag]===S.turn)&&!f.deep&&!(swift&&f.kind!=='water')&&!(f.kind==='water'&&ignoresWater(m,f))&&!(sr['Hunt Master']&&m.cav)&&!(sr['One with Nature']&&(m.kw||[]).includes('Infantry'))&&!(f.kind==='wood'&&sr['Woodland Creature']&&(!m.cav||sr.Fleetfoot))&&!(f.kind==='rocks'&&sr['Mountain Dweller'])&&!(f.kind==='water'&&sr['Spectral Walk']));   // Spectral Walk [14-p87]: el agua es terreno abierto   // [01-p107,p108]
  if(!feats.length)return 0;
  // Longitud exacta recorrida dentro de algún rasgo (alguna parte de la peana dentro [01-p27]): se cortan los trozos del camino en todos los puntos donde cambia el estado (bordes, círculos, bordes desplazados) y se mide cada trozo por su punto medio
  let extra=0;
  for(let i=0;i+1<path.length;i++){const p=path[i],q=path[i+1];const L=Math.hypot(q.x-p.x,q.y-p.y);if(L<1e-12)continue;
    const near=feats.filter(f=>{const R=f.poly?f.r:f.r;return G.distSeg(f.c,p,q)<R+m.r+1e-9});if(!near.length)continue;
    const ts=[0,1];const dx=q.x-p.x,dy=q.y-p.y;
    const circ=(cx,cy,R)=>{const fx=p.x-cx,fy=p.y-cy,A=dx*dx+dy*dy,B=2*(fx*dx+fy*dy),C=fx*fx+fy*fy-R*R,D=B*B-4*A*C;if(D<0)return;const s=Math.sqrt(D);for(const t of[(-B-s)/(2*A),(-B+s)/(2*A)])if(t>0&&t<1)ts.push(t)};
    const seg=(a,b)=>{const x=segIntersect(p,q,a,b);if(x)ts.push(x.t)};
    for(const f of near){if(!f.poly){circ(f.c.x,f.c.y,f.r+m.r);continue}
      const P=f.poly;for(let k=0,j=P.length-1;k<P.length;j=k++){const a={x:P[j][0],y:P[j][1]},b={x:P[k][0],y:P[k][1]};seg(a,b);circ(a.x,a.y,m.r);
        const ex=b.x-a.x,ey=b.y-a.y,el=Math.hypot(ex,ey)||1,nx=-ey/el*m.r,ny=ex/el*m.r;seg({x:a.x+nx,y:a.y+ny},{x:b.x+nx,y:b.y+ny});seg({x:a.x-nx,y:a.y-ny},{x:b.x-nx,y:b.y-ny})}}
    ts.sort((u,v)=>u-v);
    for(let k=0;k+1<ts.length;k++){const w=ts[k+1]-ts[k];if(w<1e-12)continue;const tm=(ts[k]+ts[k+1])/2,x=p.x+dx*tm,y=p.y+dy*tm;
      if(near.some(f=>G.featHit(f,x,y,m.r)))extra+=(m.cav?3:1)*L*w}}   // [01-p58] Caballería: x4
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
  if(f.gate&&f.gate.owner&&m.side===f.gate.owner)return'free';   // Puertas, portones y trampillas [01-p122]: los defensores los atraviesan libremente
  if(f.type==='gap'){ // [01-p30] hueco: ancho <= 2x altura
    return f.width<=2*H+1e-9&&true?'leap':'impassable'}
  if(f.poly)return'impassable';       // zona roja del mapa: el autor la declara infranqueable
  if(f.h<H/2-1e-9)return'free';       // menos de la mitad de su altura: sin penalización
  if(f.h<=H+1e-9)return'jump';        // hasta su propia altura: prueba de Saltar [01-p29]
  return f.scalable===false?'impassable':'climb'} // [01-p31] mayor: Trepar (si es escalable)
// Resolución de una prueba de movimiento especial. Devuelve {res,roll}
const exports_={might:null};
function moveTest(S,m,kind){let r=S.rng.d6();let res;const sr=m.sr||{};
  if(sr['Elven Rope'])r=6;   // Sam, Elven Rope [17-p96]: cuenta como 6 en Saltar, Trepar y Brincar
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
function standUp(S,m){if(!m.prone||m.laidDown)return false;if(S.scenarioHooks&&S.scenarioHooks.cannotStand&&S.scenarioHooks.cannotStand(S,m))return false;   // [01-p34] no puede tumbarse y levantarse en la misma fase
  const cost=m.P.Mv/2;if(m.crawled){m.prone=false;m.stoodUp=true;S.emit({e:'standUp',id:m.id,afterCrawl:true},'01-p33');return true}   // [01-p33/34] tras gatear, lo único que puede hacer es levantarse
  if(m.moveAllow-m.moved<cost-1e-9)return false;m.prone=false;m.moved+=cost;m.stoodUp=true;if(S.scenarioHooks&&S.scenarioHooks.standEndsMove&&S.scenarioHooks.standEndsMove(S,m))m.moved=m.moveAllow;S.emit({e:'standUp',id:m.id},'01-p34');return true}
function lieDown(S,m){if(m.prone||m.stoodUp)return false;const cost=m.P.Mv/2;if(m.moveAllow-m.moved<cost-1e-9)return false;m.prone=true;m.moved+=cost;m.laidDown=true;S.emit({e:'lieDown',id:m.id},'01-p34');return true}
function crawl(S,m,dest){if(!m.prone)return false;const L=Math.hypot(dest.x-m.pos.x,dest.y-m.pos.y);if(L>(m.crawlDist||1)+1e-9||m.moved>0)return false;if(S.models.some(o=>o!==m&&o.alive&&!o.riding&&!o.passenger&&Math.hypot(o.pos.x-dest.x,o.pos.y-dest.y)-o.r-m.r<-0.001))return false;if(m.ablaze&&!m.warBeast){m.ablaze=false;S.emit({e:'extinguished',id:m.id,how:'gatear'},'01-p107')}   // [01-p107] tumbarse y gatear 1" apaga el fuego
  m.pos={x:dest.x,y:dest.y};m.moved=m.moveAllow;m.crawled=true;S.emit({e:'crawl',id:m.id},'01-p33');return true}
// [01-p46..48 / FAQ 06-038-014] Hacer sitio: un amigo libre se aparta <=1" para dejar espacio; es opcional
function makeWayCandidates(S,loser,cands){return cands}
// Todos los cruces de un camino con obstáculos/huecos, en orden a lo largo del camino. Los trozos de una misma pared que se tocan en un vértice cuentan una vez (el mayor)
function allCrossings(S,path){const out=[];
  for(let i=0;i+1<path.length;i++){for(const f of (S.terrain||[])){if(f.type!=='obstacle'&&f.type!=='gap')continue;
    const x=segIntersect(path[i],path[i+1],f.a,f.b);if(x)out.push({i,t:x.t,x:x.x,y:x.y,f})}}
  out.sort((u,v)=>u.i-v.i||u.t-v.t);const res=[];
  for(const c of out){const l=res[res.length-1];if(l&&l.f!==c.f&&Math.hypot(l.x-c.x,l.y-c.y)<0.1){if((c.f.h||0)>(l.f.h||0))res[res.length-1]=c;continue}res.push(c)}
  return res}
// Muros que este modelo no puede cruzar jamás (superficie lisa o zona infranqueable del mapa): hay que rodearlos
function wallsFor(S,m){const w=[];for(const f of S.terrain||[]){if(f.type!=='obstacle'||!f.a||!f.b)continue;if(f.poly||obstacleKind(m,f)==='impassable')w.push(f)}return w}
module.exports={allCrossings,wallsFor,inDeep,inShallow,swimTest,ignoresWater,exports_,difficultExtra,firstCrossing,obstacleKind,moveTest,fallDamage,standUp,lieDown,crawl,segIntersect};
