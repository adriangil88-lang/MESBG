'use strict';
// El Anillo Único [01-p91]. m.ring=true: Portador. m.ringWorn: lo lleva puesto (invisible).
const G=require('./geom');
const exempt=m=>m.kw&&(m.kw.includes('Sauron')||m.kw.includes('Ringwraith'));
function ringStart(S,m,H){if(!m.ring||!m.alive)return;
  if(m.ringWorn&&!m.ringJustOn&&!(m.sr&&m.sr['It has not yet Awoken'])){ // Voluntad de Sauron: D6 antes de mover; 3+ mueve el dueño; 1-2 mueve el rival
    let r=S.rng.d6();let ok=r>=3;
    if(!ok){const sp=H.mightBoost(S,m,'voluntad de Sauron',3-r);if(sp)ok=true}
    m.ringOpp=!ok;S.emit({e:'sauronsWill',id:m.id,dice:r,ok},'01-p91');
    // quitarse el Anillo: prueba de Valor en cualquier punto de su Fase de Movimiento
    if(S.decide('ringRemove',{model:m,S},[false,true])){if(H.courageTest(S,m,'quitarse el Anillo',0,true)){m.ringWorn=false;m.invisible=false;m.ringOff=true;S.emit({e:'ringOff',id:m.id},'01-p91')}}}
  else if(!m.ringWorn&&!m.ringOff&&!(S.scenarioHooks&&S.scenarioHooks.noRing&&S.scenarioHooks.noRing(S,m))){   // un escenario puede prohibir ponerse el Anillo
    if(S.decide('ringPutOn',{model:m,S},[false,true])){m.ringWorn=true;m.ringJustOn=true;m.invisible=!exempt(m);S.emit({e:'ringOn',id:m.id},'01-p91');if(S.scenarioHooks&&S.scenarioHooks.onRingOn)S.scenarioHooks.onRingOn(S,m)
      if(m.cav&&m.mount){require('./game').thrownRider(S,m,0)}}}}   // [01-p91] la montura se desboca
function endTurn(S){for(const m of S.models){m.ringJustOn=false;m.ringOff=false;m.ringOpp=false;m.fHalf=false;if(m.ringWorn&&m.alive)m.invisible=!exempt(m)}}
// Combate: enemigo trabado con un Portador invisible reduce a la mitad su Lucha [01-p91]
function fightSetup(S,fight){for(const m of fight){m.fHalf=false}
  for(const e of fight){if(!e.alive)continue;const rb=fight.find(x=>x.alive&&x.side!==e.side&&x.invisible&&(x.ringWorn||x.shroudCh)&&!(e.sr&&e.sr['Will of Evil']&&x.ringWorn&&!x.shroudCh));if(rb)e.fHalf=true}}
// Un Portador que queda solo con el Anillo puesto cuenta como baja [01-p91]
function lastOne(S,m){return m.ring&&m.ringWorn&&S.models.filter(x=>x.alive&&x.side===m.side).length===1}
module.exports={ringStart,endTurn,fightSetup,lastOne,exempt};
