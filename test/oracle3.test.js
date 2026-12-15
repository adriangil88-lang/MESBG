const {spawnSync}=require('child_process');
const r=spawnSync('node',[__dirname+'/../audit/third_oracle.js','41'],{env:Object.assign({},process.env,{N:'1500'}),encoding:'utf8',timeout:280000});
if(r.status!==0){console.log((r.stdout||'').split('\n').filter(l=>/VIOLACI|^   |violaciones/.test(l)).slice(0,12).join('\n'),r.stderr&&r.stderr.slice(0,300));process.exit(1)}
console.log('oracle3 ok');
