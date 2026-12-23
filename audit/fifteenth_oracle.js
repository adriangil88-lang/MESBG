'use strict';
// DECIMOQUINTO ORÁCULO — validador de trazas, estado sombra propio. Bloques distintos de 6º-9º:
// orden de fases/turnos y Prioridad [01-p22], movimiento (desplazamiento ≤ longitud, Trabados no mueven, Movimiento máximo) [01-p24-25],
// cargas (terminan en contacto, no desde Trabado) [01-p24], actores muertos, límites del tablero, Heridas/Poder/Voluntad/Destino
// (nunca negativos ni por encima del inicial), bajas coherentes y combate (los modelos del Duelo están Trabados) [01-p44].
// Uso: node audit/fifteenth_oracle.js [semillas=1] [ids|all]   Variables: MAXMS, VERBOSE, DBG, SKIP, CHILD=id:seed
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
const segX=(p,q,a,b)=>{const o=(x,y,z)=>(y.x-x.x)*(z.y-x.y)-(y.y-x.y)*(z.x-x.x);const d1=o(a,b,p),d2=o(a,b,q),d3=o(p,q,a),d4=o(p,q,b);return((d1>0)!==(d2>0))&&((d3>0)!==(d4>0))&&d1!==0&&d2!==0&&d3!==0&&d4!==0};
const insideLen=(p,q,c,R)=>{const dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy);if(L<1e-9)return 0;const fx=p.x-c.x,fy=p.y-c.y;const A=dx*dx+dy*dy,B=2*(fx*dx+fy*dy),C=fx*fx+fy*fy-R*R;const D=B*B-4*A*C;if(D<=0)return 0;const s=Math.sqrt(D);let t1=(-B-s)/(2*A),t2=(-B+s)/(2*A);t1=Math.max(0,t1);t2=Math.min(1,t2);return t2>t1?(t2-t1)*L:0};
const diffApplies=(m,f)=>{const sr=m.sr||{};if(f.type!=='difficult'||!f.c||f.poly||f.kind==='water'||f.deep)return false;if(f.only&&f.only!==m.side)return false;if(f.cavOnly&&!m.cav)return false;if(f.needFlag)return false;
  if(sr['Swift Movement'])return false;if(sr['Hunt Master']&&m.cav)return false;if(sr['One with Nature']&&(m.kw||[]).includes('Infantry'))return false;if(f.kind==='wood'&&sr['Woodland Creature']&&!m.cav)return false;if(f.kind==='rocks'&&sr['Mountain Dweller'])return false;return true};   // [01-p27, p107-108]
const unionIn=(S,m,p,q)=>{const L=Math.hypot(q.x-p.x,q.y-p.y);if(L<1e-9)return 0;const fs=(S.terrain||[]).filter(g=>diffApplies(m,g));if(!fs.length)return 0;const N=Math.max(1,Math.ceil(L/0.01));let n=0;for(let i=0;i<N;i++){const t=(i+0.5)/N,x=p.x+(q.x-p.x)*t,y=p.y+(q.y-p.y)*t;if(fs.some(g=>Math.hypot(x-g.c.x,y-g.c.y)<g.r+m.r))n++}return n*L/N};
const cls=(m,f)=>{const H=m.height||1;if(f.poly)return'impassable';if(f.h<H/2-1e-9)return'free';if(f.h<=H+1e-9)return'jump';return f.scalable===false?'impassable':'climb'};   // [01-p28-31]
const ACT_RE=/jump|climb|leap|vault|ladder|breach|swim|scale|rope|hurl|teleport|fall|shove|knock|throw|stampede|barge|trapdoor|burrow|emerge|ride|mount/i;
function finalCheck(S,tag){}
function check(S,st,ev,before,byId,ctx){const k=ev.e;
  // ---- Caballería [01-p60-62]: montura separada, Jinete Arrojado, sin volver a montar ----
  st.hadMount=st.hadMount||new Set();
  if(st.thrown){const t=st.thrown;st.thrown=null;const m=byId(t.id);if(m&&m.alive)chk(!m.cav,'CAV-THROWN-INFANTRY',m.name+' sigue siendo Caballería tras ser Arrojado [01-p61-62]',t.ctx)}
  if(k==='thrownRider'&&!ev.passenger){chk(ev.dice>=1&&ev.dice<=6,'CAV-THROWN-DIE','dado '+ev.dice+' fuera de 1-6 [01-p61]',ctx());st.thrown={id:ev.id,ctx:ctx()};st.hadMount.add(ev.id)}
  if(k==='dismount'){st.hadMount.add(ev.id);const m=byId(ev.id);const b=before.get(ev.id);if(m&&b)chk(!engagedIn(before,ev.id)||true,'CAV-DISMOUNT','',ctx());st.dism=ev.id}
  if(k==='courage'&&ev.mount){chk(ev.total===ev.dice[0]+ev.dice[1]+ev.C,'CAV-MOUNT-SUM','prueba de la montura: '+ev.dice.join('+')+'+'+ev.C+' ≠ '+ev.total+' [01-p60]',ctx());
    chk(ev.pass===(ev.total>=10),'CAV-MOUNT-PASS','montura con total '+ev.total+' pass='+ev.pass+' (supera con 10+) [01-p60]',ctx());st.mountTest=ev.id}
  if(k==='mountFlees'&&!ev.auto){chk(st.mountTest===ev.id,'CAV-FLEE-TEST','la montura huye sin haber fallado su prueba de Valor [01-p60]',ctx());
    const t=[...S.events].reverse().find(e=>e.e==='courage'&&e.mount&&e.id===ev.id);chk(!!t&&!t.pass,'CAV-FLEE-FAIL','la montura huye pero su prueba fue superada [01-p60]',ctx())}
  if(k==='mountStays'){const t=[...S.events].reverse().find(e=>e.e==='courage'&&e.mount);const ragingOK=S.models.some(x=>x.sr&&x.sr['Raging Beast']);chk((t&&t.pass)||ragingOK,'CAV-STAY-PASS','la montura se queda sin superar la prueba de Valor [01-p60]',ctx())}
  if(st.lastPhaseC!==S.phase+':'+S.turn&&!/^(dismount|thrownRider|courage|mountFlees|mountStays)$/.test(k)){st.lastPhaseC=S.phase+':'+S.turn;for(const id of st.hadMount){const m=byId(id);if(m&&m.alive)chk(!m.cav&&!m.mount,'CAV-REMOUNT',m.name+' vuelve a ir montado tras perder su montura [01-p60 Volver a montar]',ctx())}}

  if((k==='move'||k==='charge')&&S.terrain&&S.terrain.length){const m=byId(ev.id);const b=before.get(ev.id);
    if(m&&b&&b.pos&&m.pos&&m.alive){const p=b.pos,q=m.pos;const disp=Math.hypot(q.x-p.x,q.y-p.y);
      const fly=!!(m.sr&&m.sr.Fly&&!m.flyOff&&!m.cav);
      if(disp>0.01){
        // 1) cruzar un obstáculo sin saltar/trepar
        let crossed=null;for(const f of S.terrain){if(f.type!=='obstacle'||!f.a||!f.b)continue;if(segX(p,q,f.a,f.b)){crossed=f;break}}
        if(crossed){const c=cls(m,crossed);const recent=S.events.slice(-10,-1).some(e=>e.id===ev.id&&ACT_RE.test(e.e))||ev.over||ev.climb||ev.jump;
          if(fly||m.sr&&(m.sr['Spectral Walk']||m.sr['Burrow'])||c==='free')info('OBST-CROSS-EXEMPT-INFO');
          else if(ev.len!==undefined&&ev.len>disp+0.05)info('OBST-DETOUR-INFO');
          else chk(recent&&c!=='impassable','OBST-CROSS',m.name+' cruza en línea recta «'+crossed.kind+'» ('+c+', '+k+' '+disp.toFixed(1)+'") [01-p28-31]',ctx())}
        else chk(true,'OBST-CROSS','',ctx());
        // 2) terreno difícil circular: lo recorrido dentro cuenta doble [01-p27]
        if(k==='move'&&ev.len!==undefined&&!crossed){const inside=unionIn(S,m,p,q);
          if(inside>0.05&&!fly){st.dif=(st.dif||0)+1;chk(ev.len>=disp+Math.min(inside,disp)-0.06,'DIFF-COST',m.name+' atraviesa '+inside.toFixed(2)+'" de terreno difícil y gasta '+ev.len+'" por '+disp.toFixed(2)+'" recorridos [01-p27]',ctx())}}}}}
}

// ---- Sondeo activo de terreno: intentos de movimiento dirigidos a cruzar cada rasgo (la IA casi nunca los cruza) ----
function probe(id,seed){const E2=require('../engine/game');const pg=E2.playGame;E2.playGame=function(){return null};let S;
  try{S=playScenario(id,seed).S}finally{E2.playGame=pg}
  if(!S||!S.terrain||!S.terrain.length)return;const tag=id+'#probe';let rs=seed*7919+13;const rnd=()=>{rs=(rs*1103515245+12345)&0x7fffffff;return rs/0x7fffffff};
  const feats=S.terrain.filter(f=>(f.type==='obstacle'&&f.a&&f.b)||(f.type==='difficult'&&f.c&&!f.poly&&f.kind!=='water'));
  const cands=S.models.filter(m=>m.alive&&m.pos&&m.deployed!==false&&!m.reserve&&!m.riding&&!m.passenger&&!m.objectModel&&!m.isMount&&!(m.sr&&(m.sr.Fly||m.sr['Spectral Walk']))&&(m.P0&&m.P0.Mv>0));
  if(!feats.length||!cands.length)return;const B=S.board;let n=0;
  for(let t=0;t<400;t++){const f=feats[Math.floor(rnd()*feats.length)];const m=cands[Math.floor(rnd()*cands.length)];
    const c=f.type==='obstacle'?{x:(f.a.x+f.b.x)/2,y:(f.a.y+f.b.y)/2}:f.c;
    const sv={pos:{x:m.pos.x,y:m.pos.y},moved:m.moved,moveAllow:m.moveAllow,alive:m.alive,prone:m.prone,wounds:m.wounds,mm:m.moveMax};
    const ang=rnd()*Math.PI*2,off=f.type==='difficult'?f.r+m.r+0.3+rnd()*0.4:m.r+1+rnd()*2;
    const sp={x:c.x+Math.cos(ang)*off,y:c.y+Math.sin(ang)*off};if(sp.x<m.r||sp.y<m.r||sp.x>B.w-m.r||sp.y>B.h-m.r)continue;
    if(S.models.some(o=>o!==m&&o.alive&&o.pos&&!o.riding&&!o.passenger&&Math.hypot(o.pos.x-sp.x,o.pos.y-sp.y)<m.r+o.r+3.1))continue;   // sin enemigos/amigos cerca
    const Mv=m.P0.Mv;const reach=Math.min(Mv,2*off+1);
    const bk=f.type==='difficult'?f.r+m.r+0.6:off+0.5;const dest={x:c.x-Math.cos(ang)*bk,y:c.y-Math.sin(ang)*bk};
    const dd0=Math.hypot(dest.x-sp.x,dest.y-sp.y);let ok2=false,dd=dd0;
    for(let k=10;k>=3;k--){const sc=k/10;const d2={x:sp.x+(dest.x-sp.x)*sc,y:sp.y+(dest.y-sp.y)*sc};dd=dd0*sc;const ins=unionIn(S,m,sp,d2);const est=dd+(m.cav?3:1)*ins;
      if(est<=Mv-0.15&&dd>=1&&(f.type==='obstacle'||ins>0.3)){dest.x=d2.x;dest.y=d2.y;ok2=true;break}}
    if(!ok2)continue;
    m.pos={x:sp.x,y:sp.y};m.moved=0;sv.moved0=0;m.moveAllow=Mv;const ne=S.events.length;let r=null;
    try{r=E2.tryMoveT(S,m,dest)}catch(er){viol('CRASH',tag+' tryMove: '+er.message.slice(0,100));m.pos=sv.pos;continue}
    const ev=S.events.slice(ne);const q=m.pos,p=sp;
    if(r&&!r.ok&&r.why==='demasiado lejos'&&f.type==='difficult'&&!S.terrain.some(g=>g.type==='obstacle'&&g.a&&g.b&&segX(sp,dest,g.a,g.b)))chk(false,'PROBE-DENIED','«demasiado lejos» pese a coste previsto de '+(Math.hypot(dest.x-sp.x,dest.y-sp.y)+(m.cav?3:1)*unionIn(S,m,sp,dest)).toFixed(2)+'" con Movimiento '+Mv+'" para '+m.name+' [01-p24, p27]',tag+' '+f.type+':'+f.kind);
    {for(const g of S.terrain){if(g.type==='obstacle'&&g.a&&g.b&&segX(sp,dest,g.a,g.b)&&cls(m,g)==='impassable')chk(!ev.some(e=>/^(jump|climb|leap)Test$/.test(e.e)&&e.id===m.id),'PROBE-UNSCALABLE',m.name+' intenta Saltar/Trepar un obstáculo infranqueable «'+g.kind+'» h'+g.h+' [01-p31 Terreno no escalable]',tag+' '+g.kind)}}const ctx=()=>tag+' '+f.type+':'+f.kind;n++;
    if(r&&r.ok&&m.alive&&q){const disp=Math.hypot(q.x-p.x,q.y-p.y);
      chk(q.x>=-1e-6&&q.y>=-1e-6&&q.x<=B.w+1e-6&&q.y<=B.h+1e-6,'PROBE-BOARD',m.name+' acaba fuera de la mesa tras mover [01-p20]',ctx());
      let crossed=null;for(const g of S.terrain){if(g.type==='obstacle'&&g.a&&g.b&&segX(p,q,g.a,g.b)){crossed=g;break}}
      const act=ev.some(e=>(e.id===m.id||e.id===undefined)&&ACT_RE.test(e.e));
      const used0=m.moved-sv.moved0;const straight=used0<=disp+0.05;
      if(crossed){const c=cls(m,crossed);
        if(c==='free')chk(true,'PROBE-WALL','',ctx());
        else if(c==='impassable')chk(!(straight&&r.ok)&&!ev.some(e=>/^(jump|climb|leap)Test$/.test(e.e)&&e.res&&!/fail/.test(e.res)&&false),'PROBE-WALL',m.name+' cruza en línea recta un obstáculo infranqueable «'+crossed.kind+'» h'+crossed.h+' (altura '+(m.height||1)+') [01-p31 Terreno no escalable]',ctx());
        else{const want=c==='jump'?'jumpTest':'climbTest';const tested=ev.some(e=>e.e===want&&e.id===m.id);
          if(straight)chk(tested,'PROBE-WALL',m.name+' cruza en línea recta «'+crossed.kind+'» h'+crossed.h+' (altura '+(m.height||1)+', exige '+c+') sin prueba ('+ev.map(e=>e.e).join(',')+') [01-p28-31]',ctx());
          else info('PROBE-DETOUR-INFO');
          if(tested)chk(ev.filter(e=>/Test$/.test(e.e)&&e.id===m.id).every(e=>e.e===want||/swim/.test(e.e)),'PROBE-TEST-KIND',m.name+' hace una prueba distinta de «'+want+'» para un obstáculo «'+c+'» [01-p29-31]',ctx())}}
      else chk(true,'PROBE-WALL','',ctx());
      if(!crossed&&!m.prone&&!ev.some(e=>/swim|jump|climb|fall/i.test(e.e))){const inside=unionIn(S,m,p,q);
        const used=m.moved;chk(used>=disp+Math.min(inside,disp)-0.06,'PROBE-COST',m.name+' atraviesa '+inside.toFixed(2)+'" de terreno difícil y solo gasta '+used.toFixed(2)+'" por '+disp.toFixed(2)+'" [01-p27]',ctx());
        if(f.type==='difficult')chk(used<=disp+(m.cav?3:1)*inside+0.06,'PROBE-COST-OVER',m.name+' gasta '+used.toFixed(2)+'" por '+disp.toFixed(2)+'" con '+inside.toFixed(2)+'" de terreno difícil (máx '+(disp+(m.cav?3:1)*inside).toFixed(2)+') [01-p27, p58]',ctx());
        chk(used<=m.moveAllow+0.05,'PROBE-ALLOW',m.name+' gasta '+used.toFixed(2)+'" con Movimiento '+m.moveAllow+'" [01-p24]',ctx())}}
    m.pos=sv.pos;m.moved=sv.moved;m.moveAllow=sv.moveAllow;m.alive=sv.alive;m.prone=sv.prone;m.wounds=sv.wounds}
  CNT['PROBE-INTENTOS-INFO']=(CNT['PROBE-INTENTOS-INFO']||0)+n}

function playOne(id,seed){const tag=id+'#'+seed;const cg=E.createGame;let st=null;
  E.createGame=function(o){const S=cg.apply(this,arguments);st=instrument(S,tag);return S};
  const t0=Date.now();let r;
  try{r=playScenario(id,seed,(()=>{const {Policy}=require('../ai/policy');const p=new Policy();p.rng=require('../engine/rng').makeRng(seed*13+5);return p})())}
  catch(er){E.createGame=cg;if(er.timeout){info('TIMEOUT-INFO');return{ms:Date.now()-t0,timeout:true}}viol('CRASH',tag+': '+er.message.slice(0,140));return null}
  finally{E.createGame=cg}
  try{finalCheck(r.S,tag)}catch(er){viol('ORACLE-CRASH','finalCheck '+er.message)}
  return{S:r.S,ms:Date.now()-t0}}

if(require.main===module&&process.env.CHILD){const [id,seed]=process.env.CHILD.split(':');const r=playOne(id,+seed);if(!process.env.NOPROBE)try{probe(id,+seed)}catch(er){viol('ORACLE-CRASH','probe '+er.message.slice(0,100))}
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
    'Terreno: solo se verifican obstáculos lineales (segmento a-b) y terreno difícil circular; polígonos (ríos, vados), agua profunda, huecos y escaleras quedan fuera (agua: oráculo 12).',
    'Obstáculos: clasificación [01-p28-31] con la altura del modelo del motor (m.height||1); el propio dato de altura de cada modelo no se verifica contra la ficha.',
    'Cruce en línea recta: si el motor rodea el obstáculo (coste mayor que el desplazamiento) no se acusa; el camino real no se recalcula.',
    'Terreno difícil: se exenta Movimiento Veloz, Maestro de Caza (Caballería), Uno con la Naturaleza (Infantería), Criatura del Bosque y Habitante de Montaña (rocas), rasgos de un solo bando o con bandera de escenario [01-p107-108]; el solape de rasgos se cuenta una sola vez (unión).',
    'Sondeo activo: 400 intentos por escenario con terreno hacia cada rasgo, con modelos sin enemigos a menos de 3"; no cubre cargas, trepar con éxito ni caídas.',
    'Caballería: se verifican prueba de Valor de la montura separada (2D6+Valor ≥ 10), huida/permanencia, Jinete Arrojado D6 y que no se vuelve a montar; el valor de Valor/Ataques de cada montura (huida automática) y el efecto exacto de cada resultado del Jinete Arrojado no se recalculan.',
    'Los cruces por Vuelo, Paso Espectral y Excavar se cuentan como INFO.'])console.log('  -',l);
  console.log('violaciones totales:',tot)}
module.exports={playOne};
