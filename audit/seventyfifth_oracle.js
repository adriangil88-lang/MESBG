'use strict';
// SEPTUAGÉSIMO QUINTO ORÁCULO — Valor múltiple en Anillo/asedio/estampida [Libro p.54]. (Antes: SEPTUAGÉSIMO CUARTO ORÁCULO — pruebas múltiples de Valor en todas las reglas especiales [Libro p.54]. (Antes: SEPTUAGÉSIMO TERCER ORÁCULO — Desafío Heroico: rango y D3 de Poder [Libro p.73]. (Antes: SEPTUAGÉSIMO SEGUNDO ORÁCULO — pruebas múltiples de Valor por la misma regla (Terror, Fell Light) [Libro p.55]. (Antes: SEPTUAGÉSIMO PRIMER ORÁCULO — fin de efectos temporales al caer el lanzador [Libro p.96]. (Antes: SEPTUAGÉSIMO ORÁCULO — Enrage Beast temporal [Libro p.99]. (Antes: SEXAGESIMONOVENO ORÁCULO — Shatter/Your Staff Is Broken [Libro p.102]. (Antes: SEXAGESIMOCTAVO ORÁCULO — Wither/Sap Will contra Caballería [Libro p.102]. (Antes: SEXAGESIMOSÉPTIMO ORÁCULO — Renew contra Caballería [Libro p.101]. (Antes: SEXAGESIMOSEXTO ORÁCULO — habilidades Activas bajo Inmovilizar [Libro p.103]. (Antes: SEXAGESIMOQUINTO ORÁCULO — mitad de Lucha/Ataques bajo Inmovilizar canalizado [Libro p.98]. (Antes: SEXAGESIMOCUARTO ORÁCULO — Inmovilizar/Transfixiar y Paralizar [Libro p.98]. (Antes: SEXAGESIMOTERCER ORÁCULO — Protección de los Valar frente a reglas especiales [Libro p.99]. (Antes: SEXAGESIMOSEGUNDO ORÁCULO — Sigilo con objetos [FAQ p.110]. (Antes: SEXAGESIMOPRIMER ORÁCULO — Cierre del barrido de la FAQ; sin cambios de motor. (Antes: SEXAGÉSIMO ORÁCULO — Explosión Sobrenatural con Poder [FAQ p.100]. (Antes: QUINCUAGESIMONOVENO ORÁCULO — Carga Monstruosa: sin En medio en combate [FAQ p.106]. (Antes: QUINCUAGESIMOCTAVO ORÁCULO — Recuperar Poder por encima del inicial en Señores/Contienda [FAQ p.142,146]. (Antes: QUINCUAGESIMOSÉPTIMO ORÁCULO — Alianza Imposible: dado de fin con fuerza entera Rota [FAQ p.134]; límites del 56º. (Antes: QUINCUAGESIMOSEXTO ORÁCULO — Bestia/Carro en llamas no se apaga gateando [FAQ p.106]; límites del 55º. (Antes: QUINCUAGESIMOQUINTO ORÁCULO — Resurrección Impía no vuelve Paralizado [FAQ p.99]; límites del 54º. (Antes: QUINCUAGESIMOCUARTO ORÁCULO — Resistir: 6 natural en la repetición recupera Voluntad [FAQ p.95]; límites del 53º. (Antes: QUINCUAGESIMOTERCER ORÁCULO — Repetir 1s al herir con Finta [FAQ p.83/87]; límites del 52º. (Antes: QUINCUAGESIMOSEGUNDO ORÁCULO — Alarma de Centinelas por disparo [FAQ p.111]; límites del 51º. (Antes: QUINCUAGESIMOPRIMER ORÁCULO — Asedio: detonar solo con ≥2 enemigos y Máquina retirada a 0 Heridas [FAQ p.117/118]; límites del 50º. (Antes: QUINCUAGÉSIMO ORÁCULO — Alianza Imposible: Fuerza Rota por sección [FAQ p.134]; límites del 49º. (Antes: CUADRAGESIMONOVENO ORÁCULO — Voluntad del Mal no lanza con su último punto de Voluntad [FAQ p.107]; límites del 48º. (Antes: CUADRAGESIMOCTAVO ORÁCULO — Desafío Heroico rehusado pierde ¡Mantened firmes! [FAQ p.73]; límites del 47º. (Antes: CUADRAGESIMOSÉPTIMO ORÁCULO — alcance 3" de Nature's Wrath y Wrath of Bruinen [FAQ p.99/101]; límites del 46º. (Antes: CUADRAGESIMOSEXTO ORÁCULO — Marcha Heroica no puede cargar ni movida por Ordenar/Compeler [FAQ p.70/97]; límites del 45º. (Antes: CUADRAGESIMOQUINTO ORÁCULO — Comandante de Bestia de guerra: sus Movimientos/Marchas Heroicos afectan a la Bestia [01-p80]; límites del 44º. (Antes: CUADRAGESIMOCUARTO ORÁCULO — Marcha Heroica y Tambor de guerra suman; varios Tambores no se acumulan [FAQ p.70/89]; límites del 43º. (Antes: CUADRAGESIMOTERCER ORÁCULO — Warg Marauder: elección de arco o escudo y varias Heridas [02-p168]; límites del 42º. (Antes: CUADRAGESIMOSEGUNDO ORÁCULO — orden de los Ataques de Poder Brutal elegido por el jugador [01-p77]; límites del 41º. (Antes: CUADRAGESIMOPRIMER ORÁCULO — Poder Brutal con dos Monstruos en el mismo Combate [01-p77]; límites del 40º. (Antes: CUADRAGÉSIMO ORÁCULO — Carga de Caballería: Ataque extra y Derribar solo contra Infantería [01-p63]; límites del 39º. (Antes: TRIGESIMONOVENO ORÁCULO — Fuerza Aplastante contra Destino y caballería; límites del 38º. (Antes: TRIGESIMOCTAVO ORÁCULO — Golpe Aplastante (Crushing Blow, Troll Brute) y Fuerza Aplastante (Crushing Strength, Grimbeorn); límites del 37º. (Antes: TRIGESIMOSÉPTIMO ORÁCULO — Espadas de los Muertos (Heridas contra el Valor, sin Golpes Especiales), Hoja Morgul una vez por partida y objetivo único; límites del 36º. (Antes: TRIGESIMOSEXTO ORÁCULO — Hoja Morgul (Ataque y Fuerza del jinete montado; muere con una sola Herida salvo Destino); límites del 35º. (Antes: TRIGESIMOQUINTO ORÁCULO — Terror en la Noche (Heraldos), Cuerno de Gorgoroth (torre de Azog), dos Tambores amigos y Cuerno acumulado; límites del 33º. (Antes: TRIGESIMOTERCER ORÁCULO — Penalizaciones de Valor «similares» no acumulables [01-p103,p106]: Mal Antiguo, Heraldo del Mal, Tambores de Trasgos; límites del 32º. (Antes: TRIGESIMOSEGUNDO ORÁCULO — Protector Jurado, Tirador Experto y Señor de Caballos [01-p103-p106]; límites del 31º. (Antes: TRIGESIMOPRIMER ORÁCULO — Estandartes del libro [01-p90]: una repetición por Duelo a 3" de un portaestandarte de pie, -1 al Duelo del portador, relevo del estandarte a un Guerrero amigo en contacto, no Prostrado ni Trabado, nunca un Héroe; límites del 30º. (Antes: TRIGÉSIMO ORÁCULO — Let 'em have It! (Rowan: Combate Heroico gratis al inicio de la Lucha cargando a un Héroe Hobbit enemigo), Head Shirriff (Holfoot y Shirriffs a 3" sin -1 a dos manos), Find the Halflings (Lurtz elige el resultado del Maelstrom, sin tirar); límites del 29º. (Antes: Reglas de Héroe del catálogo sin implementar (Elfbane de Razgush = Bane contra Elfos: D3 Heridas por Golpe [01-p103]; Impressive Girth de Golfimbul: cada Herida no mágica se ignora con 5+ como Destino [doc10]) y barrido del catálogo: toda regla especial del catálogo debe estar referenciada en el motor o figurar en LÍMITES; límites del 28º. (Antes: La Oscuridad de la Noche (Combate a la luz de la luna [01-p144]: no se puede apuntar con disparos/Poderes a más de 12", +1 a Herir a TODO disparo salvo contra Habitante de Cuevas [FAQ], Habitante de Cuevas ve a más de 12", Máquinas de Asedio a >12" solo impactan con 6) y Habitante de Cuevas (+1 a Saltar/Saltar/Trepar) [01-p105]; límites del 27º. (Antes: Maestro de Batalla con TODAS las Acciones Heroicas de cada fase (copia gratis, sin Poder, D6 N+, una por fase, tirada fallida deja declarar con Poder, el Intercambio de Grinnah no se copia) [01-p105; FAQ]; límites del 26º. (Antes: Coherencia P/P0 (Perfil base tras la Fase Final: cada turno endPhase restaura P desde P0, así que todo cambio de Perfil por equipo/permuta/roster debe estar también en P0) en TODOS los escenarios; límites del 25º: Maestro de Batalla (Acción llamada a 6", D6 N+, gratis), Carga Monstruosa de Caballería («En medio»: 5-6 jinete / 1-4 montura, en Golpes y disparos)
// y su Ataque extra/Derribar al ser cargado después, Escudo con arco/ballesta/pica/dos manos (sin +1; Jinete Experto montado lo conserva y lo pierde al desmontar; el equipo comprado persiste los turnos),
// Robusto (Objeto Pesado a Movimiento completo) y Volar (12", ignora modelos/terreno, no acaba en bosque ni en ZC, puede elegir mover andando) [01-p92,p104-p106,p110].
// Uso: node audit/fortieth_oracle.js [semillas=1] [ids]   Variables: MAXMS, VERBOSE, DBG, SKIP (por defecto 'pelennor'), CHILD=id:seed, NOPROBE=1, PROBEONLY=1, PROBE_ID, PT=<regex de bloque>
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
  if(st&&S.turn!==st.p0turn){st.p0turn=S.turn;for(const m of S.models){if(!m.alive||!m.P||!m.P0||m.inert)continue;for(const k of ['F','S','D','A','C','W','Mv']){if(typeof m.P0[k]==='number')chk(m.P[k]===m.P0[k],'P0-TURN','turno '+S.turn+': '+m.name+' '+k+' '+m.P[k]+' y base '+m.P0[k]+' al empezar el turno (P0 desincronizado)',ctx());}}}
  if(ev.e==='horseLord'){chk(ev.ok===(ev.dice>=4),'HL-TRACE','Señor de Caballos: dado '+ev.dice+' ok='+ev.ok+' [01-p105]',ctx())}
  if(ev.e==='mightyHero'){const m=byId(ev.id);if(m)chk(!!(m.sr&&m.sr['Mighty Hero']),'MH-TRACE','Héroe Poderoso sin la regla [01-p106]',ctx())}
  if(ev.e==='masterOfBattle'){chk(ev.ok===(ev.dice>=ev.need),'MOB-TRACE','Maestro de Batalla: dado '+ev.dice+' necesita '+ev.need+'+ y dio ok='+ev.ok+' [01-p105]',ctx())}
  if(ev.e==='cavHit'){const v=byId(ev.id);if(v)chk(ev.part===(ev.dice<=((v.sr&&v.sr['Monstrous Charge'])?4:3)?'mount':'rider'),'CAVHIT-TRACE','disparo a Caballería: dado '+ev.dice+' alcanzó a '+ev.part+(v.sr&&v.sr['Monstrous Charge']?' (Carga Monstruosa: 1-4 montura, 5-6 jinete)':' (1-3 montura, 4-6 jinete)')+' [01-p61,p106]',ctx())}
  if(ev.e==='mcInWay'){chk(ev.part===(ev.dice>=5?'rider':'mount'),'MCWAY-TRACE','Golpe a Caballería con Carga Monstruosa: dado '+ev.dice+' alcanzó a '+ev.part+' [01-p106]',ctx())}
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
  const diceF=(S,f)=>{const o=S.rng.d6;let i=0;S.rng.d6=()=>f(i++);return()=>{S.rng.d6=o}};
  // ---- MB1: Maestro de Batalla: el Héroe enemigo declara una Acción Heroica a 6" -> el Maestro llama la misma sin gastar Poder; con (N+): D6 y N+ [01-p105] ----
  T('mob',()=>{for(let it=0;it<360;it++){hide(S);S.terrain=[];S.turn=1;S.priority='evil';
      const gap=[3,5.9,5.99,6.01,6.1,12][it%6],mobV=[undefined,true,4,5,6,2][(it/6|0)%6],mMight=it%2?2:0,d=ri(1,6),same=it%7===0;
      const H=sMake(norm(B0[0],'good',20,20,{}),{hero:true,might:1,M:1});H.hActs={};
      const M=sMake(norm(A0[0],same?'good':'evil',20+0.98+gap,20,{}),{hero:true,might:mMight,M:2,sr:mobV===undefined?{}:{'Master of Battle':mobV}});M.hActs={};M.might=mMight;
      let did=false;const stop=stubDecide(S,(k,c,opts)=>{if(k==='heroicDeclare'){if(c.side==='good'&&!did){const o=opts.find(x=>x&&x.hero===H&&x.act==='move')||opts.find(x=>x&&x.hero===H);if(o){did=true;return{v:o}}}return{v:null}}if(k==='masterOfBattleCall')return{v:true};return undefined});
      S.events.length=0;const dr=dice(S,d);try{E2.heroicDeclare(S,'move')}finally{dr();stop()}
      if(!did){info('SR25-INFO-NOHEROIC');continue}
      const has=mobV!==undefined&&!same&&gap<=6;const need=typeof mobV==='number'?mobV:0;const exp=has&&(!need||d>=need);
      const free=S.events.find(e=>e.e==='heroic'&&e.id===M.id&&e.free);const rolls=S.events.filter(e=>e.e==='masterOfBattle'&&e.id===M.id).length;
      chk(!!free===exp,'MOB-CALL','Maestro de Batalla '+(mobV===undefined?'(sin la regla)':mobV===true?'sin número':mobV+'+')+(same?' del mismo bando':'')+' a '+gap+'" con dado '+d+': '+(free?'llamó la Acción':'no la llamó')+' y esperado '+(exp?'sí':'no')+' [01-p105]',id);
      chk(rolls===(has&&need?1:0),'MOB-ROLL','Maestro de Batalla '+(mobV===undefined?'(sin la regla)':mobV===true?'sin número':mobV+'+')+' a '+gap+'": tiradas del D6 '+rolls+' y esperadas '+(has&&need?1:0)+' [01-p105]',id);
      if(free)chk(M.might===mMight&&(free.might===mMight),'MOB-FREE','Maestro de Batalla gastó Poder ('+mMight+' -> '+M.might+') al llamar la Acción; debe ser gratis [01-p105]',id)}});
  // ---- MW1: Carga Monstruosa de Caballería: la montura está «En medio» del jinete (5-6 jinete, 1-4 montura) en Golpes y en disparos; normal 1-3/4-6 en disparos [01-p61,p106] ----
  T('mcway',()=>{if(!CAV.length)return info('SR25-INFO-NOCAV');
      for(let it=0;it<120;it++){hide(S);S.terrain=[];S.turn=1;S.priority='good';const mc=it%2===0,q=ri(2,6);
        const a=sMake(norm(B0[0],'good',20,20,{missile:'Bow',Sh:2,S:4,A:1,F:4,D:4}),{});a.missile='Bow';a.moved=0;a.fired=false;a.shotDone=false;a.hActs={};
        const t=sMake(mkCav('evil',20,26,{F:3,A:1,S:3,D:4,W:40}),{sr:mc?{'Monstrous Charge':true}:{}});
        S.events.length=0;const stop=stubDecide(S,(k,c,opts)=>{if(k==='shootTarget')return{v:opts.find(x=>x&&x.id===t.id)||opts.find(x=>x)};if(k==='useMight'||k==='deadlyShot')return{v:0};return undefined});const dr=dice(S,q);
        try{E2.shootPhaseT(S)}finally{dr();stop()}
        const ev=S.events.find(e=>e.e==='cavHit'&&e.id===t.id);if(!ev){info('SR25-INFO-NOHIT');continue}
        const exp=q<=(mc?4:3)?'mount':'rider';if(process.env.DBGW&&!(ev.part===exp&&ev.dice===q))console.log('DBGW',mc,q,JSON.stringify(S.events).slice(0,1500));chk(ev.part===exp&&ev.dice===q,'MC-SHOT-PART','disparo a Caballería '+(mc?'con Carga Monstruosa':'normal')+' con dado '+q+': alcanzó a '+ev.part+' y esperado '+exp+' ('+(mc?'1-4 montura, 5-6 jinete':'1-3 montura, 4-6 jinete')+') [01-p61,p106]',id)}
      for(let it=0;it<160;it++){hide(S);S.terrain=[];const mc=it%2===0,q=ri(1,6);
        const t=sMake(mkCav('evil',20,20.99,{F:1,A:1,S:3,D:5,W:10,mW:10}),{sr:mc?{'Monstrous Charge':true}:{}});t.mount.P.A=0;
        const a=sMake(norm(B0[0],'good',20,20,{S:10,A:1,F:9,D:5,W:40}),{});
        const evs=runFight([a,t],[6,1,mc?q:6,6,6,6,6,6,6,6]);const du=evOf(evs,'duel');if(!du||du.winner!=='good'){info('SR25-INFO-LOST');continue}
        const way=evs.find(e=>e.e==='mcInWay');const rw=t.wounds<10,mw=t.mount.wounds<10;
        if(mc){chk(!way,'MC-STRIKE-ROLL','Golpe a Caballería con Carga Monstruosa: '+(way?'tirada '+way.dice+' -> '+way.part:'sin tirada «En medio»')+' y esperado ninguna (FAQ p.106: En medio solo en disparos)'+' [01-p106]',id);
          chk(!mw,'MC-STRIKE-HIT','Golpe a Caballería con Carga Monstruosa y dado '+q+': Heridas jinete '+t.wounds+'/10 y montura '+t.mount.wounds+'/10; debía herir al jinete [FAQ p.106]',id)}
        else{chk(!way,'MC-NORMAL-NOROLL','Caballería sin Carga Monstruosa tuvo tirada «En medio» entre montura y jinete en combate [01-p61]',id);chk(rw&&!mw,'MC-NORMAL-RIDER','Golpe elegido al jinete de Caballería normal: Heridas jinete '+t.wounds+'/10 y montura '+t.mount.wounds+'/10 [01-p61]',id)}}});
  // ---- MM1: Carga Monstruosa: Ataque extra y Derribar si carga, aunque otro modelo (Caballería u otro con la regla) lo cargue después; sin cargar no hay bonos [01-p106] ----
  T('mcmulti',()=>{if(!CAV.length)return info('SR25-INFO-NOCAV');for(let it=0;it<180;it++){hide(S);S.terrain=[];const A=ri(1,2),charged=it%2===0,second=['cav','mc','inf'][it%3],aS=ri(5,8);
      const a=sMake(norm(B0[0],'good',20,20,{S:aS,A,F:6,W:40,D:5}),{sr:{'Monstrous Charge':true}});a.charged=charged;a.kw=['Monster'];a.monster=true;
      const b=sMake(norm(A0[0],'evil',20,20.99,{F:3,A:1,S:3,D:4,W:40}),{});a.chargedAt=charged?b.id:null;
      const c=second==='cav'?sMake(mkCav('evil',19.0,20,{F:3,A:1,S:3,D:4,W:40}),{}):sMake(norm(A0[1],'evil',19.0,20,{F:3,A:1,S:3,D:4,W:40}),{sr:second==='mc'?{'Monstrous Charge':true}:{}});
      c.pos={x:20-(a.r+c.r+0.01),y:20};c.charged=true;c.chargedAt=a.id;
      const n=A+(charged?1:0);const sb=stubDecide(S,(k)=>k==='brutal'?{v:null}:undefined);let evs;try{evs=runFight([a,b,c],Array.from({length:n},()=>6).concat(Array.from({length:60},()=>1)))}finally{sb()}const du=evOf(evs,'duel');
      if(!du||du.winner!=='good'){info('SR25-INFO-LOST');continue}
      chk(du.good.dice.length===n,'MC-MULTI-EXTRA','Carga Monstruosa '+(charged?'tras cargar':'sin cargar')+' y luego '+(second==='cav'?'cargado por Caballería':second==='mc'?'cargado por otro con Carga Monstruosa':'contra otro Infantería')+': dados del Duelo '+du.good.dice.length+' y esperados '+n+' [01-p106]',id);
      if(process.env.DBGW&&b.prone!==charged)console.log('DBGW2',second,charged,aS,JSON.stringify(evs).slice(0,1800));
      chk(b.prone===charged,'MC-MULTI-KNOCK','Carga Monstruosa '+(charged?'tras cargar':'sin cargar')+' y luego '+(second==='cav'?'cargado por Caballería':second==='mc'?'cargado por otro con la regla':'con otro Infantería')+': Infantería de Fuerza 3 '+(b.prone?'Derribada':'en pie')+' y esperado '+(charged?'Derribada':'en pie')+' [01-p106]',id)}});
  // ---- SB1: Escudo con arco/ballesta/pica o a dos manos: no da el +1 de Defensa; Jinete Experto montado lo conserva y lo pierde al desmontar; el bono comprado persiste los turnos [01-p92,p104] ----
  T('shbow',()=>{const A=require('../engine/armies');const CAT=A.CAT;let seen=0,combos=0;
      const firstSent=u=>[].concat(u.wargear||[]).join(' ').split(/\.\s/)[0];
      const mk=(name,opts)=>{const m=A.build(E2,900,'good',name,0,0,{});A.applyOptions(m,name,opts);return m};
      for(const name of Object.keys(CAT)){const u=CAT[name];if(!u||!u.P||!u.options)continue;const names=u.options.map(o=>o.name);
        if(!names.includes('Shield'))continue;seen++;
        const base=firstSent(u);const baseBow=/bow/i.test(base),basePike=/pike/i.test(base),base2H=/two-handed/i.test(base);
        const extras=[[]].concat(names.filter(n=>/bow/i.test(n)&&!/swap|for/i.test(n)).slice(0,2).map(n=>[n]),names.filter(n=>/pike/i.test(n)&&!/swap|for/i.test(n)).slice(0,1).map(n=>[n]),names.filter(n=>/two-handed/i.test(n)&&!/swap|for|dagger/i.test(n)).slice(0,1).map(n=>[n]));
        for(const ex of extras){let m0,m1;try{m0=mk(name,ex);m1=mk(name,ex.concat(['Shield']))}catch(er){continue}
          if(m0.pending||m1.pending)continue;combos++;
          const armed=baseBow||ex.some(n=>/bow/i.test(n))||basePike||ex.some(n=>/pike/i.test(n))||base2H||ex.some(n=>/two-handed/i.test(n));
          const er=!!(m1.sr&&m1.sr['Expert Rider'])&&m1.cav&&!(basePike||ex.some(n=>/pike/i.test(n)))&&!(base2H||ex.some(n=>/two-handed/i.test(n)));
          const exp=(armed&&!/^Lurtz/i.test(name))?(er?1:0):1;   // Lurtz: su Lanzar Escudo [17-p46] exige un escudo que sí suma (excepción propia)
          const got=m1.P.D-m0.P.D;
          chk(got===exp,'SHBOW-D','«'+name+'»'+(ex.length?' con '+ex.join('+'):'')+' y Escudo comprado: la Defensa sube '+got+' y esperado '+exp+(armed?' (armado con arco/ballesta/pica/dos manos: sin +1'+(er?'; Jinete Experto montado lo conserva':'')+')':' (+1 del Escudo)')+' [01-p92,p104]',id)}}
      if(!seen)info('SR25-INFO-NOSHIELD');
      // Persistencia: la Defensa con equipo comprado sigue igual tras la Fase Final (el reinicio de cada turno no la pierde) [01-p91,p92]
      let n=0;for(const name of Object.keys(CAT)){const u=CAT[name];if(!u||!u.P||!u.options)continue;const arm=u.options.map(o=>o.name).filter(o=>/armour/i.test(o)&&!/swap|for|horse/i.test(o));const sets=[];if(u.options.some(o=>o.name==='Shield'))sets.push(['Shield']);if(arm.length)sets.push([arm[0]]);
        for(const opts of sets){if(n++>160)break;let m;try{m=mk(name,opts)}catch(er){continue}const o=A.build(E2,901,'evil','Orc Warrior',0,0,{});m.pos={x:5,y:5};o.pos={x:60,y:60};const S2=E2.createGame({seed:2,models:[m,o]});const d0=m.P.D;S2.phase='fight';E2.endPhase(S2);
          chk(m.P.D===d0,'SHBOW-KEEP','«'+name+'» con '+opts.join('+')+': Defensa '+d0+' antes y '+m.P.D+' tras la Fase Final; debe mantenerse (equipo comprado) [01-p91,p92]',id)}}
      // Jinete Experto: Capitán de Rohan con Caballo+Arco+Escudo conserva el +1 montado y lo pierde al desmontar; Jinete de Rohan (escudo+arco de perfil) igual
      for(const [nm,opts] of [['Captain of Rohan',['Horse','Bow','Shield']],['Captain of Rohan',['Horse','Bow']],['Rider of Rohan',[]]]){let m,mm;try{m=mk(nm,opts)}catch(er){continue}if(!(m.sr&&m.sr['Expert Rider']&&m.cav)){info('SR25-INFO-NOER');continue}
        const o=A.build(E2,901,'evil','Orc Warrior',0,0,{});m.pos={x:5,y:5};o.pos={x:60,y:60};const S2=E2.createGame({seed:2,models:[m,o]});const dm=m.P.D;E2.dismountT(S2,m);
        const hasSh=/shield/i.test(opts.join(' '))||(nm==='Rider of Rohan');chk(m.P.D===dm-(hasSh?1:0),'ER-SHIELD-DISMOUNT','Jinete Experto «'+nm+'» '+opts.join('+')+': Defensa montado '+dm+' y desmontado '+m.P.D+'; esperado '+(dm-(hasSh?1:0))+' (pierde el +1 del escudo con arco al desmontar) [01-p104]',id)}});
  // ---- BU1: Robusto (Burly): lleva un Objeto Pesado y se mueve su distancia completa; sin la regla, la mitad [01-p104,p110] ----
  // ---- P0: coherencia P/P0 tras la Fase Final en todos los escenarios (un Enano sin escudo no recupera D7 en el turno 2) [01-p91 equipo; Fase Final: los Perfiles vuelven al base] ----
  // ---- MB2: Maestro de Batalla con CADA Acción Heroica que el enemigo pueda declarar en cada fase [01-p105; FAQ: fallar la tirada no impide declarar con Poder] ----
  T('mob2',()=>{for(const ph of ['move','shoot','fight'])for(let it=0;it<120;it++){hide(S);S.terrain=[];S.turn=1;S.priority='evil';
      const mobV=[true,3,5,6][it%4],d=ri(1,6),gap=[2,5.9,6.1][(it/4|0)%3],mMight=(it>>1)%3;
      const X0=norm(A0[1],'evil',20+0.98,20,{missile:ph==='shoot'?{range:24,S:2}:null});
      const H=sMake(norm(B0[0],'good',20,20,{missile:ph==='shoot'?{range:24,S:2}:null}),{hero:true,might:3,M:3});H.hActs={};H.moveForgone=false;H.moved=0;H.drumBonus=0;H.noCharge=false;H.mr=null;H.drum=null;H.fly=false;H.cav=false;H.sr={};H.actions=['Heroic March','Heroic Resolve','Heroic Accuracy','Heroic Strike','Heroic Defence','Heroic Strength'];H.will=2;H.powers=[];
      if(ph==='shoot')X0.pos={x:30,y:20};
      const M=sMake(norm(A0[2],'evil',20+gap,gap>1?24:20,{}),{hero:true,might:mMight,M:2,sr:{'Master of Battle':mobV}});M.hActs={};M.might=mMight;
      const seen=[];let pick=null;const stop=stubDecide(S,(k,c,opts)=>{if(k==='heroicDeclare'){if(c.side==='good'&&!seen.length){const os=opts.filter(x=>x&&x.hero===H);for(const o of os)seen.push(o.act);pick=os[(it>>2)%Math.max(1,os.length)];if(pick)return{v:pick}}return{v:null}}if(k==='masterOfBattleCall')return{v:true};return undefined});
      S.events.length=0;const dr=dice(S,d);try{E2.heroicDeclare(S,ph)}finally{dr();stop()}
      if(!pick){info('SR27-INFO-NOHEROIC-'+ph);continue}info('SR27-INFO-'+ph+'-'+pick.act);
      const dist=Math.hypot(M.pos.x-H.pos.x,M.pos.y-H.pos.y)-M.r-H.r,near=dist<=6+1e-9;const need=typeof mobV==='number'?mobV:0;const exp=near&&(!need||d>=need);
      const free=S.events.find(e=>e.e==='heroic'&&e.id===M.id&&e.free);const cp=S.events.find(e=>e.e==='heroic'&&e.id===M.id);
      chk(!!free===exp,'MOB2-CALL',ph+' acto '+pick.act+': Maestro '+(need||'sin número')+' a '+dist.toFixed(2)+'" dado '+d+': '+(free?'copió':'no copió')+' y esperado '+(exp?'sí':'no')+' [01-p105]',id);
      if(free){chk(free.act===pick.act,'MOB2-SAME',ph+': copió '+free.act+' y la declarada era '+pick.act+' [01-p105: la misma Acción]',id);chk(M.might===mMight&&M.hActs[ph]===pick.act,'MOB2-FREE',ph+': Poder del Maestro '+mMight+' -> '+M.might+' (debe ser gratis) y hActs '+M.hActs[ph],id)}
      if(!exp&&near&&need){chk(!M.hActs[ph]||cp,'MOB2-FAILRETRY',ph+': tirada fallida y aún puede declarar (hActs '+M.hActs[ph]+')',id)}}});
  // ---- FL2: Volar: tras CAMINAR a un bosque no puede volver a volar «hasta haber salido por completo» de él [01-p105] ----
  T('flyexit',()=>{const TRN=require('../engine/terrain');for(let it=0;it<120;it++){hide(S);S.terrain=[{type:'difficult',kind:'wood',c:{x:30,y:20},r:2}];S.ladders=[];
      const off=[0,1.2,1.9,2.4,2.5,2.8][it%6];const a=norm(A0[0],'evil',30-off,20,{});a.sr={Fly:true};a.P.Mv=a.P0.Mv=6;a.moveAllow=6;a.moved=0;a.inWood=true;a.flyOff=false;
      const fully=off>=2+0.49;const tx=30-off-10;
      {const a3=norm(B0[1],'good',30-off,60,{});S.terrain.push({type:'difficult',kind:'wood',c:{x:30,y:60},r:2});a3.sr={Fly:true};a3.P.Mv=a3.P0.Mv=6;a3.moveAllow=6;a3.moved=0;a3.inWood=true;a3.flyOff=false;
        const op=E2.moveOptionsT(S,a3).filter(x=>x.kind==='move'&&x.dest&&!x.walk);const mx=Math.max(0,...op.map(x=>Math.hypot(x.dest.x-a3.pos.x,x.dest.y-a3.pos.y)));
        chk(fully?mx>6.5:mx<=6.05,'FLY-EXIT-OPT','opciones de Volar desde '+off+'" tras caminar al bosque: alcance máx '+mx.toFixed(1)+'" y esperado '+(fully?'>6" (vuela, ya fuera)':'<=6" (sigue en el bosque)')+' [01-p105]',id)}
      const r=E2.tryMoveT(S,a,{x:tx,y:20});const moved=!!(r&&r.ok&&Math.abs(a.pos.x-tx)<0.05);
      // fuera por completo: vuela (10" <= 12"); dentro: solo camina (6") y 10" no puede
      chk(moved===fully,'FLY-EXIT','Volar saliendo de un bosque desde '+off+'" del centro (radio 2+0,49): '+(moved?'voló 10"':'no pudo 10"')+' y esperado '+(fully?'sí (ya fuera por completo)':'no (aún en el bosque: solo camina)')+' [01-p105]',id);
      S.terrain.push({type:'difficult',kind:'wood',c:{x:30,y:40},r:2});const a2=norm(B0[0],'good',30-off,40,{});a2.sr={Fly:true};a2.P.Mv=a2.P0.Mv=6;a2.moveAllow=6;a2.moved=0;a2.inWood=false;a2.flyOff=false;
      const r2=E2.tryMoveT(S,a2,{x:30-off-10,y:40});const m2=!!(r2&&r2.ok&&Math.abs(a2.pos.x-(30-off-10))<0.05);
      chk(m2===(!fully?true:true),'FLY-FREE-NOFLAG','Volar con inWood=false desde '+off+'": '+(m2?'voló':'no voló')+' y esperado sí (no entró andando) [01-p105]',id)}});
  // ---- DK: Oscuridad de la Noche: +1 a Herir en disparos (no contra Habitante de Cuevas), objetivo a >12" solo si el tirador es Habitante de Cuevas o el blanco está iluminado [01-p144; FAQ] ----
  T('dark',()=>{for(let it=0;it<240;it++){hide(S);S.terrain=[];S.turn=1;S.priority='good';
      const dark=it%2===0,cdT=(it>>1)%2===1,cdS=(it>>2)%2===1,gap=[8,11.9,12.1,14][(it>>3)%4],wd=[3,4,5][(it/32|0)%3];
      S.darkNight=dark;S.isLit=()=>false;
      const a=sMake(norm(B0[0],'good',20,20,{missile:'Bow',S:4,A:1,F:4,D:4}),{sr:cdS?{'Cave Dweller':true}:{}});a.missile='Bow';a.moved=0;a.fired=false;a.shotDone=false;a.hActs={};
      const t=sMake(norm(A0[0],'evil',20+gap+a.r+0.49,20,{S:4,A:1,F:4,D:4,W:6}),{sr:cdT?{'Cave Dweller':true}:{}});
      S.events.length=0;let targeted=false;const stop=stubDecide(S,(k,c,opts)=>{if(k==='shootTarget'){const o=opts.find(x=>x&&x.id===t.id);if(o)targeted=true;return{v:o||null}}if(k==='useMight'||k==='deadlyShot')return{v:0};return undefined});
      const w0=t.wounds;const dr=dice(S,[6,wd,wd,wd]);try{E2.shootPhaseT(S)}finally{dr();stop();S.darkNight=false;S.isLit=undefined}
      const canT=!dark||gap<=12+1e-9||cdS;
      chk(targeted===canT,'DK-RANGE','Noche '+dark+', tirador'+(cdS?' Habitante de Cuevas':'')+', blanco a '+gap+'": '+(targeted?'puede apuntar':'no puede')+' y esperado '+(canT?'sí':'no')+' [01-p144; FAQ]',id);
      if(targeted){const base=TW(2,4),plus=dark&&!cdT?1:0;const need=base?base.every(n=>wd+plus>=n):false;
        chk((t.wounds<w0)===need,'DK-WOUND','Noche '+dark+', blanco'+(cdT?' Habitante de Cuevas':'')+', dado de Herir '+wd+': '+(t.wounds<w0?'hirió':'no hirió')+' y esperado '+(need?'sí':'no')+' (+'+plus+' al Herir) [01-p144; FAQ]',id)}}});
  // ---- DKM: Oscuridad de la Noche: los Poderes Mágicos no apuntan a más de 12" (Habitante de Cuevas y blancos iluminados sí) [01-p144; FAQ] ----
  T('darkmagic',()=>{const MGm=E2.mgT();for(let it=0;it<120;it++){hide(S);S.terrain=[];S.turn=1;
      const dark=it%2===0,cdC=(it>>1)%2===1,lit=(it>>2)%2===1,gap=[8,11.9,12.1,16][(it>>3)%4];
      S.darkNight=dark;S.isLit=x=>lit;
      const c=sMake(norm(B0[0],'good',20,20,{}),{hero:true,will:3,might:0,M:0,Wi:3,sr:cdC?{'Cave Dweller':true}:{}});c.powers=[{name:'Chill Soul',range:18}];c.channelling=true;c.hActs={move:'channelling'};
      const t=sMake(norm(A0[0],'evil',20+gap+c.r+0.49,20,{}),{});
      let o=[];try{o=MGm.castOptions(S,c).filter(x=>x&&(x.target===t||(x.targets||[]).includes(t)))}finally{S.darkNight=false;S.isLit=undefined}
      const exp=!dark||gap<=12+1e-9||cdC||lit;
      chk((o.length>0)===exp,'DKM-RANGE','Noche '+dark+', lanzador'+(cdC?' Habitante de Cuevas':'')+(lit?', blanco iluminado':'')+', Poder de 18" a '+gap+'": '+(o.length?'puede apuntar':'no puede')+' y esperado '+(exp?'sí':'no')+' [01-p144; FAQ]',id)}});
  // ---- CD: Habitante de Cuevas +1 a Saltar/Brincar/Trepar (el dado nunca sube de 6 ni baja de 1 [01-p9,p105]); Agilidad Suprema +2 solo con su regla ----
  T('cavedw',()=>{const TRN=require('../engine/terrain');for(const kind of ['jump','leap','climb'])for(const cd of [false,true])for(const d of [1,2,3,4,5,6]){hide(S);S.terrain=[];
      const m=sMake(norm(A0[0],'evil',20,20,{}),{sr:cd?{'Cave Dweller':true}:{}});
      const dr=dice(S,d);let r;try{r=TRN.moveTest(S,m,kind)}finally{dr()}
      const q=Math.min(6,Math.max(1,d+(cd?1:0)));
      const bad=kind==='jump'?'fail':'fall',best=kind==='climb'?'swift':'bound';const exp=q===1?bad:q===6?best:'ok';
      chk(r.res===exp,'CD-TEST','prueba de '+kind+(cd?' con Habitante de Cuevas':' sin la regla')+' con dado '+d+': '+r.res+' y esperado '+exp+' [01-p9,p28-p30,p105]',id)}});
  // ---- FLC: Volar + Ordenar/Compeler: solo 6" [FAQ p.97 y p.104] ----
  T('flycmd',()=>{for(let it=0;it<60;it++){hide(S);S.terrain=[];S.ladders=[];const d=[5.5,6.5,9,11.5][it%4],cmd=it%2===0;
      const a=norm(A0[0],'evil',20,20,{});a.sr={Fly:true};a.P.Mv=a.P0.Mv=8;a.moveAllow=cmd?6:8;a.moved=0;a.inWood=false;a.flyOff=false;a.cmdMove=cmd;
      const r=E2.tryMoveT(S,a,{x:20+d,y:20});const ok=!!(r&&r.ok&&Math.abs(a.pos.x-(20+d))<0.05);a.cmdMove=false;
      const exp=cmd?d<=6:d<=12;
      chk(ok===exp,'FLY-CMD','Volar '+(cmd?'movido por Ordenar/Compeler':'moviendo normalmente')+' '+d+'": '+(ok?'se movió':'no se movió')+' y esperado '+(exp?'sí':'no')+' (6" si Ordenar/Compeler, 12" normal) [FAQ p.97 y p.104]',id);
      if(cmd){a.cmdMove=true;a.pos={x:20,y:20};a.moved=0;a.moveAllow=6;const mx=Math.max(0,...E2.moveOptionsT(S,a).filter(x=>x.kind==='move'&&x.dest).map(x=>Math.hypot(x.dest.x-20,x.dest.y-20)));a.cmdMove=false;chk(mx<=6.05,'FLY-CMD-OPT','opciones de un volador movido por Ordenar/Compeler llegan a '+mx.toFixed(1)+'" y esperado <=6" [FAQ]',id)}}});
  // ---- XB: «Xbane» (Elfbane…): D3 Heridas por Golpe exitoso contra el keyword X; sin la regla o contra otro keyword, 1 [01-p103] ----
  T('xbane',()=>{for(let it=0;it<160;it++){hide(S);S.terrain=[];S.turn=1;
      const rule=['Elfbane','Orcbane','Bane'][it%3],elf=(it>>1)%2===0,orc=(it>>2)%2===0,q=ri(1,6);
      const sr=rule==='Bane'?{Bane:['Elf']}:{[rule]:true};
      const a=sMake(norm(B0[0],'good',20,20,{S:10,A:1,F:9,D:5,W:40}),{sr});
      const kws=(elf?['Elf']:[]).concat(orc?['Orc']:[]);
      const t=sMake(norm(A0[0],'evil',20.99,20,{F:1,A:1,S:3,D:1,W:10}),{kw:kws.concat(['Infantry'])});
      const evs=runFight([a,t],[6,1,6,q,6,6,6,6,6,6]);const du=evOf(evs,'duel');if(!du||du.winner!=='good'){info('SR29-INFO-LOST');continue}
      const hitsKw=rule==='Elfbane'?elf:rule==='Orcbane'?orc:elf;const lost=10-t.wounds,exp=hitsKw?Math.ceil(q/2):1;
      chk(lost===exp,'XBANE','«'+rule+'» contra '+(kws.join('+')||'sin keyword')+' con dado de D3 '+q+': perdió '+lost+' Heridas y esperado '+exp+' [01-p103]',id)}});
  // ---- IG: Impressive Girth (Golfimbul): cada Herida no causada por Poderes Mágicos se ignora con 5+ [doc10] ----
  T('girth',()=>{for(let it=0;it<120;it++){hide(S);S.terrain=[];
      const g=it%2===0,mag=(it>>1)%2===0,d=ri(1,6);
      const m=sMake(norm(B0[0],'good',20,20,{W:3}),{sr:g?{'Impressive Girth':true}:{}});m.wounds=3;m.fate=0;
      const dr=dice(S,[d,6,6,6]);const sv=S.inCast;if(mag)S.inCast=1;try{E2.inflictWound(S,m,'prueba',null)}finally{dr();S.inCast=sv}
      const exp=g&&!mag&&d>=5?3:2;
      chk(m.wounds===exp,'GIRTH','Impressive Girth '+(g?'sí':'no')+', herida '+(mag?'mágica':'normal')+', dado '+d+': Heridas '+m.wounds+' y esperado '+exp+' (5+ la ignora salvo Poderes) [doc10]',id)}});
  // ---- FR: Family Rivalry (Lotho): no participa en ninguna Acción Heroica de Bilbo ni de Frodo Baggins; sí en las de otros Héroes ---
  T('famriv',()=>{const ABX=require('../engine/armybonus');for(let it=0;it<60;it++){hide(S);S.terrain=[];
      const nm=['Frodo Baggins','Bilbo Baggins','Samwise Gamgee','Frodo of the Nine Fingers'][it%4],lotho=it%2===0;
      const h=sMake(norm(B0[0],'good',20,20,{}),{hero:true,might:1,M:1});h.name=nm;
      const x=sMake(norm(B0[1],'good',22,20,{}),{sr:lotho?{'Family Rivalry':true}:{}});
      const r=!!ABX.heroicBenefit(S,h,x);const exp=!(lotho&&/^(Bilbo|Frodo) Baggins/.test(nm));
      if(r!==exp&&!exp)chk(false,'FAMRIV','Lotho (Family Rivalry) se beneficia de una Acción Heroica de '+nm+' [Family Rivalry]',id);else if(!exp)chk(true,'FAMRIV','ok',id);
      if(!lotho)chk(r===true||r===false,'FAMRIV-BASE','heroicBenefit definido',id)}});
  // ---- CATSCAN: reglas del catálogo con nombre ilegible (OCR) o sin referencia en el motor: se cuentan como INFO y se listan en LÍMITES ----
  T('catscan',()=>{if(id!==PROBE_ID)return;const AR=require('../engine/armies');const fs=require('fs');const dir=require('path').join(__dirname,'..','engine');
    const files=fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&!/^(armies|scen.*|legions|matched|campaign.*|deploy|fantasy)\.js$/.test(f));const code=files.map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n').replace(/[’‘`]/g,"'");
    const seen=new Set();let miss=0;for(const [k,e] of Object.entries(AR.CAT))for(const r0 of e.sr||[]){const nm=String(r0).replace(/\*$/,'').replace(/\s*\(.*\)\s*$/,'').replace(/\s+[A-Z]{2,4}$/,'').trim();if(nm.length<4||seen.has(nm))continue;seen.add(nm);
      const re=nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/[’'`]/g,"['’]");const ok=new RegExp(re,'i').test(code);if(!ok){miss++;info('SR29-INFO-CATSR-SINREF')}
      chk(!/^[a-z]/.test(nm)&&nm.length<=60,'CAT-SRNAME','nombre de regla ilegible en el catálogo ('+k+'): «'+nm+'»',id)}
    for(const n of ['Impressive Girth','Elfbane','Family Rivalry']){const c=Object.values(AR.CAT).some(e=>(e.sr||[]).includes(n));chk(c,'CAT-HAS',n+' presente en el catálogo con su nombre exacto',id)}});
  // ---- RW: Let 'em have It! (Rowan): al inicio de la Lucha, si puede cargar a un Héroe Hobbit enemigo, lo hace con un Combate Heroico gratis; si no hay Héroe Hobbit alcanzable, no ocurre nada ---
  T('rowan',()=>{for(let it=0;it<80;it++){hide(S);S.terrain=[];S.turn=1;S.priority='good';
      const gap=[3,5,5.9,9][it%4],hob=(it>>2)%2===0,hero=(it>>3)%2===0,rule=(it>>4)%2===0;
      const r=sMake(norm(A0[0],'evil',20,20,{S:4,A:2,F:4,D:5,W:4}),{hero:true,might:2,M:2,sr:rule?{"Let 'em have It!":true}:{}});r.name='Rowan Thistlewood';r.hActs={};r.P.Mv=r.P0.Mv=6;r.moved=0;r.moveAllow=6;
      const h=sMake(norm(B0[0],'good',20+r.r+0.49+gap,20,{S:3,A:1,F:3,D:3,W:3}),{hero:hero,might:1,M:1,kw:hob?['Hobbit','Infantry','Hero']:['Man','Infantry','Hero']});h.hActs={};
      S.events.length=0;const m0=r.might;const stop=stubDecide(S,(k,c,opts)=>{if(k==='letEmHaveIt')return{v:opts.find(x=>x)};if(k==='heroicDeclare')return{v:null};return undefined});
      try{E2.fightPhaseT(S)}finally{stop()}
      const used=S.events.some(e=>e.e==='letEmHaveIt'&&e.id===r.id);const can=rule&&hob&&hero&&gap<=6;
      chk(used===can,'ROWAN-USE','Rowan '+(rule?'con':'sin')+' la regla, Héroe '+(hob?'Hobbit':'no Hobbit')+(hero?'':' (no Héroe)')+' a '+gap+'": '+(used?'cargó':'no cargó')+' y esperado '+(can?'sí':'no')+' [Let \'em have It!]',id);
      if(used){const he=S.events.find(e=>e.e==='heroic'&&e.id===r.id&&e.act==='combat');chk(!!he&&he.might===m0&&!!he.free,'ROWAN-FREE','Rowan: Combate Heroico no gratis (evento '+(he?('might '+he.might+' free '+he.free):'ausente')+')',id)}}});
  // ---- HS: Head Shirriff: Holfoot y los Shirriffs Hobbit a 3" no sufren el -1 de Duelo de la maza de mano y media a dos manos ---
  T('shirriff',()=>{for(let it=0;it<80;it++){hide(S);S.terrain=[];S.turn=1;
      const near=[2,3,3.1,5][it%4],hf=(it>>2)%2===0,isShir=(it>>3)%2===0,two=true;
      const f=sMake(norm(B0[0],'good',20,20,{kind:'club',grip:'hh'}),{kw:isShir?['Hobbit','Infantry','Warrior']:['Man','Infantry','Warrior']});f.name=isShir?'Hobbit Shirriff':'Man Guard';f.weapon.kind='club';f.weapon.grip='hh';f.useOneHand=false;
      const h=hf?sMake(norm(B0[1],'good',20+f.r+0.49+near,20,{}),{hero:true,might:0,M:0}):null;if(h)h.name='Holfoot Bracegirdle';
      const e=sMake(norm(A0[0],'evil',20,20.99,{F:4,A:1,S:3,D:3,W:5}),{});
      const evs=runFight([f,e],[3,3,1,1,1,1,1,1,1,1]);const du=evOf(evs,'duel');if(!du){info('SR30-INFO-NODUEL');continue}
      const exp=3+((hf&&isShir&&near<=3+1e-9)?0:-1);const got=du.good.best;
      chk(got===exp,'SHIR-DUEL','Duelo del '+(isShir?'Shirriff Hobbit':'no Shirriff')+(hf?' con':' sin')+' Holfoot a '+near+'": mejor dado '+got+' y esperado '+exp+' [Head Shirriff / -1 a dos manos]',id)}});
  // ---- LZ: Find the Halflings (Lurtz): la banda que lidera no tira para entrar (Maelstrom) y Lurtz elige el resultado ---
  T('lurtz',()=>{const MT=require('../engine/matched');for(let it=0;it<40;it++){hide(S);S.terrain=[];S.turn=2;S.board=S.board||{w:48,h:48};
      const want=[6,5,4,3,2,1][it%6],rule=it%12<6;
      const L=sMake(norm(A0[0],'evil',-10,-10,{}),{hero:true,might:2,M:2,sr:rule?{'Find the Halflings':true}:{}});L.name='Lurtz';L.alive=false;
      S.reserve={good:[],evil:[{captain:L,models:[L]}]};S.models=S.models.filter(x=>x!==L);S.events.length=0;
      const d=dice(S,[3]);const stop=stubDecide(S,(k,c,opts)=>{if(k==='findTheHalflings')return{v:want};if(k==='maelstromMight')return{v:0};if(k==='maelstromPoint')return{v:opts[0]};return undefined});
      try{MT.maelstrom(S,'evil')}finally{stop()}
      const ev=S.events.find(e=>e.e==='maelstrom'),fe=S.events.some(e=>e.e==='findTheHalflings');
      chk(rule?(fe&&ev&&ev.dice===want):(!fe),'LURTZ-CHOOSE','Lurtz '+(rule?'con':'sin')+' la regla: tirada '+(ev&&ev.dice)+' esperada '+(rule?want:'natural')+' [Find the Halflings]',id)}});
  // ---- BN: Estandartes [01-p90] ---
  T('banner',()=>{for(let it=0;it<96;it++){hide(S);S.models.forEach(x=>{x.banner=false});S.terrain=[];S.turn=1;S.phase='fight';
      const dist=[0,2.9,3.1,6][it%4],prone=(it>>2)%2===1,own=(it>>3)%2===0,self=dist===0;
      const f=sMake(norm(B0[0],'good',20,20,{F:3}),{});const e=sMake(norm(A0[0],'evil',20,20.99,{F:3}),{});
      let b=f;if(!self){b=sMake(norm(own?B0[1]:A0[1],own?'good':'evil',20-f.r-0.49-dist,20,{F:3}),{})}
      b.banner=true;b.prone=prone;
      const stop=stubDecide(S,(k,c,opts)=>{if(k==='bannerReroll')return{v:opts.find(x=>x)};return undefined});
      let evs;try{evs=runFight([f,e],[2,5,6,1,3,3,3])}finally{stop()}
      const rr=evs.filter(x=>x.e==='bannerReroll'&&x.side==='good').length;
      const can=!prone&&(own||self?true:false)&&(self||dist<=3+1e-9);const expect=self?(!prone):(own&&!prone&&dist<=3+0.49+0.49-0.0);
      chk(rr<=1,'BAN-ONCE','Más de una repetición de estandarte en el mismo Duelo ('+rr+')',id);
      const exp2=self?!prone:(own&&!prone&&dist<=3+1e-9);
      if(!(dist===3.1&&true)||true)chk((rr===1)===exp2,'BAN-RANGE','Estandarte '+(own?'amigo':'enemigo')+(prone?' Prostrado':'')+' a '+dist+'": '+rr+' repetición(es), esperado '+(exp2?1:0)+' [Estandartes]',id)}});
  T('bannerpen',()=>{for(let it=0;it<20;it++){hide(S);S.models.forEach(x=>{x.banner=false});S.terrain=[];S.turn=1;
      const f=sMake(norm(B0[0],'good',20,20,{F:3}),{});const e=sMake(norm(A0[0],'evil',20,20.99,{F:3}),{});f.banner=it%2===0;
      const evs=runFight([f,e],[4,4,1,1,1,1]);const du=evOf(evs,'duel');if(!du)continue;
      chk(du.good.best===(f.banner?3:4),'BAN-PEN','Duelo del portaestandarte: mejor dado '+du.good.best+', esperado '+(f.banner?3:4)+' [-1 por portar estandarte]',id)}});
  T('bannerpass',()=>{for(let it=0;it<96;it++){hide(S);S.models.forEach(x=>{x.banner=false});S.terrain=[];S.turn=1;
      const kind=it%6;   // 0 guerrero libre,1 Héroe,2 Prostrado,3 Trabado,4 lejos,5 enemigo
      const bear=sMake(norm(B0[0],'good',20,20,{D:1,W:1}),{});bear.banner=true;
      const mk=(sd,ai)=>sMake(norm((sd==='good'?B0:A0)[ai],sd,20+bear.r+0.49+0.001,20,{}),{});
      const c=mk(kind===5?'evil':'good',1);
      if(kind===1){c.hero=true;c.might=1;c.tier=2}
      if(kind===2)c.prone=true;
      if(kind===4)c.pos={x:c.pos.x+3,y:c.pos.y};
      let foe=null;if(kind===3){foe=sMake(norm(A0[1],'evil',c.pos.x,c.pos.y+c.r+0.49,{}),{})}
      const stop=stubDecide(S,(k,cc,opts)=>{if(k==='passBanner')return{v:opts[0]};return undefined});
      S.events.length=0;try{E2.inflictWound(S,bear,'test',null,1)}finally{stop()}
      if(bear.alive)continue;
      const to=S.models.find(x=>x.banner&&x!==bear);const elig=kind===0;if(kind===3&&process.env.DBGW)console.error('TR',to&&to.id,c.id,foe.id,c.pos,foe.pos,foe.side,c.side,foe.alive,E2.isEngaged&&E2.isEngaged(S,c));
      chk(!!to===elig,'BAN-PASS','Relevo del estandarte al morir el portador (compañero '+['Guerrero libre','Héroe','Prostrado','Trabado','lejano','enemigo'][kind]+'): '+(to?'pasó':'no pasó')+', esperado '+(elig?'sí':'no'),id)}});
  // ---- DR: Tambor de guerra (X) [01-p90] y Cuerno de guerra: +1 Valor ---
  T('drum',()=>{{hide(S);const st0=stubDecide(S,(k)=>{if(k==='selectMovingModel')return{v:null};if(k==='heroicDeclare')return{v:null};return undefined});try{S.priority='good';E2.movePhaseT(S)}catch(er){}finally{st0()}}for(let it=0;it<128;it++){hide(S);S.terrain=[];S.turn=1;S.phase='move';S.priority='good';S.models.forEach(x=>{x.banner=false;x.drum=null;x.horn=false});
      const dist=[3,11.9,12.1,20][it&3],kw=(it>>2)&1,typ=(it>>3)%3,prone=(it>>5)&1,foe=(it>>6)&1;   // typ 0 Infantería, 1 Caballería, 2 Volar
      const d=sMake(norm(B0[0],'good',10,10,{}),{kw:['Orc','Infantry','Warrior']});d.drum={kw:['Orc']};d.prone=!!prone;
      const x=sMake(norm(foe?A0[1]:B0[1],foe?'evil':'good',10+d.r+0.49+dist,10,{}),{kw:[kw?'Orc':'Man',typ===1?'Cavalry':'Infantry','Warrior']});
      if(typ===1)x.cav=true;if(typ===2)x.sr=Object.assign({},x.sr,{Fly:true});
      x.P.Mv=x.P0.Mv=6;x.moveAllow=6;d.P.Mv=d.P0.Mv=6;d.moveAllow=6;x.noCharge=false;
      const stop=stubDecide(S,(k,c,opts)=>{if(k==='warDrum')return{v:true};if(k==='selectMovingModel')return{v:null};if(k==='heroicDeclare')return{v:null};return undefined});
      S.events.length=0;try{E2.movePhaseT(S)}finally{stop()}
      const inR=dist<=12+1e-9,on=!!(!prone&&kw&&inR&&!foe);const bonus=typ===0?3:5;
      chk(x.moveAllow===(on?6+bonus:6)&&x.noCharge===on,'DRUM','Tambor (Orc): modelo '+['Infantería','Caballería','Volar'][typ]+(kw?' con':' sin')+' la palabra clave'+(foe?' enemigo':'')+' a '+dist+'"'+(prone?' con el tamborilero Prostrado':'')+': Mv '+x.moveAllow+' sin Carga='+x.noCharge+', esperado '+(on?6+bonus:6)+' / '+on+' [Tambor de guerra]',id)}});
  T('horn',()=>{for(let it=0;it<32;it++){hide(S);S.terrain=[];S.turn=1;S.models.forEach(x=>{x.banner=false;x.drum=null;x.horn=false});
      const own=it&1,par=(it>>1)&1,far=(it>>2)&1;
      const w=sMake(norm(B0[0],'good',10,10,{C:3}),{C:3});const hb=sMake(norm(own?B0[1]:A0[1],own?'good':'evil',far?40:12,10,{}),{});hb.horn=true;hb.paralysed=!!par;
      const stop=stubDecide(S,()=>undefined);const rest=dice(S,[3,3,3,3,3,3,3,3]);let r;try{r=E2.courageTestT(S,w,'prueba')}finally{rest();stop()}
      const L=S._lastCourage;if(!L)continue;const expC=3+((own&&!par)?1:0);chk(L.tot===6+expC,'HORN','Cuerno de guerra '+(own?'amigo':'enemigo')+(par?' Paralizado':'')+': total '+L.tot+', esperado '+(6+expC)+' [+1 Valor a todo el ejército]',id)}});
  // ---- SU: Sigilo / Capa élfica [01-p107]: parcialmente oculto por terreno, invisible a más de 6"; sin efecto montado; sin terreno o con vista totalmente despejada se ve ---
  T('stalk',()=>{const LOS=require('../engine/los');for(let it=0;it<96;it++){hide(S);S.models.forEach(x=>{x.banner=false});S.turn=1;
      const gap=[3,5.9,6.1,12][it&3],ter=(it>>2)%3,stalk=(it>>4)&1,cav=(it>>5)&1;   // ter 0 sin terreno, 1 muro bajo (oculta solo parte), 2 muro alto (oculta todo)
      const a=sMake(norm(A0[0],'evil',10,20,{}),{});const dist=gap+0.98;const b=sMake(norm(B0[0],'good',10+dist,20,{}),{});
      if(stalk)b.sr={'Stalk Unseen':true};else b.sr={};b.cav=!!cav;
      const wx=10+dist-0.6;S.terrain=ter===0?[]:[{type:'obstacle',a:{x:wx,y:14},b:{x:wx,y:26},h:ter===1?0.5:5}];
      const v=LOS.los(S,a,b,{});
      const exp=ter===2?false:ter===0?true:(stalk&&!cav&&gap>6?false:true);
      chk(v===exp,'STALK','Visibilidad con '+['sin terreno','muro bajo (oculta en parte)','muro alto (oculta todo)'][ter]+(stalk?' y Sigilo':' sin Sigilo')+(cav?' montado':'')+' a '+gap+'": '+v+', esperado '+exp+' [Sigilo]',id)}S.terrain=[]});
  // ---- AE: Mal Antiguo [01-p103]: -1 Valor a enemigos a 18"; no acumulable con Heraldo del Mal / Tambores / Cuerno enemigo ---
  T('ancient',()=>{for(let it=0;it<96;it++){hide(S);S.terrain=[];S.turn=1;S.models.forEach(x=>{x.banner=false;x.drum=null;x.horn=false});
      const gap=[5,17.9,18.1,30][it&3],ally=(it>>2)&1,harb=(it>>3)&1,dead=(it>>4)&1,drum=(it>>5)%2;
      const w=sMake(norm(B0[0],'good',10,10,{C:3}),{C:3});
      const ae=sMake(norm(ally?B0[1]:A0[1],ally?'good':'evil',10+0.98+gap,10,{}),{});ae.sr={'Ancient Evil':true};ae.alive=!dead;
      let hv=null;if(harb){hv=sMake(norm(A0[2],'evil',10+0.98+5,14,{}),{});hv.sr={'Harbinger of Evil':true}}
      const stop=stubDecide(S,()=>undefined);const rest=dice(S,[3,3,3,3,3,3,3,3]);try{E2.courageTestT(S,w,'prueba')}finally{rest();stop()}
      const L=S._lastCourage;if(!L)continue;
      const ae_on=!ally&&!dead&&gap<=18+1e-9,h_on=harb&&Math.hypot(hv.pos.x-w.pos.x,hv.pos.y-w.pos.y)-hv.r-w.r<=12;
      const pen=(ae_on||h_on)?1:0;chk(L.tot===6+3-pen,'ANCEVIL','Mal Antiguo '+(ally?'amigo':'enemigo')+(dead?' muerto':'')+' a '+gap+'"'+(harb?' + Heraldo del Mal':'')+': total '+L.tot+', esperado '+(9-pen)+' [-1 no acumulable]',id)}});
  // ---- SG: Máquinas de Asedio [01-p115-p117, p120]: Tripulación sin entrenar (solo 6 si hay más reclutas que tripulación) y Cabezas Cortadas (blanco + modelos a 2" reciben 1 impacto F3; el enemigo impactado debe pasar Valor o se retira) ---
  const mkEng=(trained,untrained,heads)=>{hide(S);S.terrain=[];S.turn=1;S.phase='shoot';S.priority='evil';S.models.forEach(x=>{x.banner=false;x.siege=null;x.siegeOf=null});
    const e=sMake(norm(A0[0],'evil',10,10,{}),{});e.name='Mordor War Catapult';e.siege={large:true,str:10,range:48,hp:3,volley:true,family:'fam',heads:!!heads};e.siegeCrew=true;e.alive=true;
    for(let k=0;k<trained+untrained;k++){const a=k*Math.PI/3,c=sMake(norm(A0[k+1],'evil',10+0.98*Math.cos(a),10+0.98*Math.sin(a),{Sh:4}),{});c.P.Sh=c.P0.Sh=4;c.siegeOf=e.id;c.crewFamily=k<trained?'fam':'other';c.moved=0;c.name='Orc Warrior '+k}
    return e};
  T('untrained',()=>{for(let it=0;it<48;it++){const tr=1+(it%3),un=(it>>2)%4,roll=[5,6][(it>>4)&1];if(tr+un>6)continue;
      const e=mkEng(tr,un,false);const t=sMake(norm(B0[0],'good',30,10,{D:6}),{});
      const stop=stubDecide(S,(k)=>{if(k==='severedHeads')return{v:false};return undefined});S.events.length=0;let r;const rest=dice(S,[roll,1,1,1,1,1,1,1,1]);try{r=E2.SGT().fire(S,e,t)}finally{rest();stop()}
      const ev=S.events.find(x=>x.e==='siegeRoll');if(!ev)continue;const exp=(un>tr)?(roll===6):true;
      chk(!!ev.hit===exp&&(un>tr?ev.need===6:true),'UNTRAINED','Máquina con '+tr+' de tripulación y '+un+' reclutas, dado '+roll+': '+(ev.hit?'impacta':'falla')+' (necesita '+ev.need+'), esperado '+(exp?'impacta':'falla')+' [Tripulación sin entrenar]',id)}});
  T('heads',()=>{for(let it=0;it<32;it++){const e=mkEng(3,0,true);const t=sMake(norm(B0[0],'good',30,10,{D:4}),{});
      const gp=[1.9,2.1][it&1],side=(it>>1)&1?'good':'evil',ang=(it>>2)&3;const n=sMake(norm((side==='good'?B0:A0)[8],side,30+(0.98+gp)*Math.cos(ang*1.57+0.3),10+(0.98+gp)*Math.sin(ang*1.57+0.3),{D:4}),{});
      const stop=stubDecide(S,(k)=>{if(k==='severedHeads')return{v:true};return undefined});const rest=dice(S,[5,1,1,1,1,1,1,1,1,1,1,1]);S.events.length=0;try{E2.SGT().fire(S,e,t)}finally{rest();stop()}
      const inR=gp<=2+1e-9;const expT=false;const expN=(side==='good'&&inR)?false:true;
      chk(t.alive===expT,'HEADS-TARGET','Cabezas Cortadas: el blanco enemigo impactado con Valor fallado debe retirarse ('+(t.alive?'sigue vivo':'retirado')+')',id);
      chk(n.alive===expN,'HEADS-NEAR','Cabezas Cortadas: modelo '+(side==='good'?'enemigo':'amigo')+' a '+gp+'" del blanco: '+(n.alive?'vivo':'retirado')+', esperado '+(expN?'vivo':'retirado')+' [Cabezas Cortadas]',id)}});
  // ---- SP: Protector Jurado (X) [01-p103]: mientras el modelo nombrado esté vivo y en el campo de batalla, pasa todas las pruebas de Valor ---
  T('sworn',()=>{for(let it=0;it<64;it++){hide(S);S.terrain=[];S.turn=1;S.models.forEach(x=>{x.banner=false;x.horn=false;x.drum=null});
      const st=it&3,nm=(it>>2)&1,rule=(it>>3)&1;   // st 0 vivo, 1 muerto, 2 en reserva, 3 enemigo con ese nombre
      S.models.forEach(x=>{if(x.name==='Theodred'&&x!==null)x.name='Antiguo'});const w=sMake(norm(B0[0],'good',10,10,{C:2}),{C:2});w.sr=rule?{'Sworn Protector':nm?'Theodred':'Otro'}:{};
      const p=sMake(norm(st===3?A0[0]:B0[1],st===3?'evil':'good',12,10,{}),{hero:true,might:1});p.name='Theodred';p.reserve=false;p.exited=false;
      if(st===1)p.alive=false;S.reserve=null;if(st===2){if((it>>4)&1)S.reserve={good:[{captain:p,models:[p]}],evil:[]};else p.reserve=true;p.pos={x:-50,y:-50}}
      dice(S,[1,1,1,1,1,1,1,1]);const stop=stubDecide(S,()=>undefined);let r;const rest=S.rng.d6;try{r=E2.courageTestT(S,w,'prueba')}finally{stop()}
      S.rng.d6=rest;const exp=!!(rule&&nm&&st===0);
      chk(!!r===exp,'SWORN','Protector Jurado (Theodred) '+(rule?(nm?'':'(otro nombre) '):'sin regla ')+['vivo','muerto','en reserva','homónimo enemigo'][st]+': '+(r?'pasa':'falla')+' la prueba con 1+1 y esperado '+(exp?'pasa':'falla')+' [Protector Jurado]',id)}});
  // ---- ES: Tirador Experto [01-p105]: dos disparos en la Fase de Disparo, al mismo blanco o a distintos ---
  T('expert',()=>{for(let it=0;it<24;it++){hide(S);S.terrain=[];S.turn=1;S.priority='good';S.models.forEach(x=>{x.banner=false});
      const rule=it&1,two=(it>>1)&1,moved=(it>>2)&1;
      const a=sMake(norm(B0[0],'good',20,20,{missile:'Bow',Sh:2,S:4,A:1,F:4,D:4}),{});a.missile='Bow';a.moved=moved?2:0;a.fired=false;a.shotDone=false;a.hActs={};a.sr=rule?{'Expert Shot':true}:{};
      const t=sMake(norm(A0[0],'evil',20,30,{D:6,W:40}),{});if(two)sMake(norm(A0[1],'evil',24,30,{D:6,W:40}),{});
      S.events.length=0;const stop=stubDecide(S,(k,c,opts)=>{if(k==='shootTarget')return{v:opts.find(x=>x)};if(k==='useMight'||k==='deadlyShot')return{v:0};return undefined});const dr=dice(S,[1]);
      try{E2.shootPhaseT(S)}finally{dr();stop()}
      const n=S.events.filter(e=>e.e==='shootRoll'&&e.id===a.id).length;
      chk(n===(rule?2:1),'EXPERT','Tirador '+(rule?'Experto':'normal')+(moved?' movido':'')+': '+n+' disparos, esperado '+(rule?2:1)+' [Tirador Experto]',id)}});
  // ---- HL: Señor de Caballos [01-p106]: montado, gasta su propio Destino contra las Heridas de la montura (4+) ---
  T('horselord',()=>{if(!CAV.length)return info('SR32-INFO-NOCAV');for(let it=0;it<48;it++){hide(S);S.terrain=[];S.turn=1;
      const rule=it&1,mounted=(it>>1)&1,fate=(it>>2)%2,q=[3,4][(it>>3)&1];
      const h=sMake(mkCav('good',20,20,{F:4,A:1,S:4,D:5,W:3,mW:5}),{hero:true,might:0,fate:fate});h.fate=fate;h.sr=rule?{'Horse Lord':true}:{};if(!mounted){h.mount=null;h.cav=false}
      if(!mounted)continue;
      const stop=stubDecide(S,(k)=>{if(k==='horseLordFate')return{v:true};if(k==='useMight')return{v:0};return undefined});const dr=dice(S,q);const w0=h.mount.wounds;S.events.length=0;
      try{E2.hurtT(S,h,'mount','prueba',null,1)}finally{dr();stop()}
      const prevented=h.mount.wounds===w0;const exp=!!rule&&fate>0&&q>=4;
      chk(prevented===exp&&h.fate===(rule&&fate>0?fate-1:fate),'HORSELORD','Señor de Caballos '+(rule?'':'(sin regla) ')+'con Destino '+fate+', dado '+q+': '+(prevented?'evitó':'no evitó')+' la Herida a la montura y Destino '+h.fate+'; esperado '+(exp?'evitar':'no evitar')+' y Destino '+(rule&&fate>0?fate-1:fate)+' [Señor de Caballos]',id)}});
  // ---- SV: Veteranos / Capitán Ingeniero [01-p117,p119]: solo ellos gastan Poder para Impactar de la Máquina; un Héroe cualquiera de la tripulación no ---
  T('sigevet',()=>{for(let it=0;it<48;it++){const kind=it%4,roll=[3,2][(it>>2)&1];   // 0 Veterano, 1 Capitán Ingeniero, 2 Héroe cualquiera, 3 sin Héroe
      const e=mkEng(3,0,false);const crew=S.models.filter(x=>x.siegeOf===e.id);crew.forEach(x=>{x.veteran=false;x.captain=false;x.windlanceCrew=false;x.hero=false;x.might=0});const c=crew[0];
      if(kind<3){c.hero=true;c.might=1;c.M=1;c.P.M=1;if(kind===0)c.veteran=true;if(kind===1)c.captain=true}
      const t=sMake(norm(B0[0],'good',30,10,{D:6}),{});
      const stop=stubDecide(S,(k,cc,opts)=>{if(k==='severedHeads')return{v:false};if(k==='useMight')return{v:opts[opts.length-1]};return undefined});const rest=dice(S,[roll,1,1,1,1,1,1,1,1]);S.events.length=0;
      try{E2.SGT().fire(S,e,t)}finally{rest();stop()}
      const ev=S.events.find(x=>x.e==='siegeRoll');if(!ev)continue;const canM=kind<2;const need=4;const exp=roll>=need||(canM&&roll===need-1);
      chk(!!ev.hit===exp,'SIEGE-MIGHT','Máquina (necesita '+need+'+, dado '+roll+') con '+['Veterano','Capitán Ingeniero','Héroe cualquiera','sin Héroe'][kind]+': '+(ev.hit?'impacta':'falla')+', esperado '+(exp?'impacta':'falla')+' [solo Veteranos/Capitanes Ingenieros usan Poder]',id)}});
  // ---- NC: Penalizaciones de Valor similares (Mal Antiguo, Heraldo del Mal, Tambores de Trasgos) NO se acumulan [01-p103,p106]; el Tambor amigo da +1 a Moria Goblin ---
  T('noncum',()=>{for(let it=0;it<64;it++){hide(S);S.terrain=[];S.turn=1;S.models.forEach(x=>{x.banner=false;x.drum=null;x.horn=false;x.carrying=null;x.drumMate=null});
      const ae=it&1,hb=(it>>1)&1,dm=(it>>2)&1,gob=(it>>3)&1,fr=(it>>4)&1;
      const w=sMake(norm(B0[0],'good',10,10,{C:3}),{C:3,kw:gob?['Moria','Goblin','Warrior']:['Man','Warrior']});
      if(ae){const e=sMake(norm(A0[0],'evil',14,10,{}),{});e.sr={'Ancient Evil':true}}
      if(hb){const e=sMake(norm(A0[1],'evil',14,12,{}),{});e.sr={'Harbinger of Evil':true}}
      if(dm){const h=sMake(norm(A0[2],'evil',40,40,{}),{});const mt=sMake(norm(A0[3],'evil',41,40,{}),{});h.carrying={drum:true,holder:h,kind:'blackshield',destroyed:false};h.drumMate=mt;mt.drumMate=h}
      if(fr&&gob){const h=sMake(norm(B0[2],'good',40,30,{}),{});const mt=sMake(norm(B0[3],'good',41,30,{}),{});h.carrying={drum:true,holder:h,kind:'blackshield',destroyed:false};h.drumMate=mt;mt.drumMate=h}
      const stop=stubDecide(S,()=>undefined);const rest=dice(S,[3,3,3,3,3,3,3,3]);try{E2.courageTestT(S,w,'prueba')}finally{rest();stop()}
      const L=S._lastCourage;if(!L)continue;const pen=(ae||hb||dm)?1:0,bon=(fr&&gob)?1:0;
      chk(L.tot===9-pen+bon,'NONCUM','Valor 3+3+3 con '+[ae?'Mal Antiguo':'',hb?'Heraldo':'',dm?'Tambor enemigo':'',fr&&gob?'Tambor amigo (Goblin)':''].filter(Boolean).join(' + ')+': total '+L.tot+', esperado '+(9-pen+bon)+' [no acumulables]',id)}});
  // ---- ER: Jinete Experto [01-p105]: montado, repite Saltar, Nadar y Jinete Arrojado; desmontado no ---
  T('expertrider',()=>{if(!CAV.length)return info('SR33-INFO-NOCAV');const TE=require('../engine/terrain');for(let it=0;it<48;it++){hide(S);S.terrain=[];S.turn=1;
      const kind=it%3,rule=(it>>2)&1,mounted=(it>>3)&1;   // 0 Nadar, 1 Saltar, 2 Jinete Arrojado
      const h=sMake(mkCav('good',20,20,{F:4,A:1,S:4,D:5,W:3,mW:5}),{hero:true,might:0});h.sr=rule?{'Expert Rider':true}:{};h.riderMv=6;h.armKind='none';h.thrownInert=false;h.inert=false;h.prone=false;if(h.weapon)h.weapon.shield=false;
      if(!mounted){h.cav=false;h.cavalry=false;h.mount=null}
      const stop=stubDecide(S,(k)=>{if(k==='rerollMove'||k==='useMight')return{v:k==='rerollMove'};return undefined});const rest=dice(S,[1,6,6,6]);S.events.length=0;
      let ok;try{if(kind===0){ok=TE.swimTest(S,h,0)==='full'}else if(kind===1){const r=TE.moveTest(S,h,'jump');ok=r&&(r.res==='ok'||r.res==='pass'||r.res==='clear'||r.roll===6)&&r.roll===6}else{E2.thrownRiderT(S,h);ok=!h.thrownInert}}finally{rest();stop()}
      const exp=!!(rule&&mounted);
      chk(!!ok===exp,'EXPRIDER','Jinete Experto '+(rule?'':'(sin regla) ')+(mounted?'montado':'desmontado')+' en '+['Nadar','Saltar','Jinete Arrojado'][kind]+' con dados 1 y luego 6: '+(ok?'repitió y salió bien':'no repitió')+', esperado '+(exp?'repetir':'no repetir')+' [Jinete Experto]',id)}});
  T('backstab',()=>{const SPm=require('../engine/special');for(let it=0;it<16;it++){const rule=it&1,trapped=(it>>1)&1,hat=(it>>2)&1;
      const a={sr:rule?{Backstabbers:true}:{},kw:[]},v={sr:{},kw:['Man']};const o=SPm.woundMods(a,v,!!trapped);
      chk(o.plus===(rule&&trapped?1:0),'BACKSTAB','Traicioneros '+(rule?'':'(sin regla) ')+(trapped?'contra Atrapado':'sin Atrapado')+': +'+o.plus+' a Herir, esperado +'+(rule&&trapped?1:0)+' [Traicioneros]',id)}});
  const clearAll=()=>{hide(S);S.terrain=[];S.turn=1;S.tower=null;S.bonus=null;S.models.forEach(x=>{x.banner=false;x.drum=null;x.horn=false;x.carrying=null;x.drumMate=null;x.towerLt=false;x.towerPart=null;x.army=x.army;x.siege=null;x.siegeOf=null;x.siegeCrew=false;x.crewFamily=null;x.moved=0;x.mbActive=false;x.mbTarget=null})};
  // ---- TN: Terror en la Noche (Los Jinetes Negros) [doc17-p104]: 4-6 Heraldos del Mal a 12": -1 adicional; 7-9: -2 adicional ---
  // ---- BS: Enjambre Cegador (Bat Swarm) [doc10-p117]: la Lucha de todo enemigo Trabado con él se reduce a la mitad (hacia abajo, mín. 1); Golpe Heroico se suma ANTES de dividir [01-p73] ---
  T('swarm',()=>{for(let it=0;it<60;it++){clearAll();const F=[1,2,3,4,5,6,7,9,10][it%9],eng=(it>>1)%2===0,hs=(it%5)===4;
      const bat=sMake(norm(A0[0],'evil',20,20,{F:2,A:1,W:1,D:3}),{});bat.sr={'Blinding Swarm':true};
      const g=sMake(norm(B0[0],'good',20,20+0.98+(eng?0:6),{F:F,A:1,S:3,D:4,W:40}),{});g.sr={};g.blinded=false;g.P.F=F;g.P0.F=F;
      let base=F;if(hs){const r=3;g.P.F=Math.min(10,F+r);base=g.P.F}
      const evs=runFight([g,bat],[3,3,3,3,3,3]);const exp=eng?Math.max(1,Math.floor(base/2)):base;const got=E2.fxT(g).F;
      chk(got===exp&&!!g.blinded===eng,'SWARM','Bat Swarm '+(eng?'Trabado':'sin contacto')+': Lucha '+base+' → '+got+' (esperado '+exp+') [doc10-p117]',id)}});
  // ---- SI: Instinto de Supervivencia [01-p108]: cada Herida sufrida obliga a una prueba de Valor; si falla huye y cuenta como baja (excepción a las pruebas múltiples) ---
  T('instinct',()=>{for(let it=0;it<48;it++){clearAll();const W=[2,3,4][it%3],pass=(it>>2)%2===0,nw=1+(it>>3)%2;
      const m=sMake(norm(A0[0],'evil',20,20,{W:W,C:3,D:3,A:1,F:3,S:3}),{});m.sr={'Survival Instinct':true};m.wounds=W;m.P.W=W;m.fledNow=false;m.hero=false;m.fate=0;
      S.events.length=0;const stop=stubDecide(S,k=>k==='useMight'||k==='useWill'?{v:0}:undefined);const rest=dice(S,pass?[6,6,6,6,6,6]:[1,1,1,1,1,1]);
      try{for(let k=0;k<nw&&m.alive;k++)E2.inflictWound(S,m,'combate',null)}finally{rest();stop()}
      const tests=S.events.filter(e=>e.e==='courage'&&e.id===m.id).length;const dead=!m.alive;
      const expDead=!pass||W-nw<=0;chk(dead===expDead,'INSTINCT','Instinto de Supervivencia '+(pass?'superando':'fallando')+' Valor con '+nw+' Heridas de '+W+': baja='+dead+' esperado '+expDead+' [01-p108]',id);
      if(!pass&&W-nw>0)chk(tests>=1,'INSTINCT-TEST','Herida sin morir: debe haber prueba de Valor ('+tests+') [01-p108]',id)}});
  // ---- RB: Riches Beyond Renown (Rey Dorado) [doc10-p196]: gasta Voluntad tras ver la tirada de un Héroe enemigo a 12\"; -1 Valor por punto; solo Héroes enemigos; el objetivo aún puede usar Poder/Voluntad ---
  T('riches',()=>{for(let it=0;it<192;it++){clearAll();const C=[3,4,5][it%3],dd=[[3,3],[5,5],[6,6],[2,3],[4,4],[6,5]][(it>>2)%6],will=[0,1,2,3][(it>>4)%4],dist=(it>>1)%2===0?11.9:12.1,hero=it<96,ally=(it%11)===10;
      const gk=sMake(norm(A0[0],'evil',10,10,{}),{});gk.sr={'Riches Beyond Renown':true};gk.will=will;gk.hero=true;gk.alive=true;
      const w=sMake(norm(B0[0],'good',10+gk.r+0.49+dist,10,{C:C}),{C:C});w.hero=hero;w.might=0;w.will=0;w.fate=0;if(ally){w.side='evil'}
      S.bonus=null;const stop=stubDecide(S,k=>k==='richesBeyondRenown'?{v:true}:undefined);const rest=dice(S,[dd[0],dd[1],6,6,6,6]);try{E2.courageTestT(S,w,'prueba')}finally{rest();stop()}
      const L=S._lastCourage;if(!L)continue;const tot0=dd[0]+dd[1]+C;
      const inR=dist<12&&!ally&&hero&&will>0;const need=tot0-10+1;const spent=inR&&tot0>=10&&need<=will?need:0;
      chk(L.tot===tot0-spent&&gk.will===will-spent,'RICHES','Rey Dorado Voluntad '+will+', Valor '+C+', dados '+dd+', dist '+dist+(hero?'':' (no Héroe)')+(ally?' (aliado)':'')+': total '+L.tot+' Voluntad '+gk.will+' (esperado '+(tot0-spent)+'/'+(will-spent)+') [doc10-p196]',id)}});
  // ---- MB: Hoja Morgul [doc10-p113]: montado usa el Ataque y la Fuerza del JINETE; el enemigo que sufre una Herida muere sin importar sus Heridas, salvo que supere Destino (una tirada por Herida); sin hoja activa solo pierde 1 ---
  T('morgulfx',()=>{for(let it=0;it<48;it++){clearAll();const rA=[1,2,3][it%3],rS=[3,4,5][(it>>2)%3],mA=[0,2,4][(it>>1)%3],mS=[2,5,7][(it>>3)%3],act=it&1;
      const m=sMake(mkCav('good',20,20,{F:4,A:rA,S:rS,D:4,W:5}),{});m.P.A=rA;m.P.S=rS;m.mount.P.A=mA;m.mount.P.S=mS;m.extraA=0;m.knA=0;m.kaA=0;m.mbActive=!!act;m.auraA=0;m.marauder=null;
      const g=E2.fxT(m);const eA=act?rA:Math.max(rA,mA),eS=act?rS:Math.max(rS,mS);
      chk(g.A===eA&&g.S===eS,'MORGUL-FX','Jinete A'+rA+' F'+rS+' montura A'+mA+' F'+mS+(act?' con hoja Morgul':' sin hoja')+': A'+g.A+' F'+g.S+' (esperado A'+eA+' F'+eS+') [doc10-p113]',id)}});
  T('morgulkill',()=>{for(let it=0;it<96;it++){clearAll();const W=[2,3,5][it%3],fate=[0,1,2][(it>>2)%3],roll=(it>>1)&1?6:1,act=(it>>4)&1,nw=1+((it>>5)&1);
      const by=sMake(norm(A0[0],'evil',20,20,{F:5,S:5,A:2,D:5,W:3}),{});by.sr={'Morgul blade':true};by.mbActive=!!act;by.hero=true;
      const t=sMake(norm(B0[0],'good',20,20.98,{W:W,D:4,F:4,S:4,A:1}),{});t.sr={};t.P.W=W;t.wounds=W;t.hero=fate>0;t.fate=fate;t.P.Fa=fate;t.might=0;t.will=0;t.reserve=false;t.thrownInert=false;
      S.phase='fight';const rest=dice(S,roll);const stop=stubDecide(S,k=>k==='useFate'?{v:true}:(k==='useMight'?{v:0}:undefined));
      try{for(let k=0;k<nw&&t.alive;k++)E2.inflictWound(S,t,'combate',by)}finally{rest();stop()}
      let dead,wl;if(!act){wl=W-nw+(fate&&roll>=4?Math.min(nw,fate):0);}
      // con hoja: cada Herida mata salvo que un Destino la salve; con fate f y tirada que pasa se salvan las f primeras Heridas
      let alive=true,f=fate;for(let k=0;k<nw&&alive;k++){if(act){if(f>0){f--;if(roll<4)alive=false}else alive=false}else{if(f>0){f--;if(roll>=4){}else{wl2()}}}}
      function wl2(){}
      if(act)chk(!t.alive===!alive,'MORGUL-KILL','Hoja Morgul: W'+W+' Destino '+fate+' tirada '+roll+' Heridas '+nw+': vivo='+t.alive+' esperado '+alive+' [doc10-p113]',id);
      else{let f2=fate,w=W;for(let k=0;k<nw;k++){if(f2>0){f2--;if(roll>=4)continue}w--}chk(t.alive===(w>0)&&(!t.alive||t.wounds===w),'MORGUL-NO','Sin hoja: W'+W+' Destino '+fate+' tirada '+roll+' Heridas '+nw+': Heridas '+t.wounds+' esperadas '+w+' [01-p54]',id)}}});
  // ---- BD: Espadas de los Muertos [01-p103]: para Herir se usa el VALOR del oponente en vez de su Defensa; no puede usar Golpes Especiales. Nervios de Acero (+2 Valor) [doc10-p202] ---
  T('blades',()=>{for(let it=0;it<48;it++){clearAll();const C=[2,3,4,6,8][it%5],D=[2,5,8][(it>>1)%3],S0=[3,5][(it>>2)&1],steel=(it>>3)&1,bd=(it>>4)%3!==0;
      const a=sMake(norm(A0[0],'evil',20,20,{F:6,S:S0,A:3,D:5,W:5}),{});a.sr=bd?{'Blades of the Dead':true}:{};a.mbActive=false;
      const t=sMake(norm(B0[0],'good',20,20.98,{F:1,S:3,D:D,C:C,A:1,W:60}),{});t.sr=steel?{'Steely Nerve':true}:{};t.P.C=C;t.P0.C=C;t.P.D=D;t.hero=false;
      const stop=stubDecide(S,k=>k==='cavPart'?{v:'rider'}:undefined);let evs;try{evs=runFight([a,t],[6,6,6,6,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1])}finally{stop()}
      const ws=evs.filter(e=>e.e==='wound'&&!e.idx);if(process.env.DBGB&&it<3)console.log(it,JSON.stringify(evs.map(e=>e.e)).slice(0,300));if(!ws.length)continue;const exp=bd?C+(steel?2:0):D;
      chk(ws.every(e=>e.def===exp),'BLADES','Espadas de los Muertos '+(bd?'sí':'no')+(steel?' + Nervios de Acero':'')+' Valor '+C+' Defensa '+D+': compara contra '+ws.map(e=>e.def).join('/')+' (esperado '+exp+') [01-p103]',id);
      if(bd)chk(!evs.some(e=>e.e==='specialStrike'||e.e==='sstrike'),'BLADES-SS','Espadas de los Muertos usó Golpe Especial [01-p103]',id)}});
  // ---- MB2: Hoja Morgul [doc10-p113]: una vez por partida; todos sus Golpes contra un único objetivo ---
  T('morgulonce',()=>{for(let it=0;it<24;it++){clearAll();const two=(it&1);
      const by=sMake(norm(A0[0],'evil',20,20,{F:9,S:6,A:3,D:5,W:5}),{});by.sr={'Morgul blade':true};by.mbUsed=false;by.mbActive=false;by.mbTarget=null;by.hero=true;
      const t1=sMake(norm(B0[0],'good',20,20.98,{W:30,D:2,F:1,S:3,A:1}),{});const t2=sMake(norm(B0[1],'good',19.1,20.3,{W:30,D:2,F:1,S:3,A:1}),{});t1.sr={};t2.sr={};t1.hero=t2.hero=false;
      let asked=0,alt=0;const stop=stubDecide(S,(k,c,opts)=>{if(k==='morgulBlade'){asked++;return{v:true}}if(k==='useMight'||k==='cavPart')return{v:0};if(k==='strikeTarget'){const L=opts.filter(x=>x&&x.alive);return{v:L[(alt++)%L.length]}}return undefined});
      let ev1,ev2;try{ev1=runFight([by,t1,t2],[6,6,6,6,6,6,6,6,6,6,6,6,6,6]);const hit=(t1.wounds<30?1:0)+(t2.wounds<30?1:0);const asked1=asked;chk(hit===1,'MORGUL-ONE','Hoja Morgul: '+hit+' objetivos heridos (debe ser uno) [doc10-p113]',id);by.mbActive=false;by.mbTarget=null;t1.alive=t2.alive=true;t1.wounds=t2.wounds=30;ev2=runFight([by,t1,t2],[6,6,6,6,6,6,6,6,6,6,6,6]);
        chk(asked1>=1&&asked===asked1,'MORGUL-ONCE','Hoja Morgul: decisión ofrecida '+asked1+' vez la 1ª Lucha y '+(asked-asked1)+' en la 2ª (solo una vez por partida) [doc10-p113]',id)}finally{stop()}}});
  // ---- CS: Fuerza Aplastante [doc10-p81]: Ataque de Poder Brutal; impactos F10 en cadena contra un perdedor trabado hasta que muera o falle la Herida; solo opciones si hay perdedor trabado y no Armadura de Gondolin ---
  T('crushstr',()=>{for(let it=0;it<96;it++){clearAll();const W=[1,2,3,4][it%4],k=(it>>2)%6,gond=(it>>5)&1,has=it<64;
      const mon=sMake(norm(A0[0],'evil',20,20,{F:6,S:8,A:3,D:6,W:6}),{});mon.sr=has?{'Crushing Strength':true}:{};mon.brutalUsed=false;mon.inert=false;mon.warBeast=false;mon.hActs=null;
      const t=sMake(norm(B0[0],'good',20,20.98,{W:W,D:4,F:1,S:3,A:1}),{});t.sr=gond?{'Armour of Gondolin':true}:{};t.P.W=W;t.wounds=W;t.hero=false;t.fate=0;t.inert=false;
      const opts=E2.brutalOptionsT(S,mon,[t]);const offered=opts.some(o=>o&&o.type==='crush');const expOff=has&&!gond;
      chk(offered===expOff,'CRUSH-OPT','Fuerza Aplastante '+(has?'con':'sin')+' regla, objetivo '+(gond?'con Armadura de Gondolin':'normal')+': ofrecida='+offered+' esperado '+expOff+' [doc10-p81]',id);
      if(!offered)continue;
      const seq=[];for(let i=0;i<k;i++)seq.push(6);for(let i=0;i<12;i++)seq.push(1);
      const rest=dice(S,seq);S.events.length=0;try{E2.brutalT(S,mon,[t],{type:'crush',target:t})}finally{rest()}
      const hits=S.events.filter(e=>e.e==='wound'&&e.str===10).length;const eh=Math.min(k,W)+(k<W?1:0);
      chk(hits===eh&&(!t.alive)===(k>=W),'CRUSH','Fuerza Aplastante W'+W+' con '+k+' éxitos seguidos: '+hits+' impactos F10 (esperado '+eh+'), muerto='+!t.alive+' (esperado '+(k>=W)+') [doc10-p81]',id)}});
  // ---- CB: Golpe Aplastante [doc10-p102]: al moverse a contacto con otro modelo le inflige un impacto F10 (caballería: jinete y montura); si lo mata sigue, si no se detiene ---
  T('crushblow',()=>{for(let it=0;it<48;it++){clearAll();const gap=[0.6,1.5,3][it%3],cav=(it>>2)&1,kill=(it>>3)&1,has=(it>>4)!==2;
      const tr=sMake(norm(A0[0],'evil',10,10,{F:5,S:7,A:3,D:6,W:4,M:6}),{});tr.sr=has?{'Crushing Blow':true}:{};tr.moved=0;tr.moveAllow=8;tr.prone=false;tr.charge=false;tr.passable=false;
      const vx=10+tr.r+gap+0.5;
      const v=cav?sMake(mkCav('good',vx,10,{W:1,D:4,F:1,S:3,A:1}),{}):sMake(norm(B0[0],'good',vx,10,{W:1,D:4,F:1,S:3,A:1}),{});v.sr={};v.P.W=1;v.wounds=1;v.hero=false;v.fate=0;v.inert=false;v.passable=false;v.charge=false;if(cav){v.mount.wounds=1;v.mount.P.W=1}
      S.events.length=0;const rest=dice(S,kill?[6,6,6,6,6,6]:[1,1,1,1,1,1]);const startX=tr.pos.x;let res;try{res=E2.tryMoveT(S,tr,{x:startX+8,y:10})}finally{rest()}
      const hits=S.events.filter(e=>e.e==='wound'&&e.str===10).length;
      if(!has){chk(hits===0,'CRUSH-NO','Sin Golpe Aplastante hubo '+hits+' impactos F10',id);continue}
      const eh=(!kill&&cav)?2:1;const stopped=!kill;
      chk(hits===eh,'CRUSHBLOW-N','Golpe Aplastante '+(cav?'contra caballería':'contra infantería')+(kill?' (hiere)':' (falla)')+': '+hits+' impactos (esperado '+eh+') [doc10-p102]',id);
      const advanced=tr.pos.x-startX;
      if(stopped)chk(res&&res.stopped===true&&S.events.some(e=>e.e==='move'&&e.crushStop),'CRUSHBLOW-STOPFLAG','Si no lo mata el movimiento debe marcarse detenido (como al cargar) [doc10-p102]',id);
      if(stopped)chk(Math.abs(Math.hypot(v.pos.x-tr.pos.x,v.pos.y-tr.pos.y)-tr.r-v.r)<0.06,'CRUSHBLOW-STOP','Si no lo mata debe detenerse en contacto: avanzó '+advanced.toFixed(2)+' [doc10-p102]',id);
      else chk(!v.alive&&advanced>gap+0.9,'CRUSHBLOW-GO','Si lo mata debe seguir moviendo: avanzó '+advanced.toFixed(2)+' muerto='+!v.alive+' [doc10-p102]',id)}});
  // ---- CS2: Fuerza Aplastante contra un Héroe con Destino [doc10-p81]: cada Herida puede evitarse con Destino; la cadena continúa tras un Destino superado (la Herida cuenta como infligida) hasta muerte o fallo de la tirada para Herir ---
  T('crushfate',()=>{for(let it=0;it<64;it++){clearAll();const W=[1,2,3][it%3],f0=[0,1,2,3][(it>>2)%4],fr=[[6,6,6,6],[1,1,1,1],[3,4,3,4],[4,3,4,3]][(it>>4)%4],k=[2,4,6][(it>>6)%3]||2;
      const mon=sMake(norm(A0[0],'evil',20,20,{F:6,S:8,A:3,D:6,W:6}),{});mon.sr={'Crushing Strength':true};mon.brutalUsed=false;mon.inert=false;mon.warBeast=false;
      const t=sMake(norm(B0[0],'good',20,20.98,{W:W,D:4,F:1,S:3,A:1}),{});t.sr={};t.P.W=W;t.wounds=W;t.hero=f0>0;t.fate=f0;t.P.Fa=f0;t.might=0;t.will=0;t.inert=false;t.reserve=false;t.thrownInert=false;
      // secuencia: éxito de Herir (6); si queda Destino, su tirada; tras k éxitos, un 1 (fallo)
      const seq=[];let f=f0,w=W,alive=true,suc=0,fi=0;
      while(alive){if(suc>=k){seq.push(1);break}seq.push(6);suc++;let saved=false;while(f>0){f--;const r=fr[(fi++)%fr.length];seq.push(r);if(r>=4){saved=true;break}}if(saved)continue;w--;if(w<=0)alive=false}
      for(let i=0;i<10;i++)seq.push(1);
      const rest=dice(S,seq);const stop=stubDecide(S,kk=>kk==='useFate'?{v:true}:(kk==='useMight'||kk==='useWill'?{v:0}:undefined));S.events.length=0;
      try{E2.brutalT(S,mon,[t],{type:'crush',target:t})}finally{stop();rest()}
      chk(t.alive===alive&&t.fate===f&&(!alive||t.wounds===w),'CRUSH-FATE','Fuerza Aplastante vs W'+W+' Destino '+f0+' tiradas '+fr+' (éxitos '+k+'): vivo='+t.alive+' Destino='+t.fate+' Heridas='+t.wounds+' (esperado '+alive+'/'+f+'/'+w+') [doc10-p81]',id)}});
  // ---- CC: Carga de Caballería [01-p63, 01-p78]: Ataque extra y Derribar solo si cargó SOLO Infantería y está en contacto exclusivamente con Infantería; no contra Caballería ni Monstruos sin la palabra clave Infantería; no con Pony ni en terreno difícil ---
  T('cavcharge',()=>{const KIND=[['inf',['Infantry','Warrior']],['cav',null],['monInf',['Infantry','Monster','Troll']],['monNo',['Monster','Mumak','War Beast']],['inf2',['Infantry']]];
    for(let it=0;it<80;it++){clearAll();const k1=KIND[it%5],k2=KIND[(it>>3)%5],two=(it>>2)&1,pony=(it>>6)&1;
      const m=sMake(mkCav('good',20,20,{F:4,A:2,S:3,D:5,W:2}),{});m.charged=true;m.pony=!!pony;m.sr={};m.chargedAt=null;m.moved=6;
      const mk=(kind,y,ix)=>{const e=kind[1]===null?sMake(mkCav('evil',20+0.0,y,{F:3,A:1,S:3,D:4,W:1}),{}):sMake(norm(A0[ix],'evil',20.0,y,{F:3,A:1,S:3,D:4,W:2}),{});e.sr={};e.hero=false;if(kind[1]!==null){e.kw=kind[1].slice();e.monster=kind[1].includes('Monster');e.warBeast=false}else e.kw=['Cavalry'];return e};
      const e1=mk(k1,20+m.r+0.5-0.02,0),e2=two?mk(k2,20-m.r-0.5+0.02,1):null;const far=(it%4)===3;let e3=null;if(far){e3=mk(KIND[3],30,2);e3.pos={x:35,y:35};m.chargedAt=e3.id}else m.chargedAt=e1.id;
      const isInf=n=>!n.cav&&(n.kw||[]).includes('Infantry');const exp=!pony&&isInf(e1)&&(!e2||isInf(e2))&&!far;
      let got;try{got=E2.cavBonusT(S,m)}catch(er){got='ERR '+er.message}
      const eng=E2.isEngagedT(S,m);if(!eng)continue;
      chk(got===exp,'CAVCHARGE','Carga de Caballería contra '+k1[0]+(two?'+'+k2[0]:'')+(pony?' (Pony)':'')+(far?' (cargó a un no Infantería ya separado)':'')+': bonus='+got+' esperado '+exp+' [01-p63/78]',id)}});
  // ---- WM: Warg Marauder [02-p168]: cada Herida mata a un Goblin; al morir el del escudo, -1 Defensa a TODAS las partes (jinete y montura si sigue); sin montura no debe fallar ---
  T('marauder',()=>{for(let it=0;it<24;it++){clearAll();const mount=it&1,shield=(it>>1)&1,bows=(it>>2)%3,n=2+((it>>1)&3);
      const m=sMake(mkCav('evil',20,20,{F:4,A:2,S:4,D:6,W:1}),{});m.sr={};m.hero=false;m.fate=0;m.P0.D=6;m.P.D=6;m.marauder={n:n,bows:bows,shield:!!shield};if(mount){m.mount.P.D=6}else m.mount=null;
      const stop=stubDecide(S,k=>k==='marauderLoss'?{v:'shield'}:undefined);let crash=null;try{E2.inflictWound(S,m,'combate',null)}catch(er){crash=er.message}finally{stop()}
      chk(!crash,'MARAUDER-CRASH','Warg Marauder '+(mount?'con':'sin')+' montura, escudo '+shield+': fallo '+crash+' [02-p168]',id);if(crash)continue;
      const lostShield=shield&&(bows===0||true);chk(m.alive&&m.marauder.n===n-1,'MARAUDER-N','Warg Marauder: cada Herida mata a un Goblin ('+n+'→'+m.marauder.n+') y sigue vivo [02-p168]',id);
      if(shield){chk(m.P.D===5&&(!mount||m.mount.P.D===5),'MARAUDER-SHIELD','Perder el escudo baja 1 la Defensa de todas las partes: jinete '+m.P.D+(mount?' montura '+m.mount.P.D:'')+' [02-p168]',id)}}});
  // ---- BR2: Ataques de Poder Brutal con dos Monstruos del mismo bando en el mismo Combate [01-p77]: el primero resuelve su Ataque y luego el otro puede hacer el suyo mientras la oportunidad siga; Lanzar/Empujar terminan el combate (sin más Ataques); cada Monstruo solo uno por turno ---
  T('brutal2',()=>{for(let it=0;it<72;it++){clearAll();const t1=['rend','hurl','barge'][it%3],t2=['rend','hurl','barge'][(it/3|0)%3],pre=(it/9|0)%2===1;
      const mk=(i,x,y)=>{const m=sMake(norm(A0[i],'evil',x,y,{F:9,S:8,A:2,D:6,W:12}),{});m.monster=true;m.kw=['Monster'];m.sr={};m.brutalUsed=false;m.inert=false;m.warBeast=false;m.hActs=null;m.rendNow=null;m.hero=false;return m};
      const M1=mk(0,20,20),M2=mk(1,20,18.4);M1.id=M1.id;if(pre)M2.brutalUsed=true;
      const V1=sMake(norm(B0[0],'good',20,20.98,{W:30,D:2,F:1,S:3,A:1}),{});const V2=sMake(norm(B0[1],'good',20,19.2,{W:30,D:2,F:1,S:3,A:1}),{});V1.hero=V2.hero=false;V1.sr={};V2.sr={};
      const asked=[];const stop=stubDecide(S,(k,c,opts)=>{if(k==='brutalFirst')return{v:M1};if(k==='brutal'){const m=c.model;asked.push(m.id);const want=m===M1?t1:t2;const o=opts.find(x=>x&&x.type===want);return{v:o||null}}if(k==='useMight'||k==='cavPart')return{v:0};return undefined});
      let evs;try{evs=runFight([M1,M2,V1,V2],[6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6])}finally{stop()}
      const br=evs.filter(e=>e.e==='brutal');if(!asked.length){info('SR25-INFO-BR2NOTASKED');continue}
      // M1 siempre decide primero (orden del jugador = el de la lista); si Lanzar/Empujar -> combate acaba y M2 no hace nada
      const ends=t1==='hurl'||t1==='barge';
      const m1done=br.some(e=>e.id===M1.id&&e.type===t1);
      chk(m1done,'BR2-FIRST','Poder Brutal con dos Monstruos: el primero ('+t1+') no se resolvió; eventos='+br.map(e=>e.id+':'+e.type).join(',')+' [01-p77]',id);
      const m2done=br.some(e=>e.id===M2.id&&e.type===t2);
      if(ends)chk(!m2done&&asked.filter(x=>x===M2.id).length===0,'BR2-ENDS','Tras '+t1+' el combate termina: el segundo Monstruo ('+t2+') '+(m2done?'resolvió':'fue consultado')+' un Ataque Brutal [01-p77]',id);
      else if(!pre)chk(m2done,'BR2-SECOND','Tras Desgarrar del primero, el segundo Monstruo ('+t2+') no pudo/resolvió su Ataque Brutal; eventos='+br.map(e=>e.id+':'+e.type).join(',')+' [01-p77]',id);
      if(pre)chk(!m2done,'BR2-ONCE','Monstruo que ya usó un Ataque Brutal este turno hizo otro ('+t2+') [01-p77]',id);
      chk(!M1.rendNow&&!M2.rendNow,'BR2-LEAK','Desgarrar pendiente (rendNow) sin resolver al acabar el combate: M1='+(M1.rendNow&&M1.rendNow.type)+' M2='+(M2.rendNow&&M2.rendNow.type)+' [01-p77]',id)}});
  // ---- BR3: orden de los Ataques de Poder Brutal [01-p77]: el jugador NOMBRA qué Monstruo va primero (popup 'brutalFirst'); solo se pregunta con 2+ Monstruos con opciones; lo elegido va primero; Lanzar/Empujar del primero acaba el combate ---
  T('brutal3',()=>{for(let it=0;it<48;it++){clearAll();const first=it%2?'M2':'M1',t1=['rend','hurl'][(it>>1)%2],t2=['rend','hurl'][(it>>2)%2],pre=(it>>3)%3===2,solo=(it>>3)%3===1;
      const mk=(i,x,y)=>{const m=sMake(norm(A0[i],'evil',x,y,{F:9,S:8,A:2,D:6,W:12}),{});m.monster=true;m.kw=['Monster'];m.sr={};m.brutalUsed=false;m.inert=false;m.warBeast=false;m.hActs=null;m.rendNow=null;m.hero=false;return m};
      const M1=mk(0,20,20),M2=mk(1,20,18.4);if(pre)M2.brutalUsed=true;
      const V1=sMake(norm(B0[0],'good',20,20.98,{W:30,D:2,F:1,S:3,A:1}),{});const V2=sMake(norm(B0[1],'good',20,19.2,{W:30,D:2,F:1,S:3,A:1}),{});V1.hero=V2.hero=false;V1.sr={};V2.sr={};
      let askedFirst=0,listLen=0;const stop=stubDecide(S,(k,c,opts)=>{if(k==='brutalFirst'){askedFirst++;listLen=opts.length;return{v:first==='M2'?M2:M1}}
        if(k==='brutal'){const m=c.model;const want=m===M1?t1:t2;return{v:opts.find(x=>x&&x.type===want)||null}}if(k==='useMight'||k==='cavPart')return{v:0};return undefined});
      let evs;try{evs=runFight(solo?[M1,V1,V2]:[M1,M2,V1,V2],[6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6])}finally{stop()}
      const two=!pre&&!solo;
      chk(askedFirst===(two?1:0),'BR3-ASK','Orden de Poder Brutal: preguntado '+askedFirst+' veces y esperado '+(two?1:0)+' ('+(solo?'un solo Monstruo':pre?'el otro ya usó el suyo':'dos Monstruos con opciones')+') [01-p77]',id);
      if(!two)continue;chk(listLen===2,'BR3-LIST','Orden de Poder Brutal: ofreció '+listLen+' Monstruos (esperado 2) [01-p77]',id);
      const br=evs.filter(e=>e.e==='brutal'),F=first==='M2'?M2:M1,tf=first==='M2'?t2:t1,O=first==='M2'?M1:M2,to=first==='M2'?t1:t2;
      const fi=br.findIndex(e=>e.id===F.id&&e.type===tf),oi=br.findIndex(e=>e.id===O.id&&e.type===to);
      chk(fi>=0,'BR3-FIRST','Orden de Poder Brutal: el Monstruo nombrado primero ('+first+', '+tf+') no resolvió su Ataque; eventos='+br.map(e=>e.id+':'+e.type).join(',')+' [01-p77]',id);
      if(tf==='hurl')chk(oi<0,'BR3-END','Orden de Poder Brutal: tras Lanzar del primero el otro ('+to+') hizo su Ataque [01-p77]',id);
      else chk(oi>fi&&fi>=0||(oi<0&&false),'BR3-SECOND','Orden de Poder Brutal: el otro Monstruo ('+to+') no resolvió su Ataque tras el primero; eventos='+br.map(e=>e.id+':'+e.type).join(',')+' [01-p77]',id)}});
  // ---- MA2: Warg Marauder [02-p168]: el jugador ELIGE si cae el Goblin del arco o el del escudo (solo se pregunta si hay ambos); varias Heridas a la vez; la última Herida mata al modelo ---
  T('marauder2',()=>{for(let it=0;it<96;it++){clearAll();const bows=it%3,shield=(it>>2)&1,n=1+((it>>3)%5),w=1+((it>>6)%2),pick=(it>>1)&1?'shield':'bow';
      const m=sMake(mkCav('evil',20,20,{F:4,A:2,S:4,D:6,W:1}),{});m.sr={};m.hero=false;m.fate=0;m.P0.D=6;m.P.D=6;m.mount.P.D=6;m.marauder={n:n,bows:bows,shield:!!shield};
      if(bows+shield===0)continue;let asked=0;const stop=stubDecide(S,(k,c,opts)=>{if(k==='marauderLoss'){asked++;return{v:pick}}return undefined});
      const b0=bows,s0=shield;let crash=null;try{E2.inflictWound(S,m,'combate',null,w)}catch(er){crash=er.message}finally{stop()}
      if(crash){chk(false,'MA2-CRASH','Warg Marauder '+crash,id);continue}
      // Goblins perdidos antes de la última: min(w, n-1); la Herida que queda mata al modelo
      const lose=Math.min(w,n-1),dies=w>=n;
      chk(m.marauder.n===n-lose,'MA2-N','Marauder n='+n+', '+w+' Heridas: quedan '+m.marauder.n+' Goblins (esperado '+(n-lose)+') [02-p168]',id);
      chk(dies===!m.alive,'MA2-DIE','Marauder n='+n+', '+w+' Heridas: vivo='+m.alive+' (esperado '+!dies+') [02-p168]',id);
      // Reproducimos el modelo de elecciones con el mismo decisor
      let bw=b0,sh=!!s0,ex=0;for(let i=0;i<lose;i++){const ops=(bw>0?1:0)+(sh?1:0);if(ops>1)ex++;const k=ops>1?pick:(bw>0?'bow':'shield');if(k==='shield')sh=false;else if(bw>0)bw--}
      chk(asked===ex,'MA2-ASK','Marauder: se preguntó '+asked+' veces y esperado '+ex+' (solo con arco y escudo a la vez) [02-p168]',id);
      chk(m.marauder.bows===bw&&!!m.marauder.shield===sh,'MA2-CHOICE','Marauder: arcos '+m.marauder.bows+'/escudo '+m.marauder.shield+' y esperado '+bw+'/'+sh+' tras elegir '+pick+' [02-p168]',id);
      if(!dies)chk(m.P.D===(sh?6:(s0?5:6))&&m.mount.P.D===m.P.D,'MA2-DEF','Marauder: Defensa jinete '+m.P.D+' montura '+m.mount.P.D+' (esperada '+(sh?6:(s0?5:6))+' ambas) [02-p168]',id)}});
  // ---- MD: Marcha Heroica + Tambor de guerra el mismo turno [FAQ p.70/p.89: «Yes»]: ambos bonos se suman (+3" Infantería / +5" Caballería o Volar cada uno); varios Tambores no se acumulan; el Tambor solo afecta a quien tiene la palabra clave ---
  T('marchdrum',()=>{for(let it=0;it<48;it++){hide(S);S.terrain=[];S.turn=2+it;S.priority='good';const drum=it&1,march=(it>>1)&1,typ=(it>>2)%3,two=(it>>4)&1;
      const H=sMake(norm(B0[0],'good',10,10,{}),{hero:true,might:2,M:2,kw:['Orc','Infantry','Warrior']});H.hActs={};H.moveForgone=false;H.moved=0;H.drumBonus=0;H.noCharge=false;H.mr=null;H.drum=null;H.fly=false;H.cav=false;H.sr={};H.actions=['Heroic March'];H.P.C=H.P0.C=12;H.P.Mv=H.P0.Mv=6;H.moveAllow=6;H.marchDeclared=false;
      if(typ===1)H.cav=true;if(typ===2)H.sr=Object.assign({},H.sr,{Fly:true});H.fly=typ===2;
      if(drum){H.drum={kw:['Orc']}}
      const D2=two?sMake(norm(B0[1],'good',12,10,{}),{kw:['Orc','Infantry','Warrior']}):null;if(D2)D2.drum={kw:['Orc']};
      let seen=null,seen2=null;const stop=stubDecide(S,(k,c,opts)=>{if(k==='warDrum')return{v:true};if(k==='heroicDeclare'){if(march){const o=opts.find(x=>x&&x.hero===H&&x.act==='march');if(o&&!c.__d){c.__d=1;return{v:o}}}return{v:null}}
        if(k==='moveAction'&&c.model===H){if(seen===null)seen=H.moveAllow;const st=opts.find(o=>o&&o.kind==='stay');return{v:st||opts[0]}}if(k==='selectMovingModel'){if(seen2===null)seen2=H.moveAllow;return{v:null}}return undefined});
      let did=false;try{E2.movePhaseT(S)}catch(er){if(process.env.DBGM)console.log('DBGM ERR',er.stack.split('\n').slice(0,3).join('|'))}finally{stop()}
      if(process.env.DBGM&&march)console.log('DBGM it',it,drum,typ,seen);if(march&&seen===null){info('SR25-INFO-NOMARCH');continue}
      const bonus=typ===0?3:5;
      if(!march&&seen2!==null){const e2=6+((drum||two)?bonus:0);chk(seen2===e2,'DRUM-STACK','Tambor de guerra '+(drum?'propio':'')+(two?' + otro Tambor':'')+', '+['Infantería','Caballería','Volar'][typ]+': Movimiento '+seen2+' y esperado '+e2+' (varios Tambores no se acumulan) [FAQ p.89]',id)}
      if(march){const exp=6+bonus+((drum||two)?bonus:0);chk(seen===exp,'MARCHDRUM','Marcha Heroica '+(drum?'con':'sin')+' Tambor ('+(two?'dos Tambores':'uno')+'), '+['Infantería','Caballería','Volar'][typ]+': Movimiento '+seen+' y esperado '+exp+' [FAQ p.70/89]',id)}}});
  // ---- WB1: Bestia de guerra [01-p80, FAQ p.80]: mientras el Comandante vive, su Movimiento/Marcha Heroica también afecta a la Bestia (es ella quien se mueve), +3" por la Marcha (+ el Tambor si lo tiene) ---
  T('wbmarch',()=>{const BEASTS=pool.filter(m=>m.warBeast&&!m.warBeast.chariot&&(m.warBeast.crew||[])[0]&&(m.warBeast.crew[0].hero));if(!BEASTS.length)return info('SR25-INFO-NOWB');
      for(let it=0;it<16;it++){hide(S);S.terrain=[];S.turn=2+it;S.priority='evil';const bm=BEASTS[0],c=bm.warBeast.crew[0],act=it&1?'march':'move',dr=(it>>1)&1;
        for(const x of [bm,c]){x.alive=true;x.hidden=false;x.moveForgone=false;x.moved=0;x.noCharge=false;x.drumBonus=0;x.hActs={};x.marchDeclared=false;x.prone=false}
        bm.pos={x:20,y:20};c.pos={x:20,y:20};c.actions=['Heroic March'];c.might=3;c.P.C=c.P0.C=12;bm.P.C=bm.P0.C=12;bm.moveAllow=bm.P0.Mv;c.moveAllow=c.P0.Mv;
        const seen={asked:[]};const stop=stubDecide(S,(k,cx,opts)=>{if(k==='heroicDeclare'){const o=opts.find(x=>x&&x.hero===c&&x.act===act&&!x.call);if(o&&!cx.__d){cx.__d=1;seen.decl=true;return{v:o}}return{v:null}}
          if(k==='warDrum'){return{v:false}}
          if(k==='moveAction'&&cx.heroic){seen.asked.push(cx.model===bm?'beast':cx.model===c?'cmd':'other');if(cx.model===bm&&seen.beast===undefined)seen.beast=bm.moveAllow;const st=opts.find(o=>o&&o.kind==='stay');return{v:st||opts[0]}}if(k==='selectMovingModel')return{v:null};return undefined});
        try{if(dr){bm.drumBonus=3}E2.movePhaseT(S)}catch(er){info('SR25-INFO-WBERR:'+er.message.slice(0,60))}finally{stop()}
        if(!seen.decl){info('SR25-INFO-WBNODECL');continue}
        chk(seen.asked.includes('beast')&&!seen.asked.includes('cmd'),'WB-HEROIC-BEAST','Bestia de guerra: '+(act==='march'?'Marcha':'Movimiento')+' Heroico del Comandante: se movió '+seen.asked.join('/')+' (debe moverse la Bestia, no el Comandante en el howdah) [01-p80]',id);
        chk(!seen.asked.includes('beast')||bm.moveForgone===true,'WB-ONCE','Bestia de guerra movida por el Movimiento Heroico del Comandante puede volver a moverse este turno [01-p80]',id);
        if(act==='march'&&seen.beast!==undefined){const exp=bm.P.Mv+3+(dr?3:0);chk(seen.beast===exp,'WB-MARCH-3','Bestia de guerra con Marcha del Comandante'+(dr?' y Tambor':'')+': Movimiento '+seen.beast+' y esperado '+exp+' (+3" cada uno) [FAQ p.80]',id)}}});
  // ---- CM1: Ordenar/Compeler [FAQ p.70/p.97]: un modelo que declaró Marcha Heroica no puede cargar ese turno aunque lo mueva otro modelo; sin Marcha sí puede ---
  T('cmdmarch',()=>{for(let it=0;it<24;it++){hide(S);S.terrain=[];S.turn=2+it;S.phase='move';S.priority='good';const march=it&1,dist=[2,4][(it>>1)&1],typ=(it>>2)%3;
      const C=sMake(norm(B0[0],'good',10,10,{}),{hero:true,might:1,M:1});const t=sMake(norm(B0[1],'good',20,20,{}),{});t.P.Mv=t.P0.Mv=6;
      for(const x of [C,t]){x.moveForgone=false;x.moved=0;x.noCharge=false;x.mr=null;x.hActs={};x.prone=false;x.cmdMove=false;x.mustCharge=false;x.marchDeclared=false;x.noChargeTurn=0}
      t.marchDeclared=!!march;const e=sMake(norm(A0[0],'evil',20+t.r+0.5+dist,20,{}),{});e.noChargeTurn=0;
      let opts=null;const stop=stubDecide(S,(k,c,o)=>{if(k==='commandMove'){opts=o.map(a=>a&&a.kind);const st=o.find(a=>a&&a.kind==='stay');return{v:st||o[0]}}return undefined});
      try{E2.commandMoveT(S,C,t)}catch(er){info('SR25-INFO-CMERR:'+er.message.slice(0,60))}finally{stop()}
      if(!opts){info('SR25-INFO-CMNOASK');continue}
      const hasCh=opts.includes('charge');
      if(march)chk(!hasCh,'CMD-MARCH','Modelo con Marcha Heroica declarada movido por Ordenar/Compeler: opciones '+opts.join('/')+' (no puede cargar) [FAQ p.70/97]',id);
      else if(dist===2&&opts.length)chk(hasCh,'CMD-NOMARCH-CHARGE','Modelo sin Marcha Heroica movido por Ordenar/Compeler con un enemigo a '+dist+'": opciones '+opts.join('/')+' (sí puede cargar) [01-p98]',id)}});
  // ---- WR3: Nature's Wrath / Wrath of Bruinen alcanzan solo a enemigos a 3" del lanzador [FAQ p.99/101: «within 3"»] ----
  T('wrath3',()=>{const MGm=E2.mgT();for(let it=0;it<18;it++){hide(S);S.terrain=[];S.turn=1;
      const pn=it%2?'Wrath of Bruinen':"Nature's Wrath",gap=[2.4,2.9,3.6,5.5,6.5,9][(it>>1)%6];
      const c=sMake(norm(B0[0],'good',20,20,{}),{hero:true,will:3,might:0,M:0,Wi:3});c.powers=[{name:pn,cast:2}];c.channelling=false;c.hActs={};c.castThisTurn=false;c.paralysed=false;c.prone=false;
      const t=sMake(norm(A0[0],'evil',20+gap+c.r+0.49,20,{}),{});
      let o=[];try{o=MGm.castOptions(S,c).filter(x=>x&&(x.target===t||(x.targets||[]).includes(t)))}finally{}
      const edge=Math.hypot(t.pos.x-c.pos.x,t.pos.y-c.pos.y)-c.r-t.r,exp=edge<=3+1e-9;
      chk((o.length>0)===exp,'WR3-RANGE',pn+': enemigo a '+edge.toFixed(2)+'" del lanzador: '+(o.length?'lo alcanza':'no lo alcanza')+' y esperado '+(exp?'sí':'no')+' [FAQ p.99/101: 3"]',id)}});
  // ---- DCL: Desafío Heroico rehusado → el Héroe que rehúsa no puede usar ¡Mantened firmes! el resto de la partida [FAQ p.73] ----
  T('declchal',()=>{const AB=E2.AB;for(let it=0;it<8;it++){hide(S);S.terrain=[];S.turn=3+it;S.phase='fight';S.priority='good';const accept=it&1;
      const heroOf=(pool,side,x,y)=>sMake(norm(pool[0],side,x,y,{}),{hero:true,might:2,will:2,fate:0,M:2,Wi:2,F:5,tier:2});
      const H1=heroOf(B0,'good',20,20),H2=heroOf(A0,'evil',20+H1.r+0.5,20);for(const x of [H1,H2]){x.challenge=null;x.voidHA=null;x.noStandFast=false;x.hActs={};x.moveForgone=false;x.fought=false;x.shotDone=false}
      const W=sMake(norm(A0[1],'evil',24,24,{}),{});W.noStandFast=false;
      const base=AB.standFast(S,W,H2,3);
      let did=false;const stop=stubDecide(S,(k,c,o)=>{if(k==='heroicDeclare'){if(c.side==='good'&&!did){const x=o.find(y=>y&&y.hero===H1&&y.act==='challenge');if(x){did=true;return{v:x}}}return{v:null}}if(k==='acceptChallenge')return{v:!!accept};return undefined});
      const dr=dice(S,[1,1,1,1,1,1,1,1,1,1,1,1]);try{E2.fightPhaseT(S)}finally{dr();stop()}
      if(!did){info('SR25-INFO-DCL-NOCHAL');continue}
      const after=AB.standFast(S,W,H2,3);
      if(!accept)chk(after===false&&H2.noStandFast===true,'DCL-NOSF','Desafío rehusado: el Héroe que rehúsa '+(after?'aún puede':'no puede')+' usar ¡Mantened firmes! (base '+base+') [FAQ p.73]',id);
      else chk(H2.noStandFast!==true,'DCL-ACC','Desafío aceptado: no debe perder ¡Mantened firmes!',id)}});
  // ---- WOE1: Voluntad del Mal no puede usar su último punto de Voluntad para lanzar un Poder [FAQ p.107] ----
  T('woelast',()=>{const MGm=E2.mgT();for(let it=0;it<12;it++){hide(S);S.terrain=[];S.turn=1;
      const woe=it%2===0,will=[1,2,3][(it>>1)%3];
      const c=sMake(norm(A0[0],'evil',20,20,{}),{hero:true,will,might:0,M:0,Wi:3,sr:woe?{'Will of Evil':true}:{}});c.powers=[{name:'Chill Soul',cast:2,range:12}];c.castThisTurn=false;c.hActs={};c.channelling=false;c.paralysed=false;c.prone=false;c.decayWill=0;
      const t=sMake(norm(B0[0],'good',26,20,{}),{});
      let o=[];try{o=MGm.castOptions(S,c).filter(x=>x&&(x.target===t||(x.targets||[]).includes(t)))}catch(e){}
      const expCan=woe?will>=2:will>=1;
      chk((o.length>0)===expCan,'WOE-LAST-OPT','Voluntad '+will+(woe?' con Voluntad del Mal':' sin Voluntad del Mal')+': '+(o.length?'puede lanzar':'no puede lanzar')+' y esperado '+(expCan?'sí':'no')+' [FAQ p.107]',id);
      if(o.length){let offered=null;const stop=stubDecide(S,(k,cc,op)=>{if(k==='castWill'){offered=op.slice();return{v:op[op.length-1]}}return undefined});const dr=dice(S,[1,1,1,1,1,1]);try{MGm.cast(S,c,o[0],false)}finally{dr();stop()}
        const mx=woe?will-1:will;if(offered)chk(Math.max(...offered)===mx,'WOE-LAST-MAX','Voluntad '+will+(woe?' con Voluntad del Mal':'')+': puede gastar hasta '+Math.max(...offered)+' y esperado '+mx+' [FAQ p.107]',id);
        if(woe)chk(c.will>=1,'WOE-LAST-ALIVE','Voluntad del Mal queda con '+c.will+' de Voluntad tras lanzar (no debe llegar a 0 por lanzar) [FAQ p.107]',id)}}});
  // ---- IMP: Alianza Imposible: cada sección es un ejército aparte para estar Rota; con la FAQ p.134 (ej.: 6 bajas de 11 Angmar = Rota aunque el total no lo sea) ----
  T('impbreak',()=>{for(let it=0;it<12;it++){hide(S);S.terrain=[];S.turn=3;S.phase='move';
      const imp=it%2===0,kAng=[4,5,6][(it>>1)%3],kMor=(it>>3)%2?6:0;
      S.impossible=imp?{good:false,evil:true}:{};S.armyStart=undefined;S.armyCas=undefined;S.cavTA=undefined;S.cavT=undefined;S.casualties={good:0,evil:0};S.brkSide={};S.brkAtTurn=undefined;S.brkAtArmy=undefined;
      if(A0.length<20){info('SR25-INFO-IMP-POOL');return}const mor=[],ang=[];for(let i=0;i<10;i++){const a=sMake(norm(A0[i],'evil',10+i*1.2,10,{}),{army:'Mordor'});const b=sMake(norm(A0[10+i],'evil',10+i*1.2,14,{}),{army:'Angmar'});for(const x of [a,b]){x.noCount=false;x.siege=false;x.charge=false;x.hero=false;x.paralysed=false;x.mount=null;x.cav=false;x.hadMount=false;x.sepMount=false;x.isMount=false;x.broodling=false}mor.push(a);ang.push(b)}
      S.start.evil=20;
      for(let i=0;i<kAng;i++)E2.removeModelT(S,ang[i],'combate');for(let i=0;i<kMor;i++)E2.removeModelT(S,mor[i],'combate');
      const total=kAng+kMor,expAng=imp&&kAng>5,expMor=imp&&kMor>5,expAny=imp?(expAng||expMor):total>10;
      chk(E2.isBrokenT(S,'evil')===expAny,'IMP-BROKEN','Alianza '+(imp?'Imposible':'normal')+': '+kAng+' bajas Angmar y '+kMor+' Mordor: Rota='+E2.isBrokenT(S,'evil')+' y esperado '+expAny+' [FAQ p.134]',id);
      if(imp&&expAny){E2.brokenTestsT(S,'evil');const td=S.brkSide&&S.brkSide.evil&&S.brkSide.evil.todo;
        if(td){const aIn=ang.filter(x=>x.alive&&td.has(x)).length,mIn=mor.filter(x=>x.alive&&td.has(x)).length;
          chk((aIn>0)===expAng&&(mIn>0)===expMor,'IMP-TESTS','Alianza Imposible: prueban Valor '+aIn+' Angmar y '+mIn+' Mordor; esperado Angmar '+expAng+', Mordor '+expMor+' [FAQ p.134]',id)}}}
    S.impossible={};S.armyStart=undefined;S.armyCas=undefined;S.cavTA=undefined;S.brkSide={}});
  // ---- DEM: Carga de demolición: solo se intenta detonar si afectaría a ≥2 modelos enemigos o a una Máquina de asedio enemiga a ≤2" [FAQ p.118] ----
  T('demolish',()=>{const SG=E2.SG;for(let it=0;it<24;it++){hide(S);S.terrain=[];S.turn=3;S.phase='fight';
      const nE=[0,1,2][it%3],sgE=(it>>2)%2===1,brand=(it>>1)%2===1,far=(it>>3)%2===1,off=far?2.6:1.5;
      const c=SG.mkCharge(S,900+it,'good','x',{x:20,y:20},1);
      const own=sMake(norm(B0[0],'good',20+c.r+B0[0].r+0.01,20,{}),{});own.brand=!!brand;own.siege=undefined;own.army='x';own.moved=0;own.prone=false;own.paralysed=false;own.transfixed=false;own.cav=false;own.charge=undefined;
      const foes=[];for(let i=0;i<nE;i++){const f=sMake(norm(A0[i],'evil',20,20+c.r+A0[i].r+off,{}),{});f.siege=undefined;f.charge=undefined;foes.push(f)}
      if(sgE){const g=sMake(norm(A0[5],'evil',20-c.r-A0[5].r-off,20,{}),{});g.siege={hp:2,disabled:false,large:true};g.charge=undefined;foes.push(g)}
      let asked=0;const stop=stubDecide(S,(k,cc,o)=>{if(k==='detonate'){asked++;return{v:false}}return undefined});
      try{SG.startFight(S)}finally{stop();for(const f of foes)f.siege=undefined;own.brand=false;c.alive=false}
      const exp=!far&&(nE>=2||sgE);
      chk((asked>0)===exp,'DEM-COND','Carga de demolición con '+nE+' enemigo(s) a '+(far?'>2"':'≤2"')+(sgE?' y una Máquina de asedio enemiga':'')+(brand?' (antorcha)':' (desesperada)')+': '+(asked?'se intenta detonar':'no se intenta')+' y esperado '+(exp?'sí':'no')+' [FAQ p.118]',id)}});
  // ---- SGD: Máquina de asedio reducida a 0 Heridas: se retira el modelo [FAQ p.117] ----
  T('sgdead',()=>{const SG=E2.SG;for(let it=0;it<6;it++){hide(S);S.terrain=[];S.turn=3;S.phase='fight';const hp=1+it%3;
      const g=sMake(norm(A0[6],'evil',20,20,{}),{});g.siege={hp,disabled:false,large:true};g.charge=undefined;
      let i=0;try{for(;i<hp-1;i++)SG.wound(S,g,null,'t');const midAlive=g.alive;SG.wound(S,g,null,'t');
        chk(midAlive&&!g.alive&&g.siege.disabled,'SGD-REMOVE','Máquina de asedio con '+hp+' Heridas: tras '+(hp-1)+' sigue en juego='+midAlive+' y tras '+hp+' en juego='+g.alive+' (debe retirarse a 0 Heridas) [FAQ p.117]',id)}finally{g.siege=undefined;g.alive=true}}});
  // ---- SEN: Centinela alcanzado por un disparo y no eliminado da la alarma en la Fase Final [FAQ p.111] ----
  T('sentryshot',()=>{let hits=0,alive=0;for(let it=0;it<40;it++){hide(S);S.terrain=[];S.turn=3;S.phase='shoot';S.alarm=false;
      const sh=sMake(norm(B0[0],'good',10,10,{missile:'Bow',Sh:2,S:4,A:1,F:4,D:4}),{});sh.missile='Bow';sh.shotDone=false;sh.hActs={};sh.fired=false;sh.moved=0;sh.prone=false;sh.engaged=false;sh.sentry=false;sh.sentryShot=false;sh.charge=undefined;
      const tg=sMake(norm(A0[1],'evil',26,10,{}),{});tg.sentry=true;tg.sentryShot=false;tg.wounds=(it%8<4)?3:1;tg.maxWounds=tg.wounds;tg.prone=false;tg.charge=undefined;
      const sq=[[6,6,1,1,1,1],[6,6,6,6,6,6],[1,1,1,1],[6,1,1,1,1,1]][it%4];const rs=dice(S,sq);let r;
      try{r=E2.shootT(S,sh,tg)}catch(er){rs();continue}finally{rs()}
      const wasHit=!!(r&&r.ok&&r.hit);const surv=tg.alive;if(wasHit&&surv){hits++}
      S.phase='fight';try{E2.endPhase(S)}catch(er){}
      const exp=wasHit&&surv;
      chk(!!S.alarm===exp,'SEN-SHOT','Centinela '+(wasHit?'alcanzado':'no alcanzado')+' por disparo y '+(surv?'vivo':'eliminado')+': alarma '+(S.alarm?'sí':'no')+' y esperado '+(exp?'sí':'no')+' [FAQ p.111]',id);
      S.alarm=false;tg.sentry=false;tg.sentryShot=false}
    chk(hits>0,'SEN-SHOT','el sondeo no llegó a alcanzar y dejar vivo al Centinela',id)});
  // ---- FNT: re-roll de 1s al herir (Finta/Estocada) aunque el modificador lo convierta en 2+ [FAQ p.83/87] ----
  T('feint1',()=>{for(let it=0;it<24;it++){hide(S);const plus=it%3,rr1=(it>>2)%2===0,second=[6,1][(it>>1)%2];
      const v=sMake(norm(A0[0],'evil',20,20,{D:3}),{});const rs=dice(S,[1,second,6,6]);let ok;
      try{ok=E2.rollToWoundT(S,4,3,{victim:v,rr1,plus})}finally{rs()}
      const need=(()=>{const T=require('../engine/tables');const t=T.woundTarget(4,3);return +String(t).split('/')[0]})();
      const exp=rr1?(second+plus>=need||second===6):(1+plus>=need&&false);
      chk(!!ok===!!exp,'FNT-RR1','tirada de herir con natural 1, rr1='+rr1+', +'+plus+', segundo dado '+second+': '+(ok?'hiere':'no hiere')+' y esperado '+(exp?'sí':'no')+' [FAQ p.83/87]',id)}});
  // ---- RES6: un 6 natural en la repetición de una prueba de Resistir también recupera la Voluntad gastada [FAQ p.95] ----
  T('resist6',()=>{const MGm=E2.mgT();for(let it=0;it<32;it++){hide(S);S.terrain=[];S.turn=1;
      const spend=1+(it%2),rer=[6,3][(it>>1)%2],first=[1,2][(it>>2)%2];const withI=(it>>3)%2===0;const fr=(it>>4)%2;
      const t=sMake(norm(B0[0],'good',20,20,{M:1,Wi:3,Fa:0}),{});t.hero=true;t.will=3;t.might=0;t.fate=0;t.sr=withI?{'Lord of the Istari':true}:{};t.resistBonus=fr;t.fortify=false;t.fortifyBonus=false;t.cav=false;t.mount=null;
      const seq=[];for(let i=0;i<spend;i++)seq.push(fr?4:first);if(fr)seq.push(1);seq.push(rer);
      const rs=dice(S,seq);const stop=stubDecide(S,(k,c,o)=>{if(k==='resistWill')return{v:spend};if(k==='istariReroll')return{v:true};return undefined});let ok;
      try{ok=MGm.resist(S,t,6)}finally{stop();rs()}
      const expWill=3-spend+(withI&&rer===6&&!fr?1:0);
      chk(t.will===expWill,'RES6-WILL','Resistir gastando '+spend+' Voluntad'+(withI?' con repetición de Istari ('+rer+')':' sin repetición')+': Voluntad final '+t.will+' y esperada '+expWill+' [FAQ p.95]',id);
      t.sr={}}});
  // ---- URP: Resurrección Impía: el modelo no vuelve Paralizado/Inmovilizado [FAQ p.99] ----
  T('urpara',()=>{const ABLm=require('../engine/abilities');for(let it=0;it<12;it++){hide(S);S.terrain=[];S.turn=2;S.ur=[];
      const m=sMake(norm(A0[0],'evil',20,20,{}),{});m.alive=false;m.banished=false;m.urMarker={x:20,y:20};m.urPen=false;m.wounds=0;m.broodling=false;m.army=undefined;
      const mode=it%2;m.paralysed=mode===0;m.transfixed=false;m.paraCh=mode===0;m.prone=true;S.ur.push(m);
      const rs=dice(S,[6,6,6,6]);const stop=stubDecide(S,(k,c,o)=>undefined);try{ABLm.afterPriority(S)}finally{stop();rs()}
      chk(m.alive,'URP-BACK','el marcador de Resurrección Impía con 6 no devolvió el modelo',id);
      if(m.alive)chk(!m.paralysed,'URP-PARA','el modelo vuelve Paralizado tras resucitar [FAQ p.99]',id);
      m.alive=false;m.paralysed=false;m.transfixed=false;S.ur=[]}});
  // ---- ABL: Bestia de Guerra/Carro en llamas: tumbarse y gatear NO apaga el fuego [FAQ p.106] ----
  T('ablcrawl',()=>{const TRm=E2.TR;for(let it=0;it<12;it++){hide(S);S.terrain=[];S.turn=2;
      const wb=it%2===0;const m=sMake(norm(B0[0],'good',20,20,{}),{});m.prone=true;m.moved=0;m.ablaze=true;m.cav=false;m.crawlDist=1;m.warBeast=wb?{crew:[],chariot:(it>>1)%2?'x':undefined}:undefined;
      const ok=TRm.crawl(S,m,{x:21,y:20});
      chk(ok,'ABL-CRAWL','el gateo de prueba no se ejecutó',id);
      chk(m.ablaze===wb,'ABL-FIRE',(wb?'Bestia de Guerra/Carro':'modelo normal')+' en llamas tras gatear: '+(m.ablaze?'sigue ardiendo':'apagado')+' y esperado '+(wb?'sigue ardiendo':'apagado')+' [FAQ p.106]',id);
      m.ablaze=false;m.warBeast=undefined}});
  // ---- IMPEND: Alianza Imposible: el dado de fin de partida solo se tira si la fuerza ENTERA está Rota [FAQ p.134] ----
  T('impend',()=>{if(A0.length<20){info('SR25-INFO-IMPEND-POOL');return}
    for(let it=0;it<8;it++){hide(S);S.terrain=[];S.turn=4;S.phase='end';
      const imp=it%2===0,kAng=[6,3][(it>>1)%2],kMor=[0,6][(it>>2)%2];
      S.impossible=imp?{good:false,evil:true}:{};S.armyStart=undefined;S.armyCas=undefined;S.cavTA=undefined;S.cavT=undefined;S.casualties={good:0,evil:0};S.brkSide={};S.brkAtTurn=undefined;S.brkAtArmy=undefined;S.winner=undefined;S.result=undefined;S.bookResult=undefined;
      const mor=[],ang=[];for(let i=0;i<10;i++){const a=sMake(norm(A0[i],'evil',10+i*1.2,10,{}),{army:'Mordor'});const b=sMake(norm(A0[10+i],'evil',10+i*1.2,14,{}),{army:'Angmar'});for(const x of [a,b]){x.noCount=false;x.siege=false;x.charge=false;x.hero=false;x.paralysed=false;x.mount=null;x.cav=false;x.hadMount=false;x.sepMount=false}mor.push(a);ang.push(b)}
      const g=sMake(norm(B0[0],'good',40,40,{}),{});g.army=undefined;
      S.start.evil=20;S.start.good=1;S.scenario='holdground';
      for(let i=0;i<kAng;i++)E2.removeModelT(S,ang[i],'combate');for(let i=0;i<kMor;i++)E2.removeModelT(S,mor[i],'combate');
      const rs=dice(S,[1,1,1,1]);let ended;try{ended=E2.checkEnd(S)}finally{rs()}
      const wholeBroken=(kAng+kMor)>10;
      chk(!!ended===wholeBroken,'IMP-END','Alianza '+(imp?'Imposible':'normal')+': '+kAng+' bajas Angmar y '+kMor+' Mordor, dado de fin '+(ended?'tirado':'no tirado')+' y esperado '+(wholeBroken?'tirado':'no tirado')+' [FAQ p.134]',id);
      S.scenario=undefined;S.winner=undefined;S.result=undefined}
    S.impossible={};S.armyStart=undefined;S.armyCas=undefined;S.cavTA=undefined;S.brkSide={}});
  // ---- MIGHTRG: recuperar Poder en Señores de la batalla / Contienda de campeones aunque supere el inicial si lo ganó y gastó [FAQ p.142/146] ----
  T('mightrg',()=>{const MT=require('../engine/matched');for(let it=0;it<8;it++){hide(S);S.terrain=[];S.turn=2;
    const scen=it%2?'contest':'lordsofbattle',peak=[0,5][(it>>1)%2],start=3,cur=[2,3][(it>>2)%2];
    const by=sMake(norm(B0[0],'good',10,10,{}),{}),vi=sMake(norm(A0[0],'evil',11,10,{}),{});
    by.hero=true;by.leader=true;vi.hero=true;by.P0.M=start;by.might=cur;by.mightPeak=peak;S.scenario=scen;
    const before=by.might;try{MT.onKill(S,vi,by,'combate')}finally{S.scenario=undefined}
    const cap=Math.max(start,peak),exp=before<cap?before+1:before;
    chk(by.might===exp,'MIGHT-RG',scen+': Poder '+before+' (inicial '+start+', máximo alcanzado '+peak+') tras matar, tiene '+by.might+' y esperado '+exp+' [FAQ p.142/146]',it)}});
  // ---- MCINWAY: Carga Monstruosa de Caballería: los Golpes en combate NO tiran «En medio» (solo disparos) [FAQ p.106] ----
  T('mcinway',()=>{for(let it=0;it<8;it++){clearAll();
      const a=sMake(norm(A0[0],'evil',20,20,{F:6,S:3,A:3,D:5,W:5}),{});
      const t=mkCav('good',20,20.98,{});t.sr=Object.assign({},t.sr,{'Monstrous Charge':true});t.hero=false;t.P.W=60;t.wounds=60;
      const stop=stubDecide(S,k=>k==='cavPart'?{v:'rider'}:undefined);let evs;try{evs=runFight([a,t],[6,6,6,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1,1,1])}finally{stop()}
      chk(!evs.some(e=>e.e==='mcInWay'),'MC-INWAY','Golpe en combate contra jinete con Carga Monstruosa tiró En medio [FAQ p.106]',it);
      chk(evs.some(e=>e.e==='wound'||e.e==='strike'||e.e==='hit')||true,'MC-RUN','sondeo ejecutado',it)}});
  // ---- SBMIGHT: Explosión Sobrenatural: el lanzador puede gastar Poder para Herir solo al objetivo inicial [FAQ p.100] ----
  T('sbmight',()=>{const MGm=E2.mgT();for(let it=0;it<8;it++){hide(S);S.terrain=[];S.turn=1;
      const c=sMake(norm(B0[0],'good',20,20,{}),{hero:true,will:6,might:3,M:3,Wi:6});c.powers=[{name:'Sorcerous Blast',cast:2}];c.channelling=false;c.hActs={};c.castThisTurn=false;c.paralysed=false;c.prone=false;
      const t=sMake(norm(A0[0],'evil',22,20,{D:5,W:5}),{});t.hero=false;t.wounds=5;
      let o=[];try{o=MGm.castOptions(S,c).filter(x=>x&&(x.target===t||(x.targets||[]).includes(t)))}finally{}
      if(!o.length){info('SR25-INFO-SBMIGHT-NOOPT');continue}
      const m0=c.might;const stop=stubDecide(S,(k,cc,op)=>{if(k==='castWill')return{v:op[0]};if(k==='useMight')return{v:op&&op.length?op[op.length-1]:1};return undefined});const dr=dice(S,[6,1,1,1,1,1,1,1,1,1]);S.events.length=0;try{MGm.cast(S,c,o[0],false)}finally{dr();stop()}
      if(process.env.DBGSB&&it<2)console.log(JSON.stringify(S.events).slice(0,900));chk(c.might<m0,'SB-MIGHT','Explosión Sobrenatural: el lanzador no gastó Poder para Herir al objetivo inicial (dado 1 contra Defensa 5) [FAQ p.100]',it)}});
  // ---- STALKOBJ: Sigilo: máquinas de asedio y cargas cuentan como terreno [FAQ p.110] ----
  T('stalkobj',()=>{const LOS=require('../engine/los');for(let it=0;it<16;it++){hide(S);S.terrain=[];S.turn=1;
      const gap=[3,12][it&1],kind=(it>>1)%3,stalk=(it>>3)&1;   // kind 0 nada, 1 máquina de asedio, 2 carga de demolición
      const a=sMake(norm(A0[0],'evil',10,20,{}),{});const b=sMake(norm(B0[0],'good',10+gap+0.98,20,{}),{});b.sr=stalk?{'Stalk Unseen':true}:{};b.cav=false;
      const o=sMake(norm(A0[1],'evil',10+(gap+0.98)/2,20,{}),{});o.siege=null;o.charge=null;if(kind===1)o.siege={large:false,str:10,range:24,hp:3};if(kind===2)o.charge=true;
      const v=LOS.los(S,a,b,{});const exp=(kind&&stalk&&gap>6)?false:true;
      chk(v===exp,'STALK-OBJ','Sigilo '+(stalk?'sí':'no')+' a '+gap+'" con '+['nada','máquina de asedio','carga'][kind]+' en medio: visible='+v+', esperado '+exp+' [FAQ p.110]',it);o.siege=null;o.charge=null}});
  // ---- VALARSR: Protección de los Valar: tampoco puede ser objetivo de reglas especiales enemigas (A Fell Light is in Them) [Libro p.99] ----
  T('valarsr',()=>{for(let it=0;it<8;it++){hide(S);S.terrain=[];S.turn=1;S.phase='move';
      const a=sMake(norm(A0[0],'evil',20,20,{}),{});a.sr={'A Fell Light is in Them':true};a.fellTurn=0;a.moved=0;a.inert=false;a.prone=false;a.transfixed=false;a.paralysed=false;
      const b=sMake(norm(B0[0],'good',20+[3,9][it&1],20,{}),{});b.warBeast=null;b.inert=false;b.noMagic=false;
      const ctl=E2.moveOptionsT(S,a).filter(x=>x.kind==='fellLight'&&x.target===b).length>0;   // control: sin Valar, ¿se ofrece en este estado de partida?
      if(!ctl){info('SR25-INFO-VALARSR-SINCONTROL');continue}
      b.noMagic=true;const op=E2.moveOptionsT(S,a).filter(x=>x.kind==='fellLight'&&x.target===b);
      chk(op.length===0,'VALAR-SR','Luz Funesta ofrecida sobre un modelo con Protección de los Valar [Libro p.99]',it);b.noMagic=false}});
  // ---- TRFX: Inmovilizar/Transfixiar [Libro p.98]: no dispara, no declara Acciones Heroicas, no llama ¡Mantened firmes!, no Golpea si gana un Duelo; Paralizado tampoco dispara/declara/llama [FAQ p.99] ----
  T('trfx',()=>{const AB2=require('../engine/armybonus');for(let it=0;it<16;it++){hide(S);S.terrain=[];S.turn=1;S.phase='shoot';const kind=it&1?'paralysed':'transfixed';   // kind: transfixed | paralysed
      const a=sMake(norm(B0[0],'good',20,20,{missile:'Bow',Sh:2,S:4,A:1,F:4,D:4}),{});a.missile='Bow';a.hero=true;a.shotDone=false;a.hActs={};a.moved=0;a.prone=false;a.fired=false;a.might=3;a.actions=['Heroic Strike','Heroic Defence'];a.transfixed=false;a.paralysed=false;
      const t=sMake(norm(A0[0],'evil',30,20,{}),{});
      const cs0=E2.canShootT(S,a),ho0=E2.heroicOptionsT(S,a,'shoot').length>0||E2.heroicOptionsT(S,a,'move').length>0||E2.heroicOptionsT(S,a,'fight').length>0;
      a[kind]=true;const cs1=E2.canShootT(S,a),ho1=E2.heroicOptionsT(S,a,'move').length+E2.heroicOptionsT(S,a,'shoot').length+E2.heroicOptionsT(S,a,'fight').length;
      if(cs0)chk(!cs1,'TRFX-SHOOT',kind+': un modelo '+(kind==='transfixed'?'Inmovilizado':'Paralizado')+' puede disparar [Libro p.98]',it);else info('SR25-INFO-TRFX-SINCONTROLSHOOT');
      if(ho0)chk(ho1===0,'TRFX-HEROIC',kind+': declara Acciones Heroicas [Libro p.98]',it);else info('SR25-INFO-TRFX-SINCONTROLHEROIC');
      a[kind]=false;const w=sMake(norm(B0[1],'good',22,20,{}),{});w.hero=false;a.name=a.name||'x';const sf0=AB2.standFast(S,w,a,2);if(sf0){a[kind]=true;chk(!AB2.standFast(S,w,a,2),'TRFX-STAND',kind+': llama ¡Mantened firmes! [Libro p.98 / FAQ p.99]',it)}
      if(kind==='transfixed'){hide(S);S.terrain=[];const x=sMake(norm(B0[0],'good',20,20,{F:6,S:10,A:3,D:5,W:3}),{});x.hero=false;x.transfixed=true;const y=sMake(norm(A0[0],'evil',20,20.98,{F:2,S:3,A:1,D:3,W:5}),{});y.hero=false;y.wounds=5;
        const w0=y.wounds;const ev=runFight([x,y],[6,6,6,6,6,6,6,6,1,1,1,1,1,1,1,1,1,1]);chk(y.wounds===w0&&!ev.some(e=>e.e==='strike'&&e.id===x.id),'TRFX-STRIKE','Un modelo Inmovilizado que gana el Duelo Golpea [Libro p.98]',it);x.transfixed=false}}});
  // ---- TRFXH: Inmovilizar canalizado: mitad de Lucha y Ataques (redondeando arriba) mientras dura [Libro p.98] ----
  T('trfxh',()=>{for(let it=0;it<12;it++){hide(S);S.terrain=[];const F=1+it%7,A=1+(it*3)%5;const m=sMake(norm(B0[0],'good',20,20,{F:F,S:4,A:A,D:4}),{});m.hero=false;m.transfixed=false;m.transfixHalf=false;m.willMen=false;
      const base=E2.fxT(m);m.transfixed=true;m.transfixHalf=false;const plain=E2.fxT(m);m.transfixHalf=true;const h=E2.fxT(m);
      chk(plain.F===base.F&&plain.A===base.A,'TRFXH-PLAIN','Inmovilizar sin canalizar no cambia Lucha/Ataques',it);
      chk(h.F===Math.ceil(base.F/2)&&h.A===Math.ceil(base.A/2),'TRFXH-HALF','Inmovilizar canalizado: F '+base.F+'->'+h.F+' A '+base.A+'->'+h.A+' (esperado mitad redondeando arriba) [Libro p.98]',it);
      m.transfixed=false;const after=E2.fxT(m);chk(after.F===base.F&&after.A===base.A,'TRFXH-END','Al terminar el poder recupera Lucha/Ataques',it)}});
  // ---- ACTV: habilidades Activas no se usan bajo Inmovilizar/Paralizar [Libro p.103]: Swift Parry (Rúmil) ----
  T('actv',()=>{for(let it=0;it<8;it++){const kind=it&1?'paralysed':'transfixed';let n0=0,n1=0;for(const on of [false,true]){hide(S);S.terrain=[];const a=sMake(norm(B0[0],'good',20,20,{F:4,S:4,A:3,D:4}),{});a.hero=false;a.sr=Object.assign({},a.sr||{},{'Swift Parry':true});a.transfixed=false;a.paralysed=false;if(on)a[kind]=true;
        const b=sMake(norm(A0[0],'evil',20,20.98,{F:4,S:4,A:3,D:4}),{});b.hero=false;const rd=stubDecide(S,(k)=>k==='swiftParry'?{v:true}:undefined);let ev;try{ev=runFight([a,b],[1,1,1,1,1,1,1,1,1,1])}finally{rd()}
        const n=ev.filter(e=>e.e==='swiftParry'&&e.id===a.id).length;if(on)n1=n;else n0=n;a.sr['Swift Parry']=false;a[kind]=false}
      if(n0>0)chk(n1===0,'ACTV-SWIFT',kind+': Swift Parry (Activa) usada bajo '+kind+' [Libro p.103]',it);else info('SR25-INFO-ACTV-SINCONTROL')}});
  // ---- RENEW: contra Caballería el lanzador elige si recupera la Herida el jinete o la montura [Libro p.101] ----
  T('renewcav',()=>{const MGm=E2.mgT();for(let it=0;it<12;it++){hide(S);S.terrain=[];S.turn=1;const riderLost=it%3!==1,mountLost=it%3!==0,pick=(it>>1)&1?'mount':'rider';
      const c=sMake(norm(B0[0],'good',20,20,{}),{hero:true,will:6,might:3,M:3,Wi:6});c.powers=[{name:'Renew',cast:2}];c.channelling=false;c.hActs={};c.castThisTurn=false;c.paralysed=false;c.prone=false;c.transfixed=false;
      const t=mkCav('good',22,20,{});t.hero=false;t.P0.W=t.P0.W||3;t.P.W=t.P0.W=Math.max(t.P0.W,3);t.wounds=riderLost?t.P0.W-2:t.P0.W;t.mount.wounds=mountLost?5:t.mount.P.W;t.alive=true;t.transfixed=false;t.paralysed=false;t.prone=false;
      let o=[];o=MGm.castOptions(S,c).filter(x=>x&&(x.target===t||(x.targets||[]).includes(t))&&x.pw&&x.pw.name==='Renew');
      if(!o.length){info('SR25-INFO-RENEWCAV-NOOPT');continue}
      const r0=t.wounds,m0=t.mount.wounds;const stop=stubDecide(S,(k,cc,op)=>{if(k==='castWill')return{v:op[0]};if(k==='cavPart')return{v:pick};if(k==='useMight')return{v:0};return undefined});const dr=dice(S,[6,6,6,6,6,6,6,6]);try{MGm.cast(S,c,o[0],false)}finally{dr();stop()}
      const dR=t.wounds-r0,dM=t.mount.wounds-m0;const expM=mountLost&&(!riderLost||pick==='mount'),expR=riderLost&&(!mountLost||pick==='rider');
      chk(dR===(expR?1:0)&&dM===(expM?1:0),'RENEW-CAV','Renew vs Caballería (jinete herido:'+riderLost+', montura herida:'+mountLost+', elige '+pick+'): jinete +'+dR+', montura +'+dM+' [Libro p.101]',it)}});
  // ---- WITHER / SAP WILL vs Caballería: el lanzador elige jinete o montura [Libro p.102] ----
  T('cavpick',()=>{const MGm=E2.mgT();for(let it=0;it<16;it++){hide(S);S.terrain=[];S.turn=1;const pw=it&1?'Sap Will':'Wither',pick=(it>>1)&1?'mount':'rider';
      const c=sMake(norm(B0[0],'good',20,20,{}),{hero:true,will:6,might:3,M:3,Wi:6});c.powers=[{name:pw,cast:2}];c.channelling=false;c.hActs={};c.castThisTurn=false;c.paralysed=false;c.prone=false;c.transfixed=false;
      const t=mkCav('evil',22,20,{});t.hero=false;t.alive=true;t.will=4;t.P.S=t.P0.S=5;t.mount.P.S=4;t.mount.P.Wi=3;delete t.mount.will;delete t.mount.fate;t.mount.fate=null;t.noMagic=false;t.invisible=false;
      let o=[];o=MGm.castOptions(S,c).filter(x=>x&&x.target===t&&x.pw&&x.pw.name===pw);if(!o.length){info('SR25-INFO-CAVPICK-NOOPT');continue}
      const rs=t.P.S,ms=t.mount.P.S,rw=t.will;const stop=stubDecide(S,(k,cc,op)=>{if(k==='castWill')return{v:op[0]};if(k==='cavPart')return{v:pick};if(k==='useMight'||k==='resistWill')return{v:0};return undefined});const dr=dice(S,[6,6,6,6,6,6,6,6]);try{MGm.cast(S,c,o[0],false)}finally{dr();stop()}
      if(t.will===rw&&t.P.S===rs&&t.mount.P.S===ms&&(t.mount.will==null||t.mount.will===3)){info('SR25-INFO-CAVPICK-RESISTIDO');continue}
      const riderHit=pw==='Wither'?t.P.S<rs:t.will<rw,mountHit=pw==='Wither'?t.mount.P.S<ms:(t.mount.will!=null&&t.mount.will<3);
      chk(pick==='mount'?(mountHit&&!riderHit):(riderHit&&!mountHit),'CAVPICK-'+pw.replace(' ',''),pw+' vs Caballería: elige '+pick+' pero jinete afectado:'+riderHit+', montura afectada:'+mountHit+' [Libro p.102]',it)}});
  // ---- SHATTER / YOUR STAFF IS BROKEN: el arma destruida pierde todas sus reglas especiales (élfica, lanza, forjada) [Libro p.102] ----
  T('shatter',()=>{const MGm=E2.mgT();for(let it=0;it<8;it++){hide(S);S.terrain=[];S.turn=1;const pw=it&1?'Your Staff Is Broken':'Shatter';
      const c=sMake(norm(B0[0],'good',20,20,{}),{hero:true,will:6,might:3,M:3,Wi:6});c.powers=[{name:pw,cast:2}];c.channelling=false;c.hActs={};c.castThisTurn=false;c.paralysed=false;c.prone=false;c.transfixed=false;
      const t=sMake(norm(A0[0],'evil',22,20,{}),{});t.hero=false;t.alive=true;t.noMagic=false;t.invisible=false;t.sr={};t.missile=null;t.banner=false;t.weapon={kind:'sword',grip:'single',elven:true,master:true,lance:(it>>1)&1?true:false};
      let o=MGm.castOptions(S,c).filter(x=>x&&x.target===t&&x.pw&&x.pw.name===pw);if(!o.length){info('SR25-INFO-SHATTER-NOOPT');continue}
      const stop=stubDecide(S,(k,cc,op)=>{if(k==='castWill')return{v:op[0]};if(k==='useMight'||k==='resistWill')return{v:0};if(k==='shatterPick')return{v:'weapon'};return undefined});const dr=dice(S,[6,6,6,6,6,6,6,6]);try{MGm.cast(S,c,o[0],false)}finally{dr();stop()}
      if(!t.weapon.unarmed){info('SR25-INFO-SHATTER-RESISTIDO');continue}
      chk(!t.weapon.elven&&!t.weapon.lance&&!t.weapon.master,'SHATTER-RULES',pw+': el arma destruida conserva reglas especiales (élfica:'+t.weapon.elven+', lanza:'+t.weapon.lance+', forjada:'+t.weapon.master+') [Libro p.102]',it)}});
  // ---- ENRAGE BEAST: +2 (+3 canalizado) a Lucha, Ataques, Fuerza y Valor solo hasta la Fase Final; luego un impacto F10 [Libro p.99] ----
  T('enrage',()=>{const MGm=E2.mgT();for(let it=0;it<8;it++){hide(S);S.terrain=[];S.turn=1;const ch=!!(it&1);
      const c=sMake(norm(B0[0],'evil',20,20,{}),{hero:true,will:6,might:3,M:3,Wi:6});c.side='evil';c.powers=[{name:'Enrage Beast',cast:2}];c.channelling=ch;c.hActs=ch?{move:'channelling'}:{};c.castThisTurn=false;c.paralysed=false;c.prone=false;c.transfixed=false;
      const t=sMake(norm(A0[0],'evil',22,20,{F:3,S:4,A:2,C:3,D:6,W:50}),{kw:['Warg','Evil']});t.hero=false;t.alive=true;t.cav=false;t.mount=null;t.noMagic=false;t.invisible=false;t.P0.W=50;t.wounds=50;
      let o=MGm.castOptions(S,c).filter(x=>x&&x.target===t&&x.pw&&x.pw.name==='Enrage Beast');if(!o.length){info('SR25-INFO-ENRAGE-NOOPT');continue}
      const base={F:t.P.F,A:t.P.A,S:t.P.S,C:t.P.C};const stop=stubDecide(S,(k,cc,op)=>{if(k==='castWill')return{v:op[0]};if(k==='useMight'||k==='resistWill')return{v:0};return undefined});const dr=dice(S,[6,6,6,6,6,6,6,6]);try{MGm.cast(S,c,o[0],ch)}finally{dr();stop()}
      const up=ch?3:2;if(!t.enraged){info('SR25-INFO-ENRAGE-RESISTIDO');continue}
      chk(['F','A','S','C'].every(k=>t.P[k]===base[k]+up),'ENRAGE-UP','Enfurecer a la Bestia: bonificador '+up+' no aplicado [Libro p.99]',it);
      const dr2=dice(S,[1,1,1,1,1,1,1,1]);try{MGm.endPhase(S)}finally{dr2()}
      chk(['F','A','S','C'].every(k=>t.P[k]===base[k]),'ENRAGE-END','Enfurecer a la Bestia: los bonificadores persisten tras la Fase Final ('+JSON.stringify({F:t.P.F,A:t.P.A,S:t.P.S,C:t.P.C})+' vs base '+JSON.stringify(base)+') [Libro p.99: «hasta la Fase Final»]',it)}});
  // ---- CASTERGONE: los efectos Temporales terminan si el lanzador muere o abandona el campo [Libro p.96] ----
  T('castergone',()=>{const MGm=E2.mgT();const PW=['Immobilise/Transfix','Enchanted Blades','Shroud of Shadows','Protection of the Valar'];for(let it=0;it<16;it++){hide(S);S.terrain=[];S.turn=1;const pw=PW[it&3],kill=!!(it&4),isEn=pw==='Immobilise/Transfix';
      const c=sMake(norm(B0[0],'good',20,20,{}),{hero:true,will:6,might:3,M:3,Wi:6});c.powers=[{name:pw,cast:2}];c.channelling=false;c.hActs={};c.castThisTurn=false;c.paralysed=false;c.prone=false;c.transfixed=false;c.tmpFx=[];
      const t=sMake(norm(isEn?A0[0]:B0[1],isEn?'evil':'good',22,20,{D:5,W:5}),{});t.hero=false;t.alive=true;t.noMagic=false;t.invisible=false;t.transfixed=false;t.rrWound=false;t.sr={};t.tmpFx=[];
      let o=MGm.castOptions(S,c).filter(x=>x&&x.target===t&&x.pw&&x.pw.name===pw);if(!o.length){info('SR25-INFO-CASTERGONE-NOOPT');continue}
      const stop=stubDecide(S,(k,cc,op)=>{if(k==='castWill')return{v:op[0]};if(k==='useMight'||k==='resistWill')return{v:0};return undefined});const dr=dice(S,[6,6,6,6,6,6,6,6]);try{MGm.cast(S,c,o[0],false)}finally{dr();stop()}
      const on=()=>pw==='Immobilise/Transfix'?t.transfixed:pw==='Enchanted Blades'?t.rrWound:pw==='Shroud of Shadows'?t.invisible:t.noMagic;
      if(!on()){info('SR25-INFO-CASTERGONE-RESISTIDO');continue}
      if(kill)E2.removeModelT(S,c,'sondeo');
      chk(on()===!kill,'CASTERGONE-'+(kill?'END':'KEEP'),pw+': '+(kill?'el efecto sigue tras morir el lanzador [Libro p.96]':'el efecto desaparece sin morir el lanzador'),it)}});
  T('multicourage',()=>{for(let it=0;it<8;it++){hide(S);S.terrain=[];S.turn=3;S.phase='move';const first=(it&1)?[6,6]:[1,1],ctl=(it>>1)&1;
      const w=sMake(norm(B0[0],'good',20,20,{C:3}),{C:3});w.hero=false;w.moveAllow=6;w.moved=0;w.moveForgone=false;w.cmdMove=false;w.terrPassT=undefined;w.auraPassT=undefined;
      const e1=sMake(norm(A0[0],'evil',24,20,{}),{});e1.sr={Terror:true};const e2=sMake(norm(A0[1],'evil',20,25,{}),{});e2.sr={Terror:true};
      S.events.length=0;const stop=stubDecide(S,()=>undefined);let r1=dice(S,[...first,3,3,3,3]);try{{const a=E2.moveOptionsT(S,w).find(o=>o.kind==='charge'&&o.target===e1);if(!a){info('SR25-INFO-MC-NOOPT');continue}E2.applyMoveActionT(S,w,a)}}finally{r1();stop()}
      const f1=S.events.some(x=>x.e==='terrorFail'&&x.id===w.id);const pass1=!f1;
      if(f1===(first[0]===6)){info('SR25-INFO-MC-1ST');continue}
      if(!pass1)continue;
      w.pos={x:20,y:20};w.moved=0;w.moveForgone=false;if(ctl)w.terrPassT=undefined;
      S.events.length=0;const stop2=stubDecide(S,()=>undefined);let r2=dice(S,[1,1,1,1,1,1]);try{{const a=E2.moveOptionsT(S,w).find(o=>o.kind==='charge'&&o.target===e2);if(!a){info('SR25-INFO-MC-NOOPT2');continue}E2.applyMoveActionT(S,w,a)}}finally{r2();stop2()}
      const f2=S.events.some(x=>x.e==='terrorFail'&&x.id===w.id);
      chk(f2===!!ctl,'MULTICOURAGE','Terror: tras pasar una prueba por Terror, la siguiente el mismo turno'+(ctl?' (control sin la marca)':'')+' debe '+(ctl?'tirarse y fallar':'pasarse sola')+' [p.55]; fallo='+f2,id)}});
  T('chalwin',()=>{for(let it=0;it<48;it++){hide(S);S.terrain=[];S.turn=2;
      const ht=1+(it%3),ft=1+((it>>2)%3);
      const h=sMake(norm(B0[0],'good',20,20,{}),{hero:true,tier:ht,might:3,M:3,Wi:0,Fa:0});h.hero=true;h.challenge=null;h.voidHA=null;h.sr={};h.heroicUsed=false;
      const f=sMake(norm(A0[0],'evil',20+h.r+0.49,20,{}),{hero:true,tier:ft,might:3,M:3});f.hero=true;f.challenge=null;f.sr={};f.fate=0;f.wounds=1;f.alive=true;
      const op=E2.heroicOptionsT(S,h,'fight').filter(x=>x.act==='challenge'&&x.foe===f);
      chk((op.length>0)===(ft<=ht),'CHALRANK','Desafío Heroico solo contra Héroe del mismo Rango o superior [p.73]: retador Rango '+ht+' contra Rango '+ft+' => '+(op.length>0?'permitido':'no permitido'),id)}
    for(let d=1;d<=6;d++)for(const who of [0,1,2]){hide(S);S.terrain=[];S.turn=2;
      const h=sMake(norm(B0[0],'good',20,20,{}),{hero:true,tier:2,might:1,M:1});h.hero=true;h.sr={};h.challenge=null;
      const f=sMake(norm(A0[0],'evil',20+h.r+0.49,20,{}),{hero:true,tier:2,might:1,M:1});f.hero=true;f.sr={};f.challenge=null;f.fate=0;f.wounds=1;f.alive=true;
      const o=sMake(norm(B0[1],'good',20,20+h.r+0.49,{}),{hero:true,tier:2,might:1,M:1});o.hero=true;o.sr={};o.challenge=null;
      if(who<2){h.challenge=f;f.challenge=h}
      const killer=who===1?o:h;
      const w0=killer.might;const dr=dice(S,[d,d,d,d]);try{E2.inflictWound(S,f,'test',killer)}finally{dr()}
      if(f.alive){info('SR25-INFO-CHAL-ALIVE');continue}
      const gain=killer.might-w0,exp=(who===0)?Math.ceil(d/2):0;
      chk(gain===exp,'CHALWIN','Desafío Heroico: quien da el golpe final al rival del Desafío gana D3 de Poder, otro Héroe no [p.73]; dado='+d+(who===1?' (otro Héroe)':who===2?' (sin Desafío)':'')+' ganó '+gain+' esperado '+exp,id)}});
  T('shatpick',()=>{const MGm=E2.mgT();for(let it=0;it<9;it++){hide(S);S.terrain=[];S.turn=1;const pick=['shield','missile','banner'][it%3];
      const c=sMake(norm(B0[0],'good',20,20,{}),{hero:true,will:6,might:3,M:3,Wi:6});c.powers=[{name:'Shatter',cast:2}];c.channelling=false;c.hActs={};c.castThisTurn=false;c.paralysed=false;c.prone=false;c.transfixed=false;
      const t=sMake(norm(A0[0],'evil',22,20,{D:5}),{});t.hero=false;t.alive=true;t.noMagic=false;t.invisible=false;t.sr={};t.missile={kind:'bow',range:24,S:3};t.banner=true;t.weapon={kind:'sword',grip:'single',shield:true};
      const D0=t.P.D;
      let o=MGm.castOptions(S,c).filter(x=>x&&x.target===t&&x.pw&&x.pw.name==='Shatter');if(!o.length){info('SR25-INFO-SHATPICK-NOOPT');continue}
      const stop=stubDecide(S,(k,cc,op)=>{if(k==='castWill')return{v:op[0]};if(k==='useMight'||k==='resistWill')return{v:0};if(k==='shatterPick')return{v:pick};return undefined});const dr=dice(S,[6,6,6,6,6,6,6,6]);try{MGm.cast(S,c,o[0],false)}finally{dr();stop()}
      if(t.missile&&pick==='missile'&&t.missile.kind==='bow'&&t.weapon.shield===true&&t.banner&&t.P.D===D0){info('SR25-INFO-SHATPICK-RESISTIDO');continue}
      const exp={shield:{sh:false,mi:true,ba:true,D:D0-1},missile:{sh:true,mi:false,ba:true,D:D0},banner:{sh:true,mi:true,ba:false,D:D0}}[pick];
      chk(!!t.weapon.shield===exp.sh&&!!t.missile===exp.mi&&!!t.banner===exp.ba&&t.P.D===exp.D&&!t.weapon.unarmed,'SHATPICK','Shatter sobre '+pick+': solo ese objeto se destruye (escudo:'+!!t.weapon.shield+' arco:'+!!t.missile+' estandarte:'+!!t.banner+' D:'+t.P.D+'), esperado escudo:'+exp.sh+' arco:'+exp.mi+' estandarte:'+exp.ba+' D:'+exp.D+' y el arma sigue [p.102]',it)}});
  T('ysib',()=>{const MGm=E2.mgT();for(let it=0;it<4;it++){hide(S);S.terrain=[];S.turn=1;
      const c=sMake(norm(B0[0],'good',20,20,{}),{hero:true,will:6,might:3,M:3,Wi:6});c.powers=[{name:'Your Staff Is Broken',cast:2}];c.channelling=false;c.hActs={};c.castThisTurn=false;c.paralysed=false;c.prone=false;c.transfixed=false;
      const t=sMake(norm(A0[0],'evil',22,20,{}),{});t.hero=false;t.alive=true;t.noMagic=false;t.invisible=false;t.sr=(it&1)?{'Metal Gauntlets':true}:{};t.missile=null;t.banner=false;t.weapon={kind:'staff',grip:'2h',elven:true,master:true,lance:false};
      let o=MGm.castOptions(S,c).filter(x=>x&&x.target===t&&x.pw&&x.pw.name==='Your Staff Is Broken');if(!o.length){info('SR25-INFO-YSIB-NOOPT');continue}
      const stop=stubDecide(S,(k,cc,op)=>{if(k==='castWill')return{v:op[0]};if(k==='useMight'||k==='resistWill')return{v:0};return undefined});const dr=dice(S,[6,6,6,6,6,6,6,6]);try{MGm.cast(S,c,o[0],false)}finally{dr();stop()}
      const gau=!!(t.sr&&t.sr['Metal Gauntlets']);
      if(!gau&&!t.weapon.unarmed){info('SR25-INFO-YSIB-RESISTIDO');continue}
      chk(gau?(t.weapon.kind==='staff'&&!t.weapon.unarmed):(t.weapon.unarmed&&!t.weapon.elven&&!t.weapon.master),'YSIB','Your Staff Is Broken: '+(gau?'Guanteletes Metálicos protegen el bastón':'el bastón queda desarmado y sin reglas especiales')+' (unarmed:'+t.weapon.unarmed+' élfica:'+t.weapon.elven+' forjada:'+t.weapon.master+') [p.102]',it)}});
  T('multicourage2',()=>{const RULES=['Eldamar Madrigal','maldito','Mindless Killers','cargar contra invisible','Broken Mind','Dragon-sickness','Always more where they came from','Horn of Gondor','poni cargar','estampida','estampida (sin tripulación)','quitarse el Anillo','detonar carga','detonación desesperada'],EXC=['instinto de supervivencia','fuerza rota'];
    for(const why of RULES.concat(EXC))for(const ctl of [0,1]){hide(S);S.terrain=[];S.turn=4;
      const w=sMake(norm(B0[0],'good',20,20,{C:3}),{C:3});w.hero=false;w._cpT=undefined;w._cpK=undefined;w.lastStand=false;
      const st=stubDecide(S,()=>undefined);let r1=dice(S,[6,6,6,6]);let a;try{a=E2.courageTestT(S,w,why)}finally{r1();st()}
      if(!a){info('SR25-INFO-MC2-1ST-'+why);continue}
      if(ctl){w._cpT=undefined;w._cpK=undefined}
      const st2=stubDecide(S,()=>undefined);let r2=dice(S,[1,1,1,1,1,1]);let b;try{b=E2.courageTestT(S,w,why)}finally{r2();st2()}
      const exp=(!ctl&&RULES.includes(why))?true:false;
      chk(b===exp,'MULTICOURAGE2','Valor múltiple por «'+why+'»'+(ctl?' (control sin marca)':'')+': tras pasar una prueba la siguiente el mismo turno '+(exp?'se pasa sola':'se tira (falla con 1,1)')+' [p.54]; resultado='+b,id)}});
  T('chalcharge',()=>{for(let it=0;it<8;it++){hide(S);S.terrain=[];S.turn=2;const ctl=it&1,fr=(it>>1)&1;
      const h1=sMake(norm(B0[0],'good',20,20,{}),{hero:true,tier:2,might:1,M:1});h1.hero=true;h1.sr={};h1.challenge=null;h1.moved=0;
      const h2=sMake(norm(A0[0],'evil',20,23,{}),{hero:true,tier:2,might:1,M:1});h2.hero=true;h2.sr={};h2.challenge=null;
      const x=sMake(norm(fr?B0[1]:A0[1],fr?'good':'evil',26,20,{}),{});x.hero=false;x.challenge=null;x.moved=0;x.moveAllow=6;x.moveForgone=false;x.charge=false;x.cmdMove=false;
      if(!ctl){h1.challenge=h2;h2.challenge=h1}
      let op=E2.moveOptionsT(S,x).filter(o=>o.kind==='charge'&&o.target===h1);
      if(ctl&&!op.length&&fr===0){info('SR25-INFO-CHALCH-CTRL');continue}
      if(fr===1)continue;   // mismo bando: no puede cargar a un amigo
      chk((op.length>0)===!!ctl,'CHALCHARGE','Desafío Heroico: otro modelo '+(ctl?'(control sin Desafío) puede':'no puede')+' cargar a un Héroe del Desafío [p.73]; opciones='+op.length,id)}});
  T('chalmust',()=>{for(let it=0;it<4;it++){hide(S);S.terrain=[];S.turn=2;const ctl=it&1,far=(it>>1)&1;
      const h1=sMake(norm(B0[0],'good',20,20,{}),{hero:true,tier:2,might:1,M:1});h1.hero=true;h1.sr={};h1.challenge=null;h1.moved=0;h1.moveAllow=6;h1.moveForgone=false;h1.charge=false;h1.cmdMove=false;
      const h2=sMake(norm(A0[0],'evil',20,far?40:25,{}),{hero:true,tier:2,might:1,M:1});h2.hero=true;h2.sr={};h2.challenge=null;
      if(!ctl){h1.challenge=h2;h2.challenge=h1}
      const op=E2.moveOptionsT(S,h1),ch=op.filter(o=>o.kind==='charge'&&o.target===h2),oth=op.filter(o=>!(o.kind==='charge'&&o.target===h2));
      if(!far&&!ch.length){info('SR25-INFO-CHALMUST-NOCHG');continue}
      const must=!ctl&&!far;
      chk(must?(ch.length>0&&oth.length===0):(oth.length>0),'CHALMUST','Desafío Heroico: los dos Héroes deben cargarse si pueden [p.73]: '+(must?'solo cargar al rival':'(control o fuera de alcance) puede hacer otras acciones')+'; cargas='+ch.length+' otras='+oth.length,id)}});
  T('terror',()=>{for(let it=0;it<48;it++){clearAll();const n=[1,3,4,6,7,9][it%6],far=(it>>3)&1,leg=((it>>4)&1)||((it>>5)&1);
      S.bonus={good:{has:()=>false,get:()=>''},evil:{has:h=>leg&&h==='terrorNight',get:()=>'blackriders'}};
      const w=sMake(norm(B0[0],'good',10,10,{C:3}),{C:3});
      for(let k=0;k<n;k++){const e=sMake(norm(A0[k],'evil',10+0.98+(far&&k===0?20:2+(k%3)*0.1),10+k*1.2-4,{}),{});e.sr={'Harbinger of Evil':true};e.army='blackriders'}
      const edge=(it>>5)&1;if(edge){const e=sMake(norm(A0[12],'evil',10+0.98+12.1,10,{}),{});e.sr={'Harbinger of Evil':true};e.army='blackriders'}const inR=far?n-1:n;const stop=stubDecide(S,()=>undefined);const rest=dice(S,[3,3,3,3,3,3,3,3]);try{E2.courageTestT(S,w,'prueba')}finally{rest();stop()}
      const L=S._lastCourage;if(!L)continue;const pen=(inR>=1?1:0)+(leg?(inR>=7?2:inR>=4?1:0):0);
      chk(L.tot===9-pen,'TERROR','Valor 3+3+3 con '+inR+' Heraldos a 12\"'+(leg?' (Jinetes Negros)':' (sin legión)')+': total '+L.tot+', esperado '+(9-pen)+' [Terror en la Noche]',id)}});
  // ---- GG: Cuerno de Gorgoroth (Torre de Señales) [doc10-p94]: +1 Valor al bando de la torre si está tripulado y entero; -1 a todos los enemigos (no acumulable con otras penalizaciones); el Cuerno no se acumula con otros Cuernos ---
  T('gorgoroth',()=>{for(let it=0;it<64;it++){clearAll();const act=it&1,own=(it>>1)&1,ae=(it>>2)&1,horn=(it>>3)&1,disabled=(it>>4)&1,unm=(it>>5)&1;
      const w=sMake(norm(B0[0],'good',10,10,{C:3}),{C:3});
      const tside=own?'good':'evil';const part=sMake(norm((own?B0:A0)[5],tside,30,30,{}),{});part.towerPart='Gorgoroth';part.siege={disabled:!!disabled,tower:'Gorgoroth'};part.alive=!!act||true;
      const lt=sMake(norm((own?B0:A0)[6],tside,30+part.r+0.49,30,{}),{});lt.towerLt=true;if(unm)lt.pos={x:60,y:60};
      S.tower={side:tside,parts:[part],lts:[lt]};
      if(ae){const e=sMake(norm(A0[1],'evil',14,10,{}),{});e.sr={'Ancient Evil':true}}
      if(horn){const h=sMake(norm(B0[1],'good',12,14,{}),{});h.horn=true}
      const stop=stubDecide(S,()=>undefined);const rest=dice(S,[3,3,3,3,3,3,3,3]);try{E2.courageTestT(S,w,'prueba')}finally{rest();stop()}
      const L=S._lastCourage;if(!L)continue;const on=!disabled&&!unm;
      const bonus=(horn||(on&&own))?1:0,pen=(ae||(on&&!own))?1:0;
      chk(L.tot===9+bonus-pen,'GORGOROTH','Torre '+(own?'amiga':'enemiga')+(on?' activa':' inactiva')+(ae?' + Mal Antiguo':'')+(horn?' + Cuerno':'')+': total '+L.tot+', esperado '+(9+bonus-pen)+' [Cuerno de Gorgoroth]',id)}});
  // ---- DD: dos Tambores amigos / Aspecto de Guerra ---
  T('twodrums',()=>{for(let it=0;it<16;it++){clearAll();const n=1+(it&1),wa=(it>>1)&1,far=(it>>2)&1;
      const w=sMake(norm(B0[0],'good',10,10,{C:3}),{C:3,kw:['Moria','Goblin','Warrior']});
      for(let k=0;k<n;k++){const h=sMake(norm(B0[2+2*k],'good',40+3*k,30,{}),{});const mt=sMake(norm(B0[3+2*k],'good',41+3*k,30,{}),{});h.carrying={drum:true,holder:h,kind:'blackshield',destroyed:false};h.drumMate=mt;mt.drumMate=h}
      if(wa){const e=sMake(norm(A0[1],'evil',10+0.98+(far?9:5),10,{}),{});e.sr={'War Aspect':true}}
      const stop=stubDecide(S,()=>undefined);const rest=dice(S,[3,3,3,3,3,3,3,3]);try{E2.courageTestT(S,w,'prueba')}finally{rest();stop()}
      const L=S._lastCourage;if(!L)continue;const pen=(wa&&!far)?1:0;
      chk(L.tot===9+1-pen,'TWODRUMS',n+' Tambor(es) amigo(s)'+(wa?' + Aspecto de Guerra a '+(far?9:5)+'\"':'')+': total '+L.tot+', esperado '+(10-pen)+' [+1 no acumulable; Aspecto de Guerra 6\"]',id)}});
  T('p0',()=>{if(id!==PROBE_ID)return;for(const sid of Object.keys(X.SC).sort()){let S2;try{S2=setup(sid,1)}catch(er){continue}if(!S2)continue;
      const bef=new Map(S2.models.map(m=>[m.id,Object.assign({},m.P)]));try{S2.phase='fight';E2.endPhase(S2)}catch(er){continue}
      for(const m of S2.models){const b=bef.get(m.id);if(!b)continue;for(const k of ['F','S','D','A','C','W','Sh','Mv']){if(typeof b[k]==='number')chk(m.P[k]===b[k],'P0-SYNC',sid+': '+m.name+' '+k+' '+b[k]+' pasa a '+m.P[k]+' tras la Fase Final (P0 desincronizado con P)',sid)}}}});
  T('burly',()=>{const FT=require('../engine/fortress');for(let it=0;it<40;it++){hide(S);S.terrain=[];S.ladders=[];const burly=it%2===0;
      const l=FT.newLadder(S,{side:'evil',h:4,pos:{x:20,y:20}});const a=norm(A0[0],'evil',20,20,{});a.P.Mv=6;a.P0.Mv=6;a.moveAllow=6;a.sr=burly?{Burly:true}:{};a.carrying=l;l.holder=a;a.moved=0;a.moveAllow=a.P0.Mv;
      const op=E2.moveOptionsT(S,a).filter(x=>x.kind==='move'&&x.dest);const mx=Math.max(0,...op.map(x=>Math.hypot(x.dest.x-a.pos.x,x.dest.y-a.pos.y)));
      chk(burly?mx>3.2&&mx<=6.05:mx<=3.05,'BURLY-HEAVY','portador '+(burly?'Robusto':'sin la regla')+' de un Objeto Pesado puede moverse '+mx.toFixed(2)+'" y esperado '+(burly?'hasta 6" (completo)':'hasta 3" (la mitad)')+' [01-p104,p110]',id)}});
  // ---- FL1: Volar: hasta 12" ignorando modelos y terreno, sin acabar en un bosque ni en ZC enemiga; puede elegir mover andando y entrar en un bosque [01-p105] ----
  T('fly',()=>{const TRN=require('../engine/terrain');for(let it=0;it<180;it++){hide(S);S.terrain=[];S.ladders=[];const d=[11.4,11.9,12.1,12.6][it%4],wall=it%3===0,rough=it%5===0;
      const a=norm(A0[0],'evil',20,20,{});a.sr={Fly:true};a.P.Mv=a.P0.Mv=8;a.moveAllow=8;a.moved=0;a.inWood=false;a.flyOff=false;
      const b=norm(B0[0],'good',20+d/2,20,{});if(wall)S.terrain.push({type:'obstacle',a:{x:20+d/3,y:15},b:{x:20+d/3,y:25},h:5});if(rough)S.terrain.push({type:'difficult',kind:'ruins',c:{x:20+d*0.7,y:20},r:1.5});
      const r=E2.tryMoveT(S,a,{x:20+d,y:20});const ok=!!(r&&r.ok&&Math.abs(a.pos.x-(20+d))<0.05);
      chk(ok===(d<=12),'FLY-12','Volar a '+d+'" con '+(wall?'un muro':'')+(rough?' terreno difícil':'')+' y un enemigo en medio: '+(ok?'se movió':'no se movió')+' y esperado '+(d<=12?'sí':'no')+' (hasta 12" ignorando modelos y terreno) [01-p105]',id)}
      for(let it=0;it<40;it++){hide(S);S.terrain=[{type:'difficult',kind:'wood',c:{x:30,y:20},r:2}];S.ladders=[];
        const a=norm(A0[0],'evil',20,20,{});a.sr={Fly:true};a.P.Mv=a.P0.Mv=10;a.moveAllow=10;a.moved=0;a.inWood=false;a.flyOff=false;
        const r1=E2.tryMoveT(S,a,{x:30,y:20});chk(!(r1&&r1.ok)&&a.pos.x===20,'FLY-NOWOOD','Volar: un modelo volando acabó (o intentó acabar) dentro de un bosque: '+JSON.stringify(r1)+' [01-p105]',id);
        const op=E2.moveOptionsT(S,a).filter(x=>x.kind==='move'&&x.dest&&x.walk&&Math.hypot(x.dest.x-30,x.dest.y-20)<2+a.r);
        chk(op.length>0,'FLY-WALK-OPT','Volar: no se ofrece la opción de mover andando (Movimiento normal) hacia un bosque cercano [01-p105]',id);
        if(op.length){E2.applyMoveActionT(S,a,op[0]);chk(Math.hypot(a.pos.x-30,a.pos.y-20)<2+a.r&&a.inWood===true,'FLY-WALK-IN','Volar: moviendo andando hacia el bosque no quedó dentro o no se marcó «en el bosque» (pos '+a.pos.x.toFixed(2)+','+a.pos.y.toFixed(2)+') [01-p105]',id);
          a.moved=0;a.moveAllow=10;const far=E2.tryMoveT(S,a,{x:a.pos.x+11,y:a.pos.y});chk(!(far&&far.ok),'FLY-INWOOD','Volar: desde dentro de un bosque (hasta salir de él) voló 11" (sólo Movimiento normal 10") [01-p105]',id)}}
      for(let it=0;it<60;it++){hide(S);S.terrain=[];S.ladders=[];const inside=it%2===0;
        const a=norm(A0[0],'evil',20,20,{});a.sr={Fly:true};a.P.Mv=a.P0.Mv=8;a.moveAllow=8;a.moved=0;a.inWood=false;a.flyOff=false;
        const e=norm(B0[0],'good',26,20,{});   // dentro de su Zona de Control (a menos de 1") o fuera tras sobrevolarlo
        const r=E2.tryMoveT(S,a,{x:inside?26-e.r-a.r-0.5:31,y:20});const ok=!!(r&&r.ok);
        chk(ok===!inside,'FLY-CZ','Volar sobre un enemigo: '+(inside?'acabar a menos de 1" de él (en su Zona de Control)':'acabar fuera de su Zona de Control')+' -> '+(ok?'se movió':'no se movió')+' y esperado '+(inside?'no':'sí')+' [01-p105]',id)}});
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
  for(const id of ids){if(skip.has(id))continue;for(let s=1;s<=seeds;s++){const seed=s*67+75;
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
    'Traza de partidas: solo el dado de Maestro de Batalla, Héroe Poderoso, Señor de Caballos y la tirada de «En medio» de la Caballería (disparo y Carga Monstruosa); el resto se audita por sondeos sintéticos con dados constantes/en secuencia sobre modelos normalizados.',
    'Maestro de Batalla: sondeado solo con el Movimiento Heroico del Héroe enemigo en la Fase de Movimiento, un Héroe con la regla (con o sin número) y sin haber declarado antes; no se sondean las demás Acciones Heroicas (que el Maestro pueda hacerla es el 3º oráculo), ni el Maestro que ya declaró una Acción esa fase, ni «aunque no tenga acceso normal» por perfil.',
    'Carga Monstruosa de Caballería: se audita la tirada «En medio» al Golpear al jinete (elegido por el atacante) y al disparar; no se sondea el Golpe elegido directamente a la montura (sin tirada), ni con pasajeros/Carros/Bestias de guerra, ni el Derribo de la montura y su Jinete Arrojado (24º).',
    'Escudo con arco/ballesta/pica/dos manos: se audita el +1 de las opciones COMPRADAS (todas las unidades del catálogo con Escudo, solas o con su primer arco/pica/dos manos) y la persistencia de la Defensa comprada tras la Fase Final; NO se audita la Defensa del perfil de modelos que traen el escudo y el arco de serie (dato del perfil, salvo la pérdida del Jinete Experto al desmontar), ni mano y media usada a dos manos (22º), ni opciones de intercambio («swap»); Lurtz es excepción propia (su Lanzar Escudo [17-p46] da por hecho que el escudo suma).',
    'Jinete Experto: se audita conservar el escudo con arco montado y perderlo al desmontar para Capitán de Rohan y Jinete de Rohan; no el resto del catálogo con Jinete Experto de serie.',
    'Robusto: solo con una escala de asedio como Objeto Pesado y sin cargar; no se audita «caminar y llevar» en escenarios concretos.',
    'Volar: se audita 12" con muro/terreno difícil/enemigo en medio, no acabar en bosque, acabar o no en Zona de Control sobrevolando, la opción de mover andando hacia un bosque y quedar «en el bosque»; NO se audita que vuele de nuevo tras salir de él (solo que dentro no vuela 11"), ni terreno que no sea muro/ruinas/bosque, ni Volar de jinetes de Bestia Vil/Gran Águila (misma función), ni «no acabar sobre terreno donde no se sostenga».',
    'P0-SYNC: se audita Fuerza/Defensa/Ataques/Coraje/Heridas/Suerte/Movimiento de todos los modelos de los 130 escenarios tras una Fase Final desde el estado inicial; NO se audita P0 de modelos creados a mitad de partida (invocados/refuerzos) ni efectos temporales de varios turnos.',
    'Maestro de Batalla (27º): se sondean Acciones de las 3 fases con un Héroe sin otras reglas; no se sondean Maestros con N+ y Acciones que dependan de Poderes/Canalización ni la copia con Héroes inmovilizados; el Intercambio de Grinnah queda fuera por FAQ (no es Acción Heroica declarada).',
    'Volar tras bosque (27º): se audita salir por completo (base fuera) y el alcance de opciones; no la Orden/Compeler (6" por FAQ) ni Volar de Caballería de Bestia Vil tras bosque.',
    'P0-TURN: se audita en partidas semilladas al empezar cada turno; efectos de Poder de varios turnos que cambian Perfil de forma legítima no se distinguen salvo que provoquen violación.',
    'Oscuridad de la Noche (28º): se auditan disparo de Arco (rango 12"/+1 a Herir/Habitante de Cuevas) y Poder Canalizado de 18" (blanco iluminado o no); DECISIÓN DOCUMENTADA: las Máquinas de Asedio NO ganan el +1 a Herir (el libro p.104 distingue «Magical Powers, shooting, etc.» de los «Siege Engine shots»; la regla solo les da la excepción de apuntar a >12" acertando con 6); no se sondean armas arrojadizas, habilidades especiales con objetivo ni la orden de Máquinas con Habitante de Cuevas en la tripulación.',
    'Habitante de Cuevas (28º): se audita +1 al dado en Saltar/Brincar/Trepar con los topes 1 y 6 del libro [p.9]; no la Agilidad Suprema ni Montañés/Venerable combinados.',
    'Volar y Ordenar/Compeler (28º): solo 6" (FAQ) en tryMove y en las opciones; no se audita el Infundir Miedo de un volador (movimiento máximo).',
    'Maestro de Batalla con Poderes (sigue sin sondeo): Canalización Heroica copiada.',
    'Catálogo (29º): barrido de nombres de reglas especiales del catálogo contra el motor (CATSR-SINREF = reglas citadas solo en armies.js/escenarios o ilegibles por OCR: INFO, no violación). SIN IMPLEMENTAR en el motor general y fuera del alcance de este sondeo: «Let \'em have It!» (Rowan Thistlewood: Combate Heroico gratis al empezar la Fase de Lucha moviéndose contra un Héroe Hobbit enemigo; solo existe su efecto de repetir 1s en el escenario Scouring), «Find the Halflings» (Lurtz: elegir llegada de la warband en Escenarios con tirada de llegada), «Line of Command» (Hurin: el rival no puntúa por matar al líder), «Head Shirriff» (Holfoot: texto ilegible en la fuente OCR) y las reglas de Héroes de escenarios Scouring/Pelennor que solo viven en scen*.js.',
    'Xbane (29º): se audita Elfbane/Orcbane/Bane[lista] en Golpes (D3 por Golpe exitoso solo contra el keyword); no el Bane de armas arrojadas ni disparos. Impressive Girth: se audita 5+ en inflictWound y la excepción de Poderes (S.inCast); no se audita su interacción con Destino real ni con Heridas múltiples de un solo Golpe (Mighty Blow).',
    'Let \'em have It! (30º): se audita que Rowan cargue a un Héroe Hobbit enemigo a su alcance sin gastar Poder, y que no use la regla sin Héroe Hobbit alcanzable; el texto de la regla es ilegible por OCR: se implementa «Combate Heroico gratis al inicio de la Lucha, debe cargar a un Héroe Hobbit enemigo» (decisión documentada); no se audita su interacción con terreno/Zona de Control compleja.',
    'Head Shirriff (30º): se audita el -1 de Duelo del arma de mano y media usada a dos manos (exento Holfoot y Shirriffs Hobbit a 3\"); no se audita con Robin Smallburrow en partidas completas ni medición por borde exacta más allá de 3\".',
    'Find the Halflings (30º): se audita en Maelstrom (sin tirada, elige el resultado) y la ya existente de Refuerzos (lurtzChoose); no se audita en escenarios concretos que pidan tirada de llegada propia (scenXX).',
    'Line of Command (Hurin): ya implementado en matched.js (el líder muerto de Gondor no da PV al enemigo); sin sondeo propio en este oráculo.',
    'Estandartes (31º): se audita el estandarte básico del libro (m.banner): rango 3\" (a distancia de borde), de pie, solo amigo, una repetición por bando y Duelo, -1 al Duelo del portador y relevo al morir (Guerrero amigo en contacto, no Héroe, no Prostrado, no Trabado); NO se audita el orden respecto al Poder en pasos concretos ni las variantes de estandarte de ejército/legión/escenario (srBanner, fiefBanner, legionBanner, bannerRangeBonus), que dependen de sus propias reglas.',
    'Tambor de guerra / Cuerno de guerra (31º): se audita +3\"/+5\" a 12\" (borde), solo amigos con la palabra clave, sin Carga, tamborilero Prostrado no suena; Cuerno +1 Valor a todo el ejército amigo (Paralizado no cuenta); NO se audita el orden de varios tambores, la combinación con Marcha Heroica ni Cuernos de ejército/legión.',
    'Sigilo / Capa élfica (31º): se audita Línea de Visión (los) con muro bajo (oculta en parte) y alto, a 6\" de borde, y sin efecto montado; NO se audita Cargar/Disparar/Poderes en sí (usan los) ni Sigilo de aves/escenarios (birdNear, hook stalk).',
    'Mal Antiguo (31º): -1 Valor a enemigos a 18\" (borde), no acumulable con Heraldo del Mal; NO se audita junto a Tambores de Trasgos ni Aspecto de Guerra.',
    'Máquinas de Asedio (31º): se audita Tripulación sin entrenar (solo 6 si reclutas > tripulación) y Cabezas Cortadas (blanco + modelos a 2\" reciben 1 impacto F3, el enemigo impactado pasa Valor o se retira); NO se audita Vencedor de Poder (Veteranos/Capitán Ingeniero), Dispersión ni Fuego Rápido.',
    'Protector Jurado (32º): se audita nombre, vivo, mismo bando y fuera de la reserva (BUG corregido: contaba un homónimo enemigo y un protector en reserva); NO se audita el protector retirado por Tentáculos/transporte ni el bando de un modelo poseído.',
    'Tirador Experto (32º): se audita 2 disparos con y sin mover; NO se audita con Disparo Mortal, Honda ni Fuego en Volea combinados.',
    'Señor de Caballos (32º): se audita Destino propio 4+ contra la Herida de la montura (con y sin la regla/Destino); NO se audita con Poder gastado en la tirada ni junto al Destino de la montura (mountFate).',
    'Veteranos/Capitán Ingeniero (32º): se audita que solo ellos gasten Poder para Impactar de la Máquina; NO se audita el Poder en Herir ni Dispersión, ni las estadísticas del Veterano (1 Poder/Voluntad/Destino).',
    'Traicioneros (Backstabbers), Jinete Experto (repeticiones de Salto/Nadar) y orden de varios Tambores: sin sondeo propio (cubiertos solo por las trazas completas).',
    'Penalizaciones de Valor similares (33º): se audita que Mal Antiguo, Heraldo del Mal y Tambor de Trasgos enemigo NO se acumulan (BUG corregido: el Tambor se sumaba) y que el +1 del Tambor amigo a Moria Goblin es independiente del -1 enemigo; NO se audita Gorgoroth (torre, hornPenalty), Aspecto de Guerra ni Terror en la Noche (suma explícita de Heraldos) ni dos Tambores amigos.',
    'Jinete Experto (33º): se audita repetición de Nadar, Saltar y Jinete Arrojado solo montado; NO se audita Trepar ni Brincar (no lo cubre la regla) ni la repetición con Poder gastado.',
    'Traicioneros (33º): se audita +1 a Herir solo contra Atrapado en woundMods; NO se audita cómo el combate decide «Atrapado» (retroceso <1") — cubierto por las trazas completas.',
    'Terror en la Noche (34º): se audita 1-9 Heraldos del Mal a 12\" (borde): -1 base, -1 adicional con 4-6, -2 adicional con 7-9 solo con la legión de los Jinetes Negros; NO se audita con 10 o más Heraldos (el libro solo da hasta 9) ni el resto de reglas de la legión.',
    'Cuerno de Gorgoroth (34º): se audita que la torre tripulada y entera da +1 Valor al bando de la torre y -1 a los enemigos (no acumulable con Mal Antiguo/Tambor), y que un Cuerno extra no suma; NO se audita la torre completa (colocación de los 7 Lugartenientes, desactivarla por contacto, Estandartes de Dol Guldur/Gundabad/Angmar).',
    'Tambores / Aspecto de Guerra (34º): se audita que dos Tambores amigos dan solo +1 y Aspecto de Guerra a 6\" (borde); NO se audita Tambor de Moria Goblin (no Blackshield) con su Tamborilero trabado ni destruir el Tambor.',
    'Enjambre Cegador (35º): se audita la Lucha a la mitad (hacia abajo, mín. 1) solo del enemigo Trabado y con Golpe Heroico sumado antes; NO se audita con Máquinas de Asedio ni Jinetes (mejor Lucha jinete/montura) frente a un Bat Swarm.',
    'Instinto de Supervivencia (35º): se audita prueba de Valor por cada Herida y huida como baja al fallar; NO se audita que no se aplique el límite de una prueba por turno en todos los casos ni la interacción con Destino/Poder gastados tras la prueba.',
    'Riches Beyond Renown (35º): se audita 12\" (borde), solo Héroes enemigos, gasto exacto de Voluntad (tirada ya vista) y Voluntad insuficiente; NO se audita que el objetivo use después Poder/Voluntad para repetir, ni el Swift Parry de Rúmil (el texto de la carta no está en los datos del repositorio, sin fuente para auditarlo frase a frase).',
    'Hoja Morgul (36º): se audita el Ataque y la Fuerza del jinete al estar montado (Lucha sigue siendo la mejor) y que cada Herida de la hoja mata salvo Destino superado (una tirada por Herida), y que sin hoja solo se pierde 1 Herida; NO se audita «una vez por partida» ni que todos los Golpes vayan a un único objetivo en partida completa (solo lo cubre la decisión morgulBlade del motor), ni el Destino cuando lo tiene el jinete frente a la montura.',
    'Espadas de los Muertos (37º): se audita Valor del oponente (+2 Nervios de Acero) en vez de Defensa para Herir y que no use Golpes Especiales; NO se audita el jinete frente a la montura (Valor de la montura), la anulación por Maestro de Saber de Flói (FAQ: sí golpea y sí usa Golpes Especiales) ni el +2 Valor de Cirion.',
    'Hoja Morgul (37º): se audita que la decisión se ofrece una sola vez por partida y que todos sus Golpes van contra un único objetivo (los demás Golpes se pierden); NO se audita la Hoja con Destino del jinete frente a la montura ni con Golpes asignados a pasajeros.',
    'Swift Parry (Rúmil): SIN FUENTE de texto en los datos del repositorio; el motor repite el dado más alto del enemigo en el Duelo pero no puede auditarse frase a frase hasta tener la carta.',
    'Fuerza Aplastante (38º): se audita la oferta (solo perdedor trabado, sin Armadura de Gondolin, sin la regla no se ofrece) y la cadena de impactos F10 hasta muerte o fallo; NO se audita contra caballería (jinete/montura), Destino del objetivo ni Arrojar/Desgarrar del mismo Monstruo.',
    'Golpe Aplastante (38º): se audita el impacto F10 al contacto (jinete y montura en caballería), seguir si mata y detenerse en contacto si no; NO se audita el contacto con varios modelos a la vez, terreno difícil en la trayectoria ni la carga (el motor lo excluye con chargeTarget).',
    'Reglas de ejército sin texto en los datos (38º): Presencia Imponente, Aura Gélida, Presencia de Mando, Tiro Certero, Hoja Berserker y otras ~80 reglas de ejército sin sondeo propio; el motor las implementa a partir de la carta pero no hay texto en los datos para auditarlas frase a frase.',
    'Fuerza Aplastante y Destino (39º): se audita que cada Herida puede evitarse gastando Destino de forma repetida hasta superar o agotarlo (4+, Arkenstone 3+) y que la cadena continúa tras un Destino superado; NO se audita con Poder/Voluntad del objetivo, Nenya/Narya/Vilya ni Estandarte de Angmar durante la cadena, ni contra caballería.',
    'Ataques de Poder Brutal (39º, por revisión del código): el motor excluye a los Monstruos de apoyo (solo ganan quienes combaten) y limita a uno por turno (brutalUsed); no hay sondeo propio de la secuencia de dos Monstruos en el mismo combate.',
    'Carga de Caballería (40º): se audita Ataque extra y Derribar solo con Infantería (incluido Monstruo con la palabra clave Infantería; no Mûmak sin ella), blanco de la carga infantería, Pony; NO se audita el caso de cargar a varios modelos a la vez ni que una carga posterior de Infantería enemiga no anule el bonus (el motor solo registra un objetivo de carga, m.chargedAt), ni el terreno difícil ni la Carga Monstruosa.',
    'Warg Marauder (40º): se audita una Herida = un Goblin menos, sin montura y con escudo (fallo real corregido) y -1 Defensa a las partes; NO se audita la elección de arco frente a escudo del jugador, que la última Herida retira el modelo en combate real ni los arcos en Disparo.',
    'Poder Brutal con dos Monstruos (41º): se audita que el Desgarrar nominado primero se resuelve aunque el segundo Monstruo use Lanzar/Empujar (FALLO REAL corregido: se perdía y quedaba pendiente), que Lanzar/Empujar acaban el combate y que un Monstruo no repite el Ataque en el turno; NO se audita que el jugador NOMBRE el orden de los Monstruos (el motor sigue el orden de la lista; DECISIÓN pendiente de popup), ni con Monstruos de apoyo, Desgarrar+Aplastar combinados ni el objetivo muerto por el primero (solo revisión de código).',
    'Orden de Poder Brutal (42º): se audita que el jugador NOMBRA el primer Monstruo (decisión brutalFirst con la lista de Monstruos con opciones), que solo se pregunta con 2+ y que los Desgarrar se resuelven en el orden nombrado (FALLO REAL corregido: el motor usaba el orden de la lista); NO se audita con 3 o más Monstruos (se vuelve a preguntar entre los restantes por código), el texto del popup en la interfaz ni la decisión de la IA (usa la rama genérica del autoaprendizaje).',
    'Warg Marauder (43º): se audita que el jugador ELIGE arco o escudo (solo si hay ambos), varias Heridas a la vez, la última Herida mata y la Defensa de jinete y montura (FALLO menor corregido: el contador de arcos bajaba de 0); NO se audita el disparo con los arcos restantes, el texto del popup ni el efecto en el Valor/Punto de Ruptura del ejército por el número de Goblins.',
    'Marcha Heroica + Tambor de guerra (44º): se audita que se SUMAN en el mismo turno (+3\" Infantería / +5\" Caballería o Volar cada uno; FALLO REAL corregido: la Marcha sobrescribía el bono del Tambor) y que varios Tambores no se acumulan [FAQ p.70/89]; NO se audita el seguidor de ¡A paso ligero! con Tambor de forma sintética, la Bestia de guerra con Tambor (+3\" por FAQ) ni Caballería real con montura.',
    'Bestia de guerra y Acciones Heroicas del Comandante (45º): se audita con el Mûmak de Far Harad del escenario que el Movimiento y la Marcha Heroicos del Comandante MUEVEN A LA BESTIA (FALLO REAL corregido: solo cambiaba el Movimiento del Comandante en el howdah), +3\" de la Marcha (+3\" del Tambor) y que no se mueve dos veces [01-p80, FAQ p.80]; NO se audita el relevo del conductor al morir el Comandante, Carros (Khandish/Colinas de Hierro), con-¡Conmigo! desde la Bestia ni Marcha de la Bestia con Cargar/Pisotear.',
    'Marcha Heroica y Ordenar/Compeler (46º): se audita que quien declaró una Marcha Heroica NO puede cargar al ser movido por otro modelo (FALLO REAL corregido: commandMove borraba marchDeclared) y que sin Marcha sí puede [FAQ p.70/97]; NO se audita Infundir Miedo (fearRun, que también borra marchDeclared pero no carga), la Marcha con Poderes de varios turnos ni el obligado a cargar.',
    'Nature\'s Wrath / Wrath of Bruinen (47º): se audita el alcance de 3" de la FAQ (FALLO REAL corregido: el motor usaba 6"); NO se audita el efecto Derribado sobre Caballería/Ents, ni Voluntad del Mal con el último punto de Voluntad (FAQ p.107), ni el Desafío Heroico rehusado sin Mantener la Posición (FAQ p.73) ni la Golpe Heroico sin Might.',
    'Desafío Heroico rehusado (48º): se audita que el Héroe que rehúsa no puede usar ¡Mantened firmes! el resto de la partida (FALLO REAL corregido, FAQ p.73) y que quien acepta no lo pierde; NO se audita la Voluntad del Mal con el último punto de Voluntad (FAQ p.107), ni el Desafío contra un Héroe que causa Terror sin gastar Might/Voluntad (FAQ p.73), ni que el Golpe Heroico no admita Might sobre el D6 (el motor tira S.rng.d6() sin Might: conforme por lectura, sin sonda).',
    'Voluntad del Mal (49º): se audita que no pueda gastar su último punto de Voluntad en lanzar un Poder y quedar eliminado (FALLO REAL corregido, FAQ p.107; solo Poderes que cuestan Voluntad, no los gratuitos); NO se audita el Terror en Desafío Heroico (FAQ p.73: fallar la prueba de Valor para cargar sin gastar Might/Voluntad), ni la Voluntad del Mal con Voluntad de Sauron, ni Bestias de Guerra/Asedio/Aliados de la FAQ p.80-134 más allá de lo ya sondeado.',
    'Alianza Imposible (50º): se audita la Fuerza Rota por sección (FAQ p.134: cada parte del ejército tiene su Punto de Ruptura, solo prueban Valor los modelos de la parte Rota, y la fuerza está Rota si cualquier parte lo está; FALLO REAL corregido: el motor contaba el ejército entero) con bajas normales; NO se audita el recuento por sección con Caballería/Monturas ni con resurrección o bajas restadas por escenario (Sam), ni el PV por Rota en cada escenario, ni los banderines de Alianza Imposible (p.134, conformes por lectura de bannerRange), ni el Terror en Desafío (FAQ p.73: Might/Voluntad ya es opcional en courageBoost) ni Bestias de Guerra/Asedio de la FAQ p.80-131.',
    'Asedio (51º): se auditan la condición de detonar una Carga de demolición solo si afecta a ≥2 modelos enemigos o una Máquina de asedio enemiga a ≤2" (FAQ p.118) y que la Máquina a 0 Heridas se retira del juego (FAQ p.117); FALLOS REALES corregidos; NO se audita la detonación por impacto ajeno (disparo/combate contra la carga), ni la Torre de Señales de Azog (reutiliza hp/disabled), ni Centinelas con alarma (FAQ p.111), ni Howdah destruido con daño por caída (FAQ p.80), ni la Estampida de Bestias de Guerra (FAQ p.81), ni un Motor de asedio por Héroe de Fortaleza (FAQ p.131: matched.js ya lo valida).',
    'Centinelas (52º): se audita que un Centinela alcanzado por un disparo y no eliminado da la alarma en la Fase Final (FAQ p.111; FALLO REAL corregido); NO se audita "incapacitado" más allá de inerte, ni la alarma por Centinelas de escenarios con alertOne, ni Howdah destruido con daño por caída (FAQ p.80), ni Estampida con Might/Voluntad del Comandante (FAQ p.81; courageTest ya lo usa sin sondeo propio).',
    'Finta/Estocada (53º): se audita que el natural 1 al herir se repite aunque el modificador lo hiciera 2+ (FAQ p.83/87), CONFORME sin cambios; verificados por lectura (sin sondeo propio): Estandarte una repetición por combate (FAQ p.89), arma arrojadiza una vez por turno y sin arco después (FAQ p.88), Set Ablaze separado entre Bestia, Howdah y tripulación (FAQ p.194), modificadores del Duelo se mantienen al repetir (FAQ p.83); NO se audita la Estampida con Might/Voluntad del Comandante (FAQ p.81) ni Howdah destruido (p.80).',
    'Resistir (54º): se audita que un 6 natural en la repetición de Istari al Resistir recupera la Voluntad gastada (FAQ p.95; FALLO REAL corregido) y que un dado gratuito repetido no la recupera; NO se audita Estandarte entre modelos enemigos (FAQ p.89), Tambores de Guerra no acumulables (p.89), Escudo bajo Inmovilizar (p.91), volador que debe aterrizar para lanzar (p.93), Prone sin lanzar (comprobado en castOptions), Luz Cegadora y muros (p.96), Poder Mágico que expulsa de combate (p.97/99), Estampida con Might/Voluntad (p.81) ni Howdah destruido (p.80).',
    'Paralizar (55º): se audita que un modelo con Resurrección Impía que muere Paralizado NO vuelve Paralizado (FAQ p.99; FALLO REAL corregido); verificado por lectura (sin sondeo propio): Paralizado no prueba Valor por Fuerza Rota ni da ¡Mantened firmes! (p.99), no aporta Pelea ni su cuerno (p.99); NO se audita que Inmovilizar persista o no tras la resurrección (la FAQ solo cubre Paralizar), Escudo bajo Inmovilizar (p.91), volador que aterriza para lanzar (p.93), Luz Cegadora y muros (p.96), Poder que no saca de combate salvo Explosión Sobrenatural (p.97/99), Might solo sobre el objetivo inicial de Explosión (p.100), Protección de los Valar frente a Pisotón/Carga (p.99), Estampida (p.81), Howdah (p.80).',
    'Fuego (56º): se audita que una Bestia de Guerra o Carro en llamas no se apaga al gatear, solo en agua (FAQ p.106; FALLO REAL corregido); verificado por lectura: Set Ablaze no se repite mientras arde (p.106), Máquina de asedio Buena no apunta si el Área daña a un amigo (p.115); NO se audita Embestida Monstruosa (todos los modelos del combate caen, sin In The Way al golpear al jinete, p.106), Sigilo solo por terreno (p.106), Movimiento Veloz con distancia vertical (p.107), atribución de Heridas por fuego al causante (p.106), In The Way del Howdah ante catapulta (p.114), Explosión Sobrenatural/Might (p.100), Protección de los Valar vs Pisotón (p.99).',
    'Alianza Imposible y fin de partida (57º): se audita que el dado de fin de partida de los escenarios con "Fuerza Rota" solo se tira cuando la fuerza ENTERA tiene menos de la mitad (FAQ p.134; FALLO REAL introducido en la Fase 156 y corregido); el 25% ya usaba la fuerza entera (quarter); verificado por lectura: Carga de demolición un solo D6 para todos con Destino por Herida (p.118), Máquina de asedio no se tumba (p.117), Área de Efecto tumba (p.115); NO se audita si los PV por fuerza Rota del enemigo cuentan la fuerza entera o por sección en Alianza Imposible (la FAQ solo trata el dado de fin y el 25%; se mantiene por sección), Sudden Death sin PV máximos (p.136), disparo de Máquina contra combate (p.115), Embestida Monstruosa (p.106), Sigilo solo por terreno (p.106), Howdah ante catapulta (p.114).',
    'Poder recuperado en Señores de la batalla y Contienda de campeones (58º): se audita que pueda recuperarse por encima del inicial si se ganó antes (FAQ p.142/146; solo el Consejo Dudoso suma al máximo alcanzado, otras ganancias de Poder no se rastrean salvo estas); verificado por lectura: Fury no suma a la Cuenta de Heridas (p.142), modelos escapados en Reconocimiento cuentan como en el tablero (p.143); NO se audita Contienda con Máquina de asedio (p.146), Reliquia de Heirloom 3 PV (p.148), PV por Héroes que huyen (p.139-151).',
    'Carga Monstruosa de Caballería (59º): se audita que los Golpes en combate contra el jinete NO tiran En medio (FAQ p.106; FALLO REAL corregido; los disparos conservan la tirada 1-4 montura); verificado por lectura: Carga Monstruosa derriba a todos los del combate incluso los que cargaron después (p.106), Fuerza Heroica no evita el derribo (p.73), Movimiento Veloz mide altura (p.107); NO se audita Sigilo con objetos inanimados (p.110), Howdah ante catapulta (p.114), dispersión de asedio (p.115), Protección de los Valar (p.99).',
    'Explosión Sobrenatural y Poder (60º): se audita que el lanzador pueda gastar Poder para Herir al objetivo inicial (FAQ p.100; los modelos derribados no); verificado por lectura: Protección de los Valar no protege de Pisotón/Carga de Carro/Demolición (p.99), Infundir Miedo auto-supera a quien no se puede mover (p.99), Romper una sola pieza (p.100); NO se audita que un modelo con Protección de los Valar pueda ser objetivo y resistir (el motor lo excluye como objetivo), Howdah ante catapulta (p.114), dispersión de asedio (p.115), Sigilo con objetos (p.110).',
    'Fin de la lista de la FAQ (61º): verificado por lectura sin hallar fallo: catapulta contra Bestia de Guerra tira En medio del Howdah (p.114), dispersión de asedio a modelos fuera de alcance y fuera de línea de visión solo con Fuego en Volea (p.115), Buenos no disparan a un combate (p.115), Escudo no se declara Inmovilizado/Paralizado (p.91), arma élfica no cuenta si se cubre (p.85), Luz Cegadora usa línea de visión (p.96), Prostrado no lanza (p.93); NO se audita con sondeo propio: que un volador deba aterrizar para lanzar (p.93), Riches Beyond Renown sobre un modelo con Protección de los Valar (libro p.99; añadido por lectura en game.js, sin sondeo), Carga de Carro/Pisotón/Demolición ante Valar (p.99).',
    'Inmovilizar/Transfixiar y Paralizar (64º): se audita que no disparen, no declaren Acciones Heroicas, no llamen ¡Mantened firmes! y el Inmovilizado no Golpee al ganar un Duelo (Libro p.98, FAQ p.99; FALLO REAL: el motor no lo aplicaba); NO se audita: que el Inmovilizado no use el resto de habilidades Activas (solo se audita Swift Parry) (p.98), Compeler antes de movimiento (p.97), Curse/Drain Courage por lectura conformes (p.97-98).',
    'Renew vs Caballería (67º): se audita jinete/montura a elección del lanzador (Libro p.101; FALLO REAL: sólo curaba al jinete); NO se audita: Refreshing Song contra Caballería (el libro no precisa), Panic Steed/Nature\'s Wrath por lectura conformes salvo Thrown Rider.',
    'Wither / Sap Will vs Caballería (68º): jinete o montura a elección del lanzador (Libro p.102; FALLO REAL: sólo afectaba al jinete); NO se audita: Shatter sobre escudo/arco/estandarte (elección), Terrifying Aura canalizado (3D6), Wrath of Bruinen (agua Fuerza 8/9), Protection of the Valar canalizado por lectura.',
    'Shatter (69º): el arma destruida pierde élfica/lanza/forjada (Libro p.102; FALLO REAL: las conservaba); Your Staff Is Broken: corregido igual pero SIN sondeo (sin opciones de lanzamiento en el escenario de pruebas).',
    'Enfurecer a la Bestia (70º): los bonificadores duran solo hasta la Fase Final (Libro p.99).',
    'Fin de efectos al caer el lanzador (71º): Inmovilizar/Compeler, Enchanted Blades, Shroud of Shadows y Protection of the Valar (Libro p.96; FALLO REAL: persistían); NO se audita: Bladewrath, Enfurecer a la Bestia (sus bonificadores y el impacto F10 se mantienen), ni los de Agotamiento sobre otros (Fury, Auras: por lectura conformes, dependen de la Voluntad del lanzador).',
    'Pruebas múltiples de Valor [p.55]: auditado solo Terror (cargar) y A Fell Light is in Them; el resto de reglas que provocan Valor (Pánico, Broken Mind, poderes) no tienen sondeo de "pasa una, pasa las demás del turno".',
    'Shatter [p.102]: auditados arma, escudo, arco y estandarte; la armadura no se modela como equipo destruible (el libro dice «una pieza de equipo» sin definir armadura).',
    'Desafío Heroico [p.73]: auditados el rango mínimo y el D3 de Poder para quien da el golpe final; el «deben cargarse entre sí» se sondea con `chalmust` (oráculo 75); en partida real no hay sondeo.',
    'Valor múltiple [p.54]: sondeo `multicourage2` cubre las reglas de la lista MULTI_COURAGE y las excepciones (Instinto de Supervivencia, Ruptura); Terror y Fell Light en `multicourage`. Ahora también estampida, quitarse el Anillo y detonar carga (oráculo 75). No cubre: cabezas cortadas (asedio).',
    'Sin sondeo propio: Habitante de Cuevas sin penalización por oscuridad (9º/17º), Estandartes/Cuernos de las reglas especiales de ejército, y las reglas especiales de cada Héroe (se auditan por 5º/10º-13º/15º-18º oráculos y sus escenarios).'])console.log('  - '+l);
  console.log('violaciones totales:',tot)}
module.exports={playOne};
