// El segundo oráculo (estadístico + invariantes) no debe encontrar violaciones en una tanda corta
const {spawnSync}=require('child_process');
const r=spawnSync('node',[__dirname+'/../audit/second_oracle.js','31'],{env:Object.assign({},process.env,{RUNS:'40',DETN:'1'}),encoding:'utf8',timeout:280000});
if(r.status!==0){console.log((r.stdout||'').split('\n').filter(l=>/VIOLACI|^   |violaciones/.test(l)).slice(0,12).join('\n'),r.stderr&&r.stderr.slice(0,300));process.exit(1)}
console.log('oracle2 ok');
