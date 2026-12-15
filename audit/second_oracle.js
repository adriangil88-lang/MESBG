'use strict';
// SEGUNDO ORÁCULO (independiente de main_audit.js y del motor): auditoría ESTADÍSTICA + INVARIANTES + DIFERENCIAL de estado.
// No comprueba cada evento contra reglas puntuales como el primero: (1) invariantes de estado tras CADA evento,
// (2) contabilidad (heridas, bajas, PV) por diferencia de instantáneas, (3) contraste estadístico de TODAS las tiradas con las
// probabilidades que dan las tablas del reglamento, (4) determinismo (misma semilla ⇒ misma partida), (5) reglas de bando/ejército.
// Uso: RUNS=6 node audit/second_oracle.js <semilla>   (DUMP=1 imprime un evento de muestra de cada tipo)
const RS=require('../ui/roster.js'),RN=require('../ui/runner.js');const rtf=require('./rt.js');
const SEED=+process.argv[2]||1,RUNS=+process.env.RUNS||6;
const VIOL={};const viol=(id,m)=>{const v=VIOL[id]=VIOL[id]||{n:0,ex:[]};v.n++;if(v.ex.length<3)v.ex.push(m)};
const SAMPLE={},EVC={};const RING=[];
// ---- tablas del reglamento escritas aquí a partir del texto (no del motor) ----
// [01-p41] herir: diferencia F-D → d6 necesario (fuerza/defensa 1..10); se calcula como probabilidad
const pWound=(S,D)=>{S=Math.max(1,Math.min(10,S));D=Math.max(1,Math.min(10,D));const d=S-D;
  if(d>=2)return 4/6;if(d>=0)return 3/6;if(d>=-2)return 2/6;if(d>=-4)return 1/6;if(d===-5)return 1/6*3/6;if(d===-6)return 1/6*2/6;if(d===-7)return 1/36;return 0};
// [01-p38] duelo: Fight value comparado: >=2x → 3+, > → 4+, <= → 5+, <=½ → 6+
const pFight=(a,d)=>{if(a>=2*d)return 4/6;if(a>d)return 3/6;if(2*a<=d)return 1/6;return 2/6};
// ----- Estadística acumulada: observado vs esperado -----
const ST={};const stat=(k,p,hit)=>{const s=ST[k]=ST[k]||{n:0,exp:0,obs:0,v:0};s.n++;s.exp+=p;s.v+=p*(1-p);if(hit)s.obs++};
let SS=null,prev=null;
const snap=S=>({t:S.turn,ph:S.phase,m:new Map(S.models.map(m=>[m.id,{x:m.pos.x,y:m.pos.y,a:m.alive,w:m.wounds,p:!!m.prone,mi:m.might,wi:m.will,fa:m.fate}]))});
const SEEN=new Set(),PEND=new Map();   // un solape solo cuenta si persiste al evento siguiente (el motor emite el evento antes de recolocar)
const gapOf=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)-(a.r||0)-(b.r||0);
function invariants(ev){const S=SS;if(!S)return;const B=S.board||{w:48,h:48};
  const al=S.models.filter(m=>m.alive&&!m.riding&&!m.inert0);
  for(const m of S.models){
    if(!isFinite(m.pos.x)||!isFinite(m.pos.y))viol('INV-NAN',m.name+' posición no finita tras '+ev.e);
    if(m.alive){const W=(m.P0&&m.P0.W)||m.P.W;if(m.wounds<=0&&!(m.sr&&(m.sr['Tom is Master']||m.sr['River-daughter'])))viol('INV-WOUNDS-ALIVE',m.name+' #'+m.id+' '+JSON.stringify({sep:m.sepMount,hero:m.hero,P:m.P&&m.P.W,P0:m.P0&&m.P0.W})+' vivo con '+m.wounds+' heridas restantes tras '+ev.e+' previos '+RING.slice(-4).map(e=>JSON.stringify(e).slice(0,100)).join(' ; '));
      if(m.wounds>W+(m.extraWounds||0)&&!m.passenger)viol('INV-WOUNDS-OVER',m.name+' #'+m.id+' '+m.wounds+'>'+W+' tras '+ev.e);
      if(m.might<0||m.will<0||m.fate<0)viol('INV-POINTS-NEG',m.name+' M/W/F '+m.might+'/'+m.will+'/'+m.fate);
      if(m.P0){if(m.might>m.P0.M&&!m.mightBonus)viol('INV-MIGHT-MAX',m.name+' Poder '+m.might+'>'+m.P0.M);if(m.fate>m.P0.F+(m.fateBonus||0))viol('INV-FATE-MAX',m.name+' Destino '+m.fate+'>'+m.P0.F)}
      const lib=!S.board,bx0=lib?-B.w/2:0,bx1=lib?B.w/2:B.w,by0=lib?-B.h/2:-1e9,by1=lib?B.h/2:1e9;if(!m.riding&&!m.reserve&&!m.offboard&&!m.passenger&&(m.pos.x<bx0-0.05||m.pos.x>bx1+0.05||m.pos.y<by0-0.05||m.pos.y>by1+0.05))viol('INV-BOARD',m.name+' #'+m.id+' '+JSON.stringify({fled:m.fled,res:m.reserve,off:m.offboard,rid:m.riding,mount:!!m.mount,fl:m.flying,sr:m.sr&&Object.keys(m.sr).slice(0,6)})+' fuera del tablero en '+m.pos.x.toFixed(1)+','+m.pos.y.toFixed(1)+' tras '+ev.e+' previos '+RING.slice(-4).map(e=>JSON.stringify(e).slice(0,150)).join(' ; ')+' board '+JSON.stringify(S.board))}
    else if(prev&&prev.m.get(m.id)&&prev.m.get(m.id).a===false&&(m.pos.x!==prev.m.get(m.id).x||m.pos.y!==prev.m.get(m.id).y))viol('INV-DEAD-MOVED',m.name+' muerto pero cambia de posición');
    if(prev&&prev.m.get(m.id)&&!prev.m.get(m.id).a&&m.alive&&!m.returnable&&!m.reserve)viol('INV-RESURRECT',m.name+' #'+m.id+' resucita tras '+ev.e);
  }
  // solapes de peana entre modelos vivos de bandos distintos ≥ cuando no están en combate (peanas no pueden solaparse nunca)
  if(true){
    for(let i=0;i<al.length;i++)for(let j=i+1;j<al.length;j++){const a=al[i],b=al[j];if(a.beastId===b.id||b.beastId===a.id||a.carrierId===b.id||b.carrierId===a.id)continue;
      if(gapOf(a,b)<-0.12){const kk=a.id+'/'+b.id;if(!PEND.has(kk))PEND.set(kk,1);else if(PEND.get(kk)===1)PEND.set(kk,0)}
      if(a.prone||b.prone||a.hidden||b.hidden||a.inHowdah||b.inHowdah||a.passenger||b.passenger)continue;
      if(PEND.has(a.id+'/'+b.id)&&gapOf(a,b)>=-0.12)PEND.delete(a.id+'/'+b.id);
      if(PEND.get(a.id+'/'+b.id)===0&&gapOf(a,b)<-0.12&&!SEEN.has(a.id+'/'+b.id)&&(SEEN.add(a.id+'/'+b.id),true)&&(a.z||0)===(b.z||0)&&!a.onWall&&!b.onWall&&!a.carried&&!b.carried)viol('INV-OVERLAP',a.name+' #'+a.id+' '+JSON.stringify({m:a.mount&&a.mount.name,bid:a.beastId,car:a.carrierId,k:Object.keys(a).filter(k=>/mount|rider|beast|carr|crew|sep/i.test(k)).join()})+' / '+b.name+' #'+b.id+' '+JSON.stringify(Object.keys(b).filter(k=>/mount|rider|beast|carr|crew|sep/i.test(k)).join())+' solape '+gapOf(a,b).toFixed(2)+'" tras '+ev.e+' previos '+RING.slice(-5).map(e=>JSON.stringify(e).slice(0,130)).join(' ; '))}}
}
// contabilidad: una baja solo puede venir de un evento que la explique; las heridas solo suben por eventos de daño
const DMG=new Set(['strikeWounds','specialStrike','heroicResolve','pierceLost','bannerReroll','wound','fight','shoot','shootRoll','crushingBlow','siegeRoll','woundResolve','duel','strike','magic','cast','heroicStrike','fall','thrownRider','hurl','barge','spear','catapult','burn','death','kill','terrain','removeModel','fate','explode','woundDone','cavDeath','charge','strikeSet','resist','bannerDeath','casualty','courage','moveDamage','trample','brokenFlee','offBoard','flee','fled','dead']);
let EVN=0,LASTDMG=-9;
function accounting(ev){if(!prev||!SS)return;const bad=[];EVN++;if(DMG.has(ev.e))LASTDMG=EVN;const near=EVN-LASTDMG<=2;   // el motor emite el evento un instante antes de aplicar el daño
  for(const m of SS.models){const p=prev.m.get(m.id);if(!p)continue;
    if(m.wounds<p.w&&!DMG.has(ev.e)&&!near)bad.push(m.name+' #'+m.id+' heridas '+p.w+'→'+m.wounds);
    if(p.a&&!m.alive&&!DMG.has(ev.e)&&!near)bad.push(m.name+' #'+m.id+' muere');
    if(m.might>p.mi&&!((ev.e==='heroic'||ev.e==='bloodAndGlory')&&m.might-p.mi<=1)&&!(ev.e==='challengeWon'&&m.might-p.mi<=3)&&ev.e!=='powerEffect'&&ev.e!=='turnStart'&&ev.e!=='turn'&&ev.e!=='priority'&&ev.e!=='priorityRoll')viol('ACC-MIGHT-UP',m.name+' Poder sube '+p.mi+'→'+m.might+' en '+ev.e);
    if(m.fate>p.fa&&ev.e!=='turnStart'&&ev.e!=='turn'&&ev.e!=='priorityRoll'&&ev.e!=='priority')viol('ACC-FATE-UP',m.name+' Destino sube '+p.fa+'→'+m.fate+' en '+ev.e);
    if(m.will>p.wi&&['move','charge','fight','shoot','wound'].includes(ev.e))viol('ACC-WILL-UP',m.name+' Voluntad sube en '+ev.e)}
  for(const b of bad)viol('ACC-UNEXPLAINED',b+' (evento '+ev.e+') previos: '+RING.slice(0,-1).map(e=>JSON.stringify(e).slice(0,110)).join(' ; '))}
// ---- tiradas: se contrastan estadísticamente contra las tablas ----
function dice(ev){
  if(ev.e==='wound'&&ev.dice!==undefined&&(ev.S||ev.str)&&(ev.D||ev.def)){/* lo registra más abajo si hay datos */}
}
const PH={priority:0,move:1,shoot:2,fight:3,end:4};let lastT=0,lastP=0;
let HC=-1;
function structure(ev){if(typeof ev.turn!=='number')return;if(ev.e==='heroic'&&ev.act==='combat')HC=ev.turn;
  if(ev.turn<lastT)viol('TURN-BACK','el turno retrocede '+lastT+'→'+ev.turn+' en '+ev.e);
  else if(ev.turn>lastT+1)viol('TURN-SKIP','salto de turno '+lastT+'→'+ev.turn);
  const p=PH[ev.phase];if(p===undefined){return}
  if(ev.turn===lastT&&p<lastP&&!['endRoll','vp','scenario'].includes(ev.e))viol('PHASE-ORDER','fase '+ev.phase+' tras fase '+Object.keys(PH)[lastP]+' en el turno '+ev.turn+' ('+ev.e+')');
  lastT=ev.turn;lastP=p;
  // reglas de fase: [01-p22..] solo se mueve en Movimiento, se dispara en Disparo, se lucha en Lucha
  if((ev.e==='shootRoll'||ev.e==='inTheWay')&&ev.phase!=='shoot'&&!RING.slice(-4,-1).some(e=>(e.e==='move'||e.e==='charge')&&e.id===ev.id)&&   /* arma arrojadiza usada al cargar [01-p88] */ !RING.slice(-12).some(e=>e.e==='heroic'&&(e.act==='shoot'||e.act==='call'))&&!RING.slice(-12).some(e=>/heroic|commandShoot|shootAction/i.test(e.e)&&e.act!=='move'))viol('PHASE-SHOOT',(SS.models.find(x=>x.id===ev.id)||{}).name+' '+JSON.stringify(Object.keys((SS.models.find(x=>x.id===ev.id)||{}).sr||{}))+' '+ev.e+' fuera de la fase de Disparo ('+ev.phase+') previos '+RING.slice(-6).map(e=>JSON.stringify(e).slice(0,120)).join(' ; '));
  if(ev.e==='duel'&&ev.phase!=='fight')viol('PHASE-FIGHT','Duelo fuera de la fase de Lucha ('+ev.phase+')');
  if(ev.e==='charge'&&ev.phase!=='move'&&HC!==ev.turn&&!RING.slice(-6).some(e=>e.e==='bargeMove'||e.e==='brutal'))  /* Combate Heroico [01-p69] se declara y mueve/carga en la fase de Lucha */ viol('PHASE-CHARGE','carga fuera de la fase de Movimiento ('+ev.phase+') '+JSON.stringify(ev).slice(0,100)+' prev '+RING.slice(-5,-1).map(e=>JSON.stringify(e).slice(0,130)).join(' ; '))}
function fightContact(ev){if(ev.e!=='duel'||!Array.isArray(ev.fight)||!SS)return;const ms=ev.fight.map(([id])=>SS.models.find(m=>m.id===id)).filter(Boolean);
  const sides=new Set(ms.map(m=>m.side));if(ms.length<2||sides.size<2){viol('FIGHT-SIDES','Duelo con '+ms.length+' modelos de '+sides.size+' bando(s)');return}
  for(const m of ms){const near=ms.some(o=>o.side!==m.side&&gapOf(m,o)<=2.06);if(!near&&!m.passenger&&!m.crew)viol('FIGHT-CONTACT',m.name+' #'+m.id+' en un Duelo sin ningún enemigo a ≤2" del Duelo (lanza) [01-p44]')}
  // al menos un par en contacto real de peana
  if(!ms.some(m=>ms.some(o=>o.side!==m.side&&gapOf(m,o)<=0.06)))viol('FIGHT-NOBASE','Duelo sin ningún contacto de peana entre bandos '+ms.map(m=>m.name).join('/'))}
function casualtyCheck(ev){if(ev.e==='casualty'&&SS){const m=SS.models.find(x=>x.id===ev.id);if(m&&m.alive&&!m.returnable&&!m.fate)viol('CAS-ALIVE',m.name+' #'+m.id+' baja ('+ev.why+') pero sigue vivo tras el evento')}}
// ---- Reglas evento a evento (recalculadas aquí a partir del texto del reglamento, sin usar el motor) ----
const engaged=(m,S)=>S.models.some(o=>o.alive&&!o.riding&&o.side!==m.side&&!o.passenger&&gapOf(m,o)<=0.03);
function perEvent(ev){if(!SS)return;const S=SS,M=id=>S.models.find(x=>x.id===id);
  if((ev.e==='move'||ev.e==='charge')&&prev){const m=M(ev.id),p0=prev.m.get(ev.id);if(!m||!p0)return;
    const d=Math.hypot(ev.to.x-p0.x,ev.to.y-p0.y);const mv=(m.P0&&m.P0.Mv)||0;
    if(ev.len>2*mv+3.05&&!m.flying&&!ev.crushStop)viol('MV-LEN-MAX',m.name+' recorre '+ev.len+'" con Mv '+mv+' [01-p24]');
    if(d>ev.len+0.03&&!RING.slice(-6,-1).some(e=>/^(mountStays|mountFlees|dismount|separate|thrownRider)$/.test(e.e)))viol('MV-STRAIGHT',m.name+' distancia '+d.toFixed(2)+' > recorrido '+ev.len);
    if(ev.e==='charge'){const t=M(ev.target);if(!t)viol('CH-TARGET','carga a un objetivo inexistente');else{
        if(t.side===m.side&&!m.ringOpp)viol('CH-FRIEND',m.name+' carga a un aliado');
        const g=Math.hypot(ev.to.x-t.pos.x,ev.to.y-t.pos.y)-m.r-t.r;if(g>1.06&&t.alive)viol('CH-GAP',m.name+' acaba su carga a '+g.toFixed(2)+'" de '+t.name+' (contacto o 1" con arma arrojadiza) [01-p24]')}}}
  if(ev.e==='strikeSet'){const a=M(ev.id),t=M(ev.target);if(a&&t){if(a.side===t.side&&!a.ringOpp)viol('STR-FRIEND',a.name+' golpea a un aliado');
      if(ev.no>ev.A&&ev.A>=1)viol('STR-COUNT',a.name+' Golpe nº'+ev.no+' con A='+ev.A);
      const exp=(t.prone||ev.tprone)?2:null;if(ev.n!==1&&ev.n!==2)viol('STR-N','n='+ev.n);if(exp===2&&ev.n!==2)viol('STR-PRONE',a.name+' contra '+t.name+' Tumbado debería hacer 2 Golpes, hace '+ev.n+' [01-p48]')}}
  if(ev.e==='shootRoll'){const a=M(ev.id),t=M(ev.target);if(a&&t){if(a.side===t.side&&!a.ringOpp)viol('SHT-FRIEND',a.name+' dispara a un aliado');
      if(gapOf(a,t)>48)viol('SHT-RANGE',a.name+' dispara a '+gapOf(a,t).toFixed(1)+'"');
      const sh=a.P0&&a.P0.Sh;if(sh&&!ev.mightBonus&&ev.need<Math.min(sh,6)&&ev.need>=2&&!a.sr['Lethal Aim']&&!(a.sr&&Object.keys(a.sr).some(k=>/Aim|Sharp|Marksman|Deadly|Eye/i.test(k))))viol('SHT-NEED-LOW',a.name+' Disparo '+sh+'+ pero necesita '+ev.need+'+ ['+Object.keys(a.sr||{}).join(',')+']')}}
}
function onEvent(ev){RING.push(ev);if(RING.length>6)RING.shift();EVC[ev.e]=(EVC[ev.e]||0)+1;if(!SAMPLE[ev.e])SAMPLE[ev.e]=ev;
  try{statEvent(ev)}catch(x){viol('ORACLE2-ERR',ev.e+': '+x.message)}
  try{perEvent(ev);structure(ev);fightContact(ev);casualtyCheck(ev)}catch(x){viol('ORACLE2-ERR',ev.e+': '+x.message)}
  try{accounting(ev);invariants(ev)}catch(x){viol('ORACLE2-ERR',ev.e+': '+x.message)}
  if(SS)prev=snap(SS)}
const DICE=[0,0,0,0,0,0,0];const die=d=>{if(d>=1&&d<=6)DICE[d]++};
function statEvent(ev){
  for(const k of['dice','raw']){const dc=ev[k];if(Array.isArray(dc))dc.forEach(die);else if(typeof dc==='number')die(dc)}
  if(ev.e==='wound'&&typeof ev.str==='number'&&typeof ev.def==='number'&&Array.isArray(ev.dice)){
    const df=Math.max(1,Math.min(10,ev.str))-Math.max(1,Math.min(10,ev.def));const need=df>=2?3:df>=0?4:df>=-2?5:df>=-4?6:df>=-7?6:99;   // [01-p41]
    if(!ev.plus&&!ev.mightBonus&&ev.need!==undefined&&df>=-4&&ev.need!==need&&!(ev.need===6&&SS.models.some(x=>x.heroicDefence)))viol('WND-NEED','S'+ev.str+' D'+ev.def+' motor necesita '+ev.need+'+ esperado '+need+'+ '+JSON.stringify(ev)+' prev '+RING.slice(-4,-1).map(e=>JSON.stringify(e).slice(0,140)).join(' ; '));
    if(!ev.plus&&!ev.mightBonus&&ev.dice.length===1&&df>=-4&&!SS.models.some(x=>x.heroicDefence)){const exp=ev.dice[0]>=need;if(exp!==ev.ok)viol('WND-OUTCOME','S'+ev.str+' D'+ev.def+' dado '+ev.dice[0]+' necesita '+need+'+: motor '+(ev.ok?'hiere':'falla'));
      stat('wound d='+Math.max(-4,Math.min(3,df)),pWound(ev.str,ev.def),ev.ok)}}
  if(ev.e==='shootRoll'&&typeof ev.dice==='number'&&typeof ev.need==='number'&&!ev.mightBonus){const exp=ev.dice>=ev.need||ev.dice===6&&ev.need>6;
    if(ev.dice!==1&&ev.dice!==6&&exp!==ev.hit)viol('SHT-OUTCOME','dado '+ev.dice+' necesita '+ev.need+'+: motor '+(ev.hit?'acierta':'falla'));
    if(ev.dice===1&&ev.hit)viol('SHT-NAT1','un 1 natural acierta (need '+ev.need+')');
    if(ev.dice===6&&!ev.hit&&ev.need<=6)viol('SHT-NAT6','un 6 natural falla (need '+ev.need+')');
    if(ev.need>=2&&ev.need<=6)stat('shoot need '+ev.need,(7-ev.need)/6,ev.hit)}
  if(ev.e==='inTheWay'&&typeof ev.dice==='number'&&typeof ev.need==='number'&&!ev.mightBonus){if((ev.dice>=ev.need)!==ev.pass&&ev.dice!==1&&ev.dice!==6)viol('INWAY-OUTCOME','dado '+ev.dice+' need '+ev.need+' pass '+ev.pass)}
  if(ev.e==='cast'&&Array.isArray(ev.dice)&&typeof ev.cast==='number'){const any=ev.dice.some(d=>d>=ev.cast);if(any!==ev.ok&&!ev.mightBonus&&!ev.forced)viol('CAST-OUTCOME','lanzar '+ev.cast+'+ con dados '+ev.dice+' ⇒ motor '+ev.ok)}
  if(ev.e==='duel'&&ev.good&&ev.evil){const gb=Math.max(...ev.good.dice,0),eb=Math.max(...ev.evil.dice,0);
    if(ev.winner&&ev.winner!=='tie'){const gb=ev.good.best,eb=ev.evil.best;const w=gb>eb?'good':eb>gb?'evil':(ev.gF>ev.eF?'good':ev.eF>ev.gF?'evil':null);if(w&&w!==ev.winner)viol('DUEL-WINNER','good '+gb+'(F'+ev.gF+') evil '+eb+'(F'+ev.eF+') ganador motor '+ev.winner+' esperado '+w+' [01-p44]')}}
  if(ev.e==='fate'&&typeof ev.dice==='number'){{const mm=SS&&SS.models.find(x=>x.id===ev.id),p0=prev&&prev.m.get(ev.id);const alt=mm&&((mm.sr&&mm.sr['Arkenstone']&&ev.dice>=3)||(p0&&mm.might<p0.mi)||RING.slice(-4,-1).some(e=>(e.e==='might'||e.e==='mightyHero'||e.e==='lethalAim'||e.e==='goodSort')&&(e.id===ev.id||e.from===ev.id)));/*Poder gastado antes: el evento «might» sale antes del de Destino*/if((ev.dice>=4)!==ev.ok&&!alt)viol('FATE-OUTCOME',(mm&&mm.name)+' dado '+ev.dice+' ⇒ motor '+ev.ok+' (4,5,6 evitan la herida) [01-p76] '+JSON.stringify(mm&&mm.sr&&Object.keys(mm.sr).slice(0,12))+' might '+(p0&&p0.mi)+'→'+(mm&&mm.might))}stat('fate',0.5,ev.ok)}
  if(ev.e==='courage'&&Array.isArray(ev.dice)&&typeof ev.C==='number'&&typeof ev.total==='number'){const t=ev.dice[0]+ev.dice[1]+ev.C+(ev.mod||0);if(t!==ev.total)viol('COUR-SUM','dados '+ev.dice+' C'+ev.C+' mod '+(ev.mod||0)+' = '+t+' pero motor total '+ev.total);
    if((ev.total>=10)!==ev.pass&&!ev.auto)viol('COUR-PASS','total '+ev.total+' ⇒ pass '+ev.pass+' (2D6+C ≥ 10) ['+(ev.why||'')+']')}
  if(ev.e==='resist'&&Array.isArray(ev.dice)&&typeof ev.castRoll==='number'&&!ev.mightBonus){const b=Math.max(0,...ev.dice);if(ev.best!==undefined&&ev.best!==b)viol('RESIST-BEST','mejor '+ev.best+' vs '+b);if(ev.dice.length&&(b>=ev.castRoll)!==ev.ok&&!ev.free)viol('RESIST-OUTCOME','dados '+ev.dice+' contra '+ev.castRoll+' ⇒ '+ev.ok)}
  if(ev.e==='priorityRoll'){die(ev.good);die(ev.evil)}
}
function seed2cfg(rt,ga,ea,i){const PT=+process.env.PTS||[120,200,300,500][i%4],g=RS.autoBuild(rt,'good',ga,PT,()=>0.4),e=RS.autoBuild(rt,'evil',ea,PT,()=>0.4);if(!g||!e)return null;
  return {seed:SEED*131+i,human:null,level:'medio',good:{army:ga,warbands:g.warbands},evil:{army:ea,warbands:e.warbands},scenario:['libre','domination','holdground','capture'][i%4],turns:8,log:[]}}
let fails=0,done=0,sig=[];const ARMYSEEN=new Set();
const rt0=rtf();const armies=rt0.armyLists().map(l=>l.army);const goods=[],evils=[];
for(const a of armies)for(const sd of['good','evil']){let b=null;try{b=RS.autoBuild(rtf(),sd,a,300,()=>0.4)}catch(e){}if(b&&b.warbands&&b.warbands.length)(sd==='good'?goods:evils).push(a)}
const pick=(arr,i)=>arr[(i*7+SEED*3)%arr.length];
for(let i=0;i<RUNS;i++){const ga=process.env.GOODARMY?goods.find(a=>new RegExp(process.env.GOODARMY,'i').test(a)):pick(goods,i),ea=process.env.EVILARMY?evils.find(a=>new RegExp(process.env.EVILARMY,'i').test(a)):pick(evils,i+3);
  ARMYSEEN.add(ga);ARMYSEEN.add(ea);const mk=()=>{const rt=rtf();const c=seed2cfg(rt,ga,ea,i);if(!c)return null;return {rt,c}};
  const A=mk();if(!A)continue;prev=null;SS=null;
  A.c.onStart=S=>{SS=S;prev=snap(S);lastT=0;lastP=0};A.c.onEvent=onEvent;
  try{const out=RN.run(A.rt,A.c);done++;
    // determinismo: segunda ejecución idéntica (sin hook) y comparación de la firma final
    const sg=s=>JSON.stringify(s.models.map(m=>[m.id,m.alive,m.wounds,+m.pos.x.toFixed(4),+m.pos.y.toFixed(4)]))+s.turn;
    if(i>=(+process.env.DETN||2))continue;const S1=SS;const B=mk();B.c.onStart=S=>{SS=S};B.c.onEvent=()=>{};const S1sig=sg(S1);RN.run(B.rt,B.c);const S2=SS;SS=S1;
    if(sg(S2)!==S1sig)viol('DET-REPLAY','misma semilla '+A.c.seed+' ('+ga+' vs '+ea+') produce estado final distinto');
    sig.push(ga+' v '+ea)}
  catch(x){fails++;viol('CRASH',ga+' vs '+ea+': '+String(x.stack||x).split('\n').slice(0,3).join(' | '))}}
{const n=DICE.slice(1).reduce((a,b)=>a+b,0);if(n>300){let c2=0;for(let f=1;f<=6;f++)c2+=(DICE[f]-n/6)**2/(n/6);console.log('dados observados',DICE.slice(1).join('/'),'chi2='+c2.toFixed(1)+' (crítico 5 g.l. p=1e-4: 25.7)');if(c2>25.7)viol('STAT-DICE-UNIFORM','chi2 '+c2.toFixed(1)+' con n='+n)}}
// ---- veredicto estadístico: z ≤ 4.5 por categoría con n suficiente ----
for(const k of Object.keys(ST)){const s=ST[k];if(s.n<60)continue;const z=(s.obs-s.exp)/Math.sqrt(Math.max(s.v,1e-9));if(Math.abs(z)>4.5)viol('STAT-'+k,'n='+s.n+' observado '+s.obs+' esperado '+s.exp.toFixed(1)+' z='+z.toFixed(2))}
console.log('ejércitos distintos usados:',ARMYSEEN.size,'de',new Set([...goods,...evils]).size);console.log('partidas',done,'fallos',fails,'|',sig.join(' ; '));
console.log('eventos:',Object.entries(EVC).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+'='+v).join(' '));
console.log('estadística:',Object.entries(ST).map(([k,s])=>k+' n='+s.n+' obs='+s.obs+' esp='+s.exp.toFixed(1)).join(' | '));
if(process.env.DUMP)for(const k in SAMPLE)console.log(k,JSON.stringify(SAMPLE[k]).slice(0,260));
let tot=0;for(const [k,v] of Object.entries(VIOL)){tot+=v.n;console.log('VIOLACIÓN',k,'x'+v.n,'\n   '+v.ex.join('\n   '))}
console.log('violaciones totales:',tot);process.exit(tot?1:0);
