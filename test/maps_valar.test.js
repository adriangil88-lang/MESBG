'use strict';
// Mapas Valar FTC: cada mapa carga su terreno, ningún modelo ni objetivo empieza dentro de un obstáculo y la partida IA vs IA termina sin errores
const assert=require('assert'),fs=require('fs');const RS=require('../ui/roster.js'),RN=require('../ui/runner.js');const rtf=require('../audit/rt.js');
const maps=JSON.parse(fs.readFileSync(__dirname+'/../ui/maps.json','utf8'));
const ids=process.env.MAPS?process.env.MAPS.split(','):Object.keys(maps);const rt0=rtf();const ga='Minas Tirith',ea='Mordor';
const g=RS.autoBuild(rt0,'good',ga,300,()=>0.4),e=RS.autoBuild(rt0,'evil',ea,300,()=>0.4);
let bad=0;const t0=Date.now();
for(const id of ids){for(const scn of ['libre','domination']){
  const cfg={seed:5,human:null,level:'facil',good:{army:ga,warbands:g.warbands},evil:{army:ea,warbands:e.warbands},scenario:scn,turns:3,log:[],mapa:id,mapTerrain:maps[id].terrain};
  const S=RN.build(rtf(),cfg);assert.strictEqual(S.mapa,id);assert(S.terrain.length===maps[id].terrain.length);
  // nada empieza dentro de un obstáculo
  const inP=(p,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p.y)!==(b[1]>p.y)&&p.x<(b[0]-a[0])*(p.y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
  const stuck=S.models.filter(m=>m.pos&&S.terrain.some(f=>f.type==='obstacle'&&f.poly&&inP(m.pos,f.poly)));
  const ob=(S.objectives||[]).filter(o=>S.terrain.some(f=>f.type==='obstacle'&&f.poly&&inP(o,f.poly)));
  if(stuck.length||ob.length){bad++;console.log('DENTRO',id,scn,stuck.length,ob.length)}
  // [FAQ p.142] nadie empieza en una región que ningún enemigo pueda alcanzar
  {const G=RN.reachGrid(S),live=S.models.filter(m=>m.pos&&m.alive!==false),en=sd=>new Set(live.filter(o=>o.side!==sd).map(o=>G.at(o.pos)));const cg=en('good'),ce=en('evil');
   const un=live.filter(m=>!(m.side==='good'?ce:cg).has(G.at(m.pos)));if(un.length){bad++;console.log('INALCANZABLE',id,scn,un.length)}}
  const r=RN.run(rtf(),cfg);if(r.pending)throw new Error('pendiente inesperado');
}}
console.log('mapas',ids.length,'problemas',bad,'ms',Date.now()-t0);assert.strictEqual(bad,0);console.log('maps_valar ok');
