const E=require('../engine/game'),AB=require('../engine/armybonus'),assert=require('assert');
const P=(o)=>Object.assign({Mv:6,F:4,Sh:3,S:3,D:5,A:1,W:3,C:5,M:0,Wi:0,Fa:0},o);
const seq=(S,v)=>{let i=0;S.rng.d6=()=>v[i++%v.length]};
// Rohan: +1 Fuerza al cargar solo Jinete de Rohan y solo si Cargó [02 Rohan]
{const r=E.mkModel(1,'good','Rider',P({S:3}),0,0,{army:'Rohan',kw:['Man']});r.cav=true;r.charged=true;
 const S=E.createGame({seed:1,models:[r]});assert.strictEqual(AB.chargeStr(S,r),0);   // sin Bonus activo
 AB.activate(S,'good','Rohan',['rohanChargeStrength']);assert.strictEqual(AB.chargeStr(S,r),1);
 r.charged=false;assert.strictEqual(AB.chargeStr(S,r),0);r.charged=true;r.cav=false;assert.strictEqual(AB.chargeStr(S,r),0);
 const o=E.mkModel(2,'good','Otro',P({}),0,0,{army:'Minas Tirith',kw:[]});o.cav=true;o.charged=true;assert.strictEqual(AB.chargeStr(S,o),0)}   // otro ejército: nada
// Águilas
{const a=E.mkModel(1,'good','Eagle',P({}),0,0,{army:'The Misty Mountains',kw:['Eagle']});a.charged=true;const S=E.createGame({seed:1,models:[a]});AB.activate(S,'good','The Misty Mountains',['eagleChargeStrength']);assert.strictEqual(AB.chargeStr(S,a),1)}
// Khazâd-dûm repite 1 para Herir
{const d=E.mkModel(1,'good','Dwarf',P({S:3}),0,0,{army:'The Kingdom of Khazad-dum',kw:['Dwarf','Khazad-dum'],extra:{}}),v=E.mkModel(2,'evil','V',P({D:3,W:5}),0.9,0,{kw:[]});
 const S=E.createGame({seed:1,models:[d,v]});AB.activate(S,'good','The Kingdom of Khazad-dum',['khazadReroll1ToWound']);assert(AB.rr1Wound(S,d));
 seq(S,[1,6]);E.strikeAttack(S,d,v,1,0);assert.strictEqual(v.wounds,4);   // 1 repetido -> 6, hiere
 const S2=E.createGame({seed:1,models:[Object.assign({},d,{}),v]});}
// Integración con el motor: sin Bonus no repite
{const d=E.mkModel(1,'good','Dwarf',P({S:3}),0,0,{army:'The Kingdom of Khazad-dum',kw:['Dwarf','Khazad-dum']}),v=E.mkModel(2,'evil','V',P({D:3,W:5}),0.9,0,{kw:[]});
 const S=E.createGame({seed:1,models:[d,v]});seq(S,[1,6]);E.strikeAttack(S,d,v,1,0);assert.strictEqual(v.wounds,5)}
console.log('bonus de ejército (cargas/repeticiones) ok');
// Arnor: Valor automático a 6" de Arvedui
{const k=E.mkModel(1,'good','Arvedui, Last King of Arnor',P({}),0,0,{army:'Arnor',hero:true}),w=E.mkModel(2,'good','Warrior of Arnor',P({C:1}),5,0,{army:'Arnor'}),far=E.mkModel(3,'good','Warrior of Arnor',P({C:1}),20,0,{army:'Arnor'});
 const S=E.createGame({seed:1,models:[k,w,far],decider:(a,b,o)=>o[0]});AB.activate(S,'good','Arnor',['arnorProtectKing']);
 seq(S,[1,1]);assert.strictEqual(E.courageTest(S,w,'x'),true);assert.strictEqual(E.courageTest(S,far,'x'),false)}
// Rivendell: repetir disparo fallado cerca del líder si no se movió
{const l=E.mkModel(1,'good','Leader',P({}),0,0,{army:'Rivendell',hero:true});l.leader=true;const a=E.mkModel(2,'good','Archer',P({Sh:3}),3,0,{army:'Rivendell',missile:'Bow'}),t=E.mkModel(3,'evil','T',P({}),20,0,{});
 const S=E.createGame({seed:1,models:[l,a,t],decider:(x,y,o)=>o[0]});AB.activate(S,'good','Rivendell',['rivendellRerollShots']);
 assert(AB.rivendellReroll(S,a));seq(S,[2,6,6,6,6]);E.shoot(S,a,t);assert(S.events.some(e=>e.e==='reroll'));
 a.moved=3;assert(!AB.rivendellReroll(S,a))}
// Mahûd: Valor automático junto a un Héroe Mahûd Trabado
{const h=E.mkModel(1,'evil','Mahud King',P({}),0,0,{army:'Far Harad',hero:true,kw:['Mahud']}),w=E.mkModel(2,'evil','Mahud Warrior',P({C:1}),4,0,{army:'Far Harad',kw:['Mahud']}),e=E.mkModel(3,'good','E',P({}),1,0,{});
 const S=E.createGame({seed:1,models:[h,w,e]});AB.activate(S,'evil','Far Harad',['mahudPride']);assert(AB.mahudPass(S,w));assert(!AB.mahudPass(S,h))}
// Fuerza Rota: Isengard 66 %; Fellowship con Frodo; Barad-dûr con Sauron
{const mk=(n,side,army,name)=>Array.from({length:n},(_,i)=>E.mkModel(100*(side==='good'?1:2)+i,side,name||'W',P({}),i,0,{army}));
 const ms=mk(10,'evil','Isengard'),S=E.createGame({seed:1,models:ms.concat(mk(10,'good','Rohan'))});AB.activate(S,'evil','Isengard',['isengardBroken66'],true);
 S.start={good:10,evil:10};S.casualties={good:0,evil:6};assert.strictEqual(E.isBroken(S,'evil'),false);S.casualties.evil=7;assert.strictEqual(E.isBroken(S,'evil'),true)}
{const f=E.mkModel(1,'good','Frodo Baggins',P({}),0,0,{army:'The Fellowship',hero:true}),g=E.mkModel(2,'good','Sam',P({}),1,0,{army:'The Fellowship'});const S=E.createGame({seed:1,models:[f,g]});AB.activate(S,'good','The Fellowship',['fellowshipNeverBroken'],true);S.start={good:2,evil:0};S.casualties={good:2,evil:0};assert.strictEqual(E.isBroken(S,'good'),false);f.alive=false;assert.strictEqual(E.isBroken(S,'good'),true)}
{const s=E.mkModel(1,'evil','The Dark Lord Sauron',P({W:3}),0,0,{army:'Barad-dur',hero:true});const o=E.mkModel(2,'evil','Orc',P({}),1,0,{army:'Barad-dur'});const S=E.createGame({seed:1,models:[s,o]});AB.activate(S,'evil','Barad-dur',['baradDurNeverBroken'],true);S.start={good:0,evil:2};S.casualties={good:0,evil:2};assert.strictEqual(E.isBroken(S,'evil'),false);s.wounds=2;assert.strictEqual(E.isBroken(S,'evil'),true);s.wounds=3;s.alive=false;assert.strictEqual(E.isBroken(S,'evil'),true)}
console.log('bonus de ejército (valor/disparo/ruptura) ok');
// Mordor: +1 Valor y repetir 1s si tiene más modelos
{const a=Array.from({length:3},(_,i)=>E.mkModel(10+i,'evil','Orc Warrior',P({C:1}),i,0,{army:'Mordor',kw:['Warrior']})),b=[E.mkModel(1,'good','G',P({}),30,0,{})];
 const S=E.createGame({seed:1,models:a.concat(b)});AB.activate(S,'evil','Mordor',['mordorMoreModels']);assert(AB.mordorActive(S,a[0]));assert.strictEqual(AB.courageBonus(S,a[0]),1);
 S.models.push(E.mkModel(2,'good','G2',P({}),31,0,{}),E.mkModel(3,'good','G3',P({}),32,0,{}));assert(!AB.mordorActive(S,a[0]))}   // 3 vs 3: no
// Easterling: +1 Valor con la fuerza Rota
{const e=E.mkModel(1,'evil','Easterling Warrior',P({C:3}),0,0,{army:'The Easterlings',kw:['Easterling','Warrior']}),g=E.mkModel(2,'good','G',P({}),30,0,{});
 const S=E.createGame({seed:1,models:[e,g]});AB.activate(S,'evil','The Easterlings',['easterlingBrokenCourage']);S.start={good:1,evil:10};S.casualties={good:0,evil:2};assert.strictEqual(AB.courageBonus(S,e),0);S.casualties.evil=6;assert.strictEqual(AB.courageBonus(S,e),1)}
// Angmar: Terror cerca de un Héroe Espíritu
{const o=E.mkModel(1,'evil','Angmar Orc',P({}),0,0,{army:'Angmar',kw:['Orc']}),sp=E.mkModel(2,'evil','Barrow-wight',P({}),2,0,{army:'Angmar',hero:true,kw:['Spirit']}),c=E.mkModel(3,'good','C',P({}),5,0,{kw:[]});
 const S=E.createGame({seed:1,models:[o,sp,c]});const SP=E.SP;assert.strictEqual(!!SP.terrorFor(S,c,o),false);AB.activate(S,'evil','Angmar',['angmarTerrorNearSpirit']);assert.strictEqual(!!SP.terrorFor(S,c,o),true);sp.pos.x=20;assert.strictEqual(!!SP.terrorFor(S,c,o),false)}
// Drúadan: el Sigilo del enemigo no vale contra ellos
{const L=require('../engine/los');const w=E.mkModel(1,'good','Wose',P({}),0,0,{army:'Wildmen of Druadan'}),t=E.mkModel(2,'evil','Elf',P({}),20,0,{sr:{'Stalk Unseen':true}});
 const S=E.createGame({seed:1,models:[w,t]});S.terrain=[{type:'difficult',c:{x:10,y:0},r:2,h:0}];assert.strictEqual(L.los(S,w,t),false);AB.activate(S,'good','Wildmen of Druadan',['noStalkUnseenAgainst']);assert.strictEqual(L.los(S,w,t),true)}   // Sigilo oculta a >6" tras terreno; con el Bonus de Drúadan no
console.log('bonus de ejército (Mordor/Easterling/Angmar/Drúadan) ok');
// ---- validación: bandas sin capitán y límites de arcos ----
(function(){const A=require('../engine/armies');const assert=require('assert');
  const mk=(n,hero,mis)=>({name:n,hero:!!hero,tier:hero?3:5,missile:mis,followers:[]});
  const wb=(cap,k,mis)=>({captain:cap,followers:Array.from({length:k},()=>mk('Warrior',false,mis))});
  // Dead: banda de 8 sin Héroe válida; de 7 no
  let r=A.validateForce([{army:'The Dead of Dunharrow',warbands:[wb(mk('Warrior of the Dead'),7),wb(mk('King of the Dead',true),1)]}]);
  assert(!r.errors.some(e=>/capit/.test(e)&&/Héroe capitán/.test(e)),'Dead 8 sin capitán: '+r.errors);
  r=A.validateForce([{army:'The Dead of Dunharrow',warbands:[wb(mk('Warrior of the Dead'),6),wb(mk('King of the Dead',true),1)]}]);
  assert(r.errors.some(e=>/Héroe capitán/.test(e)),'Dead 7 requiere capitán');
  // Serpent: 50% arcos
  r=A.validateForce([{army:'The Serpent Horde',warbands:[{captain:mk('Hero',true),followers:[...Array(6).fill(0).map(()=>mk('Haradrim Warrior',false,'bow')),...Array(6).fill(0).map(()=>mk('Haradrim Warrior',false,null))]}]}]);
  assert(!r.errors.some(e=>/arcos/.test(e)),'Serpent 50%: '+r.errors);
  console.log('ok validate captainless/bows');
})();
// ---- Ents inmunes / veneno Serpent ----
(function(){const E=require('../engine/game'),AB=E.AB,assert=require('assert');
  const seq=(S,a)=>{let i=0;S.rng.d6=()=>{if(i>=a.length)throw new Error('sin dados');return a[i++]}};
  const P=o=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:3,Wi:3,Fa:3},o);
  const mkS=(army,dec)=>{const g=E.mkModel(1,'good','G',P({}),0,0,{hero:true});g.powers=[{name:'Immobilise/Transfix',cast:3}];
    const ent=E.mkModel(2,'evil','Ent',P({}),8,0,{hero:true,kw:['Ent'],army});const S=E.createGame({seed:1,models:[g,ent],decider:dec||((k,c,o)=>k==='castWill'?1:k==='resistWill'?0:o[0])});return{g,ent,S}};
  let {g,ent,S}=mkS('Fangorn');AB.activate(S,'evil','Fangorn',['entsImmuneMovementPowers']);seq(S,[3]);
  E.MG.cast(S,g,{pw:g.powers[0],target:ent},false);assert(!ent.transfixed,'Ent inmune a Inmovilizar');
  ({g,ent,S}=mkS('Fangorn'));seq(S,[3]);E.MG.cast(S,g,{pw:g.powers[0],target:ent},false);assert(ent.transfixed,'sin Bonus activo sí le afecta');
  // Serpent: arqueros con veneno repiten 1 al herir
  const a=E.mkModel(1,'evil','Haradrim Warrior',P({Sh:3}),0,0,{missile:'Bow'});a.poisonedMissile=true;
  const v=E.mkModel(2,'good','V',P({D:4}),8,0,{});const S2=E.createGame({seed:1,models:[a,v]});
  seq(S2,[6,1,6,6,6,6]);const r=E.shoot(S2,a,v);assert(r.hit,'impacta');assert(v.wounds<3||v.alive===false||v.wounds===2,'repite el 1 al herir');
  console.log('ok Ents inmunes + veneno Serpent');
})();
// ---- Aguantad firmes: rango, visibilidad, Aliados Imposibles, Rangers, Sharkey ----
(function(){const E=require('../engine/game'),AB=E.AB,assert=require('assert');
  const P=o=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:3,Wi:3,Fa:3},o);
  const sf=(hn,army,x,opt)=>{const h=E.mkModel(1,'good',hn,P({}),0,0,{hero:true,army:army||'A'});const w=E.mkModel(2,'good',(opt&&opt.wn)||'Warrior',P({}),x,0,{army:(opt&&opt.warmy)||army||'A'});
    const S=E.createGame({seed:1,models:[h,w]});if(opt&&opt.imp)AB.setImpossible(S,'good');if(opt&&opt.hook)AB.activate(S,'good',opt.hook[0],[opt.hook[1]]);return AB.standFast(S,w,h,x-1)};
  assert(sf('Hero','A',5.9)&&!sf('Hero','A',8),'6" por defecto');
  assert(sf('Théoden, King of Rohan','Rohan',12),'Théoden 12"');
  assert(!sf('Hero','A',3,{imp:true,warmy:'B'}),'Imposibles: solo misma lista');
  assert(sf('Hero','A',3,{imp:true}),'misma lista sí');
  assert(sf('Aragorn - Strider','The Fellowship',3,{imp:true,warmy:'The Rangers',wn:'Dunedain',hook:['The Rangers','rangersStandFast']}),'Rangers exceden Imposibles');
  assert(sf('Saruman the White','Isengard',3,{wn:'X'})&&!sf('Gwaihir','A',3,{wn:'Orc'}),'Gwaihir solo Eagle/Wizard');
  const S0=E.createGame({seed:1,models:[E.mkModel(1,'evil',"Sharkey",P({}),0,0,{hero:true,army:"Sharkey's Rogues"}),E.mkModel(2,'evil','Ruffian',P({}),40,0,{army:"Sharkey's Rogues"})]});
  AB.activate(S0,'evil',"Sharkey's Rogues",['sharkeyStandFastBoard']);assert(AB.standFast(S0,S0.models[1],S0.models[0],39),'Sharkey: todo el tablero');
  console.log('ok Aguantad firmes');
})();
// ---- Easterlings: repetir dado de fin / Heroicas de Aliados Imposibles ----
(function(){const E=require('../engine/game'),AB=E.AB,assert=require('assert');
  const P=o=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:3,Wi:3,Fa:3},o);
  const h=E.mkModel(1,'evil','Hero',P({}),0,0,{hero:true,army:'The Easterlings'});const S=E.createGame({seed:1,models:[h]});
  AB.activate(S,'evil','The Easterlings',['easterlingRerollEnd']);assert(AB.easterlingEndReroll(S,'evil'));S.easterRerollUsed={evil:true};assert(!AB.easterlingEndReroll(S,'evil'),'solo una vez');
  S.easterRerollUsed={};h.alive=false;assert(!AB.easterlingEndReroll(S,'evil'),'necesita Héroe vivo');
  const a=E.mkModel(1,'good','H',P({}),0,0,{hero:true,army:'A'}),b=E.mkModel(2,'good','W',P({}),2,0,{army:'B'});const S2=E.createGame({seed:1,models:[a,b]});
  assert(AB.heroicBenefit(S2,a,b));AB.setImpossible(S2,'good');assert(!AB.heroicBenefit(S2,a,b),'Imposibles: Heroica solo misma lista');
  console.log('ok Easterlings fin + Heroicas Imposibles');
})();
(function(){const E=require('../engine/game'),AB=E.AB,assert=require('assert');
  const P=o=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:3,Wi:3,Fa:3},o);
  const g=E.mkModel(1,'evil','Moria Goblin',P({}),0,0,{kw:['Goblin'],army:'Moria'}),t=E.mkModel(2,'good','T',P({}),1,0,{});
  const S=E.createGame({seed:1,models:[g,t]});AB.activate(S,'evil','Moria',['moriaTrappedFight']);
  assert.strictEqual(AB.moriaFight(S,g,[t]),0);t.prone=true;assert.strictEqual(AB.moriaFight(S,g,[t]),1);console.log('ok Moria +1 Pelea vs Tumbado');
})();
(function(){const E=require('../engine/game'),AB=E.AB,assert=require('assert');
  const P=o=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:3,Wi:3,Fa:3},o);const F='The Fiefdoms';
  const f=E.mkModel(1,'good','Forlong the Fat',P({}),0,0,{hero:true,army:F}),ax=E.mkModel(2,'good','Axemen of Lossarnach',P({}),4,0,{army:F}),kn=E.mkModel(3,'good','Knight of Dol Amroth',P({}),4,1,{army:F});
  const S=E.createGame({seed:1,models:[f,ax,kn]});
  assert(AB.fiefRr1(S,ax),'Forlong: solo Axemen sin Bonus');assert(!AB.fiefRr1(S,kn),'otros no sin Bonus');
  AB.activate(S,'good',F,['fiefdomsStarAbilities']);assert(AB.fiefRr1(S,kn),'con Bonus a todos');
  kn.pos={x:30,y:0};assert(!AB.fiefRr1(S,kn),'fuera de 6"');console.log('ok Feudos *');
})();
// Consejo Blanco «Are you in need of assistance?»: +1 a la tirada de Resistir con otro miembro a 6" [doc10-p84]
{const W='The White Council',a=E.mkModel(1,'good','Saruman',P({Wi:3,M:3}),0,0,{army:W,kw:['Wizard','Hero']}),b=E.mkModel(2,'good','Galadriel',P({}),5,0,{army:W,kw:['Elf','Hero']});
 a.hero=true;a.will=3;const S=E.createGame({seed:1,models:[a,b],decider:(x,y,o)=>o[0]});AB.activate(S,'good',W,['whiteCouncilResist']);
 const M=E.MG;a.resistBonus=1;seq(S,[3]);assert.strictEqual(M.resist(S,a,4),true,'3+1 >= 4 con otro miembro a 6"');
 b.pos={x:30,y:0};a.will=3;seq(S,[3]);assert.strictEqual(M.resist(S,a,4),false,'sin miembro cerca no hay +1');console.log('ok Consejo Blanco')}
// Dark Powers of Dol Guldur: el Nigromante añade 1 dado gratis al lanzar gastando Voluntad [doc10-p108]
{const D='Dark Powers of Dol Guldur',n=E.mkModel(1,'evil','The Necromancer of Dol Guldur',P({Wi:25,M:3}),0,0,{army:D,kw:['Spirit','Hero']});n.hero=true;n.will=5;
 const t=E.mkModel(2,'good','Target',P({}),3,0,{army:'Rohan',kw:['Man']});const S=E.createGame({seed:1,models:[n,t],decider:(a,b,o)=>o[0]});AB.activate(S,'evil',D,['necroFreeWill']);
 let ev=null;const em=S.emit;S.emit=(e,x)=>{if(e.e==='cast')ev=e;return em.call(S,e,x)};
 seq(S,[1,1,1]);E.MG.cast(S,n,{pw:{name:'Compel',cast:4,range:12},target:t},false);
 assert.strictEqual(ev.dice.length,ev.spend+1,'1 dado gratis');console.log('ok Dol Guldur Nigromante')}
// Los Trolls: la Hoguera cuenta como estandarte [doc10-p125]
{const t=E.mkModel(1,'evil','Bill the Troll',P({}),0,0,{army:'The Trolls',kw:['Troll']});const S=E.createGame({seed:1,models:[t]});
 S.campfire={x:2,y:0,r:0.5};assert.strictEqual(AB.trollCampfireBanner(S,t),false,'sin Bonus activo');AB.activate(S,'evil','The Trolls',['trollsCampfire']);assert.strictEqual(AB.trollCampfireBanner(S,t),true);
 S.campfire={x:20,y:0,r:0.5};assert.strictEqual(AB.trollCampfireBanner(S,t),false);console.log('ok Trolls hoguera estandarte')}
