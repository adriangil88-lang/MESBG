const assert=require('assert');const {play}=require('../ai/selfplay');const {Policy}=require('../ai/policy');const {scenarioFor}=require('../ai/scenario');
const p=new Policy();let seen=new Set();
for(let sd=1;sd<=8;sd++){const r=play(sd,p,p);seen.add(r.S.scenario||'-');if(r.S.scenario)assert(r.S.objectives.length>0);assert(r.S.turn>=1)}
assert(seen.has('domination')&&seen.has('holdground')&&seen.has('capture')&&seen.has('-'));
console.log('ai scenarios ok');
