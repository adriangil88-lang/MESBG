const E=require('../engine/game');const assert=require('assert');
const P=(o)=>Object.assign({Mv:6,F:4,Sh:3,S:3,D:5,A:1,W:1,C:3},o);
const seqRng=(S,arr)=>{let i=0;S.rng.d6=()=>{if(i>=arr.length)throw new Error('sin dados');return arr[i++]}};
const WARG={kind:'warg',name:'Warg',P:{Mv:10,F:3,S:4,D:4,A:1,W:1,C:2}},HORSE={kind:'horse',name:'Caballo',P:{Mv:10,F:2,S:3,D:4,A:0,W:1,C:0}};
const rider=(id,side,x,y,m,o)=>E.mkRider(id,side,'r'+id,P(o||{}),x,y,{mount:m});
const inf=(id,side,x,y,o)=>E.mkModel(id,side,'i'+id,P(o||{}),x,y,{});
// 1. Mejor característica entre jinete y montura [01-p63]
{const o=rider(1,'evil',0,0,WARG);const f=E.fx(o);assert.strictEqual(f.S,4);assert.strictEqual(f.F,4);assert.strictEqual(o.P.Mv,10);console.log('Orco+Warg usa Fuerza 4 y Mov 10 ok')}
// 2. Carga contra Infantería: Ataque extra y Derribar [01-p63]
{const c=rider(1,'good',0,0,HORSE,{S:4,A:1,F:6}),e=inf(2,'evil',0.984,0,{W:3,D:1});c.charged=true;
 const S=E.createGame({seed:1,models:[c,e],decider:(k,x,o)=>o[0]});S.priority='good';
 seqRng(S,[6,1,1, 6,6,6,6]); // dados: jinete 2 (A+1) + enemigo 1; luego 2 Golpes a Atrapado (Derribado)
 E.resolveFight(S,[c,e]);assert(S.events.some(x=>x.e==='knockedToGround'));assert(e.prone);console.log('Ataque extra + Derribar ok')}
// 3. No hay bonos contra Caballería
{const c=rider(1,'good',0,0,HORSE),e=rider(2,'evil',0.984,0,WARG);c.charged=true;assert.strictEqual(E.cavBonus({terrain:[],models:[c,e]},c),false);console.log('sin bonos vs caballería ok')}
// 4. Jinete Arrojado [01-p62]: 1 = impacto F3 + tumbado + inerte; 6 = infantería sin penalización
{const c=rider(1,'good',0,0,HORSE,{W:3});const S=E.createGame({seed:1,models:[c]});seqRng(S,[1,6]); // tabla=1, herir 6
 E.thrownRider(S,c,0);assert(c.prone&&c.inert&&!c.cav);assert.strictEqual(S.models.length,1);console.log('Jinete Arrojado 1: tumbado, inerte; caballo huye ok')}
{const c=rider(1,'good',0,0,WARG);const S=E.createGame({seed:1,models:[c]});seqRng(S,[6,3,3]);E.thrownRider(S,c,0);assert(!c.cav&&!c.inert&&!c.prone);console.log('Jinete Arrojado 6 ok, montura:',S.models.length>1?'se queda':'huye')}
// 5. Montura sin jinete: caballo (C=0) huye sin tirar [01-p60]
{const c=rider(1,'good',0,0,HORSE,{W:1});const S=E.createGame({seed:1,models:[c]});E.separatedMount(S,c);assert.strictEqual(S.models.length,1);assert(S.events.some(e=>e.e==='mountFlees'&&e.auto))}
// 6. Disparo a caballería: 1-3 montura, 4-6 jinete [01-p61]
{const t=rider(2,'evil',10,0,WARG,{D:5,W:1}),sh=inf(1,'good',0,0,{});sh.missile='Bow';const S=E.createGame({seed:1,models:[sh,t],decider:(k,c,o)=>o[0]});
 seqRng(S,[6,2,6,6]);E.shoot(S,sh,t);assert(S.events.some(e=>e.e==='cavHit'&&e.part==='mount'));console.log('disparo: montura ok')}
// 7. Desmontar [01-p61]
{const c=rider(1,'good',0,0,HORSE);const S=E.createGame({seed:1,models:[c],decider:(k,x,o)=>o.find(a=>a&&a.kind==='dismount')||o[0]});c.moved=4;E.dismount(S,c);assert(!c.cav&&c.moveAllow===6&&c.moved===4);console.log('desmontar ok')}
// 8. Terreno difícil x4 [01-p58]
{const TR=require('../engine/terrain');const c=rider(1,'good',0,0,HORSE),i=inf(2,'good',0,0);const S={terrain:[{type:'difficult',c:{x:5,y:0},r:3}]};
 const path=[{x:4,y:0},{x:6,y:0}];const a=TR.difficultExtra(S,c,path),b=TR.difficultExtra(S,i,path);assert(Math.abs(a-3*b)<1e-6&&b>0);console.log('difícil x4 ok')}
console.log('caballería ok');
// Derribado: un Jinete Derribado sufre automáticamente «Derribado» (Jinete Arrojado 1) [01-p60]
{const c=rider(1,'good',0,0,HORSE),e=inf(2,'evil',5,0);const S=E.createGame({seed:1,models:[c,e],decider:(k,x,o)=>o[0]});
 seqRng(S,[1,1,1,1,1,1]);E.knockProneT(S,c);const t=S.events.find(x=>x.e==='thrownRider');assert(t&&t.dice===1,'Jinete Derribado: Jinete Arrojado automático');assert(!c.cav,'ya no es Caballería');console.log('Derribado -> Jinete Arrojado 1 ok')}
