'use strict';
// Bonus de ejército condicionales [02, intro de cada lista]. S.bonus[side] = Map(hook -> ejército que lo otorga); solo lo reciben los modelos de ese ejército.
const norm=t=>String(t).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const kwHas=(m,k)=>(m.kw||[]).some(x=>norm(x)===norm(k));
function activate(S,side,army,hooks,solo){S.bonus=S.bonus||{good:new Map(),evil:new Map()};for(const h of hooks)S.bonus[side].set(h,army);if(solo!==undefined)S.bonus[side].solo=!!solo}
function has(S,m,hook){const b=S&&S.bonus&&S.bonus[m.side];if(!b||!b.has(hook))return false;return !!m.army&&norm(m.army)===norm(b.get(hook))}
// Rohan: los Jinetes amigos ganan +1 Fuerza en el turno en que Cargan [02-p67 Rohan]; Águilas (Montañas Nubladas): +1 Fuerza al cargar [02-p99]
function chargeStr(S,m){let n=0;if(S&&S.scenarioHooks&&S.scenarioHooks.chargeStrPlus)n+=S.scenarioHooks.chargeStrPlus(S,m)||0;if(eomerCharge(S,m))n++;if(m.charged){if(has(S,m,'rohanChargeStrength')&&m.cav)n++;if(has(S,m,'eagleChargeStrength')&&kwHas(m,'Eagle'))n++}return n}
// Khazâd-dûm: Enanos amigos con Khazâd-dûm o Moria repiten los 1 para Herir en combate cuerpo a cuerpo [02-p102]
function rr1Wound(S,m){return has(S,m,'khazadReroll1ToWound')&&kwHas(m,'Dwarf')&&(kwHas(m,'Khazad-dum')||kwHas(m,'Moria'))}
// Legión «Defenders of Helm's Deep»: Give them a Volley — arco, arco largo o arco élfico de 24" pasa a 30" si el modelo no se movió [15]
function volleyRange(S,m,w){return (has(S,m,'helmsDeepVolley')&&!(m.moved>1e-9)&&w&&w.range===24&&/bow/i.test(m.missile||'')?6:0)+((S.scenarioHooks&&S.scenarioHooks.rangeBonus)?(S.scenarioHooks.rangeBonus(S,m,w)||0):0)}
// ---- Reglas de legión de combate [14-p100; 15; 16] ----
// Participantes directos del Combate actual (los que apoyan no cuentan) [01]
function fighters(S,side){return (S&&S.curFight||[]).filter(x=>x.alive&&x.side===side&&!x.supporter)}
const isOrc=m=>kwHas(m,'Orc')&&!kwHas(m,'Uruk-hai'),isGob=m=>kwHas(m,'Goblin');
function legionPlus(S,wm,tgt){let n=0;
  // Halls of Thranduil [16-p63]: a 3" de Thranduil, Guardia de Palacio / Capitanes / Elfos y Caballería de Mirkwood +1 Herir con Golpes
  if(has(S,wm,'thranduilStrike')&&/^(Palace Guard|Mirkwood Elf|Mirkwood Cavalry)/i.test(wm.name||'')&&alive(S,wm.side).some(k=>/^Thranduil/i.test(k.name)&&X.gap(wm,k)<=3+1e-9))n++;if(wm.warCryTurn!==undefined&&wm.warCryTurn===S.turn)n++;
  // Assault on Lothlorien — Ruthless Savagery: Orcos/Trasgos amigos +1 Herir si el modelo contrario está en inferioridad numérica
  if(has(S,wm,'ruthlessSavagery')&&(isOrc(wm)||isGob(wm))&&fighters(S,wm.side).length>fighters(S,tgt.side).length)n++;
  // Ugluk's Scouts — Animosity: Orcos con un Uruk-hai amigo en el mismo Combate (y viceversa)
  if(has(S,wm,'animosity')){const mine=fighters(S,wm.side);if(isOrc(wm)&&mine.some(x=>kwHas(x,'Uruk-hai')))n++;else if(kwHas(wm,'Uruk-hai')&&mine.some(isOrc))n++}
  return n}
function legionRr1(S,wm,tgt){
  // Paths of the Druadan — Kill Orc-folk
  if(has(S,wm,'killOrcFolk')&&(isOrc(tgt)||isGob(tgt)||kwHas(tgt,'Uruk-hai')))return true;
  // Defenders of Erebor — Long-standing Alliance (1" de un amigo del otro reino)
  if(has(S,wm,'longStandingAlliance')){const dale=kwHas(wm,'Dale'),ere=kwHas(wm,'Erebor');
    if(dale||ere)return alive(S,wm.side).some(k=>k!==wm&&(dale?kwHas(k,'Erebor'):kwHas(k,'Dale'))&&X.gap(wm,k)<=1+1e-9)}
  return false}
// Men of the West — This Day We Fight!: con Aragorn vivo y en el tablero, los modelos de la lista superan automáticamente las pruebas de Valor [14]
function legionAutoCourage(S,m){return has(S,m,'thisDayWeFight')&&alive(S,m.side).some(k=>/^Aragorn/i.test(k.name)&&!k.exited)}
// Defenders of Helm's Deep — Fall Back to the Keep!: con la fuerza Rota, los Guerreros repiten pruebas de Valor falladas a 6" de Theoden [15]
function legionCourageReroll(S,m){return has(S,m,'fallBackKeep')&&kwHas(m,'Warrior')&&X.broken&&X.broken(S,m.side)&&alive(S,m.side).some(k=>norm(k.name).startsWith('theoden')&&X.gap(m,k)<=6+1e-9)}
function legionCastReroll(S,m){return has(S,m,'darkMagics')||!!(S.scenarioHooks&&S.scenarioHooks.darkMagicsEvil&&m.side==='evil')}   // Dark Magics [16-p35]: también como regla de escenario del Mal
// Riders of Eomer — To The King!: Caballería de Rohan a 12" de Eomer +1 Fuerza al cargar [15]
function eomerCharge(S,m){return m.charged&&m.cav&&has(S,m,'toTheKing')&&kwHas(m,'Rohan')&&alive(S,m.side).some(k=>k!==m&&norm(k.name).startsWith('eomer')&&X.gap(m,k)<=12+1e-9)}
// Army of Dunland — Dunlending Pride: el alcance de los estandartes pasa a 6" [15]
// "Cuenta como en rango de un estandarte": Royal Bloodlines (3" de Dain/Thorin III/Brand/Bard II) [doc16-p98]; Fight for Us and Regain your Honour (Espíritus a 6" de Aragorn) [doc14-p100];
// Followers of the Bear (Beorning a 6" de un Oso amigo) [doc16-p69]
function legionBanner(S,m){
  if(m.moneyOn)return true;   // Moneybags / Saviour of Lake-town: cuenta como en rango de estandarte hasta el fin de la fase [doc10-p45,p49]
  if(m.sr&&m.sr['Du Bekar!']){const rx=m.army&&/^Erebor Reclaimed$/i.test(m.army)?/^(Thorin Oakenshield, King Under the Mountain|Dain Ironfoot, King Under the Mountain)/i:/^Thorin Oakenshield, King Under the Mountain/i;   // Du Bekar! [doc11-p33]: como en rango de estandarte a 6" de Thorin (Dain K.U.M. cuenta como Thorin en Erebor Reclaimed [16-p59])
    if(alive(S,m.side).some(k=>rx.test(k.name)&&X.gap(m,k)<=6+1e-9))return true}
  if(has(S,m,'royalBloodlines')&&alive(S,m.side).some(k=>/^(Dain Ironfoot, King|Thorin III|Brand, King|Bard II)/i.test(k.name)&&X.gap(m,k)<=3+1e-9))return true;
  if(has(S,m,'fightForUs')&&kwHas(m,'Spirit')&&alive(S,m.side).some(k=>/^Aragorn/i.test(k.name)&&X.gap(m,k)<=6+1e-9))return true;
  if(kwHas(m,'Angmar')&&(kwHas(m,'Orc')||kwHas(m,'Troll'))&&alive(S,m.side).some(k=>k.sr&&k.sr['Lead by Example']&&k.leadTurn===S.turn&&X.gap(m,k)<=6+1e-9))return true;   // Buhrdûr [02-p131]
  if(has(S,m,'bondOfFellowship')&&alive(S,m.side).some(k=>k!==m&&X.gap(m,k)<=3+1e-9))return true;   // The Bond of Fellowship [17-p96]
  if(m.sr&&m.sr['Followers of the Bear']&&alive(S,m.side).some(k=>k!==m&&kwHas(k,'Bear')&&X.gap(m,k)<=6+1e-9))return true;
  return false}
// «Hold his toes over the fire, make him squeal» (The Trolls) [doc10-p125]: la Hoguera es gratis y cuenta como estandarte para los tres Trolls
function trollCampfireBanner(S,f){return has(S,f,'trollsCampfire')&&!!S.campfire&&/^(Bill|Bert|Tom) the Troll/i.test(f.name||'')&&Math.hypot(S.campfire.x-f.pos.x,S.campfire.y-f.pos.y)-f.r-(S.campfire.r||0.5)<=bannerRange(S,f)+1e-9}
// Habilidades de héroe que cuentan como estandarte [02]: Stand Men of the West! (Aragorn Elessar, amigos a 6"), Home is the Hero (Frodo, Hobbits a 6"), Official Meals (Bill: los Hobbits lo tratan como estandarte, 3")
const gap=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)-a.r-b.r;
function srBanner(S,f){return haldirNear(S,f)||(((f.kw||[]).includes('Warrior'))&&S.models.some(x=>x.alive&&x.side===f.side&&x.rtfTurn===S.turn&&gap(x,f)<=6+1e-9))||S.models.some(x=>x.alive&&x.side===f.side&&x!==f&&!x.prone&&x.sr&&(
  (x.sr['Stand Men of the West!']&&gap(x,f)<=6+1e-9)||
  (x.sr['Home is the Hero']&&kwOf(f,'Hobbit')&&gap(x,f)<=6+1e-9)||
  (x.sr['Official Meals']&&(kwOf(f,'Hobbit')||/^Barliman/i.test(f.name||''))&&gap(x,f)<=3+1e-9)||
  (/^Prince Imrahil/i.test(x.name||'')&&/^(Captain|Knight|Man-at-Arms)s? of Dol Amroth/i.test(f.name||'')&&gap(x,f)<=12+1e-9)||
  (x.sr['Herald of Victory']&&kwOf(f,'Easterling')&&gap(x,f)<=3+1e-9)||
  (x.sr['Commanding Presence']&&kwOf(f,'Khandish')&&gap(x,f)<=6+1e-9)||(x.sr['Commanding Bellow']&&kwOf(f,'Corsair')&&gap(x,f)<=3+1e-9)||
  (/^Angbor/i.test(x.name||'')&&/^Clansmen of Lamedon/i.test(f.name||'')&&gap(x,f)<=6+1e-9)))}
const balrogNear=(S,m)=>!!(kwOf(m,'Moria Goblin')||/^Moria Goblin/i.test(m.name||''))&&S.models.some(x=>x.alive&&x.side===m.side&&x.sr&&x.sr['Goblin Mastery']&&gap(x,m)<=12+1e-9);   // Balrog [02]
const haldirNear=(S,m)=>!!(m.sr&&m.sr["Allies 'til the End"]&&S.models.some(x=>x.alive&&x.side===m.side&&/^(Aragorn|Th[eé]oden)/i.test(x.name||'')&&gap(x,m)<=12+1e-9));   // Haldir [02-p89]
const auraFearless=(S,m)=>haldirNear(S,m)||balrogNear(S,m)||/^Clansmen of Lamedon/i.test(m.name||'')&&S.models.some(x=>x.alive&&x.side===m.side&&/^Angbor/i.test(x.name||'')&&gap(x,m)<=6+1e-9);   // Angbor [02-p52]
function bannerRange(S,m){return ((has(S,m,'dunlendingPride')||(m.sr&&m.sr['The Serpent Banner']))?6:3)+((S.scenarioHooks&&S.scenarioHooks.bannerRangeBonus)?S.scenarioHooks.bannerRangeBonus(S,m):0)}   // + regla de escenario (Inspiring Heraldry [14-p66])
// The Beornings — Great Resilience: cada Herida a un Oso amigo se ignora con 5+ como si se gastara Destino [16]
function bearIgnoreWound(S,m){return has(S,m,'greatResilience')&&kwHas(m,'Bear')?5:0}
function easterlingDuelReroll(S,m){return m.hero&&kwHas(m,'Easterling')&&(has(S,m,'easterlingHeroesDuel')||!!(S.scenarioHooks&&S.scenarioHooks.easterlingDuelRr))}   // «Heroes of the Easterlings» también como regla de escenario [16-p10]
// Assault upon Helm's Deep — Commander of the Uruk-hai: el Capitán Uruk-hai elegido líder pasa a Ataques 3 y Heridas 3 [15]
function legionLeader(S,l){if(has(S,l,'commanderUruk')&&kwHas(l,'Uruk-hai')&&/Captain/i.test(l.name)){for(const P of [l.P,l.P0]){P.A=3;P.W=3}l.wounds=3;l.maxWounds=3}}
// ---- Poderes de legión de un solo uso (declaración al inicio de la Lucha) ----
const POWERS=[
 {hook:'deathPower',key:'Death!',who:/^theoden/,apply:(S,side,src)=>{for(const h of alive(S,side))if(h.hero&&kwHas(h,'Rohan')&&X.gap(src,h)<=12+1e-9){h.freeHA=true;h.freeStrike=true;(S.legionTemp=S.legionTemp||[]).push(h)}}},
 {hook:'forFrodo',key:'For Frodo!',who:/^aragorn/,apply:(S,side,src)=>{for(const m of alive(S,side))if(m===src||X.gap(src,m)<=12+1e-9)m.legionFightTurn=S.turn}},
 {hook:'dunlendingWarCry',key:'Dunlending War Cry',who:/^thrydan/,apply:(S,side,src)=>{for(const m of alive(S,side))if(kwHas(m,'Dunlending')&&(m===src||X.gap(src,m)<=12+1e-9))m.warCryTurn=S.turn}}];
function legionFightStart(S){const b=S.bonus;if(!b)return;
  for(const side of ['good','evil'])for(const h of alive(S,side))if((has(S,h,'kingOfRohan')&&/^Helm/i.test(h.name))||(has(S,h,'leaderOfPack')&&/^Sharku/i.test(h.name))){h.freeHA=true;(S.legionTemp=S.legionTemp||[]).push(h)}   // Helm's Guard — The King of Rohan: un Combate Heroico gratis por turno [doc15-p100]
S.powerUsed=S.powerUsed||{};
  for(const side of ['good','evil']){const bs=b[side];if(!bs)continue;
    for(const P of POWERS){if(!bs.has(P.hook)||S.powerUsed[side+P.key])continue;
      const src=alive(S,side).find(k=>P.who.test(norm(k.name))&&has(S,k,P.hook));if(!src)continue;
      const go=S.decide('legionPower',{side,power:P.key,source:src,S},[false,true]);if(!go)continue;
      S.powerUsed[side+P.key]=true;P.apply(S,side,src);S.emit({e:'legionPower',side,power:P.key,source:src.id},'legion-'+P.hook)}}}
// The Black Riders — Hunt the Ringbearer [17-p104]: al inicio de la Fase de Lucha, un Espectro que pudiera Cargar al modelo con el Anillo tras un Combate Heroico exitoso declara un Combate Heroico gratis (solo uno por turno)
function huntRingbearer(S){for(const side of ['good','evil']){const b=S.bonus&&S.bonus[side];if(!b||!b.has('huntRingbearer'))continue;
  const bearer=S.models.find(x=>x.alive&&x.side!==side&&x.ring&&!x.exited&&!x.reserve);if(!bearer)continue;
  const c=alive(S,side).filter(r=>has(S,r,'huntRingbearer')&&kwHas(r,'Ringwraith')&&r.hero&&X.engaged(S,r)&&!(r.hActs&&r.hActs.fight)&&X.gap(r,bearer)<=(r.cav&&r.mount?Math.max(r.P.Mv,r.mount.P.Mv):r.P.Mv)+1e-9);
  if(!c.length)continue;const h=S.decide('huntRingbearer',{side,S},[null,...c]);if(!h)continue;h.huntTurn=S.turn;h.huntTarget=bearer;S.emit({e:'huntRingbearer',id:h.id,target:bearer.id},'17-p104')}}
function legionEndTurn(S){for(const h of S.legionTemp||[]){h.freeHA=false;h.freeStrike=false}S.legionTemp=[]}
// Waypoints (Paths of the Druadan) [doc15]: 3 marcadores de 25 mm puestos al inicio; los modelos de Rohan amigos a 6" no sufren penalizacion por terreno dificil al mover/cargar
function placeWaypoints(S){S.waypoints=S.waypoints||{};
  for(const side of ['good','evil']){if(S.waypoints[side]||!S.models.some(m=>m.alive&&m.side===side&&has(S,m,'waypoints')))continue;
    const W=(S.board&&S.board.w)||48,H=(S.board&&S.board.h)||48,cands=[];for(let x=3;x<=W-3;x+=3)for(let y=3;y<=H-3;y+=3)cands.push({x,y});
    const wps=[];for(let i=0;i<3;i++){const c=S.decide('waypointPlace',{side,S,placed:wps.slice()},cands);wps.push({x:c.x,y:c.y});S.emit({e:'waypoint',side,at:c},'doc15-waypoints')}
    S.waypoints[side]=wps}}
function onWaypoint(S,m){const w=S.waypoints&&S.waypoints[m.side];return !!(w&&has(S,m,'waypoints')&&kwHas(m,'Rohan')&&w.some(p=>Math.hypot(m.pos.x-p.x,m.pos.y-p.y)-m.r-0.49<=6+1e-9))}
// Ambush (Wolves of Isengard) [doc15]: en Maelstrom of Battle la fuerza puede elegir ganar o perder la Prioridad del primer turno (si ambos pueden, tirada normal)
function ambushPriority(S){if(S.turn!==1||!S.reserve)return null;
  const sides=['good','evil'].filter(sd=>S.models.some(m=>m.alive&&m.side===sd&&has(S,m,'ambush'))||(S.reserve[sd]||[]).some(w=>w.models.some(m=>has(S,m,'ambush'))));
  if(sides.length!==1)return null;const sd=sides[0];const c=S.decide('ambushPriority',{side:sd,S},[null,'win','lose']);
  return c?(c==='win'?sd:(sd==='good'?'evil':'good')):null}
// Know All Paths (Paths of the Druadan) [doc15-p95]: bonus de la fuerza en la tirada de Movimientos Heroicos
function knowAllPaths(S,side){return S.models.some(m=>m.alive&&m.side===side&&has(S,m,'knowAllPaths'))}
// Arise Riders of Théoden! [doc15-p71/72]: Capitán/Guerrero/Jinete de Rohan y Guardia Real de Rohan con Caballería, a 12" de Théoden y en turno de Carga: +1 Pelea.
// Riders of Théodred [doc15-p86]: con ese gancho, Théodred cuenta como Théoden.
function ariseRiders(S,m){if(!m.cav||!m.charged||!/^(Captain of Rohan|Warrior of Rohan|Rider of Rohan|Rohan Royal Guard)/i.test(m.name))return false;
  const king=has(S,m,'riderTheodred')?/^theod(en|red)/:/^theoden/;
  return alive(S,m.side).some(k=>k!==m&&king.test(norm(k.name))&&X.gap(m,k)<=12+1e-9)}
const legionFightBonus=(S,m)=>(has(S,m,'dominionBalrog')&&kwHas(m,'Goblin')&&alive(S,m.side).some(k=>/^The Balrog/i.test(k.name||'')&&X.gap(m,k)<=6+1e-9)?1:0)+(m.legionFightTurn!==undefined&&m.legionFightTurn===S.turn?1:0)
  +(ariseRiders(S,m)?1:0)
  +((m.supporter&&m.sr&&m.sr['Favour of the War Chief']&&alive(S,m.side).some(k=>k.hero&&kwHas(k,'Dunlending')&&X.gap(m,k)<=3+1e-9))?1:0)   // Huscarl [doc15]
  +((kwHas(m,'Rohan')&&kwHas(m,'Warrior')&&alive(S,m.side).some(k=>k!==m&&k.sr&&k.sr['Inspiring Presence']&&X.gap(m,k)<=6+1e-9))?1:0)   // Helm Hammerhand: Inspiring Presence [doc15]
  +(has(S,m,'warLeader')&&/^Razg/i.test(m.name)&&(S.curFight||[]).some(x=>x.alive&&x.side!==m.side&&kwHas(x,'Elf'))?1:0);   // Fell Beings — The War Leader [doc16-p98]
// Fight in Ranks! / Defend the Suthburg!: Infantería de Rohan con lanzas arrojadizas puede usarlas como lanza normal (apoyo) si no las lanzó ese turno [15]
function throwAsSpear(S,m){return has(S,m,'spearOrThrow')&&!m.cav&&kwHas(m,'Rohan')&&kwHas(m,'Infantry')&&/^Throwing spears?$/.test(m.missile||'')&&!m.fired}
let X={gap:(p,q)=>Math.hypot(p.pos.x-q.pos.x,p.pos.y-q.pos.y)-p.r-q.r,engaged:()=>false};
function bind(o){Object.assign(X,o)}
const alive=(S,side)=>S.models.filter(x=>x.alive&&x.side===side);
// Arnor: los modelos Arnor amigos superan automáticamente las pruebas de Valor a 6" de Arvedui [02-p61 Arnor]
function arnorPass(S,m){return has(S,m,'arnorProtectKing')&&alive(S,m.side).some(k=>k!==m&&/Arvedui/i.test(k.name)&&X.gap(m,k)<=6+1e-9)}
// Far Harad: Mahûd Warrior a 6" de un Héroe Mahûd amigo Trabado superan automáticamente las pruebas de Valor [02-p205]
function mahudPass(S,m){return has(S,m,'mahudPride')&&kwHas(m,'Mahud')&&!m.hero&&alive(S,m.side).some(k=>k.hero&&kwHas(k,'Mahud')&&X.engaged(S,k)&&X.gap(m,k)<=6+1e-9)}
// Rivendell: a 6" del líder del ejército, repite los disparos fallados si no se movió [02-p77]
function rivendellReroll(S,m){return has(S,m,'rivendellRerollShots')&&!(m.moved>0)&&alive(S,m.side).some(k=>k.leader&&X.gap(m,k)<=6+1e-9)}
// Fuerza Rota: Isengard no prueba hasta perder el 66 %; Fellowship (Frodo vivo) y Barad-dûr (Sauron con 3+ Heridas) nunca se Rompen en fuerza propia [02]
function brokenOverride(S,side){if(S.scenarioHooks&&S.scenarioHooks.alwaysBroken&&S.scenarioHooks.alwaysBroken(S,side))return{always:true};   // «La fuerza cuenta como Rota» por regla de escenario [16-p23]
  const b=S.bonus&&S.bonus[side];if(!b||!b.solo)return null;const ms=alive(S,side);
  if(b.has('isengardBroken66'))return{fraction:0.66};
  if(b.has('dominionBalrog')){const bal=S.models.find(k=>k.side===side&&/^The Balrog/i.test(k.name||'')&&k.army&&norm(k.army)===norm(b.get('dominionBalrog')));if(bal){if(!bal.alive)return{always:true};return bal.wounds>=6?{never:true}:null}return null}   // Dominion of the Balrog [17-p102]
  if(b.has('fellowshipNeverBroken')){if(ms.some(k=>/^Frodo/i.test(k.name)))return{never:true};return null}
  if(b.has('baradDurNeverBroken')){const s=S.models.find(k=>k.side===side&&/Sauron/i.test(k.name)&&k.army&&/barad/i.test(norm(k.army)));if(s){if(!s.alive)return{always:true};return s.wounds>=3?{never:true}:null}return null}
  return null}
// Drúadan: los enemigos no obtienen Sigilo contra modelos de esta lista [02-p75]
// Mablung, Birdcalls [17-p84]: Mablung y los Rangers de Gondor (incl. h\u00e9roes) a 6\" de \u00e9l ganan Acechar; sus objetivos no se benefician de Acechar al ser disparados por ellos
const BIRD_N=m=>/^(?:.*::)?(Faramir|Madril|Damrod|Anborn|Mablung)|Rangers? of Gondor/i.test(m.name||'');
function birdNear(S,m){return !!m&&BIRD_N(m)&&S.models.some(c=>c.alive&&c.side===m.side&&c.sr&&c.sr['Birdcalls']&&(c===m||X.gap(c,m)<=6+1e-9))}
function ignoresStalk(S,observer,stalker,opts){return !!(observer&&observer.sr&&observer.sr['Fell Sight'])||   // [01-p105] Vista Maligna: apunta a modelos con Pasos Sigilosos sin penalización
  (!!(opts&&opts.shoot)&&birdNear(S,observer))||has(S,observer,'noStalkUnseenAgainst')||!!(stalker&&S.models.some(c=>c.alive&&c.side!==stalker.side&&c.sr&&c.sr['Keen Sight']&&X.gap(c,stalker)<=12+1e-9))}   // Keen Sight (Crebain) [doc15]: enemigos a 12" de un Crebain no se benefician de Acechar
// Angmar: Orcos de Angmar a 3" de un Héroe Espíritu amigo ganan Terror [02-p129]
function angmarTerror(S,t){return has(S,t,'angmarTerrorNearSpirit')&&kwHas(t,'Orc')&&alive(S,t.side).some(k=>k.hero&&kwHas(k,'Spirit')&&k!==t&&X.gap(t,k)<=3+1e-9)}
// Bono de Valor (+1): Mordor Warrior mientras haya más modelos en el tablero que el rival [02-p139]; Easterling con su fuerza Rota [02-p185]
const other=s=>s==='good'?'evil':'good';
function mordorActive(S,m){return has(S,m,'mordorMoreModels')&&kwHas(m,'Warrior')&&alive(S,m.side).length>alive(S,other(m.side)).length}
function courageBonus(S,m){let n=0;if(m.sr&&m.sr['Family Bond']&&alive(S,m.side).some(b=>b.sr&&b.sr['Saviour of Lake-town']&&X.gap(m,b)<=6+1e-9))n++;if(has(S,m,'fallBackKeep')&&kwHas(m,'Warrior')&&X.broken&&X.broken(S,m.side))n++;if(mordorActive(S,m))n++;if(has(S,m,'easterlingBrokenCourage')&&kwHas(m,'Easterling')&&X.broken&&X.broken(S,m.side))n++;return n}
// Ents de Fangorn: inmunes a poderes que impiden mover o mueven contra su voluntad, y a Nature's Wrath / Wrath of Bruinen [02 Fangorn]
const ENT_IMM=new Set(['Immobilise/Transfix','Command/Compel','Paralyse','Call Winds','Instill Fear',"Nature's Wrath",'Wrath of Bruinen']);
const isEnt=t=>(t.kw||[]).some(k=>/^ents?$/i.test(k));
const entImmune=(S,t,power)=>!!t&&has(S,t,'entsImmuneMovementPowers')&&isEnt(t)&&ENT_IMM.has(power);
const entBlastHitOnly=(S,t,power)=>power==='Sorcerous Blast'&&!!t&&has(S,t,'entsImmuneMovementPowers')&&(t.kw||[]).some(k=>/^ent$/i.test(k));
// ---- ¡Aguantad firmes! [01-p56 + habilidades con nombre + Aliados Imposibles 02-p241] ----
// Rango por Héroe (6" por defecto); restricciones de quién puede beneficiarse. Fuente: habilidades con nombre en armies_rules.jsonl
const kwOf=(m,k)=>(m.kw||[]).some(x=>String(x).toLowerCase()===k.toLowerCase());
const SF=[
 {re:/Beorn/i,only:m=>kwOf(m,'Bear')||kwOf(m,'Beorning')},                                   // Leader of the Beornings [doc16-p68]
 {re:/^Brand, King of Dale/i,range:12},                                                         // Lord of Dale [doc16-p54]
 {re:/Dragon Emperor/i,range:Infinity,only:m=>kwOf(m,'Easterling'),heroes:()=>true},            // Emperor of the Easterlings [doc16-p72]
 {re:/^Dain Ironfoot, King Under/i,range:Infinity,only:m=>kwOf(m,'Erebor')&&kwOf(m,'Dwarf'),heroes:()=>true},   // King Under the Mountain [doc16-p60]
 {re:/^Elendil/i,range:12},{re:/^Paladin Took/i,range:12,only:m=>kwOf(m,'Hobbit')}, {re:/Imrahil/i,range:12},{re:/Arvedui/i,range:12},{re:/Gil-?galad/i,range:12,heroes:m=>kwOf(m,'Elf')},{re:/Celeborn/i,range:12},
 {re:/Durb[uû]rz/i,range:12},{re:/^Saruman/i,range:12,heroes:()=>true},{re:/Thrydan/i,range:12},{re:/Suladan|Suladân/i,range:12},{re:/^Th[eé]oden/i,range:12},
 {re:/King of the Dead/i,only:m=>/(Warrior|Rider)s? of the Dead/i.test(m.name)},
 {re:/Gwaihir/i,only:m=>kwOf(m,'Eagle')||kwOf(m,'Wizard')},
 {re:/Wild Warg Chieftain/i,only:m=>kwOf(m,'Warg')},{re:/Ashr[aâ]k/i,only:m=>kwOf(m,'Spider')}];
const sfOf=h=>SF.find(x=>x.re.test(h.name))||{};
// Alianza Imposible [FAQ p.134]: cada sección del ejército es un ejército aparte a efectos de Rota (Punto de Ruptura propio); si cualquier parte está Rota, la fuerza concede los PV por Rota.
const armyKey=m=>m.side+'|'+norm(m.army||'');
function armyStartMap(S){if(!S.armyStart){S.armyStart={};for(const m of S.models){if(m.siege||m.charge||m.noCount)continue;const k=armyKey(m);S.armyStart[k]=(S.armyStart[k]||0)+1}}return S.armyStart}
function armyCasInc(S,side,army,n){if(!(S.impossible&&S.impossible[side]))return;armyStartMap(S);const k=side+'|'+norm(army||'');S.armyCas=S.armyCas||{};S.armyCas[k]=(S.armyCas[k]||0)+(n||1)}
function armyBrokenKey(S,k){return (S.armyCas&&S.armyCas[k]||0)>(armyStartMap(S)[k]||0)/2}
function anyArmyBroken(S,side){if(!(S.impossible&&S.impossible[side]))return false;const st=armyStartMap(S);return Object.keys(st).some(k=>k.startsWith(side+'|')&&armyBrokenKey(S,k))}
function armySnapshot(S){const o={};if(!S.impossible)return o;const st=armyStartMap(S);for(const k of Object.keys(st))if(S.impossible[k.split('|')[0]])o[k]=armyBrokenKey(S,k);return o}
const setImpossible=(S,side,on)=>{S.impossible=S.impossible||{};S.impossible[side]=on!==false};
// ¿Puede el modelo w (Guerrero, o Héroe si el Héroe h lo permite) usar el Aguantad firmes de h? (sin visibilidad: la comprueba el motor)
const miasma=(S,x)=>(x.kw||[]).includes('Warrior')&&S.models.some(t=>t.alive&&t.miasmaTurn===S.turn&&gap(t,x)<=6+1e-9);
function standFast(S,w,h,dist){const f=sfOf(h);
  if(h.transfixed||h.paralysed)return false;   // [01-p98] Inmovilizado no llama ¡Mantened firmes!; Paralizado tampoco [FAQ p.99]
  if(h.noStandFast)return false;   // FAQ p.73: rehusó un Desafío Heroico → no usa ¡Mantened firmes! el resto de la partida
  if(miasma(S,w))return false;   // The Tainted [02-p129]
  if((w.kw||[]).includes('Warrior')&&S.models.some(l=>l.alive&&l.sr&&l.sr['Furious Tirade']&&gap(l,h)<=6+1e-9))return false;   // Lobelia [02-p24]
  if((h.sr&&h.sr.Berserk)||(w.sr&&w.sr.Berserk))return false;   // Beorn en forma de oso [doc10-p81]
  if(/^The White Warg/i.test(h.name)&&h.sepMount&&!kwOf(w,'Warg'))return false;   // Pack Master [doc10-p95]: separado de Azog, solo los Wargs usan su Mantened firmes
  if(h.sr&&h.sr["Durin's Heir"]&&kwOf(w,'Dwarf')&&w.side===h.side)return true;   // Thráin [doc10-p20]: todo Dwarf amigo del campo se ve afectado automáticamente, incluidos Héroes
  const hkE=!!(h.sr&&h.sr['High King of the Elves']);   // Gil-galad [doc10-p61]: Mantened firmes 12" y los Héroes Elfos amigos pueden usarlo
  const gotN=!!(h.sr&&h.sr['General of the North']);   // Azog [doc10-p93]: su Mantened firmes (12") afecta también a Héroes Orcos
  const ht=h.headTaker===S.turn;   // Head Taker [02-p173]: 12" y afecta también a Héroes
  if(w.hero&&!ht&&!(f.heroes&&f.heroes(w))&&!(gotN&&kwOf(w,'Orc'))&&!(hkE&&kwOf(w,'Elf'))&&!(has(S,h,'tyrannicalRule')&&kwOf(w,'Orc')&&kwOf(w,'Mordor')))return false;   // Army of Gothmog — Tyrannical Rule [doc14-p100]
  if(h.sr&&h.sr['Automatons']&&!w.hero&&(w.kw||[]).includes('Warrior'))return false;   // Castellan [doc10-p113]: no concede Mantened firmes a Guerreros
  if(f.only&&!f.only(w))return false;
  if(S.impossible&&S.impossible[w.side]&&!(w.army&&h.army&&norm(w.army)===norm(h.army))){
    // Bonus Rangers: Rangers of the North y Dunedain pueden usar el de Arathorn, Halbarad y Aragorn - Strider [02 Rangers]
    if(!(has(S,w,'rangersStandFast')&&/Rangers? of the North|Dunedain/i.test(w.name)&&/Arathorn|Halbarad|Aragorn/i.test(h.name)))return false}
  let range=f.range||6;
  if(gotN||hkE||ht)range=Math.max(range,12);
  if(h.sr&&h.sr['Lord of Lorien'])range=Math.max(range,12);   // Celeborn [11-p72]: su ¡Mantened la posición! es de 12"
  if(/^Rohan Outrider/i.test(w.name))range=Infinity;                  // [02 Vanguard] sin límite de rango
  if(/Sharkey/i.test(h.name)&&has(S,h,'sharkeyStandFastBoard'))range=Infinity;   // [02 Sharkey's Rogues] todo el tablero
  return dist<=range+1e-9}
// Acciones Heroicas: quién puede beneficiarse (restricciones propias y Aliados Imposibles) [02-p241]
function heroicBenefit(S,h,x){const f=sfOf(h);if(miasma(S,x))return false;   // The Tainted [02-p129]
  if(/^(Bard the Bowman|Bain|Sigrid|Tilda)/i.test(h.name||'')&&(/^(Braga|Lake-town Guard Captain)/i.test(x.name||'')||(/^Lake-town Guard$/i.test(x.name||'')&&alive(S,x.side).some(b=>/^Braga/i.test(b.name||'')&&X.gap(b,x)<=3+1e-9))))return false;   // Air of Self-importance (Braga) [doc10-p46]
  if(x.sr&&x.sr['Consuming Rivalry']&&/^Gandalf the Grey/i.test(h.name))return false;
  if(x.sr&&x.sr['Family Rivalry']&&/^(Bilbo|Frodo) Baggins/i.test(h.name||''))return false;   // Lotho Sackville-Baggins [Family Rivalry]: no participa en Acciones Heroicas de Bilbo ni de Frodo Baggins   // Saruman [doc10-p85]: nunca se mueve en una Acción Heroica de Gandalf el Gris
  if((h.sr&&h.sr.Berserk)||(x.sr&&x.sr.Berserk))return false;if(f.only&&!f.only(x))return false;
  if(S.impossible&&S.impossible[x.side]&&!(x.army&&h.army&&norm(x.army)===norm(h.army)))return false;return true}
// Easterlings: una vez por partida, repetir el dado de fin de escenario si hay un Héroe Easterling vivo en el tablero [02 Easterlings]
function easterlingEndReroll(S,side){const b=S.bonus&&S.bonus[side];if(!b||!b.has('easterlingRerollEnd')||S.easterRerollUsed&&S.easterRerollUsed[side])return false;
  return S.models.some(m=>m.alive&&m.side===side&&m.hero&&has(S,m,'easterlingRerollEnd')&&!m.exited)}
// Moria: +1 Pelea a los Goblins de Moria en un Combate cuyo oponente esté Atrapado [02 Moria]. En el Duelo solo puede estarlo un Tumbado
// (siempre cuenta como Atrapado [01-p46]); el Atrapado por no poder retroceder se decide DESPUÉS del Duelo y deja de serlo al separarlos [01-p46].
const moriaFight=(S,m,foes)=>has(S,m,'moriaTrappedFight')&&kwOf(m,'Goblin')&&foes.some(x=>x.alive&&x.prone)?1:0;
// Feudos: las habilidades con * de Imrahil, Forlong, Angbor y Duinhir benefician a los modelos listados; con el Bonus «For the White City!» a TODOS los del ejército [02 Fiefdoms]
const FIEF=[{src:/Imrahil/i,who:/^(Captain|Knight|Men-at-arms) of Dol Amroth/i,range:12,k:'banner'},
 {src:/Forlong/i,who:/Axemen of Lossarnach/i,range:6,k:'rr1'},{src:/Angbor/i,who:/Clansmen of Lamedon/i,range:6,k:'fearless'},
 {src:/Duinhir/i,who:/Blackroot Vale Archers/i,range:6,k:'shoot1'}];
function fief(S,m,k){const f=FIEF.find(x=>x.k===k);if(!m.army||norm(m.army)!==norm('The Fiefdoms'))return false;
  const all=has(S,m,'fiefdomsStarAbilities');if(!all&&!f.who.test(m.name))return false;
  return S.models.some(e=>e.alive&&e.side===m.side&&f.src.test(e.name)&&norm(e.army||'')===norm('The Fiefdoms')&&(e===m?k==='banner'&&false:true)&&Math.hypot(e.pos.x-m.pos.x,e.pos.y-m.pos.y)-e.r-m.r<=f.range+1e-9)}
const auraBanner=(S,m)=>!!m.bannerAura&&S.models.some(e=>e.id===m.bannerAura.src&&e.alive&&Math.hypot(e.pos.x-m.pos.x,e.pos.y-m.pos.y)-e.r-m.r<=m.bannerAura.range+1e-9);
// Army of Thror [doc10-p18]: los Dwarves de Erebor amigos cuentan como en rango de un estandarte si Thror está a 6"
const throrBanner=(S,m)=>has(S,m,'throrBanner')&&(m.kw||[]).includes('Erebor')&&(m.kw||[]).includes('Dwarf')&&S.models.some(e=>e.alive&&e.side===m.side&&/^Thror\b/i.test(e.name||'')&&Math.hypot(e.pos.x-m.pos.x,e.pos.y-m.pos.y)-e.r-m.r<=6+1e-9);
const fiefBanner=(S,m)=>auraBanner(S,m)||throrBanner(S,m)||fief(S,m,'banner')||(has(S,m,'fiefdomsStarAbilities')&&/Imrahil/i.test(m.name)&&false);
const fiefRr1=(S,m)=>fief(S,m,'rr1'),fiefFearless=(S,m)=>fief(S,m,'fearless'),fiefShootRr1=(S,m)=>!m.moved&&fief(S,m,'shoot1');
// Azog's Legion [doc10-p92]: si Azog o Bolg es el líder de la fuerza, tiene Maestro de Batalla
const azogMoB=(S,m)=>!!(has(S,m,'azogLegionMoB')&&m.leader&&/^(Azog|Bolg)/i.test(m.name||''));
module.exports={armyKey,armyCasInc,anyArmyBroken,armySnapshot,armyBrokenKey,huntRingbearer,birdNear,srBanner,auraFearless,trollCampfireBanner,azogMoB,ambushPriority,placeWaypoints,onWaypoint,knowAllPaths,ariseRiders,legionBanner,throwAsSpear,legionFightStart,legionEndTurn,legionFightBonus,legionLeader,easterlingDuelReroll,bannerRange,bearIgnoreWound,legionCastReroll,legionAutoCourage,legionCourageReroll,legionPlus,legionRr1,volleyRange,fiefBanner,fiefRr1,fiefFearless,fiefShootRr1,moriaFight,heroicBenefit,easterlingEndReroll,standFast,setImpossible,entImmune,entBlastHitOnly,ignoresStalk,angmarTerror,mordorActive,courageBonus,bind,arnorPass,mahudPass,rivendellReroll,brokenOverride,activate,has,chargeStr,rr1Wound};
