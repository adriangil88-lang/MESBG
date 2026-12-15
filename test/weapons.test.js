const E=require('../engine/game');const assert=require('assert');
const P=(o)=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:3},o);
const seqRng=(S,arr)=>{let i=0;S.rng.d6=()=>{if(i>=arr.length)throw new Error('sin dados');return arr[i++]}};
const mk=(id,side,x,o,w)=>E.mkModel(id,side,'m'+id,P(o||{}),x,0,{weapon:w});
const game=(ms,dec)=>{const S=E.createGame({seed:1,models:ms,decider:dec||((k,c,o)=>o[0])});S.priority='good';return S};
// A dos manos: -1 al Duelo [01-p84]: 4 -1 = 3 pierde contra 4
{const a=mk(1,'good',0,{},{grip:'two'}),b=mk(2,'evil',0.984);const S=game([a,b]);seqRng(S,[4,4]);const w=E.duelRoll(S,[a,b]);assert.notStrictEqual(w,'good'||'x');
 // mismo dado 4: a=3 vs 4 => evil
 assert.strictEqual(w,'evil');console.log('dos manos -1 duelo ok')}
// Forjada por maestros: sin penalización [01-p86]
{const a=mk(1,'good',0,{F:5},{grip:'two',master:true}),b=mk(2,'evil',0.984,{F:4});const S=game([a,b]);seqRng(S,[4,4]);assert.strictEqual(E.duelRoll(S,[a,b]),'good');console.log('forjada ok')}
// A dos manos +1 a Herir [01-p84]: S4 vs D5 = 5+; con 4 +1 = 5 hiere
{const a=mk(1,'good',0,{S:4},{grip:'two'}),v=mk(2,'evil',5,{D:5,W:2});const S=game([a,v]);seqRng(S,[4]);E.strikeAttack(S,a,v,1,0);assert.strictEqual(v.wounds,1);console.log('dos manos +1 herir ok')}
// Sin armas: -1 duelo y -1 herir [01-p85]
{const a=mk(1,'good',0,{S:4},{unarmed:true}),v=mk(2,'evil',5,{D:5,W:2});const S=game([a,v]);seqRng(S,[5]);E.strikeAttack(S,a,v,1,0);assert.strictEqual(v.wounds,2);console.log('desarmado ok')}
// Arma élfica: Buenos ganan el empate con 3-6 [01-p86]
{const a=mk(1,'good',0,{F:4},{elven:true}),b=mk(2,'evil',0.984,{F:4});let r3=0;const S=game([a,b]);seqRng(S,[5,5,3]);assert.strictEqual(E.duelRoll(S,[a,b]),'good');console.log('élfica 3 gana ok')}
// Ataque Perforante [01-p88]: si gana, Fuerza +1
{const a=mk(1,'good',0,{S:3},{kind:'axe'}),v=mk(2,'evil',0.984,{D:5,W:2});const S=game([a,v],(k,c,o)=>k==='specialStrike'&&c.model.id===1?o[1]:o[0]);
 seqRng(S,[6,1,5,6]);E.resolveFight(S,[a,v]);assert(v.wounds<2||!v.alive);console.log('perforante ok')}
// Aturdir [01-p88]: 5+ deja Lucha y Ataques a 1 hasta el final del turno siguiente
{const a=mk(1,'good',0,{},{kind:'staff'}),v=mk(2,'evil',0.984,{F:5,A:3,W:3});const S=game([a,v],(k,c,o)=>k==='specialStrike'&&c.model.id===1?o[1]:o[0]);S.turn=1;
 seqRng(S,[6,1,1,1,5]);E.resolveFight(S,[a,v]);assert(v.stunned&&E.fx(v).F===1&&E.fx(v).A===1);console.log('aturdir ok')}
// Remolino [01-p88]: Lucha 1; si gana, 1 Golpe contra cada enemigo
{const a=mk(1,'good',0,{S:10,F:6},{kind:'flail'}),e1=mk(2,'evil',0.984,{D:1,W:1}),e2=mk(3,'evil',-0.984,{D:1,W:1});const S=game([a,e1,e2],(k,c,o)=>k==='specialStrike'&&c.model.id===1?o[1]:o[0]);
 seqRng(S,[6,1,1,6,6,6,6,6]);E.resolveFight(S,[a,e1,e2]);assert(!e1.alive&&!e2.alive);console.log('remolino ok')}
// Finta/Estocada: Lucha menor -> Estocada; si pierde, impacto F2 [01-p88]
{const a=mk(1,'good',0,{F:3,D:1,W:3},{kind:'sword'}),b=mk(2,'evil',0.984,{F:4});let opt=null;const S=game([a,b],(k,c,o)=>{if(k==='specialStrike'&&c.model===a){opt=o[1];return o[1]}return o[0]});
 seqRng(S,[1,6,6,6,6]);E.resolveFight(S,[a,b]);assert.strictEqual(opt,'stab');assert(S.events.some(e=>e.e==='stabRecoil'));console.log('estocada ok')}
// Lanza [01-p87]: +1 herir si cargó (caballería)
{const c=E.mkRider(1,'good','c',P({S:4}),0,0,{mount:{kind:'horse',P:{Mv:10,F:2,S:3,D:4,A:0,W:1,C:0}},weapon:{lance:true}});c.charged=true;const v=mk(2,'evil',5,{D:5,W:2});const S=game([c,v]);seqRng(S,[4]);
 E.strikeAttack(S,c,v,1,0);assert.strictEqual(v.wounds,1);console.log('lanza ok')}
console.log('armas cuerpo a cuerpo ok');
// Arma arrojadiza al cargar [01-p89]: se detiene a 1", tira sin -1, el objetivo sobrevive: completa la carga; cuenta como disparo del turno [06-p40]
{const E=require('../engine/game'),assert=require('assert');
 const P=o=>Object.assign({Mv:6,F:4,Sh:3,S:3,D:3,A:1,W:1,C:5,I:1,M:0,Wi:0,Fa:0},o);
 const a=E.mkModel(1,'good','A',P({}),0,0,{missile:'Throwing weapon'}),b=E.mkModel(2,'evil','B',P({W:3}),5,0,{});
 const S=E.createGame({seed:1,models:[a,b],decider:(k,x,o)=>k==='throwOnCharge'?true:o[0]});
 let seq=[3,6,1,1,1,1];S.rng.d6=()=>seq.length?seq.shift():1;
 a.moveAllow=6;a.moved=0;a.missile='Throwing weapon';
 E.applyMoveAction(S,a,{kind:'charge',target:b,dest:{x:4,y:0}});assert.ok(a.fired&&a.shotDone);assert.ok(a.charged||b.alive===false||Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)<=a.r+b.r+0.05)}
console.log('arrojadiza al cargar ok');
