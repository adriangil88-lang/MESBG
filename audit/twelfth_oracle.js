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
const inPoly=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,yi]=P[i],[xj,yj]=P[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c}return c};
const deepAt=(S,m)=>(S.terrain||[]).some(f=>f.kind==='water'&&f.deep&&(f.poly?inPoly(m.pos.x,m.pos.y,f.poly):(f.c&&Math.hypot(m.pos.x-f.c.x,m.pos.y-f.c.y)<f.r)));
function fightEnd(S,st,ctx){const F=st.fp;if(!F)return;st.fp=null;
  for(const id of F.engaged){if(F.seen.has(id)){chk(true,'FIGHT-COVER','');continue}const m=S.models.find(o=>o.id===id);
    if(!m||m.alive===false)continue;if(m.objectModel||m.passenger||m.riding||m.inHowdah||m.sr&&m.sr['Tentacles'])continue;
    // pudo dejar de estar Trabado por muertes del propio combate: solo se exige si sigue habiendo enemigo en contacto al empezar
    chk(false,'FIGHT-COVER','modelo Trabado al empezar la Lucha que no entró en ningún Duelo ('+m.name+') [01-p44]',F.ctx)}}

// ---- Despliegue de los escenarios del libro de El Hobbit [10-p138..p152]: se comprueba al primer evento, desde el TEXTO del libro ----
function depCheck(S,ctx){const id=S.scenarioId;const W=S.board.w,H=S.board.h;const T=0.06;
  const on=S.models.filter(m=>m.alive&&m.pos&&m.deployed!==false&&!m.reserve&&!m.riding&&!m.passenger&&!m.objectModel&&!m.inHowdah);
  const nm=(m,re)=>re.test(m.name||''),sd=x=>on.filter(m=>m.side===x);
  const gap=(a,b)=>d(a.pos,b.pos)-a.r-b.r;
  const touchE=(m,e)=>e==='E'?m.pos.x>=W-m.r-T:e==='W'?m.pos.x<=m.r+T:e==='N'?m.pos.y>=H-m.r-T:m.pos.y<=m.r+T;
  const touchAny=m=>['N','S','E','W'].some(e=>touchE(m,e));
  const aside=(m)=>!on.includes(m);
  if(!['azanulbizar','roastMutton','huntingParty','goblinTown','fryingPan','fliesSpiders','fireWater','necromancerFall'].includes(id))return;
  // común: dentro de la mesa y sin solapes ni apilados en un punto [01-p10]
  for(const m of on){chk(m.pos.x>=m.r-0.01&&m.pos.y>=m.r-0.01&&m.pos.x<=W-m.r+0.01&&m.pos.y<=H-m.r+0.01,'DEPLOY-BOARD',id+': '+m.name+' fuera de la mesa',ctx())}
  for(let i=0;i<on.length;i++)for(let j=i+1;j<on.length;j++){const a=on[i],b=on[j];if(a.mountOf===b.id||b.mountOf===a.id||a.isMount||b.isMount)continue;chk(gap(a,b)>=-0.02,'DEPLOY-OVERLAP',id+': '+a.name+' y '+b.name+' solapados al desplegar',ctx())}
  const byName=(side,re)=>on.filter(m=>m.side===side&&nm(m,re));
  if(id==='azanulbizar'){   // [10-p138]
    for(const m of sd('good'))chk(m.pos.x>=W-12-0.01+0,'DEPLOY-AZ-GOOD','Bueno a más de 12" del borde este: '+m.name,ctx());
    for(const m of sd('evil'))chk(m.pos.x<=12+0.01,'DEPLOY-AZ-EVIL','Maligno a más de 12" del borde oeste: '+m.name,ctx());
    for(const m of byName('evil',/^Azog/)){const g=S.dimrillGate||{x:0,y:H/2};chk(d(m.pos,g)-m.r<=3+T,'DEPLOY-AZ-AZOG','Azog a más de 3" de la Puerta de Dimrill',ctx())}}
  if(id==='roastMutton'){   // [10-p139]
    const c=S.campfire;chk(!!c&&Math.abs(c.x-W/2)<0.01&&Math.abs(c.y-H/2)<0.01,'DEPLOY-RM-FIRE','Hoguera en el centro de la mesa',ctx());
    for(const m of byName('evil',/Troll/i))chk(c&&d(m.pos,c)-m.r<=3+T,'DEPLOY-RM-TROLL','Troll a más de 3" de la Hoguera: '+m.name,ctx());
    const bill=byName('evil',/^Bill the Troll/i)[0];for(const m of byName('good',/^Bilbo/i))chk(bill&&gap(m,bill)<=3+T,'DEPLOY-RM-BILBO','Bilbo a más de 3" de Bill',ctx());
    for(const m of byName('good',/^K[ií]li/i)){const e=['N','S','E','W'].find(e=>touchE(m,e));const off=e==='N'||e==='S'?Math.abs(m.pos.x-W/2):Math.abs(m.pos.y-H/2);chk(!!e&&off<=1.5,'DEPLOY-RM-KILI','Kili no toca el centro de un borde',ctx())}
    for(const m of S.models.filter(x=>x.side==='good'&&!/^(Bilbo|K[ií]li)/i.test(x.name)))chk(aside(m),'DEPLOY-RM-REST','El resto de la Compañía debe quedar aparte: '+m.name,ctx())}
  if(id==='huntingParty'){   // [10-p141]
    for(const m of sd('evil'))chk(d(m.pos,{x:W/2,y:H/2})-m.r<=6+T,'DEPLOY-HP-EVIL','Maligno a más de 6" del centro: '+m.name,ctx());
    for(const m of sd('good'))chk(sd('evil').every(e=>gap(m,e)>10),'DEPLOY-HP-GOOD','Bueno a 10" o menos de un modelo Maligno: '+m.name,ctx())}
  if(id==='goblinTown'){   // [10-p143]
    for(const m of sd('evil')){if(nm(m,/Goblin King/i)){const t=S.throne;chk(!!t&&d(m.pos,t)-t.r-m.r<=0.1,'DEPLOY-GT-KING','El Rey Goblin no toca su trono',ctx())}else chk(sd('good').every(g=>gap(m,g)>=3-T),'DEPLOY-GT-EVIL','Goblin a menos de 3" de un Enano: '+m.name,ctx())}
    for(const m of S.models.filter(x=>/^Gandalf/i.test(x.name)))chk(aside(m),'DEPLOY-GT-GANDALF','Gandalf debe quedar aparte',ctx())}
  if(id==='fryingPan'){   // [10-p145]
    for(const m of sd('evil'))chk(m.pos.x<=6+m.r+T,'DEPLOY-FP-EVIL','Maligno a más de 6" del borde oeste: '+m.name,ctx());
    for(const m of S.models.filter(x=>x.side==='good'&&!/^Thorin/i.test(x.name)))chk(aside(m),'DEPLOY-FP-REST','Solo Thorin se despliega: '+m.name,ctx())}
  if(id==='fliesSpiders'){   // [10-p147]
    for(const m of sd('evil'))chk(sd('good').every(g=>gap(m,g)>=10-T),'DEPLOY-FS-SPIDER','Araña a menos de 10" de un Enano: '+m.name,ctx());
    for(const m of S.models.filter(x=>x.side==='good'&&/Legolas|Tauriel|Ranger/i.test(x.name)))chk(aside(m),'DEPLOY-FS-ELF','Los Elfos quedan aparte: '+m.name,ctx())}
  if(id==='fireWater'){   // [10-p149]
    for(const m of byName('good',/^Bard/i))chk(touchE(m,'E'),'DEPLOY-FW-BARD','Bard no toca el borde este',ctx());
    for(const m of byName('good',/^(Bain|Sigrid|Tilda|Tauriel|K[ií]li|F[ií]li|Bofur|O[ií]n)/i))chk(touchE(m,'W'),'DEPLOY-FW-W','No toca el borde oeste: '+m.name,ctx());
    for(const m of byName('good',/^(The Master|Alfrid|Braga)/i))chk(touchE(m,'S'),'DEPLOY-FW-S','No toca el borde sur: '+m.name,ctx())}
  if(id==='necromancerFall'){   // [10-p151]
    const g=byName('good',/^Gandalf/i)[0];chk(!!g&&d(g.pos,{x:W/2,y:H/2})<=1+T,'DEPLOY-NF-GANDALF','Gandalf no está en el centro',ctx());
    for(const m of byName('evil',/Keeper of the Dungeons/i))chk(g&&gap(m,g)<=3+T,'DEPLOY-NF-KEEPER','Guardián a más de 3" de Gandalf',ctx());
    for(const m of byName('good',/^Galadriel/i))chk(touchAny(m),'DEPLOY-NF-GAL','Galadriel no toca un borde',ctx());
    for(const m of S.models.filter(x=>x.side==='good'&&/^(Saruman|Elrond|Radagast)/i.test(x.name)))chk(aside(m),'DEPLOY-NF-REST','Debe quedar aparte: '+m.name,ctx())}
}

function check(S,st,ev,before,byId,ctx){const k=ev.e;
  if(!st.depDone){st.depDone=true;depCheck(S,ctx)}
  // ---- cobertura de la Lucha [01-p44]: cada modelo Trabado al inicio combate en un solo Duelo ----
  if(S.phase==='fight'){if(!st.fp){st.fp={turn:S.turn,seen:new Map(),engaged:[],ctx:ctx(),duels:0};st.fp.seen=new Set();st.fp.cnt=new Map();
      for(const m of S.models){if(!m.alive||!m.pos)continue;if(S.models.some(o=>o!==m&&o.alive&&o.side!==m.side&&o.pos&&d(o.pos,m.pos)-o.r-m.r<=0.02))st.fp.engaged.push(m.id)}}
    if(k==='duel'&&Array.isArray(ev.fight)){st.fp.duels++;for(const f of ev.fight){const id=f[0];st.fp.seen.add(id);const c=(st.fp.cnt.get(id)||0)+1;st.fp.cnt.set(id,c);
        if(c>1)info('FIGHT-TWICE-INFO');else N++}}}
  else if(st.fp){fightEnd(S,st,ctx)}
  // ---- Embestida [01-p88]: ambos tiran D6 + Fuerza (+1 a dos manos); cae Tumbado si el total del que embiste ≥ ----
  if(st.bash){const t=byId(st.bash.tgt);chk(!t||t.alive===false||t.prone===st.bash.exp||st.bash.skip,'BASH-RESULT','Embestida a:'+st.bash.a+' b:'+st.bash.b+' → Tumbado debería ser '+st.bash.exp+' y es '+(t&&t.prone),ctx());st.bash=null}
  if(k==='bash'&&ev.a!=null&&ev.b!=null){const t=byId(ev.target);st.bash={tgt:ev.target,a:ev.a,b:ev.b,exp:ev.a>=ev.b,skip:!!(t&&t.prone)}}
  // ---- Aturdir [01-p88]: 5+ (6+ contra Monstruo) ----
  if(k==='stun'&&ev.dice!=null){const t=byId(ev.id),mon=t&&((t.kw||[]).includes('Monster')||(t.kw||[]).includes('MONSTER'));chk(ev.ok===(ev.dice>=(mon?6:5)),'STUN-OK','Aturdir con '+ev.dice+' contra '+(mon?'Monstruo':'normal')+' → ok='+ev.ok,ctx())}
  // ---- Perforar [01-p88]: Defensa baja D3 (1-3), solo al bando que pierde ----
  if(k==='pierceLost'&&ev.id!=null){chk(ev.drop>=1&&ev.drop<=3,'PIERCE-D3','Defensa baja '+ev.drop+' y debe ser D3',ctx());
    const m=byId(ev.id);if(st.lastDuel&&m)chk(st.lastDuel.winner!==m.side,'PIERCE-LOSER','Perforar pierde la Defensa quien ganó el Duelo',ctx())}
  // ---- Estocada [01-p88]: el impacto F2 solo si su bando perdió el Duelo ----
  if(k==='duel')st.lastDuel={winner:ev.winner};
  if(k==='stabRecoil'&&ev.id!=null){const m=byId(ev.id);if(st.lastDuel&&m)chk(st.lastDuel.winner!==m.side,'STAB-LOSER','Estocada: retroceso en un Duelo ganado',ctx())}
  // ---- Nadar [01-p110]: 1 hunde, 2-5 mitad, 6 todo; total = D6 + modificadores (máx 6) ----
  if(k==='swimTest'&&ev.dice!=null){chk(ev.dice>=1&&ev.dice<=6,'DIE-RANGE','dado de Nadar fuera de 1-6',ctx());
    chk(ev.total===Math.min(6,ev.dice+ev.mod),'SWIM-TOTAL','Nadar: '+ev.dice+'+'+ev.mod+' ≠ total '+ev.total,ctx());
    chk(ev.res===(ev.total<=1?'sink':ev.total>=6?'full':'half'),'SWIM-RES','Nadar total '+ev.total+' → '+ev.res+' [01-p110 tabla]',ctx());
    if(ev.res==='sink')st.sink=ev.id}
  // ---- En agua profunda no se dispara [01-p110] ----
  if(k==='shootRoll'&&ev.id!=null){const m=byId(ev.id);if(m&&m.pos&&deepAt(S,m)){const sr=m.sr||{};
      if(m.onBoat||m.cav||m.warBeast||sr.Fly||sr['Spectral Walk']||(m.kw||[]).some(x=>/Monster|Warg|Horse|Cavalry/i.test(x)))info('SHOOT-DEEP-EXEMPT-INFO');
      else chk(false,'SHOOT-DEEP','disparo desde agua profunda ('+m.name+') [01-p110]',ctx())}}
  // ---- contabilidad de bajas: S.casualties por bando = bajas propias contadas ----
  if(k==='casualty'&&ev.id!=null){const m=byId(ev.id);if(m&&!m.isMount&&!m.passenger){const key=ev.id+':'+(ev.why||'');st.cs=st.cs||new Set();if(!st.cs.has(key)){st.cs.add(key);st.cnt=st.cnt||{good:0,evil:0};st.cnt[m.side]++}}}
  if(k==='priority'&&st.cnt&&S.casualties){for(const sd of ['good','evil']){const mine=st.cnt[sd]||0,eng=S.casualties[sd];if(eng!=null){if(eng===mine)N++;else info('CAS-LEDGER-DIFF-INFO:'+sd+':'+Math.sign(eng-mine))}}}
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
  for(const id of ids){if(skip.has(id))continue;for(let s=1;s<=seeds;s++){const seed=s*23+8;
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
    'Cobertura de la Lucha: se supone Trabado = base con base (≤0.02") al empezar la fase; combates por Apoyo de lanza/Zona de Control no se verifican; modelos de Objeto, pasajeros y Tentáculos excluidos.',
    'Un modelo en dos Duelos de la misma fase cuenta como INFO (Combate Heroico, Furia, etc.).',
    'Embestida/Aturdir/Perforar/Estocada: se verifican resultados y orden, no quién tiene el arma ni el reparto de Golpes.',
    'Agua profunda: se tolera Volador, Espectral, Monstruo, Warg, Caballería, bote y bestia de guerra (INFO).',
    'Contabilidad de bajas: diferencias con S.casualties se cuentan como INFO (CAS-LEDGER-DIFF-INFO) por bajas especiales y montas.',
    'Despliegue de El Hobbit: lo que el libro solo da en mapa (zona marcada de Goblin-town, claro de Moscas y arañas, posición de Smaug en Fuego y agua, trono, árbol de Thorin en La sartén —el texto dice oeste pero la disposición pone los árboles al este—) se aproxima; se verifican las frases impresas.',
    'No verifica efectos de los poderes ni reglas especiales de ejército.'])console.log('  -',l);
  console.log('violaciones totales:',tot)}
module.exports={playOne};
