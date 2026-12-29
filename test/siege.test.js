'use strict';const assert=require('assert');const E=require('../engine/game');const SG=E.SG;
const P=o=>Object.assign({Mv:6,F:4,S:3,D:5,A:1,W:1,C:5,I:1,M:0,W0:0,Fa:0,Sh:4},o);
const mk=(id,side,x,y,o,e)=>E.mkModel(id,side,'m'+id,P(o||{}),x,y,e||{});
const mkS=(ms,dec)=>E.createGame({seed:1,models:ms,decider:dec||((k,c,o)=>o[0])});
const eng=(id,side,x,y,o)=>{const e=mk(id,side,x,y,{D:10,W:3});e.r=1.5;e.siege=Object.assign({large:true,str:10,range:48,hp:3,volley:true,family:'t'},o||{});return e};
const crew=(id,side,e,dx,dy,o)=>{const c=mk(id,side,e.pos.x+dx,e.pos.y+dy,o||{});c.siegeOf=e.id;c.crewFamily='t';return c};
const seq=(S,a)=>{let i=0;S.rng.d6=()=>a[i++%a.length]};
// Disparo: necesita 2 tripulantes operativos; no si se movieron [01-p115][06-p44]
{const e=eng(1,'evil',10,10),c1=crew(2,'evil',e,1.5+0.5,0),c2=crew(3,'evil',e,-2,0),t=mk(9,'good',30,10),S=mkS([e,c1,c2,t]);
 assert.ok(SG.canFire(S,e));c2.moved=2;assert.ok(!SG.canFire(S,e));c2.moved=0;c2.prone=true;assert.ok(!SG.canFire(S,e));c2.prone=false;e.siege.large=false;c1.moved=1;assert.ok(SG.canFire(S,e));c2.moved=1;assert.ok(!SG.canFire(S,e))}
// Dead on (6): Fuerza 10 hiere; blanco de campo Tumbado y muerto sin importar Heridas; Destino única salvación [01-p116]
{const e=eng(1,'evil',10,10),c1=crew(2,'evil',e,2,0),c2=crew(3,'evil',e,-2,0),t=mk(9,'good',30,10,{W:3,D:4}),S=mkS([e,c1,c2,t]);
 seq(S,[6,6,6]);const r=SG.fire(S,e,t);assert.ok(r.hit&&!t.alive)}
{const e=eng(1,'evil',10,10),c1=crew(2,'evil',e,2,0),c2=crew(3,'evil',e,-2,0),t=mk(9,'good',30,10,{W:3,D:4},{hero:true});t.fate=1;t.might=0;const S=mkS([e,c1,c2,t],(k,c,o)=>k==='useFate'?true:o[0]);
 seq(S,[6,6,6,6,6]);SG.fire(S,e,t);assert.ok(t.alive&&t.prone&&t.fate===0)}   // el Destino salva todas las Heridas; queda Tumbado
// D10 o 10+ Heridas: pierde la mitad (redondeo arriba) [01-p116]
{const e=eng(1,'evil',10,10),c1=crew(2,'evil',e,2,0),c2=crew(3,'evil',e,-2,0),t=mk(9,'good',30,10,{W:10,D:6}),S=mkS([e,c1,c2,t]);
 seq(S,[6,6,6,6]);SG.fire(S,e,t);assert.strictEqual(t.wounds,5)}
// Dispersión 1: el rival elige uno de TUS modelos a 6" o falla [01-p116]
{const e=eng(1,'evil',10,10),c1=crew(2,'evil',e,2,0),c2=crew(3,'evil',e,-2,0),t=mk(9,'good',30,10),own=mk(8,'evil',33,10),S=mkS([e,c1,c2,t,own],(k,c,o)=>k==='scatterWide'?o[1]:o[0]);
 seq(S,[6,1,6,6,6]);const r=SG.fire(S,e,t);assert.strictEqual(r.victim,own)}
// Dispersión 2-5: el rival puede elegir uno propio a 6" [01-p116]; fuera de LdV solo con Fuego en Volea [06-p45]
{const e=eng(1,'evil',10,10,{volley:false}),c1=crew(2,'evil',e,2,0),c2=crew(3,'evil',e,-2,0),t=mk(9,'good',30,10),mate=mk(8,'good',33,10),S=mkS([e,c1,c2,t,mate],(k,c,o)=>k==='scatterSlight'?o[1]:o[0]);
 seq(S,[6,3,6,6,6,6]);const r=SG.fire(S,e,t);assert.ok(r.victim===mate||r.victim===t)}
// Buenos no disparan a un combate ni si el Área daña a un amigo; no se puede disparar un arma de asedio enemiga [06-p45]
{const e=eng(1,'good',10,10),c1=crew(2,'good',e,2,0),c2=crew(3,'good',e,-2,0),a=mk(8,'evil',30,10),b=mk(9,'good',30,10);b.pos.y=10+a.r+b.r;const S=mkS([e,c1,c2,a,b]);assert.ok(!SG.targets(S,e).includes(a));
 const S2=mkS([e,c1,c2,mk(8,'evil',30,10)]);e.siege.area=(S,en,t)=>[t,mk(7,'good',31,10)];assert.ok(!SG.targets(S2,e).length)}
// Máquina: no Tumbada; 0 Heridas = inutilizada (sigue en el sitio) [01-p118][06-p45]
{const e=eng(1,'evil',10,10),S=mkS([e,mk(2,'good',30,30)]);assert.ok(!E.knockProne(S,e));for(let i=0;i<3;i++)E.inflictWound(S,e,'x');assert.ok(!e.alive&&e.siege.disabled&&!SG.canFire(S,e))}
// Mover la máquina: 3 modelos a su Mv, 2 a la mitad, 1 no [01-p114]
{const e=eng(1,'evil',20,20),a=crew(2,'evil',e,2,0),b=crew(3,'evil',e,-2,0),c=crew(4,'evil',e,0,2),S=mkS([e,a,b,c,mk(9,'good',5,5)]);SG.turnStart(S);const x0=e.pos.x;assert.ok(Math.abs(SG.moveEngine(S,e,0)-6)<0.1);assert.ok(e.pos.x>x0+5.9);
 const S2=mkS([e,a,b,mk(9,'good',5,5)]);c.alive=false;e.sgMoved=false;a.moved=b.moved=0;SG.turnStart(S2);assert.ok(Math.abs(SG.moveEngine(S2,e,0)-3)<0.1);
 b.alive=false;e.sgMoved=false;a.moved=0;assert.strictEqual(SG.moveEngine(mkS([e,a,mk(9,'good',5,5)]),e,0),0)}
// Inutilizar por contacto: todo el turno sin hacer nada [01-p118]
{const e=eng(1,'good',20,20),en=mk(2,'evil',20+1.5+0.5,20),S=mkS([e,en]);SG.turnStart(S);SG.endTurn(S);assert.ok(e.siege.disabled);
 const e2=eng(1,'good',20,20),en2=mk(2,'evil',22,20),S2=mkS([e2,en2]);SG.turnStart(S2);en2.fired=true;SG.endTurn(S2);assert.ok(!e2.siege.disabled)}
// Carga de demolición: tabla, un solo D6 a todos a 2" del borde, Destino por Herida [01-p119][06-p46]
{const S=mkS([mk(1,'good',10,10),mk(2,'evil',40,40)]);const c=SG.mkCharge(S,50,'evil','isengard',{x:20,y:20},1);const a=mk(3,'good',22.5,20,{W:5}),far=mk(4,'good',24.2,20,{W:5});S.models.push(a,far);
 seq(S,[3]);SG.detonate(S,c);assert.strictEqual(a.wounds,2);assert.strictEqual(far.wounds,5)   // 2+0.5... a a 1.0 del borde: dentro; far a 2.7: fuera
 }
{const S=mkS([mk(2,'evil',40,40)]);const c=SG.mkCharge(S,50,'evil','x',{x:20,y:20},1);seq(S,[1]);SG.detonate(S,c);assert.ok(c.alive&&c.charge.dud===1);seq(S,[1]);SG.detonate(S,c);assert.ok(!c.alive)}   // Dud +1 siguiente vez: 1+1=2 explota
{const S=mkS([mk(2,'evil',40,40)]);const c=SG.mkCharge(S,50,'evil','x',{x:20,y:20},1);const a=mk(3,'good',22.5,20,{W:20});S.models.push(a);seq(S,[6,6,4]);SG.detonate(S,c);assert.strictEqual(a.wounds,10)}   // titánica 2D6=10
// No se coloca solapando una peana [06-p46]
{const S=mkS([mk(2,'evil',40,40)]);const c=SG.mkCharge(S,50,'evil','x',{x:5,y:5},1);assert.ok(!SG.place(S,c,{x:40.5,y:40}));assert.ok(SG.place(S,c,{x:30,y:30}))}
// Herida a la carga: 6 detona (4+ si la hiere otra carga); 0 Heridas sin explotar la destruye [01-p119]
{const S=mkS([mk(2,'evil',40,40)]);const c=SG.mkCharge(S,50,'evil','x',{x:20,y:20},1);seq(S,[5]);E.inflictWound(S,c,'disparo');assert.ok(c.alive&&c.wounds===2);
 seq(S,[1,1]);E.inflictWound(S,c,'x');E.inflictWound(S,c,'x');assert.ok(!c.alive&&!c.charge.det);
 const d=SG.mkCharge(S,51,'evil','x',{x:30,y:30},1);d.wounds=3;const o=SG.mkCharge(S,52,'evil','x',{x:34,y:30},1);seq(S,[4,6]);E.inflictWound(S,d,'x',o);assert.ok(d.charge.det)}
// Detonación: el que la prende pasa Valor; Desesperada con 6 [01-p119]
{const a=mk(1,'evil',21.5,20,{C:7});a.brand=true;const S=mkS([a,mk(2,'good',40,40),mk(3,'good',20,21),mk(4,'good',21,19)],(k,c,o)=>k==='detonate'?true:o[0]);const c=SG.mkCharge(S,50,'evil','x',{x:20,y:20},1);c.pos={x:20,y:20};a.pos={x:20+1+a.r,y:20};seq(S,[6,6,6,6]);SG.startFight(S);assert.ok(c.charge.det)}
// Break the Walls (Assault upon Helm's Deep): demolicion con dos dados a elegir; Balista repite Impactar
{const S=mkS([mk(2,'evil',40,40)],(k,c,o)=>k==='breakWallsCharge'?o[1]:o[0]);S.bonus={good:new Map(),evil:new Map([['breakWalls',"Assault upon Helm's Deep"]])};
 const c=SG.mkCharge(S,50,'evil','x',{x:20,y:20},1);const a=mk(3,'good',22.5,20,{W:20});S.models.push(a);seq(S,[1,6,4,4]);SG.detonate(S,c);assert.ok(!c.alive||c.charge.det);assert.ok(a.wounds<20)   // 1 y 6: elige el 6 -> 2D6
 const S2=mkS([mk(2,'evil',40,40)]);const c2=SG.mkCharge(S2,51,'evil','x',{x:20,y:20},1);seq(S2,[1]);SG.detonate(S2,c2);assert.ok(c2.alive&&c2.charge.dud===1)}   // sin el gancho: un solo dado
console.log('asedio ok');
// [05-p17] Oscuridad de la noche: Máquina de asedio a más de 12" solo impacta con 6
{const assert=require('assert');const src=require('fs').readFileSync(__dirname+'/../engine/siege.js','utf8');assert(/darkNight&&G\.gap\(e,t\)>12/.test(src)&&/need=6/.test(src));console.log('siege dark ok')}
