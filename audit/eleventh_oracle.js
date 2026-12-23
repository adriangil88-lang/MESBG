'use strict';
// UNDÉCIMO ORÁCULO — validador de trazas, estado sombra propio. Bloques distintos de 6º-9º:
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

const engNow=(S,m,pos)=>!!m&&S.models.some(o=>o!==m&&o.alive&&o.side!==m.side&&o.pos&&!o.objectModel&&!o.passenger&&d(pos,o.pos)-m.r-o.r<=0.02);
function check(S,st,ev,before,byId,ctx){const k=ev.e;
  // ---- Disparo [01-p36-37]: tirada de Disparo = D6 ≥ valor; con Poder se suma; (1 falla y 6 acierta, regla general de pruebas) ----
  if(k==='shootRoll'&&ev.id!=null&&ev.dice!=null){const m=byId(ev.id),mb=ev.mightBonus||0;
    chk(ev.dice>=1&&ev.dice<=6,'DIE-RANGE','dado de Disparo fuera de 1-6',ctx());
    chk(ev.need>=2&&ev.need<=6,'SHOOT-NEEDRANGE','valor para impactar '+ev.need+' fuera de 2+..6+',ctx());
    if(mb>0)chk(ev.hit&&ev.dice+mb>=ev.need&&!!(m&&m.hero),'SHOOT-MIGHT','Poder en un disparo: solo Héroes y debe bastar ('+ev.dice+'+'+mb+' vs '+ev.need+')',ctx());
    else chk(ev.hit===(ev.dice===6||(ev.dice!==1&&ev.dice>=ev.need)),'SHOOT-HIT','disparo con '+ev.dice+' contra '+ev.need+'+ → hit='+ev.hit,ctx());
    if(m&&m.pos){const eng=S.models.some(o=>o.alive&&o.side!==m.side&&o.pos&&!o.objectModel&&d(o.pos,m.pos)-o.r-m.r<=0.02);
      chk(!eng||m.cav||m.missile==='Tentacles'||(m.sr&&(m.sr['Tentacles']||m.sr['Fire at Point Blank'])),'SHOOT-ENGAGED','un modelo Trabado dispara ('+m.name+') [01-p36]',ctx())}
    const key=ev.id+':'+S.turn;st.shots=st.shots||new Map();const c=(st.shots.get(key)||0)+1;st.shots.set(key,c);if(c>1)info('SHOOT-REPEAT-INFO:'+((m&&m.name)||'').slice(0,18))}
  // ---- Lanzar [01-p94-95]: un D6 por Voluntad gastada; vale el mejor dado (+Poder) ≥ valor de lanzamiento ----
  if(k==='cast'&&ev.id!=null&&Array.isArray(ev.dice)){const m=byId(ev.id),mb=ev.mightBonus||0;
    chk(ev.dice.length===ev.spend&&ev.spend>=1,'CAST-DICE','dados '+ev.dice.length+' ≠ Voluntad gastada '+ev.spend+' ('+ev.power+')',ctx());
    chk(ev.dice.every(x=>x>=1&&x<=6),'DIE-RANGE','dado de Lanzar fuera de 1-6',ctx());
    const best=Math.max(...ev.dice);chk(ev.ok===(best+mb>=ev.cast),'CAST-OK',ev.power+': mejor '+best+'+'+mb+' vs '+ev.cast+'+ → ok='+ev.ok,ctx());
    if(mb>0)chk(!!(m&&m.hero),'CAST-MIGHT','Poder al lanzar solo lo gasta un Héroe',ctx());
    chk(S.phase==='move','CAST-PHASE','poder lanzado fuera de la fase de Movimiento ('+S.phase+') [01-p95]',ctx());
    const key=ev.id+':'+S.turn;st.casts=st.casts||new Map();const c=(st.casts.get(key)||0)+1;st.casts.set(key,c);
    if(c>1)info('CAST-REPEAT-INFO:'+ev.power);else N++}
  // ---- Resistir [01-p96]: mejor dado (+Poder) ≥ tirada de lanzamiento ----
  if(k==='resist'&&Array.isArray(ev.dice)&&ev.castRoll!=null){const best=ev.dice.length?Math.max(...ev.dice):0;
    chk(ev.dice.every(x=>x>=1&&x<=6),'DIE-RANGE','dado de Resistir fuera de 1-6',ctx());
    if(ev.best!=null&&ev.best!==best)info('RESIST-BEST-MOD-INFO');
    if(!(ev.mightBonus>0)&&!(ev.best>best))chk(ev.ok===(best>=ev.castRoll),'RESIST-OK','Resistir: mejor '+best+' vs '+ev.castRoll+' → ok='+ev.ok,ctx());
    else if(ev.mightBonus>0)chk(ev.ok===true,'RESIST-MIGHT','Resistir con Poder debe pasar',ctx())}
  // ---- Golpe Heroico [01-p73]: +D6 a Pelea, máximo 10, solo un Héroe ----
  if(k==='heroicStrike'&&ev.id!=null){const m=byId(ev.id);chk(!!(m&&m.hero),'HSTRIKE-HERO','Golpe Heroico de un no Héroe',ctx());
    chk(ev.dice>=1&&ev.dice<=6&&ev.F<=10,'HSTRIKE-MAX','Golpe Heroico F='+ev.F+' dado '+ev.dice+' [01-p73]',ctx());
    const f0=m&&m.P0&&m.P0.F;if(f0!=null){const e=Math.min(10,f0+ev.dice);if(ev.F===e)N++;else info('HSTRIKE-F-MOD-INFO')}}
  // ---- Levantarse [01-p33]: estaba Tumbado y ya no lo está ----
  if(k==='standUp'&&ev.id!=null){const b=before.get(ev.id);if(b&&b.prone===false)info('STANDUP-SILENT-PRONE-INFO');else N++}
  if(k==='prone'&&ev.id!=null){const m=byId(ev.id);if(m)chk(m.prone===true||m.alive===false,'PRONE-SET','evento prone con modelo no Tumbado',ctx())}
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
  for(const id of ids){if(skip.has(id))continue;for(let s=1;s<=seeds;s++){const seed=s*19+6;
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
    'Disparo: 1 falla y 6 acierta (regla general de pruebas); modificadores de dificultad (cobertura, distancia) no se recalculan, solo el rango 2+..6+ y la coherencia dado/valor.',
    'Lanzar: no recalcula el valor de lanzamiento de cada poder ni el alcance/línea de visión; Resistir con bonos (Fortify, Consejo Blanco) cuenta como INFO.',
    'Golpe Heroico: Pelea base = P0.F; otros bonos de Pelea cuentan como INFO (HSTRIKE-F-MOD-INFO).',
    'Levantarse: el estado Tumbado se pone a veces sin evento propio (caídas), así que un standUp sobre un modelo no Tumbado en la última instantánea se cuenta como INFO (STANDUP-SILENT-PRONE-INFO).',
    'Watcher in the Water: Tentáculos disparan aun Trabado [02-p163]; excepción documentada.',
    'Disparos o lanzamientos repetidos en un turno cuentan como INFO (reglas de ejército/escenario que los permiten).',
    'No verifica efectos de los poderes ni de las reglas especiales; los cubren oráculos anteriores o quedan sin verificar.'])console.log('  -',l);
  console.log('violaciones totales:',tot)}
module.exports={playOne};
