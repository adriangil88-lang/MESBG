const E=require('../engine/game');const assert=require('assert');
const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:3};
function setup(terrain,dest,seedRolls){const a=E.mkModel(1,'good','a',P,0,0);a.height=1;const S=E.createGame({seed:1,models:[a],decider:()=>null});S.terrain=terrain;
  if(seedRolls){let i=0;S.rng.d6=()=>seedRolls[i++%seedRolls.length]}return{S,a,r:()=>E.tryMove(S,a,dest)}}
// difícil: 4" en abierto + 2" dentro cuenta 4 => mover 6" gasta 8 -> no llega
{const {S,a}=setup([{type:'difficult',c:{x:4,y:0},r:2}],{x:6,y:0});const r=E.tryMove(S,a,{x:6,y:0});assert(!r.ok,'difícil doble');
 const r2=E.tryMove(S,a,{x:3,y:0});assert(r2.ok&&Math.abs(r2.used-4.49)<0.15,'usado '+JSON.stringify(r2))} // 2 abierto + 1 dentro(x2=2)... 
// muro bajo (0.4 < 0.5): sin prueba
{const {S,a,r}=setup([{type:'obstacle',a:{x:2,y:-5},b:{x:2,y:5},h:0.4}],{x:4,y:0});const q=r();assert(q.ok&&a.pos.x===4&&!a.jumped)}
// muro 1": Saltar. tirada 3 => cruza y no mueve más
{const {S,a,r}=setup([{type:'obstacle',a:{x:2,y:-5},b:{x:2,y:5},h:1}],{x:4,y:0},[3]);const q=r();assert(q.ok&&a.pos.x>2&&a.pos.x<2.6&&a.moved===a.moveAllow&&a.jumped,'salto 2-5')}
// tirada 1 => no cruza
{const {S,a,r}=setup([{type:'obstacle',a:{x:2,y:-5},b:{x:2,y:5},h:1}],{x:4,y:0},[1]);r();assert(a.pos.x<2,'fallo')}
// tirada 6 => sigue
{const {S,a,r}=setup([{type:'obstacle',a:{x:2,y:-5},b:{x:2,y:5},h:1}],{x:4,y:0},[6]);r();assert(a.pos.x===4,'6 sigue')}
// caída: 1" de altura propia, cae 3" => 1 + 2 impactos F3
{const {S,a}=setup([]);let hits=0;const n=E.TR.fallDamage(S,a,3,()=>hits++);assert.strictEqual(n,3);assert(a.prone)}
// levantarse cuesta la mitad
{const {S,a}=setup([]);a.prone=true;assert(E.TR.standUp(S,a)&&a.moved===3&&!a.prone)}
console.log('terreno ok');
// Reglas especiales de movimiento [01-p105,p107,p108]
{const E=require('../engine/game'),TT=require('../engine/terrain'),assert=require('assert');
 const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:5,M:0,Wi:0,Fa:0};
 const mk=(sr)=>{const m=E.mkModel(1,'good','M',P,0,0,{sr});const S=E.createGame({seed:1,models:[m],decider:(k,c,o)=>o[o.length-1]});S.terrain=[{type:'difficult',kind:'wood',c:{x:3,y:0},r:2}];return{m,S}};
 let {m,S}=mk({});assert(TT.difficultExtra(S,m,[{x:0,y:0},{x:6,y:0}])>0);
 ({m,S}=mk({'Woodland Creature':true}));assert.strictEqual(TT.difficultExtra(S,m,[{x:0,y:0},{x:6,y:0}]),0);
 ({m,S}=mk({'Swift Movement':true}));assert.strictEqual(TT.difficultExtra(S,m,[{x:0,y:0},{x:6,y:0}]),0);
 ({m,S}=mk({'Cave Dweller':true}));S.rng.d6=()=>1;assert.strictEqual(TT.moveTest(S,m,'jump').res,'ok'); // 1+1=2
 ({m,S}=mk({'Mountain Dweller':true}));let q=[1,6];S.rng.d6=()=>q.shift();assert.strictEqual(TT.moveTest(S,m,'climb').res,'swift');
 console.log('especiales de movimiento ok')}
