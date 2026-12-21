'use strict';
// Campaña «War in Rohan» [15-p56-59]: 18 escenarios enlazados; el resultado de cada uno da un bonus o una penalización en el siguiente(s).
// Uso: S.campaign = { kind:'rohan', results:{ <n|id>:'good'|'evil' } }  (n = número de la lista de la campaña).
// ASUNCIONES (el libro no las aclara): cada bloque de bonus está bajo el nombre del escenario ORIGEN (el resultado de «Burning of the Westfold» da el bonus de «First Battle of the Fords of Isen», etc.);
// «Last March of the Ents» alimenta al Uruk-hai Retreat (Ents con 2 Heridas / S5 de los árboles) y «Éomer's Return» al Uruk-hai Retreat (10 Uruk-hai / 3" del borde oeste);
// un empate no da bonus ni penalización; «Grishnákh's End» y «The White Wizard» son minijuegos: sus resultados se pasan igual en results y sus bonus se leen con `miniFx`.
const ORDER=[
  {n:1,id:'burningWestfold',name:'Burning of the Westfold'},{n:2,id:'fords1',name:'First Battle of the Fords of Isen'},{n:3,id:'fords2',name:'Second Battle of the Fords of Isen'},
  {n:4,id:'ambushNight',name:'Ambush at Night'},{n:5,id:'grishnakhEnd',name:"Grishnakh's End"},{n:6,id:'whiteWizard',name:'The White Wizard'},
  {n:7,id:'wargAttack',name:'Warg Attack'},{n:8,id:'raiseLadders',name:'Raise the Ladders'},{n:9,id:'wallsHelms',name:"The Walls of Helm's Deep"},
  {n:10,id:'plantCharges',name:'Plant the Charges'},{n:11,id:'deepingWall',name:'The Deeping Wall is Breached'},{n:12,id:'retreatHornburg',name:'Retreat to the Hornburg'},
  {n:13,id:'causeway',name:'The Causeway'},{n:14,id:'fallBackKeep',name:'Fall Back to the Keep'},{n:15,id:'rideOut',name:'Ride Out'},
  {n:16,id:'eomersReturn',name:"Eomer's Return"},{n:17,id:'entsWar',name:'Last March of the Ents'},{n:18,id:'urukRetreat',name:'Uruk-hai Retreat'}];
// [desde, ganador, destino(s), efecto, página]
const T=[
  [1,'good','fords1','elfhelmPlus1','57'],[1,'evil','fords1','elfhelmMinus1','57'],
  [2,'good','fords2','cavalryAfter','57'],[2,'evil','fords2','evilPriorityT1','57'],
  [3,'good','wargAttack','enter2','57'],[3,'evil','wargAttack','theodenMight1','57'],
  [4,'good','grishnakhEnd','merryPippinRedraw','57'],[4,'evil','grishnakhEnd','grishRedraw','57'],
  [5,'good',['entsWar','ents'],'entsEast9','57'],[5,'evil',['entsWar','ents'],'treebeardMight1','57'],
  [6,'good','eomersReturn','gandalfCastRr','58'],[6,'evil','eomersReturn','gandalfCastMinus1','58'],
  [7,'good','raiseLadders','ladderRr','58'],[7,'evil','raiseLadders','aragornMight1','58'],
  [8,'good','wallsHelms','kill30','58'],[8,'evil','wallsHelms','kill40','58'],
  [9,'good','plantCharges','demoEast6','58'],[9,'evil','plantCharges','legolasMight1','58'],
  [10,'good','deepingWall','heroFate1','58'],[10,'evil','deepingWall','proneT1','58'],
  [11,'good','retreatHornburg','out8','58'],[11,'evil','retreatHornburg','out12','58'],
  [12,'good','causeway','gateW2','59'],[12,'evil','causeway','evilRr1','59'],
  [13,'good','fallBackKeep','rr1AragornGimli','59'],[13,'evil','fallBackKeep','aragornGimliMight1','59'],
  [14,'good','rideOut','theodenFreeCombat','59'],[14,'evil','rideOut','evilAutoPriority','59'],
  [15,'good','eomersReturn','goodAutoPriority','59'],[15,'evil','eomersReturn','evilAutoPriority','59'],
  [16,'good','urukRetreat','uruk10','59'],[16,'evil','urukRetreat','deploy3W','59'],
  [17,'good','urukRetreat','treeS5','59'],[17,'evil','urukRetreat','ent2W','59']];
const byKey=k=>ORDER.find(o=>o.n===k||o.id===k);
const winnerOf=(C,o)=>{const r=C&&C.results;if(!r)return null;const v=r[o.n]||r[o.id];return v==='good'||v==='evil'?v:null};
function fxFor(C,id){const out=[];for(const [from,win,to,fx] of T){const o=ORDER.find(q=>q.n===from);if(winnerOf(C,o)!==win)continue;if(Array.isArray(to)?to.includes(id):to===id)out.push(fx)}return out}
const has=(S,k)=>!!(S&&S.campaign&&fxFor(S.campaign,S.scenarioId).includes(k));
const miniFx=(C,id,k)=>fxFor(C,id).includes(k);
const NEED={wallsHelms:{kill30:30,kill40:40}};
// composición de hooks sobre una copia (el HOOK global no se toca)
function add(S,name,fn,mode){const H=S.scenarioHooks;const old=H[name];
  H[name]=(...a)=>{const r=old?old(...a):undefined;const q=fn(...a);
    if(mode==='or')return r||q;if(mode==='sum')return(r||0)+(q||0);if(mode==='first')return r||q;return q!==undefined&&q!==null&&q!==false&&q!==0?q:r}}
const get=(S,rx,sd)=>S.models.find(m=>(!sd||m.side===sd)&&rx.test(m.name||''));
function install(S,id){const C=S.campaign;if(!C)return;const fx=fxFor(C,id);if(!fx.length)return;S.campFx15=fx;S.scenarioHooks=Object.assign({},S.scenarioHooks||{});
  const H=S.scenarioHooks,has2=k=>fx.includes(k);
  const setMight=(rx,n,sd)=>{for(const m of S.models.filter(x=>rx.test(x.name||'')&&(!sd||x.side===sd)))m.might=Math.min(m.might,n)};
  if(has2('theodenMight1'))setMight(/^Th[eé]oden/i,1,'good');
  if(has2('treebeardMight1'))setMight(/^Treebeard/i,1,'good');
  if(has2('aragornMight1'))setMight(/^Aragorn/i,1,'good');
  if(has2('legolasMight1'))setMight(/^Legolas/i,1,'good');
  if(has2('aragornGimliMight1')){setMight(/^Aragorn/i,1,'good');setMight(/^Gimli/i,1,'good')}
  if(has2('proneT1'))for(const m of S.models.filter(x=>x.side==='good'&&x.prone))m.campProne=true;
  if(has2('heroFate1'))for(const m of S.models.filter(x=>x.side==='good'&&x.hero))m.fate=1;   // [15-p58]: cada Héroe Bueno empieza con 1 punto de Destino (sustituye al 0 del escenario)
  if(has2('gateW2')&&S.cwGate&&S.cwGate.gate){S.cwGate.gate.wounds=2;if(S.cwGate.gate.W!=null)S.cwGate.gate.W=2}
  if(has2('gandalfCastRr'))add(S,'castRr',(S2,m)=>m.side==='good'&&/^Gandalf/i.test(m.name||''),'or');
  if(has2('gandalfCastMinus1'))add(S,'castBonus',(S2,m)=>m.side==='good'&&/^Gandalf/i.test(m.name||'')?-1:0,'sum');
  if(has2('evilRr1'))add(S,'fightRr1',(S2,wm)=>wm.side==='evil','or');
  if(has2('rr1AragornGimli'))add(S,'fightRr1',(S2,wm)=>wm.side==='good'&&/^(Aragorn|Gimli)/i.test(wm.name||''),'or');
  if(has2('ladderRr'))S.ladderRr=/^(Aragorn|Legolas|Gimli)/i;   // lo lee fortress.js al derribar una escala
  if(has2('theodenFreeCombat')){S.campOnce=S.campOnce||{};
    add(S,'freeHeroicCombat',(S2,h)=>h.side==='good'&&/^Th[eé]oden/i.test(h.name||'')&&!S2.campOnce.theoden,'or');
    const old=H.freeUsed;H.freeUsed=(S2,h)=>{if(old)old(S2,h);if(h.side==='good'&&/^Th[eé]oden/i.test(h.name||''))S2.campOnce.theoden=true}}
  const seizeSides=[];if(has2('goodAutoPriority'))seizeSides.push('good');if(has2('evilAutoPriority'))seizeSides.push('evil');
  if(seizeSides.length){S.seize=S.seize||{};
    add(S,'priority',(S2)=>{for(const sd of seizeSides){if(S2.seize[sd])continue;if(!S2.decide('seizePriority',{side:sd,S:S2},[false,true]))continue;S2.seize[sd]=true;S2.emit({e:'seizePriority',side:sd},'15-p59');return sd}return null},'first')}
  if(has2('evilPriorityT1')){add(S,'priority',(S2)=>S2.turn===1?'evil':null,'first')}   // Segundo Combate de los Vados: Prioridad Malvada en el primer turno
}
module.exports={ORDER,T,fxFor,has,miniFx,install,byKey,winnerOf,NEED};
// opciones de los minijuegos según la campaña [15-p57-58]
module.exports.miniOpts=function(C,miniId){const f=k=>miniFx(C,miniId,k);
  if(miniId==='grishnakhEnd')return{merryPippinRedraw:f('merryPippinRedraw'),grishRedraw:f('grishRedraw')};
  if(miniId==='whiteWizard')return{};return{}};
