'use strict';
// Escenarios del libro 16 «Defence of the North» (pp.8-43 + apéndice). Cada uno cita su página [16-pNN] (página impresa).
// ASUNCIONES documentadas: las posiciones «como muestra el mapa» no están en el texto; se usan posiciones simétricas sobre el tablero 48"x48".
// Norte = borde y=H, sur = borde y=0, oeste = x=0, este = x=W (convención del resto de escenarios).
const G=require('./geom');
const A=()=>require('./armies');
const isDain=m=>/^D[aá]in Ironfoot/i.test(m.name||'');
const isBrand=m=>/^Brand, King/i.test(m.name||'');
const isEast=m=>m.side==='evil'&&(m.kw||[]).includes('Easterling');
const isBowman=m=>/bow/i.test(String(m.missile&&m.missile.kind||m.missile&&m.missile.name||m.missile||''));   // arco, arco de Esgaroth o ballesta
// puntos de un modelo = perfil base + opciones [16-p10: «killed the highest number of points worth of models»]
const ptsOf=m=>(m.ptsBase||0)+(m.ptsOpt||0);
const lostPts=(S,sd)=>S.models.filter(m=>m.side===sd&&!m.alive&&!m.exited).reduce((a,m)=>a+ptsOf(m),0);

// ---- El río Carnen [16-p8-9]: río de 6" de ancho de norte a sur por el centro, con un vado de 6" de largo en medio (sin agua profunda) ----
const carnenRiver=(W,H)=>{const x0=W/2-3,x1=W/2+3,f0=H/2-3,f1=H/2+3;
  const mk=(y0,y1)=>({type:'difficult',kind:'water',deep:true,poly:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],c:{x:W/2,y:(y0+y1)/2},r:Math.hypot(3,(y1-y0)/2)});
  return[mk(0,f0),mk(f1,H)]};

module.exports=function install(SC,HOOK,H){
const{side,board}=H;
const PART={};

// 1. Crossing of the River Carnen [16-p8-9]
PART.carnen={good:['Brand, King of Dale','Captain of Dale with shield','20 Warriors of Dale: 6 with shield, 8 with spear and shield, 6 with Esgaroth bow'],
  evil:['Rutabi, General of the Dragon Legion','Easterling Captain with armoured horse, sword and shield','Easterling War Priest','20 Easterling Warriors: 8 with shield, 4 with pike and shield, 8 with bow','5 Easterling Kataphrakts']};
SC.carnen={name:'Cruce del río Carnen',board:{w:48,h:48},turns:10,
  evaluate(S,when){if(when!=='final')return null;const W=(S.board||{w:48}).w;
    const st=(S.start&&S.start.evil)||side(S,'evil').length;
    const west=S.models.filter(m=>m.side==='evil'&&m.alive&&m.pos&&m.pos.x<W/2-3).length;   // «llegado a la orilla oeste» = en la orilla oeste, fuera del río (asunción: el texto no lo precisa)
    const br=S.models.find(isBrand),slain=!!br&&!br.alive;const evilWins=west>=0.33*st-1e-9;
    if(evilWins)return{winner:'evil',why:west+' de '+st+' Malvados en la orilla oeste (33% o más) [16-p9]'};
    return{winner:slain?'draw':'good',why:west+' de '+st+' Malvados al oeste (<33%)'+(slain?'; Brand ha caído: lo mejor para el Bien es empatar [16-p9]':'')}}};
HOOK.carnen={
  setup(S){const b=board(S);S.terrain=(S.terrain||[]).concat(carnenRiver(b.w,b.h));S.start={good:side(S,'good').length,evil:side(S,'evil').length}},
  woundReroll(S,m,t){return isEast(m)&&S.phase==='fight'}};   // ¡Hacia Erebor!: los Easterlings repiten las heridas fallidas en la Fase de Lucha

// 2. The Hosts Clash [16-p10-11]
PART.hostsClash={good:['Brand, King of Dale','Bard II, Prince of Dale','Dáin Ironfoot, King Under the Mountain','Thorin III Stonehelm','Captain of Dale with shield','Iron Hills Captain','22 Warriors of Dale: 6 with shield, 8 with spear and shield, 6 with Esgaroth bow, 1 with banner, 1 with war horn','12 Knights of Dale','25 Iron Hills Dwarves: 12 with spear, 6 with mattock, 6 with crossbow, 1 with banner'],
  evil:['The Dragon Emperor of Rhûn','Rutabi, General of the Dragon Legion','Brórgîr the Conjurer','Easterling Captain with armoured horse, sword and shield','Easterling War Priest','Easterling Dragon Knight','31 Easterling Warriors: 12 with shield, 6 with shield and pike, 12 with bow, 1 with banner','5 Easterling Kataphrakts','18 Black Dragons: 9 with shield, 9 with pike and shield','12 Dragon Cult Acolytes','4 Rhûnish War Drakes']};
SC.hostsClash={name:'Los ejércitos chocan',board:{w:48,h:48},turns:15,
  evaluate(S,when){if(when!=='final')return null;const gl=lostPts(S,'good'),el=lostPts(S,'evil');   // gana quien más puntos de modelos enemigos haya matado
    return{winner:el>gl?'good':gl>el?'evil':'draw',why:'puntos abatidos: el Bien mató '+el+', el Mal mató '+gl+' [16-p11]'}}};
const noBowCharge=(S,m)=>!isBowman(m);
HOOK.hostsClash={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length}},
  mustCharge(S,m){return noBowCharge(S,m)},   // ¡A la guerra!: salvo arco, arco de Esgaroth o ballesta, todos deben Cargar si pueden
  bondForged:true,easterlingDuelRr:true};

// 3. Plains of Erebor [16-p12-13]
PART.plainsErebor={good:['Brand, King of Dale','Bard II, Prince of Dale','Dáin Ironfoot, King Under the Mountain','Thorin III Stonehelm','12 Warriors of Dale: 3 with shield, 4 with spear and shield, 3 with Esgaroth bow, 1 with banner, 1 with war horn','6 Knights of Dale','13 Iron Hills Dwarves: 6 with spear, 3 with mattock, 3 with crossbow, 1 with banner'],
  evil:['The Dragon Emperor of Rhûn','Rutabi, General of the Dragon Legion','Brórgîr the Conjurer','21 Easterling Warriors: 8 with shield, 4 with shield and pike, 8 with bow, 1 with banner','12 Black Dragons: 6 with shield, 6 with pike and shield','6 Dragon Cult Acolytes','2 Rhûnish War Drakes']};
const plainsMarks=(W,H)=>[{x:W/2,y:H/2},{x:W*0.75,y:H*0.75},{x:W*0.25,y:H*0.75}];   // centro, a medio camino del centro a la esquina NE y a la NO [16-p12]
const controls=(S,sd)=>{const b=S.board||{w:48,h:48};let n=0;
  for(const pt of plainsMarks(b.w,b.h)){const near=x=>S.models.filter(m=>m.alive&&m.side===x&&m.pos&&G.dist(m.pos,pt)-m.r<=3+1e-9).length;if(near(sd)>near(sd==='good'?'evil':'good'))n++}return n};   // controla quien tiene más modelos a ≤3" del marcador; igualdad = nadie
SC.plainsErebor={name:'Llanuras de Erebor',board:{w:48,h:48},turns:10,
  evaluate(S,when){if(when!=='final')return null;const g=controls(S,'good'),e=controls(S,'evil');
    return{winner:g>=2?'good':e>=2?'evil':'draw',why:'objetivos controlados: Bien '+g+', Mal '+e+' [16-p13]'}}};
HOOK.plainsErebor={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length}},
  bondForged:true,easterlingDuelRr:true};

// 4. Death of Brand [16-p14-15]
PART.deathBrand={good:['Brand, King of Dale','Dáin Ironfoot, King Under the Mountain','6 Knights of Dale','12 Iron Hills Dwarves with spear'],
  evil:['Rutabi, General of the Dragon Legion','Brórgîr the Conjurer','20 Easterling Warriors: 8 with shield, 4 with shield and pike, 8 with bow','2 Rhûnish War Drakes']};
SC.deathBrand={name:'Muerte de Brand',board:{w:48,h:48},turns:10,
  evaluate(S,when){const br=S.models.find(isBrand);if(br&&!br.alive&&!br.exited)return{winner:'evil',why:'Brand ha caído [16-p15]'};
    return when==='final'?{winner:'good',why:'Brand sigue vivo al final [16-p15]'}:null}};
HOOK.deathBrand={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};const br=S.models.find(isBrand);if(br){br.P.F=6;br.P0.F=6}},   // El último combate de Brand: Pelea 6
  freeHeroicCombat(S,h){return isDain(h)}};   // Aliados en la guerra: Dáin declara un Combate Heroico cada turno sin gastar Poder

return PART};

module.exports.deploy=function(DEPLOY,D){const{within,any,G}=D;
  const nearW=(d,m)=>p=>p.x-m.r<=d+1e-6,nearE=(d,m)=>p=>p.x+m.r>=48-d-1e-6;
  DEPLOY.carnen=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.x-m.r<=12+1e-6})},   // a ≤12" del borde oeste
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.x+m.r>=W-12-1e-6})}];   // a ≤12" del borde este
  DEPLOY.hostsClash=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.y+m.r>=H-12-1e-6})},   // a ≤12" del borde norte
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.y-m.r<=12+1e-6})}];   // a ≤12" del borde sur
  DEPLOY.plainsErebor=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.y-m.r>=H/2-1e-6})},   // en cualquier punto de la mitad norte
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.y+m.r<=H/2+1e-6&&S2.models.every(g=>g.side!=='good'||!g.alive||g.deployed!==true||G.dist(p,g.pos)-g.r-m.r>=1-1e-6)})}];   // mitad sur, a ≥1" de todo Bueno
  DEPLOY.deathBrand=(S,W,H)=>{const br=S.models.find(m=>m.side==='good'&&/^Brand, King/i.test(m.name||''));
    return[{side:'good',match:m=>/^Brand, King/i.test(m.name||''),zone:within({x:W/2,y:H/2},0.6)},   // Brand en el centro
      {side:'good',match:m=>/^Knights? of Dale/i.test(m.name||''),zone:(S2,m)=>({test:p=>G.dist(p,br.pos)-br.r-m.r<=3+1e-6})},   // los Caballeros a ≤3" de él
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>G.dist(p,{x:W/2,y:H/2})-m.r<=12+1e-6&&S2.models.every(g=>g.side!=='good'||!g.alive||g.deployed!==true||G.dist(p,g.pos)-g.r-m.r>=6-1e-6)})},   // a ≤12" del centro y a ≥6" de todo Bueno
      {side:'good',match:any,zone:(S2,m)=>({test:p=>G.dist(p,{x:W/2,y:H})-m.r<=12+1e-6})}]}};   // el resto a ≤12" del centro del borde norte
