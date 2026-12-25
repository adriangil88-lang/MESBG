'use strict';
// Cargador de ejércitos [02 = Armies of The Lord of the Rings, p150-214 y aliados p240-243]. Convierte data/catalog.json en modelos del motor.
const fs=require('fs'),path=require('path');
const DATA=path.join(__dirname,'..','data');
const CAT=JSON.parse(fs.readFileSync(path.join(DATA,'catalog.json'),'utf8'));
const ALL=JSON.parse(fs.readFileSync(path.join(DATA,'alliances.json'),'utf8'));
const LISTS=fs.readFileSync(path.join(DATA,'armies_lists.jsonl'),'utf8').split('\n').filter(Boolean).map(l=>JSON.parse(l));
const norm=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const INDEX=new Map();for(const k of Object.keys(CAT)){INDEX.set(norm(k),k)}
// Las listas dan la composición en plural («Warriors of Minas Tirith»); el catálogo en singular: se prueban variantes
function find(name){let k=INDEX.get(norm(name));if(k)return CAT[k];
  const w=String(name).replace(/^Men-at-/i,'Man-at-').split(/\s+/),sing=x=>x.replace(/men$/i,'man').replace(/ies$/i,'y').replace(/(ves)$/i,'f').replace(/s$/i,'');
  const vars=[[0],[w.length-1],[0,w.length-1]].map(ix=>w.map((x,i)=>ix.includes(i)?sing(x):x).join(' '));
  for(const v of vars){k=INDEX.get(norm(v));if(k)return CAT[k]}return null}
// "Nombre (arg)" -> {Nombre: arg|true}. Los argumentos numéricos de Lanzar piedras/Pisotear se estructuran.
function srMap(list){const sr={};for(const raw of list||[]){let s=String(raw).trim().replace(/\*$/,'');
  let m=s.match(/^Throw Stones\s*\((?:range\s*)?(\d+)"?,\s*(?:S|Strength\s*)(\d+)\)$/i);if(m){sr['Throw Stones']={range:+m[1],S:+m[2]};continue}
  m=s.match(/^Trample\s*\((?:three|inflicts two)\s+Strength\s+(\d+)\s+hits?\)$/i);if(m){sr.Trample={hits:/three/.test(s)?3:2,S:+m[1]};continue}
  s=s.replace(/^Blood & Glory$/,'Blood and Glory');
  m=s.match(/^(Hatred)\s*\((.+)\)$/);if(m){(sr.Hatred=sr.Hatred||[]).push(m[2]);continue}
  m=s.match(/^(Sworn Protector)\s*\((.+)\)$/);if(m){sr[m[1]]=m[2];continue}
  m=s.match(/^(.+?)\s*\((see page \d+)\)$/);if(m){sr[m[1]]=true;continue}
  sr[s]=true}
  return sr}
// Monturas comunes [01-p61 Cavalry Steeds]. Las inusuales están en la entrada del jinete.
const MOUNTS={horse:{kind:'horse',name:'Horse',P:{Mv:10,F:3,Sh:6,S:3,D:4,A:0,W:1,C:3,M:0,Wi:0,Fa:0}},
  armouredhorse:{kind:'horse',name:'Armoured Horse',P:{Mv:10,F:3,Sh:6,S:3,D:5,A:0,W:1,C:3,M:0,Wi:0,Fa:0}},
  pony:{kind:'pony',name:'Pony',pony:true,P:{Mv:8,F:2,Sh:6,S:2,D:3,A:0,W:1,C:2,M:0,Wi:0,Fa:0}},   // [01-p61] el Poni exige test de Valor para cargar y no da Ataque Extra ni Derribo
  warg:{kind:'warg',name:'Warg',P:{Mv:10,F:3,Sh:6,S:4,D:4,A:1,W:1,C:2,M:0,Wi:0,Fa:0}},
  wargoat:{kind:'goat',name:'War goat',sr:{'Mountain Dweller':true},P:{Mv:8,F:2,Sh:6,S:4,D:5,A:0,W:1,C:3,M:0,Wi:0,Fa:0}},   // [doc10-p30]
  warboar:{kind:'boar',name:'War boar',P:{Mv:8,F:4,Sh:5,S:4,D:6,A:0,W:2,C:3,M:0,Wi:0,Fa:0}},   // Dáin [doc10-p27]
  elk:{kind:'elk',name:'Elk',P:{Mv:10,F:4,Sh:6,S:4,D:5,A:0,W:2,C:4,M:0,Wi:0,Fa:0}},   // Thranduil [doc10-p72]
  fellwarg:{kind:'warg',name:'Fell Warg',P:{Mv:10,F:3,Sh:6,S:4,D:4,A:1,W:1,C:2,M:0,Wi:0,Fa:0}}};
// Arma a partir del texto de equipo (kind/grip/elven/master) [01-p84..p88]. Orden: dos manos > mano y media > lanza/pica/lanza de caballería > resto > espada.
// Arma de proyectil del equipo base (primera frase de la panoplia) [01-p102; 02]: antes solo se asignaba con opciones elegidas y los arqueros de serie no disparaban
function missileFromText(txt){const t=String(txt||'').toLowerCase().replace(/[‘’`´]/g,"'").replace(/\s+/g,' ');
  if(/\beither\b/.test(t))return null;   // elección del jugador (p. ej. escudo o arco de orco)
  const M=[['uruk-hai bow',/uruk-?hai bow/],['Orc bow',/orc bow/],['Elf bow',/elf bow|elven bow/],['Dwarf longbow',/dwarf longbow/],['Dwarf bow',/dwarf bow/],['Great bow',/great bow/],['Esgaroth bow',/esgaroth bow/],['Longbow',/longbow/],['Short bow',/short bow/],['Crossbow',/crossbow|arbalest/],['Bow',/\bbow\b/],['Slingshot',/slingshot|\bsling\b/],['Blowpipe',/blowpipe/],['Throwing spears',/throwing spears?/],['Throwing axes',/throwing axes?/],['Throwing daggers',/throwing (daggers|knives)/],['Whip',/\bwhip\b(?! of)/]];
  const T=require('./tables');for(const [k,re] of M){const key=k==='uruk-hai bow'?'Uruk-hai bow':k;if(re.test(t)&&T.MISSILE[key])return key}return null}
function weaponFromText(txt){
  const t=String(txt||'').toLowerCase().replace(/[‘’`´]/g,"'").replace(/\s+/g,' ');
  const KINDS='sword|axe|hammer|mace|maul|club|staff|dagger|flail|scourge|whip|pick|mattock|glaive|halberd|cleaver|spear|pike|lance|scimitar|blade';
  const w={};
  if(/unarmed|desarmad/.test(t))return {kind:'unarmed',unarmed:true,grip:'single'};
  if(/master[- ]?forged|forjad[ao]s? por maestros/.test(t))w.master=true;
  if(/elven[- ]made|elf[- ]made|elven (sword|blade)|elfic|hecha por elfos/.test(t))w.elven=true;
  if(/hadhafang|glamdring|durt[uû]z/.test(t)){w.kind='sword';w.grip='hh';w.elven=true;return w}   // armas élficas con nombre (hand-and-a-half) [doc10-p16,p62]
  if(/berserker blade/.test(t)){w.kind='sword';w.grip='hh';return w}   // Berserker blade [02-p180]: mano y media
  if(/pick-?hammer/.test(t)){w.kind='pick';w.grip='hh';return w}   // Pick-hammer: mano y media, Machacar o Perforar [doc10-p23-24]
  if(/aiglos/.test(t)){w.kind='spear';w.grip='single';w.elven=true;return w}
  let m=new RegExp('(?:two|2)[- ]?handed (?:'+'(?:elven|master|forged)[- ]?\\w* )?('+KINDS+')').exec(t)||/(two|2)[- ]?handed (weapon|armas?)/.exec(t);
  if(m){w.grip='two';w.kind=(m[1]&&/^(weapon|arma)/.test(m[1]))||!m[1]?(w.kind||'sword'):m[1]}
  else if((m=new RegExp('hand[- ]and[- ]a[- ]half (?:\\w+[- ]?)?('+KINDS+')').exec(t))){w.grip='hh';w.kind=m[1]}
  else if((m=/\b(war ?spear|spear|pike|lance)\b/.exec(t))){w.kind=m[1].replace(' ','');w.grip='single';if(w.kind==='lance')w.lance=true}
  else if((m=new RegExp('\\b('+KINDS+')\\b').exec(t.replace(/dagger/g,'DAGGER')))){w.kind=m[1];w.grip='single'}
  else if(/DAGGER/.test(t.replace(/dagger/g,'DAGGER'))||/dagger/.test(t)){w.kind='dagger';w.grip='single'}
  if(w.kind==='mattock')w.grip='two';   // Mattock: arma a dos manos [doc10-p6]
  if(w.kind==='cleaver'||w.kind==='scimitar'||w.kind==='blade'||w.kind==='glaive'||w.kind==='halberd')w.kind=w.kind==='glaive'||w.kind==='halberd'?w.kind:'sword';
  return w}
function mount(name){const m=MOUNTS[norm(name)];return m?{kind:m.kind,name:m.name,pony:!!m.pony,sr:m.sr,P:Object.assign({},m.P)}:null}
// Perfil base del motor para un perfil del catálogo (sin opciones)
// Poderes Mágicos del catálogo [nombre, alcance, lanzar] -> {name,cast,range} del motor de magia [01-p94..p101]. Fury y Transfix/Compel se unifican con sus versiones del motor.
const POWNAME={'Immobilise':'Immobilise/Transfix','Transfix':'Immobilise/Transfix','Command':'Command/Compel','Compel':'Command/Compel','Your Staff is Broken':'Your Staff Is Broken','Instil Fear':'Instill Fear','Instill Fear':'Instill Fear'};
function convPowers(list){const out=[],seen=new Set();for(const p of (list||[])){let n=String(p[0]);if(/^Fury/.test(n))n='Fury';n=POWNAME[n]||n;
    const cast=parseInt(String(p[2]||'').replace(/\D/g,''))||4,rg=p[1]?parseFloat(String(p[1]).replace(/[^\d.]/g,'')):null;
    const k=n+'|'+cast;if(seen.has(k))continue;seen.add(k);const o={name:n,cast};if(rg)o.range=rg;out.push(o)}
  return out}
function profile(name){const e=find(name);if(!e)throw new Error('Perfil desconocido: '+name);return e}
const armKindFromText=w=>/heavy dwarf armou?r/i.test(w)?'heavydwarf':/heavy armou?r|mithril/i.test(w)?'heavy':/dwarf (armou?r|mail)/i.test(w)?'dwarf':/\barmou?r\b|\bmail\b/i.test(w)?'armour':null;
const normMissile=w=>{const MS=require('./tables').MISSILE;return Object.keys(MS).find(x=>x.toLowerCase()===String(w).toLowerCase())||w};   // el nombre del arma de las opciones («bow») se normaliza al de la tabla de proyectiles («Bow»)
function build(E,id,side,name,x,y,o={}){const e=profile(name);
  const sr=srMap(e.sr);const optN=(e.options||[]).map(o=>norm(o.name));
  // Una habilidad que es una opción comprada (Asfaloth, Armadura de Gondolin...) solo rige si se elige la opción
  for(const a of e.abilities||[]){if(a.name&&!(a.name in sr)&&!optN.some(o=>o&&(o.startsWith(norm(a.name))||norm(a.name).startsWith(o))))sr[a.name]=true}
  const wg=[].concat(e.wargear||[]).join(' ').split(/\.\s/)[0];   // solo la primera frase: el resto del texto son descripciones de reglas
  const mm=E.mkModel(id,side,name,e.P,x,y,Object.assign({hero:e.hero,tier:e.tier,kw:e.kw.slice(),sr,army:o.army||null,warband:o.warband||0,actions:(e.heroic||[]).slice(),missile:missileFromText(wg),weapon:Object.assign(weaponFromText(wg),/(^|[^a-z])shield(?!ed)/i.test(wg.replace(/oakenshield/ig,''))?{shield:true}:{})},o.opts||{}));if(sr['Sting']&&sr['Sting+1']){mm.weapon.elven=true}if(sr['The One Ring']&&sr['Sting+1'])mm.ring=true;if(!(mm.powers&&mm.powers.length))mm.powers=convPowers(e.powers);if(sr['The Horn of Zirakzigil'])mm.horn=true;if((sr['The Serpent Banner']||sr['The Golden Throne'])&&!mm.banner)mm.banner=sr['The Serpent Banner']?'Serpent Banner':'Golden Throne';if(!mm.mount&&(e.kw||[]).includes('Cavalry')){   // Montura incluida en el equipo base (caballo, Warg, camello, Corcel Espectral) [02]
    let mo=null,nm=null,extra={};
    if(/felar[oó]f/i.test(wg)){mo=mount('armouredhorse');mo.P.Mv=12;nm='Felaróf'}   // Eorl [02]: caballo acorazado con Movimiento 12"
    else if(/spectral steed/i.test(wg)){mo=mount('horse');mo.P.D=6;nm='Spectral Steed';extra={spirit:true,kw:['Spirit']}}   // [02-p59]: Spirit, Defensa 6
    else if(/war camel/i.test(wg)){const c=find('War Camel (mount)');mo={kind:'camel',pony:false,P:Object.assign({},c.P)};nm='War Camel'}
    else if(/armou?red horse/i.test(wg)){mo=mount('armouredhorse');nm=mo.name}
    else if(/\bhorse\b/i.test(wg)){mo=mount('horse');nm=mo.name}
    else if(/\bwarg\b/i.test(wg)){mo=mount('warg');nm=mo.name}
    if(mo){mm.mount=Object.assign({kind:mo.kind,pony:!!mo.pony,P:mo.P,wounds:mo.P.W,name:nm},extra);const rv=mm.P.Mv;mm.cav=mm.cavalry=true;mm.riderMv=rv;mm.P.Mv=mo.P.Mv;mm.P0.Mv=mo.P.Mv;mm.moveAllow=mo.P.Mv;mm.height=1.5;Object.assign(mm.sr,mo.sr||{})}}
  if(/^Warg Marauder/i.test(name)){const mo2=mount('warg');const wc=find('Warg (Warg Marauder)');   // [02-p168]: 3 Goblins (1 con escudo, 2 con arco Orco) sobre un Warg; una sola unidad
    mm.kw=[...new Set([...mm.kw,'Cavalry','Warg'])];mm.mount={kind:'warg',pony:false,P:Object.assign({},wc?wc.P:mo2.P),wounds:1,name:'Warg'};mm.cav=mm.cavalry=true;mm.riderMv=mm.P.Mv;mm.P.Mv=mm.mount.P.Mv;mm.P0.Mv=mm.mount.P.Mv;mm.moveAllow=mm.mount.P.Mv;mm.height=1.5;
    mm.marauder={n:3,shield:true,bows:2};mm.missile='Orc bow';mm.sr.Terror=true;mm.sr['Lethal Union']=true;mm.sr['On the Hunt']=true;   // Lethal Union: Terror y +1 Valor mientras haya Goblins montados
    mm.P.C+=1;mm.P0.C+=1;mm.P.D+=1;mm.P0.D+=1;mm.mount.P.D+=1}   // Defensa +1 a todas las partes mientras viva el Goblin con escudo
  if(/durin.?s axe/i.test([].concat(e.wargear||[]).join(' '))&&!(mm.sr&&mm.sr["Durin's Axe"])){mm.sr["Durin's Axe"]=true;Object.assign(mm.weapon,{kind:'axe',grip:'two',master:true})}   // Hacha de Durin (Balin) [02-p101/p103]
  if(/warden.?s sword/i.test([].concat(e.wargear||[]).join(' '))&&mm.weapon)Object.assign(mm.weapon,{kind:'sword',grip:'hh',master:true});   // La Espada del Guardián: espada a una mano y media Maestra [doc14-p79]
  mm.armKind=armKindFromText([].concat(e.wargear||[]).join(' ').split(/\.\s/)[0]);   // [01-p92][01-p110] tipo de armadura (para mejoras y pruebas de Nadar)
  if(mm.cav&&mm.sr&&mm.sr['Expert Rider']&&mm.weapon&&mm.weapon.shield&&mm.missile&&/bow/i.test(String(mm.missile)))mm._erShield=true;   // Jinete Experto [01-p104]: montado conserva el +1 del escudo con arco (ya sumado en el perfil); al desmontar lo pierde
  mm.ptsBase=parseInt(e.pts)||0;return mm}   // el escudo del equipo base ya cuenta en la Defensa del perfil: solo marca el Golpe Especial Escudo [doc10-p19]
// Clasificador de opciones del equipo [02] -> efecto en el motor. kind: shield|armour|mount|missile|thrown|banner|horn|drum|cloak|weapon|swap|named
function classifyOption(raw){const n=String(raw).replace(/\s*\(.*$/,'').trim(),k=norm(n);
  if(/^(swap|replace|cambiar|may swap)/i.test(n))return{kind:'swap',name:n};
  if(k==='shield')return{kind:'shield'};
  if(k==='theoakenshield')return{kind:'shield',named:'The Oakenshield'};
  if(k==='shieldofcirithungol')return{kind:'shield',named:'Shield of Cirith Ungol'};   // Shagrat [02-p146]
  if(k==='armour')return{kind:'armour',armour:'armour'};
  if(k==='heavyarmour')return{kind:'armour',armour:'heavy'};
  if(k==='mithrilcoat')return{kind:'armour',armour:'mithril'};
  const mt=MOUNTS[k.replace(/s$/,'')]||MOUNTS[k];if(mt)return{kind:'mount',mount:k.replace(/s$/,'')};
  if(/^(bow|greatbow|orcbow|elfbow|uruk-?haibow|dwarfbow|dwarflongbow|longbow|crossbow|esgarothbow|dwarflongbows|elfbows|bowwithpoisonedarrows|blowpipewithpoisoneddarts)$/.test(k))return k==='bowwithpoisonedarrows'?{kind:'missile',weapon:'Bow',poisoned:true}:{kind:'missile',weapon:n};   // Poisoned Arrows [02-p202]: arco normal; repite las heridas de 1 al disparar
  if(/^throwing(spears|axes|daggers)$/.test(k))return{kind:'thrown',weapon:n};
  if(k==='banner'||/^(thebannerof|bannerof|royalstandard)/.test(k))return{kind:'banner',name:n};
  if(k==='warhorn')return{kind:'horn'};
  if(/^wardrum/.test(k))return{kind:'drum',name:n};
  if(/^elven?cloaks?$/.test(k))return{kind:'cloak'};
  if(/^(spear|warspear|lance|pike|twohandedaxe|twohandedweapon|twohandedflail|twohandedmace|twohandedclub|whip|twinblades|woodelfspear)$/.test(k))return{kind:'weapon',weapon:n};
  return{kind:'named',name:n}}
// Aplica opciones elegidas a un modelo y devuelve {points,applied,named,pending}. names = nombres tal como figuran en el catálogo.
// Cambio de equipo «Swap/Replace/Cambiar X for/with/por Y» [02, opciones de cada perfil]. Quita X (escudo: -1 Defensa) y aplica cada elemento de Y.
function applySwap(m,text,pending){const mt=/^(?:may\s+)?(?:swap|replace|cambiar)\s+(.+?)\s+(?:for|with|por)\s+(?:an?\s+)?(.+)$/i.exec(text);if(!mt){pending.push({name:text,why:'swap no interpretable'});return false}
  const split=x=>x.split(/\s*(?:\+|,|&)\s*|\s+and\s+/i).map(t=>t.trim()).filter(Boolean);
  for(const src of split(mt[1])){if(norm(src)==='shield'&&m.weapon&&m.weapon.shield){m.weapon.shield=false;m.P.D-=1;if(m.P0)m.P0.D-=1}}
  let ok=true;for(const dst of split(mt[2])){const k=classifyOption(dst.replace(/\s*\(.*$/,''));
    switch(k.kind){case'banner':m.banner=k.name;if(/Royal Standard of Rohan/i.test(k.name||''))m.sr['Royal Standard of Rohan']=true;break;case'missile':case'thrown':m.missile=normMissile(k.weapon);if(k.poisoned)m.poisonedMissile=true;if(k.kind==='missile'&&/\b(axe|sword|glaive|mattock|hammer|club)\b/i.test(mt[1])&&!m.weapon.unarmed){m.weaponName='dagger';Object.assign(m.weapon,{kind:'sword',grip:'single',elven:false,master:false,lance:false})}break;case'drum':m.drum=k.name;break;case'horn':m.horn=true;break;
      case'weapon':if(/^whip$/i.test(k.weapon)&&!m.missile)m.missile='Whip';   /* [01-p87] el látigo cuenta como arma arrojadiza de 2" y Fuerza 1 */if(/mattock/i.test(k.weapon))m.sr.Mattock=true;if(/twin blades/i.test(k.weapon)&&/^Watcher of Karna/i.test(m.name||'')){m.P.A=Math.max(m.P.A,2);m.P0.A=Math.max(m.P0.A,2)}   /* Twin Blades [02-p202] */
      m.weaponName=k.weapon;Object.assign(m.weapon,{kind:'sword',grip:'single',elven:false,master:false,lance:false},weaponFromText(k.weapon));break;case'shield':m.weapon.shield=true;m.P.D+=1;if(k.named)m.sr[k.named]=true;break;
      case'mount':{const mo=mount(k.mount);if(k.mount==='elk')m.thrElk=true;m.mount={kind:mo.kind,pony:mo.pony,P:mo.P,wounds:mo.P.W,name:mo.name};m.cav=m.cavalry=true;m.P.Mv=mo.P.Mv;m.P0.Mv=mo.P.Mv;m.moveAllow=mo.P.Mv;m.riderMv=mo.P.Mv;m.height=1.5;Object.assign(m.sr,mo.sr||{});break}
      default:{const w=norm(dst);if(/mattock/.test(w))m.sr.Mattock=true;if(/(mattock|sword|axe|dagger|hammer|glaive|flail|mace|club|spear|pike|lance)/.test(w)){m.weaponName=dst;Object.assign(m.weapon,{kind:'sword',grip:'single',elven:false,master:false,lance:false},weaponFromText(dst))}else{pending.push({name:dst,why:'elemento de swap sin implementar'});ok=false}}}}
  return ok}
// Opciones con nombre: efecto mecánico conocido [02, habilidad homónima del perfil]. Devuelve false si aún no está implementada.
function applyNamed(m,name,e){const k=norm(name);const ab=(e.abilities||[]).find(a=>norm(a.name)&&(k.startsWith(norm(a.name))||norm(a.name).startsWith(k)));
  const on=()=>{m.sr[ab?ab.name:name]=true};
  switch(true){
    case /^trollchain/.test(k):m.missile='Troll Chain';on();return true;   // Cave Troll [02-p135]: arma arrojadiza 3" F5
    case /^asfaloth/.test(k):{const mt=mount('horse');m.mount={kind:'horse',P:Object.assign({},mt.P,{Mv:12}),wounds:mt.P.W,name:'Asfaloth'};m.cav=m.cavalry=true;m.P.Mv=12;m.P0.Mv=12;m.moveAllow=12;m.riderMv=12;m.height=1.5;m.sr.Fleetfoot=true;on();return true}   // Mv 12" y Fleetfoot
    case /^circletofkings/.test(k):m.powers=(m.powers||[]).concat([{name:'Aura of Dismay',cast:6,free:true},{name:"Nature's Wrath",cast:6,free:true}]);return true;   // [doc10-p72] una vez por partida cada uno; se lanza solo como 6 sin Voluntad
    case /^crownofmorgul/.test(k):m.P.A=3;m.P0.A=3;m.sr['Crown of Morgul']=true;return true;   // Rey Brujo [02-p114]: Ataque 3 y repite un dado al Lanzar
    case /^royalstandardofrohan/.test(k):m.banner='Royal Standard of Rohan';m.sr['Royal Standard of Rohan']=true;return true;   // Gamling [02-p68]
    case /^additionalelvenmadesword/.test(k):m.P.A=3;m.P0.A=3;m.P.F=7;m.P0.F=7;m.sr.Bladelord=true;m.extraSword=true;return true;   // Thranduil [doc10-p72]: Ataques 3, Pelea 7 y Bladelord
    case /^merrypippin$/.test(k):m.merryPippinOpt=true;return true;   // [02-p95] los dos Hobbits se crean como modelos pasajeros al ensamblar la fuerza (assembleForce)
    case k==='orcrist':Object.assign(m.weapon,{kind:'sword',grip:'hh',elven:true});m.sr.Bane=['Orc','Goblin','Uruk-hai'];m.sr.Terror=['Goblin','Orc','Uruk-hai'];m.sr.Orcrist=true;return true;   // Orcrist [doc10-p9]: espada élfica de mano y media; Bane de Orcos/Trasgos/Uruk-hai y Terror contra ellos
    case k==='armourofgondolin':m.P.D+=require('./wargear').armourBonus('heavy',null);m.P0.D=m.P.D;on();return true;                  // armadura pesada; sin Poder Brutal de Monstruos
    case k==='crownofmorgul':m.P.A=3;m.P0.A=3;on();return true;                                                                       // Ataques 3; repetir un dado al Lanzar/Resistir (pendiente en magic)
    case k==='shieldofcirithungol':m.weapon.shield=true;m.P.D+=1;m.P0.D=m.P.D;on();return true;                                       // escudo; Derribo al cargar como Caballería (pendiente)
    case k==='toughhide':m.P.W=9;m.P0.W=9;m.wounds=9;m.P.D=9;m.P0.D=9;on();return true;                                                // Dragón: Heridas y Defensa 9
    case k==='fly':m.sr.Fly=true;on();return true;
    case k==='thewhitewarg':{const rv=m.P.Mv;   // Azog [doc10-p95]: Huargo Blanco, montura Héroe con reservas propias (Unión Mortal)
      m.mount={kind:'warg',hero:true,name:'The White Warg',P:{Mv:10,F:5,Sh:5,S:5,D:5,A:2,W:2,C:4,M:3,Wi:1,Fa:1},wounds:2};m.cav=m.cavalry=true;m.P.Mv=10;m.P0.Mv=10;m.moveAllow=10;m.riderMv=rv;m.height=1.5;
      m.sr['Deadly Union']=true;m.sr['Fell Sight']=true;m.sr['Terror']=true;
      const st={az:{might:m.might,will:m.will,fate:m.fate},wg:{might:3,will:1,fate:1}};m.dstore=st;   // Unión Mortal: se gasta de cualquiera de las dos reservas como si fuesen un único perfil
      for(const key of ['might','will','fate'])Object.defineProperty(m,key,{configurable:true,enumerable:true,
        get(){return st.az[key]+st.wg[key]},
        set(v){let d=v-(st.az[key]+st.wg[key]);if(d>0){st.az[key]+=d;return}if(v<=0){st.az[key]=0;st.wg[key]=0;return}
          while(d<0){const o=[];if(st.az[key]>0)o.push('azog');if(st.wg[key]>0)o.push('warg');if(!o.length)break;
            const c=o.length>1&&m._S?m._S.decide('deadlyUnion',{model:m,key},o):o[0];st[c==='warg'?'wg':'az'][key]--;d++}}});return true}
    case k==='signaltower':m.sr['Signal Tower']=true;return true;   // Azog [doc10-p94]: torre con sus 7 Lugartenientes (la coloca el motor al empezar); 24 Guerreros en su banda
    case k==='stoneflail':m.sr['Stone Flail']=true;m.weapon=Object.assign({},m.weapon,{kind:'flail',grip:'two'});return true;   // Azog [doc10-p93]
    case /^(armoured)?fellbeast/.test(k):{const arm=/^armoured/.test(k),fb=find('Fell Beast');                               // [02-p114/p149] Bestia Vil: Mv3 F5/3+ S6 D6 (acorazada D7) A2 H3 V3; el jinete gana Volar, Carga Monstruosa y Terror
      m.mount={kind:'fellbeast',name:arm?'Armoured Fell Beast':'Fell Beast',P:Object.assign({},fb.P,{D:arm?7:6}),wounds:fb.P.W,feral:true};m.cav=m.cavalry=true;
      m.sr.Fly=true;m.sr['Monstrous Charge']=true;m.sr.Terror=true;m.mountKw=['Monster','Cavalry'];return true}   // Feral: si el jinete muere o desmonta, la Bestia huye (pendiente en el motor)
    case k==='greateagle':{const ge=find('Great Eagle');   // Radagast [doc10-p80]: «Great Eagle: esto es una montura»; si desmonta, el \u00c1guila pasa autom\u00e1ticamente su Valor para quedarse y luchar (no es Feral)
      m.mount={kind:'eagle',name:'Great Eagle',P:Object.assign({},ge.P),wounds:ge.P.W};m.cav=m.cavalry=true;
      m.sr.Fly=true;m.sr['Monstrous Charge']=true;m.sr.Terror=true;m.mountKw=['Monster','Cavalry','Eagle'];return true}
    case k==='shadowfax':{m.mount={kind:'horse',name:'Shadowfax',P:{Mv:12,F:0,Sh:7,S:4,D:5,A:0,W:1,C:5,M:0,Wi:2,Fa:1},wounds:1};m.cav=m.cavalry=true;m.P.Mv=12;m.P0.Mv=12;m.moveAllow=12;m.riderMv=12;m.height=1.5;return true}   // [02-p34] Mv12 S4 D5 W1 C5 (la montura tiene su propia Voluntad 2 / Destino 1: pendiente)
    case /^warcamel/.test(k):{const c=find('War Camel (mount)');m.mount={kind:'camel',name:'War Camel',P:Object.assign({},c.P),wounds:c.P.W};m.cav=m.cavalry=true;m.P.Mv=c.P.Mv;m.P0.Mv=c.P.Mv;m.moveAllow=c.P.Mv;m.riderMv=c.P.Mv;m.height=1.5;m.sr.Impaler=true;return true}   // [02-p203] Mv10 S4 D4 W1 C2; Empalar (pendiente en carga)
    case k==='gnarledhide':m.P.D=8;m.P0.D=8;on();return true;                                                  // [02-p195] Mûmak Defensa 8
    case k==='tuskweapons':m.sr.Trample={hits:4,S:9};on();return true;                                          // [02-p195] 4 impactos F9 al Pisotear
    case k==='foultemperament':m.P.A=4;m.P0.A=4;m.couragePenalty=1;on();return true;                           // [02-p195] Ataques 4, -1 a Valor
    case k==='venombackspider':m.sr.Venom=true;m.venomBack=true;on();return true;   // Poison Blood [02-p158]: Giant Spider mejorada, gana Venom
    case k==='rocks':m.howdahRocks={range:8,S:6};on();return true;                                              // [02-p195] la tripulación dispara a 8", F6, si no mueve (pendiente en tiro)
    case k==='sigilsofdefiance':m.howdahSigils=true;on();return true;                                           // [02-p195] tripulación: Resistente a la Magia + ignora Herida con 6 (pendiente)
    case k==='rappellinglines':m.howdahRappel=true;on();return true;                                            // [02-p195] bajar por cuerdas (pendiente)
    case /^mahudbeastmasterchieftain/.test(k):m.beastmasterChieftain=true;on();return true;                   // [02-p195] sustituye al Comandante (perfil propio: pendiente)
    case /^upgradetoblackdragons/.test(k):m.P.F=4;m.P0.F=4;m.P.C=4;m.P0.C=4;m.upgrade='Black Dragons';return true;   // [02-p184/185] Dragones Negros: Pelea 4 y Valor 4
    case /handandahalfsword$/.test(k):m.weaponName=name;return true;                                                      // arma con nombre (Celeborn)
    case k==='sting':m.weapon.elven=true;m.sr.Sting=true;if(e.hobbit)m.sr['Sting+1']=true;return true;   // Sting [doc10-p17]: daga élfica; en El Hobbit +1 Fuerza al Golpear
    case /^(theonering|thering)$/.test(k):m.ring=true;m.sr['The One Ring']=true;return true;   // Anillo Único [01-p91]: Portador (sin Voluntad de Sauron si 'It has not yet Awoken')
    case /^(breathefire|wyrmtongue|morgulblade|trollchain|mirrorofgaladriel|anduril)/.test(k):on();return true;   // marcadas; su mecánica propia se cablea en su regla
    default:return false}}
function applyOptions(m,unitName,chosen){const e=profile(unitName);let points=0;const applied=[],named=[],pending=[];
  for(const c of chosen||[]){const opt=(e.options||[]).find(o=>norm(o.name)===norm(c))||(e.options||[]).find(o=>norm(o.name).startsWith(norm(c)))||(e.options||[]).find(o=>/^(may)?swap/.test(norm(o.name))&&norm(o.name).endsWith(norm(c)));   // «may swap shield for mattock» se pide como «mattock» [16-p9]
    if(!opt){pending.push({name:c,why:'opción no existe para '+unitName});continue}
    points+=opt.pts||0;const k=classifyOption(opt.name);
    switch(k.kind){
      case'shield':m.weapon.shield=true;m.P.D+=1;m._shBought=true;if(k.named)m.sr[k.named]=true;break;                                   // [01-p92] +1 Defensa
      case'armour':{const W=require('./wargear'),kind=k.armour==='mithril'?'heavy':k.armour;
        // [01-p92] la armadura mejorada suma menos si ya lleva armadura (la del perfil o la comprada antes)
        let have=m._armHave||m.armKind||null;if(!have){const w=Array.isArray(e.wargear)?e.wargear.join(' '):String(e.wargear||'');have=armKindFromText(w)}
        m.P.D+=W.armourBonus(kind,have);m._armHave=kind;m.armKind=(have==='heavydwarf'||kind==='heavydwarf')?'heavydwarf':kind==='armour'?(have||'armour'):kind;if(k.armour==='mithril')m.mithril=true;break}
      case'mount':{const mt=mount(k.mount);if(k.mount==='elk')m.thrElk=true;m.mount=Object.assign({kind:mt.kind,pony:mt.pony,P:mt.P,wounds:mt.P.W,name:mt.name});m.cav=m.cavalry=true;m.P.Mv=mt.P.Mv;m.P0.Mv=mt.P.Mv;m.moveAllow=mt.P.Mv;m.riderMv=mt.P.Mv;m.height=1.5;Object.assign(m.sr,mt.sr||{});break}
      case'missile':case'thrown':m.missile=normMissile(k.weapon);if(k.poisoned)m.poisonedMissile=true;break;
      case'cloak':m.sr['Stalk Unseen']=true;break;                                        // [01-p90] Capa élfica
      case'banner':m.banner=k.name;if(/Royal Standard of Rohan/i.test(k.name||''))m.sr['Royal Standard of Rohan']=true;break;case'horn':m.horn=true;break;case'drum':m.drum=k.name;break;
      case'weapon':if(/^whip$/i.test(k.weapon)&&!m.missile)m.missile='Whip';   /* [01-p87] el látigo cuenta como arma arrojadiza de 2" y Fuerza 1 */if(/mattock/i.test(k.weapon))m.sr.Mattock=true;if(/twin blades/i.test(k.weapon)&&/^Watcher of Karna/i.test(m.name||'')){m.P.A=Math.max(m.P.A,2);m.P0.A=Math.max(m.P0.A,2)}   /* Twin Blades [02-p202] */
      m.weaponName=k.weapon;Object.assign(m.weapon,{kind:'sword',grip:'single',elven:false,master:false,lance:false},weaponFromText(k.weapon));break;   // la opción de arma sustituye el arma base [01-p84]
      case'swap':{const r=applySwap(m,k.name,pending);if(!r)named.push(opt.name);break}
      default:if(!applyNamed(m,opt.name,e)){named.push(opt.name)}}
    applied.push({name:opt.name,pts:opt.pts||0,kind:k.kind})}
  if(m.P0&&m.P0.D!==m.P.D)m.P0.D=m.P.D;   // escudo/armadura comprados: la Defensa base también sube (si no, el reinicio de cada turno la perdería) [01-p91,p92]
  m.ptsOpt=(m.ptsOpt||0)+points;   // puntos de las opciones (para «puntos de modelos muertos» de los escenarios [16-p10])
  // Engorrosa [01-p92]: un modelo con escudo que cambia a un arma a dos manos conserva el escudo pero no recibe su +1 de Defensa (el perfil lo trae sumado)
  if(m.weapon&&m.weapon.shield&&m.weapon.grip==='two'&&!m._cumbersome){m._cumbersome=true;m.P.D=Math.max(1,m.P.D-1);if(m.P0)m.P0.D=Math.max(1,m.P0.D-1)}
  // Escudo con arco/ballesta/pica [01-p92]: puede llevarse, pero no da el +1 de Defensa; el Jinete Experto montado lo conserva y lo pierde al desmontar [01-p104]
  if(m._shBought&&!m._shNoBonus&&!m._cumbersome&&!(m.sr&&m.sr['Shield Throw'])&&!/^Lurtz/i.test(m.name||'')&&m.weapon&&m.weapon.shield&&((m.missile&&/bow/i.test(String(m.missile)))||m.weapon.kind==='pike')){m._shNoBonus=true;
    if(m.sr&&m.sr['Expert Rider']&&m.cav&&m.weapon.kind!=='pike'){m._erShield=true}else{m.P.D=Math.max(1,m.P.D-1);if(m.P0)m.P0.D=Math.max(1,m.P0.D-1)}}
  return{points,applied,named,pending}}
function armyList(name){return LISTS.find(l=>norm(l.army)===norm(name))||null}
// Nivel de alianza entre dos ejércitos [02-p241]: historical|convenient|impossible; el de un ejército consigo mismo = 'same'
function allianceLevel(a,b){if(norm(a)===norm(b))return 'same';for(const mx of [ALL.matrix_good,ALL.matrix_evil]){const ka=Object.keys(mx).find(k=>norm(k)===norm(a)),kb=ka&&Object.keys(mx[ka]).find(k=>norm(k)===norm(b));if(ka&&kb)return mx[ka][kb]}return null}
// Con más de dos ejércitos se usa el nivel más bajo de la matriz [02-p241]
function forceLevel(armies){if([...new Set(armies.map(norm))].some(a=>EXTRA.has(a))&&new Set(armies.map(norm)).size>1)return 'impossible';const rank={same:3,historical:3,convenient:2,impossible:1};let low=null;const u=[...new Set(armies.map(norm))];
  if(u.length<=1)return 'same';for(let i=0;i<u.length;i++)for(let j=i+1;j<u.length;j++){const l=allianceLevel(armies[armies.findIndex(x=>norm(x)===u[i])],armies[armies.findIndex(x=>norm(x)===u[j])]);if(l===null)return null;if(low===null||rank[l]<rank[low])low=l}return low}
// ¿Conserva el Bonus de Ejército? Solo un ejército, o todos Históricos [02-p240-241]
function keepsBonus(armies){const l=forceLevel(armies);return l==='same'||l==='historical'}
// Los Aliados Imposibles solo se benefician de Acciones Heroicas / Aguantad firmes de un Héroe de su misma lista [02-p241]
function impossibleAllies(armies){return forceLevel(armies)==='impossible'}
// Bonus de ejército [02, intro de cada lista]. 'build' = se aplica al montar la fuerza a los modelos que cumplan sel; 'hook' = condicional en partida, activado en S.bonus[side] y resuelto por el motor.
const kwHas=(m,k)=>(m.kw||[]).some(x=>norm(x)===norm(k));
const BONUS={
  'Army of Thror':{hook:['throrBanner']},   'Army of Lake-town':{hook:['purseStrings']},   // [doc10-p18]
  "Thorin's Company":{hook:['thorinCompanyRr1']},   // [doc10-p8]
  "Azog's Legion":{hook:['azogLegionMoB']},   // [doc10-p92] «Let the legions come forth!»
  "Azog's Hunters":{build:[{sel:m=>m.P.Sh>2,statPlus:{Sh:-1}},{sel:m=>/^Azog\b/i.test(m.name||'')&&m.hero&&/^Azog$/i.test(m.name),flag:{tier:1}},{sel:m=>/^Bolg\b/i.test(m.name||'')&&m.hero,flag:{tier:2}}]},   // [doc10-p104] Disparo mejorado en 1
  'Iron Hills':{build:[{sel:m=>/^Dain Ironfoot,? Lord of the Iron Hills/i.test(m.name||''),sr:{'Master of Battle':4}}],hook:['ironHillsReinf']},   // [doc10-p26] «Tronfoot has come!» + Master of Battle 4+ de Dain
  'Halls of Thranduil':{hook:['thranduilStrike']},   // [16-p63]
  'Erebor Reclaimed':{build:[{sel:m=>kwHas(m,'Erebor')&&kwHas(m,'Dwarf'),sr:{'Du Bekar!':true}}]},   // [16-p59] Erebor Dwarf: Du Bekar!
  'Garrison of Dale':{build:[{sel:m=>/^(Captains? of Dale|Warriors? of Dale)/i.test(m.name||''),stat:{Sh:3}}]},   // [16-p53] Capitanes y Guerreros de Dale: Disparo 3+
  'The Shire':{build:[{sel:m=>kwHas(m,'Hobbit'),sr:{'Woodland Creature':true}}]},
  'The Rangers':{build:[{sel:m=>true,sr:{'Woodland Creature':true}},{sel:m=>(m.name==='Dunedain'||/Rangers? of the North|Dunedain/i.test(m.name))&&kwHas(m,'Infantry'),stat:{A:2}}],hook:['rangersStandFast']},
  'Numenor':{build:[{sel:m=>kwHas(m,'Numenor'),statPlus:{C:1}}]},
  'Minas Tirith':{build:[{sel:m=>kwHas(m,'Gondor'),statPlus:{C:1}}]},
  'The Dead of Dunharrow':{build:[{sel:m=>/King of the Dead/i.test(m.name),sr:{'Harbinger of Evil':true}}],hook:['captainlessWarband8']},
  'Arnor':{hook:['arnorProtectKing']},
  'Rohan':{hook:['rohanChargeStrength']},
  'Wildmen of Druadan':{build:[{sel:m=>true,sr:{'Mountain Dweller':true}}],hook:['noStalkUnseenAgainst','captainlessWarband9to12']},
  'Rivendell':{hook:['rivendellRerollShots']},
  'Lothlorien':{build:[{sel:m=>kwHas(m,'Lorien')||kwHas(m,'Lothlorien'),sr:{'Resistant to Magic':true}}]},
  'Fangorn':{build:[{sel:m=>kwHas(m,'Ent'),sr:{Fearless:true}}],hook:['entsImmuneMovementPowers']},
  'The Misty Mountains':{hook:['eagleChargeStrength']},
  'The White Council':{hook:['whiteCouncilResist']},'The Trolls':{hook:['trollsCampfire']},
  'Dark Powers of Dol Guldur':{hook:['necroFreeWill']},
  'The Kingdom of Khazad-dum':{hook:['khazadReroll1ToWound']},
  'Moria':{hook:['moriaTrappedFight']},
  'Isengard':{build:[{sel:m=>/^(Lurtz|Ugluk|Mauhur|Vrasku)/i.test(norm(m.name))||/Uruk-hai Scout/i.test(m.name),sr:{'Woodland Creature':true}}],hook:['isengardBroken66']},
  'The Easterlings':{hook:['easterlingBrokenCourage','easterlingRerollEnd']},
  'Variags of Khand':{hook:['khandBowLimitExempt']},
  'The Serpent Horde':{build:[{sel:m=>/^Haradrim (Warrior|Raider)/i.test(m.name),flag:{poisonedMelee:true,poisonedMissile:true}}],hook:['serpentBows50','serpentPoisonedWeapons']},
  'Far Harad':{hook:['mahudPride']},
  'Corsairs of Umbar':{build:[{sel:m=>kwHas(m,'Corsair'),sr:{Backstabbers:true}}]},
  "Sharkey's Rogues":{hook:['sharkeyStandFastBoard','captainlessWarband10to12']},
  'The Fellowship':{hook:['fellowshipFearlessFrodo','fellowshipNeverBroken']},
  'Barad-dur':{hook:['sauronWarband24','baradDurNeverBroken']},
  'Angmar':{hook:['angmarTerrorNearSpirit']},
  'Mordor':{hook:['mordorMoreModels']},
  'The Fiefdoms':{hook:['fiefdomsStarAbilities']}};
// Aplica el Bonus de ejército de un contingente a sus modelos. Devuelve {applied,hooks}. Solo si la fuerza lo conserva [02-p240].
function applyArmyBonus(models,army,force){const k=Object.keys(BONUS).find(x=>norm(x)===norm(army));const out={applied:[],hooks:[]};if(!k)return out;
  if(force&&force.keepsBonus===false)return out;
  const b=BONUS[k];for(const r of b.build||[]){for(const m of models){if(!r.sel(m))continue;
    if(r.sr)Object.assign(m.sr,r.sr);if(r.flag)Object.assign(m,r.flag);if(r.stat)for(const s in r.stat){m.P[s]=r.stat[s];m.P0[s]=r.stat[s]}
    if(r.statPlus)for(const s in r.statPlus){m.P[s]+=r.statPlus[s];m.P0[s]+=r.statPlus[s]}
    out.applied.push({id:m.id,army:k})}}
  out.hooks=(b.hook||[]).slice();return out}
// Alineamiento de un ejército según la matriz en la que figura [02-p240]
function registerCat(key,e){CAT[key]=e;INDEX.set(norm(key),key)}
const EXTRA=new Map();   // listas registradas fuera de la matriz (Legendary Legions): sin alianzas ni Bonus [14-p100]
function registerArmy(name,align){EXTRA.set(norm(name),align)}
// Wanderers in the Wild [02-p110-112]: no figura en la Matriz de Aliados; cada perfil indica sus aliados. Tom y Goldberry: Convenientes con todo el Bien. Mûrin y Drár: Históricos con Minas Tirith si está Cirion; Convenientes con la lista; Imposibles con el resto
registerArmy('Wanderers in the Wild','good');
const WW=norm('Wanderers in the Wild'),MD_CONV=['The Fellowship','The Shire','The Rangers','Minas Tirith','The Fiefdoms','The Dead of Dunharrow','Rohan','Wildmen of Druadan','Rivendell','Lothlorien','Fangorn','The Misty Mountains','Garrison of Dale','Halls of Thranduil',"Radagast's Alliance",'The White Council'].map(norm);
function wanderersLevel(contingents){const rank={historical:3,convenient:2,impossible:1};let low='historical';const names=cs=>cs.flatMap(c=>c.warbands.flatMap(w=>[w.captain,...(w.followers||[])])).filter(Boolean).map(m=>m.name||'');
  const wc=contingents.filter(c=>norm(c.army)===WW),oth=contingents.filter(c=>norm(c.army)!==WW);if(!wc.length||!oth.length)return null;
  const wn=names(wc),tom=wn.some(n=>/^(Tom Bombadil|Goldberry)/i.test(n)),md=wn.some(n=>/^M[uú]rin|^Dr[aá]r/i.test(n));const cirion=names(oth).some(n=>/^Cirion/i.test(n));
  const lw=l=>{if(rank[l]<rank[low])low=l};
  const barl=wn.some(n=>/^Barliman/i.test(n)),harry=wn.some(n=>/^Harry Goatleaf/i.test(n));   // [17-p87-88]
  const BARL_CONV=['The Shire','The Rangers','Minas Tirith','The Fiefdoms','The Dead of Dunharrow','Rohan','Wildmen of Druadan','Rivendell','Lothlorien','Halls of Thranduil','Fangorn','The Misty Mountains'].map(norm);   // Barliman: Hist. Fellowship; Conv. estos; Imposible el resto
  const HARRY_CONV=['The Rangers','Minas Tirith','The Fiefdoms','The Dead of Dunharrow','Rohan','Wildmen of Druadan','Rivendell','Lothlorien','Fangorn','The Misty Mountains'].map(norm);   // Harry (Bueno): Hist. Fellowship; Conv. estos; Imposible el resto
  const lvlBH=(k,conv)=>k===norm('The Fellowship')?'historical':conv.includes(k)?'convenient':'impossible';
  const lowOf=(a,b)=>rank[a]<=rank[b]?a:b;
  for(const o of oth){const k=norm(o.army);let l='historical';
    if(tom||md){if(tom&&!md)l='convenient';
      else{let lm=MD_CONV.includes(k)?'convenient':'impossible';if(k===norm('Minas Tirith')&&cirion)lm='historical';if(tom){lm=rank[lm]>2?'convenient':lm;l=rank[lm]<2?lm:'convenient'}else l=lm}}
    if(barl)l=lowOf(l,lvlBH(k,BARL_CONV));if(harry)l=lowOf(l,lvlBH(k,HARRY_CONV));
    lw(l)}
  const others=oth.map(o=>o.army);if(new Set(others.map(norm)).size>1){const l2=forceLevel(others);if(l2===null)return null;lw(l2==='same'?'historical':l2)}
  return low}
function alignmentOf(army){if(EXTRA.has(norm(army)))return EXTRA.get(norm(army));const f=mx=>Object.keys(mx).some(k=>norm(k)===norm(army));return f(ALL.matrix_good)?'good':f(ALL.matrix_evil)?'evil':null}
// Valida una fuerza completa: contingents=[{army,warbands:[{captain,followers}]}] [02-p240-241; 01-p131-134]
// Opciones de validación por Bonus de ejército (solo si el contingente lo conserva) [02 Bonus de ejército de cada lista]
function validateOpts(c,solo,lvl){const k=norm(c.army),o={};if(!(solo||lvl==='same'||lvl==='historical'))return o;
  const n=w=>1+w.followers.length;
  if(k===norm('Dark Denizens of Mirkwood')&&c.warbands.some(w=>w.captain&&/Spider Queen/i.test(w.captain.name||''))){   // Beasts of Mirkwood [16-p83]
    const kindOf=m=>(m.kw&&m.kw.includes('Spider'))||/Spider/i.test(m.name||'')?'spider':(m.kw&&m.kw.includes('Warg'))||/Warg/i.test(m.name||'')?'warg':'other';
    o.captainless=w=>{const ms=[w.captain,...w.followers],ks=new Set(ms.map(kindOf));if(ks.has('other'))return false;
      if(ks.size===1)return ks.has('warg')?ms.length>=6:ms.length>=2;return ms.length>=10}}
  if(k===norm('The Dead of Dunharrow'))o.captainless=w=>n(w)>=8;                 // 8 o más modelos
  if(k===norm('Wildmen of Druadan'))o.captainless=w=>n(w)>=9&&n(w)<=12;          // entre 9 y 12
  if(k===norm("Sharkey's Rogues")&&solo)o.captainless=w=>n(w)>=10&&n(w)<=12&&/Ruffian/i.test(w.captain.name)&&w.followers.every(f=>/Ruffian/i.test(f.name)); // fuerza solo Sharkey; 10-12 Rufianes
  if(k===norm("Azog's Hunters"))o.bowFrac=0.5;   // «They strike in the wee small hours…»: 50% de arcos en vez de 33% [doc10-p104]
  if(k===norm('Breaking of the Fellowship'))o.multiHero=w=>true;   // una sola banda con Aragorn de capitán [17-p96]
  if(k===norm("Thorin's Company"))o.heroWarband=w=>true;   // [doc10-p8]
  if(k===norm('Goblin-town'))o.maxFollowers=w=>w.captain&&w.captain.hero?({1:18,2:15,3:12,4:6}[w.captain.tier==null?3:w.captain.tier]||0)+6:0;   // «Down down down in Goblin-town» [doc10-p118]: cada Héroe Goblin +6 al tamaño máximo de su banda
  if(k===norm("Assault upon Helm's Deep"))o.maxFollowers=w=>w.captain&&w.captain.tier<5?({1:18,2:15,3:12,4:6}[w.captain.tier==null?3:w.captain.tier]+6):0;   // The Isengard Hordes: +6 seguidores [15]
  if(k===norm('Halls of Thranduil'))o.bowExempt=m=>/^Mirkwood Ranger/i.test(m.name);   // [16-p63] Mirkwood Rangers no cuentan para el Límite de Arcos
  if(k===norm('Variags of Khand'))o.bowExempt=m=>/Khandish (Horsemen|Charioteers)/i.test(m.name);
  if(k===norm('Rangers of Ithilien'))o.check=wbs=>{   // Rangers of Ithilien [doc14]: Samwise solo con Frodo; Smeagol solo con ambos; no lideran Guerreros; Captured by Gondor: juntos en una banda o en la de Faramir
    const R={f:/^Frodo/i,s:/^Sam(wise)?\b/i,g:/^Sm[eé]agol/i},errs=[];const all=[];for(const w of wbs)all.push(...[w.captain,...(w.followers||[])].filter(Boolean).map(m=>({m,w})));
    const has=r=>all.some(x=>R[r].test(x.m.name));
    if(has('s')&&!has('f'))errs.push('Samwise solo se incluye si se incluye a Frodo [doc14]');if(has('g')&&!(has('f')&&has('s')))errs.push('Smeagol solo se incluye si se incluyen Frodo y Sam [doc14]');
    const ring=all.filter(x=>R.f.test(x.m.name)||R.s.test(x.m.name)||R.g.test(x.m.name));
    for(const x of ring)if(wbs.some(w=>w.captain===x.m&&(w.followers||[]).some(f=>!f.hero&&!ring.some(y=>y.m===f))))errs.push('Frodo, Sam y Smeagol no pueden liderar Guerreros [doc14]');
    if(ring.length>1&&new Set(ring.map(x=>x.w)).size>1)errs.push('Captured by Gondor: Frodo, Sam y Smeagol deben desplegarse juntos en una banda o formar parte de la banda de Faramir [doc14]');
    return errs};
  if(k===norm('Rangers of Ithilien'))o.bowExemptWb=(w,m)=>/^(?:.*::)?Rangers? of Gondor/i.test(m.name)&&w.captain&&/^(?:.*::)?(Faramir|Madril|Damrod|Anborn|Mablung)/i.test(w.captain.name);   // Faramir's Rangers [doc14]
  if(k===norm('Paths of the Druadan'))o.bowExempt=m=>/^Rider of Rohan/i.test(m.name);   // Paths of the Druadan: los Jinetes de Rohan no cuentan para el Límite de Arcos
  if(k===norm('The Serpent Horde'))o.bowFrac=0.5;
  if(k===norm('Barad-dur'))o.maxFollowers=w=>/^Sauron/i.test(w.captain.name)?24:0;   // ASUNCIÓN: 'tamaño de warband 24' = 24 seguidores del capitán (igual que la tabla de Tiers [01-p133] cuenta seguidores)
  return o}
// Composición Hobbit [16-p54 Brand, 16-p61 Thorin III]: Garrison of Dale y Erebor Reclaimed ignoran la matriz si hay esos Héroes
const HB_CONV=['The Dead of Dunharrow','Fangorn','The Fellowship','The Fiefdoms','Halls of Thranduil','Lothlorien','Minas Tirith','The Misty Mountains','The Rangers','Rivendell','Rohan','The Shire','Wildmen of Druadan'];
function hobbitPairLevel(a,b,names){const na=norm(a),nb=norm(b),G=norm('Garrison of Dale'),E=norm('Erebor Reclaimed');
  const has=re=>names.some(n=>re.test(n));
  const brand=has(/^Brand, King of Dale|^Bard II, Prince of Dale/i),thorin=has(/^Dain Ironfoot, King Under the Mountain|^Thorin III Stonehelm/i);
  const conv=o=>HB_CONV.some(c=>norm(c)===o);
  if(na===G&&brand||nb===G&&brand){const o=na===G?nb:na;if(o===E)return thorin?'historical':'impossible';return conv(o)?'convenient':'impossible'}
  if(na===E&&thorin||nb===E&&thorin){const o=na===E?nb:na;if(o===G)return brand?'historical':'impossible';return conv(o)?'convenient':'impossible'}
  return null}
const isNamedHero=m=>!!(m&&m.hero&&!/^(Captain of |Orc Captain|Uruk-hai Captain|Easterling Captain|Haradrim Chieftain)/i.test(m.name||''));
function validateForce(contingents,M){M=M||require('./matched');const err=[];
  if(!contingents.length)return['La fuerza no tiene contingentes'];
  const al=new Set(contingents.map(c=>alignmentOf(c.army)));if(al.has(null))err.push('Ejército desconocido en la matriz de alianzas');
  if(al.size>1)err.push('Una fuerza no puede contener modelos Buenos y Malvados [02-p240]');
  const armies=contingents.map(c=>c.army);let lvl=forceLevel(armies);{const wl=wanderersLevel(contingents);if(wl)lvl=wl}if(lvl===null)err.push('Alianza no definida en la matriz');
  {const nm=contingents.flatMap(c=>c.warbands.flatMap(w=>[w.captain,...(w.followers||[])])).filter(Boolean).map(m=>m.name||'');   // [16-p54/p61]
   const u=[...new Set(armies.map(norm))];if(u.length>1&&(u.includes(norm('Garrison of Dale'))||u.includes(norm('Erebor Reclaimed')))){
     const rank={historical:3,convenient:2,impossible:1,same:3};let low=null;for(let i=0;i<u.length;i++)for(let j=i+1;j<u.length;j++){
       const ai=armies.find(x=>norm(x)===u[i]),aj=armies.find(x=>norm(x)===u[j]);const l=hobbitPairLevel(ai,aj,nm)||allianceLevel(ai,aj);
       if(l===null){low=null;break}if(low===null||rank[l]<rank[low])low=l}
     if(low)lvl=low}
   if(nm.some(n=>/^Girion, Lord of Dale/i.test(n))&&nm.some(n=>/^Brand, King of Dale|^Bard II, Prince of Dale/i.test(n)))err.push('Brand o Bard II no pueden ir con Girion [16-p54]');
   if(nm.some(n=>/^Thorin III Stonehelm|^Dain Ironfoot, King Under the Mountain/i.test(n))){
     for(const c of contingents)if(norm(c.army)===norm('Erebor Reclaimed'))for(const w of c.warbands)for(const m of [w.captain,...(w.followers||[])].filter(Boolean))
       if(/^Dwalin/i.test(m.name||'')&&m.mount&&/goat/i.test((m.mount.name||'')+(m.mount.kind||'')))err.push('Con Dain/Thorin III, Dwalin no puede llevar War Goat [16-p61]');
     for(const bad of ['Thorin Oakenshield, King Under the Mountain','Kili the Dwarf, Champion of Erebor','Fili the Dwarf, Champion of Erebor','Balin the Dwarf, Champion of Erebor','Bombur the Dwarf, Champion of Erebor','Ori the Dwarf, Champion of Erebor','Oin the Dwarf, Champion of Erebor','Dain Ironfoot of the Iron Hills'])
       if(contingents.some(c=>norm(c.army)===norm('Erebor Reclaimed')&&c.warbands.some(w=>[w.captain,...(w.followers||[])].filter(Boolean).some(m=>norm(m.name)===norm(bad)))))err.push(`Con Dain/Thorin III no puede incluirse a ${bad} de Erebor Reclaimed [16-p61]`)}}
  for(const c of contingents){
    if(!c.warbands.some(w=>w.captain&&w.captain.hero))err.push(`${c.army}: cada contingente aliado debe tener al menos un Héroe [02-p240]`);
    for(const w of c.warbands)if(w.captain&&/^Snaga, Orc Captain/i.test(w.captain.name||'')){   // Servant of Mordor [15-p73]: solo Orcos en su banda
      for(const f of w.followers||[])if(!(f.kw&&f.kw.includes('Orc')))err.push(`${c.army}: Snaga solo puede incluir modelos Orco en su banda (${f.name}) [15-p73]`)}
    const vo=validateOpts(c,contingents.length===1,lvl);   // Elrond [02-p78]: los Rivendell Knights no cuentan para el Límite de Arcos
    if(c.warbands.some(w=>[w.captain,...(w.followers||[])].filter(Boolean).some(m=>/^Elrond,? Master of Rivendell/i.test(m.name||'')))){const pe=vo.bowExempt;vo.bowExempt=m=>/^Rivendell Knight/i.test(m.name||'')||(pe&&pe(m))}
    for(const e of M.validate(c.warbands,vo))err.push(`${c.army}: ${e}`)}   // el Límite de arcos se calcula por contingente aliado [02-p241]
  const heroes=[];for(const c of contingents)for(const w of c.warbands){if(w.captain&&w.captain.hero)heroes.push(w.captain)}
  if(heroes.length&&heroes.every(h=>h.tier!=null&&h.tier>3))err.push('Los Héroes Menores e Independientes no pueden ser el líder del ejército: hace falta un Héroe de Fortaleza o superior [01-p133]');
  const top=Math.min(...heroes.map(h=>h.tier||9));let leaders=heroes.filter(h=>(h.tier||9)===top);
  {// La Regla del Uno [01-p132]: solo un personaje con nombre por identidad (todas sus versiones) y solo un objeto con nombre igual en toda la fuerza
   const ONE=[/^Aragorn/,/^Gandalf/,/^Legolas/,/^Gimli/,/^Frodo/,/^Samwise/,/^Meriadoc/,/^Peregrin/,/^Boromir/,/^Theoden/,/^Elrond/,/^Galadriel/,/^Celeborn/,/^Saruman/,/^The Dark Lord Sauron/,/^(The )?Witch-?king/,/^Khamul/,/^Thorin(?! III)/,/^(Kili|Fili|Balin|Dwalin|Bifur|Bofur|Bombur|Ori|Nori|Dori|Oin|Gloin)\b/,/^Bilbo/,/^Bard(?! II)\b/,/^Dain/,/^Thranduil/,/^Azog/,/^Bolg/,/^Beorn/,/^Tauriel/,/^(Smeagol|Gollum)/,/^Radagast/,/^Denethor/,/^Eomer/,/^Eowyn/,/^Isildur/,/^Elendil/,/^Gil-?galad/,/^Glorfindel/,/^Arwen/,/^Haldir/,/^Treebeard/,/^Gwaihir/,/^Tom Bombadil/,/^Lurtz/,/^Ugluk/,/^Grima/,/^The Mouth of Sauron/,/^Smaug/,/^Shelob/,/^Murin/,/^Thror\b/,/^Thrain/,/^Girion/,/^Grimbeorn/,/^Durin/,/^Thrydan/,/^Mauhur/,/^Vrasku/,/^Sharkey/,/^Sharku/,/^Ashrak/,/^Gildor/,/^Cirdan/,/^Rumil/,/^Orophin/,/^Erestor/,/^Lindir/];
   const norm2=n=>String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^The (?=Witch)/,'');
   const all=contingents.flatMap(c=>c.warbands.flatMap(w=>[w.captain,...(w.followers||[])])).filter(Boolean);
   const seen=new Map();for(const m of all){if(!m.hero)continue;const n=norm2(m.name);const i=ONE.findIndex(r=>r.test(n));if(i<0)continue;
     if(seen.has(i)&&seen.get(i)!==m)err.push(`Regla del Uno: ${m.name} y ${seen.get(i).name} son el mismo personaje [01-p132]`);else seen.set(i,m)}
   const gear=new Map();for(const m of all){const g=m.weaponName;if(!g||!/^(Orcrist|Glamdring|Sting|Narsil|Anduril|Herugrim|Guthwine|Anglachel|Ringil|Aeglos|Gurthang|Anguirel)\b/i.test(g))continue;
     const k=g.toLowerCase().match(/^\w+/)[0];if(gear.has(k)&&gear.get(k)!==m)err.push(`Regla del Uno: ${g} solo puede llevarse una vez en el ejército [01-p132]`);else gear.set(k,m)}}
  {const hasN=re=>heroes.filter(h=>re.test(h.name||''));   // Líder obligatorio: Sauron [02-p117], Denethor salvo con Aragorn Rey Elessar [02-p39]
   const forced=hasN(/^The Dark Lord Sauron/i).concat(hasN(/^Denethor/i).filter(()=>!heroes.some(h=>/^Aragorn,? King Elessar|^Aragorn King Elessar/i.test(h.name||''))));
   if(forced.length)leaders=forced}
  {const nm=contingents.flatMap(c=>c.warbands.flatMap(w=>[w.captain,...(w.followers||[])])).filter(Boolean).map(m=>m.name||'');   // Serve the Master of the Precious [02-p19]: Sméagol solo si Frodo está en el ejército
   if(nm.some(n=>/^Smeagol\b/i.test(n))&&!nm.some(n=>/^Frodo\b/i.test(n)))err.push('Sméagol solo puede incluirse si Frodo está en el ejército [Serve the Master of the Precious]')}
  for(const c of contingents)for(const w of c.warbands){   // Sharkey: The Chief [02-p213]: siempre es el Líder de su banda y Worm es su primer seguidor
    const inW=(w.followers||[]).find(f=>/^Sharkey\b/i.test(f.name||''));if(inW)err.push('Sharkey debe ser el Líder de su banda [02-p213]');
    if(w.captain&&/^Sharkey\b/i.test(w.captain.name||'')&&!(w.followers&&w.followers[0]&&/^Worm\b/i.test(w.followers[0].name||'')))err.push('Worm debe ser el primer seguidor de la banda de Sharkey [02-p213]')}
  // Gil-galad [02-p73]: con Arwen, Elladan y Elrohir, Lindir o Bilbo pierde el Bonus de ejército y la fuerza son Aliados Imposibles con toda otra lista, diga lo que diga la matriz
  const names=contingents.flatMap(c=>c.warbands.flatMap(w=>[w.captain,...w.followers])).filter(Boolean).map(m=>m.name);
  const gg=names.some(n=>/Gil-?galad/i.test(n))&&names.some(n=>/Arwen|Elladan|Elrohir|Lindir|Bilbo/i.test(n));
  let lvlF=lvl,keeps=contingents.length===1||keepsBonus(armies);
  if(gg){keeps=false;if(new Set(armies.map(norm)).size>1)lvlF='impossible'}
  if(names.some(n=>/^Goldberry/i.test(n))&&!names.some(n=>/^Tom Bombadil/i.test(n)))err.push('Goldberry solo puede incluirse con Tom Bombadil [02-p113]');
  // Ashrâk Poison Blood [02-p158]: las Giant Spider solo pueden mejorarse a Venom-back si Ashrâk está en la fuerza
  if(!names.some(n=>/^Ashr/i.test(n))&&contingents.some(c=>c.warbands.some(w=>[w.captain,...(w.followers||[])].filter(Boolean).some(m=>m.venomBack))))err.push('Venom-back spider requiere a Ashrâk en la fuerza [02-p158]');
  // Eorl the Young [02-p70]: con otro Héroe con nombre de Rohan pierde el Bonus de ejército; toda alianza es Aliados Imposibles, salvo Minas Tirith si su fuerza no incluye Héroes con nombre
  {const eorl=names.some(n=>/^Eorl the Young/i.test(n));
   if(eorl){const rohan=contingents.filter(c=>norm(c.army)===norm('Rohan'));
     const otherNamed=rohan.some(c=>c.warbands.some(w=>[w.captain,...(w.followers||[])].filter(Boolean).some(m=>isNamedHero(m)&&!/^Eorl the Young/i.test(m.name||''))));
     if(otherNamed)keeps=false;
     if(new Set(armies.map(norm)).size>1){
       const bad=contingents.some(c=>norm(c.army)!==norm('Rohan')&&!(norm(c.army)===norm('Minas Tirith')&&!c.warbands.some(w=>[w.captain,...(w.followers||[])].filter(Boolean).some(m=>isNamedHero(m)))));
       if(bad){lvlF='impossible';keeps=false}}}}
  // Knights of the Dragon Cult [02-p186]: las bandas de Dragon Knights solo incluyen Easterlings con la mejora Black Dragon
  for(const c of contingents)for(const w of c.warbands)if(w.captain&&/^Easterling Dragon Knight/i.test(w.captain.name||''))
    for(const f of w.followers||[])if(!(f.options&&f.options.some&&f.options.some(o=>/black dragon/i.test(typeof o==='string'?o:o.name||''))||f.blackDragon||/black dragon/i.test(f.name||'')))
      err.push(`Knights of the Dragon Cult: ${f.name} sin Black Dragon no puede ir con un Dragon Knight [02-p186]`);
  return{errors:err,level:lvlF,keepsBonus:keeps,leaderCandidates:leaders,impossible:lvlF==='impossible'}}
// Monta una fuerza completa desde una especificación y la valida [02-p240-241; 01-p131-134].
// spec = {contingents:[{army, warbands:[{captain:{name,options:[..]}, followers:[{name,options:[..],count:n}]}]}]}
// Devuelve {models, contingents, validation, points, pending, install(S)}; install activa los hooks de Bonus y las Alianzas Imposibles al crear la partida.
// Mejoras de banda/ejército [02: Erkenbrand p64, Grimbold p65, Gil-galad p73, Gildor p79, Galadriel/Celeborn p83/84, Durin p97, Mauhúr p171]
// from = unidad base; cap = capitán exigido; scope 'warband' (en su banda) o 'army'; pts = coste por modelo; fx = efecto
const UPGRADES={
  "Westfold Redshields":{from:'Rider of Rohan',cap:/Erkenbrand/i,scope:'warband',pts:1,fx:(m,cap)=>{m.bannerAura={src:cap.id,range:3}}},   // en rango de estandarte si Erkenbrand está a 3"
  "Guardians of the King":{from:'Grim Hammer',cap:/^Thror$/i,scope:'warband',pts:1,fx:m=>{m.P.S=4;m.P0.S=4}},   // Thrór [doc10-p19]: Fuerza 4
  "Helmingas":{from:'Warrior of Rohan',cap:/Grimbold/i,scope:'army',pts:1,fx:m=>{m.P.S=4;m.P0.S=4}},
  "King's Guard":{from:'High Elf Warrior',cap:/Gil-?galad/i,scope:'warband',pts:1,fx:m=>{m.P.F=6;m.P0.F=6;m.P.Sh=3;m.P0.Sh=3}},   // Pelea 6/3+
  "Noldorin Exiles":{from:'Wood Elf Warrior',cap:/Gildor/i,scope:'warband',pts:1,asArmy:'Rivendell',fx:m=>{m.P.Mv=8;m.P0.Mv=8;m.moveAllow=8}},   // Lothlórien como si fueran de esta lista; Mv 8"
  "Galadhrim Guard":{from:'Galadhrim Warrior',cap:/Galadriel|Celeborn/i,scope:'warband',pts:1,fx:m=>{m.P.C=6;m.P0.C=6}},
  "Hearthguard":{from:'Khazad Guard',cap:/Durin/i,scope:'warband',pts:2,fx:m=>{m.sr.Burly=true}},
  "Marauders":{from:'Uruk-hai Scout',cap:/Mauhur/i,scope:'warband',pts:1,fx:m=>{m.P.Mv=8;m.P0.Mv=8;m.moveAllow=8}}};
function applyUpgrade(m,name,capModel,armyHasCap,errs){const u=UPGRADES[name];if(!u){errs.push(`Mejora desconocida: ${name}`);return 0}
  if(norm(m.name)!==norm(u.from)){errs.push(`${name}: solo para ${u.from}, no para ${m.name}`);return 0}
  if(u.scope==='warband'?!(capModel&&u.cap.test(capModel.name)):!armyHasCap(u.cap)){errs.push(`${name}: requiere ${u.cap.source.replace(/\\/g,'')} ${u.scope==='warband'?'como capitán de la banda':'en el ejército'}`);return 0}
  u.fx(m,capModel);m.upgrade=name;return u.pts}
function assembleForce(E,side,spec,M){M=M||require('./matched');const AB=require('./armybonus');
  let id=1,points=0;const models=[],pending=[],conts=[],hooksFor=[],upErr=[],capRef={cap:null};
  // Unidad de asedio: el modelo devuelto es la Máquina (cuenta como seguidor de la banda); la tripulación se añade a la fuerza y lleva siegeOf [01-p115]
  const mkSiege=(army,wi,u,e,m)=>{const su=e.siegeUnit,opts=u.options||[];const has=re=>opts.some(o=>re.test(o)),cnt=re=>opts.filter(o=>re.test(o)).length;
    const sup=has(/Superior Construction/i),eng=has(/Engineer Captain/i),extra=cnt(/Additional (Dwarf )?Crew/i),flam=has(/Flaming/i),swift=has(/Swift Reload/i),heads=has(/Severed Heads/i);
    m.siege=Object.assign({},su.siege,{disabled:false});if(sup)m.siege.range=(m.siege.range||48)+12;   // Superior Construction: +12" de alcance máximo [01-p120]
    if(flam)m.siege.flaming=true;if(swift)m.siege.swift=true;if(heads)m.siege.heads=true;
    m.P.D=10;m.r=su.siege.large?1.5:1;m.pos={x:0,y:0};m.engine=true;m.captainOf=undefined;let pts=(parseInt(e.pts)||0);
    const pr=su.opts||{};for(const o of opts)for(const [re,v] of [[/Superior Construction/i,pr.sup],[/Engineer Captain/i,pr.cap],[/Additional (Dwarf )?Crew/i,pr.extra],[/Flaming/i,pr.flam],[/Swift Reload/i,pr.swift],[/Severed Heads/i,pr.heads]])if(re.test(o))pts+=v||0;
    m.pts=pts;points+=pts;models.push(m);
    const n=su.crew+extra,list=[];for(let i=0;i<n;i++)list.push(su.crewUnit);if(su.troll)list.push(su.troll);
    list.forEach((cn,i)=>{const isTroll=su.troll&&i===list.length-1,isCap=eng&&i===0&&!isTroll;const c=build(E,id++,side,isCap?su.captain:cn,0,0,{army,warband:wi});
      const ang=i*Math.PI/3+Math.PI,d=m.r+c.r;c.pos={x:Math.cos(ang)*d,y:Math.sin(ang)*d};   // en contacto de peana con la máquina [01-p115]
      if(isTroll){c.siegeTroll=true}else if(!isCap){if(su.crewD){c.P.D=su.crewD;c.P0.D=su.crewD}c.weapon.shield=false;c.weapon.kind='sword';c.weapon.grip='single'}else{c.captain=true}
      if(i===0&&!eng&&!isTroll){c.veteran=true;c.hero=true;c.might=c.P.M=1;c.will=c.P.Wi=1;c.fate=c.P.Fa=1;c.P0.M=c.P0.Wi=c.P0.Fa=1;c.kw=(c.kw||[]).filter(k=>k!=='Warrior');if(!c.kw.includes('Hero'))c.kw.push('Hero')}   // Veterano de Asedio: 1 Poder/Voluntad/Destino, Héroe en vez de Guerrero [01-p114]
      c.siegeOf=m.id;c.crewFamily=su.siege.family;c.pts=0;models.push(c)});
    return m};
  // Carro de Iron Hills [doc10-p32-34]: el carro es el modelo de la banda; la tripulación (inHowdah) va dentro. Cuenta como un modelo (Campeones: cuatro)
  const mkChariot=(army,wi,u,e,m)=>{const opts=u.options||[],champ=opts.some(o=>/Champions of Erebor/i.test(o)),cap=opts.some(o=>/Iron Hills Captain/i.test(o));
    m.r=2;m.pos={x:0,y:0};m.face=0;m.sr=Object.assign(m.sr||{},{Fearless:true,'Monstrous Charge':true,'Large War Machine':true,'Rapid Fire Bolt Thrower':true});m.cavalry=false;
    let pts=parseInt(e.pts)||0;const names=champ?['Balin the Dwarf Champion of Erebor','Dwalin the Dwarf Champion of Erebor','Kili the Dwarf Champion of Erebor','Fili the Dwarf Champion of Erebor']:[cap?'Iron Hills Captain':'Iron Hills Dwarf','Iron Hills Dwarf','Iron Hills Dwarf','Iron Hills Dwarf'];
    if(champ)pts+=325;else if(cap)pts+=75;
    const crew=names.map((n,i)=>{const c=build(E,id++,side,n,0,0,{army,warband:wi});c.inHowdah=true;c.pos={x:0,y:0};c.chariotCrew=m.id;c.pts=0;
      if(!champ){c.noCount=!(cap&&i===0);if(i===0&&cap){c.kw=(c.kw||[]).filter(k=>k!=='Warrior');if(!c.kw.includes('Hero'))c.kw.push('Hero')}else{c.weapon.shield=false;c.P.D=6;c.P0.D=6;c.weapon.kind='sword';c.weapon.grip='single'}}
      else{c.kw=(c.kw||[]).filter(k=>k!=='Warrior');if(!c.kw.includes('Hero'))c.kw.push('Hero')}
      models.push(c);return c});
    if(champ)m.noCount=true;   // la versión con Campeones cuenta como cuatro modelos para el Punto de Ruptura (los cuatro Héroes) [doc10-p34]
    m.warBeast={chariot:'ih',hits:3,str:6,crew,bolt:crew[champ?1:crew.length-1]};   // Dwalin maneja siempre la ballesta de repetición
    m.pts=pts;points+=pts;m.captainOf=undefined;models.push(m);return m};
  const mkOne=(army,wi,u,asCaptain)=>{const e=profile(u.name);const m=build(E,id++,side,u.name,0,0,{army,warband:wi});
    if(/^Harry Goatleaf/i.test(u.name||'')){const kw=(m.kw||[]).filter(k=>k!=='Minor Hero'&&k!=='Hero of Fortitude');kw.push(side==='good'?'Minor Hero':'Hero of Fortitude');m.kw=kw;m.tier=side==='good'?4:3}   // Harry: H\u00e9roe Menor como Bueno; H\u00e9roe de Fortaleza como Malo [17-p88]
    if(e.chariotUnit)return mkChariot(army,wi,u,e,m);
    if(e.siegeUnit)return mkSiege(army,wi,u,e,m);
    // Bestias de Guerra en lista [02-p150,p198,p206][01-p81]: Comandante (conductor) + Bestia + tripulación dentro del Howdah
    if(/\((War Mumak of Harad|Great Beast of Gorgoroth)\)|alternativo, War M[uû]mak|^The Mumak War ?leader/i.test(u.name)){
      const gb=/Great Beast/i.test(u.name),bn=u.beast||(gb?'Great Beast of Gorgoroth (beast)':/Mumak War ?leader/i.test(u.name)?'Mumak of Far Harad (beast)':'Mumak of Harad (beast)'),be=profile(bn);
      if(!be){upErr.push(`${u.name}: Bestia desconocida ${bn}`);return m}
      const b=build(E,id++,side,bn,0,0,{army,warband:wi});b.r=2;b.pos={x:0,y:0};b.face=0;b.isBeast=true;
      const bo=applyOptions(b,bn,u.beastOptions||[]);if(bo.named.length)pending.push({unit:bn,why:'opciones con nombre sin implementar',names:bo.named});
      const cap=gb?9:12,crewSpec=u.crew||(gb?Array.from({length:9},()=>({name:'Orc Warrior',options:['Orc bow']})):[]);
      if(crewSpec.length>cap)upErr.push(`${u.name}: capacidad del Howdah ${cap} superada [02-p${gb?150:198}]`);
      const okName=gb?/^Orc Warrior/i:/^(Haradrim Warrior|Serpent Guard|Watcher of Karna)/i;
      const crew=[m];m.inHowdah=true;m.beastId=b.id;
      for(const cs of crewSpec){if(!okName.test(cs.name))upErr.push(`${u.name}: ${cs.name} no puede ir en el Howdah [02-p${gb?150:198}]`);
        const c=build(E,id++,side,cs.name,0,0,{army,warband:wi});const cr=applyOptions(c,cs.name,cs.options||[]);if(!gb)points+=(parseInt(profile(cs.name).pts)||0)+cr.points;c.inHowdah=true;c.beastId=b.id;if(gb)c.noBowLimit=true;c.pos={x:0,y:0};crew.push(c);models.push(c)}
      const tr=b.sr&&b.sr.Trample;b.warBeast=gb?{hits:2,str:6,crew}:{hits:(tr&&tr.hits)||3,str:9,crew};if(b.howdahSigils)for(const c of crew){c.sr=c.sr||{};c.sr['Resistant to Magic']=true;c.sigilWound=true}
      b.howdah=be.howdah||null;
      points+=(parseInt(be.pts)||0)+bo.points;b.pts=(parseInt(be.pts)||0)+bo.points;
      m.pts=0;m.captainOf=asCaptain?wi:undefined;models.push(m,b);return m}   // Máquina de asedio con su tripulación [01-p113..p120]
    // Poder/Voluntad/Destino elegibles (Rey Brujo p114 0-3/10-20/0-3; Espectro p115 0-2/7-14/0-2): +5 pts por cada punto sobre el mínimo [02-p114]
    let statPts=0;const rg=e.raw_stats||{};
    for(const [key,fld,pk] of [['M','might','M'],['Wi','will','Wi'],['Fa','fate','Fa']]){const mt=/^(\d+)-(\d+)$/.exec(String(rg[key]||''));if(!mt)continue;
      const lo=+mt[1],hi=+mt[2],want=u.stats&&u.stats[key]!=null?u.stats[key]:lo;
      if(want<lo||want>hi){upErr.push(`${u.name}: ${key} ${want} fuera de rango ${lo}-${hi} [02-p114]`)}
      const v=Math.min(hi,Math.max(lo,want));m.P[pk]=v;m.P0[pk]=v;m[fld]=v;statPts+=5*(v-lo)}
    points+=statPts;
    const bg=(profile(u.name).baseGear||[]).filter(g=>!(u.options||[]).includes(g)&&/goat|boar|warg|horse/i.test(g));const r=applyOptions(m,u.name,[...bg,...(u.options||[])]);r.points+=statPts;points+=(parseInt(e.pts)||0)+r.points-statPts;if(u.upgrade){const extra=applyUpgrade(m,u.upgrade,capRef.cap,re=>spec.contingents.some(c=>c.warbands.some(w=>re.test(w.captain.name))),upErr);points+=extra;r.points+=extra}for(const p of r.pending)pending.push(Object.assign({unit:u.name},p));
    if(r.named.length)pending.push({unit:u.name,why:'opciones con nombre sin implementar',names:r.named});
    if(u.traitor&&/Wormtongue/i.test(u.name||''))m.traitorPending=true;   // A Traitor Within [02-p172]: se une a una banda enemiga antes del despliegue
    m.pts=(parseInt(e.pts)||0)+r.points;m.captainOf=asCaptain?wi:undefined;models.push(m);
    // Carro de Khand [02-p189,p193]: el Carro es un modelo aparte (Mv10 D7 W3) con el jinete dentro; el jinete es el miembro de la banda
    if(/^Khandish Charioteer/i.test(u.name)||(u.options||[]).some(o=>/^Khandish Chariot/i.test(o))){
      const ch=build(E,id++,side,'Khandish Chariot',0,0,{army,warband:wi});ch.r=2;ch.noCount=true;ch.pos={x:0,y:0};ch.face=0;ch.sr=Object.assign(ch.sr||{},{'Monstrous Charge':true,'Large War Machine':true});
      m.inHowdah=true;m.chariotCrew=ch.id;ch.warBeast={chariot:'khandish',hits:2,str:4,crew:[m],driverFights:true,crewHit:5};
      if((u.options||[]).some(o=>/^Khandish Chariot/i.test(o))){m.pts+=0}models.push(ch)}
    if(m.merryPippinOpt){   // Merry & Pippin sobre Treebeard [02-p95]: Pasajeros; no son objetivo de disparos ni ataques; Lanzar Piedras con su F y alcance sin -1; pueden desmontar y volver a montar
      m.passengers=[];for(const nm of ['Meriadoc Brandybuck','Peregrin Took']){const h=build(E,id++,side,nm,0,0,{army:'Fangorn',warband:wi});h.pts=0;h.passenger=true;h.riding=true;h.inHowdah=true;h.beastId=m.id;h.pos={x:0,y:0};m.passengers.push(h);models.push(h)}}
    if(/Drummers \(75 pts|::Moria Goblin Drum$|::Moria Blackshield Drummers$/i.test(u.name||'')){   // Tambores de Moria [02-p165/p166]: 2 Tamborileros + Tambor (Objeto Pesado que lleva el segundo modelo)
      const bs=/Blackshield/i.test(u.name),d2=build(E,id++,side,u.name,0,0,{army,warband:wi});d2.pts=0;d2.hero=false;
      const dr={id:'drum'+m.id,heavy:true,drum:true,kind:bs?'blackshield':'goblin',range:/^Depths of Moria$/i.test(army||'')?1e9:(bs?12:18),legionDrum:/^Depths of Moria$/i.test(army||''),wounds:3,def:10,destroyed:false,holder:d2,side,startPlay:false};
      d2.carrying=dr;d2.role=bs?'drumBearer':'drummer';m.role='drummer';m.drumMate=d2;d2.drumMate=m;models.push(d2)}
    return m};
  let wi=0;
  for(const c of spec.contingents){const cm=[];const warbands=[];
    for(const w of c.warbands){wi++;
      if(w.captain&&/^Farmer Maggot/i.test(w.captain.name||'')&&!(w.followers||[]).some(f=>/Maggot's Dogs/i.test(f.name||''))){   // Grip, Fang and Wolf [02-p23]: siempre los 3 primeros miembros de su banda
        w.followers=[{name:"Farmer Maggot's Dogs (Grip, Fang, Wolf)",count:3},...(w.followers||[])]}
      const cap=mkOne(c.army,wi,w.captain,true);capRef.cap=cap;const fol=[];
      for(const f of w.followers||[])for(let i=0;i<(f.count||1);i++)fol.push(mkOne(c.army,wi,f,false));
      {const ws=[cap,...fol];if(ws.some(x=>/^Barliman/i.test(x.name||''))){for(const b of ws.filter(x=>/^Bill the Pony/i.test(x.name||''))){const d=(b.pts||0)-10;if(d>0){b.pts=10;points-=d}}}}   // Barliman: Bill cuesta 10 en lugar de 25 [17-p87]
      warbands.push({captain:cap,followers:fol});cm.push(cap,...fol)}
    conts.push({army:c.army,warbands,models:cm})}
  const armies=conts.map(c=>c.army);const v=validateForce(conts,M);for(const e of upErr)v.errors.push(e);
  if(models.filter(m=>(m.kw||[]).some(k=>norm(k)==='ringwraith')).length>9)v.errors.push('Máximo nueve modelos Ringwraith en la fuerza [02-p115]');
  // Dain K.U.M./Thorin III [16-p61]: los modelos de Erebor Reclaimed cambian su palabra clave Iron Hills por Erebor
  if(models.some(m=>/^(Thorin III Stonehelm|Dain Ironfoot, King Under the Mountain)/i.test(m.name||''))){
    for(const c of conts)if(norm(c.army)===norm('Erebor Reclaimed'))for(const m of c.models)if(m.kw&&m.kw.includes('Iron Hills')){m.kw=m.kw.filter(k=>k!=='Iron Hills');if(!m.kw.includes('Erebor'))m.kw.push('Erebor')}}
  const force={keepsBonus:v.keepsBonus};
  for(const c of conts){const r=applyArmyBonus(c.models,c.army,force);hooksFor.push({army:c.army,hooks:r.hooks})}
  const solo=conts.length===1;
  const ambushRef=[];const install=S=>{for(const h of hooksFor)if(h.hooks.length)AB.activate(S,side,h.army,h.hooks,solo);if(v.level==='impossible')AB.setImpossible(S,side,true);
    if(typeof S.decide==='function')for(const wb of ambushRef)if(S.decide('ambushReserve',{side,S,captain:wb.captain},[true,false]))reserveAmbush(S,side,[wb])};   // Mercenary Ambush [doc10-p97]: la banda puede quedar en reserva
  // Mercenary Ambush [doc10-p97]: bandas lideradas por un Goblin Mercenary Captain que contienen solo Goblin Mercenaries pueden quedar en reserva
  const ambush=[];for(const c of conts)for(const w of c.warbands)if(/^Goblin Mercenary Captain/i.test(w.captain.name||'')&&w.followers.every(f=>/^Goblin Mercenary(?! Captain)/i.test(f.name||'')))ambush.push({captain:w.captain,models:[w.captain,...w.followers]});
  ambushRef.push(...ambush);
  return{models,contingents:conts,validation:v,points,pending,install,ambush}}
// reserveAmbush(S,side,ambush,keep): saca del tablero las bandas elegidas (keep(wb)->true las deja en reserva; por defecto todas) y las guarda en S.ambush[side]
function reserveAmbush(S,side,ambush,keep){S.ambush=S.ambush||{};S.ambush[side]=S.ambush[side]||[];
  for(const wb of ambush||[]){if(keep&&!keep(wb))continue;S.models=S.models.filter(m=>!wb.models.includes(m));S.ambush[side].push(wb)}}
module.exports={wanderersLevel,missileFromText,weaponFromText,applyNamed,reserveAmbush,registerCat,registerArmy,UPGRADES,assembleForce,applySwap,BONUS,applyArmyBonus,alignmentOf,validateForce,classifyOption,applyOptions,MOUNTS,mount,CAT,find,srMap,profile,build,armyList,allianceLevel,forceLevel,keepsBonus,impossibleAllies,LISTS};

// ---- Perfiles de los libros de El Hobbit en el catálogo [docs 10-17] ----
// Se registran solo los que no chocan por nombre con un perfil LotR ya existente. Puntos no transcritos de forma fiable (pts:0).
let HOBBIT_PTS={};try{HOBBIT_PTS=require('../data/hobbit_points.json')}catch(e){}   // puntos/opciones leídos de las imágenes
let HOBBIT_WG={};try{HOBBIT_WG=require('../data/hobbit_wargear_ocr.json')}catch(e){}   // equipo leído por OCR de las páginas para perfiles sin texto en hobbit_rules.jsonl
function registerHobbit(){const H=require('./hobbit').load();let n=0;
  for(const p of H.all){if(!['10','13','14','15','16','17'].includes(String(p.doc)))continue;   // doc 11 = transcripción duplicada (variantes/placeholders sin pts): el doc 10 manda
      // docs 14/15 son Legendary Legions: los monta legions.js con su propia lógica
    const name=String(p.name).replace(/\s*\(p\d+\)\s*$/,'').replace(/\s*\([a-z]\)\s*$/i,'').trim();
    const nn=norm(name);
    if(/crew model/i.test(name)||[...INDEX.keys()].some(k=>k===nn||k.startsWith(nn+' ')||nn.startsWith(k+' ')))continue;   // sin colisión (ni difusa) con perfiles LotR
    const kw=(p.kw||[]).slice();const tier=kw.includes('Hero of Legend')?1:kw.includes('Hero of Valour')?2:kw.includes('Hero of Fortitude')?3:kw.includes('Minor Hero')?4:(p.hero?3:null);
    const sh=p.shoot?parseInt(p.shoot,10):NaN;
    const rules=(p.rules&&p.rules.rules||[]).map(r=>r.name).concat(p.rules&&p.rules.std||[]);
    const HP=HOBBIT_PTS[p.doc+'|'+name]||{};
    registerCat(name,{hobbit:true,doc:p.doc,pts:HP.pts||0,kw,P:{Mv:p.Mv,F:p.fight,Sh:isNaN(sh)?6:sh,S:p.S,D:p.D,A:p.A,W:p.W,C:p.C,M:p.M||0,Wi:p.Wi||0,Fa:p.Fa||0},hero:!!p.hero,tier:p.hero?tier:null,
      wargear:(p.rules&&p.rules.wargear)?[String(p.rules.wargear)]:(HOBBIT_WG[p.doc+'|'+p.idx]?[HOBBIT_WG[p.doc+'|'+p.idx]]:[]),heroic:(p.rules&&p.rules.heroic||[]).slice(),options:(HP.options||[]).map(o=>({name:o.name,pts:o.pts})),sr:rules,abilities:[],powers:[],raw_stats:{}});n++}
  // Correcciones leídas de la imagen (el OCR dejó basura en los nombres de regla)
  const fix=(name,add)=>{const e=CAT[name];if(!e)return;for(const a of add)if(!e.sr.some(k=>k===a||k.startsWith(a)))e.sr.push(a)};
  fix('Gundabad Berserker',['Ancient Enemies (Dwarf)','Ancient Enemies (Elf)','Oblivious to Pain']);   // [doc10-p98]
fix('Gundabad Orc Captain',['Ancient Enemies (Dwarf)','Ancient Enemies (Elf)']);
fix('Gundabad Orc Warrior',['Ancient Enemies (Dwarf)','Ancient Enemies (Elf)']);
fix('Gundabad Troll',['Ancient Enemies (Dwarf)','Ancient Enemies (Elf)','Terror','Weapon Choice']);   // [doc10-p99]: maza aplastante o guanteletes de guadaña
fix('Ogre',['Terror','Relentless Advance']);   // [doc10-p102]
fix('War Bat',['Fly','Piercing Talons','Pluck']);   // [doc10-p103]
fix('Saruman the White',['Voice of Curunir','Consuming Rivalry','Lord of the Istari']);   // [doc10-p85]
fix('Galadriel Lady of Light',['Mirror of Galadriel','Terror','Woodland Creature','Nenya','The Light of Earendil','Lady of Lothlorien','War Aspect']);   // [doc10-p86]
for(const k of ['Gandalf the Grey','Gandalf the White','Saruman the White'])fix(k,['Staff of Power']);   // [01-p87]: 1 punto de Voluntad por turno sin gastar su reserva
for(const k of ['Gandalf the Grey','Gandalf the White'])fix(k,['Glamdring','Narya']);   // [doc10-p16]
fix('Lindir of Rivendell',['Woodland Creature','Song to Elbereth','Wise Council']);fix('Cirdan',['Resistant to Magic','Terror','Woodland Creature',"Shipwright's Power"]);   // [doc10-p66]
fix('Radagast the Brown',['Staff of Power','Master of Birds','One with Nature','Stalk Unseen']);   // [doc10-p79]
fix('Elladan',['Woodland Creature','Twin Elven Blades','Unbreakable bond']);fix('Elrohir',['Woodland Creature','Twin Elven Blades','Unbreakable bond']);   // [doc10-p65]
{const e=CAT['The Necromancer of Dol Guldur'];if(e){e.sr=['Ancient Evil','Terror','Will of Evil','Master of the Nazgul','Drain Soul','Will as Fate'];}}   // [doc10-p109]: el OCR le había asignado 'One of Nine'
for(const k of Object.keys(CAT))if(/\(Dol Guldur Nazgul\)$/.test(k)){const e=CAT[k];for(const r of ['Harbinger of Evil','Terror','One of Nine','Servants of Evil','Unholy Resurrection'])if(!e.sr.includes(r))e.sr.push(r)}   // variantes [doc10-p110-111]: comparten las reglas base
{const e=CAT['Nazgul of Dol Guldur'];if(e){for(const k of ['Harbinger of Evil','Terror','One of Nine','Servants of Evil','Unholy Resurrection'])if(!e.sr.includes(k))e.sr.push(k)}}   // [doc10-p110]
fix('The Keeper of the Dungeons',['Burly','Torturer','You have something my Master wants!']);fix('Castellan of Dol Guldur',['Terror','Will of Evil','Automatons','Will as Fate']);   // [doc10-p112-113]
fix('Gollum',['Cave Dweller','The Precious','Strangler']);fix('Goblin Captain',['Cave Dweller','Chittering Hordes']);   // [doc10-p121-122]
fix('Balin the Dwarf',['Longbeard','Sword-mace']);fix('Dwalin the Dwarf',['Burly','Fearless']);fix('Bifur the Dwarf',['Embedded Axe-blade','Boar spear','Throw Stones (range 8", Strength 1)']);fix('Bofur the Dwarf',['Mattock','Steadfast']);fix('Bombur the Dwarf',['Lumbering']);fix('Dori the Dwarf',['A Good Sort Really']);fix('Gloin the Dwarf',['A Warrior Born']);fix("Bilbo Baggins (Thorin's Company)",['Resistant to Magic','Throw Stones (range 8", Strength 1)','It has not yet Awoken']);   // [doc10-p9-17]
fix('Master of Lake-town',['Dragon-sickness']);for(const bn of ['Braga, Captain of the Guard','Braga Captain of the Guard'])fix(bn,["The Master's Puppet",'Air of Self-importance']);for(const bn of ['Bain, Son of Bard','Bain Son of Bard'])fix(bn,['Family Bond','Da! Down Here!']);fix('Bard the Bowman',['Da! Down Here!','Something to Fight for']);   // [doc10-p45-51]
fix('Percy',['Archers, This Way!']);fix('Lake-town Militia',['Onwards, Men of Esgaroth']);for(const bn of ['Bilbo Baggins Master Burglar','Bilbo Baggins, Master Burglar'])fix(bn,['Resistant to Magic','Throw Stones (range 8", Strength 1)','It has not yet Awoken','Sting','Sting+1','The One Ring']);   // [doc10-p52-55]
fix('Thror',['Arkenstone','Ring of Durin']);fix('Thrain',["Durin's Heir",'Blood Feud','Ring of Durin']);fix('Young Thorin Oakenshield',['To Arms!']);fix('Young Balin the Dwarf',['Sword-mace','The Young Sage']);fix('Young Dwalin the Dwarf',['Fearless']);fix('Grim Hammer Captain',['Pick-hammer']);fix('Grim Hammer',['Pick-hammer']);   // [doc10-p19-24]
fix('The Goblin King',['Burly','Cave Dweller','Resistant to Magic','Terror','Blubbery Mass']);fix('Goblin Warrior',['Cave Dweller','Chittering Hordes']);fix('Grinnah',['Cave Dweller','Chittering Hordes','Swap with Me','Scourge thrown']);fix('The Goblin Scribe',['Always more where they came from','Immobile']);   // [doc10-p119-123]
fix('Bolg',['Ancient Enemies (Dwarf)','Ancient Enemies (Elf)','Burly','The Bringer of Death']);   // [doc10-p96]
fix('Azog',['Burly','General of the North','I am the Master']);   // [doc10-p93]
fix('Smaug',['Ancient Evil','Fearless','Fly','Resistant to Magic','Terror','Immovable Object','Missing Scale','Desolator of the North']);   // [doc10-p129]
  {const e=CAT['Smaug'];if(e&&!e.powers.length)e.powers=[['Transfix','12"','3+'],['Compel','12"','4+'],['Instill Fear','3"','5+'],['Sap Will','12"','5+']]}   // [doc10-p129]
  fix('Bard the Bowman',['Rapid Fire','The Black Arrow','Saviour of Lake-town']);fix('Girion Lord of Dale',['Windlance Trained','Rapid Fire']);   // [doc10-p49/p57]
  for(const t of ['Bill the Troll','Bert the Troll','Tom the Troll'])fix(t,['Terror','Throw Stones (range 12", Strength 8)',"Keep 'em for Later"]);   // [doc10-p125-127]
  if(CAT['Hunter Orc'])CAT['Hunter Orc'].sr=CAT['Hunter Orc'].sr.map(k=>/^Many Blades/.test(k)?'Many Blades':k);fix('Hunter Orc',['Many Blades']);fix('Hunter Orc Captain',['Many Blades']);fix('Fimbul the Hunter',['Hunt Master','Expert Rider']);fix('Narzug',['Lethal Aim']);fix('Yazneg',['The Price of Failure','Expert Rider']);   // [doc10-p105-107]
  for(const n of ['Dain Ironfoot Lord of the Iron Hills','Dain Ironfoot, Lord of the Iron Hills'])fix(n,['Lord of the Iron Hills','Fiery Temper','Fearsome Charge','Headbutt','Burly','Fearless']);for(const n of ['Murin','Murin & Drar'])fix(n,['Hatred (Orc)','Hatred (Goblin)','Hatred (Uruk-hai)']);   // [doc10-p27-28]
  for(const n of ['Isildur','Captain of Numenor','Warrior of Numenor'])fix(n,['Blood of Numenor']);   // [02-p33..35]
  fix('Aragorn King Elessar',['Stand Men of the West!']);fix('Frodo of the Nine Fingers',['It will never really Heal','Home is the Hero']);
  fix('The Dark Lord Sauron',['The Flames of Evil']);fix('Goldberry',['River-daughter']);if(CAT['Giant Spider']&&!CAT['Giant Spider'].options.some(o=>/venom-back/i.test(o.name)))CAT['Giant Spider'].options.push({name:'Venom-back spider',pts:2});fix("Farmer Maggot's Dogs (Grip, Fang, Wolf)",['Maggot Dog']);fix('Druzhag the Beastcaller',['Master of the Dark Wild']);fix('Ashrâk',['Spider-kin']);fix('Bill the Pony',['Official Meals','Only a Pony','Second Breakfast']);fix('Peregrin, Captain of the Shire',['Against all Odds']);
  {const e=CAT['Rowan Thistlewood'];if(e)e.sr=e.sr.filter(k=>!/^S selected/.test(k)).map(k=>/^Let .em have It/i.test(k)?"Let 'em have It!":k)}
  {const e=CAT['Lotho Sackville-Baggins'];if(e)e.sr=e.sr.filter(k=>!/^Lotho Sackville/.test(k)).map(k=>/^Family Rivalry/.test(k)?'Family Rivalry':k)}   // el OCR pegó «BER» y partió la regla
  fix('Lobelia Sackville-Baggins',['Furious Tirade']);fix('Osgiliath Veteran',['Loyal to the Captains']);
  for(const n of ['Captain of Dol Amroth','Knight of Dol Amroth','Man-at-Arms of Dol Amroth'])fix(n,['Pride of Dol Amroth']);   // [02-p53..54]
  fix('Son of Eorl',['Riders of Eorl']);fix('Theodred Heir of Rohan',['Reckless Charge']);fix('Eomer Marshal of the Riddermark',['The Price of Grief']);
  fix('Erkenbrand Captain of Rohan',['The Horn of the Hammerhand']);fix('Knight of the White Tower',["The Bladelord's Skill"]);
  fix('Angbor the Fearless',['Broadsword']);fix('Clansmen of Lamedon',['Broadsword']);
  fix('Guard of the Galadhrim Court',['Caras Galadhon Fighting Style']);fix('Wood Elf Warrior',['Wood Elf spear']);fix('Haldir',["Allies 'til the End",'One Final Blow']);fix('Rumil',['Swift Parry']);
  for(const n of ['High Elf Stormcaller','Galadhrim Stormcaller'])fix(n,['Powers of Nature']);
  fix('Durin King of Khazad-Dum',["Durin's Axe",'Ring of Durin','The Crown of Kings','The Horn of Zirakzigil','Terror']);
  fix('Gorbag Orc Captain',['Orcish Brawler']);fix('Captain of the Black Guard',['For the Dark Lord!']);fix('Shieldbearer',['Shieldbearer Lead','In Defence of the King']);fix('Shade',['Chill Aura']);
  fix('Khandish King',['Commanding Presence']);fix("Corsair Bo'sun",['Commanding Bellow']);
  fix('The Dark Lord Sauron',['Unstoppable!']);fix('Shelob',['Caught in a Web','Lone Hunter']);fix('The Tainted',['Seeping Decay']);
  fix('Gulavhar the Terror of Arnor',['Immortal Hunger','Strength of Body, Strength of Will']);fix('Saruman',['The Palantir']);
  fix('Amdur Lord of Blades',['Herald of Victory']);fix('Easterling Dragon Knight',['Shield of Blades']);
  fix('The Balrog',['Goblin Mastery']);fix('Dweller in the Dark',['Murderous Power']);fix('Ashrak',['Death-touch']);fix('Ashr\u00e2k',['Death-touch']);
  fix('Grima Wormtongue',['Wormtongue']);
  fix('Malbeth the Seer',['Gift of Foresight']);fix("King's Huntsman",['Master Archer']);fix('Khamul the Easterling',['Essence Leech']);
  fix('Uruk-hai Berserker',['Impervious to Bow-fire','Berserker Blade']);fix('Corsair Arbalester',['Pavise']);
  fix('Cirion Lieutenant of Amon Barad',['Boldest of the Bold']);fix('The Knight of Umbar',['Combat Mimicry']);fix('Cave Drake',['Gaping Maw']);fix('Kardush the Firecaller',['Heart of Darkness','Shadow Pawn']);
  fix('Treebeard',['Bludgeon']);fix('Ent',['Bludgeon']);fix("King's Champion (140 pts con 2 Heralds)",["The Herald's Duty"]);fix("Herald (del King's Champion)",['The Life Guard']);fix("Herald (del King's Champion)",["The Herald's Duty"]);fix('Orc Taskmaster',['Whip of the Masters']);fix('Haradrim Taskmaster',['Whip of the Masters']);
  fix('Duinhir',['Go for the Eyes!']);
  fix('Blackroot Vale Archer',['Dead-eye Shot']);
  fix('Mumak of Harad (beast)',['Awesome Presence']);fix('Mumak of Far Harad (beast)',['Awesome Presence']);fix('Mardin',['Torozûl']);fix('The Golden King of Abrakhan',['The Golden Throne']);fix('Théoden, King of Rohan',['Herugrim','The Will of Men is Easily Corrupted']);fix('Erestor',['Noldorin Daggers']);fix('Hasharin',['Preternatural Agility']);fix('Dalamyr Fleetmaster of Umbar',['Preternatural Agility','Smoke Bombs']);fix('Vault Warden Team - Iron Shield (25 pts con 1 Iron Shield y 1 Foe Spear)',['Iron Shield','Spear & Shield']);fix('Vault Warden Team - Foe Spear (25 pts con 1 Iron Shield y 1 Foe Spear)',['Foe Spear']);fix('The Watcher in the Water',['From the Deep','Tentacles','Water Dweller','Many Tentacles','Dragged to the Depths']);fix('Tom Bombadil',['Tom is Master','Hey! Come Merry Dol!']);fix('The Dwimmerlaik',['Sap Fortitude']);fix('Denethor Steward of Gondor',['Broken Mind']);fix('Eowyn Shield Maiden of Rohan',['I Shall Kill You if You Touch Him']);fix('The Balrog',['Flame of Udûn','Demon of the Ancient World','Fiery lash']);fix('Sharkey',['Accursed']);fix('The Golden King of Abrakhan',['Riches Beyond Renown']);fix('The Dark Marshal',['Rule Through Fear']);fix('The Knight of Umbar',['Armour of the Sundered Land']);fix('Floi Stonehand',['Loremaster','The Living Lore']);fix('Sharku',['Riding Dagger']);fix('The Undying',['Arcana Leech','Eternal Willpower','Will as Fate']);fix('The Betrayer',['Master of Poisons']);fix('The Tainted',['Miasmatic Presence']);
  fix('Corsair Reaver',['Mindless Killers']);fix('Ugluk',['Head Taker']);fix('Groblog',['Mithril Crown']);fix('Cave Drake',['Protect the Nest']);fix('Khandish Horseman',['Khandish Dismounted']);fix('Axeman of Lossarnach',['Axe of Lossarnach']);fix('Easterling Kataphrakts',['The Gleaming Horde']);fix('Amdur Lord of Blades',['The Gleaming Horde','The Lord of Blades']);fix('Ruffian',["At 'em Lads!"]);fix('Dead Marsh Spectre',['A Fell Light is in Them']);fix('Lurtz',['Find the Halflings']);fix('Eorl the Young',['Legendary Hero']);fix('Meriadoc Brandybuck',['For the Shire!']);fix('Peregrin Took',['For the Shire!']);fix('Samwise Gamgee',["Let him go or I'll have you, Longshanks!"]);fix('Madril Captain of Ithilien',['Master of Ambush']);fix('Lobelia Sackville-Baggins',['The Umbrella is not Mightier than the Sword']);fix('Buhrdur Troll Chieftain',['Lead by Example']);fix('Boromir of Gondor',['Horn of Gondor']);   // [02-p16]
  fix('Thranduil King of the Woodland Realm',['Expert Rider','Fleetfoot','Woodland Creature','Bladelord','Stalk Unseen']);   // [doc10-p72]
  fix('Legolas Greenleaf',['Deadly Shot','Final Count, 42']);fix('Legolas Greenleaf Prince of Mirkwood',['Woodland Creature','Deadly Shot']);   // [02-p17][doc10-p73]
  for(const gn of ['Gimli Son of Gloin','Gimli son of Gloin'])fix(gn,['Axes of the Dwarves!','I myself am sitting pretty on 43']);
  fix('Mirkwood Captain',['Woodland Creature']);   // [doc10-p75]
  // Acciones Heroicas de perfiles Hobbit sin lista en el catálogo (OCR fallido), leídas de las páginas [doc10]
  const HEROIC_FIX={'Thorin Oakenshield':['Heroic Strike','Heroic Strength','Heroic Challenge'],'Gandalf the Grey':['Heroic Resolve','Heroic Channelling','Heroic Strike'],
    'Bofur the Dwarf':['Heroic Resolve'],'Bombur the Dwarf':['Heroic Defence'],'Ori the Dwarf':['Heroic Accuracy'],'Thror':['Heroic Strike','Heroic Strength','Heroic Challenge'],'Thrain':['Heroic Strike','Heroic Defence'],
    'Iron Hills Captain':['Heroic March'],'Thorin Oakenshield King Under the Mountain':['Heroic Resolve','Heroic Strike','Heroic Strength','Heroic Challenge'],
    'Kili the Dwarf Champion of Erebor':['Heroic Accuracy','Heroic Strike'],'Fili the Dwarf Champion of Erebor':['Heroic Strike','Heroic Strength'],
    'Bombur the Dwarf Champion of Erebor':['Heroic Defence'],'Ori the Dwarf Champion of Erebor':['Heroic Defence'],'Nori the Dwarf Champion of Erebor':['Heroic Strike','Heroic Strength'],'Dori the Dwarf Champion of Erebor':['Heroic Strength','Heroic Defence'],
    'Oin the Dwarf Champion of Erebor':['Heroic Resolve'],'Master of Lake-town':['Heroic Defence'],'Bard the Bowman':['Heroic Resolve','Heroic Accuracy','Heroic Strike','Heroic Strength'],
    'Bilbo Baggins Master Burglar':['Heroic Resolve','Heroic Strike','Heroic Defence'],'Legolas Greenleaf Prince of Mirkwood':['Heroic Accuracy','Heroic Strike'],'Beorn':['Heroic Strike','Heroic Strength','Heroic Defence'],'Beorn the Bear':['Heroic Strike','Heroic Strength','Heroic Defence'],
    'Azog':['Heroic March','Heroic Strike','Heroic Strength','Heroic Challenge'],'Azogs Lieutenant':['Heroic March'],'The Spider Queen':['Heroic Strike','Heroic Defence'],'The Goblin Scribe':['Heroic Strike'],'Mirkwood Captain':['Heroic March'],'Elladan':['Heroic Strike'],'Elrohir':['Heroic Strike'],'Yazneg':['Heroic Strike'],'Narzug':['Heroic Accuracy'],'Orophin':['Heroic Strength'],'The Dragon Emperor of Rhun':['Heroic Resolve','Heroic Strike'],
    'Farmer Tolman Cotton':['Heroic Resolve'],'Will Whitfoot, Mayor of Hobbiton':['Heroic Resolve'],'Holfoot Bracegirdle':['Heroic March'],'Robin Smallburrow':['Heroic March'],'Baldo Tulpenny':['Heroic Accuracy'],'Sid Briarthorn':['Heroic Strength']};
  for(const [n,h] of Object.entries(HEROIC_FIX))if(CAT[n]&&!(CAT[n].heroic||[]).length)CAT[n].heroic=h.slice();
  fix('Thorin Oakenshield King Under the Mountain',['A Score to Settle','Ancestral Fury']);if(CAT['Young Thorin Oakenshield'])CAT['Young Thorin Oakenshield'].heroic=['Heroic Strike','Heroic Strength','Heroic Defence','Heroic Challenge'];   // [doc10-p37][doc10-p21]
  if(CAT['Tauriel']){CAT['Tauriel'].wargear=['Armour, Elven-made daggers and Elven cloak.'];CAT['Tauriel'].heroic=['Heroic Accuracy','Heroic Strike'];fix('Tauriel',['Woodland Creature','Stalk Unseen','Blade Mistress','Vengeful Fury'])}   // [doc10-p74]
  if(CAT['Murin']){CAT['Murin'].wargear=['Dwarf armour','shield','sword (Kalazâl)'];CAT['Murin'].heroic=['Heroic Strike'];CAT['Murin'].pts=140;if(CAT['Drar'])CAT['Drar'].pts=0}   // [02-p111] 140 puntos por los dos   // OCR corrupto: Múrin [doc10-p28]: armadura, escudo y Kalazâl (espada)
  if(CAT['Iron Hills Dwarf']){const d=CAT['Iron Hills Dwarf'];d.sr=['Shieldwall'];d.options=[{name:'May swap shield for mattock',pts:0},{name:'May swap shield for crossbow',pts:1},{name:'Spear',pts:1},{name:'Banner',pts:25}]}   // [doc10-p29]
  if(CAT['Beorning']){CAT['Beorning'].options=[{name:'Swap hand-and-a-half axe for great bow',pts:0}]}   // [16-p91]: Beorning puede cambiar el hacha de mano y media por un arco grande (gratis)
  if(CAT['Iron Hills Captain']){const d=CAT['Iron Hills Captain'];d.options=[{name:'May swap war spear for mattock',pts:0},{name:'War goat',pts:10}]}
  if(CAT['Iron Hills Goat Rider']){const d=CAT['Iron Hills Goat Rider'];d.wargear=['Heavy armour','sword','war spear','war goat'];d.sr=['Devastating Charge'];d.baseGear=['War goat'];d.options=[{name:'War goat',pts:0},{name:'May swap war spear for mattock',pts:0},{name:'Banner',pts:25}]}   // [doc10-p30]
  if(CAT['Dain Ironfoot Lord of the Iron Hills'])CAT['Dain Ironfoot Lord of the Iron Hills'].options=[{name:'War boar',pts:20}];
  const SIEGE_UNITS=[   // [01-p113..p120][doc10-p31][doc15-p48,49,126,127,183][02-p109][16-p57]; opts: pts de mejoras; troll: perfil del Troll de tripulación
    {name:'Iron Hills Ballista',pts:90,army:'Iron Hills',crew:4,crewUnit:'Iron Hills Dwarf',crewD:6,captain:'Iron Hills Captain',opts:{sup:15,cap:75,extra:10},siege:{large:true,str:8,range:48,hp:4,volley:true,family:'ironhills',scatter:3,reliable:true,whirl:true,areaKind:'ih'},kw:['Siege Weapon','Iron Hills'],extra:['Superior Construction','Iron Hills Dwarf Engineer Captain','Additional Dwarf Crew']},
    {name:'Gondor Battlecry Trebuchet',pts:80,crew:3,crewUnit:'Warrior of Minas Tirith',crewD:5,captain:'Captain of Minas Tirith',opts:{cap:50,flam:15,extra:7},siege:{large:true,str:10,range:96,hp:3,volley:true,family:'gondor-trebuchet',areaKind:'s5',wallbreaker:true},kw:['Siege Weapon','Gondor'],extra:['Minas Tirith Engineer Captain','Flaming Ammunition','Additional Crew']},
    {name:'Gondor Avenger Bolt Thrower',pts:50,crew:2,crewUnit:'Warrior of Minas Tirith',crewD:5,captain:'Captain of Minas Tirith',opts:{cap:50,swift:20,extra:7},siege:{large:false,str:7,range:24,hp:3,volley:false,family:'gondor-bolt',rapid:true},kw:['Siege Weapon','Gondor'],extra:['Minas Tirith Engineer Captain','Swift Reload','Additional Crew']},
    {name:'Mordor Siege Bow',pts:50,crew:3,crewUnit:'Orc Warrior',crewD:4,captain:'Orc Captain',opts:{cap:40,flam:15,extra:5},siege:{large:false,str:9,range:48,hp:3,volley:false,family:'mordor',scatter:3,piercing:true},kw:['Siege Weapon','Mordor'],extra:['Orc Engineer Captain','Flaming Ammunition','Additional Crew']},
    {name:'Mordor War Catapult',pts:160,crew:3,crewUnit:'Orc Warrior',crewD:4,captain:'Orc Captain',troll:'Mordor Troll',opts:{cap:40,flam:15,heads:5,extra:5},siege:{large:true,str:10,range:96,hp:4,volley:true,family:'mordor',areaKind:'s5',wallbreaker:true},kw:['Siege Weapon','Mordor'],extra:['Orc Engineer Captain','Flaming Ammunition','Severed Heads','Additional Crew']},
    {name:'Isengard Assault Ballista',pts:65,crew:3,crewUnit:'Uruk-hai Warrior',crewD:5,captain:'Uruk-hai Captain',opts:{cap:50,extra:9,sup:15},siege:{large:true,str:9,range:48,hp:4,volley:false,family:'isengard',scatter:3,piercing:true},kw:['Siege Weapon','Isengard'],extra:['Uruk-hai Engineer Captain','Additional Crew','Superior Construction']},
    {name:'Dwarf Ballista',pts:60,crew:2,crewUnit:'Dwarf Warrior',crewD:6,captain:'Dwarf Captain',opts:{cap:60,flam:15,extra:8},siege:{large:false,str:9,range:48,hp:3,volley:false,family:'dwarf',scatter:3,piercing:true},kw:['Siege Weapon','Dwarf'],extra:['Dwarf Engineer Captain','Flaming Ammunition','Additional Crew']},
    {name:'Windlance',pts:75,crew:2,crewUnit:'Warrior of Dale',crewD:4,captain:'Captain of Dale',opts:{cap:50,extra:7},siege:{large:false,str:10,range:60,hp:3,volley:false,family:'windlance',scatter:3},kw:['Siege Weapon','Dale'],extra:['Dale Engineer Captain','Additional Crew']}];
  for(const su of SIEGE_UNITS){if(CAT[su.name]&&!CAT[su.name].siegeUnit)continue;if(CAT[su.name]&&CAT[su.name].siegeUnit)continue;if(!CAT[su.crewUnit]||!CAT[su.captain]||(su.troll&&!CAT[su.troll]))continue;
    CAT[su.name]={hobbit:true,doc:'siege',pts:su.pts,kw:su.kw,P:{Mv:0,F:0,Sh:0,S:su.siege.str,D:10,A:0,W:su.siege.hp,C:0,M:0,Wi:0,Fa:0},hero:false,tier:null,wargear:[],heroic:[],sr:[],abilities:[],powers:[],raw_stats:{},options:su.extra.map(n=>({name:n,pts:0})),siegeUnit:su};INDEX.set(norm(su.name),su.name)}

  if(CAT['Iron Hills Ballista'])INDEX.set(norm('Iron Hills Ballista'),'Iron Hills Ballista');
  if(!CAT['Khandish Chariot']){CAT['Khandish Chariot']={doc:'02',pts:0,kw:['Chariot','Khandish'],P:{Mv:10,F:0,Sh:0,S:4,D:7,A:0,W:3,C:3,M:0,Wi:0,Fa:0},hero:false,tier:null,wargear:[],heroic:[],options:[],sr:[],abilities:[],powers:[],raw_stats:{}};INDEX.set(norm('Khandish Chariot'),'Khandish Chariot')}
  if(CAT['Iron Hills Chariot'])CAT['Iron Hills Chariot'].chariotUnit='ih';
  fix('Bill the Troll',["Mince 'em Fine"]);fix('Bert the Troll',["Roast 'em Slowly"]);fix('Tom the Troll',['Lingering Cold',"Squash 'em to Jelly"]);
  fix('Catapult Troll',['Goblin Crew','Metal Gauntlets','Area Effect','Terror']);   // [doc10-p100]
  {const e=CAT['Mirkwood Ranger'];if(e)e.sr=e.sr.filter(k=>!/^(Enchanting Song|Eldamar Madrigal|Elven$)/.test(k))}   // OCR: texto del Centinela pegado a la ficha del Guardabosques
  fix('Mirkwood Ranger',['Woodland Creature','Knife Fighters']);fix('Mirkwood Ranger Captain',['Woodland Creature','Knife Fighters']);   // [doc10-p75]
  {const e=CAT['Khamul the Easterling (Dol Guldur Nazgul)'];if(e){e.sr=e.sr.filter(k=>!/^(Rhianish Fury|Khamil is well)/.test(k));if(!e.sr.includes('Rhunish Fury'))e.sr.push('Rhunish Fury');e.P.A=3}}   // Rhûnish Fury [doc10-p111]: 3 Ataques en vez de 2
  for(const k of ['Glorfindel Lord of the West','Celeborn','Celeborn Lord of Lothlorien','Elrond Master of Rivendell'])fix(k,['Lord of the West']);   // wargear «Lord of the West» [doc10-p61]
  fix('Wood Elf Sentinel',['Woodland Creature','Enchanting Song']);   // [doc10-p77]
  return n}
registerHobbit();registerArmy('Iron Hills','good');registerArmy('Army of Lake-town','good');registerArmy('The White Council','good');registerArmy('Dark Powers of Dol Guldur','evil');registerArmy('The Trolls','evil');registerArmy('Desolator of the North','evil');registerArmy('Survivors of Lake-town','good');registerArmy('Army of Thror','good');registerArmy("Thorin's Company",'good');registerArmy('Goblin-town','evil');registerArmy("Azog's Legion",'evil');registerArmy("Azog's Hunters",'evil');   // [doc10-p26] ejército del libro 10
