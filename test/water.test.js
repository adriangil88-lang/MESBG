'use strict';
// [01-p110] Agua: poco profunda = terreno difícil (salvo caballos, Wargs, Caballería y Monstruos), profunda = prueba de Nadar
const E=require('../engine/game'),TR=require('../engine/terrain'),assert=require('assert');
const P=o=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:3},o);
const seq=(S,a)=>{let i=0;S.rng.d6=()=>{if(i>=a.length)throw new Error('sin dados');return a[i++]}};
const mk=(id,x,o,opt)=>E.mkModel(id,'good','m'+id,P(o),x,0,opt||{});
const game=(ms,terr)=>{const S=E.createGame({seed:1,models:ms,decider:(k,c,o)=>o[0]});S.terrain=terr;return S};
const shallow=[{type:'difficult',kind:'water',c:{x:6,y:0},r:3}];
const deep=[{type:'difficult',kind:'water',deep:true,c:{x:5,y:0},r:2}];
// poco profunda: terreno difícil para Infantería
{const a=mk(1,0),S=game([a],shallow);const x=TR.difficultExtra(S,a,[{x:3,y:0},{x:6,y:0}]);assert(x>2.5,'cuenta doble en agua poco profunda: '+x)}
// la Caballería, los Monstruos y los Wargs la ignoran
{const c=mk(2,0,{},{});c.cav=true;const S=game([c],shallow);assert.strictEqual(TR.difficultExtra(S,c,[{x:3,y:0},{x:6,y:0}]),0,'Caballería');
 const mo=mk(3,0);mo.kw=['Monster'];assert.strictEqual(TR.difficultExtra(S,mo,[{x:3,y:0},{x:6,y:0}]),0,'Monstruo');
 const w=mk(4,0);w.kw=['Warg'];assert.strictEqual(TR.difficultExtra(S,w,[{x:3,y:0},{x:6,y:0}]),0,'Warg')}
// Movimiento Veloz ignora el terreno difícil pero no el agua [01-p108]
{const a=mk(5,0);a.sr={'Swift Movement':true};const S=game([a],shallow);assert(TR.difficultExtra(S,a,[{x:3,y:0},{x:6,y:0}])>2.5,'agua también cuenta')}
// agua profunda: al entrar prueba de Nadar; 1 = se ahoga
{const a=mk(6,0),S=game([a],deep);seq(S,[1]);S.spec=0;a.moveAllow=8;a.moved=0;E.tryMoveT(S,a,{x:8,y:0});assert(!a.alive,'se hunde con 1')}
// 2-5: puede mover la mitad de lo que le queda tras entrar
{const a=mk(7,0),S=game([a],deep);seq(S,[3]);a.moveAllow=8;a.moved=0;E.tryMoveT(S,a,{x:8,y:0});
 // entra en x=2.5 (borde 3-0.49): le quedan 5.5; mitad = 2.75
 assert(a.alive&&a.pos.x<5.6&&a.pos.x>4.9,'solo mueve la mitad del resto: x='+a.pos.x)}
// 6: todo su movimiento
{const a=mk(8,0),S=game([a],deep);seq(S,[6]);a.moveAllow=8;a.moved=0;E.tryMoveT(S,a,{x:8,y:0});assert(a.alive&&Math.abs(a.pos.x-8)<1e-6,'nada fuerte: llega')}
// modificadores: montado +1, escudo -1, armadura pesada -1, estandarte -1
{const a=mk(9,5),S=game([a],deep);a.weapon={shield:true};a.armKind='heavy';a.banner='b';seq(S,[3]);assert.strictEqual(TR.swimTest(S,a),'sink','3-3=0 se hunde')}
{const a=mk(10,5),S=game([a],deep);a.cav=true;seq(S,[1]);assert.strictEqual(TR.swimTest(S,a),'half','montado: 1+1=2 nada')}
// no se dispara desde agua profunda
{const a=mk(11,5,{},{missile:'Bow'}),S=game([a],deep);assert.strictEqual(E.canShootT(S,a),false,'sin disparo en agua profunda')}
console.log('OK water');
