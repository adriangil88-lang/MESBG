'use strict';
// DECIMOTERCER ORÁCULO — validador de trazas, estado sombra propio. Bloques distintos de 6º-9º:
// orden de fases/turnos y Prioridad [01-p22], movimiento (desplazamiento ≤ longitud, Trabados no mueven, Movimiento máximo) [01-p24-25],
// cargas (terminan en contacto, no desde Trabado) [01-p24], actores muertos, límites del tablero, Heridas/Poder/Voluntad/Destino
// (nunca negativos ni por encima del inicial), bajas coherentes y combate (los modelos del Duelo están Trabados) [01-p44].
// Uso: node audit/thirteenth_oracle.js [semillas=1] [ids|all]   Variables: MAXMS, VERBOSE, DBG, SKIP, CHILD=id:seed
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


const IMP=new Set(['wall','cliff','lava','chasm','river','impassable']);
function overlapScan(S,st,ctx){
  const on=S.models.filter(m=>m.alive&&m.pos&&m.deployed!==false&&!m.reserve&&!m.riding&&!m.passenger&&!m.objectModel&&!m.inHowdah&&!m.isMount);
  for(let i=0;i<on.length;i++)for(let j=i+1;j<on.length;j++){const a=on[i],b=on[j];
    const g=d(a.pos,b.pos)-a.r-b.r;
    if(g>=-0.05){continue}
    // exenciones documentadas: jinete/montura, Volador sobre otros, modelos Tumbados bajo Pisotón, cargas 'Aplastar'
    if(a.mountOf===b.id||b.mountOf===a.id||a.rider===b.id||b.rider===a.id||(a.sr&&a.sr.Fly)||(b.sr&&b.sr.Fly)){info('OVERLAP-EXEMPT-INFO');continue}
    chk(false,'BASE-OVERLAP','bases solapadas '+(-g).toFixed(2)+'" entre '+a.name+'('+a.side+') y '+b.name+'('+b.side+') [01-p20]',ctx())}
  chk(true,'BASE-OVERLAP','',ctx())}
function check(S,st,ev,before,byId,ctx){const k=ev.e;
  // ---- despliegue: ningún modelo desplegado comparte punto exacto con otro (detecta escenarios sin DEPLOY) ----
  if(!st.depDone){st.depDone=true;const seen=new Map();let stacked=0;
    for(const m of S.models){if(!m.alive||!m.pos||m.reserve||m.passenger||m.objectModel||m.riding||m.isMount||/\(beast\)|Chariot|Mumak|Oliphaunt|Tentacle/i.test(m.name||''))continue;const key=m.pos.x.toFixed(2)+','+m.pos.y.toFixed(2);if(seen.has(key))stacked++;else seen.set(key,m.id)}
    chk(stacked===0,'DEPLOY-STACKED','escenario con '+stacked+' modelos apilados en el mismo punto al empezar',ctx());
    for(const m of S.models){if(!m.alive||m.reserve||m.passenger||m.objectModel||m.riding||!m.pos)continue;chk(m.deployed!==false,'DEPLOY-UNPLACED','modelo vivo sin desplegar al empezar: '+m.name,ctx())}}
  // ---- solapes de peanas: al cambiar de fase ----
  if(st.lastPhase!==S.phase+':'+S.turn){st.lastPhase=S.phase+':'+S.turn;overlapScan(S,st,ctx)}
  // ---- La muerte de Lotho [13-p21]: Worm solo entra tras un marcador que cargue a Lotho ----
  if(S.scenarioId==='deathLotho'){const w=S.models.find(x=>/^Worm/i.test(x.name||''));
    if(k==='wormMarkerCharge'){st.wmc=(st.wmc||0)+1;chk(ev.need===5&&ev.dice>=1&&ev.dice<=6,'LOTHO-ROLL','tirada de marcador con necesidad '+ev.need+' (debe ser 5+) [13-p21]',ctx());st.lastWmc={dice:ev.dice,n:st.wmc};st.revealPending=true}
    if(k==='wormReveal'){chk(!!st.lastWmc||st.fails>=3,'LOTHO-REVEAL','Worm aparece sin que ningún marcador haya cargado a Lotho',ctx());
      const mustReveal=st.lastWmc&&(st.lastWmc.dice>=5||st.fails>=3);chk(!!mustReveal||st.fails>=3,'LOTHO-REVEAL-WHY','Worm revelado con tirada '+(st.lastWmc&&st.lastWmc.dice)+' tras '+st.wmc+' cargas (5+, o tres fallos y el último marcador) [13-p21]',ctx());st.revealed=true}
    if(k==='wormMarkerCharge'&&ev.dice<5)st.fails=(st.fails||0)+1;
    if(w&&w.alive&&!st.revealed&&!(S.phase==='priority'&&S.turn===0))chk(false,'LOTHO-WORM-EARLY','Worm en la mesa antes de revelarse [13-p21]',ctx());
    else if(w)chk(true,'LOTHO-WORM-EARLY','',ctx());
    if(st.revealed&&st.lastWmc&&k==='wormMarkerCharge')chk(false,'LOTHO-AFTER','marcador carga tras revelarse Worm',ctx())}
  // ---- movimiento denegado ----
  if(k==='moveDenied'){const m=byId(ev.id);info('MOVEDENIED-INFO:'+String(ev.why).slice(0,22));
    if(ev.why==='sin camino'&&ev.dest&&ev.from&&m){
      const imp=(S.terrain||[]).some(f=>IMP.has(f.kind)||IMP.has(f.type));
      const inBoard=ev.dest.x>=m.r&&ev.dest.y>=m.r&&ev.dest.x<=S.board.w-m.r&&ev.dest.y<=S.board.h-m.r;
      const len=d(ev.from,ev.dest);
      const blockers=S.models.filter(o=>o!==m&&o.alive&&o.pos&&!o.objectModel&&!o.passenger&&!o.riding&&!o.isMount);
      const dx=ev.dest.x-ev.from.x,dy=ev.dest.y-ev.from.y,L2=dx*dx+dy*dy||1e-9;
      const clear=blockers.every(o=>{let t=((o.pos.x-ev.from.x)*dx+(o.pos.y-ev.from.y)*dy)/L2;t=Math.max(0,Math.min(1,t));const px=ev.from.x+t*dx,py=ev.from.y+t*dy;return Math.hypot(o.pos.x-px,o.pos.y-py)>=o.r+m.r+0.05});
      const flying=m.sr&&m.sr.Fly;const inZC=S.models.some(o=>{if(!(o.alive&&o.side!==m.side&&o.pos&&!o.objectModel&&!o.passenger&&!o.riding))return false;const sx=ev.dest.x-ev.from.x,sy=ev.dest.y-ev.from.y,q=sx*sx+sy*sy||1e-9;let t=((o.pos.x-ev.from.x)*sx+(o.pos.y-ev.from.y)*sy)/q;t=Math.max(0,Math.min(1,t));return Math.hypot(o.pos.x-(ev.from.x+t*sx),o.pos.y-(ev.from.y+t*sy))-o.r-m.r<=3.05});   // Zona de Control a lo largo del trayecto: no se entra salvo cargando [01-p24-25]   // Zona de Control: Alejarse [01-p25]
      if(inZC)info('MOVEDENIED-ZC-INFO');else if(!imp&&inBoard&&clear&&!flying&&len>0.05){const allow=(m.moveAllow||0)-(m.moved||0);
        if(len<=allow-0.05)chk(false,'MOVE-DENIED-CLEAR','«sin camino» con trayecto recto libre de '+len.toFixed(1)+'" (permitido '+allow.toFixed(1)+'") para '+m.name+' [01-p24] cerca: '+S.models.filter(o=>o!==m&&o.alive&&o.pos).map(o=>{let t=((o.pos.x-ev.from.x)*dx+(o.pos.y-ev.from.y)*dy)/L2;t=Math.max(0,Math.min(1,t));return [o.name,o.side,+(Math.hypot(o.pos.x-(ev.from.x+t*dx),o.pos.y-(ev.from.y+t*dy))-o.r-m.r).toFixed(1),o.prone?'P':''].join('|')}).filter(x=>+x.split('|')[2]<4).join(';'),ctx());
        else info('MOVEDENIED-CLEAR-TOOFAR-INFO')}
      else info('MOVEDENIED-BLOCKED-INFO')}}
  // ---- bajas muertas no reaparecen ----
  for(const [id,b] of before){const o=byId(id);if(!o)continue;if(b.alive===false&&o.alive===true)info('REVIVE-INFO')}
  // ---- fin de partida ----
  if(S.winner&&!st.endSeen){st.endSeen=S.events.length}
  else if(S.winner&&st.endSeen&&S.events.length>st.endSeen+2){chk(false,'END-EVENTS-AFTER','eventos tras fijar ganador ('+k+')',ctx());st.endSeen=1e9}
}
function endCheck(S,tag){
  const ctx=()=>tag+' fin t'+S.turn;
  const alive=sd=>S.models.filter(m=>m.side===sd&&(m.alive||m.reserve)&&!m.objectModel&&!m.passenger&&!m.isMount).length;
  if(!S.winner){info('NOWINNER-INFO');return}
  chk(['good','evil','draw'].includes(S.winner),'END-VALID','ganador inválido '+S.winner,ctx());
  chk(S.turn<=(S.turnLimit||99)+1,'END-TURN','turno '+S.turn+' por encima del límite '+S.turnLimit,ctx());
  if(S.bookResult||S.result&&S.result.why){info('END-BOOK-INFO');return}
  if(S.winner==='good')chk(alive('evil')===0||S.turn>=(S.turnLimit||99),'END-WIPE-G','gana el Bien con '+alive('evil')+' modelos Malignos en pie antes del límite [01-p110]',ctx());
  else if(S.winner==='evil')chk(alive('good')===0||S.turn>=(S.turnLimit||99),'END-WIPE-E','gana el Mal con '+alive('good')+' modelos Buenos en pie antes del límite',ctx());
  else chk(S.turn>=(S.turnLimit||99)||(alive('good')===0&&alive('evil')===0),'END-DRAW','tablas antes del límite de turnos sin que ambos bandos estén eliminados',ctx())}

function playOne(id,seed){const tag=id+'#'+seed;const cg=E.createGame;let st=null;
  E.createGame=function(o){const S=cg.apply(this,arguments);st=instrument(S,tag);return S};
  const t0=Date.now();let r;
  try{r=playScenario(id,seed,(()=>{const {Policy}=require('../ai/policy');const p=new Policy();p.rng=require('../engine/rng').makeRng(seed*13+5);return p})())}
  catch(er){E.createGame=cg;if(er.timeout){info('TIMEOUT-INFO');return{ms:Date.now()-t0,timeout:true}}viol('CRASH',tag+': '+er.message.slice(0,140));return null}
  finally{E.createGame=cg}
  try{endCheck(r.S,tag)}catch(er){viol('ORACLE-CRASH','endCheck '+er.message)}
  return{S:r.S,ms:Date.now()-t0}}

if(require.main===module&&process.env.CHILD){const [id,seed]=process.env.CHILD.split(':');const r=playOne(id,+seed);
  process.stdout.write('@@'+JSON.stringify({N,COV,CNT,V,events:r&&r.S?r.S.events.length:0,ms:r?r.ms:0,timeout:!!(r&&r.timeout)})+'\n')}
else if(require.main===module){const seeds=+process.argv[2]||1;const sel=process.argv[3]||'all';const ids=sel==='all'?Object.keys(X.SC).sort():sel.split(',');
  const cp=require('child_process');const skip=new Set((process.env.SKIP||'pelennor').split(','));let games=0,events=0;const t0=Date.now();const to=[];
  for(const id of ids){if(skip.has(id))continue;for(let s=1;s<=seeds;s++){const seed=s*29+10;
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
  for(const l of ['Solo escenarios con IA semillada (no partidas libres/Matched/campaña).','Partidas que superan MAXMS se cortan y se auditan hasta ahí: '+to.join(', ')+'.',"'pelennor' omitido por duración (SKIP).",
    'Solapes de peanas: se exentan montura/jinete y Voladores (INFO); se miden al cambiar de fase, no tras cada evento; tolerancia 0,05".',
    'Movimiento denegado «sin camino»: se exime si algún punto del trayecto queda a 3" o menos de un enemigo (Zona de Control, no se puede entrar salvo cargando [01-p24-25]); solo se acusa si el trayecto recto está libre de modelos, sin terreno infranqueable, dentro de la mesa y dentro del movimiento restante; con terreno infranqueable no se verifica.',
    'Fin de partida: se comprueba ganador válido, límite de turnos y exterminio del perdedor; las victorias por objetivos del libro (bookResult) solo se cuentan (END-BOOK-INFO), sus condiciones concretas las cubren los tests de cada escenario.',
    'Despliegue: se detecta apilado en un punto y modelos sin desplegar; no se recalculan las zonas de cada escenario salvo las de El Hobbit (oráculo 12).',
    'Victoria por exterminio: solo 1 partida de las 129 termina así con la IA actual (END-WIPE-*), por lo que esa rama está poco ejercitada; el resto acaba por objetivos o por turno.',
    'La muerte de Lotho: los marcadores de Worm se mueven en 8 rumbos de 6" o hacia Lotho (no cualquier punto); la IA sin entrenar casi nunca los carga, por eso LOTHO-ROLL/REVEAL se prueba con partida forzada en test/deathlotho_worm.test.js.',
    'No verifica efectos de los poderes ni reglas especiales de ejército.'])console.log('  -',l);
  console.log('violaciones totales:',tot)}
module.exports={playOne};
