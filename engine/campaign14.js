'use strict';
// Campaña «Gondor at War» [14-p68-73]: 25 escenarios enlazados; el resultado de cada uno da un bonus o una penalización en escenarios posteriores.
// Uso: S.campaign = { results:{ <n|id>:'good'|'evil' }, notes:{ slayerOfGothmog:'Aragorn' } }  (n = número de la lista de la campaña).
// ASUNCIONES (el libro no las aclara): los bonus «In the Black Gate Scenario» valen para las tres versiones de la Puerta Negra (película y libro) siempre que el modelo nombrado esté en la partida;
// «Evil Victory/Good Victory» = el ganador del escenario de origen; un empate no da bonus ni penalización; el escenario 12 (Llegada del Rey Brujo), el 18 (Destino final) y el 24 (¡Eso sigue contando como uno!)
// son minijuegos: sus resultados se pasan igual en results y sus bonus se leen con `miniFx`.
const ORDER=[
  {n:1,id:'defenceOsgiliath14',name:'Defence of Osgiliath'},{n:2,id:'retakingOsgiliath',name:'Retaking of Osgiliath'},{n:3,id:'ambushIthilien',name:'The Rangers of Ithilien'},
  {n:4,id:'raidingPelargir',name:'Raiding of Pelargir'},{n:5,id:'escapeOsgiliath',name:'Fall of Osgiliath'},{n:6,id:'whiteRider',name:'The White Rider'},
  {n:7,id:'faramirsCharge',name:"Faramir's Charge"},{n:8,id:'pelargirRout',name:'The Battle for Pelargir'},{n:9,id:'atopWalls',name:'Atop the Walls'},
  {n:10,id:'courtyardMT',name:'The Gate is Breached'},{n:11,id:'streetsMT',name:'The Streets of Minas Tirith'},{n:12,id:'witchKingArrival',name:"The Witch-king's Arrival"},
  {n:13,id:'chargeRohirrim',name:'Charge of the Rohirrim'},{n:14,id:'denethorsMadness',name:"Denethor's Madness"},{n:15,id:'warBeastsSouth',name:'War Beasts from the South'},
  {n:16,id:'horseAndSerpent',name:'The Horse and the Serpent'},{n:17,id:'deathOfKing',name:'Death of the King'},{n:18,id:'finalFate',name:'Final Fate of the Witch-king'},
  {n:19,id:'rideFiefdoms',name:'The Ride of the Fiefdoms'},{n:20,id:'griefEomer',name:'The Grief of Eomer'},{n:21,id:'defendGate',name:'Defend the Gates'},
  {n:22,id:'harlondDocks',name:'The Docks of Harlond'},{n:23,id:'deathGothmog',name:'Death of Gothmog'},{n:24,id:'thatStill',name:'That Still Only Counts as One!'},
  {n:25,id:'deadArrive',name:'The Dead Arrive'}];
const BG=['blackGate','blackGateLeft','blackGateRight'];
// [desde, ganador, destino(s), efecto, página]
const T=[
  [1,'good','retakingOsgiliath','forGondor6','69'],[1,'evil','retakingOsgiliath','evilPlusBF','69'],
  [2,'good','escapeOsgiliath','faramirFreeAny','69'],[2,'evil','escapeOsgiliath','faramirMight1','69'],
  [3,'good','warBeastsSouth','mumakW8','69'],[3,'evil','warBeastsSouth','mumakIgnore6','69'],
  [4,'good','pelargirRout','pelargirWestHalf','69'],[4,'evil','pelargirRout','pelargirWestEdge','69'],
  [5,'good','whiteRider','faramirMarch1','69'],[5,'evil','whiteRider','goodEastEdge','69'],
  [6,'good','atopWalls','gandalfWalls','69'],[6,'evil','faramirsCharge','evilShoot1','69'],
  [7,'good','chargeRohirrim','gothmogMight1','70'],[7,'evil','atopWalls','slay35','70'],
  [8,'good','harlondDocks','harbinger','70'],[8,'evil','harlondDocks','orcs12','70'],
  [9,'good','courtyardMT','gandalfCast1','70'],[9,'evil','courtyardMT','gandalfMight1','70'],
  [10,'good','streetsMT','gandalfCast1','70'],[10,'evil','streetsMT','gandalfMight1','70'],
  [11,'good',BG,'pippinFreeCombat','70'],[11,'evil','witchKingArrival','gandalfPower17','70'],
  [12,'good','denethorsMadness','gandalfWill3','70'],[12,'evil','deathOfKing','wkArrival1','70'],
  [13,'good','warBeastsSouth','eomerSpearRr','71'],[13,'evil','warBeastsSouth','evilSeize1','71'],
  [14,'good',BG,'gandalfCastRr','71'],[14,'evil',BG,'gandalfMight1','71'],
  [15,'good','horseAndSerpent','theodenWoundRr','71'],[15,'evil','horseAndSerpent','theodenFate0','71'],
  [16,'good','deathOfKing','theodenResistant','71'],[16,'evil','deathOfKing','wkCast1','71'],
  [17,'good','finalFate','merryPlus2','71'],[17,'evil','finalFate','wkWound5','71'],
  [18,'good',BG,'merryFreeCombat','71'],[18,'evil','deathGothmog','eowynMight0','71'],
  [19,'good','griefEomer','fiefdomsWest','72'],[19,'evil','griefEomer','reinf2','72'],
  [20,'good',BG,'eomerFreeCombat','72'],[20,'evil',BG,'eomerMight1','72'],
  [21,'good','deadArrive','mumakW8','72'],[21,'evil','deadArrive','tusk','72'],
  [22,'good','thatStill','legolasAP7','72'],[22,'evil','deathGothmog','aragornGimliMight1','72'],
  [23,'good',BG,'slayerFight7','73'],[23,'evil',BG,'aragornMight1','73'],
  [24,'good',BG,'legolasRrHit','73'],[24,'evil',BG,'legolasNoDeadlyFight','73'],
  [25,'good',BG,'goodSeize1','73'],[25,'evil',BG,'evilHeroFreeAny','73']];
const byKey=k=>ORDER.find(o=>o.n===k||o.id===k);
const winnerOf=(C,o)=>{const r=C&&C.results;if(!r)return null;const v=r[o.n]||r[o.id];return v==='good'||v==='evil'?v:null};
// efectos activos para el escenario `id` con la campaña C
function fxFor(C,id){const out=[];for(const [from,win,to,fx,pg] of T){const o=ORDER.find(q=>q.n===from);if(winnerOf(C,o)!==win)continue;if(Array.isArray(to)?to.includes(id):to===id)out.push(fx)}return out}
const has=(S,k)=>!!(S&&S.campaign&&fxFor(S.campaign,S.scenarioId).includes(k));
const miniFx=(C,id,k)=>fxFor(C,id).includes(k);
// refuerzo de la lista de participantes (Muelles de Harlond: +12 Orcos de Morannon)
function partFor(id,PART,C){const p=PART[id];if(!p||!C)return p;const fx=fxFor(C,id);if(!fx.length)return p;const q={good:p.good.slice(),evil:p.evil.slice()};
  if(fx.includes('orcs12'))q.evil.push('12 Morannon Orcs: 3 with shield, 3 with spear, 3 with spear & shield, 3 with no additional wargear');   // [14-p70] el libro no reparte el equipo de los 12 extra: se reparte como el resto
  return q}
// composición de hooks sobre una copia (el HOOK global no se toca)
function add(S,name,fn,mode){const H=S.scenarioHooks;const old=H[name];
  H[name]=(...a)=>{const r=old?old(...a):undefined;const q=fn(...a);
    if(mode==='or')return r||q;if(mode==='sum')return(r||0)+(q||0);if(mode==='firstTruthy')return r||q;return q!==undefined&&q!==null&&q!==false&&q!==0?q:r}}
const get=(S,rx,sd)=>S.models.find(m=>(!sd||m.side===sd)&&rx.test(m.name||''));
function install(S,id){const C=S.campaign;if(!C)return;const fx=fxFor(C,id);if(!fx.length)return;S.campFx=fx;S.scenarioHooks=Object.assign({},S.scenarioHooks||{});
  const H=S.scenarioHooks,has2=k=>fx.includes(k),named=(rx,sd)=>get(S,rx,sd);
  // --- puntos de Poder / Voluntad / Heridas al inicio ---
  const setMight=(rx,n,sd)=>{for(const m of S.models.filter(x=>rx.test(x.name||'')&&(!sd||x.side===sd))){m.might=Math.min(m.might,n)}};
  if(has2('faramirMight1'))setMight(/^Faramir/i,1,'good');
  if(has2('gothmogMight1'))setMight(/^Gothmog/i,1,'evil');
  if(has2('gandalfMight1'))setMight(/^Gandalf/i,1,'good');
  if(has2('eowynMight0'))setMight(/^Eowyn/i,0,'good');
  if(has2('aragornGimliMight1')){setMight(/^Aragorn/i,1,'good');setMight(/^Gimli/i,1,'good')}
  if(has2('aragornMight1'))setMight(/^Aragorn/i,1,'good');
  if(has2('eomerMight1'))setMight(/^Eomer/i,1,'good');
  if(has2('theodenFate0')){const t=named(/^Theoden/i,'good');if(t)t.fate=0}
  if(has2('gandalfWill3')){const g=named(/^Gandalf/i,'good');if(g){g.will=3}}
  if(has2('theodenResistant')){const t=named(/^Theoden/i,'good');if(t){t.sr=t.sr||{};t.sr['Resistant to Magic']=true}}
  if(has2('harbinger')){const k=named(/^The King of the Dead/i,'good');if(k){k.sr=k.sr||{};k.sr['Harbinger of Evil']=true}}
  const mumaks=()=>S.models.filter(m=>m.isBeast&&/^Mumak of Harad/i.test(m.name||'')&&m.side==='evil');
  if(has2('mumakW8'))for(const m of mumaks()){m.wounds=8;if(m.P)m.P.W=8;if(m.P0)m.P0.W=8}
  if(has2('tusk'))for(const m of mumaks()){m.sr=m.sr||{};m.sr.Trample={hits:4,S:9};if(m.warBeast)m.warBeast.hits=4}
  if(has2('slayerFight7')){const nm=C.notes&&C.notes.slayerOfGothmog;const m=nm&&S.models.find(x=>x.side==='good'&&new RegExp('^'+nm,'i').test(x.name||''));if(m){m.P.F=7;if(m.P0)m.P0.F=7}}
  // --- hooks ---
  const free=(rx,when)=>(S2,h)=>h.side==='good'&&rx.test(h.name||'')&&(!when||when(S2,h));
  if(has2('faramirFreeAny'))add(S,'freeHeroicAny',free(/^Faramir/i),'or');
  if(has2('faramirMarch1'))add(S,'freeHeroicMove',free(/^Faramir/i,S2=>S2.turn===1),'or');
  if(has2('pippinFreeCombat'))add(S,'freeHeroicCombat',free(/^Peregrin/i),'or');
  if(has2('merryFreeCombat'))add(S,'freeHeroicCombat',free(/^(Meriadoc|Merry)/i),'or');
  if(has2('eomerFreeCombat'))add(S,'freeHeroicCombat',free(/^Eomer/i),'or');
  if(has2('evilHeroFreeAny')){const hs=S.models.filter(m=>m.side==='evil'&&m.hero&&m.alive);if(hs.length){const pick=S.decide('campFreeHero',{S},hs);S.campHero=hs.includes(pick)?pick:hs[0];
      add(S,'freeHeroicAny',(S2,h)=>h===S.campHero,'or')}}
  if(has2('evilPlusBF'))add(S,'woundPlus',(S2,wm,tgt)=>wm.side==='evil'&&tgt&&/^(Boromir|Faramir)/i.test(tgt.name||'')?1:0,'sum');
  if(has2('evilShoot1'))add(S,'shootHitBonus',(S2,m)=>m.side==='evil'?1:0,'sum');
  if(has2('gandalfCast1'))add(S,'castBonus',(S2,m)=>m.side==='good'&&/^Gandalf/i.test(m.name||'')?1:0,'sum');
  if(has2('wkCast1'))add(S,'castBonus',(S2,m)=>m.side==='evil'&&/^The Witch-king/i.test(m.name||'')?1:0,'sum');
  if(has2('gandalfCastRr'))add(S,'castRr',(S2,m)=>m.side==='good'&&/^Gandalf/i.test(m.name||''),'or');
  if(has2('mumakIgnore6'))add(S,'ignoreWound',(S2,m)=>m.isBeast&&/^Mumak/i.test(m.name||'')?6:0,'firstTruthy');
  if(has2('theodenWoundRr'))add(S,'woundReroll',(S2,m)=>m.side==='good'&&/^Theoden/i.test(m.name||'')&&S2.phase==='fight','or');
  if(has2('eomerSpearRr')){add(S,'rerollOne',(S2,m)=>m.side==='good'&&/^Eomer/i.test(m.name||'')&&/throwing spear/i.test(m.missile||''),'or');add(S,'shootRr1',(S2,m)=>m.side==='good'&&/^Eomer/i.test(m.name||'')&&/throwing spear/i.test(m.missile||''),'or')}
  if(has2('legolasRrHit'))add(S,'rerollOne',(S2,m)=>m.side==='good'&&/^Legolas/i.test(m.name||''),'or');
  if(has2('legolasNoDeadlyFight'))add(S,'noDeadlyOnFight',(S2,m)=>m.side==='good'&&/^Legolas/i.test(m.name||''),'or');
  if(has2('goodSeize1')||has2('evilSeize1')){const sd=has2('goodSeize1')?'good':'evil';S.seize=S.seize||{};
    add(S,'priority',(S2)=>{if(S2.seize[sd])return null;if(!S2.decide('seizePriority',{side:sd,S:S2},[false,true]))return null;S2.seize[sd]=true;S2.emit({e:'seizePriority',side:sd},'14-p71');return sd},'first')}}
module.exports={ORDER,BG,T,fxFor,has,miniFx,partFor,install,byKey,winnerOf};
// opciones de los minijuegos según la campaña [14-p70-72]
module.exports.miniOpts=function(C,miniId){const f=k=>miniFx(C,miniId,k);
  if(miniId==='witchKingArrival')return{gandalfPower:f('gandalfPower17')?17:20};
  if(miniId==='finalFate')return{merryPlus2:f('merryPlus2'),wkWound5:f('wkWound5')};
  if(miniId==='thatStill')return{legolasAP:f('legolasAP7')?7:6};return{}};
