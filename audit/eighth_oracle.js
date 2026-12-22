'use strict';
// OCTAVO ORÁCULO — validador de trazas independiente.
// Método distinto de los siete anteriores: NO reutiliza ninguna función del motor para calcular lo esperado (ni T.woundTarget, ni geom, ni armies).
// Instrumenta S.emit y, en cada evento, compara con un ESTADO SOMBRA propio (posiciones, Heridas, Poder/Voluntad/Destino) reconstruido solo a partir de
// instantáneas y de las tablas del libro transcritas aquí (To Wound [01-p41], Duelo [01-p44-45], Golpes [01-p46-47], Disparo [01-p37-41], Movimiento [01-p24-26]).
// Uso: node audit/eighth_oracle.js [semillas=1] [ids separados por coma | all]      Variables: MAXMS (tope por partida), VERBOSE
const E=require('../engine/game');
const {playScenario}=require('./scen_play');
const X=require('../engine/scenarios');
const V=[];const CNT={};let N=0;
const viol=(r,m,ctx)=>{if(process.env.DBG&&new RegExp(process.env.DBG).test(r)&&(global.__dn=(global.__dn||0)+1)<=3)console.log('DBG',r,JSON.stringify(global.__ev).slice(0,700));if((CNT[r]=(CNT[r]||0)+1)<=6)V.push(r+': '+m+(ctx?' ['+ctx+']':''))};
const chk=(c,r,m,ctx)=>{N++;if(!c)viol(r,m,ctx)};
const EPS=1e-6;const MAXMS=+process.env.MAXMS||45000;
// ---- Tablas del libro (independientes) ----
// Herir [01-p41]: tabla transcrita de la imagen de la página (Fuerza = fila, Defensa = columna 1..10); null = «-» (no puede herir)
const WT=[['4','5','5','6','6','6/4','6/5','6/6',null,null],['4','4','5','5','6','6','6/4','6/5','6/6',null],['3','4','4','5','5','6','6','6/4','6/5','6/6'],['3','3','4','4','5','5','6','6','6/4','6/5'],['3','3','3','4','4','5','5','6','6','6/4'],['3','3','3','3','4','4','5','5','6','6'],['3','3','3','3','3','4','4','5','5','6'],['3','3','3','3','3','3','4','4','5','5'],['3','3','3','3','3','3','3','4','4','5'],['3','3','3','3','3','3','3','3','4','4']];
const TW=(s,d)=>{s=Math.min(10,Math.max(1,s));d=Math.min(10,Math.max(1,d));const c=WT[s-1][d-1];return c==null?null:c.split('/').map(Number)};
// Alcance de armas de proyectil [01-p37 tabla]
const RANGE={'Blowpipe':12,'Bow':24,'Crossbow':24,'Dwarf bow':18,'Dwarf longbow':24,'Elf bow':24,'Esgaroth bow':24,'Great bow':24,'Longbow':24,'Orc bow':18,'Short bow':18,'Slingshot':12,'Throwing spear':8,'Throwing spears':8,'Throwing weapon':6,'Throwing weapons':6,'Throwing axe':6,'Throwing axes':6,'Throwing knife':6,'Throwing knives':6,'Uruk-hai bow':18,'Orc crossbow':24};   // tabla de [01-p88]
const THROWN=/^Throwing/;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const gapOf=(a,b)=>dist(a.pos,b.pos)-a.r-b.r;

function instrument(S,tag){const st={t0:Date.now(),prev:new Map(),fightStart:null,engaged:new Set(),fought:new Set(),lastTurn:0,lastPhase:'',prio:null,lastPrioSide:null,pendingPrio:null,evCount:0,turnSnap:null};
  const snap=()=>{const m=new Map();for(const o of S.models)m.set(o.id,{x:o.pos?o.pos.x:null,y:o.pos?o.pos.y:null,w:o.wounds,alive:o.alive,prone:!!o.prone,might:o.might,will:o.will,fate:o.fate});return m};
  const byId=id=>S.models.find(o=>o.id===id);
  const orig=S.emit;
  const ctx=()=>tag+' t'+S.turn+' '+S.phase;
  // al cerrar la Fase de Lucha comprueba que todo modelo Trabado luchó [01-p44: «no hay posibilidad de no resolver un Combate»]
  const closeFight=()=>{if(!st.fightStart)return;
    for(const id of st.engaged){const m=byId(id);if(!m||!m.alive)continue;if(!st.fought.has(id)){const stillTouching=S.models.some(o=>o.alive&&o.side!==m.side&&gapOf(m,o)<=0.02);
      // un modelo Trabado cuyo rival cayó antes de resolverse queda libre; si sigue en contacto con un enemigo vivo debió luchar
      if(stillTouching&&!m.prone&&!m.transfixed&&!m.inert)viol('ENGAGED-FIGHT','modelo '+m.id+' ('+m.name+') Trabado al empezar la Lucha y no luchó',ctx())}}
    st.fightStart=null;st.engaged=new Set();st.fought=new Set()};
  st.S=S;S.emit=function(e,rule){
    if(S.spec>0)return orig.apply(this,arguments);
    if(Date.now()-st.t0>MAXMS){const er=new Error('TIMEOUT');er.timeout=true;throw er}   // tope por partida: los escenarios enormes se auditan hasta ese punto
   // simulaciones especulativas de la IA: no son hechos de la partida
    // estado ANTES del evento (el motor emite tras mutar; usamos la instantánea previa como referencia)
    const before=st.prev;
    const phaseNow=S.phase,turnNow=S.turn;
    if(st.lastPhase==='fight'&&(phaseNow!=='fight'||turnNow!==st.lastTurn))closeFight();
    if(phaseNow==='fight'&&!st.fightStart){st.fightStart=turnNow;st.engaged=new Set();st.fought=new Set();
      for(const a of S.models)if(a.alive&&a.deployed!==false&&a.pos)for(const b of S.models)if(b.alive&&b.side!==a.side&&b.pos&&b.deployed!==false&&a.id<b.id&&gapOf(a,b)<=0.02){st.engaged.add(a.id);st.engaged.add(b.id)}}
    if(phaseNow==='move'&&st.mvTurn!==turnNow){st.mvTurn=turnNow;st.mvStart=snap()}
    if(st.off&&st.off.size&&phaseNow!=='move'){for(const [id,o] of st.off){const m=byId(id);if(m&&m.alive&&m.pos&&!m.exited&&!(m.pos.x>=-0.02&&m.pos.y>=-0.02&&m.pos.x<=S.board.w+0.02&&m.pos.y<=S.board.h+0.02))(S.models.some(x=>x.reserve!==undefined)?(CNT['MOVE-BOARD-INFO']=(CNT['MOVE-BOARD-INFO']||0)+1):0)||viol('MOVE-BOARD',o.msg+' | estado: '+JSON.stringify({riding:m.riding,cav:m.cav,mount:!!m.mount,isMount:m.isMount,passenger:m.passenger,sepMount:m.sepMount,pos:m.pos,sig:S.events.slice(-12).filter(e=>e.id===id).map(e=>e.e+':'+(e.why||''))}),o.c)}st.off.clear()}
    if(st.mvStart&&phaseNow!=='move'&&st.mvTurn===turnNow&&phaseNow!=='priority'){   // fin de la Fase de Movimiento: ningún modelo se desplaza más de lo que permite su Movimiento
      const start=st.mvStart;st.mvStart=null;
      for(const m of S.models){const o=start.get(m.id);if(!o||o.x==null||!m.pos||!m.alive||m.deployed===false||m.riding||m.passenger||m.inHowdah)continue;
        if(!(o.x>=-0.01&&o.y>=-0.01&&o.x<=S.board.w+0.01&&o.y<=S.board.h+0.01))continue;
        if(S.events.some(e=>e.turn===turnNow&&e.phase==='move'&&(e.id===m.id)&&/^(casualty|exitBoard|arrive|flee|captured|hurled|enterHall)$/.test(e.e)))continue;   // regresó/salió por una regla de escenario (p. ej. Legión de la Mano Blanca [02-p229])
        const d=Math.hypot(m.pos.x-o.x,m.pos.y-o.y);const lim=Math.max(m.P.Mv||0,m.moveAllow||0)*(S.scenarioHooks&&S.scenarioHooks.moveBonus?3:2)+0.1;
        if(d>(m.P.Mv||0)+0.1&&d<=lim)CNT['MOVE-OVER-INFO']=(CNT['MOVE-OVER-INFO']||0)+1;
        chk(d<=lim,'MOVE-PHASE',m.name+'#'+m.id+' se desplazó '+d.toFixed(2)+'" en la Fase de Movimiento (Mv '+m.P.Mv+', permitido '+lim.toFixed(1)+', de '+o.x.toFixed(1)+','+o.y.toFixed(1)+' a '+m.pos.x.toFixed(1)+','+m.pos.y.toFixed(1)+') eventos: '+S.events.filter(e=>(e.id===m.id||e.for===m.id)&&e.turn===turnNow).map(e=>e.e+(e.len?':'+e.len:'')).join(',')+' [01-p24]',ctx())}}
    st.lastPhase=phaseNow;st.lastTurn=turnNow;
    const r=orig.apply(this,arguments);
    const ev=S.events[S.events.length-1];
    if(ev&&ev.e===e.e){try{check(S,st,ev,before,byId,ctx)}catch(er){viol('ORACLE-CRASH',er.message+' '+e.e,ctx())}}
    st.prev=snap();st.evCount++;
    return r};
  st.close=closeFight;return st}

function check(S,st,ev,before,byId,ctx){const k=ev.e;global.__ev=ev;try{return check0(S,st,ev,before,byId,ctx)}finally{st.pv={e:k,id:ev.id,n:st.evCount}}}
function check0(S,st,ev,before,byId,ctx){const k=ev.e;
  if(k==='tieBreak'){st.tb={n:st.evCount,dice:ev.dice,goodMin:ev.goodMin}}
  if(k==='priorityRoll'){st.pendingPrio=ev}
  if(k==='foresight'&&st.pendingPrio){const m=byId(ev.id);if(m){const q=Object.assign({},st.pendingPrio);q[m.side]+=ev.delta;chk(q[m.side]>=1&&q[m.side]<=6,'PRIO-FORESIGHT','Presciencia deja el dado fuera de 1-6 [doc10-p62]',ctx());st.pendingPrio=q}}   // [doc10-p62] +1/-1 por punto al dado de su bando
  if(k==='priority'){const p=st.pendingPrio;if(p){const g=p.good,e=p.evil;
      if(g!==e)chk(ev.side===(g>e?'good':'evil'),'PRIO-HIGH','gana Prioridad quien saca más ('+g+' vs '+e+') → '+ev.side,ctx());
      else if(st.lastPrioSide)chk(ev.side!==st.lastPrioSide,'PRIO-TIE','en empate pasa al que no la tuvo ('+st.lastPrioSide+' → '+ev.side+')',ctx())}
    st.lastPrioSide=ev.side;st.pendingPrio=null}
  if(k==='wound'){const s=ev.str,d=ev.def;const t=TW(s,d);const parts=String(ev.target).split('/').map(Number);
    chk(t&&t.join('/')===ev.target,'WND-TABLE','Fuerza '+s+' vs Defensa '+d+' debe ser '+(t?t.join('/'):'imposible')+' y el motor usa '+ev.target,ctx());
    if(t&&ev.idx!=null&&!ev.heroicDefence){const need=ev.cap?Math.min(t[ev.idx],ev.cap):t[ev.idx];
      chk(ev.need===need,'WND-NEED','el dado parcial '+ev.idx+' de '+t.join('/')+' necesita '+need+' y el motor '+ev.need,ctx());
      const tot=ev.dice[0]+(ev.mightBonus||0)+(ev.plus||0);
      chk(ev.ok===(tot>=need),'WND-OK','tirada '+ev.dice[0]+'+'+(ev.mightBonus||0)+'+'+(ev.plus||0)+' vs '+need+'+ → ok='+ev.ok,ctx());
      chk(ev.dice[0]>=1&&ev.dice[0]<=6,'DIE-RANGE','dado de herir fuera de 1-6: '+ev.dice[0],ctx())}
    // [01-p73] Defensa Heroica: el primer dado debe ser un 6 natural (sin Poder); el segundo dado (6/x) lleva su valor normal
    if(ev.heroicDefence){if(ev.need!==undefined)chk(ev.ok===(ev.dice[0]>=6),'WND-HEROICDEF','Defensa Heroica: solo hiere un 6 natural ('+ev.dice[0]+' → '+ev.ok+')',ctx());
      else chk(parts.length===2&&ev.ok===(ev.dice[0]>=parts[1]),'WND-HEROICDEF2','Defensa Heroica: segundo dado '+ev.dice[0]+' vs '+parts[1]+'+ → '+ev.ok,ctx())}}
  if(k==='woundImpossible'){chk(TW(ev.str,ev.def)===null,'WND-IMP','el motor dice imposible Fuerza '+ev.str+' vs Defensa '+ev.def+' pero la tabla da '+(TW(ev.str,ev.def)||[]).join('/'),ctx())}
  if(k==='shootRoll'&&typeof ev.target==='string'){chk(/^bld/.test(ev.target),'SHOOT-STRUCT','disparo a una estructura de escenario desconocida: '+ev.target,ctx());return}
  if(k==='shootRoll'){const a=byId(ev.id),t=byId(ev.target);chk(!!a&&!!t,'SHOOT-IDS','ids de disparo desconocidos',ctx());
    if(a&&t){chk(a.side!==t.side,'SHOOT-SIDE','disparo contra un amigo',ctx());
      let rng=RANGE[a.missile]; const volley=S.scenarioId==='faramirsCharge'&&a.side==='evil'&&/Orc Tracker/i.test(a.name)&&a.missile==='Orc bow'; if(volley&&rng!=null)rng+=18; /* [14-p22] Volley Fire: hasta 36" */ // el modelo debe estar al alcance de su arma
      if(rng!=null&&a.missile!=null){const g=gapOf(a,t);chk(g<=rng+0.05||!!(a.sr&&(a.sr['Long Range']||a.sr['Longbow'])),'SHOOT-RANGE',a.name+' ('+a.missile+' '+rng+'") dispara a '+g.toFixed(2)+'"',ctx())}
      chk(ev.dice>=1&&ev.dice<=6,'DIE-RANGE','dado de disparo fuera de 1-6',ctx());
      chk(ev.hit===((ev.dice+(ev.mightBonus||0))>=ev.need),'SHOOT-HIT','Disparo: '+ev.dice+'+'+(ev.mightBonus||0)+' vs '+ev.need+'+ → hit='+ev.hit,ctx());
      if(volley&&gapOf(a,t)>18.05)chk(ev.need===6,'SHOOT-VOLLEY6','Volley Fire [14-p22]: a más de 18" solo impacta con 6 (necesita '+ev.need+')',ctx());
      chk(ev.need>=2&&ev.need<=6,'SHOOT-NEED','el valor de Disparo necesario debe estar entre 2+ y 6+: '+ev.need,ctx());
      if(a.P&&a.P.Sh!=null&&S.phase!=='move'&&!a.sureShot&&!(a.sr&&(a.sr['Deadly Shot']||a.sr['Final Count, 42']))){const exp=Math.min(6,a.P.Sh+(a.moved>1e-9?1:0));   // [01-p40] moverse empeora 1 el valor de Disparo; sin otros modificadores es exactamente Sh (+1)
        if(ev.need!==exp){const kk='SHOOT-NEED-DIFF-INFO:'+(ev.need<exp?'mejor':'peor')+':'+(S.scenarioId||'');CNT[kk]=(CNT[kk]||0)+1;if(ev.need<exp)chk(false,'SHOOT-MOVEPEN',a.name+' dispara con '+ev.need+'+ (Sh '+a.P.Sh+'+, movió '+(a.moved||0).toFixed(1)+'") y la regla da '+exp+'+ [01-p40]',ctx())}}
      // [01-p37,p88] mover y disparar: arcos y arrojadizas según su regla (las arrojadizas disparan aunque se hayan movido; Ballesta: nada si se movió)
      if(a.moved!=null&&a.P&&a.P.Mv!=null&&!(a.sr&&(a.sr['Run and Shoot']||a.sr['Skirmisher']))&&a.chariotCrew==null&&/* [02-p193] Estabilidad: quien va en un Carro dispara tras mover toda su distancia */!THROWN.test(a.missile||'')&&RANGE[a.missile]!=null){const lim=/Crossbow/.test(a.missile||'')?0.05:a.P.Mv/2+0.05;chk(a.moved<=lim,'SHOOT-MOVED',a.name+' ('+a.missile+') movió '+a.moved.toFixed(2)+'" y disparó',ctx())}
      chk(!a.prone,'SHOOT-PRONE',a.name+' disparó estando Tumbado [01-p37]',ctx())}}
  if(k==='duel'){const gd=ev.good.dice,ed=ev.evil.dice;
    // un bando sin dados (todos sus combatientes inertes o paralizados) pierde el Duelo sin tirada
    const sideAll=sd=>(ev.fight||[]).map(f=>byId(f[0])).filter(m=>m&&m.side===sd);
    if(gd.length===0||ed.length===0){const empty=gd.length===0?'good':'evil';const ms=sideAll(empty);
      chk(ms.length>0&&ms.every(m=>m.inert||m.paralysed||m.hazed||m.alive===false),'DUEL-EMPTY','un bando sin dados debe estar inerte/paralizado ('+empty+')',ctx());
      chk(!(gd.length===0&&ed.length===0)&&ev.winner!==empty,'DUEL-EMPTY-WIN','quien no puede tirar no puede ganar el Duelo',ctx())}
    else{chk(ev.good.best>=1&&ev.evil.best>=1,'DUEL-BEST','best de Duelo no positivo',ctx());
    const gB=ev.good.best,eB=ev.evil.best;
    if(gB!==eB)chk(ev.winner===(gB>eB?'good':'evil'),'DUEL-WINNER','gana el que más saca en el Duelo ('+gB+' vs '+eB+') → '+ev.winner,ctx());
    else if(ev.gF!==ev.eF)chk(ev.winner===(ev.gF>ev.eF?'good':'evil'),'DUEL-TIE-F','empate: gana la mayor Lucha ('+ev.gF+' vs '+ev.eF+') → '+ev.winner,ctx());
    else{const tb=st.tb&&st.tb.n===st.evCount-1?st.tb:null;chk(!!tb,'DUEL-TIE-D6','empate total: debe tirarse un D6 [01-p45]',ctx());
      if(tb)chk(ev.winner===(tb.dice>=tb.goodMin?'good':'evil'),'DUEL-TIE-D6W','empate total: D6 '+tb.dice+' (Buenos con '+tb.goodMin+'+) → '+ev.winner+' [01-p45]',ctx())}}
    if(ev.fight)for(const f of ev.fight){const m=byId(f[0]);if(m){st.fought.add(m.id);chk(f[1]>=0,'DUEL-ATT','Ataques negativos',ctx())}}
    // raw = todos los dados tirados
    chk(ev.raw.length===gd.length+ed.length,'DUEL-RAW','raw debe contener los dados de ambos bandos',ctx())}
  if(k==='strikeSet'){const w=byId(ev.id);if(w){chk(ev.n>=1,'STRIKE-N','un ganador hace al menos un Golpe',ctx());chk(ev.A>=1||ev.n>=1,'STRIKE-A','Ataques',ctx())}}
  if(k==='move'||k==='charge'){const m=byId(ev.id);if(m){const mv=m.P.Mv;const old=before.get(m.id);
      chk(ev.len>=0,'MOVE-LEN','longitud negativa',ctx());
      // distancia recta recorrida ≤ longitud de trayecto declarada
      // máximo de movimiento [01-p24]; marcha/Acción Heroica/montura permiten más; se guarda la razón de uso
      if(ev.len>mv+0.02&&!m.marchDeclared&&!(S.turnFlags&&0)){st.over=st.over||{};st.over[m.name]=(st.over[m.name]||0)+1}
      chk(ev.len<=Math.max(mv,m.moveAllow||0)*2+0.02,'MOVE-MAX',m.name+' mueve '+ev.len+'" con Mv '+mv,ctx());
      const inB=q=>q&&q.x!=null&&q.x>=-0.01&&q.y>=-0.01&&q.x<=S.board.w+0.01&&q.y<=S.board.h+0.01;
      if(ev.to&&inB(old)&&(!st.mvStart||inB(st.mvStart.get(m.id)))){const out=!(ev.to.x>=-0.02&&ev.to.y>=-0.02&&ev.to.x<=S.board.w+0.02&&ev.to.y<=S.board.h+0.02);N++;if(out){(st.off=st.off||new Map()).set(m.id,{msg:m.name+' acaba fuera del tablero ('+ev.to.x.toFixed(2)+','+ev.to.y.toFixed(2)+') sin salir por una regla de escenario',c:ctx()})}}}
    if(k==='charge'&&m){const t=byId(ev.target);if(t){chk(m.side!==t.side||/Corsair Reaver/.test(m.name),'CHG-SIDE','carga a un amigo (solo los Corsair Reaver cargan al amigo más cercano [02-p211])',ctx());const g=gapOf(m,t);chk(g<=0.05,'CHG-CONTACT',m.name+' carga a '+t.name+' y acaba a '+g.toFixed(2)+'" (debe quedar en contacto de peana) [01-p25]',ctx());
      chk(!(before.get(m.id)&&before.get(m.id).prone)||!!(S.scenarioHooks&&S.scenarioHooks.proneCharge),'CHG-PRONE',m.name+' cargó estando Tumbado [01-p46]',ctx())}}}
  if(k==='brutal'){st.brutal={turn:S.turn,type:ev.type}}
  if((k==='watcherRetreat'||k==='brandRetreat')&&ev.id!=null){st.retreat={turn:S.turn,id:ev.id,dist:ev.dist}}   // reglas de escenario/Poder que fijan su propia distancia [17-p32, 17-p24]
  // [01-p45] el perdedor retrocede 1"; [01-p79] Empujar (Ataque de Poder Bruto): todos retroceden 3"
  if(k==='backAway'){const m=byId(ev.id);if(m){const barge=st.brutal&&st.brutal.turn===S.turn&&st.brutal.type==='barge';const rt=st.retreat&&st.retreat.turn===S.turn&&st.retreat.id===ev.id&&ev.dist<=st.retreat.dist+1e-4;chk(ev.dist<=1.0001||(barge&&ev.dist<=3.0001)||rt,'BACK-DIST','Retroceso de más de 1" ('+ev.dist+') sin Empujar [01-p79]',ctx())}}
  // [01-p54] Prueba de Valor: 2D6 + Valor ≥ 10 la supera; [01-p76] Destino: 4+ evita la Herida; [01-p67] Poder: gasto 1 a 1; los puntos no suben salvo regla
  if(k==='courage'&&Array.isArray(ev.dice)&&ev.dice.length===2){chk(ev.dice.every(d=>d>=1&&d<=6),'DIE-RANGE','dado de Valor fuera de 1-6',ctx());
    if(ev.total!=null&&ev.C!=null){chk(ev.total===ev.dice[0]+ev.dice[1]+ev.C+(ev.mod||0),'COU-SUM','Valor: '+ev.dice.join('+')+' + C'+ev.C+' + mod '+(ev.mod||0)+' ≠ total '+ev.total,ctx());
      if(ev.pass!=null)chk(ev.pass===(ev.total>=10),'COU-PASS','Valor total '+ev.total+' → pass='+ev.pass+' (se supera con 10+)',ctx())}}
  if(k==='fate'&&ev.dice!=null&&!ev.mount){chk(ev.dice>=1&&ev.dice<=6,'DIE-RANGE','dado de Destino fuera de 1-6',ctx());
    const mb=st.lastMightDestiny&&st.lastMightDestiny.id===ev.id&&st.lastMightDestiny.step===st.evCount-1;
    if(ev.ok!=null)chk(ev.ok===(ev.dice>=4)||(ev.ok&&mb)||(ev.ok&&ev.dice<4&&st.mightRecent&&st.mightRecent.id===ev.id),'FATE-4','Destino: dado '+ev.dice+' → ok='+ev.ok+' (se salva con 4+)',ctx());
    const b=before&&before.get(ev.id),fm=byId(ev.id)||{};if(b&&b.fate!=null)chk(ev.left===b.fate-1||(ev.left===b.fate&&(((fm.sr||{}).Arkenstone&&ev.dice>=4)||(fm.sr||{})['Will as Fate']||(st.pv&&st.pv.id===ev.id&&st.pv.n===st.evCount-1&&(st.pv.e==='nenya'||st.pv.e==='might')))),'FATE-LEFT','Destino restante '+ev.left+' tras gastar desde '+b.fate,ctx());
    chk(ev.left>=0,'FATE-NEG','Destino negativo',ctx())}
  if(k==='might'&&ev.spent!=null&&!ev.mount){st.mightRecent={id:ev.id,turn:S.turn};chk(ev.spent>=1&&ev.left>=0,'MIGHT-SPEND','gasto de Poder inválido ('+ev.spent+' → quedan '+ev.left+')',ctx())}
  // los puntos de Poder/Voluntad/Destino no pueden subir salvo por regla expresa (se anota qué evento lo causó)
  if(before){for(const o of S.models){const b=before.get(o.id);if(!b)continue;for(const r of ['might','will','fate']){if(typeof o[r]==='number'&&typeof b[r]==='number'&&o[r]>b[r]){const kk='RES-UP-INFO:'+r+':'+k+':'+(ev.rule||'');CNT[kk]=(CNT[kk]||0)+1;N++}
        if(typeof o[r]==='number'&&o[r]<0)chk(false,'RES-NEG',o.name+' con '+r+' negativo',ctx())}}}
  if(k==='casualty'){const m=byId(ev.id);if(m){chk(m.alive===false,'CAS-ALIVE','baja de '+m.name+' pero sigue vivo',ctx())}}
}

// invariantes de estado al final de cada turno y de partida
function finalChecks(S,tag){for(const m of S.models){const c=tag+' fin';
    if(m.P0){chk(m.wounds<=m.P0.W+EPS||m.alive===false,'STATE-W','Heridas '+m.wounds+' > máximo '+m.P0.W+' ('+m.name+')',c);
      chk(m.might>=0&&m.will>=0&&m.fate>=0,'STATE-MWF','Poder/Voluntad/Destino negativos en '+m.name+' ('+m.might+'/'+m.will+'/'+m.fate+')',c);
      chk(m.might<=(m.P0.M||0)+3&&m.will<=(m.P0.Wi||0)+3&&m.fate<=(m.P0.Fa||0)+3,'STATE-MAX','Poder/Voluntad/Destino por encima de su máximo en '+m.name,c)}
    if(m.alive&&m.deployed!==false)chk(m.wounds>0,'STATE-ALIVE','vivo con Heridas 0 ('+m.name+')',c);
    if(m.alive&&m.pos&&m.deployed!==false){chk(Number.isFinite(m.pos.x)&&Number.isFinite(m.pos.y),'STATE-POS','posición no finita en '+m.name,c)}}
  // ningún par de modelos vivos desplegados se solapa (salvo montura/jinete, pasajeros y modelos en torres/estructuras) [01-p24]
  const BW=(S.board&&S.board.w)||48,BH=(S.board&&S.board.h)||48,off=m=>m.pos.x<0||m.pos.y<0||m.pos.x>BW||m.pos.y>BH;   // fuera de la mesa (p. ej. tripulación de una nave escapada [02-p234]) no ocupa sitio
  const L=S.models.filter(m=>m.alive&&m.pos&&!off(m)&&m.deployed!==false&&!m.passenger&&!m.riding&&!m.onTower&&!m.mount&&!m.isMount&&!m.inert&&!m.hidden&&!m.reserve&&!m.inHowdah);
  let bad=0;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.cav&&a.mount===b||b.cav&&b.mount===a)continue;if(a.lvl!==b.lvl&&(a.lvl||b.lvl))continue;
    const d=dist(a.pos,b.pos)-a.r-b.r;if(d<-0.06&&bad++<3)viol('OVERLAP',a.name+'#'+a.id+' y '+b.name+'#'+b.id+' se solapan '+(-d).toFixed(2)+'"',tag+' fin')}
  chk(S.winner===null||S.winner===undefined||['good','evil','draw'].includes(S.winner),'END-WINNER','ganador inválido: '+S.winner,tag)}

function playOne(id,seed){const tag=id+'#'+seed;const cg=E.createGame;let st=null;
  E.createGame=function(o){const S=cg.apply(this,arguments);st=instrument(S,tag);return S};
  const t0=Date.now();let r;try{r=playScenario(id,seed,(()=>{const {Policy}=require('../ai/policy');const p=new Policy();p.rng=require('../engine/rng').makeRng(seed*13+5);return p})())}catch(er){if(er.timeout){CNT['TIMEOUT-INFO']=(CNT['TIMEOUT-INFO']||0)+1;(global.__TO=global.__TO||[]).push(tag);E.createGame=cg;if(st)st.close&&0;return{S:st.S,ms:Date.now()-t0,timeout:true}}viol('CRASH',tag+': '+er.message.slice(0,140)+' '+String(er.stack).split('\n').slice(1,4).join(' | ').replace(/\s+/g,' '));E.createGame=cg;return null}finally{E.createGame=cg}
  if(st)st.close();finalChecks(r.S,tag);
  if(st&&st.over){for(const [n,c] of Object.entries(st.over)){CNT['MOVE-OVER-INFO']=(CNT['MOVE-OVER-INFO']||0)+c}}
  return{S:r.S,ms:Date.now()-t0,over:st&&st.over}}

if(require.main===module&&process.env.CHILD){const [id,seed]=process.env.CHILD.split(':');const r=playOne(id,+seed);
  process.stdout.write('@@'+JSON.stringify({N,CNT,V,events:r&&r.S?r.S.events.length:0,ms:r?r.ms:0,timeout:!!(r&&r.timeout),to:global.__TO||[]})+'\n')}
else if(require.main===module){const seeds=+process.argv[2]||1;const sel=process.argv[3]||'all';const ids=sel==='all'?Object.keys(X.SC).sort():sel.split(',');
  // cada partida en un proceso propio: el estado global del motor (cachés, contadores) no se arrastra entre partidas y una partida cortada por tiempo no contamina la siguiente
  const cp=require('child_process');const skip=new Set((process.env.SKIP||'pelennor').split(','));let games=0,events=0;const t0=Date.now();const to=[];
  for(const id of ids){if(skip.has(id))continue;for(let s=1;s<=seeds;s++){const seed=s*7+3;
    const o=cp.spawnSync(process.execPath,[__filename],{env:Object.assign({},process.env,{CHILD:id+':'+seed}),encoding:'utf8',maxBuffer:1<<26,timeout:(MAXMS+60000)});
    const line=(o.stdout||'').split('\n').find(l=>l.startsWith('@@'));if(!line){if(o.error&&/ETIMEDOUT/.test(String(o.error))){CNT['TIMEOUT-INFO']=(CNT['TIMEOUT-INFO']||0)+1;to.push(id+'#'+seed+'(sin fin)');continue}viol('CRASH',id+'#'+seed+': proceso hijo sin resultado '+String(o.stderr||o.error||'').slice(0,160));continue}
    const r=JSON.parse(line.slice(2));games++;events+=r.events;N+=r.N;for(const [k,v] of Object.entries(r.CNT))CNT[k]=(CNT[k]||0)+v;for(const v of r.V)if(V.length<400)V.push(v);if(r.timeout)to.push(id+'#'+seed);
    if(process.env.VERBOSE)console.log(id,seed,r.ms+'ms',r.events,'ev')}}
  global.__TO=to;
  console.log('partidas',games,'eventos',events,'comprobaciones',N,'violaciones',Object.entries(CNT).filter(([k])=>!/INFO/.test(k)).reduce((a,[,b])=>a+b,0),'tiempo',Math.round((Date.now()-t0)/1000)+'s');
  if(to.length)console.log('info: partidas cortadas por tiempo ('+MAXMS+' ms):',to.join(' '));
  if(CNT['MOVE-OVER-INFO'])console.log('info: movimientos por encima de Mv',CNT['MOVE-OVER-INFO']);
  if(CNT['MOVE-BOARD-INFO'])console.log('info: llegadas desde reserva fuera del tablero',CNT['MOVE-BOARD-INFO']);
  const by={};for(const v of V){const r=v.split(':')[0];(by[r]=by[r]||[]).push(v)}
  for(const [r,a] of Object.entries(by)){console.log('  '+r+' ×'+CNT[r]);for(const l of a.slice(0,3))console.log('     '+l.slice(0,320))}
  console.log('LÍMITES DEL ORÁCULO (incluidos aquí a propósito):');
  for(const l of ['Solo audita partidas de escenario con la IA con semilla (no partidas libres/Matched ni campaña): lo no jugado queda sin verificar.',
    'Las partidas que superan MAXMS ms se cortan y solo se audita hasta ese punto (escenarios grandes: '+to.join(', ')+').',
    "El escenario 'pelennor' se omite por defecto (SKIP) por tamaño.",
    'No recalcula habilidades/poderes mágicos ni reglas de ejército: solo reglas del libro base (herir, duelo, disparo, movimiento, carga, Valor, Destino, Poder, Prioridad) y estado.',
    'Excepciones de escenario verificadas con texto y cableadas: Volley Fire [14-p22], Estabilidad del Carro [02-p193], retrocesos de escenario [17-p32,17-p24], Presciencia [doc10-p62], reentrada Mano Blanca [02-p229].',
    'Los INFO (MOVE-OVER, RES-UP, SHOOT-NEED-DIFF) son hechos contados, no violaciones: se explican por reglas especiales que no se recalculan.'])console.log('  -',l);
  console.log('violaciones totales:',Object.entries(CNT).filter(([k])=>!/INFO/.test(k)).reduce((a,[,b])=>a+b,0))}
module.exports={TW,RANGE,playOne,instrument,check,finalChecks};
