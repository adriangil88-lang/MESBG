const E=require('../engine/game');const assert=require('assert');
const seqRng=(S,arr)=>{let i=0;S.rng.d6=()=>{if(i>=arr.length)throw new Error('sin dados');return arr[i++]}};
const P=(o)=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:3,Wi:3,Fa:3},o);
const MG=E.MG;
const mk=(pw,dec,extra)=>{const g=E.mkModel(1,'good','G',P({}),0,0,{hero:true});g.powers=[pw];
 const t=E.mkModel(2,'evil','T',P(extra||{}),8,0,{hero:true});
 const S=E.createGame({seed:1,models:[g,t],decider:dec||((k,c,o)=>o[0])});return{g,t,S}};
// 1. Ejemplo del libro [01-p94]: Inmovilizar (3+), 2 Voluntad: 1 y 4 -> lanzado; resiste con 1 Voluntad y saca 5
{const {g,t,S}=mk({name:'Immobilise/Transfix',cast:3},(k,c,o)=>k==='castWill'?2:k==='resistWill'?1:o[1]||o[0]);
 seqRng(S,[1,4,5]);const ok=MG.cast(S,g,{pw:g.powers[0],target:t},false);
 assert.strictEqual(ok,false);assert.strictEqual(g.will,1);assert.strictEqual(t.will,2);assert(!t.transfixed);console.log('lanzar y resistir (ejemplo del libro) ok')}
// 2. Sin resistir: Inmovilizar actúa y termina en la Fase Final [01-p96]
{const {g,t,S}=mk({name:'Immobilise/Transfix',cast:3},(k,c,o)=>k==='castWill'?1:k==='resistWill'?0:o[0]);
 seqRng(S,[3]);assert.strictEqual(MG.cast(S,g,{pw:g.powers[0],target:t},false),true);assert(t.transfixed);MG.endPhase(S);assert(!t.transfixed)}
// 3. Fallo: ninguna tirada alcanza el valor de lanzamiento
{const {g,t,S}=mk({name:'Chill Soul',cast:5},(k,c,o)=>k==='castWill'?2:k==='useMight'?o[0]:o[0]);g.might=0;
 seqRng(S,[2,4]);assert.strictEqual(MG.cast(S,g,{pw:g.powers[0],target:t},false),false);assert.strictEqual(t.wounds,3)}
// 4. Poder para subir la tirada de lanzamiento (1 por número) [01-p95]
{const {g,t,S}=mk({name:'Chill Soul',cast:5},(k,c,o)=>k==='castWill'?1:k==='resistWill'?0:k==='useMight'?o[1]||o[0]:o[0]);
 seqRng(S,[4]);const ok=MG.cast(S,g,{pw:g.powers[0],target:t},false);assert.strictEqual(ok,true);assert.strictEqual(t.wounds,2);assert.strictEqual(g.might,2)}
// 5. Resistir: un 6 natural en Voluntad gastada la recupera [01-p96]
{const {g,t,S}=mk({name:'Chill Soul',cast:2},(k,c,o)=>k==='castWill'?1:k==='resistWill'?1:o[0]);
 seqRng(S,[2,6]);assert.strictEqual(MG.cast(S,g,{pw:g.powers[0],target:t},false),false);assert.strictEqual(t.will,3)}
// 6. Un Poder por Fase de Movimiento; no se lanza trabado en combate [01-p94]
{const {g,t,S}=mk({name:'Chill Soul',cast:2});g.castThisTurn=true;assert.strictEqual(MG.castOptions(S,g).length,1);
 g.castThisTurn=false;t.pos={x:1,y:0};assert.strictEqual(MG.castOptions(S,g).length,1,'trabado')}
// 7. Fortalecer Voluntad / Curar
{const {g,t,S}=mk({name:'Strengthen Will',cast:2});g.will=3;MG.effect(S,g,g.powers[0],[g],2,false);assert.strictEqual(g.will,4);
 const w=E.mkModel(3,'good','W',P({W:3}),0,0,{hero:true});w.wounds=1;MG.effect(S,g,{name:'Renew'},[w],2,false);assert.strictEqual(w.wounds,2)}
// 8. Maldición: -1 Destino; canalizada, todo el Destino
{const {g,t,S}=mk({name:'Curse',cast:2});MG.effect(S,g,g.powers[0],[t],2,false);assert.strictEqual(t.fate,2);MG.effect(S,g,g.powers[0],[t],2,true);assert.strictEqual(t.fate,0)}
// 9. Empujón: Ráfaga Hechicera derriba y empuja
{const {g,t,S}=mk({name:'Sorcerous Blast',cast:2});seqRng(S,[3,1]);MG.effect(S,g,g.powers[0],[t],2,false);assert(t.prone);assert(Math.abs(t.pos.x-11)<1e-6||t.pos.x>8)}
console.log('magic ok');
// Poderes añadidos [01-p98..p102]: Tremor, Terrifying Aura, Wrath of Bruinen, Enrage Beast, Shatter, Your Staff Is Broken
{const {g,t,S}=mk({name:'Tremor',cast:3},(k,c,o)=>k==='castWill'?1:k==='resistWill'?0:o[0],{W:3,Wi:0,Fa:0});   // t a 8" del lanzador
 const f=E.mkModel(3,'good','F',P({W:3,Fa:0}),9.5,0.2,{});S.models.push(f);   // amigo bajo la línea: también cae
 seqRng(S,[4,3,3,3,3,3,3,3,3,3]);   // lanzar (4), longitud D6=3, resto de tiradas
 const w0=t.wounds;assert.strictEqual(MG.cast(S,g,{pw:g.powers[0],target:t},false),true);assert(t.prone&&f.prone)}
{const {g,t,S}=mk({name:'Terrifying Aura',cast:3},(k,c,o)=>k==='castWill'?1:o[0]);seqRng(S,[3]);assert.strictEqual(MG.cast(S,g,{pw:g.powers[0],target:g},false),true);assert(g.terrorAura&&E.SP.terrorFor(S,t,g));g.will=0;MG.endPhase(S);assert(!g.terrorAura)}
{const {g,t,S}=mk({name:'Wrath of Bruinen',cast:3,range:6},(k,c,o)=>k==='castWill'?1:k==='resistWill'?0:o[0],{Wi:0,Fa:0,D:7});t.pos={x:4,y:0};seqRng(S,[3,1,1,1,1,1,1,1]);
 assert.strictEqual(MG.cast(S,g,{pw:g.powers[0],targets:[t]},false),true);assert(t.prone)}
{const {g,t,S}=mk({name:'Your Staff Is Broken',cast:3},(k,c,o)=>k==='castWill'?1:k==='resistWill'?0:o[0],{Wi:0,Fa:0});t.weapon={kind:'staff',grip:'hh'};seqRng(S,[3]);
 assert.ok(MG.castOptions(S,g).some(o=>o&&o.target===t));assert.strictEqual(MG.cast(S,g,{pw:g.powers[0],target:t},false),true);assert.strictEqual(t.weapon.kind,'unarmed')}
{const {g,t,S}=mk({name:'Shatter',cast:3},(k,c,o)=>k==='castWill'?1:k==='resistWill'?0:o[0],{Wi:0,Fa:0});t.weapon={kind:'sword',grip:'1h',shield:true};seqRng(S,[3]);
 assert.strictEqual(MG.cast(S,g,{pw:g.powers[0],target:t},false),true);assert.ok(t.weapon.unarmed)}
{const {g,t,S}=mk({name:'Enrage Beast',cast:3},(k,c,o)=>k==='castWill'?1:o[0]);const w=E.mkModel(5,'good','Warg',P({F:3,A:2,S:4,C:3,W:2}),1,0,{});w.kw=['Warg'];S.models.push(w);
 assert.ok(MG.castOptions(S,g).some(o=>o&&o.target===w));assert.ok(!MG.castOptions(S,g).some(o=>o&&o.target===g));seqRng(S,[3]);MG.cast(S,g,{pw:g.powers[0],target:w},false);assert.strictEqual(w.P.F,5);assert.strictEqual(w.P.A,4)}
console.log('poderes nuevos ok');
