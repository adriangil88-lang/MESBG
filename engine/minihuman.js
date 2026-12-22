'use strict';
// Interfaz HUMANA de los minijuegos de campaña: el jugador decide por su bando y la IA por el contrario.
// Se reproduce la partida desde el principio con la misma semilla y las respuestas ya dadas (`ans.a`); cuando falta una decisión del humano se lanza {ask:{...}}.
// Cada decisión del humano se pregunta tal cual la define el motor del minijuego (nada se decide por él); las del contrario salen de la política IA de miniauto.
const RN=s=>require('./rng').makeRng(s);
const nmC=v=>({1:'A',11:'J',12:'Q',13:'K'})[v]||String(v);
const f1=n=>Math.round(n*10)/10;
function lab(o){if(o===null||o===undefined)return 'Ninguno / pasar';if(o===true)return 'Sí';if(o===false)return 'No';if(typeof o==='number'||typeof o==='string')return String(o);
  if(o.name)return o.name;if(o.target&&o.target.name)return o.target.name;
  if(typeof o.x==='number'&&typeof o.y==='number')return `Ir a (${f1(o.x)}; ${f1(o.y)})`+(o.charge?' · carga':'');
  if(o.kind)return o.kind+(o.to?` → (${f1(o.to.x)}; ${f1(o.to.y)})`:'');
  if(o.id)return String(o.id);try{return JSON.stringify(o).slice(0,80)}catch(e){return '?'}}
function fmt(e,human){const o=Object.assign({},e);delete o.turn;delete o.phase;delete o.rule;
  if(o.e==='attempt'&&o.side===human&&!o.ok)delete o.pathCard;   // Sméagol: el que mueve no ve la carta del Camino si falla
  const n=o.e;delete o.e;return n+(Object.keys(o).length?': '+Object.entries(o).map(([k,v])=>k+'='+(typeof v==='object'?JSON.stringify(v):v)).join(', '):'')}
function makeCtx(human,ans,viewFn,logOf){const ctx={S:null,i:0};
  ctx.ask=(k,side,opts,labels,title)=>{if(side!==human||opts.length<2)return undefined;
    if(ctx.i<ans.a.length)return opts[ans.a[ctx.i++]];
    const lg=logOf(ctx.S),from=Math.min(ans.seen||0,lg.length);
    throw{ask:{k,side,title:title||k,labels:labels||opts.map(lab),log:lg.slice(from).map(e=>fmt(e,human)),logLen:lg.length,view:viewFn?viewFn(ctx.S,human):''}}};
  return ctx}
const sideOfM=m=>m&&m.side;
const DRV={
 witchKingArrival(id,C,seed,ctx){const M=require('./minigame31'),c=require('./campaign14');const rng=RN(seed),S=M.create(rng,c.miniOpts(C,id));ctx.S=S;
  const T={1:'ganas 3 de Poder',2:'el rival pierde 1',3:'el rival pierde 3 si está adyacente, si no 1',4:'ganas D3',5:'robas D3 de Poder al rival',6:'tira: 3+ ganas 2, 1-2 pierdes 2',7:'el rival pierde 1 y lo mueves a una carta adyacente',8:'el rival descarta una carta al azar',9:'4 dados: cada 4+ resta 1 al rival',10:'tira: 1-3 Gandalf pierde 2, 4+ el Rey Brujo pierde 2',11:'el rival pierde 2',12:'Gandalf ignora todos los efectos este turno',13:'el rival pierde D6'};
  S.decide=(k,o)=>{const side=S.mover==='G'?'good':'evil';const r=ctx.ask('move7',side,o,o.map(v=>'Mover al rival a la carta '+nmC(v)),'Mueve al rival a una carta adyacente');return r!==undefined?r:o[Math.floor(rng()*o.length)]};
  for(let t=0;t<40&&!S.winner;t++){const pk=(w,side)=>{const h=S.hand[w];if(!h.length)return null;const r=ctx.ask('card',side,h,h.map(v=>nmC(v)+' — '+T[v]),'Elige la carta que juegas este turno');return r!==undefined?r:h[Math.floor(rng()*h.length)]};
    const cG=pk('G','good'),cW=pk('W','evil');if(cG==null&&cW==null)break;M.playTurn(S,cG,cW)}return S.winner},
 finalFate(id,C,seed,ctx){const M=require('./minigame43'),c=require('./campaign14');const rng=RN(seed),S=M.create(rng,c.miniOpts(C,id));ctx.S=S;
  S.decide=(k,o)=>{const side=k==='wkCard'?'evil':'good';
    const lb=k==='wkCard'?o.map(nmC):k==='eowynDir'?o.map(x=>`Éowyn a la carta ${nmC(x.to)} (${x.d>0?'sentido horario':'sentido antihorario'})`):o.map(x=>'Merry a la carta '+nmC(x));
    const r=ctx.ask(k,side,o,lb,k==='wkCard'?'Rey Brujo: elige la carta boca abajo':k==='eowynDir'?'Éowyn: elige el sentido':'Merry: elige la carta');return r!==undefined?r:o[Math.floor(rng()*o.length)]};
  for(let t=0;t<200&&!S.winner;t++)M.playTurn(S,null);return S.winner},
 thatStill(id,C,seed,ctx){const M=require('./minigame55'),c=require('./campaign14');const S=M.create(RN(seed),c.miniOpts(C,id));ctx.S=S;const def=S.decide;
  const L=a=>a.k==='move'?`Mover a (${f1(a.to.x)}; ${f1(a.to.y)})`:a.k==='level'?`Cambiar al nivel ${a.lvl}`:a.k==='shoot'?`Disparar a ${a.t.id} (${a.t.type}, nivel ${a.t.lvl})`:`Luchar contra ${a.t.id} (${a.t.type})`;
  S.decide=(k,o,m,canStop)=>{if(k==='agility'){const r=ctx.ask(k,'good',o,['Sí: gasta 1 PA e intenta ignorar la herida (2+)','No'],'Agilidad Élfica');return r!==undefined?r:def(k,o,m,canStop)}
    if(k==='activate'){const side=o[0].side;const r=ctx.ask(k,side,o,o.map(x=>`${x.id} (${x.type}, ${x.ap} PA, nivel ${x.lvl}, ${f1(x.x)}; ${f1(x.y)})`),'Elige el modelo que se activa');return r!==undefined?r:def(k,o,m,canStop)}
    if(k==='action'){const opts=canStop?[...o,null]:o;const r=ctx.ask(k,m.side,opts,opts.map(a=>a?L(a):'Terminar la activación'),`${m.id} (${m.type}) — ${m.ap} PA, nivel ${m.lvl}, en (${f1(m.x)}; ${f1(m.y)})`);return r!==undefined?r:def(k,o,m,canStop)}
    return def(k,o,m,canStop)};
  while(!S.winner&&S.turn<M.TURNS)M.playTurn(S);if(!S.winner)S.winner='evil';return S.winner},
 grishnakhEnd(id,C,seed,ctx){const M=require('./minigame15a'),c=require('./campaign15');const ai=M.aiDecider();
  const dec=(k,cx,o)=>{const side=(cx&&(cx.side||cx.controller||(cx.model&&cx.model.side)))||null;if(side&&Array.isArray(o)){const m=cx.model;const r=ctx.ask(k,side,o,o.map(lab),(m?(m.name||m.id)+' — ':'')+k);if(r!==undefined)return r}return ai(k,cx,o)};
  const S=M.create(seed,dec,c.miniOpts(C,id));ctx.S=S;while(!S.winner&&S.turn<M.TURN_CAP)M.playTurn(S);if(!S.winner)M.end(S,true);return S.winner},
 whiteWizard(id,C,seed,ctx){const M=require('./minigame15b'),c=require('./campaign15');const rng=RN(seed),S=M.create(rng,c.miniOpts(C,id));ctx.S=S;
  const T={card:'Elige tu carta',recover:'Recupera una carta de tu descarte',swapOut:'Elige la carta de tu mano que se cambia',swapIn:'Elige la carta de tu descarte que entra',discard:'Descarta una carta de tu mano',ban:'Prohíbe una carta al rival el turno siguiente'};
  S.decide=(k,o,cx)=>{const r=ctx.ask(k,cx.side,o,o.map(v=>String(v)+' ('+({O:'Ofensiva',D:'Defensiva',M:'Manipulación'})[M.TYPE[v]]+')'),T[k]||k);return r!==undefined?r:o[Math.floor(rng()*o.length)]};
  return M.play(S)},
 caradhras(id,C,seed,ctx){const M=require('./minigame27'),c=require('./campaign17');const rng=RN(seed),S=M.create(rng);ctx.S=S;
  S.decide=(k,o,m)=>{let side,lb,tt;
    if(k==='evilPlace'){side='evil';lb=o.map(nmC);tt='Mal: coloca una carta boca abajo'}
    else if(k==='move'){side='good';lb=o.map(x=>x==='exit'?'Salir por el este':`Casilla (${x.x+1}; ${x.y+1})`);tt=`Mueve a ${m.name} (${m.wounds} Heridas)`}
    else{side='evil';lb=o.map(x=>x?`Enterrar con la carta ${nmC(x.rank!=null?x.rank:x.rank)} la casilla (${(x.card?x.card.x:x.x)+1}; ${(x.card?x.card.y:x.y)+1})`:'No enterrar');tt='Mal: enterrar una carta'}
    const r=ctx.ask(k,side,o,lb,tt);if(r!==undefined)return r;
    return k==='evilBury'?(rng()<0.5?null:o[1+Math.floor(rng()*(o.length-1))]):o[Math.floor(rng()*o.length)]};
  M.applyCampaign(S,c.fxFor(C,id));while(!S.winner)M.playTurn(S);return S.winner},
 smeagolTreachery(id,C,seed,ctx){const M=require('./minigame57'),c=require('./campaign17');const fx=c.fxFor(C,id);const rng=RN(seed);let S;
  const dd=M.defaultDecide();
  const decide=(k,o,sd,SS)=>{const r=ctx.ask(k,sd,o,o.map(a=>a.k==='move'?`Jugar el ${nmC(a.card)} para pasar a la siguiente carta del Camino`:a.k==='discardHand'?'Descartar la mano y robar cinco':'Robar cinco cartas'),`Tu turno — mano: ${SS.hand[sd].map(nmC).join(' ')}`);return r!==undefined?r:dd(k,o,sd,SS)};
  S=M.create(rng,{first:fx.includes('samFirst')?'good':fx.includes('gollumFirst')?'evil':null,decide});ctx.S=S;
  let g=0;while(!S.winner&&g++<1000)M.playTurn(S);return S.winner}};
// vistas de estado (texto breve, la información que el bando humano puede ver)
const VIEW={
 witchKingArrival:(S,h)=>`Poder: Gandalf ${S.power.G}, Rey Brujo ${S.power.W}. Posiciones: Gandalf ${nmC(S.pos.G)}, Rey Brujo ${nmC(S.pos.W)}`+(S.pos.P!=null?`, Pippin ${nmC(S.pos.P)}`:'')+`. Tu mano: ${S.hand[h==='good'?'G':'W'].map(nmC).join(' ')}`,
 finalFate:(S,h)=>`Éowyn en ${nmC(S.pos.E)} (${S.wounds.E}/3 Heridas), Merry en ${nmC(S.pos.M)}, Rey Brujo ${S.wounds.W}/3 Heridas`+(S.token!=null?`, ficha en ${nmC(S.token)}`:'')+(h==='evil'?`. Tu mano: ${S.hand.map(nmC).join(' ')}`:''),
 thatStill:(S)=>`Turno ${S.turn}/4. `+S.models.filter(m=>m.alive).map(m=>`${m.id}[N${m.lvl},${m.W}H,${m.ap}PA]`).join(' '),
 grishnakhEnd:(S)=>`Turno ${S.turn}. `+S.models.filter(m=>m.alive).map(m=>`${m.name||m.id} (${f1(m.pos.x)}; ${f1(m.pos.y)})`).join(' · '),
 whiteWizard:(S,h)=>`Théoden en ${S.pos.T} (Gandalf en ${S.pos.good}, Saruman en ${S.pos.evil}). Tu mano: ${S.hand[h].join(' ')}. Tu descarte: ${S.disc[h].join(' ')||'—'}`+(S.known[h]?`. Mano del rival: ${S.known[h].join(' ')}`:''),
 caradhras:(S)=>`Turno ${S.turn}. `+S.members.map(m=>`${m.name} ${m.state==='on'?`en (${m.card.x+1};${m.card.y+1}) carta ${nmC(m.card.rank)}`:m.state} (${m.wounds}H)`).join(' · '),
 smeagolTreachery:(S,h)=>`Sam en ${S.pos.good}, Gollum en ${S.pos.evil}; Camino (girado): `+S.path.map((v,i)=>S.up[i]?nmC(v):'?').join(' ')+`. Tu mano: ${S.hand[h].map(nmC).join(' ')}`};
const logOf=S=>S.events||S.log||[];
// run(id,C,seed,human,ans) → {winner} o {ask}
function run(id,C,seed,human,ans){const d=DRV[id];if(!d)throw new Error('Minijuego desconocido: '+id);ans=ans||{a:[],seen:0};
  const ctx=makeCtx(human,ans,VIEW[id],S=>S?logOf(S):[]);
  try{const w=d(id,C||{results:{}},seed,ctx);const n=w==='good'||w==='evil'?w:'draw';return{winner:n,log:ctx.S?logOf(ctx.S).slice(Math.min(ans.seen||0,logOf(ctx.S).length)).map(e=>fmt(e,human)):[],view:VIEW[id]&&ctx.S?VIEW[id](ctx.S,human):''}}
  catch(e){if(e&&e.ask)return{ask:e.ask};throw e}}
module.exports={run,DRV,VIEW,lab,fmt};
