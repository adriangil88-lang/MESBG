'use strict';
// Juega un escenario del libro (IA contra IA) con sus participantes impresos, despliegue y reglas especiales.
const E=require('../engine/game'),X=require('../engine/scenarios'),D=require('../engine/deploy'),R=require('../engine/scenroster'),M=require('../engine/matched');
const {Policy}=require('../ai/policy');
function playScenario(id,seed,pol,campaign){pol=pol||new Policy();const sc=X.SC[id];if(!sc)throw new Error('escenario '+id);
  const models=R.roster(campaign?(campaign.kind==='journey'?require('../engine/campaign17'):campaign.kind==='north'?require('../engine/campaign16'):require('../engine/campaign14')).partFor(id,X.PART,campaign):X.PART[id]);const rg=[],re=[];const dG=pol.decider('good',rg),dE=pol.decider('evil',re);let S;
  S=E.createGame({seed,models,turnLimit:sc.turns||12,decider:(k,c,o)=>{const a=c.model||c.hero||c.h||c.charge||c.challenger;const sd=a&&a.side?a.side:c.side?c.side:S.priority;return(sd==='good'?dG:dE)(k,Object.assign({S},c),o)}});
  S.board=Object.assign({},sc.board);S.scenario='book:'+id;S.scenarioId=id;if(campaign)S.campaign=campaign;
  for(const m of S.models){m.deployed=false}
  const miss=D.deploy(id,S);X.setup(id,S);if(!S.start)S.start={good:S.models.filter(m=>m.side==='good').length,evil:S.models.filter(m=>m.side==='evil').length};
  const w=E.playGame(S);return{S,w,miss,res:require('../engine/campaign16').fixDraw(S,id,sc.evaluate(S,'final'))}}
module.exports={playScenario};
if(require.main===module){const id=process.argv[2],seed=+process.argv[3]||1;const r=playScenario(id,seed);console.log(id,'ganador',r.w,'turno',r.S.turn,'sin sitio:',(r.miss||[]).length,JSON.stringify(r.res))}
