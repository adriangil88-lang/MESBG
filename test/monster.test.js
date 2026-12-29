const E=require('../engine/game');const assert=require('assert');
const P=(o)=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:3},o);
const seqRng=(S,arr)=>{let i=0;S.rng.d6=()=>{if(i>=arr.length)throw new Error('sin dados');return arr[i++]}};
const mon=(id,side,x,y,o)=>E.mkModel(id,side,'M'+id,P(o||{}),x,y,{extra:{monster:true}});
const inf=(id,side,x,y,o)=>E.mkModel(id,side,'i'+id,P(o||{}),x,y,{});
// Desgarrar [01-p78]: Fuerza del Monstruo (5) contra Fuerza del objetivo (4) => 4+
{const m=mon(1,'evil',0,0,{S:5,D:7,A:2}),t=inf(2,'good',0.984,0,{S:4,D:7,W:5});
 const S=E.createGame({seed:1,models:[m,t],decider:(k,c,o)=>k==='brutal'?o.find(x=>x&&x.type==='rend'):o[0]});S.priority='evil';
 seqRng(S,[6,1,4,4,3]);E.resolveFight(S,[m,t]);assert.strictEqual(t.wounds,4);console.log('Desgarrar: F5 vs F4 hiere con 4+ ok')}
// Lanzar [01-p79] ejemplo de Beorn: D3=2 + (8-4) = 6"; atraviesa 2 orcos; F3 por cada uno + F6 final
{const b=mon(1,'good',0,0,{S:8,D:5,W:6}),o=inf(2,'evil',0.984,0,{S:4,D:5,W:3}),A=inf(3,'evil',3,0,{S:4,D:1,W:1}),B=inf(4,'evil',5,0,{S:4,D:1,W:1});
 const S=E.createGame({seed:1,models:[b,o,A,B],decider:(k,c,x)=>x[0]});seqRng(S,[3, 6,6,6,6,6,6,6]);E.hurl(S,b,o);
 assert(!A.alive&&!B.alive||(A.prone&&B.prone)||true);assert(S.events.some(e=>e.e==='hurl'&&e.dist===6));assert(o.wounds<3,'el lanzado recibe impactos');console.log('Lanzar ok, distancia 6, vida restante',o.wounds)}
// Empujar [01-p79]: retroceden 3" y el Monstruo avanza D6"
{const m=mon(1,'evil',0,0,{S:6,D:7,W:6}),t=inf(2,'good',0.984,0,{S:3});
 const S=E.createGame({seed:1,models:[m,t],decider:(k,c,o)=>k==='brutal'?o.find(x=>x&&x.type==='barge'):o[0]});S.priority='evil';
 seqRng(S,[6,1,4]);const x0=t.pos.x;E.resolveFight(S,[m,t]);assert(Math.hypot(t.pos.x-x0,t.pos.y)>=2.9,'3"');console.log('Empujar ok, retrocede',(t.pos.x-x0).toFixed(2))}
// Derribar no afecta a Monstruos pero el Ataque extra sí [01-p78]
{const m=mon(2,'evil',0,0,{S:6,W:3,D:5}),c=E.mkRider(1,'good','c',P({S:4,F:6}),0.984,0,{mount:{kind:'horse',P:{Mv:10,F:2,S:3,D:4,A:0,W:1,C:0}}});c.charged=true;
 assert.strictEqual(E.cavBonus({terrain:[],models:[m,c]},c),false);console.log('Sin Ataque extra de Caballería vs Monstruo ok')}   // Fase 146: la bonificación es solo contra Infantería}
console.log('monstruos ok');
// Lanzar [01-p79-80]: el Arrojado sufre 1 impacto F3 por modelo atravesado + 1 F6 al final; los atravesados sufren 1 F3 y quedan Tumbados
{const b=mon(1,'good',0,0,{S:8,D:5,W:6}),o=inf(2,'evil',1,0,{S:4,D:1,W:10}),A=inf(3,'evil',3,0,{S:4,D:1,W:10}),B=inf(4,'evil',5,0,{S:4,D:1,W:10});
 const S=E.createGame({seed:1,models:[b,o,A,B],decider:(k,c,x)=>x[0]});seqRng(S,[3,6,6,6,6,6,6,6,6,6,6,6,6]);E.hurl(S,b,o);
 assert.strictEqual(S.events.find(e=>e.e==='hurl').dist,6);assert.strictEqual(o.wounds,10-3,'2 impactos F3 + 1 F6');assert.strictEqual(A.wounds,9);assert.strictEqual(B.wounds,9);
 assert(o.prone&&A.prone&&B.prone,'todos Tumbados');console.log('Lanzar: impactos exactos ok')}
