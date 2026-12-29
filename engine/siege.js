'use strict';
// Máquinas de asedio y Cargas de demolición [01-p113..p119] (PDF) + FAQ [06].
// Máquina: m.siege={large,str,range,volley,hp,disabled,family,area}; la tripulación lleva c.siegeOf=id de la máquina (c.crewFamily para entrenamiento).
// Carga: m.charge={army,dud,det}; modelo inanimado (D7, 3 Heridas) que no combate ni cuenta como tropa.
const G=require('./geom');const T=require('./tables');
function install(H){
const sg=e=>e.siege||e.catapult;   // Catapult Troll [doc10-p100]: parámetros de asedio en m.catapult (el Troll es su propia tripulación y se mueve como modelo normal)
const areaOf=e=>{const a=sg(e).area;if(a)return a;if(sg(e).areaKind==='ih')return(S2,e2,v2,o)=>catapultArea(S2,e2,v2,o,4);if(sg(e).areaKind==='s5')return(S2,e2,v2,o)=>catapultArea(S2,e2,v2,o,5);return null};   // Tremendous Impact (Ballista de Iron Hills) [doc10-p31]: impacto F4
const isEng=m=>!!(m&&m.siege),isCh=m=>!!(m&&m.charge);
const crewOf=(S,e)=>e.catapult?[e]:S.models.filter(c=>c.alive&&c.siegeOf===e.id);
// [01-p115] tripulación operativa: a pie, en contacto de peana, sin trabar, de pie, que pueda moverse y que no se haya movido [06-p44]
const operative=(S,e)=>e.catapult?[e]:crewOf(S,e).filter(c=>!c.cav&&!c.prone&&!c.transfixed&&!c.paralysed&&c.moved<=1e-9&&G.gap(c,e)<=0.05&&!H.isEngaged(S,c));
const isSiegeTarget=t=>!!(t.siegeTarget||(t.siege&&t.siege.large)||t.warBeast);   // [01-p114][06-p44] Mûmak/grandes máquinas: blanco de asedio
function canFire(S,e){if(e.catapult)return e.alive&&!e.fired&&!e.catapult.disabled&&!e.prone&&!e.paralysed&&!e.transfixed;   // puede disparar tras mover y trabado
  if(!e.alive||!sg(e)||sg(e).disabled||e.fired||e.sgMoved)return false;const n=operative(S,e).filter(c=>!c.siegeTroll).length;return n>=(sg(e).large===false?1:2)}
function crewSees(S,e,t){return crewOf(S,e).some(c=>H.hasLOS(S,c,t))}
function targets(S,e){if(!canFire(S,e))return[];const R=sg(e).range||48;
  return S.models.filter(t=>t.alive&&t.side!==e.side&&t!==e&&G.gap(e,t)<=R+1e-9&&(!e.catapult||G.gap(e,t)>=12-1e-9)&&(crewSees(S,e,t)||(sg(e).volley&&S.models.some(f=>f.alive&&f.side===e.side&&!f.siege&&H.hasLOS(S,f,t))))   // [01-p115] Fuego en Volea
    &&!(e.side==='good'&&H.engagedWith(S,t).length)    // [06-p45] los Buenos no disparan a un combate
    &&!(e.side==='good'&&areaOf(e)&&areaOf(e)(S,e,t).some(x=>x.side==='good'))   // [06-p45] ni si el Efecto de Área daña a un amigo
    &&!(e.side==='good'&&!sg(e).volley&&!isSiegeTarget(t)&&H.modelsInWay(S,e,t).some(n=>n.side==='good')))}   // [01-p116] Buenos: no si hace falta In The Way a un amigo
// Vencedor de 'Alcance' etc. no aplica; tirada para impactar con la mejor Disparo de la tripulación no trabada [01-p115]
function toHitNeed(S,e){if(e.catapult)return e.moved>1e-9?6:Math.min(6,e.P.Sh);   // movido: solo 6
  const cr=operative(S,e).filter(c=>!c.siegeTroll);let best=6;for(const c of cr)best=Math.min(best,c.P.Sh);
  const trained=cr.filter(c=>!sg(e).family||c.crewFamily===sg(e).family).length;if(cr.length-trained>trained)return 6;   // [01-p117] más reclutas que tripulación: solo 6
  return Math.min(6,best)}
const vetOf=(S,e)=>crewOf(S,e).find(c=>c.hero&&c.might>0&&(c.veteran||c.captain||c.windlanceCrew));   // solo Veteranos / Capitanes Ingenieros gastan Poder [01-p117]
function wideOf(S,e,t){return S.models.filter(x=>x.alive&&x.side===e.side&&x!==e&&!x.siege&&G.gap(x,t)<=(sg(e).scatter||6)+1e-9&&(sg(e).volley||crewSees(S,e,x)))}
function slightOf(S,e,t){return S.models.filter(x=>x.alive&&x.side===t.side&&x!==t&&!x.siege&&G.gap(x,t)<=(sg(e).scatter||6)+1e-9&&(sg(e).volley||crewSees(S,e,x)))}   // Accurate (Windlance) [doc10-p49]: dispersión de 3"
// Impacto de asedio sobre un blanco de campo de batalla: Tumbado y muerto si hiere (salvo D10 / 10+ Heridas) [01-p116]
function battlefieldHit(S,e,v,by){
  const parts=[];if(v.cav&&v.mount){parts.push('mount');parts.push('rider')}else parts.push('rider');
  for(const part of parts){
    const def=part==='mount'?v.mount.P.D:v.P.D,vic=part==='mount'?{}:v;
    if(part==='rider')H.knockProne(S,v);
    if(!H.rollToWound(S,sg(e).str,def,{by,victim:vic}))continue;
    const W0=(part==='mount'?v.mount.P0&&v.mount.P0.W:v.P0.W)||v.P.W;
    if(part==='mount'){H.hurt(S,v,'mount','asedio',e);continue}
    if(def>=10||W0>=10){const n=Math.ceil(W0/2);for(let i=0;i<n&&v.alive;i++)H.inflictWound(S,v,'asedio',e)}   // mitad de Heridas
    else{if(H.fateSave(S,v))continue;const f=v.fate;v.fate=0;while(v.alive&&v.wounds>0)H.inflictWound(S,v,'asedio',e);v.fate=f}}   // una sola salvación de Destino evita todas
  // FAQ [05-p29] Asesinato: un Veterano de asedio solo cuenta como autor de la muerte si cae por el disparo inicial (no por área ni perforación)
  if(by&&by.id!==undefined){S.dealtOn=S.dealtOn||{};const k=by.id+'>'+v.id;if(v.everWounded||!v.alive)S.dealtOn[k]=Math.max(S.dealtOn[k]||0,1);if(!v.alive){S.killedBy=S.killedBy||{};S.killedBy[v.id]=by.id}}
}
// Break the Walls (Assault upon Helm's Deep) [doc15]: Balistas de Isengard repiten Impactar y Dispersion; carga de demolicion: dos dados a elegir
const walls=(S,m)=>!!(S.bonus&&S.bonus[m.side]&&S.bonus[m.side].has&&S.bonus[m.side].has('breakWalls'));
function fire(S,e,t){
  if(!targets(S,e).includes(t))return{ok:false};
  if(sg(e).str>=7&&whirlNear(S,e.pos,t.pos,t)){const q=S.rng.d6();S.emit({e:'whirlies',id:e.id,target:t.id,dice:q,prevented:q>=5},'doc10-p31');if(q>=5){e.fired=true;return{ok:true,hit:false,prevented:true}}}
  const vet=vetOf(S,e);let need=toHitNeed(S,e);const troll=operative(S,e).some(c=>c.siegeTroll);   // Troll de tripulación [01-p120]: repite Impactar y Dispersión
  if(S.darkNight&&G.gap(e,t)>12+1e-9&&!(S.isLit&&S.isLit(t)))need=6;   // La Oscuridad de la Noche [05-p17]: las Máquinas pueden apuntar a más de 12" pero solo impactan con 6
  if(sg(e).heads&&!isSiegeTarget(t)&&S.decide('severedHeads',{engine:e,target:t,S},[false,true]))return severedHeads(S,e,t,need,vet);
  if(sg(e).rapid)return rapidFire(S,e,t,need,vet);
  const ba=sg(e).blackArrow&&!sg(e).blackArrowUsed&&crewOf(S,e).find(c=>c.alive&&c.sr&&c.sr['The Black Arrow'])&&S.decide('blackArrow',{engine:e,S},[false,true]);   // Bard [doc10-p49]: una vez por partida
  if(ba){sg(e).blackArrowUsed=true;S.emit({e:'blackArrow',id:e.id},'doc10-p49')}
  let r=S.rng.d6();let hit=r===6||(r!==1&&r>=need);
  if(!hit&&troll){S.emit({e:'rerollFail',why:'Troll de tripulación: Impactar'},'01-p120');r=S.rng.d6();hit=r===6||(r!==1&&r>=need)}
  if(!hit&&r===1&&sg(e).reliable){S.emit({e:'reroll1',why:'Fiable (Ballista de Iron Hills)'},'doc10-p31');r=S.rng.d6();hit=r===6||(r!==1&&r>=need)}   // Reliable: la tripulación repite 1s para impactar
  if(!hit&&ba){S.emit({e:'rerollFail',why:'Flecha Negra: Impactar'},'doc10-p49');r=S.rng.d6();hit=r===6||(r!==1&&r>=need)}
  if(!hit&&walls(S,e)&&/Ballista/i.test(e.name)){S.emit({e:'rerollFail',why:'Break the Walls: Impactar'},'doc15-break-the-walls');r=S.rng.d6();hit=r===6||(r!==1&&r>=need)}
  if(!hit&&vet&&S.scenarioHooks&&S.scenarioHooks.rerollOne&&S.scenarioHooks.rerollOne(S,vet)){r=S.rng.d6();hit=r===6||(r!==1&&r>=need)}   // Girion [doc10-p135]
  if(!hit&&vet){const sp=H.mightBoost(S,vet,'impactar',need-r);if(sp)hit=true}
  if(e.catapult&&r===1&&H.isEngaged(S,e)){S.emit({e:'catapultMalfunction',id:e.id},'doc10-p100');H.inflictWound(S,e,'Catapult',e)}   // un 1 al impactar trabado: la Catapulta falla y el Troll sufre una herida
  e.fired=true;S.emit({e:'siegeRoll',id:e.id,target:t.id,need,dice:r,hit},'01-p115');
  if(!hit)return{ok:true,hit:false};
  let v=t;const initial=t;
  if(!isSiegeTarget(t)&&!ba){let q=S.rng.d6();S.emit({e:'siegeScatter',dice:q},'01-p116');
    if(troll&&q!==3&&q!==4&&S.decide('trollScatter',{engine:e,roll:q,S},[false,true])){q=S.rng.d6();S.emit({e:'siegeScatter',dice:q,reroll:true,why:'Troll'},'01-p120')}
    if(walls(S,e)&&/Ballista/i.test(e.name)&&S.decide('breakWallsScatter',{engine:e,roll:q,S},[false,true])){q=S.rng.d6();S.emit({e:'siegeScatter',dice:q,reroll:true},'doc15-break-the-walls')}
    if(q===1){const c=wideOf(S,e,t);const pick=c.length?S.decide('scatterWide',{side:t.side,engine:e,target:t,S},[null,...c]):null;if(!pick)return{ok:true,hit:true,miss:true};v=pick}
    else if(q<=5){const c=slightOf(S,e,t);const pick=c.length?S.decide('scatterSlight',{side:t.side,engine:e,target:t,S},[t,...c]):t;v=pick||t}}
  if(!sg(e).volley&&!isSiegeTarget(v)){for(const n of H.modelsInWay(S,e,v)){let q=S.rng.d6();if(ba&&q<T.INTHEWAY.model){S.emit({e:'rerollFail',why:'Flecha Negra: En medio'},'doc10-p49');q=S.rng.d6()}S.emit({e:'inTheWay',id:n.id,dice:q,pass:q>=T.INTHEWAY.model},'01-p38');if(q<T.INTHEWAY.model){v=n;break}}}
  if(v.warBeast){const how=(v.warBeast.crew||[]).filter(c=>c.alive);if(how.length){const q=S.rng.d6();S.emit({e:'inTheWay',id:v.id,dice:q,pass:q>=T.INTHEWAY.model,howdah:true},'06-p44');if(q<T.INTHEWAY.model)v=how[0]}}   // [06-p44] el Howdah estorba: el disparo viene de arriba
  const by=vet||null;
  if(isSiegeTarget(v)){const wc={by,victim:v,rr1:!!sg(e).flaming};let ok=H.rollToWound(S,sg(e).str,v.P.D,wc);   // Munición Incendiaria: repite 1s [01-p120]
    if(!ok&&sg(e).wallbreaker){S.emit({e:'wallbreaker',id:e.id},'01-p116');ok=H.rollToWound(S,sg(e).str,v.P.D,wc)}   // Rompemuros: dos dados, el mejor
    if(ok)H.inflictWound(S,v,'asedio',e)}
  else{battlefieldHit(S,e,v,by);if(sg(e).piercing&&v.alive&&!v.siege&&v.P.S<=5)piercingThrow(S,e,v)}   // en un combate solo cae el modelo golpeado directamente [06-p45]   // en un combate solo cae el modelo golpeado directamente [06-p45]
  if(sg(e).whirl){S.whirl=S.whirl||[];S.whirl.push({a:{x:e.pos.x,y:e.pos.y},b:{x:initial.pos.x,y:initial.pos.y}});S.emit({e:'whirlMarker',id:e.id,at:initial.id},'doc10-p31')}   // marcador bajo el blanco; línea desde el centro de la Ballista
  if(areaOf(e))areaOf(e)(S,e,v,{apply:true,H});
  return{ok:true,hit:true,victim:v,initial}}
// Disparo Perforante (Ballistas) [doc15-p183][02-p109]: Fuerza ≤5 queda Tumbado y sale lanzado D6" en línea recta alejándose; cada modelo atravesado cae Tumbado y sufre un impacto F6; un obstáculo o modelo de Fuerza 6+ lo detiene (Tumbado) y sufre un impacto F6 si tiene Defensa
function piercingThrow(S,e,v){const dx=v.pos.x-e.pos.x,dy=v.pos.y-e.pos.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;let d=S.rng.d6();S.emit({e:'piercingThrow',id:v.id,dist:d},'doc15-p183');H.knockProne(S,v);
  const others=S.models.filter(n=>n.alive&&n!==v&&n!==e&&!n.siege&&!n.charge).map(n=>{const rx=n.pos.x-v.pos.x,ry=n.pos.y-v.pos.y,t=rx*ux+ry*uy,perp=Math.abs(rx*uy-ry*ux);return{n,t,perp}}).filter(o=>o.t>0&&o.perp<o.n.r+v.r).sort((a,b)=>a.t-b.t);
  let moved=d;for(const o of others){if(o.t-o.n.r-v.r>d)break;
    if(o.n.P.S>=6||o.n.siege){moved=Math.max(0,o.t-o.n.r-v.r);if(o.n.P.D>0)H.hit3(S,o.n,6);break}
    H.knockProne(S,o.n);H.hit3(S,o.n,6)}
  for(const f of (S.terrain||[]))if(f.type==='obstacle'&&f.a&&H.segSegHit(v.pos,{x:v.pos.x+ux*moved,y:v.pos.y+uy*moved},f.a,f.b)){moved=Math.max(0,moved-1);break}
  if(v.alive)v.pos={x:v.pos.x+ux*moved,y:v.pos.y+uy*moved}}
// Ráfaga (Gondor Avenger Bolt Thrower) [doc15-p49]: D6 disparos (Recarga Rápida: dos D6, el mejor); cada uno un disparo normal sin dispersión ni muerte directa ni Tumbado
function rapidFire(S,e,t,need,vet){let n=S.rng.d6();if(sg(e).swift){const m=S.rng.d6();S.emit({e:'swiftReload',id:e.id,dice:[n,m]},'01-p120');n=Math.max(n,m)}
  S.emit({e:'rapidBolts',id:e.id,shots:n},'doc15-p49');e.fired=true;let tg=t,any=false;
  for(let i=0;i<n;i++){if(!tg||!tg.alive){const c=S.models.filter(x=>x.alive&&x.side!==e.side&&G.gap(e,x)<=(sg(e).range||24)+1e-9&&crewSees(S,e,x));if(!c.length)break;tg=S.decide('siegeTarget',{engine:e,S},c)}
    else if(i>0){const c=S.models.filter(x=>x.alive&&x.side!==e.side&&G.gap(e,x)<=(sg(e).range||24)+1e-9&&crewSees(S,e,x)&&!(e.side==='good'&&H.engagedWith(S,x).length));if(c.length>1)tg=S.decide('siegeTarget',{engine:e,S},[tg,...c.filter(x=>x!==tg)])}
    let r=S.rng.d6(),hit=r===6||(r!==1&&r>=need);if(!hit&&vet){const sp=H.mightBoost(S,vet,'impactar',need-r);if(sp)hit=true}
    S.emit({e:'siegeRoll',id:e.id,target:tg.id,need,dice:r,hit,rapid:true},'doc15-p49');if(!hit)continue;
    let v=tg;if(e.side==='good'&&H.modelsInWay(S,e,v).some(x=>x.side==='good'))continue;
    let blocked=false;for(const w of H.modelsInWay(S,e,v)){const q=S.rng.d6();S.emit({e:'inTheWay',id:w.id,dice:q,pass:q>=T.INTHEWAY.model},'01-p38');if(q<T.INTHEWAY.model){v=w;blocked=true;break}}
    if(H.rollToWound(S,sg(e).str,v.P.D,{by:vet||null,victim:v})){if(!(H.fateSave(S,v)))H.inflictWound(S,v,'asedio',e)};any=true}
  return{ok:true,hit:any}}
// Cabezas cortadas (Mordor War Catapult) [01-p120]: el blanco y todo modelo a 2" sufren un impacto F3 (solo una Herida, sin Tumbar); el enemigo herido pasa Valor o es retirado
function severedHeads(S,e,t,need,vet){let r=S.rng.d6();let hit=r===6||(r!==1&&r>=need);if(!hit&&vet){const sp=H.mightBoost(S,vet,'impactar',need-r);if(sp)hit=true}
  e.fired=true;S.emit({e:'siegeRoll',id:e.id,target:t.id,need,dice:r,hit,heads:true},'01-p120');if(!hit)return{ok:true,hit:false};
  const list=S.models.filter(x=>x.alive&&!x.siege&&!x.charge&&(x===t||G.gap(x,t)<=2+1e-9));
  for(const x of list){if(!x.alive)continue;if(H.rollToWound(S,3,x.P.D,{victim:x})){H.inflictWound(S,x,'cabezas cortadas',e)}
    if(x.alive&&x.side!==e.side&&!H.courageTest(S,x,'cabezas cortadas'))H.removeModel(S,x,'cabezas cortadas')}
  return{ok:true,hit:true,victim:t,initial:t}}
// The Old Twirly Whirlies [doc10-p31]: líneas de la Ballista de Iron Hills hasta el fin del turno. Devuelve 'near' (a ≤3" de la línea o cruzándola)
const whirlNear=(S,a,b,tgt)=>(S.whirl||[]).some(l=>(G.distSeg(tgt.pos,l.a,l.b)-tgt.r<=3+1e-9)||H.segSegHit(a,b,l.a,l.b));
// Heridas a la propia máquina o carga [01-p118]
function wound(S,m,by,why){
  if(m.siege){if(m.siege.disabled)return;m.siege.hp--;m.everWounded=true;if(m.siege.hp<=0){m.siege.disabled=true;m.alive=false;/* FAQ p.117: a 0 Heridas se retira el modelo de la Máquina; la tripulación actúa con normalidad */S.emit({e:'siegeDisabled',id:m.id},'01-p118')}return}
  if(m.charge){if(m.charge.gone)return;m.wounds--;const thr=(by&&by.charge)?4:6;const r=S.rng.d6();S.emit({e:'chargeHit',id:m.id,dice:r,need:thr},'01-p119');
    if(r>=thr&&!m.charge.det){detonate(S,m);return}
    if(m.wounds<=0){m.alive=false;m.charge.gone=true;S.emit({e:'chargeShattered',id:m.id},'01-p119')}}}
// ---- Cargas de demolición ----
function mkCharge(S,id,side,army,pos,r){const m=H.mkModel(id,side,'Carga de demolición',{Mv:0,F:0,S:0,D:7,A:0,W:3,C:0,I:0,M:0,Sh:7,Fa:0},pos.x,pos.y,{});m.r=r||1;m.charge={army,dud:0,det:false};m.wounds=3;m.inert=true;S.models.push(m);return m}
function place(S,m,pos){for(const n of S.models){if(!n.alive||n===m)continue;if(G.dist(pos,n.pos)<m.r+n.r-1e-9)return false}m.pos={x:pos.x,y:pos.y};return true}   // [06-p46] no se solapa con otro modelo
function detonate(S,c){if(c.charge.det)return;const bonus=(S.scenarioHooks&&S.scenarioHooks.detonationBonus&&S.scenarioHooks.detonationBonus(S,c))||0;let r=Math.min(6,S.rng.d6()+c.charge.dud+bonus);
  if(walls(S,c)){const r2=Math.min(6,S.rng.d6()+c.charge.dud+bonus);const pick=S.decide('breakWallsCharge',{charge:c,rolls:[r,r2],S},[r,r2]);S.emit({e:'breakWallsDemolition',rolls:[r,r2],pick},'doc15-break-the-walls');r=pick}S.emit({e:'detonation',id:c.id,dice:r},'01-p119');
  if(r<=1){c.charge.dud++;return}
  const n=r>=6?S.rng.d6()+S.rng.d6():S.rng.d6();explode(S,c,n)}
function explode(S,c,n){c.charge.det=true;c.alive=false;c.charge.gone=true;if(S.scenarioHooks&&S.scenarioHooks.onDetonate)S.scenarioHooks.onDetonate(S,c);S.emit({e:'explosion',id:c.id,wounds:n},'01-p119');
  // [06-p46] un solo dado: todos a menos de 2" (medido desde el borde de la carga) sufren esas Heridas; el Destino se tira por cada Herida
  const hit=S.models.filter(x=>x.alive&&x!==c&&G.dist(c.pos,x.pos)-c.r-x.r<=2+1e-9);
  for(const x of hit){if(!x.alive)continue;
    if(x.charge){for(let i=0;i<n&&x.alive&&!x.charge.det;i++)wound(S,x,c);continue}
    for(let i=0;i<n&&x.alive;i++){if(x.cav&&x.mount){H.hurt(S,x,'mount','explosión',c)}H.inflictWound(S,x,'explosión',c)}}}
// Inicio de la Fase de Lucha [01-p119]: antorcha o Detonación Desesperada
function startFight(S){
  for(const c of S.models.filter(x=>x.alive&&x.charge&&!x.charge.det)){
    const foes=S.models.filter(x=>x.alive&&x!==c&&x.side!==c.side&&!x.charge&&G.gap(c,x)<=2+1e-9);
    if(!(foes.length>=2||foes.some(x=>x.siege)))continue;   // FAQ p.118: solo se intenta detonar si la explosión afectaría a ≥2 modelos enemigos o a una Máquina de asedio enemiga
    const near=S.models.filter(x=>x.alive&&x.side===c.side&&!x.charge&&!x.siege&&G.gap(c,x)<=0.05&&!H.isEngaged(S,x));
    const brand=near.filter(x=>x.brand);
    for(const b of brand){if(!c.alive||c.charge.det)break;if(!S.decide('detonate',{charge:c,model:b,S},[true,false]))continue;if(H.courageTest(S,b,'detonar carga',0,true))detonate(S,c);break}
    if(!c.alive||c.charge.det)continue;
    const des=near.filter(x=>!x.brand&&(x.army===c.charge.army||!c.charge.army));let six=false;
    for(const d of des){if(!S.decide('detonate',{charge:c,model:d,S,desperate:true},[true,false]))continue;if(!H.courageTest(S,d,'detonación desesperada',0,true))continue;if(S.rng.d6()===6)six=true}
    if(six)detonate(S,c)}}
// ---- Mover la máquina [01-p114] ----
function moveEngine(S,e,ang){
  const movers=S.models.filter(x=>x.alive&&x.side===e.side&&!x.siege&&!x.charge&&x.sgStart&&x.sgStart.has(e.id)&&G.gap(x,e)<=0.05&&!H.isEngaged(S,x)&&!x.prone&&!x.transfixed&&!x.paralysed&&x.moved<=1e-9);
  const cnt=movers.reduce((a,x)=>a+(x.monster?3:1),0);if(cnt<2||e.siege.disabled)return 0;
  const slow=Math.min(...movers.map(x=>x.P.Mv));const allow=cnt>=3?slow:slow/2;
  const ux=Math.cos(ang),uy=Math.sin(ang);let used=0;const st=0.05;
  const W=(S.board&&S.board.w)||48,Hh=(S.board&&S.board.h)||48;
  while(used+st<=allow+1e-9){const nx=e.pos.x+ux*st,ny=e.pos.y+uy*st;
    if(nx-e.r<0||ny-e.r<0||nx+e.r>W||ny+e.r>Hh)break;
    if(S.models.some(n=>n.alive&&n!==e&&!movers.includes(n)&&!crewOf(S,e).includes(n)&&G.dist({x:nx,y:ny},n.pos)<e.r+n.r-1e-6))break;
    if((S.terrain||[]).some(f=>(f.type==='difficult'&&f.c&&G.featHit(f,nx,ny,e.r))||(f.type==='obstacle'&&f.a&&H.segSegHit({x:e.pos.x,y:e.pos.y},{x:nx,y:ny},f.a,f.b))))break;   // no atraviesa terreno difícil ni barreras
    e.pos={x:nx,y:ny};used+=st;for(const x of movers)x.pos={x:x.pos.x+ux*st,y:x.pos.y+uy*st}}
  for(const x of movers)x.moved=used;e.sgMoved=used>0;if(used>0)S.emit({e:'siegeMove',id:e.id,dist:used},'01-p114');return used}
// Inicio de turno: contactos para inutilizar y quién empezó la Fase en contacto
function turnStart(S){for(const m of S.models){if(!m.alive)continue;m.sgStart=new Set(S.models.filter(e=>e.alive&&(e.siege||e.charge)&&G.gap(m,e)<=0.05).map(e=>e.id));
    if(m.siege){m.sgMoved=false;m.sgTouch=new Set(S.models.filter(x=>x.alive&&x.side!==m.side&&G.gap(x,m)<=0.05).map(x=>x.id))}}}
// Fase Final: un enemigo que estuvo en contacto toda la ronda sin hacer nada la inutiliza [01-p118]/[01-p119]
function endTurn(S){S.whirl=[];for(const e of S.models){if(!e.alive)continue;
    const idle=x=>x.alive&&x.side!==e.side&&!x.siege&&!x.charge&&x.moved<=1e-9&&!x.fired&&!x.shotDone&&!x.fought&&!x.castThisTurn&&G.gap(x,e)<=0.05&&!H.isEngaged(S,x);
    if(e.siege&&!e.siege.disabled&&e.sgTouch&&[...e.sgTouch].some(id=>{const x=S.models.find(y=>y.id===id);return x&&idle(x)})){e.siege.disabled=true;S.emit({e:'siegeDisabled',id:e.id,by:'contacto'},'01-p118')}
    if(e.charge&&!e.charge.det&&S.models.some(x=>x.sgStart&&x.sgStart.has(e.id)&&idle(x))){e.alive=false;e.charge.gone=true;S.emit({e:'chargeShattered',id:e.id,by:'contacto'},'01-p119')}}   // el enemigo que pasa la Fase de Lucha en contacto la desactiva
}
// Catapult Troll [doc10-p100]: Area Effect — si la Catapulta impacta a un blanco de Campo de Batalla, todo modelo de talla Hombre (o menor) a 2" cae Tumbado, la Caballería a 2" hace una prueba de Jinete Lanzado y cualquier modelo a 2" sufre un impacto de Fuerza 6.
function catapultArea(S,e,v,o,hitS){const near=S.models.filter(x=>x.alive&&x!==v&&x!==e&&!x.siege&&!x.charge&&G.gap(x,v)<=2+1e-9);
  if(isSiegeTarget(v))return[];
  if(o&&o.apply){const list=near.slice();
    for(const x of list){if(!x.alive)continue;const big=x.warBeast||(x.kw||[]).includes('Monster');
      if(!big&&!x.cav)H.knockProne(S,x);   // talla Hombre o menor: Tumbado
      if(x.cav&&H.thrownRider)H.thrownRider(S,x)}   // Caballería: prueba de Jinete Lanzado
    for(const x of list){if(x.alive)H.hit3(S,x,hitS||6)}}   // impacto F6 (F4 Ballista de Iron Hills) a todo modelo a 2"
  return near}
// Windlance [doc10-p49]: alcance 60" (alcance 48" [01-p115] +12" de Superior Construction [01-p120]). Máquina de asedio pequeña (Fuerza 10, Defensa 10, 3 Heridas, Superior Construction); su único tripulante es el Héroe (Bard / Girion), que puede alejarse más de 6" y gastar Poder en Impactar/Herir/Dispersión; Accurate: dispersión 3"
function armWindlance(m,crew){m.siege={large:false,str:10,range:60,hp:3,volley:false,family:'windlance',scatter:3,blackArrow:/Bard/i.test((crew&&crew.name)||'')};m.P.D=10;
  if(crew){crew.siegeOf=m.id;crew.windlanceCrew=true;crew.crewFamily='windlance'}return m}
function armCatapult(m){m.catapult={large:true,str:10,range:96,volley:true,area:catapultArea};return m}
// Raise the Ladders! [02-p183]: la Assault Ballista nomina un punto de las almenas a alcance; tirada de Impactar normal; si impacta, una escala a 6" de la base del muro se mueve al muro y se alza; los portadores la sueltan y uno sube y cuenta como cargando
function ladderTargets(S,e){if(!/Assault Ballista/i.test(e.name||'')||!canFire(S,e))return[];const R=sg(e).range||48,out=[];
  const lads=(S.ladders||[]).filter(l=>l.side===e.side&&!l.raised&&!l.destroyed);if(!lads.length)return out;
  for(const f of S.terrain||[]){if(f.type!=='obstacle'||!/wall|muro|battlement/i.test(f.kind||''))continue;
    const dx=f.b.x-f.a.x,dy=f.b.y-f.a.y,L2=dx*dx+dy*dy||1;let t=((e.pos.x-f.a.x)*dx+(e.pos.y-f.a.y)*dy)/L2;t=Math.max(0,Math.min(1,t));const pt={x:f.a.x+t*dx,y:f.a.y+t*dy};
    if(Math.hypot(pt.x-e.pos.x,pt.y-e.pos.y)>R)continue;
    for(const l of lads){const lp=l.holder&&l.holder.alive?l.holder.pos:l.pos;if(Math.hypot(lp.x-pt.x,lp.y-pt.y)<=6+1e-9)out.push({raiseLadder:true,ladder:l,wall:f,point:pt,id:'ladder-'+l.id,P:{D:8,W:2},pos:pt,side:e.side==='good'?'evil':'good',r:0.5,wounds:2})}}
  return out}
function raiseLadderShot(S,e,opt,FT){const need=toHitNeed(S,e),r=S.rng.d6(),hit=r===6||(r!==1&&r>=need);e.fired=true;S.emit({e:'raiseLadders',id:e.id,dice:r,need,hit},'02-p183');if(!hit)return false;
  const l=opt.ladder,carriers=(l.carriers&&l.carriers.length?l.carriers:(l.holder?[l.holder]:[])).filter(c=>c.alive);
  FT.raise(S,l,{x:opt.point.x,y:opt.point.y});l.top={x:opt.point.x,y:opt.point.y};l.wall=opt.wall;l.holder=null;
  for(const c of carriers)c.carrying=null;l.carriers=[];
  const rider=carriers[0];if(rider){rider.pos={x:opt.point.x,y:opt.point.y};rider.charged=true;rider.ladderRide=S.turn;S.emit({e:'ladderRide',id:rider.id},'02-p183')}   // sube de inmediato y cuenta como Carga contra el defensor de lo alto; éste no recibe el beneficio de la barrera ese turno
  return true}
return{ladderTargets,raiseLadderShot,whirlNear,armWindlance,armCatapult,catapultArea,isEng,isCh,canFire,targets,fire,wound,mkCharge,place,detonate,explode,startFight,moveEngine,turnStart,endTurn,operative,crewOf,isSiegeTarget}}
module.exports={install};
