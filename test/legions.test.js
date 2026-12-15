const L=require('../engine/legions');const assert=require('assert');
assert.strictEqual(L.LEG.length,21);
for(const l of L.LEG){assert(l.units.length>=3,l.id);assert(l.special&&l.special.length,l.id+' sin reglas especiales');for(const u of l.units)assert(u.pts>=0,l.id+u.name)}
const un=L.unresolved();
// pendientes conocidos (perfil no transcrito): Haleth, Windlance
const known=/NONE_PENDING/;
assert(un.every(x=>known.test(x)),'sin perfil inesperado: '+un.filter(x=>!known.test(x)));
const A=require('../engine/armies');assert.strictEqual(L.resolve('Dernhelm').p.page,A.profile('Eowyn Shield Maiden of Rohan').page);
console.log('legions ok',L.LEG.length,'pendientes',un.length);
{const E=require('../engine/game');
 const r=L.assembleLegion(E,'good',{legion:'rangers-of-ithilien',warbands:[{captain:{name:'Madril, Captain of Ithilien'},followers:[{name:'Rangers of Gondor',count:4},{name:'Warriors of Minas Tirith',count:2}]}]});
 assert.deepStrictEqual(r.validation.errors,[],JSON.stringify(r.validation.errors));
 assert.strictEqual(r.models.length,7);assert.strictEqual(r.models[0].name,'Madril, Captain of Ithilien');
 assert.strictEqual(r.points,55+4*8+2*7);
 // una legión no puede aliarse
 assert.strictEqual(require('../engine/armies').forceLevel(['Rangers of Ithilien','Minas Tirith']),'impossible');
 console.log('assembleLegion ok',r.points);}
{const E=require('../engine/game');
 const r=L.assembleLegion(E,'good',{legion:'rangers-of-ithilien',warbands:[{captain:{name:'Madril, Captain of Ithilien'},followers:[{name:'Rangers of Gondor',count:2},{name:'Warriors of Minas Tirith',count:1}]}]});
 const rg=r.models.filter(m=>/Rangers of Gondor/.test(m.name)),wm=r.models.find(m=>/Warriors of Minas/.test(m.name));
 assert(rg.length===2&&rg.every(m=>m.sr['Woodland Creature']),'Experienced Trackers');assert(!wm.sr['Woodland Creature']);
 const f=L.assembleLegion(E,'evil',{legion:'fell-beings-of-mirkwood',warbands:[{captain:{name:'Razgush, War Leader of the North'},followers:[{name:'Orc Warrior',count:3}]}]});
 assert(f.models.every(m=>(m.sr.Hatred||[]).includes('Elf'))&&f.models[1].sr['Woodland Creature']);
 console.log('grants ok; ganchos pendientes',L.HOOKS_PENDING.length)}
{const E=require('../engine/game'),AB=require('../engine/armybonus');
 const r=L.assembleLegion(E,'good',{legion:'riders-of-theoden',warbands:[{captain:{name:'Theoden, King of Rohan with armoured horse, heavy armour and shield'},followers:[{name:'Rider of Rohan',count:1}]}]});
 const S={models:[],bonus:null};r.install(S);assert(S.bonus.good.has('rohanChargeStrength')&&S.bonus.good.get('rohanChargeStrength')===r.legion.name);
 const m=r.models[1];assert.strictEqual(AB.chargeStr(S,Object.assign(m,{charged:true,cav:true})),1);
 console.log('hooks ok');}
{const AB=require('../engine/armybonus'),E=require('../engine/game');
 const r=L.assembleLegion(E,'good',{legion:'defenders-of-helms-deep',warbands:[{captain:{name:'Aragorn - Strider with armour'},followers:[]}]});
 const S={models:[],bonus:null};r.install(S);const m=r.models[0];
 assert.strictEqual(AB.volleyRange(S,Object.assign(m,{moved:0,missile:'Elf bow'}),{range:24}),6);
 assert.strictEqual(AB.volleyRange(S,Object.assign(m,{moved:2}),{range:24}),0);
 const n=L.assembleLegion(E,'evil',{legion:'assault-on-lothlorien',warbands:[{captain:{name:'Muzgur, Orc Shaman'},followers:[]}]});
 const S2={models:[],bonus:null};n.install(S2);assert(S2.darkNight===true);console.log('volley/night ok')}
{const AB=require('../engine/armybonus'),E=require('../engine/game');
 const r=L.assembleLegion(E,'evil',{legion:'assault-on-lothlorien',warbands:[{captain:{name:'Muzgur, Orc Shaman'},followers:[{name:'Orc Warrior',count:2},{name:'Moria Goblin Warrior',count:1}]}]});
 const S={models:[],bonus:null};r.install(S);const [mz,o1,o2,g1]=r.models;
 const v=E.mkModel?null:null;
 const foe={side:'good',alive:true,kw:['Man'],supporter:false};
 S.models=[...r.models];
 S.curFight=[o1,o2,foe];assert.strictEqual(AB.legionPlus(S,o1,foe),1,'2 vs 1: superados');
 S.curFight=[o1,foe,{side:'good',alive:true,kw:[]}];assert.strictEqual(AB.legionPlus(S,o1,foe),0,'1 vs 2');
 S.curFight=[o1,o2,Object.assign({},foe,{})];o2.supporter=true;assert.strictEqual(AB.legionPlus(S,o1,foe),0,'apoyo no cuenta (1 vs 1)');
 const u=L.assembleLegion(E,'evil',{legion:'uglugs-scouts',warbands:[{captain:{name:'Ugluk'},followers:[{name:'Uruk-hai Scout',count:1},{name:'Orc Warrior',count:1}]}]});
 {const SU={models:[...u.models],bonus:null};u.install(SU);const [ug,sc,ow]=u.models;const foe2={side:'good',alive:true,kw:['Man']};
  SU.curFight=[ug,ow,foe2];assert.strictEqual(AB.legionPlus(SU,ow,foe2),1,'Orco con Uruk-hai');assert.strictEqual(AB.legionPlus(SU,ug,foe2),1,'Uruk-hai con Orco');
  SU.curFight=[ow,foe2];assert.strictEqual(AB.legionPlus(SU,ow,foe2),0,'Orco solo');}
 console.log(u.models.map(m=>m.name+':'+(m.kw||[]).join('/')).join(' ; '));
 console.log('combate legion ok')}
{const AB=require('../engine/armybonus'),E=require('../engine/game');
 const r=L.assembleLegion(E,'good',{legion:'defenders-of-helms-deep',warbands:[{captain:{name:'Theoden, King of Rohan with heavy armour'},followers:[{name:'Warrior of Rohan',count:1}]}]});
 const S={models:[...r.models],bonus:null};r.install(S);const [th,w]=r.models;
 for(const m of r.models){m.alive=true;m.side='good';m.pos={x:0,y:0};m.r=0.5}w.pos={x:3,y:0};
 AB.bind({broken:()=>true,gap:(p,q)=>Math.hypot(p.pos.x-q.pos.x,p.pos.y-q.pos.y)-p.r-q.r,engaged:()=>false});
 assert.strictEqual(AB.courageBonus(S,w),1);assert(AB.legionCourageReroll(S,w));w.pos={x:20,y:0};assert(!AB.legionCourageReroll(S,w));
 const mw=L.assembleLegion(E,'good',{legion:'men-of-the-west',warbands:[{captain:{name:'Aragorn, King Elessar'},followers:[]}]});
 const S3={models:[...mw.models],bonus:null};mw.install(S3);for(const m of mw.models){m.alive=true;m.side='good'}
 assert(AB.legionAutoCourage(S3,mw.models[0]));mw.models[0].alive=false;assert(!AB.legionAutoCourage(S3,mw.models[0]));
 console.log('valor legion ok')}
{const AB=require('../engine/armybonus'),E=require('../engine/game');
 const r=L.assembleLegion(E,'good',{legion:'riders-of-eomer',warbands:[{captain:{name:'Eomer, Marshal of the Riddermark on horse'},followers:[{name:'Rider of Rohan',count:1}]}]});
 const S={models:[...r.models],bonus:null};r.install(S);const [eo,rd]=r.models;
 for(const m of r.models){m.alive=true;m.side='good';m.pos={x:0,y:0};m.r=0.5}rd.pos={x:8,y:0};
 AB.bind({gap:(p,q)=>Math.hypot(p.pos.x-q.pos.x,p.pos.y-q.pos.y)-p.r-q.r,broken:()=>false,engaged:()=>false});
 Object.assign(rd,{charged:true,cav:true});assert.strictEqual(AB.chargeStr(S,rd),1,'To the King');rd.pos={x:20,y:0};assert.strictEqual(AB.chargeStr(S,rd),0);
 const dm=L.assembleLegion(E,'evil',{legion:'assault-on-lothlorien',warbands:[{captain:{name:'Muzgur, Orc Shaman'},followers:[]}]});
 const S4={models:[...dm.models],bonus:null};dm.install(S4);assert(AB.legionCastReroll(S4,dm.models[0]));
 console.log('eomer/darkmagics ok')}
{const AB=require('../engine/armybonus'),E=require('../engine/game');
 const b=L.assembleLegion(E,'good',{legion:'the-beornings',warbands:[{captain:{name:'Beorn'},followers:[{name:'Beorning',count:1}]}]});
 const SB={models:[...b.models],bonus:null};b.install(SB);const [bo,bn]=b.models;
 assert.strictEqual(AB.bearIgnoreWound(SB,bn),0);bn.kw=[...bn.kw,'Bear'];assert.strictEqual(AB.bearIgnoreWound(SB,bn),5);
 const d=L.assembleLegion(E,'evil',{legion:'army-of-dunland',warbands:[{captain:{name:'Thrydan Wolfsbane'},followers:[{name:'Dunlending Warrior',count:1}]}]});
 const SD={models:[...d.models],bonus:null};d.install(SD);assert.strictEqual(AB.bannerRange(SD,d.models[1]),6);
 assert.strictEqual(AB.bannerRange({models:[],bonus:null},d.models[1]),3);
 console.log('bear/banner ok')}
{const AB=require('../engine/armybonus'),E=require('../engine/game');
 const h=L.assembleLegion(E,'evil',{legion:'host-of-the-dragon-emperor',warbands:[{captain:{name:'Easterling Captain'},followers:[{name:'Easterling Warrior',count:1}]}]});
 const SH={models:[...h.models],bonus:null};h.install(SH);const [cap,wr]=h.models;
 console.log(cap.kw.join('/'));assert(AB.easterlingDuelReroll(SH,cap),'héroe Easterling');assert(!AB.easterlingDuelReroll(SH,wr),'guerrero no');console.log('easterling duel ok')}
{const AB=require('../engine/armybonus'),E=require('../engine/game');
 const mk=n=>L.assembleLegion(E,'evil',{legion:'assault-upon-helms-deep',warbands:[{captain:{name:'Uruk-hai Captain'},followers:[{name:'Uruk-hai Warrior',count:n}]}]});
 const ok=mk(18);assert.deepStrictEqual(ok.validation.errors.filter(e=>/seguidores/.test(e)),[],'18 permitidos con Isengard Hordes');
 const bad=mk(19);assert(bad.validation.errors.some(e=>/seguidores/.test(e)),'19 no');
 const S={models:[...ok.models],bonus:null};ok.install(S);const cap=ok.models[0];AB.legionLeader(S,cap);
 assert.strictEqual(cap.P.A,3);assert.strictEqual(cap.P.W,3);assert.strictEqual(cap.wounds,3);console.log('uruk legion ok')}
{const AB=require('../engine/armybonus'),E=require('../engine/game');
 AB.bind({gap:(p,q)=>Math.hypot(p.pos.x-q.pos.x,p.pos.y-q.pos.y)-p.r-q.r,broken:()=>false,engaged:()=>false});
 const f=L.assembleLegion(E,'good',{legion:'men-of-the-west',warbands:[{captain:{name:'Aragorn, King Elessar'},followers:[{name:'Warrior of Minas Tirith',count:2}]}]});
 const S={models:[...f.models],bonus:null,turn:3,decide:(k,c,o)=>o[o.length-1],emit(){},powerUsed:null};f.install(S);
 f.models.forEach((m,i)=>{m.alive=true;m.side='good';m.pos={x:i*8,y:0};m.r=0.5});f.models[2].pos={x:30,y:0};
 AB.legionFightStart(S);
 assert.strictEqual(AB.legionFightBonus(S,f.models[1]),1,'a 8" +1 F');assert.strictEqual(AB.legionFightBonus(S,f.models[2]),0,'a 30" no');
 AB.legionFightStart(S);const used=Object.keys(S.powerUsed).length;assert.strictEqual(used,1,'una vez por partida');
 S.turn=4;assert.strictEqual(AB.legionFightBonus(S,f.models[1]),0,'solo ese turno');
 const d=L.assembleLegion(E,'evil',{legion:'army-of-dunland',warbands:[{captain:{name:'Thrydan Wolfsbane'},followers:[{name:'Dunlending Warrior',count:1}]}]});
 const S2={models:[...d.models],bonus:null,turn:2,decide:(k,c,o)=>o[o.length-1],emit(){}};d.install(S2);d.models.forEach((m,i)=>{m.alive=true;m.side='evil';m.pos={x:i*3,y:0};m.r=0.5});
 AB.legionFightStart(S2);assert.strictEqual(AB.legionPlus(S2,d.models[1],{side:'good',kw:[]}),1,'war cry +1 herir');
 console.log('poderes ok')}
{const E=require('../engine/game');
 const g=L.assembleLegion(E,'good',{legion:'grey-company',warbands:[{captain:{name:'Aragorn - Strider',options:['Armour']},followers:[]}]});
 assert.strictEqual(g.points,165,'Anduril gratis');assert(g.models[0].sr['Anduril, Flame of the West']);
 const d=L.assembleLegion(E,'evil',{legion:'host-of-the-dragon-emperor',warbands:[{captain:{name:'Easterling Dragon Knight'},followers:[{name:'Easterling Warrior',count:3,options:['Upgrade to Black Dragon']}]},{captain:{name:'Easterling Captain'},followers:[{name:'Easterling Warrior',count:2,options:['Upgrade to Black Dragon']}]}]});
 const base=65+3*7+50+2*7;assert.strictEqual(d.points,base+2*2,'solo la banda del Caballero Dragón es gratis (la otra paga 2 c/u)');
 const u=L.assembleLegion(E,'evil',{legion:'uglugs-scouts',warbands:[{captain:{name:'Ugluk'},followers:[{name:'Uruk-hai Scout',count:1,marauders:true},{name:'Orc Warrior',count:1}]},{captain:{name:'Mauhur'},followers:[{name:'Uruk-hai Scout',count:1}]}]});
 assert.strictEqual(u.models[0].P.Mv,8);assert.strictEqual(u.models[1].P.Mv,8,'Marauders gratis');assert.notStrictEqual(u.models[4].P.Mv,8,'sin marcar no mejora');
 console.log('gratis ok')}
{const AB=require('../engine/armybonus'),E=require('../engine/game');
 const h=L.assembleLegion(E,'good',{legion:'helms-guard',warbands:[{captain:{name:'Helm Hammerhand'},followers:[{name:'Warrior of Rohan',count:1,options:['Throwing spears']}]}]});
 const S={models:[...h.models],bonus:null};h.install(S);const [hm,w]=h.models;
 assert(hm.sr['Mighty Hero']);console.log(w.missile,w.kw.join('/'));
 assert(AB.throwAsSpear(S,w),'lanza arrojadiza como lanza');w.fired=true;assert(!AB.throwAsSpear(S,w),'ya lanzó');console.log('suthburg ok')}
{const E=require('../engine/game');
 const d=L.assembleLegion(E,'good',{legion:'defenders-of-helms-deep',warbands:[{captain:{name:'Haleth, son of Hama'},followers:[]}]});
 const hm=d.models[0];console.log('Haleth',hm.P.D,hm.missile,hm.heroic||hm.actions,Object.keys(hm.sr).join(','),d.points,JSON.stringify(d.pending));
 assert.strictEqual(hm.P.D,4,'D del perfil sin duplicar armadura');assert(/bow/i.test(hm.missile||''));assert(hm.actions.includes('Heroic Defence'));
 console.log('hobbit rules ok')}
// Venom-back Spiders (Assault on Lothlorien): con Ashrak, Arana Gigante -> Venom gratis (solo si se elige la mejora)
{const mk=o=>L.assembleLegion(require('../engine/game'),'evil',{legion:'assault-on-lothlorien',warbands:[{captain:{name:'Ashrak'},followers:[{name:'Giant Spider',count:2,options:o}]}]});
 const a=mk(['Venom-back Spiders']),b=mk([]);assert(a.models.filter(m=>/Giant Spider/.test(m.name)).every(m=>m.sr.Venom&&m.venomBack));assert(b.models.every(m=>!(m.sr&&m.sr.Venom)));assert.strictEqual(a.points,b.points)}
