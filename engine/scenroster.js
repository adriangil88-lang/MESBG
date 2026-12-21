'use strict';
// Construye los participantes de un escenario del libro a partir de su lista impresa (PART) y prepara la partida.
const E=require('./game'),A=require('./armies');
const ALIAS={'Meriadoc, Knight of the Mark':'Meriadoc Brandybuck, Knight of the Mark','Peregrin, Guard of the Citadel':'Peregrin Took, Guard of the Citadel','Aragorn - King Elessar':'Aragorn - King Elessar','Abrakhan Guard':'Abrakhan Merchant Guard','Guritz, Master of the Reserves':'Guritz, Master of Reserves','Sharkey & Worm':'Sharkey','Holfoot Bracegirdle, Shirriff-leader':'Holfoot Bracegirdle','Robin Smallburrow, Hobbit Shirriff':'Robin Smallburrow','Sid Briarthorn, Ruffian Chief':'Sid Briarthorn','Rowan Thistlewood, Ruffian Enforcer':'Rowan Thistlewood','Farmer Maggot with Grip, Fang and Wolf':'Farmer Maggot',
  'Ringwraiths':'Ringwraith','Riders of Rohan':'Rider of Rohan','Zagdish, Orc Captain':'Zagdush Orc Captain','Delgamar, Gatemaster of Umbar':'Delga Mar Gatemaster of Umbar','Dalamyr, Fleetmaster of Umbar':'Dalamyr Fleetmaster of Umbar','Beregond':'Beregond Guard of the Citadel','Heralds of the Dead':'Herald of the Dead','Warriors of the Dead':'Warrior of the Dead','Clansmen of Lamedon':'Clansmen of Lamedon','Corsairs of Umbar':'Corsair of Umbar','Corsair Bo\'suns':"Corsair Bo'sun",'Corsair Arbalesters':'Corsair Arbalester','Corsair Reavers':'Corsair Reaver','Corsair Captains':'Corsair Captain','Mordor Orc Warriors':'Orc Warrior','Orc Captains':'Orc Captain','Knights of Minas Tirith':'Knight of Minas Tirith','Orc Trackers':'Orc Tracker','Morannon Orcs':'Morannon Orc','Warriors of Minas Tirith':'Warrior of Minas Tirith','Rangers of Gondor':'Ranger of Gondor','Mordor Orcs':'Orc Warrior','Mordor Orc':'Orc Warrior','Mordor Orc Captains':'Orc Captain','Mordor Orc Captain':'Orc Captain','Mordor Trolls':'Mordor Troll',
  'Haradrim Warriors':'Haradrim Warrior','Raza, Fang of the Serpent':'Raza, Fang of the Haradrim','Haradrim Captain':'Haradrim Chieftain','Serpent Riders':'Serpent Rider','Citadel Guard':'Citadel Guard','Prince Imrahil of Dol Amroth':'Prince Imrahil of Dol Amroth','Knights of Dol Amroth':'Knight of Dol Amroth','Axemen of Lossarnach':'Axemen of Lossarnach','Madril, Captain of Ithilien':'Madril Captain of Ithilien','Damrod, Ranger of Ithilien':'Damrod Ranger of Ithilien'};
const SPECIAL={'King of Men with heavy armour, shield and horse':{name:'King of Men',opts:['Heavy armour','Shield','Horse']},'Eomer, Marshal of the Riddermark with armoured horse and shield':{name:'Eomer, Marshal of the Riddermark',opts:['Armoured horse','Shield']},'Eowyn, Shield Maiden of Rohan with armour, shield and horse':{name:'Eowyn, Shield Maiden of Rohan',opts:['Armour','Shield','Horse']},'Gamling, Captain of Rohan with horse (mounted)':{name:'Gamling, Captain of Rohan',opts:['Horse']},'Aragorn - Strider with armour and horse':{name:'Aragorn - Strider',opts:['Armour','Horse']},'Legolas Greenleaf with armour and horse':{name:'Legolas Greenleaf',opts:['Armour','Horse']},'Théoden, King of Rohan with heavy armour and shield':{name:'Theoden, King of Rohan',opts:['Heavy armour','Shield']},'Haldir with heavy armour and Elf bow':{name:'Haldir',opts:['Heavy armour','Elf bow']},'Aldor':{name:'Aldor, Rohan Archer',opts:[]},'Captain of Rohan with horse and shield':{name:'Captain of Rohan',opts:['Horse','Shield']},'Théodred, Heir of Rohan with horse and shield':{name:'Theodred Heir of Rohan',opts:['Horse','Shield']},'Eomer, Marshal of the Riddermark, with throwing spears, shield and armoured horse':{name:'Eomer Marshal of the Riddermark',opts:['Throwing spears','Shield','Armoured horse']},'Gamling, Captain of Rohan, with Royal Standard of Rohan and horse':{name:'Gamling Captain of Rohan',opts:['Horse','Royal Standard of Rohan']},"Deorwine, Chief of the King's Knights, on horse":{name:"Deorwine Chief of the King's Knights",opts:['Horse']},'Halbarad with the banner of Arwen Evenstar':{name:'Halbarad',opts:['Banner of Arwen Evenstar']},'Khandish King on Chariot':{name:'Khandish King',opts:['Khandish Chariot (see page 189)']},'The Witch-king of Angmar with Crown of Morgul, Fell Beast, 2 Might, 14 Will and 2 Fate':{name:'The Witch-king of Angmar',opts:['Crown of Morgul','Fell Beast (ver p149)'],stat:{M:2,Wi:14,Fa:2}},'Theoden, King of Rohan, with heavy armour, shield and armoured horse':{name:'Theoden King of Rohan',opts:['Heavy armour','Shield','Armoured horse']},'Eomer, Marshall of the Riddermark, with armoured horse, shield and throwing spears':{name:'Eomer Marshal of the Riddermark',opts:['Armoured horse','Shield','Throwing spears']},'Dernhelm':{name:'Dernhelm',opts:['Horse'],post:'dernhelm'},'Gamling, Captain of Rohan, with horse and Royal Standard of Rohan':{name:'Gamling Captain of Rohan',opts:['Horse','Royal Standard of Rohan']},'Deorwine, Chief of the Kings Knights':{name:"Deorwine Chief of the King's Knights",opts:[]},'Elfhelm, Captain of Rohan, with horse':{name:'Elfhelm Captain of Rohan',opts:['Horse']},'Aragorn - Strider with Anduril, Flame of the West':{name:'Aragorn - Strider',opts:['Anduril, Flame of the West']},'Harbarad with Banner of Arwen Evenstar':{missing:true}};
const MISSING=[];
const BREE={Mv:6,F:1,Sh:5,S:3,D:3,A:1,W:1,C:2};   // Bree Villagers [13-p11]: 6" 1/5+ S3 D3 A1 W1 C2
const VAR={"helmingas":{base:'Warrior of Rohan',P:{S:4}},"helminga":{base:'Warrior of Rohan',P:{S:4}},"battlin' brandybuck":{base:'Hobbit Militia',P:{S:3}},"battlin' brandybucks":{base:'Hobbit Militia',P:{S:3}},"tookish hunter":{base:'Hobbit Archer',P:{F:3}},"tookish hunters":{base:'Hobbit Archer',P:{F:3}}};
const OPT={'horse':'Horse','swapbow':'Swap hand-and-a-half axe for a bow','armoured horse':'Armoured horse','shadowfax':'Shadowfax','fell beast':'Fell Beast (ver p149)','bow':'Bow','orc bow':'Orc bow','shield':'Shield','spear':'Spear','two-handed weapon':'Two-handed weapon','whip':'Whip','pony':'Pony','banner':'Banner','war horn':'War horn','horse':'Horse','lance':'Lance','heavy armour':'Heavy armour','warg':'Warg'};
function optsOf(txt){const t=txt.trim().toLowerCase();if(/^no additional wargear$/.test(t))return[];return t.split(/\s*(?:&|and)\s*/).map(x=>x.replace(/^the\s+/,'')).filter(Boolean).map(x=>OPT[x]||x.replace(/\b\w/,c=>c.toUpperCase()))}
function resolve(name){const c=[ALIAS[name],name,name.replace(/,/g,''),name.replace(/s$/,''),ALIAS[name.replace(/s$/,'')]].filter(Boolean);
  for(const n of c){try{if(A.find(n))return n}catch(e){}}return name}
function parse(str){const sp=SPECIAL[str.trim()]||SPECIAL[str.trim().replace(/^\d+\s+/,'')];if(sp){if(sp.missing)return{n:0,name:str,missing:true,opts:[]};return{n:1,name:sp.name,opt:null,opts:sp.opts,stat:sp.stat||null,post:sp.post}}
  const m=/^(\d+)\s+(.*)$/.exec(str.trim());const n=m?+m[1]:1;let name=(m?m[2]:str).trim();let opt=null;const opts=[];let mm;let stat=null;
  if((mm=/^(.*?),?\s+(?:each\s+)?with\s+(\d+)\s+Might,\s+(\d+)\s+Will\s+and\s+(\d+)\s+Fate$/i.exec(name))){name=mm[1];stat={M:+mm[2],Wi:+mm[3],Fa:+mm[4]}}
  while((mm=/^(.*?),?\s+(?:with|on)\s+(?:the\s+)?(armour|whip|bow|shield|pony|horse|armoured horse and lance|lance and armoured horse|armoured horse|lance|shadowfax|fell beast|warg|banner of minas tirith|spear|orc bow)$/i.exec(name))){name=mm[1].replace(/,\s*$/,'');for(const part of mm[2].split(/\s+and\s+/i)){const o=OPT[part.toLowerCase()]||(part==='banner of minas tirith'?'The Banner of Minas Tirith':part);opts.push(o);if(/^(Whip|Bow)$/.test(o))opt=o}}
  const op2=opts.filter(o=>o!==opt);return{n,name:resolve(name),opt,opts:op2,stat}}
function buildOne(side,id,p,extra){const v=VAR[p.name.toLowerCase().replace(/[‘’]/g,"'")];
  if(/^Elfhelm\b/i.test(p.name)){const m=A.build(E,id,side,'Captain of Rohan',0,0,{});const opts=[...(p.opts||[]),...(extra||[])];if(p.opt)opts.push(p.opt);if(opts.length)A.applyOptions(m,'Captain of Rohan',opts);m.name='Elfhelm, Captain of Rohan';m.standIn='Captain of Rohan';return m}   // PERFIL AUSENTE en los archivos entregados (libro 15 solo lista sus puntos): se usa el de «Captain of Rohan» hasta tener el oficial
  if(v){const m=A.build(E,id,side,v.base,0,0,{});Object.assign(m.P,v.P);m.P0=Object.assign({},m.P0||{},v.P);m.name=p.name.replace(/s$/,'').replace(/[‘’]/g,"'");const o2=[...(p.opts||[]),...(extra||[])];if(p.opt)o2.push(p.opt);if(o2.length)A.applyOptions(m,v.base,o2);return m}
  const m=A.build(E,id,side,p.name,0,0,{});const opts=[...(p.opts||[]),...(extra||[])];if(p.opt)opts.push(p.opt);if(opts.length)A.applyOptions(m,p.name,opts);if(p.post==='dernhelm'){m.sr=m.sr||{};m.sr['Resistant to Magic']=true;m.merry=true}   // Merry a bordo: Resistant to Magic y A3 [14-p84]; Merry no se modela como modelo aparte
  if(p.stat){Object.assign(m.P,p.stat);if(m.P0)Object.assign(m.P0,p.stat);m.might=p.stat.M;m.will=p.stat.Wi;m.fate=p.stat.Fa}return m}
function roster(part,startId=1){const out=[];let id=startId;
  for(const side of ['good','evil'])for(const s of part[side]){
    if(s==='Sharkey & Worm'){out.push(A.build(E,id++,side,'Sharkey',0,0,{}));out.push(A.build(E,id++,side,'Worm',0,0,{}));continue}
    if(s.startsWith('Farmer Maggot with')){out.push(A.build(E,id++,side,'Farmer Maggot',0,0,{}));for(const d of ['Grip','Fang','Wolf']){const m=A.build(E,id++,side,"Farmer Maggot's Dogs (Grip, Fang, Wolf)",0,0,{});m.name=d;out.push(m)}continue}
    // [14-p37] The Mumak War Leader con 12 Haradrim Warriors en el Howdah; N War Mumakil of Harad con Mahud Beastmaster y 12 Haradrim Warriors en el Howdah
    let wl=/^The Mumak War ?leader, with (\d+) Haradrim Warriors in the Howdah$/i.exec(s),bm=/^(\d+) War Mum[aâ]kil of Harad,? each with a Mahud Beastmaster and (\d+) Haradrim Warriors in the Howdah$/i.exec(s);
    if(wl||bm){const n=wl?1:+bm[1],k=wl?+wl[1]:+bm[2],cap=wl?'The Mumak Warleader':'Mah\u00fbd Beastmaster (commander alternativo, War M\u00fbmak)';
      for(let i=0;i<n;i++){const crew=Array.from({length:k},()=>({name:'Haradrim Warrior',options:[]}));
        const f=A.assembleForce(E,side,{contingents:[{army:wl?'Far Harad':'Harad',warbands:[{captain:{name:cap,crew},followers:[]}]}]});
        const off=id-1;for(const m of f.models){m.id+=off;if(m.beastId!=null)m.beastId+=off;if(m.chariotCrew!=null)m.chariotCrew+=off;if(m.siegeOf!=null)m.siegeOf+=off;m.side=side;out.push(m)}
        id+=f.models.length}continue}
    // N War Mumakil of Harad each with M Haradrim Warriors with bow  -> comandante + bestia + tripulación (assembleForce)
    let mk=/^(\d+)\s+(War Mum[aâ]kil|War Mumak) of Harad each with (\d+)\s+Haradrim Warriors? with (bow|spear)$/i.exec(s)||/^(\d+)\s+(War Mum[aâ]kil|War Mumak) of Harad each with (\d+)\s+Haradrim Warriors? with (bow|spear)/i.exec(s);
    if(mk){const n=+mk[1],k=+mk[3],op=/bow/i.test(mk[4])?['Bow with poisoned arrows']:['Spear'];
      for(let i=0;i<n;i++){const crew=Array.from({length:k},()=>({name:'Haradrim Warrior',options:op}));
        const f=A.assembleForce(E,side,{contingents:[{army:'Harad',warbands:[{captain:{name:'Haradrim Commander (War Mumak of Harad)',crew},followers:[]}]}]});
        const off=id-1;for(const m of f.models){m.id+=off;if(m.beastId!=null)m.beastId+=off;if(m.chariotCrew!=null)m.chariotCrew+=off;if(m.siegeOf!=null)m.siegeOf+=off;m.side=side;out.push(m)}
        id+=f.models.length;
      }continue}
    // [15-p49] Treebeard with Merry & Pippin: pasajeros reales (assembleForce)
    if(/^Treebeard with Merry (&|and) Pippin$/i.test(s)){const f=A.assembleForce(E,side,{contingents:[{army:'Fangorn',warbands:[{captain:{name:'Treebeard',options:['Merry & Pippin']},followers:[]}]}]});
      const off=id-1;for(const m of f.models){m.id+=off;if(m.beastId!=null)m.beastId+=off;m.side=side;out.push(m)}id+=f.models.length;continue}
    // [14-p61] Khandish King on Chariot / N Khandish Charioteers: el Carro es un modelo aparte (assembleForce)
    let kc=/^Khandish (?:King|Chieftain) on Chariot$/i.exec(s)||/^(\d+) Khandish Charioteers$/i.exec(s);
    if(kc){const n=kc[1]?+kc[1]:1;for(let q=0;q<n;q++){const cap=kc[1]?{name:'Khandish Charioteer'}:{name:/Chieftain/i.test(s)?'Khandish Chieftain':'Khandish King',options:['Khandish Chariot (see page 189)']};
      const f=A.assembleForce(E,side,{contingents:[{army:'Khand',warbands:[{captain:cap,followers:[]}]}]});
      const off=id-1;for(const m of f.models){m.id+=off;if(m.beastId!=null)m.beastId+=off;if(m.chariotCrew!=null)m.chariotCrew+=off;if(m.siegeOf!=null)m.siegeOf+=off;m.side=side;out.push(m)}
      id+=f.models.length}continue}
    // [14-p61] N War Mumaks of Harad each with 12 Haradrim Warriors in the Howdah (sin opciones impresas; comandante Haradrim necesario para llevar la bestia: asunción)
    let wk=/^(\d+) War Mum[aâ]k[s]? of Harad each with (\d+) Haradrim Warriors in the Howdah$/i.exec(s);
    if(wk){for(let q=0;q<+wk[1];q++){const crew=Array.from({length:+wk[2]},()=>({name:'Haradrim Warrior',options:[]}));
      const f=A.assembleForce(E,side,{contingents:[{army:'Harad',warbands:[{captain:{name:'Haradrim Commander (War Mumak of Harad)',crew},followers:[]}]}]});
      const off=id-1;for(const m of f.models){m.id+=off;if(m.beastId!=null)m.beastId+=off;if(m.chariotCrew!=null)m.chariotCrew+=off;if(m.siegeOf!=null)m.siegeOf+=off;m.side=side;out.push(m)}
      id+=f.models.length}continue}
    // [14-p49] War Mumak of Harad with N Haradrim Warriors: k with bow, k with spear  (mismo montaje que arriba; tripulación con las opciones impresas)
    let wm=/^(?:(\d+) )?War Mum[aâ]k(?:il)? of Harad,?(?: each)? with (\d+) Haradrim Warriors: (\d+) with bow, (\d+) with spear$/i.exec(s);
    if(wm&&+wm[3]+ +wm[4]===+wm[2]){for(let q=0;q<(wm[1]?+wm[1]:1);q++){const crew=[...Array(+wm[3])].map(()=>({name:'Haradrim Warrior',options:['Bow with poisoned arrows']})).concat([...Array(+wm[4])].map(()=>({name:'Haradrim Warrior',options:['Spear']})));
      const f=A.assembleForce(E,side,{contingents:[{army:'Harad',warbands:[{captain:{name:'Haradrim Commander (War Mumak of Harad)',crew},followers:[]}]}]});
      const off=id-1;for(const m of f.models){m.id+=off;if(m.beastId!=null)m.beastId+=off;if(m.chariotCrew!=null)m.chariotCrew+=off;if(m.siegeOf!=null)m.siegeOf+=off;m.side=side;out.push(m)}
      id+=f.models.length}continue}
    const g=/^(\d+)\s+([^:]+?):\s*(.*)$/.exec(s);          // N Nombre: k con X, k con Y...
    if(g){const base=parse(g[1]+' '+g[2]);const parts=g[3].split(/\s*,\s*(?=\d)|\s+and\s+(?=\d)|\s*;\s*/);let made=0;
      for(const part of parts){const mm=/^(\d+)\s+(?:with\s+)?(.*)$/.exec(part.trim().replace(/\.$/,''));if(!mm)continue;const k=+mm[1];const o=optsOf(mm[2].replace(/^with\s+/,''));
        for(let i=0;i<k;i++){const m=buildOne(side,id++,Object.assign({},base,{opts:[]}),o);m.side=side;out.push(m);made++}}
      if(made>base.n)throw new Error('reparto '+made+' != '+base.n+' en '+s);for(;made<base.n;made++){const m=buildOne(side,id++,Object.assign({},base,{opts:[]}),[]);m.side=side;out.push(m)}   // los no mencionados van sin opciones (p. ej. «12 Knights: 1 with banner»)
      continue}
    if(s==='Elladan & Elrohir'){out.push(A.build(E,id++,side,'Elladan',0,0,{}));out.push(A.build(E,id++,side,'Elrohir',0,0,{}));continue}
    const p=parse(s);if(p.missing){MISSING.push(s);continue}
    for(let i=0;i<p.n;i++){let m;
      if(p.name==='Bree Villager'||p.name==='Bree Villagers'){m=E.mkModel(id++,side,'Bree Villager',BREE,0,0,{kw:['Man','Infantry'],weapon:{type:'dagger'}})}
      else m=buildOne(side,id++,p);
      m.side=side;out.push(m)}}
  return out}
module.exports={roster,parse,MISSING};
