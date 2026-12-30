'use strict';
// VIGESIMOTERCER ORÁCULO — Reglas Especiales comunes [01-p102-p108]: Odio, Enemigos Ancestrales, Traicioneros, Bane, Bane of Kings/Venom, Espadas de los Muertos,
// Sangre y Gloria, Guardaespaldas, Protector Jurado, Imperturbable, Mal Antiguo, Heraldo del Mal, Golpe Poderoso, Armas Envenenadas, Muro de Escudos,
// Terror, Postura Inquebrantable, Instinto de Supervivencia, Voluntad del Mal, Prendido, Robusto; Re-rolls (una repetición por dado) [01-p14; FAQ p.16].
// Uso: node audit/twentythird_oracle.js [semillas=1] [ids]   Variables: MAXMS, VERBOSE, DBG, SKIP (por defecto 'pelennor'), CHILD=id:seed, NOPROBE=1, PROBEONLY=1, PROBE_ID, PT=<regex de bloque>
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
  if(ev.e==='unyielding')chk(ev.ok===(ev.dice>=4),'SR-TRACE-UNYIELD','Postura Inquebrantable con dado '+ev.dice+' dio ok='+ev.ok+' [01-p108]',ctx());
  if(ev.e==='bloodAndGlory'){const m=byId(ev.id);if(m)chk(!!(m.sr&&m.sr['Blood and Glory'])&&m.might<=(m.P0.M||0),'SR-TRACE-BLOOD','Sangre y Gloria sin la regla o con Poder > máximo ('+(m&&m.might)+'/'+(m&&m.P0.M)+') [01-p103]',ctx())}
  if(ev.e==='willOfEvil'){const m=byId(ev.id);if(m)chk(!!(m.sr&&m.sr['Will of Evil'])&&ev.will>=0,'SR-TRACE-WOE','Voluntad del Mal sin la regla o Voluntad negativa [01-p108]',ctx())}
  if(ev.e==='ablaze'){const m=byId(ev.id);if(m)chk(!(m.sr&&m.sr['Flame of Ud\u00fbn']),'SR-TRACE-ABLAZE','modelo inmune al fuego prendido [02-p155]',ctx())}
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
  // ---- helpers del 23º oráculo ----
  const sMake=(m,sp)=>{sp=sp||{};if(sp.sr)m.sr=Object.assign({},sp.sr);if(sp.kw)m.kw=sp.kw.slice();if(sp.hero){m.hero=true;m.tier=sp.tier==null?1:sp.tier;m.might=sp.might||0;m.will=sp.will==null?0:sp.will;m.fate=sp.fate||0;m.P.M=m.P0.M=sp.M||0;m.P.Wi=m.P0.Wi=sp.Wi||0;m.P.Fa=m.P0.Fa=sp.Fa||0}if(sp.army!=null)m.army=sp.army;if(sp.C!=null){m.P.C=m.P0.C=sp.C}m.ringWorn=!!sp.ringWorn;m.ring=!!sp.ringWorn;m.lastBy=null;m.trappedNow=false;m.ablaze=false;m.fledNow=false;m.mhUsed=false;m.bodyguard=null;return m};
  // tabla To Wound: objetivos de un solo número (para repeticiones) [01-p41]
  const single=()=>{for(;;){const s=ri(2,9),d=ri(2,9),t=TW(s,d);if(t&&t.length===1&&t[0]>=3&&t[0]<=6)return{s,d,t:t[0]}}};
  const W=(v,need,p)=>v+p>=need;
  // ---- SR1: modificadores constantes a Herir: Odio, Traicioneros, Golpe Poderoso, a dos manos [01-p103,p104,p106,p84] ----
  T('sr-wound',()=>{const RL=[{n:'Odio (Orc) vs Orc',sr:{Hatred:['Orc']},vkw:['Orc'],p:1},{n:'Odio (Orc) vs Hombre',sr:{Hatred:['Orc']},vkw:['Man'],p:0},{n:'Odio (Man) vs Mujer',sr:{Hatred:['Man']},vkw:['Woman'],p:1},{n:'Odio (Elf,Dwarf) vs Dwarf',sr:{Hatred:['Elf','Dwarf']},vkw:['Dwarf'],p:1},
      {n:'Traicioneros vs de pie',sr:{Backstabbers:true},vkw:['Man'],p:0},{n:'Traicioneros vs Atrapado',sr:{Backstabbers:true},vkw:['Man'],p:1,prone:true},{n:'sin regla vs Atrapado',sr:{},vkw:['Man'],p:0,prone:true},
      {n:'Golpe Poderoso',sr:{'Mighty Blow':true},vkw:['Man'],p:0,mult:2},{n:'Golpe Poderoso Atrapado',sr:{'Mighty Blow':true},vkw:['Man'],p:0,mult:2,prone:true},{n:'Odio + Traicioneros Atrapado',sr:{Hatred:['Orc'],Backstabbers:true},vkw:['Orc'],p:2,prone:true}];
      for(let it=0;it<320;it++){hide(S);S.terrain=[];const R=RL[ri(0,RL.length-1)];const two=it%3===0;const sp=Object.assign({S:ri(2,8),A:ri(1,2),F:6,sr:R.sr},two?{grip:'two',kind:'axe'}:{});const D=ri(2,9),wv=ri(2,6);
      const a=sMake(norm(B0[0],'good',20,20,sp),{sr:R.sr});const b=sMake(norm(A0[0],'evil',20,20.99,{F:3,A:1,D,W:20,S:1,prone:!!R.prone}),{kw:R.vkw});
      const evs=runFight([a,b],[6].concat(Array.from({length:sp.A-1},()=>6),[1],Array.from({length:40},()=>wv)));const du=evOf(evs,'duel');
      if(!du||du.winner!=='good'){info('SR-INFO-LOST');continue}
      const strikes=sp.A*(R.prone?2:1),p=R.p+(two?1:0),per=R.mult||1,t=TW(sp.S,D);const ok=!!t&&t.every(n=>W(wv,n,p));const exp=ok?strikes*per:0,took=20-b.wounds;
      chk(took===exp,'SR-WOUND','«'+R.n+(two?' + dos manos':'')+'» F'+sp.S+' vs D'+D+' dado '+wv+' ('+strikes+' Golpes): esperadas '+exp+' Heridas, motor '+took+' [01-p103-p106, p84]',id)}});
  // ---- SR2: repeticiones de tiradas de Herir: Enemigos Ancestrales (1s), Armas Envenenadas (1s), Bane of Kings/Venom (todas las falladas); una repetición por dado [01-p104,p107; Reglas «Re-rolls» p.14; FAQ p.16] ----
  T('sr-reroll',()=>{const RL=[{n:'Enemigos Ancestrales (Elf) vs Elfo',sr:{'Ancient Enemies':['Elf']},vkw:['Elf'],r1:true},{n:'Enemigos Ancestrales (Elf) vs Hombre',sr:{'Ancient Enemies':['Elf']},vkw:['Man']},{n:'Espada Envenenada',sr:{'Poisoned Sword':true},vkw:['Man'],r1:true},{n:'Lanza Envenenada',sr:{'Poisoned Spear':true},vkw:['Man'],r1:true},
      {n:'Flechas Envenenadas en melé',sr:{'Poisoned Arrows':true},vkw:['Man']},{n:'Bane of Kings',sr:{'Bane of Kings':true},vkw:['Man'],rall:true},{n:'Venom',sr:{Venom:true},vkw:['Man'],rall:true},
      {n:'Bane of Kings + Enemigos Ancestrales',sr:{'Bane of Kings':true,'Ancient Enemies':['Man']},vkw:['Man'],r1:true,rall:true},{n:'Veneno + Espada Envenenada',sr:{Venom:true,'Poisoned Sword':true},vkw:['Man'],r1:true,rall:true},{n:'Odio + Enemigos Ancestrales',sr:{Hatred:['Man'],'Ancient Enemies':['Man']},vkw:['Man'],r1:true,p:1}];
      for(let it=0;it<400;it++){hide(S);S.terrain=[];const R=RL[ri(0,RL.length-1)];const sg=single();const A=ri(1,3);
      const a=sMake(norm(B0[0],'good',20,20,{S:sg.s,A,F:6}),{sr:R.sr});const b=sMake(norm(A0[0],'evil',20,20.99,{F:3,A:1,D:sg.d,W:30,S:1}),{kw:R.vkw});
      const ws=Array.from({length:A*3+4},()=>ri(1,6));
      const evs=runFight([a,b],[6].concat(Array.from({length:A-1},()=>6),[1],ws));const du=evOf(evs,'duel');
      if(!du||du.winner!=='good'){info('SR-INFO-LOST');continue}
      // simulación propia: cada Golpe consume un dado; un dado se repite como máximo una vez [Re-rolls p.14]
      let i=0,exp=0;for(let k=0;k<A;k++){let r=ws[i++],rer=false;const p=R.p||0;
        if(R.r1&&r===1&&!rer){r=ws[i++];rer=true}
        if(R.rall&&!rer&&!W(r,sg.t,p)){r=ws[i++];rer=true}
        if(W(r,sg.t,p))exp++}
      const took=30-b.wounds;
      chk(took===exp,'SR-REROLL','«'+R.n+'» F'+sg.s+' vs D'+sg.d+' ('+sg.t+'+), '+A+' Golpes, dados '+ws.slice(0,A*2+2)+': esperadas '+exp+' Heridas, motor '+took+' [01-p104,p107; p.14]',id)}});
  // ---- SR3: Bane (X): D3 Heridas por Golpe con éxito contra la raza [01-p103] ----
  T('sr-bane',()=>{for(let it=0;it<150;it++){hide(S);S.terrain=[];const hit=it%3!==0;const sg=single();const A=ri(1,2);
      const a=sMake(norm(B0[0],'good',20,20,{S:sg.s,A,F:6}),{sr:{Bane:['Orc']}});const b=sMake(norm(A0[0],'evil',20,20.99,{F:3,A:1,D:sg.d,W:40,S:1}),{kw:hit?['Orc']:['Man']});
      const seq=[];for(let k=0;k<A;k++){seq.push(ri(sg.t,6));if(hit)seq.push(ri(1,6))}
      const evs=runFight([a,b],[6].concat(Array.from({length:A-1},()=>6),[1],seq));const du=evOf(evs,'duel');
      if(!du||du.winner!=='good'){info('SR-INFO-LOST');continue}
      // cada Golpe herido (dado >= objetivo) hace D3 (1-2→1, 3-4→2, 5-6→3) si es de la raza; si no, 1
      let exp=0;for(let k=0;k<A;k++){const d=hit?seq[k*2+1]:0;exp+=hit?Math.ceil(d/2):1}
      const took=40-b.wounds;chk(took===exp,'SR-BANE','Bane (Orc) '+(hit?'contra Orco':'contra Hombre')+': '+A+' Golpes, D3 con '+seq.join(',')+' → esperadas '+exp+' Heridas, motor '+took+' [01-p103]',id)}});
  // ---- SR4: Espadas de los Muertos: Herir con el Valor del rival en vez de la Defensa; sin Golpes Especiales [01-p103] ----
  T('sr-blades',()=>{for(let it=0;it<150;it++){hide(S);S.terrain=[];const S0=ri(2,8),C=ri(1,9),D=ri(2,9),wv=ri(2,6);
      const a=sMake(norm(B0[0],'good',20,20,{S:S0,A:1,F:6}),{sr:{'Blades of the Dead':true}});const b=sMake(norm(A0[0],'evil',20,20.99,{F:3,A:1,D,W:20,S:1}),{C});
      const evs=runFight([a,b],[6,1].concat(Array.from({length:30},()=>wv)));const du=evOf(evs,'duel');
      if(!du||du.winner!=='good'){info('SR-INFO-LOST');continue}
      const t=TW(S0,C),exp=(t&&t.every(n=>wv>=n))?1:0,took=20-b.wounds;
      chk(took===exp,'SR-BLADES','Espadas de los Muertos F'+S0+' contra Valor '+C+' (Defensa '+D+') dado '+wv+': esperadas '+exp+', motor '+took+' [01-p103]',id)}});
  // ---- SR5: Sangre y Gloria: al matar a un Héroe enemigo en un Combate recupera 1 punto de Poder gastado [01-p103] ----
  T('sr-blood',()=>{for(let it=0;it<90;it++){hide(S);S.terrain=[];const vh=it%3!==0,full=it%3===2,M=3;
      const a=sMake(norm(B0[0],'good',20,20,{S:6,A:1,F:6}),{sr:{'Blood and Glory':true},hero:true,might:full?M:0,M});a.fate=0;
      const b=sMake(norm(A0[0],'evil',20,20.99,{F:3,A:1,D:3,W:1,S:1}),{hero:vh,might:0,M:0});b.fate=0;
      const stop=stubDecide(S,(k)=>{if(k==='useMight'||k==='courageBoost'||k==='mightWound'||k==='heroicAction'||k==='mightFight')return{v:0};return undefined});
      let evs;try{evs=runFight([a,b],[6,1,6,6,6,6,6])}finally{stop()}
      const exp=(vh&&!full)?1:(full?M:0);
      chk(!b.alive&&a.might===exp,'SR-BLOOD','Sangre y Gloria: mató a '+(vh?'un Héroe':'un guerrero')+' con Poder '+(full?'completo':'0')+': Poder final '+a.might+' y esperado '+exp+(b.alive?' (la víctima no murió)':'')+' [01-p103]',id)}});
  // ---- SR6: pruebas de Valor: Imperturbable, Mal Antiguo, Heraldo del Mal (-1, no acumulables, alcance 18"/12") [01-p103,p104,p106,p108] ----
  T('sr-courage',()=>{const DS=[0.5,5,11.5,11.99,12,12.01,12.5,15,17.5,17.99,18,18.01,18.5,25];for(let it=0;it<320;it++){hide(S);S.terrain=[];const k=it%8;const C=7;const m=sMake(norm(B0[0],'good',20,20,{}),{C});m.P.C=C;m.couragePenalty=0;let exp,desc,dd=[1,2];   // 1+2+7=10: pasa justo sin penalización
      const place=(d,sp)=>sMake(norm(A0[Math.min(A0.length-1,k%4)],'evil',20+m.r+0.49+d,20,{}),sp);
      const d1=DS[ri(0,DS.length-1)];
      if(k===0){exp=true;desc='sin reglas: 1+2+7=10 pasa'}
      else if(k===1||k===2){place(d1,{sr:{'Ancient Evil':true}});exp=!(d1<=18+1e-9);desc='Mal Antiguo a '+d1+'" (-1 a ≤18")'}
      else if(k===3||k===4){place(d1,{sr:{'Harbinger of Evil':true}});exp=!(d1<=12+1e-9);desc='Heraldo del Mal a '+d1+'" (-1 a ≤12")'}
      else if(k===5||k===6){const i1=k===5?2:3,i2=k===5?3:2;sMake(norm(A0[i1],'evil',20+m.r+0.49+d1,20,{}),{sr:{'Ancient Evil':true}});sMake(norm(A0[i2],'evil',20+m.r+0.49+Math.min(d1,5),20.98,{}),{sr:{'Harbinger of Evil':true}});dd=[2,2];exp=true;desc='Mal Antiguo + Heraldo a la vez con 2+2+7=11: pasa (solo -1, no acumulable)'}
      else{m.sr={Fearless:true};dd=[1,1];exp=true;desc='Imperturbable: pasa siempre'}
      const dr=dice(S,dd.concat(Array.from({length:6},()=>1)));let r;try{r=E2.courageTestT(S,m,'sondeo')}finally{dr()}
      chk(r===exp,'SR-COURAGE','prueba de Valor ['+desc+']: motor '+(r?'pasa':'falla')+' y el libro '+(exp?'pasa':'falla')+' [01-p103,p104,p106,p108]',id)}});
  // ---- SR6b: Guardaespaldas: protege al Héroe de su lista con más Rango; mientras VIVA ese Héroe pasa todas las pruebas de Valor [01-p103] ----
  T('sr-bodyguard',()=>{const CS=[{n:'Héroe vivo, único',hs:[{t:3,al:true}],exp:true},{n:'dos Héroes vivos (Rango 3 y 1)',hs:[{t:3,al:true},{t:1,al:true}],exp:true},{n:'sin Héroe',hs:[],exp:false},{n:'Héroe de otro ejército',hs:[{t:3,al:true,army:'B'}],exp:false},
      {n:'Héroe de Rango máximo MUERTO (sin más)',hs:[{t:3,al:false}],exp:false},{n:'Héroe de Rango máximo MUERTO y otro de menor Rango vivo',hs:[{t:3,al:false},{t:1,al:true}],exp:false},{n:'dos Héroes empatados, uno muerto (el jugador elige)',hs:[{t:3,al:false},{t:3,al:true}],exp:true},{n:'el de mayor Rango vivo y el otro muerto',hs:[{t:3,al:true},{t:1,al:false}],exp:true}];
      for(const c of CS){for(let rep=0;rep<3;rep++){hide(S);S.terrain=[];for(const x of pool){save(x);x.hero=false;x.alive=true}const m=sMake(norm(B0[0],'good',20,20,{}),{C:7,army:'A'});m.P.C=7;m.sr={Bodyguard:true};m.hero=false;m.bodyguard=null;
        c.hs.forEach((h,i)=>{const x=sMake(norm(B0[1+i],'good',24+i*2,24,{}),{hero:true,tier:h.t,army:h.army||'A'});x.alive=h.al});
        const dr=dice(S,[1,1,1,1,1,1]);let r;try{r=E2.courageTestT(S,m,'sondeo')}finally{dr()}
        chk(r===c.exp,'SR-BODYGUARD','Guardaespaldas ['+c.n+']: motor '+(r?'pasa':'falla')+' y el libro '+(c.exp?'pasa':'falla')+' [01-p103]',id)}}});
  // ---- SR7: Protector Jurado (nombrado) [01-p108] ----
  T('sr-sworn',()=>{for(let it=0;it<60;it++){hide(S);S.terrain=[];const alive=it%2===0;const m=sMake(norm(B0[0],'good',20,20,{}),{C:7});const w=sMake(norm(B0[1],'good',30,30,{}),{});w.name='Protegido';w.alive=alive;w.reserve=false;w.exited=false;m.sr={'Sworn Protector':'Protegido'};
      const dr=dice(S,[1,1,1,1,1,1]);let r;try{r=E2.courageTestT(S,m,'sondeo')}finally{dr()}
      chk(r===alive,'SR-SWORN','Protector Jurado con el protegido '+(alive?'vivo':'muerto')+': '+(r?'pasa':'falla')+' [01-p108]',id)}});
  // ---- SR8: Terror (X): prueba de Valor antes de Cargar; si falla no se mueve [01-p108] ----
  T('sr-terror',()=>{for(let it=0;it<200;it++){hide(S);S.terrain=[];const kind=it%4;const v=ri(1,6),C=ri(3,8);
      const m=sMake(norm(B0[0],'good',20,20,{}),{C,kw:['Man','Infantry']});m.P.C=C;m.moved=0;m.moveAllow=m.P0.Mv;m.terrPassT=undefined;m.auraPassT=undefined;m.fellPassT=undefined;/* modelos del pool: borrar la marca de «pasó Terror este turno» [p.55] */
      const t=sMake(norm(A0[0],'evil',20,20+m.r+0.49+3,{}),{kw:['Orc','Infantry'],sr:kind===0?{Terror:true}:kind===1?{Terror:['Man']}:kind===2?{Terror:['Elf']}:{}});
      const affected=kind===0||kind===1;S.events.length=0;const dr=dice(S,v);let rr;try{rr=E2.applyMoveActionT(S,m,{kind:'charge',target:t,dest:{x:20,y:t.pos.y-t.r-m.r-0.01}})}finally{dr()}
      const moved=Math.hypot(m.pos.x-20,m.pos.y-20)>1e-6,pass=!affected||(2*v+C>=10);
      chk(moved===pass,'SR-TERROR','Terror '+(kind===0?'(todos)':kind===1?'(Hombre)':kind===2?'(Elfo, sin efecto en un Hombre)':'(sin regla)')+' con Valor '+C+' y dados '+v+'+'+v+': '+(moved?'cargó':'no cargó')+' y esperado '+(pass?'carga':'no carga')+' [01-p108]',id)}});
  // ---- SR9: Muro de Escudos: +1 Defensa con escudo, en contacto con 2 o más modelos con la regla y escudo no Tumbados, solo a pie [01-p107] ----
  T('sr-shieldwall',()=>{for(let it=0;it<320;it++){hide(S);S.terrain=[];const nW=ri(0,2),shieldV=it%7!==0,cavV=it%11===0,proneV=false;const wpos=[[-0.985,0],[0.985,0],[0,-0.985]];
      const D=ri(2,8),S0=ri(2,8),wv=ri(2,6);
      const v=sMake(norm(B0[0],'good',20,20,{shield:shieldV,D,W:20,F:3,A:1,S:3}),{sr:{Shieldwall:true}});
      if(cavV){v.cav=true;v.mount=Object.assign({},B0[0].mount||{},{P:{D:3,W:10,S:1,F:1,A:0}})}
      let eligible=0;const ws=[];for(let i=0;i<nW;i++){const prone=it%5===i%5&&i===0&&it%2===0,sh=!(it%3===0&&i===1),sr=!(it%13===0&&i===2);const w=sMake(norm(B0[1+i],'good',20+wpos[i][0],20+wpos[i][1],{shield:sh,prone,D:4}),{sr:sr?{Shieldwall:true}:{}});ws.push(w);if(sr&&sh&&!prone)eligible++}
      // la Defensa se lee en el momento de Golpear; el perdedor puede Retroceder antes, así que se audita la Defensa en la posición de partida
      const bonus=(shieldV&&!cavV&&eligible>=2)?1:0,exp=Math.min(10,D+bonus),got=Math.min(10,E2.defOfT(v,'rider',S));
      chk(got===exp,'SR-SHIELDWALL','Muro de Escudos: defensor D'+D+(shieldV?' con escudo':' sin escudo')+(cavV?' montado':'')+', '+eligible+' aliados válidos de '+nW+' en contacto: Defensa del motor '+got+' y del libro '+exp+' [01-p107]',id)}});
  // ---- SR10: Postura de Combate Inquebrantable [01-p108] ----
  T('sr-unyielding',()=>{const MT0=CAV.length?CAV[0].mount:null;for(let it=0;it<120;it++){hide(S);S.terrain=[];const v=ri(1,6),mounted=it%4===0&&CAV.length>0;
      let m;if(mounted){m=sMake(norm(CAV[0],'good',20,20,{cav:true}),{sr:{'Unyielding Combat Stance':true}});m.mount=Object.assign({},MT0,{P:Object.assign({},MT0.P,{D:3,W:10})});m.cav=true}else m=sMake(norm(B0[0],'good',20,20,{}),{sr:{'Unyielding Combat Stance':true}});
      const dr=dice(S,[v,3,3,3,3,3,3,3]);let r;try{r=E2.knockProneT(S,m)}finally{dr()}
      chk(m.prone===(v<4)&&(!mounted||m.cav===false||m.prone),'SR-UNYIELD','Postura Inquebrantable con dado '+v+(mounted?' (montado)':'')+': '+(m.prone?'cae Tumbado':'sigue en pie')+(mounted&&!m.prone&&m.cav?' pero NO se separa de la montura':'')+' [01-p108]',id)}});
  // ---- SR11: Instinto de Supervivencia: cada Herida exige prueba de Valor; si falla huye (baja) [01-p108] ----
  T('sr-survival',()=>{for(let it=0;it<150;it++){hide(S);S.terrain=[];const C=ri(2,8),A=ri(1,2);const a=sMake(norm(B0[0],'good',20,20,{S:6,A,F:6}),{});const b=sMake(norm(A0[0],'evil',20,20.99,{F:3,A:1,D:3,W:20,S:1}),{sr:{'Survival Instinct':true},C});b.P.C=C;
      const seq=[];for(let k=0;k<A;k++){seq.push(6,ri(1,6),ri(1,6))}
      const evs=runFight([a,b],[6].concat(Array.from({length:A-1},()=>6),[1],seq,Array.from({length:6},()=>1)));const du=evOf(evs,'duel');
      if(!du||du.winner!=='good'){info('SR-INFO-LOST');continue}
      let gone=false,w=0;for(let k=0;k<A&&!gone;k++){w++;const s=seq[k*3+1]+seq[k*3+2]+C;if(s<10)gone=true}
      chk(b.alive===!gone,'SR-SURVIVAL','Instinto de Supervivencia (Valor '+C+', '+A+' Golpes, dados '+seq.join(',')+'): '+(b.alive?'sigue':'huye')+' y esperado '+(gone?'huye':'sigue')+' [01-p108]',id)}});
  // ---- SR12: Voluntad del Mal: pierde 1 Voluntad si luchó (no si luchó contra el portador del Anillo); a 0 es desterrado [01-p108] ----
  T('sr-willevil',()=>{for(let it=0;it<90;it++){hide(S);S.terrain=[];const will=ri(1,3),ringV=it%3===1,multi=it%3===2;const w=sMake(norm(A0[0],'evil',20,20,{F:3,A:1,S:1,D:5,W:20}),{sr:{'Will of Evil':true},hero:true,will,Wi:3});w.woeRingTurn=0;w.fought=false;
      let g=sMake(norm(B0[0],'good',20,20.99,{F:3,A:1,S:1,D:5,W:20}),{ringWorn:ringV&&!multi});let g2=null;if(multi){g2=sMake(norm(B0[1],'good',20.9,20.4,{F:3,A:1,S:1,D:5,W:20}),{ringWorn:true})}
      if(ringV||multi){const rg=multi?g2:g;rg.ring=true;rg.ringWorn=true}
      S.turn=S.turn||1;S.phase='fight';S.priority='good';const o6=S.rng.d6;let q6=it;S.rng.d6=()=>1+((q6++*5)%6);const dr=()=>{S.rng.d6=o6};const stop=stubDecide(S,(k)=>{if(k==='useMight'||k==='courageBoost')return{v:0};return undefined});
      try{E2.fightPhaseT(S)}finally{dr();stop()}
      const lose=!(ringV||multi),exp=lose?will-1:will;
      chk((w.alive?w.will:0)===(lose&&exp<=0?0:exp)&&(w.alive===!(lose&&exp<=0)),'SR-WILLEVIL','Voluntad del Mal con Voluntad '+will+(ringV?' contra el portador del Anillo':multi?' en Combate múltiple con el portador del Anillo':'')+': Voluntad '+w.will+(w.alive?'':' (desterrado)')+' y esperado '+(lose&&exp<=0?'desterrado':exp)+' [01-p108]',id)}});
  // ---- SR13: Fuego (Prendido): Fuerza 9 al prenderse, Fuerza 5 cada Fase Final hasta apagarse [01-p107] ----
  T('sr-ablaze',()=>{if(!E2.setAblazeT)return info('SR-INFO-NOABLAZE');for(let it=0;it<90;it++){hide(S);S.terrain=[];const D=ri(2,8),v=ri(1,6);const m=sMake(norm(B0[0],'good',20,20,{D,W:20}),{});
      const dr=dice(S,v);try{E2.setAblazeT(S,m)}finally{dr()}
      const t9=TW(9,D),w1=(t9&&t9.every(n=>v>=n))?1:0;chk(20-m.wounds===w1&&m.ablaze===true,'SR-ABLAZE-S9','Prendido: Fuerza 9 contra D'+D+' con dado '+v+': esperadas '+w1+' Heridas y Prendido, motor '+(20-m.wounds)+(m.ablaze?'':' (no queda Prendido)')+' [01-p107]',id);
      const dr2=dice(S,v);let w0=m.wounds;try{E2.mgT().endPhase(S)}catch(e){info('SR-INFO-ENDPHASE')}finally{dr2()}
      const t5=TW(5,D),w2=(t5&&t5.every(n=>v>=n))?1:0;if(m.ablaze)chk(w0-m.wounds===w2,'SR-ABLAZE-S5','Prendido en la Fase Final: Fuerza 5 contra D'+D+' con dado '+v+': esperadas '+w2+', motor '+(w0-m.wounds)+' [01-p107]',id)}});
  // ---- SR14: Poder del Héroe Poderoso, Tirador Experto, Curtido: datos con efecto observable [01-p105,p106] ----
  T('sr-burly',()=>{for(let it=0;it<80;it++){hide(S);S.terrain=[];const burly=it%2===0;const a=sMake(norm(B0[0],'good',20,20,{grip:'two',kind:'axe',F:4,A:1,S:4}),{sr:burly?{Burly:true}:{}});const b=sMake(norm(A0[0],'evil',20,20.99,{F:4,A:1,S:4,D:4,W:10}),{});
      const da=ri(1,6),db=ri(1,6);const evs=runFight([a,b],[da,db,3,3,3,3]);const du=evOf(evs,'duel');if(!du){viol('SR-DUEL-EVENT','sin Duelo',id);continue}
      const ba=Math.max(1,Math.min(6,da+(burly?0:-1)));chk(du.good.best===ba&&du.evil.best===db,'SR-BURLY','Robusto con arma a dos manos: dado '+da+' → mejor '+du.good.best+' y esperado '+ba+' ('+(burly?'sin':'con')+' -1) [01-p105]',id)}});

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
  for(const id of ids){if(skip.has(id))continue;for(let s=1;s<=seeds;s++){const seed=s*61+23;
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
    'Traza de partidas: solo eventos de Postura Inquebrantable (dado 4+), Sangre y Gloria (Poder ≤ máximo), Voluntad del Mal (nunca negativa) y Prendido (no el Balrog); el resto de reglas se audita por sondeos sintéticos con dados constantes o en secuencia sobre modelos normalizados.',
    'Reglas especiales del libro p102-108 NO sondeadas aquí: Experto en Monta y Jinete Experto (7º), Disparo Experto (dos disparos), Vista Maligna, Tierra Elevada/Morador de Montaña/Moradora del Bosque/Morador de Cuevas/Movimiento Rápido/Sigilo/Resistente a la Magia/Volar (5º, 7º, 9º, 15º), Señor de Caballos (Destino por la montura), Maestro de Batalla, Héroe Poderoso (1 Poder gratis por turno), Carga Monstruosa, Lanzar Piedras, Esquirlas… (solo parcialmente en 3º/7º/9º/12º/13º/15º). Quedan como límite hasta un oráculo dedicado.',
    'Muro de Escudos: se audita la Defensa leída con las posiciones iniciales (el perdedor puede Retroceder antes de los Golpes, por lo que su Defensa efectiva al Golpear es la de la posición final); no se audita si cuentan aliados o enemigos con la regla (el libro dice solo «modelos con esta regla»; el motor cuenta a cualquiera).',
    'Guardaespaldas: el Héroe protegido se identifica como el de mayor Rango de su lista (vivo o muerto); el desempate entre varios del mismo Rango lo elige el jugador y el motor acepta cualquiera vivo; los Héroes que llegan a mitad de partida no se contemplan.',
    'Re-rolls: se audita solo «un dado no se repite dos veces» en la tirada de Herir con reglas de Enemigos Ancestrales, Armas Envenenadas y Bane of Kings/Venom; los demás re-rolls (Estandarte, habilidades con nombre propio) están en otros oráculos.',
    'Voluntad del Mal: contra el portador del Anillo no pierde Voluntad (también en Combate múltiple) y no lo ve invisible (LdV, carga, Combate -1 Lucha, paso, Poderes); la Zona de Control y los Disparos hechos por terceros no se sondean.',
    'Postura Inquebrantable: se audita el dado 4+ y la separación de la montura al superar la prueba; el resultado «Volar Forzosamente» sin efecto (Derribado + éxito) se da por cubierto por el 7º oráculo.',
    'Prendido: Fuerza 9 al prenderse y Fuerza 5 cada Fase Final; no se sondea apagarse (tumbarse y arrastrarse 1") salvo agua en el 13º oráculo.',
    'Golpe Poderoso, Odio, Traicioneros (Atrapado = Tumbado) y Bane se auditan contra un modelo normalizado sin Poder/Destino; no se auditan sus combinaciones con Golpes Especiales ni con Poder Heroico.'])console.log('  - '+l);
  console.log('violaciones totales:',tot)}
module.exports={playOne};
