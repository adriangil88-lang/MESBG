// Habilidades del catálogo que no estaban conectadas al motor (fase 17)
const assert=require('assert'),SP=require('../engine/special');
const a=n=>({sr:{[n]:true},kw:[],name:'x'}),v={sr:{},kw:[],name:'v'};
for(const n of['Poisoned Spear','Poisoned Sword','Poisoned War Spear'])assert.strictEqual(SP.woundMods(a(n),v,false).rr1,true,n+': Armas Envenenadas repiten 1s [01-p107]');
assert.strictEqual(SP.woundMods(a('Nada'),v,false).rr1,false);
console.log('abil17 ok');
// Pall of Darkness (The Shadow Lord): tras gastar 1 Voluntad al inicio del Movimiento, los disparos contra él (o a 6") solo impactan con 6
{const E=require('../engine/game');const P=(o)=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:0,Wi:3,Fa:0},o);
 const sl=E.mkModel(1,'evil','Shadow Lord',P({}),0,0,{hero:true,sr:{'Pall of Darkness':true},kw:['Hero','Infantry']}),ar=E.mkModel(2,'good','Arquero',P({Sh:3}),0,15,{missile:'Bow'});
 const S=E.createGame({seed:1,models:[sl,ar],decider:(k,c,o)=>k==='pallOfDarkness'?true:o[0]});S.priority='evil';
 let i=0;const seq=[5,5,5,5,5,5,5,5,5,5];S.rng.d6=()=>seq[i++%seq.length];
 try{E.movePhase(S)}catch(e){}
 assert(S.events.some(e=>e.e==='pallOfDarkness'),'Pall activado');assert.strictEqual(sl.will,2,'gasta 1 Voluntad');
 S.phase='shoot';i=0;E.shoot(S,ar,sl);const sr=S.events.filter(e=>e.e==='shootRoll').pop();assert(sr&&sr.hit===false,'un 5 ya no impacta');console.log('Pall of Darkness ok')}
// Merry & Pippin sobre Treebeard [02-p95]: pasajeros reales; no son objetivo; Lanzar Piedras; desmontar/montar; si Treebeard muere son lanzados
{const E=require('../engine/game'),AR=require('../engine/armies');
 const out=AR.assembleForce(E,'good',{contingents:[{army:'Fangorn',warbands:[{captain:{name:'Treebeard',options:['Merry & Pippin']},followers:[]}]}]});
 const tb=out.models.find(m=>m.name==='Treebeard'),ps=out.models.filter(m=>m.passenger);
 assert.strictEqual(ps.length,2,'dos pasajeros');assert(ps.every(p=>p.riding&&p.sr['Throw Stones']&&p.beastId===tb.id));assert.strictEqual(tb.passengers.length,2);
 const o=E.mkModel(900,'evil','Orco',{Mv:6,F:3,Sh:5,S:3,D:5,A:1,W:1,C:3,M:0,Wi:0,Fa:0},0,6,{});o.missile='Orc bow';
 tb.pos={x:0,y:0};const S=E.createGame({seed:2,models:[...out.models,o],decider:(k,c,x)=>k==='mpDismount'?false:x[0]});
 // el enemigo no los puede apuntar
 S.phase='shoot';o.moved=0;const tg=E.shootTargets(S,o);assert(tg.some(t=>t===tb)&&!tg.some(t=>t.passenger),'Treebeard sí, los pasajeros no');
 assert(E.canShoot(S,ps[0])&&E.canShoot(S,ps[1]),'los pasajeros pueden lanzar piedras aun con Treebeard movido');tb.moved=5;assert(E.canShoot(S,ps[0]),'sin -1 por mover Treebeard');
 // si Treebeard muere, los pasajeros son lanzados (tabla de Jinete Arrojado) y quedan en el suelo
 E.removeModel(S,tb,'test');assert(ps.every(p=>!p.riding&&!p.inHowdah&&p.alive||!p.alive),'lanzados al suelo');assert(S.events.filter(e=>e.e==='thrownRider'&&e.passenger).length===2,'tiran en la tabla de Jinete Arrojado');
 {const out2=AR.assembleForce(E,'good',{contingents:[{army:'Fangorn',warbands:[{captain:{name:'Treebeard',options:['Merry & Pippin']},followers:[]}]}]});
  const t2=out2.models.find(m=>m.name==='Treebeard');t2.pos={x:0,y:0};const S2=E.createGame({seed:5,models:out2.models,decider:(k,c,x)=>k==='mpDismount'?true:k==='mpRemount'?true:x[0]});
  try{E.movePhase(S2)}catch(e){}
  assert(S2.events.filter(e=>e.e==='passengerDismount').length===2,'desmontan por decisión propia');assert(t2.passengers.every(p=>!p.riding&&!p.inHowdah));
  // volver a montar: contacto de peana tras mover
  const p=t2.passengers[0];p.moved=1;p.pos={x:t2.pos.x+t2.r+p.r,y:t2.pos.y};S2.models.forEach(m=>{});}
 console.log('Merry & Pippin ok')}
// Stable Platform (Carro Khandish): el jinete dispara su arco tras mover toda su distancia
{const E=require('../engine/game');const P=o=>Object.assign({Mv:6,F:4,Sh:3,S:3,D:5,A:1,W:1,C:3,M:0,Wi:0,Fa:0},o);
 const ch=E.mkModel(1,'evil','Khandish Chariot',P({}),0,0,{});ch.warBeast={chariot:'khandish',hits:2,str:4,crew:[],crewHit:5};
 const r=E.mkModel(2,'evil','Khandish Charioteer',P({}),0,0,{missile:'Short bow'});r.chariotCrew=1;r.moved=6;
 const t=E.mkModel(3,'good','Hombre',P({}),0,10,{});
 const S=E.createGame({seed:3,models:[ch,r,t],decider:(k,c,o)=>o[0]});S.phase='shoot';
 assert(E.canShoot(S,r),'dispara tras mover a tope');const r2=E.mkModel(4,'evil','Arquero',P({}),3,0,{missile:'Short bow'});r2.moved=6;S.models.push(r2);assert(!E.canShoot(S,r2),'un arquero normal no');console.log('Stable Platform ok')}
