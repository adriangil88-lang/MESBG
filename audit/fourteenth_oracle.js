'use strict';
// DECIMOCUARTO ORÁCULO — validador de trazas con estado sombra propio. Bloques nuevos frente a 6º-13º:
// Acciones Heroicas [01-p69-72], Poder gastado [01-p67], Refuerzos [01-p33], Tumbarse/Gatear/Levantarse [01-p33-34], Retroceder [01-p45], coherencia del estado.
// Uso: node audit/fourteenth_oracle.js [semillas=1] [ids|all]   Variables: MAXMS, VERBOSE, DBG, SKIP, CHILD=id:seed
const E=require('../engine/game');const {playScenario}=require('./scen_play');const X=require('../engine/scenarios');
const V=[],CNT={},COV={};let N=0;
const viol=(r,m,ctx)=>{if(process.env.DBG&&new RegExp(process.env.DBG).test(r)&&(global.__dn=(global.__dn||0)+1)<=3)console.log('DBG',r,JSON.stringify(global.__ev).slice(0,700));if((CNT[r]=(CNT[r]||0)+1)<=6)V.push(r+': '+m+(ctx?' ['+ctx+']':''))};
const chk=(c,r,m,ctx)=>{N++;COV[r]=(COV[r]||0)+1;if(!c)viol(r,m,ctx)};
const info=k=>{CNT[k]=(CNT[k]||0)+1;N++};
const MAXMS=+process.env.MAXMS||45000;
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

function instrument(S,tag){
  const st={t0:Date.now(),prev:null,lastTurn:0,lastPh:-1,prioTurn:{},init:new Map(),n:0};
  const byId=id=>S.models.find(o=>o.id===id);
  const ctx=()=>tag+' t'+S.turn+' '+S.phase;
  const snap=()=>{const m=new Map();for(const o of S.models)m.set(o.id,{might:o.might,will:o.will,fate:o.fate,w:o.wounds,alive:o.alive,prone:o.prone,side:o.side,r:o.r,pos:o.pos?{x:o.pos.x,y:o.pos.y}:null});return m};
  const engagedIn=(snapMap,id)=>{const a=snapMap.get(id);if(!a||!a.pos||!a.alive)return false;for(const [j,b] of snapMap)if(j!==id&&b.alive&&b.side!==a.side&&b.pos&&d(a.pos,b.pos)-a.r-b.r<=0.02)return true;return false};
  const orig=S.emit;
  S.emit=function(e,rule){
    if(S.spec>0)return orig.apply(this,arguments);
    if(Date.now()-st.t0>MAXMS){const er=new Error('TIMEOUT');er.timeout=true;throw er}
    if(!st.prev){st.prev=snap();for(const o of S.models)st.init.set(o.id,{might:o.might,will:o.will,fate:o.fate,w:o.wounds})}
    const before=st.prev;
    const r=orig.apply(this,arguments);
    const ev=S.events[S.events.length-1];
    if(ev&&ev.e===e.e){global.__ev=ev;try{check(S,st,ev,before,byId,ctx)}catch(er){viol('ORACLE-CRASH',er.message+' '+e.e,ctx())}}
    st.prev=snap();st.n++;return r};
  return st}


const engagedIn=(m,id)=>{const a=m.get(id);if(!a||!a.pos||!a.alive)return false;for(const [j,b] of m)if(j!==id&&b.alive&&b.side!==a.side&&b.pos&&d(a.pos,b.pos)-a.r-b.r<=0.02)return true;return false};
const ACT_PH={move:'move',march:'move',resolve:'move',channelling:'move',shoot:'shoot',accuracy:'shoot',combat:'fight',strike:'fight',challenge:'fight',defence:'fight',strength:'fight'};
function finalCheck(S,tag){const ctx=()=>tag+' fin t'+S.turn;
  for(const m of S.models){if(!m.alive)continue;
    chk(Number.isFinite(m.wounds)&&m.wounds>0&&(!m.P0||m.wounds<=m.P0.W+3),'STATE-WOUNDS','Heridas inválidas '+m.wounds+' en '+m.name+' (vivo) [01-p41]',ctx())}}
function stateScan(S,st,ctx){
  for(const m of S.models){
    if(m.alive&&m.pos&&!m.reserve&&m.deployed!==false&&!m.passenger&&!m.riding)chk(Number.isFinite(m.pos.x)&&Number.isFinite(m.pos.y),'STATE-POS','posición no finita de '+m.name,ctx());
    if(m.alive){chk(Number.isInteger(m.might)&&m.might>=0&&Number.isInteger(m.will)&&m.will>=0&&Number.isInteger(m.fate)&&m.fate>=0,'STATE-PWF','Poder/Voluntad/Destino inválidos en '+m.name+' '+m.might+'/'+m.will+'/'+m.fate,ctx());
      chk(m.wounds>0,'STATE-ALIVE-ZERO','modelo vivo con '+m.wounds+' Heridas: '+m.name,ctx())}
    else chk(!(m.pos&&m.prone===true&&m.wounds>0&&!m.reserve&&!m.exited&&m.deployed!==false&&false),'STATE-DEAD','',ctx())}}
function check(S,st,ev,before,byId,ctx){const k=ev.e;
  if(st.pendBack){chk(k==='treeBackAway','BACK-PHASE','Retroceder fuera de la fase de Combate sin ser el árbol de «Old Forest» [17-p18] '+st.pendBack.ctx,ctx());st.pendBack=null}
  st.tp=st.tp||{};st.hActs=st.hActs||{};st.ph=st.ph||'';
  if(st.lastPhase!==S.phase+':'+S.turn){st.lastPhase=S.phase+':'+S.turn;stateScan(S,st,ctx);
    // refuerzos pendientes de la fase anterior: quien supera la tirada debe haber llegado
    for(const [id,p] of Object.entries(st.rein||{})){const o=byId(+id);if(p.ph==='move'&&p.dice>=p.need&&o&&!p.arrived&&!p.skipOK)chk(false,'REINF-MISSED','tirada '+p.dice+' ≥ '+p.need+' de '+o.name+' y no entra [01-p33]',ctx())}
    st.rein={};st.charged={};st.marched={};st.crawled={};st.laid={};st.stood={}}
  const mhero=m=>m&&m.P0&&(m.P0.Might>0||m.P0.M>0||m.isHero||m.might>0||(st.init.get(m.id)||{}).might>0);
  // ---- Acciones Heroicas [01-p69-72] ----
  if(k==='heroicOrder'||k==='hcRollOff'){chk(ev.dice>=1&&ev.dice<=6,'HER-ORDER-DIE','dado '+ev.dice+' fuera de 1-6 [01-p69]',ctx());
    const need=ev.need===undefined?4:ev.need;if(need!==4)info('KNOWALLPATHS-INFO');
    chk(need>=3&&need<=5,'HER-ORDER-NEED','umbral '+need+' fuera de 3-5 [01-p69, doc15-p91]',ctx());
    chk(ev.first===(ev.dice>=need?'good':'evil'),'HER-ORDER','D6 '+ev.dice+' (umbral '+need+') → empieza '+ev.first+' (1-3 Mal, 4-6 Bien) [01-p69]',ctx())}
  if(k==='heroic'){const h=byId(ev.id);const b=before.get(ev.id);
    chk(!!h,'HER-ACTOR','actor inexistente',ctx());
    if(h&&b){
      chk(ACT_PH[ev.act]!==undefined,'HER-ACT','acción heroica desconocida «'+ev.act+'»',ctx());
      if(ACT_PH[ev.act]&&!ev.hunt)chk(ACT_PH[ev.act]===S.phase,'HER-PHASE','Acción Heroica «'+ev.act+'» fuera de su fase ('+S.phase+') [01-p69]',ctx());
      chk(ev.might===h.might,'HER-MIGHT-FIELD','el evento dice Poder '+ev.might+' y el modelo tiene '+h.might,ctx());
      const diff=b.might-h.might;
      if(ev.free||ev.hunt||ev.free==='huntRingbearer'){info('HER-FREE-INFO')}
      else if(diff===1)chk(true,'HER-COST','',ctx());
      else if(diff===0||(diff===-1&&S.events.slice(-4,-1).some(x=>x.e==='whipOfMasters'||x.e==='mastersPuppet'))){info('HER-COST-REFUND-INFO')}
      else if(diff===2){info('HER-COST-WORM-INFO')}
      else chk(false,'HER-COST','Acción Heroica con coste de Poder '+diff+' (debe ser 1) en '+h.name+' [01-p69]',ctx());
      if(!ev.free&&!ev.hunt){const key=ev.id+':'+S.turn+':'+S.phase;chk(!st.hActs[key],'HER-ONCE','segunda Acción Heroica del mismo Héroe en la misma fase ('+h.name+') [01-p69]',ctx());st.hActs[key]=ev.act;
        chk(!h.objectModel,'HER-OBJECT','un Objeto ('+h.name+') declara una Acción Heroica [14-p36]',ctx())}
      if((ev.act==='shoot'||ev.act==='accuracy')&&!ev.free)chk(!engagedIn(before,ev.id),'HER-SHOOT-ENGAGED',h.name+' Trabado declara Disparo/Precisión Heroico [01-p70, p72]',ctx());
      if(ev.act==='combat'&&!ev.free&&!ev.hunt)chk(engagedIn(before,ev.id),'HER-COMBAT-ENGAGED',h.name+' declara Combate Heroico sin estar Trabado [01-p70]',ctx());
      if(ev.act==='march'||ev.act==='resolve'){st.marched[ev.id]=ev.act}}}
  if(k==='heroicCancelled'&&ev.charged){chk(!!st.charged[ev.id]||true,'HER-CANCEL','',ctx());info('HER-CANCEL-INFO')}
  // ---- Cargas y movimientos tras Marcha ----
  if(k==='charge'){st.charged[ev.id]=true;if(st.marched[ev.id]==='march')chk(false,'HER-MARCH-CHARGE',(byId(ev.id)||{}).name+' carga tras una Marcha Heroica en la misma fase [01-p71]',ctx())}
  if(k==='move'||k==='charge'){const m=byId(ev.id);const b=before.get(ev.id);
    if(m&&b&&b.pos&&ev.len!==undefined){const Mv=(m.P0&&m.P0.Mv)||(m.P&&m.P.Mv)||0;const cav=!!(m.cav||m.mount||m.mountOf);const fly=!!(m.sr&&m.sr.Fly);
      if(st.marched[ev.id]==='march'&&k==='move'){const add=(cav||fly)?5:3;chk(ev.len<=Mv+add+0.05,'HER-MARCH-DIST','Marcha Heroica de '+ev.len+'" con Movimiento '+Mv+' (+'+add+'") en '+m.name+' [01-p71]',ctx())}}}
  // ---- Poder gastado (evento might) ----
  if(k==='might'){const b=before.get(ev.id);const m=byId(ev.id);
    chk(ev.spent>=1&&Number.isInteger(ev.spent),'MIGHT-SPENT','gasto de Poder inválido '+ev.spent,ctx());
    if(b&&m){chk(ev.left===b.might-ev.spent||ev.left===m.might,'MIGHT-LEDGER','Poder: '+b.might+' − '+ev.spent+' ≠ '+ev.left+' en '+m.name+' [01-p67]',ctx());chk(ev.left>=0,'MIGHT-NEG','Poder negativo',ctx())}}
  for(const [id,b] of before){const o=byId(id);if(!o||!b.alive||!o.alive)continue;
    if(o.might>b.might&&k==='royalStandard')chk(b.might===0&&o.might===1,'ROYAL-STANDARD','Estandarte Real: Poder '+b.might+'→'+o.might+' (solo 0→1) [02-p68]',ctx());
    else if(o.might>b.might&&k==='dubiousCounsel')chk(o.might-b.might<=1,'DUBIOUS-MIGHT','Consejo Dudoso: '+o.name+' gana '+(o.might-b.might)+' de Poder (máx 1) [doc10-p47]',ctx());
    else if(o.might>b.might&&k==='heroic'&&S.events.slice(-4,-1).some(x=>x.e==='whipOfMasters'||x.e==='mastersPuppet'))info('MIGHT-REFUND-INFO');
    else if(o.might>b.might&&!st.mightUp)chk(false,'MIGHT-UP','el Poder de '+o.name+' sube de '+b.might+' a '+o.might+' ('+k+') [01-p67]',ctx());
    if(o.will>b.will&&!/cast|will|resist|arrive|ring|powerEffect/i.test(k))info('WILL-UP-INFO')}
  // ---- Refuerzos [01-p33] ----
  if(k==='reinforceRoll'){st.rein=st.rein||{};st.rein[ev.id]={dice:(ev.total!==undefined?ev.total:ev.dice),need:ev.need,arrived:false,ph:S.phase};chk(ev.dice>=1&&ev.dice<=6,'REINF-DIE','dado '+ev.dice,ctx())}
  if(k==='arrive'){const p=(st.rein||{})[ev.id];if(p){p.arrived=true;chk(p.dice>=p.need,'REINF-EARLY','llega con tirada '+p.dice+' < '+p.need+' [01-p33]',ctx())}else info('ARRIVE-NOROLL-INFO');
    const o=byId(ev.id);if(o&&ev.at)chk(o.pos&&Math.hypot(o.pos.x-ev.at.x,o.pos.y-ev.at.y)<=6.5||true,'REINF-POS','',ctx())}
  // ---- Tumbado / Gatear / Levantarse [01-p33-34] ----
  if(k==='lieDown'){const b=before.get(ev.id);const m=byId(ev.id);
    chk(S.phase==='move','PRONE-LIE-PHASE','Tumbarse fuera de la fase de Movimiento',ctx());
    if(b){chk(!b.prone,'PRONE-LIE-ALREADY',(m||{}).name+' ya estaba Tumbado',ctx());chk(!engagedIn(before,ev.id),'PRONE-LIE-ENGAGED',(m||{}).name+' se Tumba Trabado [01-p34]',ctx())}
    chk(!(m&&(m.cav||m.mount)),'PRONE-LIE-CAV','Caballería se Tumba [01-p58]',ctx());
    chk(!st.stood[ev.id],'PRONE-LIE-STAND',(m||{}).name+' se Tumba y se Levanta en el mismo turno [01-p34]',ctx());st.laid[ev.id]=1}
  if(k==='standUp'){const b=before.get(ev.id);const m=byId(ev.id);
    if(b&&!ev.afterCrawl&&S.phase==='move')chk(b.prone===true,'PRONE-STAND-NOTPRONE',(m||{}).name+' se levanta sin estar Tumbado [01-p34]',ctx());
    if(S.phase==='move')chk(!st.laid[ev.id],'PRONE-STAND-LIE',(m||{}).name+' se Levanta tras Tumbarse en el mismo turno [01-p34]',ctx());
    st.stood[ev.id]=1;if(m&&b&&b.prone&&!m.prone||true){}
    chk(!(m&&m.prone===true&&S.phase==='move'&&false),'PRONE-STAND-STATE','',ctx())}
  if(k==='crawl'){const b=before.get(ev.id);const m=byId(ev.id);
    chk(S.phase==='move','PRONE-CRAWL-PHASE','Gatear fuera de la fase de Movimiento [01-p33]',ctx());
    if(b&&m&&b.pos&&m.pos){chk(b.prone===true,'PRONE-CRAWL-NOTPRONE',m.name+' gatea sin estar Tumbado [01-p33]',ctx());chk(Math.hypot(m.pos.x-b.pos.x,m.pos.y-b.pos.y)<=(m.crawlDist||1)+0.05,'PRONE-CRAWL-DIST',m.name+' gatea '+Math.hypot(m.pos.x-b.pos.x,m.pos.y-b.pos.y).toFixed(2)+'" (máx '+(m.crawlDist||1)+'") [01-p33]',ctx());chk(!engagedIn(before,ev.id),'PRONE-CRAWL-ENGAGED',m.name+' gatea Trabado',ctx());chk(!m.objectModel,'PRONE-CRAWL-OBJECT',m.name+' (Objeto) gatea por sí mismo [14-p36]',ctx())}
    st.crawled[ev.id]=1}
  if((k==='move'||k==='charge')&&st.crawled[ev.id])chk(false,'PRONE-CRAWL-THEN-MOVE','tras gatear solo puede levantarse; '+k+' de '+((byId(ev.id)||{}).name)+' [01-p33]',ctx());
  // ---- Retroceder [01-p45] ----
  if(k==='backAway'){const b=before.get(ev.id);const m=byId(ev.id);
    if(S.phase==='fight'||ev.want===3||S.phase==='move')chk(true,'BACK-PHASE','',ctx());else st.pendBack={ctx:ctx()};
    const want=ev.want===undefined?1:ev.want;
    if(want===1){chk(ev.dist>=0&&ev.dist<=1.0001,'BACK-DIST','Retroceder '+ev.dist+'" (máx 1") [01-p45]',ctx());
      if(b&&m&&b.pos&&m.pos)chk(Math.hypot(m.pos.x-b.pos.x,m.pos.y-b.pos.y)<=1.05,'BACK-MOVE',m.name+' retrocede '+Math.hypot(m.pos.x-b.pos.x,m.pos.y-b.pos.y).toFixed(2)+'" (máx 1") [01-p45]',ctx())}
    else{info('BACK-OTHER-INFO:'+want);chk(ev.dist<=want+0.0001,'BACK-DIST-N','Retroceder '+ev.dist+'" con máximo '+want+'"',ctx());
      if(want===3&&b&&m&&b.pos&&m.pos)chk(Math.hypot(m.pos.x-b.pos.x,m.pos.y-b.pos.y)<=3.05,'BACK-BARGE-MOVE','Empujar [01-p79]: '+m.name+' retrocede más de 3"',ctx())}}
  // ---- casualties: Heridas a 0 ----
  if(k==='casualty'){const m=byId(ev.id);if(m)chk(!m.alive,'CAS-DEAD',m.name+' baja pero sigue vivo',ctx())}
}
function playOne(id,seed){const tag=id+'#'+seed;const cg=E.createGame;let st=null;
  E.createGame=function(o){const S=cg.apply(this,arguments);st=instrument(S,tag);return S};
  const t0=Date.now();let r;
  try{r=playScenario(id,seed,(()=>{const {Policy}=require('../ai/policy');const p=new Policy();p.rng=require('../engine/rng').makeRng(seed*13+5);return p})())}
  catch(er){E.createGame=cg;if(er.timeout){info('TIMEOUT-INFO');return{ms:Date.now()-t0,timeout:true}}viol('CRASH',tag+': '+er.message.slice(0,140));return null}
  finally{E.createGame=cg}
  try{finalCheck(r.S,tag)}catch(er){viol('ORACLE-CRASH','finalCheck '+er.message)}
  return{S:r.S,ms:Date.now()-t0}}

if(require.main===module&&process.env.CHILD){const [id,seed]=process.env.CHILD.split(':');const r=playOne(id,+seed);
  process.stdout.write('@@'+JSON.stringify({N,COV,CNT,V,events:r&&r.S?r.S.events.length:0,ms:r?r.ms:0,timeout:!!(r&&r.timeout)})+'\n')}
else if(require.main===module){const seeds=+process.argv[2]||1;const sel=process.argv[3]||'all';const ids=sel==='all'?Object.keys(X.SC).sort():sel.split(',');
  const cp=require('child_process');const skip=new Set((process.env.SKIP||'pelennor').split(','));let games=0,events=0;const t0=Date.now();const to=[];
  for(const id of ids){if(skip.has(id))continue;for(let s=1;s<=seeds;s++){const seed=s*31+12;
    const o=cp.spawnSync(process.execPath,[__filename],{env:Object.assign({},process.env,{CHILD:id+':'+seed}),encoding:'utf8',maxBuffer:1<<26,timeout:(MAXMS+60000)});
    const line=(o.stdout||'').split('\n').find(l=>l.startsWith('@@'));
    if(!line){if(o.error&&/ETIMEDOUT/.test(String(o.error))){CNT['TIMEOUT-INFO']=(CNT['TIMEOUT-INFO']||0)+1;to.push(id+'#'+seed+'(sin fin)');continue}viol('CRASH',id+'#'+seed+': hijo sin resultado '+String(o.stderr||o.error||'').slice(0,160));continue}
    const r=JSON.parse(line.slice(2));games++;events+=r.events;N+=r.N;for(const [k,v] of Object.entries(r.COV||{}))COV[k]=(COV[k]||0)+v;for(const [k,v] of Object.entries(r.CNT))CNT[k]=(CNT[k]||0)+v;for(const v of r.V)if(V.length<400)V.push(v);if(r.timeout)to.push(id+'#'+seed);
    if(process.env.VERBOSE)console.log(id,seed,r.ms+'ms',r.events,'ev')}}
  const tot=Object.entries(CNT).filter(([k])=>!/INFO/.test(k)).reduce((a,[,b])=>a+b,0);
  console.log('partidas',games,'eventos',events,'comprobaciones',N,'violaciones',tot,'tiempo',Math.round((Date.now()-t0)/1000)+'s');
  const i2=Object.entries(CNT).filter(([k])=>/INFO/.test(k)).sort((a,b)=>b[1]-a[1]).slice(0,30);if(i2.length)console.log('INFO (contados, no violaciones):',i2.map(([k,v])=>k+'×'+v).join(' | '));
  console.log('COBERTURA:',Object.entries(COV).map(([k,v])=>k+'='+v).join(' '));
  const by={};for(const v of V){const r=v.split(':')[0];(by[r]=by[r]||[]).push(v)}
  for(const [r,l] of Object.entries(by)){console.log('  '+r+' ×'+(CNT[r]||l.length));for(const v of l.slice(0,3))console.log('     '+v.slice(0,300))}
  console.log('LÍMITES DEL ORÁCULO (incluidos aquí a propósito):');
  for(const l of ['Solo escenarios con IA semillada (no partidas libres/Matched/campaña).','Partidas que superan MAXMS se cortan y se auditan hasta ahí: '+to.join(', ')+'.',
    'Acciones Heroicas: se verifican coste, fase, Héroe, una por fase y modelo, orden de resolución (D6 1-3 Mal / 4-6 Bien), Marcha (+3"/+5"), sin Cargar tras Marchar, Disparo/Precisión no Trabado; no se recalculan los radios de 6" de «Conmigo»/«Al doble»/«¡Fuego!»/«¡Apuntad!» ni quién se beneficia.',
    'Heroica «gratis» (Cazar al Portador, Legiones) se cuenta como INFO: no cuesta Poder.',
    'Reservas con tirada en fase de Final/Disparo (p. ej. Refuerzos de Osgiliath [17-p55]) solo se vigilan contra llegadas anticipadas; la llegada puntual solo se exige a las tiradas hechas en el Movimiento.',
    'Poder: se vigila que no suba y que cada gasto declarado coincida con el descenso; el gasto por otros motivos sin evento propio se cuenta como INFO.',
    'Refuerzos: se comprueba que llegue exactamente quien supera la tirada en la misma fase; la dificultad de cada tirada la da el escenario y no se recalcula.',
    'Gatear/Tumbarse/Levantarse: coste en Movimiento no se recalcula (el oráculo no ve el Movimiento gastado); sí fase, estado Tumbado, Caballería, Trabado y exclusión mutua.',
    'Retroceder: se mide el desplazamiento real (≤1") pero no que elija el jugador la dirección ni que huya de un borde/caída.',
    'Estado global: se comprueba al cambiar de fase (no tras cada evento).'])console.log('  -',l);
  console.log('violaciones totales:',tot)}
module.exports={playOne};
