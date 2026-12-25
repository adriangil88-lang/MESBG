'use strict';
// Reglas especiales [01-p103..p107]. m.sr = {Nombre: arg|true}; m.kw = palabras clave.
const has=(m,n)=>!!(m&&m.sr&&m.sr[n]!==undefined&&m.sr[n]!==false);
const kw=(m,k)=>!!(m&&m.kw&&(m.kw.includes(k)||(k==='Man'&&m.kw.includes('Woman'))));   // [06-p37] 'Hombre' es la raza: incluye Mujer
const arg=(m,n)=>m.sr[n];
const argList=(m,n)=>{const a=m.sr[n];return Array.isArray(a)?a:(typeof a==='string'?[a]:[])};
const matchAll=(t,list)=>list.every(k=>kw(t,k)); // [01-p99] todas las palabras clave
const D=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)-a.r-b.r;
// Modificadores a la tirada de Herir de un Golpe de a contra v [01-p104..p106]
function woundMods(a,v,trapped){const o={plus:0,rr1:false,rrAll:false,defUsesC:false,wounds:1,bane:false};
  for(const k of argList(a,'Hatred'))if(kw(v,k))o.plus++;                      // [01-p106] Odio (X): +1 a Herir
  if(has(a,'Backstabbers')&&trapped)o.plus++;                                   // [01-p103] Traicioneros vs Atrapado
  for(const k of argList(a,'Ancient Enemies'))if(kw(v,k)){o.rr1=true}           // [01-p104] repite 1s
  if(has(a,'Bane of Kings')||has(a,'Venom'))o.rrAll=true;                       // [01-p104] repite todos los fallos
  if(a.ebPlus)o.plus++;                                                         // Hojas Encantadas Canalizado [01-p99]: +1 a Herir
  if(a.rrWound)o.rrAll=true;                                                    // Hojas Encantadas
  if(a.poisonedMelee||has(a,'Poisoned Spear')||has(a,'Poisoned Sword')||has(a,'Poisoned War Spear'))o.rr1=true;                                                // [01-p107] Armas Envenenadas (cuerpo a cuerpo)
  if(has(a,'Mighty Blow'))o.wounds=2;                                           // [01-p106]
  for(const k of argList(a,'Bane'))if(kw(v,k)){o.bane=true}
  if(a&&a.sr)for(const k of Object.keys(a.sr)){const mm=/^([A-Z][A-Za-z-]+?)bane$/.exec(k);if(mm&&a.sr[k]&&kw(v,mm[1]))o.bane=true}   // Xbane (Elfbane de Razgush…) [01-p103]: D3 Heridas contra el keyword X                     // [01-p103] D3 Heridas
  if(has(a,'Blades of the Dead'))o.defUsesC=true;
  if(has(a,'Torozûl')&&kw(v,'Monster'))o.plus++;
  if(a.fsPlus&&kw(v,'Monster'))o.plus++;                                     // Foe Spear [02-p108]                              // Mardin [02-p102]: +1 para Herir contra Monstruos
  return o}
// Fuerza fija (Filo Cólera 6/10) [magia]
const strOverride=(a,S)=>a.bladewrath||0;
// Penalización de Valor al modelo m por Mal Antiguo / Heraldo del Mal / Tambores [01-p103,p106]
const simPen=(S,m)=>{let pen=0;
  for(const e of S.models){if(!e.alive||e.side===m.side)continue;
    if(has(e,'Ancient Evil')&&D(e,m)<=18)pen=Math.max(pen,1);   // no acumulable [01-p103]
    if(has(e,'Harbinger of Evil')&&D(e,m)<=12)pen=Math.max(pen,1);
    if(has(e,'War Aspect')&&D(e,m)<=6)pen=Math.max(pen,1);   // Aspecto de Guerra (Galadriel) [doc10-p86]
}
  return pen};   // penalizaciones «similares» (no acumulables entre sí ni con Tambores de Trasgos / Gorgoroth) [01-p103,p106]
function courageMod(S,m){let pen=simPen(S,m);
  {const ab=require('./armybonus');   // The Black Riders — Terror in the Night [17-p104]: 4-6 Harbingers de la legi\u00f3n en alcance: -1 adicional; 7-9: -2 adicional
   const hs=S.models.filter(e=>e.alive&&e.side!==m.side&&has(e,'Harbinger of Evil')&&D(e,m)<=12&&ab.has(S,e,'terrorNight')).length;pen+=hs>=7?2:hs>=4?1:0}
  const cf=S.campfire&&/^(Bill|Bert|Tom) the Troll/i.test(m.name||'')&&Math.hypot(S.campfire.x-m.pos.x,S.campfire.y-m.pos.y)-m.r-(S.campfire.r||0.5)<=6+1e-9?1:0;   // Campfire (Trolls) [doc10-p125]: +1 Valor a 6" de la Hoguera
  return cf-pen-(m.couragePenalty||0)}   // [02-p195] Temperamento Hosco: -1 a todas las pruebas de Valor
// ¿pasa automáticamente la prueba de Valor? [01-p103,p105,p108 + Auras]
function autoPass(S,m){
  if(m.sr&&m.sr['Protect the Nest']&&(S.nests||[]).some(n=>n.owner===m.id&&Math.hypot(m.pos.x-n.pos.x,m.pos.y-n.pos.y)-m.r<=3+1e-9))return true;   // Cave Drake [02-p162]: Fearless a ≤3" del Nido
  if(m.hymnTurn!==undefined&&m.hymnTurn===S.turn)return true;
  if(S.scenarioHooks&&S.scenarioHooks.autoCourage&&S.scenarioHooks.autoCourage(S,m))return true;   // Girion [doc10-p135]   // The Hymn of Elbereth [doc10-p77]: supera todas las pruebas de Valor el resto del turno
  if(m.name&&/Iron Hills Dwarf/i.test(m.name)&&S.models.some(d=>d.alive&&d.side===m.side&&d.sr&&d.sr['Lord of the Iron Hills']&&D(d,m)<=12+1e-9))return true;   // Señor de las Colinas de Hierro [doc10-p27]
  if(has(m,'In Defence of the King')&&S.models.some(o=>o.alive&&o.side===m.side&&/^(Denethor|Aragorn,? King Elessar)/i.test(o.name)&&D(o,m)<=3+1e-9))return true;   // Hurin [doc14-p79]: Fearless a ≤3" de Denethor o Aragorn, Rey Elessar
  if(has(m,'Fearless')||has(m,'Raging Beast')||((m.kw&&m.kw.includes('Wild Man')||/^Wild Man/i.test(m.name))&&S.models.some(o=>o.alive&&o.side===m.side&&o.sr&&o.sr.Bloodoath&&D(o,m)<=6+1e-9))||m.fury||m.warBeast||m.inHowdah||require('./armybonus').fiefFearless(S,m))return true;
  if(S.scenario==='camp'&&S.camp&&S.camp[m.side]&&m.campStart)return true;   // [05-p24] dentro de su campamento al inicio del turno: pasa Valor   // [01-p81] la Bestia y su tripulación pasan las pruebas de Ruptura
  for(const e of S.models){if(!e.alive)continue;
    if(e.side===m.side&&e.auraCommand&&D(e,m)<=e.auraCommand+1e-9)return true;
    if(e.side===m.side&&e.furyOn&&D(e,m)<=6&&(e.furyKw||[]).every(k=>kw(m,k))&&(!e.furyAny||m===e||e.furyAny.some(k=>kw(m,k))))return true}
  if(has(m,'Sworn Protector')){const w=S.models.find(x=>x.name===m.sr['Sworn Protector']&&x.side===m.side&&x.alive&&!x.reserve&&!x.exited&&!(S.reserve&&['good','evil'].some(sd=>(S.reserve[sd]||[]).some(r=>(r.models||[]).includes(x)))));if(w)return true}   // [01-p103] vivo, amigo y en el campo de batalla (no en reserva)
  if(has(m,'Bodyguard')){const heroes=S.models.filter(x=>x.side===m.side&&x.hero&&x.army===m.army);   // [01-p103] el Héroe protegido es el de mayor Rango de su lista (vivo o no): si muere, la regla deja de aplicarse
    const top=Math.max(-1,...heroes.map(h=>h.tier));const g=heroes.filter(h=>h.tier===top&&h!==m);
    if(m.bodyguard?(m.bodyguard.alive&&g.includes(m.bodyguard)):g.some(h=>h.alive))return true}
  return false}
// Terror (X): ¿hay que superar Valor antes de cargar a t? [01-p108]
function terrorFor(S,c,t){if(t.songTerror!==undefined&&t.songTerror===S.turn)return true;   // The Lay of Gondolin [doc10-p77]: Terror hasta el fin del turno
  if(t.sr&&(t.sr['Horn of the Hammerhand']||t.sr['Fearsome Charge'])&&t.charged)return true;   // Carga Aterradora (Dáin) [doc10-p27]   // Helm [doc15]: Terror en el turno que carga
  const r=t.sr&&t.sr.Terror;if(r===undefined||r===false)return (t.terrorAura||require('./armybonus').angmarTerror(S,t))?true:false;
  if(r===true)return true;return (Array.isArray(r)?r:[r]).some(k=>kw(c,k))}
function auraTerror(S,t){return S.models.some(e=>e.alive&&e.side===t.side&&e.auraDismay&&D(e,t)<=e.auraDismay)}
module.exports={has,kw,woundMods,courageMod,simPen,autoPass,terrorFor,auraTerror,strOverride,D};
