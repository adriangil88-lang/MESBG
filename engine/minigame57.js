'use strict';
// Minijuego de cartas «Sméagol's Treachery» [17-p57-58] (PDF 58). Reglas propias, NO usa el motor de batalla.
// TEXTO: los 13 Corazones barajados boca abajo en una sola fila = el Camino; el resto (Picas, Tréboles, Diamantes: 39 cartas) forma la baraja; 5 cartas a cada jugador.
// Sam empieza a la izquierda de la carta más occidental, Gollum a la derecha de la más oriental, Frodo sobre la carta central. Gana quien llegue antes a Frodo.
// Primero tira más alto (los empates se repiten); luego se alternan turnos. En su turno: (1) Intentar mover: juega una carta de la mano boca arriba, se muestra al rival la carta del Camino
// a la que intenta pasar (el que mueve no la ve); el rival dice si la jugada es más alta o más baja; si es igual o más alta: se gira la carta del Camino y se mueve encima, y se repite turno («otra jugada»);
// si es más baja: la carta del Camino vuelve boca abajo sin mirarla, no se mueve y el turno termina. (2) Descartar la mano y robar cinco (termina el turno). (3) Sin cartas en la mano: robar cinco (termina el turno).
// ASUNCIONES (el libro no las fija): A=1 (baja), J=11, Q=12, K=13; la carta jugada se descarta siempre (con éxito o sin él); «otra jugada» = puede elegir cualquiera de las tres opciones;
// «llegar a Frodo» = mover sobre la carta central (7.ª de 13; Sam necesita 7 movimientos exitosos y Gollum otros 7); con la baraja vacía se baraja el descarte; sin mano no se puede intentar mover; tope de 400 turnos = empate (solo salvaguarda).
const N=13,MID=6,HAND=5,CAP=400;
const NAME={1:'A',11:'J',12:'Q',13:'K'};const nm=v=>NAME[v]||String(v);
const shuffle=(a,rng)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function create(rng,opts){opts=opts||{};const S={rng,d6:()=>rng.d6(),turn:0,winner:null,log:[],decide:opts.decide||((k,o)=>o[0]),
  path:shuffle([1,2,3,4,5,6,7,8,9,10,11,12,13],rng),up:Array(N).fill(false),pos:{good:-1,evil:N},deck:[],discard:[],hand:{good:[],evil:[]},first:null,side:null};
  const rest=[];for(let s=0;s<3;s++)for(let v=1;v<=13;v++)rest.push(v);S.deck=shuffle(rest,rng);
  for(const sd of ['good','evil'])draw(S,sd);
  if(opts.first==='good'||opts.first==='evil'){S.first=opts.first;S.side=S.first;S.log.push({e:'autoFirst',side:opts.first});return S}   // bonus de campa\u00f1a [17-p76]: Sam (Bien) o Gollum (Mal) tiene autom\u00e1ticamente el primer turno
  let a,b;do{a=S.d6();b=S.d6();S.log.push({e:'rollOff',good:a,evil:b})}while(a===b);S.first=a>b?'good':'evil';S.side=S.first;return S}
function draw(S,sd){for(let i=0;i<HAND;i++){if(!S.deck.length){S.deck=shuffle(S.discard,S.rng);S.discard=[];S.log.push({e:'reshuffle'})}if(!S.deck.length)break;S.hand[sd].push(S.deck.pop())}}
// carta del Camino a la que intenta pasar el bando
const target=(S,sd)=>sd==='good'?S.pos.good+1:S.pos.evil-1;
function options(S,sd){const o=[];const h=S.hand[sd];
  if(h.length){const seen=new Set();h.forEach((v,i)=>{if(!seen.has(v)){seen.add(v);o.push({k:'move',card:v,i})}});o.push({k:'discardHand'})}else o.push({k:'drawHand'});return o}
function attempt(S,sd,a){const h=S.hand[sd];const i=h.indexOf(a.card);h.splice(i,1);S.discard.push(a.card);
  const t=target(S,sd),pc=S.path[t];const ok=a.card>=pc;S.log.push({e:'attempt',side:sd,card:a.card,to:t,pathCard:pc,ok});
  if(!ok)return false;S.up[t]=true;S.pos[sd]=t;if(t===MID)S.winner=sd;return true}
function playTurn(S){if(S.winner)return S.winner;S.turn++;const sd=S.side;
  for(;;){const a=S.decide('action',options(S,sd),sd,S);
    if(a.k==='discardHand'){for(const c of S.hand[sd])S.discard.push(c);S.hand[sd]=[];draw(S,sd);S.log.push({e:'discardHand',side:sd});break}
    if(a.k==='drawHand'){draw(S,sd);S.log.push({e:'drawHand',side:sd});break}
    if(!attempt(S,sd,a))break;if(S.winner)return S.winner}
  S.side=sd==='good'?'evil':'good';if(!S.winner&&S.turn>=CAP)S.winner='draw';return S.winner}
// política por defecto: conoce las cartas del Camino ya giradas y sus propias cartas; juega la carta más baja que supere la mayor probable; si la mano es floja la descarta
function defaultDecide(S0){return(k,o,sd,S)=>{if(k!=='action')return o[0];const mv=o.filter(a=>a.k==='move');if(!mv.length)return o[0];
  const best=mv.reduce((b,a)=>a.card>b.card?a:b);if(best.card<8&&o.some(a=>a.k==='discardHand')&&S.rng.d6()>=3)return o.find(a=>a.k==='discardHand');
  return best.card>=9?mv.reduce((b,a)=>(a.card>=9&&a.card<b.card)?a:b,best):best}}
function play(seed,opts){const S=create(require('./rng').makeRng(seed),opts);if(!(opts&&opts.decide))S.decide=defaultDecide(S);let g=0;while(!S.winner&&g++<1000)playTurn(S);return S}
module.exports={defaultDecide,N,MID,HAND,create,options,attempt,playTurn,play,target,nm};
