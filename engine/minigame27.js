'use strict';
// Minijuego de cartas «El Paso de Caradhras» [17-p27-28] (páginas 27-28 del PDF). Reglas propias, NO usa el motor de batalla.
// Rejilla de 26 cartas (Corazones + Diamantes barajados, boca abajo): 4 filas de 6,7,7,6 cartas, columnas x=0..6 (oeste → este). La columna más oriental (x=6) solo tiene las dos cartas centrales.
// El Mal tiene Picas + Tréboles (26 cartas). Cada turno: 1) el Mal coloca una carta boca abajo; 2) el Bien mueve a cada miembro de la Comunidad (a otra carta, en cualquier dirección: 8 vecinas);
// 3) el Mal la revela: los miembros en una carta del mismo número (las figuras cuentan) sufren una Herida (Hobbits 2, el resto 3); 4) Reglas extras: el Mal puede jugar otra carta para enterrar.
// ASUNCIONES (el libro no las fija): «cualquier dirección» incluye diagonales; Legolas se mueve hasta dos espacios (uno o dos); no se puede mover SOBRE una carta enterrada ni acabar en ella;
// cada miembro debe moverse a otra carta si puede; se sale del tablero con un espacio hacia el este desde una carta de la columna más oriental (x=6), y Legolas puede entrar y salir en el mismo movimiento;
// los miembros pueden compartir carta; la carta que se coloca/revela sale de la mano; para enterrar, el número es el de la carta de la mano que se juega para ello;
// los cinco abatidos/salidos se comprueban en cuanto ocurren (la salida de cinco gana antes de revelar); sin cartas en la mano el Mal no hace nada y el juego sigue; tope de 40 turnos = empate.
const ROWS=[6,7,7,6],COLS=7,EAST=6;
const MEMBERS=[['Frodo Baggins',2],['Samwise Gamgee',2],['Meriadoc Brandybuck',2],['Peregrin Took',2],['Gandalf the Grey',3],['Aragorn',3],['Legolas',3],['Gimli',3],['Boromir',3]];
const PARTICIPANTS=['Frodo Baggins with Sting and Mithril Coat','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took','Gandalf the Grey','Aragorn – Strider with bow','Legolas Greenleaf','Gimli, son of Glóin','Boromir of Gondor with shield'];
const NAME={1:'A',11:'J',12:'Q',13:'K'};const nm=v=>NAME[v]||String(v);
function shuffle(a,rng){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function create(rng,opts){const ranks=[];for(let k=0;k<2;k++)for(let r=1;r<=13;r++)ranks.push(r);
  const field=shuffle(ranks.slice(),rng),cards=[];let i=0;
  for(let y=0;y<ROWS.length;y++)for(let x=0;x<ROWS[y];x++)cards.push({x,y,rank:field[i++],buried:false});
  return{rng,cards,hand:shuffle(ranks.slice(),rng),members:MEMBERS.map(([name,w])=>({name,wounds:w,state:'off',card:null})),buriedCols:[],turn:0,winner:null,log:[],decide:(k,o)=>o[0]}}
const cardAt=(S,x,y)=>S.cards.find(c=>c.x===x&&c.y===y)||null;
const king=(a,b)=>a!==b&&Math.abs(a.x-b.x)<=1&&Math.abs(a.y-b.y)<=1;
const alive=m=>m.state==='on'||m.state==='off';
// Destinos del miembro: cartas alcanzables en 1 espacio (Legolas hasta 2) sin pisar cartas enterradas; 'exit' = salir por el este
function moveDests(S,m){if(!alive(m))return[];if(m.state==='off')return S.cards.filter(c=>c.x===0&&!c.buried);
  const steps=m.name==='Legolas'?2:1,start=m.card,seen=new Map([[start,0]]),q=[start],out=[];let exit=false;
  while(q.length){const c=q.shift(),d=seen.get(c);if(c.x===EAST&&d<steps)exit=true;if(d>=steps)continue;
    for(const n of S.cards)if(!n.buried&&!seen.has(n)&&king(c,n)){seen.set(n,d+1);q.push(n);out.push(n)}}
  return exit?[...out,'exit']:out}
const nOut=(S,st)=>S.members.filter(m=>m.state===st).length;
function checkWin(S){if(S.winner)return S.winner;if(nOut(S,'exited')>=5)S.winner='good';else if(nOut(S,'dead')>=5)S.winner='evil';return S.winner}
function buryOptions(S){const out=[];for(const r of [...new Set(S.hand)])for(const c of S.cards)if(c.rank===r&&!c.buried&&c.x!==EAST&&!S.buriedCols.includes(c.x)&&!S.members.some(m=>m.state==='on'&&m.card===c))out.push({rank:r,card:c});return out}
function playTurn(S){if(S.winner)return S.winner;S.turn++;
  let placed=null;if(S.hand.length){placed=S.decide('evilPlace',[...new Set(S.hand)].sort((a,b)=>a-b));S.hand.splice(S.hand.indexOf(placed),1);S.log.push({e:'place',turn:S.turn})}   // boca abajo
  for(const m of S.members){if(!alive(m))continue;const d=moveDests(S,m);if(!d.length)continue;
    const to=S.decide('move',d,m);if(to==null||!d.includes(to))continue;
    if(to==='exit'){m.state='exited';m.card=null;S.log.push({e:'exit',who:m.name,turn:S.turn});if(checkWin(S))return S.winner}
    else{m.state='on';m.card=to}}
  if(placed!=null){for(const m of S.members)if(m.state==='on'&&m.card.rank===placed){if(m.name==='Frodo Baggins'&&S.frodoIgnore&&!S.frodoIgnUsed){S.frodoIgnUsed=true;S.log.push({e:'ignoredWound',who:m.name,turn:S.turn});continue}m.wounds--;S.log.push({e:'wound',who:m.name,rank:placed,turn:S.turn});if(m.wounds<=0){m.state='dead';m.card=null;S.log.push({e:'buried',who:m.name,turn:S.turn})}}
    if(checkWin(S))return S.winner}
  if(S.hand.length){const o=buryOptions(S);if(o.length){const ch=S.decide('evilBury',[null,...o]);if(ch){S.hand.splice(S.hand.indexOf(ch.rank),1);ch.card.buried=true;S.buriedCols.push(ch.card.x);S.log.push({e:'bury',x:ch.card.x,y:ch.card.y,rank:ch.rank,turn:S.turn})}}}
  if(!S.winner&&S.turn>=40)S.winner='draw';
  return S.winner}
// Bonus de campa\u00f1a «Journey of the Ringbearer» [17-p71]: Bien (Flight to the Ford): Frodo ignora la primera Herida; Mal: antes del primer turno entierra una carta de la columna m\u00e1s occidental (asunci\u00f3n: sin carta de la mano; cuenta como la columna enterrada de esa x)
function applyCampaign(S,fx){fx=fx||[];if(fx.includes('frodoIgnoreWound'))S.frodoIgnore=true;
  if(fx.includes('buryCard')){const o=S.cards.filter(c=>c.x===0&&!c.buried);if(o.length){const ch=S.decide('evilBuryWest',[null,...o]);if(ch){ch.buried=true;S.buriedCols.push(0);S.log.push({e:'bury',x:ch.x,y:ch.y,rank:ch.rank,turn:0,campaign:true})}}}}
function play(seed,pol){const rng=require('./rng').makeRng(seed);const S=create(rng);pol=pol||{};
  S.decide=(k,o,m)=>pol[k]?pol[k](S,o,m):k==='evilBury'?(rng()<0.5?null:o[1+Math.floor(rng()*(o.length-1))]):o[Math.floor(rng()*o.length)];
  while(!S.winner)playTurn(S);return S}
module.exports={applyCampaign,ROWS,COLS,EAST,MEMBERS,PARTICIPANTS,create,cardAt,king,moveDests,buryOptions,playTurn,play,checkWin,nm};
