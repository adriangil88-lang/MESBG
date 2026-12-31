'use strict';
// Motor MESBG. Cada regla lleva su cita [doc-página PDF]. 01 = Rules Manual, 06 = FAQ (la FAQ manda sobre el libro).
const {makeRng}=require('./rng');const AB=require('./armybonus');const G=require('./geom');const T=require('./tables');const TR=require('./terrain');const BR=require('./barrier');
function mkModel(id,side,name,prof,x,y,opts={}){
  const base=opts.base||25;
  return Object.assign({id,side,name,P:Object.assign({},prof),pos:{x,y},r:G.baseRadius(base),extra:0,
    wounds:prof.W,alive:true,prone:false,moved:0,moveAllow:prof.Mv,charged:false,jumped:false,
    missile:opts.missile||null,sr:Object.assign({},opts.sr||{},opts.cloak?{'Stalk Unseen':true}:{}),   // [01-p90] Capa élfica = Sigilo
    kw:opts.kw||[],army:opts.army||null,hero:!!opts.hero,might:prof.M||0,will:prof.Wi||0,fate:prof.Fa||0,warband:opts.warband||0,P0:Object.assign({},prof),
    tier:opts.tier==null?0:opts.tier,actions:opts.actions||[],cav:!!opts.mount,cavalry:!!opts.mount,mount:opts.mount?{kind:opts.mount.kind||'horse',P:Object.assign({},opts.mount.P),wounds:opts.mount.P.W,name:opts.mount.name||'Montura'}:null,riderMv:prof.Mv,weapon:Object.assign({kind:'sword',grip:'single',elven:false,master:false,lance:false,shield:false,unarmed:false},opts.weapon||{}),fly:!!opts.fly,hv:null,hActs:{}},opts.extra||{});
}
function mkRider(id,side,name,prof,x,y,opts){const m=mkModel(id,side,name,prof,x,y,opts);
  if(m.mount){m.P.Mv=m.mount.P.Mv;m.P0.Mv=m.mount.P.Mv;m.moveAllow=m.mount.P.Mv;m.height=opts.height||1.5}return m}
AB.bind({broken:(S,side)=>isBroken(S,side),gap:(p,q)=>G.dist(p.pos,q.pos)-p.r-q.r,engaged:(S,m)=>isEngaged(S,m)});
function createGame({seed=1,models=[],decider,log=null,turnLimit=12,goodFirst=false,passengers=false,sentries=false}){
  const rng=makeRng(seed);
  const S={rng,models,turn:0,phase:null,priority:null,lastPriority:null,log:[],events:[],turnLimit,winner:null,
    start:{good:models.filter(m=>m.side==='good'&&!m.siege&&!m.charge&&!m.noCount).length,evil:models.filter(m=>m.side==='evil'&&!m.siege&&!m.charge&&!m.noCount).length},
    casualties:{good:0,evil:0},decide:decider||((k,c,o)=>o[0]),goodFirst,passengersOn:!!passengers,sentriesOn:!!sentries};
  // We Will Die For Saruman (Oathmaker) [15-p77]: los Wild Men del mismo ejército ganan la palabra clave Isengard
  for(const o of models)if(o.sr&&o.sr['We Will Die For Saruman'])for(const w of models)if(w.side===o.side&&w.army===o.army&&w.kw&&w.kw.includes('Wild Man')&&!w.kw.includes('Isengard'))w.kw=w.kw.concat('Isengard');
  // War Leader of the North (Razgush) [16-p80]: Capitanes Orcos, Guerreros Orcos y Jinetes de Huargo de su ejército ganan Odio (Elfo)
  for(const o of models)if(o.sr&&o.sr['War Leader of the North'])for(const w of models)if(w.side===o.side&&w.army===o.army&&w.kw&&w.kw.includes('Orc')&&/^(Orc Captain|Orc Warrior|Warg Rider)/i.test(w.name||'')){const h=w.sr.Hatred;const l=Array.isArray(h)?h:(typeof h==='string'?[h]:[]);if(!l.includes('Elf'))w.sr=Object.assign({},w.sr,{Hatred:l.concat('Elf')})}
  // [06-p42] Luz Cegadora ilumina a quien la lanza y a todo modelo a 12" de él; un muro u otro terreno que tape todo el modelo corta la luz
  S.isLit=x=>!!(x.blinding||S.models.some(b=>b.alive&&b.blinding&&b!==x&&G.gap(b,x)<=12+1e-9&&LOS.los(S,b,x)));
  S.emit=(e,rule)=>{if(S.spec>0)return;const ev=Object.assign({turn:S.turn,phase:S.phase,rule},e);S.events.push(ev);if(log)log(ev);if(S.announce)S.announce(ev)};   // la interfaz puede avisar al jugador humano antes de seguir [ui/announce.js]
  return S;
}
// [01-p63] un modelo de Caballería usa la mejor Lucha, Fuerza y Ataques entre jinete y montura (puede mezclarlas)
const cl10=(v,base)=>Math.min(10,base!==undefined&&base<1?v:Math.max(1,v));   // [01-p16] Lucha, Fuerza, Defensa y Valor: máximo 10 y mínimo 1
const fx=m=>{let r=fx0(m);if(m.willMen){r.F=3;r.A=1}   // Théoden [02-p65]: Gríma a 6"
  if(m.sr&&m.sr['Many Tentacles']&&m.wounds<=3)r.A=Math.min(r.A,3);r.F=cl10(r.F,m.P0&&m.P0.F);r.S=cl10(r.S,m.P0&&m.P0.S);if(m.transfixed&&m.transfixHalf){r.F=Math.ceil(r.F/2);r.A=Math.ceil(r.A/2)}   // [01-p98] Inmovilizar canalizado: mitad de Lucha y Ataques (redondeando arriba)
  return r};
const fx0=m=>{let r;if(!m.cav||!m.mount)r={F:m.P.F,S:m.P.S,A:m.P.A+(m.extraA||0)+(m.kaA||0)+(m.knA||0)};else{const a=m.P,u=m.mount.P;
  r=m.mbActive?{F:Math.max(a.F,u.F),S:a.S,A:a.A+(m.extraA||0)+(m.knA||0)}:{F:Math.max(a.F,u.F),S:Math.max(a.S,u.S),A:Math.max(a.A,u.A)+(m.extraA||0)+(m.knA||0)}}   // Hoja Morgul [doc10-p113]: montado, usa el Ataque y la Fuerza del jinete
  if(m.auraA)r.A+=m.auraA;
  if(m.marauder&&m.marauder.n>1&&!m.marauder.shot)r.A+=m.marauder.n-1;   // Lethal Union [02-p168]: un Ataque extra por cada Goblin tras el primero, si no disparó en la Fase de Disparo
  if(m.sr&&m.sr['Strength of Body, Strength of Will'])r.A=Math.max(0,m.wounds);   // Gûlavhar: Ataques = Heridas restantes
  if(m.blinded)r.F=Math.max(1,Math.floor(r.F/2));   // Blinding Swarm [doc10-p117]: la Lucha de un enemigo Trabado con un Bat Swarm se reduce a la mitad (hacia abajo)
  if(m.kgF)r.F+=m.kgF;   // King's Guard (Guardia del Palacio) [doc10-p75]
  if(m.bmA)r.A+=m.bmA;   // Blade Mistress (Tauriel) [doc10-p74]: +1 Ataque por cada enemigo Trabado tras el primero, fijado al inicio de la Lucha
  if(m.warBeast&&m.warBeast.chariot){for(const c of CH.crew(m))if(!(c===m.warBeast.bolt&&m.warBeast.boltBusy))r.F=Math.max(r.F,c.P.F)}   // El Carro usa la mayor Pelea de su tripulación [doc10-p33]
  if(m.sr&&m.sr['Many Blades']&&!m.cav&&!m.supporter)r.A+=1;   // Muchas Espadas [doc10-p106]: +1 Ataque mientras tenga la palabra clave Infantería
  if(m.sr&&m.sr['Stone Flail'])r.F=Math.max(1,r.F-1);   // Azog [doc10-p93]: con el mangual de piedra su Lucha baja a 6/5+
  if(m.supporter)r.A=1; // [01-p85] el apoyo aporta 1 Ataque
  if(m.lcHalf)r.F=Math.ceil(r.F/2); // Lingering Cold (Tom) [doc10-p127]: Lucha a la mitad (redondeo hacia arriba)
  if(m.stunned){r.F=1;r.A=1} // [01-p88] Aturdido: Lucha 1, Ataques 1
  r.F+=m.fPlus||0;
  if(m.fOverride!=null)r.F=m.fOverride;else if(m.fDelta||m.furyDelta)r.F=Math.max(1,r.F-(m.fDelta||0)-(m.furyDelta||0));
  if(m.fHalf)r.F=Math.ceil(r.F/2);   // [01-p91] contra un Portador invisible
  return r};
// modificadores de armas a la tirada de Duelo y a Herir [01-p84..p87]
const headShirriff=(m,S)=>!!(S&&(/^Holfoot Bracegirdle/i.test(m.name||'')||(/Shirriff|Robin Smallburrow/i.test(m.name||'')&&m.kw&&m.kw.includes('Hobbit')&&S.models.some(h=>h.alive&&h.side===m.side&&/^Holfoot Bracegirdle/i.test(h.name||'')&&G.dist(h.pos,m.pos)-h.r-m.r<=3+1e-9))));   // Head Shirriff (Holfoot): él y los Shirriffs Hobbit a 3" no sufren el -1 de usar la maza de mano y media a dos manos
const duelMod=(m,S)=>{const w=m.weapon;let d=0;d-=(m.chill||0);d-=(m.ssPen||0);
  if(w.unarmed&&!(m.sr&&(m.sr['Weapon Master']||m.sr['War Aspect']||m.sr['Strangler'])))d-=1;                                                   // [01-p85]
  if((w.grip==='two'||(w.grip==='hh'&&!m.useOneHand))&&!w.master&&!(m.sr&&(m.sr.Burly||m.sr['Weapon Master']||m.sr['Deadly Strength']))&&!(w.kind==='club'&&headShirriff(m,S)))d-=1;                     // [01-p84] a dos manos -1 (no Forjada por Maestros [01-p86])   // Deadly Strength (Slayer of Men) [doc10-p111]: sin -1 por arma a dos manos
  if(m.banner&&!(m.sr&&(m.sr['Royal Standard of Rohan']||m.sr['The Serpent Banner']||m.sr['The Golden Throne'])))d-=1;                                                     // [01-p90] portaestandarte -1
  if(w.kind==='pike'&&(w.shield||m.missile)&&!(m.sr&&m.sr.Phalanx))d-=1;                       // [01-p86]
  return d};
const killsOf=(S,m)=>{let n=0;for(const k in (S.killedBy||{}))if(S.killedBy[k]===m.id)n++;return n};
const rivalPair=(S,m,re)=>S.models.find(o=>o.side===m.side&&re.test(o.name||''));   // «en el mismo ejército»: presente en la fuerza aunque haya caído
const woundPlus=(m,S)=>{const w=m.weapon;let p=0;
  if(m.rampageTurn!==undefined&&S&&m.rampageTurn===S.turn)p+=1;   // Mindless Killers [02-p210]: +1 para Herir en la rampage
  if(m.sr&&m.sr['The Price of Grief']&&S&&S.models.some(x=>!x.alive&&x.side===m.side&&/^(Th[eé]oden|[EÉ]owyn)/i.test(x.name||'')))p+=1;   // Éomer [02-p66]
  if(m.sr&&m.sr['I myself am sitting pretty on 43']){const l=rivalPair(S,m,/^Legolas Greenleaf$/i);if(l&&killsOf(S,m)<killsOf(S,l))p+=1}   // Gimli [02-p17]: con menos bajas que Legolas, +1 para Herir en combate
  if(w.unarmed&&!(m.sr&&(m.sr['War Aspect']||m.sr['Strangler'])))p-=1;                                                    // [01-p85] Galadriel nunca cuenta como desarmada [doc10-p86]
  if(m.sr&&m.sr['Scythe Gauntlets'])p+=1;   // Guanteletes de guadaña [doc10-p99]
  if(w.grip==='two'||(w.grip==='hh'&&!m.useOneHand))p+=1;                                // [01-p84] a dos manos +1 a Herir
  if(w.lance&&m.cav&&m.charged&&!inDifficult(S,m)&&!m.noLance&&!(S&&chargedBarrierDef(S,m)))p+=1; // [01-p87]
  return p};
const ABL=require('./abilities');const SP=require('./special');const WB=require('./warbeast');const CH=require('./chariot');const RG={};
// [01-p108] Postura de Combate: 4+ evita caer Derribado (también contra Vuelo Forzoso); separado de la montura igualmente
function knockProne(S,m){if((m.warBeast&&m.warBeast.chariot!=='khandish')||m.siege||m.charge||(m.sr&&m.sr['Immovable Object']))return false;   // Smaug [doc10-p129]: nunca Derribado ni movido contra su voluntad
     // [06-p45] una Máquina de asedio nunca cae Tumbada
     // [01-p82] Objeto Inamovible
  if(m.sr&&m.sr['Unyielding Combat Stance']){const r=S.rng.d6();S.emit({e:'unyielding',id:m.id,dice:r,ok:r>=4},'01-p108');if(r>=4){if(m.cav&&m.mount&&!m.inThrow){m.inThrow=true;try{thrownRider(S,m,6)}finally{m.inThrow=false}}return false}}m.prone=true;   // [01-p108] con éxito sigue en pie pero se separa de la montura (equivale a «Salta a la acción»)
  
  if(!S.spec&&TR.inDeep(S,m)){if(TR.swimTest(S,m,-1)==='sink'){removeModel(S,m,'se ahoga');return true}}else if(TR.inShallow(S,m)&&!m.warBeast&&!(m.sr&&m.sr['Spectral Walk']))m.swimPending=true;   // [01-p110] Tumbado en agua profunda: prueba de Nadar inmediata con -1; en agua poco profunda: al inicio de su próximo Movimiento. (los que ignoran el agua poco profunda también la sufren al caer Tumbados)
  if(m.cav&&m.mount&&!m.inThrow){m.inThrow=true;try{thrownRider(S,m,1)}finally{m.inThrow=false}}   // [01-p60] un Jinete Derribado sufre automáticamente «Derribado» de la tabla del Jinete Arrojado
  return true}
const alive=(S,side)=>S.models.filter(m=>m.alive&&(!side||m.side===side));
const enemies=(S,m)=>S.models.filter(n=>n.alive&&n.side!==m.side&&!n.riding&&!n.objectModel);   // los Pasajeros de Treebeard no pueden ser objetivo de disparos ni ataques [02-p95]
const other=side=>side==='good'?'evil':'good';
// ---- Estado de combate ----
// [01-p26] un modelo trabado en combate = en contacto de peana con un enemigo
const czPair=(m,n)=>!(m.noCZ||n.noCZ)||(m.czHunter&&n.czTarget)||(n.czHunter&&m.czTarget);   // Emboscada nocturna [15-p19]: los Hobbits no tienen Zona de Control salvo frente a Grishnákh
const touchEng=(S,m)=>(m.inHowdah||m.siege||m.charge||m.objectModel)?[]:enemies(S,m).filter(n=>!n.inHowdah&&!n.siege&&!n.charge&&G.touching(m,n)&&czPair(m,n));   // [01-p118] la Máquina no tiene ZC   // [01-p82][06-p42] los de un Howdah nunca forman parte de un combate
// [01-p50] un defensor trabado a través de una barrera sigue contando como Engaged con el atacante
const barrierFoes=(S,m)=>(S.terrain&&S.terrain.some(BR.isBarrier)&&!m.inHowdah&&!m.objectModel)?enemies(S,m).filter(n=>!n.inHowdah&&(BR.defends(S,m,n)||BR.defends(S,n,m))):[];
const engagedWith=(S,m)=>{const a=touchEng(S,m),b=barrierFoes(S,m);return b.length?[...new Set([...a,...b])]:a};
const isEngaged=(S,m)=>engagedWith(S,m).length>0;
// [01-p25] Zona de Control: anillo de 1"; un modelo Tumbado no tiene ZC; un modelo trabado la anula
function hasCZ(S,m){return m.alive&&!m.prone&&!m.invisible&&!m.noZoC&&touchEng(S,m).length===0} // [01-p50] la ZC del defensor solo la anula un enemigo en contacto de peana
function czSet(S,m){return enemies(S,m).filter(n=>hasCZ(S,n)&&G.inCZ(m,n))}
// ---- Fase de Prioridad ---- [01-p22]
function priorityPhase(S){const w=priorityPhaseX(S);ABL.afterPriority(S);ABL.watcher(S);return w}
// Anillo de Durin [doc10-p19-20]: lo lleva Thrór, o Thráin si el ejército no incluye a Thrór ni a Durin, Rey de Khazad-dûm
function ringBearer(S,q){const sd=S.models.filter(x=>x.side===q.side);if(sd.some(x=>/^Durin,? King of Khazad/i.test(x.name||'')))return false;if(/^Thrain$/i.test(q.name||'')&&sd.some(x=>/^Thror$/i.test(x.name||'')))return false;return true}
function priorityPhaseX(S){
  S.phase='priority';S.turn++;
  for(const k of S.models.filter(x=>x.alive&&x.sr&&x.sr['Heart of Darkness'])){const orcs=S.models.filter(o=>o.alive&&o.side===k.side&&o!==k&&(o.kw||[]).includes('Orc')&&G.dist(o.pos,k.pos)-o.r-k.r<=6+1e-9);
    if(orcs.length&&k.will<k.P0.Wi){const t=S.decide('heartOfDarkness',{model:k,S},[null,...orcs]);if(t){const g=Math.ceil(S.rng.d6()/2);removeModel(S,t,'Heart of Darkness');k.will=Math.min(k.P0.Wi,k.will+g);S.emit({e:'heartOfDarkness',id:k.id,target:t.id,will:g},'02-habilidad')}}
    const rw=S.models.filter(o=>o.alive&&o.side===k.side&&(o.kw||[]).includes('Ringwraith')&&o.will<o.P0.Wi&&G.dist(o.pos,k.pos)-o.r-k.r<=6+1e-9);
    if(k.alive&&rw.length){const t=S.decide('shadowPawn',{model:k,S},[null,...rw]);if(t){const g=S.rng.d6();t.will=Math.min(t.P0.Wi,t.will+g);S.emit({e:'shadowPawn',id:k.id,target:t.id,will:g},'02-habilidad');removeModel(S,k,'Shadow Pawn')}}}
  for(const g of S.models)if(g.alive&&g.sr&&g.sr['Royal Standard of Rohan'])for(const h of S.models.filter(x=>x.alive&&x.side===g.side&&x.hero&&(x.kw||[]).includes('Rohan')&&x.might===0&&x.P0.M>0&&G.dist(x.pos,g.pos)-x.r-g.r<=3+1e-9)){h.might=1;S.emit({e:'royalStandard',id:h.id},'02-p68')}   // Estandarte Real: +1 Might a Héroes de Rohan sin Might a 3"
  for(const m of S.models){   // Shattered Spirit (Thráin) [doc10-p89]: al inicio de cada fase de Prioridad, antes de tirar, Prueba de Valor SIN modificar (nunca automática)
    if(m.shattered){m.side=m.origSide;m.shattered=false}
    if(m.shatBuff){for(const k of ['F','S','A','C'])m.P[k]-=2;m.shatBuff=false}
    if(!m.alive||!(m.sr&&m.sr['Shattered Spirit']))continue;
    const d1=S.rng.d6(),d2=S.rng.d6(),tot=d1+d2+m.P.C,pass=tot>=10;
    S.emit({e:'courage',id:m.id,dice:[d1,d2],pass,why:'Shattered Spirit'},'doc10-p89');
    if(pass){if(d1===d2){for(const k of ['F','S','A','C'])m.P[k]+=2;m.shatBuff=true;S.emit({e:'shatteredSpirit',id:m.id,double:true},'doc10-p89')}}
    else{m.origSide=m.side;m.side=other(m.side);m.shattered=true;S.emit({e:'shatteredSpirit',id:m.id,failed:true,controller:m.side},'doc10-p89')}}
  for(const m of S.models.filter(x=>x.alive&&x.sr&&x.sr['Broken Mind'])){   // Denethor — Broken Mind [02-p39]: Valor antes de Prioridad; si falla lo controla el rival hasta la fase Final
    const bor=S.models.some(b=>b.alive&&b.side===m.side&&/^Boromir/i.test(b.name||'')),bdead=S.models.some(b=>!b.alive&&b.side===m.side&&/^Boromir/i.test(b.name||''));
    let pass;if(bor){pass=true;S.emit({e:'brokenMind',id:m.id,auto:true,pass},'02-p39')}else if(bdead&&!m.bmUsed){m.bmUsed=true;pass=false;S.emit({e:'brokenMind',id:m.id,auto:true,pass},'02-p39')}else pass=courageTest(S,m,'Broken Mind');
    if(!pass){m.origSide=m.side;m.side=other(m.side);m.shattered=true;m.brokenMind=true;S.emit({e:'brokenMindLost',id:m.id,controller:m.side},'02-p39')}}
  ABL.combatSynergy(S);
  ABL.dubiousCounsel(S);   // [doc10-p47] antes de tirar dados de Prioridad
  const amb=AB.ambushPriority(S);if(amb){S.priority=amb;S.lastPriority=amb;S.emit({e:'priority',side:amb,note:'Ambush'},'doc15-ambush');return amb}
  {const fp=S.scenarioHooks&&S.scenarioHooks.priority&&S.scenarioHooks.priority(S);if(fp){S.priority=fp;S.lastPriority=fp;S.emit({e:'priority',side:fp,note:'escenario'},'doc10-p141');return fp}}   // Elven Assault: Prioridad fija
  const first=S.turn===1&&S.goodFirst; // Narrativo: Buenos primera ronda [01-p22]
  if(first){S.priority='good';S.emit({e:'priority',side:'good',note:'narrativo'},'01-p22');S.lastPriority='good';return 'good'}
  for(const q of S.models){if(!(q.alive&&q.sr&&q.sr['The Palantir']&&!q.palUsed))continue;   // Saruman: una vez por partida gana la Prioridad automáticamente (se declara antes de tirar)
    if(S.decide('palantir',{model:q,S},[false,true])){q.palUsed=true;S.priority=q.side;S.emit({e:'priority',side:q.side,note:'Palantir'},'02-habilidad');S.lastPriority=q.side;return q.side}}
  let g,e;do{g=S.rng.d6();e=S.rng.d6();S.emit({e:'priorityRoll',good:g,evil:e},'01-p22');
    {const b=ABL.longbeard(S,g,e);if(b){if(b.side==='good')g=S.rng.d6();else e=S.rng.d6();S.emit({e:'priorityRoll',good:g,evil:e,longbeard:true},'doc10-longbeard')}}
    for(const el of S.models){if(!el.alive||!(el.sr&&el.sr['Foresight of the Eldar']))continue;   // [doc10-p62]: puntos de Presciencia = D6 al inicio; tras la tirada, +1/-1 por punto al dado de su jugador (1..6)
      if(el.foresight===undefined)el.foresight=S.rng.d6();
      if(el.foresight<=0)continue;const cur=el.side==='good'?g:e;const opts=[0];
      for(let d=1;d<=el.foresight;d++){if(cur+d<=6)opts.push(d);if(cur-d>=1)opts.push(-d)}
      if(opts.length<2)continue;const d=S.decide('foresight',{id:el.id,cur,pts:el.foresight,side:el.side},opts);
      if(d){el.foresight-=Math.abs(d);if(el.side==='good')g=cur+d;else e=cur+d;S.emit({e:'foresight',id:el.id,delta:d,left:el.foresight},'doc10-p62')}}
    for(const q of S.models){if(!q.alive)continue;   // Anillo de Durin (una vez por partida) y El Joven Sabio (gasta 1 Voluntad) [doc10-p19-23]: repetir el D6 de su bando en la Prioridad
      const ring=q.sr&&q.sr['Ring of Durin']&&!q.ringUsed&&ringBearer(S,q),sage=q.sr&&q.sr['The Young Sage']&&q.will>0;if(!ring&&!sage)continue;
      const cur=q.side==='good'?g:e;if(!S.decide('priorityReroll',{model:q,S,cur,ring:!!ring},[false,true]))continue;
      if(ring)q.ringUsed=true;else{q.will--;S.emit({e:'willSpent',id:q.id,why:'El Joven Sabio',left:q.will},'doc10-p22')}
      const nd=S.rng.d6();if(q.side==='good')g=nd;else e=nd;S.emit({e:'priorityRoll',good:g,evil:e,reroll:ring?'Ring of Durin':'Young Sage'},'doc10-p19')}
    if(g===e&&S.turn===1)continue;break}while(true);
  if(g===e&&S.scenarioHooks&&S.scenarioHooks.priorityDrawn)S.scenarioHooks.priorityDrawn(S);   // Prioridad empatada (Wargs in the Night: desde el turno 11 termina la partida)
  let w;if(g>e)w='good';else if(e>g)w='evil';else w=other(S.lastPriority); // empate: pasa al que no la tuvo [01-p22]
  S.priority=w;S.lastPriority=w;S.emit({e:'priority',side:w},'01-p22');return w;
}
// ---- Movimiento ---- [01-p24..p26]
const raKinds=m=>(m.sr&&m.sr['Goblin Projectile'])?/^Goblin$/i:/^(Orc|Goblin|Bat)$/i;   // Relentless Advance: Goblin King solo Goblins [doc10-p119]; Ogre/War Bat Orcos, Trasgos y Murciélagos
// «Avance a través» de modelos amigos: Relentless Advance (solo cargando) o, por regla de escenario, cualquier movimiento (hook moveThrough: devuelve la expresión de las clases atravesables) [17-p33]
function raOf(S,m,chargeTarget){if(chargeTarget&&m.sr&&m.sr['Relentless Advance'])return raKinds(m);const h=S.scenarioHooks&&S.scenarioHooks.moveThrough&&S.scenarioHooks.moveThrough(S,m);return h||null}
function moveObstacles(S,m,chargeTarget){
  const obs=[];
  for(const n of S.models){if(!n.alive||n===m)continue;
    let extra=0;
    if(n.invisible&&n.side!==m.side&&!isEngaged(S,n)&&!(m.sr&&m.sr['Will of Evil']&&n.ringWorn&&!n.shroudCh))continue;   // [01-p91] invisible: los enemigos pueden pasar 'a través'; [06-p41] salvo si está en combate: no se puede acabar encima
    if(n.side!==m.side&&S.scenarioHooks&&S.scenarioHooks.moveThroughEnemy&&S.scenarioHooks.moveThroughEnemy(S,m,n))continue;   // [17-p63] «as if they weren't there»
    if(n.side!==m.side&&hasCZ(S,n)&&n!==chargeTarget)extra=G.CZ; // [01-p25]
    {const ra=raOf(S,m,chargeTarget);if(ra&&n.side===m.side&&(n.kw||[]).some(k=>ra.test(k)))continue}   // Avance Implacable [doc10-p102]: carga 'a través' de Orcos, Trasgos y Murciélagos amigos
    obs.push({pos:n.pos,r:n.r+m.r,extra}); // el centro del móvil debe quedar a r1+r2 (no atraviesa peanas)
  }
  return obs;
}
// Intenta mover. Devuelve {ok,why,used}
// Crushing Blow (Troll Brute) [doc10-p102]: cada vez que se mueve a contacto con otro modelo le inflige un impacto de Fuerza 10 (Caballería: jinete y montura)
function crushingBlow(S,m,pre){
  for(const v of S.models.filter(x=>x!==m&&x.alive&&!pre.has(x.id)&&G.touching(m,x))){
    const parts=v.cav&&v.mount?['rider','mount']:['rider'];
    S.emit({e:'crushingBlow',id:m.id,target:v.id},'doc10-p102');
    for(const part of parts){if(!v.alive)break;
      if(rollToWound(S,10,defOf(v,part),{by:m,victim:part==='mount'?{}:v}))hurt(S,v,part,'Crushing Blow',m,1)}}}
// Avance Implacable (Ogro) [doc10-p102]: cada modelo amigo atravesado sufre un impacto de F3; el que quede bajo su peana al terminar se retira como baja
// Borde del tablero [01-p26 y Aullido de miedo p.«Si un modelo entra en contacto de peana con el borde del tablero, se detiene»]: un modelo no puede salir del tablero al moverse.
// Partida libre: tablero 48x48 centrado en (0,0); con S.board (Partida Igualada) coordenadas 0..W/0..H y solo se limita el borde lateral (los portadores pueden salir por el borde rival).
function boardClamp(S,m,dest){if(!dest||m.riding)return dest;const b=S.board,W=(b&&b.w)||48,H=(b&&b.h)||48;let x0,x1,y0,y1;if(b){x0=m.r;x1=W-m.r;y0=-1e9;y1=1e9;if(S.scenarioId||/^book:/.test(S.scenario||'')){y0=m.r;y1=H-m.r}}else{x0=-W/2+m.r;x1=W/2-m.r;y0=-H/2+m.r;y1=H/2-m.r}
  const A=m.pos;if(dest.x>=x0-1e-9&&dest.x<=x1+1e-9&&dest.y>=y0-1e-9&&dest.y<=y1+1e-9)return dest;if(A.x<x0-1e-9||A.x>x1+1e-9||A.y<y0-1e-9||A.y>y1+1e-9){const near=A.x>=x0-m.r-0.05&&A.x<=x1+m.r+0.05&&A.y>=y0-m.r-0.05&&A.y<=y1+m.r+0.05;if(!near)return dest;   // lejos fuera (despliegue/reserva): no tocar
    return Object.assign({},dest,{x:Math.min(x1,Math.max(x0,dest.x)),y:Math.min(y1,Math.max(y0,dest.y))})}   // recién llegado con el centro en el borde: no puede salir del tablero
  let t=1;const dx=dest.x-A.x,dy=dest.y-A.y;if(dx>1e-12)t=Math.min(t,(x1-A.x)/dx);if(dx<-1e-12)t=Math.min(t,(x0-A.x)/dx);if(dy>1e-12)t=Math.min(t,(y1-A.y)/dy);if(dy<-1e-12)t=Math.min(t,(y0-A.y)/dy);
  t=Math.max(0,t);return Object.assign({},dest,{x:A.x+dx*t,y:A.y+dy*t})}
// [01-p110] Agua profunda: al inicio de su Movimiento, quien está en ella (o Tumbado en agua poco profunda desde el turno anterior) hace una prueba de Nadar
function swimPhase(S,side){for(const m of alive(S,side)){if(m.inert||m.riding||m.inHowdah)continue;
    if(!(TR.inDeep(S,m)||(m.swimPending&&(TR.inShallow(S,m)||TR.inDeep(S,m)))))continue;m.swimPending=false;
    const fails=!!(S.scenarioHooks&&S.scenarioHooks.swimCourage&&S.scenarioHooks.swimCourage(S,m));   // [17-p16] Valor antes de la tirada de Nadar
    const r=TR.swimTest(S,m);if(r==='sink'){removeModel(S,m,'se ahoga');continue}if(r==='half')m.moveAllow=m.moveAllow/2;if(fails)forceSwim(S,m)}}
// Si falla el Valor antes de nadar, el modelo debe nadar hacia la orilla más cercana durante ese turno (movimiento restante, sin más acciones)
function forceSwim(S,m,div){const t=S.scenarioHooks&&S.scenarioHooks.swimBank&&S.scenarioHooks.swimBank(S,m);if(!t||!m.alive)return;
  const rem=Math.max(0,m.moveAllow-m.moved)/(div||1),dx=t.x-m.pos.x,dy=t.y-m.pos.y,L=Math.hypot(dx,dy);if(L>1e-9&&rem>1e-9){const go=Math.min(rem,L);tryMove(S,m,{x:m.pos.x+dx/L*go,y:m.pos.y+dy/L*go})}
  m.moved=m.moveAllow;m.moveForgone=true;S.emit({e:'forcedSwim',id:m.id},'17-p16')}
// Al entrar en agua profunda moviendo: prueba de Nadar inmediata; el resto del movimiento: mitad (2-5) o todo (6) de lo que le queda
function swimEntry(S,m,A,mv0,o){if(!m.alive||!(S.terrain||[]).some(f=>f.kind==='water'&&f.deep)||TR.ignoresWater(m,{deep:true}))return;
  if(TR.inDeep(S,Object.assign({},m,{pos:A})))return;   // ya estaba dentro: la prueba se hizo al inicio de su Movimiento
  const B={x:m.pos.x,y:m.pos.y},L=Math.hypot(B.x-A.x,B.y-A.y);if(L<1e-9)return;
  let de=null;const n=Math.max(1,Math.ceil(L/0.05));
  for(let k=1;k<=n;k++){const t=k/n;if(TR.inDeep(S,Object.assign({},m,{pos:{x:A.x+(B.x-A.x)*t,y:A.y+(B.y-A.y)*t}}))){de=L*t;break}}
  if(de===null)return;const fails=!!(S.scenarioHooks&&S.scenarioHooks.swimCourage&&S.scenarioHooks.swimCourage(S,m));const res=TR.swimTest(S,m);
  if(res==='sink'){const t=de/L;m.pos={x:A.x+(B.x-A.x)*t,y:A.y+(B.y-A.y)*t};removeModel(S,m,'se ahoga');return}
  const rem=Math.max(0,m.moveAllow-(mv0+de)),cap=res==='half'?rem/2:rem;
  if(L-de>cap+1e-9){const t=(de+cap)/L;m.pos={x:A.x+(B.x-A.x)*t,y:A.y+(B.y-A.y)*t};m.moved=mv0+de+cap;if(o&&o.chargeTarget){m.charged=false;m.chargedAt=null}}   // no llega: la carga falla
  S.emit({e:'swimEntry',id:m.id,res},'01-p110');if(fails&&m.alive)forceSwim(S,m,res==='half'?2:1)}
function tryMove(S,m,dest,o){if(o&&o.chargeTarget&&!S.spec&&m.carrying&&m.carrying.heavy)dropHeavyBeforeCharge(S,m);   // [01-p111] quien lleva un Objeto Pesado debe soltarlo antes de cargar
  const A={x:m.pos.x,y:m.pos.y},mv0=m.moved;dest=boardClamp(S,m,dest);const r=tryMove0(S,m,dest,o);if(r&&r.ok&&m.alive&&m.pos&&!m.riding){const q=boardClamp(S,m,m.pos);if(q&&(q.x!==m.pos.x||q.y!==m.pos.y))m.pos={x:q.x,y:q.y}}   // [01-p20] el modelo acaba siempre dentro de la mesa (también tras trepar/saltar un obstáculo en el borde)
  if(r&&r.ok&&!r.failed&&S.traps&&S.traps.length)require('./traps').afterMove(S,m,A);if(r&&r.ok&&!r.failed&&!S.spec)swimEntry(S,m,A,mv0,o);
  if(r&&r.ok&&raOf(S,m,o&&o.chargeTarget)&&m.alive){const B=m.pos,dx=B.x-A.x,dy=B.y-A.y,L2=dx*dx+dy*dy,raK=raOf(S,m,o&&o.chargeTarget);
    for(const n of S.models.filter(x=>x!==m&&x.alive&&x.side===m.side&&(x.kw||[]).some(k=>raK.test(k)))){
      const t=L2>1e-9?Math.max(0,Math.min(1,((n.pos.x-A.x)*dx+(n.pos.y-A.y)*dy)/L2)):0,px=A.x+dx*t,py=A.y+dy*t,d=Math.hypot(n.pos.x-px,n.pos.y-py);
      if(d>=m.r+n.r-1e-6)continue;
      if(Math.hypot(n.pos.x-B.x,n.pos.y-B.y)<m.r+n.r-1e-6){S.emit({e:'relentlessCrushed',id:n.id,by:m.id},'doc10-p102');removeModel(S,n,'Avance Implacable');continue}   // acaba su movimiento sobre él: baja automática
      S.emit({e:'relentlessAdvance',id:m.id,target:n.id},'doc10-p102');
      if(rollToWound(S,3,defOf(n,'rider'),{by:null,victim:n}))hurt(S,n,'rider','Avance Implacable',m,1)}}
  // Presa (Murciélago de Guerra) [doc10-p103]: al final de su Movimiento elige un enemigo no trabado de talla Hombre o menor sobre el que haya volado; 4+ impacto F4; si sobrevive, 4+ lo derriba
  if(r&&r.ok&&m.alive&&m.sr&&m.sr['Pluck']&&m.moved>1e-9){const B=m.pos,dx=B.x-A.x,dy=B.y-A.y,L2=dx*dx+dy*dy;
    const over=S.models.filter(x=>x.alive&&x.side!==m.side&&!isEngaged(S,x)&&!x.cav&&!(x.kw||[]).includes('Monster')&&x.r<=0.55&&(()=>{const t=L2>1e-9?Math.max(0,Math.min(1,((x.pos.x-A.x)*dx+(x.pos.y-A.y)*dy)/L2)):0;return Math.hypot(x.pos.x-(A.x+dx*t),x.pos.y-(A.y+dy*t))<m.r+x.r})());
    if(over.length){const v=S.decide('pluckTarget',{model:m,S},[...over,null]);
      if(v){const q=S.rng.d6();S.emit({e:'pluck',id:m.id,target:v.id,dice:q},'doc10-p103');
        if(q>=4){if(rollToWound(S,4,defOf(v,'rider'),{by:m,victim:v}))hurt(S,v,'rider','Presa',m,1);
          if(v.alive){const q2=S.rng.d6();S.emit({e:'pluckProne',id:v.id,dice:q2},'doc10-p103');if(q2>=4)knockProne(S,v)}}}}}
  return r}
function tryMove0(S,m,dest,{chargeTarget=null,crushDone=false,carry=0,walk=false}={}){
  if(!m.alive)return{ok:false,why:'muerto'};
  for(const gb of S.models)if(gb.alive&&gb!==m&&gb.side!==m.side&&gb.sr&&gb.sr['River-daughter']&&Math.hypot(dest.x-gb.pos.x,dest.y-gb.pos.y)-gb.r-m.r<=3+1e-9)return{ok:false,why:'Zona de Control de Goldberry [02-p113]'};   // nadie entra en su Zona de Control salvo permiso de su jugador
  // Crushing Blow [doc10-p102]: al entrar en contacto de peana con otro modelo le inflige un impacto F10; si lo mata sigue su movimiento, si no se detiene
  if(!crushDone&&!chargeTarget&&m.sr&&m.sr['Crushing Blow']&&!m.prone&&!isEngaged(S,m)){let g=0,acc=0;
    let blockedTouch=false;while(g++<8){blockedTouch=false;const A=m.pos,dx=dest.x-A.x,dy=dest.y-A.y,L=Math.hypot(dx,dy);if(L<1e-6)break;const ux=dx/L,uy=dy/L;let best=null;
      for(const n of S.models){if(n===m||!n.alive||n.charge||n.siege&&false||m.passable||n.passable)continue;const rx=n.pos.x-A.x,ry=n.pos.y-A.y,t=rx*ux+ry*uy,perp=Math.abs(rx*uy-ry*ux),R=m.r+n.r;if(t<=0||perp>=R-1e-6)continue;if(G.touching(m,n)){blockedTouch=true;continue}const dc=t-Math.sqrt(R*R-perp*perp);if(dc<=1e-6||dc>L+1e-9)continue;if(!best||dc<best.dc)best={n,dc}}
      if(blockedTouch&&(!best||true))break;   // ya en contacto con un modelo que está en su trayectoria: no puede atravesarlo; el movimiento normal decide (rodea o se rechaza)
      if(!best)break;if(best.dc>m.moveAllow-m.moved+1e-9)break;
      const pre=new Set(S.models.filter(x=>x!==m&&x.alive&&G.touching(m,x)).map(x=>x.id));
      m.pos={x:A.x+ux*best.dc,y:A.y+uy*best.dc};m.moved+=best.dc;acc+=best.dc;crushingBlow(S,m,pre);
      if(best.n.alive||!m.alive){S.emit({e:'move',id:m.id,to:m.pos,len:+acc.toFixed(2),crushStop:true},'doc10-p102');return{ok:true,used:acc,stopped:true}}}   // no lo mató: se detiene (como al cargar) y combatirá
    if(acc>0){const r=tryMove(S,m,dest,{chargeTarget,crushDone:true});return r.ok?{ok:true,used:acc+(r.used||0)}:{ok:true,used:acc,stopped:true}}}
  if(S.scenarioHooks&&S.scenarioHooks.canEnter&&!S.scenarioHooks.canEnter(S,m,dest,m.pos))return{ok:false,why:'regla de escenario: no puede abandonar su nave [02-p234]'};
  if(isEngaged(S,m))return{ok:false,why:'trabado: no puede mover [01-p25]'};
  if(m.prone&&chargeTarget&&!(S.scenarioHooks&&S.scenarioHooks.proneCharge&&S.scenarioHooks.proneCharge(S,m,chargeTarget)))return{ok:false,why:'tumbado no puede cargar [01-p33]; debe levantarse antes'};
  const start=m.pos;const stuck=czSet(S,m);
  // [01-p105] Volar: hasta 12", ignora modelos y terreno intermedios, puede sobrevolar ZC si acaba fuera; no acaba en bosques; tras entrar andando en un bosque no vuela hasta salir
  const woodAt=pt=>(S.terrain||[]).some(f=>f.type==='difficult'&&f.kind==='wood'&&Math.hypot(pt.x-f.c.x,pt.y-f.c.y)<f.r+m.r);
  if(m.sr&&m.sr.Fly&&m.inWood&&!woodAt(m.pos))m.inWood=false;
  const flying=!!(m.sr&&m.sr.Fly&&(!m.cav||(m.mount&&/^(fellbeast|eagle)$/.test(m.mount.kind)))&&!m.flyOff&&!m.inWood&&!m.prone&&!walk);   // Volar [01-p105]: un jinete de Bestia Vil o Gran \u00c1guila vuela hasta 12"
  const allow=flying&&!m.cmdMove?Math.max(m.moveAllow,12)-m.moved:m.moveAllow-m.moved;   // Ordenar/Compeler: un volador solo se mueve 6" [FAQ p.97 y p.104]
  if(allow<=0)return{ok:false,why:'sin movimiento'};
  const obs=moveObstacles(S,m,chargeTarget).map(o=>{ // desde dentro de una ZC no cuenta esa ZC como bloqueo del origen
    // [01-p25] Alejarse: dentro de la ZC de un enemigo solo se puede mover sin acercarse más a él en ningún punto del trayecto: se prohíbe el disco que pasa por el origen
    if(!chargeTarget){const sn=stuck.find(n=>n.pos===o.pos);if(sn){const d0=Math.hypot(start.x-sn.pos.x,start.y-sn.pos.y);return{pos:o.pos,r:o.r,extra:Math.max(0,d0-o.r)}}}
    return o});
  const sp=flying?{length:Math.hypot(dest.x-start.x,dest.y-start.y),path:[start,{x:dest.x,y:dest.y}]}:G.shortestPath(start,dest,obs.filter(o=>{const d=Math.hypot(start.x-o.pos.x,start.y-o.pos.y);return d>=o.r+o.extra-1e-6}),0,S.siegeInfo?null:TR.wallsFor(S,m),m.r);   // los muros infranqueables se rodean (no en asedio: allí manda la puerta)
  if(!sp)return{ok:false,why:'sin camino'};
  if(flying&&woodAt(dest))return{ok:false,why:'Volar: no puede acabar en un bosque [01-p105]'};
  let cost=sp.length+(flying?0:TR.difficultExtra(S,m,sp.path)); // [01-p27] terreno difícil cuenta doble
  const crossAll=flying?[]:TR.allCrossings(S,sp.path);
  const cross=crossAll.find(c=>c.f.type==='gap'||TR.obstacleKind(m,c.f)!=='free')||null;   // [01-p28] los obstáculos de menos de la mitad de su altura se pasan sin penalización
  if(cross&&cross.f.type==='gap')cost+=cross.f.width;   // cruzar el hueco también gasta Movimiento
  if(cost>allow+1e-9&&!cross)return{ok:false,why:'demasiado lejos'};
  if(cost>allow+1e-9&&chargeTarget)return{ok:false,why:'demasiado lejos'};   // una carga debe llegar al contacto con su Movimiento [01-p25]
  // destino válido: no solapar peanas
  for(const n of S.models){if(!n.alive||n===m)continue;const d=Math.hypot(dest.x-n.pos.x,dest.y-n.pos.y);
    if(d<m.r+n.r-1e-6){if(chargeTarget&&n===chargeTarget&&d>=m.r+n.r-0.02)continue;{const ra=raOf(S,m,chargeTarget);if(ra&&n.side===m.side&&(n.kw||[]).some(k=>ra.test(k)))continue}return{ok:false,why:'solapa peana'}}}
  // [01-p31] la peana no puede quedar sobre una superficie que no se puede escalar
  if(!S.siegeInfo&&TR.wallsFor(S,m).some(w=>G.segSegDist(dest,dest,w.a,w.b)<m.r-0.02))return{ok:false,why:'infranqueable'};
  // [01-p25] no se puede acabar en ZC enemiga salvo cargando; si empieza en ZC solo puede alejarse
  const probe={pos:dest,r:m.r};
  const endCZ=enemies(S,m).filter(n=>hasCZ(S,n)&&G.inCZ(probe,n));
  if(!chargeTarget&&endCZ.length){
    // Mover para alejarse: permitido si no se acerca al enemigo cuya ZC ocupaba al empezar [01-p25]
    const ok=endCZ.every(n=>stuck.includes(n)&&G.gap(probe,n)>=G.gap(m,n)-1e-6);
    if(!ok)return{ok:false,why:'entra en Zona de Control sin cargar [01-p25]'};
  }
  if(chargeTarget&&m.pony&&!m.ponyOK){m.ponyOK=true;const okc=courageTest(S,m,'poni cargar');if(!okc)return{ok:false,why:'el poni no carga [01-p62]'}} // el Valor se tira siempre
  if(chargeTarget){
    if(!G.touching(probe,chargeTarget)&&!(G.gap(probe,chargeTarget)<=0.02)&&!BR.defends(S,m,chargeTarget,dest))return{ok:false,why:'la carga debe acabar en contacto [01-p25]'};
  }
  if(cross){ // [01-p28..31] obstáculo o hueco en el camino: se resuelve el primero; si la tirada permite seguir (un 6) se continúa y puede haber más
    if(!chargeTarget&&BR.isBarrier(cross.f)&&BR.crossBlocked(S,m,cross.f,cross))return{ok:false,why:'no se salta una barrera dentro de la ZC del defensor [01-p49]'};
    const kind=TR.obstacleKind(m,cross.f);
    if(kind==='impassable')return{ok:false,why:'infranqueable'};
    if(m.prone)return{ok:false,why:'tumbado no salta/trepa [01-p33]'};
    if(kind==='climb'&&m.cavalry)return{ok:false,why:'caballería no trepa [01-p31]'};
    const pa=sp.path,seg0=pa.slice(0,cross.i+1).concat([{x:cross.x,y:cross.y}]);   // camino hasta el cruce
    let lenTo=0;for(let k=0;k+1<seg0.length;k++)lenTo+=Math.hypot(seg0[k+1].x-seg0[k].x,seg0[k+1].y-seg0[k].y);
    const toCross=lenTo+(flying?0:TR.difficultExtra(S,m,seg0));
    const toContact=Math.max(0,toCross-m.r);   // [01-p29] se mueve hasta quedar en contacto de peana con el obstáculo
    if(toContact>allow+1e-9)return{ok:false,why:'demasiado lejos'};
    const dx=pa[cross.i+1].x-pa[cross.i].x,dy=pa[cross.i+1].y-pa[cross.i].y,L=Math.hypot(dx,dy)||1;
    if(kind==='leap'&&toContact+cross.f.width+2*m.r>allow+1e-9)return{ok:false,why:'el hueco no cabe en su Movimiento [01-p30]'};   // [01-p30] debe llegar a colocarse del todo al otro lado
    if(kind==='leap')S.emit({e:'leapAttempt',id:m.id,width:cross.f.width,H:m.height||1,before:toContact,allow},'01-p30');
    const cs=m.climbState&&m.climbState.f===cross.f?m.climbState:null,prog=cs?cs.prog:0,Hc=cross.f.h||0;   // [01-p31] progreso de una trepada que dura más de un turno
    const r=TR.moveTest(S,m,kind);m.jumped=true;
    if(cross.f.chasm&&r.roll===1){S.emit({e:'chasmFall',id:m.id},'17-p35');removeModel(S,m,'Marca de Abismo');return{ok:true,used:toContact,failed:true}}   // Escape from Dwarrowdelf: un 1 al saltar una Marca de Abismo = cae y muere
    if((r.res==='fail'||r.res==='fall')&&m.cav){const q=S.rng.d6();S.emit({e:'cavThrowCheck',dice:q},'01-p59');if(q===1)thrownRider(S,m,1)} // [01-p59] 1: Jinete Arrojado (Derribado)
    if(r.res==='fail'||r.res==='fall'){ // se queda antes del obstáculo y termina su movimiento
      const back=m.r+0.01;m.pos={x:cross.x-dx/L*back,y:cross.y-dy/L*back};m.moved=m.moveAllow;
      if(r.res==='fall'&&kind==='climb'){TR.fallDamage(S,m,prog,fallHit);m.climbState=null}   // [01-p31] cae al pie de la superficie; daño solo si había subido
      else if(r.res==='fall'&&kind!=='jump')TR.fallDamage(S,m,kind==='leap'?(cross.f.depth||0):0,fallHit);   // [01-p30] cae al fondo del hueco
      S.emit({e:'moveFailed',id:m.id},'01-p29');return{ok:true,used:toContact,failed:true}}
    const over=m.r+0.01+(cross.f.type==='gap'?cross.f.width:0);
    let beyond={x:cross.x+dx/L*over,y:cross.y+dy/L*over};
    {const bd=S.board;if(bd&&bd.w&&!m.riding&&(beyond.x<m.r-1e-9||beyond.y<(S.scenarioId?m.r:-1e9)-1e-9||beyond.x>bd.w-m.r+1e-9||(S.scenarioId&&beyond.y>bd.h-m.r+1e-9))){const back=m.r+0.01;m.pos={x:cross.x-dx/L*back,y:cross.y-dy/L*back};m.moved=m.moveAllow;S.emit({e:'moveFailed',id:m.id},'01-p20');return{ok:true,used:toContact,failed:true}}}   // [01-p20] no se puede aterrizar fuera de la mesa: se queda ante el obstáculo
    {   // [01-p29] se coloca al otro lado tocando el obstáculo; si ahí hay otra peana, se desliza a lo largo del obstáculo hasta el hueco libre más cercano (no se puede acabar encima de otro modelo)
      const fa=cross.f.a,fb=cross.f.b,fl=Math.hypot(fb.x-fa.x,fb.y-fa.y)||1,ux=(fb.x-fa.x)/fl,uy=(fb.y-fa.y)/fl;
      const clear=p=>!S.models.some(n=>n.alive&&n!==m&&!n.riding&&!n.passenger&&Math.hypot(p.x-n.pos.x,p.y-n.pos.y)<m.r+n.r-1e-6);
      if(!clear(beyond)){let found=null;for(let s=0.1;s<=4&&!found;s+=0.1)for(const sg of[1,-1]){const p={x:beyond.x+ux*s*sg,y:beyond.y+uy*s*sg};if(clear(p)){found=p;break}}
        if(found)beyond=found;else{const back=m.r+0.01;m.pos={x:cross.x-dx/L*back,y:cross.y-dy/L*back};m.moved=m.moveAllow;S.emit({e:'moveFailed',id:m.id},'01-p29');return{ok:true,used:toContact,failed:true}}}}
    let climbCost=0;
    if(kind==='climb'){   // [01-p31] trepar es terreno difícil: cada pulgada de altura gasta 2; "sube hasta moverse su Movimiento máximo o llegar arriba"
      const left=Math.max(0,allow-toContact),need=2*(Hc-prog);
      if(left+1e-9<need){const cap=left/2;m.climbState={f:cross.f,prog:prog+cap};{let q=null;for(let t=m.r+0.01;t<=m.r+4&&!q;t+=0.1){const p={x:cross.x-dx/L*t,y:cross.y-dy/L*t};if(!S.models.some(n=>n.alive&&n!==m&&!n.riding&&!n.passenger&&n.pos&&Math.hypot(p.x-n.pos.x,p.y-n.pos.y)<m.r+n.r-1e-6))q=p}   // [01-p20] la peana no puede quedar encima de otra: se retrocede por el trayecto hasta un hueco libre
        m.pos=q||{x:cross.x-dx/L*(m.r+0.01),y:cross.y-dy/L*(m.r+0.01)}}m.moved=m.moveAllow;
        S.emit({e:'climbProgress',id:m.id,prog:+(prog+cap).toFixed(2),h:Hc},'01-p31');return{ok:true,used:toContact+left,partial:true}}
      climbCost=need;m.climbState=null}
    if(r.res==='ok'){ // 2-5: cruza (o llega arriba) y no puede mover más
      m.pos=beyond;m.moved=m.moveAllow;return{ok:true,used:toContact+climbCost}}
    // 6: continúa su movimiento hasta el máximo; el resto del camino puede tener más obstáculos
    m.pos=beyond;const spent=Math.min(allow,toContact+climbCost+2*m.r);m.moved+=spent;
    const rest=tryMove(S,m,dest,{chargeTarget,crushDone:true,carry:carry+spent});
    if(rest.ok)return{ok:true,used:spent+(rest.used||0)};
    // no llega entero: avanza por el camino todo lo que permite su Movimiento
    const rem=m.moveAllow-m.moved;if(rem<=1e-9){S.emit({e:chargeTarget?'charge':'move',id:m.id,to:m.pos,len:+(carry+spent).toFixed(2),target:chargeTarget&&chargeTarget.id},'01-p24');return{ok:true,used:spent}}
    const dl=Math.hypot(dest.x-m.pos.x,dest.y-m.pos.y)||1,t=Math.min(1,rem/dl);
    let lo=0,hi=t;const pf=x=>({x:m.pos.x+(dest.x-m.pos.x)*x,y:m.pos.y+(dest.y-m.pos.y)*x});
    const cst=x=>{const q=pf(x);return Math.hypot(q.x-m.pos.x,q.y-m.pos.y)+TR.difficultExtra(S,m,[m.pos,q])};
    if(cst(hi)>rem){for(let k=0;k<40;k++){const mid=(lo+hi)/2;if(cst(mid)<=rem)lo=mid;else hi=mid}hi=lo}
    if(hi>1e-6){const r2=tryMove(S,m,pf(hi),{chargeTarget:null,crushDone:true,carry:carry+spent});return{ok:true,used:spent+(r2.used||0)}}
    S.emit({e:chargeTarget?'charge':'move',id:m.id,to:m.pos,len:+(carry+spent).toFixed(2),target:chargeTarget&&chargeTarget.id},'01-p24');return{ok:true,used:spent}}
  if(m.sr&&m.sr.Fly&&!flying&&woodAt(dest))m.inWood=true;
  const cbPre=m.sr&&m.sr['Crushing Blow']?new Set(S.models.filter(x=>x!==m&&x.alive&&G.touching(m,x)).map(x=>x.id)):null;
  m.pos={x:dest.x,y:dest.y};m.moved+=cost;
  if(cbPre)crushingBlow(S,m,cbPre);   // [doc10-p102]
  if(chargeTarget){heavyCharged(S,chargeTarget);m.chargedAt=chargeTarget.id;m.charged=true;if(S.scenarioHooks&&S.scenarioHooks.onCharge)S.scenarioHooks.onCharge(S,m,chargeTarget);if(!G.touching(m,chargeTarget)&&BR.defends(S,m,chargeTarget))m.barAtt=true}
  S.emit({e:chargeTarget?'charge':'move',id:m.id,to:dest,len:+(cost+carry).toFixed(2),target:chargeTarget&&chargeTarget.id},'01-p24');
  return{ok:true,used:cost};
}
// puntos de contacto candidatos para cargar a n: peana del cargador tocando a n (varios ángulos)
function chargePoints(m,n,k=16){const pts=[];const R=m.r+n.r+0.0;for(let i=0;i<k;i++){const a=2*Math.PI*i/k;pts.push({x:n.pos.x+R*Math.cos(a),y:n.pos.y+R*Math.sin(a)})}
  pts.sort((p,q)=>Math.hypot(p.x-m.pos.x,p.y-m.pos.y)-Math.hypot(q.x-m.pos.x,q.y-m.pos.y));return pts}
// [01-p25] la Línea de Visión antes de mover es requisito de carga (v0: sin terreno que bloquee)
const DR=require('./drums');const LOS=require('./los');const hasLOS=(S,a,b,o)=>LOS.los(S,a,b,o);   // [01-p16]
// Thick Fog (The High Pass) [16-p109]: no se ve a m\u00e1s de 12"; a m\u00e1s de 6" hace falta un D6 de 4+ para disparar o cargar contra ese modelo (una tirada por tirador, objetivo, turno y acci\u00f3n)
function fogSees(S,m,n,kind){if(!S.fog)return true;const g=G.gap(m,n);if(g>12+1e-9)return false;if(g<=6+1e-9)return true;
  S.fogRolls=S.fogRolls||{};const k=kind+':'+m.id+':'+n.id+':'+S.turn;
  if(!(k in S.fogRolls)){const r=S.rng.d6();S.fogRolls[k]=r>=4;S.emit({e:'fogSight',id:m.id,target:n.id,dice:r,ok:r>=4,kind},'16-p109')}
  return S.fogRolls[k]}
function legalCharges(S,m,anyOnly){const res=[];if(m.noChargeTurn===S.turn||m.noCharge||(m.sr&&(m.sr['It will never really Heal']||m.sr['Only a Pony']))||(m.marchDeclared&&S.phase==='move'))return res;   // [01-p90] el tambor impide cargar
  const A=m.moveAllow-m.moved;for(const n of enemies(S,m)){if(n.inHowdah||n.siege||n.charge||(m.noChgInv&&m.noChgInv.has(n.id)))continue;if(!fogSees(S,m,n,'charge'))continue;if(S.scenarioHooks&&S.scenarioHooks.cannotSee&&S.scenarioHooks.cannotSee(S,m,n))continue;if(!hasLOS(S,m,n,{charge:true}))continue;if(G.gap(m,n)>A+0.05&&!(S.terrain&&S.terrain.some(BR.isBarrier)))continue;
  const spots=(S.terrain&&S.terrain.some(BR.isBarrier))?BR.chargeSpots(S,m,n).map(x=>x.p):[];
  for(const p of spots.concat(chargePoints(m,n).slice(0,4))){const probe=JSON.parse(JSON.stringify({pos:m.pos}));const sv={pos:m.pos,moved:m.moved};
    // prueba sin efectos
    const saved={pos:{...m.pos},moved:m.moved,charged:m.charged};S.spec=(S.spec||0)+1;let r;try{r=tryMove(S,m,p,{chargeTarget:n})}finally{S.spec--}   // prueba sin efectos ni eventos
    m.pos=saved.pos;m.moved=saved.moved;m.charged=saved.charged;
    if(r.ok){res.push({target:n,dest:p,len:r.used});if(anyOnly)return res;break}}}
  return res}

// ---- Acciones Heroicas ---- [01-p69..p74]
// Básicas (todo Héroe): Mover, Disparar, Combate, Desafío [01-p69]. El resto solo si el perfil las lista (m.actions) [01-p71]
const PH={move:'move',march:'move',resolve:'move',channelling:'move',shoot:'shoot',accuracy:'shoot',combat:'fight',strike:'fight',defence:'fight',strength:'fight',challenge:'fight'};
const BASIC=['move','shoot','combat','challenge'];
const near6=(S,h,x)=>G.dist(h.pos,x.pos)-h.r-x.r<=6+1e-9; // "a 6 pulgadas": de peana a peana
function sbProt(S,h){S.sbProt=S.sbProt||{};let p=S.sbProt[h.id];if(p)return p;   // In Defence of the King [02-p106]: Héroe Dwarf de mayor Heroic Tier del bando, repartido entre Shieldbearers
  const hs=S.models.filter(x=>x.alive&&x.side===h.side&&x.hero&&(x.kw||[]).includes('Dwarf')).sort((u,v)=>(u.tier==null?3:u.tier)-(v.tier==null?3:v.tier));if(!hs.length)return null;
  const used=Object.values(S.sbProt);p=hs.find(x=>!used.includes(x))||hs[0];S.sbProt[h.id]=p;S.emit({e:'sbProtect',id:h.id,hero:p.id},'02-p106');return p}
function sbFree(S,h){if(!h.alive||!h.sr||!h.sr['In Defence of the King']||h.hero||!isEngaged(S,h))return false;const p=sbProt(S,h);
  return !!(p&&p.alive&&isEngaged(S,p)&&G.gap(h,p)<=3+1e-9)}
function scFree(S,h){if(sbFree(S,h)){h.joinAlly=sbProt(S,h);return true}return !!(S.scenarioHooks&&S.scenarioHooks.freeHeroicCombat&&S.scenarioHooks.freeHeroicCombat(S,h))}
function heroicOptions(S,h,ph){if(h.objectModel||h.transfixed||h.paralysed)return[];   // [01-p98] Inmovilizado/Paralizado: no declara Acciones Heroicas
    // un Objeto (Faramir inconsciente [14-p36]) no actúa: tampoco declara Acciones Heroicas
  willMen(S);if(h.willMen)return[];if(S.scenarioHooks&&S.scenarioHooks.noHeroic&&S.scenarioHooks.noHeroic(S,h,ph))return[];   // escenario: sin Acciones Heroicas (p. ej. Ataque de Wargos, turno 1) [15-p22]
  const o=[];if(!h.hero){if(ph==='fight'&&isEngaged(S,h))o.push({hero:h,act:'combat'});return o}   // Guerrero con Combate Heroico gratis (Pelennor)
  const inv=!!h.invisible;   // [06-p41] un Héroe invisible no puede llamar acciones que arrastren a aliados
  const hn=(h.actions||[]).map(x=>String(x).replace(/^\s*Heroic\s+/i,'').trim().toLowerCase());   // el catálogo guarda 'Heroic Strike'; el motor usa 'strike' [01-p71]
  const has=a=>PH[a]===ph&&(BASIC.includes(a)||hn.includes(a));
  const eng=isEngaged(S,h);
  for(const a of Object.keys(PH)){if(!has(a))continue;
    if(a==='march'&&S.scenarioHooks&&S.scenarioHooks.noMarch&&S.scenarioHooks.noMarch(S,h))continue;   // escenario: sin Marcha Heroica [17-p22]
    if(a==='move'){o.push({hero:h,act:a,call:false});if(!inv)o.push({hero:h,act:a,call:true})}
    else if(a==='march'){o.push({hero:h,act:a,call:false});if(!inv)o.push({hero:h,act:a,call:true})}
    else if(a==='resolve'){o.push({hero:h,act:a})}
    else if(a==='channelling'){if(h.will>0&&h.powers&&h.powers.length)o.push({hero:h,act:a})}   // Canalización Heroica [01-p70]: los Poderes de este turno se lanzan en versión Canalizada
    else if(a==='shoot'){if(!eng){o.push({hero:h,act:a,call:false});if(!inv)o.push({hero:h,act:a,call:true})}}   // [01-p70] no si está trabado
    else if(a==='accuracy'){if(!eng){o.push({hero:h,act:a,call:false});if(!inv)o.push({hero:h,act:a,call:true})}} // [01-p72]
    else if(a==='combat'||a==='strike'||a==='defence'||a==='strength'){if(eng)o.push({hero:h,act:a})}
    else if(a==='challenge'){if(!h.challenge)for(const e of touchEng(S,h))if(e.hero&&((e.tier==null?3:e.tier)<=(h.tier==null?3:h.tier)||(h.sr&&h.sr['A Worthy Foe']))&&!e.challenge)o.push({hero:h,act:a,foe:e})}} // [01-p74] el rival debe ser de su mismo Rango Heroico o SUPERIOR (1 = Leyenda es el más alto)
  if(h.sr&&h.sr.Lumbering)return o.filter(x=>x.act!=='move');   // Bombur: no puede llamar Movimientos Heroicos [doc10]
  return o}
// The Tainted — Miasmatic Presence [02-p129]: al inicio de la fase de Movimiento, antes de las Acciones Heroicas, gasta 1 de Voluntad; hasta el final del turno los Guerreros a 6" no usan ¡Mantened la posición! ni participan en Acciones Heroicas
function mirrorInit(S){if(S.mirrorInit)return;S.mirrorInit=true;S.mirrors=[];
  for(const e of S.models.filter(x=>x.sr&&x.sr['Legendary Hero']&&!x._lh)){e._lh=true;let v=e.might;   // Eorl [02-p70]: la primera vez por turno que gasta un Might, 4+ y es gratis
    Object.defineProperty(e,'might',{configurable:true,enumerable:true,get(){return v},set(n){if(n<v&&e.lhTurn!==S.turn&&e.alive!==false){e.lhTurn=S.turn;const r=S.rng.d6();S.emit({e:'legendaryHero',id:e.id,dice:r,free:r>=4},'02-p70');if(r>=4)return}v=n}})}
  S.nests=[];for(const d of S.models.filter(x=>x.alive&&x.sr&&x.sr['Protect the Nest'])){   // Cave Drake [02-p162]: un marcador de Nido (25mm) por Dragón, en cualquier punto del tablero
    const bw=(S.board&&S.board.w)||48,bh=(S.board&&S.board.h)||48,c=[{x:d.pos.x,y:d.pos.y}];for(const r of [6,12])for(let i=0;i<8;i++){const p={x:d.pos.x+Math.cos(i*Math.PI/4)*r,y:d.pos.y+Math.sin(i*Math.PI/4)*r};if(p.x>0&&p.y>0&&p.x<bw&&p.y<bh)c.push(p)}
    const p=S.decide('nestPlace',{model:d,S},c);S.nests.push({pos:p,owner:d.id,side:d.side});S.emit({e:'nestPlaced',id:d.id,pos:p},'02-p162')}   // Espejo de Galadriel [02-p87]: Objeto Pesado D8 H3 a ≤6" de Galadriel al inicio
  for(const g of S.models.filter(x=>x.alive&&x.sr&&x.sr['Mirror of Galadriel'])){let pos=null;for(let i=0;i<16&&!pos;i++){const an=i*Math.PI/8,p={x:g.pos.x+Math.cos(an)*(g.r+0.6),y:g.pos.y+Math.sin(an)*(g.r+0.6)};if(S.models.every(n=>!n.alive||G.dist(n.pos,p)>n.r+0.5))pos=p}
    const o={id:'mirror'+g.id,heavy:true,mirror:true,def:8,wounds:3,pos:pos||{x:g.pos.x+g.r+0.6,y:g.pos.y},holder:null,side:g.side,owner:g.id};S.mirrors.push(o);S.emit({e:'mirrorPlaced',id:g.id},'02-p87')}}
function mirrorEnd(S){for(const o of S.mirrors||[]){if(o.destroyed)continue;const p=o.holder&&o.holder.alive?o.holder.pos:o.pos;
    const c=S.models.filter(x=>x.alive&&x.side===o.side&&x.hero&&x.P0&&x.P0.Fa!=null&&x.fate<x.P0.Fa&&G.dist(x.pos,p)<=6+1e-9);if(!c.length)continue;
    const t=S.decide('mirrorFate',{mirror:o,S},c);if(t){t.fate=t.P0.Fa;S.emit({e:'mirrorFate',id:t.id,fate:t.fate},'02-p87')}}}
function wormCheck(S){for(const w of S.models.filter(x=>x.alive&&x.sr&&x.sr['Broken Loyalties']&&!x.betrayed)){   // Worm [02-p213]: con Sharkey a 1 Herida y sin Destino se vuelve enemigo
    const sh=S.models.find(x=>x.alive&&x.side===w.side&&/^Sharkey\b/i.test(x.name||''));
    if(sh&&sh.wounds<=1&&!(sh.fate>0)){w.betrayed=sh;w.origSide2=w.side;w.side=other(w.side);S.emit({e:'wormBetrays',id:w.id,sharkey:sh.id},'02-p213')}}}
function reavers(S){mirrorInit(S);wormCheck(S);for(const m of S.models.filter(x=>x.alive&&x.sr&&x.sr['Mindless Killers']&&x.side===S.priority&&!x.inert)){   // Mindless Killers [02-p210]
    const bo=S.models.filter(x=>x.alive&&x.side===m.side&&/Bo'sun/i.test(x.name||''));if(bo.some(b=>G.dist(m.pos,b.pos)<6-1e-9))continue;if(isEngaged(S,m))continue;
    S.emit({e:'mindlessKillers',id:m.id},'02-p210');
    const auto=S.decide('reaverAutoFail',{model:m,S},[false,true]);
    if(!auto&&courageTest(S,m,'Mindless Killers',0,true))continue;
    m.rampageTurn=S.turn;S.emit({e:'rampage',id:m.id},'02-p210');
    m.moveAllow=m.P0.Mv;m.moved=0;m.mr=null;m.noCharge=false;
    const en=enemies(S,m).filter(n=>n.alive&&!n.inert).sort((u,v)=>G.dist(m.pos,u.pos)-G.dist(m.pos,v.pos));
    const ch=legalCharges(S,m);let act=null;
    if(en.length){const d0=G.gap(m,en[0]);const tied=ch.filter(c=>Math.abs(G.gap(m,c.target)-d0)<1e-6);if(tied.length)act=S.decide('reaverTarget',{model:m,S},tied.map(c=>({kind:'charge',target:c.target,dest:c.dest})))}
    if(!act){const fr=S.models.filter(x=>x.alive&&x!==m&&x.side===m.side&&!x.inert).sort((u,v)=>G.dist(m.pos,u.pos)-G.dist(m.pos,v.pos))[0];
      if(fr){const A=m.moveAllow-m.moved;if(G.gap(m,fr)<=A+0.05){for(const p of chargePoints(m,fr).slice(0,16)){const sv={pos:{...m.pos},moved:m.moved,charged:m.charged};S.spec=(S.spec||0)+1;let r;try{r=tryMove(S,m,p,{chargeTarget:fr})}finally{S.spec--}m.pos=sv.pos;m.moved=sv.moved;m.charged=sv.charged;if(r.ok){act={kind:'charge',target:fr,dest:p};break}}}}}
    if(!act&&en.length){const mv=moveOptions0(S,m).filter(x=>x.kind==='move'&&x.dest);if(mv.length){const T=en[0];mv.sort((u,v)=>Math.hypot(u.dest.x-T.pos.x,u.dest.y-T.pos.y)-Math.hypot(v.dest.x-T.pos.x,v.dest.y-T.pos.y));act=mv[0]}}
    if(act){if(act.kind==='charge'&&act.target.side===m.side){act.target.moveForgone=true;act.target.moved=act.target.moveAllow}applyMoveAction(S,m,act)}
    m.moveForgone=true;m.moved=m.moveAllow}}
function miasmatic(S){reavers(S);for(const [k,key,dec,tag] of [['Master of Poisons','masterTurn','masterPoisons','02-p144'],['Arcana Leech','leechTurn','arcanaLeech','02-p142']])for(const t of S.models.filter(x=>x.alive&&x.sr&&x.sr[k]&&x.will>0&&x.side===S.priority)){   // Betrayer / Undying: al inicio del Movimiento gastan 1 de Voluntad
  if(S.decide(dec,{model:t,S},[true,false])){t.will--;t[key]=S.turn;S.emit({e:dec,id:t.id,left:t.will},tag)}}
for(const t of S.models.filter(x=>x.alive&&x.sr&&x.sr['Miasmatic Presence']&&x.will>0&&x.side===S.priority)){
  if(S.decide('miasmatic',{model:t,S},[true,false])){t.will--;t.miasmaTurn=S.turn;S.emit({e:'miasmatic',id:t.id,left:t.will},'02-p129')}}}
// The Dark Marshal — Rule Through Fear [02-p140]: gasta 1 de Voluntad; los Guerreros amigos a 6" cuentan como en rango de estandarte hasta la fase Final
function ruleThroughFear(S){for(const t of S.models.filter(x=>x.alive&&x.sr&&x.sr['Rule Through Fear']&&x.will>0&&x.side===S.priority))if(S.decide('ruleThroughFear',{model:t,S},[true,false])){t.will--;t.rtfTurn=S.turn;S.emit({e:'ruleThroughFear',id:t.id,left:t.will},'02-p140')}}
function willMen(S){for(const t of S.models)if(t.sr&&t.sr['The Will of Men is Easily Corrupted'])t.willMen=t.alive&&S.models.some(x=>x.alive&&x!==t&&/Wormtongue/i.test(x.name||'')&&Math.hypot(x.pos.x-t.pos.x,x.pos.y-t.pos.y)-x.r-t.r<=6+1e-9)}
const shc=(S,h)=>!!(S.scenarioHooks&&S.scenarioHooks.freeHeroicCombat&&S.scenarioHooks.freeHeroicCombat(S,h));   // Combate Heroico gratis por regla de escenario: no gasta Poder aunque lo tenga (Marcha de los Muertos [14-p58])
const sfa=(S,h)=>!!(S.scenarioHooks&&S.scenarioHooks.freeHeroicAny&&h.campFreeTurn!==S.turn&&S.scenarioHooks.freeHeroicAny(S,h));   // Campaña [14-p69-73]: una Acción Heroica por turno sin gastar Poder (aunque tenga 0)
const sfmar=(S,h)=>!!(S.scenarioHooks&&S.scenarioHooks.freeMarch&&S.scenarioHooks.freeMarch(S,h));   // Marcha Heroica gratis por regla de escenario (Fall Back! [16-p19])
const sfm=(S,h)=>!!(S.scenarioHooks&&S.scenarioHooks.freeHeroicMove&&S.scenarioHooks.freeHeroicMove(S,h));   // Acción Heroica de Movimiento gratis por regla de escenario (Imrahil [14-p45])
function heroicDeclare(S,ph){willMen(S);for(const h of alive(S))if(h.sr&&(h.sr['Ancestral Fury']||h.sr['Demon of the Ancient World']))h.freeHA=true;   // Thorin KUM: Combate Heroico gratis cada fase de Lucha [doc10-p37]
   // [01-p69] por turnos, empieza quien NO tiene Prioridad; cada Héroe una por fase; no se puede deshacer
  const done=[];let side=other(S.priority),passes=0,guard=0;
  if(ph==='fight')for(const h of S.models)if(h.alive&&(h.huntTurn===S.turn||h.letEmTurn===S.turn)&&!(h.hActs=h.hActs||{})[ph]){h.hActs[ph]='combat';done.push({hero:h,act:'combat',hunt:true});S.emit({e:'heroic',id:h.id,act:'combat',call:false,might:h.might,free:'huntRingbearer'},'17-p104')}   // Hunt the Ringbearer: Combate Heroico gratis, declarado antes que los dem\u00e1s
  while(passes<2&&guard++<40){const opts=[null];
    for(const h of alive(S,side))if(!h.willMen&&(h.hero||(scFree(S,h)))&&(h.might>0||sfa(S,h)||ABL.altPayer(S,h,'*')||ABL.freeJoin(S,h)||((h.axeRemoved||sfm(S,h))&&!h.hActs.move)||sfmar(S,h)||h.freeHA||h.freeStrike||(scFree(S,h)))&&!(h.hActs=h.hActs||{})[ph])opts.push(...heroicOptions(S,h,ph).filter(o=>h.might>0||sfa(S,h)||(o&&ABL.altPayer(S,h,o.act))||(h.freeHA&&o&&o.act==='combat')||(o&&o.act==='combat'&&ABL.freeJoin(S,h))||(o&&o.act==='move'&&(h.axeRemoved||sfm(S,h)))||(o&&o.act==='march'&&sfmar(S,h))||(h.freeStrike&&o&&o.act==='strike')||(o&&o.act==='combat'&&scFree(S,h))));
    const wormNear=h=>S.models.some(w=>w.alive&&w.sr&&w.sr['Wormtongue']&&w.side!==h.side&&G.dist(w.pos,h.pos)-w.r-h.r<=6+1e-9);   // Gríma [02]: con un Héroe enemigo a 6" las Acciones Heroicas cuestan 2 Might
    for(let i=opts.length-1;i>0;i--){const h=opts[i].hero;if(h&&h.might<2&&wormNear(h)&&!h.freeHA&&!h.freeStrike)opts.splice(i,1)}
    const ch=opts.length>1?S.decide('heroicDeclare',{side,phase:ph,S},opts):null;const mb0=ch?ch.hero.might:0;
    if(ch){if(sfa(S,ch.hero)){ch.hero.campFreeTurn=S.turn}else if(ch.act==='strike'&&ch.hero.freeStrike){}else if(ch.act==='combat'&&shc(S,ch.hero)){if(S.scenarioHooks.freeUsed)S.scenarioHooks.freeUsed(S,ch.hero)}else if(ch.act==='combat'&&!(ch.hero.might>0)&&scFree(S,ch.hero)){}else if(ch.act==='combat'&&ch.hero.freeHA){ch.hero.freeHA=false}else if(ch.act==='combat'&&ABL.freeJoin(S,ch.hero)){ch.hero.joinAlly=ABL.freeJoin(S,ch.hero)}else if(ch.act==='move'&&(ch.hero.axeRemoved||sfm(S,ch.hero))){}else if(ch.act==='march'&&sfmar(S,ch.hero)){S.emit({e:'freeMarch',id:ch.hero.id},'16-p19')}else if(ch.act==='move'&&TW.marchFree(S,ch.hero)){S.emit({e:'towerFreeMarch',id:ch.hero.id},'doc10-p94')}else if(ABL.payAlt(S,ch.hero,ch.act)){}else if(ABL.coolHeaded(S,ch.hero)){}else ch.hero.might--;ch.hero.hActs[ph]=ch.act;   // [02-p239] Merry y Pippin: un Combate Heroico gratis
      done.push(ch);passes=0;
      if(ch.act==='strike'&&ph==='fight')for(const am of S.models.filter(x=>x.alive&&x.sr&&x.sr['The Lord of Blades']&&x.side!==ch.hero.side&&engagedWith(S,x).includes(ch.hero))){   // Amdûr [02-p185]: copia gratis el Golpe Heroico enemigo (o cambia su acción ya declarada, sin recuperar Might)
        const ex=done.find(d=>d.hero===am);am.hActs=am.hActs||{};
        if(ex){if(ex.act!=='strike'&&S.decide('lordOfBlades',{model:am,S},[true,false])){ex.act='strike';am.hActs[ph]='strike';S.emit({e:'lordOfBlades',id:am.id,change:true},'02-p185')}}
        else if(!am.hActs[ph]&&S.decide('lordOfBlades',{model:am,S},[true,false])){am.hActs[ph]='strike';done.push({hero:am,act:'strike'});S.emit({e:'lordOfBlades',id:am.id},'02-p185')}}
      {const h=ch.hero;   // La marioneta del Maestro (Braga) 4+ gratis [doc10-p46]; Da! Down Here! (Bard/Bain con ambas hijas): Combate Heroico gratis [doc10-p50]
        if(h.might<mb0){let free=false;
          if(wormNear(h)&&h.might>0)h.might--;
          if(['move','march','shoot'].includes(ch.act)&&S.models.some(t=>t.alive&&t.side===h.side&&t.sr&&t.sr['Whip of the Masters']&&t.army===h.army&&G.dist(t.pos,h.pos)-t.r-h.r<=6+1e-9)){const r=S.rng.d6();S.emit({e:'whipOfMasters',id:h.id,dice:r,free:r>=4},'02-habilidad');if(r>=4)free=true}   // Taskmaster: 4+ gratis
          if(h.sr&&h.sr["The Master's Puppet"]){const ms=S.models.find(x=>x.alive&&x.side===h.side&&x.sr&&x.sr['Moneybags']&&x.will>0&&G.gap(x,h)<=6+1e-9);if(ms){const r=S.rng.d6();free=r>=4;S.emit({e:'mastersPuppet',id:h.id,dice:r,free},'doc10-p46')}}
          if(!free&&ch.act==='combat'&&h.sr&&h.sr['Da! Down Here!']&&h.bothGirls)free=true;
          if(free)h.might=mb0}}
      S.emit({e:'heroic',id:ch.hero.id,act:ch.act,call:ch.call||false,might:ch.hero.might},'01-p69')
      // [01-p105] Maestro de Batalla: el enemigo declara una Acción Heroica a 6": igual sin gastar Poder (con (N+): tirar D6)
      for(const mob of alive(S,other(ch.hero.side))){const mobV=mob.sr&&mob.sr['Master of Battle']!==undefined?mob.sr['Master of Battle']:(AB.azogMoB(S,mob)?true:undefined);   // [doc10-p92] Azog's Legion
      if(!mob.hero||!mob.sr||mobV===undefined||mob.hActs[ph]||G.gap(mob,ch.hero)>6)continue;
        const need=typeof mobV==='number'?mobV:0;let ok=true;
        if(need){const r=S.rng.d6();ok=r>=need;S.emit({e:'masterOfBattle',id:mob.id,dice:r,need,ok},'01-p105')}
        if(ok&&S.decide('masterOfBattleCall',{model:mob,act:ch.act,S},[false,true])){mob.hActs[ph]=ch.act;const hs=heroicOptions(S,mob,ph);const same=hs.find(x=>x&&x.act===ch.act)||{hero:mob,act:ch.act,call:false};
          done.push(Object.assign({},same,{hero:mob,free:true}));S.emit({e:'heroic',id:mob.id,act:ch.act,free:true,might:mob.might},'01-p105')}}}
    else passes++;
    side=other(side)}
  return done}
const followersOf=(S,h)=>(h.invisible||(h.voidHA&&h.voidHA.alive))?[]:alive(S,h.side).filter(x=>x!==h&&near6(S,h,x)&&AB.heroicBenefit(S,h,x));
// Movimiento Heroico / Marcha Heroica [01-p70/p71]
function runHeroicMoves(S,decl){
  let list=decl.filter(d=>d.act==='move'||d.act==='march'||d.act==='resolve');
  const sides=[...new Set(list.map(d=>d.hero.side))];
  let first=S.priority;
  if(sides.length>1){const r=S.rng.d6();
    // [01-p69] «El jugador con Prioridad tira un D6: 1-3 actúa primero el Malvado; 4-6, el Bueno.»
    // Know All Paths [doc15-p91]: quien normalmente gana con 4+ gana con 3+; quien gana con 1-3 gana con 1-4 (si ambos lo tienen se anulan)
    const kg=AB.knowAllPaths(S,'good'),ke=AB.knowAllPaths(S,'evil');let need=4;if(kg&&!ke)need=3;else if(ke&&!kg)need=5;
    first=r>=need?'good':'evil';
    S.emit({e:'heroicOrder',dice:r,first,need},'01-p69')}
  list.sort((a,b)=>(a.hero.side===first?0:1)-(b.hero.side===first?0:1));
  // [06-p39] Movimiento y Marcha a 6" entre sí: mueve primero el del Movimiento Heroico (sin el bono de Marcha: la Marcha aún no ha llamado ¡A paso ligero!)
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const a=list[i],b=list[j];if(a.act==='march'&&b.act==='move'&&a.hero.side===b.hero.side&&near6(S,a.hero,b.hero)){list[i]=b;list[j]=a}}
  for(const d of list){const h=d.hero;if(!h.alive||d.cancel)continue;
    if(d.act==='move'&&h.chargedTurn===S.turn){d.cancel=true;d.done=true;S.emit({e:'heroicCancelled',id:h.id,charged:true},'01-p70');continue}   // [01-p70] «Si un Héroe declara un Movimiento Heroico pero es Cargado antes de poder realizarlo, se cancela y el punto de Might gastado se pierde»
    if(d.act==='resolve'){ // [01-p71] efecto inmediato; el Héroe no puede mover este turno
      for(const x of [h,...followersOf(S,h)])x.resistBonus=(x.resistBonus||0)+1;h.moveForgone=true;S.emit({e:'heroicResolve',id:h.id},'01-p71');continue}
    if(!brokenTestModel(S,h))continue;   // [01-p55/p70] el Héroe prueba Valor al comienzo de su movimiento; si huye, su Movimiento Heroico se cancela
    // [01-p80] Comandante de una Bestia de guerra: «sus Movimientos o Marchas Heroicos también afectan a la Bestia» (FAQ p.80: +3" por Marcha si la Bestia tiene las palabras clave); quien se mueve es la Bestia (con su tripulación)
    const wbm=h.inHowdah?S.models.find(x=>x.alive&&x.warBeast&&!x.warBeast.chariot&&WB.driver(x)===h):null;const mv=wbm||h;
    const march=d.act==='march',bonus=mv.cav||mv.fly?5:3;if(march){h.marchDeclared=true;mv.marchDeclared=true}   // [06-p39] no puede cargar en la Fase de Movimiento ni forzado
    const start={pos:{...h.pos},r:h.r};const fol=d.call&&!d.cancel?followersOf(S,h):[];
    d.done=true;
    if(march)mv.moveAllow=mv.P.Mv+bonus+(mv.drumBonus||0);   // FAQ p.70/p.89: Marcha Heroica y Tambor de guerra se suman en el mismo turno
    if(!mv.moveForgone){const opts=moveOptions(S,mv).filter(a=>!(march&&a.kind==='charge'));applyMoveAction(S,mv,S.decide('moveAction',{model:mv,S,heroic:d.act},opts))}
    mv.moveForgone=true;h.moveForgone=true;
    for(const f of fol){if(!h.alive&&!h.exited){f.moveForgone=true;continue}   // [06-p39] si el Héroe muere, los afectados no pueden terminar a 6" de él: no mueven
      if(!f.alive||f.moveForgone||f.moved>0||isEngaged(S,f))continue;
      if(!brokenTestModel(S,f))continue;   // [01-p55] cada afectado prueba al comienzo de su movimiento
      const cunning=!!(f.sr&&f.sr['Cunning Mind']);if(cunning&&!S.decide('cunningMind',{model:f,S,hero:h},[true,false]))continue;   // Cunning Mind (Snaga) [doc15-p73]: puede no participar y actuar normal despues
      if(march)f.moveAllow=f.P.Mv+(f.cav||f.fly?5:3)+(f.drumBonus||0);
      const d2=list.find(x=>x.hero===f&&!x.done&&(x.act==='move'||x.act==='march'));if(d2&&d.act==='move'){d2.cancel=true;S.emit({e:'heroicCancelled',id:f.id},'06-p38')}   // [06-p38] su Movimiento Heroico se pierde; puede moverse con el primero o renunciar
      const also=list.filter(x=>x!==d&&x.hero!==f&&!x.done&&!x.cancel&&x.call&&x.hero.alive&&near6(S,x.hero,f)).map(x=>x.hero);   // [06-p39] en rango de ambos: debe seguir en rango de ambos
      f.mr=cunning?null:{near:h,also,noCharge:march};   // Cunning Mind: no tiene que quedarse a 6"
      const opts=moveOptions(S,f);const act=S.decide('moveAction',{model:f,S,heroic:d.act},opts);applyMoveAction(S,f,act);f.mr=null;f.moveForgone=true} // [01-p70] el que no mueve, renuncia a mover
  }}
// Progeny (Reina Araña) [10-p115]: en su Fase de Movimiento gasta cualquier número de Voluntad restante; por cada punto coloca un Broodling a 3" de ella
// sin contacto con enemigos. Pueden mover y cargar ese turno y no cuentan para la Ruptura. Se decide al inicio de la fase.
let _bid=100000;
function progenyStart(S,only){for(const q of S.models.filter(x=>x.alive&&x.hero&&x.sr&&x.sr.Progeny&&x.will>0&&(!only||x===only))){
    const opts=[];for(let i=0;i<=q.will;i++)opts.push(i);const n=S.decide('progeny',{model:q,S},opts);if(!n)continue;
    const AR=require('./armies');let placed=0;
    for(let k=0;k<n;k++){let spot=null;
      for(const rr of [q.r+0.6,q.r+1.2,q.r+1.8,q.r+2.4])for(let i=0;i<24&&!spot;i++){const a=2*Math.PI*i/24,pt={x:q.pos.x+rr*Math.cos(a),y:q.pos.y+rr*Math.sin(a)};
        if(G.dist(pt,q.pos)-q.r-0.5>3+1e-9)continue;
        if(S.models.every(o=>!o.alive||Math.hypot(pt.x-o.pos.x,pt.y-o.pos.y)>=o.r+0.5+(o.side!==q.side?0.02:0)))spot=pt}
      if(!spot)break;
      let b;try{b=AR.build({mkModel},_bid++,q.side,'Broodling',spot.x,spot.y,{army:q.army,warband:q.warband})}catch(e){   // catálogo no cargado: perfil impreso [10-p116]
        b=mkModel(_bid++,q.side,'Broodling',{Mv:10,F:2,Sh:6,S:3,D:3,A:1,W:1,C:2,M:0,Wi:0,Fa:0},spot.x,spot.y,{kw:['Spider','Mirkwood','Infantry','Warrior'],army:q.army,warband:q.warband})}
      b.broodling=true;b.moved=0;b.noCharge=false;S.models.push(b);placed++}
    q.will-=placed;S.emit({e:'progeny',id:q.id,placed},'doc10-p115')}}
// ---- Fase de movimiento ----
function movePhase(S){for(const x of S.models)if(x.marauder)x.marauder.shot=false;
  S.phase='move';DR.snapshot(S);ABL.loremaster(S);miasmatic(S);swapWithMe(S);ABL.combatSynergy(S);if(S.scenario==='camp'&&S.camp)for(const m of S.models){const c=S.camp[m.side];m.campStart=!!(c&&G.dist(m.pos,c.c)+m.r<=c.r+1e-9)}   // [05-p24] al inicio del turno
  for(const m of S.models){const keep=m.barAtt&&m.alive&&S.models.some(n=>n.alive&&n.side!==m.side&&BR.defends(S,m,n));m.moved=0;m.charged=false;m.jumped=false;if(!keep)m.barAtt=false}
  for(const sl of S.models.filter(x=>x.alive&&x.sr&&x.sr['Pall of Darkness']&&x.will>0&&!x.inert)){   // Pall of Darkness (The Shadow Lord): al inicio de la fase de Movimiento, antes de declarar Acciones Heroicas, gasta 1 Voluntad
    if(S.decide('pallOfDarkness',{model:sl,S},[true,false])){sl.will--;S.pall={id:sl.id,turn:S.turn};S.emit({e:'pallOfDarkness',id:sl.id,left:sl.will},'doc10-pall')}}
  ABL.lookToSunStart(S);   // [doc15-p89]
  progenyStart(S);
  const order=[S.priority,other(S.priority)];
  const decl0=heroicDeclare(S,'move');   // [06-p38] primero se declaran las Acciones Heroicas, luego las reglas de inicio de fase
  // [01-p90] Tambor de guerra (X): al inicio de la Fase de Movimiento; +3" Infantería / +5" Caballería o Volar; no pueden cargar
  for(const side of order)for(const d of alive(S,side).filter(x=>x.drum&&!x.prone)){
    if(S.decide('warDrum',{model:d,S},[false,true])){for(const x of alive(S,side)){if(!x.kw||!(d.drum.kw||[]).every(k=>x.kw.includes(k))||G.gap(d,x)>12)continue;
      x.drumBonus=((x.cav||(x.sr&&x.sr.Fly))?5:3);x.moveAllow=x.P.Mv+x.drumBonus;x.noCharge=true}S.emit({e:'warDrum',id:d.id},'01-p90')}}
  runHeroicMoves(S,decl0);
  for(const side of order){
    syncPass(S);for(const t of alive(S,side))for(const p of t.passengers||[])if(p.alive&&p.riding&&!p.cavRide&&!p.inert&&S.decide('mpDismount',{model:p,carrier:t,S},[false,true]))dismountPass(S,t,p,false);   // «Should they dismount...» [02-p95]
    if(S.scenarioHooks&&S.scenarioHooks.moveStart)S.scenarioHooks.moveStart(S,side);if(S.traps&&S.traps.length)for(const x of S.models)if(x.alive&&x.side===side&&x.inPit)require('./traps').pitEscape(S,x);sentryPhase(S,side);wbStampedePhase(S,side);
    const pending=alive(S,side).filter(m=>!(S.scenarioHooks&&S.scenarioHooks.cannotMove&&S.scenarioHooks.cannotMove(S,m))&&!m.moveForgone&&m.gatekept!==S.turn&&!m.inert&&!m.inHowdah&&!m.siege&&!m.charge);   // [01-p81] la tripulación se mueve con la Bestia
    // Fuerza rota: cada modelo prueba Valor al inicio de su movimiento [01-p55]
    brokenTests(S,side);swimPhase(S,side);
    ABL.mercenaryAmbush(S,side);   // [doc10-p97]
    for(const m of alive(S,side))if(m.sr&&m.sr['Skin-changer'])ABL.skinChange(S,m);   // [doc10-p80, doc16-p68]
    for(const e of alive(S,side).filter(x=>x.siege&&!x.siege.disabled&&!x.siege.static)){   // [01-p114] mover la Máquina: 3 modelos a su Mv, 2 a la mitad
      const ang=S.decide('moveSiege',{engine:e,S},[null,...[0,1,2,3,4,5,6,7].map(i=>i*Math.PI/4)]);if(ang!==null&&ang!==undefined)SG.moveEngine(S,e,ang)}
    let guard=0;
    while(pending.length&&guard++<500){
      const choices=pending.filter(m=>m.alive&&!isEngaged(S,m));
      if(!choices.length)break;
      const pick=S.decide('selectMovingModel',{side,S,left:choices.length},[...choices,null]);
      if(!pick)break;pending.splice(pending.indexOf(pick),1);
      if(!brokenTestModel(S,pick))continue;   // [01-p55] prueba de Fuerza Rota al comienzo de su Movimiento
      RG.ringStart(S,pick);
      MG.castPhase(S,pick);songPhase(S,pick); // [01-p94] un Poder por Fase de Movimiento: antes, durante o después de mover
      if(!pick.alive||pick.transfixed||pick.paralysed||pick.fearTurn===S.turn){continue}
      if(S.scenarioHooks&&S.scenarioHooks.beforeMove)S.scenarioHooks.beforeMove(S,pick);   // escenario: justo antes de que el modelo mueva
      const opts=moveOptions(S,pick);
      const act=S.decide('moveAction',{model:pick,S,controller:pick.ringOpp?other(pick.side):pick.side},pick.ringOpp?opts.filter(o=>o.kind==='stay'||o.kind==='move'||o.kind==='charge'):opts);   // [01-p91] el rival solo mueve/carga al Portador
      applyMoveAction(S,pick,act);if(pick.carrying&&!pick.carrying.heavy&&pick.moved>1e-9)pick.carrying.mv=1;OB.afterAction(S,pick);FT.afterMove(S,pick);if(pick.alive&&pick.sr&&pick.sr.Progeny)progenyStart(S,pick);   // Progeny: 'en cualquier momento de su Fase de Movimiento' [doc10-p115]: también tras mover

      MG.castPhase(S,pick);songPhase(S,pick);
    }
    brokenFlush(S,side);
    for(const b of alive(S,side).filter(x=>x.howdahRappel&&x.warBeast&&x.moved>1e-9)){   // Rappelling Lines [02-p199]: tras mover la Bestia, los del Howdah pueden bajar (1 = cuerda rota, daño de caída; 2+ = a pie en contacto de peana)
      for(const c of CH.crew(b).slice()){if(!c.alive||!S.decide('rappel',{model:c,beast:b,S},[false,true]))continue;
        const q=S.rng.d6();S.emit({e:'rappel',id:c.id,dice:q},'02-p199');
        if(q===1){fallHit(S,c,3);if(!c.alive)continue}
        const ang=S.rng.d6()/6*Math.PI*2;b.warBeast.crew=b.warBeast.crew.filter(x=>x!==c);c.inHowdah=false;c.beastId=null;c.pos={x:b.pos.x+Math.cos(ang)*(b.r+c.r),y:b.pos.y+Math.sin(ang)*(b.r+c.r)}}}
    for(const t of alive(S,side))for(const p of t.passengers||[])if(p.alive&&!p.riding&&!p.cavRide&&!p.inert&&p.moved>1e-9&&!isEngaged(S,p)&&G.touching(p,t)&&S.decide('mpRemount',{model:p,carrier:t,S},[false,true])){p.riding=true;p.inHowdah=true;p.beastId=t.id;p.pos={x:t.pos.x,y:t.pos.y};S.emit({e:'passengerMount',id:p.id,on:t.id},'02-p95')}   // vuelven a montar al entrar en contacto de peana
    secondBreakfast(S,side);
    if(S.scenario){const sc1=require('./matched').SC[S.scenario];if(sc1&&sc1.afterMove)sc1.afterMove(S,side)}   // [05-p25] fin de la Fase de Movimiento del bando
  }
}
// [01-p34] Refuerzos: tras entrar, el modelo puede mover como de costumbre salvo cargar
// Ordenar/Compeler [01-p98]: el lanzador mueve al blanco hasta la mitad de su Movimiento (6" si Vuela [06-p41]), aunque ya haya movido; sin saltar, trepar, desmontar ni tumbarse;
// puede cargar (sin prueba de Terror), o soltar un objeto; después no puede mover más en el turno. Un modelo obligado a cargar sigue obligado [06-p41].
function commandMove(S,caster,t){
  if(!t.alive||t.warBeast)return;   // [06-p41] las Bestias de Guerra no se mueven por poderes
  const sv={moveAllow:t.moveAllow,moved:t.moved,mr:t.mr,noCharge:t.noCharge,marchDeclared:t.marchDeclared};
  t.mr=null;t.noCharge=false;t.moveAllow=(t.fly||(t.sr&&t.sr.Fly))?6:t.P.Mv/2;t.moved=0;t.cmdMove=true;   // FAQ p.70/97: quien declaró una Marcha Heroica no puede cargar ese turno ni siendo movido por otro modelo (marchDeclared se conserva)
  const opts=moveOptions(S,t).filter(a=>a.kind==='move'||a.kind==='charge'||a.kind==='stay'||a.kind==='dropObj');
  if(t.mustCharge&&opts.some(a=>a.kind==='charge'))opts.splice(0,opts.length,...opts.filter(a=>a.kind==='charge'));   // [06-p42] el obligado a cargar sigue obligado
  const act=S.decide('commandMove',{caster,target:t,S},opts);S.emit({e:'commandMove',id:t.id,by:caster.id},'01-p98');applyMoveAction(S,t,act);
  t.cmdMove=false;t.moveAllow=t.moved=Math.max(sv.moveAllow,t.moved);t.moveForgone=true;   // no puede mover más ese turno
}
// Infundir Miedo [01-p100]: el que falla la prueba de Valor mueve su Movimiento máximo directamente alejándose del lanzador; se detiene sin quedar en contacto de peana con otro modelo, en el borde del tablero o ante terreno infranqueable; no puede mover más ese turno
function fearRun(S,caster,x){
  if(!x.alive)return;const sv={moveAllow:x.moveAllow,moved:x.moved,mr:x.mr,noCharge:x.noCharge,marchDeclared:x.marchDeclared};
  const dx=x.pos.x-caster.pos.x,dy=x.pos.y-caster.pos.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;let travel=x.P.Mv;
  for(const n of S.models){if(!n.alive||n===x||n===caster)continue;const rx=n.pos.x-x.pos.x,ry=n.pos.y-x.pos.y,t=rx*ux+ry*uy,perp=Math.abs(rx*uy-ry*ux),R=n.r+x.r;if(t<=0||perp>=R)continue;
    travel=Math.min(travel,Math.max(0,t-Math.sqrt(R*R-perp*perp)-0.02))}
  const inside=s=>{const p={x:x.pos.x+ux*s,y:x.pos.y+uy*s},q=boardClamp(S,x,p);return Math.hypot(q.x-p.x,q.y-p.y)<1e-6};
  if(!inside(travel)){let lo=0,hi=travel;for(let i=0;i<30;i++){const mid=(lo+hi)/2;if(inside(mid))lo=mid;else hi=mid}travel=lo}
  x.mr=null;x.noCharge=false;x.marchDeclared=false;x.moveAllow=x.P.Mv;x.moved=0;let s=travel,done=0;
  while(s>0.01){const r=tryMove(S,x,{x:x.pos.x+ux*s,y:x.pos.y+uy*s});if(r&&r.ok&&!r.failed){done=s;break}s-=Math.max(0.05,s*0.05)}
  S.emit({e:'fearRun',id:x.id,by:caster.id,dist:done,max:x.P.Mv},'01-p100');
  x.moveAllow=x.moved=Math.max(sv.moveAllow||0,x.moved,x.P.Mv);x.moveForgone=true;x.fearTurn=S.turn}
function moveGroup(S,side,models){const pending=models.filter(m=>m.alive&&!m.inert);let guard=0;
  while(pending.length&&guard++<200){const choices=pending.filter(m=>m.alive&&!isEngaged(S,m));if(!choices.length)break;
    const pick=S.decide('selectMovingModel',{side,S,left:choices.length},[...choices,null]);if(!pick)break;pending.splice(pending.indexOf(pick),1);
    const act=S.decide('moveAction',{model:pick,S,controller:side},moveOptions(S,pick).filter(o=>o.kind!=='charge'));applyMoveAction(S,pick,act);OB.afterAction(S,pick);FT.afterMove(S,pick)}}
const EOWYN='I Shall Kill You if You Touch Him';
const eowynMark=(S,m)=>{const k=m.sr&&m.sr[EOWYN]&&S.theodenMark&&S.theodenMark[m.side];return k||null};
const eowynNear=(S,m)=>{const k=eowynMark(S,m);return !!k&&Math.hypot(m.pos.x-k.pos.x,m.pos.y-k.pos.y)<=3+1e-9};
function moveOptions(S,m){let o0=moveOptionsB(S,m);const H=S.scenarioHooks;if(m.prone)o0=o0.filter(x=>(x.kind!=='move'&&x.kind!=='charge')||(x.kind==='charge'&&H&&H.proneCharge&&H.proneCharge(S,m,x.target)));   // [01-p33] un modelo tumbado solo puede levantarse o gatear (salvo escenario)
  if(m.prone&&!o0.length)o0=moveOptions0(S,m).filter(x=>x.kind!=='move'&&x.kind!=='charge');   // si una regla obliga a mover/cargar (Furia, Éowyn, Worm…) y el modelo está Tumbado, solo le queda levantarse, gatear o quedarse [01-p33]
  if(H&&H.noCharge&&H.noCharge(S,m))o0=o0.filter(x=>x.kind!=='charge');if(H&&H.chargeTargetOk)o0=o0.filter(x=>x.kind!=='charge'||!x.target||H.chargeTargetOk(S,m,x.target));if(H&&H.restrictCharges){const c0=o0.filter(x=>x.kind==='charge');if(c0.length){const r=H.restrictCharges(S,m,c0);if(r&&r.length!==c0.length)o0=o0.filter(x=>x.kind!=='charge').concat(r)}}if(H&&H.mustCharge&&H.mustCharge(S,m)){const c=o0.filter(x=>x.kind==='charge');if(c.length)return c}if(H&&H.mustMoveBack&&H.mustMoveBack(S,m)){const mv=o0.filter(x=>x.kind==='move'&&(!H.canEnter||H.canEnter(S,m,x.dest)));if(mv.length)return mv}if(H&&H.restrictMove){const r=H.restrictMove(S,m,o0);if(r)return r}return o0.length?o0:moveOptions0(S,m).filter(x=>x.kind!=='charge'&&!(m.prone&&x.kind==='move'))}   // si una obligación (cargar al retado, Furia…) queda sin opciones (p. ej. escenario sin cargas), el modelo conserva el resto de acciones: nunca se queda sin ninguna   // escenario: movimiento obligado (p. ej. Sam en Cirith Ungol [17-p61])
function moveOptionsB(S,m){if((m.snared||m.campHold===S.turn)&&m.alive)return[{kind:'stay'}];if(m.noActiveTurn===S.turn&&!m._nat){m._nat=true;try{return moveOptionsB(S,m).filter(x=>!['heal','raiseSpirits','fellLight'].includes(x.kind))}finally{m._nat=false}}   // A Fell Light is in Them [02-p56]: no puede usar habilidades Activas el resto de la fase de Movimiento
  if(m.sr&&m.sr['Water Dweller']){const iw=ABL.inWater(S,m);if(iw)m.moveAllow=Math.max(m.moveAllow,m.P0.Mv*2);m.sr['Monstrous Charge']=iw?true:undefined}   // Watcher: en agua Movimiento doble y Carga Monstruosa [02-p163]
  const mk=eowynMark(S,m);if(mk&&m.alive){const o=moveOptions0(S,m),d=Math.hypot(m.pos.x-mk.pos.x,m.pos.y-mk.pos.y);   // Éowyn [02-p67]: debe avanzar hacia el marcador; a 3" no puede alejarse más de 3"
  if(d>3+1e-9){const mv=o.filter(x=>x.kind==='move'&&x.dest);if(mv.length){mv.sort((u,v)=>Math.hypot(u.dest.x-mk.pos.x,u.dest.y-mk.pos.y)-Math.hypot(v.dest.x-mk.pos.x,v.dest.y-mk.pos.y));return [mv[0]]}}
  else return o.filter(x=>x.kind==='stay'||(x.kind==='move'&&x.dest&&Math.hypot(x.dest.x-mk.pos.x,x.dest.y-mk.pos.y)<=3+1e-9)||(x.kind!=='move'&&x.kind!=='charge'))}
   // [01-p110] Objeto Pesado: Movimiento máximo a la mitad y debe soltarlo antes de cargar
  if(m.carrying&&m.carrying.heavy&&!isMonster(m)){const full=m.moveAllow;m._fullAllow=full;const alone=!FT.togetherCarry(m.carrying)&&!(m.sr&&m.sr.Burly);if(alone)m.moveAllow=Math.min(m.moveAllow,m.P0.Mv/2);   // dos o más portadores —o un modelo Robusto (Burly) [01-p104]— se mueven sin penalización [01-p110]
    const mvO=moveOptions0(S,m).filter(a=>a.kind!=='charge');if(alone)m.moveAllow=full;const chO=(m.moved>1e-9||!S.models.some(n=>n.alive&&n.side!==m.side&&G.gap(m,n)<=full+3))?[]:moveOptions0(S,m).filter(a=>a.kind==='charge');if(alone)m.moveAllow=Math.min(full,m.P0.Mv/2);   // [01-p111] puede cargar si antes suelta el Objeto Pesado: la carga se hace con el Movimiento completo
    return mvO.concat(chO)}
  let o=moveOptions0(S,m);if(m.sentry&&!S.alarm)o=o.filter(x=>x.kind!=='charge');   // [01-p112] los Centinelas no cargan
  // Desafío Heroico [01-p74]: «los dos Héroes deben Cargarse entre sí si pueden hasta que uno muera. Otros modelos no pueden Cargar a ninguno de los dos.»
  o=o.filter(x=>x.kind!=='charge'||!x.target||!x.target.challenge||!x.target.challenge.alive||x.target.challenge===m);
  if(m.challenge&&m.challenge.alive){const ch=o.filter(x=>x.kind==='charge'&&x.target===m.challenge);if(ch.length)return ch}
  if(m.fieryOn&&m.alive){const ch=o.filter(x=>x.kind==='charge');if(ch.length)return ch}   // Genio Vivo (Dáin) [doc10-p27]: tras matar, debe cargar si puede
  if(m.betrayed&&m.betrayed.alive){const ch=o.filter(x=>x.kind==='charge'&&x.target===m.betrayed);if(ch.length)return ch;   // Worm [02-p213]: debe moverse hacia Sharkey y atacarlo si puede
    const T=m.betrayed,mv=o.filter(x=>x.kind==='move'&&x.dest);if(mv.length){mv.sort((u,v)=>Math.hypot(u.dest.x-T.pos.x,u.dest.y-T.pos.y)-Math.hypot(v.dest.x-T.pos.x,v.dest.y-T.pos.y));return [mv[0]]}}
  if(m.rageOn){const tg=m.rageTarget&&m.rageTarget.alive?m.rageTarget:null;const ch=o.filter(x=>x.kind==='charge');   // Something to Fight for [doc10-p50]: cargar al asesino si puede; si no, acercarse lo máximo; muerto el asesino, hacia el enemigo visible más cercano
    if(ch.length){const k=tg?ch.filter(x=>x.target===tg):[];return k.length?k:ch}
    const T=tg||enemies(S,m).filter(n=>hasLOS(S,m,n)).sort((u,v)=>G.dist(m.pos,u.pos)-G.dist(m.pos,v.pos))[0];const mv=o.filter(x=>x.kind==='move'&&x.dest);
    if(T&&mv.length){mv.sort((u,v)=>Math.hypot(u.dest.x-T.pos.x,u.dest.y-T.pos.y)-Math.hypot(v.dest.x-T.pos.x,v.dest.y-T.pos.y));return [mv[0]]}}
  if(m.bondOn&&o.some(x=>x.kind==='charge'))return o.filter(x=>x.kind==='charge');   // Vínculo Inquebrantable [doc10-p65]: debe cargar lo antes posible
  if(m.sr&&m.sr.Berserk&&o.some(x=>x.kind==='charge'))return o.filter(x=>x.kind==='charge');
  if(m.sr&&(m.sr['Reckless Charge']||(m.sr['The Price of Grief']&&S.models.some(x=>!x.alive&&x.side===m.side&&/^(Th[eé]oden|[EÉ]owyn)/i.test(x.name||''))))&&o.some(x=>x.kind==='charge'))return o.filter(x=>x.kind==='charge');   // Théodred / Éomer [02-p66]: deben cargar si pueden   // Berserk (Beorn oso) [doc10-p81]: debe cargar si puede
  return o}
function moveOptions0(S,m){const o=[{kind:'stay'}];if(m.objectModel)return o;   // un Objeto (Faramir inconsciente [14-p36], Hobbit arrastrado) no se mueve, ni gatea, ni se levanta por sí mismo
  if(S.scenarioHooks&&S.scenarioHooks.moveOptions)o.push(...S.scenarioHooks.moveOptions(S,m));if(m.carrying){o.push(...OB.extraOptions(S,m),...OB.exitOptions(S,m))}else if(S.scenarioHooks&&S.scenarioHooks.exitEdges){o.push(...OB.exitOptions(S,m))}   // [01-p110] soltar/pasar; salir del tablero
  for(const l of S.ladders||[])if(l.raised&&!l.destroyed&&l.top&&m.alive&&!m.prone&&!isEngaged(S,m)&&(!l.side||m.side!==l.side)&&!l.climbers.some(c=>c.alive&&G.dist(c.pos,l.top)<=c.r+m.r+0.1)&&G.dist(m.pos,l.top)<=m.r+0.6)o.push({kind:'pushLadder',ladder:l});   // Empujar escalas [01-p123]
  if(!m.cavalry&&!m.carrying&&m.alive&&!m.prone&&!isEngaged(S,m))for(const l of S.ladders||[]){if(!l.raised||l.destroyed||!l.top)continue;   // Trepar por escalas [01-p123][01-p30]: el coste vertical cuenta como movimiento
    const mv=(m.moveAllow||0)-(m.moved||0),foot=FT.ladderFoot(l,m.pos);if(l.climbers.some(c=>c.alive&&c===m))continue;
    if(G.dist(m.pos,foot)+(l.h||4)<=mv+1e-9)o.push({kind:'climbLadder',ladder:l,foot});}
  if(m.sr&&m.sr['A Fell Light is in Them']&&m.fellTurn!==S.turn&&!isEngaged(S,m))for(const n of enemies(S,m))if(n.alive&&!n.inert&&!n.warBeast&&!n.noMagic&&G.gap(m,n)<=12+1e-9&&hasLOS(S,m,n))o.push({kind:'fellLight',target:n});   // Dead Marsh Spectre [02-p56]
  if(m.carrying&&!m.carrying.heavy&&m.carrying.mv>=1)return o;   // un Objeto Ligero solo se mueve una vez por Fase de Movimiento [01-p110]
  
  if(m.warBeast&&m.warBeast.chariot){if(!isEngaged(S,m)&&!m.prone&&m.moveAllow-m.moved>0&&WB.driver(m)!==null)o.push(...CH.options(S,m));return o}   // [doc10-p33][02-p193] el Carro gira y avanza en línea recta
  if(m.warBeast){if(!isEngaged(S,m)&&!m.prone&&m.moveAllow-m.moved>0&&WB.driver(m)!==null){for(let i=0;i<8;i++)o.push({kind:'trample',ang:i*Math.PI/4});for(const n of enemies(S,m))o.push({kind:'trample',ang:Math.atan2(n.pos.y-m.pos.y,n.pos.x-m.pos.x),target:n.id})}return o}   // [01-p81] las Bestias solo pisotean
  
  if(!m.inert)o.push(...ABL.moveOptions(S,m));
  if(m.inert)return o; // [01-p62] no puede hacer nada más este turno
  if(m.cav&&!isEngaged(S,m))o.push({kind:'dismount'}); // [01-p61]
  o.push(...passOptions(S,m));   // [01-p112] Pasajeros: montar / desmontar
  if(!m.prone&&!isEngaged(S,m)&&!m.cav)for(const t of S.models)if(t.alive&&t.prone&&t!==m&&!t.riding&&!t.passenger&&!(t.sr&&t.sr['Tom is Master'])&&proneJumpSpot(S,m,t))o.push({kind:'jumpProne',target:t});   // [01-p34]
  if(m.prone&&!isEngaged(S,m)){if(!m.laidDown&&!(S.scenarioHooks&&S.scenarioHooks.cannotStand&&S.scenarioHooks.cannotStand(S,m)))o.push({kind:'standUp'});if(!m.cav)for(const d of crawlDests(S,m))o.push({kind:'crawl',dest:d})}
  else if(!m.prone&&!m.stoodUp&&!isEngaged(S,m)&&!m.cav)o.push({kind:'lieDown'}); // [01-p58] la Caballería no se tumba ni gatea
  for(const c of legalCharges(S,m))o.push({kind:'charge',target:c.target,dest:c.dest});
  if(m.sr&&m.sr.Fly&&m.inWood&&!(S.terrain||[]).some(f=>f.type==='difficult'&&f.kind==='wood'&&Math.hypot(m.pos.x-f.c.x,m.pos.y-f.c.y)<f.r+m.r))m.inWood=false;   // Volar [01-p105]: ya fuera por completo del bosque, vuelve a volar
  let A=m.moveAllow-m.moved;if(m.sr&&m.sr.Fly&&(!m.cav||(m.mount&&/^(fellbeast|eagle)$/.test(m.mount.kind)))&&!m.flyOff&&!m.inWood&&!m.prone&&!m.cmdMove)A=Math.max(A,12-m.moved);   // Volar [01-p105]: alcance de 12"
  for(const f of [1,0.5,0.25])for(let i=0;i<8;i++){const a=2*Math.PI*i/8;o.push({kind:'move',dest:{x:m.pos.x+A*f*Math.cos(a),y:m.pos.y+A*f*Math.sin(a)}})}
  // Volar [01-p105]: el modelo puede elegir usar su Movimiento normal «sin los beneficios de Volar» (así puede entrar andando en un bosque, donde no puede acabar volando)
  if(m.sr&&m.sr.Fly&&(!m.cav||(m.mount&&/^(fellbeast|eagle)$/.test(m.mount.kind)))&&!m.flyOff&&!m.inWood&&!m.prone&&!isEngaged(S,m))for(const f of S.terrain||[]){if(f.type!=='difficult'||f.kind!=='wood')continue;const L=Math.hypot(f.c.x-m.pos.x,f.c.y-m.pos.y);const Aw=m.moveAllow-m.moved;if(L<1e-6||L-f.r-m.r>Aw)continue;
    for(const dd of [L-f.r*0.9,L]){const t=Math.min(Aw,Math.max(0,dd));const pt={x:m.pos.x+(f.c.x-m.pos.x)/L*t,y:m.pos.y+(f.c.y-m.pos.y)/L*t};if(Math.hypot(pt.x-f.c.x,pt.y-f.c.y)<f.r+m.r&&t>1e-6)o.push({kind:'move',dest:pt,walk:true})}}
  if(m.carrying&&m.carrying.ladder||(S.rams||[]).some(r=>r.carriers.includes(m)))for(const d of FT.contactDests(S,m,A))o.push({kind:'move',dest:d});   // contacto con muro/puerta [01-p123][01-p124]
  if(m.mr){const h=m.mr.near; // "¡Conmigo!": debe acabar a 6" del Héroe [01-p70]
    return o.filter(a=>(a.kind==='stay')||(a.kind==='exitBoard'&&!!h.exited)||(a.kind!=='exitBoard'&&(m.mr.also||[]).every(o2=>!a.dest||Math.hypot(a.dest.x-o2.pos.x,a.dest.y-o2.pos.y)-m.r-o2.r<=6+1e-9)&&!(m.mr.noCharge&&a.kind==='charge')&&a.dest&&Math.hypot(a.dest.x-h.pos.x,a.dest.y-h.pos.y)-m.r-h.r<=6+1e-9&&a.kind!=='standUp'&&a.kind!=='lieDown'))}
  return o}
// Eldamar Madrigal [doc10-p77]: el movimiento no puede entrar en una Zona de Control enemiga ni exigir una tirada D6 (Saltar, Trepar, Salto largo) ni dañar al modelo
function madrigalSafe(S,t,dest){const A=t.pos,L=Math.hypot(dest.x-A.x,dest.y-A.y),foes=enemies(S,t).filter(n=>hasCZ(S,n));
  for(let i=1;i<=12;i++){const pt={pos:{x:A.x+(dest.x-A.x)*i/12,y:A.y+(dest.y-A.y)*i/12},r:t.r};if(foes.some(n=>G.inCZ(pt,n)))return false}
  const path=[A,dest];for(let i=0;i+1<path.length;i++)for(const f of (S.terrain||[])){if(f.type!=='obstacle'&&f.type!=='gap')continue;
    if(TR.segIntersect(path[i],path[i+1],f.a,f.b)&&TR.obstacleKind(t,f)!=='free')return false}
  return true}
// Enchanting Song (Wood Elf Sentinel) [doc10-p77]: una canción por turno si no está Trabado; funcionan como Poderes Mágicos pero se lanzan solas, sin Voluntad, y no se resisten
function songPhase(S,m){
  if(!m.alive||!m.sr||!Object.keys(m.sr).some(k=>k.startsWith('Enchanting Song'))||m.sangTurn===S.turn||isEngaged(S,m)||m.inert||m.transfixed||m.paralysed)return;
  const foes=S.models.filter(x=>x.alive&&x.side!==m.side&&G.gap(m,x)<=12+1e-9),fr=S.models.filter(x=>x.alive&&x.side===m.side&&G.gap(m,x)<=12+1e-9);
  const o=[null];for(const t of fr)o.push({song:'Hymn',target:t});for(const t of foes)o.push({song:'Madrigal',target:t});o.push({song:'Gondolin',target:m});
  const c=S.decide('sentinelSong',{model:m,S},o);if(!c)return;m.sangTurn=S.turn;const t=c.target;
  S.emit({e:'enchantingSong',id:m.id,song:c.song,target:t.id},'doc10-p77');
  if(c.song==='Hymn'){t.hymnTurn=S.turn;return}
  if(c.song==='Gondolin'){m.songTerror=S.turn;return}
  // Eldamar Madrigal: el objetivo hace una prueba de Valor; si falla, el rival lo mueve hasta su Movimiento máximo (sin entrar en Zona de Control enemiga, ni acciones, ni tiradas D6)
  if(courageTest(S,t,'Eldamar Madrigal'))return;
  t.moved=0;t.moveAllow=t.P.Mv;const opts=moveOptions(S,t).filter(x=>x.kind==='move'&&madrigalSafe(S,t,x.dest));
  if(opts.length){const a=S.decide('madrigalMove',{model:t,S,controller:other(t.side)},[{kind:'stay'},...opts]);applyMoveAction(S,t,a)}
  t.moved=t.moveAllow;t.madrigal=S.turn;S.emit({e:'madrigalMoved',id:t.id},'doc10-p77')}
// Bill the Pony – Second Breakfast [02-p18]: cada turno un miembro de la Fellowship que acabe su movimiento en contacto de peana con Bill puede recuperar un punto de Might, Will o Fate gastado (D6: 5+)
function secondBreakfast(S,side){const bills=S.models.filter(b=>b.alive&&b.side===side&&b.sr&&b.sr['Second Breakfast']&&!b.inert);if(!bills.length)return;
  const fel=/^(Frodo|Samwise|Meriadoc|Peregrin|Gandalf the Grey|Aragorn|Legolas|Gimli|Boromir|Barliman)/i;   // Barliman se beneficia de Second Breakfast de Bill [17-p87]
  for(const b of bills){if(b.breakfastTurn===S.turn)continue;
    const c=S.models.filter(x=>x.alive&&x.side===side&&x!==b&&x.hero&&fel.test(x.name||'')&&x.moved>1e-9&&Math.hypot(x.pos.x-b.pos.x,x.pos.y-b.pos.y)-x.r-b.r<=1e-3&&(x.might<x.P0.M||x.will<x.P0.Wi||x.fate<x.P0.Fa));
    if(!c.length)continue;const who=c.length>1?S.decide('breakfastWho',{bill:b,S},c):c[0];if(!who)continue;
    const ks=[];if(who.might<who.P0.M)ks.push('might');if(who.will<who.P0.Wi)ks.push('will');if(who.fate<who.P0.Fa)ks.push('fate');
    const k=ks.length>1?S.decide('breakfastKind',{who,S},ks):ks[0];if(!S.decide('breakfastTry',{who,bill:b,S},[true,false]))continue;
    b.breakfastTurn=S.turn;const d=S.rng.d6();S.emit({e:'secondBreakfast',id:who.id,bill:b.id,res:k,dice:d},'02-p18');if(d>=5)who[k]++}}
function applyMoveAction(S,m,a){if(!a||a.kind==='stay')return;
  if(a.kind==='passMount'){passMountUp(S,a.cav,a.pass);return}
  if(a.kind==='passDismount'){const p=a.pass;if(p&&p.alive&&p.riding){dismountPass(S,m,p,false);if(!p.paxFreeMove)p.moved=p.moveAllow=Math.max(p.moved||0,p.moveAllow||0);const o=moveOptions(S,m).filter(x=>x.kind!=='passDismount'||x.pass!==p);const b=S.decide('moveAction',{model:m,S,afterPassDismount:true},o);if(b&&b.kind!=='stay')applyMoveAction(S,m,b)}return}
  if(a.kind==='fellLight'){const t=a.target;m.fellTurn=S.turn;S.emit({e:'fellLight',id:m.id,target:t.id},'02-p56');   // A Fell Light is in Them: Valor o movimiento completo controlado por el Spectre
    if(t.fellPassT===S.turn||courageTest(S,t,'A Fell Light is in Them')){t.fellPassT=S.turn;return}
    const sv={moveAllow:t.moveAllow,moved:t.moved,mr:t.mr,noCharge:t.noCharge,marchDeclared:t.marchDeclared,cmd:t.cmdMove};t.mr=null;t.noCharge=true;t.marchDeclared=false;t.moveAllow=t.P0.Mv;t.moved=0;t.cmdMove=true;
    const foes=S.models.filter(x=>x.alive&&x.side!==t.side&&!x.inert);
    const opts=moveOptions0(S,t).filter(x=>x.kind==='move'&&x.dest&&foes.every(f=>Math.hypot(x.dest.x-f.pos.x,x.dest.y-f.pos.y)-f.r-t.r>1+1e-9));   // no puede entrar en la Zona de Control enemiga
    const from0={x:t.pos.x,y:t.pos.y};const mv=S.decide('fellLightMove',{caster:m,target:t,S},[{kind:'stay'},...opts]);applyMoveAction(S,t,mv);if(S.scenarioHooks&&S.scenarioHooks.afterFellLight)S.scenarioHooks.afterFellLight(S,m,t,from0,mv);
    t.moveAllow=sv.moveAllow;t.moved=sv.moved;t.mr=sv.mr;t.noCharge=sv.noCharge;t.marchDeclared=sv.marchDeclared;t.cmdMove=sv.cmd;t.noActiveTurn=S.turn;return}
  if(a.kind==='climbLadder'){FT.climb(S,m,a.ladder,FTD);return}
  if(a.kind==='pushLadder'){const l=a.ladder;FT.pushDown(S,m,l,S.models.filter(x=>x.alive&&x!==m&&x.side===m.side&&!isEngaged(S,x)&&G.dist(x.pos,l.top)<=x.r+0.6),FTD);return}
  if(a.kind==='scenarioAct'){a.run(S,m);return}
  if(a.kind==='heal'){ABL.applyHeal(S,m,a.target);return}
  if(a.kind==='atYourService'){ABL.applyAtYourService(S,m,a.target);return}
  if(a.kind==='feed'){m.fedTurn=S.turn;S.emit({e:'shelobFeeds',id:m.id,target:a.target.id},'17-p106');removeModel(S,a.target,'eaten');const o2=moveOptions(S,m).filter(x=>x.kind!=='feed');applyMoveAction(S,m,S.decide('moveAction',{model:m,S,controller:m.side},o2));return}
  if(a.kind==='raiseSpirits'){ABL.applyRaise(S,m,a.target);return}
  if(a.kind==='dropObj'){OB.drop(S,m,m.carrying);return}if(a.kind==='passObj'){OB.pass(S,m,a.to,m.carrying);return}if(a.kind==='exitBoard'){OB.applyExit(S,m,a);return}
  if(a.kind==='dismount'){dismount(S,m);const o=moveOptions(S,m).filter(x=>x.kind!=='dismount');const b=S.decide('moveAction',{model:m,S,afterDismount:true},o);if(b&&b.kind!=='dismount')applyMoveAction(S,m,b);return}
  if(a.kind==='chariotPivot'){m.face=a.ang;m.moved=m.moveAllow;S.emit({e:'chariotPivot',id:m.id,ang:a.ang},'doc10-p33');return}   // renuncia a su avance para girar en cualquier dirección
  if(a.kind==='trample'&&a.chariot){chariotMove(S,m,a);return}
  if(a.kind==='trample'){WB.trample(S,m,a.ang,{rollToWound,hurt,inflictWound,TR,clamp:boardClamp,gateWound:(S2,f,by)=>require('./fortress').wound(S2,f,'01-p81',by),segSegHit:(p,q,A,B)=>TR.segIntersect(p,q,A,B)});return}
  if(a.kind==='jumpProne'){jumpProne(S,m,a.target);return}if(a.kind==='standUp'){TR.standUp(S,m);return}if(a.kind==='lieDown'){TR.lieDown(S,m);return}if(a.kind==='crawl'){TR.crawl(S,m,a.dest);return}
  if(a.kind==='charge'&&m.traitorHidden)revealTraitor(S,m,'carga');
  if(a.kind==='charge'){ // [01-p108] Terror: antes de mover, prueba de Valor; si falla no se mueve en todo el turno
    const t=a.target;if(t&&t.invisible&&!m.ringOpp&&!(m.sr&&m.sr['Will of Evil']&&t.ringWorn&&!t.shroudCh)){const pen=-Math.floor(Math.max(0,G.gap(m,t)));if(!courageTest(S,m,'cargar contra invisible',pen,true)){(m.noChgInv=m.noChgInv||new Set()).add(t.id);S.emit({e:'invisibleChargeFail',id:m.id},'06-p41');return}}   // [06-p41] solo no lo localiza: sigue su turno, pero no puede volver a intentar cargarlo   // [01-p91] -1 por cada 1"
    if(t&&!m.cmdMove&&m.rampageTurn!==S.turn&&!(S.scenarioHooks&&S.scenarioHooks.courageToChargeSauron&&S.scenarioHooks.courageToChargeSauron(S,m,t))&&(SP.terrorFor(S,m,t)||SP.auraTerror(S,t))){S.c3d=!!(t.terrorAura&&t.tAuraCh);const _tk=SP.terrorFor(S,m,t)?'terrPassT':'auraPassT';const _ok=(m[_tk]===S.turn)?(S.emit({e:'courage',id:m.id,auto:true,pass:true,why:'terror'},'01-p55'),true):courageTest(S,m,'terror',((m.sr&&m.sr['Boldest of the Bold'])?2:0)+((m.sr&&m.sr['Steely Nerve'])?2:0));if(_ok)m[_tk]=S.turn;/* p.55 pruebas múltiples: si pasa una por la misma regla, pasa automáticamente las siguientes ese turno *//* Nervios de acero [02-p202]: +2 al cargar contra Terror */S.c3d=false;if(!_ok){m.moveForgone=true;m.moved=m.moveAllow;S.emit({e:'terrorFail',id:m.id},'01-p108');return}}
    // [01-p89] Arma arrojadiza al cargar: se detiene a 1" del objetivo, la lanza (sin -1 por mover) y luego completa la carga si sobrevive
    const mw=m.missile&&T.MISSILE[m.missile];
    if(t&&mw&&mw.type==='thrown'&&!m.fired&&!m.prone&&S.decide('throwOnCharge',{model:m,target:t,S},[false,true])){
      const L=Math.hypot(t.pos.x-m.pos.x,t.pos.y-m.pos.y)||1,k=(L-t.r-m.r-1)/L;
      if(k>0){const d1={x:m.pos.x+(t.pos.x-m.pos.x)*k,y:m.pos.y+(t.pos.y-m.pos.y)*k};const r1=tryMove(S,m,d1);
        if(r1.ok){m._tc=true;const r2=shoot(S,m,t);m._tc=false;m.shotDone=true;S.emit({e:'throwOnCharge',id:m.id,target:t.id,ok:r2.ok},'01-p89');
          if(t.alive&&m.alive)tryMove(S,m,a.dest,{chargeTarget:t});   // si muere el objetivo, el cargador puede acabar donde quiera [01-p89]: se queda
          return}}}
    tryMove(S,m,a.dest,{chargeTarget:a.target});if(t&&t.alive&&m.alive&&G.touching(m,t))t.chargedTurn=S.turn;return}   // [01-p70] «cargado antes de poder realizarlo»: se anota para el Movimiento Heroico
  {const r=a.walk?tryMove(S,m,a.dest,{walk:true}):tryMove(S,m,a.dest);if(r&&r.ok===false)S.emit({e:'moveDenied',id:m.id,why:r.why||'movimiento no permitido',dest:a.dest?{x:a.dest.x,y:a.dest.y}:null,from:m.pos?{x:m.pos.x,y:m.pos.y}:null},'01-p24')}}
// ---- Valor ---- [01-p54..56]

// impacto de caída F3 sobre el modelo o su montura [01-p32/p59]
function fallHit(S,m,str,part){if(part==='mount'){hurt(S,m,'mount','caída');return}if(part==='thrown'){if(m.alive&&m.cav)thrownRider(S,m);return}if(rollToWound(S,str,m.P.D,{victim:m}))inflictWound(S,m,'caída')}
// ---- Caballería ---- [01-p58..p63]
const isMonster=m=>!!m.monster||(m.kw||[]).includes('Monster');   // [01-p76] los Monstruos se identifican por su palabra clave
function inDifficult(S,m){if(m.sr&&m.sr['Hunt Master']&&m.cav)return false;return (S.terrain||[]).some(f=>f.type==='difficult'&&(!f.only||f.only===m.side)&&G.featHit(f,m.pos.x,m.pos.y,m.r))}
// [01-p60] Montura separada: Valor inmediato; los caballos/ponis (C o A = 0) huyen sin tirar; si pasa, se sustituye por montura sin jinete
// [01-p53 Caballería y Puntos de Ruptura] Un modelo de Caballería cuenta como baja cuando han muerto un jinete y una montura, aunque no sean del mismo modelo: bajas = min(jinetes, monturas)
function cavTally(S,side,kind,army){S.cavT=S.cavT||{good:{r:0,m:0,c:0},evil:{r:0,m:0,c:0}};const t=S.cavT[side];t[kind]++;const n=Math.min(t.r,t.m);if(n>t.c){S.casualties[side]+=n-t.c;t.c=n}
  if(S.impossible&&S.impossible[side]){const k=side+'|'+(army||'');S.cavTA=S.cavTA||{};const t2=S.cavTA[k]=S.cavTA[k]||{r:0,m:0,c:0};t2[kind]++;const n2=Math.min(t2.r,t2.m);if(n2>t2.c){AB.armyCasInc(S,side,army,n2-t2.c);t2.c=n2}}}
function mountLost(S,side,u,army){if(!u||u.lost)return;u.lost=true;cavTally(S,side,'m',army)}
function separatedMount(S,m){const u=m.mount;if(!u)return;if(u.wounds<=0){mountLost(S,m.side,u,m.army);return}   // una montura ya muerta (herida en el mismo Golpeo que mató al jinete) no queda como Montura Separada
  const auto=!u.P.C||!u.P.A;let stays=false;
  if(!auto){const d1=S.rng.d6(),d2=S.rng.d6();stays=d1+d2+u.P.C>=10;S.emit({e:'courage',id:m.id,mount:true,dice:[d1,d2],C:u.P.C,total:d1+d2+u.P.C,pass:stays,why:'montura separada'},'01-p60')}
  else{S.emit({e:'mountFlees',id:m.id,auto:true},'01-p60');mountLost(S,m.side,u,m.army)}
  if(u.hero&&u.name==='The White Warg'){stays=true;S.emit({e:'ragingBeast',id:m.id},'doc10-p95')}   // Raging Beast: pasa automáticamente su prueba de Valor para quedarse
  if(stays){const P=Object.assign({},u.P);const n=mkModel(S.models.length+1000+(S.spawn=(S.spawn||0)+1),m.side,u.name,P,m.pos.x,m.pos.y,{});n.sepMount=true;n.moveAllow=0;if(u.hero&&u.name==='The White Warg'){n.hero=true;n.kw=['Warg','Infantry','Hero'];n.sr=Object.assign({},n.sr,{'Fell Sight':true,Terror:true,'Raging Beast':true});const st=m.dstore;n.might=st?st.wg.might:u.P.M;n.will=st?st.wg.will:u.P.Wi;n.fate=st?st.wg.fate:u.P.Fa}   // Unión Mortal se rompe: cada uno conserva su reserva
n.base=m.base;n.r=m.r;n.wounds=u.wounds;S.models.push(n);S.emit({e:'mountStays',id:n.id},'01-p60')}
  else if(!auto){S.emit({e:'mountFlees',id:m.id},'01-p60');mountLost(S,m.side,u,m.army)}}   // (la huida automática ya se anunció arriba: un único evento)
// [01-p62] Tabla de Jinete Arrojado
function toInfantry(m){const k=(m.kw||[]).filter(x=>x!=='Cavalry');if(!k.includes('Infantry'))k.push('Infantry');m.kw=k;
  if(m._erShield){m._erShield=false;m.P.D=Math.max(1,m.P.D-1);if(m.P0)m.P0.D=Math.max(1,m.P0.D-1)}   // Jinete Experto [01-p104]: desmontado pierde el +1 del escudo con arco
  if(m.weapon&&m.weapon.lance)m.weapon=Object.assign({},m.weapon,{kind:'sword',grip:'single',lance:false,elven:false,master:false})}   // [01-p86] el jinete desmontado abandona la lanza y usa otra arma de mano   // [01-p18] desmontado: pierde Caballería y pasa a Infantería
function dismountedDrop(S,m){toInfantry(m);if(!(m.sr&&m.sr['Khandish Dismounted']))return;   // Khandish Horseman [02-p192]: desmontado suelta el arco o el hacha de mano y media (a elección)
  const o=[];if(m.missile)o.push('bow');if(m.weapon&&m.weapon.grip==='hh')o.push('axe');if(!o.length)return;const c=o.length>1?S.decide('dismountDrop',{model:m,S},o):o[0];
  if(c==='bow')m.missile=null;else m.weapon=Object.assign({},m.weapon,{kind:'sword',grip:'single',elven:false,master:false,lance:false});S.emit({e:'dismountDrop',id:m.id,dropped:c},'02-p192')}
// Merry & Pippin sobre Treebeard [02-p95] (Pasajeros [01-p112]): no son objetivo ni luchan; disparan Lanzar Piedras con su F y alcance sin -1; pueden desmontar y volver a montar
// [01-p112] PASAJEROS (Juego Narrativo): un modelo monta tras un Jinete en contacto de peana con una prueba de Saltar
const passFree=(S,p)=>p.alive&&!p.riding&&!p.cav&&!p.warBeast&&!p.siege&&!p.charge&&!p.prone&&!p.inert&&!p.passengers&&!p.cavRide&&!isEngaged(S,p);
function passOptions(S,m){const o=[];if(!m.alive||m.riding)return o;
  if((m.cav||m.paxCarrier)&&m.passengers&&m.passengers.some(p=>p.alive&&p.riding&&p.cavRide)){for(const p of m.passengers)if(p.alive&&p.riding&&p.cavRide)o.push({kind:'passDismount',pass:p});return o}   // desmontar en cualquier punto del movimiento
  if(!S.passengersOn)return o;   // [01-p112] las reglas de Pasajeros no se usan normalmente en Juego Igualado: solo si el Escenario/los jugadores las activan
  if(m.cav&&!m.prone&&!isEngaged(S,m)&&!m.passengers){for(const p of S.models)if(p!==m&&p.side===m.side&&passFree(S,p)&&G.touching(p,m))o.push({kind:'passMount',cav:m,pass:p})}
  else if(!m.cav&&passFree(S,m)){for(const c of S.models)if(c!==m&&c.alive&&c.side===m.side&&c.cav&&!c.prone&&!c.inert&&!c.passengers&&!isEngaged(S,c)&&G.touching(m,c))o.push({kind:'passMount',cav:c,pass:m})}
  return o}
function passMountUp(S,c,p){const t=TR.moveTest(S,p,'jump');S.emit({e:'passengerMount',id:p.id,cav:c.id,res:t.res},'01-p112');
  if(t.res==='fail'){p.moved=p.moveAllow=Math.max(p.moved||0,p.moveAllow||0);c.moved=c.moveAllow=Math.max(c.moved||0,c.moveAllow||0);return false}   // 1: no monta y ninguno mueve más
  const pm=p.moved||0;p.riding=true;p.inHowdah=true;p.cavRide=true;p.beastId=c.id;p.pos={x:c.pos.x,y:c.pos.y};c.passengers=[p];
  if(t.res==='bound'){c.moveAllow=Math.max(c.moved||0,c.moveAllow-pm)}   // 6: la montura sigue, descontando lo que movió el pasajero
  else c.moved=c.moveAllow=Math.max(c.moved||0,c.moveAllow||0);                 // 2-5: ninguno mueve más
  p.moved=p.moveAllow=Math.max(p.moved||0,p.moveAllow||0);return true}
// [01-p112] CENTINELAS (Escenarios): antes de su Movimiento se tira en la tabla; mientras no se dé la alarma no cargan ni disparan
function sentryPhase(S,side){if(S.alarm)return;
  for(const m of S.models){if(!m.alive||m.side!==side||!m.sentry||m.inert||m.moveForgone)continue;
    const r=S.rng.d6();S.emit({e:'sentryRoll',id:m.id,dice:r},'01-p112');
    if(r===6)continue;
    m.moveForgone=true;if(r===1)continue;   // 1: busca por los alrededores, no se mueve
    const owner=r>=4,dist=owner?3:m.moveAllow/2,by=owner?m.side:(m.side==='good'?'evil':'good');   // 2-3: el rival lo mueve hasta la mitad de su Mv; 4-5: su jugador hasta 3"
    const ang=S.decide('sentryMove',{model:m,S,by,dist},[null,...[0,1,2,3,4,5,6,7].map(i=>i*Math.PI/4)]);
    if(ang!==null&&ang!==undefined){const A={x:m.pos.x,y:m.pos.y};m.moved=0;const sv=m.moveAllow;m.moveAllow=dist;tryMove(S,m,{x:A.x+Math.cos(ang)*dist,y:A.y+Math.sin(ang)*dist});m.moveAllow=sv}
    m.moved=m.moveAllow}}
function sentryAlarm(S){if(S.alarm)return;for(const m of S.models){if(m.alive&&m.sentry&&m.sentryShot&&!m.inert){S.alarm=true;S.emit({e:'alarmRaised',id:m.id,by:'disparo'},'faq-p111');for(const q of S.models)q.sentry=false;return}}
  for(const m of S.models){if(!m.alive||!m.sentry||isEngaged(S,m))continue;
    for(const n of S.models)if(n.alive&&n.side!==m.side&&!n.riding&&G.dist(m.pos,n.pos)-m.r-n.r<=(S.sentryRange||3)+1e-9&&hasLOS(S,m,n)){if(S.scenarioHooks&&S.scenarioHooks.alertOne){m.sentry=false;S.emit({e:'alertOne',id:m.id,by:n.id},'17-p52');break}S.alarm=true;S.emit({e:'alarmRaised',id:m.id,by:n.id},'01-p112');for(const q of S.models)q.sentry=false;return}}}
function syncPass(S){for(const t of S.models)if(t.passengers)for(const p of t.passengers)if(p.riding&&p.alive)p.pos={x:t.pos.x,y:t.pos.y}}
function passengerThrown(S,p){const r=S.rng.d6();S.emit({e:'thrownRider',id:p.id,dice:r,passenger:true},'01-p112');if(r===6)return;p.inert=true;p.thrownInert=true;if(r===1){p.prone=true;if(rollToWound(S,3,p.P.D,{victim:p}))inflictWound(S,p,'Jinete Arrojado')}}
function dismountPass(S,t,p,thrown){const a=S.rng.d6()/6*Math.PI*2;p.riding=false;p.inHowdah=false;p.beastId=null;p.pos={x:t.pos.x+Math.cos(a)*(t.r+p.r),y:t.pos.y+Math.sin(a)*(t.r+p.r)};if(p.dismountBear)require('./abilities').forceBear(S,p);S.emit({e:'passengerDismount',id:p.id,from:t.id,thrown:!!thrown},'02-p95');if(thrown)passengerThrown(S,p)}
function releasePassengers(S,t){for(const p of t.passengers||[])if(p.alive&&p.riding)dismountPass(S,t,p,true)}   // «Si el jinete es muerto, el pasajero es lanzado» [01-p112]
function thrownRider(S,m,forced){if(m.passengers)releasePassengers(S,m);let r=forced||S.rng.d6();
  if(!forced&&r<6&&m.cav&&m.sr&&m.sr['Expert Rider']&&S.decide('rerollMove',{model:m,kind:'thrown',S},[false,true])){S.emit({e:'rerollMove',id:m.id,kind:'thrown'},'01-p105');r=S.rng.d6()}   // [01-p105] Jinete Experto repite la prueba de Jinete Arrojado
  if(!forced&&m.hero&&r<6){let sp=mightBoost(S,m,'jinete arrojado',6-r);if(sp)r=6;else if(r===1){sp=mightBoost(S,m,'jinete arrojado',1);if(sp)r=2}}   // [01-p68] Poder en la prueba de Jinete Arrojado
  S.emit({e:'thrownRider',id:m.id,dice:r},'01-p62');
  const mountAlive=m.mount&&m.mount.wounds>0;const mc=m.mount;if(m.mount&&!mountAlive)mountLost(S,m.side,m.mount,m.army);m.hadMount=true;
  m.cav=false;m.cavalry=false;m.P.Mv=m.riderMv;m.P0.Mv=m.riderMv;m.moveAllow=Math.min(m.moveAllow,m.riderMv);dismountedDrop(S,m);
  if(r===6){/* Salta a la acción: se sustituye por Infantería sin más penalización */}
  else{m.inert=true;m.thrownInert=true;   // [01-p62] «no puede hacer nada más» (mover, disparar, Golpear, Poderes): el Duelo no está en la lista; con 1 «lucha como un modelo Tumbado»
    if(r===1){m.prone=true;for(let i=0;i<1&&m.alive;i++){if(rollToWound(S,3,m.P.D,{victim:m}))inflictWound(S,m,'Jinete Arrojado')}}} // 1 impacto de F3
  if(mountAlive){m.mount=mc;S.emit({e:'separate',id:m.id},'01-p60');const keep=m.mount;m.mount=keep;const nb=S.models.length;separatedMount(S,m);m.mount=null;placeApart(S,m,S.models.slice(nb).find(x=>x.sepMount))}else m.mount=null}
// golpe sobre jinete o montura
// Destino de una montura con Heroic profile propio [01-p76]: de uno en uno, 4+, el Poder de la montura puede modificar la tirada
function mountInit(u){if(u.fate==null){u.fate=(u.P&&u.P.Fa)||0;u.will=(u.P&&u.P.Wi)||0;u.might=(u.P&&u.P.M)||0}return u}
function mountFate(S,tgt){const u=mountInit(tgt.mount);
  while(u.fate>0){const go=S.decide('useMountFate',{model:tgt,S},[false,true]);if(!go)return false;
    u.fate--;let r=S.rng.d6(),ok=r>=4;
    if(!ok&&u.might>0&&4-r<=u.might){const k=S.decide('useMight',{model:tgt,kind:'destino de la montura',deficit:4-r,S},[0,4-r]);if(k>0){u.might-=k;ok=true;S.emit({e:'might',id:tgt.id,kind:'destino de la montura',spent:k,left:u.might,mount:true},'01-p67')}}
    S.emit({e:'fate',id:tgt.id,dice:r,ok,left:u.fate,mount:true},'01-p76');if(ok)return true}
  return false}
function hurt(S,tgt,part,why,by,n){
  if(part==='mount'&&tgt.mount){const u=tgt.mount;
    if(tgt.sr&&tgt.sr['Horse Lord']&&tgt.hero&&tgt.fate>0&&S.decide('horseLordFate',{model:tgt,S},[false,true])){tgt.fate--;const r=S.rng.d6();S.emit({e:'horseLord',id:tgt.id,dice:r,ok:r>=4},'01-p106');if(r>=4)return}   // [01-p106] Señor de Caballos: Destino propio por la montura
    if(mountFate(S,tgt))return;   // [01-p76] una montura con Destino propio (Shadowfax, el Huargo Blanco…) puede gastarlo contra la Herida
    u.wounds--;S.emit({e:'mountWound',id:tgt.id,left:u.wounds},'01-p63');
    if(u.wounds<=0){if(S.deferThrown)S.deferThrown.add(tgt);else thrownRider(S,tgt)}return}
  inflictWound(S,tgt,why,by,n);
  if(why==='combate'&&by&&by.sr&&by.sr['Flame of Udûn']&&tgt.alive&&!tgt.ablaze){const q=S.rng.d6();S.emit({e:'flameOfUdun',id:by.id,target:tgt.id,dice:q},'02-p155');if(q===6)setAblaze(S,tgt)}}   // Balrog [02-p155]: Herida por sus Golpes (aunque Destino la salve) y sigue vivo: 6 = Set Ablaze
const gleamBonus=(m,S)=>{if(!(S&&m.sr&&m.sr['The Gleaming Horde']&&m.cav&&!m.prone))return 0;const sw=x=>x.sr&&x.sr['The Gleaming Horde']&&x.cav||(x.sr&&x.sr.Shieldwall&&x.weapon.shield&&!x.cav);return S.models.filter(x=>x!==m&&x.alive&&!x.prone&&sw(x)&&G.touching(x,m)).length>=2?1:0};   // Gleaming Horde: +1 a jinete y montura [02-p185]
const defOf=(m,part,S)=>{if(part==='mount'&&m.mount)return m.mount.P.D+gleamBonus(m,S);let d=m.P.D;
  {const gh=x=>x.sr&&x.sr['The Gleaming Horde']&&x.cav;   // The Gleaming Horde [02-p185]: Shieldwall montado, aunque no sea a pie; los Héroes sin escudo también se benefician
  const sw=x=>gh(x)||(x.sr&&x.sr.Shieldwall&&x.weapon.shield&&!x.cav);
  if(S&&!m.prone&&sw(m)){const n=S.models.filter(x=>x!==m&&x.alive&&!x.prone&&sw(x)&&G.touching(x,m)).length;if(n>=2)d+=1}}
  if(S&&m.sr&&m.sr["The Herald's Duty"]){const t=S.models.filter(x=>x!==m&&x.alive&&x.side===m.side&&x.sr&&x.sr["The Herald's Duty"]&&G.touching(x,m));if(t.length>=2&&G.touching(t[0],t[1]))d+=2;else if(t.length>=1)d+=1}   // Heraldos [02-p105]
  if(S&&m.sr&&m.sr.Pavise&&!isEngaged(S,m))d+=3;   // Corsair Arbalester: Pavés +3 Defensa si no está Trabado [02]
  return d};
// resuelve los Golpes de un Ataque contra tgt (n=1 o 2 si Atrapado); itw = umbral de "En medio" (barrera) o 0
// Gríma – A Traitor Within [02-p172]: desplegado en la banda enemiga (`traitorHidden`), los enemigos no pueden dispararle ni golpearle (sí cargarle y pelear: no golpean si ganan el Duelo); se revela si Saruman muere, si Gríma carga voluntariamente o si hiere con su daga (aunque el Destino lo evite)
function revealTraitor(S,g,why){if(!g.traitorHidden)return;g.traitorHidden=false;S.emit({e:'traitorRevealed',id:g.id,why},'02-p172')}
function attachTraitor(S,g,anchor){g.traitorHidden=true;g.pos={x:anchor.pos.x+anchor.r+g.r+0.001,y:anchor.pos.y};S.emit({e:'traitorAttached',id:g.id,to:anchor.id},'02-p172')}
function strikeAttack(S,wm,tgt,n,itw){
  if(tgt&&tgt.traitorHidden&&tgt.side!==wm.side){S.emit({e:'traitorSpared',id:wm.id,target:tgt.id},'02-p172');return}
  if(wm.traitorHidden){const key=S.turn+':'+S.phase;if(wm._holdKey!==key){wm._holdKey=key;wm._hold=!!S.decide('traitorHold',{model:wm,S},[false,true])}   // puede no golpear para no revelarse
    if(wm._hold)return;const w0=tgt.wounds,f0=tgt.fate;strikeAttack0(S,wm,tgt,n,itw);if(!tgt.alive||tgt.wounds<w0||tgt.fate<f0)revealTraitor(S,wm,'herida');return}
  strikeAttack0(S,wm,tgt,n,itw);
  if(tgt&&tgt.sr&&tgt.sr['Accursed']&&wm.alive&&tgt.alive!==undefined&&!wm._acc&&n>0){   // Sharkey [02-p213]: tras Golpear a Sharkey, Prueba de Valor; si falla, un impacto de Fuerza 4
    wm._acc=true;try{S.emit({e:'accursed',id:wm.id,by:tgt.id},'02-p213');if(!courageTest(S,wm,'maldito')&&rollToWound(S,4,defOf(wm,'rider',S),{by:tgt,victim:wm}))inflictWound(S,wm,'Accursed',tgt,1)}finally{wm._acc=false}}}
function strikeAttack0(S,wm,tgt,n,itw){
  if(wm.sr&&(wm.sr['Morgul blade']||wm.sr['Morgul Blade'])&&!wm.mbUsed&&!wm.mbActive&&S.phase==='fight'){   // Morgul Blade [doc10-p113]: una vez por partida, antes de Herir
    if(S.decide('morgulBlade',{model:wm,target:tgt,S},[false,true])){wm.mbUsed=true;wm.mbActive=true;wm.mbTarget=tgt;S.emit({e:'morgulBlade',id:wm.id,target:tgt.id},'doc10-p113')}}
  if(wm.mbActive&&wm.mbTarget!==tgt)return;   // todos sus Golpes contra un único objetivo
  if(tgt.shattered&&tgt.origSide==='good'&&wm.side==='good')return;   // Thráin [doc10-p89]: los modelos Buenos no pueden hacer Golpes contra él si fracasó
  const part0=tgt.cav&&tgt.mount?S.decide('cavPart',{model:wm,target:tgt,S},['rider','mount']):'rider';
  for(let k=0;k<n&&tgt.alive;k++){
  let part=part0;
  // FAQ p.106: contra un jinete con Carga Monstruosa, los Golpes en combate NO tiran «En medio»; solo los disparos (ver shoot)
  {const cp=(tgt.passengers||[]).find(q=>q.alive&&q.riding&&q.cavRide);   // [01-p112] los Golpes en combate pueden dirigirse al jinete o al pasajero, a elección del atacante
   if(cp&&part==='rider'&&!tgt._psk&&S.decide('strikePassenger',{model:wm,S,target:tgt},[false,true])){tgt._psk=true;try{strikeAttack(S,wm,cp,1,itw)}finally{tgt._psk=false}continue}}
    if(tgt.warBeast&&tgt.warBeast.chariot&&CH.crew(tgt).length&&!tgt._csk){const need=tgt.warBeast.crewHit||4,r=S.rng.d6();S.emit({e:'chariotStrike',id:tgt.id,dice:r,crew:r>=need},'doc10-p33');
      if(r>=need){const cs=CH.crew(tgt);let c=cs.length>1?S.decide('strikeCrew',{model:wm,S,target:tgt},cs):cs[0];
        if(need>4)c=S.decide('strikeCrew',{model:wm,S,target:tgt},[cs[0],null]);   // Khand [02-p193]: con 5+ PUEDE golpear al jinete (a elección); si no, el Carro
        if(c){tgt._csk=true;try{strikeAttack(S,wm,c,1,itw)}finally{tgt._csk=false}continue}}}   // IH: con 4+ el Golpe alcanza a la tripulación (a elección del atacante) [doc10-p33]
    if(itw&&!(wm.sr&&wm.sr['Supreme Agility'])){let q=S.rng.d6(),pass=q>=itw;let mb=0;if(!pass&&wm.hero){const sp=mightBoost(S,wm,'enmedio',itw-q);if(sp){pass=true;mb=sp}}
      S.emit({e:'inTheWay',id:tgt.id,dice:q,pass,barrier:true,need:itw,mightBonus:mb},'01-p38');if(!pass)continue}
    const wmod=SP.woundMods(wm,part==='mount'?{kw:[],sr:{}}:tgt,(tgt.prone&&!(S.scenarioHooks&&S.scenarioHooks.proneFightNormal&&S.scenarioHooks.proneFightNormal(S,wm,tgt)))||!!tgt.trappedNow);   // [06-p42] Odio (Hombre) no vale contra la montura
    const ctx={by:wm,cap:(wm.sr&&wm.sr['I am the Master']&&tgt.hero&&wm.wonFight)?3:0,victim:part==='mount'?{}:tgt,plus:woundPlus(wm,S)+wmod.plus+((S.scenarioHooks&&S.scenarioHooks.woundPlus)?S.scenarioHooks.woundPlus(S,wm,tgt):0)+((eowynNear(S,wm)&&S.theodenMark[wm.side].slayer===tgt)?1:0)+AB.legionPlus(S,wm,tgt)+ABL.woundPlus(S,wm,tgt),rr1:wm.rr1Aura||!!(S.scenarioHooks&&S.scenarioHooks.fightRr1&&S.scenarioHooks.fightRr1(S,wm,tgt))||AB.legionRr1(S,wm,tgt)||ABL.rr1(S,wm,tgt)||((wm.sstrike==='feint'||wm.sstrike==='stab')&&wm.wonFight)||wmod.rr1||AB.rr1Wound(S,wm)||AB.mordorActive(S,wm)||AB.fiefRr1(S,wm),rrAll:wmod.rrAll||!!(wm.sr&&wm.sr['Noldorin Daggers'])||!!(wm.sr&&wm.sr['Daggers of the Noldorin'])||eowynNear(S,wm)||!!(wm.poisonedMelee&&S.models.some(b=>b.alive&&b.side===wm.side&&b.masterTurn===S.turn&&G.dist(b.pos,wm.pos)-b.r-wm.r<=6+1e-9))||!!(wm.sr&&wm.sr['Reckless Charge']&&wm.charged)||!!(wm.sr&&wm.sr['Against all Odds']&&(tgt.hero||isMonster(tgt)))||ABL.rrAll(S,wm,tgt)||!!(wm.sr&&wm.sr['A Score to Settle']&&/^Azog/i.test(tgt.name||''))||!!(S.scenarioHooks&&S.scenarioHooks.woundReroll&&S.scenarioHooks.woundReroll(S,wm,tgt)),defDrop:part==='mount'?0:((tgt.defDrop||0)-(tgt.defMod||0))};
    let str=wm.bladewrath||(fx(wm).S+(wm.sr&&wm.sr['Glamdring']&&!wm.weaponLost?1:0)+(wm.sr&&wm.sr['Sting+1']?1:0)+((wm.sstrike==='piercing'&&wm.wonFight)?1:0)+AB.chargeStr(S,wm));   // [01-p97] Filo Cólera fija la Fuerza
    if(wm.thrElk&&wm.mount&&wm.charged&&!wm.bladewrath)str=5;   // Thranduil sobre su Alce: si carga, sus Golpes son de Fuerza 5 [doc10-p72]
    let def=defOf(tgt,part,S);if(wm.sr&&wm.sr['Piercing Talons']&&wm.charged&&(wm.chargedAt===tgt.id||tgt.charged))def=Math.max(1,def-2);   // Garras Perforantes [doc10-p103]: -2 a la Defensa del cargado y de quien contracargue
    if(wmod.defUsesC)def=part==='mount'&&tgt.mount?tgt.mount.P.C||def:tgt.P.C+((tgt.sr&&tgt.sr['Steely Nerve'])?2:0);   // Nervios de acero [02-p202]: +2 al Valor frente a Espadas de los Muertos   // [01-p104] Enemigos Ancestrales
    const sAuto=!!(S.scenarioHooks&&S.scenarioHooks.strikeAutoWound&&S.scenarioHooks.strikeAutoWound(S,wm,tgt,part));   // escenario: ciertos Golpes hieren automáticamente
    if(sAuto)S.emit({e:'autoWound',by:wm.id,target:tgt.id},'scenario');
    const wok=sAuto||rollToWound(S,str,def,ctx);
    if(!wok&&part==='rider'&&tgt.sr&&tgt.sr['Riding Dagger']&&wm.hero&&wm.alive&&G.dist(wm.pos,tgt.pos)-wm.r-tgt.r<=0.05&&!wm._rdg){   // Sharku [02-p174]: Golpe de Fuerza 4 inmediato contra el Héroe que falla
      wm._rdg=true;try{S.emit({e:'ridingDagger',id:tgt.id,target:wm.id},'02-p174');if(rollToWound(S,4,defOf(wm,'rider',S),{by:tgt,victim:wm}))inflictWound(S,wm,'Riding Dagger',tgt,1)}finally{wm._rdg=false}}
    if(wok){const n=wmod.bane?Math.ceil(S.rng.d6()/2):wmod.wounds;S.emit({e:'strikeWounds',n},'01-p103');const club=!!(wm.sr&&wm.sr['Crushing Club']);const flail=!!(wm.sr&&wm.sr['Stone Flail']);const exec=(wm.sr&&wm.sr.Executioner&&S.lastWoundDie===6)||flail;const nn=club?(part==='mount'?n:Math.ceil(S.rng.d6()/2)*n):n;if(club)S.emit({e:'crushingClubWounds',n:nn},'doc10-p99');for(let i=0;i<nn&&tgt.alive;i++)hurt(S,tgt,part,'combate',wm,exec&&part!=='mount'?'d3':undefined);if(flail&&tgt.alive&&part!=='mount'&&!tgt.prone)knockProne(S,tgt);if(club&&tgt.alive&&part!=='mount'&&!tgt.prone){const q=S.rng.d6();S.emit({e:'crushingClub',id:tgt.id,dice:q},'doc10-p99');if(q>=3)knockProne(S,tgt)}}}}
// [01-p33] Arrastrarse 1": en cualquier dirección, pero sin solaparse con otros modelos ni entrar en contacto de peana con enemigos (eso sería una carga) ni salir del tablero
function crawlDests(S,m){const out=[],B=S.board,cd=m.crawlDist||1;for(let k=0;k<8;k++){const a=k*Math.PI/4,p={x:m.pos.x+Math.cos(a)*cd,y:m.pos.y+Math.sin(a)*cd};let ok=true;
  for(const o of S.models){if(o===m||!o.alive||o.riding||o.passenger)continue;const g=Math.hypot(o.pos.x-p.x,o.pos.y-p.y)-o.r-m.r;if(g<-0.001||(o.side!==m.side&&g<=0.03)){ok=false;break}}
  if(ok&&!B&&(Math.abs(p.x)>24-m.r||Math.abs(p.y)>24-m.r))ok=false;
  if(ok&&B&&(p.x<m.r-1e-9||p.x>B.w-m.r+1e-9||((S.scenarioId||/^book:/.test(S.scenario||''))&&(p.y<m.r-1e-9||p.y>B.h-m.r+1e-9))))ok=false;   // gatear no saca del tablero
  if(ok)out.push(p)}
  return out}
// [01-p61 y p62] El jinete desmontado/arrojado se coloca en contacto de peana con la montura (no encima); si no hay hueco, se separan los modelos lo justo
function placeApart(S,rider,mount){if(!rider||!mount||!rider.alive||!mount.alive)return;const need=rider.r+mount.r+0.001,B=S.board||{w:48,h:48};
  const foes=S.models.filter(o=>o.alive&&o.side!==rider.side&&!o.riding);let ax=0;if(foes.length){let bd=1e9,f=null;for(const o of foes){const d=Math.hypot(o.pos.x-mount.pos.x,o.pos.y-mount.pos.y);if(d<bd){bd=d;f=o}}ax=Math.atan2(mount.pos.y-f.pos.y,mount.pos.x-f.pos.x)}   // empieza por el lado opuesto al enemigo: nunca desmonta «hacia» el combate
  const others=S.models.filter(o=>o.alive&&o!==rider&&o!==mount&&!o.riding&&!o.passenger&&!o.flying);let best=null;
  for(let k=0;k<48;k++){const a=ax+2*Math.PI*k/48*(k%2?-1:1)*(Math.ceil(k/2)*2/ k||1)/1;const ang=ax+(k%2?1:-1)*Math.ceil(k/2)*2*Math.PI/48;const p={x:mount.pos.x+Math.cos(ang)*need,y:mount.pos.y+Math.sin(ang)*need};
    let ov=0;for(const o of others){const g=Math.hypot(o.pos.x-p.x,o.pos.y-p.y)-o.r-rider.r;const lim=o.side!==rider.side?0.06:0.001;if(g<lim)ov+=lim-g}
    {const q=boardClamp(S,rider,p),ox=Math.hypot(q.x-p.x,q.y-p.y);if(ox>1e-6)ov+=1+ox}   // dentro del tablero con los mismos límites que el movimiento (tablero de escenario con origen en la esquina)
    if(!best||ov<best.ov-1e-9)best={p,ov};if(ov===0)break}
  if(best)rider.pos=best.p}
// [01-p61] Desmontar: automático; el jinete conserva el movimiento restante; la montura queda separada
function dismount(S,m){if(!m.cav||isEngaged(S,m))return false;if(m.passengers)releasePassengers(S,m);
  const u=m.mount;m.hadMount=true;m.cav=false;m.cavalry=false;m.P.Mv=m.riderMv;m.P0.Mv=m.riderMv;m.moveAllow=m.riderMv;dismountedDrop(S,m);
  S.emit({e:'dismount',id:m.id},'01-p61');const nb=S.models.length;separatedMount(S,Object.assign({},m,{mount:u}));m.mount=null;placeApart(S,m,S.models.slice(nb).find(x=>x.sepMount));return true}
// [01-p63] Carga de caballería: Ataque extra y Derribar si solo ha cargado y toca Infantería
// [01-p53 Luchar a través de Barreras] La Caballería no recibe sus bonos de carga (Ataque extra, Derribar, lanza) al cargar a un modelo que defiende una Barrera contra ella
function chargedBarrierDef(S,m){if(!m.charged||m.chargedAt==null||!(S.terrain&&S.terrain.some(BR.isBarrier)))return false;const t=S.models.find(x=>x.id===m.chargedAt);return !!(t&&t.alive&&BR.defends(S,m,t))}
// [01-p111] Objeto Pesado: si el portador es cargado, el objeto se deja en contacto con él; con dos portadores y solo uno cargado, el otro toma posesión única al instante
// [01-p34] Saltar sobre un Tumbado: se acerca sin contacto, prueba de Saltar; 2-6 lo cruza (como un Obstáculo); un 1 contra un enemigo Tumbado obliga a cargarle (con bonos de carga)
function proneJumpSpot(S,m,t){const dx=t.pos.x-m.pos.x,dy=t.pos.y-m.pos.y,D=Math.hypot(dx,dy);if(D<1e-9)return null;const ux=dx/D,uy=dy/D,g=m.r+t.r+0.02;
  const A=m.moveAllow-m.moved,approach=Math.max(0,D-g);if(approach>A+1e-9)return null;
  const land={x:t.pos.x+ux*g,y:t.pos.y+uy*g},B=S.board||{w:48,h:48};
  const inB=S.board?(land.x>=m.r&&land.x<=B.w-m.r&&land.y>=m.r&&land.y<=B.h-m.r):(Math.abs(land.x)<=24-m.r&&Math.abs(land.y)<=24-m.r);if(!inB)return null;
  const free=q=>!S.models.some(o=>o!==m&&o.alive&&!o.riding&&!o.passenger&&Math.hypot(o.pos.x-q.x,o.pos.y-q.y)<o.r+m.r-1e-6);
  const bef={x:t.pos.x-ux*g,y:t.pos.y-uy*g},tch={x:t.pos.x-ux*(m.r+t.r),y:t.pos.y-uy*(m.r+t.r)};
  if(!free(land)||!free(bef)||!free(tch))return null;
  if(S.terrain&&S.terrain.some(f=>f.type==='obstacle'&&f.a&&f.b&&!f.gate&&(TR.segIntersect(m.pos,land,f.a,f.b))))return null;
  if(enemies(S,m).some(n=>n!==t&&hasCZ(S,n)&&G.inCZ({pos:land,r:m.r},n)))return null;
  return{land,before:{x:t.pos.x-ux*g,y:t.pos.y-uy*g},approach,total:D+g,ux,uy}}
function jumpProne(S,m,t){const sp=proneJumpSpot(S,m,t);if(!sp)return false;
  const r=TR.moveTest(S,m,'jump');m.jumped=true;
  if(r.res==='fail'||r.res==='fall'){
    if(m.cav){const q=S.rng.d6();S.emit({e:'cavThrowCheck',dice:q},'01-p59');if(q===1)thrownRider(S,m,1)}
    if(t.side!==m.side&&m.alive){m.pos={x:t.pos.x-sp.ux*(m.r+t.r),y:t.pos.y-sp.uy*(m.r+t.r)};m.moved=m.moveAllow;m.chargedAt=t.id;m.charged=true;S.emit({e:'jumpProneCharge',id:m.id,target:t.id},'01-p34')}
    else{m.pos=sp.before;m.moved=m.moveAllow;S.emit({e:'moveFailed',id:m.id},'01-p29')}
    return true}
  m.pos=sp.land;S.emit({e:'jumpProne',id:m.id,over:t.id,res:r.res},'01-p34');
  if(r.res==='ok')m.moved=m.moveAllow;else m.moved=Math.min(m.moveAllow,m.moved+sp.total);
  return true}
function dropHeavyBeforeCharge(S,m){const o=m.carrying;const rest=(o.carriers||[]).filter(c=>c.alive&&c!==m&&c.carrying===o);
  if(rest.length){o.carriers=rest;m.carrying=null;o.holder=rest[0]}else OB.drop(S,m,o);if(m._fullAllow!=null)m.moveAllow=m._fullAllow;S.emit({e:'dropBeforeCharge',id:m.id,obj:o.id},'01-p111')}
function heavyCharged(S,t){const o=t.carrying;if(!o||!o.heavy||S.spec)return;
  const rest=(o.carriers||[]).filter(c=>c.alive&&c!==t&&c.carrying===o);
  if(rest.length){o.carriers=rest;t.carrying=null;o.holder=rest[0];S.emit({e:'carrierCharged',id:t.id,obj:o.id,taken:rest[0].id},'01-p111')}
  else{OB.drop(S,t,o);S.emit({e:'carrierCharged',id:t.id,obj:o.id,dropped:true},'01-p111')}}
function cavBonus(S,m){if(chargedBarrierDef(S,m))return false;if(ABL.readiedStance(S,m))return false;   // Frida: la Caballería no gana Ataque extra ni Derribar [doc15-p76]
  if(m.sr&&m.sr['Monstrous Charge']&&m.charged&&!m.pony&&!(m.cav&&inDifficult(S,m)))return engagedWith(S,m).length>0;   // [01-p107] Carga Monstruosa: también contra Caballería/Monstruos
  if(!m.cav||!m.charged||m.pony||inDifficult(S,m))return false;
  const isInf=n=>!n.cav&&(((n.kw||[]).includes('Infantry'))||((n.kw||[]).length===0&&!n.monster&&!n.warBeast&&!n.siege));   // [01-p63] «solo modelos de Infantería»: un Monstruo sin la palabra clave Infantería (p. ej. un Mûmak) no da Ataque extra ni Derribar [01-p78]
  const e=engagedWith(S,m);if(!(e.length>0&&e.every(isInf)))return false;const ct=m.chargedAt!=null?S.models.find(x=>x.id===m.chargedAt):null;return !ct||isInf(ct)}

// ---- Monstruos: Ataques de Poder Brutal ---- [01-p78..p80]
function lineHits(S,from,dirx,diry,len,skip,wr){ // modelos atravesados por el segmento (la peana del Arrojado, de radio wr, barre la línea y también queda sobre los modelos de su posición final [01-p80]), ordenados por distancia
  wr=wr||0.49;const out=[];for(const n of S.models){if(!n.alive||skip.includes(n))continue;
    const rx=n.pos.x-from.x,ry=n.pos.y-from.y,t=rx*dirx+ry*diry;if(t<0||t>len+n.r+wr)continue;
    const d=Math.abs(rx*diry-ry*dirx);if(d<n.r+wr)out.push({n,t})}
  return out.sort((a,b)=>a.t-b.t)}
function hit3(S,x,str){if(x.cav&&x.mount){if(rollToWound(S,str,defOf(x,'rider',S),{victim:x}))hurt(S,x,'rider','impacto');   // [01-p80] el impacto se tira para Herir contra jinete Y montura, cada uno con su Defensa
    if(x.alive&&x.cav&&x.mount&&rollToWound(S,str,defOf(x,'mount',S),{victim:{}}))hurt(S,x,'mount','impacto')}
  else if(rollToWound(S,str,x.P.D,{victim:x}))inflictWound(S,x,'impacto')} // [01-p80] Caballería: en jinete y montura
// [01-p79] LANZAR
function hurl(S,mon,tg){if(tg.warBeast||(tg.sr&&tg.sr['Iron Shield']))return;   // [01-p82] no se puede Arrojar a una Bestia
  
  const d3=Math.ceil(S.rng.d6()/2),diff=((mon.sr&&Object.keys(mon.sr).some(k=>k.startsWith('Metal Gauntlets')))?10:mon.P.S)-tg.P.S,dist=d3+diff;   // Metal Gauntlets [doc10-p100]: fuerza 10 para la distancia del Arrojar
  S.emit({e:'hurl',id:mon.id,target:tg.id,d3,dist},'01-p79');
  const dx=tg.pos.x-mon.pos.x,dy=tg.pos.y-mon.pos.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
  let travel=dist;let hits=lineHits(S,tg.pos,ux,uy,dist,[tg,mon],tg.r);const passed=[];let blocked=null;
  // [01-p79/80] se detiene al tocar un árbol, muro u otro Obstáculo: sufre un impacto F6 y termina el movimiento
  let terrStop=false;{const end={x:tg.pos.x+ux*(dist+tg.r),y:tg.pos.y+uy*(dist+tg.r)};let best=null;
    for(const f of (S.terrain||[])){if(f.type!=='obstacle'||!f.a||!f.b||f.gate)continue;const x=TR.segIntersect(tg.pos,end,f.a,f.b);if(x){const t=x.t*(dist+tg.r);if(best===null||t<best)best=t}}
    if(best!==null&&best-tg.r<dist){travel=Math.max(0,best-tg.r-0.02);terrStop=true;hits=hits.filter(h=>h.t<=best)}}
  for(const h of hits){if(h.n.sr&&h.n.sr['River-daughter']){travel=Math.max(0,h.t-h.n.r-tg.r-1);terrStop=false;break}   // Goldberry [02-p113]: el Arrojado se detiene a 1" de ella y ella no sufre efectos
    if(h.n.P.S>=6){blocked=h;travel=Math.max(0,h.t-h.n.r-tg.r);terrStop=false;break}passed.push(h.n)}
  const cx=tg.pos.x+ux*travel,cy=tg.pos.y+uy*travel;
  // modelos recorridos: 1 impacto F3 y Tumbados; si están en combate, todos los trabados con F<=5 igual
  const victims=new Set();for(const n of passed){victims.add(n);for(const e of engagedWith(S,n))if(e.P.S<=5&&e!==tg&&e!==mon)victims.add(e)}
  for(const n of victims){if(!n.alive)continue;hit3(S,n,3);if(n.alive)knockProne(S,n)}
  for(let i=0;i<passed.length&&tg.alive;i++)hit3(S,tg,3);
  if(blocked){if(tg.alive)hit3(S,tg,6);if(blocked.n.alive&&blocked.n.P.D)hit3(S,blocked.n,6)}
  else if(tg.alive)hit3(S,tg,6);   // (contra Obstáculo: solo el Arrojado sufre el F6)
  if(tg.alive){tg.pos={x:cx,y:cy};knockProne(S,tg)
    for(const n of passed){if(!n.alive||!n.pos)continue;const gx=n.pos.x-cx,gy=n.pos.y-cy,gd=Math.hypot(gx,gy),need=n.r+tg.r+0.02;if(gd<need-1e-6){const vx=gd>1e-6?gx/gd:ux,vy=gd>1e-6?gy/gd:uy;n.pos={x:cx+vx*need,y:cy+vy*need}}}}   // [01-p80] los modelos bajo la posición final del Arrojado se apartan la distancia mínima que permite colocarlo
  S.emit({e:'hurled',id:tg.id,to:tg.pos},'01-p80');if(S.scenarioHooks&&S.scenarioHooks.afterHurl)S.scenarioHooks.afterHurl(S,tg)}
// [01-p79] EMPUJAR: todos retroceden 3" y el Monstruo avanza D6"
function barge(S,mon,enemiesIn){
  for(const e of enemiesIn){if(!e.alive||(e.sr&&e.sr['Iron Shield']))continue;const got=backAway(S,e,mon,3);if(mon.sr&&mon.sr['Unstoppable Momentum']&&e.alive){S.emit({e:'smaugBargeHit',id:e.id},'doc10-p129');if(rollToWound(S,9,e.P.D,{victim:e}))inflictWound(S,e,'embestida',mon)}   // Smaug: quien retrocede por su Embestida sufre un impacto F9
    if(got<3-1e-9&&e.alive){knockProne(S,e);S.emit({e:'bargeProne',id:e.id},'01-p80')}}
  const r=S.rng.d6();mon.moved=0;mon.moveAllow=r;mon.charged=false;S.emit({e:'bargeMove',id:mon.id,dist:r},'01-p80');
  const act=S.decide('moveAction',{model:mon,S,barge:true},moveOptions(S,mon));applyMoveAction(S,mon,act);
  mon.moveAllow=mon.P.Mv;if(isEngaged(S,mon)){S.refight=S.refight||new Set();S.refight.add(mon)}}
// Fuegos [doc10-p126]: la Hoguera (S.campfire={x,y,r}) y otros fuegos de escenario (S.fires)
const allFires=S=>[].concat(S.campfire?[S.campfire]:[],S.fires||[]);
function firesNear(S,m){return allFires(S).filter(f=>Math.hypot(f.x-m.pos.x,f.y-m.pos.y)-m.r-(f.r||0.5)<=6+1e-9)}
function brutalOptions(S,mon,losers){const o=[null];if(mon.brutalUsed||mon.inert||mon.warBeast)return o;   // [01-p81] las Bestias de guerra no usan Ataques de Poder Brutal salvo que su perfil lo diga
  const adj=losers.filter(l=>l.alive&&!l.inert&&engagedWith(S,mon).includes(l)&&!(l.sr&&l.sr['Armour of Gondolin']));const noRH=l=>!!(l.sr&&l.sr['Iron Shield']);   // Iron Shield [02-p108]: ni Rend ni Arrojar   // Armour of Gondolin [doc10-p63]: los Monstruos no pueden elegirlo como objetivo de Ataques de Poder Brutal
  for(const l of adj){if(mon.sr&&mon.sr['Crushing Strength'])o.push({type:'crush',target:l});if(!noRH(l))o.push({type:'rend',target:l});if(l.P.S<mon.P.S&&!l.warBeast&&!l.charge&&!l.siege&&!noRH(l))o.push({type:'hurl',target:l})}
  // Trolls de El Hobbit [doc10-p125-127]
  const man=l=>l.alive&&!l.monster&&!l.warBeast&&!(l.sr&&l.sr['Immovable Object'])&&((l.P.W||1)<=3||true)&&!(l.kw||[]).includes('Monster')&&!l.sacked;   // Keep 'em for Later: tamaño Hombre o menor (no Monstruos/Bestias)
  if(mon.sr&&mon.sr["Keep 'em for Later"])for(const l of adj)if(man(l))o.push({type:'keep',target:l});
  if(mon.sr&&mon.sr["Mince 'em Fine"])for(const l of adj)o.push({type:'mince',target:l});
  if(mon.sr&&mon.sr["Roast 'em Slowly"]&&firesNear(S,mon).length)for(const l of adj)o.push({type:'roast',target:l});
  if(mon.sr&&mon.sr["Squash 'em to Jelly"]&&adj.length)o.push({type:'squash'});
  if(adj.length&&!(mon.hActs&&mon.hActs.fight==='combat'))o.push({type:'barge'});
  return o}
function brutal(S,mon,losers,ch){mon.brutalUsed=true;S.emit({e:'brutal',id:mon.id,type:ch.type},'01-p78');
  if(ch.type==='crush'){const tg=ch.target;   // Crushing Strength (Beorn/Grimbeorn oso) [doc10-p81, doc16-p69]: impactos de Fuerza 10 en cadena hasta que muera o falle
    while(tg.alive){if(rollToWound(S,10,tg.P.D,{by:mon,victim:tg}))inflictWound(S,tg,'Fuerza Aplastante',mon);else break}}
  else if(ch.type==='rend'){const tg=ch.target;for(let a=0;a<mon.P0.A&&tg.alive;a++){ // F del Monstruo contra la Fuerza del objetivo; no cuenta como Golpes
      if(rollToWound(S,mon.P0.S,tg.P.S,{by:mon,victim:tg}))inflictWound(S,tg,'Desgarrar',mon)}}
  else if(ch.type==='keep'){const t=ch.target;t.sacked=true;t.paralysed=true;S.emit({e:'keepForLater',id:t.id,by:mon.id},'doc10-p125')}   // Keep 'em for Later: el modelo queda en un saco (sujeto a Paralizar)
  else if(ch.type==='mince'){const t=ch.target;const a=S.rng.d6(),b=S.rng.d6(),sa=a+mon.P.S,sb=b+t.P.S;S.emit({e:'minceEmFine',id:mon.id,target:t.id,dice:[a,b],tot:[sa,sb]},'doc10-p125');
    if(sa>sb)inflictWound(S,t,'Mince em Fine',mon,sa-sb)}   // heridas = diferencia; cada una evitable con Destino
  else if(ch.type==='roast'){const t=ch.target;const f=firesNear(S,mon)[0];if(f){const ang=Math.atan2(t.pos.y-f.y,t.pos.x-f.x);t.pos={x:f.x+Math.cos(ang)*(t.r+(f.r||0.5)),y:f.y+Math.sin(ang)*(t.r+(f.r||0.5))}}   // lo coloca en contacto con el fuego y prende
    S.emit({e:'roastEmSlowly',id:t.id},'doc10-p126');setAblaze(S,t)}
  else if(ch.type==='squash'){const vs=losers.filter(l=>l.alive&&engagedWith(S,mon).includes(l));S.emit({e:'squashEmToJelly',id:mon.id,n:vs.length},'doc10-p127');   // F6 a cada enemigo del Combate (sin apoyos); los que sobreviven quedan Tumbados
    for(const l of vs){if(rollToWound(S,6,l.P.D,{by:mon,victim:l}))inflictWound(S,l,'Squash em to Jelly',mon);if(l.alive)knockProne(S,l)}}
  else if(ch.type==='hurl')hurl(S,mon,ch.target);
  else barge(S,mon,losers.filter(l=>l.alive))}

// ---- Apoyo con lanzas y picas ---- [01-p85/p86]
const isSpear=m=>m.weapon&&(m.weapon.kind==='spear'||m.weapon.kind==='warspear'||(m.weapon.kind==='glaive'&&m.weapon.grip!=='hh'&&m.weapon.elven)||(m.sr&&(m.sr['Dunlending War Axe']||m.sr["The Emperor's Glaive"]||Object.keys(m.sr).some(k=>k.startsWith('Trident Spear')))))&&!m.cav;   // [15-p78] Hacha de Guerra Dunlending: lanza o hacha a dos manos
const isPike=m=>m.weapon&&m.weapon.kind==='pike'&&!m.cav;
// [01-p87] Finta/Pinchazo: la Lucha del oponente incluye a sus modelos de Apoyo; candidatos sin decidir nada
function supportCandidates(S,fight){
  const cand=u=>u.alive&&!u.prone&&!u.fired&&!u.supportedTurn&&!(u.hActs&&u.hActs.fight)&&(!u.fought||u.hcMoved)&&touchEng(S,u).length===0&&!isEngaged(S,u);
  const chit=u=>!!(u.sr&&Object.keys(u.sr).some(k=>k.startsWith('Chittering Hordes')));
  return S.models.filter(u=>(isSpear(u)||isPike(u)||AB.throwAsSpear(S,u)||chit(u))&&cand(u)&&fight.some(x=>x.side===u.side&&x.alive&&x!==u&&G.touching(u,x)&&x.r<=u.r+1e-6&&(!chit(u)||chit(x))))}
function findSupport(S,fight){
  const sup=[];const supported=new Map();
  const cand=u=>u.alive&&!u.prone&&!u.fired&&!u.supportedTurn&&!(u.hActs&&u.hActs.fight)&&(!u.fought||u.hcMoved)&&touchEng(S,u).length===0&&!isEngaged(S,u);
  const chit=u=>!!(u.sr&&Object.keys(u.sr).some(k=>k.startsWith('Chittering Hordes')));   // [doc10-p97] Apoya como con lanza, pero solo a otro modelo con Chittering Hordes
  const pool=S.models.filter(u=>(isSpear(u)||isPike(u)||AB.throwAsSpear(S,u)||chit(u))&&cand(u));
  for(const u of pool){
    const opts=fight.filter(x=>x.side===u.side&&x.alive&&x!==u&&G.touching(u,x)&&x.r<=u.r+1e-6&&!(supported.get(x)||[]).length&&(!chit(u)||chit(x)));
    if(!opts.length)continue;const x=opts.length>1?S.decide('supportWho',{model:u,S},opts):opts[0];
    supported.set(x,[u]);sup.push(u)}
  for(const u of pool.filter(isPike)){ // [01-p86] 2 picas pueden apoyar a un mismo modelo
    if(sup.includes(u))continue;
    for(const v of sup.filter(isPike)){if(!G.touching(u,v)||u.side!==v.side)continue;
      const x=[...supported.entries()].find(([k,l])=>l.includes(v)&&l.length<2);if(x){x[1].push(u);sup.push(u);break}}}
  return {sup,supported}}
// ---- Poder / Voluntad / Destino ---- [01-p65..p76]
// [01-p67] Poder: cada punto gastado altera 1 la tirada del propio Héroe; se decide tras ver todos los dados. Devuelve puntos gastados.
// A Good Sort Really (Dori) [10-p42]: Bilbo (Master Burglar) a 3" de Dori puede gastar su Poder/Voluntad/Destino como propios.
// Se presta el punto necesario a Bilbo y lo no usado vuelve a Dori.
const goodSortPartner=(S,m)=>{if(!m.hero||!/Bilbo Baggins, Master Burglar/i.test(m.name||''))return null;
  return S.models.find(d=>d.alive&&d.side===m.side&&d.sr&&d.sr['A Good Sort Really']&&G.dist(d.pos,m.pos)-d.r-m.r<=3+1e-9)||null};
TR.exports_.might=(S,m,kind,d)=>mightBoost(S,m,kind,d);
function mightBoost(S,m,kind,deficit){const gp=goodSortPartner(S,m);let br=0;if(gp&&m.might<deficit){br=Math.min(gp.might,deficit-m.might);m.might+=br;gp.might-=br;S.emit({e:'goodSort',id:m.id,from:gp.id,res:'might',n:br},'doc10-p42')}
  const k=mightBoost0(S,m,kind,deficit);if(br){const back=Math.min(br,m.might);m.might-=back;gp.might+=back}return k}
// The Dwimmerlaik — Sap Fortitude [02-p130]: cuando un Héroe enemigo a 6" gasta Poder/Destino, puede gastar 1 Voluntad por punto; D6 4+: el Héroe gasta un punto extra del mismo tipo o la acción se cancela (los puntos ya gastados se pierden). Devuelve -1 si se cancela, o los puntos extra ya descontados.
function sapFortitude(S,h,stat,k){let extra=0;
  for(const dw of S.models){if(!dw.alive||dw.side===h.side||!dw.sr||!dw.sr['Sap Fortitude']||G.dist(dw.pos,h.pos)-dw.r-h.r>6+1e-9)continue;
    for(let i=0;i<k;i++){if(dw.will<=0)break;if(!S.decide('sapFortitude',{model:dw,target:h,stat,S},[true,false]))break;dw.will--;const r=S.rng.d6();S.emit({e:'sapFortitude',id:dw.id,target:h.id,stat,dice:r,left:dw.will},'02-p130');
      if(r>=4){if(h[stat]>0){h[stat]--;extra++}else return -1}}}
  return extra}
function mightBoost0(S,m,kind,deficit){
  const laFree=!!(m.sr&&m.sr['Lethal Aim']&&!m.laUsed&&S.phase==='shoot'&&m.missile);   // Puntería Letal [doc10-p106]: 1 Poder gratis por turno con su arco orco (Impactar/En medio/Herir)
  const free=!!(m.sr&&m.sr['Mighty Hero']&&!m.mhUsed)||laFree;   // [06-p42] el punto gratuito de Héroe Poderoso se puede usar con la reserva a 0
  if(!m.hero||(m.might<=0&&!free)||deficit<=0||deficit>m.might+(free?1:0))return 0;
  const k=S.decide('useMight',{model:m,kind,deficit,S},[0,deficit]);
  if(k>0&&laFree&&!(m.sr['Mighty Hero']&&!m.mhUsed)){m.laUsed=true;m.might=Math.max(0,m.might-(k-1));S.emit({e:'lethalAim',id:m.id},'doc10-p106');S.emit({e:'might',id:m.id,kind,spent:k,left:m.might},'01-p67');return k}
  if(k>0){if(m.sr&&m.sr['Mighty Hero']&&!m.mhUsed){m.mhUsed=true;m.might=Math.max(0,m.might-(k-1));S.emit({e:'mightyHero',id:m.id},'01-p106')}else m.might-=k;   // [01-p106] Héroe Poderoso: 1 Poder por turno gratis
  S.emit({e:'might',id:m.id,kind,spent:k,left:m.might},'01-p67');if(sapFortitude(S,m,'might',k)<0)return 0;
    if(S.scenarioHooks&&S.scenarioHooks.mightFree&&S.scenarioHooks.mightFree(S,m)){let back=0;const ds=[];for(let i=0;i<k;i++){const d=S.rng.d6();ds.push(d);if(d>=5)back++}if(back){m.might+=back}S.emit({e:'campMightFree',id:m.id,dice:ds,back},'16-p46')}}return k||0}
// Onwards, Men of Esgaroth [doc10-p55]: Milicia a 3" de un Héroe de Lake-town amigo Trabado no hace pruebas de Valor por Fuerza rota
const onwardsMen=(S,m)=>!!(m.sr&&Object.keys(m.sr).some(k=>k.startsWith('Onwards, Men'))&&S.models.some(h=>h.alive&&h.hero&&h.side===m.side&&(h.kw||[]).includes('Lake-town')&&G.gap(h,m)<=3+1e-9&&isEngaged(S,h)));
// Valor prestado: perros de Maggot [02-p23] usan el Valor de Farmer Maggot mientras viva y esté en el campo; Bat/Warg/Spider a 12" de Drûzhag pueden usar el suyo [02-p157] (opcional: se usa el mejor)
function borrowedC(S,m){let c=m.P.C;
  if(m.sr&&m.sr['Maggot Dog']){const g=S.models.find(x=>x.alive&&x.side===m.side&&/^Farmer Maggot$/i.test(x.name||'')&&!x.inert);if(g)c=g.P.C}
  if(m.kw&&(m.kw.includes('Bat')||m.kw.includes('Warg')||m.kw.includes('Spider')||/Bat Swarm/i.test(m.name||''))){for(const d of S.models)if(d.alive&&d.side===m.side&&d.sr&&d.sr['Master of the Dark Wild']&&!d.inert&&G.dist(d.pos,m.pos)-d.r-m.r<=12+1e-9&&d.P.C>c)c=d.P.C}
  return c}
// Penalizaciones de Valor «similares» (Mal Antiguo, Heraldo del Mal, Tambores de Trasgos, Gorgoroth…): no acumulables, se aplica la mayor [01-p103,p106]
function courageSimilar(S,m){return Math.max(SP.simPen(S,m),DR.courageParts(S,m).pen,TW.hornPenalty(S,m))}
// [01-p54] Pruebas múltiples de Valor: si un modelo pasa una prueba causada por una regla especial, pasa automáticamente las siguientes por la misma regla el resto del turno (salvo que la regla diga lo contrario, p. ej. Instinto de Supervivencia)
const MULTI_COURAGE=new Set(['Eldamar Madrigal','maldito','Mindless Killers','cargar contra invisible','Broken Mind','Dragon-sickness','Always more where they came from','Horn of Gondor','poni cargar','estampida','estampida (sin tripulación)','quitarse el Anillo','detonar carga','detonación desesperada']);
function courageTest(S,m,why,extra,noAuto){const k=MULTI_COURAGE.has(why)?why:null;
  if(k&&m._cpT===S.turn&&m._cpK&&m._cpK[k]){S.emit({e:'courage',id:m.id,auto:true,pass:true,why,multi:true},'01-p54');return true}
  const r=courageTest0(S,m,why,extra,noAuto);if(k&&r){if(m._cpT!==S.turn){m._cpT=S.turn;m._cpK={}}m._cpK[k]=true}return r}
function courageTest0(S,m,why,extra,noAuto){extra=extra||0;if(why==='fuerza rota'&&m.lastStand&&!m.lastStandUsed){m.lastStandUsed=true;S.emit({e:'lastStand',id:m.id},'01-p133');return true}   // [01-p133] Última Resistencia: la 1ª prueba por Ruptura se pasa
  if(!noAuto&&(S.models.some(t=>t.alive&&t.side===m.side&&t.sr&&((t.sr['Tom is Master']&&G.dist(t.pos,m.pos)-t.r-m.r<=3+1e-9)||(t.sr['River-daughter']&&(t===m||G.dist(t.pos,m.pos)-t.r-m.r<=6+1e-9))))||eowynNear(S,m)||m.bondOn||m.rageOn||(why==='fuerza rota'&&onwardsMen(S,m))||SP.autoPass(S,m)||AB.arnorPass(S,m)||AB.auraFearless(S,m)||AB.mahudPass(S,m)||AB.legionAutoCourage(S,m))){S.emit({e:'courage',id:m.id,auto:true,pass:true,why},'01-p103');return true}
  let d1=S.rng.d6(),d2=S.rng.d6();if(S.c3d){const d3=S.rng.d6(),mx=Math.max(d1,d2,d3);const all=[d1,d2,d3];all.splice(all.indexOf(mx),1);d1=all[0];d2=all[1]}   // [01-p102] 3D6 descartando el más alto
  const horn=(S.models.some(x=>x.alive&&x.side===m.side&&x.horn&&!x.paralysed)||TW.horn(S,m)?1:0)+((m.kw||[]).includes('Rohan')&&S.models.some(x=>x.alive&&x.side===m.side&&x.horn&&!x.paralysed&&x.sr&&x.sr['The Horn of the Hammerhand'])?1:0)-courageSimilar(S,m)+SP.courageMod(S,m)+SP.simPen(S,m)+extra+AB.courageBonus(S,m)+DR.courageParts(S,m).bon+((S.scenarioHooks&&S.scenarioHooks.courageMod&&S.scenarioHooks.courageMod(S,m,why))||0); // [01-p90] cuerno de guerra: +1 Valor a toda la fuerza
  const dkC=((m.sr&&m.sr['For the Dark Lord!']&&m.P.C<6&&S.models.some(x=>x.alive&&x.side===m.side&&(x.kw||[]).includes('Ringwraith')))?6-m.P.C:0)+((m.sr&&m.sr['Strength of Body, Strength of Will'])?Math.max(0,m.wounds)-m.P.C:0);   // Capitán de la Guardia Negra [02]
  let tot=d1+d2+cl10(borrowedC(S,m),m.P0&&m.P0.C)+dkC+horn;let pass=tot>=10;S._lastCourage={id:m.id,tot,pass};
  S.emit({e:'courage',id:m.id,dice:[d1,d2],C:m.P.C,mod:tot-d1-d2-m.P.C,total:tot,pass,why},'01-p54');
  if(pass&&m.hero&&!m.noMagic)for(const gk of S.models.filter(x=>x.alive&&x.side!==m.side&&x.sr&&x.sr['Riches Beyond Renown']&&x.will>0&&G.dist(x.pos,m.pos)-x.r-m.r<=12+1e-9)){   // Golden King [02-p196]: gasta Voluntad para bajar el Valor del Héroe tras ver la tirada
    const need=tot-10+1;if(need<=gk.will&&S.decide('richesBeyondRenown',{model:gk,target:m,need,S},[false,true])){gk.will-=need;tot-=need;pass=false;S._lastCourage={id:m.id,tot,pass};S.emit({e:'richesBeyondRenown',id:gk.id,target:m.id,spent:need},'02-p196');break}}
  if(!pass&&(m.kw||[]).includes('Dwarf')&&S.models.some(x=>x.alive&&x.side===m.side&&x.sr&&x.sr['Shieldbearer Lead']&&G.dist(x.pos,m.pos)-x.r-m.r<=12+1e-9)){d1=S.rng.d6();d2=S.rng.d6();tot=d1+d2+m.P.C+dkC+horn;pass=tot>=10;S.emit({e:'courage',id:m.id,dice:[d1,d2],C:m.P.C+horn,total:tot,pass,why,reroll:true},'02-habilidad')}   // Shieldbearer: Dwarf a 12" repiten Valor fallado
  if(!pass&&S.pof&&S.pof[m.side]&&S.pof[m.side].alive&&/^(Hunter Orc( Captain)?|Fimbul the Hunter|Narzug)$/i.test(String(m.name||'').split('::').pop())){d1=S.rng.d6();d2=S.rng.d6();tot=d1+d2+m.P.C+horn;pass=tot>=10;S.emit({e:'courage',id:m.id,dice:[d1,d2],C:m.P.C+horn,total:tot,pass,why,reroll:true},'doc10-p107')}   // El precio del fracaso [doc10-p107]: repiten pruebas de Valor falladas
  if(!pass&&AB.legionCourageReroll(S,m)){d1=S.rng.d6();d2=S.rng.d6();tot=d1+d2+m.P.C+horn;pass=tot>=10;S.emit({e:'courage',id:m.id,dice:[d1,d2],C:m.P.C+horn,total:tot,pass,why,reroll:true},'14-fall-back-to-the-keep')}   // Legión: repetir pruebas de Valor falladas
  if(!pass&&S.scenarioHooks&&S.scenarioHooks.courageRr&&S.scenarioHooks.courageRr(S,m)){d1=S.rng.d6();d2=S.rng.d6();tot=d1+d2+m.P.C+horn;pass=tot>=10;S.emit({e:'courage',id:m.id,dice:[d1,d2],C:m.P.C+horn,total:tot,pass,why,reroll:true},'16-p47')}
  const gsW=!pass?ABL.goodSortLend(S,m,'will'):()=>{},gsM=!pass?ABL.goodSortLend(S,m,'might'):()=>{};   // A Good Sort Really [doc10-p42]
  if(!pass&&m.hero&&(m.will+m.might)>0){ // [01-p68/p75] Voluntad y/o Poder suben el resultado; se pueden mezclar
    const need=10-tot,opts=[null];
    const wCap=(S.scenarioHooks&&S.scenarioHooks.noWillCourage&&S.scenarioHooks.noWillCourage(S,m))?0:m.will;   // escenario: no puede gastar Voluntad en pruebas de Valor
    for(let w=0;w<=Math.min(wCap,need);w++){const k=need-w;if(k>=0&&k<=m.might)opts.push({will:w,might:k})}
    const ch=opts.length>1?S.decide('courageBoost',{model:m,need,S},opts):null;
    if(ch){m.will-=ch.will;m.might-=ch.might;tot+=ch.will+ch.might;pass=tot>=10;
      S.emit({e:'courageBoost',id:m.id,will:ch.will,might:ch.might,total:tot,pass},'01-p75')}}
  gsW();gsM();
  return pass}
function isBroken(S,side){ // [01-p55] punto de ruptura = mitad de los modelos iniciales; rota si bajas > punto
  const ov=AB.brokenOverride(S,side);if(ov){if(ov.never)return false;if(ov.always)return true;if(ov.fraction)return S.casualties[side]>=ov.fraction*S.start[side]-1e-9}   // [02] Bonus de ejército
  if(S.impossible&&S.impossible[side])return AB.anyArmyBroken(S,side);   // FAQ p.134: Alianza Imposible, cada sección tiene su Punto de Ruptura
  const bp=S.start[side]/2;return S.casualties[side]>bp}
function brokenTests(S,side){   // [01-p55] prepara las pruebas por Fuerza Rota; cada modelo prueba AL COMIENZO de SU movimiento (brokenTestModel) y los que no se mueven, al final de la fase (brokenFlush)
  S.brkSide=S.brkSide||{};if(S.brkSide[side]!==undefined)return;S.brkSide[side]=null;
  if(!(S.brkAtTurn?S.brkAtTurn[side]:isBroken(S,side)))return;   // [01-p55] «al comienzo de cualquier turno»: las bajas del propio turno no cuentan hasta el siguiente
  const impA=!!(S.impossible&&S.impossible[side]);const list=alive(S,side).filter(m=>!isEngaged(S,m)&&!m.paralysed&&(!impA||(S.brkAtArmy?S.brkAtArmy[AB.armyKey(m)]:AB.armyBrokenKey(S,AB.armyKey(m)))));   // [06-p42] Paralizado no prueba Valor ni da ¡Aguantad!
  const heroes=list.filter(m=>m.hero);
  const passedHero=[];
  const az=alive(S,side).find(h=>h.hero&&/^Azog\b/i.test(String(h.name||'').split('::').pop())),yz=alive(S,side).find(h=>/^Yazneg\b/i.test(String(h.name||'').split('::').pop()));
  let azGlobal=null;
  {const ug=heroes.find(h=>h.alive&&h.sr&&h.sr['Head Taker']);   // Head Taker [02-p173]: en vez de la prueba, mata a un Guerrero amigo a ≤2"
    if(ug){const vic=alive(S,side).filter(x=>!x.hero&&x!==ug&&G.gap(ug,x)<=2+1e-9);
      if(vic.length&&S.decide('headTaker',{model:ug,S},[false,true])){const v=vic.length>1?S.decide('headTakerVictim',{model:ug,S},vic):vic[0];S.emit({e:'headTaker',id:ug.id,victim:v.id},'02-p173');removeModel(S,v,'Head Taker');ug.headTaker=S.turn;passedHero.push(ug)}}}
  if(az&&yz&&G.gap(az,yz)<=1e-6+0.02&&S.decide('priceOfFailure',{model:yz,az,S},[false,true])){   // El precio del fracaso [doc10-p107]
    S.emit({e:'priceOfFailure',id:yz.id,az:az.id},'doc10-p107');removeModel(S,yz,'El precio del fracaso');S.pof=S.pof||{};S.pof[side]=az;azGlobal=az;passedHero.push(az)}
  const sf=(w,h)=>h.alive&&h!==w&&!(h.sr&&h.sr['Spider-kin']&&!(w.kw||[]).includes('Spider'))&&(h===azGlobal||(((h.sr&&h.sr["Durin's Heir"]&&(w.kw||[]).includes('Dwarf'))||hasLOS(S,h,w))&&AB.standFast(S,w,h,G.gap(w,h))));   // [01-p56] Héroe visible que ya pasó su prueba Y YA SE HA MOVIDO
  const todo=new Set(list.filter(m=>m.alive&&m!==azGlobal&&m.headTaker!==S.turn));
  S.brkSide[side]={side,todo,passedHero,sf}}
function brokenTestModel(S,m){   // devuelve false si el modelo huye
  brokenTests(S,m.side);const B=S.brkSide[m.side];if(!B||!B.todo.has(m))return m.alive;B.todo.delete(m);if(!m.alive)return false;
  if(isEngaged(S,m)||m.paralysed)return true;   // [01-p55] los Trabados no prueban
  if(m.hero){
    if(B.passedHero.some(p=>B.sf(m,p))){S.emit({e:'standFast',id:m.id},'02-habilidad');return true}   // solo los Héroes que una habilidad permite (Saruman, Gil-galad)
    if(courageTest(S,m,'fuerza rota')){B.passedHero.push(m);return true}removeModel(S,m,'huye (fuerza rota)');return false}
  if(B.passedHero.some(h=>B.sf(m,h))){S.emit({e:'standFast',id:m.id},'01-p56');return true}
  if(!courageTest(S,m,'fuerza rota')){removeModel(S,m,'huye (fuerza rota)');return false}return true}
function brokenFlush(S,side){const B=S.brkSide&&S.brkSide[side];if(!B)return;   // los que no se han movido prueban al final: Héroes primero, para que ¡Aguantad! pueda valer
  for(const m of [...B.todo].sort((a,b)=>(b.hero?1:0)-(a.hero?1:0)))brokenTestModel(S,m);S.brkSide[side]=null}
// Movimiento del Carro en tramos rectos con giros de 45º [doc10-p33][02-p193]
function chariotMove(S,m,a){const L=CH.LEG(m),H={rollToWound,hurt,inflictWound,TR,segSegHit:(p,q,A,B)=>TR.segIntersect(p,q,A,B),chariotWreck:(S2,c2)=>{S2.emit({e:'chariotWreck',id:c2.id,why:'cruce'},'02-p193');removeModel(S2,c2,'Carro destruido al cruzar un obstáculo (1)')}},sv=m.moveAllow,k=a.angs.length;let total=0;m._wCross=new Set();
  for(let i=0;i<k;i++){m.face=a.angs[i];const len=i<k-1?L.len:L.last(k);m.moveAllow=m.moved+len;const u=WB.trample(S,m,a.angs[i],H);total+=u;
    if(!m.alive||(i<k-1&&u<len-1e-6)||isEngaged(S,m))break}
  m.moveAllow=sv;m.moved=sv;if(m.alive&&isEngaged(S,m))m.charged=true;   // si el modelo cargado sobrevive, conserva Carga Monstruosa
  S.emit({e:'chariotMove',id:m.id,dist:total},'doc10-p33')}
function removeModel(S,m,why){if(!m.alive)return;if(/^Saruman/i.test(m.name||''))for(const g of S.models)if(g.traitorHidden&&g.side===m.side)revealTraitor(S,g,'saruman');if(/^Sharkey\b/i.test(m.name||''))for(const w of S.models)if(w.betrayed===m){w.side=w.origSide2;w.betrayed=null;S.emit({e:'wormReverts',id:w.id},'02-p213')}   // Worm vuelve a ser amigo
  if(m.lastBy&&m.lastBy.alive&&m.lastBy.sr&&m.lastBy.sr['Lead by Example']&&(m.hero||(m.kw||[]).includes('Monster')))m.lastBy.leadTurn=S.turn;   // Buhrdûr [02-p131]
  DR.onDeath(S,m);if(/^Th[eé]oden/i.test(m.name||'')&&S.models.some(x=>x.alive&&x.side===m.side&&x.sr&&x.sr[EOWYN])){(S.theodenMark=S.theodenMark||{})[m.side]={pos:{x:m.pos.x,y:m.pos.y},slayer:m.lastBy||null};S.emit({e:'theodenMarker',side:m.side,slayer:m.lastBy&&m.lastBy.id},'02-p67')}   // Éowyn [02-p67]: marcador donde cae Théoden
  if(m.sr&&m.sr['One Final Blow']&&S.curFight&&S.curFight.includes(m)){for(const f of engagedWith(S,m).filter(x=>x.alive&&x.side!==m.side))hit3(S,f,4),S.emit({e:'oneFinalBlow',id:m.id,target:f.id},'02-p89')}   // Haldir [02-p89]: al morir en combate, un Golpe F4 a cada enemigo Trabado
  if(/^Kili the Dwarf, Champion of Erebor|^Kili the Dwarf Champion of Erebor/i.test(m.name||'')){for(const t of S.models.filter(x=>x.alive&&x.side===m.side&&x.sr&&x.sr['Vengeful Fury']&&!x.vengeful)){t.vengeful=true;t.P.S=5;t.P0.S=5;t.P.D=4;t.P0.D=4;S.emit({e:'vengefulFury',id:t.id},'doc10-p74')}}   // Tauriel: Kili muere → F5 y D4 el resto de la batalla
if(/^(Sigrid|Tilda)\b/i.test(m.name||'')){for(const b of S.models.filter(x=>x.alive&&x.side===m.side&&x.sr&&x.sr['Something to Fight for'])){b.rageOn=true;b.rageQ=b.rageQ||[];if(m._lastBy&&m._lastBy.alive&&m._lastBy.side!==m.side)b.rageQ.push(m._lastBy);b.rageTarget=b.rageQ.filter(k=>k.alive).sort((u,v)=>G.dist(b.pos,u.pos)-G.dist(b.pos,v.pos))[0]||null;S.emit({e:'somethingToFightFor',id:b.id,killer:m._lastBy&&m._lastBy.id},'doc10-p50')}}   // Bard [doc10-p50]: se enfurece; Valor automático y debe cargar al asesino
if(m.passengers)releasePassengers(S,m);const bn=m.banner&&!m.hero;if(m.carrying){const o=m.carrying;m.carrying=null;o.holder=null;o.pos={x:m.pos.x,y:m.pos.y}}m.alive=false;if(m.tmpFx&&m.tmpFx.length&&typeof MG!=='undefined'&&MG.casterGone)MG.casterGone(S,m);if(m.warBeast&&m.warBeast.chariot&&!m.warBeast.dying){m.warBeast.dying=true;for(const c of (m.warBeast.crew||[]))if(c.alive){if(m.warBeast.chariot==='khandish'){c.inHowdah=false;c.pos={x:m.pos.x,y:m.pos.y};thrownRider(S,c)}else removeModel(S,c,'carro destruido')}}   // Carro destruido: la tripulación se pierde [doc10-p33]
  const urX=!!(m.sr&&m.sr['Unholy Resurrection']&&!m.banished&&!m.noRes);   // Resurrección Impía [doc10-p110]: no cuenta como baja mientras el marcador esté en juego
  if(!m.broodling&&!urX&&!m.noCount){const rider=!m.sepMount&&!m.isMount&&(m.hadMount||(m.cav&&m.mount));
    if(m.sepMount)cavTally(S,m.side,'m',m.army);
    else if(rider){cavTally(S,m.side,'r',m.army);if(/^huye/.test(why||'')&&m.mount)mountLost(S,m.side,m.mount,m.army)}
    else{S.casualties[m.side]++;AB.armyCasInc(S,m.side,m.army)}}
  if(urX){m.urPen=!!(S.inCast||(m._lastBy&&m._lastBy.weapon&&m._lastBy.weapon.elven&&(why==='combate'||!why)));m.urMarker={x:m.pos.x,y:m.pos.y};S.ur=S.ur||[];if(!S.ur.includes(m))S.ur.push(m);S.emit({e:'urMarker',id:m.id,at:m.urMarker,pen:m.urPen},'doc10-p110')}
  const T2=S.tally=S.tally||{good:0,evil:0},opp=m.side==='good'?'evil':'good';if(m.hero&&m.fate>0)T2[opp]+=m.fate;   // Héroe retirado con Destino sin gastar: +1 por punto
  if(!m.isMount)T2[opp]+=Math.max(0,m.wounds);   // [06-p4] cualquier baja suma las Heridas que le quedaban (huir, pisoteo, caída...); las monturas solo si se las mata
  if(m.hero){S.heroLost=S.heroLost||{good:0,evil:0};S.heroLost[m.side]++}
  S.emit({e:'casualty',id:m.id,why},'01-p41')
  {const ch0=S.models.find(x=>x.alive&&x.warBeast&&x.warBeast.chariot==='ih'&&(x.warBeast.crew||[]).includes(m));if(ch0&&!CH.crew(ch0).length){S.emit({e:'chariotEmpty',id:ch0.id},'doc10-p32');removeModel(S,ch0,'Carro sin tripulación')}}   // Todo Carro que pierde a toda su tripulación se retira como baja [doc10-p32]
  if(m.warBeast&&!m.warBeast.chariot&&!m.warBeast.dying&&!m.isMount){m.warBeast.dying=true;   // [01-p82] Bestia de guerra abatida: todos los que la montaban sufren daño de caída y, si sobreviven, quedan Tumbados
    for(const c of (m.warBeast.crew||[]).slice()){if(!c.alive||!c.inHowdah)continue;
      let q=null;for(let k=0;k<60&&!q;k++){const rr=m.r+c.r+k*0.15;for(let i=0;i<16&&!q;i++){const an=i*Math.PI/8+k*0.7,p={x:m.pos.x+Math.cos(an)*rr,y:m.pos.y+Math.sin(an)*rr};
        if(S.models.every(n=>!n.alive||n===c||!n.pos||n.inHowdah||G.dist(p,n.pos)>=n.r+c.r-1e-6))q=p}}
      c.inHowdah=false;c.beastId=null;c.pos=q||{x:m.pos.x,y:m.pos.y};
      S.emit({e:'beastSlainFall',id:c.id,beast:m.id},'01-p82');fallHit(S,c,3);if(c.alive){c.prone=true}}}
  if(bn){m.banner=false;   // [01-p90][06-p41] un Guerrero que muere o huye pasa el estandarte a otro Guerrero amigo en contacto, de pie y no trabado (no a Héroes; no a quien no pueda sostenerlo)
    const c=S.models.filter(x=>x.alive&&x!==m&&x.side===m.side&&!x.hero&&!x.banner&&!x.noBanner&&!x.prone&&!isEngaged(S,x)&&G.gap(x,m)<=0.05);
    if(c.length){const to=c.length===1?c[0]:S.decide('passBanner',{from:m,S},c);if(to){to.banner=true;S.emit({e:'bannerPass',from:m.id,to:to.id},'01-p90')}}}}
// ---- Herir ---- [01-p41]
function rollToWound(S,str,def,ctx){ctx=ctx||{};
  def=cl10(def-(ctx.defDrop||0));str=Math.min(10,str);
  const t=T.woundTarget(str,def);if(t===null){S.emit({e:'woundImpossible',str,def},'01-p41');return false}
  const by=ctx.by,vic=ctx.victim;
  // [01-p73] Defensa Heroica: solo hiere un 6 natural (ambas tiradas naturales en 6/4+...); Poder no puede alterarlo
  const hd=vic&&vic.heroicDefence,canM=by&&by.hero&&!hd;
  const parts=t.split('/').map(Number);let k=0;
  for(let i=0;i<parts.length;i++){const need=hd?6:(ctx.cap?Math.min(parts[i],ctx.cap):parts[i]);   // Azog «Yo soy el Amo»: nunca necesita más de 3+ para herir a un Héroe tras ganar [doc10-p93]
    if(hd&&i>0){let r=S.rng.d6();const ok=r>=parts[i];S.emit({e:'wound',str,def,target:t,dice:[r],ok,heroicDefence:true},'01-p73');if(!ok)return false;continue}
    let r=S.rng.d6(),rer=false;if(r===1&&ctx.rr1&&!hd){S.emit({e:'reroll1',why:'tirada de herir'},'01-p88');r=S.rng.d6();rer=true}   // [01-p14] un dado ya repetido no se vuelve a repetir (FAQ: «you can never re-roll a re-roll»)
    if(ctx.rrAll&&!hd&&!rer&&r+k+(ctx.plus||0)<need){rer=true;S.emit({e:'rerollFail',why:'tirada de herir'},'01-p104');r=S.rng.d6()}
    const plus0=hd?0:(ctx.plus||0);
    if(by&&by.lotwWound&&!hd&&!rer&&r+k+plus0<need&&S.decide('lordWestWound',{hero:by,S},[true,false])){by.lotwWound=false;S.emit({e:'rerollFail',why:'Lord of the West'},'doc10-p61');r=S.rng.d6()}   // un solo D6 al Herir por Combate
    if(by&&by.stoicWound&&!hd&&!rer&&r+k+plus0<need){by.stoicWound=false;S.emit({e:'rerollFail',why:'Stoic Fighter'},'doc16-p54');r=S.rng.d6()}
    const plus=plus0;let ok=r+k+plus>=need;S.lastWoundDie=r;   // dado natural (Executioner)
    if(!ok&&canM){const d=need-r-k-plus;const sp=mightBoost(S,by,'herir',d);if(sp){k+=sp;ok=r+k+plus>=need}}
    S.emit({e:'wound',str,def,target:t,dice:[r],ok,mightBonus:k,need,plus,idx:i,cap:ctx.cap||0,heroicDefence:hd||undefined},'01-p41');if(!ok)return false}
  return true}
// [01-p76] Destino: 4+ anula la Herida; de uno en uno; Poder puede alterar cada tirada de Destino
function fateSave(S,m){
  if(/King's Champion/i.test(m.name||'')&&m.hero){const hs=S.models.filter(x=>x.alive&&x!==m&&x.side===m.side&&x.sr&&x.sr['The Life Guard']&&x.fate>0&&G.touching(x,m));   // The Life Guard [02-p105]: los Heraldos en contacto gastan sus propios Destinos por él (no sufren las Heridas)
    if(hs.length){const own=m.fate,loan=hs.reduce((u,h)=>u+h.fate,0);m.fate=own+loan;const r1=fateSaveB(S,m);const left=m.fate,spent=own+loan-left,fromH=Math.min(loan,Math.max(0,spent));
      // reparte lo gastado: primero los Heraldos; devuelve lo no gastado
      let toSpend=fromH;for(const h of hs){const orig=h.fate,take=Math.min(orig,toSpend);h.fate=orig-take;toSpend-=take}
      m.fate=own-Math.max(0,spent-fromH);if(fromH>0)S.emit({e:'lifeGuard',id:m.id,spent:fromH},'02-p105');return r1}}
  return fateSaveB(S,m)}
function fateSaveB(S,m){
  const gp=goodSortPartner(S,m);let br=0;if(gp&&m.fate<1&&gp.fate>0){br=1;m.fate++;gp.fate--;S.emit({e:'goodSort',id:m.id,from:gp.id,res:'fate',n:1},'doc10-p42')}
  const r0=fateSave0(S,m);if(br&&m.fate>0){m.fate--;gp.fate++}return r0}
function fateSave0(S,m){
  if(m.sr&&m.sr['Will as Fate']&&m.fate<=0&&m.will>0){m.fate=1;m.will--;m.fateFromWill=(m.fateFromWill||0)+1;S.emit({e:'willAsFate',id:m.id},'doc10-p109')}   // Nigromante: usa Voluntad como Destino
  if(TW.angmarSave(S,m))return true;   // Estandarte de Angmar [doc10-p94]
  while(m.hero&&m.fate>0){
    const go=S.decide('useFate',{model:m,S},[false,true]);if(!go)return false;
    m.fate--;if(sapFortitude(S,m,'fate',1)<0)return false;const ark=!!(m.sr&&m.sr['Arkenstone']),th=ark?3:4;let r=S.rng.d6();if(r<th&&m.sr&&(m.sr['Nenya']||m.sr['Narya']||m.sr['Vilya'])){S.emit({e:'nenya',id:m.id,dice:r},'doc10-p86');r=S.rng.d6()}let ok=r>=th;if(!ok&&S.scenarioHooks&&S.scenarioHooks.fateRr&&S.scenarioHooks.fateRr(S,m)){const r0=r;r=S.rng.d6();ok=r>=th;S.emit({e:'campFateRr',id:m.id,first:r0,dice:r},'16-p46')}   // Nenya: Galadriel repite sus dados de Destino; Arkenstone [doc10-p19]: Destino con 3+ y con 4+ el punto no se gasta
    if(ark&&r>=4)m.fate++;
    if(!ok){const sp=mightBoost(S,m,'destino',th-r);if(sp)ok=true}
    S.emit({e:'fate',id:m.id,dice:r,ok,left:m.fate},'01-p76');if(ok)return true}
  return false}
// Warg Marauder [02-p168]: cada Herida mata a un Goblin; si muere el del escudo, -1 Defensa a todas las partes; la última Herida retira el modelo
function marauderLoss(S,m){const mr=m.marauder,o=[];if(mr.bows>0)o.push('bow');if(mr.shield)o.push('shield');
  const k=o.length>1?S.decide('marauderLoss',{model:m,S},o):o[0];
  if(k==='shield'){mr.shield=false;m.P.D--;m.P0.D--;if(m.mount&&m.mount.P)m.mount.P.D--}else if(mr.bows>0)mr.bows--;mr.n--;S.emit({e:'marauderLoss',id:m.id,left:mr.n,lost:k},'02-p168')}
// [01-p82] ¡Estampida! Cada Herida: prueba de Valor del modelo que la controla (o de la propia Bestia sin conductor). Si falla, en su próximo Movimiento la mueve el rival.
function wbController(m){const c=WB.crewOf(m);return c.length?c[0]:m}
function wbStampedeTest(S,m){if(m.stampedeNext)return;const c=wbController(m);
  if(!courageTest(S,c,'estampida')){m.stampedeNext=true;S.emit({e:'stampedeArmed',id:m.id},'01-p82')}}
// Al inicio del Movimiento de su bando: sin tripulación, prueba de Valor propia; las Bestias en estampida las mueve el rival y luego vuelven a su dueño
function wbStampedePhase(S,side){for(const b of alive(S,side).filter(x=>x.warBeast&&!x.warBeast.chariot)){
    if(!WB.crewOf(b).length&&(b.warBeast.crew||[]).length&&!b.stampedeNext){if(!courageTest(S,b,'estampida (sin tripulación)')){b.stampedeNext=true}}
    if(!b.stampedeNext)continue;b.stampedeNext=false;b.stampedeNow=true;b.stampedeTurn=S.turn;S.emit({e:'stampede',id:b.id},'01-p82');
    if(!isEngaged(S,b)&&!b.prone&&!b.inert){const opts=moveOptions(S,b).filter(o=>o.kind==='trample'||o.kind==='stay');
      const act=S.decide('moveAction',{model:b,S,controller:other(side),stampede:true},opts);applyMoveAction(S,b,act)}
    b.stampedeNow=false;b.moveForgone=true;   // revierte a su dueño al acabar el Movimiento; ya ha movido
    if(b.offTable){for(const c of WB.crewOf(b))removeModel(S,c,'estampida: sale de la mesa');removeModel(S,b,'estampida: sale de la mesa')}}}
function inflictWound(S,m,why,by,n){n=n||1;if(by&&by!==m)m.lastBy=by;
  if(m.marauder&&m.marauder.n>1){while(n>0&&m.marauder.n>1){marauderLoss(S,m);n--}if(n<=0)return}   /* Lethal Union: cada Herida al jinete mata a un Goblin; el modelo sigue mientras quede alguno */ if(m.siege||m.charge)return SG.wound(S,m,by,why);   // [01-p118]
  const T2=S.tally=S.tally||{good:0,evil:0};const opp=m.side==='good'?'evil':'good';
  if(m.sr&&m.sr['Blubbery Mass']&&!S.inCast&&!(by&&by.weapon&&by.weapon.elven&&(why==='combate'||!why))&&!(by&&/elf/i.test(by.missile||'')&&why==='disparo')){const r=S.rng.d6();S.emit({e:'blubberyMass',id:m.id,dice:r},'doc10-p119');if(r>=3)return}   // Blubbery Mass: 3+ ignora la Herida (no Poderes Mágicos ni armas élficas)
  { const iw=(S.scenarioHooks&&S.scenarioHooks.ignoreWound&&S.scenarioHooks.ignoreWound(S,m))||AB.bearIgnoreWound(S,m);   // 'ignora la Herida con X+' antes del Destino [02-p222]
    if(iw){const r=S.rng.d6();S.emit({e:'ignoreWound',id:m.id,dice:r,need:iw},'02-p222');if(r>=iw)return} }
  if(m.sr&&m.sr['Impressive Girth']&&!S.inCast){const r=S.rng.d6();S.emit({e:'impressiveGirth',id:m.id,dice:r},'doc10-golfimbul');if(r>=5)return}   // Golfimbul, Impressive Girth: cada Herida (no de Poderes Mágicos) se ignora con 5+, como si se gastase Destino
  if(m.sr&&m.sr['The Crown of Kings']){const r=S.rng.d6();S.emit({e:'crownOfKings',id:m.id,dice:r},'02-p101');if(r===6)return}   // Durin: cada Herida se ignora con 6
  if(S.models.some(e=>e.alive&&e.side===m.side&&e.furyOn&&e.furyCh&&G.dist(e.pos,m.pos)-e.r-m.r<=6+1e-9&&(e.furyKw||[]).every(k=>(m.kw||[]).includes(k))&&(!e.furyAny||m===e||e.furyAny.some(k=>(m.kw||[]).includes(k))))){const r=S.rng.d6();S.emit({e:'furyIgnore',id:m.id,dice:r},'01-p99');if(r===6)return}   // Fury Canalizado [01-p99]: cada Herida, con un amigo que lanzó Fury a 6", se ignora con 6 (como si se gastara Destino)
  if(m.sigilWound){const r=S.rng.d6();S.emit({e:'sigilsOfDefiance',id:m.id,dice:r},'02-p199');if(r===6)return}   // Sigils of Defiance: cada Herida de un modelo del Howdah se ignora con 6, como si se gastase Destino
  if((m.kw||[]).includes('Arnor')&&S.models.some(x=>x.alive&&x.side===m.side&&x.sr&&x.sr['Gift of Foresight']&&G.dist(x.pos,m.pos)-x.r-m.r<=6+1e-9)){const r=S.rng.d6();S.emit({e:'giftOfForesight',id:m.id,dice:r},'02-p46');if(r>=5)return}   // Malbeth: 5+ evita la Herida
  const f0=m.fate;if(fateSave(S,m)){T2[opp]+=f0-m.fate;return}if(typeof n==='number'&&by&&((by.sr&&by.sr['Drain Soul']&&S.phase==='fight')||by.mbActive)&&by.side!==m.side&&m.wounds>n){S.emit({e:'drainSoul',id:by.id,victim:m.id},'doc10-p109');n=(m.sr&&m.sr['Demon of the Ancient World'])?Math.max(n,Math.ceil(m.P0.W/2)):m.wounds}   // Drain Soul [doc10-p109]: la Herida causada por el Nigromante en la Lucha mata sin importar las Heridas
  if(n==='d3'){n=Math.ceil(S.rng.d6()/2);S.emit({e:'executioner',id:m.id,n},'doc10-p111')}   // Executioner: D3 Heridas, tras usar Destino
  if(m.wounds-n<=0&&ABL.redirectWound(S,m,n,by,why)){T2[opp]+=f0-m.fate;return}
  if(S.phase==='fight'&&(why==='combate'||!why)){for(const [a1,b1] of [[by,m],[m,by]]){if(a1&&b1&&a1.sr&&a1.sr['Death-touch']&&b1!==a1&&b1.side!==a1.side){const r=S.rng.d6();S.emit({e:'deathTouch',id:a1.id,target:b1.id,dice:r},'02-habilidad');if(r>=4&&!(b1.sr&&b1.sr['Resistant to Magic']&&false))b1.paralysed=true}}}   // Ashrâk: 4+ Paralizado al herir o ser herido
  if(by&&by.alive&&by.sr&&by.sr['Essence Leech']&&(why==='combate'||!why)&&by.will<Math.min(12,by.P0.Wi))by.will=Math.min(12,by.P0.Wi,by.will+n);   // Khamûl: recupera Voluntad por Herida causada
  T2[opp]+=f0-m.fate+n;m.wounds-=n;m.everWounded=true;if(by&&by.id!==undefined){S.dealtOn=S.dealtOn||{};const k=by.id+'>'+m.id;S.dealtOn[k]=(S.dealtOn[k]||0)+1;if(m.wounds<=0){S.killedBy=S.killedBy||{};S.killedBy[m.id]=by.id}}   // Cuenta de Heridas [05-p15]: heridas causadas + Destino gastado
  if(m.wounds>0&&m.warBeast&&!m.warBeast.chariot)wbStampedeTest(S,m);   // [01-p82] Estampida: cada Herida obliga a una prueba de Valor del conductor
  if(m.leader){S.leaderHit=S.leaderHit||{};S.leaderHit[m.side]=true;if(by&&by.leader){S.leaderHitByLeader=S.leaderHitByLeader||{};S.leaderHitByLeader[m.side]=true;if(m.wounds<=0){S.leaderKilledBy=S.leaderKilledBy||{};S.leaderKilledBy[m.side]=by.side}}}   // Heridas al líder (las evitadas por Destino no cuentan)
  if(m.wounds<=0&&S.scenarioHooks&&S.scenarioHooks.finalWound&&S.scenarioHooks.finalWound(S,m,by,why))return;   // [02] reglas de escenario que impiden la muerte (Amon Hen)
  if(m.wounds>0&&S.scenarioHooks&&S.scenarioHooks.afterWound)S.scenarioHooks.afterWound(S,m,by,why,n);   // escenario: efecto tras sufrir una Herida (Gates of Moria: el Watcher retrocede)
  if(m.wounds<=0&&by&&by.alive&&by.sr&&by.sr['Master Archer']&&(m.hero||isMonster(m))&&by.might<by.P0.M){by.might=by.P0.M;S.emit({e:'masterArcher',id:by.id},'02-habilidad')}   // Montero del Rey
  if(m.wounds<=0&&by&&by.alive&&by.sr&&by.sr['Immortal Hunger']&&(why==='combate'||!why))by.wounds=Math.min(4,by.wounds+1);   if(m.wounds<=0&&by&&by.alive&&by.sr&&by.sr['Murderous Power']&&(why==='combate'||!why))by.wounds=Math.min(by.P0.W,by.wounds+1);   // Dweller in the Dark: recupera una Herida por baja en combate   // Gûlavhar recupera una Herida por baja en combate
  if(m.wounds<=0){m._lastBy=by;if(by&&by.sr&&by.sr['Fiery Temper'])by.fieryOn=true;if(by)by._fk=true;DR.onDeath(S,m);OB.onDeath(S,m,by,why);const mc=m.cav&&m.mount;removeModel(S,m,why||'herida');if(mc&&!/^huye/.test(why||''))separatedMount(S,Object.assign({},m,{mount:mc,pos:m.pos}));if(by&&by.alive&&by.challenge&&by.challenge===m){{const g=Math.ceil(S.rng.d6()/2);by.might+=g;by.mightCap=(by.mightCap||by.P0.M||0)+g}S.emit({e:'challengeWon',id:by.id},'01-p69')}
    if(by&&S.scenario)require('./matched').onKill(S,m,by,why);
    ABL.onDeath(S,m);
    if(m.ring&&by&&by.sr&&by.sr['The Precious']&&S.phase==='fight'&&by.side!==m.side){by.ring=true;m.ring=false;S.emit({e:'thePrecious',id:by.id,from:m.id},'doc10-p121')}   // Gollum recupera el Anillo
    if(by&&by.sr&&by.sr['Torturer']&&by.side!==m.side){by.kills=(by.kills||0)+1;if(by.kills>=3)by.sr.Terror=true;S.emit({e:'torturer',id:by.id,kills:by.kills},'doc10-p112')}   // Keeper of the Dungeons
    if(by&&by.sr&&by.sr['The Bringer of Death']&&by.side!==m.side){by.kills=(by.kills||0)+1;if(by.kills>=2)by.sr.Terror=true;if(by.kills>=5)by.sr['Harbinger of Evil']=true;if(by.kills>=10)by.sr['Mighty Hero']=true;S.emit({e:'bringerOfDeath',id:by.id,kills:by.kills},'doc10-p96')}   // Bolg
    if(m.sr&&m.sr['Unbreakable bond']&&by){const br=S.models.find(x=>x.alive&&x!==m&&x.side===m.side&&x.sr&&x.sr['Unbreakable bond']&&!x.bondOn);   // Vínculo Inquebrantable [doc10-p65]: +1 Fuerza, -1 Defensa, pasa todo Valor, debe cargar y declarar Reto
      if(br){br.bondOn=true;br.bondKiller=by;br.P.S++;br.P.D=Math.max(1,br.P.D-1);S.emit({e:'unbreakableBond',id:br.id,killer:by.id},'doc10-p65')}}
    if(S.scenarioHooks&&S.scenarioHooks.onDeath)S.scenarioHooks.onDeath(S,m,by);
    ABL.chronicler(S,m,by);ABL.livingLore(S,m,by);
    if(by&&S.phase==='fight')ABL.onSlay(S,by);
    if(by&&by.alive&&m.hero&&by.sr&&by.sr['Blood and Glory']&&by.might<(by.P0.M||0)){by.might++;S.emit({e:'bloodAndGlory',id:by.id},'01-p103')}   // [01-p103] recupera 1 Poder
  }else if(ABL.onSurvive(S,m,by),false){}else if(m.sr&&m.sr['Survival Instinct']&&!m.fledNow){if(!courageTest(S,m,'instinto de supervivencia')){m.fledNow=true;removeModel(S,m,'huye (instinto de supervivencia)')}}}  // [01-p108]
// [01-p107] Prender fuego: impacto F9; si sobrevive arde (F5 en cada Fase Final) hasta apagarse
function setAblaze(S,m){if(m.ablaze||(m.sr&&m.sr['Flame of Udûn']))return;   // Balrog inmune al fuego [02-p155]
    // [06-p42] ya ardiendo no se vuelve a prender
  if(rollToWound(S,9,m.P.D,{victim:m}))inflictWound(S,m,'fuego');if(m.alive){m.ablaze=true;S.emit({e:'ablaze',id:m.id},'01-p107')}}
// ---- Disparo ---- [01-p36..p42]
function canShoot(S,m){if(m.transfixed||m.paralysed)return false;   // [01-p98] Inmovilizar/Transfixiar y Paralizar: no disparan
  if(m.sentry&&!S.alarm)return false;if(S.scenarioHooks&&S.scenarioHooks.noShoot&&S.scenarioHooks.noShoot(S,m))return false;if(m.noShootTurn===S.turn)return false;if(TR.inDeep(S,m))return false;   // [01-p110] en agua profunda no se dispara
    // [01-p112] el Centinela no ve al enemigo hasta que salta la alarma
  if(m.inHowdah&&S.models.some(b=>b.alive&&b.warBeast&&b.stampedeTurn===S.turn&&(b.warBeast.crew||[]).includes(m)))return false;
  if(m.inHowdah&&S.models.some(b=>b.alive&&b.warBeast&&!b.warBeast.chariot&&WB.crewOf(b)[0]===m))return false;   // [01-p81] el modelo que conduce una Bestia de guerra no dispara   // [01-p82] en un turno de estampida el Howdah no dispara
  if(m.cavRide&&m.riding)return false;   // [01-p112] un Pasajero no puede disparar ni luchar
  if(m.noShootTurn===S.turn&&S.phase==='shoot')return false;if(m.sr&&m.sr['Breathe Fire']){const fr=m.desolatorTurn!==S.turn&&m.sr['Desolator of the North'];if(!m.missile)m.missile='Breathe Fire';if(m.will<=0&&!fr&&m.missile==='Breathe Fire')return false}   // [doc10-p129] gasta 1 de Voluntad (Desolador: 1 gratis por turno)
  if(m.sr&&m.sr['Goblin Projectile']&&(!m.missile||m.missile==='Goblin Projectile')){   // Goblin Projectile [doc10-p119]: Goblin amigo en contacto de peana, ninguno Trabado
    const g=!isEngaged(S,m)&&S.models.find(o=>o.alive&&o!==m&&o.side===m.side&&(o.kw||[]).includes('Goblin')&&G.gap(m,o)<=0.05&&!isEngaged(S,o));
    if(g){m.missile='Goblin Projectile';m.projGob=g}else{if(m.missile==='Goblin Projectile')m.missile=null;m.projGob=null}}
  if(m.sr&&m.sr['Scourge thrown']&&!m.missile)m.missile='Scourge';   // Grinnah: Azote arrojadizo 2" F2 [doc10-p120]
  if(m.sr&&m.sr['Noldorin Daggers']&&!m.missile)m.missile='Throwing daggers';   // Erestor [02-p80]
  if(m.sr&&m.sr['Tentacles']&&!m.missile)m.missile='Tentacles';   // Watcher [02-p163]: D6 disparos 6" F3 sin En medio, aun Trabado
  if(m.sr&&m.sr['Fiery lash']&&!m.missile)m.missile='Fiery Lash';   // Balrog [02-p155]: látigo arrojadizo 8" F7 con arrastre
  if(m.sr&&m.sr['Spider Webs']&&!m.missile)m.missile='Spider Webs';   // [10-p116] telarañas: arma arrojadiza de 8"
  const ts=m.sr&&m.sr['Throw Stones'];if(ts&&!m.missile&&m.moved<=1e-9){const key='Piedras '+ts.S+'/'+ts.range;T.MISSILE[key]=T.MISSILE[key]||{range:ts.range,str:ts.S,type:'thrown'};m.missile=key;m.stoneKey=true}   // [01-p108] Lanzar Piedras: solo si no se movió
  if(ts&&m.stoneKey&&m.moved>1e-9)return false;
  if(m.marauder&&m.marauder.bows>0&&!m.prone)return m.alive&&!m.inert;   // On the Hunt [02-p168]: dispara siempre, aun movido o Trabado
  if(m.boltMode)return m.alive&&!m.inert;   // Ballesta de repetición del Carro: dispara aun tras mover y Trabada [doc10-p33]
  if(!(m.alive&&!m.inert&&m.missile&&(!isEngaged(S,m)||m.missile==='Tentacles')&&!m.prone&&!m.jumped))return false;
  const w=T.MISSILE[m.missile],half=m.moved<=m.P.Mv/2+1e-9;
  if(w.type==='thrown')return true;                 // [01-p89] armas arrojadizas: aun moviendo más de la mitad
  if(w.type==='crossbow')return m.moved<=1e-9;      // [01-p89] la ballesta no dispara si movió
  if(w.type==='bow'&&m.chariotCrew!=null){const ch=S.models.find(x=>x.id===m.chariotCrew);if(ch&&ch.warBeast&&ch.warBeast.chariot==='khandish')return true}   // Stable Platform [02-p193]: el jinete de un Carro dispara su arco aun tras mover toda su distancia
  return half}                                       // arcos, cerbatana y honda: mover <= mitad
// Breathe Fire [doc10-p129]: el blanco y todo modelo (amigo o enemigo) a 2" sufre Prender fuego; el impacto inmediato es F10; cualquier Herida sufrida mata (el Destino se tira normal); la caballería, jinete y montura
function breatheFire(S,m,center){const hit=S.models.filter(x=>x.alive&&x!==m&&(x===center||G.gap(x,center)<=2+1e-9));
  S.emit({e:'breatheFire',id:m.id,target:center.id,victims:hit.map(x=>x.id)},'doc10-p129');
  for(const x of hit){if(!x.alive)continue;
    if(x.cav&&x.mount&&rollToWound(S,10,defOf(x,'mount'),{victim:{}})){const mw=x.mount.wounds;hurt(S,x,'mount','aliento de dragón',m,mw)}
    if(!x.alive)continue;
    if(rollToWound(S,10,x.P.D,{victim:x}))inflictWound(S,x,'aliento de dragón',m,x.wounds);
    if(x.alive&&!x.ablaze){x.ablaze=true;S.emit({e:'ablaze',id:x.id},'01-p107')}}}
function shootTargets(S,m){if(!canShoot(S,m))return[];const w=T.MISSILE[m.missile];
  return enemies(S,m).filter(n=>!(n.traitorHidden)&&!modelsInWay(S,m,n).some(x=>x.traitorHidden&&x.side!==m.side)&&!(n.sr&&(n.sr['Tom is Master']||n.sr['River-daughter']))&&!(m.boltMode&&!CH.inArc(S,m,n))&&!(n.shattered&&n.origSide==='good'&&m.side==='good')&&hasLOS(S,m,n,{shoot:true})&&!(S.scenarioHooks&&S.scenarioHooks.noTarget&&S.scenarioHooks.noTarget(S,m,n))&&!(S.whirl&&S.whirl.length&&w.str<=6&&SG.whirlNear(S,m.pos,n.pos,n))&&G.gap(m,n)<=w.range+AB.volleyRange(S,m,w)+1e-9&&(!S.darkNight||S.isLit(n)||(m.sr&&m.sr['Cave Dweller'])||G.gap(m,n)<=12+1e-9)&&fogSees(S,m,n,'shoot'))}   // [06-p4] iluminados y Morador de las Cuevas no tienen el límite de 12"
const segSegT=(p,q,a,b)=>{const d=(q.x-p.x)*(b.y-a.y)-(q.y-p.y)*(b.x-a.x);if(Math.abs(d)<1e-12)return null;const t=((a.x-p.x)*(b.y-a.y)-(a.y-p.y)*(b.x-a.x))/d,u=((a.x-p.x)*(q.y-p.y)-(a.y-p.y)*(q.x-p.x))/d;return(t>=0&&t<=1&&u>=0&&u<=1)?t:null};
function modelsInWay(S,m,t){const out=[];for(const n of S.models){if(!n.alive||n===m||n===t)continue;if(n.id===m.chariotCrew)continue;if(n.chariotCrew!=null&&(n.chariotCrew===t.id||n.chariotCrew===m.chariotCrew))continue;   // el Carro y su tripulación van en la misma peana: no hacen de «En medio» entre sí [doc10-p33]
  if(n.riding||(m.riding&&n.id===m.beastId))continue;
  if(G.segHitsCircle(m.pos,t.pos,n.pos,n.r)){ // [01-p39] amigo en contacto de peana de igual o menor tamaño no estorba
    if(n.side===m.side&&G.touching(m,n)&&n.r<=m.r+1e-9&&!isEngaged(S,n))continue;
    out.push(n)}}
  out.sort((a,b)=>G.dist(a.pos,m.pos)-G.dist(b.pos,m.pos));return out}
// Rapid Fire (Bard, Girion) [doc10-p49/p57]: si impacta con su arco, otro disparo a un blanco a 3" del anterior (puede ser el mismo); si vuelve a impactar, otro; máximo 3 disparos
function shoot(S,m,t){let r=shoot1(S,m,t);
  if(!(m.sr&&m.sr['Rapid Fire']&&/great bow/i.test(m.missile||'')))return r;
  let last=t,n=1;
  while(r&&r.ok&&r.hit&&n<3&&m.alive){const c=shootTargets(S,m).filter(x=>x===last||G.gap(x,last)<=3+1e-9);if(!c.length)break;
    const nt=S.decide('rapidFireTarget',{model:m,S},[null,...c]);if(!nt)break;
    S.emit({e:'rapidFire',id:m.id,target:nt.id,shot:n+1},'doc10-p49');r=shoot1(S,m,nt);last=nt;n++}
  return r}
function shoot1(S,m,t){const r=shoot1b(S,m,t);if(r&&r.ok&&r.hit){const v=r.victim||t;if(v&&v.sentry)v.sentryShot=true}return r}   // FAQ p.111: un Centinela alcanzado por disparo y no eliminado da la alarma en la Fase Final
function shoot1b(S,m,t){
  if(!shootTargets(S,m).includes(t))return{ok:false,why:'objetivo no válido'};const w=T.MISSILE[m.missile];
  if(S.whirl&&S.whirl.length&&w.str>=7&&SG.whirlNear(S,m.pos,t.pos,t)){const q=S.rng.d6();S.emit({e:'whirlies',id:m.id,target:t.id,dice:q,prevented:q>=5},'doc10-p31');if(q>=5){m.fired=true;return{ok:true,hit:false,prevented:true}}}   // The Old Twirly Whirlies: Fuerza 7+ cerca o a través de la línea, 5+ lo impide
  if(w.fire){if(m.sr['Desolator of the North']&&m.desolatorTurn!==S.turn){m.desolatorTurn=S.turn;S.emit({e:'desolatorFreeWill',id:m.id},'doc10-p129')}else m.will--;S.emit({e:'willSpent',id:m.id,why:'Aliento de fuego',left:m.will},'doc10-p129')}
  if(w.proj&&m.projGob&&m.projGob.alive){const g=m.projGob;S.emit({e:'goblinProjectile',id:m.id,goblin:g.id,target:t.id},'doc10-p119');removeModel(S,g,'proyectil');m.projGob=null}   // se retira al Goblin y se tira para impactar
  const way=m.sureShot?[]:modelsInWay(S,m,t);   // Deadly Shot a 2+: sin In The Way
  // [01-p38] Los Buenos no disparan si pueden herir a un Bueno
  const dragonShot=!!(S.scenarioHooks&&S.scenarioHooks.dragonShot&&S.scenarioHooks.dragonShot(S,m,t));   // Defence of Lake-town [doc10-p149]: sin riesgo de herir amigos
  if(!dragonShot&&m.side==='good'&&way.some(n=>n.side==='good'))return{ok:false,why:'amigo en medio (Buenos) [01-p38]'};
  // [01-p40] a un modelo trabado solo disparan los Malvados
  const tEng=engagedWith(S,t);
  if(!dragonShot&&tEng.length&&m.side==='good'&&!m.sureShot)return{ok:false,why:'Buenos no disparan a combate [01-p40]'};
  let need=m.P.Sh;if(m.sr&&m.sr['Final Count, 42']){const g=rivalPair(S,m,/^Gimli son of Gloin/i);if(g&&killsOf(S,m)<killsOf(S,g))need=Math.max(2,need-1)}   // Final Count, 42 [02-p17]: con menos bajas que Gimli, Disparo mejorado en 1
  if(m.moved>0&&!m._tc&&!ABL.noMovePenalty(S,m))need+=1; // [01-p40] moverse empeora 1
  if(dragonShot)need+=1;   // -1 al impactar, acumulable
  need=Math.min(6,need);if(t.sr&&t.sr['Cloud of Birds'])need=6;
  if(S.pall&&S.pall.turn===S.turn){const sl=S.models.find(x=>x.id===S.pall.id&&x.alive);if(sl&&sl.side===t.side&&(sl===t||G.gap(sl,t)<=6+1e-9))need=6}   // Pall of Darkness: solo se impacta con 6 hasta la fase Final
  if(m.sureShot)need=2;   // Deadly Shot: siempre 2+, sin modificadores (FAQ: ni Final Count, Cloud of Birds ni Pall of Darkness) [06-p11]
  if(t.alive&&/^The Balrog/i.test(t.name||'')&&!t.flameUsed&&AB.has(S,t,'balrogShadow'))need=Math.max(need,5);   // Depths of Moria — Shadow...: solo se impacta con 5+ [17-p102]
  if(S.models.some(x=>x.alive&&x.side===t.side&&x.sr&&x.sr['The Light of Earendil']&&(x===t||G.gap(x,t)<=6+1e-9)))need=6;   // La Luz de Eärendil [doc10-p86]: solo se impacta con 6   // Crebain [doc15]: solo se les impacta con 6 natural
  if(S.scenarioHooks&&S.scenarioHooks.shootNeed){const q=S.scenarioHooks.shootNeed(S,m,t);if(q)need=q}   // escenario: dispara solo con X+
  if(S.scenarioHooks&&S.scenarioHooks.shootHitBonus){const q=S.scenarioHooks.shootHitBonus(S,m,t);if(q)need=Math.max(2,need-q)}   // campaña: +1 para impactar al disparar, incluso con Volley Fire [14-p69]
  let r=S.rng.d6();let hit=r===6||(r!==1&&r>=need);
  if(r===1&&w.smoke){m.smokeOut=true;S.emit({e:'smokeOut',id:m.id},'02-p209')}   // Dalamyr: con un 1 se agotan las bombas
  if(!hit&&AB.rivendellReroll(S,m)&&S.decide('armyReroll',{model:m,S},[true,false])){S.emit({e:'reroll',why:'disparo (Bonus Rivendell)'},'02-p77');r=S.rng.d6();hit=r===6||(r!==1&&r>=need)}   // [02] Rivendell
  if(!hit&&r===1&&AB.fiefShootRr1(S,m)){S.emit({e:'reroll1',why:'disparo (Duinhir)'},'02-Fiefdoms');r=S.rng.d6();hit=r===6||(r!==1&&r>=need)}
  if(!hit&&r===1&&/bow/i.test(m.missile||'')&&S.models.some(p=>p.alive&&p.side===m.side&&p.sr&&p.sr['Archers, This Way!']&&(p===m||(/^Lake-town Militia/i.test(m.name||'')&&G.gap(p,m)<=6+1e-9)))){S.emit({e:'reroll1',why:'Archers, This Way!'},'doc10-p52');r=S.rng.d6();hit=r===6||(r!==1&&r>=need)}   // Percy: repite 1s al impactar con arco
  if(!hit&&(ABL.shootHitRr(S,m)||!!(S.scenarioHooks&&S.scenarioHooks.shootHitRr&&S.scenarioHooks.shootHitRr(S,m,t)))){S.emit({e:'reroll',why:'disparo (habilidad)'},'abilities');r=S.rng.d6();hit=r===6||(r!==1&&r>=need)}
  if(!hit&&S.scenarioHooks&&S.scenarioHooks.rerollOne&&S.scenarioHooks.rerollOne(S,m)){r=S.rng.d6();hit=r===6||(r!==1&&r>=need)}   // Girion [doc10-p135]
  let mb=0;if(!hit&&m.hero){const sp=mightBoost(S,m,'impactar',need-r);if(sp){hit=true;mb=sp}} // [01-p68]
  m.fired=true;m.shotTurn=S.turn;if(S.scenarioHooks&&S.scenarioHooks.onShoot)S.scenarioHooks.onShoot(S,m,t);S.emit({e:'shootRoll',id:m.id,target:t.id,need,dice:r,hit,mightBonus:mb},'01-p37');
  if(w.shieldThrow){m.shieldThrown=true;m.weapon=Object.assign({},m.weapon,{shield:false});S.emit({e:'shieldThrow',id:m.id,target:t.id},'17-p46')}   // ya no lleva escudo; su Defensa no baja
  if(!hit)return{ok:true,hit:false};
  // Deadeye (Ori) [doc10-p14]: con un 6 al impactar no hay In The Way ni Herir: el objetivo sufre automáticamente 1 Herida
  if(m.sr&&m.sr['Deadeye']&&r===6&&!w.web){let dp='rider';if(t.cav&&t.mount){const q=S.rng.d6();dp=q<=3?'mount':'rider';S.emit({e:'cavHit',id:t.id,dice:q,part:dp},'01-p61')}
    S.emit({e:'deadeye',id:m.id,target:t.id},'doc10-p14');hurt(S,t,dp,'disparo',m,1);return{ok:true,hit:true,victim:t}}
  let victim=t;
  // [01-p38/39] Terreno que atraviesa el disparo: una prueba En medio por cada obstáculo (5+ fortificación, 4+ muro/roca, 3+ valla frágil); en contacto de peana con él, se ignora al disparar
  const terrWay=(w.tentacle||m.sureShot||!S.terrain)?[]:S.terrain.filter(f=>f.type==='obstacle'&&f.a&&f.b&&!f.gate).map(f=>({f,t:segSegT(m.pos,t.pos,f.a,f.b)})).filter(o=>o.t!==null&&BR.segDist(m.pos,o.f)>m.r+0.05).map(o=>({f:o.f,d:o.t*G.dist(m.pos,t.pos)}));
  const items=[...(w.tentacle?[]:way).map(n=>({n,d:G.dist(n.pos,m.pos)})),...terrWay.map(o=>({f:o.f,d:o.d}))].sort((a,b)=>a.d-b.d);
  for(const it of items){ // [01-p38] In The Way por cada obstáculo, el más cercano al tirador primero
    if(it.f){let q=S.rng.d6();const need=BR.itw(it.f);let pass=q>=need,mb=0;
      if(!pass&&(m.rerollITW||ABL.shootItwRr(S,m))){q=S.rng.d6();pass=q>=need;S.emit({e:'inTheWayReroll',terrain:true,dice:q,pass},'01-p72')}
      if(!pass&&m.hero){const sp=mightBoost(S,m,'enmedio',need-q);if(sp){pass=true;mb=sp}}
      S.emit({e:'inTheWay',terrain:it.f.kind||'wall',dice:q,pass,need,mightBonus:mb},'01-p38');
      if(!pass)return{ok:true,hit:false,blockedByTerrain:true};continue}
    const n=it.n;
    let q=S.rng.d6();let pass=q>=T.INTHEWAY.model,mb=0;
    if(!pass&&(m.rerollITW||ABL.shootItwRr(S,m))){q=S.rng.d6();pass=q>=T.INTHEWAY.model;S.emit({e:'inTheWayReroll',id:n.id,dice:q,pass},'01-p72')} // Puntería Heroica
    if(!pass&&m.hero){const sp=mightBoost(S,m,'enmedio',T.INTHEWAY.model-q);if(sp){pass=true;mb=sp}}
    S.emit({e:'inTheWay',id:n.id,dice:q,pass,need:T.INTHEWAY.model,mightBonus:mb},'01-p38');
    if(!pass){victim=n;break}}
  if(victim===t&&tEng.length&&!m.boltMode&&!m.sureShot&&!w.tentacle){ // [01-p40] disparo a combate: 1-3 golpea al amigo más cercano al tirador
    const q=S.rng.d6();S.emit({e:'inTheWayCombat',dice:q},'01-p40');
    if(q<=3){   // [01-p40] 1-3: el modelo AMIGO (del tirador) más cercano al tirador, de entre los que están en ese mismo Combate
      const fight=new Set([t]),qu=[t];while(qu.length){const c=qu.pop();for(const x of engagedWith(S,c))if(!fight.has(x)){fight.add(x);qu.push(x)}}
      const mates=[...fight].filter(x=>x.alive&&x.side===m.side&&x!==m);
      if(mates.length){mates.sort((a,b)=>G.dist(a.pos,m.pos)-G.dist(b.pos,m.pos));victim=mates[0]}}}
  if(victim.warBeast&&victim.warBeast.chariot&&CH.crew(victim).length){const q=S.rng.d6();S.emit({e:'chariotInTheWay',id:victim.id,dice:q,crew:q>=5},'doc10-p33');   // En medio: 1-4 el Carro, 5-6 el tripulante más cercano al tirador [doc10-p33]
    if(q>=5){const cs=CH.crew(victim).sort((u,v)=>G.dist(u.pos,m.pos)-G.dist(v.pos,m.pos));victim=cs[0]}}
  if(w.fire){breatheFire(S,m,victim);return{ok:true,hit:true,victim}}
  if(w.brand){S.emit({e:'brandThrown',id:m.id,target:victim.id},'17-p24');m.flaming=false;m.missile=null;setAblaze(S,victim);return{ok:true,hit:true,victim}}   // Weathertop: sin Herir; el modelo queda Prendido; la antorcha no se vuelve a usar
  if(w.web){   // Spider Webs [10-p116]: sin Herir; sufre Paralizar. Un Héroe puede gastar Destino para esquivar
    if(victim.hero&&victim.fate>0&&S.decide('webDodge',{model:victim,S},[true,false])){victim.fate--;const dq=S.rng.d6();S.emit({e:'webDodge',id:victim.id,dice:dq,left:victim.fate},'doc10-p116');if(dq>=4)return{ok:true,hit:true,victim}}
    victim.prone=true;victim.paralysed=true;S.emit({e:'spiderWeb',id:victim.id},'doc10-p116');return{ok:true,hit:true,victim}}
  if(w.smoke){const v=victim;S.emit({e:'smokeBomb',id:m.id,target:v.id},'02-p209');if(rollToWound(S,1,defOf(v,'rider',S),{by:m,victim:v})){hurt(S,v,'rider','disparo',m,1)}   // Smoke Bombs [02-p209]: F1; si no muere, gasta Voluntad o sufre Inmovilizar canalizado
    if(v.alive){if(v.will>0&&S.decide('smokeWill',{model:v,S},[true,false])){v.will--;S.emit({e:'willSpent',id:v.id,why:'Smoke Bombs',left:v.will},'02-p209')}else{v.transfixed=true;v.transfixHalf=true;S.emit({e:'smokeTransfix',id:v.id},'02-p209')}}
    return{ok:true,hit:true,victim:v}}
  if(w.knockMan&&victim.r<=0.5+1e-9&&!victim.cav&&!victim.warBeast){knockProne(S,victim);S.emit({e:'shieldKnock',id:victim.id},'17-p46')}   // Shield Throw: todo modelo de tamaño Hombre o menor impactado queda Derribado
  if(w.proj)knockProne(S,victim);   // Goblin Projectile: derriba automáticamente a cualquier modelo al que impacte
  let part='rider';if(victim.cav&&victim.mount){if(m.sureShot){part=S.decide('deadlyShotPart',{model:m,target:victim,S},['rider','mount'])}else{const q=S.rng.d6();part=q<=((victim.sr&&victim.sr['Monstrous Charge'])?4:3)?'mount':'rider';S.emit({e:'cavHit',id:victim.id,dice:q,part},'01-p61')}} // [01-p61] 1-3 montura, 4-6 jinete
  {const cp=(part==='rider'&&victim.passengers)?victim.passengers.find(q=>q.alive&&q.riding&&q.cavRide):null;   // [01-p112] un disparo que alcanzaría al jinete puede alcanzar al pasajero: 1-3 pasajero, 4-6 jinete
   if(cp){const q=S.rng.d6();S.emit({e:'passengerHit',id:victim.id,dice:q,pass:q<=3},'01-p112');if(q<=3)victim=cp}}
  if(rollToWound(S,w.str,(victim.sr&&victim.sr['Impervious to Bow-fire'])?6:defOf(victim,part,S),{by:m,rrAll:ABL.shootWoundRr(S,m)||!!(S.scenarioHooks&&S.scenarioHooks.shootWoundRrC&&S.scenarioHooks.shootWoundRrC(S,m,t))||!!(m.sr&&(m.sr['Go for the Eyes!']||m.sr['Noldorin Daggers']||(m.hsNow&&m.sr['Dead-eye Shot']))),rr1:!!(m.poisonedMissile||w.poisoned)||!!(S.scenarioHooks&&S.scenarioHooks.shootRr1&&S.scenarioHooks.shootRr1(S,m)),victim:part==='mount'?{}:victim,plus:(S.darkNight&&!(victim.sr&&victim.sr['Cave Dweller'])?1:0)+((S.scenarioHooks&&S.scenarioHooks.shootWoundPlus&&S.scenarioHooks.shootWoundPlus(S,m,victim))||0)})){const dbl=r===6&&S.scenarioHooks&&S.scenarioHooks.flamingArrow&&S.scenarioHooks.flamingArrow(S,m,victim);const ms=r===6&&victim.sr&&victim.sr['Missing Scale']&&!S.noMissingScale;if(ms)S.emit({e:'missingScale',id:victim.id,wounds:w.str},'doc10-p129');hurt(S,victim,part,'disparo',m,ms?w.str:(dbl?2:((m.sr&&m.sr['Go for the Eyes!']&&isMonster(victim))?Math.ceil(S.rng.d6()/2):1)));if(part!=='mount'&&victim.alive&&/^Hunter Orc/i.test(m.name)&&S.models.some(x=>x.side===m.side&&/^Bolg\b/i.test(x.name)))victim.morgul=true;   // Flechas ardientes [02-p230]: con 6 al impactar a un Ent, 2 Heridas (antes del Destino)
  }   // [06-p4] contra Morador de las Cuevas no hay +1
  if(w.lash&&victim.alive&&!victim.warBeast)dragToBase(S,m,victim);   // Fiery lash / Tentáculos: el impactado que sigue vivo es arrastrado a contacto de peana
  return{ok:true,hit:true,victim};
}
// Arrastra a v hasta contacto de peana con m por el camino más corto, por encima de otros modelos; si no cabe, no se mueve [02-p155]
function dragToBase(S,m,v){const base=Math.atan2(v.pos.y-m.pos.y,v.pos.x-m.pos.x),d=m.r+v.r+0.005;
  for(let i=0;i<24;i++){const a=base+(i%2?1:-1)*Math.ceil(i/2)*(Math.PI/12),p={x:m.pos.x+Math.cos(a)*d,y:m.pos.y+Math.sin(a)*d};
    if(S.models.some(x=>x.alive&&x!==v&&x!==m&&Math.hypot(x.pos.x-p.x,x.pos.y-p.y)<x.r+v.r-1e-6))continue;
    v.pos=p;S.emit({e:'dragged',id:v.id,by:m.id},'02-p155');return true}
  return false}
// disparo 'gratis' fuera de la Fase de Disparo (reglas de escenario) [02-p226]
function freeShoot(S,m){if(!m.alive||!canShoot(S,m))return;const ts=shootTargets(S,m);if(!ts.length)return;const t=S.decide('shootTarget',{model:m,S},[null,...ts]);if(t)shoot(S,m,t)}
function shootPhase(S){S.phase='shoot';syncPass(S);ABL.combatSynergy(S);
  for(const b of S.models.filter(x=>x.alive&&/^The Balrog/i.test(x.name||'')&&!x.flameUsed&&AB.has(S,x,'balrogShadow'))){   // ...and Flame [17-p102]: una vez por partida, al inicio de la Fase de Disparo, enemigo a 3" arde con 2+
    const c=S.models.filter(f=>f.alive&&f.side!==b.side&&!f.inert&&G.gap(b,f)<=3+1e-9);if(!c.length)continue;const t=S.decide('balrogFlame',{model:b,S},[null,...c]);if(!t)continue;
    b.flameUsed=true;const r=S.rng.d6();S.emit({e:'balrogFlame',id:b.id,target:t.id,dice:r,ablaze:r>=2},'17-p102');if(r>=2)setAblaze(S,t)}
  const decl=heroicDeclare(S,'shoot');
  const rocksOf=m=>{const b=m.inHowdah&&m.beastId!=null?S.models.find(x=>x.id===m.beastId&&x.alive):null;return b&&b.howdahRocks&&b.moved<=1e-9?b.howdahRocks:null};   // Rocks [02-p195]: si la Bestia no mueve, los del Howdah pueden disparar a 8" con F6
  const shootOne=m=>{const rk=rocksOf(m);let svMs=null;
    if(rk&&m.alive&&!m.shotDone&&!m.inert){T.MISSILE['Rocks']=T.MISSILE['Rocks']||{range:8,str:6,type:'thrown'};
      if(!m.missile||S.decide('howdahRocks',{model:m,S},[false,true])){svMs=m.missile||null;m.missile='Rocks';m._rocks=true}}
    let svSh=null,sh=false;if(m.sr&&m.sr['Shield Throw']&&!m.shieldThrown&&m.alive&&!m.shotDone&&!m.inert&&m.weapon&&m.weapon.shield){   // Shield Throw [17-p46]: una vez por partida usa el escudo como arma arrojadiza
      const sv0=m.missile;m.missile='Shield Throw';const any=canShoot(S,m)&&shootTargets(S,m).length>0;m.missile=sv0;
      if(any&&S.decide('shieldThrow',{model:m,S},[false,true])){svSh=sv0||null;m.missile='Shield Throw';sh=true}}
    let svSm=null,sm=false;if(m.sr&&m.sr['Smoke Bombs']&&!m.smokeOut&&m.alive&&!m.shotDone&&!m.inert&&S.decide('smokeBombs',{model:m,S},[false,true])){svSm=m.missile||null;m.missile='Smoke Bombs';sm=true}
    try{return shootOne0(m)}finally{if(m._rocks){m.missile=svMs;m._rocks=false}if(sm)m.missile=svSm;if(sh)m.missile=svSh}};
  const shootOne0=m=>{if(!m.alive||m.shotDone||!canShoot(S,m))return;
    m.sureShot=false;let ds=0;const ndf=!!(S.scenarioHooks&&S.scenarioHooks.noDeadlyOnFight&&S.scenarioHooks.noDeadlyOnFight(S,m));   // campaña [14-p73]: Deadly Shot no puede apuntar a un modelo trabado en Combate
    if(m.sr&&m.sr['Deadly Shot']){ds=S.decide('deadlyShot',{model:m,S},ndf?[3,1,0]:[3,1]);if(ds===1)m.sureShot=true}   // Deadly Shot [02-p17][doc10-p73]: 3 disparos (objetivos distintos) o 1 que siempre impacta con 2+
    const shots=Math.max((T.MISSILE[m.missile].type==='sling'&&m.moved<=1e-9)?2:1,(m.sr&&m.sr['Tirador Experto'])||(m.sr&&m.sr['Expert Shot'])?2:1); // [01-p105] // [01-p89] honda: quieto 2 disparos
    const nShots=m.marauder?(m.marauder.shot=true,m.marauder.bows):m.missile==='Tentacles'?S.rng.d6():(ds===3?3:shots);if(m.missile==='Tentacles')S.emit({e:'tentacles',id:m.id,n:nShots},'02-p163');
    for(let k=0;k<nShots&&m.alive;k++){const ts=shootTargets(S,m).filter(t=>!(ndf&&ds>0&&engagedWith(S,t).length)),gts=FT.gateTargets(S,m,T.MISSILE[m.missile]).map(f=>({gate:f,id:'gate',P:{D:f.gate.D,W:f.gate.W},pos:{x:(f.a.x+f.b.x)/2,y:(f.a.y+f.b.y)/2},side:f.gate.owner,r:0.5,wounds:f.gate.W})).concat((S.scenarioHooks&&S.scenarioHooks.buildingTargets?S.scenarioHooks.buildingTargets(S,m):[]).map(b=>({bld:b,id:'bld'+b.i,P:{D:8,W:1},pos:b.pos,side:'good',r:b.r,wounds:1})));if(!ts.length&&!gts.length)break;
      const t=S.decide('shootTarget',{model:m,S},[null,...ts,...gts]);if(t&&t.gate)FT.shootGate(S,t.gate,T.MISSILE[m.missile].str,FTD,m);else if(t&&t.bld)S.scenarioHooks.shootBuilding(S,m,t.bld,{rollToWound,T});else if(t)shoot(S,m,t);else break}
    m.shotDone=true};
  for(const m of alive(S).filter(x=>x.sr&&x.sr['Unsteady nerves']))shootOne(m);   // [doc15-p64] Aldor dispara siempre primero, antes de los Disparos Heroicos
  for(const d of decl.filter(d=>d.act==='accuracy')){const h=d.hero;h.rerollITW=true; // [01-p72]
    if(d.call)for(const f of followersOf(S,h))f.rerollITW=true}
  // [01-p70] Disparo Heroico: antes que los demás; "¡Disparad!" 6" amigos disparan con él; el que no dispara ya no podrá
  const hs=decl.filter(d=>d.act==='shoot').sort((a,b)=>(a.hero.side===S.priority?0:1)-(b.hero.side===S.priority?0:1));
  for(const d of hs){const h=d.hero;const fol=d.call?followersOf(S,h):[];
    // [01-p70] «No necesita disparar primero»: con ¡Disparad! el jugador elige si dispara antes el Héroe o sus amigos
    const heroFirst=fol.length&&!h.shotDone?S.decide('looseOrder',{hero:h,S},[true,false]):true;
    if(heroFirst){h.hsNow=true;shootOne(h);h.hsNow=false}
    for(const f of fol){f.hsNow=true;shootOne(f);f.hsNow=false;f.shotDone=true}
    if(!heroFirst){h.hsNow=true;shootOne(h);h.hsNow=false}h.shotDone=true}
  for(const side of [S.priority,other(S.priority)]){
    const shooters=alive(S,side).filter(m=>canShoot(S,m));
    for(const m of shooters)shootOne(m)
    for(const ch of alive(S,side).filter(x=>x.warBeast&&x.warBeast.chariot))CH.fireBolt(S,ch,{shoot,shootTargets,isEngaged})
    for(const e of alive(S,side).filter(m=>m.siege||(m.sr&&Object.keys(m.sr).some(k=>k.startsWith('Catapult')&&!k.startsWith('Catapult Troll'))&&(m.catapult||SG.armCatapult(m))))){const ts=SG.targets(S,e),lts=SG.ladderTargets(S,e);if(!ts.length&&!lts.length)continue;const t=S.decide('siegeTarget',{engine:e,S},[null,...ts,...lts]);if(t&&t.raiseLadder)SG.raiseLadderShot(S,e,t,FT);else if(t)SG.fire(S,e,t)}}}   // [01-p115]
// ---- Combate ---- [01-p44..p48]
function buildFights(S){
  // [01-p27] Al final del Movimiento todos los trabados se emparejan 1 contra 1 donde sea posible; todos deben luchar;
  // si un modelo puede estar en varios Combates, elige quien tiene Prioridad. Un Combate = un modelo contra uno o varios [01-p48]
  const eng=alive(S).filter(m=>isEngaged(S,m));const fights=[];const used=new Set();
  const chal=m=>m.challenge&&m.challenge.alive&&G.touching(m,m.challenge);
  for(const m of eng){if(used.has(m)||!chal(m))continue;used.add(m);used.add(m.challenge);fights.push([m,m.challenge])} // [01-p74] Desafío aceptado
  // [01-p51] Combates sobre una barrera: cada atacante lucha contra su defensor 1 contra 1 (un defensor puede luchar varias veces); si el atacante está en la ZC de varios defensores, los enfrenta a la vez
  const bdef=new Set();
  if(S.terrain&&S.terrain.some(BR.isBarrier)){
    const byAtt=new Map();
    for(const a of eng){if(used.has(a))continue;
      for(const d of enemies(S,a)){if(G.touching(a,d))continue;const f=BR.defends(S,a,d);if(!f)continue;
        if(touchEng(S,a).length||touchEng(S,d).length)continue; // atacado por ambos lados / atacante trabado: combate normal ignorando la barrera [01-p51]
        if(!byAtt.has(a))byAtt.set(a,[]);byAtt.get(a).push({d,f})}}
    for(const [a,ds] of byAtt){const fg=[a,...ds.map(x=>x.d)];fg.barrier={defSide:ds[0].d.side,f:ds[0].f};fights.push(fg);used.add(a);ds.forEach(x=>bdef.add(x.d))}
    for(const d of bdef)used.add(d)}
  const rest=eng.filter(m=>!used.has(m));
  const nb=m=>engagedWith(S,m).filter(n=>!used.has(n)&&!chal(n));
  const goods=rest.filter(m=>m.side==='good'),evils=rest.filter(m=>m.side==='evil');
  const matchings=[],seen=new Set();
  for(let rot=0;rot<Math.max(1,Math.min(goods.length,8));rot++){
    const order=goods.slice(rot).concat(goods.slice(0,rot));const mE=new Map();
    const tr=(g,vis)=>{for(const e of nb(g)){if(vis.has(e))continue;vis.add(e);if(!mE.has(e)||tr(mE.get(e),vis)){mE.set(e,g);return true}}return false};
    for(const g of order)tr(g,new Set());
    const pairs=[...mE.entries()].map(([e,g])=>[g,e]).sort((x,y)=>x[0].id-y[0].id);const key=pairs.map(x=>x[0].id+'-'+x[1].id).join(',');
    if(!seen.has(key)){seen.add(key);matchings.push(pairs)}}
  const pairs=matchings.length>1?S.decide('pairFights',{side:S.priority,S},matchings):(matchings[0]||[]);
  for(const [g,e] of pairs){fights.push([g,e]);used.add(g);used.add(e)}
  // los no emparejados se unen al Combate de un enemigo con el que están en contacto
  for(const u of rest.filter(m=>!used.has(m))){
    const touched=engagedWith(S,u).filter(x=>!chal(x));const opts=[];   // [01-p74] Desafío aceptado: los demás modelos del combate no tiran dados, no dan Fuerza de Combate ni golpean: no se unen al duelo
    for(const f of fights)for(const x of touched){if(!f.includes(x))continue;const nSide=f.filter(y=>y.side===x.side).length;if(nSide===1&&!opts.includes(f))opts.push(f)}
    if(!opts.length)for(const f of fights)if(touched.some(x=>f.includes(x))&&!opts.includes(f))opts.push(f);
    if(!opts.length){fights.push([u,...touched.filter(x=>!used.has(x)).slice(0,1)]);used.add(u);continue}
    const f=opts.length>1?S.decide('joinFight',{model:u,S},opts):opts[0];f.push(u);used.add(u)}
  return fights.filter(f=>f.length>1)}
function duelRoll(S,fight){
  // [01-p44] un dado por Ataque; cada bando cuenta su mejor dado. [01-p44/p67] Poder: subasta, empieza quien pierde
  const per=[];for(const m of fight)for(let i=0;i<(m.hazed?Math.min(1,fx(m).A):fx(m).A*(m.shielding?2:1))&&(!m.inert||m.thrownInert)&&!m.paralysed;i++)per.push({m,v:S.rng.d6()}); // [01-p92] Escudo: Ataques x2 en el Duelo
  // Swift Parry (Rúmil) [02-p88]: obliga a repetir un dado del Duelo a un enemigo de la Lucha (antes de Might). Durin's Axe [02-p101]: el portador repite un dado propio
  for(const m of fight){if(!(m.alive&&m.sr&&m.sr['Swift Parry']&&!m.inert&&!m.paralysed&&!m.transfixed))continue;const foe=per.filter(d=>d.m.side!==m.side);if(!foe.length)continue;
    if(S.decide('swiftParry',{model:m,S},[true,false])){const hi=foe.reduce((x,y)=>(y.v>x.v?y:x),foe[0]);const o=hi.v;hi.v=S.rng.d6();S.emit({e:'swiftParry',id:m.id,target:hi.m.id,from:o,to:hi.v},'02-p88')}}
  for(const m of fight){if(!(m.alive&&m.sr&&m.sr["Durin's Axe"]))continue;const mine=per.filter(d=>d.m===m);if(!mine.length)continue;
    const lo=mine.reduce((x,y)=>(y.v<x.v?y:x),mine[0]);if(lo.v<6&&S.decide('durinAxe',{model:m,S},[true,false])){const o=lo.v;lo.v=S.rng.d6();S.emit({e:'durinAxe',id:m.id,from:o,to:lo.v},'02-p101')}}
  for(const m of fight){if(!(m.alive&&m.sr&&m.sr['In Defence of the King']))continue;if(!S.models.some(o=>o.alive&&o.side===m.side&&/^(Denethor|Aragorn,? King Elessar)/i.test(o.name)&&G.gap(o,m)<=3+1e-9))continue;   // Hurin [doc14-p79]: a ≤3" de Denethor/Aragorn Rey Elessar puede repetir UN D6 de la tirada de Duelo
    const mine=per.filter(d=>d.m===m);if(!mine.length)continue;const lo=mine.reduce((x,y)=>(y.v<x.v?y:x),mine[0]);if(lo.v<6&&S.decide('inDefenceOfTheKing',{model:m,S},[true,false])){const o=lo.v;lo.v=S.rng.d6();S.emit({e:'inDefenceOfTheKing',id:m.id,from:o,to:lo.v},'doc14-p79')}}
  for(const m of fight)if(m.warBeast&&m.warBeast.chariot&&m.alive&&!m.inert&&!m.paralysed)for(const c of CH.crew(m)){if((c===CH.driver(m)&&!m.warBeast.driverFights)||c===m.warBeast.bolt&&m.warBeast.boltBusy)continue;for(let i=0;i<fx(c).A;i++)per.push({m:c,v:S.rng.d6(),crew:true})}   // Cada tripulante que no conduce suma sus Ataques al Duelo (se tiran por separado para el Poder) [doc10-p33]
  const best=side=>per.filter(d=>d.m.side===side).reduce((x,d)=>Math.max(x,Math.max(1,Math.min(6,d.v+duelMod(d.m,S)+((S.scenarioHooks&&S.scenarioHooks.duelPlus)?S.scenarioHooks.duelPlus(S,d.m,fight):0)+((d.v===6&&d.m.sr&&(d.m.sr.Broadsword||d.m.sr["The Bladelord's Skill"])&&d.m.weapon&&(d.m.weapon.grip==='two'||(d.m.weapon.grip==='hh'&&!d.m.useOneHand))&&!d.m.weapon.master&&!(d.m.sr.Burly||d.m.sr['Weapon Master']||d.m.sr['Deadly Strength']))?1:0)+ABL.lookToSunMod(S,d.m,fight)))),0);
  const F=side=>Math.max(0,...fight.filter(m=>m.side===side&&!m.paralysed).map(m=>fx(m).F+AB.legionFightBonus(S,m)+ABL.serpentFight(S,m)+((S.scenarioHooks&&S.scenarioHooks.fightBonus)?S.scenarioHooks.fightBonus(S,m):0)+AB.moriaFight(S,m,fight.filter(x=>x.side!==m.side))));   // [06-p42] Paralizado no aporta Pelea
  const lead=()=>{const g=best('good'),e=best('evil');if(g!==e)return g>e?'good':'evil';const gF=F('good'),eF=F('evil');if(gF!==eF)return gF>eF?'good':'evil';return'tie'};
  if(S.scenarioHooks&&S.scenarioHooks.duelRrAny)for(const d of per){if(d.rr||!S.scenarioHooks.duelRrAny(S,d.m))continue;   // escenario [17-p45] (Last Stand): puede repetir cualquier dado de la tirada de Duelo, una vez cada uno
    if(S.decide('duelRrAny',{model:d.m,S,v:d.v},[false,true])){const o=d.v;d.v=S.rng.d6();d.rr=true;S.emit({e:'duelReroll',id:d.m.id,from:o,to:d.v},'17-p45')}}
  // [01-p90] Estandarte: una repetición por Duelo si el portaestandarte (en pie) está a 3" de un combatiente; después de ver los dados, antes del Poder
  for(const side of [other(S.priority),S.priority]){
    const bearer=S.models.some(x=>x.alive&&x.banner&&!x.prone&&x.side===side&&fight.some(f=>f.side===side&&G.dist(f.pos,x.pos)-f.r-x.r<=AB.bannerRange(S,x)+1e-9))||fight.some(f=>f.side===side&&AB.fiefBanner(S,f))||fight.some(f=>f.side===side&&TW.dolGuldur(S,f))||fight.some(f=>f.side===side&&AB.legionBanner(S,f))||fight.some(f=>f.side===side&&f.purseBanner)||fight.some(f=>f.side===side&&AB.srBanner(S,f))||fight.some(f=>f.side===side&&AB.trollCampfireBanner(S,f))||(S.scenarioHooks&&S.scenarioHooks.banner&&fight.some(f=>S.scenarioHooks.banner(S,f,side)));   // [02] Imrahil: en rango de estandarte
    if(!bearer)continue;const mine=per.filter(d=>d.m.side===side);if(!mine.length)continue;
    const ch=S.decide('bannerReroll',{side,S,per:mine},[null,...mine]);
    if(ch){const old=ch.v;ch.v=S.rng.d6();ch.rr=true;S.emit({e:'bannerReroll',side,old,now:ch.v},'01-p90')}}
  // Tambores de Moria [02-p165/p166]: un Tambor que suena a 18"/12" permite repetir un D6 si hay un Moria Goblin amigo; no acumulable con estandarte
  for(const side of [other(S.priority),S.priority]){if(per.some(d=>d.rr&&d.m.side===side))continue;if(!DR.duelReroll(S,side,fight))continue;const mine=per.filter(d=>d.m.side===side&&!d.rr);if(!mine.length)continue;
    const ch=S.decide('drumReroll',{side,S,per:mine},[null,...mine]);if(ch){const old=ch.v;ch.v=S.rng.d6();ch.rr=true;S.emit({e:'drumReroll',side,old,now:ch.v},'02-p165')}}
  // Host of the Dragon Emperor — Heroes of the Easterlings: cada Héroe Easterling del Combate puede repetir un D6 de la tirada de Duelo [16-p94]
  for(const h of fight.filter(m=>m.alive&&AB.easterlingDuelReroll(S,m))){const mine=per.filter(d=>d.m===h);if(!mine.length)continue;
    const ch=S.decide('heroDuelReroll',{hero:h,S,per:mine},[null,...mine]);
    if(ch){const old=ch.v;ch.v=S.rng.d6();S.emit({e:'heroDuelReroll',id:h.id,old,now:ch.v},'16-heroes-of-the-easterlings')}}
  // Breaking of the Fellowship — Galadriel's Locks [17-p96]: Gimli puede repetir todos los dados de una tirada de Duelo, tres veces por partida
  for(const h of fight.filter(m=>m.alive&&m.sr&&m.sr['Galadriels Locks']&&(m.locksLeft||0)>0)){const mine=per.filter(d=>d.m===h);if(!mine.length)continue;
    if(S.decide('galadrielsLocks',{hero:h,S,per:mine},[true,false])){h.locksLeft--;const old=mine.map(d=>d.v);for(const d of mine){d.v=S.rng.d6();d.rr=true}S.emit({e:'galadrielsLocks',id:h.id,old,now:mine.map(d=>d.v),left:h.locksLeft},'17-p96')}}
  // Cirith Ungol — Rivals for Power [17-p106]: Gorbag o Shagrat con menos bajas que el otro puede repetir un D6 de la tirada de Duelo
  {const gs=S.models.filter(x=>x.alive!==undefined&&/^(Gorbag|Shagrat)/i.test(x.name||'')&&S.bonus&&S.bonus[x.side]&&S.bonus[x.side].has('rivalsForPower')&&x.army&&require('./armybonus').has(S,x,'rivalsForPower'));
   if(gs.length===2){const gk=killsOf(S,gs.find(x=>/^Gorbag/i.test(x.name))),sk=killsOf(S,gs.find(x=>/^Shagrat/i.test(x.name)));
    for(const h of gs){if(!fight.includes(h)||!h.alive)continue;const mine=per.filter(d=>d.m===h);if(!mine.length)continue;const me=/^Gorbag/i.test(h.name)?gk:sk,ot=/^Gorbag/i.test(h.name)?sk:gk;if(!(me<ot))continue;
     const ch=S.decide('rivalsForPower',{hero:h,S,per:mine},[null,...mine]);if(ch){const old=ch.v;ch.v=S.rng.d6();ch.rr=true;S.emit({e:'rivalsForPower',id:h.id,old,now:ch.v},'17-p106')}}}}
  // Cirith Ungol — She is Always Hungry [17-p106]: tras alimentarse este turno, Shelob puede repetir cualquier cantidad de dados del Duelo
  for(const h of fight.filter(m=>m.alive&&m.fedTurn===S.turn&&/^Shelob/i.test(m.name||''))){const mine=per.filter(d=>d.m===h);if(!mine.length)continue;
    for(const d of mine){if(S.decide('alwaysHungry',{hero:h,S,die:d},[false,true])){const old=d.v;d.v=S.rng.d6();d.rr=true;S.emit({e:'alwaysHungry',id:h.id,old,now:d.v},'17-p106')}}}
  // Lord of the West [doc10-p61, doc02-p73]: puede repetir un solo D6 de su tirada de Duelo
  for(const h of fight.filter(m=>m.alive&&m.sr&&Object.keys(m.sr).some(k=>k.startsWith('Lord of the West')))){const mine=per.filter(d=>d.m===h);if(!mine.length)continue;
    const ch=S.decide('lordWestDuel',{hero:h,S,per:mine},[null,...mine]);
    if(ch){const old=ch.v;ch.v=S.rng.d6();S.emit({e:'lordWestDuel',id:h.id,old,now:ch.v},'doc10-p61')}}
  // Awesome Presence (Mûmak de Harad / Far Harad) [02-p198,p206]: los Haradrim y Mahûd amigos a 3" pueden repetir un D6 del Duelo (cada dado solo una vez)
  for(const b of S.models.filter(x=>x.alive&&x.sr&&x.sr['Awesome Presence']))for(const h of fight.filter(m=>m.alive&&m.side===b.side&&m!==b&&((m.kw||[]).includes('Haradrim')||(m.kw||[]).includes('Mahud')||(m.kw||[]).includes('Mahûd'))&&G.dist(m.pos,b.pos)-m.r-b.r<=3+1e-9)){const mine=per.filter(d=>d.m===h&&!d.rr);if(!mine.length)continue;
    const ch=S.decide('awesomePresence',{hero:h,beast:b,S,per:mine},[null,...mine]);
    if(ch){const old=ch.v;ch.v=S.rng.d6();ch.rr=true;S.emit({e:'awesomePresence',id:h.id,beast:b.id,old,now:ch.v},'02-p198')}}
  ABL.stoicStart(S,fight,(b,foes)=>{const from=foes.slice().sort((x,y)=>G.dist(x.pos,b.pos)-G.dist(y.pos,b.pos))[0];return backCands(S,b,from,1).length===0&&makeWayOptions(S,b,from).length===0});
  ABL.stoicDuel(S,fight,per);   // Brand [doc16-p54]
  ABL.prognostication(S,fight,per);   // Oin [doc10-p43]
  const raw0=per.map(d=>d.v);
  for(let guard=0;guard<40;guard++){
    const L=lead();const sides=L==='tie'?[other(S.priority),S.priority]:[other(L)];let bid=null;
    for(const side of sides){const opts=[null];
      for(const h of fight.filter(m=>m.alive&&m.side===side&&m.hero&&m.might>0)){
        const mine=per.filter(d=>d.m===h).sort((x,y)=>y.v-x.v)[0];if(!mine)continue;
        for(let k=1;k<=h.might&&mine.v+k<=6;k++){const keep=mine.v;mine.v+=k;const L2=lead();mine.v=keep;if(L2===side){opts.push({h,die:mine,k});break}}}
      if(opts.length>1){const ch=S.decide('mightDuel',{side,S,lead:L,per},opts);if(ch){bid=ch;break}}}
    if(!bid)break;bid.die.v+=bid.k;bid.h.might-=bid.k;S.emit({e:'might',id:bid.h.id,kind:'duelo',spent:bid.k,left:bid.h.might},'01-p67')}
  const g={best:best('good'),dice:per.filter(d=>d.m.side==='good').map(d=>d.v)},e={best:best('evil'),dice:per.filter(d=>d.m.side==='evil').map(d=>d.v)};
  const gF=F('good'),eF=F('evil');let w=lead();
  if(w==='tie'){const r=S.rng.d6();
    const nb=side=>fight.some(m=>m.side!==side&&m.sr&&m.sr['Bone-breaker']);   // Razgush: el enemigo no recibe bonus de arma elfica [doc16-p81]
    const ge=!nb('good')&&fight.some(m=>m.side==='good'&&m.weapon.elven&&!m.shielding),ee=!nb('evil')&&fight.some(m=>m.side==='evil'&&m.weapon.elven&&!m.shielding);   // [06-p40] quien se cubre no usa su arma élfica
    // [01-p45] 1-3 Malvados, 4-6 Buenos; [01-p86] arma élfica: Buenos ganan con 3-6, Malvados con 1-4; si ambos la usan, sin ventaja
    let goodMin=4;if(ge&&!ee)goodMin=3;else if(ee&&!ge)goodMin=5;
    w=r>=goodMin?'good':'evil';S.emit({e:'tieBreak',dice:r,goodMin},'01-p45')}
  S.emit({e:'duel',good:g,evil:e,gF,eF,winner:w,raw:raw0,fight:fight.map(m=>[m.id,fx(m).A*(m.shielding?2:1)])},'01-p44');return w}
// [01-p45] Retroceder 1" en línea recta alejándose del vencedor; no puede acabar en contacto con un enemigo ni solapar un modelo
function backCands(S,m,from,dist){let c=backCands0(S,m,from,dist,16);if(!c.length)c=backCands0(S,m,from,dist,1440);return c}   // [01-p45] cualquier dirección vale: si las 16 habituales no caben, se buscan todas (rejilla fina)
function backCands0(S,m,from,dist,NA){const cands=[];
  for(let i=0;i<NA;i++){const a=2*Math.PI*i/NA;const d={x:m.pos.x+dist*Math.cos(a),y:m.pos.y+dist*Math.sin(a)};
    if(Math.hypot(d.x-from.pos.x,d.y-from.pos.y)<=Math.hypot(m.pos.x-from.pos.x,m.pos.y-from.pos.y)+1e-9)continue;
    if((S.terrain||[]).some(f=>f.type==='obstacle'&&f.a&&f.b&&!f.gate&&TR.segIntersect&&TR.segIntersect(m.pos,d,f.a,f.b)))continue;   // [01-p45] Retroceder no sirve para cruzar Obstáculos
    let ok=true;if(S.board&&(d.x-m.r<-1e-9||d.y-m.r<-1e-9||d.x+m.r>S.board.w+1e-9||d.y+m.r>S.board.h+1e-9))continue;   // [06-p37] no se retrocede fuera del tablero
    for(const n of S.models){if(!n.alive||n===m)continue;const dd=Math.hypot(d.x-n.pos.x,d.y-n.pos.y);
      if(dd<m.r+n.r-1e-6){ok=false;break}if(n.side!==m.side&&dd<m.r+n.r+0.02){ok=false;break}}
    if(ok)cands.push(d)}
  return cands}
// [01-p47 + FAQ 06-038-014] Hacer sitio: un amigo libre se aparta <=1" lo mínimo para que el derrotado pueda retroceder; OPCIONAL; solo uno
// [01-p47] Hacer sitio no cruza Obstáculos ni sale del tablero
const wayStepOk=(S,f,nd)=>!(S.terrain||[]).some(t=>t.type==='obstacle'&&t.a&&t.b&&!t.gate&&TR.segIntersect(f.pos,nd,t.a,t.b))&&!(S.board&&(nd.x-f.r<-1e-9||nd.y-f.r<-1e-9||nd.x+f.r>S.board.w+1e-9||nd.y+f.r>S.board.h+1e-9));
function makeWayOptions(S,m,from){const opts=[];
  for(const f of alive(S,m.side)){if(f===m||isEngaged(S,f)||G.dist(f.pos,m.pos)>f.r+m.r+1.5)continue;
    let best=null;
    for(const dist of [0.25,0.5,0.75,1])for(let i=0;i<16&&!best;i++){const a=2*Math.PI*i/16;const nd={x:f.pos.x+dist*Math.cos(a),y:f.pos.y+dist*Math.sin(a)};
      let ok=wayStepOk(S,f,nd);for(const n of S.models){if(!n.alive||n===f)continue;const dd=Math.hypot(nd.x-n.pos.x,nd.y-n.pos.y);
        if(dd<f.r+n.r-1e-6||(n.side!==f.side&&dd<f.r+n.r+0.02)){ok=false;break}}
      if(!ok)continue;const old=f.pos;f.pos=nd;const can=backCands(S,m,from,1).length>0;f.pos=old;
      if(can)best={model:f,dest:nd}}
    if(best)opts.push(best)}
  return opts}
// Phalanx [16-p72]: un modelo Easterling a pie con Falange que pierde el Duelo puede hacer que hasta DOS modelos más con Falange le Hagan Sitio.
// Se busca un primer modelo con Falange que se aparte (aunque solo no baste) y un segundo que complete el hueco.
function makeWayPairs(S,m,from){if(!(m.sr&&m.sr.Phalanx)||m.cav)return[];const out=[];
  for(const f of alive(S,m.side)){if(f===m||!(f.sr&&f.sr.Phalanx)||isEngaged(S,f)||G.dist(f.pos,m.pos)>f.r+m.r+1.5)continue;
    for(const dist of [0.25,0.5,0.75,1])for(let i=0;i<16;i++){const a=2*Math.PI*i/16;const nd={x:f.pos.x+dist*Math.cos(a),y:f.pos.y+dist*Math.sin(a)};
      let ok=wayStepOk(S,f,nd);for(const n of S.models){if(!n.alive||n===f)continue;const dd=Math.hypot(nd.x-n.pos.x,nd.y-n.pos.y);if(dd<f.r+n.r-1e-6||(n.side!==f.side&&dd<f.r+n.r+0.02)){ok=false;break}}
      if(!ok)continue;const old=f.pos;f.pos=nd;
      const second=makeWayOptions(S,m,from).find(o=>o.model!==f&&o.model.sr&&o.model.sr.Phalanx);f.pos=old;
      if(second)out.push({first:{model:f,dest:nd},second})}}
  return out}
function wouldBeTrapped(S,b){const foes=engagedWith(S,b);if(!foes.length)return false;
  const from=foes.slice().sort((x,y)=>G.dist(x.pos,b.pos)-G.dist(y.pos,b.pos))[0];return backCands(S,b,from,1).length===0&&makeWayOptions(S,b,from).length===0&&makeWayPairs(S,b,from).length===0}
function backAway(S,m,from,D=1){ // devuelve la distancia retrocedida (<D => Atrapado) [01-p46]
  let c=backCands(S,m,from,D);
  if(!c.length&&D===1){const mw=makeWayOptions(S,m,from);
    if(mw.length){const ch=S.decide('makeWay',{model:m,S},[null,...mw]);
      if(ch){ch.model.pos=ch.dest;S.emit({e:'makeWay',id:ch.model.id,for:m.id},'01-p47');c=backCands(S,m,from,1)}}
    if(!c.length){const pr=makeWayPairs(S,m,from);if(pr.length){const ch=S.decide('makeWay2',{model:m,S},[null,...pr]);   // Falange [16-p72]: dos modelos
      if(ch){for(const x of [ch.first,ch.second]){x.model.pos=x.dest;S.emit({e:'makeWay',id:x.model.id,for:m.id,phalanx:true},'doc16-p72')}c=backCands(S,m,from,1)}}}}
  let dist=D;
  if(!c.length)for(const f of [0.75,0.5,0.25,0.1]){c=backCands(S,m,from,D*f);if(c.length){dist=D*f;break}}
  if(!c.length)return 0;
  const d=S.decide('backAwayDir',{model:m,S},c);m.pos={x:d.x,y:d.y};S.emit({e:'backAway',id:m.id,dist,want:D},'01-p45');return dist}
// cruzar la barrera tras matar al defensor: como un 2-5 en Saltar, si hay sitio [01-p51]
function crossBarrier(S,m,f){const L=Math.hypot(f.b.x-f.a.x,f.b.y-f.a.y)||1,c=BR.closest(m.pos,f.a,f.b);
  const nx=(c.x-m.pos.x),ny=(c.y-m.pos.y),d=Math.hypot(nx,ny)||1;const t={x:c.x+nx/d*(m.r+0.02),y:c.y+ny/d*(m.r+0.02)};
  for(const n of S.models){if(!n.alive||n===m)continue;if(Math.hypot(t.x-n.pos.x,t.y-n.pos.y)<m.r+n.r-1e-6)return false}
  m.pos=t;S.emit({e:'crossBarrier',id:m.id},'01-p51');return true}
function resolveBarrier(S,fight){
  const B=fight.barrier,defs=fight.filter(m=>m.side===B.defSide),atts=fight.filter(m=>m.side!==B.defSide);
  if(defs.every(m=>!m.alive)){for(const a of atts)if(a.alive)crossBarrier(S,a,B.f);return}
  const w=duelRoll(S,fight);
  const strikers=fight.filter(m=>m.alive&&m.side===w),victims=fight.filter(m=>m.alive&&m.side!==w);
  S.deferThrown=new Set();
  for(const wm of strikers){if(wm.inert)continue;
    for(let a=0;a<fx(wm).A;a++){const live=victims.filter(l=>l.alive);if(!live.length)break;
      const tgt=S.decide('strikeTarget',{model:wm,S},live);
      S.emit({e:'barrierStrike',id:wm.id,target:tgt.id,attackerWon:w!==B.defSide},'01-p49');
      strikeAttack(S,wm,tgt,1,w!==B.defSide?BR.itw(B.f):0)}} // [01-p49] el atacante que gana necesita "En medio" por Golpe
  const dt=S.deferThrown;S.deferThrown=null;for(const c of dt)if(c.alive&&c.cav)thrownRider(S,c);
  // [01-p49] los Golpes van antes de retroceder; si el defensor no cae, el atacante retrocede siempre
  if(defs.some(d=>d.alive)){for(const a of atts.filter(x=>x.alive)){const from=defs.filter(d=>d.alive)[0];backAway(S,a,from);
      if(B.f.elevated&&B.f.h>(a.height||1)&&a.alive)TR.fallDamage(S,a,B.f.h,fallHit);   // [01-p52] si habría necesitado Trepar, el atacante vencido cae
      if(BR.defends(S,a,from)){const dx=a.pos.x-from.pos.x,dy=a.pos.y-from.pos.y,L=Math.hypot(dx,dy)||1;a.pos={x:a.pos.x+dx/L*0.15,y:a.pos.y+dy/L*0.15}}}}
  else for(const a of atts.filter(x=>x.alive))crossBarrier(S,a,B.f)}
const ST=require('./stairs');const FT=require('./fortress');const FTD={rollToWound:(...a)=>rollToWound(...a),inflictWound:(...a)=>inflictWound(...a),fallDamage:(S,m,drop)=>TR.fallDamage(S,m,drop,fallHit),fx:m=>fx(m),isEngaged:(S,m)=>isEngaged(S,m)};
function resolveFight(S,fight){ABL.fightStart(S,fight);const sn=[];
  for(const r of fight)if(r.alive&&r.sr&&r.sr["At 'em Lads!"]&&fight.some(x=>x.side!==r.side&&(x.kw||[]).includes('Hobbit'))){sn.push([r,r.P.F,r.P.A]);r.P.F=Math.min(10,r.P.F+1);S.emit({e:'atEmLads',id:r.id},'02-p117')}   // Ruffian: +1 Pelea contra Hobbits
  for(const w of fight)if(w.alive&&w.sr&&w.sr['When he Sneaks']){const fo=fight.filter(x=>x.side!==w.side);   // Worm [02-p213]: solo lo ven aquellos con quienes combate -> F4 y A3
    if(!S.models.some(x=>x.alive&&x.side!==w.side&&!fo.includes(x)&&!x.inert&&hasLOS(S,x,w))){sn.push([w,w.P.F,w.P.A]);w.P.F=Math.max(w.P.F,4);w.P.A=Math.max(w.P.A,3);S.emit({e:'sneaks',id:w.id},'02-p213')}}
  try{return resolveFightX(S,fight)}finally{for(const [w,f,a] of sn){w.P.F=f;w.P.A=a}ABL.fightEnd(S,fight);for(const l of S.ladders||[])for(const c of l.climbers.slice())if(fight.includes(c)&&c.alive&&c.side!==S.fightWinner)FT.ladderFall(S,l,c,FTD)}}
function resolveFightX(S,fight){for(const f of fight)f.fightTurn=S.turn;for(const f of fight)if(f.sr&&f.sr['Will of Evil']&&fight.some(x=>x.side!==f.side&&x.ringWorn))f.woeRingTurn=S.turn;   // [01-p108] Voluntad del Mal: no pierde Voluntad si combate contra el portador del Anillo (aunque sea Combate múltiple)
  
  for(const m of fight)if(m.sr&&m.sr['Axes of the Dwarves!']){m.w2h=m.w2h||m.weapon;const two=S.decide('gimliAxes',{model:m,S},[true,false]);   // al inicio de cada Lucha: un hacha en cada mano (3 Ataques) o el hacha a dos manos [02-p17]
    if(two){m.weapon=Object.assign({},m.w2h,{grip:'single',kind:'axe',master:false});m.bmA=1}else{m.weapon=m.w2h;m.bmA=0}
    S.emit({e:'gimliAxes',id:m.id,two},'02-p17')}
  for(const m of fight)if(m.weapon&&m.weapon.kind==='glaive'&&m.weapon.elven&&!m.cav){m.gl0=m.gl0||m.weapon;const hh=S.decide('glaiveMode',{model:m,S},[false,true]);m.weapon=Object.assign({},m.gl0,{grip:hh?'hh':'single'});S.emit({e:'glaiveMode',id:m.id,hh},'doc10-p75')}   // Glaive élfica [doc10-p75]: lanza (apoya), espada a mano y media, o Escudarse (sin Golpes si gana)
  for(const m of fight)if(m.sr&&(m.sr['King’s Guard']||m.sr["King's Guard"])&&/^Palace Guard/i.test(m.name||'')){m.kgF=S.models.some(x=>x.alive&&x.side===m.side&&/^Thranduil/i.test(x.name||'')&&G.dist(x.pos,m.pos)-x.r-m.r<=3+1e-9)?1:0}   // a 3" de Thranduil: +1 Pelea
  // Auras de héroes [02]: Pride of Dol Amroth (+1 Pelea a 3" de Imrahil), Riders of Eorl (+1 Ataque a 6" de Eorl), The Lord of Lossarnach (Forlong: Axemen a 6" repiten 1 para herir)
  for(const m of fight){const near=(re,r)=>S.models.some(x=>x.alive&&x.side===m.side&&re.test(x.name||'')&&G.dist(x.pos,m.pos)-x.r-m.r<=r+1e-9);
    if(m.sr&&m.sr['Pride of Dol Amroth'])m.kgF=near(/^Prince Imrahil/i,3)?1:0;
    m.auraA=(m.sr&&m.sr['Riders of Eorl']&&near(/^Eorl the Young/i,6))?1:0;
    m.rr1Aura=!!(/^Axeman of Lossarnach/i.test(m.name||'')&&near(/^Forlong/i,6))}
  // Cirith Ungol — She Hungers for Sweeter Meats [17-p106]: Shelob +1 Ataque contra Hombres, Elfos, Enanos y Hobbits
  for(const m of fight)if(m.alive&&/^Shelob/i.test(m.name||'')&&AB.has(S,m,'shelobSweeter')){const sweet=fight.some(x=>x.alive&&x.side!==m.side&&['Man','Elf','Dwarf','Hobbit'].some(k=>(x.kw||[]).includes(k)));m.auraA=Math.max(m.auraA||0,sweet?1:0)}
  // Gorbag — Orcish Brawler [02]: en inferioridad numérica (sin contar apoyos) +1 Pelea y +1 Ataque
  for(const m of fight)if(m.alive&&m.sr&&m.sr['Orcish Brawler']){const mine=fight.filter(x=>x.alive&&x.side===m.side&&!x.supporter).length,foes=fight.filter(x=>x.alive&&x.side!==m.side&&!x.supporter).length;m.kgF=foes>mine?1:0;m.auraA=Math.max(m.auraA||0,foes>mine?1:0)}
  for(const td of fight.filter(x=>x.alive&&x.sr&&x.sr['Seeping Decay'])){for(const n of S.models.filter(x=>x.alive&&x!==td&&!(x.kw||[]).includes('Spirit')&&G.touching(td,x))){const parts=(n.cav&&n.mount)?['rider','mount']:['body'];for(const pt of parts){const r=S.rng.d6();S.emit({e:'seepingDecay',id:td.id,target:n.id,dice:r,part:pt},'02-habilidad');if(r===6){if(pt==='mount')hurt(S,n,'mount','Seeping Decay');else inflictWound(S,n,'decaimiento',td)}}}}
  for(const k of fight.filter(x=>x.alive&&x.sr&&x.sr['Essence Leech']&&x.will>0&&x.essTurn!==S.turn)){k.essTurn=S.turn;const c=S.decide('essenceBoost',{model:k,S},[null,'F','S','A']);if(c){k.will--;k.P[c]++;k.essBoost=c;S.emit({e:'essenceBoost',id:k.id,stat:c},'02-habilidad')}}   // Khamûl: gasta 1 Voluntad: +1 Pelea/Fuerza/Ataques el resto de la fase
  for(const k of fight.filter(x=>x.alive&&x.sr&&x.sr['Combat Mimicry']&&x.will>0&&x.mimTurn!==S.turn)){const foes=fight.filter(f=>f.alive&&f.side!==k.side);if(!foes.length)continue;k.mimTurn=S.turn;   // Caballero de Umbar: gasta 1 Voluntad y copia Pelea/Fuerza/Ataques del oponente
    const sets=[null,['F'],['S'],['A'],['F','S'],['F','A'],['S','A'],['F','S','A']];const c=S.decide('combatMimicry',{model:k,S,foes},sets);if(!c)continue;
    const opp=foes.reduce((x,y)=>(fx(y).F>fx(x).F?y:x),foes[0]),o=fx(opp);k.will--;k.mimSave={F:k.P.F,S:k.P.S,A:k.P.A};for(const st of c)k.P[st]=o[st];S.emit({e:'combatMimicry',id:k.id,stats:c,from:opp.id},'02-habilidad')}
  // Shade — Chill Aura [02-p113]: al inicio del Combate puede gastar 1 de Voluntad; enemigos a 6" -1 al Duelo
  for(const m of fight)m.chill=0;
  for(const sh of S.models.filter(x=>x.alive&&x.sr&&x.sr['Chill Aura']&&x.will>0&&fight.includes(x))){if(!S.decide('chillAura',{model:sh,S},[true,false]))continue;sh.will--;S.emit({e:'chillAura',id:sh.id,left:sh.will},'02-habilidad');
    for(const f of fight)if(f.side!==sh.side&&G.dist(f.pos,sh.pos)-f.r-sh.r<=6+1e-9)f.chill=(f.chill||0)+1}
  for(const m of fight)if(m.sr&&m.sr['Loyal to the Captains'])m.kgF=S.models.some(x=>x.alive&&x.side===m.side&&/^(Boromir|Faramir)/i.test(x.name||'')&&G.dist(x.pos,m.pos)-x.r-m.r<=6+1e-9)?1:0;   // Osgiliath Veteran [02-p47]: +1 Pelea a 6" de Boromir o Faramir
  for(const m of fight)if(m.sr&&m.sr['Blade Mistress'])m.bmA=Math.max(0,engagedWith(S,m).length-1);
  for(const m of fight)if(m.sr&&m.sr.Bladelord){const inf=(m.kw||[]).includes('Infantry')&&!m.cav;m.bmA=(inf?1:0)+Math.max(0,engagedWith(S,m).length-1)}   // Bladelord (Thranduil) [doc10-p72]: con Infantería +1 Ataque y +1 por cada enemigo trabado tras el primero
  S.curFight=fight;   // para reglas de legión que miran el Combate (superioridad numérica, Animosity) [14-p100]
  if(fight.every(m=>!m.alive))return;
  if(fight.barrier)return resolveBarrier(S,fight);
  // Carga Devastadora (Jinete de Cabra de las Colinas de Hierro) [doc10-p30]: al cargar contra modelos de tamaño Hombre o menor, D6 por cada uno; 5+ Derribado
  for(const m of fight)if(m.alive&&m.charged&&m.sr&&m.sr['Devastating Charge']&&m.dcTurn!==S.turn){m.dcTurn=S.turn;for(const f of fight.filter(x=>x.alive&&x.side!==m.side&&!isMonster(x)&&!x.prone&&engagedWith(S,m).includes(x))){const r=S.rng.d6();S.emit({e:'devastatingCharge',id:m.id,target:f.id,dice:r,ok:r>=5},'doc10-p30');if(r>=5&&knockProne(S,f))S.emit({e:'knockedToGround',id:f.id},'doc10-p30')}}
  // [01-p92] Escudo: declarar "Cubrirse" antes de tirar; todos los amigos del Combate deben tener escudo y cubrirse; la Caballería no puede
  const shieldOK={};for(const side of ['good','evil']){const mine=fight.filter(m=>m.side===side&&m.alive);
    for(const m of mine){m.shielding=false}
    shieldOK[side]=mine.length&&mine.every(m=>(m.weapon.shield||m.twinParry||(m.sr&&m.sr['Shield of Blades'])||(m.weapon.kind==='glaive'&&m.weapon.elven)||(m.sr&&(m.sr['Caras Galadhon Fighting Style']||(m.sr['Wood Elf spear']&&m.weapon.kind==='spear')))||(m.sr&&m.sr["The Emperor's Glaive"]))&&!m.cav&&!m.transfixed&&!m.paralysed)&&!fight.some(m=>m.side===side&&m.supporter)}
  // [01-p84/p88] antes del Duelo: modo de arma a una mano y media, y Golpe Especial
  const SS={axe:'piercing',pick:'piercing',hammer:'bash',mace:'bash',maul:'bash',club:'stun',staff:'stun',dagger:'fs',sword:'fs',flail:'whirl',scourge:'whirl',whip:'whirl'};
  for(const m of fight)m.blinded=fight.some(o=>o.alive&&o.side!==m.side&&o.sr&&o.sr['Blinding Swarm']&&engagedWith(S,m).includes(o));
  for(const m of fight){m.sstrike=null;m.fDelta=0;m.fOverride=null;m.wonFight=false;m.useOneHand=false;m.defDrop=0;m.defMod=0;
    m.kaA=0;if(m.sr&&m.sr["The King's Axeman"]&&m.kw&&m.kw.includes('Infantry')&&m.alive){   // Dwalin [doc10]: al inicio de cada Combate, hacha en cada mano (4 Ataques) o hacha a dos manos
      const dual=S.decide('kingsAxeman',{model:m,S},[true,false]);m.weapon=Object.assign({},m.weapon,{grip:dual?'one':'two'});if(dual)m.kaA=Math.max(0,4-m.P.A);S.emit({e:'kingsAxeman',id:m.id,dual},'doc10-dwalin')}
    if(m.sr&&m.sr['Axe of Lossarnach']&&m.alive){const as=S.decide('axeLossarnach',{model:m,S},['axe','spear']);m.weapon=Object.assign({},m.weapon,as==='axe'?{kind:'axe',grip:'two'}:{kind:'spear',grip:'single'});S.emit({e:'axeLossarnach',id:m.id,as},'02-p41')}   // Hacha de Lossarnach: lanza o hacha a dos manos
    if(m.sr&&m.sr['Boar spear']&&m.alive&&!m.cav){const as=S.decide('boarSpear',{model:m,S},['spear','axe']);m.weapon=Object.assign({},m.weapon,as==='axe'?{kind:'axe',grip:'two'}:{kind:'spear',grip:'single'});S.emit({e:'boarSpear',id:m.id,as},'doc10-p12')}   // Boar spear (Bifur): lanza o hacha a dos manos
    m.furyDelta=0;m.furyRr=false;if(m.sr&&m.sr['Dwarven Fury']&&m.alive&&S.decide('dwarvenFury',{model:m,S},[false,true])){const d=Math.ceil(S.rng.d6()/2);m.furyDelta=d;m.furyRr=true;S.emit({e:'dwarvenFury',id:m.id,dice:d},'doc10-p22')}   // Furia Enana: -D3 Fuerza de Combate y repite Herir fallidos
    m.twinParry=false;if(m.sr&&m.sr['Twin Elven Blades']&&m.alive&&!m.cav){   // [doc10-p65]: a pie, tres modos de combatir
      const mode=S.decide('twinBlades',{model:m,S},['two','single','parry']);m.twinMode=mode;
      if(mode==='two')m.kaA=1;else if(mode==='single')m.weapon=Object.assign({},m.weapon,{grip:'two'});else m.twinParry=true;
      S.emit({e:'twinBlades',id:m.id,mode},'doc10-p65')}
    if(m.weapon.grip==='hh')m.useOneHand=S.decide('weaponMode',{model:m,S},[false,true]); // [01-p84] decide al empezar si lo usa a una o dos manos (true = una mano)
    if(m.weapon.grip==='hh'&&!m.useOneHand&&m.weapon.shield)m.defMod=-1;} // [01-p92] Engorroso: mano y media a dos manos con escudo pierde el +1 de Defensa
  // [01-p84] quien usa un arma a dos manos no puede usar el escudo a la vez: no puede Cubrirse (el resto de excepciones del motor no dependen del escudo)
  const shieldBlocked=m=>m.weapon.shield&&(m.weapon.grip==='two'||(m.weapon.grip==='hh'&&!m.useOneHand))&&!(m.twinParry||(m.sr&&(m.sr['Shield of Blades']||m.sr['Caras Galadhon Fighting Style']||m.sr["The Emperor's Glaive"]))||(m.weapon.kind==='glaive'&&m.weapon.elven));
  // [06-p1] Orden de declaración: primero quien tiene Prioridad (puede pasar), luego el rival (que responde sabiendo lo declarado); el Escudo cuenta como Golpe Especial.
  // Lo declarado no se puede cambiar. Acaba cuando ambos pasan seguidos.
  {const declared=new Set(),shieldDone={};let passes=0,turn=S.priority,guard=0;
   const optsFor=m=>{if(!m.alive||m.inert||m.weapon.unarmed||(m.sr&&m.sr['Blades of the Dead']))return null;
     const k=SS[m.weapon.kind],extraBash=!!(m.sr&&(m.sr.Beefy||m.sr['The Hammerhand']||m.sr['Sword-mace']||m.sr['Pick-hammer']));   // Beefy (Bombur) [doc10] / The Hammerhand (Helm) [doc15]: Golpe Especial Machacar como con maza
     const glaive=!!(m.sr&&m.sr["The Emperor's Glaive"]),mattock=!!(m.sr&&m.sr.Mattock);if(!k&&!extraBash&&!glaive&&!mattock)return null;const foes=fight.filter(x=>x.side!==m.side);let o=[null];const supF=supportCandidates(S,fight).filter(u=>u.side!==m.side).map(u=>fx(u).F);
     if(k==='fs'){const oF=Math.max(...foes.map(x=>fx(x).F),...supF),mF=fx(m).F;o.push(mF>=oF||(m.sr&&m.sr['Herugrim'])?'feint':'stab')}else if(k)o.push(k);
     if(!k&&glaive){const oF=Math.max(...foes.map(x=>fx(x).F),...supF);if(fx(m).F>=oF)o.push('feint')}   // [16-p72] Glaive: élfica, puede usar Finta
     if(mattock){for(const x of ['bash','piercing'])if(!o.includes(x))o.push(x)}   // Mattock [10-p29]: Machacar o Perforar
     if(extraBash&&k!=='bash')o.push('bash');return o};
   while(passes<2&&guard++<20){let did=false;
     if(shieldOK[turn]&&!shieldDone[turn]&&!fight.some(m=>m.side===turn&&m.alive&&shieldBlocked(m))){const go=S.decide('shielding',{side:turn,S,fight,seenOpp:[...declared].some(m=>m.side!==turn)||!!shieldDone[other(turn)]},[false,true]);
       if(go){shieldDone[turn]=true;did=true;for(const m of fight.filter(m=>m.side===turn&&m.alive))m.shielding=true;S.emit({e:'shielding',side:turn},'01-p92')}}
     for(const m of fight){if(m.side!==turn||declared.has(m))continue;if(S.scenarioHooks&&S.scenarioHooks.noSpecialStrike&&S.scenarioHooks.noSpecialStrike(S,m))continue;const opts=optsFor(m);if(!opts)continue;
       const ch=S.decide('specialStrike',{model:m,S,fight,seenOpp:[...declared].some(x=>x.side!==turn)||!!shieldDone[other(turn)]},opts);if(!ch)continue;
       declared.add(m);did=true;m.sstrike=ch;S.emit({e:'specialStrike',id:m.id,kind:ch},'01-p88');
       if(ch==='feint'){m.fDelta=Math.ceil(S.rng.d6()/2)} // F - D3 [01-p88]
       if(ch==='whirl'&&!(m.sr&&m.sr['Stone Flail']))m.fOverride=1}   // Azog no reduce su Lucha al usar Remolino [doc10-p93]
     passes=did?0:passes+1;turn=other(turn)}}
  RG.fightSetup(S,fight);
  for(const m of fight)m.extraA=cavBonus(S,m)?1:0; // [01-p63] Ataque adicional
  for(const m of fight)m.lotwWound=!!(m.alive&&m.sr&&Object.keys(m.sr).some(k=>k.startsWith('Lord of the West')));   // Lord of the West [doc10-p61]: repetición de un D6 al Herir en este Combate
  for(const m of fight){m.knA=0;if(m.alive&&m.sr&&Object.keys(m.sr).some(k=>k.startsWith('Knife Fighters')))m.knA=Math.min(3,Math.max(0,engagedWith(S,m).length-1))}   // Knife Fighters [doc10-p75]: +1 Ataque por enemigo trabado además del primero (máx. 3), fijado al inicio del combate
  const SP=findSupport(S,fight);
  const allF=fight.concat(SP.sup||[]),touch0=new Map(allF.map(m=>[m,new Set(allF.filter(x=>x!==m&&G.touching(m,x)))]));/* contactos al empezar (antes de retroceder): Berserker Blade [02-p180] */const sups=SP.sup.filter(u=>!fight.some(f=>f.shielding&&SP.supported.get(f)&&SP.supported.get(f).includes(u))); // [01-p92] no apoyan a quien se cubre
  for(const u of sups){u.supporter=true;u.supportedTurn=true}
  // Lingering Cold (Tom) [doc10-p127]: antes del Duelo gasta 1 de Voluntad para reducir a la mitad la Lucha de un enemigo en contacto de peana
  for(const tm of fight){if(!(tm.alive&&tm.sr&&tm.sr['Lingering Cold']&&tm.will>0))continue;const foes=engagedWith(S,tm).filter(f=>f.alive&&G.touching(tm,f)&&fight.includes(f));if(!foes.length)continue;
    const tg=S.decide('lingeringCold',{model:tm,S},[null,...foes]);if(!tg)continue;tm.will--;tg.lcHalf=true;S.emit({e:'lingeringCold',id:tm.id,target:tg.id,left:tm.will},'doc10-p127')}
  // Horn of Gondor (Boromir) [02-p16]: al inicio de la Lucha, si está superado 2 a 1 o más, el enemigo de mayor Valor hace una prueba de Valor; si falla, Boromir gana la Lucha automáticamente
  let hornWin=null;
  for(const bm of fight){if(!(bm.alive&&bm.sr&&bm.sr['Horn of Gondor']&&!bm.paralysed))continue;
    const mine=fight.filter(x=>x.alive&&x.side===bm.side&&!x.supporter).length,foes=fight.filter(x=>x.alive&&x.side!==bm.side&&!x.supporter);
    if(!foes.length||foes.length<2*mine)continue;
    if(!S.decide('hornOfGondor',{model:bm,S,foes},[true,false]))continue;
    const top=foes.reduce((x,y)=>(y.P.C>x.P.C?y:x),foes[0]);S.emit({e:'hornOfGondor',id:bm.id,target:top.id},'02-p16');
    if(!courageTest(S,top,'Horn of Gondor')){hornWin=bm.side;S.emit({e:'hornOfGondorWin',id:bm.id},'02-p16')}
    break}
  willMen(S);for(const f of fight.concat(sups)){f.ssPen=0;f.fsPlus=0}   // Vault Wardens [02-p108]: Spear & Shield -1 al Duelo salvo apoyado por un Foe Spear; Foe Spear +1 Herir a Monstruos al apoyar a un Iron Shield
  for(const f of fight)if(f.sr&&f.sr['Spear & Shield']){const su=SP.supported.get(f)||[];if(!su.some(u=>u.sr&&u.sr['Foe Spear']))f.ssPen=1;for(const u of su)if(u.sr&&u.sr['Foe Spear'])u.fsPlus=1}
  let w=hornWin||duelRoll(S,fight.concat(sups));for(const u of sups)u.supporter=false;for(const m of fight)m.lcHalf=false;
  const tomF=fight.find(m=>m.alive&&m.sr&&(m.sr['Tom is Master']||m.sr['River-daughter']));if(tomF&&w!==tomF.side){w=tomF.side;S.emit({e:'tomMaster',id:tomF.id},'02-p112')}   // Tom Bombadil: su bando gana automáticamente y nadie hace Golpes
  S.fightWinner=w;const winners=fight.filter(m=>m.side===w&&m.alive),losers=fight.filter(m=>m.side!==w&&m.alive);
  const supWin=sups.filter(u=>u.side===w&&u.alive);
  for(const m of winners)m.wonFight=true;for(const m of losers)m.lostTurn=S.turn;   // Armour of the Sundered Land [02-p143]
  if(S.scenarioHooks&&S.scenarioHooks.afterDuel)S.scenarioHooks.afterDuel(S,winners,w);
  for(const m of losers)if(m.sstrike==='piercing'){m.defDrop=Math.ceil(S.rng.d6()/2);S.emit({e:'pierceLost',id:m.id,drop:m.defDrop},'01-p88')} // pierde: su Defensa baja D3
  // [01-p78] un Monstruo vencedor puede usar un Ataque de Poder Brutal (se elige antes de Retroceder); Lanzar y Empujar terminan el combate; Desgarrar sustituye a los Golpes
  // [01-p77] con dos o más Monstruos del mismo bando en el Combate, el jugador NOMBRA cuál usa primero su Ataque Brutal (popup 'brutalFirst'), y así sucesivamente
  let bpool=winners.filter(x=>x.alive&&isMonster(x)&&brutalOptions(S,x,losers).length>1);const border=[];
  while(bpool.length>1){let f=S.decide('brutalFirst',{S},bpool.slice());f=f&&f.v!==undefined?f.v:f;if(!bpool.includes(f))f=bpool[0];border.push(f);bpool=bpool.filter(x=>x!==f)}
  border.push(...bpool);
  for(const mon of border){if(!mon.alive)continue;const o=brutalOptions(S,mon,losers);if(o.length<2)continue;
    const ch=S.decide('brutal',{model:mon,S},o);if(!ch)continue;
    if(ch.type==='rend'||ch.type==='crush'){mon.rendNow=ch;continue}
    // [01-p77] el primer Monstruo resuelve su Ataque Brutal antes que el siguiente: un Desgarrar ya nominado se resuelve ahora (Lanzar/Empujar acaban el combate), y el segundo solo actúa si la oportunidad sigue (su objetivo vivo)
    for(const pm of border.filter(x=>x!==mon&&x.alive&&isMonster(x)&&x.rendNow)){brutal(S,pm,losers,pm.rendNow);pm.rendNow=null;pm.brutalDone=true}
    if(ch.target&&!ch.target.alive)continue;
    brutal(S,mon,losers,ch);return}
  // Perdedores retroceden [01-p45]; si no retroceden 1" completo: Atrapados [01-p46]; un Tumbado siempre cuenta como Atrapado [01-p46]
  const trapped=new Set();
  const wbBack=(S2,l,from)=>{ // [01-p82] Una Bestia nunca retrocede salvo ante otra Bestia (retrocede la menor)
    if(l.sr&&l.sr['Immovable Object'])return true;   // Objeto Inamovible [doc10-p129]: Smaug nunca retrocede ni es Atrapado
    if(!l.warBeast)return false;if(l.warBeast.chariot)return l.warBeast.chariot==='ih';   // [doc10-p33] el Carro de las Colinas de Hierro que pierde no retrocede ni es Atrapado; el Khandish no tiene esa regla
    if(!(from&&from.warBeast&&!from.warBeast.chariot))return true;
    // [01-p82] Bestia contra Bestia: retrocede la menor de las dos; igual tamaño: D6, 1-3 la del Mal, 4+ la del Bien
    const ra=l.r,rb=from.r;let small=ra<rb-1e-9?l:rb<ra-1e-9?from:null;
    if(!small){const d=S.rng.d6();small=(d<=3)===(l.side==='evil')?l:from;S.emit({e:'beastSizeRoll',dice:d},'01-p82')}
    if(small===l)return false;   // la perdedora es la menor: retrocede como siempre
    if(from.alive)backAway(S,from,l);return true};   // la ganadora es la menor: es ella quien retrocede
  if(S.scenarioHooks&&S.scenarioHooks.retreatInstead)for(let i=losers.length-1;i>=0;i--){const l=losers[i],r=l.alive?S.scenarioHooks.retreatInstead(S,l,winners):null;   // Weathertop [17-p24]: el perdedor retrocede D6" en línea recta en lugar de retroceder 1" y no recibe Golpes
    if(r&&r.by&&r.D>0){S.emit({e:'brandRetreat',id:l.id,from:r.by.id,dist:r.D},'17-p24');backAway(S,l,r.by,r.D);losers.splice(i,1)}}
  for(const l of losers){if(!l.alive||l.prone||(l.warBeast&&l.warBeast.chariot!=='khandish')||(l.sr&&l.sr['Immovable Object']))continue;const fr=winners.slice().sort((a,b)=>G.gap(l,a)-G.gap(l,b))[0];   // Escaleras [01-p122]: perder en una escalera y retroceder hacia abajo: D6, 1-3 resbala y queda Tumbado, antes de los Golpes
    if(ST.downBack(S,l,fr)){const r=S.rng.d6();S.emit({e:'stairSlip',id:l.id,dice:r,slip:r<=3},'01-p122');if(r<=3)knockProne(S,l)}}
  for(const l of losers){const from=winners.slice().sort((a,b)=>G.gap(l,a)-G.gap(l,b))[0];if(!from)continue;   // sin ganadores vivos nadie empuja: no hay Retroceso
    if(wbBack(S,l,from))continue;   // nunca Atrapada; sus oponentes retroceden en su lugar
    const d=backAway(S,l,from);if(d<1-1e-9&&!(l.sr&&l.sr['Preternatural Agility']&&!l.prone))trapped.add(l);if(l.prone||l.trapByTrap)trapped.add(l)}   // Hâsharin/Dalamyr [02-p197,p209]: nunca Atrapados en pie
  for(const l of losers){if(l.alive&&l.warBeast&&!l.warBeast.chariot)for(const w of winners){if(w.alive&&!(w.warBeast&&!w.warBeast.chariot)&&!(w.warBeast&&w.warBeast.chariot==='ih'))backAway(S,w,l)}
    else if(l.alive&&l.sr&&l.sr['Immovable Object'])for(const w of winners){if(w.alive)backAway(S,w,l)}}   // Objeto Inamovible: sus oponentes retroceden aunque ganen [doc10-p129]   // [01-p82] los oponentes retroceden en su lugar
  // [01-p82] Fuerza Irresistible: si la Bestia acabó el pisotón en contacto y gana, todos los enemigos (Monstruos de Fuerza <= la suya) quedan Tumbados
  for(const wm of winners){if(wm.alive&&wm.warBeast&&!wm.warBeast.chariot&&wm.trampled)for(const l of losers){if(l.alive&&!l.prone&&(!isMonster(l)||l.P.S<=wm.P.S)){knockProne(S,l);trapped.add(l);S.emit({e:'irresistibleForce',id:l.id},'01-p82')}}}
  // [01-p63] Derribar: tras retroceder, todos los oponentes con F<6 y no Monstruo quedan Tumbados (=> Atrapados)
  for(const wm of winners){if(wm.alive&&(wm.extraA>0||(wm.sr&&wm.sr['Shield of Cirith Ungol']&&wm.charged)))for(const l of losers){const mc=wm.sr&&wm.sr['Monstrous Charge'];const lwm=wm.warBeast&&wm.warBeast.chariot==='ih';if(l.alive&&(mc?(l.P.S<wm.P.S||(lwm&&l.P.S<6&&!isMonster(l))):(l.P.S<6&&!isMonster(l)))&&!l.prone){if(mc&&l.cav&&l.mount)thrownRider(S,l,1);knockProne(S,l);trapped.add(l);S.emit({e:'knockedToGround',id:l.id},'01-p63')}}}
  // Unstoppable Momentum (Smaug) [doc10-p129]: si carga y gana, todos sus oponentes quedan Derribados (salvo Mumak, Carro de las Colinas de Hierro o quien nunca cae Tumbado: knockProne ya los excluye)
  for(const wm of winners){if(wm.alive&&wm.charged&&wm.sr&&wm.sr['Unstoppable Momentum'])for(const l of losers){if(l.alive&&!l.prone&&!/Mumak|Iron Hills Chariot/i.test(l.name||'')&&knockProne(S,l)){trapped.add(l);S.emit({e:'unstoppableMomentum',id:l.id},'doc10-p129')}}}
  for(const mon of border.filter(x=>x.alive&&isMonster(x)&&x.rendNow)){brutal(S,mon,losers,mon.rendNow);mon.rendNow=null;mon.brutalDone=true}   // en el orden nombrado [01-p77]
  for(const wm of winners)wm._fk=false;
  // Golpes [01-p47]: una por Ataque; contra Atrapado cada Ataque son 2 Golpes [01-p48]
  S.deferThrown=new Set();
  const replaced=(S.scenarioHooks&&S.scenarioHooks.replaceStrikes)?S.scenarioHooks.replaceStrikes(S,winners,losers):null;   // reglas de escenario que sustituyen los Golpes (Derribarlos)
  for(const wm of winners){if(wm.alive&&!wm.inert&&wm.sr&&wm.sr['Unstoppable!']&&!wm.brutalDone&&S.decide('unstoppable',{model:wm,S},[true,false])){   // Sauron [02]: impacto F8 a cada enemigo del combate en lugar de golpear
      for(const l of losers.filter(x=>x.alive))hit3(S,l,8);S.emit({e:'unstoppable',id:wm.id},'02-habilidad');wm.brutalDone=true}
    if(wm.alive&&!wm.inert&&wm.sr&&wm.sr.Bludgeon&&!wm.brutalDone){const live=losers.filter(x=>x.alive);const cand=live.filter(x=>!isMonster(x));   // Ent: usa a un enemigo como maza (F8 a objetivo y a la maza)
      if(cand.length&&live.length>1&&S.decide('bludgeon',{model:wm,S},[true,false])){const bl=S.decide('strikeTarget',{model:wm,S},cand);S.emit({e:'bludgeon',id:wm.id,club:bl.id},'02-habilidad');
        if(bl.cav&&bl.mount){bl.cav=false;bl.hadMount=true;toInfantry(bl)}   // el jinete es desmontado
        for(let g=0;g<20;g++){const tg=live.filter(x=>x.alive&&x!==bl);if(!tg.length)break;const t=S.decide('strikeTarget',{model:wm,S},tg);hit3(S,t,8);if(bl.alive)hit3(S,bl,8);if(t.alive)break}
        if(bl.alive)knockProne(S,bl);wm.brutalDone=true}}
    if(wm.alive&&!wm.inert&&wm.sr&&wm.sr['Dragged to the Depths']&&!wm.brutalDone&&ABL.draggedToDepths(S,wm,losers,fateSave,removeModel))wm.brutalDone=true;
    if(wm.alive&&!wm.inert&&wm.sr&&wm.sr['Gaping Maw']&&!wm.brutalDone){const live=losers.filter(x=>x.alive&&!isMonster(x)&&!x.cav);   // Cave Drake: tragar entero (3+); el Destino puede salvar
      if(live.length&&S.decide('gapingMaw',{model:wm,S},[true,false])){const tg=S.decide('strikeTarget',{model:wm,S},live),r=S.rng.d6();S.emit({e:'gapingMaw',id:wm.id,target:tg.id,dice:r},'02-habilidad');if(r>=3&&!fateSave(S,tg))removeModel(S,tg,'tragado');wm.brutalDone=true}}
    if(wm.alive&&!wm.inert&&wm.sr&&wm.sr['The Flames of Evil']&&!wm.brutalDone){const live=losers.filter(x=>x.alive&&(((x.kw||[]).includes('Infantry')&&!isMonster(x))||x.cav||(x.kw||[]).includes('Cavalry')));   // Sauron [02-p117]: un único Golpe contra un Infantry/Cavalry; si sobrevive aunque no sufra Herida, Set Ablaze (incluye el impacto F9)
      if(live.length&&S.decide('flamesOfEvil',{model:wm,S},[true,false])){const tg=S.decide('strikeTarget',{model:wm,S},live);S.emit({e:'flamesOfEvil',id:wm.id,target:tg.id},'02-p117');hit3(S,tg,wm.P.S);if(tg.alive)setAblaze(S,tg);wm.brutalDone=true}}
    if(wm.alive&&!wm.inert&&wm.sr&&wm.sr['Caught in a Web']&&!wm.brutalDone){const live=losers.filter(x=>x.alive&&!isMonster(x));   // Shelob: un solo Golpe F7; si hiere y no hay Destino, Paralizado
      if(live.length&&S.decide('caughtInWeb',{model:wm,S},[true,false])){const tg=S.decide('strikeTarget',{model:wm,S},live),w0=tg.wounds,f0=tg.fate;hit3(S,tg,7);if(tg.alive&&tg.wounds<w0&&tg.fate===f0)tg.paralysed=true;if(!tg.alive)tg.paralysed=false;S.emit({e:'caughtInWeb',id:wm.id,target:tg.id,paralysed:!!tg.paralysed},'02-habilidad');wm.brutalDone=true}}}
  for(const wm of winners){if(!wm.alive||wm.inert||wm.transfixed||wm.brutalDone||(wm.sr&&wm.sr['It will never really Heal'])||(wm.shielding&&!(wm.sr&&wm.sr['The Oakenshield']))||(replaced&&replaced.has(wm)))continue; // [01-p92] el que se cubre y gana no golpea
    if(wm.shielding){const live=losers.filter(l=>l.alive);if(!live.length)continue;   // The Oakenshield [doc10-p21]: si se cubre con él y gana, un solo Golpe a su Fuerza sin bonos de armas
      const tg=S.decide('strikeTarget',{model:wm,S},live),w0=wm.weapon;wm.weapon=Object.assign({},w0,{kind:'sword',grip:'single',elven:false,master:false,lance:false});S.emit({e:'oakenshield',id:wm.id,target:tg.id},'doc10-p21');strikeAttack(S,wm,tg,(trapped.has(tg)||tg.prone)?2:1,0);wm.weapon=w0;continue}
    if(wm.prone){if(S.scenarioHooks&&S.scenarioHooks.cannotStand&&S.scenarioHooks.cannotStand(S,wm))continue;if(S.decide('standOnWin',{model:wm,S},[true,false])){wm.prone=false;S.emit({e:'standUp',id:wm.id},'01-p46')}continue} // el caído que gana solo se levanta
    if(wm.sstrike==='bash'||wm.sstrike==='stun'||wm.sstrike==='whirl'){const live=losers.filter(l=>l.alive);if(!live.length)continue;
      if(wm.sstrike==='whirl'){for(const l of live)if(l.alive)strikeAttack(S,wm,l,1,0);continue} // [01-p88] 1 Golpe contra cada enemigo
      const tgt=S.decide('strikeTarget',{model:wm,S},live);
      if(wm.sstrike==='bash'){const a=S.rng.d6()+fx(wm).S+((wm.weapon.grip==='two'||(wm.weapon.grip==='hh'&&!wm.useOneHand))?1:0),b=S.rng.d6()+fx(tgt).S;
        S.emit({e:'bash',id:wm.id,target:tgt.id,a,b},'01-p88');if(a>=b){knockProne(S,tgt);S.emit({e:'prone',id:tgt.id},'01-p88')}}
      else{const r=S.rng.d6(),need=isMonster(tgt)?6:5;const ok=r>=need;S.emit({e:'stun',id:tgt.id,dice:r,ok},'01-p88');if(ok){tgt.stunned=true;tgt.stunUntil=S.turn+1}}
      continue}
    if(wm.sr&&wm.sr['Embedded Axe-blade']&&!wm.axeRemoved){const live0=losers.filter(l=>l.alive);   // Bifur [doc10]: cabezazo, un solo Golpe; si hiere, se quita el hacha
      if(live0.length&&S.decide('embeddedAxe',{model:wm,S},[false,true])){const t0=S.decide('strikeTarget',{model:wm,S},live0),w0=t0.wounds;strikeAttack(S,wm,t0,(trapped.has(t0)||t0.prone)?2:1,0);
        if(!t0.alive||t0.wounds<w0){wm.axeRemoved=true;S.emit({e:'axeRemoved',id:wm.id},'doc10-bifur')}continue}}
    if(wm.sr&&wm.sr['The Umbrella is not Mightier than the Sword']){S.emit({e:'umbrella',id:wm.id},'02-p24');continue}   // Lobelia [02-p24]: si gana el combate no hace Golpes
    if(wm.sr&&wm.sr["At 'em Lads!"]){const hb=losers.filter(l=>l.alive&&(l.kw||[]).includes('Hobbit')&&!l.paralysed);   // Ruffian [02-p117]: en vez de Golpes, atar a un Hobbit
      if(hb.length&&S.decide('ruffianBind',{model:wm,S},[false,true])){const t=hb.length>1?S.decide('ruffianTarget',{model:wm,S},hb):hb[0],r=S.rng.d6(),ok=r>t.P.S;S.emit({e:'ruffianBind',id:wm.id,target:t.id,dice:r,need:t.P.S+1,ok},'02-p117');if(ok){t.prone=true;t.paralysed=true}continue}}
    if(wm.sr&&wm.sr['Berserker Blade']&&(wm.weapon.grip==='two'||(wm.weapon.grip==='hh'&&!wm.useOneHand))&&!tomF){   // Berserker Blade [02-p180]: en vez de asignar Golpes, 1 impacto F4 (+1 Herir) a todo modelo en contacto implicado en el combate (amigo o enemigo)
      const inv=S.models.filter(x=>x.alive&&x!==wm&&touch0.get(wm)&&touch0.get(wm).has(x));
      if(inv.length&&S.decide('berserkerBlade',{model:wm,S,targets:inv},[false,true])){S.emit({e:'berserkerBlade',id:wm.id,targets:inv.map(x=>x.id)},'02-p180');
        for(const v of inv)if(v.alive&&rollToWound(S,4,defOf(v,'rider'),{by:wm,victim:v,plus:1}))hurt(S,v,'rider','Berserker Blade',wm,1);continue}}
    for(let a=0;a<(tomF?0:fx(wm).A);a++){const live=losers.filter(l=>l.alive&&!(S.scenarioHooks&&S.scenarioHooks.cannotStrike&&S.scenarioHooks.cannotStrike(S,wm,l)));if(!live.length)break;
      const tgt=S.decide('strikeTarget',{model:wm,S},live);S.emit({e:'strikeSet',id:wm.id,target:tgt.id,n:(trapped.has(tgt)||tgt.prone)?2:1,no:a+1,A:fx(wm).A,prone:!!wm.prone,tprone:!!tgt.prone,side:wm.side,tside:tgt.side},'01-p46');strikeAttack(S,wm,tgt,(trapped.has(tgt)||tgt.prone)?2:1,0)}}
  // Cabezazo (Dáin) [doc10-p27]: gana el Duelo pero no mata a nadie → un enemigo del tamaño Hombre o menor del Combate, D6: 5+ Derribado
  for(const wm of winners){if(!wm.alive||!wm.sr||!wm.sr['Headbutt']||wm._fk)continue;const c=losers.filter(l=>l.alive&&!isMonster(l)&&!l.prone);if(!c.length)continue;
    const tg=S.decide('strikeTarget',{model:wm,S},c),r=S.rng.d6();S.emit({e:'headbutt',id:wm.id,target:tg.id,dice:r,ok:r>=5},'doc10-p27');if(r>=5&&knockProne(S,tg))S.emit({e:'knockedToGround',id:tg.id},'doc10-p27')}
  for(const u of supWin){const live=losers.filter(l=>l.alive);if(!live.length)break;const tgt=S.decide('strikeTarget',{model:u,S},live);strikeAttack(S,u,tgt,1,0)} // [01-p85] el apoyo golpea una vez
  // Goblin Crew (Catapult Troll) [doc10-p100]: si el Troll gana el Combate, la dotación de Goblins hace además D6 Golpes de Fuerza 3 (no si usa un Ataque de Poder Brutal)
  for(const wm of winners){if(!wm.alive||wm.brutalDone||!wm.sr||!Object.keys(wm.sr).some(k=>k.startsWith('Goblin Crew')))continue;
    const n=S.rng.d6();S.emit({e:'goblinCrew',id:wm.id,strikes:n},'doc10-p100');
    for(let i=0;i<n;i++){const live=losers.filter(l=>l.alive);if(!live.length)break;const t=S.decide('strikeTarget',{model:wm,S},live);
      const part=t.cav&&t.mount?S.decide('cavPart',{model:wm,target:t,S},['rider','mount']):'rider';
      if(rollToWound(S,3,defOf(t,part,S),{by:null,victim:part==='mount'?{}:t}))hurt(S,t,part,'Goblin Crew',wm)}}
  for(const l of losers)if(l.alive&&l.sstrike==='stab'){S.emit({e:'stabRecoil',id:l.id},'01-p88');if(rollToWound(S,2,l.P.D,{victim:l}))inflictWound(S,l,'Estocada')} // pierde: 1 impacto F2
  const dt=S.deferThrown;S.deferThrown=null;for(const c of dt)if(c.alive&&c.cav)thrownRider(S,c); // [01-p63] tras todos los Golpes
  // Si un Atrapado que no pudo retroceder sobrevive, los atacantes se separan lo justo [01-p48]
  for(const l of trapped){if(!l.alive)continue;for(const wm of winners){if(wm.alive&&G.touching(wm,l))nudgeApart(S,wm,l)}}
}
function nudgeApart(S,m,from){const dx=m.pos.x-from.pos.x,dy=m.pos.y-from.pos.y;const L=Math.hypot(dx,dy)||1;const need=0.05+(m.r+from.r)-L;if(need>0){m.pos={x:m.pos.x+dx/L*need,y:m.pos.y+dy/L*need}}}
function fightPhase(S){S.phase='fight';syncPass(S);ruleThroughFear(S);for(const m of S.models){m.mbActive=false;m.mbTarget=null}ABL.combatSynergy(S);ABL.purseStart(S);toArmsApply(S);ltAurasStart(S);try{return fightPhaseX(S)}finally{ABL.purseEnd(S);toArmsEnd(S);ltAurasEnd(S)}}
// Let 'em have It! (Rowan Thistlewood): al inicio de la Fase de Lucha puede declarar un Combate Heroico sin gastar Poder; debe moverse (cargar) a combate con un Héroe Hobbit enemigo; si no puede, no usa la regla
function letEmHaveIt(S){for(const h of S.models.filter(x=>x.alive&&x.hero&&x.sr&&x.sr["Let 'em have It!"]&&!x.reserve&&!x.exited)){
  if(!(h.hActs=h.hActs||{})&&0)continue;if(h.hActs.fight||isEngaged(S,h)||h.prone)continue;
  h.moved=0;h.moveAllow=h.P.Mv;h.charged=false;
  const opts=moveOptions(S,h).filter(o=>o.kind==='charge'&&o.target&&o.target.alive&&o.target.hero&&(o.target.kw||[]).includes('Hobbit')&&o.target.side!==h.side);
  if(!opts.length)continue;
  const act=S.decide('letEmHaveIt',{model:h,S},[null,...opts]);if(!act)continue;
  S.emit({e:'letEmHaveIt',id:h.id,target:act.target.id},'doc13-rowan');h.letEmTurn=S.turn;applyMoveAction(S,h,act)}}
function fightPhaseX(S){SG.startFight(S);
  ABL.phaseStart(S);
  if(S.scenarioHooks&&S.scenarioHooks.fightStart)S.scenarioHooks.fightStart(S);
  AB.huntRingbearer(S);
  letEmHaveIt(S);
  AB.legionFightStart(S);   // poderes de legión de un solo uso declarados al inicio de la Lucha (Death!, For Frodo!, War Cry) [14-16]
  const decl=heroicDeclare(S,'fight');
  for(const d of decl){const h=d.hero;if(!h.alive)continue;
    if(d.act==='strike'){const r=S.rng.d6();h.P.F=Math.min(10,h.P.F+r);S.emit({e:'heroicStrike',id:h.id,dice:r,F:h.P.F},'01-p73')}  // +D6 Fuerza de Combate, máx 10
    else if(d.act==='strength'){const r=Math.ceil(S.rng.d6()/2);h.P.S=Math.min(10,h.P.S+r);S.emit({e:'heroicStrength',id:h.id,dice:r,S:h.P.S},'01-p74')} // +D3 Fuerza, máx 10
    else if(d.act==='defence'){h.heroicDefence=true}
    else if(d.act==='challenge'){const foe=d.foe;if(!foe.alive||!h.alive)continue;
      const acc=S.decide('acceptChallenge',{challenger:h,foe,S},[true,false]);
      S.emit({e:'challenge',id:h.id,foe:foe.id,accepted:acc},'01-p74');
      if(acc){h.challenge=foe;foe.challenge=h}else{foe.voidHA=h;foe.noStandFast=true;/* FAQ p.73: el Héroe que rehúsa un Desafío no puede usar ¡Mantened firmes! el resto de la partida */if(h.sr&&h.sr['A Worthy Foe']){h.might++;S.emit({e:'worthyFoe',id:h.id},'17-p100')}}}}
  for(const h of S.models){if(!h.alive||!h.bondOn||h.bondDone)continue;const k=h.bondKiller;   // Vínculo Inquebrantable [doc10-p65]: primer combate contra el Héroe que mató a su hermano: Reto Heroico sin Might (aunque tenga menor Rango)
    if(k&&k.alive&&k.hero&&!h.challenge&&!k.challenge&&engagedWith(S,h).includes(k)){h.bondDone=true;const acc=S.decide('acceptChallenge',{challenger:h,foe:k,S},[true,false]);S.emit({e:'challenge',id:h.id,foe:k.id,accepted:acc,bond:true},'doc10-p65');if(acc){h.challenge=k;k.challenge=h}else{k.voidHA=h;k.noStandFast=true}}}
  let fights=buildFights(S);const done=new Set();let guard=0;
  const mark=f=>{for(const m of f)m.fought=true};
  // [01-p70] Combate Heroico: su Combate se resuelve primero
  const hcFirst=new Map();{const hcs=decl.filter(d=>d.act==='combat');for(const d of hcs){const f=fights.find(f=>f.includes(d.hero));if(!f||hcFirst.has(f))continue;
      const sides=new Set(hcs.filter(x=>f.includes(x.hero)).map(x=>x.hero.side));
      const hunt=hcs.find(x=>f.includes(x.hero)&&x.hero.huntTurn===S.turn);
      if(hunt)hcFirst.set(f,hunt.hero.side);else if(sides.size>1){const r=S.rng.d6();S.emit({e:'hcRollOff',dice:r,first:r>=4?'good':'evil'},'01-p69');hcFirst.set(f,r>=4?'good':'evil')}else hcFirst.set(f,[...sides][0])}}   // [06-p38] dos Combates Heroicos opuestos: tirada, gana el mayor
  for(const d of decl.filter(d=>d.act==='combat').sort((a,b)=>{const fa=fights.find(f=>f.includes(a.hero)),fb=fights.find(f=>f.includes(b.hero));const pa=(hcFirst.get(fa)||a.hero.side)===a.hero.side?0:1,pb=(hcFirst.get(fb)||b.hero.side)===b.hero.side?0:1;return pa-pb||((a.hero.side===S.priority?0:1)-(b.hero.side===S.priority?0:1))})){
    const h=d.hero;const f=fights.find(f=>f.includes(h));if(!f||done.has(f)||!h.alive)continue;
    done.add(f);resolveFight(S,f);mark(f);
    if(h.alive&&f.filter(m=>m.side!==h.side).every(m=>!m.alive)){ // todos los enemigos muertos: mueven otra vez
      for(const m of f.filter(m=>m.side===h.side&&m.alive&&!m.hcMoved&&(!h.invisible||m===h))){m.hcMoved=true;m.moved=0;m.moveAllow=m.P.Mv;m.charged=false;
        let mo=m===h&&h.joinAlly?ABL.joinOptions(S,m,h.joinAlly,moveOptions(S,m)):moveOptions(S,m);
        if(m===h&&h.huntTurn===S.turn&&h.huntTarget&&h.huntTarget.alive){const ch=mo.filter(x=>x.kind==='charge'&&x.target===h.huntTarget);if(ch.length)mo=ch}   // Hunt the Ringbearer: debe cargar contra el modelo con el Anillo
        const act=S.decide('moveAction',{model:m,S,heroic:'combat'},mo);applyMoveAction(S,m,act)}h.joinAlly=null}}
  // [01-p70] tras los Combates Heroicos se reasignan los Combates
  if(done.size){fights=buildFights(S).filter(f=>f.some(m=>!m.fought||m.hcMoved));done.clear()}
  while(guard++<100){const open=fights.filter(f=>!done.has(f)&&f.some(m=>m.alive));if(!open.length)break;
    // [01-p44] el jugador con Prioridad elige el orden
    const pick=S.decide('fightOrder',{side:S.priority,S},open);done.add(pick);resolveFight(S,pick);mark(pick);
    if(S.refight&&S.refight.size){for(const mon of S.refight){if(mon.alive){const nf=buildFights(S).filter(f=>f.includes(mon));for(const f of nf)fights.push(f)}}S.refight.clear()} // [01-p80] Empujar + carga: lucha otra vez
  }
  if(S.scenarioHooks&&S.scenarioHooks.fightPhaseEnd)S.scenarioHooks.fightPhaseEnd(S);   // escenario [16-p37]: p.ej. combatir contra el árbol Mallorn
  // [01-p108] Voluntad del Mal: pierde 1 Voluntad al final de la Fase de Combate si luchó; a 0 es desterrado
  for(const m of S.models){if(m.alive&&m.fought&&m.woeRingTurn!==S.turn&&m.sr&&m.sr['Will of Evil']&&!AB.has(S,m,'willOfSauron')&&!(m.sr['Armour of the Sundered Land']&&m.lostTurn!==S.turn)){const ring=false;if(!ring){m.will=Math.max(0,m.will-1);S.emit({e:'willOfEvil',id:m.id,will:m.will},'01-p108');if(m.will<=0)removeModel(S,m,'desterrado (Voluntad del Mal)')}}}
}
function endPhase(S){S.phase='end';sentryAlarm(S);if(S.traps&&S.traps.length)require('./traps').snareEnd(S);if(S.scenarioHooks&&S.scenarioHooks.endPhase)S.scenarioHooks.endPhase(S);DR.endTurn(S);mirrorEnd(S);for(const t of S.models.filter(x=>x.alive&&x.sr&&x.sr['Hey! Come Merry Dol!'])){   // Tom Bombadil [02-p112]: gasta 1 Voluntad si luchó; a 0 Voluntad, o sin otros amigos aparte de Goldberry, se marcha
    const others=S.models.some(x=>x.alive&&x.side===t.side&&x!==t&&!/^Goldberry/i.test(x.name||''));
    if(t.fought)t.will=Math.max(0,t.will-1);if(!others||(t.fought&&t.will<=0)){S.emit({e:'tomLeaves',id:t.id},'02-p112');removeModel(S,t,'Tom se marcha a casa')}}
  for(const g of S.models.filter(x=>x.alive&&x.sr&&x.sr['River-daughter'])){   // Goldberry [02-p113]: -1 Voluntad si luchó; a 0 Voluntad o sin otros amigos aparte de ella y Tom, se marcha
    const others=S.models.some(x=>x.alive&&x.side===g.side&&x!==g&&!/^Tom Bombadil/i.test(x.name||''));
    if(g.fought)g.will=Math.max(0,g.will-1);if(!others||(g.fought&&g.will<=0)){S.emit({e:'goldberryLeaves',id:g.id},'02-p113');removeModel(S,g,'Goldberry vuelve a casa')}}
  for(const m of S.models)if(m.brokenMind&&m.shattered){m.side=m.origSide;m.shattered=false;m.brokenMind=false}   // Denethor recupera el control en la fase Final [02-p39]
  ABL.loremasterEnd(S);ABL.combatSynergy(S);SG.endTurn(S);AB.legionEndTurn(S);if(S.scenario){const sc0=require('./matched').SC[S.scenario];if(sc0&&sc0.preEnd)sc0.preEnd(S)}MG.endPhase(S);if(S.scenario){const sc=require('./matched').SC[S.scenario];if(sc&&sc.endPhase)sc.endPhase(S)}require('./ring').endTurn(S);require('./ring').endTurn(S);
  for(const m of S.models){if(m.warBeast&&m.warBeast.boltBusy)m.warBeast.boltBusy=0;m.stoodUp=false;m.laidDown=false;m.crawled=false;m.moved=0;m.noCharge=false;m.drumBonus=0;m.moveAllow=m.P0.Mv;m.P=Object.assign({},m.P0);m.heroicDefence=false;m.fPlus=0;m.joinAlly=null;m.fPlusFrom=null;m.fttl=false;m.extraA=m.extraA0||0;m.rerollITW=false;m.shotDone=false;m.moveForgone=false;m.mr=null;m.hcMoved=false;m.noChgInv=null;m.marchDeclared=false;m.fought=false;m.gateDone=false;m.hActs={};m.resistBonus=0;m.inert=false;m.thrownInert=false;m.ponyOK=false;m.extraA=0;m.brutalUsed=false;m.brutalDone=false;m.fired=false;m.supportedTurn=false;if(m.stunned&&m.stunUntil<=S.turn)m.stunned=false;m.moveAllow=m.P.Mv}}
const ambN=(S,side)=>((S.ambush||{})[side]||[]).reduce((n,w)=>n+w.models.length,0);   // Mercenary Ambush: la banda en reserva sigue en la partida [doc10-p97]
const urN=(S,side)=>(S.ur||[]).filter(x=>!x.alive&&!x.banished&&x.side===side).length;
function checkEnd(S){const g=alive(S,'good').length+ambN(S,'good')+urN(S,'good')+ABL.watcherN(S,'good'),e=alive(S,'evil').length+ambN(S,'evil')+urN(S,'evil')+ABL.watcherN(S,'evil');
  if(S.scenario&&S.scenario.startsWith('book:')){const SCN=require('./scenarios'),id=S.scenario.slice(5);   // escenarios del libro de ejércitos [02-p218..p239]
    let r=SCN.evaluate(id,S,'immediate');if(!r&&S.phase==='end')r=SCN.evaluate(id,S,'turnEnd');if(!r&&S.turn>=S.turnLimit&&S.phase==='end')r=SCN.evaluate(id,S,'final')||{winner:'draw',why:'límite de turnos'};
    if(r){S.bookResult=r;S.winner=r.winner;S.result={side:r.winner,vp:r.vp,why:r.why};return true}}
  if(S.scenario){const M=require('./matched'),sc=M.SC[S.scenario];if((!g&&!M.reserveN(S,'good'))||(!e&&!M.reserveN(S,'evil'))){const w=M.winner(S);S.winner=!g&&!e?'draw':(g?'good':'evil');return true}   // Muerte súbita [01-p137]
    if(sc&&S.phase==='end'&&sc.endsAfterBroken&&(M.brokenWhole(S,'good')||M.brokenWhole(S,'evil'))){let r=S.rng.d6();S.emit({e:'endRoll',dice:r},'05-p14');
      for(const sd of ['good','evil']){if(r<=2&&AB.easterlingEndReroll(S,sd)&&S.decide('armyReroll',{side:sd,why:'dado de fin',S},[true,false])){(S.easterRerollUsed=S.easterRerollUsed||{})[sd]=true;r=S.rng.d6();S.emit({e:'endRoll',dice:r,reroll:true},'02-Easterlings')}}   // [02] una vez por partida
      if(r<=2){const w=M.winner(S);S.winner=w.side;S.result=w;return true}}   // rota una fuerza: 1-2 termina
    if(sc&&S.phase==='end'&&sc.turnEnd(S)){const w=M.winner(S);S.winner=w.side;S.result=w;return true}}
  if(!g||!e){S.winner=!g&&!e?'draw':(g?'good':'evil');return true}if(S.turn>=S.turnLimit){S.winner='draw';return true}return false}
// Scouts (Wolves of Isengard) [doc15]: al inicio, tras desplegar y antes de la primera Prioridad, hasta D6 Guerreros amigos mueven (como en la Fase de Movimiento, sin cargar) y luego disparan
function scoutsStart(S){for(const side of ['good','evil']){
    const cand=S.models.filter(m=>m.alive&&m.side===side&&!m.hero&&AB.has(S,m,'scouts'));if(!cand.length)continue;
    const n=S.rng.d6();S.emit({e:'scouts',side,dice:n},'doc15-scouts');const pick=[];
    while(pick.length<n){const left=cand.filter(m=>!pick.includes(m));if(!left.length)break;const c=S.decide('scoutsPick',{side,S,picked:pick.slice()},[null,...left]);if(!c)break;pick.push(c)}
    if(!pick.length)continue;
    for(const m of pick){m.noCharge=true;m.moved=0;m.moveAllow=m.P.Mv}
    moveGroup(S,side,pick);
    for(const m of pick)if(m.alive)freeShoot(S,m);
    for(const m of pick){m.noCharge=false;m.moved=0;m.shotDone=false;m.fired=false}}}
// Always more where they came from (Goblin Scribe) [doc10-p120]: al final de su Fase de Movimiento, prueba de Valor opcional; si la pasa, D3 Guerreros Goblin extra (+1 por cada punto de margen) entran por un borde
// Swap with Me (Grinnah) [doc10-p120]: Acción Heroica especial al inicio de cualquier fase; cambia de sitio con un Goblin amigo a 3" (no el Escriba); no es movimiento
function swapWithMe(S){for(const g of S.models.filter(x=>x.alive&&x.sr&&x.sr['Swap with Me'])){
    const c=S.models.filter(o=>o.alive&&o!==g&&o.side===g.side&&(o.kw||[]).includes('Goblin')&&!(o.sr&&o.sr['Immobile'])&&G.dist(g.pos,o.pos)-g.r-o.r<=3);
    if(!c.length)continue;const t=S.decide('swapWithMe',{model:g,S,options:c},[null,...c]);if(!t)continue;
    const a=g.pos;g.pos=t.pos;t.pos=a;S.emit({e:'swapWithMe',id:g.id,with:t.id},'doc10-p120')}}
// To Arms! (Young Thorin) [doc10-p21]: una vez por partida, al mover; al inicio de la siguiente Lucha los Enanos de Erebor amigos a 3" suben +1 Fuerza esa fase
function toArmsDecl(S){for(const t of S.models.filter(x=>x.alive&&x.sr&&x.sr['To Arms!']&&!x.toArmsUsed&&x.moved>1e-9)){
    if(S.decide('toArms',{model:t,S},[false,true])){t.toArmsUsed=true;t.toArmsOn=true;S.emit({e:'toArms',id:t.id},'doc10-p21')}}}
function toArmsApply(S){S.toArmsList=[];for(const t of S.models.filter(x=>x.alive&&x.toArmsOn)){t.toArmsOn=false;
    for(const m of S.models.filter(x=>x.alive&&x.side===t.side&&(x.kw||[]).includes('Erebor')&&(x.kw||[]).includes('Dwarf')&&G.gap(t,x)<=3+1e-9&&!S.toArmsList.includes(x))){if(m.P.S<10){m.P.S++;S.toArmsList.push(m)}}
    S.emit({e:'toArmsApply',n:S.toArmsList.length},'doc10-p21')}}
function toArmsEnd(S){for(const m of S.toArmsList||[])m.P.S--;S.toArmsList=[]}
// Lake-town [doc10-p45-51]: Moneybags (Master), Saviour of Lake-town (Bard), Da! Down Here! (Bard/Bain) al inicio de la Lucha; duran la fase
function ltAurasStart(S){S.ltList=[];const add=(x,n)=>{const d=Math.min(10,x.P.F+n)-x.P.F;x.P.F+=d;S.ltList.push([x,d])};
  for(const ms of S.models.filter(x=>x.alive&&x.sr&&x.sr['Moneybags']&&x.might>0)){
    if(!S.decide('moneybags',{model:ms,S},[false,true]))continue;ms.might--;S.emit({e:'moneybags',id:ms.id,might:ms.might},'doc10-p45');
    const rg=AB.has(S,ms,'purseStrings')?12:6;
    for(const x of S.models.filter(x=>x.alive&&x.side===ms.side&&/^(Braga|Lake-town Guard)/i.test(x.name||'')&&G.gap(ms,x)<=rg+1e-9)){x.moneyOn=true;add(x,1)}}
  for(const g of S.models.filter(x=>x.alive&&x.sr&&x.sr['Mithril Crown'])){const r=S.rng.d6();S.emit({e:'mithrilCrown',id:g.id,dice:r,ok:r>=4},'02-p156');   // Mithril Crown [02-p156]: 4+ -> Moria Goblin amigos a ≤3" +1 Pelea
    if(r>=4)for(const x of S.models.filter(x=>x.alive&&x.side===g.side&&(x.kw||[]).includes('Moria')&&(x.kw||[]).includes('Goblin')&&(x===g||G.gap(g,x)<=3+1e-9)))add(x,1)}
  for(const b of S.models.filter(x=>x.alive&&x.sr&&x.sr['Saviour of Lake-town']))for(const x of S.models.filter(x=>x.alive&&x.side===b.side&&/^(Bain|Percy|Hilda Bianca|Lake-town Militia)/i.test(x.name||'')&&G.gap(b,x)<=6+1e-9)){x.moneyOn=true;add(x,1)}
  for(const b of S.models.filter(x=>x.alive&&x.sr&&x.sr['Da! Down Here!'])){const d=S.models.filter(x=>x.alive&&x.side===b.side&&/^(Sigrid|Tilda)/i.test(x.name||'')&&G.gap(b,x)<=6+1e-9);if(d.length){b.bothGirls=new Set(d.map(x=>x.name.replace(/\W.*$/,''))).size>=2;add(b,b.bothGirls?2:1)}}}
function ltAurasEnd(S){for(const [x,n] of S.ltList||[]){x.P.F-=n;x.moneyOn=false}S.ltList=[]}
// Dragon-sickness (Master) [doc10-p45]: el rival elige a un Héroe portador del oro; si el Maestro acaba una Fase de Movimiento en contacto con él, Valor o baja
function dragonSickness(S){for(const ms of S.models.filter(x=>x.alive&&x.sr&&x.sr['Dragon-sickness'])){
    if(!S.goldBearer)S.goldBearer={};if(!S.goldBearer[ms.id]){const hs=S.models.filter(x=>x.alive&&x.hero&&x.side!==ms.side);if(!hs.length)continue;const b=S.decide('goldBearer',{S,master:ms},hs);S.goldBearer[ms.id]=b;S.emit({e:'goldBearer',id:b.id,master:ms.id},'doc10-p45')}
    const b=S.goldBearer[ms.id];if(b&&b.alive&&G.gap(ms,b)<=0.05&&!courageTest(S,ms,'Dragon-sickness',0,false)){S.emit({e:'dragonSickness',id:ms.id},'doc10-p45');removeModel(S,ms,'Dragon-sickness')}}}
function scribeEnd(S){for(const sc of S.models.filter(x=>x.alive&&x.sr&&x.sr['Always more where they came from'])){
    if(!S.decide('scribeSummon',{model:sc,S},[false,true]))continue;
    let n=Math.ceil(S.rng.d6()/2);
    S._lastCourage=null;const ok=courageTest(S,sc,'Always more where they came from',0,false);if(!ok){S.emit({e:'scribeFail',id:sc.id},'doc10-p120');continue}const lc=S._lastCourage;if(lc&&lc.id===sc.id)n+=Math.max(0,lc.tot-10);
    const edge=S.decide('goblinEdge',{S},['N','S','E','W']);const SC=require('./scenarios'),AR=require('./armies');let placed=0;
    for(let i=0;i<n;i++){let g;try{g=AR.build({mkModel},_bid++,sc.side,'Goblin Warrior',0,0,{army:sc.army,warband:sc.warband})}catch(e){break}
      S.models.push(g);S.start[sc.side]=(S.start[sc.side]||0)+1;SC.enter?SC.enter(S,g,edge):0;placed++}
    S.emit({e:'scribeSummon',id:sc.id,placed,edge},'doc10-p120')}}
function playTurn(S){S.brkSide={};S.brkAtTurn={good:isBroken(S,'good'),evil:isBroken(S,'evil')};S.brkAtArmy=AB.armySnapshot(S);   // [01-p55] Rota se determina al comienzo del turno
  if(!S.preciousDone){S.preciousDone=true;for(const g of S.models)if(g.alive&&g.sr&&g.sr['The Precious']&&!S.models.some(x=>x!==g&&x.alive&&x.ring)){g.ring=true;S.emit({e:'thePrecious',id:g.id,start:true},'doc10-p121')}}
  for(const m of S.models)if(m.sr&&m.sr['Weapon Choice']&&!m.wChosen){m.wChosen=true;const c=S.decide('gundabadTrollWeapon',{S,model:m},['Crushing Club','Scythe Gauntlets']);delete m.sr['Crushing Club'];delete m.sr['Scythe Gauntlets'];m.sr[c]=true;S.emit({e:'trollWeapon',id:m.id,weapon:c},'doc10-p99')}
if(!S.campDone){S.campDone=true;for(const sd of ['good','evil']){const tr=S.models.filter(x=>x.alive&&x.side===sd&&/^(Bill|Bert|Tom) the Troll/i.test(x.name||'')&&AB.has(S,x,'trollsCampfire'));if(!tr.length||S.campfire)continue;   // Hoguera gratis (Trolls) [doc10-p125-126]: se coloca tras el despliegue, fuera de la zona enemiga
    const en=S.models.filter(x=>x.alive&&x.side!==sd);if(!en.length)continue;const cx=tr.reduce((a,x)=>a+x.pos.x,0)/tr.length,cy=tr.reduce((a,x)=>a+x.pos.y,0)/tr.length,ex=en.reduce((a,x)=>a+x.pos.x,0)/en.length,ey=en.reduce((a,x)=>a+x.pos.y,0)/en.length,b=S.board||{w:48,h:48};
    const cand=[[0,0],[3,0],[-3,0],[0,3],[0,-3],[6,0],[-6,0],[0,6],[0,-6]].map(([dx,dy])=>({x:cx+dx,y:cy+dy})).filter(q=>q.x>=1&&q.y>=1&&q.x<=b.w-1&&q.y<=b.h-1&&Math.hypot(q.x-cx,q.y-cy)<=Math.hypot(q.x-ex,q.y-ey)&&!S.models.some(o=>o.alive&&Math.hypot(o.pos.x-q.x,o.pos.y-q.y)<o.r+0.5));
    if(cand.length){const q=S.decide('campfirePlace',{S,side:sd},cand);S.campfire={x:q.x,y:q.y,r:0.5};S.emit({e:'campfire',side:sd,at:q},'doc10-p125')}}}
if(!S.towerDone){S.towerDone=true;const az=S.models.find(x=>x.alive&&x.sr&&x.sr['Signal Tower']);if(az&&!S.tower){const b=S.board||{w:48,h:48};const cand=[{x:az.pos.x+4,y:az.pos.y},{x:az.pos.x-8,y:az.pos.y},{x:az.pos.x,y:az.pos.y+4},{x:az.pos.x,y:az.pos.y-4}].filter(p=>p.x>=0&&p.x+7<=b.w&&p.y>=1&&p.y<=b.h-1);if(cand.length){const p=S.decide('towerPlace',{S,model:az},cand);TW.place(S,az.side,p);S.emit({e:'signalTower',side:az.side,at:p},'doc10-p94')}}}
for(const m of S.models)if(m.dstore)m._S=S;if(!S.scoutsDone){S.scoutsDone=true;scoutsStart(S)}
  if(!S.waypointsDone){S.waypointsDone=true;AB.placeWaypoints(S)}   // Waypoints [doc15]
  if(!S.serpentDone){S.serpentDone=true;ABL.serpentSelect(S)}   // The Serpent's Weapon (Raza) [doc14-p93]
  if(S.scenarioHooks&&S.scenarioHooks.gameStart&&!S.gameStarted){S.gameStarted=true;S.scenarioHooks.gameStart(S,{shootOne:m=>freeShoot(S,m)})}
  for(const m of S.models.filter(x=>x.alive&&x.morgul)){const r=S.rng.d6();S.emit({e:'morgulPoison',id:m.id,dice:r},'doc10-p96');if(r===1)inflictWound(S,m,'Flechas de Morgul')}   // al inicio de cada turno posterior: un 1 = una Herida
  if(S.scenarioHooks&&S.scenarioHooks.turnStart)S.scenarioHooks.turnStart(S);
  OB.turnStart(S);SG.turnStart(S);for(const o of [S.artefact&&S.artefact.obj,S.relicObj,...Object.values(S.relics||{})])if(o){o.mv=0;o.ps=0}
  priorityPhase(S);if(S.priorityEnd)return;movePhase(S);scribeEnd(S);toArmsDecl(S);dragonSickness(S);if(checkEnd(S))return;shootPhase(S);fightPhase(S);FT.fightGates(S,FTD);if(S.scenarioHooks&&S.scenarioHooks.afterFight)S.scenarioHooks.afterFight(S);endPhase(S);return checkEnd(S)}
function playGame(S){while(!S.winner){playTurn(S);checkEnd(S)}return S.winner}
const SG=require('./siege').install({mkModel:(...a)=>mkModel(...a),removeModel:(...a)=>removeModel(...a),isEngaged:(S,m)=>isEngaged(S,m),engagedWith:(S,m)=>engagedWith(S,m),hasLOS:(S,a,b)=>hasLOS(S,a,b),modelsInWay:(...a)=>modelsInWay(...a),knockProne:(...a)=>knockProne(...a),rollToWound:(...a)=>rollToWound(...a),hurt:(...a)=>hurt(...a),inflictWound:(...a)=>inflictWound(...a),fateSave:(...a)=>fateSave(...a),mightBoost:(...a)=>mightBoost(...a),courageTest:(...a)=>courageTest(...a),thrownRider:(...a)=>thrownRider(...a),hit3:(...a)=>hit3(...a),segSegHit:(p,q,A,B)=>TR.segIntersect(p,q,A,B)});
const TW=require('./tower').install({mkModel:(...a)=>mkModel(...a)});   // Torre de Señales de Azog [doc10-p94]
const OB=require('./objects').install({isEngaged:(S,m)=>isEngaged(S,m)});
const MG=require('./magic').install({fearRun:(...a)=>fearRun(...a),courageC:(S,x,why,c3)=>{const sv=S.c3d;S.c3d=c3;try{return courageTest(S,x,why)}finally{S.c3d=sv}},mountInit:(...a)=>mountInit(...a),fallHit:(S,m,str)=>fallHit(S,m,str),knockProne,get setAblaze(){return setAblaze},S_alive:alive,enemies,mightBoost,inflictWound,rollToWound,hurt,hit3,engagedWith,isEngaged,thrownRider,get commandMove(){return commandMove}});
RG.ringStart=(S,m)=>require('./ring').ringStart(S,m,{courageTest,mightBoost});RG.fightSetup=(S,f)=>require('./ring').fightSetup(S,f);
module.exports={commandMoveT:(...a)=>commandMove(...a),cavBonusT:(...a)=>cavBonus(...a),FTDT:()=>FTD,fxT:fx,isEngagedT:(S,m)=>isEngaged(S,m),jumpProneT:(...a)=>jumpProne(...a),shootPhaseT:(...a)=>shootPhase(...a),thrownRiderT:(...a)=>thrownRider(...a),castPhaseT:(...a)=>MG.castPhase(...a),TWT:()=>TW,swimPhaseT:(...a)=>swimPhase(...a),fogSeesT:(...a)=>fogSees(...a),isBrokenT:(...a)=>isBroken(...a),boardClampT:(...a)=>boardClamp(...a),hit3T:(...a)=>hit3(...a),knockProneT:(...a)=>knockProne(...a),moveOptionsT:(...a)=>moveOptions(...a),backAwayT:(...a)=>backAway(...a),ltAurasStartT:(...a)=>ltAurasStart(...a),rollToWoundT:(...a)=>rollToWound(...a),canShootT:canShoot,stampedePhaseT:wbStampedePhase,stampedeTestT:wbStampedeTest,mvPhaseSentryT:sentryPhase,mountInit,mountFateT:(...a)=>mountFate(...a),hurlT:(...a)=>hurl(...a),hit3:(...a)=>hit3(...a),heavyCharged:(...a)=>heavyCharged(...a),cavBonus:(...a)=>cavBonus(...a),FT,FTD,marauderLossT:(...a)=>marauderLoss(...a),attachTraitorT:(...a)=>attachTraitor(...a),borrowedCT:(...a)=>borrowedC(...a),secondBreakfastT:(...a)=>secondBreakfast(...a),fateSaveFullT:(...a)=>fateSave(...a),defOfT:(...a)=>defOf(...a),dismountT:(...a)=>dismount(...a),mgT:()=>MG,wormCheckT:(...a)=>wormCheck(...a),brokenTestsT:(...a)=>brokenTests(...a),mirrorEndT:(...a)=>mirrorEnd(...a),mirrorInitT:(...a)=>mirrorInit(...a),reaversT:(...a)=>reavers(...a),moveOptionsT:(...a)=>moveOptions(...a),resolveFightT:(...a)=>resolveFight(...a),heroicOptionsT:(...a)=>heroicOptions(...a),woundPlusT:(...a)=>woundPlus(...a),engagedWithT:(...a)=>engagedWith(...a),shootT:(...a)=>shoot(...a),shootTargetsT:(...a)=>shootTargets(...a),applyMoveActionT:(...a)=>applyMoveAction(...a),fxT:fx,brokenTestsT:brokenTests,removeT:(S,m,w)=>removeModel(S,m,w),fateSaveT:(S,m)=>fateSave0(S,m),playTurnT:S=>playTurn(S),movePhaseT:S=>movePhase(S),priorityT:S=>priorityPhaseX(S),tryMoveT:(S,m,d,o)=>tryMove(S,m,d,o),strikeAttackT:(S,w,t,n,i)=>strikeAttack(S,w,t,n,i),TW:()=>TW,hurtT:(S,t,p,w,b,n)=>hurt(S,t,p,w,b,n),fightPhaseT:S=>fightPhase(S),shootT:(S,m,t)=>shoot(S,m,t),knockProneT:(S,m)=>knockProne(S,m),madrigalSafeT:madrigalSafe,checkEndT:checkEnd,SGT:()=>SG,courageTestT:courageTest,setAblazeT:(...a)=>setAblaze(...a),hurlT:hurl,songPhaseT:songPhase,findSupportT:findSupport,tryMoveT:tryMove,removeModelT:removeModel,progenyStartT:progenyStart,mightBoostT:mightBoost,duelModT:duelMod,heroicOptionsT:(S,h,ph)=>heroicOptions(S,h,ph),scoutsStartT:S=>scoutsStart(S),wouldBeTrapped,runHeroicMovesT:(S,d)=>runHeroicMoves(S,d),brutalOptionsT:(S,m,l)=>brutalOptions(S,m,l),brutalT:(S,m,l,c)=>brutal(S,m,l,c),isEngaged,freeShoot,inflictWound,rollToWound,AB,SG,commandMove,moveGroup,OB,WB,mightBoost,knockProne,setAblaze,applyMoveAction,SP,MG,TR,mkModel,createGame,alive,enemies,priorityPhase,movePhase,shootPhase,fightPhase,endPhase,playTurn,playGame,tryMove,legalCharges,moveOptions,shoot,shootTargets,rollToWound,courageTest,isBroken,isEngaged,engagedWith,hasCZ,checkEnd,removeModel,inflictWound,modelsInWay,canShoot,applyMoveAction,duelRoll,resolveFight,buildFights,heroicDeclare,mkRider,fx,dismount,thrownRider,separatedMount,cavBonus,hurt,strikeAttack,fallHit,hurl,barge,brutal,brutalOptions};
