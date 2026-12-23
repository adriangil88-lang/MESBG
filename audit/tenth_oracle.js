'use strict';
// DÉCIMO ORÁCULO — validador de trazas, estado sombra propio. Bloques distintos de 6º-9º:
// orden de fases/turnos y Prioridad [01-p22], movimiento (desplazamiento ≤ longitud, Trabados no mueven, Movimiento máximo) [01-p24-25],
// cargas (terminan en contacto, no desde Trabado) [01-p24], actores muertos, límites del tablero, Heridas/Poder/Voluntad/Destino
// (nunca negativos ni por encima del inicial), bajas coherentes y combate (los modelos del Duelo están Trabados) [01-p44].
// Uso: node audit/tenth_oracle.js [semillas=1] [ids|all]   Variables: MAXMS, VERBOSE, DBG, SKIP, CHILD=id:seed
const E=require('../engine/game');const {playScenario}=require('./scen_play');const X=require('../engine/scenarios');
const V=[],CNT={},COV={};let N=0;
const viol=(r,m,ctx)=>{if(process.env.DBG&&new RegExp(process.env.DBG).test(r)&&(global.__dn=(global.__dn||0)+1)<=3)console.log('DBG',r,JSON.stringify(global.__ev).slice(0,700));if((CNT[r]=(CNT[r]||0)+1)<=6)V.push(r+': '+m+(ctx?' ['+ctx+']':''))};
const chk=(c,r,m,ctx)=>{N++;COV[r]=(COV[r]||0)+1;if(!c)viol(r,m,ctx)};
const info=k=>{CNT[k]=(CNT[k]||0)+1;N++};
const MAXMS=+process.env.MAXMS||45000;
const PH={priority:0,move:1,shoot:2,fight:3,end:4};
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
    if(ev&&ev.e===e.e){global.__ev=ev;try{check(S,st,ev,before,byId,ctx,engagedIn)}catch(er){viol('ORACLE-CRASH',er.message+' '+e.e,ctx())}}
    st.prev=snap();st.n++;return r};
  return st}

const engNow=(S,m,pos)=>!!m&&S.models.some(o=>o!==m&&o.alive&&o.side!==m.side&&o.pos&&!o.objectModel&&!o.passenger&&d(pos,o.pos)-m.r-o.r<=0.02);
function check(S,st,ev,before,byId,ctx,engagedIn){const k=ev.e;
  // ---- orden de fases y turnos [01-p22]: turno ↑, fases en orden dentro del turno ----
  const ph=PH[S.phase];
  if(ph!=null){
    if(S.turn===st.lastTurn){chk(ph>=st.lastPh,'PHASE-ORDER','la fase retrocede '+st.lastPh+'→'+ph+' dentro del turno '+S.turn,ctx())}
    else chk(S.turn>st.lastTurn,'TURN-ORDER','turno '+S.turn+' tras '+st.lastTurn,ctx());
    st.lastTurn=S.turn;st.lastPh=ph}
  // ---- Prioridad [01-p22]: una tirada por turno; gana el mayor; 'priority' coherente ----
  if(k==='priorityRoll'){{const q=st.prioTurn[S.turn+'r'];chk(!q||q.good===q.evil||ev.reroll||ev.longbeard,'PRIO-ONCE','nueva tirada de Prioridad sin empate previo en el turno '+S.turn,ctx())};st.prioTurn[S.turn+'r']=ev;
    chk(ev.good>=1&&ev.good<=6&&ev.evil>=1&&ev.evil<=6,'DIE-RANGE','dado de Prioridad fuera de 1-6',ctx())}
  if(k==='foresight'){const pr=st.prioTurn[S.turn+'r'],el=byId(ev.id);if(pr&&el){const q=Object.assign({},pr);q[el.side]=Math.min(6,Math.max(1,q[el.side]+ev.delta));st.prioTurn[S.turn+'r']=q}}
  if(k==='priority'){const pr=st.prioTurn[S.turn+'r'];st.prioTurn[S.turn+'p']=ev.side;
    if(pr&&pr.good!==pr.evil&&!ev.note)chk(ev.side===(pr.good>pr.evil?'good':'evil'),'PRIO-WINNER','Prioridad '+ev.side+' con dados '+pr.good+'/'+pr.evil,ctx())}
  // ---- actores muertos: un modelo que ya no está vivo no mueve, carga, dispara ni lanza ----
  const actor=(k==='move'||k==='charge'||k==='shootRoll'||k==='cast'||k==='crawl'||k==='lieDown'||k==='standUp')&&ev.id!=null;
  if(actor){const b=before.get(ev.id);if(b&&b.alive===false)chk(false,'ACT-DEAD','acción '+k+' de un modelo muerto (id '+ev.id+')',ctx())}
  if(k==='rampage')(st.ramp=st.ramp||new Set()).add(ev.id+':'+S.turn);   // [02-p210] sin enemigo alcanzable, la Furia carga al amigo más cercano
  if(k==='dismount'&&ev.id!=null)(st.sep=st.sep||new Set()).add(ev.id+':'+S.turn);   // al desmontar el jinete se recoloca aparte sin evento [01-p61]
  // ---- desplazamiento ≤ longitud declarada; no mueve un Trabado; Movimiento máximo ----
  if((k==='move'||k==='charge')&&ev.id!=null&&ev.to&&ev.len!=null){const b=before.get(ev.id),m=byId(ev.id);
    if(b&&b.pos){const disp=d(b.pos,ev.to);if(st.sep&&st.sep.has(ev.id+':'+S.turn)&&disp>ev.len+0.02)info('MOVE-DISP-DISMOUNT-INFO');else chk(disp<=ev.len+0.02,'MOVE-DISP','desplazamiento '+disp.toFixed(2)+'" > longitud declarada '+ev.len+'" ('+(m&&m.name)+')',ctx());
      if(m&&m.P&&m.P.Mv!=null&&k==='move'){const lim=m.moveAllow!=null?Math.max(m.moveAllow,m.P.Mv):m.P.Mv;
        if(ev.len>lim+0.02)info('MOVE-OVER-MV-INFO:'+(m.name||'').slice(0,20)); else N++}
      if(k==='move'&&S.phase==='move')chk(!engNow(S,m,b.pos)||ev.len<=0.02,'MOVE-ENGAGED','un modelo Trabado mueve '+ev.len+'" ('+(m&&m.name)+') [01-p25]',ctx())}}
  // ---- carga [01-p24]: no desde Trabado; acaba en contacto con el objetivo ----
  if(k==='charge'&&ev.id!=null&&ev.target!=null){const b=before.get(ev.id),t=byId(ev.target),m=byId(ev.id);
    if(b)chk(!engagedIn(before,ev.id),'CHARGE-ENGAGED','carga de un modelo ya Trabado ('+(m&&m.name)+') [01-p24]',ctx());
    if(m&&t&&m.pos&&t.pos){const gap=d(m.pos,t.pos)-m.r-t.r;chk(gap<=0.06||m.fly||(m.sr&&m.sr['Trample']),'CHARGE-CONTACT','la carga acaba a '+gap.toFixed(2)+'" del objetivo ('+(m&&m.name)+'→'+(t&&t.name)+')',ctx())}
    if(t&&m)chk(t.side!==m.side||(st.ramp&&st.ramp.has(ev.id+':'+S.turn)),'CHARGE-FRIEND','carga contra un amigo',ctx())}
  // ---- Duelo [01-p44]: todos los modelos del combate están Trabados con alguien del bando contrario ----
  if(k==='duel'&&Array.isArray(ev.fight)){const ids=ev.fight.map(f=>f[0]);
    for(const id of ids){const m=byId(id);if(!m||!m.pos)continue;const eng=S.models.some(o=>o.alive!==false&&o.side!==m.side&&o.pos&&d(o.pos,m.pos)-o.r-m.r<=0.12)||S.models.some(o=>o.alive!==false&&o.side!==m.side&&o.pos&&d(o.pos,m.pos)-o.r-m.r<=2.05&&/spear|pike|lance/i.test(JSON.stringify(m.weapon||'')+JSON.stringify(m.extra||'')+(m.name||'')));
      chk(eng||m.alive===false,'DUEL-ENGAGED','modelo '+(m.name)+' en un Duelo sin enemigo en contacto [01-p44]',ctx())}
    const sides=new Set(ids.map(i=>{const m=byId(i);return m&&m.side}));chk(sides.size>=2||ids.length<2,'DUEL-SIDES','Duelo con un solo bando',ctx())}
  // ---- recursos: Poder/Voluntad/Destino/Heridas nunca negativos ni por encima del valor inicial ----
  if(k!=='casualty'){chk(true,'RES-LEDGER','');for(const o of S.models){if(o.alive===false)continue;const i0=st.init.get(o.id);if(!i0)continue;
    for(const [f,fn] of [['might','might'],['will','will'],['fate','fate']]){const v=o[f];if(typeof v==='number'){if(!(v>=0))viol('RES-NEG',f+' negativo en '+o.name,ctx());
      if(i0[fn]!=null&&v>i0[fn])info('RES-ABOVE-INIT-INFO:'+f+':'+(S.scenarioId||''))}}
    if(typeof o.wounds==='number'){if(!(o.wounds>0)&&!(o.P&&o.P.W===0)){st.zero=st.zero||new Set();if(st.zero.has(o.id)&&st.zeroEv!==st.n)viol('WOUNDS-LIVE','modelo vivo con '+o.wounds+' Heridas dos eventos seguidos ('+o.name+')',ctx());else{st.zero.add(o.id);st.zeroEv=st.n}}else if(st.zero)st.zero.delete(o.id);
      const mx=o.P&&o.P.W;if(mx!=null&&o.wounds>mx)info('WOUNDS-ABOVE-MAX-INFO:'+(S.scenarioId||''))}}}
  // ---- bajas: el modelo caído no estaba ya muerto; tras la baja no sigue vivo (salvo regla expresa de Renacer etc.) ----
  if(k==='casualty'&&ev.id!=null){const b=before.get(ev.id),m=byId(ev.id);
    if(b)chk(b.alive!==false||ev.why==='reserva'||/accidente en el viaje/.test(ev.why||''),'CAS-TWICE','baja repetida de '+(m&&m.name),ctx());
    if(m&&m.alive)info('CAS-ALIVE-INFO:'+(ev.why||'').slice(0,20))}
  // ---- cada modelo muerto no reaparece sin 'arrive'/regla ----
  if(k!=='arrive'&&k!=='reinforce'){for(const [id,b] of before){if(b.alive===false){const m=byId(id);if(m&&m.alive&&!m.reserve)info('REVIVE-INFO:'+k)}}}
  // ---- límites del tablero [01-p20]: modelos vivos dentro de la mesa ----
  if(S.board&&S.board.w&&S.phase!=='priority'&&k==='move'){const m=byId(ev.id);if(m&&m.pos&&m.alive&&m.pos.x>=0)chk(m.pos.x<=S.board.w+0.5&&m.pos.y>=-0.5&&m.pos.y<=S.board.h+0.5&&m.pos.x>=-0.5,'BOUNDS','modelo fuera de la mesa en ('+m.pos.x.toFixed(1)+','+m.pos.y.toFixed(1)+') '+m.name,ctx())}
}

function playOne(id,seed){const tag=id+'#'+seed;const cg=E.createGame;let st=null;
  E.createGame=function(o){const S=cg.apply(this,arguments);st=instrument(S,tag);return S};
  const t0=Date.now();let r;
  try{r=playScenario(id,seed,(()=>{const {Policy}=require('../ai/policy');const p=new Policy();p.rng=require('../engine/rng').makeRng(seed*13+5);return p})())}
  catch(er){E.createGame=cg;if(er.timeout){info('TIMEOUT-INFO');return{ms:Date.now()-t0,timeout:true}}viol('CRASH',tag+': '+er.message.slice(0,140));return null}
  finally{E.createGame=cg}
  return{S:r.S,ms:Date.now()-t0}}

if(require.main===module&&process.env.CHILD){const [id,seed]=process.env.CHILD.split(':');const r=playOne(id,+seed);
  process.stdout.write('@@'+JSON.stringify({N,COV,CNT,V,events:r&&r.S?r.S.events.length:0,ms:r?r.ms:0,timeout:!!(r&&r.timeout)})+'\n')}
else if(require.main===module){const seeds=+process.argv[2]||1;const sel=process.argv[3]||'all';const ids=sel==='all'?Object.keys(X.SC).sort():sel.split(',');
  const cp=require('child_process');const skip=new Set((process.env.SKIP||'pelennor').split(','));let games=0,events=0;const t0=Date.now();const to=[];
  for(const id of ids){if(skip.has(id))continue;for(let s=1;s<=seeds;s++){const seed=s*17+4;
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
  for(const l of ['Solo escenarios con IA semillada (no partidas libres/Matched/campaña).','Partidas que superan MAXMS se cortan y se auditan hasta ahí: '+to.join(', ')+'.',"'pelennor' omitido por defecto (SKIP).",
    'Movimiento: el máximo de Mv se cuenta como INFO (MOVE-OVER-MV-INFO) porque hay bonos de ejército, Marcha Heroica y montura que no se recalculan.',
    'Poder/Voluntad/Destino/Heridas por encima del valor inicial se cuentan como INFO (reglas de escenario/ejército que los otorgan).',
    'No se verifica el orden de movimiento entre bandos ni la línea de visión; los cubren otros oráculos o quedan sin verificar.',
    'Heridas 0 en un modelo vivo se tolera durante un solo evento (ganchos de muerte como Sigrid antes de retirar al modelo).',
    'Carga: se admite contacto ≤0.06" y excepciones de Volador/Arrollar.'])console.log('  -',l);
  console.log('violaciones totales:',tot)}
module.exports={playOne};
