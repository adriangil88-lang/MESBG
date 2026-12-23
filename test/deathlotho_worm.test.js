// La muerte de Lotho [13-p21]: Worm entra solo por marcadores que cargan a Lotho (5+ = es Worm; tras 3 fallos el último es Worm)
const assert=require('assert');const E=require('../engine/game'),X=require('../engine/scenarios'),D=require('../engine/deploy');
const SP=require('../audit/scen_play');
function game(seq){const cg=E.createGame;let S;E.createGame=function(o){S=cg.apply(this,arguments);let i=0;const d6=S.rng.d6;S.rng.d6=()=>i<seq.length?seq[i++]:d6.call(S.rng);return S};
  const Pol=require('../ai/policy').Policy,p=new Pol();const orig=p.decider.bind(p);p.decider=(sd,log)=>{const f=orig(sd,log);return(k,c,o)=>k==='wormMarker'?o[0]:f(k,c,o)};
  try{SP.playScenario('deathLotho',1,p)}finally{E.createGame=cg}return S}
const S=game([5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5]);
const ch=S.events.filter(e=>e.e==='wormMarkerCharge');
assert.ok(ch.length>=1,'algún marcador carga a Lotho');assert.strictEqual(ch[0].need,5);
if(ch[0].dice>=5)assert.ok(S.events.some(e=>e.e==='wormReveal'),'5+ revela a Worm');
const early=S.events.findIndex(e=>e.e==='wormReveal'),first=S.events.findIndex(e=>e.e==='wormMarkerCharge');
if(early>=0)assert.ok(first>=0&&first<early,'Worm solo tras una carga');
console.log('deathlotho_worm ok',ch.length,'cargas');
