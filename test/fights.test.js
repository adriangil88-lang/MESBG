const E=require('../engine/game');const assert=require('assert');
const P=(o)=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:5},o);const D=0.984;
const seqRng=(S,arr)=>{let i=0;S.rng.d6=()=>{if(i>=arr.length)throw new Error('sin dados');return arr[i++]}};
const mk=(id,side,x,y,o)=>E.mkModel(id,side,'m'+id,P(o||{}),x,y,{});
// 1. Cadena G1-E1,G1-E2,G2-E2: se emparejan 1 contra 1 [01-p27]
{const g1=mk(1,'good',0,0),g2=mk(2,'good',1.9,0),e1=mk(3,'evil',-D,0),e2=mk(4,'evil',D,0);
 const S=E.createGame({seed:1,models:[g1,g2,e1,e2]});const f=require('../engine/game');
 // g1 toca a e1 y e2; g2 toca a e2 (d=0.916 <0.984 => solape; separamos)
 g2.pos.x=D+D;const F=E.buildFights?E.buildFights(S):null;assert(F);assert.strictEqual(F.length,2);assert(F.every(x=>x.length===2));console.log('emparejado 1v1 ok')}
// 2. Uno contra tres: un solo Combate 3 contra 1 [01-p48]
{const g=mk(1,'good',0,0);const ev=[0,2,4].map((k,i)=>{const a=k*Math.PI/3;return mk(2+i,'evil',D*Math.cos(a),D*Math.sin(a))});
 const S=E.createGame({seed:1,models:[g,...ev]});const F=E.buildFights(S);assert.strictEqual(F.length,1);assert.strictEqual(F[0].length,4);console.log('1 contra 3 ok')}
// 3. Hacer sitio [01-p47]: derrotado rodeado por amigos; uno se aparta y evita ser Atrapado
{const L=mk(1,'good',0,0),W=mk(2,'evil',-D,0);const fr=[-120,-60,0,60,120].map((a,i)=>{const r=a*Math.PI/180;return mk(10+i,'good',D*Math.cos(r),D*Math.sin(r))});
 let used=0;const S=E.createGame({seed:1,models:[L,W,...fr],decider:(k,c,o)=>{if(k==='makeWay'){used++;return o[1]}return o[0]}});
 S.priority='evil';seqRng(S,[1,6,1]);E.resolveFight(S,[L,W]);
 assert(used===1&&S.events.some(e=>e.e==='makeWay'),'hacer sitio');assert(S.events.some(e=>e.e==='backAway'&&e.dist===1));assert(L.alive===false||L.wounds>=0);console.log('Hacer sitio ok')}
// 4. Si no se hace sitio (opcional), queda Atrapado: 2 Golpes por Ataque [01-p48]
{const L=mk(1,'good',0,0,{W:5,D:10}),W=mk(2,'evil',-D,0,{S:10});const fr=[-120,-60,0,60,120].map((a,i)=>{const r=a*Math.PI/180;return mk(10+i,'good',D*Math.cos(r),D*Math.sin(r))});
 const S=E.createGame({seed:1,models:[L,W,...fr],decider:(k,c,o)=>o[0]});S.priority='evil';seqRng(S,[1,6,6,6]);E.resolveFight(S,[L,W]);
 assert.strictEqual(L.wounds,3,'dos golpes');console.log('Atrapado = 2 Golpes ok')}
console.log('combates ok');
// Orden de declaración de Golpes Especiales: Prioridad primero; el rival responde sabiendo lo declarado [06-p1]
{const E=require('../engine/game'),assert=require('assert');
 const P=o=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:2,C:5,I:1,M:0,Wi:0,Fa:0},o);
 const a=E.mkModel(1,'good','A',P({}),0,0,{weapon:{kind:'axe',grip:'1h'}}),b=E.mkModel(2,'evil','B',P({}),0.9,0,{weapon:{kind:'hammer',grip:'1h'}});
 const calls=[];const S=E.createGame({seed:2,models:[a,b],decider:(k,x,o)=>{if(k==='specialStrike'){calls.push([x.model.side,x.seenOpp,o.length]);return o[1]}return o[0]}});
 S.priority='evil';S.rng.d6=()=>3;E.fightPhase(S);
 assert.strictEqual(calls[0][0],'evil');assert.strictEqual(calls[0][1],false);assert.strictEqual(calls[1][0],'good');assert.strictEqual(calls[1][1],true)}
console.log('orden golpes especiales ok');
