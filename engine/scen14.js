'use strict';
// Escenarios del libro 14 «Gondor at War» (pp.10-57). Cada uno cita su página [14-pNN].
// ASUNCIONES documentadas: las posiciones de objetivos/puntos de refuerzo "como muestra el mapa" no están en el texto; se usan posiciones simétricas sobre el tablero.
const G=require('./geom');
const C14=require('./campaign14');
const FIEF_FW=m=>/^(Prince Imrahil|Hurin|Knights? of Dol Amroth)/i.test(m.name);   // campaña, Cabalgata de los Feudos ganada por el Bien: pueden desplegarse tocando el borde oeste [14-p72]
module.exports=function install(SC,HOOK,H){
const {byName,slain,side,board,exitModel,enter}=H;
const D6=S=>S.rng.d6();
const PART={};
const startOf=(S,s)=>S.start&&S.start[s]!=null?S.start[s]:side(S,s).length;
const get=(S,re)=>byName(S,re)[0];
const isOrcW=m=>/^Orc Warrior|Mordor Orc(?! Captain)|Morannon Orc/i.test(m.name)&&!/Captain/i.test(m.name);
const enterM=(S,m,edge,pt)=>{m.wounds=m.P0.W;m.prone=false;m.fled=false;m.alive=true;m.exited=false;m.reserve=false;enter(S,m,edge,pt)};
// Colocar de nuevo un Guerrero Malvado "en cualquier punto de la zona de despliegue" (decisión de la IA/jugador por S.decide)
function placeInZone(S,m,zone){const b=board(S);const opts=[];for(let i=0;i<24;i++){const p={x:Math.min(b.w-0.5,Math.max(0.5,zone.x0+(zone.x1-zone.x0)*((i*7%24)/23))),y:0.5+(b.h-1)*((i*5%24)/23)};opts.push(p)}
  const free=opts.filter(p=>S.models.every(o=>o===m||!o.alive||G.dist(o.pos,p)>=o.r+m.r+0.05));const p=S.decide('hordePlace',{model:m,S,zone},free.length?free:opts)||opts[0];
  m.wounds=m.P0.W;m.prone=false;m.fled=false;m.alive=true;m.exited=false;m.reserve=false;m.pos={x:p.x,y:p.y};m.noCharge=false;S.emit({e:'arrive',side:m.side,id:m.id,at:p,edge:'zone'},'14-horde')}
const hordes=(S,rx,zone,pg)=>{for(const m of S.models.filter(x=>x.side==='evil'&&!x.alive&&!x.exited&&!x.reserve&&rx.test(x.name)&&!x.hero)){const r=D6(S);S.emit({e:'reinforceRoll',why:'Hordas',id:m.id,dice:r,need:4},pg);if(r>=4)placeInZone(S,m,zone)}};
const pushOrcs=0;

// 1. Defence of Osgiliath [14-p10-11]
PART.defenceOsgiliath14={good:['Faramir, Captain of Gondor with bow','Madril, Captain of Ithilien','Damrod, Ranger of Ithilien','12 Warriors of Minas Tirith: 4 with shield, 4 with spear & shield, 4 with bow','12 Rangers of Gondor: 8 with no additional wargear, 4 with spear'],evil:['3 Mordor Orc Captains with shield','36 Mordor Orcs: 12 with shield, 12 with spear, 6 with two-handed weapon, 6 with Orc bow']};
SC.defenceOsgiliath14={name:'Defensa de Osgiliath',board:{w:48,h:48},turns:10,
  evaluate(S,when){const obj=S.objs||[];if(obj.length&&obj.every(o=>o.destroyed))return{winner:'evil',why:'Destruyen los tres objetivos'}
    if(when==='final'){const f=get(S,/^Faramir/i);return f&&slain(f)?{winner:'draw',why:'Faramir abatido: lo mejor para el Bien es empate'}:{winner:'good',why:'Impiden destruir los tres objetivos'}}return null}};
HOOK.defenceOsgiliath14={
  setup(S){const b=board(S);S.objs=[{x:b.w/2,y:b.h/2-12},{x:b.w/2,y:b.h/2},{x:b.w/2,y:b.h/2+12}].map((p,i)=>({id:i,pos:p,destroyed:false}));S.evilZone={x0:b.w-12,x1:b.w}},
  mustCharge(S,m){return m.side==='good'&&/^Faramir/i.test(m.name)&&!m.faramirNoCharge},
  afterMove(S,sd){if(sd==='evil')hordes(S,/Orc/i,S.evilZone,'14-p10')},
  endPhase(S){for(const o of S.objs){if(o.destroyed)continue;const t=S.models.find(m=>m.alive&&m.side==='evil'&&G.dist(m.pos,o.pos)<=m.r+0.5+0.05&&m.fightTurn!==S.turn&&m.supportTurn!==S.turn);if(t){o.destroyed=true;S.emit({e:'objectiveDestroyed',id:o.id,by:t.id},'14-p10')}}}};

// 2. Retaking of Osgiliath [14-p12-13]
PART.retakingOsgiliath={good:['Boromir, Captain of the White Tower with the Banner of Minas Tirith','Faramir, Captain of Gondor with bow','Madril, Captain of Ithilien','Damrod, Ranger of Ithilien','12 Warriors of Minas Tirith: 4 with shield, 4 with spear & shield, 4 with bow','12 Rangers of Gondor: 8 with no additional wargear, 4 with spear'],evil:['3 Mordor Orc Captains with shield','36 Mordor Orcs: 12 with shield, 12 with spear, 6 with two-handed weapon, 6 with Orc bow','1 Mordor Troll']};
SC.retakingOsgiliath={name:'Reconquista de Osgiliath',board:{w:48,h:48},
  evaluate(S,when){const bo=get(S,/^Boromir/i),fa=get(S,/^Faramir/i);const evW=!side(S,'evil').some(m=>m.alive);const both=!!bo&&!!fa&&slain(bo)&&slain(fa);
    if(evW&&both)return{winner:'draw',why:'Ambos objetivos cumplidos en el mismo turno'};
    if(evW)return{winner:'good',why:'Fuerza Malvada aniquilada'};if(both)return{winner:'evil',why:'Boromir y Faramir abatidos'};return null}};
HOOK.retakingOsgiliath={
  woundReroll(S,m,t){return t&&/^(Boromir|Faramir)/i.test(t.name)&&m.side==='evil'},                                   // los Malvados repiten las heridas fallidas contra Boromir/Faramir
  woundPlus(S,att,def){if(att.side!=='good'||!/Warrior of Minas Tirith/i.test(att.name))return 0;
    const lead=S.models.filter(l=>l.alive&&l.side==='good'&&/^(Boromir|Faramir)/i.test(l.name)&&l.charged);
    return lead.length&&att.charged&&lead.some(l=>G.dist(l.pos,att.pos)<=(C14.has(S,'forGondor6')?6:3)+l.r+att.r)?1:0}};            // ¡Por Gondor! (campaña, Defensa de Osgiliath ganada por el Bien: 6" [14-p69])

// 3. Ambush in Ithilien [14-p14-15]
PART.ambushIthilien={good:['Faramir, Captain of Gondor with bow','Madril, Captain of Ithilien','Damrod, Ranger of Ithilien','24 Rangers of Gondor: 16 with no additional wargear, 8 with spear'],evil:['2 War Mumakil of Harad each with 12 Haradrim Warriors with bow','24 Haradrim Warriors with spear']};
SC.ambushIthilien={name:'Emboscada en Ithilien',board:{w:48,h:48},
  evaluate(S,when){const mk=S.models.filter(m=>m.side==='evil'&&/Mumak/i.test(m.name)&&!/crew|Commander/i.test(m.name)&&m.isBeast!==false&&m.beastId==null);
    const beasts=S.models.filter(m=>m.side==='evil'&&/Mumak of Harad|War Mumak/i.test(m.name)&&m.isBeast);
    if(!beasts.length)return null;const onBoard=beasts.filter(m=>m.alive);if(onBoard.length)return null;
    const esc=beasts.filter(m=>m.exited&&m.exitEdge==='E').length;
    return esc===2?{winner:'evil',why:'Ambos Mûmakil salieron por el este'}:esc===0?{winner:'good',why:'Ambos Mûmakil abatidos'}:{winner:'draw',why:'Uno escapó'}}};
HOOK.ambushIthilien={
  exitEdges(S,m){return m.isBeast&&m.side==='evil'?['E']:null},
  stalk(S,m){return m.side==='good'&&S.turn<=3},
  shootRr1(S,m){return m.side==='good'&&S.turn<=3},
  gameStart(S){for(const m of S.models.filter(x=>x.side==='good'&&x.alive)){S.emit({e:'unseenHunters',id:m.id},'14-p14');if(S.freeShoot)S.freeShoot(m)}}};

// 4. Escape from Osgiliath [14-p18-19]
PART.escapeOsgiliath={good:['Faramir, Captain of Gondor with bow','Madril, Captain of Ithilien','Damrod, Ranger of Ithilien','12 Warriors of Minas Tirith: 4 with shield, 4 with spear & shield, 4 with bow','12 Rangers of Gondor: 8 with no additional wargear, 4 with spear'],evil:['Gothmog, Lieutenant of Sauron','Gothmog\'s Enforcer','Guritz, Master of Reserves','36 Morannon Orcs: 9 with shield, 9 with spear, 9 with spear & shield, 9 with no additional wargear']};
SC.escapeOsgiliath={name:'Huida de Osgiliath',board:{w:48,h:48},
  evaluate(S,when){const g=side(S,'good');const esc=g.filter(m=>m.exited&&m.exitEdge==='W').length;const fa=get(S,/^Faramir/i);
    const need=Math.ceil(startOf(S,'good')*0.33-1e-9);
    if(esc>=need){return fa&&fa.exited&&fa.exitEdge==='W'?{winner:'good',why:'Escapa el 33% y Faramir'}:fa&&slain(fa)?{winner:'draw',why:'Escapa el 33% pero Faramir cayó'}:{winner:'good',why:'Escapa el 33%'}}
    if(!g.some(m=>m.alive)){return{winner:fa&&fa.exited&&fa.exitEdge==='W'?'draw':'evil',why:'No escapa el 33%'}}return null}};
HOOK.escapeOsgiliath={
  exitEdges(S,m){return m.side==='good'?['W']:null},
  afterMove(S,sd){if(sd==='evil'){const b=board(S);for(const m of S.models.filter(x=>x.side==='evil'&&!x.alive&&!x.exited&&!x.reserve&&!x.hero)){const r=D6(S);S.emit({e:'reinforceRoll',why:'Hordas sin fin',id:m.id,dice:r,need:4},'14-p18');if(r>=4){const edge=S.decide('reinforceEdge',{model:m,S},['E','W']);enterM(S,m,edge)}}}},
  turnStart(S){const g=S.models.filter(m=>m.alive&&m.side==='good'&&!(m.hero&&0));if(!g.length)return;const t=S.decide('nazgulTarget',{S},g.filter(m=>!m.hero));if(!t)return;const r=D6(S);S.emit({e:'nazgul',id:t.id,dice:r,need:3},'14-p18');if(r>=3){t.noMoveTurn=S.turn;t.noShootTurn=S.turn;t.paralysedFear=S.turn}}};
// 5. The White Rider [14-p19-20]
PART.whiteRider={good:['Faramir, Captain of Gondor with bow on horse','Gandalf the White on Shadowfax','12 Knights of Minas Tirith with shield'],evil:['3 Ringwraiths on Fell Beast, each with 2 Might, 14 Will and 2 Fate']};
SC.whiteRider={name:'El Jinete Blanco',board:{w:48,h:48},
  evaluate(S,when){const f=get(S,/^Faramir/i),g=get(S,/^Gandalf/i);
    if(f&&f.exited&&f.exitEdge==='W')return g&&slain(g)?{winner:'draw',why:'Faramir cruza las puertas pero Gandalf cayó'}:{winner:'good',why:'Faramir cruza las puertas de Minas Tirith'};
    if(f&&slain(f))return{winner:'evil',why:'Faramir abatido'};return null}};
HOOK.whiteRider={
  setup(S){for(const m of S.models.filter(x=>x.side==='evil')){m.alive=false;m.reserve=true;m.exited=false}},
  priority(S){return S.turn===1?'good':null},                                                         // Prioridad automática el primer turno
  afterMove(S,sd){if(sd==='evil'&&S.turn===1)for(const m of S.models.filter(x=>x.side==='evil'&&x.reserve)){m.reserve=false;const b=board(S);const pt=S.decide('wingedEntry',{model:m,S},[b.h*0.2,b.h*0.35,b.h*0.5,b.h*0.65,b.h*0.8]);enterM(S,m,'E',pt)}},   // Flight of the Nazgûl: al final del primer Movimiento Malvado, por Refuerzos
  exitEdges(S,m){if(m.side!=='good')return[];const b=board(S);return Math.abs(m.pos.y-b.h/2)<=GATE?['W']:[]}};      // solo por las puertas (centro del borde oeste)
const GATE=3;                                                                                           // ASUNCIÓN: puertas de 6" de ancho centradas

// 6. Faramir's Charge [14-p21-22]
PART.faramirsCharge={good:['Faramir, Captain of Gondor with bow on horse','12 Knights of Minas Tirith with shield'],evil:['Gothmog, Lieutenant of Sauron','12 Orc Trackers','12 Morannon Orcs: 3 with shield, 3 with spear, 3 with spear & shield, 3 with no additional wargear']};
SC.faramirsCharge={name:'La carga de Faramir',board:{w:48,h:48},
  evaluate(S){const g=side(S,'good').some(m=>m.alive),e=side(S,'evil').some(m=>m.alive);if(!g&&!e)return{winner:'draw',why:'Ambos aniquilados'};if(!e)return{winner:'good',why:'Fuerza Malvada aniquilada'};if(!g)return{winner:'evil',why:'Fuerza Buena aniquilada'};return null}};
const tracker=m=>m.side==='evil'&&/Orc Tracker/i.test(m.name)&&m.missile==='Orc bow';
HOOK.faramirsCharge={
  rangeBonus(S,m,w){return tracker(m)&&w&&w.range===18?18:0},                                       // Volley Fire: hasta 36"
  shootNeed(S,m,t){return tracker(m)&&G.gap(m,t)>18+1e-9?6:0},                                     // más allá de 18": solo con 6
  shootWoundPlus(S,m,t){return tracker(m)&&G.gap(m,t)<=12+1e-9?1:0}};                              // Lethal Shot: +1 herir a 12" o menos

// 7. Pelargir: la huida de los Corsarios [14-p23-24] (título del libro en p23)
PART.pelargirRout={good:['Aragorn - Strider with Anduril, Flame of the West','Legolas Greenleaf','Gimli, son of Gloin','Harbarad with Banner of Arwen Evenstar','Elladan & Elrohir','The King of the Dead','2 Heralds of the Dead','Angbor the Fearless','20 Warriors of the Dead','12 Clansmen of Lamedon'],evil:['Dalamyr, Fleetmaster of Umbar','Delgamar, Gatemaster of Umbar','2 Corsair Captains','2 Corsair Bo\'suns','36 Corsairs of Umbar: 12 with shield, 12 with spear, 12 with bow','12 Corsair Arbalesters','12 Corsair Reavers']};
const corsairHero=m=>m.side==='evil'&&m.hero&&/Corsair|Dalamyr|Delga Mar/i.test(m.name);
SC.pelargirRout={name:'Pelargir: la huida de los Corsarios',board:{w:48,h:48},
  evaluate(S,when){const hs=S.models.filter(corsairHero);const esc=hs.filter(m=>m.exited&&m.exitEdge==='E');
    const lead=esc.some(m=>/Dalamyr|Delga Mar/i.test(m.name));const bothDead=['Dalamyr','Delga Mar'].every(n=>hs.some(m=>m.name.indexOf(n)===0&&slain(m)));
    const none=hs.length&&!hs.some(m=>m.alive||m.reserve);
    if(!none)return null;                                                                          // dura hasta que no queden Héroes Corsarios en el tablero
    if(esc.length>=3&&lead)return{winner:'evil',why:'Tres Héroes Corsarios huyen, incluido Dalamyr o Delgamar'};
    if(esc.length>=3&&bothDead)return{winner:'draw',why:'Tres huyen pero Dalamyr y Delgamar han muerto'};
    return{winner:'good',why:'Impiden la huida'}}};
HOOK.pelargirRout={
  exitEdges(S,m){if(!corsairHero(m))return[];const b=board(S);return Math.abs(m.pos.y-b.h/2)<=EXIT_X?['E']:[]},      // solo por el punto X
  courageMod(S,m){if(!(m.side==='evil'&&/Corsair|Dalamyr|Delga Mar/i.test(m.name)))return 0;const k=S.models.find(x=>x.alive&&/^The King of the Dead/i.test(x.name));return k&&G.gap(m,k)<=6+1e-9?-1:0}};    // ¡El Rey de los Muertos ha venido!
const EXIT_X=1.5;                                                                                      // ASUNCIÓN: pasarela de 3" centrada en el borde este

// 8. Atop the Walls [14-p25-26]
PART.atopWalls={good:['Gandalf the White','Peregrin Took, Guard of the Citadel','Irolas, Captain of the Guard','Beregond','24 Warriors of Minas Tirith: 8 with shield, 8 with spear & shield, 8 with bow'],evil:['Zagdish, Orc Captain','2 Orc Captains with shield','36 Mordor Orc Warriors: 12 with shield, 12 with spear, 6 with Orc bow, 6 with two-handed weapon']};
SC.atopWalls={name:'Sobre las murallas',board:{w:24,h:24},
  evaluate(S,when){if(when==='immediate')return null;const g=get(S,/^Gandalf/i),dead=g&&slain(g),n=(S.orcsSlain||0)>=(C14.has(S,'slay35')?35:30);
    if(dead&&n)return{winner:'draw',why:'Ambos cumplen su objetivo en el mismo turno'};
    if(n)return{winner:'good',why:(C14.has(S,'slay35')?35:30)+' Orcos abatidos'};if(dead)return{winner:'evil',why:'Gandalf abatido'};return null}};
HOOK.atopWalls={
  setup(S){S.orcsSlain=0},
  onDeath(S,m,by){if(m.side==='evil'&&(m.kw||[]).includes('Orc'))S.orcsSlain=(S.orcsSlain||0)+1},
  mustCharge(S,m){return m.side==='good'&&/^Gandalf/i.test(m.name)},
  banner(S,f,sd){if(sd!=='good'||!(f.kw||[]).includes('Gondor')||(f.hero))return false;const g=S.models.find(x=>x.alive&&/^Gandalf/i.test(x.name)&&x.charged);return !!g&&G.gap(f,g)<=12+1e-9},   // El Mago Blanco
  afterMove(S,sd){if(sd!=='evil')return;const b=board(S);for(const m of S.models.filter(x=>x.side==='evil'&&!x.alive&&!x.exited&&!x.reserve&&/Orc Warrior/i.test(x.name)&&!x.hero)){
      const pt=S.decide('hordeEntry',{model:m,S},[0,1,2,3,4].map(i=>(i+0.5)*b.h/5));enterM(S,m,'E',pt)}}};              // Hordas de Mordor: vuelven por el borde este

// 9. The Courtyard of Minas Tirith [14-p27-28] (título en p27)
PART.courtyardMT={good:['Gandalf the White on Shadowfax','Hurin the Tall, Warden of the Keys','Ingold, Warden of the Rammas Echor','Irolas, Captain of the Guard','Beregond','36 Warriors of Minas Tirith: 12 with shield, 12 with spear & shield, 12 with bow'],evil:['Goroth, Captain of the Morannon','Zagdish, Orc Captain','2 Morannon Orc Captains with shield','36 Morannon Orcs: 9 with shield, 9 with spear, 9 with spear & shield, 9 with no additional wargear','3 Mordor Trolls']};
SC.courtyardMT={name:'El patio de Minas Tirith',board:{w:48,h:48},turns:8,
  evaluate(S,when){if(when!=='final')return null;const b=board(S),c={x:b.w/2,y:b.h/2};const near=sd=>S.models.filter(m=>m.alive&&m.side===sd&&G.dist(m.pos,c)<=6+m.r*0).length;
    const g=near('good'),e=near('evil'),ga=get(S,/^Gandalf/i);let w=g>e?'good':e>g?'evil':'draw';if(w==='good'&&ga&&slain(ga))w='draw';return{winner:w,why:`Modelos a ≤6" del centro: Bien ${g}, Mal ${e}`+(ga&&slain(ga)?' (Gandalf abatido)':'')}}};
HOOK.courtyardMT={
  courageToChargeSauron(S,m,t){return m.side==='good'&&t&&/Mordor Troll/i.test(t.name)},                  // ¡Mantendréis vuestra posición!: sin prueba de Valor para cargar a un Trol de Mordor
  afterMove(S,sd){if(sd!=='evil')return;const b=board(S);for(const m of S.models.filter(x=>x.side==='evil'&&!x.alive&&!x.exited&&!x.reserve&&/Orc Warrior|Morannon Orc(?! Captain)/i.test(x.name)&&!x.hero&&!/Captain/i.test(x.name)))enterM(S,m,'E',b.h/2)}};   // Hordas: desde el centro del borde este

// 10. The Streets of Minas Tirith [14-p29-30] (título en p29)
PART.streetsMT={good:['Gandalf the White on Shadowfax','Peregrin Took, Guard of the Citadel','Hurin the Tall, Warden of the Keys','Ingold, Warden of the Rammas Echor','Irolas, Captain of the Guard','36 Warriors of Minas Tirith: 12 with shield, 12 with spear & shield, 12 with bow'],evil:['Goroth, Captain of the Morannon','Zagdish, Orc Captain','1 Morannon Orc Captain with shield','36 Morannon Orcs: 9 with shield, 9 with spear, 9 with spear & shield, 9 with no additional wargear','3 Mordor Trolls']};
const removed=m=>!!m&&(!m.alive);
const pipOut=(S,p,g)=>!!p&&(p.exited||(p.riding&&g&&g.exited));
SC.streetsMT={name:'Las calles de Minas Tirith',board:{w:48,h:48},
  evaluate(S,when){const g=get(S,/^Gandalf/i),p=get(S,/^Peregrin/i);S.exitT=S.exitT||{};
    if(g&&g.exited&&S.exitT.g==null)S.exitT.g=S.turn;if(pipOut(S,p,g)&&S.exitT.p==null)S.exitT.p=S.turn;
    if(when==='immediate')return null;
    const rem=removed(g)||removed(p);if(!rem&&when!=='final')return null;
    const goodAch=!!(g&&g.exited&&g.exitEdge==='W'&&pipOut(S,p,g)&&(p.exitEdge==='W'||(p.riding&&g.exitEdge==='W'))&&S.exitT.g===S.exitT.p);
    const gd=S.models.filter(m=>m.side==='good'),alive=gd.filter(m=>m.alive).length;const evilAch=alive<=Math.floor(gd.length*0.25+1e-9);
    if(goodAch===evilAch)return{winner:'draw',why:goodAch?'Ambos cumplen':'Ninguno cumple'};return goodAch?{winner:'good',why:'Gandalf y Pippin salen por el oeste el mismo turno'}:{winner:'evil',why:'Bien reducido al 25%'}}};
HOOK.streetsMT={
  setup(S){const p=get(S,/^Peregrin/i);if(p){p.sr=p.sr||{};p.sr['Stalk Unseen']=true}},                    // Pippin cuenta como con capa élfica
  chargeTargetOk(S,m,t){if(!(m.side==='evil'&&t&&/^Peregrin/i.test(t.name)))return true;S.pipCh=S.pipCh||{};const k=m.id+':'+S.turn;if(!(k in S.pipCh)){const r=D6(S);S.emit({e:'pippinCharge',id:m.id,dice:r,need:6},'14-p30');S.pipCh[k]=r===6}return S.pipCh[k]},
  canEnter(S,m,dest){if(!/^Gandalf/i.test(m.name)||m.side!=='good')return true;const b=board(S);return S.pipReached||dest.x>=b.w/2},   // Gandalf no entra en la mitad oeste hasta que Pippin lo alcance
  afterMove(S){const g=get(S,/^Gandalf/i),p=get(S,/^Peregrin/i);if(g&&p&&g.alive&&p.alive&&G.touching(g,p))S.pipReached=true},
  endPhase(S){const g=get(S,/^Gandalf/i),p=get(S,/^Peregrin/i);if(!g||!p||!g.alive||!p.alive)return;if(G.touching(g,p))S.pipReached=true;
    if(g.cav&&g.mount&&!p.riding&&G.touching(g,p)&&!g.passengers&&S.decide('pippinMount',{model:p,carrier:g,S},[true,false])){p.riding=true;p.inHowdah=true;p.cavRide=true;p.beastId=g.id;p.pos={x:g.pos.x,y:g.pos.y};g.passengers=[p];S.emit({e:'passengerMount',id:p.id,cav:g.id,res:'free'},'14-p30')}}};     // Fase Final: Pippin monta en Sombragrís como pasajero

// 11. Charge of the Rohirrim [14-p33-34]
PART.chargeRohirrim={good:['Theoden, King of Rohan, with heavy armour, shield and armoured horse','Eomer, Marshall of the Riddermark, with armoured horse, shield and throwing spears','Dernhelm','Gamling, Captain of Rohan, with horse and Royal Standard of Rohan','Deorwine, Chief of the Kings Knights','Elfhelm, Captain of Rohan, with horse','24 Riders of Rohan: 16 with no additional wargear and 8 with throwing spears'],evil:['Gothmog, Lieutenant of Sauron',"Gothmog's Enforcer",'2 Morannon Orc Captains with shield','36 Morannon Orcs: 9 with shield, 9 with spear, 9 with spear & shield, 9 with no additional wargear']};
SC.chargeRohirrim={name:'La carga de los Rohirrim',board:{w:48,h:48},
  evaluate(S,when){if(when==='immediate')return null;const th=get(S,/^Theoden/i),eo=get(S,/^Eomer/i),go=get(S,/^Gothmog(?!'s)/i);const st=startOf(S,'evil');
    const evAlive=side(S,'evil').filter(m=>m.alive).length;const goodAch=evAlive<st*0.25-1e-9,evilAch=!!th&&!!eo&&slain(th)&&slain(eo);
    const esc=!!go&&go.exited&&go.exitEdge==='S';
    if(goodAch&&evilAch)return{winner:'draw',why:'Ambos cumplen su objetivo en el mismo turno'};
    if(goodAch)return esc?{winner:'draw',why:'Gothmog escapó: lo mejor para el Bien es empate'}:{winner:'good',why:'Fuerza Malvada por debajo del 25%'};
    if(evilAch)return{winner:'evil',why:'Théoden y Eomer abatidos'};return null}};
HOOK.chargeRohirrim={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length}},
  priority(S){return 'good'},                                                                           // el Bien siempre cuenta como con Prioridad
  mustCharge(S,m){return m.side==='good'},                                                              // los modelos Buenos siempre deben cargar si pueden
  exitEdges(S,m){if(m.side!=='evil'||!/^Gothmog(?!')/i.test(m.name))return[];const st=startOf(S,'evil');return side(S,'evil').filter(x=>x.alive).length<st*0.5-1e-9?['S']:[]}};   // Gothmog: solo con menos del 50% de la fuerza Malvada

// 12. Denethor's Madness [14-p35-36]
// ASUNCIONES: tablero 48x48; pira = círculo de radio 1.5" (el texto no da su tamaño); N = y alto; el pasillo (12" desde el borde norte, 6" de ancho, centrado) abre al sur.
const PYRE_R=1.5;
const pyreOf=S=>S.pyre||{x:24,y:3};
const faramirOf=S=>S.models.find(m=>m.faramirObj);
const faramirOnPyre=(S,f)=>f&&f.koObj&&!f.koObj.holder&&G.dist(f.pos,pyreOf(S))<=PYRE_R+1e-9;
const touchPyre=(S,m)=>G.dist(m.pos,pyreOf(S))<=m.r+PYRE_R+0.02;
PART.denethorsMadness={good:['Gandalf the White on Shadowfax','Peregrin Took, Guard of the Citadel','Beregond','Faramir, Captain of Gondor'],evil:['Denethor, Steward of Gondor','4 Citadel Guard']};
SC.denethorsMadness={name:'La locura de Denethor',board:{w:48,h:48},turns:8,
  evaluate(S,when){if(when!=='final')return null;const f=faramirOf(S);if(!f)return{winner:'evil',why:'Faramir perdido'};
    const gap=G.dist(f.pos,pyreOf(S))-PYRE_R-f.r;return gap<=1+1e-9?{winner:'evil',why:'Faramir sobre la pira o a 1" de ella al final del turno 8'}:{winner:'good',why:'Faramir a más de 1" de la pira'}}};
HOOK.denethorsMadness={
  setup(S){const b=board(S);S.pyre={x:b.w/2,y:3,r:PYRE_R};
    const W=(x,y0,y1)=>({type:'obstacle',kind:'wall',scalable:false,h:6,a:{x,y:y0},b:{x,y:y1}});
    S.terrain=(S.terrain||[]).concat([W(b.w/2-3,b.h,b.h-12),W(b.w/2+3,b.h,b.h-12)]);                 // pasillo infranqueable [14-p35]
    const g=get(S,/^Gandalf/i);if(g){if(g.sr)delete g.sr['Staff of Power'];g.noStaff=true;for(const [k,pk] of [['might','M'],['will','Wi'],['fate','Fa']]){g[k]=1;if(g.P)g.P[pk]=1;if(g.P0)g.P0[pk]=1}}},   // sin Bastón de Poder; 1 de Poder, Voluntad y Destino
  gameStart(S){const g=get(S,/^Gandalf/i),p=get(S,/^Peregrin/i),f=get(S,/^Faramir/i);
    if(g&&p&&g.cav&&g.mount){p.riding=true;p.inHowdah=true;p.cavRide=true;p.beastId=g.id;p.pos={x:g.pos.x,y:g.pos.y};g.passengers=[p];S.emit({e:'passengerMount',id:p.id,cav:g.id,res:'start'},'14-p35')}   // Pippin empieza de pasajero en Sombragrís
    if(f){f.faramirObj=true;f.objectModel=true;f.paralysed=true;f.prone=true;f.koObj={id:'ko'+f.id,pos:{x:f.pos.x,y:f.pos.y},heavy:true,holder:null,model:f,ko:true};S.emit({e:'faramirPyre',id:f.id},'14-p35')}},   // Faramir inconsciente = Objeto Pesado
  cannotMove(S,m){return /^Denethor/i.test(m.name)&&!S.faramirRemoved},                              // Denethor no se mueve hasta que se retire a Faramir de la pira
  noShoot(S,m){return m.side==='good'},                                                               // Terreno Sagrado: el Bien no dispara
  cannotStrike(S,a,t){return a.side==='good'},                                                        // ...ni Golpea al ganar un Duelo (Denethor y su guardia, Malvados, sí)
  afterAction(S,m){const f=faramirOf(S);if(!f||!f.koObj)return;const o=f.koObj,OB=require('./game').OB;
    for(const c of S.models)if(c.carrying===o&&c.alive)f.pos={x:c.pos.x,y:c.pos.y};
    if(!m.alive||m.paralysed||m.cav&&!(m.sr&&m.sr['Expert Rider']))return;
    if(m.carrying===o){                                                                               // portador Malvado en contacto con la pira: puede dejarlo tumbado sobre ella
      if(m.side==='evil'&&touchPyre(S,m)&&S.decide('faramirPlace',{model:m,S},[true,false])){o.holder=null;m.carrying=null;const P=pyreOf(S);f.pos={x:P.x,y:P.y};f.prone=true;o.pos={x:P.x,y:P.y};m.moved=m.moveAllow;S.emit({e:'faramirPlaced',by:m.id},'14-p35')}return}
    if(m.carrying||o.holder)return;
    if(faramirOnPyre(S,f)){                                                                           // sobre la pira: solo un modelo Bueno en contacto con la pira puede retirarlo y no se mueve más
      if(m.side==='good'&&!m.cav&&touchPyre(S,m)&&S.decide('pickUp',{model:m,S},[true,false])){OB.pickUp(S,m,o);o.heavy=true;S.faramirRemoved=true;f.pos={x:m.pos.x,y:m.pos.y};m.moved=m.moveAllow;S.emit({e:'faramirRemoved',by:m.id},'14-p35')}return}
    if(OB.canPick(S,m,o)&&S.decide('pickUp',{model:m,S},[true,false])){OB.pickUp(S,m,o);o.heavy=true;f.pos={x:m.pos.x,y:m.pos.y}}}};

// 13. War Beasts from the South [14-p37-38]
// ASUNCIONES: «Théoden en el punto del mapa» = centro de la zona de despliegue Buena; el texto no fija límite de turnos (se pone 40 como tope de seguridad; al tope se aplica el recuento de Mûmakil).
PART.warBeastsSouth={good:['Theoden, King of Rohan, with heavy armour, shield and armoured horse','Eomer, Marshall of the Riddermark, with armoured horse, shield and throwing spears','Dernhelm','Gamling, Captain of Rohan, with horse','Deorwine, Chief of the Kings Knights','24 Riders of Rohan: 16 with no additional wargear and 8 with throwing spears'],evil:['The Mumak War Leader, with 12 Haradrim Warriors in the Howdah','2 War Mumakil of Harad, each with a Mahud Beastmaster and 12 Haradrim Warriors in the Howdah']};
const mumakAlive=S=>S.models.filter(m=>m.alive&&m.isBeast&&/Mumak/i.test(m.name)).length;
SC.warBeastsSouth={name:'Bestias de guerra del sur',board:{w:48,h:48},turns:40,
  evaluate(S,when){if(when==='immediate')return null;const stG=startOf(S,'good');const goodDown=side(S,'good').filter(m=>m.alive).length<=stG*0.25+1e-9;const evWiped=!side(S,'evil').some(m=>m.alive);
    if(!goodDown&&!evWiped&&when!=='final')return null;
    const n=mumakAlive(S),wl=get(S,/Mumak War ?leader/i),wlSlain=!!wl&&slain(wl);
    let r=n===0?'good':n>=2?'evil':'draw';if(r==='evil'&&wlSlain)r='draw';                              // si el War Leader cae, lo mejor para el Mal es empate
    return{winner:r,why:'Mûmakil vivos: '+n+(wlSlain?' (War Leader abatido)':'')}}};
HOOK.warBeastsSouth={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length}},
  courageToChargeSauron(S,m,t){return m.side==='good'&&t&&t.isBeast&&/Mumak/i.test(t.name)}};           // ¡Muerte!: los Buenos superan solos la prueba de Valor para cargar a un Mûmak

// 14. The Horse and the Serpent [14-p39-40]
// ASUNCIONES: Théoden/Suladan en el centro de su zona de despliegue («punto del mapa»); sin límite de turnos en el texto (tope 40; al tope, empate).
PART.horseAndSerpent={good:['Theoden, King of Rohan, with heavy armour, shield and armoured horse','Deorwine, Chief of the Kings Knights','24 Riders of Rohan: 16 with no additional wargear and 8 with throwing spears'],evil:['Suladan the Serpent Lord on armoured horse','Raza, Fang of the Serpent','Haradrim Captain','12 Serpent Riders','24 Haradrim Warriors: 12 with bow, 12 with spear']};
SC.horseAndSerpent={name:'El caballo y la serpiente',board:{w:48,h:48},turns:40,
  evaluate(S,when){if(when==='immediate')return null;const th=get(S,/^Theoden/i),su=get(S,/^Suladan/i);const t=!!th&&slain(th),u=!!su&&slain(su);
    if(t&&u)return{winner:'draw',why:'Ambos señores abatidos'};if(u)return{winner:'good',why:'Suladan abatido'};if(t)return{winner:'evil',why:'Théoden abatido'};
    return when==='final'?{winner:'draw',why:'Tope de turnos sin que caiga ningún señor'}:null}};
const duelist=m=>/^Theoden/i.test(m.name)||/^Suladan/i.test(m.name);
HOOK.horseAndSerpent={
  serpentTargets(S,m){return 2},                                                                        // Proteged al Señor Serpiente: Raza elige dos objetivos
  mustCharge(S,m){return duelist(m)},                                                                   // Duelo de Reyes: deben cargarse mutuamente si pueden
  restrictCharges(S,m,c){if(!duelist(m))return c;const other=c.filter(x=>x.target&&duelist(x.target)&&x.target.side!==m.side);return other.length?other:c}};

// 15. Death of the King [14-p41-42]
// ASUNCIONES: el texto no limita turnos (tope 40; al tope, empate); el Rey Brujo llega «al final de la Fase de Movimiento Malvada del turno siguiente» y puede cargar (se le da un movimiento propio con carga permitida).
PART.deathOfKing={good:['Theoden, King of Rohan, with heavy armour, shield and armoured horse','12 Riders of Rohan: 8 with no additional wargear and 4 with throwing spears'],evil:['The Witch-king of Angmar with Crown of Morgul, Fell Beast, 2 Might, 14 Will and 2 Fate','Morannon Orc Captain with shield','12 Morannon Orcs: 3 with shield, 3 with spear, 3 with spear & shield, 3 with no additional wargear']};
SC.deathOfKing={name:'La muerte del Rey',board:{w:48,h:48},turns:40,
  evaluate(S,when){if(when==='immediate')return null;const th=get(S,/^Theoden/i),wk=get(S,/^The Witch-king/i);const t=!!th&&slain(th),w=!!wk&&slain(wk);
    if(t&&w)return{winner:'draw',why:'Théoden y el Rey Brujo abatidos'};if(w)return{winner:'good',why:'Rey Brujo abatido'};if(t)return{winner:'evil',why:'Théoden abatido'};
    return when==='final'?{winner:'draw',why:'Tope de turnos sin que caiga ninguno'}:null}};
HOOK.deathOfKing={
  setup(S){const wk=get(S,/^The Witch-king/i);if(wk){wk.alive=false;wk.reserve=true;wk.exited=false;S.wkArrive=0}},                    // el Rey Brujo se aparta para más tarde
  endPhase(S){const wk=get(S,/^The Witch-king/i);if(!wk||!wk.reserve||S.wkArrive)return;const r=D6(S);const cb=C14.has(S,'wkArrival1')?1:0;S.emit({e:'wkArrivalRoll',dice:r,turn:S.turn,total:r+S.turn+cb},'14-p41');if(r+S.turn+cb>=7)S.wkArrive=S.turn+1},   // al final de cada turno: D6 + nº de turno ≥ 7 → llega el turno siguiente
  afterMove(S,sd){if(sd!=='evil'||!S.wkArrive||S.wkArrive!==S.turn)return;const wk=get(S,/^The Witch-king/i);if(!wk||!wk.reserve)return;
    const b=board(S);const edge=S.decide('wkEdge',{model:wk,S},['N','S','E','W']);const pt=edge==='N'||edge==='S'?b.w/2:b.h/2;
    wk.reserve=false;wk.wounds=wk.P0.W;wk.prone=false;wk.alive=true;wk.exited=false;if(!S.models.includes(wk))S.models.push(wk);
    const pos=edge==='W'?{x:0,y:pt}:edge==='E'?{x:b.w,y:pt}:edge==='S'?{x:pt,y:0}:{x:pt,y:b.h};wk.pos=pos;wk.noCharge=false;wk.moved=0;wk.moveAllow=wk.P0.Mv;     // puede cargar el turno en que llega
    S.emit({e:'arrive',side:'evil',id:wk.id,at:pos,edge},'14-p41');require('../engine/game').moveGroup(S,'evil',[wk]);S.wkArrive=-1},
  onDeath(S,m,by){if(!by||!by.alive||!/^Theoden/i.test(by.name)||m.side===by.side)return;                                                    // El Rey de Rohan: al abatir a un enemigo recupera 1 Poder, Voluntad o Destino gastado
    const o=[];if(by.might<by.P0.M)o.push('might');if(by.will<by.P0.Wi)o.push('will');if(by.fate<by.P0.Fa)o.push('fate');if(!o.length)return;
    const k=S.decide('theodenRegain',{model:by,S},o);by[k]++;S.emit({e:'theodenRegain',id:by.id,stat:k},'14-p41')}};

// 16. The Ride of the Fiefdoms [14-p44-45]
// ASUNCIONES: el texto no limita turnos (tope 40; al tope, empate); «los modelos apartados» son los Orcos Guerreros (Morannon Orcs) abatidos; entran por los bordes E, N o S de la mitad este (los puntos de entrada se eligen entre varios).
PART.rideFiefdoms={good:['Prince Imrahil of Dol Amroth with lance and armoured horse','Forlong the Fat','Hurin the Tall, Warden of the Keys with horse','12 Knights of Dol Amroth with armoured horse and lance','12 Axemen of Lossarnach'],evil:['Gothmog, Lieutenant of Sauron',"Gothmog's Enforcer",'Morannon Orc Captain with shield','36 Morannon Orcs: 9 with shield, 9 with spear, 9 with spear & shield, 9 with no additional wargear','Mordor Troll']};
SC.rideFiefdoms={name:'La cabalgata de los Feudos',board:{w:48,h:48},turns:40,
  evaluate(S,when){if(when==='immediate')return null;const im=get(S,/^Prince Imrahil/i),hu=get(S,/^Hurin/i),fo=get(S,/^Forlong/i);
    const goodAch=(S.evilSlain||0)>=30,evilAch=!!im&&!!hu&&!!fo&&slain(im)&&slain(hu)&&slain(fo);
    if(goodAch&&evilAch)return{winner:'draw',why:'Ambos cumplen su objetivo en el mismo turno'};
    if(evilAch)return{winner:'evil',why:'Imrahil, Hurin y Forlong abatidos'};
    if(goodAch)return im&&slain(im)?{winner:'draw',why:'30 Malvados abatidos pero Imrahil cayó: lo mejor para el Bien es empate'}:{winner:'good',why:'30 o más Malvados abatidos'};
    return when==='final'?{winner:'draw',why:'Tope de turnos sin cumplir ningún objetivo'}:null}};
HOOK.rideFiefdoms={
  setup(S){S.evilSlain=0},
  onDeath(S,m,by){if(m.side==='evil'){S.evilSlain=(S.evilSlain||0)+1}},                                                                       // cuenta cada Malvado abatido (también los que vuelven y caen otra vez)
  freeHeroicMove(S,h){return/^Prince Imrahil/i.test(h.name)},                                                                                  // El deber del Príncipe: Movimiento Heroico gratis
  mustCharge(S,m){return/^Prince Imrahil/i.test(m.name)},                                                                                      // ...y siempre debe cargar si puede
  afterMove(S,sd){if(sd!=='evil')return;const b=board(S);                                                                                      // Las hordas de Mordor: al final de cada Movimiento Malvado los Orcos abatidos entran por un borde de la mitad malvada
    for(const m of S.models.filter(x=>x.side==='evil'&&!x.alive&&!x.exited&&!x.reserve&&isOrcW(x)&&!x.hero)){
      const opts=[];for(const f of [0.1,0.3,0.5,0.7,0.9]){opts.push({edge:'E',pt:b.h*f});opts.push({edge:'N',pt:b.w/2+b.w/2*f});opts.push({edge:'S',pt:b.w/2+b.w/2*f})}
      const o=S.decide('hordeEntry',{model:m,S},opts);enterM(S,m,o.edge,o.pt);S.emit({e:'hordeEntry',id:m.id,edge:o.edge},'14-p45')}}};

// 17. The Grief of Eomer [14-p47-48]
// ASUNCIONES: el texto no limita turnos (tope 40; al tope, empate); los refuerzos Buenos entran «desde el centro del borde oeste»: cada uno elige un punto de entrada libre cercano al centro (±12") que esté libre; «reducir al 25%» = igual o menos.
PART.griefEomer={good:['Eomer, Marshal of the Riddermark','Prince Imrahil of Dol Amroth with lance and armoured horse','Hurin the Tall, Warden of the Keys with horse','6 Warriors of Rohan with shield','12 Knights of Dol Amroth with lance and armoured horse'],evil:['Gothmog, Lieutenant of Sauron',"Gothmog's Enforcer",'36 Morannon Orcs: 9 with shield, 9 with spear, 9 with spear & shield, 9 with no additional wargear','Mordor Troll']};
SC.griefEomer={name:'La pena de Eomer',board:{w:48,h:48},turns:40,
  evaluate(S,when){if(when==='immediate')return null;const eo=get(S,/^Eomer/i);const st=startOf(S,'evil');
    const goodAch=side(S,'evil').filter(m=>m.alive).length<=st*0.25+1e-9,evilAch=!!eo&&slain(eo);
    if(goodAch&&evilAch)return{winner:'draw',why:'Ambos cumplen su objetivo en el mismo turno'};if(evilAch)return{winner:'evil',why:'Eomer abatido'};if(goodAch)return{winner:'good',why:'Fuerza Malvada reducida al 25% o menos'};
    return when==='final'?{winner:'draw',why:'Tope de turnos sin cumplir ningún objetivo'}:null}};
const EOMER_AWAY=m=>!/^Eomer/i.test(m.name)&&!/^Warriors? of Rohan/i.test(m.name);
HOOK.griefEomer={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};for(const m of S.models.filter(x=>x.side==='good'&&EOMER_AWAY(x)&&!(S.campFW&&FIEF_FW(x)))){m.alive=false;m.reserve=true;m.exited=false}},   // el resto del Bien se aparta para más tarde
  mustCharge(S,m){return/^Eomer/i.test(m.name)},                                                                                                  // Furia de Eomer: debe cargar si puede
  woundReroll(S,m,t){return/^Eomer/i.test(m.name)&&S.phase==='fight'},                                                                            // ...y repite las heridas fallidas en la Fase de Lucha
  afterMove(S,sd){if(sd!=='good'||S.turn!==(C14.has(S,'reinf2')?2:1)||S.rideDone)return;S.rideDone=true;const b=board(S);const used=[];                                   // Cabalgata de Dol Amroth: al final del primer Movimiento Bueno entran por el centro del borde oeste
    const ride=S.models.filter(x=>x.side==='good'&&x.reserve&&!x.exited).sort((a,c)=>(c.hero?1:0)-(a.hero?1:0));
    for(const m of ride){const pts=[];for(let k=0;k<=8;k++)for(const sg of (k?[1,-1]:[1]))pts.push(b.h/2+sg*k*1.5);const free=pts.filter(p=>!used.some(u=>Math.abs(u-p)<m.r*2+0.05));const pt=S.decide('rideEntry',{model:m,S},free.length?free:pts);used.push(pt);enterM(S,m,'W',pt);S.emit({e:'rideOfDolAmroth',id:m.id},'14-p47')}}};

// 18. Defend the Gate [14-p49-50]
// ASUNCIONES: «las puertas» = segmento del borde oeste a ≤3" del centro (GATE); un Malvado «sale» solo por ahí; el comandante Haradrim del Mûmak (necesario para llevarlo) no figura en el texto; Imrahil... n/a.
PART.defendGate={good:['Forlong the Fat','Duinhir','Ingold, Warden of the Rammas Echor',"Deorwine, Chief of the King's Knights",'12 Axemen of Lossarnach','12 Blackroot Vale Archers','12 Warriors of Minas Tirith: 4 with shield, 4 with spear & shield, 4 with bow','12 Warriors of Rohan: 4 with shield, 4 with throwing spear & shield, 4 with bow'],evil:['Goroth, Captain of the Morannon','Morannon Orc Captain with shield','War Mumak of Harad with 12 Haradrim Warriors: 6 with bow, 6 with spear','36 Morannon Orcs: 9 with shield, 9 with spear, 9 with spear & shield, 9 with no additional wargear']};
SC.defendGate={name:'Defender la puerta',board:{w:48,h:48},turns:12,
  evaluate(S,when){if(when!=='final')return null;const n=S.models.filter(m=>m.side==='evil'&&m.exited&&m.exitEdge==='W').length;
    return n<10?{winner:'good',why:'Menos de diez Malvados cruzan las puertas'}:n>10?{winner:'evil',why:'Más de diez Malvados cruzan las puertas'}:{winner:'draw',why:'Exactamente diez Malvados cruzan las puertas'}}};
const gateDist=(S,p)=>{const b=board(S);return G.dist(p,{x:0,y:Math.max(b.h/2-GATE,Math.min(b.h/2+GATE,p.y))})};   // distancia a las puertas (segmento)
HOOK.defendGate={
  woundReroll(S,m,t){return m.side==='good'&&S.phase==='fight'&&gateDist(S,m.pos)<=12+1e-9},                                                          // La última defensa: repite heridas fallidas en la Fase de Lucha a ≤12" de las puertas
  exitEdges(S,m){if(m.side!=='evil')return[];const b=board(S);return Math.abs(m.pos.y-b.h/2)<=GATE?['W']:[]},                                // solo por las puertas
  onDeath(S,m,by){if(by&&by.alive&&/^Goroth/i.test(by.name)&&m.side==='good'&&m.hero){by.might=by.P0.M;S.emit({e:'restoreMight',id:by.id,why:'Muerte a los Capitanes'},'14-p50')}}};  // Muerte a los Capitanes: al abatir a un Héroe Bueno, Goroth recupera su Poder inicial

// 19. The Docks of Harlond [14-p51-52]
// ASUNCIONES: la partida acaba en cuanto Aragorn sale o cae (el texto: «dura hasta que Aragorn es retirado»); «los Héroes con nombre» = los 4 Héroes Buenos con nombre (Aragorn, Legolas, Gimli, Rey de los Muertos); la puerta = hueco de 6" centrado en el borde norte; Aragorn y Legolas/Gimli deben haber salido ya cuando Aragorn sale.
PART.harlondDocks={good:['Aragorn - Strider with Anduril, Flame of the West','Legolas Greenleaf','Gimli, son of Gloin','The King of the Dead','20 Warriors of the Dead','6 Riders of the Dead'],evil:['Guritz, Master of the Reserves','3 Morannon Orc Captains with shield','36 Morannon Orcs: 9 with shield, 9 with spear, 9 with spear & shield, 9 with no additional wargear']};
const HNAMED=/^(Aragorn|Legolas|Gimli|The King of the Dead)/i;
SC.harlondDocks={name:'Los muelles de Harlond',board:{w:48,h:48},turns:40,
  evaluate(S,when){const ar=get(S,/^Aragorn/i);if(!ar||(ar.alive&&!ar.exited))return when==='final'?{winner:'evil',why:'Tope de turnos: Aragorn no ha salido'}:null;
    const out=re=>{const m=get(S,re);return !!m&&m.exited&&m.exitEdge==='N'};
    if(out(/^Aragorn/i)&&(out(/^Legolas/i)||out(/^Gimli/i))){const hs=S.models.filter(m=>m.side==='good'&&m.hero&&HNAMED.test(m.name));const dead=hs.filter(m=>!m.alive&&!m.exited).length;
      return dead*2>=hs.length?{winner:'draw',why:'Cruzan, pero al menos la mitad de los Héroes con nombre han caído'}:{winner:'good',why:'Aragorn y Legolas/Gimli cruzan las puertas de Harlond'}}
    return{winner:'evil',why:'Aragorn retirado sin cruzar con Legolas o Gimli'}}};
HOOK.harlondDocks={
  banner(S,f,sd){if(sd!=='good'||f.side!=='good')return false;const a=S.models.find(x=>x.alive&&!x.exited&&/^Aragorn/i.test(x.name));return !!a&&G.gap(f,a)<=6+1e-9},     // El heredero de Isildur: los Buenos a 6" de Aragorn cuentan como en rango de estandarte
  exitEdges(S,m){if(m.side!=='good')return[];const b=board(S);return Math.abs(m.pos.x-b.w/2)<=GATE?['N']:[]}};                                                                // solo por el hueco de 6" del borde norte

// 20. The Death of Gothmog [14-p53-54]
// ASUNCIONES: tablero 24"x24" (el mapa lo da en 2'x2'); si ambos cayeran a la vez gana quien lo logró primero (el texto dice «no hay empate»); Eowyn puede arrastrarse (solo se le niega levantarse); Gothmog 1/1/1 también como valores iniciales.
PART.deathGothmog={good:['Aragorn - Strider with Anduril, Flame of the West','Gimli, son of Gloin','Eowyn, Shield Maiden of Rohan, with armour'],evil:['Gothmog, Lieutenant of Sauron','12 Morannon Orcs: 3 with shield, 3 with spear, 3 with spear & shield, 3 with no additional wargear']};
SC.deathGothmog={name:'La muerte de Gothmog',board:{w:24,h:24},turns:40,
  evaluate(S,when){const g=get(S,/^Gothmog/i),e=get(S,/^Eowyn/i);const gd=!!g&&slain(g),ed=!!e&&slain(e);
    if(gd&&ed)return S.firstOver==='evil'?{winner:'evil',why:'Eowyn abatida primero'}:{winner:'good',why:'Gothmog abatido primero'};
    if(gd)return{winner:'good',why:'Gothmog abatido'};if(ed)return{winner:'evil',why:'Eowyn abatida'};
    return when==='final'?{winner:'evil',why:'Tope de turnos (asunción): Gothmog no cayó'}:null}};
HOOK.deathGothmog={
  setup(S){const e=get(S,/^Eowyn/i),g=get(S,/^Gothmog/i);if(e)e.prone=true;                                                                              // Eowyn empieza Tumbada y no puede levantarse
    if(g){for(const [k,pk] of [['might','M'],['will','Wi'],['fate','Fa']]){g[k]=1;if(g.P)g.P[pk]=1;if(g.P0)g.P0[pk]=1}for(const q of [g.P,g.P0])if(q)q.Mv=3}},   // Gothmog: 1 de Poder/Voluntad/Destino y Movimiento 3"
  cannotStand(S,m){return/^Eowyn/i.test(m.name)},
  chargeTargetOk(S,m,t){return !(m.side==='evil'&&t&&/^Eowyn/i.test(t.name)&&!/^Gothmog/i.test(m.name))},                                                 // Déjamela a mí: solo Gothmog puede cargar contra Eowyn
  onDeath(S,m,by){if(!S.firstOver){if(/^Gothmog/i.test(m.name))S.firstOver='good';else if(/^Eowyn/i.test(m.name))S.firstOver='evil'}}};

// 21. The Dead Arrive [14-p57-58]
// ASUNCIONES: «25% de su número inicial» = modelos (los Mûmakil y sus tripulaciones cuentan como modelos; igual o menos); sin tope de turnos en el texto (tope 40: empate); el Rey de los Muertos puede llamar un Combate Heroico por turno gratis (una por Fase de Lucha).
PART.deadArrive={good:['The King of the Dead','2 Heralds of the Dead','20 Warriors of the Dead: 14 with shield, 6 with spear'],evil:['2 War Mumakil of Harad, each with 12 Haradrim Warriors: 6 with bow, 6 with spear','24 Morannon Orcs: 6 with shield, 6 with spear, 6 with spear & shield, 6 with no additional wargear']};
SC.deadArrive={name:'La llegada de los Muertos',board:{w:48,h:48},turns:40,
  evaluate(S,when){if(when==='immediate')return null;const g=side(S,'good').filter(m=>m.alive).length<=startOf(S,'good')*0.25+1e-9,e=side(S,'evil').filter(m=>m.alive).length<=startOf(S,'evil')*0.25+1e-9;
    if(g&&e)return{winner:'draw',why:'Ambos bandos reducidos al 25% en el mismo turno'};if(e)return{winner:'good',why:'Fuerza Malvada reducida al 25%'};if(g)return{winner:'evil',why:'Fuerza Buena reducida al 25%'};
    return when==='final'?{winner:'draw',why:'Tope de turnos (asunción)'}:null}};
HOOK.deadArrive={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length}},
  freeHeroicCombat(S,h){return/^The King of the Dead/i.test(h.name)}};                                                                                  // Marcha de los Muertos: Combate Heroico sin gastar Poder

// 22. The Battle of Pelennor Fields [14-p58-61]
// ASUNCIONES: «Blackroot Vale Archers» sin número impreso = 12 (como en p49); el comandante Haradrim de cada War Mûmak sin la figura impresa es necesario para llevarlo; la partida dura 12 turnos (el libro deja la duración a los jugadores); Heraldos de los Muertos sin opción de Pennant separada (el Pendón ya forma parte de su regla);
// las puertas = hueco de 6" centrado en el borde norte (GATE); «medido a las puertas» = al segmento; entradas: el bando elige un punto de ancla y cada modelo se coloca en el punto libre más cercano a su alcance de Movimiento del borde de entrada; los refuerzos no pueden cargar el turno en que llegan;
// marcadores de objetivo en las esquinas de la zona Mordor (24,24),(72,24),(24,48),(72,48) medidos desde el borde sur; el fin de partida se evalúa solo en 'final'.
PART.pelennorFields={good:["Prince Imrahil of Dol Amroth with lance and armoured horse","Forlong the Fat","Duinhir","Hurin the Tall, Warden of the Keys with horse","Ingold, Warden of the Rammas Echor","12 Knights of Dol Amroth with lance and armoured horse","12 Axemen of Lossarnach","12 Blackroot Vale Archers","24 Warriors of Minas Tirith: 8 with shield, 8 with spear & shield, 8 with bow","Theoden, King of Rohan, with heavy armour, shield and armoured horse","Eomer, Marshal of the Riddermark, with throwing spears, shield and armoured horse","Dernhelm","Gamling, Captain of Rohan, with Royal Standard of Rohan and horse","Deorwine, Chief of the King's Knights, on horse","Elfhelm, Captain of Rohan, with horse","36 Riders of Rohan","Aragorn - Strider with Anduril, Flame of the West","Legolas Greenleaf with armour","Gimli, son of Gloin","Elladan & Elrohir","Halbarad with the banner of Arwen Evenstar","12 Rangers of the North","Angbor the Fearless","The King of the Dead","2 Heralds of the Dead","12 Clansmen of Lamedon","20 Warriors of the Dead"],evil:["The Witch-king of Angmar","Gothmog, Lieutenant of Sauron","Gothmog's Enforcer","Goroth, Captain of the Morannon","Guritz, Master of the Reserves","48 Morannon Orcs: 12 with shield, 12 with spear, 12 with spear & shield, 12 with no additional wargear","2 Mordor Trolls","Suladan the Serpent Lord with horse","The Mumak War Leader, with 12 Haradrim Warriors in the Howdah","2 War Mumaks of Harad each with 12 Haradrim Warriors in the Howdah","The Golden King of Abrakhan","Raza, Fang of the Haradrim","12 Serpent Riders","12 Haradrim Raiders","12 Abrakhan Guard","12 Mahud Raiders","Amdur, Lord of Blades, with armoured horse","2 Easterling Captains with shield","Khandish King on Chariot","Khandish Chieftain","12 Easterling Kataphrakts","20 Easterling Warriors: 8 with shield, 8 with bow, 4 with pike & shield","9 Khandish Warriors: 6 with two-handed axe, 3 with bow","6 Khandish Horsemen","2 Khandish Charioteers"]};
const PF_HEROES_W=/^(Aragorn|Legolas|Gimli|Theoden|Eomer|Prince Imrahil|Hurin)/i;
const PF_SERVANTS=/^(The Witch-king|Gothmog, Lieutenant|The Mumak War ?leader|Suladan|The Golden King|Amd[uû]r|Khandish King)/i;
const PF_MARK=(S)=>{const b=board(S);return[{x:24,y:b.h-48},{x:72,y:b.h-48},{x:24,y:b.h-24},{x:72,y:b.h-24}]};
const pfCount=m=>m.alive&&!m.noCount&&!m.reserve&&m.pos;
const pfGateDist=(S,p)=>{const b=board(S);return G.dist(p,{x:Math.max(b.w/2-GATE,Math.min(b.w/2+GATE,p.x)),y:b.h})};
const pfUp=m=>m.alive||(m.reserve&&!m.exited);   // «vivo» al final: también los que aún esperan en reserva
function pfObjectives(S){const R={};const hw=S.models.filter(m=>m.side==='good'&&PF_HEROES_W.test(m.name)&&m.hero);const al=hw.filter(pfUp).length,de=hw.length-al;R.heroes=al>de?'good':de>al?'evil':null;
  const sv=S.models.filter(m=>m.side==='evil'&&PF_SERVANTS.test(m.name)&&m.hero&&!/Enforcer/i.test(m.name));const sa=sv.filter(pfUp).length,sd=sv.length-sa;R.servants=sa>sd?'evil':sd>sa?'good':null;
  R.mumakil=S.models.some(m=>pfUp(m)&&m.isBeast&&/Mumak/i.test(m.name))?'evil':'good';
  const gc=sd=>S.models.filter(m=>m.side===sd&&pfCount(m)&&pfGateDist(S,m.pos)<=12+1e-9).length;const g=gc('good'),e=gc('evil');R.gates=g>e?'good':e>g?'evil':null;R.gatesCount={good:g,evil:e};
  let mg=0,me=0;for(const k of PF_MARK(S)){const c=sd=>S.models.filter(m=>m.side===sd&&pfCount(m)&&G.dist(m.pos,k)<=3+1e-9).length;const a=c('good'),b2=c('evil');if(a>b2)mg++;else if(b2>a)me++}R.pelennor=mg>me?'good':me>mg?'evil':null;R.markers={good:mg,evil:me};return R}
SC.pelennorFields={name:'La batalla de los campos del Pelennor',board:{w:96,h:72},turns:12,
  evaluate(S,when){if(when!=='final')return null;const R=pfObjectives(S);const g=['heroes','servants','mumakil','gates','pelennor'].filter(k=>R[k]==='good').length,e=['heroes','servants','mumakil','gates','pelennor'].filter(k=>R[k]==='evil').length;
    return g>e?{winner:'good',why:g+' objetivos contra '+e}:e>g?{winner:'evil',why:e+' objetivos contra '+g}:{winner:'draw',why:'Empate a objetivos ('+g+')'}}};
const PFREACH={gate:(S,p,m)=>pfGateDist(S,p)<=m.P.Mv+1e-9,south:(S,p,m)=>p.y<=m.P.Mv+1e-9,north:(S,p,m)=>p.y>=board(S).h-m.P.Mv-1e-9};SC.pelennorFields.reach=PFREACH;
SC.pelennorFields.objectives=pfObjectives;   // (para el oráculo)
// entrada de un grupo: cada modelo en el punto libre más cercano al ancla dentro de su alcance de Movimiento del tramo de borde
function pfBring(S,models,inReach,anchor){const b=board(S);for(const m of models){const pts=[];for(let x=m.r;x<=b.w-m.r+1e-9;x+=0.5)for(let y=m.r;y<=b.h-m.r+1e-9;y+=0.5){const p={x,y};if(inReach(p,m))pts.push(p)}
    pts.sort((a,c)=>G.dist(a,anchor)-G.dist(c,anchor));const free=pts.filter(p=>S.models.every(o=>o===m||!o.alive||!o.pos||G.dist(o.pos,p)>=o.r+m.r+0.01));
    if(!free.length){S.emit({e:'noEntry',id:m.id},'14-p60');continue}const opts=[free[0],free[Math.min(free.length-1,6)],free[Math.min(free.length-1,24)]];const p=S.decide('reinforceEntry',{model:m,S},opts)||opts[0];
    m.wounds=m.P0.W;m.prone=false;m.fled=false;m.alive=true;m.exited=false;m.reserve=false;m.pos={x:p.x,y:p.y};m.noCharge=true;m.moved=m.moveAllow;S.emit({e:'arrive',side:m.side,id:m.id,at:p,edge:'reinforce'},'14-p60')}}
HOOK.pelennorFields={
  setup(S){S.start={good:side(S,'good').filter(m=>!m.noCount).length,evil:side(S,'evil').filter(m=>!m.noCount).length};S.pfMoves={good:0,evil:0};
    for(const m of S.models){if((m.side==='good'&&PF_GONDOR.test(m.name))||(m.side==='evil'&&(PF_HARAD(m)||PF_WK.test(m.name)))){m.alive=false;m.reserve=true;m.exited=false}}},
  freeHeroicCombat(S,h){return(h.army==='Rohan'||(h.kw||[]).includes('Rohan'))&&!!h.charged},                                                                                       // Carga de los Rohirrim: cualquier modelo de Rohan que cargó
  exitEdges(S,m){return[]},
  afterMove(S,sd){S.pfMoves[sd]=(S.pfMoves[sd]||0)+1;const b=board(S);
    if(sd==='good'&&S.pfMoves.good===1){const grp=S.models.filter(m=>m.side==='good'&&m.reserve&&PF_GONDOR.test(m.name)).sort((a,c)=>(c.hero?1:0)-(a.hero?1:0));                       // ¡Dol Amroth por Gondor!: al final del primer Movimiento Bueno, por las Puertas
      pfBring(S,grp,(p,m)=>PFREACH.gate(S,p,m),{x:b.w/2,y:b.h});S.emit({e:'dolAmroth'},'14-p60')}
    if(sd==='evil'&&S.pfMoves.evil===5){const grp=S.models.filter(m=>m.side==='evil'&&m.reserve&&PF_HARAD(m)).sort((a,c)=>(c.hero?1:0)-(a.hero?1:0));                                      // Hombres del Sur: al final del quinto Movimiento Malvado, por el borde sur
      const ax=S.decide('haradAnchor',{S},[b.w/2,b.w*0.25,b.w*0.75]);pfBring(S,grp,(p,m)=>PFREACH.south(S,p,m),{x:ax,y:0});S.emit({e:'menFromTheSouth'},'14-p60')}
    if(sd==='evil'&&S.pfMoves.evil===7){const grp=S.models.filter(m=>m.side==='evil'&&m.reserve&&PF_WK.test(m.name));                                                              // El Rey Brujo: al final del séptimo Movimiento Malvado, por el borde norte
      const ax=S.decide('wkAnchor',{S},[b.w/2,b.w*0.25,b.w*0.75]);pfBring(S,grp,(p,m)=>PFREACH.north(S,p,m),{x:ax,y:b.h});S.emit({e:'witchKingArrives'},'14-p61')}}};

// 23-25. The Black Gate [14-p62-63], The Black Gate: The Left Hill [14-p64-65], The Black Gate: The Right Hill [14-p66-67]
// ASUNCIONES: tablero 48"x48"; «Mordor Orc» (Teeming Hordes / Hordes of Mordor) = Orcos de Morannon rasos (no Capitanes); «supporting models do not count» = solo cuentan los modelos del Combate (S.curFight); las Colinas sin límite de turnos (tope 40: empate); si el Mal queda exactamente en el 50% (Colinas) = empate;
// el hueco de la Puerta Negra = borde este a ≤6" del centro; los modelos apartados vuelven por él (si el jugador quiere) al final de cada Movimiento Malvado; «no pueden alejarse voluntariamente a más de 12" del centro» se mide al destino.
PART.blackGate={good:["Aragorn - King Elessar","Legolas Greenleaf with armour","Gimli, son of Gloin","Gandalf the White","Eomer, Marshal of the Riddermark","Meriadoc, Knight of the Mark","Peregrin, Guard of the Citadel","24 Warriors of Minas Tirith: 8 with shield, 8 with spear & shield, 8 with bow","24 Warriors of Rohan: 8 with shield, 8 with throwing spear & shield, 8 with bow"],evil:["Mordor Troll Chieftain","The Mouth of Sauron on armoured horse","3 Morannon Orc Captains with shield","48 Morannon Orcs: 12 with shield, 12 with spear, 12 with shield and spear, 12 with no additional wargear"]};
PART.blackGateLeft={good:["Aragorn - King Elessar","Legolas Greenleaf with armour","Gimli, son of Gloin","Gandalf the White","Peregrin Took, Guard of the Citadel","Beregond","Elladan & Elrohir","25 Warriors of Minas Tirith: 8 with shield, 8 with spear & shield, 8 with bow, 1 with banner"],evil:["Mordor Troll Chieftain","2 Morannon Orc Captains with shield","2 Haradrim Chieftains","24 Morannon Orcs: 6 with shield, 6 with spear, 6 with shield & spear, 6 with no additional wargear","24 Haradrim Warriors: 12 with bow, 12 with spear"]};
PART.blackGateRight={good:["Prince Imrahil of Dol Amroth","Eomer, Marshal of the Riddermark","Captain of Dol Amroth","Captain of Rohan with shield","12 Knights of Dol Amroth: 1 with banner","13 Warriors of Rohan: 4 with shield, 4 with throwing spears, 4 with bow, 1 with banner"],evil:["2 Morannon Orc Captains with shield","2 Easterling Captains with shield","24 Morannon Orcs: 6 with shield, 6 with spear, 6 with shield & spear, 6 with no additional wargear","20 Easterling Warriors: 8 with shield, 8 with bow, 4 with pike & shield"]};
const bgGoodLeft=(S)=>side(S,'good').filter(m=>m.alive&&!m.noCount).length;
SC.blackGate={name:'La Puerta Negra',board:{w:48,h:48},turns:15,
  evaluate(S,when){if(when!=='final')return null;const n=side(S,'good').filter(m=>m.alive&&!m.noCount).length,ar=get(S,/^Aragorn/i);
    if(n>=10)return{winner:'good',why:n+' Buenos vivos al final del turno 15'};return ar&&ar.alive?{winner:'draw',why:'Menos de 10 Buenos pero Aragorn vive: lo mejor para el Mal es empate'}:{winner:'evil',why:'Menos de 10 Buenos y Aragorn caído'}}};
const hillEval=(S,when)=>{const g=side(S,'good').filter(m=>m.alive&&!m.noCount).length,sg=startOf(S,'good');if(!(g<sg*0.25-1e-9))return when==='final'?{winner:'draw',why:'Tope de turnos (asunción)'}:null;
  const e=side(S,'evil').filter(m=>m.alive&&!m.noCount).length,se=startOf(S,'evil');return e<se*0.5-1e-9?{winner:'good',why:'Bien <25% pero el Mal <50%'}:e>se*0.5+1e-9?{winner:'evil',why:'Bien <25% y el Mal >50%'}:{winner:'draw',why:'Mal exactamente al 50% (asunción)'}};
SC.blackGateLeft={name:'La Puerta Negra: la colina izquierda',board:{w:48,h:48},turns:40,evaluate(S,when){return when==='immediate'?null:hillEval(S,when)}};
SC.blackGateRight={name:'La Puerta Negra: la colina derecha',board:{w:48,h:48},turns:40,evaluate(S,when){return when==='immediate'?null:hillEval(S,when)}};
const bgStaff=S=>{const g=get(S,/^Gandalf/i);if(g){if(g.sr)delete g.sr['Staff of Power'];g.noStaff=true}};
const bgInit=S=>{S.start={good:side(S,'good').filter(m=>!m.noCount).length,evil:side(S,'evil').filter(m=>!m.noCount).length}};
const bgIsOrc=m=>m.side==='evil'&&isOrcW(m)&&!m.hero;
HOOK.blackGate={
  setup(S){bgInit(S);bgStaff(S);S.aside=[];const t=get(S,/^Mordor Troll Chieftain/i);if(t){t.sr=t.sr||{};t.sr.Fearless=true;for(const [k,pk] of [['might','M'],['will','Wi'],['fate','Fa']]){t[k]=(t[k]||0)+1;if(t.P)t.P[pk]=(t.P[pk]||0)+1;if(t.P0)t.P0[pk]=(t.P0[pk]||0)+1}}},                   // El mayor de los Trolls: Intrépido y +1 Poder, Voluntad y Destino
  onDeath(S,m,by){if(bgIsOrc(m)){S.aside=S.aside||[];if(!S.aside.includes(m))S.aside.push(m)}},                                                                                       // Hordas incontables: el Orco abatido se aparta
  afterMove(S,sd){if(sd!=='evil')return;const b=board(S);for(const m of (S.aside||[]).slice()){if(m.alive)continue;
      if(!S.decide('teemingReturn',{model:m,S},[true,false]))continue;const pt=S.decide('gateEntry',{model:m,S},[0,1,2,3,4].map(i=>b.h/2-6+(i+0.5)*12/5));enterM(S,m,'E',pt);S.aside.splice(S.aside.indexOf(m),1);S.emit({e:'teemingReturn',id:m.id},'14-p63')}},   // entra por la Puerta Negra (opcional)
  woundPlus(S,wm,tgt){if(!bgIsOrc(wm)||!S.curFight||!S.curFight.includes(wm))return 0;const own=S.curFight.filter(x=>x.alive&&x.side===wm.side).length,opp=S.curFight.filter(x=>x.alive&&x.side!==wm.side).length;return own>opp?1:0},   // Las hordas de Mordor: +1 para herir si superan en número al oponente en el Combate
  canEnter(S,m,dest){if(m.side!=='good')return true;const b=board(S);return G.dist(dest,{x:b.w/2,y:b.h/2})<=12+1e-9}};                                                                         // Mantened la posición: nada de alejarse voluntariamente a más de 12" del centro
const bgHill=(S,names)=>{};
HOOK.blackGateLeft={setup(S){bgInit(S);bgStaff(S)},bannerRangeBonus(S,m){return m.side==='good'?3:0}};                                                                                    // Gandalf sin Bastón; Heráldica inspiradora: +3" al alcance de los estandartes Buenos
HOOK.blackGateRight={setup(S){bgInit(S)},bannerRangeBonus(S,m){return m.side==='good'?3:0}};

// 4. The Raiding of Pelargir [14-p16-17]
// ASUNCIONES: 8 edificios circulares (r=2.5) en la mitad oeste, repartidos entre las calles; «contacto de peana» = distancia entre bordes ≤0.02"; el edificio no es un blanco de En medio ni de Combate;
// solo flechas/virotes (arco, ballesta) lo hieren; los demás proyectiles (cuchillos) no tienen efecto; cada Corsario puede intentar incendiar una vez por turno; apagar: un Bueno en contacto, una vez por turno.
PART.raidingPelargir={good:['Angbor the Fearless','24 Clansmen of Lamedon'],evil:['Dalamyr, Fleetmaster of Umbar','Delgamar, Gatemaster of Umbar','24 Corsairs of Umbar: 8 with shield, 8 with spear, 8 with bow','6 Corsair Arbalesters','6 Corsair Reavers']};
const bldTouch=(m,b)=>G.dist(m.pos,b.pos)<=m.r+b.r+0.02;
SC.raidingPelargir={name:'La incursión en Pelargir',board:{w:48,h:48},turns:10,
  evaluate(S,when){if(when!=='final')return null;const sel=(S.bld||[]).filter(b=>b.sel),al=sel.filter(b=>b.alight||b.consumed).length,no=sel.length-al;
    return al>no?{winner:'evil',why:al+' edificios en llamas de '+sel.length}:no>al?{winner:'good',why:no+' edificios sin arder de '+sel.length}:{winner:'draw',why:'igualdad'}}};
HOOK.raidingPelargir={
  setup(S){S.bld=PELB.map((q,i)=>({i,pos:{x:q[0],y:q[1]},r:2.5,sel:false,alight:false,consumed:false}));let turn='evil';
    while(S.bld.filter(b=>b.sel).length<5){const free=S.bld.filter(b=>!b.sel);const b=S.decide('selectBuilding',{side:turn,S},free);(b&&free.includes(b)?b:free[0]).sel=true;turn=turn==='evil'?'good':'evil'}},   // empieza el Mal; se eligen 5 edificios de la mitad oeste, alternando
  afterMove(S,sd){
    if(sd==='evil'){for(const m of S.models.filter(x=>x.alive&&x.side==='evil'&&/Corsair|Dalamyr|Delga/i.test(x.name)&&x.torchTurn!==S.turn)){   // Torching Buildings: el Corsario que acaba su movimiento en contacto
        const b=S.bld.find(q=>q.sel&&!q.alight&&!q.consumed&&bldTouch(m,q));if(!b)continue;if(!S.decide('torch',{model:m,S,building:b},[true,false]))continue;
        m.torchTurn=S.turn;const r=S.rng.d6();S.emit({e:'torch',id:m.id,bld:b.i,dice:r,ok:r>=6},'14-p16');if(r>=6)b.alight=true}}
    else for(const m of S.models.filter(x=>x.alive&&x.side==='good'&&x.putTurn!==S.turn)){   // Put the Fires Out!
      const b=S.bld.find(q=>q.sel&&q.alight&&!q.consumed&&bldTouch(m,q));if(!b)continue;if(!S.decide('putOut',{model:m,S,building:b},[true,false]))continue;
      m.putTurn=S.turn;const r=S.rng.d6();S.emit({e:'putOut',id:m.id,bld:b.i,dice:r},'14-p16');if(r===6)b.alight=false;else if(r===1)b.consumed=true}},
  buildingTargets(S,m){if(m.side!=='evil'||!/Corsair|Dalamyr|Delga/i.test(m.name)||!/bow|crossbow/i.test(m.missile||''))return[];const w=require('./tables').MISSILE[m.missile];
    return (S.bld||[]).filter(b=>b.sel&&!b.alight&&!b.consumed&&G.dist(m.pos,b.pos)-m.r-b.r<=w.range+1e-9)},   // Flaming Arrows: sin En medio
  shootBuilding(S,m,b,F){const w=F.T.MISSILE[m.missile];let need=m.P.Sh;if(m.moved>0&&!m._tc)need+=1;need=Math.min(6,need);const r=S.rng.d6(),hit=r===6||(r!==1&&r>=need);m.fired=true;m.shotTurn=S.turn;
    S.emit({e:'shootRoll',id:m.id,target:'bld'+b.i,need,dice:r,hit},'14-p16');if(!hit)return;if(F.rollToWound(S,w.str,8,{by:m}))b.alight=true}};   // Defensa 8; herido = incendiado

return PART};
const m0=S=>0.6;
const PELB=[[6,8],[6,24],[6,40],[14,16],[14,32],[20,8],[20,24],[20,40]];   // edificios de la mitad oeste de Pelargir (asunción)
const PF_WK=/^The Witch-king/i;
const PF_HARAD=m=>m.side==='evil'&&(/^(Suladan|The Golden King|Raza|Serpent Riders?|Haradrim (Warrior|Raiders?|Commander)|Abrakhan|Mah[uû]d|The Mumak War ?leader|Mumak)/i.test(m.name)||m.isBeast);
const PF_GONDOR=/^(Prince Imrahil|Forlong|Duinhir|Hurin|Ingold|Knights? of Dol Amroth|Axemen of Lossarnach|Blackroot Vale Archers|Warriors? of Minas Tirith)/i;
module.exports.deploy=function(DEPLOY,D){const {E,within,any,G}=D;
  DEPLOY.chargeRohirrim=(S,W,H)=>[{side:'evil',match:any,zone:E.S(W,H,12)},{side:'good',match:any,zone:E.N(W,H,12)}];
  DEPLOY.courtyardMT=(S,W,H)=>[{side:'good',match:any,zone:E.W(W,H,12)},{side:'evil',match:any,zone:within({x:W,y:H/2},12)}];
  DEPLOY.streetsMT=(S,W,H)=>{const far=(S2,m)=>({test:p=>S.models.every(o=>!o.alive||o.side===m.side||!o.deployed||G.dist(o.pos,p)>=3+o.r+m.r)});const sec={A:{x0:W*2/3,x1:W},B:{x0:W/3,x1:W*2/3},C:{x0:0,x1:W/3}};   // ASUNCIÓN: secciones A/B/C = tres franjas de este a oeste
    const inS=k=>(S2,m)=>({test:p=>p.x>=sec[k].x0&&p.x<=sec[k].x1&&far(S2,m).test(p)});
    const goods=S.models.filter(m=>m.side==='good'&&/Warrior of Minas Tirith/.test(m.name)),ev=S.models.filter(m=>m.side==='evil'&&/Morannon Orc$/.test(m.name)||false);
    const gi={},ei={};goods.forEach((m,i)=>gi[m.id]=['A','B','C'][Math.floor(i/12)]);const orcs=S.models.filter(m=>m.side==='evil'&&/^Morannon Orc$/.test(m.name));orcs.forEach((m,i)=>ei[m.id]=['A','B','C'][Math.floor(i/12)]);
    const trolls=S.models.filter(m=>m.side==='evil'&&/Mordor Troll/.test(m.name));trolls.forEach((m,i)=>ei[m.id]=['A','B','C'][i%3]);
    const R=[{side:'good',match:m=>/^Gandalf/i.test(m.name),zone:(S2,m)=>({test:p=>p.x>=W-m.r-0.3&&Math.abs(p.y-H/2)<=0.6})},{side:'good',match:m=>/^Peregrin/i.test(m.name),zone:(S2,m)=>({test:p=>p.x<=m.r+0.3&&Math.abs(p.y-H/2)<=0.6})}];
    for(const k of ['A','B','C']){const lead={A:'Ingold',B:'Irolas',C:'Hurin'}[k],el={A:/Morannon Orc Captain/,B:/^Goroth/,C:/^Zagdush/}[k];
      R.push({side:'good',match:m=>new RegExp('^'+lead,'i').test(m.name),zone:inS(k)},{side:'good',match:m=>gi[m.id]===k,zone:inS(k)},{side:'evil',match:m=>el.test(m.name),zone:inS(k)},{side:'evil',match:m=>ei[m.id]===k,zone:inS(k)})}
    return R};
  DEPLOY.pelargirRout=(S,W,H)=>{const kd=m=>/^The King of the Dead|Herald of the Dead|Warrior of the Dead/i.test(m.name);const evs=S.models.filter(m=>m.side==='evil');
    return[{side:'evil',match:any,zone:{test:p=>Math.abs(p.x-W/2)<=3}},{side:'good',match:kd,zone:(S2,m)=>({test:p=>p.x>=W/2&&evs.every(o=>!o.deployed||G.dist(o.pos,p)>=6+o.r)})},{side:'good',match:C14.has(S,'pelargirWestHalf')||C14.has(S,'pelargirWestEdge')?(m=>!kd(m)):any,zone:C14.has(S,'pelargirWestEdge')?((S2,m)=>({test:p=>p.x<=m.r+0.3})):C14.has(S,'pelargirWestHalf')?((S2,m)=>({test:p=>p.x<=W/2&&evs.every(o=>!o.deployed||G.dist(o.pos,p)-o.r-m.r>=6)})):E.W(W,H,12)},...(C14.has(S,'pelargirWestHalf')||C14.has(S,'pelargirWestEdge')?[{side:'good',match:any,zone:E.W(W,H,12)}]:[])]};
  DEPLOY.atopWalls=(S,W,H)=>{const ramp=i=>({x0:W-3-1,x1:W,y0:i*H/5+(H/5-3)/2-1,y1:i*H/5+(H/5-3)/2+3+1});S.ramps=[0,1,2,3,4].map(ramp);const inR=(p,r)=>r.x0<=p.x&&p.x<=r.x1&&r.y0<=p.y&&p.y<=r.y1;
    const gand=S.models.find(m=>/^Gandalf/i.test(m.name));const wallsZ={test:p=>p.x<=W-3&&S.ramps.every(r=>!(p.x>=r.x0-1&&p.x<=r.x1+1&&p.y>=r.y0-1&&p.y<=r.y1+1)||!inR({x:p.x+2,y:p.y},{x0:r.x0,x1:W+9,y0:r.y0-2,y1:r.y1+2}))};return[{side:'good',match:m=>/^Gandalf/i.test(m.name),zone:C14.has(S,'gandalfWalls')?wallsZ:within({x:W/2,y:H/2},0.6)},{side:'good',match:m=>/^Peregrin/i.test(m.name),zone:(S2,m)=>within(gand.pos,1+gand.r+m.r)},
      {side:'good',match:any,zone:{test:p=>p.x<=W-3&&S.ramps.every(r=>!(p.x>=r.x0-1&&p.x<=r.x1+1&&p.y>=r.y0-1&&p.y<=r.y1+1)||!inR({x:p.x+2,y:p.y},{x0:r.x0,x1:W+9,y0:r.y0-2,y1:r.y1+2}))}},
      {side:'evil',match:any,zone:{test:p=>S.ramps.some(r=>inR(p,r))}}]};
  DEPLOY.whiteRider=(S,W,H)=>[{side:'good',match:m=>/^Gandalf/i.test(m.name),zone:(S2,m)=>({test:p=>p.x<=m.r+0.3&&Math.abs(p.y-H/2)<=0.6})},{side:'good',match:any,zone:C14.has(S,'goodEastEdge')?((S2,m)=>({test:p=>p.x>=W-m.r-0.3})):within({x:W,y:H/2},6)}];
  DEPLOY.faramirsCharge=(S,W,H)=>[{side:'good',match:m=>/^Faramir/i.test(m.name),zone:(S2,m)=>({test:p=>p.x<=m.r+0.3&&Math.abs(p.y-H/2)<=0.6})},{side:'good',match:any,zone:(S2,m)=>({test:p=>p.x<=m.r+0.3})},{side:'evil',match:any,zone:E.E(W,H,6)}];
  const nm=re=>m=>re.test(m.name);
  const half=(S,pred)=>{const ev=S.models.filter(m=>m.side==='evil');return ev};
  DEPLOY.defenceOsgiliath14=(S,W,H)=>[{side:'good',match:any,zone:within({x:W/2,y:H/2},6)},{side:'evil',match:any,zone:E.E(W,H,12)}];
  DEPLOY.retakingOsgiliath=(S,W,H)=>[{side:'good',match:any,zone:E.W(W,H,12)},{side:'evil',match:any,zone:E.E(W,H,12)}];
  DEPLOY.ambushIthilien=(S,W,H)=>{const good=S.models.filter(m=>m.side==='good');const n=good.length;const A=new Set(good.filter(m=>/^Faramir/i.test(m.name)).concat(good.filter(m=>/Ranger of Gondor/i.test(m.name)).slice(0,12)).map(m=>m.id));
    const beasts=S.models.filter(m=>m.side==='evil'&&m.isBeast);
    return[{side:'evil',match:m=>m.isBeast,zone:E.W(W,H,2)},{side:'evil',match:any,zone:{test:p=>beasts.some(b=>b.deployed&&G.dist(b.pos,p)<=6+b.r)||true}},
      {side:'good',match:m=>A.has(m.id),zone:E.S(W,H,6)},{side:'good',match:any,zone:E.N(W,H,6)}]};
  DEPLOY.escapeOsgiliath=(S,W,H)=>{const ev=S.models.filter(m=>m.side==='evil');const half=Math.ceil(ev.length/2);const east=new Set(ev.filter(m=>/Gothmog/i.test(m.name)).map(m=>m.id));for(const m of ev){if(east.size>=half)break;if(!/Guritz/i.test(m.name))east.add(m.id)}
    return[{side:'good',match:any,zone:within({x:W/2,y:H/2},6)},{side:'evil',match:m=>east.has(m.id),zone:E.E(W,H,12)},{side:'evil',match:any,zone:E.W(W,H,12)}]};
  DEPLOY.denethorsMadness=(S,W,H)=>{const P={x:W/2,y:3};const gand=S.models.find(m=>/^Gandalf/i.test(m.name));
    return[{side:'evil',match:m=>/^Denethor/i.test(m.name),zone:within(P,1.0)},{side:'good',match:m=>/^Faramir/i.test(m.name),zone:within(P,1.0)},{side:'evil',match:any,zone:(S2,m)=>within(P,4.5)},
      {side:'good',match:m=>/^Gandalf/i.test(m.name),zone:(S2,m)=>({test:p=>p.y>=H-m.r-0.3&&Math.abs(p.x-W/2)<=0.6})},{side:'good',match:m=>/^Peregrin/i.test(m.name),zone:(S2,m)=>within(gand.pos,1+gand.r+m.r)},
      {side:'good',match:m=>/^Beregond/i.test(m.name),zone:within({x:W/2,y:H/2},0.6)}]};
  DEPLOY.deathOfKing=(S,W,H)=>[{side:'evil',match:any,zone:E.W(W,H,12)},{side:'good',match:any,zone:E.E(W,H,6)}];
  DEPLOY.rideFiefdoms=(S,W,H)=>{const gs=S.models.filter(m=>m.side==='good');return[{side:'good',match:any,zone:{test:p=>p.x<=W/2&&G.dist(p,{x:W/2,y:H/2})<=12}},{side:'evil',match:any,zone:(S2,m)=>({test:p=>p.x>=W/2&&G.dist(p,{x:W/2,y:H/2})<=12&&gs.every(o=>!o.deployed||G.dist(o.pos,p)>=6+o.r+m.r)})}]};
  DEPLOY.griefEomer=(S,W,H)=>{const eo=()=>S.models.find(m=>/^Eomer/i.test(m.name));S.campFW=C14.has(S,'fiefdomsWest')&&!!S.decide('campFiefdomsWest',{S},[true,false]);return[...(S.campFW?[{side:'good',match:FIEF_FW,zone:(S2,m)=>({test:p=>p.x<=m.r+0.3})}]:[]),{side:'good',match:m=>/^Eomer/i.test(m.name),zone:within({x:W/2,y:H/2},0.6)},{side:'good',match:m=>/^Warriors? of Rohan/i.test(m.name),zone:(S2,m)=>within(eo().pos,3+eo().r)},{side:'evil',match:any,zone:(S2,m)=>({test:p=>p.x>6&&p.x<W-6&&p.y>6&&p.y<H-6&&G.dist(p,eo().pos)>=6+eo().r+m.r})}]};
  DEPLOY.defendGate=(S,W,H)=>[{side:'good',match:any,zone:within({x:0,y:H/2},12)},{side:'evil',match:any,zone:{test:p=>p.x>=W/2}}];
  DEPLOY.harlondDocks=(S,W,H)=>[{side:'evil',match:any,zone:{test:p=>p.y>=H/2}},{side:'good',match:any,zone:E.S(W,H,12)}];
  DEPLOY.deathGothmog=(S,W,H)=>{let x=W/4;for(const m of [S.models.find(q=>/^Aragorn/i.test(q.name)),S.models.find(q=>/^Gimli/i.test(q.name))]){if(!m)continue;m.pos={x:x+m.r,y:m.r};m.deployed=true;x+=2*m.r+0.02}   // Aragorn y Gimli tocando el borde sur (posición del mapa, a la izquierda; asunción)
    return[{side:'evil',match:m=>/^Gothmog/i.test(m.name),zone:within({x:W/2,y:H/2},0.6)},{side:'evil',match:any,zone:(S2,m)=>({test:p=>p.y<=6&&p.y-m.r>=1-1e-9&&p.x-m.r>=1-1e-9&&p.x+m.r<=W-1+1e-9})},{side:'good',match:m=>/^Eowyn/i.test(m.name),zone:within({x:W/2,y:H-6},0.6)}]};
  DEPLOY.deadArrive=(S,W,H)=>[{side:'evil',match:any,zone:E.N(W,H,24)},{side:'good',match:any,zone:E.S(W,H,12)}];
  DEPLOY.pelennorFields=(S,W,H)=>{const mor=m=>m.side==='evil'&&/^(Gothmog|Goroth|Guritz|Morannon Orc|Mordor Troll)/i.test(m.name)&&!m.isBeast,eas=m=>m.side==='evil'&&!PF_HARAD(m)&&!PF_WK.test(m.name)&&!mor(m);
    return[{side:'evil',match:mor,zone:{test:p=>p.x>=24&&p.x<=W-24&&p.y>=H-48&&p.y<=H-24}},{side:'evil',match:eas,zone:{test:p=>p.x>=24&&p.x<=W-24&&p.y>=12&&p.y<=24}},
      {side:'good',match:m=>!PF_GONDOR.test(m.name)&&(m.army==='Rohan'||(m.kw||[]).includes('Rohan')||/^(Dernhelm|Gamling|Deorwine|Elfhelm|Eomer|Theoden|Riders? of Rohan)/i.test(m.name)),zone:{test:p=>p.x>=W-6}},
      {side:'good',match:m=>!PF_GONDOR.test(m.name),zone:{test:p=>p.x<=6&&p.y>=24&&p.y<=H-24}}]};
  const bgEvil=(S2)=>(m)=>({test:p=>S2.models.every(g=>g.side!=='good'||!g.deployed||G.dist(p,g.pos)-m.r-g.r>6)});
  DEPLOY.blackGate=(S,W,H)=>[{side:'good',match:any,zone:within({x:W/2,y:H/2},6)},{side:'evil',match:any,zone:(S2,m)=>bgEvil(S2)(m)}];
  DEPLOY.blackGateLeft=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>G.dist(p,{x:W/2,y:H/2})-m.r<=3+1e-9})},{side:'evil',match:any,zone:(S2,m)=>bgEvil(S2)(m)}];
  DEPLOY.blackGateRight=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>G.dist(p,{x:W/2,y:H/2})-m.r<=3+1e-9})},{side:'evil',match:any,zone:(S2,m)=>bgEvil(S2)(m)}];
  DEPLOY.raidingPelargir=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.x<=12&&PELB.every(q=>G.dist(p,{x:q[0],y:q[1]})>2.5+m.r+0.02)})},{side:'evil',match:any,zone:E.E(W,H,12)}];
  DEPLOY.warBeastsSouth=(S,W,H)=>[{side:'good',match:m=>/^Theoden/i.test(m.name),zone:within({x:6,y:H/2},0.6)},{side:'good',match:any,zone:E.W(W,H,12)},{side:'evil',match:any,zone:E.E(W,H,12)}];
  DEPLOY.horseAndSerpent=(S,W,H)=>[{side:'good',match:m=>/^Theoden/i.test(m.name),zone:within({x:6,y:H/2},0.6)},{side:'good',match:any,zone:E.W(W,H,12)},{side:'evil',match:m=>/^Suladan/i.test(m.name),zone:within({x:W-6,y:H/2},0.6)},{side:'evil',match:any,zone:E.E(W,H,12)}];
};
