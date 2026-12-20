'use strict';
// Minijuego de cartas «El destino final del Rey Brujo» [14-p43]. Reglas propias, NO usa el motor de batalla.
// Corona de 12 Corazones en el sentido del reloj: A,2,3,4,5,6,7,8,9,10,J,Q (la K queda en el centro, donde empieza el Rey Brujo). El Mal juega los Picas A-Q (12 cartas).
// ASUNCIONES (el libro no las fija): «adyacente» = vecina en la corona (la Q es vecina de la A y de la J); «opuesta» = a 6 cartas en la corona;
// no se puede ATRAVESAR la ficha, pero sí terminar el movimiento sobre ella; Merry se mueve entre 1 y la tirada (Éowyn, siempre la tirada completa);
// Merry «aterriza» al terminar su movimiento tras moverse al menos 1 carta; sin ficha el primer turno; las 3 Heridas de Éowyn terminan la partida antes de mover a Merry.
const N=12;
const NAME={1:'A',11:'J',12:'Q'};const nm=v=>NAME[v]||String(v);
const wrap=c=>((c-1)%N+N)%N+1;
const step=(c,d)=>wrap(c+d);
const adj=(a,b)=>a!==b&&(wrap(a+1)===b||wrap(a-1)===b);
const opposite=c=>wrap(c+6);
function create(rng,opts){opts=opts||{};const d6=()=>rng.d6();return{rng,d6,merryPlus2:!!opts.merryPlus2,wkNeed:opts.wkWound5?5:4,merryUsed:false,pos:{E:1,M:1},token:null,hand:[1,2,3,4,5,6,7,8,9,10,11,12],discard:[],wounds:{E:0,W:0},turn:0,winner:null,log:[],decide:(k,o)=>o[0]}}
// no se puede ATRAVESAR la ficha: si en algún paso (salvo el primero) se parte de la carta de la ficha, el movimiento queda bloqueado
function blockedPath(S,from,n,d){let c=from;for(let i=1;i<=n;i++){const prev=c;c=step(c,d);if(i>1&&prev===S.token&&S.token!=null)return true}return false}
function eowynOptions(S,n){const r=[];for(const d of [1,-1]){if(!blockedPath(S,S.pos.E,n,d))r.push({d,to:S.pos.E+d*n})}return r.map(o=>({d:o.d,to:wrap(o.to)}))}
function merryOptions(S,n){const set=[];for(const d of [1,-1]){let c=S.pos.M;for(let i=1;i<=n;i++){const prev=c;c=step(c,d);if(i>1&&prev===S.token&&S.token!=null)break;if(!set.includes(c))set.push(c)}}return set}
function wound(S,who){S.wounds[who]++;S.log.push({e:'wound',who});if(S.wounds.E>=3&&!S.winner)S.winner='evil';if(S.wounds.W>=3&&!S.winner)S.winner='good'}
// un turno: el Mal elige carta (cw) en secreto; el Bien tira y mueve a Éowyn; se revela; heridas; Merry
function playTurn(S,cw){if(S.winner)return S.winner;S.turn++;
  if(!S.hand.length){S.hand=S.discard;S.discard=[];S.log.push({e:'recycle'})}
  if(cw==null||S.hand.indexOf(cw)<0)cw=S.decide('wkCard',S.hand.slice());S.hand.splice(S.hand.indexOf(cw),1);                       // carta boca abajo
  const re=S.d6();const opts=eowynOptions(S,re);if(opts.length){const o=opts.length===1?opts[0]:S.decide('eowynDir',opts);S.pos.E=o.to}S.log.push({e:'eowyn',roll:re,to:S.pos.E});
  S.token=cw;S.discard.push(cw);                                                                                                           // se revela: ficha en la carta y se descarta
  if(cw===S.pos.E)wound(S,'E');else if(adj(cw,S.pos.E)){const r=S.d6();S.log.push({e:'adjRoll',r});if(r>=4)wound(S,'E')}
  if(S.winner)return S.winner;
  const rm=S.d6();const mo=merryOptions(S,rm);if(mo.length){const to=mo.length===1?mo[0]:S.decide('merryTo',mo);S.pos.M=to}S.log.push({e:'merry',roll:rm,to:S.pos.M});
  if(S.pos.M===opposite(cw)&&mo.length){const r=S.d6();const pl=(S.merryPlus2&&!S.merryUsed)?2:0;S.merryUsed=true;S.log.push({e:'oppRoll',r,bonus:pl,need:S.wkNeed});if(r+pl>=S.wkNeed)wound(S,'W')}   // campaña [14-p71]: Merry +2 la primera vez; el Rey Brujo solo se hiere con 5+
  return S.winner}
function play(seed,pol,opts){const rng=require('./rng').makeRng(seed);const S=create(rng,opts);pol=pol||{};
  for(let t=0;t<200&&!S.winner;t++){playTurn(S,pol.W?pol.W(S):S.hand.length?S.hand[Math.floor(rng()*S.hand.length)]:null)}return S}
module.exports={N,adj,opposite,step,create,playTurn,play,eowynOptions,merryOptions,nm};
