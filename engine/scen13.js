'use strict';
// Escenarios del libro 13 «The Scouring of the Shire» (Defensa de la Comarca), pp.10-41. Cada uno cita su página [13-pNN].
// install(SC,HOOK,H): H = ayudantes de scenarios.js. PART = participantes tal como los imprime el libro (el oráculo los compara con el texto).
const G=require('./geom');
module.exports=function install(SC,HOOK,H){
const {byName,slain,side,board,exitModel}=H;
const D6=S=>S.rng.d6();
const PART={};
const startOf=(S,s)=>S.start&&S.start[s]!=null?S.start[s]:side(S,s).length;
const cnt=(S,s)=>side(S,s).filter(m=>m.alive).length;
const casualties=(S,s)=>side(S,s).filter(m=>slain(m)).length;
// ---- Captura: un Hobbit atado (At 'em Lads!/Put 'em in Chains) cuenta como Objeto Pesado y puede llevarse fuera del tablero ----
const OB=()=>require('./game').OB;
const CAP={
  afterAction(S,m){const ob=OB();
    for(const h of S.models){if(h.alive&&h.paralysed&&(h.kw||[]).includes('Hobbit')&&!h.koObj&&h.capturable!==false){h.koObj={id:'ko'+h.id,pos:{x:h.pos.x,y:h.pos.y},heavy:true,holder:null,model:h,ko:true}}}
    if(m.alive&&!m.paralysed&&m.side==='evil'&&!m.carrying){for(const h of S.models){if(h.alive&&h.koObj&&!h.koObj.holder&&h.side!==m.side&&ob.canPick(S,m,h.koObj)&&S.decide('pickUp',{model:m,S},[true,false])){ob.pickUp(S,m,h.koObj);break}}}
    for(const c of S.models){if(c.carrying&&c.carrying.ko&&c.alive)c.carrying.model.pos={x:c.pos.x,y:c.pos.y}}},
  exitEdges(S,m){if(m.carrying&&m.carrying.ko)return['N','S','E','W'];return null},
  exit(S,m,a){const o=m.carrying;if(o&&o.ko){S.captured=S.captured||new Set();S.captured.add(o.model.id);o.model.alive=false;o.model.exited=true;o.model.exitEdge=a.edge;o.model.carriedOff=true;m.carrying=null;o.holder=null;S.emit({e:'captured',id:o.model.id,edge:a.edge},'13-captura');return true}return false}};
const isName=(re)=>m=>re.test(m.name);
const get=(S,re)=>byName(S,re)[0];

// 1. Skirmish in Bree [13-p10-11]
PART.skirmishBree={good:['8 Bree Villagers','4 Hobbit Militia'],evil:['Bill Ferny','4 Ruffians','2 Ruffians with whip','3 Ruffians with bow']};
SC.skirmishBree={name:'Escaramuza en Bree',board:{w:48,h:48},
  evaluate(S,when){if(when==='immediate')return null;
    const bill=get(S,/^Bill Ferny/i),goodDone=!!bill&&slain(bill)||(!!bill&&!bill.alive&&!bill.exited);
    const lim=startOf(S,'good')*0.25,evilDone=cnt(S,'good')<=lim+1e-9;
    const caused=(bill&&bill.kills)||0;
    if(goodDone&&evilDone&&caused>=2)return{winner:'draw',why:'Ambos cumplen su objetivo en el mismo turno'};
    if(goodDone)return{winner:'good',why:'Bill Ferny abatido'};
    if(evilDone)return caused>=2?{winner:'evil',why:'El Bien reducido al 25%'}:{winner:'draw',why:'El Bien al 25% pero Bill Ferny no causó dos bajas'};   // Bill Ferny's Revenge
    return null}};
HOOK.skirmishBree={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length}},
  onDeath(S,m,by){if(by&&/^Bill Ferny/i.test(by.name)&&m.side==='good')by.kills=(by.kills||0)+1}};

// 2. The Ruffians Arrive [13-p12-13]
PART.ruffiansArrive={good:['Holfoot Bracegirdle, Shirriff-leader','Robin Smallburrow, Hobbit Shirriff','8 Hobbit Shirriffs','4 Hobbit Militia'],evil:['Bill Ferny','Lotho Sackville-Baggins','6 Ruffians','2 Ruffians with whip','4 Ruffians with bow']};
SC.ruffiansArrive={name:'Llegan los Rufianes',board:{w:48,h:48},turns:12,
  evaluate(S,when){const hf=get(S,/^Holfoot/i),rb=get(S,/^Robin Smallburrow/i);
    if((hf&&slain(hf))||(rb&&slain(rb)))return{winner:'draw',why:'Holfoot o Robin abatido'};
    const out=m=>!!m&&m.exited&&m.exitEdge==='W'&&m.carriedOff;
    if(out(hf)&&out(rb))return{winner:'evil',why:'Holfoot y Robin capturados y sacados por el oeste'};
    if(when==='final')return{winner:'good',why:'Pasan 12 turnos sin que lo logren'};return null}};
HOOK.ruffiansArrive=Object.assign({},CAP,{
  exitEdges(S,m){return m.carrying&&m.carrying.ko?['W']:null},
  cannotSwim:m=>(m.kw||[]).includes('Hobbit')});

// 3. Maggot's Farm [13-p14-15]
PART.maggotsFarm={good:['Farmer Maggot with Grip, Fang and Wolf'],evil:['2 Ruffians','1 Ruffian with whip','3 Ruffians with bow']};
SC.maggotsFarm={name:'La granja de Maggot',board:{w:48,h:48},
  evaluate(S,when){const out=side(S,'evil').filter(m=>m.exited&&m.exitEdge==='W').length;
    if(out>=4)return{winner:'evil',why:'Cuatro Rufianes salieron por el oeste'};
    if(S.alarmMaggot&&when!=='immediate'){}
    const evAlive=side(S,'evil').some(m=>m.alive||m.reserve);
    if(!evAlive&&out<3)return{winner:'good',why:'Impiden el objetivo del Malvado'};
    if(!evAlive&&out===3)return{winner:'draw',why:'Tres Rufianes salieron'};
    if(when==='final')return out===3?{winner:'draw',why:'Tres Rufianes salieron'}:{winner:'good',why:'Menos de tres Rufianes salieron'};return null}};
HOOK.maggotsFarm={
  setup(S){for(const m of S.models){if(/Maggot's Dogs|^(Grip|Fang|Wolf)/i.test(m.name)){m.sentry=true;m.sr=m.sr||{};m.sr.Terror=true}}   // Sentries; Terror
    const f=get(S,/^Farmer Maggot/i);if(f&&f.alive){f.alive=false;f.reserve=true;f.exited=false}
    for(const m of S.models.filter(x=>x.side==='evil')){m.alive=false;m.reserve=true;m.exited=false}S.sentryRange=6},   // Los Rufianes entran por el borde este en el primer Movimiento del Malvado
  shootNeed(S,m,t){return 6},                                     // A Stormy Night: los disparos solo impactan con 6
  moveStart(S,sd){if(sd==='evil'&&S.turn===1)for(const m of S.models.filter(x=>x.side==='evil'&&x.reserve)){m.reserve=false;H.enter(S,m,'E')}
    if(sd!=='good'||!S.alarm)return;const f=S.models.find(x=>x.reserve&&/^Farmer Maggot/i.test(x.name));if(!f)return;
    const r=D6(S);S.emit({e:'reinforceRoll',why:'Farmer Maggot oye a sus perros',id:f.id,dice:r,need:5},'13-p15');if(r>=5){f.reserve=false;H.enter(S,f,'W')}}};

// 4. The Old Mill [13-p16-17]
PART.oldMill={good:['12 Hobbit Militia'],evil:['Ted Sandyman','8 Ruffians','4 Ruffians with whip']};
SC.oldMill={name:'El Viejo Molino',board:{w:48,h:48},
  evaluate(S,when){if(when==='immediate')return null;
    const evilDone=!!S.millOpen,goodDone=cnt(S,'evil')<=startOf(S,'evil')*0.25+1e-9;
    if(evilDone&&goodDone)return{winner:'draw',why:'Ambos cumplen su objetivo en el mismo turno'};
    if(evilDone)return{winner:'evil',why:'Las puertas del Molino se abrieron'};
    if(goodDone)return{winner:'good',why:'El Malvado reducido al 25%'};return null}};
HOOK.oldMill={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};S.doors={D:7,wounds:2,left:2,trapped:true,pos:{x:0,y:board(S).h/2},r:1.5}},   // puertas: Defensa 7, 2 Heridas, siempre trampeadas
  woundPlus(S,a,t){return(/^Ted Sandyman/i.test(t.name)&&(a.kw||[]).includes('Hobbit')&&a.name&&/Militia/i.test(a.name))?1:0},   // Hobbit Militia +1 para herir a Ted
  endPhase(S){const ted=get(S,/^Ted Sandyman/i);const d=S.doors;if(!ted||!ted.alive||!d||S.millOpen)return;
    if(G.dist(ted.pos,d.pos)<=ted.r+d.r+0.02&&ted.fightTurn!==S.turn){S.millOpen=true;S.emit({e:'millOpen',by:ted.id},'13-p17')}}};

// 5. The Mayor's Arrest [13-p18-19]
PART.mayorsArrest={good:['Will Whitfoot, Mayor of Hobbiton','12 Hobbit Militia'],evil:['Sid Briarthorn, Ruffian Chief','6 Ruffians','2 Ruffians with whip','4 Ruffians with bow']};
SC.mayorsArrest={name:'La detención del Alcalde',board:{w:48,h:48},
  evaluate(S,when){const w=get(S,/^Will Whitfoot/i);if(!w)return null;
    if(slain(w))return{winner:'draw',why:'Will Whitfoot fue abatido'};
    if(w.exited){if(w.carriedOff)return{winner:'evil',why:'Will Whitfoot sacado del tablero'};if(w.exitEdge==='S')return{winner:'good',why:'Will Whitfoot escapó por el sur'};return{winner:'draw',why:'Will salió por otro borde'}}
    return null}};
HOOK.mayorsArrest=Object.assign({},CAP,{
  cannotMove(S,m){return S.turn===1&&/^Will Whitfoot/i.test(m.name)},        // Ambush!
  exitEdges(S,m){if(m.carrying&&m.carrying.ko)return['N','S','E','W'];if(/^Will Whitfoot/i.test(m.name)&&m.side==='good')return['S'];return null}});

// 6. The Death of Lotho [13-p20-21]
PART.deathLotho={good:['Lotho Sackville-Baggins','8 Hobbit Militia'],evil:['Worm','6 Ruffians','3 Ruffians with whip']};
SC.deathLotho={name:'La muerte de Lotho',board:{w:48,h:48},
  evaluate(S,when){const l=get(S,/^Lotho/i),w=get(S,/^Worm/i);if(!l)return null;
    if(slain(l)){const by=l.slainBy;return by&&/^Worm/i.test(by)?{winner:'evil',why:'Worm abatió a Lotho'}:{winner:'draw',why:'Lotho abatido por otro'}}
    if(l.exited)return{winner:'good',why:'Lotho escapó del tablero'};return null}};
function reveal(S,w,mk,lo,why){const b=board(S);S.objectives.forEach(o=>{if(o.wormMk)o.removed=true});
  // Worm sustituye al marcador: en contacto con Lotho, en el hueco libre más cercano al marcador
  let best=null,bd=1e9;for(let k=0;k<72;k++){const a=k*Math.PI/36,R=lo.r+w.r;const p={x:lo.pos.x+Math.cos(a)*R,y:lo.pos.y+Math.sin(a)*R};
    if(p.x<w.r||p.y<w.r||p.x>b.w-w.r||p.y>b.h-w.r)continue;if(!S.models.every(o=>o===w||!o.alive||!o.pos||o.objectModel||G.dist(o.pos,p)>=o.r+w.r-0.02))continue;
    const dd=G.dist(p,mk);if(dd<bd){bd=dd;best=p}}
  w.wormHidden=false;w.reserve=false;w.alive=true;w.wounds=w.P0.W;w.pos=best||{x:lo.pos.x+lo.r+w.r,y:lo.pos.y};w.noCharge=true;w.moved=0;w.moveAllow=0;if(!S.models.includes(w))S.models.push(w);
  S.emit({e:'wormReveal',id:w.id,why},'13-p21')}
HOOK.deathLotho={
  // [13-p21] «Worm no se despliega como de costumbre»: 4 marcadores de 25 mm, uno en el centro de cada borde. No se pueden Cargar ni disparar, no bloquean movimiento ni LdV,
  // mueven 6", sin Zona de Control, atraviesan modelos y ZC. Solo pueden Cargar a Lotho: tirada D6, 1-4 no era Worm (se retira), 5+ es Worm (sustituye y se retiran los demás);
  // si los tres primeros no lo eran, el último se sustituye por Worm.
  setup(S){const w=get(S,/^Worm/i);if(w){w.alive=false;w.reserve=true;w.wormHidden=true}
    const b=board(S),r=0.49,W=b.w,H=b.h;S.wormFails=0;S.objectives=[[W/2,r],[W/2,H-r],[r,H/2],[W-r,H/2]].map(([x,y],i)=>({x,y,label:'¿Worm? '+(i+1),wormMk:true,owner:'evil'}))},
  afterMove(S,sd){if(sd!=='evil')return;const w=get(S,/^Worm/i);if(!w||!w.wormHidden)return;const lo=get(S,/^Lotho/i);const b=board(S),r=0.49;
    for(const mk of S.objectives.filter(o=>o.wormMk&&!o.removed)){if(!w.wormHidden)break;if(!lo||!lo.alive||lo.exited)break;
      const L=G.dist(mk,lo.pos),reach=lo.r+r;const dirs=[];
      if(L-reach<=6+1e-9)dirs.push({kind:'cargar',objetivo:lo.name,dest:{x:lo.pos.x+(mk.x-lo.pos.x)/(L||1)*reach,y:lo.pos.y+(mk.y-lo.pos.y)/(L||1)*reach},charge:true});
      else dirs.push({kind:'avanzar',acción:'hacia '+lo.name,dest:{x:mk.x+(lo.pos.x-mk.x)/L*6,y:mk.y+(lo.pos.y-mk.y)/L*6}});
      for(let k=0;k<8;k++){const a=k*Math.PI/4;dirs.push({kind:'mover',rumbo:['E','NE','N','NO','O','SO','S','SE'][k],dest:{x:mk.x+Math.cos(a)*6,y:mk.y+Math.sin(a)*6}})}
      dirs.push({kind:'quieto',dest:{x:mk.x,y:mk.y}});
      for(const o of dirs)o.dest={x:Math.min(b.w-r,Math.max(r,o.dest.x)),y:Math.min(b.h-r,Math.max(r,o.dest.y))};
      const act=S.decide('wormMarker',{S,marker:mk,lotho:lo},dirs);if(!act)continue;mk.x=act.dest.x;mk.y=act.dest.y;
      if(!act.charge)continue;
      const dice=D6(S);S.emit({e:'wormMarkerCharge',dice,need:5,marker:mk.label},'13-p21');
      if(dice>=5){reveal(S,w,mk,lo,'sacó 5+')}
      else{mk.removed=true;S.wormFails++;if(S.wormFails>=3){const last=S.objectives.find(o=>o.wormMk&&!o.removed);if(last){const L2=G.dist(last,lo.pos);reveal(S,w,last,lo,'los tres primeros no eran Worm: Lotho lo ha visto')}}}}},
  onDeath(S,m,by){if(/^Lotho/i.test(m.name))m.slainBy=by?by.name:'?'},
  mustCharge(S,m){return m.side==='good'&&/Hobbit Militia/i.test(m.name)}};   // Protect the Boss!

// 7. The Burning of Woody End [13-p22-23]
PART.woodyEnd={good:['Baldo Tulpenny','12 Hobbit Militia','8 Hobbit Archers'],evil:['Rowan Thistlewood, Ruffian Enforcer','12 Ruffians','6 Ruffians with whip','6 Ruffians with bow']};
SC.woodyEnd={name:'El incendio de Woody End',board:{w:48,h:48},turns:10,
  evaluate(S,when){if(when!=='final')return null;const hs=S.holes||[],n=hs.filter(h=>h.alight||h.consumed).length;
    return n>=hs.length&&hs.length?{winner:'evil',why:'Todas las casas-agujero arden'}:n<=3?{winner:'good',why:'Tres o menos arden'}:{winner:'draw',why:'Cuatro casas-agujero arden'}}};
HOOK.woodyEnd={
  setup(S){S.holes=S.holes||[]},
  endPhase(S){for(const m of S.models.filter(x=>x.alive&&x.side==='evil'&&/Ruffian/i.test(x.name)&&x.shotTurn!==S.turn&&x.fightTurn!==S.turn)){   // Torching: Rufián en contacto con una casa-agujero, sin disparar ni combatir
      for(const h of S.holes||[]){if(h.alight||h.consumed)continue;if(G.dist(m.pos,h.pos)<=m.r+(h.r||1.5)+0.02){const r=D6(S);S.emit({e:'torch',id:m.id,dice:r},'13-p23');if(r>=5)h.alight=true;break}}}
    },
  afterMove(S,sd){if(sd!=='good')return;for(const h of S.holes||[]){if(!h.alight||h.consumed)continue;   // Put the Fires Out!
      for(const m of S.models.filter(x=>x.alive&&x.side==='good'&&!x.engaged)){if(G.dist(m.pos,h.pos)<=m.r+(h.r||1.5)+0.02&&S.decide('putOut',{model:m,S},[true,false])){const r=D6(S);S.emit({e:'putOut',id:m.id,dice:r},'13-p23');m.noShootTurn=S.turn+1;
          if(r===6)h.alight=false;else if(r===1){h.consumed=true;h.alight=true}break}}}
    for(const h of S.holes||[]){if(!h.consumed)continue;for(const m of S.models.filter(x=>x.alive&&G.dist(x.pos,h.pos)<=(h.r||1.5)))require('./game').hit3T(S,m,3)}}};   // consumido: Fuerza 3 al terminar cada Movimiento

// 8. Uprooting of Bagshot Row [13-p24-25]
PART.bagshotRow={good:['Hamfast Gaffer Gamgee','12 Hobbit Militia'],evil:['Bill Ferny','6 Ruffians','2 Ruffians with whip','4 Ruffians with bow']};
SC.bagshotRow={name:'Desarraigo de Bagshot Row',board:{w:48,h:48},
  evaluate(S,when){if(when==='immediate')return null;const bill=get(S,/^Bill Ferny/i);
    const goodDone=!!bill&&!bill.alive&&!bill.exited,evilDone=cnt(S,'good')<=startOf(S,'good')*0.25+1e-9;
    if(goodDone&&evilDone)return{winner:'draw',why:'Ambos objetivos en el mismo turno'};
    if(goodDone)return{winner:'good',why:'Bill Ferny abatido'};if(evilDone)return{winner:'evil',why:'El Bien al 25%'};return null}};
HOOK.bagshotRow={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length}},
  fightBonus(S,m){const g=/^Hamfast/i.test(m.name);if(!g)return 0;const bill=get(S,/^Bill Ferny/i);return bill&&bill.alive&&G.dist(m.pos,bill.pos)<=m.r+bill.r+0.05?1:0},   // The Gaffer: +1 Pelea contra Bill
  woundReroll(S,m,t){return/^Hamfast/i.test(m.name)&&t&&/^Bill Ferny/i.test(t.name)},
  mustCharge(S,m){return(m.side==='good'&&(m.kw||[]).includes('Hobbit'))||/^Bill Ferny/i.test(m.name)}};   // For the Shire!; Bill siempre carga

// 9. Arrest of Folco Boffin [13-p26-27]
PART.folcoArrest={good:['Folco Boffin','8 Hobbit Militia'],evil:['Holfoot Bracegirdle, Shirriff-leader','Robin Smallburrow, Hobbit Shirriff','12 Hobbit Shirriffs']};
SC.folcoArrest={name:'Arresto de Folco Boffin',board:{w:48,h:48},
  evaluate(S,when){const f=get(S,/^Folco/i);if(!f)return null;
    if(f.exited){if(f.carriedOff&&f.exitEdge==='W')return{winner:'evil',why:'Folco arrestado y sacado por el oeste'};if(!f.carriedOff&&f.exitEdge==='W')return{winner:'good',why:'Folco salió por el oeste por su cuenta'};return{winner:'draw',why:'Folco salió por otro borde'}}
    return null}};
HOOK.folcoArrest=Object.assign({},CAP,{
  replaceStrikes(S,winners,losers){const used=new Set();   // The Shirriffs: el vencedor 'Malvado' no golpea; D6, 4+ arresta
    for(const w of winners){if(!w.alive||w.side!=='evil')continue;const tg=losers.filter(l=>l.alive&&l.side==='good'&&!l.paralysed);if(!tg.length)continue;
      const t=tg.length>1?S.decide('strikeTarget',{model:w,S},tg):tg[0];used.add(w);const r=D6(S);S.emit({e:'arrestRoll',id:w.id,target:t.id,dice:r,need:4},'13-p27');
      if(r>=4){let ok=true;if(/^Folco/i.test(t.name)&&t.fate>0){t.fate--;const q=D6(S);S.emit({e:'arrestResist',id:t.id,dice:q,need:4},'13-p27');if(q>=4)ok=false}   // Folco gasta Destino: 4+ no es arrestado
        if(ok){t.paralysed=true;t.prone=true;t.arrested=true}}}
    return used},
  noThrowStones:true,
  exitEdges(S,m){if(/^Folco/i.test(m.name)&&m.side==='good')return['W'];if(m.carrying&&m.carrying.ko)return['W'];return null}});

const TR=()=>require('./traps');
const enterM=(S,m,edge,pt)=>{m.wounds=m.P0.W;m.prone=false;m.fled=false;m.alive=true;m.exited=false;m.reserve=false;H.enter(S,m,edge,pt)};
const SUPPLY=()=>({id:'supply',light:true,supply:true,holder:null});
// 10. The Old Storehouse [13-p28-29]
PART.oldStorehouse={good:['Baldo Tulpenny','Fredegar Bolger','4 Tookish Hunters','8 Hobbit Militia'],evil:['Rowan Thistlewood, Ruffian Enforcer','6 Ruffians','2 Ruffians with whip','4 Ruffians with bow']};
SC.oldStorehouse={name:'El Viejo Almacén',board:{w:48,h:48},
  evaluate(S,when){if(when==='immediate')return null;const gd=(S.supplyOut||0)>=4,ev=cnt(S,'good')<=startOf(S,'good')*0.5+1e-9;
    if(gd&&ev)return{winner:'draw',why:'Ambos objetivos en el mismo turno'};if(gd)return{winner:'good',why:'Cuatro Suministros fuera del tablero'};if(ev)return{winner:'evil',why:'El Bien al 50%'};return null}};
HOOK.oldStorehouse={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};S.darkNight=true;S.isLit=()=>false;S.noBurn=true;S.supplyOut=0;   // Ill Met by Moonlight: 12" y +1 para herir al disparar
    S.store={x:board(S).w/2,y:board(S).h/2,r:3};for(const m of S.models)if(m.side==='evil'&&!m.hero)m.sentry=true;   // On Guard: todos los Rufianes son Centinelas (Rowan no: es Héroe)
    for(const m of S.models)if(m.side==='evil')m.sentry=true},
  endPhase(S){const st=S.store;if(!st)return;for(const m of S.models){if(m.alive&&m.side==='good'&&(m.kw||[]).includes('Hobbit')&&!m.carrying&&!m.paralysed&&G.dist(m.pos,st)<=m.r+st.r+0.02){const o=SUPPLY();o.holder=m;m.carrying=o;S.emit({e:'supplyGained',id:m.id},'13-p29')}}},   // Thieves in the Night
  finalWound(S,m,by,why){if(m.side!=='evil'||!/Ruffian/i.test(m.name)||m.wounds>0)return false;if(!by||!(by.kw||[]).includes('Hobbit')||why!=='combate')return false;   // inconsciente: Paralizado
    m.wounds=1;m.paralysed=true;m.prone=true;m.knockedOut=true;S.emit({e:'knockedOut',id:m.id},'13-p29');return true},
  exitEdges(S,m){if(m.carrying&&m.carrying.supply)return['N','S','E','W'];return null},
  exit(S,m,a){if(!(m.carrying&&m.carrying.supply))return false;S.supplyOut=(S.supplyOut||0)+1;m.carrying=null;m.alive=false;m.exited=true;m.exitEdge=a.edge;S.emit({e:'supplyOut',id:m.id,n:S.supplyOut},'13-p29');return true}};

// 11. The Bounders Strike Back [13-p30-31]
PART.bounders={good:['5 Tookish Hunters'],evil:['6 Ruffians','2 Ruffians with whip','4 Ruffians with bow']};
SC.bounders={name:'Los Bounders contraatacan',board:{w:48,h:48},
  evaluate(S,when){const ev=side(S,'evil'),out=ev.filter(m=>m.exited&&m.exitEdge==='W').length;if(out>=5)return{winner:'evil',why:'Cinco Rufianes salieron por el oeste'};
    const posible=out+ev.filter(m=>m.alive&&!m.exited).length;if(posible<5)return{winner:'good',why:'Ya es imposible que el Malvado logre su objetivo'};return null}};
HOOK.bounders={};

// 12. Brockenborings [13-p32-33]
PART.brockenborings={good:['Lobelia Sackville-Baggins','Fredegar Bolger','8 Hobbit Militia'],evil:['Bill Ferny','6 Ruffians','2 Ruffians with whip','4 Ruffians with bow']};
SC.brockenborings={name:'Brockenborings',board:{w:48,h:48},
  evaluate(S,when){const l=get(S,/^Lobelia/i),f=get(S,/^Fredegar/i);if(!l||!f)return null;if(slain(l)||slain(f))return{winner:'draw',why:'Lobelia o Fatty abatidos'};
    if(!(l.exited&&f.exited))return null;const cl=!!l.carriedOff,cf=!!f.carriedOff;
    if(!cl&&!cf)return{winner:'good',why:'Ambos escaparon'};if(cl&&cf)return{winner:'evil',why:'Ambos capturados y sacados'};return{winner:'draw',why:'Uno escapó y el otro fue capturado'}}};
HOOK.brockenborings=Object.assign({},CAP,{
  exitEdges(S,m){if(m.carrying&&m.carrying.ko)return['N','S','E','W'];if(m.side==='good'&&/^(Lobelia|Fredegar)/i.test(m.name))return['N','S','E','W'];return null}});

// 13. The Lockholes [13-p34-35]
PART.lockholes={good:['Paladin Took','Baldo Tulpenny','Lobelia Sackville-Baggins','Fredegar Bolger','12 Hobbit Militia','4 Hobbit Archers'],evil:['Rowan Thistlewood, Ruffian Enforcer','6 Ruffians','2 Ruffians with whip','4 Ruffians with bow']};
SC.lockholes={name:'Las Madrigueras-prisión',board:{w:48,h:48},
  evaluate(S,when){const n=S.models.filter(m=>m.prisoner&&m.exited&&['E','W','S'].includes(m.exitEdge)).length;if(n>=4)return{winner:'good',why:'Cuatro prisioneros escaparon'};return when==='final'?{winner:'evil',why:'Impiden la fuga'}:null}};
HOOK.lockholes={
  setup(S){const W=board(S).w,Hh=board(S).h;S.lockhole={x:W/2,y:Hh-6,r:3,door:{x:W/2,y:Hh-6-3}};S.noTraps=true;S.noBurn=true;
    // los prisioneros (Lobelia, Fredegar y 4 Milicias) están dentro; los 6 Rufianes restantes llegan después
    const pr=[...S.models.filter(m=>/^(Lobelia|Fredegar)/i.test(m.name)),...S.models.filter(m=>m.side==='good'&&/Hobbit Militia/i.test(m.name)).slice(8,12)];
    for(const m of pr){m.prisoner=true;m.alive=false;m.reserve=true}
    const ruf=S.models.filter(m=>m.side==='evil'&&!m.hero);const later=[...ruf.filter(m=>m.missile||/bow/i.test(m.missile||'')).slice(2),...ruf.filter(m=>!m.missile)].slice(0,0);
    S.lhLater=ruf.slice(6);for(const m of S.lhLater){m.alive=false;m.reserve=true;m.later=true}},
  afterMove(S,sd){if(sd!=='evil')return;for(const m of S.models.filter(x=>x.later&&x.reserve)){const r=D6(S);S.emit({e:'reinforceRoll',why:'Refuerzos',id:m.id,dice:r,need:4},'13-p35');
      if(r>=4){const q=D6(S);const edge=q<=2?'W':q<=4?'S':'E';m.later=false;enterM(S,m,edge)}}},
  endPhase(S){const L=S.lockhole;if(!L)return;const pris=S.models.filter(m=>m.prisoner&&m.reserve&&!m.exited);if(!pris.length)return;
    const freers=S.models.filter(m=>m.alive&&m.side==='good'&&!m.prisoner&&m.shotTurn!==S.turn&&m.fightTurn!==S.turn&&G.dist(m.pos,L.door)<=m.r+0.6);
    if(!freers.length)return;const r=D6(S);let pick;if(r>pris.length)pick=pris.length>1?S.decide('freePrisoner',{S},pris):pris[0];else pick=pris[r-1];
    S.emit({e:'prisonerFreed',id:pick.id,dice:r,of:pris.length},'13-p35');pick.reserve=false;pick.alive=true;pick.freed=true;pick.freedTurn=S.turn;pick.wounds=pick.P0.W;pick.pos={x:L.door.x,y:L.door.y-pick.r-0.05};pick.moved=pick.moveAllow=0;pick.noActiveTurn=S.turn},
  moveStart(S,sd){if(sd!=='good')return;for(const m of S.models.filter(x=>x.alive&&x.freed&&x.prisoner&&!x.exited&&x.freedTurn<S.turn)){const r=D6(S);S.emit({e:'weakRoll',id:m.id,dice:r},'13-p35');   // Weary and Half-starved
      if(r===1){m.prone=true;m.moved=m.moveAllow=Math.max(m.moved||0,m.moveAllow||0)}}},
  noCharge(S,m){return!!m.prisoner&&!!m.freed},
  noThrow(S,m){return!!m.prisoner&&!!m.freed}};

// 14. Attack on Tuckborough [13-p36-37]
PART.tuckborough={good:['Paladin Took','Baldo Tulpenny','12 Hobbit Militia','4 Hobbit Archers'],evil:['Sid Briarthorn, Ruffian Chief','7 Ruffians','3 Ruffians with whip','5 Ruffians with bow']};
const cas=(S,s)=>side(S,s).filter(m=>!m.alive&&!m.exited&&!m.reserve).length;
SC.tuckborough={name:'Ataque a Tuckborough',board:{w:48,h:48},
  evaluate(S,when){if(!S.t14End&&when!=='final')return null;const o=S.objectives||[];let g=0,e=0;
    for(const ob of S.t14obj||[]){const near=sd=>S.models.filter(m=>m.alive&&m.side===sd&&G.dist(m.pos,ob)<=3+m.r*0).length;const a=near('good'),b=near('evil');if(a>b)g++;else if(b>a)e++}
    if(!S.t14End)return null;return g>e?{winner:'good',why:`Bien controla ${g} objetivos contra ${e}`}:e>g?{winner:'evil',why:`Malvado controla ${e} objetivos contra ${g}`}:{winner:'draw',why:'Mismos objetivos controlados'}}};
HOOK.tuckborough={
  setup(S){const W=board(S).w,Hh=board(S).h;S.t14obj=[-2,-1,0,1,2].map(i=>({x:W/2+8*i,y:Hh/2}));S.t14Count=0},
  moveStart(S,sd){for(const m of S.models.filter(x=>x.side===sd&&!x.hero&&!x.alive&&!x.exited&&!x.reserve&&x.warrior!==false)){const r=D6(S);S.emit({e:'reinforceRoll',why:'Refuerzos',id:m.id,dice:r,need:5},'13-p37');
      if(r>=5){const opts=['W','E',sd==='good'?'S':'N'];const edge=S.decide('reinforceEdge',{model:m,S},opts);enterM(S,m,edge)}}},
  endPhase(S){if(S.t14End)return;if(cas(S,'good')>=8||cas(S,'evil')>=8){S.t14Armed=true}
    if(S.t14Armed){const r=D6(S);S.emit({e:'tuckEndRoll',dice:r},'13-p37');if(r<=2)S.t14End=true}}};

// 15. Old Cotton's Farm [13-p38-39]
PART.cottonFarm={good:['Meriadoc, Captain of the Shire with shield','Frodo of the Nine Fingers','Samwise the Brave','Farmer Tolman Cotton','Hamfast ‘Gaffer’ Gamgee','6 Hobbit Militia','4 Hobbit Archers'],evil:['Rowan Thistlewood, Ruffian Enforcer','6 Ruffians','2 Ruffians with whip','4 Ruffians with bow']};
SC.cottonFarm={name:'La granja del Viejo Cotton',board:{w:48,h:48},
  evaluate(S,when){if(when==='immediate')return null;const heroesDead=side(S,'good').filter(m=>m.hero&&slain(m)).length;
    const ev=heroesDead>=4,gd=cnt(S,'evil')<=startOf(S,'evil')*0.25+1e-9;
    if(ev&&gd)return{winner:'draw',why:'Ambos objetivos en el mismo turno'};if(ev)return{winner:'evil',why:'Cuatro Héroes Hobbits abatidos'};if(gd)return{winner:'good',why:'El Malvado al 25%'};return null}};
HOOK.cottonFarm={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length}},
  mustCharge(S,m){return m.side==='good'&&(m.kw||[]).includes('Hobbit')},                 // Defend the Shire!
  fightRr1(S,m){return m.side==='evil'&&/Ruffian|Rowan/i.test(m.name)},                   // Let 'em have it!: repiten Heridas de 1 en la Fase de Combate
  banner(S,f,sd){const r=get(S,/^Rowan/i);if(!r||!r.alive||sd!=='evil'||f.side!=='evil'||!/Ruffian/i.test(f.name))return false;return(r.fightTurn===S.turn||H.engagedT&&H.engagedT(S,r))&&G.dist(f.pos,r.pos)<=6+1e-9?true:false}};

// 16. The Battle of Bywater [13-p40-41]
PART.bywater13={good:['Frodo of the Nine Fingers on pony','Samwise the Brave on pony','Meriadoc, Captain of the Shire with shield on pony','Peregrin, Captain of the Shire on pony','Farmer Tolman Cotton','Holfoot Bracegirdle, Shirriff-leader','Robin Smallburrow, Hobbit Shirriff','8 Battlin’ Brandybucks','8 Tookish Hunters','8 Hobbit Shirriffs'],evil:['Sharkey & Worm','Sid Briarthorn, Ruffian Chief','Bill Ferny','12 Ruffians','4 Ruffians with whip','8 Ruffians with bow']};
SC.bywater13={name:'La Batalla de Delagua (Libro de la Comarca)',board:{w:24,h:24},
  evaluate(S,when){const tr=['Frodo','Samwise','Meriadoc','Peregrin'].map(n=>get(S,new RegExp('^'+n,'i')));
    if(tr.every(m=>m&&slain(m)))return{winner:'evil',why:'Los cuatro Viajeros abatidos'};
    if(when!=='immediate'){const sh=get(S,/^Sharkey/i);if(sh&&slain(sh))return{winner:'good',why:'Sharkey abatido'}}return null}};
HOOK.bywater13={
  setup(S){for(const n of [/^Sharkey/i,/^Worm/i]){const m=get(S,n);if(m){m.alive=false;m.reserve=true;m.sharkeyPending=true}}
    for(const m of S.models.filter(x=>/^(Meriadoc|Peregrin)/i.test(x.name)))m.freeHA=true},   // Merry y Pippin: un Combate Heroico gratuito
  afterMove(S,sd){if(sd!=='evil')return;
    if(S.turn>=4){const sp=S.models.filter(m=>m.sharkeyPending&&m.reserve);if(sp.length){const r=D6(S);S.emit({e:'reinforceRoll',why:'Sharkey llega',dice:r,need:5},'13-p41');if(r>=5)for(const m of sp){m.sharkeyPending=false;enterM(S,m,'W')}}}
    for(const m of S.models.filter(x=>x.side==='evil'&&!x.hero&&!x.alive&&!x.exited&&!x.reserve&&/Ruffian/i.test(x.name))){const r=D6(S);S.emit({e:'reinforceRoll',why:'La turba de Rufianes',id:m.id,dice:r,need:6},'13-p41');if(r===6)enterM(S,m,'W')}}};

return PART};
// Despliegues (zonas del texto de «Starting Positions»)
module.exports.deploy=function(DEPLOY,D){const {E,within,any,G}=D;
  const seg=(a,b,d)=>({test:p=>{const vx=b.x-a.x,vy=b.y-a.y,L=vx*vx+vy*vy,t=L?Math.max(0,Math.min(1,((p.x-a.x)*vx+(p.y-a.y)*vy)/L)):0;return G.dist(p,{x:a.x+t*vx,y:a.y+t*vy})<=d}});
  const nm=re=>m=>re.test(m.name);
  DEPLOY.skirmishBree=(S,W,H)=>{S.pony={x:W/2,y:H/2};return[{side:'good',match:any,zone:within(S.pony,3)},{side:'evil',match:any,zone:{test:p=>p.x>=W-3&&Math.abs(p.y-H/2)<=12}}]};   // Posada en el centro; Malvados tocando el borde este lo más al centro posible
  DEPLOY.ruffiansArrive=(S,W,H)=>[{side:'good',match:nm(/^(Holfoot|Robin Smallburrow)/i),zone:within({x:W/2-3,y:H/2},2.5)},{side:'good',match:any,zone:{test:p=>p.x<=W/2-3}},{side:'evil',match:any,zone:{test:p=>p.x>=W/2+3}}];
  DEPLOY.maggotsFarm=(S,W,H)=>{S.scarecrow={x:12,y:H/2};return[{side:'good',match:m=>/Grip|Fang|Wolf|Dogs/i.test(m.name),zone:within(S.scarecrow,6)}]};   // Maggot y los Rufianes entran después
  DEPLOY.oldMill=(S,W,H)=>[{side:'good',match:any,zone:within({x:0,y:H/2},6)},{side:'evil',match:any,zone:E.E(W,H,6)}];
  DEPLOY.mayorsArrest=(S,W,H)=>{const c={x:W/2,y:H/2};const sid=m=>/^Sid/i.test(m.name);let k=0;const ev=S.models.filter(m=>m.side==='evil'&&!sid(m));const per=Math.ceil(ev.length/3);const grp=new Map();ev.forEach((m,i)=>grp.set(m.id,Math.floor(i/per)));
    const cen=[{x:W/2,y:0},{x:W,y:H/2},{x:0,y:H/2}];
    return[{side:'good',match:nm(/^Will/i),zone:within(c,0.6)},{side:'good',match:any,zone:within(c,3+1)},{side:'evil',match:sid,zone:within({x:W/2,y:0},2)},{side:'evil',match:any,zone:(S2,m)=>within(cen[grp.get(m.id)||0],3)}]};
  DEPLOY.deathLotho=(S,W,H)=>{const c={x:W/2,y:H/2};return[{side:'good',match:nm(/^Lotho/i),zone:within(c,0.6)},{side:'good',match:any,zone:within(c,4)},
    {side:'evil',match:m=>!/Worm/i.test(m.name),zone:{test:p=>S.models.every(o=>!o.alive||o.side!=='good'||!o.deployed||G.dist(o.pos,p)>=6+o.r)}}]};
  DEPLOY.woodyEnd=(S,W,H)=>{const P=[{x:W/2,y:H/2},{x:W*0.25,y:H*0.25},{x:W*0.75,y:H*0.25},{x:W*0.25,y:H*0.75},{x:W*0.75,y:H*0.75}];S.holes=P.map((pos,i)=>({id:i,pos,r:1.5,alight:false,consumed:false}));
    const gd=S.models.filter(m=>m.side==='good');const idx=new Map();gd.forEach((m,i)=>idx.set(m.id,i%5));
    return[{side:'good',match:any,zone:(S2,m)=>within(P[idx.get(m.id)||0],2+1.5)},{side:'evil',match:any,zone:{test:p=>p.x<=3||p.y<=3||p.x>=W-3||p.y>=H-3}}]};
  DEPLOY.bagshotRow=(S,W,H)=>[{side:'evil',match:any,zone:seg({x:0,y:H/2},{x:6,y:H/2},3)},{side:'good',match:any,zone:E.E(W,H,6)}];
  DEPLOY.folcoArrest=(S,W,H)=>[{side:'good',match:any,zone:E.E(W,H,3)},{side:'evil',match:any,zone:E.W(W,H,3)}];
  const placeTraps=(S,owner,kinds,zone,avoid)=>{const T=require('./traps'),W=S.board.w,Hh=S.board.h;const cand=[];for(let x=3;x<W-2;x+=3)for(let y=3;y<Hh-2;y+=3)cand.push({x,y});
    for(const k of kinds){const ok=cand.filter(p=>zone(p)&&T.canPlace(S,owner,p,avoid));if(!ok.length)continue;const p=S.decide('trapPlace',{S,side:owner,kind:k},ok.slice(0,12));T.place(S,owner,k,p)}};
  DEPLOY.oldStorehouse=(S,W,H)=>{const st={x:W/2,y:H/2};S.store={x:st.x,y:st.y,r:3};const heroes=S.models.filter(m=>m.side==='good'&&m.hero);const half=new Map();S.models.filter(m=>m.side==='good').forEach((m,i)=>half.set(m.id,i%2));
    S.afterDeploy=()=>{const kinds=['Snare','Snare','Tripwire','Tripwire','Pitfall','Pitfall','Dummy','Dummy'];placeTraps(S,'good',kinds,p=>G.dist(p,st)>=6+3&&!S.models.some(m=>m.side==='evil'&&m.deployed&&G.dist(m.pos,p)<=3))};   // Baldo: no a menos de 6" del almacén
    return[{side:'evil',match:any,zone:within(st,5)},{side:'good',match:any,zone:(S2,m)=>half.get(m.id)?within({x:W,y:H},6):within({x:0,y:0},6)}]};   // NE y SO
  DEPLOY.bounders=(S,W,H)=>{S.afterDeploy=()=>placeTraps(S,'good',[].concat(...['Tripwire','Snare','Pitfall','Dummy'].map(k=>Array(5).fill(k))),p=>p.x<=W-12,null);return[{side:'evil',match:any,zone:E.E(W,H,12)},{side:'good',match:any,zone:E.W(W,H,12)}]};
  DEPLOY.brockenborings=(S,W,H)=>{const c={x:W/2,y:H/2};S.meeting={x:c.x,y:c.y,r:3};return[{side:'good',match:any,zone:{test:(p,r)=>G.dist(p,c)<=3+r+0.05}},{side:'evil',match:any,zone:{test:p=>S.models.every(o=>!o.alive||o.side!=='good'||!o.deployed||G.dist(o.pos,p)>=15)}}]};
  DEPLOY.lockholes=(S,W,H)=>{const L={x:W/2,y:H-6};return[{side:'evil',match:m=>/^Rowan/i.test(m.name),zone:within(L,6)},{side:'evil',match:any,zone:within(L,6)},{side:'good',match:m=>!m.prisoner,zone:E.S(W,H,12)}]};
  DEPLOY.tuckborough=(S,W,H)=>[{side:'good',match:any,zone:E.S(W,H,12)},{side:'evil',match:any,zone:E.N(W,H,12)}];
  DEPLOY.cottonFarm=(S,W,H)=>{const roadL=W/2-3,roadR=W/2+3,c={x:W/2,y:H/2};const gd=S.models.filter(m=>m.side==='good'&&!/Cotton/i.test(m.name));const half=new Map();gd.forEach((m,i)=>half.set(m.id,i%2));
    const offEvil=p=>S.models.every(o=>!o.alive||o.side!=='evil'||!o.deployed||G.dist(o.pos,p)>=3+o.r);
    return[{side:'good',match:m=>/Cotton/i.test(m.name),zone:within({x:W/2,y:3},0.6)},{side:'evil',match:any,zone:{test:p=>G.dist(p,c)<=3&&p.x>=roadL&&p.x<=roadR}},
      {side:'good',match:any,zone:(S2,m)=>({test:p=>(half.get(m.id)?p.x>=roadR:p.x<=roadL)&&offEvil(p)})}]};
  DEPLOY.bywater13=(S,W,H)=>[{side:'evil',match:m=>!/^(Sharkey|Worm)/i.test(m.name),zone:within({x:0,y:H/2},6)},
    {side:'good',match:m=>/^(Frodo|Samwise|Holfoot|Robin|Farmer Tolman)|Shirriff/i.test(m.name),zone:within({x:W,y:H/2},6)},
    {side:'good',match:m=>/Meriadoc|Battlin/i.test(m.name),zone:within({x:W/2,y:H},6)},
    {side:'good',match:m=>/Peregrin|Tookish/i.test(m.name),zone:within({x:W/2,y:0},6)}];};
