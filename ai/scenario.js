'use strict';
// Escenarios de autojuego (provisional hasta tener listas de ejército y Partida Igualada [01-p126+])
const E=require('../engine/game');const {makeRng}=require('../engine/rng');
const WAR={Mv:6,F:4,Sh:4,S:4,D:5,A:1,W:1,C:3},ARCH={Mv:6,F:3,Sh:3,S:3,D:4,A:1,W:1,C:3},ELITE={Mv:6,F:5,Sh:3,S:4,D:6,A:1,W:1,C:4};
const HERO={Mv:6,F:6,Sh:3,S:4,D:6,A:3,W:3,C:6,M:3,Wi:3,Fa:3},CAP={Mv:6,F:5,Sh:3,S:4,D:5,A:2,W:2,C:5,M:2,Wi:2,Fa:1};
// Escenarios con objetivos de Partida Igualada [05] para que la IA aprenda a defender/atacar objetivos, retirarse y posicionarse
const SCN=[null,'domination','holdground','capture'];
const scenarioFor=seed=>SCN[seed%SCN.length];
function objectivesFor(id){return id==='holdground'?[{x:0,y:0}]:id==='capture'?[{x:0,y:-7,owner:null},{x:0,y:7,owner:null},{x:0,y:0,owner:null}]:id==='domination'?[{x:0,y:0},{x:-6,y:-9},{x:6,y:9}]:[]}
function build(seed,{size=8,turnLimit=12,scenario}={}){
  const r=makeRng(seed*7919+13);const models=[];let id=0;
  const n=size+Math.floor(r.d6()/2);const arch=Math.floor(n/4),elite=Math.floor(n/4);
  for(const side of ['good','evil']){const sx=side==='good'?-14:14,dir=side==='good'?1:-1;
    models.push(E.mkModel(id++,side,'Héroe',HERO,sx+dir*1,0,{hero:true,tier:2,actions:['march','strike','strength','defence','accuracy']}));
    models.push(E.mkModel(id++,side,'Capitán',CAP,sx+dir*1,2,{hero:true,tier:1,actions:['march']}));
    for(let i=0;i<n;i++){const row=i%4,col=Math.floor(i/4);const y=-6+row*3+(col%2)*1.2;const x=sx-dir*col*1.3;
      const prof=i<arch?ARCH:i<arch+elite?ELITE:WAR;
      models.push(E.mkModel(id++,side,i<arch?'Arquero':i<arch+elite?'Élite':'Guerrero',prof,x,y,{missile:i<arch?'Bow':null}))}}
  const sc=scenario===undefined?scenarioFor(seed):scenario;
  if(sc)for(const m of models)if(m.hero&&m.tier===2)m.leader=true;   // el Héroe es el líder [05]
  return {models,turnLimit,scenario:sc,objectives:sc?objectivesFor(sc):null}}
module.exports={build,scenarioFor,objectivesFor};
