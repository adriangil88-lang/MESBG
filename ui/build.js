'use strict';
// Empaqueta motor + IA + datos + interfaz en un único HTML (dist/mesbg.html).
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..');
const mods={};const add=(key,file)=>{mods[key]=fs.readFileSync(file,'utf8')};
for(const f of fs.readdirSync(path.join(ROOT,'engine')))if(f.endsWith('.js'))add('/engine/'+f,path.join(ROOT,'engine',f));
add('/ai/policy.js',path.join(ROOT,'ai/policy.js'));add('/ai/features.js',path.join(ROOT,'ai/features.js'));
add('/ui/roster.js',path.join(ROOT,'ui/roster.js'));add('/ui/runner.js',path.join(ROOT,'ui/runner.js'));add('/ui/announce.js',path.join(ROOT,'ui/announce.js'));
const data={};const skip=/^(abilities_missing|armies_rules|armies_rules_raw|hits|add|build_catalog)/;
for(const f of fs.readdirSync(path.join(ROOT,'data'))){if(!/\.(json|jsonl)$/.test(f)||skip.test(f))continue;data[f]=fs.readFileSync(path.join(ROOT,'data',f),'utf8')}
const levels=JSON.parse(fs.readFileSync(path.join(ROOT,'ai/levels.json'),'utf8'));const weights={};
for(const k of Object.keys(levels))weights[levels[k].weights]=JSON.parse(fs.readFileSync(path.join(ROOT,'ai',levels[k].weights),'utf8'));
const tokens=fs.existsSync(path.join(__dirname,'tokens.json'))?fs.readFileSync(path.join(__dirname,'tokens.json'),'utf8'):'{}';
const cover=fs.existsSync(path.join(__dirname,'cover.json'))?fs.readFileSync(path.join(__dirname,'cover.json'),'utf8'):'[]';
const MAPT=(()=>{try{const m=JSON.parse(fs.readFileSync(path.join(__dirname,'maps.json'),'utf8'));const o={};for(const k of Object.keys(m))o[k]={title:m[k].title.replace(/^\[FTC\]\s*/,'').replace(/\s*\|.*$/,'').replace(/^MESBG\s+/,'').trim(),terrain:m[k].terrain||[]};return o}catch(e){return {}}})();
const esc=s=>s.replace(/<\/script/gi,'<\\/script');
const lists=fs.readFileSync(path.join(ROOT,'data/armies_lists.jsonl'),'utf8');
const tpl=fs.readFileSync(path.join(__dirname,'shell.html'),'utf8');
const version=new Date().toISOString().slice(0,16).replace(/[-:T]/g,'');
const out=tpl.replace('/*MODS*/',()=>'const MODS='+esc(JSON.stringify(mods))+';const DATA='+esc(JSON.stringify(data))+';const LEVELS='+JSON.stringify(levels)+';const WEIGHTS='+JSON.stringify(weights)+';const TOKENS='+esc(tokens)+';const COVER='+esc(cover)+';const BUILD='+JSON.stringify(version)+';const MAPT='+JSON.stringify(MAPT)+';')
  .replace('/*THREE*/',()=>esc(fs.readFileSync(path.join(__dirname,'three.min.js'),'utf8'))).replace('/*RUNTIME*/',()=>fs.readFileSync(path.join(__dirname,'runtime.js'),'utf8')).replace('/*VIEW3D*/',()=>esc(fs.readFileSync(path.join(__dirname,'view3d.js'),'utf8'))).replace('/*APP*/',()=>esc(fs.readFileSync(path.join(__dirname,'app.js'),'utf8')));
fs.mkdirSync(path.join(__dirname,'dist'),{recursive:true});fs.writeFileSync(path.join(__dirname,'dist/mesbg.html'),out);
fs.writeFileSync(path.join(__dirname,'dist/index.html'),out);
for(const f of ['models3d.json','models3d.bin','scenery.json','maps.json'])if(fs.existsSync(path.join(__dirname,f)))fs.copyFileSync(path.join(__dirname,f),path.join(__dirname,'dist',f));
if(fs.existsSync(path.join(__dirname,'scen')))fs.cpSync(path.join(__dirname,'scen'),path.join(__dirname,'dist/scen'),{recursive:true});
if(fs.existsSync(path.join(__dirname,'m3')))fs.cpSync(path.join(__dirname,'m3'),path.join(__dirname,'dist/m3'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'dist/sw.js'),`const V='${version}';const C='mesbg-'+V;\nself.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html'])).catch(()=>{}))});\nself.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});\nself.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});\nself.addEventListener('fetch',e=>{if(e.request.method!=='GET'||/models3d|\/m3\/|\/scen|scenery/.test(e.request.url))return;e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c)).catch(()=>{});return r}).catch(()=>caches.match(e.request)))});\n`);
console.log('dist/mesbg.html',(out.length/1048576).toFixed(2),'MB');
