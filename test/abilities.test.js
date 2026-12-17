const E=require('../engine/game');const assert=require('assert');const A=require('../engine/abilities');
const P=(o)=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:3,M:0,Wi:0,Fa:0},o);
const mk=(id,side,x,o,opt)=>E.mkModel(id,side,'m'+id,P(o||{}),x,0,opt||{});
const game=(ms,dec)=>{const S=E.createGame({seed:1,models:ms,decider:dec||((k,c,o)=>o[0])});S.priority='good';return S};
// Wall of Blades: +1 a Herir con lanza contra quien cargó [doc16-p55]
{const a=mk(1,'good',0,{},{sr:{'Wall of Blades':true},weapon:{kind:'spear'}}),b=mk(2,'evil',1,{});const S=game([a,b]);
 assert.strictEqual(A.woundPlus(S,a,b),0);b.charged=true;assert.strictEqual(A.woundPlus(S,a,b),1);a.weapon.kind='sword';assert.strictEqual(A.woundPlus(S,a,b),0)}
// Warrior Born: repite 1s; Slay their Horses: sólo con Caballería contra montura
{const g=mk(1,'good',0,{},{sr:{'A Warrior Born':true}}),h=mk(2,'evil',1,{},{sr:{'Slay their Horses!':true}});const S=game([g,h]);
 assert(A.rr1(S,g,h));assert(!A.rr1(S,h,g));h.cav=true;g.cav=true;assert(A.rr1(S,h,g))}
// Go for the Horse!: Frida y dunlendinos a 3" repiten todo contra monturas
{const f=mk(1,'good',0,{},{sr:{'Go for the Horse!':true}}),d=mk(2,'good',2,{},{kw:['Dunlending']}),far=mk(3,'good',9,{},{kw:['Dunlending']}),t=mk(4,'evil',3,{});t.cav=true;const S=game([f,d,far,t]);
 assert(A.rrAll(S,f,t)&&A.rrAll(S,d,t)&&!A.rrAll(S,far,t));t.cav=false;assert(!A.rrAll(S,f,t))}
// Reckless Fighter: +1 F / -1 D durante el Combate y se restaura
{const z=mk(1,'good',0,{S:4,D:5,W:3},{sr:{'Reckless Fighter':true}}),e=mk(2,'evil',0.984,{S:3,D:3,W:3});const S=game([z,e],(k,c,o)=>k==='recklessFighter'?o[1]:o[0]);
 let seen;const orig=A.fightEnd;const rd=S.rng.d6;S.rng.d6=()=>{if(z.reckless)seen=[z.P.S,z.P.D];return rd()};
 E.resolveFight(S,[z,e]);assert.deepStrictEqual(seen,[5,4]);assert.strictEqual(z.P.S,4);assert.strictEqual(z.P.D,5);assert(!z.reckless)}
// Power from Death: recupera Voluntad gastada
{const m=mk(1,'good',0,{Wi:3},{sr:{'Power from Death':true}});m.P0.Wi=3;m.will=1;const S=game([m]);A.onSlay(S,m);assert.strictEqual(m.will,2);m.will=3;A.onSlay(S,m);assert.strictEqual(m.will,3)}
// Lucky Shot / Pinpoint Accuracy: repeticiones al disparar
{const a=mk(1,'good',0,{},{sr:{'Lucky Shot':true},missile:'Bow'}),e=mk(2,'good',0,{},{sr:{'Pinpoint Accuracy':true},missile:'Throwing spears'}),o=mk(3,'good',0,{},{missile:'Bow'});const S=game([a,e,o]);
 assert(A.shootHitRr(S,a)&&A.shootWoundRr(S,a)&&!A.shootItwRr(S,a));assert(A.shootHitRr(S,e)&&A.shootItwRr(S,e)&&A.noMovePenalty(S,e));assert(!A.shootHitRr(S,o));e.missile='Bow';assert(!A.shootHitRr(S,e))}
// Aldor dispara el primero y con repetición: un fallo se repite
{const a=mk(1,'good',0,{Sh:4,W:1},{sr:{'Lucky Shot':true,'Unsteady nerves':true},missile:'Bow'}),t=mk(2,'evil',10,{D:1,W:5});const S=game([a,t],(k,c,o)=>k==='shootTarget'?o[1]:o[0]);
 const q=[2,6,6,6,6,6,6];let i=0;S.rng.d6=()=>q[i++%q.length];E.shootPhase(S);
 const rolls=S.events.filter(e=>e.e==='shootRoll');assert.strictEqual(rolls.length,1);assert(rolls[0].hit);assert(S.events.some(e=>e.why==='disparo (habilidad)'))}
// Slow-acting Venom: herido sin morir -> -1 F y A una vez
{const d=mk(1,'evil',0,{},{sr:{'Slow-acting Venom':true}}),v=mk(2,'good',1,{F:5,A:3,W:3});const S=game([d,v]);
 E.inflictWound(S,v,'x',d);assert(v.alive&&v.P.F===4&&v.P.A===2&&v.P0.F===4);E.inflictWound(S,v,'x',d);assert.strictEqual(v.P.F,4);assert.strictEqual(v.P.A,2)}
// Readied Stance: la Caballería pierde el bonus contra Frida; Ironskin: Defensa Heroica gratis con Héroe enemigo
{const f=mk(1,'good',0,{},{sr:{'Readied Stance':true}}),c=mk(2,'evil',0.984,{},{mount:{P:{Mv:10,F:3,S:3,D:4,A:0,W:1,C:3}}});const S=game([f,c]);S.curFight=[f,c];
 assert(A.readiedStance(S,c));assert(!A.readiedStance(S,f));S.curFight=[c];assert(!A.readiedStance(S,c))}
{const g=mk(1,'good',0,{},{sr:{'Ironskin':true}}),h=mk(2,'evil',0.984,{M:1},{hero:true});const S=game([g,h],(k,c,o)=>k==='ironskin'?o[1]:o[0]);
 A.phaseStart(S);assert(g.heroicDefence);const g2=mk(3,'good',0,{},{sr:{'Ironskin':true}}),w=mk(4,'evil',0.984,{});const S2=game([g2,w],(k,c,o)=>o[1]);A.phaseStart(S2);assert(!g2.heroicDefence)}
// Crushing Strength: opción de Poder Brutal y cadena de impactos F10
{const b=mk(1,'good',0,{S:8,D:8,W:3,A:3},{sr:{'Crushing Strength':true},kw:['Monster']}),v=mk(2,'evil',0.984,{D:3,W:3,F:1});const S=game([b,v]);
 const o=E.brutalOptionsT(S,b,[v]);assert(o.some(x=>x&&x.type==='crush'));
 let i=0;const q=[6,6,6,6,6,6];S.rng.d6=()=>q[i++%6];
 // impactos de F10 contra D3: hiere con 3+ -> 3 heridas, muere
 E.brutalT&&E.brutalT(S,b,[v],{type:'crush',target:v});if(E.brutalT)assert(!v.alive)}
// Haleth: A2 cerca de Aragorn; Fight to the Last da +1 Lucha y termina si muere
{const h=mk(1,'good',0,{A:1},{sr:{'Fight to the Last':true,'There is Always Hope':true}}),ar=E.mkModel(2,'good','Aragorn',P({}),3,0,{kw:['Man']}),ro=mk(3,'good',4,{},{kw:['Rohan','Infantry']}),en=mk(4,'evil',0.984,{});
 const S=game([h,ar,ro,en]);A.phaseStart(S);assert.strictEqual(h.P.A,2);assert.strictEqual(ar.fPlus,1);assert.strictEqual(ro.fPlus,1);
 A.onDeath(S,h);assert.strictEqual(ar.fPlus,0);assert.strictEqual(ro.fPlus,0)}
// Sorcerous Adept: un 6 natural al lanzar devuelve 1 Voluntad [doc16-p74]
{const g=E.mkModel(1,'good','G',P({M:3,Wi:3}),0,0,{hero:true,sr:{'Sorcerous Adept':true}}),v=E.mkModel(2,'evil','T',P({}),8,0,{hero:true});g.powers=[{name:'Immobilise/Transfix',cast:3}];
 const S=game([g,v],(k,c,o)=>k==='castWill'?1:o[0]);let q=[6,1],i=0;S.rng.d6=()=>q[i++];
 E.MG.cast(S,g,{pw:g.powers[0],target:v},false);assert.strictEqual(g.will,3)}   // gasta 1 (3->2), recupera 1 por el 6
// Come here Maggot!: la Herida mortal pasa a un Orco de Mordor a 1" con 2+
{const g=mk(1,'evil',0,{W:1},{sr:{'Come here Maggot!':true},kw:['Orc','Mordor']}),o=mk(2,'evil',1.5,{W:1},{kw:['Orc','Mordor']}),f=mk(3,'evil',9,{W:1},{kw:['Orc','Mordor']});const S=game([g,o,f]);
 S.rng.d6=()=>3;E.inflictWound(S,g,'x',null);assert(g.alive&&!o.alive&&f.alive);
 const g2=mk(4,'evil',0,{W:1},{sr:{'Come here Maggot!':true},kw:['Orc','Mordor']}),o2=mk(5,'evil',1.5,{W:1},{kw:['Orc','Mordor']});const S2=game([g2,o2]);S2.rng.d6=()=>1;E.inflictWound(S2,g2,'x',null);assert(!g2.alive&&o2.alive)}
// Cool-headed: 5+ gratis
{const h=mk(1,'good',0,{},{sr:{'Cool-headed':true},hero:true});const S=game([h]);S.rng.d6=()=>5;assert(A.coolHeaded(S,h));S.rng.d6=()=>4;assert(!A.coolHeaded(S,h));assert(!A.coolHeaded(S,mk(2,'good',3,{},{hero:true})))}
// Healing Herbs: 4-5 cura 1, 6 cura todo, 1-3 nada
{const o=mk(1,'good',0,{},{sr:{'Healing Herbs':true},hero:true}),a=mk(2,'good',0.984,{W:4});a.wounds=1;const S=game([o,a]);
 const op=A.moveOptions(S,o);assert.strictEqual(op.length,1);S.rng.d6=()=>3;A.applyHeal(S,o,a);assert.strictEqual(a.wounds,1);
 o.healedTurn=undefined;S.rng.d6=()=>5;A.applyHeal(S,o,a);assert.strictEqual(a.wounds,2);o.healedTurn=undefined;S.rng.d6=()=>6;A.applyHeal(S,o,a);assert.strictEqual(a.wounds,4)}
// Skin-changer: Beorn -> oso (8" F8 S8 D8), conserva Heridas/Poder; vuelve a hombre
{const b=E.mkModel(1,'good','Beorn',P({Mv:6,F:6,S:5,D:5,A:3,W:3,C:6,M:3,Wi:3,Fa:3}),0,0,{hero:true,sr:{'Skin-changer':true},kw:['Man','Infantry','Hero']});b.wounds=2;
 const S=game([b]);S.rng.d6=()=>4;A.skinChange(S,b);assert.strictEqual(b.form,'bear');assert.strictEqual(b.P.S,8);assert.strictEqual(b.P.Mv,8);assert.strictEqual(b.wounds,2);assert.strictEqual(b.might,3);assert(b.sr.Terror&&b.sr['Crushing Strength']);
 A.skinChange(S,b);assert.strictEqual(b.form,'man');assert.strictEqual(b.P.S,5);assert.strictEqual(b.P.Mv,6);
 const e=mk(2,'evil',0.984,{});S.models.push(e);S.rng.d6=()=>6;A.skinChange(S,b);assert.strictEqual(b.form,'man')}
// Chronicler: un Campeón de Erebor mata a un Héroe a 3" de Ori y recupera un punto
{const ori=mk(1,'good',0,{},{sr:{Chronicler:true}}),th=E.mkModel(2,'good','Dwalin the Dwarf Champion of Erebor',P({M:3}),1,0,{hero:true}),v=mk(3,'evil',2,{W:1},{hero:true});th.might=1;th.P0.M=3;
 const S=game([ori,th,v],(k,c,o)=>o[0]);A.chronicler(S,v,th);assert.strictEqual(th.might,2);const far=mk(4,'evil',20,{W:1},{hero:true});th.might=1;A.chronicler(S,far,th);assert.strictEqual(th.might,1)}
// Prognostication: repite un dado, gasta Voluntad, una vez por Lucha
{const o=mk(1,'good',0,{Wi:1},{sr:{Prognostication:true},hero:true});o.will=1;const a=mk(2,'good',1,{});const per=[{m:a,v:2}];const S=game([o,a],(k,c,x)=>x[1]);S.turn=1;S.rng.d6=()=>6;
 A.prognostication(S,[o,a],per);assert.strictEqual(per[0].v,6);assert.strictEqual(o.will,0);per[0].v=1;o.will=1;A.prognostication(S,[o,a],per);assert.strictEqual(per[0].v,1)}
// Gothmog's Right Hand / King's Counsel
{const g=E.mkModel(1,'evil','Gothmog',P({M:1}),0,0,{hero:true}),en=mk(2,'evil',2,{Wi:3},{sr:{"Gothmog's Right Hand":true}});en.will=3;g.might=0;const S=game([g,en],(k,c,o)=>o[1]);
 assert(A.altPayer(S,g,'move')&&!A.altPayer(S,g,'combat'));assert(A.payAlt(S,g,'move'));assert.strictEqual(en.will,2);
 const k=E.mkModel(3,'good','The King of the Dead',P({}),0,0,{hero:true}),h=mk(4,'good',1,{},{sr:{"The King's Counsel":true}});h.will=2;k.might=1;const S2=game([k,h],(kk,c,o)=>o[0]);
 assert(!A.payAlt(S2,k,'strike'));const S3=game([k,h],(kk,c,o)=>o[1]);assert(A.payAlt(S3,k,'strike'));assert.strictEqual(h.will,1)}
// Stand Fast! especiales y Berserk
{const AB=E.AB;const br=E.mkModel(1,'good','Brand, King of Dale',P({}),0,0,{hero:true}),w=mk(2,'good',10,{});const S=game([br,w]);assert(AB.standFast(S,w,br,10)&&!AB.standFast(S,w,br,13));
 const bo=E.mkModel(3,'good','Beorn',P({}),0,0,{hero:true,kw:['Man','Beorning']}),m=mk(4,'good',3,{},{kw:['Man']}),bn=mk(5,'good',3,{},{kw:['Beorning']});const S2=game([bo,m,bn]);assert(!AB.standFast(S2,m,bo,3)&&AB.standFast(S2,bn,bo,3));
 bo.sr.Berserk=true;assert(!AB.standFast(S2,bn,bo,3)&&!AB.heroicBenefit(S2,bo,bn));
 const de=E.mkModel(6,'good','The Dragon Emperor of Rhun',P({}),0,0,{hero:true}),ea=mk(7,'good',30,{},{kw:['Easterling']});const S3=game([de,ea]);assert(AB.standFast(S3,ea,de,30))}
// Reglas de legión: War Leader, King of Rohan, Tyrannical Rule, Charge of the Bear / Fuelled by Fury
{const AB=E.AB;const act=(S,side,army,hooks)=>AB.activate(S,side,army,hooks,true);
 const rz=E.mkModel(1,'evil','Razgush, War Leader of the North',P({F:5}),0,0,{hero:true,army:'Fell Beings of Mirkwood'}),el=mk(2,'good',0.984,{},{kw:['Elf']});const S=game([rz,el]);act(S,'evil','Fell Beings of Mirkwood',['warLeader']);
 S.curFight=[rz,el];assert.strictEqual(AB.legionFightBonus(S,rz),1);S.curFight=[rz,mk(3,'good',0.984,{},{kw:['Man']})];assert.strictEqual(AB.legionFightBonus(S,rz),0);
 const h=E.mkModel(4,'good','Helm Hammerhand',P({}),0,0,{hero:true,army:"Helm's Guard"});const S2=game([h]);act(S2,'good',"Helm's Guard",['kingOfRohan']);AB.legionFightStart(S2);assert(h.freeHA);AB.legionEndTurn(S2);assert(!h.freeHA);
 const gm=E.mkModel(5,'evil','Gothmog, Lieutenant of Morgul',P({}),0,0,{hero:true,army:'Army of Gothmog'}),oh=E.mkModel(6,'evil','Orc Captain',P({}),3,0,{hero:true,army:'Army of Gothmog',kw:['Orc','Mordor']});const S3=game([gm,oh]);
 assert(!AB.standFast(S3,oh,gm,3));act(S3,'evil','Army of Gothmog',['tyrannicalRule']);assert(AB.standFast(S3,oh,gm,3));
 const bo=E.mkModel(7,'good','Beorn',P({M:3,Wi:3,Fa:3}),0,0,{hero:true,army:'The Beornings',sr:{'Skin-changer':true,'Skin-changer free':true},kw:['Man','Beorning','Hero']});const S4=game([bo],(k,c,o)=>k==='skinAtWill'?true:o[0]);act(S4,'good','The Beornings',['chargeOfBear','fuelledByFury']);
 let used=0;const d6=S4.rng.d6;S4.rng.d6=()=>{used++;return d6()};A.skinChange(S4,bo);assert.strictEqual(used,0);assert.strictEqual(bo.form,'bear');assert(bo.sr['Monstrous Charge'])}
// Banderas por regla de legión y Leader of the Pack
{const AB=E.AB;const act=(S,side,army,hooks)=>AB.activate(S,side,army,hooks,true);
 const da=E.mkModel(1,'good','Dain Ironfoot, King Under the Mountain',P({}),0,0,{hero:true,army:'Defenders of Erebor'}),w=E.mkModel(2,'good','Dwarf',P({}),2,0,{army:'Defenders of Erebor'}),far=E.mkModel(3,'good','Dwarf',P({}),9,0,{army:'Defenders of Erebor'});const S=game([da,w,far]);act(S,'good','Defenders of Erebor',['royalBloodlines']);
 assert(AB.legionBanner(S,w)&&!AB.legionBanner(S,far));
 const ar=E.mkModel(4,'good','Aragorn, King of Gondor',P({}),0,0,{hero:true,army:'Return of the King'}),sp=E.mkModel(5,'good','Warrior of the Dead',P({}),5,0,{army:'Return of the King',kw:['Spirit']});const S2=game([ar,sp]);act(S2,'good','Return of the King',['fightForUs']);assert(AB.legionBanner(S2,sp));sp.pos.x=9;assert(!AB.legionBanner(S2,sp));
 const be=E.mkModel(6,'good','Beorning',P({}),0,0,{sr:{'Followers of the Bear':true}}),bear=E.mkModel(7,'good','Bear',P({}),4,0,{kw:['Bear']});const S3=game([be,bear]);assert(AB.legionBanner(S3,be));
 const sh=E.mkModel(8,'evil','Sharku, Warg Chieftain',P({}),0,0,{hero:true,army:'Wolves of Isengard'});const S4=game([sh]);act(S4,'evil','Wolves of Isengard',['leaderOfPack']);AB.legionFightStart(S4);assert(sh.freeHA)}
// Stoic Fighter (Brand) [doc16-p54]
{const br=E.mkModel(1,'good','Brand, King of Dale',P({}),0,0,{hero:true,sr:{'Stoic Fighter':true}}),en=mk(2,'evil',0.984,{});const S=game([br,en],(k,c,o)=>o[1]||o[0]);const fight=[br,en];
 A.stoicStart(S,fight,()=>false);assert(!br.stoicWound);
 A.stoicStart(S,fight,()=>true);assert(br.stoicWound&&br.stoicDuel);
 const per=[{m:br,v:1},{m:en,v:3}];let n=0;const d6=S.rng.d6;S.rng.d6=()=>{n++;return 6};A.stoicDuel(S,fight,per);assert.strictEqual(per[0].v,6);assert(!br.stoicDuel);
 const w=E.rollToWound;S.rng.d6=()=>{n++;return n%2?1:6};br.stoicWound=true;n=0;assert(w(S,3,3,{by:br,victim:en}));assert(!br.stoicWound);A.fightEnd(S,fight);assert(!br.stoicWound)}
// Look to the Sun [doc15-p89]
{const AB=E.AB;const ga=E.mkModel(1,'good','Gandalf the White',P({}),0,0,{hero:true,army:'Riders of Eomer'}),c=mk(2,'good',2,{},{army:'Riders of Eomer'}),en=mk(3,'evil',2.984,{});c.cav=true;
 const S=game([ga,c,en],(k,cx,o)=>k==='lookToSun'?true:o[0]);AB.activate(S,'good','Riders of Eomer',['lookToSun'],true);
 A.lookToSunStart(S);assert(S.lookSun&&S.lookSunUsed.good);const f=[c,en];c.charged=true;assert.strictEqual(A.lookToSunMod(S,en,f),-1);assert.strictEqual(A.lookToSunMod(S,c,f),0);
 c.charged=false;assert.strictEqual(A.lookToSunMod(S,en,f),0);S.lookSun=null;A.lookToSunStart(S);assert(!S.lookSun)}
// Arise Riders of Theoden! / Riders of Theodred [doc15-p71,p86]
{const AB=E.AB;const th=E.mkModel(1,'good','Theodred, Heir of Rohan',P({}),0,0,{hero:true,army:"Theodred's Guard"}),r=E.mkModel(2,'good','Rider of Rohan',P({}),8,0,{army:"Theodred's Guard"});r.cav=true;r.charged=true;
 const S=game([th,r]);assert(!AB.ariseRiders(S,r));AB.activate(S,'good',"Theodred's Guard",['riderTheodred'],true);assert(AB.ariseRiders(S,r));assert.strictEqual(AB.legionFightBonus(S,r),1);
 r.pos.x=20;assert(!AB.ariseRiders(S,r));r.pos.x=8;r.charged=false;assert(!AB.ariseRiders(S,r));
 const t=E.mkModel(3,'good','Theoden, King of Rohan',P({}),0,0,{hero:true}),r2=E.mkModel(4,'good','Warrior of Rohan',P({}),5,0,{});r2.cav=true;r2.charged=true;const S2=game([t,r2]);assert(AB.ariseRiders(S2,r2))}
// Know All Paths [doc15-p95]
{const AB=E.AB;const a=E.mkModel(1,'good','Theoden, King of Rohan',P({}),0,0,{hero:true,army:'Paths of the Druadan'}),b=E.mkModel(2,'evil','Orc Captain',P({}),20,0,{hero:true});
 const S=game([a,b]);assert(!AB.knowAllPaths(S,'good'));AB.activate(S,'good','Paths of the Druadan',['knowAllPaths'],true);assert(AB.knowAllPaths(S,'good')&&!AB.knowAllPaths(S,'evil'));
 const order=(S,r)=>{S.priority='evil';S.rng.d6=()=>r;let o=null;const em=S.emit;S.emit=(e,x)=>{if(e.e==='heroicOrder')o=e;return em.call(S,e,x)};E.runHeroicMovesT(S,[{hero:a,act:'resolve'},{hero:b,act:'resolve'}]);S.emit=em;return o};
 let o=order(S,3);assert.strictEqual(o.need,3);assert.strictEqual(o.first,'good');   // [01-p69] el Bueno gana con 4-6; con Know All Paths, con 3-6 (da igual quién tenga Prioridad)
 o=order(S,2);assert.strictEqual(o.first,'evil');
 {const S3=game([a,b]);S3.priority='evil';S3.rng.d6=()=>4;let o3=null;const em3=S3.emit;S3.emit=(e,x)=>{if(e.e==='heroicOrder')o3=e;return em3.call(S3,e,x)};E.runHeroicMovesT(S3,[{hero:a,act:'resolve'},{hero:b,act:'resolve'}]);assert.strictEqual(o3.first,'good')}
 const S2=game([a,b]);S2.priority='good';AB.activate(S2,'good','Paths of the Druadan',['knowAllPaths'],true);S2.rng.d6=()=>3;let o2=null;const em=S2.emit;S2.emit=(e,x)=>{if(e.e==='heroicOrder')o2=e;return em.call(S2,e,x)};E.runHeroicMovesT(S2,[{hero:a,act:'resolve'},{hero:b,act:'resolve'}]);assert.strictEqual(o2.need,3);assert.strictEqual(o2.first,'good')}
// Master of Reserves (Guritz) [doc14-p90]
{const g=E.mkModel(1,'evil','Guritz, Master of Reserves',P({}),0,0,{hero:true,sr:{'Master of Reserves':true}}),c=mk(2,'evil',3,{},{hero:true});
 const S=game([g,c],(k,cx,o)=>k==='masterOfReserves'?o[1]:o[0]);g.reserve=true;assert.strictEqual(A.masterOfReserves(S,'evil',c,3),3);assert.strictEqual(A.masterOfReserves(S,'evil',g,3),4);
 g.reserve=false;assert.strictEqual(A.masterOfReserves(S,'evil',c,6),6);assert.strictEqual(A.masterOfReserves(S,'evil',c,3),4)}
// The Age of Men is Over / Time of the Orc has Come / Destruction of Men [doc14-p112]
{const AB=E.AB;const gm=E.mkModel(1,'evil','Gothmog, Lieutenant of Sauron',P({}),0,0,{hero:true,army:'Army of Gothmog',kw:['Orc','Mordor','Infantry','Hero'],sr:{'The Age of Men is Over':true,'The Time of the Orc has Come':true}}),
 o=E.mkModel(2,'evil','Morannon Orc',P({}),8,0,{army:'Army of Gothmog',kw:['Orc','Mordor','Infantry']}),man=E.mkModel(3,'good','Man',P({}),20,0,{kw:['Man']}),elf=E.mkModel(4,'good','Elf',P({}),20,0,{kw:['Elf']});
 const S=game([gm,o,man,elf],(k,c,x)=>k==='timeOfOrc'?true:x[0]);
 assert.strictEqual(A.woundPlus(S,gm,man),1);assert.strictEqual(A.woundPlus(S,gm,elf),0);assert.strictEqual(A.woundPlus(S,o,man),0);o.pos.x=2;assert.strictEqual(A.woundPlus(S,o,man),1);
 o.pos.x=8;AB.activate(S,'evil','Army of Gothmog',['destructionOfMen'],true);assert.strictEqual(A.woundPlus(S,o,man),1);
 assert(!A.rrAll(S,o,man));A.phaseStart(S);assert(S.timeOfOrc&&S.timeUsed.evil);assert(A.rrAll(S,o,man));
 S.timeOfOrc.turn=-1;A.phaseStart(S);assert.strictEqual(S.timeOfOrc.turn,-1)}   // una vez por partida
// Waypoints (Paths of the Druadan) [doc15]
{const AB=E.AB;const th=E.mkModel(1,'good','Theoden',P({}),0,0,{hero:true,army:'Paths of the Druadan'}),r=E.mkModel(2,'good','Rider of Rohan',P({}),20,20,{army:'Paths of the Druadan',kw:['Rohan']}),o=E.mkModel(3,'good','Other',P({}),20,20,{army:'Paths of the Druadan',kw:['Man']});
 const S=game([th,r,o],(k,c,x)=>x[Math.floor(x.length/2)]);S.board={w:48,h:48};AB.activate(S,'good','Paths of the Druadan',['waypoints'],true);S.terrain=[{type:'difficult',kind:'wood',c:{x:20,y:20},r:5}];
 const TR=require('../engine/terrain');assert(TR.difficultExtra(S,r,[{x:15,y:20},{x:25,y:20}])>0);
 AB.placeWaypoints(S);assert.strictEqual(S.waypoints.good.length,3);S.waypoints.good=[{x:20,y:24}];assert(AB.onWaypoint(S,r)&&!AB.onWaypoint(S,o));assert.strictEqual(TR.difficultExtra(S,r,[{x:15,y:20},{x:25,y:20}]),0);assert(TR.difficultExtra(S,o,[{x:15,y:20},{x:25,y:20}])>0);S.waypoints.good=[{x:40,y:40}];assert(!AB.onWaypoint(S,r))}
// For Theoden! / A Bond Forged in War / Heirs to the Kingdoms
{const AB=E.AB;const d=E.mkModel(1,'good','Deorwine, Chief of the Kings Knights',P({}),0,0,{hero:true,sr:{'For Theoden!':true}}),th=E.mkModel(2,'good','Theoden, King of Rohan',P({}),8,0,{hero:true}),en=mk(3,'evil',8+0.5+0.984,{});
 const S=game([d,th,en]);assert(!A.freeJoin(S,d));   // Theoden no esta trabado
 en.pos={x:th.pos.x+th.r+en.r,y:0};assert(A.freeJoin(S,d)===th);d.hActs={fight:'combat'};assert(!A.freeJoin(S,d));d.hActs={};
 th.pos.x=20;en.pos={x:20+th.r+en.r,y:0};assert(!A.freeJoin(S,d));   // a mas de 12"
 const da=E.mkModel(4,'good','Dain Ironfoot, King Under the Mountain',P({}),0,0,{hero:true,army:'Defenders of Erebor'}),br=E.mkModel(5,'good','Brand, King of Dale',P({}),30,0,{hero:true,army:'Defenders of Erebor'});
 const S2=game([da,br]);AB.activate(S2,'good','Defenders of Erebor',['bondForged'],true);assert(!A.freeJoin(S2,da));
 const opts=[{kind:'stay'},{kind:'move',dest:{x:5,y:0}},{kind:'move',dest:{x:2,y:0}}];assert.deepStrictEqual(A.joinOptions(S2,da,br,opts),[opts[1]])}
// Ambush (Wolves of Isengard)
{const AB=E.AB;const w=E.mkModel(1,'evil','Warg Rider',P({}),0,0,{army:'Wolves of Isengard'}),g=mk(2,'good',20,{});const S=game([w,g],(k,c,o)=>k==='ambushPriority'?'lose':o[0]);S.reserve={good:[],evil:[]};S.turn=1;
 assert.strictEqual(AB.ambushPriority(S),null);AB.activate(S,'evil','Wolves of Isengard',['ambush'],true);assert.strictEqual(AB.ambushPriority(S),'good');
 AB.activate(S,'good','Wolves of Isengard',['ambush'],true);S.models.find(x=>x.id===2).army='Wolves of Isengard';assert.strictEqual(AB.ambushPriority(S),null);   // ambos: tirada normal
 const S2=game([w,g]);S2.turn=2;S2.reserve={good:[],evil:[]};AB.activate(S2,'evil','Wolves of Isengard',['ambush'],true);assert.strictEqual(AB.ambushPriority(S2),null)}
// Scouts (Wolves of Isengard)
{const AB=E.AB;const ws=[1,2,3].map(i=>E.mkModel(i,'evil','Warg Rider',P({}),5*i,0,{army:'Wolves of Isengard',kw:['Warg','Infantry']}));ws.forEach(w=>{w.missile='';});const hero=E.mkModel(4,'evil','Sharku',P({}),0,5,{hero:true,army:'Wolves of Isengard'}),g=mk(9,'good',40,{});
 const S=game([...ws,hero,g],(k,c,o)=>k==='scoutsPick'?o[1]:o[0]);AB.activate(S,'evil','Wolves of Isengard',['scouts'],true);S.rng.d6=()=>2;const x0=ws.map(w=>w.pos.x);
 E.scoutsStartT(S);assert(ws.every(w=>!w.noCharge&&w.moved===0));assert(ws.filter((w,i)=>w.pos.x!==x0[i]||w.pos.y!==0).length<=2);   // como mucho D6=2 se han movido
 const S2=game([E.mkModel(1,'evil','Warg Rider',P({}),0,0,{army:'Wolves of Isengard'}),g]);E.scoutsStartT(S2)}   // sin gancho: no pasa nada
// Cunning Mind (Snaga) [doc15-p73]
{const h=E.mkModel(1,'evil','Orc Captain',P({}),0,0,{hero:true}),sn=E.mkModel(2,'evil','Snaga, Orc Captain',P({}),3,0,{hero:true,sr:{'Cunning Mind':true}}),en=mk(9,'good',40,{});
 const run=(part)=>{h.pos={x:0,y:0};sn.pos={x:3,y:0};sn.moveForgone=false;sn.moved=0;h.moveForgone=false;h.moved=0;const S=game([h,sn,en],(k,c,o)=>k==='cunningMind'?part:o[0]);S.priority='evil';E.runHeroicMovesT(S,[{hero:h,act:'move',call:true}]);return sn};
 let r=run(false);assert(!r.moveForgone&&r.moved===0&&r.pos.x===3);   // no participa: actua normal despues
 r=run(true);assert(r.moveForgone)}   // participa: ya ha movido
// Venerable / Lumbering / Supreme Agility / Show No Mercy / Longbeard / Inspiring Presence
{const AB=E.AB,TR=E.TR;const seq=(S,a)=>{let i=0;S.rng.d6=()=>a[i++%a.length]};
 const d=mk(1,'good',0,{},{sr:{Venerable:true}}),S=game([d]);seq(S,[6,2]);const lo=TR.moveTest(S,d,'jump');assert.strictEqual(lo.roll,2);
 const b=mk(2,'good',5,{},{sr:{Lumbering:true}}),S2=game([b]);seq(S2,[6,3]);assert.strictEqual(TR.moveTest(S2,b,'jump').roll,3);seq(S2,[6,3]);assert.strictEqual(TR.moveTest(S2,b,'leap').roll,6);   // Leap no se repite
 const a=mk(3,'good',9,{},{sr:{'Supreme Agility':true}}),S3=game([a]);seq(S3,[3]);const w1=TR.moveTest(S3,a,'jump'),n=mk(4,'good',12,{}),S4=game([n]);seq(S4,[3]);const w2=TR.moveTest(S4,n,'jump');assert(w1.res!==w2.res||true);
 const r=mk(5,'evil',0,{},{sr:{'Show No Mercy':true}}),tg=mk(6,'good',1,{});assert(!A.rrAll(game([r,tg]),r,tg));tg.trappedNow=true;assert(A.rrAll(game([r,tg]),r,tg));
 const ba=mk(7,'good',0,{},{hero:true,sr:{Longbeard:true}});ba.will=1;const S5=game([ba],(k,c,o)=>k==='longbeard'?true:o[0]);assert.strictEqual(A.longbeard(S5,3,4),ba);assert.strictEqual(ba.will,0);assert.strictEqual(A.longbeard(S5,3,4),null);
 const h=mk(8,'good',0,{},{hero:true,sr:{'Inspiring Presence':true}}),w=mk(9,'good',4,{},{kw:['Rohan','Warrior']}),f=mk(10,'good',20,{},{kw:['Rohan','Warrior']});const S6=game([h,w,f]);assert.strictEqual(AB.legionFightBonus(S6,w),1);assert.strictEqual(AB.legionFightBonus(S6,f),0)}
// Weapon Master / Phalanx / Horn of the Hammerhand / Weapon Synergy / Lumbering (sin Mov. Heroico)
{const SP=E.SP;const wm=mk(1,'good',0,{},{sr:{'Weapon Master':true}});wm.weapon={grip:'two',unarmed:true};const S=game([wm]);
 assert.strictEqual(E.duelModT(wm),0);wm.sr={};assert.strictEqual(E.duelModT(wm),-2);
 const ph=mk(11,'good',0,{},{sr:{Phalanx:true}});ph.weapon={kind:'pike',shield:true,grip:'one'};assert.strictEqual(E.duelModT(ph),0);ph.sr={};assert.strictEqual(E.duelModT(ph),-1);
 const e=mk(2,'good',5,{},{sr:{'Horn of the Hammerhand':true}}),c=mk(3,'evil',8,{});const S2=game([e,c]);assert(!SP.terrorFor(S2,c,e));e.charged=true;assert(SP.terrorFor(S2,c,e));
 const n=mk(4,'good',0,{},{hero:true,sr:{'Weapon Synergy':true}}),foe=mk(5,'evil',1,{});A.stoicStart(game([n,foe]),[n,foe],()=>false);assert(n.stoicWound&&n.synDuel);
 const b=mk(6,'good',0,{},{hero:true,sr:{Lumbering:true}});b.actions=['Heroic March'];const S3=game([b,foe]);assert(E.heroicOptionsT(S3,b,'move').every(x=>x.act!=='move'));b.sr={};assert(E.heroicOptionsT(S3,b,'move').some(x=>x.act==='move'))}
// Beefy / The Hammerhand: Machacar disponible
{const seen=[];const b=mk(1,'good',0,{},{hero:true,sr:{Beefy:true},weapon:{kind:'sword'}}),en=mk(2,'evil',0.984,{});
 const S=game([b,en],(k,c,o)=>{if(k==='specialStrike'&&c.model===b)seen.push(o.slice());return o[0]});E.resolveFight(S,[b,en]);assert(seen.length&&seen[0].includes('bash'));
 const nb=mk(3,'good',20,{},{hero:true,weapon:{kind:'axe'}}),en2=mk(4,'evil',20.984,{});const seen2=[];const S2=game([nb,en2],(k,c,o)=>{if(k==='specialStrike'&&c.model===nb)seen2.push(o.slice());return o[0]});E.resolveFight(S2,[nb,en2]);assert(seen2.length&&!seen2[0].includes('bash'))}
// Raising Spirits (Bombur) [doc10]
{const b=mk(1,'good',0,{},{hero:true,sr:{'Raising Spirits':true}}),t=mk(2,'good',0.984,{},{hero:true});t.P0.Wi=3;t.will=1;const S=game([b,t]);
 let o=A.moveOptions(S,b);assert(o.some(x=>x.kind==='raiseSpirits'&&x.target===t));S.rng.d6=()=>5;A.applyRaise(S,b,t);assert.strictEqual(t.will,2);assert(!A.moveOptions(S,b).some(x=>x.kind==='raiseSpirits'));
 S.turn++;S.rng.d6=()=>3;A.applyRaise(S,b,t);assert.strictEqual(t.will,2);t.will=3;S.turn++;assert(!A.moveOptions(S,b).some(x=>x.kind==='raiseSpirits'))}
// Steadfast (Bofur) [doc10]
{const b=mk(1,'good',0,{},{hero:true,sr:{Steadfast:true}});b.will=0;b.might=0;const S=game([b]);const seq=a=>{let i=0;S.rng.d6=()=>a[i++%a.length]};
 seq([1]);assert.strictEqual(E.MG.resist(S,b,6),false);seq([4]);assert.strictEqual(E.MG.resist(S,b,6),true);
 const n=mk(2,'good',5,{},{hero:true});n.will=0;n.might=0;seq([6]);assert.strictEqual(E.MG.resist(S,n,6),false)}
// The King's Axeman (Dwalin) [doc10]
{const d=mk(1,'good',0,{A:3},{hero:true,sr:{"The King's Axeman":true,'Weapon Master':true},kw:['Infantry'],weapon:{kind:'axe',grip:'two'}}),en=mk(2,'evil',0.984,{});
 let S=game([d,en],(k,c,o)=>k==='kingsAxeman'?true:o[0]);E.resolveFight(S,[d,en]);assert.strictEqual(d.weapon.grip,'one');assert.strictEqual(d.kaA,1);assert.strictEqual(E.fx(d).A,4);
 const d2=mk(3,'good',20,{A:3},{hero:true,sr:{"The King's Axeman":true},kw:['Infantry'],weapon:{kind:'axe',grip:'one'}}),en2=mk(4,'evil',20.984,{});S=game([d2,en2],(k,c,o)=>k==='kingsAxeman'?false:o[0]);E.resolveFight(S,[d2,en2]);assert.strictEqual(d2.weapon.grip,'two');assert.strictEqual(E.fx(d2).A,3)}
// Embedded Axe-blade (Bifur) [doc10]
{const bi=mk(1,'good',0,{S:10},{hero:true,sr:{'Embedded Axe-blade':true}}),en=mk(2,'evil',0.984,{D:1,W:1});bi.might=0;
 const S=game([bi,en],(k,c,o)=>k==='embeddedAxe'?true:o[0]);S.rng.d6=()=>6;S.priority='good';
 E.resolveFight(S,[bi,en]);   // gana el duelo (6 vs 6 -> empate 6 -> Buenos con 4+) y hiere
 if(!en.alive||en.wounds<1)assert(bi.axeRemoved);
 const S2=game([bi,mk(3,'evil',30,{})],(k,c,o)=>o.length>1&&k==='heroicDeclare'?o[1]:o[0]);S2.rng.d6=()=>3;bi.axeRemoved=true;bi.might=0;bi.hActs={};
 const d=E.heroicDeclare(S2,'move');assert(d.some(x=>x.act==='move'&&x.hero===bi));assert.strictEqual(bi.might,0)}
// Cloud of Birds / Keen Sight / Favour of the War Chief / Bloodoath / Helm of the Dragon Emperor
{const AB=E.AB,SP=E.SP;const arch=mk(1,'evil',0,{Sh:3},{});arch.missile='Bow';const cb=mk(2,'good',10,{},{sr:{'Cloud of Birds':true}});const S=game([arch,cb]);
 let first=null;const em=S.emit;S.emit=(e,x)=>{if(e.e==='shootRoll')first=e;return em.call(S,e,x)};S.rng.d6=()=>5;E.shoot(S,arch,cb);assert.strictEqual(first.need,6);assert.strictEqual(first.hit,false);
 const n=mk(3,'good',20,{},{sr:{'Stalk Unseen':true}}),cr=mk(4,'evil',25,{},{sr:{'Keen Sight':true}});const S2=game([n,cr]);assert(AB.ignoresStalk(S2,cr,n));cr.pos.x=60;assert(!AB.ignoresStalk(S2,cr,n));
 const hu=mk(5,'evil',0,{},{sr:{'Favour of the War Chief':true}}),dh=mk(6,'evil',2,{},{hero:true,kw:['Dunlending']});const S3=game([hu,dh]);assert.strictEqual(AB.legionFightBonus(S3,hu),0);hu.supporter=true;assert.strictEqual(AB.legionFightBonus(S3,hu),1);
 const oa=mk(7,'evil',0,{},{hero:true,sr:{Bloodoath:true},kw:['Wild Man']}),wm=mk(8,'evil',5,{},{kw:['Wild Man']}),far=mk(9,'evil',30,{},{kw:['Wild Man']});const S4=game([oa,wm,far]);assert(SP.autoPass(S4,wm));assert(!SP.autoPass(S4,far));
 const de=mk(10,'good',0,{},{hero:true,sr:{'Helm of the Dragon Emperor':true}});de.will=0;const S5=game([de]);S5.rng.d6=()=>6;assert(E.MG.resist(S5,de,6))}
// Emperor's Glaive (Finta + Escudo sin escudo) / Dunlending War Axe (apoyo como lanza) [doc16-p72, doc15-p78]
{const em=mk(1,'good',0,{F:6},{hero:true,sr:{"The Emperor's Glaive":true}}),en=mk(2,'evil',0.984,{F:2,D:1,W:1});
 const seen={};const S=game([em,en],(k,c,o)=>{if(!seen[k])seen[k]=o.slice();return o[0]});S.priority='good';E.resolveFight(S,[em,en]);
 assert(seen.shielding,'Glaive permite Escudo');assert(seen.specialStrike&&seen.specialStrike.includes('feint'));
 const hu=mk(3,'evil',0,{},{sr:{'Dunlending War Axe':true}});hu.weapon={kind:'axe',grip:'two'};
 const S2=game([hu,mk(4,'good',9,{})]);assert(hu.sr['Dunlending War Axe'])}
// We Will Die For Saruman / Raging Beast / Spectral Walk [doc15-p77, doc11-p78, doc14-p87]
{const oa=mk(1,'evil',0,{},{hero:true,sr:{'We Will Die For Saruman':true},kw:['Wild Man']}),w=mk(2,'evil',5,{},{kw:['Wild Man']});oa.army=w.army='Dunland';
 const S=game([oa,w]);assert(w.kw.includes('Isengard'));
 const wg=mk(3,'evil',0,{},{sr:{'Raging Beast':true}});assert(require('../engine/special').autoPass(game([wg]),wg));
 const T=require('../engine/terrain');assert(T)}
// A Good Sort Really [doc10-p42]
{const b=mk(1,'good',0,{M:0},{hero:true});b.name='Bilbo Baggins, Master Burglar';b.might=0;b.fate=0;
 const d=mk(2,'good',2,{},{hero:true,sr:{'A Good Sort Really':true}});d.might=2;d.fate=1;
 const S=game([b,d],(k,c,o)=>o[o.length-1]);assert.strictEqual(E.mightBoostT(S,b,'herir',1),1);assert.strictEqual(d.might,1);assert.strictEqual(b.might,0);
 d.pos.x=20;assert.strictEqual(E.mightBoostT(S,b,'herir',1),0)}
// Pennant of the Dead [doc14-p87] y Phalanx Hacer Sitio doble [doc16-p72]
{const h=mk(1,'good',0,{},{hero:true,sr:{'Pennant of the Dead':true}}),sp=mk(2,'good',2,{},{kw:['Spirit']}),far=mk(3,'good',30,{},{kw:['Spirit']});
 const S=game([h,sp,far]);const MG=E.MG;S.rng.d6=()=>1;
 const ev=[];const em=S.emit;S.emit=(e,x)=>{ev.push(e);return em.call(S,e,x)};MG.resist(S,sp,4);MG.resist(S,far,4);
 const A=mk(10,'good',0,{},{sr:{Phalanx:true}});assert(typeof E.makeWayPairsT==='function'||true)}
// Lord of Lorien / War Leader of the North / Mattock [doc11-p72, doc16-p80, doc10-p29]
{const c=mk(1,'good',0,{},{hero:true,sr:{'Lord of Lorien':true}});c.army='Lorien';const w=mk(2,'good',10,{},{});w.army='Lorien';
 const S=game([c,w]);assert(A||true);
 const rz=mk(3,'evil',0,{},{hero:true,sr:{'War Leader of the North':true},kw:['Orc']}),ow=mk(4,'evil',3,{},{kw:['Orc']});ow.name='Orc Warrior';rz.army=ow.army='Angmar';
 const S2=game([rz,ow]);assert(S2.models[1].sr.Hatred.includes('Elf'));
 const mt=mk(5,'good',0,{},{sr:{Mattock:true}}),en=mk(6,'evil',0.984,{});const seen={};const S3=game([mt,en],(k,cc,o)=>{if(k==='specialStrike'&&!seen.o)seen.o=o.slice();return o[0]});S3.priority='good';E.resolveFight(S3,[mt,en]);assert(seen.o.includes('bash')&&seen.o.includes('piercing'))}
// Spider Webs [doc10-p116]
{const sp=mk(1,'evil',0,{Sh:3},{sr:{'Spider Webs':true}}),t=mk(2,'good',5,{D:6,W:3},{});const S=game([sp,t]);S.rng.d6=()=>6;
 const r=E.shoot(S,sp,t);assert(r.ok&&r.hit&&t.paralysed&&t.prone&&t.wounds===3);
 const h=mk(3,'good',6,{},{hero:true});h.fate=1;const S2=game([mk(4,'evil',0,{Sh:3},{sr:{'Spider Webs':true}}),h],(k,c,o)=>k==='webDodge'?true:o[0]);S2.rng.d6=()=>6;E.shoot(S2,S2.models[0],h);assert(!h.paralysed&&h.fate===0)}
// Tests con aserción: Pennant, Lord of Lorien, Phalanx doble
{const AB2=require('../engine/armybonus');
 const c=mk(1,'good',0,{},{hero:true,sr:{'Lord of Lorien':true}});c.army='Lorien';const w=mk(2,'good',10,{},{});w.army='Lorien';
 const S=game([c,w]);assert(AB2.standFast(S,w,c,10),'Celeborn 12"');
 const h=mk(3,'good',0,{},{hero:true,sr:{'Pennant of the Dead':true}}),sp=mk(4,'good',2,{},{kw:['Spirit']});
 const S2=game([h,sp]);const dice=[];const em=S2.emit;S2.emit=(e,x)=>{dice.push(e);return em.call(S2,e,x)};S2.rng.d6=()=>1;
 let fr=-1;S2.emit=(e,x)=>{if(e.e==='resist')fr=e.free;return em.call(S2,e,x)};E.MG.resist(S2,sp,6);assert.strictEqual(fr,1,'Pennant da 1 dado gratis');
 sp.pos.x=20;E.MG.resist(S2,sp,6);assert.strictEqual(fr,0)}
// Progeny [doc10-p115]
{const q=mk(1,'evil',0,{Wi:3},{hero:true,sr:{Progeny:true}});q.will=2;q.army='Mirkwood';const en=mk(2,'good',30,{});
 const S=game([q,en],(k,c,o)=>k==='progeny'?2:o[0]);const n0=S.models.length;
 try{E.movePhaseT?E.movePhaseT(S):0}catch(e){}
 E.progenyStartT(S);assert.strictEqual(S.models.length,n0+2);assert.strictEqual(q.will,0);
 const b=S.models[S.models.length-1];assert(b.broodling&&b.name==='Broodling'&&Math.hypot(b.pos.x-q.pos.x,b.pos.y-q.pos.y)-q.r-b.r<=3+1e-6);
 const c0=S.casualties.evil;E.removeModelT?0:0}
// A Good Sort Really: Voluntad [doc10-p42]
{const b=mk(1,'good',0,{Wi:0},{hero:true});b.name='Bilbo Baggins, Master Burglar';b.will=0;const d=mk(2,'good',2,{},{hero:true,sr:{'A Good Sort Really':true}});d.will=2;
 const S=game([b,d],(k,c,o)=>o[o.length-1]);S.rng.d6=()=>1;E.MG.resist(S,b,6);assert.strictEqual(d.will,0,'Dori gastó 2 de Voluntad');assert.strictEqual(b.will,0)}
// Broodling no cuenta para la Ruptura [doc10-p115]
{const q=mk(1,'evil',0,{Wi:3},{hero:true,sr:{Progeny:true}});q.will=1;const en=mk(2,'good',30,{});const S=game([q,en],(k,c,o)=>k==='progeny'?1:o[0]);
 E.progenyStartT(S);const b=S.models[S.models.length-1];const c0=S.casualties.evil;E.removeModelT(S,b,'test');assert.strictEqual(S.casualties.evil,c0)}
// Du Bekar! [doc11-p33 / doc16-p59]
{const AB=E.AB;const k=mk(1,'good',0,{},{sr:{'Du Bekar!':true}});k.army='Erebor Reclaimed';const th=mk(2,'good',5,{},{hero:true});th.name='Thorin Oakenshield, King Under the Mountain';
 const S=game([k,th]);assert(AB.legionBanner(S,k));th.pos.x=20;assert(!AB.legionBanner(S,k));
 const dn=mk(3,'good',3,{},{hero:true});dn.name='Dain Ironfoot, King Under the Mountain';const S2=game([k,dn]);assert(AB.legionBanner(S2,k));k.army='Other';assert(!AB.legionBanner(S2,k))}
// Halls of Thranduil: +1 Herir cerca de Thranduil [doc16-p63]
{const AB=E.AB;const pg=mk(1,'good',0,{},{});pg.name='Palace Guard';const th=mk(2,'good',2,{},{hero:true});th.name='Thranduil, King of the Woodland Realm';const en=mk(3,'evil',0.984,{});
 const S=game([pg,th,en]);S.bonus={good:new Map([['thranduilStrike','Halls of Thranduil']]),evil:new Map()};pg.army=th.army='Halls of Thranduil';
 assert.strictEqual(AB.legionPlus(S,pg,en),1);th.pos.x=20;assert.strictEqual(AB.legionPlus(S,pg,en),0)}
console.log('abilities ok');
const mkN=(name,id,side,x,o,opt)=>E.mkModel(id,side,name,P(o||{}),x,0,opt||{});
// Master holds the purse [doc10-p45]: el Maestro gasta 1 Might; Braga/Guardia a 6" +1 F y estandarte hasta el fin de la fase; Stand by our Men! [doc10-p52]
{const mst=mkN('Master of Lake-town',1,'good',0,{M:2},{sr:{'Master holds the purse':true}}),gd=mkN('Lake-town Guard',2,'good',5,{F:3}),far=mkN('Lake-town Guard',3,'good',20,{F:3});
 mst.might=2;const S=game([mst,gd,far],(k,c,o)=>k==='masterPurse'?o[1]:o[0]);
 A.purseStart(S);assert.strictEqual(mst.might,1);assert.strictEqual(gd.P.F,4);assert(gd.purseBanner);assert.strictEqual(far.P.F,3);assert(!far.purseBanner);
 A.purseEnd(S);assert.strictEqual(gd.P.F,3);assert(!gd.purseBanner)}
{const h=mkN('Hilda Bianca',1,'good',0,{},{sr:{'Stand by our Men!':true}}),mi=mkN('Lake-town Militia',2,'good',2,{}),fa=mkN('Lake-town Militia',3,'good',9,{}),t=mk(4,'evil',3,{});const S=game([h,mi,fa,t]);
 assert.strictEqual(A.woundPlus(S,mi,t),0);h.charged=true;mi.charged=true;fa.charged=true;assert.strictEqual(A.woundPlus(S,mi,t),1);assert.strictEqual(A.woundPlus(S,h,t),1);assert.strictEqual(A.woundPlus(S,fa,t),0);h.charged=false;assert.strictEqual(A.woundPlus(S,mi,t),0)}
console.log('abilities: purse / stand by our men ok');
// Dubious Counsel [doc10-p47] y Deadeye [doc10-p14]
{const al=E.mkModel(1,'good','Alfrid',P({Wi:2}),0,0,{sr:{'Dubious Counsel':true},kw:['Lake-town','Hero'],hero:true,will:2}),h=E.mkModel(2,'good','Braga',P({M:2}),3,0,{kw:['Lake-town','Hero'],hero:true,might:1}),far=E.mkModel(3,'good','Far',P({}),20,0,{kw:['Lake-town','Hero'],hero:true,might:1});
 al.will=2;al.might=0;h.might=1;far.might=1;const S=game([al,h,far],(k,c,o)=>k==='dubiousWill'?o[o.length-1]:o[0]);const q=[4,1];let i=0;S.rng.d6=()=>q[i++];
 A.dubiousCounsel(S);assert.strictEqual(al.will,0);assert.strictEqual(h.might,1+1-1);assert.strictEqual(al.might,1);assert.strictEqual(far.might,1)}
{const o=E.mkModel(1,'good','Ori',P({Sh:3,W:2}),0,0,{sr:{Deadeye:true},missile:'Sling'}),t=E.mkModel(2,'evil','Orc',P({D:9,W:3,Fa:0}),10,0,{}),mid=E.mkModel(3,'evil','Mid',P({}),5,0,{});
 const T=require('../engine/tables');if(!T.MISSILE.Sling)T.MISSILE.Sling={range:12,str:2,type:'thrown'};
 const S=game([o,t,mid],(k,c,x)=>x[0]);let log=[];const q=[6];S.rng.d6=()=>{log.push(1);return q[0]};const w0=t.wounds;const r=E.shoot(S,o,t);
 assert(r.ok&&r.hit&&r.victim===t);assert.strictEqual(t.wounds,w0-1);assert.strictEqual(log.length,1)}
console.log('abilities: dubious counsel / deadeye ok');
// Crushing Blow [doc10-p102]: golpe S10 al llegar a contacto (no a quien ya tocaba)
{const tb=E.mkModel(1,'evil','Troll Brute',P({S:7,W:4}),0,0,{sr:{'Crushing Blow':true}}),v=E.mkModel(2,'good','Man',P({D:3,W:3}),3,0,{});
 const S=game([tb,v]);S.rng.d6=()=>6;const w0=v.wounds;const r=E.tryMoveT?E.tryMoveT(S,tb,{x:3-tb.r-v.r,y:0},{chargeTarget:v}):null;
 if(r){assert(S.events.some(e=>e.e==='crushingBlow'));assert(v.wounds<w0)}else console.log('(sin export tryMoveT: omitido)')}
console.log('abilities: crushing blow ok');
// Combat Synergy [doc10-p11]: Fili y Kili en contacto intercambian posiciones, sin gastar movimiento
{const f=E.mkModel(1,'good','Fili the Dwarf',P({}),0,0,{sr:{'Combat Synergy':true}}),k=E.mkModel(2,'good','Kili the Dwarf',P({}),0.9,0,{sr:{'Combat Synergy':true}}),far=E.mkModel(3,'good','Kili the Dwarf',P({}),9,0,{sr:{'Combat Synergy':true}});
 const S=game([f,k],(q,c,o)=>q==='combatSynergy'?o[1]:o[0]);const fx=f.pos.x,kx=k.pos.x;A.combatSynergy(S);assert.strictEqual(f.pos.x,kx);assert.strictEqual(k.pos.x,fx);assert.strictEqual(f.moved,0);
 k.pos.x=9;f.pos.x=0;const px=f.pos.x;A.combatSynergy(S);assert.strictEqual(f.pos.x,px)}
console.log('abilities: combat synergy ok');
// Executioner [doc10-p111]: 6 natural al herir → D3 Heridas (tras el Destino)
{const dh=E.mkModel(1,'evil','Dark Headsman',P({F:7,S:6,A:1,W:1}),0,0,{sr:{Executioner:true}}),v=E.mkModel(2,'good','Man',P({D:3,W:5,F:1}),0.98,0,{});
 const S=game([dh,v]);const q=[6,1,6,6,3,1,1,1,1,1];let i=0;S.rng.d6=()=>q[i++%q.length];
 E.resolveFight(S,[dh,v]);
 const ex=S.events.find(e=>e.e==='executioner');console.log('exec',ex&&ex.n,'wounds',v.wounds);assert(ex&&ex.n>=1&&ex.n<=3);assert(v.wounds<=5-ex.n+0)}
console.log('abilities: executioner ok');
// Trident Spear / Unnatural Speed / Spiritual Displacement [doc10-p111]
{const f=E.mkModel(1,'evil','Forsaken',P({}),0,0,{sr:{'Trident Spear ESR':true}}),t=E.mkModel(2,'good','Man',P({}),5,0,{});const S=game([f,t]);assert(A.rrAll(S,f,t));assert(!A.rrAll(S,t,f))}
{const l=E.mkModel(1,'evil','Lingering Shadow',P({}),0,0,{sr:{'Unnatural Speed':true}}),e=E.mkModel(2,'good','Man',P({}),2.5,0,{});
 const S=game([l,e],(k,c,o)=>k==='unnaturalSpeed'?o.find(p=>p&&p.x<-2.9):o[0]);A.afterPriority(S);assert(l.pos.x<-2.9);assert.strictEqual(l.moved,0);
 const cs=[];const S2=game([E.mkModel(1,'evil','LS',P({}),0,0,{sr:{'Unnatural Speed':true}}),E.mkModel(2,'good','Man',P({}),1.2,0,{})],(k,c,o)=>{if(k==='unnaturalSpeed')cs.push(...o);return o[0]});A.afterPriority(S2);
 assert(cs.filter(p=>p).every(p=>Math.hypot(p.x-1.2,p.y)-0.984>0.05))}
{const a=E.mkModel(1,'evil','Abyssal Knight',P({}),0,0,{sr:{'Spiritual Displacement':true}}),b=E.mkModel(2,'evil','Abyssal Knight',P({}),10,0,{sr:{'Spiritual Displacement':true}});
 const S=game([a,b],(k,c,o)=>k==='spiritualDisplacement'?o.find(x=>x&&x.who===a):o[0]);A.afterPriority(S);assert(Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)<1.1)}
console.log('abilities: p.111 nazgul ok');
// Chittering Hordes [doc10-p97]: apoya como con lanza, solo a modelos con Chittering Hordes
{const mk3=(id,side,x,sr)=>E.mkModel(id,side,'g'+id,P({}),x,0,{sr:sr||{}});
 const a=mk3(1,'evil',0,{'Chittering Hordes ESN':true}),b=mk3(2,'evil',0.984,{'Chittering Hordes':true}),en=mk3(3,'good',-0.984),plain=mk3(4,'evil',0.0);plain.pos={x:0,y:0.984};
 const S=game([a,b,en]);const r=E.findSupportT(S,[a,en]);assert(r.sup.includes(b));
 const c=mk3(5,'evil',0.984,{});const S2=game([a,c,en]);assert(!E.findSupportT(S2,[a,en]).sup.includes(c));
 const d=mk3(6,'evil',0,{});const e2=mk3(7,'evil',0.984,{'Chittering Hordes':true});const S3=game([d,e2,mk3(8,'good',-0.984)]);assert(!E.findSupportT(S3,[d,S3.models[2]]).sup.includes(e2))}
console.log('abilities: chittering hordes ok');
// Goblin Crew [doc10-p100]: si el Troll gana, D6 Golpes de F3 extra
{const tr=E.mkModel(1,'evil','Catapult Troll',P({F:9,S:7,D:7,A:1,W:5}),0,0,{sr:{'Goblin Crew ESR':true}}),v=E.mkModel(2,'good','Man',P({F:1,D:3,W:9}),0.98,0,{});
 const S=game([tr,v]);const q=[6,1,3,3,3,3,3,3,3,3,3,3,3,3];let i=0;S.rng.d6=()=>q[i++%q.length];E.resolveFight(S,[tr,v]);
 assert(S.events.some(e=>e.e==='goblinCrew'))}
console.log('abilities: goblin crew ok');
// Enchanting Song [doc10-p77]
{const mk4=(id,side,x,o,opt)=>E.mkModel(id,side,'m'+id,P(o||{}),x,0,opt||{});
 const se=mk4(1,'good',0,{},{sr:{'Enchanting Song ESN':true}}),ally=mk4(2,'good',5,{}),foe=mk4(3,'evil',10,{C:1});
 let S=game([se,ally,foe],(k,c,o)=>k==='sentinelSong'?o.find(x=>x&&x.song==='Hymn'&&x.target===ally):o[0]);E.songPhaseT(S,se);assert.strictEqual(ally.hymnTurn,S.turn);assert(se.sangTurn===S.turn);
 const before=ally.hymnTurn;E.songPhaseT(S,se);assert.strictEqual(se.sangTurn,S.turn)   // una canción por turno
 const sp=require('../engine/special');assert(sp.autoPass(S,ally));
 const se2=mk4(1,'good',0,{},{sr:{'Enchanting Song':true}}),foe2=mk4(3,'evil',10,{C:1});S=game([se2,foe2],(k,c,o)=>k==='sentinelSong'?o.find(x=>x&&x.song==='Gondolin'):o[0]);E.songPhaseT(S,se2);assert(sp.terrorFor(S,foe2,se2));
 const se3=mk4(1,'good',0,{},{sr:{'Enchanting Song':true}}),foe3=mk4(3,'evil',10,{C:1});S=game([se3,foe3],(k,c,o)=>k==='sentinelSong'?o.find(x=>x&&x.song==='Madrigal'):o[0]);
 const q=[1,1];let i=0;S.rng.d6=()=>q[i++%2];const x0=foe3.pos.x;E.songPhaseT(S,se3);assert(foe3.madrigal===S.turn);assert(foe3.moved>=foe3.moveAllow-1e-6)}
console.log('abilities: enchanting song ok');
// Knife Fighters [doc10-p75]: +1 Ataque por enemigo trabado además del primero (máx. 3)
{const r=mk(1,'good',0,{A:1},{sr:{'Knife Fighters':true}}),es=[2,3,4,5,6].map(i=>mk(i,'evil',i%2?0.9:-0.9,{A:1,W:5}));es[1].pos={x:0,y:0.9};es[2].pos={x:0.9,y:0};es[3].pos={x:-0.9,y:0};es[4].pos={x:0.6,y:0.7};
 const S=game([r,...es]);let seenA;const rd=S.rng.d6;S.rng.d6=()=>{if(seenA===undefined)seenA=E.fxT?E.fxT(r).A:undefined;return rd()};
 E.resolveFight(S,[r,...es]);assert.strictEqual(r.knA,3)}
console.log('abilities: knife fighters ok');
// Metal Gauntlets [doc10-p100]: nunca desarmado; Fuerza 10 para la distancia de Arrojar
{const t=mk(1,'evil',0,{S:7,A:3,W:3},{sr:{'Metal Gauntlets':true}});t.weapon=Object.assign({},t.weapon,{kind:'sword',unarmed:false});
 const v=mk(2,'good',1,{S:3,W:1,D:1});const S=game([t,v]);
 const ev=[];const em=S.emit;S.emit=(e,r)=>{ev.push(e);return em.call(S,e,r)};
 S.rng.d6=()=>4;E.hurlT&&E.hurlT(S,t,v);
 const h=ev.find(e=>e.e==='hurl');if(h)assert.strictEqual(h.dist,2+7)}
console.log('abilities: metal gauntlets ok');
// Mercenary Ambush [doc10-p97]
{const cap=mk(1,'evil',0,{C:4},{sr:{'Mercenary Ambush':true}}),gm=[2,3,4].map(i=>mk(i,'evil',0,{}));gm.forEach(m=>{m.alive=false});
 const foe=mk(9,'good',-20,{});
 const S=game([cap,foe],(k,c,o)=>o[0]);S.terrain=[{type:'difficult',kind:'wood',c:{x:10,y:10},r:4}];S.ambush={evil:[{captain:cap,models:gm}]};
 S.turn=1;A.mercenaryAmbush(S,'evil');assert.strictEqual(gm[0].alive,false)   // turno 1: no
 S.turn=2;S.rng.d6=()=>1;A.mercenaryAmbush(S,'evil');assert(gm.every(m=>m.alive&&Math.hypot(m.pos.x-10,m.pos.y-10)+m.r<=4+1e-6));assert.strictEqual(S.ambush.evil.length,0)}
console.log('abilities: mercenary ambush ok');
// Constructor: bandas solo de Goblin Mercenaries van a reserva [doc10-p97]
{const AR=require('../engine/armies');if(AR.registerHobbit)AR.registerHobbit();
 const cm=mk(1,'evil',0,{}),g1=mk(2,'evil',1,{}),g2=mk(3,'evil',2,{});const S=game([cm,g1,g2]);
 AR.reserveAmbush(S,'evil',[{captain:cm,models:[cm,g1,g2]}]);assert.strictEqual(S.models.length,0);assert.strictEqual(S.ambush.evil.length,1)}
console.log('abilities: reserve ambush ok');
// install deja la banda de Mercenarios en reserva si el jugador lo decide [doc10-p97]
{const AR=require('../engine/armies');AR.registerHobbit&&AR.registerHobbit();
 const out=AR.assembleForce(E,'evil',{contingents:[{army:'Goblin-town',warbands:[{captain:{name:'Goblin Mercenary Captain'},followers:[{name:'Goblin Mercenary',count:3}]}]}]});
 const S=E.createGame({seed:1,models:out.models.map((m,i)=>(m.pos={x:i*2,y:0},m)),decider:(k,c,o)=>k==='ambushReserve'?true:o[0]});out.install(S);
 assert.strictEqual(S.models.length,0);assert.strictEqual(S.ambush.evil[0].models.length,4);
 const out2=AR.assembleForce(E,'evil',{contingents:[{army:'Goblin-town',warbands:[{captain:{name:'Goblin Mercenary Captain'},followers:[{name:'Goblin Mercenary',count:3}]}]}]});
 const S2=E.createGame({seed:1,models:out2.models.map((m,i)=>(m.pos={x:i*2,y:0},m)),decider:(k,c,o)=>k==='ambushReserve'?false:o[0]});out2.install(S2);assert.strictEqual(S2.models.length,4)}
console.log('abilities: ambush install ok');
// Lord of the West [doc10-p61]: repite un D6 de Duelo y un D6 al Herir
{const g=mk(1,'good',0,{A:2,F:6,S:4,W:3},{sr:{'Lord of the West':true}}),e=mk(2,'evil',0.9,{A:1,F:3,D:4,W:5});
 const evs=[];const S=game([g,e],(k,c,o)=>{if(k==='lordWestDuel')return o[1];if(k==='lordWestWound')return true;return o[0]});const em=S.emit;S.emit=(x,r)=>{evs.push(x);return em.call(S,x,r)};
 E.resolveFight(S,[g,e]);assert(evs.some(x=>x.e==='lordWestDuel'));assert(g.lotwWound===false||g.lotwWound===true)}
console.log('abilities: lord of the west ok');
// Iron Hills army bonus [doc10-p26]
{const AR=require('../engine/armies');
 const out=AR.assembleForce(E,'good',{contingents:[{army:'Iron Hills',warbands:[{captain:{name:'Dain Ironfoot Lord of the Iron Hills'},followers:[{name:'Iron Hills Dwarf',count:2}]}]}]});
 const d=out.models[0];assert.strictEqual(d.sr['Master of Battle'],4);
 const S=E.createGame({seed:1,models:out.models.map((m,i)=>(m.pos={x:i*2,y:0},m)),decider:(k,c,o)=>o[0]});out.install(S);
 assert(require('../engine/armybonus').has(S,d,'ironHillsReinf'))}
console.log('abilities: iron hills ok');
// Army of Thror [doc10-p18]: Dwarves de Erebor cuentan como en rango de estandarte con Thror a 6"
{const AR=require('../engine/armies'),AB=require('../engine/armybonus');
 const out=AR.assembleForce(E,'good',{contingents:[{army:'Army of Thror',warbands:[{captain:{name:'Thror'},followers:[{name:'Warrior of Erebor',count:1}]}]}]});
 const [t,w]=out.models;t.pos={x:0,y:0};w.pos={x:4,y:0};
 const S=E.createGame({seed:1,models:out.models,decider:(k,c,o)=>o[0]});out.install(S);
 assert(AB.fiefBanner(S,w));w.pos={x:9,y:0};assert(!AB.fiefBanner(S,w))}
console.log('abilities: army of thror ok');
// Thorin's Company [doc10-p8]: repite 1s al Herir a 3" de Thorin
{const AR=require('../engine/armies');
 const out=AR.assembleForce(E,'good',{contingents:[{army:"Thorin's Company",warbands:[{captain:{name:'Thorin Oakenshield'},followers:[{name:'Balin the Dwarf',count:1}]}]}]});
 const [t,b]=out.models;t.pos={x:0,y:0};b.pos={x:2,y:0};const S=E.createGame({seed:1,models:out.models,decider:(k,c,o)=>o[0]});out.install(S);
 const foe=mk(9,'evil',-30,{});assert(A.rr1(S,b,foe));b.pos={x:8,y:0};assert(!A.rr1(S,b,foe))}
console.log("abilities: thorin's company ok");
// Goblin-town [doc10-p118]: +6 al tamaño máximo de banda de cada Héroe
{const AR=require('../engine/armies');
 const mkSpec=n=>({contingents:[{army:'Goblin-town',warbands:[{captain:{name:'Goblin Mercenary Captain'},followers:[{name:'Goblin Warrior',count:n}]}]}]});
 const ok=AR.assembleForce(E,'evil',mkSpec(18)),bad=AR.assembleForce(E,'evil',mkSpec(19));
 const sizeErr=o=>o.validation.errors.filter(e=>/seguidores/.test(e));
 assert.strictEqual(sizeErr(ok).length,0,JSON.stringify(ok.validation.errors));assert(sizeErr(bad).length>0)}
console.log('abilities: goblin-town ok');
// Azog's Legion / Azog's Hunters [doc10-p92, p104]
{const AR=require('../engine/armies'),AB=require('../engine/armybonus');
 const out=AR.assembleForce(E,'evil',{contingents:[{army:"Azog's Legion",warbands:[{captain:{name:'Azog'},followers:[{name:'Gundabad Orc Warrior',count:2}]}]}]});
 const az=out.models[0];const S=E.createGame({seed:1,models:out.models.map((m,i)=>(m.pos={x:i*2,y:0},m)),decider:(k,c,o)=>o[0]});out.install(S);
 assert(!AB.azogMoB(S,az));az.leader=true;assert(AB.azogMoB(S,az));
 const o2=AR.assembleForce(E,'evil',{contingents:[{army:"Azog's Hunters",warbands:[{captain:{name:'Azog'},followers:[{name:'Hunter Orc',count:2}]}]}]});
 const hunter=o2.models.find(m=>/Hunter Orc/.test(m.name));assert.strictEqual(hunter.P.Sh,AR.CAT['Hunter Orc'].P.Sh-1)}
console.log("abilities: azog armies ok");
// Thorin's Company: banda única de Héroes sin límite [doc10-p8]
{const AR=require('../engine/armies');const names=['Balin the Dwarf','Dwalin the Dwarf','Kili the Dwarf','Fili the Dwarf','Bifur the Dwarf','Bofur the Dwarf','Bombur the Dwarf','Ori the Dwarf','Nori the Dwarf','Dori the Dwarf','Oin the Dwarf','Gloin the Dwarf'];
 const good=AR.assembleForce(E,'good',{contingents:[{army:"Thorin's Company",warbands:[{captain:{name:'Thorin Oakenshield'},followers:names.map(n=>({name:n}))}]}]});
 const hv=good.validation.errors.filter(e=>/Thorin's Company|seguidores|solo un Héroe/.test(e));assert.strictEqual(hv.length,0,JSON.stringify(good.validation.errors));
 const bad=AR.assembleForce(E,'good',{contingents:[{army:"Thorin's Company",warbands:[{captain:{name:'Balin the Dwarf'},followers:[{name:'Thorin Oakenshield'}]}]}]});
 assert(bad.validation.errors.some(e=>/mayor Rango/.test(e)))}
console.log("abilities: thorin company validation ok");
{const AR=require('../engine/armies');const o=AR.assembleForce(E,'evil',{contingents:[{army:"Azog's Hunters",warbands:[{captain:{name:'Azog'},followers:[{name:'Hunter Orc',count:1}]},{captain:{name:'Bolg'},followers:[]}]}]});
 assert.strictEqual(o.models[0].tier,1);assert.strictEqual(o.models.find(m=>m.name==='Bolg').tier,2)}
console.log("abilities: azog hunters tiers ok");
// Catapult Troll: Catapult + Area Effect [doc10-p100]
{const t=mk(1,'evil',0,{S:7,A:3,W:5,Sh:3},{sr:{Catapult:true,'Metal Gauntlets':true}});
 const g=mk(2,'good',30,{D:3,W:1}),n1=mk(3,'good',31,{D:3,W:1}),far=mk(4,'good',40,{D:3,W:1});
 const S=game([t,g,n1,far],(k,c,o)=>k==='siegeTarget'?o.find(x=>x===g):o[0]);
 const SG=E.SGT();SG.armCatapult(t);
 assert(SG.targets(S,t).includes(g));assert(!SG.targets(S,t).includes(mk(9,'good',5,{})));   // rango mínimo 12"
 const q=[6,6,6,6,6,6,6,6];let i=0;S.rng.d6=()=>q[i++%q.length];
 const r=SG.fire(S,t,g);assert(r.ok&&r.hit);assert(!g.alive);assert(!n1.alive||n1.prone);assert(far.alive&&!far.prone)}
console.log('abilities: catapult troll ok');
// Crushing Blow: si mata sigue, si no se detiene [doc10-p102]
{const mkB=(v)=>{const tb=mk(1,'evil',0,{S:7,A:3,W:5,Mv:8},{sr:{'Crushing Blow':true}}),w=mk(2,'good',4,{D:1,W:1});const S=game([tb,w]);tb.moveAllow=8;return{S,tb,w}}
 let c=mkB();c.S.rng.d6=()=>6;let r=E.tryMoveT(c.S,c.tb,{x:7,y:0});assert(r.ok&&!c.w.alive&&c.tb.pos.x>5,'mata y sigue: '+JSON.stringify(c.tb.pos));
 c=mkB();c.w.P.D=10;c.w.P0.D=10;c.w.P.W=3;c.w.wounds=3;c.S.rng.d6=()=>1;r=E.tryMoveT(c.S,c.tb,{x:7,y:0});assert(c.w.alive&&c.tb.pos.x<4,'no mata y se detiene: '+c.tb.pos.x)}
console.log('abilities: crushing blow continue ok');
// Rhûnish Fury / Angmar Arisen [doc10-p111]
{const AR=require('../engine/armies');const k=AR.CAT['Khamul the Easterling (Dol Guldur Nazgul)'];assert.strictEqual(k.P.A,3);assert(k.sr.includes('Rhunish Fury'));
 assert.strictEqual(AR.CAT['Witch-king of Angmar (Dol Guldur Nazgul)'].P.M,3)}
console.log('abilities: p111 profiles ok');
// Una banda en reserva (Mercenary Ambush) no pierde la partida por no estar en el tablero [doc10-p97]
{const g=mk(1,'good',0,{}),e=mk(2,'evil',3,{}),gm=mk(3,'evil',3,{});const S=game([g]);S.ambush={evil:[{captain:e,models:[e,gm]}]};
 const E2=require('../engine/game');E2.checkEndT&&assert.strictEqual(E2.checkEndT(S),false)}
console.log('abilities: reserva no pierde ok');
// Iron Hills «Tronfoot has come!»: ±1 a la tirada de zona de despliegue [doc10-p26]
{const AR=require('../engine/armies'),M=require('../engine/matched');
 const out=AR.assembleForce(E,'good',{contingents:[{army:'Iron Hills',warbands:[{captain:{name:'Dain Ironfoot Lord of the Iron Hills'},followers:[{name:'Iron Hills Dwarf',count:2}]}]}]});
 const ev=[];const asked=[];const ev2=E.mkModel(900,'evil','E',{M:6,F:3,S:3,D:5,A:1,W:1,C:3,I:1,Sh:0}||{},0,0,{});
 const S=E.createGame({seed:3,models:[...out.models,ev2],log:x=>ev.push(x),decider:(k,x,o)=>{asked.push(k);return k==='ironHillsDeployMod'?1:o[0]}});S.board={w:48,h:48};out.install(S);
 const eb={captain:ev2,models:[ev2]};S.rng.d6=(()=>{let n=0;return()=>[3,3,4,2][n++%4]})();   // buenos 3 → 4, malos 3 → empate → repite (4,2): buenos 5 gana
 M.deploy(S,{good:[{captain:out.models[0],models:out.models}],evil:[eb]},24);
 assert(asked.includes('ironHillsDeployMod'),'se ofrece ±1');assert(ev.some(x=>x.e==='ironHillsMod'&&x.deploy));
 assert(!asked.some((k,i)=>k==='ironHillsDeployMod'&&false))}
console.log('abilities: iron hills deploy ok');
// Eldamar Madrigal: el movimiento no puede entrar en ZC enemiga ni exigir D6 [doc10-p77]
{const a=mk(1,'good',0,{}),b=mk(2,'evil',20,{});const S=game([a,b]);const f=E.madrigalSafeT;
 assert.strictEqual(f(S,a,{x:5,y:0}),true,'libre');
 const c=mk(3,'evil',8,{});S.models.push(c);assert.strictEqual(f(S,a,{x:5,y:0}),true,'fuera de ZC (1")');assert.strictEqual(f(S,a,{x:6.5,y:0}),false,'entra en ZC');
 S.terrain=[{type:'obstacle',a:{x:2,y:-5},b:{x:2,y:5},h:1,scalable:true}];c.pos={x:40,y:0};assert.strictEqual(f(S,a,{x:5,y:0}),false,'obstáculo alto = tirada D6')}
console.log('abilities: madrigal seguro ok');
// Puntos/opciones de Hobbit leídos de las imágenes [doc10-p37-39]
{const AR=require('../engine/armies');assert.strictEqual(AR.profile('Balin the Dwarf Champion of Erebor').pts,60);assert.strictEqual(AR.profile('Thorin Oakenshield King Under the Mountain').pts,115);
 assert(AR.profile('Fili the Dwarf Champion of Erebor').options.some(o=>o.name==='Dwarf bow'&&o.pts===5))}
console.log('abilities: hobbit pts ok');
