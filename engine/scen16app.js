'use strict';
// Apéndice del libro 16 «Defence of the North» (pp.99-110): cuatro escenarios de Narrative Play. Cada uno cita su página impresa [16-pNN].
// ASUNCIONES documentadas: las posiciones «como muestra el mapa» no están en el texto; el tablero es 48"x48" salvo indicación; sin límite de turnos en el libro: tope de seguridad y empate (asunción).
// Norte = borde y=H, sur = borde y=0, oeste = x=0, este = x=W.
const G=require('./geom');
const isElfHost=m=>m.side==='good'&&!m.isMount&&!m.sepMount&&/Mirkwood (Elf|Elves|Captain)|^Thranduil/i.test(m.name||'');   // «los Elfos» [16-p104]: Thranduil, su Capit\u00e1n y los 24 Elfos de Mirkwood (la hueste de Thranduil entra junta; mismo criterio que scenarios.js)
const FA_TOWER={x:4,y:43.5};   // la Torre de Se\u00f1ales en la esquina noroeste, seg\u00fan el mapa [16-p106] (lectura del mapa: asunci\u00f3n)
const FA_GATES={x:72,y:24};    // las puertas de Erebor: centro del borde este
const faRe={legion:/^(Gundabad Orc Captain|Gundabad Orc Warrior|Gundabad Troll|Troll Brute|Ogre|Catapult Troll)/i,ih:/^(Iron Hills|Dain Ironfoot)/i,elf:/^(Mirkwood|Thranduil)/i,thorin:/(Champion of Erebor|^Thorin)/i};
module.exports=function install(SC,HOOK,H){
const{side,board}=H;
const PART={};
const evAlive=S=>S.models.filter(m=>m.side==='evil'&&!m.isMount&&!m.sepMount&&m.alive&&!m.exited).length;

// ---- A2. Battle for Dale [16-p103-104] ----
PART.battleForDale={good:['Bard the Bowman with armour','Bain, Son of Bard','Sigrid & Tilda','Percy','Hilda Bianca','Alfrid the Councillor','Gandalf the Grey','Bilbo Baggins, Master Burglar','Thranduil, King of the Woodland Realm','Mirkwood Elf Captain','36 Lake-town Militia: 12 with shield, 12 with spear, 12 with bow','24 Mirkwood Elves: 8 with shield, 8 with Elven-made glaive, 8 with Elf bow'],
  evil:['4 Gundabad Orc Captains with shield','48 Gundabad Orcs: 24 with shield, 24 with spear','4 Ogres']};
SC.battleForDale.turns=15;   // el libro: hasta que una fuerza quede en el 25%; tope de 15 turnos (asunci\u00f3n), con el mismo recuento de objetivos [16-p104]

// ---- A3. The Battle of Five Armies [16-p105-108] (SC/HOOK ya existen en scenarios.js desde [doc10-p152-155]; aqu\u00ed el reparto, el despliegue y la Torre) ----
PART.fiveArmies={good:['Thorin Oakenshield, King Under the Mountain','K\u00edli the Dwarf, Champion of Erebor','F\u00edli the Dwarf, Champion of Erebor','Balin the Dwarf, Champion of Erebor','Dwalin the Dwarf, Champion of Erebor','Bifur the Dwarf, Champion of Erebor','Bofur the Dwarf, Champion of Erebor','Bombur the Dwarf, Champion of Erebor','Ori the Dwarf, Champion of Erebor','Nori the Dwarf, Champion of Erebor','Dori the Dwarf, Champion of Erebor','\u00d3in the Dwarf, Champion of Erebor','Gl\u00f3in the Dwarf, Champion of Erebor',
    'D\u00e1in Ironfoot, Lord of the Iron Hills on war boar','Iron Hills Captain','Iron Hills Captain with Mattock','36 Iron Hills Dwarves: 12 with spear, 12 with mattock, 12 with crossbow','Iron Hills Chariot',
    'Thranduil, King of the Woodland Realm on Elk','2 Mirkwood Elf Captains','36 Mirkwood Elves: 12 with shield, 12 with Elven-made glaive, 12 with Elf bow',
    'Beorn','Radagast the Brown on Great Eagle','Gwaihir','4 Great Eagles'],
  evil:['Azog with heavy armour, stone flail and Signal Tower','Bolg','5 Gundabad Orc Captains with shield','2 Goblin Mercenary Captains','60 Gundabad Orcs: 30 with shield, 30 with spear','2 Gundabad Trolls with crushing club','2 Gundabad Trolls with scythe gauntlets','Troll Brute','6 Gundabad Ogres','24 Gundabad Berserkers','24 Goblin Mercenaries','6 War Bats','Catapult Troll']};
{const su=HOOK.fiveArmies.setup;
 HOOK.fiveArmies.setup=function(S){su.call(this,S);if(!S.tower&&S.models.some(m=>m.sr&&m.sr['Signal Tower']))require('./game').TWT().place(S,'evil',Object.assign({},FA_TOWER));S.start={good:S.models.filter(m=>m.side==='good'&&!m.isMount).length,evil:S.models.filter(m=>m.side==='evil'&&!m.isMount&&!m.towerPart).length}};   // la Torre ya est\u00e1 en su sitio al empezar (el motor no la coloca)
 HOOK.fiveArmies.exitEdges=(S,m)=>m.side==='good'&&/^Thranduil/i.test(m.name||'')?['W']:[];   // objetivo 3: Thranduil puede salir por el borde oeste para llegar a Dale [16-p107]
 SC.fiveArmies.turns=15}   // el libro: hasta que una fuerza quede en el 25%; tope de 15 turnos (asunci\u00f3n), con el mismo recuento

// ---- A4. The High Pass [16-p108-109] ----
PART.highPass={good:['Beorn','Grimbeorn','12 Beornings: 8 with hand-and-a-half axe, 4 with great bow'],
  evil:['3 Orc Captains with shield','36 Orc Warriors: 12 with shield, 12 with spear, 6 with two-handed weapon, 6 with Orc bow']};
SC.highPass={name:'El Paso Alto',board:{w:48,h:48},turns:15,   // el libro: «la partida dura hasta que una fuerza cumple su objetivo»; tope de 15 turnos (asunci\u00f3n)
  evaluate(S,when){const out=S.models.filter(m=>m.side==='evil'&&!m.isMount&&!m.sepMount&&m.exited&&m.exitEdge==='E').length;
    if(out>=12)return{winner:'evil',why:out+' Malvados han escapado por el borde este (12 o m\u00e1s) [16-p109]'};
    if(out+evAlive(S)<12)return{winner:'good',why:'imposible que escapen 12 Malvados [16-p109]'};
    return when==='final'?{winner:'draw',why:'l\u00edmite de turnos sin objetivo cumplido (asunci\u00f3n)'}:null}};
HOOK.highPass={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};S.fog=true},   // Thick Fog: no se ve (ni se dispara ni se carga) a m\u00e1s de 12"; a m\u00e1s de 6" hace falta un D6 de 4+ [16-p109]
  exitEdges(S,m){return m.side==='evil'?['E']:[]}};

// ---- A1. Destruction of Dale [16-p102-103] (mismas reglas que [doc10-p134-135]: SC/HOOK ya definidos en scenarios.js) ----
PART.destructionOfDale={good:['Girion, Lord of Dale with Windlance','2 Captains of Dale','30 Warriors of Dale: 9 with shield, 12 with spear and shield, 9 with Esgaroth bow'],evil:['Smaug']};
{const ev0=SC.destructionOfDale.evaluate;
 SC.destructionOfDale.turns=15;   // el libro: «lucha a muerte»; tope de seguridad de 15 turnos con empate (asunci\u00f3n)
 SC.destructionOfDale.evaluate=function(S,when){const sm=S.models.filter(m=>/^Smaug/i.test(m.name));
   if(sm.length&&sm.every(m=>!m.alive&&!m.reserve))return{winner:'good',why:'Smaug fue abatido [16-p102]'};
   const men=side(S,'good').filter(m=>!(m.siege&&!m.siegeOf));   // la m\u00e1quina de asedio no es una fuerza combatiente: sin Girion ni Guerreros no hay Hombres de Dale (asunci\u00f3n)
   if(men.length&&men.every(m=>!m.alive))return{winner:'evil',why:'Los Hombres de Dale fueron aniquilados [16-p102]'};
   return when==='final'?{winner:'draw',why:'l\u00edmite de turnos sin aniquilar a nadie (asunci\u00f3n)'}:null}}

return PART};

module.exports.deploy=function(DEPLOY,D){const{within,any,G:GG}=D;
  DEPLOY.battleForDale=(S,W,H)=>{const ev=S.models.filter(m=>m.side==='evil').sort((x,y)=>x.id-y.id),near=new Set();ev.forEach((m,i)=>{if(i%2===0)near.add(m.id)});   // mitad (alternando) a ≤12" del sur; la otra mitad entre 12" y 24"
    return[{side:'good',match:m=>!isElfHost(m),zone:(S2,m)=>({test:p=>p.y-m.r>=H-12-1e-6})},   // todo menos los Elfos, a ≤12" del borde norte
      {side:'evil',match:m=>near.has(m.id),zone:(S2,m)=>({test:p=>p.y+m.r<=12+1e-6})},
      {side:'evil',match:m=>!near.has(m.id),zone:(S2,m)=>({test:p=>p.y-m.r>=12-1e-6&&p.y+m.r<=24+1e-6})}]};
  DEPLOY.fiveArmies=(S,W,H)=>[{side:'evil',match:m=>/^Azog$/i.test(m.name||''),zone:(S2,m)=>({test:p=>GG.dist(p,{x:FA_TOWER.x+3.3,y:FA_TOWER.y-1.5})<=0.9}),snap:(S2,m)=>{m.pos={x:FA_TOWER.x+3.3,y:FA_TOWER.y-1.5}}},   // Azog a \u22643" de la Torre (los siete Lugartenientes los pone la Torre en contacto con ella)
    {side:'evil',match:m=>faRe.legion.test(m.name||''),zone:(S2,m)=>({test:p=>p.x-m.r>=12-1e-6&&p.x+m.r<=36+1e-6})},   // entre 12" y 36" del borde oeste
    {side:'good',match:m=>faRe.ih.test(m.name||''),zone:(S2,m)=>({test:p=>p.x-m.r>=W/2-1e-6&&p.x+m.r<=W/2+12+1e-6})},   // mitad este, a \u226412" del centro
    {side:'good',match:m=>faRe.elf.test(m.name||''),zone:(S2,m)=>({test:p=>W-p.x-m.r>=12-1e-6&&W-p.x+m.r<=24+1e-6})},   // entre 12" y 24" del borde este
    {side:'good',match:m=>faRe.thorin.test(m.name||''),zone:(S2,m)=>({test:p=>GG.dist(p,FA_GATES)+m.r<=6+1e-6})}];   // a \u22646" de las puertas de Erebor (centro del borde este)
  const WL=m=>m.siege&&m.siege.family==='windlance'&&!m.siegeOf;
  DEPLOY.destructionOfDale=(S,W,H)=>[{side:'good',match:WL,zone:(S2,m)=>({test:p=>GG.dist(p,{x:W/2,y:H/2})<=0.75}),snap:(S2,m)=>{m.pos={x:W/2,y:H/2}}},   // la Windlance en lo alto de la torre del centro
    {side:'good',match:m=>/^Girion/i.test(m.name||''),zone:(S2,m)=>({test:p=>{const w=S2.models.find(WL);return !!w&&GG.dist(p,w.pos)-m.r-w.r<=0.75}}),snap:(S2,m)=>{const w=S2.models.find(WL);m.pos={x:w.pos.x+w.r+m.r+0.001,y:w.pos.y}}},   // Girion la tripula: en contacto
    {side:'good',match:any,zone:(S2,m)=>({test:p=>{const w=S2.models.find(WL);return p.x-m.r>=6-1e-6&&W-p.x-m.r>=6-1e-6&&p.y-m.r>=6-1e-6&&H-p.y-m.r>=6-1e-6&&(!w||GG.dist(p,w.pos)-m.r-w.r>=6-1e-6)}})}];   // el resto a \u22656" de todo borde y de la Windlance; Smaug no se despliega [16-p102]
  DEPLOY.highPass=(S,W,H)=>[{side:'evil',match:any,zone:(S2,m)=>({test:p=>GG.dist(p,{x:0,y:H/2})-m.r<=12+1e-6})},   // el Mal a \u226412" del centro del borde oeste
    {side:'good',match:m=>/^Beorn$/i.test(m.name||''),zone:(S2,m)=>({test:p=>GG.dist(p,{x:W/2,y:H-m.r})<=0.75})},   // Beorn tocando el centro del borde norte
    {side:'good',match:m=>/^Grimbeorn/i.test(m.name||''),zone:(S2,m)=>({test:p=>GG.dist(p,{x:W/2,y:m.r})<=0.75})},   // Grimbeorn tocando el centro del borde sur
    {side:'good',match:any,zone:(S2,m)=>({test:p=>GG.dist(p,{x:W,y:H/2})-m.r<=12+1e-6})}];   // los Beornings a \u226412" del centro del borde este
};
