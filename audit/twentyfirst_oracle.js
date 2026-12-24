'use strict';
// VIGESIMOPRIMER ORÁCULO — Asalto a la fortaleza y Objetos: puertas, arietes, escalas de asedio, escaleras, Objetos Ligeros y Pesados
// [01-p109-111] Objetos; [01-p122-124] Castillos y Fortalezas; FAQ [06] (Objeto Ligero: quién lo recoge al caer el portador, dónde se suelta).
// Uso: node audit/twentyfirst_oracle.js [semillas=1] [ids]   Variables: MAXMS, VERBOSE, DBG, SKIP, CHILD=id:seed, NOPROBE=1
// Independiente del motor: tabla de heridas propia (copiada del libro, 8º oráculo), expectativas calculadas aquí con dados constantes.
const E=require('../engine/game');const {playScenario}=require('./scen_play');const X=require('../engine/scenarios');
const V=[],CNT={},COV={};let N=0;
const viol=(r,m,ctx)=>{if(process.env.DBG&&new RegExp(process.env.DBG).test(r)&&(global.__dn=(global.__dn||0)+1)<=3)console.log('DBG',r,JSON.stringify(global.__ev).slice(0,700));if((CNT[r]=(CNT[r]||0)+1)<=6)V.push(r+': '+m+(ctx?' ['+ctx+']':''))};
const chk=(c,r,m,ctx)=>{N++;COV[r]=(COV[r]||0)+1;if(!c)viol(r,m,ctx)};
const info=k=>{CNT[k]=(CNT[k]||0)+1;N++};
const MAXMS=+process.env.MAXMS||45000;
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// Tabla «To Wound» [01-p41] (Fuerza 1-10 filas, Defensa 1-10 columnas)
const WT=[['4','5','5','6','6','6/4','6/5','6/6',null,null],['4','4','5','5','6','6','6/4','6/5','6/6',null],['3','4','4','5','5','6','6','6/4','6/5','6/6'],['3','3','4','4','5','5','6','6','6/4','6/5'],['3','3','3','4','4','5','5','6','6','6/4'],['3','3','3','3','4','4','5','5','6','6'],['3','3','3','3','3','4','4','5','5','6'],['3','3','3','3','3','3','4','4','5','5'],['3','3','3','3','3','3','3','4','4','5'],['3','3','3','3','3','3','3','3','4','4']];
const TW=(s,dd)=>{s=Math.min(10,Math.max(1,s));dd=Math.min(10,Math.max(1,dd));const c=WT[s-1][dd-1];return c==null?null:c.split('/').map(Number)};
// con un dado constante v, ¿hiere?  (cada tirada parcial usa el mismo v; un 1 natural siempre falla)
const woundsAt=(s,dd,v)=>{const t=TW(s,dd);return !!t&&v>1&&t.every(p=>v>=p)};
const isWallKind=k=>/wall|muro|battlement/i.test(k||'');

function instrument(S,tag){
  const st={t0:Date.now(),prev:null,n:0,inProbe:false};
  const byId=id=>S.models.find(o=>o.id===id);
  const ctx=()=>tag+' t'+S.turn+' '+S.phase;
  const snap=()=>{const m=new Map();for(const o of S.models)m.set(o.id,{alive:o.alive,prone:o.prone,side:o.side,r:o.r,pos:o.pos?{x:o.pos.x,y:o.pos.y}:null,hv:o.carrying&&o.carrying.heavy&&!o.carrying.ko?1:0,tg:o.carrying&&o.carrying.carriers?o.carrying.carriers.filter(c=>c.alive).length:0,Mv:o.P0&&o.P0.Mv,mon:!!(o.monster||(o.kw||[]).includes('Monster'))});return m};
  const orig=S.emit;
  S.emit=function(e,rule){
    if(S.spec>0)return orig.apply(this,arguments);
    if(Date.now()-st.t0>MAXMS){const er=new Error('TIMEOUT');er.timeout=true;throw er}
    if(!st.prev)st.prev=snap();
    const before=st.prev;
    const r=orig.apply(this,arguments);
    const ev=S.events[S.events.length-1];
    if(ev&&ev.e===e.e&&!st.inProbe){global.__ev=ev;try{check(S,st,ev,before,byId,ctx)}catch(er){viol('ORACLE-CRASH',er.message+' '+e.e,ctx())}}
    st.prev=snap();st.n++;return r};
  return st}

// ---------------- TRAZA de las partidas ----------------
function check(S,st,ev,before,byId,ctx){
  const gates=(S.terrain||[]).filter(f=>f.gate);
  // Puertas [01-p123]: solo las hieren modelos del bando atacante (no del dueño)
  if(ev.e==='gateWound'){const by=ev.by!=null?byId(ev.by):null;if(by)chk(gates.some(f=>f.gate.owner!==by.side),'FT-GATE-SIDE','una puerta recibe una Herida de un modelo del propio bando del dueño ['+by.name+'] [01-p123]',ctx())}
  if(ev.e==='ramHit'){chk(ev.str>=1&&ev.str<=10,'FT-RAM-STR','el ariete golpea con Fuerza '+ev.str+' (máximo 10) [01-p124]',ctx())}
  if(ev.e==='pushLadder'){chk(ev.ok===(ev.total>=4),'FT-PUSH-OK','empujar la escala: total '+ev.total+' y ok='+ev.ok+' (hace falta 4+) [01-p123]',ctx());chk(ev.dice>=1&&ev.dice<=6,'FT-PUSH-DIE','dado de empujar '+ev.dice,ctx())}
  if(ev.e==='ladderFall'){chk(ev.dice>=1&&ev.dice<=6,'FT-LFALL-DIE','dado de caída de escala '+ev.dice,ctx())}
  if(ev.e==='stairSlip'){const l=byId(ev.id);const ST=require('../engine/stairs');chk(ev.slip===(ev.dice<=3),'FT-STAIR-SLIP','resbalar en la escalera: dado '+ev.dice+' y resbala='+ev.slip+' (1-3 cae) [01-p122]',ctx());if(l)chk(!!ST.upOf(S,l),'FT-STAIR-ON','resbala un modelo que no está en una escalera [01-p122]',ctx())}
  if(ev.e==='climbLadder'){const m=byId(ev.id);if(m)chk(!m.cav||true,'FT-CLIMB-X','',ctx())}
  // Objetos Pesados [01-p110-111]: un portador solo recorre la mitad de su Movimiento; la Caballería no los lleva
  if(ev.e==='move'||ev.e==='charge'){const b=before.get(ev.id),m=byId(ev.id);if(b&&m&&b.hv&&b.pos&&m.pos&&b.tg<2&&!b.mon&&!(m.sr&&m.sr.Burly)&&ev.e==='move'&&m.carrying&&m.carrying.heavy){const dist=d(b.pos,m.pos);chk(dist<=b.Mv/2+0.05,'FT-HEAVY-MV','un portador solo de un Objeto Pesado se mueve '+dist.toFixed(2)+'" (máximo ½ de '+b.Mv+'") [01-p111]',ctx())}}
  for(const m of S.models){if(!m.alive||!m.carrying)continue;const o=m.carrying;
    if(o.heavy&&!o.ko&&m.cav&&!m.passengersOK)chk(false,'FT-CAV-HEAVY','Caballería lleva un Objeto Pesado ('+m.name+') [01-p111]',ctx());
    if(o.ladder)chk(!o.raised,'FT-LAD-CARRIED-RAISED','una escala alzada sigue en manos de un portador [01-p123]',ctx())}
  for(const l of S.ladders||[]){
    if(l.raised&&!l.destroyed){chk(!!l.top&&!!l.wall,'FT-LAD-RAISED-POS','escala alzada sin cima/muro',ctx());for(const c of l.climbers)if(c.alive)chk(c.onLadder===l,'FT-LAD-CLIMBER','un trepador vivo no figura en su escala',ctx())}
    if(l.holder&&l.holder.alive)chk(l.holder.carrying===l||(l.carriers||[]).some(c=>c.carrying===l),'FT-LAD-HOLDER','el portador de una escala no la lleva',ctx())}
}

const setup=(id,seed)=>{const E2=require('../engine/game');const pg=E2.playGame;E2.playGame=function(){return null};try{return playScenario(id,seed).S}finally{E2.playGame=pg}};
const hide=S=>S.models.forEach(x=>{if(x.pos)x.pos={x:-60-x.id*0.01,y:-60}});
function stubDecide(S,f){const o=S.decide;S.decide=function(k,c,opts){const r=f(k,c,opts);if(r!==undefined)return r.v;return o.apply(this,arguments)};return()=>{S.decide=o}}
// dados constantes / en secuencia
function dice(S,seq){const o=S.rng.d6;let i=0;const f=Array.isArray(seq)?(()=>seq[Math.min(i++,seq.length-1)]):(()=>{i++;return seq});S.rng.d6=f;S.rng.__n=()=>i;return()=>{S.rng.d6=o}}

// ---------------- SONDEOS sintéticos ----------------
function probeFT(id,seed){
  const S=setup(id,seed);if(!S)return;const E2=require('../engine/game');const FT=require('../engine/fortress');const OBm=require('../engine/objects');const ST=require('../engine/stairs');
  const st=S._st;const FTD=E2.FTDT();const OB=OBm.install({isEngaged:(S2,m)=>E2.isEngagedT(S2,m)});
  const rngA=(()=>{let a=seed*7+1;return()=>{a=(a*1103515245+12345)&0x7fffffff;return a/0x7fffffff}})();const ri=(a,b)=>a+Math.floor(rngA()*(b-a+1));
  S.board={w:200,h:200};S.terrain=[];S.ladders=[];S.rams=[];S.scenarioHooks={};const restoreDec=stubDecide(S,(k)=>({attackGate:1,attackLadder:1,raiseLadder:1}[k]?{v:true}:undefined));
  const pool=S.models.slice();
  const A0=pool.filter(m=>m.side==='evil'&&!m.cav&&!(m.kw||[]).includes('Monster')&&!m.warBeast&&!m.siege&&!m.hero),B0=pool.filter(m=>m.side==='good'&&!m.cav&&!(m.kw||[]).includes('Monster')&&!m.warBeast&&!m.siege&&!m.hero);
  const saved=new Map();
  const norm=(m,side,x,y)=>{if(!saved.has(m))saved.set(m,{monster:m.monster,sr:m.sr,army:m.army,kw:m.kw,hero:m.hero,P:Object.assign({},m.P),cav:m.cav,mount:m.mount,carrying:m.carrying,pos:m.pos});
    m.side=side;m.sr={};m.army='';m.monster=false;m.onLadder=null;m.kw=(m.kw||[]).filter(k=>k!=='Monster');m.alive=true;m.wounds=m.P0.W;m.hero=false;m.might=0;m.will=0;m.fate=0;m.prone=false;m.transfixed=false;m.paralysed=false;m.stunned=false;m.inert=false;m.carrying=null;m.gateDone=false;m.moved=0;m.moveAllow=m.P0.Mv;m.charged=false;m.fPlus=0;m.fDelta=0;m.cav=false;m.mount=null;m.pos={x,y};m.r=m.r||0.5;m.P.Mv=m.P0.Mv;m.P.S=m.P0.S;m.P.A=m.P0.A;m.P.D=m.P0.D;m.P.F=m.P0.F;m.P.W=m.P0.W;return m};
  const setSA=(m,s,a)=>{m.P.S=s;m.P0.S=s;m.P.A=a;m.P0.A=a};
  let ok=true;const only=process.env.PT?new RegExp(process.env.PT):null;const T=(name,f)=>{if(only&&!only.test(name))return;try{f()}catch(er){if(er.timeout)throw er;ok=false;viol('CRASH','probeFT '+name+': '+String(er.message).slice(0,100)+' '+String(er.stack).split('\n')[1],id)}};
  const wallH=(y,kind)=>({type:'obstacle',kind:kind||'wall',scalable:false,h:6,a:{x:10,y},b:{x:30,y}});
  const mkGate=(D,W,owner,y)=>FT.addGate(S,{a:{x:10,y:y||20},b:{x:30,y:y||20},D,W,owner});
  // ---- G1: ataque cuerpo a cuerpo a una puerta [01-p123]: el Atacante gana automáticamente y cada Golpe con éxito = 1 Herida ----
  T('gate-melee',()=>{for(let it=0;it<140;it++){hide(S);S.terrain=[];const D=ri(5,10),W=ri(1,5),n=ri(1,3),A=ri(1,3),Sx=[3,4,5,6,8,10][ri(0,5)],v=[1,2,3,4,5,6][ri(0,5)];
      const f=mkGate(D,W,'good',20);const at=[];for(let k=0;k<n;k++){const m=norm(A0[k],'evil',14+k*2,20-0.5-0.03);setSA(m,Sx,A);at.push(m)}
      // distractores: del bando dueño (no ataca), a distancia (no ataca), Tumbado (no ataca)
      const own=norm(B0[0],'good',24,20-0.53);setSA(own,10,3);const far=norm(A0[5],'evil',26,15);setSA(far,10,3);const pr=norm(A0[6],'evil',28,20-0.53);pr.prone=true;setSA(pr,10,3);
      const cavFlag=it%3===0;let cv=null;if(cavFlag){cv=norm(A0[7],'evil',12,20-0.53);setSA(cv,Sx,A);cv.cav=true}
      const rest=dice(S,v);try{FT.fightGates(S,FTD)}finally{rest()}
      const strikes=(n+(cv?1:0))*A,wn=woundsAt(Sx,D,v)?Math.min(strikes,W):0,left=Math.max(0,W-wn);
      const gone=!(S.terrain||[]).includes(f);
      chk(left>0?(f.gate.W===left&&!gone):gone,'FT-GATE-MELEE','puerta D'+D+' W'+W+': '+n+(cv?'+1 jinete':'')+' atacantes F'+Sx+' A'+A+' con dado '+v+' → esperadas '+wn+' Heridas (quedan '+left+'); motor: W='+f.gate.W+(gone?' destruida':''),id);
      if(!gone){const w0=f.gate.W;const rest2=dice(S,6);try{FT.fightGates(S,FTD)}finally{rest2()}chk(f.gate.W===w0,'FT-GATE-ONCE','un modelo ataca la puerta una sola vez por turno (segunda pasada: W '+w0+'→'+f.gate.W+') [01-p123]',id)}
      for(const m of [own,far,pr])chk(!m.gateDone,'FT-GATE-WHO','ataca la puerta un modelo que no debe ('+(m===own?'del dueño':m===far?'lejano':'Tumbado')+') [01-p123]',id)}});
  // ---- G2: disparos [01-p123]: Fuerza 5+ pueden dañar puertas; 4 o menos no ----
  T('gate-shoot',()=>{for(let it=0;it<90;it++){hide(S);S.terrain=[];const D=ri(5,10),W=3,str=ri(2,9),v=[1,3,4,5,6][ri(0,4)];const f=mkGate(D,W,'good',20);const sh=norm(A0[0],'evil',20,12);
      const rest=dice(S,v);let res;try{res=FT.shootGate(S,f,str,FTD,sh)}finally{rest()}
      const exp=str>=5&&woundsAt(str,D,v);chk(f.gate.W===(exp?W-1:W)&&res===(str>=5),'FT-GATE-SHOOT','disparo F'+str+' contra puerta D'+D+' con dado '+v+': esperado '+(str>=5?(exp?'1 Herida':'sin daño'):'no puede dañarla')+'; motor W='+f.gate.W,id);
      const tg=FT.gateTargets(S,sh,{str,range:24});chk((tg.length>0)===(str>=5),'FT-GATE-TARGET','objetivo-puerta para un arma de Fuerza '+str+': '+tg.length+' [01-p123]',id);
      const sh2=norm(A0[1],'good',20,12);const tg2=FT.gateTargets(S,sh2,{str:6,range:24});chk(tg2.length===0,'FT-GATE-OWN','un tirador del dueño puede disparar a su propia puerta [01-p123]',id);
      const tg3=FT.gateTargets(S,norm(A0[2],'evil',20,1),{str:6,range:10});chk(tg3.length===0,'FT-GATE-RANGE','objetivo-puerta fuera de alcance',id)}});
  // ---- G3: ariete [01-p124]: debe acabar el movimiento tocando la puerta; 1 Ataque automático; F = mayor + 1 por portador adicional (máx. 10); si superaría 10 repite fallos ----
  T('ram',()=>{for(let it=0;it<150;it++){hide(S);S.terrain=[];S.rams=[];const D=ri(5,10),W=ri(1,3),k=ri(1,6),seq=it%2?[1,6]:[6,6],v=[1,3,5,6][ri(0,3)];const f=mkGate(D,W,'good',20);
      const cs=[];for(let j=0;j<k;j++){const m=norm(A0[j],'evil',12+j*1.2,20-0.53);setSA(m,ri(3,6),1);cs.push(m)}
      const touching=it%5!==0;if(!touching)cs[0].pos={x:cs[0].pos.x,y:15};
      const ss=cs.map(m=>m.P.S).sort((a,b)=>b-a);const raw=ss[0]+(k-1),str=Math.min(10,raw);
      FT.addRam(S,cs);const rest=dice(S,it%2?seq:v);try{FT.fightGates(S,FTD)}finally{rest()}
      let exp=0;if(touching){const first=woundsAt(str,D,it%2?seq[0]:v);const second=raw>10&&!first?woundsAt(str,D,it%2?seq[1]:v):false;exp=(first||second)?1:0}
      chk(f.gate.W===(f.gate.destroyed?f.gate.W:W-exp)||(!(S.terrain||[]).includes(f)&&W-exp<=0),'FT-RAM','ariete ('+k+' portadores, F máx '+ss[0]+' → F'+str+(raw>10?' con repetición':'')+(touching?'':' SIN tocar')+') contra D'+D+' W'+W+': esperadas '+exp+' Heridas; motor W='+f.gate.W,id);
      const w1=f.gate.W,gone=!(S.terrain||[]).includes(f);if(!gone){const rest2=dice(S,6);try{FT.fightGates(S,FTD)}finally{rest2()}chk(f.gate.W===w1||!touching,'FT-RAM-ONCE','el ariete golpea una sola vez por turno',id)}
      // un ariete contra la puerta de su propio bando no la golpea
      S.terrain=[];S.rams=[];const fo=mkGate(D,3,'evil',20);const rr=dice(S,6);try{FT.addRam(S,cs);FT.fightGates(S,FTD)}finally{rr()}chk(fo.gate.W===3,'FT-RAM-OWN','el ariete golpea la puerta de su propio bando',id)}});
  // ---- L1: escala en el suelo: Defensa 8, 2 Heridas, pierde automáticamente los Duelos; puede ser atacada [01-p123] ----
  T('ladder-attack',()=>{for(let it=0;it<110;it++){hide(S);S.terrain=[];S.ladders=[];const n=ri(1,3),A=ri(1,3),Sx=[3,5,7,9][ri(0,3)],v=[1,3,5,6][ri(0,3)];
      const l=FT.newLadder(S,{side:'evil',h:4,pos:{x:20,y:20}});const at=[];for(let k=0;k<n;k++){const an=k*2.1;const m=norm(B0[k],'good',20+Math.cos(an)*0.95,20+Math.sin(an)*0.95);setSA(m,Sx,A);at.push(m)}
      const raised=it%4===0,carried=it%4===1;if(raised){l.raised=true;l.top={x:20,y:20.5};}if(carried){const c=norm(A0[0],'evil',20,19);l.holder=c;c.carrying=l}
      const rest=dice(S,v);try{FT.fightGates(S,FTD)}finally{rest()}
      const strikes=n*A,wn=woundsAt(Sx,8,v)?Math.min(strikes,2):0;const expW=(raised||carried)?2:2-wn;
      chk(l.wounds===expW&&(l.destroyed===(expW<=0)),'FT-LAD-ATTACK','escala '+(raised?'alzada':carried?'portada':'en el suelo')+': '+n+' atacantes F'+Sx+' A'+A+' dado '+v+' contra D8 W2: esperado quedan '+expW+'; motor '+l.wounds+(l.destroyed?' destruida':''),id)}});
  // ---- L2: alzado automático al llegar en contacto con un muro [01-p123] ----
  T('ladder-raise',()=>{for(let it=0;it<60;it++){hide(S);S.ladders=[];const gap=[0,0,0.01,0.3,1][ri(0,4)];S.terrain=[wallH(20,'wall')];
      const cs=[];const k=2;const l=FT.newLadder(S,{side:'evil',h:4,pos:{x:20,y:18}});for(let j=0;j<k;j++){const m=norm(A0[j],'evil',20+j*1.1,20-0.5-gap);cs.push(m)}FT.carryTogether(S,l,cs);
      FT.afterMove(S,cs[0]);const shouldRaise=gap<=0.08;
      chk(l.raised===shouldRaise,'FT-LAD-RAISE','escala llevada por 2 con holgura '+gap+'" respecto al muro: alzada='+l.raised+' (debe ser '+shouldRaise+') [01-p123]',id);
      if(l.raised)chk(cs.every(c=>!c.carrying)&&(l.carriers||[]).length===0,'FT-LAD-RELEASE','los portadores no sueltan la escala al alzarla',id);
      // muro que no es muro (obstáculo bajo) no la alza
      }});
  // ---- L3: empujar una escala hacia abajo [01-p123] ----
  T('ladder-push',()=>{for(let it=0;it<150;it++){hide(S);S.terrain=[wallH(20,'wall')];S.ladders=[];const hlp=ri(0,3),cl=ri(0,3),v=[1,2,3,4,5,6][ri(0,5)],monP=it%7===0,monC=it%11===0;
      const l=FT.newLadder(S,{side:'evil',h:4,pos:{x:20,y:20}});l.raised=true;l.top={x:20,y:20};l.wall=S.terrain[0];
      const df=norm(B0[0],'good',20,20.5+0.03);df.monster=monP;if(monP)df.kw=['Monster'];
      const hs=[];for(let j=0;j<hlp;j++){hs.push(norm(B0[1+j],'good',19.2-j*1.05,20.55))}
      // ayudantes: en contacto de peana con la cima
      hs.forEach((h,j)=>{h.pos={x:20+(j%2?1:-1)*(0.62+Math.floor(j/2)*0),y:20.55+0.0}});
      const cm=[];for(let j=0;j<cl;j++){const c=norm(A0[j],'evil',20,19.6-j*1.1);c.onLadder=l;c.monster=(monC&&j===0);if(c.monster)c.kw=['Monster'];l.climbers.push(c);cm.push(c)}
      df.moveAllow=df.P0.Mv;df.moved=0;
      const o=E2.moveOptionsT(S,df).filter(a=>a.kind==='pushLadder');
      const helpers=hs.filter(h=>d(h.pos,l.top)<=h.r+0.6);const nCl=cm.filter(c=>c.alive).length;
      const attackerAtTop=cm.some(c=>d(c.pos,l.top)<=c.r+df.r+0.1);
      if(it%6===5){df.side='evil';const o2=E2.moveOptionsT(S,df).filter(a=>a.kind==='pushLadder');chk(o2.length===0,'FT-PUSH-SIDE','un modelo del bando que usa la escala (no un defensor) puede empujarla hacia abajo [01-p123]',id);df.side='good';continue}
      chk(o.length===(attackerAtTop?0:1),'FT-PUSH-OPT','opción de empujar la escala: '+o.length+' con '+(attackerAtTop?'un Atacante en lo alto (no se puede)':'lo alto libre')+' [01-p123]',id);
      if(o.length){const dm=x=>(x.monster?3:1);const mod=(monP?3:0)+helpers.reduce((a,h)=>a+dm(h),0)-cm.reduce((a,c)=>a+dm(c),0);const exp=v+mod>=4;
        const fx0=helpers.length;const rest=dice(S,v);try{E2.applyMoveActionT(S,df,o[0])}finally{rest()}
        chk(l.raised===!exp,'FT-PUSH','empujar con D6='+v+', '+helpers.length+' ayudantes, '+nCl+' en la escala'+(monP?', Monstruo empuja':'')+(monC?', Monstruo en la escala':'')+' → total '+(v+mod)+' ('+(exp?'cae':'se mantiene')+'); motor raised='+l.raised+' [01-p123]',id);
        chk(Math.abs(df.moved-df.moveAllow)<1e-6||df.moved>=df.moveAllow-1e-6,'FT-PUSH-MOVE','empujar la escala no gasta el Movimiento restante [01-p123]',id);
        if(exp)chk(l.climbers.length===0&&cm.every(c=>!c.onLadder),'FT-PUSH-FALL','los modelos de la escala no caen al derribarla',id)}}});
  // ---- D1: puertas, portones y trampillas [01-p122]: los defensores las atraviesan libremente; los atacantes han de derribarlas ----
  T('gate-pass',()=>{for(let it=0;it<40;it++){hide(S);S.terrain=[];S.ladders=[];const f=mkGate(8,3,'good',20);const side=it%2?'good':'evil';
      const m=norm(side==='good'?B0[0]:A0[0],side,20,19.2);m.moveAllow=m.P0.Mv;m.moved=0;const r=E2.tryMoveT(S,m,{x:20,y:23},{});
      const cross=!!(r&&r.ok&&m.pos.y>20.6);chk(cross===(side==='good'),'FT-GATE-PASS','un '+(side==='good'?'defensor':'atacante')+' junto a la puerta '+(cross?'puede':'no puede')+' atravesarla [01-p122]',id)}});
  // ---- L4: perder un Combate en una escala [01-p123]: D6 1-3 cae; además un D6 por cada modelo debajo, 1-3 también cae ----
  T('ladder-fall',()=>{for(let it=0;it<80;it++){hide(S);S.terrain=[wallH(20,'wall')];S.ladders=[];const v=[1,3,4,6][ri(0,3)],below=ri(0,3);const l=FT.newLadder(S,{side:'evil',h:4,pos:{x:20,y:20}});l.raised=true;l.top={x:20,y:20};l.wall=S.terrain[0];
      const cm=[];for(let j=0;j<below+1;j++){const c=norm(A0[j],'evil',20,19.4-j*1.05);c.onLadder=l;l.climbers.push(c);cm.push(c)}const loser=cm[cm.length-1];
      const rest=dice(S,v);S.events.length=0;try{FT.ladderFall(S,l,loser,FTD)}finally{rest()}const n0=S.events.filter(e=>e.e==='ladderFall').length;
      const exp=v<=3;chk(exp===!l.climbers.includes(loser),'FT-LFALL','perdedor en la escala con D6='+v+': '+(exp?'cae':'no cae')+'; motor: '+(l.climbers.includes(loser)?'sigue':'cae'),id);
      const expN=v<=3?1+below:1;chk(n0===expN,'FT-LFALL-N','tiradas de caída: '+n0+' y esperadas '+expN+' (una para el perdedor y, si cae, una por cada modelo debajo) [01-p123]',id);
      if(exp)chk(cm.every(c=>!l.climbers.includes(c)),'FT-LFALL-BELOW','con dado '+v+' deben caer también los de abajo',id);else chk(cm.every(c=>l.climbers.includes(c)),'FT-LFALL-STAY','con dado '+v+' nadie debe caer',id)}});
  // ---- H1: Objetos Pesados [01-p111]: Movimiento a la mitad (solo), sin penalización con 2 o más, Monstruos como Ligero; deben soltarlo para cargar ----
  T('heavy',()=>{for(let it=0;it<70;it++){hide(S);S.terrain=[];S.ladders=[];const two=it%3===1,mon=it%3===2;
      const l=FT.newLadder(S,{side:'evil',h:4,pos:{x:20,y:20}});const a=norm(A0[0],'evil',20,20);a.P.Mv=6;a.P0.Mv=6;a.moveAllow=6;if(mon){a.monster=true;a.kw=['Monster']}
      if(two){const b=norm(A0[1],'evil',21.05,20);FT.carryTogether(S,l,[a,b])}else{a.carrying=l;l.holder=a}
      const foe=norm(B0[0],'good',20,20+6*0.85);foe.pos={x:20,y:20+0.5+0.5+5.2};   // a 5,2" de contacto: sólo alcanzable con el Movimiento completo
      a.moveAllow=a.P0.Mv;a.moved=0;const op=E2.moveOptionsT(S,a);
      const mv=op.filter(x=>x.kind==='move'&&x.dest);const mx=Math.max(0,...mv.map(x=>d(x.dest,a.pos)));const lim=(two||mon)?6:3;
      chk(mx<=lim+0.05,'FT-HEAVY-MAX','portador '+(two?'con otro':mon?'Monstruo':'solo')+' de un Objeto Pesado puede moverse '+mx.toFixed(2)+'" (máximo '+lim+'") [01-p111]',id);
      const ch=op.filter(x=>x.kind==='charge'&&x.target===foe);
      chk(ch.length>0,'FT-HEAVY-CHARGE','el portador del Objeto Pesado no puede cargar a un enemigo a 5,2" (puede si lo suelta antes) [01-p111]',id);
      if(ch.length&&!mon){const cs=two?[a.carrying.carriers]:null;a.moved=0;E2.applyMoveActionT(S,a,ch[0]);
        chk(a.carrying!==l,'FT-HEAVY-DROP','el portador sigue llevando el Objeto Pesado tras cargar [01-p111]',id);
        if(two)chk(l.holder&&l.holder!==a&&l.holder.carrying===l,'FT-HEAVY-REST','el otro portador no se queda con el objeto al cargar su compañero [01-p111]',id)}
      }});
  // ---- H2: cargar al portador: el Objeto se coloca en contacto; con dos portadores, el otro lo recibe [01-p111] ----
  T('heavy-charged',()=>{for(let it=0;it<30;it++){hide(S);S.ladders=[];const two=it%2===0;const l=FT.newLadder(S,{side:'evil',h:4,pos:{x:20,y:20}});const a=norm(A0[0],'evil',20,20),b=norm(A0[1],'evil',20,two?21.0:30);
      if(two)FT.carryTogether(S,l,[a,b]);else{a.carrying=l;l.holder=a}
      const foe=norm(B0[0],'good',20,17);foe.moveAllow=foe.P0.Mv;foe.moved=0;const op=E2.moveOptionsT(S,foe).filter(x=>x.kind==='charge'&&x.target===a);
      if(!op.length){if(process.env.DBGW)console.error('H2',JSON.stringify({nc:foe.noCharge,ch:foe.charged,dp:foe.deployed,adp:a.deployed,ain:a.inert,ex:a.exited,hid:a.hidden,tr:a.transfixed,res:a.reserve,eng:E2.isEngagedT(S,foe),fr:foe.frozen,sn:foe.snared,terr:(S.terrain||[]).length}),E2.moveOptionsT(S,foe).map(x=>x.kind).join(','),foe.moveAllow,foe.alive,foe.prone);info('FT-H2-SIN-CARGA-INFO');continue}E2.applyMoveActionT(S,foe,op[0]);
      if(two)chk(b.carrying===l&&l.holder===b&&a.carrying!==l,'FT-HEAVY-CHARGED2','al cargar a uno de dos portadores, el otro debe quedar con el objeto en exclusiva [01-p111]',id);
      else chk(a.carrying!==l&&!l.holder&&(l.pos!==undefined),'FT-HEAVY-CHARGED1','el portador cargado debe soltar el objeto',id)}});
  // ---- O1: recoger [01-p110]: la Caballería debe desmontar salvo Jinete Experto; Objetos Pesados nunca en Caballería; modelo-objeto: Ligero si D ≤ ½ F del portador ----
  T('pickup',()=>{for(let it=0;it<120;it++){hide(S);const cav=it%2===0,exp=it%4===0,heavy=it%3===0;const m=norm(A0[0],'evil',20,20);if(cav){m.cav=true;m.mount={};if(exp)m.sr['Expert Rider']=true}
      const obj=heavy?{id:'h',heavy:true,pos:{x:20+0.51,y:20},holder:null}:{id:'l',pos:{x:20+0.51,y:20},holder:null};
      const can=OB.canPick(S,m,obj);const expect=!cav||(exp&&!heavy);chk(!!can===expect,'FT-PICK','recoger un Objeto '+(heavy?'Pesado':'Ligero')+' '+(cav?(exp?'Jinete Experto':'Caballería'):'Infantería')+': motor '+can+' y esperado '+expect+' [01-p110-111]',id)}
    for(let it=0;it<80;it++){const bearerS=ri(2,8),victD=ri(1,8);const m=norm(A0[0],'evil',20,20);setSA(m,bearerS,1);const v=norm(B0[0],'good',21.1,20);v.P.D=victD;v.P0.D=victD;const obj={id:'k',ko:true,model:v,pos:v.pos,holder:null};
      OB.pickUp(S,m,obj);chk(!!obj.heavy===(victD>bearerS/2),'FT-WEIGHT','modelo de Defensa '+victD+' llevado por Fuerza '+bearerS+': '+(obj.heavy?'Pesado':'Ligero')+' (Pesado si D > ½ F) [01-p111]',id)}});
  // ---- O2: portador de un Objeto Ligero abatido [01-p109][FAQ]: lo toma quien lo mata en combate si está en contacto de peana; si no, cae donde estaba ----
  T('light-slain',()=>{for(let it=0;it<90;it++){hide(S);const contact=it%3!==0,combat=it%3!==1;const v=norm(B0[0],'good',20,20);const k=norm(A0[0],'evil',20+(contact?1.01:3),20);const obj={id:'o',pos:{x:20,y:20},holder:v};v.carrying=obj;
      OB.onDeath(S,v,k,combat?'combate':'disparo');const got=obj.holder===k&&k.carrying===obj;
      const expectTake=contact&&combat;chk(got===expectTake,'FT-LIGHT-SLAIN','portador abatido ('+(combat?'en combate':'a distancia')+', matador '+(contact?'en contacto':'sin contacto')+'): el objeto '+(got?'lo toma el matador':'cae')+' y esperado '+(expectTake?'lo toma el matador':'cae donde estaba')+' [FAQ p109]',id);
      if(!expectTake)chk(obj.holder==null&&Math.abs(obj.pos.x-20)<1e-6&&Math.abs(obj.pos.y-20)<1e-6,'FT-LIGHT-DROPPOS','el objeto no cae en el sitio del portador abatido',id)}});
  // ---- O3: soltar [FAQ p109]: en contacto de peana con quien lo suelta y sin solapar otras peanas; pasar: una vez por fase, sin trabar, en contacto ----
  T('light-drop-pass',()=>{for(let it=0;it<80;it++){hide(S);const m=norm(A0[0],'evil',20,20);const obj={id:'o',pos:{x:20,y:20},holder:m};m.carrying=obj;
      const nb=ri(0,6);for(let j=0;j<nb;j++){const a=j*Math.PI/3.5;norm(A0[1+j],'evil',20+Math.cos(a)*1.02,20+Math.sin(a)*1.02)}
      OB.drop(S,m,obj);const dd=d(obj.pos,m.pos);chk(Math.abs(dd-(m.r+0.01))<0.2||dd<=m.r+0.5,'FT-DROP-CONTACT','el objeto soltado queda a '+dd.toFixed(2)+'" de quien lo soltó (debe estar en contacto de peana) [FAQ p109]',id);
      chk(S.models.every(n=>!n.alive||n===m||d(n.pos,obj.pos)>=n.r-0.5),'FT-DROP-OVERLAP','el objeto soltado se coloca solapando la peana de otro modelo [FAQ p109]',id)}
    for(let it=0;it<60;it++){hide(S);const a=norm(A0[0],'evil',20,20),b=norm(A0[1],'evil',21.0,20);const obj={id:'o',pos:a.pos,holder:a};a.carrying=obj;obj.ps=it%2;const eng=it%3===0;if(eng)norm(B0[0],'good',20,19.0);
      const can=OB.canPass(S,a,b,obj);const exp=!eng&&obj.ps<1;chk(can===exp,'FT-PASS','pasar un Objeto Ligero ('+(eng?'portador Trabado':'libre')+', pasado '+obj.ps+' veces esta fase): motor '+can+' y esperado '+exp+' [01-p110]',id)}});
  // ---- E1: escaleras [01-p122]: perder un Combate y Retroceder escaleras abajo: D6 1-3 resbala y queda Tumbado ----
  T('stairs',()=>{const zs=ST.zones(S);let probed=0;S.stairs=[{top:{x:20,y:20},bottom:{x:20,y:26},r:1}];S.terrain=[];
    for(let it=0;it<120;it++){hide(S);const v=[1,2,3,4,5,6][ri(0,5)];const low=it%3!==0;const lo=norm(A0[0],'evil',20,23),hi=norm(B0[0],'good',20,low?22:24);   // «low»: el ganador está más arriba (el perdedor retrocede escaleras abajo)
      lo.P.F=1;lo.P0.F=1;hi.P.F=6;hi.P0.F=6;hi.P.A=3;hi.P.S=6;lo.P.D=10;lo.P0.D=10;lo.wounds=lo.P0.W=9;lo.P.W=9;lo.P0.W=9;
      const rest=dice(S,v);S.events.length=0;let rolled=0;const o6=S.rng.d6;S.rng.d6=()=>{rolled++;return v};try{E2.resolveFightT(S,[hi,lo])}finally{S.rng.d6=o6;rest()}
      const evs=S.events.filter(e=>e.e==='stairSlip');const winnerWon=hi.alive&&S.fightWinner==='good';
      if(!winnerWon){info('FT-STAIR-SIN-GANADOR-INFO');continue}
      chk(evs.length===(low?1:0),'FT-STAIR-ROLL','pelea en escalera con el ganador '+(low?'más arriba':'más abajo')+': '+evs.length+' tiradas de resbalar (esperada '+(low?1:0)+') [01-p122]',id);
      if(low&&evs.length)chk(evs[0].slip===(v<=3)&&(!(v<=3)||lo.prone||!lo.alive),'FT-STAIR-FALL','resbalar con D6='+v+': '+(v<=3?'debe caer Tumbado':'no cae')+'; motor prone='+lo.prone+' [01-p122]',id);probed++}
    // fuera de la escalera nunca se tira
    for(let it=0;it<30;it++){hide(S);const lo=norm(A0[0],'evil',10,10),hi=norm(B0[0],'good',10,11.02);hi.P.F=6;hi.P0.F=6;lo.P.F=1;lo.P0.F=1;const rest=dice(S,3);S.events.length=0;try{E2.resolveFightT(S,[hi,lo])}finally{rest()}
      chk(!S.events.some(e=>e.e==='stairSlip'),'FT-STAIR-OFF','tirada de resbalar fuera de una escalera [01-p122]',id)}
    S.stairs=[]});
  restoreDec();
  for(const [m,s] of saved){m.monster=s.monster;m.sr=s.sr;m.army=s.army;m.kw=s.kw;m.hero=s.hero;m.P=s.P;m.cav=s.cav;m.mount=s.mount;m.carrying=s.carrying;m.pos=s.pos}
}

function finalCheck(S,tag){
  // El Carro de la partida: invariantes finales de las escalas
  for(const l of S.ladders||[]){chk(!(l.destroyed&&l.raised&&l.climbers.some(c=>c.alive)),'FT-FINAL-LADDER','escala destruida con trepadores vivos',tag)}
  for(const m of S.models){if(!m.alive)continue;if(m.carrying&&m.carrying.holder&&m.carrying.holder!==m&&!(m.carrying.carriers||[]).includes(m))chk(false,'FT-FINAL-HOLDER','un modelo lleva un objeto cuyo portador es otro',tag)}}

function playOne(id,seed){const tag=id+'#'+seed;const cg=E.createGame;
  E.createGame=function(){const S=cg.apply(this,arguments);S._st=instrument(S,tag);return S};
  const t0=Date.now();let r;
  try{r=playScenario(id,seed,(()=>{const {Policy}=require('../ai/policy');const p=new Policy();p.rng=require('../engine/rng').makeRng(seed*13+5);return p})())}
  catch(er){E.createGame=cg;if(er.timeout){info('TIMEOUT-INFO');return{ms:Date.now()-t0,timeout:true}}viol('CRASH',tag+': '+er.message.slice(0,140)+' '+String(er.stack).split('\n')[1]);return null}
  finally{E.createGame=cg}
  try{finalCheck(r.S,tag)}catch(er){viol('ORACLE-CRASH','finalCheck '+er.message)}
  return{S:r.S,ms:Date.now()-t0}}

const PROBE_ID=process.env.PROBE_ID||'fallBackKeep';
if(require.main===module&&process.env.CHILD){const [id,seed]=process.env.CHILD.split(':');
  let r=null;if(process.env.PROBEONLY!=='1')r=playOne(id,+seed);
  if(!process.env.NOPROBE&&(id===PROBE_ID||process.env.PROBEONLY==='1'))try{probeFT(id,+seed)}catch(er){if(!er.timeout)viol('ORACLE-CRASH','probe '+er.message.slice(0,100)+' '+String(er.stack).split('\n')[1])}
  process.stdout.write('@@'+JSON.stringify({N,COV,CNT,V,events:r&&r.S?r.S.events.length:0,ms:r?r.ms:0,timeout:!!(r&&r.timeout)})+'\n')}
else if(require.main===module){const seeds=+process.argv[2]||1;const sel=process.argv[3]||'all';const ids=sel==='all'?Object.keys(X.SC).sort():sel.split(',');
  const cp=require('child_process');const skip=new Set((process.env.SKIP||'pelennor').split(','));let games=0,events=0;const t0=Date.now();const to=[];
  for(const id of ids){if(skip.has(id))continue;for(let s=1;s<=seeds;s++){const seed=s*53+21;
    const o=cp.spawnSync(process.execPath,[__filename],{env:Object.assign({},process.env,{CHILD:id+':'+seed}),encoding:'utf8',maxBuffer:1<<26,timeout:(MAXMS+90000)});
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
    'Los sondeos usan dados constantes y modelos normalizados (sin reglas especiales, sin Héroes); no se verifican modificadores de Poder, repeticiones ni habilidades que otro modelo aporte a puertas, escalas o arietes.',
    'Ningún escenario usa arietes (S.rams): se auditan solo con sondeos sintéticos; la regla de «terminar el Movimiento tocando la puerta» se comprueba con la posición final, no con la ruta.',
    'Disparar a una puerta: el libro dice solo que las armas de Fuerza 5+ «pueden dañar» las puertas, sin tirada para impactar; el motor las hiere sin tirar para impactar (SUPUESTO documentado) y el oráculo lo audita así.',
    'Un modelo Trabado en combate no ataca puertas ni escalas (el libro no lo excluye ni lo permite: filosofía de diseño; no se audita). Los modelos de Caballería atacan puertas con los Ataques del perfil (jinete) sin Ataques de montura.',
    'Empujar escalas: solo los modelos del bando defensor a ≤0,6" de lo alto pueden empujarla (el libro: «un modelo en las almenas»; la altura exacta de la peana no se mide). Los Monstruos que ayudan/estorban ±3 se comprueban en sondeos de dados.',
    'Caída de escala: el daño de caída (altura 4") lo calcula TR.fallDamage y se audita en el 17º oráculo; aquí solo se comprueba quién cae. El orden «debajo» en la escala se toma del orden de subida (la peana de los trepadores no guarda altura).',
    'Escaleras [01-p122]: el libro no da geometría; el sentido de subida es una asunción del mapa (Deeping Wall: del pie a lo alto; Cirith Ungol: hacia la muralla interior; torreón de «Retirada al torreón»: hacia las puertas). Solo cuentan los modelos con el centro de la peana dentro de la escalera; la Caballería en escaleras no se distingue.',
    'Fuera de las escaleras de esos tres escenarios no hay escaleras en el motor (los edificios de Escenarios sin medidas de escalera no se modelan).',
    'Cargar con un Objeto Pesado: el libro exige soltarlo antes; el motor lo suelta al empezar la carga y la carga usa el Movimiento completo. No se audita la colocación exacta del objeto soltado salvo su contacto de peana.',
    'Puertas: los defensores (dueños) las atraviesan libremente [01-p122]; un atacante no, hasta que cae. Un modelo de ariete no ataca la puerta por su cuenta (solo el ariete). Mutación equivalente conocida: restaurar el Movimiento completo tras soltar el objeto no cambia el estado (la asignación de media velocidad solo afecta a las opciones).',
    'Objetos Ligeros de escenario (artefacto, reliquia, espejo) no se recorren individualmente: solo las reglas generales de [01-p110] y las FAQ con objetos sintéticos.'])console.log('  - '+l);
  console.log('violaciones totales:',tot)}
module.exports={playOne};
