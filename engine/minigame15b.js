'use strict';
// Minijuego «The White Wizard» [15-p20-21] (duelo de ingenio con cartas): Gandalf contra Saruman por la mente de Théoden.
// Bien = Diamantes, Mal = Picas, Corazones A-9 en fila (Gandalf en A, Saruman en 9, Théoden en 5). Gana quien lleve a Théoden a la carta de su Mago.
// ASUNCIONES: «Show you their hand» solo da información (S.known); en la carta 6 el rival elige cuál de su mano y cuál de su descarte; la carta K prohíbe el valor elegido el turno siguiente y se ignora la prohibición
// si dejaría al rival sin carta jugable; un empate de tipos descarta ambas cartas y se repite el turno sin cambiar nada más; las prohibiciones de movimiento (8 y J) bloquean todo movimiento de Théoden hacia ese Mago, incluido el extra de la Q.
const VALS=['A',2,3,4,5,6,7,8,9,10,'J','Q','K'];
const TYPE={A:'O',2:'D',3:'M',4:'O',5:'D',6:'M',7:'O',8:'D',9:'M',10:'O',J:'D',Q:'M',K:'O'};   // O = Ofensiva, D = Defensiva, M = Manipulación
const BEATS={O:'M',D:'O',M:'D'};   // Ofensiva vence a Manipulación, Defensiva a Ofensiva, Manipulación a Defensiva
const opp=w=>w==='good'?'evil':'good';
function create(rng,o){o=o||{};return{rng,d6:()=>rng.d6(),turn:0,winner:null,pos:{good:1,evil:9,T:5},
  hand:{good:VALS.slice(),evil:VALS.slice()},disc:{good:[],evil:[]},
  block:{good:0,evil:0},          // turnos restantes en los que Théoden no puede acercarse al Mago de ESE bando (lo pone el rival con 8 / J)
  banned:{good:null,evil:null},   // carta que ese bando no puede jugar este turno (K)
  randNext:{good:false,evil:false},known:{good:null,evil:null},log:[],
  decide:(k,opts,c)=>opts[0]}}
const pick=(S,sd,k,opts,c)=>{if(opts.length===1)return opts[0];return S.decide(k,opts.slice(),Object.assign({side:sd},c||{}))};
const refill=(S,sd)=>{if(!S.hand[sd].length){S.hand[sd]=S.disc[sd];S.disc[sd]=[];S.log.push({e:'refill',side:sd})}};
function playable(S,sd){let h=S.hand[sd].slice();const b=S.banned[sd];if(b!=null&&h.some(v=>v!==b))h=h.filter(v=>v!==b);return h}
function chooseCard(S,sd){refill(S,sd);const opts=playable(S,sd);if(S.randNext[sd]){S.randNext[sd]=false;const c=opts[Math.floor(S.rng()*opts.length)];S.log.push({e:'randomCard',side:sd,card:c});return c}
  return pick(S,sd,'card',opts)}
const toward=(S,sd)=>sd==='good'?-1:1;   // dirección hacia el Mago de ese bando
function moveT(S,sd,n){for(let i=0;i<n;i++){if(S.block[sd]>0){S.log.push({e:'blocked',side:sd});return false}   // block[x]>0: Théoden no puede acercarse al Mago de x (8 / J del rival)
    S.pos.T+=toward(S,sd);if(S.pos.T===S.pos[sd]){S.winner=sd;return true}}return true}
// efectos de carta; `w` = ganador, `v` = valor jugado
function effect(S,w,v){const o=opp(w);
  switch(v){
    case 4:S.known[w]=S.hand[o].slice();S.log.push({e:'showHand',side:w});break;
    case 5:if(S.disc[w].length){const c=pick(S,w,'recover',S.disc[w].slice());S.disc[w].splice(S.disc[w].indexOf(c),1);S.hand[w].push(c);S.log.push({e:'recover',side:w,card:c})}break;
    case 6:if(S.hand[o].length&&S.disc[o].length){const a=pick(S,o,'swapOut',S.hand[o].slice()),b=pick(S,o,'swapIn',S.disc[o].slice());S.hand[o].splice(S.hand[o].indexOf(a),1);S.disc[o].splice(S.disc[o].indexOf(b),1);S.hand[o].push(b);S.disc[o].push(a);S.log.push({e:'swap',side:o,out:a,in:b})}break;
    case 7:if(S.hand[o].length){const c=pick(S,o,'discard',S.hand[o].slice());S.hand[o].splice(S.hand[o].indexOf(c),1);S.disc[o].push(c);S.log.push({e:'discard',side:o,card:c})}break;
    case 8:S.block[o]=Math.max(S.block[o],1);break;     // [el efecto vale para el turno SIGUIENTE]
    case 9:S.randNext[o]=true;break;
    case 10:if(S.hand[o].length){const i=Math.floor(S.rng()*S.hand[o].length);const c=S.hand[o].splice(i,1)[0];S.disc[o].push(c);S.log.push({e:'discardRandom',side:o,card:c})}break;
    case 'J':S.block[o]=Math.max(S.block[o],2);break;    // «para los dos turnos siguientes»
    case 'Q':if(!S.winner)moveT(S,w,1);break;
    case 'K':{const c=pick(S,w,'ban',VALS.slice());S.banned[o]=c;S.log.push({e:'ban',side:w,card:c});break}}}
// un turno de duelo; `cards` permite fijar las cartas (pruebas): {good,evil}
function playTurn(S,cards){if(S.winner)return S.winner;S.turn++;
  // las prohibiciones y bloqueos «del turno siguiente» pasan a estar activos ahora
  const act={block:{good:S.block.good,evil:S.block.evil}};
  let g,e,guard=0,tied=false;
  for(;;){if(guard++>50)break;g=cards&&cards.good!=null?cards.good:chooseCard(S,'good');e=cards&&cards.evil!=null?cards.evil:chooseCard(S,'evil');
    S.hand.good.splice(S.hand.good.indexOf(g),1);S.hand.evil.splice(S.hand.evil.indexOf(e),1);
    S.log.push({e:'reveal',good:g,evil:e});
    if(BEATS[TYPE[g]]===TYPE[e]||BEATS[TYPE[e]]===TYPE[g])break;
    S.disc.good.push(g);S.disc.evil.push(e);S.log.push({e:'drawDuel'});tied=true;   // mismo tipo: ambas cartas se descartan y se repite el turno
    if(cards)break;tied=false}
  S.banned={good:null,evil:null};
  const wsd=tied?null:BEATS[TYPE[g]]===TYPE[e]?'good':BEATS[TYPE[e]]===TYPE[g]?'evil':null;
  if(wsd){const v=wsd==='good'?g:e;
    // el bloqueo activo se consume al terminar el turno (se decide antes con el valor que tenía al empezar)
    moveT(S,wsd,1);if(!S.winner)effect(S,wsd,v)}
  // los bloqueos pasan: los que ya estaban activos este turno caducan 1; los recién creados (8/J) empiezan a contar desde ahora
  for(const sd of ['good','evil']){const before=act.block[sd];if(before>0)S.block[sd]=Math.max(0,S.block[sd]-1)}
  // «Both players then discard their cards»: las cartas jugadas se descartan DESPUÉS de aplicar el efecto; quien se queda sin cartas recoge su descarte
  if(!tied){S.disc.good.push(g);S.disc.evil.push(e)}
  refill(S,'good');refill(S,'evil');
  return S.winner}
function play(S,maxTurns){let t=0;while(!S.winner&&t++<(maxTurns||400))playTurn(S);return S.winner}
module.exports={VALS,TYPE,BEATS,create,playTurn,play,effect,moveT,chooseCard,playable};
