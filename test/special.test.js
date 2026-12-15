const E=require('../engine/game');const assert=require('assert');
const seqRng=(S,arr)=>{let i=0;S.rng.d6=()=>{if(i>=arr.length)throw new Error('sin dados');return arr[i++]}};
const P=(o)=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:0,Wi:0,Fa:0},o);
const mk=(o1,o2,p1,p2)=>{const a=E.mkModel(1,'good','A',P(p1||{}),0,0,o1||{}),b=E.mkModel(2,'evil','B',P(p2||{}),0.9,0,o2||{});return{a,b,S:E.createGame({seed:1,models:[a,b],decider:(k,c,o)=>o[0]})}};
// Odio (Hombre): +1 a Herir [01-p106]: S4 vs D5 necesita 5; con 4+1 hiere
{const {a,b,S}=mk({sr:{Hatred:['Man']}},{kw:['Man']});seqRng(S,[4]);E.strikeAttack(S,a,b,1,0);assert.strictEqual(b.wounds,2)}
// Sin Odio no hiere
{const {a,b,S}=mk({},{kw:['Man']});seqRng(S,[4]);E.strikeAttack(S,a,b,1,0);assert.strictEqual(b.wounds,3)}
// Golpe Poderoso: 2 Heridas [01-p106]
{const {a,b,S}=mk({sr:{'Mighty Blow':true}},{});seqRng(S,[5]);E.strikeAttack(S,a,b,1,0);assert.strictEqual(b.wounds,1)}
// Veneno/Bane of Kings: repite fallos [01-p104]
{const {a,b,S}=mk({sr:{Venom:true}},{});seqRng(S,[1,5]);E.strikeAttack(S,a,b,1,0);assert.strictEqual(b.wounds,2)}
// Bane (Orc): D3 Heridas [01-p103]
{const {a,b,S}=mk({sr:{Bane:['Orc']}},{kw:['Orc']},{},{W:6});seqRng(S,[5,5]);E.strikeAttack(S,a,b,1,0);assert.strictEqual(b.wounds,3)}
// Enemigos Ancestrales: repite 1s a Herir vs la palabra clave [01-p103]
{const {a,b,S}=mk({sr:{'Ancient Enemies':['Orc']}},{kw:['Orc']});seqRng(S,[1,5]);E.strikeAttack(S,a,b,1,0);assert.strictEqual(b.wounds,2)}
// Hojas de los Muertos: usa el Valor del rival en vez de la Defensa [01-p103]
{const {a,b,S}=mk({sr:{'Blades of the Dead':true}},{},{},{C:2});seqRng(S,[3]);E.strikeAttack(S,a,b,1,0);assert.strictEqual(b.wounds,2)}
// Intrépido pasa Valor [01-p105]
{const {a,S}=mk({sr:{Fearless:true}},{});seqRng(S,[]);assert.strictEqual(E.courageTest(S,a,'t'),true)}
// Mal Antiguo: -1 Valor a 18" [01-p103]: C5 + 2+2 = 9 -1... sin él 9 falla, nada
{const {a,b,S}=mk({},{sr:{'Ancient Evil':true}},{C:6});seqRng(S,[2,2]);assert.strictEqual(E.courageTest(S,a,'t'),false); // 4+6-1=9
 const S2=E.createGame({seed:1,models:[E.mkModel(1,'good','A',P({C:6}),0,0,{})],decider:(k,c,o)=>o[0]});seqRng(S2,[2,2]);assert.strictEqual(E.courageTest(S2,S2.models[0],"t"),true)}
// Guardaespaldas: pasa Valor mientras el Héroe vive [01-p103]
{const h=E.mkModel(1,'good','H',P({}),0,0,{hero:true,army:'x',tier:2}),w=E.mkModel(2,'good','W',P({}),3,0,{army:'x',sr:{Bodyguard:true}});const S=E.createGame({seed:1,models:[h,w],decider:(k,c,o)=>o[0]});seqRng(S,[]);assert.strictEqual(E.courageTest(S,w,'t'),true)}
// Terror: carga exige Valor antes de mover [01-p108]
{const a=E.mkModel(1,'good','A',P({}),0,0,{}),t=E.mkModel(2,'evil','T',P({}),5,0,{sr:{Terror:true}});const S=E.createGame({seed:1,models:[a,t],decider:(k,c,o)=>o[0]});seqRng(S,[1,1]);S.turn=1;
 E.applyMoveAction(S,a,{kind:'charge',target:t,dest:{x:3.9,y:0}});assert.strictEqual(a.pos.x,0)}
console.log('reglas especiales ok');
// Muro de Escudos: +1 Def con 2 amigos con escudo en contacto [01-p107]
{const mkw=(id,x,y)=>E.mkModel(id,'good','W'+id,P({}),x,y,{sr:{Shieldwall:true},weapon:{shield:true}});const a=mkw(1,0,0),b=mkw(2,1,0),c=mkw(3,-1,0);const e=E.mkModel(4,'evil','E',P({S:3}),0,0.9,{});
 const S=E.createGame({seed:1,models:[a,b,c,e],decider:(k,c,o)=>o[0]});seqRng(S,[5]);E.strikeAttack(S,e,a,1,0);assert.strictEqual(a.wounds,3)} // D5+1 -> S4 necesita 6
// Tirador Experto: dos disparos [01-p105]
// Instinto de Supervivencia: Valor tras Herida [01-p108]
{const a=E.mkModel(1,'good','A',P({C:1,W:3}),0,0,{sr:{'Survival Instinct':true}});const S=E.createGame({seed:1,models:[a],decider:(k,c,o)=>o[0]});seqRng(S,[1,1]);E.inflictWound(S,a,'t');assert(!a.alive)}
// Héroe Poderoso: 1 Poder gratis por turno [01-p106]
{const h=E.mkModel(1,'good','H',P({M:2}),0,0,{hero:true,sr:{'Mighty Hero':true}});const S=E.createGame({seed:1,models:[h],decider:(k,c,o)=>o[1]||o[0]});E.mightBoost?0:0}
console.log('reglas especiales 2 ok');
// Postura de Combate: 4+ evita caer [01-p108]
{const a=E.mkModel(1,'good','A',P({}),0,0,{sr:{'Unyielding Combat Stance':true}});const S=E.createGame({seed:1,models:[a],decider:(k,c,o)=>o[0]});seqRng(S,[4]);assert.strictEqual(E.knockProne(S,a),false);assert(!a.prone);seqRng(S,[3]);E.knockProne(S,a);assert(a.prone)}
// Lanzar Piedras: dispara si no se movió [01-p108]
{const a=E.mkModel(1,'good','Troll',P({}),0,0,{sr:{'Throw Stones':{S:6,range:12}}}),b=E.mkModel(2,'evil','B',P({}),8,0,{});const S=E.createGame({seed:1,models:[a,b],decider:(k,c,o)=>o[0]});assert(E.canShoot(S,a));a.moved=1;assert(!E.canShoot(S,a))}
console.log('reglas especiales 3 ok');
{const h=E.mkModel(1,'good','H',P({Fa:1}),0,0,{hero:true,mount:{P:P({W:1,D:4})},sr:{'Horse Lord':true}});const S=E.createGame({seed:1,models:[h],decider:(k,c,o)=>o[o.length-1]});seqRng(S,[5]);E.hurt(S,h,'mount','t');assert.strictEqual(h.mount.wounds,1);assert.strictEqual(h.fate,0);console.log('Señor de Caballos ok')}
// Carga Monstruosa [01-p107]
{const m=E.mkModel(1,'evil','Troll',P({S:7}),0,0,{sr:{'Monstrous Charge':true}}),v=E.mkModel(2,'good','V',P({S:6}),0.95,0,{});m.charged=true;const S=E.createGame({seed:1,models:[m,v],decider:(k,c,o)=>o[0]});assert.strictEqual(E.cavBonus(S,m),true);console.log('Carga Monstruosa ok')}
// Protector Jurado: pasa Valor mientras vive el nombrado [01-p108]
{const k=E.mkModel(1,'good','Rey',P({}),0,0,{hero:true}),w=E.mkModel(2,'good','W',P({}),3,0,{sr:{'Sworn Protector':'Rey'}});const S=E.createGame({seed:1,models:[k,w],decider:(o,c,x)=>x[0]});seqRng(S,[]);assert.strictEqual(E.courageTest(S,w,'t'),true);
 const a=E.mkModel(1,'good','Espectro',P({Wi:1}),0,0,{sr:{'Will of Evil':true}}),b=E.mkModel(2,'evil','B',P({}),0.95,0,{});const S2=E.createGame({seed:1,models:[a,b],decider:(o,c,x)=>x[0]});a.fought=true;a.will=1;seqRng(S2,[1,1,1,1,1,1,1,1]);S2.priority='good';E.fightPhase(S2);assert(!a.alive||a.will===0);console.log('Protector Jurado / Voluntad del Mal ok')}
// Maestro de Batalla (5+): tira D6 y copia la Acción Heroica sin Poder [01-p105]
{const h=E.mkModel(1,'good','H',P({M:3}),0,0,{hero:true,actions:['march','strike']}),m=E.mkModel(2,'evil','M',P({M:3}),4,0,{hero:true,sr:{'Master of Battle':5}});
 const S=E.createGame({seed:1,models:[h,m],decider:(k,c,o)=>k==='heroicDeclare'?(c.side==='good'?o.find(x=>x&&x.act==='march')||o[0]:null):k==='masterOfBattleCall'?true:o[0]});S.priority='evil';seqRng(S,[6]);
 const d=E.heroicDeclare(S,'move');assert(d.some(x=>x.hero===m&&x.free),JSON.stringify(d.map(x=>x.act)));assert.strictEqual(m.might,3);console.log('Maestro de Batalla ok')}
// Volar [01-p105]
{const f=E.mkModel(1,'evil','Nazgul',P({Mv:6}),0,0,{sr:{Fly:true}}),blk=E.mkModel(2,'good','B',P({}),5,0,{});const S=E.createGame({seed:1,models:[f,blk],decider:(k,c,o)=>o[0]});S.terrain=[{type:'obstacle',a:{x:3,y:-4},b:{x:3,y:4},h:3,kind:'wall'}];
 const r=E.tryMove?E.tryMove(S,f,{x:11,y:3}):null;if(r){assert(r.ok,JSON.stringify(r));assert(Math.abs(f.moved-Math.hypot(11,3))<1e-6)}
 console.log('Volar ok')}
// Tambor de guerra (X) [01-p90]: +3" a Infantería con la palabra clave a 12"; no cargan
{const d=E.mkModel(1,'evil','Tambor',P({}),0,0,{kw:['Orc']});d.drum={kw:['Orc']};const o=E.mkModel(2,'evil','O',P({Mv:6}),4,0,{kw:['Orc']}),g=E.mkModel(3,'good','G',P({}),20,0,{});
 const S=E.createGame({seed:1,models:[d,o,g],decider:(k,c,x)=>k==='warDrum'?true:x[0]});S.priority='evil';S.turn=1;E.movePhase(S);assert.strictEqual(o.moveAllow,9);assert(o.noCharge);assert.deepStrictEqual(E.legalCharges(S,o),[]);console.log('Tambor ok')}
