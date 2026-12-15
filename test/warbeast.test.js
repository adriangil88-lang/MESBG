const E=require('../engine/game'),assert=require('assert');
const seqRng=(S,arr)=>{let i=0;S.rng.d6=()=>{if(i>=arr.length)throw new Error('sin dados');return arr[i++]}};
const P=(o)=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:0,Wi:0,Fa:0},o);
const mkB=()=>{const b=E.mkModel(1,'evil','Mumak',P({Mv:6,S:9,D:7,W:9,A:3}),0,0,{monster:true});b.warBeast={hits:2,crew:[]};b.r=1.2;return b};
// Pisotón: el modelo en el camino sufre 2 impactos; si muere, la Bestia sigue [01-p81]
{const b=mkB(),v=E.mkModel(2,'good','V',P({W:1}),4,0,{});const S=E.createGame({seed:1,models:[b,v],decider:(k,c,o)=>o[0]});seqRng(S,[6]);
 E.applyMoveAction(S,b,{kind:'trample',ang:0});assert(!v.alive);assert(b.pos.x>5.9,'siguió: '+b.pos.x);console.log('pisotón mata y sigue ok')}
// Si no muere, se detiene en contacto y luego combate [01-p81]
{const b=mkB(),v=E.mkModel(2,'good','V',P({W:5}),4,0,{});const S=E.createGame({seed:1,models:[b,v],decider:(k,c,o)=>o[0]});seqRng(S,[1,1]);
 E.applyMoveAction(S,b,{kind:'trample',ang:0});assert(v.alive);assert(b.pos.x<2.5);assert(b.pos.x>2.2)}
// Inamovible: no cae Tumbada [01-p82]
{const b=mkB();const S=E.createGame({seed:1,models:[b],decider:(k,c,o)=>o[0]});assert.strictEqual(E.knockProne(S,b),false);assert(!b.prone)}
// Obstáculo > 2" detiene [01-p81]
{const b=mkB(),S=E.createGame({seed:1,models:[b],decider:(k,c,o)=>o[0]});S.terrain=[{type:'obstacle',kind:'wall',a:{x:3,y:-5},b:{x:3,y:5},h:3}];E.applyMoveAction(S,b,{kind:'trample',ang:0});assert(b.pos.x<3.01)}
console.log('bestias de guerra ok');
// Bestia y tripulación pasan Valor de Ruptura [01-p81]; Ráfaga no mueve a la Bestia [01-p82]
{const b=mkB(),c=E.mkModel(2,'evil','Cmd',P({}),0,0,{hero:true});c.inHowdah=true;const S=E.createGame({seed:1,models:[b,c],decider:(k,c2,o)=>o[0]});seqRng(S,[]);assert(E.courageTest(S,b,'t')&&E.courageTest(S,c,'t'));
 const g=E.mkModel(3,'good','Gandalf',P({Wi:3,M:3}),-8,0,{hero:true});g.powers=[{name:'Sorcerous Blast',cast:2}];const S2=E.createGame({seed:1,models:[g,mkB()],decider:(k,c2,o)=>k==='castWill'?1:o[0]});const bb=S2.models[1];bb.pos={x:3,y:0};seqRng(S2,[6,6,6]);
 E.MG.cast(S2,g,{pw:g.powers[0],target:bb},false);assert(!bb.prone&&bb.pos.x===3);console.log('bestias magia/valor ok')}
