'use strict';
// Minijuego «Grishnákh's End» [15-p20-21]: Merry y Pippin huyen de Grishnákh por Fangorn. El movimiento se decide con una baraja francesa;
// los combates y los disparos usan el motor del juego (perfiles de Armies of the LotR, reglas básicas).
// TEXTO: tablero de 24"x24". Merry y Pippin en el centro, Treebeard tocando el centro del borde este (dormido), Grishnákh tocando el centro del borde oeste (1 punto de Poder).
// Cada turno: el Bien mueve a los Hobbits (carta superior, la mitad redondeada hacia arriba = pulgadas); luego el Mal mueve a Grishnákh igual, +1". Contacto de peana = lucha normal en la Fase de Lucha.
// Figuras (J, Q, K): acción especial en vez de mover; si no se usa, la carta se baraja de nuevo en el mazo y se roba otra. Sin cartas: se baraja de nuevo.
// Fin: Grishnákh muere o mueren los dos Hobbits. Gana el Mal si Grishnákh mata a los dos Hobbits; el Bien si no cae ninguno; cualquier otro caso, empate.
// ASUNCIONES (el libro no las fija): el As vale 1; un modelo trabado en combate no se mueve con carta (regla básica) ni tira piedras (no se dispara trabado);
// Treebeard dormido no lucha, no traba y no es atacado; un Hobbit subido a Treebeard no traba ni es trabado (se mueve con él) y, si se mueve con carta, baja (se coloca en su sitio de salida);
// «Agarrar Hobbit» coloca al Hobbit en contacto de peana con Grishnákh; Treebeard despierto se mueve y lucha en la Fase de Movimiento del Bien tras los Hobbits y dispara (Lanzar Piedras) en el mismo turno;
// las trampas del terreno (árboles) no se modelan (tablero libre); tope de 40 turnos de seguridad (empate).
const E=require('./game'),R=require('./scenroster'),G=require('./geom');
const BOARD=24,TURN_CAP=40;
const isH=m=>m&&m.side==='good'&&/^(Meriadoc|Peregrin)/i.test(m.name||'');
const isGr=m=>m&&m.side==='evil';
const isTb=m=>m&&/^Treebeard/i.test(m.name||'');
// ---- baraja ----
function newDeck(rng){const d=[];for(const s of ['C','D','H','S'])for(const v of ['A',2,3,4,5,6,7,8,9,10,'J','Q','K'])d.push({s,v});shuffle(d,rng);return d}
function shuffle(d,rng){for(let i=d.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[d[i],d[j]]=[d[j],d[i]]}}
const isPic=c=>c.v==='J'||c.v==='Q'||c.v==='K';
const cardVal=c=>c.v==='A'?1:c.v;   // As = 1 (asunción)
const half=v=>Math.ceil(v/2);       // «halves the number shown (rounding up)»
function draw(S){if(!S.deck.length){S.deck=newDeck(S.rng);S.emit({e:'reshuffle'},'15-p20')}return S.deck.pop()}
// ---- creación ----
function create(seed,decider,opts){
  const models=R.roster({good:['Meriadoc Brandybuck','Peregrin Took','Treebeard'],evil:['Grishnákh, Orc Captain']});
  const S=E.createGame({seed:seed||1,models,turnLimit:TURN_CAP,decider:decider||((k,c,o)=>o[0])});
  S.board={w:BOARD,h:BOARD};S.scenarioId='minigame15a';S.scenarioHooks={};
  const[me,pi,tb,gr]=S.models;
  for(const m of S.models){m.deployed=true;m.alive=true}
  const r=me.r;me.pos={x:BOARD/2-r,y:BOARD/2};pi.pos={x:BOARD/2+r,y:BOARD/2};   // en el centro, en contacto
  tb.pos={x:BOARD-tb.r,y:BOARD/2};gr.pos={x:gr.r,y:BOARD/2};
  gr.might=1;gr.P.M=1;gr.P0.M=1;   // «Injured»: solo 1 punto de Poder
  tb.noCZ=true;tb.asleep=true;     // dormido
  S.deck=newDeck(S.rng);S.turn=0;S.winner=null;S.mini={awake:false};S.miniOpts=opts||{};   // campaña War in Rohan [15-p57]: merryPippinRedraw / grishRedraw
  
  S.start={good:2,evil:1};
  return S}
// ---- utilidades ----
const hobbits=S=>S.models.filter(m=>isH(m)&&m.alive);
const grish=S=>S.models.find(isGr);const treeb=S=>S.models.find(isTb);
const gap=(a,b)=>G.dist(a.pos,b.pos)-a.r-b.r;
const touching=(a,b)=>gap(a,b)<=0.03;
function result(S){const gr=grish(S),hs=S.models.filter(isH),dead=hs.filter(h=>!h.alive).length;
  if(dead===2)return{winner:'evil',why:'Grishnákh mató a los dos Hobbits'};
  if(!gr.alive)return dead===0?{winner:'good',why:'Grishnákh muerto y ningún Hobbit caído'}:{winner:'draw',why:'Grishnákh muerto pero cayó un Hobbit'};
  return null}
function end(S,final){const r=result(S);if(r){S.winner=r.winner;S.result=r;return r}
  if(final){S.winner='draw';S.result={winner:'draw',why:'tope de turnos'};return S.result}return null}
// puntos de destino candidatos de un movimiento de hasta `n` pulgadas (hacia cada objetivo, en contacto de peana si llega, y en 8 direcciones)
function destinations(S,m,n,targets){const out=[],seen=new Set();const add=p=>{p=clamp(S,m,p);const k=p.x.toFixed(2)+','+p.y.toFixed(2);if(!seen.has(k)){seen.add(k);out.push(p)}};
  for(const t of targets||[]){const d=G.dist(m.pos,t.pos),need=d-m.r-t.r;   // pulgadas hasta el contacto
    const L=Math.min(n,Math.max(0,need));if(d>1e-9)add({x:m.pos.x+(t.pos.x-m.pos.x)*L/d,y:m.pos.y+(t.pos.y-m.pos.y)*L/d})}
  for(const f of [1,0.5])for(let i=0;i<8;i++){const a=i*Math.PI/4;add({x:m.pos.x+n*f*Math.cos(a),y:m.pos.y+n*f*Math.sin(a)})}
  add({...m.pos});return out}
const clamp=(S,m,p)=>({x:Math.max(m.r,Math.min(BOARD-m.r,p.x)),y:Math.max(m.r,Math.min(BOARD-m.r,p.y))});
function doMove(S,m,dest,n){m.moveAllow=n;m.moved=0;const A={...m.pos};if(G.dist(A,dest)<1e-9)return false;
  let d=dest;const r=E.tryMove(S,m,d);if(r&&r.ok&&!r.failed)return true;
  // si no cabe, acorta el paso hasta que quepa
  const L=G.dist(A,dest);for(let s=0.9;s>0.05;s-=0.1){const p={x:A.x+(dest.x-A.x)*s,y:A.y+(dest.y-A.y)*s};m.moved=0;const q=E.tryMove(S,m,p);if(q&&q.ok&&!q.failed)return true}
  m.pos=A;return false}
const engaged=(S,m)=>E.isEngaged(S,m);
function syncClimbers(S){const tb=treeb(S);for(const h of S.models)if(isH(h)&&h.climbed&&tb)h.pos={...tb.pos}}
// ---- acciones especiales ----
function hobbitActions(S,h){const tb=treeb(S),gr=grish(S),a=[];
  if(!engaged(S,h)&&!h.climbed){const t=E.shootTargets?E.shootTargets(S,h):[];if(t.some(x=>x===gr||(x&&x.target===gr)||(x&&x.id===gr.id)))a.push('throw')}
  if(tb&&tb.alive&&!h.climbed&&touching(h,tb))a.push('climb');
  if(h.climbed&&tb.asleep)a.push('wake');
  return a}
function grishActions(S){const gr=grish(S),tb=treeb(S),a=['sprint'];
  if(tb&&touching(gr,tb)&&hobbits(S).some(h=>h.climbed))a.push('grab');return a}
function doThrow(S,h){const gr=grish(S);h.moved=0;const r=E.shoot(S,h,gr);S.emit({e:'miniThrow',id:h.id},'15-p21');return r}
function doClimb(S,h){const tb=treeb(S);h.climbed=true;h.noCZ=true;h.passable=true;h.pos={...tb.pos};S.emit({e:'miniClimb',id:h.id},'15-p21')}
function doWake(S,h){const tb=treeb(S);tb.asleep=false;tb.noCZ=false;S.mini.awake=true;S.emit({e:'miniWake',by:h.id},'15-p21')}
function doGrab(S,gr){const hs=hobbits(S).filter(h=>h.climbed);if(!hs.length)return;const h=hs.length===1?hs[0]:S.decide('miniGrab',{model:gr,side:'evil',S},hs);
  h.climbed=false;h.noCZ=false;h.passable=false;const tb=treeb(S);
  // al suelo, en contacto de peana con Grishnákh (fuera de Treebeard)
  let best=null;for(let i=0;i<16;i++){const a=i*Math.PI/8,p=clamp(S,h,{x:gr.pos.x+(gr.r+h.r+0.01)*Math.cos(a),y:gr.pos.y+(gr.r+h.r+0.01)*Math.sin(a)});
    const ok=S.models.every(o=>o===h||!o.alive||o.id===gr.id||(G.dist(p,o.pos)-h.r-o.r>=-0.001||o.noCZ&&o.climbed));if(ok&&G.dist(p,tb.pos)>tb.r+h.r){best=p;break}}
  h.pos=best||{x:gr.pos.x,y:gr.pos.y+gr.r+h.r+0.01};S.emit({e:'miniGrab',id:h.id},'15-p21')}
// mover `n` pulgadas: destinos libres + cargas legales del motor (entrar en la Zona de Control enemiga solo se permite cargando, regla básica)
function moveWithCard(S,m,n,tg){m.moveAllow=n;m.moved=0;const opts=destinations(S,m,n,tg);
  let ch=[];try{ch=E.moveOptions(S,m).filter(o=>o.kind==='charge'&&o.dest&&o.target&&!o.target.noCZ)}catch(e){}
  for(const c of ch){opts.push(Object.assign({x:c.dest.x,y:c.dest.y},{charge:c}))}
  const to=S.decide('miniMove',{model:m,side:m.side,S,n},opts);
  if(to&&to.charge){m.moveAllow=n;m.moved=0;E.applyMoveAction(S,m,to.charge);return true}
  return doMove(S,m,to,n)}
// ---- turno de un modelo con cartas ----
function cardTurn(S,m,bonus,actions,apply){   // devuelve true si el modelo ya actuó
  let guard=0;
  while(guard++<200){let c=draw(S);S.emit({e:'miniCard',id:m.id,card:c.s+c.v},'15-p20');
    const rd=S.miniOpts&&(isH(m)?S.miniOpts.merryPippinRedraw:isGr(m)?S.miniOpts.grishRedraw:false);   // campaña [15-p57]: una vez por partida cada uno puede descartar la carta robada y robar otra
    if(rd&&!m.redrawUsed&&S.decide('miniRedraw',{model:m,side:m.side,S,card:c},[false,true])){m.redrawUsed=true;S.emit({e:'miniRedraw',id:m.id,discarded:c.s+c.v},'15-p57');c=draw(S);S.emit({e:'miniCard',id:m.id,card:c.s+c.v},'15-p20')}
    if(isPic(c)){const acts=actions();let pick=null;
      if(acts.length){pick=S.decide('miniSpecial',{model:m,side:m.side,S,card:c},[...acts,null])}
      if(pick){apply(pick);return true}
      S.deck.push(c);shuffle(S.deck,S.rng);continue}   // sin acción: la carta vuelve al mazo barajada y se roba otra
    const n=half(cardVal(c))+(bonus||0);
    if(engaged(S,m)){S.emit({e:'miniStuck',id:m.id},'15-p20');return true}   // trabado: no se mueve
    const tg=m.side==='good'?(S.models.filter(x=>isGr(x)&&x.alive)):hobbits(S).filter(h=>!h.climbed);
    if(m.climbed){m.climbed=false;m.noCZ=false;m.passable=false}
    moveWithCard(S,m,n,tg);syncClimbers(S);return true}
  return false}
function hobbitTurn(S,h){if(!h.alive)return;
  cardTurn(S,h,0,()=>hobbitActions(S,h),a=>{if(a==='throw')doThrow(S,h);else if(a==='climb')doClimb(S,h);else if(a==='wake')doWake(S,h)})}
function grishTurn(S){const gr=grish(S);if(!gr.alive)return;
  cardTurn(S,gr,1,()=>grishActions(S),a=>{if(a==='sprint'){const hs=hobbits(S).filter(h=>!h.climbed);if(engaged(S,gr)){S.emit({e:'miniStuck',id:gr.id},'15-p21');return}
      moveWithCard(S,gr,6,hs)}
    else if(a==='grab')doGrab(S,gr)})}
// Treebeard despierto: movimiento y disparo normales; lucha en la Fase de Lucha común
function treebeardMove(S){const tb=treeb(S);if(!tb||!tb.alive||tb.asleep)return;
  tb.moveAllow=tb.P.Mv;tb.moved=0;const gr=grish(S);if(!gr.alive||engaged(S,tb))return;
  const opts=E.moveOptions(S,tb);const act=S.decide('moveAction',{model:tb,S,controller:'good'},opts);E.applyMoveAction(S,tb,act);syncClimbers(S)}
function treebeardShoot(S){const tb=treeb(S);if(!tb||!tb.alive||tb.asleep||engaged(S,tb))return;const t=E.shootTargets(S,tb);if(!t.length)return;
  const pick=S.decide('shootTarget',{model:tb,S},[...t,null]);if(pick)E.shoot(S,tb,pick.target||pick)}
// ---- bucle ----
function playTurn(S){S.turn++;S.phase='move';S.priority='good';
  const hs=hobbits(S).slice();let left=hs.slice();
  while(left.length&&!end(S)){const h=left.length===1?left[0]:S.decide('miniOrder',{side:'good',S},left);left.splice(left.indexOf(h),1);hobbitTurn(S,h);if(end(S))break}
  if(end(S))return;treebeardMove(S);syncClimbers(S);
  grishTurn(S);if(end(S))return;
  S.phase='shoot';treebeardShoot(S);if(end(S))return;
  S.phase='fight';for(const m of S.models){m.moved=0}   // Grab/charge: sin bono de carga (no hay Cargas en el minijuego)
  E.fightPhase(S);syncClimbers(S);end(S)}
function play(seed,decider,opts){const S=create(seed,decider||aiDecider(),opts);while(!S.winner&&S.turn<TURN_CAP)playTurn(S);if(!S.winner)end(S,true);return S}
// IA heurística (con exploración aleatoria `eps`; el aprendizaje por autojuego puede sustituirla): los Hobbits buscan a Treebeard, lo despiertan y huyen; Grishnákh persigue
function aiDecider(eps){eps=eps==null?0.1:eps;return(k,c,o)=>{const S=c.S,m=c.model;
  if(S&&S.rng&&eps>0&&o.length>1&&S.rng()<eps&&/^mini/.test(k)&&k!=='miniMove')return o[Math.floor(S.rng()*o.length)];
  if(k==='miniSpecial'&&m){const names=o.filter(Boolean);if(m.side==='good'){for(const a of['wake','climb','throw'])if(names.includes(a))return a;return null}
    for(const a of['grab','sprint'])if(names.includes(a))return a;return null}
  if(k==='miniMove'){const gr=S.models.find(isGr),tb=S.models.find(isTb),dist=(p,q)=>Math.hypot(p.x-q.pos.x,p.y-q.pos.y);let best=o[0],bs=-1e9;
    for(const p of o){let sc;if(m.side==='evil'){const hs=S.models.filter(h=>isH(h)&&h.alive&&!h.climbed);const tgt=hs.length?hs:[tb];sc=-Math.min(...tgt.map(h=>dist(p,h)))
        if(hs.length===0)sc=-dist(p,tb)}   // todos los Hobbits en el árbol: ve a Treebeard para agarrarlos
      else{const a=gr?dist(p,gr):0;const wake=!tb.asleep;sc=(tb.asleep?-dist(p,tb)*1.0:0)+(wake?0:0)+Math.min(a,8)*(tb.asleep?0.35:1)}
      if(m.side==='evil'&&!p.charge){const sv={...m.pos},ma=m.moveAllow,mv=m.moved;m.pos={x:p.x,y:p.y};m.moveAllow=4;m.moved=0;let ok=false;try{ok=E.moveOptions(S,m).some(o=>o.kind==='charge')}catch(e){}m.pos=sv;m.moveAllow=ma;m.moved=mv;if(ok)sc+=3}   // desde ahí podrá cargar el turno siguiente
      if(p.charge)sc+=6;
      if(eps>0&&S.rng()<eps*0.2)sc+=S.rng()*6;if(sc>bs){bs=sc;best=p}}return best}
  if(k==='miniRedraw'){const cd=c.card;return !!cd&&!isPic(cd)&&half(cardVal(cd))<=2}   // la IA descarta las cartas de movimiento muy cortas
  if(k==='miniOrder')return o[0];
  return o[0]}}
module.exports={aiDecider,create,playTurn,play,result,end,newDeck,half,cardVal,isPic,hobbitActions,grishActions,doThrow,doClimb,doWake,doGrab,destinations,BOARD,TURN_CAP,hobbitTurn,grishTurn,treebeardMove,draw};
