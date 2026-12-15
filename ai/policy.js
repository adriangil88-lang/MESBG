'use strict';
// Política softmax lineal por tipo de decisión. Se entrena por autojuego (REINFORCE con línea base).
const fs=require('fs');const {featurize}=require('./features');
class Policy{
  constructor(w){this.w=w||{};this.temp=1;this.greedy=false;this.rec=null;this.rng=Math.random;this.epsilon=0}
  W(kind,n){let v=this.w[kind];if(!v)v=this.w[kind]=new Array(n).fill(0);while(v.length<n)v.push(0);return v}
  decider(side,rec){ // devuelve decide(kind,ctx,options) para un bando; rec = trayectoria
    return (kind,ctx,opts)=>{
      if(opts.length===1)return opts[0];
      const S=ctx.S;const F=opts.map((o,i)=>featurize(kind,S,ctx,o,i,opts.length));const w=this.W(kind,F[0].length);
      const z=F.map(f=>f.reduce((a,x,i)=>a+x*w[i],0)/this.temp);
      const mx=Math.max(...z);const e=z.map(x=>Math.exp(x-mx));const sum=e.reduce((a,b)=>a+b,0);const p=e.map(x=>x/sum);
      let idx;
      if(this.greedy)idx=z.indexOf(mx);
      else if(this.epsilon&&this.rng()<this.epsilon)idx=Math.floor(this.rng()*opts.length);
      else{let u=this.rng(),c=0;idx=p.length-1;for(let i=0;i<p.length;i++){c+=p[i];if(u<=c){idx=i;break}}}
      if(rec)rec.push({kind,F,p,idx});
      return opts[idx]}}
  save(f){fs.writeFileSync(f,JSON.stringify(this.w))}
  static load(f){return new Policy(JSON.parse(fs.readFileSync(f,'utf8')))}
}
module.exports={Policy};
