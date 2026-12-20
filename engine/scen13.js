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
HOOK.deathLotho={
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
  DEPLOY.folcoArrest=(S,W,H)=>[{side:'good',match:any,zone:E.E(W,H,3)},{side:'evil',match:any,zone:E.W(W,H,3)}]};
