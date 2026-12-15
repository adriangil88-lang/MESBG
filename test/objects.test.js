'use strict';const assert=require('assert');const E=require('../engine/game');const M=require('../engine/matched');
const P=o=>Object.assign({Mv:6,F:4,S:3,D:5,A:1,W:1,C:5,I:1,M:0,W0:0,Fa:0},o);
const mk=(id,side,x,y,o,e)=>E.mkModel(id,side,'m'+id,P(o||{}),x,y,e||{});
const mkS=(ms,dec)=>{const S=E.createGame({seed:1,models:ms,decider:dec||((k,x,o)=>o[0])});S.board={w:48,h:48};return S};
const OB=()=>E.OB;
// Excavar el artefacto: 4+, sin Poder, un modelo por bando y turno; luego recoger [05-p18]
{const a=mk(1,'good',24,24),b=mk(2,'good',24.5,24),e=mk(3,'evil',40,40,{},{hero:true,tier:1});
 const S=mkS([a,b,e],(k,x,o)=>k==='dig'?true:k==='pickUp'?true:o[0]);S.scenario='seize';S.artefact={marker:{x:24,y:24.4}};
 S.rng.d6=()=>3;E.OB.afterAction(S,a);assert.ok(!S.artefact.obj);   // 3: no
 E.OB.afterAction(S,b);assert.ok(!S.artefact.obj);                    // mismo bando, mismo turno: ya hubo intento
 S.turn=2;S.rng.d6=()=>4;E.OB.afterAction(S,a);assert.ok(S.artefact.obj);assert.strictEqual(a.carrying,S.artefact.obj)}
// Pasar una vez; no trabado; soltar [01-p110]
{const a=mk(1,'good',10,10),b=mk(2,'good',11,10),c=mk(3,'good',12,10),e=mk(4,'evil',40,40);
 const S=mkS([a,b,c,e]);const o={id:'x',pos:{x:10,y:10},holder:a};a.carrying=o;
 assert.ok(E.OB.canPass(S,a,b,o));E.OB.pass(S,a,b,o);assert.strictEqual(o.holder,b);assert.ok(!E.OB.canPass(S,b,c,o));   // una pasada por fase
 o.ps=0;e.pos={x:11,y:11};assert.ok(!E.OB.canDrop(S,b,o)&&!E.OB.canPass(S,b,c,o))}   // b está trabado con e: no puede soltar ni pasar
// El que mata en combate se queda con el objeto; otra muerte lo deja caer [01-p110]
{const a=mk(1,'good',10,10),v=mk(2,'evil',11,10,{W:1}),e=mk(3,'evil',40,40);
 const S=mkS([a,v,e]);const o={id:'x',pos:{x:11,y:10},holder:v};v.carrying=o;E.inflictWound(S,v,'combate',a);assert.strictEqual(o.holder,a);
 const w=mk(5,'evil',20,20,{W:1}),S2=mkS([mk(6,'good',0,0),w,e]);const o2={id:'y',pos:{},holder:w};w.carrying=o2;E.inflictWound(S2,w,'disparo',null);assert.strictEqual(o2.holder,null);assert.strictEqual(o2.pos.x,20)}
// Reliquia: buscar 6 la halla; 1-5 retira; el último automático; reliquia de poder no se suelta; 1 = transfixed [05-p22]
{const a=mk(1,'good',10,10),e=mk(2,'evil',40,40);const S=mkS([a,e],(k,x,o)=>k==='search'?true:o[0]);S.scenario='heirloom';S.objectives=[{x:10,y:10.4},{x:30,y:30}];
 S.rng.d6=()=>3;E.OB.afterAction(S,a);assert.ok(S.objectives[0].removed&&!S.relicObj);
 S.turn=2;a.pos={x:30,y:30.4};E.OB.afterAction(S,a);assert.ok(S.relicObj&&S.relicObj.holder===a);   // era el último: sin tirar
 assert.ok(!E.OB.canDrop(S,a,S.relicObj));S.rng.d6=()=>1;E.OB.turnStart(S);assert.ok(a.transfixed)}
// Salida del tablero con el artefacto por el borde rival [05-p18]
{const a=mk(1,'good',24,46,{Mv:6}),e=mk(2,'evil',2,2,{},{hero:true,tier:1});const S=mkS([a,e]);S.scenario='seize';S.artefact={obj:{id:'artefact',pos:{},holder:a}};a.carrying=S.artefact.obj;a.moveAllow=6;a.moved=0;
 assert.ok(E.OB.exitOptions(S,a).some(o=>o.edge==='N'));E.applyMoveAction(S,a,{kind:'exitBoard',edge:'N'});assert.strictEqual(S.artefact.escapedBy,'good');
 const b=mk(3,'good',24,30);const S2=mkS([b,e]);S2.scenario='seize';S2.artefact={obj:{holder:b,pos:{}}};b.carrying=S2.artefact.obj;b.moveAllow=6;b.moved=0;assert.strictEqual(E.OB.exitOptions(S2,b).length,0)}
console.log('objetos ok');
