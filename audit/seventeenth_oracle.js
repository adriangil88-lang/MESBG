'use strict';
// DECIMOSÉPTIMO ORÁCULO — Tumbado [01-p33-34] (altura mitad para la Línea de Visión, saltar sobre un Tumbado, no carga), Caídas [01-p31-32] (impactos F3 por pulgada), descenso y pruebas.
// Uso: node audit/seventeenth_oracle.js [semillas=1] [ids]   Variables: MAXMS, VERBOSE, DBG, SKIP, CHILD=id:seed, NOPROBE=1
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

function visFracP(S,a,b,strict){const Ha=(a.height||1)*(a.prone?.5:1),H=(b.height||1)*(b.prone?.5:1);const e=Ha*0.9;const rr=strict?b.r*0.6:b.r;const hs=strict?[.15,.35,.55,.75,.9]:[0,.2,.4,.6,.8,1];let n=0,free=0;
  const pts=[{x:b.pos.x,y:b.pos.y}];for(let k=0;k<12;k++){const an=k*Math.PI/6;pts.push({x:b.pos.x+Math.cos(an)*rr,y:b.pos.y+Math.sin(an)*rr})}
  for(const q of pts)for(const hf of hs){n++;if(!rayBlocked(S,a,b,q,e,H*hf))free++}return free/n}
const setup=(id,seed)=>{const E2=require('../engine/game');const pg=E2.playGame;E2.playGame=function(){return null};try{return playScenario(id,seed).S}finally{E2.playGame=pg}};
// Línea de Visión con modelos Tumbados: se consideran de la MITAD de su altura [01-p33 «Prone models and Line of Sight»]
function probeProneLOS(id,seed){const S=setup(id,seed);if(!S||!S.terrain||!S.terrain.length)return;const tag=id+'#prone-los';let rs=seed*4099+5;const rnd=()=>{rs=(rs*1103515245+12345)&0x7fffffff;return rs/0x7fffffff};
  const feats=S.terrain.filter(f=>(f.type==='obstacle'&&f.a&&f.b)||(f.type==='sight'&&f.poly)||((f.type==='block'||f.h)&&f.c));
  const ms=S.models.filter(m=>m.alive&&m.pos&&m.deployed!==false&&!m.reserve&&!m.riding&&!m.passenger&&!m.isMount&&!m.objectModel&&!m.invisible&&!m.cav);
  if(!feats.length||ms.length<2)return;let n=0;
  for(let t=0;t<500;t++){const f=feats[Math.floor(rnd()*feats.length)];const a=ms[Math.floor(rnd()*ms.length)],b=ms[Math.floor(rnd()*ms.length)];if(a===b||a.sr&&a.sr['Master of Birds'])continue;
    const c=f.type==='obstacle'?{x:(f.a.x+f.b.x)/2,y:(f.a.y+f.b.y)/2}:f.type==='sight'?{x:f.poly.reduce((s,q)=>s+q[0],0)/f.poly.length,y:f.poly.reduce((s,q)=>s+q[1],0)/f.poly.length}:f.c;
    const ang=rnd()*Math.PI*2,da=1+rnd()*5,db=1+rnd()*5;const sa=a.pos,sb=b.pos,pa=a.prone,pb=b.prone;
    a.pos={x:c.x+Math.cos(ang)*da,y:c.y+Math.sin(ang)*da};b.pos={x:c.x-Math.cos(ang)*db,y:c.y-Math.sin(ang)*db};
    // muro bajo sintético entre ambos (altura 0.55-0.95): es donde la mitad de altura del Tumbado cambia el resultado
    const wl=t%2===0?{type:'obstacle',kind:'wall',scalable:false,h:0.55+rnd()*0.4,elevated:false}:null;
    if(wl){const tt=0.3+rnd()*0.4,px=a.pos.x+(b.pos.x-a.pos.x)*tt,py=a.pos.y+(b.pos.y-a.pos.y)*tt,dx=b.pos.x-a.pos.x,dy=b.pos.y-a.pos.y,L2=Math.hypot(dx,dy)||1;wl.a={x:px-dy/L2*6,y:py+dx/L2*6};wl.b={x:px+dy/L2*6,y:py-dx/L2*6};S.terrain.push(wl)}
    const mode=t%3;a.prone=mode===0||mode===2;b.prone=mode===1||mode===2;   // observador, blanco o ambos Tumbados
    try{const eng=LOS.seen(S,a,b);const g=visFracP(S,a,b,false),st=visFracP(S,a,b,true);n++;const ctx=()=>tag+' '+f.type+':'+(f.kind||'')+' '+(a.prone?'obs-tumbado ':'')+(b.prone?'blanco-tumbado':'');
      const gap=Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y);
      if(eng)chk(g>0,'PRONE-LOS-GHOST','el motor ve a '+b.name+(b.prone?' (Tumbado)':'')+' desde '+a.name+(a.prone?' (Tumbado)':'')+' a '+gap.toFixed(1)+'" pero con la mitad de altura ningún rayo pasa «'+(wl?'muro bajo h'+wl.h.toFixed(2):(f.kind||f.type)+' h'+f.h)+'» [01-p33]',ctx());
      else chk(st<0.5,'PRONE-LOS-BLIND','el motor NO ve y el '+Math.round(st*100)+'% de los rayos están libres con la mitad de altura ('+(wl?'muro bajo h'+wl.h.toFixed(2):(f.kind||f.type)+' h'+f.h)+') [01-p33]',ctx())}catch(er){viol('CRASH',tag+' '+er.message.slice(0,90))}
    if(wl)S.terrain.pop();a.pos=sa;b.pos=sb;a.prone=pa;b.prone=pb}
  CNT['PRONE-LOS-PARES-INFO']=(CNT['PRONE-LOS-PARES-INFO']||0)+n}
// Caídas [01-p31-32]: llamada dirigida a la función del motor con alturas de caída y de modelo variadas
function probeFall(id,seed){const S=setup(id,seed);if(!S)return;const TR=require('../engine/terrain');const st=instrument(S,id+'#fall');
  const ms=S.models.filter(m=>m.alive&&m.pos&&!m.cav&&!m.mount&&!m.reserve&&!m.riding&&!m.objectModel);if(!ms.length)return;let rs=seed*977+1;const rnd=()=>{rs=(rs*1103515245+12345)&0x7fffffff;return rs/0x7fffffff};let n=0;
  for(let t=0;t<40;t++){const m=ms[Math.floor(rnd()*ms.length)];if(!m.alive)continue;const H=m.height||1;const drop=[0.5*H,H,H+0.4,H+1,H+2.5,H+4,2*H+1][t%7]*(0.8+rnd()*0.4);const calls=[];st.prev=null;m.prone=false;
    try{const r=TR.fallDamage(S,m,drop,(S2,x,str)=>{calls.push([x.id,str])});n++;const tag=id+'#fall d='+drop.toFixed(2)+' H='+H;
      const exp=drop>H+1e-9?1+Math.floor(drop-H+1e-9):0;
      chk(m.prone===true,'FALL-PRONE','el modelo que cae queda Tumbado [01-p32]',tag);
      chk(calls.length===exp,'FALL-HITS','cae '+drop.toFixed(2)+'" con altura '+H+': impactos '+calls.length+', debe haber '+exp+' (uno más otro por cada 1" extra) [01-p32]',tag);
      chk(calls.every(c=>c[1]===3),'FALL-STR','los impactos de caída son de Fuerza 3 [01-p32]',tag)}catch(er){viol('CRASH','probeFall '+er.message.slice(0,90))}
    m.prone=false}
  CNT['FALL-SONDEO-INFO']=(CNT['FALL-SONDEO-INFO']||0)+n}

// Saltar sobre un Tumbado [01-p34]: llamadas dirigidas con un Tumbado enemigo y con uno amigo
function probeJumpProne(id,seed){const S=setup(id,seed);if(!S)return;const E2=require('../engine/game');const st=instrument(S,id+'#pj');S.phase='move';
  const ms=S.models.filter(m=>m.alive&&m.pos&&!m.reserve&&!m.riding&&!m.objectModel&&!m.siege);if(ms.length<3)return;let rs=seed*1291+9;const rnd=()=>{rs=(rs*1103515245+12345)&0x7fffffff;return rs/0x7fffffff};let n=0;
  for(let t=0;t<400;t++){const m=ms[Math.floor(rnd()*ms.length)],o=ms[Math.floor(rnd()*ms.length)];if(m===o||!m.alive||!o.alive||m.cav!==o.cav&&false)continue;if(t%2===0&&m.side===o.side)continue;if(t%2===1&&m.side!==o.side)continue;
    const sm=m.pos,so=o.pos,mv=m.moved,ma=m.moveAllow,pp=o.prone,jm=m.jumped;const ang=rnd()*Math.PI*2,dd=2+rnd()*2;
    // a un lugar despejado: lejos de todo lo demás
    const base={x:24,y:24};m.pos={x:base.x,y:base.y};o.pos={x:base.x+Math.cos(ang)*dd,y:base.y+Math.sin(ang)*dd};o.prone=true;m.prone=false;m.moved=0;m.moveAllow=m.P.Mv||6;m.jumped=false;
    const others=S.models.filter(x=>x!==m&&x!==o&&x.alive&&x.pos&&Math.hypot(x.pos.x-24,x.pos.y-24)<8);const saved=others.map(x=>x.pos);others.forEach(x=>x.pos={x:-50,y:-50});
    st.prev=null;try{const ok=E2.jumpProneT(S,m,o);n++;CNT['PJ-RES-INFO:'+(ok?'hecho':'no')]=(CNT['PJ-RES-INFO:'+(ok?'hecho':'no')]||0)+1}catch(er){if(er.timeout)break;viol('CRASH','probeJumpProne '+er.message.slice(0,90),id)}
    others.forEach((x,i)=>x.pos=saved[i]);m.pos=sm;o.pos=so;m.moved=mv;m.moveAllow=ma;o.prone=pp;m.jumped=jm}
  CNT['PJ-SONDEO-INFO']=(CNT['PJ-SONDEO-INFO']||0)+n}
function finalCheck(S,tag){}
function check(S,st,ev,before,byId,ctx){const k=ev.e;
  if(/^(jumpTest)$/.test(k))st.lastJump={id:ev.id,dice:ev.dice,res:ev.res,turn:S.turn};
  if(k==='fall'){const m=byId(ev.id);chk(!m||!m.alive||m.prone===true,'FALL-PRONE-EV','caída sin dejar al modelo Tumbado [01-p32]',ctx());chk(ev.drop>=0,'FALL-DROP','caída con altura negativa',ctx())}
  if(k==='fallDmg'){const m=byId(ev.id);const H=ev.H;
    if(m&&!m.mount)chk(Math.abs(H-(m.height||1))<1e-6,'FALL-H','altura usada '+H+' ≠ la del modelo '+(m.height||1),ctx());
    const exp=ev.drop>H+1e-9?1+Math.floor(ev.drop-H+1e-9):0;
    if(exp===0)chk(ev.done===0&&!ev.died,'FALL-NODMG','cae '+ev.drop.toFixed(2)+'" ≤ su altura '+H+' y sufre daño [01-p32]',ctx());
    else chk(ev.done===exp||(ev.died&&ev.done<exp&&ev.done>=1),'FALL-DMG','cae '+ev.drop.toFixed(2)+'" con altura '+H+': impactos F3 '+ev.done+' (esperados '+exp+') [01-p32]',ctx())}
  if(k==='jumpProne'||k==='jumpProneCharge'){const lj=st.lastJump&&Object.assign({},st.lastJump),t=byId(k==='jumpProne'?ev.over:ev.target),m=byId(ev.id);
    if(lj){const jm=byId(lj.id),sr=(jm&&jm.sr)||{};lj.dice=Math.min(6,lj.dice+(sr['Cave Dweller']?1:0)+(sr['Supreme Agility']?2:0))}   // [01-p105] Habitante de Cuevas +1, Agilidad Suprema +2 (el dado nunca pasa de 6)
    chk(!!lj&&lj.id===ev.id&&lj.turn===S.turn,'PJ-TEST','saltar sobre un Tumbado sin prueba de Saltar previa [01-p34]',ctx());
    chk(!!t&&t.prone===true,'PJ-TARGET','se salta sobre un modelo que no está Tumbado [01-p34]',ctx());
    if(m&&t){const g=Math.hypot(m.pos.x-t.pos.x,m.pos.y-t.pos.y)-m.r-t.r;chk(g>=-0.01&&g<=0.06,'PJ-CONTACT','tras '+(k==='jumpProne'?'saltar':'fallar y cargar')+' la distancia al Tumbado es '+g.toFixed(2)+'" [01-p34: lo más cerca posible sin contacto / carga]',ctx())}
    if(lj){if(k==='jumpProne')chk(lj.dice>=2,'PJ-PASS','salta sobre el Tumbado con un '+lj.dice+' (2-6 pasa, 1 falla) [01-p34]',ctx());
      else{chk(lj.dice===1,'PJ-FAIL','carga forzada al Tumbado sin sacar 1 ('+lj.dice+') [01-p34]',ctx());chk(t&&m&&t.side!==m.side,'PJ-ENEMY','solo un 1 contra un ENEMIGO Tumbado obliga a cargar [01-p34]',ctx())}}}
  if(k==='move'&&ev.id!=null&&ev.kind==='charge'){const b=before.get(ev.id);if(b&&b.prone)chk(!!st.stoodT&&st.stoodT[ev.id]===S.turn,'PRONE-CHARGE','un modelo Tumbado carga sin haberse levantado antes en este Movimiento [01-p33]',ctx())}
  if(k==='standUp'){st.stoodT=st.stoodT||{};st.stoodT[ev.id]=S.turn}
  if(k==='shootRoll'&&typeof ev.id==='number'){const b=before.get(ev.id);if(b)chk(!b.prone,'PRONE-SHOOT','un Tumbado dispara [01-p37]',ctx())}
}
function playOne(id,seed){const tag=id+'#'+seed;const cg=E.createGame;let st=null;
  E.createGame=function(o){const S=cg.apply(this,arguments);st=instrument(S,tag);return S};
  const t0=Date.now();let r;
  try{r=playScenario(id,seed,(()=>{const {Policy}=require('../ai/policy');const p=new Policy();p.rng=require('../engine/rng').makeRng(seed*13+5);return p})())}
  catch(er){E.createGame=cg;if(er.timeout){info('TIMEOUT-INFO');return{ms:Date.now()-t0,timeout:true}}viol('CRASH',tag+': '+er.message.slice(0,140)+' '+String(er.stack).split('\n')[1]);return null}
  finally{E.createGame=cg}
  try{finalCheck(r.S,tag)}catch(er){viol('ORACLE-CRASH','finalCheck '+er.message)}
  return{S:r.S,ms:Date.now()-t0}}

if(require.main===module&&process.env.CHILD){const [id,seed]=process.env.CHILD.split(':');const r=playOne(id,+seed);if(!process.env.NOPROBE)try{{probeProneLOS(id,+seed);probeFall(id,+seed);probeJumpProne(id,+seed)}}catch(er){viol('ORACLE-CRASH','probe '+er.message.slice(0,100))}
  process.stdout.write('@@'+JSON.stringify({N,COV,CNT,V,events:r&&r.S?r.S.events.length:0,ms:r?r.ms:0,timeout:!!(r&&r.timeout)})+'\n')}
else if(require.main===module){const seeds=+process.argv[2]||1;const sel=process.argv[3]||'all';const ids=sel==='all'?Object.keys(X.SC).sort():sel.split(',');
  const cp=require('child_process');const skip=new Set((process.env.SKIP||'pelennor').split(','));let games=0,events=0;const t0=Date.now();const to=[];
  for(const id of ids){if(skip.has(id))continue;for(let s=1;s<=seeds;s++){const seed=s*41+16;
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
    'Tumbado y LdV: muestreo de rayos propio con la mitad de altura para observador y blanco Tumbado, en pares reubicados junto a terreno; mismas bandas de tolerancia que el 16.º oráculo (GHOST/BLIND). Los modelos no bloquean la vista salvo por En medio.',
    'Caídas: sondeo dirigido de la función de daño (impactos = 1 + ⌊caída − altura⌋ si la caída supera la altura, F3 cada uno, queda Tumbado); no se verifica la tirada de herir de cada impacto (cubierta en el 8.º oráculo) ni el reparto jinete/montura de la Caballería [01-p59] (15.º oráculo).',
    'Saltar sobre un Tumbado: tirada previa, contacto/cercanía final, 1 = carga solo contra enemigos; el aterrizaje exacto detrás del Tumbado y la ausencia de Zona de Control del Tumbado (hasCZ) no se recalculan de forma independiente.',
    'Gatear y levantarse (coste, orden) ya se verifican en el 14.º oráculo; descender sin penalización hasta la altura propia y Trepar hacia abajo no se verifican aparte (sin superficies elevadas en los mapas).'])console.log('  -',l);
  console.log('violaciones totales:',tot)}
module.exports={playOne};
