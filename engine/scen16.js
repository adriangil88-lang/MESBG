'use strict';
// Escenarios del libro 16 «Defence of the North» (pp.8-43 + apéndice). Cada uno cita su página [16-pNN] (página impresa).
// ASUNCIONES documentadas: las posiciones «como muestra el mapa» no están en el texto; se usan posiciones simétricas sobre el tablero 48"x48".
// Norte = borde y=H, sur = borde y=0, oeste = x=0, este = x=W (convención del resto de escenarios).
const G=require('./geom');
const A=()=>require('./armies');
const UA_NESTS=[{x:12,y:12},{x:36,y:12},{x:12,y:36},{x:36,y:36}],UA_NR=3;   // un Nido (≤6" de diámetro) en el centro de cada zona de 2'x2'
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

const SE_W=24,SE_H=9,SE_LAD=[0.5,1.5,2.5,3.5,4.5].map(f=>f*SE_W/5);   // tablero 2'x1' del que solo se juegan las almenas (9" al norte; los 3" del sur son la llanura); 5 escalas repartidas por igual sobre el parapeto (asunción: el mapa no da cotas)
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
  for(const pt of plainsMarks(b.w,b.h)){const near=x=>S.models.filter(m=>m.alive&&m.side===x&&m.pos&&G.dist(m.pos,pt)-m.r<=3+1e-9).length;const a=near(sd),o=near(sd==='good'?'evil':'good');if(a>o||(S.campTie===sd&&a===o&&a>0))n++}return n};   // controla quien tiene más modelos a ≤3" del marcador; igualdad = nadie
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

// 5. Dáin's Last Stand [16-p16-17]
PART.dainLast={good:['Dáin Ironfoot, King Under the Mountain','12 Iron Hills Dwarves with spear'],
  evil:['Rutabi, General of the Dragon Legion','Brórgîr the Conjurer','20 Easterling Warriors: 8 with shield, 4 with shield and pike, 8 with bow','2 Rhûnish War Drakes']};
SC.dainLast={name:'La última batalla de Dáin',board:{w:48,h:48},turns:12,
  evaluate(S,when){const d=S.models.find(isDain);if(d&&!d.alive&&!d.exited)return{winner:'evil',why:'Dáin ha caído [16-p17]'};
    return when==='final'?{winner:'good',why:'Dáin sigue vivo tras 12 turnos [16-p17]'}:null}};
HOOK.dainLast={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length}},
  woundReroll(S,m,t){return isDain(m)},   // La Ira de Ironfoot: Dáin repite todas las tiradas fallidas para Herir
  banner(S,f,sd){const b=board(S);return sd==='evil'&&f.side==='evil'&&isEast(f)&&G.dist(f.pos,{x:b.w/2,y:b.h/2})-f.r<=3+1e-9}};   // La victoria al alcance: Easterlings a ≤3" del centro cuentan como en rango de un estandarte

// 6. Retreat to Erebor [16-p18-19]
PART.retreatErebor={good:['Bard II, Prince of Dale','Thorin III Stonehelm','11 Warriors of Dale: 3 with shield, 4 with spear and shield, 3 with Esgaroth bow, 1 with banner','6 Knights of Dale','12 Iron Hills Dwarves: 6 with spear, 3 with mattock, 3 with crossbow'],
  evil:['Rutabi, General of the Dragon Legion','Brórgîr the Conjurer','21 Easterling Warriors: 8 with shield, 4 with shield and pike, 8 with bow, 1 with banner','12 Black Dragons: 6 with shield, 6 with pike and shield','6 Dragon Cult Acolytes','2 Rhûnish War Drakes']};
const isHeir=m=>m.side==='good'&&/^(Bard II|Thorin III)/i.test(m.name||'');
const ER_GATE=3;   // puertas de Erebor: 6" de ancho en total, en el centro del borde norte [16-p19]
SC.retreatErebor={name:'Retirada a Erebor',board:{w:48,h:48},turns:15,   // el libro no pone límite de turnos: 15 (asunción)
  evaluate(S,when){const out=S.models.filter(m=>m.side==='good'&&m.exited).length,inb=S.models.filter(m=>m.side==='good'&&m.alive&&!m.exited).length;
    const heir=S.models.some(m=>isHeir(m)&&!m.alive&&!m.exited);
    if(out>=10)return{winner:heir?'draw':'good',why:out+' Buenos han cruzado las puertas de Erebor (10 o más)'+(heir?'; Bard o Thorin han caído: lo mejor es empatar [16-p19]':'')};
    if(out+inb<10)return{winner:'evil',why:'solo quedan '+(out+inb)+' Buenos en total: ya no pueden ser 10 [16-p19]'};
    return when==='final'?{winner:'evil',why:'el Bien no ha logrado cruzar las puertas a tiempo (límite de turnos: asunción)'}:null}};
HOOK.retreatErebor={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};
    for(const h of S.models.filter(isHeir))if(!(h.actions||[]).some(a=>/march/i.test(a)))h.actions=(h.actions||[]).concat(['Heroic March'])},   // ¡Retirada!: Bard y Thorin pueden declarar Marcha Heroica aunque no puedan normalmente...
  freeMarch(S,h){return isHeir(h)},   // ...y sin gastar Poder
  heirsKingdoms:true,   // Los herederos de los reinos
  exitEdges(S,m){if(m.side!=='good')return[];const b=board(S);return Math.abs(m.pos.x-b.w/2)<=ER_GATE+1e-9?['N']:[]}};   // solo por las puertas (6" en el centro del borde norte)

// 7. Siege of Erebor [16-p20-21]
PART.siegeErebor={good:['Bard II, Prince of Dale','Thorin III Stonehelm','10 Warriors of Dale: 3 with shield, 4 with spear & shield, 3 with Esgaroth bow','6 Knights of Dale','12 Iron Hills Dwarves: 6 with spear, 3 with mattock, 3 with crossbow'],
  evil:['Rutabi, General of the Dragon Legion','Easterling Captain with shield','Easterling Dragon Knight','21 Easterling Warriors: 8 with shield, 4 with shield and pike, 8 with bow, 1 with banner','12 Black Dragons: 6 with shield, 6 with pike and shield','6 Dragon Cult Acolytes']};
// (SE_W/SE_H/SE_LAD se declaran arriba, a nivel de módulo)
const isUnderWar=m=>m.side==='evil'&&/^Easterling Warriors?$/i.test(m.name||'');   // «Easterling Warrior» (incluye a los Black Dragons, que son Guerreros mejorados)
const seAside=S=>S.wallsAside||(S.wallsAside=[]);
function seSpot(S,m,l){const xs=[0];for(let k=1;k<12;k++)xs.push(k*m.r*2,-k*m.r*2);
  for(let j=0;j<3;j++)for(const dx of xs){if(Math.abs(dx)>2+1e-9)continue;const p={x:l.x+dx,y:m.r+0.02+j*m.r*2};if(p.x<m.r||p.x>SE_W-m.r)continue;if(S.models.every(o=>o===m||!o.alive||!o.pos||G.dist(o.pos,p)>=o.r+m.r-1e-6))return p}return null}   // en contacto con el parapeto junto a la escala, hasta 3 filas (asunción)
const seFell=(S,m)=>{if(m&&m.alive&&m.pos&&m.pos.y<-1e-9){S.emit({e:'fellFromWall',id:m.id},'16-p21');require('./game').removeModel(S,m,'caída desde las murallas');if(!m.alive)HOOK.siegeErebor.onDeath(S,m)}};   // empujado desde las almenas: muere
const seArrive=S=>{const asd=seAside(S),arrived=[];
  for(const m of asd.slice()){const opts=S.siegeLadders.filter(l=>seSpot(S,m,l));if(!opts.length)continue;
    const l=opts.length>1?S.decide('ladderEntry',{model:m,S},opts):opts[0];const p=seSpot(S,m,l);
    m.wounds=m.P0.W;m.prone=false;m.fled=false;m.alive=true;m.exited=false;m.reserve=false;m.deployed=true;m.pos=p;m.moved=0;m.moveAllow=m.P0.Mv;m.noCharge=false;m.charged=false;m.onWall=true;
    asd.splice(asd.indexOf(m),1);arrived.push(m);S.emit({e:'arrive',side:'evil',id:m.id,ladder:l.i,why:'Numbers beyond Count'},'16-p21')}
  if(arrived.length)require('./game').moveGroup(S,'evil',arrived)};
SC.siegeErebor={name:'Asedio de Erebor',board:{w:SE_W,h:SE_H},turns:12,
  evaluate(S,when){if(when!=='final')return null;const k=S.seKills||0,heir=S.models.some(m=>isHeir(m)&&!m.alive&&!m.exited);
    const need=S.seNeed||35;return{winner:k>=need?(heir?'draw':'good'):'evil',why:k+' Malvados abatidos ('+need+' o más para el Bien)'+(heir?'; Bard o Thorin han caído: lo mejor es empatar [16-p21]':'')}}};
HOOK.siegeErebor={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};S.seKills=0;S.wallsAside=[];
    S.siegeLadders=SE_LAD.map((x,i)=>({i,x,y:0}));
    for(const m of S.models)m.onWall=true;
    for(const m of S.models.filter(x=>x.side==='evil'&&x.deployed!==true)){m.alive=false;m.deployed=false;m.reserve=false;seAside(S).push(m)}},   // los que no caben a ≤1" de las escalas esperan igual que los Guerreros abatidos (asunción)
  onDeath(S,m){if(m.side==='evil'){S.seKills=(S.seKills||0)+1;if(isUnderWar(m)&&!seAside(S).includes(m))seAside(S).push(m)}},   // Numbers beyond Count: el Guerrero abatido se aparta
  spot:(S,m,l)=>seSpot(S,m,l),
  afterHurl(S,m){seFell(S,m)},
  endPhase(S){for(const m of S.models)seFell(S,m)},
  afterMove(S,sd){if(sd==='evil')seArrive(S)}};

// 8. The Tide Turns [16-p22-23]
PART.tideTurns={good:['Bard II, Prince of Dale','Thorin III Stonehelm','Captain of Dale with shield','Iron Hills Dwarf Captain','21 Warriors of Dale: 6 with shield, 8 with spear and shield, 6 with Esgaroth bow, 1 with banner','6 Knights of Dale','25 Iron Hills Dwarves: 12 with spear, 6 with mattock, 6 with crossbow, 1 with banner'],
  evil:['The Dragon Emperor of Rhûn','Rutabi, General of the Dragon Legion','Brórgîr the Conjurer','Easterling Captain with shield','Easterling Dragon Knight','21 Easterling Warriors: 8 with shield, 4 with shield and pike, 8 with bow, 1 with banner','18 Black Dragons: 9 with shield, 9 with pike and shield','12 Dragon Cult Acolytes','2 Rhûnish War Drakes']};
const reduced=(S,sd)=>{const st=(S.start&&S.start[sd])||S.models.filter(m=>m.side===sd).length;return S.models.filter(m=>m.side===sd&&!m.alive&&!m.exited).length>=0.75*st-1e-9};   // «reducida al 25%» = al menos el 75% de bajas
SC.tideTurns={name:'El rumbo de la marea',board:{w:48,h:48},turns:15,   // el libro no pone límite de turnos: 15 (asunción)
  evaluate(S,when){if(when==='immediate')return null;const g=reduced(S,'good'),e=reduced(S,'evil');
    if(g&&e)return{winner:'draw',why:'ambas fuerzas reducidas al 25% en el mismo turno [16-p23]'};
    if(e)return{winner:'good',why:'la fuerza Malvada reducida al 25% [16-p23]'};
    if(g)return{winner:'evil',why:'la fuerza Buena reducida al 25% [16-p23]'};
    return when==='final'?{winner:'draw',why:'límite de turnos sin que ninguna fuerza llegue al 25% (asunción)'}:null}};
HOOK.tideTurns={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length}},
  heirsKingdoms:true,
  alwaysBroken(S,sd){return sd==='evil'}};   // Moral quebrada: la fuerza Malvada cuenta como Rota

// 9. Gollum's Escape [16-p24-25]
PART.gollumEscape={good:['Mirkwood Ranger Captain','10 Mirkwood Rangers'],
  evil:['Gollum','Orc Captain with shield','12 Orc Warriors: 4 with shield, 4 with spear, 2 with two-handed weapon, 2 with Orc bow','6 Fell Wargs']};
const isGollum=m=>/^Gollum/i.test(m.name||'');
SC.gollumEscape={name:'La huida de Gollum',board:{w:48,h:48},turns:15,   // el libro no pone límite de turnos: 15 (asunción)
  evaluate(S,when){const go=S.models.find(isGollum);if(go&&go.exited)return{winner:'evil',why:'Gollum ha escapado por el borde sur [16-p25]'};
    if(when==='immediate')return null;const rest=S.models.filter(m=>m.side==='evil'&&!isGollum(m)&&m.alive&&!m.exited);
    if(!rest.length)return{winner:go&&!go.alive?'draw':'good',why:'todos los Orcos y Wargos abatidos'+(go&&!go.alive?'; Gollum ha muerto: lo mejor es empatar [16-p25]':' [16-p25]')};
    return when==='final'?{winner:'draw',why:'límite de turnos sin objetivo cumplido (asunción)'}:null}};
HOOK.gollumEscape={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};S.preciousDone=true;for(const m of S.models.filter(isGollum))m.ring=false},   // Gollum no tiene el Anillo en este escenario
  noCharge(S,m){return isGollum(m)},   // no puede cargar (sí lucha si lo cargan)
  exitEdges(S,m){return isGollum(m)?['S']:[]}};

// 10. An Uneasy Alliance [16-p26-27]
const isQueen=m=>/^The Spider Queen/i.test(m.name||'');
const isSpider=m=>(m.kw||[]).includes('Spider');
PART.uneasyAlliance={good:['The Spider Queen','4 Mirkwood Spiders','4 Giant Spiders','2 Bat Swarms'],
  evil:['Razg\u00fbsh, War Leader of the North','Orc Captain with shield','24 Orc Warriors: 8 with shield, 8 with spear, 4 with two-handed weapon, 4 with Orc bow','6 Warg Riders: 2 with shield, 2 with throwing spear, 2 with Orc bow','3 Orc Trackers']};
const uaAside=S=>S.spiderAside||(S.spiderAside=[]);
function uaSpot(S,m,n){const R=UA_NR;for(let ring=0;ring<=R+m.r+4;ring+=m.r){const k=ring===0?1:Math.max(6,Math.floor(2*Math.PI*ring/(m.r*2)));
  for(let i=0;i<k;i++){const a=2*Math.PI*i/k+ring,p={x:n.x+ring*Math.cos(a),y:n.y+ring*Math.sin(a)};
    if(G.dist(p,n)-m.r>R+1e-9)continue;   // dentro o tocando el Nido
    if(p.x<m.r||p.y<m.r||p.x>48-m.r||p.y>48-m.r)continue;
    if(S.models.every(o=>o===m||!o.alive||!o.pos||G.dist(o.pos,p)>=o.r+m.r-1e-6))return p}}return null}
function uaReturn(S){const asd=uaAside(S);if(!asd.length)return;const g=require('./game');
  for(const m of asd.slice()){const r=S.rng.d6();S.emit({e:'reinforceRoll',why:'Spider Nests',id:m.id,dice:r,need:5},'16-p27');if(r<5)continue;
    const q=S.rng.d6(),nest=q<=3?S.decide('nestChoice',{model:m,S,chooser:'evil'},UA_NESTS):S.decide('nestChoice',{model:m,S,chooser:'good'},UA_NESTS);   // 1-3 elige el Mal; 4+ el 'Bien'
    S.emit({e:'nestRoll',id:m.id,dice:q,chooser:q<=3?'evil':'good'},'16-p27');
    const order=[nest,...UA_NESTS.filter(n=>n!==nest)];let p=null,nn=null;for(const n of order){p=uaSpot(S,m,n);if(p){nn=n;break}}
    if(!p)continue;   // sin hueco: sigue aparte y volver\u00e1 a tirar (asunci\u00f3n)
    m.wounds=m.P0.W;m.prone=false;m.fled=false;m.alive=true;m.exited=false;m.reserve=false;m.deployed=true;m.pos=p;m.moved=0;m.moveAllow=m.P0.Mv;m.noCharge=false;m.charged=false;
    asd.splice(asd.indexOf(m),1);S.emit({e:'arrive',side:m.side,id:m.id,at:p,why:'Spider Nest'},'16-p27');g.moveGroup(S,m.side,[m])}}
SC.uneasyAlliance={name:'Una alianza inc\u00f3moda',board:{w:48,h:48},turns:15,   // el libro no pone l\u00edmite de turnos: 15 (asunci\u00f3n)
  evaluate(S,when){const q=S.models.find(isQueen);
    if(q&&!q.alive&&!q.exited)return{winner:'draw',why:'la Reina Ara\u00f1a ha muerto: la partida termina en empate [16-p27]'};
    if(S.queenSubmitted)return{winner:'evil',why:'la Reina Ara\u00f1a se somete (tercer fallo de Valor) [16-p27]'};
    if(when==='immediate')return null;
    if(reduced(S,'evil'))return{winner:'good',why:'la fuerza Malvada reducida al 25% [16-p27]'};
    return when==='final'?{winner:'draw',why:'l\u00edmite de turnos sin objetivo cumplido (asunci\u00f3n)'}:null}};
HOOK.uneasyAlliance={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};S.spiderAside=[];S.queenFails=0;S.queenSubmitted=false;
    S.terrain=(S.terrain||[]).concat(UA_NESTS.map(n=>({type:'difficult',kind:'nest',only:'evil',c:{x:n.x,y:n.y},r:UA_NR})))},   // los Malvados tratan los Nidos como terreno dif\u00edcil
  onDeath(S,m){if(m.side==='good'&&isSpider(m)&&!isQueen(m)&&!uaAside(S).includes(m))uaAside(S).push(m)},   // un Ara\u00f1a abatido se aparta
  turnStart(S){uaReturn(S)},   // al inicio de cada turno, antes de la Prioridad
  endPhase(S){const q=S.models.find(isQueen);if(!q||!q.alive||S.queenSubmitted||q.wounds>2)return;
    const mi=q.might,wi=q.will;q.might=0;q.will=0;let ok;try{ok=require('./game').courageTestT?require('./game').courageTestT(S,q,'Spider Queen',0):true}finally{q.might=mi;q.will=wi}   // no se puede modificar con Poder ni Voluntad
    if(!ok){S.queenFails=(S.queenFails||0)+1;S.emit({e:'queenCourageFail',id:q.id,n:S.queenFails},'16-p27');if(S.queenFails>=3)S.queenSubmitted=true}}};

// 11. Attack on the Beornings [16-p28-29]
PART.attackBeornings={good:['Grimbeorn','12 Beornings: 8 with hand-and-a-half axe, 4 with great bow'],
  evil:['2 Orc Captains with shield','24 Orc Warriors: 8 with shield, 8 with spear, 4 with two-handed weapon, 4 with Orc bow','6 Warg Riders: 2 with shield, 2 with throwing spear, 2 with Orc bow','6 Orc Trackers']};
const isGrim=m=>/^Grimbeorn/i.test(m.name||'');
const isBeorning=m=>m.side==='good'&&/^Beornings?$/i.test(m.name||'');   // los 12 Beornings (Grimbeorn se lista aparte; asunci\u00f3n)
SC.attackBeornings={name:'Ataque a los Beornings',board:{w:48,h:48},turns:10,
  evaluate(S,when){const gr=S.models.find(isGrim),dead=gr&&!gr.alive&&!gr.exited&&!S.gbAside,n=S.models.filter(m=>isBeorning(m)&&m.alive).length;
    if(n<4)return{winner:'evil',why:'quedan '+n+' Beornings (menos de 4) [16-p29]'};
    if(when!=='final')return null;
    return{winner:dead?'draw':'good',why:n+' Beornings en pie tras el turno 10'+(dead?'; Grimbeorn ha ca\u00eddo: lo mejor es empatar [16-p29]':' [16-p29]')}}};
HOOK.attackBeornings={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};const gr=S.models.find(isGrim);
    if(gr){gr.alive=false;gr.deployed=false;gr.reserve=true;gr.pos=null;S.gbAside=true}},   // Grimbeorn se mantiene aparte
  turnStart(S){if(!S.gbAside||S.turn<2)return;const gr=S.models.find(isGrim);if(!gr)return;
    const d=S.rng.d6();S.emit({e:'reinforceRoll',why:'Grimbeorn',id:gr.id,dice:d,turn:S.turn,need:8,total:d+S.turn},'16-p29');if(d+S.turn<8)return;
    const edge=S.decide('reinforceEdge',{model:gr,S},['N','E','S','W']);S.gbAside=false;gr.reserve=false;gr.deployed=true;gr.wounds=gr.P0.W;
    require('./abilities').forceBear(S,gr);   // ya en forma de oso: no hace falta tirar
    H.enter(S,gr,edge)},
  woundReroll(S,m,t){return isGrim(m)}};   // Furia desatada: repite todas las tiradas fallidas para Herir

// 12. Burning of Mirkwood [16-p30-31]
const BM_X=W=>[1,2,3,4,5].map(i=>W*i/6),BM_R=1.5;   // cinco árboles grandes equidistantes por la línea central de oeste a este (radio 1,5": asunción)
PART.burningMirkwood={good:['Tauriel','Mirkwood Captain','Mirkwood Ranger Captain','12 Mirkwood Elves: 4 with shield, 4 with Elven-made glaive, 4 with Elf bow','10 Mirkwood Rangers'],
  evil:['Razg\u00fbsh, War Leader of the North','The Spider Queen','Orc Captain with shield','24 Orc Warriors: 8 with shield, 8 with spear, 4 with two-handed weapon, 4 with Orc bow','6 Warg Riders: 2 with shield, 2 with throwing spear, 2 with Orc bow','6 Orc Trackers','2 Mirkwood Spiders','2 Giant Spiders','1 Bat Swarm']};
const bmTrees=S=>S.bmTrees||(S.bmTrees=[]);
const isOrcM=m=>m.side==='evil'&&!m.isMount&&!m.sepMount&&(m.kw||[]).includes('Orc');
function bmFall(S,t){const g=require('./game');let d=S.rng.d6();if(S.bmDirRr&&S.decide('bmDirRr',{tree:t,dice:d,S},[false,true])){const d0=d;d=S.rng.d6();S.emit({e:'bmDirRr',first:d0,dice:d},'16-p48')}let dir=null;
  if(d===1)dir=S.decide('treeFall',{tree:t,S,chooser:'evil'},['N','E','S','W']);else if(d===6)dir=S.decide('treeFall',{tree:t,S,chooser:'good'},['N','E','S','W']);
  else dir={2:'S',3:'E',4:'W',5:'N'}[d];
  const v={N:{x:0,y:1},E:{x:1,y:0},S:{x:0,y:-1},W:{x:-1,y:0}}[dir],b={x:t.x+6*v.x,y:t.y+6*v.y};
  S.emit({e:'timber',tree:t.i,dice:d,dir},'16-p30');
  for(const m of S.models.filter(x=>x.alive&&x.pos&&!x.isMount&&G.distSeg(x.pos,t,b)<=x.r+1e-9)){   // todo modelo cuya peana quede bajo la línea
    S.emit({e:'treeHit',id:m.id,S:8},'16-p30');if(g.rollToWound(S,8,m.P.D,{victim:m}))g.inflictWound(S,m,'\u00e1rbol que cae',null);if(m.alive)g.knockProneT(S,m)}}
SC.burningMirkwood={name:'La quema de Mirkwood',board:{w:48,h:48},turns:10,
  evaluate(S,when){const d=S.bmDown||0;if(d>=3)return{winner:'evil',why:d+' \u00e1rboles destruidos (3 o m\u00e1s) [16-p30]'};
    if(when==='final')return{winner:'good',why:'quedan '+(5-d)+' \u00e1rboles en pie (3 o m\u00e1s) [16-p30]'};return null}};
HOOK.burningMirkwood={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};S.bmDown=0;const W=board(S).w,H=board(S).h;
    S.bmTrees=BM_X(W).map((x,i)=>({i,x,y:H/2,r:BM_R}));S.terrain=(S.terrain||[]).concat(S.bmTrees.map(t=>({type:'difficult',kind:'tree',bm:t.i,c:{x:t.x,y:t.y},r:t.r})))},
  endPhase(S){for(const m of S.models.filter(x=>x.alive&&x.pos&&isOrcM(x)).sort((a,b)=>a.id-b.id)){
      if(m.fought||m.supportedTurn||m.fired||m.prone)continue;   // no combatió, no apoyó, no disparó y no está Derribado
      const t=bmTrees(S).find(t=>!t.down&&G.dist(m.pos,t)-t.r-m.r<=0.05+1e-9);if(!t)continue;   // en contacto de peana con un árbol grande
      const r=S.rng.d6();S.emit({e:'destroyTree',id:m.id,tree:t.i,dice:r,need:5},'16-p30');
      if(r>=5){t.down=true;S.bmDown=(S.bmDown||0)+1;bmFall(S,t);S.terrain=S.terrain.filter(f=>f.bm!==t.i);if(S.bmDown>=3)return}}}};

// 13. Battle under the Trees [16-p32-33]
PART.battleTrees={good:['Thranduil, King of the Woodland Realm, with heavy armour and additional Elven-made hand-and-a-half sword','Tauriel','Palace Guard Captain with shield','Mirkwood Captain','Mirkwood Ranger Captain','10 Palace Guard: 4 with shield, 4 with spear, 2 with spear & shield','12 Mirkwood Elves: 4 with shield, 4 with Elven-made glaive, 4 with Elf bow','10 Mirkwood Rangers'],
  evil:['Razg\u00fbsh, War Leader of the North','The Spider Queen','2 Orc Captains with shield','Orc Shaman','36 Orc Warriors: 12 with shield, 12 with spear, 6 with two-handed weapon, 6 with Orc bow','6 Warg Riders: 2 with shield, 2 with throwing spear, 2 with Orc bow','6 Orc Trackers','4 Mirkwood Spiders','4 Giant Spiders','2 Bat Swarms','6 Fell Wargs']};
const isRaz=m=>/^Razg/i.test(m.name||'');
SC.battleTrees={name:'La batalla bajo los árboles',board:{w:48,h:48},turns:15,   // el libro no pone límite de turnos: 15 (asunción)
  evaluate(S,when){if(when==='immediate')return null;const g=reduced(S,'good'),e=reduced(S,'evil');
    if(g&&e)return{winner:'draw',why:'ambas fuerzas reducidas al 25% en el mismo turno [16-p33]'};
    if(e)return{winner:'good',why:'la fuerza Malvada reducida al 25% [16-p33]'};
    if(g)return{winner:'evil',why:'la fuerza Buena reducida al 25% [16-p33]'};
    return when==='final'?{winner:'draw',why:'límite de turnos sin que ninguna fuerza llegue al 25% (asunción)'}:null}};
HOOK.battleTrees={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};
    for(const m of S.models.filter(x=>x.side==='evil')){m.sr=m.sr||{};m.sr['Woodland Creature']=true;const h=m.sr.Hatred;m.sr.Hatred=Array.isArray(h)?(h.includes('Elf')?h:h.concat(['Elf'])):['Elf']}},   // Por el bosque: Criatura del Bosque; Muerte a los Elfos: Odio (Elfo)
  fightBonus(S,m){return isRaz(m)&&require('./game').engagedWithT(S,m).some(e=>(e.kw||[]).includes('Elf'))?1:0},   // El Señor de la Guerra: +1 al Combate contra un Elfo
  fightRr1(S,m){return (m.kw||[]).includes('Elf')}};   // Defender el bosque: los Elfos repiten los 1 para Herir en la Fase de Lucha

// 14. Crossing of the Anduin [16-p34-35]
PART.crossingAnduin={good:['Wood Elf Captain with Elf bow','12 Wood Elf Warriors: 4 with throwing daggers, 4 with Wood Elf spear, 4 with Elf bow','1 Wood Elf Sentinel'],
  evil:['Muzg\u00far, Orc Shaman','Orc Captain with shield','12 Orc Warriors: 4 with shield, 4 with spear, 2 with two-handed weapon, 2 with Orc bow','6 Warg Riders: 2 with shield, 2 with throwing spear, 2 with Orc bow','6 Orc Trackers']};
const caOut=(S,m)=>m.pos.x-m.r>12+1e-9;   // m\u00e1s all\u00e1 de 12" del borde oeste (medido a la peana)
const caLeft=S=>S.models.filter(m=>m.side==='evil'&&!m.isMount&&!m.sepMount&&m.alive&&!m.exited).length;
SC.crossingAnduin={name:'El cruce del Anduin',board:{w:48,h:48},turns:15,   // el libro no pone l\u00edmite de turnos: 15 (asunci\u00f3n)
  evaluate(S,when){const out=S.models.filter(m=>m.side==='evil'&&!m.isMount&&!m.sepMount&&m.exited&&m.exitEdge==='W').length;
    if(out>=10)return{winner:'evil',why:out+' Malvados han escapado por el borde oeste [16-p34]'};
    if(out+caLeft(S)<10)return{winner:'good',why:'imposible que escapen 10 Malvados [16-p34]'};
    return when==='final'?{winner:'draw',why:'l\u00edmite de turnos sin objetivo cumplido (asunci\u00f3n)'}:null}};
HOOK.crossingAnduin={
  setup(S){const b=board(S);S.terrain=(S.terrain||[]).concat(carnenRiver(b.w,b.h));S.start={good:side(S,'good').length,evil:side(S,'evil').length}},   // r\u00edo de 6" con un vado de 6" en el centro
  swimMod(S,m){return-1},   // La Anduin: -1 adicional a la prueba de Nadar
  exitEdges(S,m){return m.side==='evil'?['W']:[]},
  canEnter(S,m,dest){if(m.side!=='good')return true;return dest.x-m.r<=12+1e-9||(caOut(S,m)&&dest.x<m.pos.x-1e-9)},   // Defended nuestras fronteras: sin alejarse voluntariamente a m\u00e1s de 12" del borde oeste
  mustMoveBack(S,m){return m.side==='good'&&!m.moved&&caOut(S,m)}};   // si empieza su Movimiento a m\u00e1s de 12", debe intentar volver

// 15. Attack on Lórien [16-p36-37]
PART.attackLorien={good:['Orophin','Wood Elf Captain with Elf bow','12 Galadhrim Warriors: 4 with shield, 4 with spear and shield, 4 with Elf bow','12 Wood Elf Warriors: 4 with throwing daggers, 4 with Wood Elf spear, 4 with Elf bow'],
  evil:['Muzg\u00far, Orc Shaman','Orc Captain with shield','Orc Shaman','24 Orc Warriors: 8 with shield, 8 with spear, 4 with two-handed weapon, 4 with Orc bow','6 Warg Riders: 2 with shield, 2 with throwing spear, 2 with Orc bow','6 Orc Trackers']};
const MALLORN_R=1.5;   // tronco de 3" de di\u00e1metro [16-p37]
const isShamanL=m=>m.side==='evil'&&!m.isMount&&/^(Muzg|Orc Shaman)/i.test(m.name||'');
function mallornFights(S){const g=require('./game'),t=S.mallornM;if(!t||!t.alive)return;
  const touch=m=>G.dist(m.pos,t.pos)-t.r-m.r<=0.05+1e-9;
  const fighters=S.models.filter(m=>m.alive&&m.pos&&m.side==='evil'&&!m.isMount&&!m.sepMount&&!m.prone&&!m.fired&&!m.fought&&!m.supportedTurn&&touch(m)&&g.engagedWithT(S,m).length===0).sort((a,b)=>a.id-b.id);   // sin haber estado ni estar en una Lucha, sin disparar
  const go=fighters.filter(m=>S.decide('fightMallorn',{model:m,S},[true,false]));if(!go.length)return;
  const SP=g.findSupportT(S,go);for(const u of SP.sup){u.supporter=true;u.supportedTurn=true}   // se puede apoyar a quienes luchan contra el \u00e1rbol
  for(const m of go){if(!t.alive)break;const sup=(SP.supported.get(m)||[]).length,n=(m.P.A||1)+sup;m.fought=true;
    S.emit({e:'mallornFight',id:m.id,attacks:n},'16-p37');g.strikeAttackT(S,m,t,n,0)}}   // el \u00e1rbol siempre pierde y cuenta como Atrapado: golpea el atacante
SC.attackLorien={name:'Ataque a L\u00f3rien',board:{w:48,h:48},turns:10,
  evaluate(S,when){const t=S.mallornM;if(t&&!t.alive)return{winner:'evil',why:'el \u00e1rbol Mallorn ha sido destruido [16-p37]'};
    return when==='final'?{winner:'good',why:'el Mallorn sigue en pie tras el turno 10 [16-p37]'}:null}};
HOOK.attackLorien={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};const b=board(S),g=require('./game');
    const t=g.mkModel(9001,'good','Mallorn Tree',{Mv:0,F:0,Sh:0,S:0,D:10,A:0,W:10,C:0,M:0,Wi:0,Fa:0},b.w/2,b.h/2,{kw:['Tree'],sr:{}});t.r=MALLORN_R;t.trappedNow=true;t.alive=true;t.pos={x:b.w/2,y:b.h/2};t.hero=false;S.mallornM=t;   // D10, 10 Heridas, siempre Atrapado
    for(const m of S.models.filter(isShamanL)){m.powers=(m.powers||[]).concat([{name:'Decay',cast:4,range:6}]);m.decayWill=1}},   // Decay: Poder adicional de Muzg\u00far y del Cham\u00e1n Orco
  turnStart(S){for(const m of S.models.filter(x=>x.alive&&isShamanL(x)))m.decayWill=1},   // un punto de Voluntad gratuito por turno, solo para Decay
  onDeath(S,m){},
  fightPhaseEnd(S){mallornFights(S)}};

// 16. Trapped on both Sides [16-p38-39]
PART.trappedBoth={good:['R\u00famil','Orophin','Wood Elf Captain with Elf bow','24 Galadhrim Warriors: 8 with shield, 8 with spear and shield, 8 with Elf bow','12 Wood Elf Warriors: 4 with throwing daggers, 4 with Wood Elf spear, 4 with Elf bow','4 Guard of the Galadhrim Court','1 Wood Elf Sentinel'],
  evil:['Muzg\u00far, Orc Shaman','Dr\u00fbzhag the Beastcaller','Ashr\u00e2k','Orc Shaman','24 Orc Warriors: 8 with shield, 8 with spear, 4 with two-handed weapon, 4 with Orc bow','6 Warg Riders: 2 with shield, 2 with throwing spear, 2 with Orc bow','6 Orc Trackers','24 Moria Goblins: 8 with shield, 8 with spear, 8 with Goblin bow','4 Venom-back Spiders','2 Warg Marauders']};
const nightSetup=S=>{S.darkNight=true;S.isLit=()=>false};   // Cover of Darkness: visibilidad 12", +1 para herir a los disparos (Moradores de las Cuevas ven normal) [16-p39]
const wholly6=(m,b)=>G.dist(m.pos,{x:b.w/2,y:b.h/2})+m.r<=6+1e-9;
SC.trappedBoth={name:'Atrapados por ambos lados',board:{w:48,h:48},turns:12,
  evaluate(S,when){const end11=when==='turnEnd'&&S.campEnd11&&S.turn===11&&S.decide('trappedEnd11',{side:'good',S},[false,true]);if(when!=='final'&&!end11)return null;const b=board(S),n=sd=>S.models.filter(m=>m.side===sd&&m.alive&&!m.exited&&!m.isMount&&!m.sepMount&&m.pos&&wholly6(m,b)).length,g=n('good'),e=n('evil');
    return{winner:g>e?'good':e>g?'evil':'draw',why:g+' Buenos contra '+e+' Malvados totalmente a \u22646" del centro [16-p39]'}}};
HOOK.trappedBoth={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};nightSetup(S)},
  darkMagicsEvil:true,   // Dark Magics: los Malvados repiten cualquier n\u00famero de D6 de la tirada de Lanzamiento
  autoCourage(S,m){return m.side==='good'}};   // Defender el Bosque Dorado: los Buenos superan todas las pruebas de Valor

// 17. Final Assault on Lothl\u00f3rien [16-p40-41]
PART.finalLorien={good:['Galadriel with mirror of Galadriel','Celeborn with heavy armour, shield and Elven-made hand-and-a-half sword','R\u00famil','Orophin','24 Galadhrim Warriors: 8 with shield, 8 with spear and shield, 8 with Elf bow','12 Wood Elf Warriors: 4 with throwing daggers, 4 with Wood Elf spear, 4 with Elf bow','4 Guard of the Galadhrim Court','3 Wood Elf Sentinels'],
  evil:['Muzg\u00far, Orc Shaman','Dr\u00fbzhag the Beastcaller','Ashr\u00e2k','Orc Shaman','24 Orc Warriors: 8 with shield, 8 with spear, 4 with two-handed weapon, 4 with Orc bow','6 Warg Riders: 2 with shield, 2 with throwing spear, 2 with Orc bow','6 Orc Trackers','24 Moria Goblins: 8 with shield, 8 with spear, 8 with Goblin bow','8 Venom-back Spiders','3 Warg Marauders']};
const isGaladriel=m=>/^Galadriel/i.test(m.name||'');
SC.finalLorien={name:'El asalto final a Lothl\u00f3rien',board:{w:48,h:48},turns:15,   // el libro no pone l\u00edmite de turnos: 15 (asunci\u00f3n)
  evaluate(S,when){const ga=S.models.find(isGaladriel);if(ga&&!ga.alive&&!ga.exited)return{winner:'evil',why:'Galadriel ha ca\u00eddo: victoria inmediata del Mal [16-p41]'};
    if(when==='immediate')return null;const g=reduced(S,'good'),e=reduced(S,'evil');
    if(g&&e)return{winner:'draw',why:'ambas fuerzas reducidas al 25% en el mismo turno [16-p41]'};
    if(e)return{winner:'good',why:'la fuerza Malvada reducida al 25% [16-p41]'};
    if(g)return{winner:'evil',why:'la fuerza Buena reducida al 25% [16-p41]'};
    return when==='final'?{winner:'draw',why:'l\u00edmite de turnos sin que ninguna fuerza llegue al 25% (asunci\u00f3n)'}:null}};
HOOK.finalLorien={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};nightSetup(S);const b=board(S);S.mirrorPos={x:b.w/2,y:b.h-12}},   // el espejo de Galadriel a 12" del centro del borde norte (marcador)
  darkMagicsEvil:true,autoCourage(S,m){return m.side==='good'}};


// ---- 18. Fall of Dol Guldur [16-p42-43] ----
PART.fallDolGuldur={good:['Galadriel','Celeborn with heavy armour, shield and Elven-made hand-and-a-half sword','R\u00famil','Orophin','24 Galadhrim Warriors: 8 with shield, 8 with spear and shield, 8 with Elf bow','4 Guard of the Galadhrim Court'],
  evil:['6 Castellans of Dol Guldur with Morgul Blade','12 Hunter Orcs: 4 with Orc bow, 2 with two-handed pick, 6 with no additional wargear','12 Fell Wargs','4 Mirkwood Spiders']};
SC.fallDolGuldur={name:'La ca\u00edda de Dol Guldur',board:{w:48,h:48},turns:15,   // el libro: «la partida dura hasta que un jugador cumple su objetivo» (sin l\u00edmite): 15 turnos como tope de seguridad (asunci\u00f3n); sin ganador = empate
  evaluate(S,when){const ga=S.models.find(isGaladriel);if(ga&&!ga.alive&&!ga.exited)return{winner:'evil',why:'Galadriel ha ca\u00eddo: victoria inmediata del Mal [16-p43]'};
    if((S.dgRuins||[]).length&&S.dgRuins.every(r=>!r.alive))return{winner:'good',why:'las siete ruinas de Dol Guldur han sido destruidas [16-p43]'};
    return when==='final'?{winner:'draw',why:'l\u00edmite de turnos de seguridad sin que nadie cumpla su objetivo (asunci\u00f3n)'}:null}};
HOOK.fallDolGuldur={
  setup(S){if(!S.dgRuins)S.dgRuins=dgRuins(board(S).w,board(S).h);
    for(const m of S.models.filter(x=>x.alive&&isGaladriel(x)))m.powers=[{name:'Break Stone',cast:4,range:3}];   // La Dama de la Luz: solo puede lanzar Break Stone [16-p43]
    for(const m of S.models.filter(x=>x.side==='good'&&x.hero&&!x.isMount)){m.might=Math.max(0,(m.might||0)-1);S.emit({e:'wearyFromWar',id:m.id,might:m.might},'16-p43')}}};   // Weary from War: un punto de Poder menos

return PART};

// Ruinas de Dol Guldur: siete, repartidas uniformemente, di\u00e1metro 6", ninguna a ≤6" del borde sur [16-p43]
const dgRuins=(W,H)=>[[.25,.29],[.5,.29],[.75,.29],[.125,.71],[.375,.71],[.625,.71],[.875,.71]].map((p,i)=>({id:9101+i,name:'Ruina de Dol Guldur',pos:{x:W*p[0],y:H*p[1]},r:3,alive:true,isRuin:true,side:'none'}));
module.exports.deploy=function(DEPLOY,D){const{within,any,G}=D;
  const isD=m=>/^D[aá]in Ironfoot/i.test(m.name||'');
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
      {side:'good',match:any,zone:(S2,m)=>({test:p=>G.dist(p,{x:W/2,y:H})-m.r<=12+1e-6})}]};   // el resto a ≤12" del centro del borde norte
  DEPLOY.dainLast=(S,W,H)=>{
    return[{side:'good',match:isD,zone:within({x:W/2,y:H/2},0.6)},   // Dáin en el centro
      {side:'good',match:any,zone:(S2,m)=>({test:p=>{const d=S2.models.find(isD);return G.dist(p,d.pos)-d.r-m.r<=3+1e-6}})},   // el resto a ≤3" de él
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>S2.models.every(g=>g.side!=='good'||!g.alive||g.deployed!==true||G.dist(p,g.pos)-g.r-m.r>=6-1e-6)})}]};   // en cualquier punto a ≥6" de todo Bueno
  DEPLOY.retreatErebor=(S,W,H)=>{const ev=S.models.filter(m=>m.side==='evil').sort((a,b)=>a.id-b.id),ru=ev.find(m=>/^Rutabi/i.test(m.name)),bg=ev.find(m=>/^Br[oó]rg[iî]r/i.test(m.name));
    const rest=ev.filter(m=>m!==ru&&m!==bg),halfW=new Set([ru.id,...rest.filter((m,i)=>i%2===0).map(m=>m.id)]);   // dos mitades (casi) iguales, cada una con un Héroe con nombre
    return[{side:'good',match:any,zone:(S2,m)=>({test:p=>G.dist(p,{x:W/2,y:0})-m.r<=(require('./campaign16').has(S,'deploy15')?15:12)+1e-6})},   // a ≤12" del centro del borde sur (15" con el bonus de campaña [16-p47])
      {side:'evil',match:m=>halfW.has(m.id),zone:(S2,m)=>({test:p=>p.x-m.r<=6+1e-6&&p.y+m.r<=H-12+1e-6})},   // la mitad de Rutabi: a ≤6" del borde oeste y no a ≤12" del norte
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.x+m.r>=W-6-1e-6&&p.y+m.r<=H-12+1e-6})}]};   // la de Brórgîr: a ≤6" del borde este
  DEPLOY.siegeErebor=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.y+m.r>=H-6-1e-6})},   // a ≤6" del borde norte
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>SE_LAD.some(x=>G.dist(p,{x,y:0})-m.r<=1+1e-6)&&p.y-m.r>=-1e-6})}];   // a ≤1" de una Escala
  DEPLOY.tideTurns=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>G.dist(p,{x:W/2,y:H})-m.r<=12+1e-6})},   // a ≤12" del centro del borde norte
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.y-m.r<=24+1e-6})}];   // a ≤24" del borde sur
  DEPLOY.gollumEscape=(S,W,H)=>[{side:'evil',match:m=>/^Gollum/i.test(m.name||''),zone:within({x:W/2,y:H/2},0.6)},   // Gollum en el centro (lo coloca el Mal primero)
      {side:'good',match:any,zone:(S2,m)=>({test:p=>G.dist(p,{x:W/2,y:H/2})-m.r<=6+1e-6})},   // el Bien a ≤6" del centro
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>Math.min(p.x,W-p.x,p.y,H-p.y)-m.r<=6+1e-6})}];   // el resto del Mal a ≤6" de cualquier borde
  DEPLOY.uneasyAlliance=(S,W,H)=>{const gd=S.models.filter(m=>m.side==='good').sort((a,b)=>a.id-b.id),isMk=m=>/^Mirkwood Spiders?$/i.test(m.name||''),isGi=m=>/^Giant Spiders?$/i.test(m.name||'');
    const nestSp=new Map();let k=0;for(const lst of[gd.filter(isMk).slice(2),gd.filter(isGi).slice(2)])for(const m of lst)nestSp.set(m.id,UA_NESTS[(k++)%4]);   // los 2+2 restantes: uno en cada Nido
    const ent={x:W,y:H/2};
    return[{side:'good',match:m=>nestSp.has(m.id),zone:(S2,m)=>({test:p=>G.dist(p,nestSp.get(m.id))<=UA_NR+1e-6})},
      {side:'good',match:any,zone:(S2,m)=>({test:p=>G.dist(p,ent)-m.r<=12+1e-6})},   // la Reina, 2 Arañas del Bosque Negro, 2 Arañas Gigantes y los Murciélagos a ≤12" de la entrada
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.x-m.r<=12+1e-6})}]};   // el Mal a ≤12" del borde oeste
  DEPLOY.attackBeornings=(S,W,H)=>{const ev=S.models.filter(m=>m.side==='evil').sort((a,b)=>a.id-b.id),half=new Set(ev.filter((m,i)=>i%2===0).map(m=>m.id));
    return[{side:'good',match:m=>!/^Grimbeorn/i.test(m.name||''),zone:(S2,m)=>({test:p=>G.dist(p,{x:W/2,y:H/2})-m.r<=6+1e-6})},   // los Beornings a ≤6" del centro
      {side:'evil',match:m=>half.has(m.id),zone:(S2,m)=>({test:p=>p.x+m.r>=W-12-1e-6})},   // la mitad a ≤12" del borde este
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.x-m.r<=12+1e-6})}]};   // la otra mitad a ≤12" del borde oeste
  DEPLOY.burningMirkwood=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.y+m.r>=H-12-1e-6})},   // el Bien a ≤12" del borde norte
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.y-m.r<=12+1e-6})}];   // el Mal a ≤12" del borde sur
  DEPLOY.battleTrees=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.y+m.r>=H-12-1e-6&&p.x-m.r>=12-1e-6&&p.x+m.r<=W-12+1e-6})},   // el Bien a ≤12" del norte pero no a ≤12" del este ni del oeste
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.y-m.r<=12+1e-6})}];
  DEPLOY.crossingAnduin=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.x-m.r<=12+1e-6})},   // el Bien a ≤12" del borde oeste
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.x+m.r>=W-12-1e-6})}];   // el Mal a ≤12" del borde este
  DEPLOY.attackLorien=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.x-m.r<=12+1e-6})},   // el Bien a ≤12" del borde oeste
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.x+m.r>=W-12-1e-6})}];   // el Mal a ≤12" del borde este
  DEPLOY.trappedBoth=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>G.dist(p,{x:W/2,y:H/2})-m.r<=6+1e-6})},   // el Bien a ≤6" del centro
      {side:'evil',match:m=>(m.kw||[]).includes('Mordor'),zone:(S2,m)=>({test:p=>p.x+m.r>=W-12-1e-6})},   // los Mordor a ≤12" del borde este
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.x-m.r<=12+1e-6})}];   // los Moria y las Arañas a ≤12" del borde oeste
  DEPLOY.fallDolGuldur=(S,W,H)=>{const R=S.dgRuins=dgRuins(W,H),idx=new Map();   // el Mal: un Castell\u00e1n en cada ruina y el resto repartido por igual entre las siete [16-p43]
    const ev=S.models.filter(m=>m.side==='evil').sort((a,b)=>a.id-b.id);let j=0;
    ev.filter(m=>/^Castellan/i.test(m.name||'')).forEach((m,i)=>idx.set(m.id,i%7));   // 6 Castellanos para 7 ruinas: una ruina se queda sin Castell\u00e1n (asunci\u00f3n)
    ev.filter(m=>!idx.has(m.id)).forEach(m=>{idx.set(m.id,(6+j)%7);j++});
    return[{side:'evil',match:m=>idx.has(m.id),zone:(S2,m)=>({test:p=>G.dist(p,R[idx.get(m.id)].pos)+m.r<=3+1e-6})},
      {side:'good',match:any,zone:(S2,m)=>({test:p=>p.y-m.r<=6+1e-6})}]};   // el Bien a ≤6" del borde sur
  DEPLOY.finalLorien=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>G.dist(p,{x:W/2,y:H})-m.r<=12+1e-6})},   // el Bien a ≤12" del centro del borde norte
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.y-m.r<=12+1e-6})}];   // el Mal a ≤12" del borde sur
};
