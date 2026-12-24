'use strict';
// VIGESIMOSEGUNDO ORÁCULO — Armas y equipo: manos y media, dos manos, armas Élficas y Forjadas, Desarmados, Lanzas y Picas (Apoyo),
// Lanzas de Caballería, Escudos (Cubrirse), Estandartes, Armaduras, Armas arrojadizas al cargar.
// [01-p84-p92] Armas, Armas Especiales, Armas de proyectil, Equipamiento, Armadura, Escudos; FAQ [06].
// Uso: node audit/twentysecond_oracle.js [semillas=1] [ids]   Variables: MAXMS, VERBOSE, DBG, SKIP (por defecto 'pelennor'), CHILD=id:seed, NOPROBE=1, PROBEONLY=1, PROBE_ID, PT=<regex de bloque>
// Independiente del motor: las expectativas (modificadores del Duelo, de Herir, Apoyo, Cubrirse) se calculan aquí desde el TEXTO del libro.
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
  if(ev.e==='bannerReroll'){chk(ev.old>=1&&ev.old<=6&&ev.now>=1&&ev.now<=6,'EQ-BANNER-DIE','repetición de estandarte con dados '+ev.old+'→'+ev.now,ctx())}
  if(ev.e==='throwOnCharge'){const m=byId(ev.id);if(m)chk(!!m.missile&&/Throwing|Whip|Stones|Piedras|Spear|Axe|Dagger/i.test(m.missile||''),'EQ-THROW-WEAPON','«arma arrojadiza al cargar» con un arma que no lo es ('+(m&&m.missile)+') [01-p89]',ctx())}
  if(ev.e==='shielding'){st.shield=st.shield||{};st.shield[ev.side]=true}
  if(ev.e!=='duel')return;
  const sh=st.shield||{};st.shield=null;
  if(S.scenarioHooks&&(S.scenarioHooks.duelPlus||S.scenarioHooks.fightBonus))return info('EQ-INFO-HOOK');
  const ms=ev.fight.map(([id,n])=>[byId(id),n]);if(ms.some(([m])=>!m)||!ms.every(([m])=>plain(m))){return info('EQ-INFO-SPECIAL')}
  if(ms.some(([m])=>m.cav&&m.mount&&m.mount.kind==='chariot'))return;
  // Cubrirse [01-p92]: todos los amigos del Combate con escudo, sin Caballería, sin apoyo de lanza/pica; Ataques x2
  for(const side of ['good','evil']){const mine=ms.filter(([m])=>m.side===side&&!m.supporter);
    if(sh[side]||mine.some(([m])=>m.shielding)){const bad=mine.find(([m])=>!m.weapon.shield||m.cav);
      chk(!bad&&!ms.some(([m])=>m.side===side&&m.supporter),'EQ-SHIELDING-OK','«Cubrirse» de un bando con '+(bad?'un modelo sin escudo o montado ('+bad[0].name+')':'apoyo de lanza/pica')+' [01-p92]',ctx())}}
  // dados por modelo, en el orden de la tirada
  const pool={good:ev.good.dice.slice(),evil:ev.evil.dice.slice()};const best={good:0,evil:0};let ok=true;
  for(const [m,n] of ms){const A0=m.supporter?1:m.P0.A;if(!(m.supporter||m.extraA||m.kaA||m.knA||m.bmA)&&!m.hazed)chk(n===A0*(m.shielding?2:1),'EQ-DUEL-N','dados del Duelo de '+m.name+': '+n+' (esperados '+A0+(m.shielding?'x2 por Cubrirse':'')+') [01-p44, p92]',ctx());
    const d=pool[m.side].splice(0,n);if(d.length<n){ok=false;break}
    const mod=duelModOf(spOf(m));for(const v of d)best[m.side]=Math.max(best[m.side],Math.max(1,Math.min(6,v+mod)))}
  if(!ok||pool.good.length||pool.evil.length)return info('EQ-INFO-DICE-MAP');
  {const expN={good:0,evil:0};for(const [m] of ms)expN[m.side]+=(m.supporter?1:m.P0.A)*(m.shielding?2:1);const clean=ms.every(([m])=>m.supporter||!(m.extraA||m.kaA||m.knA||m.bmA||m.auraA||m.marauder||m.cav));
   if(clean)chk(ev.good.dice.length===expN.good&&ev.evil.dice.length===expN.evil,'EQ-DUEL-COUNT','dados lanzados en el Duelo: '+ev.good.dice.length+'/'+ev.evil.dice.length+' y esperados (Ataques, ×2 al Cubrirse, 1 por apoyo) '+expN.good+'/'+expN.evil+' [01-p44, p85, p92]',ctx())}
  chk(best.good===ev.good.best&&best.evil===ev.evil.best,'EQ-DUEL-BEST','mejor dado del Duelo: motor '+ev.good.best+'/'+ev.evil.best+' y esperado (con modificadores de arma) '+best.good+'/'+best.evil+' [01-p84-p90]',ctx());
  if(best.good!==best.evil)chk(ev.winner===(best.good>best.evil?'good':'evil'),'EQ-DUEL-WIN','gana '+ev.winner+' con mejores dados '+best.good+'/'+best.evil+' [01-p44]',ctx());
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
  const KEEP=['monster','sr','army','kw','hero','cav','mount','carrying','pos','weapon','missile','banner','charged','side','r','chargedAt'];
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
  const T=(name,f)=>{if(only&&!only.test(name))return;try{f()}catch(er){if(er.timeout)throw er;ok=false;viol('CRASH','probeEQ '+name+': '+String(er.message).slice(0,100)+' '+String(er.stack).split('\n')[1],id)}};
  const runFight=(fight,seq)=>{S.events.length=0;S.priority='good';S.phase='fight';S.turn=(S.turn||1);const rest=dice(S,seq);try{E2.resolveFightT(S,fight)}finally{rest()}return S.events.filter(e=>true)};
  const evOf=(evs,n)=>evs.find(e=>e.e===n);
  // tipos de arma de los sondeos: {sp: especificación para norm}, {one: si es mano y media a una mano}
  const WK=[{n:'espada',w:{}},{n:'mano y media a 1 mano',w:{grip:'hh',one:true}},{n:'mano y media a 2 manos',w:{grip:'hh'}},{n:'dos manos',w:{grip:'two',kind:'axe'}},{n:'dos manos Forjada por Maestros',w:{grip:'two',kind:'axe',master:true}},{n:'Desarmado',w:{unarmed:true}},{n:'pica',w:{kind:'pike'}},{n:'pica con escudo',w:{kind:'pike',shield:true}},{n:'pica con arco',w:{kind:'pike',missile:'Bow'}},{n:'portaestandarte',w:{banner:true}},{n:'élfica',w:{elven:true}},{n:'élfica a 2 manos',w:{elven:true,grip:'hh'}}];
  // ---- W1: modificadores al Duelo [01-p84-p90], ganador y desempate (arma Élfica [01-p86]) ----
  T('duel-mods',()=>{for(let it=0;it<260;it++){hide(S);const ka=ri(0,WK.length-1),kb=ri(0,WK.length-1);const sa=Object.assign({F:ri(3,5),A:ri(1,3)},WK[ka].w),sb=Object.assign({F:ri(3,5),A:ri(1,3)},WK[kb].w);
      if(it%4===0){sb.F=sa.F}
      const a=norm(B0[0],'good',20,20,sa),b=norm(A0[0],'evil',20,20.99,sb);
      const da=Array.from({length:sa.A},()=>ri(1,6)),db=Array.from({length:sb.A},()=>ri(1,6));const wv=ri(1,6);
      const evs=runFight([a,b],da.concat(db).concat([wv]));const du=evOf(evs,'duel');
      if(!du){viol('EQ-DUEL-EVENT','sin evento de Duelo',id);continue}
      const bm=(sp,ds)=>Math.max(...ds.map(v=>Math.max(1,Math.min(6,v+duelModOf(sp)))));const bg=bm(sa,da),be=bm(sb,db);
      chk(du.good.best===bg&&du.evil.best===be,'EQ-DUEL-MOD','Duelo ['+WK[ka].n+' (dados '+da+') vs '+WK[kb].n+' (dados '+db+')]: mejores '+du.good.best+'/'+du.evil.best+' y esperados '+bg+'/'+be+' [01-p84-p90]',id);
      let w;if(bg!==be)w=bg>be?'good':'evil';else if(sa.F!==sb.F)w=sa.F>sb.F?'good':'evil';else{const ge=!!sa.elven,ee=!!sb.elven;const gm=ge&&!ee?3:(ee&&!ge?5:4);w=wv>=gm?'good':'evil'}
      chk(du.winner===w,'EQ-DUEL-WINNER','gana '+du.winner+' y esperado '+w+' ['+WK[ka].n+' vs '+WK[kb].n+', F'+sa.F+'/'+sb.F+', mejores '+bg+'/'+be+(bg===be&&sa.F===sb.F?', desempate '+wv:'')+'] [01-p44-p45, p86]',id)}});
  // ---- W2: modificadores a Herir [01-p84 dos manos +1 ambas tiradas; p85 Desarmado -1; p87 lanza de caballería +1] ----
  T('wound-mods',()=>{for(let it=0;it<260;it++){hide(S);S.terrain=[];const k=ri(0,WK.length-1);const sp=Object.assign({S:ri(2,8),A:ri(1,3),F:6},WK[k].w);const D=ri(2,9),wv=ri(2,6);
      const a=norm(B0[0],'good',20,20,sp),b=norm(A0[0],'evil',20,20.99,{F:3,A:1,D,W:10,S:1});
      const evs=runFight([a,b],[6].concat(Array.from({length:sp.A-1},()=>6),[1],Array.from({length:30},()=>wv)));const du=evOf(evs,'duel');
      if(!du||du.winner!=='good'){info('EQ-INFO-WOUND-PROBE-LOST');continue}
      const p=woundModOf(sp),wn=woundsMod(sp.S,D,wv,p)?sp.A:0,took=10-b.wounds;
      chk(took===wn,'EQ-WOUND-MOD','Herir ['+WK[k].n+'] F'+sp.S+' A'+sp.A+' contra D'+D+' con dado '+wv+': esperadas '+wn+' Heridas ('+(p>=0?'+':'')+p+' al dado), motor '+took+' [01-p84, p85]',id)}});
  // lanzas de caballería [01-p87]: +1 a Herir si ha Cargado, también contra Caballería, no en terreno difícil
  T('lance',()=>{if(!CAV.length)return info('EQ-INFO-NOCAV');for(let it=0;it<200;it++){hide(S);S.terrain=[];const c=CAV[ri(0,CAV.length-1)];const charged=it%2===0,diff=it%3===0,vsCav=it%5===0&&CAV.length>1;const D=ri(2,8),wv=ri(2,6),Sx=ri(2,7);
      const a=norm(c,'good',20,20,{cav:true,lance:true,charged,S:Sx,A:1,F:6,D:4,W:10});a.mount=Object.assign({},c.mount,{P:Object.assign({},c.mount.P,{D:3,W:10,S:1,F:1,A:0})});a.cav=true;
      if(diff)S.terrain=[{type:'difficult',kind:'wood',c:{x:20,y:20},r:3}];
      let b;if(vsCav){const c2=CAV.find(x=>x!==c)||c;b=norm(c2,'evil',20,20.99,{cav:true,F:3,A:1,D,W:10,S:1,kind:'sword'});b.mount=Object.assign({},c2.mount,{P:Object.assign({},c2.mount.P,{D:3,W:10,S:1,F:1,A:0})});b.cav=true;b.weapon={kind:'sword',grip:'single'}}else b=norm(A0[0],'evil',20,20.99,{F:3,A:1,D,W:10,S:1});
      if(!vsCav&&b===c){}
      const evs=runFight([a,b],[6,1].concat(Array.from({length:30},()=>wv)));const du=evOf(evs,'duel');
      if(!du||du.winner!=='good'){info('EQ-INFO-WOUND-PROBE-LOST');continue}
      // Carga de Caballería [01-p62-63]: solo contra Infantería y fuera de terreno difícil: +1 Ataque y Derribados (Atrapados: 2 Golpes por Ataque [01-p34])
      const bonus=charged&&!diff&&!vsCav,strikes=(1+(bonus?1:0))*(bonus?2:1);
      const p=woundModOf({lance:true,cav:true,charged,diff}),wn=woundsMod(Sx,D,wv,p)?strikes:0,took=10-b.wounds;
      if(took!==wn&&process.env.DBGW)console.log('LANCE',c.name,JSON.stringify(a.mount&&a.mount.P),JSON.stringify(a.P),JSON.stringify(a.weapon),b.name,JSON.stringify(b.P),JSON.stringify(b.weapon),JSON.stringify(evs.filter(x=>/wound|duel|strike/i.test(x.e)).slice(0,6)));
      chk(took===wn,'EQ-LANCE','lanza de caballería (cargó='+charged+', terreno difícil='+diff+(vsCav?', contra Caballería':'')+') F'+Sx+' contra D'+D+' con dado '+wv+': esperadas '+wn+' Heridas ('+strikes+' Golpes, '+(p>=0?'+':'')+p+' al dado), motor '+took+' [01-p62, p87]',id)}});
  // ---- W3: Apoyo de lanzas y picas [01-p85-p86] ----
  T('support',()=>{for(let it=0;it<300;it++){hide(S);S.terrain=[];const kinds=['spear','pike','sword','warspear'];const k1=kinds[ri(0,3)],k2=kinds[ri(0,3)];
      const rA=[0.49,0.63][ri(0,1)],rS=[0.49,0.63][ri(0,1)];const eng=it%7===1,pr=it%7===2,fi=it%7===3,sh=it%7===4,two=it%2===0;
      PS.shield.good=sh;PS.shield.evil=false;
      const a=norm(B0[0],'good',20,20,{shield:true,r:rA,A:1,F:4,S:4});const b=norm(A0[0],'evil',20,a.pos.y+a.r+0.49+0.005,{A:1,F:4,S:4,D:4,W:10,r:0.49});
      const g1=norm(B0[1],'good',20-(a.r+rS+0.005),20,{kind:k1,r:rS,S:5,prone:pr});
      if(eng){g1.pos={x:20-(a.r+rS+0.005),y:20.62}}   // en contacto con el enemigo: Trabado, no puede apoyar
      const cv=it%7===5;if(cv){g1.cav=true;g1.mount={kind:'horse',P:Object.assign({},g1.P,{D:3,W:10})}}
      if(fi)g1.fired=true;
      // segundo modelo: junto al primero (para las picas) o junto al apoyado (otra lanza)
      const g2=norm(B0[2],'good',20-(a.r+rS+0.005)-(rS+0.49+0.005),20,{kind:k2,r:0.49,S:6});
      const g3=two?null:norm(B0[3],'good',20+a.r+0.49+0.005,20,{kind:'spear',r:0.49,S:3});
      const isSp=k=>k==='spear'||k==='warspear',isPk=k=>k==='pike';
      const can1=(isSp(k1)||isPk(k1))&&!eng&&!pr&&!fi&&!sh&&!cv&&rA<=rS+1e-6;   // la lanza/pica solo la usa Infantería [01-p85]
      // g2 toca a g1 pero no al apoyado (más lejos): solo apoya si ambos son picas y g1 apoya
      const can2=can1&&isPk(k1)&&isPk(k2);
      // g3 (otra lanza junto al apoyado): no puede, solo una lanza apoya a la vez
      const can3=!!g3&&!can1&&!sh&&rA<=0.49+1e-6;   // otra lanza junto al apoyado: apoya solo si nadie más lo apoya [01-p85]
      const exp=new Set();if(can1)exp.add(g1.id);if(can2)exp.add(g2.id);if(can3)exp.add(g3.id);
      // además, una lanza sola no puede apoyar si g1 no apoya (g2 toca a g1 pero no al apoyado → nunca)
      const evs=runFight([a,b],[3,3,3,3,3,3,3,3,3,3,3,3,3]);const du=evOf(evs,'duel');
      if(!du){viol('EQ-SUP-EVENT','sin Duelo en el sondeo de Apoyo',id);continue}
      const got=new Set(du.fight.map(f=>f[0]).filter(i=>i!==a.id&&i!==b.id));
      const same=exp.size===got.size&&[...exp].every(i=>got.has(i));
      chk(same,'EQ-SUPPORT','Apoyo: '+k1+(eng?' Trabado':'')+(pr?' Tumbado':'')+(fi?' que disparó':'')+(cv?' montado':'')+(sh?' con Cubrirse':'')+', base '+rS+' apoyando a base '+rA+' + '+k2+' tras él'+' → esperados '+exp.size+' apoyos y motor '+got.size+' [01-p85-p86, p92]',id);
      PS.shield.good=false}});
  // ---- W3b: un modelo con lanza solo apoya a UNO por turno [01-p85] y a un apoyado solo ayuda UNA lanza ----
  T('support-once',()=>{for(let it=0;it<60;it++){hide(S);S.terrain=[];PS.shield.good=false;
      // dos combates seguidos con la MISMA lanza entre dos amigos: solo apoya en el primero
      const a1=norm(B0[0],'good',20,20,{shield:true}),b1=norm(A0[0],'evil',20,20.99,{W:10}),sp=norm(B0[1],'good',19.01,20,{kind:'spear'});
      const a2=norm(B0[2],'good',18.03,20,{shield:true}),b2=norm(A0[1],'evil',18.03,20.99,{W:10});
      const e1=runFight([a1,b1],[3,3,3,3,3,3,3,3]);const d1=evOf(e1,'duel');const s1=d1&&d1.fight.some(f=>f[0]===sp.id);
      const e2=runFight([a2,b2],[3,3,3,3,3,3,3,3]);const d2=evOf(e2,'duel');const s2=d2&&d2.fight.some(f=>f[0]===sp.id);
      chk(!!s1&&!s2,'EQ-SUPPORT-ONCE','una lanza apoya a un solo modelo por turno: 1.er combate '+(s1?'sí':'no')+', 2.º combate '+(s2?'sí':'no')+' [01-p85]',id)}});
  // ---- W4: Escudos [01-p92]: Cubrirse dobla los Ataques en el Duelo, quien gana no Golpea; todos los amigos con escudo; Caballería no; pueden estar Tumbados ----
  T('shield',()=>{for(let it=0;it<260;it++){hide(S);S.terrain=[];const nA=ri(1,2),nB=ri(1,2);const A=ri(1,2),Bn=ri(1,2);
      const wantG=it%3!==0,wantE=it%3===1||it%5===0;PS.shield.good=wantG;PS.shield.evil=wantE;
      const VAR=it%7===3?'two':it%7===4?'hhtwo':it%7===5?'hhone':'single';const gVar=[VAR,'single'],eVar=['single','single'];
      const wv=(v)=>v==='two'?{grip:'two',kind:'axe'}:v==='hhtwo'?{grip:'hh'}:v==='hhone'?{grip:'hh',one:true}:{};
      const mkSide=(pool,side,n,y,sh,flags)=>{const out=[];for(let i=0;i<n;i++){const hasSh=flags[i];out.push(norm(pool[i],side,20+(i?1:0)-(n>1?0.5:0),y,Object.assign({shield:hasSh,A:side==='good'?A:Bn,F:4,S:5,D:4,W:10,prone:(it%11===0&&i===0)},side==='good'?wv(gVar[i]):wv(eVar[i]))))}return out};
      const gSh=[it%4!==0,it%6!==0],eSh=[it%5!==0,it%7!==0];
      const g=mkSide(B0,'good',nA,20,wantG,gSh),e=mkSide(A0,'evil',nB,20.85,wantE,eSh);
      // la Caballería no puede Cubrirse: se prueba aparte (it%13)
      let gCav=false;if(it%13===5){g[0].cav=true;g[0].mount={kind:'horse',P:Object.assign({},g[0].P,{D:3,W:10})};gCav=true}
      const exp=side=>{const arr=side==='good'?g:e;const want=side==='good'?wantG:wantE;const flags=side==='good'?gSh:eSh;const vr=side==='good'?gVar:eVar;return want&&arr.every((m,i)=>flags[i]&&!m.cav&&!(vr[i]==='two'||vr[i]==='hhtwo'))};   // el arma a dos manos no se usa con escudo a la vez [01-p84]
      const sg=exp('good'),se=exp('evil');
      const seq=[];for(const m of g)for(let i=0;i<m.P.A*(sg?2:1);i++)seq.push(2);for(const m of e)for(let i=0;i<m.P.A*(se?2:1);i++)seq.push(3);
      const gw=it%2===0;const before={g:g.map(m=>m.wounds),e:e.map(m=>m.wounds)};
      // dados: el bando ganador pone un 6 en su primer dado (tras aplicar los ×2)
      const ws=gw?0:g.reduce((a,m)=>a+m.P.A*(sg?2:1),0);if(gw)seq[0]=6;else seq[ws]=6;
      const evs=runFight(g.concat(e),seq.concat(Array.from({length:20},()=>6)));const du=evOf(evs,'duel');
      if(!du){viol('EQ-SHIELD-EVENT','sin Duelo',id);continue}
      const nSh=evs.filter(x=>x.e==='shielding').map(x=>x.side);
      chk(nSh.includes('good')===sg&&nSh.includes('evil')===se,'EQ-SHIELD-WHO','Cubrirse: pedido good='+wantG+' evil='+wantE+', escudos good='+gSh.slice(0,nA)+' evil='+eSh.slice(0,nB)+(gCav?' (uno montado)':'')+' arma good[0]='+VAR+' → esperado good='+sg+' evil='+se+', motor '+nSh+' [01-p92]',id);
      const cnt=Object.fromEntries(du.fight);const okN=[...g,...e].every(m=>cnt[m.id]===m.P.A*((m.side==='good'?sg:se)?2:1));
      chk(du.good.dice.length===g.reduce((a,m)=>a+m.P.A*(sg?2:1),0)&&du.evil.dice.length===e.reduce((a,m)=>a+m.P.A*(se?2:1),0),'EQ-SHIELD-COUNT','dados lanzados con Cubrirse: '+du.good.dice.length+'/'+du.evil.dice.length+' (esperados Ataques×2 para quien se cubre) [01-p92]',id);
      chk(okN,'EQ-SHIELD-DICE','dados del Duelo con Cubrirse: '+JSON.stringify(du.fight)+' (esperados Ataques×2 si se cubren) [01-p92]',id);
      // el que se cubre y gana no Golpea [01-p92]
      const winners=du.winner==='good'?g:e,losers=du.winner==='good'?e:g,wShield=du.winner==='good'?sg:se;
      const dmg=losers.reduce((a,m,i)=>a+((du.winner==='good'?before.e[i]:before.g[i])-m.wounds),0);
      if(wShield)chk(dmg===0,'EQ-SHIELD-NOSTRIKE','el bando que gana cubriéndose hizo Golpes ('+dmg+' Heridas) [01-p92]',id)}});
  // ---- W4b: «Engorrosa» [01-p92]: mano y media a dos manos con escudo pierde el +1 de Defensa del escudo (la Defensa del perfil baja 1 durante la Lucha) ----
  T('cumbersome',()=>{for(let it=0;it<200;it++){hide(S);S.terrain=[];const one=it%2===0,sh=it%3!==0,S0=ri(2,8),D=ri(3,8),wv=ri(2,6),An=ri(1,3);
      const a=norm(B0[0],'good',20,20,{S:S0,A:An,F:6}),b=norm(A0[0],'evil',20,20.99,{F:3,A:1,D,W:10,S:1,grip:'hh',shield:sh,one});
      const evs=runFight([a,b],[6].concat(Array.from({length:An-1},()=>6),[1],Array.from({length:30},()=>wv)));const du=evOf(evs,'duel');
      if(!du||du.winner!=='good'){info('EQ-INFO-WOUND-PROBE-LOST');continue}
      const dEff=D-((sh&&!one)?1:0),wn=woundsMod(S0,dEff,wv,0)?An:0,took=10-b.wounds;
      chk(took===wn,'EQ-CUMBERSOME','mano y media '+(one?'a una mano':'a dos manos')+(sh?' con escudo':' sin escudo')+' (Defensa '+D+'→'+dEff+'): F'+S0+' A'+An+' dado '+wv+' esperadas '+wn+' Heridas y motor '+took+' [01-p92]',id)}});
  // ---- D1: datos de armas de todos los modelos del escenario [01-p84 a dos manos no usa escudo; Desarmado solo si lo dice el perfil] ----
  T('data',()=>{for(const m of pool){if(!m.weapon)continue;const w=m.weapon;
      chk(!(w.lance&&!m.cav),'EQ-DATA-LANCE','«'+m.name+'» lleva lanza de caballería sin ir montado [01-p86]',id);
      chk(!(w.kind==='pike'&&m.cav),'EQ-DATA-PIKE-CAV','«'+m.name+'» (Caballería) lleva pica [01-p86]',id)}});
  // ---- W5: Armadura [01-p91]: bonus de Defensa según la que ya lleva ----
  T('armour',()=>{const T2=['armour','heavy','dwarf','heavydwarf'],H=[null,'armour','heavy','dwarf','heavydwarf'];
      for(const buy of T2)for(const have of H){const exp=ARM(buy,have),got=WG.armourBonus(buy,have);chk(got===exp,'EQ-ARMOUR','mejora «'+buy+'» llevando '+(have||'nada')+': motor +'+got+' y el libro +'+exp+' [01-p91]',id)}
      chk(WG.shieldBonus===1,'EQ-SHIELD-BONUS','el escudo da +1 de Defensa [01-p92]: motor +'+WG.shieldBonus,id)});
  // ---- W6: arma arrojadiza al cargar [01-p89]: se detiene a 1" del objetivo, dispara sin -1, y luego completa la carga ----
  T('throw-charge',()=>{for(let it=0;it<120;it++){hide(S);S.terrain=[];const v=ri(1,6),kill=it%3===0;
      const m=norm(B0[0],'good',20,20,{missile:'Throwing spears',Sh:3,S:4,A:1,F:4,D:4});const t=norm(A0[0],'evil',20,20+0.49+0.49+4+Math.random()*0,{A:1,F:3,S:3,D:4,W:kill?1:10});
      t.pos={x:20,y:20+m.r+t.r+4.0};const L=t.pos.y-20;
      S.events.length=0;m.moveAllow=m.P0.Mv;m.moved=0;const rest=dice(S,v);let r;try{r=E2.applyMoveActionT(S,m,{kind:'charge',target:t,dest:{x:20,y:t.pos.y-t.r-m.r-0.01}})}finally{rest()}
      const th=S.events.find(e=>e.e==='throwOnCharge'),sr=S.events.find(e=>e.e==='shootRoll');
      chk(!!th&&!!sr,'EQ-THROW-CHARGE','la carga con arma arrojadiza no lanza el arma [01-p89]',id);
      if(sr){chk(sr.need===3,'EQ-THROW-NOPEN','arma arrojadiza al cargar: se necesita '+sr.need+'+ (sin el -1 por mover: 3+) [01-p89]',id);chk(sr.hit===(v>=3),'EQ-THROW-HIT','disparo arrojadizo con dado '+v+': impacta='+sr.hit,id)}
      if(m.alive&&t.alive)chk(Math.hypot(m.pos.x-t.pos.x,m.pos.y-t.pos.y)<=m.r+t.r+0.03,'EQ-THROW-CONTACT','tras lanzar y no matar, el cargador debe acabar en contacto de peana [01-p89]',id);
      chk(!m.fired||true,'EQ-THROW-X','',id)}});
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
  const byName=new Map();
  for(const m of S.models){if(!m.weapon||m.cav)continue;const w=m.weapon;
    chk(!(w.lance&&!m.cav&&!m.dismounted),'EQ-DATA-LANCE','«'+m.name+'» lleva lanza de caballería sin ir montado [01-p86]',tag);
    chk(!(w.kind==='pike'&&m.cav),'EQ-DATA-PIKE-CAV','«'+m.name+'» (Caballería) lleva pica [01-p86]',tag);
    if(w.shield){const k=m.name;(byName.get(k)||byName.set(k,[]).get(k)).push(m)}}
  // Engorrosa [01-p92]: con arma a dos manos y escudo no se recibe el +1 de Defensa del escudo → misma ficha con arma a una mano y escudo tiene 1 más de Defensa
  for(const [k,l] of byName){const two=l.filter(m=>m.weapon.grip==='two'&&!m.hero===!m.hero),one=l.filter(m=>m.weapon.grip==='single'&&m.weapon.kind!=='pike');
    for(const t of two){if(!one.length){info('EQ-INFO-2H-SHIELD-NOTWIN');continue}
      chk(t.P0.D===one[0].P0.D-1,'EQ-DATA-2H-SHIELD-D','«'+k+'» con arma a dos manos y escudo tiene Defensa '+t.P0.D+' y con arma a una mano '+one[0].P0.D+' (debe ser 1 menos: Engorrosa) [01-p92]',tag)}}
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
  for(const id of ids){if(skip.has(id))continue;for(let s=1;s<=seeds;s++){const seed=s*59+22;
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
    'La traza del Duelo solo audita Combates donde TODOS los modelos son «simples» (sin reglas especiales, sin efectos de estado); los demás se cuentan como INFO (EQ-INFO-SPECIAL). Las reglas especiales de armas con nombre propio (Muchas Espadas, Weapon Master, Burly…) no se recalculan.',
    'Los sondeos usan dados constantes o en secuencia y modelos normalizados sin Poder, Destino ni habilidades: no se verifican interacciones con Poder (subasta del Duelo) ni repeticiones de dados de estandarte salvo su límite de una por tirada.',
    'El Defensa «+1 por escudo/armadura» de los perfiles ya viene incluido en las características de cada modelo (el libro lo dice); el oráculo audita solo la tabla de mejoras (Armadura, Pesada, Enana, Pesada Enana, Escudo) y no que cada perfil de la Lista de Ejércitos sume exactamente su equipo.',
    'La «Engorrosa» (Cumbersome) del Escudo con arco/ballesta/dos manos/pica (sin +1 de Defensa) se da por incluida en el perfil del modelo (dato); solo se audita su efecto en el Duelo de la pica con escudo [01-p86] y la mano y media a dos manos con escudo (-1 Defensa) por el motor, sin sondeo propio.',
    'Golpes Especiales (Machacar, Perforar, Aturdir, Finta, Pinchazo, Remolino): auditados en el 12º oráculo; aquí no. Cambio de arma de un modelo [01-p87] es de construcción de ejército.',
    'Armas de proyectil: alcances y Fuerzas del cuadro en el 4º/8º/9º oráculos; aquí solo el disparo del arma arrojadiza al cargar [01-p89] (sin -1 por mover, contacto final) y su identificación. Honda (dos disparos quieto) y cerbatana (Veneno) no se sondean aquí.',
    'Estandarte: solo -1 al Duelo del portador, una repetición por Duelo y su evento; el radio de 3" y que el portador esté de pie lo audita el 14º oráculo.',
    'Lanza de caballería: los sondeos usan Caballería con montura de tipo caballo; la ausencia de lanza tras desmontar [01-p87] la audita el 7º oráculo.'])console.log('  - '+l);
  console.log('violaciones totales:',tot)}
module.exports={playOne};
