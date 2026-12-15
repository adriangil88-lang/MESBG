const E=require('../engine/game');const assert=require('assert');const W=require('../engine/wargear');
const P=(o)=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:3},o);
const seqRng=(S,arr)=>{let i=0;S.rng.d6=()=>{if(i>=arr.length)throw new Error('sin dados');return arr[i++]}};
const mk=(id,side,x,o,opt)=>E.mkModel(id,side,'m'+id,P(o||{}),x,0,opt||{});
const game=(ms,dec)=>{const S=E.createGame({seed:1,models:ms,decider:dec||((k,c,o)=>o[0])});S.priority='good';return S};
// Ballesta: no dispara si movió; arrojadiza: sí aunque haya movido todo [01-p89]
{const a=mk(1,'good',0,{},{missile:'Crossbow'}),b=mk(2,'good',0,{},{missile:'Throwing weapon'});a.moved=0.5;b.moved=6;const S=game([a,b]);
 assert(!E.canShoot(S,a)&&E.canShoot(S,b));console.log('ballesta/arrojadiza ok')}
// Honda: 2 disparos quieta [01-p89]
{const a=mk(1,'good',0,{},{missile:'Slingshot'}),t=mk(2,'evil',5,{D:10,W:9});const S=game([a,t],(k,c,o)=>k==='shootTarget'?o[1]:o[0]);let n=0;const q=[];S.rng.d6=()=>{q.push(1);return 1};
 E.shootPhase(S);assert.strictEqual(S.events.filter(e=>e.e==='shootRoll').length,2);console.log('honda 2 disparos ok')}
// Estandarte: -1 al portador y una repetición [01-p90]
{const a=mk(1,'good',0,{F:4}),b=mk(2,'evil',0.984,{F:4});a.banner=true;const S=game([a,b],(k,c,o)=>k==='bannerReroll'?o[1]:o[0]);
 seqRng(S,[2,4,6]); // a=2 (pierde), b=4; repite a: 6 -> 6-1=5 gana
 assert.strictEqual(E.duelRoll(S,[a,b]),'good');console.log('estandarte ok')}
// Escudo: Cubrirse dobla Ataques y no golpea si gana [01-p92]
{const a=mk(1,'good',0,{A:1,F:4},{weapon:{shield:true}}),b=mk(2,'evil',0.984,{A:1,W:3,D:1,F:3});const S=game([a,b],(k,c,o)=>k==='shielding'?o[1]:o[0]);
 seqRng(S,[6,1,1]);E.resolveFight(S,[a,b]);assert.strictEqual(b.wounds,3);assert(S.events.some(e=>e.e==='shielding'));console.log('Cubrirse ok')}
// Cuerno de guerra: +1 Valor [01-p90]
{const a=mk(1,'good',0,{C:3});a.horn=true;const S=game([a]);seqRng(S,[3,3]);E.courageTest(S,a,'t');const ev=S.events.find(e=>e.e==='courage');assert.strictEqual(ev.total,10);console.log('cuerno ok')}
// Armadura [01-p92]
assert.strictEqual(W.armourBonus('armour',null),1);assert.strictEqual(W.armourBonus('heavy',null),2);assert.strictEqual(W.armourBonus('heavy','armour'),1);
assert.strictEqual(W.armourBonus('heavydwarf',null),3);assert.strictEqual(W.armourBonus('heavydwarf','armour'),2);assert.strictEqual(W.armourBonus('heavydwarf','heavy'),1);
console.log('equipo ok');
// Apoyo de lanza [01-p85]: el apoyo añade 1 dado al Duelo y golpea si ganan
{const a=mk(1,'good',0,{F:4}),sp=mk(3,'good',-0.984,{F:4,S:10},{weapon:{kind:'spear'}}),b=mk(2,'evil',0.984,{F:4,D:1,W:2});
 const S=game([a,sp,b]);seqRng(S,[1,3,6, 6,6]); // a=1, apoyo=6, enemigo=3 => ganan; golpes: a(6 hiere), apoyo(6 hiere)
 const before=b.wounds;E.resolveFight(S,[a,b]);assert(!b.alive||b.wounds<before);assert(S.events.find(e=>e.e==='duel').good.dice.length===2);console.log('apoyo de lanza ok')}
console.log('equipo+apoyo ok');
