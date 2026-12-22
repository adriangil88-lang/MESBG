'use strict';
// Minijuegos de las campañas resueltos por la IA (una partida completa con la semilla dada, aplicando los bonus de campaña).
// Se usan desde la interfaz cuando una campaña llega a un minijuego (witchKingArrival, finalFate, thatStill, grishnakhEnd, whiteWizard, caradhras, smeagolTreachery).
const RN=s=>require('./rng').makeRng(s);
const IDS={witchKingArrival:{camp:'gondor',mod:'minigame31',name:"La llegada del Rey Brujo"},finalFate:{camp:'gondor',mod:'minigame43',name:'Destino final del Rey Brujo'},thatStill:{camp:'gondor',mod:'minigame55',name:'¡Eso sigue contando como uno!'},
  grishnakhEnd:{camp:'rohan',mod:'minigame15a',name:'El fin de Grishnákh'},whiteWizard:{camp:'rohan',mod:'minigame15b',name:'El Mago Blanco'},
  caradhras:{camp:'journey',mod:'minigame27',name:'El Paso de Caradhras'},smeagolTreachery:{camp:'journey',mod:'minigame57',name:'La traición de Sméagol'}};
const norm=w=>w==='good'||w==='evil'?w:'draw';
function resolve(id,C,seed){const d=IDS[id];if(!d)throw new Error('Minijuego desconocido: '+id);C=C||{results:{}};
  if(id==='witchKingArrival'){const M=require('./minigame31'),c=require('./campaign14');return norm(M.play(seed,null,c.miniOpts(C,id)).winner)}
  if(id==='finalFate'){const M=require('./minigame43'),c=require('./campaign14');return norm(M.play(seed,null,c.miniOpts(C,id)).winner)}
  if(id==='thatStill'){const M=require('./minigame55'),c=require('./campaign14');const S=M.create(RN(seed),c.miniOpts(C,id));return norm(M.play(S))}
  if(id==='grishnakhEnd'){const M=require('./minigame15a'),c=require('./campaign15');return norm(M.play(seed,null,c.miniOpts(C,id)).winner)}
  if(id==='whiteWizard'){const M=require('./minigame15b'),c=require('./campaign15');const rng=RN(seed),S=M.create(rng,c.miniOpts(C,id));S.decide=(k,o)=>o[Math.floor(rng()*o.length)];return norm(M.play(S))}   // las dos IA eligen cartas al azar (sin lo cual repiten siempre la primera)
  if(id==='caradhras'){const M=require('./minigame27'),c=require('./campaign17');const rng=RN(seed),S=M.create(rng);
    S.decide=(k,o)=>k==='evilBury'?(rng()<0.5?null:o[1+Math.floor(rng()*(o.length-1))]):o[Math.floor(rng()*o.length)];
    M.applyCampaign(S,c.fxFor(C,id));while(!S.winner)M.playTurn(S);return norm(S.winner)}
  if(id==='smeagolTreachery'){const M=require('./minigame57'),c=require('./campaign17');const fx=c.fxFor(C,id);return norm(M.play(seed,{first:fx.includes('samFirst')?'good':fx.includes('gollumFirst')?'evil':null}).winner)}}
module.exports={IDS,resolve};
