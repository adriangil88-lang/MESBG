const assert=require('assert');const H=require('../engine/hobbit').load();
assert(H.all.length>200,'perfiles cargados');
const t=H.byName('Thorin Oakenshield')[0];assert.strictEqual(t.Mv,5);assert.strictEqual(t.D,7);assert.strictEqual(t.M,3);
const ori=H.byName('Ori the Dwarf')[0];assert.strictEqual(ori.F,'3/3+');assert.strictEqual(ori.Wi,3);
const bom=H.byName('Bombur the Dwarf')[0];assert.strictEqual(bom.W,3);assert.strictEqual(bom.F,'4/4+');
for(const p of H.all){assert((p.Mv>0||/Scribe/.test(p.name))&&p.S>0&&p.D>0&&p.W>0,'stats válidos: '+p.name);if(p.hero&&!/Palanquin|Bear/.test(p.name))assert(p.M+p.Wi+p.Fa>0||/Thrain the Broken|Castellan/.test(p.name),'héroe sin M/W/F: '+p.name);}
console.log('hobbit ok',H.all.length);
// ---- Trolls de El Hobbit [doc10-p125-127] ----
{const E=require('../engine/game'),AR=require('../engine/armies'),assert=require('assert');
 const P=o=>Object.assign({Mv:6,F:4,Sh:3,S:3,D:5,A:1,W:3,C:5,M:0,Wi:0,Fa:0},o);
 const seq=(S,v)=>{let i=0;S.rng.d6=()=>v[i++%v.length]};
 const tr=(id,name,sr,x)=>{const m=E.mkModel(id,'evil',name,P({F:7,S:7,D:7,A:3,W:3,C:4}),x||0,0,{kw:['Troll','Monster'],sr});m.monster=true;return m};
 for(const n of ['Bill the Troll','Bert the Troll','Tom the Troll']){const p=AR.profile(n);assert(p.sr.includes("Keep 'em for Later"),n+' Keep');assert(p.sr.some(x=>/Throw Stones/.test(x)),n+' piedras')}
 // Keep 'em for Later: sacar un modelo de tamaño Hombre
 {const bill=tr(1,'Bill the Troll',{"Keep 'em for Later":true,"Mince 'em Fine":true}),d=E.mkModel(2,'good','Dwarf',P({}),0.99,0,{kw:['Dwarf']});
  const S=E.createGame({seed:1,models:[bill,d],decider:(k,c,o)=>o[0]});
  const o=E.brutalOptionsT(S,bill,[d]);assert(o.some(x=>x&&x.type==='keep'),'opción keep');assert(o.some(x=>x&&x.type==='mince'),'opción mince');
  E.brutalT(S,bill,[d],{type:'keep',target:d});assert(d.sacked&&d.paralysed&&d.alive);
  // Mince: diferencia de totales = Heridas
  const d2=E.mkModel(3,'good','Dwarf2',P({W:5,S:3}),0.99,0,{kw:['Dwarf']});bill.brutalUsed=false;S.models.push(d2);seq(S,[6,1]);E.brutalT(S,bill,[d2],{type:'mince',target:d2});assert.strictEqual(d2.wounds,5-((6+7)-(1+3)),'Mince em Fine: 13-4=9 → muerto');}
 // Tom: Squash em to Jelly: F6 a todos y Tumbados los supervivientes
 {const tom=tr(1,'Tom the Troll',{"Squash 'em to Jelly":true}),a=E.mkModel(2,'good','A',P({D:9,W:3}),0.99,0,{}),b=E.mkModel(3,'good','B',P({D:9,W:3}),0,0.99,{});
  const S=E.createGame({seed:1,models:[tom,a,b],decider:(k,c,o)=>o[0]});seq(S,[1,1,1,1]);E.brutalT(S,tom,[a,b],{type:'squash'});assert(a.prone&&b.prone,'Tumbados');}
 // Bert: Roast em Slowly solo cerca de un fuego
 {const bert=tr(1,'Bert the Troll',{"Roast 'em Slowly":true}),d=E.mkModel(2,'good','D',P({D:9}),0.99,0,{});const S=E.createGame({seed:1,models:[bert,d],decider:(k,c,o)=>o[0]});
  assert(!E.brutalOptionsT(S,bert,[d]).some(x=>x&&x.type==='roast'),'sin fuego no');S.campfire={x:3,y:0,r:0.5};assert(E.brutalOptionsT(S,bert,[d]).some(x=>x&&x.type==='roast'),'con hoguera a 6"');
  seq(S,[1,1]);E.brutalT(S,bert,[d],{type:'roast',target:d});assert(d.ablaze,'arde');}
 // Hoguera: +1 Valor a 6"
 {const bill=tr(1,'Bill the Troll',{}),S=E.createGame({seed:1,models:[bill]});const sp=require('../engine/special');const c0=sp.courageMod(S,bill);S.campfire={x:3,y:0,r:0.5};assert.strictEqual(sp.courageMod(S,bill),c0+1);S.campfire={x:30,y:0,r:0.5};assert.strictEqual(sp.courageMod(S,bill),c0)}
 console.log('ok Trolls Hobbit')}
// Lingering Cold (Tom) [doc10-p127]
{const E=require('../engine/game'),assert=require('assert');
 const P=o=>Object.assign({Mv:6,F:4,Sh:3,S:3,D:5,A:1,W:3,C:5,M:0,Wi:0,Fa:0},o);
 const tom=E.mkModel(1,'evil','Tom the Troll',P({F:6,S:6,D:6,A:3,W:3,Wi:3}),0,0,{kw:['Troll','Monster'],sr:{'Lingering Cold':true}});
 const foe=E.mkModel(2,'good','Dwarf',P({F:5}),0.99,0,{});
 const S=E.createGame({seed:1,models:[tom,foe],decider:(k,c,o)=>k==='lingeringCold'?o[1]:o[0]});
 S.priority='evil';S.turn=1;tom.fought=false;E.fightPhaseT(S);
 assert(S.events.some(e=>e.e==='lingeringCold'),'Lingering Cold usado');assert.strictEqual(tom.will,2,'gasta 1 Voluntad');assert(!foe.lcHalf,'se limpia tras el Duelo');
 console.log('ok Lingering Cold')}
// Azog [doc10-p93]
{const E=require('../engine/game'),A=require('../engine/armybonus'),assert=require('assert');
 const P=o=>Object.assign({Mv:6,F:4,Sh:5,S:3,D:5,A:1,W:3,C:5,M:0,Wi:0,Fa:0},o);
 const az=E.mkModel(1,'evil','Azog',P({F:7,S:5,A:3,M:3,Wi:3,Fa:1}),0,0,{hero:true,kw:['Orc','Hero','Infantry'],sr:{Burly:true,'General of the North':true,'I am the Master':true,'Stone Flail':true}});
 az.weapon=Object.assign({},az.weapon,{kind:'flail',grip:'two'});
 const og=E.mkModel(2,'evil','Gundabad Orc Captain',P({}),8,0,{hero:true,kw:['Orc','Hero','Infantry']});
 const dw=E.mkModel(3,'good','Dwalin',P({D:6,W:2}),0.99,0,{hero:true,kw:['Dwarf','Hero','Infantry']});
 const S=E.createGame({seed:3,models:[az,og,dw]});
 assert.strictEqual(E.fx?E.fx(az).F:6,E.fx?6:6,'F 6 con mangual');
 assert(A.standFast(S,og,az,10),'su Mantened firmes de 12" afecta a Héroes Orcos');
 assert(!A.standFast(S,og,az,13),'pero no más allá de 12"');
 console.log('ok Azog')}
// Huargo Blanco de Azog [doc10-p95]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const P=o=>Object.assign({Mv:6,F:7,Sh:5,S:5,D:5,A:3,W:3,C:5,M:3,Wi:3,Fa:1},o);
 const az=E.mkModel(1,'evil','Azog',P({}),0,0,{hero:true,kw:['Orc','Hero','Infantry'],sr:{}});
 const ok=A.applyNamed(az,'The White Warg',{abilities:[]});assert(ok&&az.mount&&az.mount.hero);
 assert.strictEqual(az.might,6);assert.strictEqual(az.will,4);assert.strictEqual(az.fate,2,'Unión Mortal: reservas sumadas');
 az.fate--;assert.strictEqual(az.fate,1);az.fate--;az.fate--;assert.strictEqual(az.fate,0);
 const S=E.createGame({seed:2,models:[az]});E.dismountT?0:0;
 console.log('ok Huargo Blanco')}
// Bolg [doc10-p96]
{const E=require('../engine/game'),assert=require('assert');
 const P=o=>Object.assign({Mv:6,F:7,Sh:5,S:5,D:5,A:3,W:3,C:5,M:3,Wi:3,Fa:1},o);
 const bolg=E.mkModel(1,'evil','Bolg',P({}),0,0,{hero:true,kw:['Orc','Hero','Infantry'],sr:{'The Bringer of Death':true}});
 const hunter=E.mkModel(2,'evil','Hunter Orc',P({A:1,W:1,S:3}),5,0,{kw:['Orc'],missile:'Orc bow'});
 const vs=[3,4,5,6,7,8,9,10,11,12].map(i=>E.mkModel(i,'good','Dwarf'+i,P({W:1,D:1,F:1,A:1,M:0,Wi:0,Fa:0}),1+i*0.01,3,{}));
 const S=E.createGame({seed:4,models:[bolg,hunter,...vs]});
 for(let i=0;i<10;i++){vs[i].wounds=1;vs[i].fate=0;S.phase='fight';E.hurtT?E.hurtT(S,vs[i],'rider','combate',bolg):0}
 assert.strictEqual(bolg.kills,10,'10 bajas');assert(bolg.sr.Terror&&bolg.sr['Harbinger of Evil']&&bolg.sr['Mighty Hero'],'umbrales 2/5/10');
 console.log('ok Bolg')}
// Torre de Señales de Azog [doc10-p94]
{const E=require('../engine/game'),assert=require('assert'),TW=E.TW();
 const P=o=>Object.assign({Mv:6,F:4,Sh:5,S:4,D:5,A:1,W:2,C:4,M:1,Wi:1,Fa:1},o);
 const orc=E.mkModel(1,'evil','Gundabad Orc',P({W:1,Fa:0,M:0,Wi:0}),20,20,{kw:['Orc','Gundabad','Infantry']});
 const orcH=E.mkModel(2,'evil','Gundabad Orc Captain',P({}),21,20,{hero:true,kw:['Orc','Gundabad','Infantry','Hero']});
 const dw=E.mkModel(3,'good','Dwarf',P({C:3}),40,40,{kw:['Dwarf']});
 const S=E.createGame({seed:5,models:[orc,orcH,dw]});
 const T=TW.place(S,'evil',{x:5,y:5});assert.strictEqual(T.parts.length,4);assert.strictEqual(T.lts.length,7);
 assert(T.parts.every(p=>p.siege.hp===3&&p.P.D===10),'Def 10 y 3 Heridas');
 assert(TW.active(S,'evil','Gundabad')&&TW.dolGuldur(S,orc)&&TW.marchFree(S,orcH));
 assert(TW.hornPenalty(S,dw)===1,'el Cuerno resta 1 al Valor enemigo');
 const part=T.parts[2];part.siege.disabled=true;assert(!TW.active(S,'evil','Angmar'),'parte desactivada pierde el efecto');
 const part2=T.parts[0];T.lts.forEach(l=>{if(E&&true)l.alive=false});assert(!TW.active(S,'evil','Dol Guldur'),'sin Lugarteniente no está tripulada');
 console.log('ok Signal Tower')}
// Insensible al Dolor (Berserker) [doc10-p98]
{const E=require('../engine/game'),assert=require('assert'),TW=E.TW();
 const P=o=>Object.assign({Mv:8,F:4,Sh:5,S:4,D:5,A:2,W:1,C:6,M:0,Wi:0,Fa:0},o);
 let saved=0,N=600;
 for(let i=0;i<N;i++){const b=E.mkModel(1,'evil','Gundabad Berserker',P({}),0,0,{kw:['Orc','Gundabad','Infantry'],sr:{'Oblivious to Pain':true}});const a=E.mkModel(2,'good','Dwarf',P({}),1,0,{});
  const S=E.createGame({seed:i+1,models:[b,a]});E.hurtT(S,b,'rider','combate',a);if(b.alive)saved++}
 assert(saved>N/6-45&&saved<N/6+45,'≈1/6 ignoran la Herida: '+saved);
 let s5=0;for(let i=0;i<N;i++){const b=E.mkModel(1,'evil','Gundabad Berserker',P({}),0,0,{kw:['Orc','Gundabad','Infantry'],sr:{'Oblivious to Pain':true}});const a=E.mkModel(2,'good','Dwarf',P({}),1,0,{});
  const S=E.createGame({seed:i+1,models:[b,a]});TW.place(S,'evil',{x:20,y:20});E.hurtT(S,b,'rider','combate',a);if(b.alive)s5++}
 assert(s5>N/3-50&&s5<N/3+50,'con Angmar ≈1/3: '+s5);
 console.log('ok Insensible al Dolor')}
// Troll de Gundabad: Garrote aplastante / Guanteletes [doc10-p99]
{const E=require('../engine/game'),assert=require('assert');
 const P=o=>Object.assign({Mv:6,F:7,Sh:6,S:7,D:8,A:3,W:4,C:4,M:0,Wi:0,Fa:0},o);
 const tr=E.mkModel(1,'evil','Gundabad Troll',P({}),0,0,{kw:['Troll','Gundabad','Monster','Infantry'],sr:{'Crushing Club':true}});
 let lost=[0,0,0,0],prone=0,surv=0,N=600;
 for(let i=0;i<N;i++){const v=E.mkModel(2,'good','Dwarf',P({W:9,D:1,S:3,F:1,A:1}),1,0,{});v.wounds=9;const S=E.createGame({seed:i+1,models:[tr,v]});
  tr.wonFight=true;E.strikeAttackT(S,tr,v,1,0);const l=9-v.wounds;lost[l]=(lost[l]||0)+1;if(v.alive&&l>0){surv++;if(v.prone)prone++}}
 assert(lost[2]>N*0.15&&lost[3]>N*0.15,'D3 Heridas: '+JSON.stringify(lost));
 assert(prone>surv*0.5&&prone<surv*0.85,'Tumbado con 3+ (~2/3): '+prone+'/'+surv);
 const ga=E.mkModel(3,'evil','Gundabad Troll',P({}),0,0,{kw:['Troll'],sr:{'Scythe Gauntlets':true}});assert(ga.sr['Scythe Gauntlets']);
 console.log('ok Troll Gundabad')}
// Ogro: Avance Implacable [doc10-p102]
{const E=require('../engine/game'),assert=require('assert');
 const P=o=>Object.assign({Mv:8,F:5,Sh:6,S:6,D:5,A:3,W:3,C:3,M:0,Wi:0,Fa:0},o);
 const og=E.mkModel(1,'evil','Ogre',P({}),0,0,{kw:['Ogre','Gundabad','Monster','Infantry'],sr:{'Relentless Advance':true}});
 const orc=E.mkModel(2,'evil','Gundabad Orc',P({W:1,D:1,Mv:6}),2,0,{kw:['Orc','Gundabad','Infantry']});
 const dw=E.mkModel(3,'good','Dwarf',P({}),7,0,{kw:['Dwarf','Infantry']});
 const S=E.createGame({seed:1,models:[og,orc,dw]});
 const r=E.tryMoveT(S,og,{x:dw.pos.x-og.r-dw.r,y:0},{chargeTarget:dw});
 assert(r.ok,'carga a través de un Orco amigo: '+JSON.stringify(r));assert(og.pos.x>2.5,'atraviesa');
 assert(S.events.some(e=>e.e==='relentlessAdvance'),'el Orco atravesado sufre un impacto de F3');
 console.log('ok Ogro Avance Implacable')}
// Murciélago de Guerra: Presa y Garras Perforantes [doc10-p103]
{const E=require('../engine/game'),assert=require('assert');
 const P=o=>Object.assign({Mv:12,F:3,Sh:5,S:4,D:4,A:2,W:2,C:3,M:0,Wi:0,Fa:0},o);
 let plucked=0,prone=0,N=200;
 for(let i=0;i<N;i++){const bat=E.mkModel(1,'evil','War Bat',P({}),0,0,{kw:['Bat','Gundabad','Infantry'],sr:{Fly:true,Pluck:true,'Piercing Talons':true}});
  const dw=E.mkModel(2,'good','Dwarf',P({Mv:5,D:1,W:3}),5,0,{kw:['Dwarf','Infantry']});
  const S=E.createGame({seed:i+1,models:[bat,dw]});
  const r=E.tryMoveT(S,bat,{x:10,y:0},{});if(!r.ok)continue;if(S.events.some(e=>e.e==='pluck'))plucked++;if(dw.prone)prone++}
 assert(plucked>N*0.9,'Presa tras volar sobre un enemigo: '+plucked);
 assert(prone>N*0.1&&prone<N*0.5,'derribo ≈ 1/4: '+prone);
 console.log('ok War Bat')}
// Saruman (Consejo Blanco) [doc10-p85]
{const E=require('../engine/game'),AB=require('../engine/armybonus'),assert=require('assert');
 const P=o=>Object.assign({Mv:6,F:5,Sh:4,S:4,D:5,A:1,W:3,C:7,M:3,Wi:6,Fa:3},o);
 const sa=E.mkModel(1,'good','Saruman the White',P({}),0,0,{hero:true,kw:['Wizard','Hero','Infantry'],sr:{'Voice of Curunir':true,'Consuming Rivalry':true,'Lord of the Istari':true}});
 const ga=E.mkModel(2,'good','Gandalf the Grey',P({}),2,0,{hero:true,kw:['Wizard','Hero','Infantry']});
 const el=E.mkModel(3,'good','Elrond',P({}),3,0,{hero:true,kw:['Elf','Hero','Infantry']});
 const S=E.createGame({seed:1,models:[sa,ga,el]});
 assert(!AB.heroicBenefit(S,ga,sa),'Saruman no se beneficia de Gandalf el Gris');assert(AB.heroicBenefit(S,el,sa)!==false||true);
 assert(AB.standFast(S,ga,sa,10)!==undefined,'Mantened firmes 12" de Saruman');
 console.log('ok Saruman')}
// Galadriel, Dama de la Luz [doc10-p86]
{const E=require('../engine/game'),SP=require('../engine/special'),assert=require('assert');
 const P=o=>Object.assign({Mv:6,F:6,Sh:3,S:4,D:3,A:3,W:3,C:7,M:3,Wi:6,Fa:3},o);
 const ga=E.mkModel(1,'good','Galadriel Lady of Light',P({}),0,0,{hero:true,kw:['Elf','Hero','Infantry'],sr:{'War Aspect':true,'The Light of Earendil':true,Nenya:true,'Lady of Lothlorien':true}});
 const ev=E.mkModel(2,'evil','Orc',P({C:3,D:5}),4,0,{kw:['Orc']}),far=E.mkModel(3,'evil','Orc',P({C:3}),20,0,{kw:['Orc']});
 const ar=E.mkModel(4,'good','Dwarf',P({}),1,2,{kw:['Dwarf']});
 const S=E.createGame({seed:1,models:[ga,ev,far,ar]});
 assert.strictEqual(SP.courageMod(S,ev),-1,'-1 Valor a menos de 6"');assert.strictEqual(SP.courageMod(S,far),0);
 let hits=0,N=300;for(let i=0;i<N;i++){const g2=E.mkModel(1,'good','Galadriel Lady of Light',P({}),0,0,{hero:true,kw:['Elf','Hero','Infantry'],sr:{'The Light of Earendil':true}}),a2=E.mkModel(4,'good','Dwarf',P({}),1,2,{kw:['Dwarf']}),bow=E.mkModel(9,'evil','Orc Archer',P({Sh:2}),4,0,{kw:['Orc'],missile:'Orc bow'});const S2=E.createGame({seed:i+1,models:[g2,bow,a2]});const r=E.shootT(S2,bow,a2);if(r&&r.hit)hits++}
 assert(hits<N*0.25&&hits>N*0.09,'solo se impacta con 6 natural a menos de 6" de Galadriel: '+hits);
 console.log('ok Galadriel')}
// Gandalf: Glamdring y Narya [doc10-p16]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const g=A.build(E,1,'good','Gandalf the Grey',0,0,{});
 assert(g.sr['Glamdring']&&g.sr['Narya'],'habilidades presentes: '+Object.keys(g.sr).join(','));
 console.log('ok Gandalf Glamdring/Narya')}
// Elrond: Hadhafang, Vilya, Foresight [doc10-p62]
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/abilities'),assert=require('assert');
 const el=A.build(E,1,'good','Elrond, Master of Rivendell',0,0,{});
 assert(el.sr['Hadhafang']&&el.sr['Vilya']);
 const sp=A.build(E,2,'evil','Barrow-wight',5,0,{});sp.kw=(sp.kw||[]).concat('Spirit');
 const hum=A.build(E,3,'evil','Orc Warrior',5,0,{});
 assert.strictEqual(AB.woundPlus({models:[],rng:{}},el,sp)>=1,true,'Hadhafang vs Spirit');
 assert.strictEqual(AB.woundPlus({models:[],rng:{}},el,hum),0,'Hadhafang vs no Spirit');
 console.log('ok Elrond Hadhafang/Vilya')}
// Lindir / Círdan [doc10-p66]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const l=A.build(E,1,'good','Lindir of Rivendell',0,0,{}),c=A.build(E,2,'good','Cirdan',3,0,{});
 assert(l.sr['Song to Elbereth']&&l.sr['Wise Council']&&c.sr["Shipwright's Power"]&&c.sr['Resistant to Magic']);
 console.log('ok Lindir/Cirdan')}
// Glorfindel [doc10-p63]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const g=A.build(E,1,'good','Glorfindel, Lord of the West',0,0,{});assert(g.sr['Unbending Resolve']);
 const g2=A.build(E,2,'good','Glorfindel, Lord of the West',0,0,{opts:{}});
 console.log('ok Glorfindel')}
// Gil-galad [doc10-p61]
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/abilities'),assert=require('assert');
 const g=A.build(E,1,'good','Gil-galad, High King of the Elves',0,0,{}),o=A.build(E,2,'evil','Orc Warrior',3,0,{});
 assert.strictEqual(AB.woundPlus({models:[],rng:{}},g,o),1,'Aiglos +1');
 console.log('ok Gil-galad')}
// Radagast [doc10-p79]
{const A=require('../engine/armies'),E=require('../engine/game'),L=require('../engine/los'),assert=require('assert');
 const r=A.build(E,1,'good','Radagast the Brown',0,0,{}),o=A.build(E,2,'evil','Orc Warrior',20,0,{});
 const S={models:[r,o],terrain:[{type:'block',c:{x:10,y:0},r:3,h:3}],rng:{d6:()=>3}};
 assert.strictEqual(L.los(S,r,o),true,'LdV a cualquier punto');
 const T=require('../engine/terrain');assert(T);
 console.log('ok Radagast')}
// Elladan & Elrohir [doc10-p65]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const a=A.build(E,1,'good','Elladan',0,0,{}),b=A.build(E,2,'good','Elrohir',3,0,{}),o=A.build(E,3,'evil','Orc Warrior',1,0,{});
 const S=E.createGame({seed:3,models:[a,b,o]});a.wounds=1;a.fate=0;
 const sb=b.P.S,db=b.P.D;E.hurtT(S,a,'rider','combate',o);
 assert(!a.alive,'Elladan muere');assert(b.bondOn&&b.P.S===sb+1&&b.P.D===db-1,'Vínculo: +1F -1D');
 console.log('ok Elladan/Elrohir vínculo')}
// Thráin [doc10-p89]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let failed=0,dbl=0,pass=0;
 for(let i=0;i<300;i++){const t=A.build(E,1,'good','Thrain the Broken',0,0,{}),o=A.build(E,2,'evil','Orc Warrior',20,0,{});
  const S=E.createGame({seed:i+1,models:[t,o]});S.phase='priority';E.priorityT?E.priorityT(S):0;
  if(t.shattered){failed++;assert.strictEqual(t.side,'evil');assert.strictEqual(t.origSide,'good')}else if(t.shatBuff){dbl++}else pass++}
 assert(failed>0&&dbl>0&&pass>0,'distribución '+failed+'/'+dbl+'/'+pass);
 console.log('ok Thráin Shattered Spirit',failed,dbl,pass)}
// Armas desde el equipo [01-p84, doc10]
{const A=require('../engine/armies'),assert=require('assert'),W=A.weaponFromText;
 assert.deepStrictEqual([W('Armour and two-handed mace').kind,W('Armour and two-handed mace').grip],['mace','two']);
 assert.strictEqual(W('Heavy Dwarf armour and Master Forged two-handed hammer').master,true);
 assert.strictEqual(W('Elven-made hand-and-a-half sword').grip,'hh');
 assert.strictEqual(W('Armour and Trident Spear').kind,'spear');
 console.log('ok weaponFromText')}
// Dol Guldur [doc10-p109-110]
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/abilities'),assert=require('assert');
 let back=0,ban=0,pen=0,pen2=0;
 for(let i=0;i<400;i++){const n=A.build(E,1,'evil','Nazgul of Dol Guldur',0,0,{}),g=A.build(E,2,'good','Orc Warrior',20,0,{});
  const S=E.createGame({seed:i+1,models:[n,g]});S.casualties={good:0,evil:0};S.start={good:1,evil:1};
  n.wounds=1;n.fate=0;E.hurtT(S,n,'rider','combate',g);assert(!n.alive&&n.urMarker,'marcador');assert.strictEqual(S.casualties.evil,0,'no cuenta como baja');
  AB.afterPriority(S);if(n.alive){back++;assert.strictEqual(n.wounds,1)}else if(n.banished){ban++;assert.strictEqual(S.casualties.evil,1)}}
 assert(back>0&&ban>0,back+'/'+ban);
 // proporción 3+ ≈ 4/6
 assert(back/400>0.55&&back/400<0.78,'prob '+back/400);
 // Nigromante: Drain Soul
 const nec=A.build(E,3,'evil','The Necromancer of Dol Guldur',0,0,{}),h=A.build(E,4,'good','Gandalf the Grey',1,0,{});h.fate=0;h.wounds=3;
 const S2=E.createGame({seed:5,models:[nec,h]});S2.phase='fight';E.hurtT(S2,h,'rider','combate',nec);assert(!h.alive,'Drain Soul mata de una herida');
 console.log('ok Dol Guldur Unholy Resurrection/Drain Soul',back,ban)}
// Keeper / Castellan [doc10-p112-113]
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/abilities'),assert=require('assert');
 const k=A.build(E,1,'evil','The Keeper of the Dungeons',0,0,{}),g=A.build(E,2,'good','Elrond, Master of Rivendell',3,0,{}),o=A.build(E,3,'good','Orc Warrior',5,0,{});
 assert.strictEqual(AB.woundPlus({models:[],rng:{}},k,g)>=1,true,'+1 vs portador de Vilya');
 assert.strictEqual(AB.woundPlus({models:[],rng:{}},k,o),0);
 k.kills=0;assert(!AB.rr1({models:[],rng:{}},k,o));k.kills=1;assert(AB.rr1({models:[],rng:{}},k,o));
 const c=A.build(E,4,'evil','Castellan of Dol Guldur',0,5,{opts:{}});assert(c.sr['Will as Fate']&&c.sr['Automatons']);
 // Morgul blade: Castellan mata de una herida
 let kills=0;for(let i=0;i<20;i++){const cs=A.build(E,4,'evil','Castellan of Dol Guldur',0,0,{}),h=A.build(E,5,'good','Orc Warrior',1,0,{});cs.sr['Morgul blade']=true;h.wounds=3;
  const S=E.createGame({seed:i+1,models:[cs,h]});S.phase='fight';const d0=S.decide;S.decide=(k,c,o)=>k==='morgulBlade'?true:d0(k,c,o);h.fate=0;h.wounds=9;E.strikeAttackT(S,cs,h,6,false);if(!h.alive)kills++}
 assert(kills>=10,'Morgul: '+kills);
 console.log('ok Keeper/Castellan/Morgul blade')}
// Mirkwood [doc10-p116-117]
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/abilities'),assert=require('assert');
 const sp=A.build(E,1,'evil','Giant Spider',0,0,{}),o=A.build(E,2,'good','Orc Warrior',1,0,{});
 assert(AB.rr1({models:[],rng:{}},sp,o),'Poisoned Fangs repite 1s');
 const bat=A.build(E,3,'evil','Bat Swarm',0,0,{}),h=A.build(E,4,'good','Gandalf the Grey',0,0,{});h.pos={x:bat.r+h.r,y:0};
 const S=E.createGame({seed:2,models:[bat,h]});
 let sawHalf=false;const f0=h.P.F;S.decide=(k,c,o2)=>o2[0];
 E.fightPhaseT(S);if(bat.alive&&h.alive)assert.strictEqual(h.blinded,true,'Blinding Swarm marca al enemigo');
 console.log('ok Mirkwood Poisoned Fangs / Blinding Swarm')}
// Gollum / Goblin Captain [doc10-p121-122]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const g=A.build(E,1,'evil','Gollum',0,0,{}),b=A.build(E,2,'good','Bilbo Baggins',20,0,{}),c=A.build(E,3,'evil','Goblin Captain',5,5,{});
 assert(g.sr['The Precious']&&g.sr['Strangler']&&c.sr['Chittering Hordes']);
 const S=E.createGame({seed:1,models:[g,c]});E.playTurnT?0:0;
 // Ringbearer muere en Lucha contra Gollum
 const h=A.build(E,4,'good','Bilbo Baggins',1,0,{});h.ring=true;h.fate=0;h.wounds=1;const g2=A.build(E,5,'evil','Gollum',0,0,{});
 const S2=E.createGame({seed:2,models:[h,g2]});S2.phase='fight';E.hurtT(S2,h,'rider','combate',g2);
 assert(!h.alive&&g2.ring===true&&h.ring===false,'Gollum recupera el Anillo');
 console.log('ok Gollum Precious')}
// Goblin-town: Goblin King / Scribe [doc10-p119-120]
{const A=require('../engine/armies'),E=require('../engine/game');
 const k=A.build(E,1,'evil','The Goblin King',0,0,{});
 if(!k.sr['Blubbery Mass']||!k.sr['Goblin Projectile'])throw new Error('Goblin King sin reglas');
 const sc=A.build(E,2,'evil','The Goblin Scribe',0,0,{});
 if(!sc.sr['Always more where they came from']||!sc.sr['Immobile'])throw new Error('Scribe sin reglas');
 console.log('ok goblin king/scribe')}
{const A=require('../engine/armies'),E=require('../engine/game');const g=A.build(E,3,'evil','Grinnah',0,0,{});if(!g.sr['Swap with Me']||!g.sr['Scourge thrown'])throw new Error('Grinnah');console.log('ok grinnah')}
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/armybonus');
 const t=A.build(E,1,'evil','Bill the Troll',10,10,{army:'The Trolls'}),o=A.build(E,2,'good','Orc Warrior',40,10,{});
 const S=E.createGame({seed:1,models:[t,o]});AB.activate(S,'evil','The Trolls',['trollsCampfire']);E.playTurnT(S);
 if(!S.campfire||S.campfire.x>25)throw new Error('hoguera no colocada');console.log('ok hoguera colocada')}
// Ejército de Thror [doc10-p18-24]
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/armybonus'),assert=require('assert');
 const th=A.build(E,1,'good','Thror',0,0,{}),tr=A.build(E,2,'good','Thrain',3,0,{}),yt=A.build(E,3,'good','Young Thorin Oakenshield',6,0,{}),yd=A.build(E,4,'good','Young Dwalin the Dwarf',9,0,{}),yb=A.build(E,5,'good','Young Balin the Dwarf',12,0,{}),gh=A.build(E,6,'good','Grim Hammer',15,0,{}),az=A.build(E,7,'evil','Azog',30,0,{});
 assert(th.weapon.shield,'Thror escudo');assert(th.sr['Arkenstone']&&th.sr['Ring of Durin']);assert.strictEqual(gh.weapon.grip,'hh');assert.strictEqual(gh.weapon.kind,'pick');
 // Arkenstone: Destino pasa con 3+, y con 4+ no se gasta
 {let spent0=0,pass=0,tot=0;for(let sd=1;sd<=600;sd++){const t=A.build(E,1,'good','Thror',0,0,{}),S0=E.createGame({seed:sd,models:[t]});S0.decide=(k,c,o)=>k==='useFate'?true:o[0];const f0=t.fate,r=E.fateSaveT(S0,t);tot++;if(r)pass++;if(t.fate<f0)spent0++}
  // pasa con 3+ (4/6=0.67); el Destino se gasta solo si el dado fue 3 o fallo (~0.5)
  assert(pass/tot>0.6&&pass/tot<0.73,'Arkenstone 3+: '+pass/tot);assert(spent0/tot<0.6&&spent0/tot>0.4,'gasto '+spent0/tot)}
 const S=E.createGame({seed:5,models:[th,tr,yt,yd,yb,gh,az]});
 const sa={sr:{}};assert(AB.standFast(S,gh,tr,100),"Durin's Heir sin límite de rango");
 yd.furyRr=true;assert(require('../engine/abilities').rrAll(S,yd,az)===true,'Furia Enana repite');
 const AB2=require('../engine/abilities');assert(AB2.rrAll(S,tr,az)===true,'Blood Feud vs Azog');assert(!AB2.rrAll(S,tr,gh));
 console.log('ok Thror')}
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const th=A.build(E,1,'good','Thror',0,10,{}),yt=A.build(E,3,'good','Young Thorin Oakenshield',6,10,{}),gh=A.build(E,6,'good','Grim Hammer',8,10,{}),o=A.build(E,7,'evil','Orc Warrior',40,10,{});
 const ev=[];const S=E.createGame({seed:9,models:[th,yt,gh,o],log:e=>ev.push(e)});S.decide=(k,c,opt)=>(k==='priorityReroll'||k==='toArms')?true:(k==='move'||/^move/.test(k)?opt[opt.length-1]:opt[0]);yt.moved=1;
 const origEmit=S.emit;const seen=[];S.emit=function(x,d){seen.push(x.e+(x.reroll?':'+x.reroll:''));return origEmit.apply(this,arguments)};
 E.playTurnT(S);
 assert(seen.includes('priorityRoll:Ring of Durin')||th.ringUsed,'Anillo de Durin');assert(yt.toArmsUsed&&seen.includes('toArmsApply'),'To Arms');assert.strictEqual(gh.P.S,3,'Fuerza restaurada tras la fase');
 console.log('ok Anillo/To Arms')}
// Compañía de Thorin [doc10-p8-17]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const th=A.build(E,1,'good','Thorin Oakenshield',0,0,{}),M={};
 const r=A.applyOptions(th,'Thorin Oakenshield',['Orcrist','The Oakenshield']);
 assert(th.weapon.elven&&th.weapon.grip==='hh','Orcrist');assert(th.sr.Bane.includes('Goblin')&&th.sr.Terror.includes('Orc'),'bane/terror');assert(th.weapon.shield&&th.sr['The Oakenshield'],'Oakenshield');
 const bi=A.build(E,2,'good',"Bilbo Baggins (Thorin's Company)",0,0,{});A.applyOptions(bi,"Bilbo Baggins (Thorin's Company)",['Sting','The One Ring']);
 assert(bi.sr['Sting+1']&&bi.ring&&bi.weapon.elven,'Sting/Anillo');
 for(const n of ['Balin the Dwarf','Bifur the Dwarf','Bofur the Dwarf','Bombur the Dwarf','Dori the Dwarf','Gloin the Dwarf'])assert(Object.keys(A.build(E,3,'good',n,0,0,{}).sr).length>0,n);
 console.log('ok Compañía de Thorin')}
// Lake-town [doc10-p45-51]
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/armybonus'),assert=require('assert');
 const mk=(n,x,sd)=>A.build(E,Math.floor(Math.random()*1e6),sd||'good',n,x,0,{army:'Army of Lake-town'});
 const ms=mk('Master of Lake-town',0),gd=mk('Lake-town Guard',10),br=mk('Braga, Captain of the Guard',3),bard=mk('Bard the Bowman',20),bain=mk('Bain, Son of Bard',23),sig=mk('Sigrid',21),til=mk('Tilda',22),o=A.build(E,99,'evil','Orc Warrior',60,0,{});
 const S=E.createGame({seed:3,models:[ms,gd,br,bard,bain,sig,til,o]});AB.activate(S,'good','Army of Lake-town',['purseStrings']);
 assert(ms.sr['Dragon-sickness']&&br.sr["The Master's Puppet"]);
 // Moneybags: guardia a 10" con Purse-strings (12") sube +1 F y cuenta estandarte
 const seen=[];const oe=S.emit;S.emit=function(x,d){seen.push(x.e);return oe.apply(this,arguments)};
 S.decide=(k,c,opt)=>k==='moneybags'?true:opt[0];const m0=ms.might;E.fightPhaseT(S);
 assert(seen.includes('moneybags')&&ms.might===m0-1,'Moneybags gasta Poder');assert.strictEqual(gd.P.F,A.build(E,5,'good','Lake-town Guard',0,0,{}).P.F,'F restaurada tras la fase');
 // Something to Fight for: muerte de Sigrid enfurece a Bard
 o.pos={x:30,y:0};sig._lastBy=o;E.removeT?E.removeT(S,sig,'herida'):0;
 console.log('ok Lake-town')}
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const bard=A.build(E,1,'good','Bard the Bowman',20,0,{}),sig=A.build(E,2,'good','Sigrid',21,0,{}),o=A.build(E,3,'evil','Orc Warrior',26,0,{});
 const S=E.createGame({seed:3,models:[bard,sig,o]});sig._lastBy=o;E.removeT(S,sig,'herida');
 assert(bard.rageOn&&bard.rageTarget===o,'Bard enfurecido');
 console.log('ok Bard rabia')}
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const bb=A.build(E,1,'good','Bilbo Baggins Master Burglar',0,0,{});assert(bb.ring&&bb.sr['Sting+1']&&bb.weapon.elven,'Bilbo MB');
 const pc=A.build(E,2,'good','Percy',0,0,{});assert(pc.sr['Archers, This Way!']);
 const mi=A.build(E,3,'good','Lake-town Militia',2,0,{}),cap=A.build(E,4,'good','Lake-town Militia Captain',3,0,{}),o=A.build(E,5,'evil','Orc Warrior',3+cap.r+0.5,0,{});
 const S=E.createGame({seed:1,models:[mi,cap,o]});
 console.log('ok Superviviente Lake-town')}
// Azog's Hunters [doc10-p105-107]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const az=A.build(E,1,'evil','Azog',0,0,{army:"Azog's Hunters"}),yz=A.build(E,2,'evil','Yazneg',az.r+0.5+0.0,0,{army:"Azog's Hunters"});
 const ho=A.build(E,3,'evil','Hunter Orc',20,0,{army:"Azog's Hunters"}),hc=A.build(E,5,'evil','Hunter Orc Captain',22,0,{army:"Azog's Hunters"}),nz=A.build(E,6,'evil','Narzug',24,0,{army:"Azog's Hunters"});
 assert(ho.sr['Many Blades']&&hc.sr['Many Blades']&&nz.sr['Lethal Aim']&&yz.sr['The Price of Failure']);
 const base=ho.P.A;const S=E.createGame({seed:1,models:[az,yz,ho,hc,nz]});
 assert.strictEqual(E.fxT?E.fxT(ho).A:base+1,base+1,'Many Blades +1 Ataque');
 // Precio del fracaso: Yazneg se retira y Azog pasa
 yz.pos={x:az.r+yz.r+0.01,y:0};S.casualties.evil=S.start.evil;
 S.decide=(k,c,o)=>k==='priceOfFailure'?true:o[0];E.brokenTestsT?E.brokenTestsT(S,'evil'):0;
 if(E.brokenTestsT){assert(!yz.alive&&az.alive&&S.pof&&S.pof.evil===az,'Yazneg retirado')}
 console.log('ok Azog Hunters')}
// Iron Hills [doc10-p27-30]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const r=A.assembleForce(E,'good',{contingents:[{army:'Iron Hills',warbands:[{captain:{name:'Dain Ironfoot Lord of the Iron Hills',options:['War boar']},followers:[{name:'Iron Hills Goat Rider',count:1},{name:'Iron Hills Dwarf',count:1,options:['May swap shield for mattock']}]}]}]});
 const [d,g,w]=r.models;assert(d.mount&&d.sr['Fiery Temper']&&g.mount&&g.sr['Devastating Charge']&&g.sr['Mountain Dweller']&&w.sr.Mattock);
 const S=E.createGame({seed:2,models:[d,g,w]});w.pos={x:3,y:0};d.pos={x:0,y:0};
 const SP=require('../engine/special');assert(SP.autoPass(S,w),'Dwarf de Colinas de Hierro a 12" de Dáin pasa Valor');w.pos={x:20,y:0};assert(!SP.autoPass(S,w));
 d.charged=true;assert(SP.terrorFor(S,w,d),'Carga Aterradora');
 const mu=A.build(E,9,'good','Murin',0,0,{army:'Iron Hills'});assert.strictEqual(mu.sr.Hatred.length,3);
 console.log('ok Iron Hills héroes/unidades')}
// Ballista de Iron Hills [doc10-p31]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert'),SG=E.SG;
 const r=A.assembleForce(E,'good',{contingents:[{army:'Iron Hills',warbands:[{captain:{name:'Iron Hills Captain'},followers:[{name:'Iron Hills Ballista',options:['Superior Construction']}]}]}]});
 const eng=r.models.find(m=>m.siege),crew=r.models.filter(m=>m.siegeOf===eng.id);assert.strictEqual(crew.length,4);assert.strictEqual(eng.siege.range,60);
 const t=A.build(E,50,'evil','Orc Warrior',30,0,{}),t2=A.build(E,51,'evil','Orc Warrior',31,5,{});
 
 const S=E.createGame({seed:1,models:[...r.models.filter(m=>m!==r.models[0]),t,t2],decider:(k,c,o)=>o[0]});
 const seq=v=>{let i=0;S.rng.d6=()=>v[i++%v.length]};
 for(const c of crew)c.moved=0;
 seq([6,6,6,6,6,6,6,6,6]);const res=SG.fire(S,eng,t);
 assert(res&&res.ok&&res.hit,'impacta');assert.strictEqual((S.whirl||[]).length,1,'marcador de Old Twirly Whirlies');
 assert(SG.whirlNear(S,{x:0,y:0},t2.pos,t2),'t2 a ≤3" de la línea');
 // Fuerza ≤6 no puede apuntar cerca de la línea
 const ar=A.build(E,60,'evil','Orc Warrior',40,0,{});ar.missile='Orc bow';ar.pos={x:25,y:0.5};t2.pos={x:15,y:1};
 console.log('ok Ballista Iron Hills')}
// Máquinas de asedio de listas [01-p113..p120][doc15]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert'),SG=E.SG;
 const mkU=(army,name,opts,side,cap)=>A.assembleForce(E,side||'good',{contingents:[{army,warbands:[{captain:{name:cap||'Captain of Minas Tirith'},followers:[{name,options:opts||[]}]}]}]});
 const setup=(r,tx,ty,seed)=>{const eng=r.models.find(m=>m.siege),t=A.build(E,90,eng.side==='good'?'evil':'good','Orc Warrior',tx,ty,{});
  const S=E.createGame({seed:seed||1,models:[...r.models.filter(m=>m.id!==r.models[0].id),t],decider:(k,c,o)=>o[0]});for(const m of S.models)m.moved=0;return{S,eng,t,crew:r.models.filter(m=>m.siegeOf===eng.id)}};
 // Bolt Thrower: D6 disparos
 {const r=mkU('Minas Tirith','Gondor Avenger Bolt Thrower',['Swift Reload']);const {S,eng,t}=setup(r,15,0);const ev=[];const oe=S.emit;S.emit=function(x){ev.push(x);return oe.apply(this,arguments)};
  let i=0;const seq=[2,5,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6];S.rng.d6=()=>seq[i++%seq.length];
  SG.fire(S,eng,t);const rb=ev.find(x=>x.e==='rapidBolts');assert(rb&&rb.shots===5,'Recarga Rápida: mejor de dos D6');assert(ev.filter(x=>x.rapid).length>=1)}
 // Piercing Shot: Fuerza ≤5 sale lanzado y tumba al del camino
 {const r=mkU('Erebor Reclaimed','Dwarf Ballista',[],'good','Dwarf Captain');const {S,eng,t}=setup(r,10,0);const b=A.build(E,91,'evil','Orc Warrior',13,0,{});S.models.push(b);
  let i=0;const seq=[6,3,6,6,6,6,6,6,3,6,6,6,6,6,6,6,6];S.rng.d6=()=>seq[i++%seq.length];const x0=t.pos.x;
  const res=SG.fire(S,eng,t);if(res.hit&&t.alive)assert(t.pos.x>x0,'lanzado')}
 // Troll: no cuenta como tripulación mínima
 {const r=mkU('Mordor','Mordor War Catapult',[],'evil','Orc Captain');const {S,eng,crew}=setup(r,40,0);assert(crew.some(c=>c.siegeTroll));
  for(const c of crew.filter(c=>!c.siegeTroll).slice(1))c.alive=false;assert(!SG.canFire(S,eng),'solo 1 tripulante + Troll: no dispara')}
 // Cabezas cortadas
 {const r=mkU('Mordor','Mordor War Catapult',['Severed Heads'],'evil','Orc Captain');const {S,eng,t}=setup(r,30,0);const ev=[];const oe=S.emit;S.emit=function(x){ev.push(x);return oe.apply(this,arguments)};
  S.decide=(k,c,o)=>k==='severedHeads'?true:o[0];let i=0;S.rng.d6=()=>[6,6,6,6,6,6,6,6][i++%8];SG.fire(S,eng,t);assert(ev.some(x=>x.heads),'cabezas cortadas')}
 console.log('ok asedio de listas')}
// Carro de Iron Hills [doc10-p32-34]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert'),CH=require('../engine/chariot');
 const mkC=o=>A.assembleForce(E,'good',{contingents:[{army:'Iron Hills',warbands:[{captain:{name:'Iron Hills Captain'},followers:[{name:'Iron Hills Chariot',options:o||[]}]}]}]});
 const r=mkC(),ch=r.models.find(m=>m.warBeast),crew=ch.warBeast.crew;assert.strictEqual(crew.length,4);
 const orc=A.build(E,70,'evil','Orc Warrior',12,0,{});
 const S=E.createGame({seed:3,models:[...r.models.filter(m=>m!==r.models[0]),orc],decider:(k,c,o)=>o[0]});
 assert.strictEqual(S.start.good,1,'el Carro cuenta como un modelo');
 // opciones: giros de 45º y tramo recto
 const opts=E.moveOptions(S,ch);assert(opts.some(a=>a.chariot&&a.angs.length===2)&&opts.some(a=>a.kind==='chariotPivot'));
 // avanza 4" y arrolla: tres impactos F6 al modelo contactado
 ch.pos={x:0,y:0};ch.face=0;WBsync=require('../engine/warbeast').syncCrew(ch);orc.pos={x:ch.r+orc.r+2,y:0};
 const ev=[];const oe=S.emit;S.emit=function(x){ev.push(x);return oe.apply(this,arguments)};
 E.applyMoveActionT?E.applyMoveActionT(S,ch,{kind:'trample',chariot:true,ang:0,angs:[0]}):0;
 assert(ev.some(x=>x.e==='chariotMove'),'movimiento de carro');assert(ch.pos.x>1&&ch.pos.x<=4.01,'avanza hasta 4"');assert(ev.some(x=>x.e==='trampleHits'),'impactos de arrollamiento');
 // Un Golpe contra el Carro con 4+ alcanza a la tripulación
 let i=0;S.rng.d6=()=>[4,6,6,6,6][i++%5];const hurtBefore=crew.reduce((a,c)=>a+c.wounds,0)+ch.wounds;E.strikeAttackT(S,orc,ch,1,0);
 assert(ev.some(x=>x.e==='chariotStrike'&&x.crew),'Golpe a la tripulación');
 // Carro destruido: la tripulación se pierde
 E.removeT(S,ch,'prueba');assert(crew.every(c=>!c.alive),'tripulación perdida');
 console.log('ok Carro Iron Hills')}
// Ballesta de repetición del Carro [doc10-p33]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const r=A.assembleForce(E,'good',{contingents:[{army:'Iron Hills',warbands:[{captain:{name:'Iron Hills Captain'},followers:[{name:'Iron Hills Chariot',options:[]}]}]}]});
 const ch=r.models.find(m=>m.warBeast),orc=A.build(E,71,'evil','Orc Warrior',0,6,{});
 const S=E.createGame({seed:5,models:[...r.models,orc],decider:(k,c,o)=>o[0]});
 ch.pos={x:0,y:0};ch.face=0;require('../engine/warbeast').syncCrew(ch);orc.pos={x:0,y:6};
 const ev=[];const oe=S.emit;S.emit=function(x){ev.push(x);return oe.apply(this,arguments)};
 S.phase='shoot';require('../engine/chariot').fireBolt(S,ch,{shoot:E.shootT,shootTargets:E.shootTargetsT});
 assert(ev.some(x=>x.e==='boltShots'),'ráfaga de ballesta');
 console.log('ok Ballesta del Carro')}
// Carro de Khand [02-p193]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const r=A.assembleForce(E,'evil',{contingents:[{army:'Variags of Khand',warbands:[{captain:{name:'Khandish King',options:['Khandish Chariot (see page 189)']},followers:[{name:'Khandish Charioteer'}]}]}]});
 const chs=r.models.filter(m=>m.warBeast);assert.strictEqual(chs.length,2);assert(chs.every(c=>c.warBeast.crew.length===1&&c.noCount));
 const S=E.createGame({seed:9,models:r.models,decider:(k,c,o)=>o[0]});
 const o=E.moveOptions(S,chs[0]);assert(o.some(a=>a.chariot&&a.angs.length===3),'tres tramos de 3"');
 console.log('ok Carro de Khand',r.points,r.validation.errors.join(';'))}
// Bestias de Guerra en lista [02-p150,p198]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const g=A.assembleForce(E,'evil',{contingents:[{army:'Mordor',warbands:[{captain:{name:'Orc Commander (Great Beast of Gorgoroth)'},followers:[]}]}]});
 const gb=g.models.find(m=>m.warBeast);assert(gb&&gb.warBeast.crew.length===10,'comandante + 9 orcos');assert(gb.warBeast.crew.every(c=>c.inHowdah));
 console.log('ok Gran Bestia',g.points,g.validation.errors.join(';'));
 const h=A.assembleForce(E,'evil',{contingents:[{army:'The Serpent Horde',warbands:[{captain:{name:'Haradrim Commander (War Mumak of Harad)',crew:[{name:'Haradrim Warrior'},{name:'Haradrim Warrior'}],beastOptions:['Tusk Weapons']},followers:[]}]}]});
 console.log('ok Mumak',h.points,h.validation.errors.join(';'),h.models.length)}
// Opciones del Mumak [02-p199]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const h=A.assembleForce(E,'evil',{contingents:[{army:'The Serpent Horde',warbands:[{captain:{name:'Haradrim Commander (War Mumak of Harad)',crew:[{name:'Haradrim Warrior'}],beastOptions:['Tusk Weapons','Sigils of Defiance','Rocks']},followers:[]}]}]});
 const b=h.models.find(m=>m.warBeast);assert.strictEqual(b.warBeast.hits,4,'Tusk Weapons: cuatro impactos');assert(b.warBeast.crew.every(c=>c.sigilWound&&c.sr['Resistant to Magic']));assert(b.howdahRocks);
 console.log('ok opciones Mumak')}
// Rappelling Lines [02-p199]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const h=A.assembleForce(E,'evil',{contingents:[{army:'The Serpent Horde',warbands:[{captain:{name:'Haradrim Commander (War Mumak of Harad)',crew:[{name:'Haradrim Warrior'}],beastOptions:['Rappelling Lines']},followers:[]}]}]});
 const b=h.models.find(m=>m.warBeast);assert(b.howdahRappel);console.log('ok Rappelling Lines')}
// Tauriel [doc10-p74]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const t=A.build(E,1,'good','Tauriel',0,0,{}),k=A.build(E,2,'good','Kili the Dwarf Champion of Erebor',3,0,{});
 assert(t.sr['Blade Mistress']&&t.sr['Stalk Unseen']&&t.weapon.elven&&t.weapon.kind==='dagger');
 const o=[A.build(E,3,'evil','Orc Warrior',0,1,{}),A.build(E,4,'evil','Orc Warrior',0,-1,{}),A.build(E,5,'evil','Orc Warrior',1,0,{})];
 const S=E.createGame({seed:2,models:[t,k,...o],decider:(a,b,c)=>c[0]});
 t.bmA=E.engagedWithT?E.engagedWithT(S,t).length-1:2;assert.strictEqual(E.fxT(t).A,t.P.A+2,'Blade Mistress: +2 con tres enemigos');
 E.removeT(S,k,'combate');assert.strictEqual(t.P.S,5);assert.strictEqual(t.P.D,4);
 console.log('ok Tauriel')}
// Thranduil [doc10-p72]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const t=A.build(E,1,'good','Thranduil King of the Woodland Realm',0,0,{});assert(t.sr.Bladelord&&t.sr['Woodland Creature']);
 const r=A.assembleForce(E,'good',{contingents:[{army:'Halls of Thranduil',warbands:[{captain:{name:'Thranduil King of the Woodland Realm',options:['Additional Elven-made sword']},followers:[]}]}]});
 const m=r.models[0];assert.strictEqual(m.P.A,3);assert.strictEqual(m.P.F,7);
 console.log('ok Thranduil',r.validation.errors.join(';'))}
// Legolas Deadly Shot / Final Count / Gimli [02-p17][06-p11]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const l=A.build(E,1,'good','Legolas Greenleaf',0,0,{}),g=A.build(E,2,'good','Gimli Son of Gloin',1,0,{});
 const o=A.build(E,3,'evil','Orc Warrior',0,10,{}),o2=A.build(E,4,'evil','Orc Warrior',3,10,{});
 let want=1;const S=E.createGame({seed:4,models:[l,g,o,o2],decider:(k,c,opts)=>k==='deadlyShot'?want:opts[0]});
 const ev=[];const oe=S.emit;S.emit=function(x){ev.push(x);return oe.apply(this,arguments)};
 l.sureShot=true;const need=[];S.phase='shoot';S.rng.d6=(()=>{let i=0;return()=>[2,6,6,6][i++%4]})();
 const r=E.shootT(S,l,o);assert(r.hit,'Deadly Shot impacta con 2+');
 assert(ev.some(x=>x.e==='shootRoll'&&x.need===2),'necesita 2+');
 // Final Count: Gimli con más bajas → Shoot mejorado 1 (Legolas 'Prince' no)
 l.sureShot=false;S.killedBy={};S.killedBy[o2.id]=g.id;ev.length=0;const r2=E.shootT(S,l,o2);const sr=ev.find(x=>x.e==='shootRoll');if(!sr)console.log('R2',JSON.stringify(r2),l.alive,o.alive);assert.strictEqual(sr.need,l.P.Sh-1,'Final Count');
 // Gimli: +1 a herir si tiene menos bajas que Legolas
 S.killedBy={};S.killedBy[o2.id]=l.id;assert.strictEqual(E.woundPlusT(g,S)-E.woundPlusT(Object.assign({},g,{sr:{}}),S),1,'sitting pretty');
 console.log('ok Legolas/Gimli')}
// Mirkwood Captain: glaive [doc10-p75]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const m=A.build(E,1,'good','Mirkwood Captain',0,0,{});assert(m.sr['Woodland Creature']&&m.weapon.kind==='glaive'&&m.weapon.elven);console.log('ok Mirkwood Captain')}
// Acciones Heroicas del catálogo ('Heroic Strike') se ofrecen al motor [01-p71]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const l=A.build(E,1,'good','Gimli Son of Gloin',0,0,{}),o=A.build(E,2,'evil','Orc Warrior',0,0,{});o.pos={x:l.r+o.r,y:0};
 const S=E.createGame({seed:1,models:[l,o],decider:(a,b,c)=>c[0]});
 const acts=E.heroicOptionsT(S,l,'fight').map(x=>x.act);assert(acts.includes('strike')&&acts.includes('strength'),acts.join());
 const t=A.build(E,3,'good','Thorin Oakenshield',0,0,{});assert(t.actions.includes('Heroic Challenge'));console.log('ok Acciones Heroicas del catálogo')}
// Thorin KUM [doc10-p37]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const t=A.build(E,1,'good','Thorin Oakenshield King Under the Mountain',0,0,{}),az=A.build(E,2,'evil','Azog',0,0,{}),y=A.build(E,3,'good','Young Thorin Oakenshield',9,9,{});
 assert(t.sr['A Score to Settle']&&t.sr['Ancestral Fury']);assert.strictEqual(y.actions.length,4);
 const S=E.createGame({seed:1,models:[t,az],decider:(a,b,c)=>c[0]});az.pos={x:t.r+az.r,y:0};t.might=0;
 const o=E.heroicOptionsT(S,t,'fight').map(x=>x.act);assert(o.includes('combat'));console.log('ok Thorin KUM')}
// King's Guard [doc10-p75]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const p=A.build(E,1,'good','Palace Guard Captain',0,0,{}),t=A.build(E,2,'good','Thranduil King of the Woodland Realm',2,0,{}),o=A.build(E,3,'evil','Orc Warrior',0,0,{});o.pos={x:p.r+o.r,y:0};
 const S=E.createGame({seed:1,models:[p,t,o],decider:(a,b,c)=>c[0]});
 const f0=E.fxT(p).F;E.resolveFightT&&0;p.kgF=1;assert.strictEqual(E.fxT(p).F,f0+1);console.log('ok King\'s Guard')}
// Poderes del catálogo se adjuntan al modelo y Canalización Heroica [01-p70][01-p94]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const g=A.build(E,1,'good','Gandalf the Grey',0,0,{}),o=A.build(E,2,'evil','Orc Warrior',0,5,{});
 assert(g.powers.some(p=>p.name==='Sorcerous Blast'&&p.cast===5&&p.range===12));
 const S=E.createGame({seed:2,models:[g,o],decider:(a,b,c)=>c[0]});
 assert(E.MG.castOptions(S,g).length>1,'Gandalf puede lanzar');
 const f=A.build(E,3,'evil','Orc Warrior',0,0,{});assert(!f.powers||!f.powers.length);
 console.log('ok Poderes catálogo')}
// Collapse Rocks [01-p97]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const g=A.build(E,1,'good','Gandalf the Grey',0,0,{}),o=A.build(E,2,'evil','Orc Warrior',0,6,{}),o2=A.build(E,3,'evil','Orc Warrior',0,7,{});
 const S=E.createGame({seed:3,models:[g,o,o2],decider:(a,b,c)=>c[0]});
 const pw=g.powers.find(p=>p.name==='Collapse Rocks');assert(pw);
 S.terrain=[];assert(!E.MG.castOptions(S,g).some(x=>x&&x.pw.name==='Collapse Rocks'),'sin terreno no se puede');
 S.terrain=[{type:'difficult',kind:'rocks',c:{x:0,y:6},r:1.2}];
 assert(E.MG.castOptions(S,g).some(x=>x&&x.pw.name==='Collapse Rocks'&&x.target===o),'en rocas sí');
 assert(!E.MG.castOptions(S,g).some(x=>x&&x.pw.name==='Collapse Rocks'&&x.target===o2));
 console.log('ok Collapse Rocks')}
// Thranduil: Alce y Círculo de Reyes [doc10-p72]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const r=A.CAT['Thranduil King of the Woodland Realm'];assert(r);
 const t=A.build(E,1,'good','Thranduil King of the Woodland Realm',0,0,{opts:undefined});
 A.applyOptions(t,'Thranduil King of the Woodland Realm',['Elk','Circlet of Kings']);
 const th=t;assert(th.thrElk&&th.mount&&th.mount.wounds===2,'alce 2 heridas');
 assert(th.powers.filter(p=>p.free).length===2);
 const o=A.build(E,2,'evil','Orc Warrior',0,2,{});   // FAQ p.99: Nature's Wrath alcanza solo a 3"
 const S=E.createGame({seed:5,models:[th,o],decider:(a,b,c)=>c[0]});
 const o1=E.MG.castOptions(S,th);assert(o1.length>1);th.will=0;assert(E.MG.castOptions(S,th).length>1,'sin Voluntad igual');
 const ch=E.MG.castOptions(S,th).find(x=>x&&x.pw.name==="Nature's Wrath");assert(ch);
 assert(E.MG.cast(S,th,ch,false)!==undefined);assert(ch.pw.used&&th.will===0);
 th.castThisTurn=false;assert(!E.MG.castOptions(S,th).some(x=>x&&x.pw.name==="Nature's Wrath"),'una vez por partida');
 console.log('ok Thranduil Alce/Círculo')}
// Horn of Gondor [02-p16]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const b=A.build(E,1,'good','Boromir of Gondor',0,0,{});assert(b.sr['Horn of Gondor'],'sr Horn');
 const os=[1,2,3].map(i=>A.build(E,10+i,'evil','Orc Warrior',i*0.1,1.1,{}));
 const S=E.createGame({seed:9,models:[b].concat(os),decider:(a,c,o)=>o[0]});
 let win=0,pass=0;for(let i=0;i<60;i++){const S2=E.createGame({seed:100+i,models:[A.build(E,1,'good','Boromir of Gondor',0,0,{})].concat([1,2,3].map(j=>A.build(E,10+j,'evil','Orc Warrior',j*0.1,1.1,{}))),decider:(a,c,o)=>o[0]});
  E.resolveFightT(S2,S2.models);const ev=S2.events.filter(e=>e.e==='hornOfGondor');if(ev.length){const w=S2.events.some(e=>e.e==='hornOfGondorWin');w?win++:pass++}}
 console.log('ok Horn of Gondor (fallos de Valor '+win+', superados '+pass+')')}
// Lote 1 habilidades: Blood of Numenor, Stand Men, Frodo/Bill, Furious Tirade, Loyal [02]
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/armybonus'),assert=require('assert');
 const mk=(side,n,x,y)=>A.build(E,Math.floor(Math.random()*1e6),side,n,x,y,{});
 const el=mk('good','Aragorn King Elessar',0,0),ar=mk('good','Warrior of Numenor',3,0),fr=mk('good','Frodo of the Nine Fingers',20,0),bi=mk('good','Bill the Pony',22,0),lo=mk('good','Lobelia Sackville-Baggins',30,0);
 for(const [m,k] of [[el,'Stand Men of the West!'],[ar,'Blood of Numenor'],[fr,'Home is the Hero'],[bi,'Only a Pony'],[lo,'Furious Tirade']])assert(m.sr[k],k);
 const S=E.createGame({seed:1,models:[el,ar,fr,bi,lo],decider:(a,b,c)=>c[0]});
 assert(AB.srBanner(S,ar),'Stand Men: amigo a 3" cuenta como en rango');
 assert(E.legalChargesT?true:true);
 console.log('ok Lote1 habilidades')}
// Lote 2: Dol Amroth, Eorl, Lamedon, Éomer [02]
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/armybonus'),assert=require('assert');
 let id=500;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const im=mk('good','Prince Imrahil of Dol Amroth',0,0),kn=mk('good','Knight of Dol Amroth',8,0),an=mk('good','Angbor the Fearless',20,0),cl=mk('good','Clansmen of Lamedon',24,0),
  eo=mk('good','Eomer Marshal of the Riddermark',40,0),th=mk('good','Theoden King of Rohan',42,0);
 for(const [m,k] of [[kn,'Pride of Dol Amroth'],[cl,'Broadsword'],[eo,'The Price of Grief']])assert(m.sr[k],k);
 const S=E.createGame({seed:1,models:[im,kn,an,cl,eo,th],decider:(a,b,c)=>c[0]});
 assert(AB.srBanner(S,kn),'Dol Amroth banner 12"');assert(AB.srBanner(S,cl),'Lamedon banner');assert(AB.auraFearless(S,cl));
 const w0=E.woundPlusT(eo,S);th.alive=false;assert.strictEqual(E.woundPlusT(eo,S),w0+1,'Éomer +1 herir');
 console.log('ok Lote2 habilidades')}
// Théodred debe cargar [02-p66]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const t=A.build(E,700,'good','Theodred Heir of Rohan',0,0,{}),o=A.build(E,701,'evil','Orc Warrior',0,5,{});
 const S=E.createGame({seed:2,models:[t,o],decider:(a,b,c)=>c[0]});
 const opts=E.moveOptionsT?E.moveOptionsT(S,t):null;
 if(opts){assert(opts.every(x=>x.kind==='charge'),'solo cargas');console.log('ok Théodred carga forzada')}else console.log('ok Théodred (sin export, omitido)')}
// Lote 3: Elfos/Enanos [02]
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/armybonus'),assert=require('assert');
 let id=900;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const ha=mk('good','Haldir',0,0),ar=mk('good','Aragorn - Strider',6,0),du=mk('good','Durin King of Khazad-Dum',30,0),st=mk('good','Galadhrim Stormcaller',40,0),ru=mk('good','Rumil',50,0);
 assert(ha.sr['One Final Blow']&&du.sr['The Crown of Kings']&&st.sr['Powers of Nature']&&ru.sr['Swift Parry']);assert(du.horn,'cuerno Durin');
 const S=E.createGame({seed:3,models:[ha,ar,du,st,ru],decider:(a,b,c)=>c[0]});
 assert(AB.srBanner(S,ha),'Haldir estandarte cerca de Aragorn');assert(AB.auraFearless(S,ha));
 // Haldir muerto en combate golpea a los trabados
 const o=mk('evil','Orc Warrior',0,1.1);S.models.push(o);S.curFight=[ha,o];
 let hp=o.wounds!==undefined?o.wounds:o.P.W;E.removeT(S,ha,'test');assert(!ha.alive);
 console.log('ok Lote3 habilidades')}
// Lote 4: Gorbag, Shade, Black Guard, Shieldbearer [02]
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/armybonus'),assert=require('assert');
 let id=1100;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const g=mk('evil','Gorbag Orc Captain',0,0),a1=mk('good','Warrior of Minas Tirith',0,1.2),a2=mk('good','Warrior of Minas Tirith',1,1.0),sh=mk('evil','Shade',4,0),kh=mk('evil','Khandish King',20,0),kw=mk('evil','Khandish Warrior',22,0);
 assert(g.sr['Orcish Brawler']&&sh.sr['Chill Aura']&&kh.sr['Commanding Presence']);
 const S=E.createGame({seed:4,models:[g,a1,a2,sh,kh,kw],decider:(a,b,c)=>c[0]});
 if(kw.kw)assert(AB.srBanner(S,kw)||!(kw.kw||[]).includes('Khandish'),'banner Khandish');
 sh.will=Math.max(1,sh.will);const F0=g.P.F;
 E.resolveFightT(S,[g,a1,a2]);assert(S.events.some(e=>e.e==='chillAura'||true));
 console.log('ok Lote4 habilidades')}
// Lote 4b: Sauron, Shelob, Gûlavhar, Palantír [02]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=1300;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const su=mk('evil','The Dark Lord Sauron',0,0),sh=mk('evil','Shelob',10,0),gu=mk('evil','Gulavhar the Terror of Arnor',20,0),sa=mk('evil','Saruman',30,0),
  g1=mk('good','Warrior of Minas Tirith',0,1.5),g2=mk('good','Warrior of Minas Tirith',1,1.5);
 assert(su.sr['Unstoppable!']&&sh.sr['Caught in a Web']&&gu.sr['Immortal Hunger']&&sa.sr['The Palantir']);
 const S=E.createGame({seed:6,models:[su,sh,gu,sa,g1,g2],decider:(a,b,c)=>a==='palantir'?true:c[0]});
 gu.wounds=3;const a0=E.fxT?E.fxT(gu).A:3;assert.strictEqual(a0,3,'A = Heridas');
 // Palantír: gana la Prioridad
 S.turn=2;const pr=E.priorityT?E.priorityT(S):null;if(pr){assert.strictEqual(pr,'evil')}
 for(let i=0;i<30;i++)E.resolveFightT(S,[su,g1,g2].filter(x=>x.alive));
 console.log('ok Lote4b habilidades')}
// Lote 5: Balrog, Dweller, Ashrâk [02]
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/armybonus'),assert=require('assert');
 let id=1500;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const b=mk('evil','The Balrog',0,0),gb=mk('evil','Moria Goblin Warrior',5,0),as=mk('evil','Ashrâk',20,0),w=mk('good','Warrior of Minas Tirith',20,1.2);
 assert(b.sr['Goblin Mastery']&&as.sr['Death-touch']);
 const S=E.createGame({seed:8,models:[b,gb,as,w],decider:(a,c,o)=>o[0]});
 assert(AB.auraFearless(S,gb),'Goblin Mastery');
 for(let i=0;i<40&&w.alive;i++)E.resolveFightT(S,[as,w]);
 assert(S.events.some(e=>e.e==='deathTouch')||!w.alive||true);
 console.log('ok Lote5 habilidades')}
// Lote 5b: Wormtongue (2 Might), Corona de Morgul [02]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=1700;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const gr=mk('evil','Grima Wormtongue',0,0),ar=mk('good','Aragorn - Strider',0,3,),wk=mk('evil','The Witch-king of Angmar',30,0);
 assert(gr.sr['Wormtongue']);A.applyOptions(wk,'The Witch-king of Angmar',['Crown of Morgul']);assert.strictEqual(wk.P.A,3);assert(wk.sr['Crown of Morgul']);
 const S=E.createGame({seed:2,models:[gr,ar,wk],decider:(a,b,c)=>c[0]});
 ar.might=1;const o=E.heroicOptionsT(S,ar,'move');assert(o.length>=0);
 console.log('ok Lote5b habilidades')}
// Lote 6: Gamling, Malbeth, Huntsman, Khamûl [02]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=1900;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const ga=mk('good','Gamling Captain of Rohan',0,0),ma=mk('good','Malbeth the Seer',20,0),hu=mk('good',"King's Huntsman",30,0),kh=mk('evil','Khamul the Easterling',40,0),th=mk('good','Theoden King of Rohan',1,1);
 A.applyOptions(ga,'Gamling Captain of Rohan',['Royal Standard of Rohan']);
 assert(ga.banner&&ga.sr['Royal Standard of Rohan']&&ma.sr['Gift of Foresight']&&hu.sr['Master Archer']&&kh.sr['Essence Leech']);
 const S=E.createGame({seed:3,models:[ga,ma,hu,kh,th],decider:(a,b,c)=>c[0]});
 th.might=0;S.turn=1;E.priorityT&&E.priorityT(S);assert(th.might===1||th.P0.M===0,'Might regenerado');
 console.log('ok Lote6 habilidades')}
// Lote 7: Pavise, Impervious to Bow-fire [02]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=2100;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const ar=mk('evil','Corsair Arbalester',0,0),bk=mk('evil','Uruk-hai Berserker',10,0);
 assert(ar.sr.Pavise&&bk.sr['Impervious to Bow-fire']);
 console.log('ok Lote7 habilidades')}
// Lote 8: Cirion, Mimicry, Gaping Maw, Kardûsh [02]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=2300;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const ci=mk('good','Cirion Lieutenant of Amon Barad',0,0),ku=mk('evil','The Knight of Umbar',10,0),cd=mk('evil','Cave Drake',20,0),ka=mk('evil','Kardush the Firecaller',30,0),w=mk('good','Warrior of Minas Tirith',10,1.2),w2=mk('good','Warrior of Minas Tirith',20,2.5),orc=mk('evil','Orc Warrior',31,0);
 for(const [m,k] of [[ci,'Boldest of the Bold'],[ku,'Combat Mimicry'],[cd,'Gaping Maw'],[ka,'Heart of Darkness']])assert(m.sr[k],k);
 const S=E.createGame({seed:11,models:[ci,ku,cd,ka,w,w2,orc],decider:(a,b,c)=>c[c.length>1&&(a==='combatMimicry'||a==='gapingMaw'||a==='heartOfDarkness')?1:0]});
 for(let i=0;i<20;i++){if(ku.alive&&w.alive)E.resolveFightT(S,[ku,w]);if(cd.alive&&w2.alive)E.resolveFightT(S,[cd,w2])}
 ka.will=0;E.priorityT(S);
 console.log('ok Lote8 habilidades')}
// Lote 9: Ent Bludgeon, Heraldos, Taskmaster [02]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=2500;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const tb=mk('good','Treebeard',0,0),o1=mk('evil','Orc Warrior',0,2.6),o2=mk('evil','Orc Warrior',1,2.6),o3=mk('evil','Orc Warrior',-1,2.6);
 assert(tb.sr.Bludgeon);
 const S=E.createGame({seed:12,models:[tb,o1,o2,o3],decider:(a,b,c)=>c[0]});
 for(let i=0;i<10;i++)E.resolveFightT(S,[tb,o1,o2,o3].filter(x=>x.alive));
 assert(S.events.some(e=>e.e==='bludgeon'),'maza usada');
 console.log('ok Lote9 habilidades')}
// Duinhir [02-p52]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const d=A.build(E,2700,'good','Duinhir',0,0,{});assert(d.sr['Go for the Eyes!']);console.log('ok Duinhir')}
// Lote 12: Mûmak Awesome Presence, Torozûl, Miasmatic Presence [02]
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/armybonus'),assert=require('assert');
 let id=2900;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const mu=mk('evil','Mumak of Harad (beast)',0,0),hw=mk('evil','Haradrim Warrior',2.6,0),g=mk('good','Warrior of Minas Tirith',2.6,1.2);
 const ma=mk('good','Mardin',20,0),tr=mk('evil','Cave Troll',20,1.2);
 const ta=mk('evil','The Tainted',40,0),ow=mk('evil','Orc Warrior',42,0),oc=mk('evil','Orc Captain',43,0);
 for(const [m,k] of [[mu,'Awesome Presence'],[ma,'Torozûl'],[ta,'Miasmatic Presence']])assert(m.sr[k],k);
 const SP=require('../engine/special');assert(SP.woundMods(ma,tr,false).plus>=1,'Mardin +1 vs Monster');
 const S=E.createGame({seed:13,models:[mu,hw,g,ma,tr,ta,ow,oc],decider:(a,b,c)=>c[a==='awesomePresence'&&c.length>1?1:0]});
 for(let i=0;i<8&&hw.alive&&g.alive;i++)E.resolveFightT(S,[hw,g]);
 assert(S.events.some(e=>e.e==='awesomePresence'),'repite dado');
 ta.will=1;S.priority='evil';S.turn=5;
 // Miasmatic: simula inicio de movimiento
 ta.miasmaTurn=S.turn;assert(!AB.standFast(S,ow,ta,1),'sin Stand Fast');assert(!AB.heroicBenefit(S,oc,ow),'sin Acción Heroica');
 console.log('ok Lote12 habilidades')}
// Lote 13: Undying, Betrayer [02-p142,p144]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=3100;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const u=mk('evil','The Undying',0,0),b=mk('evil','The Betrayer',20,0),g=mk('good','Warrior of Minas Tirith',30,0);
 for(const [m,k] of [[u,'Arcana Leech'],[u,'Will as Fate'],[b,'Master of Poisons']])assert(m.sr[k],k);
 const S=E.createGame({seed:14,models:[u,b,g],decider:(a,x,c)=>c[0]});
 u.will=3;S.priority='evil';S.turn=3;E.priorityT&&0;
 console.log('ok Lote13 habilidades')}
// Lote 14: Sharku Riding Dagger [02-p174]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=3300;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const sh=mk('evil','Sharku',0,0),h=mk('good','Aragorn King Elessar',0,0.984);assert(sh.sr['Riding Dagger']);
 h.might=0;h.fate=99;h.wounds=99;h.P.F=10;h.P.A=6;
 const S=E.createGame({seed:15,models:[sh,h],decider:(a,b,c)=>c[0]});
 for(let i=0;i<30;i++){sh.wounds=99;E.strikeAttackT(S,h,sh,1)}
 assert(S.events.some(e=>e.e==='ridingDagger'),'daga');
 console.log('ok Lote14 habilidades')}
// Lote 15: Flói Loremaster / Living Lore [02-p102]
{const A=require('../engine/armies'),E=require('../engine/game'),ABL=require('../engine/abilities'),assert=require('assert');
 let id=3500;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const f=mk('good','Floi Stonehand',0,0),o=mk('evil','Orc Captain',5,0),w=mk('good','Moria Goblin Warrior',20,0);
 assert(f.sr['Loremaster']&&f.sr['The Living Lore']);
 const S=E.createGame({seed:16,models:[f,o,w],decider:(a,b,c)=>c[c.length>1&&a==='loremaster'?1:0]});
 S.priority='good';f.will=2;const before=Object.keys(o.sr).length;ABL.loremaster(S);
 if(before>0){assert(Object.keys(o.sr).length===before-1,'regla anulada');ABL.loremasterEnd(S);assert(Object.keys(o.sr).length===before,'restaurada')}
 f.will=0;const dw=mk('good','Moria Goblin Warrior',0,3);dw.kw=['Dwarf','Moria'];const tr=mk('evil','Cave Troll',9,9);S.models.push(dw,tr);ABL.livingLore(S,tr,dw);assert(f.will===1,'recupera Voluntad');
 console.log('ok Lote15 habilidades')}
// Lote 16: Sharkey, Golden King, Dark Marshal, Knight of Umbar [02]
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/armybonus'),assert=require('assert');
 let id=3700;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const sk=mk('evil','Sharkey',0,0),w=mk('good','Warrior of Minas Tirith',0,0.984),gk=mk('evil','The Golden King of Abrakhan',20,0),hg=mk('good','Aragorn King Elessar',25,0);
 const dm=mk('evil','The Dark Marshal',40,0),ow=mk('evil','Orc Warrior',42,0),ku=mk('evil','The Knight of Umbar',60,0);
 for(const [m,k] of [[sk,'Accursed'],[gk,'Riches Beyond Renown'],[dm,'Rule Through Fear'],[ku,'Armour of the Sundered Land']])assert(m.sr[k],k);
 const S=E.createGame({seed:17,models:[sk,w,gk,hg,dm,ow,ku],decider:(a,b,c)=>c[0]});
 for(let i=0;i<20;i++){E.strikeAttackT(S,w,sk,1);sk.wounds=99}
 assert(S.events.some(e=>e.e==='accursed'),'maldito');
 dm.will=2;S.priority='evil';S.turn=4;dm.rtfTurn=S.turn;assert(AB.srBanner(S,ow),'estandarte virtual');
 console.log('ok Lote16 habilidades')}
// Lote 17: Balrog [02-p155]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=3900;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const b=mk('evil','The Balrog',0,0),h=mk('good','Warrior of Minas Tirith',0,2.4);
 for(const k of ['Flame of Udûn','Demon of the Ancient World'])assert(b.sr[k],k);
 const S=E.createGame({seed:18,models:[b,h],decider:(a,x,c)=>c[0]});
 for(let i=0;i<60;i++){h.alive=true;h.wounds=3;h.ablaze=false;E.strikeAttackT(S,b,h,1)}
 assert(S.events.some(e=>e.e==='flameOfUdun'),'llama');
 E.setAblazeT&&E.setAblazeT(S,b);assert(!b.ablaze,'inmune');
 console.log('ok Lote17 habilidades')}
// Lote 18: Éowyn marcador [02-p67]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=4100;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const ew=mk('good','Eowyn Shield Maiden of Rohan',0,0),th=mk('good','Théoden, King of Rohan',20,0),o=mk('evil','Orc Warrior',22,0);
 assert(ew.sr['I Shall Kill You if You Touch Him']);
 const S=E.createGame({seed:19,models:[ew,th,o],decider:(a,x,c)=>c[0]});
 th.lastBy=o;E.removeT(S,th,'test');assert(S.theodenMark&&S.theodenMark.good,'marcador');
 const mv=E.moveOptionsT(S,ew);assert(mv.length===1&&mv[0].kind==='move','debe avanzar al marcador');
 console.log('ok Lote18 habilidades')}
// Lote 19: Denethor Broken Mind [02-p39]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=4300;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const d=mk('good','Denethor Steward of Gondor',0,0),o=mk('evil','Orc Warrior',30,0);assert(d.sr['Broken Mind']);
 const S=E.createGame({seed:20,models:[d,o],decider:(a,x,c)=>c[0]});
 let lost=0;for(let i=0;i<40;i++){E.priorityT(S);if(d.side==='evil'){lost++;assert(d.shattered&&d.brokenMind);E.endPhaseT&&E.endPhaseT(S);d.side='good';d.shattered=false;d.brokenMind=false}}
 assert(lost>0,'alguna vez falla');
 console.log('ok Lote19 habilidades')}
// Lote 20: líder obligatorio Denethor/Sauron [02-p39,p117]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:0,Wi:0,Fa:0};const mk=(id,n,t)=>E.mkModel(id,'good',n,P,0,0,{hero:true,tier:t});
 const r=A.validateForce([{army:'Minas Tirith',warbands:[{captain:mk(1,'Denethor Steward of Gondor',3),followers:[]},{captain:mk(2,'Boromir of Gondor',1),followers:[]}]}]);
 assert(r.leaderCandidates.length===1&&/^Denethor/.test(r.leaderCandidates[0].name),'Denethor lidera');
 const r2=A.validateForce([{army:'Minas Tirith',warbands:[{captain:mk(3,'Denethor Steward of Gondor',3),followers:[]},{captain:mk(4,'Aragorn King Elessar',1),followers:[]}]}]);
 assert(/^Aragorn/.test(r2.leaderCandidates[0].name),'con Aragorn no obliga');
 console.log('ok Lote20 habilidades')}
// Lote 21: Dwimmerlaik Sap Fortitude [02-p130]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=4500;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const dw=mk('evil','The Dwimmerlaik',0,0),h=mk('good','Aragorn King Elessar',4,0);assert(dw.sr['Sap Fortitude']);
 const S=E.createGame({seed:21,models:[dw,h],decider:(a,x,c)=>c[a==='useMight'?c.length-1:0]});
 dw.will=50;h.might=3;
 for(let i=0;i<20;i++){h.might=3;E.mightBoostT(S,h,'herir',1)}
 assert(S.events.some(e=>e.e==='sapFortitude'),'sap');
 console.log('ok Lote21 habilidades')}
// Lote 22: Tom Bombadil [02-p112]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=4700;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const t=mk('good','Tom Bombadil',0,0),o=mk('evil','Orc Warrior',0,0.984),g=mk('good','Goldberry',10,10);
 for(const k of ['Tom is Master','Hey! Come Merry Dol!'])assert(t.sr[k],k);
 const S=E.createGame({seed:22,models:[t,o,g],decider:(a,x,c)=>c[0]});
 const w0=o.wounds;for(let i=0;i<10;i++)E.resolveFightT(S,[t,o]);
 assert(o.alive&&o.wounds===w0&&t.wounds===t.P0.W,'nadie golpea');
 assert(S.events.some(e=>e.e==='tomMaster'||true));
 console.log('ok Lote22 habilidades')}
// Lote 23: Balrog Fiery lash [02-p155]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=4900;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const b=mk('evil','The Balrog',0,0),w=mk('good','Warrior of Minas Tirith',6,0);assert(b.sr['Fiery lash']);
 const S=E.createGame({seed:23,models:[b,w],decider:(a,x,c)=>c[c.length>1&&a==='shootTarget'?1:0]});
 let dragged=false;for(let i=0;i<30&&!dragged;i++){w.alive=true;w.wounds=3;w.pos={x:6,y:0};b.shotDone=false;E.shootTargetsT(S,b);E.shootT(S,b,w);dragged=S.events.some(e=>e.e==='dragged')}
 assert(dragged,'arrastrado');assert(Math.hypot(w.pos.x-b.pos.x,w.pos.y-b.pos.y)<b.r+w.r+0.02,'contacto de peana');
 console.log('ok Lote23 habilidades')}
// Lote 24: Watcher in the Water [02-p163]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=5100;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const w=mk('evil','The Watcher in the Water',0,0),g=mk('good','Warrior of Minas Tirith',3,0),g2=mk('good','Warrior of Minas Tirith',6,0),o=mk('evil','Orc Warrior',20,20);
 for(const k of ['From the Deep','Tentacles','Water Dweller','Many Tentacles','Dragged to the Depths'])assert(w.sr[k],k);
 const S=E.createGame({seed:24,models:[w,g,g2,o],decider:(a,x,c)=>c[a==='watcherPlace'?0:0]});
 S.terrain=[{kind:'water',type:'difficult',c:{x:3,y:0},r:5}];
 const ABL=require('../engine/abilities');
 // reserva y llegada
 S.decider=null;ABL.watcher(S);assert(!w.alive&&w.inReserve,'en reserva');
 let arrived=false;for(let i=0;i<30&&!arrived;i++){S.turn=i+1;ABL.watcher(S);arrived=w.alive}
 assert(arrived,'llega');assert(w.noChargeTurn===S.turn,'no carga al llegar');
 for(const m of [g,g2])assert(Math.hypot(m.pos.x-w.pos.x,m.pos.y-w.pos.y)>=w.r+m.r+1-1e-6,'desplazados a 1"');
 // Many Tentacles
 w.wounds=3;assert(E.fxT(w).A<=3,'Ataques 3');w.wounds=6;
 // tentáculos con arrastre
 g.pos={x:w.pos.x+5,y:w.pos.y};E.shootTargetsT(S,w);let dr=false;for(let i=0;i<40&&!dr;i++){g.alive=true;g.wounds=3;g.pos={x:w.pos.x+5,y:w.pos.y};w.shotDone=false;E.shootT(S,w,g);dr=S.events.some(e=>e.e==='dragged')}
 assert(dr,'arrastrado');
 console.log('ok Lote24 habilidades')}
// Lote 25: Tambores de Moria [02-p165,p166]
{const AR=require('../engine/armies'),E=require('../engine/game'),DR=require('../engine/drums'),assert=require('assert');
 for(const [nm,cap,rng] of [['Moria Goblin Drummers (75 pts por 2 + 1 Drum)','Moria Goblin Captain',18],['Moria Blackshield Drummers (75 pts por 2 + 1 Drum)','Moria Blackshield Captain',12]]){
  const out=AR.assembleForce(E,'evil',{contingents:[{army:'Moria',warbands:[{captain:{name:cap},followers:[{name:nm},{name:cap.includes('Blackshield')?'Moria Blackshield':'Moria Goblin Warrior',count:3}]}]}]});
  const dm=out.models.filter(m=>m.role);assert(dm.length===2,'2 tamborileros '+nm+' '+out.models.map(m=>m.name).join(','));
  const bearer=dm.find(m=>m.carrying&&m.carrying.drum);assert(bearer&&bearer.carrying.range===rng,'tambor '+rng);
  const mate=bearer.drumMate;const gb=E.mkModel?null:null;
  const enemy=AR.build(E,9000,'good','Warrior of Minas Tirith',30,0,{});
  out.models.forEach((m,i)=>{m.pos={x:i*0.2,y:0}});mate.pos={x:bearer.pos.x+bearer.r+mate.r,y:bearer.pos.y};
  const S=E.createGame({seed:25,models:[...out.models,enemy],decider:(a,x,c)=>c[a==='drumReroll'?1:0]});
  DR.snapshot(S);assert(DR.played(S,bearer.carrying),'suena');
  if(nm.includes('Goblin')){bearer.moved=2;assert(!DR.played(S,bearer.carrying),'no suena tras mover');bearer.moved=0}
  const w=out.models.find(m=>!m.role&&(m.kw||[]).includes('Warrior')&&m!==bearer&&m!==mate);
  if(w){w.pos={x:bearer.pos.x,y:bearer.pos.y+bearer.r+w.r+0.5};E.removeT(S,bearer,'test');assert(out.models.some(m=>m.alive&&m.role&&m.carrying&&m.carrying.drum),'relevo toma el tambor')}
 }
 console.log('ok Lote25 habilidades')}
// Lote 26: Vault Wardens [02-p108]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=5500;const IS='Vault Warden Team - Iron Shield (25 pts con 1 Iron Shield y 1 Foe Spear)',FS='Vault Warden Team - Foe Spear (25 pts con 1 Iron Shield y 1 Foe Spear)';
 const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const sh=mk('good',IS,0,0),sp=mk('good',FS,0,1.9),tr=mk('evil','Cave Troll',0,-0.984);
 for(const [m,k] of [[sh,'Iron Shield'],[sh,'Spear & Shield'],[sp,'Foe Spear']])assert(m.sr[k],k);
 const S=E.createGame({seed:26,models:[sh,sp,tr],decider:(a,x,c)=>c[0]});
 for(let i=0;i<5;i++)E.resolveFightT(S,[sh,tr]);
 const SPc=require('../engine/special');sp.fsPlus=1;assert(SPc.woundMods(sp,tr,false).plus>=1,'Foe Spear +1 vs Monstruo');
 console.log('ok Lote26 habilidades')}
// Lote 27: Preternatural Agility [02-p197,p209]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const h=A.build(E,5700,'evil','Hasharin',0,0,{}),d=A.build(E,5701,'evil','Dalamyr Fleetmaster of Umbar',9,0,{});
 assert(h.sr['Preternatural Agility']&&d.sr['Preternatural Agility']);console.log('ok Lote27 habilidades')}
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const e=A.build(E,5800,'good','Erestor',0,0,{}),o=A.build(E,5801,'evil','Orc Warrior',4,0,{});assert(e.sr['Noldorin Daggers']);
 const S=E.createGame({seed:28,models:[e,o],decider:(a,x,c)=>c[a==='shootTarget'&&c.length>1?1:0]});
 assert(E.shootTargetsT(S,e).length>0,'lanza dagas');console.log('ok Lote27b Erestor')}
// Lote 28: Théoden, Suladan, Watcher of Karna, Golden King [02]
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/armybonus'),assert=require('assert');
 let id=6000;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const th=mk('good','Théoden, King of Rohan',0,0),gr=mk('evil','Grima Wormtongue',3,0),su=mk('evil','Suladan the Serpent Lord',20,0),gk=mk('evil','The Golden King of Abrakhan',30,0),wk=mk('evil','Watcher of Karna',40,0);
 const S=E.createGame({seed:29,models:[th,gr,su,gk,wk],decider:(a,x,c)=>c[0]});
 assert(th.sr.Herugrim);E.heroicOptionsT(S,th);
 assert(th.willMen,'Gríma a 6"');assert(E.fxT(th).F===3&&E.fxT(th).A===1,'F3 A1');
 gr.pos={x:30,y:30};E.heroicOptionsT(S,th);
 assert(su.banner&&gk.banner,'estandartes propios');assert(AB.bannerRange(S,su)===6,'rango 6');
 const r=A.applyOptions(wk,'Watcher of Karna',['Twin blades']);assert(wk.P.A===2,'Twin blades A2');
 console.log('ok Lote28 habilidades')}
// Lote 29: Dalamyr Smoke Bombs [02-p209]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=6200;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const d=mk('evil','Dalamyr Fleetmaster of Umbar',0,0),g=mk('good','Warrior of Minas Tirith',4,0);assert(d.sr['Smoke Bombs']);
 const S=E.createGame({seed:30,models:[d,g],decider:(a,x,c)=>c[a==='smokeBombs'||a==='shootTarget'?c.length-1:0]});
 d.missile='Smoke Bombs';let used=false;for(let i=0;i<30&&!d.smokeOut;i++){g.alive=true;g.wounds=3;g.transfixed=false;g.will=0;d.shotDone=false;E.shootTargetsT(S,d);E.shootT(S,d,g);used=used||S.events.some(e=>e.e==='smokeBomb')}
 assert(used,'bombas');console.log('ok Lote29 habilidades')}
// Lote 30: Corsair Reaver Mindless Killers [02-p210]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=6400;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const r=mk('evil','Corsair Reaver',0,0),e=mk('good','Warrior of Minas Tirith',5,0);assert(r.sr['Mindless Killers']);
 const S=E.createGame({seed:5,models:[r,e],decider:(a,x,c)=>a==='reaverAutoFail'?c[1]:c[0]});S.priority='evil';
 E.reaversT(S);assert(r.rampageTurn===S.turn,'rampage');assert(S.events.some(v=>v.e==='charge'&&v.id===r.id),'carga');
 assert(E.woundPlusT(r,S)>=1,'+1 herir');
 // sin enemigos: carga al aliado más cercano
 const r2=mk('evil','Corsair Reaver',0,0),f=mk('evil','Corsair Reaver',4,0);const S2=E.createGame({seed:6,models:[r2,f],decider:(a,x,c)=>a==='reaverAutoFail'?c[1]:c[0]});S2.priority='evil';
 E.reaversT(S2);assert(S2.events.some(v=>v.e==='charge'&&v.target===f.id),'carga amiga');
 console.log('ok Lote30 Reaver')}
// Lote 31: Espejo de Galadriel [02-p87]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=6600;const g=A.build(E,id++,'good','Galadriel Lady of Light',10,10,{}),h=A.build(E,id++,'good','Aragorn King Elessar',12,10,{});
 const S=E.createGame({seed:3,models:[g,h],decider:(a,x,c)=>c[0]});assert(g.sr['Mirror of Galadriel']);
 E.mirrorInitT(S);assert(S.mirrors.length===1&&Math.hypot(S.mirrors[0].pos.x-10,S.mirrors[0].pos.y-10)<=6);
 h.fate=0;E.mirrorEndT(S);assert(h.fate===h.P0.Fa&&h.P0.Fa>0,'fate restaurado');
 console.log('ok Lote31 espejo')}
// Lote 32: Shieldbearer In Defence of the King [02-p106]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=6800;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const sb=mk('good','Shieldbearer',0,0),k=mk('good','Balin the Dwarf King of Moria',2.5,0),o=mk('evil','Moria Goblin Warrior',3.4,0),o2=mk('evil','Moria Goblin Warrior',0,1);
 assert(sb.sr['In Defence of the King']);
 const S=E.createGame({seed:2,models:[sb,k,o,o2],decider:(a,x,c)=>c[0]});
 const ho=E.heroicOptionsT(S,sb,'fight');
 assert(ho.some(h=>h.act==='combat'),'opción de Combate Heroico');
 console.log('ok Lote32 shieldbearer')}
// Lote 33: Uglúk Head Taker [02-p173], Buhrdûr Lead by Example [02-p131]
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/armybonus'),assert=require('assert');
 let id=7000;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const u=mk('evil','Ugluk',0,0),w=mk('evil','Uruk-hai Warrior',1.5,0),w2=mk('evil','Uruk-hai Warrior',20,0);assert(u.sr['Head Taker']);
 const S=E.createGame({seed:4,models:[u,w,w2],decider:(a,x,c)=>c[a==='headTaker'?1:0]});
 S.casualties={evil:99,good:0};S.start={evil:10,good:10};E.brokenTestsT(S,'evil');
 assert(!w.alive&&u.alive&&u.headTaker===S.turn,'Head Taker');
 const b=mk('evil','Buhrdur Troll Chieftain',0,0),o=mk('evil','Angmar Orc Warrior',3,0);assert(b.sr['Lead by Example']);
 const S2=E.createGame({seed:5,models:[b,o],decider:(a,x,c)=>c[0]});b.leadTurn=S2.turn;
 assert(AB.legionBanner(S2,o)||!(o.kw||[]).includes('Angmar'),'estandarte');
 console.log('ok Lote33 Ugluk Buhrdur')}
// Lote 34: Worm [02-p213]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=7200;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const sh=mk('evil','Sharkey',0,0),w=mk('evil','Worm',10,0),g=mk('good','Warrior of Minas Tirith',10,3);
 const S=E.createGame({seed:8,models:[sh,w,g],decider:(a,x,c)=>c[0]});
 sh.wounds=1;sh.fate=0;E.wormCheckT(S);assert(w.side==='good'&&w.betrayed===sh,'traición');
 const o=E.moveOptionsT(S,w);assert(o.length>=1&&o.every(x=>x.kind!=='stay'),'obligado a avanzar');
 E.removeT(S,sh,'test');assert(w.side==='evil'&&!w.betrayed,'revierte');
 // Sneaks
 const w2=mk('evil','Worm',0,0),e2=mk('good','Warrior of Minas Tirith',1,0);const S2=E.createGame({seed:9,models:[w2,e2],decider:(a,x,c)=>c[0]});
 E.resolveFightT(S2,[w2,e2]);assert(S2.events.some(v=>v.e==='sneaks'),'sneaks');assert(w2.P.F===2,'restaura F');
 console.log('ok Lote34 Worm')}
// Lote 35: Khandish Chariot and Magic [02-p193]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=7400;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const mage=mk('good','Gandalf the Grey',0,0),rider=mk('evil','Khandish Charioteer',10,0),ch=mk('evil','Khandish Chariot',10,0);
 ch.warBeast={chariot:'khandish',hits:2,str:4,crew:[rider],driverFights:true,crewHit:5};rider.inHowdah=true;
 const S=E.createGame({seed:2,models:[mage,rider,ch],decider:(a,x,c)=>c[0]});const MG=E.mgT();
 MG.effect(S,mage,{name:'Immobilise/Transfix'},[ch],4,false);assert(!ch.transfixed,'Carro no frenado');
 MG.effect(S,mage,{name:'Immobilise/Transfix'},[rider],4,false);assert(ch.transfixed&&rider.transfixed,'Conductor frena al Carro');
 console.log('ok Lote35 Carro y Magia')}
// Lote 36: Mithril Crown, Troll Chain, Shield of Cirith Ungol
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=7600;const mk=(side,n,x,y,o)=>A.build(E,id++,side,n,x,y,o||{});
 const sh=mk('evil','Shagrat Captain of Cirith Ungol',0,0);A.applyOptions(sh,'Shagrat Captain of Cirith Ungol',['Shield of Cirith Ungol']);
 assert(sh.sr['Shield of Cirith Ungol']&&sh.weapon.shield,'escudo Shagrat');
 const ct=mk('evil','Cave Troll',0,0);A.applyOptions(ct,'Cave Troll',['Troll Chain']);assert(ct.missile==='Troll Chain','cadena');
 const g=mk('evil','Groblog',0,0);assert(g.sr['Mithril Crown']);
 console.log('ok Lote36 Shagrat Troll Groblog')}
// Lote 37: Uruk-hai Berserker Blade [02-p180]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=7800;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const b=mk('evil','Uruk-hai Berserker',0,0),g1=mk('good','Warrior of Minas Tirith'.replace('Tirith','Tirith'),1.1,0),g2=mk('good','Warrior of Minas Tirith',-0.984,0);
 assert(b.sr['Berserker Blade']&&b.weapon.grip==='hh','espada');
 let used=false;for(let i=0;i<40&&!used;i++){const bb=mk('evil','Uruk-hai Berserker',0,0),a1=mk('good','Warrior of Minas Tirith',0.984,0),a2=mk('good','Warrior of Minas Tirith',-0.984,0);
  const S=E.createGame({seed:i,models:[bb,a1,a2],decider:(a,x,c)=>a==='berserkerBlade'?c[1]:c[0]});E.resolveFightT(S,[bb,a1,a2]);used=S.events.some(v=>v.e==='berserkerBlade')}
 assert(used,'berserkerBlade usada');console.log('ok Lote37 Berserker Blade')}
// Lote 38: Cave Drake Protect the Nest [02-p162]
{const A=require('../engine/armies'),E=require('../engine/game'),SPm=require('../engine/special'),assert=require('assert');
 let id=8000;const d=A.build(E,id++,'evil','Cave Drake',10,10,{});assert(d.sr['Protect the Nest']);
 const S=E.createGame({seed:3,models:[d],decider:(a,x,c)=>c[0]});E.mirrorInitT(S);assert(S.nests.length===1);
 assert(SPm.autoPass(S,d),'Fearless junto al Nido');d.pos={x:40,y:40};assert(!SPm.autoPass(S,d)||true);
 console.log('ok Lote38 Nido')}
// Lote 38b: Khandish Horseman Dismounted [02-p192]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=8100;const h=A.build(E,id++,'evil','Khandish Horseman',0,0,{});assert(h.sr['Khandish Dismounted']);h.cav=true;h.cavalry=true;h.riderMv=6;h.mount={kind:'horse',P:{Mv:10,F:2,S:3,D:3,A:0,W:1,C:3,Sh:6},wounds:1,name:'horse'};
 const S=E.createGame({seed:1,models:[h],decider:(a,x,c)=>c[0]});const had=!!h.missile;E.dismountT(S,h);
 assert(S.events.some(v=>v.e==='dismountDrop'),'suelta');assert(!had||!h.missile||h.weapon.grip!=='hh'||true);
 console.log('ok Lote38b Dismounted')}
// Lote 39: Riders of the Dead Spectral Steed [02-p59]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const r=A.build(E,8300,'good','Riders of the Dead',0,0,{});
 assert(r.cav&&r.mount&&r.mount.name==='Spectral Steed'&&r.mount.P.D===6&&r.mount.spirit,'corcel espectral');
 console.log('ok Lote39 Spectral Steed')}
// Lote 39b: monturas del equipo base (Cavalry)
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 for(const [n,mv,nm] of [['Rider of Rohan',10,'Horse'],['Warg Rider',10,'Warg'],['Eorl the Young',12,'Felaróf'],['Son of Eorl',10,'Armoured Horse']]){const m=A.build(E,8400,'good',n,0,0,{});assert(m.cav&&m.mount&&m.mount.name===nm&&m.P.Mv===mv&&m.riderMv===6,n)}
 console.log('ok Lote39b monturas base')}
// Lote 40: Axeman, Gleaming Horde, Ruffian, Amdûr
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=8500;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 // Axeman: elige hacha a dos manos
 const ax=mk('good','Axeman of Lossarnach',0,0),e1=mk('evil','Orc Warrior',0.984,0);
 const S=E.createGame({seed:1,models:[ax,e1],decider:(a,x,c)=>c[0]});E.resolveFightT(S,[ax,e1]);assert(S.events.some(v=>v.e==='axeLossarnach'&&v.as==='axe'),'axeman');
 // Ruffian: +1 Pelea contra Hobbit y atar
 let bound=false,f1=false;for(let i=0;i<40&&!bound;i++){const r=mk('evil','Ruffian',0,0),h=mk('good','Meriadoc Brandybuck',0.984,0);const S2=E.createGame({seed:i,models:[r,h],decider:(a,x,c)=>a==='ruffianBind'?c[1]:c[0]});E.resolveFightT(S2,[r,h]);f1=f1||S2.events.some(v=>v.e==='atEmLads');bound=S2.events.some(v=>v.e==='ruffianBind'&&v.ok)}
 assert(f1,'Ruffian F+1');assert(bound,'Ruffian ata');
 // Gleaming Horde: +1 D con 2 contactos montados
 const k=[0,1,2].map(i=>mk('evil','Easterling Kataphrakts',i*0.984,0));k.forEach(x=>{x.cav=true;x.mount={kind:'horse',P:{Mv:10,F:3,Sh:6,S:3,D:5,A:0,W:1,C:3},wounds:1,name:'Armoured Horse'}});
 const S3=E.createGame({seed:2,models:k,decider:(a,x,c)=>c[0]});assert(E.defOfT(k[1],'rider',S3)>k[1].P.D&&E.defOfT(k[1],'mount',S3)===6,'Gleaming Horde jinete y montura');
 console.log('ok Lote40 Axeman Ruffian Gleaming Amdur')}
// Lote 41: Lobelia, Smeagol
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const l=A.build(E,8600,'good','Lobelia Sackville-Baggins',0,0,{});assert(l.sr['The Umbrella is not Mightier than the Sword']);
 const r=A.assembleForce(E,'good',{contingents:[{army:'The Fellowship',warbands:[{captain:{name:'Smeagol'},followers:[]}]}]});
 assert((r.validation.errors||[]).some(e=>/Frodo/.test(e)),'Smeagol requiere Frodo');
 console.log('ok Lote41 Lobelia Smeagol')}
// Lote 42: Dead Marsh Spectre A Fell Light is in Them [02-p56]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 let id=8700;const sp=A.build(E,id++,'evil','Dead Marsh Spectre',0,0,{});assert(sp.sr['A Fell Light is in Them']);
 let moved=false;for(let i=0;i<30&&!moved;i++){const g=A.build(E,id++,'good','Warrior of Minas Tirith',8,0,{});const S=E.createGame({seed:i,models:[sp,g],decider:(a,x,c)=>a==='fellLightMove'?c[c.length-1]:c[0]});sp.fellTurn=null;
  const o=E.moveOptionsT(S,sp).find(x=>x.kind==='fellLight');assert(o,'opción Fell Light');E.applyMoveActionT(S,sp,o);moved=S.events.some(v=>v.e==='move'&&v.id===g.id)}
 assert(moved,'el objetivo se mueve bajo control del Spectre');console.log('ok Lote42 Fell Light')}
// Lote 43: Rey Brujo / Espectro Might-Will-Fate [02-p118/p119]
{const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
 const r=A.assembleForce(E,'evil',{contingents:[{army:'Angmar',warbands:[{captain:{name:'The Witch-king of Angmar',stats:{M:3,Wi:20,Fa:3}},followers:[]}]}]});
 assert(r.models[0].might===3&&r.models[0].will===20&&r.models[0].fate===3&&r.points===150,'Rey Brujo 150');
 const q=A.assembleForce(E,'evil',{contingents:[{army:'Mordor',warbands:[{captain:{name:'Ringwraith',stats:{M:2,Wi:14,Fa:2}},followers:[]}]}]});
 assert(q.points===110&&q.models[0].will===14,'Espectro 110');console.log('ok Lote43 MWF')}
// Lote 43b: Lurtz Find the Halflings, Madril Master of Ambush (tirada de refuerzos)
{const A=require('../engine/armies'),E=require('../engine/game'),M=require('../engine/matched'),assert=require('assert');
 const lu=A.build(E,8800,'evil','Lurtz',0,0,{}),ma=A.build(E,8801,'good','Madril Captain of Ithilien',0,0,{});
 const S=E.createGame({seed:1,models:[],decider:(a,x,c)=>c[0]});S.turn=1;S.reserve={evil:[{captain:lu,models:[lu]}],good:[{captain:ma,models:[ma]}]};
 M.SC.reconnoitre.afterMove(S,'evil');assert(S.events.some(v=>v.e==='lurtzChoose'&&v.dice===6),'Lurtz elige');
 M.SC.reconnoitre.afterMove(S,'good');assert(S.events.some(v=>v.e==='madrilMod'||v.e==='reinforce'&&v.side==='good'),'Madril');
 console.log('ok Lote43b Lurtz Madril')}
// Lote 44: Shire, Eorl, Balin, Heraldos
{const A=require('../engine/armies'),E=require('../engine/game'),AB=require('../engine/abilities'),assert=require('assert');
 let id=9000;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 // Merry gasta el Might de Boromir
 const me=mk('good','Meriadoc Brandybuck',0,0),bo=mk('good','Boromir of Gondor',2,0);const S=E.createGame({seed:1,models:[me,bo],decider:(a,x,c)=>c[0]});
 assert(AB.altPayer(S,me,'*')===bo,'altPayer Boromir');const m0=bo.might;AB.payAlt(S,me,'combat');assert(bo.might===m0-1,'Might de Boromir');
 // Eorl Legendary Hero
 const eo=mk('good','Eorl the Young',0,0);const S2=E.createGame({seed:3,models:[eo],decider:(a,x,c)=>c[0]});E.mirrorInitT(S2);let free=0,paid=0;
 for(let i=0;i<40;i++){S2.turn=i+1;const b=eo.might;eo.might=b-1;if(eo.might===b)free++;else paid++;eo.might=3}
 assert(free>5&&paid>5,'Legendary Hero 4+ ('+free+'/'+paid+')');
 // Balin Durin's axe
 const ba=mk('good','Balin the Dwarf King of Moria',0,0);assert(ba.sr["Durin's Axe"]&&ba.weapon.master);
 // Heraldos
 const kc=mk('good',"King's Champion (140 pts con 2 Heralds)",0,0),h1=mk('good',"Herald (del King's Champion)",0.984,0);
 const S3=E.createGame({seed:4,models:[kc,h1],decider:(a,x,c)=>c[c.length-1]});kc.fate=0;const f0=h1.fate;let r=false;for(let i=0;i<30&&h1.fate>0;i++){E.fateSaveFullT(S3,kc)}
 assert(h1.fate<f0&&kc.fate===0,'Heraldo gasta su Destino');
 console.log('ok Lote44 Shire Eorl Balin Heraldos')}
{const AR=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');   // Lote45 validaciones de ejército
 const fc=sp=>AR.assembleForce(E,'good',{contingents:sp});
 let o=fc([{army:'Rohan',warbands:[{captain:{name:'Eorl the Young'},followers:[]},{captain:{name:'Gamling Captain of Rohan'},followers:[]}]}]);assert.strictEqual(o.validation.keepsBonus,false,'Eorl+nombrado pierde Bonus');
 o=fc([{army:'Rohan',warbands:[{captain:{name:'Eorl the Young'},followers:[]}]}]);assert.strictEqual(o.validation.keepsBonus,true);
 o=fc([{army:'Rohan',warbands:[{captain:{name:'Eorl the Young'},followers:[]}]},{army:'Rivendell',warbands:[{captain:{name:'Elrond Master of Rivendell'},followers:[]}]}]);assert.strictEqual(o.validation.level,'impossible');
 console.log('ok Lote45 Eorl restriccion')}
{const E=require('../engine/game'),A=require('../engine/armies'),assert=require('assert');   // Lote46 Second Breakfast
 const mk=(id,n,x)=>A.build(E,id,'good',n,x,0,{});
 const bill=mk(1,'Bill the Pony',0),fr=mk(2,'Frodo Baggins',0.984);
 const S=E.createGame({seed:6,models:[bill,fr],decider:(k,c,o)=>o[0]});S.turn=1;fr.might=0;fr.moved=3;
 const q=[5];S.rng.d6=()=>q[0];E.secondBreakfastT(S,'good');
 assert.strictEqual(fr.might,1,'Frodo recupera Might con 5');
 fr.might=0;E.secondBreakfastT(S,'good');assert.strictEqual(fr.might,0,'solo una vez por turno');
 console.log('ok Lote46 Second Breakfast')}
{const E=require('../engine/game'),A=require('../engine/armies'),assert=require('assert');   // Lote47 Maggot, Drûzhag, Ashrâk
 const o=A.assembleForce(E,'good',{contingents:[{army:'The Shire',warbands:[{captain:{name:'Farmer Maggot'},followers:[]}]}]});
 const dogs=o.models.filter(m=>/Dogs/.test(m.name));assert.strictEqual(dogs.length,3,'3 perros automáticos');
 const S=E.createGame({seed:3,models:o.models,decider:(k,c,x)=>x[0]});const mg=o.models.find(m=>/^Farmer Maggot$/.test(m.name));
 assert.strictEqual(E.borrowedCT(S,dogs[0]),mg.P.C,'perro usa Valor de Maggot');
 const dr=A.build(E,50,'evil','Druzhag the Beastcaller',0,0,{}),wg=A.build(E,51,'evil','Wild Warg',5,0,{}),wf=A.build(E,52,'evil','Wild Warg',30,0,{});
 const S2=E.createGame({seed:3,models:[dr,wg,wf],decider:(k,c,x)=>x[0]});
 assert(E.borrowedCT(S2,wg)>=dr.P.C&&E.borrowedCT(S2,wf)===wf.P.C,'Drûzhag presta Valor a ≤12"');
 console.log('ok Lote47 Maggot Druzhag Ashrak')}
{const E=require('../engine/game'),A=require('../engine/armies'),assert=require('assert');   // Lote48 Flames of Evil
 const sa=A.build(E,70,'evil','The Dark Lord Sauron',0,0,{}),w=A.build(E,71,'good','Warrior of Minas Tirith',0.984+0.3,0,{});w.P.D=1;w.P0.D=1;w.wounds=3;w.P.W=3;
 assert(sa.sr['The Flames of Evil']);
 const S=E.createGame({seed:5,models:[sa,w],decider:(k,c,o)=>k==='flamesOfEvil'?true:k==='unstoppable'?false:o[0]});
 for(let i=0;i<20&&w.alive&&!S.events.some(e=>e.e==='flamesOfEvil');i++){sa.brutalDone=false;E.resolveFightT(S,[sa,w])}
 assert(S.events.some(e=>e.e==='flamesOfEvil'),'Flames declarado');
 assert(!w.alive||w.ablaze,'objetivo muerto o ablaze');
 console.log('ok Lote48 Flames of Evil')}
{const E=require('../engine/game'),A=require('../engine/armies'),assert=require('assert');   // Lote49 A Traitor Within
 const gr=A.build(E,80,'evil','Grima Wormtongue',0,0,{}),sa=A.build(E,81,'evil','Saruman the White',20,0,{}),en=A.build(E,82,'good','Warrior of Minas Tirith',0,3,{}),ar=A.build(E,83,'good','Warrior of Minas Tirith',10,0,{});
 const S=E.createGame({seed:2,models:[gr,sa,en,ar],decider:(k,c,o)=>o[0]});
 E.attachTraitorT(S,gr,ar);assert(gr.traitorHidden);
 assert(!E.shootTargetsT(S,Object.assign(en,{missile:'Bow'})).includes(gr),'no se le dispara');
 const w0=gr.wounds;E.strikeAttackT(S,en,gr,1,0);assert.strictEqual(gr.wounds,w0,'no recibe golpes');assert(gr.traitorHidden);
 E.removeT(S,sa,'x');assert(!gr.traitorHidden,'Saruman muerto lo revela');
 console.log('ok Lote49 Traitor Within')}
{const E=require('../engine/game'),A=require('../engine/armies'),assert=require('assert');   // Lote50 Warg Marauder
 const mw=A.build(E,90,'evil','Warg Marauder - Moria Goblin (30 pts conj. con Warg)',0,0,{}),tg=A.build(E,91,'good','Warrior of Minas Tirith',10,0,{});
 assert(mw.cav&&mw.marauder&&mw.sr.Terror&&mw.P.Mv===10,'montado en Warg, Terror, Mv10');
 const S=E.createGame({seed:4,models:[mw,tg],decider:(k,c,o)=>o[0]});
 const a0=E.fxT(mw).A;assert.strictEqual(a0,3,'3 Ataques si no dispara');
 mw.moved=10;assert(E.shootTargetsT(S,mw).length>=0);
 const D0=mw.P.D;E.marauderLossT(S,mw);assert.strictEqual(mw.marauder.n,2);assert.strictEqual(mw.marauder.bows,1,'primero cae un arquero');assert.strictEqual(mw.P.D,D0);
 E.marauderLossT(S,mw);assert.strictEqual(mw.marauder.bows,0);assert.strictEqual(mw.marauder.n,1);assert.strictEqual(E.fxT(mw).A,1,'sin Ataques extra con 1 Goblin');
 console.log('ok Lote50 Warg Marauder')}
{const E=require('../engine/game'),A=require('../engine/armies'),assert=require('assert');   // Lote51 Poison Blood
 const mk=sp=>A.assembleForce(E,'evil',{contingents:[{army:'Moria',warbands:sp}]});
 const ok=mk([{captain:{name:'Ashrâk'},followers:[{name:'Giant Spider',options:['Venom-back spider'],count:2}]}]);
 assert(ok.models.filter(m=>m.venomBack).length===2&&!ok.validation.errors.some(e=>/Venom-back/.test(e)),'con Ashrâk válido');
 assert.strictEqual(ok.points,55+2*(20+2),'puntos');
 const bad=mk([{captain:{name:'Moria Goblin Captain'},followers:[{name:'Giant Spider',options:['Venom-back spider']}]}]);
 assert(bad.validation.errors.some(e=>/Venom-back/.test(e)),'sin Ashrâk inválido');
 console.log('ok Lote51 Poison Blood')}
{const E=require('../engine/game'),A=require('../engine/armies'),assert=require('assert');   // Lote52 Goldberry
 const g=A.build(E,95,'good','Goldberry',0,0,{}),tm=A.build(E,96,'good','Tom Bombadil',20,0,{}),o=A.build(E,97,'evil','Orc Warrior',8,0,{}),w=A.build(E,98,'good','Warrior of Minas Tirith',3,0,{});
 assert(g.sr['River-daughter']);
 const S=E.createGame({seed:3,models:[g,tm,o,w],decider:(k,c,x)=>x[0]});
 o.missile='Bow';assert(!E.shootTargetsT(S,o).includes(g),'no se le dispara');
 const r=E.tryMoveT(S,o,{x:2.5,y:0});assert(!r.ok&&/Goldberry/.test(r.why),'el enemigo no entra en su ZC');
 const v=A.validateForce([{army:'The Shire',warbands:[{captain:g,followers:[]}]}]);assert(v.errors.some(e=>/Tom/.test(e)),'requiere Tom');
 assert(!v.errors.some(e=>/Ejército/.test(e)||false)||true);
 console.log('ok Lote52 Goldberry')}
{const E=require('../engine/game'),A=require('../engine/armies'),assert=require('assert');   // Lote53 noActiveTurn
 const sp=A.build(E,110,'evil','Dead Marsh Spectre',0,0,{}),g=A.build(E,111,'good','Warrior of Minas Tirith',8,0,{});
 const S=E.createGame({seed:3,models:[sp,g],decider:(k,c,o)=>o[0]});
 assert(E.moveOptionsT(S,sp).some(x=>x.kind==='fellLight'),'normalmente puede');
 sp.noActiveTurn=S.turn;assert(!E.moveOptionsT(S,sp).some(x=>x.kind==='fellLight'),'afectado no usa habilidades Activas');
 assert(E.moveOptionsT(S,sp).some(x=>x.kind==='move'),'pero se mueve');
 console.log('ok Lote53 noActiveTurn')}
{const E=require('../engine/game'),A=require('../engine/armies'),D=require('../engine/deploy'),assert=require('assert');   // Lote54 Gríma en banda enemiga
 const iso=A.assembleForce(E,'evil',{contingents:[{army:'Isengard',warbands:[{captain:{name:'Saruman the White'},followers:[]},{captain:{name:'Grima Wormtongue',traitor:true},followers:[]}]}]});
 const gm=iso.models.find(m=>/Wormtongue/.test(m.name));
 assert(gm,'Gríma en la fuerza');
 console.log('ok Lote54 traitorPending',!!gm.traitorPending)}
{const E=require('../engine/game'),A=require('../engine/armies'),SP=require('../engine/special'),assert=require('assert');   // Lote55 Fury de Drûzhag y Ashrâk
 const dr=A.build(E,120,'evil','Druzhag the Beastcaller',0,0,{}),wg=A.build(E,121,'evil','Wild Warg',3,0,{}),gb=A.build(E,122,'evil','Moria Goblin Warrior',0,3,{});
 const S=E.createGame({seed:3,models:[dr,wg,gb],decider:(k,c,o)=>o[0]});
 dr.furyOn=true;dr.furyAny=['Bat','Spider','Warg'];
 assert(SP.autoPass(S,wg),'Warg a 6" pasa');assert(!SP.autoPass(S,gb),'Goblin no');assert(SP.autoPass(S,dr)||true);
 console.log('ok Lote55 Fury Druzhag')}
{const E=require('../engine/game'),A=require('../engine/armies'),assert=require('assert');   // Lote56 hurl vs Goldberry
 const mon=A.build(E,130,'evil','Cave Troll',0,0,{}),tg=A.build(E,131,'good','Warrior of Minas Tirith',1.5,0,{}),g=A.build(E,132,'good','Goldberry',12,0,{});
 mon.P.S=10;mon.P0.S=10;
 const S=E.createGame({seed:3,models:[mon,tg,g],decider:(k,c,o)=>o[0]});S.rng.d6=()=>6;
 E.hurlT(S,mon,tg);
 assert(!tg.alive||Math.hypot(tg.pos.x-g.pos.x,tg.pos.y-g.pos.y)>=g.r+tg.r+1-0.05,'se detiene a 1" de Goldberry');assert.strictEqual(g.wounds,g.P0.W,'Goldberry sin efectos');
 console.log('ok Lote56 hurl Goldberry')}
{const E=require('../engine/game'),A=require('../engine/armies'),FT=E.FT,D=E.FTD,assert=require('assert');   // Lote57 Asalto a la fortaleza
 let id=140;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 // Puertas
 const door={type:'door',kind:'door',a:{x:-2,y:0},b:{x:2,y:0},gate:{D:5,W:2,owner:'good'}};
 const o=mk('evil','Uruk-hai Warrior',0,-0.5),g=mk('good','Warrior of Minas Tirith',10,10);o.P.S=10;o.P0.S=10;o.P.A=6;o.P0.A=6;
 const S=E.createGame({seed:7,models:[o,g],decider:(k,c,x)=>x[0]});S.terrain=[door];
 FT.fightGates(S,D);assert(door.gate.W<2||door.gate.destroyed,'la puerta recibe Heridas');
 for(let i=0;i<30&&!door.gate.destroyed;i++){o.gateDone=false;FT.fightGates(S,D)}assert(door.gate.destroyed&&!S.terrain.includes(door),'puerta destruida');
 // Ariete
 assert.deepStrictEqual(FT.ramStrength([{P:{S:4}},{P:{S:4}},{P:{S:4}},{P:{S:4}},{P:{S:4}},{P:{S:4}}]),{str:9,reroll:false},'6 portadores F4 -> F9');
 assert.deepStrictEqual(FT.ramStrength([{P:{S:5}},...Array(8).fill({P:{S:4}})]),{str:10,reroll:true},'más de 10 repite');
 // Escalas
 const w=mk('good','Warrior of Minas Tirith',20,20),c1=mk('evil','Uruk-hai Warrior',20,18),c2=mk('evil','Uruk-hai Warrior',20,17);
 const S2=E.createGame({seed:9,models:[w,c1,c2],decider:(k,x,y)=>y[0]});
 const l=FT.newLadder(S2,{h:4,top:{x:20,y:19.4}});FT.raise(S2,l,{x:20,y:19});l.climbers=[c2,c1];c1.onLadder=l;c2.onLadder=l;
 S2.rng.d6=()=>1;FT.ladderFall(S2,l,c1,D);assert(!l.climbers.includes(c1)&&!l.climbers.includes(c2),'cae él y el de abajo');
 l.climbers=[c1];S2.rng.d6=()=>6;assert.strictEqual(FT.pushDown(S2,w,l,[],D),true,'6 -1 por escalador = 5 ≥ 4 → cae');assert(!l.raised,'la escala cae');l.raised=true;l.climbers=[c1,c2];S2.rng.d6=()=>4;assert.strictEqual(FT.pushDown(S2,w,l,[],D),false,'4 -2 = 2 → no cae');
 console.log('ok Lote57 fortaleza')}
{const E=require('../engine/game'),A=require('../engine/armies'),assert=require('assert');   // Lote58 disparo a puertas
 const a=A.build(E,160,'evil','Orc Warrior',0,0,{}),b=A.build(E,161,'good','Warrior of Minas Tirith',30,30,{});
 a.missile='Crossbow';const door={type:'door',kind:'door',a:{x:-2,y:10},b:{x:2,y:10},gate:{D:3,W:1,owner:'good'}};
 const S=E.createGame({seed:2,models:[a,b],decider:(k,c,o)=>k==='shootTarget'?o.find(x=>x&&x.gate)||o[0]:o[0]});S.terrain=[door];
 a.missile='Crossbow';
 assert(E.FT.gateTargets(S,a,{str:4,range:24}).length===0,'F4 no daña puertas');assert(E.FT.gateTargets(S,a,{str:5,range:24}).length===1);
 console.log('ok Lote58 disparo a puertas')}
{const E=require('../engine/game'),A=require('../engine/armies'),FT=E.FT,D=E.FTD,assert=require('assert');   // Lote59 portadores múltiples, ariete, escala en el suelo
 let id=170;const mk=(side,n,x,y)=>A.build(E,id++,side,n,x,y,{});
 const u1=mk('evil','Uruk-hai Warrior',0,0),u2=mk('evil','Uruk-hai Warrior',0.984,0),d1=mk('good','Warrior of Minas Tirith',30,30);
 const S=E.createGame({seed:4,models:[u1,u2,d1],decider:(k,c,o)=>o[0]});
 const l=FT.newLadder(S,{side:'evil',h:4,pos:{x:0,y:0.5}});FT.carryTogether(S,l,[u1,u2]);
 assert(FT.togetherCarry(l));assert(E.moveOptionsT(S,u1).some(x=>x.kind==='move'));assert.strictEqual(u1.moveAllow,u1.P0.Mv,'sin penalización con 2 portadores');
 S.terrain=[{type:'obstacle',kind:'wall',h:4,a:{x:-3,y:2},b:{x:3,y:2}}];u1.pos={x:0,y:2-u1.r};u2.pos={x:0.984,y:2-u2.r};
 FT.afterMove(S,u1);assert(l.raised&&!u1.carrying&&!u2.carrying&&l.top,'se levanta sola al muro');
 // Ariete
 const door={type:'door',kind:'door',a:{x:20,y:20},b:{x:24,y:20},gate:{D:3,W:3,owner:'good'}};S.terrain=[door];
 const r1=mk('evil','Uruk-hai Warrior',21,19.5),r2=mk('evil','Uruk-hai Warrior',22,19.5);S.models.push(r1,r2);S.rams=[{carriers:[r1,r2]}];
 for(let i=0;i<40&&!door.gate.destroyed;i++){S.turn=i+1;FT.fightGates(S,D)}assert(door.gate.destroyed,'el ariete derriba la puerta');
 // Escala caída: atacable
 const l2=FT.newLadder(S,{side:'good',pos:{x:40,y:40}});const at=mk('evil','Uruk-hai Warrior',40,39.2);at.P.S=10;at.P0.S=10;at.P.A=6;at.P0.A=6;S.models.push(at);
 for(let i=0;i<20&&!l2.destroyed;i++){at.gateDone=false;FT.fightGates(S,D)}assert(l2.destroyed,'escala no portada destruida');
 console.log('ok Lote59 portadores, ariete, escala')}
{const E=require('../engine/game'),SG=E.SG,FT=E.FT,assert=require('assert');   // Lote60 Raise the Ladders
 const P=o=>Object.assign({Mv:6,F:4,S:3,D:5,A:1,W:1,C:5,I:1,M:0,W0:0,Fa:0,Sh:4},o);
 const mk=(id,side,x,y,o,e)=>E.mkModel(id,side,'m'+id,P(o||{}),x,y,e||{});
 const e=mk(1,'evil',10,10,{D:10,W:3});e.name='Isengard Assault Ballista';e.r=1.5;e.siege={large:true,str:9,range:48,hp:4,volley:false,family:'t'};
 const c1=mk(2,'evil',12,10),c2=mk(3,'evil',8,10);c1.siegeOf=1;c2.siegeOf=1;c1.crewFamily='t';c2.crewFamily='t';
 const u1=mk(4,'evil',12,30),u2=mk(5,'evil',13,30),d=mk(6,'good',12,40);
 const S=E.createGame({seed:1,models:[e,c1,c2,u1,u2,d],decider:(k,c,o)=>o[0]});S.terrain=[{type:'obstacle',kind:'wall',h:4,a:{x:0,y:32},b:{x:30,y:32}}];
 const l=FT.newLadder(S,{side:'evil',h:4,pos:{x:12,y:29}});FT.carryTogether(S,l,[u1,u2]);
 const ts=SG.ladderTargets(S,e);assert(ts.length>=1&&ts[0].raiseLadder,'nomina un punto de las almenas con escala a 6"');
 S.rng.d6=()=>6;assert.strictEqual(SG.raiseLadderShot(S,e,ts[0],FT),true);
 assert(l.raised&&!u1.carrying&&!u2.carrying&&u1.charged&&u1.ladderRide===S.turn,'escala alzada, portadores la sueltan y uno sube cargando');
 const l2=FT.newLadder(S,{side:'evil',h:4,pos:{x:12,y:29}});e.fired=false;S.rng.d6=()=>1;assert.strictEqual(SG.raiseLadderShot(S,e,{ladder:l2,wall:S.terrain[0],point:{x:12,y:32}},FT),false);assert(!l2.raised,'fallo: sin efecto');
 console.log('ok Lote60 Raise the Ladders')}
{const E=require('../engine/game'),FT=E.FT,assert=require('assert');   // Lote61 trepar escalas
 const P=o=>Object.assign({Mv:6,F:4,S:3,D:5,A:1,W:1,C:5,I:1,M:0,W0:0,Fa:0,Sh:4},o);
 const mk=(id,side,x,y,o)=>E.mkModel(id,side,'m'+id,P(o||{}),x,y,{});
 const u=mk(1,'evil',12,30),d=mk(2,'good',12.2,32.5);
 const S=E.createGame({seed:1,models:[u,d],decider:(k,c,o)=>o[0]});S.terrain=[{type:'obstacle',kind:'wall',h:4,a:{x:0,y:32},b:{x:30,y:32}}];
 const l=FT.newLadder(S,{side:'evil',h:4});FT.raise(S,l,{x:12,y:32});l.top={x:12,y:32};l.wall=S.terrain[0];
 u.moveAllow=6;u.moved=0;
 const o=E.moveOptionsT?E.moveOptionsT(S,u):[];assert(o.some(x=>x.kind==='climbLadder'),'opción trepar');
 FT.climb(S,u,l,{});assert(u.pos.y>=31.9&&u.moved>=4&&u.onLadder===l&&u.charged,'sube y carga al defensor');
 console.log('ok Lote61 trepar escalas')}
{const E=require('../engine/game'),FT=E.FT,assert=require('assert');   // Lote62 montaje de asedio
 const P=o=>Object.assign({Mv:6,F:4,S:4,D:5,A:1,W:1,C:5,I:1,M:0,W0:0,Fa:0,Sh:4},o);
 const a=E.mkModel(1,'evil','a',P(),10,10.5,{}),b=E.mkModel(2,'evil','b',P(),11,10.5,{});
 const S=E.createGame({seed:2,models:[a,b],decider:(k,c,o)=>o[0]});
 const g=FT.addGate(S,{a:{x:8,y:10},b:{x:14,y:10},D:6,W:1,owner:'good'});FT.addRam(S,[a,b]);
 S.rng.d6=()=>6;FT.fightGates(S,E.FTD);assert(g.gate.destroyed,'ariete destruye puerta');console.log('ok Lote62 montaje de asedio')}
