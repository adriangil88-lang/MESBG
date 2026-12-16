'use strict';
// Verificación frase a frase del terreno [01-p26..31] (Manual) con casos independientes del motor
const E=require('../engine/game'),assert=require('assert');
const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:3};
function mk(terrain,rolls,x0=0){const a=E.mkModel(1,'good','a',P,x0,0);a.height=1;const S=E.createGame({seed:1,models:[a],decider:()=>null});S.terrain=terrain;
  if(rolls){let i=0;S.rng.d6=()=>rolls[i++%rolls.length]}return{S,a}}
const W=(x,h,ex={})=>Object.assign({type:'obstacle',kind:'wall',scalable:true,h,a:{x,y:-5},b:{x,y:5}},ex);
const near=(a,b,e=.02)=>Math.abs(a-b)<e;
// [p26] suelo abierto: sin reglas
{const {S,a}=mk([]);const r=E.tryMove(S,a,{x:6,y:0});assert(r.ok&&near(a.moved,6))}
// [p26] terreno difícil: la distancia dentro cuenta doble; basta con parte de la peana dentro (r=a.r)
{const {S,a}=mk([{type:'difficult',kind:'rocks',c:{x:5,y:0},r:1}]);const r=a.r;
 const inside=2*(1+r)  // longitud del eje X dentro del círculo ampliado: de 5-(1+r) a 5+(1+r)
 ;const q=E.tryMove(S,a,{x:4.5,y:0});assert(q.ok);const first=5-(1+r);assert(near(a.moved,first+2*(4.5-first),.02),'moved '+a.moved+' esperado '+(first+2*(1+r)))}
// [p26] terreno difícil poligonal (escombros): solo la huella exacta
{const f={type:'difficult',kind:'rubble',c:{x:3,y:0},r:3,poly:[[2,-.5],[4,-.5],[4,.5],[2,.5]]};const {S,a}=mk([f]);const r=a.r;a.moveAllow=12;
 E.tryMove(S,a,{x:5,y:0});assert(near(a.moved,5+(2+2*r),.03),'poly '+a.moved);   // dentro del polígono ampliado: 2+2r
 const m2=mk([f]);m2.a.pos={x:0,y:2};m2.a.moveAllow=12;E.tryMove(m2.S,m2.a,{x:6,y:2});assert(near(m2.a.moved,6),'fuera de la huella 2" no cuesta (círculo envolvente sí)')}
// [p28] obstáculo menor que la mitad de su altura: sin prueba ni penalización; igual a la mitad: prueba
{let {S,a}=mk([W(2,.49)],[1]);E.tryMove(S,a,{x:4,y:0});assert(!a.jumped&&near(a.pos.x,4)&&near(a.moved,4));
 ({S,a}=mk([W(2,.5)],[3]));E.tryMove(S,a,{x:4,y:0});assert(a.jumped,'.5 = mitad: ya es prueba')}
// [p29] hasta su altura: Saltar; más alto: Trepar
{const {S,a}=mk([W(2,1)],[3]);const ev=[];S.emit=(e)=>ev.push(e.e);E.tryMove(S,a,{x:4,y:0});assert(ev.includes('jumpTest')&&!ev.includes('climbTest'));
 const m2=mk([W(2,1.01)],[3]);const ev2=[];m2.S.emit=(e)=>ev2.push(e.e);E.tryMove(m2.S,m2.a,{x:4,y:0});assert(ev2.includes('climbTest'))}
// [p29] se mueve hasta tocar el obstáculo: alcanza el contacto aunque el centro no llegue a la línea
{const {S,a}=mk([W(6.4,1)],[3]);const r=E.tryMove(S,a,{x:8,y:0});assert(r.ok&&a.jumped,'contacto a 5.9" <= 6"')}
{const {S,a}=mk([W(6.6,1)],[3]);const r=E.tryMove(S,a,{x:8,y:0});assert(!r.ok,'contacto a 6.1" > 6"')}
// [p29] 2-5: al otro lado tocándolo, sin mover más; 1: no cruza y acaba su movimiento; 6: sigue
{let {S,a}=mk([W(2,1)],[4]);E.tryMove(S,a,{x:4,y:0});assert(a.pos.x>2&&a.pos.x<2.6&&a.moved===a.moveAllow);
 ({S,a}=mk([W(2,1)],[1]));E.tryMove(S,a,{x:4,y:0});assert(a.pos.x<2&&a.moved===a.moveAllow);
 ({S,a}=mk([W(2,1)],[6]));E.tryMove(S,a,{x:5,y:0});assert(near(a.pos.x,5)&&a.moved<=6.001)}
// [p29] tras un 6 hay que pasar también el siguiente obstáculo (nueva prueba)
{const {S,a}=mk([W(2,1),W(4,1)],[6,1]);E.tryMove(S,a,{x:5,y:0});assert(a.pos.x<4&&a.pos.x>2,'el segundo muro se prueba y falla '+a.pos.x);assert.strictEqual(a.moved,a.moveAllow)}
{const {S,a}=mk([W(2,1),W(4,1)],[6,6]);E.tryMove(S,a,{x:5,y:0});assert(near(a.pos.x,5),'dos 6 -> cruza ambos')}
// [p31] trepar: terreno difícil -> cada pulgada de altura cuesta 2; llega arriba y no mueve más
{const {S,a}=mk([W(2,2)],[4]);E.tryMove(S,a,{x:4,y:0});assert(a.pos.x>2&&a.moved===a.moveAllow,'sube 2" (4 de Movimiento) y llega')}
// [p31] si no le alcanza el Movimiento para llegar arriba, se queda a mitad (progreso) y sigue el turno siguiente
{const {S,a}=mk([W(2,3)],[4]);const f=S.terrain[0];E.tryMove(S,a,{x:4,y:0});assert(a.pos.x<2&&a.climbState&&near(a.climbState.prog,(6-(2-a.r))/2,.02),'progreso '+JSON.stringify(a.climbState));
 a.moved=0;S.rng.d6=()=>4;E.tryMove(S,a,{x:4,y:0});assert(a.pos.x>2&&!a.climbState,'al turno siguiente completa la subida')}
// [p31] un 6 al trepar: sigue moviendo lo que le quede
{const {S,a}=mk([W(2,1)],[6]);E.tryMove(S,a,{x:5,y:0});assert(near(a.pos.x,5),'6: cruza y sigue')}
// [p31] un 1 al trepar: cae, queda Prone al pie; sin daño si empezó a ras de suelo
{const {S,a}=mk([W(2,2)],[1]);const w0=a.wounds;E.tryMove(S,a,{x:4,y:0});assert(a.prone&&a.pos.x<2&&a.wounds===w0)}
// [p31] la caballería no trepa
{const {S,a}=mk([W(2,2)],[6]);a.cavalry=true;const r=E.tryMove(S,a,{x:4,y:0});assert(!r.ok)}
// [p31] superficie lisa (no escalable): infranqueable... pero se puede rodear
{const {S,a}=mk([W(2,5,{scalable:false,a:{x:2,y:-1},b:{x:2,y:1}})]);const r=E.tryMove(S,a,{x:4,y:0});assert(r.ok,'rodea el muro');assert(a.moved>4.3&&a.moved<5.6,'rodeo '+a.moved)}
{const {S,a}=mk([W(2,5,{scalable:false,a:{x:2,y:-8},b:{x:2,y:8}})]);const r=E.tryMove(S,a,{x:4,y:0});assert(!r.ok,'muro largo: el rodeo no cabe en el Movimiento')}
// el destino no puede solaparse con una superficie infranqueable
{const {S,a}=mk([W(2,5,{scalable:false,a:{x:2,y:-1},b:{x:2,y:1}})]);const r=E.tryMove(S,a,{x:2.1,y:3});assert(r.ok,'cerca del extremo pero fuera');const m2=mk([W(2,5,{scalable:false,a:{x:2,y:-1},b:{x:2,y:1}})]);assert(!E.tryMove(m2.S,m2.a,{x:2.1,y:0.5}).ok)}
// [p29] aterrizar sobre otra peana no es posible: se desliza por el obstáculo hasta un hueco libre, tocándolo
{const {S,a}=mk([W(2,1)],[4]);const b=E.mkModel(2,'good','b',P,2.6,0);b.height=1;S.models.push(b);E.tryMove(S,a,{x:4,y:0});
 for(const n of S.models)for(const o of S.models)if(n!==o)assert(Math.hypot(n.pos.x-o.pos.x,n.pos.y-o.pos.y)>=n.r+o.r-1e-6,'solape tras saltar');assert(a.pos.x>2&&a.pos.x<2.7)}
// [p30] saltar un hueco: el Movimiento máximo debe llegar para colocar el modelo ENTERO al otro lado (centro a X+ancho+r)
{const G=(X,w)=>({type:'gap',a:{x:X,y:-5},b:{x:X,y:5},width:w});
 let {S,a}=mk([G(3,1.5)],[3]);const r=a.r;let q=E.tryMove(S,a,{x:3+1.5+r+.2,y:0});assert(q.ok&&a.pos.x>3+1.5,'cabe: 3+1.5+r='+(4.5+r)+' <= 6');
 ({S,a}=mk([G(4.6,1.5)],[3]));q=E.tryMove(S,a,{x:6.5,y:0});assert(!q.ok&&a.pos.x<4.6,'4.6+1.5+r > 6: no se puede colocar entero al otro lado');
 ({S,a}=mk([G(3,2.01)],[3]));q=E.tryMove(S,a,{x:6,y:0});assert(!q.ok,'hueco más ancho que el doble de la altura: no se salta')}
// [p23] el rodeo de otro modelo mide como el arco real: un enemigo fuera de ZC a 1.3" del recorrido; ida y vuelta por el borde
{const a=E.mkModel(1,'good','a',P,0,0),b=E.mkModel(2,'good','b',P,5,0);const S=E.createGame({seed:1,models:[a,b],decider:()=>null});S.terrain=[];a.moveAllow=a.P.Mv=12;a.moved=0;
 const R=a.r+b.r,d=Math.sqrt(25-R*R)*2+R*(Math.PI-2*Math.acos(R/5));   // tangentes + arco de radio r1+r2 (rodeo mínimo)
 const sp=require('../engine/geom').shortestPath({x:0,y:0},{x:10,y:0},[{pos:b.pos,r:R,extra:0}],0,null,0);assert(sp.length<d*1.012+1e-6,'rodeo '+sp.length+' esperado ≈ '+d)}
// [p25] Alejarse: dentro de la ZC de un enemigo, ningún punto del trayecto puede acercarse más a él que el origen
{const a=E.mkModel(1,'good','a',P,0,0),e=E.mkModel(2,'evil','e',P,.5+2*0.4921259842519685,0);const S=E.createGame({seed:1,models:[a,e],decider:()=>null});S.terrain=[];a.moveAllow=6;a.moved=0;
 const r=E.tryMove(S,a,{x:2.6,y:0});assert(!r.ok||a.pos.x<1,'no puede pasar por donde se acercaría más al enemigo (travesía)');
 const b=E.mkModel(1,'good','a',P,0,0),f=E.mkModel(2,'evil','e',P,.5+2*0.4921259842519685,0);const S2=E.createGame({seed:1,models:[b,f],decider:()=>null});S2.terrain=[];b.moveAllow=6;b.moved=0;
 assert(E.tryMove(S2,b,{x:-3,y:0}).ok,'alejarse en línea recta sí')}
console.log('terrain_rules ok');
