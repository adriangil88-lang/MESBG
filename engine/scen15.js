'use strict';
// Escenarios del libro 15 «War in Rohan» (pp.10-53 + apéndice). Cada uno cita su página [15-pNN] (página impresa).
// ASUNCIONES documentadas: las posiciones «como muestra el mapa» no están en el texto; se usan posiciones simétricas sobre el tablero.
const G=require('./geom');
const C15=()=>require('./campaign15');
const cfx=(S,k)=>!!(S&&S.campFx15&&S.campFx15.includes(k));   // efectos de la campaña War in Rohan [15-p56-59] activos en este escenario
const cfxId=(S,id,k)=>!!(S&&S.campaign&&S.campaign.kind==='rohan'&&C15().fxFor(S.campaign,id).includes(k));   // igual, pero antes de la preparación (despliegue)
const isRohanCel=m=>m.side==='good'&&!m.isMount&&/^(Eorl|Rider of Rohan|Sons? of Eorl)/i.test(m.name||'');
const AE=48,AE_HALL={x0:19,x1:29,y0:18,y1:30},AE_DOOR=[23,25],AE_HOUSES=[[7,40],[38,42],[8,26],[38,27]],AE_HR=3,AE_TURNS=15;   // Salón Dorado 10"x12" con puerta de 2" al sur; 4 casas de 6"x6": ASUNCIONES (el mapa no da cotas)   // Salón Dorado 10"x12" con puerta de 2" al sur; 4 casas de 6"x6": ASUNCIONES (el mapa no da cotas)
// 1. Burning of the Westfold [15-p10-11]: 7 casas de Rohan (1 en el centro, 3 en cada mitad); radio 2" (asunción)
const WF_HOUSES=[[24,24],[8,8],[8,24],[8,40],[40,8],[40,24],[40,40]];
const WF_R=2;
const isDunl=m=>m.side==='evil'&&/Dunlending|Wild Man|Gor[uû]lf|Frida/i.test(m.name||'');
const touchB=(m,b)=>G.dist(m.pos,b.pos)<=m.r+b.r+0.02;

// ---- Los Vados del Isen [15-p14-17] ----
// Río de 6" de ancho de norte a sur por el centro; el vado es un tramo de 6" de largo en medio del río (sin agua profunda). El río cuenta como agua profunda a todos los efectos.
const riverPolys=(W,H)=>{const x0=W/2-3,x1=W/2+3,f0=H/2-3,f1=H/2+3;
  const mk=(y0,y1)=>({type:'difficult',kind:'water',deep:true,poly:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],c:{x:W/2,y:(y0+y1)/2},r:Math.hypot(3,(y1-y0)/2)});
  return[mk(0,f0),mk(f1,H)]};
const onFord=(S,m)=>{const b=S.board||{w:48,h:48};const x0=b.w/2-3,x1=b.w/2+3,y0=b.h/2-3,y1=b.h/2+3;   // «en el vado» = alguna parte de la peana sobre el vado (asunción: el texto no lo precisa)
  const cx=Math.max(x0,Math.min(x1,m.pos.x)),cy=Math.max(y0,Math.min(y1,m.pos.y));return Math.hypot(m.pos.x-cx,m.pos.y-cy)<m.r-1e-9||(m.pos.x>=x0&&m.pos.x<=x1&&m.pos.y>=y0&&m.pos.y<=y1)};
const FORDS_GOOD=['12 Riders of Rohan: 4 with throwing spears, 8 with no additional equipment','12 Warriors of Rohan: 4 with shield, 4 with throwing spear & shield, 4 with bow','12 Helmingas: 4 with shield, 4 with throwing spear & shield, 4 with bow','3 Rohan Outriders on horse'];   // «24 Warriors of Rohan: 8/8/8 (la mitad pueden ser Helmingas)»: 12 Guerreros + 12 Helmingas, mitad de cada equipo (asunción)
const FORDS_EVIL_COMMON=['9 Dunlending Warriors: 3 with shield, 3 with two-handed axe, 3 with bow','6 Warg Riders: 2 with shield, 2 with Orc bow, 2 with throwing spears'];
const isWg=m=>m.side==='evil'&&m.cav&&/Warg/i.test(m.name||'');
const isHama=m=>m.side==='good'&&/^H[aá]ma/i.test(m.name||'');
const isGam=m=>m.side==='good'&&/^Gamling/i.test(m.name||'');
const isGimli=m=>m.side==='good'&&/^Gimli/i.test(m.name||'');
const isLeg=m=>m.side==='good'&&/^Legolas/i.test(m.name||'');
const isTheo=m=>/^Th[eé]odred/i.test(m.name||'');
const isHelm=m=>/^Helminga/i.test(m.name||'');
const isGrim=m=>/^Grimbold/i.test(m.name||'');
const isElf=m=>/^Elfhelm/i.test(m.name||'');
// ---- Emboscada nocturna [15-p18-19] ----
const isHob=m=>m.side==='good'&&/^(Meriadoc|Peregrin)/i.test(m.name||'');
const isGrish=m=>m.side==='evil'&&/^Grishn/i.test(m.name||'');

const FK_S=24,FK_DOOR=[9,15],FK_STAIRS={x0:0,x1:3,y0:9,y1:15};   // tablero 2'x2'; puertas del torreón en el centro del borde oeste (6" de ancho, medido del mapa); escalera 3"x6" delante
const fkRect=(p,R)=>Math.hypot(Math.max(R.x0-p.x,0,p.x-R.x1),Math.max(R.y0-p.y,0,p.y-R.y1));
const HD=48,HD_WALL=24,HD_WALK=18,HD_CUL=[9,15],HD_GATE=[33,39],HD_CAUSE={x0:24,x1:36,y0:33,y1:39};   // Muralla en x=24 (y 0-24; pasarela de 6"); torreón = cuadrado 24"x24" del NO; culvert en el centro de la Muralla (6"); puertas en la cara este del torreón; calzada = tira de 12"x6" delante de las puertas (medidas del mapa, asunciones)
const hdInHorn=m=>m.pos.x<=HD_WALL+1e-9&&m.pos.y>=24-1e-9;
const hdOnCause=m=>m.pos.x>=HD_CAUSE.x0-1e-9&&m.pos.x<=HD_CAUSE.x1+1e-9&&m.pos.y>=HD_CAUSE.y0-1e-9&&m.pos.y<=HD_CAUSE.y1+1e-9;
const HD_HEROES=/^(Aragorn|Legolas|Gimli|Theoden|Théoden|Gamling|Aldor|Haleth|Haldir)/i;
module.exports=function install(SC,HOOK,H){
const {byName,slain,side,board,exitModel,enter}=H;
const D6=S=>S.rng.d6();
const PART={};
const startOf=(S,s)=>S.start&&S.start[s]!=null?S.start[s]:side(S,s).length;

const get=(S,re)=>byName(S,re)[0];
const enterM=(S,m,edge,pt)=>{m.wounds=m.P0.W;m.prone=false;m.fled=false;m.alive=true;m.exited=false;m.reserve=false;enter(S,m,edge,pt)};

PART.burningWestfold={good:['2 Captains of Rohan with shield','24 Warriors of Rohan: 8 with shield, 8 with throwing spear & shield, 8 with bow'],
  evil:['Gorulf Ironskin','Frida Tallspear','The Wild Man Oathmaker','12 Wild Man of Dunland','6 Dunlending Warriors with shield','6 Dunlending Warriors with bow','6 Dunlending Huscarls']};
SC.burningWestfold={name:'El incendio del Folde Oeste',board:{w:48,h:48},turns:10,
  evaluate(S,when){if(when!=='final')return null;const hs=S.houses||[],n=hs.filter(h=>h.alight||h.consumed).length,tot=hs.length;
    const half=tot/2;let w=n>half?'evil':n<half?'good':'draw';
    if(w==='evil'&&S.captainEscaped)return{winner:'draw',why:n+' de '+tot+' casas arden, pero un Capitán avisó al Rey: lo mejor para el Mal es empate'};
    return{winner:w,why:n+' de '+tot+' casas arden'}}};
const WF_ISCAPT=m=>m.side==='good'&&/^Captains? of Rohan/i.test(m.name||'');
HOOK.burningWestfold={
  setup(S){S.houses=WF_HOUSES.map((q,i)=>({i,pos:{x:q[0],y:q[1]},r:WF_R,alight:false,consumed:false}));S.start={good:side(S,'good').length,evil:side(S,'evil').length};
    S.objectives=S.houses.map(h=>({x:h.pos.x,y:h.pos.y,owner:null}));   // atrae a la IA hacia las casas (solo guía de movimiento)
    S.wfNever={};   // modelos Dunlendos aún fuera de juego (reserva)
    for(const m of S.models.filter(x=>x.side==='evil'&&!/^(The Wild Man Oathmaker|Wild Man of Dunland)/i.test(x.name))){m.alive=false;m.reserve=true;m.exited=false}},
  exitEdges(S,m){if(!WF_ISCAPT(m))return[];if(side(S,'good').filter(x=>x.alive).length>startOf(S,'good')*0.5+1e-9)return[];return['N','S','E','W']},   // Warn the King: con el Bien al 50% o menos, un Capitán puede salir por cualquier borde
  onExit(S,m){if(WF_ISCAPT(m))S.captainEscaped=true},
  afterMove(S,sd){
    if(sd==='evil'){
      for(const m of S.models.filter(x=>x.alive&&isDunl(x)&&x.torchTurn!==S.turn)){const b=S.houses.find(q=>!q.alight&&!q.consumed&&touchB(m,q));if(!b)continue;   // Torching Buildings: 5+
        if(!S.decide('torch',{model:m,S,house:b},[true,false]))continue;m.torchTurn=S.turn;const r=D6(S);S.emit({e:'torch',id:m.id,house:b.i,dice:r,ok:r>=5},'15-p11');if(r>=5)b.alight=true}
      // Dunlending Reinforcements: al final del primer Movimiento Malvado y de cada turno siguiente para los que fallaron
      S.wfRoll=S.wfRoll||{n:0};S.wfRoll.n++;
      for(const m of S.models.filter(x=>x.side==='evil'&&x.reserve&&!x.exited&&isDunl(x))){const retry=(S.wfNever[m.id]||0)>0;const r=D6(S),tot=r+(retry?1:0);S.emit({e:'reinforceRoll',id:m.id,dice:r,total:tot,need:3},'15-p11');
        if(tot>=3){const b=board(S);const pts=[];for(const e of ['N','S','E','W'])for(const f of [0.2,0.4,0.6,0.8])pts.push({edge:e,pt:(e==='N'||e==='S'?b.w:b.h)*f});const o=S.decide('reinfEntry',{model:m,S},pts);enterM(S,m,o.edge,o.pt);S.emit({e:'arrive',side:'evil',id:m.id,edge:o.edge},'15-p11')}
        else S.wfNever[m.id]=(S.wfNever[m.id]||0)+1}}
    else for(const m of S.models.filter(x=>x.alive&&x.side==='good'&&x.putTurn!==S.turn)){   // Put the Fires Out!
      const b=S.houses.find(q=>q.alight&&!q.consumed&&touchB(m,q));if(!b)continue;if(!S.decide('putOut',{model:m,S,house:b},[true,false]))continue;
      m.putTurn=S.turn;const r=D6(S);S.emit({e:'putOut',id:m.id,house:b.i,dice:r},'15-p11');if(r===6)b.alight=false;else if(r===1)b.consumed=true}}};

// 5. Warg Attack [15-p22-23]
PART.wargAttack={good:['Théoden, King of Rohan with horse','Aragorn - Strider with horse','Legolas Greenleaf with horse','Gimli, son of Glóin','Gamling, Captain of Rohan with horse','Háma, Captain of Rohan','6 Riders of Rohan: 2 with shield, 2 with throwing spear, 2 with no additional equipment'],
  evil:['Sharku with Warg','Orc Captain on Warg','18 Warg Riders: 6 with shield, 6 with Orc bow, 6 with throwing spear']};
SC.wargAttack={name:'Ataque de Wargos',board:{w:48,h:48},turns:12,
  evaluate(S,when){const slain=S.models.filter(m=>m.side==='good'&&m.hero&&!m.alive&&!m.reserve).length;   // los que aún no han entrado no cuentan como abatidos
    if(slain>=3)return{winner:'evil',why:slain+' Héroes del Bien abatidos'};
    return when==='final'?{winner:'good',why:'solo '+slain+' Héroes del Bien abatidos en 12 turnos'}:null}};
HOOK.wargAttack={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};
    const h=get(S,/^H[aá]ma/i);if(h){h.prone=true;h.might=1;h.P.M=1;h.P0.M=1}   // Háma: tumbado y con un solo punto de Poder
    for(const m of S.models.filter(x=>!x.deployed||x.deployed===false)){m.alive=false;m.reserve=true;m.exited=false}},   // el resto, fuera del tablero («To Battle!»)
  priority(S){return S.turn===1?'evil':null},                       // Surprise Attack: Prioridad automática del Mal en el turno 1
  noHeroic(S,h){return S.turn===1&&h.side==='good'},                // …y el Bien no declara Acciones Heroicas en el turno 1
  fightBonus(S,m){return m.side==='evil'&&m.cav&&m.charged?1:0},   // los Jinetes malignos +1 al Combate en un turno en que cargan
  afterMove(S,sd){const b=board(S);const edge=sd==='good'?'E':'W';   // To Battle!: al final del Movimiento de cada jugador, D6 por modelo fuera del tablero: 3+ entra por su borde
    for(const m of S.models.filter(x=>x.side===sd&&x.reserve&&!x.alive&&!x.exited&&!isGimli(x))){const r=D6(S),nd=sd==='good'&&cfx(S,'enter2')?2:3;S.emit({e:'toBattleRoll',id:m.id,dice:r,need:nd},'15-p22');if(r<nd)continue;
      const pts=[0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9].map(f=>b.h*f);const pt=S.decide('reinfEntry',{model:m,S},pts);enterM(S,m,edge,pt);S.emit({e:'arrive',side:sd,id:m.id,edge},'15-p22');
      if(isLeg(m)){const g=S.models.find(isGimli);if(g&&g.reserve&&!g.alive){g.alive=true;g.reserve=false;g.exited=false;g.wounds=g.P0.W;g.riding=true;g.inHowdah=true;g.cavRide=true;g.beastId=m.id;g.pos={x:m.pos.x,y:m.pos.y};m.passengers=[g]}}}}};

// 6. Raise the Ladders [15-p26-27]
const FTL=require('./fortress');
const isUrukBers=m=>m.side==='evil'&&/Berserker/i.test(m.name||'');
const isUrukWar=m=>m.side==='evil'&&/^Uruk-hai Warriors?/i.test(m.name||'');
PART.raiseLadders={good:['Aragorn - Strider with armour','Legolas Greenleaf with armour','Gimli, son of Glóin','Aldor','Haleth, son of Háma','Haldir with heavy armour and Elf bow','24 Warriors of Rohan: 8 with shield, 8 with throwing spear, 8 with bow','12 Galadhrim Warriors: 4 with spear & shield, 4 with Elf bow, 4 with no additional equipment'],
  evil:['4 Uruk-hai Captains with shield','32 Uruk-hai Warriors: 10 with shield, 10 with pike, 12 with crossbow','16 Uruk-hai Berserkers']};   // + 5 Escalas de asedio (se crean en la preparación)
const RL_WALL=6;
SC.raiseLadders={name:'Alzad las escalas',board:{w:48,h:48},turns:12,
  evaluate(S,when){if(when!=='final')return null;const n=(S.ladders||[]).filter(l=>l.raised&&!l.destroyed).length;
    return{winner:n<=2?'good':n>=4?'evil':'draw',why:n+' escalas apoyadas contra el muro'}}};
HOOK.raiseLadders={
  ladderRaiseRange:3,   // una escala movida a ≤3" del Muro del Abismo puede alzarse contra él
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};const b=board(S);
    S.terrain=(S.terrain||[]).concat([{type:'obstacle',kind:'wall',scalable:false,h:4,a:{x:RL_WALL,y:0},b:{x:RL_WALL,y:b.h},elevated:true}]);   // la Muralla: altura = la de las escalas (4", asunción)
    for(const m of S.models.filter(x=>x.side==='good'))m.onWall=true;
    const crew=S.models.filter(isUrukWar).sort((a,b2)=>a.id-b2.id);S.ladders=[];
    for(let k=0;k<5;k++){const c=crew.slice(k*4,k*4+4);const l=FTL.newLadder(S,{side:'evil',h:4,need:4,noDef:true,pos:{x:c[0].pos.x,y:c[0].pos.y}});FTL.carryTogether(S,l,c)}   // 5 escalas, cada una con 4 portadores (asunción: así empiezan)
    S.objectives=[{x:RL_WALL+1.5,y:b.h/2,owner:null}]},
  afterRaise(S,l,carriers){   // Berserkers: uno a ≤1" de la escala sube con ella [15-p26]
    const cand=S.models.filter(m=>isUrukBers(m)&&m.alive&&!m.carrying&&!m.prone&&!m.riding&&carriers.concat([]).some(c=>G.dist(c.pos,m.pos)-c.r-m.r<=1+1e-9));if(!cand.length)return;
    const bz=S.decide('ladderBerserker',{ladder:l,S},[null,...cand]);if(!bz)return;
    const top=l.top;let spot=null;const ys=[0];for(let k=1;k<12;k++){ys.push(k*bz.r*2,-k*bz.r*2)}
    for(const dy of ys){const p={x:top.x-bz.r-0.02,y:top.y+dy};if(p.y<bz.r||p.y>board(S).h-bz.r)continue;if(S.models.every(o=>o===bz||!o.alive||G.dist(o.pos,p)>=o.r+bz.r-1e-6)){spot=p;break}}
    if(spot){bz.pos=spot;bz.onWall=true;S.emit({e:'berserkerRaised',id:bz.id,ladder:l.id,onWall:true},'15-p26')}
    else{bz.pos={x:top.x,y:top.y};l.climbers.push(bz);bz.onLadder=l;bz.onWall=false;bz.elevatedDef=true;S.emit({e:'berserkerRaised',id:bz.id,ladder:l.id,onWall:false},'15-p26')}}};

// 7. Walls of Helm's Deep [15-p28-29]
PART.wallsHelms={good:['Aragorn - Strider with armour','Legolas Greenleaf with armour','Gimli, son of Glóin','Aldor','Haleth, son of Háma','Haldir with heavy armour and Elf bow','12 Warriors of Rohan: 4 with shield, 4 with throwing spear, 4 with bow','12 Galadhrim Warriors: 4 with spear & shield, 4 with Elf bow, 4 with no additional equipment'],
  evil:['4 Uruk-hai Captains with shield','20 Uruk-hai Warriors: 10 with shield, 10 with pike','16 Uruk-hai Berserkers']};
const WH_W=12,WH_H=24,WH_PARAPET=9,WH_LADDERS=[4,8,12,16,20];   // tablero 12"x24" (mapa); parapeto a 9" del borde oeste; 5 escalas espaciadas por igual (asunción: el mapa no da cotas)
const whAside=S=>S.wallsAside||(S.wallsAside=[]);
SC.wallsHelms={name:'Las Murallas de Helm\'s Deep',board:{w:WH_W,h:WH_H},turns:12,
  evaluate(S,when){if(when!=='final')return null;const k=S.whKills||0;const ar=S.models.find(m=>m.side==='good'&&/^Aragorn/i.test(m.name));const ad=!!ar&&!ar.alive;
    const need=cfx(S,'kill30')?30:cfx(S,'kill40')?40:35;return{winner:k>=need?(ad?'draw':'good'):'evil',why:k+' Malvados abatidos ('+need+' o más para el Bien)'+(ad?'; Aragorn ha muerto':'')}}};
const whFell=(S,m)=>{if(m&&m.alive&&m.pos&&m.pos.x>WH_PARAPET+1e-9){S.emit({e:'fellFromWall',id:m.id},'15-p29');require('./game').removeModel(S,m,'caída desde las murallas');if(!m.alive)HOOK.wallsHelms.onDeath(S,m)}};   // removeModel no avisa al escenario: se cuenta la baja aquí
const nbcArrive=S=>{const asd=whAside(S);const left=[],arrived=[];
    for(const m of asd.slice()){const opts=S.siegeLadders.filter(l=>whSpot(S,m,l));if(!opts.length){left.push(m);continue}
      const l=opts.length>1?S.decide('ladderEntry',{model:m,S},opts):opts[0];const p=whSpot(S,m,l);
      m.wounds=m.P0.W;m.prone=false;m.fled=false;m.alive=true;m.exited=false;m.reserve=false;m.deployed=true;m.pos=p;m.moved=0;m.moveAllow=m.P0.Mv;m.noCharge=false;m.charged=false;m.onWall=true;
      asd.splice(asd.indexOf(m),1);arrived.push(m);S.emit({e:'arrive',side:'evil',id:m.id,ladder:l.i,why:'Numbers Beyond Count'},'15-p28')}
    if(arrived.length)require('./game').moveGroup(S,'evil',arrived)};
HOOK.wallsHelms={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};S.whKills=0;S.wallsAside=[];
    S.board=Object.assign({},S.board,{w:WH_PARAPET,fields:WH_W-WH_PARAPET});   // el tablero jugable acaba en las almenas: retroceder contra ellas Atrapa; lo que caiga más allá (Arrojar…) muere
    S.siegeLadders=WH_LADDERS.map((y,i)=>({i,x:WH_PARAPET,y}));
    for(const m of S.models.filter(x=>x.side==='good'))m.onWall=true;
    for(const m of S.models.filter(x=>x.side==='evil'&&x.deployed!==true)){m.alive=false;m.deployed=false;m.reserve=false;whAside(S).push(m)}},   // los que no caben a ≤1" de las escalas esperan como los Guerreros abatidos (asunción)
  onDeath(S,m){if(m.side==='evil'){S.whKills=(S.whKills||0)+1;if(isUrukWar(m)&&!whAside(S).includes(m))whAside(S).push(m)}},   // Numbers Beyond Count: el Guerrero abatido se aparta
  spot:(S,m,l)=>whSpot(S,m,l),   // (para el oráculo)
  afterHurl(S,m){whFell(S,m)},
  endPhase(S){for(const m of S.models)whFell(S,m)},
  afterMove(S,sd){if(sd==='evil')nbcArrive(S)}};
function whSpot(S,m,l){const ys=[0];for(let k=1;k<12;k++){ys.push(k*m.r*2,-k*m.r*2)}
  for(let j=0;j<3;j++)for(const dy of ys){if(Math.abs(dy)>2+1e-9)continue;const p={x:l.x-m.r-0.02-j*m.r*2,y:l.y+dy};if(p.y<m.r||p.y>WH_H-m.r)continue;if(S.models.every(o=>o===m||!o.alive||!o.pos||G.dist(o.pos,p)>=o.r+m.r-1e-6))return p}return null}   // en contacto con la escala/almenas, hasta 3 filas (asunción)

// 8. Plant the Charges [15-p30-31]
PART.plantCharges={good:['Aragorn - Strider with armour','Legolas Greenleaf with armour','Gimli, son of Glóin','Haldir with heavy armour and Elf bow','12 Warriors of Rohan: 4 with shield, 4 with throwing spear, 4 with bow','12 Galadhrim Warriors: 4 with spear & shield, 4 with Elf bow, 4 with no additional equipment'],
  evil:['4 Uruk-hai Captains with shield','20 Uruk-hai Warriors: 10 with shield, 10 with pike','8 Uruk-hai Berserkers','6 Uruk-hai Warriors','3 Uruk-hai Berserkers']};   // los últimos 6 Guerreros y 3 Berserkers son los de los 3 Equipos de Demolición (2 Guerreros + 1 Berserker con antorcha + 1 Carga)
const PC_WALL=6,PC_CUL={x:6,y:24},PC_LADDERS=[3.5,13,19,35,41.5];   // medido del mapa: Muralla a ≤6" del borde oeste, escalas fuera de ella, culvert en el centro (asunción: en la cara exterior, y=24)
SC.plantCharges={name:'Plantad las cargas',board:{w:48,h:48},turns:20,   // el libro no pone límite de turnos: 20 (asunción); sin ganador = empate
  evaluate(S,when){const br=S.models.filter(m=>m.brand);
    if(S.pcBlown)return{winner:'evil',why:'una Carga de demolición estalló a ≤1" del culvert'};
    if(br.length&&br.every(m=>!m.alive))return{winner:'good',why:'todos los Berserkers con antorcha abatidos'};
    return when==='final'?{winner:'draw',why:'sin objetivo cumplido al llegar al límite de turnos'}:null}};
const pcChargeObjs=S=>S.chargeObjs||(S.chargeObjs=[]);
function pcSync(S){for(const o of pcChargeObjs(S)){const c=o.model;if(c.charge.gone||c.charge.det){o.carriers=[];continue}
    for(const m of S.models)if(m.carrying===o&&(m.side!=='evil'||!m.alive)){m.carrying=null}   // solo el Mal (el ejército de la carga) puede llevarla [01-p119]
    o.carriers=(o.carriers||[]).filter(m=>m.alive&&m.carrying===o);
    for(const m of S.models)if(m.alive&&m.side==='evil'&&m.carrying===o&&!o.carriers.includes(m))o.carriers.push(m);
    o.holder=o.carriers[0]||null;
    if(o.holder){o.pos={x:o.holder.pos.x,y:o.holder.pos.y};c.alive=false}
    else if(!c.alive){   // soltada (o el portador murió/cayó): vuelve a ser un modelo en el suelo, en contacto de peana con donde estaba
      let best=null;const base=o.pos;for(let i=0;i<24&&!best;i++)for(const d of [0,0.3,0.8,1.5]){const an=i*Math.PI/12,p={x:base.x+Math.cos(an)*(c.r+0.5+d),y:base.y+Math.sin(an)*(c.r+0.5+d)};
        if(p.x-c.r>PC_WALL+1e-9&&p.y>=c.r&&p.y<=48-c.r&&S.models.every(n=>!n.alive||n===c||G.dist(n.pos,p)>=n.r+c.r-1e-6)){best=p;break}}
      c.pos=best||{x:base.x,y:base.y};c.alive=true;S.emit({e:'chargeDropped',id:c.id},'01-p119')}}}
HOOK.plantCharges={
  detonationBonus(){return 1},   // Detonating the Charges: los Malvados suman 1 en la tabla de Detonación [15-p31]
  onDetonate(S,c){if(G.dist(c.pos,PC_CUL)-c.r<=1+1e-9)S.pcBlown=true},
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};S.wallsAside=[];S.chargeObjs=[];S.pcBlown=false;
    const b=board(S);S.terrain=(S.terrain||[]).concat([{type:'obstacle',kind:'wall',scalable:false,h:4,a:{x:PC_WALL,y:0},b:{x:PC_WALL,y:b.h},elevated:true}]);
    S.siegeLadders=PC_LADDERS.map((y,i)=>({i,x:PC_WALL,y}));
    for(const m of S.models.filter(x=>x.alive&&x.pos&&x.pos.x<=PC_WALL))m.onWall=true;
    const wars=S.models.filter(m=>m.side==='evil'&&/^Uruk-hai Warriors?/i.test(m.name)).sort((a,c)=>a.id-c.id),bers=S.models.filter(m=>m.side==='evil'&&/Berserker/i.test(m.name)).sort((a,c)=>a.id-c.id);
    const SGm=require('./game').SGT();
    for(let k=0;k<3;k++){const w1=wars[20+2*k],w2=wars[21+2*k],bz=bers[8+k];w1.team=w2.team=bz.team=k;bz.brand=true;
      const c=SGm.mkCharge(S,1000+k,'evil',w1.army||null,{x:w1.pos.x,y:w1.pos.y},1);c.deployed=true;
      let best=null;for(let i=0;i<48&&!best;i++)for(const d of [0,0.5,1]){const an=i*Math.PI/24,p={x:w1.pos.x+Math.cos(an)*(w1.r+c.r+0.02+d),y:w1.pos.y+Math.sin(an)*(w1.r+c.r+0.02+d)};
        if(p.x-c.r>=36-1e-6&&p.y>=c.r&&p.y<=b.h-c.r&&S.models.every(n=>!n.alive||n===c||G.dist(n.pos,p)>=n.r+c.r-1e-6)){best=p;break}}
      c.pos=best;S.chargeObjs.push({id:'chargeobj'+k,heavy:true,charge:true,need:2,def:7,wounds:3,pos:{x:best.x,y:best.y},holder:null,carriers:[],model:c,side:'evil'})}},
  onDeath(S,m){if(m.side==='evil'&&/^Uruk-hai Warriors?/i.test(m.name||'')&&!whAside(S).includes(m))whAside(S).push(m)},   // Numbers Beyond Count (los Berserkers con antorcha no se apartan; no son Guerreros)
  afterAction(S,m){pcSync(S);
    if(!m.alive||m.side!=='evil'||m.carrying||m.cav||m.prone||require('./game').isEngaged(S,m)||m.charge)return;
    for(const o of S.chargeObjs){const c=o.model;if(c.charge.gone||c.charge.det||o.carriers.length>=4)continue;
      const near=o.holder?G.dist(m.pos,o.holder.pos)<=m.r+o.holder.r+0.02:(c.alive&&G.dist(m.pos,c.pos)<=m.r+c.r+0.02);
      if(near&&S.decide('pickCharge',{model:m,S,obj:o},[false,true])){m.carrying=o;if(!o.holder){o.pos={x:m.pos.x,y:m.pos.y}}o.carriers.push(m);pcSync(S);S.emit({e:'pickUp',id:m.id,obj:o.id},'01-p110');break}}},
  moveOptions(S,m){pcSync(S);const o=m.carrying;return o&&o.charge&&o.holder&&o.holder!==m&&!require('./game').isEngaged(S,m)?[{kind:'dropObj'}]:[]},   // cualquiera de los portadores puede soltarla
  endPhase(S){pcSync(S)},
  afterMove(S,sd){pcSync(S);if(sd==='evil')nbcArrive(S);pcSync(S)}};

// 9. Retreat to the Hornburg [15-p34-35]
PART.retreatHornburg={good:['Aragorn - Strider with armour','Legolas Greenleaf with armour','Gimli, son of Glóin','Haldir with heavy armour and Elf bow','12 Warriors of Rohan: 4 with shield, 4 with throwing spear, 4 with bow','12 Galadhrim Warriors: 4 with spear & shield, 4 with Elf bow, 4 with no additional equipment'],
  evil:['4 Uruk-hai Captains with shield','20 Uruk-hai Warriors: 10 with shield, 10 with pike','8 Uruk-hai Berserkers']};
const RH_LADDERS=[20.0,15.2,12.0,8.3,4.3];   // medido del mapa (norte arriba); escalas fuera de las almenas
const rhState=S=>{const g=S.models.filter(m=>m.side==='good'&&!/Charge|Carga/.test(m.name));const out=g.filter(m=>m.exited);const outH=out.filter(m=>m.hero).length;
  const alive=g.filter(m=>m.alive&&!m.exited),aliveH=alive.filter(m=>m.hero).length;const ar=g.find(m=>/^Aragorn/i.test(m.name));
  return{out:out.length,outH,pot:out.length+alive.length,potH:outH+aliveH,ad:!!ar&&!ar.alive&&!ar.exited}};
SC.retreatHornburg={name:'Retirada al Hornburg',board:{w:12,h:24},turns:15,   // el libro no pone límite de turnos: 15 (asunción)
  evaluate(S,when){const t=rhState(S),N=cfx(S,'out8')?8:cfx(S,'out12')?12:10;
    if(t.out>=N&&t.outH>=2)return{winner:t.ad?'draw':'good',why:t.out+' modelos fuera por el borde norte ('+t.outH+' Héroes)'+(t.ad?'; Aragorn ha muerto':'')};
    if(t.pot<N||t.potH<2)return{winner:'evil',why:'el Bien ya no puede cumplir su objetivo ('+t.pot+' modelos, '+t.potH+' Héroes posibles)'};
    return when==='final'?{winner:'draw',why:'sin objetivo cumplido al llegar al límite de turnos'}:null}};
HOOK.retreatHornburg={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};S.wallsAside=[];
    S.board=Object.assign({},S.board,{w:WH_PARAPET,fields:WH_W-WH_PARAPET});
    S.siegeLadders=RH_LADDERS.map((y,i)=>({i,x:WH_PARAPET,y}));
    for(const m of S.models)m.onWall=true},
  exitEdges(S,m){return m.side==='good'?['N']:null},   // solo el Bien sale, por el borde norte
  woundReroll(S,m,t){return m.side==='evil'&&S.phase==='fight'},   // Leave None Alive: los Malvados repiten las Heridas fallidas en la Fase de Lucha [15-p35]
  onDeath(S,m){if(m.side==='evil'&&/^Uruk-hai Warriors?/i.test(m.name||'')&&!whAside(S).includes(m))whAside(S).push(m)},
  afterHurl(S,m){whFell(S,m)},
  endPhase(S){for(const m of S.models)whFell(S,m)},
  spot:(S,m,l)=>whSpot(S,m,l),
  afterMove(S,sd){if(sd==='evil')nbcArrive(S)}};

// 10. The Causeway [15-p36-37]
PART.causeway={good:['Aragorn - Strider with armour','Gimli, son of Glóin'],evil:['20 Uruk-hai Warriors: 10 with shield, 10 with pike']};
const CW_W=12,CW_H=6;   // tablero 1'x1'; la calzada mide 6" de ancho: el resto es un precipicio, así que el tablero jugable ES la calzada (asunción: lo que cae fuera muere)
const cwOut=S=>S.models.filter(m=>m.side==='evil'&&m.exited&&m.exitEdge==='W').length;
const cwAG=S=>['Aragorn','Gimli'].map(n=>S.models.find(m=>m.side==='good'&&new RegExp('^'+n,'i').test(m.name)));
SC.causeway={name:'La Calzada',board:{w:CW_W,h:CW_H},turns:12,
  evaluate(S,when){const ag=cwAG(S);const dead=ag.map(m=>!!m&&!m.alive&&!m.exited);
    if(dead[0]&&dead[1])return{winner:'evil',why:'Aragorn y Gimli han muerto [15-p37]'};
    if(cwOut(S)>=10)return{winner:'evil',why:cwOut(S)+' Uruk-hai salieron por las puertas [15-p37]'};
    if(when==='final')return dead[0]||dead[1]?{winner:'draw',why:'resistieron 12 turnos pero uno de los dos cayó'}:{winner:'good',why:'resistieron 12 turnos'};
    return null}};
const cwFell=(S,m)=>{if(m&&m.alive&&m.pos&&(m.pos.y<-1e-9||m.pos.y>CW_H+1e-9||m.pos.x>CW_W+1e-9)){S.emit({e:'fellFromCauseway',id:m.id},'15-p36');require('./game').removeModel(S,m,'caída al precipicio');if(!m.alive)HOOK.causeway.onDeath(S,m)}};
const cwAside=S=>S.cwAside||(S.cwAside=[]);
const cwEnter=S=>{const asd=cwAside(S);for(const m of asd.slice()){
    const ys=[];for(let y=m.r;y<=CW_H-m.r+1e-9;y+=m.r*2)ys.push(+y.toFixed(3));
    const free=ys.filter(y=>S.models.every(o=>o===m||!o.alive||!o.pos||Math.hypot(o.pos.x-CW_W,o.pos.y-y)>=o.r+m.r-1e-6));
    if(!free.length)continue;const y=free.length>1?S.decide('causewayEntry',{model:m,S},free):free[0];
    asd.splice(asd.indexOf(m),1);m.wounds=m.P0.W;m.prone=false;m.fled=false;m.exited=false;m.reserve=false;m.deployed=true;m.charged=false;
    H.enter(S,m,'E',y)}};
HOOK.causeway={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};S.cwAside=[];
    const FT=require('./fortress');S.cwGate=FT.addGate(S,{a:{x:0.001,y:0},b:{x:0.001,y:CW_H},D:8,W:1,owner:'good'})},   // La Puerta: Defensa 8 y una sola Herida [15-p37]
  exitEdges(S,m){if(m.side!=='evil')return null;return S.cwGate&&S.cwGate.gate&&!S.cwGate.gate.destroyed?[]:['W']},   // solo por las puertas, una vez rotas
  onDeath(S,m){if(m.side==='evil'&&/^Uruk-hai Warriors?/i.test(m.name||'')&&!cwAside(S).includes(m))cwAside(S).push(m)},
  afterHurl(S,m){cwFell(S,m)},
  endPhase(S){for(const m of S.models)cwFell(S,m)},
  afterMove(S,sd){if(sd==='evil')cwEnter(S)}};

// 11. Fall Back to the Keep [15-p38-39]
PART.fallBackKeep={good:['Aragorn - Strider with armour','Gimli, son of Glóin','Legolas Greenleaf','Théoden, King of Rohan with heavy armour and shield','Gamling, Captain of Rohan','24 Warriors of Rohan: 8 with shield, 8 with throwing spear, 8 with bow'],
  evil:['3 Uruk-hai Captains with shield','30 Uruk-hai Warriors: 15 with shield, 15 with pike']};
const fkHeroes=S=>S.models.filter(m=>m.side==='good'&&m.hero);
const fkArrive=S=>{const asd=S.fkAside||(S.fkAside=[]);for(const m of asd.slice()){
    const xs=[];for(let k=0;k*m.r*2<=FK_S/2-m.r;k++){xs.push(FK_S/2+k*m.r*2);if(k)xs.push(FK_S/2-k*m.r*2)}   // «desde el centro del borde sur»: el hueco libre más cercano al centro
    const x=xs.find(x=>S.models.every(o=>o===m||!o.alive||!o.pos||Math.hypot(o.pos.x-x,o.pos.y-m.r)>=o.r+m.r-1e-6));if(x==null)continue;
    asd.splice(asd.indexOf(m),1);m.wounds=m.P0.W;m.prone=false;m.fled=false;m.exited=false;m.reserve=false;m.deployed=true;m.charged=false;
    H.enter(S,m,'S',x)}};
const fkOut=S=>fkHeroes(S).filter(m=>m.exited&&m.exitEdge==='W');
SC.fallBackKeep={name:'Retirada al torreón',board:{w:FK_S,h:FK_S},turns:20,   // el libro no pone límite de turnos: 20 (asunción)
  evaluate(S,when){const hs=fkHeroes(S);const out=hs.filter(m=>m.exited&&m.exitEdge==='W').length,pot=out+hs.filter(m=>m.alive&&!m.exited).length;
    if(out>=3)return{winner:'good',why:out+' Héroes cruzaron las puertas del torreón [15-p39]'};
    if(pot<3)return{winner:'evil',why:'el Bien ya no puede sacar tres Héroes [15-p39]'};
    return when==='final'?{winner:'evil',why:'el Bien no logró su objetivo'}:null}};
HOOK.fallBackKeep={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};S.fkAside=[]},
  exitEdges(S,m){if(m.side!=='good'||!m.hero)return null;
    if(/^(Theoden|Gamling)/i.test(m.name)&&!fkHeroes(S).some(h=>/^(Aragorn|Legolas|Gimli)/i.test(h.name)&&h.exited&&h.exitEdge==='W'))return[];   // We Stand Together: antes ha de salir uno de Aragorn, Legolas o Gimli [15-p39]
    return['W']},
  exitOk(S,m,e){return e==='W'&&m.pos.y>=FK_DOOR[0]-1e-9&&m.pos.y<=FK_DOOR[1]+1e-9},   // solo por las puertas (centro del borde oeste)
  onDeath(S,m){if(m.side==='evil'&&/^Uruk-hai Warriors?/i.test(m.name||'')&&!(S.fkAside||(S.fkAside=[])).includes(m))S.fkAside.push(m)},
  afterMove(S,sd){if(sd==='evil')fkArrive(S)}};

// 12. Ride Out [15-p40-41]
PART.rideOut={good:['Aragorn - Strider with armour and horse','Legolas Greenleaf with armour and horse','Theoden, King of Rohan, with heavy armour, shield and armoured horse','Gamling, Captain of Rohan, with horse and Royal Standard of Rohan','4 Rohan Royal Guard: 4 with horse and throwing spear'],
  evil:['3 Uruk-hai Captains with shield','20 Uruk-hai Warriors: 10 with shield, 10 with pike']};
SC.rideOut={name:'Cabalgad',board:{w:48,h:48},turns:20,   // el libro no pone límite de turnos: 20 (asunción), empate si nadie ha sido aniquilado
  evaluate(S,when){const gl=S.models.filter(m=>m.side==='good'&&!m.isMount),el=S.models.filter(m=>m.side==='evil'&&!m.isMount);
    const ga=gl.some(m=>m.alive),ea=el.some(m=>m.alive);
    if(!ga&&!ea)return{winner:'draw',why:'ambos bandos aniquilados'};
    if(!ea)return{winner:'good',why:'el bando Malvado ha sido aniquilado [15-p40]'};
    if(!ga)return{winner:'evil',why:'el bando Bueno ha sido aniquilado [15-p40]'};
    return when==='final'?{winner:'draw',why:'límite de turnos sin aniquilar a nadie (asunción)'}:null}};
HOOK.rideOut={
  chargeStrPlus(S,m){return m.cav&&m.charged?1:0}};   // For Death or Glory: la Caballería amiga +1 de Fuerza en el turno en que carga [15-p41]

// 13. Éomer's Return [15-p42-43]
PART.eomersReturn={good:['Eomer, Marshal of the Riddermark with horse','Erkenbrand, Captain of Rohan on horse','Gandalf the White on Shadowfax','24 Riders of Rohan: 8 with throwing spears, 16 with no additional equipment'],
  evil:['3 Uruk-hai Captains with shield','30 Uruk-hai Warriors: 15 with shield, 15 with pike']};
const ER_W=24,ER_H=48;
const erEomer=S=>S.models.find(m=>m.side==='good'&&/^Eomer/i.test(m.name));
SC.eomersReturn={name:'El regreso de Éomer',board:{w:ER_W,h:ER_H},turns:20,   // el libro no pone límite de turnos: 20 (asunción), empate
  evaluate(S,when){if(when==='immediate')return null;   // «si ambos cumplen su objetivo en el mismo turno, empate»: solo se evalúa al final del turno
    const ev=S.models.filter(m=>m.side==='evil'),tot=(S.start&&S.start.evil)||ev.length,kills=ev.filter(m=>!m.alive).length;
    const gh=S.models.filter(m=>m.side==='good'&&m.hero),hd=gh.filter(m=>!m.alive).length;
    const g=kills/tot>=0.75-1e-9,e=hd>=2;
    if(g&&e)return{winner:'draw',why:'ambos cumplen su objetivo en el mismo turno [15-p43]'};
    if(g)return{winner:'good',why:kills+' de '+tot+' Malvados abatidos (75%) [15-p43]'};
    if(e)return{winner:'evil',why:'dos Héroes Buenos abatidos [15-p43]'};
    return when==='final'?{winner:'draw',why:'límite de turnos sin objetivo cumplido (asunción)'}:null}};
HOOK.eomersReturn={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length}},
  canEnter(S,m,dest){return !(dest.y-m.r<=ER_H/2+1e-9&&(dest.x-m.r<3-1e-9||dest.x+m.r>ER_W-3+1e-9))},   // los 3" junto a los bordes este y oeste de la mitad sur son paredes de roca infranqueables [15-p43]
  chargeStrPlus(S,m){if(!(m.side==='good'&&m.cav&&m.charged&&(m.kw||[]).includes('Rohan')))return 0;const eo=erEomer(S);return eo&&eo.alive&&G.dist(m.pos,eo.pos)-m.r-eo.r<=12+1e-9?1:0},   // To The King!: Caballería de Rohan amiga a ≤12" de Éomer, +1 de Fuerza al cargar
  moveStart(S,sd){if(sd!=='good'||S.sunUsed)return;const ga=S.models.find(m=>m.side==='good'&&m.alive&&/^Gandalf/i.test(m.name));if(!ga)return;
    if(S.decide('lookToSun',{S},[false,true])){S.sunUsed=true;S.sunTurn=S.turn;S.emit({e:'lookToSun',turn:S.turn},'15-p43')}},   // Look to the Sun: una vez por batalla, al inicio de un Movimiento amigo
  duelPlus(S,m,fight){return S.sunTurn===S.turn&&m.side==='evil'&&fight.some(c=>c.side==='good'&&c.cav&&c.charged)?-1:0}};   // enemigos en el combate de Caballería que cargó: -1 a las tiradas de Duelo

// 2. First Battle of the Fords of Isen [15-p14-15]
PART.fords1={good:['Théodred, Heir of Rohan with horse and shield','Elfhelm, Captain of Rohan with horse','Grimbold of Grimslade',...FORDS_GOOD],
  evil:['Vraskû','Thrydan Wolfsbane','24 Uruk-hai Scouts: 8 with Uruk-hai bow, 8 with shield, 8 with no additional equipment',...FORDS_EVIL_COMMON]};
SC.fords1={name:'Primera batalla de los Vados del Isen',board:{w:48,h:48},turns:12,
  evaluate(S,when){if(when!=='final')return null;const W=(S.board||{w:48}).w;const th=S.models.find(isTheo);const slain=!!th&&!th.alive;
    const east=S.models.filter(m=>m.side==='evil'&&m.alive&&m.pos&&m.pos.x>W/2).length;const done=(slain?1:0)+(east>=12?1:0);
    const w=done===2?'evil':done===1?'draw':'good';return{winner:w,why:'Théodred '+(slain?'abatido':'vivo')+'; '+east+' Malvados en la mitad este (12 o más para el objetivo)'}}};
HOOK.fords1={
  setup(S){const b=board(S);S.terrain=(S.terrain||[]).concat(riverPolys(b.w,b.h));S.start={good:side(S,'good').length,evil:side(S,'evil').length};
    for(const m of S.models.filter(x=>x.side==='good'&&/^(Riders? of Rohan|Rohan Outriders?|Elfhelm)/i.test(x.name))){m.alive=false;m.reserve=true;m.exited=false}},   // Elfhelm y el resto del Bien llegan después
  woundReroll(S,m,t){return m.side==='evil'&&!!t&&isTheo(t)&&S.phase==='fight'},   // La Perdición de Théodred: los Malvados repiten las heridas fallidas contra Théodred en la Fase de Lucha
  endPhase(S){if(S.elfComing||!S.models.some(m=>m.side==='good'&&m.reserve&&!m.alive))return;const r=D6(S),cm=cfx(S,'elfhelmPlus1')?1:cfx(S,'elfhelmMinus1')?-1:0;S.emit({e:'elfhelmRoll',dice:r,turn:S.turn,total:r+S.turn+cm,need:8,campaign:cm},'15-p15');if(r+S.turn+cm>=8)S.elfComing=S.turn+1},
  afterMove(S,sd){if(sd!=='good'||!S.elfComing||S.elfComing!==S.turn)return;const b=board(S);   // llegan al final del siguiente Movimiento del Bien, por el borde este (Refuerzos)
    for(const m of S.models.filter(x=>x.side==='good'&&x.reserve&&!x.alive&&!x.exited)){const pts=[0.2,0.35,0.5,0.65,0.8].map(f=>b.h*f);const pt=S.decide('reinfEntry',{model:m,S},pts);enterM(S,m,'E',pt);S.emit({e:'arrive',side:'good',id:m.id,edge:'E',why:'Elfhelm'},'15-p15')}
    S.elfComing=-1}};

// 3. Second Battle of the Fords of Isen [15-p16-17]
PART.fords2={good:['Elfhelm, Captain of Rohan with horse','Grimbold of Grimslade',...FORDS_GOOD],
  evil:['Uruk-hai Captain with shield','Thrydan Wolfsbane with horse','Gorûlf Ironskin','24 Uruk-hai Warriors: 10 with pike, 10 with shield, 4 with crossbow',...FORDS_EVIL_COMMON,'6 Dunlending Horsemen']};
SC.fords2={name:'Segunda batalla de los Vados del Isen',board:{w:48,h:48},turns:10,
  evaluate(S,when){if(when!=='final')return null;const g=S.models.filter(m=>m.alive&&m.side==='good'&&onFord(S,m)).length,e=S.models.filter(m=>m.alive&&m.side==='evil'&&onFord(S,m)).length;
    return{winner:g>e?'good':e>g?'evil':'draw',why:g+' Buenos y '+e+' Malvados en el vado'}}};
HOOK.fords2={
  setup(S){const b=board(S);S.terrain=(S.terrain||[]).concat(riverPolys(b.w,b.h));S.start={good:side(S,'good').length,evil:side(S,'evil').length}},
  fightRr1(S,m,t){return m.side==='good'&&onFord(S,m)}};   // ¡Defended el vado!: los modelos de Rohan repiten los 1 al Herir en la Fase de Lucha mientras estén en el vado

// 4. Ambush at Night [15-p18-19]
PART.ambushNight={good:['Éomer, Marshal of the Riddermark with horse','Meriadoc Brandybuck','Peregrin Took','Captain of Rohan with horse and shield','12 Riders of Rohan: 4 with throwing spears, 8 with no additional equipment','3 Rohan Outriders on horse'],
  evil:['Uglúk','Mauhúr','Grishnákh, Orc Captain','Snaga, Orc Captain','12 Uruk-hai Scouts: 4 with Uruk-hai bow, 4 with shield, 4 with no additional wargear','12 Orc Warriors: 4 with shield, 4 with spear, 2 with Orc bow, 2 with two-handed weapon']};
const ambushRes=S=>{const sd=x=>S.models.filter(m=>m.side===x),lost=x=>sd(x).filter(m=>!m.alive&&!m.exited).length,st=x=>(S.start&&S.start[x])||sd(x).length;
  const gl=lost('good')>=st('good')*0.75-1e-9,el=lost('evil')>=st('evil')*0.75-1e-9;   // «reducido al 25%» = al menos el 75% de bajas
  const hobs=S.models.filter(isHob),resolved=hobs.every(h=>h.exited||!h.alive),slain=hobs.some(h=>!h.alive&&!h.exited);return{gl,el,resolved,slain}};
SC.ambushNight={name:'Emboscada nocturna',board:{w:48,h:48},turns:15,   // el texto no fija un límite de turnos: 15 como tope de seguridad (asunción)
  evaluate(S,when){const r=ambushRes(S);const ended=(r.gl||r.el)&&r.resolved;
    if(!ended)return when==='final'?{winner:'draw',why:'límite de turnos sin que se cumpla el final'}:null;
    if(r.gl&&r.el)return{winner:'draw',why:'ambos bandos al 25% a la vez'};
    if(r.el)return r.slain?{winner:'draw',why:'el Bien mató al 75% del Mal, pero cayó un Hobbit'}:{winner:'good',why:'el Bien mató al 75% del Mal sin perder a ningún Hobbit'};
    return{winner:'evil',why:'el Mal mató al 75% del Bien'}}};
HOOK.ambushNight={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};
    for(const m of S.models){if(isHob(m)){m.prone=true;m.bound=true;m.crawlDist=2;m.noCZ=true;m.czTarget=true;m.passable=true}
      else if(isGrish(m)){m.prone=true;m.crawlDist=3;m.czHunter=true;m.passable=true;m.P.A=1;m.P0.A=1;m.might=1;m.P.M=1;m.P0.M=1}}},   // Grishnákh: herido, 1 de Poder y 1 Ataque
  cannotMove(S,m){return m.side==='evil'&&S.turn===1},                                  // Ataque por sorpresa: el Mal no mueve el primer turno
  cannotStand(S,m){return !!m.bound||isGrish(m)},                                        // atados no pueden levantarse; Grishnákh sigue las mismas reglas de movimiento (solo gatea)
  noCharge(S,m){return isHob(m)},                                                        // los Hobbits no pueden cargar
  chargeTargetOk(S,m,t){return !isHob(t)||isGrish(m)},                                   // solo Grishnákh puede cargar a los Hobbits
  proneCharge(S,m,t){return isGrish(m)&&isHob(t)},
  proneFightNormal(S,a,b){return(isGrish(a)&&isHob(b))||(isHob(a)&&isGrish(b))},         // luchan como siempre aunque estén tumbados
  exitEdges(S,m){return isHob(m)?['N']:[]},                                               // los Hobbits escapan por el borde norte
  afterMove(S,sd){if(sd!=='good')return;for(const m of S.models.filter(x=>isHob(x)&&x.alive&&x.bound)){const r=D6(S);S.emit({e:'cutBonds',id:m.id,dice:r,ok:r===6},'15-p19');if(r===6){m.bound=false;m.prone=false}}}};   // Sus ataduras se cortaron: un 6 al final de su movimiento

// 12. The Battle of Helm's Deep [15-p43-46]
PART.helmsDeep={good:['Théoden, King of Rohan with heavy armour and shield','Gamling, Captain of Rohan','25 Warriors of Rohan: 8 with shield, 8 with throwing spears and shield, 8 with bow, 1 with banner',
    'Aragorn - Strider with armour','Legolas Greenleaf with armour','Gimli, son of Glóin','Haldir with heavy armour and Elf bow','Haleth, son of Háma','Aldor','25 Warriors of Rohan: 8 with shield, 8 with throwing spears and shield, 8 with bow, 1 with banner','25 Galadhrim Warriors: 8 with spear & shield, 8 with Elf bow, 8 with no additional equipment, 1 with banner',
    'Eomer, Marshal of the Riddermark with horse','Erkenbrand, Captain of Rohan with horse','Gandalf the White with Shadowfax','24 Riders of Rohan: 8 with throwing spears, 16 with no additional equipment'],
  evil:['5 Uruk-hai Captains with shield','85 Uruk-hai Warriors: 35 with shield, 35 with pike, 12 with crossbow, 3 with banner','16 Uruk-hai Berserkers','Isengard Assault Ballista',
    '10 Uruk-hai Warriors','5 Uruk-hai Berserkers','3 Uruk-hai Warriors']};   // + 5 Equipos de Demolición (2 Guerreros + 1 Berserker + Carga: los 10 Guerreros y 5 Berserkers finales), la tripulación de la Ballista (3 Guerreros finales) y 10 Escalas (se crean en la preparación)
const hdAside=S=>S.hdAside||(S.hdAside=[]);
const hdHeroes=S=>S.models.filter(m=>m.side==='good'&&m.hero&&!m.isMount&&HD_HEROES.test(m.name||'')&&!/Eomer|Erkenbrand|Gandalf/i.test(m.name||''));
const hdTheo=S=>S.models.find(m=>m.side==='good'&&/^Theoden/i.test(m.name||'')&&!m.isMount);
function hdScore(S){const th=hdTheo(S),hs=hdHeroes(S),dead=hs.filter(m=>!m.alive).length,alive=hs.length-dead;
  const live=S.models.filter(m=>m.alive&&m.pos&&!m.isMount&&!m.inert);const hg=live.filter(m=>hdInHorn(m)),cg=live.filter(m=>hdOnCause(m));
  const cnt=(a,sd)=>a.filter(m=>m.side===sd).length;
  const o={theoden:th&&th.alive?'good':'evil',wall:S.hdWallDown?'evil':'good',
    hornburg:cnt(hg,'good')>cnt(hg,'evil')?'good':cnt(hg,'good')<cnt(hg,'evil')?'evil':null,
    heroes:alive>dead?'good':dead>alive?'evil':null,
    causeway:cnt(cg,'good')>cnt(cg,'evil')?'good':cnt(cg,'good')<cnt(cg,'evil')?'evil':null};
  let g=0,e=0;for(const k of Object.keys(o)){if(o[k]==='good')g++;else if(o[k]==='evil')e++}return{o,good:g,evil:e}}
SC.helmsDeep={name:'La Batalla de Helm\'s Deep',board:{w:HD,h:HD},turns:20,   // el libro deja la duración a los jugadores: 20 turnos (asunción); gana quien tenga más objetivos
  evaluate(S,when){if(when!=='final')return null;const v=hdScore(S);return{winner:v.good>v.evil?'good':v.evil>v.good?'evil':'draw',why:'objetivos '+v.good+'-'+v.evil,vp:{good:v.good,evil:v.evil}}},score:hdScore};
const hdWallFeat=(a,b,extra)=>Object.assign({type:'obstacle',kind:'wall',scalable:false,h:4,a:{x:HD_WALL,y:a},b:{x:HD_WALL,y:b},elevated:true},extra||{});
function hdBlow(S,c){S.hdWallDown=true;S.terrain=(S.terrain||[]).filter(f=>!f.culvert);S.emit({e:'wallBreach',id:c.id},'15-p44');
  const g=require('./game'),TRm=require('./terrain');
  for(const m of S.models.filter(x=>x.alive&&x.pos&&x.onWall&&x.pos.y>=HD_CUL[0]-1e-9&&x.pos.y<=HD_CUL[1]+1e-9)){   // «cualquier modelo sobre esa parte»: impacto de F9 y luego daño por caída
    S.emit({e:'wallHit',id:m.id},'15-p44');if(g.rollToWound(S,9,m.P.D,{victim:m}))g.inflictWound(S,m,'muralla',null);
    if(m.alive){m.onWall=false;TRm.fallDamage(S,m,4,g.fallHit)}}}
HOOK.helmsDeep={
  ladderRaiseRange:3,   // una escala a ≤3" de la Muralla puede alzarse [15-p44]
  detonationBonus(){return 0},
  onDetonate(S,c){if(!S.hdWallDown&&G.dist(c.pos,{x:HD_WALL,y:(HD_CUL[0]+HD_CUL[1])/2})-c.r<=3+1e-9)hdBlow(S,c)},   // Bomba de asedio detonada a ≤3" del culvert: la sección se retira
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};S.hdAside=[];S.hdWallDown=false;S.chargeObjs=[];
    const FT=require('./fortress');S.terrain=(S.terrain||[]).concat([hdWallFeat(0,HD_CUL[0]),hdWallFeat(HD_CUL[0],HD_CUL[1],{culvert:true}),hdWallFeat(HD_CUL[1],24),
      {type:'obstacle',kind:'keep',scalable:false,h:5,a:{x:HD_WALL,y:24},b:{x:HD_WALL,y:HD_GATE[0]}},{type:'obstacle',kind:'keep',scalable:false,h:5,a:{x:HD_WALL,y:HD_GATE[1]},b:{x:HD_WALL,y:HD}}]);
    S.hdGate=FT.addGate(S,{a:{x:HD_WALL,y:HD_GATE[0]},b:{x:HD_WALL,y:HD_GATE[1]},D:8,W:1,owner:'good'});   // Puertas del Hornburg (D8/W1 como en «La Calzada»; asunción: el libro no da perfil)
    S.siegeLadders=[];
    for(const m of S.models.filter(x=>x.side==='good'&&x.deployed!==true)){m.alive=false;m.reserve=true;m.deployed=false;hdAside(S).push(m)}   // la Fuerza de Socorro espera aparte
    for(const m of S.models.filter(x=>x.alive&&x.pos&&x.pos.x>=HD_WALK&&x.pos.x<=HD_WALL&&x.pos.y<24))m.onWall=true;
    const wars=S.models.filter(m=>m.side==='evil'&&/^Uruk-hai Warriors?/i.test(m.name)).sort((a,b)=>a.id-b.id),bers=S.models.filter(m=>m.side==='evil'&&/Berserker/i.test(m.name)).sort((a,b)=>a.id-b.id);
    const SGm=require('./game').SGT(),FTL=require('./fortress');
    for(let k=0;k<5;k++){const w1=wars[85+2*k],w2=wars[86+2*k],bz=bers[16+k];w1.team=w2.team=bz.team=k;bz.brand=true;
      const c=SGm.mkCharge(S,1000+k,'evil',w1.army||null,{x:w1.pos.x,y:w1.pos.y},1);c.deployed=true;
      let best=null;for(let rad=w1.r+c.r+0.02;rad<14&&!best;rad+=0.25)for(let i=0;i<72&&!best;i++){const an=i*Math.PI/36,p={x:w1.pos.x+Math.cos(an)*rad,y:w1.pos.y+Math.sin(an)*rad};   // la Carga junto a su Equipo: el hueco libre más cercano a ≤12" del borde este
        if(p.x-c.r>=36-1e-6&&p.x+c.r<=HD&&p.y>=c.r&&p.y<=HD-c.r&&S.models.every(n=>!n.alive||n===c||G.dist(n.pos,p)>=n.r+c.r-1e-6)){best=p}}
      c.pos=best||{x:w1.pos.x,y:w1.pos.y};S.chargeObjs.push({id:'chargeobj'+k,heavy:true,charge:true,need:2,def:7,wounds:3,pos:{x:c.pos.x,y:c.pos.y},holder:null,carriers:[],model:c,side:'evil'})}
    const bal=S.models.find(m=>m.side==='evil'&&/Assault Ballista/i.test(m.name));
    if(bal){bal.engine=true;bal.r=1.5;bal.P.D=10;bal.siege={large:true,str:9,range:48,hp:4,volley:false,family:'i'};
      const crew=wars.slice(95,98);for(const c of crew){c.siegeOf=bal.id;c.crewFamily='i';c.pts=0}}
    S.ladders=[];const carr=wars.slice(0,40);
    for(let k=0;k<10;k++){const c=carr.slice(k*4,k*4+4);const l=FTL.newLadder(S,{side:'evil',h:4,need:4,noDef:true,pos:{x:c[0].pos.x,y:c[0].pos.y}});FTL.carryTogether(S,l,c)}},   // 10 Escalas (4 portadores cada una: asunción)
  afterRaise(S,l,carriers){},
  afterMove(S,sd){const g=require('./game');
    for(const m of S.models)if(m.alive&&m.pos&&!m.onLadder)m.onWall=m.pos.x>=HD_WALK-1e-9&&m.pos.x<HD_WALL+1e-9&&m.pos.y<24;
    if(sd==='good'&&S.turn===10&&hdAside(S).length){const xs=[];for(let k=0;k<22;k++)xs.push(26+k*2.2);   // Look to my Coming: fin de la Fase de Movimiento del Bien del turno 10 [15-p44]
      const rel=hdAside(S).slice();hdAside(S).length=0;
      for(const m of rel){m.wounds=m.P0.W;m.prone=false;m.fled=false;m.exited=false;m.reserve=false;m.deployed=true;m.charged=false;m.alive=true;
        let x=xs.find(x=>S.models.every(o=>o===m||!o.alive||!o.pos||Math.hypot(o.pos.x-x,o.pos.y-m.r)>=o.r+m.r-1e-6));if(x==null)x=xs[0];
        S.emit({e:'arrive',side:'good',id:m.id,why:'Look to my Coming'},'15-p44');
        H.enter(S,m,'S',x);m.noCharge=false}}},   // pueden Cargar el turno que llegan
  moveStart(S,sd){if(sd!=='good'||S.turn<8)return;   // Ride Out: desde el turno 8, cada Héroe Bueno a ≤6" de las puertas que pudiera montar un caballo puede montarlo [15-p44]
    const A=require('./armies');
    for(const m of S.models.filter(x=>x.alive&&x.side==='good'&&x.hero&&!x.isMount&&!x.cav&&x.pos&&G.dist(x.pos,{x:HD_WALL,y:(HD_GATE[0]+HD_GATE[1])/2})-x.r<=6+1e-9)){
      const prof=(()=>{for(const n of [m.name,m.name.replace(/^Theoden/,'Théoden')]){try{const e=A.find(n);if(e)return{n,e}}catch(e){}}return null})();
      if(!prof||!(prof.e.options||[]).some(o=>/^Horse$/i.test(o.name)))continue;   // solo quien «pudiera ir montado» (Gimli, Haldir, Haleth y Aldor no)
      if(S.decide('rideOutMount',{S,model:m},[false,true])){A.applyOptions(m,prof.n,['Horse']);S.emit({e:'mountUp',id:m.id},'15-p44')}}}};

// 13. The Defence of Edoras [15-p47-48]
PART.edoras={good:['Elfhelm, Captain of Rohan','2 Captains of Rohan with shield','37 Warriors of Rohan: 12 with shield, 12 with throwing spear & shield, 12 with bow, 1 with banner'],
  evil:['Gorûlf Ironskin','Frída Tallspear','The Wild Man Oathmaker','12 Dunlending Warriors: 4 with shield, 4 with two-handed axe, 4 with bow','12 Wild Man of Dunland','12 Warg Riders: 4 with shield, 4 with throwing spear, 4 with bow']};
const ED=48,ED_WALL=24,ED_GATE=[21,27];   // tablero 4'x4' (asunción: el libro no da medidas); Muralla E-O por el centro con la abertura de las puertas de 6" en el centro
const edWithin=(m)=>m.pos.y-m.r>=ED_WALL-1e-9;   // «totalmente dentro de las murallas» = del lado norte de la Muralla (la Muralla se trata como línea)
SC.edoras={name:'La Defensa de Edoras',board:{w:ED,h:ED},turns:20,   // el libro no pone límite de turnos: 20 (asunción); empate si nadie llega al 25%
  evaluate(S,when){const sd=x=>S.models.filter(m=>m.side===x&&!m.isMount&&!m.inert&&(m.alive||m.exited||m.reserve)).length;const a=x=>S.models.filter(m=>m.side===x&&!m.isMount&&!m.sepMount&&!m.inert&&m.alive).length;   // la montura sin jinete (sepMount) no es un modelo más de la fuerza inicial
    if(when==='immediate')return null;const st=S.start||{good:40,evil:39};const g=a('good')<=st.good*0.25+1e-9,e=a('evil')<=st.evil*0.25+1e-9;
    if(g&&e)return{winner:'draw',why:'ambos bandos al 25% o menos en el mismo turno [15-p47]'};
    if(e)return{winner:'good',why:'el Mal quedó al 25% o menos ('+a('evil')+' de '+st.evil+') [15-p47]'};
    if(g)return{winner:'evil',why:'el Bien quedó al 25% o menos ('+a('good')+' de '+st.good+') [15-p47]'};
    return when==='final'?{winner:'draw',why:'sin bando al 25% al llegar al límite de turnos'}:null}};
HOOK.edoras={
  ladderRaiseRange:3,
  fightRr1(S,m,t){return m.side==='good'&&!!t&&t.side==='evil'&&edWithin(t)},   // Defend Edoras: los Buenos repiten las Heridas de 1 contra Malvados totalmente dentro de las murallas [15-p47]
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').filter(m=>!m.inert).length};
    S.terrain=(S.terrain||[]).concat([{type:'obstacle',kind:'wall',scalable:false,h:4,a:{x:0,y:ED_WALL},b:{x:ED_GATE[0],y:ED_WALL},elevated:true},{type:'obstacle',kind:'wall',scalable:false,h:4,a:{x:ED_GATE[1],y:ED_WALL},b:{x:ED,y:ED_WALL},elevated:true}]);
    const FTL=require('./fortress');S.ladders=[];
    const n=S.decide('edorasLadders',{S,side:'evil'},[0,1,2,3,4]);   // «hasta cuatro escalas»: decide el Mal (autoaprendizaje)
    const car=S.models.filter(m=>m.side==='evil'&&/^(Wild Man of Dunland|Dunlending Warriors?)/i.test(m.name)).sort((a,b)=>/^Wild/i.test(b.name)-/^Wild/i.test(a.name)||a.id-b.id);
    for(let k=0;k<n;k++){const c=car.slice(k*4,k*4+4);if(c.length<4)break;const l=FTL.newLadder(S,{side:'evil',h:4,need:4,noDef:true,pos:{x:c[0].pos.x,y:c[0].pos.y}});FTL.carryTogether(S,l,c)}   // 4 portadores por escala (primero Hombres Salvajes y luego Dunlendings; asunción)
  }};

// 14. Last March of the Ents [15-p49-50]: mismas reglas y mapa que el escenario del libro básico [02-p230-231] (Flechas ardientes, Derribarlos, Liberar el río); solo cambia la lista de participantes
PART.entsWar={good:['Treebeard with Merry & Pippin','Quickbeam','Beechbone','3 Ents'],
  evil:['4 Orc Captains with shield','48 Orc Warriors: 16 with shield, 16 with spear, 8 with two-handed weapon, 8 with Orc bow']};
SC.entsWar=Object.assign({},SC.ents,{name:'La Última Marcha de los Ents (War in Rohan)'});
HOOK.entsWar=HOOK.ents;

// 15. The Uruk-hai Retreat [15-p51-52]
PART.urukRetreat={good:['3 Ents'],evil:['2 Uruk-hai Captains with shield','20 Uruk-hai Warriors: 10 with shield, 10 with pike']};
const UR=48,UR_TREES=(()=>{const t=[];for(let i=0;i<6;i++)for(let j=0;j<6;j++)t.push({x:4+i*8+((j%2)?2:-2)*((i+j)%3?1:0),y:4+j*8+((i%2)?-2:2)*((i+j)%2?1:0)});return t})();   // bosque denso: 36 árboles en rejilla de 8" con desplazamientos fijos (asunción: el libro no da posiciones); copa r=1.5
const urTreeNear=(m)=>UR_TREES.some(t=>G.dist(m.pos,t)-1.5-m.r<=2+1e-9);
const isUruk=m=>m.side==='evil'&&/^Uruk-hai/i.test(m.name||'')&&!m.isMount;
SC.urukRetreat={name:'La retirada de los Uruk-hai',board:{w:UR,h:UR},turns:10,
  evaluate(S,when){const N=cfx(S,'uruk10')?10:8,out=S.models.filter(m=>isUruk(m)&&m.exited&&m.exitEdge==='E').length;
    if(out>=N)return{winner:'evil',why:out+' Uruk-hai escaparon por el borde este [15-p51]'};
    const pot=out+S.models.filter(m=>isUruk(m)&&(m.alive||m.reserve)&&!m.exited).length;
    if(pot<N)return{winner:'good',why:'ya no quedan Uruk-hai suficientes para escapar [15-p51]'};
    return when==='final'?{winner:'good',why:out+' Uruk-hai escaparon (menos de '+N+')'}:null}};
const urArrive=S=>{const asd=S.urAside||(S.urAside=[]);const arr=[];
  for(const m of asd.slice()){let y=null;for(let k=0;k*m.r*2<=UR-2*m.r&&y==null;k++){const c=m.r+k*m.r*2;if(S.models.every(o=>o===m||!o.alive||!o.pos||Math.hypot(o.pos.x-m.r,o.pos.y-c)>=o.r+m.r-1e-6))y=c}
    if(y==null)continue;asd.splice(asd.indexOf(m),1);m.wounds=m.P0.W;m.prone=false;m.fled=false;m.exited=false;m.reserve=false;m.deployed=true;m.charged=false;m.alive=true;
    H.enter(S,m,'W',y);m.pos={x:m.r,y};arr.push(m)}};
HOOK.urukRetreat={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};S.urAside=[];S.urTrees=UR_TREES;
    S.terrain=(S.terrain||[]).concat(UR_TREES.map(t=>({type:'difficult',kind:'tree',c:{x:t.x,y:t.y},r:1.5})));
    if(cfxId(S,'urukRetreat','ent2W'))for(const m of S.models.filter(x=>x.side==='good'&&/^(Ent|Treebeard|Quickbeam|Beechbone)/i.test(x.name||'')))m.wounds=Math.min(m.wounds,2);   // campaña [15-p59]: cada Ent con solo 2 Heridas
    if(cfxId(S,'urukRetreat','deploy3W'))return;   // campaña [15-p59]: el Mal se despliega a ≤3" del borde oeste (ver DEPLOY.urukRetreat) en vez de entrar como Refuerzos
    for(const m of S.models.filter(x=>x.side==='evil')){m.alive=false;m.deployed=false;m.reserve=true;S.urAside.push(m)}},   // no se despliegan: entran como Refuerzos
  exitEdges(S,m){return isUruk(m)?['E']:null},
  endPhase(S){const g=require('./game');for(const m of S.models.filter(x=>x.alive&&x.pos&&isUruk(x)&&urTreeNear(x))){   // Restless Trees: cada Uruk-hai a ≤2" de un árbol sufre un impacto de F4 en la Fase Final
      S.emit({e:'restlessTree',id:m.id},'15-p51');if(g.rollToWound(S,cfx(S,'treeS5')?5:4,m.P.D,{victim:m}))g.inflictWound(S,m,'árboles inquietos',null)}},
  afterMove(S,sd){if(sd==='evil'&&S.turn===1)urArrive(S)}};   // al final del primer Movimiento Malvado (Refuerzos)

// 16. Paths of the Drúadan [15-p53-54]: mismas reglas que el escenario del libro básico [02-p232-233]; el libro 15 fija la lista (todos montados, con armadura y escudo si pueden)
PART.druadanWar={good:['Theoden, King of Rohan, with heavy armour, shield and armoured horse','Eomer, Marshal of the Riddermark with armoured horse and shield','Eowyn, Shield Maiden of Rohan with armour, shield and horse','Gamling, Captain of Rohan with horse (mounted)','12 Riders of Rohan: 4 with throwing spears, 8 with armour','Ghan-buri-Ghan','9 Woses Warriors'],
  evil:['3 Morannon Orc Captains with shield','36 Morannon Orcs: 9 with shield, 9 with spear, 9 with spear & shield, 9 with no additional wargear']};
const isRohanDW=m=>m.side==='good'&&!m.isMount&&/^(Theoden|Eomer|Eowyn|Gamling|Rider of Rohan)/i.test(m.name||'');
const dwSync=S=>{for(const m of S.models.filter(x=>x.side==='good'&&!x.isMount)){m.sr=m.sr||{};if(m.cav||m.mount){if(!m.sr.Fleetfoot){m.sr.Fleetfoot=true;m.dwFF=true}if(!m.sr['Woodland Creature']){m.sr['Woodland Creature']=true;m.dwWC=true}}
    else{if(m.dwFF){delete m.sr.Fleetfoot;m.dwFF=false}if(m.dwWC){delete m.sr['Woodland Creature'];m.dwWC=false}}}};   // Wild Men Know all Paths: solo mientras sigan montados
SC.druadanWar={name:'Sendas de los Drúedain (War in Rohan)',board:{w:48,h:48},turns:12,   // el libro no pone límite de turnos: 12 (asunción); sin la mitad fuera, gana el Mal
  evaluate(S,when){const ro=S.models.filter(isRohanDW),n=ro.length,out=ro.filter(m=>m.exited&&m.exitEdge==='S').length,th=ro.find(m=>/^Theoden/i.test(m.name));
    if(out*2>=n)return th&&!th.alive&&!th.exited?{winner:'draw',why:'la mitad salió pero Théoden cayó [15-p54]'}:{winner:'good',why:out+' de '+n+' Rohirrim salieron por el borde sur [15-p54]'};
    const pot=out+ro.filter(m=>m.alive&&!m.exited).length;
    if(pot*2<n)return{winner:'evil',why:'ya no pueden salir la mitad de los Rohirrim [15-p54]'};
    return when==='final'?{winner:'evil',why:'no salió la mitad de los Rohirrim a tiempo [15-p54]'}:null}};
HOOK.druadanWar={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};dwSync(S)},
  moveStart(S,sd){dwSync(S)},
  cannotMove(S,m){return m.side==='evil'&&S.turn===1},   // ¡Emboscada!: el Mal no se mueve en el primer turno [15-p54]
  exitEdges(S,m){return isRohanDW(m)?['S']:null}};   // solo los Rohirrim salen, por el borde sur

// 17. Apéndice del libro 15 [15-p122-131]: Field of Celebrant, Assault on Edoras y Birth of Helm's Deep (los mapas no dan medidas: ver las ASUNCIONES)
PART.celebrant={good:['Eorl the Young','King of Men with heavy armour, shield and horse','12 Riders of Rohan: 4 with throwing spears, 8 with no additional equipment','6 Sons of Eorl','12 Warriors of Minas Tirith: 4 with shield, 4 with spear & shield, 4 with bow','6 Knights of Minas Tirith with shield'],
  evil:['Khandish King on Chariot','Khandish Chieftain on Chariot','3 Khandish Charioteers','12 Khandish Horsemen','18 Khandish Warriors: 6 with swapbow, 12 with no additional wargear']};
const CEL_TURNS=15,CEL_W=48;   // tablero 48"x48" y 15 turnos: ASUNCIONES (el libro no da medidas ni límite de turnos)
const isCirion=m=>m.side==='good'&&/^King of Men/i.test(m.name||'');
const unitCount=(S,sd)=>S.models.filter(m=>m.side===sd&&!m.isMount&&!m.inert&&!m.sepMount&&!/^Khandish Chariot$/i.test(m.name||'')&&(m.alive||m.inHall)).length;
const ratio25=(S,when)=>{if(when==='immediate')return null;const st=S.start||{good:1,evil:1};const g=unitCount(S,'good')<=st.good*0.25+1e-9,e=unitCount(S,'evil')<=st.evil*0.25+1e-9;return{g,e}};
SC.celebrant={name:'El Campo de Celebrant',board:{w:CEL_W,h:CEL_W},turns:CEL_TURNS,
  evaluate(S,when){const ci=S.models.find(isCirion);if(ci&&!ci.alive&&!ci.exited)return{winner:'evil',why:'Cirion ha caído [15-p125]'};
    if(when==='immediate')return null;const r=ratio25(S,when);if(r.e)return{winner:'good',why:'el Mal quedó al 25% o menos ('+unitCount(S,'evil')+' de '+S.start.evil+') [15-p125]'};
    return when==='final'?{winner:'draw',why:'sin objetivo cumplido al llegar al límite de turnos'}:null}};
HOOK.celebrant={
  setup(S){const W=CEL_W,x0=W/2-3,x1=W/2+3,f0=W/2-3,f1=W/2+3;
    const mk=(y0,y1,deep)=>({type:'difficult',kind:'water',deep,poly:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],c:{x:W/2,y:(y0+y1)/2},r:Math.hypot(3,(y1-y0)/2)});
    S.terrain=(S.terrain||[]).concat([mk(0,f0,true),mk(f0,f1,false),mk(f1,W,true)]);   // Fast-flowing River: el vado (≤3" del centro) es Agua Poco Profunda y el resto del Anduin, Agua Profunda
    S.start={good:0,evil:unitCount(S,'evil')};
    S.celAside=[];for(const m of S.models.filter(isRohanCel)){m.alive=false;m.deployed=false;m.reserve=true;S.celAside.push(m)}
    S.start.good=S.models.filter(m=>m.side==='good'&&!m.isMount&&!m.sepMount).length},   // los Rohirrim apartados cuentan en la fuerza inicial
  afterMove(S,sd){if(sd!=='good'||S.turn!==4||S.celIn)return;S.celIn=true;   // Eorl the Young: al final del cuarto Movimiento del Bien, los Rohirrim entran por el borde norte (Refuerzos)
    const used=[];for(const m of S.celAside.slice()){const pts=[];for(let x=1.5;x<CEL_W;x+=2.1)if(!used.some(u=>Math.abs(u-x)<2.0))pts.push(x);if(!pts.length)break;
      const pt=S.decide('reinfEntry',{model:m,S},pts);used.push(pt);enterM(S,m,'N',pt);S.emit({e:'arrive',side:'good',id:m.id,edge:'N',why:'Eorl the Young'},'15-p125')}}};

// Death to the Forgoil! / Dunlending War Cry [15-p127,129]: comunes a Assault on Edoras y Birth of Helm's Deep
const dunlSetup=S=>{for(const m of S.models.filter(x=>x.side==='evil'&&(x.kw||[]).includes('Dunlending'))){m.sr=m.sr||{};const h=m.sr.Hatred;m.sr.Hatred=Array.isArray(h)?(h.includes('Rohan')?h:h.concat(['Rohan'])):['Rohan']}};
const dunlWarCry=S=>{if(S.dunlCry)return;const ch=S.models.find(m=>m.side==='evil'&&m.alive&&/^Dunlending Chieftain/i.test(m.name||''));if(!ch)return;
  if(!S.decide('dunlWarCry',{model:ch,side:'evil',S},[false,true]))return;S.dunlCry=true;S.emit({e:'dunlWarCry',id:ch.id},'15-p127');
  for(const m of S.models.filter(x=>x.alive&&x.side==='evil'&&(x.kw||[]).includes('Dunlending')&&(x===ch||G.dist(ch.pos,x.pos)-ch.r-x.r<=12+1e-9)))m.warCryTurn=S.turn};   // +1 para Herir con Golpes hasta el final del turno (armybonus.legionPlus)
PART.assaultEdoras={good:['3 Captains of Rohan with shield','12 Rohan Royal Guard: 12 with throwing spear','12 Warriors of Rohan: 4 with shield, 4 with throwing spear & shield, 4 with bow'],
  evil:['3 Dunlending Chieftains','12 Dunlending Warriors: 4 with shield, 4 with two-handed axe, 4 with bow','12 Wild Man of Dunland','6 Dunlending Horsemen']};
const aeWalls=()=>{const h=AE_HALL,d=AE_DOOR,w=(a,b)=>({type:'obstacle',kind:'wall',scalable:false,h:4,a,b,elevated:false});
  const out=[w({x:h.x0,y:h.y0},{x:d[0],y:h.y0}),w({x:d[1],y:h.y0},{x:h.x1,y:h.y0}),w({x:h.x1,y:h.y0},{x:h.x1,y:h.y1}),w({x:h.x1,y:h.y1},{x:h.x0,y:h.y1}),w({x:h.x0,y:h.y1},{x:h.x0,y:h.y0})];
  return out};   // las casas solo sirven de referencia de despliegue (sin muros: con ellos el cálculo de rutas del motor se hace inviable); el Salón Dorado sí bloquea
const aeDoorPt={x:(AE_DOOR[0]+AE_DOOR[1])/2,y:AE_HALL.y0};
const aeEval=(S,when,limit)=>{if(when==='immediate')return null;const st=S.start||{good:1,evil:1};const hall=S.hallIn||[];
  const goodWin=unitCount(S,'evil')<=st.evil*0.25+1e-9,evilWin=hall.length>=5&&hall.some(m=>m.hero);
  if(goodWin&&evilWin)return{winner:'draw',why:'ambos objetivos en el mismo turno [15-p127]'};
  if(goodWin)return{winner:'good',why:'el Mal quedó al 25% o menos ('+unitCount(S,'evil')+' de '+st.evil+') [15-p127]'};
  if(evilWin)return{winner:'evil',why:hall.length+' Dunlendings (con un Héroe) en el Salón Dorado [15-p127]'};
  return when==='final'?{winner:'draw',why:'sin objetivo cumplido al llegar al límite de turnos'}:null};
SC.assaultEdoras={name:'El asalto a Edoras',board:{w:AE,h:AE},turns:AE_TURNS,evaluate(S,when){return aeEval(S,when)}};
HOOK.assaultEdoras={
  fightStart(S){dunlWarCry(S)},
  setup(S){dunlSetup(S);S.terrain=(S.terrain||[]).concat(aeWalls());S.hallIn=[];S.start={good:S.models.filter(m=>m.side==='good'&&!m.isMount&&!m.sepMount).length,evil:S.models.filter(m=>m.side==='evil'&&!m.isMount&&!m.sepMount).length};
    S.objectives=[{x:aeDoorPt.x,y:aeDoorPt.y-1,owner:null}]},   // guía de movimiento para la IA: la puerta del Salón Dorado
  exitEdges(S,m){return null},
  moveOptions(S,m){if(m.side!=='evil'||!(m.kw||[]).includes('Dunlending')||m.inHall||m.prone||require('./game').isEngaged(S,m))return[];
    if(G.dist(m.pos,aeDoorPt)-m.r>1+1e-9||m.pos.y<aeDoorPt.y-1.5-m.r)return[];
    return[{kind:'scenarioAct',label:'Entrar en el Salón Dorado',run(S2,mm){mm.inHall=true;S2.hallIn.push(mm);H.exitModel(S2,mm,'hall');S2.emit({e:'enterHall',id:mm.id},'15-p127')}}]}};   // The Golden Hall: entra por la puerta; no cuenta como abatido y no puede salir

PART.birthHelms={good:['Helm Hammerhand on horse','2 Captains of Rohan with shield','12 Rohan Royal Guard: 12 with throwing spear & horse','12 Warriors of Rohan: 4 with shield, 4 with throwing spear & shield, 4 with bow'],
  evil:['3 Dunlending Chieftains','12 Dunlending Warriors: 4 with shield, 4 with two-handed axe, 4 with bow','12 Wild Man of Dunland','6 Dunlending Huscarls','6 Dunlending Horsemen']};
const BH_W=48,BH_TURNS=15;   // 48"x48" y 15 turnos: ASUNCIONES; calzada de 12"x9" desde el borde oeste, centrada
SC.birthHelms={name:'El nacimiento de Helm\'s Deep',board:{w:BH_W,h:BH_W},turns:BH_TURNS,
  evaluate(S,when){const he=S.models.find(m=>m.side==='good'&&/^Helm Hammerhand/i.test(m.name||''));if(he&&!he.alive&&!he.exited)return{winner:'evil',why:'Helm Hammerhand ha caído [15-p129]'};
    if(when==='immediate')return null;const st=S.start||{good:1,evil:1};if(unitCount(S,'evil')<=st.evil*0.25+1e-9)return{winner:'good',why:'el Mal quedó al 25% o menos ('+unitCount(S,'evil')+' de '+st.evil+') [15-p129]'};
    return when==='final'?{winner:'draw',why:'sin objetivo cumplido al llegar al límite de turnos'}:null}};
HOOK.birthHelms={
  fightStart(S){dunlWarCry(S)},
  freeHeroicCombat(S,h){return h.side==='good'&&/^Helm Hammerhand/i.test(h.name||'')},   // The King of Rohan: Combate Heroico cada turno sin gastar Poder
  setup(S){dunlSetup(S);S.start={good:S.models.filter(m=>m.side==='good'&&!m.isMount&&!m.sepMount).length,evil:S.models.filter(m=>m.side==='evil'&&!m.isMount&&!m.sepMount).length}}};

return PART};
module.exports.deploy=function(DEPLOY,D){const {E,within,any,G}=D;

  DEPLOY.ambushNight=(S,W,H)=>{const hobs=S.models.filter(isHob),cen={x:W/2,y:H/2};
    const good=S.models.filter(m=>m.side==='good'&&!isHob(m)).sort((a,b)=>a.id-b.id),eom=good.find(m=>/^[EÉ]omer/i.test(m.name)),cap=good.find(m=>/^Captain of Rohan/i.test(m.name));
    const others=good.filter(m=>m!==eom&&m!==cap);const A=new Set([eom.id,...others.slice(0,7).map(m=>m.id)]);   // 17 modelos: mitades de 8 y 9 (asunción: no se pueden partir por igual)
    return[{side:'good',match:isHob,zone:within(cen,1.2)},
      {side:'evil',match:isGrish,zone:(S2,m)=>({test:p=>p.y<cen.y&&hobs.every(h=>G.dist(p,h.pos)-m.r-h.r>=3-1e-6)&&hobs.some(h=>G.dist(p,h.pos)-m.r-h.r<=3+0.3)})},
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>G.dist(p,cen)-m.r-1<=6+1e-6&&hobs.every(h=>G.dist(p,h.pos)-m.r-h.r>=3-1e-6)})},   // el Mal no se coloca pegado a los Hobbits (asunción: dejar hueco para que puedan gatear)   // la hoguera del centro: radio 1" (asunción)
      {side:'good',match:m=>A.has(m.id),zone:(S2,m)=>({test:p=>p.x+m.r>=W-6-1e-6})},
      {side:'good',match:any,zone:(S2,m)=>({test:p=>p.x-m.r<=6+1e-6})}]};
  DEPLOY.wargAttack=(S,W,H)=>{const ham=()=>S.models.find(isHama);
    const wg=S.models.filter(m=>m.side==='evil'&&m.cav&&/^Warg Riders?/i.test(m.name)),kindOf=m=>m.missile||(m.weapon&&m.weapon.shield?'Shield':'None');   // 2 Jinetes de Warg «a elección» del Mal
    const chosen=[];for(let k=0;k<2;k++){const left=wg.filter(m=>!chosen.includes(m.id));if(!left.length)break;const kinds=[...new Set(left.map(kindOf))];const kd=kinds.length>1?S.decide('wargChoice',{S,n:k},kinds):kinds[0];chosen.push(left.find(m=>kindOf(m)===kd).id)}
    return[{side:'good',match:isHama,zone:within({x:W/2,y:H/2},0.6)},
      {side:'good',match:isGam,zone:(S2,m)=>({test:p=>p.x-m.r>=W/2-1e-6&&G.dist(p,ham().pos)-ham().r-m.r<=3+1e-6})},
      {side:'evil',match:m=>/^Orc Captain/i.test(m.name),zone:(S2,m)=>({test:p=>p.x+m.r<=W/2+1e-6&&G.dist(p,ham().pos)-ham().r-m.r<=3+1e-6})},
      {side:'evil',match:m=>chosen.includes(m.id),zone:(S2,m)=>({test:p=>p.x+m.r<=W/2+1e-6&&G.dist(p,ham().pos)-ham().r-m.r<=3+1e-6})}]};
  DEPLOY.wallsHelms=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.x+m.r<=6+1e-6})},   // a ≤6" del borde oeste
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.x+m.r<=9+1e-6&&[4,8,12,16,20].some(y=>G.dist(p,{x:9,y})-m.r<=1+1e-6)})}];   // a ≤1" de las escalas
  DEPLOY.plantCharges=(S,W,H)=>{const ev=S.models.filter(m=>m.side==='evil'),wars=ev.filter(m=>/^Uruk-hai Warriors?/i.test(m.name)).sort((a,b)=>a.id-b.id),bers=ev.filter(m=>/Berserker/i.test(m.name)).sort((a,b)=>a.id-b.id);
    const team=new Set([...wars.slice(20),...bers.slice(8)].map(m=>m.id));
    return[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.x+m.r<=6+1e-6&&p.y-m.r>=12-1e-6&&p.y+m.r<=36+1e-6})},   // recuadro del mapa: a ≤12" del centro de la Muralla
      {side:'evil',match:m=>team.has(m.id),zone:(S2,m)=>({test:p=>p.x-m.r>=W-(cfxId(S,'plantCharges','demoEast6')?6:12)-1e-6})},   // Equipos de Demolición: a ≤12" del borde este (campaña [15-p58]: ≤6")
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.x+m.r<=6+1e-6&&S2.models.every(g=>g.side!=='good'||!g.alive||g.deployed!==true||G.dist(p,g.pos)-g.r-m.r>1+1e-6)})}]};   // sobre la Muralla y a más de 1" de todo enemigo
  DEPLOY.helmsDeep=(S,W,H)=>{for(const m of S.models)if(m.side==='evil'&&/Assault Ballista/i.test(m.name))m.r=1.5;   // peana grande de la Ballista (antes del despliegue)
    const gd=S.models.filter(m=>m.side==='good'&&!m.isMount).sort((a,b)=>a.id-b.id);
    const horn=new Set(gd.filter(m=>/^Theoden|^Gamling/i.test(m.name)).map(m=>m.id)),wr=gd.filter(m=>/^Warriors? of Rohan/i.test(m.name));wr.slice(0,25).forEach(m=>horn.add(m.id));
    const wall=new Set(gd.filter(m=>!horn.has(m.id)&&!/Eomer|Erkenbrand|Gandalf|Rider of Rohan/i.test(m.name)).map(m=>m.id));
    return[{side:'good',match:m=>wall.has(m.id),zone:(S2,m)=>({test:p=>p.x-m.r>=HD_WALK-1e-6&&p.x+m.r<=HD_WALL+1e-6&&p.y-m.r>=0&&p.y+m.r<=24+1e-6})},   // sobre la Muralla (pasarela de 6")
      {side:'good',match:m=>horn.has(m.id),zone:(S2,m)=>({test:p=>p.x+m.r<=HD_WALL+1e-6&&p.y-m.r>=24-1e-6})},   // dentro del Hornburg
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.x-m.r>=W-12-1e-6})}]};   // a ≤12" del borde este
  DEPLOY.edoras=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.y+m.r>=H-12-1e-6&&p.y-m.r>=24+1e-6})},   // a ≤12" del borde norte (dentro de la ciudad)
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.y-m.r<=12+1e-6})}];   // a ≤12" del borde sur
  DEPLOY.entsWar=(S,W,H)=>{const r=DEPLOY.ents(S,W,H);if(cfxId(S,'entsWar','entsEast9'))r[0]={side:'good',match:r[0].match,zone:{test:p=>p.x>=W-9}};return r};   // campaña [15-p57]: los Ents se despliegan a ≤9" del borde este
  DEPLOY.urukRetreat=(S,W,H)=>{const r=[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.x+m.r<=6+1e-6})}];if(cfxId(S,'urukRetreat','deploy3W'))r.push({side:'evil',match:any,zone:(S2,m)=>({test:p=>p.x-m.r<=3+1e-6})});return r};   // a ≤6" del borde oeste (el Mal no se despliega)
  DEPLOY.druadanWar=(S,W,H)=>[{side:'evil',match:any,zone:(S2,m)=>({test:p=>p.y-m.r>=12-1e-6&&p.y+m.r<=24+1e-6})},{side:'good',match:any,zone:(S2,m)=>({test:p=>p.y+m.r>=H-12-1e-6})}];   // el Mal entre 12" y 24" del borde sur; el Bien a ≤12" del norte
  DEPLOY.retreatHornburg=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.x+m.r<=9+1e-6&&p.y+m.r<=6+1e-6})},   // sobre las almenas, a ≤6" del borde sur
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.x+m.r<=9+1e-6&&p.y-m.r>=H-6-1e-6})}];   // sobre las almenas, a ≤6" del borde norte
  DEPLOY.causeway=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.x-m.r<=2+1e-6})},   // a ≤2" de las puertas (borde oeste)
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>S2.models.every(g=>g.side!=='good'||!g.alive||g.deployed!==true||G.dist(p,g.pos)-g.r-m.r>=3-1e-6)})}];   // en la calzada, a ≥3" de todo Bueno
  DEPLOY.fallBackKeep=(S,W,H)=>{const isW=m=>/^Warriors? of Rohan/i.test(m.name),kindOf=m=>m.missile||(m.weapon&&m.weapon.shield?'Shield':(m.weapon&&m.weapon.throwing)||m.sr&&m.sr['Throwing weapons']?'Throwing spear':'None');
    const wr=S.models.filter(m=>m.side==='good'&&isW(m)).sort((a,b)=>a.id-b.id),half=new Set();const left=wr.slice();
    for(let k=0;k<wr.length/2;k++){const kinds=[...new Set(left.map(kindOf))];const kd=kinds.length>1?S.decide('keepStairsKind',{S,n:k},kinds):kinds[0];const i=left.findIndex(m=>kindOf(m)===kd);half.add(left[i].id);left.splice(i,1)}   // «la mitad de los Guerreros de Rohan» a elección del Bien
    const onSt=S.models.filter(m=>m.side==='good'&&(m.hero&&/^(Theoden|Gamling)/i.test(m.name)||half.has(m.id))).sort((a,b)=>(b.hero?1:0)-(a.hero?1:0)||a.id-b.id);
    {let k=0;for(const m of onSt){const d=2*m.r+0.005,cols=Math.max(1,Math.floor((3-2*m.r-0.004)/d+1e-9)+1);const cx=k%cols,ry=Math.floor(k/cols);m.pos={x:m.r+0.002+cx*d,y:FK_STAIRS.y0+m.r+0.002+ry*d};m.deployed=true;k++}}   // sobre la escalera del torreón (rejilla compacta: caben los 14)
    return[
      {side:'good',match:any,zone:(S2,m)=>({test:p=>G.dist(p,{x:W,y:H})-m.r<=6+1e-6})},   // el resto a ≤6" de la esquina noreste
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.y+m.r<=H/2+1e-6&&fkRect(p,FK_STAIRS)-m.r>=6-1e-6})}]};   // mitad sur y a ≥6" de la escalera
  DEPLOY.rideOut=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.x-m.r>=-1e-6&&p.x+(H-p.y)+m.r*Math.SQRT2<=6+1e-6})},   // sobre la calzada: triángulo de 6" en la esquina noroeste
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>G.dist(p,{x:W/2,y:H/2})-m.r<=6+1e-6})}];   // a ≤6" del centro del tablero
  DEPLOY.eomersReturn=(S,W,H)=>{const eo=S.models.find(m=>m.side==='good'&&/^Eomer/i.test(m.name));if(eo){eo.pos={x:W/2,y:3};eo.deployed=true}   // Éomer a 3" del centro del borde sur (el mapa lo marca sobre el eje, a 3" del borde)
    return[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.y-m.r<=3+1e-6&&p.x-m.r>=3-1e-6&&p.x+m.r<=W-3+1e-6})},   // el resto a ≤3" del borde sur (fuera de la roca)
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>H-p.y-m.r<=12+1e-6})}]};   // a ≤12" del borde norte
  DEPLOY.raiseLadders=(S,W,H)=>[{side:'good',match:any,zone:(S2,m)=>({test:p=>p.x+m.r<=6+1e-6})},   // sobre el Muro (a ≤6" del borde oeste)
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.x-m.r>=W/2-1e-6})}];   // en cualquier punto de la mitad este
  const eastOfRiver=(W,m)=>p=>p.x>=W/2+3+m.r-1e-6;
  const nearEdgeW=(d,m)=>p=>p.x-m.r<=d+1e-6, nearEdgeE=(d,m)=>p=>p.x+m.r>=W0-d-1e-6;
  let W0=48;
  DEPLOY.fords1=(S,W,H)=>{W0=W;const th=S.models.find(isTheo);
    return[{side:'good',match:isTheo,zone:(S2,m)=>({test:p=>p.x>=W/2+3+m.r-1e-6&&p.x<=W/2+3+m.r+0.6&&Math.abs(p.y-H/2)<=0.6})},
      {side:'good',match:m=>/^Warriors? of Rohan/i.test(m.name),zone:(S2,m)=>({test:p=>p.x>=W/2+3+m.r-1e-6&&G.dist(p,th.pos)-th.r-m.r<=6+1e-6})},
      {side:'good',match:m=>isGrim(m)||isHelm(m),zone:(S2,m)=>({test:nearEdgeE(12,m)})},
      {side:'evil',match:any,zone:(S2,m)=>({test:nearEdgeW(18,m)})}]};
  DEPLOY.fords2=(S,W,H)=>{W0=W;const gr=S.models.find(isGrim);
    const c1={x:W-12,y:0},c2={x:W-12,y:H};
    const goodCav={side:'good',match:m=>!!m.cav,zone:(S2,m)=>({test:p=>G.dist({x:p.x,y:p.y},{x:W,y:H/2})-m.r<=6+1e-6})};
    const rules=[{side:'good',match:isGrim,zone:within({x:W/2,y:H/2},0.6)},
      {side:'good',match:m=>!m.cav,zone:(S2,m)=>({test:p=>G.dist(p,gr.pos)-gr.r-m.r<=6+1e-6})},
      ...(cfxId(S,'fords2','cavalryAfter')?[]:[goodCav]),
      {side:'evil',match:m=>!m.cav,zone:(S2,m)=>({test:nearEdgeW(12,m)})},
      {side:'evil',match:m=>!!m.cav,zone:(S2,m)=>({test:p=>G.dist(p,c1)-m.r<=6+1e-6||G.dist(p,c2)-m.r<=6+1e-6})}];
    if(cfxId(S,'fords2','cavalryAfter'))rules.push(goodCav);   // campaña [15-p57]: el Bien despliega su Caballería cuando el Mal ha terminado de desplegar
    return rules};

  const touchHouse=(p,m)=>WF_HOUSES.some(q=>G.dist(p,{x:q[0],y:q[1]})-m.r-WF_R<=3+1e-9);
  const clear=(p,m)=>WF_HOUSES.every(q=>G.dist(p,{x:q[0],y:q[1]})-m.r-WF_R>0.02);
  DEPLOY.burningWestfold=(S,W,H)=>{const good=S.models.filter(m=>m.side==='good').sort((a,b)=>a.id-b.id);const capt=good.filter(m=>/^Captains? of Rohan/i.test(m.name)),war=good.filter(m=>!/^Captains? of Rohan/i.test(m.name));
    const halfA=new Set([capt[0].id,...war.filter((m,i)=>i%2===0).map(m=>m.id)]);
    return[{side:'good',match:m=>halfA.has(m.id),zone:(S2,m)=>({test:p=>p.x<=W/2&&touchHouse(p,m)&&clear(p,m)})},{side:'good',match:any,zone:(S2,m)=>({test:p=>p.x>=W/2&&touchHouse(p,m)&&clear(p,m)})},
      {side:'evil',match:m=>/^(The Wild Man Oathmaker|Wild Man of Dunland)/i.test(m.name),zone:(S2,m)=>({test:p=>p.y<=6||p.y>=H-6})},{side:'evil',match:any,zone:{test:p=>true}}]};   // el resto del Mal (reserva) se coloca en cualquier sitio y se aparta en el setup
  DEPLOY.celebrant=(S,W,H)=>{const c={x:W/2,y:H/2};
    return[{side:'good',match:m=>!isRohanCel(m),zone:(S2,m)=>({test:p=>p.x+m.r<=W/2-3+1e-6&&G.dist(p,c)-m.r<=6+1e-6})},   // al oeste del Anduin y a ≤6" del centro del campo de batalla
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.x-m.r>=W-12-1e-6})}]};   // a ≤12" del borde este
  DEPLOY.assaultEdoras=(S,W,H)=>{const gd=S.models.filter(m=>m.side==='good').sort((a,b)=>a.id-b.id);const third=Math.ceil(gd.length/3);const sec=new Map();gd.forEach((m,i)=>sec.set(m.id,Math.min(2,Math.floor(i/third))));
    const near=[(p,m)=>p.x>=AE_HALL.x0-3-m.r&&p.x<=AE_HALL.x1+3+m.r&&p.y>=AE_HALL.y0-3-m.r&&p.y<=AE_HALL.y1+3+m.r,(p,m)=>Math.max(Math.abs(p.x-AE_HOUSES[0][0]),Math.abs(p.y-AE_HOUSES[0][1]))<=AE_HR+3+m.r,(p,m)=>Math.max(Math.abs(p.x-AE_HOUSES[1][0]),Math.abs(p.y-AE_HOUSES[1][1]))<=AE_HR+3+m.r];
    const free=(p,m)=>Math.max(Math.abs(p.x-AE_HOUSES[0][0]),Math.abs(p.y-AE_HOUSES[0][1]))>AE_HR+m.r&&Math.max(Math.abs(p.x-AE_HOUSES[1][0]),Math.abs(p.y-AE_HOUSES[1][1]))>AE_HR+m.r&&!(p.x>AE_HALL.x0-m.r&&p.x<AE_HALL.x1+m.r&&p.y>AE_HALL.y0-m.r&&p.y<AE_HALL.y1+m.r);
    return[0,1,2].map(k=>({side:'good',match:m=>sec.get(m.id)===k,zone:(S2,m)=>({test:p=>near[k](p,m)&&free(p,m)})})).concat([{side:'evil',match:any,zone:(S2,m)=>({test:p=>p.y-m.r<=12+1e-6})}])};   // 3 secciones iguales: Salón Dorado y las dos casas más al norte (asunción); el Mal a ≤12" del borde sur
  DEPLOY.birthHelms=(S,W,H)=>{const he=()=>S.models.find(m=>m.side==='good'&&/^Helm Hammerhand/i.test(m.name||''));
    return[{side:'good',match:m=>/^Helm Hammerhand/i.test(m.name||''),zone:(S2,m)=>({test:p=>p.x>=11-m.r-1e-6&&p.x<=12-1e-6&&Math.abs(p.y-H/2)<=4.5-m.r+1e-6})},   // en el frente de la calzada (12" desde el borde oeste, 9" de ancho)
      {side:'good',match:any,zone:(S2,m)=>({test:p=>p.x+m.r<=12+1e-6&&Math.abs(p.y-H/2)<=4.5-m.r+1e-6})},
      {side:'evil',match:any,zone:(S2,m)=>({test:p=>p.x-m.r>=W/2-1e-6})}]};   // en cualquier punto de la mitad este

};
