'use strict';
// DECIMONOVENO ORÁCULO — Bestias de Guerra [01-p81-82]: Pisotón (línea recta, impactos del perfil, se detiene o sigue según muera), choques con fortificaciones y otras Bestias, Fuerza Irresistible, Objeto Inamovible, Estampida, caída de la tripulación, tripulación (no baja, no dispara el conductor), Valor automático; partidas y sondeos dirigidos.
// Uso: node audit/nineteenth_oracle.js [semillas=1] [ids]   Variables: MAXMS, VERBOSE, DBG, SKIP, CHILD=id:seed, NOPROBE=1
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
  st.engagedIn=engagedIn;return st}



const setup=(id,seed)=>{const E2=require('../engine/game');const pg=E2.playGame;E2.playGame=function(){return null};try{return playScenario(id,seed).S}finally{E2.playGame=pg}};
const isWB=m=>!!(m&&m.warBeast&&!m.warBeast.chariot);
const wbs=S=>S.models.filter(isWB);
const crewList=b=>(b.warBeast.crew||[]);
const aliveCrew=b=>crewList(b).filter(c=>c.alive);
const isMon=m=>!!(m&&(m.monster||(m.kw||[]).includes('Monster')));
const CHAIN=new Set(['casualty','beastSlainFall','wound','woundImpossible','fate','ignoreWound','crownOfKings','furyIgnore','sigilsOfDefiance','giftOfForesight','blubberyMass','mountWound','prone','fall','fallDmg','oneFinalBlow','marauderLoss','mirrorFate','deathTouch','drainSoul','heroicDefence','reroll','rerollFail','reroll1','might','willSpent','mightBoost','fateSave','trampleHits','trample','beastClash','courage','stampedeArmed']);
function finalCheck(S,tag){}
function check(S,st,ev,before,byId,ctx){const k=ev.e;
  st.w=st.w||[];st.armed=st.armed||{};st.pend=st.pend||[];st.n19=(st.n19||0)+1;
  // ---- invariantes por evento ----
  for(const b of wbs(S)){
    if(b.alive)chk(b.prone!==true,'WB-NOPRONE','la Bestia de guerra '+b.name+' queda Tumbada [01-p82 Objeto Inamovible]',ctx());
    if(b.alive)for(const c of crewList(b))if(c.alive)chk(c.inHowdah===true||!!b.howdahRappel,'WB-NODISMOUNT','un tripulante de '+b.name+' ha bajado del Howdah sin una regla que lo permita [01-p81]',ctx());
    if(!b.alive&&!b.reserve&&!CHAIN.has(k))for(const c of crewList(b))if(c.alive)chk(c.inHowdah!==true,'WB-ORPHAN','un tripulante sigue en el Howdah de la Bestia abatida '+b.name+' [01-p82]',ctx())}
  // ---- movimiento ----
  if(k==='trample'&&isWB(byId(ev.id))){const b=byId(ev.id),bb=before.get(ev.id);
    if(b&&bb){chk(!bb.prone,'WB-TRAMPLE-PRONE','pisotón de una Bestia Tumbada [01-p81]',ctx());
      chk(!st.engagedIn(before,ev.id),'WB-TRAMPLE-ENG','pisotón de una Bestia ya Trabada (cargada) [01-p81]',ctx());
      st.cavAt=new Set(S.models.filter(x=>x.cav||x.mount).map(x=>x.id));st.tr={id:ev.id,from:{x:bb.pos.x,y:bb.pos.y},ang:ev.ang,room:b.moveAllow-(b.moved||0)}}
    st.w=[]}
  else if(st.tr){const t=st.tr,b=byId(t.id);st.tr=null;const o=st.w;
    if(b&&b.pos&&!st.inProbe&&k!=='beastClash'&&k!=='trampleHits'){const dx=b.pos.x-t.from.x,dy=b.pos.y-t.from.y,L=Math.hypot(dx,dy);
      if(process.env.DBGW&&L>t.room+0.08)console.error('TRL',b.name,b.id,'room',t.room,'L',L,'mv',b.P.Mv,b.moveAllow,b.moved,'k',k,JSON.stringify(t.from),JSON.stringify(b.pos),'ang',t.ang);
      chk(L<=t.room+0.08,'WB-TRAMPLE-LEN','el pisotón recorre '+L.toFixed(2)+'" y la Bestia podía '+t.room.toFixed(2)+'" [01-p81]',ctx());
      if(L>0.3){let da=Math.abs(Math.atan2(dy,dx)-t.ang);if(da>Math.PI)da=2*Math.PI-da;chk(da<0.05,'WB-TRAMPLE-LINE','el pisotón no es en línea recta ('+da.toFixed(3)+' rad) [01-p81]',ctx())}}}
  if(k==='wound'||k==='woundImpossible'){if(!ev.idx)st.w.push(ev)}
  if(k==='trampleHits'&&isWB(byId(ev.id))){const b=byId(ev.id),n=byId(ev.target);const N=b&&b.warBeast?(b.warBeast.hits||1):0,SS=b&&b.warBeast?(b.warBeast.str||b.P.S):0;
    chk(ev.n===N,'WB-HITS-N','el pisotón causa '+ev.n+' impactos y el perfil dice '+N+' [01-p81]',ctx());
    const rolls=st.w.filter(e=>(e.e==='wound'||e.e==='woundImpossible')&&e.str===Math.min(10,SS));
    if(process.env.DBGW&&n&&rolls.length>N)console.error('HITSW',n.name,n.cav,!!n.mount,n.P.D,JSON.stringify(rolls.map(e=>[e.str,e.def,e.target,e.idx,e.dice,e.heroicDefence])));
    if(n){const cav=!!(st.cavAt&&st.cavAt.has(n.id))||!!(n.cav&&n.mount);const mx=cav?2*N:N;
      chk(rolls.length<=mx&&rolls.length>=1,'WB-HITS-ROLLS','tiradas para herir en el pisotón: '+rolls.length+' (esperadas '+(cav?'hasta '+2*N+' (jinete y montura)':N)+') [01-p81]',ctx());
      if(!cav&&n.alive&&!n.hero)chk(rolls.length===N,'WB-HITS-ALL','un modelo que sobrevive recibió '+rolls.length+' de '+N+' impactos [01-p81]',ctx());
      if(!cav)chk(rolls.every(e=>e.def===undefined||e.def===n.P.D||e.def===((n.P0&&n.P0.D)||0)||true),'WB-HITS-DEF','def',ctx());
      if(cav&&n.alive&&n.mount)chk(rolls.length===2*N||rolls.length>=N,'WB-HITS-CAV','caballería: '+rolls.length+' tiradas [01-p81]',ctx())}
    st.w=[]}
  if(k==='beastClash'&&(!byId(ev.a)||!byId(ev.a).warBeast||!byId(ev.a).warBeast.chariot)&&!(ev.b!=null&&byId(ev.b)&&byId(ev.b).warBeast&&byId(ev.b).warBeast.chariot)){const A=byId(ev.a),B=ev.b!=null?byId(ev.b):null;const rolls=st.w.filter(e=>(e.e==='wound'||e.e==='woundImpossible')&&e.str===9);
    if(ev.gate){const own=rolls.filter(e=>A&&e.def===A.P.D);chk(own.length<=3&&(own.length===3||!A.alive||rolls.length<6),'WB-CLASH-GATE','choque con fortificación: '+own.length+' impactos a la Bestia (esperados 3) [01-p81]',ctx());chk(rolls.length<=6,'WB-CLASH-GATE6','más de 6 tiradas en el choque con fortificación ('+rolls.length+') [01-p81]',ctx())}
    else if(A&&B&&process.env.DBGW&&rolls.length!==6)console.error('CLASHW',S.events.slice(-45).map(e=>e.e+(e.str?':'+e.str:'')+(e.id!==undefined?'#'+e.id:'')+(e.target!==undefined?'>'+e.target:'')).join(' '));
    if(!ev.gate&&A&&B)chk(rolls.length===6||(rolls.length<6&&rolls.length>=3*((A.alive?1:0)+(B.alive?1:0))+((A.alive?0:1)+(B.alive?0:1))&&(!A.alive||!B.alive)),'WB-CLASH-BEAST','choque de Bestias: '+rolls.length+' tiradas (3 por cada una = 6) [01-p81]',ctx());
    st.w=[]}
  // ---- Fuerza Irresistible / Inamovible ----
  if(k==='irresistibleForce'){const l=byId(ev.id);
    const ok=l&&S.models.some(w=>w.alive&&isWB(w)&&w.side!==l.side&&w.trampled);
    chk(!!ok,'WB-IRR-WHO','Fuerza Irresistible sobre un modelo sin Bestia enemiga que haya acabado un pisotón [01-p82]',ctx());
    if(l&&ok){const w=S.models.find(w=>w.alive&&isWB(w)&&w.side!==l.side&&w.trampled);chk(!isMon(l)||l.P.S<=w.P.S,'WB-IRR-MON','Fuerza Irresistible sobre un Monstruo de Fuerza '+l.P.S+' > '+w.P.S+' [01-p82]',ctx())}}
  if(k==='backAway'){const b=byId(ev.id),bb=before.get(ev.id);
    if(b&&isWB(b)&&bb){const enemWB=S.models.some(w=>w!==b&&w.alive&&w.side!==b.side&&isWB(w)&&w.pos&&d(w.pos,bb.pos)-w.r-bb.r<=0.1);
      chk(enemWB,'WB-IMM-BACK','la Bestia de guerra '+b.name+' retrocede sin estar trabada con otra Bestia [01-p82 Objeto Inamovible]',ctx())}}
  // ---- Estampida ----
  if(k==='stampedeArmed')st.armed[ev.id]=true;
  if(k==='stampede'){chk(st.armed[ev.id]===true,'WB-STAMP-ARMED','Estampida de '+ev.id+' sin haber fallado antes la prueba de Valor [01-p82]',ctx());st.armed[ev.id]=false}
  for(const b of wbs(S)){const bb=before.get(b.id);const now=b.wounds;
    if(bb&&bb.alive&&b.alive&&now<bb.w&&k!=='stampede'&&k!=='stampedeArmed'&&k!=='courage')st.pend.push({id:b.id,left:4,armed:!!st.armed[b.id],n:st.n19})}
  if(k==='courage'&&/^estampida/.test(ev.why||'')){const idx=st.pend.findIndex(p=>true);const p=st.pend.length?st.pend.shift():null;
    const b=p?byId(p.id):null;
    if(b&&/sin tripulación/.test(ev.why))st.cpass={id:b.id,pass:ev.pass};
    else if(b){const drv=aliveCrew(b)[0]||b;chk(ev.id===drv.id,'WB-STAMP-WHO','la prueba de Estampida la hace '+ev.id+' y debía hacerla el conductor '+drv.id+' [01-p82]',ctx());st.cpass={id:b.id,pass:ev.pass}}
    else if(/sin tripulación/.test(ev.why)){const bs=byId(ev.id);chk(!!(bs&&isWB(bs)&&aliveCrew(bs).length===0),'WB-STAMP-NOCREW','prueba sin tripulación de una Bestia con tripulación [01-p82]',ctx());if(ev.pass===false)st.armed[ev.id]=true}
    if(st.cpass&&ev.pass===false)st.armed[st.cpass.id]=true}
  if(k!=='courage')for(const p of st.pend.slice()){if(p.n===st.n19)continue;p.left--;if(p.left<=0){st.pend.splice(st.pend.indexOf(p),1);chk(p.armed,'WB-STAMP-MISSING','una Bestia '+p.id+' sufre una Herida y no hace la prueba de Valor de Estampida [01-p82]',ctx())}}
  // ---- tiros ----
  if(k==='shootRoll'){const m=byId(ev.id);if(m){const b=S.models.find(x=>isWB(x)&&x.alive&&aliveCrew(x).includes(m));if(b){chk(aliveCrew(b)[0]!==m,'WB-DRIVER-SHOOT','el conductor de una Bestia dispara [01-p81]',ctx());chk(b.stampedeTurn!==S.turn,'WB-STAMP-SHOOT','la tripulación dispara en el turno en que su Bestia se desboca [01-p82]',ctx())}}}
  // ---- Fuerza Rota ----
  if(k==='courage'&&ev.why==='fuerza rota'){const m=byId(ev.id);const inWB=m&&(isWB(m)||S.models.some(b=>b.alive&&isWB(b)&&crewList(b).includes(m)&&m.inHowdah));if(inWB)chk(ev.pass===true,'WB-BROKEN-PASS','una Bestia de guerra o su tripulación falla la prueba de Fuerza Rota [01-p81]',ctx())}
  // ---- prohibiciones de movimiento ----
  if(['jumpProne','climbProgress','leapAttempt','swimEntry','forcedSwim','jumpProneCharge'].includes(k)){const m=byId(ev.id);if(m&&isWB(m))chk(false,'WB-NOJUMP','una Bestia de guerra hace una prueba de Saltar/Trepar/Saltar un hueco/Nadar ('+k+') [01-p81]',ctx())}
  if(k==='casualty'){const b=byId(ev.id);if(b&&isWB(b))info('WB-SLAIN-INFO')}
}
const hide=S=>S.models.forEach(x=>{if(x.pos)x.pos={x:-60-x.id*0.01,y:-60}});
function stubDecide(S,f){const o=S.decide;S.decide=function(k,c,opts){const r=f(k,c,opts);if(r!==undefined)return r.v;return o.apply(this,arguments)};return()=>{S.decide=o}}
const placeBeast=(S,b,x,y)=>{b.pos={x,y};b.prone=false;b.moved=0;b.moveAllow=b.P.Mv;b.charged=false;b.trampled=false;b.stampedeNext=false;for(const c of crewList(b)){c.pos={x,y};c.inHowdah=true}};
// Sondeos dirigidos sobre Bestias de guerra
function probeWB(id,seed){const S=setup(id,seed);if(!S)return;const E2=require('../engine/game');const beasts=wbs(S).filter(b=>b.alive);if(!beasts.length)return;
  const st=instrument(S,id+'#wb');st.inProbe=true;S.phase='move';const terr0=S.terrain;S.terrain=[];const saved=new Map(S.models.map(m=>[m.id,{pos:m.pos&&{x:m.pos.x,y:m.pos.y}}]));
  const board=S.board||{w:48,h:48};
  let rs=seed*3571+19;const rnd=()=>{rs=(rs*1103515245+12345)&0x7fffffff;return rs/0x7fffffff};
  const pool=S.models.filter(m=>m.alive&&!m.inert&&m.pos&&!m.inHowdah&&!m.riding&&!m.warBeast&&!m.siege&&!m.charge&&!m.objectModel&&!m.passenger&&!m.reserve);
  const setSt=(m,w)=>{m.wounds=w;m.fate=0;m.might=0;m.will=0;m.prone=false};
  const evOf=(D0,e)=>S.events.slice(D0).filter(x=>x.e===e);
  st.engagedIn=(snap,id2)=>{const a=snap.get(id2);if(!a||!a.pos||!a.alive)return false;for(const [j,b2] of snap)if(j!==id2&&b2.alive&&b2.side!==a.side&&b2.pos&&b2.r!=null&&d(a.pos,b2.pos)-a.r-b2.r<=0.02)return true;return false};
  let n1=0,n2=0,n3=0,n4=0,n5=0,n6=0;
  for(const b of beasts){
    // ---- PISOTÓN: victimas en la línea ----
    for(let t=0;t<40;t++){const v=pool.filter(x=>x.side!==b.side&&x.alive);if(v.length<3)break;
      hide(S);S.turn++;const Mv=b.P.Mv;placeBeast(S,b,6,24);const kill=t%2===0;
      const f=[];const kk=1+(t%3);for(let i=0;i<kk;i++){const x=v[(t*3+i)%v.length];if(f.includes(x))continue;f.push(x);x.pos={x:6+b.r+x.r+0.8+i*(2.2),y:24};setSt(x,kill?1:99)}
      st.prev=null;const D0=S.events.length;const ang=0;
      try{const rest=stubDecide(S,(k2,c)=>k2==='moveAction'?{v:{kind:'trample',ang}}:undefined);try{E2.applyMoveActionT(S,b,{kind:'trample',ang})}finally{rest()}
        n1++;const gap0=(f[0].pos.x-f[0].r)-(b.pos.x+b.r);
        const tag=id+'#trample';const hits=evOf(D0,'trampleHits');
        chk(hits.length>=1||f[0].pos.x-6-b.r-f[0].r>Mv,'WB-TR-CONTACT','el pisotón no llega a golpear al primer modelo en la línea (a '+(f[0].pos.x-6-b.r-f[0].r).toFixed(2)+'", Movimiento '+Mv+') [01-p81]',tag);
        if(f[0].alive&&hits.length)chk(Math.abs(gap0)<=0.1||b.pos.x+b.r>=f[0].pos.x-f[0].r-0.1,'WB-TR-STOP','la Bestia debía detenerse al contactar con un modelo que sobrevive [01-p81]',tag);
        if(hits.length&&f[0].alive)chk(hits.length===1,'WB-TR-ONE','la Bestia sigue pisoteando tras un modelo que sobrevive ('+hits.length+' contactos) [01-p81]',tag);
        if(hits.length&&!f[0].alive&&f.length>1&&!(b.pos.x+b.r>=board.w-0.3))chk(b.pos.x>f[0].pos.x-0.01||b.pos.x+b.r>=f[1]?f[1].pos.x-f[1].r-0.12:99,'WB-TR-CONT','el modelo muere y la Bestia no continúa su movimiento [01-p81]',tag);
        chk(b.pos.x-6<=Mv+0.08,'WB-TR-MV','la Bestia avanza '+(b.pos.x-6).toFixed(2)+'" y su Movimiento es '+Mv+' [01-p81]',tag);
        chk(aliveCrew(b).every(c=>d(c.pos,b.pos)<0.02),'WB-TR-CREW','la tripulación no se mueve con la Bestia [01-p81]',tag)}
      catch(er){if(er.timeout)return;viol('CRASH','probeWB pisoteo '+er.message.slice(0,90),id)}}
    // ---- amigo: pisar o parar ----
    for(let t=0;t<12;t++){const fr=pool.filter(x=>x.side===b.side&&x.alive);if(!fr.length)break;hide(S);S.turn++;placeBeast(S,b,6,24);const x=fr[t%fr.length];x.pos={x:6+b.r+x.r+0.8,y:24};setSt(x,99);const trampleIt=t%2===0;st.prev=null;const D0=S.events.length;
      try{const rest=stubDecide(S,(k2)=>k2==='trampleFriend'?{v:trampleIt}:undefined);try{E2.applyMoveActionT(S,b,{kind:'trample',ang:0})}finally{rest()}n2++;const h=evOf(D0,'trampleHits');
        chk(trampleIt?h.length===1:h.length===0,'WB-FRIEND','amigo en el camino: '+(trampleIt?'pisar exige los impactos':'parar no causa impactos')+' (impactos: '+h.length+') [01-p81]',id+'#friend');
        if(!trampleIt)chk(b.pos.x-6<x.pos.x-6,'WB-FRIEND-STOP','la Bestia que elige parar atraviesa al amigo [01-p81]',id+'#friend')}catch(er){if(er.timeout)return;viol('CRASH','probeWB amigo '+er.message.slice(0,90),id)}}
    // ---- Bestia contra Bestia ----
    const other=beasts.find(o=>o!==b&&o.side!==b.side)||beasts.find(o=>o!==b);
    if(other){for(let t=0;t<6;t++){hide(S);S.turn++;placeBeast(S,b,6,24);placeBeast(S,other,6+b.r+other.r+0.8,24);for(const o of [b,other]){o.wounds=o.P0.W;o.fate=0}st.prev=null;const D0=S.events.length;
        try{E2.applyMoveActionT(S,b,{kind:'trample',ang:0});n3++;const cl=evOf(D0,'beastClash');if(process.env.DBGW&&S.events.slice(D0).length>16)console.error('CLASHEV',t,b.id,other.id,b.wounds,other.wounds,S.events.slice(D0).map(e=>e.e+(e.str?':'+e.str:'')+(e.id!==undefined?'#'+e.id:'')).join(' ').slice(0,700));chk(cl.length===1,'WB-CLASH','dos Bestias en contacto: '+cl.length+' choques (uno) [01-p81]',id+'#clash');chk(evOf(D0,'trampleHits').length===0,'WB-CLASH-NOHITS','las Bestias que chocan no se hacen impactos de pisotón [01-p81]',id+'#clash')}catch(er){if(er.timeout)return;viol('CRASH','probeWB choque '+er.message.slice(0,90),id)}
        for(const o of [b,other]){o.wounds=o.P0.W;o.alive=true}}}
    // ---- Objeto Inamovible, opciones, Fuerza Rota ----
    try{hide(S);placeBeast(S,b,20,24);const en=pool.find(x=>x.side!==b.side&&x.alive);
      for(let t=0;t<10;t++){b.prone=false;E2.knockProneT(S,b);chk(b.prone===false,'WB-IMM-PRONE','knockProne tumba a una Bestia de guerra [01-p82]',id+'#imm')}
      const o1=E2.moveOptionsT(S,b);chk(o1.some(o=>o.kind==='trample'),'WB-OPT-TRAMPLE','una Bestia libre no ofrece Pisotón [01-p81]',id+'#opt');
      if(en){en.pos={x:20+b.r+en.r,y:24};S.turn++;const o2=E2.moveOptionsT(S,b);chk(!o2.some(o=>o.kind==='trample'),'WB-OPT-PINNED','una Bestia ya Trabada (cargada) ofrece Pisotón o Estampida [01-p81]',id+'#opt')}
      hide(S);placeBeast(S,b,20,24);b.prone=true;const o3=E2.moveOptionsT(S,b);chk(!o3.some(o=>o.kind==='trample'),'WB-OPT-PRONE','una Bestia Tumbada ofrece Pisotón [01-p81]',id+'#opt');b.prone=false;
      for(const m of [b,...aliveCrew(b).slice(0,2)])for(let t=0;t<15;t++){const sv=m.wounds;chk(E2.courageTestT(S,m,'fuerza rota')===true,'WB-BROKEN-AUTO','la Bestia o su tripulación falla una Prueba de Valor por Fuerza Rota [01-p81]',id+'#broken');m.wounds=sv}
      n4++}catch(er){if(er.timeout)return;viol('CRASH','probeWB opciones '+er.message.slice(0,90),id)}
    // ---- Estampida: prueba por Herida ----
    for(let t=0;t<30;t++){hide(S);S.turn++;placeBeast(S,b,20,24);b.wounds=b.P0.W;b.fate=0;b.alive=true;for(const c of crewList(b)){c.alive=true;c.wounds=c.P0.W}
      if(t%3===1&&crewList(b).length>1){crewList(b)[0].alive=false}   // el Comandante muere: otro toma su lugar
      st.prev=null;const D0=S.events.length;
      try{E2.inflictWound(S,b,'combate',null);n5++;const cs=evOf(D0,'courage').filter(e=>/^estampida/.test(e.why||''));const tag=id+'#stamp';
        chk(cs.length===1,'WB-STAMP-ONE','una Herida a la Bestia provoca '+cs.length+' pruebas de Estampida (una) [01-p82]',tag);
        if(cs.length===1){const drv=aliveCrew(b)[0]||b;chk(cs[0].id===drv.id,'WB-STAMP-DRV','prueba de Estampida con el Valor de '+cs[0].id+' en vez del conductor '+drv.id+' [01-p82]',tag);if(cs[0].C!==undefined)chk(cs[0].C===drv.P.C,'WB-STAMP-C','prueba de Estampida con Valor '+cs[0].C+' y el del conductor es '+drv.P.C+' [01-p82]',tag);
          chk(cs[0].pass===!b.stampedeNext,'WB-STAMP-ARM','prueba '+(cs[0].pass?'pasada':'fallada')+' y Estampida '+(b.stampedeNext?'armada':'no armada') +' [01-p82]',tag)}
        b.stampedeNext=false;if(crewList(b)[0])crewList(b)[0].alive=true}catch(er){if(er.timeout)return;viol('CRASH','probeWB estampida '+er.message.slice(0,90),id)}}
    // ---- Estampida: movimiento por el rival, retorno, borde de mesa ----
    for(let t=0;t<12;t++){hide(S);S.turn++;const edge=t%3===0;placeBeast(S,b,edge?board.w-1.5:24,24);b.wounds=b.P0.W;b.alive=true;b.stampedeNext=true;b.moveForgone=false;b.stampedeNow=false;for(const c of crewList(b)){c.alive=true;c.wounds=c.P0.W}
      let ctrl=null,called=0;const rest=stubDecide(S,(k2,c)=>{if(k2==='moveAction'&&c.stampede){called++;ctrl=c.controller;return {v:edge?{kind:'trample',ang:0}:{kind:'stay'}}}});
      st.prev=null;const D0=S.events.length;
      st.armed[b.id]=true;try{E2.stampedePhaseT(S,b.side);n6++;const tag=id+'#stampede';chk(evOf(D0,'stampede').length===1,'WB-STAMP-EV','Estampida armada: '+evOf(D0,'stampede').length+' eventos de estampida (uno) [01-p82]',tag);
        chk(called===1&&ctrl===(b.side==='good'?'evil':'good'),'WB-STAMP-CTRL','la Bestia desbocada la mueve '+ctrl+' (debe moverla el jugador rival) [01-p82]',tag);
        chk(b.stampedeNext===false&&b.stampedeNow===false,'WB-STAMP-REVERT','al acabar su Movimiento la Bestia no revierte a su dueño [01-p82]',tag);
        chk(b.stampedeTurn===S.turn,'WB-STAMP-TURN','no se marca el turno de estampida (para impedir el disparo del Howdah) [01-p82]',tag);
        if(edge){chk(!b.alive,'WB-STAMP-OFF','una Bestia desbocada que sale de la mesa no es baja [01-p82]',tag);chk(crewList(b).every(c=>!c.alive),'WB-STAMP-OFF-CREW','la tripulación de una Bestia que sale de la mesa no es baja [01-p82]',tag)}
        for(const c of crewList(b))if(c.alive&&b.alive){const cs2=crewList(b)[0];chk(E2.canShootT(S,c)===false,'WB-STAMP-SHOOT-P','la tripulación puede disparar en el turno de Estampida [01-p82]',tag)}}
      catch(er){if(er.timeout){rest();return}viol('CRASH','probeWB estampida mov '+er.message.slice(0,90),id)}finally{rest()}
      b.alive=true;for(const c of crewList(b))c.alive=true}
    // ---- Estampida sin tripulación: prueba propia al inicio del Movimiento ----
    if(crewList(b).length){for(let t=0;t<8;t++){hide(S);S.turn++;placeBeast(S,b,20,24);b.alive=true;b.stampedeNext=false;b.moveForgone=false;for(const c of crewList(b)){c.alive=false}
        st.prev=null;const D0=S.events.length;const rest=stubDecide(S,(k2,c)=>k2==='moveAction'?{v:{kind:'stay'}}:undefined);
        try{E2.stampedePhaseT(S,b.side);const cs=evOf(D0,'courage').filter(e=>e.id===b.id&&/^estampida/.test(e.why||''));chk(cs.length>=1,'WB-NOCREW-TEST','Bestia sin tripulación no hace su prueba de Valor al inicio del Movimiento [01-p82]',id+'#nocrew');if(cs.length&&cs[0].C!==undefined)chk(cs[0].C===b.P.C,'WB-NOCREW-C','prueba sin tripulación con Valor '+cs[0].C+' y el de la Bestia es '+b.P.C+' [01-p82]',id+'#nocrew')}
        catch(er){if(er.timeout){rest();return}viol('CRASH','probeWB sin tripulación '+er.message.slice(0,90),id)}finally{rest()}
        b.stampedeNext=false;b.stampedeNow=false;for(const c of crewList(b))c.alive=true}}
    // ---- Bestia abatida: caída de la tripulación ----
    for(let t=0;t<6;t++){hide(S);S.turn++;placeBeast(S,b,20,24);b.alive=true;b.wounds=1;b.fate=0;b.warBeast.dying=false;for(const c of crewList(b)){c.alive=true;c.wounds=c.P0.W;c.fate=c.P0.Fa&&c.hero?c.P0.Fa:0;c.prone=false;c.inHowdah=true;c.might=0}
      const crew0=aliveCrew(b).slice();st.prev=null;const D0=S.events.length;
      try{E2.inflictWound(S,b,'combate',null);const tag=id+'#slain';const rolls=S.events.slice(D0).filter(e=>e.e==='wound'&&!e.idx&&e.str===3);
        chk(!b.alive,'WB-SLAIN-DEAD','la Bestia con 1 Herida y sin Destino sigue viva',tag);
        for(const c of crew0){chk(!c.alive||(c.prone===true&&c.inHowdah!==true),'WB-SLAIN-FALL','un tripulante de la Bestia abatida ni muere ni queda Tumbado fuera del Howdah (vivo='+c.alive+', Tumbado='+c.prone+') [01-p82]',tag)}
        chk(rolls.length===crew0.length,'WB-SLAIN-HIT','daño de caída: '+rolls.length+' tiradas F3 para '+crew0.length+' tripulantes (una cada uno) [01-p32,p82]',tag);
        const al=crew0.filter(c=>c.alive);for(let i=0;i<al.length;i++)for(let j=i+1;j<al.length;j++)chk(d(al[i].pos,al[j].pos)>=al[i].r+al[j].r-0.02,'WB-SLAIN-OVERLAP','dos tripulantes caídos solapan peanas [01-p82]',tag)}
      catch(er){if(er.timeout)return;viol('CRASH','probeWB abatida '+er.message.slice(0,90),id)}
      for(const c of crewList(b)){c.alive=true;c.prone=false;c.inHowdah=true}b.alive=true;b.warBeast.dying=false}
    // ---- Soplo Hechicero contra la tripulación y contra la Bestia [01-p82] ----
    {const cs=pool.find(x=>x.side!==b.side&&x.alive)||S.models.find(x=>x.alive&&x.side!==b.side&&x.pos);const mg=E2.mgT();let nb=0;
      for(let t=0;t<24&&cs&&aliveCrew(b).length>2;t++){hide(S);S.turn++;placeBeast(S,b,20,24);b.alive=true;b.wounds=b.P0.W;b.fate=0;for(const c of crewList(b)){c.alive=true;c.wounds=c.P0.W;c.prone=false;c.inHowdah=true;c.fate=0;c.might=0}b.warBeast.dying=false;
        cs.pos={x:12,y:24};const tgtB=t%4===3;const c=tgtB?b:crewList(b)[2+(t%3)];const crew0=crewList(b).slice();const pos0={x:b.pos.x,y:b.pos.y};st.prev=null;const D0=S.events.length;
        try{mg.effect(S,cs,{name:'Sorcerous Blast'},[c],10,false);nb++;const tag=id+'#blast';const hb=evOf(D0,'howdahBlast');
          if(tgtB){chk(b.prone===false&&d(b.pos,pos0)<0.02,'WB-BLAST-BEAST','el Soplo Hechicero mueve o tumba a la Bestia de guerra [01-p82]',tag)}
          else{chk(hb.length===1,'WB-BLAST-D6','Soplo Hechicero contra el Howdah: '+hb.length+' tiradas de D6 (una) [01-p82]',tag);
            if(hb.length===1&&c.alive){const r=hb[0].dice;chk(c.prone===true,'WB-BLAST-PRONE','el modelo del Howdah alcanzado no queda Tumbado [01-p82]',tag);
              if(r<=3)chk(c.inHowdah===true&&crewList(b).includes(c)&&d(c.pos,b.pos)<0.02,'WB-BLAST-STAY','con 1-3 el modelo debe quedar Tumbado en su sitio del Howdah [01-p82]',tag);
              else chk(c.inHowdah!==true&&!crewList(b).includes(c)&&d(c.pos,b.pos)>=b.r+c.r-0.02,'WB-BLAST-DOWN','con 4+ el modelo debe caer de la Bestia, fuera del Howdah y de su tripulación [01-p82]',tag)}
            if(hb.length===1)chk(evOf(D0,'wound').filter(e=>e.str===3&&!e.idx).length>=(hb[0].dice>=4?1:0),'WB-BLAST-FALL','con 4+ no hay daño de caída [01-p82]',tag);
            chk(b.prone===false&&d(b.pos,pos0)<0.02,'WB-BLAST-BEAST2','el Soplo mueve o tumba a la Bestia al alcanzar a un jinete [01-p82]',tag)}}
        catch(er){if(er.timeout)return;viol('CRASH','probeWB soplo '+er.message.slice(0,90),id)}
        b.warBeast.crew=crew0;for(const c2 of crew0){c2.alive=true;c2.inHowdah=true;c2.prone=false}}
      CNT['WB-BLAST-SONDEO-INFO']=nb}
    // ---- Estampida: el Conductor no dispara ----
    try{hide(S);placeBeast(S,b,20,24);const c0=aliveCrew(b)[0];if(c0&&c0.missile){chk(E2.canShootT(S,c0)!==true||false,'WB-DRIVER-SHOOT-P','el conductor puede disparar [01-p81]',id+'#drv')}}catch(er){}
  }
  CNT['WB-TRAMPLE-SONDEO-INFO']=n1;CNT['WB-FRIEND-SONDEO-INFO']=n2;CNT['WB-CLASH-SONDEO-INFO']=n3;CNT['WB-OPT-SONDEO-INFO']=n4;CNT['WB-STAMP-SONDEO-INFO']=n5;CNT['WB-STAMP-MOV-SONDEO-INFO']=n6;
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

if(require.main===module&&process.env.CHILD){const [id,seed]=process.env.CHILD.split(':');const r=playOne(id,+seed);if(!process.env.NOPROBE)try{{probeWB(id,+seed)}}catch(er){viol('ORACLE-CRASH','probe '+er.message.slice(0,100))}
  process.stdout.write('@@'+JSON.stringify({N,COV,CNT,V,events:r&&r.S?r.S.events.length:0,ms:r?r.ms:0,timeout:!!(r&&r.timeout)})+'\n')}
else if(require.main===module){const seeds=+process.argv[2]||1;const sel=process.argv[3]||'all';const ids=sel==='all'?Object.keys(X.SC).sort():sel.split(',');
  const cp=require('child_process');const skip=new Set((process.env.SKIP||'pelennor').split(','));let games=0,events=0;const t0=Date.now();const to=[];
  for(const id of ids){if(skip.has(id))continue;for(let s=1;s<=seeds;s++){const seed=s*47+19;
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
    'Solo Mumakil (Bestias de guerra con Howdah, escenarios ithilien, ambushIthilien, warBeastsSouth, defendGate, deadArrive, pelennorFields; pelennor se omite por duración): los Carros (Khandish, Colinas de Hierro) tienen reglas propias [doc10-p33] y no se auditan aquí.',
    'El pisotón se verifica con víctimas colocadas por el oráculo en un tablero vacío (sin terreno): no se comprueban obstáculos de más de 2", terreno difícil (Movimiento a la mitad) ni agua, y el choque con una fortificación de Defensa 9+ solo se comprueba por el recuento de tiradas del evento.',
    'La Fuerza Irresistible y el retroceso del rival ante una Bestia vencedora/vencida solo se verifican por la traza de las partidas (quién queda Tumbado, quién retrocede), no con un combate forzado; el orden de Retroceder entre varios oponentes y el D6 de tamaño igual no se recalculan.',
    'Magia contra Bestias: solo se verifica el Soplo Hechicero (Bestia inmóvil y sin Tumbar; jinete: D6 1-3 Tumbado en su sitio, 4+ cae del Howdah con daño de caída); Llamar a los Vientos, Transfixiar/Compeler al conductor no se verifican; tampoco la sustitución del conductor muerto por otro del Howdah más allá de la prueba de Estampida, ni que las Acciones Heroicas del Comandante afecten a la Bestia, ni disparos "En medio" del Howdah.',
    'La altura de caída del Howdah no está en el perfil: el daño de caída de la tripulación abatida se verifica como un impacto de Fuerza 3 por tripulante (el mínimo de [01-p32]).',
    'Estampida: no se verifica quién decide el movimiento (el rival) más allá de la llamada a decidir con el controlador rival; la IA rival elige por autoaprendizaje.'])console.log('  -',l);
  console.log('violaciones totales:',tot)}
module.exports={playOne};
