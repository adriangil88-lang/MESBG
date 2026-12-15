// Pasajeros [01-p112], Destino/Voluntad de monturas [01-p76][01-p64], Centinelas [01-p112]
const E=require('../engine/game'),assert=require('assert');
const P={Mv:6,F:4,Sh:3,S:4,D:5,A:2,W:2,C:5,M:0,Wi:0,Fa:0};
const mk=(id,side,x,y,o={},p={})=>E.mkModel(id,side,'M'+id,Object.assign({},P,p),x,y,o);
const cavm=(id,side,x,y)=>{const c=mk(id,side,x,y,{});c.cav=c.cavalry=true;c.mount={kind:'horse',name:'Horse',P:{Mv:10,F:3,Sh:0,S:3,D:4,A:1,W:1,C:3,M:0,Wi:0,Fa:0},wounds:1};c.riderMv=6;c.P.Mv=10;c.P0.Mv=10;c.moveAllow=10;return c};
const seqS=(S,a)=>{S.rng.d6=()=>a.length?a.shift():3};
const adj=(a,b)=>({x:a.pos.x+a.r+b.r,y:a.pos.y});
// --- Montar: 1 falla, 2-5 monta y nadie mueve más, 6 monta y la montura sigue descontando lo movido
for(const [roll,mounted,contRest] of [[1,false,false],[3,true,false],[6,true,true]]){
  const c=cavm(1,'good',10,10),p=mk(2,'good',0,0,{});p.pos=adj(c,p);const S=E.createGame({seed:1,models:[c,p],passengers:true});S.phase='move';c.moved=0;p.moved=2;
  const opts=E.moveOptionsT(S,p).filter(o=>o.kind==='passMount');assert(opts.length===1,'opción de montar');
  seqS(S,[roll]);E.applyMoveActionT(S,p,opts[0]);
  assert.strictEqual(!!p.riding,mounted,'montado '+roll);
  if(mounted){assert(c.passengers&&c.passengers[0]===p);assert(!E.canShoot(S,p),'el pasajero no dispara')}
  assert.strictEqual(c.moved<c.moveAllow-1e-9||c.moveAllow-c.moved>0,contRest,'continúa '+roll);
  if(roll===6)assert.strictEqual(c.moveAllow,8,'descuenta lo movido por el pasajero');
}
// --- Sin la regla activada no hay opción de montar
{const c=cavm(1,'good',10,10),p=mk(2,'good',0,0,{});p.pos=adj(c,p);const S=E.createGame({seed:1,models:[c,p]});assert(!E.moveOptionsT(S,p).some(o=>o.kind==='passMount'))}
// --- Desmontar en cualquier punto: el pasajero queda a pie y no mueve más
{const c=cavm(1,'good',10,10),p=mk(2,'good',0,0,{});p.pos=adj(c,p);const S=E.createGame({seed:1,models:[c,p],passengers:true});S.phase='move';c.moved=0;p.moved=0;
  seqS(S,[6]);E.applyMoveActionT(S,p,E.moveOptionsT(S,p).find(o=>o.kind==='passMount'));assert(p.riding);
  const d=E.moveOptionsT(S,c).find(o=>o.kind==='passDismount');assert(d);S.decide=(k,c2,o)=>o.find(x=>x.kind==='stay')||o[0];
  E.applyMoveActionT(S,c,d);assert(!p.riding&&p.moved>=p.moveAllow)}
// --- El pasajero es lanzado si el jinete cae/muere/desmonta
{const c=cavm(1,'good',10,10),p=mk(2,'good',0,0,{});p.pos=adj(c,p);const S=E.createGame({seed:1,models:[c,p],passengers:true});S.phase='move';
  seqS(S,[6]);E.applyMoveActionT(S,p,E.moveOptionsT(S,p).find(o=>o.kind==='passMount'));
  const ev=[];const em=S.emit;S.emit=(e,r)=>{ev.push(e);return em.call(S,e,r)};seqS(S,[3,3,3,3]);E.thrownRider(S,c,6);
  assert(!p.riding,'lanzado');assert(ev.some(e=>e.e==='thrownRider'&&e.passenger),'tabla de Jinete Arrojado')}
// --- Disparos al jinete: 1-3 alcanzan al pasajero
{const c=cavm(1,'good',10,10),p=mk(2,'good',0,0,{});p.pos=adj(c,p);const e=mk(3,'evil',10,30,{missile:'Bow'});const S=E.createGame({seed:1,models:[c,p,e],passengers:true});S.phase='move';
  seqS(S,[6]);E.applyMoveActionT(S,p,E.moveOptionsT(S,p).find(o=>o.kind==='passMount'));
  const ev=[];const em=S.emit;S.emit=(x,r)=>{ev.push(x);return em.call(S,x,r)};
  // 4-6 montura/jinete: 4 -> jinete; luego 2 -> pasajero
  seqS(S,[6,4,2,6,6,6,6]);try{E.shootT(S,e,c)}catch(x){}
  assert(ev.some(x=>x.e==='passengerHit'),'tirada pasajero/jinete')}
// --- Destino de la montura
{const c=cavm(1,'good',10,10);c.hero=true;c.mount.P=Object.assign({},c.mount.P,{Fa:1,Wi:2});const S=E.createGame({seed:1,models:[c],decider:(k,x,o)=>k==='useMountFate'?true:o[0]});seqS(S,[5]);
  E.hurtT(S,c,'mount','t');assert.strictEqual(c.mount.wounds,1);assert.strictEqual(c.mount.fate,0);
  seqS(S,[1]);E.hurtT(S,c,'mount','t');assert(c.mount===null||c.mount.wounds<=0,'sin Destino la montura cae')}
// --- Destino de la montura fallado: se pierde la Herida
{const c=cavm(1,'good',10,10);c.hero=true;c.mount.P=Object.assign({},c.mount.P,{Fa:1});c.mount.wounds=2;const S=E.createGame({seed:1,models:[c],decider:(k,x,o)=>k==='useMountFate'?true:o[0]});seqS(S,[2]);
  E.hurtT(S,c,'mount','t');assert.strictEqual(c.mount.wounds,1);assert.strictEqual(c.mount.fate,0)}
// --- Voluntad de la montura para resistir un Poder (jinete o montura) [01-p64]
{const MG=E.MG;const P2=Object.assign({},P,{M:3,Wi:3,Fa:3});
 const g=E.mkModel(1,'good','G',P2,0,0,{hero:true});g.powers=[{name:'Immobilise/Transfix',cast:3}];
 const t=cavm(2,'evil',8,0);t.hero=true;t.will=0;t.might=0;t.mount.P=Object.assign({},t.mount.P,{Wi:2});
 const S=E.createGame({seed:1,models:[g,t],decider:(k,c,o)=>k==='castWill'?2:k==='resistWill'?2:o[1]||o[0]});
 let a=[1,4,5,4];S.rng.d6=()=>a.shift();
 const ok=MG.cast(S,g,{pw:g.powers[0],target:t},false);assert.strictEqual(ok,false,'la montura resiste con su Voluntad');assert.strictEqual(t.mount.will,0,'gastó los 2 puntos de la montura')}
console.log('passengers ok');
// --- Centinelas [01-p112]
{const mkS=(r,side)=>{const s1=mk(1,'evil',10,10,{},{Mv:6});s1.sentry=true;const e=mk(2,'good',30,30,{});const S=E.createGame({seed:1,models:[s1,e],sentries:true,decider:(k,c,o)=>k==='sentryMove'?o[1]:o[0]});S.phase='move';let a=[r];S.rng.d6=()=>a.length?a.shift():3;return{s1,S}};
 // 1: no se mueve
 {const {s1,S}=mkS(1);const p0={...s1.pos};S.turn=1;S.rng.d6=()=>1;E.mvPhaseSentryT(S,'evil');assert.deepStrictEqual(s1.pos,p0);assert(s1.moveForgone)}
 // 2-3: el rival lo mueve hasta la mitad de su Mv (3")
 {const {s1,S}=mkS(2);const x0=s1.pos.x;let a=[2];S.rng.d6=()=>a.length?a.shift():3;E.mvPhaseSentryT(S,'evil');assert(Math.abs(s1.pos.x-x0-3)<1e-6,'mueve 3 = Mv/2');assert(s1.moveForgone)}
 // 4-5: su jugador hasta 3"
 {const {s1,S}=mkS(4);const x0=s1.pos.x;let a=[4];S.rng.d6=()=>a.length?a.shift():3;E.mvPhaseSentryT(S,'evil');assert(Math.abs(s1.pos.x-x0-3)<1e-6,'mueve 3');assert(s1.moveForgone)}
 // 6: normal, sin carga ni disparo mientras no haya alarma
 {const {s1,S}=mkS(6);let a=[6];S.rng.d6=()=>a.length?a.shift():3;E.mvPhaseSentryT(S,'evil');assert(!s1.moveForgone);s1.missile='Bow';assert(!E.canShoot(S,s1),'no dispara sin alarma');assert(!E.moveOptionsT(S,s1).some(o=>o.kind==='charge'))}
 // alarma: enemigo a 3" con visión en la Fase Final
 {const s1=mk(1,'evil',10,10,{});s1.sentry=true;const e=mk(2,'good',10,10+2*0.5+2.5,{});const S=E.createGame({seed:1,models:[s1,e],sentries:true});E.endPhase(S);assert(S.alarm,'alarma');assert(!s1.sentry)}
 {const s1=mk(1,'evil',10,10,{});s1.sentry=true;const e=mk(2,'good',10,20,{});const S=E.createGame({seed:1,models:[s1,e],sentries:true});E.endPhase(S);assert(!S.alarm,'sin alarma a 10"')}}
console.log('sentries ok');
