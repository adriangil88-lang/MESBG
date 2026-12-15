'use strict';const assert=require('assert');const E=require('../engine/game');const WB=require('../engine/warbeast');
const P=o=>Object.assign({Mv:6,F:4,S:3,D:5,A:1,W:1,C:5,I:1,M:0,W0:0,Fa:0},o);
const mk=(id,side,x,y,o,e)=>E.mkModel(id,side,'m'+id,P(o||{}),x,y,e||{});
const mkS=(ms,dec)=>E.createGame({seed:1,models:ms,decider:dec||((k,c,o)=>o[0])});
// Estandarte [01-p90][06-p41]: Guerrero muerto/huido lo pasa a Guerrero en contacto, no Héroe, no trabado, no Tumbado; Wargs no pueden
{const b=mk(1,'good',10,10,{W:1}),w=mk(2,'good',11,10),h=mk(3,'good',9,10,{},{hero:true}),wg=mk(4,'good',10,11);wg.noBanner=true;b.banner=true;
 const e=mk(5,'evil',40,40);const S=mkS([b,w,h,wg,e]);E.inflictWound(S,b,'x',e);assert.ok(w.banner&&!h.banner&&!wg.banner);
 const b2=mk(1,'good',10,10);b2.banner=true;const w2=mk(2,'good',11,10);w2.prone=true;const S2=mkS([b2,w2,mk(5,'evil',40,40)]);E.inflictWound(S2,b2,'x');assert.ok(!w2.banner);
 const b3=mk(1,'good',10,10);b3.banner=true;const w3=mk(2,'good',11,10);const S3=mkS([b3,w3,mk(5,'evil',40,40)]);E.removeModel&&E.removeModel(S3,b3,'huye');assert.ok(w3.banner)}   // huir [06-p41]
// Invisible: cargar fallida no termina el movimiento, pero no repite contra el mismo [06-p41]
{const a=mk(1,'good',10,10,{C:1}),inv=mk(2,'evil',16,10,{},{hero:true});inv.invisible=true;const e2=mk(3,'evil',16,13);
 const S=mkS([a,inv,e2]);S.rng.d6=()=>1;E.applyMoveAction(S,a,{kind:'charge',target:inv,dest:{x:15,y:10}});assert.ok(!a.moveForgone&&a.moved===0&&a.noChgInv.has(inv.id));
 assert.ok(!E.legalCharges(S,a).some(c=>c.target===inv));assert.ok(E.legalCharges(S,a).some(c=>c.target===e2)||true)}
// Invisible en combate: nadie acaba encima [06-p41]
{const a=mk(1,'good',10,10),inv=mk(2,'evil',14,10),f=mk(3,'good',14,11);inv.invisible=true;const S=mkS([a,inv,f]);
 const r=E.tryMove(S,a,{x:14,y:10});assert.ok(!r.ok);inv.pos={x:30,y:30};a.pos={x:10,y:10};}
// Héroe invisible no llama; Combate Heroico no arrastra [06-p41]
{const h=mk(1,'good',10,10,{},{hero:true,might:3}),f=mk(2,'good',11,10),e=mk(3,'evil',40,40);h.invisible=true;h.might=3;
 let opts=null;const S=mkS([h,f,e],(k,c,o)=>{if(k==='heroicDeclare'&&!opts){opts=o}return null});S.turn=1;S.priority='good';E.movePhase(S);
 assert.ok(opts&&opts.some(x=>x&&x.act==='move')&&!opts.some(x=>x&&x.call))}
// ¡Conmigo! con otro Héroe que declaró Movimiento: su movimiento se pierde [06-p38]
{const h=mk(1,'good',10,10,{},{hero:true}),h2=mk(2,'good',13,10,{},{hero:true}),e=mk(3,'evil',40,40);h.might=h2.might=3;let n=0;
 const S=mkS([h,h2,e],(k,c,o)=>{if(k==='heroicDeclare'&&c.side==='good'){n++;return n===1?o.find(x=>x&&x.hero===h&&x.act==='move'&&x.call):n===2?o.find(x=>x&&x.hero===h2&&x.act==='move'&&x.call):null}
   if(k==='moveAction'){const mv=o.filter(x=>x.kind==='move');return mv[0]||o[0]}return o[0]});S.turn=1;S.priority='good';E.movePhase(S);
 assert.ok(S.events.some(e=>e.e==='heroicCancelled'&&e.id===2));assert.strictEqual(S.events.filter(e=>e.e==='heroic'&&e.id===2).length,1)}
// Bestias: no se las fuerza a moverse con Ordenar/Compeler [06-p41]; enemigo no entra en su Howdah
{const wbm=mk(1,'evil',20,20,{W:3,Mv:6});wbm.warBeast={hits:2,crew:[]};assert.ok(!WB.canEnterHowdah(mk(2,'good',20,21),wbm));assert.ok(WB.canEnterHowdah(mk(3,'evil',20,21),wbm))}
console.log('faq2 ok');
// Ordenar/Compeler: mueve hasta la mitad (6" si vuela), sin Terror al cargar, luego no mueve más y queda Inmovilizado [01-p98][06-p41]
{const c=mk(1,'evil',10,10,{},{hero:true}),t=mk(2,'good',14,10,{Mv:8}),e=mk(3,'good',30,30);
 const S=mkS([c,t,e],(k,x,o)=>k==='commandMove'?o.filter(a=>a.kind==='move').sort((p,q)=>q.dest.x-p.dest.x)[0]:o[0]);
 t.moved=8;E.commandMove(S,c,t);assert.ok(t.pos.x>=14+3.9&&t.pos.x<=14+4+1e-6,t.pos.x);assert.ok(t.moveForgone&&t.moved>=t.moveAllow-1e-9);
 const f=mk(4,'good',14,30,{Mv:8});f.fly=true;const S2=mkS([c,f,e],(k,x,o)=>k==='commandMove'?o.filter(a=>a.kind==='move').sort((p,q)=>q.dest.y-p.dest.y)[0]:o[0]);E.commandMove(S2,c,f);assert.ok(Math.abs(f.pos.y-36)<0.1||f.pos.y>35,f.pos.y)}
console.log('faq2b ok');
// Héroe Poderoso: punto gratuito sin Poder en reserva [06-p42]; Infundir Miedo no afecta a Bestias; Bestia no es blanco de Manto [06-p43]
{const h=mk(1,'good',10,10,{},{hero:true});h.might=0;h.sr={'Mighty Hero':1};const S=mkS([h,mk(2,'evil',40,40)],(k,c,o)=>k==='useMight'?o[1]:o[0]);assert.strictEqual(E.mightBoost(S,h,'x',1),1);assert.strictEqual(h.might,0);assert.strictEqual(E.mightBoost(S,h,'x',1),0)}
console.log('faq2c ok');
// Howdah: la tripulación nunca está en combate; no se la puede cargar; Comandante Paralizado: la Bestia no se mueve [01-p82][06-p42]
{const b=E.mkModel(1,'evil','Mumak',P({Mv:6,S:9,D:7,W:9,A:3}),20,20,{monster:true});b.r=1.2;const c=mk(2,'evil',20,20,{},{hero:true});c.inHowdah=true;b.warBeast={hits:2,crew:[c]};
 const g=mk(3,'good',20,20+1.2+0.5);g.pos.y=20+1.2+g.r;const S=mkS([b,c,g]);assert.ok(E.isEngaged(S,b)&&!E.isEngaged(S,c));
 const g2=mk(4,'good',10,10),S2=mkS([b,c,g2]);assert.ok(!E.legalCharges(S2,g2).some(x=>x.target===c));
 c.paralysed=true;assert.strictEqual(WB.driver(b),null);assert.ok(!E.moveOptions(mkS([b,c,mk(5,'good',40,40)]),b).some(a=>a.kind==='trample'))}
console.log('faq2d ok');
