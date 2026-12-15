const E=require('../engine/game'),assert=require('assert');
const seqRng=(S,arr)=>{let i=0;S.rng.d6=()=>{if(i>=arr.length)throw new Error('sin dados');return arr[i++]}};
const P=(o)=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:0,Wi:0,Fa:0},o);
// ponerse el Anillo: invisible, sin ZC
{const f=E.mkModel(1,'good','Frodo',P({}),0,0,{hero:true});f.ring=true;const g=E.mkModel(2,'evil','G',P({}),5,0,{});
 const S=E.createGame({seed:1,models:[f,g],decider:(k,c,o)=>k==='ringPutOn'?true:o[0]});E.ringStart?0:0;require('../engine/ring').ringStart(S,f,{mightBoost:E.mightBoost,courageTest:E.courageTest});
 assert(f.ringWorn&&f.invisible);assert.strictEqual(E.hasCZ(S,f),false)}
// Voluntad de Sauron: 1-2 mueve el rival
{const f=E.mkModel(1,'good','Frodo',P({}),0,0,{hero:true});f.ring=true;f.ringWorn=true;f.invisible=true;const S=E.createGame({seed:1,models:[f],decider:(k,c,o)=>k==='ringRemove'?false:o[0]});seqRng(S,[2]);
 require('../engine/ring').ringStart(S,f,{mightBoost:E.mightBoost,courageTest:E.courageTest});assert(f.ringOpp)}
// Cargar contra invisible: Valor con -1 por pulgada [01-p91]
{const f=E.mkModel(1,'good','Frodo',P({}),0,0,{hero:true});f.ring=true;f.ringWorn=true;f.invisible=true;const a=E.mkModel(2,'evil','A',P({C:5}),5.9,0,{sr:{Fearless:true}});
 const S=E.createGame({seed:1,models:[f,a],decider:(k,c,o)=>o[0]});seqRng(S,[4,4]);S.turn=1;
 E.applyMoveAction(S,a,{kind:'charge',target:f,dest:{x:1.2,y:0}});assert(a.pos.x>5,'falla: 4+4+5-4=9');}
console.log('anillo ok');
