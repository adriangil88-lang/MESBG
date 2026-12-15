'use strict';
// Perfiles de los libros de El Hobbit (docs 10-17), transcritos de las imágenes de página. Fuente: data/hobbit_N_profiles.jsonl
const fs=require('fs'),path=require('path');
const ORDER=['10','11','13','14','15','16','17'];
let CACHE=null;
const norm=s=>String(s).toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function load(){
  if(CACHE)return CACHE;
  const R=new Map();{const rf=path.join(__dirname,'..','data','hobbit_rules.jsonl');if(fs.existsSync(rf))for(const l of fs.readFileSync(rf,'utf8').split('\n')){if(l.trim()){const r=JSON.parse(l);R.set(r.name?r.doc+'|'+r.idx+'|'+norm(r.name):r.doc+'|'+r.idx,r)}}}
  {const mf=path.join(__dirname,'..','data','hobbit_rules_manual.jsonl');if(fs.existsSync(mf))for(const l of fs.readFileSync(mf,'utf8').split('\n')){if(l.trim()){const r=JSON.parse(l);R.set(r.doc+'|'+r.idx+'|'+norm(r.name),r)}}}   // transcripción manual (imagen) prevalece sobre el OCR
  const all=[],seen=new Map();
  for(const d of ORDER){
    const f=path.join(__dirname,'..','data',`hobbit_${d}_profiles.jsonl`);
    if(!fs.existsSync(f))continue;
    for(const l of fs.readFileSync(f,'utf8').split('\n')){
      if(!l.trim())continue;const p=JSON.parse(l);
      p.F=String(p.F);const[fi,sh]=p.F.split('/');p.fight=+fi;p.shoot=sh||null;
      p.hero=(p.kw||[]).includes('Hero');p.rules=R.get(p.doc+'|'+p.idx+'|'+norm(p.name))||R.get(p.doc+'|'+p.idx)||null;
      const k=norm(p.name)+'|'+p.F+'|'+p.S+'|'+p.D;
      if(seen.has(k))continue;seen.set(k,1);all.push(p);
    }
  }
  return CACHE={all,byName:n=>all.filter(p=>norm(p.name)===norm(n)||norm(p.name).startsWith(norm(n)))};
}
module.exports={load,norm};
