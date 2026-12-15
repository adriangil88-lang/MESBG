// Habilidades del catálogo (sr y abilities) cuyo nombre no aparece en ningún fichero del motor → posible regla sin implementar
const fs=require('fs'),path=require('path');const C=require('../data/catalog.json');
const src=fs.readdirSync(path.join(__dirname,'../engine')).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(path.join(__dirname,'../engine',f),'utf8')).join('\n');
const norm=s=>String(s).toLowerCase().replace(/[’']/g,"'");const S2=norm(src);
const miss={};
for(const [unit,e] of Object.entries(C)){for(const nm of [...(e.sr||[]),...(e.abilities||[]).map(a=>a&&a.name)]){if(!nm)continue;const base=nm.replace(/\s*\(.*$/,'').trim();if(!base)continue;if(!S2.includes(norm(base)))(miss[base]=miss[base]||[]).push(unit)}}
const ks=Object.keys(miss).sort();console.log('nombres de habilidad sin aparecer en el motor:',ks.length);for(const k of ks)console.log(k,'<-',miss[k].slice(0,2).join('; '));
