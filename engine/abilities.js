'use strict';
// Habilidades nombradas de perfiles Hobbit (transcritas de las imágenes: data/hobbit_rules_manual.jsonl). Cada una cita su página.
const G=require('./geom');const AB=()=>require('./armybonus');
const sr=(m,n)=>!!(m&&m.sr&&m.sr[n]);
const isSpearW=m=>m.weapon&&(m.weapon.kind==='spear'||m.weapon.kind==='warspear');
const near=(S,a,b,r)=>a&&b&&a.alive&&b.alive&&G.gap(a,b)<=r+1e-9;
// +X a Herir
function woundPlus(S,wm,tgt){let n=0;
  if(sr(wm,'You have something my Master wants!')&&tgt.sr&&(tgt.sr['Nenya']||tgt.sr['Narya']||tgt.sr['Vilya']))n++;   // Keeper [doc10-p112]: +1 a Herir a portadores de Nenya, Narya o Vilya
  if(wm.sr&&wm.sr['Aiglos'])n++;   // Aiglos [doc10-p61]: +1 a Herir en sus Golpes
  if(wm.sr&&wm.sr['Hadhafang']&&tgt.kw&&tgt.kw.includes('Spirit'))n++;   // Hadhafang [doc10-p62]: +1 a Herir a modelos Spirit en sus Golpes
  // Stand by our Men! (Hilda-Bianca) [doc10-p52]: si Hilda cargó, ella y las Milicias de Lake-town a 3" que cargaron este turno ganan +1 a Herir
  if(wm.charged&&(sr(wm,'Stand by our Men!')||/^Lake-town Militia/i.test(wm.name||''))&&S.models.some(h=>h.alive&&h.side===wm.side&&sr(h,'Stand by our Men!')&&h.charged&&(h===wm||G.gap(h,wm)<=3+1e-9)))n++;
  // Wall of Blades [doc16-p55/56]: +1 a Herir con lanza contra un modelo que le cargó este turno
  if(sr(wm,'Wall of Blades')&&isSpearW(wm)&&tgt.charged)n++;
  // The Age of Men is Over (Gothmog) [doc14-p112]: Gothmog y Mordor Orcs amigos a 3" ganan Odio (Hombre); Destruction of Men: 12"
  if(tgt.kw&&tgt.kw.includes('Man')&&!(wm.sr&&wm.sr.Hatred&&wm.sr.Hatred.includes('Man'))){const rg=AB().has(S,wm,'destructionOfMen')?12:3;
    const g=S.models.find(x=>x.alive&&x.side===wm.side&&sr(x,'The Age of Men is Over')&&(x===wm||(wm.kw.includes('Mordor')&&wm.kw.includes('Orc')&&near(S,x,wm,rg))));if(g)n++}
  return n}
// Repetir 1s a Herir
function rr1(S,wm,tgt){
  if(srp(wm,'Poisoned Fangs'))return true;   // Colmillos Envenenados [doc10-p116]: como Armas Envenenadas [01-p107]: repite 1s al Herir
  if(sr(wm,'Torturer')&&(wm.kills||0)>=1)return true;   // Keeper of the Dungeons [doc10-p112]: tras 1 baja repite 1s al Herir
  // A Warrior Born (Gloin) [doc10-p43]
  if(sr(wm,'A Warrior Born'))return true;
  // Desolator of the North (Smaug) [doc10-p129]: repite 1s al Herir contra Enanos
  if(sr(wm,'Desolator of the North')&&tgt.kw&&tgt.kw.includes('Dwarf'))return true;
  // Slay their Horses! (Dunlending Horseman, con palabra clave Caballería) [doc15-p78]
  if(sr(wm,'Slay their Horses!')&&wm.cav&&tgt.cav)return true;
  // Thorin's Company [doc10-p8]: a 3" de Thorin Oakenshield repiten 1s al Herir
  if(AB().has(S,wm,'thorinCompanyRr1')&&S.models.some(e=>e.alive&&e.side===wm.side&&/^Thorin Oakenshield/i.test(e.name||'')&&G.dist(e.pos,wm.pos)-e.r-wm.r<=3+1e-9))return true;
  return false}
// Repetir toda tirada de Herir
const srp=(m,p)=>!!(m&&m.sr&&Object.keys(m.sr).some(k=>k.startsWith(p)));   // el OCR deja basura tras algunos nombres de regla
function rrAll(S,wm,tgt){
  if(wm.furyRr)return true;   // Dwarven Fury (Joven Dwalin) [doc10-p22]
  if(sr(wm,'Blood Feud')){const az=S.models.filter(x=>/^Azog/i.test(x.name||''));if(az.some(z=>z===tgt||(z.army&&tgt.army&&z.army===tgt.army)))return true}   // Blood Feud (Thráin) [doc10-p20]: repite Herir contra Azog y su ejército
  if(sr(wm,'Torturer')&&(wm.kills||0)>=5)return true;   // Keeper [doc10-p112]: tras 5 bajas repite todos los fallos
  if(srp(wm,'Trident Spear'))return true;   // The Forsaken [doc10-p111]: repite todos los fallos de Herir
  if(sr(wm,'Show No Mercy')&&(tgt.trappedNow||tgt.trapped))return true;   // Rutabi [doc16]: repite Herir contra Atrapado
  // The Time of the Orc has Come (Gothmog) [doc14-p112]: una vez por partida, al inicio de la Lucha; Mordor Orcs amigos a 12" (Destruction of Men: todo el tablero) repiten Herir fallidos
  const tc=S.timeOfOrc;if(tc&&tc.turn===S.turn&&tc.side===wm.side&&wm.kw.includes('Mordor')&&wm.kw.includes('Orc')){const g=S.models.find(x=>x.alive&&x.side===wm.side&&sr(x,'The Time of the Orc has Come'));
    if(g&&(AB().has(S,g,'destructionOfMen')||near(S,g,wm,12)))return true}
  // Lucky Shot (Aldor) con su arco se resuelve en disparo (ver shootRr)
  // Go for the Horse! (Frida y Dunlendinos a 3") contra monturas en Combate [doc15-p76]
  if(tgt.cav){const f=S.models.find(x=>x.alive&&x.side===wm.side&&sr(x,'Go for the Horse!'));
    if(f&&(f===wm||(wm.kw&&wm.kw.includes&&wm.kw.includes('Dunlending')&&near(S,f,wm,3))))return true}
  return false}
// Repetir impactar/herir al disparar
const thrownSpear=m=>/^Throwing spear/i.test(m.missile||'');
const bow=m=>/bow/i.test(m.missile||'');
// Lucky Shot (Aldor, con su arco) [doc15-p64]: repite impactar y herir fallidos
// Pinpoint Accuracy (Elfhelm, con lanza arrojadiza) [doc14-p85]: repite impactar, herir y En Medio; sin -1 por mover y disparar
const shootHitRr=(S,m)=>(sr(m,'Lucky Shot')&&bow(m))||(sr(m,'Pinpoint Accuracy')&&thrownSpear(m))||(sr(m,'Bow of the Galadhrim')&&S.models.some(x=>x.alive&&x!==m&&x.side===m.side&&G.gap(m,x)<=3+1e-9));   // Legolas [17-p96]
const shootWoundRr=(S,m)=>!!((sr(m,'Lucky Shot')&&bow(m))||(sr(m,'Pinpoint Accuracy')&&thrownSpear(m)));
const shootItwRr=(S,m)=>sr(m,'Pinpoint Accuracy')&&thrownSpear(m);
const noMovePenalty=(S,m)=>sr(m,'Pinpoint Accuracy')&&thrownSpear(m);
// Reckless Fighter (Zagdush) [doc14-p91]: -1 Defensa / +1 Fuerza hasta el final del Combate, opcional
function fightStart(S,fight){
  for(const m of fight){if(!m.alive||!sr(m,'Reckless Fighter')||m.reckless)continue;
    const o=S.decide('recklessFighter',{m,fight},['no','si']);
    if(o==='si'){m.reckless=true;m.P.D-=1;m.P.S+=1}}}
function fightEnd(S,fight){for(const m of fight){m.stoicWound=false;if(m.reckless){m.reckless=false;m.P.D+=1;m.P.S-=1}}}
// Stoic Fighter (Brand) [doc16-p54]: al inicio del Combate, si quedaría Atrapado al perder el Duelo (sin Hacer Sitio), repite un D6 del Duelo y un D6 de Herir
function stoicStart(S,fight,trappedFn){for(const m of fight){m.stoicWound=false;if(sr(m,'Weapon Synergy')){m.stoicWound=true;m.synDuel=true}}   // Nori: Weapon Synergy [doc10]: repite un dado de Duelo y uno de Herir
  for(const b of fight.filter(x=>x.alive&&sr(x,'Stoic Fighter'))){
    const foes=fight.filter(x=>x.side!==b.side);if(!foes.length)continue;
    if(trappedFn(b,foes)){b.stoicWound=true;b.stoicDuel=true;S.emit({e:'stoicFighter',id:b.id},'doc16-p54')}}}
function stoicDuel(S,fight,per){
  for(const b of fight.filter(x=>x.alive&&(x.stoicDuel||x.synDuel))){b.stoicDuel=false;b.synDuel=false;
    const mine=per.filter(d=>d.m===b);if(!mine.length)continue;
    const ch=S.decide('stoicDuel',{brand:b,S,per:mine},[null,...mine]);
    if(ch){const old=ch.v;ch.v=S.rng.d6();S.emit({e:'stoicDuelReroll',id:b.id,old,now:ch.v},'doc16-p54')}}}
// Look to the Sun (Riders of Eomer) [doc15-p89]: una vez por batalla, con Gandalf vivo, al inicio de la Fase de Movimiento; hasta final de turno los enemigos en Combate con Caballeria amiga que cargo, -1 al Duelo
function lookToSunStart(S){
  for(const side of ['good','evil']){if(S.lookSunUsed&&S.lookSunUsed[side])continue;
    const g=S.models.find(x=>x.alive&&x.side===side&&/^Gandalf the White/i.test(x.name)&&AB().has(S,x,'lookToSun'));if(!g)continue;
    if(!S.models.some(x=>x.alive&&x.side===side&&x.cav))continue;
    if(S.decide('lookToSun',{side,S},[false,true])){S.lookSunUsed=S.lookSunUsed||{};S.lookSunUsed[side]=true;S.lookSun={side,turn:S.turn};S.emit({e:'lookToSun',side},'doc15-p89')}}}
function lookToSunMod(S,m,fight){const l=S.lookSun;return l&&l.turn===S.turn&&m.side!==l.side&&fight.some(f=>f.alive&&f.side===l.side&&f.cav&&f.charged)?-1:0}
// Master of Reserves (Guritz) [doc14-p90]: +1/-1 a la tirada de Refuerzos de su banda; en el tablero, de todas las bandas del ejercito
function masterOfReserves(S,side,cap,r){
  const g=S.models.find(x=>x.alive&&x.side===side&&sr(x,'Master of Reserves'));if(!g)return r;
  if(!(g===cap||(!g.reserve&&!g.exited)))return r;
  const a=S.decide('masterOfReserves',{side,roll:r,S},[0,1,-1]);if(!a)return r;
  const n=Math.min(6,Math.max(1,r+a));if(n!==r)S.emit({e:'masterOfReserves',id:g.id,old:r,now:n},'doc14-p90');return n}
// The Serpent's Weapon (Raza) [doc14-p93]: al inicio de la partida se elige EN SECRETO un Héroe rival como objetivo (un escenario puede pedir más: [14-p40] Raza elige dos);
// al inicio de un Combate donde Raza está Trabado con su objetivo (se revela entonces) su Pelea sube +2 durante ese Combate.
function serpentSelect(S){for(const r of S.models.filter(x=>x.alive&&sr(x,"The Serpent's Weapon"))){
  const n=Math.max(1,(S.scenarioHooks&&S.scenarioHooks.serpentTargets&&S.scenarioHooks.serpentTargets(S,r))||1);r.serpentTargets=[];
  for(let i=0;i<n;i++){const c=S.models.filter(x=>x.alive&&x.hero&&x.side!==r.side&&!r.serpentTargets.includes(x.id)&&!x.reserve);if(!c.length)break;
    const t=S.decide('serpentTarget',{model:r,S},c);if(t){r.serpentTargets.push(t.id)}}}}
function serpentFight(S,m){if(!m.alive||!m.serpentTargets||!m.serpentTargets.length)return 0;const eng=E().engagedWith(S,m);
  const t=eng.find(x=>x.alive&&m.serpentTargets.includes(x.id));if(!t)return 0;
  if(!m.serpentRevealed||!m.serpentRevealed.includes(t.id)){m.serpentRevealed=(m.serpentRevealed||[]).concat(t.id);S.emit({e:'serpentReveal',id:m.id,target:t.id},'doc14-p93')}return 2}
// For Theoden! (Deorwine) [doc14-p85]; A Bond Forged in War / The Heirs to the Kingdoms (Defenders of Erebor) [doc16]:
// Combate Heroico gratis (sin Poder) si el aliado esta en peligro; si tiene exito, el movimiento posterior debe ser para unirse al combate del aliado.
// INTERPRETACION (texto ambiguo): el Heroe debe estar el mismo Trabado para declarar el Combate Heroico (como cualquier Combate Heroico).
function freeJoin(S,h){if(!h.alive||!h.hero||h.hActs&&h.hActs.fight)return null;
  if(sr(h,'For Theoden!')){const t=S.models.find(x=>x.alive&&x.side===h.side&&/^Theoden/i.test(x.name)&&E().engagedWith(S,x).length&&G.gap(h,x)<=12+1e-9);if(t)return t}
  if(sr(h,"Let him go or I'll have you, Longshanks!")){const t=S.models.find(x=>x.alive&&x.side===h.side&&/^Frodo\b/i.test(x.name||'')&&E().engagedWith(S,x).length&&G.gap(h,x)<=6+1e-9);if(t)return t}   // Sam [02-p13]: Combate Heroico gratis si Frodo está trabado a ≤6"
  const AB_=AB();const pairs=[[/^Dain/i,/^Brand/i,'bondForged'],[/^Brand/i,/^Dain/i,'bondForged'],[/^Thorin III/i,/^Bard II/i,'heirsKingdoms'],[/^Bard II/i,/^Thorin III/i,'heirsKingdoms']];
  for(const [me,al,hook] of pairs){if(!me.test(h.name)||!(AB_.has(S,h,hook)||(S.scenarioHooks&&S.scenarioHooks[hook]===true)))continue;   // [16-p10..p14] «A Bond Forged in War» también como regla especial de escenario
    const t=S.models.find(x=>x.alive&&x.side===h.side&&al.test(x.name)&&E().wouldBeTrapped(S,x));if(t)return t}
  return null}
function joinOptions(S,m,ally,opts){const eng=E().engagedWith(S,ally);
  const ch=opts.filter(o=>o.kind==='charge'&&eng.includes(o.target));if(ch.length)return ch;
  const mv=opts.filter(o=>o.kind==='move'&&o.dest);if(!mv.length)return opts;
  mv.sort((a,b)=>G.dist(a.dest,ally.pos)-G.dist(b.dest,ally.pos));return [mv[0]]}
// Longbeard (Balin) [doc10]: en la Prioridad, gasta 1 Voluntad para que su bando repita su D6 de Prioridad (una vez por Fase)
function longbeard(S,g,e){for(const b of S.models.filter(x=>x.alive&&sr(x,'Longbeard')&&x.will>0)){
    if(S.decide('longbeard',{hero:b,S,good:g,evil:e},[false,true])){b.will--;return b}}return null}
// Power from Death (Muzgur) [doc16-p81]: recupera 1 Voluntad gastada al matar en combate
function onSlay(S,killer){if(killer&&killer.alive&&sr(killer,'Power from Death')&&killer.will<killer.P0.Wi)killer.will++}
// Slow-acting Venom (Rhunish War Drake) [doc16-p75]: herido y no muerto -> -1 Lucha y -1 Ataques (mín. 1) el resto de la partida, una sola vez por modelo
function onSurvive(S,victim,by){
  if(!by||!sr(by,'Slow-acting Venom')||!victim.alive||victim.drakeVenom)return;
  victim.drakeVenom=true;S.emit({e:'slowVenom',id:victim.id,by:by.id},'doc16-p75');
  for(const P of [victim.P,victim.P0]){if(P.F>1)P.F-=1;if(P.A>1)P.A-=1;if(P.fight>1)P.fight-=1}}
// Ironskin (Gorulf) [doc15-p76]: al empezar la Lucha, Trabado con un Héroe enemigo, puede declarar Defensa Heroica sin gastar Poder
// Master holds the purse (Maestro de Lake-town) [doc10-p45]: al inicio de la Fase de Lucha puede gastar 1 Might; Braga, Capitanes y Guardia de Lake-town a 6" +1 Fuerza de Combate y cuentan en rango de estandarte hasta el fin de la fase
function purseStart(S){
  for(const mm of S.models.filter(x=>x.alive&&sr(x,'Master holds the purse')&&x.might>0)){
    if(!S.decide('masterPurse',{master:mm,S},[false,true]))continue;
    mm.might-=1;const hit=[];
    for(const f of S.models.filter(x=>x.alive&&x.side===mm.side&&/^(Braga|Lake-town Guard)/i.test(x.name||'')&&G.gap(mm,x)<=6+1e-9&&!x.purseF)){
      f.purseF=Math.min(10,f.P.F+1)-f.P.F;f.P.F+=f.purseF;f.purseBanner=true;hit.push(f.id)}
    S.emit({e:'masterPurse',id:mm.id,boosted:hit},'doc10-p45')}}
function purseEnd(S){for(const f of S.models){if(f.purseF!==undefined){f.P.F-=f.purseF;f.purseF=undefined}f.purseBanner=false}}
// Dubious Counsel (Alfrid) [doc10-p47]: al inicio de la Fase de Prioridad, antes de tirar dados, gasta Voluntad; por cada punto elige un Héroe de Lake-town amigo a 6": D6 2+ gana 1 Might (sin tope inicial); con 1 lo pierde y Alfrid gana 1 Might
function dubiousCounsel(S){
  for(const a of S.models.filter(x=>x.alive&&sr(x,'Dubious Counsel')&&x.will>0&&!(S.scenarioHooks&&S.scenarioHooks.noDubious&&S.scenarioHooks.noDubious(S,x)))){
    const opts=[];for(let i=0;i<=a.will;i++)opts.push(i);
    const n=S.decide('dubiousWill',{alfrid:a,S},opts);
    for(let i=0;i<(n||0)&&a.will>0;i++){
      const hs=S.models.filter(x=>x.alive&&x!==a&&x.side===a.side&&x.hero&&(x.kw||[]).includes('Lake-town')&&G.gap(a,x)<=6+1e-9);if(!hs.length)break;
      const t=hs.length===1?hs[0]:S.decide('dubiousTarget',{alfrid:a,S},hs);a.will-=1;const d=S.rng.d6();
      if(d>=2){t.might+=1;t.mightPeak=Math.max(t.mightPeak||0,t.might);S.emit({e:'dubiousCounsel',id:a.id,target:t.id,dice:d,might:t.might},'doc10-p47')}
      else{if(t.might>0)t.might-=1;a.might+=1;a.mightPeak=Math.max(a.mightPeak||0,a.might);S.emit({e:'dubiousCounsel',id:a.id,target:t.id,dice:d,backfire:true},'doc10-p47')}}}}
// Combat Synergy (Fili y Kili) [doc10-p11/39]: en contacto de peana pueden intercambiar sus posiciones al inicio de cualquier fase; no cuenta como mover
function combatSynergy(S){
  for(const side of ['good','evil']){
    const f=S.models.find(x=>x.alive&&x.side===side&&sr(x,'Combat Synergy')&&/^Fili/i.test(x.name||'')),k=S.models.find(x=>x.alive&&x.side===side&&sr(x,'Combat Synergy')&&/^Kili/i.test(x.name||''));
    if(!f||!k||!G.touching(f,k))continue;
    if(S.decide('combatSynergy',{fili:f,kili:k,S},[false,true])){const p=f.pos;f.pos={x:k.pos.x,y:k.pos.y};k.pos={x:p.x,y:p.y};S.emit({e:'combatSynergy',fili:f.id,kili:k.id},'doc10-p11')}}}
// ¿Se puede colocar m en pos? sin solaparse con otros modelos y sin contacto de peana con enemigos
function placeOk(S,m,pos){
  for(const x of S.models){if(!x.alive||x===m)continue;const d=Math.hypot(pos.x-x.pos.x,pos.y-x.pos.y)-m.r-x.r;if(d<-0.01)return false;if(x.side!==m.side&&d<=0.05)return false}
  const b=S.board;if(b&&b.w&&(Math.abs(pos.x)>b.w/2||Math.abs(pos.y)>(b.h||b.w)/2))return false;return true}
// Unnatural Speed (Lingering Shadow) [doc10-p111] y Spiritual Displacement (Abyssal Knight) [doc10-p111]: tras tirar Prioridad; no cuentan como mover
function afterPriority(S){gatekeeper(S);
  // Resurrección Impía [doc10-p110]: tras la Prioridad, D6 por marcador: 3+ vuelve con 1 Herida a ≤6" del marcador (sin contacto enemigo); 1-2 desterrado; -1 si lo hirió un Poder Mágico/arma élfica; +1 con el Nigromante vivo
  for(const m of (S.ur||[]).filter(x=>!x.alive&&!x.banished&&x.urMarker)){
    const master=S.models.some(o=>o.alive&&o.side===m.side&&o.sr&&o.sr['Master of the Nazgul']);
    const d=S.rng.d6(),tot=d+(m.urPen?-1:0)+(master?1:0);
    if(tot>=3){const c=[];for(const rad of [0,1.5,3,4.5,6])for(let i=0;i<(rad?12:1);i++){const a=i*Math.PI/6,p={x:m.urMarker.x+rad*Math.cos(a),y:m.urMarker.y+rad*Math.sin(a)};if(placeOk(S,m,p))c.push(p)}
      if(!c.length){S.emit({e:'urNoRoom',id:m.id},'doc10-p110');continue}
      const to=c.length>1?S.decide('urPlace',{model:m,S},c):c[0];
      m.alive=true;m.wounds=1;m.pos={x:to.x,y:to.y};m.prone=false;m.urMarker=null;m.paralysed=false;m.paraCh=false;m.urPen=false;S.ur.splice(S.ur.indexOf(m),1);
      if(S.casualties&&!m.broodling&&false)S.casualties[m.side]--;
      S.emit({e:'unholyResurrection',id:m.id,roll:d,tot,to},'doc10-p110')}
    else{m.banished=true;m.urMarker=null;S.ur.splice(S.ur.indexOf(m),1);if(!m.broodling){S.casualties[m.side]++;require('./armybonus').armyCasInc(S,m.side,m.army)}S.emit({e:'banished',id:m.id,roll:d,tot},'doc10-p110')}}
  for(const m of S.models.filter(x=>x.alive&&srp(x,'Unnatural Speed')&&!x.engaged)){
    const c=[null];for(const rad of [1.5,3])for(let i=0;i<8;i++){const a=i*Math.PI/4,p={x:m.pos.x+rad*Math.cos(a),y:m.pos.y+rad*Math.sin(a)};if(placeOk(S,m,p))c.push(p)}
    if(c.length<2)continue;const to=S.decide('unnaturalSpeed',{model:m,S},c);if(to){m.pos={x:to.x,y:to.y};S.emit({e:'unnaturalSpeed',id:m.id,to},'doc10-p111')}}
  for(const side of ['good','evil']){
    const ks=S.models.filter(x=>x.alive&&x.side===side&&srp(x,'Spiritual Displacement'));if(ks.length!==2)continue;
    const c=[null];for(const [mv,o] of [[ks[0],ks[1]],[ks[1],ks[0]]])for(let i=0;i<16;i++){const a=i*Math.PI/8,R=mv.r+o.r+0.0,p={x:o.pos.x+R*Math.cos(a),y:o.pos.y+R*Math.sin(a)};if(placeOk(S,mv,p))c.push({who:mv,x:p.x,y:p.y})}
    if(c.length<2)continue;const ch=S.decide('spiritualDisplacement',{side,S},c);if(ch){ch.who.pos={x:ch.x,y:ch.y};S.emit({e:'spiritualDisplacement',id:ch.who.id,to:{x:ch.x,y:ch.y}},'doc10-p111')}}}
function phaseStart(S){
  for(const g of S.models.filter(x=>x.alive&&sr(x,'The Time of the Orc has Come'))){S.timeUsed=S.timeUsed||{};if(S.timeUsed[g.side])continue;
    if(S.decide('timeOfOrc',{gothmog:g,S},[false,true])){S.timeUsed[g.side]=true;S.timeOfOrc={side:g.side,turn:S.turn};S.emit({e:'timeOfOrc',id:g.id},'doc14-p112')}}
  for(const h of S.models.filter(x=>x.alive&&sr(x,'Fight to the Last'))){
    // There is Always Hope [doc15-p65]: A2 a 6" de Aragorn (se evalúa al inicio de la Lucha)
    const ar=S.models.find(x=>x.alive&&x.side===h.side&&/^Aragorn/i.test(x.name));
    if(ar&&near(S,h,ar,6)&&h.P.A<2){h.P.A=2}
    // Fight to the Last [doc15-p65]: si Haleth está Trabado al inicio de la Lucha, Aragorn y la Infantería de Rohan amiga a 6" suman +1 Lucha este turno (termina si Haleth muere)
    if(E().engagedWith(S,h).length){h.fttl=true;for(const x of S.models)if(x.alive&&x.side===h.side&&x!==h&&near(S,h,x,6)&&(/^Aragorn/i.test(x.name)||(x.kw.includes('Rohan')&&x.kw.includes('Infantry')))){x.fPlus=(x.fPlus||0)+1;(x.fPlusFrom=x.fPlusFrom||[]).push(h)}}}
  for(const m of S.models.filter(x=>x.alive&&sr(x,'Ironskin')&&!x.heroicDefence)){
    if(!E().engagedWith(S,m).some(n=>n.hero))continue;
    if(S.decide('ironskin',{m},['no','si'])==='si'){m.heroicDefence=true;S.emit({e:'ironskin',id:m.id},'doc15-p76')}}}
const E=()=>require('./game');
// ---- The Watcher in the Water [02-p163] ----
const inWater=(S,m)=>(S.terrain||[]).some(f=>f.kind==='water'&&(f.poly?G.featHit(f,m.pos.x,m.pos.y,0):Math.hypot(m.pos.x-f.c.x,m.pos.y-f.c.y)<=f.r+1e-9));
function watcherN(S,side){return (S.watchers||[]).filter(w=>w.m.side===side&&!w.m.alive&&w.m.inReserve).length}
// Tras tirar Prioridad: el Watcher espera fuera del tablero; anuncia si quiere llegar y tira D6 (3+); una vez anunciado, debe tirar cada fase de Prioridad hasta llegar
function watcher(S){S.watchers=S.watchers||[];
  for(const m of S.models)if(m.sr&&m.sr['From the Deep']&&!m._wInit){m._wInit=true;m.inReserve=true;m.alive=false;S.watchers.push({m,rolling:false});S.emit({e:'watcherReserve',id:m.id},'02-p163')}
  for(const w of S.watchers){const m=w.m;if(!m.inReserve||m.alive)continue;
    if(!w.rolling){if(!S.decide('watcherAnnounce',{model:m,S},[true,false]))continue;w.rolling=true}
    const r=S.rng.d6();S.emit({e:'watcherRoll',id:m.id,dice:r,ready:r>=3},'02-p163');if(r<3)continue;
    const b=S.board||{w:48,h:48},cand=[];for(const f of (S.terrain||[]))if(f.kind==='water')cand.push({x:f.c.x,y:f.c.y});
    for(let gx=-2;gx<=2;gx++)for(let gy=-2;gy<=2;gy++)cand.push({x:gx*(b.w||48)/5,y:gy*(b.h||b.w||48)/5});
    const pos=S.decide('watcherPlace',{model:m,S},cand);if(!pos)continue;
    m.pos={x:pos.x,y:pos.y};m.alive=true;m.inReserve=false;m.noChargeTurn=S.turn;w.rolling=false;m.wounds=m.wounds>0?m.wounds:m.P0.W;
    displaceFrom(S,m);S.emit({e:'watcherArrives',id:m.id,pos:m.pos},'02-p163')}}
// Desplaza a los modelos mínimamente hasta quedar a 1" del Watcher (turnos alternos, empezando por su controlador) [02-p163]
function displaceFrom(S,w){const ord=[w.side,w.side==='good'?'evil':'good'];
  for(const side of ord)for(const x of S.models.filter(o=>o.alive&&o!==w&&o.side===side)){const need=w.r+x.r+1,d=Math.hypot(x.pos.x-w.pos.x,x.pos.y-w.pos.y);if(d>=need-1e-9)continue;
    const dx=d>1e-9?(x.pos.x-w.pos.x)/d:1,dy=d>1e-9?(x.pos.y-w.pos.y)/d:0;x.pos={x:w.pos.x+dx*need,y:w.pos.y+dy*need}}}
// Dragged to the Depths: en agua, en lugar de Golpear elige un modelo de tamaño Hombre o menor del combate; 3+ le causa una Herida; si no se salva, muere y el Watcher vuelve a la reserva
function draggedToDepths(S,w,losers,fate,remove){if(!w.alive||!sr(w,'Dragged to the Depths')||!inWater(S,w))return false;
  const live=losers.filter(x=>x.alive&&!(x.kw||[]).includes('Monster')&&!x.warBeast&&(x.P.W||1)<=3);if(!live.length)return false;
  if(!S.decide('draggedToDepths',{model:w,S},[true,false]))return false;
  const t=S.decide('strikeTarget',{model:w,S},live),r=S.rng.d6();S.emit({e:'draggedToDepths',id:w.id,target:t.id,dice:r},'02-p163');
  if(r>=3&&!fate(S,t)){remove(S,t,'arrastrado a las profundidades');w.alive=false;w.inReserve=true;const e=(S.watchers||[]).find(x=>x.m===w);if(e)e.rolling=true;S.emit({e:'watcherSubmerges',id:w.id},'02-p163')}
  return true}

// Readied Stance (Frida) [doc15-p76]: la Caballería que lucha contra Frida (o contra quien ella apoya) no obtiene Ataque extra ni Derribar
function readiedStance(S,m){return !!(m.cav&&(S.curFight||[]).some(x=>x.alive&&x.side!==m.side&&sr(x,'Readied Stance')))}
// Chronicler (Ori) [doc10-p41]: Thorin Oakenshield o un Campeón de Erebor mata a un Héroe/Monstruo enemigo a 3" de Ori -> recupera 1 Poder, Voluntad o Destino gastado (a elección)
function chronicler(S,victim,by){
  if(!by||!by.alive||!(victim.hero||(victim.kw||[]).includes('Monster')))return;
  if(!/Thorin Oakenshield|Champion of Erebor/i.test(by.name))return;
  const ori=S.models.find(x=>x.alive&&x.side===by.side&&sr(x,'Chronicler')&&near(S,x,victim,3));if(!ori)return;
  const o=[];if(by.might<(by.P0.M||0))o.push('might');if(by.will<(by.P0.Wi||0))o.push('will');if(by.fate<(by.P0.Fa||0))o.push('fate');
  if(!o.length)return;const k=o.length>1?S.decide('chronicler',{by,S},o):o[0];by[k]++;S.emit({e:'chronicler',id:by.id,stat:k},'doc10-p41')}
// The Living Lore (Flói) [02-p102]: un Moria Dwarf amigo mata a un Héroe/Monstruo enemigo -> Flói recupera 1 Voluntad gastada
function livingLore(S,victim,by){
  if(!by||!by.alive||!(victim.hero||(victim.kw||[]).includes('Monster'))||!(by.kw||[]).includes('Moria')||!(by.kw||[]).includes('Dwarf'))return;
  for(const f of S.models)if(f.alive&&f.side===by.side&&sr(f,'The Living Lore')&&f.will<(f.P0.Wi||0)){f.will++;S.emit({e:'livingLore',id:f.id,by:by.id},'02-p102')}}
// Loremaster (Flói) [02-p102]: al inicio del Movimiento gasta 1 de Voluntad y anula una regla especial enemiga visible hasta el final del turno
function loremaster(S){for(const f of S.models.filter(x=>x.alive&&sr(x,'Loremaster')&&x.will>0&&x.side===S.priority)){
  const LOS=require('./los'),o=[null];
  for(const e of S.models)if(e.alive&&e.side!==f.side&&e.sr&&LOS.los(S,f,e))for(const k of Object.keys(e.sr))if(e.sr[k]&&k!=='The One Ring')o.push({t:e,k});
  if(o.length<2)continue;const ch=S.decide('loremaster',{model:f,S},o);
  if(ch){f.will--;(ch.t._lore=ch.t._lore||{})[ch.k]=ch.t.sr[ch.k];delete ch.t.sr[ch.k];S.emit({e:'loremaster',id:f.id,target:ch.t.id,rule:ch.k,left:f.will},'02-p102')}}}
function loremasterEnd(S){for(const m of S.models)if(m._lore){for(const k of Object.keys(m._lore))m.sr[k]=m._lore[k];m._lore=null}}
function onDeath(S,m){if(!m.fttl)return;m.fttl=false;for(const x of S.models)if(x.fPlusFrom&&x.fPlusFrom.includes(m)){x.fPlus=Math.max(0,(x.fPlus||0)-1);x.fPlusFrom=x.fPlusFrom.filter(h=>h!==m)}}
// "Come here Maggot!" (Goroth) [doc14-p91]: una Herida que lo mataría tras gastar Destino -> D6, 2+: la sufre un Orco de Mordor amigo a 1" (no puede usar Furia, sí Destino)
function redirectWound(S,m,n,by,why){
  if(!sr(m,'"Come here Maggot!"')&&!sr(m,'Come here Maggot!'))return false;
  const c=S.models.filter(x=>x.alive&&x!==m&&x.side===m.side&&x.kw.includes('Orc')&&x.kw.includes('Mordor')&&near(S,m,x,1));
  if(!c.length)return false;
  const t=c.length>1?S.decide('maggot',{m,S},c):c[0];if(!t)return false;
  const r=S.rng.d6();S.emit({e:'comeHereMaggot',id:m.id,dice:r,target:t.id,ok:r>=2},'doc14-p91');
  if(r<2)return false;
  t.noFury=true;E().inflictWound(S,t,why,by,n);t.noFury=false;return true}
// Cool-headed (Thorin III) [doc16-p61]: al declarar una Acción Heroica, D6: 5+ -> gratis. (El cambio de tipo tras la declaración enemiga queda pendiente.)
function coolHeaded(S,h){if(!sr(h,'Cool-headed'))return false;const r=S.rng.d6();S.emit({e:'coolHeaded',id:h.id,dice:r,free:r>=5},'doc16-p61');return r>=5}
// Healing Herbs (Oin) [doc10-p43]: en la Fase de Movimiento, en vez de mover, cura a un amigo en contacto: D6 1-3 nada, 4-5 recupera 1 Herida, 6 todas
function moveOptions(S,m){const o=[];
  if(sr(m,'Healing Herbs')&&m.moved<=1e-9&&m.healedTurn!==S.turn)for(const x of S.models)if(x.alive&&x!==m&&x.side===m.side&&x.wounds<x.P0.W&&G.touching(m,x))o.push({kind:'heal',target:x});
  // Raising Spirits (Bombur) [doc10]: una vez por turno, en su Fase de Movimiento, amigo en contacto; D6 4+ recupera 1 Voluntad gastada
  if(sr(m,'Raising Spirits')&&m.spiritsTurn!==S.turn)for(const x of S.models)if(x.alive&&x!==m&&x.side===m.side&&G.touching(m,x)&&x.hero&&x.will<(x.P0.Wi!==undefined?x.P0.Wi:x.willMax||0))o.push({kind:'raiseSpirits',target:x});
  // At Your Service (Barliman Butterbur) [17-p87]: en su Fase de Movimiento, en contacto con un H\u00e9roe amigo, gasta 1 de Voluntad: D6 5+ (4+ si es de la Fellowship) y recupera una Herida perdida
  if(sr(m,'At Your Service')&&m.will>0)for(const x of S.models)if(x.alive&&x!==m&&x.side===m.side&&x.hero&&x.wounds<x.P0.W&&G.touching(m,x))o.push({kind:'atYourService',target:x});
  if(/^Shelob/i.test(m.name||'')&&require('./armybonus').has(S,m,'shelobHungry')&&m.fedTurn!==S.turn&&!(m.moved>1e-9)&&!S.models.some(f=>f.alive&&f.side!==m.side&&!f.exited&&G.touching(m,f)))for(const x of S.models)if(x.alive&&x!==m&&x.side===m.side&&!x.reserve&&G.gap(m,x)<=1+1e-9)o.push({kind:'feed',target:x});   // She is Always Hungry [17-p106]
  return o}
const FELLOW17=/^(Frodo|Samwise|Meriadoc|Peregrin|Gandalf the Grey|Aragorn . Strider|Legolas|Gimli|Boromir of Gondor|Bill the Pony|Sm.agol)/i;
function applyAtYourService(S,m,t){m.will--;const r=S.rng.d6(),need=FELLOW17.test(t.name||'')?4:5,ok=r>=need;if(ok)t.wounds=Math.min(t.P0.W,t.wounds+1);S.emit({e:'atYourService',id:m.id,target:t.id,dice:r,need,ok},'17-p87')}
// Gatekeeper (Harry Goatleaf) [17-p88]: tras tirar la Prioridad, 1 de Voluntad: un Infante enemigo a 6" y con L\u00ednea de Visi\u00f3n; D6 3+ (Harry puede usar Poder) y no puede mover ese turno; los Monstruos no se ven afectados
function gatekeeper(S){const LOS=require('./los');
  for(const h of S.models.filter(x=>x.alive&&x.sr&&x.sr['Gatekeeper']&&x.will>0&&!x.inert)){
    const c=S.models.filter(e=>e.alive&&e.side!==h.side&&!e.reserve&&e.pos&&(e.kw||[]).includes('Infantry')&&!(e.kw||[]).includes('Monster')&&G.gap(h,e)<=6+1e-9&&LOS.los(S,h,e));if(!c.length)continue;
    const t=S.decide('gatekeeper',{model:h,S,side:h.side},[null,...c]);if(!t)continue;h.will--;
    let r=S.rng.d6();if(r<3&&h.might>0){const k=Math.min(h.might,3-r);if(k>0&&S.decide('gatekeeperMight',{model:h,r,S,side:h.side},[true,false])){h.might-=k;r+=k}}
    const ok=r>=3;if(ok){t.gatekept=S.turn;t.moveForgone=true}S.emit({e:'gatekeeper',id:h.id,target:t.id,dice:r,ok},'17-p88')}}
function applyRaise(S,m,t){m.spiritsTurn=S.turn;const r=S.rng.d6();const ok=r>=4;if(ok)t.will++;S.emit({e:'raisingSpirits',id:m.id,target:t.id,dice:r,ok},'doc10-bombur')}
function applyHeal(S,m,t){m.healedTurn=S.turn;const r=S.rng.d6();const w=r===6?t.P0.W-t.wounds:r>=4?1:0;t.wounds=Math.min(t.P0.W,t.wounds+w);S.emit({e:'heal',id:m.id,target:t.id,dice:r,healed:w},'doc10-p43')}
// Skin-changer (Beorn / Grimbeorn) [doc10-p80/81, doc16-p68/69]: al inicio de su Movimiento, D6 4+ (Poder puede modificar) cambia de hombre a oso y viceversa.
// El perfil de la otra forma sustituye Mv/F/S/D/A/C/palabras clave/reglas; Poder, Voluntad, Destino y Heridas no cambian. No puede cambiar con un enemigo en contacto.
function altProfile(m){const H=require('./hobbit').load();const n=m.baseName||m.name;
  const p=H.byName(n+' the Bear').find(x=>/ the Bear$/i.test(x.name))||null;return p}
function skinChange(S,m){
  if(!m.alive||(m.riding&&m.dismountBear))return;   // Beorn a lomos de un \u00c1guila (Cinco Ej\u00e9rcitos) no puede transformarse [16-p107]
  if(!m.baseName)m.baseName=m.name.replace(/ the Bear$/i,'');
  if(S.models.some(x=>x.alive&&x.side!==m.side&&G.touching(m,x)))return;
  const free=!!m.sr['Skin-changer free']||AB().has(S,m,'fuelledByFury');
  let need=4,r=free?6:S.rng.d6();
  if(free){if(!S.decide('skinAtWill',{m},[false,true]))return;r=6}   // Beornings — Fuelled by Fury: transforma a voluntad [doc16-p98]
  else if(r<need&&m.might>0&&S.decide('skinMight',{m,r},[false,true])){const k=Math.min(m.might,need-r);m.might-=k;r+=k}
  if(!free)S.emit({e:'skinChanger',id:m.id,dice:r,ok:r>=need},'doc10-p80');
  if(r<need)return;
  swapForm(S,m)}
function swapForm(S,m){
  if(!m.baseName)m.baseName=m.name.replace(/ the Bear$/i,'');
  if(!m.formOther){const alt=altProfile(m);if(!alt)return;
    const sr={};for(const k of alt.rules?alt.rules.std:[])sr[k]=true;for(const a of alt.rules?alt.rules.rules:[])sr[a.name]=true;sr['Skin-changer']=true;if(m.sr['Skin-changer free'])sr['Skin-changer free']=true;if(AB().has(S,m,'chargeOfBear'))sr['Monstrous Charge']=true;
    m.formOther={P:{Mv:alt.Mv,F:alt.fight,S:alt.S,D:alt.D,A:alt.A,C:alt.C},kw:alt.kw.slice(),sr,form:'bear'}}
  const keys=['Mv','F','S','D','A','C'];const cur={P:{},kw:m.kw,sr:m.sr,form:m.form||'man'};for(const k of keys)cur.P[k]=m.P0[k];
  const nx=m.formOther;for(const k of keys){m.P0[k]=nx.P[k];m.P[k]=nx.P[k]}
  m.kw=nx.kw;m.sr=nx.sr;m.form=nx.form;m.formOther=cur;m.moveAllow=m.P0.Mv;
  S.emit({e:'formChange',id:m.id,form:m.form},'doc10-p80')}
// Escenario [16-p29]: Grimbeorn entra ya en forma de oso (sin tirada)
function forceBear(S,m){if(m.form!=='bear')swapForm(S,m)}
// Prognostication (Oin) [doc10-p43]: una vez por Fase de Lucha gasta 1 Voluntad para que un amigo a 3" repita un solo dado de su tirada de Duelo
function prognostication(S,fight,per){
  for(const o of S.models.filter(x=>x.alive&&sr(x,'Prognostication')&&x.will>0&&x.progTurn!==S.turn)){
    const c=per.filter(d=>d.m.side===o.side&&d.m.alive&&near(S,o,d.m,3));if(!c.length)continue;
    const ch=S.decide('prognostication',{oin:o,S,per:c},[null,...c]);
    if(ch){o.will--;o.progTurn=S.turn;const old=ch.v;ch.v=S.rng.d6();S.emit({e:'prognostication',id:o.id,old,now:ch.v},'doc10-p43')}}}
// Gothmog's Right Hand [doc14-p90]: Gothmog gasta 1 Voluntad del Enforcer (a 3") para un Movimiento Heroico en vez de su Poder.
// The King's Counsel [doc14-p87]: el Rey de los Muertos gasta 1 Voluntad de un Heraldo (a 3") para cualquier Acción Heroica en vez de su Poder.
// (La distancia se comprueba al declarar; la regla la fija al inicio de la fase.)
function altPayer(S,h,act){
  if(/^Gothmog/i.test(h.name)&&(act==='*'||act==='move'))return S.models.find(x=>x.alive&&x.side===h.side&&sr(x,"Gothmog's Right Hand")&&x.will>0&&near(S,h,x,3))||null;
  if(/King of the Dead/i.test(h.name))return S.models.find(x=>x.alive&&x.side===h.side&&sr(x,"The King's Counsel")&&x.will>0&&near(S,h,x,3))||null;
  if(sr(h,'For the Shire!')&&(act==='*'||true))return S.models.find(x=>x.alive&&x.side===h.side&&/^Boromir of Gondor/i.test(x.name||'')&&x.might>0&&near(S,h,x,3))||null;   // Merry/Pippin [02-p14]: gastan el Might de Boromir a ≤3"
  return null}
function payAlt(S,h,act){const p=altPayer(S,h,act);if(!p)return false;
  if(h.might>0&&!S.decide('altHeroicPay',{h,payer:p,act},[false,true]))return false;
  if(/^Boromir of Gondor/i.test(p.name||'')&&sr(h,'For the Shire!'))p.might--;else p.will--;S.emit({e:'altHeroicPay',id:h.id,payer:p.id,act},'doc14-p87/p90');return true}
// A Good Sort Really (Dori) [doc10-p42]: Bilbo (Master Burglar) a 3" de Dori gasta el Poder/Voluntad/Destino de Dori como propios.
// Presta la reserva de Dori a Bilbo y devuelve una función que reintegra lo no gastado.
function goodSortLend(S,m,res){if(!m.hero||!/Bilbo Baggins, Master Burglar/i.test(m.name||''))return()=>{};
  const d=S.models.find(x=>x.alive&&x.side===m.side&&x.sr&&x.sr['A Good Sort Really']&&Math.hypot(x.pos.x-m.pos.x,x.pos.y-m.pos.y)-x.r-m.r<=3+1e-9);
  if(!d||!(d[res]>0))return()=>{};const n=d[res];m[res]+=n;d[res]=0;S.emit({e:'goodSort',id:m.id,from:d.id,res,n},'doc10-p42');
  return()=>{const back=Math.min(n,m[res]);m[res]-=back;d[res]+=back}}
// Mercenary Ambush [doc10-p97]: bandas de Goblin Mercenaries lideradas por un Capitán, solo de Mercenarios, pueden quedar en reserva (S.ambush[side]=[{captain,models}]).
// Desde el turno 2, en la Fase de Movimiento el Capitán hace una prueba de Valor: si la supera, decide su dueño si llegan; si la falla, decide el rival.
// Al llegar se colocan totalmente dentro de una pieza de terreno, fuera de Zonas de Control enemigas (cuenta como su movimiento); si no cabe, llegan como Refuerzos por un borde elegido.
function mercenaryAmbush(S,side){
  const R=(S.ambush||{})[side];if(!R||!R.length||S.turn<2)return;
  const G=require('./game'),geom=require('./geom');
  for(const wb of R.slice()){const cap=wb.captain;if(!cap||!cap.alive)continue;
    const ok=G.courageTestT?G.courageTestT(S,cap,'Mercenary Ambush'):true;
    const who=ok?side:(side==='good'?'evil':'good');
    const go=S.decide('ambushArrive',{side,controller:who,S},[true,false]);S.emit({e:'ambushTest',side,passed:ok,arrive:!!go},'doc10-p97');
    if(!go)continue;
    const foes=S.models.filter(x=>x.alive&&x.side!==side),cz=m=>foes.some(f=>geom.dist(m.pos,f.pos)-m.r-f.r<=3+1e-9);
    const pieces=(S.terrain||[]).filter(f=>f.type==='difficult'&&f.c&&f.r);
    const placeIn=f=>{const r=wb.models[0].r*2,pos=[];const used=[];
      for(let ring=0;ring<=f.r&&pos.length<wb.models.length;ring+=r){const n=ring===0?1:Math.max(1,Math.floor(2*Math.PI*ring/r));
        for(let i=0;i<n&&pos.length<wb.models.length;i++){const a=2*Math.PI*i/n,p={x:f.c.x+ring*Math.cos(a),y:f.c.y+ring*Math.sin(a)};
          const m=wb.models[pos.length];if(!geom.featFits(f,p.x,p.y,m.r))continue;
          if(foes.some(e=>geom.dist(p,e.pos)-m.r-e.r<=3+1e-9))continue;pos.push(p)}}
      return pos.length===wb.models.length?pos:null};
    const feas=pieces.map(f=>({f,ps:placeIn(f)})).filter(x=>x.ps);let placed=null;
    if(feas.length){const c=feas.length>1?S.decide('ambushPiece',{side,S},feas):feas[0];placed=c.ps}
    const W=(S.board&&S.board.w)||48,H=(S.board&&S.board.h)||48;
    if(!placed){const edge=S.decide('ambushEdge',{side,S},['S','N']);const y=edge==='S'?0:H;placed=wb.models.map((m,i)=>({x:Math.min(W-m.r,m.r+i*2*m.r+6),y:edge==='S'?m.r:H-m.r}))}   // Refuerzos desde el borde elegido
    wb.models.forEach((m,i)=>{m.pos=placed[i];m.moved=m.moveAllow=m.P.Mv;m.noCharge=true;m.alive=true;if(!S.models.includes(m))S.models.push(m)});
    S.ambush[side]=S.ambush[side].filter(x=>x!==wb);S.emit({e:'ambushArrive',side,n:wb.models.length},'doc10-p97')}}

module.exports={applyAtYourService,gatekeeper,forceBear,serpentSelect,serpentFight,watcher,watcherN,inWater,draggedToDepths,livingLore,loremaster,loremasterEnd,mercenaryAmbush,afterPriority,placeOk,combatSynergy,dubiousCounsel,purseStart,purseEnd,goodSortLend,applyRaise,longbeard,freeJoin,joinOptions,masterOfReserves,lookToSunStart,lookToSunMod,stoicStart,stoicDuel,altPayer,payAlt,prognostication,chronicler,skinChange,moveOptions,applyHeal,coolHeaded,redirectWound,onDeath,phaseStart,readiedStance,onSurvive,woundPlus,rr1,rrAll,shootHitRr,shootWoundRr,shootItwRr,noMovePenalty,fightStart,fightEnd,onSlay};
