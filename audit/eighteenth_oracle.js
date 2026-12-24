'use strict';
// DECIMOCTAVO ORÁCULO — Ataques de Poder Brutal de Monstruos [01-p78-80]: Arrojar (distancia, trayectoria, impactos), Empujar (3", D6"), Desgarrar (Fuerza contra Fuerza), una por turno, solo ganadores, sondeos dirigidos y partidas.
// Uso: node audit/eighteenth_oracle.js [semillas=1] [ids]   Variables: MAXMS, VERBOSE, DBG, SKIP, CHILD=id:seed, NOPROBE=1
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



const setup=(id,seed)=>{const E2=require('../engine/game');const pg=E2.playGame;E2.playGame=function(){return null};try{return playScenario(id,seed).S}finally{E2.playGame=pg}};
function finalCheck(S,tag){}
const SOf=m=>(m&&m.P&&m.P.S)||0;
const gauntlets=m=>!!(m&&m.sr&&Object.keys(m.sr).some(k=>k.startsWith('Metal Gauntlets')));
function check(S,st,ev,before,byId,ctx){const k=ev.e;
  st.bt=st.bt||{};
  if(k==='brutal'){const m=byId(ev.id);
    chk(!!m&&!m.warBeast,'BR-WARBEAST','una Bestia de guerra usa un Ataque de Poder Brutal sin tenerlo en su perfil [01-p81]',ctx());
    chk(st.bt[ev.id]!==S.turn,'BR-ONCE',(m&&m.name)+' usa dos Ataques de Poder Brutal en el mismo turno [01-p78]',ctx());st.bt[ev.id]=S.turn;
    chk(S.phase==='fight','BR-PHASE','Ataque de Poder Brutal fuera de la fase de Combate [01-p78]',ctx());
    chk(['hurl','rend','barge','crush','keep','mince','roast','squash'].includes(ev.type),'BR-TYPE','tipo desconocido '+ev.type,ctx());st.curBrutal=ev.type;st.curId=ev.id}
  if(k==='hurl'){const m=byId(ev.id),t=byId(ev.target),b=before.get(ev.id),bt=before.get(ev.target);
    chk(ev.d3>=1&&ev.d3<=3,'HURL-D3','D3 de Arrojar fuera de 1-3 ('+ev.d3+') [01-p79]',ctx());
    if(m&&t){const diff=(gauntlets(m)?10:SOf(m))-SOf(t);chk(ev.dist===ev.d3+diff,'HURL-DIST','distancia '+ev.dist+' ≠ D3 '+ev.d3+' + diferencia de Fuerza '+diff+' [01-p79]',ctx());
      chk(SOf(t)<SOf(m)||gauntlets(m),'HURL-S','se arroja a un modelo de Fuerza '+SOf(t)+' con un Monstruo de Fuerza '+SOf(m)+' [01-p79]',ctx());
      chk(!t.charge&&!t.siege&&!t.inert,'HURL-OBJ','se arroja una carga/máquina de asedio, que no es un modelo [01-p79]',ctx());chk(!t.warBeast,'HURL-WB','se arroja a una Bestia de guerra [01-p82]',ctx());
      if(b&&bt)chk(d(b.pos,bt.pos)-b.r-bt.r<=0.06,'HURL-CONTACT','el objetivo no estaba en contacto de peana con el Monstruo ('+(d(b.pos,bt.pos)-b.r-bt.r).toFixed(2)+'") [01-p79]',ctx());
      st.hurl={id:ev.id,tgt:ev.target,from:bt?{x:bt.pos.x,y:bt.pos.y}:null,mon:b?{x:b.pos.x,y:b.pos.y}:null,dist:ev.dist}}}
  if(k==='hurled'&&st.hurl&&st.hurl.tgt===ev.id){const h=st.hurl,t=byId(ev.id);
    if(h.from&&h.mon&&ev.to){const dx=h.from.x-h.mon.x,dy=h.from.y-h.mon.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;const rx=ev.to.x-h.from.x,ry=ev.to.y-h.from.y;const along=rx*ux+ry*uy,lat=Math.abs(rx*uy-ry*ux);
      chk(lat<=0.05,'HURL-LINE','el Arrojado termina a '+lat.toFixed(2)+'" de la línea que sale del centro del Monstruo [01-p79]',ctx());
      chk(along>=-0.05&&along<=h.dist+0.06,'HURL-LEN','recorre '+along.toFixed(2)+'" y la distancia de Arrojar era '+h.dist+' [01-p79]',ctx())}
    if(t&&t.alive)chk(t.prone===true||!!(t.sr&&(t.sr['Unyielding Combat Stance']||t.sr['Immovable Object'])),'HURL-PRONE','el Arrojado '+(t.name||'')+' que sobrevive no queda Tumbado [01-p79]',ctx());st.hurl=null}
  if(k==='bargeMove'){chk(ev.dist>=1&&ev.dist<=6,'BARGE-D6','el Monstruo avanza '+ev.dist+'" tras Empujar (D6) [01-p80]',ctx())}
}
// Sondeos dirigidos: colocan Monstruo y víctimas en un claro del tablero y llaman a la función del motor
function probeBrutal(id,seed){const S=setup(id,seed);if(!S)return;const E2=require('../engine/game');const st=instrument(S,id+'#brutal');S.phase='fight';const terr0=S.terrain;S.terrain=[];   // sin terreno: los obstáculos de cada mapa pararían el Arrojado; se prueban aparte
  const pool=S.models.filter(m=>m.alive&&!m.inert&&m.pos&&!m.cav&&!m.mount&&!m.reserve&&!m.riding&&!m.objectModel&&!m.siege&&!m.warBeast&&!m.passenger);if(pool.length<6)return;
  let rs=seed*2713+11;const rnd=()=>{rs=(rs*1103515245+12345)&0x7fffffff;return rs/0x7fffffff};const pick=a=>a[Math.floor(rnd()*a.length)];let n=0;
  const saved=new Map(S.models.map(m=>[m.id,{pos:m.pos&&{x:m.pos.x,y:m.pos.y},prone:m.prone,w:m.wounds,fate:m.fate,might:m.might,will:m.will,moved:m.moved,ma:m.moveAllow,alive:m.alive}]));
  const strong=pool.filter(m=>SOf(m)>=4);const mons=strong.length?strong:pool;
  for(let t=0;t<90;t++){const mon=pick(mons);if(!mon.alive)continue;const weak=pool.filter(x=>x.alive&&x!==mon&&x.side!==mon.side&&SOf(x)<SOf(mon)&&!(x.sr&&x.sr['Iron Shield']));if(!weak.length)continue;const tg=pick(weak);
    const heavy=pool.filter(x=>x!==mon&&x!==tg&&SOf(x)>=6&&x.alive);const friends=pool.filter(x=>x!==mon&&x!==tg&&x.side===tg.side&&x.alive&&!heavy.includes(x));
    // aparta a todos
    S.models.forEach(x=>{if(x.pos)x.pos={x:-60-x.id*0.01,y:-60}});
    const ang=rnd()*Math.PI*2,ux=Math.cos(ang),uy=Math.sin(ang),C={x:24,y:24};
    mon.pos={x:C.x,y:C.y};tg.pos={x:C.x+ux*(mon.r+tg.r),y:C.y+uy*(mon.r+tg.r)};
    const mode=t%3;let passed=0,hasHeavy=false;const dxs=[];
    if(mode>=1){const k=1+Math.floor(rnd()*3);for(let i=0;i<k&&i<friends.length;i++){const f=friends[i];const dd=mon.r+tg.r*2+2.2+i*2.4;f.pos={x:C.x+ux*dd,y:C.y+uy*dd};dxs.push([f,dd])}}
    if(mode===2&&heavy.length){const hv=heavy[0];const dd=mon.r+tg.r*2+2.2+3*2.4+0.5;hv.pos={x:C.x+ux*dd,y:C.y+uy*dd};hasHeavy=true;dxs.push([hv,dd])}
    for(const x of [mon,tg,...dxs.map(q=>q[0])]){x.wounds=99;x.fate=0;x.prone=false;x.might=0;x.will=0}
    S.turn++;st.prev=null;const D0=S.events.length;
    try{E2.brutalT(S,mon,[tg],{type:'hurl',target:tg});n++;
      const evs=S.events.slice(D0);const hu=evs.find(e=>e.e==='hurl');if(!hu)continue;
      const dist=hu.dist;const wd=evs.filter(e=>e.e==='wound'&&!e.idx);   // idx 1 = segunda tirada de un 6/4+
      // expectativa independiente
      let stopAt=null,stopHeavy=false,passedN=0,amb=false;
      const sorted=dxs.slice().sort((a,b)=>a[1]-b[1]);
      for(const [x,dd] of sorted){const ahead=dd-(mon.r+tg.r);  // distancia del centro del Arrojado hasta el centro de x
        if(Math.abs(ahead-(dist+x.r+tg.r))<0.06)amb=true;if(ahead>dist+x.r+tg.r)continue;if(SOf(x)>=6){stopAt=Math.max(0,ahead-x.r-tg.r);stopHeavy=true;break}passedN++}
      if(amb)continue;
      const f3=wd.filter(e=>e.str===3).length,f6=wd.filter(e=>e.str===6).length;
      const tag=id+'#hurl';const expF3=2*passedN,expF6=stopHeavy?2:1;
      chk(f3===expF3,'HURL-F3','Arrojar con '+passedN+' modelos atravesados: impactos F3 '+f3+' (esperados '+expF3+') dist '+dist+' amigos='+sorted.map(q=>q[0].name+(q[0].alive?'':'(muerto)')+' D'+q[0].P.D+' W'+q[0].wounds+' d'+q[1].toFixed(1)+' pos'+q[0].pos.x.toFixed(1)).join(';')+' tg '+tg.name+' ev='+evs.map(e=>e.e+(e.str?':'+e.str+'/'+e.def+(e.ok?'+':'-'):'')).join(',')+' [01-p79]',tag);
      chk(f6===expF6,'HURL-F6','Arrojar: impactos F6 '+f6+' (esperados '+expF6+(stopHeavy?': el Arrojado y el modelo de Fuerza ≥6 golpeado':': el del final del movimiento')+') [01-p79]',tag);
      for(const [x] of sorted)if(x.alive&&SOf(x)<6)chk(Math.hypot(x.pos.x-tg.pos.x,x.pos.y-tg.pos.y)>=x.r+tg.r-0.03,'HURL-UNDER','un modelo queda bajo la posición final del Arrojado sin apartarse [01-p80]',id+'#hurl');
      chk(tg.prone===true||!!(tg.sr&&(tg.sr['Unyielding Combat Stance']||tg.sr['Immovable Object'])),'HURL-END-PRONE','el Arrojado '+tg.name+' (Fuerza '+tg.P.S+', kw '+(tg.kw||[]).join('/')+') termina Tumbado [01-p79]',tag);
      const dd2=Math.hypot(tg.pos.x-(C.x+ux*(mon.r+tg.r)),tg.pos.y-(C.y+uy*(mon.r+tg.r)));const exp=stopAt===null?dist:Math.min(dist,stopAt);
      chk(Math.abs(dd2-exp)<=0.08,'HURL-TRAVEL','recorre '+dd2.toFixed(2)+'" y debía recorrer '+exp.toFixed(2)+'" (distancia '+dist+(stopAt!==null?', parado por '+sorted.filter(q=>SOf(q[0])>=6).map(q=>q[0].name+' S'+SOf(q[0])+' r'+q[0].r+' d'+q[1].toFixed(2)).join(';')+' a '+stopAt.toFixed(2)+'"':'')+') tg r'+tg.r+' mon r'+mon.r+' [01-p79]',tag);
      let cnt=0;for(const [x,dd] of sorted){const ahead=dd-(mon.r+tg.r);if(ahead>dist+x.r+tg.r||(stopAt!==null&&SOf(x)>=6))continue;if(stopHeavy&&SOf(x)>=6)continue;if(stopAt!==null&&ahead-x.r>stopAt+tg.r+0.5)continue;if(SOf(x)<6&&x.alive)chk(x.prone===true||!!(x.warBeast||x.siege||x.charge||(x.sr&&(x.sr['Immovable Object']||x.sr['Unyielding Combat Stance']))),'HURL-PASSED-PRONE','el modelo atravesado '+x.name+' (kw '+(x.kw||[]).join('/')+', sr '+Object.keys(x.sr||{}).slice(0,6).join('/')+') queda en pie en vez de Tumbado [01-p79]',tag)}
    }catch(er){if(er.timeout)break;viol('CRASH','probeBrutal hurl '+er.message.slice(0,90),id)}
  }
  CNT['HURL-SONDEO-INFO']=n;let nb=0;
  // Empujar: enemigos en contacto retroceden 3" o quedan Tumbados; el Monstruo avanza D6"
  for(let t=0;t<60;t++){const mon=pick(mons);if(!mon.alive)continue;const foes=pool.filter(x=>x.alive&&x!==mon&&x.side!==mon.side);if(foes.length<2)continue;const k=1+Math.floor(rnd()*3);
    S.models.forEach(x=>{if(x.pos)x.pos={x:-60-x.id*0.01,y:-60}});const C={x:24,y:24};mon.pos={x:C.x,y:C.y};const vs=[];
    for(let i=0;i<k;i++){const f=foes[(t+i*7)%foes.length];if(vs.includes(f))continue;const a=(i/k)*Math.PI*2+rnd()*0.4;f.pos={x:C.x+Math.cos(a)*(mon.r+f.r),y:C.y+Math.sin(a)*(mon.r+f.r)};f.prone=false;f.wounds=99;f.fate=0;vs.push(f)}
    if(t%2===0&&vs.length){const f0=vs[0],bls=pool.filter(x=>x.alive&&x!==mon&&!vs.includes(x)&&x.P.S<6).slice(0,7);const gx=f0.pos.x-C.x,gy=f0.pos.y-C.y,ga=Math.atan2(gy,gx);bls.forEach((bl,bi)=>{const a=ga+(bi-(bls.length-1)/2)*0.55,rr=f0.r+bl.r+0.05;bl.pos={x:f0.pos.x+Math.cos(a)*rr*(1+Math.abs(bi-(bls.length-1)/2)*0.1),y:f0.pos.y+Math.sin(a)*rr*(1+Math.abs(bi-(bls.length-1)/2)*0.1)}})}   // modelos detrás y a los lados: el enemigo no puede retroceder 3" y queda Tumbado [01-p80]
    S.turn++;mon.wounds=99;mon.prone=false;mon.brutalUsed=false;const p0=new Map(vs.map(f=>[f.id,{x:f.pos.x,y:f.pos.y}]));st.prev=null;const D0=S.events.length;
    try{E2.brutalT(S,mon,vs,{type:'barge'});nb++;const tag=id+'#barge';const bm=S.events.slice(D0).find(e=>e.e==='bargeMove');
      chk(!!bm,'BARGE-MOVE','Empujar sin movimiento posterior del Monstruo [01-p80]',tag);
      for(const f of vs){if(!f.alive||f.pos.x<0)continue;const g0=Math.hypot(p0.get(f.id).x-mon.pos.x,0);const mv=Math.hypot(f.pos.x-p0.get(f.id).x,f.pos.y-p0.get(f.id).y);
        chk(mv>=3-0.08||f.prone===true||!!(f.sr&&(f.sr['Iron Shield']||f.sr['Unyielding Combat Stance']||f.sr['Immovable Object']))||f.warBeast||f.siege||f.charge,'BARGE-3','un enemigo retrocede '+mv.toFixed(2)+'" (<3") y no queda Tumbado [01-p80]',tag)}
    }catch(er){if(er.timeout)break;viol('CRASH','probeBrutal barge '+er.message.slice(0,90),id)}}
  // Opciones: solo se puede Arrojar a un modelo de Fuerza MENOR, que no sea Bestia de Guerra, carga o ingenio [01-p79, 01-p81]
  {let no=0;const prs=[];for(const mm of mons)for(const ff of pool)if(ff.alive&&mm.alive&&ff!==mm&&ff.side!==mm.side)prs.push([mm,ff,Math.abs(ff.P.S-mm.P.S)]);prs.sort((a,b)=>a[2]-b[2]);   // primero los pares de Fuerza igual o cercana (el límite del Arrojar es F menor)
    for(let t=0;t<Math.min(60,prs.length);t++){const mon=prs[t][0],tg=prs[t][1];
    S.models.forEach(x=>{if(x.pos)x.pos={x:-60-x.id*0.01,y:-60}});mon.pos={x:24,y:24};tg.pos={x:24+mon.r+tg.r,y:24};tg.prone=false;S.turn++;mon.brutalUsed=false;
    try{const ops=E2.brutalOptionsT(S,mon,[tg]);no++;const h=ops.some(o=>o&&o.type==='hurl');if(process.env.DBGO)console.error('OPT',mon.name,mon.P.S,tg.name,tg.P.S,h);const sTg=tg.P.S,sM=mon.P.S;
      const ok=!(h&&(sTg>=sM||tg.warBeast||tg.charge||tg.siege));chk(ok,'HURL-OPT','se ofrece Arrojar a '+tg.name+' (F'+sTg+') con el Monstruo '+mon.name+' (F'+sM+') [01-p79]',id+'#opt')}catch(er){if(er.timeout)break;viol('CRASH','probe opciones '+er.message.slice(0,90),id)}}
    CNT['HURL-OPT-INFO']=no}
  CNT['BARGE-SONDEO-INFO']=nb;let nr=0;
  // Desgarrar: todas las Ataques del Monstruo contra la Fuerza del objetivo
  for(let t=0;t<60;t++){const mon=pick(mons);if(!mon.alive)continue;const foes=pool.filter(x=>x.alive&&x!==mon&&x.side!==mon.side&&!(x.sr&&x.sr['Iron Shield']));if(!foes.length)continue;const tg=pick(foes);
    S.models.forEach(x=>{if(x.pos)x.pos={x:-60-x.id*0.01,y:-60}});mon.pos={x:24,y:24};tg.pos={x:24+mon.r+tg.r,y:24};tg.wounds=99;tg.fate=0;mon.wounds=99;tg.prone=false;S.turn++;st.prev=null;const D0=S.events.length;
    try{E2.brutalT(S,mon,[tg],{type:'rend',target:tg});nr++;const wd=S.events.slice(D0).filter(e=>(e.e==='wound'&&!e.idx)||e.e==='woundImpossible');const tag=id+'#rend';   // tirada imposible (Fuerza 1 contra 10) cuenta como la tirada resuelta [01-p41]
      chk(wd.length===mon.P0.A||(!tg.alive&&wd.length<mon.P0.A&&wd.length>=1),'REND-ATT','Desgarrar: '+mon.name+' '+wd.length+' tiradas para herir con '+mon.P0.A+' Ataques (objetivo '+tg.name+' '+JSON.stringify(wd.map(e=>[e.dice,e.ok,e.idx,e.str,e.def]))+') [01-p78]',tag);
      chk(wd.every(e=>e.str===mon.P0.S&&e.def===tg.P.S),'REND-STR','Desgarrar compara Fuerza '+mon.P0.S+' contra la FUERZA '+tg.P.S+' del objetivo y no su Defensa ('+tg.P.D+') [01-p78]',tag)}
    catch(er){if(er.timeout)break;viol('CRASH','probeBrutal rend '+er.message.slice(0,90),id)}}
  CNT['REND-SONDEO-INFO']=nr;
  S.terrain=terr0;for(const m of S.models){const o=saved.get(m.id);if(o&&o.pos)m.pos=o.pos}
}
function playOne(id,seed){const tag=id+'#'+seed;const cg=E.createGame;let st=null;
  E.createGame=function(o){const S=cg.apply(this,arguments);st=instrument(S,tag);return S};
  const t0=Date.now();let r;
  try{r=playScenario(id,seed,(()=>{const {Policy}=require('../ai/policy');const p=new Policy();p.rng=require('../engine/rng').makeRng(seed*13+5);return p})())}
  catch(er){E.createGame=cg;if(er.timeout){info('TIMEOUT-INFO');return{ms:Date.now()-t0,timeout:true}}viol('CRASH',tag+': '+er.message.slice(0,140)+' '+String(er.stack).split('\n')[1]);return null}
  finally{E.createGame=cg}
  try{finalCheck(r.S,tag)}catch(er){viol('ORACLE-CRASH','finalCheck '+er.message)}
  return{S:r.S,ms:Date.now()-t0}}

if(require.main===module&&process.env.CHILD){const [id,seed]=process.env.CHILD.split(':');const r=playOne(id,+seed);if(!process.env.NOPROBE)try{{probeBrutal(id,+seed)}}catch(er){viol('ORACLE-CRASH','probe '+er.message.slice(0,100))}
  process.stdout.write('@@'+JSON.stringify({N,COV,CNT,V,events:r&&r.S?r.S.events.length:0,ms:r?r.ms:0,timeout:!!(r&&r.timeout)})+'\n')}
else if(require.main===module){const seeds=+process.argv[2]||1;const sel=process.argv[3]||'all';const ids=sel==='all'?Object.keys(X.SC).sort():sel.split(',');
  const cp=require('child_process');const skip=new Set((process.env.SKIP||'pelennor').split(','));let games=0,events=0;const t0=Date.now();const to=[];
  for(const id of ids){if(skip.has(id))continue;for(let s=1;s<=seeds;s++){const seed=s*43+18;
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
    'Los Ataques de Poder Brutal ocurren pocas veces en las partidas (Trolls, Smaug, Gran Trasgo): el grueso se verifica con sondeos dirigidos sobre la función del motor (Arrojar, Empujar, Desgarrar) con víctimas colocadas por el oráculo; los modelos del sondeo son los del escenario, con Heridas elevadas para que no mueran.',
    'Arrojar: se verifica distancia = D3 + (Fuerza del Monstruo − Fuerza del objetivo), contacto previo, Fuerza menor, línea recta alejándose, parada ante Obstáculo/modelo de Fuerza ≥6, impactos F3 (uno por modelo recorrido, a cada recorrido y al Arrojado) y que ningún modelo queda bajo su posición final y F6 final, y que cae Tumbado; la propagación a modelos trabados con los recorridos y la anchura lateral de la línea (el motor usa 0,49" fijo frente a la peana real del oráculo), el sentido/orden de Empujar, el sondeo usa terreno vacío y modelos con Heridas altas; la mitad jinete/montura de la Caballería no se recalculan en el sondeo.',
    'Empujar: todos los enemigos retroceden 3" (o quedan Tumbados si no pueden) y el Monstruo mueve D6"; el orden y la dirección elegidos por el jugador del Monstruo no se verifican.',
    'No se verifican los Ataques de Poder Brutal propios de cada modelo (Aplastar de Beorn, Trolls de El Hobbit, Smaug), ni Bestias de guerra (Atropello/Estampida), ni la prohibición de Empujar tras Combate Heroico [01-p80] más allá de la opción ofrecida.'])console.log('  -',l);
  console.log('violaciones totales:',tot)}
module.exports={playOne};
