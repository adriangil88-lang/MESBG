globalThis.process=globalThis.process||{env:{}};
// Sistema de módulos mínimo para ejecutar el motor (CommonJS) en el navegador. Cada newRuntime() crea módulos NUEVOS (estado global limpio).
globalThis.__pathMemo=globalThis.__pathMemo||new Map();
const COMPILED={};
function compile(k){return COMPILED[k]||(COMPILED[k]=new Function('module','exports','require','__dirname','__filename',MODS[k]+'\n//# sourceURL='+k))}
function norm(p){const o=[];for(const s of p.split('/')){if(!s||s==='.')continue;if(s==='..')o.pop();else o.push(s)}return '/'+o.join('/')}
function newRuntime(){const cache={};
  const fsShim={readFileSync(p){const b=p.split('/').pop();if(DATA[b]!==undefined)return DATA[b];const e=new Error('ENOENT '+p);e.code='ENOENT';throw e},existsSync(p){return DATA[p.split('/').pop()]!==undefined}};
  const pathShim={join:(...a)=>norm(a.join('/')),resolve:(...a)=>norm(a.join('/')),dirname:p=>norm(p+'/..'),basename:p=>p.split('/').pop()};
  function req(from){return function(name){
    if(name==='fs')return fsShim;if(name==='path')return pathShim;
    const base=from.replace(/\/[^/]*$/,'');let p=norm(name.startsWith('.')?base+'/'+name:name);
    if(p.endsWith('.json')){const b=p.split('/').pop();if(DATA[b]===undefined){const e=new Error('Cannot find module '+name);e.code='MODULE_NOT_FOUND';throw e}return JSON.parse(DATA[b])}
    if(!p.endsWith('.js'))p+='.js';
    if(cache[p])return cache[p].exports;
    if(!MODS[p]){const e=new Error('Cannot find module '+name);e.code='MODULE_NOT_FOUND';throw e}
    const m=cache[p]={exports:{}};compile(p)(m,m.exports,req(p),p.replace(/\/[^/]*$/,''),p);return m.exports}}
  const r=req('/x/x.js');
  const E=r('/engine/game'),AR=r('/engine/armies'),M=r('/engine/matched'),{Policy}=r('/ai/policy');
  const lists=DATA['armies_lists.jsonl'].split('\n').filter(Boolean).map(JSON.parse);
  return{E,AR,M,Policy,levels:LEVELS,weights:WEIGHTS,armyLists:()=>lists,require:r}}
