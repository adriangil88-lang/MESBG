'use strict';
const E=require('../engine/game');const {build}=require('./scenario');
const sideOf=(S,kind,ctx)=>{const a=ctx.model||ctx.hero||ctx.brand||ctx.gothmog||ctx.oin||ctx.h||ctx.charge||ctx.engine||ctx.challenger;return a&&a.side?a.side:ctx.side?ctx.side:S.priority};
// Juega una partida: polG controla Buenos, polE Malvados. recG/recE guardan trayectorias.
function play(seed,polG,polE,{size=8,turnLimit=12,log=null}={}){
  const sc=build(seed,{size,turnLimit});const recG=[],recE=[];
  const dG=polG.decider('good',recG),dE=polE.decider('evil',recE);
  const S=E.createGame({seed,models:sc.models,turnLimit:sc.turnLimit,log,decider:(kind,ctx,o)=>(sideOf(S,kind,ctx)==='good'?dG:dE)(kind,Object.assign({S},ctx),o)});
  if(sc.scenario){S.scenario=sc.scenario;S.objectives=sc.objectives.map(o=>Object.assign({},o));const SCm=require('../engine/matched').SC[sc.scenario];if(SCm&&SCm.setup)SCm.setup(S)}
  const w=E.playGame(S);return{S,w,recG,recE}}
// Valor de una baja (peso de sacrificio): héroes y modelos de más Heridas/Ataques valen más; árbitro menos plano que contar cabezas
const val=m=>1+(m.hero?3:0)+0.5*((m.P&&m.P.W)||1)+0.3*((m.P&&m.P.A)||1);
const lossV=(S,side)=>{let l=0,t=0;for(const m of S.models){if(m.side!==side||m.broodling)continue;const v=val(m);t+=v;if(!m.alive)l+=v}return t?l/t:0};
function ret(S,w,side){const n=S.start[side]||1,m=S.start[side==='good'?'evil':'good']||1;
  const opp=side==='good'?'evil':'good';const diff=(S.casualties[opp]/m-S.casualties[side]/n)*0.5+(lossV(S,opp)-lossV(S,side))*0.5; // arbitraje al límite de turnos: gana quien causa más bajas relativas
  let ww=w;if(w==='draw'&&S.scenario){const r=require('../engine/matched').winner(S);if(r&&r.side!=='draw')ww=r.side}   // al límite de turnos gana quien tiene más PV del escenario
  const win=ww===side?1:ww==='draw'?(diff>0.05?0.5:diff<-0.05?-0.5:0):-1;const passive=(ww==='draw'&&S.casualties.good+S.casualties.evil===0)?-0.8:0;   // castigo a la pasividad: partida sin una sola baja ni PV decisivo
  let vps=0;if(S.scenario){const r=require('../engine/matched').winner(S);if(r&&r.vp){const a=r.vp[side]||0,b=r.vp[opp]||0;vps=0.6*(a-b)/Math.max(1,a+b)}}   // sombreado por PV de escenario: premia tomar/defender objetivos
  return win+diff+passive+vps}
function adjudicate(S,w){if(w!=='draw')return w;if(S.scenario){const r=require('../engine/matched').winner(S);if(r&&r.side!=='draw')return r.side}const g=(S.casualties.evil/(S.start.evil||1)-S.casualties.good/(S.start.good||1))*0.5+(lossV(S,'evil')-lossV(S,'good'))*0.5;return g>0.05?'good':g<-0.05?'evil':'draw'}
module.exports={play,ret,adjudicate};
