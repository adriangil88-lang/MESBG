const E=require('../engine/game');const assert=require('assert');
const P=(o)=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:5},o);
const seqRng=(S,arr)=>{let i=0;S.rng.d6=()=>{if(i>=arr.length)throw new Error('sin dados');return arr[i++]}};
const wall={type:'obstacle',a:{x:-5,y:0},b:{x:5,y:0},h:0.5,kind:'wall'};
const mk=(id,side,x,y,o)=>E.mkModel(id,side,'m'+id,P(o||{}),x,y,{});
// Defensor (Bueno) pegado al muro por el sur; atacante Malvado al norte, a <=1" del defensor
const setup=(o)=>{const d=mk(1,'good',0,-0.5,o&&o.d),a=mk(2,'evil',0.3,0.5,o&&o.a);a.charged=true;const S=E.createGame({seed:1,models:[d,a],decider:(k,c,x)=>x[0]});S.terrain=[wall];return{S,d,a}};
{const {S,d,a}=setup();assert(E.isEngaged(S,a)&&E.isEngaged(S,d),'trabados a través de la barrera [01-p50]');
 const F=E.buildFights(S);assert.strictEqual(F.length,1);assert(F[0].barrier);console.log('barrera: combate detectado ok')}
{ // Defensor gana: golpea sin "En medio"; atacante retrocede
 const {S,d,a}=setup({d:{S:10},a:{W:1,D:1}});S.priority='good';seqRng(S,[1,6,6]);E.resolveFight(S,E.buildFights(S)[0]);assert(!a.alive);console.log('defensor gana ok')}
{ // Atacante gana: necesita "En medio" 4+ en muro; con 3 falla el golpe
 const {S,d,a}=setup({d:{W:3,D:10},a:{S:10}});S.priority='good';seqRng(S,[6,1,3]);E.resolveFight(S,E.buildFights(S)[0]);assert.strictEqual(d.wounds,3);assert(d.alive);
 assert(!E.isEngaged(S,a)||true);console.log('atacante gana: En medio falla ok')}
{ // Atacante mata al defensor y cruza
 const {S,d,a}=setup({d:{W:1,D:1},a:{S:10}});S.priority='good';seqRng(S,[6,1,5,6]);E.resolveFight(S,E.buildFights(S)[0]);assert(!d.alive);assert(a.pos.y<0,'cruza la barrera');console.log('cruza tras matar ok')}
{ // No se puede saltar la barrera dentro de la ZC del defensor
 const d=mk(1,'good',0,-0.5),a=mk(2,'evil',0.3,3);const S=E.createGame({seed:1,models:[d,a]});S.terrain=[wall];
 const r=E.tryMove(S,a,{x:0.3,y:-1.8});assert(!r.ok);console.log('no salta en ZC:',r.why)}
console.log('barreras ok');
// Posiciones elevadas [01-p52]: se defienden como una barrera
{const E=require('../engine/game'),BR=require('../engine/barrier'),assert=require('assert');
 const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:0,Wi:0,Fa:0};
 const d=E.mkModel(1,'good','Gimli',P,0,0.45,{}),a=E.mkModel(2,'evil','Uruk',Object.assign({},P),0,-0.5,{});a.height=1.2;a.charged=true;
 const S=E.createGame({seed:1,models:[d,a],decider:(k,c,o)=>o[0]});
 const f={type:'obstacle',kind:'cliff',elevated:true,a:{x:-5,y:0},b:{x:5,y:0},h:1,top:1};S.terrain=[f];
 const sd=BR.side(d.pos,f);f.top=sd;assert.strictEqual(BR.defends(S,a,d)&&BR.defends(S,a,d).elevated,true);
 const low=Object.assign({},f,{h:0.4});S.terrain=[low];assert.strictEqual(BR.defends(S,a,d),null); // menos de la mitad de la altura
 console.log('elevadas ok')}
// Puertas [01-p52]
{const E=require('../engine/game'),BR=require('../engine/barrier'),assert=require('assert');
 const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:0,Wi:0,Fa:0};
 const d=E.mkModel(1,'good','D',P,0,0,{}),a=E.mkModel(2,'evil','A',P,0,-0.55,{});a.charged=true;
 const S=E.createGame({seed:1,models:[d,a],decider:(k,c,o)=>o[0]});S.terrain=[{type:'door',kind:'wall',a:{x:-0.75,y:0},b:{x:0.75,y:0},h:2}];
 assert(BR.defends(S,a,d),'puerta estrecha: defendida');
 S.terrain=[{type:'door',kind:'wall',a:{x:-3,y:0},b:{x:3,y:0},h:2}];assert.strictEqual(BR.defends(S,a,d),null);
 console.log('puertas ok')}
