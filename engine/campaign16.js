'use strict';
// Campaña «Defence of the North» [16-p46-49]: tres campañas cortas (18 escenarios) enlazadas; el ganador de cada escenario da un bonus o una penalización en el siguiente.
// Uso: S.campaign = { kind:'north', results:{ <n|id>:'good'|'evil'|'draw' } }  (n = número del escenario en el libro).
// ASUNCIONES (el libro no las aclara): cada bloque de bonus está bajo el nombre del escenario ORIGEN (su ganador da el bonus del escenario que se nombra dentro del bloque);
// un empate no da bonus ni penalización salvo la regla de empates de «The Tide Turns» (para la campaña de Mirkwood) y de «Battle under the Trees» (para la de Lothlórien):
// en esas campañas un escenario empatado cuenta como ganado por el bando que ganó el escenario origen [16-p47-48];
// «Grimbeorn» entra en el escenario Battle under the Trees al inicio de la 4.ª Fase de Movimiento Buena, por el borde que elija el Bien (el libro no fija el borde).
const ORDER=[
  {n:1,id:'carnen'},{n:2,id:'hostsClash'},{n:3,id:'plainsErebor'},{n:4,id:'deathBrand'},{n:5,id:'dainLast'},{n:6,id:'retreatErebor'},{n:7,id:'siegeErebor'},{n:8,id:'tideTurns'},
  {n:9,id:'gollumEscape'},{n:10,id:'uneasyAlliance'},{n:11,id:'attackBeornings'},{n:12,id:'burningMirkwood'},{n:13,id:'battleTrees'},
  {n:14,id:'crossingAnduin'},{n:15,id:'attackLorien'},{n:16,id:'trappedBoth'},{n:17,id:'finalLorien'},{n:18,id:'fallDolGuldur'}];
// [desde, ganador, destino, efecto, página impresa]
const T=[
  [1,'good','hostsClash','heroRr1Good','46'],[1,'evil','hostsClash','heroRr1Evil','46'],
  [2,'good','plainsErebor','tieGood','46'],[2,'evil','plainsErebor','tieEvil','46'],
  [3,'good','deathBrand','brandFateRr','46'],[3,'evil','deathBrand','dainMight1','46'],
  [4,'good','dainLast','dainMightFree','46'],[4,'evil','dainLast','ihd9','46'],
  [5,'good','retreatErebor','deploy15','47'],[5,'evil','retreatErebor','heirsCourage','47'],
  [6,'good','siegeErebor','kill30','47'],[6,'evil','siegeErebor','kill40','47'],
  [7,'good','tideTurns','emperorMinus1','47'],[7,'evil','tideTurns','emperorRr','47'],
  [9,'good','burningMirkwood','taurielRr1','48'],[9,'evil','burningMirkwood','treeDirRr','48'],
  [10,'good','burningMirkwood','razgushMight1','48'],[10,'evil','burningMirkwood','orcPoison','48'],
  [11,'good','battleTrees','grimbeorn','48'],[11,'evil','battleTrees','evilPriorityOnce','48'],
  [12,'good','battleTrees','taurielRrAll','48'],[12,'evil','battleTrees','razgushRrAll','48'],
  [14,'good','attackLorien','goodPriorityOnce','49'],[14,'evil','attackLorien','decayRr','49'],
  [15,'good','trappedBoth','end11','49'],[15,'evil','trappedBoth','orophinMight1','49'],
  [16,'good','finalLorien','heroRr1Good','49'],[16,'evil','finalLorien','rumilOrophinMight1','49'],
  [17,'good','fallDolGuldur','breakStoneRr','49'],[17,'evil','fallDolGuldur','galadrielWill3','49']];
const byKey=k=>ORDER.find(o=>o.n===k||o.id===k);
// Reglas de empate [16-p47-48]: el ganador del escenario 8 (campaña de Mirkwood, escenarios 9-13) y del 13 (campaña de Lothlórien, 14-18)
const DRAW_OWNER=n=>n>=9&&n<=13?8:n>=14&&n<=18?13:null;
const raw=(C,o)=>{const r=C&&C.results;if(!r)return null;const v=r[o.n]||r[o.id];return v==='good'||v==='evil'||v==='draw'?v:null};
function winnerOf(C,o){const v=raw(C,o);if(v!=='draw')return v;const ow=DRAW_OWNER(o.n);if(!ow)return null;const w=raw(C,byKey(ow));return w==='good'||w==='evil'?w:null}   // un empate sin regla de empates no da bonus
function fxFor(C,id){const out=[];for(const [from,win,to,fx] of T){const o=ORDER.find(q=>q.n===from);if(winnerOf(C,o)!==win)continue;if(to===id)out.push(fx)}return out}
const has=(S,k)=>!!(S&&S.campaign&&S.campaign.kind==='north'&&fxFor(S.campaign,S.scenarioId).includes(k));
// Composición: «Death of Brand» Mal → solo nueve Enanos de las Colinas de Hierro con lanza; «Attack on the Beornings» Bien → Grimbeorn se une al Bien [16-p46,48]
function partFor(id,PART,C){const p=PART[id];if(!p||!C)return p;const fx=fxFor(C,id);if(!fx.length)return p;const q={good:p.good.slice(),evil:p.evil.slice()};
  if(fx.includes('ihd9'))q.good=q.good.map(s=>/^12 Iron Hills Dwarves with spear$/i.test(s)?'9 Iron Hills Dwarves with spear':s);
  if(fx.includes('grimbeorn'))q.good.push('Grimbeorn');
  return q}
// Si un escenario de la campaña acaba en empate, cuenta como ganado por quien dicta la regla de empates [16-p47-48]
function fixDraw(S,id,r){if(!r||r.winner!=='draw'||!S.campaign||S.campaign.kind!=='north')return r;const o=byKey(id);if(!o)return r;const ow=DRAW_OWNER(o.n);if(!ow)return r;
  const w=raw(S.campaign,byKey(ow));if(w!=='good'&&w!=='evil')return r;return Object.assign({},r,{winner:w,why:r.why+' — empate: cuenta como victoria '+(w==='good'?'del Bien':'del Mal')+' por la campa\u00f1a [16-p47-48]'})}
function add(S,name,fn,mode){const H=S.scenarioHooks;const old=H[name];
  H[name]=(...a)=>{const r=old?old(...a):undefined;const q=fn(...a);
    if(mode==='or')return r||q;if(mode==='sum')return(r||0)+(q||0);if(mode==='first')return r||q;return q!==undefined&&q!==null&&q!==false&&q!==0?q:r}}
function install(S,id){const C=S.campaign;if(!C)return;const fx=fxFor(C,id);if(!fx.length)return;S.campFx16=fx;S.scenarioHooks=Object.assign({},S.scenarioHooks||{});
  const H=S.scenarioHooks,has2=k=>fx.includes(k),G=require('./geom'),g=require('./game');
  const setMight=(rx,n,sd)=>{for(const m of S.models.filter(x=>rx.test(x.name||'')&&(!sd||x.side===sd)))m.might=Math.min(m.might,n)};
  const named=(rx,sd)=>(S2,m)=>m.side===sd&&rx.test(m.name||'');
  if(has2('heroRr1Good'))add(S,'fightRr1',(S2,wm)=>wm.side==='good'&&!!wm.hero,'or');   // los Héroes Buenos repiten los 1 para Herir al golpear
  if(has2('heroRr1Evil'))add(S,'fightRr1',(S2,wm)=>wm.side==='evil'&&!!wm.hero,'or');
  if(has2('tieGood'))S.campTie='good';if(has2('tieEvil'))S.campTie='evil';
  if(has2('brandFateRr'))add(S,'fateRr',named(/^Brand/i,'good'),'or');
  if(has2('dainMight1'))setMight(/^D[a\u00e1]in/i,1,'good');
  if(has2('dainMightFree'))add(S,'mightFree',named(/^D[a\u00e1]in/i,'good'),'or');
  if(has2('kill30'))S.seNeed=30;if(has2('kill40'))S.seNeed=40;
  if(has2('heirsCourage'))add(S,'moveStart',(S2,sd)=>{if(sd!=='good')return;for(const m of S2.models.filter(x=>x.alive&&!x.exited&&x.pos&&/^(Bard II|Thorin III)/i.test(x.name||'')).sort((a,b)=>a.id-b.id)){
      const ok=g.courageTest(S2,m,'campa\u00f1a: Retirada a Erebor',0,true);S2.emit({e:'campHeirCourage',id:m.id,ok},'16-p47');if(!ok)m.campHold=S2.turn}},'first');   // sin movimiento ese turno si falla (siempre se tira: sin Valor autom\u00e1tico)
  if(has2('emperorMinus1'))add(S,'courageMod',(S2,m)=>/^The Dragon Emperor/i.test(m.name||'')&&m.side==='evil'&&S2.models.some(h=>h.alive&&h.side==='good'&&h.hero&&G.dist(h.pos,m.pos)-h.r-m.r<=12+1e-9)?-1:0,'sum');
  if(has2('emperorRr'))add(S,'courageRr',named(/^The Dragon Emperor/i,'evil'),'or');
  if(has2('taurielRr1'))add(S,'fightRr1',named(/^Tauriel/i,'good'),'or');
  if(has2('taurielRrAll'))add(S,'woundReroll',named(/^Tauriel/i,'good'),'or');
  if(has2('razgushRrAll'))add(S,'woundReroll',named(/^Razg/i,'evil'),'or');
  if(has2('treeDirRr'))S.bmDirRr=true;
  if(has2('razgushMight1'))setMight(/^Razg/i,1,'evil');
  if(has2('orcPoison'))for(const m of S.models.filter(x=>x.side==='evil'&&!x.isMount&&(x.kw||[]).includes('Orc'))){m.poisonedMelee=true;m.poisonedMissile=true}   // Armas Envenenadas en todas sus armas
  if(has2('orophinMight1'))setMight(/^Orophin/i,1,'good');
  if(has2('rumilOrophinMight1')){setMight(/^Orophin/i,1,'good');setMight(/^R[u\u00fa]mil/i,1,'good')}
  if(has2('decayRr'))add(S,'castRr',(S2,m,pw)=>m.side==='evil'&&!!pw&&pw.name==='Decay','or');
  if(has2('breakStoneRr'))add(S,'castRr',(S2,m,pw)=>m.side==='good'&&/^Galadriel/i.test(m.name||'')&&!!pw&&pw.name==='Break Stone','or');
  if(has2('galadrielWill3'))for(const m of S.models.filter(x=>x.side==='good'&&/^Galadriel/i.test(x.name||'')))m.will=Math.min(m.will,3);
  if(has2('end11'))S.campEnd11=true;
  const seize=[];if(has2('goodPriorityOnce'))seize.push('good');if(has2('evilPriorityOnce'))seize.push('evil');
  if(seize.length){S.seize=S.seize||{};
    add(S,'priority',(S2)=>{for(const sd of seize){if(S2.seize[sd])continue;if(!S2.decide('seizePriority',{side:sd,S:S2},[false,true]))continue;S2.seize[sd]=true;S2.emit({e:'seizePriority',side:sd},'16-p48-49');return sd}return null},'first')}   // una vez por partida el jugador elige tener Prioridad
  if(has2('grimbeorn')){const gr=S.models.find(x=>x.side==='good'&&/^Grimbeorn/i.test(x.name||''));
    if(gr){gr.alive=false;gr.deployed=false;gr.reserve=true;gr.pos=null;S.gbAside=true;
      add(S,'moveStart',(S2,sd)=>{if(sd!=='good'||S2.turn!==4||!S2.gbAside)return;const edge=S2.decide('reinforceEdge',{model:gr,S:S2},['N','E','S','W']);   // [16-p48] entra al inicio de la 4.ª Fase de Movimiento Buena, ya en forma de oso
        S2.gbAside=false;gr.reserve=false;gr.deployed=true;gr.alive=true;gr.wounds=gr.P0.W;require('./abilities').forceBear(S2,gr);require('./scenarios').enter(S2,gr,edge);S2.emit({e:'grimbeornEnters',edge},'16-p48')},'first')}}
}
module.exports={ORDER,T,fxFor,has,partFor,fixDraw,install,byKey,winnerOf,DRAW_OWNER};
