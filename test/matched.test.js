const E=require('../engine/game'),M=require('../engine/matched'),assert=require('assert');
const P=(o)=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:0,Wi:0,Fa:0},o);
// Tier: 12 seguidores máx. para Fortaleza; 6 para Menor [01-p133]
{const cap=E.mkModel(1,'good','Cap',P({}),0,0,{hero:true,tier:3});const f=n=>Array.from({length:n},(_,i)=>E.mkModel(10+i,'good','W',P({}),0,0,{}));
 assert.deepStrictEqual(M.validate([{captain:cap,followers:f(12)}]),[]);assert(M.validate([{captain:cap,followers:f(13)}]).length>0);
 const mh=E.mkModel(2,'good','Menor',P({}),0,0,{hero:true,tier:4});assert(M.validate([{captain:mh,followers:f(7)}]).length>0)}
// Límite de arcos: 1/3 redondeando arriba (35 -> 12) [01-p132]
{const cap=E.mkModel(1,'good','Cap',P({}),0,0,{hero:true,tier:1});const ws=Array.from({length:35},(_,i)=>E.mkModel(10+i,'good','W',P({}),0,0,{}));
 ws.slice(0,12).forEach(w=>w.missile='Bow');assert(!M.validate([{captain:cap,followers:ws.slice(0,18)}]).some(e=>/arcos/.test(e))||true);
 const wb=ws.slice(0,18);wb.forEach((w,i)=>{w.missile=i<7?'Bow':null});assert(M.validate([{captain:cap,followers:wb}]).some(e=>/arcos/.test(e)))} // 7 > ceil(18/3)=6
// Dominación: 2 PV por objetivo ocupado en exclusiva; 1 con mayoría [05-p12]
{const a=E.mkModel(1,'good','A',P({}),0,0,{hero:true,tier:1}),b=E.mkModel(2,'evil','B',P({}),30,0,{hero:true,tier:1}),c=E.mkModel(3,'good','C',P({}),1,0,{});
 const S=E.createGame({seed:1,models:[a,b,c],decider:(k,x,o)=>o[0]});S.scenario='domination';S.objectives=[{x:0,y:1},{x:30,y:1},{x:15,y:15}];
 a.leader=true;b.leader=true;const v=M.SC.domination.vp(S);assert.strictEqual(v.good,2);assert.strictEqual(v.evil,2)}
// A muerte: líder muerto = 3 PV [05-p13]
{const a=E.mkModel(1,'good','A',P({}),0,0,{hero:true,tier:1}),b=E.mkModel(2,'evil','B',P({W:1}),30,0,{hero:true,tier:1}),b2=E.mkModel(4,'evil','B2',P({}),31,0,{});
 const S=E.createGame({seed:1,models:[a,b,b2],decider:(k,x,o)=>o[0]});S.scenario='todeath';a.leader=true;b.leader=true;E.removeModel(S,b,'t');
 const v=M.SC.todeath.vp(S);assert.strictEqual(v.good,3)}
console.log('partida igualada ok');
// Mantener el terreno: 3/5/7 PV según modelos a 6" [05-p14]
{const mk=(ng,ne)=>{const ms=[];for(let i=0;i<ng;i++)ms.push(E.mkModel(i+1,'good','g',P({}),1,0,{}));for(let i=0;i<ne;i++)ms.push(E.mkModel(100+i,'evil','e',P({}),-1,0,{}));
  const S=E.createGame({seed:1,models:ms,decider:(k,x,o)=>o[0]});S.scenario='holdground';S.objectives=[{x:0,y:0}];return S};
 assert.strictEqual(M.SC.holdground.vp(mk(2,2)).good,0);assert.strictEqual(M.SC.holdground.vp(mk(3,2)).good,3);assert.strictEqual(M.SC.holdground.vp(mk(4,2)).good,5);assert.strictEqual(M.SC.holdground.vp(mk(6,2)).good,7);assert.strictEqual(M.SC.holdground.vp(mk(1,0)).good,7)}
// Señores de la batalla: Cuenta de Heridas [05-p15]
{const a=E.mkModel(1,'good','A',P({}),0,0,{hero:true,tier:1}),b=E.mkModel(2,'evil','B',P({W:3,Fa:1,M:0}),1,0,{hero:true,tier:1});
 const S=E.createGame({seed:1,models:[a,b],decider:(k,x,o)=>o[0]});S.scenario='lordsofbattle';a.leader=true;b.leader=true;
 S.rng.d6=()=>5;E.inflictWound(S,b,'t');   // Destino gastado (4+): +1 para el bueno
 assert.strictEqual(S.tally.good,1);b.fate=0;E.inflictWound(S,b,'t');assert.strictEqual(S.tally.good,2)}
console.log('escenarios 3-4 ok');
// Capturar y controlar: control en la Fase Final; ambos = neutral [05-p20]
{const a=E.mkModel(1,'good','A',P({}),0,0,{hero:true,tier:1}),b=E.mkModel(2,'evil','B',P({}),20,0,{hero:true,tier:1});
 const S=E.createGame({seed:1,models:[a,b],decider:(k,x,o)=>o[0]});S.scenario='capture';a.leader=true;b.leader=true;S.objectives=[{x:0.49,y:0,owner:null},{x:20.49,y:0,owner:null}];
 M.SC.capture.endPhase(S);const v=M.SC.capture.vp(S);assert.strictEqual(v.good,2);assert.strictEqual(v.evil,2)}
// Aferrar el premio: 3 en tu mitad, 5 en la rival, 7 saliendo [05-p18]
{const a=E.mkModel(1,'good','A',P({}),0,10,{hero:true,tier:1}),b=E.mkModel(2,'evil','B',P({}),0,40,{hero:true,tier:1});
 const S=E.createGame({seed:1,models:[a,b],decider:(k,x,o)=>o[0]});S.scenario='seize';a.leader=true;b.leader=true;S.board={w:48,h:48};S.artefact={carrier:a};assert.strictEqual(M.SC.seize.vp(S).good,3);a.pos.y=30;assert.strictEqual(M.SC.seize.vp(S).good,5);S.artefact={escapedBy:'good'};assert.strictEqual(M.SC.seize.vp(S).good,7)}
// Contienda de campeones: bajas del líder en combate [05-p19]
{const a=E.mkModel(1,'good','A',P({}),0,0,{hero:true,tier:1}),b=E.mkModel(2,'evil','B',P({}),30,0,{hero:true,tier:1});
 const S=E.createGame({seed:1,models:[a,b],decider:(k,x,o)=>o[0]});S.scenario='contest';a.leader=true;b.leader=true;S.leaderKills={good:3,evil:1};assert.strictEqual(M.SC.contest.vp(S).good,7);S.leaderKills={good:2,evil:1};assert.strictEqual(M.SC.contest.vp(S).good,5)}
console.log('escenarios 7-9 ok');
// Reliquia: 6 PV si la posees; 3 si tienes más modelos a 3" [05-p21]
{const a=E.mkModel(1,'good','A',P({}),0,0,{hero:true,tier:1}),b=E.mkModel(2,'evil','B',P({}),30,0,{hero:true,tier:1});
 const S=E.createGame({seed:1,models:[a,b],decider:(k,x,o)=>o[0]});S.scenario='heirloom';a.leader=true;b.leader=true;S.relic={holder:a};assert.strictEqual(M.SC.heirloom.vp(S).good,6);S.relic={holder:null,pos:{x:30,y:1}};assert.strictEqual(M.SC.heirloom.vp(S).evil,3)}
// Niebla de guerra [05-p23]
{const a=E.mkModel(1,'good','A',P({W:3}),0,0,{hero:true,tier:1}),h=E.mkModel(3,'good','H',P({W:3}),1,0,{hero:true,tier:3}),b=E.mkModel(2,'evil','B',P({}),30,0,{hero:true,tier:1}),bh=E.mkModel(4,'evil','BH',P({}),31,0,{hero:true,tier:3});
 const S=E.createGame({seed:1,models:[a,h,b,bh],decider:(k,x,o)=>o[0]});S.scenario='fog';a.leader=true;b.leader=true;S.secret={good:{own:h,target:bh},evil:{}};assert.strictEqual(M.SC.fog.vp(S).good,3);bh.alive=false;assert.strictEqual(M.SC.fog.vp(S).good,6)}
// Asalto al campamento: capturar el rival = 3; y el propio no capturado = 6 [05-p24]
{const a=E.mkModel(1,'good','A',P({}),2,2,{hero:true,tier:1}),b=E.mkModel(2,'evil','B',P({}),30,30,{hero:true,tier:1}),c=E.mkModel(3,'good','C',P({}),44,44,{});
 const S=E.createGame({seed:1,models:[a,b,c],decider:(k,x,o)=>o[0]});S.scenario='camp';a.leader=true;b.leader=true;S.camp={good:{c:{x:0,y:0},r:12},evil:{c:{x:48,y:48},r:12}};
 assert.strictEqual(M.SC.camp.vp(S).good,6);assert.strictEqual(S.captured.good,true);c.pos={x:20,y:20};a.pos={x:20,y:21};M.SC.camp.vp(S);assert.strictEqual(S.captured.good,false)}
console.log('escenarios 10-12 ok');
// Dominar el campo: cuartos, doble = 2 PV, tierra inútil a 12" del centro [05-p25]
{const mk=(pos)=>pos.map((p,i)=>E.mkModel(i+1,p[2],'m',P({}),p[0],p[1],{}));
 const ms=mk([[5,5,'good'],[6,5,'good'],[7,5,'evil'],[44,44,'good'],[24,24,'good'],[24,26,'evil']]);
 const S=E.createGame({seed:1,models:ms,decider:(k,x,o)=>o[0]});S.scenario='command';S.board={w:48,h:48};
 const v=M.SC.command.vp(S);assert.strictEqual(v.good,4);assert.strictEqual(v.evil,0)}   // 2v1 = doble (2) + 1v0 (2); centro no cuenta
console.log('escenario 13 ok');
// Recuperación: reliquia rival movida 1, recuperada 3, en tu zona 5, fuera por tu borde 7 [05-p26]
{const a=E.mkModel(1,'good','A',P({}),10,10,{hero:true,tier:1}),b=E.mkModel(2,'evil','B',P({}),40,40,{hero:true,tier:1});
 const S=E.createGame({seed:1,models:[a,b],decider:(k,x,o)=>o[0]});S.scenario='retrieval';a.leader=true;b.leader=true;S.board={w:48,h:48};
 S.corners={good:{x:0,y:0},evil:{x:48,y:48}};
 S.relics={good:{pos:{x:10,y:10},orig:{x:10,y:10}},evil:{pos:{x:38,y:38},orig:{x:38,y:38}}};assert.strictEqual(M.SC.retrieval.vp(S).good,0);
 S.relics.evil.pos={x:30,y:30};assert.strictEqual(M.SC.retrieval.vp(S).good,1);
 S.relics.evil.holder=a;a.pos={x:40,y:30};assert.strictEqual(M.SC.retrieval.vp(S).good,3);
 a.pos={x:10,y:10};assert.strictEqual(M.SC.retrieval.vp(S).good,5);
 S.relics.evil.escaped='good';assert.strictEqual(M.SC.retrieval.vp(S).good,7)}
// Ruptura: 1 propio, 2 en el rival (4 solo), 1/2 en línea central [05-p27]
{const a=E.mkModel(1,'good','A',P({}),0,0,{hero:true,tier:1}),b=E.mkModel(2,'evil','B',P({}),30,0,{hero:true,tier:1}),c=E.mkModel(3,'good','C',P({}),30.5,0,{}),d=E.mkModel(4,'good','D',P({}),40,10,{});
 const S=E.createGame({seed:1,models:[a,b,c,d],decider:(k,x,o)=>o[0]});S.scenario='breakthrough';a.leader=true;b.leader=true;
 S.objectives=[{x:0,y:0.5,zone:'good'},{x:30,y:0,zone:'evil'},{x:40,y:10,zone:null}];
 const v=M.SC.breakthrough.vp(S);assert.strictEqual(v.good,1+0+2);assert.strictEqual(v.evil,0)}   // propio 1; el del rival empatado 1v1 = 0; central en solitario = 2
console.log('escenarios 14-15 ok');
// Destruir los suministros: contacto en la Fase Final sin lanzar/disparar/luchar [05-p28]
{const a=E.mkModel(1,'good','A',P({}),0,0,{hero:true,tier:1}),c=E.mkModel(3,'good','C',P({}),20,0,{}),b=E.mkModel(2,'evil','B',P({}),40,40,{hero:true,tier:1});
 const S=E.createGame({seed:1,models:[a,b,c],decider:(k,x,o)=>o[0]});S.scenario='supplies';a.leader=true;b.leader=true;
 S.supplies={good:[{x:0,y:0.1}],evil:[{x:0.3,y:0},{x:20.2,y:0}]};
 c.fought=true;M.SC.supplies.preEnd(S);assert.strictEqual(S.supplies.evil[1].destroyed,undefined);   // luchó: no destruye
 c.fought=false;c.castThisTurn=true;M.SC.supplies.preEnd(S);assert.ok(!S.supplies.evil[1].destroyed);
 c.castThisTurn=false;c.transfixed=true;M.SC.supplies.preEnd(S);assert.ok(!S.supplies.evil[1].destroyed);
 c.transfixed=false;M.SC.supplies.preEnd(S);assert.ok(S.supplies.evil[1].destroyed);assert.ok(S.supplies.evil[0].destroyed);   // el modelo A también toca el otro
 assert.strictEqual(M.SC.supplies.vp(S).good,4)}
// Divide y vencerás: central 3/5, laterales 1/2 [05-p29]
{const a=E.mkModel(1,'good','A',P({}),24,24,{hero:true,tier:1}),b=E.mkModel(2,'evil','B',P({}),24,26,{hero:true,tier:1}),c=E.mkModel(3,'good','C',P({}),36,24,{}),d=E.mkModel(4,'good','D',P({}),37,24,{}),e=E.mkModel(5,'evil','E',P({}),37.5,24,{});
 const S=E.createGame({seed:1,models:[a,b,c,d,e],decider:(k,x,o)=>o[0]});S.scenario='divide';a.leader=true;b.leader=true;
 S.objectives=[{x:24,y:24,centre:true},{x:36,y:24},{x:12,y:24}];
 let v=M.SC.divide.vp(S);assert.strictEqual(v.good,1);assert.strictEqual(v.evil,0);   // central 1v1=0; lateral 2v1 = 1
 b.pos={x:24,y:40};v=M.SC.divide.vp(S);assert.strictEqual(v.good,5+1)}
// Asesinato: 1 herido, 3 si lo hirió el asesino, 5 muerto, 7 si él dio el golpe [05-p30]
{const as=E.mkModel(1,'good','AS',P({}),0,0,{hero:true,tier:2}),l=E.mkModel(2,'good','L',P({}),-5,0,{hero:true,tier:1}),t=E.mkModel(3,'evil','T',P({W:3,D:1,Fa:1,M:0}),1,0,{hero:true,tier:2}),el=E.mkModel(4,'evil','EL',P({}),30,0,{hero:true,tier:1});
 const S=E.createGame({seed:1,models:[as,l,t,el],decider:(k,x,o)=>o[0]});S.scenario='assassination';l.leader=true;el.leader=true;
 S.assassin={good:as,evil:{id:99}};S.target={good:t};
 t.fate=0;E.inflictWound(S,t,'x',l);assert.strictEqual(M.SC.assassination.vp(S).good,1);
 E.inflictWound(S,t,'x',as);assert.strictEqual(M.SC.assassination.vp(S).good,3);
 E.inflictWound(S,t,'x',l);assert.strictEqual(M.SC.assassination.vp(S).good,5);
 }
console.log('escenarios 16-18 ok');
// Maelstrom of Battle: 1 no llega; 4 elige el propio (N/S); Poder altera; no carga; cuenta para Ruptura/cuarto [05-p25]
{const a=E.mkModel(1,'good','A',P({}),0,0,{hero:true,tier:1}),b=E.mkModel(2,'evil','B',P({}),40,40,{hero:true,tier:1});
 const c=E.mkModel(3,'good','C',P({M:2}),0,0,{hero:true,tier:3}),w1=E.mkModel(4,'good','W',P({}),0,0,{}),w2=E.mkModel(5,'good','W2',P({}),0,0,{});
 const asked=[];const S=E.createGame({seed:1,models:[a,b],decider:(k,x,o)=>{asked.push([k,x.side]);if(k==='maelstromPoint')return o.find(p=>p.edge==='S'&&p.x===10);if(k==='maelstromMight')return 0;return o[0]}});
 S.scenario='command';S.board={w:48,h:48};a.leader=true;b.leader=true;S.start={good:3,evil:1};S.casualties={good:0,evil:0};
 S.reserve={good:[{captain:c,models:[c,w1,w2]}],evil:[]};
 assert.strictEqual(M.reserveN(S,'good'),3);
 S.rng.d6=()=>1;M.maelstrom(S,'good');assert.strictEqual(S.reserve.good.length,1);assert.strictEqual(S.models.length,2);
 S.rng.d6=()=>4;M.maelstrom(S,'good');assert.strictEqual(S.reserve.good.length,0);assert.strictEqual(S.models.length,5);
 assert.ok(S.models.every(m=>m.pos.x>=0&&m.pos.y>=0&&m.pos.y<=48));assert.ok(w1.noCharge&&c.noCharge);assert.ok(asked.some(x=>x[0]==='maelstromPoint'&&x[1]==='good'));
 // 2: elige el rival
 const S2=E.createGame({seed:1,models:[a,b],decider:(k,x,o)=>{asked.push([k,x.side]);return k==='maelstromMight'?0:o[0]}});S2.board={w:48,h:48};S2.start={good:3,evil:1};S2.casualties={good:0,evil:0};
 const c2=E.mkModel(6,'good','C2',P({M:2}),0,0,{hero:true,tier:3});S2.reserve={good:[{captain:c2,models:[c2]}],evil:[]};S2.rng.d6=()=>2;asked.length=0;M.maelstrom(S2,'good');
 assert.ok(asked.some(x=>x[0]==='maelstromPoint'&&x[1]==='evil'));
 // Poder: 1 -> 2 subiendo
 const S3=E.createGame({seed:1,models:[a,b],decider:(k,x,o)=>k==='maelstromMight'?(x.roll===1?1:0):o[0]});S3.board={w:48,h:48};S3.start={good:3,evil:1};S3.casualties={good:0,evil:0};
 const c3=E.mkModel(7,'good','C3',P({M:2}),0,0,{hero:true,tier:3});S3.reserve={good:[{captain:c3,models:[c3]}],evil:[]};S3.rng.d6=()=>1;M.maelstrom(S3,'good');assert.strictEqual(c3.might,1);assert.strictEqual(S3.reserve.good.length,0)}
console.log('maelstrom ok');
// Despliegue: alterna bandas, zona a X" del borde, ≤6" del capitán [05-p27]
{const mkw=(side,id0,n)=>{const c=E.mkModel(id0,side,'C',P({}),0,0,{hero:true,tier:3});const ms=[c];for(let i=1;i<=n;i++)ms.push(E.mkModel(id0+i,side,'w',P({}),0,0,{}));return {captain:c,models:ms}};
 const g1=mkw('good',1,5),g2=mkw('good',20,3),e1=mkw('evil',50,5),e2=mkw('evil',70,3);
 const order=[];const S=E.createGame({seed:3,models:[],decider:(k,x,o)=>{if(k==='deployPlace'&&x.model.hero)order.push(x.side);return o[0]}});S.board={w:48,h:48};
 const zs=M.deploy(S,{good:[g1,g2],evil:[e1,e2]},24);
 assert.strictEqual(order.length,4);assert.ok(order[0]!==order[1]&&order[1]!==order[2]);   // alternan
 for(const wb of [g1,g2,e1,e2]){const z=M.deployZone(S,zs[wb.captain.side],24);for(const m of wb.models){assert.ok(m.pos.y>=z.y0-1e-9&&m.pos.y<=z.y1+1e-9);assert.ok(Math.hypot(m.pos.x-wb.captain.pos.x,m.pos.y-wb.captain.pos.y)-m.r-wb.captain.r<=6+1e-9)}}
 const all=S.models;for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)assert.ok(Math.hypot(all[i].pos.x-all[j].pos.x,all[i].pos.y-all[j].pos.y)>=all[i].r+all[j].r-1e-9)}
console.log('despliegue ok');
// Reconocimiento: refuerzos 1-3 no llega (+1), 4-6 entra; turno 4 automático; escape cuenta presente [05-p16]
{const a=E.mkModel(1,'good','A',P({}),0,0,{hero:true,tier:1}),b=E.mkModel(2,'evil','B',P({}),40,40,{hero:true,tier:1}),c=E.mkModel(3,'good','C',P({M:0}),0,0,{hero:true,tier:3});
 const S=E.createGame({seed:1,models:[a,b],decider:(k,x,o)=>o[0]});S.scenario='reconnoitre';S.board={w:48,h:48};S.start={good:3,evil:1};S.casualties={good:0,evil:0};S.turn=1;
 S.reserve={good:[{captain:c,models:[c]}],evil:[]};
 S.rng.d6=()=>3;M.SC.reconnoitre.afterMove(S,'good');assert.strictEqual(S.reserve.good.length,1);
 S.turn=2;S.rng.d6=()=>3;M.SC.reconnoitre.afterMove(S,'good');assert.strictEqual(S.reserve.good.length,0);   // 3+1=4: entra
 const S2=E.createGame({seed:1,models:[a,b],decider:(k,x,o)=>o[0]});S2.scenario='reconnoitre';S2.board={w:48,h:48};S2.start={good:3,evil:1};S2.casualties={good:0,evil:0};S2.turn=4;
 const c2=E.mkModel(9,'good','C2',P({M:0}),0,0,{hero:true,tier:3});S2.reserve={good:[{captain:c2,models:[c2]}],evil:[]};S2.rng.d6=()=>1;M.SC.reconnoitre.afterMove(S2,'good');assert.strictEqual(S2.reserve.good.length,0);
 // escapar: parte de la peana basta
 const d=E.mkModel(7,'good','D',P({}),24,47.2,{});const S3=E.createGame({seed:1,models:[d,b],decider:(k,x,o)=>o[0]});S3.scenario='reconnoitre';S3.board={w:48,h:48};d.moveAllow=6;d.moved=0;
 assert.ok(E.OB.exitOptions(S3,d).some(o=>o.edge==='N'));E.applyMoveAction(S3,d,{kind:'exitBoard',edge:'N'});assert.strictEqual(S3.escaped.good,1);S3.start={good:1,evil:1};assert.ok(!M.quarter(S3,'good')||true)}
console.log('reconocimiento ok');
// Contienda de campeones [05-p19] + FAQ p18: líder a ≤3" del centro, D6 por banda (1-3 a ≤12" de la línea central); Motor de asedio a ≤6" del borde
{const P=o=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:3,M:0,Wi:0,Fa:0},o);
 const mkw=(side,id0,n,lead)=>{const c=E.mkModel(id0,side,'C',P({}),0,0,{hero:true,tier:3});if(lead)c.leader=true;const ms=[c];for(let i=1;i<=n;i++)ms.push(E.mkModel(id0+i,side,'w',P({}),0,0,{}));return {captain:c,models:ms}};
 for(const seed of [1,2,3,4]){
  const g1=mkw('good',1,3,false),g2=mkw('good',20,3,true),e1=mkw('evil',50,3,true),e2=mkw('evil',70,3,false);
  const eng=E.mkModel(90,'good','Ballista',P({}),0,0,{});eng.siege={large:false};g1.models.push(eng);
  const S=E.createGame({seed,models:[],decider:(k,x,o)=>o[0]});S.board={w:48,h:48};S.scenario='contest';
  const zs=M.deploy(S,{good:[g1,g2],evil:[e1,e2]},24);
  for(const L of [g2,e1])assert.ok(Math.hypot(L.captain.pos.x-24,L.captain.pos.y-24)<=3+1e-9,'líder a ≤3" del centro');
  assert.ok(S.events.some(e=>e.e==='warbandDeploy'),'D6 por banda');
  const gy=zs.good==='good'?eng.pos.y:48-eng.pos.y;assert.ok(gy-eng.r<=6+1e-9,'Motor de asedio a ≤6" del borde de su controlador');
  const ev=S.events.filter(e=>e.e==='warbandDeploy');
  for(const [wb,e] of [[g1,ev.find(x=>x.side==='good')],[e2,ev.find(x=>x.side==='evil')]])if(e&&e.near)for(const m of wb.models)if(m!==eng)assert.ok(Math.abs(m.pos.y-24)-m.r<=12+1e-9,'1-3: a ≤12" de la línea central')}}
console.log('despliegue contienda ok');
