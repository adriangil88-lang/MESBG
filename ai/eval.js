'use strict';
// Evalúa una política contra otra (aleatoria por defecto), alternando bando. Uso: node ai/eval.js pesos.json [partidas] [temp]
const fs=require('fs');const {Policy}=require('./policy');const {play,adjudicate}=require('./selfplay');
const f=process.argv[2],n=+process.argv[3]||40,temp=+process.argv[4]||0.5;
const A=f==='random'?new Policy():Policy.load(f);A.temp=temp;const B=process.argv[5]?Policy.load(process.argv[5]):new Policy();
let a=0,b=0,d=0;for(let i=0;i<n;i++){const aGood=i%2===0;const r=play(5000+i,aGood?A:B,aGood?B:A);
  const w=adjudicate(r.S,r.w);if(w==='draw')d++;else if((w==='good')===aGood)a++;else b++}
console.log(f,'vs',process.argv[5]||'aleatoria','temp',temp,': gana A',a,'gana B',b,'tablas',d);
