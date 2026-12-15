// Invariantes palabra clave -> bandera del motor, para TODOS los ejércitos ensamblados (detecta flags que solo ponen los tests)
const E=require('../engine/game'),AR=require('../engine/armies'),RS=require('../ui/roster.js'),rtf=require('./rt.js');
const rt0=rtf();const armies=rt0.armyLists().map(l=>l.army);const bad={};let n=0;
const chk=(k,m,why)=>{(bad[k]=bad[k]||{n:0,ex:new Set()}).n++;if(bad[k].ex.size<4)bad[k].ex.add(m.army+':'+m.name+(why?' '+why:''))};
for(const a of armies)for(const sd of['good','evil']){let b=null;try{b=RS.autoBuild(rtf(),sd,a,500,()=>0.5)}catch(e){}if(!b||!b.warbands||!b.warbands.length)continue;
  let S;try{S=E.createGame({seed:1,models:b.force.models,decider:(k,c,o)=>o[0]})}catch(e){console.log('ERR',a,e.message);continue}
  for(const m of S.models){n++;const kw=m.kw||[];const has=x=>kw.includes(x);
    if(has('Monster')&&!E.isMonsterT?.(m)&&false)chk('Monster',m);
    if(has('Hero')&&!m.hero)chk('Hero sin m.hero',m);
    if(m.hero&&!has('Hero'))chk('m.hero sin kw Hero',m);
    if(has('Cavalry')&&!m.cav)chk('Cavalry sin m.cav',m);
    if(m.cav&&!has('Cavalry'))chk('m.cav sin kw Cavalry',m);
    if(has('War Beast')&&!m.warBeast)chk('War Beast sin m.warBeast',m);
    if(m.warBeast&&!has('War Beast')&&!has('Monster'))chk('m.warBeast sin kw',m);
    if(has('Siege Engine')&&!m.siege)chk('Siege Engine sin m.siege',m);
    if(m.siege&&!has('Siege Engine'))chk('m.siege sin kw',m);
    if(m.cav&&!m.mount)chk('cav sin mount',m);
    if(m.cav&&m.P.Mv<=6&&!m.pony)chk('cav con Mv<=6 (¿Mv montura?)',m,'Mv '+m.P.Mv);
    if(m.banner&&!m.P)chk('banner',m);
  }}
console.log('modelos revisados:',n);for(const k of Object.keys(bad))console.log(k,bad[k].n,[...bad[k].ex].join(' | '));console.log('fin');
// ---- claves sr leídas por el motor que ningún modelo ensamblado posee (¿nombre distinto al de armies/perfiles?) ----
const fs=require('fs'),path=require('path');const read=new Set();
for(const f of fs.readdirSync(path.join(__dirname,'../engine')).filter(f=>f.endsWith('.js'))){const t=fs.readFileSync(path.join(__dirname,'../engine',f),'utf8');
  for(const mm of t.matchAll(/sr\[\s*['"]([^'"]+)['"]\s*\]/g))read.add(mm[1]);for(const mm of t.matchAll(/\bsr\.([A-Za-z_][A-Za-z0-9_]*)/g))read.add(mm[1])}
const have=new Set();
for(const a of armies)for(const sd of['good','evil']){let b=null;try{b=RS.autoBuild(rtf(),sd,a,1500,()=>0.9)}catch(e){}if(!b||!b.force)continue;for(const m of b.force.models)for(const k of Object.keys(m.sr||{}))have.add(k)}
const miss=[...read].filter(k=>!have.has(k)).sort();console.log('sr leídas por el motor:',read.size,'presentes en ejércitos ensamblados (1500 pts):',[...read].filter(k=>have.has(k)).length,'ausentes:',miss.length);console.log(miss.join(' | '));
// ---- claves sr leídas por el motor frente a los nombres de habilidad del catálogo (typos / nombres no coincidentes) ----
{const CAT=require('../data/catalog.json');const names=new Set();
 for(const e of Object.values(CAT)){for(const a of e.abilities||[])if(a.name)names.add(a.name);for(const k of Object.keys(e.sr||{}))names.add(k);for(const o of e.options||[])if(o.name)names.add(o.name);for(const k of e.wargear||[])names.add(k)}
 const low=new Set([...names].map(x=>String(x).toLowerCase()));
 const notInCat=[...read].filter(k=>!names.has(k)&&!low.has(k.toLowerCase())).sort();
 console.log('claves sr leídas por el motor que no están en el catálogo:',notInCat.length);console.log(notInCat.join(' | '))}
