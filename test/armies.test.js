const A=require('../engine/armies'),E=require('../engine/game'),assert=require('assert');
assert(Object.keys(A.CAT).length>=275);
// srMap
{const s=A.srMap(['Terror','Throw Stones (8", S1)','Hatred (Orc)','Hatred (Goblin)','Sworn Protector (Théoden)','Blood & Glory','Trample (three Strength 9 hits)','Phalanx (see page 184)','Mighty Hero*']);
 assert.deepStrictEqual(s['Throw Stones'],{range:8,S:1});assert.deepStrictEqual(s.Hatred,['Orc','Goblin']);assert.strictEqual(s['Sworn Protector'],'Théoden');assert(s['Blood and Glory']);assert.deepStrictEqual(s.Trample,{hits:3,S:9});assert(s.Phalanx&&s['Mighty Hero'])}
// Perfil y tier
{const g=A.find('Gimli son of Gloin');assert(g,'Gimli');assert.strictEqual(g.P.F,6);assert(g.hero)}
{const m=A.build(E,1,'good','Aragorn King Elessar',0,0,{army:'Minas Tirith'});assert(m.hero&&m.tier>=1&&m.tier<=3);assert(m.P.Mv>0&&m.P.W>0)}
// Alianzas [02-p241-243]
assert.strictEqual(A.allianceLevel('Minas Tirith','Rohan'),'historical');
assert.strictEqual(A.allianceLevel('Mordor','Mordor'),'same');
assert(A.keepsBonus(['Minas Tirith','Rohan']));assert(!A.keepsBonus(['Numenor','Rivendell','Lothlorien']));
// Monturas [01-p61]
assert.deepStrictEqual([A.mount('Horse').P.Mv,A.mount('Horse').P.F,A.mount('Armoured horse').P.D,A.mount('Pony').P.Mv,A.mount('Warg').P.S],[10,3,5,8,4]);assert(A.mount('Pony').pony);assert.strictEqual(A.mount('Dragon'),null);
// Clasificador de opciones
assert.strictEqual(A.classifyOption('Shield').kind,'shield');assert.strictEqual(A.classifyOption('Heavy armour').armour,'heavy');assert.strictEqual(A.classifyOption('Armoured horse').mount,'armouredhorse');
assert.strictEqual(A.classifyOption('Elven Cloak').kind,'cloak');assert.strictEqual(A.classifyOption('Swap spear for longbow').kind,'swap');assert.strictEqual(A.classifyOption('Orc bow').kind,'missile');
{const name=Object.keys(A.CAT).find(k=>A.CAT[k].options.some(o=>/^Shield$/.test(o.name))&&A.CAT[k].options.some(o=>/^Horse$/.test(o.name)));
 const m=A.build(E,1,'good',name,0,0,{});const D0=m.P.D,r=A.applyOptions(m,name,['Shield','Horse']);
 assert.strictEqual(m.P.D,D0+1);assert(m.cav&&m.mount.P.Mv===10&&m.moveAllow===10);assert(r.points>0&&r.applied.length===2);
 const bad=A.applyOptions(A.build(E,2,'good',name,0,0,{}),name,['Dragon']);assert.strictEqual(bad.pending.length,1)}
// Fuerza y alianzas
assert.strictEqual(A.alignmentOf('Rohan'),'good');assert.strictEqual(A.alignmentOf('Mordor'),'evil');
{const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:0,Wi:0,Fa:0};const mkc=(id,t)=>E.mkModel(id,'good','H'+id,P,0,0,{hero:true,tier:t});
 const r=A.validateForce([{army:'Rohan',warbands:[{captain:mkc(1,2),followers:[]}]},{army:'Minas Tirith',warbands:[{captain:mkc(2,3),followers:[]}]}]);
 assert.deepStrictEqual(r.errors,[]);assert(r.keepsBonus);assert.strictEqual(r.leaderCandidates.length,1);assert.strictEqual(r.leaderCandidates[0].tier,2);
 const r2=A.validateForce([{army:'Rohan',warbands:[{captain:mkc(1,2),followers:[]}]},{army:'Mordor',warbands:[{captain:mkc(3,2),followers:[]}]}]);assert(r2.errors.some(e=>/Buenos y Malvados/.test(e)));
 const r3=A.validateForce([{army:'Rohan',warbands:[{captain:E.mkModel(9,'good','W',P,0,0,{}),followers:[]}]}]);assert(r3.errors.length>0)}
// Bonus de ejército (aplicación al montar la fuerza)
{const P={Mv:6,F:3,Sh:4,S:3,D:5,A:1,W:1,C:3,M:0,Wi:0,Fa:0};const h=E.mkModel(1,'good','Hobbit',P,0,0,{kw:['Hobbit','Infantry']}),x=E.mkModel(2,'good','Otro',P,0,0,{kw:['Man']});
 const r=A.applyArmyBonus([h,x],'The Shire',{keepsBonus:true});assert(h.sr['Woodland Creature']&&!x.sr['Woodland Creature']);
 const n=E.mkModel(3,'good','Warrior of Numenor',P,0,0,{kw:['Numenor']});A.applyArmyBonus([n],'Numenor',{keepsBonus:true});assert.strictEqual(n.P.C,4);
 const n2=E.mkModel(4,'good','Warrior of Numenor',P,0,0,{kw:['Numenor']});A.applyArmyBonus([n2],'Numenor',{keepsBonus:false});assert.strictEqual(n2.P.C,3);   // sin Bonus si la fuerza no lo conserva
 const c=E.mkModel(5,'evil','Corsair',P,0,0,{kw:['Corsair']});const rr=A.applyArmyBonus([c],'Corsairs of Umbar',{keepsBonus:true});assert(c.sr.Backstabbers);assert.deepStrictEqual(A.applyArmyBonus([],'Rohan').hooks,['rohanChargeStrength'])}
console.log('armies ok');
(function(){const A=require('../engine/armies'),assert=require('assert');
  const mk=()=>({weapon:{shield:true},P:{D:5,Mv:6},P0:{D:5,Mv:6},sr:{}});let pend=[];
  let m=mk();assert(A.applySwap(m,'Swap shield for bow',pend));assert.strictEqual(m.P.D,4);assert(!m.weapon.shield);assert(/bow/i.test(m.missile));
  m=mk();assert(A.applySwap(m,'Swap spear and shield for Banner',pend));assert.strictEqual(m.P.D,4);assert(m.banner);
  m=mk();assert(A.applySwap(m,'Cambiar lanza por hand-and-a-half hammer',pend),JSON.stringify(pend));assert(/hammer/.test(m.weaponName));
  m=mk();assert(A.applySwap(m,'Swap Easterling glaive for armoured horse and sword',pend),JSON.stringify(pend));assert(m.cav);
  console.log('swaps ok');
})();
(function(){const E=require('../engine/game'),A=require('../engine/armies'),AB=E.AB,assert=require('assert');
  const base=A.build(E,99,'good','Warrior of Minas Tirith',0,0,{army:'Minas Tirith'}).P.C;
  const f=A.assembleForce(E,'good',{contingents:[{army:'Minas Tirith',warbands:[{captain:{name:'Boromir, Captain of the White Tower'},followers:[{name:'Warriors of Minas Tirith',count:6}]}]}]});
  assert.deepStrictEqual(f.validation.errors,[]);assert.strictEqual(f.models.length,7);assert.strictEqual(f.models[1].P.C,base+1,'Minas Tirith +1 Valor al montar');
  assert(f.points>0);
  // Rohan: activa el hook de carga
  const r=A.assembleForce(E,'good',{contingents:[{army:'Rohan',warbands:[{captain:{name:'Théoden, King of Rohan'},followers:[{name:'Warriors of Rohan',count:3}]}]}]});
  const S=E.createGame({seed:1,models:r.models});r.install(S);assert(S.bonus.good.has('rohanChargeStrength'));assert(S.bonus.good.solo===true);
  // Alianza imposible activa la restricción de Aguantad firmes
  const lv=A.allianceLevel('Mordor','The Fellowship');
  console.log('assembleForce ok');
})();
(function(){const E=require('../engine/game'),A=require('../engine/armies'),assert=require('assert');
  const nm='Glorfindel Lord of the West';let g=A.build(E,1,'good',nm,0,0,{});assert(!g.sr['Asfaloth']&&!g.sr['Armour of Gondolin'],'opciones no compradas no rigen');
  const D=g.P.D;const r=A.applyOptions(g,nm,['Asfaloth','Armour of Gondolin']);assert.deepStrictEqual(r.named,[]);assert.strictEqual(g.P.Mv,12);assert(g.cav&&g.sr.Fleetfoot);assert(g.P.D>D);
  const d=A.build(E,2,'evil','Dragon',0,0,{});A.applyOptions(d,'Dragon',['Tough Hide']);assert.strictEqual(d.wounds,9);assert.strictEqual(d.P.D,9);
  console.log('opciones con nombre ok');
})();
(function(){const E=require('../engine/game'),A=require('../engine/armies'),assert=require('assert');
  // Hearthguard: +2 pts, Burly, solo en la banda de Durin
  let f=A.assembleForce(E,'good',{contingents:[{army:'The Kingdom of Khazad-dum',warbands:[{captain:{name:'Durin King of Khazad-Dum'},followers:[{name:'Khazad Guard',count:2,upgrade:'Hearthguard'}]}]}]});
  assert(f.models[1].sr.Burly&&f.models[1].upgrade==='Hearthguard',JSON.stringify(f.validation.errors));
  const base=A.find('Khazad Guard').pts;assert.strictEqual(f.models[1].pts,base+2,'Hearthguard cuesta +2');
  // King's Guard: F6/Sh3, requiere Gil-galad capitán
  f=A.assembleForce(E,'good',{contingents:[{army:'Rivendell',warbands:[{captain:{name:'Gil-galad High King of the Elves'},followers:[{name:'High Elf Warrior',count:1,upgrade:"King's Guard"}]}]}]});
  assert.strictEqual(f.models[1].P.F,6);assert.strictEqual(f.models[1].P.Sh,3);
  f=A.assembleForce(E,'good',{contingents:[{army:'Rivendell',warbands:[{captain:{name:'High Elf Captain'},followers:[{name:'High Elf Warrior',count:1,upgrade:"King's Guard"}]}]}]});
  assert(f.validation.errors.some(e=>/King's Guard/.test(e)),'sin Gil-galad no vale');
  // Gil-galad + Arwen: pierde Bonus
  f=A.assembleForce(E,'good',{contingents:[{army:'Rivendell',warbands:[{captain:{name:'Gil-galad High King of the Elves'},followers:[]},{captain:{name:'Arwen Undomiel'},followers:[]}]}]});
  assert.strictEqual(f.validation.keepsBonus,false);
  // Helmingas a nivel de ejército
  f=A.assembleForce(E,'good',{contingents:[{army:'Rohan',warbands:[{captain:{name:'Grimbold of Grimslade'},followers:[]},{captain:{name:'Hama Captain of Rohan'},followers:[{name:'Warrior of Rohan',count:1,upgrade:'Helmingas'}]}]}]});
  console.log('mejoras de banda',JSON.stringify(f.validation.errors),f.models.map(m=>m.name+':'+m.P.S).join(','));
  console.log('upgrades ok');
})();
(function(){const E=require('../engine/game'),A=require('../engine/armies'),assert=require('assert');
  let m=A.build(E,1,'evil','The Witch-king of Angmar',0,0,{});let r=A.applyOptions(m,'The Witch-king of Angmar',['Armoured Fell Beast']);
  assert.deepStrictEqual(r.named,[]);assert.strictEqual(m.mount.P.D,7);assert(m.sr.Fly&&m.sr.Terror);
  m=A.build(E,2,'evil','The Witch-king of Angmar',0,0,{});A.applyOptions(m,'The Witch-king of Angmar',['Fell Beast']);assert.strictEqual(m.mount.P.D,6);
  const g=A.build(E,3,'good','Gandalf the White',0,0,{});A.applyOptions(g,'Gandalf the White',['Shadowfax']);assert.strictEqual(g.P.Mv,12);
  const mu=A.build(E,4,'evil','Mumak of Harad (beast)',0,0,{});A.applyOptions(mu,'Mumak of Harad (beast)',['Gnarled Hide','Tusk Weapons','Foul Temperament']);
  assert.strictEqual(mu.P.D,8);assert.strictEqual(mu.sr.Trample.hits,4);assert.strictEqual(mu.P.A,4);assert.strictEqual(require('../engine/special').courageMod(E.createGame({seed:1,models:[mu]}),mu),-1);
  const k=A.build(E,5,'evil','Mahud King',0,0,{});A.applyOptions(k,'Mahud King',['War camel']);assert(k.cav&&k.sr.Impaler);
  console.log('monturas con nombre ok');
})();
(function(){const E=require('../engine/game'),A=require('../engine/armies'),assert=require('assert');
  const mk=st=>A.assembleForce(E,'evil',{contingents:[{army:'Angmar',warbands:[{captain:{name:'The Witch-king of Angmar',stats:st},followers:[]}]}]});
  let f=mk({M:3,Wi:20,Fa:3});assert.strictEqual(f.points,150,'150 pts con 3/20/3');assert.strictEqual(f.models[0].might,3);assert.strictEqual(f.models[0].will,20);assert.strictEqual(f.models[0].fate,3);
  f=mk(undefined);assert.strictEqual(f.points,70);assert.strictEqual(f.models[0].will,10);
  f=mk({M:4});assert(f.validation.errors.some(e=>/fuera de rango/.test(e)));
  const r=A.assembleForce(E,'evil',{contingents:[{army:'Mordor',warbands:[{captain:{name:'Ringwraith',stats:{M:2,Wi:14,Fa:2}},followers:[]}]}]});assert.strictEqual(r.points,110);
  console.log('Poder/Voluntad/Destino elegibles ok');
})();
(function(){const E=require('../engine/game'),A=require('../engine/armies'),assert=require('assert');
  const m=A.build(E,1,'evil','Easterling Warrior',0,0,{});const r=A.applyOptions(m,'Easterling Warrior',['Upgrade to Black Dragons*']);
  assert.deepStrictEqual(r.pending,[]);assert.deepStrictEqual(r.named,[]);assert.strictEqual(m.P.F,4);assert.strictEqual(m.P.C,4);assert.strictEqual(r.points,2);
  // Faramir's Rangers: Rangers de Gondor en bandas de Faramir/Madril/Damrod no cuentan para el Límite de Arcos [doc14]
{const mk=(id,n,hero,missile)=>{const m=E.mkModel(id,'good',n,{Mv:6,F:3,Sh:3,S:3,D:4,A:1,W:hero?3:1,C:3,M:0,Wi:0,Fa:0},0,0,{hero});m.missile=missile||'';return m};
 const fr=()=>mk(1,'Faramir, Captain of Gondor',true,'Bow');const ranger=()=>mk(0,'Ranger of Gondor',false,'Bow');
 const cont=(cap,n)=>[{army:'Rangers of Ithilien',warbands:[{captain:cap,followers:Array.from({length:n},()=>ranger())}]}];
 const bow=r=>r.errors.some(e=>/Límite de arcos/.test(e));
 assert(!bow(A.validateForce(cont(fr(),6))));   // todos exentos
 assert(bow(A.validateForce(cont(mk(2,'Captain of Gondor',true,''),6))))}   // otro capitán: cuentan
// Captured by Gondor [doc14]
{const mk=(id,n,hero)=>E.mkModel(id,'good',n,{Mv:6,F:3,Sh:3,S:3,D:4,A:1,W:hero?3:1,C:3,M:0,Wi:0,Fa:0},0,0,{hero});
 const V=wbs=>A.validateForce([{army:'Rangers of Ithilien',warbands:wbs}]).errors;const bad=re=>V2=>V2.some(e=>re.test(e));
 const fa=()=>mk(1,'Faramir, Captain of Gondor',true),fr=()=>mk(2,'Frodo Baggins',true),sm=()=>mk(3,'Samwise Gamgee',true),go=()=>mk(4,'Smeagol',true);
 assert(!bad(/Captured by Gondor/)(V([{captain:fa(),followers:[fr(),sm()]}])));
 assert(bad(/Captured by Gondor/)(V([{captain:fa(),followers:[fr()]},{captain:mk(5,'Madril, Captain of Ithilien',true),followers:[sm()]}])));
 assert(bad(/solo se incluye/)(V([{captain:fa(),followers:[sm()]}])));
 assert(bad(/Smeagol solo/)(V([{captain:fa(),followers:[fr(),go()]}])))}
// Brand / Thorin III: alianzas Hobbit y exclusiones [doc16-p54, p61]
{const A=require('../engine/armies');const mk=(army,n)=>({army,warbands:[{captain:{name:n,hero:true,tier:3},followers:[]}]});
 let v=A.validateForce([mk('Garrison of Dale','Brand, King of Dale'),mk('Erebor Reclaimed','Thorin III Stonehelm')]);assert.strictEqual(v.level,'historical');
 v=A.validateForce([mk('Garrison of Dale','Brand, King of Dale'),mk('Rohan','Theoden')]);assert.strictEqual(v.level,'convenient');
 v=A.validateForce([mk('Garrison of Dale','Brand, King of Dale'),mk('Mordor','Sauron')]);assert.strictEqual(v.level,'impossible');
 const c=mk('Garrison of Dale','Brand, King of Dale');c.warbands.push({captain:{name:'Girion, Lord of Dale',hero:true,tier:3},followers:[]});
 assert(A.validateForce([c]).errors.some(e=>/Girion/.test(e)))}
// Bonus Garrison of Dale [doc16-p53]
{const b=A.BONUS['Garrison of Dale'].build[0];assert(b.sel({name:'Captain of Dale'})&&b.sel({name:'Warrior of Dale'})&&!b.sel({name:'Brand, King of Dale'}));assert.strictEqual(b.stat.Sh,3)}
// Beasts of Mirkwood: bandas sin Héroe [doc16-p83]
{const VO=A.validateForce;const wb=(n,nm)=>({captain:{name:nm,hero:false,kw:['Spider']},followers:Array.from({length:n-1},()=>({name:nm,kw:['Spider']}))});
 const q={captain:{name:'The Spider Queen',hero:true,tier:3,kw:['Spider','Hero']},followers:[]};
 let v=VO([{army:'Dark Denizens of Mirkwood',warbands:[q,wb(2,'Mirkwood Spider')]}]);assert(!v.errors.some(e=>/Héroe|capit/i.test(e)),JSON.stringify(v.errors));
 v=VO([{army:'Dark Denizens of Mirkwood',warbands:[q,wb(1,'Mirkwood Spider')]}]);assert(v.errors.length>0)}
// Perfiles Hobbit en el catálogo: se monta Garrison of Dale [docs 10-17]
{const E2=require('../engine/game');const r=A.assembleForce(E2,'good',{contingents:[{army:'Garrison of Dale',warbands:[{captain:{name:'Brand, King of Dale'},followers:[{name:'Warrior of Dale',count:3}]}]}]});
 assert.strictEqual(r.models.length,4);assert.deepStrictEqual(r.validation.errors,[]);assert(A.CAT['Brand, King of Dale'].hobbit)}
// Dain K.U.M./Thorin III: Iron Hills -> Erebor [doc16-p61]
{const E3=require('../engine/game');const r=A.assembleForce(E3,'good',{contingents:[{army:'Erebor Reclaimed',warbands:[{captain:{name:'Dain Ironfoot, King Under the Mountain'},followers:[{name:'Iron Hills Dwarf',count:2}]}]}]});
 const d=r.models[1];assert(d.kw.includes('Erebor')&&!d.kw.includes('Iron Hills'));
 const r2=A.assembleForce(E3,'good',{contingents:[{army:'Erebor Reclaimed',warbands:[{captain:{name:'Iron Hills Captain'},followers:[{name:'Iron Hills Dwarf',count:1}]}]}]});assert(r2.models[1].kw.includes('Iron Hills'))}
console.log('Dragones Negros ok');
})();
// Regla del Uno [01-p132]: un personaje con nombre por identidad en toda la fuerza (todas sus versiones)
{const b=(i,n,army)=>A.build(E,i,'good',n,0,0,{army});
 const r=A.validateForce([{army:'Minas Tirith',warbands:[{captain:b(1,'Aragorn - Strider','Minas Tirith'),followers:[]}]},{army:'Rohan',warbands:[{captain:b(2,'Aragorn King Elessar','Rohan'),followers:[]}]}]);assert(r.errors.some(e=>/Regla del Uno/.test(e)));
 const ok=A.validateForce([{army:'Minas Tirith',warbands:[{captain:b(1,'Aragorn - Strider','Minas Tirith'),followers:[]},{captain:b(3,'Boromir of Gondor','Minas Tirith'),followers:[]}]}]);assert(!ok.errors.some(e=>/Regla del Uno/.test(e)))}
// Motores de asedio [01-p132]: uno por cada Héroe de Fortaleza o superior
{const M=require('../engine/matched');const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:0,Wi:0,Fa:0};
 const h=(i,t)=>E.mkModel(i,'good','H'+i,P,0,0,{hero:true,tier:t});const eng=i=>{const e=E.mkModel(i,'good','Trebuchet',P,0,0,{});e.siege={large:true};e.engine=true;return e};
 assert(M.validate([{captain:h(1,3),followers:[eng(2),eng(3)]}],{}).some(e=>/Motores de asedio/.test(e)));assert(!M.validate([{captain:h(1,3),followers:[eng(2)]}],{}).some(e=>/Motores de asedio/.test(e)))}
