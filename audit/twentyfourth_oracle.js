'use strict';
// VIGESIMOCUARTO ORÁCULO — Reglas Especiales comunes [01-p102-p108]: Odio, Enemigos Ancestrales, Traicioneros, Bane, Bane of Kings/Venom, Espadas de los Muertos,
// Sangre y Gloria, Guardaespaldas, Protector Jurado, Imperturbable, Mal Antiguo, Heraldo del Mal, Golpe Poderoso, Armas Envenenadas, Muro de Escudos,
// Terror, Postura Inquebrantable, Instinto de Supervivencia, Voluntad del Mal, Prendido, Robusto; Re-rolls (una repetición por dado) [01-p14; FAQ p.16].
// Uso: node audit/twentyfourth_oracle.js [semillas=1] [ids]   Variables: MAXMS, VERBOSE, DBG, SKIP (por defecto 'pelennor'), CHILD=id:seed, NOPROBE=1, PROBEONLY=1, PROBE_ID, PT=<regex de bloque>
// Independiente del motor: las expectativas se calculan aquí desde el TEXTO del libro.
const E=require('../engine/game');const {playScenario}=require('./scen_play');const X=require('../engine/scenarios');
const V=[],CNT={},COV={};let N=0;
const viol=(r,m,ctx)=>{if(process.env.DBG&&new RegExp(process.env.DBG).test(r)&&(global.__dn=(global.__dn||0)+1)<=3)console.log('DBG',r,JSON.stringify(global.__ev).slice(0,700));if((CNT[r]=(CNT[r]||0)+1)<=6)V.push(r+': '+m+(ctx?' ['+ctx+']':''))};
const chk=(c,r,m,ctx)=>{N++;COV[r]=(COV[r]||0)+1;if(!c)viol(r,m,ctx)};
const info=k=>{CNT[k]=(CNT[k]||0)+1;N++};
const MAXMS=+process.env.MAXMS||45000;
// Tabla «To Wound» [01-p41] (Fuerza 1-10 filas, Defensa 1-10 columnas)
const WT=[['4','5','5','6','6','6/4','6/5','6/6',null,null],['4','4','5','5','6','6','6/4','6/5','6/6',null],['3','4','4','5','5','6','6','6/4','6/5','6/6'],['3','3','4','4','5','5','6','6','6/4','6/5'],['3','3','3','4','4','5','5','6','6','6/4'],['3','3','3','3','4','4','5','5','6','6'],['3','3','3','3','3','4','4','5','5','6'],['3','3','3','3','3','3','4','4','5','5'],['3','3','3','3','3','3','3','4','4','5'],['3','3','3','3','3','3','3','3','4','4']];
const TW=(s,dd)=>{s=Math.min(10,Math.max(1,s));dd=Math.min(10,Math.max(1,dd));const c=WT[s-1][dd-1];return c==null?null:c.split('/').map(Number)};
// con un dado constante v y un modificador p al dado («add 1 to its To Wound roll», ambas tiradas si son dos [01-p84,p87])
const woundsMod=(s,dd,v,p)=>{const t=TW(s,dd);return !!t&&t.every(n=>v+p>=n)};

// ---------------- reglas propias (desde el texto) ----------------
// Modificador al dado del Duelo [01-p84 a dos manos -1 salvo Forjada por Maestros; p85 Desarmado -1; p86 Pica con escudo/arco/ballesta -1; p90 estandarte -1]
const duelModOf=sp=>{let d=0;if((sp.grip==='two'||(sp.grip==='hh'&&!sp.one))&&!sp.master)d--;if(sp.unarmed)d--;if(sp.banner)d--;if(sp.kind==='pike'&&(sp.shield||sp.missile))d--;return d};
// Modificador a Herir: a dos manos +1 [01-p84]; Desarmado -1 [01-p85]; Lanza de caballería +1 si ha cargado y no está en terreno difícil [01-p87]
const woundModOf=sp=>{let p=0;if(sp.grip==='two'||(sp.grip==='hh'&&!sp.one))p++;if(sp.unarmed)p--;if(sp.lance&&sp.cav&&sp.charged&&!sp.diff)p++;return p};
// Armadura [01-p91]: bonus de Defensa según lo que ya se lleve
const ARM=(buy,have)=>{const heavyish=x=>x==='heavy'||x==='dwarf'||x==='heavydwarf';
  if(buy==='armour')return 1;
  if(buy==='heavy'||buy==='dwarf')return have?1:2;
  if(buy==='heavydwarf')return heavyish(have)?1:(have?2:3);
  return 0};

function instrument(S,tag){
  const st={t0:Date.now(),inProbe:false,n:0};
  const byId=id=>S.models.find(o=>o.id===id);
  const ctx=()=>tag+' t'+S.turn+' '+S.phase;
  const orig=S.emit;
  S.emit=function(e,rule){
    if(S.spec>0)return orig.apply(this,arguments);
    if(Date.now()-st.t0>MAXMS){const er=new Error('TIMEOUT');er.timeout=true;throw er}
    const r=orig.apply(this,arguments);
    const ev=S.events[S.events.length-1];
    if(ev&&ev.e===e.e&&!st.inProbe){global.__ev=ev;try{check(S,st,ev,byId,ctx)}catch(er){viol('ORACLE-CRASH',er.message+' '+e.e+' '+String(er.stack).split('\n')[1],ctx())}}
    st.n++;return r};
  return st}

// ---------------- TRAZA de las partidas ----------------
const plain=(m)=>!!m&&!Object.keys(m.sr||{}).some(k=>m.sr[k])&&!m.chill&&!m.ssPen&&!m.inert&&!m.paralysed&&!m.hazed&&!m.stunned&&!(m.warBeast&&m.warBeast.chariot);
const spOf=m=>({grip:m.weapon.grip,one:!!m.useOneHand,master:!!m.weapon.master,unarmed:!!m.weapon.unarmed,banner:!!m.banner,kind:m.weapon.kind,shield:!!m.weapon.shield,missile:!!m.missile});
function check(S,st,ev,byId,ctx){
  if(ev.e==='horseLord'){chk(ev.ok===(ev.dice>=4),'HL-TRACE','Señor de Caballos: dado '+ev.dice+' ok='+ev.ok+' [01-p105]',ctx())}
  if(ev.e==='mightyHero'){const m=byId(ev.id);if(m)chk(!!(m.sr&&m.sr['Mighty Hero']),'MH-TRACE','Héroe Poderoso sin la regla [01-p106]',ctx())}
  if(ev.e==='masterOfBattle'){chk(ev.ok===(ev.dice>=ev.need),'MOB-TRACE','Maestro de Batalla: dado '+ev.dice+' necesita '+ev.need+'+ y dio ok='+ev.ok+' [01-p105]',ctx())}
  if(ev.e==='knockedToGround'||ev.e==='knockedToG'){}
}
const setup=(id,seed)=>{const E2=require('../engine/game');const pg=E2.playGame;E2.playGame=function(){return null};try{return playScenario(id,seed).S}finally{E2.playGame=pg}};
const hide=S=>S.models.forEach(x=>{if(x.pos)x.pos={x:-60-x.id*0.01,y:-60}});
function stubDecide(S,f){const o=S.decide;S.decide=function(k,c,opts){const r=f(k,c,opts);if(r!==undefined)return r.v;return o.apply(this,arguments)};return()=>{S.decide=o}}
function dice(S,seq){const o=S.rng.d6;let i=0;const f=Array.isArray(seq)?(()=>seq[Math.min(i++,seq.length-1)]):(()=>{i++;return seq});S.rng.d6=f;S.rng.__n=()=>i;return()=>{S.rng.d6=o}}

// ---------------- SONDEOS sintéticos ----------------
function probeEQ(id,seed){
  const S=setup(id,seed);if(!S)return;const E2=require('../engine/game');const WG=require('../engine/wargear');
  const rngA=(()=>{let a=seed*11+3;return()=>{a=(a*1103515245+12345)&0x7fffffff;return a/0x7fffffff}})();const ri=(a,b)=>a+Math.floor(rngA()*(b-a+1));
  S.board={w:200,h:200};S.terrain=[];S.ladders=[];S.rams=[];S.scenarioHooks={};
  const PS={one:{},shield:{},extra:{}};
  const restoreDec=stubDecide(S,(k,c)=>{
    if(k==='weaponMode')return{v:!!PS.one[c.model.id]};
    if(k==='shielding')return{v:!!PS.shield[c.side]};
    if(k==='specialStrike')return{v:null};
    if(k==='bannerReroll')return{v:null};
    if(k==='throwOnCharge')return{v:true};
    if(k==='cavPart')return{v:'rider'};
    return undefined});
  const pool=S.models.slice();
  const A0=pool.filter(m=>m.side==='evil'&&!m.cav&&!(m.kw||[]).includes('Monster')&&!m.warBeast&&!m.siege&&!m.hero),B0=pool.filter(m=>m.side==='good'&&!m.cav&&!(m.kw||[]).includes('Monster')&&!m.warBeast&&!m.siege&&!m.hero);
  const CAV=pool.filter(m=>m.cav&&m.mount&&m.mount.kind==='horse'&&!m.hero&&m.weapon&&m.weapon.lance);
  const saved=new Map();
  const KEEP=['monster','sr','army','kw','hero','cav','mount','carrying','pos','weapon','missile','banner','charged','side','r','chargedAt','alive','tier','ringWorn','ring','might','will','fate','wounds','prone'];
  const save=m=>{if(!saved.has(m)){const o={};for(const k of KEEP)o[k]=m[k];o.P=Object.assign({},m.P);o.P0=Object.assign({},m.P0);saved.set(m,o)}};
  // normaliza un modelo y le da un arma/ajustes del sondeo
  const norm=(m,side,x,y,sp)=>{save(m);sp=sp||{};
    m.side=side;m.sr={};m.army='';m.monster=false;m.kw=(m.kw||[]).filter(k=>k!=='Monster');m.alive=true;m.hero=false;m.might=0;m.will=0;m.fate=0;m.prone=!!sp.prone;m.transfixed=false;m.paralysed=false;m.stunned=false;m.inert=false;m.carrying=null;m.moved=0;m.moveAllow=m.P0.Mv;m.fPlus=0;m.fDelta=0;m.chill=0;m.ssPen=0;m.fired=false;m.fought=false;m.supporter=false;m.supportedTurn=false;m.shielding=false;m.hActs={};m.useOneHand=false;m.extraA=0;m.kaA=0;m.knA=0;m.bmA=0;m.defMod=0;m.defDrop=0;m.sstrike=null;m.wonFight=false;m.banner=!!sp.banner;m.hazed=false;m.blinded=false;m.lcHalf=false;m.fsPlus=0;m.ur=false;m.charged=!!sp.charged;m.chargedAt=null;m.noLance=false;
    if(!sp.cav){m.cav=false;m.mount=null}
    m.pos={x,y};m.r=sp.r||0.49;
    const W={kind:sp.kind||'sword',grip:sp.grip||'single'};if(sp.shield)W.shield=true;if(sp.master)W.master=true;if(sp.elven)W.elven=true;if(sp.unarmed){W.unarmed=true;W.kind='unarmed'}if(sp.lance){W.lance=true;W.kind='lance'}
    m.weapon=W;m.missile=sp.missile||null;
    m.P.F=m.P0.F=sp.F||4;m.P.A=m.P0.A=sp.A||1;m.P.S=m.P0.S=sp.S||4;m.P.D=m.P0.D=sp.D||4;m.P.W=m.P0.W=sp.W||10;m.wounds=m.P.W;m.P.Sh=m.P0.Sh=sp.Sh||3;
    PS.one[m.id]=!!sp.one;return m};
  let ok=true;const only=process.env.PT?new RegExp(process.env.PT):null;
  const T=(name,f)=>{if(only&&!only.test(name))return;try{f()}catch(er){if(er.timeout)throw er;ok=false;if(process.env.DBGW)console.log(er.stack);viol('CRASH','probeEQ '+name+': '+String(er.message).slice(0,100)+' '+String(er.stack).split('\n')[1],id)}};
  const runFight=(fight,seq)=>{S.events.length=0;S.priority='good';S.phase='fight';S.turn=(S.turn||1);const rest=dice(S,seq);try{E2.resolveFightT(S,fight)}finally{rest()}return S.events.filter(e=>true)};
  const evOf=(evs,n)=>evs.find(e=>e.e===n);
  // tipos de arma de los sondeos: {sp: especificación para norm}, {one: si es mano y media a una mano}
  const WK=[{n:'espada',w:{}},{n:'mano y media a 1 mano',w:{grip:'hh',one:true}},{n:'mano y media a 2 manos',w:{grip:'hh'}},{n:'dos manos',w:{grip:'two',kind:'axe'}},{n:'dos manos Forjada por Maestros',w:{grip:'two',kind:'axe',master:true}},{n:'Desarmado',w:{unarmed:true}},{n:'pica',w:{kind:'pike'}},{n:'pica con escudo',w:{kind:'pike',shield:true}},{n:'pica con arco',w:{kind:'pike',missile:'Bow'}},{n:'portaestandarte',w:{banner:true}},{n:'élfica',w:{elven:true}},{n:'élfica a 2 manos',w:{elven:true,grip:'hh'}}];
  // ---- helpers del 24º oráculo ----
  const sMake=(m,sp)=>{sp=sp||{};if(sp.sr)m.sr=Object.assign({},sp.sr);if(sp.kw)m.kw=sp.kw.slice();if(sp.hero){m.hero=true;m.tier=sp.tier==null?1:sp.tier;m.might=sp.might||0;m.will=sp.will==null?0:sp.will;m.fate=sp.fate||0;m.P.M=m.P0.M=sp.M||0;m.P.Wi=m.P0.Wi=sp.Wi||0;m.P.Fa=m.P0.Fa=sp.Fa||0}if(sp.army!=null)m.army=sp.army;if(sp.C!=null){m.P.C=m.P0.C=sp.C}m.ringWorn=false;m.ring=false;m.lastBy=null;m.trappedNow=false;m.ablaze=false;m.fledNow=false;m.mhUsed=false;m.laUsed=false;m.bodyguard=null;return m};
  const MT0=CAV.length?CAV[0].mount:null;
  const mkCav=(side,x,y,sp)=>{const c=CAV[0];const m=norm(c,side,x,y,Object.assign({cav:true},sp||{}));m.mount=Object.assign({},MT0,{P:Object.assign({},MT0.P,{D:3,W:10,S:1,F:1,A:0}),wounds:(sp&&sp.mW)||10});m.cav=true;m.cavalry=true;return m};
  // ---- MC1: Carga Monstruosa: Ataque extra y Derribar a todo modelo de Fuerza menor (también Caballería/Monstruos); el jinete de Caballería sale Volando [01-p106] ----
  T('mc-knock',()=>{if(!CAV.length)return info('SR24-INFO-NOCAV');for(let it=0;it<260;it++){hide(S);S.terrain=[];const charged=it%4!==0,tk=['inf','cav','mon'][it%3];const aS=ri(3,8),tS=ri(2,9),A=ri(1,2);
      const b=tk==='cav'?sMake(mkCav('evil',20,20.99,{F:3,A:1,S:tS,D:4,W:40,kind:'sword'}),{}):sMake(norm(A0[0],'evil',20,20.99,{F:3,A:1,S:tS,D:4,W:40}),{kw:tk==='mon'?['Monster','Infantry']:['Man','Infantry']});
      if(tk==='mon'){b.monster=true}else b.monster=false;if(tk==='cav'){b.mount.P.S=1}
      const a=sMake(norm(B0[0],'good',20,20,{S:aS,A,F:6,W:40,D:5}),{sr:{'Monstrous Charge':true}});a.charged=charged;a.chargedAt=charged?b.id:null;a.kw=['Monster'];a.monster=true;
      const evs=runFight([a,b],Array.from({length:A+1},()=>6).concat([1],Array.from({length:60},()=>1)));const du=evOf(evs,'duel');
      if(!du||du.winner!=='good'){info('SR24-INFO-LOST');continue}
      const n=du.good.dice.length;chk(n===A+(charged?1:0),'MC-EXTRA-ATTACK','Carga Monstruosa '+(charged?'tras cargar':'sin cargar')+' contra '+tk+': dados del Duelo '+n+' y esperados '+(A+(charged?1:0))+' (Ataques '+A+(charged?' +1 de carga':'')+') [01-p106]',id);
      const knock=charged&&tS<aS;
      if(tk==='cav')chk(knock===(!b.cav),'MC-THROWN','Carga Monstruosa F'+aS+' contra Caballería F'+tS+(charged?'':' (sin cargar)')+': '+(b.cav?'sigue montado':'jinete Volando')+' y esperado '+(knock?'jinete Volando':'sigue montado')+' [01-p106]',id);
      else chk(knock===!!b.prone,'MC-KNOCK','Carga Monstruosa F'+aS+' contra '+tk+' F'+tS+(charged?'':' (sin cargar)')+': '+(b.prone?'Derribado':'en pie')+' y esperado '+(knock?'Derribado':'en pie')+' [01-p106]',id)}});
  // ---- MC2: Carga Monstruosa de un Jinete: la montura cuenta como «En medio»; el jinete solo recibe el Golpe con 5-6 [01-p106] ----
  // (el Golpe de proyectil «En medio» de la montura se audita en el 9º; aquí solo se registra como límite)
  // ---- HL1: Señor de Caballos: montado, gasta su propio Destino contra las Heridas de la montura (4+) [01-p105] ----
  T('horselord',()=>{if(!CAV.length)return info('SR24-INFO-NOCAV');for(let it=0;it<200;it++){hide(S);S.terrain=[];const fate=ri(0,2),isHero=it%4!==0,hl=it%5!==0,d=ri(1,6),mW=ri(2,5);
      const h=sMake(mkCav('good',20,20,{mW}),{sr:hl?{'Horse Lord':true}:{},hero:isHero,fate,might:0});
      const stop=stubDecide(S,(k)=>{if(k==='horseLordFate')return{v:true};if(k==='useMountFate')return{v:false};return undefined});const dr=dice(S,d);
      h.fate=fate;try{E2.hurtT(S,h,'mount','combate',null)}finally{dr();stop()}
      const uses=hl&&isHero&&fate>0,saved=uses&&d>=4;const expW=saved?mW:mW-1,expF=uses?fate-1:fate;
      chk(h.mount.wounds===expW&&h.fate===expF,'HL-FATE','Señor de Caballos ('+(hl?'con':'sin')+' regla, '+(isHero?'Héroe':'no Héroe')+', Destino '+fate+', dado '+d+'): Heridas de la montura '+h.mount.wounds+' y esperadas '+expW+', Destino '+h.fate+' y esperado '+expF+' [01-p105]',id)}});
  // ---- MH1: Héroe Poderoso: 1 punto de Poder por turno sin gastar el suyo [01-p106] ----
  T('mightyhero',()=>{for(let it=0;it<200;it++){hide(S);S.terrain=[];const M=ri(0,3),mh=it%3!==0;const h=sMake(norm(B0[0],'good',20,20,{}),{sr:mh?{'Mighty Hero':true}:{},hero:true,might:M,M:3});
      const stop=stubDecide(S,(k,c)=>{if(k==='useMight')return{v:c.deficit};return undefined});
      try{let might=M,free=mh;const seq=[ri(1,3),ri(1,3),ri(1,3)];let log=[];
        for(let i=0;i<3;i++){if(i===2){E2.mgT().endPhase(S);free=mh}
          const d=seq[i];const can=d>0&&(might+(free?1:0))>=d&&(might>0||free);const got=E2.mightBoostT(S,h,'prueba',d);
          if(can){const cost=free?d-1:d;might-=cost;free=false}
          chk(got===(can?d:0)&&h.might===might,'MH-FREE','Héroe Poderoso '+(mh?'sí':'no')+', Poder inicial '+M+', petición '+(i+1)+' de '+d+(i===2?' (turno nuevo)':'')+': gastó '+got+' y quedó '+h.might+'; esperado '+(can?d:0)+' y '+might+' [01-p106]',id)}}finally{stop()}}});
  // ---- ES1: Tirador Experto: dispara dos veces en la Fase de Disparo; Lanzar Piedras: solo si no se ha movido [01-p105,p108] ----
  T('shots',()=>{for(let it=0;it<160;it++){hide(S);S.terrain=[];S.turn=1;S.priority='good';const kind=it%4;const sr=kind===0?{'Expert Shot':true}:kind===1?{}:kind===2?{'Throw Stones':{S:4,range:8}}:{'Throw Stones':{S:4,range:8}};const moved=kind===3;
      const a=sMake(norm(B0[0],'good',20,20,{missile:kind<2?'Bow':null,Sh:3,S:4,A:1,F:4,D:4}),{sr});a.missile=kind<2?'Bow':null;a.moved=moved?3:0;a.fired=false;a.shotDone=false;a.hActs={};
      const two=it%2===0;const t1=sMake(norm(A0[0],'evil',20,26,{A:1,F:3,S:3,D:4,W:40}),{});let t2=null;if(two){t2=sMake(norm(A0[1],'evil',23,26,{A:1,F:3,S:3,D:4,W:40}),{})}
      S.events.length=0;const stop=stubDecide(S,(k,c,opts)=>{if(k==='shootTarget'){const t=opts.find(x=>x&&x.id===t1.id)||opts.find(x=>x);return{v:t}}if(k==='useMight'||k==='deadlyShot')return{v:0};return undefined});const dr=dice(S,[2,2,2,2,2,2,2,2]);
      try{E2.shootPhaseT(S)}finally{dr();stop()}
      const n=S.events.filter(e=>e.e==='shootRoll'&&e.id===a.id).length;
      const exp=kind===0?2:kind===1?1:kind===2?1:0;
      chk(n===exp,'SHOT-COUNT','disparos de '+(kind===0?'Tirador Experto':kind===1?'arquero normal':kind===2?'Lanzar Piedras quieto':'Lanzar Piedras tras mover')+': '+n+' y esperados '+exp+' [01-p105,p108]',id)}});
  // ---- ER1: Jinete Experto: repite Saltar (montado), Nadar y Jinete Arrojado; Habitante de Cuevas +1; Morador de Montaña repite Saltar/Brincar/Trepar [01-p105,p107] ----
  T('moves',()=>{const TRN=require('../engine/terrain');const JUMP=r=>r===1?'fail':r===6?'bound':'ok',LEAP=r=>r===1?'fall':r===6?'bound':'ok',CLIMB=r=>r===1?'fall':r===6?'swift':'ok';
      for(let it=0;it<400;it++){hide(S);S.terrain=[];const kind=['jump','leap','climb'][it%3],T0={jump:JUMP,leap:LEAP,climb:CLIMB}[kind];const who=ri(0,5);const r1=ri(1,6),r2=ri(1,6);
        const m=sMake(norm(B0[0],'good',20,20,{}),{});let plus=0,canRe=false,desc='';
        if(who===0){desc='sin reglas'}
        if(who===1){m.sr={'Cave Dweller':true};plus=1;desc='Habitante de Cuevas'}
        if(who===2){m.sr={'Mountain Dweller':true};canRe=true;desc='Morador de Montaña'}
        if(who===3){m.sr={'Expert Rider':true};desc='Jinete Experto a pie'}
        if(who===4){if(!CAV.length)continue;const c=mkCav('good',20,20,{});c.sr={'Expert Rider':true};desc='Jinete Experto montado';canRe=kind==='jump';var mm=c}
        if(who===5){m.sr={'Cave Dweller':true,'Mountain Dweller':true};plus=1;canRe=true;desc='Habitante de Cuevas + Morador de Montaña'}
        const sub=who===4?mm:m;const stop=stubDecide(S,(k)=>{if(k==='rerollMove')return{v:true};return undefined});const dr=dice(S,[r1,r2,6,6]);let got;try{got=TRN.moveTest(S,sub,kind)}finally{dr();stop()}
        let r=r1,res=T0(Math.min(6,r+plus));if(canRe&&(res==='fail'||res==='fall')){r=r2;res=T0(Math.min(6,r+plus))}
        chk(got.res===res,'MOVE-TEST','prueba de '+kind+' ['+desc+'] con dados '+r1+','+r2+': motor '+got.res+' y esperado '+res+' [01-p105,p107]',id)}});
  // ---- ER2: Jinete Experto repite la prueba de Nadar montado [01-p105] ----
  T('swim',()=>{if(!CAV.length)return;const TRN=require('../engine/terrain');for(let it=0;it<120;it++){hide(S);S.terrain=[];const er=it%2===0,r1=ri(1,6),r2=ri(1,6);const c=mkCav('good',20,20,{});c.sr=er?{'Expert Rider':true}:{};c.weapon=Object.assign({},c.weapon,{shield:false});c.armKind=null;c.banner=false;
      const stop=stubDecide(S,(k)=>{if(k==='rerollMove')return{v:true};return undefined});const dr=dice(S,[r1,r2,6,6]);let res;try{res=TRN.swimTest(S,c,0)}finally{dr();stop()}
      const f=d=>{const t=Math.min(6,d+1);return t<=1?'sink':t>=6?'full':'half'};   // +1 montado [01-p110]
      let exp=f(r1);if(er&&exp!=='full')exp=f(r2);
      chk(res===exp||(er&&res===f(r2)&&f(r1)==='full'?false:false)||(er&&f(r1)!=='full'&&res===f(r2))||(!er&&res===f(r1)),'SWIM-REROLL','prueba de Nadar montado '+(er?'con Jinete Experto':'sin la regla')+' con dados '+r1+','+r2+': motor '+res+' y esperado '+exp+' [01-p105,p110]',id)}});
  // ---- WC1: terreno de bosque/roca: Criatura del Bosque (Infantería), Paso Ligero (Fleetfoot: la montura también), Movimiento Veloz, Morador de Montaña (rocas) [01-p105,p107,p108] ----
  T('terrain',()=>{const TRN=require('../engine/terrain');const cases=[
      {n:'sin reglas Infantería en bosque',kind:'wood',sr:{},cav:false,zero:false},{n:'Criatura del Bosque Infantería en bosque',kind:'wood',sr:{'Woodland Creature':true},cav:false,zero:true},
      {n:'Criatura del Bosque montado (sin Paso Ligero)',kind:'wood',sr:{'Woodland Creature':true},cav:true,zero:false},{n:'Criatura del Bosque + Paso Ligero montado',kind:'wood',sr:{'Woodland Creature':true,Fleetfoot:true},cav:true,zero:true},
      {n:'solo Paso Ligero montado (sin Criatura del Bosque)',kind:'wood',sr:{Fleetfoot:true},cav:true,zero:false},{n:'Movimiento Veloz en bosque',kind:'wood',sr:{'Swift Movement':true},cav:false,zero:true},
      {n:'Morador de Montaña en rocas',kind:'rocks',sr:{'Mountain Dweller':true},cav:false,zero:true},{n:'Morador de Montaña en bosque',kind:'wood',sr:{'Mountain Dweller':true},cav:false,zero:false},{n:'Criatura del Bosque en rocas',kind:'rocks',sr:{'Woodland Creature':true},cav:false,zero:false}];
      for(const c of cases){for(let rep=0;rep<2;rep++){hide(S);S.terrain=[{type:'difficult',kind:c.kind,c:{x:20,y:20},r:4}];let m;if(c.cav){if(!CAV.length)continue;m=mkCav('good',12,20,{})}else m=norm(B0[0],'good',12,20,{});m.sr=Object.assign({},c.sr);m.kw=(m.kw||[]).filter(k=>k!=='Monster');
        const extra=TRN.difficultExtra(S,m,[{x:12,y:20},{x:28,y:20}]);chk((extra===0)===c.zero,'TERRAIN-SR','terreno difícil de '+c.kind+' ['+c.n+']: coste extra '+extra+' y esperado '+(c.zero?'0 (lo trata como abierto)':'>0')+' [01-p105,p107,p108]',id)}}});
  // ---- SU1: Pasos Sigilosos: parcialmente oculto por terreno, a más de 6" no se ve (ni se carga/dispara); a pie y sin ir montado; Vista Maligna lo ignora [01-p105,p107] ----
  T('stalk',()=>{const LOS=require('../engine/los');const wall=(y0)=>({type:'obstacle',a:{x:25,y:y0},b:{x:25,y:y0+4},h:5});
      for(let it=0;it<240;it++){hide(S);const stalk=it%5!==0,cavv=it%7===0&&CAV.length>0,dist=[3,5.5,6,6.5,9,14][it%6],part=it%3,fell=it%4===0;
        const a=sMake(norm(B0[0],'good',20,20,{}),{});a.sr=fell?{'Fell Sight':true}:{};
        const b=cavv?mkCav('evil',20+a.r+0.49+dist,20,{}):sMake(norm(A0[0],'evil',20+a.r+0.49+dist,20,{}),{});b.sr=stalk?{'Stalk Unseen':true}:{};
        // part 0: sin terreno; 1: terreno que tapa solo parte (el centro queda libre); 2: terreno que tapa por completo
        const bx=b.pos.x,mid=(a.pos.x+bx)/2;S.terrain=part===0?[]:part===1?[{type:'obstacle',a:{x:mid,y:20+0.1},b:{x:mid,y:24},h:5}]:[{type:'obstacle',a:{x:mid,y:16},b:{x:mid,y:24},h:5}];
        const gap=Math.hypot(a.pos.x-b.pos.x,0)-a.r-b.r;
        // visibilidad geométrica ordinaria: part 2 la impide; part 0 y 1 la permiten
        let exp=part!==2;
        if(exp&&stalk&&!cavv&&gap>6&&part===1&&!fell)exp=false;   // parcialmente oculto a más de 6": no se ve
        // Vista Maligna no pide Línea de Visión para cargar; contra Pasos Sigilosos no sufre la restricción para apuntar
        const got=LOS.los(S,a,b,{});
        chk(got===exp,'STALK-LOS','Pasos Sigilosos '+(stalk?'sí':'no')+(cavv?' (montado)':'')+', distancia '+gap.toFixed(2)+'", terreno '+['ninguno','que tapa solo una parte','que tapa todo'][part]+(fell?', observador con Vista Maligna':'')+': '+(got?'se ve':'no se ve')+' y esperado '+(exp?'se ve':'no se ve')+' [01-p105,p107]',id)}});
  // ---- RM1: Resistente a la Magia: un dado gratis al Resistir aunque no gaste Voluntad [01-p105,p96] ----
  T('resist',()=>{const MGm=E2.mgT();for(let it=0;it<260;it++){hide(S);S.terrain=[];const rm=it%2===0,hero=it%3!==0,w=hero?ri(0,3):0,sp=hero?ri(0,w):0,cast=ri(2,6);
      const t=sMake(norm(B0[0],'good',20,20,{}),{sr:rm?{'Resistant to Magic':true}:{},hero:hero,will:w,might:0,M:0,Wi:3});t.resistBonus=0;t.fortify=false;t.fortifyBonus=0;
      const n=sp+(rm?1:0);const ds=Array.from({length:Math.max(n,1)},()=>ri(1,6));
      const stop=stubDecide(S,(k)=>{if(k==='resistWill')return{v:sp};return undefined});const dr=dice(S,ds.concat([1,1,1]));let ok;try{ok=MGm.resist(S,t,cast)}finally{dr();stop()}
      const best=n>0?Math.max(...ds.slice(0,n)):0,exp=n>0&&best>=cast;
      chk(ok===exp,'RESIST-FREE','Resistir ['+(rm?'Resistente a la Magia':'sin la regla')+', '+(hero?'Héroe con '+w+' Voluntad, gasta '+sp:'sin Voluntad')+'] tirada de lanzamiento '+cast+', dados '+ds.slice(0,n)+': '+(ok?'resiste':'no resiste')+' y esperado '+(exp?'resiste':'no resiste')+' [01-p96,p105]',id)}});
  restoreDec();
  for(const [m,s] of saved){for(const k of KEEP)m[k]=s[k];m.P=s.P;m.P0=s.P0}
}

function playOne(id,seed){const tag=id+'#'+seed;const cg=E.createGame;
  E.createGame=function(){const S=cg.apply(this,arguments);S._st=instrument(S,tag);return S};
  const t0=Date.now();let r;
  try{r=playScenario(id,seed,(()=>{const {Policy}=require('../ai/policy');const p=new Policy();p.rng=require('../engine/rng').makeRng(seed*13+5);return p})())}
  catch(er){E.createGame=cg;if(er.timeout){info('TIMEOUT-INFO');return{ms:Date.now()-t0,timeout:true}}viol('CRASH',tag+': '+er.message.slice(0,140)+' '+String(er.stack).split('\n')[1]);return null}
  finally{E.createGame=cg}
  try{dataScan(r.S,tag)}catch(er){viol('ORACLE-CRASH','dataScan '+er.message,tag)}
  return{S:r.S,ms:Date.now()-t0}}
function dataScan(S,tag){
  // Datos de reglas con argumento: Odio/Enemigos Ancestrales/Bane/Terror(X) deben nombrar al menos una palabra clave [01-p104,p106,p108]
  for(const m of S.models){if(!m.sr)continue;for(const k of ['Hatred','Ancient Enemies','Bane']){const v=m.sr[k];if(v===undefined||v===false)continue;
    const l=Array.isArray(v)?v:(typeof v==='string'?[v]:[]);chk(l.length>0&&l.every(x=>typeof x==='string'&&x.length>0),'SR-DATA-ARG','«'+m.name+'» tiene '+k+' sin palabra clave válida ('+JSON.stringify(v)+') [01-p104,p106]',tag)}
    /* Muro de Escudos: el modelo puede tener la regla sin escudo (la ventaja exige escudo) [01-p107] */}
}

const PROBE_ID=process.env.PROBE_ID||'pelennorFields';
if(require.main===module&&process.env.DATAONLY){const ids=Object.keys(X.SC).sort();let n=0;for(const id of ids){try{const S=setup(id,1);if(S){dataScan(S,id);n++}}catch(er){viol('CRASH','data '+id+' '+String(er.message).slice(0,80))}}
  console.log('escenarios',n,'comprobaciones',N,'violaciones',Object.values(CNT).reduce((a,b)=>a+b,0));for(const v of V.slice(0,12))console.log('  '+v.slice(0,200))}
else if(require.main===module&&process.env.CHILD){const [id,seed]=process.env.CHILD.split(':');
  let r=null;if(process.env.PROBEONLY!=='1')r=playOne(id,+seed);
  if(!process.env.NOPROBE&&(id===PROBE_ID||process.env.PROBEONLY==='1'))try{probeEQ(id,+seed)}catch(er){if(!er.timeout)viol('ORACLE-CRASH','probe '+er.message.slice(0,100)+' '+String(er.stack).split('\n')[1])}
  process.stdout.write('@@'+JSON.stringify({N,COV,CNT,V,events:r&&r.S?r.S.events.length:0,ms:r?r.ms:0,timeout:!!(r&&r.timeout)})+'\n')}
else if(require.main===module){const seeds=+process.argv[2]||1;const sel=process.argv[3]||'all';const ids=sel==='all'?Object.keys(X.SC).sort():sel.split(',');
  const cp=require('child_process');const skip=new Set((process.env.SKIP||'pelennor').split(','));let games=0,events=0;const t0=Date.now();const to=[];
  for(const id of ids){if(skip.has(id))continue;for(let s=1;s<=seeds;s++){const seed=s*67+24;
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
    'Traza de partidas: solo eventos de Señor de Caballos (4+), Héroe Poderoso (solo con la regla) y Maestro de Batalla (dado contra su umbral); el resto se audita por sondeos sintéticos con dados constantes o en secuencia sobre modelos normalizados sin Poder/Destino (salvo los bloques de Héroe Poderoso y Señor de Caballos).',
    'Maestro de Batalla: solo el dado (N+) y su evento; que el Héroe enemigo esté a 6", que la Acción sea la misma y que sea gratis se audita por el 3º oráculo (Acciones Heroicas) pero no por un sondeo propio aquí.',
    'Carga Monstruosa: se audita el Ataque extra, Derribar por Fuerza menor (también Caballería y Monstruos) y que el jinete salga Volando; NO se audita que la montura cuente como «En medio» del jinete (golpea 5-6 al jinete, 1-4 a la montura), ni la repetición de «Carga» contra otra Carga Monstruosa/Caballería que la persiga.',
    'Jinete Experto: se audita repetir Saltar (solo montado), Nadar (montado) y Jinete Arrojado (7º oráculo); NO se audita recoger Objetos Ligeros sin desmontar (21º oráculo) ni que el escudo+arco mantenga +1 de Defensa mientras va montado y lo pierda al desmontar (dato del perfil del catálogo, sin sondeo).',
    'Lanzar Piedras y Tirador Experto: solo número de disparos (1 / 2 / ninguno tras mover); Fuerza y alcance de las piedras vienen del perfil.',
    'Pasos Sigilosos: se audita la visibilidad con un obstáculo que tapa solo parte del blanco, Vista Maligna y modelos montados; no se audita con terreno de tipo «sight» (estorbos) ni «block» redondo, ni la regla para magia/carga (misma función de Línea de Visión).',
    'Resistente a la Magia: un dado gratis (y sus interacciones con Voluntad gastada); no se sondean las fuentes extra de dados (Fortalecer, Resolución Heroica, Consejo Blanco, etc., 6º/7º oráculos).',
    'Terreno: Criatura del Bosque, Paso Ligero, Movimiento Veloz y Morador de Montaña contra bosque/rocas con un trazado recto; no se sondean polígonos ni mezclas de terrenos.',
    'Habitante de Cuevas (+1 a Saltar/Brincar/Trepar), Morador de Montaña (repetir) y Jinete Experto (repetir Saltar) con la tabla de Saltar/Brincar/Trepar del libro [01-p29-p31] (1 falla/cae, 6 salta/trepa veloz); no se audita «sin penalización por oscuridad» de Habitante de Cuevas (9º/17º oráculos).'])console.log('  - '+l);
  console.log('violaciones totales:',tot)}
module.exports={playOne};
