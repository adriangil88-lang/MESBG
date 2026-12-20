'use strict';
// Séptimo oráculo: libros 13-17 (escenarios). Compara los PARTICIPANTES impresos en el libro con los del motor y sondea cada condición de victoria.
const fs=require('fs'),E=require('../engine/game'),X=require('../engine/scenarios'),R=require('../engine/scenroster');
const V=[];const viol=(r,m)=>V.push(r+': '+m);let N=0;const chk=(c,r,m)=>{N++;if(!c)viol(r,m)};
const TXT=(d,p)=>fs.readFileSync(`/home/claude/rulesapp/text/${d}/${String(p).padStart(3,'0')}.txt`,'utf8').split('\n');
// Página del libro de cada escenario (texto en pdf: la página impresa +1 y la lista PARTICIPANTS en la 2ª página del escenario o en la 1ª)
const PAGES={skirmishBree:[13,11],ruffiansArrive:[13,13],maggotsFarm:[13,15],oldMill:[13,17],mayorsArrest:[13,19],deathLotho:[13,21],woodyEnd:[13,23],bagshotRow:[13,25],folcoArrest:[13,27]};
const norm=s=>s.toLowerCase().replace(/[‘’']/g,'').replace(/\s+/g,' ').replace(/[.;]\s*$/,'').trim();
function textParticipants(d,p){const L=TXT(d,p);let col=-1,i0=-1;L.forEach((l,i)=>{const k=l.indexOf('PARTICIPANTS');if(k>=0&&i0<0){col=k;i0=i}});if(i0<0)return null;
  const seg=L.slice(i0+1,i0+14).map(l=>l.slice(col).trim()).filter(Boolean);const out={good:'',evil:''};let cur=null;
  for(const l of seg){if(/^Good:/i.test(l)){cur='good';out.good+=l.replace(/^Good:\s*/i,'')+' '}else if(/^[‘'’]?Evil[‘'’]?:/i.test(l)){cur='evil';out.evil+=l.replace(/^[‘'’]?Evil[‘'’]?:\s*/i,'')+' '}else if(cur&&!/^(SPECIAL|OBJECTIVES|LAYOUT|STARTING)/.test(l)&&l.length<70)out[cur]+=l+' ';else if(/^[A-Z ]{6,}$/.test(l))break}
  const sp=s=>s.split(/;\s*/).map(x=>x.trim().replace(/\.$/,'')).filter(Boolean);return{good:sp(out.good),evil:sp(out.evil)}}
function participantsAxis(){for(const id of Object.keys(PAGES)){const [d,p]=PAGES[id];let t=null;for(const q of [p,p+1,p-1]){t=textParticipants(d,q);if(t&&t.good.length&&t.evil.length)break}
    chk(!!t&&t.good.length&&t.evil.length,'PART-TEXT-'+id,'no se pudo leer PARTICIPANTS del libro');if(!t)continue;const P=X.PART[id];
    for(const sd of ['good','evil']){const a=t[sd].map(norm).sort(),b=P[sd].map(norm).sort();chk(JSON.stringify(a)===JSON.stringify(b),'PART-'+id+'-'+sd,`libro=${JSON.stringify(a)} motor=${JSON.stringify(b)}`)}}}
participantsAxis();
// ---- Sondas de condiciones de victoria ----
function world(id,seed){const models=R.roster(X.PART[id]);const S=E.createGame({seed:seed||1,models,turnLimit:12,decider:(k,c,o)=>o[0]});S.board=Object.assign({},X.SC[id].board);S.models.forEach((m,i)=>{m.pos={x:2+i*0.5,y:2};m.deployed=true});S.turn=1;X.setup(id,S);if(!S.start)S.start={good:S.models.filter(m=>m.side==='good').length,evil:S.models.filter(m=>m.side==='evil').length};return S}
const nm=(S,re)=>S.models.find(m=>re.test(m.name));
const kill=(m)=>{m.alive=false;m.wounds=0};
const ev=(S,w)=>X.SC[S.scenarioId].evaluate(S,w||'turnEnd');
const W=r=>r?r.winner:null;
function objectiveProbes(){
  let S;
  // 1 Escaramuza en Bree: el Bien al 25% (3 de 12); Bill debe causar >=2 bajas
  S=world('skirmishBree');S.scenarioId='skirmishBree';let goods=S.models.filter(m=>m.side==='good'),bill=nm(S,/^Bill/);
  goods.slice(0,9).forEach(kill);bill.kills=1;chk(W(ev(S))==='draw','OBJ-BREE-1','Bien al 25% con Bill con 1 baja = empate');bill.kills=2;chk(W(ev(S))==='evil','OBJ-BREE-2','con 2 bajas de Bill gana el Malvado');
  S=world('skirmishBree');S.scenarioId='skirmishBree';goods=S.models.filter(m=>m.side==='good');goods.slice(0,8).forEach(kill);nm(S,/^Bill/).kills=3;chk(W(ev(S))===null,'OBJ-BREE-3','con 4 en pie (33%) no termina');
  S=world('skirmishBree');S.scenarioId='skirmishBree';kill(nm(S,/^Bill/));chk(W(ev(S))==='good','OBJ-BREE-4','Bill muerto = gana el Bien');
  S=world('skirmishBree');S.scenarioId='skirmishBree';S.models.filter(m=>m.side==='good').slice(0,9).forEach(kill);nm(S,/^Bill/).kills=2;kill(nm(S,/^Bill/));chk(W(ev(S))==='draw','OBJ-BREE-5','ambos objetivos en el mismo turno = empate');
  // 2 Llegan los Rufianes
  S=world('ruffiansArrive');S.scenarioId='ruffiansArrive';const out=m=>{m.alive=false;m.exited=true;m.exitEdge='W';m.carriedOff=true};
  out(nm(S,/^Holfoot/));chk(W(ev(S))===null,'OBJ-ARR-1','solo uno capturado no termina');out(nm(S,/^Robin/));chk(W(ev(S))==='evil','OBJ-ARR-2','ambos capturados por el oeste = Malvado');
  S=world('ruffiansArrive');S.scenarioId='ruffiansArrive';kill(nm(S,/^Robin/));chk(W(ev(S))==='draw','OBJ-ARR-3','Robin abatido = empate');
  S=world('ruffiansArrive');S.scenarioId='ruffiansArrive';chk(W(ev(S,'final'))==='good','OBJ-ARR-4','12 turnos sin captura = Bien');
  S=world('ruffiansArrive');S.scenarioId='ruffiansArrive';for(const n of [/^Holfoot/,/^Robin/]){const m=nm(S,n);m.alive=false;m.exited=true;m.exitEdge='E';m.carriedOff=true}chk(W(ev(S))!=='evil','OBJ-ARR-5','sacados por el este no cuenta');
  // 3 Granja de Maggot
  S=world('maggotsFarm');S.scenarioId='maggotsFarm';const ruf=()=>S.models.filter(m=>m.side==='evil');
  chk(W(ev(S))===null,'OBJ-MAG-0','al inicio (Rufianes en reserva) no hay ganador');
  ruf().slice(0,3).forEach(m=>{m.alive=false;m.exited=true;m.exitEdge='W'});chk(W(ev(S,'final'))==='draw','OBJ-MAG-1','tres salen = empate');
  ruf()[3].alive=false;ruf()[3].exited=true;ruf()[3].exitEdge='W';chk(W(ev(S))==='evil','OBJ-MAG-2','cuatro salen = Malvado');
  S=world('maggotsFarm');S.scenarioId='maggotsFarm';ruf().slice(0,2).forEach(m=>{m.alive=false;m.exited=true;m.exitEdge='W'});chk(W(ev(S,'final'))==='good','OBJ-MAG-3','dos salen = Bien');
  S=world('maggotsFarm');S.scenarioId='maggotsFarm';ruf().slice(0,4).forEach(m=>{m.alive=false;m.exited=true;m.exitEdge='N'});chk(W(ev(S))!=='evil','OBJ-MAG-4','salir por el norte no cuenta');
  // 4 Viejo Molino
  S=world('oldMill');S.scenarioId='oldMill';S.millOpen=true;chk(W(ev(S))==='evil','OBJ-MILL-1','puertas abiertas = Malvado');
  S.models.filter(m=>m.side==='evil').slice(0,10).forEach(kill);chk(W(ev(S))==='draw','OBJ-MILL-2','ambos = empate');
  S=world('oldMill');S.scenarioId='oldMill';S.models.filter(m=>m.side==='evil').slice(0,10).forEach(kill);chk(W(ev(S))==='good','OBJ-MILL-3','Malvado al 25% (3 de 13)= Bien');
  S=world('oldMill');S.scenarioId='oldMill';S.models.filter(m=>m.side==='evil').slice(0,9).forEach(kill);chk(W(ev(S))===null,'OBJ-MILL-4','4 de 13 en pie (31%) no termina');
  // 5 Detención del Alcalde
  S=world('mayorsArrest');S.scenarioId='mayorsArrest';let w=nm(S,/^Will/);w.alive=false;w.exited=true;w.exitEdge='S';chk(W(ev(S))==='good','OBJ-MAY-1','Will sale por el sur = Bien');
  S=world('mayorsArrest');S.scenarioId='mayorsArrest';w=nm(S,/^Will/);w.alive=false;w.exited=true;w.exitEdge='N';w.carriedOff=true;chk(W(ev(S))==='evil','OBJ-MAY-2','Will llevado fuera = Malvado');
  S=world('mayorsArrest');S.scenarioId='mayorsArrest';kill(nm(S,/^Will/));chk(W(ev(S))==='draw','OBJ-MAY-3','Will abatido = empate');
  S=world('mayorsArrest');S.scenarioId='mayorsArrest';w=nm(S,/^Will/);w.alive=false;w.exited=true;w.exitEdge='N';chk(W(ev(S))!=='good','OBJ-MAY-4','salir por el norte por su cuenta no da la victoria');
  // 6 Muerte de Lotho
  S=world('deathLotho');S.scenarioId='deathLotho';let l=nm(S,/^Lotho/);kill(l);l.slainBy='Worm';chk(W(ev(S))==='evil','OBJ-LOT-1','Worm abate a Lotho = Malvado');
  S=world('deathLotho');S.scenarioId='deathLotho';l=nm(S,/^Lotho/);kill(l);l.slainBy='Ruffian';chk(W(ev(S))==='draw','OBJ-LOT-2','Lotho abatido por otro = empate');
  S=world('deathLotho');S.scenarioId='deathLotho';l=nm(S,/^Lotho/);l.alive=false;l.exited=true;l.exitEdge='N';chk(W(ev(S))==='good','OBJ-LOT-3','Lotho escapa = Bien');
  // 7 Woody End
  S=world('woodyEnd');S.scenarioId='woodyEnd';S.holes=[0,1,2,3,4].map(i=>({id:i,pos:{x:i,y:0},alight:false}));chk(W(ev(S,'final'))==='good','OBJ-WOODY-1','0 ardiendo = Bien');
  S.holes[0].alight=S.holes[1].alight=S.holes[2].alight=true;chk(W(ev(S,'final'))==='good','OBJ-WOODY-2','3 ardiendo = Bien');S.holes[3].alight=true;chk(W(ev(S,'final'))==='draw','OBJ-WOODY-3','4 ardiendo = empate');S.holes[4].alight=true;chk(W(ev(S,'final'))==='evil','OBJ-WOODY-4','5 ardiendo = Malvado');chk(W(ev(S,'turnEnd'))===null,'OBJ-WOODY-5','solo se decide al final del turno 10');
  // 8 Bagshot Row
  S=world('bagshotRow');S.scenarioId='bagshotRow';kill(nm(S,/^Bill/));chk(W(ev(S))==='good','OBJ-BAG-1','Bill abatido = Bien');
  S=world('bagshotRow');S.scenarioId='bagshotRow';S.models.filter(m=>m.side==='good').slice(0,10).forEach(kill);chk(W(ev(S))==='evil','OBJ-BAG-2','Bien al 25% (3 de 13) = Malvado');
  S=world('bagshotRow');S.scenarioId='bagshotRow';S.models.filter(m=>m.side==='good').slice(0,9).forEach(kill);chk(W(ev(S))===null,'OBJ-BAG-3','4 de 13 en pie (31%) no termina');
  // 9 Arresto de Folco
  S=world('folcoArrest');S.scenarioId='folcoArrest';let f=nm(S,/^Folco/);f.alive=false;f.exited=true;f.exitEdge='W';chk(W(ev(S))==='good','OBJ-FOL-1','Folco sale por el oeste por voluntad propia = Bien');
  S=world('folcoArrest');S.scenarioId='folcoArrest';f=nm(S,/^Folco/);f.alive=false;f.exited=true;f.exitEdge='W';f.carriedOff=true;chk(W(ev(S))==='evil','OBJ-FOL-2','Folco arrestado y llevado por el oeste = Malvado');
}
objectiveProbes();
// ---- Sondas de reglas especiales (libro 13) ----
function ruleProbes(){let S,H;
  // Maggot: tormenta -> disparos solo con 6; perros con Terror y Centinelas; alarma a 6"
  S=world('maggotsFarm');S.scenarioId='maggotsFarm';H=S.scenarioHooks;chk(H.shootNeed(S,{},{})===6,'RULE-MAG-1','Noche de tormenta: solo impacta un 6');
  const dogs=S.models.filter(m=>/Grip|Fang|Wolf/.test(m.name));chk(dogs.length===3&&dogs.every(d=>d.sentry&&d.sr.Terror),'RULE-MAG-2','Grip, Fang y Wolf: Centinelas y Terror');chk(S.sentryRange===6,'RULE-MAG-3','alarma a 6" en vez de 3"');
  chk(S.models.filter(m=>m.side==='evil').every(m=>m.reserve),'RULE-MAG-4','los Rufianes no se despliegan: entran por el este');
  // Maggot entra con 5+ tras la alarma
  S=world('maggotsFarm');S.scenarioId='maggotsFarm';H=S.scenarioHooks;S.alarm=true;const f=nm(S,/^Farmer Maggot/);chk(f.reserve===true,'RULE-MAG-5','Maggot empieza fuera del tablero');
  S.rng.d6=()=>4;H.moveStart(S,'good');chk(f.reserve===true,'RULE-MAG-6','con 4 no entra');S.rng.d6=()=>5;H.moveStart(S,'good');chk(!f.reserve&&f.alive,'RULE-MAG-7','con 5+ entra por el oeste');
  // Viejo Molino: +1 para herir a Ted; puertas D7 2H trampeadas
  S=world('oldMill');S.scenarioId='oldMill';H=S.scenarioHooks;const ted=nm(S,/^Ted/),mil=nm(S,/Hobbit Militia/),ruf=nm(S,/^Ruffian/);
  chk(H.woundPlus(S,mil,ted)===1,'RULE-MILL-1','Milicia +1 para herir a Ted');chk(H.woundPlus(S,mil,ruf)===0,'RULE-MILL-2','solo contra Ted');chk(H.woundPlus(S,ruf,ted)===0,'RULE-MILL-3','solo la Milicia Hobbit');
  chk(S.doors&&S.doors.D===7&&S.doors.wounds===2&&S.doors.trapped,'RULE-MILL-4','Puertas: Defensa 7, 2 Heridas, trampeadas');
  ted.pos={x:S.doors.pos.x+ted.r+S.doors.r,y:S.doors.pos.y};ted.fightTurn=S.turn;H.endPhase(S);chk(!S.millOpen,'RULE-MILL-5','Ted que ha combatido no abre');ted.fightTurn=0;H.endPhase(S);chk(S.millOpen,'RULE-MILL-6','Ted en contacto sin combatir abre en la Fase Final');
  // Alcalde: Will no se mueve el turno 1
  S=world('mayorsArrest');S.scenarioId='mayorsArrest';H=S.scenarioHooks;S.turn=1;chk(H.cannotMove(S,nm(S,/^Will/)),'RULE-MAY-1','Will no se mueve en el turno 1');S.turn=2;chk(!H.cannotMove(S,nm(S,/^Will/)),'RULE-MAY-2','sí en el turno 2');
  // Lotho: la Milicia siempre carga
  S=world('deathLotho');S.scenarioId='deathLotho';H=S.scenarioHooks;chk(H.mustCharge(S,nm(S,/Hobbit Militia/)),'RULE-LOT-1','Milicia debe cargar');chk(!H.mustCharge(S,nm(S,/^Ruffian/)),'RULE-LOT-2','Rufianes no');
  // Bagshot: Gaffer +1 Pelea y repite herir contra Bill; Hobbits y Bill deben cargar
  S=world('bagshotRow');S.scenarioId='bagshotRow';H=S.scenarioHooks;const gf=nm(S,/^Hamfast/),bl=nm(S,/^Bill/);gf.pos={x:5,y:5};bl.pos={x:5+gf.r+bl.r,y:5};
  chk(H.fightBonus(S,gf)===1,'RULE-BAG-1','Gaffer +1 Pelea contra Bill');bl.pos={x:30,y:30};chk(H.fightBonus(S,gf)===0,'RULE-BAG-2','sin Bill no hay bono');
  chk(H.woundReroll(S,gf,bl)&&!H.woundReroll(S,gf,nm(S,/^Ruffian/)),'RULE-BAG-3','repite herir solo contra Bill');chk(H.mustCharge(S,nm(S,/Hobbit Militia/))&&H.mustCharge(S,bl)&&!H.mustCharge(S,nm(S,/^Ruffian/)),'RULE-BAG-4','Hobbits y Bill deben cargar');
  // Woody End: prender (5+), apagar (6; 1 la consume)
  S=world('woodyEnd');S.scenarioId='woodyEnd';H=S.scenarioHooks;require('../engine/deploy').deploy('woodyEnd',S);chk(S.holes.length===5,'RULE-WOODY-0','cinco casas-agujero');
  const r=S.models.find(m=>m.side==='evil'&&/Ruffian/.test(m.name));r.pos={x:S.holes[0].pos.x+r.r+S.holes[0].r,y:S.holes[0].pos.y};r.alive=true;r.shotTurn=0;r.fightTurn=0;
  S.rng.d6=()=>4;H.endPhase(S);chk(!S.holes[0].alight,'RULE-WOODY-1','con 4 no prende');S.rng.d6=()=>5;H.endPhase(S);chk(S.holes[0].alight,'RULE-WOODY-2','con 5+ prende');
  S=world('woodyEnd');S.scenarioId='woodyEnd';H=S.scenarioHooks;require('../engine/deploy').deploy('woodyEnd',S);const r2=S.models.find(m=>m.side==='evil'&&/Ruffian/.test(m.name));r2.pos={x:S.holes[0].pos.x+r2.r+S.holes[0].r,y:S.holes[0].pos.y};r2.shotTurn=S.turn;S.rng.d6=()=>6;H.endPhase(S);chk(!S.holes[0].alight,'RULE-WOODY-3','el que ha disparado no prende');
  // Folco: el vencedor no golpea; 4+ arresta; Folco gasta Destino y 4+ se libra
  S=world('folcoArrest');S.scenarioId='folcoArrest';H=S.scenarioHooks;const sh=nm(S,/Hobbit Shirriff/),fo=nm(S,/^Folco/);fo.paralysed=false;
  S.rng.d6=()=>3;let u=H.replaceStrikes(S,[sh],[fo]);chk(u.has(sh)&&!fo.paralysed,'RULE-FOL-1','con 3 no arresta y el Shirriff no golpea');
  S.rng.d6=()=>4;fo.fate=0;u=H.replaceStrikes(S,[sh],[fo]);chk(fo.paralysed&&u.has(sh),'RULE-FOL-2','con 4+ queda arrestado (Paralizado)');
  fo.paralysed=false;fo.fate=1;let q=[4,4];S.rng.d6=()=>q.shift();u=H.replaceStrikes(S,[sh],[fo]);chk(!fo.paralysed&&fo.fate===0,'RULE-FOL-3','Folco gasta Destino y con 4+ no es arrestado');
  fo.paralysed=false;fo.fate=1;q=[4,3];u=H.replaceStrikes(S,[sh],[fo]);chk(fo.paralysed,'RULE-FOL-4','Folco gasta Destino pero con 3 es arrestado');
  // Participantes de Bree: Bree Villagers con perfil del libro
  S=world('skirmishBree');const bv=S.models.find(m=>/Bree Villager/.test(m.name));chk(bv&&bv.P.Mv===6&&bv.P.F===1&&bv.P.Sh===5&&bv.P.S===3&&bv.P.D===3&&bv.P.A===1&&bv.P.W===1&&bv.P.C===2,'RULE-BREE-1','perfil Bree Villagers 6" 1/5+ 3 3 1 1 2');
}
ruleProbes();
module.exports={V,viol,chk};
if(require.main===module){console.log('comprobaciones',N,'violaciones',V.length);for(const v of V)console.log(' ',v)}
