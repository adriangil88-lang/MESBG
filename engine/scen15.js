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
module.exports=function install(SC,HOOK,H){
const {byName,slain,side,board,exitModel,enter}=H;
const D6=S=>S.rng.d6();
const PART={};
const startOf=(S,s)=>S.start&&S.start[s]!=null?S.start[s]:side(S,s).length;
const get=(S,re)=>byName(S,re)[0];
const enterM=(S,m,edge,pt)=>{m.wounds=m.P0.W;m.prone=false;m.fled=false;m.alive=true;m.exited=false;m.reserve=false;enter(S,m,edge,pt)};

PART.burningWestfold={good:['2 Captains of Rohan with shield','24 Warriors of Rohan: 8 with shield, 8 with throwing spear & shield, 8 with bow'],
  evil:['Gorulf Ironskin','Frida Tallspear','The Wild Man Oathmaker','12 Wild Men of Dunland','6 Dunlending Warriors with shield','6 Dunlending Warriors with bow','6 Dunlending Huscarls']};
SC.burningWestfold={name:'El incendio del Folde Oeste',board:{w:48,h:48},turns:10,
  evaluate(S,when){if(when!=='final')return null;const hs=S.houses||[],n=hs.filter(h=>h.alight||h.consumed).length,tot=hs.length;
    const half=tot/2;let w=n>half?'evil':n<half?'good':'draw';
    if(w==='evil'&&S.captainEscaped)return{winner:'draw',why:n+' de '+tot+' casas arden, pero un Capitán avisó al Rey: lo mejor para el Mal es empate'};
    return{winner:w,why:n+' de '+tot+' casas arden'}}};
const WF_ISCAPT=m=>m.side==='good'&&/^Captain of Rohan/i.test(m.name||'');
HOOK.burningWestfold={
  setup(S){S.houses=WF_HOUSES.map((q,i)=>({i,pos:{x:q[0],y:q[1]},r:WF_R,alight:false,consumed:false}));S.start={good:side(S,'good').length,evil:side(S,'evil').length};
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

return PART};
module.exports.deploy=function(DEPLOY,D){const {E,within,any,G}=D;
  const touchHouse=(p,m)=>WF_HOUSES.some(q=>G.dist(p,{x:q[0],y:q[1]})-m.r-WF_R<=3+1e-9);
  const clear=(p,m)=>WF_HOUSES.every(q=>G.dist(p,{x:q[0],y:q[1]})-m.r-WF_R>0.02);
  DEPLOY.burningWestfold=(S,W,H)=>{const good=S.models.filter(m=>m.side==='good').sort((a,b)=>a.id-b.id);const capt=good.filter(m=>/^Captain of Rohan/i.test(m.name)),war=good.filter(m=>!/^Captain of Rohan/i.test(m.name));
    const halfA=new Set([capt[0].id,...war.filter((m,i)=>i%2===0).map(m=>m.id)]);
    return[{side:'good',match:m=>halfA.has(m.id),zone:(S2,m)=>({test:p=>p.x<=W/2&&touchHouse(p,m)&&clear(p,m)})},{side:'good',match:any,zone:(S2,m)=>({test:p=>p.x>=W/2&&touchHouse(p,m)&&clear(p,m)})},
      {side:'evil',match:m=>/^(The Wild Man Oathmaker|Wild Man of Dunland)/i.test(m.name),zone:(S2,m)=>({test:p=>p.y<=6||p.y>=H-6})},{side:'evil',match:any,zone:{test:p=>true}}]};   // el resto del Mal (reserva) se coloca en cualquier sitio y se aparta en el setup
};
