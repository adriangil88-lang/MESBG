'use strict';
// Legendary Legions (doc14 p100-101): listas independientes, sin alianzas ni Bonus de Ejército.
const fs=require('fs'),path=require('path');
const A=require('./armies'),H=require('./hobbit');
const rd=f=>fs.readFileSync(path.join(__dirname,'..','data',f),'utf8').split('\n').filter(Boolean).map(JSON.parse);
const LEG=rd('legions.jsonl');
const norm=H.norm;
function legion(id){return LEG.find(l=>l.id===id||norm(l.name)===norm(id))||null}
function cands(name){const o=[name];let n=name.replace(/\s*&\s*.*$/,'');o.push(n);
 n=name.replace(/,?\s+(with|on)\s+.*$/i,'');o.push(n);o.push(n.replace(/,.*$/,''));o.push(name.replace(/,.*$/,''));o.push(n.replace(/\s+-\s+/,' '));return [...new Set(o.filter(Boolean))]}
function resolve(name){for(const c of cands(name)){const r=resolve1(c);if(r)return r}return null}
const EX=[...rd('armies_stats.jsonl').map(e=>({src:'stats',p:e})),...rd('armies_siege.jsonl').map(e=>({src:'siege',p:e}))];
const ALIAS={'woses warrior':'Woses Warriors','beregond':'Beregond Guard of the Citadel','easterling kataphrakt':'Easterling Kataphrakts','warg marauder':'Warg Marauder - Moria Goblin','rider of the dead':'Riders of the Dead','dernhelm':'Eowyn Shield Maiden of Rohan'};
function extra(name){const k=norm(ALIAS[norm(name)]||name);return EX.find(e=>norm(e.p.name)===k)||EX.find(e=>norm(e.p.name).startsWith(k))||null}
function resolve1(name){const al=ALIAS[norm(name)];if(al&&al!==name){const r=resolve0(al)||extra(al);if(r)return r}const r=resolve0(name);return r||extra(name)}
function resolve0(name){const hb=H.load();try{return {src:'armies',p:A.profile(name)}}catch(e){}
 const h=hb.byName(name);const f=Array.isArray(h)?h[0]:h;return f?{src:'hobbit',p:f}:null}
function unresolved(){const out=[];for(const l of LEG)for(const u of l.units)if(!resolve(u.name))out.push(l.id+': '+u.name);return out}

// Bando de cada legión (por su contenido)
const EVIL=new Set(['army-of-gothmog','wolves-of-isengard','uglugs-scouts','assault-upon-helms-deep','army-of-dunland','host-of-the-dragon-emperor','fell-beings-of-mirkwood','assault-on-lothlorien','lurtzs-scouts','depths-of-moria','the-black-riders','cirith-ungol']);
const alignOf=l=>EVIL.has(l.id)?'evil':'good';
// Mejoras gratuitas por regla de legión
const FREE_OPT={'grey-company':{who:/^Aragorn/i,opt:'Anduril, Flame of the West'},'return-of-the-king':{who:/^Aragorn/i,opt:'Anduril, Flame of the West'}};
// Equipo base del perfil (texto WARGEAR) -> opciones de coste 0 reconocibles por el motor
function parseGear(t){const out=[];for(let x of String(t||'').split(/,|\band\b|;/)){x=x.trim().replace(/^[*•\s]+|[.\s]+$/g,'');if(!x)continue;
  const low=x.toLowerCase();let name=null;
  if(/^(a )?shields?$/.test(low))name='Shield';
  else if(/^heavy .*armou?r$|^heavy armou?r$|^(dwarf )?heavy armou?r/.test(low))name='Heavy armour';
  else if(/armou?r$/.test(low))name='Armour';
  else if(/\bbow$|^longbow$/.test(low)&&require('./tables').MISSILE[x.replace(/^\w/,c=>c.toUpperCase())])name=x.replace(/^\w/,c=>c.toUpperCase());
  else if(/^throwing (spears|axes|daggers)$/.test(low))name=x.replace(/^\w/,c=>c.toUpperCase());
  else if(/^(spear|pike|lance|war spear|two-handed (axe|weapon|mace|flail|club))s?$/.test(low))name=x.replace(/^\w/,c=>c.toUpperCase());
  if(name&&!out.includes(name))out.push(name)}return out}
const TIER=[['hero of legend',1],['hero of valour',2],['hero of fortitude',3],['minor hero',4],['independent hero',5]];
const parseF=f=>{const[a,b]=String(f).split('/');return{F:+a,Sh:b?parseInt(b):7}};
// Adapta un perfil Hobbit/stats al formato del catálogo. Reglas especiales/hazañas: pendientes de transcribir (ver PROGRESO)
function adapt(r,u,l){const p=r.p;if(r.src==='armies'){const e=JSON.parse(JSON.stringify(p));e.pts=u.pts;if(u.opts)e.options=Object.entries(u.opts).map(([name,pts])=>({name,pts}));const fo=FREE_OPT[l.id];if(fo&&fo.who.test(u.name)){const orig=(p.options||[]).find(o=>o.name===fo.opt);if(orig)e.options=[...(e.options||[]).filter(o=>o.name!==fo.opt),Object.assign({},orig,{pts:0})]}return e}
  const f=parseF(p.F||p.fight),kw=(p.kw||[]).slice();const hero=!!(u.hero||p.hero);
  let tier=null;if(hero){const k=kw.map(x=>x.toLowerCase());tier=(TIER.find(t=>k.includes(t[0]))||[0,3])[1]}
  const P={Mv:p.Mv,F:f.F,Sh:f.Sh,S:p.S,D:p.D,A:p.A,W:p.W,C:p.C,M:p.M||0,Wi:p.Wi||0,Fa:p.Fa||0};
  const R=p.rules;const W=require('./wargear');
  const gear=R?parseGear(R.wargear):[];let dAdj=0;for(const g of gear){const k=A.classifyOption(g);if(k.kind==='shield')dAdj+=1;else if(k.kind==='armour')dAdj+=W.armourBonus(k.armour==='mithril'?'heavy':k.armour,null)}
  P.D-=dAdj;   // la D del perfil ya incluye el equipo base; al aplicarlo como opción de coste 0 vuelve a sumarse
  const options=[...Object.entries(u.opts||{}).map(([name,pts])=>({name,pts})),...gear.map(name=>({name,pts:0,base:true}))];
  return{pts:u.pts,kw,P,hero,tier,wargear:R?R.wargear:'',heroic:R?R.heroic.slice():[],options,sr:R?R.std.slice():[],abilities:R?R.rules.map(x=>({name:x.name,type:'',effect:x.text})):[],baseGear:gear,pendingRules:!R}}
function register(l){A.registerArmy(l.name,alignOf(l));const keys={};
  if(l.units.some(u=>/Demolition Team/i.test(u.name))){   // Equipo de Demolición [doc15-p182]: 2 Guerreros + 1 Berserker con antorcha + la Carga (objeto inanimado D7, 3 Heridas) por 80 pts en total
    const du=l.units.find(u=>/Demolition Team/i.test(u.name)),pc=(du.pts||80)-(2*((l.units.find(u=>u.name==='Uruk-hai Warrior')||{}).pts||9)+((l.units.find(u=>u.name==='Uruk-hai Berserker')||{}).pts||15));
    A.registerCat('Demolition charge (legion)',{pts:pc,kw:['Object'],P:{Mv:0,F:0,Sh:7,S:0,D:7,A:0,W:3,C:0,I:0,M:0,Wi:0,Fa:0},hero:false,tier:null,wargear:'',heroic:[],options:[],sr:[],abilities:[],baseGear:[],pendingRules:false});keys[du.name]='__team';keys.__charge='Demolition charge (legion)'}
  for(const u of l.units){const r=resolve(u.name);if(!r||r.src==='siege'){continue}const key=`${l.id}::${u.name}`;A.registerCat(key,adapt(r,u,l));keys[u.name]=key}
  // reindexar
  return keys}
// spec: {legion, warbands:[{captain:{name,options}, followers:[{name,count,options}]}]}
function assembleLegion(E,side,spec,M){const l=legion(spec.legion);if(!l)throw new Error('Legión desconocida: '+spec.legion);const keys=register(l);
  const fo=FREE_OPT[l.id];
  const teamName=Object.keys(keys).find(n=>keys[n]==='__team');
  if(teamName)spec=Object.assign({},spec,{warbands:spec.warbands.map(w=>Object.assign({},w,{followers:(w.followers||[]).flatMap(f=>f.name!==teamName?[f]:Array.from({length:f.count||1}).flatMap(()=>[{name:'Uruk-hai Warrior',count:2,team:'warrior'},{name:'Uruk-hai Berserker',count:1,team:'brand'},{name:'__charge',count:1,team:'charge'}]))}))});
  const m=n=>{if(!keys[n.name]||keys[n.name]==='__team')throw new Error(`${l.name}: unidad no disponible: ${n.name}`);const o=Object.assign({},n,{name:keys[n.name]});
    if(fo&&fo.who.test(n.name)&&!(o.options||[]).includes(fo.opt))o.options=[...(o.options||[]),fo.opt];
    if(l.id==='the-black-riders'&&!(o.options||[]).includes('Horse'))o.options=[...(o.options||[]),'Horse'];   // siempre montados [17-p104]
    const ce=A.CAT[keys[n.name]];if(ce&&ce.baseGear&&ce.baseGear.length)o.options=[...ce.baseGear.filter(g=>!(o.options||[]).includes(g)),...(o.options||[])];return o};
  const sp={contingents:[{army:l.name,warbands:spec.warbands.map(w=>({captain:m(w.captain),followers:(w.followers||[]).map(m)}))}]};
  const out=A.assembleForce(E,side,sp,M);for(const x of out.models)x.name=String(x.name).split('::').pop();
  out.legion=l;out.grants=grants(l,out.models);
  // modelos en orden: por banda, capitán y luego seguidores (count)
  const ent=[];for(const w of spec.warbands){ent.push({e:w.captain,cap:true,w});for(const f of w.followers||[])for(let i=0;i<(f.count||1);i++)ent.push({e:f,cap:false,w})}
  ent.forEach((x,i)=>{const mo=out.models[i];if(!mo||!x.e.team)return;
    if(x.e.team==='brand')mo.brand=true;   // antorcha: no puede usar arma a dos manos [doc15-p182]
    if(x.e.team==='charge'){mo.name='Carga de demolición';mo.charge={army:(out.models[i-1]||{}).army,dud:0,det:false};mo.inert=true;mo.r=1;mo.moveAllow=0;mo.P.Mv=0;mo.P0.Mv=0}});
  if(l.id==='host-of-the-dragon-emperor'){   // The Dragon Cults: Black Dragon gratis en bandas del Emperador o de Caballeros Dragón
    ent.forEach((x,i)=>{const mo=out.models[i];if(x.cap||!mo)return;const cn=x.w.captain.name;
      if(/Dragon Emperor|Dragon Knight/i.test(cn)&&/^Easterling (Warrior|Kataphrakt)/i.test(x.e.name)&&(x.e.options||[]).some(o=>/Black Dragon/i.test(o))){mo.pts-=2;out.points-=2;mo.blackDragonFree=true}})}
  if(l.id==='assault-on-lothlorien'){   // Venom-back Spiders [02-p158 + doc16-p98]: con Ashrak, las Arañas Gigantes mejoran gratis a Venom-back (regla Venom)
    const ash=ent.some(x=>/^Ashrak/i.test(x.e.name));
    ent.forEach((x,i)=>{const mo=out.models[i];if(!ash||!mo||x.cap||!/^Giant Spider/i.test(x.e.name)||!(x.e.options||[]).some(o=>/Venom-back/i.test(o)))return;mo.sr=mo.sr||{};mo.sr.Venom=true;mo.venomBack=true})}
  if(l.id==='uglugs-scouts'||l.id==='lurtzs-scouts'){   // Their Pace has Quickened / Relentless March [17-p100]
    const hasM=out.models.some(x=>/^Mauhur/i.test(x.name));
    out.models.forEach((mo,i)=>{if(/^(Ugluk|Uruk-hai Scout Captain|Uruk-hai Drummer)/i.test(mo.name)||(l.id==='lurtzs-scouts'&&/^Lurtz/i.test(mo.name))){mo.P.Mv=8;mo.P0.Mv=8;mo.moveAllow=8}
      const x=ent[i];if(hasM&&x&&!x.cap&&x.e.marauders&&/^Uruk-hai Scout$/i.test(mo.name)){mo.P.Mv=8;mo.P0.Mv=8;mo.moveAllow=8;mo.marauder=true}})}
  if(l.id==='breaking-of-the-fellowship'){for(const mo of out.models){mo.sr=mo.sr||{};mo.sr['Stalk Unseen']=true;mo.blessingGaladriel=true;mo.fortify=true}   // todos ganan Capa élfica gratis [17-p96]
    for(const mo of out.models){const g=GIFTS[(mo.name.match(/^(Frodo|Samwise|Meriadoc|Peregrin|Aragorn|Legolas|Gimli|Boromir)/)||[])[1]];if(g)g(mo)}}
  if(l.id==='the-black-riders'){for(const mo of out.models){if(/^The Witch-king/i.test(mo.name)){mo.tier=1;mo.kw=(mo.kw||[]).filter(k=>k!=='Hero of Fortitude'&&k!=='Hero of Valour'&&k!=='Hero of Legend');mo.kw.push('Hero of Legend')}   // Rey Brujo: Héroe de Leyenda [17-p104]
      if((mo.kw||[]).includes('Ringwraith'))mo.powers=(mo.powers||[]).concat([{name:'Immobilise/Transfix',cast:3,range:12,free:true,screech:true}])}   // Screech of the Nazg\u00fbl: Transfix Canalizado autom\u00e1tico (6) una vez por partida [17-p104]   // The Will of Sauron: sin pérdida de Voluntad en combate
    if(out.models.length>9)out.validation.errors.push('Máximo nueve modelos [17-p104]')}
  if(l.id==='cirith-ungol'){const heroes=out.models.filter(x=>x.hero);out.validation=out.validation||{errors:[]};
    {const caps=(out.contingents[0].warbands||[]).map(w=>w.captain&&w.captain.name||'');const inc=(re)=>out.models.some(x=>re.test(x.name||''))||caps.some(c=>re.test(c));
      if(!inc(/^Shagrat/i))out.validation.errors.push('Una fuerza de Cirith Ungol debe incluir siempre a Shagrat [17-p106]');
      if(!inc(/^Gorbag/i))out.validation.errors.push('Una fuerza de Cirith Ungol debe incluir siempre a Gorbag [17-p106]');
      const lead=(out.contingents[0].warbands||[])[0];if(lead&&lead.captain&&!/^Shagrat/i.test(lead.captain.name||''))out.validation.errors.push('Shagrat es siempre el l\u00edder del ej\u00e9rcito [17-p106]')}
    for(const w of (out.contingents[0].warbands||[])){const c=w.captain;if(!c||!c.hero)continue;for(const f of w.followers||[]){const orcW=/^Orc Warrior/i.test(f.name),urW=/^Mordor Uruk-hai$/i.test(f.name);if(orcW&&!(/Orc/i.test(c.name)&&!/Uruk/i.test(c.name)&&!/Shagrat/i.test(c.name)))out.validation.errors.push('Solo los Héroes Orcos pueden liderar Guerreros Orcos [17-p106]');if(urW&&!/Shagrat|Uruk-hai Captain/i.test(c.name))out.validation.errors.push('Solo los Héroes Uruk-hai pueden liderar Uruk-hai [17-p106]')}}}
  const hk=LEGION_HOOKS[l.id]||[];const base=out.install;const AB=require('./armybonus');
  out.install=S=>{base(S);if(l.id==='assault-on-lothlorien')S.darkNight=true;if(hk.length)AB.activate(S,side,l.name,hk,true)};out.hooks=hk;return out}

// Reglas de legión que conceden reglas especiales o cambian el perfil (aplicadas al montar). Las condicionales en partida quedan como ganchos pendientes (HOOKS_PENDING).
const kw=(m,k)=>(m.kw||[]).some(x=>norm(x)===norm(k));
const nm=(m,re)=>re.test(m.name||'');
const GIFTS={Frodo:m=>{m.sr['Light of Earendil']=true;m.powers=(m.powers||[]).concat([{name:'Blinding Light',cast:3,range:12,freeWill:true}])},Samwise:m=>{m.sr['Elven Rope']=true},Meriadoc:m=>{m.sr['Daggers of the Noldorin']=true},Peregrin:m=>{m.sr['Daggers of the Noldorin']=true},
 Aragorn:m=>{m.sr['Elven Dagger']=true;const b=m.sr.Bane;m.sr.Bane=[].concat(Array.isArray(b)?b:(typeof b==='string'?[b]:[]),['Uruk-hai'])},Legolas:m=>{m.sr['Bow of the Galadhrim']=true},Gimli:m=>{m.sr['Galadriels Locks']=true;m.locksLeft=3},Boromir:m=>{m.sr['Woodland Creature']=true}};   // [17-p96] Gifts of Galadriel
const GRANTS={
 'rangers-of-ithilien':[{sel:m=>nm(m,/Rangers of Gondor/i),sr:{'Woodland Creature':true}}],
 'grey-company':[{sel:()=>true,sr:{'Woodland Creature':true}}],
 'lurtzs-scouts':[{sel:()=>true,sr:{'Woodland Creature':true}},{sel:m=>/^Lurtz/i.test(m.name),sr:{'A Worthy Foe':true,'Shield Throw':true}}],
 'return-of-the-king':[{sel:m=>nm(m,/King of the Dead/i),sr:{'Harbinger of Evil':true}}],
 'theodreds-guard':[{sel:()=>true,sr:{'Sworn Protector':'Theodred'}}],
 'uglugs-scouts':[{sel:()=>true,sr:{'Woodland Creature':true}}],
 'army-of-dunland':[{sel:m=>kw(m,'Dunlending'),sr:{Hatred:['Rohan']}}],
 'army-of-dale':[{sel:()=>true,sr:{'Sworn Protector':'Brand'}},{sel:m=>nm(m,/^(Captains? of Dale|Warriors? of Dale)/i),stat:{Sh:3}}],
 'the-beornings':[{sel:()=>true,sr:{'Resistant to Magic':true}},{sel:m=>/^(Beorn|Grimbeorn)/i.test(m.name),sr:{'Skin-changer free':true}}],
 'fell-beings-of-mirkwood':[{sel:m=>kw(m,'Infantry'),sr:{'Woodland Creature':true}},{sel:()=>true,sr:{Hatred:['Elf']}}],
 'assault-upon-helms-deep':[],
 'helms-guard':[{sel:m=>/^Helm/i.test(m.name),sr:{'Mighty Hero':true}}],
};
// Reglas de legión que reutilizan un gancho ya existente del motor (armybonus.js)
const LEGION_HOOKS={'riders-of-theoden':['rohanChargeStrength','deathPower'],'army-of-dunland':['dunlendingPride','dunlendingWarCry'],'the-beornings':['greatResilience','chargeOfBear','fuelledByFury'],'fell-beings-of-mirkwood':['warLeader'],'army-of-gothmog':['tyrannicalRule','destructionOfMen'],'riders-of-eomer':['toTheKing','lookToSun'],'return-of-the-king':['fightForUs'],'cirith-ungol':['animosity','rivalsForPower','shelobSweeter','shelobHungry'],'breaking-of-the-fellowship':['fellowshipFearlessFrodo','fellowshipNeverBroken','bondOfFellowship'],'depths-of-moria':['dominionBalrog','balrogShadow'],'the-black-riders':['terrorNight','willOfSauron','huntRingbearer'],'wolves-of-isengard':['leaderOfPack','ambush','scouts'],'men-of-the-west':['thisDayWeFight','forFrodo'],'assault-on-lothlorien':['ruthlessSavagery','darkMagics'],'uglugs-scouts':['animosity'],'paths-of-the-druadan':['killOrcFolk','knowAllPaths','waypoints'],'defenders-of-erebor':['longStandingAlliance','royalBloodlines','bondForged','heirsKingdoms'],'defenders-of-helms-deep':['helmsDeepVolley','fallBackKeep','spearOrThrow'],'theodreds-guard':['spearOrThrow','riderTheodred'],'helms-guard':['spearOrThrow','kingOfRohan'],'assault-upon-helms-deep':['isengardBroken66','commanderUruk','breakWalls'],'host-of-the-dragon-emperor':['easterlingBrokenCourage','easterlingRerollEnd','easterlingHeroesDuel']};
function grants(l,models){const out=[];for(const r of GRANTS[l.id]||[])for(const m of models){if(!r.sel(m))continue;
  if(r.sr)Object.assign(m.sr,r.sr);if(r.stat)for(const k in r.stat){m.P[k]=r.stat[k];m.P0[k]=r.stat[k]}out.push({id:m.id,legion:l.id})}return out}
// Reglas especiales de legión aún sin motor (condicionales en partida): nombre -> legión
const HOOKED=/^(Fight in Ranks|Defend the Suthburg|The Heir of Isildur|The Dragon Cults|Their Pace has Quickened|Death!|For Frodo!|Dunlending War Cry|Commander of the Uruk-hai|The Isengard Hordes|Heroes of the Easterlings|Dunlending Pride|Great Resilience|To The King|Dark Magics|This Day We Fight|Fall Back to the Keep|Ruthless Savagery|Animosity|Kill Orc-folk|Long-standing Alliance|Give them a Volley|Cover of Darkness|Ride for Ruin|You do not know Pain|No Quarter was Asked)/i;const HOOKS_PENDING=[];for(const l of LEG){const g=new Set((GRANTS[l.id]||[]).length?l.special.filter(s=>/Woodland|Sworn|Hatred|Harbinger|Resistant|Skilled/i.test(s.text)||/Woodland|Sworn|Hatred|Harbinger|Resistant|Skilled/i.test(s.name)).map(s=>s.name):[]);
  for(const s of l.special)if(!g.has(s.name)&&!HOOKED.test(s.name))HOOKS_PENDING.push(l.id+': '+s.name)}
module.exports={LEG,legion,resolve,unresolved,assembleLegion,register,alignOf,GRANTS,HOOKS_PENDING};
