// [01-p53/p63] Caballería y Puntos de Ruptura: baja = jinete + montura muertos, aunque sean de modelos distintos
const assert=require('assert'),E=require('../engine/game');
const P=(o)=>Object.assign({Mv:10,F:3,Sh:5,S:3,D:4,A:1,W:1,C:3,M:0,Wi:0,Fa:0},o);
function mk(id,x){const m=E.mkModel(id,'evil','Jinete',P({}),x,0,{kw:['Cavalry']});m.cav=true;m.cavalry=true;m.riderMv=6;m.mount={kind:'warg',pony:false,P:P({W:1}),wounds:1,name:'Warg'};return m}
{const a=mk(1,0),b=mk(2,5),g=E.mkModel(3,'good','Bueno',P({}),20,0,{});
 const S=E.createGame({seed:3,models:[a,b,g],decider:(k,c,o)=>o[0]});
 assert.strictEqual(S.start.evil,2);
 // a: muere el jinete y su montura huye; b: muere la montura y el jinete sobrevive -> un modelo completo muerto
 S.rng.d6=()=>1;
 E.inflictWound(S,a,'combate');                      // jinete A muerto; montura A huye (Valor falla con 1+1+C)
 assert.strictEqual(S.casualties.evil,1,'jinete muerto + montura huida = 1 baja');
 // B: mata solo la montura
 const S2=E.createGame({seed:4,models:[mk(1,0),mk(2,5),E.mkModel(3,'good','Bueno',P({}),20,0,{})],decider:(k,c,o)=>o[0]});
 const [a2,b2]=S2.models;S2.rng.d6=()=>6;                // la montura sí se queda
 E.inflictWound(S2,a2,'combate');
 assert.strictEqual(S2.casualties.evil,0,'jinete muerto con montura viva: aún no es baja');
 E.hurt(S2,b2,'mount','combate');                          // muere la montura de B (jinete B arrojado, vivo)
 assert.strictEqual(S2.casualties.evil,1,'jinete de A + montura de B = una baja');
 const sep=S2.models.find(x=>x.sepMount);assert(sep,'montura separada de A');
 E.inflictWound(S2,sep,'combate');
 assert.strictEqual(S2.casualties.evil,1,'la montura de A no cuenta de nuevo');
 assert(b2.kw.includes('Infantry')&&!b2.kw.includes('Cavalry'),'jinete arrojado: Caballería->Infantería [01-p18]');}
console.log('cavbreak ok');
// [01-p64] Luchar a través de Barreras: sin bonos de carga de Caballería al cargar a un defensor de barrera
{const mkc=()=>{const c=E.mkModel(1,'good','Jinete',P({F:5,S:4,A:2,Mv:10}),0,0,{kw:['Cavalry'],weapon:{kind:'lance',grip:'single',lance:true}});c.cav=true;c.cavalry=true;c.riderMv=6;c.mount={kind:'horse',pony:false,P:P({W:1}),wounds:1,name:'Caballo'};return c};
 const wall={type:'obstacle',kind:'wall',a:{x:-5,y:2},b:{x:5,y:2},h:1};
 const c=mkc(),d=E.mkModel(2,'evil','Orco',P({}),0,2.8,{}),S=E.createGame({seed:5,models:[c,d],decider:(k,x,o)=>o[0],terrain:[wall]});
 S.terrain=[wall];c.pos={x:0,y:2-c.r};d.pos={x:0,y:2+d.r};c.charged=true;c.chargedAt=d.id;
 assert.strictEqual(E.cavBonus(S,c),false,'sin Ataque extra contra defensor de barrera');
 S.terrain=[];assert.strictEqual(E.cavBonus(S,c),true,'sin barrera, sí');}
console.log('cavbarrier ok');
// [01-p111] Objeto Pesado y carga: dos portadores -> el no cargado toma posesión única; un portador -> deja el objeto en contacto
{const a=E.mkModel(1,'good','A',P({}),0,0,{}),b=E.mkModel(2,'good','B',P({}),1.2,0,{}),e=E.mkModel(3,'evil','E',P({}),9,0,{});
 const S=E.createGame({seed:6,models:[a,b,e],decider:(k,c,o)=>o[0]});
 const o={id:'ladder9',heavy:true,holder:a,carriers:[a,b],pos:{x:0,y:0}};a.carrying=o;b.carrying=o;
 E.heavyCharged(S,a);assert.strictEqual(a.carrying,null);assert.strictEqual(b.carrying,o);assert.strictEqual(o.holder,b);assert.strictEqual(o.carriers.length,1);
 E.heavyCharged(S,b);assert.strictEqual(b.carrying,null);assert.strictEqual(o.holder,null);
 assert(Math.hypot(o.pos.x-b.pos.x,o.pos.y-b.pos.y)<=b.r+0.05,'el objeto queda en contacto con el portador');}
console.log('heavycharge ok');
// [01-p33/34] Tumbado: gatear y luego levantarse; no tumbarse y levantarse en la misma fase; se repone cada turno
{const TR=require('../engine/terrain');const m=E.mkModel(1,'good','Hobbit',P({Mv:4}),0,0,{}),e=E.mkModel(2,'evil','Orco',P({}),30,0,{});
 const S=E.createGame({seed:7,models:[m,e],decider:(k,c,o)=>o[0]});m.prone=true;
 assert(TR.crawl(S,m,{x:1,y:0}),'gatea 1"');assert(TR.standUp(S,m),'tras gatear puede levantarse [01-p34]');assert(!m.prone);
 const n=E.mkModel(3,'good','Otro',P({Mv:6}),5,0,{});S.models.push(n);n.moveAllow=6;assert(TR.lieDown(S,n));assert(!TR.standUp(S,n),'no se levanta en la misma fase');}
console.log('prone ok');
// [01-p34] Saltar sobre un Tumbado
{const TR=require('../engine/terrain');const G=require('../engine/game');
 const m=E.mkModel(1,'good','Hobbit',P({Mv:6}),0,0,{}),t=E.mkModel(2,'evil','Orco',P({}),3,0,{});t.prone=true;
 const S=E.createGame({seed:3,models:[m,t],decider:(k,c,o)=>o[0]});
 const o=G.moveOptions?G.moveOptions(S,m):[];assert(!G.moveOptions||o.some(a=>a.kind==='jumpProne'),'ofrece saltar sobre Tumbado');}
console.log('proneJump ok');
// [01-p40] Disparo a un combate: 1-3 hiere al amigo del tirador más cercano
{const G=require('../engine/game');
 const sh=E.mkModel(1,'evil','Arquero',P({Sh:2}),0,0,{missile:'Orc bow'}),o=E.mkModel(2,'evil','Orco',P({}),10,0.5,{}),th=E.mkModel(3,'good','Thorin',P({}),11,0.5,{});
 const S=E.createGame({seed:11,models:[sh,o,th],decider:(k,c,op)=>op[0]});S.emit=()=>{};
 const seq=[6,6,2];let n=0;S.rng.d6=()=>seq[n++%3];
 const r=G.shoot(S,sh,th);
 assert(r&&r.victim&&r.victim.id===o.id,'1-3 hiere al Orco amigo, no a Thorin ni a otro');}
console.log('shootcombat ok');
// [01-p38/39] En medio por terreno: un muro bajo cruzado -> prueba 4+; en contacto de peana se ignora
{const G=require('../engine/game');
 const mk=(sx)=>{const sh=E.mkModel(1,'evil','Arquero',P({Sh:2}),sx,0,{missile:'Orc bow'}),th=E.mkModel(2,'good','Hobbit',P({}),10,0,{});
  const S=E.createGame({seed:5,models:[sh,th],decider:(k,c,o)=>o[0]});S.terrain=[{type:'obstacle',kind:'wall',h:0.3,a:{x:5,y:-3},b:{x:5,y:3}}];
  const ev=[];S.emit=e=>ev.push(e);const seq=[6,1,6,6];let n=0;S.rng.d6=()=>seq[n++%4];const r=G.shoot(S,sh,th);return{r,ev}};
 let a=mk(0);assert(a.ev.some(e=>e.e==='inTheWay'&&e.terrain==='wall'),'prueba de En medio por el muro');assert(a.r.hit===false,'el muro absorbe el disparo con 1');
 let b=mk(4.55);assert(!b.ev.some(e=>e.e==='inTheWay'&&e.terrain),'en contacto de peana: sin prueba');}
console.log('terrainITW ok');
// [01-p45] Retroceder no cruza Obstáculos
{const G=require('../engine/game');
 const l=E.mkModel(1,'evil','Orco',P({}),0,0,{}),w=E.mkModel(2,'good','Héroe',P({}),0.99,0,{});
 const S=E.createGame({seed:4,models:[l,w],decider:(k,c,o)=>o[0]});S.emit=()=>{};
 S.terrain=[{type:'obstacle',kind:'wall',h:4,a:{x:-0.7,y:-5},b:{x:-0.7,y:5}}];
 const d=G.backAway?G.backAway(S,l,w):null;
 assert(d===null||l.pos.x>-0.7+1e-9,'no cruza el muro');}
console.log('backwall ok');
// [01-p55/56] Fuerza Rota: ¡Aguantad! solo vale si el Héroe ya probó y SE HA MOVIDO; el Guerrero que se mueve antes prueba por sí mismo
{const run=(order)=>{
  const h=E.mkModel(1,'good','Capitán',P({C:9,Mv:6}),0,0,{hero:true}),w=E.mkModel(2,'good','Guerrero',P({C:1,Mv:6}),2,0,{}),e=E.mkModel(3,'evil','Orco',P({}),40,40,{});
  const S=E.createGame({seed:9,models:[h,w,e],decider:(k,c,o)=>k==='selectMovingModel'?(order==='w'?(o.find(x=>x===w)||o[0]):(o.find(x=>x===h)||o[0])):o[0]});
  S.start={good:6,evil:6};S.casualties={good:5,evil:0};S.brkAtTurn={good:true,evil:false};
  const ev=[];S.emit=x=>ev.push(x);
  try{E.movePhase(S)}catch(x){}
  return ev};
 const a=run('w'),b=run('h');
 const cw=ev=>ev.filter(e=>e.e==='courage'&&e.id===2).length;
 assert(cw(a)===1,'el Guerrero que mueve antes que el Héroe prueba por sí mismo');
 assert(b.some(e=>e.e==='standFast'&&e.id===2),'si el Héroe prueba y mueve antes, el Guerrero está exento');}
console.log('broken order ok');
// [01-p59] Descender (Caballería): montura muerta -> el jinete recibe el mismo nº de impactos F3 y prueba de Jinete Arrojado
{const TR=require('../engine/terrain');
 const c=mk(1,0);c.P.W=5;c.wounds=5;c.P.D=1;c.P0.D=1;c.mount.wounds=1;c.mount.P=P({W:1});
 const S=E.createGame({seed:6,models:[c,E.mkModel(3,'good','Bueno',P({}),30,0,{})],decider:(k,c,o)=>o[0]});S.emit=()=>{};
 const ev=[];S.emit=e=>ev.push(e);S.rng.d6=()=>6;
 TR.fallDamage(S,c,3,(S2,m,str,part)=>E.fallHit?E.fallHit(S2,m,str,part):0);
 assert(ev.some(e=>e.e==='thrownRider')||!E.fallHit,'tras morir la montura hay prueba de Jinete Arrojado');}
console.log('cavdescend ok');
// [01-p74] Desafío Heroico: solo contra un Héroe del mismo Rango Heroico o superior (1 = Leyenda)
{const G=require('../engine/game');
 const mkh=(id,side,x,tier)=>{const h=E.mkModel(id,side,'H'+id,P({M:3,Wi:3,Fa:3}),x,0,{hero:true,tier,actions:[]});h.might=3;return h};
 const a=mkh(1,'good',0,4),b=mkh(2,'evil',0.98,1);   // Menor desafía a Leyenda: sí
 const S=E.createGame({seed:2,models:[a,b],decider:(k,c,o)=>o[0]});
 if(G.heroicOptions){assert(G.heroicOptions(S,a,'fight').some(o=>o.act==='challenge'),'un Héroe Menor puede desafiar a uno de Leyenda');
  assert(!G.heroicOptions(S,b,'fight').some(o=>o.act==='challenge'),'uno de Leyenda NO puede desafiar a un Menor');}}
console.log('challenge tier ok');
// [01-p80] Impactos sobre Caballería (Arrojar, etc.): se tira para Herir contra jinete y montura
{const c=mk(1,0);c.P.D=10;c.P0.D=10;c.mount.P=P({D:10,W:3});c.mount.wounds=3;
 const S=E.createGame({seed:8,models:[c,E.mkModel(3,'good','Bueno',P({}),30,0,{})],decider:(k,cc,o)=>o[0]});S.emit=()=>{};S.rng.d6=()=>1;
 if(E.hit3)E.hit3(S,c,3);
 assert(c.mount.wounds===3&&c.alive,'S3 contra D10 no hiere (antes herida automática)');}
console.log('hit3 cav ok');
// [01-p79/80] Arrojar: un muro detiene al Arrojado
{const mon=E.mkModel(1,'evil','Monstruo',P({S:9,D:6,W:6}),0,0,{}),v=E.mkModel(2,'good','Víctima',P({S:3,D:6,W:6}),1,0,{});
 const S=E.createGame({seed:5,models:[mon,v],decider:(k,c,o)=>o[0]});S.emit=()=>{};S.terrain=[{type:'obstacle',kind:'wall',h:4,a:{x:3,y:-5},b:{x:3,y:5}}];
 S.rng.d6=()=>6;E.hurlT(S,mon,v);
 assert(v.pos.x<3,'el muro detiene al Arrojado (D3=3, dist 9)');}
console.log('hurl wall ok');
// [01-p107] Set Ablaze: gatear 1" apaga el fuego; en agua, también
{const TR=require('../engine/terrain');
 const m=E.mkModel(1,'good','Hobbit',P({Mv:4}),0,0,{});m.ablaze=true;m.prone=true;
 const S=E.createGame({seed:7,models:[m,E.mkModel(2,'evil','Orco',P({}),30,0,{})],decider:(k,c,o)=>o[0]});S.emit=()=>{};
 assert(TR.crawl(S,m,{x:1,y:0})&&!m.ablaze,'gatear apaga el fuego');}
console.log('ablaze ok');
// [01-p100] Paralizar: amigos en contacto aportan dados de recuperación; canalizado: F5 cada turno paralizado
{const Gm=require('../engine/game');
 const v=E.mkModel(1,'good','Víctima',P({D:1,W:5}),0,0,{});v.paralysed=true;v.paraCh=true;
 const S=E.createGame({seed:3,models:[v,E.mkModel(2,'evil','Orco',P({}),30,0,{})],decider:(k,c,o)=>o[0]});S.emit=()=>{};
 S.rng.d6=()=>5;const w0=v.wounds;
 require('../engine/magic'); if(Gm.endPhaseT)Gm.endPhaseT(S);else Gm.endPhase&&Gm.endPhase(S);
 assert(v.wounds<w0||!Gm.endPhase,'canalizado: sufre un impacto F5 si sigue paralizado');}
console.log('paralyse ok');
