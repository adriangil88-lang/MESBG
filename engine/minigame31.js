'use strict';
// Minijuego de cartas «Gandalf contra el Rey Brujo» [14-p31] (página 32 del PDF). Reglas propias, NO usa el motor de batalla.
// Rejilla de Corazones: columnas [A,2,3,4] [5,6,7,8] [9,10,J,Q] [K (fila 2)]; adyacente incluye diagonal.
// ASUNCIONES (el libro no las fija): "la mitad" se redondea hacia arriba (regla general de MESBG); una carta jugada sale de la mano;
// con la mano vacía el jugador no juega carta ese turno; las reglas extra se disparan al CAMBIAR a cumplirse (no cada paso).
const GRID={1:[0,0],2:[0,1],3:[0,2],4:[0,3],5:[1,0],6:[1,1],7:[1,2],8:[1,3],9:[2,0],10:[2,1],11:[2,2],12:[2,3],13:[3,1]};   // A=1 J=11 Q=12 K=13
const adj=(a,b)=>{const p=GRID[a],q=GRID[b];return a!==b&&Math.abs(p[0]-q[0])<=1&&Math.abs(p[1]-q[1])<=1};
const neighbours=c=>Object.keys(GRID).map(Number).filter(k=>adj(c,k));
const NAME={1:'A',11:'J',12:'Q',13:'K'};const nm=v=>NAME[v]||String(v);
function create(rng,opts){opts=opts||{};const d6=()=>rng.d6();const clubs=[1,2,3,4,5,6,7,8,9,10,11,12,13];for(let i=clubs.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[clubs[i],clubs[j]]=[clubs[j],clubs[i]]}
  return{rng,d6,pos:{G:1,W:13,P:null},power:{G:opts.gandalfPower||20,W:20},hand:{G:[1,2,3,4,5,6,7,8,9,10,11,12,13],W:[1,2,3,4,5,6,7,8,9,10,11,12,13]},clubs,turn:0,pippinSlain:false,winner:null,log:[],trig:{gw:false,all:false},immune:false,decide:(k,o)=>o[0]}}
const lose=(S,who,n)=>{S.power[who]=Math.max(0,S.power[who]-n);if(S.power[who]===0&&!S.winner)S.winner=who==='G'?'evil':'good'};
const other=w=>w==='G'?'W':'G';
function extra(S){const{G,W,P}=S.pos;const gw=G===W&&P!==G;const all=G===W&&P===G;
  if(gw&&!S.trig.gw){const n=Math.ceil(S.power.G/2);S.log.push({e:'halfG',n});lose(S,'G',n)}
  if(all&&!S.trig.all){const n=Math.ceil(S.power.W/2);S.log.push({e:'halfW',n});lose(S,'W',n)}
  S.trig.gw=gw;S.trig.all=all}
function effect(S,who,v){S.mover=who;const opp=other(who);  const dmg=(t,n)=>{if(t==='G'&&S.immune)return;lose(S,t,n)};const gain=(t,n)=>{S.power[t]+=n};
  const d3=()=>Math.ceil(S.d6()/2);
  switch(v){
    case 1:gain(who,3);break;
    case 2:dmg(opp,1);break;
    case 3:dmg(opp,adj(S.pos[who],S.pos[opp])?3:1);break;
    case 4:gain(who,d3());break;
    case 5:{if(opp==='G'&&S.immune)break;const n=Math.min(S.power[opp],d3());lose(S,opp,n);gain(who,n);break}
    case 6:{const r=S.d6();if(r>=3)gain(who,2);else if(r<=2)lose(S,who,2);break}
    case 7:{if(opp==='G'&&S.immune)break;lose(S,opp,1);if(!S.winner){const ns=neighbours(S.pos[opp]);const to=S.decide('move7',ns);if(to!=null&&ns.includes(to)){S.pos[opp]=to;extra(S)}}break}
    case 8:{if(opp==='G'&&S.immune)break;const h=S.hand[opp];if(h.length){h.splice(Math.floor(S.rng()*h.length),1)}break}
    case 9:{if(opp==='G'&&S.immune)break;let n=0;for(let i=0;i<4;i++)if(S.d6()>=4)n++;lose(S,opp,n);break}
    case 10:{const r=S.d6();if(r<=3){if(!S.immune)lose(S,'G',2)}else lose(S,'W',2);break}
    case 11:dmg(opp,2);break;
    case 12:S.immune=true;break;                                                 // Q: Gandalf ignora todos los efectos hasta el final del turno (literal: lo aplique quien lo aplique)
    case 13:dmg(opp,S.d6());break}}
function playTurn(S,cG,cW){if(S.winner)return S.winner;S.turn++;S.immune=false;
  const take=(w,c)=>{const h=S.hand[w];const i=h.indexOf(c);if(i<0)return false;h.splice(i,1);return true};
  const okG=cG!=null&&take('G',cG),okW=cW!=null&&take('W',cW);
  if(okG){S.pos.G=cG;extra(S);if(!S.winner)effect(S,'G',cG)}
  if(S.winner)return S.winner;
  if(okW){S.pos.W=cW;extra(S);if(!S.winner)effect(S,'W',cW)}
  if(S.winner)return S.winner;
  if(!S.pippinSlain&&S.clubs.length){S.pos.P=S.clubs.shift();extra(S)}                    // Pippin se coloca sin aplicar efectos
  if(S.winner)return S.winner;
  if(!S.pippinSlain&&S.pos.P!=null&&S.pos.P===S.pos.W&&S.pos.G!==S.pos.W){S.pippinSlain=true;S.pos.P=null;S.log.push({e:'pippinSlain'});extra(S)}   // al final del turno
  S.immune=false;return S.winner}
function play(seed,pol,opts){const rng=require('./rng').makeRng(seed);const S=create(rng,opts);pol=pol||{};
  for(let t=0;t<40&&!S.winner;t++){const cG=S.hand.G.length?(pol.G?pol.G(S):S.hand.G[Math.floor(rng()*S.hand.G.length)]):null,cW=S.hand.W.length?(pol.W?pol.W(S):S.hand.W[Math.floor(rng()*S.hand.W.length)]):null;if(cG==null&&cW==null)break;playTurn(S,cG,cW)}
  return S}
module.exports={GRID,adj,neighbours,create,playTurn,play,effect,extra,nm};
