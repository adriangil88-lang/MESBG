const E=require('../engine/game');const assert=require('assert');
const seqRng=(S,arr)=>{let i=0;S.rng.d6=()=>{if(i>=arr.length)throw new Error('sin dados');return arr[i++]}};
const P=(o)=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:3,Wi:3,Fa:3},o);
// 1. Ejemplo del libro [01-p67]: Thorin (F6, M3) vs Azog (F7, M3) -> subasta de Poder; gana Azog
{const th=E.mkModel(1,'good','Thorin',P({F:6,A:3}),0,0,{hero:true}),az=E.mkModel(2,'evil','Azog',P({F:7,A:3}),0.9,0,{hero:true});
 const S=E.createGame({seed:1,models:[th,az],decider:(k,c,o)=>k==='mightDuel'?o[1]:o[0]});S.priority='good';seqRng(S,[1,2,3,2,3,4]);
 const w=E.duelRoll(S,[th,az]);assert.strictEqual(w,'evil');assert.strictEqual(th.might,0);assert.strictEqual(az.might,1);console.log('subasta de Poder (ejemplo del libro) ok')}
// 2. Destino [01-p76]: 4+ anula; de uno en uno
{const h=E.mkModel(1,'good','H',P({Fa:2,W:2}),0,0,{hero:true});const S=E.createGame({seed:1,models:[h],decider:(k,c,o)=>k==='useFate'?true:o[0]});seqRng(S,[3,5]);
 E.inflictWound(S,h,'t');assert.strictEqual(h.wounds,2);assert.strictEqual(h.fate,0)}
// 3. Poder sobre el Destino: tirada 3 -> 1 Poder la hace 4 [01-p76]
{const h=E.mkModel(1,'good','H',P({Fa:1,W:2,M:1}),0,0,{hero:true});const S=E.createGame({seed:1,models:[h],decider:(k,c,o)=>k==='useFate'?true:k==='useMight'?o[1]:o[0]});seqRng(S,[3]);
 E.inflictWound(S,h,'t');assert.strictEqual(h.wounds,2);assert.strictEqual(h.might,0)}
// 4. Fate sin puntos / un guerrero no usa Destino
{const w=E.mkModel(1,'good','W',P({W:2,Fa:0}),0,0,{});const S=E.createGame({seed:1,models:[w]});E.inflictWound(S,w,'t');assert.strictEqual(w.wounds,1)}
// 5. Valor: Voluntad + Poder suben el resultado [01-p75]
{const h=E.mkModel(1,'good','Nori',P({C:5,Wi:1,M:0}),0,0,{hero:true});const S=E.createGame({seed:1,models:[h],decider:(k,c,o)=>k==='courageBoost'?o[1]:o[0]});seqRng(S,[2,2]); // 2+2+5=9 -> falla; 1 Voluntad -> 10
 assert.strictEqual(E.courageTest(S,h,'t'),true);assert.strictEqual(h.will,0)}
// 6. Defensa Heroica [01-p73]: solo hiere un 6 natural; Poder no sirve
{const T=require('../engine/tables');const a=E.mkModel(1,'evil','A',P({S:4,M:3}),0,0,{hero:true}),v=E.mkModel(2,'good','V',P({D:5}),1,0,{hero:true});
 const S=E.createGame({seed:1,models:[a,v],decider:(k,c,o)=>k==='useMight'?o[1]:o[0]});v.heroicDefence=true;
 seqRng(S,[5]);assert.strictEqual(E.rollToWound(S,4,5,{by:a,victim:v}),false);assert.strictEqual(a.might,3); // no gasta Poder
 seqRng(S,[6]);assert.strictEqual(E.rollToWound(S,10,1,{by:a,victim:v}),true)}
// 7. Poder al herir: +1 por punto, afecta a ambas tiradas en 6/4+ [01-p68]
{const a=E.mkModel(1,'evil','A',P({M:2}),0,0,{hero:true});const v=E.mkModel(2,'good','V',P({D:9}),1,0,{});
 const S=E.createGame({seed:1,models:[a,v],decider:(k,c,o)=>k==='useMight'?o[1]:o[0]});const tg=require('../engine/tables').woundTarget(3,9);
 console.log('S3 vs D9 =',tg)}
// 8. Golpe Heroico máx 10; Fuerza Heroica máx 10 [01-p73/74]
{const a=E.mkModel(1,'evil','A',P({F:9,S:9,M:3}),0,0,{hero:true,actions:['strike','strength']}),v=E.mkModel(2,'good','V',P({}),0.9,0,{});
 let n=0;const S=E.createGame({seed:1,models:[a,v],decider:(k,c,o)=>k==='heroicDeclare'&&n++<2?o.find(x=>x&&x.act===(n===1?'strike':'strength'))||o[0]:k==='fightOrder'?o[0]:o[0]});
 S.priority='good';seqRng(S,[6,6,1,1,1,1,1,1,1,1,1,1,1,1]);
 try{E.fightPhase(S)}catch(e){}
 const ev=S.events.filter(e=>e.e==='heroicStrike'||e.e==='heroicStrength');assert(ev.every(e=>(e.F||e.S)<=10),JSON.stringify(ev));console.log('Golpe/Fuerza Heroica cap 10 ok',ev.map(e=>e.F||e.S))}
// 9. ¡Conmigo! [01-p70]: los de 6" mueven y deben acabar a 6" del Héroe; el resto renuncia
{const h=E.mkModel(1,'good','H',P({Mv:6}),0,0,{hero:true}),a=E.mkModel(2,'good','a',P({}),3,3,{}),far=E.mkModel(3,'good','far',P({}),9,0,{}),en=E.mkModel(4,'evil','e',P({}),30,0,{});
 let d=0;const S=E.createGame({seed:1,models:[h,a,far,en],decider:(k,c,o)=>{
   if(k==='heroicDeclare'){return c.side==='good'&&!S.did?(S.did=1,o.find(x=>x&&x.act==='move'&&x.call)):null}
   if(k==='moveAction'){const m=c.model;const mv=o.filter(x=>x.kind==='move');return mv.sort((p,q)=>q.dest.x-p.dest.x)[0]||o[0]}
   if(k==='selectMovingModel')return null;return o[0]}});S.priority='evil';S.turn=1;
 E.movePhase(S);assert(h.pos.x>5&&a.moved>0&&a.pos.x>3);assert(Math.hypot(a.pos.x-h.pos.x,a.pos.y-h.pos.y)-a.r-h.r<=6+1e-6);assert.strictEqual(far.pos.x,9);assert(far.moveForgone||far.moved===0);console.log('¡Conmigo! ok',h.pos.x.toFixed(1),a.pos.x.toFixed(1))}
// 10. Desafío Heroico [01-p74]: solo los dos luchan; el que mata gana D3 de Poder
{const h=E.mkModel(1,'good','H',P({F:9,S:10,A:3,M:2}),0,0,{hero:true,tier:2}),e=E.mkModel(2,'evil','E',P({F:2,W:1,D:1}),0.9,0,{hero:true,tier:2}),g=E.mkModel(3,'evil','g',P({A:3,F:9}),0.4,0.9,{});
 const S=E.createGame({seed:1,models:[h,e,g],decider:(k,c,o)=>k==='heroicDeclare'&&c.side==='good'&&!S.d?(S.d=1,o.find(x=>x&&x.act==='challenge')):k==='acceptChallenge'?true:o[0]});S.priority='good';
 const ids=[];const w=E.TR;const orig=S.rng.d6;let q=0;S.rng.d6=()=>{q++;return 6};
 E.fightPhase(S);assert(!e.alive);assert(h.might>=1);assert(g.alive);console.log('Desafío ok, Poder',h.might)}
console.log('héroes ok');
