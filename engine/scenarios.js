'use strict';
// Escenarios del libro de ejércitos [02-p218..p239]. Cada uno: tablero (pulgadas), longitud, y evaluador de condiciones de victoria
// evaluate(S,when) -> null | {winner:'good'|'evil'|'draw', why}; when = 'immediate' (tras cada acción) | 'turnEnd' | 'final'
// Convenciones de estado: m.exited + m.exitEdge ('N'|'S'|'E'|'W') al salir del tablero; S.captured = Set de ids de Hobbits capturados;
// S.ringSeparated (Anillo separado del dedo de Sauron); S.damDestroyed; S.ships=[{id,escaped:'W'|null,crew:[ids]}]; m.onWall (sobre las murallas).
const G=require('./geom');
const byName=(S,re)=>S.models.filter(m=>!m.isMount&&re.test(m.name));
const slain=m=>!m.alive&&!m.exited&&!m.reserve;
const dead=(S,re)=>{const l=byName(S,re);return l.length>0&&l.every(slain)};
const side=(S,s)=>S.models.filter(m=>m.side===s&&!m.isMount);
const wiped=(S,s)=>side(S,s).every(m=>!m.alive);
const board=(S)=>S.board||{w:48,h:48};
const T=(S)=>S.turn||0;
function exitModel(S,m,edge){m.alive=false;m.exited=true;m.exitEdge=edge;if(S.scenarioHooks&&S.scenarioHooks.onExit)S.scenarioHooks.onExit(S,m);S.emit&&S.emit({e:'exitBoard',id:m.id,edge},'02-escenario')}

const SC={};
// 1. La Última Alianza [02-p218-219]
SC.lastAlliance={name:'La Última Alianza',board:{w:72,h:48},
  evaluate(S,when){
    if(S.ringSeparated&&dead(S,/Sauron/i))return{winner:'good',why:'El Anillo se separó del dedo de Sauron y este fue abatido'};   // inmediata
    if(when!=='immediate'&&dead(S,/Elendil/i)&&dead(S,/Isildur/i)&&dead(S,/Gil-?galad/i)&&dead(S,/Elrond/i))return{winner:'evil',why:'Los cuatro Héroes Buenos abatidos al final de un turno'};
    return null}};
// 2. La Caída de Khazad-dûm [02-p220-221]
SC.khazadDum={name:'La Caída de Khazad-dûm',board:{w:48,h:48},
  evaluate(S,when){if(when==='immediate')return null;
    if(dead(S,/Balrog/i))return{winner:'good',why:'El Balrog fue abatido al final de un turno'};
    if(wiped(S,'good'))return{winner:'evil',why:'Toda la fuerza Buena aniquilada'};return null}};
// 3. La Caída de Arnor [02-p222-223]
SC.arnor={name:'La Caída de Arnor',board:{w:48,h:48},
  evaluate(S,when){
    if(dead(S,/Arvedui/i)&&dead(S,/Malbeth/i))return{winner:'evil',why:'Arvedui y Malbeth abatidos'};   // inmediata
    const av=byName(S,/Arvedui/i)[0];if(av&&av.exited)return{winner:'draw',why:'Arvedui abandonó Fornost y escapó por un borde'};
    if(wiped(S,'evil'))return{winner:'good',why:'Fuerza Maligna aniquilada antes de caer Arvedui y Malbeth'};return null}};
// 4. Emboscada en Amon Hen [02-p224-225]
SC.amonHen={name:'Emboscada en Amon Hen',board:{w:48,h:48},
  evaluate(S){const fr=byName(S,/^Frodo/i)[0];if(!fr)return null;
    const caught=S.captured||new Set();const others=byName(S,/^(Samwise|Meriadoc|Peregrin)/i);
    const nCap=others.filter(h=>caught.has(h.id)).length;
    if(fr.exited&&fr.exitEdge==='W'&&!caught.has(fr.id))return nCap>=2?{winner:'draw',why:'Frodo escapa, pero el Mal capturó a dos Hobbits (empate a su elección)'}:{winner:'good',why:'Frodo escapó en los botes'};
    if(caught.has(fr.id))return{winner:'evil',why:'Frodo fue capturado por los Uruk-hai'};return null}};
// 5. Emboscada en Ithilien [02-p226-227]: termina al no quedar Mûmakil en el tablero
SC.ithilien={name:'Emboscada en Ithilien',board:{w:48,h:48},
  evaluate(S){const mk=S.models.filter(m=>m.side==='evil'&&!m.isMount&&/Mumak/i.test(m.name)&&(m.warBeast||m.monster));
    if(!mk.length)return null;if(mk.some(m=>m.alive))return null;
    const esc=mk.filter(m=>m.exited&&m.exitEdge==='E').length;
    if(esc===mk.length)return{winner:'evil',why:'Todos los Mûmakil salieron por el borde este'};
    if(esc===0)return{winner:'good',why:'Todos los Mûmakil abatidos'};return{winner:'draw',why:'Solo un Mûmak escapó'}}};
// 6. La Muralla de Heldeep es Rota [02-p228-229]: 10 turnos y Puntos de Victoria
SC.deepingWall={name:'La Muralla del Abismo de Helm es Rota',board:{w:24,h:24},turns:10,
  vp(S){let g=0,e=0;const named=byName(S,/^(Aragorn|Legolas|Gimli|Haldir)/i);
    for(const h of named){if(h.alive)g++;else e++}                                   // (1) Héroes con nombre vivos / abatidos
    const goodAlive=side(S,'good').filter(m=>m.alive).length;if(goodAlive>14)g++;else if(goodAlive<14)e++;   // (2) más de 14 / menos de 14 (con exactamente 14 nadie puntúa)
    const water=(S.terrain||[]).filter(f=>f.kind==='water');const inWater=m=>water.some(f=>f.poly?G.featHit(f,m.pos.x,m.pos.y,0):G.dist(m.pos,f.c)<=f.r+1e-9);
    const inside=side(S,'evil').filter(m=>m.alive&&!m.onWall&&!inWater(m)).length,gAll=side(S,'good').filter(m=>m.alive&&!m.onWall).length;   // (3) dentro de las murallas, sin contar los de encima
    if(inside>gAll)e+=2;else g+=2;
    return{good:g,evil:e}},
  evaluate(S,when){if(when!=='final'&&T(S)<10)return null;if(when==='final'||T(S)>=10){const v=SC.deepingWall.vp(S);return{winner:v.good>v.evil?'good':v.evil>v.good?'evil':'draw',why:`PV ${v.good}-${v.evil}`,vp:v}}return null}};
// 7. La Última Marcha de los Ents [02-p230-231]
SC.ents={name:'La Última Marcha de los Ents',board:{w:48,h:48},
  evaluate(S){if(S.damDestroyed)return{winner:'good',why:'La presa fue destruida'};if(wiped(S,'good'))return{winner:'evil',why:'Todos los modelos Buenos abatidos'};return null}};
// 8. Sendas de los Drúedain [02-p232-233]
SC.druadan={name:'Sendas de los Drúedain',board:{w:48,h:48},
  evaluate(S,when){const ro=S.models.filter(m=>m.side==='good'&&!m.isMount&&(m.army==='Rohan'||/Rohan|Riders? of Rohan|Theoden|Eomer|Eowyn|Gamling/i.test(m.name)&&!/Woses?|Ghan/i.test(m.name)));
    if(!ro.length)return null;const out=ro.filter(m=>m.exited&&m.exitEdge==='S').length;
    const theo=ro.find(m=>/Theoden/i.test(m.name));
    if(out*2>=ro.length)return theo&&slain(theo)?{winner:'draw',why:'La mitad salió, pero Théoden cayó'}:{winner:'good',why:'La mitad o más de los Rohirrim salió por el sur'};
    if(ro.every(m=>!m.alive))return{winner:'evil',why:'Los Rohirrim no pudieron llegar'};return null}};
// 9. Las Naves Negras [02-p234-235] (ASUNCIÓN documentada: el libro es incoherente con los bordes este/oeste; se aplica el texto del objetivo: escapan por el OESTE)
SC.blackShips={name:'Las Naves Negras',board:{w:48,h:48},
  evaluate(S){const ships=S.ships||[];const corsairs=byName(S,/Corsair/i);
    const escOk=ships.filter(sh=>sh.escaped==='W'&&sh.crew.some(id=>{const m=S.models.find(x=>x.id===id);return m&&m.alive})).length;
    if(escOk>=2)return{winner:'evil',why:'Dos o más naves escaparon con Corsarios vivos'};
    const allShipsDone=ships.length>0&&ships.every(sh=>sh.escaped);
    if(corsairs.length&&corsairs.every(m=>!m.alive)&&!allShipsDone)return{winner:'good',why:'Todos los Corsarios abatidos antes de que escapen las naves'};
    if(allShipsDone||corsairs.length&&corsairs.every(m=>!m.alive))return{winner:'draw',why:'Cualquier otro resultado'};return null}};
// 10. Batalla de los Campos del Pelennor [02-p236-237]: cinco objetivos al final de la partida
SC.pelennor={name:'Batalla de los Campos del Pelennor',board:{w:96,h:72},
  objectives(S){const r=[];
    const goodL=byName(S,/^(Aragorn|Theoden|Prince Imrahil|Angbor|Forlong|Eomer|Duinhir)/i),evilL=byName(S,/^(The Witch-king|Gothmog|Mah[u\u00fb]d Beastmaster|Suladan|The Golden King|Amd[u\u00fb]r|Khandish King)/i);
    const cmp=(arr,win)=>{const a=arr.filter(m=>m.alive).length,d=arr.length-a;return a>d?win:d>a?(win==='good'?'evil':'good'):null};
    r.push(cmp(goodL,'good'));                                                              // 1. Líderes de los Hombres
    r.push(cmp(evilL,'evil'));                                                              // 2. Líderes del Señor Oscuro
    const mk=S.models.filter(m=>m.side==='evil'&&/Mumak/i.test(m.name)&&(m.warBeast||m.monster));const ma=mk.filter(m=>m.alive).length;
    r.push(ma>=2?'evil':ma===0&&mk.length?'good':null);                                    // 3. Los Mûmakil
    const gate=S.gate||{x:board(S).w/2,y:board(S).h},near=s=>side(S,s).filter(m=>m.alive&&G.dist(m.pos,gate)-m.r<=12+1e-9).length;
    const a=near('good'),b=near('evil');r.push(a>b?'good':b>a?'evil':null);                 // 4. Puertas de Minas Tirith
    let g=0,e=0;for(const k of S.markers||[]){const cg=side(S,'good').filter(m=>m.alive&&G.dist(m.pos,k)-m.r<=3+1e-9).length,ce=side(S,'evil').filter(m=>m.alive&&G.dist(m.pos,k)-m.r<=3+1e-9).length;if(cg>ce)g++;else if(ce>cg)e++}
    r.push(g>e?'good':e>g?'evil':null);                                                     // 5. El Pelennor (4 marcadores)
    return r},
  evaluate(S,when){if(when!=='final')return null;const o=SC.pelennor.objectives(S);const g=o.filter(x=>x==='good').length,e=o.filter(x=>x==='evil').length;
    return{winner:g>e?'good':e>g?'evil':'draw',why:`Objetivos ${g}-${e}`,objectives:o}}};
// 11. La Batalla de Delagua [02-p238-239]
SC.bywater={name:'La Batalla de Delagua',board:{w:24,h:24},
  evaluate(S,when){if(dead(S,/Frodo/i)&&dead(S,/Samwise|Sam\b/i)&&dead(S,/Meriadoc/i)&&dead(S,/Peregrin/i))return{winner:'evil',why:'Los cuatro viajeros abatidos'};   // inmediata
    if(when!=='immediate'&&dead(S,/Sharkey/i))return{winner:'good',why:'Sharkey abatido al final de un turno'};return null}};

// ---- Entrada de modelos por Refuerzos [01-p33 Reglas: se elige un punto del borde y el modelo entra desde él; puede mover con normalidad pero no cargar] ----
function enter(S,m,edge,pt){const b=board(S),W=b.w,H=b.h;const t=pt==null?(edge==='W'||edge==='E'?H/2:W/2):pt;
  const pos=edge==='W'?{x:0,y:t}:edge==='E'?{x:W,y:t}:edge==='S'?{x:t,y:0}:{x:t,y:H};
  m.blockedEntry=false;m.pos={x:pos.x,y:pos.y};if(!(m.wounds>0)&&m.P0&&m.P0.W>0)m.wounds=m.P0.W;m.alive=true;m.exited=false;m.noCharge=true;m.moved=0;m.moveAllow=m.P0.Mv;if(!S.models.includes(m))S.models.push(m);
  // [01-p33-34] el modelo entra moviéndose desde el punto elegido y no puede quedar encima de otro: si el punto está ocupado se coloca en el hueco libre más próximo dentro del tablero
  {const free=p=>p.x>=m.r-1e-9&&p.x<=W-m.r+1e-9&&p.y>=m.r-1e-9&&p.y<=H-m.r+1e-9&&S.models.every(n=>n===m||!n.alive||!n.pos||n.riding||n.inHowdah||n.passenger||n.reserve||Math.hypot(n.pos.x-p.x,n.pos.y-p.y)>=n.r+m.r-0.02);
   const e0={x:Math.min(W-m.r,Math.max(m.r,pos.x)),y:Math.min(H-m.r,Math.max(m.r,pos.y))};
   m.pos={x:e0.x,y:e0.y};   // [01-p20] el punto de entrada queda dentro de la mesa (el escenario puede dar una x/y fuera)
   if(!free(e0)){const mv=(m.P0&&m.P0.Mv)||6;let ok=false;const horiz=edge==='N'||edge==='S',len=horiz?W:H;
     // [01-p33] cada modelo elige su punto de entrada en el borde: si el elegido está saturado, entra por el punto libre más próximo del mismo borde, dentro de su Movimiento
     for(let sh=0;sh<=len&&!ok;sh+=0.5)for(const sg of(sh?[1,-1]:[1])){const c={x:horiz?e0.x+sg*sh:e0.x,y:horiz?e0.y:e0.y+sg*sh};if(c.x<m.r||c.y<m.r||c.x>W-m.r||c.y>H-m.r)continue;
       if(free(c)){m.pos=c;ok=true;break}
       for(let k=1;k<=6000;k++){const a=k*2.399963,rad=0.2*Math.sqrt(k)*m.r;if(rad>mv+m.r)break;const q={x:c.x+Math.cos(a)*rad,y:c.y+Math.sin(a)*rad};if(free(q)){m.pos=q;ok=true;break}}
       if(ok)break}
     if(!ok){m.alive=false;m.reserve=true;m.blockedEntry=true;S.emit({e:'arrivalBlocked',id:m.id,edge},'01-p33');return false}}}
  S.emit({e:'arrive',side:m.side,id:m.id,at:pos,edge},'01-p33');
  require('./game').moveGroup(S,m.side,[m])}
const D6=S=>S.rng.d6();
// ---- Reglas especiales y despliegue por escenario ----
const HOOK={};
// 11. Delagua: Sharkey desde el 4.º turno (5+), la turba de Rufianes (6) y Merry & Pippin con Combate Heroico gratis una vez [02-p238-239]
HOOK.bywater={
  setup(S){for(const m of byName(S,/^(Meriadoc|Peregrin)/i))m.freeHA=true;
    S.pending=S.pending||{};S.pending.sharkey=byName(S,/^(Sharkey|Worm)\b/i);               // Sharkey y Gusano esperan fuera del tablero
    for(const m of S.pending.sharkey){m.alive=false;m.exited=false;m.reserve=true}},
  afterMove(S,side){if(side!=='evil')return;
    const wait=(S.pending&&S.pending.sharkey||[]).filter(m=>m.reserve);
    if(S.turn>=4&&wait.length){const r=D6(S);S.emit({e:'reinforceRoll',why:'Sharkey',dice:r,need:5},'02-p238');if(r>=5){for(const m of wait){m.reserve=false;enter(S,m,'W')}}}
    for(const m of S.models.filter(x=>x.side==='evil'&&/Ruffian/i.test(x.name)&&!x.alive&&!x.exited&&(!x.reserve||x.blockedEntry))){const r=D6(S);S.emit({e:'reinforceRoll',why:'Turba de Rufianes',id:m.id,dice:r,need:6},'02-p238');if(r===6){m.wounds=m.P0.W;m.prone=false;m.fled=false;enter(S,m,'W')}}}};

// 4. Amon Hen: Hobbits noqueados (Objeto Pesado), reviven al contacto, captura por cualquier borde salvo el oeste, Legiones de Isengard [02-p224-225]
const HOBBIT=/^(Frodo|Samwise|Meriadoc|Peregrin)/i;
const OBJ=()=>require('./game').OB;
HOOK.amonHen={
  setup(S){S.captured=new Set();S.boats=S.boats||[];for(const m of S.models.filter(x=>x.side==='good')){m.sr=m.sr||{};m.sr['Stalk Unseen']=true}},   // Todos los Buenos llevan Capa élfica
  finalWound(S,m){if(m.side!=='good'||!HOBBIT.test(m.name)||m.knockedOut)return false;   // en lugar de morir: recupera 1 Herida y queda noqueado (Paralizado)
    m.wounds=1;m.paralysed=true;m.prone=true;m.knockedOut=true;m.koObj={id:'ko'+m.id,pos:{x:m.pos.x,y:m.pos.y},heavy:true,holder:null,model:m,ko:true};
    S.emit({e:'knockedOut',id:m.id},'02-p225');return true},
  afterAction(S,m){const OB=OBJ();if(!m.alive||m.paralysed)return;
    const kos=S.models.filter(h=>h.knockedOut&&h.alive&&h.koObj&&!h.koObj.holder);
    for(const h of kos){if(G.dist(m.pos,h.pos)>m.r+h.r+0.02)continue;
      if(m.side==='good'){h.knockedOut=false;h.paralysed=false;h.prone=true;h.koObj=null;S.emit({e:'revive',id:h.id,by:m.id},'02-p225')}   // revive; empezará su Movimiento Tumbado
      else if(!m.carrying&&OB.canPick(S,m,h.koObj)&&S.decide('pickUp',{model:m,S},[true,false])){OB.pickUp(S,m,h.koObj)}}
    for(const c of S.models){if(c.carrying&&c.carrying.ko&&c.alive)c.carrying.model.pos={x:c.pos.x,y:c.pos.y}}},   // el noqueado viaja con su portador
  exitEdges(S,m){if(m.carrying&&m.carrying.ko)return['N','S','E'].filter(e=>true)},   // capturado: cualquier borde salvo el oeste
  exit(S,m,a){const o=m.carrying;if(o&&o.ko&&a.edge!=='W'){S.captured.add(o.model.id);o.model.alive=false;o.model.exited=true;o.model.exitEdge=a.edge;m.carrying=null;o.holder=null;S.emit({e:'captured',id:o.model.id},'02-p225');return true}
    if(!o&&/^Frodo/i.test(m.name)&&a.edge==='W'){exitModel(S,m,'W');return true}return false},
  moveOptions(S,m){if(!/^Frodo/i.test(m.name)||m.paralysed)return[];const rem=m.moveAllow-m.moved;
    return(S.boats||[]).filter(b=>G.dist(m.pos,b)-m.r-(b.r||2)<=rem+1e-9).slice(0,1).map(()=>({kind:'exitBoard',edge:'W'}))},   // Frodo gana al tocar los botes
  afterMove(S,side){if(side!=='evil')return;                                            // Las Legiones de Isengard: 4+ por cada Guerrero abatido; entra por N, E o S
    for(const m of S.models.filter(x=>x.side==='evil'&&!x.hero&&!x.alive&&!x.exited&&!x.reserve)){const r=D6(S);S.emit({e:'reinforceRoll',why:'Legiones de Isengard',id:m.id,dice:r,need:4},'02-p225');
      if(r>=4){const edge=S.decide('reinforceEdge',{model:m,S},['N','E','S']);m.wounds=m.P0.W;m.prone=false;m.fled=false;enter(S,m,edge)}}}};

// 5. Emboscada en Ithilien: Cazadores Invisibles [02-p226]
HOOK.ithilien={
  gameStart(S,api){for(const m of S.models.filter(x=>x.side==='good'&&x.alive))api.shootOne(m)},   // antes de la primera Prioridad
  stalk(S,m){return m.side==='good'&&S.turn<=3},                                                   // Sigilo los tres primeros turnos
  shootRr1(S,m){return m.side==='good'&&S.turn<=3}};                                               // repite 1 para herir al disparar

// 6. Las Naves Negras [02-p234-235]
const onShip=(sh,m)=>Math.abs(m.pos.x-sh.cx)<=sh.len/2&&Math.abs(m.pos.y-sh.cy)<=sh.wid/2;
const kingDead=m=>/King of the Dead/i.test(m.name);
HOOK.blackShips={
  setup(S){S.ships=S.ships||[];for(const sh of S.ships){sh.len=sh.len||12;sh.wid=sh.wid||4;sh.crew=sh.crew||S.models.filter(m=>m.side==='evil'&&onShip(sh,m)).map(m=>m.id)}},
  turnStart(S){const W=0;for(const sh of S.ships||[]){if(sh.escaped)continue;   // antes de la Prioridad: D6" (hacia el oeste, ver asunción en PROGRESO)
    const d=D6(S);S.emit({e:'shipMove',ship:sh.id,dist:d},'02-p234');const on=S.models.filter(m=>m.alive&&onShip(sh,m));
    const x0=sh.cx;sh.cx-=d;for(const m of on)m.pos.x-=d;
    for(const m of S.models.filter(m=>m.alive&&m.side==='good'&&!on.includes(m))){   // Buenos en la trayectoria: empujados la distancia mínima
      if(Math.abs(m.pos.y-sh.cy)<=sh.wid/2+m.r&&m.pos.x<=x0-sh.len/2+1e-9&&m.pos.x>=sh.cx-sh.len/2-m.r)m.pos.x=sh.cx-sh.len/2-m.r-0.01}
    if(sh.cx+sh.len/2<=W){sh.escaped='W';S.emit({e:'shipEscaped',ship:sh.id},'02-p234');for(const m of on.filter(m=>m.side==='evil'))m.pos.x=Math.max(m.pos.x,-1)}}},
  canEnter(S,m,dest){if(m.side!=='evil')return true;const sh=(S.ships||[]).find(x=>x.crew&&x.crew.includes(m.id));return !sh||(Math.abs(dest.x-sh.cx)<=sh.len/2&&Math.abs(dest.y-sh.cy)<=sh.wid/2)},   // los Corsarios no abandonan su nave
  fightBonus(S,m){return m.side==='good'&&m.charged?1:0},                 // Carga de los Muertos
  banner(S,f,side){const k=S.models.find(x=>x.alive&&x.side==='good'&&kingDead(x)&&!x.prone);return side==='good'&&!!k&&G.dist(f.pos,k.pos)-f.r-k.r<=6+1e-9&&f.side==='good'},   // Rey de los Muertos: estandarte 6"
  finalWound(S,m,by){if(by&&kingDead(by)&&m.wounds<=0){by.kills=(by.kills||0)+1;if(by.kills>=3&&!(by.sr&&by.sr['Harbinger of Evil'])){by.sr=by.sr||{};by.sr['Harbinger of Evil']=true;S.emit({e:'harbinger',id:by.id},'02-p235')}}return false}};

// 1. Última Alianza [02-p218-219]
HOOK.lastAlliance={
  setup(S){for(const m of byName(S,/Sauron/i)){m.alive=false;m.reserve=true;m.exited=false}},
  afterMove(S,side){if(side!=='evil')return;
    if(S.turn===4)for(const m of S.models.filter(x=>x.reserve&&/Sauron/i.test(x.name))){m.reserve=false;   // entra al final de la 4ª Fase de Movimiento del Malvado, por cualquier punto del borde norte
      const W=board(S).w,pt=S.decide('reinforcePoint',{model:m,S,edge:'N'},[W*0.25,W*0.5,W*0.75]);enter(S,m,'N',pt);
      m.moveAllow=0;m.moved=0;m.castThisTurn=false;   // ASUNCIÓN: al llegar al final del Movimiento no se mueve, pero lanza hasta dos Poderes
      const MG=require('./game').MG;for(let i=0;i<2;i++){if(!MG.castPhase(S,m))break;m.castThisTurn=false}m.castThisTurn=true}
    for(const m of S.models.filter(x=>x.side==='evil'&&!x.hero&&/Orc/i.test(x.name)&&!/Troll/i.test(x.name)&&!x.alive&&!x.exited&&!x.reserve)){   // Legión Negra: 5+, borde N o puntos X
      const r=D6(S);S.emit({e:'reinforceRoll',why:'Legión Negra de Barad-dûr',id:m.id,dice:r,need:5},'02-p218');
      if(r>=5){m.wounds=m.P0.W;m.prone=false;m.fled=false;enter(S,m,'N')}}},
  courageToChargeSauron(S,m,t){return m.side==='good'&&m.hero&&/Sauron/i.test(t.name)},   // La Última Resistencia: sin prueba de Valor para cargar a Sauron
  finalWound(S,m){if(m.wounds>0)return false;   // La Caída de los Reyes
    if(/Gil-?galad/i.test(m.name))for(const h of byName(S,/^Elrond/i))h.freeStrike=true;
    if(/^Elendil/i.test(m.name))for(const h of byName(S,/^Isildur/i))h.freeStrike=true;return false}};
// Khazad-dûm [02-p220-221]
HOOK.khazadDum={
  woundReroll(S,m){return m.side==='good'&&m.hero&&/Dwarf|Durin|Mardin/i.test((m.kw||[]).join?(m.kw.join(' ')+' '+m.name):m.name)},   // Último Aliento de Durin: Héroes Enanos repiten heridas fallidas
  afterMove(S,side){if(side!=='evil')return;const W=board(S).w,H=board(S).h;const ch=S.chasm||{y0:H/2-3,y1:H/2+3};   // abismo: franja de 6" en el centro, de este a oeste [02-p221]
    for(const m of S.models.filter(x=>x.side==='evil'&&/Goblin/i.test(x.name)&&!x.hero&&!x.alive&&!x.exited&&!x.reserve)){
      const r=D6(S);S.emit({e:'reinforceRoll',why:'Desde las profundidades',id:m.id,dice:r,need:5},'02-p221');
      if(r>=5){const edge=S.decide('chasmEdge',{model:m,S},['N','S']);const x=S.decide('chasmX',{model:m,S},[W*0.2,W*0.5,W*0.8]);m.wounds=m.P0.W;m.prone=false;m.fled=false;m.alive=true;m.exited=false;m.moved=0;
        m.pos={x,y:edge==='N'?ch.y1+m.r+0.01:ch.y0-m.r-0.01};if(!S.models.includes(m))S.models.push(m);require('./deploy').nudgeFree(S,m);S.emit({e:'arrive',side:'evil',id:m.id,at:{x:m.pos.x,y:m.pos.y},how:'desde las profundidades'},'02-p221')}}}};

// 3. La Caída de Arnor [02-p222-223]
HOOK.arnor={
  setup(S){for(const m of byName(S,/^Arvedui/i)){m.sr=m.sr||{};m.sr.Fearless=true}},   // Última Resistencia de Arvedui
  ignoreWound(S,m){if(!/^Arvedui/i.test(m.name))return 0;const ma=byName(S,/^Malbeth/i).find(x=>x.alive&&G.dist(x.pos,m.pos)-x.r-m.r<=6+1e-9);return ma?4:5}};
// 8. Senderos de los Drúedain [02-p232-233]
HOOK.druadan={
  setup(S){for(const m of S.models.filter(x=>x.side==='good'&&(x.cav||x.mount))){m.sr=m.sr||{};m.sr.Fleetfoot=true;m.sr['Woodland Creature']=true}},   // solo mientras sigan montados
  canEnter(S,m){return !(m.side==='evil'&&S.turn===1)}};                                                                                              // ¡Emboscada!: el Malvado no mueve el primer turno
// 10. Campos del Pelennor [02-p236-237]
HOOK.pelennor={
  gameStart(S){const e=S.models.find(m=>/^Eowyn/i.test(m.name)&&m.side==='good'),me=S.models.find(m=>/^Meriadoc/i.test(m.name)&&m.side==='good');   // Merry empieza de Pasajero a lomos del caballo de \u00c9owyn [02-p237]
    if(e&&me&&e.cav&&e.mount&&e.alive){me.riding=true;me.inHowdah=true;me.cavRide=true;me.beastId=e.id;me.pos={x:e.pos.x,y:e.pos.y};me.deployed=true;e.passengers=[me];S.emit({e:'passengerMount',id:me.id,cav:e.id,res:'start'},'02-p237')}},
  setup(S){const bd=board(S);S.markers=[{x:24,y:bd.h-48},{x:72,y:bd.h-48},{x:24,y:bd.h-24},{x:72,y:bd.h-24}];   // los cuatro marcadores en las esquinas del \u00e1rea de despliegue de Mordor (mapa [02-p236])
    for(const m of S.models){if(/Witch-king/i.test(m.name)||m.force==='minasTirith'||m.force==='harad'){m.alive=false;m.reserve=true}}},
  afterMove(S,side){const W=board(S).w;
    const rel=(f,edge,pt)=>{for(const m of S.models.filter(x=>x.reserve&&x.force===f)){m.reserve=false;enter(S,m,edge,pt)}};
    if(side==='good'&&S.turn===1)rel('minasTirith','N',S.gate?S.gate.x:W/2);                      // Dol Amroth: por las Puertas de Minas Tirith
    if(side==='evil'&&S.turn===5)rel('harad','S');                                                // Hombres del Sur: borde sur
    if(side==='evil'&&S.turn===7)for(const m of S.models.filter(x=>x.reserve&&/Witch-king/i.test(x.name))){m.reserve=false;enter(S,m,'N')}},
  freeHeroicCombat(S,m){return(m.army==='Rohan'||(m.kw||[]).includes('Rohan'))&&m.charged}};   // Carga de los Rohirrim
// 7. Última marcha de los Ents [02-p230-231]
const isEntM=t=>(t.kw||[]).some(k=>/^ents?$/i.test(k))||/Ent\b|Treebeard|Quickbeam/i.test(t.name);
const isOrcM=m=>m.side==='evil'&&/Orc|Uruk|Goblin/i.test(m.name);
HOOK.ents={
  setup(S){S.dam=Object.assign({D:10,wounds:5,r:1,pos:null},S.dam||{})},                 // Liberar el río: D10, 5 Heridas, solo en combate
  afterFight(S){const d=S.dam;if(!d||!d.pos||S.damDestroyed)return;const g=require('./game');   // ASUNCIÓN: los Golpes contra la presa aciertan automáticamente (estructura inanimada); atacan los Malvados no trabados en contacto
    for(const m of S.models.filter(x=>x.alive&&x.side==='evil'&&!x.prone&&!x.paralysed&&G.dist(x.pos,d.pos)<=x.r+d.r+0.02&&!g.isEngaged(S,x))){
      for(let a=0;a<(m.P.A||1)&&d.wounds>0;a++){if(g.rollToWound(S,m.P.S,d.D,{by:m,victim:{}})){d.wounds--;S.emit({e:'damHit',id:m.id,left:d.wounds},'02-p231')}}}
    if(d.wounds<=0){S.damDestroyed=true;S.emit({e:'damDestroyed'},'02-p231')}},
  flamingArrow(S,m,v){return isOrcM(m)&&isEntM(v)},                       // Flechas ardientes: 2 Heridas, multiplicadas antes del Destino
  replaceStrikes(S,winners,losers){const ents=losers.filter(l=>l.alive&&isEntM(l)&&winners.some(w=>isOrcM(w)));if(!ents.length)return null;
    const used=new Set();                                                 // Derribarlos: en vez de golpear, cada Orco en contacto tira un D6; con algún 6 el Ent cae Tumbado
    for(const e of ents){const orcs=winners.filter(w=>w.alive&&isOrcM(w)&&G.touching(w,e));if(!orcs.length)continue;
      if(!S.decide('fellEnt',{ent:e,orcs,S},[true,false]))continue;
      let six=false;for(const o of orcs){used.add(o);const r=D6(S);S.emit({e:'fellEntRoll',id:o.id,dice:r},'02-p230');if(r===6)six=true}
      if(six)require('./game').knockProne(S,e)}
    return used}};
// Libro Hobbit: 1. La Destrucción de Dale [doc10-p134-135]
SC.destructionOfDale={name:'La Destrucción de Dale',board:{w:48,h:48},
  evaluate(S){const sm=S.models.filter(m=>/^Smaug/i.test(m.name));
    if(sm.length&&sm.every(m=>!m.alive&&!m.reserve))return{winner:'good',why:'Smaug fue abatido'};   // a muerte
    const good=side(S,'good');if(good.length&&good.every(m=>!m.alive))return{winner:'evil',why:'Los Hombres de Dale fueron aniquilados'};return null}};
HOOK.destructionOfDale={
  setup(S){S.noMissingScale=true;   // Not Yet Loosened: Smaug no tiene Escama Perdida en este escenario
    for(const m of S.models)if(/^Smaug/i.test(m.name)){m.alive=false;m.reserve=true}},   // no se despliega: llega al final de la 1ª Fase de Movimiento del Mal
  autoCourage(S,m){return/^Girion/i.test(m.name)},   // The Lord of Dale: supera todas las pruebas de Valor
  afterMove(S,side){if(side!=='evil'||S.turn!==1)return;
    for(const m of S.models.filter(x=>x.reserve&&/^Smaug/i.test(x.name))){m.reserve=false;
      const d=D6(S);const chooser=d<=3?'good':'evil';S.emit({e:'smaugComes',dice:d,chooser},'doc10-p135');   // The Coming of Smaug: 1-3 elige el Bueno, 4+ el Malo
      const edge=S.decide('smaugEdge',{S,chooser,side:chooser},['N','S','E','W']);enter(S,m,edge)}},
  rerollOne(S,m){   // The Lord of Dale: Girion puede repetir un D6 por turno (ASUNCIÓN documentada: tiradas de Impactar de su arco y de la Windlance)
    if(!/^Girion/i.test(m.name)||m.girionRrTurn===S.turn)return false;if(!S.decide('girionReroll',{S,model:m},[true,false]))return false;m.girionRrTurn=S.turn;S.emit({e:'girionReroll',id:m.id},'doc10-p135');return true}};
// Libro Hobbit: 2. La Batalla de Azanulbizar [doc10-p136-137]
const dimrill=S=>S.dimrillGate||{x:0,y:board(S).h/2};
SC.azanulbizar={name:'La Batalla de Azanulbizar',board:{w:48,h:48},
  evaluate(S,when){const heroes=S.models.filter(m=>m.side==='good'&&m.hero&&!m.isMount);
    if(heroes.length&&heroes.every(m=>!m.alive))return{winner:'evil',why:'Todos los Héroes Buenos abatidos'};   // inmediata
    if(when==='immediate')return null;
    const az=S.models.filter(m=>/^Azog/i.test(m.name));
    if(az.length&&az.every(m=>!m.alive&&!m.reserve)){const g=dimrill(S);const n=S.models.filter(m=>m.alive&&m.side==='good'&&!m.isMount&&G.dist(m.pos,g)-m.r<=6+1e-9).length;
      if(n>=12)return{winner:'good',why:'Azog abatido y '+n+' Buenos a 6" de la Puerta de Dimrill'}}
    return null}};
HOOK.azanulbizar={
  setup(S){S.dimrillGate=S.dimrillGate||{x:0,y:board(S).h/2};S.noBreak={evil:true};S.aside=[]},   // el Mal no puede Romperse
  onDeath(S,m){if(m.side==='evil'&&!m.hero&&(m.kw||[]).includes('Warrior')&&!m.isMount){m.aside=true;(S.aside=S.aside||[]).push(m)}},   // Hordes without End: se aparta
  afterMove(S,side){if(side!=='evil')return;const az=S.models.filter(m=>/^Azog/i.test(m.name));if(az.length&&az.every(m=>!m.alive))return;   // los refuerzos paran si Azog muere
    const W=board(S).w,H=board(S).h;
    for(const m of (S.aside||[]).slice()){if(m.alive||!m.aside)continue;const r=D6(S);S.emit({e:'reinforceRoll',why:'Hordes without End',id:m.id,dice:r,need:3},'doc10-p137');if(r<3)continue;
      const where=S.decide('hordeEntry',{S,model:m},['gate','N','S']);m.aside=false;S.aside=S.aside.filter(x=>x!==m);
      m.wounds=m.P0.W;m.prone=false;m.fled=false;m.exited=false;m.reserve=false;
      if(where==='gate')enter(S,m,'W',H/2);else enter(S,m,where,W/2);spreadFrom(S,m,m.pos)}},   // Puerta de Dimrill (borde O) o uno de los dos Puntos de Refuerzo
  banner(S,f,side){return side==='good'&&S.allBannerTurn===S.turn&&(f.kw||[]).includes('Dwarf')},   // There was one I could follow
  afterDuel(S,winners){const th=S.models.filter(m=>/^Thr[oó]r/i.test(m.name)),tr=S.models.filter(m=>/^Thr[aá]in/i.test(m.name));
    if(th.length&&tr.length&&th.every(m=>!m.alive)&&tr.every(m=>!m.alive)&&winners.some(w=>w.alive&&/^Young Thorin/i.test(w.name))){S.allBannerTurn=S.turn;S.emit({e:'oneICouldFollow'},'doc10-p137')}},
  thrainNoBloodFeud(S){return S.models.some(m=>m.alive&&/^Thr[oó]r/i.test(m.name))}};   // Long live the King! (Thráin no recibe Blood Feud mientras viva Thrór; Thrór sin Arkenstone: se aplicará al implementar esas reglas)
// Libro Hobbit: 3. Carne de cordero asada [doc10-p138-139]. Convención: m.sacked = metido en un saco por los Trolls
const downCo=m=>(!m.alive&&!m.reserve)||m.sacked;
SC.roastMutton={name:'Carne de cordero asada',board:{w:24,h:24},
  evaluate(S){const co=S.models.filter(m=>m.side==='good'&&!m.isMount&&!/^Gandalf/i.test(m.name)),trolls=S.models.filter(m=>m.side==='evil'&&/Troll/i.test(m.name)&&!m.isMount);
    const bilbo=co.find(m=>/^Bilbo/i.test(m.name));
    const trollsDead=trolls.length>0&&trolls.every(m=>!m.alive);
    if(co.length&&co.every(downCo))return{winner:'evil',why:'Toda la Compañía de Thorin abatida o en sacos'};
    if(trollsDead)return bilbo&&!bilbo.alive?{winner:'draw',why:'Los Trolls abatidos, pero Bilbo murió (el mejor resultado es el empate)'}:{winner:'good',why:'Los tres Trolls abatidos antes del amanecer'};
    if(S.sunRose)return{winner:'draw',why:'Sale el sol: Compañía sin caer del todo y algún Troll vivo (empate)'};
    return null}};
HOOK.roastMutton={
  setup(S){S.sunRose=false;S.kiliEdge=S.kiliEdge||'E';
    for(const m of S.models.filter(x=>x.side==='good'&&!/^(Bilbo|K[ií]li)/i.test(x.name))){m.alive=false;m.reserve=true}},   // el resto de la Compañía llega después
  cannotStrike(S,a,t){return a.side==='evil'&&/^Bilbo/i.test(t.name)&&S.turn<3&&!(S.bilboCharged)},   // A Burrahobbit?: no pueden Golpear a Bilbo hasta el turno 3, o hasta que Bilbo cargue a uno
  afterMove(S,side){if(side!=='good')return;
    if(S.turn===1)for(const m of S.models.filter(x=>x.reserve&&x.side==='good')){const r=D6(S);S.emit({e:'reinforceRoll',why:'I said drop him!',id:m.id,dice:r,need:3},'doc10-p139');if(r>=3){m.reserve=false;enter(S,m,S.kiliEdge)}}
    else if(S.turn===2)for(const m of S.models.filter(x=>x.reserve&&x.side==='good')){m.reserve=false;enter(S,m,S.kiliEdge)}},   // los que faltan entran automáticamente
  turnStart(S){const b=S.models.find(m=>m.side==='good'&&/^Bilbo/i.test(m.name));if(b&&b.charged)S.bilboCharged=true;
    if(S.turn>=7&&!S.sunRose){const r=D6(S);S.emit({e:'dawnRoll',dice:r,need:4},'doc10-p139');if(r>=4){S.sunRose=true;   // The dawn will take you all!: Gandalf rompe las rocas y los Trolls se petrifican
      for(const t of S.models.filter(m=>m.side==='evil'&&/Troll/i.test(m.name)&&m.alive)){t.stone=true;S.emit({e:'trollStone',id:t.id},'doc10-p139')}}}}};
// Libro Hobbit: 11. La batalla por Dale [doc10-p154-155]
const daleElf=m=>m.side==='good'&&/Mirkwood Elf|Thranduil/i.test(m.name)&&!/^Thranduil/i.test(m.name);
SC.battleForDale={name:'La batalla por Dale',board:{w:48,h:48},
  evaluate(S,when){const st=S.start||{good:0,evil:0},cnt=side=>S.models.filter(m=>m.side===side&&!m.isMount&&(m.alive||m.reserve)).length;
    const gOut=cnt('good')<=st.good*0.25,eOut=cnt('evil')<=st.evil*0.25;if(!gOut&&!eOut&&when!=='final')return null;
    const mk=S.objectives||[];let g=0,e=0;for(const o of mk){const n=side=>S.models.filter(m=>m.side===side&&m.alive&&!m.isMount&&Math.hypot(m.pos.x-o.x,m.pos.y-o.y)-m.r<=3+1e-9).length;const a=n('good'),b=n('evil');if(a>b)g++;else if(b>a)e++}
    let w=g>e?'good':e>g?'evil':'draw';
    const th=S.models.find(m=>m.side==='good'&&/^Thranduil/i.test(m.name)),bd=S.models.find(m=>m.side==='good'&&/^Bard/i.test(m.name));
    if(w==='good'&&th&&bd&&!th.alive&&!bd.alive)w='draw';   // si Thranduil y Bard caen, lo mejor es el empate
    return{winner:w,why:'Objetivos: Buenos '+g+' / Malignos '+e}}};
HOOK.battleForDale={
  setup(S){S.objectives=S.objectives||[{x:12,y:36},{x:36,y:36},{x:12,y:24},{x:24,y:24},{x:36,y:24}];   // marcadores de objetivo, medidos del mapa [doc10-p155]
    S.start={good:S.models.filter(m=>m.side==='good'&&!m.isMount).length,evil:S.models.filter(m=>m.side==='evil'&&!m.isMount).length};
    for(const m of S.models.filter(x=>!x.isMount&&x.side==='good'&&/Mirkwood (Elf|Elves|Captain)|^Thranduil/i.test(x.name))){m.alive=false;m.reserve=true}},   // The Elven Host: aparte para más tarde
  afterMove(S,side){if(side!=='good'||S.turn!==2)return;
    for(const m of S.models.filter(x=>x.reserve&&x.side==='good')){m.reserve=false;m.alive=true;enter(S,m,'S',24)}},   // [doc10-p156] «por las puertas de Dale»: el centro del borde sur (un único punto; se ocupa el hueco libre más próximo dentro del Movimiento)
  noDubious(S,m){return /^Alfrid/i.test(m.name)},   // You're not a Man, you're a Weasel
  castCheck(S,m){return /^Gandalf/i.test(m.name)}};   // Radagast's Staff
// Libro Hobbit: 10. La Batalla de los Cinco Ejércitos [doc10-p152-153]
const fiveCount=(S,side)=>S.models.filter(m=>m.side===side&&!m.isMount&&!m.towerPart);   // las cuatro partes de la Torre no son miembros de la fuerza; los Lugartenientes s\u00ed (asunci\u00f3n)
const evilLate=m=>m.side==='evil'&&/^(Bolg|Gundabad Berserker|Goblin Mercenar|War Bat)/i.test(m.name);   // [16-p107] llegan Bolg, los Berserkers, los Mercenarios Goblin (con sus Capitanes: asunci\u00f3n) y los Murci\u00e9lagos
const goodLate=m=>m.side==='good'&&/^(Radagast|Gwaihir|Great Eagle)/i.test(m.name);
const beornM=m=>m.side==='good'&&/^Beorn( the Bear)?$/i.test(m.name);   // [16-p107] Beorn llega a lomos de un \u00c1guila: no entra solo
SC.fiveArmies={name:'La Batalla de los Cinco Ejércitos',board:{w:72,h:48},
  evaluate(S,when){const st=S.start||{good:fiveCount(S,'good').length,evil:fiveCount(S,'evil').length};
    const left=side=>fiveCount(S,side).filter(m=>m.alive||m.reserve).length;
    const gl=left('good'),el=left('evil');const gOut=gl<=st.good*0.25,eOut=el<=st.evil*0.25;
    if(!gOut&&!eOut&&when!=='final')return null;
    let g=0,e=0;const az=S.models.find(m=>m.side==='evil'&&/^Azog/i.test(m.name)),th=S.models.find(m=>m.side==='good'&&/^Thorin/i.test(m.name)),tr=S.models.find(m=>m.side==='good'&&/^Thranduil/i.test(m.name));
    if(az&&!az.alive)g++;else e++;                                   // 1. Azog
    if(th&&!th.alive)e++;else g++;                                   // 2. Thorin
    if(tr&&tr.exited&&tr.exitEdge==='W')g++;else e++;                // 3. Thranduil sale por el borde oeste
    const b=S.board||{w:72,h:48},c={x:b.w/2,y:b.h/2};const near=side=>fiveCount(S,side).filter(m=>m.alive&&Math.hypot(m.pos.x-c.x,m.pos.y-c.y)-m.r<=6+1e-9).length;
    if(near('good')>near('evil'))g++;else if(near('evil')>near('good'))e++;   // 4. El campo de batalla
    if(eOut&&!gOut)g++;else if(gOut&&!eOut)e++;                      // 5. Fuerza del número (el primero en reducir al rival)
    return{winner:g>e?'good':e>g?'evil':'draw',why:'Objetivos: Buenos '+g+' / Malignos '+e}}};
HOOK.fiveArmies={
  setup(S){S.start={good:fiveCount(S,'good').length,evil:fiveCount(S,'evil').length};
    for(const m of S.models.filter(x=>!x.isMount&&(goodLate(x)||evilLate(x)||beornM(x)))){m.alive=false;m.reserve=true}},
  afterMove(S,side){const b=S.board||{w:72,h:48};
    if(side==='evil'&&S.turn===5)for(const m of S.models.filter(x=>x.reserve&&evilLate(x))){   // Forth from Gundabad: borde norte a menos de 36" del borde oeste
      const x=S.decide('gundabadEntry',{S,model:m},[3,9,15,21,27,33]);m.reserve=false;m.alive=true;enter(S,m,'N',x)}
    if(side==='good'&&S.turn===7)for(const m of S.models.filter(x=>x.reserve&&goodLate(x))){   // The Eagles are Coming: cualquier punto del borde norte
      const x=S.decide('eagleEntry',{S,model:m},[6,18,30,42,54,66]);m.reserve=false;m.alive=true;enter(S,m,'N',x)}
    if(side==='good'&&S.turn===7)for(const bn of S.models.filter(x=>x.reserve&&beornM(x))){   // Beorn: pasajero de un Gran \u00c1guila (no Gwaihir ni el de Radagast) [16-p107]
      const eg=S.models.filter(x=>x.alive&&x.side==='good'&&/^Great Eagle/i.test(x.name)&&!x.isMount&&!x.passengers);if(!eg.length)continue;
      const e=eg.length>1?S.decide('beornEagle',{S,model:bn},eg):eg[0];
      bn.reserve=false;bn.alive=true;bn.exited=false;bn.wounds=bn.wounds||bn.P0.W;bn.riding=true;bn.inHowdah=true;bn.cavRide=true;bn.beastId=e.id;bn.pos={x:e.pos.x,y:e.pos.y};
      bn.paxFreeMove=true;bn.dismountBear=true;e.passengers=[bn];e.paxCarrier=true;if(!S.models.includes(bn))S.models.push(bn);
      S.emit({e:'passengerMount',id:bn.id,cav:e.id,res:'start'},'16-p107')}}};
// Libro Hobbit: 9. La caída del Nigromante [doc10-p150-151]
const councilRe=/^(Gandalf|Saruman|Radagast|Galadriel|Elrond)/i;
SC.necromancerFall={name:'La caída del Nigromante',board:{w:24,h:24},
  evaluate(S,when){const co=S.models.filter(m=>m.side==='good'&&councilRe.test(m.name)&&!m.isMount),dead=co.filter(m=>!m.alive&&!m.exited&&!m.reserve).length;
    const g=S.models.find(m=>m.side==='good'&&/^Gandalf/i.test(m.name)),n=S.models.find(m=>m.side==='evil'&&/^The Necromancer/i.test(m.name));
    if(dead>=3)return{winner:'evil',why:'Tres miembros del Consejo Blanco abatidos'};
    if(g&&g.exited&&n&&!n.alive&&!n.reserve)return{winner:'good',why:'Gandalf rescatado y el Nigromante desterrado'};
    if(when==='final')return{winner:'draw',why:'Ningún objetivo cumplido'};
    return null}};
HOOK.necromancerFall={
  setup(S){const g=S.models.find(m=>m.side==='good'&&/^Gandalf/i.test(m.name));   // A Wizard Lays Dying
    if(g){g.might=0;g.will=0;g.fate=g.fate||0;g.noStaff=true;g.paralysed=true;g.heavyObject=true;if(g.sr)delete g.sr['Staff of Power']}
    const keeper=S.models.find(m=>m.side==='evil'&&/Keeper of the Dungeons/i.test(m.name));if(keeper)keeper.spiritTarget=true;   // I will destroy you: Banishment sobre el Guardián
    for(const m of S.models.filter(x=>(x.side==='good'&&/^(Saruman|Elrond|Radagast)/i.test(x.name))||(x.side==='evil'&&/Nazg[uû]l|Necromancer/i.test(x.name)&&!/Keeper/i.test(x.name)))){m.alive=false;m.reserve=true}},
  onDeath(S,m,by){if(m.side==='evil'&&/Keeper of the Dungeons/i.test(m.name)){   // Nine for Mortal Men: los nueve Nazgûl, a más de 6" de los Buenos
      const good=S.models.filter(x=>x.alive&&x.side==='good'),b=S.board||{w:24,h:24};let k=0;
      for(const n of S.models.filter(x=>x.reserve&&x.side==='evil'&&/Nazg[uû]l/i.test(x.name))){
        const cand=[];for(let i=0;i<24;i++){const pt={x:(i%6+0.5)*b.w/6,y:(Math.floor(i/6)+0.5)*b.h/4};if(good.every(g=>Math.hypot(g.pos.x-pt.x,g.pos.y-pt.y)-g.r-n.r>=6))cand.push(pt)}
        const pt=cand.length?S.decide('nazgulPlace',{S,model:n},cand):null;if(!pt)continue;n.reserve=false;n.alive=true;n.pos={x:pt.x+(k++%3)*0.1,y:pt.y};S.emit({e:'nazgulArrive',id:n.id},'doc10-p151')}}},
  afterMove(S,side){if(side!=='good'||S.turn<2)return;   // Are you in need of assistance? / Radagast to the Rescue
    const council=S.models.filter(x=>x.reserve&&x.side==='good'&&/^(Saruman|Elrond)/i.test(x.name));
    if(council.length&&S.decide('councilArrive',{S},[true,false]))for(const m of council){m.reserve=false;m.alive=true;m.councilTurn=S.turn;m.pw2=true;enter(S,m,S.decide('councilEdge',{S,model:m},['N','S','E','W']))}
    else if(!council.length){const r=S.models.find(x=>x.reserve&&x.side==='good'&&/^Radagast/i.test(x.name));
      if(r&&S.models.some(x=>/^(Saruman|Elrond)/i.test(x.name)&&x.councilTurn&&x.councilTurn<S.turn||/^(Saruman|Elrond)/i.test(x.name)&&x.councilTurn===S.turn)&&S.decide('radagastArrive',{S},[true,false])){r.reserve=false;r.alive=true;enter(S,r,S.decide('councilEdge',{S,model:r},['N','S','E','W']))}}},
  turnStart(S){if(S.turn===9&&!S.sauronReturned){S.sauronReturned=true;   // Sauron's Return: el Nigromante toca cualquier borde
      const n=S.models.find(m=>m.side==='evil'&&/^The Necromancer/i.test(m.name)&&m.reserve);if(n){n.reserve=false;n.alive=true;enter(S,n,S.decide('necroEdge',{S},['N','S','E','W']));S.emit({e:'sauronReturns',id:n.id},'doc10-p151')}}}};
// Libro Hobbit: 8. Fuego y agua [doc10-p148-149]
SC.fireWater={name:'Fuego y agua',board:{w:48,h:48},evaluate(S,when){return null}};   // gana quien aniquile a la fuerza rival (checkEnd)
HOOK.fireWater={
  setup(S){for(const m of S.models.filter(x=>x.side==='good'&&(x.hero||x.kw&&x.kw.some(k=>/Hero/.test(k)))))m.sr['A Dragon\'s Wrath']=true;   // todos los Héroes Buenos: Sigilo (stalk) salvo en torre
    const bard=S.models.find(x=>x.side==='good'&&/^Bard/i.test(x.name));if(bard){bard.sr['Mighty Hero']=true;bard.sr['Touch of Destiny']=true}   // Bard: Héroe Poderoso; inmune a Algo por lo que luchar
    const bain=S.models.find(x=>x.side==='good'&&/^Bain/i.test(x.name));if(bain)S.blackArrowCarrier=bain.id},   // Bain porta la Flecha Negra (Objeto Ligero)
  stalk(S,b){return b.side==='good'&&!!(b.sr&&b.sr['A Dragon\'s Wrath'])&&!b.inTower},
  dragonShot(S,m,t){return m.side==='good'&&/^Smaug/i.test(t.name)}};
// Libro Hobbit: 7. Moscas y arañas [doc10-p146-147]
const mirkCompany=m=>m.side==='good'&&!/Legolas|Tauriel|Ranger/i.test(m.name)&&!m.isMount;
SC.fliesSpiders={name:'Moscas y arañas',board:{w:48,h:48},turns:12,
  evaluate(S,when){const co=S.models.filter(mirkCompany);const dead=co.filter(m=>!m.alive).length,alive=co.length-dead;
    if(dead>=6)return{winner:'evil',why:'Seis miembros de la Compañía abatidos'};
    if(when==='final')return alive>=10?{winner:'good',why:'Diez o más miembros de la Compañía siguen vivos'}:{winner:'draw',why:'Ninguno cumplió su objetivo'};
    return null}};
HOOK.fliesSpiders={
  setup(S){for(const m of S.models.filter(x=>x.side==='good'&&/Legolas|Tauriel|Ranger/i.test(x.name))){m.alive=false;m.reserve=true}},   // The Rangers: aparte para más tarde
  turnStart(S){   // Haze of Mirkwood: a cada Enano, D6; 4+ no mueve, un solo dado de Duelo, sin Golpes
    for(const m of S.models.filter(x=>x.alive&&mirkCompany(x))){const r=D6(S);m.hazed=r>=4;S.emit({e:'hazeRoll',id:m.id,dice:r,need:4,hazed:m.hazed},'doc10-p147')}
    // The Spiders' Nest: antes de Prioridad, el Maligno recoloca Arañas abatidas a más de 10" de los Buenos
    const good=S.models.filter(x=>x.alive&&x.side==='good'),b=S.board||{w:48,h:48};
    for(const sp of S.models.filter(x=>x.side==='evil'&&!x.alive&&!x.exited&&/Spider/i.test(x.name)&&!x.isMount)){
      const cand=[];for(let i=0;i<8;i++){const pt={x:(i%4+0.5)*b.w/4,y:(Math.floor(i/4)+0.5)*b.h/2};if(good.every(g=>Math.hypot(g.pos.x-pt.x,g.pos.y-pt.y)-g.r-sp.r>=10))cand.push(pt)}
      if(!cand.length)continue;const pt=S.decide('spiderNest',{S,model:sp},[...cand,null]);if(!pt)continue;
      sp.alive=true;sp.wounds=sp.P0.W;sp.prone=false;sp.pos={x:pt.x,y:pt.y};S.emit({e:'spiderReturn',id:sp.id,at:pt},'doc10-p147')}},
  cannotMove(S,m){return !!m.hazed&&m.side==='good'},
  cannotStrike(S,a,t){return !!a.hazed},
  afterMove(S,side){if(side!=='good'||S.turn!==4)return;   // The Rangers: al final del cuarto Movimiento entran por cualquier borde
    for(const m of S.models.filter(x=>x.reserve&&x.side==='good')){m.reserve=false;m.alive=true;enter(S,m,S.decide('rangerEdge',{S,model:m},['N','S','E','W']))}}};
// Libro Hobbit: 6. De la sartén al fuego [doc10-p144-145]
SC.fryingPan={name:'De la sartén al fuego',board:{w:48,h:48},
  evaluate(S,when){const th=S.models.find(m=>/^Thorin/i.test(m.name)&&m.side==='good'),bi=S.models.find(m=>/^Bilbo/i.test(m.name)&&m.side==='good');
    const mk=S.markers||[];
    if(mk.some(x=>x.lost))return{winner:'evil',why:'Un Águila abatida perdió un marcador: los Enanos mueren'};
    if(th&&!th.alive&&!th.exited)return{winner:'evil',why:'Azog abatió a Thorin antes del rescate'};
    const bilboOk=!bi||bi.exited||bi.hidden;
    if(mk.length&&mk.every(x=>x.rescued)&&th&&th.exited&&bilboOk)return{winner:'good',why:'Las Águilas pusieron a salvo todos los marcadores, a Thorin y a Bilbo'};
    return null}};
HOOK.fryingPan={
  setup(S){S.markers=S.markers||[];   // los árboles donde se esconden los Enanos; Bilbo oculto hasta que entre
    for(const m of S.models.filter(x=>x.side==='good'&&!/^Thorin/i.test(x.name))){m.alive=false;m.reserve=true;if(/^Bilbo/i.test(m.name))m.hidden=true}},
  afterMove(S,side){if(side!=='good')return;
    const eagles=S.models.filter(m=>m.side==='good'&&/Eagle|Gwaihir/i.test(m.name)&&!m.isMount);
    if(S.turn===2)for(const e of eagles.filter(x=>x.reserve)){e.reserve=false;e.alive=true;enter(S,e,S.decide('eagleEdge',{S,model:e},['N','S']))}   // The Eagles are Coming!
    else if(S.turn>2)for(const e of eagles.filter(x=>!x.alive&&!x.exited&&!x.reserve&&!x.removed||x.exited&&x.carrying&&!x.carrying.length&&x.reentry)){e.alive=true;e.wounds=e.P0.W;e.exited=false;e.reentry=false;enter(S,e,S.decide('eagleEdge',{S,model:e},['N','S']))}   // reentrada como Refuerzos
    for(const e of eagles.filter(x=>x.alive&&!x.engaged)){e.carrying=e.carrying||[];
      for(const k of (S.markers||[]).filter(x=>!x.carriedBy&&!x.rescued&&!x.lost)){if(Math.hypot(e.pos.x-k.x,e.pos.y-k.y)-e.r<=0.5+1e-9&&S.decide('pickMarker',{S,model:e,marker:k},[true,false])){k.carriedBy=e.id;e.carrying.push(k);S.emit({e:'markerPicked',id:e.id},'doc10-p145')}}}},
  onDeath(S,m,by){if(m.carrying)for(const k of m.carrying)k.lost=true},   // Águila abatida con un marcador: se pierde
  onExit(S,m){if(m.carrying){for(const k of m.carrying)k.rescued=true;m.carrying=[];m.reentry=true}}};
// Libro Hobbit: 5. Escape de Goblin-town [doc10-p142-143]
SC.goblinTown={name:'Escape de Goblin-town',board:{w:48,h:48},
  evaluate(S,when){const co=S.models.filter(m=>m.side==='good'&&!/^Gandalf/i.test(m.name)&&!m.isMount);
    const esc=co.filter(m=>m.exited&&m.exitEdge===S.escapeEdge).length;
    if(esc>=8)return{winner:'good',why:'Al menos ocho miembros de la Compañía escaparon por el borde elegido'};
    const left=co.filter(m=>m.alive).length;
    if(left+esc<8)return{winner:'evil',why:'Ya no pueden escapar ocho miembros de la Compañía'};
    if(when==='final')return{winner:'evil',why:'La Compañía no escapó por el borde elegido'};
    return null}};
HOOK.goblinTown={
  setup(S){S.escapeEdge=S.escapeEdge||S.decide('escapeEdge',{S},['N','S','E','W']);   // el Maligno nomina el borde [doc10-p143]
    S.weaponPile=S.weaponPile||{x:S.board?S.board.w/2:24,y:S.board?S.board.h*0.75:36};
    for(const m of S.models.filter(x=>x.side==='good'&&!/^Gandalf/i.test(x.name))){m.weaponSaved=m.weapon;m.weapon=Object.assign({},m.weapon,{unarmed:true})}   // Take up arms: empiezan desarmados
    const g=S.models.find(m=>m.side==='good'&&/^Gandalf/i.test(m.name));if(g){g.alive=false;g.reserve=true}},
  cannotMove(S,m){return S.turn===1&&m.side==='evil'&&/^The Goblin King|^Goblin King/i.test(m.name)},   // I know that sword!: no se mueve el primer turno
  afterMove(S,side){
    if(side==='good'){
      for(const m of S.models.filter(x=>x.alive&&x.weaponSaved&&x.weapon.unarmed)){   // Dwarves recogen sus armas al tocar el montón
        const pile=S.weaponPile;if(pile&&Math.hypot(m.pos.x-pile.x,m.pos.y-pile.y)-m.r<=0.5+1e-9){m.weapon=m.weaponSaved;S.emit({e:'weaponsRecovered',id:m.id},'doc10-p143')}}
      if(S.turn===2){const g=S.models.find(m=>m.reserve&&/^Gandalf/i.test(m.name));if(g){   // A Wizard is never late
        const r=D6(S);const who=r<=3?'evil':'good';const edge=S.decide('gandalfEdge',{S,side:who},['N','S','E','W']);
        S.emit({e:'gandalfArrives',dice:r,chooser:who,edge},'doc10-p143');g.reserve=false;enter(S,g,edge)}}}
    else{   // Kill them all!: hasta D6 Goblin Warriors abatidos vuelven por un borde elegido por el Maligno
      const dead=S.models.filter(m=>m.side==='evil'&&!m.alive&&!m.exited&&/Goblin Warrior/i.test(m.name));
      const n=Math.min(dead.length,D6(S));const want=S.decide('goblinReturn',{S,max:n},Array.from({length:n+1},(_,i)=>i));
      for(const m of dead.slice(0,want)){const edge=S.decide('goblinEdge',{S},['N','S','E','W']);m.alive=true;m.wounds=0;m.prone=false;enter(S,m,edge);S.emit({e:'goblinReturn',id:m.id,edge},'doc10-p143')}}}};
// Libro Hobbit: 4. Partida de caza [doc10-p140-141]
SC.huntingParty={name:'Partida de caza',board:{w:48,h:48},turns:10,
  evaluate(S,when){const evil=S.models.filter(m=>m.side==='evil'&&!m.isMount),yaz=evil.find(m=>/^Yazneg/i.test(m.name));
    const total=S.start&&S.start.evil?S.start.evil:evil.length;const slain=evil.filter(m=>!m.alive&&!m.exited).length;
    const goodDone=slain*2>=total,escaped=!!(yaz&&yaz.exited),yazOut=!yaz||!yaz.alive;
    const res=()=>goodDone&&escaped?{winner:'draw',why:'Yazneg escapó pero los Elfos abatieron al 50%'}:goodDone?{winner:'good',why:'Abatido el 50% de la fuerza Maligna'}:escaped?{winner:'evil',why:'Yazneg escapó del tablero'}:{winner:'draw',why:'Pasan diez turnos sin cumplir ninguno su objetivo'};
    if(when==='final')return res();
    if(goodDone&&yazOut)return res();   // resultado ya decidido: Yazneg muerto o fuera con el 50% cumplido
    return null}};
HOOK.huntingParty={priority(S){return S.turn<=2?'good':null}};   // Elven Assault: los Buenos tienen Prioridad los dos primeros turnos
// 5. La brecha de la Muralla de Mano [02-p228-229]
HOOK.deepingWall={
  cannotStand(S,m){return m.side==='good'&&!!m.campProne&&S.turn>1&&!!S.campFx15&&S.campFx15.includes('proneT1')},   // campaña War in Rohan [15-p58]: los Buenos que empiezan Tumbados solo pueden levantarse el primer turno
  standEndsMove(S,m){return m.side==='good'&&!!m.campProne&&!!S.campFx15&&S.campFx15.includes('proneT1')},   // ...y ese turno no pueden mover más
  setup(S){for(const m of S.models.filter(x=>x.side==='good'&&x.hero))m.fate=0;     // Secuelas de la explosión
    for(const m of S.models.filter(x=>x.side==='evil'&&x.alive&&x.deployed===false)){m.alive=false;m.reserve=true}},   // [02-p229] «El resto de los modelos Malignos estarán disponibles a medida que avance la partida»: esperan fuera, entran por el agujero (Legión de la Mano Blanca)
  moveOptions(S,m){if(!/Legolas/i.test(m.name)||S.legolasSlid||m.moved>1e-9||m.prone)return[];   // El Príncipe de Mirkwood: una vez por partida
    const st=(S.stairs||[]).find(t=>G.dist(m.pos,t.top)<=m.r+(t.r||1)+0.02);if(!st)return[];
    return[{kind:'scenarioAct',run(S,m){const g=require('./game');S.legolasSlid=true;S.emit({e:'legolasSlide'},'02-p229');
      for(let i=0;i<3;i++)g.freeShoot(S,m);                                  // 3 disparos como en la Fase de Disparo
      const from=st.top,to=st.bottom;for(const n of S.models.filter(x=>x.alive&&x!==m&&G.distSeg&&G.distSeg(x.pos,from,to)<=x.r+m.r)){if(g.rollToWound(S,3,n.P.D,{victim:n,by:m}))g.inflictWound(S,n,'escudo',m);n.prone=true}
      const near=S.models.filter(x=>x.alive&&x.side!==m.side&&G.dist(x.pos,to)-x.r<=3).sort((a,b)=>G.dist(a.pos,to)-G.dist(b.pos,to));
      if(near.length){const t=S.decide('legolasShieldTarget',{S,model:m},near);if(t&&g.rollToWound(S,4,t.P.D,{victim:t,by:m}))g.inflictWound(S,t,'escudo',m)}
      m.pos={x:to.x,y:to.y};m.moved=m.moveAllow;m.noShootTurn=S.turn}}]},
  afterMove(S,side){if(side!=='evil')return;const n=D6(S)+2;S.emit({e:'legionWhiteHand',n},'02-p229');   // Legión de la Mano Blanca: D6+2 modelos por el agujero
    const hole=S.hole||{x:board(S).w/2,y:board(S).h/2};
    for(let i=0;i<n;i++){const pool=S.models.filter(x=>x.side==='evil'&&!x.alive&&!x.exited&&!(x.hero&&/Captain/i.test(x.name)&&x.entered));if(!pool.length)break;   // incluso abatidos; cada Capitán Uruk-hai solo una vez
      const m=S.decide('legionPick',{S,pool},pool);if(!m)break;if(/Captain/i.test(m.name))m.entered=true;
      m.reserve=false;m.alive=true;m.wounds=m.P0.W;m.prone=false;m.fled=false;m.moved=0;m.pos={x:hole.x,y:hole.y};if(!S.models.includes(m))S.models.push(m);spreadFrom(S,m,hole)}}};
function spreadFrom(S,m,c){for(let k=0;k<1500;k++){const a=k*0.9,rad=k*0.04;const p={x:c.x+Math.cos(a)*rad,y:c.y+Math.sin(a)*rad};const b=board(S);if(p.x<m.r||p.y<m.r||p.x>b.w-m.r||p.y>b.h-m.r)continue;if(S.models.every(o=>o===m||!o.alive||G.dist(o.pos,p)>=o.r+m.r)){m.pos=p;return}}}
const PART=require('./scen13')(SC,HOOK,{byName,slain,side,board,exitModel,enter});Object.assign(PART,require('./scen14')(SC,HOOK,{byName,slain,side,board,exitModel,enter}));Object.assign(PART,require('./scen15')(SC,HOOK,{byName,slain,side,board,exitModel,enter}));Object.assign(PART,require('./scen16')(SC,HOOK,{byName,slain,side,board,exitModel,enter}));Object.assign(PART,require('./scen16app')(SC,HOOK,{byName,slain,side,board,exitModel,enter}));Object.assign(PART,require('./scen17')(SC,HOOK,{byName,slain,side,board,exitModel,enter}));Object.assign(PART,require('./scenold'));   // [02-p219-239][10-p138-152] listas impresas de los escenarios sueltos del libro base y de El Hobbit
PART.deepingWall={good:['Aragorn - Strider with armour','Legolas Greenleaf with armour','Gimli, son of Gl\u00f3in','Haldir with heavy armour and Elf bow','12 Galadhrim Warriors: 4 with no additional equipment, 4 with spear, 4 with Elf bow','12 Warriors of Rohan: 4 with shield, 4 with throwing spear & shield, 4 with bow'],
  evil:['3 Uruk-hai Captains with shield','8 Uruk-hai Berserkers','20 Uruk-hai Warriors: 10 with shield, 10 with pike']};   // [02-p229] PARTICIPANTS impresos (el Capit\u00e1n Uruk-hai ya lleva armadura pesada de serie: 'heavy armour & shield' = con escudo) (el libro de la campa\u00f1a de Rohan [15] y la Fantasy Fellowship lo reutilizan)
function setup(id,S){const h=HOOK[id];S.scenarioHooks=h||null;S.scenarioId=S.scenarioId||id;if(h&&h.setup)h.setup(S);if(S.campaign){if(S.campaign.kind==='journey')require('./campaign17').install(S,id);else if(S.campaign.kind==='fantasy')require('./fantasy').install(S,id);else if(S.campaign.kind==='rohan')require('./campaign15').install(S,id);else if(S.campaign.kind==='north')require('./campaign16').install(S,id);else require('./campaign14').install(S,id)}const sc=SC[id];if(sc&&sc.turns)S.turnLimit=sc.turns}   // la campaña «Gondor at War» [14-p68-73] se aplica tras el setup propio del escenario
// Enlaza los escenarios del libro con el motor (matched.SC['book:id']): fin de turno, PV, hooks de Movimiento
function register(){const M=require('./matched');
  for(const id of Object.keys(SC)){M.SC['book:'+id]={name:SC[id].name,
    turnEnd:S=>{const r=require('./campaign16').fixDraw(S,id,SC[id].evaluate(S,'turnEnd'));if(r){S.bookResult=r;return true}return false},
    vp:S=>{const r=S.bookResult||require('./campaign16').fixDraw(S,id,SC[id].evaluate(S,'turnEnd')||SC[id].evaluate(S,'final'));if(r&&r.vp)return r.vp;return r&&r.winner==='good'?{good:1,evil:0}:r&&r.winner==='evil'?{good:0,evil:1}:{good:0,evil:0}},
    afterMove:(S,side)=>{const h=HOOK[id];if(h&&h.afterMove)h.afterMove(S,side)}}}}
register();
function evaluate(id,S,when){const sc=SC[id];if(!sc)throw new Error('Escenario desconocido: '+id);return sc.evaluate(S,when||'turnEnd')}
module.exports={PART,SC,HOOK,evaluate,exitModel,enter,setup,register};
