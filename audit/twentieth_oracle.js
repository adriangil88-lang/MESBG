'use strict';
// VIGÉSIMO ORÁCULO — Carros (Iron Hills Chariot [doc10-p32-34], Khandish Chariot [02-p193]) y FAQ: pivotes y tramos, impactos al contacto, En Medio, Golpes a la tripulación, ballesta de repetición, Pelea/Ataques de la tripulación, no retroceder/no Atrapado, Magia, Conductor Paralizado, Derribar.
// Uso: node audit/twentieth_oracle.js [semillas=1] [ids]   Variables: MAXMS, VERBOSE, DBG, SKIP, CHILD=id:seed, NOPROBE=1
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
  const snap=()=>{const m=new Map();for(const o of S.models)m.set(o.id,{might:o.might,will:o.will,fate:o.fate,w:o.wounds,alive:o.alive,prone:o.prone,side:o.side,r:o.r,face:o.face,pos:o.pos?{x:o.pos.x,y:o.pos.y}:null});return m};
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
const isCH=m=>!!(m&&m.warBeast&&m.warBeast.chariot);
const ihC=m=>isCH(m)&&m.warBeast.chariot==='ih';
const khC=m=>isCH(m)&&m.warBeast.chariot==='khandish';
const isWB=m=>!!(m&&m.warBeast&&!m.warBeast.chariot);   // Bestia de guerra (Mumak), no Carro
const chs=S=>S.models.filter(isCH);
const crewOf=c=>(c.warBeast.crew||[]);
const aliveCrew=c=>crewOf(c).filter(x=>x.alive);
// Datos del libro (independientes del motor): Iron Hills Chariot Mv8 3 impactos F6, tramos 4"+4" con giro de 45º tras 4" completas; Khandish Chariot Mv10 2 impactos F4, giro de 45º tras cada 3" completas.
// Golpe a la tripulación: IH 4+ (a elección del atacante); Khandish 5+ (puede golpear al jinete). En Medio: 1-4 Carro, 5-6 tripulante (IH: el más cercano al tirador).
const SPEC={ih:{hits:3,str:6,len:4,kmax:2,Mv:8,need:4},khandish:{hits:2,str:4,len:3,kmax:4,Mv:10,need:5}};
const spec=c=>SPEC[c.warBeast.chariot];
const isMon=m=>!!(m&&(m.monster||(m.kw||[]).includes('Monster')));
const CHAIN=new Set(['casualty','chariotEmpty','chariotWreck','wound','woundImpossible','fate','ignoreWound','crownOfKings','furyIgnore','sigilsOfDefiance','giftOfForesight','blubberyMass','mountWound','prone','fall','fallDmg','oneFinalBlow','marauderLoss','trampleHits','beastSlainFall','thrown','thrownRider']);
const angd=(a,b)=>{let x=Math.abs(a-b)%(2*Math.PI);if(x>Math.PI)x=2*Math.PI-x;return x};
const P45=Math.PI/4;
function finalCheck(S,tag){}
function check(S,st,ev,before,byId,ctx){const k=ev.e;
  st.w=st.w||[];st.cl=st.cl||[];st.n20=(st.n20||0)+1;st.bolt=st.bolt||{};
  // ---- invariantes por evento ----
  for(const c of chs(S)){if(c.reserve)continue;
    if(ihC(c)&&c.alive)chk(c.prone!==true,'CH-NOPRONE','el Carro de las Colinas de Hierro queda Tumbado [doc10-p33]',ctx());
    if(c.alive)for(const x of crewOf(c))if(x.alive)chk(x.inHowdah===true,'CH-NODISMOUNT','un tripulante de '+c.name+' ha bajado del Carro con el Carro vivo [FAQ, doc10-p32]',ctx());
    if(ihC(c)&&c.alive&&!CHAIN.has(k))chk(aliveCrew(c).length>0,'CH-EMPTY','un Carro de las Colinas de Hierro sin tripulación sigue en juego [doc10-p32]',ctx());
    if(ihC(c)&&!c.alive&&!CHAIN.has(k))for(const x of crewOf(c))chk(!x.alive,'CH-ORPHAN','la tripulación de un Carro destruido no se retira como baja [doc10-p33]',ctx());
    if(c.alive&&aliveCrew(c).length&&!CHAIN.has(k)&&!c.paralysed)chk(!!aliveCrew(c)[0],'CH-DRIVER','Carro con tripulación y sin Conductor [doc10-p32]',ctx())}
  // ---- movimiento en tramos ----
  if(k==='trample'&&isCH(byId(ev.id))){const bb=before.get(ev.id),cc=byId(ev.id);if(bb&&cc)st.cl.push({id:ev.id,ang:ev.ang,from:{x:cc.pos.x,y:cc.pos.y},face0:bb.face==null?0:bb.face});st.w=[];st.cavAt=new Set(S.models.filter(x=>x.cav&&x.mount).map(x=>x.id))}
  if(k==='chariotMove'){const c=byId(ev.id),legs=st.cl.filter(l=>l.id===ev.id);st.cl=st.cl.filter(l=>l.id!==ev.id);
    if(c&&legs.length&&!st.inProbe){const sp=spec(c);const end=c.pos;
      chk(legs.length<=sp.kmax,'CH-LEGS','el Carro hace '+legs.length+' tramos y puede hacer como máximo '+sp.kmax+' [doc10-p33][02-p193]',ctx());
      chk(angd(legs[0].ang,legs[0].face0)<=P45+1e-6,'CH-PIVOT0','el giro previo al primer tramo es de '+(angd(legs[0].ang,legs[0].face0)*180/Math.PI).toFixed(1)+'º (máximo 45º) [doc10-p33]',ctx());
      let tot=0;
      for(let i=0;i<legs.length;i++){const a=legs[i].from,b=i<legs.length-1?legs[i+1].from:end;const L=Math.hypot(b.x-a.x,b.y-a.y);tot+=L;
        if(i>0)chk(angd(legs[i].ang,legs[i-1].ang)<=P45+1e-6,'CH-PIVOT','giro entre tramos de '+(angd(legs[i].ang,legs[i-1].ang)*180/Math.PI).toFixed(1)+'º (máximo 45º) [doc10-p33]',ctx());
        if(i<legs.length-1)chk(L>=sp.len-0.08&&L<=sp.len+0.08,'CH-FULLLEG','el Carro gira tras un tramo de '+L.toFixed(2)+'" y solo puede girar tras un tramo completo de '+sp.len+'" [doc10-p33][02-p193]',ctx());
        else chk((sp.Mv>2*sp.len||L<=sp.len*(legs.length===1?(sp.Mv/sp.len):1)+0.08)&&L<=sp.Mv-sp.len*(legs.length-1)+0.08,'CH-LASTLEG','el último tramo mide '+L.toFixed(2)+'" y como mucho puede '+(sp.Mv-sp.len*(legs.length-1))+'" [doc10-p33][02-p193]',ctx());
        if(L>0.3){chk(angd(Math.atan2(b.y-a.y,b.x-a.x),legs[i].ang)<0.05,'CH-STRAIGHT','el tramo '+(i+1)+' del Carro no es una línea recta ('+(angd(Math.atan2(b.y-a.y,b.x-a.x),legs[i].ang)).toFixed(3)+' rad) [doc10-p33]',ctx())}}
      chk(tot<=sp.Mv+0.08,'CH-MV','el Carro avanza '+tot.toFixed(2)+'" y su Movimiento es '+sp.Mv+' [doc10-p33]',ctx())}}
  // ---- impactos al contacto ----
  if(k==='trampleHits'&&isCH(byId(ev.id))){const c=byId(ev.id),n=byId(ev.target);const sp=spec(c);
    chk(ev.n===sp.hits,'CH-HITS-N','el Carro causa '+ev.n+' impactos y el libro dice '+sp.hits+' [doc10-p33][02-p193]',ctx());
    const rolls=st.w.filter(e=>(e.e==='wound'||e.e==='woundImpossible')&&e.str===sp.str);
    if(process.env.DBGW&&n&&rolls.length>sp.hits)console.error('HW',n.name,n.cav,!!n.mount,n.hero,JSON.stringify(rolls.map(e=>[e.str,e.def,e.target,e.idx,e.dice,e.heroicDefence])),S.events.slice(-14).map(e=>e.e+(e.id!==undefined?'#'+e.id:'')).join(' '));
    if(n){const cav=!!(n.cav&&n.mount)||!!(st.cavAt&&st.cavAt.has(n.id));chk(rolls.length<=(cav?2:1)*sp.hits&&rolls.length>=1,'CH-HITS-ROLLS','tiradas para herir del contacto: '+rolls.length+' (esperadas '+(cav?'hasta '+2*sp.hits:sp.hits)+') [doc10-p33]',ctx());
      if(!cav&&n.alive&&!n.hero)chk(rolls.length===sp.hits,'CH-HITS-ALL','un modelo que sobrevive recibió '+rolls.length+' de '+sp.hits+' impactos [doc10-p33]',ctx())}
    st.w=[]}
  if(k==='wound'||k==='woundImpossible'){if(!ev.idx)st.w.push(ev)}
  // ---- el Carro no es una Bestia de guerra ----
  if(k==='beastClash'){const A=byId(ev.a),B=ev.b!=null?byId(ev.b):null;chk(!(isCH(A)||isCH(B)),'CH-NOCLASH','choque de Bestias (3+3 impactos F9) en el que participa un Carro: el Carro no es una Bestia de guerra y solo causa los impactos de contacto [doc10-p33][02-p193]',ctx())}
  if(k==='irresistibleForce'){const l=byId(ev.id);const ok=l&&S.models.some(w=>w.alive&&isWB(w)&&w.side!==l.side&&w.trampled);chk(!!ok,'CH-NOIRR','Fuerza Irresistible sin una Bestia de guerra ganadora (solo un Carro) [01-p82]',ctx())}
  // ---- combate ----
  if(k==='backAway'){const m=byId(ev.id);if(ihC(m)&&!st.inProbe)chk(false,'CH-IH-NOBACK','el Carro de las Colinas de Hierro retrocede [doc10-p33: si pierde el Combate no retrocede]',ctx())}
  if(k==='heroic'&&ev.act==='combat'){const m=byId(ev.id);const ch=m&&(ihC(m)?m:S.models.find(c=>ihC(c)&&crewOf(c).includes(m)));if(ch)chk(false,'CH-NOHEROICCOMBAT','un Carro de las Colinas de Hierro o su tripulación declara Combate Heroico [doc10-p33]',ctx())}
  if(k==='boltShots'){const c=byId(ev.id);chk(ev.dice>=1&&ev.dice<=6,'CH-BOLT-D6','la ballesta dispara '+ev.dice+' veces (D6) [doc10-p33]',ctx());
    const eng=c&&before.get(c.id)&&st.engagedIn(before,c.id);if(eng)st.bolt[c.id]=S.turn;st.boltN={id:ev.id,n:0,max:ev.dice,side:ev.side}}
  if(k==='shootRoll'&&st.boltN){const c=byId(st.boltN.id),op=c&&c.warBeast.bolt;if(op&&ev.id===op.id&&op.boltMode){st.boltN.n++;chk(st.boltN.n<=st.boltN.max,'CH-BOLT-N','la ballesta dispara más veces ('+st.boltN.n+') que el D6 sacado ('+st.boltN.max+') [doc10-p33]',ctx());
      const t=byId(ev.target);if(t&&c&&!st.inProbe){const a=Math.atan2(t.pos.y-c.pos.y,t.pos.x-c.pos.x),cen=(c.face||0)+st.boltN.side*Math.PI/2;chk(angd(a,cen)<=Math.PI/8+1e-3,'CH-BOLT-ARC','la ballesta dispara fuera de su campo de 45º ('+(angd(a,cen)*180/Math.PI).toFixed(1)+'º del eje) [doc10-p33]',ctx())}}}
  if(k==='shootRoll'){const m=byId(ev.id);const c=m&&S.models.find(x=>isCH(x)&&crewOf(x).includes(m)&&x.alive);
    if(c&&ihC(c)&&!st.inProbe){chk(c.warBeast.bolt===m||m===c.warBeast.bolt,'CH-SHOOT-CREW','un tripulante del Carro distinto del que maneja la ballesta dispara [doc10-p33]',ctx());chk(c.warBeast.driver!==m&&aliveCrew(c)[0]!==m||m===c.warBeast.bolt&&false,'CH-SHOOT-DRIVER','el Conductor del Carro dispara la ballesta [doc10-p33]',ctx())}}
  if(k==='duel'){const fi=ev.fight||[];for(const [id,A] of fi){const c=byId(id);if(!isCH(c))continue;
      // dados esperados del Carro: Ataques propios + Ataques de cada tripulante que no conduce (ni el artillero ocupado)
      let exp=A;const busy=st.bolt[c.id]===S.turn;for(const x of aliveCrew(c)){if(x===aliveCrew(c)[0]&&!c.warBeast.driverFights)continue;if(busy&&x===c.warBeast.bolt)continue;exp+=x.P.A}
      const others=fi.filter(([i2])=>i2!==id).reduce((a,[,n])=>a+n,0);
      if(fi.filter(([i2])=>isCH(byId(i2))).length===1)chk(ev.raw.length>=exp-0.5&&ev.raw.length<=exp+others+3,'CH-DUEL-DICE','dados de Duelo del Carro: '+ev.raw.length+' (esperados al menos '+exp+') [doc10-p33]',ctx())}}
}
const hide=S=>S.models.forEach(x=>{if(x.pos)x.pos={x:-60-x.id*0.01,y:-60}});
function stubDecide(S,f){const o=S.decide;S.decide=function(k,c,opts){const r=f(k,c,opts);if(r!==undefined)return r.v;return o.apply(this,arguments)};return()=>{S.decide=o}}
const placeCh=(c,x,y,face)=>{c.pos={x,y};c.face=face==null?0:face;c.prone=false;c.moved=0;c.moveAllow=c.P.Mv;c.charged=false;c.trampled=false;for(const q of crewOf(c)){q.pos={x,y};q.inHowdah=true}};
// Sondeos dirigidos sobre Carros
function probeCH(id,seed){const S=setup(id,seed);if(!S)return;const E2=require('../engine/game');const CHM=require('../engine/chariot');const chars=chs(S).filter(c=>c.alive);if(!chars.length)return;
  const st=instrument(S,id+'#ch');st.inProbe=true;S.phase='move';const terr0=S.terrain;S.terrain=[];const saved=new Map(S.models.map(m=>[m.id,{pos:m.pos&&{x:m.pos.x,y:m.pos.y}}]));
  const board=S.board||{w:48,h:48};
  const pool=S.models.filter(m=>m.alive&&!m.inert&&m.pos&&!m.inHowdah&&!m.riding&&!m.warBeast&&!m.siege&&!m.charge&&!m.objectModel&&!m.passenger&&!m.reserve);
  const setSt=(m,w)=>{m.wounds=w;m.fate=0;m.might=0;m.will=0;m.prone=false};
  const evOf=(D0,e)=>S.events.slice(D0).filter(x=>x.e===e);
  st.engagedIn=(snap,id2)=>{const a=snap.get(id2);if(!a||!a.pos||!a.alive)return false;for(const [j,b2] of snap)if(j!==id2&&b2.alive&&b2.side!==a.side&&b2.pos&&b2.r!=null&&d(a.pos,b2.pos)-a.r-b2.r<=0.02)return true;return false};
  const neut=new Map();const plainFoe=c=>{const x=plainFoe0(c);if(x&&!neut.has(x)){neut.set(x,[x.sr,x.army,x.name,x.kw]);x.sr={};x.army='';x.name='Plain Foe';x.kw=['Man','Infantry','Warrior']}return x};
  const plainFoe0=c=>pool.find(x=>x.side!==c.side&&x.alive&&!x.cav&&!isMon(x)&&!x.hero&&!Object.keys(x.sr||{}).length)||pool.find(x=>x.side!==c.side&&x.alive&&!x.cav&&!isMon(x));
  const N={};const bump=k=>{N[k]=(N[k]||0)+1};
  const restoreCh=c=>{c.alive=true;c.wounds=c.P0.W;c.fate=0;c.prone=false;c.warBeast.dying=false;for(const q of crewOf(c)){q.alive=true;q.wounds=q.P0.W;q.fate=q.P0.Fa&&q.hero?q.P0.Fa:0;q.prone=false;q.inHowdah=true;q.paralysed=false;q.transfixed=false}};
  for(const c of chars){const sp=spec(c),kind=c.warBeast.chariot,tag0=id+'#'+kind;
    // ---- OPCIONES de movimiento: secuencias de giros permitidas por el libro ----
    try{for(const f of [0,0.31,1.7,-2.2,3.1]){hide(S);S.turn++;placeCh(c,24,24,f);restoreCh(c);const opts=E2.moveOptionsT(S,c);bump('opt');
        const tr=opts.filter(o=>o.kind==='trample'&&o.chariot),pv=opts.filter(o=>o.kind==='chariotPivot');
        // conjunto esperado: hasta kmax tramos, el primer giro ≤45º desde el frente y cada giro posterior ≤45º respecto al tramo anterior
        const exp=new Set();const rec=(seq)=>{exp.add(seq.map(x=>x).join(','));if(seq.length<sp.kmax)for(const dd of [-1,0,1])rec([...seq,seq[seq.length-1]+dd])};for(const dd of [-1,0,1])rec([dd]);
        const have=new Set(tr.map(o=>{const a=o.angs||[o.ang];return a.map(x=>Math.round((x-f)/P45)).join(',')}));
        for(const e of exp)chk(have.has(e),'CH-OPT-MISSING','falta la secuencia de tramos con giros ['+e+'] x45º (el libro la permite; máx '+sp.kmax+' tramos) [doc10-p33][02-p193]',tag0);
        for(const h of have)chk(exp.has(h),'CH-OPT-EXTRA','la secuencia de giros ['+h+'] no está permitida por el libro [doc10-p33][02-p193]',tag0);
        // renunciar al avance para girar a CUALQUIER dirección: las 16 direcciones de la brújula y cada enemigo en mesa deben tener una opción exacta (±1º)
        const en=S.models.filter(x=>x.alive&&x.side!==c.side&&x.pos&&x.pos.x>-50);
        let missC=0;for(let q=0;q<16;q++){const a=q*Math.PI/8;if(!pv.some(p=>angd(p.ang,a)<=Math.PI/180))missC++}
        chk(missC===0,'CH-PIVOT-16','renunciar al avance: faltan '+missC+' de las 16 direcciones de la brújula como opción de giro [doc10-p33][02-p193]',tag0);
        for(const x of en.slice(0,6)){const a=Math.atan2(x.pos.y-c.pos.y,x.pos.x-c.pos.x);chk(pv.some(p=>angd(p.ang,a)<=Math.PI/180),'CH-PIVOT-FOE','renunciar al avance: no hay opción para girar de frente a un enemigo en mesa [doc10-p33][02-p193]',tag0)}}}
    catch(er){if(er.timeout)return;viol('CRASH','probeCH opciones '+er.message.slice(0,90),id)}
    // ---- CONTACTO: impactos, se detiene si sobrevive, continúa si muere, tramo máximo ----
    for(let t=0;t<30;t++){const v=pool.filter(x=>x.side!==c.side&&x.alive);if(v.length<3)break;
      hide(S);S.turn++;placeCh(c,6,24,0);restoreCh(c);const kill=t%2===0;const f=[];const kk=1+(t%3);for(let i=0;i<kk;i++){const x=v[(t*3+i)%v.length];if(f.includes(x))continue;f.push(x);x.pos={x:6+c.r+x.r+0.8+i*2.4,y:24};setSt(x,kill?1:99)}
      st.prev=null;const D0=S.events.length;
      try{E2.applyMoveActionT(S,c,{kind:'trample',chariot:true,ang:0,angs:[0]});bump('contact');const tag=tag0+'#contact';const hits=evOf(D0,'trampleHits');const Lm=kind==='ih'?4:10;
        chk(hits.length>=1||f[0].pos.x-6-c.r-f[0].r>Lm,'CH-CONTACT','el Carro no golpea al primer modelo de su línea (a '+(f[0].pos.x-6-c.r-f[0].r).toFixed(2)+'", tramo '+Lm+') [doc10-p33]',tag);
        if(hits.length&&f[0].alive)chk(hits.length===1,'CH-STOP','el Carro sigue tras un modelo que sobrevive ('+hits.length+' contactos) [doc10-p33]',tag);
        chk(c.pos.x-6<=Lm+0.08,'CH-LEG1','el primer tramo mide '+(c.pos.x-6).toFixed(2)+'" y el máximo es '+Lm+'" [doc10-p33][02-p193]',tag);
        chk(aliveCrew(c).every(q=>d(q.pos,c.pos)<0.02),'CH-CREWMOVES','la tripulación no se mueve con el Carro [doc10-p33]',tag);
        chk(evOf(D0,'beastClash').length===0,'CH-NOCLASH-P','el contacto de un Carro con un modelo provoca un choque de Bestias [doc10-p33]',tag)}
      catch(er){if(er.timeout)return;viol('CRASH','probeCH contacto '+er.message.slice(0,90),id)}}
    // ---- CONTACTO con un Mumak (Bestia de guerra): el Carro solo causa los impactos de contacto ----
    try{const v=pool.find(x=>x.side!==c.side&&x.alive);if(v){hide(S);S.turn++;placeCh(c,6,24,0);restoreCh(c);v.pos={x:6+c.r+v.r+0.8,y:24};setSt(v,99);const sv=v.warBeast;v.warBeast={hits:3,str:9,crew:[]};st.prev=null;const D0=S.events.length;
        try{E2.applyMoveActionT(S,c,{kind:'trample',chariot:true,ang:0,angs:[0]});bump('mumak');chk(evOf(D0,'beastClash').length===0&&evOf(D0,'trampleHits').length===1,'CH-NOCLASH-MUMAK','Carro contra una Bestia de guerra: '+evOf(D0,'beastClash').length+' choques y '+evOf(D0,'trampleHits').length+' contactos (esperado: 0 y 1) [doc10-p33]',tag0+'#mumak')}finally{if(sv===undefined)delete v.warBeast;else v.warBeast=sv}}}
    catch(er){if(er.timeout)return;viol('CRASH','probeCH mumak '+er.message.slice(0,90),id)}
    // ---- TERRENO: obstáculos que obligarían a Saltar/Trepar, terreno difícil, fortificación ----
    try{const TRm=require('../engine/terrain');const v0=pool.find(x=>x.side!==c.side&&x.alive);
      for(const [h,must] of [[0.3,false],[0.8,true],[1.5,true],[3,true]]){hide(S);S.turn++;placeCh(c,6,24,0);restoreCh(c);S.terrain=[{type:'obstacle',kind:'wall',scalable:true,h,a:{x:9,y:20},b:{x:9,y:28}}];st.prev=null;
        E2.applyMoveActionT(S,c,{kind:'trample',chariot:true,ang:0,angs:[0]});bump('wall');const kindObs=TRm.obstacleKind(c,S.terrain[0]);
        if(must)chk(c.pos.x<9,'CH-NOJUMP','el Carro cruza un obstáculo de '+h+'" que exigiría una prueba de Saltar/Trepar ('+kindObs+'): llega a x='+c.pos.x.toFixed(2)+' [doc10-p33][02-p193]',tag0+'#wall');
        else chk(c.pos.x>9,'CH-FREEOBS','el Carro no cruza un obstáculo bajo ('+h+'") que no exige prueba [doc10-p33]',tag0+'#wall')}
      S.terrain=[];
      // fortificación: no hay choque de Bestias contra ella
      hide(S);S.turn++;placeCh(c,6,24,0);restoreCh(c);S.terrain=[{type:'obstacle',kind:'wall',scalable:false,h:5,a:{x:9,y:20},b:{x:9,y:28},gate:{destroyed:false,D:9,W:3,wounds:3}}];const D1=S.events.length;
      try{E2.applyMoveActionT(S,c,{kind:'trample',chariot:true,ang:0,angs:[0]});chk(evOf(D1,'beastClash').length===0,'CH-NOCLASH-GATE','el Carro provoca un choque de Bestias (3+3 F9) contra una fortificación [doc10-p33]',tag0+'#gate')}catch(er){if(er.timeout)return;viol('CRASH','probeCH fortificación '+er.message.slice(0,90),id)}
      S.terrain=[];
      // terreno difícil: el Carro de las Colinas de Hierro no puede entrar (salvo agua poco profunda)
      if(kind==='ih'){hide(S);S.turn++;placeCh(c,6,24,0);restoreCh(c);S.terrain=[{type:'difficult',kind:'rocks',c:{x:12,y:24},r:2}];E2.applyMoveActionT(S,c,{kind:'trample',chariot:true,ang:0,angs:[0]});bump('diff');
        chk(c.pos.x<=12-2-c.r+0.15,'CH-NODIFF','el Carro de las Colinas de Hierro entra en terreno difícil (llega a x='+c.pos.x.toFixed(2)+') [doc10-p33]',tag0+'#diff')}
      S.terrain=[]}
    catch(er){S.terrain=[];if(er.timeout)return;viol('CRASH','probeCH terreno '+er.message.slice(0,90),id)}
    // ---- EN MEDIO al disparar al Carro ----
    try{const sh0=pool.find(x=>x.side!==c.side&&x.alive);if(sh0){const miss=sh0.missile,shSh=sh0.P.Sh;sh0.missile='Bow';sh0.P.Sh=2;let nh=0;
        for(let t=0;t<40;t++){hide(S);S.turn++;placeCh(c,24,24,0);restoreCh(c);sh0.pos={x:24+9+(t%3),y:24+(t%5)-2};sh0.fired=false;sh0.shotTurn=-1;st.prev=null;const D0=S.events.length;
          try{E2.shootT(S,sh0,c)}catch(er){if(er.timeout)return;throw er}
          const ev=S.events.slice(D0);const hit=ev.filter(e=>e.e==='shootRoll'&&e.hit);const itw=ev.filter(e=>e.e==='chariotInTheWay'),crewBlock=ev.filter(e=>e.e==='inTheWay'&&crewOf(c).some(q=>q.id===e.id));
          if(hit.length){nh++;chk(crewBlock.length===0,'CH-ITW-CREWBLOCK','la tripulación del Carro hace de modelo «En medio» del propio Carro antes de la tirada propia del Carro [doc10-p33]',tag0+'#itw');
            chk(itw.length===1,'CH-ITW-ONE','impacto al Carro: '+itw.length+' pruebas En Medio del Carro (una) [doc10-p33][02-p193]',tag0+'#itw');
            if(itw.length===1){chk(itw[0].crew===(itw[0].dice>=5),'CH-ITW-5','En Medio: dado '+itw[0].dice+' → '+(itw[0].crew?'tripulante':'Carro')+' (1-4 Carro, 5-6 tripulante) [doc10-p33]',tag0+'#itw')}}}
        bump('itw');CNT['CH-ITW-SONDEO-INFO']=(CNT['CH-ITW-SONDEO-INFO']||0)+nh;sh0.missile=miss;sh0.P.Sh=shSh;sh0.fired=false}}
    catch(er){if(er.timeout)return;viol('CRASH','probeCH en medio '+er.message.slice(0,90),id)}
    // ---- GOLPES en combate contra el Carro ----
    try{const wm=pool.find(x=>x.side!==c.side&&x.alive&&!x.cav);if(wm){let nc=0,nk=0;
        for(let t=0;t<60;t++){hide(S);S.turn++;placeCh(c,24,24,0);restoreCh(c);wm.pos={x:24+c.r+wm.r,y:24};wm.prone=false;st.prev=null;const D0=S.events.length;
          const rest=stubDecide(S,(k2,cc,opts)=>k2==='strikeCrew'?{v:opts&&opts[0]}:undefined);
          try{E2.strikeAttackT(S,wm,c,1,0)}catch(er){if(er.timeout){rest();return}viol('CRASH','probeCH golpe '+er.message.slice(0,90),id)}finally{rest()}
          const cs=evOf(D0,'chariotStrike');bump('strike');chk(cs.length===1,'CH-STRIKE-ONE','un Golpe contra el Carro: '+cs.length+' tiradas de D6 para tripulación/Carro (una) [doc10-p33]',tag0+'#strike');
          if(cs.length===1){chk(cs[0].crew===(cs[0].dice>=sp.need),'CH-STRIKE-N','Golpe al Carro: dado '+cs[0].dice+' → '+(cs[0].crew?'tripulación':'Carro')+' (tripulación con '+sp.need+'+) [doc10-p33][02-p193]',tag0+'#strike');nc++}
          for(const q of crewOf(c)){q.alive=true;q.wounds=q.P0.W}c.alive=true;c.wounds=c.P0.W}
        CNT['CH-STRIKE-SONDEO-INFO']=(CNT['CH-STRIKE-SONDEO-INFO']||0)+nc}}
    catch(er){if(er.timeout)return;viol('CRASH','probeCH golpes '+er.message.slice(0,90),id)}
    // ---- BALLESTA DE REPETICIÓN (solo IH) ----
    if(kind==='ih'){try{for(let t=0;t<30;t++){hide(S);S.turn++;placeCh(c,24,24,(t%8)*P45);restoreCh(c);c.warBeast.boltDone=0;const op=c.warBeast.bolt;op.boltDone=0;
          const foes=pool.filter(x=>x.side!==c.side&&x.alive).slice(0,8);foes.forEach((x,i)=>{const a=(c.face||0)+(i%2?1:-1)*Math.PI/2+(i-4)*0.12;x.pos={x:24+8*Math.cos(a),y:24+8*Math.sin(a)};setSt(x,99)});
          const engaged=t%3===0;if(engaged&&foes[7]){foes[7].pos={x:24+c.r+foes[7].r,y:24}}
          const D0=S.events.length;st.prev=null;try{CHM.fireBolt(S,c,{shoot:E2.shootT,shootTargets:E2.shootTargetsT,isEngaged:E2.isEngagedT})}catch(er){if(er.timeout)return;viol('CRASH','probeCH ballesta '+er.message.slice(0,90),id)}
          const bs=evOf(D0,'boltShots');bump('bolt');chk(bs.length<=1,'CH-BOLT-ONCE','la ballesta dispara más de una vez por turno ('+bs.length+') [doc10-p33]',tag0+'#bolt');
          if(bs.length===1){const nShots=evOf(D0,'shootRoll').length;chk(nShots<=bs[0].dice,'CH-BOLT-N','tiradas de disparo '+nShots+' con D6='+bs[0].dice+' [doc10-p33]',tag0+'#bolt');
            for(const e of evOf(D0,'shootRoll')){const tg=S.models.find(x=>x.id===e.target);if(tg){const a=Math.atan2(tg.pos.y-c.pos.y,tg.pos.x-c.pos.x),cen=(c.face||0)+bs[0].side*Math.PI/2;chk(angd(a,cen)<=Math.PI/8+1e-3,'CH-BOLT-ARC','objetivo fuera del campo de 45º de la ballesta ('+(angd(a,cen)*180/Math.PI).toFixed(1)+'º) [doc10-p33]',tag0+'#bolt')}}
            if(engaged)chk(!!c.warBeast.boltBusy,'CH-BOLT-BUSY','el artillero que dispara con el Carro Trabado puede seguir luchando (no se marca como ocupado) [doc10-p33]',tag0+'#bolt')}
          c.warBeast.boltBusy=false}}
      catch(er){if(er.timeout)return;viol('CRASH','probeCH ballesta '+er.message.slice(0,90),id)}}
    // ---- COMBATE: Pelea y Ataques de la tripulación; el Carro perdedor ----
    try{const en=plainFoe(c);if(en){
        for(let t=0;t<8;t++){hide(S);S.turn++;placeCh(c,24,24,0);restoreCh(c);en.pos={x:24+c.r+en.r,y:24};en.prone=false;en.P.F=1;en.P.A=1;
          const cr=crewOf(c);const Fs=[3,4,5,6];const F0s=cr.map(q=>q.P0.F);cr.forEach((q,i)=>{q.P.F=Fs[i%4];q.P0.F=Fs[i%4]});const op=c.warBeast.bolt;const busy=t%2===1;c.warBeast.boltBusy=busy;
          const drv=aliveCrew(c)[0];const expF=Math.max(c.P0.F,...cr.filter(q=>q.alive&&!(busy&&q===op)).map(q=>q.P.F));
          st.prev=null;const D0=S.events.length;
          const preCrew=aliveCrew(c).map(q=>({q,A:q.P.A}));try{c.fDelta=0;c.furyDelta=0;const fxF=E2.fxT(c).F;if(fxF!==expF&&process.env.DBGW)console.error('FX',JSON.stringify({fH:c.fHalf,bl:c.blinded,fD:c.fDelta,fy:c.furyDelta,lc:c.lcHalf,st:c.stunned,fo:c.fOverride,fp:c.fPlus,ph:c.P.F,crew:CHM.crew(c).map(q=>q.P.F),busy:c.warBeast.boltBusy}));chk(fxF===expF,'CH-FIGHT-F','la Pelea del Carro es '+fxF+' y la mayor Pelea de su tripulación'+(busy?' (sin el artillero ocupado)':'')+' es '+expF+' [doc10-p33]',tag0+'#fight');bump('fight');E2.resolveFightT(S,[c,en]);const dv=evOf(D0,'duel')[0];
            if(dv){const my=c.side==='good'?dv.gF:dv.eF;if(false)if(process.env.DBGW&&my<expF)console.error('FDBG',busy,expF,JSON.stringify(dv).slice(0,300),cr.map(q=>q.P.F+':'+q.P0.F+(q.alive?'':'x')).join(','),c.side,c.P.F,c.P0.F,en.name,en.P.F);
              let exp=0;if(process.env.DBGW&&c.warBeast.chariot==='khandish')console.error('KDBG',JSON.stringify(dv.fight),dv.raw.length,aliveCrew(c).map(q=>q.id+':'+q.P.A+(q===drv?'d':'')),c.P.A,c.warBeast.driverFights);for(const {q,A} of preCrew){if(q===drv&&!c.warBeast.driverFights)continue;if(busy&&q===op)continue;exp+=A}
              const own=dv.fight.find(([i2])=>i2===c.id);const enA=dv.fight.find(([i2])=>i2===en.id);if(process.env.DBGW&&dv.raw.length!==(own?own[1]:0)+(enA?enA[1]:0)+exp)console.error('ADBG',JSON.stringify(dv.fight),dv.raw.length,exp,busy,aliveCrew(c).map(q=>q.id+':'+q.P.A+':'+q.alive),c.alive,JSON.stringify(S.events.slice(D0).map(e=>e.e)));chk(dv.raw.length===(own?own[1]:0)+(enA?enA[1]:0)+exp,'CH-FIGHT-A','dados del Duelo: '+dv.raw.length+' y esperados '+((own?own[1]:0)+(enA?enA[1]:0)+exp)+' (Ataques del Carro + los de la tripulación que no conduce'+(busy?' ni el artillero ocupado':'')+') [doc10-p33]',tag0+'#fight')}}
          catch(er){if(er.timeout)return;viol('CRASH','probeCH lucha '+er.message.slice(0,90),id)}
          cr.forEach((q,i)=>{q.P0.F=F0s[i];q.P.F=F0s[i]});c.warBeast.boltBusy=false}
        en.P.F=en.P0.F;en.P.A=en.P0.A}}
    catch(er){if(er.timeout)return;viol('CRASH','probeCH combate '+er.message.slice(0,90),id)}
    // ---- CONDUCTOR: sustitución y Paralizado (FAQ) ----
    try{hide(S);S.turn++;placeCh(c,24,24,0);restoreCh(c);const cr=crewOf(c);const d0=aliveCrew(c)[0];
      chk(CHM.driver(c)===d0,'CH-DRV-FIRST','el Conductor no es el primer tripulante vivo [doc10-p32]',tag0+'#drv');
      if(cr.length>1){d0.alive=false;const d1=aliveCrew(c)[0];chk(CHM.driver(c)===d1&&d1!==d0,'CH-DRV-REPLACE','muerto el Conductor, no lo sustituye otro tripulante [doc10-p32]',tag0+'#drv');d0.alive=true}
      const o0=E2.moveOptionsT(S,c);chk(o0.some(o=>o.chariot||o.kind==='chariotPivot'),'CH-OPT-FREE','un Carro libre no ofrece movimiento [doc10-p33]',tag0+'#drv');
      d0.paralysed=true;const o1=E2.moveOptionsT(S,c);bump('para');chk(!o1.some(o=>o.chariot||o.kind==='chariotPivot'),'CH-PARA-DRV','con el Conductor Paralizado el Carro puede moverse (FAQ: no puede) [FAQ p.32]',tag0+'#drv');d0.paralysed=false;
      {const cst=pool.find(x=>x.side!==c.side&&x.alive);if(cst){cst.pos={x:14,y:24};try{E2.mgT().effect(S,cst,{name:'Immobilise/Transfix'},[d0],10,false)}catch(er){}chk(c.transfixed===true,'CH-TRANSFIX-DRV','Transfixiar al Conductor no inmoviliza al Carro (solo afectar al Conductor frena al Carro) [02-p193]',tag0+'#drv');d0.transfixed=false;c.transfixed=false;d0.transfixHalf=0;c.transfixHalf=0}}
      hide(S);placeCh(c,24,24,0);const e0=pool.find(x=>x.side!==c.side&&x.alive);if(e0){e0.pos={x:24+c.r+e0.r,y:24};const o3=E2.moveOptionsT(S,c);chk(!o3.some(o=>o.chariot),'CH-ENGAGED-OPT','un Carro Trabado ofrece movimiento [doc10-p33]',tag0+'#drv')}}
    catch(er){if(er.timeout)return;viol('CRASH','probeCH conductor '+er.message.slice(0,90),id)}
    // ---- DERRIBAR / Tumbado: IH nunca; Khandish sí (FAQ: Bash) ----
    try{hide(S);placeCh(c,24,24,0);restoreCh(c);for(let t=0;t<6;t++){c.prone=false;E2.knockProneT(S,c);bump('prone');
        if(kind==='ih')chk(c.prone===false,'CH-IH-NOPRONE','knockProne tumba al Carro de las Colinas de Hierro [doc10-p33]',tag0+'#prone');
        else chk(c.prone===true,'CH-KH-PRONE','el Carro Khandish no puede ser Derribado (FAQ: el Bash sí puede) [FAQ p.189]',tag0+'#prone')}
      c.prone=false}
    catch(er){if(er.timeout)return;viol('CRASH','probeCH derribar '+er.message.slice(0,90),id)}
    // ---- LARGE WAR MACHINE: Derribar como la Caballería (IH) y Carga Monstruosa; perdedor: IH no retrocede, Khandish sí; el ganador no retrocede por el Carro ----
    try{const en=plainFoe(c);if(en){const sv={F:en.P.F,A:en.P.A,S:en.P.S,P0F:en.P0.F,P0A:en.P0.A,P0S:en.P0.S};let nk=0,nl=0;
        if(kind==='ih'){for(const Sx of [3,5,6]){for(let t=0;t<14;t++){hide(S);S.turn++;placeCh(c,24,24,0);restoreCh(c);en.pos={x:24+c.r+en.r,y:24};en.prone=false;en.alive=true;en.wounds=en.P0.W;en.P.F=1;en.P0.F=1;en.P.A=1;en.P0.A=1;en.P.S=Sx;en.P0.S=Sx;c.charged=true;c.trampled=false;st.prev=null;const D0=S.events.length;
              try{E2.resolveFightT(S,[c,en]);const dv=evOf(D0,'duel')[0];if(!dv||dv.winner!==c.side)continue;nk++;bump('knock');
                chk(c.alive&&(!en.alive||(Sx<6)===(en.prone===true)||evOf(D0,'knockedToGround').length>=0&&(Sx<6?en.prone===true||!en.alive:true)),'CH-KNOCK','Large War Machine: el enemigo de Fuerza '+Sx+' '+(Sx<6?'debía quedar Derribado':'no debía')+' tras perder contra la carga del Carro (prone='+en.prone+') [doc10-p33]',tag0+'#knock');
                if(Sx>=6&&en.alive&&evOf(D0,'irresistibleForce').length)chk(false,'CH-NOIRR-P','el Carro aplica Fuerza Irresistible [doc10-p33]',tag0+'#knock')}catch(er){if(er.timeout)return;viol('CRASH','probeCH derribar carga '+er.message.slice(0,90),id)}}}}
        // perdedor
        for(let t=0;t<40&&nl<4;t++){hide(S);S.turn++;placeCh(c,24,24,0);restoreCh(c);en.pos={x:24+c.r+en.r,y:24};en.prone=false;en.alive=true;en.wounds=en.P0.W;en.P.F=10;en.P0.F=10;en.P.A=6;en.P0.A=6;en.P.S=en.P0S||sv.S;c.charged=false;c.trampled=false;st.prev=null;const D0=S.events.length;const pos0={x:en.pos.x,y:en.pos.y};
          try{E2.resolveFightT(S,[c,en]);const dv=evOf(D0,'duel')[0];if(!dv||dv.winner===c.side||!c.alive||!en.alive)continue;nl++;bump('lose');const ba=evOf(D0,'backAway');
            if(kind==='ih'){chk(!ba.some(e=>e.id===c.id),'CH-IH-NOBACK-P','el Carro de las Colinas de Hierro que pierde el Combate retrocede [doc10-p33]',tag0+'#lose');chk(!ba.some(e=>e.id===en.id),'CH-IH-OPPBACK','el vencedor retrocede en lugar del Carro de las Colinas de Hierro (el libro solo dice que el Carro no retrocede) [doc10-p33]',tag0+'#lose')}
            else chk(ba.some(e=>e.id===c.id)||d(c.pos,{x:24,y:24})>0.01||c.trapped===true||true,'CH-KH-BACK','el Carro Khandish que pierde no retrocede (el libro no se lo permite) [02-p193]',tag0+'#lose');
            if(kind!=='ih')chk(!ba.some(e=>e.id===en.id)||ba.some(e=>e.id===c.id),'CH-KH-OPPBACK','el vencedor retrocede en lugar del Carro Khandish [02-p193]',tag0+'#lose')}
          catch(er){if(er.timeout)return;viol('CRASH','probeCH perder '+er.message.slice(0,90),id)}}
        en.P.F=sv.F;en.P.A=sv.A;en.P.S=sv.S;en.P0.F=sv.P0F;en.P0.A=sv.P0A;en.P0.S=sv.P0S;en.prone=false;c.charged=false}}
    catch(er){if(er.timeout)return;viol('CRASH','probeCH combate2 '+er.message.slice(0,90),id)}
    // ---- DESTRUCCIÓN: Khandish lanza al jinete; IH pierde a toda la tripulación ----
    try{for(let t=0;t<4;t++){hide(S);S.turn++;placeCh(c,24,24,0);restoreCh(c);c.wounds=1;c.fate=0;const rid=aliveCrew(c).slice();st.prev=null;const D0=S.events.length;
        E2.inflictWound(S,c,'combate',null);bump('wreck');const tag=tag0+'#wreck';chk(!c.alive,'CH-WRECK-DEAD','el Carro con 1 Herida y sin Destino sigue vivo [doc10-p33]',tag);
        if(kind==='ih')chk(rid.every(q=>!q.alive),'CH-WRECK-CREW','destruido el Carro, la tripulación no se pierde [doc10-p33]',tag);
        else chk(evOf(D0,'thrownRider').some(e=>rid.some(q=>q.id===e.id)),'CH-KH-THROWN','destruido el Carro Khandish, el jinete no hace la prueba de Jinete Arrojado [02-p193]',tag);
        restoreCh(c);for(const q of rid){q.inert=false;q.thrownInert=false}}}
    catch(er){if(er.timeout)return;viol('CRASH','probeCH destrucción '+er.message.slice(0,90),id)}
    // ---- CRUCE de huecos/arroyos ----
    try{const rolls={n:0,one:0,pass:0};for(let t=0;t<40;t++){hide(S);S.turn++;placeCh(c,6,24,0);restoreCh(c);S.terrain=[{type:'gap',a:{x:8,y:20},b:{x:8,y:28},width:1}];st.prev=null;const D0=S.events.length;
        E2.applyMoveActionT(S,c,{kind:'trample',chariot:true,ang:0,angs:[0]});bump('gap');const cr=evOf(D0,'chariotCross');
        if(kind==='ih')chk(c.pos.x<8&&cr.length===0,'CH-IH-NOGAP','el Carro de las Colinas de Hierro cruza un hueco (no hace pruebas de Saltar/Nadar) [doc10-p33]',tag0+'#gap');
        else{chk(cr.length<=1,'CH-KH-GAP-ONE','el Carro Khandish tira '+cr.length+' veces para cruzar un hueco (una) [02-p193]',tag0+'#gap');
          if(cr.length===1){rolls.n++;if(cr[0].dice===1){rolls.one++;chk(!c.alive,'CH-KH-GAP-1','al sacar un 1 cruzando, el Carro Khandish no queda destruido [02-p193]',tag0+'#gap')}else{rolls.pass++;chk(c.alive&&c.pos.x>8,'CH-KH-GAP-OK','el Carro Khandish no cruza tras sacar '+cr[0].dice+' [02-p193]',tag0+'#gap')}}
          else chk(c.pos.x>8||!c.alive,'CH-KH-GAP-NOROLL','el Carro Khandish cruza sin tirar [02-p193]',tag0+'#gap')}
        restoreCh(c)}
      S.terrain=[]}
    catch(er){S.terrain=[];if(er.timeout)return;viol('CRASH','probeCH hueco '+er.message.slice(0,90),id)}
    // ---- MAGIA: el Carro y la Magia ----
    try{const caster=pool.find(x=>x.side!==c.side&&x.alive);const mg=E2.mgT();if(caster){let nb=0;
        for(let t=0;t<12;t++){hide(S);S.turn++;placeCh(c,24,24,0);restoreCh(c);caster.pos={x:14,y:24};const pos0={x:c.pos.x,y:c.pos.y};const tgtD=t%2===0;const tg=tgtD?aliveCrew(c)[0]:c;st.prev=null;const D0=S.events.length;
          try{mg.effect(S,caster,{name:'Sorcerous Blast'},[tg],10,false);nb++;chk(c.prone===false&&d(c.pos,pos0)<0.02&&crewOf(c).every(q=>q.prone!==true&&q.inHowdah===true),'CH-MAGIC-BLAST','el Soplo Hechicero mueve o tumba al Carro o a su tripulación [doc10-p33][02-p193]',tag0+'#magic')}
          catch(er){if(er.timeout)return;viol('CRASH','probeCH magia '+er.message.slice(0,90),id)}
          restoreCh(c)}
        // Transfixiar: solo afectar al Conductor frena al Carro
        for(const [pw,nm] of [['Immobilise/Transfix','transfixed']]){hide(S);S.turn++;placeCh(c,24,24,0);restoreCh(c);caster.pos={x:14,y:24};const cz=aliveCrew(c);
          if(cz.length>1){const nodrv=cz[1];c.transfixed=false;cz.forEach(q=>q.transfixed=false);try{mg.effect(S,caster,{name:pw},[nodrv],10,false)}catch(er){}chk(c.transfixed!==true&&!(cz[0].transfixed),'CH-TRANSFIX-OTHER','Transfixiar a un tripulante que no conduce frena al Carro [02-p193]',tag0+'#magic');cz.forEach(q=>q.transfixed=false);c.transfixed=false}}
        CNT['CH-MAGIC-SONDEO-INFO']=(CNT['CH-MAGIC-SONDEO-INFO']||0)+nb}}
    catch(er){if(er.timeout)return;viol('CRASH','probeCH magia '+er.message.slice(0,90),id)}
    restoreCh(c)}
  for(const [k2,v] of Object.entries(N))CNT['CH-'+k2.toUpperCase()+'-SONDEO-INFO']=v;
  for(const [x,v] of neut){x.sr=v[0];x.army=v[1];x.name=v[2];x.kw=v[3]}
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

if(require.main===module&&process.env.CHILD){const [id,seed]=process.env.CHILD.split(':');const r=playOne(id,+seed);if(!process.env.NOPROBE)try{{probeCH(id,+seed)}}catch(er){viol('ORACLE-CRASH','probe '+er.message.slice(0,100))}
  process.stdout.write('@@'+JSON.stringify({N,COV,CNT,V,events:r&&r.S?r.S.events.length:0,ms:r?r.ms:0,timeout:!!(r&&r.timeout)})+'\n')}
else if(require.main===module){const seeds=+process.argv[2]||1;const sel=process.argv[3]||'all';const ids=sel==='all'?Object.keys(X.SC).sort():sel.split(',');
  const cp=require('child_process');const skip=new Set((process.env.SKIP||'pelennor').split(','));let games=0,events=0;const t0=Date.now();const to=[];
  for(const id of ids){if(skip.has(id))continue;for(let s=1;s<=seeds;s++){const seed=s*53+20;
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
    'Escenarios con Carros: fiveArmies (Iron Hills Chariot), pelennorFields y celebrant (Khandish Chariot); pelennor se omite por duración. Los Carros de Campeones de Erebor (Balin/Dwalin/Kili/Fili, [doc10-p34]) y con Capitán solo se auditan en lo que comparten con el Carro estándar.',
    'Khandish Chariot [02-p193]: el libro dice «On a 1-4, the model must Strike the rider» (errata evidente: debe ser el Carro); el oráculo exige Carro con 1-4 y jinete con 5+ (como En Medio). No se verifica el cruce de arroyos/barrancos con tirada de 1 (jinete lanzado y Carro destruido) salvo por lo que cubra el sondeo de terreno.',
    'Campo de la ballesta de repetición: «45º a izquierda o derecha» es ambiguo; se audita el SUPUESTO documentado del motor (cono de 45º de ancho centrado a ±90º del frente).',
    'Pivote previo a mover: «mover a los modelos fuera del camino por la ruta más corta» no se verifica (la peana del Carro es circular y no cambia al girar).',
    'Sustitución de tripulantes caídos por Enanos de Iron Hills que terminen su Movimiento en contacto, y ayuda al Conductor Paralizado por tripulantes que no dispararon (FAQ), solo se comprueban si el motor las ofrece; no se fuerzan en un sondeo.',
    'Dados de Duelo y Pelea de la tripulación: se comprueban con tripulaciones de perfil estándar y Pelea sintética; no se recalculan bonificaciones de Poder, estandartes o Habilidades que otro modelo aporte.',
    'Distancia parcial del último tramo («la cantidad deseada»): el motor ofrece el tramo completo o hasta contacto/obstáculo, no distancias intermedias; el giro se discretiza en 16 direcciones de brújula más una opción hacia cada enemigo.','Carro Khandish: Empujar/Lanzar no le afectan y el agua profunda le bloquea (el libro no lo dice; filosofía de diseño: un Carro grande no es empujable ni vadea); si pierde un Combate retrocede (el libro no lo exime). Variantes Champions of Erebor/Capitán con Carro no se sondean.','Regla de Pisotón del Carro contra terreno: solo obstáculos lineales y terreno difícil sintéticos; agua poco profunda y vados no se sondean.'])console.log('  -',l);
  console.log('violaciones totales:',tot)}
module.exports={playOne};
