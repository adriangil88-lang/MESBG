'use strict';
// Fantasy Fellowship [17-p106-121]: una Comunidad propia (hasta 750 pts) que juega la campaña de 23 escenarios.
// Uso: sel = {ringbearer:{name,gear:[]}, companion:{name,gear:[]}, members:[{slot:3..9,name,gear:[],pair:true?}]}
//      C = newCampaign(sel); S.campaign = C; install(S,scenarioId) fija las fuerzas de los Héroes; afterGame(C,res,rng,decide) aplica heridas, recuperación y descanso.
// ASUNCIONES (el libro no las aclara): «Battle of Helm's Deep» = los dos escenarios de Helm's Deep (The Deeping Wall is Breached, Ride Out); la armadura del Fellowship en Helm's Deep dura solo esos escenarios;
// la Redoma de Galadriel es la «Light of Earendil» de Frodo (la pierde en Cirith Ungol); Gríma Lengua de Serpiente es una de las plazas 6-9; los Héroes de pareja ocupan dos plazas consecutivas.
const L=require('./legions'),C17=require('./campaign17');
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const SLOTS=[{n:1,orig:'Frodo Baggins'},{n:2,orig:'Samwise Gamgee'},{n:3,orig:'Meriadoc Brandybuck'},{n:4,orig:'Peregrin Took'},{n:5,orig:'Gandalf the Grey'},{n:6,orig:'Aragorn - Strider'},{n:7,orig:'Legolas Greenleaf'},{n:8,orig:'Gimli, son of Gl\u00f3in'},{n:9,orig:'Boromir of Gondor'}];
const RINGBEARERS=['Frodo Baggins',"Bilbo Baggins (Thorin's Company)",'Bilbo Baggins (The Shire)','Sm\u00e9agol'];
const TRAVELLERS=['Frodo of the Nine Fingers','Samwise the Brave','Meriadoc, Captain of the Shire','Peregrin, Captain of the Shire'];
const WIZARDS=['Gandalf the Grey','Saruman the White','Radagast the Brown','Galadriel','Elrond, Master of Rivendell','Celeborn','C\u00edrdan','Arwen Und\u00f3miel','Gildor Inglorion','Thranduil, King of the Woodland Realm'];
const BANNED=['Tom Bombadil','Goldberry','Gandalf the White','Galadriel, Lady of Light','Galadriel Lady of Light'];
const MAX_PTS=750;
// Equipo genérico (no único): la Regla de Uno solo afecta al equipo con nombre propio
const GENERIC=/^(armou?r|heavy armou?r|shields?|bows?|elf bows?|longbows?|dwarf bows?|spears?|throwing .*|two-handed .*|elven cloaks?|horses?|ponies|pony|warg|lance|war spear|hand-and-a-half .*|dagger|sword)$/i;
const MOUNT=/\b(horse|pony|ponies|warg|elk|goat|boar|steed|mount|eagle|fell beast|mumak|oliphaunt)\b/i;
const PAIRS=[/Elladan.*Elrohir|Elrohir.*Elladan/i,/M[\u00faur]rin.*Dr[\u00e1a]r|Dr[\u00e1a]r.*M[\u00faur]rin/i];
const isPair=n=>PAIRS.some(r=>r.test(n));
const same=(a,b)=>norm(a)===norm(b);
const pf=r=>r&&r.p;
// ---- Bando: un Héroe es del Mal si solo aparece en listas del Mal ----
let _side=null;
function sideOf(name){
  const A=require('./armies');if(!_side){_side={good:new Set(),evil:new Set()};
    for(const l of A.LISTS){const al=A.alignmentOf(l.army);if(!al)continue;for(const n of l.composition||[])_side[al].add(norm(n).replace(/ profile.*$/,''))}
    const fs=require('fs'),path=require('path');
    for(const x of fs.readFileSync(path.join(__dirname,'..','data','hobbit_armies.jsonl'),'utf8').split('\n').filter(Boolean).map(JSON.parse)){const al=A.alignmentOf(x.name)||(/thorin|erebor|shire|wanderers|rangers/i.test(x.name)?'good':null);if(!al)continue;for(const n of x.composition||[])_side[al].add(norm(n))}}
  const k=norm(name),hit=set=>[..._side[set]].some(n=>n===k||n.startsWith(k+' ')||k.startsWith(n+' ')||n.split(' ').slice(0,2).join(' ')===k.split(' ').slice(0,2).join(' ')&&k.split(' ').length>=2&&n.split(' ').length>=2&&/^[a-z]/.test(k));
  const g=_side.good.has(k)||hit('good'),e=_side.evil.has(k)||hit('evil');return g?'good':e?'evil':'good'}
const EVIL_NAMED=/^(gr[i\u00ed]ma|saruman|sauron|witch-king|gothmog|lurtz|ugl[u\u00fa]k|shagrat|gorbag|azog|bolg|the balrog|shelob|gollum|sm[e\u00e9]agol|the mouth|khamul|an\u00e1rion)/i;
function evilHero(name,p){return EVIL_NAMED.test(name)&&!/^(saruman the white|sm[e\u00e9]agol|gollum)/i.test(name)||(p&&/Evil/i.test((p.kw||[]).join()))}
// ---- Validación de la selección ----
function price(name,gear,errs,who){const r=L.resolve(isPair(name)?name.split('&')[0].trim():name);if(!r){errs.push(who+': perfil desconocido «'+name+'»');return{pts:0,p:null}}const p=pf(r);let pts=p.pts||0;
  for(const g of gear||[]){const o=(p.options||[]).find(x=>norm(x.name)===norm(g));if(!o){errs.push(who+': equipo «'+g+'» no disponible en su perfil');continue}pts+=o.pts||0}return{pts,p}}
function validate(sel){const errs=[],used=new Set();let total=0;const rows=[];const names=[];const gearSeen=new Map();
  const add=(slotN,span,name,gear,role)=>{const who=(role||name);const{pts,p}=price(name,gear,errs,who);if(!p)return;total+=pts;rows.push({slot:slotN,span,name,gear:gear||[],pts,p});
    const k=norm(name);if(names.includes(k))errs.push('Regla de Uno: «'+name+'» repetido');names.push(k);
    if(BANNED.some(b=>same(b,name)))errs.push(who+': «'+name+'» no puede estar en la Comunidad en ning\u00fan caso');
    if(!(p.kw||[]).includes('Infantry'))errs.push(who+': todos los modelos deben tener la palabra clave Infantry');
    if(!(p.kw||[]).includes('Hero'))errs.push(who+': «'+name+'» no es un H\u00e9roe');
    for(const g of gear||[]){if(MOUNT.test(g))errs.push(who+': no puede comprar montura («'+g+'»)');
      if(!GENERIC.test(g)){const kk=norm(g);if(gearSeen.has(kk))errs.push('Regla de Uno: equipo «'+g+'» repetido');gearSeen.set(kk,name)}}
    if(evilHero(name,p)&&!(/^gr[i\u00ed]ma/i.test(name)))errs.push(who+': todos los H\u00e9roes deben ser del Bien («'+name+'»)');
    return p};
  // 1 Portador
  const rb=sel.ringbearer||{};if(!/^(frodo baggins|bilbo baggins( the shire| thorin s company)?|sm[e]agol)$/.test(norm(rb.name)))errs.push('Portador del Anillo: debe ser Frodo, Bilbo (Thorin\u2019s Company), Bilbo (The Shire) o Sm\u00e9agol');
  add(1,1,rb.name,rb.gear,'Portador');
  // 2 Compañero
  const cp=Object.assign({},sel.companion||{});const bilboT=/thorin/i.test(rb.name||'')&&isThorinCo(cp.name);if(bilboT)cp.name=canonThorin(cp.name);
  const cr=L.resolve(cp.name||''),cpp=pf(cr);
  if(cpp){const thorin=bilboT&&cpp.pts<60;
    if(!thorin){if(!(cpp.kw||[]).includes('Hobbit'))errs.push('Compa\u00f1ero: debe ser un H\u00e9roe Hobbit');
      if(TRAVELLERS.some(t=>same(t,cp.name)))errs.push('Compa\u00f1ero: no puede ser uno de los cuatro Viajeros');
      if(same(cp.name,rb.name))errs.push('Compa\u00f1ero: no puede ser el Portador')}}
  add(2,1,cp.name,cp.gear,'Compa\u00f1ero');
  // 3-9
  const slotsUsed=new Set();
  for(const m of sel.members||[]){const span=m.pair||isPair(m.name)?2:1;
    for(let i=0;i<span;i++){const s=m.slot+i;if(s<3||s>9)errs.push('Plaza '+s+' inexistente');if(slotsUsed.has(s))errs.push('Plaza '+s+' repetida');slotsUsed.add(s)}
    const who='Plaza '+m.slot+' ('+SLOTS[m.slot-1].orig+')';
    if(m.slot===5){if(!WIZARDS.some(w=>same(w,m.name)))errs.push(who+': el sustituto de Gandalf debe ser uno de la lista de Magos')}
    if(/^gr[i\u00ed]ma/i.test(m.name)&&!(sel.members||[]).some(x=>/^saruman the white/i.test(x.name)))errs.push(who+': Gr\u00edma solo con Saruman el Blanco como Mago');
    if((m.slot===3||m.slot===4)&&span===1){const{pts}=price(m.name,m.gear,[],'x');if(pts>50)errs.push(who+': no puede costar m\u00e1s de 50 pts con su equipo ('+pts+')')}
    if((m.slot===3||m.slot===4)&&span===2)errs.push(who+': una pareja no puede sustituir a Merry o Pippin');
    add(m.slot,span,m.name,m.gear,who)}
  for(let s=3;s<=9;s++)if(!slotsUsed.has(s))errs.push('Falta la plaza '+s+' ('+SLOTS[s-1].orig+')');
  if(total>MAX_PTS)errs.push('La Comunidad cuesta '+total+' pts: m\u00e1ximo '+MAX_PTS);
  // pareja ocupa dos plazas pero se paga una vez
  return{ok:!errs.length,errors:errs,points:total,rows}}
const THORIN_CO=/^(Balin|Dwalin|Fili|Kili|Dori|Nori|Ori|Oin|Gloin|Gl\u00f3in|Bifur|Bofur|Bombur|Thorin Oakenshield)( the Dwarf)?$/i;
function isThorinCo(name){return THORIN_CO.test(String(name||'').trim())}
const canonThorin=name=>/^Thorin/i.test(name)?'Thorin Oakenshield':String(name).replace(/ the Dwarf$/i,'').replace('\u00f3','o')+' the Dwarf';
// ---- Campaña ----
const CAMPAIGN=[
  {n:1,id:'buckleberryFerry',page:'14',slots:[1,2,3,4],rest:{name:'House of Tom Bombadil',all:true}},
  {n:2,id:'fogBarrow',page:'18',slots:[1,2,3,4]},
  {n:3,id:'weathertop',page:'22',slots:[1,2,3,4,6],rest:{name:'Rivendell',all:true}},
  {n:4,id:'wargsNight',page:'28',slots:[1,2,3,4,5,6,7,8,9]},
  {n:5,id:'balinTomb',page:'32',slots:[1,2,3,4,5,6,7,8,9]},
  {n:6,id:'dwarrowdelf',page:'34',slots:[1,2,3,4,5,6,7,8,9]},
  {n:7,id:'bridgeKhazad',page:'36',slots:[1,2,3,4,5,6,7,8,9],rest:{name:'Lothl\u00f3rien',all:true},blast:5},
  {n:8,id:'ambushAmonHen',page:'46',slots:[1,2,3,4,6,7,8,9]},
  {n:9,id:'ambushNight',page:'WiR 16',slots:[3,4]},
  {n:10,id:'wargAttack',page:'WiR 22',slots:[6,7,8],rest:{name:'Helm\u2019s Deep',slots:[6,7,8]}},
  {n:11,id:'deepingWall',page:'WiR 30',slots:[6,7,8],armour:[6,7,8]},
  {n:12,id:'rideOut',page:'WiR 38',slots:[6,7,8],armour:[6,7,8]},
  {n:13,id:'eomersReturn',page:'WiR 40',slots:[5],mountG:5},
  {n:14,id:'deadMarshes',page:'50',slots:[1,2],rest:{name:'Ithilien',slots:[1,2]}},
  {n:15,id:'osgiliath17',page:'54',slots:[1,2]},
  {n:16,id:'shelobsLair',page:'58',slots:[1,2]},
  {n:17,id:'cirithUngol',page:'60',slots:[1,2],rest:{name:'Minas Tirith',slots:[5,4]}},
  {n:18,id:'atopWalls',page:'GaW 24',slots:[4,5],rest:{name:'Edoras',slots:[3]}},
  {n:19,id:'chargeRohirrim',page:'GaW 32',slots:[3],passenger:3},
  {n:20,id:'denethorsMadness',page:'GaW 34',slots:[4,5]},
  {n:21,id:'harlondDocks',page:'GaW 50',slots:[6,7,8],rest:{name:'Minas Tirith',slots:[6,7,8,5,3,4]}},
  {n:22,id:'plateauGorgoroth',page:'62',slots:[1,2]},
  {n:23,id:'endAllThings',page:'64',slots:[1,2,3,4,5,6,7,8]}];
const byId=id=>CAMPAIGN.find(c=>c.id===id||c.n===id);
const statOf=(p,k)=>+String((p.P||{})[k]!=null?p.P[k]:(p.raw_stats||{})[k]).replace(/[^0-9]/g,'')||0;
function newCampaign(sel){const v=validate(sel);if(!v.ok)throw new Error('Comunidad inv\u00e1lida: '+v.errors.join('; '));
  const heroes={};
  for(const r of v.rows){const M=statOf(r.p,'M'),Wi=statOf(r.p,'Wi'),Fa=statOf(r.p,'Fa'),W=statOf(r.p,'W');
    const h={slot:r.slot,slots:Array.from({length:r.span},(_,i)=>r.slot+i),orig:SLOTS[r.slot-1].orig,name:r.name,gear:r.gear.slice(),pts:r.pts,maxMight:M,maxWill:Wi,maxFate:Fa,maxWounds:W,might:M,will:Wi,fate:Fa,wounds:W,state:'alive',absent:false};
    for(const s of h.slots)heroes[s]=h}
  const rb=heroes[1];if(/^sm[e\u00e9]agol/i.test(rb.name)){rb.ring=true;rb.ignoreServe=true}else rb.ring=true;
  return{kind:'fantasy',pts:v.points,idx:0,heroes,results:{},log:[],ended:null,pairs:v.rows.filter(r=>r.span===2).map(r=>r.slot)}}
const curEntry=C=>CAMPAIGN[C.idx]||null;
const reached=(C,id)=>C.idx>=CAMPAIGN.indexOf(byId(id));   // ya se ha llegado a ese escenario (o pasado)
// ---- Bonus de campaña [17-p117] ----
function bonuses(C,id){const e=byId(id),n=e.n,out=[];const H=C.heroes;
  const g=(s,fn)=>{const h=H[s];if(h&&!h.dead)out.push(fn(h))};
  if(n>=4)out.push({slot:1,fx:/^sm[e\u00e9]agol/i.test(H[1].name)?'rivendellSmeagol':'rivendellSting'});
  if(n>=8)for(const s of [1,2,3,4,6,7,8,9]){out.push({slot:s,fx:'elvenCloak'});
    out.push({slot:s,fx:{1:'lightEarendil',2:'elvenRope',3:'daggersNoldorin',4:'daggersNoldorin',6:'elvenDagger',7:'bowGaladhrim',8:'galadrielsLocks',9:'goldenBelt'}[s]})}
  if(n>=11&&n<=12)for(const s of e.armour||[])out.push({slot:s,fx:'armourHelm'});
  if(n>=18)for(const s of [3,4])out.push({slot:s,fx:'armourPelennor'});
  if(n>=13&&!/^Gandalf the Grey$/i.test(H[5].name))out.push({slot:5,fx:'whiteWizard'});
  if(n>=17){out.push({slot:1,fx:'noSting'});out.push({slot:2,fx:'samSting'})}
  if(n===23)out.push({slot:6,fx:/^Aragorn/i.test(H[6].name)?'kingElessar':'andurilEnd'});
  if(e.mountG)out.push({slot:e.mountG,fx:'mayRide'});if(e.passenger)out.push({slot:e.passenger,fx:'passengerEowyn'});if(e.blast)out.push({slot:e.blast,fx:'bridgeBlast'});
  return out.filter(x=>x.fx&&(!H[x.slot]||!H[x.slot].dead))}
// Héroes que participan en un escenario (sustitutos de la Comunidad)
function participants(C,id){const e=byId(id),seen=new Set();return e.slots.filter(s=>{const h=C.heroes[s];if(!h||h.dead||h.absent||seen.has(h))return false;seen.add(h);return true}).map(s=>({slot:s,orig:SLOTS[s-1].orig,name:C.heroes[s].name,hero:C.heroes[s]}))}
// Si el escenario nombra a un Héroe que está en tu Comunidad (aparte de los sustituidos), lo representa un Capitán adecuado [17-p113]
const CAPT={'rohan':'Captain of Rohan','minas tirith':'Captain of Minas Tirith','the fiefdoms':'Captain of Dol Amroth','rivendell':'High Elf Captain','lothlorien':'Galadhrim Captain','the shire':'Captain of Minas Tirith','arnor':'Captain of Arnor','numenor':'Captain of Numenor','the rangers':'Captain of Arnor','wanderers in the wild':'Captain of Minas Tirith','the fellowship':'Captain of Minas Tirith'};   // La Comarca no tiene Capit\u00e1n gen\u00e9rico: se usa el Capit\u00e1n de Minas Tirith, el Hombre Bueno m\u00e1s com\u00fan
function captainFor(C,scenarioHeroName){const h=Object.values(C.heroes).find(x=>same(x.name,scenarioHeroName));if(!h)return null;
  const A=require('./armies');const k=norm(h.name);const l=A.LISTS.find(x=>(x.composition||[]).some(n=>norm(n).replace(/ profile.*$/,'')===k||norm(n).startsWith(k)));
  let cap=l&&CAPT[norm(l.army)];
  if(!cap){const AR2=A;let kw=[];try{kw=(AR2.find(h.name)||{}).kw||[]}catch(e){}   // sin lista propia: por la palabra clave de su perfil, y si no, un Capit\u00e1n de Minas Tirith (Hombre Bueno gen\u00e9rico)
    cap=kw.includes('Rohan')?CAPT.rohan:kw.includes('Rivendell')?CAPT.rivendell:kw.includes('Lothlorien')||kw.includes('Lothl\u00f3rien')?CAPT.lothlorien:kw.includes('Elf')?CAPT.rivendell:kw.includes('Gondor')?CAPT['minas tirith']:CAPT['minas tirith']}
  return {replaces:h.name,captain:cap,generic:!(l&&CAPT[norm(l.army)])}}   // generic: ninguna lista de su ej\u00e9rcito tiene Capit\u00e1n propio (La Comarca, Dunedain, Comunidad\u2026): \u00abun Capit\u00e1n adecuado\u00bb lo elige el jugador
// ---- Aplicar al motor ----
function hasArmour(m){return !!(m.armKind||m._armHave||m.mithril)}
function giveArmour(m){if(hasArmour(m))return false;const W=require('./wargear');m.P.D+=W.armourBonus('armour',null);m._armHave='armour';m.armKind='armour';return true}
function install(S,id){const C=S.campaign;if(!C||C.kind!=='fantasy')return;const e=byId(id);if(!e)return;
  const _sub=()=>substituteCaptains(S,C,id);try{
  const bn=bonuses(C,id),by=s=>bn.filter(b=>b.slot===s).map(b=>b.fx);
  for(const p of participants(C,id)){const h=p.hero,parts=String(profileFor(C,p.slot,id)).split(/\s*&\s*/).map(norm),ms=S.models.filter(x=>x.side==='good'&&x.hero&&parts.some(q=>norm(x.name)===q||norm(x.name).startsWith(q+' ')));
    for(const m of ms){const k=Math.max(0,parts.findIndex(q=>norm(m.name)===q||norm(m.name).startsWith(q+' '))),sl=h.slots[Math.min(k,h.slots.length-1)];   // en una pareja, cada modelo representa a una plaza
      applyTo(S,C,Object.assign({},p,{slot:sl}),h,m,by(sl),id)}}}finally{_sub()}}
// Participantes de un escenario con la Fantasy Fellowship: se quitan los Héroes de la Comunidad original que sustituyes y entran los tuyos [17-p113]
function partFor(C,id,PART){const p=PART[id];if(!p)return p;const e=byId(id);if(!e)return p;
  const drop=e.slots.map(s=>norm(SLOTS[s-1].orig));
  const keep=p.good.filter(n=>{const k=norm(n);return!drop.some(d=>k===d||k.startsWith(d+' ')||d.startsWith(k+' '))});
  const mine=participants(C,id).flatMap(q=>String(profileFor(C,q.slot,id)).split(/\s*&\s*/));
  return{good:keep.concat(mine),evil:p.evil.slice()}}
// El despliegue del escenario reconoce a los Héroes por su nombre impreso: durante el despliegue cada sustituto lleva el nombre de la plaza que ocupa
function withOriginalNames(S,C,id){const rest=[];
  for(const q of participants(C,id)){const parts=String(profileFor(C,q.slot,id)).split(/\s*&\s*/);
    parts.forEach((pn,k)=>{const m=S.models.find(x=>x.side==='good'&&x.hero&&!x._ren&&(norm(x.name)===norm(pn)||norm(x.name).startsWith(norm(pn)+' ')));
      if(m){const sl=q.hero.slots[Math.min(k,q.hero.slots.length-1)];rest.push([m,m.name]);m._ren=1;m.name=SLOTS[sl-1].orig}})}
  return()=>rest.forEach(([m,n])=>{m.name=n;delete m._ren})}
// Un H\u00e9roe del escenario que tienes en tu Comunidad (aparte de los sustituidos) lo representa un Capit\u00e1n con el equipo adecuado [17-p113]: se anuncia antes
function substituteCaptains(S,C,id){const AR=require('./armies'),G=require('./game'),out=[];
  for(const m of S.models.slice()){if(m.side!=='good'||!m.hero||m.fantasySlot||m.captainOf)continue;
    const h=Object.values(C.heroes).find(x=>same(x.name,m.name));if(!h||h.dead||h.absent)continue;const cp=captainFor(C,m.name);if(!cp||!cp.captain)continue;
    if(cp.generic){const opts=[cp.captain,...[...new Set(Object.values(CAPT))].filter(x=>x!==cp.captain)];const pick=S.decide('fantasyCaptain',{S,model:m,side:'good',hero:m.name},opts);if(pick&&opts.includes(pick))cp.captain=pick}   // [17-p113] sin Capit\u00e1n propio en su lista, el jugador elige el Capit\u00e1n adecuado
    S.emit({e:'captainSubstitution',id:m.id,replaces:m.name,captain:cp.captain,announce:true},'17-p113');
    const nm=AR.build({mkModel:G.mkModel},m.id,m.side,cp.captain,m.pos.x,m.pos.y,{army:m.army,warband:m.warband});
    for(const k of ['deployed','reserve','exited','facing','alive','fought','moved','moveAllow'])if(k in m)nm[k]=m[k];   // misma plaza en el tablero
    if(m.cav&&!nm.cav){const mo=AR.mount(/rohan|armou?red/i.test(m.mount&&m.mount.kind||'')?'armouredhorse':'horse');nm.mount={kind:mo.kind,pony:!!mo.pony,P:mo.P,wounds:mo.P.W,name:mo.name};nm.cav=nm.cavalry=true;nm.riderMv=nm.P.Mv;nm.P.Mv=mo.P.Mv;nm.P0.Mv=mo.P.Mv;nm.moveAllow=mo.P.Mv;nm.height=1.5}   // equipo adecuado: monta si el H\u00e9roe original iba montado
    nm.captainOf=m.name;nm.fantasySubstitute=true;S.models[S.models.indexOf(m)]=nm;out.push({from:m.name,to:cp.captain})}
  return out}
function applyTo(S,C,p,h,m,fx,id){{
    m.fantasySlot=p.slot;
    const cap={might:m.P0.M,will:m.P0.Wi,fate:m.P0.Fa,wounds:m.P0.W};
    m.might=Math.min(h.might,cap.might);m.will=Math.min(h.will,cap.will);m.fate=Math.min(h.fate,cap.fate);m.wounds=Math.min(h.wounds,cap.wounds);
    m.sr=m.sr||{};
    if(p.slot===1){m.ring=true;m.sr['The One Ring']=true;if(h.ignoreServe)m.sr['Serve the Master of the Precious ignored']=true}
    else{m.ring=false;delete m.sr['The One Ring']}   // otro personaje que pueda llevar el Anillo no lo recibe
    const dmg=m.P.W-m.wounds;
    for(const f of fx){switch(f){
      case'rivendellSting':m.sr['Sting']=true;m.mithril=true;if(!m._mithrilFan){m._mithrilFan=true;if(!hasArmour(m)||m.armKind!=='heavy'){const W=require('./wargear');m.P.D+=W.armourBonus('heavy',m._armHave||m.armKind||null);m._armHave='heavy';m.armKind='heavy'}}break;
      case'rivendellSmeagol':if(!h.smBonus){h.smBonus=true;h.maxMight++;h.maxFate++;h.might++;h.fate++}m.P0.M=h.maxMight;m.P0.Fa=h.maxFate;m.might=h.might;m.fate=h.fate;break;
      case'elvenCloak':m.sr['Elven Cloak']=true;break;
      case'lightEarendil':if(!m.ringWorn||true){m.sr['Light of Earendil']=true;m.powers=(m.powers||[]).filter(x=>x.name!=='Blinding Light').concat([{name:'Blinding Light',cast:3,range:12,freeWill:true}])}break;
      case'elvenRope':m.sr['Elven Rope']=true;break;
      case'daggersNoldorin':m.sr['Daggers of the Noldorin']=true;break;
      case'elvenDagger':m.sr['Elven Dagger']=true;m.sr.Bane=(m.sr.Bane&&m.sr.Bane!==true?m.sr.Bane+', ':'')+'Uruk-hai';break;
      case'bowGaladhrim':m.sr['Bow of the Galadhrim']=true;break;
      case'galadrielsLocks':m.sr['Galadriels Locks']=true;m.locksLeft=3;break;
      case'goldenBelt':m.sr['Woodland Creature']=true;break;
      case'armourHelm':case'armourPelennor':giveArmour(m);break;
      case'whiteWizard':{for(const pw of m.powers||[])if(pw.cast&&pw.cast>2)pw.cast=Math.max(2,pw.cast-1);else if(pw.cast===2&&false)0;
        if(!h.whiteDone){h.whiteDone=true}if(m.P.A<2)m.P.A=Math.min(2,m.P.A+1);m.P0.A=m.P.A;break}
      case'noSting':delete m.sr['Sting'];delete m.sr['Light of Earendil'];m.powers=(m.powers||[]).filter(x=>x.name!=='Blinding Light');if(m.mithril){const W=require('./wargear');m.P.D-=W.armourBonus('heavy',null);m.mithril=false;m.armKind=null;m._armHave=null}break;
      case'samSting':m.sr['Sting']=true;break;
      case'kingElessar':m.kingElessar=true;break;
      case'andurilEnd':m.sr['Anduril']=true;m.andurilEnd=true;break;
      case'mayRide':m.canMountAny=true;break;
      case'passengerEowyn':m.passengerOn='Eowyn';break;
      case'bridgeBlast':{const have=(m.powers||[]).some(x=>x.name==='Sorcerous Blast');if(!have){m.powers=(m.powers||[]).concat([{name:'Sorcerous Blast',cast:4,range:12,bridge:true}])}break}}}
    S.emit({e:'fantasyHero',id:m.id,slot:p.slot,fx},'17-p117')}}
// Fin de partida: res = {goodWon, fallen:[slot], spent:{slot:{might,will,fate,wounds}} (valores actuales al acabar), bravest:slot, fool:slot, survivors}
// Devuelve el informe; rng()->[0,1), decide(key,ctx,options) para decisiones del jugador (Poder, repetir tirada, reparto)
function afterGame(C,res,rng,decide0){const decide=decide0?(k,c,o)=>{const v=decide0(k,c,o);return k==='recoverPoints'&&typeof v!=='number'?Math.min(c.left,c.gap):v}:null;   // sin elección del jugador, el reparto va a Heridas, Poder, Voluntad y Destino por ese orden
  const e=curEntry(C),rep={id:e.id,injuries:{},recover:{},rest:null};if(C.ended)return rep;
  C.results[e.id]=res.goodWon?'good':'evil';
  // estado actual al acabar la partida
  for(const [s,st] of Object.entries(res.state||{})){const h=C.heroes[s];if(!h||h.dead)continue;for(const k of ['might','will','fate','wounds'])if(st[k]!=null)h[k]=Math.max(0,Math.min(st[k],h['max'+k[0].toUpperCase()+k.slice(1)]))}
  // héroes abatidos: tabla de heridas (+1 si gana el Bien); el Poder que les queda puede alterar la tirada
  for(const s of res.fallen||[]){const h=C.heroes[s];if(!h||h.dead)continue;
    if(+s===1&&false)0;
    const r=C17.injury(null,{might:h.might},res.goodWon,()=>1+Math.floor(rng()*6),decide?(k,c,o)=>decide(k,Object.assign({slot:+s},c),o):null);
    h.might=Math.max(0,h.might-r.spent);rep.injuries[s]=r;
    if(r.result==='dead'){h.dead=true;h.state='dead';if(+s===1){C.ended='evil';rep.ended='evil'}}
    else{h.wounds=Math.min(1,h.maxWounds);h.state=r.result==='wounded'?'wounded':'alive';if(r.result==='recovered')h.wounds=Math.min(h.wounds+0,h.maxWounds)}}
  // Boromir: su sustituto muere tras Amon Hen [17-p117]
  if(e.id==='ambushAmonHen'&&C.heroes[9]&&!C.heroes[9].dead){C.heroes[9].dead=true;C.heroes[9].state='dead';rep.boromirDoomed=true}
  // Gandalf cae en el Puente: ausente hasta Éomer's Return, donde vuelve restaurado [17-p117]
  if(e.id==='bridgeKhazad'&&C.heroes[5]&&!C.heroes[5].dead){C.heroes[5].absent=true;rep.gandalfFalls=true}
  if(C.ended)return rep;
  // recuperación entre partidas (Valiente Compañero / Compañero de Aventuras / Tonto de Took) o Punto de Descanso
  const uniq=[...new Set(Object.values(C.heroes))].filter(h=>!h.dead&&!h.absent);
  const restSlots=e.rest?(e.rest.all?uniq.map(h=>h.slot):e.rest.slots):[];
  const inRest=h=>h.slots.some(s=>restSlots.includes(s));
  const hs=uniq.map(h=>({name:h.name,slot:h.slot,state:h.state,survived:!(res.fallen||[]).includes(h.slot),might:h.might,will:h.will,fate:h.fate,wounds:h.wounds,maxMight:h.maxMight,maxWill:h.maxWill,maxFate:h.maxFate,maxWounds:h.maxWounds}));
  const resting=hs.filter(x=>inRest(C.heroes[x.slot])),others=hs.filter(x=>!inRest(C.heroes[x.slot]));
  const out=C17.recover(others,{bravest:res.bravest!=null?C.heroes[res.bravest]&&C.heroes[res.bravest].name:null,fool:res.fool!=null?C.heroes[res.fool]&&C.heroes[res.fool].name:null},()=>rng(),decide);
  rep.recover=out;C17.recover(resting,{rest:true},()=>rng(),decide);
  if(resting.length)rep.rest=e.rest.name;
  for(const x of hs){const h=C.heroes[x.slot];for(const k of ['might','will','fate','wounds'])h[k]=x[k];h.state='alive'}
  // Éomer's Return: Gandalf renace con sus valores iniciales y mejores Casting/Ataques
  const nx=CAMPAIGN[C.idx+1];
  if(nx&&nx.id==='eomersReturn'&&C.heroes[5]&&!C.heroes[5].dead){const g=C.heroes[5];g.absent=false;g.might=g.maxMight;g.will=g.maxWill;g.fate=g.maxFate;g.wounds=g.maxWounds;g.state='alive';rep.gandalfReturns=true}
  C.idx++;if(C.idx>=CAMPAIGN.length){C.ended=C.ended||'good';rep.ended=C.ended}
  C.log.push(rep);return rep}
// Aragorn rey: el Aragorn de la Comunidad se sustituye por el perfil «Aragorn, King Elessar» en The End of All Things
function profileFor(C,slot,id){const h=C.heroes[slot];if(!h)return null;const e=byId(id);
  if(slot===6&&e.n===23&&/^Aragorn/i.test(h.name))return 'Aragorn, King Elessar';
  if(slot===5&&e.n>=13&&/^Gandalf the Grey$/i.test(h.name))return 'Gandalf the White';
  if(slot===5&&e.n>=13&&/^Galadriel/i.test(h.name)&&!/Lady of Light/i.test(h.name))return 'Galadriel, Lady of Light';
  return h.name.replace(/\s*\(The Shire\)$/i,'')}   // el Bilbo de La Comarca es el perfil «Bilbo Baggins» (p25)
module.exports={partFor,withOriginalNames,substituteCaptains,SLOTS,RINGBEARERS,TRAVELLERS,WIZARDS,BANNED,MAX_PTS,CAMPAIGN,byId,validate,newCampaign,bonuses,participants,captainFor,install,afterGame,profileFor,sideOf,isPair};
