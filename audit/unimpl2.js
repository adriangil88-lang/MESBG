// Habilidades del catálogo cuyo nombre solo aparece en COMENTARIOS del motor (no en literales de código) → probablemente sin efecto
const fs=require('fs'),path=require('path');const C=require('../data/catalog.json');
const strip=t=>t.replace(/\/\*[\s\S]*?\*\//g,'').split('\n').map(l=>{let q=null,out='';for(let i=0;i<l.length;i++){const c=l[i];if(q){out+=c;if(c==='\\'){out+=l[++i]||''}else if(c===q)q=null}else if(c==='/'&&l[i+1]==='/'){break}else{if(c==="'"||c==='"'||c==='`')q=c;out+=c}}return out}).join('\n');
const code=fs.readdirSync(path.join(__dirname,'../engine')).filter(f=>f.endsWith('.js')).map(f=>strip(fs.readFileSync(path.join(__dirname,'../engine',f),'utf8'))).join('\n');
const all=fs.readdirSync(path.join(__dirname,'../engine')).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(path.join(__dirname,'../engine',f),'utf8')).join('\n');
const norm=s=>String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[’]/g,"'");const NC=norm(code),NA=norm(all);
const miss={};
for(const [unit,e] of Object.entries(C))for(const a of [...(e.sr||[]).map(n=>({name:n})),...(e.abilities||[])]){if(!a||!a.name)continue;const base=a.name.replace(/^\*/,'').replace(/\s*\(.*$/,'').trim();if(!base)continue;const k=norm(base);
  if(NA.includes(k)&&!NC.includes(k))(miss[base]=miss[base]||[]).push(unit)}
const ks=Object.keys(miss).sort();console.log('nombres solo en comentarios:',ks.length);for(const k of ks)console.log(k,'<-',miss[k].slice(0,2).join('; '));
