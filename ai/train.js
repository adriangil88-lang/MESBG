'use strict';
// Autoaprendizaje: autojuego con REINFORCE. Uso: node ai/train.js <partidas> [semilla0] [lr]
// Reanuda desde ai/weights_latest.json; guarda puntos de control (nivel Fácil/Medio/Difícil = grado de entrenamiento)
const fs=require('fs');const path=require('path');const {Policy}=require('./policy');const {play,ret}=require('./selfplay');
const N=+process.argv[2]||200,seed0=+process.argv[3]||1,lr=+process.argv[4]||0.15,B=16;
const dir=process.env.WDIR?require('path').resolve(process.env.WDIR):__dirname,latest=path.join(dir,'weights_latest.json'),stateF=path.join(dir,'train_state.json');
const pol=fs.existsSync(latest)?Policy.load(latest):new Policy();
const st=fs.existsSync(stateF)?JSON.parse(fs.readFileSync(stateF,'utf8')):{games:0,hist:[]};
let rngS=st.games*1000+seed0;pol.rng=(()=>{let a=(rngS^0x9e3779b9)>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();
pol.temp=1;pol.epsilon=+process.env.EPS||0;const t0=Date.now();let base=0;
function grad(recs,adv,G){for(const d of recs){const k=d.kind;const w=pol.W(k,d.F[0].length);const g=G[k]||(G[k]=new Array(w.length).fill(0));
  const m=new Array(w.length).fill(0);for(let i=0;i<d.F.length;i++)for(let j=0;j<w.length;j++)m[j]+=d.p[i]*(d.F[i][j]||0);
  for(let j=0;j<w.length;j++)g[j]+=adv*((d.F[d.idx][j]||0)-m[j])}}
let OLD=null;try{OLD=Policy.load(process.env.OPP?path.resolve(process.env.OPP):path.join(dir,'weights_1500.json'));OLD.temp=0.8}catch(e){}
let done=0,sum=0;
while(done<N&&Date.now()-t0<(+process.env.BUDGET_MS||480000)){
  const G={};let cnt=0;
  for(let b=0;b<B&&done<N;b++,done++){const seed=seed0+st.games+done;const lg=process.env.LEAGUE!=='0'?seed%3:0;   // liga: 0 autojuego, 1 contra aleatoria, 2 contra un punto de control antiguo (evita el punto muerto pasivo)
    const opp=lg===1?new Policy():lg===2?(OLD||pol):pol;if(lg===1)opp.temp=1;
    const lGood=seed%2===0;const r=lg===0?play(seed,pol,pol):play(seed,lGood?pol:opp,lGood?opp:pol);
    const rg=ret(r.S,r.w,'good'),re=ret(r.S,r.w,'evil');sum+=(rg+re)/2;
    if(lg===0){grad(r.recG,rg-base,G);grad(r.recE,re-base,G)}else if(lGood)grad(r.recG,rg-base,G);else grad(r.recE,re-base,G);
    cnt+=r.recG.length+r.recE.length}
  const sc=lr/Math.sqrt(Math.max(1,cnt/B));
  for(const k in G){const w=pol.W(k,G[k].length);for(let j=0;j<w.length;j++){w[j]+=sc*G[k][j]/B;w[j]=Math.max(-8,Math.min(8,w[j]))}}
}
st.games+=done;pol.save(latest);
// puntos de control por número de partidas de entrenamiento
for(const cp of [100,400,1500]){const f=path.join(dir,'weights_'+cp+'.json');if(!fs.existsSync(f)&&st.games>=cp)pol.save(f)}
fs.writeFileSync(stateF,JSON.stringify(st));
console.log('entrenadas',done,'total',st.games,'retorno medio',(sum/Math.max(1,done)).toFixed(3),'ms',Date.now()-t0);
