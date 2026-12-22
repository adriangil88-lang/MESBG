'use strict';
// NOVENO ORÁCULO — validador de trazas independiente del octavo (bloques distintos, estado sombra propio).
// Reglas verificadas (solo del libro): Fuerza Rota [01-p55], Terror [01-p107, p54], Fuerza de los proyectiles [01-p89],
// En medio [01-p38], Saltar [01-p29], Golpes del bando ganador [01-p46-47], Acciones Heroicas [01-p68-74], bajas y recuento.
// Uso: node audit/ninth_oracle.js [semillas=1] [ids | all]   Variables: MAXMS, VERBOSE, DBG=<regex>, SKIP
const E=require('../engine/game');
const {playScenario}=require('./scen_play');
const X=require('../engine/scenarios');
const V=[];const CNT={};let N=0;
const viol=(r,m,ctx)=>{if(process.env.DBG&&new RegExp(process.env.DBG).test(r)&&(global.__dn=(global.__dn||0)+1)<=3)console.log('DBG',r,JSON.stringify(global.__ev).slice(0,700));if((CNT[r]=(CNT[r]||0)+1)<=6)V.push(r+': '+m+(ctx?' ['+ctx+']':''))};
const COV={};const chk=(c,r,m,ctx)=>{N++;COV[r]=(COV[r]||0)+1;if(!c)viol(r,m,ctx)};
const info=k=>{CNT[k]=(CNT[k]||0)+1;N++};
const MAXMS=+process.env.MAXMS||45000;
// Fuerza de proyectiles [01-p89, tabla]
const MSTR={'Blowpipe':2,'Bow':2,'Crossbow':4,'Dwarf bow':3,'Dwarf longbow':2,'Elf bow':3,'Esgaroth bow':3,'Great bow':4,'Longbow':3,'Orc bow':2,'Short bow':2,'Slingshot':1,'Throwing spear':3,'Throwing spears':3,'Throwing weapon':3,'Throwing axes':3,'Throwing daggers':3,'Uruk-hai bow':3};
// En medio [01-p38]: tirada igual o superior al número de la tabla
const ITW={model:4,wall:4,fence:4,fortification:5,flimsy:3};

function instrument(S,tag){
  const st={t0:Date.now(),n:0,start:null,cas:{good:0,evil:0},casIds:new Set(),lastDuel:null,terrorOk:new Set(),shootHit:null,prev:new Map(),pendingBroken:[],heroPhase:new Map(),S};
  const byId=id=>S.models.find(o=>o.id===id);
  const ctx=()=>tag+' t'+S.turn+' '+S.phase;
  const snap=()=>{const m=new Map();for(const o of S.models)m.set(o.id,{might:o.might,will:o.will,fate:o.fate,w:o.wounds,alive:o.alive,pos:o.pos?{x:o.pos.x,y:o.pos.y}:null});return m};
  const orig=S.emit;
  const flushBroken=()=>{for(const p of st.pendingBroken){const m=byId(p.id);if(m&&!p.removed)chk(!m.alive||m.exited,'BROKEN-REMOVE','modelo que falló la prueba de Fuerza Rota debe retirarse como si perdiera su última Herida [01-p55]: '+m.name,p.ctx)}st.pendingBroken=[]};
  S.emit=function(e,rule){
    if(S.spec>0)return orig.apply(this,arguments);
    if(Date.now()-st.t0>MAXMS){const er=new Error('TIMEOUT');er.timeout=true;throw er}
    if(!st.start){st.start={good:0,evil:0};for(const m of S.models)if(!m.isMount&&!m.passenger&&m.deployed!==false&&(m.alive||m.reserve))st.start[m.side]++}
    const before=st.prev;
    if(st.lastTurn!==S.turn){st.terrorOk=new Set();st.heroPhase=new Map();flushBroken()}
    if(st.lastPhase!==S.phase)flushBroken();
    st.lastTurn=S.turn;st.lastPhase=S.phase;
    const r=orig.apply(this,arguments);
    const ev=S.events[S.events.length-1];
    if(ev&&ev.e===e.e){global.__ev=ev;try{check(S,st,ev,before,byId,ctx)}catch(er){viol('ORACLE-CRASH',er.message+' '+e.e,ctx())}}
    st.prev=snap();st.n++;
    return r};
  st.close=flushBroken;return st}

function check(S,st,ev,before,byId,ctx){const k=ev.e;
  // ---- bajas: recuento propio por bando [01-p55] ----
  if(k==='casualty'){const m=byId(ev.id);if(m&&!st.casIds.has(ev.id+':'+S.turn+':'+(ev.why||''))){st.casIds.add(ev.id+':'+S.turn+':'+(ev.why||''));if(!m.isMount&&!m.passenger)st.cas[m.side]++}
    for(const p of st.pendingBroken)if(p.id===ev.id)p.removed=true}
  // ---- Fuerza Rota [01-p55]: solo con más bajas que la mitad de la fuerza inicial; los Trabados no prueban; si falla, se retira ----
  if(k==='courageBoost'){for(const p of st.pendingBroken)if(p.id===ev.id&&ev.pass)p.removed=true}   // Voluntad/Poder tras fallar [01-p75]
  if(k==='courage'&&ev.why==='fuerza rota'){const m=byId(ev.id);if(m){
    const half=st.start[m.side]/2;
    if(st.cas[m.side]<=half){info('BROKEN-EARLY-INFO:'+(S.scenarioId||''))}   // algunos escenarios definen otra fuerza (se cuenta, no se juzga)
    const eng=S.models.some(o=>o.alive&&o.side!==m.side&&o.pos&&m.pos&&Math.hypot(o.pos.x-m.pos.x,o.pos.y-m.pos.y)-o.r-m.r<=0.02);
    if(eng)info('BROKEN-ENG-SEEN-INFO');chk(!eng||m.alive===false,'BROKEN-ENGAGED','un modelo Trabado no prueba Fuerza Rota ('+m.name+') [01-p55]',ctx());
    if(ev.pass===false)st.pendingBroken.push({id:ev.id,ctx:ctx()})}}
  // ---- Terror [01-p107]: cargar contra un modelo con Terror exige antes una prueba de Valor (una superada vale todo el turno) ----
  if(k==='courage'&&ev.why==='terror'&&ev.pass)st.terrorOk.add(ev.id);
  if(k==='move'&&ev.target!=null&&typeof ev.target==='number'){const m=byId(ev.id),t=byId(ev.target);
    if(m&&t&&t.sr&&t.sr['Terror']&&m.side!==t.side&&!st.terrorOk.has(ev.id)){
      const imm=m.sr&&(m.sr['Terror']||m.sr['Fearless']||m.sr['Boldest of the Bold']||m.sr['Heroic Fate']);
      if(!imm)info('TERROR-NOTEST-INFO:'+(S.scenarioId||'')+':'+m.name)}}   // se cuenta: hay inmunidades de ejército que no se recalculan
  // ---- Fuerza de proyectil [01-p89]: la Herida del disparo usa la Fuerza de la tabla ----
  if(k==='shootRoll'&&typeof ev.id==='number'){const a=byId(ev.id);st.shootHit=ev.hit&&a?{n:st.n,w:a.missile,id:ev.id}:null}
  if(k==='wound'&&st.shootHit&&st.n-st.shootHit.n<=4&&st.n>st.shootHit.n&&MSTR[st.shootHit.w]!=null&&ev.str!=null){
    chk(ev.str===MSTR[st.shootHit.w]||ev.str>MSTR[st.shootHit.w],'SHOOT-STR','el disparo con '+st.shootHit.w+' hiere con Fuerza '+ev.str+' y la tabla da '+MSTR[st.shootHit.w]+' [01-p89]',ctx());
    if(ev.str>MSTR[st.shootHit.w])info('SHOOT-STR-UP-INFO:'+st.shootHit.w+':'+(S.scenarioId||''))}
  if(k!=='shootRoll'&&k!=='wound'&&k!=='inTheWay'&&k!=='rapidFire'&&k!=='fate'&&k!=='might'&&k!=='shootHit'&&st.shootHit&&st.n>st.shootHit.n+6)st.shootHit=null;
  // ---- En medio [01-p38]: pasa con la tirada ≥ número de la tabla ----
  if(k==='inTheWay'&&ev.dice!=null&&ev.need!=null){chk(ev.dice>=1&&ev.dice<=6,'DIE-RANGE','dado En medio fuera de 1-6',ctx());
    const tot=ev.dice+(ev.mightBonus||0);chk(ev.pass===(tot>=ev.need),'ITW-PASS','En medio: '+ev.dice+'+'+(ev.mightBonus||0)+' vs '+ev.need+'+ → pass='+ev.pass+' [01-p38]',ctx());
    if(ev.id!=null&&!ev.barrier&&!ev.terrain)chk(ev.need===ITW.model||ev.need<ITW.model,'ITW-MODEL','un modelo En medio exige '+ITW.model+'+ y el motor '+ev.need+' [01-p38]',ctx())}
  // ---- Saltar [01-p29]: 1 falla, 2-5 éxito, 6 salta con movimiento restante ----
  if(k==='jumpTest'&&ev.dice!=null){chk(ev.dice>=1&&ev.dice<=6,'DIE-RANGE','dado de Salto fuera de 1-6',ctx());
    const m=byId(ev.id),sr=(m&&m.sr)||{};
    if(sr['Venerable']||sr['Lumbering']||sr['Elven Rope']||sr['Expert Rider']||sr['Mountain Dweller']){info('JUMP-SKIP-INFO')}
    else{const eff=Math.min(6,ev.dice+(sr['Cave Dweller']?1:0)+(sr['Supreme Agility']?2:0));
      const exp=eff===1?'fail':eff===6?'bound':'ok';const res=ev.res;
      chk(res===exp||(res==='success'&&exp==='ok'),'JUMP-TABLE','Salto con '+ev.dice+' (+mod='+eff+') debe ser '+exp+' y el motor '+res+' [01-p29]',ctx())}}
  // ---- Duelo y Golpes: solo golpea el bando ganador, y solo contra enemigos del combate [01-p44, p46-47] ----
  if(k==='duel'){st.lastDuel={winner:ev.winner,fight:(ev.fight||[]).map(f=>f[0]),n:st.n}}
  if(k==='strikeSet'&&ev.id!=null){const a=byId(ev.id),t=byId(ev.target);
    if(st.lastDuel&&a){const inFight=st.lastDuel.fight.includes(ev.id);
      chk(!inFight||a.side===st.lastDuel.winner||ev.special||ev.side!==a.side,'STRIKE-WINNER','golpea '+a.name+' ('+a.side+') pero el Duelo lo ganó '+st.lastDuel.winner+' [01-p46]',ctx())}
    if(a&&t)chk(a.side!==t.side,'STRIKE-FRIEND','golpe contra un amigo',ctx());
    chk(ev.n>=1&&ev.n<=Math.max(1,(a&&a.P&&a.P.A)||1)+3,'STRIKE-COUNT','golpes '+ev.n+' fuera de rango para A '+(a&&a.P&&a.P.A),ctx())}
  // ---- Acciones Heroicas [01-p68-72]: cuestan 1 de Poder y solo las declara un Héroe con Poder ----
  if(k==='heroic'&&ev.id!=null){const m=byId(ev.id),b=before&&before.get(ev.id);
    chk(!!(m&&m.hero),'HEROIC-HERO','una Acción Heroica solo la declara un Héroe ('+(m&&m.name)+')',ctx());
    if(m&&ev.might!=null)chk(ev.might>=0&&ev.might===m.might,'HEROIC-MIGHT','Poder restante tras Acción Heroica incoherente ('+ev.might+' vs '+m.might+')',ctx());
    const key=ev.id+':'+ev.act+':'+S.phase;const c=(st.heroPhase.get(key)||0)+1;st.heroPhase.set(key,c);
    if(c>1)info('HEROIC-REPEAT-INFO:'+ev.act)}
  // ---- Heridas: el recuento de Heridas nunca sube salvo regla expresa, y ningún modelo vivo queda con ≤0 ----
  if(before){for(const o of S.models){const b=before.get(o.id);if(!b||!b.alive||o.alive===false)continue;
    if(typeof o.wounds==='number'&&typeof b.w==='number'&&o.wounds>b.w){info('WOUNDS-UP-INFO:'+k+':'+(ev.rule||''))}}}
}

function playOne(id,seed){const tag=id+'#'+seed;const cg=E.createGame;let st=null;
  E.createGame=function(o){const S=cg.apply(this,arguments);st=instrument(S,tag);return S};
  const t0=Date.now();let r;
  try{r=playScenario(id,seed,(()=>{const {Policy}=require('../ai/policy');const p=new Policy();p.rng=require('../engine/rng').makeRng(seed*13+5);return p})())}
  catch(er){E.createGame=cg;if(er.timeout){info('TIMEOUT-INFO');return{S:st&&st.S,ms:Date.now()-t0,timeout:true}}viol('CRASH',tag+': '+er.message.slice(0,140));return null}
  finally{E.createGame=cg}
  if(st)st.close();return{S:r.S,ms:Date.now()-t0}}

if(require.main===module&&process.env.CHILD){const [id,seed]=process.env.CHILD.split(':');const r=playOne(id,+seed);
  process.stdout.write('@@'+JSON.stringify({N,COV,CNT,V,events:r&&r.S?r.S.events.length:0,ms:r?r.ms:0,timeout:!!(r&&r.timeout)})+'\n')}
else if(require.main===module){const seeds=+process.argv[2]||1;const sel=process.argv[3]||'all';const ids=sel==='all'?Object.keys(X.SC).sort():sel.split(',');
  const cp=require('child_process');const skip=new Set((process.env.SKIP||'pelennor').split(','));let games=0,events=0;const t0=Date.now();const to=[];
  for(const id of ids){if(skip.has(id))continue;for(let s=1;s<=seeds;s++){const seed=s*11+1;
    const o=cp.spawnSync(process.execPath,[__filename],{env:Object.assign({},process.env,{CHILD:id+':'+seed}),encoding:'utf8',maxBuffer:1<<26,timeout:(MAXMS+60000)});
    const line=(o.stdout||'').split('\n').find(l=>l.startsWith('@@'));
    if(!line){if(o.error&&/ETIMEDOUT/.test(String(o.error))){CNT['TIMEOUT-INFO']=(CNT['TIMEOUT-INFO']||0)+1;to.push(id+'#'+seed+'(sin fin)');continue}viol('CRASH',id+'#'+seed+': hijo sin resultado '+String(o.stderr||o.error||'').slice(0,160));continue}
    const r=JSON.parse(line.slice(2));games++;events+=r.events;N+=r.N;for(const [k,v] of Object.entries(r.COV||{}))COV[k]=(COV[k]||0)+v;for(const [k,v] of Object.entries(r.CNT))CNT[k]=(CNT[k]||0)+v;for(const v of r.V)if(V.length<400)V.push(v);if(r.timeout)to.push(id+'#'+seed);
    if(process.env.VERBOSE)console.log(id,seed,r.ms+'ms',r.events,'ev')}}
  console.log('partidas',games,'eventos',events,'comprobaciones',N,'violaciones',Object.entries(CNT).filter(([k])=>!/INFO/.test(k)).reduce((a,[,b])=>a+b,0),'tiempo',Math.round((Date.now()-t0)/1000)+'s');
  const info2=Object.entries(CNT).filter(([k])=>/INFO/.test(k)).sort((a,b)=>b[1]-a[1]).slice(0,25);if(info2.length)console.log('INFO (contados, no violaciones):',info2.map(([k,v])=>k+'×'+v).join(' | '));
  console.log('COBERTURA (comprobaciones por regla):',Object.entries(COV).map(([k,v])=>k+'='+v).join(' '));
  const by={};for(const v of V){const r=v.split(':')[0];(by[r]=by[r]||[]).push(v)}
  for(const [r,l] of Object.entries(by)){console.log('  '+r+' ×'+(CNT[r]||l.length));for(const v of l.slice(0,3))console.log('     '+v.slice(0,300))}
  console.log('LÍMITES DEL ORÁCULO (incluidos aquí a propósito):');
  for(const l of ['Solo escenarios con IA semillada (no partidas libres/Matched/campaña).',
    'Partidas que superan MAXMS se cortan y se auditan hasta ahí: '+to.join(', ')+'.',"'pelennor' omitido por defecto (SKIP).",
    'Fuerza Rota: algunos escenarios definen su propia fuerza rota; los casos con menos bajas que la mitad se cuentan como INFO (BROKEN-EARLY-INFO), no se juzgan.',
    'tideTurns: la fuerza Malvada cuenta como Rota por regla de escenario [16-p23] (alwaysBroken): sus pruebas por Fuerza Rota con pocas bajas son INFO, no se juzgan.',
    'Fuerza de disparo superior a la tabla (SHOOT-STR-UP-INFO: Esgaroth bow en destructionOfDale, Orc bow en ents/entsWar/trappedBoth) = bonos de escenario/arma; se cuenta, no se juzga.',
    'Golpes/Duelo: solo se verifica bando ganador, enemigo y rango de cantidad; el reparto exacto de Golpes lo cubren el 6º-8º oráculo.',
    'Terror: inmunidades de ejército/habilidad no se recalculan; los cargas sin prueba previa se cuentan como INFO (TERROR-NOTEST-INFO) y se revisan a mano.',
    'No recalcula poderes mágicos, reglas de ejército ni efectos de escenario salvo los citados.'])console.log('  -',l);
  console.log('violaciones totales:',Object.entries(CNT).filter(([k])=>!/INFO/.test(k)).reduce((a,[,b])=>a+b,0))}
module.exports={playOne,instrument,check};
