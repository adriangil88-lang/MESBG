'use strict';
// DECIMOSEXTO ORÁCULO — Disparo: Línea de Visión (muestreo 3D propio), «En medio» [01-p38-40], mover/disparar [01-p36-37], pruebas.
// Uso: node audit/sixteenth_oracle.js [semillas=1] [ids]   Variables: MAXMS, VERBOSE, DBG, SKIP, CHILD=id:seed, NOPROBE=1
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


const LOS=require('../engine/los');const T0=require('../engine/tables');
const engagedIn=(m,id)=>{const a=m.get(id);if(!a||!a.pos||!a.alive)return false;for(const [j,b] of m)if(j!==id&&b.alive&&b.side!==a.side&&b.pos&&d(a.pos,b.pos)-a.r-b.r<=0.02)return true;return false};
// ---- LÍNEA DE VISIÓN [01-p16]: oráculo propio por marcha de rayos (el motor usa muestras discretas) ----
const inPoly=(pt,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const xi=P[i][0],yi=P[i][1],xj=P[j][0],yj=P[j][1];if((yi>pt.y)!==(yj>pt.y)&&pt.x<(xj-xi)*(pt.y-yi)/(yj-yi)+xi)c=!c}return c};
const segInt=(p,q,a,b)=>{const dd=(q.x-p.x)*(b.y-a.y)-(q.y-p.y)*(b.x-a.x);if(Math.abs(dd)<1e-12)return null;const t=((a.x-p.x)*(b.y-a.y)-(a.y-p.y)*(b.x-a.x))/dd,u=((a.x-p.x)*(q.y-p.y)-(a.y-p.y)*(q.x-p.x))/dd;return(t>=0&&t<=1&&u>=0&&u<=1)?t:null};
function rayBlocked(S,a,b,q,e,hz){const p=a.pos,L=Math.hypot(q.x-p.x,q.y-p.y);const hAt=t=>e+(hz-e)*t;
  for(const f of S.terrain||[]){
    if(f.type==='obstacle'&&f.a&&f.b){const t=segInt(p,q,f.a,f.b);if(t!==null&&hAt(t)<=f.h+1e-9)return true}
    else if((f.type==='block'||(f.type==='difficult'&&f.h))&&f.c){if(Math.hypot(p.x-f.c.x,p.y-f.c.y)<f.r||Math.hypot(b.pos.x-f.c.x,b.pos.y-f.c.y)<f.r)continue;
      const N=Math.max(2,Math.ceil(L/0.05));for(let i=0;i<=N;i++){const t=i/N;if(Math.hypot(p.x+(q.x-p.x)*t-f.c.x,p.y+(q.y-p.y)*t-f.c.y)<f.r&&hAt(t)<=f.h+1e-9)return true}}
    else if(f.type==='sight'&&f.poly){if(inPoly(p,f.poly)||inPoly(b.pos,f.poly))continue;const N=Math.max(2,Math.ceil(L/0.05));for(let i=0;i<=N;i++){const t=i/N;const h=hAt(t);if(h>=f.lo&&h<=f.hi&&inPoly({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t},f.poly))return true}}}
  return false}
// fracción de rayos libres hacia el blanco. generoso: peana completa y cuerpo entero; estricto: núcleo (r·0.6, 15%-90% de altura)
function visFrac(S,a,b,strict){const e=(a.height||1)*0.9,H=b.height||1;const rr=strict?b.r*0.6:b.r;const hs=strict?[.15,.35,.55,.75,.9]:[0,.2,.4,.6,.8,1];let n=0,free=0;
  const pts=[{x:b.pos.x,y:b.pos.y}];for(let k=0;k<12;k++){const an=k*Math.PI/6;pts.push({x:b.pos.x+Math.cos(an)*rr,y:b.pos.y+Math.sin(an)*rr})}
  for(const q of pts)for(const hf of hs){n++;if(!rayBlocked(S,a,b,q,e,H*hf))free++}return free/n}
function probeLOS(id,seed){const E2=require('../engine/game');const pg=E2.playGame;E2.playGame=function(){return null};let S;
  try{S=playScenario(id,seed).S}finally{E2.playGame=pg}
  if(!S||!S.terrain||!S.terrain.length)return;const tag=id+'#los';let rs=seed*6151+7;const rnd=()=>{rs=(rs*1103515245+12345)&0x7fffffff;return rs/0x7fffffff};
  const feats=S.terrain.filter(f=>(f.type==='obstacle'&&f.a&&f.b)||(f.type==='sight'&&f.poly)||((f.type==='block'||f.h)&&f.c));
  const ms=S.models.filter(m=>m.alive&&m.pos&&m.deployed!==false&&!m.reserve&&!m.riding&&!m.passenger&&!m.isMount&&!m.objectModel&&!m.invisible);
  if(!feats.length||ms.length<2)return;let n=0;
  for(let t=0;t<500;t++){const f=feats[Math.floor(rnd()*feats.length)];const a=ms[Math.floor(rnd()*ms.length)],b=ms[Math.floor(rnd()*ms.length)];if(a===b||a.sr&&a.sr['Master of Birds'])continue;
    const c=f.type==='obstacle'?{x:(f.a.x+f.b.x)/2,y:(f.a.y+f.b.y)/2}:f.type==='sight'?{x:f.poly.reduce((s,q)=>s+q[0],0)/f.poly.length,y:f.poly.reduce((s,q)=>s+q[1],0)/f.poly.length}:f.c;
    const ang=rnd()*Math.PI*2,da=2+rnd()*5,db=1.5+rnd()*5;const sa=a.pos,sb=b.pos;
    a.pos={x:c.x+Math.cos(ang)*da,y:c.y+Math.sin(ang)*da};b.pos={x:c.x-Math.cos(ang)*db,y:c.y-Math.sin(ang)*db};
    try{const eng=LOS.seen(S,a,b);const g=visFrac(S,a,b,false),st=visFrac(S,a,b,true);n++;const ctx=()=>tag+' '+f.type+':'+(f.kind||'');
      const gap=Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y);
      if(eng)chk(g>0,'LOS-GHOST','el motor ve a '+b.name+' desde '+a.name+' a '+gap.toFixed(1)+'" pero ningún rayo (peana y cuerpo completos) atraviesa «'+(f.kind||f.type)+'» [01-p16]',ctx());
      else chk(st<0.5,'LOS-BLIND','el motor NO ve a '+b.name+' desde '+a.name+' a '+gap.toFixed(1)+'" y el '+Math.round(st*100)+'% de los rayos al núcleo del blanco están libres ('+(f.kind||f.type)+' h'+f.h+') [01-p16]',ctx());
      if(eng&&g<0.05)info('LOS-BORDE-INFO')}catch(er){viol('CRASH',tag+' '+er.message.slice(0,90))}
    a.pos=sa;b.pos=sb}
  CNT['LOS-PARES-INFO']=(CNT['LOS-PARES-INFO']||0)+n}

// Sondeo dirigido de disparo a través de terreno: tirador y blanco a ambos lados de un obstáculo (En medio de terreno [01-p38-39])
function probeShoot(id,seed){const E2=require('../engine/game');const pg=E2.playGame;E2.playGame=function(){return null};let S;
  try{S=playScenario(id,seed).S}finally{E2.playGame=pg}
  if(!S||!S.terrain)return;const obs=S.terrain.filter(f=>f.type==='obstacle'&&f.a&&f.b&&!f.gate&&(f.h===undefined||f.h<=2));if(!obs.length)return;
  const st=instrument(S,id+'#itw');let rs=seed*7919+3;const rnd=()=>{rs=(rs*1103515245+12345)&0x7fffffff;return rs/0x7fffffff};
  const shooters=S.models.filter(m=>m.alive&&m.pos&&!m.reserve&&!m.riding&&!m.cav&&!m.sureShot&&!m.sr['Master of Birds']&&!m.objectModel&&!m.siege);for(const m of shooters)if(!m.missile||!T0.MISSILE[m.missile]||T0.MISSILE[m.missile].type==='thrown')m.missile='Bow';
  const targets=S.models.filter(m=>m.alive&&m.pos&&!m.reserve&&!m.riding&&!m.invisible);let n=0;
  S.phase='shoot';
  for(let t=0;t<120&&shooters.length;t++){const f=obs[Math.floor(rnd()*obs.length)];const a=shooters[Math.floor(rnd()*shooters.length)];const cand=targets.filter(x=>x.side!==a.side&&x.alive);if(!a.alive||!cand.length)continue;const b=cand[Math.floor(rnd()*cand.length)];
    const mx=(f.a.x+f.b.x)/2,my=(f.a.y+f.b.y)/2,dx=f.b.x-f.a.x,dy=f.b.y-f.a.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;const sa=a.pos,sb=b.pos;
    a.pos={x:mx+nx*(1.5+rnd()*2),y:my+ny*(1.5+rnd()*2)};b.pos={x:mx-nx*(1.5+rnd()*2),y:my-ny*(1.5+rnd()*2)};const sh0=a.height;a.height=Math.max(a.height||1,(f.h||1)*1.4+0.6);a.fired=false;a.moved=0;a.jumped=false;a.noShootTurn=-1;
    st.prev=null;try{n++;const rr=E2.shootT(S,a,b);const k='ITW-SONDEO-INFO:'+(rr&&rr.ok?'OK':'NO:'+((rr&&rr.why)||'?').slice(0,24));CNT[k]=(CNT[k]||0)+1}catch(er){if(er.timeout)break;viol('CRASH','probeShoot '+er.message.slice(0,90),id)}
    a.pos=sa;b.pos=sb;a.height=sh0}
  CNT['ITW-SONDEO-INFO']=(CNT['ITW-SONDEO-INFO']||0)+n}
function finalCheck(S,tag){}
const ITW_KIND={fortification:5,window:5,door:5,wall:4,rock:4,trunk:4,fence:4,model:4,flimsy:3,bush:3,crop:3,hedge:3};
function check(S,st,ev,before,byId,ctx){const k=ev.e;
  st.jumped=st.jumped||{};if(st.lp!==S.turn+':'+S.phase){st.lp=S.turn+':'+S.phase;if(S.phase==='move'||S.phase==='priority')st.jumpedT=st.jumpedT||{};if(S.phase==='move')st.jumpedT={}}
  if(/^(jump|leap|climb|swim)Test$/.test(k)&&S.phase==='move'){st.jumpedT=st.jumpedT||{};st.jumpedT[ev.id]=k}
  // ---- «En medio» [01-p38-40] ----
  if(k==='inTheWay'||k==='inTheWayReroll'||k==='inTheWayCombat'||k==='chariotInTheWay'){
    chk(st.shot&&st.shot.hit&&st.shot.turn===S.turn,'ITW-AFTER-HIT','«En medio» sin un disparo impactado previo [01-p38]',ctx());
    chk(ev.dice>=1&&ev.dice<=6,'ITW-DIE','dado '+ev.dice+' fuera de 1-6',ctx())}
  if(k==='inTheWay'){const sh=st.shot;
    chk(ev.pass===(ev.dice+(ev.mightBonus||0)>=ev.need),'ITW-PASS','En medio: dado '+ev.dice+(ev.mightBonus?'+'+ev.mightBonus+' (Poder)':'')+' contra '+ev.need+'+ → pass='+ev.pass+' [01-p38]',ctx());
    if(ev.id!==undefined){chk(ev.need===4,'ITW-NEED-MODEL','modelo En medio con umbral '+ev.need+'+ (siempre 4+) [01-p38]',ctx());
      const n=byId(ev.id);if(sh&&n){chk(!(sh.side==='good'&&n.side==='good'&&!sh.sure&&!sh.smaug),'ITW-GOOD-FRIEND','un Bueno dispara con un Bueno «'+n.name+'» En medio [01-p38 Modelos en medio]',ctx());
        const sp=sh.pos0,tp=sh.tpos;if(sp&&tp){const L=Math.hypot(tp.x-sp.x,tp.y-sp.y)||1e-9;const tt=((n.pos.x-sp.x)*(tp.x-sp.x)+(n.pos.y-sp.y)*(tp.y-sp.y))/(L*L);const perp=Math.abs((n.pos.x-sp.x)*(tp.y-sp.y)-(n.pos.y-sp.y)*(tp.x-sp.x))/L;
          const tc=Math.max(0,Math.min(1,tt)),dseg=Math.hypot(n.pos.x-(sp.x+(tp.x-sp.x)*tc),n.pos.y-(sp.y+(tp.y-sp.y)*tc));chk(dseg<=n.r+0.05,'ITW-GEOM','«'+n.name+'» está En medio pero queda a '+dseg.toFixed(2)+'" de la trayectoria (peana r='+n.r+') (t='+tt.toFixed(2)+') [01-p38]',ctx());
          if(sh.lastD!==undefined)chk(tt*L>=sh.lastD-0.05,'ITW-ORDER','En medio no empieza por lo más cercano al tirador [01-p38]',ctx());sh.lastD=tt*L}}}
    else{const need=ITW_KIND[ev.terrain]||ITW_KIND[(ev.terrain||'').toLowerCase()];if(need!==undefined)chk(ev.need===need,'ITW-NEED-TERRAIN','terreno «'+ev.terrain+'» con umbral '+ev.need+'+ (debe ser '+need+'+) [01-p38]',ctx());else info('ITW-KIND-INFO:'+ev.terrain);
      chk(ev.need>=3&&ev.need<=5,'ITW-NEED-RANGE','umbral de terreno '+ev.need+' fuera de 3-5',ctx())}
    if(!ev.pass&&st.shot)st.shot.blocked=true;
    else if(st.shot&&st.shot.blocked)chk(false,'ITW-AFTER-BLOCK','continúa el disparo tras fallar En medio [01-p38]',ctx())}
  if(k==='inTheWayCombat'){const sh=st.shot;if(sh){const tg=byId(sh.target);chk(!!tg&&engagedIn(sh.snapT||before,sh.target),'ITW-COMBAT-ENG','En medio de combate con un blanco no Trabado [01-p40]',ctx())}}
  if(k==='shootRoll'&&typeof ev.target==='number'){const sh=byId(ev.id),tg=byId(ev.target);
    if(sh&&tg&&sh.pos&&tg.pos){
      st.shot={hit:ev.hit,turn:S.turn,side:sh.side,sure:!!sh.sureShot,smaug:/^Smaug/i.test(tg.name)&&!!(S.scenarioHooks&&S.scenarioHooks.dragonShot),target:ev.target,pos0:{x:sh.pos.x,y:sh.pos.y},tpos:{x:tg.pos.x,y:tg.pos.y},tr:tg.r,snapT:before,id:ev.id};
      chk(ev.dice>=1&&ev.dice<=6,'SHOOT-DIE','dado '+ev.dice,ctx());
      chk(!(st.jumpedT&&st.jumpedT[ev.id]),'SHOOT-AFTER-TEST',sh.name+' dispara tras intentar '+(st.jumpedT&&st.jumpedT[ev.id])+' en el Movimiento [01-p36-37]',ctx());
      // Línea de Visión independiente al disparar
      if(S.terrain&&S.terrain.length&&!sh.sr['Master of Birds']&&!tg.invisible){const g=visFrac(S,sh,tg,false);const sk=(sh.weapon&&sh.weapon.tentacle)||sh.boltMode;if(!sk)chk(g>0,'SHOOT-LOS',sh.name+' dispara a '+tg.name+' sin ningún rayo libre (LdV) [01-p37]',ctx())}}}
  else if(!/^(inTheWay|inTheWayReroll|inTheWayCombat|chariotInTheWay|wound|casualty|reroll|reroll1|cavHit|mountFlees|courage|woundRoll|saveRoll|fate|hurt|prone|shootRoll)$/.test(k)){if(k!=='shootRoll')st.shot=st.shot&&k==='priorityRoll'?null:st.shot}
}
function playOne(id,seed){const tag=id+'#'+seed;const cg=E.createGame;let st=null;
  E.createGame=function(o){const S=cg.apply(this,arguments);st=instrument(S,tag);return S};
  const t0=Date.now();let r;
  try{r=playScenario(id,seed,(()=>{const {Policy}=require('../ai/policy');const p=new Policy();p.rng=require('../engine/rng').makeRng(seed*13+5);return p})())}
  catch(er){E.createGame=cg;if(er.timeout){info('TIMEOUT-INFO');return{ms:Date.now()-t0,timeout:true}}viol('CRASH',tag+': '+er.message.slice(0,140));return null}
  finally{E.createGame=cg}
  try{finalCheck(r.S,tag)}catch(er){viol('ORACLE-CRASH','finalCheck '+er.message)}
  return{S:r.S,ms:Date.now()-t0}}

if(require.main===module&&process.env.CHILD){const [id,seed]=process.env.CHILD.split(':');const r=playOne(id,+seed);if(!process.env.NOPROBE)try{{probeLOS(id,+seed);probeShoot(id,+seed)}}catch(er){viol('ORACLE-CRASH','probe '+er.message.slice(0,100))}
  process.stdout.write('@@'+JSON.stringify({N,COV,CNT,V,events:r&&r.S?r.S.events.length:0,ms:r?r.ms:0,timeout:!!(r&&r.timeout)})+'\n')}
else if(require.main===module){const seeds=+process.argv[2]||1;const sel=process.argv[3]||'all';const ids=sel==='all'?Object.keys(X.SC).sort():sel.split(',');
  const cp=require('child_process');const skip=new Set((process.env.SKIP||'pelennor').split(','));let games=0,events=0;const t0=Date.now();const to=[];
  for(const id of ids){if(skip.has(id))continue;for(let s=1;s<=seeds;s++){const seed=s*37+14;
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
    'Línea de Visión: el oráculo muestrea rayos 3D propios (ojo a 0.9·altura; peana completa × 6 alturas) contra obstáculos lineales, bloques circulares y polígonos de vista; solo se comprueba en un sentido con banda de tolerancia (GHOST: el motor ve y NINGÚN rayo pasa; BLIND: el motor no ve y ≥50% de los rayos al núcleo están libres). El umbral exacto de visibilidad del motor (muestras discretas) no se recalcula.',
    'LdV: se exentan Maestro de Aves (Radagast), modelos invisibles, montados/pasajeros/objetos, y las reglas de Sigilo/Pasos Sigilosos [01-p107] (a >6" solo con vista despejada) no se recalculan; polígonos de tipo agua/río no bloquean la vista.',
    '«En medio»: se verifican umbral (4+ modelos; 5/4/3+ terreno según clase), pase = dado + Poder ≥ umbral, solo tras impacto, orden de cercanía al tirador, geometría (el modelo está cerca de la trayectoria), Buenos sin amigo En medio (salvo Smaug en Defensa de Lake-town, [doc10-p150]) y combate en curso para disparos a trabados. No se verifica la elección de camino 1-3/4+ del jugador (disputa de ruta) ni la herida concreta del modelo golpeado.',
    'Terreno En medio: tipos desconocidos (seat, keep, tomb) se cuentan como INFO sin umbral; el trazado terreno-modelo se ordena por el motor, el oráculo solo comprueba el orden entre modelos.',
    'Mover y disparar: SHOOT-AFTER-TEST (Salto/Salto largo/Trepar/Nadar en el Movimiento, aunque sea con 6) y la mitad de Movimiento ya se cubre en el 8º oráculo (SHOOT-MOVED); aquí no se repite.',
    'No se verifica la tirada de impactar por tabla de Puntería (cubierta en oráculos anteriores) ni armas arrojadizas/de asedio (oráculos de asedio).'])console.log('  -',l);
  console.log('violaciones totales:',tot)}
module.exports={playOne};
