'use strict';
// Huecos de cobertura cerrados con casos concretos del libro
const E=require('../engine/game'),assert=require('assert');
const P=o=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:3,M:0,Wi:0,Fa:0},o);
const mkS=ms=>E.createGame({seed:1,models:ms,decider:(k,c,o)=>o.includes(null)?null:o.includes(false)?false:o[0]});
const rigThen=(S,a,rest)=>{let i=0;S.rng.d6=()=>i<a.length?a[i++]:rest};
// [01-p82] Bestia contra Bestia: retrocede la MENOR aunque haya ganado
for(const [dA,dB,exp] of [[1,6,'B'],[6,1,'B']]){
  const A=E.mkModel(1,'good','GrandeA',P({F:4,S:9,D:7,W:30,A:1}),0,0,{monster:true}),B=E.mkModel(2,'evil','PequeñaB',P({F:4,S:9,D:7,W:30,A:1}),0,0,{monster:true});
  A.r=1.4;B.r=1.0;A.warBeast={hits:3,crew:[]};B.warBeast={hits:3,crew:[]};B.pos={x:A.r+B.r+0.01,y:0};
  const S=mkS([A,B]);S.priority='good';const a0={...A.pos},b0={...B.pos};rigThen(S,[dA,dB],3);
  try{E.resolveFightT(S,[A,B])}catch(e){}
  const mvA=Math.hypot(A.pos.x-a0.x,A.pos.y-a0.y),mvB=Math.hypot(B.pos.x-b0.x,B.pos.y-b0.y);
  assert(mvB>0.5&&mvA<0.01,'dados '+dA+'/'+dB+': retrocede la menor (B): A '+mvA.toFixed(2)+' B '+mvB.toFixed(2));
}

// Mithril Crown [02-p156]: 4+ => Goblins de Moria a <=3" (y Groblog) +1 Pelea; 3 no basta; a 3.0" exacto cuenta, a 3.1 no
{const A=require('../engine/armies');let id=9000;const mk=(n,x)=>A.build(E,id++,'evil',n,x,0,{});
 for(const [d,gap,exp] of [[4,3,1],[3,3,0],[4,3.2,0]]){
  const g=mk('Groblog',0),w=mk('Moria Goblin Warrior',0);w.pos={x:g.r+w.r+gap,y:0};
  const S=mkS([g,w]);S.rng.d6=()=>d;const f0=w.P.F;E.ltAurasStartT(S);
  assert.strictEqual(w.P.F-f0,exp,'Mithril dado '+d+' gap '+gap)}}

// Tumbarse cuesta exactamente la mitad de Mv; gatear: máximo 1" [01-p33/p34]
{const TR=require('../engine/terrain');
 const m=E.mkModel(1,'good','A',P({Mv:6}),0,0,{});const S=mkS([m]);
 m.moveAllow=6;m.moved=3;assert.strictEqual(TR.lieDown(S,m),true,'sobra justo la mitad');
 const n=E.mkModel(2,'good','B',P({Mv:6}),0,0,{});const S2=mkS([n]);n.moveAllow=6;n.moved=3.2;assert.strictEqual(TR.lieDown(S2,n),false,'queda menos de la mitad');
 const c=E.mkModel(3,'good','C',P({Mv:6}),0,0,{});const S3=mkS([c]);c.prone=true;c.moveAllow=6;c.moved=0;
 assert.strictEqual(TR.crawl(S3,c,{x:1.0,y:0}),true,'gatear 1" exacto');
 const d=E.mkModel(4,'good','D',P({Mv:6}),0,0,{});const S4=mkS([d]);d.prone=true;d.moveAllow=6;d.moved=0;assert.strictEqual(TR.crawl(S4,d,{x:1.2,y:0}),false,'1,2" no vale')}
console.log('OK cov_gaps');
// Moverse y disparar: -1 al Disparo [01-p40] (estaba dentro de un comentario y no se aplicaba)
{const a=E.mkModel(1,'good','Sh',P({Sh:3}),0,0,{});a.missile='Bow';a.moved=2;const b=E.mkModel(2,'evil','T',P({D:3,W:3}),10,0,{});
 const S=mkS([a,b]);let i=0;const dd=[3,6,6];S.rng.d6=()=>dd[i++];E.shootT(S,a,b);
 assert.strictEqual(S.events.find(e=>e.e==='shootRoll').need,4,'tras moverse Sh 3+ pasa a 4+');
 const c=E.mkModel(3,'good','Sh',P({Sh:3}),0,0,{});c.missile='Bow';c.moved=0;const d=E.mkModel(4,'evil','T',P({D:3,W:3}),10,0,{});
 const S2=mkS([c,d]);i=0;S2.rng.d6=()=>dd[i++];E.shootT(S2,c,d);assert.strictEqual(S2.events.find(e=>e.e==='shootRoll').need,3)}
console.log('OK cov_gaps 2');
