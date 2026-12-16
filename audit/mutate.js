'use strict';
// Mutación: cambia un operador cada vez en engine/<f>.js y exige que algún test falle. Uso: node audit/mutate.js <fichero> <n> <semilla>
const fs=require('fs'),cp=require('child_process'),path=require('path');
const f=process.argv[2]||'game.js',N=+process.argv[3]||30,seed=+process.argv[4]||1;
const file=path.join(__dirname,'..','engine',f),orig=fs.readFileSync(file,'utf8');
let s=seed;const rnd=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;
const swaps=[['>=','>'],['<=','<'],['>','>='],['<','<='],['===','!=='],['&&','||'],['+1','+2'],['-1','-2']];
const sites=[];
for(const [a,b] of swaps){let i=-1;while((i=orig.indexOf(a,i+1))>=0){
  const ls=orig.lastIndexOf('\n',i)+1;const line=orig.slice(ls,orig.indexOf('\n',i));
  if(/^\s*\/\//.test(line)||/=>|<\/|\/\*|'[^']*$/.test(orig.slice(i-1,i+a.length+1))&&0)continue;
  const pre=orig.slice(ls,i);if((pre.match(/'/g)||[]).length%2||(pre.match(/`/g)||[]).length%2||pre.includes('//'))continue;
  if(a==='>'&&(orig[i-1]==='='||orig[i-1]==='-'||orig[i+1]==='='))continue;
  if(a==='<'&&(orig[i+1]==='='||orig[i+1]==='<'||orig[i-1]==='<'))continue;
  if(a==='>='&&orig[i-1]==='>')continue;
  if(process.env.LINES){const[a0,b0]=process.env.LINES.split('-').map(Number);const ln=orig.slice(0,i).split('\n').length;if(ln<a0||ln>b0)continue}sites.push({i,a,b})}}
const pick=[];while(pick.length<Math.min(N,sites.length)){const k=Math.floor(rnd()*sites.length);pick.push(sites.splice(k,1)[0])}
const tests=fs.readdirSync(path.join(__dirname,'..','test')).filter(x=>/\.test\.js$/.test(x)&&!/oracle2/.test(x));
let killed=0;const surv=[];
try{for(const m of pick){
  fs.writeFileSync(file,orig.slice(0,m.i)+m.b+orig.slice(m.i+m.a.length));
  let dead=false;
  if(process.env.CMD){const r=cp.spawnSync('sh',['-c',process.env.CMD],{cwd:path.join(__dirname,'..'),timeout:120000});dead=r.status!==0}else for(const t of tests){const r=cp.spawnSync('node',['test/'+t],{cwd:path.join(__dirname,'..'),timeout:60000});if(r.status!==0){dead=true;break}}
  if(dead)killed++;else{const ln=orig.slice(0,m.i).split('\n').length;surv.push(`${f}:${ln} ${m.a}→${m.b}  ${orig.split('\n')[ln-1].trim().slice(0,110)}`)}
}}finally{fs.writeFileSync(file,orig)}
console.log(`mutantes ${pick.length} muertos ${killed} supervivientes ${surv.length}`);surv.forEach(x=>console.log(x));
