'use strict';
// Escenarios del libro 15 «War in Rohan» (pp.10-53 + apéndice). Cada uno cita su página [15-pNN] (página impresa).
// ASUNCIONES documentadas: las posiciones «como muestra el mapa» no están en el texto; se usan posiciones simétricas sobre el tablero.
const G=require('./geom');
const C15=()=>require('./campaign15');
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
const isTheo=m=>/^Th[eé]odred/i.test(m.name||'');
const isHelm=m=>/^Helminga/i.test(m.name||'');
const isGrim=m=>/^Grimbold/i.test(m.name||'');
const isElf=m=>/^Elfhelm/i.test(m.name||'');
// ---- Emboscada nocturna [15-p18-19] ----
const isHob=m=>m.side==='good'&&/^(Meriadoc|Peregrin)/i.test(m.name||'');
const isGrish=m=>m.side==='evil'&&/^Grishn/i.test(m.name||'');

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
  endPhase(S){if(S.elfComing||!S.models.some(m=>m.side==='good'&&m.reserve&&!m.alive))return;const r=D6(S);S.emit({e:'elfhelmRoll',dice:r,turn:S.turn,total:r+S.turn,need:8},'15-p15');if(r+S.turn>=8)S.elfComing=S.turn+1},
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
    return[{side:'good',match:isGrim,zone:within({x:W/2,y:H/2},0.6)},
      {side:'good',match:m=>!m.cav,zone:(S2,m)=>({test:p=>G.dist(p,gr.pos)-gr.r-m.r<=6+1e-6})},
      {side:'good',match:m=>!!m.cav,zone:(S2,m)=>({test:p=>G.dist({x:p.x,y:p.y},{x:W,y:H/2})-m.r<=6+1e-6})},
      {side:'evil',match:m=>!m.cav,zone:(S2,m)=>({test:nearEdgeW(12,m)})},
      {side:'evil',match:m=>!!m.cav,zone:(S2,m)=>({test:p=>G.dist(p,c1)-m.r<=6+1e-6||G.dist(p,c2)-m.r<=6+1e-6})}]};

  const touchHouse=(p,m)=>WF_HOUSES.some(q=>G.dist(p,{x:q[0],y:q[1]})-m.r-WF_R<=3+1e-9);
  const clear=(p,m)=>WF_HOUSES.every(q=>G.dist(p,{x:q[0],y:q[1]})-m.r-WF_R>0.02);
  DEPLOY.burningWestfold=(S,W,H)=>{const good=S.models.filter(m=>m.side==='good').sort((a,b)=>a.id-b.id);const capt=good.filter(m=>/^Captains? of Rohan/i.test(m.name)),war=good.filter(m=>!/^Captains? of Rohan/i.test(m.name));
    const halfA=new Set([capt[0].id,...war.filter((m,i)=>i%2===0).map(m=>m.id)]);
    return[{side:'good',match:m=>halfA.has(m.id),zone:(S2,m)=>({test:p=>p.x<=W/2&&touchHouse(p,m)&&clear(p,m)})},{side:'good',match:any,zone:(S2,m)=>({test:p=>p.x>=W/2&&touchHouse(p,m)&&clear(p,m)})},
      {side:'evil',match:m=>/^(The Wild Man Oathmaker|Wild Man of Dunland)/i.test(m.name),zone:(S2,m)=>({test:p=>p.y<=6||p.y>=H-6})},{side:'evil',match:any,zone:{test:p=>true}}]};   // el resto del Mal (reserva) se coloca en cualquier sitio y se aparta en el setup
};
