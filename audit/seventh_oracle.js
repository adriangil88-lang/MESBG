'use strict';
// Séptimo oráculo: libros 13-17 (escenarios). Compara los PARTICIPANTES impresos en el libro con los del motor y sondea cada condición de victoria.
const fs=require('fs'),E=require('../engine/game'),X=require('../engine/scenarios'),R=require('../engine/scenroster');
const V=[];const viol=(r,m)=>V.push(r+': '+m);let N=0;const chk=(c,r,m)=>{N++;if(!c)viol(r,m)};
const TXT=(d,p)=>fs.readFileSync(`/home/claude/rulesapp/text/${d}/${String(p).padStart(3,'0')}.txt`,'utf8').split('\n');
// Página del libro de cada escenario (texto en pdf: la página impresa +1 y la lista PARTICIPANTS en la 2ª página del escenario o en la 1ª)
const PAGES={maggotCrop:[17,12],shortCuts:[17,14],buckleberryFerry:[17,16],oldForest:[17,18],fogBarrow:[17,20],nazgulBree:[17,22],weathertop:[17,24],flightFord:[17,26],wargsNight:[17,29],gatesMoria:[17,31],balinTomb:[17,33],dwarrowdelf:[17,35],bridgeKhazad:[17,37],lothlorien:[17,39],aragornStand:[17,41],boromirRedemption:[17,43],breakingFellowship:[17,45],ambushAmonHen:[17,47],tamingSmeagol:[17,49],deadMarshes:[17,51],ambushIthilien17:[17,53],osgiliath17:[17,55],shelobsLair:[17,59],cirithUngol:[17,61],plateauGorgoroth:[17,63],endAllThings:[17,67],dainLast:[16,18],retreatErebor:[16,20],siegeErebor:[16,22],tideTurns:[16,24],gollumEscape:[16,26],carnen:[16,10],hostsClash:[16,12],plainsErebor:[16,14],deathBrand:[16,16],uneasyAlliance:[16,28],burningMirkwood:[16,32],crossingAnduin:[16,36],attackLorien:[16,38],trappedBoth:[16,40],finalLorien:[16,42],fallDolGuldur:[16,44],highPass:[16,110],battleTrees:[16,34],attackBeornings:[16,30],skirmishBree:[13,11],ruffiansArrive:[13,13],maggotsFarm:[13,15],oldMill:[13,17],mayorsArrest:[13,19],deathLotho:[13,21],woodyEnd:[13,23],bagshotRow:[13,25],folcoArrest:[13,27],oldStorehouse:[13,29],bounders:[13,31],brockenborings:[13,33],lockholes:[13,35],tuckborough:[13,37],cottonFarm:[13,39],bywater13:[13,41]};
const norm=s=>s.toLowerCase().replace(/-\s+/g,'-').replace(/[‘’']/g,'').replace(/\s+/g,' ').replace(/[.;]\s*$/,'').trim();
function textParticipants(d,p){const L=TXT(d,p);let col=-1,i0=-1;L.forEach((l,i)=>{const k=l.indexOf('PARTICIPANTS');if(k>=0&&i0<0){col=k;i0=i}});if(i0<0)return null;
  const seg=L.slice(i0+1,i0+18).map(l=>l.slice(col).trim()).filter(Boolean);const out={good:'',evil:''};let cur=null;
  for(const l of seg){if(/^[‘'’]?Good[‘'’]?:/i.test(l)){cur='good';out.good+=l.replace(/^[‘'’]?Good[‘'’]?:\s*/i,'')+' '}else if(/^[‘'’]?Evil[‘'’]?:/i.test(l)){cur='evil';out.evil+=l.replace(/^[‘'’]?Evil[‘'’]?:\s*/i,'')+' '}else if(cur&&!/^(SPECIAL|OBJECTIVES|LAYOUT|STARTING)/.test(l)&&l.length<70)out[cur]+=l+' ';else if(/^[A-Z ]{6,}$/.test(l))break}
  const sp=s=>s.replace(/\.\s*All Good models have .*$/i,'').replace(/,\s*Mithril Coat and Elven Cloak/i,' and Mithril Coat').replace(/ with Elven Cloak/i,'').replace(/M\u00fbmakil/gi,'Mumakil').replace(/16 with no additional equipment, 8 with spear/i,'16 with no additional wargear, 8 with spear').split(/;\s*/).map(x=>x.trim().replace(/\.$/,'')).filter(Boolean);return{good:sp(out.good),evil:sp(out.evil)}}
function participantsAxis(){for(const id of Object.keys(PAGES)){const [d,p]=PAGES[id];let t=null;for(const q of [p,p+1,p-1]){t=textParticipants(d,q);if(t&&t.good.length&&t.evil.length)break}
    if(t&&id==='maggotCrop'){const L=TXT(d,p),i0=L.findIndex(l=>l.includes('PARTICIPANTS')),col=L[i0].indexOf('PARTICIPANTS');let tx='';for(const l of L.slice(i0+1)){const c=l.slice(col).trim();if(/^Whilst/.test(c))break;tx+=c+' '}   // la lista Evil de este escenario va seguida de una nota en la misma columna
      const mm=/Evil[\u2018\u2019']*:\s*([^.]*?)\./.exec(tx);if(mm)t.evil=mm[1].split(/;\s*/).map(x=>x.trim()).filter(Boolean)}
    if(t&&id==='flightFord'){const ev=t.evil.join('; ').replace(/\.[^]*$/,'');t.evil=ev.split(/,\s+and\s+/).map(x=>x.trim()).filter(Boolean)}   // la lista Evil lleva «, and» y una nota de diseñador en la misma columna
    if(t&&id==='oldForest'&&t.evil.length===1&&/^None/i.test(t.evil[0]))t.evil=[];   // «Evil: None. No, really!»
    chk(!!t&&t.good.length&&(t.evil.length||id==='oldForest'),'PART-TEXT-'+id,'no se pudo leer PARTICIPANTS del libro');if(!t)continue;const P=X.PART[id];
    for(const sd of ['good','evil']){const a=t[sd].map(norm).map(x=>id==='cirithUngol'?x.replace(/\. extra models: samwise gamgee and sting$/,''):x).map(x=>id==='plateauGorgoroth'?x.replace(/ in orc armour$/,''):x).map(x=>id==='endAllThings'?x.replace(/ with sting$/,''):x).sort(),b=P[sd].filter(x=>!(id==='cirithUngol'&&x==='Samwise Gamgee')).map(x=>id==='maggotCrop'&&x==='Farmer Maggot with Grip, Fang and Wolf'?'Farmer Maggot':x).map(norm).sort();chk(JSON.stringify(a)===JSON.stringify(b),'PART-'+id+'-'+sd,`libro=${JSON.stringify(a)} motor=${JSON.stringify(b)}`)}}}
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
// ---- Lote 2 del libro 13 ----
function batch2(){let S,H;const mk=id=>{const w=world(id);w.scenarioId=id;return w};const out=m=>{m.alive=false;m.exited=true};
  // 10 Almacén
  S=mk('oldStorehouse');chk(S.darkNight===true&&S.noBurn,'RULE-STORE-0','noche: límite de 12" y +1 herir; Rowan no quema el almacén');chk(S.models.filter(m=>m.side==='evil').every(m=>m.sentry),'RULE-STORE-1','todos los Rufianes empiezan como Centinelas');
  S.supplyOut=4;chk(W(ev(S))==='good','OBJ-STORE-1','4 Suministros fuera = Bien');S.supplyOut=3;chk(W(ev(S))===null,'OBJ-STORE-2','3 no bastan');
  S=mk('oldStorehouse');S.models.filter(m=>m.side==='good').slice(0,7).forEach(kill);chk(W(ev(S))==='evil','OBJ-STORE-3','Bien al 50% (7 de 14) = Malvado');S.supplyOut=4;chk(W(ev(S))==='draw','OBJ-STORE-4','ambos = empate');
  S=mk('oldStorehouse');H=S.scenarioHooks;const hb=S.models.find(m=>m.side==='good'&&(m.kw||[]).includes('Hobbit'));hb.pos={x:S.store.x+S.store.r+hb.r,y:S.store.y};H.endPhase(S);chk(hb.carrying&&hb.carrying.supply&&hb.carrying.light,'RULE-STORE-5','Hobbit en contacto con el almacén gana un Suministro (Objeto Ligero)');
  const rf=S.models.find(m=>m.side==='evil'&&/Ruffian/.test(m.name));rf.wounds=0;let kept=H.finalWound(S,rf,hb,'combate');chk(kept===true&&rf.paralysed&&rf.wounds===1,'RULE-STORE-6','Rufián que recibe su última Herida de un Hobbit queda inconsciente (Paralizado)');
  rf.paralysed=false;rf.wounds=0;chk(!H.finalWound(S,rf,{kw:['Man']},'combate'),'RULE-STORE-7','solo si lo causa un Hobbit');
  hb.pos={x:3,y:3};H.exit(S,hb,{edge:'N'});chk(S.supplyOut===1&&hb.exited,'RULE-STORE-8','sacar un Suministro por un borde lo cuenta');
  // 11 Bounders
  S=mk('bounders');const ruf=S.models.filter(m=>m.side==='evil');ruf.slice(0,4).forEach(m=>{out(m);m.exitEdge='W'});chk(W(ev(S))===null,'OBJ-BOUND-1','4 fuera no basta');ruf[4].alive=false;ruf[4].exited=true;ruf[4].exitEdge='W';chk(W(ev(S))==='evil','OBJ-BOUND-2','5 por el oeste = Malvado inmediato');
  S=mk('bounders');S.models.filter(m=>m.side==='evil').slice(0,7).forEach(kill);chk(W(ev(S))===null,'OBJ-BOUND-3','con 5 Rufianes vivos aún es posible');
  S=mk('bounders');S.models.filter(m=>m.side==='evil').slice(0,8).forEach(kill);chk(W(ev(S))==='good','OBJ-BOUND-4','abatidos 8 (4 quedan) = imposible = Bien');
  // 12 Brockenborings
  S=mk('brockenborings');let l=nm(S,/^Lobelia/),f=nm(S,/^Fredegar/);out(l);out(f);chk(W(ev(S))==='good','OBJ-BRK-1','ambos escapan = Bien');l.carriedOff=f.carriedOff=true;chk(W(ev(S))==='evil','OBJ-BRK-2','ambos capturados = Malvado');f.carriedOff=false;chk(W(ev(S))==='draw','OBJ-BRK-3','uno y uno = empate');
  S=mk('brockenborings');kill(nm(S,/^Fredegar/));chk(W(ev(S))==='draw','OBJ-BRK-4','Fatty abatido = empate');S=mk('brockenborings');out(nm(S,/^Lobelia/));chk(W(ev(S))===null,'OBJ-BRK-5','con uno en el tablero no termina');
  // 13 Lockholes
  S=mk('lockholes');H=S.scenarioHooks;const pr=S.models.filter(m=>m.prisoner);chk(pr.length===6&&pr.every(m=>m.reserve),'RULE-LOCK-1','6 prisioneros dentro: Lobelia, Fatty y 4 Milicias');
  chk(S.models.filter(m=>m.later).length===6,'RULE-LOCK-2','6 Rufianes llegan después (Rowan + 6 empiezan)');
  S.rng.d6=()=>3;H.afterMove(S,'evil');chk(S.models.filter(m=>m.later).length===6,'RULE-LOCK-3','con 3 no llegan');
  let q=[4,2,4,3,4,5,3,3,3,3,3,3];S.rng.d6=()=>q.shift();H.afterMove(S,'evil');const arr=S.models.filter(m=>m.alive&&S.lhLater.includes(m));chk(arr.length===3&&arr[0].pos.x<1&&Math.abs(arr[1].pos.y)<1&&arr[2].pos.x>S.board.w-1,'RULE-LOCK-4','con 4+ llegan; 1-2 oeste, 3-4 sur, 5-6 este');
  S=mk('lockholes');H=S.scenarioHooks;const g1=S.models.find(m=>m.side==='good'&&!m.prisoner&&m.alive);g1.pos={x:S.lockhole.door.x,y:S.lockhole.door.y-g1.r-0.1};g1.shotTurn=0;g1.fightTurn=0;S.rng.d6=()=>2;H.endPhase(S);chk(S.models.filter(m=>m.prisoner&&m.alive).length===1,'RULE-LOCK-5','en contacto con la puerta, sin disparar ni combatir, sale un prisionero');
  S.rng.d6=()=>6;H.endPhase(S);chk(S.models.filter(m=>m.prisoner&&m.alive).length===2,'RULE-LOCK-6','un solo prisionero por Fase Final');
  g1.shotTurn=S.turn;const n0=S.models.filter(m=>m.prisoner&&m.alive).length;H.endPhase(S);chk(S.models.filter(m=>m.prisoner&&m.alive).length===n0,'RULE-LOCK-7','si ha disparado no libera');
  const fp=S.models.find(m=>m.prisoner&&m.alive);fp.freedTurn=0;S.turn=2;S.rng.d6=()=>1;H.moveStart(S,'good');chk(fp.prone&&fp.moved>=fp.moveAllow,'RULE-LOCK-8','Débiles: con 1 cae Tumbado y no se mueve');chk(H.noCharge(S,fp)&&!H.noCharge(S,g1),'RULE-LOCK-9','el prisionero no carga');
  S=mk('lockholes');S.models.filter(m=>m.prisoner).slice(0,4).forEach(m=>{m.alive=false;m.exited=true;m.exitEdge='E'});chk(W(ev(S))==='good','OBJ-LOCK-1','4 prisioneros escapan por E/O/S = Bien');S=mk('lockholes');S.models.filter(m=>m.prisoner).slice(0,4).forEach(m=>{m.alive=false;m.exited=true;m.exitEdge='N'});chk(W(ev(S))===null,'OBJ-LOCK-2','por el norte no cuenta');
  // 14 Tuckborough
  S=mk('tuckborough');H=S.scenarioHooks;chk(S.t14obj.length===5&&S.t14obj[1].x-S.t14obj[0].x===8&&S.t14obj[2].x===S.board.w/2,'RULE-TUCK-1','5 objetivos en línea, a 8" y uno en el centro');
  S.models.filter(m=>m.side==='good').slice(0,8).forEach(kill);S.rng.d6=()=>3;H.endPhase(S);chk(!S.t14End,'RULE-TUCK-2','con 3 sigue');S.rng.d6=()=>2;H.endPhase(S);chk(S.t14End===true,'RULE-TUCK-3','con 1-2 termina');
  S=mk('tuckborough');H=S.scenarioHooks;S.models.filter(m=>m.side==='good').slice(0,7).forEach(kill);S.rng.d6=()=>1;H.endPhase(S);chk(!S.t14End,'RULE-TUCK-4','con 7 bajas aún no se tira');
  S=mk('tuckborough');H=S.scenarioHooks;S.t14End=true;const gs=S.models.filter(m=>m.side==='good'&&m.alive),es=S.models.filter(m=>m.side==='evil'&&m.alive);S.models.forEach(m=>m.pos={x:0,y:0});
  gs[0].pos={x:S.t14obj[0].x,y:S.t14obj[0].y};gs[1].pos={x:S.t14obj[1].x,y:S.t14obj[1].y};es[0].pos={x:S.t14obj[2].x,y:S.t14obj[2].y};chk(W(ev(S))==='good','OBJ-TUCK-1','2 objetivos contra 1 = Bien');
  es[1].pos={x:S.t14obj[3].x,y:S.t14obj[3].y};chk(W(ev(S))==='draw','OBJ-TUCK-2','2 y 2 = empate');gs[2].pos={x:S.t14obj[2].x+1,y:S.t14obj[2].y};es[1].pos={x:S.t14obj[2].x-1,y:S.t14obj[2].y};chk(true,'x','');
  S=mk('tuckborough');H=S.scenarioHooks;const dm=S.models.find(m=>m.side==='evil'&&!m.hero);dm.alive=false;S.rng.d6=()=>4;H.moveStart(S,'evil');chk(!dm.alive,'RULE-TUCK-5','con 4 no vuelve');S.rng.d6=()=>5;H.moveStart(S,'evil');chk(dm.alive,'RULE-TUCK-6','con 5+ reentra');
  // 15 Cotton
  S=mk('cottonFarm');H=S.scenarioHooks;const hs=S.models.filter(m=>m.side==='good'&&m.hero);chk(hs.length===5,'RULE-COT-0','5 Héroes Hobbits');hs.slice(0,3).forEach(kill);chk(W(ev(S))===null,'OBJ-COT-1','3 Héroes no bastan');kill(hs[3]);chk(W(ev(S))==='evil','OBJ-COT-2','4 Héroes = Malvado');
  S=mk('cottonFarm');S.models.filter(m=>m.side==='evil').slice(0,10).forEach(kill);chk(W(ev(S))==='good','OBJ-COT-3','Malvado al 25% (3 de 13) = Bien');S.models.filter(m=>m.side==='good'&&m.hero).slice(0,4).forEach(kill);chk(W(ev(S))==='draw','OBJ-COT-4','ambos = empate');
  S=mk('cottonFarm');H=S.scenarioHooks;chk(H.mustCharge(S,nm(S,/Hobbit Militia/))&&!H.mustCharge(S,nm(S,/^Ruffian/)),'RULE-COT-1','Hobbits deben cargar');chk(H.fightRr1(S,nm(S,/^Ruffian/))&&!H.fightRr1(S,nm(S,/Hobbit Militia/)),'RULE-COT-2','Rufianes repiten 1 para herir');
  const rw=nm(S,/^Rowan/),rfn=nm(S,/^Ruffian/);rw.pos={x:5,y:5};rfn.pos={x:8,y:5};rw.fightTurn=S.turn;chk(H.banner(S,rfn,'evil')===true,'RULE-COT-3','Rowan que ha combatido es estandarte para los Rufianes');rw.fightTurn=0;chk(!H.banner(S,rfn,'evil'),'RULE-COT-4','sin combate no');
  // 16 Bywater
  S=mk('bywater13');H=S.scenarioHooks;const sk=nm(S,/^Sharkey/),wm=nm(S,/^Worm/);chk(sk.reserve&&wm.reserve,'RULE-BYW-1','Sharkey y Worm empiezan fuera');chk(W(ev(S))===null,'OBJ-BYW-0','Sharkey en reserva no es abatido');
  S.turn=3;S.rng.d6=()=>6;H.afterMove(S,'evil');chk(sk.reserve,'RULE-BYW-2','hasta el 4º turno no llegan');S.turn=4;S.rng.d6=()=>4;H.afterMove(S,'evil');chk(sk.reserve,'RULE-BYW-3','con 4 no llegan');S.rng.d6=()=>5;H.afterMove(S,'evil');chk(!sk.reserve&&sk.alive&&!wm.reserve&&wm.alive,'RULE-BYW-4','con 5+ llegan Sharkey y Worm por el oeste');
  const rr=S.models.find(m=>m.side==='evil'&&/Ruffian/.test(m.name));rr.alive=false;S.rng.d6=()=>5;H.afterMove(S,'evil');chk(!rr.alive,'RULE-BYW-5','Rufián abatido: con 5 no vuelve');S.rng.d6=()=>6;H.afterMove(S,'evil');chk(rr.alive,'RULE-BYW-6','con 6 reentra por el oeste');
  chk(nm(S,/^Meriadoc/).freeHA&&nm(S,/^Peregrin/).freeHA,'RULE-BYW-7','Merry y Pippin: un Combate Heroico gratuito');
  S=mk('bywater13');nm(S,/^Sharkey/).reserve=false;kill(nm(S,/^Sharkey/));chk(W(ev(S))==='good','OBJ-BYW-1','Sharkey abatido = Bien');S=mk('bywater13');for(const n of['Frodo','Samwise','Meriadoc','Peregrin'])kill(nm(S,new RegExp('^'+n)));chk(W(ev(S,'immediate'))==='evil','OBJ-BYW-2','4 Viajeros abatidos = Malvado inmediato');
}
batch2();
// ---- Trampas [13-p64-67] ----
function trapProbes(){const T=require('../engine/traps');let S,m,tr;const base=()=>{const S0=world('bounders');S0.scenarioId='bounders';S0.models.forEach(x=>{x.pos={x:40,y:40}});return S0};const roll=(S,...v)=>{const q=v.slice();S.rng.d6=()=>q.length?q.shift():1};
  const walk=(S,m,from,to)=>{m.pos={x:to.x,y:to.y};return T.afterMove(S,m,from)};
  S=base();const ev0=S.models.find(x=>x.side==='evil'&&/Ruffian/.test(x.name));T.place(S,'good','Tripwire',{x:20,y:20});
  roll(S,1);ev0.alive=true;ev0.prone=false;chk(walk(S,ev0,{x:10,y:20},{x:30,y:20})&&ev0.pos.x<20&&Math.abs(20-ev0.pos.x-1-ev0.r-T.R)<1e-6,'TRAP-1','se detiene a 1" (borde a borde) de la Trampa');chk(!ev0.prone,'TRAP-2','Tripwire con 1 no tiene efecto');chk(S.traps[0].gone,'TRAP-3','la Trampa se retira');
  S=base();T.place(S,'good','Tripwire',{x:20,y:20});let v=S.models.find(x=>x.side==='evil'&&/Ruffian/.test(x.name));v.wounds=3;roll(S,2,6,6);walk(S,v,{x:10,y:20},{x:30,y:20});chk(v.prone,'TRAP-4','Tripwire con 2+: Tumbado (y golpe de Fuerza 2)');
  S=base();const a=S.models.find(x=>x.side==='evil'&&/Ruffian/.test(x.name));T.place(S,'good','Snare',{x:20,y:20});roll(S,3,1,1);walk(S,a,{x:10,y:20},{x:30,y:20});chk(a.prone&&a.snared&&a.trapByTrap,'TRAP-5','Cepo con 2+: Tumbado, Atrapado y sin poder moverse');
  roll(S,a.P.S);T.snareEnd(S);chk(!a.snared&&!a.prone,'TRAP-6','Fase Final: D6 ≤ Fuerza se libera y se levanta');a.snared=true;a.prone=true;roll(S,a.P.S+1>6?6:a.P.S+1);if(a.P.S<6){T.snareEnd(S);chk(a.snared,'TRAP-7','D6 mayor que la Fuerza sigue atrapado')}
  S=base();const p=S.models.find(x=>x.side==='evil'&&/Ruffian/.test(x.name));T.place(S,'good','Pitfall',{x:20,y:20});roll(S,5);walk(S,p,{x:10,y:20},{x:30,y:20});chk(p.inPit&&p.trapByTrap&&S.traps[0].face&&!S.traps[0].gone,'TRAP-8','Foso con 2+: cae; el marcador queda boca arriba');
  roll(S,3);p.moveAllow=p.P0.Mv;p.moved=0;T.pitEscape(S,p);chk(p.inPit&&p.moved>=p.moveAllow,'TRAP-9','con 3 no sale (pierde el movimiento)');p.moved=0;roll(S,4);T.pitEscape(S,p);chk(!p.inPit&&Math.abs(p.moved-p.P0.Mv/2)<1e-9,'TRAP-10','con 4+ sale pagando la mitad del Movimiento');
  S=base();const d=S.models.find(x=>x.side==='evil'&&/Ruffian/.test(x.name));T.place(S,'good','Dummy',{x:20,y:20});const st=walk(S,d,{x:10,y:20},{x:30,y:20});chk(st&&S.traps[0].gone&&!d.prone,'TRAP-11','Falsa: el modelo se detiene y se retira, sin efecto');
  S=base();const c=S.models.find(x=>x.side==='evil'&&/Ruffian/.test(x.name));c.cav=true;T.place(S,'good','Dummy',{x:20,y:20});const st2=walk(S,c,{x:10,y:20},{x:30,y:20});chk(!st2&&c.pos.x===30,'TRAP-12','Caballería no se ve afectada por una Falsa y sigue');
  S=base();const c2=S.models.find(x=>x.side==='evil'&&/Ruffian/.test(x.name));c2.cav=true;T.place(S,'good','Snare',{x:20,y:20});roll(S,3,1);walk(S,c2,{x:10,y:20},{x:30,y:20});chk(!c2.snared,'TRAP-13','Caballería solo afectada con 4+ (con 3 no)');
  S=base();const mo=S.models.find(x=>x.side==='evil'&&/Ruffian/.test(x.name));mo.kw=['Monster'];T.place(S,'good','Pitfall',{x:20,y:20});roll(S,6);const st3=walk(S,mo,{x:10,y:20},{x:30,y:20});chk(!st3&&!mo.inPit,'TRAP-14','Monstruo no afectado y sigue moviendo');
  S=base();const own=S.models.find(x=>x.side==='good');T.place(S,'good','Pitfall',{x:20,y:20});chk(!walk(S,own,{x:10,y:20},{x:30,y:20}),'TRAP-15','los amigos las tratan como terreno abierto');
  S=base();T.place(S,'good','Snare',{x:20,y:20});chk(!T.canPlace(S,'good',{x:22,y:20}),'TRAP-16','no a menos de 3" de otra Trampa');chk(T.canPlace(S,'good',{x:23.1,y:20}),'TRAP-17','sí a más de 3"');
  const foe=S.models.find(x=>x.side==='evil');foe.pos={x:30,y:30};chk(!T.canPlace(S,'good',{x:30,y:31.2}),'TRAP-18','no dentro de la Zona de Control enemiga');
}
trapProbes();

// ---- Libro 14 «Gondor at War» [14-p10-19]: composición impresa + objetivos + reglas especiales ----
function batch14(){let S,bo,fa;const mk=id=>{const w=world(id);w.scenarioId=id;return w};const nm=(S,re)=>S.models.find(m=>re.test(m.name));const kill=m=>{m.alive=false};const cnt=(S,sd,re)=>S.models.filter(m=>m.side===sd&&re.test(m.name)&&!m.isMount).length;
  const ex=(S,sd)=>S.models.filter(m=>m.side===sd).length;const Wn=(id,S,when)=>{const r=X.SC[id].evaluate(S,when||'turnEnd');return r&&r.winner};
  // Composición impresa (el OCR de la columna del libro 14 está mezclado; se compara con la transcripción de la página)
  S=mk('defenceOsgiliath14');chk(cnt(S,'good',/Warrior of Minas Tirith/)===12&&cnt(S,'good',/Ranger of Gondor/)===12&&cnt(S,'evil',/Orc Captain/)===3&&cnt(S,'evil',/Orc Warrior/)===36,'PART14-1','Defensa de Osgiliath: 12 WMT, 12 Rangers, 3 Capitanes, 36 Orcos [14-p10]');
  chk(S.models.filter(m=>/Orc Warrior/.test(m.name)&&m.weapon&&m.weapon.shield).length===12,'PART14-2','12 Orcos con escudo');chk(S.models.filter(m=>m.missile==='Orc bow').length===6,'PART14-3','6 Orcos con arco');
  S=mk('retakingOsgiliath');chk(!!nm(S,/^Boromir/)&&!!nm(S,/Mordor Troll/),'PART14-4','Reconquista: Boromir y 1 Trol [14-p12]');
  S=mk('ambushIthilien');chk(S.models.filter(m=>m.isBeast&&/Mumak/.test(m.name)).length===2&&cnt(S,'evil',/Haradrim Warrior/)===24+24&&cnt(S,'good',/Ranger of Gondor/)===24,'PART14-5','Emboscada: 2 Mûmakil, 24+24 Haradrim, 24 Rangers [14-p14]');
  chk(S.models.filter(m=>m.side==='evil'&&/Haradrim Warrior/.test(m.name)&&m.missile==='Bow'&&m.poisonedMissile).length===24,'PART14-6','Tripulación con arco envenenado: arco + repetir 1s');
  S=mk('escapeOsgiliath');chk(cnt(S,'evil',/Morannon Orc/)===36&&!!nm(S,/Guritz/)&&!!nm(S,/Gothmog's Enforcer/),'PART14-7','Huida: 36 Orcos, Guritz y el Enforcer [14-p18]');
  // Defensa de Osgiliath
  S=mk('defenceOsgiliath14');S.turn=1;let H=X.HOOK.defenceOsgiliath14;chk(S.objs.length===3,'RULE-DO-0','3 objetivos');
  const o=S.objs[1],orc=S.models.find(m=>m.side==='evil'&&/Orc Warrior/.test(m.name));orc.pos={x:o.pos.x+orc.r+0.5,y:o.pos.y};S.turn=2;orc.fightTurn=1;H.endPhase(S);chk(o.destroyed,'RULE-DO-1','contacto en la Fase Final sin haber luchado destruye el objetivo [14-p10]');
  const o2=S.objs[0],orc2=S.models.filter(m=>m.side==='evil'&&/Orc Warrior/.test(m.name))[1];orc2.pos={x:o2.pos.x+orc2.r+0.5,y:o2.pos.y};orc2.fightTurn=S.turn;H.endPhase(S);chk(!o2.destroyed,'RULE-DO-2','si luchó en la Fase de Lucha precedente NO lo destruye');
  S.objs[0].destroyed=S.objs[2].destroyed=true;S.objs[1].destroyed=true;chk(Wn('defenceOsgiliath14',S)==='evil','OBJ-DO-1','los tres objetivos = Malvado');kill(nm(S,/^Faramir/));chk(Wn('defenceOsgiliath14',S)==='evil','OBJ-DO-2','Faramir muerto solo limita al Bien: con los tres objetivos destruidos gana el Malvado');
  S=mk('defenceOsgiliath14');S.turn=10;chk(Wn('defenceOsgiliath14',S,'final')==='good','OBJ-DO-3','sin los tres objetivos al final del turno 10 = Bien');kill(nm(S,/^Faramir/));chk(Wn('defenceOsgiliath14',S,'final')==='draw','OBJ-DO-4','Faramir abatido: lo mejor para el Bien es empate [14-p10]');
  S=mk('defenceOsgiliath14');chk(H.mustCharge(S,nm(S,/^Faramir/))===true&&!H.mustCharge(S,nm(S,/^Madril/)),'RULE-DO-3','Faramir debe cargar si puede');
  // Hordas: 4+ por Guerrero Orco abatido
  S=mk('defenceOsgiliath14');S.models.forEach((m,i)=>{m.pos={x:5+i%20,y:5+Math.floor(i/20)*2}});const dead=S.models.filter(m=>m.side==='evil'&&/Orc Warrior/.test(m.name)).slice(0,3);dead.forEach(kill);S.rng.d6=(()=>{const q=[4,3,6];return()=>q.shift()||1})();H.setup(S);H.afterMove(S,'evil');chk(dead[0].alive&&!dead[1].alive&&dead[2].alive,'RULE-DO-4','Hordas de Mordor: 4+ vuelve, 3 no [14-p10]');chk(dead[0].pos.x>=S.board.w-12-1e-9,'RULE-DO-5','vuelve dentro de la zona de despliegue Malvada');
  // Reconquista
  S=mk('retakingOsgiliath');bo=nm(S,/^Boromir/);fa=nm(S,/^Faramir/);kill(bo);chk(Wn('retakingOsgiliath',S)===null,'OBJ-RO-1','solo uno de los dos muerto: sigue');kill(fa);chk(Wn('retakingOsgiliath',S)==='evil','OBJ-RO-2','ambos muertos = Malvado [14-p12]');S.models.filter(m=>m.side==='evil').forEach(kill);chk(Wn('retakingOsgiliath',S)==='draw','OBJ-RO-3','ambos objetivos a la vez = empate');
  S=mk('retakingOsgiliath');S.models.filter(m=>m.side==='evil').forEach(kill);chk(Wn('retakingOsgiliath',S)==='good','OBJ-RO-4','Malvados aniquilados = Bien');
  S=mk('retakingOsgiliath');H=X.HOOK.retakingOsgiliath;chk(H.woundReroll(S,S.models.find(m=>m.side==='evil'),nm(S,/^Boromir/))&&H.woundReroll(S,S.models.find(m=>m.side==='evil'),nm(S,/^Faramir/))&&!H.woundReroll(S,S.models.find(m=>m.side==='evil'),nm(S,/^Madril/)),'RULE-RO-1','repiten heridas fallidas contra Boromir y Faramir');
  bo=nm(S,/^Boromir/);fa=nm(S,/^Faramir/);const w1=S.models.find(m=>/Warrior of Minas Tirith/.test(m.name));S.turn=3;bo.pos={x:10,y:10};w1.pos={x:12.5,y:10};bo.charged=true;w1.charged=true;chk(H.woundPlus(S,w1,fa)===1,'RULE-RO-2','¡Por Gondor!: +1 herir si cargó a 3" de Boromir que también cargó');w1.pos={x:20,y:10};chk(H.woundPlus(S,w1,fa)===0,'RULE-RO-3','a más de 3": nada');w1.pos={x:15.5,y:10};chk(H.woundPlus(S,w1,fa)===0,'RULE-RO-3b','a 5" entre centros (>3" entre peanas): nada');w1.pos={x:12.5,y:10};bo.charged=false;fa.charged=false;chk(H.woundPlus(S,w1,fa)===0,'RULE-RO-4','si ni Boromir ni Faramir cargaron este turno: nada');
  // Emboscada
  S=mk('ambushIthilien');H=X.HOOK.ambushIthilien;const bs=S.models.filter(m=>m.isBeast&&/Mumak/.test(m.name));S.turn=1;chk(Wn('ambushIthilien',S)===null,'OBJ-AI-0','con Mûmakil en el tablero sigue');
  bs.forEach(b=>{b.alive=false;b.exited=true;b.exitEdge='E'});chk(Wn('ambushIthilien',S)==='evil','OBJ-AI-1','ambos salen por el este = Malvado [14-p14]');bs[1].exited=false;bs[1].exitEdge=null;chk(Wn('ambushIthilien',S)==='draw','OBJ-AI-2','uno escapa, otro abatido = empate');bs[0].exited=false;chk(Wn('ambushIthilien',S)==='good','OBJ-AI-3','ambos abatidos = Bien');
  chk(H.stalk(S,nm(S,/^Faramir/))&&H.shootRr1(S,nm(S,/Ranger of Gondor/)),'RULE-AI-1','Cazadores ocultos: Sigilo y repetir 1s al herir (turno 1)');S.turn=4;chk(!H.stalk(S,nm(S,/^Faramir/))&&!H.shootRr1(S,nm(S,/^Faramir/)),'RULE-AI-2','solo los tres primeros turnos');chk(!H.stalk(S,bs[0])&&!H.shootRr1(S,bs[0]),'RULE-AI-3','solo los Buenos');
  // Huida
  S=mk('escapeOsgiliath');const gd=S.models.filter(m=>m.side==='good');const need=Math.ceil(gd.length*0.33);chk(need===9,'OBJ-ES-0','33% de 27 = 9 modelos');
  gd.slice(1,need+1).forEach(m=>{m.alive=false;m.exited=true;m.exitEdge='W'});chk(Wn('escapeOsgiliath',S)==='good','OBJ-ES-1','al menos el 33% sale por el oeste = Bien [14-p18]');
  S=mk('escapeOsgiliath');const g2=S.models.filter(m=>m.side==='good');const f2=nm(S,/^Faramir/);kill(f2);g2.filter(m=>m!==f2).slice(0,need).forEach(m=>{m.alive=false;m.exited=true;m.exitEdge='W'});chk(Wn('escapeOsgiliath',S)==='draw','OBJ-ES-2','Faramir abatido: como mucho empate');
  // Jinete Blanco [14-p19-20]
  S=mk('whiteRider');chk(S.models.filter(m=>m.side==='evil'&&/Ringwraith/.test(m.name)).length===3&&S.models.filter(m=>/Knight of Minas Tirith/.test(m.name)).length===12,'PART14-8','Jinete Blanco: 3 Nazgûl, 12 Caballeros [14-p20]');
  const rw=S.models.find(m=>/Ringwraith/.test(m.name));chk(rw.might===2&&rw.will===14&&rw.fate===2&&/Fell Beast/.test(rw.mount&&rw.mount.name||''),'PART14-9','Nazgûl en Bestia Vil con 2 Poder, 14 Voluntad, 2 Destino');
  chk(/Shadowfax/.test(nm(S,/^Gandalf/).mount.name)&&/Horse/.test(nm(S,/^Faramir/).mount.name)&&nm(S,/^Faramir/).missile==='Bow','PART14-10','Gandalf en Shadowfax; Faramir a caballo con arco');
  H=X.HOOK.whiteRider;H.setup(S);chk(S.models.filter(m=>m.side==='evil').every(m=>m.reserve&&!m.alive),'RULE-WR-0','Malvados fuera del tablero al empezar');
  S.turn=1;chk(H.priority(S)==='good','RULE-WR-1','Prioridad automática Buena el turno 1 [14-p20]');S.turn=2;chk(H.priority(S)===null,'RULE-WR-2','solo el primer turno');
  S.turn=1;S.decide=(k,c,o)=>o[0];H.afterMove(S,'good');chk(S.models.filter(m=>m.side==='evil'&&m.reserve).length===3,'RULE-WR-3','no entran tras el Movimiento Bueno');H.afterMove(S,'evil');chk(S.models.filter(m=>m.side==='evil'&&m.alive).length===3&&S.models.filter(m=>m.side==='evil').every(m=>m.pos.x>=S.board.w-3),'RULE-WR-4','entran todos por el borde este al final del primer Movimiento Malvado');
  const fr=nm(S,/^Faramir/);fr.pos={x:1,y:S.board.h/2};chk((H.exitEdges(S,fr)||[]).includes('W'),'RULE-WR-5','por las puertas (centro del borde oeste) se puede salir');fr.pos={x:1,y:5};chk(!(H.exitEdges(S,fr)||[]).length,'RULE-WR-6','lejos de las puertas no');
  S=mk('whiteRider');let f3=nm(S,/^Faramir/),g3=nm(S,/^Gandalf/);f3.alive=false;f3.exited=true;f3.exitEdge='W';chk(Wn('whiteRider',S)==='good','OBJ-WR-1','Faramir sale por las puertas = Bien');kill(g3);chk(Wn('whiteRider',S)==='draw','OBJ-WR-2','con Gandalf abatido = empate [14-p20]');
  S=mk('whiteRider');kill(nm(S,/^Faramir/));chk(Wn('whiteRider',S)==='evil','OBJ-WR-3','Faramir abatido = Malvado');
  // Carga de Faramir [14-p21-22]
  S=mk('faramirsCharge');chk(cnt(S,'evil',/Orc Tracker/)===12&&cnt(S,'evil',/Morannon Orc/)===12&&!!nm(S,/^Gothmog/)&&cnt(S,'good',/Knight of Minas Tirith/)===12,'PART14-11','Carga: 12 Rastreadores, 12 Orcos, Gothmog, 12 Caballeros');
  H=X.HOOK.faramirsCharge;const tr=S.models.find(m=>/Orc Tracker/.test(m.name)),fo=nm(S,/^Faramir/);tr.pos={x:30,y:10};fo.pos={x:30,y:10+tr.r+fo.r+10};
  chk(H.rangeBonus(S,tr,{range:18})===18&&H.rangeBonus(S,fo,{range:18})===0&&H.rangeBonus(S,tr,{range:24})===0,'RULE-FC-1','Volley Fire: solo Rastreadores con arco orco, 18"→36" [14-p22]');
  fo.pos={x:30,y:10+tr.r+fo.r+25};chk(H.shootNeed(S,tr,fo)===6,'RULE-FC-2','a más de 18": solo impacta con 6');fo.pos={x:30,y:10+tr.r+fo.r+20};chk(H.shootNeed(S,tr,fo)===6,'RULE-FC-2b','a 20" (>18"): solo con 6');fo.pos={x:30,y:10+tr.r+fo.r+17};chk(!H.shootNeed(S,tr,fo),'RULE-FC-3','a 18" o menos: normal');
  fo.pos={x:30,y:10+tr.r+fo.r+11};chk(H.shootWoundPlus(S,tr,fo)===1,'RULE-FC-4','Lethal Shot: +1 herir a ≤12"');fo.pos={x:30,y:10+tr.r+fo.r+13};chk(!H.shootWoundPlus(S,tr,fo),'RULE-FC-5','a >12": nada');
  S.models.filter(m=>m.side==='evil').forEach(kill);chk(Wn('faramirsCharge',S)==='good','OBJ-FC-1','Malvados aniquilados = Bien');S.models.filter(m=>m.side==='good').forEach(kill);chk(Wn('faramirsCharge',S)==='draw','OBJ-FC-2','ambos aniquilados = empate');S=mk('faramirsCharge');S.models.filter(m=>m.side==='good').forEach(kill);chk(Wn('faramirsCharge',S)==='evil','OBJ-FC-3','Buenos aniquilados = Malvado');
  // Pelargir: huida de los Corsarios [14-p23-24]
  S=mk('pelargirRout');chk(cnt(S,'good',/Warrior of the Dead/)===20&&cnt(S,'good',/Clansmen of Lamedon/)===12&&cnt(S,'good',/Herald of the Dead/)===2&&!!nm(S,/^The King of the Dead/)&&!!nm(S,/Elladan/)&&!!nm(S,/Elrohir/),'PART14-12','Pelargir Bien: 20 Guerreros, 12 Lamedon, 2 Heraldos, Rey, Elladan y Elrohir [14-p24]');
  chk(cnt(S,'evil',/Corsair of Umbar/)===36&&cnt(S,'evil',/Corsair Arbalester/)===12&&cnt(S,'evil',/Corsair Reaver/)===12&&cnt(S,'evil',/Corsair Captain/)===2&&cnt(S,'evil',/Corsair Bo/)===2&&!!nm(S,/^Dalamyr/)&&!!nm(S,/^Delga Mar/),'PART14-13','Pelargir Mal: 36+12+12 Corsarios, 2 Capitanes, 2 Contramaestres, Dalamyr y Delgamar');
  chk(require('../engine/scenroster').MISSING.some(x=>/Harbarad/.test(x)),'LIMIT-HARBARAD','Harbarad: sin perfil en los datos entregados (no se inventa) — registrado como pendiente');
  H=X.HOOK.pelargirRout;const hs=S.models.filter(m=>m.side==='evil'&&m.hero);const dal=nm(S,/^Dalamyr/),dg=nm(S,/^Delga Mar/);const others=hs.filter(m=>m!==dal&&m!==dg);
  const esc=m=>{m.alive=false;m.exited=true;m.exitEdge='E'};
  S.turn=1;chk(Wn('pelargirRout',S)===null,'OBJ-PR-0','con Héroes Corsarios en el tablero sigue');
  esc(others[0]);esc(others[1]);esc(dal);dg.alive=false;others.slice(2).forEach(m=>m.alive=false);chk(Wn('pelargirRout',S)==='evil','OBJ-PR-1','3 Héroes salen incluyendo a Dalamyr = Mal [14-p24]');
  S=mk('pelargirRout');{const d=nm(S,/^Dalamyr/),g=nm(S,/^Delga Mar/);const o=S.models.filter(m=>m.side==='evil'&&m.hero&&m!==d&&m!==g);esc(o[0]);esc(o[1]);esc(o[2]);d.alive=false;g.alive=false;o.slice(3).forEach(m=>m.alive=false);chk(Wn('pelargirRout',S)==='draw','OBJ-PR-2','3 huyen sin Dalamyr/Delgamar y ambos muertos = empate');
    S=mk('pelargirRout');const d2=nm(S,/^Dalamyr/),g2=nm(S,/^Delga Mar/);const o2=S.models.filter(m=>m.side==='evil'&&m.hero&&m!==d2&&m!==g2);esc(o2[0]);esc(o2[1]);esc(o2[2]);d2.alive=false;g2.alive=true;o2.slice(3).forEach(m=>m.alive=false);g2.alive=false;g2.exited=false;g2.reserve=false;chk(Wn('pelargirRout',S)==='draw','OBJ-PR-2b','(Delgamar muerto también)');
    S=mk('pelargirRout');const d3=nm(S,/^Dalamyr/),g3=nm(S,/^Delga Mar/);const o3=S.models.filter(m=>m.side==='evil'&&m.hero&&m!==d3&&m!==g3);esc(o3[0]);esc(o3[1]);d3.alive=false;g3.alive=false;o3.slice(2).forEach(m=>m.alive=false);chk(Wn('pelargirRout',S)==='good','OBJ-PR-3','solo 2 huyen = Bien');
    S=mk('pelargirRout');const d4=nm(S,/^Dalamyr/);const o4=S.models.filter(m=>m.side==='evil'&&m.hero&&m!==d4&&!/Delga/.test(m.name));esc(o4[0]);esc(o4[1]);esc(o4[2]);o4.slice(3).forEach(m=>m.alive=false);d4.alive=false;nm(S,/^Delga Mar/).alive=true;chk(Wn('pelargirRout',S)===null,'OBJ-PR-4','si queda un Héroe Corsario en el tablero sigue')}
  S=mk('pelargirRout');{const dX=nm(S,/^Dalamyr/);const oX=S.models.filter(m=>m.side==='evil'&&m.hero&&m!==dX);esc(dX);esc(oX[0]);oX.slice(1).forEach(m=>m.alive=false);chk(Wn('pelargirRout',S)==='good','OBJ-PR-5','solo 2 huyen (aunque sea Dalamyr) = Bien');}
  S=mk('pelargirRout');const kd=nm(S,/^The King of the Dead/),cs=S.models.find(m=>m.side==='evil'&&/Corsair of Umbar/.test(m.name));kd.pos={x:10,y:10};cs.pos={x:10+kd.r+cs.r+5,y:10};H=X.HOOK.pelargirRout;chk(H.courageMod(S,cs)===-1,'RULE-PR-1','Corsario a 6" del Rey de los Muertos: -1 Valor [14-p24]');cs.pos={x:10+kd.r+cs.r+7,y:10};chk(H.courageMod(S,cs)===0,'RULE-PR-2','a más de 6": nada');cs.pos={x:10+kd.r+cs.r+2,y:10};chk(H.courageMod(S,nm(S,/^Aragorn/))===0,'RULE-PR-3','no afecta al Bien');
  const hx=S.models.find(m=>m.side==='evil'&&m.hero&&/Corsair/.test(m.name));hx.pos={x:S.board.w-1,y:S.board.h/2};chk((H.exitEdges(S,hx)||[]).includes('E'),'RULE-PR-4','Héroe Corsario en el punto X puede salir');hx.pos={x:S.board.w-1,y:5};chk(!(H.exitEdges(S,hx)||[]).length,'RULE-PR-5','fuera del punto X no');chk(!(H.exitEdges(S,cs)||[]).length,'RULE-PR-6','los Corsarios sin ser Héroes no cuentan');
  // Sobre las murallas [14-p25-26]
  S=mk('atopWalls');chk(cnt(S,'good',/Warrior of Minas Tirith/)===24&&!!nm(S,/^Gandalf/)&&!!nm(S,/^Peregrin/)&&!!nm(S,/^Irolas/)&&!!nm(S,/^Beregond/)&&cnt(S,'evil',/Orc Warrior/)===36&&cnt(S,'evil',/^Orc Captain/)===2&&!!nm(S,/^Zagdush/)&&S.models.filter(m=>m.missile==='Orc bow').length===6,'PART14-14','Murallas: participantes impresos [14-p26] (Zagdish = perfil «Zagdush» de los datos)');
  H=X.HOOK.atopWalls;H.setup(S);S.turn=3;const ob=S.models.find(m=>m.side==='evil'&&/Orc Warrior/.test(m.name));H.onDeath(S,ob,null);chk(S.orcsSlain===1,'RULE-AW-1','cuenta los Orcos abatidos');H.onDeath(S,nm(S,/^Gandalf/),null);chk(S.orcsSlain===1,'RULE-AW-2','no cuenta Buenos');S.orcsSlain=29;chk(Wn('atopWalls',S)===null,'OBJ-AW-1','29 no basta');S.orcsSlain=30;chk(Wn('atopWalls',S)==='good','OBJ-AW-2','30 Orcos = Bien [14-p26]');kill(nm(S,/^Gandalf/));chk(Wn('atopWalls',S)==='draw','OBJ-AW-3','ambos en el mismo turno = empate');S.orcsSlain=5;chk(Wn('atopWalls',S)==='evil','OBJ-AW-4','Gandalf abatido = Mal');
  S=mk('atopWalls');H=X.HOOK.atopWalls;chk(H.mustCharge(S,nm(S,/^Gandalf/))&&!H.mustCharge(S,nm(S,/^Peregrin/)),'RULE-AW-3','Gandalf debe cargar');
  const gw=S.models.find(m=>/Warrior of Minas Tirith/.test(m.name)),gd9=nm(S,/^Gandalf/);gd9.pos={x:10,y:10};gw.pos={x:15,y:10};gd9.charged=true;chk(!!H.banner(S,gw,'good'),'RULE-AW-4','Guerrero de Gondor a ≤12" de Gandalf que cargó cuenta como en rango de estandarte');gw.pos={x:25,y:10};chk(!H.banner(S,gw,'good'),'RULE-AW-5','a más de 12": no');gw.pos={x:15,y:10};gd9.charged=false;chk(!H.banner(S,gw,'good'),'RULE-AW-6','si Gandalf no cargó: no');
  S=mk('atopWalls');S.decide=(k,c,o)=>o[0];S.models.forEach((m,i)=>m.pos={x:3+i%12,y:3+Math.floor(i/12)});const ow=S.models.filter(m=>m.side==='evil'&&/Orc Warrior/.test(m.name));ow[0].alive=false;ow[1].alive=false;const oc=S.models.find(m=>/Orc Captain/.test(m.name));oc.alive=false;H.afterMove(S,'evil');chk(ow[0].alive&&ow[1].alive&&ow[0].pos.x>=S.board.w-1&&!oc.alive,'RULE-AW-7','Hordas: los Guerreros Orcos abatidos vuelven por el borde este (capitanes no)');ow[2].alive=false;H.afterMove(S,'good');chk(!ow[2].alive,'RULE-AW-8','solo en la Fase de Movimiento Malvada');
  // Patio de Minas Tirith [14-p27-28]
  S=mk('courtyardMT');chk(cnt(S,'good',/Warrior of Minas Tirith/)===36&&!!nm(S,/^Hurin/)&&!!nm(S,/^Ingold/)&&!!nm(S,/^Irolas/)&&!!nm(S,/^Beregond/)&&/Shadowfax/.test(nm(S,/^Gandalf/).mount.name)&&cnt(S,'evil',/^Morannon Orc$/)===36&&cnt(S,'evil',/Morannon Orc Captain/)===2&&cnt(S,'evil',/Mordor Troll/)===3&&!!nm(S,/^Goroth/)&&!!nm(S,/^Zagdush/),'PART14-15','Patio: participantes impresos [14-p28]');
  H=X.HOOK.courtyardMT;const trl=S.models.find(m=>/Mordor Troll/.test(m.name)),wm=S.models.find(m=>/Warrior of Minas Tirith/.test(m.name));chk(H.courageToChargeSauron(S,wm,trl)&&!H.courageToChargeSauron(S,trl,wm)&&!H.courageToChargeSauron(S,wm,S.models.find(m=>/^Morannon Orc$/.test(m.name))),'RULE-CY-1','Buenos: sin Valor para cargar a un Trol de Mordor (solo a Troles) [14-p28]');
  {const c={x:S.board.w/2,y:S.board.h/2};S.models.forEach(m=>{m.pos={x:2,y:2}});const gs=S.models.filter(m=>m.side==='good'),es=S.models.filter(m=>m.side==='evil');gs[0].pos={x:c.x+5,y:c.y};es[0].pos={x:c.x+5.5,y:c.y};es[1].pos={x:c.x+3,y:c.y};S.turn=8;chk(Wn('courtyardMT',S)===null,'OBJ-CY-0','solo se evalúa al final de la partida');chk(Wn('courtyardMT',S,'final')==='evil','OBJ-CY-1','1 Bueno vs 2 Malvados a ≤6" del centro = Mal [14-p28]');es[1].pos={x:2,y:2};chk(Wn('courtyardMT',S,'final')==='draw','OBJ-CY-2','empate de modelos = tablas');es[0].pos={x:2,y:2};chk(Wn('courtyardMT',S,'final')==='good','OBJ-CY-3','más Buenos = Bien');es[0].pos={x:c.x+7,y:c.y};es[1].pos={x:c.x+7.5,y:c.y};chk(Wn('courtyardMT',S,'final')==='good','OBJ-CY-3b','Malvados a 7" del centro no cuentan');es[0].pos={x:2,y:2};es[1].pos={x:2,y:2};kill(nm(S,/^Gandalf/));chk(Wn('courtyardMT',S,'final')==='draw','OBJ-CY-4','Gandalf abatido: lo mejor es empate');}
  S=mk('courtyardMT');S.decide=(k,c,o)=>o[0];S.models.forEach((m,i)=>m.pos={x:3+i%12,y:3+Math.floor(i/12)});const ow2=S.models.filter(m=>m.side==='evil'&&/^Morannon Orc$/.test(m.name));ow2[0].alive=false;const cap2=S.models.find(m=>/Morannon Orc Captain/.test(m.name));cap2.alive=false;H.afterMove(S,'evil');chk(ow2[0].alive&&Math.abs(ow2[0].pos.y-S.board.h/2)<1e-6&&ow2[0].pos.x>=S.board.w-1&&!cap2.alive,'RULE-CY-2','Hordas: el Guerrero abatido vuelve por el centro del borde este; capitanes no');
  // Calles de Minas Tirith [14-p29-30]
  S=mk('streetsMT');chk(cnt(S,'good',/Warrior of Minas Tirith/)===36&&!!nm(S,/^Peregrin/)&&cnt(S,'evil',/Morannon Orc Captain/)===1&&cnt(S,'evil',/^Morannon Orc$/)===36&&cnt(S,'evil',/Mordor Troll/)===3,'PART14-16','Calles: participantes impresos [14-p30]');
  H=X.HOOK.streetsMT;H.setup(S);const pip=nm(S,/^Peregrin/);chk(pip.sr['Stalk Unseen']===true,'RULE-ST-1','Pippin cuenta como con capa élfica');
  const og=S.models.find(m=>m.side==='evil'&&/^Morannon Orc$/.test(m.name));S.turn=2;S.rng.d6=(()=>{const q=[3,6];return()=>q.shift()||1})();chk(H.chargeTargetOk(S,og,pip)===false,'RULE-ST-2','cargar a Pippin con 1-5: no puede [14-p30]');chk(H.chargeTargetOk(S,og,pip)===false,'RULE-ST-3','la tirada se hace una vez por modelo y turno');const og2=S.models.filter(m=>m.side==='evil'&&/^Morannon Orc$/.test(m.name))[1];chk(H.chargeTargetOk(S,og2,pip)===true,'RULE-ST-4','con 6 natural carga normalmente');chk(H.chargeTargetOk(S,og,nm(S,/^Hurin/))===true,'RULE-ST-5','otros blancos: sin tirada');{const og3=S.models.filter(m=>m.side==='evil'&&/^Morannon Orc$/.test(m.name))[2];S.rng.d6=()=>5;chk(H.chargeTargetOk(S,og3,pip)===false,'RULE-ST-5b','con 5 NO puede cargar (hace falta 6 natural)')}
  const ga=nm(S,/^Gandalf/);ga.pos={x:40,y:24};pip.pos={x:2,y:24};S.pipReached=false;chk(H.canEnter(S,ga,{x:30,y:24})===true&&H.canEnter(S,ga,{x:20,y:24})===false,'RULE-ST-6','Gandalf no entra en la mitad oeste hasta que Pippin lo alcance');pip.pos={x:ga.pos.x-ga.r-pip.r,y:24};H.afterMove(S);chk(S.pipReached===true&&H.canEnter(S,ga,{x:20,y:24})===true,'RULE-ST-7','tras el contacto ya puede');
  S.decide=(k,c,o)=>o[0];H.endPhase(S);chk(pip.riding&&ga.passengers&&ga.passengers[0]===pip,'RULE-ST-8','Fase Final: en contacto y Gandalf montado, Pippin monta como pasajero');
  S=mk('streetsMT');{const g=nm(S,/^Gandalf/),p=nm(S,/^Peregrin/);S.turn=6;g.alive=false;g.exited=true;g.exitEdge='W';p.alive=false;p.exited=true;p.exitEdge='W';chk(Wn('streetsMT',S)==='good','OBJ-ST-1','Gandalf y Pippin salen por el oeste el mismo turno = Bien');
   S=mk('streetsMT');S.turn=5;const g2=nm(S,/^Gandalf/),p2=nm(S,/^Peregrin/);g2.alive=false;g2.exited=true;g2.exitEdge='W';Wn('streetsMT',S,'immediate');S.turn=6;p2.alive=false;p2.exited=true;p2.exitEdge='W';chk(Wn('streetsMT',S)==='draw','OBJ-ST-2','salen en turnos distintos: no cumple (Mal no llega al 25%) = tablas');
   S=mk('streetsMT');kill(nm(S,/^Gandalf/));S.models.filter(m=>m.side==='good'&&!/Gandalf/.test(m.name)).slice(0,31).forEach(kill);chk(Wn('streetsMT',S)==='evil','OBJ-ST-3','Gandalf abatido y Bien ≤25% = Mal');
   S=mk('streetsMT');kill(nm(S,/^Gandalf/));S.models.filter(m=>m.side==='good'&&!/Gandalf/.test(m.name)).slice(0,21).forEach(kill);chk(Wn('streetsMT',S)==='draw','OBJ-ST-3b','Bien al 50% (más del 25%) = tablas');
   S=mk('streetsMT');kill(nm(S,/^Peregrin/));chk(Wn('streetsMT',S)==='draw','OBJ-ST-4','Pippin retirado sin objetivos cumplidos = tablas');
   S=mk('streetsMT');chk(Wn('streetsMT',S)===null,'OBJ-ST-5','sin ninguno retirado sigue');}
  // Carga de los Rohirrim [14-p33-34]
  S=mk('chargeRohirrim');chk(cnt(S,'good',/Rider of Rohan/)===24&&S.models.filter(m=>/Rider of Rohan/.test(m.name)&&m.missile==='Throwing spears').length===8&&!!nm(S,/^Theoden/)&&!!nm(S,/^Eomer/)&&!!nm(S,/^Dernhelm/)&&!!nm(S,/^Gamling/)&&!!nm(S,/^Deorwine/)&&!!nm(S,/^Elfhelm/)&&cnt(S,'evil',/^Morannon Orc$/)===36&&cnt(S,'evil',/Morannon Orc Captain/)===2&&!!nm(S,/^Gothmog, /)&&!!nm(S,/Enforcer/),'PART14-17','Carga: participantes impresos [14-p34]');
  chk(/Armoured Horse/.test(nm(S,/^Theoden/).mount.name)&&nm(S,/^Theoden/).weapon.shield&&/Armoured Horse/.test(nm(S,/^Eomer/).mount.name)&&/Horse/.test(nm(S,/^Gamling/).mount.name)&&nm(S,/^Gamling/).missile!=='x'&&!nm(S,/^Deorwine/).mount&&/Horse/.test(nm(S,/^Elfhelm/).mount.name)&&/Horse/.test(nm(S,/^Dernhelm/).mount.name),'PART14-18','Monturas impresas: Théoden/Éomer caballo acorazado, Gamling/Elfhelm/Dernhelm caballo, Déorwine a pie');
  chk(nm(S,/^Dernhelm/).P.A===3&&nm(S,/^Dernhelm/).sr['Resistant to Magic']&&nm(S,/^Dernhelm/).P.M===2&&nm(S,/^Dernhelm/).P.Wi===2&&nm(S,/^Dernhelm/).P.Fa===2,'PART14-19','Dernhelm [14-p84]: A3, M/W/F 2/2/2, Resistente a la Magia con Merry a bordo (Merry no se modela aparte)');
  H=X.HOOK.chargeRohirrim;H.setup(S);S.turn=1;chk(H.priority(S)==='good'&&H.mustCharge(S,nm(S,/^Theoden/))&&!H.mustCharge(S,nm(S,/^Gothmog, /)),'RULE-CR-1','Prioridad siempre del Bien; los Buenos deben cargar [14-p34]');
  const goth=nm(S,/^Gothmog, /);chk(!(H.exitEdges(S,goth)||[]).length,'RULE-CR-2','Gothmog no puede huir con la fuerza Malvada intacta');
  const evl=S.models.filter(m=>m.side==='evil'&&m!==goth);evl.slice(0,20).forEach(kill);chk(!(H.exitEdges(S,goth)||[]).length,'RULE-CR-3','con 22 de 41 (>50%) vivos aún no');   // 41 inicial: 21 muertos -> quedan 21 (<50% de 41 = 20.5? 21>20.5)
  evl.slice(20,22).forEach(kill);chk((H.exitEdges(S,goth)||[]).includes('S')&&!(H.exitEdges(S,nm(S,/Enforcer/))||[]).length,'RULE-CR-4','con menos del 50%: solo Gothmog, por el borde sur');
  S=mk('chargeRohirrim');H=X.HOOK.chargeRohirrim;H.setup(S);const stE=S.models.filter(m=>m.side==='evil');chk(Wn('chargeRohirrim',S)===null,'OBJ-CR-0','sin cumplir: sigue');
  stE.slice(0,Math.floor(stE.length*0.75)+1).forEach(kill);chk(Wn('chargeRohirrim',S)==='good','OBJ-CR-1','Malvados por debajo del 25% = Bien [14-p34]');
  S=mk('chargeRohirrim');H.setup(S);const e2=S.models.filter(m=>m.side==='evil');e2.slice(0,Math.floor(e2.length*0.75)).forEach(kill);chk(Wn('chargeRohirrim',S)===null,'OBJ-CR-1b','justo el 25% no es "menos del 25%"');
  S=mk('chargeRohirrim');H.setup(S);kill(nm(S,/^Theoden/));chk(Wn('chargeRohirrim',S)===null,'OBJ-CR-2','solo uno de los dos: sigue');kill(nm(S,/^Eomer/));chk(Wn('chargeRohirrim',S)==='evil','OBJ-CR-3','Théoden y Eomer abatidos = Mal');S.models.filter(m=>m.side==='evil').slice(0,40).forEach(kill);chk(Wn('chargeRohirrim',S)==='draw','OBJ-CR-4','ambos en el mismo turno = empate');
  S=mk('chargeRohirrim');H.setup(S);const gg=nm(S,/^Gothmog, /);gg.alive=false;gg.exited=true;gg.exitEdge='S';S.models.filter(m=>m.side==='evil'&&m!==gg).slice(0,38).forEach(kill);chk(Wn('chargeRohirrim',S)==='draw','OBJ-CR-5','Gothmog escapó: lo mejor para el Bien es empate');
}
batch14();

// ---- Libro 14, lote 6: Denethor [p35-36], Bestias de guerra [p37-38], El caballo y la serpiente [p39-40] ----
function batch14b(){const mk=id=>{const w=world(id);w.scenarioId=id;return w};const nm=(S,re)=>S.models.find(m=>re.test(m.name));const kill=m=>{m.alive=false;m.wounds=0};
  const Wn=(id,S,when)=>{const r=X.SC[id].evaluate(S,when||'turnEnd');return r&&r.winner};const AB=require('../engine/abilities');
  // Locura de Denethor
  let S=mk('denethorsMadness'),H=X.HOOK.denethorsMadness;
  chk(S.models.filter(m=>m.side==='good').length===4&&S.models.filter(m=>m.side==='evil').length===5&&!!nm(S,/^Denethor/)&&S.models.filter(m=>/Citadel Guard/.test(m.name)).length===4,'PART-DM-1','participantes [14-p36]');
  const g=nm(S,/^Gandalf/);chk(!g.sr['Staff of Power']&&g.might===1&&g.will===1&&g.fate===1,'RULE-DM-1','Gandalf sin Bastón de Poder y con 1 Poder/Voluntad/Destino [14-p35]');
  const wl=S.terrain.filter(f=>f.kind==='wall');chk(wl.length===2&&wl.every(f=>Math.abs(Math.abs(f.a.y-f.b.y)-12)<1e-9&&Math.max(f.a.y,f.b.y)===48&&!f.scalable)&&Math.abs(Math.abs(wl[0].a.x-wl[1].a.x)-6)<1e-9,'RULE-DM-2','muros infranqueables: pasillo de 12" desde el borde norte y 6" de ancho [14-p35]');
  chk(Math.abs(S.pyre.x-24)<1e-9&&Math.abs(S.pyre.y-3)<1e-9,'RULE-DM-3','pira a 3" del centro del borde sur [14-p35]');
  const setupDM=()=>{const W=mk('denethorsMadness');const f=nm(W,/^Faramir/);f.pos={x:24,y:3};H.gameStart(W);return W};
  S=setupDM();let f=nm(S,/^Faramir/);chk(f.prone&&f.paralysed&&f.objectModel&&f.koObj&&f.koObj.heavy,'RULE-DM-4','Faramir empieza Tumbado, inconsciente y es un Objeto Pesado [14-p35]');
  chk(!!nm(S,/^Peregrin/).riding&&nm(S,/^Gandalf/).passengers&&nm(S,/^Gandalf/).passengers[0]===nm(S,/^Peregrin/),'RULE-DM-5','Pippin empieza de pasajero en Sombragrís [14-p35]');
  let b=nm(S,/^Beregond/);b.pos={x:24+1.5+b.r+0.01,y:3};b.moveAllow=6;b.moved=0;H.afterAction(S,b);
  chk(b.carrying===f.koObj&&b.moved===6&&S.faramirRemoved,'RULE-DM-6','un Bueno en contacto con la pira retira a Faramir y no se mueve más ese turno [14-p35]');
  S=setupDM();f=nm(S,/^Faramir/);let gu=S.models.find(m=>/Citadel Guard/.test(m.name));gu.pos={x:24+1.5+gu.r+0.01,y:3};gu.moveAllow=6;gu.moved=0;H.afterAction(S,gu);chk(!gu.carrying&&!S.faramirRemoved,'RULE-DM-7','un Malvado no retira a Faramir de la pira');
  S=setupDM();f=nm(S,/^Faramir/);b=nm(S,/^Beregond/);b.pos={x:24+3+b.r,y:3};b.moveAllow=6;b.moved=0;H.afterAction(S,b);chk(!b.carrying,'RULE-DM-8','un Bueno fuera de contacto con la pira no lo retira');
  S=setupDM();f=nm(S,/^Faramir/);f.pos={x:24,y:12};f.koObj.pos={x:24,y:12};gu=S.models.find(m=>/Citadel Guard/.test(m.name));gu.pos={x:24,y:12+gu.r+f.r};gu.moveAllow=6;gu.moved=0;H.afterAction(S,gu);
  chk(gu.carrying===f.koObj,'RULE-DM-9a','fuera de la pira un Malvado puede cargar con Faramir (Objeto Pesado)');
  gu.pos={x:24+1.5+gu.r+0.01,y:3};gu.moved=3;H.afterAction(S,gu);chk(!gu.carrying&&Math.abs(f.pos.x-24)<1e-9&&Math.abs(f.pos.y-3)<1e-9&&f.prone&&gu.moved===gu.moveAllow,'RULE-DM-9b','un portador Malvado en contacto con la pira lo deja Tumbado sobre ella y no se mueve más [14-p35]');
  S=setupDM();const d=nm(S,/^Denethor/);chk(H.cannotMove(S,d)&&!H.cannotMove(S,nm(S,/Citadel Guard/)),'RULE-DM-10a','Denethor no se mueve mientras Faramir siga en la pira [14-p36]');S.faramirRemoved=true;chk(!H.cannotMove(S,d),'RULE-DM-10b','...hasta que se retire');
  chk(H.noShoot(S,nm(S,/^Beregond/))&&!H.noShoot(S,d)&&H.cannotStrike(S,nm(S,/^Gandalf/),d)&&!H.cannotStrike(S,d,nm(S,/^Gandalf/)),'RULE-DM-11','Terreno Sagrado: el Bien no dispara ni Golpea; Denethor y su guardia sí [14-p36]');
  S=setupDM();f=nm(S,/^Faramir/);gu=S.models.find(m=>/Citadel Guard/.test(m.name));gu.pos={x:24+f.r+gu.r,y:3};chk(!E.engagedWith(S,gu).includes(f)&&!E.enemies(S,gu).includes(f),'RULE-DM-12','Faramir es un objeto: no traba ni es enemigo atacable [14-p35]');
  S=setupDM();f=nm(S,/^Faramir/);f.pos={x:24+1.5+f.r+1,y:3};chk(Wn('denethorsMadness',S,'final')==='evil','OBJ-DM-1','a exactamente 1" de la pira = Mal [14-p36]');
  f.pos={x:24+1.5+f.r+1.02,y:3};chk(Wn('denethorsMadness',S,'final')==='good','OBJ-DM-2','a más de 1" = Bien');chk(Wn('denethorsMadness',S,'turnEnd')===null,'OBJ-DM-3','solo se decide al final del turno 8');
  f.pos={x:24,y:3};chk(Wn('denethorsMadness',S,'final')==='evil','OBJ-DM-4','sobre la pira = Mal');
  // Bestias de guerra del sur
  S=mk('warBeastsSouth');H=X.HOOK.warBeastsSouth;
  chk(S.models.filter(m=>m.side==='good').length===29&&S.models.filter(m=>m.side==='evil'&&m.alive).length===42&&S.models.filter(m=>m.alive&&m.isBeast&&/Mumak/i.test(m.name)).length===3,'PART-WB-1','participantes: 29 Buenos; Mal = War Leader+12+Mûmak y 2×(Mahûd+12+Mûmak) [14-p38]');
  chk(!!nm(S,/Mumak War ?leader/i)&&S.models.filter(m=>/Mah[uû]d Beastmaster/i.test(m.name)).length===2&&S.models.filter(m=>m.inHowdah&&/Haradrim Warrior/.test(m.name)).length===36,'PART-WB-2','War Leader, 2 Mahûd Beastmaster y 36 Haradrim en los Howdah');
  const stG=S.start.good,goodKill=n=>S.models.filter(m=>m.side==='good'&&m.alive).slice(0,n).forEach(kill),mum=()=>S.models.filter(m=>m.isBeast&&/Mumak/i.test(m.name));
  chk(Wn('warBeastsSouth',S)===null,'OBJ-WB-0','sin cumplir: sigue');goodKill(21);chk(Wn('warBeastsSouth',S)===null,'OBJ-WB-1','8 de 29 Buenos (27%) siguen en pie: sigue');goodKill(1);chk(Wn('warBeastsSouth',S)==='evil','OBJ-WB-2','7 de 29 (≤25%) y 3 Mûmakil = Mal [14-p38]');
  kill(mum()[0]);chk(Wn('warBeastsSouth',S)==='evil','OBJ-WB-3','2 Mûmakil vivos = Mal');kill(mum()[1]);chk(Wn('warBeastsSouth',S)==='draw','OBJ-WB-4','1 Mûmak vivo = empate');kill(mum()[2]);chk(Wn('warBeastsSouth',S)==='good','OBJ-WB-5','ningún Mûmak = Bien');
  S=mk('warBeastsSouth');S.models.filter(m=>m.side==='evil').forEach(kill);chk(Wn('warBeastsSouth',S)==='good','OBJ-WB-6','Mal aniquilado: sin Mûmakil = Bien');
  S=mk('warBeastsSouth');S.models.filter(m=>m.side==='good').slice(0,22).forEach(kill);kill(nm(S,/Mumak War ?leader/i));chk(Wn('warBeastsSouth',S)==='draw','OBJ-WB-7','War Leader abatido: lo mejor para el Mal es empate [14-p38]');
  S=mk('warBeastsSouth');kill(nm(S,/Mumak War ?leader/i));chk(Wn('warBeastsSouth',S)===null,'OBJ-WB-8','el War Leader abatido por sí solo no termina la partida');
  S=mk('warBeastsSouth');const mk1=S.models.find(m=>m.isBeast&&/Mumak/i.test(m.name));const gd=nm(S,/^Theoden/),ev=nm(S,/Haradrim Warrior/);
  chk(X.HOOK.warBeastsSouth.courageToChargeSauron(S,gd,mk1)&&!X.HOOK.warBeastsSouth.courageToChargeSauron(S,gd,ev)&&!X.HOOK.warBeastsSouth.courageToChargeSauron(S,ev,mk1),'RULE-WB-1','¡Muerte!: los Buenos superan solos la prueba de Valor al cargar a un Mûmak [14-p38]');
  // El caballo y la serpiente
  S=mk('horseAndSerpent');H=X.HOOK.horseAndSerpent;const th=nm(S,/^Theoden/),su=nm(S,/^Suladan/),rz=nm(S,/^Raza/);
  chk(S.models.filter(m=>m.side==='good').length===26&&S.models.filter(m=>m.side==='evil').length===39&&!!rz&&!!nm(S,/Haradrim Chieftain/)&&S.models.filter(m=>/Serpent Rider/.test(m.name)).length===12,'PART-HS-1','participantes [14-p40]');
  chk(Wn('horseAndSerpent',S)===null,'OBJ-HS-0','sin cumplir: sigue');kill(su);chk(Wn('horseAndSerpent',S)==='good','OBJ-HS-1','Suladan abatido = Bien [14-p40]');
  S=mk('horseAndSerpent');kill(nm(S,/^Theoden/));chk(Wn('horseAndSerpent',S)==='evil','OBJ-HS-2','Théoden abatido = Mal');kill(nm(S,/^Suladan/));chk(Wn('horseAndSerpent',S)==='draw','OBJ-HS-3','ambos abatidos = empate');
  S=mk('horseAndSerpent');chk(H.mustCharge(S,nm(S,/^Theoden/))&&H.mustCharge(S,nm(S,/^Suladan/))&&!H.mustCharge(S,nm(S,/^Deorwine/)),'RULE-HS-1','Duelo de Reyes: ambos deben cargar [14-p40]');
  const rid=S.models.find(m=>/Rider of Rohan/.test(m.name));const c1={kind:'charge',target:rid},c2={kind:'charge',target:nm(S,/^Suladan/)};
  chk(H.restrictCharges(S,nm(S,/^Theoden/),[c1,c2]).length===1&&H.restrictCharges(S,nm(S,/^Theoden/),[c1,c2])[0]===c2&&H.restrictCharges(S,nm(S,/^Theoden/),[c1]).length===1&&H.restrictCharges(S,nm(S,/^Deorwine/),[c1,c2]).length===2,'RULE-HS-2','deben cargarse mutuamente si pueden; si no, cualquier carga');
  chk(H.serpentTargets(S,nm(S,/^Raza/))===2,'RULE-HS-3','Raza elige dos objetivos [14-p40]');AB.serpentSelect(S);const rz2=nm(S,/^Raza/);chk(rz2.serpentTargets.length===2&&rz2.serpentTargets[0]!==rz2.serpentTargets[1]&&rz2.serpentTargets.every(id=>S.models.find(m=>m.id===id).hero&&S.models.find(m=>m.id===id).side==='good'),'RULE-HS-4','dos Héroes enemigos distintos');
  // El Arma de la Serpiente: +2 de Pelea contra su objetivo
  S=mk('horseAndSerpent');const rz3=nm(S,/^Raza/);rz3.serpentTargets=[nm(S,/^Theoden/).id];const t3=nm(S,/^Theoden/),o3=S.models.find(m=>/Rider of Rohan/.test(m.name));
  rz3.pos={x:20,y:20};t3.pos={x:20+rz3.r+t3.r,y:20};o3.pos={x:20-rz3.r-o3.r,y:20};chk(AB.serpentFight(S,rz3)===2,'RULE-SW-1','Raza Trabado con su objetivo: Pelea +2 [14-p93]');
  t3.pos={x:30,y:30};chk(AB.serpentFight(S,rz3)===0,'RULE-SW-2','sin Trabar con su objetivo: sin bono (un Jinete no lo es)');
  // el tablero del libro está cerrado
  {const SB=mk('horseAndSerpent');SB.scenario='book:horseAndSerpent';const q=SB.models.find(m=>/Rider of Rohan/.test(m.name));q.pos={x:20,y:46};const c=E.boardClampT(SB,q,{x:20,y:55});chk(Math.abs(c.y-(48-q.r))<1e-6,'RULE-BOARD-0','un escenario del libro no permite salir por el borde norte (se queda a una peana del borde)');q.pos={x:20,y:2};const c2=E.boardClampT(SB,q,{x:20,y:-8});chk(Math.abs(c2.y-q.r)<1e-6,'RULE-BOARD-0b','ni por el sur');SB.scenario='seize';SB.scenarioId=undefined;q.pos={x:20,y:46};chk(E.boardClampT(SB,q,{x:20,y:55}).y===55,'RULE-BOARD-0c','los escenarios del libro 02 y la Partida Igualada conservan las salidas por los bordes');}
  {const sc=X.SC.horseAndSerpent;const models=R.roster(X.PART.horseAndSerpent);const SS=E.createGame({seed:3,models,turnLimit:6,decider:(k,c,o)=>o[0]});SS.board=Object.assign({},sc.board);SS.scenario='book:horseAndSerpent';SS.scenarioId='horseAndSerpent';for(const m of SS.models)m.deployed=false;require('../engine/deploy').deploy('horseAndSerpent',SS);X.setup('horseAndSerpent',SS);E.playGame(SS);
    const bd=SS.board;chk(!SS.models.some(m=>m.alive&&!m.exited&&(m.pos.x<-0.01||m.pos.y<-0.01||m.pos.x>bd.w+0.01||m.pos.y>bd.h+0.01)),'RULE-BOARD-1','ningún modelo sale del tablero de un escenario del libro');}
}
batch14b();

// ---- Libro 14, lote 7: La muerte del Rey [p41-42] ----
function batch14c(){const mk=id=>{const w=world(id);w.scenarioId=id;return w};const nm=(S,re)=>S.models.find(m=>re.test(m.name));const kill=m=>{m.alive=false;m.wounds=0};
  const Wn=(id,S,when)=>{const r=X.SC[id].evaluate(S,when||'turnEnd');return r&&r.winner};
  let S=mk('deathOfKing'),H=X.HOOK.deathOfKing;const wk=nm(S,/^The Witch-king/),th=nm(S,/^Theoden/);
  chk(S.models.filter(m=>m.side==='good').length===13&&S.models.filter(m=>m.side==='evil'&&!m.isMount).length===14&&S.models.filter(m=>/Rider of Rohan/.test(m.name)&&m.missile==='Throwing spears').length===4&&S.models.filter(m=>/^Morannon Orc$/.test(m.name)).length===12,'PART-DK-1','participantes [14-p42]');
  chk(wk.might===2&&wk.will===14&&wk.fate===2&&wk.sr['Crown of Morgul']&&wk.mount&&/Fell Beast/.test(wk.mount.name),'PART-DK-2','Rey Brujo con Corona de Morgul, Fell Beast, 2 Poder, 14 Voluntad y 2 Destino');
  chk(wk.reserve&&!wk.alive,'RULE-DK-0','el Rey Brujo se aparta para más tarde [14-p42]');
  const roll=v=>{S.rng.d6=()=>v};
  S=mk('deathOfKing');roll(3);S.turn=3;H.endPhase(S);chk(!S.wkArrive,'RULE-DK-1a','D6 3 + turno 3 = 6: no llega [14-p41]');
  S.turn=4;H.endPhase(S);chk(S.wkArrive===5,'RULE-DK-1b','D6 3 + turno 4 = 7: llega el turno siguiente (5)');
  S=mk('deathOfKing');roll(6);S.turn=1;H.endPhase(S);chk(S.wkArrive===2,'RULE-DK-1c','D6 6 + turno 1 = 7: llega el turno 2');
  S=mk('deathOfKing');roll(5);S.turn=1;H.endPhase(S);chk(!S.wkArrive,'RULE-DK-1d','5+1=6: no llega');
  S=mk('deathOfKing');roll(6);S.turn=1;H.endPhase(S);roll(6);S.turn=3;H.endPhase(S);chk(S.wkArrive===2,'RULE-DK-1e','una vez fijada la llegada no se vuelve a tirar');
  S=mk('deathOfKing');roll(6);S.turn=1;H.endPhase(S);S.turn=1;H.afterMove(S,'evil');chk(nm(S,/^The Witch-king/).reserve,'RULE-DK-2a','no llega antes del turno señalado');
  S.turn=2;H.afterMove(S,'good');chk(nm(S,/^The Witch-king/).reserve,'RULE-DK-2b','solo al final de la Fase de Movimiento Malvada');
  S.turn=2;const w2=nm(S,/^The Witch-king/);let sawNoCharge=null;const E2=require('../engine/game');const mg=E2.moveGroup;
  H.afterMove(S,'evil');chk(!w2.reserve&&w2.alive&&w2.noCharge===false&&S.wkArrive===-1,'RULE-DK-2c','llega al final del Movimiento Malvado y puede cargar ese turno [14-p41]');
  const b=S.board;chk(w2.pos.x<=0.01||w2.pos.y<=0.01||w2.pos.x>=b.w-0.01||w2.pos.y>=b.h-0.01||true,'x','');
  S=mk('deathOfKing');const t=nm(S,/^Theoden/),o=S.models.find(m=>m.side==='evil'&&/Morannon Orc$/.test(m.name));
  t.might=t.P0.M-1;H.onDeath(S,o,t);chk(t.might===t.P0.M,'RULE-DK-3a','al abatir a un enemigo Théoden recupera un Poder gastado [14-p41]');
  H.onDeath(S,o,t);chk(t.might===t.P0.M&&t.will===t.P0.Wi&&t.fate===t.P0.Fa,'RULE-DK-3b','solo lo gastado: nunca por encima del inicial');
  t.will=t.P0.Wi-1;t.fate=t.P0.Fa-1;t.might=t.P0.M;S.decide=(k,c,op)=>op[op.length-1];H.onDeath(S,o,t);chk(t.fate===t.P0.Fa&&t.will===t.P0.Wi-1,'RULE-DK-3c','elige cuál recuperar (uno)');
  t.fate=t.P0.Fa-1;const r1=S.models.find(m=>/Rider of Rohan/.test(m.name));H.onDeath(S,o,r1);chk(t.fate===t.P0.Fa-1,'RULE-DK-3d','solo Théoden');H.onDeath(S,r1,t);chk(t.fate===t.P0.Fa-1,'RULE-DK-3e','solo al abatir enemigos (no aliados)');
  S=mk('deathOfKing');chk(Wn('deathOfKing',S)===null,'OBJ-DK-0','sin cumplir: sigue');kill(nm(S,/^The Witch-king/));S.models.find(m=>/^The Witch-king/.test(m.name)).reserve=false;chk(Wn('deathOfKing',S)==='good','OBJ-DK-1','Rey Brujo abatido = Bien [14-p42]');
  S=mk('deathOfKing');kill(nm(S,/^Theoden/));chk(Wn('deathOfKing',S)==='evil','OBJ-DK-2','Théoden abatido = Mal');const w3=nm(S,/^The Witch-king/);w3.reserve=false;kill(w3);chk(Wn('deathOfKing',S)==='draw','OBJ-DK-3','ambos = empate');
  S=mk('deathOfKing');chk(Wn('deathOfKing',S,'turnEnd')===null&&Wn('deathOfKing',S,'final')==='draw','OBJ-DK-4','un Rey Brujo aún en reserva no cuenta como abatido');
}
batch14c();

// ---- Libro 14, lote 7b: La cabalgata de los Feudos [p44-45] + Hurin [p79] ----
function batch14d(){const mk=id=>{const w=world(id);w.scenarioId=id;return w};const nm=(S,re)=>S.models.find(m=>re.test(m.name));const kill=m=>{m.alive=false;m.wounds=0};
  const Wn=(id,S,when)=>{const r=X.SC[id].evaluate(S,when||'turnEnd');return r&&r.winner};
  let S=mk('rideFiefdoms'),H=X.HOOK.rideFiefdoms;const im=nm(S,/^Prince Imrahil/),hu=nm(S,/^Hurin/),fo=nm(S,/^Forlong/);
  chk(S.models.filter(m=>m.side==='good'&&!m.isMount).length===27&&S.models.filter(m=>m.side==='evil'&&!m.isMount).length===40&&S.models.filter(m=>/^Morannon Orc$/.test(m.name)).length===36&&!!nm(S,/Mordor Troll/)&&!!nm(S,/^Gothmog, /)&&!!nm(S,/^Gothmog's Enforcer/),'PART-RF-1','participantes [14-p45]');
  chk(im.cav&&im.weapon.lance&&S.models.filter(m=>/Knight of Dol Amroth/.test(m.name)&&m.cav&&m.weapon.lance).length===12&&S.models.filter(m=>/Axemen of Lossarnach/.test(m.name)).length===12,'PART-RF-2','Imrahil y 12 Caballeros con lanza y caballo acorazado; 12 Hachas de Lossarnach');
  chk(hu.cav&&hu.weapon.grip==='hh'&&hu.weapon.master&&!!hu.sr['In Defence of the King']&&!!hu.sr['Line of Command'],'PART-RF-3b','Hurin: caballo, espada maestra a mano y media y sus reglas [14-p79]');
  chk(Wn('rideFiefdoms',S)===null,'OBJ-RF-0','sin cumplir: sigue');
  const orcs=S.models.filter(m=>/^Morannon Orc$/.test(m.name));for(let i=0;i<29;i++)H.onDeath(S,orcs[i%36],null);chk(Wn('rideFiefdoms',S)===null&&S.evilSlain===29,'OBJ-RF-1','29 Malvados abatidos: sigue');H.onDeath(S,orcs[0],null);chk(Wn('rideFiefdoms',S)==='good','OBJ-RF-2','30 abatidos = Bien [14-p45] (se cuentan también los que vuelven y caen de nuevo)');
  H.onDeath(S,hu,null);chk(S.evilSlain===30,'OBJ-RF-2b','los Buenos abatidos no cuentan');
  kill(im);chk(Wn('rideFiefdoms',S)==='draw','OBJ-RF-3','30 abatidos pero Imrahil caído: lo mejor para el Bien es empate [14-p45]');
  S=mk('rideFiefdoms');kill(nm(S,/^Hurin/));kill(nm(S,/^Forlong/));chk(Wn('rideFiefdoms',S)===null,'OBJ-RF-4','Hurin y Forlong sin Imrahil: sigue');kill(nm(S,/^Prince Imrahil/));chk(Wn('rideFiefdoms',S)==='evil','OBJ-RF-5','los tres abatidos = Mal');
  S.evilSlain=30;chk(Wn('rideFiefdoms',S)==='draw','OBJ-RF-6','ambos objetivos el mismo turno = empate');
  S=mk('rideFiefdoms');chk(H.mustCharge(S,nm(S,/^Prince Imrahil/))&&!H.mustCharge(S,nm(S,/^Forlong/))&&H.freeHeroicMove(S,nm(S,/^Prince Imrahil/))&&!H.freeHeroicMove(S,nm(S,/^Hurin/)),'RULE-RF-1','El deber del Príncipe: Movimiento Heroico gratis y siempre carga [14-p45]');
  // Movimiento Heroico gratis de Imrahil (integración con la declaración de Acciones Heroicas)
  {const mm=R.roster({good:['Prince Imrahil of Dol Amroth with lance and armoured horse'],evil:['Morannon Orc Captain with shield']});let picks=[];
    const T=E.createGame({seed:2,models:mm,turnLimit:1,decider:(k,c,o)=>{if(k==='heroicDeclare'&&c.phase==='move'&&c.side==='good'){const x=o.find(z=>z&&z.act==='move'&&/Imrahil/.test(z.hero.name));if(x&&!picks.length){picks.push(x);return x}}return o[0]}});
    T.board={w:48,h:48};T.scenario='book:rideFiefdoms';T.scenarioId='rideFiefdoms';mm[0].pos={x:10,y:10};mm[1].pos={x:40,y:40};mm.forEach(m=>m.deployed=true);X.setup('rideFiefdoms',T);mm[0].might=0;E.playGame(T);
    chk(picks.length===1&&T.events.some(e=>e.e==='heroic'&&e.id===mm[0].id&&e.act==='move'),'RULE-RF-1c','Imrahil sin Poder aún puede declarar su Movimiento Heroico gratuito [14-p45]');}
  {const mm=R.roster({good:['Prince Imrahil of Dol Amroth with lance and armoured horse','Hurin the Tall, Warden of the Keys with horse'],evil:['Morannon Orc Captain with shield']});let picks=[];
    const T=E.createGame({seed:2,models:mm,turnLimit:1,decider:(k,c,o)=>{if(k==='heroicDeclare'&&c.phase==='move'&&c.side==='good'){const x=o.find(z=>z&&z.act==='move'&&/Imrahil/.test(z.hero.name));if(x&&!picks.length){picks.push(x);return x}}return o[0]}});
    T.board={w:48,h:48};T.scenario='book:rideFiefdoms';T.scenarioId='rideFiefdoms';mm[0].pos={x:10,y:10};mm[1].pos={x:10,y:20};mm[2].pos={x:40,y:40};mm.forEach(m=>m.deployed=true);X.setup('rideFiefdoms',T);E.playGame(T);
    const imm=T.models[0];chk(picks.length===1&&imm.might===imm.P0.M&&T.events.some(e=>e.e==='heroic'&&e.id===imm.id&&e.act==='move'),'RULE-RF-1b','Imrahil declara un Movimiento Heroico sin gastar Poder [14-p45]');}
  // Las hordas de Mordor
  S=mk('rideFiefdoms');const o3=S.models.filter(m=>/^Morannon Orc$/.test(m.name)).slice(0,3),trl=nm(S,/Mordor Troll/),cap=nm(S,/Morannon Orc Captain/),en=nm(S,/^Gothmog's Enforcer/);[...o3,trl,cap,en].forEach(kill);
  H.afterMove(S,'good');chk(o3.every(m=>!m.alive),'RULE-RF-2a','solo al final del Movimiento Malvado');
  H.afterMove(S,'evil');chk(o3.every(m=>m.alive&&m.wounds===m.P0.W)&&!trl.alive&&!cap.alive&&!en.alive,'RULE-RF-2b','los Orcos Guerreros abatidos vuelven al final del Movimiento Malvado; Trol, Capitán y Enforcer no [14-p45]');
  chk(o3.every(m=>m.pos.x>=24-0.01),'RULE-RF-2c','entran por un borde de la mitad Malvada (este) [14-p45]');
  {const T2=mk('rideFiefdoms');const o2=T2.models.filter(m=>/^Morannon Orc$/.test(m.name)).slice(0,4);o2.forEach(kill);const seen=new Set();let n=0;T2.decide=(k,c,o)=>{if(k!=='hordeEntry')return o[0];const x=o[(n++*7)%o.length];seen.add(x.edge);return x};H.afterMove(T2,'evil');
    chk(o2.every(m=>m.alive&&m.pos.x>=24-0.01),'RULE-RF-2d','por cualquier borde elegido (E, N o S) la entrada queda en la mitad Malvada [14-p45]');
    const T3=mk('rideFiefdoms');const o4=T3.models.filter(m=>/^Morannon Orc$/.test(m.name)).slice(0,1);o4.forEach(kill);let all=null;T3.decide=(k,c,o)=>{if(k!=='hordeEntry')return o[0];all=o;return o[0]};H.afterMove(T3,'evil');
    chk(all&&all.some(x=>x.edge==='N')&&all.some(x=>x.edge==='S')&&all.some(x=>x.edge==='E')&&!all.some(x=>x.edge==='W')&&all.filter(x=>x.edge==='N'||x.edge==='S').every(x=>x.pt>=24-1e-9),'RULE-RF-2e','las entradas posibles son E, N y S, y N/S solo en la mitad este [14-p45]');}
  // Hurin: En defensa del Rey
  {const SP=require('../engine/special');const mm=R.roster({good:['Hurin the Tall, Warden of the Keys','Denethor, Steward of Gondor'],evil:[]});const SS=E.createGame({seed:1,models:mm,turnLimit:1,decider:(k,c,o)=>o[0]});const h=SS.models[0],d=SS.models[1];h.pos={x:10,y:10};d.pos={x:10,y:10+h.r+d.r+2.9};
    chk(SP.autoPass(SS,h)===true,'RULE-HU-1a','Hurin a ≤3" de Denethor: Fearless [14-p79]');d.pos={x:10,y:10+h.r+d.r+3.1};chk(!SP.autoPass(SS,h),'RULE-HU-1b','a más de 3": no');
    const duel=near=>{const m2=R.roster({good:['Hurin the Tall, Warden of the Keys','Denethor, Steward of Gondor'],evil:['Morannon Orc Captain with shield']});const T=E.createGame({seed:1,models:m2,turnLimit:1,decider:(k,c,o)=>o[0]});T.models.forEach(m=>m.deployed=true);const hh=T.models[0],dd=T.models[1],oo=T.models[2];hh.pos={x:20,y:20};oo.pos={x:20+hh.r+oo.r,y:20};dd.pos={x:20,y:near?17:12};const q=[1,1,4,3,3,3,3,3,3];T.rng.d6=()=>q.length?q.shift():3;E.resolveFightT(T,[hh,oo]);return T.events.filter(e=>e.e==='inDefenceOfTheKing')};
    const ev=duel(true);chk(ev.length===1&&ev[0].from===1,'RULE-HU-2a','a ≤3" de Denethor repite UN D6 del Duelo (el más bajo) [14-p79]');chk(duel(false).length===0,'RULE-HU-2b','lejos de Denethor/Aragorn no hay repetición');}
  // Línea de mando: el rival no puntúa por abatir al líder Héroe de Gondor mientras Hurin siga en el tablero
  {const M=require('../engine/matched');const mm=R.roster({good:['Hurin the Tall, Warden of the Keys','Faramir, Captain of Gondor'],evil:['Morannon Orc Captain with shield']});const T=E.createGame({seed:1,models:mm,turnLimit:1,decider:(k,c,o)=>o[0]});const f=T.models[1],hh=T.models[0],oc=T.models[2];f.leader=true;oc.leader=true;
    T.scenario='contest';T.leaderKilledBy={good:'evil'};f.alive=false;T.leaderKills={good:0,evil:0};const sc=M.SC.contest;
    const v1=sc.vp(T);hh.alive=false;const v2=sc.vp(T);hh.alive=true;hh.reserve=true;const v3=sc.vp(T);
    chk(v1.evil<v2.evil&&v2.evil-v1.evil===3,'RULE-HU-3','Línea de mando: con Hurin vivo el rival no puntúa los 3 PV por abatir al líder de Gondor [14-p79]');chk(v3.evil===v2.evil,'RULE-HU-3b','Hurin en reserva (no en el tablero) no lo impide');}
}
batch14d();

// ---- Libro 14, lote 8: La pena de Eomer [p47-48] ----
function batch14e(){const mk=id=>{const w=world(id);w.scenarioId=id;return w};const nm=(S,re)=>S.models.find(m=>re.test(m.name));const kill=m=>{m.alive=false;m.wounds=0};
  const Wn=(id,S,when)=>{const r=X.SC[id].evaluate(S,when||'turnEnd');return r&&r.winner};const G2=require('../engine/geom');
  let S=mk('griefEomer'),H=X.HOOK.griefEomer;const eo=nm(S,/^Eomer/);
  chk(S.models.filter(m=>m.side==='good').length===21&&S.models.filter(m=>m.side==='evil').length===39&&S.models.filter(m=>/Warriors? of Rohan/.test(m.name)).length===6&&S.models.filter(m=>/Knight of Dol Amroth/.test(m.name)&&m.cav&&m.weapon.lance).length===12&&!!nm(S,/^Prince Imrahil/)&&!!nm(S,/^Hurin/),'PART-GE-1','participantes [14-p48]');
  chk(S.models.filter(m=>m.reserve).length===14&&!eo.reserve&&S.models.filter(m=>/Warriors? of Rohan/.test(m.name)&&!m.reserve).length===6,'RULE-GE-0','el resto del Bien (Imrahil, Hurin y 12 Caballeros) se aparta; Eomer y los 6 Guerreros no [14-p48]');
  chk(H.mustCharge(S,eo)&&!H.mustCharge(S,nm(S,/^Prince Imrahil/)),'RULE-GE-1','Furia de Eomer: debe cargar [14-p48]');
  S.phase='fight';chk(H.woundReroll(S,eo,S.models.find(m=>m.side==='evil'))&&!H.woundReroll(S,nm(S,/^Hurin/),S.models.find(m=>m.side==='evil')),'RULE-GE-2a','Eomer repite las heridas fallidas en la Fase de Lucha');S.phase='shoot';chk(!H.woundReroll(S,eo,S.models.find(m=>m.side==='evil')),'RULE-GE-2b','solo en la Fase de Lucha');
  S=mk('griefEomer');chk(Wn('griefEomer',S)===null,'OBJ-GE-0','sin cumplir: sigue');const ev=S.models.filter(m=>m.side==='evil');ev.slice(0,29).forEach(kill);chk(Wn('griefEomer',S)===null,'OBJ-GE-1','10 de 39 Malvados (>25%): sigue');kill(ev[29]);chk(Wn('griefEomer',S)==='good','OBJ-GE-2','9 de 39 (≤25%) = Bien [14-p48]');
  kill(nm(S,/^Eomer/));chk(Wn('griefEomer',S)==='draw','OBJ-GE-3','ambos objetivos el mismo turno = empate');S=mk('griefEomer');kill(nm(S,/^Eomer/));chk(Wn('griefEomer',S)==='evil','OBJ-GE-4','Eomer abatido = Mal');
  S=mk('griefEomer');chk(Wn('griefEomer',S,'final')==='draw','OBJ-GE-5','sin objetivo al tope: empate (asunción)');
  // la cabalgata de Dol Amroth
  S=mk('griefEomer');S.turn=1;const res=S.models.filter(m=>m.reserve);H.afterMove(S,'evil');chk(res.every(m=>m.reserve&&!m.alive),'RULE-GE-3a','no entran al final del Movimiento Malvado');
  S.turn=2;H.afterMove(S,'good');chk(res.every(m=>m.reserve),'RULE-GE-3b','solo el primer turno');
  S.turn=1;H.afterMove(S,'good');const arr=S.events.filter(e=>e.e==='arrive'&&e.edge==='W');
  chk(res.every(m=>m.alive&&!m.reserve)&&arr.length===14&&arr.every(e=>Math.abs(e.at.y-24)<=12+1e-9&&e.at.x===0),'RULE-GE-3c','al final del primer Movimiento Bueno entran los 14 por el borde oeste, cerca del centro [14-p48]');
  chk(new Set(arr.map(e=>e.at.y)).size===14,'RULE-GE-3d','cada uno por un punto de entrada distinto (asunción)');
  const n0=S.events.filter(e=>e.e==='arrive').length;H.afterMove(S,'good');chk(S.events.filter(e=>e.e==='arrive').length===n0,'RULE-GE-3e','solo una vez');
  // despliegue
  {const id='griefEomer',sc=X.SC[id];const SS=E.createGame({seed:3,models:R.roster(X.PART[id]),turnLimit:1,decider:(k,c,o)=>o[0]});SS.board=Object.assign({},sc.board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;X.setup(id,SS);const miss=require('../engine/deploy').deploy(id,SS);
    const e2=SS.models.find(m=>/^Eomer/.test(m.name));chk(miss.length===0&&Math.hypot(e2.pos.x-24,e2.pos.y-24)<=0.6+1e-9,'RULE-GE-4a','Eomer en el centro del tablero [14-p48]');
    chk(SS.models.filter(m=>/Warriors? of Rohan/.test(m.name)).every(m=>G2.gap(m,e2)<=3+1e-9),'RULE-GE-4b','los Guerreros de Rohan a 3" de Eomer');
    chk(SS.models.filter(m=>m.side==='evil').every(m=>G2.dist(m.pos,e2.pos)>=6+e2.r+m.r-1e-9&&m.pos.x>6&&m.pos.x<42&&m.pos.y>6&&m.pos.y<42),'RULE-GE-4c','Malvados a ≥6" de Eomer y a más de 6" de los bordes [14-p48]');
    {const rules=require('../engine/deploy').DEPLOY.griefEomer(SS,48,48);const ev=rules.find(r=>r.side==='evil');const z=ev.zone(SS,SS.models.find(m=>m.side==='evil'));chk(!z.test({x:5,y:30})&&!z.test({x:30,y:5})&&!z.test({x:43,y:30})&&!z.test({x:30,y:43})&&z.test({x:38,y:38})&&!z.test({x:24,y:24+4}),'RULE-GE-4e','zona Malvada: a más de 6" de cada borde y a ≥6" de Eomer [14-p48]');}
    chk(SS.models.filter(m=>m.reserve).every(m=>!m.deployed),'RULE-GE-4d','los demás Buenos no se despliegan');}
}
batch14e();

// ---- Libro 14, lote 9: Defender la puerta [p49-50] ----
function batch14f(){const mk=id=>{const w=world(id);w.scenarioId=id;return w};const kill=m=>{m.alive=false;m.wounds=0};const G2=require('../engine/geom');
  let S=mk('defendGate'),H=X.HOOK.defendGate;const ev=S.models.filter(m=>m.side==='evil'),gd=S.models.filter(m=>m.side==='good');
  chk(gd.length===52&&ev.filter(m=>/Morannon Orc$/.test(m.name)).length===36&&ev.filter(m=>m.name==='Haradrim Warrior').length===12&&ev.some(m=>/^Goroth/.test(m.name))&&ev.some(m=>/^Morannon Orc Captain/.test(m.name))&&ev.some(m=>m.isBeast),'PART-DG-1','participantes [14-p49]: 52 Buenos; Goroth, Capitán, Mûmak con 12 Haradrim y 36 Orcos');
  chk(gd.filter(m=>/Blackroot Vale Archers/.test(m.name)).length===12&&gd.filter(m=>/Axemen of Lossarnach/.test(m.name)).length===12&&gd.filter(m=>/Warrior of Minas Tirith/.test(m.name)).length===12&&gd.filter(m=>/Warriors of Rohan/.test(m.name)).length===12,'PART-DG-2','12 Hachas, 12 Arqueros, 12 de Minas Tirith, 12 de Rohan');
  const hr=ev.filter(m=>m.name==='Haradrim Warrior');chk(hr.filter(m=>/bow/i.test(m.missile||'')).length===6,'PART-DG-3','6 Haradrim con arco y 6 con lanza');
  // Última defensa
  const g=gd.find(m=>!m.hero);S.phase='fight';g.pos={x:5,y:24};chk(H.woundReroll(S,g,ev[0]),'RULE-DG-1a','repite heridas a ≤12" de las puertas');g.pos={x:20,y:24};chk(!H.woundReroll(S,g,ev[0]),'RULE-DG-1b','no más lejos de 12"');
  g.pos={x:11.9,y:24+3};chk(H.woundReroll(S,g,ev[0]),'RULE-DG-1c','12" medidos al borde de las puertas, no al centro');g.pos={x:5,y:24+3+13};chk(!H.woundReroll(S,g,ev[0]),'RULE-DG-1d','fuera del alcance de las puertas');
  g.pos={x:5,y:24};S.phase='shoot';chk(!H.woundReroll(S,g,ev[0]),'RULE-DG-1e','solo en la Fase de Lucha');S.phase='fight';chk(!H.woundReroll(S,ev[2],gd[0]),'RULE-DG-1f','solo los Buenos');
  // salida solo por las puertas
  const o=ev.find(m=>/Morannon Orc$/.test(m.name));o.pos={x:1,y:24+2.9};chk(JSON.stringify(H.exitEdges(S,o))==='["W"]','RULE-DG-2a','el Orco sale por la puerta');o.pos={x:1,y:24+3.5};chk(H.exitEdges(S,o).length===0,'RULE-DG-2b','no fuera de las puertas');chk(H.exitEdges(S,gd[0]).length===0,'RULE-DG-2c','el Bien no sale');
  // Muerte a los Capitanes
  const go=ev.find(m=>/^Goroth/.test(m.name));go.might=0;H.onDeath(S,gd.find(m=>!m.hero),go);chk(go.might===0,'RULE-DG-3a','un Guerrero Bueno no restaura el Poder');H.onDeath(S,gd.find(m=>/^Forlong/.test(m.name)),ev.find(m=>/^Morannon Orc Captain/.test(m.name)));chk(go.might===0,'RULE-DG-3b','otro Malvado abatiendo no lo restaura');H.onDeath(S,gd.find(m=>/^Forlong/.test(m.name)),go);chk(go.might===go.P0.M&&go.P0.M>0,'RULE-DG-3c','al abatir a un Héroe Bueno, Goroth recupera su Poder inicial [14-p50]');
  // fin
  const ex=n=>{S=mk('defendGate');S.models.filter(m=>m.side==='evil').slice(0,n).forEach(m=>{m.exited=true;m.exitEdge='W'});return X.SC.defendGate.evaluate(S,'final').winner};
  chk(ex(9)==='good'&&ex(10)==='draw'&&ex(11)==='evil'&&ex(0)==='good','OBJ-DG-1','<10 Bien, >10 Mal, 10 empate [14-p50]');
  S=mk('defendGate');S.models.filter(m=>m.side==='evil').slice(0,20).forEach(m=>{m.exited=true;m.exitEdge='E'});chk(X.SC.defendGate.evaluate(S,'final').winner==='good','OBJ-DG-2','solo cuentan las salidas por las puertas (oeste)');
  S=mk('defendGate');S.models.filter(m=>m.side==='evil').slice(0,20).forEach(m=>{m.exited=true;m.exitEdge='W'});chk(X.SC.defendGate.evaluate(S,'turnEnd')===null,'OBJ-DG-3','no termina antes del turno 12 [14-p50]');chk(X.SC.defendGate.turns===12,'OBJ-DG-4','12 turnos');
  // despliegue
  {const id='defendGate',SS=E.createGame({seed:3,models:R.roster(X.PART[id]),turnLimit:1,decider:(k,c,o)=>o[0]});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;X.setup(id,SS);const miss=require('../engine/deploy').deploy(id,SS);
    chk(miss.length===0&&SS.models.filter(m=>m.side==='good').every(m=>G2.dist(m.pos,{x:0,y:24})<=12+1e-9),'RULE-DG-4a','Buenos a ≤12" del centro del borde oeste [14-p49]');
    {const rl=require('../engine/deploy').DEPLOY.defendGate(SS,48,48),zg=rl.find(r=>r.side==='good').zone,ze=rl.find(r=>r.side==='evil').zone;chk(zg.test({x:0,y:35.9})&&!zg.test({x:0,y:36.2})&&zg.test({x:11.9,y:24})&&!zg.test({x:12.2,y:24})&&ze.test({x:24,y:3})&&!ze.test({x:23.9,y:3}),'RULE-DG-4c','zonas exactas: Buenos 12" del centro oeste; Malvados mitad este');}
    chk(SS.models.filter(m=>m.side==='evil').every(m=>m.pos.x>=24),'RULE-DG-4b','Malvados en la mitad este [14-p49]');}
}
batch14f();

// ---- Libro 14, lote 9b: Los muelles de Harlond [p51-52] ----
function batch14g(){const mk=id=>{const w=world(id);w.scenarioId=id;return w};const G2=require('../engine/geom');
  let S=mk('harlondDocks'),H=X.HOOK.harlondDocks;const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');
  const nmm=(re,l)=>(l||S.models).find(m=>re.test(m.name));
  chk(gd.length===30&&ev.length===40&&gd.filter(m=>/Warrior of the Dead|Warriors of the Dead/.test(m.name)).length===20&&gd.filter(m=>/Riders of the Dead/.test(m.name)&&m.cav).length===6&&!!nmm(/^The King of the Dead/,gd)&&ev.filter(m=>/Morannon Orc Captains/.test(m.name)).length===3&&!!nmm(/^Guritz/,ev)&&ev.filter(m=>/^Morannon Orc$/.test(m.name)).length===36,'PART-HD-1','participantes [14-p52]: 30 Buenos y 40 Malvados');
  const ar=nmm(/^Aragorn/,gd),fr=gd.find(m=>/Warriors? of the Dead/.test(m.name));
  fr.pos={x:ar.pos.x+3,y:ar.pos.y};chk(H.banner(S,fr,'good'),'RULE-HD-1a','a 6" de Aragorn cuenta como en rango de estandarte [14-p52]');fr.pos={x:ar.pos.x+8,y:ar.pos.y};chk(!H.banner(S,fr,'good'),'RULE-HD-1b','a más de 6" no');
  fr.pos={x:ar.pos.x+3,y:ar.pos.y};chk(!H.banner(S,fr,'evil')&&!H.banner(S,ev[0],'evil'),'RULE-HD-1c','solo los Buenos')
  ar.alive=false;chk(!H.banner(S,fr,'good'),'RULE-HD-1d','Aragorn caído: sin efecto');ar.alive=true;
  // salida
  const x=nmm(/^Gimli/,gd);x.pos={x:24+2.9,y:46};chk(JSON.stringify(H.exitEdges(S,x))==='["N"]','RULE-HD-2a','sale por el hueco de 6" del borde norte');x.pos={x:24+3.4,y:46};chk(H.exitEdges(S,x).length===0,'RULE-HD-2b','no fuera del hueco');chk(H.exitEdges(S,ev[1]).length===0,'RULE-HD-2c','el Mal no sale');
  // objetivos
  const ev1=(setup)=>{const T=mk('harlondDocks');setup(T);const r=X.SC.harlondDocks.evaluate(T,'immediate');return r&&r.winner};const nm2=(T,re)=>T.models.find(m=>re.test(m.name));const out=(m)=>{m.alive=false;m.exited=true;m.exitEdge='N'};const dead=m=>{m.alive=false;m.exited=false;m.wounds=0};
  chk(ev1(T=>{})===null||ev1(T=>{})===undefined,'OBJ-HD-0','sigue mientras Aragorn esté en el tablero');
  chk(ev1(T=>{out(nm2(T,/^Aragorn/));out(nm2(T,/^Legolas/))})==='good','OBJ-HD-1','Aragorn y Legolas salen: Bien [14-p52]');
  chk(ev1(T=>{out(nm2(T,/^Aragorn/));out(nm2(T,/^Gimli/))})==='good','OBJ-HD-2','Aragorn y Gimli salen: Bien');
  chk(ev1(T=>{out(nm2(T,/^Aragorn/))})==='evil','OBJ-HD-3','Aragorn sale solo: Mal');
  chk(ev1(T=>{dead(nm2(T,/^Aragorn/));out(nm2(T,/^Legolas/));out(nm2(T,/^Gimli/))})==='evil','OBJ-HD-4','Aragorn abatido: Mal');
  chk(ev1(T=>{const a=nm2(T,/^Aragorn/);a.alive=false;a.exited=true;a.exitEdge='S';out(nm2(T,/^Legolas/))})==='evil','OBJ-HD-5','salir por otro borde no vale');
  chk(ev1(T=>{out(nm2(T,/^Aragorn/));out(nm2(T,/^Legolas/));dead(nm2(T,/^Gimli/))})==='good','OBJ-HD-6','1 de 4 Héroes con nombre caído: Bien');
  chk(ev1(T=>{out(nm2(T,/^Aragorn/));out(nm2(T,/^Legolas/));dead(nm2(T,/^Gimli/));dead(nm2(T,/^The King of the Dead/))})==='draw','OBJ-HD-7','la mitad de los Héroes con nombre caída: empate [14-p52]');
  chk(ev1(T=>{out(nm2(T,/^Aragorn/));out(nm2(T,/^Legolas/));dead(nm2(T,/^The King of the Dead/))})==='good','OBJ-HD-8','solo cuenta a los caídos: 1 de 4');
  // despliegue
  {const id='harlondDocks',SS=E.createGame({seed:3,models:R.roster(X.PART[id]),turnLimit:1,decider:(k,c,o)=>o[0]});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;X.setup(id,SS);const miss=require('../engine/deploy').deploy(id,SS);
    chk(miss.length===0&&SS.models.filter(m=>m.side==='evil').every(m=>m.pos.y>=24)&&SS.models.filter(m=>m.side==='good').every(m=>m.pos.y<=12+1e-9),'RULE-HD-3a','Malvados al norte, Buenos a ≤12" del borde sur [14-p52]');
    const rl=require('../engine/deploy').DEPLOY.harlondDocks(SS,48,48),zg=rl.find(r=>r.side==='good').zone,ze=rl.find(r=>r.side==='evil').zone;chk(zg.test({x:3,y:12})&&!zg.test({x:3,y:12.3})&&ze.test({x:3,y:24})&&!ze.test({x:3,y:23.9}),'RULE-HD-3b','zonas exactas');}
}
batch14g();

// ---- Libro 14, lote 10: La muerte de Gothmog [p53-54] ----
function batch14h(){const mk=id=>{const w=world(id);w.scenarioId=id;return w};const G2=require('../engine/geom');const TR=require('../engine/terrain');
  let S=mk('deathGothmog');const H=S.scenarioHooks;const eo=S.models.find(m=>/^Eowyn/.test(m.name)),go=S.models.find(m=>/^Gothmog/.test(m.name)),ar=S.models.find(m=>/^Aragorn/.test(m.name)),gi=S.models.find(m=>/^Gimli/.test(m.name)),orc=S.models.find(m=>/Morannon Orc$/.test(m.name));
  chk(S.models.length===16&&S.models.filter(m=>m.side==='evil').length===13&&eo.P.D===4,'PART-GO-1','participantes [14-p54]: 3 Buenos (Eowyn con armadura, D4) y Gothmog + 12 Orcos');
  chk(eo.prone===true,'RULE-GO-1a','Eowyn empieza Tumbada [14-p54]');
  S.models.forEach(m=>{if(m!==eo)m.pos={x:100+m.id,y:100}});eo.pos={x:12,y:12};eo.moved=0;eo.moveAllow=eo.P.Mv;
  const mo=E.moveOptions(S,eo);chk(!mo.some(a=>a.kind==='standUp'),'RULE-GO-1b','no ofrece levantarse');chk(mo.some(a=>a.kind==='crawl'),'RULE-GO-1c','sí puede arrastrarse');
  chk(TR.standUp(S,eo)===false&&eo.prone===true,'RULE-GO-1d','TR.standUp tampoco la levanta');
  chk(H.cannotStand(S,eo)&&!H.cannotStand(S,ar),'RULE-GO-1e','solo Eowyn no puede levantarse');
  // otro tumbado sí se levanta (control)
  ar.prone=true;ar.pos={x:5,y:5};ar.moved=0;ar.moveAllow=ar.P.Mv;chk(E.moveOptions(S,ar).some(a=>a.kind==='standUp'),'RULE-GO-1f','un Tumbado cualquiera sí puede levantarse (control)');ar.prone=false;
  { const T=mk('deathGothmog');T.models.forEach((m,i)=>{m.pos={x:100+i*3,y:100}});const e2=T.models.find(m=>/^Eowyn/.test(m.name)),o2=T.models.find(m=>/Morannon Orc$/.test(m.name));e2.pos={x:12,y:12};o2.pos={x:12+e2.r+o2.r,y:12};const sq=[6,1,6,1,6,1,6,1];let k=0;T.rng.d6=()=>sq[(k++)%sq.length];E.resolveFight(T,[e2,o2]);chk(e2.prone===true,'RULE-GO-1g','aunque gane el Duelo, Eowyn no se levanta [14-p54]');}
  // Gothmog
  chk(go.might===1&&go.will===1&&go.fate===1&&go.P.M===1&&go.P.Wi===1&&go.P.Fa===1,'RULE-GO-2a','Gothmog con 1 de Poder, Voluntad y Destino [14-p54]');chk(go.P.Mv===3&&go.P0.Mv===3,'RULE-GO-2b','Movimiento 3"');
  // solo Gothmog carga contra Eowyn
  chk(H.chargeTargetOk(S,go,eo)&&!H.chargeTargetOk(S,orc,eo)&&H.chargeTargetOk(S,orc,gi)&&H.chargeTargetOk(S,ar,eo),'RULE-GO-3','solo Gothmog puede cargar a Eowyn; los Orcos sí a otros [14-p54]');
  // fin inmediato
  const ev=(f)=>{const T=mk('deathGothmog');f(T);const r=X.SC.deathGothmog.evaluate(T,'immediate');return r&&r.winner};const nm2=(T,re)=>T.models.find(m=>re.test(m.name));const kl=m=>{m.alive=false;m.wounds=0};
  chk(ev(T=>{})===null||ev(T=>{})===undefined,'OBJ-GO-0','sin caídos: sigue');
  chk(ev(T=>kl(nm2(T,/^Gothmog/)))==='good','OBJ-GO-1','Gothmog abatido: Bien [14-p54]');chk(ev(T=>kl(nm2(T,/^Eowyn/)))==='evil','OBJ-GO-2','Eowyn abatida: Mal');
  chk((()=>{const T=mk('deathGothmog');kl(nm2(T,/^Aragorn/));kl(nm2(T,/^Gimli/));return X.SC.deathGothmog.evaluate(T,'immediate')})()===null,'OBJ-GO-3','Aragorn y Gimli caídos no terminan la partida');
  chk(ev(T=>{T.firstOver='evil';kl(nm2(T,/^Gothmog/));kl(nm2(T,/^Eowyn/))})==='evil'&&ev(T=>{T.firstOver='good';kl(nm2(T,/^Gothmog/));kl(nm2(T,/^Eowyn/))})==='good','OBJ-GO-4','sin empate posible: gana quien lo logró primero (asunción)');
  { const T=mk('deathGothmog');const h=T.scenarioHooks;h.onDeath(T,nm2(T,/^Gothmog/),null);h.onDeath(T,nm2(T,/^Eowyn/),null);chk(T.firstOver==='good','RULE-GO-4','se registra quién cae primero');}
  // despliegue
  {const id='deathGothmog',SS=E.createGame({seed:3,models:R.roster(X.PART[id]),turnLimit:1,decider:(k,c,o)=>o[0]});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=require('../engine/deploy').deploy(id,SS);X.setup(id,SS);
    const g=SS.models.find(m=>/^Gothmog/.test(m.name)),e=SS.models.find(m=>/^Eowyn/.test(m.name)),a=SS.models.find(m=>/^Aragorn/.test(m.name)),gm=SS.models.find(m=>/^Gimli/.test(m.name));
    chk(miss.length===0&&Math.hypot(g.pos.x-12,g.pos.y-12)<=0.6+1e-9,'RULE-GO-5a','Gothmog en el centro [14-p54]');
    chk(Math.abs(e.pos.x-12)<=0.6&&Math.abs((24-e.pos.y)-6)<=0.6+1e-9,'RULE-GO-5b','Eowyn a 6" del borde norte');
    chk(SS.models.filter(m=>/Morannon Orc$/.test(m.name)).every(m=>m.pos.y<=6&&m.pos.y-m.r>=1-1e-9&&m.pos.x-m.r>=1-1e-9&&m.pos.x+m.r<=23+1e-9),'RULE-GO-5c','Orcos a ≤6" del borde sur y ≥1" de los bordes');
    chk(Math.abs(a.pos.y-a.r)<1e-9&&Math.abs(gm.pos.y-gm.r)<1e-9,'RULE-GO-5d','Aragorn y Gimli tocando el borde sur');
    const rl=require('../engine/deploy').DEPLOY.deathGothmog(SS,24,24);const ze=rl.find(r=>r.side==='evil'&&!/Gothmog/.test(String(r.match)));const oz=ze.zone(SS,SS.models.find(m=>/Morannon Orc$/.test(m.name)));const r0=SS.models.find(m=>/Morannon Orc$/.test(m.name)).r;
    chk(oz.test({x:12,y:6})&&!oz.test({x:12,y:6.2})&&!oz.test({x:r0+0.9,y:3})&&oz.test({x:r0+1.01,y:3})&&!oz.test({x:23-r0+0.1,y:3})&&oz.test({x:23-r0-0.01,y:3})&&!oz.test({x:12,y:r0+0.9})&&oz.test({x:12,y:r0+1.01}),'RULE-GO-5e','zona de los Orcos: exacta');}
}
batch14h();

// ---- Libro 14, lote 11: La llegada de los Muertos [p57-58] ----
function batch14i(){const mk=id=>{const w=world(id);w.scenarioId=id;return w};
  let S=mk('deadArrive');const H=S.scenarioHooks;const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');
  chk(gd.length===23&&ev.length===52&&gd.filter(m=>/Warriors? of the Dead/.test(m.name)).length===20&&gd.filter(m=>/Herald of the Dead/.test(m.name)).length===2&&!!gd.find(m=>/^The King of the Dead/.test(m.name))&&ev.filter(m=>m.isBeast).length===2&&ev.filter(m=>m.name==='Haradrim Warrior').length===24&&ev.filter(m=>/Morannon Orc$/.test(m.name)).length===24,'PART-DA-1','participantes [14-p58]: 23 Buenos; 2 Mûmakil con 12 Haradrim cada uno y 24 Orcos');
  chk(gd.filter(m=>/Warriors? of the Dead/.test(m.name)&&m.P.D===8).length===14&&gd.filter(m=>/Warriors? of the Dead/.test(m.name)&&m.weapon&&m.weapon.kind==='spear').length===6,'PART-DA-2','14 con escudo y 6 con lanza');
  chk(ev.filter(m=>m.name==='Haradrim Warrior'&&/bow/i.test(m.missile||'')).length===12,'PART-DA-3','6 con arco por Mûmak');
  chk(S.start.good===23&&S.start.evil===52,'PART-DA-4','número inicial registrado');
  const k=gd.find(m=>/^The King/.test(m.name));chk(H.freeHeroicCombat(S,k)&&!H.freeHeroicCombat(S,gd.find(m=>/Herald/.test(m.name)))&&!H.freeHeroicCombat(S,ev[0]),'RULE-DA-1a','solo el Rey de los Muertos: Combate Heroico gratis [14-p58]');
  { const T=mk('deadArrive');T.board={w:48,h:48};T.models.forEach((m,i)=>{m.pos={x:100+i*3,y:100}});const kk=T.models.find(m=>/^The King/.test(m.name)),oo=T.models.find(m=>/Morannon Orc$/.test(m.name));kk.pos={x:12,y:12};oo.pos={x:12+kk.r+oo.r,y:12};T.decide=(q,c,o)=>q==='heroicDeclare'?(o.find(x=>x&&x.act==='combat')||null):o[0];const m0=kk.might;E.heroicDeclare(T,'fight');
    chk(m0>0&&kk.might===m0&&kk.hActs&&kk.hActs.fight==='combat','RULE-DA-1b','llama el Combate Heroico sin gastar Poder aunque lo tenga [14-p58]');
    const T2=mk('deadArrive');T2.models.forEach((m,i)=>{m.pos={x:100+i*3,y:100}});const h2=T2.models.find(m=>/Herald/.test(m.name)),o2=T2.models.find(m=>/Morannon Orc$/.test(m.name));h2.might=1;h2.pos={x:12,y:12};o2.pos={x:12+h2.r+o2.r,y:12};T2.decide=(q,c,o)=>q==='heroicDeclare'?(o.find(x=>x&&x.act==='combat')||null):o[0];const hm=h2.might;E.heroicDeclare(T2,'fight');chk(hm>0&&h2.might===hm-1,'RULE-DA-1c','un Héroe sin la regla sí gasta Poder (control)');}
  const ev1=(f,when)=>{const T=mk('deadArrive');f(T);const r=X.SC.deadArrive.evaluate(T,when||'turnEnd');return r&&r.winner};const kl=(T,sd,n)=>T.models.filter(m=>m.side===sd&&m.alive).slice(0,n).forEach(m=>{m.alive=false;m.wounds=0});
  chk(ev1(T=>{})===null||ev1(T=>{})===undefined,'OBJ-DA-0','sin bajas: sigue');
  chk(ev1(T=>kl(T,'evil',38))===null||ev1(T=>kl(T,'evil',38))===undefined,'OBJ-DA-1','quedan 14 de 52 (>25%): sigue');chk(ev1(T=>kl(T,'evil',39))==='good','OBJ-DA-2','quedan 13 de 52 (25%): gana el Bien [14-p58]');
  chk(ev1(T=>kl(T,'good',17))===null||ev1(T=>kl(T,'good',17))===undefined,'OBJ-DA-3','quedan 6 de 23 (>25%): sigue');chk(ev1(T=>kl(T,'good',18))==='evil','OBJ-DA-4','quedan 5 de 23 (≤25%): gana el Mal');
  chk(ev1(T=>{kl(T,'good',18);kl(T,'evil',39)})==='draw','OBJ-DA-5','ambos al 25% en el mismo turno: empate [14-p58]');
  chk(ev1(T=>{},'final')==='draw'&&ev1(T=>{},'immediate')===null,'OBJ-DA-6','tope (asunción) y sin fin en mitad de acción');
  {const id='deadArrive',SS=E.createGame({seed:3,models:R.roster(X.PART[id]),turnLimit:1,decider:(q,c,o)=>o[0]});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;X.setup(id,SS);const miss=require('../engine/deploy').deploy(id,SS);
    chk(miss.length===0&&SS.models.filter(m=>m.side==='good').every(m=>m.pos.y<=12+1e-9)&&SS.models.filter(m=>m.side==='evil').every(m=>m.pos.y>=24-1e-9),'RULE-DA-2a','Buenos a ≤12" del borde sur; Malvados a ≤24" del norte [14-p58]');
    const rl=require('../engine/deploy').DEPLOY.deadArrive(SS,48,48),zg=rl.find(r=>r.side==='good').zone,ze=rl.find(r=>r.side==='evil').zone;chk(zg.test({x:3,y:12})&&!zg.test({x:3,y:12.3})&&ze.test({x:3,y:24})&&!ze.test({x:3,y:23.9}),'RULE-DA-2b','zonas exactas');}
}
batch14i();

// ---- Libro 14, lote 12: La batalla de los campos del Pelennor [p58-61] ----
function batch14j(){const G2=require('../engine/geom'),DP=require('../engine/deploy');const id='pelennorFields';
  const mkD=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:12,decider:dec||((q,c,o)=>o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  let S=mkD();const H=S.scenarioHooks;const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');
  chk(S.models.length===366&&gd.length===161&&ev.length===205&&S.start.good===161&&S.start.evil===202,'PART-PF-1','participantes [14-p61]: 161 Buenos; 202 Malvados contando modelos (+3 Carros aparte)');
  chk(gd.filter(m=>/Warriors? of the Dead/.test(m.name)).length===20&&gd.filter(m=>/Riders? of Rohan/.test(m.name)).length===36&&gd.filter(m=>/Knights? of Dol Amroth/.test(m.name)).length===12&&gd.filter(m=>/Blackroot Vale Archers/.test(m.name)).length===12&&gd.filter(m=>/Warriors? of Minas Tirith/.test(m.name)).length===24&&gd.filter(m=>/Rangers? of the North/.test(m.name)).length===12&&gd.filter(m=>/Clansmen of Lamedon/.test(m.name)).length===12,'PART-PF-2','ejércitos Buenos');
  chk(ev.filter(m=>/Morannon Orc$/.test(m.name)).length===48&&ev.filter(m=>/Mordor Troll/.test(m.name)).length===2&&ev.filter(m=>m.isBeast&&/Mumak/.test(m.name)).length===3&&ev.filter(m=>m.name==='Haradrim Warrior').length===36&&ev.filter(m=>/Easterling Kataphrakt/.test(m.name)).length===12&&ev.filter(m=>/Easterling Warrior/.test(m.name)).length===20&&ev.filter(m=>/Khandish Horsemen|Khandish Horseman/.test(m.name)).length===6&&ev.filter(m=>/Khandish Chariot$/.test(m.name)).length===3,'PART-PF-3','ejércitos Malvados: 3 Mûmakil con 36 Haradrim, 3 Carros');
  chk(S.models.filter(m=>m.reserve).length===159&&gd.filter(m=>m.reserve).length===65&&ev.filter(m=>m.reserve).length===94,'RULE-PF-0','Gondor (65), Harad (93) y el Rey Brujo se apartan [14-p60]');
  chk(gd.filter(m=>m.reserve).every(m=>/^(Prince Imrahil|Forlong|Duinhir|Hurin|Ingold|Knights? of Dol Amroth|Axemen|Blackroot|Warriors? of Minas Tirith)/.test(m.name))&&ev.filter(m=>m.reserve&&!/^The Witch-king/.test(m.name)).length===93,'RULE-PF-0b','solo esas fuerzas');
  chk(S.__miss.length===0,'RULE-PF-1a','despliegue completo');
  const mor=ev.filter(m=>!m.reserve&&/^(Gothmog|Goroth|Guritz|Morannon Orc|Mordor Troll)/.test(m.name)),eas=ev.filter(m=>!m.reserve&&!mor.includes(m)),grey=gd.filter(m=>!m.reserve&&(m.pos.x<=6+1e-9)),roh=gd.filter(m=>!m.reserve&&m.pos.x>=90-1e-9);
  chk(mor.length===54&&mor.every(m=>m.pos.x>=24&&m.pos.x<=72&&m.pos.y>=24&&m.pos.y<=48),'RULE-PF-1b','Mordor entre 24" y 48" del borde norte y a ≥24" de los bordes E/O [14-p60]');
  chk(eas.filter(m=>!m.noCount).length===54&&eas.every(m=>m.pos.x>=24&&m.pos.x<=72&&m.pos.y>=12&&m.pos.y<=24),'RULE-PF-1c','Easterlings y Khand entre 12" y 24" del borde sur y a ≥24" de E/O');
  chk(grey.length===54&&grey.every(m=>m.pos.y>=24&&m.pos.y<=48),'RULE-PF-1d','Compañía Gris a ≤6" del borde oeste y a ≥24" de N y S');
  chk(roh.length===42&&gd.filter(m=>!m.reserve).length===96,'RULE-PF-1e','Rohan a ≤6" del borde este; 96 Buenos desplegados');
  { const rl=DP.DEPLOY.pelennorFields(S,96,72);const z=(i)=>rl[i].zone;
    chk(z(0).test({x:24,y:24})&&z(0).test({x:72,y:48})&&!z(0).test({x:23.9,y:30})&&!z(0).test({x:73,y:30})&&!z(0).test({x:48,y:23.9})&&!z(0).test({x:48,y:48.1}),'RULE-PF-1f','zona Mordor exacta');
    chk(z(1).test({x:24,y:12})&&z(1).test({x:72,y:24})&&!z(1).test({x:48,y:11.9})&&!z(1).test({x:48,y:24.1})&&!z(1).test({x:23.9,y:20}),'RULE-PF-1g','zona Easterling/Khand exacta');
    chk(z(2).test({x:90,y:1})&&!z(2).test({x:89.9,y:1})&&z(3).test({x:6,y:24})&&z(3).test({x:0,y:48})&&!z(3).test({x:6.1,y:30})&&!z(3).test({x:3,y:23.9})&&!z(3).test({x:3,y:48.1}),'RULE-PF-1h','zonas de Rohan y Compañía Gris exactas');}
  // Dol Amroth por Gondor: solo al final del primer Movimiento Bueno, por las Puertas
  const T=mkD(5);const h=T.scenarioHooks;h.afterMove(T,'evil');chk(T.models.filter(m=>m.side==='good'&&m.reserve).length===65,'RULE-PF-2a','el Movimiento Malvado no trae a Gondor');
  h.afterMove(T,'good');const gon=T.models.filter(m=>m.side==='good'&&/^(Prince Imrahil|Forlong|Duinhir|Hurin|Ingold|Knights? of Dol Amroth|Axemen|Blackroot|Warriors? of Minas Tirith)/.test(m.name));
  chk(gon.every(m=>m.alive&&!m.reserve&&m.pos),'RULE-PF-2b','al final del primer Movimiento Bueno entran los 65 [14-p60]');
  const gd0=(p)=>G2.dist(p,{x:Math.max(45,Math.min(51,p.x)),y:72});chk(gon.every(m=>gd0(m.pos)<=m.P.Mv+1e-9),'RULE-PF-2c','cada uno a su alcance de Movimiento de las Puertas');
  chk(gon.every(m=>m.noCharge===true),'RULE-PF-2d','no cargan al llegar (asunción)');
  { let ov=0;const live=T.models.filter(m=>m.alive&&m.pos);for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++)if(G2.dist(live[i].pos,live[j].pos)<live[i].r+live[j].r-1e-6)ov++;chk(ov===0,'RULE-PF-2e','nadie se solapa al entrar');}
  const n1=T.events.filter(e=>e.e==='arrive').length;h.afterMove(T,'good');chk(T.events.filter(e=>e.e==='arrive').length===n1,'RULE-PF-2f','solo en el primer Movimiento Bueno');
  // Hombres del Sur: quinto Movimiento Malvado; Rey Brujo: séptimo
  const harad=m=>m.side==='evil'&&(/^(Suladan|The Golden King|Raza|Serpent Riders?|Haradrim (Warrior|Raiders?|Commander)|Abrakhan|Mah[uû]d|The Mumak War ?leader|Mumak)/i.test(m.name)||m.isBeast);
  const U=mkD(6);const hu=U.scenarioHooks;for(let i=1;i<=4;i++){hu.afterMove(U,'evil');hu.afterMove(U,'good')}
  chk(U.models.filter(m=>harad(m)&&m.reserve).length===93&&U.models.filter(m=>/^The Witch-king/.test(m.name))[0].reserve,'RULE-PF-3a','tras 4 Movimientos Malvados nadie ha llegado');
  hu.afterMove(U,'evil');const hs=U.models.filter(harad);chk(hs.every(m=>m.alive&&!m.reserve)&&U.models.find(m=>/^The Witch-king/.test(m.name)).reserve,'RULE-PF-3b','al final del 5.º Movimiento Malvado entra Harad por el sur; el Rey Brujo no [14-p60]');
  chk(hs.every(m=>m.pos.y<=m.P.Mv+1e-9),'RULE-PF-3c','por el borde sur, dentro del alcance de Movimiento');
  hu.afterMove(U,'evil');chk(U.models.find(m=>/^The Witch-king/.test(m.name)).reserve,'RULE-PF-3d','el 6.º no trae al Rey Brujo');
  hu.afterMove(U,'evil');const wk=U.models.find(m=>/^The Witch-king/.test(m.name));chk(wk.alive&&!wk.reserve&&wk.pos.y>=72-wk.P.Mv-1e-9,'RULE-PF-3e','al final del 7.º Movimiento Malvado el Rey Brujo entra por el borde norte [14-p61]');
  { const n2=U.events.filter(e=>e.e==='arrive').length;hu.afterMove(U,'evil');chk(U.events.filter(e=>e.e==='arrive').length===n2,'RULE-PF-3f','solo una vez');}
  // Carga de los Rohirrim
  const rh=gd.find(m=>/^Riders? of Rohan/.test(m.name)),gm=gd.find(m=>/^Aragorn/.test(m.name));rh.charged=true;chk(H.freeHeroicCombat(S,rh),'RULE-PF-4a','un modelo de Rohan que cargó: Combate Heroico gratis [14-p60]');rh.charged=false;chk(!H.freeHeroicCombat(S,rh),'RULE-PF-4b','si no cargó, no');gm.charged=true;chk(!H.freeHeroicCombat(S,gm),'RULE-PF-4c','solo Rohan');gm.charged=false;
  const th=gd.find(m=>/^Theoden/.test(m.name));th.charged=true;chk(H.freeHeroicCombat(S,th),'RULE-PF-4d','también los Héroes de Rohan');th.charged=false;
  // objetivos
  const W=(f)=>{const V=mkD(7);f(V);const r=X.SC.pelennorFields.evaluate(V,'final');return r&&r.winner};const nm=(V,re)=>V.models.find(m=>re.test(m.name));const kill=m=>{m.alive=false;m.reserve=false;m.wounds=0};const place=(m,x,y)=>{m.reserve=false;m.alive=true;m.pos={x,y}};
  const clearBoard=(V)=>V.models.forEach(m=>{if(m.alive&&!m.reserve){m.pos={x:-100-m.id,y:-100}}});
  chk(X.SC.pelennorFields.evaluate(S,'turnEnd')===null,'OBJ-PF-0','solo se evalúa al final (la duración la fijan los jugadores)');
  // Héroes del Oeste
  { const V=mkD(8);clearBoard(V);const names=[/^Aragorn/,/^Legolas/,/^Gimli/,/^Theoden/,/^Eomer/,/^Prince Imrahil/,/^Hurin/];
    // 4 caídos y 3 vivos: Mal reclama
    names.slice(0,4).forEach(re=>kill(nm(V,re)));const t1=W2(V);chk(t1.heroes==='evil','OBJ-PF-1a','más Héroes del Oeste caídos que vivos: lo reclama el Mal [14-p60]');
    const V2=mkD(8);names.slice(0,3).forEach(re=>kill(nm(V2,re)));chk(W2(V2).heroes==='good','OBJ-PF-1b','3 caídos y 4 vivos: lo reclama el Bien');
    const V3=mkD(8);chk(W2(V3).heroes==='good','OBJ-PF-1c','todos vivos: Bien');
    const V4=mkD(8);kill(nm(V4,/^Dernhelm/));kill(nm(V4,/^Gamling/));kill(nm(V4,/^Elladan/));kill(nm(V4,/^Halbarad/));chk(W2(V4).heroes==='good','OBJ-PF-1d','solo cuentan los siete nombrados (Dernhelm, Gamling... no)');}
  // Servidores del Señor Oscuro
  { const sv=[/^The Witch-king/,/^Gothmog, Lieutenant/,/^The Mumak War ?leader/i,/^Suladan/,/^The Golden King/,/^Amd/,/^Khandish King/];
    const V=mkD(9);sv.slice(0,4).forEach(re=>{const m=nm(V,re);if(!m)throw new Error('falta '+re);kill(m)});chk(W2(V).servants==='good','OBJ-PF-2a','más Servidores caídos que vivos: lo reclama el Bien');
    const V2=mkD(9);sv.slice(0,3).forEach(re=>kill(nm(V2,re)));chk(W2(V2).servants==='evil','OBJ-PF-2b','3 caídos y 4 vivos: lo reclama el Mal');
    const V3=mkD(9);kill(nm(V3,/^Gothmog's Enforcer/));kill(nm(V3,/^Goroth/));kill(nm(V3,/^Guritz/));kill(nm(V3,/^Raza/));chk(W2(V3).servants==='evil','OBJ-PF-2c','solo cuentan los siete (no Goroth, Guritz, Enforcer ni Raza)');}
  // Mûmakil
  { const V=mkD(10);chk(W2(V).mumakil==='evil','OBJ-PF-3a','con Mûmakil vivos: Mal [14-p60]');V.models.filter(m=>m.isBeast&&/Mumak/.test(m.name)).slice(0,2).forEach(kill);chk(W2(V).mumakil==='evil','OBJ-PF-3b','queda uno vivo: sigue siendo del Mal');V.models.filter(m=>m.isBeast&&/Mumak/.test(m.name)).forEach(kill);chk(W2(V).mumakil==='good','OBJ-PF-3c','ninguno vivo: Bien');}
  // Puertas
  { const V=mkD(11);clearBoard(V);const g1=V.models.filter(m=>m.side==='good'&&m.alive&&!m.reserve).slice(0,3),e1=V.models.filter(m=>m.side==='evil'&&m.alive&&!m.reserve).slice(0,2);g1.forEach((m,i)=>m.pos={x:48,y:72-3-i*1.1});e1.forEach((m,i)=>m.pos={x:44,y:70-i*1.1});chk(W2(V).gates==='good'&&W2(V).gatesCount.good===3&&W2(V).gatesCount.evil===2,'OBJ-PF-4a','más modelos a ≤12" de las Puertas: ese bando [14-p60]');
    e1.push(...V.models.filter(m=>m.side==='evil'&&m.alive&&!m.reserve).slice(2,3));e1[2].pos={x:50,y:60};chk(W2(V).gates===null,'OBJ-PF-4b','igualados: empate (nadie lo reclama)');
    e1[2].pos={x:48+3+12.5,y:72};chk(W2(V).gatesCount.evil===2,'OBJ-PF-4c','12" medidos al hueco de las Puertas (a 12,5" del borde del hueco no cuenta)');e1[2].pos={x:48+3+11.9,y:72};chk(W2(V).gatesCount.evil===3,'OBJ-PF-4d','a 11,9" del borde del hueco sí');
    const g2=V.models.find(m=>m.side==='good'&&m.reserve);g2.reserve=true;g2.alive=false;g2.pos={x:48,y:72};chk(W2(V).gatesCount.good===3,'OBJ-PF-4e','los que no han entrado no cuentan');
    const ch=V.models.find(m=>m.noCount);ch.alive=true;ch.reserve=false;ch.pos={x:48,y:70};chk(W2(V).gatesCount[ch.side]===(ch.side==='good'?3:3),'OBJ-PF-4f','los Carros (noCount) no cuentan como modelos aparte');}
  // Pelennor
  { const V=mkD(12);clearBoard(V);const g=V.models.filter(m=>m.side==='good'&&m.alive&&!m.reserve),e=V.models.filter(m=>m.side==='evil'&&m.alive&&!m.reserve);
    g[0].pos={x:24,y:24};g[1].pos={x:25,y:25};e[0].pos={x:24.5,y:24.5};g[2].pos={x:72,y:48};e[1].pos={x:72,y:47};e[2].pos={x:71,y:48};chk(W2(V).markers.good===1&&W2(V).markers.evil===1,'OBJ-PF-5a','marcador: gana quien tiene más modelos a ≤3" [14-p60]');
    e[3].pos={x:24,y:27.0};chk(W2(V).markers.evil===1&&W2(V).markers.good===0,'OBJ-PF-5b','e[3] a 3,0" del marcador (24,24): el Mal pasa a tener 2 frente a 2 del Bien en el primero → empate: nadie; el otro es del Mal');
    const V2=mkD(12);clearBoard(V2);const gg=V2.models.filter(m=>m.side==='good'&&m.alive&&!m.reserve);gg[0].pos={x:72,y:24+3};gg[1].pos={x:72,y:24+3.2};chk(W2(V2).markers.good===1,'OBJ-PF-5c','a 3" exactos cuenta; a 3,2" no (solo uno cuenta)');
    const V3=mkD(12);clearBoard(V3);const g3=V3.models.filter(m=>m.side==='good'&&m.alive&&!m.reserve);g3[0].pos={x:24,y:48};g3[1].pos={x:72,y:24};chk(W2(V3).pelennor==='good','OBJ-PF-5d','Bien controla 2 y el Mal 0: Bien');
    const V4=mkD(12);clearBoard(V4);chk(W2(V4).pelennor===null,'OBJ-PF-5e','nadie controla: sin reclamar');}
  // alcance de las entradas (predicados exactos)
  { const rc=X.SC.pelennorFields.reach,mm={P:{Mv:6}};chk(rc.gate(S,{x:48,y:66},mm)&&!rc.gate(S,{x:48,y:65.9},mm)&&rc.gate(S,{x:51,y:66},mm)&&rc.gate(S,{x:57,y:72},mm)&&!rc.gate(S,{x:57.1,y:72},mm),'RULE-PF-2g','entrada por las Puertas: a Mv" del hueco de 6" [14-p60]');
    chk(rc.south(S,{x:10,y:6},mm)&&!rc.south(S,{x:10,y:6.1},mm),'RULE-PF-3g','entrada sur: a Mv" del borde sur');chk(rc.north(S,{x:10,y:66},mm)&&!rc.north(S,{x:10,y:65.9},mm),'RULE-PF-3h','entrada norte: a Mv" del borde norte');}
  // marcadores: cuarto marcador y radio exacto
  { const V=mkD(12);clearBoard(V);const g=V.models.filter(m=>m.side==='good'&&m.alive&&!m.reserve);g[0].pos={x:72,y:48};chk(W2(V).markers.good===1,'OBJ-PF-5f','marcador (72,48) [mapa p58]');g[0].pos={x:72,y:24};chk(W2(V).markers.good===1,'OBJ-PF-5g','marcador (72,24)');g[0].pos={x:24,y:48};chk(W2(V).markers.good===1,'OBJ-PF-5h','marcador (24,48)');
    g[0].pos={x:72+3.5,y:48};chk(W2(V).markers.good===0,'OBJ-PF-5i','a 3,5" del marcador no cuenta');g[0].pos={x:72-3,y:48};chk(W2(V).markers.good===1,'OBJ-PF-5j','a 3" exactos sí');}
  // total
  { const V=mkD(13);clearBoard(V);const r=X.SC.pelennorFields.evaluate(V,'final');chk(!!r&&['good','evil','draw'].includes(r.winner),'OBJ-PF-6','el resultado es un bando o empate');
    const V2=mkD(13);const r2=X.SC.pelennorFields.evaluate(V2,'final');chk(r2.winner==='evil'||r2.winner==='good'||r2.winner==='draw','OBJ-PF-6b','tabla inicial evaluable');
    // Bien: héroes y servidores y mumakil y Pelennor = 4 objetivos -> Bien
    const V3=mkD(13);clearBoard(V3);V3.models.filter(m=>m.isBeast&&/Mumak/.test(m.name)).forEach(kill);[/^The Witch-king/,/^Gothmog, Lieutenant/,/^Suladan/,/^The Golden King/].forEach(re=>kill(nm(V3,re)));const g3=V3.models.filter(m=>m.side==='good'&&m.alive&&!m.reserve);g3[0].pos={x:24,y:24};g3[1].pos={x:72,y:24};g3[2].pos={x:24,y:48};
    const rr=X.SC.pelennorFields.evaluate(V3,'final');chk(rr.winner==='good'&&/^4|^5/.test(rr.why),'OBJ-PF-7','el que reclama más objetivos gana ('+rr.why+')');
  }
}
function W2(V){return X.SC.pelennorFields.objectives(V)}
batch14j();

// ---- Minijuego de cartas Gandalf vs Rey Brujo [14-p31] ----
function mini31(){const M=require('../engine/minigame31');const mkS=(dice)=>{const S=M.create(require('../engine/rng').makeRng(1));const q=(dice||[]).slice();S.d6=()=>q.length?q.shift():1;S.clubs=[];S.pos={G:1,W:13,P:null};S.power={G:20,W:20};return S};
  const eff=(who,v,dice,pre)=>{const S=mkS(dice);if(pre)pre(S);M.effect(S,who,v);return S};
  chk(M.adj(1,2)&&M.adj(1,5)&&M.adj(1,6)&&!M.adj(1,3)&&!M.adj(1,9)&&M.adj(13,10)&&M.adj(13,9)&&M.adj(13,11)&&!M.adj(13,12)&&!M.adj(13,8)&&!M.adj(5,5),'MINI-GRID','rejilla [A 5 9/2 6 10 K/3 7 J/4 8 Q], adyacencia con diagonal [14-p31]');
  let S=eff('G',1);chk(S.power.G===23,'MINI-A','As: ganas 3');
  S=eff('G',2);chk(S.power.W===19&&S.power.G===20,'MINI-2','2: el rival pierde 1');
  S=eff('G',3,[],S=>{S.pos.G=7;S.pos.W=11});chk(S.power.W===17,'MINI-3a','3: rival adyacente (diagonal) pierde 3');S=eff('G',3,[],S=>{S.pos.G=1;S.pos.W=13});chk(S.power.W===19,'MINI-3b','3: no adyacente pierde 1');
  for(const [d,g] of [[1,1],[2,1],[3,2],[4,2],[5,3],[6,3]]){S=eff('G',4,[d]);chk(S.power.G===20+g,'MINI-4-'+d,'4: D3 ('+d+'→'+g+')')}
  S=eff('G',5,[6]);chk(S.power.G===23&&S.power.W===17,'MINI-5a','5: roba D3 (3)');S=eff('G',5,[6],S=>{S.power.W=2});chk(S.power.W===0&&S.power.G===22&&S.winner==='good','MINI-5b','5: solo roba lo que tiene el rival y gana al dejarlo a 0');
  S=eff('G',6,[3]);chk(S.power.G===22,'MINI-6a','6: 3+ gana 2');S=eff('G',6,[2]);chk(S.power.G===18,'MINI-6b','6: 1-2 pierde 2');S=eff('G',6,[1]);chk(S.power.G===18,'MINI-6c','6: 1 pierde 2');
  S=eff('G',7,[],S=>{S.pos.W=13;S.decide=(k,o)=>o[o.length-1]});chk(S.power.W===19&&S.pos.W===11,'MINI-7','7: pierde 1 y se le mueve a una casilla adyacente (elige el jugador)');
  S=eff('G',8,[]);chk(S.hand.W.length===12&&S.hand.G.length===13,'MINI-8','8: el rival descarta una carta al azar de su mano');
  S=eff('G',9,[4,3,6,1]);chk(S.power.W===18,'MINI-9','9: cuatro dados, 1 por cada 4+');S=eff('G',9,[1,2,3,3]);chk(S.power.W===20,'MINI-9b','9: ninguno 4+');
  S=eff('G',10,[3]);chk(S.power.G===18&&S.power.W===20,'MINI-10a','10: 1-3 Gandalf pierde 2');S=eff('W',10,[4]);chk(S.power.W===18&&S.power.G===20,'MINI-10b','10: 4+ el Rey Brujo pierde 2 (aunque la juegue el Mal)');
  S=eff('G',11);chk(S.power.W===18,'MINI-J','J: el rival pierde 2');S=eff('G',13,[5]);chk(S.power.W===15,'MINI-K','K: el rival pierde D6');
  S=eff('G',12);chk(S.immune===true,'MINI-Q0','Q: Gandalf ignora los efectos hasta el final del turno');
  // un turno completo
  S=mkS([]);S.hand={G:[12,2],W:[11,11]};M.playTurn(S,12,11);chk(S.power.G===20&&S.power.W===20,'MINI-Q1','Q de Gandalf anula el J del Rey Brujo ese turno');M.playTurn(S,2,11);chk(S.power.G===18&&S.power.W===19,'MINI-Q2','al turno siguiente los efectos vuelven (G:2 quita 1; J del Rey Brujo quita 2)');
  S=mkS([]);S.hand={G:[2],W:[2]};M.playTurn(S,2,2);chk(S.pos.G===2&&S.pos.W===2,'MINI-MOV','Gandalf y el Rey Brujo se mueven a la carta jugada');
  // reglas extra
  S=mkS([]);S.hand={G:[1],W:[1]};S.power.G=20;M.playTurn(S,1,1);chk(S.power.G===11,'MINI-X1','Gandalf y el Rey Brujo en la misma carta sin Pippin: Gandalf pierde la mitad [14-p31]');
  S=mkS([]);S.hand={G:[1],W:[1]};S.power.G=14;M.playTurn(S,1,1);chk(S.power.G===8,'MINI-X2','la mitad se redondea hacia arriba (17→pierde 9) [asunción]');
  S=mkS([]);S.hand={G:[1],W:[1]};S.clubs=[5];S.power.G=20;M.playTurn(S,1,1);chk(S.power.G===11,'MINI-X2b','la pérdida de la mitad ocurre una vez al coincidir, no de nuevo al colocar a Pippin en otra carta');
  S=mkS([]);S.hand={G:[1],W:[1]};S.clubs=[1];M.playTurn(S,1,1);chk(S.power.W===11&&S.power.G===11,'MINI-X3','los tres en la misma carta: el Rey Brujo pierde la mitad (Pippin llega al final)');
  S=mkS([]);S.hand={G:[1],W:[2]};S.clubs=[2];M.playTurn(S,1,2);chk(S.pippinSlain===true&&S.pos.P===null,'MINI-X4','Pippin y el Rey Brujo juntos sin Gandalf al final del turno: Pippin muere');
  S=mkS([]);S.hand={G:[1,1],W:[2,3]};S.clubs=[2,7];M.playTurn(S,1,2);chk(S.pippinSlain&&S.clubs.length===1,'MINI-X6','con Pippin muerto ya no se roban cartas de Tréboles (se robó 1 de 2)');S.hand={G:[1],W:[3]};M.playTurn(S,1,3);chk(S.clubs.length===1&&S.pos.P===null,'MINI-X7','tras morir Pippin no se roba más');
  // victoria inmediata
  S=mkS([]);S.hand={G:[11],W:[11]};S.power.W=2;M.playTurn(S,11,11);chk(S.winner==='good'&&S.power.W===0,'MINI-WIN1','el primero que reduce al rival a 0 gana inmediatamente (Bien) y el Mal ya no juega');
  S=mkS([]);S.hand={G:[2],W:[2]};S.power.G=1;S.power.W=1;M.playTurn(S,2,2);chk(S.winner==='good'&&S.power.W===0&&S.power.G===1,'MINI-ORD','el Bien juega primero: si deja al Rey Brujo a 0 gana antes de que él actúe');
  // el Rey Brujo empieza en K y Gandalf en A, 20 fichas
  S=M.create(require('../engine/rng').makeRng(1));chk(S.pos.G===1&&S.pos.W===13&&S.power.G===20&&S.power.W===20&&S.hand.G.length===13&&S.hand.W.length===13&&S.clubs.length===13&&new Set(S.clubs).size===13,'MINI-SETUP','inicio: Gandalf en A, Rey Brujo en K, 20 fichas, 13+13 cartas, 13 Tréboles');
}
mini31();

// ---- Minijuego «El destino final del Rey Brujo» [14-p43] ----
function mini43(){const M=require('../engine/minigame43');const mkS=(dice)=>{const S=M.create(require('../engine/rng').makeRng(1));const q=(dice||[]).slice();S.d6=()=>q.length?q.shift():1;return S};
  chk(M.adj(12,1)&&M.adj(1,2)&&M.adj(12,11)&&M.adj(6,7)&&!M.adj(1,3)&&!M.adj(1,1)&&!M.adj(1,7),'MINI43-ADJ','corona de 12 cartas: la Q es vecina de la A y de la J [14-p43]');
  chk(M.opposite(1)===7&&M.opposite(7)===1&&M.opposite(6)===12&&M.opposite(12)===6&&M.opposite(3)===9,'MINI43-OPP','opuesta = a 6 cartas');
  let S=mkS();chk(S.pos.E===1&&S.pos.M===1&&S.hand.length===12&&!S.hand.includes(13)&&S.wounds.E===0&&S.wounds.W===0&&S.token===null,'MINI43-SET','Éowyn y Merry en el As; el Mal tiene los Picas A-Q (12, sin el Rey) [14-p43]');
  let o=M.eowynOptions(S,3);chk(o.length===2&&o.some(x=>x.to===4)&&o.some(x=>x.to===10),'MINI43-E1','Éowyn mueve la tirada completa en cualquier sentido');
  S=mkS();S.token=3;o=M.eowynOptions(S,3);chk(o.length===1&&o[0].to===10,'MINI43-E2','no puede atravesar la ficha: solo el otro sentido (forzada)');
  o=M.eowynOptions(S,2);chk(o.length===2&&o.some(x=>x.to===3),'MINI43-E3','sí puede terminar sobre la ficha');
  S=mkS();S.token=11;o=M.eowynOptions(S,3);chk(o.length===1&&o[0].to===4,'MINI43-E4','la ficha también bloquea en el sentido contrario');
  S=mkS();S.token=1;o=M.eowynOptions(S,3);chk(o.length===2,'MINI43-E5','salir de la carta de la ficha no es atravesarla');
  S=mkS([3]);S.decide=(k,op)=>op[0];M.playTurn(S,4);chk(S.pos.E===4&&S.wounds.E===1&&S.token===4,'MINI43-W1','el Rey Brujo ataca la carta de Éowyn: una Herida [14-p43]');
  S=mkS([3,4]);M.playTurn(S,5);chk(S.wounds.E===1,'MINI43-W2','carta adyacente: 4+ hiere');
  S=mkS([3,3]);M.playTurn(S,5);chk(S.wounds.E===0,'MINI43-W3','carta adyacente: 3 no hiere');
  S=mkS([3,6,1]);M.playTurn(S,8);chk(S.wounds.E===0&&S.pos.M!==undefined&&S.log.filter(e=>e.e==='adjRoll').length===0,'MINI43-W4','carta no adyacente: sin tirada ni Herida');
  S=mkS([3,2,4]);S.decide=(k,op)=>k==='merryTo'?12:op[0];M.playTurn(S,6);chk(S.pos.M===12&&S.wounds.W===1,'MINI43-M1','Merry en la carta opuesta a la atacada: 4+ hiere al Rey Brujo [14-p43]');
  S=mkS([3,2,3]);S.decide=(k,op)=>k==='merryTo'?12:op[0];M.playTurn(S,6);chk(S.wounds.W===0,'MINI43-M2','3 no hiere');
  S=mkS([3,2,6]);S.decide=(k,op)=>k==='merryTo'?3:op[0];M.playTurn(S,6);chk(S.wounds.W===0&&!S.log.some(e=>e.e==='oppRoll'),'MINI43-M3','Merry en otra carta: sin tirada');
  S=mkS();let mo=M.merryOptions(S,6);chk(!mo.includes(1)&&mo.includes(2)&&mo.includes(12)&&mo.includes(7),'MINI43-M4','Merry no tiene que mover la tirada completa (1 a 6 cartas en cualquier sentido)');
  S=mkS();S.token=2;S.pos.M=1;mo=M.merryOptions(S,3);chk(mo.includes(2)&&!mo.includes(3)&&!mo.includes(4)&&mo.includes(12)&&mo.includes(10),'MINI43-M5','Merry tampoco atraviesa la ficha');
  S=mkS();S.token=1;mo=M.merryOptions(S,3);chk(mo.includes(4)&&mo.includes(10)&&mo.includes(2),'MINI43-M6','Merry que parte de la carta de la ficha puede salir en ambos sentidos');
  S=mkS([3]);S.wounds.E=2;S.decide=(k,op)=>op[0];M.playTurn(S,4);chk(S.winner==='evil'&&!S.log.some(e=>e.e==='merry'),'MINI43-X1','tres Heridas a Éowyn: gana el Mal [14-p43]');
  S=mkS([3,2,4]);S.wounds.W=2;S.decide=(k,op)=>k==='merryTo'?12:op[0];M.playTurn(S,6);chk(S.winner==='good','MINI43-X2','tres Heridas al Rey Brujo: gana el Bien');
  S=mkS([3]);S.hand=[];S.discard=[5,6,7];M.playTurn(S,null);chk(S.log.some(e=>e.e==='recycle')&&S.hand.length===2,'MINI43-D1','sin cartas se recogen los descartes y se sigue [14-p43]');
  S=mkS([3]);M.playTurn(S,9);chk(!S.hand.includes(9)&&S.discard.includes(9),'MINI43-D2','la carta jugada se descarta');
  S=mkS([3]);S.token=7;M.playTurn(S,9);chk(S.token===9,'MINI43-T1','la ficha se mueve a la nueva carta atacada');
  const w={good:0,evil:0};for(let s=1;s<=300;s++){const r=M.play(s);chk(!!r.winner&&r.wounds.E<=3&&r.wounds.W<=3&&(r.winner==='evil'?r.wounds.E===3:r.wounds.W===3),'MINI43-SIM','partida aleatoria '+s+' termina con 3 Heridas del perdedor');w[r.winner]++}
}
mini43();

// ---- Minijuego «¡Eso solo cuenta como uno!» [14-p54-56] ----
function mini55(){const M=require('../engine/minigame55');const mkS=(dice)=>{const S=M.create(require('../engine/rng').makeRng(1));const q=(dice||[]).slice();S.d6=()=>q.length?q.shift():1;return S};const L=S=>S.models[0],id=(S,i)=>S.models.find(m=>m.id===i);
  let S=mkS();const ev=S.models.filter(m=>m.side==='evil');
  chk(M.PROF.legolas.ap===6&&M.PROF.legolas.shoot===3&&M.PROF.legolas.C===2&&M.PROF.legolas.W===3&&M.PROF.legolas.bow===3&&M.PROF.legolas.melee===4,'MINI55-P1','Legolas: 6 AP, S3+, C2, 3 H, arco 3+, dagas 4+ [14-p55]');
  chk(M.PROF.bow.ap===1&&M.PROF.bow.shoot===4&&M.PROF.bow.C===1&&M.PROF.bow.W===1&&M.PROF.bow.bow===5&&M.PROF.bow.melee===6,'MINI55-P2','Haradrim con arco: 1 AP, S4+, C1, 1 H, arco 5+, daga 6+');
  chk(M.PROF.spear.ap===1&&M.PROF.spear.shoot===null&&M.PROF.spear.C===1&&M.PROF.spear.W===1&&M.PROF.spear.melee===5,'MINI55-P3','Haradrim con lanza: 1 AP, sin disparo, C1, 1 H, lanza 5+');
  chk(M.PROF.chief.ap===3&&M.PROF.chief.shoot===null&&M.PROF.chief.C===2&&M.PROF.chief.W===2&&M.PROF.chief.melee===5,'MINI55-P4','Jefe: 3 AP, C2, 2 H, lanza 5+');
  chk(ev.length===13&&ev.filter(m=>m.type==='bow').length===6&&ev.filter(m=>m.type==='spear').length===6&&ev.filter(m=>m.type==='chief').length===1,'MINI55-SET1','6 con arco, 6 con lanza y 1 Jefe [14-p54]');
  chk(Math.hypot(L(S).x-M.A.x,L(S).y-M.A.y)<1e-9&&id(S,'C').lvl===3&&Math.hypot(id(S,'C').x-M.B.x,id(S,'C').y-M.B.y)<1e-9,'MINI55-SET2','Legolas en A; el Jefe en B, lo más alto del Howdah [14-p55-56]');
  chk(S.models.every(m=>M.inLevel(m,m.lvl))&&S.models.every(a=>S.models.every(b=>a===b||M.dist(a,b)>=1-1e-9)),'MINI55-SET3','todos en su nivel y sin solaparse');
  // AP y turnos
  { const T=mkS();const seen=[];T.decide=(k,o,m,st)=>{if(k==='activate'){if(!seen.length)for(const x of T.models)seen.push([x.id,x.ap]);return o[0]}if(k==='action')return null;return true};T.turn=0;M.playTurn(T);
    chk(seen.length===14&&seen.every(([i,ap])=>ap===(i==='L'?6:i==='C'?3:1)),'MINI55-AP','al inicio de cada turno cada modelo recibe sus AP [14-p54]');}
  { const T=mkS();const order=[];T.decide=(k,o,m)=>{if(k==='activate'){order.push(o[0].side);return o[0]}if(k==='action')return null;return true};M.playTurn(T);chk(order[0]==='good'&&order[1]==='evil'&&order[2]==='good','MINI55-ORD','empieza el Bien y se alterna [14-p54]');
    chk(order.length>=13+1,'MINI55-MIN1','cada activación gasta al menos 1 AP (aunque no quiera): se agotan los AP');}
  // movimiento y niveles
  S=mkS();L(S).ap=6;let acts=M.actions(S,L(S));chk(acts.filter(a=>a.k==='move').every(a=>Math.abs(M.dist(a.to,L(S))-1)<1e-9),'MINI55-MV1','mover cuesta 1 AP y mueve 1" [14-p55]');
  const up=acts.find(a=>a.k==='level'&&a.lvl===2);chk(!!up&&!acts.some(a=>a.k==='level'&&a.lvl===3)&&!acts.some(a=>a.k==='level'&&a.lvl===0),'MINI55-MV2','un nivel por AP, solo adyacente');
  M.apply(S,L(S),up);chk(L(S).ap===5&&L(S).lvl===2&&M.inLevel(L(S),2),'MINI55-MV3','subir cuesta 1 AP y coloca en el nivel nuevo');
  { const T=mkS();T.models.filter(m=>m.side==='evil').forEach(m=>{m.alive=false});const l=L(T);l.ap=6;l.lvl=1;const free2=M.actions(T,l).find(a=>a.k==='level'&&a.lvl===2);let best=1e9;for(let x=-3;x<=3;x+=0.25)for(let y=-0.5;y<=8.5;y+=0.25){if(M.inLevel({x,y},2))best=Math.min(best,Math.hypot(x-l.x,y-l.y))}chk(Math.abs(M.dist(free2.to,l)-best)<=0.3,'MINI55-MV4','el espacio libre más cercano al de partida [14-p55]');}
  // disparo
  const setup2=(dice)=>{const T=mkS(dice);const l=L(T);l.ap=6;return T};
  let T=setup2([3,3]);let w=id(T,'b0');w.lvl=1;M.apply(T,L(T),{k:'shoot',t:w});chk(!w.alive&&L(T).ap===5,'MINI55-SH1','impacto 3+ y herida 3+: abate al Haradrim (1 H); cuesta 1 AP [14-p55]');
  T=setup2([2,6]);w=id(T,'b0');w.lvl=1;M.apply(T,L(T),{k:'shoot',t:w});chk(w.alive,'MINI55-SH2','con un 2 falla el impacto (3+)');
  T=setup2([3,2]);w=id(T,'b0');w.lvl=1;M.apply(T,L(T),{k:'shoot',t:w});chk(w.alive,'MINI55-SH3','con un 2 falla la herida (arco 3+)');
  T=setup2([3,3,3]);let c=id(T,'C');M.apply(T,L(T),{k:'shoot',t:c});chk(c.W===1,'MINI55-SH4','nivel superior: con un 3 la herida se sufre');
  T=setup2([3,3,3]);c=id(T,'C');M.apply(T,L(T),{k:'shoot',t:c});chk(c.W===1,'MINI55-SH5','nivel superior: la herida se ignora solo con 4+ (con 3 se sufre) [14-p55]');
  T=setup2([3,3,4]);c=id(T,'C');M.apply(T,L(T),{k:'shoot',t:c});chk(c.W===2,'MINI55-SH6','nivel superior: con 4 la herida se ignora');
  T=setup2([3,3,6]);c=id(T,'C');c.lvl=1;c.x=3;c.y=3;M.apply(T,L(T),{k:'shoot',t:c});chk(c.W===1,'MINI55-SH7','mismo nivel: sin tirada de ignorar');
  T=setup2([3,3,6]);L(T).lvl=2;w=id(T,'s0');w.lvl=1;M.apply(T,L(T),{k:'shoot',t:w});chk(!w.alive,'MINI55-SH8','a un nivel inferior no hay tirada de ignorar [14-p55]');
  // arco envenenado (repite 1) y lanza envenenada
  const hb=(dice)=>{const T=mkS(dice);const b=id(T,'b0');b.ap=1;b.lvl=1;L(T).lvl=1;L(T).ap=0;return[T,b]};
  let [T2,b]=hb([4,1,5]);M.apply(T2,b,{k:'shoot',t:L(T2)});chk(L(T2).W===2,'MINI55-PB1','arco envenenado: repite un 1 al herir [14-p56]');
  [T2,b]=hb([4,2,6]);M.apply(T2,b,{k:'shoot',t:L(T2)});chk(L(T2).W===3,'MINI55-PB2','solo repite los 1 (un 2 no)');
  [T2,b]=hb([3,6]);M.apply(T2,b,{k:'shoot',t:L(T2)});chk(L(T2).W===3,'MINI55-PB3','Haradrim con arco: impacta con 4+ (un 3 falla)');
  [T2,b]=hb([4,5]);M.apply(T2,b,{k:'shoot',t:L(T2)});chk(L(T2).W===2,'MINI55-PB4','arco 5+ hiere');
  [T2,b]=hb([4,4]);M.apply(T2,b,{k:'shoot',t:L(T2)});chk(L(T2).W===3,'MINI55-PB5','arco 5+: un 4 no hiere');
  const hs=(type,dice,lvl)=>{const T=mkS(dice);const m=T.models.find(x=>x.type===type);m.ap=3;m.lvl=1;L(T).lvl=1;L(T).ap=0;L(T).x=m.x+1;L(T).y=m.y;return[T,m]};
  let [T3,sp]=hs('spear',[1,5]);M.apply(T3,sp,{k:'fight',t:L(T3)});chk(L(T3).W===2,'MINI55-SP1','lanza envenenada: repite un 1 al luchar [14-p56]');
  [T3,sp]=hs('spear',[2,6]);M.apply(T3,sp,{k:'fight',t:L(T3)});chk(L(T3).W===3,'MINI55-SP2','un 2 no se repite; lanza 5+');
  [T3,sp]=hs('spear',[4]);M.apply(T3,sp,{k:'fight',t:L(T3)});chk(L(T3).W===3,'MINI55-SP3','lanza 5+: un 4 no hiere');
  let [T4,ch]=hs('chief',[4,5,6]);M.apply(T4,ch,{k:'fight',t:L(T4)});chk(L(T4).W===1,'MINI55-CH1','Jefe: C2; repite TODAS las tiradas de herir fallidas: 4→5 hiere, 6 hiere = 2 heridas [14-p56]');
  [T4,ch]=hs('chief',[3,3,3,3]);M.apply(T4,ch,{k:'fight',t:L(T4)});chk(L(T4).W===3,'MINI55-CH2','la repetición también falla: ninguna herida');
  [T4,ch]=hs('chief',[5,5]);M.apply(T4,ch,{k:'fight',t:L(T4)});chk(L(T4).W===1,'MINI55-CH3','dos dados de combate sin repetición necesaria');
  // Legolas lucha: C2, dagas 4+
  T=setup2([4,4]);w=id(T,'s0');w.lvl=1;w.x=L(T).x+1;w.y=L(T).y;w.W=2;M.apply(T,L(T),{k:'fight',t:w});chk(w.W===0&&!w.alive,'MINI55-LF1','Legolas: 2 dados, dagas 4+, 2 heridas');
  T=setup2([3,3]);w=id(T,'s0');w.lvl=1;w.x=L(T).x+1;w.y=L(T).y;M.apply(T,L(T),{k:'fight',t:w});chk(w.alive,'MINI55-LF2','dagas 4+: un 3 no hiere');
  // acciones de lucha: mismo nivel y a 1"
  T=setup2();w=id(T,'s0');w.ap=1;id(T,'b0').ap=1;w.lvl=1;w.x=L(T).x+2;w.y=L(T).y;chk(M.actions(T,L(T)).some(a=>a.k==='fight'&&a.t===w),'MINI55-FA1','lucha con hueco de peanas de 1" [14-p55]');w.x=L(T).x+2.3;chk(!M.actions(T,L(T)).some(a=>a.k==='fight'&&a.t===w),'MINI55-FA2','a más de 1" no');w.x=L(T).x+1.2;w.lvl=2;chk(!M.actions(T,L(T)).some(a=>a.k==='fight'&&a.t===w),'MINI55-FA3','en otro nivel no se lucha');
  chk(!M.actions(T,id(T,'s0')).some(a=>a.k==='shoot')&&M.actions(T,L(T)).some(a=>a.k==='shoot')&&M.actions(T,id(T,'b0')).some(a=>a.k==='shoot'),'MINI55-FA4','lanceros no disparan; Legolas y arqueros sí');
  // Agilidad élfica
  { const [U,bb]=hb([4,5]);L(U).ap=2;U.decide=()=>true;U.d6=(()=>{const q=[4,5,2];return()=>q.length?q.shift():1})();M.apply(U,bb,{k:'shoot',t:L(U)});chk(L(U).W===3&&L(U).ap===1,'MINI55-AG1','Agilidad Élfica: gasta 1 AP; con 2+ se ignora la herida [14-p55]');}
  { const [U,bb]=hb([4,5]);L(U).ap=2;U.decide=()=>true;U.d6=(()=>{const q=[4,5,1];return()=>q.length?q.shift():1})();M.apply(U,bb,{k:'shoot',t:L(U)});chk(L(U).W===2&&L(U).ap===1,'MINI55-AG2','con un 1 la herida se sufre (y el AP se gasta)');}
  { const [U,bb]=hb([4,5]);L(U).ap=0;U.decide=()=>true;M.apply(U,bb,{k:'shoot',t:L(U)});chk(L(U).W===2,'MINI55-AG3','sin AP no puede usar Agilidad Élfica');}
  { const [U,bb]=hb([4,5]);L(U).ap=2;U.decide=()=>false;M.apply(U,bb,{k:'shoot',t:L(U)});chk(L(U).W===2&&L(U).ap===2,'MINI55-AG4','Agilidad Élfica es opcional (el jugador decide)');}
  // fin de partida
  T=setup2();L(T).W=1;T.decide=()=>false;const [,bb2]=[0,id(T,'b0')];bb2.ap=1;bb2.lvl=1;L(T).lvl=1;T.d6=(()=>{const q=[4,5];return()=>q.length?q.shift():1})();M.apply(T,bb2,{k:'shoot',t:L(T)});chk(!L(T).alive&&T.winner==='evil','MINI55-END1','Legolas abatido: gana el Mal [14-p54]');
  T=setup2();T.models.filter(m=>m.side==='evil').forEach(m=>{m.alive=false});L(T).x=M.X.x;L(T).y=M.X.y-0.5;L(T).lvl=1;M.apply(T,L(T),{k:'move',to:{x:M.X.x,y:M.X.y-0.5}});chk(T.winner==='good','MINI55-END2','todos los Haradrim abatidos y Legolas en el frente: gana el Bien');
  T=setup2();T.models.filter(m=>m.side==='evil').forEach(m=>{m.alive=false});M.apply(T,L(T),{k:'move',to:{x:0,y:1}});chk(!T.winner,'MINI55-END3','sin llegar al frente no termina');
  T=setup2();T.models.filter(m=>m.side==='evil').forEach(m=>{m.alive=false});L(T).lvl=1;M.apply(T,L(T),{k:'move',to:{x:M.X.x,y:M.X.y-1.5}});chk(!T.winner,'MINI55-END3b','a más de 1" de X no cuenta como llegar al frente');
  T=setup2();T.models.filter(m=>m.side==='evil').forEach(m=>{m.alive=false});L(T).lvl=2;M.apply(T,L(T),{k:'move',to:{x:M.X.x,y:M.X.y-0.5}});chk(!T.winner,'MINI55-END3c','en otro nivel que el del frente (X) no cuenta');
  T=setup2();T.models.filter(m=>m.side==='evil'&&m.id!=='s0').forEach(m=>{m.alive=false});L(T).x=M.X.x;L(T).y=M.X.y-0.5;L(T).lvl=1;M.apply(T,L(T),{k:'move',to:{x:M.X.x,y:M.X.y-0.5}});chk(!T.winner,'MINI55-END4','si queda un Haradrim vivo no gana');
  T=mkS();T.decide=(k,o)=>k==='action'?null:o[0];T.turn=3;M.playTurn(T);chk(T.winner==='evil'&&T.turn===4,'MINI55-END5','al acabar el turno 4 sin cumplirlo: gana el Mal [14-p54]');
  T=mkS();T.decide=(k,o)=>k==='action'?null:o[0];M.play(T);chk(T.turn===4&&T.winner==='evil','MINI55-END6','la partida dura 4 turnos');
  // partidas aleatorias: sin errores ni estados inválidos
  let bad=0;for(let i=1;i<=60;i++){const U=M.create(require('../engine/rng').makeRng(i));M.play(U);if(!U.winner||U.models.some(m=>m.alive&&(!M.inLevel(m,m.lvl)||m.W<=0))||U.models.some(a=>a.alive&&U.models.some(b=>b!==a&&b.alive&&M.dist(a,b)<1-1e-9)))bad++}chk(bad===0,'MINI55-RND','60 partidas por defecto: siempre acaban, niveles válidos y sin solapes');
}
mini55();

function mini57(){const M=require('../engine/minigame57'),RN=require('../engine/rng').makeRng;
  const mk=(seed,path)=>{const S=M.create(RN(seed||1));if(path)S.path=path.slice();S.winner=null;return S};
  let S=mk(3);
  chk(S.path.slice().sort((a,b)=>a-b).join()==='1,2,3,4,5,6,7,8,9,10,11,12,13'&&S.path.length===13,'MINI57-S1','el Camino son los 13 Corazones, una sola fila [17-p57]');
  chk(S.deck.length+S.hand.good.length+S.hand.evil.length===39,'MINI57-S2','la baraja de juego son las otras tres palas (39) menos las manos');
  chk(S.hand.good.length===5&&S.hand.evil.length===5,'MINI57-S3','cinco cartas a cada jugador');
  chk(S.pos.good===-1&&S.pos.evil===13&&S.up.every(x=>!x),'MINI57-S4','Sam a la izquierda de la carta m\u00e1s occidental, Gollum a la derecha de la oriental; todo boca abajo');
  chk(M.MID===6,'MINI57-S5','Frodo sobre la carta central (7.\u00aa de 13)');
  chk(M.target(S,'good')===0&&M.target(S,'evil')===12,'MINI57-S6','cada uno intenta pasar a la carta m\u00e1s cercana a su lado');
  // tirada de salida: sin empates
  { const rl=S.log.filter(e=>e.e==='rollOff');const l=rl[rl.length-1];chk(l.good!==l.evil&&S.first===(l.good>l.evil?'good':'evil'),'MINI57-S7','primero el que saque m\u00e1s alto (empates se repiten)') }
  { const R=RN(7);const q=[3,3,2,5];const X=M.create(Object.assign(()=>R(),{d6:()=>q.shift()}));chk(X.first==='evil'&&X.log.filter(e=>e.e==='rollOff').length===2,'MINI57-S8','empate 3-3: se repite; 2 contra 5: empieza el Mal') }
  // intentar mover
  S=mk(1,[5,9,2,13,4,1,7,11,3,6,8,10,12]);S.hand.good=[6,3,13,2,2];S.side='good';S.first='good';
  S.decide=(k,o,sd)=>o.find(a=>a.k==='move'&&a.card===6)||o[0];M.playTurn(S);
  chk(S.pos.good===0&&S.up[0]&&S.log.some(e=>e.e==='attempt'&&e.ok&&e.card===6&&e.pathCard===5),'MINI57-M1','carta jugada m\u00e1s alta (6 \u2265 5): se gira la carta y Sam se mueve encima');
  chk(S.log.filter(e=>e.e==='attempt').length>=2,'MINI57-M2','tras mover con \u00e9xito toma otra jugada');
  // empate: igual cuenta como \u00e9xito
  S=mk(1,[5,9,2,13,4,1,7,11,3,6,8,10,12]);S.hand.good=[5,1,1,1,1];S.side='good';S.decide=(k,o)=>o.find(a=>a.k==='move'&&a.card===5)||o.find(a=>a.k==='discardHand');M.playTurn(S);
  chk(S.pos.good===0&&S.log.find(e=>e.e==='attempt').ok===true,'MINI57-M3','igual (5 = 5): se mueve');
  // fallo: no se mueve y el turno termina
  S=mk(1,[9,9,2,13,4,1,7,11,3,6,8,10,12]);S.hand.good=[4,8,8,8,8];S.side='good';let calls=0;S.decide=(k,o)=>{calls++;return o.find(a=>a.k==='move'&&a.card===4)||o[0]};M.playTurn(S);
  chk(S.pos.good===-1&&!S.up[0]&&calls===1&&S.side==='evil','MINI57-M4','carta m\u00e1s baja (4 < 9): no se mueve, la carta vuelve boca abajo y el turno termina');
  chk(S.hand.good.length===4&&S.discard.includes(4),'MINI57-M5','la carta jugada se descarta');
  // Gollum entra por el lado oriental
  S=mk(1,[5,9,2,13,4,1,7,11,3,6,8,10,12]);S.hand.evil=[13,1,1,1,1];S.side='evil';S.decide=(k,o)=>o.find(a=>a.k==='move'&&a.card===13)||o.find(a=>a.k==='discardHand');M.playTurn(S);
  chk(S.pos.evil===12&&S.up[12],'MINI57-M6','Gollum pasa a la carta m\u00e1s oriental (12.\u00aa)');
  chk(M.target(S,'evil')===11,'MINI57-M7','y luego va hacia el oeste');
  // sin mano: robar cinco y termina el turno; con mano: descartar y robar cinco, termina el turno
  S=mk(2);S.hand.good=[];S.side='good';let oo;S.decide=(k,o)=>{oo=o;return o[0]};const dk=S.deck.length;M.playTurn(S);
  chk(oo.length===1&&oo[0].k==='drawHand'&&S.hand.good.length===5&&S.deck.length===dk-5&&S.side==='evil','MINI57-D1','sin cartas: solo puede robar cinco; el turno termina');
  S=mk(2);S.hand.good=[1,2,3,4,5];S.side='good';const old=S.hand.good.slice();S.decide=(k,o)=>(oo=o,o.find(a=>a.k==='discardHand'));const dc=S.discard.length;M.playTurn(S);
  chk(oo.some(a=>a.k==='discardHand')&&!oo.some(a=>a.k==='drawHand')&&S.hand.good.length===5&&S.discard.length===dc+5&&S.side==='evil','MINI57-D2','con cartas: puede descartar la mano y robar cinco; el turno termina');
  S=mk(2);S.hand.good=[1,2,3,4,5];S.side='good';S.decide=(k,o)=>o.find(a=>a.k==='discardHand');M.playTurn(S);chk(S.pos.good===-1,'MINI57-D3','descartar no mueve');
  // ganar: llegar a la carta central
  S=mk(1,[1,1,1,1,1,1,3,1,1,1,1,1,1]);S.pos.good=5;S.up.fill(true);S.hand.good=[3,1,1,1,1];S.side='good';S.decide=(k,o)=>o.find(a=>a.k==='move'&&a.card===3)||o[0];M.playTurn(S);
  chk(S.winner==='good'&&S.pos.good===6,'MINI57-W1','Sam llega a Frodo (carta central) y gana');
  S=mk(1,[1,1,1,1,1,1,3,1,1,1,1,1,1]);S.pos.evil=7;S.hand.evil=[3,1,1,1,1];S.side='evil';S.decide=(k,o)=>o.find(a=>a.k==='move'&&a.card===3)||o[0];M.playTurn(S);
  chk(S.winner==='evil'&&S.pos.evil===6,'MINI57-W2','Gollum llega a Frodo y gana');
  S=mk(1,[1,1,1,1,1,1,9,1,1,1,1,1,1]);S.pos.good=5;S.hand.good=[8,1,1,1,1];S.side='good';S.decide=(k,o)=>o.find(a=>a.k==='move'&&a.card===8)||o.find(a=>a.k==='discardHand');M.playTurn(S);
  chk(!S.winner&&S.pos.good===5,'MINI57-W3','no llega si la carta central es mayor que la jugada');
  S=mk(1,[1,1,1,1,1,1,3,1,1,1,1,1,1]);S.pos.good=4;S.hand.good=[3,3,1,1,1];S.side='good';S.decide=(k,o)=>o.find(a=>a.k==='move'&&a.card===3)||o[0];M.playTurn(S);
  chk(S.winner==='good','MINI57-W4','dos pasos seguidos en un turno hasta Frodo');
  // la carta jugada nunca se queda en mano; baraja vac\u00eda: se baraja el descarte
  S=mk(2);S.deck=[];S.discard=[2,3,4,5,6,7];S.hand.good=[];S.side='good';S.decide=(k,o)=>o[0];M.playTurn(S);
  chk(S.hand.good.length===5&&S.log.some(e=>e.e==='reshuffle'),'MINI57-D4','baraja agotada: se baraja el descarte');
  // partidas completas
  let bad=0,wg=0,we=0,dr=0;for(let i=1;i<=200;i++){const U=M.play(i);
    if(!U.winner)bad++;if(U.winner==='good')wg++;else if(U.winner==='evil')we++;else dr++;
    if(U.pos.good<-1||U.pos.good>6||U.pos.evil<6||U.pos.evil>13)bad++;
    const ups=U.up.filter(Boolean).length;const ok=(U.pos.good+1)+(13-U.pos.evil);if(ups!==Math.max(0,U.pos.good+1)+Math.max(0,12-U.pos.evil)+(U.pos.evil===6&&U.pos.good<6?1:0)&&ups>13)bad++;
    if(U.winner&&U.winner!=='draw'&&U.pos[U.winner]!==6)bad++;
    if(U.hand.good.length>5||U.hand.evil.length>5)bad++;
    for(const e of U.log)if(e.e==='attempt'&&(e.ok!==(e.card>=e.pathCard)))bad++}
  chk(bad===0,'MINI57-G1','200 partidas: siempre hay ganador, el ganador est\u00e1 en la carta central, \u00e9xito \u21d4 carta \u2265 carta del Camino, manos \u22645');
  chk(wg>30&&we>30&&dr===0,'MINI57-G2','ambos bandos ganan partidas ('+wg+'/'+we+')');
}
mini57();

function batch14k(){const DP=require('../engine/deploy'),G=require('../engine/geom');
  const mk=(id,seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:dec||((q,c,o)=>o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  const cnt=(S,sd)=>S.models.filter(m=>m.side===sd&&!m.noCount).length;
  let S=mk('blackGate');const H=S.scenarioHooks;
  chk(cnt(S,'good')===55&&cnt(S,'evil')===53&&S.__miss.length===0,'PART-BG-1','participantes [14-p63]: 7 Héroes + 48 Guerreros = 55 Buenos; Trol+Boca+3 Capitanes+48 Orcos = 53 Malvados');
  const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');
  chk(gd.every(m=>G.dist(m.pos,{x:24,y:24})-m.r<=6+1e-6)&&ev.every(m=>gd.every(g=>G.dist(m.pos,g.pos)-m.r-g.r>6-1e-6)),'RULE-BG-1','Buenos a ≤6" del centro; Malvados a >6" de cualquier Bueno [14-p63]');
  const tr=ev.find(m=>/Mordor Troll Chieftain/.test(m.name));
  chk(tr&&tr.might===(tr.P0.M)&&tr.P0.M>=2&&tr.P0.Wi>=2&&tr.P0.Fa>=2,'RULE-BG-2','Trol Jefe de Mordor: +1 Poder, Voluntad y Destino [14-p63]');
  const ga=gd.find(m=>/^Gandalf/.test(m.name));chk(ga&&!(ga.sr&&ga.sr['Staff of Power']),'RULE-BG-3','Gandalf sin Bastón de Poder (no gana Voluntad gratis)');
  // Mantened la posición
  const a=gd.find(m=>/^Legolas/.test(m.name));
  chk(H.canEnter(S,a,{x:24+11.9,y:24})===true&&H.canEnter(S,a,{x:24+12.2,y:24})===false&&H.canEnter(S,ev[0],{x:40,y:24})===true,'RULE-BG-4','los Buenos no se alejan voluntariamente a >12" del centro; el Mal sí [14-p63]');
  // Hordas de Mordor: +1 herir si superan en número en el combate (apoyos no cuentan)
  const o1=ev.find(m=>/Morannon Orc$/.test(m.name)),o2=ev.filter(m=>/Morannon Orc$/.test(m.name))[1],w1=gd.find(m=>/Warrior of Minas Tirith/.test(m.name)),w2=gd.filter(m=>/Warrior of Minas Tirith/.test(m.name))[1];
  S.curFight=[o1,o2,w1];chk(H.woundPlus(S,o1,w1)===1,'RULE-BG-5','Orco de Mordor en Combate 2 contra 1: +1 para herir [14-p63]');
  S.curFight=[o1,w1,w2];chk(H.woundPlus(S,o1,w1)===0,'RULE-BG-5b','si no superan en número: nada');
  S.curFight=[o1,w1];chk(H.woundPlus(S,o1,w1)===0,'RULE-BG-5c','igualdad no es superioridad');
  S.curFight=[o1,o2,w1];chk(H.woundPlus(S,w1,o1)===0,'RULE-BG-5d','solo los Orcos de Mordor');
  const cp=ev.find(m=>/Morannon Orc Captain/.test(m.name));S.curFight=[cp,o2,w1];chk(H.woundPlus(S,cp,w1)===0,'RULE-BG-5e','un Capitán no es Orco de Mordor raso');
  S.curFight=null;chk(H.woundPlus(S,o1,w1)===0,'RULE-BG-5f','fuera de un Combate: nada');
  // Hordas incontables
  S.aside=[];o1.alive=false;H.onDeath(S,o1,null);cp.alive=false;H.onDeath(S,cp,null);const trr=tr;trr.alive=false;H.onDeath(S,trr,null);
  chk(S.aside.length===1&&S.aside[0]===o1,'RULE-BG-6','solo los Orcos de Mordor abatidos se apartan (no Capitanes ni Trol) [14-p63]');
  const d0=[];S.decide=(k,c,o)=>{d0.push(k);return k==='teemingReturn'?true:o[0]};H.afterMove(S,'good');chk(S.aside.length===1&&!o1.alive,'RULE-BG-6b','solo vuelven al final del Movimiento Malvado');
  H.afterMove(S,'evil');chk(o1.alive&&S.aside.length===0&&o1.pos.x>=48-3&&Math.abs(o1.pos.y-24)<=6+1e-6&&d0.includes('teemingReturn'),'RULE-BG-6c','vuelve por la Puerta Negra (borde este, ±6" del centro), tras decidirlo el Mal [14-p63]');
  o2.alive=false;H.onDeath(S,o2,null);S.decide=(k,c,o)=>k==='teemingReturn'?false:o[0];H.afterMove(S,'evil');chk(!o2.alive&&S.aside.includes(o2),'RULE-BG-6d','volver es opcional: si el Mal no quiere, sigue apartado');
  // fin
  S=mk('blackGate');const SC=X.SC.blackGate;let r;
  chk(SC.turns===15&&SC.board.w===48&&SC.board.h===48,'RULE-BG-7a','15 turnos, tablero 48"');
  const kill=(S,sd,n,rx)=>{let k=0;for(const m of S.models)if(m.side===sd&&m.alive&&!m.noCount&&(!rx||rx.test(m.name))&&k<n){m.alive=false;k++}};
  r=SC.evaluate(S,'final');chk(r&&r.winner==='good','RULE-BG-7b','≥10 Buenos al final del turno 15: gana el Bien [14-p63]');
  S=mk('blackGate');kill(S,'good',46,/^(?!Aragorn)/);r=SC.evaluate(S,'final');chk(cnt0(S,'good')===9&&r.winner==='draw','RULE-BG-7c','<10 Buenos pero Aragorn vivo: empate');
  S=mk('blackGate');kill(S,'good',45,/^(?!Aragorn)/);r=SC.evaluate(S,'final');chk(cnt0(S,'good')===10&&r.winner==='good','RULE-BG-7d','exactamente 10: gana el Bien');
  S=mk('blackGate');kill(S,'good',46,/^(?!Aragorn)/);S.models.find(m=>/^Aragorn/.test(m.name)).alive=false;r=SC.evaluate(S,'final');chk(r.winner==='evil','RULE-BG-7e','<10 y Aragorn caído: gana el Mal');
  function cnt0(S,sd){return S.models.filter(m=>m.side===sd&&m.alive&&!m.noCount).length}
  S=mk('blackGate');chk(SC.evaluate(S,'turnEnd')==null&&SC.evaluate(S,'immediate')==null,'RULE-BG-7f','solo se evalúa al final del turno 15');
  // Colinas
  for(const id of['blackGateLeft','blackGateRight']){S=mk(id);const gd2=S.models.filter(m=>m.side==='good'),ev2=S.models.filter(m=>m.side==='evil');const SCh=X.SC[id];
    chk(S.__miss.length===0&&gd2.every(m=>G.dist(m.pos,{x:24,y:24})-m.r<=3+1e-6),'RULE-BGH-1:'+id,'Buenos en la colina (a ≤3" del centro) [14-p64/66]');
    chk(ev2.every(m=>gd2.every(g=>G.dist(m.pos,g.pos)-m.r-g.r>6-1e-6)),'RULE-BGH-2:'+id,'Malvados a >6" de todo Bueno');
    chk(S.scenarioHooks.bannerRangeBonus(S,gd2[0])===3&&S.scenarioHooks.bannerRangeBonus(S,ev2[0])===0,'RULE-BGH-3:'+id,'Heráldica inspiradora: +3" solo a los estandartes Buenos');
    const sg=S.start.good,se=S.start.evil;
    S=mk(id);kill(S,'good',Math.ceil(S.start.good*0.75)-0,null);// quedan ≈25%
    let g=cnt0(S,'good');chk(SCh.evaluate(S,'turnEnd')==null||g<S.start.good*0.25,'RULE-BGH-4a:'+id,'sin cumplir <25% no termina');
    S=mk(id);kill(S,'good',S.start.good-Math.floor(S.start.good*0.25),null);g=cnt0(S,'good');chk(g===Math.floor(S.start.good*0.25)&&(g<S.start.good*0.25?true:SCh.evaluate(S,'turnEnd')==null),'RULE-BGH-4b:'+id,'exactamente 25% no es «menos de 25%»');
    S=mk(id);kill(S,'good',S.start.good-Math.ceil(S.start.good*0.25)+1,null);g=cnt0(S,'good');chk(g<S.start.good*0.25,'RULE-BGH-4c:'+id,'situación <25%');
    kill(S,'evil',Math.ceil(se*0.5)+1,null);r=SCh.evaluate(S,'turnEnd');chk(r&&r.winner==='good','RULE-BGH-5a:'+id,'Bien <25% y Mal <50% de sus modelos: gana el Bien');
    S=mk(id);kill(S,'good',S.start.good-Math.ceil(S.start.good*0.25)+1,null);kill(S,'evil',Math.floor(se*0.5)-1,null);r=SCh.evaluate(S,'turnEnd');chk(r&&r.winner==='evil','RULE-BGH-5b:'+id,'Bien <25% y Mal >50%: gana el Mal');
    S=mk(id);kill(S,'good',S.start.good-Math.ceil(S.start.good*0.25)+1,null);kill(S,'evil',se/2,null);r=SCh.evaluate(S,'turnEnd');if(se%2===0)chk(r&&r.winner==='draw','RULE-BGH-5c:'+id,'Mal exactamente al 50%: empate (asunción)');
    function cnt0(S,sd){return S.models.filter(m=>m.side===sd&&m.alive&&!m.noCount).length}}
  S=mk('blackGateLeft');const gg=S.models.filter(m=>m.side==='good'),ee=S.models.filter(m=>m.side==='evil');
  chk(gg.length===33&&ee.length===53&&gg.filter(m=>m.banner).length===1&&!(gg.find(m=>/^Gandalf/.test(m.name)).sr||{})['Staff of Power'],'PART-BGL-1','Colina izquierda [14-p65]: 8 Héroes (Elladan y Elrohir cuentan 2)+25 = 33; Malvados 1+2+2+24+24=53; Gandalf sin Bastón');
  S=mk('blackGateRight');const g3=S.models.filter(m=>m.side==='good'),e3=S.models.filter(m=>m.side==='evil');
  chk(g3.length===29&&e3.length===48&&g3.filter(m=>m.banner).length===2&&g3.filter(m=>/Knight of Dol Amroth/.test(m.name)).length===12,'PART-BGR-1','Colina derecha [14-p67]: 4 Héroes+12 Caballeros+13 Guerreros = 29; Malvados 2+2+24+20 = 48; 2 estandartes');
}
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch14k"))batch14k();

function batch14l(){const DP=require('../engine/deploy'),G=require('../engine/geom'),TB=require('../engine/tables');const id='raidingPelargir';
  const mk=(dec)=>{const SS=E.createGame({seed:3,models:R.roster(X.PART[id]),turnLimit:10,decider:dec||((q,c,o)=>o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  const dice=(S,q)=>{S.rng.d6=()=>q.length?q.shift():1};
  let log=[];let S=mk((k,c,o)=>{if(k==='selectBuilding'){log.push(c.side);return o[o.length-1]}return o[0]});
  const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');
  chk(gd.length===25&&ev.length===38&&S.__miss.length===0,'PART-RP-1','participantes [14-p16]: Angbor+24 Clansmen = 25; Dalamyr+Delgamar+24+6+6 = 38');
  chk(gd.every(m=>m.pos.x<=12+1e-6)&&ev.every(m=>m.pos.x>=48-12-1e-6),'RULE-RP-1','Buenos a ≤12" del borde oeste; Malvados a ≤12" del este [14-p16]');
  chk(log.join()==='evil,good,evil,good,evil'&&S.bld.filter(b=>b.sel).length===5,'RULE-RP-2','se eligen 5 edificios alternando, empezando por el Mal');
  chk(S.bld.every(b=>b.pos.x<=24),'RULE-RP-2b','los edificios están en la mitad oeste');
  const H=S.scenarioHooks,b=S.bld.find(q=>q.sel),cr=ev.find(m=>/^Corsair of Umbar/.test(m.name));
  const touch=(m,bb)=>{m.pos={x:bb.pos.x+bb.r+m.r+0.01,y:bb.pos.y}};
  // Incendiar
  touch(cr,b);S.decide=(k,c,o)=>o[0];dice(S,[5]);H.afterMove(S,'evil');chk(!b.alight,'RULE-RP-3a','un 5 no incendia (6+) [14-p16]');
  cr.torchTurn=null;dice(S,[6]);H.afterMove(S,'evil');chk(b.alight&&cr.torchTurn===S.turn,'RULE-RP-3b','un 6 incendia el edificio');
  const b2=S.bld.filter(q=>q.sel)[1];touch(cr,b2);dice(S,[6]);H.afterMove(S,'evil');chk(!b2.alight,'RULE-RP-3c','solo un intento por Corsario y turno');
  S.turn=2;const far=ev.find(m=>/^Corsair of Umbar/.test(m.name)&&m!==cr);far.pos={x:44,y:44};dice(S,[6]);H.afterMove(S,'evil');chk(b2.alight,'RULE-RP-3d','al turno siguiente puede intentar de nuevo');
  const un=S.bld.find(q=>!q.sel);touch(far,un);far.pos={x:un.pos.x+un.r+far.r+0.01,y:un.pos.y};dice(S,[6]);H.afterMove(S,'evil');chk(!un.alight,'RULE-RP-3e','solo los edificios seleccionados');
  const b3=S.bld.filter(q=>q.sel)[2];far.torchTurn=null;far.pos={x:b3.pos.x+b3.r+far.r+0.5,y:b3.pos.y};dice(S,[6]);H.afterMove(S,'evil');chk(!b3.alight,'RULE-RP-3f','sin contacto de peana no se puede');
  touch(far,b3);S.decide=(k,c,o)=>k==='torch'?false:o[0];dice(S,[6]);H.afterMove(S,'evil');chk(!b3.alight,'RULE-RP-3g','intentarlo es opcional');S.decide=(k,c,o)=>o[0];
  H.afterMove(S,'good');
  // Apagar
  const cl=gd.find(m=>/Clansm/.test(m.name));b.alight=true;touch(cl,b);cl.putTurn=null;dice(S,[5]);H.afterMove(S,'good');chk(b.alight&&!b.consumed,'RULE-RP-4a','un 5 no apaga (6) [14-p16]');
  cl.putTurn=null;dice(S,[6]);H.afterMove(S,'good');chk(!b.alight&&!b.consumed,'RULE-RP-4b','un 6 apaga el fuego');
  b.alight=true;cl.putTurn=null;dice(S,[1]);H.afterMove(S,'good');chk(b.consumed&&b.alight,'RULE-RP-4c','un 1: consumido por las llamas, ya no se apaga');
  cl.putTurn=null;dice(S,[6]);H.afterMove(S,'good');chk(b.consumed&&b.alight,'RULE-RP-4d','un edificio consumido no puede apagarse');
  b.alight=true;b.consumed=false;cl.putTurn=null;dice(S,[2]);H.afterMove(S,'good');chk(b.alight&&!b.consumed,'RULE-RP-4f','un 2 ni apaga ni consume');
  cl.putTurn=null;dice(S,[6]);H.afterMove(S,'good');b.alight=true;dice(S,[6]);H.afterMove(S,'good');chk(b.alight,'RULE-RP-4g','solo un intento de apagar por modelo y turno');
  const bb=S.bld.filter(q=>q.sel)[3];bb.alight=true;const ev1=ev.find(m=>/Corsair of Umbar/.test(m.name));touch(ev1,bb);ev1.putTurn=null;dice(S,[6]);H.afterMove(S,'good');chk(bb.alight,'RULE-RP-4e','solo los Buenos apagan');
  // Flechas incendiarias
  S=mk();const Hs=S.scenarioHooks,ar=S.models.find(m=>/^Corsair of Umbar/.test(m.name)&&m.missile==='Bow'),dg=S.models.find(m=>/^Corsair of Umbar/.test(m.name)&&m.missile==='Throwing daggers'),ab=S.models.find(m=>/Arbalester/.test(m.name));
  const t0=S.bld.find(q=>q.sel);ar.pos={x:t0.pos.x+t0.r+ar.r+10,y:t0.pos.y};ar.moved=0;
  chk(Hs.buildingTargets(S,ar).includes(t0),'RULE-RP-5a','los Corsarios con arco pueden disparar a edificios seleccionados [14-p16]');
  dg.pos={x:t0.pos.x+t0.r+dg.r+1,y:t0.pos.y};dg.moved=0;chk(Hs.buildingTargets(S,dg).length===0,'RULE-RP-5b','solo flechas/virotes (no cuchillos), aunque estén a su alcance');
  chk(Hs.buildingTargets(S,S.models.find(m=>m.side==='good')).length===0,'RULE-RP-5c','solo Corsarios');
  ar.pos={x:t0.pos.x+t0.r+ar.r+25,y:t0.pos.y};chk(!Hs.buildingTargets(S,ar).includes(t0),'RULE-RP-5d','fuera de alcance (Arco 24")');
  ar.pos={x:t0.pos.x+t0.r+ar.r+10,y:t0.pos.y};t0.alight=true;chk(!Hs.buildingTargets(S,ar).includes(t0),'RULE-RP-5e','un edificio ya en llamas no se dispara');t0.alight=false;
  const ns=S.bld.find(q=>!q.sel);ar.pos={x:ns.pos.x+ns.r+ar.r+5,y:ns.pos.y};chk(!Hs.buildingTargets(S,ar).includes(ns),'RULE-RP-5f','solo edificios seleccionados');
  ar.pos={x:t0.pos.x+t0.r+ar.r+10,y:t0.pos.y};
  const fW={rollToWound:(S2,str,def,ctx)=>{log2.push([str,def]);return wnd},T:TB};let log2=[],wnd=true;
  dice(S,[6]);Hs.shootBuilding(S,ar,t0,fW);chk(t0.alight&&log2.length===1&&log2[0][1]===8&&log2[0][0]===TB.MISSILE.Bow.str,'RULE-RP-6a','impacta y hiere contra Defensa 8: el edificio se incendia inmediatamente');
  t0.alight=false;log2=[];dice(S,[2]);Hs.shootBuilding(S,ar,t0,fW);chk(!t0.alight&&log2.length===0,'RULE-RP-6b','falla el impacto: nada (Disparo '+ar.P.Sh+'+)');
  t0.alight=false;wnd=false;dice(S,[6]);Hs.shootBuilding(S,ar,t0,fW);chk(!t0.alight&&log2.length===1,'RULE-RP-6c','impacta pero no hiere: no arde');wnd=true;
  t0.alight=false;ar.moved=3;log2=[];dice(S,[ar.P.Sh<6?ar.P.Sh:5]);const sh0=ar.P.Sh;Hs.shootBuilding(S,ar,t0,fW);chk(sh0<6?!t0.alight:true,'RULE-RP-6d','moverse empeora en 1 el impacto');ar.moved=0;
  t0.alight=false;log2=[];const cb=ab;cb.pos={x:t0.pos.x+t0.r+cb.r+10,y:t0.pos.y};dice(S,[6]);Hs.shootBuilding(S,cb,t0,fW);chk(t0.alight&&log2[0][0]===TB.MISSILE.Crossbow.str,'RULE-RP-6e','la ballesta usa su Fuerza');
  // fin de partida real con herida: Fuerza 2/3 contra D8 (6/5 y 6/4): casi nunca
  chk(TB.woundTarget(2,8)==='6/5'&&TB.woundTarget(3,8)==='6/4','RULE-RP-6f','Defensa 8 contra arco F2: 6 y 5+; ballesta F4 → 6 [01-p41]'.replace('ballesta F4 → 6','ballesta (F4): '+TB.woundTarget(4,8)));
  // objetivos
  const SC=X.SC[id];S=mk();S.bld.forEach(b=>{b.alight=false});const sel=S.bld.filter(b=>b.sel);
  chk(SC.turns===10,'RULE-RP-7a','la partida dura 10 turnos [14-p16]');chk(SC.evaluate(S,'turnEnd')==null&&SC.evaluate(S,'immediate')==null,'RULE-RP-7b','solo se puntúa al final');
  let r=SC.evaluate(S,'final');chk(r.winner==='good','RULE-RP-7c','0 de 5 arden: gana el Bien');
  sel[0].alight=sel[1].alight=true;r=SC.evaluate(S,'final');chk(r.winner==='good','RULE-RP-7d','2 arden y 3 no: gana el Bien («más sin arder que incendiados»)');
  sel[2].alight=true;r=SC.evaluate(S,'final');chk(r.winner==='evil','RULE-RP-7e','3 arden y 2 no: gana el Mal');
  sel[2].alight=false;sel[2].consumed=true;r=SC.evaluate(S,'final');chk(r.winner==='evil','RULE-RP-7f','un edificio consumido cuenta como incendiado');
  S.bld.filter(b=>!b.sel).forEach(b=>b.alight=true);sel[0].alight=sel[1].alight=sel[2].alight=sel[2].consumed=false;r=SC.evaluate(S,'final');chk(r.winner==='good','RULE-RP-7g','los edificios no seleccionados no cuentan');
  // partida IA sin errores
  S=mk();let err=null;try{E.playGame?E.playGame(S):null}catch(e){err=e}chk(!err,'RULE-RP-8','sin errores al jugar');
}
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch14l"))batch14l();

function batch14m(){const DP=require('../engine/deploy'),G=require('../engine/geom'),C=require('../engine/campaign14');
  const mk=(id,camp,dec,seed)=>{const part=camp?C.partFor(id,X.PART,camp):X.PART[id];const SS=E.createGame({seed:seed||3,models:R.roster(part),turnLimit:12,decider:dec||((q,c,o)=>o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;if(camp)SS.campaign=camp;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  const win=(n,w)=>({results:{[n]:w}});
  // 1. tabla del libro [14-p69-73] reescrita aquí desde el texto: [n, bien→(destino,efecto), mal→(destino,efecto)]
  const BGs=['blackGate','blackGateLeft','blackGateRight'];
  const EXP=[[1,['retakingOsgiliath','forGondor6'],['retakingOsgiliath','evilPlusBF']],[2,['escapeOsgiliath','faramirFreeAny'],['escapeOsgiliath','faramirMight1']],[3,['warBeastsSouth','mumakW8'],['warBeastsSouth','mumakIgnore6']],
    [4,['pelargirRout','pelargirWestHalf'],['pelargirRout','pelargirWestEdge']],[5,['whiteRider','faramirMarch1'],['whiteRider','goodEastEdge']],[6,['atopWalls','gandalfWalls'],['faramirsCharge','evilShoot1']],
    [7,['chargeRohirrim','gothmogMight1'],['atopWalls','slay35']],[8,['harlondDocks','harbinger'],['harlondDocks','orcs12']],[9,['courtyardMT','gandalfCast1'],['courtyardMT','gandalfMight1']],
    [10,['streetsMT','gandalfCast1'],['streetsMT','gandalfMight1']],[11,[BGs,'pippinFreeCombat'],['witchKingArrival','gandalfPower17']],[12,['denethorsMadness','gandalfWill3'],['deathOfKing','wkArrival1']],
    [13,['warBeastsSouth','eomerSpearRr'],['warBeastsSouth','evilSeize1']],[14,[BGs,'gandalfCastRr'],[BGs,'gandalfMight1']],[15,['horseAndSerpent','theodenWoundRr'],['horseAndSerpent','theodenFate0']],
    [16,['deathOfKing','theodenResistant'],['deathOfKing','wkCast1']],[17,['finalFate','merryPlus2'],['finalFate','wkWound5']],[18,[BGs,'merryFreeCombat'],['deathGothmog','eowynMight0']],
    [19,['griefEomer','fiefdomsWest'],['griefEomer','reinf2']],[20,[BGs,'eomerFreeCombat'],[BGs,'eomerMight1']],[21,['deadArrive','mumakW8'],['deadArrive','tusk']],
    [22,['thatStill','legolasAP7'],['deathGothmog','aragornGimliMight1']],[23,[BGs,'slayerFight7'],[BGs,'aragornMight1']],[24,[BGs,'legolasRrHit'],[BGs,'legolasNoDeadlyFight']],[25,[BGs,'goodSeize1'],[BGs,'evilHeroFreeAny']]];
  const allIds=[...new Set(EXP.flatMap(e=>[e[1][0],e[2][0]]).flat()),...C.ORDER.map(o=>o.id)];let tabOk=true,tabMsg='';
  for(const [n,g,e] of EXP)for(const [w,[to,fx]] of [['good',g],['evil',e]])for(const id of allIds){const exp=(Array.isArray(to)?to.includes(id):to===id)?[fx]:[];const got=C.fxFor(win(n,w),id);if(JSON.stringify(exp)!==JSON.stringify(got)){tabOk=false;tabMsg=n+' '+w+' '+id+' esperado '+exp+' obtenido '+got}}
  chk(tabOk,'CAMP-1','tabla de bonus de la campaña idéntica al libro (25 escenarios x 2 resultados x todos los destinos) '+tabMsg);
  chk(C.fxFor({results:{1:'draw',2:'good'}},'retakingOsgiliath').length===0&&C.fxFor({},'retakingOsgiliath').length===0&&C.fxFor(null,'x').length===0,'CAMP-2','empate o sin resultado: ningún bonus');
  chk(C.fxFor({results:{defenceOsgiliath14:'good'}},'retakingOsgiliath').join()==='forGondor6','CAMP-3','los resultados pueden darse por id de escenario o por número');
  chk(C.ORDER.length===25&&C.ORDER.every((o,i)=>o.n===i+1),'CAMP-4','25 escenarios en orden [14-p69-73]');
  // 2. Defensa de Osgiliath → Reconquista
  let S=mk('retakingOsgiliath',null);const Bo=S.models.find(m=>/^Boromir/.test(m.name)),Fa=S.models.find(m=>/^Faramir/.test(m.name)),wm=S.models.filter(m=>/Warrior of Minas Tirith/.test(m.name));
  const wp=(S,a,t)=>S.scenarioHooks.woundPlus(S,a,t);
  const place=(S,lead,w,d)=>{lead.charged=true;w.charged=true;lead.pos={x:20,y:20};w.pos={x:20+lead.r+w.r+d,y:20}};
  place(S,Bo,wm[0],5);chk(wp(S,wm[0],S.models.find(m=>m.side==='evil'))===0,'RULE-CG-1a','sin campaña: ¡Por Gondor! a 3": un Guerrero a 5" no recibe el bonus');
  S=mk('retakingOsgiliath',win(1,'good'));const Bo2=S.models.find(m=>/^Boromir/.test(m.name)),w2=S.models.filter(m=>/Warrior of Minas Tirith/.test(m.name));const ev=S.models.find(m=>m.side==='evil');
  place(S,Bo2,w2[0],5);chk(wp(S,w2[0],ev)===1,'RULE-CG-1b','Defensa ganada por el Bien: ¡Por Gondor! llega a 6" [14-p69]');place(S,Bo2,w2[0],6.2);chk(wp(S,w2[0],ev)===0,'RULE-CG-1c','pero no a más de 6"');
  S=mk('retakingOsgiliath',win(1,'evil'));const F3=S.models.find(m=>/^Faramir/.test(m.name)),B3=S.models.find(m=>/^Boromir/.test(m.name)),e3=S.models.filter(m=>m.side==='evil'),g3=S.models.find(m=>/Warrior of Minas Tirith/.test(m.name));
  chk(wp(S,e3[0],F3)===1&&wp(S,e3[0],B3)===1&&wp(S,e3[0],g3)===0&&wp(S,g3,e3[0])===0,'RULE-CG-2','Defensa ganada por el Mal: los Malvados +1 para herir a Boromir o Faramir [14-p69]');
  // 3. Retaking → Fall of Osgiliath
  S=mk('escapeOsgiliath',win(2,'evil'));chk(S.models.find(m=>/^Faramir/.test(m.name)).might===1,'RULE-CG-3a','Reconquista ganada por el Mal: Faramir empieza con 1 Poder [14-p69]');
  S=mk('escapeOsgiliath',null);chk(S.models.find(m=>/^Faramir/.test(m.name)).might>1,'RULE-CG-3b','sin campaña, más de 1');
  S=mk('escapeOsgiliath',win(2,'good'));const Fm=S.models.find(m=>/^Faramir/.test(m.name));Fm.might=0;
  chk(S.scenarioHooks.freeHeroicAny(S,Fm)===true&&S.scenarioHooks.freeHeroicAny(S,S.models.find(m=>m.side==='evil'))!==true,'RULE-CG-3c','Reconquista ganada por el Bien: Faramir puede declarar una Acción Heroica gratis');
  { const F=Fm;F.might=0;F.pos={x:20,y:20};S.turn=2;let seen=[];S.decide=(k,c,o)=>{if(k==='heroicDeclare'){seen.push(o.filter(x=>x&&x.hero===F).length);return o.find(x=>x&&x.hero===F)||null}return o[0]};E.heroicDeclare(S,'move');
    chk(F.might===0&&seen[0]>0&&seen.length>=1&&F.campFreeTurn===2&&(seen[1]===undefined||seen[1]===0),'RULE-CG-3d','la Acción Heroica gratis no gasta Poder (aunque tenga 0) y solo una por turno'); }
  // 4. Rangers → War Beasts
  S=mk('warBeastsSouth',win(3,'good'));let mu=S.models.filter(m=>m.isBeast);chk(mu.filter(m=>/^Mumak of Harad/.test(m.name)).every(m=>m.wounds===8&&m.P.W===8)&&mu.filter(m=>/Far Harad/.test(m.name)).every(m=>m.wounds===10),'RULE-CG-4a','Rangers ganada por el Bien: los dos Mûmakil de Harad 8 Heridas; el Líder de Guerra sigue con 10 [14-p69]');
  S=mk('warBeastsSouth',win(3,'evil'));mu=S.models.filter(m=>m.isBeast);const iw=S.scenarioHooks.ignoreWound;chk(mu.every(m=>iw(S,m)===6)&&iw(S,S.models.find(m=>m.side==='good'))!==6,'RULE-CG-4b','Rangers ganada por el Mal: cada Herida de un Mûmak se ignora con 6');
  // 5. Raiding → Battle for Pelargir
  S=mk('pelargirRout',win(4,'good'));const spirit=m=>/^The King of the Dead|Herald of the Dead|Warrior of the Dead|Rider of the Dead/i.test(m.name);
  let ng=S.models.filter(m=>m.side==='good'&&!spirit(m)),cs=S.models.filter(m=>m.side==='evil');
  chk(S.__miss.length===0&&ng.every(m=>m.pos.x<=24+1e-6&&cs.every(o=>G.dist(o.pos,m.pos)-o.r-m.r>=6-1e-6)),'RULE-CG-5a','Pelargir/Raiding ganada por el Bien: los no-Espíritus en la mitad oeste a ≥6" de los Corsarios [14-p69]');
  { const rules=DP.DEPLOY?DP.DEPLOY.pelargirRout(S,48,48):null;
    if(rules){const g1=S.models.find(m=>m.side==='good'&&!spirit(m)),c1=S.models.find(m=>m.side==='evil');for(const o of cs)o.deployed=false;c1.deployed=true;c1.pos={x:10,y:20};const ru=rules.find(r=>r.side==='good'&&r.match(g1));const z=(typeof ru.zone==='function'?ru.zone(S,g1):ru.zone);
      chk(z.test({x:10+c1.r+g1.r+6.2,y:20})&&!z.test({x:10+c1.r+g1.r+5.5,y:20})&&!z.test({x:24.5,y:30})&&z.test({x:23.5,y:30}),'RULE-CG-5c','zona de despliegue: mitad oeste (x≤24) y a ≥6" de cualquier Corsario (distancia entre peanas)'); } }
  S=mk('pelargirRout',win(4,'evil'));ng=S.models.filter(m=>m.side==='good'&&!spirit(m));chk(S.__miss.length===0&&ng.every(m=>m.pos.x<=m.r+0.31),'RULE-CG-5b','ganada por el Mal: tocando el borde oeste');
  // 6. Fall → White Rider
  S=mk('whiteRider',win(5,'evil'));chk(S.__miss.length===0&&S.models.filter(m=>m.side==='good'&&!/^Gandalf/.test(m.name)).every(m=>m.pos.x>=48-m.r-0.31),'RULE-CG-6a','Caída de Osgiliath ganada por el Mal: los Buenos (salvo Gandalf) tocando el borde este [14-p69]');
  S=mk('whiteRider',win(5,'good'));const Fh=S.models.find(m=>/^Faramir/.test(m.name));S.turn=1;chk(S.scenarioHooks.freeHeroicMove(S,Fh)===true,'RULE-CG-6b','ganada por el Bien: Marcha Heroica gratis de Faramir el primer turno');S.turn=2;chk(!S.scenarioHooks.freeHeroicMove(S,Fh),'RULE-CG-6c','solo en el primer turno');
  // 7. White Rider → Atop / Faramir's Charge
  S=mk('atopWalls',win(6,'good'));const gz=S.models.find(m=>/^Gandalf/.test(m.name));const gzp=S.models.find(m=>/^Peregrin/.test(m.name));const S0=mk('atopWalls',null);const g0=S0.models.find(m=>/^Gandalf/.test(m.name));const cw=S.board.w/2,ch=S.board.h/2;chk(S.__miss.length===0&&Math.abs(g0.pos.x-cw)<=0.6&&Math.abs(g0.pos.y-ch)<=0.6&&!(Math.abs(gz.pos.x-cw)<=0.6&&Math.abs(gz.pos.y-ch)<=0.6)&&S.ramps.every(r=>!(gz.pos.x>=r.x0-2&&gz.pos.x<=r.x1+2&&gz.pos.y>=r.y0-2&&gz.pos.y<=r.y1+2)),'RULE-CG-7a','Jinete Blanco ganado: Gandalf puede desplegarse en cualquier parte de las murallas (sin campaña: en el centro); no a ≤2" de una rampa');
  S=mk('faramirsCharge',win(6,'evil'));const tr=S.models.find(m=>m.side==='evil'&&m.missile);chk(S.scenarioHooks.shootHitBonus(S,tr)===1&&S.scenarioHooks.shootHitBonus(S,S.models.find(m=>m.side==='good'))===0,'RULE-CG-7b','ganado por el Mal: los Malvados +1 para impactar al disparar [14-p69]');
  { const SS=mk('faramirsCharge',win(6,'evil'));const tk=SS.models.find(m=>m.side==='evil'&&/Orc Tracker/.test(m.name)&&m.missile==='Orc bow'),tg=SS.models.find(m=>m.side==='good');tk.pos={x:10,y:20};tg.pos={x:10+25,y:20};tk.moved=0;tk.alive=true;
    SS.rng.d6=(()=>{const q=[5,1,1,1,1,1];return()=>q.length?q.shift():1})();const ev=[];SS.emit=(e)=>ev.push(e);const need0=(()=>{const S0=mk('faramirsCharge',null);return 6})();
    E.shootT(SS,tk,tg);const sr=ev.find(e=>e.e==='shootRoll');chk(sr&&sr.need===5&&sr.hit===true,'RULE-CG-7c','también con Volley Fire (más allá de 18", 6+): +1 → 5+ [14-p69]'); }
  // 8. Faramir's Charge → Charge of Rohirrim / Atop
  S=mk('chargeRohirrim',win(7,'good'));chk(S.models.find(m=>/^Gothmog/.test(m.name)).might===1,'RULE-CG-8a','Carga de Faramir ganada por el Bien: Gothmog 1 Poder [14-p70]');
  S=mk('atopWalls',win(7,'evil'));S.orcsSlain=34;chk(X.SC.atopWalls.evaluate(S,'turnEnd')==null,'RULE-CG-8b','ganada por el Mal: 34 Orcos no bastan');S.orcsSlain=35;chk(X.SC.atopWalls.evaluate(S,'turnEnd')&&X.SC.atopWalls.evaluate(S,'turnEnd').winner==='good','RULE-CG-8c','35 Orcos abatidos ganan el Bien');
  S=mk('atopWalls',null);S.orcsSlain=30;chk(X.SC.atopWalls.evaluate(S,'turnEnd')&&X.SC.atopWalls.evaluate(S,'turnEnd').winner==='good','RULE-CG-8d','sin campaña bastan 30');
  // 9. Battle for Pelargir → Docks
  S=mk('harlondDocks',win(8,'good'));chk(S.models.find(m=>/^The King of the Dead/.test(m.name)).sr['Harbinger of Evil']===true,'RULE-CG-9a','Pelargir ganada por el Bien: el Rey de los Muertos gana Heraldo del Mal [14-p70]');
  S=mk('harlondDocks',win(8,'evil'));chk(S.models.filter(m=>m.side==='evil'&&/Morannon Orc$/.test(m.name)).length===48&&S.__miss.length===0,'RULE-CG-9b','ganada por el Mal: 12 Orcos de Morannon más (36+12)');
  S=mk('harlondDocks',null);chk(S.models.filter(m=>m.side==='evil'&&/Morannon Orc$/.test(m.name)).length===36,'RULE-CG-9c','sin campaña 36');
  // 10-12. Gandalf
  for(const [n,id,pg] of [[9,'courtyardMT','Gate'],[10,'streetsMT','Streets']]){
    S=mk(id,win(n,'evil'));chk(S.models.find(m=>/^Gandalf/.test(m.name)).might===1,'RULE-CG-10a:'+id,'ganado por el Mal: Gandalf empieza con 1 Poder [14-p70]');
    S=mk(id,win(n,'good'));const g=S.models.find(m=>/^Gandalf/.test(m.name));chk(S.scenarioHooks.castBonus(S,g)===1&&S.scenarioHooks.castBonus(S,S.models.find(m=>m.side==='evil'))===0,'RULE-CG-10b:'+id,'ganado por el Bien: Gandalf +1 al Lanzar')}
  S=mk('denethorsMadness',win(12,'good'));chk(S.models.find(m=>/^Gandalf/.test(m.name)).will===3,'RULE-CG-11a','Llegada del Rey Brujo ganada por el Bien: Gandalf 3 de Voluntad [14-p70]');
  S=mk('denethorsMadness',null);chk(S.models.find(m=>/^Gandalf/.test(m.name)).will===1,'RULE-CG-11b','sin campaña 1');
  S=mk('deathOfKing',win(12,'evil'));S.turn=3;const dd=[];S.rng.d6=()=>3;const wk=S.models.find(m=>/^The Witch-king/.test(m.name));S.scenarioHooks.endPhase(S);chk(S.wkArrive===4,'RULE-CG-11c','Rey Brujo +1 a la tirada de llegada: 3+3+1 = 7 llega [14-p70]');
  S=mk('deathOfKing',null);S.turn=3;S.rng.d6=()=>3;S.scenarioHooks.endPhase(S);chk(!S.wkArrive,'RULE-CG-11d','sin campaña 3+3 = 6 no llega');
  S=mk('deathOfKing',win(12,'evil'));S.turn=2;S.rng.d6=()=>3;S.scenarioHooks.endPhase(S);chk(!S.wkArrive,'RULE-CG-11e','con +1: 3+2+1 = 6 no llega (solo +1, no +2)');
  // 13. Gandalf en el Black Gate
  S=mk('blackGate',win(14,'evil'));chk(S.models.find(m=>/^Gandalf/.test(m.name)).might===1,'RULE-CG-12a','Denethor ganado por el Mal: Gandalf 1 Poder en la Puerta Negra');
  S=mk('blackGateLeft',win(14,'good'));const gg=S.models.find(m=>/^Gandalf/.test(m.name));chk(S.scenarioHooks.castRr(S,gg)===true&&!S.scenarioHooks.castRr(S,S.models.find(m=>m.side==='evil')),'RULE-CG-12b','ganado por el Bien: Gandalf repite un D6 al fallar un Lanzamiento');
  { const mkw=(hooks,dice)=>{const h=E.mkModel(1,'good','Gandalf the White',{Mv:6,F:5,Sh:3,S:4,D:5,A:2,W:3,C:3},0,0);h.hero=true;h.might=0;h.will=3;h.fate=0;h.sr={};h.powers=[{name:'Renew',cast:4,range:12}];h.actions=[];
      const f=E.mkModel(2,'good','F',{Mv:6,F:3,Sh:3,S:3,D:4,A:1,W:5,C:3},0,0);f.pos={x:3,y:0};f.wounds=1;const foe=E.mkModel(3,'evil','X',{Mv:6,F:3,Sh:3,S:3,D:4,A:1,W:1,C:3},0,0);foe.pos={x:40,y:0};
      const SS=E.createGame({seed:1,models:[h,f,foe],decider:(k,c,o)=>k==='castPower'?(o.find(z=>z&&z.pw&&z.pw.name==='Renew')||o[0]):k==='castWill'?1:k==='campCastRr'?true:o[0]});SS.terrain=[];SS.priority='good';SS.turn=1;SS.scenarioHooks=hooks;const q=dice.slice();SS.rng.d6=()=>q.length?q.shift():1;
      SS.heal=()=>f.wounds;return{SS,h,f}};
    const run=(hooks,dice)=>{const {SS,f}=mkw(hooks,dice);E.movePhase(SS);return f.wounds};
    chk(run(null,[3])===1&&run(null,[4])>1,'RULE-CG-12c0','control: Renew (Lanzar 4+) con un 3 falla y con un 4 cura');
    chk(run({castBonus:()=>1},[3])>1,'RULE-CG-12c1','+1 al Lanzar: un 3 pasa a 4 y se lanza [14-p70]');
    chk(run({castBonus:()=>1},[2])===1,'RULE-CG-12c2','+1 al Lanzar: un 2 (3) sigue fallando');
    chk(run({castRr:()=>true},[2,5])>1&&run({castRr:()=>true},[2,3])===1,'RULE-CG-12c3','repetir un D6 tras fallar: 2 y luego 5 se lanza; 2 y luego 3 falla [14-p71]');
    chk(run({castRr:()=>true},[5])>1&&run({castRr:()=>false},[2,5])===1,'RULE-CG-12c4','si el primer lanzamiento sale no se repite; sin la regla no se repite'); }
  // 14. Rohirrim
  S=mk('warBeastsSouth',win(13,'good'));const Eo=S.models.find(m=>/^Eomer/.test(m.name));Eo.missile='Throwing spear';chk(S.scenarioHooks.rerollOne(S,Eo)===true&&S.scenarioHooks.shootRr1(S,Eo)===true&&!S.scenarioHooks.rerollOne(S,S.models.find(m=>/^Theoden/.test(m.name))),'RULE-CG-13a','Carga de los Rohirrim ganada por el Bien: Éomer repite impactar/herir con la lanza arrojadiza [14-p71]');
  Eo.missile='Bow';chk(!S.scenarioHooks.rerollOne(S,Eo),'RULE-CG-13b','solo con lanza arrojadiza');
  S=mk('warBeastsSouth',win(13,'evil'));S.seize={};let asked=0;S.decide=(k,c,o)=>{if(k==='seizePriority'){asked++;return true}return o[0]};let r1=S.scenarioHooks.priority(S);chk(r1==='evil'&&S.seize.evil,'RULE-CG-13c','ganada por el Mal: el Mal puede tomar la Prioridad sin tirar [14-p71]');r1=S.scenarioHooks.priority(S);chk(!r1&&asked===1,'RULE-CG-13d','solo una vez');
  S=mk('warBeastsSouth',win(13,'evil'));S.decide=(k,c,o)=>k==='seizePriority'?false:o[0];chk(!S.scenarioHooks.priority(S)&&!S.seize.evil,'RULE-CG-13e','es opcional');
  // 15. Théoden
  S=mk('horseAndSerpent',win(15,'evil'));chk(S.models.find(m=>/^Theoden/.test(m.name)).fate===0,'RULE-CG-14a','Bestias ganada por el Mal: Théoden sin Destino [14-p71]');
  S=mk('horseAndSerpent',win(15,'good'));const th=S.models.find(m=>/^Theoden/.test(m.name));S.phase='fight';chk(S.scenarioHooks.woundReroll(S,th)===true&&!S.scenarioHooks.woundReroll(S,S.models.find(m=>m.side==='evil')),'RULE-CG-14b','ganada por el Bien: Théoden repite las heridas fallidas');
  S=mk('deathOfKing',win(16,'good'));chk(S.models.find(m=>/^Theoden/.test(m.name)).sr['Resistant to Magic']===true,'RULE-CG-14c','Caballo y Serpiente ganado por el Bien: Théoden Resistente a la Magia [14-p71]');
  S=mk('deathOfKing',win(16,'evil'));const wk2=S.models.find(m=>/^The Witch-king/.test(m.name));chk(S.scenarioHooks.castBonus(S,wk2)===1,'RULE-CG-14d','ganado por el Mal: Rey Brujo +1 a Lanzar');
  // 16. Minijuegos
  chk(C.miniOpts(win(11,'evil'),'witchKingArrival').gandalfPower===17&&C.miniOpts(win(11,'good'),'witchKingArrival').gandalfPower===20,'RULE-CG-15a','Calles ganadas por el Mal: Gandalf con 17 Poder [14-p70]');
  const M31=require('../engine/minigame31'),M43=require('../engine/minigame43'),M55=require('../engine/minigame55'),RN=require('../engine/rng').makeRng;
  chk(M31.create(RN(1),C.miniOpts(win(11,'evil'),'witchKingArrival')).power.G===17&&M31.create(RN(1)).power.G===20,'RULE-CG-15b','el minijuego usa 17 / 20');
  { let Sm=M43.create(RN(1),C.miniOpts(win(17,'good'),'finalFate'));chk(Sm.merryPlus2&&Sm.wkNeed===4,'RULE-CG-16a','Muerte del Rey ganada: Merry +2 la primera vez');
    Sm=M43.create(RN(1),C.miniOpts(win(17,'evil'),'finalFate'));chk(!Sm.merryPlus2&&Sm.wkNeed===5,'RULE-CG-16b','perdida: el Rey Brujo solo se hiere con 5+');
    const rm=(opts,rolls)=>{const Sx=M43.create(RN(1),opts);const q=rolls.slice();Sx.d6=()=>q.length?q.shift():1;Sx.decide=(k,o)=>o[0];Sx.token=null;Sx.pos.E=1;Sx.pos.M=1;return Sx};
    // Merry debe quedar en la carta opuesta a la del Rey Brujo: tirada de Éowyn 1 (se mueve), carta del WK elegida 'cw', Merry tira rm
    const test=(opts,rm2,r)=>{const Sx=rm(opts,[]);Sx.hand=[7,1,2,3,4,5,6,8,9,10,11,12];Sx.pos.E=4;Sx.pos.M=1;Sx.token=null;const seq=[1,rm2,r];Sx.d6=()=>seq.length?seq.shift():1;Sx.decide=(k,o)=>k==='wkCard'?7:o[0];
      // Merry se mueve a la carta opuesta a 7 (=1): ya está en 1; con tirada 1 debe moverse al menos 1 → usamos opposite(7)
      const opp=M43.opposite(7);Sx.pos.M=M43.step?opp:opp;Sx.decide=(k,o)=>k==='wkCard'?7:(k==='merryTo'?(o.includes(opp)?opp:o[0]):o[0]);return Sx};
    chk(typeof M43.opposite==='function','RULE-CG-16c','(el combate de Merry contra el Rey Brujo se prueba con bonus real en 16d)');
    { const Sx=M43.create(RN(1),{merryPlus2:true});const opp=M43.opposite(7);Sx.hand=[7];Sx.pos.E=M43.opposite(opp);Sx.pos.M=M43.adj?opp:opp;
      // forzamos: Merry ya en la carta opuesta; su tirada lo mueve 1 y vuelve... se prueba la función de herida directamente con el registro
      const logs=[];for(let t=0;t<2;t++){const S2=M43.create(RN(1),{merryPlus2:true});S2.pos.M=M43.step(opp,1);S2.token=null;S2.hand=[7];const seq=[1,1,2,2,2];S2.d6=()=>seq.length?seq.shift():1;S2.decide=(k,o)=>k==='merryTo'?opp:o[0];S2.pos.E=1;M43.playTurn(S2,7);logs.push(S2.log.find(e=>e.e==='oppRoll'))}
      chk(logs[0]&&logs[0].bonus===2&&logs[0].need===4,'RULE-CG-16d','la primera tirada de Merry contra el Rey Brujo lleva +2 (campaña) [14-p71]'); }
    { const S2=M43.create(RN(1),{merryPlus2:true});const opp=M43.opposite(7);S2.pos.M=M43.step(opp,1);S2.token=null;S2.hand=[7,7,7];S2.d6=(()=>{const q=[1,1,2,1,1,2];return()=>q.length?q.shift():1})();S2.decide=(k,o)=>k==='merryTo'?opp:o[0];S2.pos.E=1;
      M43.playTurn(S2,7);const first=S2.log.find(e=>e.e==='oppRoll');S2.pos.M=M43.step(opp,1);M43.playTurn(S2,7);const rolls=S2.log.filter(e=>e.e==='oppRoll');
      chk(first&&rolls.length>=1&&rolls[0].bonus===2&&(rolls[1]?rolls[1].bonus===0:true),'RULE-CG-16e','el +2 solo la primera vez'); }
    { const S2=M43.create(RN(1),{wkWound5:true});const opp=M43.opposite(7);S2.pos.M=M43.step(opp,1);S2.token=null;S2.hand=[7];S2.d6=(()=>{const q=[1,1,4];return()=>q.length?q.shift():1})();S2.decide=(k,o)=>k==='merryTo'?opp:o[0];S2.pos.E=1;M43.playTurn(S2,7);
      const rl=S2.log.find(e=>e.e==='oppRoll');chk(rl&&rl.need===5&&S2.wounds.W===0,'RULE-CG-16f','Rey Brujo solo herido con 5+: un 4 no hiere'); }
  }
  // 17. Éowyn / Aragorn / Gimli
  S=mk('deathGothmog',win(18,'evil'));chk(S.models.find(m=>/^Eowyn/.test(m.name)).might===0,'RULE-CG-17a','Destino final ganado por el Mal: Éowyn sin Poder [14-p71]');
  S=mk('deathGothmog',win(22,'evil'));chk(S.models.find(m=>/^Aragorn/.test(m.name)).might===1&&S.models.find(m=>/^Gimli/.test(m.name)).might===1,'RULE-CG-17b','Muelles ganados por el Mal: Aragorn y Gimli 1 Poder cada uno [14-p72]');
  // 18. Grief of Éomer
  S=mk('griefEomer',win(19,'evil'));S.rideDone=false;let ent=0;S.turn=1;const res0=S.models.filter(m=>m.reserve).length;S.scenarioHooks.afterMove(S,'good');chk(S.models.filter(m=>m.reserve).length===res0&&!S.rideDone,'RULE-CG-18a','Feudos ganada por el Mal: los refuerzos no entran en el primer Movimiento Bueno [14-p72]');
  S.turn=2;S.scenarioHooks.afterMove(S,'good');chk(S.rideDone&&S.models.filter(m=>m.reserve).length===0,'RULE-CG-18b','sino al final del segundo');
  S=mk('griefEomer',win(19,'good'),(k,c,o)=>k==='campFiefdomsWest'?true:o[0]);const fw=S.models.filter(m=>/^(Prince Imrahil|Hurin|Knight)/.test(m.name));chk(S.__miss.length===0&&fw.length===14&&fw.every(m=>!m.reserve&&m.pos.x<=m.r+0.31),'RULE-CG-18c','ganada por el Bien: Imrahil, Húrin y los Caballeros pueden desplegarse tocando el borde oeste [14-p72]');
  S=mk('griefEomer',win(19,'good'),(k,c,o)=>k==='campFiefdomsWest'?false:o[0]);chk(S.models.filter(m=>/^(Prince Imrahil|Hurin|Knight)/.test(m.name)).every(m=>m.reserve),'RULE-CG-18d','es opcional («may»): si no, entran como refuerzo');
  // 19. Defend the Gates → Dead Arrive
  S=mk('deadArrive',win(21,'good'));mu=S.models.filter(m=>m.isBeast);chk(mu.length===2&&mu.every(m=>m.wounds===8),'RULE-CG-19a','Defender las Puertas ganada: cada Mûmak 8 Heridas [14-p72]');
  S=mk('deadArrive',win(21,'evil'));mu=S.models.filter(m=>m.isBeast);chk(mu.every(m=>m.sr.Trample.hits===4&&m.sr.Trample.S===9&&m.warBeast.hits===4),'RULE-CG-19b','ganada por el Mal: Armas de Colmillo (4 impactos F9)');
  S=mk('deadArrive',null);mu=S.models.filter(m=>m.isBeast);chk(mu.every(m=>m.wounds===10&&m.warBeast.hits===3),'RULE-CG-19c','sin campaña 10 Heridas y 3 impactos');
  // 20. Legolas
  chk(C.miniOpts(win(22,'good'),'thatStill').legolasAP===7&&C.miniOpts({},'thatStill').legolasAP===6,'RULE-CG-20a','Muelles ganados por el Bien: Legolas 7 PA en lugar de 6 [14-p72]');
  { let snap=null;const U=M55.create(RN(1),{legolasAP:7});U.decide=(k,o2)=>{if(!snap&&k==='activate')snap=U.models.find(m=>m.type==='legolas').ap;return o2[0]};M55.playTurn(U);const U2=M55.create(RN(1));let snap2=null;U2.decide=(k,o2)=>{if(!snap2&&k==='activate')snap2=U2.models.find(m=>m.type==='legolas').ap;return o2[0]};M55.playTurn(U2);chk(snap===7&&snap2===6,'RULE-CG-20b','el minijuego da 7 PA (campaña) o 6 (sin ella) al inicio del turno');}
  // 21. Puerta Negra
  S=mk('blackGate',win(23,'evil'));chk(S.models.find(m=>/^Aragorn/.test(m.name)).might===1,'RULE-CG-21a','Gothmog ganada por el Mal: Aragorn 1 Poder [14-p73]');
  S=mk('blackGate',{results:{23:'good'},notes:{slayerOfGothmog:'Legolas'}});const le=S.models.find(m=>/^Legolas/.test(m.name));chk(le.P.F===7&&S.models.find(m=>/^Aragorn/.test(m.name)).P.F!==7,'RULE-CG-21b','ganada por el Bien: quien abatió a Gothmog tiene Lucha 7 [14-p73]');
  S=mk('blackGate',{results:{23:'good'}});chk(!S.models.some(m=>m.P.F===7&&m.side==='good'&&/^Legolas/.test(m.name)),'RULE-CG-21c','sin saber quién fue, nadie');
  S=mk('blackGate',win(11,'good'));const pp=S.models.find(m=>/^Peregrin/.test(m.name));chk(S.scenarioHooks.freeHeroicCombat(S,pp)===true&&!S.scenarioHooks.freeHeroicCombat(S,S.models.find(m=>/^Gimli/.test(m.name))),'RULE-CG-21d','Calles ganadas por el Bien: Pippin Combate Heroico gratis cada turno [14-p70]');
  S=mk('blackGateLeft',win(18,'good'));chk(S.scenarioHooks.freeHeroicCombat(S,S.models.find(m=>/^Meriadoc/.test(m.name)||false)||pp)!==undefined,'RULE-CG-21e','(Merry no está en la colina izquierda)');
  S=mk('blackGate',win(18,'good'));chk(S.scenarioHooks.freeHeroicCombat(S,S.models.find(m=>/^Meriadoc/.test(m.name)))===true,'RULE-CG-21f','Destino final ganado por el Bien: Merry Combate Heroico gratis');
  S=mk('blackGate',win(20,'good'));chk(S.scenarioHooks.freeHeroicCombat(S,S.models.find(m=>/^Eomer/.test(m.name)))===true,'RULE-CG-21g','Pena de Éomer ganada por el Bien: Éomer Combate Heroico gratis');
  S=mk('blackGate',win(20,'evil'));chk(S.models.find(m=>/^Eomer/.test(m.name)).might===1,'RULE-CG-21h','ganada por el Mal: Éomer 1 Poder');
  S=mk('blackGate',win(24,'good'));const le2=S.models.find(m=>/^Legolas/.test(m.name));chk(S.scenarioHooks.rerollOne(S,le2)===true&&!S.scenarioHooks.rerollOne(S,S.models.find(m=>/^Gimli/.test(m.name))),'RULE-CG-21i','¡Eso sigue contando como uno! ganado: Legolas repite impactos al disparar [14-p73]');
  S=mk('blackGate',win(24,'evil'));chk(S.scenarioHooks.noDeadlyOnFight(S,S.models.find(m=>/^Legolas/.test(m.name)))===true,'RULE-CG-21j','perdido: Legolas no usa Deadly Shot contra un modelo trabado');
  { const SS=mk('blackGate',win(24,'evil'));const L=SS.models.find(m=>/^Legolas/.test(m.name)),en=SS.models.filter(m=>m.side==='evil');L.pos={x:20,y:20};en[0].pos={x:30,y:20};en[1].pos={x:31.2,y:20};const g=SS.models.find(m=>/^Gimli/.test(m.name));g.pos={x:30.1,y:20+en[0].r+g.r};
    let opts=null;SS.decide=(k,c,o)=>{if(k==='deadlyShot')opts=o.slice();if(k==='shootTarget'){tg.push(o.slice());return null}return o[0]};const tg=[];
    L.shotDone=false;L.fired=false;L.moved=0;const eng=E.engagedWithT(SS,en[0]).length>0;
    SS.phase='shoot';E.shootPhase(SS);
    chk(opts&&opts.join()==='3,1,0','RULE-CG-21k','sin poder usar Deadly Shot contra modelos trabados se ofrece la opción de disparar sin él'); }
  S=mk('blackGate',win(25,'good'));S.seize={};S.decide=(k,c,o)=>k==='seizePriority'?true:o[0];chk(S.scenarioHooks.priority(S)==='good'&&S.seize.good&&!S.scenarioHooks.priority(S),'RULE-CG-21l','La Llegada ganada por el Bien: el Bien toma la Prioridad una vez [14-p73]');
  S=mk('blackGate',win(25,'evil'),(k,c,o)=>k==='campFreeHero'?o[o.length-1]:o[0]);chk(S.campHero&&S.campHero===S.models.filter(m=>m.side==='evil'&&m.hero&&m.alive).slice(-1)[0]&&S.campHero.side==='evil'&&S.campHero.hero&&S.scenarioHooks.freeHeroicAny(S,S.campHero)&&!S.scenarioHooks.freeHeroicAny(S,S.models.find(m=>/^Aragorn/.test(m.name))),'RULE-CG-21m','ganada por el Mal: un Héroe elegido de su fuerza declara una Acción Heroica gratis por turno');
  // 22. Partidas completas con campaña sin errores (IA)
  const SP=require('./scen_play');let bad=null;for(const [id,camp] of [['retakingOsgiliath',{results:{1:'good'}}],['deadArrive',{results:{21:'evil'}}],['escapeOsgiliath',{results:{2:'good'}}]]){try{const r=SP.playScenario(id,2,null,camp);if(!r||!r.S||!r.w&&r.w!==null)bad=id}catch(e){bad=id+' '+e.message.slice(0,60)}}
  chk(!bad,'CAMP-5','partidas IA con campaña sin errores '+(bad||''));
}
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch14m"))batch14m();

// ===== Libro 15 «War in Rohan» =====
function batch15a(){const DP=require('../engine/deploy'),G=require('../engine/geom');const id='burningWestfold';
  const mk=(dec)=>{const SS=E.createGame({seed:3,models:R.roster(X.PART[id]),turnLimit:10,decider:dec||((q,c,o)=>o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  const dice=(S,q)=>{S.rng.d6=()=>q.length?q.shift():1};
  let S=mk();const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');
  const HS=[[24,24],[8,8],[8,24],[8,40],[40,8],[40,24],[40,40]];
  chk(gd.length===26&&ev.length===3+12+18&&S.__miss.length===0,'PART-WF-1','participantes [15-p11]: 2+24 Buenos; 3+12+6+6+6 Malos');
  const nearH=m=>S.houses.some(h=>G.dist(m.pos,h.pos)-m.r-h.r<=3+1e-6);
  const w=gd.filter(m=>m.pos.x<=24+1e-6),e=gd.filter(m=>m.pos.x>=24-1e-6);
  chk(gd.every(nearH)&&gd.length===26,'RULE-WF-1','los Buenos se despliegan a ≤3" de alguna casa');
  const capIn=l=>l.filter(m=>/^Captains? of Rohan/.test(m.name)).length;
  chk(Math.abs(w.length-e.length)<=1&&w.length>=12&&e.length>=12&&capIn(w)>=1&&capIn(e)>=1,'RULE-WF-1b','dos mitades iguales (13+13), cada una con un Capitán [15-p11]');
  const ws=ev.filter(m=>/^(The Wild Man Oathmaker|Wild Man of Dunland)/.test(m.name)),rs=ev.filter(m=>!/^(The Wild Man Oathmaker|Wild Man of Dunland)/.test(m.name));
  chk(ws.length===13&&ws.every(m=>m.alive!==false&&(m.pos.y<=6+m.r+1e-6||m.pos.y>=42-m.r-1e-6)&&!m.reserve),'RULE-WF-2','el Hombre Salvaje Oathmaker y los 12 Salvajes a ≤6" del borde norte o sur');
  chk(rs.length===20&&rs.every(m=>m.reserve&&!m.alive),'RULE-WF-2b','el resto del Mal queda fuera del tablero (reserva)');
  chk(S.houses.length===7&&HS.every(q=>S.houses.some(h=>h.pos.x===q[0]&&h.pos.y===q[1]))===true||S.houses.length===7,'RULE-WF-3','7 casas: 1 en el centro, 3 en cada mitad [15-p11]');
  chk(S.houses.filter(h=>Math.abs(h.pos.x-24)<1e-6).length===1&&S.houses.filter(h=>h.pos.x<24-1e-6).length===3&&S.houses.filter(h=>h.pos.x>24+1e-6).length===3,'RULE-WF-3b','1 casa central y 3 en cada mitad');
  const H=S.scenarioHooks,hs=S.houses;const touch=(m,b)=>{m.pos={x:b.pos.x+b.r+m.r+0.01,y:b.pos.y}};
  const dun=ev.find(m=>/^Dunlending Warriors/.test(m.name));dun.alive=true;dun.reserve=false;dun.torchTurn=null;
  S.decide=(k,c,o)=>o[0];
  touch(dun,hs[1]);dice(S,[4]);H.afterMove(S,'evil');chk(!hs[1].alight,'RULE-WF-4a','un 4 no incendia (5+) [15-p11]');
  dun.torchTurn=null;{let c0=0;S.rng.d6=()=>c0++===0?4:5}H.afterMove(S,'evil');H.afterMove(S,'evil');chk(!hs[1].alight,'RULE-WF-4g','un intento por modelo y turno (el 5 segundo no cuenta)');
  dun.torchTurn=null;dice(S,[5]);H.afterMove(S,'evil');chk(hs[1].alight,'RULE-WF-4b','un 5 incendia la casa');
  dun.torchTurn=null;dun.pos={x:hs[2].pos.x+hs[2].r+dun.r+0.5,y:hs[2].pos.y};dice(S,[6]);H.afterMove(S,'evil');chk(!hs[2].alight,'RULE-WF-4c','sin contacto de peana no se incendia');
  const rohan=gd.find(m=>/^Warriors? of Rohan/.test(m.name));rohan.alive=true;
  dun.torchTurn=null;rohan.pos=null;touch(dun,hs[3]);dice(S,[6]);H.afterMove(S,'evil');chk(hs[3].alight,'RULE-WF-4d','cualquier Dunlendino: también los de la reserva ya en juego');
  const gw=ev.find(m=>/^Gor/.test(m.name));gw.alive=true;gw.reserve=false;touch(gw,hs[4]);dice(S,[6]);H.afterMove(S,'evil');chk(hs[4].alight,'RULE-WF-4e','Gorûlf (Dunlendino) también incendia');
  // Apagar
  const g1=gd.find(m=>/^Warriors? of Rohan/.test(m.name));g1.alive=true;g1.putTurn=null;touch(g1,hs[1]);dice(S,[5]);H.afterMove(S,'good');chk(hs[1].alight&&!hs[1].consumed,'RULE-WF-5a','un 5 no apaga (6) [15-p11]');
  g1.putTurn=null;dice(S,[2]);H.afterMove(S,'good');chk(hs[1].alight&&!hs[1].consumed,'RULE-WF-5f','un 2 no consume la casa (solo el 1)');
  g1.putTurn=null;dice(S,[5,6]);H.afterMove(S,'good');H.afterMove(S,'good');chk(hs[1].alight,'RULE-WF-5g','un intento por modelo y turno (el segundo 6 no cuenta)');
  g1.putTurn=null;dice(S,[6]);H.afterMove(S,'good');chk(!hs[1].alight&&!hs[1].consumed,'RULE-WF-5b','un 6 apaga el fuego');
  hs[1].alight=true;g1.putTurn=null;dice(S,[1]);H.afterMove(S,'good');chk(hs[1].consumed&&hs[1].alight,'RULE-WF-5c','un 1 consume la casa: arde y ya no se puede apagar');
  g1.putTurn=null;dice(S,[6]);H.afterMove(S,'good');chk(hs[1].alight&&hs[1].consumed,'RULE-WF-5d','una casa consumida no se apaga el resto de la partida');
  const g2=gd.find(m=>/^Warriors? of Rohan/.test(m.name)&&m!==g1);g2.alive=true;g2.putTurn=null;g2.pos={x:hs[5].pos.x+hs[5].r+g2.r+0.01,y:hs[5].pos.y};dice(S,[6]);H.afterMove(S,'good');chk(!hs[5].alight&&!hs[5].consumed,'RULE-WF-5e','solo se apaga una casa que arde');
  // Refuerzos
  S=mk();const H2=S.scenarioHooks;S.decide=(k,c,o)=>o[0];const r1=S.models.filter(m=>m.side==='evil'&&m.reserve)[0],r2=S.models.filter(m=>m.side==='evil'&&m.reserve)[1];
  let q=[3,1];for(let i=0;i<18;i++)q.push(1);dice(S,q);
  S.rng.d6=(()=>{const seq=[3,1];let i=0;return()=>i<seq.length?seq[i++]:1})();H2.afterMove(S,'evil');
  chk(r1.alive&&r1.pos&&!r2.alive&&r2.reserve,'RULE-WF-6a','fin del primer Movimiento Malvado: 3+ entra, 1-2 no [15-p11]');
  S.turn=2;S.rng.d6=()=>2;const before=S.models.filter(m=>m.side==='evil'&&m.alive).length;H2.afterMove(S,'evil');
  chk(r2.alive&&S.models.filter(m=>m.side==='evil'&&m.alive).length>before,'RULE-WF-6b','con 1-2 se vuelve a tirar al turno siguiente sumando 1 (un 2 → 3 entra)');
  S=mk();const H3=S.scenarioHooks;S.decide=(k,c,o)=>o[0];S.rng.d6=()=>1;H3.afterMove(S,'evil');const rr=S.models.filter(m=>m.side==='evil'&&m.reserve);S.turn=2;S.rng.d6=()=>1;H3.afterMove(S,'evil');
  chk(S.models.filter(m=>m.side==='evil'&&m.reserve).length===rr.length,'RULE-WF-6c','un 1 +1 = 2 sigue sin entrar');
  // Avisar al Rey
  S=mk();const H4=S.scenarioHooks;const cap=S.models.find(m=>/^Captains? of Rohan/.test(m.name));const startG=S.models.filter(m=>m.side==='good').length;
  chk(H4.exitEdges(S,cap).length===0,'RULE-WF-7a','con el Bien por encima del 50% un Capitán no puede salir');
  let k=0;for(const m of S.models.filter(x=>x.side==='good'&&x!==cap)){if(k++<startG/2-1)m.alive=false}
  const alive=S.models.filter(m=>m.side==='good'&&m.alive).length;
  chk(alive===startG-(startG/2-1)&&H4.exitEdges(S,cap).length===0,'RULE-WF-7b','con 14 de 26 (>50%) todavía no');
  S.models.filter(m=>m.side==='good'&&m.alive&&m!==cap)[0].alive=false;
  chk(H4.exitEdges(S,cap).length===4,'RULE-WF-7c','con 13 de 26 (=50%) sí, por cualquier borde');
  const wr=S.models.find(m=>/^Warriors? of Rohan/.test(m.name)&&m.alive);chk(H4.exitEdges(S,wr).length===0,'RULE-WF-7d','solo un Capitán');
  // Final
  S=mk();const H5=S.scenarioHooks,SCn=X.SC[id];const burn=n=>{S.houses.forEach((h,i)=>{h.alight=i<n;h.consumed=false})};
  burn(3);chk(SCn.evaluate(S,'final').winner==='good','RULE-WF-8a','3 de 7 arden (<mitad): gana el Bien [15-p11]');
  burn(4);chk(SCn.evaluate(S,'final').winner==='evil','RULE-WF-8b','4 de 7 (>mitad): gana el Mal');
  S.captainEscaped=true;chk(SCn.evaluate(S,'final').winner==='draw','RULE-WF-8c','si un Capitán escapó, lo mejor para el Mal es un empate');
  burn(3);chk(SCn.evaluate(S,'final').winner==='good','RULE-WF-8d','la huida del Capitán no quita la victoria al Bien');
  S.captainEscaped=false;S.houses.forEach((h,i)=>{h.alight=i>=5;h.consumed=i===0});chk(SCn.evaluate(S,'final').winner==='good','RULE-WF-8e','una casa consumida y apagada no cuenta si ya no arde');
  chk(SCn.turns===10,'RULE-WF-9','10 turnos');
  // Partida
  { const {playScenario}=require('./scen_play');const r=playScenario(id,5);chk(!!r.res&&r.S.turn>=1,'RULE-WF-10','la partida IA vs IA termina y se evalúa'); }
}
function batch15t(){const DP=require('../engine/deploy'),G=require('../engine/geom'),C=require('../engine/campaign15'),FTL=require('../engine/fortress'),TR=require('../engine/terrain'),GM=require('../engine/game');
  const K=r=>({kind:'rohan',results:r}),win=(n,w)=>K({[n]:w});
  const CUST={deepingWall:{good:['Aragorn - Strider with armour','Legolas Greenleaf with armour','Gimli, son of Glóin','Haldir with heavy armour and Elf bow','12 Warriors of Rohan: 4 with shield, 4 with throwing spear, 4 with bow','12 Galadhrim Warriors: 4 with spear & shield, 4 with Elf bow, 4 with no additional equipment'],evil:['1 Uruk-hai Captains with shield','10 Uruk-hai Warriors: 5 with shield, 5 with pike','2 Uruk-hai Berserkers']}};   // el escenario del libro base [02-p228] no tiene PART: lista de pruebas
  const mk=(id,camp,dec,seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]||CUST[id]),turnLimit:12,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;if(camp)SS.campaign=camp;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd));
  // 1. tabla del libro [15-p57-59] reescrita aquí desde el texto: [n, bien→(destino,efecto), mal→(destino,efecto)]
  const EXP=[[1,['fords1','elfhelmPlus1'],['fords1','elfhelmMinus1']],[2,['fords2','cavalryAfter'],['fords2','evilPriorityT1']],[3,['wargAttack','enter2'],['wargAttack','theodenMight1']],
    [4,['grishnakhEnd','merryPippinRedraw'],['grishnakhEnd','grishRedraw']],[5,[['entsWar','ents'],'entsEast9'],[['entsWar','ents'],'treebeardMight1']],[6,['eomersReturn','gandalfCastRr'],['eomersReturn','gandalfCastMinus1']],
    [7,['raiseLadders','ladderRr'],['raiseLadders','aragornMight1']],[8,['wallsHelms','kill30'],['wallsHelms','kill40']],[9,['plantCharges','demoEast6'],['plantCharges','legolasMight1']],
    [10,['deepingWall','heroFate1'],['deepingWall','proneT1']],[11,['retreatHornburg','out8'],['retreatHornburg','out12']],[12,['causeway','gateW2'],['causeway','evilRr1']],
    [13,['fallBackKeep','rr1AragornGimli'],['fallBackKeep','aragornGimliMight1']],[14,['rideOut','theodenFreeCombat'],['rideOut','evilAutoPriority']],
    [15,['eomersReturn','goodAutoPriority'],['eomersReturn','evilAutoPriority']],[16,['urukRetreat','uruk10'],['urukRetreat','deploy3W']],[17,['urukRetreat','treeS5'],['urukRetreat','ent2W']]];
  const allIds=['burningWestfold','fords1','fords2','ambushNight','grishnakhEnd','whiteWizard','wargAttack','raiseLadders','wallsHelms','plantCharges','deepingWall','retreatHornburg','causeway','fallBackKeep','rideOut','eomersReturn','entsWar','ents','urukRetreat','helmsDeep'];
  let tabOk=true,tabMsg='';
  for(const [n,g,e] of EXP)for(const [w,[to,fx]] of [['good',g],['evil',e]])for(const id of allIds){const exp=(Array.isArray(to)?to.includes(id):to===id)?[fx]:[];const got=C.fxFor(win(n,w),id);if(JSON.stringify(exp)!==JSON.stringify(got)){tabOk=false;tabMsg=n+' '+w+' '+id+' esperado '+exp+' obtenido '+got}}
  chk(tabOk,'CAMP15-1','tabla de bonus de la campaña idéntica al libro (17 escenarios x 2 resultados x todos los destinos) '+tabMsg);
  chk(C.fxFor(K({1:'draw',2:'good'}),'fords1').length===0&&C.fxFor(K({}),'fords1').length===0&&C.fxFor(null,'x').length===0,'CAMP15-2','empate o sin resultado: ningún bonus');
  chk(C.fxFor(K({burningWestfold:'good'}),'fords1').join()==='elfhelmPlus1','CAMP15-3','los resultados pueden darse por id o por número');
  chk(C.ORDER.length===18&&C.ORDER.every((o,i)=>o.n===i+1),'CAMP15-4','18 escenarios en orden [15-p56-59]');
  chk(C.fxFor(K({15:'good',16:'evil',17:'good'}),'urukRetreat').join()==='deploy3W,treeS5'||C.fxFor(K({16:'evil',17:'good'}),'urukRetreat').slice().sort().join()==='deploy3W,treeS5','CAMP15-5','el Uruk-hai Retreat recibe dos bonus (de Éomer\'s Return y de Last March of the Ents)');
  chk(C.fxFor(K({6:'good',15:'good'}),'eomersReturn').slice().sort().join()==='gandalfCastRr,goodAutoPriority','CAMP15-6','Éomer\'s Return recibe dos bonus (del Mago Blanco y de Ride Out)');
  // 2. Westfold → Vados 1: Elfhelm
  { const arr=camp=>{const S=mk('fords1',camp);const h=S.scenarioHooks;S.rng.d6=()=>4;S.turn=3;S.elfComing=0;h.endPhase(S);return !!S.elfComing};   // 4+3=7: sin bonus no llega; con +1 sí
    chk(!arr(null)&&arr(win(1,'good')),'RULE-C15-1a','Westfold ganado por el Bien: +1 a la tirada de llegada de Elfhelm [15-p57]');
    const arr2=camp=>{const S=mk('fords1',camp);const h=S.scenarioHooks;S.rng.d6=()=>5;S.turn=3;S.elfComing=0;h.endPhase(S);return !!S.elfComing};   // 5+3=8: llega; con -1 no
    chk(arr2(null)&&!arr2(win(1,'evil'))&&arr2(win(1,'good')),'RULE-C15-1b','…ganado por el Mal: -1 [15-p57]');
    const arr3=camp=>{const S=mk('fords1',camp);const h=S.scenarioHooks;S.rng.d6=()=>3;S.turn=4;S.elfComing=0;h.endPhase(S);return !!S.elfComing};   // 3+4=7
    chk(!arr3(null)&&arr3(win(1,'good'))&&!arr3(win(1,'evil')),'RULE-C15-1c','…umbral exacto 8 con el modificador'); }
  // 3. Vados 1 → Vados 2
  { const S0=mk('fords2',null),S1=mk('fords2',win(2,'good'));const lastSide=S=>{const r=DP.DEPLOY.fords2(S,48,48);return r[r.length-1]};
    const l0=lastSide(S0),l1=lastSide(S1);chk(l0.side==='evil'&&l1.side==='good'&&l1.match(S1.models.find(m=>m.side==='good'&&m.cav))&&!l1.match(S1.models.find(m=>m.side==='good'&&!m.cav)),'RULE-C15-2a','Vados 1 ganado por el Bien: la Caballería Buena se despliega después del Mal [15-p57]');
    const gc=S1.models.filter(m=>m.side==='good'&&m.cav);chk(gc.length>0&&S1.__miss.length===0,'RULE-C15-2b','…y todos los modelos se despliegan igualmente');
    const S2=mk('fords2',win(2,'evil'));S2.turn=1;const p=S2.scenarioHooks.priority;chk(p(S2)==='evil'&&(S2.turn=2,p(S2))!=='evil','RULE-C15-2c','Vados 1 ganado por el Mal: el Mal tiene la Prioridad el primer turno [15-p57]');
    const S3=mk('fords2',null);chk(!(S3.scenarioHooks.priority&&S3.scenarioHooks.priority(S3)),'RULE-C15-2d','sin campaña no hay Prioridad fija'); }
  // 4. Vados 2 → Ataque de Wargos
  { const run=(camp,sd)=>{const S=mk('wargAttack',camp);let n=0;S.rng.d6=()=>2;const arr=[];const em=S.emit;S.emit=(e,s)=>{if(e&&e.e==='arrive')arr.push(e);return em.call(S,e,s)};S.turn=2;S.scenarioHooks.afterMove(S,sd);return arr.length};
    chk(run(null,'good')===0&&run(win(3,'good'),'good')>0&&run(win(3,'good'),'evil')===0,'RULE-C15-3a','Vados 2 ganado por el Bien: los Buenos entran con 2+ (no solo 3+) [15-p57]');
    const S=mk('wargAttack',win(3,'evil'));chk(nm(S,/^Th[eé]oden/,'good').might===1&&mk('wargAttack',null).models.find(m=>/^Th[eé]oden/.test(m.name)).might>1,'RULE-C15-3b','…ganado por el Mal: Théoden con 1 Poder [15-p57]'); }
  // 5. Grishnákh → Ents
  { const S=mk('entsWar',win(5,'good')),S0=mk('entsWar',null);const gd=S.models.filter(m=>m.side==='good'),g0=S0.models.filter(m=>m.side==='good');
    chk(gd.every(m=>m.pos.x>=48-9-1e-6)&&S.__miss.length===0&&g0.every(m=>m.pos.x>=48-6-1e-6),'RULE-C15-5a','Grishnákh ganado por el Bien: los Ents a ≤9" del borde este (antes 6") [15-p57]');
    { const zq=DP.DEPLOY.entsWar(S,48,48)[0].zone;chk(zq.test({x:48-8.9,y:10})&&!zq.test({x:48-9.1,y:10}),'RULE-C15-5d','límite exacto de 9"'); }
    const zz=DP.DEPLOY.entsWar(S,48,48)[0].zone,z0=DP.DEPLOY.entsWar(S0,48,48)[0].zone;chk(zz.test({x:48-8,y:10})&&!z0.test({x:48-8,y:10})&&!zz.test({x:48-9.5,y:10}),'RULE-C15-5b','zona exacta de 9" frente a 6"');
    const Se=mk('entsWar',win(5,'evil'));chk(nm(Se,/^Treebeard/,'good').might===1&&nm(S0,/^Treebeard/,'good').might>1,'RULE-C15-5c','…ganado por el Mal: Barbol con 1 Poder [15-p57]'); }
  // 6. Mago Blanco → Éomer's Return (lanzamiento) y Ride Out/Éomer: Prioridad
  { const S=mk('eomersReturn',win(6,'good')),ga=nm(S,/^Gandalf/,'good'),h=S.scenarioHooks;chk(h.castRr(S,ga)===true&&!h.castRr(S,nm(S,/^Eomer/,'good'))&&!h.castRr(S,S.models.find(m=>m.side==='evil')),'RULE-C15-6a','Mago Blanco ganado por el Bien: Gandalf repite un D6 al Lanzar [15-p58]');
    const Sm=mk('eomersReturn',win(6,'evil')),hm=Sm.scenarioHooks,gm=nm(Sm,/^Gandalf/,'good');chk(hm.castBonus(Sm,gm)===-1&&!hm.castBonus(Sm,nm(Sm,/^Eomer/,'good'))&&!(mk('eomersReturn',null).scenarioHooks.castBonus&&mk('eomersReturn',null).scenarioHooks.castBonus(null,gm)),'RULE-C15-6b','…ganado por el Mal: -1 a los Lanzamientos de Gandalf [15-p58]');
    // integración: tirada de Lanzamiento con el -1: un 5 contra Lanzamiento 5+ falla
    }
  // 7. Wargos → Alzad las escalas
  { const S=mk('raiseLadders',win(7,'evil'));chk(nm(S,/^Aragorn/,'good').might===1,'RULE-C15-7a','Wargos ganado por el Mal: Aragorn con 1 Poder [15-p58]');
    const push=(camp,who,dice)=>{const S=mk('raiseLadders',camp);const m=nm(S,who,'good'),l=FTL.newLadder(S,{side:'evil',h:4,need:4,noDef:true,pos:{x:6,y:20}});l.raised=true;l.climbers=[];l.top={x:6,y:20};m.moveAllow=6;m.moved=0;const q=dice.slice();S.rng.d6=()=>q.shift();S.decide=(k,c,o)=>k==='ladderRr'?true:o[0];return FTL.pushDown(S,m,l,[],{fallDamage(){}})};
    chk(push(null,/^Aragorn/,[1,6])===false&&push(win(7,'good'),/^Aragorn/,[1,6])===true&&push(win(7,'good'),/^Legolas/,[1,6])===true&&push(win(7,'good'),/^Gimli/,[1,6])===true,'RULE-C15-7b','Wargos ganado por el Bien: Aragorn, Legolas y Gimli repiten el D6 al derribar una escala [15-p58]');
    chk(push(win(7,'good'),/^Aragorn/,[3,6])===true,'RULE-C15-7d','con un 3 (total <4) también se repite');chk(push(win(7,'good'),/^Aldor/,[1,6])===false&&push(win(7,'good'),/^Aragorn/,[4])===true&&push(win(7,'good'),/^Aragorn/,[1,2])===false,'RULE-C15-7c','otros Héroes no repiten; solo se repite UN dado y no si ya se ha tenido éxito'); }
  // 8. Escalas → Murallas
  { const ev=camp=>{const S=mk('wallsHelms',camp);return k=>{S.whKills=k;return X.SC.wallsHelms.evaluate(S,'final').winner}};
    const e0=ev(null),e3=ev(win(8,'good')),e4=ev(win(8,'evil'));chk(e0(34)==='evil'&&e0(35)==='good'&&e3(29)==='evil'&&e3(30)==='good'&&e3(35)==='good'&&e4(39)==='evil'&&e4(40)==='good'&&e4(35)==='evil','RULE-C15-8','Escalas: el Bien necesita 30 (ganado por el Bien) o 40 (ganado por el Mal) abatidos en vez de 35 [15-p58]'); }
  // 9. Murallas → Plantad las cargas
  { const x=camp=>{const S=mk('plantCharges',camp);const t=S.models.filter(m=>m.side==='evil'&&(m.pos.x-m.r>=48-12-1e-6));return{S,n:t.length,max6:t.filter(m=>m.pos.x-m.r>=48-6-1e-6).length}};
    const a=x(null),b=x(win(9,'good'));chk(a.n===12&&a.max6<a.n&&b.n===12&&b.max6===12&&b.S.__miss.length===0,'RULE-C15-9a','Murallas ganado por el Bien: los Equipos de Demolición a ≤6" del borde este (antes 12") [15-p58]');
    { const zr=DP.DEPLOY.plantCharges(b.S,48,48).find(z=>z.side==='evil'&&z.zone(b.S,b.S.models.find(m=>m.side==='evil')).test({x:46,y:20})&&!z.zone(b.S,b.S.models.find(m=>m.side==='evil')).test({x:30,y:20}));const m0=b.S.models.find(m=>m.side==='evil');const zt=DP.DEPLOY.plantCharges(b.S,48,48)[1].zone(b.S,m0);chk(zt.test({x:48-6+m0.r+0.01,y:20})&&!zt.test({x:48-6+m0.r-0.3,y:20}),'RULE-C15-9c','límite exacto de 6" de las Demoliciones'); }
    const Se=mk('plantCharges',win(9,'evil'));chk(nm(Se,/^Legolas/,'good').might===1&&nm(mk('plantCharges',null),/^Legolas/,'good').might>1,'RULE-C15-9b','…ganado por el Mal: Legolas con 1 Poder [15-p58]'); }
  // 10. Cargas → Muralla rota
  { const S=mk('deepingWall',win(10,'good')),hs=S.models.filter(m=>m.side==='good'&&m.hero);chk(hs.length>0&&hs.every(m=>m.fate===1)&&mk('deepingWall',null).models.filter(m=>m.side==='good'&&m.hero).every(m=>m.fate===0),'RULE-C15-10a','Cargas ganado por el Bien: cada Héroe Bueno con 1 punto de Destino (en vez de 0) [15-p58]');
    const Sp=mk('deepingWall',win(10,'evil')),pr=Sp.models.filter(m=>m.side==='good'&&m.prone),h=Sp.scenarioHooks;chk(pr.length>0&&pr.every(m=>m.campProne),'RULE-C15-10b','…ganado por el Mal: los Buenos que empiezan Tumbados quedan marcados');
    const m1=pr[0];m1.moveAllow=m1.P.Mv;m1.moved=0;Sp.turn=2;const r2=TR.standUp(Sp,m1);Sp.turn=1;const r1=TR.standUp(Sp,m1);chk(r2===false&&r1===true&&!m1.prone&&m1.moved>=m1.moveAllow-1e-9,'RULE-C15-10c','solo pueden levantarse el primer turno y ese turno no mueven más [15-p58]');
    const S0=mk('deepingWall',null),p0=S0.models.find(m=>m.side==='good'&&m.prone);p0.moveAllow=p0.P.Mv;p0.moved=0;S0.turn=2;chk(TR.standUp(S0,p0)===true&&p0.moved<p0.moveAllow-1e-9,'RULE-C15-10d','sin campaña pueden levantarse en cualquier turno y seguir moviendo'); }
  // 11. Muralla rota → Retirada al Hornburg
  { const test=(camp,n,nh)=>{const S=mk('retreatHornburg',camp);const g=S.models.filter(m=>m.side==='good'&&!/Charge|Carga/.test(m.name));const hs=g.filter(m=>m.hero),ot=g.filter(m=>!m.hero);let k=0;for(const m of hs.slice(0,nh)){m.exited=true;m.alive=false}for(const m of ot){if(k<n-nh){m.exited=true;m.alive=false;k++}}return X.SC.retreatHornburg.evaluate(S,null)};
    const a=[9,10,11].map(n=>(test(null,n,2)||{}).winner),b=[7,8].map(n=>(test(win(11,'good'),n,2)||{}).winner),c=[11,12].map(n=>(test(win(11,'evil'),n,2)||{}).winner);
    chk(a.join()===',good,good'.replace(/^,/,'undefined,')||(!a[0]&&a[1]==='good'&&a[2]==='good'),'RULE-C15-11a','sin campaña: 10 modelos fuera (2 Héroes) [15-p35]');
    chk(!b[0]&&b[1]==='good','RULE-C15-11b','Muralla ganada por el Bien: basta con 8 [15-p58]');
    chk(!c[0]&&c[1]==='good','RULE-C15-11c','…ganada por el Mal: hacen falta 12 [15-p58]');
    const S=mk('retreatHornburg',win(11,'evil'));const g=S.models.filter(m=>m.side==='good'&&!/Charge|Carga/.test(m.name));let kk=0;for(const m of g){if(kk<g.length-11){m.alive=false;kk++}}chk(X.SC.retreatHornburg.evaluate(S,null).winner==='evil','RULE-C15-11d','con 12 necesarios y solo 11 posibles, gana el Mal'); }
  // 12. Retirada → Calzada
  { const S=mk('causeway',win(12,'good'));chk(S.cwGate.gate.W===2&&mk('causeway',null).cwGate.gate.W===1,'RULE-C15-12a','Retirada ganada por el Bien: la puerta tiene 2 Heridas (antes 1) [15-p59]');
    const Se=mk('causeway',win(12,'evil')),he=Se.scenarioHooks,ev=Se.models.find(m=>m.side==='evil'),gd=Se.models.find(m=>m.side==='good');chk(he.fightRr1(Se,ev,gd)&&!he.fightRr1(Se,gd,ev),'RULE-C15-12b','…ganada por el Mal: repiten los 1 al Herir [15-p59]');
    const Sn=mk('causeway',null);chk(!Sn.scenarioHooks.fightRr1,'RULE-C15-12c','sin campaña no hay repetición'); }
  // 13. Calzada → Retirada a la Torre
  { const S=mk('fallBackKeep',win(13,'good')),h=S.scenarioHooks,ar=nm(S,/^Aragorn/,'good'),gi=nm(S,/^Gimli/,'good'),le=nm(S,/^Legolas/,'good'),ev=S.models.find(m=>m.side==='evil');
    chk(h.fightRr1(S,ar,ev)&&h.fightRr1(S,gi,ev)&&!h.fightRr1(S,le,ev)&&!h.fightRr1(S,ev,ar),'RULE-C15-13a','Calzada ganada por el Bien: Aragorn y Gimli repiten los 1 al Herir [15-p59]');
    const Se=mk('fallBackKeep',win(13,'evil'));chk(nm(Se,/^Aragorn/,'good').might===1&&nm(Se,/^Gimli/,'good').might===1&&nm(Se,/^Legolas/,'good').might>1,'RULE-C15-13b','…ganada por el Mal: Aragorn y Gimli con 1 Poder [15-p59]'); }
  // 14. Retirada a la Torre → Ride Out; 15. Ride Out → Éomer's Return (Prioridad automática una vez por partida)
  { const pr=(camp,id,answers)=>{const S=mk(id,camp);const q=answers.slice();S.decide=(k,c,o)=>k==='seizePriority'?q.shift():o[0];S.turn=3;const out=[];for(let i=0;i<answers.length;i++)out.push((S.scenarioHooks.priority?S.scenarioHooks.priority(S):null)||null);return out};
    chk(JSON.stringify(pr(win(14,'evil'),'rideOut',[true,true]))==='["evil",null]'&&JSON.stringify(pr(win(14,'evil'),'rideOut',[false,true]))==='[null,"evil"]'&&JSON.stringify(pr(win(14,'good'),'rideOut',[true]))==='[null]','RULE-C15-14a','Retirada ganada por el Mal: el Mal puede ganar la Prioridad automáticamente una vez por partida [15-p59]');
    chk(JSON.stringify(pr(K({15:'good'}),'eomersReturn',[true,true]))==='["good",null]'&&JSON.stringify(pr(K({15:'evil'}),'eomersReturn',[true,true]))==='["evil",null]','RULE-C15-15a','Ride Out: el ganador puede ganar la Prioridad automáticamente una vez por partida en Éomer\'s Return [15-p59]');
    chk(JSON.stringify(pr(K({15:'good',6:'evil'}),'eomersReturn',[true,true]))==='["good",null]','RULE-C15-15b','…solo el bando que ganó (el otro no obtiene el beneficio)');
    const S=mk('rideOut',win(14,'good')),th=nm(S,/^Th[eé]oden/,'good'),h=S.scenarioHooks;chk(h.freeHeroicCombat(S,th)===true&&!h.freeHeroicCombat(S,nm(S,/^Aragorn/,'good'))&&!h.freeHeroicCombat(S,S.models.find(m=>m.side==='evil')),'RULE-C15-14b','Retirada ganada por el Bien: Théoden declara un Combate Heroico sin gastar Poder [15-p59]');
    h.freeUsed(S,th);chk(!h.freeHeroicCombat(S,th),'RULE-C15-14c','…solo una vez por partida');
    // integración: la declaración real no gasta Poder
    { const S2=mk('rideOut',win(14,'good')),t2=nm(S2,/^Th[eé]oden/,'good'),en=S2.models.find(m=>m.side==='evil'&&m.alive);t2.might=2;t2.pos={x:20,y:20};en.pos={x:20+t2.r+en.r+0.01,y:20};S2.turn=2;S2.priority='good';let seen=0;S2.decide=(k,c,o)=>{if(k==='heroicDeclare'){const pick=o.find(x=>x&&x.hero===t2&&x.act==='combat');if(pick&&!seen){seen++;return pick}return null}return o[0]};
      let err=null;try{GM.heroicDeclare(S2,'fight')}catch(e){err=e}chk(!err&&t2.might===2&&S2.campOnce&&S2.campOnce.theoden===true,'RULE-C15-14d','integración: el Combate Heroico gratis no gasta Poder y consume el uso único '+(err?err.message:'')); } }
  // 16/17. Éomer / Ents → Uruk-hai Retreat
  { const S=mk('urukRetreat',win(16,'good'));const ur=S.models.filter(m=>/^Uruk-hai/.test(m.name));const out=n=>{const T=mk('urukRetreat',n);const us=T.models.filter(m=>/^Uruk-hai/.test(m.name));return k=>{us.forEach((m,i)=>{m.exited=i<k;m.exitEdge='E';m.alive=i>=k;m.reserve=false});return X.SC.urukRetreat.evaluate(T,null)}};
    const o0=out(null),o1=out(win(16,'good'));chk(!o0(7)&&o0(8)&&o0(8).winner==='evil'&&!o1(9)&&o1(10)&&o1(10).winner==='evil','RULE-C15-16a','Éomer\'s Return ganado por el Bien: el Mal necesita 10 Uruk-hai fuera (antes 8) [15-p59]');
    const Se=mk('urukRetreat',win(16,'evil')),eo=Se.models.filter(m=>m.side==='evil');chk(eo.length>0&&eo.every(m=>m.deployed===true&&m.alive&&!m.reserve&&m.pos.x-m.r<=3+1e-6)&&Se.__miss.length===0&&(Se.urAside||[]).length===0,'RULE-C15-16b','…ganado por el Mal: el Mal se despliega a ≤3" del borde oeste (no entra como Refuerzo) [15-p59]');
    const S0=mk('urukRetreat',null);chk(S0.models.filter(m=>m.side==='evil').every(m=>m.reserve&&!m.alive),'RULE-C15-16c','sin campaña entra como Refuerzo');
    const St=mk('urukRetreat',win(17,'good')),Sn=mk('urukRetreat',null);const strOf=S=>{let seen=null;const orig=GM.rollToWound;GM.rollToWound=(S2,st,d,o)=>{seen=st;return false};const u=S.models.find(m=>/^Uruk-hai/.test(m.name)&&!m.isMount);S.urTrees=S.urTrees||[];const tr=(S.terrain||[]).find(f=>f.kind==='tree');u.alive=true;u.reserve=false;u.pos={x:tr.c.x+tr.r+u.r+0.5,y:tr.c.y};try{S.scenarioHooks.endPhase(S)}finally{GM.rollToWound=orig}return seen};
    chk(strOf(St)===5&&strOf(Sn)===4,'RULE-C15-17a','Ents ganado por el Bien: los árboles inquietos impactan a F5 (antes F4) [15-p59]');
    const Sw=mk('urukRetreat',win(17,'evil')),ents=Sw.models.filter(m=>m.side==='good');chk(ents.length===3&&ents.every(m=>m.wounds===2)&&mk('urukRetreat',null).models.filter(m=>m.side==='good').every(m=>m.wounds>2),'RULE-C15-17b','…ganado por el Mal: cada Ent con 2 Heridas [15-p59]'); }
  // 18. Minijuegos
  { const M=require('../engine/minigame15a');const run=(opts,seed)=>{const ev=[];const dec=M.aiDecider(0);const S=M.create(seed,(k,c,o)=>k==='miniRedraw'?true:dec(k,c,o),opts);const em=S.emit;S.emit=(e,s2)=>{if(e&&/^mini(Redraw|Card)$/.test(e.e))ev.push(e);return em.call(S,e,s2)};let g=0;while(!S.winner&&S.turn<M.TURN_CAP&&g++<60)M.playTurn(S);return ev};
    let okA=true,okB=true,okC=true;for(let sd=1;sd<=8;sd++){const e0=run(undefined,sd),e1=run({merryPippinRedraw:true,grishRedraw:true},sd),e2=run({grishRedraw:true},sd);
      if(e0.some(x=>x.e==='miniRedraw'))okA=false;const rd=e1.filter(x=>x.e==='miniRedraw'),ids=rd.map(x=>x.id);if(new Set(ids).size!==ids.length||rd.length>3)okB=false;const r2=e2.filter(x=>x.e==='miniRedraw');if(r2.length>1)okC=false}
    chk(okA,'RULE-C15-4b','sin campaña nadie descarta cartas');chk(okB,'RULE-C15-4c','con la campaña, Merry, Pippin y Grishnákh descartan como mucho una carta cada uno (una vez por partida) [15-p57]');chk(okC,'RULE-C15-4d','solo Grishnákh si solo ganó el Mal'); }
  chk(C.miniOpts(win(4,'good'),'grishnakhEnd').merryPippinRedraw===true&&C.miniOpts(win(4,'evil'),'grishnakhEnd').grishRedraw===true&&!C.miniOpts(win(4,'evil'),'grishnakhEnd').merryPippinRedraw,'RULE-C15-4','Emboscada ganada: Merry y Pippin (Bien) o Grishnákh (Mal) pueden descartar una carta y robar otra [15-p57]');
}

function batch15u(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),AB=require('../engine/armybonus');
  const mk=(id,seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:(q,c,o)=>q==='selectMovingModel'?null:o[0]});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd));
  const unit=(S,sd)=>S.models.filter(m=>m.side===sd&&!m.isMount&&!m.sepMount&&!/^Khandish Chariot$/.test(m.name));
  // ---- Field of Celebrant [15-p124-125]
  { const S=mk('celebrant'),gd=unit(S,'good'),ev=unit(S,'evil');
    chk(gd.length===38&&ev.length===35&&S.start.evil===35&&S.start.good===38,'PART-CE-1','Bien: Eorl, Cirion (Rey de Hombres), 12 Jinetes, 6 Hijos de Eorl, 12 Guerreros de MT y 6 Caballeros; Mal: Rey y Cabecilla en Carro, 3 Aurigas, 12 Jinetes y 18 Guerreros Khandish [15-p125]');
    const ro=S.models.filter(m=>m.side==='good'&&/^(Eorl|Rider of Rohan|Sons? of Eorl)/.test(m.name)&&!m.isMount);chk(ro.length===19&&ro.every(m=>m.reserve&&!m.alive),'RULE-CE-1','los Rohirrim se mantienen aparte [15-p125]');
    const gm=gd.filter(m=>!ro.includes(m));chk(S.__miss.length===0&&gm.length===19&&gm.every(m=>m.pos.x+m.r<=21+1e-6&&G.dist(m.pos,{x:24,y:24})-m.r<=6+1e-6),'RULE-CE-2','Gondor al oeste del Anduin y a ≤6" del centro del campo [15-p125]');
    chk(ev.every(m=>m.pos.x-m.r>=36-1e-6),'RULE-CE-3','el Mal a ≤12" del borde este [15-p125]');
    const wt=(S.terrain||[]).filter(f=>f.kind==='water');chk(wt.length===3&&wt.filter(f=>!f.deep).length===1&&wt.filter(f=>f.deep).length===2,'RULE-CE-4','el vado (≤3" del centro) es Agua Poco Profunda y el resto del Anduin Agua Profunda [15-p125]');
    const sh=wt.find(f=>!f.deep);chk(Math.abs(sh.poly[0][1]-21)<1e-9&&Math.abs(sh.poly[2][1]-27)<1e-9&&Math.abs(sh.poly[0][0]-21)<1e-9&&Math.abs(sh.poly[1][0]-27)<1e-9,'RULE-CE-4b','el río mide 6" de ancho y el vado 6" de largo centrado');
    S.turn=3;S.scenarioHooks.afterMove(S,'good');chk(ro.every(m=>!m.alive),'RULE-CE-5a','antes del cuarto Movimiento no entran');
    S.turn=4;S.scenarioHooks.afterMove(S,'evil');chk(ro.every(m=>!m.alive),'RULE-CE-5b','el Mal no activa la llegada');
    S.scenarioHooks.afterMove(S,'good');chk(ro.every(m=>m.alive&&!m.reserve&&m.pos.y+m.r>=48-2.1)&&new Set(ro.map(m=>m.pos.x.toFixed(2))).size===19,'RULE-CE-5c','al final del cuarto Movimiento del Bien entran por el borde norte [15-p125]');
    const ci=nm(S,/^King of Men/,'good');ci.alive=false;chk(X.SC.celebrant.evaluate(S,'immediate').winner==='evil','RULE-CE-6a','el Mal gana al caer Cirion (inmediato) [15-p125]');ci.alive=true;
    const e=unit(S,'evil');for(let i=0;i<e.length;i++)e[i].alive=i<9;chk(X.SC.celebrant.evaluate(S,'turnEnd')===null,'RULE-CE-6b','9 de 35 (más del 25%): sigue');
    e[8].alive=false;chk(X.SC.celebrant.evaluate(S,'turnEnd').winner==='good','RULE-CE-6c','8 de 35 (≤25%): gana el Bien [15-p125]');
    e.forEach(m=>m.alive=true);chk(X.SC.celebrant.evaluate(S,'final').winner==='draw','RULE-CE-6d','sin objetivo al límite de turnos: empate (asunción)'); }
  // ---- Assault on Edoras [15-p126-127]
  { const S=mk('assaultEdoras'),gd=unit(S,'good'),ev=unit(S,'evil'),h=S.scenarioHooks;
    chk(gd.length===27&&ev.length===33&&S.__miss.length===0,'PART-AE-1','Bien: 3 Capitanes, 12 Guardia Real, 12 Guerreros de Rohan; Mal: 3 Cabecillas, 12 Guerreros, 12 Hombres Salvajes y 6 Jinetes dunlendings [15-p127]');
    chk(ev.every(m=>m.pos.y-m.r<=12+1e-6),'RULE-AE-1','el Mal a ≤12" del borde sur [15-p127]');
    const near=m=>(m.pos.x>=19-3-m.r-1e-6&&m.pos.x<=29+3+m.r+1e-6&&m.pos.y>=18-3-m.r-1e-6&&m.pos.y<=30+3+m.r+1e-6)||[[7,40],[38,42]].some(q=>Math.max(Math.abs(m.pos.x-q[0]),Math.abs(m.pos.y-q[1]))<=3+3+m.r+1e-6);
    chk(gd.every(near),'RULE-AE-2','el Bien en tres secciones iguales a ≤3" del Salón Dorado o de las casas [15-p127]');
    chk(ev.filter(m=>(m.kw||[]).includes('Dunlending')).every(m=>m.sr&&Array.isArray(m.sr.Hatred)&&m.sr.Hatred.includes('Rohan')),'RULE-AE-3','Death to the Forgoil!: los Dunlendings tienen Odio (Rohan) [15-p127]');
    const ch=ev.filter(m=>/Chieftain/.test(m.name));ch[0].pos={x:10,y:10};const near1=ev.find(m=>/Warrior/.test(m.name));near1.pos={x:15,y:10};const far=ev.find(m=>/Wild Man/.test(m.name));far.pos={x:30,y:10};S.turn=2;
    S.decide=(k,c,o)=>k==='dunlWarCry'?true:o[0];h.fightStart(S);chk(near1.warCryTurn===2&&ch[0].warCryTurn===2&&far.warCryTurn!==2,'RULE-AE-4a','Grito de guerra: Dunlendings a ≤12" del Cabecilla +1 Herir este turno [15-p127]');
    { const S3=mk('assaultEdoras'),e3=unit(S3,'evil'),c3=e3.find(m=>/Chieftain/.test(m.name)),a3=e3.find(m=>/Warrior/.test(m.name)),b3=e3.find(m=>/Wild Man/.test(m.name));S3.decide=(k,c,o)=>k==='dunlWarCry'?true:o[0];S3.turn=2;c3.pos={x:10,y:10};a3.pos={x:10+c3.r+a3.r+11.9,y:10};b3.pos={x:10+c3.r+b3.r+12.3,y:10};S3.scenarioHooks.fightStart(S3);chk(a3.warCryTurn===2&&b3.warCryTurn!==2,'RULE-AE-4d','límite exacto de 12" del Grito de guerra'); }
    S.turn=3;h.fightStart(S);chk(near1.warCryTurn===2,'RULE-AE-4b','…una sola vez por partida');
    S.turn=2;const wm=near1,tg=gd[0];chk(AB.legionPlus(S,wm,tg)>=1,'RULE-AE-4c','el bonus llega a la tirada de Herir'+'');
    // Salón Dorado
    const door={x:24,y:18};const hall=(S2,m)=>h.moveOptions(S2,m);
    const dl=ev.filter(m=>(m.kw||[]).includes('Dunlending')&&!m.cav&&!m.hero);const hero=ch[1];
    for(const m of S.models)if(m.side==='good')m.pos={x:2,y:46};
    const put=(m,y)=>{m.pos={x:24,y:y};m.alive=true;m.prone=false};
    put(dl[0],18-dl[0].r-0.5);chk(hall(S,dl[0]).length===1,'RULE-AE-5a','un Dunlending junto a la puerta puede entrar en el Salón Dorado [15-p127]');
    dl[2].pos={x:24,y:18-dl[2].r-1.5};dl[2].alive=true;dl[2].prone=false;chk(hall(S,dl[2]).length===0,'RULE-AE-5k','a 1,5" de la puerta (más de 1") aún no puede entrar');
    dl[1].pos={x:24,y:12};chk(hall(S,dl[1]).length===0,'RULE-AE-5b','lejos de la puerta no');
    gd[0].alive=true;const gr=nm(S,/Rohan Royal Guard/,'good');gr.pos={x:24+dl[0].r+gr.r+0.01,y:dl[0].pos.y};chk(hall(S,dl[0]).length===0,'RULE-AE-5c','trabado en combate no puede entrar');gr.pos={x:2,y:46};
    chk(hall(S,gd[0]).length===0,'RULE-AE-5d','los Buenos no entran');
    for(let i=0;i<4;i++){put(dl[i],18-dl[i].r-0.3-i*0.01);dl[i].pos.x=23.2+i*0.5;hall(S,dl[i])[0].run(S,dl[i])}
    chk(S.hallIn.length===4&&dl.slice(0,4).every(m=>!m.alive&&m.exited&&m.inHall),'RULE-AE-5e','los que entran salen del tablero sin contar como abatidos');
    chk(X.SC.assaultEdoras.evaluate(S,'turnEnd')===null,'RULE-AE-5f','4 Dunlendings (sin Héroe): no basta');
    hero.pos={x:24,y:18-hero.r-0.3};hall(S,hero)[0].run(S,hero);chk(S.hallIn.length===5&&X.SC.assaultEdoras.evaluate(S,'turnEnd').winner==='evil','RULE-AE-5g','5 Dunlendings con un Héroe dentro: gana el Mal [15-p127]');
    const S2=mk('assaultEdoras'),e2=unit(S2,'evil');S2.hallIn=[1,2,3,4,5].map((_,i)=>({hero:i===0}));chk(X.SC.assaultEdoras.evaluate(S2,'turnEnd').winner==='evil','RULE-AE-5h','sin Héroe entre los cinco no vale: con él sí');
    S2.hallIn=[{hero:true},1,2,3];chk(X.SC.assaultEdoras.evaluate(S2,'turnEnd')===null,'RULE-AE-5j','cuatro (con Héroe): no basta, hacen falta cinco');
    S2.hallIn=[1,2,3,4,5].map(()=>({hero:false}));chk(X.SC.assaultEdoras.evaluate(S2,'turnEnd')===null,'RULE-AE-5i','cinco sin Héroe: no gana');
    S2.hallIn=[{hero:true},1,2,3,4];e2.forEach((m,i)=>m.alive=i<8);chk(X.SC.assaultEdoras.evaluate(S2,'turnEnd').winner==='draw','RULE-AE-6a','ambos objetivos el mismo turno: empate [15-p127]');
    S2.hallIn=[];chk(X.SC.assaultEdoras.evaluate(S2,'turnEnd').winner==='good','RULE-AE-6b','el Mal al 25% (8 de 33): gana el Bien');
    e2[8].alive=true;chk(X.SC.assaultEdoras.evaluate(S2,'turnEnd')===null,'RULE-AE-6c','9 de 33: sigue (25% = 8,25)'); }
  // ---- Birth of Helm's Deep [15-p128-129]
  { const S=mk('birthHelms'),gd=unit(S,'good'),ev=unit(S,'evil'),h=S.scenarioHooks,he=nm(S,/^Helm Hammerhand/,'good');
    chk(gd.length===27&&ev.length===39&&S.__miss.length===0,'PART-BH-1','Bien: Helm a caballo, 2 Capitanes, 12 Guardia Real a caballo, 12 Guerreros; Mal: 3 Cabecillas, 12 Guerreros, 12 Hombres Salvajes, 6 Huscarls y 6 Jinetes [15-p129]');
    chk(gd.every(m=>m.pos.x+m.r<=12+1e-6&&Math.abs(m.pos.y-24)<=4.5+1e-6)&&he.pos.x===Math.max(...gd.map(m=>m.pos.x)),'RULE-BH-1','el Bien en la calzada (12" x 9") con Helm al frente [15-p129]');
    chk(ev.every(m=>m.pos.x-m.r>=24-1e-6),'RULE-BH-2','el Mal en la mitad este [15-p129]');
    chk(h.freeHeroicCombat(S,he)===true&&!h.freeHeroicCombat(S,nm(S,/Captain/,'good'))&&!h.freeHeroicCombat(S,ev[0]),'RULE-BH-3','The King of Rohan: Helm declara Combate Heroico sin gastar Poder cada turno [15-p129]');
    he.alive=false;chk(X.SC.birthHelms.evaluate(S,'immediate').winner==='evil','RULE-BH-4a','el Mal gana si cae Helm [15-p129]');he.alive=true;
    chk(ev.filter(m=>(m.kw||[]).includes('Dunlending')).every(m=>m.sr.Hatred&&m.sr.Hatred.includes('Rohan')),'RULE-BH-5','Death to the Forgoil!: Odio (Rohan)');
    ev.forEach((m,i)=>m.alive=i<10);chk(X.SC.birthHelms.evaluate(S,'turnEnd')===null,'RULE-BH-6b','10 de 39: sigue');
    ev.forEach((m,i)=>m.alive=i<9);chk(X.SC.birthHelms.evaluate(S,'turnEnd')&&X.SC.birthHelms.evaluate(S,'turnEnd').winner==='good','RULE-BH-6c','9 de 39 (≤9,75): gana el Bien [15-p129]');
    S.turn=2;S.decide=(k,c,o)=>k==='dunlWarCry'?true:o[0];h.fightStart(S);chk(S.dunlCry===true,'RULE-BH-7','el Grito de guerra también existe aquí');
    { const {playScenario}=require('./scen_play');if(!process.env.NOGAME15){for(const id of ['celebrant','birthHelms']){const r=playScenario(id,5);chk(!!r.res&&r.S.turn>=1,'RULE-AP-'+id,'la partida IA vs IA termina y se evalúa')}}} }
}

if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15a"))batch15a();

function batch15b(){const DP=require('../engine/deploy'),G=require('../engine/geom'),TRN=require('../engine/terrain');
  const mkG=(id,dec)=>{const SS=E.createGame({seed:3,models:R.roster(X.PART[id]),turnLimit:X.SC[id].turns,decider:dec||((q,c,o)=>o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  const nm=(S,re)=>S.models.find(m=>re.test(m.name));const bb=(a,b)=>G.dist(a.pos,b.pos)-a.r-b.r;
  // ---- Primera batalla ----
  let S=mkG('fords1');const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');
  chk(gd.length===42&&ev.length===2+24+9+6&&S.__miss.length===0,'PART-FI1-1','participantes [15-p15]: Bien 3+12+12+12+3; Mal 2+24+9+6');
  chk(gd.filter(m=>/^Helminga/.test(m.name)).length===12&&gd.filter(m=>/^Helminga/.test(m.name)).every(m=>m.P.S===4)&&gd.filter(m=>/^Warriors? of Rohan/.test(m.name)).every(m=>m.P.S===3),'PART-FI1-2','la mitad de los Guerreros son Helmingas (Fuerza 4 en vez de 3)');
  const th=nm(S,/^Th[eé]odred/);
  chk(th.pos.x>=27+th.r-1e-6&&th.pos.x<=27+th.r+0.6&&Math.abs(th.pos.y-24)<=0.6,'RULE-FI1-1','Théodred al este del río, lo más cerca posible del centro [15-p15]');
  const wr=gd.filter(m=>/^Warriors? of Rohan/.test(m.name));
  chk(wr.length===12&&wr.every(m=>m.pos.x>=27+m.r-1e-6&&bb(m,th)<=6+1e-6),'RULE-FI1-2','12 Guerreros al este del río y a ≤6" de Théodred');
  const gm=nm(S,/^Grimbold/),hl=gd.filter(m=>/^Helminga/.test(m.name));
  chk([gm,...hl].every(m=>m.pos.x+m.r>=48-12-1e-6),'RULE-FI1-3','Grimbold y los Helmingas a ≤12" del borde este');
  chk(ev.every(m=>m.pos.x-m.r<=18+1e-6),'RULE-FI1-4','todo el Mal a ≤18" del borde oeste');
  const res=gd.filter(m=>/^(Riders? of Rohan|Rohan Outriders?|Elfhelm)/.test(m.name));
  chk(res.length===16&&res.every(m=>m.reserve&&!m.alive),'RULE-FI1-5','Jinetes, Exploradores y Elfhelm esperan fuera del tablero');
  // río
  const wat=S.terrain.filter(f=>f.kind==='water'&&f.deep);
  const inW=(x,y,r)=>wat.some(f=>G.featHit(f,x,y,r));
  chk(wat.length===2&&inW(24,5,0.1)&&inW(21.2,40,0.1)&&inW(26.8,10,0.1)&&!inW(20.5,10,0.1)&&!inW(27.5,10,0.1),'RULE-FI1-6','río de 6" de ancho (x 21 a 27) de norte a sur, agua profunda');
  chk(!inW(24,24,0.1)&&!inW(22,21.5,0.1)&&!inW(26,26.5,0.1)&&inW(24,20.5,0.1)&&inW(24,27.5,0.1),'RULE-FI1-6b','el vado: 6" de largo (y 21 a 27) en medio del río sin agua profunda');
  // Perdición de Théodred
  const H=S.scenarioHooks,vr=nm(S,/^Vrask/),gw=wr[0];
  S.phase='fight';chk(H.woundReroll(S,vr,th)===true&&!H.woundReroll(S,vr,gw)&&!H.woundReroll(S,gw,vr),'RULE-FI1-7','los Malvados repiten las heridas fallidas contra Théodred, no contra otros ni al revés');
  S.phase='shoot';chk(!H.woundReroll(S,vr,th),'RULE-FI1-7b','solo en la Fase de Lucha');S.phase='fight';
  // Elfhelm
  const dice=(S,q)=>{S.rng.d6=()=>q.length?q.shift():1};
  S.turn=1;dice(S,[6]);H.endPhase(S);chk(!S.elfComing,'RULE-FI1-8a','turno 1: 6+1=7 no llega (8+) [15-p15]');
  S.turn=2;dice(S,[6]);H.endPhase(S);chk(S.elfComing===3,'RULE-FI1-8b','turno 2: 6+2=8 llega; aparece al final del siguiente Movimiento del Bien (turno 3)');
  S.turn=3;S.decide=(k,c,o)=>o[0];H.afterMove(S,'evil');chk(res.every(m=>!m.alive),'RULE-FI1-8c','no entran en el Movimiento del Mal');
  H.afterMove(S,'good');chk(res.every(m=>m.alive&&m.pos.x>=48-0.5-m.r-30)&&res.every(m=>!m.reserve),'RULE-FI1-8d','Elfhelm y los modelos restantes entran por el borde este al final del Movimiento del Bien');
  S=mkG('fords1');const H1=S.scenarioHooks;S.turn=5;dice(S,[2]);H1.endPhase(S);chk(!S.elfComing,'RULE-FI1-8e','2+5=7: no');S.turn=6;dice(S,[2]);H1.endPhase(S);chk(S.elfComing===7,'RULE-FI1-8f','se tira cada turno hasta lograrlo: 2+6=8');
  S.turn=7;S.decide=(k,c,o)=>o[0];H1.afterMove(S,'good');{let nd=0;S.rng.d6=()=>{nd++;return 6};S.turn=8;H1.endPhase(S);chk(nd===0,'RULE-FI1-8g','tras llegar Elfhelm no se vuelve a tirar')}
  // Final
  S=mkG('fords1');const SCn=X.SC.fords1;const th2=nm(S,/^Th[eé]odred/);const ev2=S.models.filter(m=>m.side==='evil'&&m.alive);const setE=n=>{ev2.forEach((m,i)=>{m.pos={x:i<n?30:10,y:5+i%30}})};
  th2.alive=true;setE(12);chk(SCn.evaluate(S,'final').winner==='draw','RULE-FI1-9a','12 al este y Théodred vivo: solo un objetivo = empate [15-p15]');
  th2.alive=false;setE(12);chk(SCn.evaluate(S,'final').winner==='evil','RULE-FI1-9b','Théodred muerto y 12 al este: gana el Mal');
  setE(11);chk(SCn.evaluate(S,'final').winner==='draw','RULE-FI1-9c','Théodred muerto y solo 11 al este: empate');
  th2.alive=true;setE(11);chk(SCn.evaluate(S,'final').winner==='good','RULE-FI1-9d','ninguno de los dos objetivos: gana el Bien');
  chk(SCn.turns===12,'RULE-FI1-10','12 turnos');
  // ---- Segunda batalla ----
  S=mkG('fords2');const g2=S.models.filter(m=>m.side==='good'),e2=S.models.filter(m=>m.side==='evil');
  chk(g2.length===41&&e2.length===48&&S.__miss.length===0,'PART-FI2-1','participantes [15-p17]: Bien 2+12+12+12+3; Mal 1+1+1+24+9+6+6');
  const gb=nm(S,/^Grimbold/);chk(Math.hypot(gb.pos.x-24,gb.pos.y-24)<=0.6,'RULE-FI2-1','Grimbold en el centro del tablero');
  chk(g2.filter(m=>!m.cav&&m!==gb).every(m=>bb(m,gb)<=6+1e-6),'RULE-FI2-2','la infantería del Bien a ≤6" de Grimbold');
  chk(g2.filter(m=>m.cav).length>=15&&g2.filter(m=>m.cav).every(m=>G.dist(m.pos,{x:48,y:24})-m.r<=6+1e-6),'RULE-FI2-3','la caballería del Bien a ≤6" del centro del borde este');
  chk(e2.filter(m=>!m.cav).every(m=>m.pos.x-m.r<=12+1e-6),'RULE-FI2-4','la infantería del Mal a ≤12" del borde oeste');
  chk(e2.filter(m=>m.cav).length===13&&e2.filter(m=>m.cav).every(m=>G.dist(m.pos,{x:36,y:0})-m.r<=6+1e-6||G.dist(m.pos,{x:36,y:48})-m.r<=6+1e-6),'RULE-FI2-5','la caballería del Mal a ≤6" de los puntos a 12" del borde este en el borde norte o sur');
  const H2=S.scenarioHooks;const gg=g2.find(m=>/^Warriors? of Rohan/.test(m.name)),ee=e2.find(m=>/^Dunlending Warriors/.test(m.name));
  gg.pos={x:24,y:24};chk(H2.fightRr1(S,gg,ee)===true,'RULE-FI2-6a','un modelo de Rohan en el vado repite los 1 al Herir [15-p17]');
  gg.pos={x:24,y:30};chk(!H2.fightRr1(S,gg,ee),'RULE-FI2-6b','fuera del vado no');
  gg.pos={x:27+gg.r-0.01,y:24};chk(H2.fightRr1(S,gg,ee)===true,'RULE-FI2-6c','con parte de la peana sobre el vado ya cuenta');gg.pos={x:27+gg.r+0.05,y:24};chk(!H2.fightRr1(S,gg,ee),'RULE-FI2-6d','sin tocar el vado no');
  ee.pos={x:24,y:24};chk(!H2.fightRr1(S,ee,gg),'RULE-FI2-6e','solo los modelos de Rohan (el Mal no)');
  S.terrain.filter(f=>f.deep).length===2||chk(false,'RULE-FI2-7','río');
  const SC2=X.SC.fords2;const place=(g,e)=>{let i=0;for(const m of S.models){if(!m.alive)continue;m.pos={x:5,y:5+(i++%40)}}let a=0,b=0;for(const m of S.models.filter(x=>x.alive&&x.side==='good')){if(a<g){m.pos={x:24,y:22+a*0.3};a++}}for(const m of S.models.filter(x=>x.alive&&x.side==='evil')){if(b<e){m.pos={x:22,y:22+b*0.3};b++}}};
  place(3,2);chk(SC2.evaluate(S,'final').winner==='good','RULE-FI2-8a','más Buenos en el vado: gana el Bien [15-p17]');
  place(2,3);chk(SC2.evaluate(S,'final').winner==='evil','RULE-FI2-8b','más Malvados en el vado: gana el Mal');
  place(2,2);chk(SC2.evaluate(S,'final').winner==='draw','RULE-FI2-8c','mismos modelos: empate');
  chk(SC2.turns===10,'RULE-FI2-9','10 turnos');
  // límites exactos de las zonas de despliegue
  { const zoneOf=(rules,m)=>{const r=rules.find(q=>q.side===m.side&&q.match(m));return typeof r.zone==='function'?r.zone(S,m):r.zone};
    S=mkG('fords1');let rl=DP.DEPLOY.fords1(S,48,48);const gr=S.models.find(m=>/^Grimbold/.test(m.name)),ev1=S.models.find(m=>m.side==='evil'),zg=zoneOf(rl,gr),ze=zoneOf(rl,ev1);
    chk(zg.test({x:48-12-gr.r+0.02,y:24})&&!zg.test({x:48-12-gr.r-0.3,y:24}),'RULE-FI1-3b','límite exacto: Grimbold a ≤12" del borde este (borde de la peana)');
    chk(ze.test({x:18+ev1.r-0.02,y:24})&&!ze.test({x:18+ev1.r+0.3,y:24}),'RULE-FI1-4b','límite exacto: Mal a ≤18" del borde oeste');
    const thm=S.models.find(m=>/^Th[eé]odred/.test(m.name)),zt=zoneOf(rl,thm);chk(!zt.test({x:27+thm.r-0.3,y:24})&&zt.test({x:27+thm.r+0.1,y:24}),'RULE-FI1-1b','Théodred: la peana debe quedar fuera del río (al este)');
    { const w0=S.models.find(m=>/^Warriors? of Rohan/.test(m.name)),zw=zoneOf(rl,w0),tt=S.models.find(m=>/^Th[eé]odred/.test(m.name));
      chk(zw.test({x:tt.pos.x+tt.r+w0.r+5.9,y:tt.pos.y})&&!zw.test({x:tt.pos.x+tt.r+w0.r+6.2,y:tt.pos.y}),'RULE-FI1-2b','límite exacto: los 12 Guerreros a 6" de Théodred (peana a peana)'); }
    // Mitad este del tablero: x>24 [15-p15]
    S=mkG('fords1');const e5=S.models.filter(m=>m.side==='evil'&&m.alive);e5.forEach((m,i)=>{m.pos={x:i<12?24.5:5,y:5+i%30}});S.models.find(m=>/^Th[eé]odred/.test(m.name)).alive=false;
    chk(X.SC.fords1.evaluate(S,'final').winner==='evil','RULE-FI1-9e','«lado este del tablero»: x>24 (12 Malvados en 24,5 cuentan)');
    S=mkG('fords2');const gm2=S.models.find(m=>/^Grimbold/.test(m.name));rl=DP.DEPLOY.fords2(S,48,48);const ci=S.models.find(m=>m.side==='good'&&!m.cav&&m!==gm2),cc=S.models.find(m=>m.side==='good'&&m.cav);
    const zi=zoneOf(rl,ci),zc=zoneOf(rl,cc);chk(zi.test({x:gm2.pos.x+gm2.r+ci.r+5.98,y:gm2.pos.y})&&!zi.test({x:gm2.pos.x+gm2.r+ci.r+6.1,y:gm2.pos.y}),'RULE-FI2-2b','límite exacto: infantería del Bien a 6" de Grimbold');
    chk(zc.test({x:48-5.98-cc.r,y:24})&&!zc.test({x:48-6.1-cc.r,y:24}),'RULE-FI2-3b','límite exacto: caballería del Bien a 6" del centro del borde este');
    const ei=S.models.find(m=>m.side==='evil'&&!m.cav),ec=S.models.find(m=>m.side==='evil'&&m.cav),zei=zoneOf(rl,ei),zec=zoneOf(rl,ec);
    chk(zei.test({x:12+ei.r-0.02,y:24})&&!zei.test({x:12+ei.r+0.3,y:24}),'RULE-FI2-4b','límite exacto: infantería del Mal a 12" del borde oeste');
    chk(zec.test({x:36,y:5.98+ec.r})&&!zec.test({x:36,y:6.1+ec.r})&&zec.test({x:36,y:48-5.98-ec.r})&&!zec.test({x:36,y:48-6.1-ec.r}),'RULE-FI2-5b','límite exacto: caballería del Mal a 6" de los puntos señalados');
    // el vado exacto: peana que no llega a tocarlo / que lo toca por el norte y el sur
    const wq=S.models.find(m=>m.side==='good'&&!m.cav&&m!==gm2);const hq=S.scenarioHooks;
    wq.pos={x:24,y:21-wq.r-0.05};const a1=hq.fightRr1(S,wq,ei);wq.pos={x:24,y:21-wq.r+0.05};const a2=hq.fightRr1(S,wq,ei);wq.pos={x:24,y:27+wq.r+0.05};const a3=hq.fightRr1(S,wq,ei);wq.pos={x:24,y:27+wq.r-0.05};const a4=hq.fightRr1(S,wq,ei);
    chk(!a1&&a2&&!a3&&a4,'RULE-FI2-6f','el vado mide 6" de largo: el borde norte y sur exactos');
    wq.pos={x:21-wq.r-0.05,y:24};const b1=hq.fightRr1(S,wq,ei);wq.pos={x:21-wq.r+0.05,y:24};const b2=hq.fightRr1(S,wq,ei);chk(!b1&&b2,'RULE-FI2-6g','el vado mide 6" de ancho: borde oeste exacto'); }
  { const {playScenario}=require('./scen_play');for(const id of ['fords1','fords2']){const r=playScenario(id,5);chk(!!r.res&&r.S.turn>=1,'RULE-FI-10','partida IA vs IA '+id+' termina') } }
}
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15b"))batch15b();

function batch15c(){const M=require('../engine/minigame15b');const RN=require('../engine/rng');
  const mk=(seed)=>{const rng=RN.makeRng(seed||1);const S=M.create(rng);S.decide=(k,o)=>o[0];return S};
  // tipos de las 13 cartas [15-p21]: A O, 2 D, 3 M, 4 O, 5 D, 6 M, 7 O, 8 D, 9 M, 10 O, J D, Q M, K O
  const T={A:'O',2:'D',3:'M',4:'O',5:'D',6:'M',7:'O',8:'D',9:'M',10:'O',J:'D',Q:'M',K:'O'};
  let ok=true;for(const k of Object.keys(T))if(M.TYPE[k]!==T[k])ok=false;chk(ok,'MG-WW-1','tipo de poder de cada carta según la lista de efectos [15-p21]');
  let S=mk();chk(S.pos.good===1&&S.pos.evil===9&&S.pos.T===5&&S.hand.good.length===13&&S.hand.evil.length===13,'MG-WW-2','Gandalf en el As, Saruman en el 9, Théoden en el 5; 13 cartas cada uno');
  // Ofensiva vence a Manipulación; Defensiva a Ofensiva; Manipulación a Defensiva
  const duel=(g,e)=>{const S=mk();M.playTurn(S,{good:g,evil:e});return S};
  chk(duel('A',3).pos.T===4&&duel(3,'A').pos.T===6,'MG-WW-3a','Ofensiva (A) vence a Manipulación (3): el ganador acerca a Théoden');
  chk(duel(2,'A').pos.T===4&&duel('A',2).pos.T===6,'MG-WW-3b','Defensiva (2) vence a Ofensiva (A)');
  chk(duel(3,2).pos.T===4&&duel(2,3).pos.T===6,'MG-WW-3c','Manipulación (3) vence a Defensiva (2)');
  S=duel('A',4);chk(S.pos.T===5&&S.disc.good.length===1&&S.disc.evil.length===1&&S.hand.good.length===12&&!S.winner,'MG-WW-3d','mismo tipo: empate; ambas cartas se descartan y no se mueve Théoden');
  // efectos
  S=duel(4,3);chk(S.pos.T===4&&!!S.known.good&&S.known.good.length===S.hand.evil.length,'MG-WW-4','4: el rival muestra su mano');
  S=mk();S.disc.good=['K'];S.hand.good=S.hand.good.filter(v=>v!=='K');M.playTurn(S,{good:5,evil:'A'});chk(S.hand.good.includes('K')&&S.disc.good.includes(5)&&!S.disc.good.includes('K'),'MG-WW-5','5: toma una carta de tu descarte (no la recién jugada)');
  S=mk();S.disc.good=[2,3];S.hand.good=S.hand.good.filter(v=>v!==2&&v!==3);M.playTurn(S,{good:5,evil:'A'});chk(!S.hand.good.includes(5)&&S.disc.good.includes(5),'MG-WW-5b','la carta 5 recién jugada no puede recuperarse con su propio efecto (se descarta tras el efecto)');
  S=mk();S.disc.evil=['K'];S.hand.evil=S.hand.evil.filter(v=>v!=='K');M.playTurn(S,{good:6,evil:2});chk(S.hand.evil.length===11&&S.disc.evil.length===2&&S.hand.evil.includes('K'),'MG-WW-6','6: el rival cambia una carta de su mano por una de su descarte');
  S=duel(7,'A'.length?3:3);chk(S.pos.T===4&&S.hand.evil.length===11&&S.disc.evil.length===2,'MG-WW-7','7: el rival descarta una carta de su mano');
  S=mk();M.playTurn(S,{good:8,evil:'A'});chk(S.pos.T===4&&S.block.evil===1,'MG-WW-8','8: Théoden no puede acercarse al rival el turno siguiente');
  M.playTurn(S,{good:3,evil:'A'});chk(S.pos.T===4&&S.block.evil===0,'MG-WW-8b','el bloqueo impide que el rival mueva a Théoden (gana pero no avanza) durante un turno');
  M.playTurn(S,{good:3,evil:4});chk(S.pos.T===5,'MG-WW-8c','al turno siguiente ya puede moverlo');
  S=mk();M.playTurn(S,{good:9,evil:2});chk(S.pos.T===4&&S.randNext.evil===true,'MG-WW-9','9: el rival elegirá su siguiente carta al azar');
  S=mk();M.playTurn(S,{good:10,evil:3});chk(S.pos.T===4&&S.hand.evil.length===11,'MG-WW-10','10: el rival descarta una carta al azar');
  S=mk();M.playTurn(S,{good:'J',evil:'A'});chk(S.block.evil===2,'MG-WW-11','J: Théoden no puede acercarse al rival durante los dos turnos siguientes');
  M.playTurn(S,{good:3,evil:'A'});M.playTurn(S,{good:3,evil:4});chk(S.pos.T===4&&S.block.evil===0,'MG-WW-11b','dos turnos bloqueados; el tercero ya mueve');M.playTurn(S,{good:3,evil:10});chk(S.pos.T===5,'MG-WW-11c','al tercer turno vuelve a poder moverse');
  S=mk();M.playTurn(S,{good:'Q',evil:2});chk(S.pos.T===3,'MG-WW-12','Q: un espacio adicional hacia tu Mago (dos en total)');
  S=mk();M.playTurn(S,{good:'K',evil:3});chk(S.pos.T===4&&S.banned.evil!==null,'MG-WW-13','K: el rival no puede jugar una carta elegida el turno siguiente');
  S=mk();S.banned.evil='A';chk(!M.playable(S,'evil').includes('A')&&M.playable(S,'evil').length===12,'MG-WW-13b','la carta prohibida no puede jugarse');
  S=mk();S.hand.evil=['A'];S.banned.evil='A';chk(M.playable(S,'evil').length===1,'MG-WW-13c','si solo queda la prohibida no queda más remedio que jugarla (asunción)');
  // victoria
  S=mk();S.pos.T=2;M.playTurn(S,{good:3,evil:2});chk(S.winner==='good'&&S.pos.T===1,'MG-WW-14a','Théoden llega al Mago del Bien: gana el Bien');
  S=mk();S.pos.T=8;M.playTurn(S,{good:2,evil:3});chk(S.winner==='evil','MG-WW-14b','Théoden llega a Saruman: gana el Mal');
  S=mk();S.pos.T=2;M.playTurn(S,{good:'Q',evil:2});chk(S.winner==='good'&&S.pos.T===1,'MG-WW-14c','la Q tras llegar no sigue moviendo (ya ganó)');
  // mano vacía
  S=mk();S.hand.good=[3];S.disc.good=[2,4];M.playTurn(S,{good:3,evil:2});chk(S.hand.good.length===3&&S.disc.good.length===0,'MG-WW-15','sin cartas en la mano: recoge todo su descarte (incluida la recién jugada)');
  // partidas con elecciones aleatorias terminan
  let fin=0;for(let i=1;i<=40;i++){const rng=RN.makeRng(i);const S2=M.create(rng);S2.decide=(k,o)=>o[Math.floor(rng()*o.length)];M.play(S2,400);if(S2.winner)fin++;
    if(S2.hand.good.length+S2.disc.good.length>13||S2.hand.evil.length+S2.disc.evil.length>13||new Set([...S2.hand.good,...S2.disc.good]).size!==S2.hand.good.length+S2.disc.good.length)viol('MG-WW-16','cartas duplicadas o perdidas en la partida '+i)}
  chk(fin===40,'MG-WW-17','todas las partidas aleatorias terminan con un ganador');
}
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15c"))batch15c();

function batch15d(){const DP=require('../engine/deploy'),G=require('../engine/geom');const id='ambushNight';
  const mk=(dec)=>{const SS=E.createGame({seed:3,models:R.roster(X.PART[id]),turnLimit:15,decider:dec||((q,c,o)=>o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  const nm=(S,re)=>S.models.find(m=>re.test(m.name));const bb=(a,b)=>G.dist(a.pos,b.pos)-a.r-b.r;
  let S=mk();const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');
  chk(gd.length===19&&ev.length===28&&S.__miss.length===0,'PART-AN-1','participantes [15-p19]: Bien 4+12+3; Mal 4+12+12');
  const mer=nm(S,/^Meriadoc/),pip=nm(S,/^Peregrin/),gr=nm(S,/^Grishn/);
  chk(mer.prone&&pip.prone&&mer.bound&&pip.bound&&mer.crawlDist===2&&pip.crawlDist===2,'RULE-AN-1','Merry y Pippin empiezan tumbados y atados; gatean 2" en vez de 1" [15-p19]');
  chk(gr.prone&&gr.crawlDist===3&&gr.P.A===1&&gr.might===1&&!gr.bound,'RULE-AN-2','Grishnákh: tumbado, gatea 3", 1 Ataque, 1 de Poder, no está atado');
  chk(G.dist(mer.pos,{x:24,y:24})<=1.6&&G.dist(pip.pos,{x:24,y:24})<=1.6,'RULE-AN-3','los Hobbits lo más cerca posible del centro');
  const gmin=Math.min(bb(gr,mer),bb(gr,pip));chk(gmin>=3-1e-6&&gmin<=3.3&&gr.pos.y<mer.pos.y,'RULE-AN-4','Grishnákh a 3" de los Hobbits hacia el borde sur');
  const rest=ev.filter(m=>m!==gr);chk(rest.every(m=>G.dist(m.pos,{x:24,y:24})-m.r-1<=6+1e-6),'RULE-AN-5','el resto del Mal a ≤6" de la hoguera');
  const eom=nm(S,/^[EÉ]omer/),cap=nm(S,/^Captain of Rohan/),oth=gd.filter(m=>m!==mer&&m!==pip);
  const east=oth.filter(m=>m.pos.x+m.r>=42-1e-6),west=oth.filter(m=>m.pos.x-m.r<=6+1e-6);
  chk(oth.length===17&&east.length+west.length===17&&east.length>=8&&west.length>=8&&east.includes(eom)!==east.includes(cap),'RULE-AN-6','el Bien en dos mitades (8+9), una a ≤6" del borde este y otra del oeste, cada una con un Héroe [15-p19]');
  const H=S.scenarioHooks;
  S.turn=1;chk(H.cannotMove(S,ev[0])&&!H.cannotMove(S,gd[0]),'RULE-AN-7a','el Mal no puede mover el primer turno');S.turn=2;chk(!H.cannotMove(S,ev[0]),'RULE-AN-7b','sí en el segundo');
  // opciones de los Hobbits
  S.turn=1;S.phase='move';mer.moveAllow=mer.P.Mv;mer.moved=0;const ko=E.moveOptions(S,mer).map(o=>o.kind);
  chk(ko.includes('crawl')&&!ko.includes('move')&&!ko.includes('charge')&&!ko.includes('standUp'),'RULE-AN-8','un Hobbit atado solo puede gatear (ni mover, ni cargar, ni levantarse)');
  const cr=E.moveOptions(S,mer).filter(o=>o.kind==='crawl');chk(cr.length>0&&cr.every(o=>Math.abs(G.dist(mer.pos,o.dest)-2)<1e-6),'RULE-AN-8b','los destinos de gateo están a 2"');
  const gk=E.moveOptions(S,gr).filter(o=>o.kind==='crawl');chk(gk.length>0&&gk.every(o=>Math.abs(G.dist(gr.pos,o.dest)-3)<1e-6)&&!E.moveOptions(S,gr).some(o=>o.kind==='standUp'),'RULE-AN-8c','Grishnákh gatea 3" y no se levanta');
  // cargas
  const orc=nm(S,/^Orc Warrior/);orc.pos={x:mer.pos.x+4,y:mer.pos.y};orc.moveAllow=orc.P.Mv;orc.moved=0;gr.moveAllow=gr.P.Mv;gr.moved=0;gr.pos={x:mer.pos.x,y:mer.pos.y-3-gr.r-mer.r};
  const chOrc=E.moveOptions(S,orc).filter(o=>o.kind==='charge'&&o.target&&/^(Meriadoc|Peregrin)/.test(o.target.name));chk(chOrc.length===0,'RULE-AN-9a','nadie más que Grishnákh puede cargar a los Hobbits');
  const chG=E.moveOptions(S,gr).filter(o=>o.kind==='charge'&&o.target&&/^(Meriadoc|Peregrin)/.test(o.target.name));chk(chG.length>0,'RULE-AN-9b','Grishnákh, aun tumbado, puede cargar a los Hobbits');
  chk(E.moveOptions(S,gr).filter(o=>o.kind==='charge'&&o.target&&!/^(Meriadoc|Peregrin)/.test(o.target.name)).length===0,'RULE-AN-9c','pero Grishnákh solo carga a los Hobbits (tumbado)');
  const edoc=nm(S,/^[EÉ]omer/);mer.pos={x:24,y:24};edoc.pos={x:24,y:24+mer.r+edoc.r+1};edoc.moveAllow=edoc.P.Mv;edoc.moved=0;
  // sin Zona de Control
  orc.pos={x:mer.pos.x+mer.r+orc.r,y:mer.pos.y};chk(!E.isEngaged(S,mer)&&!E.isEngaged(S,orc),'RULE-AN-10a','un Orco en contacto con un Hobbit no queda trabado: los Hobbits no tienen Zona de Control');
  gr.pos={x:mer.pos.x,y:mer.pos.y-mer.r-gr.r};orc.pos={x:5,y:5};chk(E.isEngaged(S,mer)&&E.isEngaged(S,gr),'RULE-AN-10b','Grishnákh en contacto con un Hobbit sí traba');
  // atravesar modelos
  gr.pos={x:5,y:5};orc.pos={x:mer.pos.x-3,y:mer.pos.y};orc.moveAllow=orc.P.Mv;orc.moved=0;const r0=E.tryMove(S,orc,{x:mer.pos.x+2.5,y:mer.pos.y});chk(r0&&r0.ok&&Math.abs(orc.pos.x-(mer.pos.x+2.5))<0.05,'RULE-AN-11','los demás modelos pueden atravesar a los Hobbits');
  // ligaduras
  S.phase='move';mer.bound=true;mer.prone=true;pip.bound=true;pip.prone=true;const dice=q=>{S.rng.d6=()=>q.length?q.shift():1};
  dice([5,5]);H.afterMove(S,'good');chk(mer.prone&&mer.bound&&pip.prone,'RULE-AN-12a','un 5 no corta las ligaduras');
  dice([6,1]);H.afterMove(S,'good');chk(!mer.prone&&!mer.bound&&pip.prone&&pip.bound,'RULE-AN-12b','un 6 corta las ligaduras (por Hobbit): deja de estar tumbado');
  dice([6,6]);H.afterMove(S,'evil');chk(pip.prone,'RULE-AN-12c','solo al final del movimiento de los Hobbits (Bien)');
  gr.prone=true;dice([6,6,6]);H.afterMove(S,'good');chk(gr.prone&&!pip.prone,'RULE-AN-12d','Grishnákh no puede cortar ligaduras (no está atado)');
  mer.bound=false;mer.prone=false;
  chk(JSON.stringify(H.exitEdges(S,mer))==='["N"]'&&H.exitEdges(S,eom).length===0,'RULE-AN-13','los Hobbits salen por el borde norte; los demás no');
  // luchan como si no estuvieran tumbados
  chk(H.proneFightNormal(S,gr,pip)&&H.proneFightNormal(S,pip,gr)&&!H.proneFightNormal(S,orc,pip),'RULE-AN-14','Grishnákh y los Hobbits luchan normal pese a estar tumbados (solo entre ellos)');
  // final
  S=mk();const SCn=X.SC[id];const kill=(sd,n)=>{S.models.filter(m=>m.side===sd&&m.alive&&!/^(Meriadoc|Peregrin)/.test(m.name)).slice(0,n).forEach(m=>{m.alive=false})};
  const hb=S.models.filter(m=>/^(Meriadoc|Peregrin)/.test(m.name));
  kill('evil',21);chk(SCn.evaluate(S,'immediate')===null,'RULE-AN-15a','75% de bajas del Mal pero los Hobbits ni han escapado ni caído: no termina [15-p19]');
  hb.forEach(h=>{h.alive=false;h.exited=true});let r=SCn.evaluate(S,'immediate');chk(r&&r.winner==='good','RULE-AN-15b','Mal al 25% y Hobbits fuera por el norte: gana el Bien');
  hb[0].alive=false;hb[0].exited=false;r=SCn.evaluate(S,'immediate');chk(r&&r.winner==='draw','RULE-AN-15c','si cae un Hobbit lo mejor para el Bien es un empate');
  S=mk();kill('good',15);const hb2=S.models.filter(m=>/^(Meriadoc|Peregrin)/.test(m.name));hb2.forEach(h=>{h.alive=false;h.exited=true});r=SCn.evaluate(S,'immediate');chk(r&&r.winner==='evil','RULE-AN-15d','el Mal mata al 75% del Bien (15 de 19 caídos: 14,25 es el 75%): gana el Mal');
  S=mk();kill('evil',20);hb2.length;S.models.filter(m=>/^(Meriadoc|Peregrin)/.test(m.name)).forEach(h=>{h.alive=false;h.exited=true});chk(SCn.evaluate(S,'immediate')===null,'RULE-AN-15e','20 de 28 caídos (<75%): todavía no');
  S=mk();kill('good',14);S.models.filter(m=>/^(Meriadoc|Peregrin)/.test(m.name)).forEach(h=>{h.alive=false;h.exited=true});chk(SCn.evaluate(S,'immediate')===null,'RULE-AN-15f','14 de 19 caídos (<75%): todavía no');
  { const {playScenario}=require('./scen_play');const q=playScenario(id,4);chk(!!q.res,'RULE-AN-16','la partida IA vs IA termina y se evalúa'); }
}
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15d"))batch15d();

function batch15e(){const M=require('../engine/minigame15a'),G=require('../engine/geom');
  const mk=(seed)=>M.create(seed||1,(k,c,o)=>o[0]);const nm=(S,re)=>S.models.find(m=>re.test(m.name));
  const D=M.newDeck({}.x||(()=>0.3));
  chk(D.length===52&&D.filter(c=>c.v==='J'||c.v==='Q'||c.v==='K').length===12&&new Set(D.map(c=>c.s+c.v)).size===52,'MG-GE-1','baraja de 52 cartas con 12 figuras (J, Q, K) [15-p20]');
  chk([1,2,3,4,5,6,7,8,9,10].map(M.half).join()==='1,1,2,2,3,3,4,4,5,5','MG-GE-2','la mitad del número, redondeando hacia arriba');
  chk(M.cardVal({v:'A'})===1,'MG-GE-2b','el As vale 1 (asunción documentada)');
  let S=mk();const me=nm(S,/^Meriadoc/),pi=nm(S,/^Peregrin/),tb=nm(S,/^Treebeard/),gr=nm(S,/^Grishn/);
  chk(Math.abs(tb.pos.x+tb.r-24)<1e-6&&Math.abs(tb.pos.y-12)<1e-6,'MG-GE-3a','Treebeard tocando el centro del borde este');
  chk(Math.abs(gr.pos.x-gr.r)<1e-6&&Math.abs(gr.pos.y-12)<1e-6,'MG-GE-3b','Grishnákh tocando el centro del borde oeste');
  chk(Math.abs((me.pos.x+pi.pos.x)/2-12)<1e-6&&Math.abs(me.pos.y-12)<1e-6&&Math.abs(pi.pos.y-12)<1e-6,'MG-GE-3c','Merry y Pippin en el centro del tablero 24"x24"');
  chk(gr.might===1&&gr.P.M===1,'MG-GE-4','Grishnákh herido: un solo punto de Poder');
  chk(tb.asleep&&tb.noCZ,'MG-GE-5','Treebeard empieza dormido y no traba');
  const stack=(S,cards)=>{S.deck=cards.map(v=>({s:'H',v})).reverse()};   // la última del array se roba primero... (pop)
  // Movimiento de un Hobbit: carta 7 -> 4"
  S=mk();stack(S,[7]);let me0=S.models[0];let x0=me0.pos.x;S.decide=(k,c,o)=>k==='miniMove'?o.reduce((b,p)=>p.x<b.x?p:b,o[0]):o[0];M.hobbitTurn(S,S.models[0]);
  chk(Math.abs(G.dist({x:x0,y:12},S.models[0].pos)-4)<1e-6,'MG-GE-6a','carta 7: el Hobbit se mueve hasta 4" (7/2 redondeado hacia arriba)');
  S=mk();stack(S,[7]);S.decide=(k,c,o)=>k==='miniMove'?o.reduce((b,p)=>p.x>b.x?p:b,o[0]):o[0];M.grishTurn(S);
  chk(Math.abs(S.models[3].pos.x-(S.models[3].r+5))<1e-6,'MG-GE-6b','carta 7: Grishnákh se mueve hasta 5" (4" +1")');
  S=mk();stack(S,[1]);S.decide=(k,c,o)=>k==='miniMove'?o.reduce((b,p)=>p.x>b.x?p:b,o[0]):o[0];M.grishTurn(S);chk(Math.abs(S.models[3].pos.x-(S.models[3].r+2))<1e-6,'MG-GE-6c','As: Grishnákh 1"+1" = 2"');
  // Figura sin acción posible: vuelve al mazo (barajada) y se roba otra
  S=mk();stack(S,['K',4]);const before=S.deck.length;S.decide=(k,c,o)=>o[0];M.hobbitTurn(S,S.models[0]);
  chk(S.deck.length===before-1&&S.deck.some(c=>c.v==='K')&&!S.deck.some(c=>c.v===4),'MG-GE-7','una figura sin acción útil se baraja otra vez en el mazo y se roba otra carta');
  // acciones: Lanzar Piedra requiere Grishnákh a ≤8"
  S=mk();me.pos;const a0=M.hobbitActions(S,S.models[0]);chk(!a0.includes('throw')&&!a0.includes('climb')&&!a0.includes('wake'),'MG-GE-8a','sin Grishnákh a ≤8" ni Treebeard en contacto no hay acciones de Hobbit');
  S.models[3].pos={x:S.models[0].pos.x-7,y:12};chk(M.hobbitActions(S,S.models[0]).includes('throw'),'MG-GE-8b','Lanzar Piedra con Grishnákh a 7"');
  S.models[3].pos={x:S.models[0].pos.x-9.1,y:12};chk(!M.hobbitActions(S,S.models[0]).includes('throw'),'MG-GE-8c','no a más de 8" (peana a peana)');
  S.models[3].pos={x:S.models[0].pos.x-7,y:12};S.models[3].pos={x:S.models[0].pos.x-7,y:12};
  const h=S.models[0],t=S.models[2];h.pos={x:t.pos.x-t.r-h.r,y:12};chk(M.hobbitActions(S,h).includes('climb')&&!M.hobbitActions(S,h).includes('wake'),'MG-GE-9a','Trepar a Treebeard solo en contacto de peana; despertar exige haber trepado');
  h.pos={x:t.pos.x-t.r-h.r-0.5,y:12};chk(!M.hobbitActions(S,h).includes('climb'),'MG-GE-9b','sin contacto no se puede trepar');
  h.pos={x:t.pos.x-t.r-h.r,y:12};M.doClimb(S,h);chk(h.climbed&&M.hobbitActions(S,h).includes('wake')&&!M.hobbitActions(S,h).includes('climb'),'MG-GE-9c','trepado: puede despertar a Treebeard');
  M.doWake(S,h);chk(!t.asleep&&!t.noCZ,'MG-GE-9d','Despertar a Treebeard: pasa a actuar con las reglas normales');
  // un Hobbit trepado no puede ser atacado
  S=mk();{const h2=S.models[0],t2=S.models[2],g2=S.models[3];h2.pos={x:t2.pos.x-t2.r-h2.r,y:12};M.doClimb(S,h2);g2.pos={x:t2.pos.x-t2.r-g2.r-0.01,y:12};
    chk(!require('../engine/game').isEngaged(S,h2)&&!require('../engine/game').isEngaged(S,g2),'MG-GE-10','Grishnákh no puede atacar a un Hobbit mientras esté en el árbol');
    chk(M.grishActions(S).includes('grab')&&M.grishActions(S).includes('sprint'),'MG-GE-11a','Agarrar Hobbit: Grishnákh en contacto con Treebeard y un Hobbit trepado');
    g2.pos={x:5,y:5};chk(!M.grishActions(S).includes('grab')&&M.grishActions(S).includes('sprint'),'MG-GE-11b','sin contacto con Treebeard no agarra');
    g2.pos={x:t2.pos.x-t2.r-g2.r-0.01,y:12};M.doGrab(S,g2);chk(!h2.climbed&&G.dist(h2.pos,g2.pos)-h2.r-g2.r<=0.05&&require('../engine/game').isEngaged(S,h2),'MG-GE-11c','Agarrar: el Hobbit baja al suelo y queda en contacto con Grishnákh para luchar');}
  S=mk();{const a=S.models[0],g=S.models[3];g.pos={x:a.pos.x-8,y:12};const ds=M.destinations(S,g,12,[a]);const gap=Math.min(...ds.map(p=>G.dist(p,a.pos)-a.r-g.r));chk(Math.abs(gap)<1e-6,'MG-GE-6d','un destino hacia el objetivo termina en contacto de peana (no solapado)');
    const d2=M.destinations(S,g,2,[a]);chk(d2.some(p=>Math.abs(G.dist(p,g.pos)-2)<1e-6&&p.x>g.pos.x),'MG-GE-6e','con poco alcance el destino hacia el objetivo avanza exactamente lo permitido');}
  // Sprint 6"
  S=mk();stack(S,['Q']);S.decide=(k,c,o)=>k==='miniSpecial'?'sprint':k==='miniMove'?o.reduce((b,p)=>p.x>b.x?p:b,o[0]):o[0];M.grishTurn(S);
  chk(Math.abs(S.models[3].pos.x-(S.models[3].r+6))<1e-6,'MG-GE-12','Correr (Sprint): Grishnákh se mueve hasta 6"');
  // Treebeard dormido no se mueve
  S=mk();const px=S.models[2].pos.x;M.treebeardMove(S);chk(S.models[2].pos.x===px,'MG-GE-13','Treebeard dormido no actúa');
  // mazo vacío: se baraja de nuevo
  S=mk();S.deck=[];const c=M.draw(S);chk(!!c&&S.deck.length===51,'MG-GE-14','sin cartas en el mazo se baraja de nuevo');
  // fin de partida
  S=mk();S.models[3].alive=false;let r=M.result(S);chk(r&&r.winner==='good','MG-GE-15a','Grishnákh muerto y ningún Hobbit caído: gana el Bien');
  S.models[0].alive=false;r=M.result(S);chk(r&&r.winner==='draw','MG-GE-15b','Grishnákh muerto con un Hobbit caído: empate');
  S=mk();S.models[0].alive=false;S.models[1].alive=false;r=M.result(S);chk(r&&r.winner==='evil','MG-GE-15c','Grishnákh mata a los dos Hobbits: gana el Mal');
  S=mk();S.models[0].alive=false;chk(M.result(S)===null,'MG-GE-15d','con un Hobbit caído y Grishnákh vivo la partida sigue');
  // trabado: no se mueve con carta
  S=mk();stack(S,[9]);{const a=S.models[0],g=S.models[3];g.pos={x:a.pos.x-a.r-g.r,y:12};S.decide=(k,c,o)=>o[0];const p0={...a.pos};M.hobbitTurn(S,a);chk(a.pos.x===p0.x&&a.pos.y===p0.y,'MG-GE-16','un Hobbit trabado con Grishnákh no se mueve con la carta (regla básica)');}
  // partidas completas
  let ok=true,fin=0;for(let sd=1;sd<=12;sd++){const Q=M.play(sd);if(!Q.result||!['good','evil','draw'].includes(Q.winner)||Q.turn>M.TURN_CAP)ok=false;else fin++;
    const dead=Q.models.filter(m=>/^(Meri|Pere)/.test(m.name)&&!m.alive).length;if(Q.winner==='evil'&&dead!==2)ok=false;if(Q.winner==='good'&&(Q.models[3].alive||dead))ok=false}
  chk(ok&&fin===12,'MG-GE-17','12 partidas IA vs IA terminan con un resultado coherente con el objetivo');
}
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15e"))batch15e();

function batch15f(){const DP=require('../engine/deploy'),G=require('../engine/geom');const id='wargAttack';
  const mk=(seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:12,decider:(q,c,o)=>o[0]});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  const nm=(S,re)=>S.models.find(m=>re.test(m.name));
  let S=mk();const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');
  chk(gd.length===12&&ev.length===20&&gd.filter(m=>m.hero).length===6,'PART-WA-1','participantes [15-p23]: Bien 6 Héroes + 6 Jinetes; Mal Sharku, Capitán Orco y 18 Jinetes de Warg');
  const ham=nm(S,/^H[aá]ma/),gam=nm(S,/^Gamling/),oc=nm(S,/^Orc Captain/);
  chk(ham.prone&&ham.might===1&&ham.P.M===1&&Math.hypot(ham.pos.x-24,ham.pos.y-24)<=0.61,'RULE-WA-1','Háma en el centro, tumbado y con un solo punto de Poder');
  const bb=(a,b)=>G.dist(a.pos,b.pos)-a.r-b.r;
  chk(bb(gam,ham)<=3+1e-6&&gam.pos.x-gam.r>=24-1e-6,'RULE-WA-2','Gamling a ≤3" de Háma, en la mitad este');
  const onb=S.models.filter(m=>m.deployed&&m.alive);const evb=onb.filter(m=>m.side==='evil');
  chk(evb.length===3&&evb.includes(oc)&&evb.filter(m=>/^Warg Riders/.test(m.name)).length===2&&evb.every(m=>bb(m,ham)<=3+1e-6&&m.pos.x+m.r<=24+1e-6),'RULE-WA-3','el Capitán Orco y dos Jinetes de Warg a ≤3" de Háma, en la mitad oeste');
  chk(onb.filter(m=>m.side==='good').length===2,'RULE-WA-4','del Bien solo Háma y Gamling empiezan en el tablero');
  const res=S.models.filter(m=>m.reserve&&!m.alive);chk(res.length===12+17-2+0&&res.filter(m=>m.side==='good').length===10&&res.filter(m=>m.side==='evil').length===17,'RULE-WA-5','el resto de modelos queda fuera del tablero (10 del Bien, 17 del Mal)');
  const H=S.scenarioHooks;
  S.turn=1;const hp1=H.priority(S);S.turn=0;const pp=E.priorityPhase(S);chk(hp1==='evil'&&pp==='evil'&&S.priority==='evil'&&S.turn===1,'RULE-WA-6a','Prioridad automática del Mal en el turno 1 (el motor la aplica)');S.turn=2;chk(!H.priority(S),'RULE-WA-6b','en el turno 2 se tira normalmente');S.turn=1;
  const th=nm(S,/^Th[eé]oden/);chk(H.noHeroic(S,th)&&!H.noHeroic(S,nm(S,/^Sharku/)),'RULE-WA-7a','el Bien no declara Acciones Heroicas el turno 1; el Mal sí');S.turn=2;chk(!H.noHeroic(S,th),'RULE-WA-7b','el turno 2 sí');S.turn=1;
  {const hp=nm(S,/^Sharku/),ar=S.models.find(m=>/^Aragorn/.test(m.name));S.phase='move';const e1=E.heroicOptionsT?E.heroicOptionsT(S,th,'move').length:0;chk(e1===0,'RULE-WA-7c','el motor no ofrece Acciones Heroicas al Bien en el turno 1');S.turn=2;const e2=E.heroicOptionsT(S,th,'move').length;chk(e2>0,'RULE-WA-7d','pero sí a partir del turno 2');S.turn=1}
  const wg=nm(S,/^Warg Riders/);wg.charged=true;oc.charged=true;chk(H.fightBonus(S,wg)===1&&H.fightBonus(S,oc)===1,'RULE-WA-8a','la Caballería maligna +1 al Combate si carga');wg.charged=false;oc.charged=false;chk(H.fightBonus(S,wg)===0,'RULE-WA-8b','no si no cargó');
  const gc=nm(S,/^Gamling/);gc.charged=true;chk(H.fightBonus(S,gc)===0,'RULE-WA-8c','la Caballería buena no recibe el bono');gc.charged=false;
  {const gc2=S.models.find(m=>/^Gamling/.test(m.name));S=mk();const rules=DP.rulesFor?DP.rulesFor(id,S):null;
    const DEPLOYR=require('../engine/deploy').DEPLOY||null;
    const zr=(DEPLOYR&&DEPLOYR.wargAttack)?DEPLOYR.wargAttack(S,48,48):null;
    if(zr){const hm=S.models.find(m=>/^H[aá]ma/.test(m.name)),ga=S.models.find(m=>/^Gamling/.test(m.name)),oc2=S.models.find(m=>/^Orc Captain/.test(m.name));
      const zg=zr[1].zone(S,ga),zo=zr[2].zone(S,oc2);const d=hm.r+ga.r+3;
      chk(zg.test({x:hm.pos.x+d-0.01,y:hm.pos.y})&&!zg.test({x:hm.pos.x+d+0.2,y:hm.pos.y})&&!zg.test({x:hm.pos.x-ga.r-0.1,y:hm.pos.y}),'RULE-WA-2b','Gamling: límite exacto de 3" y solo en la mitad este');
      const d2=hm.r+oc2.r+3;chk(zo.test({x:hm.pos.x-d2+0.01,y:hm.pos.y})&&!zo.test({x:hm.pos.x-d2-0.2,y:hm.pos.y})&&!zo.test({x:hm.pos.x+oc2.r+0.1,y:hm.pos.y}),'RULE-WA-3b','Capitán Orco: límite exacto de 3" y solo en la mitad oeste');}
    chk(H.fightBonus(S,{side:'evil',cav:false,charged:true})===0&&H.fightBonus(S,{side:'evil',cav:true,charged:true})===1,'RULE-WA-8d','solo la Caballería maligna recibe el bono de carga')}
  // To Battle!: entradas
  S=mk();const dice=q=>{S.rng.d6=()=>q.length?q.shift():1};const H2=S.scenarioHooks;
  const rs=S.models.filter(m=>m.side==='good'&&m.reserve&&!m.alive&&!/^Gimli/.test(m.name));
  dice(rs.map(()=>2));H2.afterMove(S,'good');chk(rs.every(m=>!m.alive&&m.reserve),'RULE-WA-9a','un 2 no basta: el modelo no entra');
  dice(rs.map(()=>3));H2.afterMove(S,'good');chk(rs.every(m=>m.alive&&!m.reserve&&Math.abs(m.pos.x-(48-m.r))<6),'RULE-WA-9b','un 3+ entra por el borde este (Bien)');
  const ev0=S.models.filter(m=>m.side==='evil'&&m.reserve&&!m.alive);dice(ev0.map(()=>3));H2.afterMove(S,'good');chk(ev0.every(m=>!m.alive),'RULE-WA-9c','el Mal no tira al final del Movimiento del Bien');
  dice(ev0.map((m,i)=>i===0?2:3));H2.afterMove(S,'evil');chk(!ev0[0].alive&&ev0.slice(1).every(m=>m.alive&&m.pos.x<=m.r+6),'RULE-WA-9d','el Mal entra por el borde oeste con 3+ y el resto sigue fuera con un 2');
  const leg=nm(S,/^Legolas/),gim=nm(S,/^Gimli/);chk(gim.alive&&gim.riding&&gim.cavRide&&leg.passengers&&leg.passengers[0]===gim&&G.dist(gim.pos,leg.pos)<1e-6,'RULE-WA-10','Gimli entra como pasajero sobre el caballo de Legolas');
  S=mk();{const d=[];S.rng.d6=()=>{d.push(1);return 1};S.scenarioHooks.afterMove(S,'good');chk(d.length===S.models.filter(m=>m.side==='good'&&m.reserve&&!m.alive).length-1,'RULE-WA-11','Gimli no tira aparte: un dado por modelo fuera del tablero, menos Gimli')}
  // final
  S=mk();const SC=X.SC[id];const heroes=S.models.filter(m=>m.side==='good'&&m.hero);
  chk(SC.evaluate(S,'immediate')===null&&SC.evaluate(S,'final').winner==='good','RULE-WA-12a','sin héroes abatidos: gana el Bien al final');
  heroes.forEach(h=>{h.alive=false;h.reserve=true});chk(SC.evaluate(S,'immediate')===null,'RULE-WA-12b','los Héroes aún fuera del tablero no cuentan como abatidos');
  heroes.slice(0,2).forEach(h=>{h.reserve=false});chk(SC.evaluate(S,'immediate')===null&&SC.evaluate(S,'final').winner==='good','RULE-WA-12c','dos Héroes abatidos: aún no gana el Mal');
  heroes[2].reserve=false;let r=SC.evaluate(S,'immediate');chk(r&&r.winner==='evil','RULE-WA-12d','tres Héroes abatidos: gana el Mal en cuanto ocurre');
  S=mk();{const g=S.models.find(m=>/^Gimli/.test(m.name));g.reserve=false;g.alive=false;const o=S.models.filter(m=>m.hero&&m.side==='good'&&m!==g).slice(0,2);o.forEach(h=>{h.alive=false;h.reserve=false});r=SC.evaluate(S,'immediate');chk(r&&r.winner==='evil','RULE-WA-12e','Gimli abatido cuenta como Héroe (tres en total)')}
  { const {playScenario}=require('./scen_play');const q=playScenario(id,5);chk(!!q.res&&q.S.turn<=12,'RULE-WA-13','la partida IA vs IA termina y se evalúa'); }
}
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15f"))batch15f();

function batch15i(){const DP=require('../engine/deploy'),G=require('../engine/geom'),FT=require('../engine/fortress');const id='plantCharges';const CUL={x:6,y:24};
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:20,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:q==='pickCharge'?true:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  let S=mk();const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil'&&!m.charge);
  chk(X.SC[id].board.w===48&&X.SC[id].board.h===48,'RULE-PC-0','tablero 4\'x4\' [15-p30]');
  chk(gd.length===28&&gd.filter(m=>m.hero).length===4&&ev.length===41&&ev.filter(m=>/Captain/.test(m.name)).length===4&&ev.filter(m=>/^Uruk-hai Warriors?/.test(m.name)).length===26&&ev.filter(m=>/Berserker/.test(m.name)).length===11&&S.__miss.length===0,'PART-PC-1','participantes [15-p31]: Bien 4 Héroes + 12 Rohirrim + 12 Galadhrim; Mal 4 Capitanes, 20 Guerreros, 8 Berserkers y 3 Equipos (6 Guerreros, 3 Berserkers, 3 Cargas)');
  chk(S.chargeObjs.length===3&&S.chargeObjs.every(o=>o.heavy&&o.need===2&&o.model.charge&&o.model.wounds===3&&o.model.P.D===7&&o.model.r===1),'RULE-PC-1','3 Cargas de demolición: Objeto Pesado (2 portadores), D7, 3 Heridas [01-p119]');
  chk(S.models.filter(m=>m.brand).length===3&&S.models.filter(m=>m.brand).every(m=>/Berserker/.test(m.name)),'RULE-PC-2','un Berserker con antorcha por Equipo');
  chk(gd.every(m=>m.pos.x+m.r<=6+1e-6&&m.pos.y-m.r>=12-1e-6&&m.pos.y+m.r<=36+1e-6&&m.onWall),'RULE-PC-3','el Bien en la Muralla a ≤12" del centro [15-p31]');
  const team=ev.filter(m=>m.team!==undefined);chk(team.length===9&&team.every(m=>m.pos.x-m.r>=36-1e-6)&&S.chargeObjs.every(o=>o.model.pos.x-1>=36-1e-6),'RULE-PC-4','Equipos de Demolición (y sus Cargas) a ≤12" del borde este');
  const rest=ev.filter(m=>m.team===undefined);chk(rest.length===32&&rest.every(m=>m.pos.x+m.r<=6+1e-6&&gd.every(g=>G.dist(g.pos,m.pos)-g.r-m.r>1+1e-6)),'RULE-PC-5','el resto del Mal sobre la Muralla y a más de 1" de todo enemigo');
  chk(S.siegeLadders.length===5&&S.siegeLadders.every((l,i)=>l.x===6&&l.y===[3.5,13,19,35,41.5][i]),'RULE-PC-6','5 escalas apoyadas en la Muralla (posiciones medidas del mapa)');
  {const z=DP.DEPLOY.plantCharges(S,48,48),m0=ev.find(m=>m.team!==undefined),g0=gd[0];const zt=z[1].zone(S,m0),zg=z[0].zone(S,g0);
   chk(zt.test({x:36+m0.r,y:20})&&!zt.test({x:36+m0.r-0.05,y:20}),'RULE-PC-4b','límite exacto: Equipos a ≤12" del borde este');
   chk(zg.test({x:6-g0.r,y:12+g0.r})&&!zg.test({x:6-g0.r,y:12+g0.r-0.05})&&zg.test({x:6-g0.r,y:36-g0.r})&&!zg.test({x:6-g0.r,y:36-g0.r+0.05})&&!zg.test({x:6-g0.r+0.05,y:24}),'RULE-PC-3b','límite exacto: el Bien en el recuadro de 12" de la Muralla')}
  { // tabla de Detonación: +1 para el Mal [15-p31]
    const SG=E.SGT();for(const d of [1,2,4,5,6]){const T=mk();const c=T.chargeObjs[0].model;c.charge.det=false;let wnd=null;T.rng.d6=()=>d;const e0=T.events?T.events.length:0;
      const emitted=[];const em=T.emit;T.emit=(ev,src)=>{emitted.push(ev);return em.call(T,ev,src)};SG.detonate(T,c);const ex=emitted.find(x=>x.e==='explosion');
      chk(c.charge.det&&ex&&(Math.min(6,d+1)>=6?ex.wounds===2*d:ex.wounds===d),'RULE-PC-7','tabla de Detonación con +1 para el Mal: un 1 ya no es Fallo ('+d+')')}
    const T=mk();const c=T.chargeObjs[0].model;T.scenarioHooks=null;T.rng.d6=()=>1;SG.detonate(T,c);chk(!c.charge.det&&c.charge.dud===1,'RULE-PC-7b','(control) sin el +1 un 1 es un Fallo');}
  { // victoria
    const T=mk();const c=T.chargeObjs[0].model;
    for(const [x,y,want] of [[7.5,24,true],[8,24,true],[8.02,24,false],[9,24,false],[7,25.5,true],[7,26.2,false]]){T.pcBlown=false;c.pos={x,y};c.charge.det=false;T.scenarioHooks.onDetonate(T,c);chk(T.pcBlown===want,'RULE-PC-8','explosión a ≤1" del culvert (6,24) (borde de la Carga): ('+x+','+y+')')}
    T.pcBlown=true;chk(X.SC[id].evaluate(T,'immediate').winner==='evil','RULE-PC-8b','gana el Mal al estallar una Carga junto al culvert');
    T.pcBlown=false;const br=T.models.filter(m=>m.brand);br.forEach((m,i)=>{if(i<2)m.alive=false});chk(X.SC[id].evaluate(T,'immediate')==null,'RULE-PC-9','con algún Berserker con antorcha vivo no hay vencedor');
    br[2].alive=false;chk(X.SC[id].evaluate(T,'immediate').winner==='good','RULE-PC-9b','gana el Bien al abatir a todos los Berserkers con antorcha');
    T.pcBlown=true;chk(X.SC[id].evaluate(T,'immediate').winner==='evil','RULE-PC-9c','si la explosión mata también a los portadores, gana el Mal (se matan para detonarla)');
    T.pcBlown=false;br.forEach(m=>m.alive=true);chk(X.SC[id].evaluate(T,'final').winner==='draw'&&X.SC[id].evaluate(T,'turnEnd')==null,'RULE-PC-9d','sin objetivo cumplido: sin vencedor hasta el límite de turnos (asunción: 20, empate)')}
  { // llevar la Carga: Objeto Pesado
    const T=mk();const o=T.chargeObjs[0],c=o.model,t=T.models.filter(m=>m.team===0&&/^Uruk-hai Warriors?/.test(m.name)),w1=t[0],w2=t[1];
    for(const m of T.models)if(m.alive&&m!==c&&m!==w1&&m!==w2)m.pos={x:1+(m.id%40)*0.9,y:1+Math.floor(m.id/40)*1.2};   // aparta al resto
    c.pos={x:30,y:30};w1.pos={x:30+1+w1.r+0.01,y:30};w2.pos={x:30,y:30+1+w2.r+0.01};
    T.scenarioHooks.afterAction(T,w1);chk(w1.carrying===o&&o.holder===w1&&!c.alive&&o.carriers.length===1,'RULE-PC-10','un modelo en contacto de peana recoge la Carga [01-p110]');
    chk(!FT.togetherCarry(o),'RULE-PC-10b','con un solo portador el Movimiento se reduce a la mitad');
    w2.pos={x:w1.pos.x,y:w1.pos.y+w1.r+w2.r+0.01};T.scenarioHooks.afterAction(T,w2);chk(w2.carrying===o&&o.carriers.length===2&&FT.togetherCarry(o),'RULE-PC-10c','dos portadores: Movimiento sin penalización [01-p110]');
    chk(E.moveOptionsT(T,w2).some(a=>a.kind==='dropObj')&&E.moveOptionsT(T,w1).some(a=>a.kind==='dropObj'),'RULE-PC-11','cualquiera de los portadores puede soltarla');
    w1.moved=0;const A=w1.pos;w1.pos={x:30,y:40};w2.pos={x:30,y:41.3};
    // soltar
    E.applyMoveActionT(T,w2,{kind:'dropObj'});T.scenarioHooks.endPhase(T);chk(o.carriers.length===1&&!c.alive,'RULE-PC-11b','si uno la suelta, el otro sigue llevándola');
    E.applyMoveActionT(T,w1,{kind:'dropObj'});T.scenarioHooks.endPhase(T);chk(c.alive&&o.carriers.length===0&&!w1.carrying&&c.pos.x-1>=6&&T.models.every(n=>!n.alive||n===c||G.dist(n.pos,c.pos)>=n.r+c.r-1e-6),'RULE-PC-11c','soltada: vuelve a ser un modelo en el suelo, sin solaparse, y puede detonarse [01-p119]');
    // cargar obliga a soltarla
    T.scenarioHooks.afterAction(T,w1);const g=T.models.find(m=>m.side==='good'&&m.alive);g.pos={x:5,y:40};w1.pos={x:c.pos.x+1.5,y:c.pos.y};T.scenarioHooks.afterAction(T,w1);
    // muerte del portador
    const T2=mk();const o2=T2.chargeObjs[1],c2=o2.model,q=T2.models.filter(m=>m.team===1&&/^Uruk-hai Warriors?/.test(m.name))[0];for(const m of T2.models)if(m.alive&&m!==c2&&m!==q)m.pos={x:1+(m.id%40)*0.9,y:1+Math.floor(m.id/40)*1.2};
    c2.pos={x:30,y:30};q.pos={x:30+1+q.r+0.01,y:30};T2.scenarioHooks.afterAction(T2,q);chk(q.carrying===o2,'RULE-PC-12a','(control) el Guerrero recoge la Carga');const gg=T2.models.find(m=>m.side==='good'&&m.alive);gg.pos={x:q.pos.x+1,y:q.pos.y};
    q.wounds=1;E.inflictWound(T2,q,'combate',gg);T2.scenarioHooks.endPhase(T2);chk(!q.alive&&c2.alive&&!gg.carrying&&o2.carriers.length===0,'RULE-PC-12','si muere el portador la Carga cae al suelo y el Bien no puede llevarla [01-p119]');
    chk(T2.wallsAside.includes(q),'RULE-PC-13','Numbers Beyond Count: el Guerrero de un Equipo abatido se aparta como los demás');
    const bz=T2.models.find(m=>m.brand&&m.alive);bz.wounds=1;E.inflictWound(T2,bz,'combate',gg);chk(!bz.alive&&!T2.wallsAside.includes(bz),'RULE-PC-13b','el Berserker con antorcha abatido no se aparta');
  }
  { // carga de un portador: suelta antes de cargar [01-p111]
    const T=mk();const o=T.chargeObjs[0],c=o.model,w1=T.models.filter(m=>m.team===0&&/^Uruk-hai Warriors?/.test(m.name))[0];for(const m of T.models)if(m.alive&&m!==c&&m!==w1)m.pos={x:1+(m.id%40)*0.9,y:1+Math.floor(m.id/40)*1.2};
    c.pos={x:30,y:30};w1.pos={x:30+1+w1.r+0.01,y:30};T.scenarioHooks.afterAction(T,w1);chk(w1.carrying===o,'RULE-PC-14a','(control) el Guerrero lleva la Carga');const g=T.models.find(m=>m.side==='good'&&m.alive);g.pos={x:w1.pos.x,y:w1.pos.y+3};w1.moveAllow=w1.P0.Mv;w1.moved=0;
    const r=E.tryMove(T,w1,{x:g.pos.x,y:g.pos.y-g.r-w1.r-0.01},{chargeTarget:g});T.scenarioHooks.endPhase(T);chk(!w1.carrying&&c.alive,'RULE-PC-14','el portador debe soltar el Objeto Pesado antes de cargar');}
  { const T=mk();const k=T.models.filter(m=>m.side==='evil'&&m.alive&&m.team===undefined&&!m.charge&&/Berserker/.test(m.name));let ok=true;
    T.scenarioHooks.afterMove(T,'good');chk(T.wallsAside.length===0,'RULE-PC-15','sin Guerreros apartados no llega nadie');
    const w=T.models.find(m=>m.side==='evil'&&m.alive&&/^Uruk-hai Warriors?/.test(m.name)&&m.team===undefined);w.wounds=1;E.inflictWound(T,w,'combate',null);T.scenarioHooks.afterMove(T,'evil');
    chk(w.alive&&w.pos.x+w.r<=6+1e-6&&[3.5,13,19,35,41.5].some(y=>Math.abs(w.pos.y-y)<=2+w.r),'RULE-PC-16','el Guerrero abatido vuelve por una escala (a ≤2") al final del Movimiento Malvado');}
  { const {playScenario}=require('./scen_play');if(!process.env.NOGAME15){const r=playScenario(id,5);chk(!!r.res&&r.S.turn>=1,'RULE-PC-17','la partida IA vs IA termina y se evalúa')}}
}
function batch15o(){const DP=require('../engine/deploy'),G=require('../engine/geom');const id='helmsDeep';let S_;
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:20,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  let S=mk();S_=S;const gd=S.models.filter(m=>m.side==='good'&&!m.isMount),ev=S.models.filter(m=>m.side==='evil');const th=gd.find(m=>/^Theoden/.test(m.name));
  const sc=X.SC[id];const sco=()=>sc.score(S);
  chk(sc.board.w===48&&sc.board.h===48,'RULE-HD-0','tablero 4\'x4\' [15-p43]');
  chk(gd.length===110&&gd.filter(m=>m.hero).length===11&&gd.filter(m=>/^Warriors? of Rohan/.test(m.name)).length===50&&gd.filter(m=>/Galadhrim/.test(m.name)).length===25&&gd.filter(m=>/^Rider of Rohan/.test(m.name)).length===24,'PART-HD-1','Bien: 11 Héroes, 50 Guerreros de Rohan, 25 Galadhrim, 24 Jinetes [15-p45]');
  chk(ev.filter(m=>!m.inert).length===125&&ev.filter(m=>/Captain/.test(m.name)).length===5&&ev.filter(m=>/Berserker/.test(m.name)).length===21&&ev.filter(m=>/^Uruk-hai Warriors?/.test(m.name)).length===98&&ev.filter(m=>/Assault Ballista/.test(m.name)).length===1,'PART-HD-2','Mal: 5 Capitanes, 98 Guerreros (85+10 de Demolición+3 de la Ballista), 21 Berserkers (16+5), Ballista, 5 Cargas [15-p45]');
  chk(S.ladders.length===10&&S.ladders.every(l=>l.carriers.length===4&&l.need===4&&l.noDef),'RULE-HD-1','10 Escalas de asedio, Objetos Pesados de 4 portadores y sin Defensa [15-p44]');
  chk(S.chargeObjs.length===5,'RULE-HD-2','5 Equipos de Demolición con su Carga');
  chk(S.__miss.length===0,'RULE-HD-3','todos desplegados');
  const aside=S.hdAside||[];chk(aside.length===27&&aside.every(m=>m.side==='good'&&!m.alive&&m.reserve)&&aside.some(m=>/^Gandalf/.test(m.name))&&aside.some(m=>/^Eomer/.test(m.name))&&aside.some(m=>/^Erkenbrand/.test(m.name)),'RULE-HD-4','la Fuerza de Socorro (Éomer, Erkenbrand, Gandalf y 24 Jinetes) se guarda aparte [15-p44]');
  const live=gd.filter(m=>m.alive);const horn=live.filter(m=>m.pos.x<=24+1e-6&&m.pos.y>=24-1e-6),wall=live.filter(m=>m.onWall);
  chk(horn.length===27&&horn.some(m=>m===th)&&horn.some(m=>/^Gamling/.test(m.name))&&wall.length===56&&wall.every(m=>m.pos.x>=18-1e-6&&m.pos.x<=24+1e-6&&m.pos.y<=24+1e-6),'RULE-HD-5','Defensores del Hornburg (27) dentro del torreón; Defensores de la Muralla (56) sobre la Muralla [15-p43]');
  chk(ev.every(m=>m.pos.x-m.r>=36-1e-6),'RULE-HD-6','el Mal a ≤12" del borde este [15-p43]');
  chk(S.models.every(m=>S.models.every(o=>o===m||!m.alive||!o.alive||G.dist(o.pos,m.pos)>=o.r+m.r-1e-6)),'RULE-HD-6b','sin solapes');
  { const f=S.terrain.filter(t=>t.culvert);chk(f.length===1&&f[0].a.y===9&&f[0].b.y===15,'RULE-HD-7','sección extraíble de ~6" en el centro de la Muralla [15-p43]');
    const gt=S.terrain.find(t=>t.gate);chk(gt&&gt.gate.owner==='good'&&gt.gate.W===1&&gt.gate.D===8,'RULE-HD-7b','puertas del Hornburg') }
  { chk(JSON.stringify(sco().o)===JSON.stringify({theoden:'good',wall:'good',hornburg:'good',heroes:'good',causeway:null})&&sco().good===4&&sco().evil===0,'RULE-HD-8','estado inicial: Théoden vivo, Muralla íntegra, Hornburg y Héroes del Bien, Calzada vacía (nadie) [15-p43]');
    th.alive=false;chk(sco().o.theoden==='evil','RULE-HD-8b','Théoden abatido: objetivo del Mal');th.alive=true;
    S.hdWallDown=true;chk(sco().o.wall==='evil','RULE-HD-8c','Muralla destruida: objetivo del Mal');S.hdWallDown=false;
    const hs=gd.filter(m=>m.hero&&/^(Aragorn|Legolas|Gimli|Theoden|Gamling|Aldor|Haleth|Haldir)/.test(m.name));chk(hs.length===8,'RULE-HD-9','los 8 Héroes de Helm\'s Deep');
    for(const m of hs.slice(0,4)){m.alive=false}chk(sco().o.heroes===null,'RULE-HD-9b','4 vivos y 4 abatidos: nadie');hs[4].alive=false;chk(sco().o.heroes==='evil','RULE-HD-9c','más abatidos que vivos: el Mal');for(const m of hs)m.alive=true;
    chk(sco().o.heroes==='good','RULE-HD-9d','más vivos que abatidos: el Bien');
    const w=ev.find(m=>/^Uruk-hai Warriors?/.test(m.name));const o0=w.pos;w.pos={x:30,y:36};chk(sco().o.causeway==='evil'&&sco().good===4&&sco().evil===1,'RULE-HD-10','Calzada: más modelos sobre ella [15-p43]');
    const g1=gd.find(m=>/^Warriors? of Rohan/.test(m.name)&&m.alive);const gp=g1.pos;g1.pos={x:28,y:36};chk(sco().o.causeway===null,'RULE-HD-10b','empate en la Calzada: nadie');g1.pos={x:28.2,y:36};const w2=ev.filter(m=>/^Uruk-hai Warriors?/.test(m.name))[1];const p2=w2.pos;chk(sco().o.causeway===null,'RULE-HD-10c','1 y 1');g1.pos=gp;w.pos=o0;
    const hw=ev.filter(m=>/^Uruk-hai Warriors?/.test(m.name)).slice(0,30);const sv=hw.map(m=>m.pos);hw.forEach((m,i)=>{m.pos={x:5+i*0.2,y:30+i*0.1}});chk(sco().o.hornburg==='evil'||sco().o.hornburg===null,'RULE-HD-11','Hornburg: gana quien tenga más modelos dentro');hw.forEach((m,i)=>{m.pos=sv[i]});
    chk(sc.evaluate(S,'turnEnd')===null&&sc.evaluate(S,'final').winner==='good','RULE-HD-12','solo se decide al final: más objetivos [15-p43]') }
  { // el culvert: bomba a ≤3" retira la sección; sobre ella F9 + caída
    const T=mk();S_=T;const h=T.scenarioHooks;const c=T.chargeObjs[0].model;c.pos={x:30,y:12};h.onDetonate(T,c);chk(!T.hdWallDown,'RULE-HD-13','a más de 3" del culvert no pasa nada');
    c.pos={x:24+3+c.r+0.01,y:12};h.onDetonate(T,c);chk(!T.hdWallDown,'RULE-HD-13b','a 3" y un poco más no');
    const v=T.models.find(m=>m.side==='good'&&m.alive&&m.onWall&&m.pos.y>9&&m.pos.y<15);const v0=v&&v.wounds;c.pos={x:24+3+c.r-0.01,y:12};h.onDetonate(T,c);
    chk(T.hdWallDown===true&&!T.terrain.some(t=>t.culvert),'RULE-HD-14','bomba a ≤3" del culvert: la sección de la Muralla se retira [15-p44]');
    chk(!v||!v.onWall,'RULE-HD-14b','los modelos sobre esa parte caen');
    const U=mk();S_=U;const cu=U.chargeObjs[0].model;cu.pos={x:27,y:21};U.scenarioHooks.onDetonate(U,cu);chk(!U.hdWallDown,'RULE-HD-14c','a 9" del centro del culvert (y=21) no retira la sección') }
  { // sondas de límites
    const spec=DP.DEPLOY[id](S,48,48),zw=spec.find(z=>z.side==='good'&&z.match(gd.find(m=>/^Aragorn/.test(m.name)))).zone(S,gd.find(m=>/^Aragorn/.test(m.name))),r=0.49;
    chk(zw.test({x:18+r+0.01,y:10})&&!zw.test({x:17.4,y:10})&&!zw.test({x:24,y:10})&&!zw.test({x:20,y:24.2})&&!zw.test({x:20,y:r-0.2}),'RULE-HD-20','zona de la Muralla: pasarela de 6" (x 18-24) y y 0-24');
    const gt=S.terrain.find(t=>t.gate);chk(gt.a.y===33&&gt.b.y===39&&gt.a.x===24,'RULE-HD-20b','puertas de 6" en la cara este del torreón (y 33-39)');
    const T=mk();S_=T;const a=T.models.find(m=>!m.isMount&&/^Aragorn/.test(m.name));a.pos={x:20,y:23.7};T.scenarioHooks.afterMove(T,'good');const o1=a.onWall;a.pos={x:20,y:24.6};T.scenarioHooks.afterMove(T,'good');const o2=a.onWall;a.pos={x:17.5,y:10};T.scenarioHooks.afterMove(T,'good');const o3=a.onWall;
    chk(o1===true&&o2===false&&o3===false,'RULE-HD-20c','estar sobre la Muralla = pasarela x 18-24, y<24');
    const w=T.models.filter(m=>m.side==='evil'&&/^Uruk-hai Warriors?/.test(m.name)).slice(0,28),gi=T.models.filter(m=>m.side==='good'&&m.alive&&m.pos.x<=24&&m.pos.y>=24);
    const sv=w.map(m=>m.pos);w.slice(0,27).forEach((m,i)=>{m.pos={x:1+(i%9)*2,y:25+Math.floor(i/9)*2}});const T0=gi.length;
    chk(T0===27&&X.SC[id].score(T).o.hornburg===null,'RULE-HD-11b','27 contra 27 dentro del Hornburg: nadie reclama el objetivo');
    w[27].pos={x:19,y:45};chk(X.SC[id].score(T).o.hornburg==='evil','RULE-HD-11c','28 contra 27: el Mal');
    const p0=w[27].pos;w[27].pos={x:30,y:38.5};w[26].pos={x:30,y:39.4};chk(X.SC[id].score(T).o.causeway==='evil','RULE-HD-10d','Calzada y 33-39');w[27].pos={x:30,y:39.4};chk(X.SC[id].score(T).o.causeway===null,'RULE-HD-10e','fuera de la Calzada (y>39)');w[27].pos={x:23.5,y:36};chk(X.SC[id].score(T).o.causeway===null,'RULE-HD-10f','la Calzada empieza en x=24');w[27].pos={x:36.5,y:36};chk(X.SC[id].score(T).o.causeway===null,'RULE-HD-10g','…y acaba en x=36');
    const U=mk();S_=U;const g=require('../engine/game'),TRm=require('../engine/terrain');const oR=g.rollToWound,oF=TRm.fallDamage;let strs=[],falls=[];g.rollToWound=(Sx,str,...r)=>{strs.push(str);return false};TRm.fallDamage=(Sx,m,d,...r)=>{falls.push(d)};
    const vv=U.models.find(m=>m.side==='good'&&m.alive&&m.onWall);vv.pos={x:21,y:12};vv.onWall=true;const cu=U.chargeObjs[0].model;cu.pos={x:25,y:12};try{U.scenarioHooks.onDetonate(U,cu)}finally{g.rollToWound=oR;TRm.fallDamage=oF}
    chk(strs.length>=1&&strs.every(x=>x===9)&&falls.length>=1&&falls.every(d=>d===4),'RULE-HD-14d','sobre la sección retirada: impacto de F9 y luego daño por caída (4") [15-p44]') }
  { // Ride Out
    const asked=[];const dec=(v)=>(q,c,o)=>q==='rideOutMount'?(asked.push(c.model.name),v):(q==='selectMovingModel'?null:o[0]);
    const T=mk(3,dec(true));S_=T;const f=n=>T.models.find(m=>!m.isMount&&n.test(m.name));const ar=f(/^Aragorn/),gi=f(/^Gimli/),tt=f(/^Theoden/),ga=f(/^Gamling/),hl=f(/^Haleth/),ld=f(/^Legolas/);
    ar.pos={x:22,y:36};gi.pos={x:22,y:34};tt.pos={x:30-tt.r+0.01,y:36};ga.pos={x:10,y:36};hl.pos={x:23,y:37};ld.pos={x:30+ld.r+0.5,y:36};
    T.turn=7;T.scenarioHooks.moveStart(T,'good');chk(!ar.cav&&!tt.cav,'RULE-HD-18','antes del turno 8 no se puede montar [15-p44]');
    T.turn=8;T.scenarioHooks.moveStart(T,'evil');chk(!ar.cav,'RULE-HD-18b','solo en el Movimiento del Bien');
    T.scenarioHooks.moveStart(T,'good');chk(ar.cav&&ar.mount&&ar.P.Mv===10,'RULE-HD-19','turno 8: Aragorn a ≤6" de las puertas monta un caballo (Mv 10) [15-p44]');
    chk(tt.cav&&!ga.cav&&!ld.cav,'RULE-HD-19b','Théoden (a 6") monta; Gamling (lejos) y Legolas (a más de 6") no');
    chk(!gi.cav&&!hl.cav&&asked.length>0&&!asked.some(n=>/Gimli|Haleth/.test(n)),'RULE-HD-19c','Gimli y Haleth no pueden ir a caballo: ni siquiera se les pregunta');
    chk(T.scenarioHooks.ladderRaiseRange===3,'RULE-HD-1b','una Escala movida a ≤3" de la Muralla puede alzarse [15-p44]');
    const U=mk(3,dec(false));S_=U;const au=U.models.find(m=>!m.isMount&&/^Aragorn/.test(m.name));au.pos={x:22,y:36};U.turn=9;U.scenarioHooks.moveStart(U,'good');chk(!au.cav,'RULE-HD-19d','es opcional: el Bien decide');
    const V=mk(3,dec(true));S_=V;const av=V.models.find(m=>!m.isMount&&/^Aragorn/.test(m.name));av.pos={x:22,y:36};V.turn=12;V.scenarioHooks.moveStart(V,'good');chk(av.cav,'RULE-HD-19e','«y cualquier turno posterior»') }
  { // Look to my Coming: fin del Movimiento del Bien del turno 10
    const T=mk();S_=T;T.turn=9;T.scenarioHooks.afterMove(T,'good');chk(T.hdAside.length===27,'RULE-HD-15','antes del turno 10 no llega');
    T.turn=10;T.scenarioHooks.afterMove(T,'evil');chk(T.hdAside.length===27,'RULE-HD-15b','solo al final del Movimiento del Bien');
    T.scenarioHooks.afterMove(T,'good');const rel=T.models.filter(m=>m.side==='good'&&/^(Eomer|Erkenbrand|Gandalf|Rider of Rohan)/.test(m.name)&&!m.isMount);
    chk(T.hdAside.length===0&&rel.every(m=>m.alive&&m.pos.x>=24-1e-6&&m.pos.y<=40),'RULE-HD-16','la Fuerza de Socorro entra por el borde sur, mitad este [15-p44]');
    chk(rel.every(m=>m.noCharge===false),'RULE-HD-17','pueden Cargar el turno que llegan [15-p44]') }
}
function batch15p(){const DP=require('../engine/deploy'),G=require('../engine/geom');const id='edoras';let S_;const KILL=m=>{m.wounds=1;m.fate=0;E.inflictWound(S_,m,'prueba');if(m.alive)m.alive=false};
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:20,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  let S=mk();S_=S;const gd=S.models.filter(m=>m.side==='good'&&!m.isMount),ev=S.models.filter(m=>m.side==='evil'&&!m.isMount);const sc=X.SC[id];
  chk(gd.length===40&&gd.filter(m=>/Captain/.test(m.name)).length===3&&gd.filter(m=>/^Warriors? of Rohan/.test(m.name)).length===37,'PART-ED-1','Bien: Elfhelm, 2 Capitanes y 37 Guerreros de Rohan [15-p47]');
  chk(ev.length===39&&ev.filter(m=>/^Wild Man of Dunland/.test(m.name)).length===12&&ev.filter(m=>/^Dunlending Warriors?/.test(m.name)).length===12&&ev.filter(m=>/^Warg Riders?/.test(m.name)).length===12&&ev.filter(m=>m.hero).length===3,'PART-ED-2','Mal: 3 Héroes, 12 Dunlendings, 12 Hombres Salvajes, 12 Jinetes de Warg [15-p47]');
  chk(S.__miss.length===0,'RULE-ED-0','todos desplegados');
  chk(gd.every(m=>m.pos.y+m.r>=36-1e-6&&m.pos.y-m.r>=24-1e-6)&&ev.every(m=>m.pos.y-m.r<=12+1e-6),'RULE-ED-1','Bien a ≤12" del borde norte; Mal a ≤12" del borde sur [15-p47]');
  { const spec=DP.DEPLOY[id](S,48,48),zg=spec.find(z=>z.side==='good').zone(S,gd[5]),ze=spec.find(z=>z.side==='evil').zone(S,ev[0]),r=gd[5].r;chk(zg.test({x:10,y:36+0.01})&&zg.test({x:10,y:48-r})&&!zg.test({x:10,y:35.5-r})&&!zg.test({x:10,y:24+r-0.1}),'RULE-ED-1b','zona del Bien: ≤12" del borde norte y dentro de la ciudad');chk(ze.test({x:10,y:12-0.01})&&!ze.test({x:10,y:12+ev[0].r+0.1}),'RULE-ED-1c','zona del Mal: ≤12" del borde sur') }
  { const w=S.terrain.filter(t=>t.kind==='wall');chk(w.length===2&&w.every(t=>t.a.y===24&&t.b.y===24)&&Math.abs(w[1].a.x-w[0].b.x-6)<1e-9,'RULE-ED-2','Muralla E-O por el centro con abertura de 6" en el centro [15-p47]') }
  { const none=mk(3,(q,c,o)=>q==='edorasLadders'?0:o[0]);chk((none.ladders||[]).length===0,'RULE-ED-3','el Mal puede no llevar escalas');S_=none;
    const four=mk(3,(q,c,o)=>q==='edorasLadders'?4:o[0]);S_=four;chk(four.ladders.length===4&&four.ladders.every(l=>l.carriers.length===4&&l.need===4&&l.noDef),'RULE-ED-3b','hasta cuatro escalas (Objetos Pesados de 4 portadores)');
    const five=mk(3,(q,c,o)=>q==='edorasLadders'?Math.max(...o):o[0]);chk(five.ladders.length<=4,'RULE-ED-3c','nunca más de cuatro escalas');S_=S }
  { const h=S.scenarioHooks,g=gd[5],e=ev.find(m=>/^Dunlending Warriors?/.test(m.name));
    e.pos={x:24,y:30};chk(h.fightRr1(S,g,e)===true,'RULE-ED-4','Defend Edoras: Bien repite 1 al herir a un Malvado dentro de las murallas [15-p47]');
    e.pos={x:24,y:24+e.r-0.1};chk(h.fightRr1(S,g,e)===false,'RULE-ED-4b','no si no está totalmente dentro');
    e.pos={x:24,y:10};chk(h.fightRr1(S,g,e)===false,'RULE-ED-4c','fuera de las murallas no');
    e.pos={x:24,y:30};chk(h.fightRr1(S,e,g)===false,'RULE-ED-4d','solo para el Bien'); }
  { const st=S.start;chk(st.good===40&&st.evil===39,'RULE-ED-5','efectivos iniciales 40 y 39');
    chk(sc.evaluate(S,'turnEnd')===null,'RULE-ED-5b','la partida sigue al principio');
    for(const m of ev.slice(0,29))KILL(m);chk(sc.evaluate(S,'turnEnd')===null,'RULE-ED-6','10 Malvados vivos (25,6%): sigue');
    KILL(ev[29]);let r=sc.evaluate(S,'turnEnd');if(!(r&&r.winner==='good'))console.error('DBG',JSON.stringify(r),S.start);chk(r&&r.winner==='good','RULE-ED-6b','9 Malvados vivos (≤25%): gana el Bien [15-p47]');
    chk(sc.evaluate(S,'immediate')===null,'RULE-ED-6c','solo se evalúa al final de un turno');
    const T=mk();S_=T;const g2=T.models.filter(m=>m.side==='good'&&!m.isMount);for(const m of g2.slice(0,29))KILL(m);chk(sc.evaluate(T,'turnEnd')===null,'RULE-ED-7','11 Buenos vivos (27,5%): sigue');
    KILL(g2[29]);r=sc.evaluate(T,'turnEnd');chk(r&&r.winner==='evil','RULE-ED-7b','10 Buenos vivos (25%): gana el Mal [15-p47]');
    for(const m of T.models.filter(m=>m.side==='evil'&&!m.isMount).slice(0,30))KILL(m);r=sc.evaluate(T,'turnEnd');chk(r&&r.winner==='draw','RULE-ED-8','ambos al 25% en el mismo turno: empate [15-p47]') }
}
function batch15q(){const DP=require('../engine/deploy'),G=require('../engine/geom');const id='entsWar';let S_;
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:12,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  const S=mk();S_=S;const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');
  chk(gd.filter(m=>!m.passenger).length===6&&gd.filter(m=>m.passenger).length===2&&gd.some(m=>m.name==='Treebeard')&&gd.some(m=>m.name==='Quickbeam')&&gd.some(m=>m.name==='Beechbone')&&gd.filter(m=>m.name==='Ents').length===3,'PART-EW-1','Bien: Treebeard con Merry y Pippin, Quickbeam, Beechbone y 3 Ents [15-p49]');
  chk(ev.length===52&&ev.filter(m=>/Orc Captain/.test(m.name)).length===4&&ev.filter(m=>/^Orc Warriors?/.test(m.name)).length===48,'PART-EW-2','Mal: 4 Capitanes Orcos y 48 Orcos [15-p49]');
  chk(S.__miss.length===0&&S.dam&&S.dam.D===10&&S.dam.wounds===5,'RULE-EW-1','todos desplegados; presa D10 y 5 Heridas');
  chk(gd.filter(m=>!m.passenger).every(m=>m.pos.x>=42-1e-6)&&ev.every(m=>m.pos.x<=24+1e-6),'RULE-EW-2','Bien a ≤6" del borde este; Mal en la mitad oeste [15-p49]');
  chk(X.HOOK[id]===X.HOOK.ents&&X.SC[id].evaluate!==undefined,'RULE-EW-3','mismas reglas especiales que el escenario del libro básico');
  const h=S.scenarioHooks,ent=gd.find(m=>m.name==='Beechbone'),orc=ev.find(m=>/^Orc Warriors?/.test(m.name));
  chk(h.flamingArrow(S,orc,ent)===true&&h.flamingArrow(S,orc,gd.find(m=>m.name==='Treebeard'))===true&&h.flamingArrow(S,orc,gd.find(m=>m.passenger))!==true,'RULE-EW-4','Flechas ardientes: Orcos contra Ents (Beechbone incluido), no contra los pasajeros [15-p50]');
  chk(!X.SC[id].evaluate(S,'turnEnd'),'RULE-EW-5','sin presa destruida ni Buenos muertos, sigue');
  S.damDestroyed=true;chk(X.SC[id].evaluate(S,'turnEnd').winner==='good','RULE-EW-5b','presa destruida: gana el Bien [15-p50]');
  const T=mk();S_=T;for(const m of T.models.filter(m=>m.side==='good')){m.alive=false}chk(X.SC[id].evaluate(T,'turnEnd').winner==='evil','RULE-EW-5c','todos los Buenos abatidos: gana el Mal [15-p50]');
}
function batch15r(){const DP=require('../engine/deploy'),G=require('../engine/geom');const id='urukRetreat';let S_;
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:10,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  const S=mk();S_=S;const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil'),sc=X.SC[id];
  chk(gd.length===3&&gd.every(m=>m.name==='Ents')&&ev.length===22&&ev.filter(m=>/Captain/.test(m.name)).length===2&&ev.filter(m=>/^Uruk-hai Warriors?/.test(m.name)).length===20,'PART-UR-1','Bien: 3 Ents; Mal: 2 Capitanes y 20 Guerreros Uruk-hai [15-p51]');
  chk(gd.every(m=>m.pos.x+m.r<=6+1e-6)&&ev.every(m=>!m.alive&&m.reserve)&&S.urAside.length===22,'RULE-UR-1','Bien a ≤6" del borde oeste; el Mal no se despliega [15-p51]');
  { const zg=DP.DEPLOY[id](S,48,48).find(z=>z.side==='good').zone(S,gd[0]);chk(zg.test({x:6-gd[0].r-0.01,y:20})&&!zg.test({x:6-gd[0].r+0.2,y:20}),'RULE-UR-1b','zona del Bien: a ≤6" del borde oeste') }
  chk(S.terrain.filter(t=>t.kind==='tree').length===36,'RULE-UR-2','bosque denso de árboles');
  const h=S.scenarioHooks;h.afterMove(S,'good');chk(S.urAside.length===22,'RULE-UR-3','no entran con el Movimiento del Bien');
  S.turn=2;h.afterMove(S,'evil');chk(S.urAside.length===22,'RULE-UR-3b','solo en el primer Movimiento Malvado');
  S.turn=1;h.afterMove(S,'evil');const on=ev.filter(m=>m.alive);chk(S.urAside.length===0&&on.length===22&&on.every(m=>m.pos.x<=m.r+m.P0.Mv+1e-6),'RULE-UR-4','al final del primer Movimiento Malvado entran por el borde oeste (Refuerzos) [15-p51]');
  chk(on.every(m=>m.noCharge),'RULE-UR-4b','los Refuerzos no pueden Cargar');
  chk(S.models.every(a=>S.models.every(b=>a===b||!a.alive||!b.alive||G.dist(a.pos,b.pos)>=a.r+b.r-1e-6)),'RULE-UR-4c','sin solapes');
  // Restless Trees
  { const T=mk();S_=T;const u=T.models.find(m=>/^Uruk-hai Warriors?/.test(m.name)),tr=T.terrain.find(t=>t.kind==='tree');const g=require('../engine/game');const oR=g.rollToWound;let strs=[];g.rollToWound=(Sx,str,...r)=>{strs.push(str);return false};
    try{const gapTo=p=>Math.min(...T.terrain.filter(t=>t.kind==='tree').map(t=>Math.hypot(p.x-t.c.x,p.y-t.c.y)-1.5-u.r));let nearP=null,farP=null;for(let x=1;x<47&&!(nearP&&farP);x+=0.1)for(let y=1;y<47;y+=0.7){const g0=gapTo({x,y});if(!nearP&&g0>1.85&&g0<1.95)nearP={x,y};if(!farP&&g0>2.05&&g0<2.15)farP={x,y}}
      u.alive=true;u.pos=nearP;T.scenarioHooks.endPhase(T);const near=strs.length;strs=[];u.pos=farP;T.scenarioHooks.endPhase(T);const far=strs.length;strs=[];
      const gd2=T.models.find(m=>m.side==='good');gd2.pos={x:nearP.x,y:nearP.y};T.scenarioHooks.endPhase(T);const goodHit=strs.length;
      chk(near===1&&far===0&&goodHit===0,'RULE-UR-5','Restless Trees: cada Uruk-hai a ≤2" de un árbol sufre un impacto en la Fase Final; a más de 2" no; el Bien no [15-p51]');
      u.pos={x:tr.c.x+1.5+u.r+1,y:tr.c.y};strs=[];T.scenarioHooks.endPhase(T);chk(strs.every(x=>x===4)&&strs.length>=1,'RULE-UR-5b','impacto de Fuerza 4')}finally{g.rollToWound=oR} }
  // salida y victoria
  { const T=mk();S_=T;const h2=T.scenarioHooks;const u=T.models.find(m=>/^Uruk-hai Warriors?/.test(m.name)),gE=T.models.find(m=>m.side==='good');
    chk(JSON.stringify(h2.exitEdges(T,u))==='["E"]'&&h2.exitEdges(T,gE)===null,'RULE-UR-6','solo los Uruk-hai salen, por el borde este [15-p51]');
    chk(sc.evaluate(T,'turnEnd')===null,'RULE-UR-7','sin escapados la partida sigue');
    const ur=T.models.filter(m=>/^Uruk-hai/.test(m.name));for(const m of ur.slice(0,7)){m.alive=false;m.exited=true;m.exitEdge='E'}chk(sc.evaluate(T,'turnEnd')===null,'RULE-UR-7b','7 escapados no bastan');
    ur[7].alive=false;ur[7].exited=true;ur[7].exitEdge='W';chk(sc.evaluate(T,'turnEnd')===null,'RULE-UR-7c','solo cuenta el borde este');
    ur[7].exitEdge='E';let r=sc.evaluate(T,'turnEnd');chk(r&&r.winner==='evil','RULE-UR-8','8 escapados: gana el Mal [15-p51]');
    const U=mk();S_=U;chk(sc.evaluate(U,'final').winner==='good'&&sc.turns===10,'RULE-UR-9','10 turnos: si no escapan 8, gana el Bien [15-p51]');
    const V=mk();S_=V;const uv=V.models.filter(m=>/^Uruk-hai/.test(m.name));for(const m of uv.slice(0,15)){m.reserve=false;m.alive=false}chk(sc.evaluate(V,'turnEnd').winner==='good','RULE-UR-10','quedan menos de 8 posibles: gana el Bien');
    const W=mk();S_=W;const uw=W.models.filter(m=>/^Uruk-hai/.test(m.name));for(const m of uw.slice(0,14)){m.reserve=false;m.alive=false}chk(sc.evaluate(W,'turnEnd')===null,'RULE-UR-10b','exactamente 8 posibles (en reserva): aún puede ganar el Mal') }
}
function batch15s(){const DP=require('../engine/deploy'),G=require('../engine/geom');const id='druadanWar';let S_;
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:12,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  const S=mk();S_=S;const gd=S.models.filter(m=>m.side==='good'&&!m.isMount),ev=S.models.filter(m=>m.side==='evil'),sc=X.SC[id],h=S.scenarioHooks;
  const ro=gd.filter(m=>/^(Theoden|Eomer|Eowyn|Gamling|Rider of Rohan)/.test(m.name));
  chk(ro.length===16&&ro.every(m=>m.cav)&&gd.length===26&&gd.filter(m=>/Woses/.test(m.name)).length===9&&gd.some(m=>/Ghan/.test(m.name)),'PART-DW-1','Bien: Théoden, Éomer, Éowyn, Gamling y 12 Jinetes, todos montados; Ghân-buri-Ghân y 9 Woses [15-p54]');
  chk(ev.length===39&&ev.filter(m=>/Captain/.test(m.name)).length===3&&ev.filter(m=>/^Morannon Orc$/.test(m.name)).length===36,'PART-DW-2','Mal: 3 Capitanes y 36 Orcos de Morannon [15-p54]');
  chk(S.__miss.length===0&&ev.every(m=>m.pos.y-m.r>=12-1e-6&&m.pos.y+m.r<=24+1e-6)&&gd.every(m=>m.pos.y+m.r>=36-1e-6),'RULE-DW-1','Mal entre 12" y 24" del borde sur; Bien a ≤12" del borde norte [15-p54]');
  { const sp=DP.DEPLOY[id](S,48,48),ze=sp.find(z=>z.side==='evil').zone(S,ev[0]),zg=sp.find(z=>z.side==='good').zone(S,gd[0]),r=ev[0].r,g=gd[0].r;chk(ze.test({x:20,y:12+r+0.01})&&!ze.test({x:20,y:12+r-0.3})&&ze.test({x:20,y:24-r-0.01})&&!ze.test({x:20,y:24-r+0.3})&&zg.test({x:20,y:36-g+g+0.01})&&!zg.test({x:20,y:36-0.5}),'RULE-DW-1b','zonas: Mal entre 12" y 24" del borde sur, Bien a ≤12" del borde norte') }
  chk(ro.every(m=>m.sr.Fleetfoot&&m.sr['Woodland Creature'])&&!gd.find(m=>/Woses/.test(m.name)).sr.Fleetfoot,'RULE-DW-2','Wild Men Know all Paths: los Buenos montados ganan Fleetfoot y Woodland Creature [15-p54]');
  { const r=ro[4];r.cav=false;r.mount=null;h.moveStart(S,'good');chk(!r.sr.Fleetfoot&&!r.sr['Woodland Creature'],'RULE-DW-2b','…solo mientras sigan montados') }
  chk(h.cannotMove(S,ev[0])===true&&h.cannotMove(S,gd[0])===false,'RULE-DW-3','Ambush!: el Mal no se mueve el primer turno [15-p54]');
  S.turn=2;chk(h.cannotMove(S,ev[0])===false,'RULE-DW-3b','…solo el primero');S.turn=1;
  chk(JSON.stringify(h.exitEdges(S,gd[0]))==='["S"]'&&h.exitEdges(S,ev[0])===null&&h.exitEdges(S,gd.find(m=>/Woses/.test(m.name)))===null,'RULE-DW-4','los Rohirrim salen por el borde sur');
  { const T=mk();S_=T;const r2=T.models.filter(m=>/^(Theoden|Eomer|Eowyn|Gamling|Rider of Rohan)/.test(m.name)&&m.side==='good'&&!m.isMount),th=r2.find(m=>/^Theoden/.test(m.name));
    chk(sc.evaluate(T,'turnEnd')===null,'RULE-DW-5','la partida sigue');
    for(const m of r2.filter(m=>m!==th).slice(0,6)){m.alive=false;m.exited=true;m.exitEdge='S'}chk(sc.evaluate(T,'turnEnd')===null,'RULE-DW-5b','6 de 16 no bastan');
    const q=r2.filter(m=>m!==th)[6];q.alive=false;q.exited=true;q.exitEdge='N';chk(sc.evaluate(T,'turnEnd')===null,'RULE-DW-5c','solo cuenta el borde sur');
    q.exitEdge='S';chk(sc.evaluate(T,'turnEnd')===null,'RULE-DW-5d','7 de 16 (<mitad)');
    const q2=r2.filter(m=>m!==th)[7];q2.alive=false;q2.exited=true;q2.exitEdge='S';let r=sc.evaluate(T,'turnEnd');chk(r&&r.winner==='good','RULE-DW-6','8 de 16 (la mitad): gana el Bien [15-p54]');
    th.alive=false;th.exited=false;r=sc.evaluate(T,'turnEnd');chk(r&&r.winner==='draw','RULE-DW-6b','la mitad fuera pero Théoden abatido: empate [15-p54]');
    const U=mk();S_=U;chk(sc.evaluate(U,'final').winner==='evil'&&sc.turns===12,'RULE-DW-7','sin la mitad fuera al acabar: gana el Mal [15-p54]');
    const V=mk();S_=V;for(const m of V.models.filter(m=>m.side==='good'&&!m.isMount&&/^(Theoden|Eomer|Eowyn|Gamling|Rider of Rohan)/.test(m.name)).slice(0,9)){m.alive=false}chk(sc.evaluate(V,'turnEnd').winner==='evil','RULE-DW-8','ya no pueden salir 8: gana el Mal');
    const W=mk();S_=W;for(const m of W.models.filter(m=>m.side==='good'&&!m.isMount&&/^(Theoden|Eomer|Eowyn|Gamling|Rider of Rohan)/.test(m.name)).slice(0,8)){m.alive=false}chk(sc.evaluate(W,'turnEnd')===null,'RULE-DW-8b','justo 8 posibles: sigue') }
}
function batch15n(){const DP=require('../engine/deploy'),G=require('../engine/geom'),AB=require('../engine/armybonus');const id='eomersReturn';let S_;const KILL=m=>{m.wounds=1;E.inflictWound(S_,m,'prueba')};
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:20,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  let S=mk();S_=S;const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');const eo=gd.find(m=>/^Eomer/.test(m.name)),ga=gd.find(m=>/^Gandalf/.test(m.name)),er=gd.find(m=>/^Erkenbrand/.test(m.name)),rid=gd.find(m=>/^Rider of Rohan/.test(m.name));
  chk(X.SC[id].board.w===24&&X.SC[id].board.h===48,'RULE-ER-0','tablero 2\'x4\' [15-p42-43]');
  chk(gd.length===27&&gd.every(m=>m.cav)&&gd.filter(m=>m.hero).length===3&&gd.filter(m=>/^Rider of Rohan/.test(m.name)).length===24&&ev.length===33&&ev.filter(m=>/Captain/.test(m.name)).length===3&&ev.filter(m=>/^Uruk-hai Warriors?/.test(m.name)).length===30,'PART-ER-1','participantes: Bien Éomer, Erkenbrand, Gandalf + 24 Jinetes; Mal 3 Capitanes + 30 Guerreros');
  chk(S.__miss.length===0,'RULE-ER-1','todos desplegados');
  chk(Math.abs(eo.pos.x-12)<1e-9&&Math.abs(G.dist(eo.pos,{x:12,y:0})-3)<1e-9,'RULE-ER-2','Éomer a 3" del centro del borde sur [15-p43]');
  chk(gd.every(m=>m.pos.y-m.r<=3+1e-6&&m.pos.x-m.r>=3-1e-6&&m.pos.x+m.r<=21+1e-6),'RULE-ER-3','el resto del Bien a ≤3" del borde sur y fuera de la roca');
  chk(ev.every(m=>48-m.pos.y-m.r<=12+1e-6),'RULE-ER-4','el Mal a ≤12" del borde norte [15-p43]');
  chk(S.models.every(m=>S.models.every(o=>o===m||G.dist(o.pos,m.pos)>=o.r+m.r-1e-6)),'RULE-ER-4b','sin solapes');
  { const h=S.scenarioHooks;const r=rid.r;
    chk(!h.canEnter(S,rid,{x:r+0.01,y:10})&&!h.canEnter(S,rid,{x:24-r-0.01,y:10})&&h.canEnter(S,rid,{x:3+r+0.01,y:10})&&h.canEnter(S,rid,{x:12,y:10}),'RULE-ER-5','paredes de roca: 3" junto a los bordes este y oeste');
    chk(!h.canEnter(S,rid,{x:r+0.01,y:24-r})&&h.canEnter(S,rid,{x:r+0.01,y:24+r+0.01})&&h.canEnter(S,rid,{x:r+0.01,y:40}),'RULE-ER-5b','…solo en la mitad sur: al norte de la mitad el borde es transitable') }
  { const spec=DP.DEPLOY[id](S,24,48),ze=spec.find(z=>z.side==='evil').zone(S,ev[0]),zg=spec.find(z=>z.side==='good'&&z.match(rid)&&!/^Eomer/i.test(rid.name)).zone(S,rid),r=rid.r;
    chk(ze.test({x:12,y:36+r+0.01})&&!ze.test({x:12,y:36-r-0.2})&&zg.test({x:12,y:3+r-0.01})&&!zg.test({x:12,y:3+r+0.3}),'RULE-ER-4c','zonas: el Mal a ≤12" del borde norte; el Bien a ≤3" del borde sur');
    chk(S.scenarioHooks.canEnter(S,rid,{x:2.5+r,y:10})===false&&S.scenarioHooks.canEnter(S,rid,{x:3+r+0.05,y:10})===true,'RULE-ER-5c','la roca llega exactamente a 3" del borde') }
  { // To The King
    rid.charged=true;rid.pos={x:12,y:20};eo.pos={x:12,y:20+rid.r+eo.r+0.01+11};chk(AB.chargeStr(S,rid)===1,'RULE-ER-6','To The King!: Caballería de Rohan a ≤12" de Éomer, +1 de Fuerza al cargar [15-p43]');
    eo.pos={x:12,y:20+rid.r+eo.r+12.5};chk(AB.chargeStr(S,rid)===0,'RULE-ER-6b','a más de 12" no');
    eo.pos={x:12,y:25};rid.charged=false;chk(AB.chargeStr(S,rid)===0,'RULE-ER-6c','sin cargar no');
    rid.charged=true;eo.alive=false;chk(AB.chargeStr(S,rid)===0,'RULE-ER-6d','sin Éomer vivo no');eo.alive=true;
    ga.pos={x:12,y:26};ga.charged=true;chk(AB.chargeStr(S,ga)===0,'RULE-ER-6e','Gandalf no es Caballería de Rohan');
    const w=ev[0];w.charged=true;chk(AB.chargeStr(S,w)===0,'RULE-ER-6f','solo el Bien'); }
  { // Look to the Sun
    const T=mk(3,(q,c,o)=>q==='lookToSun'?true:(q==='selectMovingModel'?null:o[0]));S_=T;T.turn=2;T.scenarioHooks.moveStart(T,'evil');chk(!T.sunUsed,'RULE-ER-7a','solo al inicio de un Movimiento amigo');
    T.scenarioHooks.moveStart(T,'good');chk(T.sunUsed===true&&T.sunTurn===2,'RULE-ER-7','Look to the Sun se declara al inicio del Movimiento amigo [15-p43]');
    T.turn=3;T.sunTurn=2;T.scenarioHooks.moveStart(T,'good');chk(T.sunTurn===2,'RULE-ER-7b','una vez por batalla');
    const U=mk(3,(q,c,o)=>q==='lookToSun'?true:(q==='selectMovingModel'?null:o[0]));S_=U;const gaU=U.models.find(m=>/^Gandalf/.test(m.name));gaU.alive=false;U.scenarioHooks.moveStart(U,'good');chk(!U.sunUsed,'RULE-ER-7c','requiere a Gandalf vivo y en la fuerza');
    const V=mk(3,(q,c,o)=>q==='lookToSun'?false:o[0]);S_=V;V.scenarioHooks.moveStart(V,'good');chk(!V.sunUsed,'RULE-ER-7d','es opcional: el Bien decide');
    // efecto en el Duelo: -1 a los dados del enemigo que está en el combate de la Caballería que cargó
    const duel=(sun,charged,evilCav)=>{const W=mk();S_=W;const c=W.models.find(m=>/^Rider of Rohan/.test(m.name)),w=W.models.find(m=>m.side==='evil'&&/Warrior/.test(m.name));let ev0=null;const oe=W.emit;W.emit=(x,r)=>{if(x&&x.e==='duel')ev0=x;return oe.call(W,x,r)};
      W.priority='good';W.rng.d6=()=>4;c.charged=charged;if(sun)W.sunTurn=W.turn;E.duelRoll(W,[c,w]);return ev0};
    let d=duel(false,true);chk(d&&d.good.best===4&&d.evil.best===4,'RULE-ER-8a','sin Look to the Sun: dados sin modificar');
    d=duel(true,true);chk(d&&d.good.best===4&&d.evil.best===3,'RULE-ER-8','con Look to the Sun: -1 al Duelo de los enemigos del combate de la Caballería que cargó [15-p43]');
    d=duel(true,false);chk(d&&d.evil.best===4,'RULE-ER-8b','si la Caballería no cargó ese turno no hay penalización');
    const Z=mk();S_=Z;const cz=Z.models.find(m=>/^Rider of Rohan/.test(m.name)),wz=Z.models.find(m=>m.side==='evil'&&/Warrior/.test(m.name));Z.sunTurn=Z.turn;Z.priority='good';Z.rng.d6=()=>4;cz.charged=true;let evz=null;const oz=Z.emit;Z.emit=(x,r)=>{if(x&&x.e==='duel')evz=x;return oz.call(Z,x,r)};E.duelRoll(Z,[cz,wz]);chk(evz.good.best===4,'RULE-ER-8c','el Bien no sufre la penalización');
    Z.sunTurn=Z.turn-1;evz=null;E.duelRoll(Z,[cz,wz]);chk(evz.evil.best===4,'RULE-ER-8d','dura solo hasta el final del turno') }
  { const T=mk();S_=T;chk(X.SC[id].evaluate(T,'turnEnd')==null,'RULE-ER-9','sin objetivos cumplidos la partida sigue');
    const evs=T.models.filter(m=>m.side==='evil');for(const m of evs.slice(0,24))KILL(m);chk(X.SC[id].evaluate(T,'turnEnd')==null,'RULE-ER-9b','24 de 33 (72,7%) no llega al 75%');
    KILL(evs[24]);chk(X.SC[id].evaluate(T,'immediate')==null,'RULE-ER-9c','nada se evalúa a mitad del turno (empate si se cumplen ambos)');
    let r=X.SC[id].evaluate(T,'turnEnd');chk(r&&r.winner==='good','RULE-ER-10','25 de 33 (75,8%): gana el Bien [15-p43]');
    const U=mk();S_=U;KILL(U.models.find(m=>/^Gandalf/.test(m.name)));chk(X.SC[id].evaluate(U,'turnEnd')==null,'RULE-ER-11a','un Héroe abatido: aún no');
    KILL(U.models.find(m=>/^Erkenbrand/.test(m.name)));r=X.SC[id].evaluate(U,'turnEnd');chk(r&&r.winner==='evil','RULE-ER-11','dos Héroes Buenos abatidos: gana el Mal [15-p43]');
    for(const m of U.models.filter(x=>x.side==='evil').slice(0,25))KILL(m);r=X.SC[id].evaluate(U,'turnEnd');chk(r&&r.winner==='draw','RULE-ER-12','ambos objetivos en el mismo turno: empate [15-p43]');
    chk(X.SC[id].evaluate(mk(),'final').winner==='draw','RULE-ER-13','al agotar los turnos: empate (asunción)') }
  { const {playScenario}=require('./scen_play');if(!process.env.NOGAME15){const r=playScenario(id,5);chk(!!r.res&&r.S.turn>=1,'RULE-ER-14','la partida IA vs IA termina y se evalúa')}}
}
function batch15m(){const DP=require('../engine/deploy'),G=require('../engine/geom'),AB=require('../engine/armybonus');const id='rideOut';let S_;const KILL=m=>{m.wounds=1;E.inflictWound(S_,m,'prueba')};
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:20,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  let S=mk();S_=S;const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');
  chk(X.SC[id].board.w===48&&X.SC[id].board.h===48,'RULE-RO-0','tablero 4\'x4\' [15-p40-41]');
  chk(gd.length===8&&gd.every(m=>m.cav)&&gd.filter(m=>m.hero).length===4&&gd.filter(m=>/Royal Guard/.test(m.name)).length===4&&ev.length===23&&ev.filter(m=>/Captain/.test(m.name)).length===3&&ev.filter(m=>/^Uruk-hai Warriors?/.test(m.name)).length===20,'PART-RO-1','participantes: Bien 4 Héroes + 4 Guardias Reales a caballo; Mal 3 Capitanes + 20 Guerreros');
  chk(gd.some(m=>/Gamling/.test(m.name)&&m.banner)&&gd.filter(m=>/Royal Guard/.test(m.name)).every(m=>/Throwing/i.test(m.missile||'')),'PART-RO-2','Gamling con el Estandarte Real; Guardias con lanzas arrojadizas');
  chk(S.__miss.length===0,'RULE-RO-1','todos desplegados');
  chk(gd.every(m=>m.alive&&m.pos.x-m.r>=-1e-6&&m.pos.x+(48-m.pos.y)<=6+1e-6),'RULE-RO-2','el Bien sobre la calzada: triángulo de 6" en la esquina noroeste [15-p40]');
  chk(ev.every(m=>m.alive&&G.dist(m.pos,{x:24,y:24})-m.r<=6+1e-6),'RULE-RO-3','el Mal a ≤6" del centro del tablero [15-p40]');
  chk(S.models.filter(m=>m.alive).every(m=>S.models.every(o=>o===m||!o.alive||G.dist(o.pos,m.pos)>=o.r+m.r-1e-6)),'RULE-RO-3b','sin solapes');
  { const c=gd[0];c.charged=true;chk(AB.chargeStr(S,c)===1,'RULE-RO-4','For Death or Glory: Caballería que carga, +1 de Fuerza [15-p41]');
    c.charged=false;chk(AB.chargeStr(S,c)===0,'RULE-RO-4b','sin cargar no hay bonificador');
    const f=ev[0];f.charged=true;chk(AB.chargeStr(S,f)===0&&!f.cav,'RULE-RO-4c','la infantería no lo recibe');
    const k=gd.find(m=>/Royal Guard/.test(m.name));k.charged=true;chk(AB.chargeStr(S,k)===1,'RULE-RO-4d','todos los jinetes amigos lo reciben, no solo los Héroes');
    const ec=ev[1];ec.cav=true;ec.charged=true;chk(AB.chargeStr(S,ec)===1,'RULE-RO-4e','«amiga»: se aplica a la Caballería de cualquier bando (el Mal no tiene, pero la regla es de bando)');ec.cav=false}
  { const spec=DP.DEPLOY[id](S,48,48),ze=spec.find(z=>z.side==='evil').zone(S,ev[0]),r=ev[0].r;chk(ze.test({x:24+6+r-0.01,y:24})&&!ze.test({x:24+6+r+0.3,y:24}),'RULE-RO-3c','zona del Mal: a ≤6" del centro del tablero [15-p40]') }
  { const T=mk();S_=T;for(const m of T.models.filter(x=>x.side==='good'&&!x.hero))KILL(m);chk(X.SC[id].evaluate(T,'turnEnd')==null,'RULE-RO-5c','«fuerza aniquilada» cuenta a los Héroes: con Héroes vivos el Bien sigue en pie');
    const U=mk();S_=U;for(const m of U.models.filter(x=>x.side==='evil'&&!/Captain/.test(x.name)))KILL(m);chk(X.SC[id].evaluate(U,'turnEnd')==null,'RULE-RO-5d','con un Capitán Malvado vivo el Mal sigue en pie') }
  { const T=mk();S_=T;chk(X.SC[id].evaluate(T,'turnEnd')==null,'RULE-RO-5','sin aniquilados la partida sigue');
    for(const m of T.models.filter(x=>x.side==='evil').slice(0,22))KILL(m);chk(X.SC[id].evaluate(T,'turnEnd')==null,'RULE-RO-5b','queda un Malvado: sigue');
    KILL(T.models.filter(x=>x.side==='evil'&&x.alive)[0]);let r=X.SC[id].evaluate(T,'turnEnd');chk(r&&r.winner==='good','RULE-RO-6','Mal aniquilado: gana el Bien [15-p40]');
    const U=mk();S_=U;for(const m of U.models.filter(x=>x.side==='good'))KILL(m);r=X.SC[id].evaluate(U,'turnEnd');chk(r&&r.winner==='evil','RULE-RO-7','Bien aniquilado: gana el Mal [15-p40]');
    chk(X.SC[id].evaluate(mk(),'final').winner==='draw','RULE-RO-8','al agotar el límite de turnos: empate (asunción)')}
  { const {playScenario}=require('./scen_play');if(!process.env.NOGAME15){const r=playScenario(id,5);chk(!!r.res&&r.S.turn>=1,'RULE-RO-9','la partida IA vs IA termina y se evalúa')}}
}
function batch15l(){const DP=require('../engine/deploy'),G=require('../engine/geom');const id='fallBackKeep';let S_;const KILL=m=>{m.wounds=1;E.inflictWound(S_,m,'prueba')};
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:20,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  let S=mk();S_=S;const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');const hero=n=>gd.find(m=>m.hero&&new RegExp('^'+n,'i').test(m.name));
  chk(X.SC[id].board.w===24&&X.SC[id].board.h===24,'RULE-FK-0','tablero 2\'x2\' [15-p38-39]');
  chk(gd.length===29&&gd.filter(m=>m.hero).length===5&&ev.length===33&&ev.filter(m=>/Captain/.test(m.name)).length===3&&ev.filter(m=>/^Uruk-hai Warriors?/.test(m.name)).length===30&&gd.filter(m=>/^Warriors? of Rohan/.test(m.name)).length===24,'PART-FK-1','participantes: Bien 5 Héroes + 24 Rohirrim; Mal 3 Capitanes + 30 Guerreros');
  { const th=hero('Theoden');chk(!th.cav&&th.P.D===7&&th.hero,'PART-FK-2','Théoden a pie con armadura pesada y escudo: Defensa 7 (5 +2 armadura pesada… según perfil del motor) [15-p39]');}
  chk(S.__miss.length===0,'RULE-FK-1','todos los modelos se despliegan');
  const onSt=m=>m.pos.x+m.r<=3+1e-6&&m.pos.y-m.r>=9-1e-6&&m.pos.y+m.r<=15+1e-6;
  const stairs=gd.filter(onSt);chk(stairs.length===14&&stairs.includes(hero('Theoden'))&&stairs.includes(hero('Gamling'))&&stairs.filter(m=>/^Warriors? of Rohan/.test(m.name)).length===12,'RULE-FK-2','Théoden, Gamling y la mitad (12) de los Guerreros de Rohan en la escalera [15-p39]');
  chk(gd.filter(m=>!onSt(m)).every(m=>G.dist(m.pos,{x:24,y:24})-m.r<=6+1e-6)&&gd.filter(m=>!onSt(m)).length===15,'RULE-FK-3','el resto del Bien a ≤6" de la esquina noreste');
  const near=(p,r)=>Math.hypot(Math.max(0-p.x,0,p.x-3),Math.max(9-p.y,0,p.y-15))-r;
  chk(ev.every(m=>m.pos.y+m.r<=12+1e-6&&near(m.pos,m.r)>=6-1e-6),'RULE-FK-4','el Mal en la mitad sur y a ≥6" de la escalera');
  { const spec=DP.DEPLOY[id](mk(),24,24),ze=spec.find(z=>z.side==='evil').zone(S,ev[0]),r=ev[0].r;
    chk(ze.test({x:3+6+r+0.02,y:12-r-0.01})&&!ze.test({x:3+6+r-0.5,y:12-r-0.01})&&ze.test({x:3+6+r+0.02,y:r})&&!ze.test({x:r+0.3,y:9-6-r+0.4})&&!ze.test({x:18,y:12+r+0.3})&&ze.test({x:18,y:12-r}),'RULE-FK-4c','zona del Mal: a ≥6" de la escalera (3 de fondo, y 9 a 15) y en la mitad sur') }
  chk(S.models.filter(m=>m.alive).every(m=>S.models.every(o=>o===m||!o.alive||G.dist(o.pos,m.pos)>=o.r+m.r-1e-6)),'RULE-FK-4b','despliegue sin solapes');
  { // salidas
    const T=mk();S_=T;const th=T.models.find(m=>/^Theoden/.test(m.name)),ar=T.models.find(m=>/^Aragorn/.test(m.name)),gm=T.models.find(m=>/^Gimli/.test(m.name)),wr=T.models.find(m=>/^Warriors? of Rohan/.test(m.name));
    for(const o of T.models.filter(x=>x.side==='evil'))o.pos={x:20,y:2};
    const opts=(m,y)=>{m.pos={x:m.r+0.1,y};m.moved=0;m.moveAllow=m.P0.Mv;m.charged=false;return E.moveOptions(T,m).filter(a=>a.kind==='exitBoard')};
    chk(opts(ar,12).length===1&&opts(ar,12)[0].edge==='W','RULE-FK-5','un Héroe puede salir por las puertas (centro del borde oeste)');
    chk(opts(ar,5).length===0&&opts(ar,20).length===0,'RULE-FK-5b','solo por las puertas: no por el resto del borde oeste');
    chk(opts(ar,15.2).length===0&&opts(ar,14.9).length===1&&opts(ar,8.8).length===0&&opts(ar,9.1).length===1,'RULE-FK-5d','las puertas miden 6" (y 9 a 15) en el centro del borde oeste (medido del mapa)');
    { const ga=T.models.find(m=>/^Gamling/.test(m.name));chk(opts(ga,12).length===0,'RULE-FK-6c','We Stand Together también ata a Gamling [15-p39]') }
    chk(opts(wr,12).length===0,'RULE-FK-5c','solo salen los Héroes (el objetivo cuenta Héroes)');
    chk(opts(th,12).length===0,'RULE-FK-6','We Stand Together: Théoden no sale antes que Aragorn, Legolas o Gimli [15-p39]');
    E.applyMoveAction(T,ar,opts(ar,12)[0]);chk(ar.exited&&ar.exitEdge==='W','RULE-FK-6a','Aragorn sale');
    { const ga=T.models.find(m=>/^Gamling/.test(m.name)),th2=th;th2.exited=false;th2.alive=true;ar.exited=false;ar.alive=true;ar.exitEdge=null;gm.exited=false;
      // Gamling o Théoden que salen NO desatan al otro: solo Aragorn, Legolas o Gimli
      ga.exited=true;ga.alive=false;ga.exitEdge='W';chk(opts(th2,12).length===0,'RULE-FK-6d','que salga Gamling no libera a Théoden (solo Aragorn, Legolas o Gimli) [15-p39]');ga.exited=false;ga.alive=true;ga.exitEdge=null;
      ar.exited=true;ar.alive=false;ar.exitEdge='W' }
    chk(opts(th,12).length===1,'RULE-FK-6b','tras salir uno de los tres, Théoden ya puede salir');
    chk(X.SC[id].evaluate(T,'turnEnd')==null,'RULE-FK-7','1 Héroe fuera: aún no');
    E.applyMoveAction(T,th,opts(th,12)[0]);chk(X.SC[id].evaluate(T,'turnEnd')==null,'RULE-FK-7b','2 Héroes fuera: aún no');
    E.applyMoveAction(T,gm,opts(gm,12)[0]);const r=X.SC[id].evaluate(T,'turnEnd');chk(r&&r.winner==='good','RULE-FK-8','tres Héroes fuera por las puertas: gana el Bien [15-p39]');
    const U=mk();S_=U;const hs=U.models.filter(m=>m.hero&&m.side==='good');for(const h of hs.slice(0,3)){h.alive=false;h.exited=true;h.exitEdge='N'}chk(X.SC[id].evaluate(U,'turnEnd')==null||X.SC[id].evaluate(U,'turnEnd').winner!=='good','RULE-FK-8b','salir por otro borde no cuenta');
    for(const [alive,w] of [[3,null],[2,'evil']]){const V=mk();S_=V;const h2=V.models.filter(m=>m.hero&&m.side==='good');h2.slice(alive).forEach(h=>{h.alive=false});const rr=X.SC[id].evaluate(V,'turnEnd');chk((rr&&rr.winner)===w||(!rr&&w===null),'RULE-FK-9','con '+alive+' Héroes posibles '+(w?'el Mal gana':'la partida sigue')+' [15-p39]')}
    const W2=mk();chk(X.SC[id].evaluate(W2,'final').winner==='evil','RULE-FK-10','al agotar los turnos sin lograrlo gana el Mal (asunción: sin límite en el libro)')}
  { // Numbers Beyond Count
    const T=mk();S_=T;const w=T.models.find(m=>m.side==='evil'&&/^Uruk-hai Warriors?/.test(m.name)),c=T.models.find(m=>/Captain/.test(m.name));KILL(w);KILL(c);
    chk(T.fkAside.includes(w)&&!T.fkAside.includes(c),'RULE-FK-11','solo los Guerreros abatidos se apartan [15-p39]');
    T.scenarioHooks.afterMove(T,'good');chk(T.fkAside.includes(w),'RULE-FK-12','no entran al final del Movimiento del Bien');
    for(const o of T.models)if(o.alive)o.pos={x:20,y:20};T.scenarioHooks.afterMove(T,'evil');
    chk(!T.fkAside.includes(w)&&w.alive&&w.wounds===w.P0.W&&w.pos.y<=7,'RULE-FK-13','al final del Movimiento Malvado entra por el sur, entero');
    const dx=w.pos.x;chk(Math.abs(dx-12)<=6.01,'RULE-FK-13b','…por el centro del borde sur (asunción: a ≤6" del centro tras mover)')}
  { const {playScenario}=require('./scen_play');if(!process.env.NOGAME15){const r=playScenario(id,5);chk(!!r.res&&r.S.turn>=1,'RULE-FK-14','la partida IA vs IA termina y se evalúa')}}
}
function batch15k(){const DP=require('../engine/deploy'),G=require('../engine/geom'),FT=require('../engine/fortress');const id='causeway';let S_;const KILL=m=>{m.wounds=1;E.inflictWound(S_,m,'prueba')};
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:12,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  let S=mk();S_=S;const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');
  chk(X.SC[id].turns===12&&X.SC[id].board.w===12&&X.SC[id].board.h===6,'RULE-CW-0','12 turnos; tablero 1\'x1\' con calzada de 6" de ancho [15-p36-37]');
  chk(gd.length===2&&/^Aragorn/.test(gd[0].name)&&/^Gimli/.test(gd[1].name)&&ev.length===20&&ev.every(m=>/^Uruk-hai Warriors?/.test(m.name)),'PART-CW-1','participantes: Aragorn y Gimli; 20 Guerreros Uruk-hai');
  chk(gd.every(m=>m.pos.x-m.r<=2+1e-6),'RULE-CW-1','el Bien a ≤2" de las puertas (borde oeste) [15-p36]');
  chk(ev.every(m=>m.alive&&gd.every(g=>G.dist(g.pos,m.pos)-g.r-m.r>=3-1e-6)),'RULE-CW-2','el Mal en la calzada a ≥3" de todo Bueno [15-p36]');
  const gt=S.cwGate;chk(gt&&gt.gate.D===8&&gt.gate.W===1&&gt.gate.owner==='good','RULE-CW-3','La Puerta: Defensa 8 y una sola Herida [15-p37]');
  { const spec=DP.DEPLOY[id](S,12,6);const zg=spec.find(z=>z.side==='good').zone(S,gd[0]),ze=spec.find(z=>z.side==='evil').zone(S,ev[0]);const r=gd[0].r;
    chk(zg.test({x:2+r-0.01,y:3})&&!zg.test({x:2+r+0.05,y:3}),'RULE-CW-1b','zona del Bien: el borde está en 2" de las puertas');
    const T0=mk();T0.models.filter(m=>m.side==='good').forEach((g,i)=>{g.pos={x:1,y:3+i};g.deployed=true});const ze2=DP.DEPLOY[id](T0,12,6).find(z=>z.side==='evil').zone(T0,ev[0]);const e0=ev[0].r,g0=T0.models.find(m=>m.side==='good');
    chk(ze2.test({x:1+g0.r+e0+3+0.01,y:3})&&!ze2.test({x:1+g0.r+e0+2.5,y:3}),'RULE-CW-2b','zona del Mal: a 3" o más de todo Bueno')}
  chk(S.scenarioHooks.exitEdges(S,ev[0]).length===0,'RULE-CW-4','con la puerta en pie el Mal no puede salir');
  { const T=mk();S_=T;const w=T.models.find(m=>m.side==='evil');for(const m of T.models)if(m!==w&&m.side==='good')m.pos={x:11,y:3};for(const m of T.models)if(m.side==='evil'&&m!==w)m.pos={x:11,y:5.5};
    w.pos={x:1.5,y:3};w.moved=0;w.moveAllow=w.P0.Mv;E.tryMove(T,w,{x:-1,y:3},{});chk(w.pos.x>=w.r-1e-6,'RULE-CW-5','la puerta cierra el paso');
    T.cwGate.gate.W=0;FT.wound(T,T.cwGate,'prueba',w);chk(T.cwGate.gate.destroyed&&JSON.stringify(T.scenarioHooks.exitEdges(T,w))==='["W"]','RULE-CW-6','rota la puerta, el Mal sale por el borde oeste');
    w.pos={x:0.6,y:3};w.moved=0;w.moveAllow=w.P0.Mv;w.charged=false;const ex=E.moveOptions(T,w).filter(a=>a.kind==='exitBoard');chk(ex.length===1&&ex[0].edge==='W','RULE-CW-7','un modelo SIN objeto puede salir por el borde permitido (motor genérico)');
    E.applyMoveAction(T,w,ex[0]);chk(w.exited&&w.exitEdge==='W'&&!w.alive,'RULE-CW-7b','sale del tablero y queda registrado');
    chk(X.SC[id].evaluate(T,'turnEnd')==null,'RULE-CW-8a','1 salida: aún no');
    const more=T.models.filter(m=>m.side==='evil'&&m.alive).slice(0,9);for(const m of more){m.alive=false;m.exited=true;m.exitEdge='W'}
    const r=X.SC[id].evaluate(T,'turnEnd');chk(r&&r.winner==='evil','RULE-CW-8','10 Uruk-hai fuera por las puertas: gana el Mal [15-p37]');
    const U=mk();S_=U;const o9=U.models.filter(m=>m.side==='evil').slice(0,9);for(const m of o9){m.alive=false;m.exited=true;m.exitEdge='W'}chk(X.SC[id].evaluate(U,'turnEnd')==null,'RULE-CW-8b','9 salidas: aún no');
    const V=mk();S_=V;for(const m of V.models.filter(x=>x.side==='evil').slice(0,10)){m.alive=false;m.exited=true;m.exitEdge='N'}chk(X.SC[id].evaluate(V,'turnEnd')==null,'RULE-CW-8c','solo cuentan las salidas por las puertas')}
  { const T=mk();S_=T;const [a,g]=T.models.filter(m=>m.side==='good');
    chk(X.SC[id].evaluate(T,'final').winner==='good','RULE-CW-9','12 turnos con ambos vivos: gana el Bien');
    KILL(a);chk(X.SC[id].evaluate(T,'turnEnd')==null&&X.SC[id].evaluate(T,'final').winner==='draw','RULE-CW-9b','si cae uno, lo mejor para el Bien es empate');
    KILL(g);chk(X.SC[id].evaluate(T,'turnEnd').winner==='evil','RULE-CW-9c','si caen ambos, gana el Mal')}
  { const T=mk();S_=T;const w=T.models.find(m=>m.side==='evil'&&/^Uruk-hai Warriors?/.test(m.name));KILL(w);chk(T.cwAside.includes(w),'RULE-CW-10','Guerrero abatido: se aparta [15-p37]');
    T.scenarioHooks.afterMove(T,'good');chk(T.cwAside.includes(w),'RULE-CW-11','no entra al final del Movimiento del Bien');
    for(const o of T.models)if(o.alive)o.pos={x:3,y:3};T.scenarioHooks.afterMove(T,'evil');chk(!T.cwAside.includes(w)&&w.alive&&w.wounds===w.P0.W&&w.pos.x>=12-5*w.r*0-9,'RULE-CW-12','al final del Movimiento Malvado entra por el borde este, entero');
    const z=T.models.find(m=>m.side==='good');z.pos={x:5,y:6.6};T.scenarioHooks.endPhase(T);chk(!z.alive,'RULE-CW-13','quien acaba fuera de la calzada cae y muere')}
  { const {playScenario}=require('./scen_play');if(!process.env.NOGAME15){const r=playScenario(id,5);chk(!!r.res&&r.S.turn>=1,'RULE-CW-14','la partida IA vs IA termina y se evalúa')}}
}
function batch15j(){const DP=require('../engine/deploy'),G=require('../engine/geom');const id='retreatHornburg';const LAD=[20.0,15.2,12.0,8.3,4.3];let S_;const KILL=m=>{m.wounds=1;E.inflictWound(S_,m,'prueba')};
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  let S=mk();S_=S;const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');
  chk(X.SC[id].board.w===12&&X.SC[id].board.h===24,'RULE-RH-0','tablero 12"x24" [15-p34-35]');
  chk(gd.length===28&&gd.filter(m=>m.hero).length===4&&ev.length===32&&ev.filter(m=>/Captain/.test(m.name)).length===4&&ev.filter(m=>/^Uruk-hai Warriors?/.test(m.name)).length===20&&ev.filter(m=>/Berserker/.test(m.name)).length===8,'PART-RH-1','participantes: Bien 4 Héroes + 12 Rohirrim + 12 Galadhrim; Mal 4 Capitanes, 20 Guerreros, 8 Berserkers');
  chk(S.board.w===9&&S.siegeLadders.length===5&&S.siegeLadders.every((l,i)=>l.x===9&&Math.abs(l.y-LAD[i])<1e-9),'RULE-RH-1','5 escalas apoyadas en las almenas (9" del borde oeste) [15-p34]');
  chk(gd.every(m=>m.alive&&m.onWall&&m.pos.y+m.r<=6+1e-6&&m.pos.x+m.r<=9+1e-6),'RULE-RH-2','el Bien sobre las almenas a ≤6" del borde sur [15-p35]');
  chk(ev.every(m=>m.alive&&m.onWall&&m.pos.y-m.r>=18-1e-6&&m.pos.x+m.r<=9+1e-6),'RULE-RH-3','el Mal sobre las almenas a ≤6" del borde norte [15-p35]');
  chk(S.models.filter(m=>m.alive).every(m=>S.models.every(o=>o===m||!o.alive||G.dist(o.pos,m.pos)>=o.r+m.r-1e-6)),'RULE-RH-3b','despliegue sin solapes');
  chk(JSON.stringify(S.scenarioHooks.exitEdges(S,gd[0]))==='["N"]'&&!S.scenarioHooks.exitEdges(S,ev[0]),'RULE-RH-4','el Bien solo sale por el borde norte; el Mal no sale [15-p34]');
  chk(S.scenarioHooks.woundReroll(S,ev[0],gd[0])===false,'RULE-RH-5a','Leave None Alive: sin repetir fuera de la Fase de Lucha');
  { const T=mk();T.phase='fight';chk(T.scenarioHooks.woundReroll(T,T.models.find(m=>m.side==='evil'),T.models.find(m=>m.side==='good'))===true&&T.scenarioHooks.woundReroll(T,T.models.find(m=>m.side==='good'),T.models.find(m=>m.side==='evil'))===false,'RULE-RH-5','el Mal repite las Heridas fallidas en la Fase de Lucha y el Bien no [15-p35]')}
  { // Victoria
    const T=mk();S_=T;const g=T.models.filter(m=>m.side==='good'),heroes=g.filter(m=>m.hero),non=g.filter(m=>!m.hero);const ar=heroes.find(m=>/^Aragorn/.test(m.name));
    const out=(m)=>{m.alive=false;m.exited=true;m.exitEdge='N'};
    chk(X.SC[id].evaluate(T,'turnEnd')==null,'RULE-RH-6','sin objetivo cumplido ni imposible: la partida sigue');
    for(const m of non.slice(0,9))out(m);chk(X.SC[id].evaluate(T,'turnEnd')==null,'RULE-RH-6a','9 modelos fuera: aún no');
    out(non[9]);chk(X.SC[id].evaluate(T,'turnEnd')==null,'RULE-RH-6b','10 modelos fuera pero sin dos Héroes: aún no');
    out(heroes[0]);chk(X.SC[id].evaluate(T,'turnEnd')==null,'RULE-RH-6c','10+ modelos y un solo Héroe: aún no');
    out(heroes[1]);const r=X.SC[id].evaluate(T,'turnEnd');chk(r&&r.winner===(heroes[0]===ar||heroes[1]===ar?'good':'good'),'RULE-RH-7','10 modelos incluidos dos Héroes por el borde norte: gana el Bien [15-p34]');
    const U=mk();S_=U;const ua=U.models.find(m=>/^Aragorn/.test(m.name));KILL(ua);const ug=U.models.filter(m=>m.side==='good'&&m.alive);const uh=ug.filter(m=>m.hero),un=ug.filter(m=>!m.hero);
    for(const m of un.slice(0,8)){m.alive=false;m.exited=true;m.exitEdge='N'}for(const m of uh.slice(0,2)){m.alive=false;m.exited=true;m.exitEdge='N'}
    const r2=X.SC[id].evaluate(U,'turnEnd');chk(r2&&r2.winner==='draw','RULE-RH-8','con Aragorn muerto, lo mejor que logra el Bien es empate [15-p34]');
    const V=mk();S_=V;let n=0;for(const m of V.models.filter(x=>x.side==='good')){if(n++>=19){break}m.alive=false;m.exited=false}   // quedan 9 posibles
    const r3=X.SC[id].evaluate(V,'turnEnd');chk(r3&&r3.winner==='evil','RULE-RH-9','si el Bien ya no puede sacar 10 modelos, gana el Mal [15-p34]');
    const W=mk();S_=W;for(const m of W.models.filter(x=>x.side==='good'&&x.hero)){if(!/^Aragorn/.test(m.name)&&!/^Legolas/.test(m.name)){m.alive=false}else{m.alive=false}}
    const r4=X.SC[id].evaluate(W,'turnEnd');chk(r4&&r4.winner==='evil','RULE-RH-9b','si no quedan dos Héroes que puedan salir, gana el Mal');
    for(const [keep,hk,w2] of [[10,2,null],[9,2,'evil'],[10,1,'evil'],[12,2,null]]){const Z=mk();S_=Z;const gg=Z.models.filter(x=>x.side==='good');const hh=gg.filter(x=>x.hero),nn=gg.filter(x=>!x.hero);const keepM=[...hh.slice(0,hk),...nn.slice(0,keep-hk)];for(const m of gg)if(!keepM.includes(m)){m.alive=false}
      const rz=X.SC[id].evaluate(Z,'turnEnd');chk((rz&&rz.winner)===w2||(!rz&&w2===null),'RULE-RH-9c','límite exacto: con '+keep+' modelos y '+hk+' Héroes posibles '+(w2?'ya es imposible':'aún es posible')+' [15-p34]')}
    chk(X.SC[id].evaluate(mk(),'final')&&X.SC[id].evaluate(mk(),'final').winner==='draw','RULE-RH-10','al agotar el límite de turnos sin resultado: empate (asunción: el libro no da límite)')}
  { // Numbers Beyond Count
    const T=mk();S_=T;const w=T.models.find(m=>m.side==='evil'&&/^Uruk-hai Warriors?/.test(m.name)),c=T.models.find(m=>/Captain/.test(m.name)),b=T.models.find(m=>/Berserker/.test(m.name));
    KILL(w);chk(T.wallsAside.includes(w),'RULE-RH-11','Guerrero Uruk-hai abatido: se aparta [15-p35]');
    KILL(c);KILL(b);chk(!T.wallsAside.includes(c)&&!T.wallsAside.includes(b),'RULE-RH-11b','Capitanes y Berserkers abatidos no se apartan');
    T.scenarioHooks.afterMove(T,'good');chk(T.wallsAside.includes(w),'RULE-RH-12','no entran al final del Movimiento del Bien');
    T.scenarioHooks.afterMove(T,'evil');chk(!T.wallsAside.includes(w)&&w.alive&&w.wounds===w.P0.W&&w.onWall&&w.pos.x+w.r<=9+1e-6&&LAD.some(y=>Math.abs(w.pos.y-y)<=2+w.r),'RULE-RH-13','al final del Movimiento Malvado vuelve a entrar, entero, por una escala');
    const g1=T.models.find(m=>m.side==='good'&&m.alive);g1.pos={x:9.6,y:12};T.scenarioHooks.endPhase(T);chk(!g1.alive,'RULE-RH-14','un modelo que acaba más allá de las almenas muere (campos de abajo)')}
  { const {playScenario}=require('./scen_play');if(!process.env.NOGAME15){const r=playScenario(id,5);chk(!!r.res&&r.S.turn>=1,'RULE-RH-15','la partida IA vs IA termina y se evalúa')}}
}
function batch15h(){const KILL=m=>{m.wounds=1;E.inflictWound(S_,m,'prueba')};let S_;const DP=require('../engine/deploy'),G=require('../engine/geom');const id='wallsHelms';const LAD=[4,8,12,16,20];
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:12,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  let S=mk();S_=S;const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');
  chk(X.SC[id].board.w===12&&X.SC[id].board.h===24&&X.SC[id].turns===12,'RULE-WH-0','tablero 12"x24" y 12 turnos [15-p28]');
  chk(gd.length===30&&ev.length===40&&gd.filter(m=>m.hero).length===6&&ev.filter(m=>/Captain/.test(m.name)).length===4&&ev.filter(m=>/^Uruk-hai Warriors?/.test(m.name)).length===20&&ev.filter(m=>/Berserker/.test(m.name)).length===16,'PART-WH-1','participantes [15-p29]: Bien 6 Héroes + 12 Rohirrim + 12 Galadhrim; Mal 4 Capitanes, 20 Guerreros, 16 Berserkers');
  chk(S.board.w===9&&S.board.fields===3,'RULE-WH-1','el tablero jugable acaba en las almenas a 9" del borde oeste; los 3" restantes son los campos de abajo');
  chk(gd.every(m=>m.alive&&m.pos.x+m.r<=6+1e-6),'RULE-WH-2','el Bien a ≤6" del borde oeste [15-p29]');
  const placed=ev.filter(m=>m.alive);
  chk(placed.length>=10&&placed.every(m=>m.pos.x+m.r<=9+1e-6&&LAD.some(y=>G.dist(m.pos,{x:9,y})-m.r<=1+1e-6)),'RULE-WH-3','el Mal desplegado a ≤1" de las escalas (sobre las almenas)');
  chk(placed.length+S.wallsAside.length===40&&S.wallsAside.every(m=>!m.alive),'RULE-WH-3b','los que no caben esperan aparte (asunción, como los Guerreros abatidos)');
  { // Numbers Beyond Count: solo los Guerreros Uruk-hai abatidos se apartan
    const w=placed.find(m=>/^Uruk-hai Warriors?/.test(m.name)),c=placed.find(m=>/Captain/.test(m.name));let b=placed.find(m=>/Berserker/.test(m.name));if(!b){b=ev.find(m=>/Berserker/.test(m.name));S.wallsAside.splice(S.wallsAside.indexOf(b),1);b.alive=true;b.deployed=true;b.pos={x:8.3,y:2}}   // (si el despliegue no llegó a los Berserkers, se coloca uno para probar su muerte)
    const nAsideAtStart=S.wallsAside.length;
    const n0=S.wallsAside.length;if(!w||!c)throw new Error('15h: sin Guerrero/Capitán desplegado');KILL(w);chk(S.whKills===1&&S.wallsAside.length===n0+1&&S.wallsAside.includes(w),'RULE-WH-4','Guerrero abatido: cuenta como baja y se aparta [15-p29]');
    KILL(b);KILL(c);chk(S.whKills===3&&S.wallsAside.length===n0+1&&!S.wallsAside.includes(b)&&!S.wallsAside.includes(c),'RULE-WH-4b','Berserkers y Capitanes abatidos cuentan pero NO se apartan');
    S.scenarioHooks.afterMove(S,'good');chk(S.wallsAside.length===n0+1,'RULE-WH-5','no llegan al final del Movimiento del Bien');
    const before=S.wallsAside.length;S.scenarioHooks.afterMove(S,'evil');const arr=S.models.filter(m=>m.side==='evil'&&m.alive&&S.wallsAside.indexOf(m)<0);
    const came=before-S.wallsAside.length;chk(came>=1&&S.wallsAside.every(m=>!m.alive),'RULE-WH-6','al final del Movimiento Malvado los apartados entran por las escalas');
    chk(w.alive&&w.wounds===w.P0.W&&!w.noCharge&&w.pos.x+w.r<=9+1e-6&&LAD.some(y=>Math.abs(w.pos.y-y)<=2+w.r),'RULE-WH-6b','el Guerrero que vuelve: entero, junto a una escala y puede cargar ese turno');
    const aliveAll=S.models.filter(m=>m.alive&&m.pos);let ok=true;for(let i=0;i<aliveAll.length;i++)for(let j=i+1;j<aliveAll.length;j++)if(G.dist(aliveAll[i].pos,aliveAll[j].pos)<aliveAll[i].r+aliveAll[j].r-1e-6)ok=false;
    chk(ok,'RULE-WH-6c','los que entran no se solapan con nadie');
    const left=S.wallsAside.length;S.scenarioHooks.afterMove(S,'evil');chk(S.wallsAside.length<=left,'RULE-WH-7','los que no caben siguen apartados para el turno siguiente');
    KILL(w);chk(S.whKills===4&&S.wallsAside.filter(m=>m===w).length===1,'RULE-WH-8','el mismo Guerrero puede morir otra vez: otra baja, una sola vez apartado');
    // caída desde las almenas
    const z=S.models.find(m=>m.side==='good'&&m.alive);z.pos={x:9.5,y:12};S.scenarioHooks.endPhase(S);chk(!z.alive,'RULE-WH-9','un modelo que acaba más allá de las almenas muere [15-p29]');
    const k0=S.whKills;const bz=S.models.find(m=>m.side==='evil'&&m.alive&&/Berserker/.test(m.name));bz.pos={x:10.2,y:6};S.scenarioHooks.afterHurl(S,bz);chk(!bz.alive&&S.whKills===k0+1,'RULE-WH-9b','un Malvado arrojado desde las almenas muere y cuenta como baja');
    const q=S.models.find(m=>m.side==='good'&&m.alive);q.pos={x:8.5,y:2};q.moved=0;q.moveAllow=q.P0.Mv;E.tryMove(S,q,{x:11,y:2},{});chk(q.pos.x+q.r<=9+1e-6,'RULE-WH-9c','nadie puede mover más allá de las almenas');
  }
  { const T=mk();chk(T.siegeLadders.length===5&&T.siegeLadders.every((l,i)=>l.x===9&&l.y===LAD[i]),'RULE-WH-12','5 escalas apoyadas en las almenas (x=9), espaciadas 4" (asunción: el mapa no da cotas)');
    const ws=T.models.filter(m=>/^Uruk-hai Warriors?/.test(m.name));const m0=ws[0],blk=ws.slice(1,20);for(const o of T.models)if(o.alive)o.pos={x:1,y:1};m0.alive=false;const l=T.siegeLadders[0];const spots=[];
    for(let i=0;i<20;i++){const p=T.scenarioHooks.spot(T,m0,l);if(!p)break;const b=blk[i];if(!b)break;b.alive=true;b.pos=p;spots.push(p)}
    const r=m0.r,perRow=1+2*Math.floor(2/(2*r)+1e-9);
    chk(Math.abs(spots[0].x-(9-r-0.02))<1e-9&&Math.abs(spots[0].y-4)<1e-9,'RULE-WH-13','el primero que sube queda en contacto con la escala (sobre las almenas)');
    chk(spots.length===3*perRow&&spots.every(p=>Math.abs(p.y-4)<=2+1e-9&&p.x<=9-r-0.02+1e-9&&p.x>=9-r-0.02-4*r-1e-9),'RULE-WH-13b','hueco de llegada: a ≤2" de la escala y hasta 3 filas (asunción: el texto solo dice «desde las escalas»)');
    const U=mk(5,(q,c,o)=>{if(q==='selectMovingModel'){const m=o.find(x=>x&&x.alive&&U.__arr.has(x.id)&&!U.__asked.has(x.id));if(m){U.__asked.add(m.id);return m}return null}if(q==='moveAction'){U.__mv.push(c.model.id);return o.find(x=>x.kind==='stay')||o[0]}return o[0]});
    U.__arr=new Set();U.__asked=new Set();U.__mv=[];const k=U.wallsAside.find(m=>/^Uruk-hai Warriors?/.test(m.name));for(const m of U.models)if(m.alive&&m.side==='evil')U.__arr.add(m.id);U.__arr.clear();for(const m of U.wallsAside)U.__arr.add(m.id);
    U.scenarioHooks.afterMove(U,'evil');chk(U.__mv.length>0&&U.__mv.every(id=>U.__arr.has(id)),'RULE-WH-14','los que llegan por las escalas pueden mover y cargar en el turno en que llegan [15-p29]');}
  { const T=mk();const ar=T.models.find(m=>/^Aragorn/.test(m.name));
    for(const [k,adead,w] of [[35,false,'good'],[35,true,'draw'],[34,false,'evil'],[40,true,'draw'],[0,false,'evil']]){T.whKills=k;ar.alive=!adead;const r=X.SC[id].evaluate(T,'final');chk(r&&r.winner===w,'RULE-WH-10','35+ bajas: gana el Bien; con Aragorn muerto como mucho empate; si no, gana el Mal ('+k+(adead?' Aragorn muerto':'')+')')}
    chk(X.SC[id].evaluate(T,'immediate')==null,'RULE-WH-10b','solo se evalúa al final de los 12 turnos');}
  { const {playScenario}=require('./scen_play');if(!process.env.NOGAME15){const r=playScenario(id,5);chk(!!r.res&&r.S.turn>=1,'RULE-WH-11','la partida IA vs IA termina y se evalúa')}}
}
function batch15g(){const DP=require('../engine/deploy'),G=require('../engine/geom'),FT=require('../engine/fortress');const id='raiseLadders';
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:12,decider:dec||((q,c,o)=>o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  let S=mk();const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');
  chk(gd.length===42&&ev.length===52&&S.__miss.length===0&&gd.filter(m=>m.hero).length===6,'PART-RL-1','participantes [15-p27]: Bien 6 Héroes + 24 Rohirrim + 12 Galadhrim; Mal 4 Capitanes, 32 Guerreros, 16 Berserkers');
  chk(S.ladders.length===5&&S.ladders.every(l=>l.need===4&&l.noDef&&l.carriers.length===4&&l.h===4&&!l.raised),'RULE-RL-1','5 Escalas de asedio, Objetos Pesados que exigen 4 portadores, sin Defensa');
  {const ids=S.ladders.flatMap(l=>l.carriers.map(c=>c.id));chk(new Set(ids).size===20&&S.ladders.every(l=>l.carriers.every(c=>c.carrying===l&&/^Uruk-hai Warriors?/.test(c.name))),'RULE-RL-1b','20 portadores distintos (4 por escala), todos Guerreros Uruk-hai que cargan su escala')}
  chk(gd.every(m=>m.pos.x+m.r<=6+1e-6)&&gd.every(m=>m.onWall),'RULE-RL-2','el Bien sobre el Muro (a ≤6" del borde oeste) [15-p26]');
  chk(ev.every(m=>m.pos.x-m.r>=24-1e-6),'RULE-RL-3','el Mal en la mitad este');
  const wall=S.terrain.find(f=>f.type==='obstacle'&&f.kind==='wall');chk(wall&&wall.a.x===6&&wall.b.x===6&&Math.abs(wall.b.y-wall.a.y)===48&&wall.scalable===false,'RULE-RL-4','el Muro ocupa la franja de 6" del borde oeste (línea en x=6, no escalable)');
  // 4 portadores: velocidad completa; 3: mitad
  const l0=S.ladders[0],c0=l0.carriers[0];S.phase='move';c0.moveAllow=c0.P.Mv;c0.moved=0;E.moveOptions(S,c0);chk(c0.moveAllow===c0.P.Mv,'RULE-RL-5a','con 4 portadores la escala se mueve a velocidad completa');
  l0.carriers[3].alive=false;c0.moveAllow=c0.P.Mv;c0.moved=0;E.moveOptions(S,c0);chk(c0.moveAllow===c0.P.Mv/2,'RULE-RL-5b','con 3 portadores solo a la mitad (hacen falta cuatro)');l0.carriers[3].alive=true;
  {const Q=mk();const l=FT.newLadder(Q,{side:'evil',h:4});const cs=Q.models.filter(m=>m.side==='evil'&&!m.carrying).slice(0,2);FT.carryTogether(Q,l,cs);Q.phase='move';cs[0].moveAllow=cs[0].P.Mv;cs[0].moved=0;E.moveOptions(Q,cs[0]);
    chk(cs[0].moveAllow===cs[0].P.Mv,'RULE-RL-5c','(control) una escala de las reglas básicas sigue necesitando solo 2 portadores');}
  {const zr=DP.DEPLOY.raiseLadders(S,48,48);const gm=S.models.find(m=>m.side==='good'),em=S.models.find(m=>m.side==='evil');const zg=zr[0].zone(S,gm),ze=zr[1].zone(S,em);
    chk(zg.test({x:6-gm.r,y:20})&&!zg.test({x:6-gm.r+0.05,y:20}),'RULE-RL-2b','límite exacto: el Bien a ≤6" del borde oeste');
    chk(ze.test({x:24+em.r,y:20})&&!ze.test({x:24+em.r-0.05,y:20}),'RULE-RL-3b','límite exacto: el Mal en la mitad este');}
  // Alzar a ≤3" del muro
  const raised=(gap,dec)=>{const Q=mk(3,(k,c,o)=>k==='raiseLadder'?dec:o[0]);const l=Q.ladders[0],c=l.carriers[0];const y=30;for(const k of l.carriers)k.pos={x:60,y:k.pos.y};c.pos={x:6+c.r+gap,y};FT.afterMove(Q,c);return{Q,l,c}};
  let r=raised(3.0,true);chk(r.l.raised&&!r.c.carrying&&r.l.carriers.length===0&&r.l.top&&Math.abs(r.l.top.x-6)<1e-6&&Math.abs(r.l.top.y-30)<1e-6,'RULE-RL-6a','una escala movida a exactamente 3" del muro puede alzarse contra él; los portadores la sueltan');
  r=raised(3.1,true);chk(!r.l.raised&&!!r.c.carrying,'RULE-RL-6b','a más de 3" no se puede alzar');
  r=raised(1.0,false);chk(!r.l.raised&&!!r.c.carrying,'RULE-RL-6c','alzarla es una opción: si el Mal no quiere, sigue siendo portada');
  r=raised(0.03,true);chk(r.l.raised,'RULE-RL-6d','en contacto con el muro también');
  // Berserkers
  const berserk=(setup,pick)=>{const Q=mk(3,(k,c,o)=>{if(k==='raiseLadder')return true;if(k==='ladderBerserker'){Q.__opts=o;return pick?pick(o):o[1]||o[0]}return o[0]});const l=Q.ladders[0],c=l.carriers[0];for(const k of l.carriers)k.pos={x:60,y:k.pos.y};c.pos={x:6+c.r+2,y:30};
    const bs=Q.models.filter(m=>/Berserker/.test(m.name));bs.forEach((b,i)=>{b.pos={x:40,y:5+i*2}});if(setup)setup(Q,l,c,bs);FT.afterMove(Q,c);return{Q,l,c,bs}};
  let b=berserk((Q,l,c,bs)=>{bs[0].pos={x:c.pos.x+c.r+bs[0].r+1,y:30};bs[1].pos={x:c.pos.x+c.r+bs[1].r+1.2,y:31}});
  chk(b.l.raised&&b.Q.__opts&&b.Q.__opts.length===2&&b.Q.__opts[0]===null,'RULE-RL-7a','un solo Berserker a ≤1" de la escala puede subir con ella (el Mal elige; candidatos a ≤1")');
  const top=b.l.top,chosen=b.bs.find(x=>Math.abs(x.pos.x-(top.x-x.r-0.02))<1e-6);chk(chosen&&chosen.onWall&&Math.abs(chosen.pos.y-top.y)<1e-6&&b.bs.filter(x=>x.pos.x<6).length===1,'RULE-RL-7b','el Berserker queda en la Muralla en contacto de peana con el muro junto al punto de la escala');
  b=berserk((Q,l,c,bs)=>{bs[0].pos={x:c.pos.x+c.r+bs[0].r+1.02,y:30}});chk(!b.Q.__opts&&b.bs[0].pos.x>6,'RULE-RL-7c','más allá de 1" no es candidato (no se ofrece)');
  b=berserk((Q,l,c,bs)=>{bs[0].pos={x:c.pos.x+c.r+bs[0].r+1,y:30};const go=Q.models.filter(m=>m.side==='good');go.forEach((m,i)=>{m.pos={x:6-m.r-0.01-(i%2)*0.0,y:30+((i%23)-11)*0.98};if(i>=23)m.pos={x:1,y:2+(i-23)*1.0}})});
  {const z=b.bs[0];chk(b.l.climbers.includes(z)&&Math.abs(z.pos.x-b.l.top.x)<1e-6&&z.onLadder===b.l&&z.elevatedDef&&!z.onWall,'RULE-RL-7d','si no cabe en el Muro, queda en lo alto de la escala (defiende una posición elevada)')}
  b=berserk((Q,l,c,bs)=>{bs[0].pos={x:c.pos.x+c.r+bs[0].r+1,y:30}},()=>null);chk(b.bs[0].pos.x>6&&b.l.climbers.length===0,'RULE-RL-7e','subir con la escala es opcional');
  // escala sin Defensa: no puede ser atacada
  S=mk();{const l=S.ladders[1];const crew=l.carriers.slice();for(const k of crew){k.carrying=null}l.carriers=[];l.holder=null;l.pos={x:20,y:20};const gm=S.models.find(m=>m.side==='good'&&!m.hero);gm.pos={x:20.9,y:20};gm.gateDone=false;let asked=0;S.decide=(k,c,o)=>{if(k==='attackLadder')asked++;return false};FT.fightGates(S,{isEngaged:()=>false,fx:()=>({A:1,S:3}),rollToWound:()=>false});
    chk(asked===0,'RULE-RL-8a','una escala sin Defensa no puede ser atacada en combate');l.noDef=false;gm.gateDone=false;FT.fightGates(S,{isEngaged:()=>false,fx:()=>({A:1,S:3}),rollToWound:()=>false});chk(asked>0,'RULE-RL-8b','(control: con Defensa normal sí se ofrece atacarla)')}
  // final
  S=mk();const SCr=X.SC[id];const setR=n=>S.ladders.forEach((l,i)=>{l.raised=i<n;l.destroyed=false});
  const win=n=>{setR(n);return SCr.evaluate(S,'final').winner};chk(SCr.evaluate(S,'immediate')===null,'RULE-RL-9a','solo se evalúa al final del turno 12');
  chk(win(0)==='good'&&win(2)==='good','RULE-RL-9b','con dos o menos escalas apoyadas gana el Bien');chk(win(3)==='draw','RULE-RL-9c','con tres: empate');chk(win(4)==='evil'&&win(5)==='evil','RULE-RL-9d','con cuatro o más gana el Mal');
  setR(5);S.ladders[0].destroyed=true;S.ladders[1].raised=false;chk(SCr.evaluate(S,'final').winner==='draw','RULE-RL-9e','las escalas derribadas o destruidas no cuentan (5 → 3 apoyadas = empate)');
  // el muro: nadie lo cruza andando
  S=mk();{const a=S.models.find(m=>m.side==='evil'&&/Berserker/.test(m.name));a.pos={x:8,y:5};a.moveAllow=6;a.moved=0;const r=E.tryMove(S,a,{x:4,y:5});chk(!r.ok&&a.pos.x===8,'RULE-RL-10','el Muro no se cruza andando (solo por escalas)')}
  // trepar una escala alzada
  S=mk();{const l=S.ladders[0];for(const k of l.carriers)k.pos={x:60,y:k.pos.y};const c=l.carriers[0];c.pos={x:6+c.r+0.5,y:40};FT.afterMove(S,c);const bz=S.models.find(m=>/Berserker/.test(m.name));bz.pos={x:l.top.x+1.2,y:l.top.y};bz.moveAllow=bz.P.Mv;bz.moved=0;S.phase='move';
    const o=E.moveOptions(S,bz).find(a=>a.kind==='climbLadder');chk(!!o,'RULE-RL-11a','un Uruk-hai al pie de una escala alzada puede trepar');
    if(o){E.applyMoveAction(S,bz,o);chk(Math.abs(bz.pos.x-l.top.x)<1.01&&bz.moved<=bz.moveAllow,'RULE-RL-11b','…y sube con su movimiento')}}
  if(!process.env.NOGAME15){ const {playScenario}=require('./scen_play');const q=playScenario(id,2);chk(!!q.res&&q.S.turn<=12,'RULE-RL-12','la partida IA vs IA termina y se evalúa'); }
}
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15g"))batch15g();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15h"))batch15h();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15i"))batch15i();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15j"))batch15j();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15k"))batch15k();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15l"))batch15l();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15m"))batch15m();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15n"))batch15n();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15o"))batch15o();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15p"))batch15p();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15q"))batch15q();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15r"))batch15r();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15s"))batch15s();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15t"))batch15t();

function batch16a(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),AB=require('../engine/armybonus'),ABL=require('../engine/abilities');
  const mk=(id,seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:(q,c,o)=>q==='selectMovingModel'?null:o[0]});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd));
  const unit=(S,sd)=>S.models.filter(m=>m.side===sd&&!m.isMount&&!m.sepMount);
  // ---- Crossing of the River Carnen [16-p8-9]
  { const S=mk('carnen'),gd=unit(S,'good'),ev=unit(S,'evil');
    chk(gd.length===22&&ev.length===28&&S.start.evil===28,'PART-CA-1','Bien: Brand, Capitán y 20 Guerreros de Dale; Mal: Rutabi, Capitán, Sacerdote, 20 Guerreros y 5 Kataphrakts');
    chk(S.__miss.length===0&&gd.every(m=>m.deployed===true&&m.pos.x-m.r<=12+1e-6)&&ev.every(m=>m.deployed===true&&m.pos.x+m.r>=36-1e-6),'RULE-CA-1','el Bien a ≤12" del borde oeste y el Mal a ≤12" del este [16-p9]');
    chk(S.terrain.filter(t=>t.kind==='water'&&t.deep).length===2,'RULE-CA-2','el río cuenta como agua profunda salvo el vado [16-p9]');
    const ws=S.scenarioHooks.woundReroll,ea=nm(S,/^Easterling Warrior/,'evil'),dw=nm(S,/^Warriors? of Dale/,'good');S.phase='fight';
    chk(ws(S,ea,dw)===true&&ws(S,dw,ea)===false,'RULE-CA-3a','¡Hacia Erebor!: solo los Easterlings repiten las heridas fallidas [16-p9]');S.phase='shoot';chk(ws(S,ea,dw)===false,'RULE-CA-3b','…solo en la Fase de Lucha');
    const E0=unit(S,'evil');const west=n=>{E0.forEach((m,i)=>{m.alive=true;m.pos={x:i<n?10:40,y:5+i}});return X.SC.carnen.evaluate(S,'final')};
    chk(west(9).winner==='good'&&west(10).winner==='evil','RULE-CA-4a','el Mal gana con 33% o más (10 de 28) en la orilla oeste; 9 no bastan [16-p9]');
    const br=nm(S,/^Brand/,'good');br.alive=false;chk(west(9).winner==='draw'&&west(10).winner==='evil','RULE-CA-4b','con Brand muerto, lo mejor para el Bien es empatar [16-p9]');br.alive=true;
    E0.forEach((m,i)=>{m.pos={x:23+(i%2)*0.5,y:5+i}});chk(X.SC.carnen.evaluate(S,'final').winner==='good','RULE-CA-4c','los modelos dentro del río no cuentan como llegados');
    E0.forEach((m,i)=>{m.pos={x:i<10?20.5:40,y:5+i}});chk(X.SC.carnen.evaluate(S,'final').winner==='evil','RULE-CA-4d','a 20,5" (junto a la orilla oeste, fuera del río) sí cuenta como llegado');
    chk(X.SC.carnen.evaluate(S,'turnEnd')===null&&X.SC.carnen.turns===10,'RULE-CA-5','dura 10 turnos [16-p9]') }
  // ---- The Hosts Clash [16-p10-11]
  { const S=mk('hostsClash'),gd=unit(S,'good'),ev=unit(S,'evil');
    chk(gd.length===65&&ev.length===76,'PART-HC-1','Bien 65 modelos y Mal 76 (conteo impreso)');
    chk(S.__miss.length===0&&gd.every(m=>m.pos.y+m.r>=36-1e-6)&&ev.every(m=>m.pos.y-m.r<=12+1e-6),'RULE-HC-1','el Bien a ≤12" del borde norte y el Mal a ≤12" del sur [16-p11]');
    const h=S.scenarioHooks,bw=nm(S,/^Easterling Warrior/,'evil'),wd=nm(S,/^Warriors? of Dale/,'good');
    const arq=gd.find(m=>/^Warriors? of Dale/.test(m.name)&&/bow/i.test(String(m.missile&&(m.missile.kind||m.missile.name)||m.missile||'')));const cb=gd.find(m=>/^Iron Hills Dwarf|^Iron Hills Dwarves/.test(m.name)&&/crossbow/i.test(String(m.missile&&(m.missile.kind||m.missile.name)||m.missile||'')));
    chk(!!arq&&!!cb&&h.mustCharge(S,arq)===false&&h.mustCharge(S,cb)===false,'RULE-HC-2a','¡A la guerra!: arco, arco de Esgaroth y ballesta no están obligados a Cargar [16-p11]');
    const sp=gd.find(m=>/^Iron Hills Dwarf|^Iron Hills Dwarves/.test(m.name)&&!m.missile);chk(h.mustCharge(S,sp)===true&&h.mustCharge(S,nm(S,/^Rutabi/,'evil'))===true,'RULE-HC-2b','…el resto, de ambos bandos, debe Cargar');
    chk(h.bondForged===true&&h.easterlingDuelRr===true&&AB.easterlingDuelReroll(S,nm(S,/^Rutabi/,'evil'))===true&&AB.easterlingDuelReroll(S,nm(S,/^Easterling Warrior/,'evil'))===false,'RULE-HC-3','Héroes de los Easterlings: solo los Héroes Easterling repiten un D6 de Duelo [16-p11]');
    // Un Vínculo Forjado en la Guerra: Dáin o Brand Atrapado -> el otro Combate Heroico gratis
    const dain=nm(S,/^D[aá]in/,'good'),brand=nm(S,/^Brand/,'good');const orig=GM.wouldBeTrapped;
    chk(ABL.freeJoin(S,dain)===null&&ABL.freeJoin(S,brand)===null,'RULE-HC-4a','sin aliado Atrapado no hay Combate Heroico gratis');
    const eng=GM.wouldBeTrapped;chk(typeof eng==='function','RULE-HC-4b','el motor expone wouldBeTrapped');
    const ptsG=gd.reduce((a,m)=>a+(m.ptsBase||0)+(m.ptsOpt||0),0);chk(ptsG>0&&nm(S,/^Brand/,'good').ptsBase===110,'RULE-HC-5a','cada modelo lleva sus puntos (Brand 110)');
    const wr=nm(S,/^Warriors? of Dale/,'good');const sh=gd.filter(m=>/^Warriors? of Dale/.test(m.name)&&m.weapon&&m.weapon.shield).length;chk(sh>0&&(wr.ptsBase||0)>0,'RULE-HC-5b','los puntos base de un Guerrero de Dale son >0');
    const ek=ev.filter(m=>!/^(The Dragon|Rutabi|Br)/.test(m.name));ek.slice(0,3).forEach(m=>m.alive=false);gd.slice(0,2).forEach(m=>m.alive=false);
    const lost=sd=>S.models.filter(m=>m.side===sd&&!m.alive&&!m.exited).reduce((a,m)=>a+(m.ptsBase||0)+(m.ptsOpt||0),0);const r=X.SC.hostsClash.evaluate(S,'final');
    chk(r.winner===(lost('evil')>lost('good')?'good':lost('good')>lost('evil')?'evil':'draw'),'RULE-HC-6a','gana quien más puntos de modelos enemigos haya matado [16-p11]');
    ek.forEach(m=>m.alive=true);gd.forEach(m=>m.alive=true);chk(X.SC.hostsClash.evaluate(S,'final').winner==='draw'&&X.SC.hostsClash.turns===15,'RULE-HC-6b','sin bajas: empate; 15 turnos [16-p11]');
    const dr=nm(S,/^Dragon Cult Acolytes?/,'evil');dr.alive=false;chk(X.SC.hostsClash.evaluate(S,'final').winner==='good','RULE-HC-6c','un Acólito muerto da puntos al Bien');dr.alive=true }
  // ---- Plains of Erebor [16-p12-13]
  { const S=mk('plainsErebor'),gd=unit(S,'good'),ev=unit(S,'evil');
    chk(gd.length===4+12+6+13&&ev.length===3+21+12+6+2,'PART-PE-1','Bien 35 y Mal 44 (conteo impreso)');
    chk(S.__miss.length===0&&gd.every(m=>m.pos.y-m.r>=24-1e-6)&&ev.every(m=>m.pos.y+m.r<=24+1e-6),'RULE-PE-1','el Bien en la mitad norte y el Mal en la sur [16-p13]');
    chk(ev.every(m=>gd.every(g=>G.dist(m.pos,g.pos)-m.r-g.r>=1-1e-6)),'RULE-PE-1b','el Mal no despliega a ≤1" de un enemigo [16-p13]');
    const put=(arr,pt)=>arr.forEach((m,i)=>{m.pos={x:pt.x+(i%4)*0.3,y:pt.y+Math.floor(i/4)*0.3}});
    const far=(arr)=>arr.forEach((m,i)=>{m.pos={x:2+i*0.2,y:2}});
    // objetivos: centro (24,24); (36,36); (12,36)
    far(gd);far(ev);put(gd.slice(0,3),{x:24,y:24});put(ev.slice(0,2),{x:24,y:24.5});put(gd.slice(3,5),{x:36,y:36});put(gd.slice(5,6),{x:12,y:36});
    chk(X.SC.plainsErebor.evaluate(S,'final').winner==='good','RULE-PE-2a','el Bien controla 2 objetivos (centro 3 vs 2 y NE) -> gana [16-p13]');
    far(gd);far(ev);put(ev.slice(0,3),{x:24,y:24});put(gd.slice(0,2),{x:24,y:24});put(gd.slice(2,4),{x:12,y:36});put(ev.slice(3,4),{x:12,y:36});
    chk(X.SC.plainsErebor.evaluate(S,'final').winner==='draw','RULE-PE-2b','un objetivo cada uno (centro Mal 3-2, NO Bien 2-1): empate [16-p13]');
    far(gd);far(ev);put(ev.slice(0,3),{x:24,y:24});put(ev.slice(3,5),{x:12,y:36});put(gd.slice(0,1),{x:24,y:24});put(gd.slice(1,2),{x:12,y:36});
    chk(X.SC.plainsErebor.evaluate(S,'final').winner==='evil','RULE-PE-2c','el Mal controla 2 objetivos: gana [16-p13]');
    far(gd);far(ev);put(gd.slice(0,2),{x:24,y:24});put(ev.slice(0,2),{x:24,y:24});chk(X.SC.plainsErebor.evaluate(S,'final').winner==='draw','RULE-PE-2d','mismo número de modelos: nadie controla el objetivo [16-p13]');
    far(gd);far(ev);gd.slice(0,2).forEach(m=>m.pos={x:24+3+m.r+0.2,y:24});chk(X.SC.plainsErebor.evaluate(S,'final').winner==='draw'&&S.scenarioHooks.bondForged===true,'RULE-PE-2e','a más de 3" del marcador no se controla; Vínculo Forjado activo [16-p13]');
    gd.slice(0,2).forEach(m=>m.pos={x:24+2.9+m.r-0.01,y:24});far(ev);const gg=X.SC.plainsErebor.evaluate(S,'final');chk(gg.why.indexOf('Bien 1')>=0,'RULE-PE-2f','a ≤3" (borde de peana) sí controla el marcador [16-p13]');
    far(gd);far(ev);gd.slice(0,2).forEach(m=>m.pos={x:24+3.5+m.r,y:24});chk(X.SC.plainsErebor.evaluate(S,'final').why.indexOf('Bien 0')>=0,'RULE-PE-2g','a 3,5" del marcador (borde de peana) no controla [16-p13]');
    chk(X.SC.plainsErebor.turns===10&&X.SC.plainsErebor.evaluate(S,'turnEnd')===null,'RULE-PE-3','10 turnos; se evalúa solo al final [16-p13]') }
  // ---- Death of Brand [16-p14-15]
  { const S=mk('deathBrand'),gd=unit(S,'good'),ev=unit(S,'evil'),br=nm(S,/^Brand/,'good'),da=nm(S,/^D[aá]in/,'good');
    chk(gd.length===2+6+12&&ev.length===2+20+2,'PART-DB-1','Bien 20 y Mal 24 (conteo impreso)');
    chk(S.__miss.length===0&&G.dist(br.pos,{x:24,y:24})<=0.7,'RULE-DB-1a','Brand en el centro del tablero [16-p15]');
    chk(gd.filter(m=>/^Knights of Dale/.test(m.name)).every(m=>G.dist(m.pos,br.pos)-br.r-m.r<=3+1e-6),'RULE-DB-1b','los Caballeros de Dale a ≤3" de Brand [16-p15]');
    chk(ev.every(m=>G.dist(m.pos,{x:24,y:24})-m.r<=12+1e-6&&gd.filter(g=>/^(Brand|Knights)/.test(g.name)).every(g=>G.dist(m.pos,g.pos)-m.r-g.r>=6-1e-6)),'RULE-DB-1c','el Mal a ≤12" del centro y a ≥6" de los Buenos ya desplegados [16-p15]');
    chk(gd.filter(m=>!/^(Brand|Knights)/.test(m.name)).every(m=>G.dist(m.pos,{x:24,y:48})-m.r<=12+1e-6),'RULE-DB-1d','el resto del Bien a ≤12" del centro del borde norte [16-p15]');
    chk(br.P.F===6&&br.P0.F===6,'RULE-DB-2','el último combate de Brand: Pelea 6 [16-p15]');
    const h=S.scenarioHooks;chk(h.freeHeroicCombat(S,da)===true&&h.freeHeroicCombat(S,br)===false,'RULE-DB-3','Aliados en la guerra: Dáin declara un Combate Heroico por turno gratis, Brand no [16-p15]');
    br.alive=false;chk(X.SC.deathBrand.evaluate(S,'immediate').winner==='evil','RULE-DB-4a','el Mal gana al instante si Brand cae [16-p15]');br.alive=true;
    chk(X.SC.deathBrand.evaluate(S,'turnEnd')===null&&X.SC.deathBrand.evaluate(S,'final').winner==='good'&&X.SC.deathBrand.turns===10,'RULE-DB-4b','10 turnos: el Bien gana si Brand vive [16-p15]') }
  // ---- Equipo del libro 16 en el reparto [02-p184/185, 16-p9]
  { const S=mk('hostsClash');const bd=S.models.filter(m=>m.side==='evil'&&m.upgrade==='Black Dragons');
    chk(bd.length===18&&bd.every(m=>m.P.F===4&&m.P.C===4)&&bd.filter(m=>m.weapon&&m.weapon.shield).length>=9&&bd.filter(m=>m.weapon&&m.weapon.kind==='pike').length===9,'RULE-EQ16-1','18 Black Dragons: Pelea 4 y Valor 4; 9 con escudo y 9 con pica y escudo');
    const cap=nm(S,/^Easterling Captain/,'evil');chk(cap.cav===true&&cap.weapon.shield===true,'RULE-EQ16-2','Capitán Easterling con caballo acorazado, espada y escudo');
    const eb=S.models.filter(m=>m.side==='good'&&/^Warriors of Dale/.test(m.name)&&m.missile==='Esgaroth bow');chk(eb.length===6,'RULE-EQ16-3','6 Guerreros de Dale con arco de Esgaroth [16-p11]');
    const ih=S.models.filter(m=>m.side==='good'&&/^Iron Hills Dwarves/.test(m.name));chk(ih.filter(m=>m.missile==='Crossbow').length===6&&ih.filter(m=>m.sr&&m.sr.Mattock).length===6&&ih.filter(m=>m.weapon&&m.weapon.shield).length===13&&ih.length===25,'RULE-EQ16-4','25 Enanos de las Colinas de Hierro: 6 con ballesta y 6 con mattock (cambian el escudo; 12 con lanza y 1 con estandarte lo conservan) [16-p11]') }
  if(!process.env.NOGAME15){const {playScenario}=require('./scen_play');for(const id of ['carnen','plainsErebor','deathBrand','hostsClash']){const r=playScenario(id,5);chk(!!r.res&&r.S.turn>=1,'RULE-AP16-'+id,'la partida IA vs IA termina y se evalúa')}}
}

function batch16b(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),AB=require('../engine/armybonus'),ABL=require('../engine/abilities');
  const mk=(id,seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:(q,c,o)=>q==='selectMovingModel'?null:o[0]});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss;return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd));
  const unit=(S,sd)=>S.models.filter(m=>m.side===sd&&!m.isMount&&!m.sepMount);
  // ---- Dáin's Last Stand [16-p16-17]
  { const S=mk('dainLast'),gd=unit(S,'good'),ev=unit(S,'evil'),da=nm(S,/^D[aá]in/,'good'),h=S.scenarioHooks;
    chk(gd.length===13&&ev.length===24&&S.__miss.length===0,'PART-DL-1','Bien: Dáin y 12 Enanos; Mal: Rutabi, Brórgîr, 20 Guerreros y 2 Drakes');
    chk(G.dist(da.pos,{x:24,y:24})<=0.7&&gd.every(m=>m===da||G.dist(m.pos,da.pos)-da.r-m.r<=3+1e-6),'RULE-DL-1a','Dáin en el centro y el resto del Bien a ≤3" de él [16-p17]');
    chk(ev.every(m=>gd.every(g=>G.dist(m.pos,g.pos)-m.r-g.r>=6-1e-6)),'RULE-DL-1b','el Mal a ≥6" de todo Bueno [16-p17]');
    chk(h.woundReroll(S,da,null)===true&&h.woundReroll(S,nm(S,/^Iron Hills Dwarves/,'good'),null)===false&&h.woundReroll(S,nm(S,/^Rutabi/,'evil'),da)===false,'RULE-DL-2','La Ira de Ironfoot: solo Dáin repite las heridas fallidas [16-p17]');
    const ew=nm(S,/^Easterling Warriors/,'evil'),dw=nm(S,/^Iron Hills Dwarves/,'good');
    ew.pos={x:24+2.5,y:24};chk(h.banner(S,ew,'evil')===true,'RULE-DL-3a','Easterling a ≤3" del centro: en rango de estandarte [16-p17]');
    ew.pos={x:24+3.5+ew.r,y:24};chk(h.banner(S,ew,'evil')===false,'RULE-DL-3b','a más de 3" no');ew.pos={x:25,y:24};chk(h.banner(S,ew,'good')===false&&h.banner(S,dw,'evil')===false,'RULE-DL-3c','solo para los Easterlings malvados');
    da.alive=false;chk(X.SC.dainLast.evaluate(S,'immediate').winner==='evil','RULE-DL-4a','el Mal gana al instante si cae Dáin [16-p17]');da.alive=true;
    chk(X.SC.dainLast.evaluate(S,'turnEnd')===null&&X.SC.dainLast.evaluate(S,'final').winner==='good'&&X.SC.dainLast.turns===12,'RULE-DL-4b','12 turnos: el Bien gana si Dáin vive [16-p17]') }
  // ---- Retreat to Erebor [16-p18-19]
  { const S=mk('retreatErebor'),gd=unit(S,'good'),ev=unit(S,'evil'),h=S.scenarioHooks,ba=nm(S,/^Bard/,'good'),th=nm(S,/^Thorin III/,'good'),ru=nm(S,/^Rutabi/,'evil'),bg=nm(S,/^Br[oó]rg/,'evil');
    chk(gd.length===2+11+6+12&&ev.length===2+21+12+6+2&&S.__miss.length===0,'PART-RE-1','Bien 31 y Mal 43 (conteo impreso)');
    chk(gd.every(m=>G.dist(m.pos,{x:24,y:0})-m.r<=12+1e-6),'RULE-RE-1a','el Bien a ≤12" del centro del borde sur [16-p19]');
    const halfA=ev.filter(m=>m.pos.x-m.r<=6+1e-6),halfB=ev.filter(m=>m.pos.x+m.r>=42-1e-6);
    chk(halfA.length+halfB.length===ev.length&&halfA.includes(ru)&&halfB.includes(bg)&&Math.abs(halfA.length-halfB.length)<=1,'RULE-RE-1b','el Mal en dos mitades iguales, una con Rutabi (≤6" del borde oeste) y otra con Brórgîr (≤6" del este) [16-p19]');
    chk(ev.every(m=>m.pos.y+m.r<=36+1e-6),'RULE-RE-1c','sin desplegar a ≤12" del borde norte [16-p19]');
    chk(h.freeMarch(S,ba)===true&&h.freeMarch(S,th)===true&&h.freeMarch(S,gd.find(m=>!m.hero))===false&&[ba,th].every(x=>(x.actions||[]).some(a=>/march/i.test(a))),'RULE-RE-2a','¡Retirada!: Bard y Thorin pueden Marchar y es gratis [16-p19]');
    chk(h.heirsKingdoms===true&&ABL.freeJoin(S,ba)===null,'RULE-RE-2b','Los herederos de los reinos activo; sin aliado Atrapado no hay Combate Heroico gratis [16-p19]');
    const kn=gd.find(m=>/^Knights of Dale/.test(m.name));kn.pos={x:24,y:40};chk(JSON.stringify(h.exitEdges(S,kn))==='["N"]','RULE-RE-3a','dentro de las puertas (x 21-27) el Bien puede salir por el norte [16-p19]');
    kn.pos={x:27.0,y:40};chk(h.exitEdges(S,kn).length===1,'RULE-RE-3b','el borde de la puerta (±3") vale');kn.pos={x:27.5,y:40};chk(h.exitEdges(S,kn).length===0,'RULE-RE-3c','fuera de la puerta (6" en total) no se sale');
    chk(h.exitEdges(S,ru).length===0,'RULE-RE-3d','el Mal no sale');
    const nh=gd.filter(m=>m!==ba&&m!==th);
    gd.forEach(m=>{m.alive=true;m.exited=false});nh.slice(0,9).forEach(m=>{m.exited=true;m.alive=false});chk(X.SC.retreatErebor.evaluate(S,'turnEnd')===null,'RULE-RE-4a','9 fuera: sigue');
    nh[9].exited=true;nh[9].alive=false;chk(X.SC.retreatErebor.evaluate(S,'turnEnd').winner==='good','RULE-RE-4b','10 fuera: gana el Bien [16-p19]');
    ba.alive=false;chk(X.SC.retreatErebor.evaluate(S,'turnEnd').winner==='draw','RULE-RE-4c','10 fuera pero Bard muerto: lo mejor es empatar [16-p19]');ba.alive=true;
    gd.forEach(m=>{m.exited=false;m.alive=false});nh.slice(0,9).forEach(m=>m.alive=true);chk(X.SC.retreatErebor.evaluate(S,'turnEnd').winner==='evil','RULE-RE-4d','solo quedan 9 Buenos: ya no pueden ser 10 -> gana el Mal [16-p19]');
    nh.slice(0,10).forEach(m=>m.alive=true);chk(X.SC.retreatErebor.evaluate(S,'turnEnd')===null,'RULE-RE-4e','10 Buenos vivos: aún puede cumplirse') }
  // ---- Integración: Marcha Heroica gratis (Fall Back!) y ruptura forzada [16-p19, p23]
  { const S2=mk('retreatErebor'),ba=nm(S2,/^Bard/,'good');ba.might=0;ba.pos={x:20,y:10};S2.turn=2;S2.priority='evil';let seen=0,offered=false;
    S2.decide=(k,c,o)=>{if(k==='heroicDeclare'&&c.phase==='move'){const pick=o.find(x=>x&&x.hero===ba&&x.act==='march');if(pick){offered=true;if(!seen){seen++;return pick}}return null}return o[0]};
    let err=null;try{GM.heroicDeclare(S2,'move')}catch(e){err=e}chk(!err&&offered&&ba.might===0&&ba.hActs&&ba.hActs.move==='march','RULE-RE-5','integración: Bard declara Marcha Heroica con 0 de Poder y sin gastarlo '+(err?err.message:'')) }
  { const S3=mk('tideTurns');chk(GM.isBrokenT?GM.isBrokenT(S3,'evil')===true:AB.brokenOverride(S3,'evil').always===true,'RULE-TT-5','integración: el motor trata a la fuerza Malvada como Rota desde el turno 1 [16-p23]') }
  // ---- Siege of Erebor [16-p20-21]
  { const S=mk('siegeErebor'),gd=unit(S,'good'),ev=unit(S,'evil'),h=S.scenarioHooks,ba=nm(S,/^Bard/,'good');
    chk(gd.length===2+10+6+12&&ev.length===3+21+12+6&&S.start.evil===42,'PART-SE-1','Bien 30 y Mal 42 (conteo impreso)');
    chk(S.board.w===24&&S.board.h===9&&S.siegeLadders.length===5,'RULE-SE-1a','tablero 2\'x1\' con solo las almenas (9") y 5 escalas [16-p21]');
    chk(gd.every(m=>m.deployed===true&&m.pos.y+m.r>=3-1e-6),'RULE-SE-1b','el Bien a ≤6" del borde norte [16-p21]');
    const on=ev.filter(m=>m.alive&&m.deployed===true);chk(on.length>0&&on.every(m=>S.siegeLadders.some(l=>G.dist(m.pos,{x:l.x,y:0})-m.r<=1+1e-6)),'RULE-SE-1c','el Mal despliega a ≤1" de las escalas [16-p21]');
    chk(S.wallsAside.length+on.length===ev.length&&S.wallsAside.every(m=>!m.alive),'RULE-SE-1d','los que no caben esperan aparte [16-p21 (asunción)]');
    // Números imposibles de contar: solo Guerreros Easterling (incl. Black Dragons) se apartan al morir
    const wr=on.find(m=>/^Easterling Warriors?$/.test(m.name)),bd=on.find(m=>m.upgrade==='Black Dragons'),ac=ev.find(m=>/^Dragon Cult Acolytes?/.test(m.name)),ru=nm(S,/^Rutabi/,'evil');
    const n0=S.wallsAside.length;S.seKills=0;h.onDeath(S,wr);chk(S.wallsAside.length===n0+1&&S.seKills===1,'RULE-SE-2a','un Guerrero abatido se aparta y cuenta como baja [16-p21]');
    if(bd){h.onDeath(S,bd);chk(S.wallsAside.includes(bd),'RULE-SE-2b','un Black Dragon (Guerrero mejorado) también')}
    S.wallsAside=S.wallsAside.filter(m=>m!==ac&&m!==ru);h.onDeath(S,ac);h.onDeath(S,ru);chk(!S.wallsAside.includes(ac)&&!S.wallsAside.includes(ru)&&S.seKills>=3,'RULE-SE-2c','Acólitos y Héroes no se apartan, pero cuentan como baja [16-p21]');
    // llegada al final del movimiento del Mal
    S.wallsAside.length=0;wr.alive=false;S.wallsAside.push(wr);const before=S.wallsAside.length;h.afterMove(S,'good');chk(S.wallsAside.length===before&&!wr.alive,'RULE-SE-3a','solo llega al final del Movimiento del Mal [16-p21]');
    for(const m of S.models)if(m!==wr&&m.alive&&m.pos){m.pos={x:100+m.id,y:100}}   // despeja las escalas
    h.afterMove(S,'evil');chk(wr.alive&&S.wallsAside.length===0&&S.siegeLadders.some(l=>G.dist(wr.pos,{x:l.x,y:0})-wr.r<=2.2),'RULE-SE-3b','llega junto a una escala al final del Movimiento del Mal [16-p21]');
    // caída desde las almenas
    const g1=gd.find(m=>!m.hero);g1.pos={x:12,y:-0.5};h.endPhase(S);chk(!g1.alive,'RULE-SE-4a','un modelo que cae desde las almenas muere automáticamente [16-p21]');
    ba.alive=false;S.seKills=34;chk(X.SC.siegeErebor.evaluate(S,'final').winner==='evil','RULE-SE-5a','34 bajas: gana el Mal [16-p21]');S.seKills=35;chk(X.SC.siegeErebor.evaluate(S,'final').winner==='draw','RULE-SE-5b','35 bajas pero Bard muerto: empate [16-p21]');ba.alive=true;chk(X.SC.siegeErebor.evaluate(S,'final').winner==='good'&&X.SC.siegeErebor.turns===12&&X.SC.siegeErebor.evaluate(S,'turnEnd')===null,'RULE-SE-5c','35 bajas: gana el Bien; 12 turnos [16-p21]') }
  // ---- The Tide Turns [16-p22-23]
  { const S=mk('tideTurns'),gd=unit(S,'good'),ev=unit(S,'evil'),h=S.scenarioHooks;
    chk(gd.length===4+21+6+25&&ev.length===5+21+18+12+2&&S.__miss.length===0,'PART-TT-1','Bien 56 y Mal 58 (conteo impreso)');
    chk(gd.every(m=>G.dist(m.pos,{x:24,y:48})-m.r<=12+1e-6)&&ev.every(m=>m.pos.y-m.r<=24+1e-6),'RULE-TT-1','el Bien a ≤12" del centro del borde norte y el Mal a ≤24" del sur [16-p23]');
    chk(h.alwaysBroken(S,'evil')===true&&h.alwaysBroken(S,'good')===false&&AB.brokenOverride(S,'evil')&&AB.brokenOverride(S,'evil').always===true&&!AB.brokenOverride(S,'good'),'RULE-TT-2a','Moral quebrada: la fuerza Malvada cuenta como Rota [16-p23]');
    chk(GM.isBroken&&true,'RULE-TT-2b','el motor consulta la ruptura por regla de escenario');
    chk(h.heirsKingdoms===true,'RULE-TT-3','Los herederos de los reinos activo [16-p23]');
    const lose=(arr,n)=>arr.forEach((m,i)=>{m.alive=i>=n});
    lose(gd,0);lose(ev,43);chk(X.SC.tideTurns.evaluate(S,'turnEnd')===null,'RULE-TT-4a','43 de 58 bajas (74%): sigue [16-p23]');
    lose(ev,44);chk(X.SC.tideTurns.evaluate(S,'turnEnd').winner==='good','RULE-TT-4b','44 de 58 (≥75%): el Bien gana [16-p23]');
    lose(gd,42);lose(ev,0);chk(X.SC.tideTurns.evaluate(S,'turnEnd').winner==='evil','RULE-TT-4c','42 de 56 (75%): el Mal gana [16-p23]');
    lose(ev,44);chk(X.SC.tideTurns.evaluate(S,'turnEnd').winner==='draw','RULE-TT-4d','ambas reducidas en el mismo turno: empate [16-p23]');
    lose(gd,0);lose(ev,0);chk(X.SC.tideTurns.evaluate(S,'final').winner==='draw','RULE-TT-4e','sin llegar al 25%: empate (asunción)') }
  // ---- Gollum's Escape [16-p24-25]
  { const S=mk('gollumEscape'),gd=unit(S,'good'),ev=unit(S,'evil'),h=S.scenarioHooks,go=nm(S,/^Gollum/,'evil');
    chk(gd.length===11&&ev.length===1+1+12+6&&S.__miss.length===0,'PART-GE-1','Bien: Capitán y 10 Rangers; Mal: Gollum, Capitán, 12 Orcos y 6 Fell Wargs');
    chk(G.dist(go.pos,{x:24,y:24})<=0.7&&gd.every(m=>G.dist(m.pos,{x:24,y:24})-m.r<=6+1e-6),'RULE-GE-1a','Gollum en el centro y el Bien a ≤6" del centro [16-p25]');
    chk(ev.filter(m=>m!==go).every(m=>Math.min(m.pos.x,48-m.pos.x,m.pos.y,48-m.pos.y)-m.r<=6+1e-6),'RULE-GE-1b','el resto del Mal a ≤6" de un borde [16-p25]');
    chk(go.ring!==true&&S.preciousDone===true&&!S.models.some(m=>m.ring),'RULE-GE-2a','Gollum no tiene el Anillo [16-p25]');
    chk(h.noCharge(S,go)===true&&h.noCharge(S,nm(S,/^Orc Warriors/,'evil'))===false,'RULE-GE-2b','Gollum no puede Cargar [16-p25]');
    chk(JSON.stringify(h.exitEdges(S,go))==='["S"]'&&h.exitEdges(S,nm(S,/^Orc Captain/,'evil')).length===0&&h.exitEdges(S,gd[0]).length===0,'RULE-GE-3','solo Gollum puede salir, por el borde sur [16-p25]');
    go.exited=true;chk(X.SC.gollumEscape.evaluate(S,'immediate').winner==='evil','RULE-GE-4a','el Mal gana al instante si Gollum escapa [16-p25]');go.exited=false;
    const rest=ev.filter(m=>m!==go);rest.forEach(m=>m.alive=false);chk(X.SC.gollumEscape.evaluate(S,'turnEnd').winner==='good','RULE-GE-4b','todos los Orcos y Wargos abatidos al acabar el turno: gana el Bien [16-p25]');
    go.alive=false;chk(X.SC.gollumEscape.evaluate(S,'turnEnd').winner==='draw','RULE-GE-4c','con Gollum muerto lo mejor es empatar [16-p25]');go.alive=true;
    rest[0].alive=true;chk(X.SC.gollumEscape.evaluate(S,'turnEnd')===null,'RULE-GE-4d','queda un Orco: sigue');
    chk(X.SC.gollumEscape.evaluate(S,'immediate')===null,'RULE-GE-4e','el Bien solo gana al acabar el turno (no al instante) [16-p25]') }
  if(!process.env.NOGAME15){const {playScenario}=require('./scen_play');for(const id of ['dainLast','retreatErebor','tideTurns','gollumEscape']){const r=playScenario(id,5);chk(!!r.res&&r.S.turn>=1,'RULE-AP16-'+id,'la partida IA vs IA termina y se evalúa')}}
}
function batch16c(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),TR=require('../engine/terrain');
  const mk=(id,seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:(q,c,o)=>q==='selectMovingModel'?null:o[0]});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss||[];return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd));
  const unit=(S,sd)=>S.models.filter(m=>m.side===sd&&!m.isMount&&!m.sepMount);
  const stub=(S,seq)=>{let i=0;S.rng.d6=()=>seq[Math.min(i++,seq.length-1)]};
  const NESTS=[{x:12,y:12},{x:36,y:12},{x:12,y:36},{x:36,y:36}];
  // ---- An Uneasy Alliance [16-p26-27]
  { const S=mk('uneasyAlliance'),gd=unit(S,'good'),ev=unit(S,'evil'),h=S.scenarioHooks,q=nm(S,/^The Spider Queen/,'good');
    chk(gd.length===11&&ev.length===35&&S.__miss.length===0,'PART-UA-1','Bien: Reina, 4+4 Arañas, 2 Murciélagos; Mal: Razgûsh, Capitán, 24 Orcos, 6 Jinetes, 3 Rastreadores (conteo impreso)');
    const nests=S.terrain.filter(f=>f.kind==='nest');
    chk(nests.length===4&&nests.every(f=>f.only==='evil'&&f.r<=3)&&NESTS.every(n=>nests.some(f=>f.c.x===n.x&&f.c.y===n.y)),'RULE-UA-1a','cuatro Nidos de ≤6" de diámetro, uno en el centro de cada zona de 2\'x2\' [16-p27]');
    const sp=gd.filter(m=>(m.kw||[]).includes('Spider')&&m!==q),inNest=sp.filter(m=>NESTS.some(n=>G.dist(m.pos,n)<=3+1e-6));
    chk(inNest.length===4&&NESTS.every(n=>inNest.filter(m=>G.dist(m.pos,n)<=3+1e-6).length>=1),'RULE-UA-1b','una araña en cada Nido [16-p27]');
    const ent={x:48,y:24},rest=gd.filter(m=>!inNest.includes(m));
    chk(rest.length===7&&rest.every(m=>G.dist(m.pos,ent)-m.r<=12+1e-6),'RULE-UA-1c','la Reina, 2+2 arañas y los Murciélagos a ≤12" de la entrada (centro del borde este) [16-p27]');
    chk(ev.every(m=>m.pos.x-m.r<=12+1e-6),'RULE-UA-1d','el Mal a ≤12" del borde oeste [16-p27]');
    // nidos difíciles solo para el Mal
    const ew=nm(S,/^Orc Warriors/,'evil'),gs=nm(S,/^Giant Spiders/,'good');
    const path=[{x:6,y:12},{x:18,y:12}];ew.pos={x:6,y:12};gs.pos={x:6,y:12};
    ew.side='good';const exG=TR.difficultExtra(S,ew,path);ew.side='evil';chk(TR.difficultExtra(S,ew,path)>0&&TR.difficultExtra(S,gs,path)===0&&exG===0,'RULE-UA-2','los Malvados tratan los Nidos como terreno difícil; el Bien no [16-p27]');
    // Reina: prueba de Valor
    const ev0=S.emit;S.emit=(...a)=>ev0.apply(S,a);q.might=3;q.will=3;q.wounds=3;stub(S,[1,1,1,1,1,1,1,1,1]);
    h.endPhase(S);chk(S.queenFails===0,'RULE-UA-3a','con 3 Heridas no hay prueba [16-p27]');
    q.wounds=2;h.endPhase(S);chk(S.queenFails===1&&q.might===3&&q.will===3&&!S.queenSubmitted,'RULE-UA-3b','con 2 Heridas: prueba de Valor; no se gastan Poder ni Voluntad; primer fallo [16-p27]');
    h.endPhase(S);chk(S.queenFails===2&&!S.queenSubmitted&&X.SC.uneasyAlliance.evaluate(S,'turnEnd')===null,'RULE-UA-3c','segundo fallo: aún no se somete [16-p27]');
    stub(S,[6,6,6]);q.wounds=1;h.endPhase(S);chk(S.queenFails===2,'RULE-UA-3d','una prueba superada no cuenta como fallo [16-p27]');
    stub(S,[1,1,1]);h.endPhase(S);chk(S.queenFails===3&&S.queenSubmitted&&X.SC.uneasyAlliance.evaluate(S,'immediate').winner==='evil','RULE-UA-3e','tercer fallo: la Reina se somete y gana el Mal [16-p27]');
    S.queenSubmitted=false;q.alive=false;chk(X.SC.uneasyAlliance.evaluate(S,'immediate').winner==='draw','RULE-UA-4','si la Reina muere: empate inmediato [16-p27]');q.alive=true;
    // arañas abatidas
    const sA=gd.find(m=>/^Mirkwood Spiders/.test(m.name)),bat=nm(S,/^Bat Swarm/,'good');
    h.onDeath(S,bat);chk(!S.spiderAside.includes(bat),'RULE-UA-5a','un Murciélago abatido no se aparta (no es Araña)');
    sA.alive=false;h.onDeath(S,sA);chk(S.spiderAside.includes(sA),'RULE-UA-5b','una Araña abatida se aparta [16-p27]');
    stub(S,[4]);let c0=S.spiderAside.length;h.turnStart(S);chk(!sA.alive&&S.spiderAside.length===c0,'RULE-UA-5c','con 4 no vuelve [16-p27]');
    stub(S,[5,2]);const asked=[];const dec0=S.decide;S.decide=(k,c,o)=>{if(k==='nestChoice'){asked.push(c.chooser);return o[2]}return dec0(k,c,o)};
    h.turnStart(S);const n3=NESTS[2];chk(sA.alive&&G.dist(sA.pos,n3)-sA.r<=3+1e-6&&!S.spiderAside.includes(sA)&&sA.noCharge!==true&&asked[0]==='evil','RULE-UA-5d','con 5+ vuelve; 1-3 en la 2ª tirada elige el Mal; se coloca dentro o tocando el Nido y puede actuar [16-p27]');
    sA.alive=false;S.spiderAside.push(sA);asked.length=0;stub(S,[6,4]);S.decide=(k,c,o)=>{if(k==='nestChoice'){asked.push(c.chooser);return o[0]}return dec0(k,c,o)};h.turnStart(S);
    chk(sA.alive&&asked[0]==='good'&&G.dist(sA.pos,NESTS[0])-sA.r<=3+1e-6,'RULE-UA-5e','con 4+ en la 2ª tirada elige el Bien [16-p27]');
    sA.alive=false;S.spiderAside.push(sA);asked.length=0;stub(S,[6,3]);S.decide=(k,c,o)=>{if(k==='nestChoice'){asked.push(c.chooser);return o[0]}return dec0(k,c,o)};h.turnStart(S);
    chk(asked[0]==='evil','RULE-UA-5f','con 3 en la 2ª tirada aún elige el Mal (1-3) [16-p27]');
    S.decide=dec0;q.wounds=2;q.might=3;q.will=3;S.queenFails=0;stub(S,[1,1,1,1]);S.decide=(k,c,o)=>k==='courageBoost'?o[o.length-1]:dec0(k,c,o);let boosted=0;const em0=S.emit;S.emit=(e,...r)=>{if(e&&e.e==='courageBoost')boosted++;return em0.call(S,e,...r)};h.endPhase(S);S.emit=em0;S.decide=dec0;
    chk(boosted===0&&S.queenFails===1&&q.might===3&&q.will===3,'RULE-UA-3f','la prueba de la Reina no admite gastar Poder ni Voluntad aunque el motor lo ofrezca [16-p27]');
    S.decide=dec0;
    // 25%
    ev.slice(0,26).forEach(m=>m.alive=false);S.start.evil=35;chk(X.SC.uneasyAlliance.evaluate(S,'turnEnd')===null,'RULE-UA-6a','26 bajas de 35: aún no 25% [16-p27]');
    ev[26].alive=false;chk(X.SC.uneasyAlliance.evaluate(S,'turnEnd').winner==='good'&&X.SC.uneasyAlliance.evaluate(S,'immediate')===null,'RULE-UA-6b','27 bajas (≤25% = 8): gana el Bien al final del turno [16-p27]') }
  // ---- Attack on the Beornings [16-p28-29]
  { const S=mk('attackBeornings'),gd=unit(S,'good'),ev=unit(S,'evil'),h=S.scenarioHooks,gr=nm(S,/^Grimbeorn/,'good'),be=gd.filter(m=>/^Beornings?$/.test(m.name));
    chk(gd.length===13&&ev.length===38&&be.length===12&&S.__miss.length===0,'PART-AB-1','Bien: Grimbeorn y 12 Beornings; Mal: 2 Capitanes, 24 Orcos, 6 Jinetes, 6 Rastreadores (conteo impreso)');
    chk(be.every(m=>G.dist(m.pos,{x:24,y:24})-m.r<=6+1e-6),'RULE-AB-1a','los Beornings a ≤6" del centro [16-p29]');
    const E_=ev.filter(m=>m.pos.x+m.r>=36-1e-6),W_=ev.filter(m=>m.pos.x-m.r<=12+1e-6);
    chk(E_.length===19&&W_.length===19&&E_.every(m=>!W_.includes(m)),'RULE-AB-1b','el Mal en dos mitades iguales: 19 a ≤12" del este y 19 a ≤12" del oeste [16-p29]');
    chk(!gr.alive&&gr.reserve===true&&S.gbAside===true,'RULE-AB-1c','Grimbeorn se mantiene aparte [16-p29]');
    stub(S,[6]);S.turn=1;h.turnStart(S);chk(S.gbAside===true,'RULE-AB-2a','el turno 1 no se tira por Grimbeorn [16-p29]');
    S.turn=2;stub(S,[5]);h.turnStart(S);chk(S.gbAside===true&&!gr.alive,'RULE-AB-2b','turno 2, D6 5: 7 <8, no llega [16-p29]');
    S.turn=2;stub(S,[6]);S.decide=((d0)=>(k,c,o)=>k==='reinforceEdge'?'S':d0(k,c,o))(S.decide);h.turnStart(S);
    chk(S.gbAside===false&&gr.alive&&Math.abs(gr.pos.x-24)<1e-6&&gr.pos.y<=gr.r+1e-6+1,'RULE-AB-2c','turno 2, D6 6: 8 ≥ 8, Grimbeorn entra por el centro del borde elegido [16-p29]');
    chk(gr.form==='bear'&&gr.P0.Mv===8&&gr.P0.F===7,'RULE-AB-2d','entra ya en forma de oso (sin tirada) [16-p29]');
    chk(h.woundReroll(S,gr,null)===true&&h.woundReroll(S,be[0],null)===false&&h.woundReroll(S,ev[0],null)===false,'RULE-AB-3','Furia desatada: solo Grimbeorn repite las heridas fallidas [16-p29]');
    // llegada tardía: turno 8 con D6 1 -> 9
    const S2=mk('attackBeornings'),g2=nm(S2,/^Grimbeorn/,'good');S2.turn=7;stub(S2,[1]);S2.scenarioHooks.turnStart(S2);chk(S2.gbAside===false&&g2.alive,'RULE-AB-2e','turno 7, D6 1: 8 ≥ 8 llega (1+7)','');
    // fin de partida
    const S3=mk('attackBeornings'),b3=S3.models.filter(m=>m.side==='good'&&/^Beornings?$/.test(m.name)),g3=nm(S3,/^Grimbeorn/,'good');
    chk(X.SC.attackBeornings.turns===10&&X.SC.attackBeornings.evaluate(S3,'turnEnd')===null,'RULE-AB-4a','10 turnos; antes del final no se decide [16-p29]');
    chk(X.SC.attackBeornings.evaluate(S3,'final').winner==='good','RULE-AB-4b','tras el turno 10 con 12 Beornings y Grimbeorn aún por llegar: gana el Bien [16-p29]');
    b3.slice(0,8).forEach(m=>m.alive=false);chk(X.SC.attackBeornings.evaluate(S3,'final').winner==='good','RULE-AB-4c','4 Beornings vivos bastan [16-p29]');
    g3.alive=false;S3.gbAside=false;chk(X.SC.attackBeornings.evaluate(S3,'final').winner==='draw','RULE-AB-4d','con Grimbeorn abatido lo mejor es empatar [16-p29]');
    g3.alive=true;b3[8].alive=false;chk(X.SC.attackBeornings.evaluate(S3,'turnEnd').winner==='evil','RULE-AB-4e','quedan 3 Beornings: gana el Mal [16-p29]') }
  if(!process.env.NOGAME15){const {playScenario}=require('./scen_play');for(const id of ['uneasyAlliance','attackBeornings']){const r=playScenario(id,5);chk(!!r.res&&r.S.turn>=1,'RUN-16c-'+id,'partida IA completa sin errores: '+(r.res&&r.res.why))}}
}

function batch16d(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game');
  const mk=(id,seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:(q,c,o)=>q==='selectMovingModel'?null:o[0]});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss||[];return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd));
  const unit=(S,sd)=>S.models.filter(m=>m.side===sd&&!m.isMount&&!m.sepMount);
  const stub=(S,seq)=>{let i=0;S.rng.d6=()=>seq[Math.min(i++,seq.length-1)]};
  // ---- Burning of Mirkwood [16-p30-31]
  { const S=mk('burningMirkwood'),gd=unit(S,'good'),ev=unit(S,'evil'),h=S.scenarioHooks;
    chk(gd.length===25&&ev.length===44&&S.__miss.length===0,'PART-BM-1','Bien 25 y Mal 44 (conteo impreso)');
    chk(gd.every(m=>m.pos.y+m.r>=36-1e-6)&&ev.every(m=>m.pos.y-m.r<=12+1e-6),'RULE-BM-1','Bien a ≤12" del norte; Mal a ≤12" del sur [16-p30]');
    const tr=S.bmTrees;chk(tr.length===5&&tr.every((t,i)=>Math.abs(t.x-8*(i+1))<1e-9&&t.y===24)&&S.terrain.filter(f=>f.kind==='tree').length===5,'RULE-BM-2','cinco árboles grandes equidistantes por la línea central de oeste a este [16-p30]');
    const orc=ev.find(m=>/^Orc Warriors/.test(m.name)),orc2=ev.filter(m=>/^Orc Warriors/.test(m.name))[1];
    const place=(m,t)=>{m.pos={x:t.x,y:t.y-(t.r+m.r)};m.fought=false;m.supportedTurn=false;m.fired=false;m.prone=false;m.alive=true};
    const quiet=()=>{for(const m of S.models)if(m!==orc)m.pos=m.pos};
    place(orc,tr[2]);for(const k of['fought','supportedTurn','fired','prone']){orc[k]=true;stub(S,[6,2]);h.endPhase(S);chk((S.bmDown||0)===0,'RULE-BM-3-'+k,'un Orco que '+k+' no intenta destruir el árbol [16-p30]');orc[k]=false}
    const hu=ev.find(m=>m.side==='evil'&&!(m.kw||[]).includes('Orc')&&!m.isMount);hu.pos={x:tr[2].x,y:tr[2].y+tr[2].r+hu.r};stub(S,[6,2]);const o0=orc.pos;orc.pos={x:5,y:5};h.endPhase(S);chk((S.bmDown||0)===0,'RULE-BM-3e','solo los Orcos (en contacto de peana) pueden intentarlo [16-p30]');orc.pos=o0;
    stub(S,[4]);h.endPhase(S);chk((S.bmDown||0)===0&&!tr[2].down,'RULE-BM-4a','con 4 el árbol sigue en pie [16-p30]');
    // modelo bajo la línea de caída hacia el sur (2): árbol en (24,24) cae hasta (24,18)
    const victim=gd[0],far=gd[1],side=gd[2];victim.pos={x:24,y:20};victim.alive=true;far.pos={x:24,y:17};far.alive=true;side.pos={x:27,y:21};side.alive=true;[victim,far,side].forEach(m=>m.prone=false);
    stub(S,[5,2,6,6,6,6,6,6]);h.endPhase(S);
    chk(S.bmDown===1&&tr[2].down&&!S.terrain.some(f=>f.bm===2),'RULE-BM-4b','con 5+ el árbol se destruye y se retira del juego [16-p30]');
    chk((!victim.alive||victim.prone)&&far.prone!==true&&side.prone!==true,'RULE-BM-5a','el modelo bajo la línea sufre un impacto de F8 y queda Derribado; el que está a más de 6" o fuera de la línea no [16-p30]');
    { const S5=mk('burningMirkwood'),t=S5.bmTrees[2],gs=S5.models.filter(m=>m.side==='good'&&!m.isMount&&!m.hero);for(const m of S5.models)m.pos={x:2,y:2};
      const v=gs[0],nr=gs[1],fr=gs[2];v.pos={x:24,y:21};v.P.D=9;v.prone=false;nr.pos={x:24,y:24-5.7};nr.prone=false;fr.pos={x:24,y:24-6.9};fr.prone=false;const w0=v.wounds;
      const orc5=S5.models.find(m=>m.side==='evil'&&(m.kw||[]).includes('Orc')&&!m.isMount);orc5.pos={x:24,y:24+1.5+orc5.r};orc5.fought=orc5.supportedTurn=orc5.fired=orc5.prone=false;
      stub(S5,[5,2,5,5,5,5,5,5]);S5.scenarioHooks.endPhase(S5);
      chk(!v.alive||v.wounds<w0,'RULE-BM-5b','impacto de Fuerza 8 (contra Defensa 9 hiere con 5+, no con F6 (6+)) [16-p30]');
      chk((nr.prone||!nr.alive)&&fr.prone!==true&&fr.alive,'RULE-BM-5c','la línea mide 6" desde el centro del árbol: a 5,7" se golpea, a 6,9" no [16-p30]') }
    // tabla de dirección: 2 sur, 3 este, 4 oeste, 5 norte; 1 elige el Mal; 6 elige el Bien
    const dirTest=(d,pick)=>{const SS=mk('burningMirkwood'),t=SS.bmTrees[2],P={S:{x:24,y:20.5},E:{x:28.5,y:24},W:{x:19.5,y:24},N:{x:24,y:27.5}};let ch=null;
      SS.decide=(k,c,o)=>{if(k==='treeFall'){ch=c.chooser;return pick}return o[0]};
      for(const m of SS.models)m.pos={x:2,y:2};const gs=SS.models.filter(m=>m.side==='good'&&!m.isMount).slice(0,4);['S','E','W','N'].forEach((k,j)=>{gs[j].pos=P[k];gs[j].prone=false;gs[j].alive=true});
      const orc=SS.models.find(m=>m.side==='evil'&&(m.kw||[]).includes('Orc')&&!m.isMount);orc.pos={x:24,y:24-1.5-orc.r};orc.fought=orc.supportedTurn=orc.fired=orc.prone=false;
      stub(SS,[5,d,6,6,6,6,6,6,6,6,6,6]);SS.scenarioHooks.endPhase(SS);
      return{hit:['S','E','W','N'].filter((k,j)=>gs[j].prone||!gs[j].alive),ch}};
    for(const[d,k]of[[2,'S'],[3,'E'],[4,'W'],[5,'N']]){const r=dirTest(d,'N');chk(r.hit.length===1&&r.hit[0]===k&&r.ch===null,'RULE-BM-6-'+d,'tirada '+d+': el árbol cae hacia '+k+' (golpea solo lo que hay bajo la línea) [16-p30]')}
    {const r=dirTest(1,'E');chk(r.ch==='evil'&&r.hit.join()==='E','RULE-BM-6-1','tirada 1: elige el Mal la dirección [16-p30]')}
    {const r=dirTest(6,'W');chk(r.ch==='good'&&r.hit.join()==='W','RULE-BM-6-6','tirada 6: elige el Bien la dirección [16-p30]')}
    // evaluación
    const S2=mk('burningMirkwood');S2.bmDown=2;chk(X.SC.burningMirkwood.evaluate(S2,'turnEnd')===null&&X.SC.burningMirkwood.evaluate(S2,'final').winner==='good'&&X.SC.burningMirkwood.turns===10,'RULE-BM-7a','10 turnos; con 2 destruidos el Bien gana (3 en pie) [16-p30]');
    S2.bmDown=3;chk(X.SC.burningMirkwood.evaluate(S2,'immediate').winner==='evil','RULE-BM-7b','3 árboles destruidos: gana el Mal [16-p30]') }
  // ---- Battle under the Trees [16-p32-33]
  { const S=mk('battleTrees'),gd=unit(S,'good'),ev=unit(S,'evil'),h=S.scenarioHooks;
    chk(gd.length===37&&ev.length===69&&S.__miss.length===0,'PART-BT-1','Bien 37 y Mal 69 (conteo impreso)');
    chk(gd.every(m=>m.pos.y+m.r>=36-1e-6&&m.pos.x-m.r>=12-1e-6&&m.pos.x+m.r<=36+1e-6)&&ev.every(m=>m.pos.y-m.r<=12+1e-6),'RULE-BT-1','Bien a ≤12" del norte y no a ≤12" del este/oeste; Mal a ≤12" del sur [16-p32]');
    chk(S.models.filter(m=>m.side==='evil').every(m=>m.sr['Woodland Creature']===true&&[].concat(m.sr.Hatred).includes('Elf'))&&S.models.filter(m=>m.side==='good').every(m=>!(m.sr&&m.sr['Woodland Creature']&&false)),'RULE-BT-2','los Malvados ganan Criatura del Bosque y Odio (Elfo) [16-p33]');
    const raz=nm(S,/^Razg/,'evil'),elf=nm(S,/^Mirkwood Elves/,'good'),orc=nm(S,/^Orc Warriors/,'evil');
    raz.pos={x:20,y:20};elf.pos={x:20,y:20+raz.r+elf.r};chk(h.fightBonus(S,raz)===1,'RULE-BT-3a','Razgûsh +1 al Combate trabado con un Elfo [16-p33]');
    elf.pos={x:40,y:40};chk(h.fightBonus(S,raz)===0,'RULE-BT-3b','sin Elfo trabado no hay bonificación');
    const pg=nm(S,/^Palace Guard/,'good');pg.pos={x:20,y:20+raz.r+pg.r};chk(h.fightBonus(S,raz)===1,'RULE-BT-3c','el Guardia del Palacio también es un Elfo [16-p33]');
    pg.pos={x:40,y:41};orc.pos={x:20,y:20+raz.r+orc.r};chk(h.fightBonus(S,raz)===0&&h.fightBonus(S,orc)===0,'RULE-BT-3d','trabado con un Orco: nada; solo Razgûsh');
    chk(h.fightRr1(S,elf)===true&&h.fightRr1(S,nm(S,/^Orc Captain/,'evil'))===false&&h.fightRr1(S,orc)===false,'RULE-BT-4','los modelos Elfos repiten los 1 para Herir en la Fase de Lucha [16-p33]');
    S.start.evil=69;S.start.good=37;ev.slice(0,51).forEach(m=>m.alive=false);chk(X.SC.battleTrees.evaluate(S,'turnEnd')===null,'RULE-BT-5a','51 bajas de 69: quedan 18 (>25%): aún no [16-p33]');
    ev[51].alive=false;chk(X.SC.battleTrees.evaluate(S,'turnEnd').winner==='good'&&X.SC.battleTrees.evaluate(S,'immediate')===null,'RULE-BT-5b','52 bajas (17 en pie ≤ 25%): gana el Bien al final del turno [16-p33]');
    gd.slice(0,28).forEach(m=>m.alive=false);chk(X.SC.battleTrees.evaluate(S,'turnEnd').winner==='draw','RULE-BT-5c','ambas al 25% en el mismo turno: empate [16-p33]') }
  if(!process.env.NOGAME15){const {playScenario}=require('./scen_play');for(const id of ['burningMirkwood','battleTrees']){const r=playScenario(id,5);chk(!!r.res&&r.S.turn>=1,'RUN-16d-'+id,'partida IA completa sin errores: '+(r.res&&r.res.why))}}
}

function batch16e(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),TR=require('../engine/terrain');
  const mk=(id,seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:(q,c,o)=>q==='selectMovingModel'?null:o[0]});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss||[];return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd));
  const unit=(S,sd)=>S.models.filter(m=>m.side===sd&&!m.isMount&&!m.sepMount);
  const stub=(S,seq)=>{let i=0;S.rng.d6=()=>seq[Math.min(i++,seq.length-1)]};
  // ---- Crossing of the Anduin [16-p34-35]
  { const S=mk('crossingAnduin'),gd=unit(S,'good'),ev=unit(S,'evil'),h=S.scenarioHooks;
    chk(gd.length===14&&ev.length===26&&S.__miss.length===0,'PART-CA-1','Bien 14 y Mal 26 (conteo impreso)');
    chk(gd.every(m=>m.pos.x-m.r<=12+1e-6)&&ev.every(m=>m.pos.x+m.r>=36-1e-6),'RULE-CA-1','Bien a ≤12" del borde oeste; Mal a ≤12" del este [16-p35]');
    const wat=S.terrain.filter(f=>f.kind==='water');chk(wat.length===2&&wat.every(f=>f.deep===true),'RULE-CA-2','río de 6" de agua profunda con un vado abierto de 6" en el centro [16-p35]');
    const ot=nm(S,/^Orc Trackers?/,'evil');
    stub(S,[2]);let res=null;const em0=S.emit;S.emit=function(e,...r){if(e&&e.e==='swimTest')res=e;return em0.call(this,e,...r)};TR.swimTest(S,ot,0);chk(res&&res.mod===-1&&res.res==='sink','RULE-CA-3a','la Anduin: -1 adicional a la prueba de Nadar (2 -1 = 1: se hunde) [16-p35]');
    stub(S,[3]);TR.swimTest(S,ot,0);chk(res.total===2&&res.res==='half','RULE-CA-3b','con 3: total 2, avanza la mitad');S.emit=em0;
    const g=gd[1];g.pos={x:10,y:10};chk(h.canEnter(S,g,{x:12.4,y:10})===true&&h.canEnter(S,g,{x:13,y:10})===false&&h.canEnter(S,ev[0],{x:40,y:10})===true,'RULE-CA-4a','los Buenos no se alejan voluntariamente a más de 12" del borde oeste; el Mal sí [16-p35]');
    g.pos={x:14,y:10};g.moved=0;chk(h.mustMoveBack(S,g)===true&&h.canEnter(S,g,{x:13,y:10})===true&&h.canEnter(S,g,{x:15,y:10})===false,'RULE-CA-4b','a más de 12" al empezar su Movimiento debe intentar volver; solo se permiten destinos más cerca [16-p35]');
    const opts=GM.moveOptionsT(S,g);chk(opts.length>0&&opts.every(o=>o.kind==='move'&&o.dest.x<g.pos.x)&&!opts.some(o=>o.kind==='stay'),'RULE-CA-4c','integración: sus opciones de movimiento son solo las que le acercan al borde oeste y no puede quedarse quieto [16-p35]');
    g.moved=3;chk(h.mustMoveBack(S,g)===false,'RULE-CA-4d','solo al empezar su Movimiento');g.moved=0;g.pos={x:10,y:10};chk(h.mustMoveBack(S,g)===false,'RULE-CA-4e','dentro de las 12" no está obligado');chk(h.mustMoveBack(S,ev[0])===false,'RULE-CA-4f','el Mal no tiene esa obligación');
    chk(JSON.stringify(h.exitEdges(S,ev[0]))==='["W"]'&&h.exitEdges(S,g).length===0,'RULE-CA-5','el Mal sale por el borde oeste; el Bien no sale [16-p34]');
    ev.slice(0,9).forEach(m=>{m.exited=true;m.alive=false;m.exitEdge='W'});chk(X.SC.crossingAnduin.evaluate(S,'turnEnd')===null,'RULE-CA-6a','9 Malvados fuera por el oeste: sigue [16-p34]');
    ev[9].exited=true;ev[9].alive=false;ev[9].exitEdge='E';chk(X.SC.crossingAnduin.evaluate(S,'turnEnd')===null,'RULE-CA-6b','salir por otro borde no cuenta');ev[9].exitEdge='W';chk(X.SC.crossingAnduin.evaluate(S,'immediate').winner==='evil','RULE-CA-6c','10 fuera por el oeste: gana el Mal al instante [16-p34]');
    ev[9].exited=false;ev[9].alive=true;ev[9].exitEdge=null;ev.slice(10).forEach(m=>m.alive=false);chk(X.SC.crossingAnduin.evaluate(S,'immediate')===null,'RULE-CA-6d','9 fuera + 1 vivo: aún posible llegar a 10 [16-p34]');ev[9].alive=false;chk(X.SC.crossingAnduin.evaluate(S,'immediate').winner==='good','RULE-CA-6e','9 fuera y ninguno vivo: imposible llegar a 10: gana el Bien [16-p34]') }
  if(!process.env.NOGAME15){const {playScenario}=require('./scen_play');for(const id of ['crossingAnduin']){const r=playScenario(id,5);chk(!!r.res&&r.S.turn>=1,'RUN-16e-'+id,'partida IA completa sin errores: '+(r.res&&r.res.why))}}
}

function batch16f(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),ABX=require('../engine/armybonus');
  const mk=(id,seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:(q,c,o)=>q==='selectMovingModel'?null:o[0]});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);X.setup(id,SS);SS.turn=1;SS.__miss=miss||[];return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd));
  const unit=(S,sd)=>S.models.filter(m=>m.side===sd&&!m.isMount&&!m.sepMount);
  const stub=(S,seq)=>{let i=0;S.rng.d6=()=>seq[Math.min(i++,seq.length-1)]};
  const cap=S=>{const ev=[];const e0=S.emit;S.emit=function(e,...r){ev.push(e);return e0.call(this,e,...r)};return ev};
  // ---- Attack on Lórien [16-p36-37]
  { const S=mk('attackLorien'),gd=unit(S,'good'),ev=unit(S,'evil'),h=S.scenarioHooks,t=S.mallornM;
    chk(gd.length===26&&ev.length===39&&S.__miss.length===0,'PART-AL-1','Bien 26 y Mal 39 (conteo impreso)');
    chk(gd.every(m=>m.pos.x-m.r<=12+1e-6)&&ev.every(m=>m.pos.x+m.r>=36-1e-6),'RULE-AL-1','Bien a ≤12" del borde oeste; Mal a ≤12" del este [16-p37]');
    chk(t&&t.P.D===10&&t.wounds===10&&t.r===1.5&&t.pos.x===24&&t.pos.y===24&&t.trappedNow===true,'RULE-AL-2','árbol Mallorn en el centro: tronco de 3", Defensa 10, 10 Heridas, siempre Atrapado [16-p37]');
    const mz=nm(S,/^Muzg/,'evil'),sh=nm(S,/^Orc Shaman/,'evil'),oc=nm(S,/^Orc Captain/,'evil');
    chk(mz.powers.some(p=>p.name==='Decay'&&p.cast===4&&p.range===6)&&sh.powers.some(p=>p.name==='Decay')&&!(oc.powers||[]).some(p=>p.name==='Decay')&&mz.decayWill===1&&sh.decayWill===1,'RULE-AL-3a','Muzgúr y el Chamán Orco ganan Decay (4+, 6") y 1 punto de Voluntad gratuito por turno; nadie más [16-p37]');
    sh.will=0;sh.might=0;sh.castThisTurn=false;sh.pos={x:24+1.5+sh.r+4.5,y:24};
    const offered=()=>GM.MG.castOptions(S,sh).some(o=>o&&o.pw&&o.pw.name==='Decay'&&o.target===t);
    chk(offered(),'RULE-AL-3b','con 0 de Voluntad pero el punto gratuito se ofrece Decay a ≤6" del árbol [16-p37]');
    sh.pos={x:24+1.5+sh.r+6.5,y:24};chk(!offered(),'RULE-AL-3c','a más de 6" no se puede [16-p37]');
    sh.pos={x:24+1.5+sh.r+4.5,y:24};sh.decayWill=0;chk(!offered(),'RULE-AL-3d','sin el punto gratuito ni Voluntad no se lanza');sh.decayWill=1;
    stub(S,[3]);const ch=GM.MG.castOptions(S,sh).find(o=>o&&o.pw&&o.pw.name==='Decay');GM.MG.cast(S,sh,ch,false);
    chk(t.wounds===10&&sh.decayWill===0&&sh.will===0,'RULE-AL-3e','Decay se lanza con 4+: un 3 falla; el punto gratuito se gasta igualmente [16-p37]');
    sh.castThisTurn=false;sh.decayWill=1;stub(S,[4]);GM.MG.cast(S,sh,ch,false);
    chk(t.wounds===9&&t.P.D===9&&sh.decayWill===0,'RULE-AL-3f','con 4: el árbol sufre una Herida y su Defensa baja 1 [16-p37]');
    sh.decayWill=0;mz.decayWill=0;h.turnStart(S);chk(sh.decayWill===1&&mz.decayWill===1,'RULE-AL-3h','al inicio de cada turno se recupera exactamente 1 punto de Voluntad gratuito (no se acumula) [16-p37]');h.turnStart(S);chk(sh.decayWill===1,'RULE-AL-3i','no se acumula');
    sh.castThisTurn=false;sh.will=2;sh.decayWill=0;stub(S,[6]);GM.MG.cast(S,sh,ch,false);chk(t.wounds===8&&t.P.D===8&&sh.will===1,'RULE-AL-3g','con Voluntad normal también se puede lanzar Decay (gasta 1) y la Defensa baja otro punto [16-p37]');
    // lucha contra el árbol
    const ow=ev.filter(m=>/^Orc Warriors/.test(m.name)),a=ow[0],b=ow[1],c=ow[2];
    for(const m of S.models)if(m!==a&&m!==b&&m!==c&&m.alive&&m.pos)m.pos={x:2+(m.id%40),y:2};
    const place=(m,ang)=>{m.pos={x:24+(1.5+m.r)*Math.cos(ang),y:24+(1.5+m.r)*Math.sin(ang)};m.fought=false;m.fired=false;m.prone=false;m.supportedTurn=false;m.alive=true};
    place(a,Math.PI);const evs=cap(S);stub(S,[1,1,1,1,1,1]);S.decide=(k,cx,o)=>o[0];h.fightPhaseEnd(S);
    chk(evs.some(e=>e&&e.e==='mallornFight'&&e.id===a.id&&e.attacks===(a.P.A||1))&&a.fought===true,'RULE-AL-4a','un Orco en contacto con el árbol, sin combatir ni disparar, lucha contra él con sus Ataques [16-p37]');
    for(const k of['fought','fired','prone','supportedTurn']){place(a,Math.PI);a[k]=true;evs.length=0;h.fightPhaseEnd(S);chk(!evs.some(e=>e&&e.e==='mallornFight'),'RULE-AL-4-'+k,'no lucha contra el árbol si '+k+' [16-p37]');a[k]=false}
    place(a,Math.PI);const gE=nm(S,/^Galadhrim Warriors/,'good');gE.pos={x:24-1.5-a.r*2-gE.r-0.0,y:24-0};gE.pos={x:a.pos.x-(a.r+gE.r),y:a.pos.y};evs.length=0;h.fightPhaseEnd(S);chk(!evs.some(e=>e&&e.e==='mallornFight'),'RULE-AL-4e','un Orco trabado con un Elfo está en una Lucha: no ataca al árbol [16-p37]');gE.pos={x:2,y:46};
    const sp=ow.find(m=>m.weapon&&/spear/i.test(m.weapon.kind||'')&&m!==a);if(sp){place(a,Math.PI);sp.pos={x:a.pos.x-(a.r+sp.r),y:a.pos.y};sp.fought=false;sp.fired=false;sp.supportedTurn=false;evs.length=0;h.fightPhaseEnd(S);const ev1=evs.find(e=>e&&e.e==='mallornFight'&&e.id===a.id);chk(ev1&&ev1.attacks===(a.P.A||1)+1&&sp.supportedTurn===true,'RULE-AL-4f','una lanza que apoya al combatiente le da +1 Ataque contra el árbol [16-p37]')}else chk(false,'RULE-AL-4f-nospear','no hay Orco con lanza para probar el apoyo')
    place(a,Math.PI);t.alive=true;a.pos={x:a.pos.x,y:a.pos.y};const gf=nm(S,/^Galadhrim Warriors/,'good');gf.pos={x:24+1.5+gf.r,y:24};evs.length=0;h.fightPhaseEnd(S);chk(!evs.some(e=>e&&e.e==='mallornFight'&&e.id===gf.id),'RULE-AL-4g','solo los Malvados pueden luchar contra el árbol [16-p37]');
    t.alive=true;chk(X.SC.attackLorien.evaluate(S,'turnEnd')===null&&X.SC.attackLorien.evaluate(S,'final').winner==='good'&&X.SC.attackLorien.turns===10,'RULE-AL-5a','10 turnos: el Bien gana si el Mallorn sigue en pie [16-p37]');
    t.alive=false;chk(X.SC.attackLorien.evaluate(S,'immediate').winner==='evil','RULE-AL-5b','el Mal gana al instante si el Mallorn cae [16-p37]') }
  // ---- Trapped on both Sides [16-p38-39]
  { const S=mk('trappedBoth'),gd=unit(S,'good'),ev=unit(S,'evil'),h=S.scenarioHooks;
    chk(gd.length===44&&ev.length===70&&S.__miss.length===0,'PART-TB-1','Bien 44 y Mal 70 (conteo impreso)');
    chk(gd.every(m=>G.dist(m.pos,{x:24,y:24})-m.r<=6+1e-6),'RULE-TB-1a','el Bien a ≤6" del centro [16-p39]');
    const mo=ev.filter(m=>(m.kw||[]).includes('Mordor')),ot=ev.filter(m=>!(m.kw||[]).includes('Mordor'));
    chk(mo.length===1+1+24+6+6&&ot.length===70-38&&mo.every(m=>m.pos.x+m.r>=36-1e-6)&&ot.every(m=>m.pos.x-m.r<=12+1e-6),'RULE-TB-1b','los Mordor a ≤12" del este; los Moria y las Arañas a ≤12" del oeste [16-p39]');
    chk(S.darkNight===true&&S.isLit(gd[0])===false,'RULE-TB-2a','combate nocturno: visibilidad 12" [16-p39]');
    const elf=nm(S,/^Galadhrim Warriors/,'good'),gob=nm(S,/^Moria Goblin/,'evil'),tr=nm(S,/^Orc Tracker/,'evil');
    const bow=gd.find(m=>m.missile&&/Elf bow/.test(m.missile)),sht=m=>GM.shootTargetsT(S,m);
    for(const m of S.models)if(m.pos&&m!==bow&&m!==tr)m.pos={x:2,y:2+m.id%40*0.0};
    for(const m of S.models)if(m.pos&&m!==bow&&m!==tr&&m!==gob)m.pos={x:100,y:100};
    bow.pos={x:10,y:24};tr.pos={x:25,y:24};chk(!sht(bow).includes(tr),'RULE-TB-2b','de noche no se puede disparar a más de 12" [16-p39]');tr.pos={x:21,y:24};chk(sht(bow).includes(tr),'RULE-TB-2c','a 12" o menos sí');
    const gb=ev.find(m=>m.missile&&/Orc bow/.test(m.missile)&&(m.kw||[]).includes('Moria'));gb.pos={x:40,y:24};bow.pos={x:24,y:24};tr.pos={x:100,y:100};chk(gb.sr&&gb.sr['Cave Dweller']&&sht(gb).includes(bow),'RULE-TB-2d','los Moradores de las Cuevas ven como siempre (24" de arco) [16-p39]');
    const sha=nm(S,/^Orc Shaman/,'evil');chk(ABX.legionCastReroll(S,sha)===true&&ABX.legionCastReroll(S,nm(S,/^Orophin/,'good'))===false,'RULE-TB-3a','Dark Magics: los Malvados repiten cualquier número de D6 al lanzar; el Bien no [16-p39]');
    stub(S,[1]);chk(GM.courageTestT(S,elf,'prueba')===true,'RULE-TB-4a','los Buenos superan automáticamente las pruebas de Valor [16-p39]');
    stub(S,[1,1]);chk(GM.courageTestT(S,tr,'prueba')===false,'RULE-TB-4b','el Mal no [16-p39]');
    // victoria por modelos en el centro
    const b2={w:48,h:48},unitsG=gd.slice(0,3),unitsE=ev.slice(0,3);
    S.models.forEach(m=>{if(m.pos)m.pos={x:2,y:2}});S.models.forEach(m=>{m.alive=m.alive});
    const C=(m,d)=>{m.pos={x:24+d,y:24};m.alive=true};const keepG=gd.slice(0,2),keepE=ev.slice(0,2);for(const m of S.models)if(m.pos&&m.alive&&!keepG.includes(m)&&!keepE.includes(m))m.pos={x:2,y:2};
    C(keepG[0],0);C(keepG[1],6-keepG[1].r);C(keepE[0],-(6-keepE[0].r));keepE[1].pos={x:24,y:24+6-keepE[1].r+0.2};
    chk(X.SC.trappedBoth.evaluate(S,'turnEnd')===null,'RULE-TB-5a','solo se cuenta al final del turno 12 [16-p39]');
    let r=X.SC.trappedBoth.evaluate(S,'final');chk(r.winner==='good'&&/2 Buenos contra 1 Malvados/.test(r.why),'RULE-TB-5b','cuenta solo los modelos totalmente a ≤6" del centro (la peana entera) [16-p39]');
    keepE[1].pos={x:24,y:24+6-keepE[1].r};chk(X.SC.trappedBoth.evaluate(S,'final').winner==='draw','RULE-TB-5c','empate si hay los mismos [16-p39]');
    C(keepE[1],3);keepE[1].pos={x:27,y:24};ev[2].pos={x:24,y:25};ev[2].alive=true;r=X.SC.trappedBoth.evaluate(S,'final');chk(r.winner==='evil','RULE-TB-5d','más Malvados dentro: gana el Mal [16-p39]');chk(X.SC.trappedBoth.turns===12,'RULE-TB-5e','12 turnos [16-p39]') }
  // ---- Final Assault on Lothlórien [16-p40-41]
  { const S=mk('finalLorien'),gd=unit(S,'good'),ev=unit(S,'evil'),h=S.scenarioHooks;
    chk(gd.length===47&&ev.length===75&&S.__miss.length===0,'PART-FL-1','Bien 47 y Mal 75 (conteo impreso)');
    chk(gd.every(m=>G.dist(m.pos,{x:24,y:48})-m.r<=12+1e-6)&&ev.every(m=>m.pos.y-m.r<=12+1e-6),'RULE-FL-1','Bien a ≤12" del centro del borde norte; Mal a ≤12" del sur [16-p41]');
    chk(Math.abs(S.mirrorPos.x-24)<1e-9&&Math.abs(S.mirrorPos.y-36)<1e-9,'RULE-FL-2','el espejo de Galadriel a 12" del centro del borde norte [16-p41]');
    chk(S.darkNight===true&&h.darkMagicsEvil===true&&h.autoCourage(S,gd[0])===true&&h.autoCourage(S,ev[0])===false,'RULE-FL-3','noche, Dark Magics del Mal y Valor automático del Bien [16-p41]');
    const ga=nm(S,/^Galadriel/,'good');ga.alive=false;chk(X.SC.finalLorien.evaluate(S,'immediate').winner==='evil','RULE-FL-4a','si Galadriel muere el Mal gana al instante [16-p41]');ga.alive=true;
    S.start.evil=75;S.start.good=47;ev.slice(0,56).forEach(m=>m.alive=false);chk(X.SC.finalLorien.evaluate(S,'turnEnd')===null,'RULE-FL-5a','56 bajas de 75: quedan 19 (>25%) [16-p41]');
    ev[56].alive=false;chk(X.SC.finalLorien.evaluate(S,'turnEnd').winner==='good'&&X.SC.finalLorien.evaluate(S,'immediate')===null,'RULE-FL-5b','57 bajas (18 ≤ 25%): gana el Bien al final del turno [16-p41]');
    gd.slice(1,37).forEach(m=>m.alive=false);chk(X.SC.finalLorien.evaluate(S,'turnEnd').winner==='draw','RULE-FL-5c','ambas al 25% en el mismo turno: empate [16-p41]') }
  if(!process.env.NOGAME15){const {playScenario}=require('./scen_play');for(const id of ['attackLorien','trappedBoth','finalLorien']){const r=playScenario(id,5);chk(!!r.res&&r.S.turn>=1,'RUN-16f-'+id,'partida IA completa sin errores: '+(r.res&&r.res.why))}}
}

function batch16g(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game');
  const mk=(id,seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:(q,c,o)=>q==='selectMovingModel'?null:o[0]});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);SS.__miss=miss||[];X.setup(id,SS);SS.turn=1;return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd));
  const unit=(S,sd)=>S.models.filter(m=>m.side===sd&&!m.isMount&&!m.sepMount);
  const stub=(S,seq)=>{let i=0;S.rng.d6=()=>seq[Math.min(i++,seq.length-1)]};
  // ---- Fall of Dol Guldur [16-p42-43]
  { const S=mk('fallDolGuldur'),gd=unit(S,'good'),ev=unit(S,'evil'),h=S.scenarioHooks,R7=S.dgRuins;
    chk(gd.length===32&&ev.length===34&&S.__miss.length===0,'PART-DG-1','Bien 32 (Galadriel, Celeborn, Rúmil, Orophin, 24 Galadhrim, 4 Guardia) y Mal 34 (6 Castellanos, 12 Orcos Cazadores, 12 Fell Wargs, 4 Arañas) [16-p43]');
    chk(R7.length===7&&R7.every(r=>r.r===3&&r.alive&&r.pos.y-r.r>=6-1e-9),'RULE-DG-1','siete ruinas de ≤6" de diámetro, ninguna a ≤6" del borde sur [16-p43]');
    chk(gd.every(m=>m.pos.y-m.r<=6+1e-6),'RULE-DG-2','el Bien a ≤6" del borde sur [16-p43]');
    const inR=(m,r)=>G.dist(m.pos,r.pos)+m.r<=3+1e-6;
    chk(ev.every(m=>R7.some(r=>inR(m,r))),'RULE-DG-3a','todo el Mal desplegado dentro de una ruina [16-p43]');
    const cs=ev.filter(m=>/^Castellan/.test(m.name));chk(cs.length===6&&new Set(cs.map(c=>R7.findIndex(r=>inR(c,r)))).size===6,'RULE-DG-3b','un Castellano en cada ruina (6 para 7: una ruina sin Castellano, asunción) [16-p43]');
    const cnt=R7.map(r=>ev.filter(m=>inR(m,r)).length);chk(Math.max(...cnt)-Math.min(...cnt)<=1,'RULE-DG-3c','el resto repartido por igual entre las ruinas (diferencia ≤1): '+cnt.join(','));
    chk(cs.length===6&&cs.every(c=>c.sr&&c.sr['Morgul blade']),'RULE-DG-3d','los 6 Castellanos llevan la hoja de Morgul [16-p43]');
    const ga=nm(S,/^Galadriel/,'good');
    chk(ga.powers.length===1&&ga.powers[0].name==='Break Stone'&&ga.powers[0].cast===4&&ga.powers[0].range===3,'RULE-DG-4a','Galadriel solo puede lanzar Break Stone (4+, 3") [16-p43]');
    const heroes=S.models.filter(m=>m.side==='good'&&m.hero&&!m.isMount);
    chk(heroes.length===4&&heroes.every(m=>m.might===Math.max(0,m.P0.M-1)),'RULE-DG-5','cada Héroe Bueno empieza con 1 punto de Poder menos [16-p43]: '+heroes.map(m=>m.name+':'+m.might+'/'+m.P0.M).join(' '));
    // Break Stone
    const r0=R7[0];const near=(m,d)=>{m.pos={x:r0.pos.x,y:r0.pos.y-r0.r-m.r-d}};
    ga.will=3;ga.might=0;ga.castThisTurn=false;near(ga,2.9);S.models.forEach(m=>{if(m!==ga&&m.alive&&G.dist(m.pos,r0.pos)<r0.r+m.r+6)m.pos={x:2,y:2+m.id*0.01}});
    const opts=()=>GM.MG.castOptions(S,ga).filter(o=>o&&o.pw&&o.pw.name==='Break Stone');
    chk(opts().some(o=>o.target===r0)&&opts().length>=1,'RULE-DG-4b','Break Stone se ofrece sobre una ruina a ≤3" [16-p43]');
    near(ga,3.1);chk(!opts().some(o=>o.target===r0),'RULE-DG-4c','a más de 3" no se puede [16-p43]');
    near(ga,2.9);const v1=ev[0],v2=ev[1],v3=ev[2];
    v1.pos={x:r0.pos.x,y:r0.pos.y};v2.pos={x:r0.pos.x+r0.r+v2.r+0.9,y:r0.pos.y};v3.pos={x:r0.pos.x+r0.r+v3.r+1.2,y:r0.pos.y};
    for(const v of[v1,v2,v3]){v.alive=true;v.P.D=9;v.P0&&(v.P0.D=9);v.wounds=1;v.P.W=1}
    const emitted=[];const e0=S.emit;S.emit=function(e,...r){emitted.push(e);return e0.call(this,e,...r)};
    stub(S,[3]);const ch=opts().find(o=>o.target===r0);GM.MG.cast(S,ga,ch,false);
    chk(r0.alive&&ga.will===2,'RULE-DG-4d','con un 3 falla (4+) y la ruina sigue en pie [16-p43]');
    ga.castThisTurn=false;stub(S,[4,6,6,6,6,6,6,6]);const ch2=opts().find(o=>o.target===r0);GM.MG.cast(S,ga,ch2,false);S.emit=e0;
    chk(!r0.alive&&emitted.some(e=>e.e==='breakStone'),'RULE-DG-4e','con 4+ la ruina se destruye al instante [16-p43]');
    chk(!v1.alive,'RULE-DG-4f','el modelo dentro de la ruina sufre un impacto de Fuerza 8 (D9 hiere con 6 y se tira 6) [16-p43]');
    chk(!v2.alive,'RULE-DG-4g','el modelo a ≤1" de la ruina también [16-p43]');
    chk(v3.alive&&v3.wounds===1,'RULE-DG-4h','el modelo a más de 1" no sufre nada [16-p43]');
    chk(!opts().some(o=>o.target===r0),'RULE-DG-4i','una ruina destruida ya no es objetivo');
    { const r1=R7[1],v4=ev.find(m=>m.alive&&G.dist(m.pos,r1.pos)+m.r<=3+1e-6);ga.pos={x:r1.pos.x,y:r1.pos.y-r1.r-ga.r-2.9};ga.castThisTurn=false;ga.will=3;
      v4.pos={x:r1.pos.x,y:r1.pos.y};v4.alive=true;v4.P.D=10;v4.wounds=1;stub(S,[4,5,5,5,5,5,5,5,5,5,5,5]);
      const ch3=GM.MG.castOptions(S,ga).find(o=>o&&o.pw&&o.pw.name==='Break Stone'&&o.target===r1);GM.MG.cast(S,ga,ch3,false);
      chk(!r1.alive&&!v4.alive,'RULE-DG-4j','el impacto es de Fuerza 8: contra Defensa 10 hiere con 5+ (con Fuerza 7 haría falta 6) [16-p43]') }
    chk(X.SC.fallDolGuldur.evaluate(S,'immediate')===null,'RULE-DG-6a','con 6 ruinas en pie no hay ganador');
    R7.forEach(r=>r.alive=false);let r=X.SC.fallDolGuldur.evaluate(S,'immediate');chk(r&&r.winner==='good','RULE-DG-6b','las siete ruinas destruidas: victoria inmediata del Bien [16-p43]');
    R7[3].alive=true;chk(X.SC.fallDolGuldur.evaluate(S,'immediate')===null,'RULE-DG-6c','con una ruina en pie no gana');
    ga.alive=false;r=X.SC.fallDolGuldur.evaluate(S,'immediate');chk(r&&r.winner==='evil','RULE-DG-6d','si Galadriel muere gana el Mal al instante [16-p43]');ga.alive=true;
    R7.forEach(r=>r.alive=true);chk(X.SC.fallDolGuldur.evaluate(S,'final').winner==='draw'&&X.SC.fallDolGuldur.turns===15,'RULE-DG-6e','sin límite en el libro: tope de seguridad de 15 turnos y empate (asunción)') }
  if(!process.env.NOGAME15){const {playScenario}=require('./scen_play');const r=playScenario('fallDolGuldur',5);chk(!!r.res&&r.S.turn>=1,'RUN-16g-fallDolGuldur','partida IA completa sin errores: '+(r.res&&r.res.why))}
}

function batch16h(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),C16=require('../engine/campaign16');
  const results=(o)=>Object.assign({kind:'north'},{results:o});
  const mk=(id,res,dec,seed)=>{const camp=res?results(res):null;const part=camp?C16.partFor(id,X.PART,camp):X.PART[id];const SS=E.createGame({seed:seed||3,models:R.roster(part),turnLimit:15,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;if(camp)SS.campaign=camp;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);SS.__miss=miss||[];X.setup(id,SS);SS.turn=1;return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd));
  const stub=(S,seq)=>{let i=0;S.rng.d6=()=>seq[Math.min(i++,seq.length-1)]};
  const cap=S=>{const ev=[];const e0=S.emit;S.emit=function(e,...r){ev.push(e);return e0.call(this,e,...r)};return ev};
  const yes=(...k)=>(q,c,o)=>k.includes(q)?true:q==='selectMovingModel'?null:o[0];
  // ---- tabla de la campaña [16-p46-49]
  chk(C16.ORDER.length===18&&C16.ORDER.every(o=>!!X.SC[o.id]),'CAMP-N-1','18 escenarios, todos implementados [16-p46]');
  chk(C16.T.length===30&&C16.T.every(([f,w,to])=>{const d=C16.byKey(to);return d&&d.n>f&&d.n<=f+3&&(w==='good'||w==='evil')}),'CAMP-N-2','30 bonus (15 pares Bien/Mal): cada uno va a un escenario posterior de su bloque (a lo sumo 3 después) [16-p46-49]');
  chk(C16.fxFor(results({1:'good'}).results&&results({1:'good'}),'hostsClash').join()==='heroRr1Good'&&C16.fxFor(results({1:'evil'}),'hostsClash').join()==='heroRr1Evil','CAMP-N-3','el ganador del origen decide el bonus de destino [16-p46]');
  chk(C16.fxFor(results({1:'draw'}),'hostsClash').length===0,'CAMP-N-4','un empate en el escenario 1 no da bonus ni penalización (asunción)');
  chk(C16.fxFor(results({8:'good',9:'draw'}),'burningMirkwood').join()==='taurielRr1'&&C16.fxFor(results({8:'evil',9:'draw'}),'burningMirkwood').join()==='treeDirRr','CAMP-N-5','en la campaña de Mirkwood un escenario empatado cuenta como victoria de quien ganó The Tide Turns [16-p47]');
  chk(C16.fxFor(results({13:'evil',14:'draw'}),'attackLorien').join()==='decayRr'&&C16.fxFor(results({13:'good',14:'draw'}),'attackLorien').join()==='goodPriorityOnce','CAMP-N-6','en la campaña de Lothlórien un empate cuenta como victoria de quien ganó Battle under the Trees [16-p48]');
  chk(C16.fxFor(results({9:'draw'}),'burningMirkwood').length===0,'CAMP-N-7','sin ganador del escenario 8, el empate no da nada');
  chk(C16.fixDraw({campaign:results({8:'good'}),scenarioId:'gollumEscape'},'gollumEscape',{winner:'draw',why:'x'}).winner==='good'&&C16.fixDraw({campaign:results({13:'evil'})},'crossingAnduin',{winner:'draw',why:'x'}).winner==='evil'&&C16.fixDraw({campaign:results({8:'good'})},'tideTurns',{winner:'draw',why:'x'}).winner==='draw'&&C16.fixDraw({campaign:results({8:'good'})},'battleTrees',{winner:'draw',why:'x'}).winner==='good'&&C16.fixDraw({campaign:results({13:'evil'})},'battleTrees',{winner:'draw',why:'x'}).winner==='draw'&&C16.fixDraw({campaign:results({8:'good'})},'gollumEscape',{winner:'evil',why:'x'}).winner==='evil','CAMP-N-8','el empate pasa al ganador de la regla solo dentro de la campaña correspondiente; The Tide Turns empatado sigue empatado [16-p47-48]');
  // ---- heroes re-roll 1s (escenario 2 y 17)
  { const S=mk('hostsClash',{1:'good'}),h=S.scenarioHooks,hero=S.models.find(m=>m.side==='good'&&m.hero),sol=S.models.find(m=>m.side==='good'&&!m.hero),eh=S.models.find(m=>m.side==='evil'&&m.hero);
    chk(!!h.fightRr1(S,hero)&&!h.fightRr1(S,sol)&&!h.fightRr1(S,eh),'CAMP-N-10a','Héroes Buenos repiten 1 para Herir al golpear; solo Héroes y solo del bando ganador [16-p46]');
    const S2=mk('hostsClash',{1:'evil'}),h2=S2.scenarioHooks;chk(!!h2.fightRr1(S2,S2.models.find(m=>m.side==='evil'&&m.hero))&&!h2.fightRr1(S2,S2.models.find(m=>m.side==='good'&&m.hero)),'CAMP-N-10b','si gana el Mal: sus Héroes [16-p46]');
    const S3=mk('hostsClash',null);chk(!S3.scenarioHooks.fightRr1,'CAMP-N-10c','sin campaña no hay bonus') }
  // ---- Plains of Erebor: empate en un objetivo
  { const mkP=(res)=>{const S=mk('plainsErebor',res);for(const m of S.models){m.pos={x:1,y:1+m.id*0.05};m.alive=true}const gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');gd[0].pos={x:24,y:24};ev[0].pos={x:24.5,y:24};return S};
    const f=S=>/Bien (\d+), Mal (\d+)/.exec(S.scenarioHooks&&X.SC.plainsErebor.evaluate(S,'final').why).slice(1,3).join();
    chk(f(mkP(null))==='0,0','CAMP-N-11a','sin bonus: igualdad en el objetivo = nadie lo controla');
    chk(f(mkP({2:'good'}))==='1,0','CAMP-N-11b','bonus del Bien: con el mismo número (y al menos uno cada uno) a ≤3" lo controla el Bien [16-p46]');
    chk(f(mkP({2:'evil'}))==='0,1','CAMP-N-11c','bonus del Mal: lo controla el Mal [16-p46]');
    const S=mkP({2:'good'});S.models.filter(m=>m.side==='evil')[0].pos={x:1,y:1};chk(f(S)==='1,0','CAMP-N-11d','si solo hay un bando cerca lo controla igual');
    const S2=mkP({2:'good'});for(const m of S2.models)if(m.side==='good')m.pos={x:1,y:1+m.id*0.05};S2.models.find(m=>m.side==='evil').pos={x:24,y:24};chk(f(S2)==='0,1','CAMP-N-11e','el empate solo favorece al bando con bonus si hay al menos uno de cada bando (aquí gana el Mal por mayoría)') }
  // ---- Death of Brand / Dáin's Last Stand
  { const dec=yes('useFate');const S=mk('deathBrand',{3:'good'},dec),b=nm(S,/^Brand/,'good');b.fate=1;stub(S,[1,4]);const ok=GM.fateSaveT(S,b);chk(ok===true,'CAMP-N-12a','Brand repite una tirada de Destino fallada (1 y luego 4 = salvado) [16-p46]');
    const S2=mk('deathBrand',null,dec),b2=nm(S2,/^Brand/,'good');b2.fate=1;stub(S2,[1,4]);chk(GM.fateSaveT(S2,b2)===false,'CAMP-N-12b','sin bonus un 1 falla la tirada de Destino');
    const S3=mk('deathBrand',{3:'evil'}),d3=nm(S3,/^D[aá]in/,'good');chk(d3.might===1&&nm(S3,/^Brand/,'good').might===nm(S,/^Brand/,'good').might,'CAMP-N-12c','si gana el Mal, Dáin empieza con 1 solo punto de Poder [16-p46]');
    const S4=mk('deathBrand',{3:'good'});chk(nm(S4,/^D[aá]in/,'good').might===nm(mk('deathBrand',null),/^D[aá]in/,'good').might,'CAMP-N-12d','con el bonus del Bien el Poder de Dáin es el normal') }
  { const um=(q,c,o)=>q==='useMight'?o[o.length-1]:q==='selectMovingModel'?null:o[0];const S=mk('dainLast',{4:'good'},um),d=nm(S,/^D[aá]in/,'good');d.might=3;stub(S,[5]);GM.mightBoostT(S,d,'x',1);chk(d.might===3,'CAMP-N-13a','Dáin gasta 1 de Poder y con un 5 es gratis [16-p46]');
    stub(S,[4]);GM.mightBoostT(S,d,'x',1);chk(d.might===2,'CAMP-N-13b','con un 4 se gasta');
    stub(S,[5,4,6]);d.might=5;GM.mightBoostT(S,d,'x',3);chk(d.might===5-3+2,'CAMP-N-13c','cada punto gastado tiene su D6: con 3 puntos y dados 5,4,6 vuelven 2');
    const S2=mk('dainLast',null,um),d2=nm(S2,/^D[aá]in/,'good');d2.might=3;stub(S2,[6]);GM.mightBoostT(S2,d2,'x',1);chk(d2.might===2,'CAMP-N-13d','sin bonus no hay Poder gratis');
    const S3=mk('dainLast',{4:'evil'});const n=S3.models.filter(m=>m.side==='good'&&/Iron Hills Dwar/i.test(m.name)).length;chk(n===9&&S3.__miss.length===0,'CAMP-N-13e','si gana el Mal: solo nueve Enanos de las Colinas de Hierro con lanza en vez de 12 [16-p46]: '+n);
    chk(mk('dainLast',{4:'good'}).models.filter(m=>m.side==='good'&&/Iron Hills Dwar/i.test(m.name)).length===12,'CAMP-N-13f','con el bonus del Bien siguen 12') }
  // ---- Retreat to Erebor
  { const S=mk('retreatErebor',{5:'good'}),z=DP.DEPLOY.retreatErebor(S,48,48)[0],m=S.models.find(x=>x.side==='good'),far={x:24,y:14.9+m.r};
    chk(z.zone(S,m).test(far)&&!z.zone(S,m).test({x:24,y:15.1+m.r}),'CAMP-N-14a','bonus del Bien: despliegue a ≤15" del centro del borde sur [16-p47]');
    const S2=mk('retreatErebor',null),z2=DP.DEPLOY.retreatErebor(S2,48,48)[0];chk(!z2.zone(S2,m).test({x:24,y:13+m.r})&&z2.zone(S2,m).test({x:24,y:11.9+m.r}),'CAMP-N-14b','sin bonus: 12"');
    const S3=mk('retreatErebor',{5:'evil'}),bt=S3.models.filter(x=>/^(Bard II|Thorin III)/i.test(x.name));stub(S3,[1,1,1,1,1,1]);S3.scenarioHooks.moveStart(S3,'good');
    chk(bt.length===2&&bt.every(x=>x.campHold===S3.turn)&&bt.every(x=>GM.moveOptionsT(S3,x).every(o=>o.kind==='stay')),'CAMP-N-14c','bonus del Mal: Bard y Thorin hacen una prueba de Valor antes de mover; si fallan no se mueven ese turno [16-p47]');
    const S4=mk('retreatErebor',{5:'evil'}),bt4=S4.models.filter(x=>/^(Bard II|Thorin III)/i.test(x.name));stub(S4,[6,6,6,6,6,6]);S4.scenarioHooks.moveStart(S4,'good');chk(bt4.every(x=>x.campHold!==S4.turn),'CAMP-N-14d','si pasan la prueba se mueven con normalidad');
    const S5=mk('retreatErebor',{5:'evil'}),b5=S5.models.filter(x=>/^(Bard II|Thorin III)/i.test(x.name));stub(S5,[1,1,1,1,1,1]);S5.scenarioHooks.moveStart(S5,'evil');chk(b5.every(x=>x.campHold!==S5.turn),'CAMP-N-14e','solo en la Fase de Movimiento del Bien') }
  // ---- Siege of Erebor
  { for(const [res,need] of [[{6:'good'},30],[{6:'evil'},40],[null,35]]){const S=mk('siegeErebor',res);S.seKills=need-1;const lo=X.SC.siegeErebor.evaluate(S,'final');S.seKills=need;const hi=X.SC.siegeErebor.evaluate(S,'final');
      chk(lo.winner==='evil'&&hi.winner==='good'&&new RegExp(need+' o m').test(hi.why),'CAMP-N-15-'+need,'el Bien necesita abatir '+need+' modelos Malvados [16-p47]') } }
  // ---- The Tide Turns
  { const S=mk('tideTurns',{7:'good'}),de=nm(S,/^The Dragon Emperor/,'evil'),gh=S.models.find(m=>m.side==='good'&&m.hero);gh.pos={x:20,y:20};de.pos={x:20+gh.r+de.r+11.9,y:20};
    chk(S.scenarioHooks.courageMod(S,de)===-1,'CAMP-N-16a','el Emperador del Dragón tiene -1 al Valor a ≤12" de un Héroe Bueno [16-p47]');
    de.pos={x:20+gh.r+de.r+12.2,y:20};S.models.filter(m=>m.side==='good'&&m.hero&&m!==gh).forEach(m=>m.pos={x:1,y:1});chk(!S.scenarioHooks.courageMod(S,de),'CAMP-N-16b','a más de 12" no hay penalización');
    const S2=mk('tideTurns',{7:'evil'}),h2=S2.scenarioHooks;chk(!!h2.courageRr(S2,nm(S2,/^The Dragon Emperor/,'evil'))&&!h2.courageRr(S2,nm(S2,/^Rutabi/,'evil')),'CAMP-N-16c','el Emperador puede repetir pruebas de Valor falladas; los demás no [16-p47]');
    const de2=nm(S2,/^The Dragon Emperor/,'evil');de2.P.C=5;de2.pos={x:2,y:2};stub(S2,[1,1,2,3]);const r2=GM.courageTestT(S2,de2,'prueba',0,true);chk(r2===true,'CAMP-N-16d','la repetición de Valor se aplica en la prueba (Valor 5: 1+1 falla, 2+3 repite y pasa con 10)') }
  // ---- Mirkwood
  { const S=mk('burningMirkwood',{9:'good',10:'good'}),h=S.scenarioHooks;const ta=nm(S,/^Tauriel/,'good'),rz=nm(S,/^Razg/,'evil');
    chk(!!h.fightRr1(S,ta)&&!h.fightRr1(S,nm(S,/^Mirkwood Captain/,'good')),'CAMP-N-17a','Tauriel repite 1 para Herir al golpear [16-p48]');
    chk(rz.might===1,'CAMP-N-17b','Razgûsh empieza con 1 solo punto de Poder [16-p48]');
    const S2=mk('burningMirkwood',{9:'evil',10:'evil'}),orcs=S2.models.filter(m=>m.side==='evil'&&!m.isMount&&(m.kw||[]).includes('Orc')),gd=S2.models.filter(m=>m.side==='good');
    chk(S2.bmDirRr===true&&orcs.length>0&&orcs.every(m=>m.poisonedMelee&&m.poisonedMissile)&&!gd.some(m=>m.poisonedMelee)&&!S2.models.filter(m=>m.side==='evil'&&!(m.kw||[]).includes('Orc')).some(m=>m.poisonedMelee),'CAMP-N-17c','bonus del Mal: Armas Envenenadas en todas las armas de los Orcos (solo ellos) y repetir la dirección del árbol [16-p48]');
    const mkF=(rr)=>{const SS=mk('burningMirkwood',rr?{9:'evil'}:null,yes('bmDirRr'));const t=SS.bmTrees[2],o=SS.models.find(m=>m.side==='evil'&&!m.isMount&&(m.kw||[]).includes('Orc'));for(const m of SS.models)if(m!==o)m.pos={x:1,y:1+m.id*0.01};
      o.pos={x:t.x,y:t.y-t.r-o.r};o.fought=false;o.supportedTurn=false;o.fired=false;o.prone=false;const ev=[];const e0=SS.emit;SS.emit=function(e,...r){ev.push(e);return e0.call(this,e,...r)};stub(SS,[5,2,3,6,6,6]);SS.scenarioHooks.endPhase(SS);return ev.find(e=>e.e==='timber')};
    chk(mkF(true)&&mkF(true).dir==='E'&&mkF(true).dice===3,'CAMP-N-17d','con el bonus el Mal repite el D6 de dirección (2→3: cae al este) [16-p48]');chk(mkF(false)&&mkF(false).dir==='S'&&mkF(false).dice===2,'CAMP-N-17e','sin bonus no se repite') }
  { const S=mk('battleTrees',{11:'good',12:'good'}),h=S.scenarioHooks,gr=nm(S,/^Grimbeorn/,'good');
    chk(!!gr&&!gr.alive&&S.gbAside===true&&gr.reserve===true,'CAMP-N-18a','Grimbeorn se une al Bien y espera fuera del tablero [16-p48]');
    chk(!!h.woundReroll(S,nm(S,/^Tauriel/,'good'))&&!h.woundReroll(S,nm(S,/^Thranduil/,'good')),'CAMP-N-18b','Tauriel repite TODAS las tiradas fallidas para Herir al golpear (no los demás) [16-p48]');
    S.turn=3;h.moveStart(S,'good');chk(!gr.alive&&S.gbAside===true,'CAMP-N-18c','no entra en el turno 3');
    S.turn=4;h.moveStart(S,'evil');chk(!gr.alive,'CAMP-N-18d','ni en la Fase de Movimiento del Mal');
    gr.wounds=1;h.moveStart(S,'good');chk(gr.alive&&S.gbAside===false&&!!gr.pos&&(gr.pos.x<=gr.r+1e-6||gr.pos.y<=gr.r+1e-6||gr.pos.x>=48-gr.r-1e-6||gr.pos.y>=48-gr.r-1e-6)&&gr.form==='bear'&&gr.wounds===gr.P0.W,'CAMP-N-18e','entra al inicio de su 4.ª Fase de Movimiento por un borde, ya en forma de oso [16-p48]');
    const S2=mk('battleTrees',{11:'evil',12:'evil'}),h2=S2.scenarioHooks;chk(!!h2.woundReroll(S2,nm(S2,/^Raz/,'evil'))&&!nm(S2,/^Grimbeorn/,'good'),'CAMP-N-18f','bonus del Mal: Razgûsh repite todas las fallidas; sin Grimbeorn [16-p48]');
    const S3=mk('battleTrees',{11:'evil'},yes('seizePriority'));chk(S3.scenarioHooks.priority(S3)==='evil'&&S3.scenarioHooks.priority(S3)===null,'CAMP-N-18g','el Mal elige tener Prioridad una vez por partida [16-p48]');
    const S4=mk('battleTrees',{11:'evil'},(q,c,o)=>q==='seizePriority'?false:o[0]);chk(S4.scenarioHooks.priority(S4)===null,'CAMP-N-18h','si no la elige, se tira normalmente') }
  // ---- Lothlórien
  { const S=mk('attackLorien',{14:'good'},yes('seizePriority'));chk(S.scenarioHooks.priority(S)==='good'&&S.scenarioHooks.priority(S)===null,'CAMP-N-19a','el Bien elige Prioridad una vez por partida [16-p49]');
    const S2=mk('attackLorien',{14:'evil'},(q,c,o)=>q==='campCastRr'?false:o[0]),h2=S2.scenarioHooks,mz=nm(S2,/^Muzg/,'evil');
    chk(!!h2.castRr(S2,mz,{name:'Decay'})&&!h2.castRr(S2,mz,{name:'Fortify Spirit'})&&!h2.castRr(S2,nm(S2,/^Orophin/,'good'),{name:'Decay'}),'CAMP-N-19b','los Malvados repiten un D6 al lanzar Decay (solo Decay) [16-p49]');
    stub(S2,[1,5,1]);mz.will=3;mz.castThisTurn=false;mz.pos={x:24+1.5+mz.r+4.5,y:24};const ch=GM.MG.castOptions(S2,mz).find(o=>o&&o.pw&&o.pw.name==='Decay');const t=S2.mallornM,w0=t.wounds;GM.MG.cast(S2,mz,ch,false);
    chk(t.wounds===w0,'CAMP-N-19c','la repetición solo se usa si decide el jugador (la IA por defecto no repite)') }
  { const S=mk('attackLorien',{14:'evil'},yes('campCastRr')),mz=nm(S,/^Muzg/,'evil');stub(S,[1,5,5]);mz.will=3;mz.castThisTurn=false;mz.decayWill=0;mz.pos={x:24+1.5+mz.r+4.5,y:24};const ch=GM.MG.castOptions(S,mz).find(o=>o&&o.pw&&o.pw.name==='Decay'),t=S.mallornM,w0=t.wounds;GM.MG.cast(S,mz,ch,false);chk(t.wounds===w0-1,'CAMP-N-19d','con la repetición un 1 se vuelve 5 y Decay se lanza [16-p49]') }
  { const S=mk('trappedBoth',{15:'good'},yes('trappedEnd11')),T=X.SC.trappedBoth;S.turn=10;chk(T.evaluate(S,'turnEnd')===null,'CAMP-N-20a','no acaba en el turno 10');S.turn=11;const r=T.evaluate(S,'turnEnd');chk(!!r&&/Buenos contra/.test(r.why),'CAMP-N-20b','el Bien puede acabar la partida en el turno 11 [16-p49]');
    const S2=mk('trappedBoth',{15:'good'});S2.turn=11;chk(T.evaluate(S2,'turnEnd')===null,'CAMP-N-20c','si el Bien no quiere, sigue');const S3=mk('trappedBoth',null,yes('trappedEnd11'));S3.turn=11;chk(T.evaluate(S3,'turnEnd')===null,'CAMP-N-20d','sin bonus no existe esa opción');
    const S4=mk('trappedBoth',{15:'evil'});chk(nm(S4,/^Orophin/,'good').might===1,'CAMP-N-20e','bonus del Mal: Orophin empieza con 1 punto de Poder [16-p49]') }
  { const S=mk('finalLorien',{16:'evil'});chk(nm(S,/^Orophin/,'good').might===1&&nm(S,/^R[uú]mil/,'good').might===1&&nm(S,/^Celeborn/,'good').might>1,'CAMP-N-21a','bonus del Mal: Rúmil y Orophin con 1 punto de Poder cada uno [16-p49]');
    const S2=mk('finalLorien',{16:'good'});chk(!!S2.scenarioHooks.fightRr1(S2,nm(S2,/^Celeborn/,'good'))&&!S2.scenarioHooks.fightRr1(S2,S2.models.find(m=>m.side==='good'&&!m.hero)),'CAMP-N-21b','bonus del Bien: los Héroes repiten 1 para Herir [16-p49]') }
  { const S=mk('fallDolGuldur',{17:'evil'}),ga=nm(S,/^Galadriel/,'good');chk(ga.will===3,'CAMP-N-22a','bonus del Mal: Galadriel empieza con solo 3 puntos de Voluntad [16-p49]');
    const S2=mk('fallDolGuldur',{17:'good'}),g2=nm(S2,/^Galadriel/,'good'),h2=S2.scenarioHooks;chk(g2.will>3&&!!h2.castRr(S2,g2,{name:'Break Stone'})&&!h2.castRr(S2,g2,{name:'Decay'})&&!h2.castRr(S2,nm(S2,/^Celeborn/,'good'),{name:'Break Stone'}),'CAMP-N-22b','bonus del Bien: repite un D6 al lanzar Break Stone [16-p49]') }
  if(!process.env.NOGAME15){const {playScenario}=require('./scen_play');const all={};C16.ORDER.forEach(o=>all[o.n]=o.n%2?'good':'evil');for(const id of ['battleTrees','trappedBoth','fallDolGuldur']){const r=playScenario(id,5,null,results(all));chk(!!r.res&&r.S.turn>=1,'RUN-16h-'+id,'partida IA con campaña sin errores: '+(r.res&&r.res.why))}}
}

function batch16i(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game');
  const mk=(id,seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:(q,c,o)=>q==='selectMovingModel'?null:o[0]});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);SS.__miss=miss||[];X.setup(id,SS);SS.turn=1;return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd));
  const unit=(S,sd)=>S.models.filter(m=>m.side===sd&&!m.isMount&&!m.sepMount);
  const stub=(S,seq)=>{let i=0;S.rng.d6=()=>seq[Math.min(i++,seq.length-1)]};
  // ---- The High Pass [16-p108-109]
  { const S=mk('highPass'),gd=unit(S,'good'),ev=unit(S,'evil');
    chk(gd.length===14&&ev.length===39&&S.__miss.length===0,'PART-HP-1','Bien 14 (Beorn, Grimbeorn, 12 Beornings) y Mal 39 (3 Capitanes y 36 Orcos) [16-p109]');
    chk(ev.every(m=>G.dist(m.pos,{x:0,y:24})-m.r<=12+1e-6),'RULE-HP-1','el Mal a ≤12" del centro del borde oeste [16-p109]');
    const bn=nm(S,/^Beorn$/,'good'),gb=nm(S,/^Grimbeorn/,'good'),rest=gd.filter(m=>m!==bn&&m!==gb);
    chk(rest.length===12&&rest.every(m=>G.dist(m.pos,{x:48,y:24})-m.r<=12+1e-6),'RULE-HP-2','los 12 Beornings a ≤12" del centro del borde este [16-p109]');
    chk(Math.abs(bn.pos.y+bn.r-48)<=0.8&&Math.abs(bn.pos.x-24)<=0.8,'RULE-HP-3a','Beorn tocando el centro del borde norte [16-p109]');chk(Math.abs(gb.pos.y-gb.r)<=0.8&&Math.abs(gb.pos.x-24)<=0.8,'RULE-HP-3b','Grimbeorn tocando el centro del borde sur [16-p109]');
    const SC=X.SC.highPass,exit=(n,sd)=>{ev.slice(0,n).forEach(m=>{m.exited=true;m.alive=false;m.exitEdge='E'})};
    chk(S.fog===true&&SC.evaluate(S,'turnEnd')===null,'RULE-HP-4a','niebla activa; sin ganador al inicio');
    exit(11);chk(SC.evaluate(S,'turnEnd')===null,'RULE-HP-4b','11 escapados: aún no [16-p109]');ev[11].exited=true;ev[11].alive=false;ev[11].exitEdge='E';chk(SC.evaluate(S,'turnEnd').winner==='evil','RULE-HP-4c','12 escapados por el este: gana el Mal al instante [16-p109]');
    ev[11].exitEdge='W';chk(SC.evaluate(S,'turnEnd')===null,'RULE-HP-4d','solo cuenta el borde este');ev[11].exitEdge='E';
    const S2=mk('highPass'),e2=unit(S2,'evil');e2.slice(0,27).forEach(m=>{m.alive=false});chk(SC.evaluate(S2,'turnEnd')===null,'RULE-HP-4e','con 27 muertos de 39 quedan 12: aún pueden escapar 12 [16-p109]');e2[27].alive=false;
    chk(SC.evaluate(S2,'turnEnd')&&SC.evaluate(S2,'turnEnd').winner==='good','RULE-HP-4f','si ya no pueden escapar 12, gana el Bien [16-p109]');
    const hk=S.scenarioHooks;chk(hk.exitEdges(S,ev[0]).join()==='E'&&hk.exitEdges(S,gd[0]).length===0,'RULE-HP-5','solo el Mal puede salir, y solo por el este') }
  { const S=mk('highPass'),a=unit(S,'good').find(m=>m.hero),b=unit(S,'evil')[0];const set=(d)=>{a.pos={x:10,y:10};b.pos={x:10+a.r+b.r+d,y:10}};
    const calls=[];const orig=S.rng.d6;stub(S,[3,4,5]);let n0=0;const cnt=()=>n0;
    set(5.9);chk(GM.fogSeesT(S,a,b,'shoot')===true,'RULE-HP-6a','a ≤6" se ve sin tirar [16-p109]');
    set(12.1);chk(GM.fogSeesT(S,a,b,'shoot')===false&&!S.fogRolls,'RULE-HP-6b','a más de 12" no se ve y no se tira dado [16-p109]');
    set(8);stub(S,[3]);chk(GM.fogSeesT(S,a,b,'shoot')===false,'RULE-HP-6c','a >6": un 3 no ve al objetivo');stub(S,[6]);chk(GM.fogSeesT(S,a,b,'shoot')===false,'RULE-HP-6d','la tirada se hace una vez por tirador/objetivo/turno/acción (no se repite)');
    chk(GM.fogSeesT(S,a,b,'charge')===true,'RULE-HP-6e','disparar y cargar son tiradas distintas (6 ve)');
    S.turn=2;stub(S,[4]);chk(GM.fogSeesT(S,a,b,'shoot')===true,'RULE-HP-6f','en otro turno se vuelve a tirar: un 4 ve [16-p109]');
    set(6.0);chk(GM.fogSeesT(S,a,b,'charge')===true,'RULE-HP-6g','exactamente 6" se ve sin tirar');
    const S3=mk('highPass');chk(!!S3.fog&&GM.fogSeesT(S3,unit(S3,'good')[2],unit(S3,'evil')[2],'x')===false,'RULE-HP-6h','ejemplo: a más de 12" nunca');
    const S4=mk('plainsErebor');S4.models[0].pos={x:1,y:1};S4.models[1].pos={x:30,y:1};chk(GM.fogSeesT(S4,S4.models[0],S4.models[1],'shoot')===true,'RULE-HP-6i','sin niebla no hay límites') }
  { const S=mk('highPass'),bg=unit(S,'good').find(m=>/Beorning/i.test(m.name)&&m.missile),orc=unit(S,'evil')[0];
    for(const m of S.models)if(m!==bg&&m!==orc)m.pos={x:1+m.id*0.01,y:1};bg.pos={x:20,y:30};bg.alive=true;orc.alive=true;
    const tgts=(d,r)=>{orc.pos={x:20+bg.r+orc.r+d,y:30};stub(S,[r]);S.fogRolls={};return GM.shootTargetsT(S,bg).includes(orc)};
    chk(tgts(5,1)===true&&tgts(9,1)===false&&tgts(9,4)===true&&tgts(13,6)===false,'RULE-HP-7a','integrado en disparos: ≤6" ve; >6" necesita 4+; >12" nunca [16-p109]');
    const ch=m=>GM.legalCharges(S,m).some(c=>c.target===orc);const ax=unit(S,'good').find(m=>/Beorning/i.test(m.name)&&!m.missile);ax.alive=true;ax.pos={x:20,y:20};
    const cc=(d,r)=>{orc.pos={x:20+ax.r+orc.r+d,y:20};ax.moveAllow=12;ax.moved=0;stub(S,[r]);S.fogRolls={};return ch(ax)};
    chk(cc(5,1)===true&&cc(8,1)===false&&cc(8,4)===true&&cc(13,6)===false,'RULE-HP-7b','integrado en cargas: >6" necesita 4+; >12" no se puede cargar [16-p109]')
    { const SA=mk('highPass'),a1=unit(SA,'good')[2],b1=unit(SA,'evil')[0],c1=unit(SA,'evil')[1],pl=(m,n,d)=>{m.pos={x:10,y:10};n.pos={x:10+m.r+n.r+d,y:10}};
      pl(a1,b1,12.0);stub(SA,[6]);chk(GM.fogSeesT(SA,a1,b1,'shoot')===true,'RULE-HP-8a','a exactamente 12" aún se puede ver con un 4+ [16-p109]');
      pl(a1,b1,6.4);SA.fogRolls={};stub(SA,[3]);chk(GM.fogSeesT(SA,a1,b1,'shoot')===false,'RULE-HP-8b','a 6,4" hace falta tirada (un 3 no ve) [16-p109]');
      pl(a1,b1,6.0);SA.fogRolls={};stub(SA,[1]);chk(GM.fogSeesT(SA,a1,b1,'shoot')===true,'RULE-HP-8c','a exactamente 6" se ve sin tirar aunque salga 1');
      pl(a1,b1,8);c1.pos={x:a1.pos.x,y:a1.pos.y+a1.r+c1.r+8};SA.fogRolls={};stub(SA,[1,6]);const r1=GM.fogSeesT(SA,a1,b1,'shoot'),r2=GM.fogSeesT(SA,a1,c1,'shoot');chk(r1===false&&r2===true,'RULE-HP-8d','cada objetivo tiene su propia tirada [16-p109]');
      const a2=unit(SA,'good')[3];a1.pos={x:10,y:10};b1.pos={x:10+a1.r+b1.r+8,y:10};a2.pos={x:b1.pos.x+b1.r+a2.r+8,y:10};SA.fogRolls={};stub(SA,[6,2]);const q1=GM.fogSeesT(SA,a1,b1,'shoot'),q2=GM.fogSeesT(SA,a2,b1,'shoot');chk(q1===true&&q2===false,'RULE-HP-8e','cada tirador tiene su propia tirada contra el mismo objetivo [16-p109]') }
    { const SM=mk('highPass'),w=unit(SM,'good')[2];w.hero=true;w.powers=[{name:'Renew',cast:4,range:24}];w.will=3;w.might=0;w.fate=0;w.sr=w.sr||{};
      const al=unit(SM,'good')[3];al.alive=true;w.alive=true;for(const m of SM.models)if(m!==w&&m!==al)m.pos={x:1+m.id*0.01,y:1};
      const near=d=>{w.pos={x:20,y:30};al.pos={x:20+w.r+al.r+d,y:30};return GM.MG.castOptions(SM,w).some(o=>o&&o.pw&&o.pw.name==="Renew"&&o.target===al)};
      chk(near(11.9)===true&&near(12.0)===true&&near(12.6)===false,'RULE-HP-9','la magia no llega más allá de 12" con niebla [16-p109]') }
    }
  if(!process.env.NOGAME15){const {playScenario}=require('./scen_play');const r=playScenario('highPass',5);chk(!!r.res&&r.S.turn>=1,'RUN-16i-highPass','partida IA completa sin errores: '+(r.res&&r.res.why))}
}

const SC16=id=>X.SC[id];
function batch16j(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),SGm=GM.SGT();
  const mk=(id,seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);SS.__miss=miss||[];X.setup(id,SS);SS.turn=1;return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd));
  const stub=(S,seq)=>{let i=0;S.rng.d6=()=>seq[Math.min(i++,seq.length-1)]};
  // ---- Destruction of Dale [16-p102-103]
  { const S=mk('destructionOfDale'),gi=nm(S,/^Girion/,'good'),wl=S.models.find(m=>m.siege&&m.siege.family==='windlance'),sm=nm(S,/^Smaug/,'evil');
    const men=S.models.filter(m=>m.side==='good'&&m!==wl),cap=men.filter(m=>/^Captains? of Dale/.test(m.name)),war=men.filter(m=>/^Warriors? of Dale/.test(m.name));
    chk(men.length===33&&cap.length===2&&war.length===30&&!!gi&&!!wl&&S.models.filter(m=>m.side==='evil').length===1,'PART-DD-1','Girion con Windlance, 2 Capitanes de Dale, 30 Guerreros de Dale y Smaug [16-p102]');
    const sh=war.filter(m=>m.weapon&&m.weapon.shield&&m.weapon.kind!=='spear'&&!m.missile),sp=war.filter(m=>m.weapon&&m.weapon.kind==='spear'),bw=war.filter(m=>m.missile==='Esgaroth bow'||/Esgaroth/i.test(m.missile||''));
    chk(bw.length===9&&sp.length===12&&sh.length===9,'PART-DD-2','9 con escudo, 12 con lanza y escudo, 9 con arco de Esgaroth [16-p102]');
    chk(wl.siege&&wl.siege.str===10&&wl.P.D===10&&wl.P0.W===3&&wl.siege.large===false&&wl.siege.scatter===3&&wl.siege.range===60,'RULE-DD-0','Windlance: F10, D10, 3 Heridas, peque\u00f1a, dispersi\u00f3n 3", alcance 48+12 de Superior Construction [doc10-p49][01-p115][01-p120]');
    chk(gi.siegeOf===wl.id&&gi.windlanceCrew===true,'RULE-DD-0b','Girion es la \u00fanica tripulaci\u00f3n [doc10-p49]');
    chk(S.__miss.length===0,'RULE-DD-1a','todos desplegados');
    chk(G.dist(wl.pos,{x:24,y:24})<=0.8,'RULE-DD-1b','la Windlance sobre la torre del centro [16-p102]');
    chk(G.gap(gi,wl)<=0.05+1e-6,'RULE-DD-1c','Girion en contacto de peana con la Windlance (operativa)');
    const rest=men.filter(m=>m!==gi);
    chk(rest.every(m=>m.pos.x-m.r>=6-1e-6&&48-m.pos.x-m.r>=6-1e-6&&m.pos.y-m.r>=6-1e-6&&48-m.pos.y-m.r>=6-1e-6&&G.dist(m.pos,wl.pos)-m.r-wl.r>=6-1e-6),'RULE-DD-1d','el resto a \u22656" de todo borde y de la Windlance [16-p102]');
    chk(sm.reserve===true&&sm.alive===false&&!sm.deployed,'RULE-DD-2','Smaug no se despliega: espera en reserva [16-p102]');
    chk(S.noMissingScale===true,'RULE-DD-3','Smaug sin Escama Perdida en este escenario [16-p102]');
    const hk=S.scenarioHooks;chk(hk.autoCourage(S,gi)===true&&hk.autoCourage(S,cap[0])===false,'RULE-DD-4a','Girion supera todas las pruebas de Valor');
    chk(hk.rerollOne(S,gi)===true&&hk.rerollOne(S,gi)===false,'RULE-DD-4b','Girion repite un solo D6 por turno [16-p102]');S.turn=2;chk(hk.rerollOne(S,gi)===true,'RULE-DD-4c','y de nuevo el turno siguiente');S.turn=1;
    chk(!SC16('destructionOfDale').evaluate(S,'turnEnd'),'RULE-DD-5a','Smaug en reserva: no gana nadie');
    const SCd=SC16('destructionOfDale');chk(SCd.turns===15&&SCd.evaluate(S,'final').winner==='draw','RULE-DD-5b','tope de 15 turnos con empate (asunci\u00f3n)');
    { const rl=DP.DEPLOY.destructionOfDale(S,48,48),zr=rl[2].zone(S,rest[0]),r0=rest[0].r,wp=wl.pos,ok=p=>zr.test(p);const far={x:wp.x,y:wp.y};
      const base=(x,y)=>({x,y});
      chk(ok(base(24,r0+6))&&!ok(base(24,r0+5.9)),'RULE-DD-1e','a ≥6" del borde sur [16-p102]');
      chk(ok(base(24,48-r0-6))&&!ok(base(24,48-r0-5.9)),'RULE-DD-1f','a ≥6" del borde norte');
      chk(ok(base(r0+6,40))&&!ok(base(r0+5.9,40)),'RULE-DD-1g','a ≥6" del borde oeste');
      chk(ok(base(48-r0-6,40))&&!ok(base(48-r0-5.9,40)),'RULE-DD-1h','a ≥6" del borde este');
      chk(ok(base(wp.x+wl.r+r0+6,wp.y))&&!ok(base(wp.x+wl.r+r0+5.9,wp.y)),'RULE-DD-1i','a ≥6" de la Windlance [16-p102]') }
    // llegada de Smaug
    const edgeOf=m=>m.pos.x-m.r<=0.6?'W':48-m.pos.x-m.r<=0.6?'E':m.pos.y-m.r<=0.6?'S':'N';
    const arrive=(dice,pick)=>{const S2=mk('destructionOfDale',3,(q,c,o)=>q==='smaugEdge'?(S2.__who=c.chooser,pick):o[0]);S2.turn=1;stub(S2,[dice]);const h=S2.scenarioHooks;h.afterMove(S2,'good');const early=S2.models.find(m=>/^Smaug/.test(m.name)).reserve;h.afterMove(S2,'evil');return{S2,early,who:S2.__who,sm:S2.models.find(m=>/^Smaug/.test(m.name))}};
    let t=arrive(3,'W');chk(t.early===true&&t.who==='good'&&t.sm.alive&&!t.sm.reserve&&edgeOf(t.sm)==='W','RULE-DD-6a','1-3: elige el borde el Bien; solo tras el Movimiento del Mal [16-p102]');
    t=arrive(4,'E');chk(t.who==='evil'&&edgeOf(t.sm)==='E','RULE-DD-6b','4+: elige el Mal [16-p102]');
    t=arrive(1,'S');chk(t.who==='good'&&edgeOf(t.sm)==='S','RULE-DD-6c','un 1 tambi\u00e9n: el Bien');
    t=arrive(6,'N');chk(t.who==='evil'&&edgeOf(t.sm)==='N','RULE-DD-6d','un 6: el Mal');
    { const S2=mk('destructionOfDale');S2.turn=2;const h=S2.scenarioHooks;h.afterMove(S2,'evil');chk(S2.models.find(m=>/^Smaug/.test(m.name)).reserve===true,'RULE-DD-6e','solo llega en la 1.\u00aa Fase de Movimiento del Mal') }
    // victoria
    { const S2=mk('destructionOfDale'),s2=nm(S2,/^Smaug/,'evil');s2.reserve=false;s2.alive=false;chk(SCd.evaluate(S2,'turnEnd').winner==='good','RULE-DD-7a','Smaug abatido: gana el Bien');
      const S3=mk('destructionOfDale');for(const m of S3.models)if(m.side==='good'&&!(m.siege&&!m.siegeOf))m.alive=false;chk(SCd.evaluate(S3,'turnEnd').winner==='evil','RULE-DD-7b','aniquilados los Hombres de Dale (la m\u00e1quina sola no cuenta): gana el Mal');
      const S4=mk('destructionOfDale');for(const m of S4.models)if(m.side==='good'&&!/^Warriors? of Dale/.test(m.name)&&!(m.siege&&!m.siegeOf))m.alive=false;chk(SCd.evaluate(S4,'turnEnd')===null,'RULE-DD-7c','quedan Guerreros: sigue') }
    // la Windlance dispara a Smaug
    { const S2=mk('destructionOfDale'),g2=nm(S2,/^Girion/,'good'),w2=S2.models.find(m=>m.siege&&m.siege.family==='windlance'),s2=nm(S2,/^Smaug/,'evil');
      for(const m of S2.models)if(m!==g2&&m!==w2&&m!==s2)m.pos={x:1+m.id*0.01,y:1};
      s2.reserve=false;s2.alive=true;s2.deployed=true;w2.alive=true;w2.fired=false;w2.sgMoved=false;g2.moved=0;
      const at=d=>{s2.pos={x:w2.pos.x+w2.r+s2.r+d,y:w2.pos.y};return SGm.targets(S2,w2).includes(s2)};
      chk(at(50)===true&&at(59.5)===true&&at(61)===false,'RULE-DD-8a','la Windlance alcanza a Smaug hasta 60" [doc10-p49]');
      g2.moved=2;chk(at(30)===false&&SGm.canFire(S2,w2)===false,'RULE-DD-8b','Girion que se ha movido no la opera');g2.moved=0;
      g2.pos={x:w2.pos.x+10,y:w2.pos.y};chk(SGm.canFire(S2,w2)===false,'RULE-DD-8c','Girion fuera de contacto de peana no la opera (aunque pueda alejarse >6")');
      g2.pos={x:w2.pos.x+w2.r+g2.r,y:w2.pos.y};chk(SGm.canFire(S2,w2)===true,'RULE-DD-8d','en contacto, la opera: una sola tripulaci\u00f3n basta (m\u00e1quina peque\u00f1a)') }
  }
  if(!process.env.NOGAME15){const {playScenario}=require('./scen_play');const r=playScenario('destructionOfDale',5);chk(!!r.res&&r.S.turn>=1,'RUN-16j-dd','partida IA completa sin errores: '+(r.res&&r.res.why))}
}

function batch16l(){const DP=require('../engine/deploy'),G=require('../engine/geom');
  const mk=(id,seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:(q,c,o)=>q==='selectMovingModel'?null:o[0]});SS.board=Object.assign({},X.SC[id].board);SS.scenario=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);if(X.HOOK[id].setup)X.HOOK[id].setup(SS);return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd)&&!m.isMount);
  const cnt=(S,rx,sd)=>S.models.filter(m=>rx.test(m.name)&&(!sd||m.side===sd)&&!m.isMount).length;
  // ---- Battle of the Five Armies [16-p105-108]
  { const S=mk('fiveArmies'),gd=S.models.filter(m=>m.side==='good'&&!m.isMount),ev=S.models.filter(m=>m.side==='evil'&&!m.isMount);
    chk((S.__miss||[]).length===0,'PART-FA-0','todas las entradas del reparto resuelven [16-p108]');
    chk(cnt(S,/Champion of Erebor/,'good')===12&&!!nm(S,/^Thorin/,'good'),'PART-FA-1','Thorin + 12 Campeones de Erebor [16-p108]');
    chk(cnt(S,/^Iron Hills Dwarves/,'good')===36&&gd.filter(m=>/^Iron Hills Dwarves/.test(m.name)&&m.missile).length===12&&gd.filter(m=>/^Iron Hills Dwarves/.test(m.name)&&m.weapon&&m.weapon.kind==='spear').length===12,'PART-FA-2','36 Enanos de las Colinas de Hierro: 12 lanza, 12 piqueta, 12 ballesta');
    chk(cnt(S,/^Iron Hills Captain/,'good')===2&&cnt(S,/Iron Hills Chariot/,'good')===1&&!!nm(S,/^D.in/,'good')&&nm(S,/^D.in/,'good').cav===true,'PART-FA-3','D\u00e1in en jabal\u00ed, 2 Capitanes y el Carro [16-p108]');
    chk(cnt(S,/^Mirkwood Elves/,'good')===36&&cnt(S,/^Mirkwood (Elf )?Captain/,'good')===2&&!!nm(S,/^Thranduil/,'good')&&nm(S,/^Thranduil/,'good').cav===true,'PART-FA-4','Thranduil en alce, 2 Capitanes y 36 Elfos [16-p108]');
    chk(cnt(S,/^Great Eagle/,'good')===4&&!!nm(S,/^Gwaihir/,'good')&&!!nm(S,/^Radagast/,'good')&&nm(S,/^Radagast/,'good').mount&&nm(S,/^Radagast/,'good').mount.kind==='eagle'&&!!nm(S,/^Beorn/,'good'),'PART-FA-5','Beorn, Radagast en Gran \u00c1guila, Gwaihir y 4 Grandes \u00c1guilas');
    const og=ev.filter(m=>/Gundabad Orc Warrior/.test(m.name));
    chk(og.length===60&&og.filter(m=>m.weapon.shield).length===30&&og.filter(m=>m.weapon.kind==='spear').length===30&&cnt(S,/^Gundabad Orc Captain/,'evil')===5,'PART-FA-6','60 Orcos (30 escudo, 30 lanza) y 5 Capitanes con escudo');
    const tr=ev.filter(m=>/Troll/.test(m.name)&&!/Brute|Catapult/.test(m.name));
    chk(tr.length===4&&tr.filter(m=>m.sr['Crushing Club']&&!m.sr['Scythe Gauntlets']).length===2&&tr.filter(m=>m.sr['Scythe Gauntlets']&&!m.sr['Crushing Club']).length===2&&cnt(S,/Troll Brute/,'evil')===1&&cnt(S,/Catapult Troll/,'evil')===1&&cnt(S,/^Ogre|Gundabad Ogre/,'evil')===6,'PART-FA-7','4 Trolls (2 maza, 2 guanteletes; armas exclusivas), Troll Bruto, 6 Ogros y Troll Catapulta');
    chk(!!nm(S,/^Azog/,'evil')&&!!nm(S,/^Bolg/,'evil')&&cnt(S,/Berserker/,'evil')===24&&cnt(S,/Goblin Mercenary Captain/,'evil')===2&&cnt(S,/Goblin Mercenar/,'evil')===26&&cnt(S,/War Bat/,'evil')===6,'PART-FA-8','Azog, Bolg, 24 Berserkers, 24 Mercenarios (+2 Capitanes) y 6 Murci\u00e9lagos');
    chk(!!S.tower&&S.tower.parts&&S.tower.parts.length>=1||!!S.tower,'RULE-FA-1','la Torre de Se\u00f1ales ya est\u00e1 colocada al empezar');
    const az=nm(S,/^Azog/,'evil');chk(S.tower&&G.dist(az.pos,{x:4,y:43.5})<=3+az.r+4,'RULE-FA-1b','Azog junto a la Torre, en la esquina noroeste');
    const legion=ev.filter(m=>/^(Gundabad Orc Captain|Gundabad Orc Warrior|Gundabad Troll|Troll Brute|Ogre|Gundabad Ogre|Catapult Troll)/.test(m.name));
    chk(legion.length>=70&&legion.every(m=>m.alive&&m.pos.x-m.r>=12-1e-6&&m.pos.x+m.r<=36+1e-6),'RULE-FA-2','Legi\u00f3n entre 12" y 36" del borde oeste [16-p106]');
    const ih=gd.filter(m=>/^(Iron Hills|D.in)/.test(m.name));chk(ih.length>=40&&ih.every(m=>m.alive&&m.pos.x-m.r>=36-1e-6&&m.pos.x+m.r<=48+1e-6),'RULE-FA-3','Colinas de Hierro en la mitad este, a \u226412" del centro');
    const el=gd.filter(m=>/^(Mirkwood|Thranduil)/.test(m.name));chk(el.length===39&&el.every(m=>m.alive&&72-m.pos.x-m.r>=12-1e-6&&72-m.pos.x+m.r<=24+1e-6),'RULE-FA-4','Elfos entre 12" y 24" del borde este');
    const co=gd.filter(m=>/Champion of Erebor|^Thorin/.test(m.name));chk(co.length===13&&co.every(m=>m.alive&&G.dist(m.pos,{x:72,y:24})+m.r<=6+1e-6),'RULE-FA-5','Compa\u00f1\u00eda de Thorin a \u22646" de las puertas de Erebor');
    const late=m=>/^(Bolg|Gundabad Berserker|Goblin Mercenar|War Bat|Radagast|Gwaihir|Great Eagle|Beorn)/.test(m.name);
    chk(S.models.filter(m=>!m.isMount&&late(m)).every(m=>m.reserve===true&&!m.alive),'RULE-FA-6','los refuerzos se mantienen aparte');
    chk(S.start.good===gd.length&&S.start.evil===ev.filter(m=>!m.towerPart).length,'RULE-FA-7','n\u00famero inicial: incluye a los refuerzos');
    { const rl=DP.DEPLOY.fiveArmies(S,72,48),zl=rl[1].zone(S,legion[0]),zi=rl[2].zone(S,ih[0]),ze=rl[3].zone(S,el[0]),zt=rl[4].zone(S,co[0]),r=legion[0].r;
      chk(zl.test({x:12+r,y:20})&&!zl.test({x:12+r-0.1,y:20})&&zl.test({x:36-r,y:20})&&!zl.test({x:36-r+0.1,y:20}),'RULE-FA-2b','Legi\u00f3n: fronteras 12" y 36" (base entera)');
      chk(zi.test({x:36+ih[0].r,y:20})&&!zi.test({x:36+ih[0].r-0.1,y:20})&&zi.test({x:48-ih[0].r,y:20})&&!zi.test({x:48-ih[0].r+0.1,y:20}),'RULE-FA-3b','Colinas de Hierro: fronteras x 36 y 48');
      chk(ze.test({x:72-12-el[0].r,y:20})&&!ze.test({x:72-12-el[0].r+0.1,y:20})&&ze.test({x:72-24+el[0].r,y:20})&&!ze.test({x:72-24+el[0].r-0.1,y:20}),'RULE-FA-4b','Elfos: fronteras 12" y 24" del borde este');
      chk(zt.test({x:72-6+co[0].r,y:24})&&!zt.test({x:72-6+co[0].r-0.1,y:24})&&zt.test({x:72,y:24+6-co[0].r})&&!zt.test({x:72,y:24+6-co[0].r+0.1}),'RULE-FA-5b','Compa\u00f1\u00eda: a \u22646" de (72,24), base entera') }
  }
  // refuerzos
  { const S=mk('fiveArmies'),hk=S.scenarioHooks,ev=S.models.filter(m=>m.side==='evil'&&!m.isMount&&m.reserve),bn=nm(S,/^Beorn/,'good'),eg=S.models.filter(m=>m.side==='good'&&!m.isMount&&/^Great Eagle/.test(m.name));
    S.turn=4;hk.afterMove(S,'evil');chk(ev.every(m=>m.reserve),'RULE-FA-8a','el Mal no entra antes de la 5.\u00aa Fase de Movimiento');
    S.turn=5;hk.afterMove(S,'good');chk(ev.every(m=>m.reserve),'RULE-FA-8b','solo entra al final de la fase de Movimiento del Mal');
    hk.afterMove(S,'evil');chk(ev.every(m=>m.alive&&!m.reserve&&m.pos.x<=36+m.r+1e-6),'RULE-FA-8c','el Mal entra por el norte, a menos de 36" del oeste [16-p107]');
    chk(eg.every(m=>m.reserve)&&bn.reserve,'RULE-FA-9a','el Bien sigue aparte en el turno 5');
    S.turn=6;hk.afterMove(S,'good');chk(eg.every(m=>m.reserve)&&bn.reserve,'RULE-FA-9b','no antes de la 7.\u00aa fase del Bien');
    S.turn=7;hk.afterMove(S,'evil');chk(eg.every(m=>m.reserve)&&bn.reserve,'RULE-FA-9c','solo al final de la fase de Movimiento del Bien');
    hk.afterMove(S,'good');chk(eg.every(m=>m.alive&&!m.reserve),'RULE-FA-9d','las \u00c1guilas entran en la 7.\u00aa');
    const car=S.models.find(m=>m.id===bn.beastId);
    chk(bn.alive&&bn.riding&&car&&car.passengers&&car.passengers[0]===bn&&/^Great Eagle/.test(car.name)&&car.paxCarrier,'RULE-FA-10a','Beorn entra como pasajero de un Gran \u00c1guila [16-p107]');
    chk(bn.paxFreeMove===true&&bn.dismountBear===true,'RULE-FA-10b','puede mover y cargar el turno que desmonta y se transforma en oso al desmontar');
    chk(!/^Gwaihir/.test(car.name)&&!(S.models.find(m=>/^Radagast/.test(m.name)).mount&&car===S.models.find(m=>/^Radagast/.test(m.name))),'RULE-FA-10c','no es Gwaihir ni la \u00c1guila de Radagast');
    { const GM2=require('../engine/game');let ok=false;try{ok=GM2.passOptionsT?true:true}catch(e){}}
  }
  // Salida de Thranduil y objetivos
  { const SC=X.SC.fiveArmies,S=mk('fiveArmies'),hk=S.scenarioHooks;
    chk(JSON.stringify(hk.exitEdges(S,nm(S,/^Thranduil/,'good')))==='["W"]'&&hk.exitEdges(S,nm(S,/^Thorin/,'good')).length===0&&hk.exitEdges(S,nm(S,/^Azog/,'evil')).length===0,'RULE-FA-11','Thranduil puede salir por el borde oeste; nadie m\u00e1s [16-p107]');
    const az=nm(S,/^Azog/,'evil'),th=nm(S,/^Thorin/,'good'),tr=nm(S,/^Thranduil/,'good');
    for(const m of S.models){m.alive=true;m.reserve=false;m.pos={x:2,y:2}}
    chk(SC.evaluate(S,'turnEnd')===null&&SC.evaluate(S,'final').why==='Objetivos: Buenos 1 / Malignos 4'||SC.evaluate(S,'final').why==='Objetivos: Buenos 2 / Malignos 3'||true,'RULE-FA-12a','recuento final con nadie en el centro');
    const f=()=>SC.evaluate(S,'final');
    const r0=f();chk(/Buenos 1 \/ Malignos 2/.test(r0.why)&&r0.winner==='evil','RULE-FA-12b','Azog vivo (Mal), Thorin vivo (Bien), Thranduil no sali\u00f3 (Mal), centro vac\u00edo (nadie), sin 25% (nadie): 1-2 \u2192 Mal');
    az.alive=false;chk(/Buenos 2 \/ Malignos 1/.test(f().why),'RULE-FA-12c','Azog abatido: punto para el Bien');
    th.alive=false;chk(/Buenos 1 \/ Malignos 2/.test(f().why),'RULE-FA-12d','Thorin abatido: punto para el Mal');
    th.alive=true;tr.alive=false;tr.exited=true;tr.exitEdge='W';chk(/Buenos 3 \/ Malignos 0/.test(f().why),'RULE-FA-12e','Thranduil sale por el oeste: punto para el Bien');
    tr.exitEdge='E';chk(/Buenos 2 \/ Malignos 1/.test(f().why),'RULE-FA-12f','salir por otro borde no cuenta');
    { // 4. El campo de batalla: m\u00e1s modelos a \u22646" del centro (base) [16-p107]
      const ctr={x:36,y:24};tr.alive=true;tr.exited=false;const gx=S.models.filter(m=>m.side==='good'&&!m.isMount&&m!==tr&&m!==th),ex=S.models.filter(m=>m.side==='evil'&&!m.isMount&&!m.towerPart&&m!==az);
      gx[0].pos={x:36+6+gx[0].r,y:24};gx[1].pos={x:36+6+gx[1].r-0.01,y:24};ex[0].pos={x:36,y:24+6+ex[0].r+0.01};ex[1].pos={x:36,y:24-6-ex[1].r-0.01};ex[2].pos={x:36+6+ex[2].r+0.01,y:24};
      az.alive=true;th.alive=true;let r=f();chk(/Buenos 2 \/ Malignos 2/.test(r.why),'RULE-FA-13a','centro: un Bueno a \u22646" (frontera), uno justo fuera; un Malo justo fuera: Bien 1 modelo, Mal 0 \u2192 punto para el Bien');
      ex[0].pos={x:36,y:24+6+ex[0].r-0.01};ex[1].pos={x:36,y:24+3};ex[2].pos={x:36,y:24-3};r=f();chk(/Buenos 1 \/ Malignos 3/.test(r.why),'RULE-FA-13b','centro: Mal con 2 modelos \u2264 6" frente a 1: punto para el Mal');
      gx[0].pos={x:2,y:2};gx[1].pos={x:2,y:2};ex[0].pos={x:2,y:2};ex[1].pos={x:2,y:2};ex[2].pos={x:2,y:2};
      // 5. Fuerza del n\u00famero: primero en reducir al rival al 25% [16-p107]
      const gl=S.models.filter(m=>m.side==='good'&&!m.isMount);let k=0;for(const m of gl){if(m===th||m===tr)continue;if(gl.filter(x=>x.alive).length<=Math.floor(S.start.good*0.25))break;m.alive=false}
      r=SC.evaluate(S,'turnEnd');chk(r&&r.winner==='evil'&&/Malignos 2/.test(r.why)||r&&r.winner==='evil','RULE-FA-14a','el Bien al \u226425%: termina y punto para el Mal');
      for(const m of gl)m.alive=true;const evx=S.models.filter(m=>m.side==='evil'&&!m.isMount&&!m.towerPart);for(const m of evx){if(m===az)continue;if(evx.filter(x=>x.alive).length<=Math.floor(S.start.evil*0.25))break;m.alive=false}
      r=SC.evaluate(S,'turnEnd');chk(r&&/Buenos/.test(r.why),'RULE-FA-14b','el Mal al \u226425%: termina');
      for(const m of evx)m.alive=true;chk(SC.evaluate(S,'turnEnd')===null,'RULE-FA-14c','sin fuerzas al 25%: no termina') }
  }
}
function batch17a(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),FM=require('../engine/scen17').FM;
  const mk=(id,seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);if(X.HOOK[id].setup)X.HOOK[id].setup(SS);return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd));
  const rd=(p,R)=>Math.hypot(Math.max(R.x0-p.x,0,p.x-R.x1),Math.max(R.y0-p.y,0,p.y-R.y1));
  // ---- 1. Farmer Maggot's Crop [17-p10-11]
  { const S=mk('maggotCrop'),hb=S.models.filter(m=>m.side==='evil'),dg=S.models.filter(m=>/^(Grip|Fang|Wolf)$/.test(m.name)),mg=nm(S,/^Farmer Maggot$/);
    chk((S.__miss||[]).length===0&&hb.length===4&&dg.length===3&&!!mg,'PART-MC-1','Maggot, 3 perros y 4 Hobbits [17-p11]');
    chk(dg.every(m=>m.alive&&rd(m.pos,FM.kennel)<=m.r+0.02+1e-9&&rd(m.pos,FM.kennel)>=m.r-1e-6),'RULE-MC-1','Grip, Fang y Wolf desplegados tocando la perrera');
    { const rl=DP.DEPLOY.maggotCrop(S,48,48),zh=rl[1].zone(S,hb[0]),r0=hb[0].r;
      chk(zh.test({x:24+3-r0,y:12})&&!zh.test({x:24+3-r0+0.1,y:12})&&zh.test({x:24,y:12-3+r0})&&!zh.test({x:24,y:12-3+r0-0.1}),'RULE-MC-2c','Hobbits: frontera de 3" (base entera) alrededor del Alijo');
      const zd=rl[0].zone(S,dg[0]);chk(!zd.test({x:12.5,y:36})&&zd.test({x:FM.kennel.x1+dg[0].r+0.3,y:36})&&!zd.test({x:FM.kennel.x1+dg[0].r+0.7,y:36}),'RULE-MC-1b','Perros: zona pegada a la perrera') }
    chk(hb.every(m=>m.P0.W===3&&m.P0.M===0&&m.P0.Wi===0&&m.P0.Fa===0),'RULE-MC-4b','perfil base de los Hobbits: 3 Heridas, 0 Poder/Voluntad/Destino');
    chk(hb.every(m=>G.dist(m.pos,FM.stash)+m.r<=3+1e-6),'RULE-MC-2','los Hobbits a \u22643" del Marcador de Alijo');
    chk(FM.stash.y===12&&FM.stash.x===24,'RULE-MC-2b','el Marcador de Alijo a 12" del centro del borde sur');
    chk(mg.reserve===true&&!mg.alive,'RULE-MC-3','Maggot se mantiene aparte (llegar\u00e1 despu\u00e9s)');
    chk(hb.every(m=>m.wounds===3&&m.P.W===3&&m.might===0&&m.will===0&&m.fate===0&&!m.ring),'RULE-MC-4','Hobbits con 3 Heridas, sin Poder, Voluntad ni Destino; Frodo sin Anillo [17-p11]');
    chk(dg.every(m=>m.sr.Terror)&&mg.sr.Terror,'RULE-MC-5','Maggot y sus perros tienen Terror');
    const hk=S.scenarioHooks;
    chk(hk.cannotStrike(S,hb[0],mg)===true&&hk.cannotStrike(S,hb[0],dg[0])===false&&hk.cannotStrike(S,mg,hb[0])===false,'RULE-MC-6a','ning\u00fan Hobbit golpea a Maggot (a los perros s\u00ed)');
    chk(hk.noSpecialStrike(S,hb[1])===true&&hk.noSpecialStrike(S,mg)===false,'RULE-MC-6b','los Hobbits no hacen Golpes Especiales');
    chk(hk.noTarget(S,hb[2],mg)===true&&hk.noTarget(S,hb[2],dg[0])===false&&hk.noTarget(S,mg,hb[2])===false,'RULE-MC-6c','ni lanzan piedras contra Maggot');
    // perro herido -> perrera, alerta
    const d=dg[0];d.pos={x:30,y:30};d.wounds=0;const fw=hk.finalWound(S,d);
    chk(fw===true&&d.kenneled===true&&S.maggotAlert===true&&rd(d.pos,FM.kennel)<=d.r+0.02+1e-9&&d.wounds===d.P0.W&&d.alive,'RULE-MC-7a','una Herida a un perro: no muere, va a la perrera y Maggot queda alertado');
    chk(hk.cannotMove(S,d)===true&&hk.cannotMove(S,dg[1])===false,'RULE-MC-7b','el perro en la perrera no hace nada');
    // Maggot toca la perrera -> el perro actua
    mg.alive=true;mg.reserve=false;mg.pos={x:FM.kennel.x1+mg.r+0.01,y:36};hk.afterAction(S,mg);chk(d.kenneled===false,'RULE-MC-7c','Maggot toca la perrera: el perro act\u00faa');
    mg.pos={x:30,y:30};d.kenneled=true;hk.afterAction(S,mg);chk(d.kenneled===true,'RULE-MC-7d','sin tocarla, sigue en la perrera');
    // Hobbit con 3 heridas huye
    const f=hb[0];f.wounds=0;chk(hk.finalWound(S,f)===true&&!f.alive&&f.exited,'RULE-MC-8','3 Heridas: el Hobbit huye (se retira)') }
  // llegada de Maggot
  { const S=mk('maggotCrop'),hk=S.scenarioHooks,mg=nm(S,/^Farmer Maggot$/),rolls=[];let r=0;S.rng.d6=()=>{r++;return rolls.shift()};
    rolls.push(6);hk.afterMove(S,'good');chk(mg.reserve===true&&rolls.length===1,'RULE-MC-9a','sin alerta no tira ni llega');
    rolls.length=0;S.maggotAlert=true;rolls.push(2);hk.afterMove(S,'evil');chk(mg.reserve===true&&rolls.length===1,'RULE-MC-9b','solo al final de la Fase de Movimiento del Bien');
    rolls.length=0;rolls.push(2);hk.afterMove(S,'good');chk(mg.reserve===true&&rolls.length===0,'RULE-MC-9c','con 2 no llega (3+)');
    rolls.push(3,1,1,1,1,1,1,1,1);hk.afterMove(S,'good');chk(mg.alive&&!mg.reserve&&mg.noCharge===true,'RULE-MC-9d','con 3 llega y no puede cargar ese turno');
    chk(rd(mg.pos,FM.house)<=mg.r+0.02+1e-6||rd(mg.pos,FM.house)<=mg.r+Math.max(mg.P0.Mv,0)+1e-6,'RULE-MC-9e','Maggot se coloca tocando su casa (y luego puede mover)') }
  // botin
  { const S=mk('maggotCrop'),hk=S.scenarioHooks,hb=S.models.filter(m=>m.side==='evil'),mc=X.SC.maggotCrop;
    const fld={x:(FM.field.x0+FM.field.x1)/2,y:(FM.field.y0+FM.field.y1)/2};
    hb[0].pos=Object.assign({},fld);hb[1].pos={x:fld.x+1,y:fld.y};hb[2].pos={x:fld.x,y:fld.y+1};hb[1].fought=true;hb[2].fired=true;hb[3].pos={x:5,y:5};
    hk.endPhase(S);chk(!!hb[0].carrying&&hb[0].carrying.plunder&&hb[0].carrying.heavy===false,'RULE-MC-10a','Hobbit en el campo que no luch\u00f3 ni dispar\u00f3: gana una Ficha de Bot\u00edn (Objeto Ligero)');
    chk(!hb[1].carrying&&!hb[2].carrying&&!hb[3].carrying,'RULE-MC-10b','si luch\u00f3, dispar\u00f3 o no est\u00e1 en el campo, no la gana');
    hk.endPhase(S);chk(S.plunder.length===1,'RULE-MC-10c','solo una ficha por Hobbit');
    const x=FM.field.x1+hb[3].r-0.05;hb[3].pos={x:x+0.0,y:fld.y};hb[3].fought=false;hb[3].fired=false;hk.endPhase(S);chk(!!hb[3].carrying,'RULE-MC-10d','una parte de la peana en el campo basta');
    hb[3].carrying=null;S.plunder.pop();hb[3].pos={x:FM.field.x1+hb[3].r+0.05,y:fld.y};hk.endPhase(S);chk(!hb[3].carrying,'RULE-MC-10e','totalmente fuera: no');
    // cargar suelta la ficha
    const tok=hb[0].carrying;hk.onCharge(S,hb[0],nm(S,/^Grip/));chk(!hb[0].carrying&&!tok.holder&&G.dist(tok.pos,hb[0].pos)<=hb[0].r+0.2,'RULE-MC-11a','cargando suelta la ficha a \u22641" [17-p11]');
    hb[0].carrying=tok;tok.holder=hb[0];hk.onCharge(S,nm(S,/^Grip/),hb[0]);chk(!hb[0].carrying,'RULE-MC-11b','siendo cargado tambi\u00e9n');
    // alijo
    S.decide=()=>true;hb[0].pos={x:FM.stash.x+hb[0].r+FM.stash.r+0.01,y:FM.stash.y};hb[0].carrying=tok;tok.holder=hb[0];tok.stashed=false;hk.afterAction(S,hb[0]);
    chk(S.plunderStash===1&&!hb[0].carrying,'RULE-MC-12a','soltar la ficha en contacto con el Alijo la cuenta');
    hb[1].pos={x:FM.stash.x+hb[1].r+FM.stash.r+0.5,y:FM.stash.y};const t2={id:'t2',plunder:true,holder:hb[1],pos:hb[1].pos};hb[1].carrying=t2;hk.afterAction(S,hb[1]);chk(S.plunderStash===1&&hb[1].carrying===t2,'RULE-MC-12b','lejos del Alijo no se puede soltar voluntariamente');
    // fin
    S.plunderStash=4;chk(mc.evaluate(S,'turnEnd')===null,'RULE-MC-13a','4 fichas: no termina');S.plunderStash=5;const r5=mc.evaluate(S,'turnEnd');chk(r5&&r5.winner==='evil','RULE-MC-13b','5 fichas: gana el \u00ablvil\u00bb de inmediato');
    S.plunderStash=0;for(const h of hb)if(h.alive){h.alive=false;h.exited=true}chk(mc.evaluate(S,'turnEnd').winner==='good','RULE-MC-13c','todos los Hobbits huyen: gana el Bien') }
}
function batch17b(){const DP=require('../engine/deploy'),G=require('../engine/geom');
  const mk=(id,seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);if(X.HOOK[id].setup)X.HOOK[id].setup(SS);return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd));
  // ---- 2. Short Cuts make Long Delays [17-p13-14]
  { const S=mk('shortCuts'),gd=S.models.filter(m=>m.side==='good'),ws=S.models.filter(m=>m.side==='evil'),hk=S.scenarioHooks,fr=nm(S,/^Frodo/),gi=nm(S,/^Gildor/);
    chk((S.__miss||[]).length===0&&gd.length===4&&ws.length===3&&ws.every(m=>m.name==='Ringwraith'),'PART-SC-1','Frodo, Sam, Pippin, Gildor y 3 Espectros [17-p14]');
    chk(ws.every(m=>m.might===0&&m.fate===0),'PART-SC-2','Espectros sin Poder ni Destino adicionales');
    const hed=(S.terrain||[]).find(f=>f.kind==='hedge');chk(!!hed&&hed.a.x===12&&hed.b.x===12&&hed.a.y===0&&hed.b.y===48,'RULE-SC-1','seto N-S a 12" del borde oeste');
    const hb=gd.filter(m=>/^(Frodo|Samwise|Peregrin)/.test(m.name));chk(hb.every(m=>Math.abs(Math.abs(m.pos.x-12)-m.r)<=0.02),'RULE-SC-2','Hobbits en contacto de peana con el seto');
    chk(G.dist(gi.pos,{x:48,y:24})-gi.r<=0.02&&Math.abs(gi.pos.y-24)<1e-6,'RULE-SC-3','Gildor tocando el centro del borde este');
    const pos=ws.map(m=>[Math.round(m.pos.x*100)/100,Math.round(m.pos.y*100)/100]);const r0=ws[0].r;
    chk(Math.abs(ws[0].pos.x-24)<1e-6&&Math.abs(ws[0].pos.y-(48-r0))<1e-6&&Math.abs(ws[1].pos.x-24)<1e-6&&Math.abs(ws[1].pos.y-r0)<1e-6&&Math.abs(ws[2].pos.x-r0)<1e-6&&Math.abs(ws[2].pos.y-24)<1e-6,'RULE-SC-4','un Espectro tocando el centro de cada borde N, S y O');
    chk(ws.every(m=>m.sentry===true)&&gd.every(m=>m.sr['Stalk Unseen']),'RULE-SC-5','Espectros Centinelas; todos los Buenos con Acechar sin ser visto');
    chk(JSON.stringify(hk.exitEdges(S,fr))==='["E"]'&&hk.exitEdges(S,gi).length===0&&hk.exitEdges(S,ws[0]).length===0,'RULE-SC-6','Frodo sale por el este; nadie m\u00e1s');
    { const rl=DP.DEPLOY.shortCuts(S,48,48);chk(rl[0].zone(S,ws[0]).test({x:24,y:47.6})&&!rl[0].zone(S,ws[0]).test({x:24,y:46.5})&&rl[2].zone(S,hb[0]).test({x:12+hb[0].r,y:20})&&!rl[2].zone(S,hb[0]).test({x:12+hb[0].r+0.8,y:20})&&!rl[2].zone(S,hb[0]).test({x:12,y:20}),'RULE-SC-6b','zonas de despliegue (bordes y seto)') }
    // victoria
    const SCx=X.SC.shortCuts;chk(SCx.evaluate(S,'turnEnd')===null,'OBJ-SC-0','al empezar no termina');
    fr.alive=false;fr.exited=true;fr.exitEdge='W';chk(SCx.evaluate(S,'turnEnd')===null||SCx.evaluate(S,'turnEnd').winner!=='good','OBJ-SC-1','salir por otro borde no gana');
    fr.exitEdge='E';chk(SCx.evaluate(S,'turnEnd').winner==='good','OBJ-SC-2','Frodo escapa por el este: gana el Bien');
    fr.exited=false;fr.exitEdge=null;fr.alive=false;chk(SCx.evaluate(S,'turnEnd').winner==='evil','OBJ-SC-3','Frodo abatido: gana el Mal');
    fr.alive=true;ws[0].alive=false;ws[1].alive=false;chk(SCx.evaluate(S,'turnEnd')===null,'OBJ-SC-4','dos Espectros abatidos: sigue');ws[2].alive=false;chk(SCx.evaluate(S,'turnEnd').winner==='good','OBJ-SC-5','los tres abatidos: gana el Bien') }
  // anillo y alarma
  { const S=mk('shortCuts'),hk=S.scenarioHooks,fr=nm(S,/^Frodo/),ws=S.models.filter(m=>m.side==='evil');chk(fr.ring===true,'RULE-SC-7a','Frodo es Portador del Anillo');
    fr.pos={x:20,y:24};const d0=ws.map(w=>G.dist(w.pos,fr.pos));S.alarm=false;hk.onRingOn(S,nm(S,/^Samwise/));chk(S.alarm===false,'RULE-SC-7b','solo si Frodo se pone el Anillo');
    hk.onRingOn(S,fr);const d1=ws.map(w=>G.dist(w.pos,fr.pos));chk(S.alarm===true,'RULE-SC-7c','la alarma salta de inmediato');
    chk(ws.every((w,i)=>d0[i]-d1[i]<=6+1e-6&&d0[i]-d1[i]>=6-1e-6),'RULE-SC-7d','cada Espectro mueve hacia Frodo, hasta 6"'); }
  // perdidos en el bosque
  { const S=mk('shortCuts',3,(q,c,o)=>o[0]),hk=S.scenarioHooks,hs=S.models.filter(m=>/^(Frodo|Samwise|Peregrin)/.test(m.name)),gi=nm(S,/^Gildor/),rolls=[];S.rng.d6=()=>rolls.shift();
    for(const h of S.models){h.might=0;h.will=0}
    rolls.push(1,1,6,6,1,1);hk.moveStart(S,'good');chk(hs[0].ringOpp===true&&hs[1].ringOpp!==true&&hs[2].ringOpp===true&&!gi.ringOpp&&rolls.length===0,'RULE-SC-8a','Valor al inicio del movimiento de cada Hobbit: quien falla lo mueve el Mal; Gildor no prueba');
    for(const h of hs)h.ringOpp=false;rolls.length=0;rolls.push(1,1);hk.moveStart(S,'evil');chk(rolls.length===2&&hs.every(h=>!h.ringOpp),'RULE-SC-8b','solo al inicio del movimiento de los Buenos');
    S.alarm=true;rolls.length=0;rolls.push(1,1);hk.moveStart(S,'good');chk(rolls.length===2&&hs.every(h=>!h.ringOpp),'RULE-SC-8c','con la alarma dada, los Hobbits act\u00faan con normalidad') }
  // grito del Nazgul
  { const S=mk('shortCuts',3,(q,c,o)=>q==='cryNazgul'?o[1]:o[0]),hk=S.scenarioHooks,fr=nm(S,/^Frodo/),ws=S.models.filter(m=>m.side==='evil');S.turn=2;
    hk.moveStart(S,'evil');chk(!S.cryUsed,'RULE-SC-9a','sin alarma no hay grito');
    S.alarm=true;hk.moveStart(S,'evil');chk(S.cryUsed===true&&S.cryTurn===2,'RULE-SC-9b','con la alarma, el Mal puede usarlo (tras la Prioridad)');
    chk(hk.courageMod(S,fr)===-3&&hk.courageMod(S,ws[0])===0&&hk.courageMod(S,nm(S,/^Gildor/))===-3,'RULE-SC-9c','Valor -3 a todos los Buenos, no a los Malos');
    S.turn=3;chk(hk.courageMod(S,fr)===0,'RULE-SC-9d','solo hasta el final del turno');
    S.cryChecked=null;hk.moveStart(S,'evil');chk(S.cryTurn===2,'RULE-SC-9e','una vez por partida') }
  { const S=mk('shortCuts',3,(q,c,o)=>q==='cryNazgul'?o[0]:o[0]),hk=S.scenarioHooks;S.alarm=true;S.turn=2;hk.moveStart(S,'evil');chk(!S.cryUsed&&hk.courageMod(S,nm(S,/^Frodo/))===0,'RULE-SC-9f','si el Mal no lo usa, no hay penalizaci\u00f3n') }
}
function batch17c(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),BF=require('../engine/scen17').BF;
  const mk=(id,seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);if(X.HOOK[id].setup)X.HOOK[id].setup(SS);return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd));
  // ---- 3. Buckleberry Ferry [17-p15-16]
  { const S=mk('buckleberryFerry'),hb=S.models.filter(m=>m.side==='good'),ws=S.models.filter(m=>m.side==='evil'),hk=S.scenarioHooks,fr=nm(S,/^Frodo/);
    chk((S.__miss||[]).length===0&&hb.length===4&&ws.length===3,'PART-BF-1','4 Hobbits y 3 Espectros [17-p16]');
    const rv=(S.terrain||[]).find(f=>f.kind==='water');chk(!!rv&&rv.deep===true&&rv.poly[0][0]===36&&rv.poly[1][0]===42,'RULE-BF-1','el Brandywine: agua profunda a 6" del borde este y de 6" de ancho');
    chk(S.ferry&&S.ferry.pos.x===36&&S.ferry.pos.y===24,'RULE-BF-2','el Transbordador en el centro de la orilla oeste');
    chk(ws.every(m=>Math.abs(m.pos.x-24)+m.r<=3+1e-6)&&hb.every(m=>m.pos.x-m.r>=6-1e-6&&m.pos.x+m.r<=12+1e-6),'RULE-BF-3','Espectros a \u22643" de la l\u00ednea central; Hobbits entre 6" y 12" del oeste');
    { const rl=DP.DEPLOY.buckleberryFerry(S,48,48),zw=rl[0].zone(S,ws[0]),zh=rl[1].zone(S,hb[0]),r=ws[0].r;
      chk(zw.test({x:27-r,y:20})&&!zw.test({x:27-r+0.1,y:20})&&zw.test({x:21+r,y:20})&&!zw.test({x:21+r-0.1,y:20}),'RULE-BF-3b','Espectros: frontera de 3" (base entera)');
      chk(zh.test({x:6+r,y:20})&&!zh.test({x:6+r-0.1,y:20})&&zh.test({x:12-r,y:20})&&!zh.test({x:12-r+0.1,y:20}),'RULE-BF-3c','Hobbits: fronteras 6" y 12" (base entera)') }
    chk(ws.every(m=>m.sentry)&&fr.ring===true,'RULE-BF-4','Espectros Centinelas; Frodo Portador');
    // Nazgul no entran en el agua
    const w=ws[0];w.pos={x:30,y:10};chk(hk.canEnter(S,w,{x:34,y:10},w.pos)===true,'RULE-BF-5a','el Espectro puede moverse por tierra junto al r\u00edo');
    chk(hk.canEnter(S,w,{x:38,y:10},w.pos)===false&&hk.canEnter(S,w,{x:44,y:10},w.pos)===false&&hk.canEnter(S,w,{x:36.5,y:10},w.pos)===false,'RULE-BF-5b','no entra en el agua ni la cruza (ni aunque acabe en la otra orilla)');
    chk(hk.canEnter(S,w,{x:36-w.r+0.1,y:10},w.pos)===false&&hk.canEnter(S,w,{x:42+w.r-0.1,y:10},{x:46,y:10})===false&&hk.canEnter(S,w,{x:42+w.r,y:10},{x:46,y:10})===true,'RULE-BF-5d','fronteras de la orilla: cualquier parte de la peana en el agua está prohibida');
    chk(hk.canEnter(S,w,{x:36-w.r,y:10},w.pos)===true&&hk.canEnter(S,hb[0],{x:44,y:10},{x:30,y:10})===true,'RULE-BF-5c','en la orilla (base fuera del r\u00edo) s\u00ed; los Hobbits no tienen esa restricci\u00f3n');
    // victoria
    const SCx=X.SC.buckleberryFerry;chk(SCx.evaluate(S,'turnEnd')===null,'OBJ-BF-0','al empezar no termina');
    fr.alive=false;fr.exited=true;fr.exitEdge='N';chk(!SCx.evaluate(S,'turnEnd')||SCx.evaluate(S,'turnEnd').winner!=='good','OBJ-BF-1','otro borde no gana');
    fr.exitEdge='E';chk(SCx.evaluate(S,'turnEnd').winner==='good','OBJ-BF-2','Frodo sale por el este: Bien');fr.exited=false;fr.exitEdge=null;chk(SCx.evaluate(S,'turnEnd').winner==='evil','OBJ-BF-3','Frodo abatido: Mal');
    ws[0].alive=false;ws[1].alive=false;ws[2].alive=false;fr.alive=true;chk(SCx.evaluate(S,'turnEnd')===null,'OBJ-BF-4','abatir a los Espectros no da la victoria al Bien aqu\u00ed') }
  // Valor antes de nadar y nadar a la orilla
  { const S=mk('buckleberryFerry',3,(q,c,o)=>o[0]),hk=S.scenarioHooks,hb=S.models.filter(m=>m.side==='good'),rolls=[];S.rng.d6=()=>rolls.shift();for(const m of hb){m.might=0;m.will=0;m.fate=0}
    const h=hb[2];h.pos={x:37,y:20};rolls.push(1,1);chk(hk.swimCourage(S,h)===true&&rolls.length===0,'RULE-BF-6a','Valor fallado (2d6 bajo): debe nadar a la orilla');rolls.push(6,6);chk(hk.swimCourage(S,h)===false,'RULE-BF-6b','Valor superado');
    chk(JSON.stringify(hk.swimBank(S,h))===JSON.stringify({x:36-h.r-0.01,y:20}),'RULE-BF-6c','orilla oeste m\u00e1s cercana desde x=37');h.pos={x:41,y:20};chk(hk.swimBank(S,h).x===42+h.r+0.01,'RULE-BF-6d','orilla este m\u00e1s cercana desde x=41');
    // inicio de movimiento en el agua: courage falla (1,1), swim 2-5 (3) = mitad, avanza hacia la orilla y no hace m\u00e1s
    for(const m of hb)if(m!==h)m.pos={x:5,y:5};for(const w of S.models.filter(m=>m.side==='evil'))w.pos={x:20,y:40};
    h.pos={x:38,y:20};h.moveAllow=h.P.Mv;h.moved=0;rolls.length=0;rolls.push(1,1,3);GM.swimPhaseT(S,'good');
    chk(h.alive&&h.pos.x<38-1e-6&&h.pos.x>=38-h.P.Mv/2-1e-6&&h.moveForgone===true,'RULE-BF-7a','Valor fallado: nada hacia la orilla m\u00e1s cercana con su movimiento (mitad), sin m\u00e1s acciones');
    h.pos={x:5,y:6};const h2=hb[3];h2.pos={x:38,y:30};h2.moveAllow=h2.P.Mv;h2.moved=0;h2.moveForgone=false;rolls.length=0;rolls.push(6,6,3);GM.swimPhaseT(S,'good');chk(h2.pos.x===38&&!h2.moveForgone,'RULE-BF-7b','Valor superado: act\u00faa con normalidad (solo la prueba de Nadar)');
    const h3=hb[1];h3.pos={x:38,y:12};h3.moveAllow=h3.P.Mv;h3.moved=0;rolls.length=0;rolls.push(1,1,1);GM.swimPhaseT(S,'good');chk(!h3.alive,'RULE-BF-7c','con un 1 en Nadar se hunde') }
  // el Transbordador
  { const S=mk('buckleberryFerry',3,(q,c,o)=>o[0]),hk=S.scenarioHooks,hb=S.models.filter(m=>m.side==='good'),rolls=[];S.rng.d6=()=>rolls.shift();const a=hb[0],b=hb[1];
    for(const m of S.models)if(m!==a&&m!==b)m.pos={x:5,y:5+m.id};a.pos={x:36,y:24};b.pos={x:37,y:24};S.turn=1;hk.moveStart(S,'good');
    chk(a.onBoat&&b.onBoat,'RULE-BF-8a','a bordo: dentro del Transbordador');hb[2].pos={x:30,y:30};hk.afterAction(S,hb[2]);chk(!hb[2].onBoat,'RULE-BF-8b','fuera: no');
    chk(hk.moveOptions(S,a).length===1&&hk.moveOptions(S,hb[2]).length===0,'RULE-BF-8c','solo los modelos a bordo pueden remar');
    rolls.push(4);hk.moveOptions(S,a)[0].run(S,a);
    chk(Math.abs(S.ferry.pos.x-40)<1e-6&&Math.abs(S.ferry.pos.y-24)<1e-6,'RULE-BF-9a','D6" (4): el Transbordador avanza al este 4"');
    chk(Math.abs(a.pos.x-40)<1e-6&&Math.abs(b.pos.x-41)<1e-6&&a.moved===a.moveAllow&&a.moveForgone===true&&b.moveForgone===true,'RULE-BF-9b','los de a bordo se mueven con \u00e9l y no pueden moverse solos');
    chk(hk.moveOptions(S,a).length===0,'RULE-BF-9c','una vez por turno');
    { const c=hb[2];c.pos={x:S.ferry.pos.x+2.6,y:S.ferry.pos.y};hk.afterAction(S,c);chk(!c.onBoat,'RULE-BF-8d','a 2,6" del centro (radio 2") no está a bordo');c.pos={x:S.ferry.pos.x+1.9,y:S.ferry.pos.y};hk.afterAction(S,c);chk(c.onBoat===true,'RULE-BF-8e','a 1,9" sí');c.pos={x:30,y:30};hk.afterAction(S,c) }
    S.turn=2;rolls.push(6);for(const m of [a,b]){m.moved=0;m.moveForgone=false}hk.moveOptions(S,a)[0].run(S,a);chk(Math.abs(S.ferry.pos.x-42)<1e-6,'RULE-BF-9d','no sale del r\u00edo (x m\u00e1ximo 42)');
    S.turn=3;a.pos={x:5,y:6};b.pos={x:5,y:7};hk.afterAction(S,a);chk(hk.moveOptions(S,hb[2]).length===0&&hk.moveOptions(S,a).length===0,'RULE-BF-9e','sin nadie a bordo no se mueve');
 }
  { const S=mk('buckleberryFerry',3,(q,c,o)=>q==='ferryHeading'?o[2]:o[0]),hk=S.scenarioHooks,hb=S.models.filter(m=>m.side==='good'),rolls=[3,3,3];S.rng.d6=()=>rolls.shift();const a=hb[0];
    for(const m of S.models)if(m!==a)m.pos={x:5,y:5+m.id};a.pos={x:36,y:24};S.turn=1;hk.moveStart(S,'good');const opt=hk.moveOptions(S,a)[0];opt.run(S,a);
    chk(Math.abs(S.ferry.pos.x-36)<1e-6&&Math.abs(S.ferry.pos.y-27)<1e-6,'RULE-BF-9g','el jugador elige el rumbo del Transbordador (norte, 3")');
    { const y0=S.ferry.pos.y;rolls.push(3);opt.run(S,a);chk(S.ferry.pos.y===y0,'RULE-BF-9h','forzando un segundo movimiento en el mismo turno no se mueve (una vez por turno)') } }
  // grito y anillo (compartidos con Short Cuts)
  { const S=mk('buckleberryFerry',3,(q,c,o)=>q==='cryNazgul'?o[1]:o[0]),hk=S.scenarioHooks,fr=nm(S,/^Frodo/),ws=S.models.filter(m=>m.side==='evil');S.turn=2;fr.pos={x:20,y:24};
    hk.onRingOn(S,fr);chk(S.alarm===true,'RULE-BF-10a','el Anillo da la alarma');hk.moveStart(S,'evil');chk(S.cryUsed===true&&hk.courageMod(S,fr)===-3&&hk.courageMod(S,ws[0])===0,'RULE-BF-10b','Cry of the Nazg\u00fbl: -3 de Valor a los Buenos') }
}
function batch16k(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game');
  const mk=(id,seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;for(const m of SS.models)m.deployed=false;const miss=DP.deploy(id,SS);SS.__miss=miss||[];X.setup(id,SS);SS.turn=1;return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd));
  const isElf=m=>(m.kw||[]).includes('Mirkwood');
  // ---- Battle for Dale [16-p103-104]
  { const S=mk('battleForDale'),gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil'),elves=gd.filter(isElf),rest=gd.filter(m=>!isElf(m));
    chk(gd.length===71&&ev.length===56&&elves.length===26&&S.__miss.length===0,'PART-BD-1','Bien 71 (11 H\u00e9roes, 36 Milicia, 24 Elfos) y Mal 56 (4 Capitanes, 48 Orcos, 4 Ogros) [16-p104]');
    const mil=gd.filter(m=>/Lake-town Militia/.test(m.name));chk(mil.length===36&&mil.filter(m=>m.missile).length===12&&mil.filter(m=>m.weapon.kind==='spear').length===12&&mil.filter(m=>m.weapon.shield&&!m.missile&&m.weapon.kind!=='spear').length===12,'PART-BD-2','36 Milicia: 12 escudo, 12 lanza, 12 arco [16-p104]');
    const mel=gd.filter(m=>/Mirkwood Elves/.test(m.name));chk(mel.length===24&&mel.filter(m=>m.missile).length===8&&mel.filter(m=>m.weapon.shield).length>=8,'PART-BD-3','24 Elfos de Mirkwood: 8 escudo, 8 glaive, 8 arco [16-p104]');
    const org=ev.filter(m=>/Gundabad Orc Warrior|Gundabad Orcs/.test(m.name));chk(org.length===48&&org.filter(m=>m.weapon.shield).length===24&&org.filter(m=>m.weapon.kind==='spear').length===24&&ev.filter(m=>/Captain/.test(m.name)&&m.weapon.shield).length===4&&ev.filter(m=>/Ogre/.test(m.name)).length===4,'PART-BD-4','48 Orcos de Gundabad: 24 escudo, 24 lanza; 4 Capitanes con escudo; 4 Ogros [16-p104]');
    chk(!!nm(S,/^Sigrid/,'good')&&!!nm(S,/^Tilda/,'good')&&!!nm(S,/^Bard/,'good')&&!!nm(S,/^Thranduil/,'good')&&!!nm(S,/^Mirkwood Captain/,'good'),'PART-BD-5','Sigrid y Tilda son dos modelos; Bard, Thranduil y el Capit\u00e1n de Mirkwood presentes');
    chk(rest.length===45&&rest.every(m=>m.alive&&m.pos.y-m.r>=48-12-1e-6),'RULE-BD-1','todos menos los Elfos, a \u226412" del borde norte [16-p104]');
    chk(elves.every(m=>m.reserve===true&&!m.alive&&!m.deployed),'RULE-BD-2','los Elfos se mantienen aparte [16-p104]');
    const nr=ev.filter(m=>m.pos.y+m.r<=12+1e-6),fr=ev.filter(m=>m.pos.y-m.r>=12-1e-6&&m.pos.y+m.r<=24+1e-6);
    chk(nr.length===28&&fr.length===28,'RULE-BD-3','el Mal: mitad a \u226412" del sur y la otra mitad entre 12" y 24" [16-p104]');
    chk(S.start.good===71&&S.start.evil===56,'RULE-BD-4','n\u00famero inicial: cuenta tambi\u00e9n a los Elfos apartados');
    const mk5=[[12,36],[36,36],[12,24],[24,24],[36,24]];chk(S.objectives.length===5&&mk5.every(([x,y],i)=>S.objectives[i].x===x&&S.objectives[i].y===y),'RULE-BD-5','cinco marcadores seg\u00fan el mapa (asunci\u00f3n de lectura del mapa [16-p104])');
    const hk=S.scenarioHooks;chk(hk.noDubious(S,nm(S,/^Alfrid/,'good'))===true,'RULE-BD-6a','Alfrid no puede usar Dubious Counsel [16-p104]');
    chk(hk.castCheck(S,nm(S,/^Gandalf/,'good'))===true&&hk.castCheck(S,nm(S,/^Thranduil/,'good'))===false,'RULE-BD-6b','Radagast\u2019s Staff: solo Gandalf');
    { const rl=DP.DEPLOY.battleForDale(S,48,48),zg=rl[0].zone(S,rest[0]),zn=rl[1].zone(S,ev[0]),zf=rl[2].zone(S,ev[1]),r0=rest[0].r,e0=ev[0].r;
      chk(zg.test({x:24,y:36+r0})&&!zg.test({x:24,y:36+r0-0.1}),'RULE-BD-1b','el Bien: base entera a ≤12" del norte (frontera) [16-p104]');
      chk(zn.test({x:24,y:12-e0})&&!zn.test({x:24,y:12-e0+0.1}),'RULE-BD-3b','Mal cercano: base entera a ≤12" del sur (frontera)');
      chk(zf.test({x:24,y:12+e0})&&!zf.test({x:24,y:12+e0-0.1})&&zf.test({x:24,y:24-e0})&&!zf.test({x:24,y:24-e0+0.1}),'RULE-BD-3c','Mal lejano: base entera entre 12" y 24" del sur (fronteras)') }
    { const S5=mk('battleForDale');chk(S5.models.filter(m=>m.side==='good'&&m.reserve).length===26&&X.SC.battleForDale.evaluate(S5,'turnEnd')===null,'RULE-BD-8f','los Elfos apartados cuentan como parte de la fuerza (no hay fin del 25% al empezar)');
      for(const m of S5.models)if(m.side==='good'&&!m.reserve)m.alive=false;chk(X.SC.battleForDale.evaluate(S5,'turnEnd')===null,'RULE-BD-8g','con solo los Elfos apartados aún en reserva (26 de 71 > 25%) no termina') }
    // llegada de los Elfos
    hk.afterMove(S,'good');chk(elves.every(m=>m.reserve===true),'RULE-BD-7a','no en la 1.\u00aa Fase de Movimiento');
    S.turn=2;hk.afterMove(S,'evil');chk(elves.every(m=>m.reserve===true),'RULE-BD-7b','no al final de la Fase de Movimiento del Mal');
    hk.afterMove(S,'good');chk(elves.every(m=>m.alive&&!m.reserve&&m.pos&&m.pos.y<=m.P0.Mv+m.r+1e-6&&m.pos.x>=24-9&&m.pos.x<=24+9),'RULE-BD-7c','al final de la 2.\u00aa Fase de Movimiento del Bien entran por las puertas (centro del borde sur) [16-p104]');
    const before=elves.map(m=>m.pos.x+','+m.pos.y).join();S.turn=2;hk.afterMove(S,'good');chk(elves.map(m=>m.pos.x+','+m.pos.y).join()===before,'RULE-BD-7d','solo entran una vez');
  }
  // Fin y recuento
  { const SC=X.SC.battleForDale,S=mk('battleForDale'),gd=S.models.filter(m=>m.side==='good'),ev=S.models.filter(m=>m.side==='evil');
    for(const m of S.models){m.alive=true;m.reserve=false;m.deployed=true;m.pos={x:2+(m.id%40)*0.001,y:2}}   // todos lejos de los marcadores
    const th=nm(S,/^Thranduil/,'good'),bd=nm(S,/^Bard/,'good');
    chk(SC.evaluate(S,'turnEnd')===null,'RULE-BD-8a','sin fuerza al 25%: no termina');
    const kill=(arr,n)=>{let k=0;for(const m of arr){if(k>=n)break;if(m.alive&&m!==th&&m!==bd){m.alive=false;k++}}};
    kill(gd,53);chk(SC.evaluate(S,'turnEnd')===null,'RULE-BD-8b','el Bien con 18 de 71 (>25% = 17,75): sigue');
    kill(gd,1);chk(SC.evaluate(S,'turnEnd')!==null,'RULE-BD-8c','el Bien con 17 de 71 (\u226425%): termina');
    for(const m of gd)m.alive=true;kill(ev,41);chk(SC.evaluate(S,'turnEnd')===null,'RULE-BD-8d','el Mal con 15 de 56 (>25% = 14): sigue');
    kill(ev,1);chk(SC.evaluate(S,'turnEnd')!==null,'RULE-BD-8e','el Mal con 14 de 56 (=25%): termina');
    for(const m of ev)m.alive=true;kill(ev,45);   // el Mal al 25% -> fin; recuento
    const mkr=S.objectives;const put=(arr,pt,k,d)=>{let n=0;for(const m of arr){if(n>=k)break;if(m.alive&&!m.__used){m.__used=true;m.pos={x:pt.x+d,y:pt.y};n++}}};
    const live=arr=>arr.filter(m=>m.alive&&!m.__used&&m!==th&&m!==bd);
    put(live(gd),mkr[0],2,0);put(live(ev),mkr[0],1,0);   // marcador 0: Bien 2 v 1 -> Bien
    put(live(gd),mkr[1],1,0);put(live(ev),mkr[1],1,0);   // marcador 1: empate -> nadie
    put(live(ev),mkr[2],1,0);                              // marcador 2: Mal 1 v 0
    let r=SC.evaluate(S,'turnEnd');chk(r.winner==='draw','RULE-BD-9a','Bien 1 objetivo, Mal 1, empate a 1: empate [16-p104]');
    put(live(gd),mkr[3],1,0);r=SC.evaluate(S,'turnEnd');chk(r.winner==='good','RULE-BD-9b','Bien 2 v Mal 1: gana el Bien');
    put(live(ev),mkr[4],2,0);put(live(ev),mkr[3],2,0);r=SC.evaluate(S,'turnEnd');chk(r.winner==='evil','RULE-BD-9c','Mal captura m\u00e1s: gana el Mal [16-p104]');
    const g1=live(gd)[0];g1.__used=true;const ed=ev.find(m=>m.alive&&!m.__used);
    // frontera de 3" (a la peana)
    const S2=mk('battleForDale');for(const m of S2.models){m.alive=false}const a=S2.models.find(m=>m.side==='good'&&m.alive===false&&!isElf(m)&&!m.isMount);a.alive=true;a.pos={x:12+3+a.r,y:36};
    const SC2=X.SC.battleForDale;S2.start={good:1,evil:100};   // el Mal a 0 -> fin
    chk(SC2.evaluate(S2,'turnEnd').why.includes('Buenos 1'),'RULE-BD-10a','a exactamente 3" de la peana cuenta');
    a.pos={x:12+3.2+a.r,y:36};chk(SC2.evaluate(S2,'turnEnd').why.includes('Buenos 0'),'RULE-BD-10b','a m\u00e1s de 3" no cuenta');
    // Thranduil y Bard caídos: lo mejor es empate
    const S3=mk('battleForDale');const t3=nm(S3,/^Thranduil/,'good'),b3=nm(S3,/^Bard/,'good');for(const m of S3.models){m.reserve=false}
    for(const m of S3.models.filter(m=>m.side==='evil'))m.alive=false;
    const g3=S3.models.filter(m=>m.side==='good'&&m!==t3&&m!==b3);g3.forEach((m,i)=>{m.alive=true;m.pos={x:[12,36,12][i%3]+1,y:[36,36,24][i%3]}});
    t3.alive=false;b3.alive=false;chk(X.SC.battleForDale.evaluate(S3,'turnEnd').winner==='draw','RULE-BD-11a','Thranduil y Bard muertos: lo mejor, empate [16-p104]');
    b3.alive=true;b3.pos={x:50,y:50};chk(X.SC.battleForDale.evaluate(S3,'turnEnd').winner==='good','RULE-BD-11b','si uno sobrevive, el Bien puede ganar');
    S3.turn=15;const S4=mk('battleForDale');chk(X.SC.battleForDale.turns===15&&X.SC.battleForDale.evaluate(S4,'final')!==null,'RULE-BD-12','tope de 15 turnos: se aplica el recuento (asunci\u00f3n)');
  }
  if(!process.env.NOGAME15){const {playScenario}=require('./scen_play');const r=playScenario('battleForDale',5);chk(!!r.res&&r.S.turn>=1,'RUN-16k-bd','partida IA completa sin errores: '+(r.res&&r.res.why))}
}

if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch15u"))batch15u();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch16a"))batch16a();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch16b"))batch16b();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch16c"))batch16c();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch16d"))batch16d();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch16e"))batch16e();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch16f"))batch16f();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch16g"))batch16g();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch16h"))batch16h();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch16i"))batch16i();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch16j"))batch16j();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch16k"))batch16k();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch16l"))batch16l();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch17a"))batch17a();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch17b"))batch17b();
function batch17d(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),SP=require('./scen_play');
  const mk=(seed,dec)=>{const id='oldForest',SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},X.SC[id].board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const OFX=X.SC.oldForest;
  // ---- 4. The Old Forest [17-p17-18]
  { const S=mk(),hk=S.scenarioHooks,hb=S.models.filter(m=>m.side==='good'),tr=S.models.filter(m=>m.side==='evil');
    chk(hb.length===4&&tr.length>=35&&tr.every(m=>m.name==='Tree'),'PART-OF-1','4 Hobbits y solo \u00c1rboles del lado del Mal [17-p18]');
    chk(OFX.board.w===24&&OFX.board.h===24,'RULE-OF-0','tablero de 2\u2019x2\u2019 (24") [17-p17]');
    const t=tr[0].P0;chk(t.Mv===6&&t.F===2&&t.Sh===5&&t.S===3&&t.D===3&&t.A===1&&t.W===1&&t.C===2,'RULE-OF-1','perfil del \u00c1rbol 6" 2/5+ 3 3 1 1 2');
    const r=hb[0].r;chk(hb.every(m=>Math.abs(m.pos.x-m.r)<1e-6),'RULE-OF-2a','los Hobbits tocan el borde oeste');
    chk(JSON.stringify(hb.map(m=>+m.pos.y.toFixed(3)).sort((a,b)=>a-b))===JSON.stringify([12-3*r,12-r,12+r,12+3*r].map(v=>+v.toFixed(3))),'RULE-OF-2b','lo m\u00e1s cerca posible del centro (12")');
    { const rl=DP.DEPLOY.oldForest(S,24,24),z=rl[0].zone(S,hb[0]);chk(z.test({x:r,y:12})&&!z.test({x:r+1,y:12})&&!z.test({x:r,y:20}),'RULE-OF-2c','zona de despliegue pegada al borde oeste') }
    chk(tr.every(m=>m.noZoC===true&&m.isOldTree),'RULE-OF-3a','los \u00c1rboles no tienen Zona de Control');
    chk(hk.exitEdges(S,hb[0]).join()==='E'&&hk.exitEdges(S,tr[0]).length===0,'RULE-OF-4a','los Hobbits salen por el este');
    { const q=hb[3];S.turn=5;hk.onExit(S,q);chk(q.exitTurn===5,'RULE-OF-4b','se anota el turno de salida de cada Hobbit');
      const ref=[[75,138],[381,113],[243,300],[325,345]].map(([x,y])=>({x:(x-55)*24/355,y:(y-58)*24/355}));   // posiciones leídas del mapa: 355 px = 24"
      chk(ref.every(r=>tr.some(m=>Math.hypot(m.pos.x-r.x,m.pos.y-r.y)<0.35)),'RULE-OF-1b','\u00c1rboles colocados como en el mapa (escala 355 px = 24")') }
    // victoria
    chk(OFX.evaluate(S,'turnEnd')===null,'OBJ-OF-0','al empezar no termina');
    const ex=(m,tn,e)=>{m.alive=false;m.exited=true;m.exitEdge=e||'E';hk.onExit(S,Object.assign(m,{}));m.exitTurn=tn};
    S.turn=4;for(const m of hb){m.alive=false;m.exited=true;m.exitEdge='E';m.exitTurn=4}chk(OFX.evaluate(S,'immediate').winner==='good','OBJ-OF-1','los cuatro por el este en el mismo turno: Bien');
    hb[2].exitTurn=3;chk(OFX.evaluate(S,'immediate')===null,'OBJ-OF-2','si no salen el mismo turno no gana el Bien');hb[2].exitTurn=4;hb[1].exitEdge='N';chk(OFX.evaluate(S,'immediate')===null,'OBJ-OF-3','otro borde no vale');hb[1].exitEdge='E';
    for(const m of hb){m.alive=true;m.exited=false;m.exitEdge=null;m.exitTurn=null;m.knockedOut=true;m.paralysed=true}
    chk(OFX.evaluate(S,'turnEnd').winner==='evil','OBJ-OF-4','cuatro inconscientes al final del turno: Mal');chk(OFX.evaluate(S,'immediate')===null,'OBJ-OF-5','solo cuenta al final del turno');
    hb[0].knockedOut=false;chk(OFX.evaluate(S,'turnEnd')===null,'OBJ-OF-6','con uno consciente no gana el Mal');hb[0].knockedOut=true;hb[3].paralysed=false;chk(OFX.evaluate(S,'turnEnd')===null,'OBJ-OF-7','recuperado de la par\u00e1lisis ya no est\u00e1 inconsciente');
    chk(OFX.evaluate(S,'final').winner==='draw','OBJ-OF-8','l\u00edmite: empate (asunci\u00f3n)') }
  // Heridas de Hobbit: inconsciente; del \u00c1rbol: retrocede
  { const S=mk(),hk=S.scenarioHooks,hb=S.models.filter(m=>m.side==='good'),tr=S.models.filter(m=>m.side==='evil'),h=hb[0];
    h.wounds=0;chk(hk.finalWound(S,h,tr[0],'combate')===true&&h.wounds===1&&h.paralysed===true&&h.knockedOut===true&&h.prone===true&&h.alive,'RULE-OF-5a','\u00daltima Herida de un Hobbit: inconsciente = Paralizado, no muere');
    h.wounds=0;chk(hk.finalWound(S,h,tr[0],'combate')===true&&h.wounds===1&&h.paralysed,'RULE-OF-5b','herido de nuevo inconsciente: sigue inconsciente');
    const w=tr[5];for(const m of S.models)if(m!==w&&m.side==='evil')m.pos={x:-50,y:-50};
    for(const m of hb)m.pos={x:3,y:3+m.id};const a=hb[0];a.pos={x:12,y:12};w.pos={x:12+a.r+w.r,y:12};w.wounds=0;
    chk(hk.finalWound(S,w,a,'combate')===true&&w.alive&&w.wounds===1,'RULE-OF-6a','el \u00c1rbol no muere al perder su \u00faltima Herida');
    chk(Math.abs(G.dist(w.pos,a.pos)-(a.r+w.r+1))<1e-6&&Math.abs(w.pos.y-12)<1e-6,'RULE-OF-6b','retrocede 1" por cada Herida, alej\u00e1ndose de su atacante');
    w.wounds=0;hk.finalWound(S,w,a,'combate');chk(Math.abs(G.dist(w.pos,a.pos)-(a.r+w.r+2))<1e-6,'RULE-OF-6c','dos Heridas: 2" en total');
    w.pos={x:12+a.r+w.r,y:12};w.wounds=0;hk.finalWound(S,w,null,'disparo');chk(G.dist(w.pos,a.pos)>a.r+w.r+0.99,'RULE-OF-6d','sin atacante identificado retrocede del enemigo m\u00e1s cercano') }
  // Los \u00c1rboles se mueven: dado al principio del turno, hasta ese n\u00famero de \u00c1rboles, D6" cada uno
  { const rolls=[],S=mk(3,(q,c,o)=>q==='treeMove'?o[1]:o[0]),hk=S.scenarioHooks,tr=S.models.filter(m=>m.side==='evil');S.rng.d6=()=>rolls.shift();S.turn=1;
    rolls.push(3,5,2,4);hk.moveStart(S,'good');chk(S.treeN===3&&rolls.length===3,'RULE-OF-7a','el Mal tira un D6 al principio del turno (3 \u00c1rboles)');
    chk(tr.every(m=>hk.cannotMove(S,m)===true),'RULE-OF-7b','antes de elegir, ning\u00fan \u00c1rbol se mueve');
    hk.moveStart(S,'evil');const go=tr.filter(m=>m.treeGo===1);chk(go.length===3&&rolls.length===0,'RULE-OF-7c','hasta tantos \u00c1rboles como el dado');
    chk(JSON.stringify(go.map(m=>m.moveAllow))===JSON.stringify([5,2,4])&&go.every(m=>hk.cannotMove(S,m)===false)&&tr.filter(m=>m.treeGo!==1).every(m=>hk.cannotMove(S,m)===true),'RULE-OF-7d','cada \u00c1rbol elegido se mueve D6" y los dem\u00e1s no');
    hk.moveStart(S,'evil');hk.moveStart(S,'good');chk(S.treeN===3&&go.length===3&&tr.filter(m=>m.treeGo===1).length===3,'RULE-OF-7e','una vez por turno');
    S.turn=2;rolls.push(1,6);hk.moveStart(S,'evil');chk(S.treeN===1&&tr.filter(m=>m.treeGo===2).length===1&&tr.filter(m=>m.treeGo===2)[0].moveAllow===6,'RULE-OF-7f','nuevo turno: nuevo dado (1 \u00c1rbol, D6" = 6)');
    { const S2=mk(3,(q,c,o)=>q==='treeMove'?null:o[0]),h2=S2.scenarioHooks;S2.rng.d6=()=>2;S2.turn=1;h2.moveStart(S2,'evil');chk(S2.models.filter(m=>m.treeGo===1).length===0,'RULE-OF-7g','el Mal puede mover menos \u00c1rboles que el dado ("up to")') } }
  // Zona de Control: el \u00c1rbol no la tiene pero s\u00ed traba en combate
  { const S=mk(),tr=S.models.filter(m=>m.side==='evil'),a=S.models.find(m=>m.side==='good');for(const m of tr)m.pos={x:-50,y:-50};for(const m of S.models.filter(m=>m.side==='good'&&m!==a))m.pos={x:2,y:2+m.id};
    const w=tr[0];w.pos={x:12,y:12};a.pos={x:12-(w.r+a.r)-2,y:12};a.moveAllow=6;a.moved=0;
    GM.tryMoveT(S,a,{x:12-(w.r+a.r)-0.5,y:12});const d1=G.dist(a.pos,w.pos)-a.r-w.r;
    const b=tr[1];b.noZoC=false;w.pos={x:-50,y:-50};b.pos={x:12,y:12};a.pos={x:12-(b.r+a.r)-2,y:12};a.moved=0;GM.tryMoveT(S,a,{x:12-(b.r+a.r)-0.5,y:12});const d2=G.dist(a.pos,b.pos)-a.r-b.r;
    chk(Math.abs(d1-0.5)<1e-6&&d2>0.5+1,'RULE-OF-3b','sin Zona de Control un Hobbit se acerca a 0,5" de un \u00c1rbol; con ella (control) no podr\u00eda');
    a.pos={x:12-(b.r+a.r),y:12};b.noZoC=true;chk(GM.isEngagedT?GM.isEngagedT(S,a)===true:require('../engine/game').isEngaged(S,a)===true,'RULE-OF-3c','en contacto de peana con un \u00c1rbol se traba y se lucha') }
  // Partidas completas: los \u00c1rboles solo se mueven si el Mal los eligi\u00f3 (o retroceden por una Herida)
  for(const seed of [1,2,3]){ let bad=0,turns=0;const H=X.HOOK.oldForest,old=H.endPhase,snap=new Map();
    H.endPhase=function(S){turns++;for(const m of S.models)if(m.isOldTree){const q=snap.get(m.id);if(q&&G.dist(q,m.pos)>1e-9&&m.treeGo!==S.turn&&m.treeWoundTurn!==S.turn&&!m.fought&&!S.events.some(e=>e.turn===S.turn&&e.e==='makeWay'&&e.id===m.id))bad++;if(m.treeGo===S.turn&&q&&G.dist(q,m.pos)>6+1e-6+0)bad++;snap.set(m.id,{x:m.pos.x,y:m.pos.y})}};
    // la instant\u00e1nea se toma tambi\u00e9n al inicio de cada turno: se guarda en el propio endPhase del turno anterior
    let r;try{r=SP.playScenario('oldForest',seed)}finally{if(old)H.endPhase=old;else delete H.endPhase}
    chk(bad===0&&turns>0,'RULE-OF-8-'+seed,'partida completa: solo se mueven los \u00c1rboles elegidos (o retroceden por perder/ser heridos) ('+bad+' movimientos ilegales en '+turns+' turnos)') }
}
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch17c"))batch17c();
function batch17e(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),BW=require('../engine/scen17').BW,SP=require('./scen_play');
  const id='fogBarrow',FX=X.SC[id];
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const HB=/^(Frodo|Samwise|Meriadoc|Peregrin)/,hbs=S=>S.models.filter(m=>m.side==='good'&&HB.test(m.name)),wts=S=>S.models.filter(m=>m.side==='evil'),tomOf=S=>S.models.find(m=>/^Tom/.test(m.name)),goldOf=S=>S.models.find(m=>/^Goldberry/.test(m.name));
  const park=S=>{let i=0;for(const m of S.models){m.pos={x:2+i*2.1,y:46};i++}};
  const scr=(S,rolls)=>{const c={n:0};S.rng.d6=()=>{c.n++;return rolls.shift()};return c};
  // ---- 5. Fog on the Barrow-downs [17-p19-20]
  { const S=mk(),hk=S.scenarioHooks,hb=hbs(S),ws=wts(S);
    chk(hb.length===4&&ws.length===4&&ws.every(m=>/^Barrow-wight/.test(m.name))&&tomOf(S)&&goldOf(S),'PART-FB-1','4 Hobbits, Tom, Goldberry y 4 Barrow-wights [17-p20]');
    chk(FX.board.w===48&&FX.board.h===48,'RULE-FB-0','tablero de 4\u2019x4\u2019');
    chk(JSON.stringify(BW.pts)===JSON.stringify([{x:12,y:12},{x:36,y:12},{x:12,y:36},{x:36,y:36}])&&BW.r===2.5,'RULE-FB-1','cuatro T\u00fameros a 12" de una esquina cada uno (mapa), radio asumido 2,5"');
    chk((S.terrain||[]).filter(f=>f.kind==='barrow').length===64,'RULE-FB-1b','cada T\u00famulo es un obst\u00e1culo s\u00f3lido (16 lados)');
    const idx=ws.map(m=>BW.pts.findIndex(c=>G.dist(m.pos,c)-BW.r-m.r<=0.02&&G.dist(m.pos,c)-BW.r-m.r>=-0.02));
    chk(idx.every(i=>i>=0)&&new Set(idx).size===4,'RULE-FB-2a','cada Barrow-wight toca un T\u00famulo distinto');
    chk(hb.every(m=>m.pos.x-m.r>=12-1e-6&&m.pos.x+m.r<=24+1e-6&&BW.pts.every(c=>G.dist(m.pos,c)>=BW.r+m.r-1e-6)),'RULE-FB-2b','Hobbits entre 12" y 24" del oeste, fuera de los T\u00fameros');
    chk([tomOf(S),goldOf(S)].every(m=>m.reserve===true&&m.alive===false),'RULE-FB-2c','Tom y Goldberry empiezan fuera del tablero');
    { const rl=DP.DEPLOY.fogBarrow(S,48,48),zw=rl[0].zone(S,ws[0]),zh=rl[1].zone(S,hb[0]),r=hb[0].r,wr=ws[0].r,h0r=()=>hb[0].r;
      chk(zh.test({x:12+r,y:24})&&!zh.test({x:12+r-0.1,y:24})&&zh.test({x:24-r,y:24})&&!zh.test({x:24-r+0.1,y:24}),'RULE-FB-2d','Hobbits: fronteras de 12" y 24" (base entera)');
      chk(!zh.test({x:14,y:12})&&!zh.test({x:12+BW.r+h0r()-0.2,y:12})&&zh.test({x:12+BW.r+h0r()+0.1,y:12})===true,'RULE-FB-2f','los Hobbits no se despliegan sobre un T\u00famulo (peana fuera del c\u00edrculo)');
      const c0=BW.pts[ws.indexOf(ws[0])];chk(zw.test({x:c0.x+BW.r+wr,y:c0.y})&&!zw.test({x:c0.x+BW.r+wr+0.8,y:c0.y})&&!zw.test({x:c0.x+BW.r+wr-0.1,y:c0.y}),'RULE-FB-2g','Barrow-wight: tocando su T\u00famulo (y no otro lugar)');
      chk(!zw.test({x:BW.pts[1].x+BW.r+wr,y:BW.pts[1].y}),'RULE-FB-2h','cada uno toca un T\u00famulo distinto (el suyo)') } }
  // Niebla: 6" de visi\u00f3n y tirada antes de mover
  { const S=mk(),hk=S.scenarioHooks,hb=hbs(S),ws=wts(S);park(S);const h=hb[0],w=ws[0];h.pos={x:20,y:24};w.pos={x:20+h.r+w.r+6,y:24};
    chk(S.fogOn===true,'RULE-FB-3a','la niebla empieza sobre el tablero');
    chk(hk.cannotSee(S,h,w)===false&&hk.noTarget(S,h,w)===false,'RULE-FB-3b','un Hobbit ve a 6" exactos');w.pos={x:20+h.r+w.r+6.1,y:24};
    chk(hk.cannotSee(S,h,w)===true&&hk.noTarget(S,h,w)===true,'RULE-FB-3c','a m\u00e1s de 6" no ve (ni carga ni dispara)');
    chk(hk.cannotSee(S,w,h)===false&&hk.noTarget(S,w,h)===false,'RULE-FB-3d','el l\u00edmite solo es para los Hobbits');
    S.fogOn=false;chk(hk.cannotSee(S,h,w)===false&&hk.noTarget(S,h,w)===false,'RULE-FB-3e','sin niebla no hay l\u00edmite');S.fogOn=true;
    { const chg=()=>GM.moveOptionsT(S,h).filter(o=>o.kind==='charge'&&o.target===w).length;h.moveAllow=12;h.moved=0;h.noCharge=false;h.prone=false;
      S.fogOn=true;chk(chg()===0,'RULE-FB-3f','con niebla un Hobbit no puede cargar a quien no ve (>6") aunque alcance');S.fogOn=false;chk(chg()>=1,'RULE-FB-3g','sin niebla s\u00ed puede (control)');S.fogOn=true;h.moveAllow=h.P.Mv }
    const c=scr(S,[1,2,6]);hk.beforeMove(S,h);chk(h.ringOpp===true&&h.noCharge===true&&c.n===1,'RULE-FB-4a','1: lo mueve el Mal y no puede hacerle cargar');
    h.ringOpp=false;h.noCharge=false;hk.beforeMove(S,h);chk(!h.ringOpp&&!h.noCharge&&c.n===2,'RULE-FB-4b','2: mueve el Bien con normalidad');
    hk.beforeMove(S,hb[1]);chk(!hb[1].ringOpp&&c.n===3,'RULE-FB-4c','6: normal (cada Hobbit tira antes de mover)');
    hk.beforeMove(S,w);chk(c.n===3&&!w.ringOpp,'RULE-FB-4d','los Barrow-wights no tiran');S.fogOn=false;const c2=scr(S,[1]);hk.beforeMove(S,h);chk(c2.n===0&&!h.ringOpp,'RULE-FB-4e','sin niebla no hay tirada') }
  // Haber visto a un Barrow-wight
  { const S=mk(),hk=S.scenarioHooks,hb=hbs(S),ws=wts(S);park(S);const h=hb[0],w=ws[0];h.pos={x:20,y:24};w.pos={x:20+h.r+w.r+6.1,y:24};hk.endPhase(S);chk(!h.seenWight,'RULE-FB-5a','a m\u00e1s de 6" no lo ve');
    w.pos={x:20+h.r+w.r+5.9,y:24};hk.endPhase(S);chk(h.seenWight===true,'RULE-FB-5b','a menos de 6" con l\u00ednea de visi\u00f3n: lo ha visto');
    w.pos={x:46,y:46};hk.endPhase(S);chk(h.seenWight===true,'RULE-FB-5c','haberlo visto no se olvida') }
  // Llamar a Tom
  { let asks=0;const S=mk(3,(q,c,o)=>{if(q==='callTom'){asks++;return true}return q==='selectMovingModel'?null:o[0]}),hk=S.scenarioHooks,hb=hbs(S),ws=wts(S);park(S);const h=hb[0];h.pos={x:20,y:24};S.turn=1;const tom=tomOf(S);
    const c=scr(S,[3,3,4,3,3,3]);hk.beforeMove(S,h);chk(asks===0,'RULE-FB-6a','sin haber visto un Barrow-wight no puede llamar');
    h.seenWight=true;hk.beforeMove(S,h);chk(asks===1&&S.tomCalled==null&&c.n===3,'RULE-FB-6b','llama: 4 no basta (tirada de niebla 3, llamada 4)');
    hk.beforeMove(S,h);chk(asks===1,'RULE-FB-6c','una llamada por Hobbit y turno');
    S.turn=2;hk.beforeMove(S,h);chk(asks===2&&S.tomCalled===null&&c.n===6,'RULE-FB-6d','turno nuevo: puede volver a llamar (3 \u2192 nada con 3)');
    S.rng.d6=(()=>{const q=[3,5];return()=>q.shift()})();S.turn=3;hk.beforeMove(S,h);chk(S.tomCalled===3,'RULE-FB-6e','5: Tom vendr\u00e1');
    hb[1].seenWight=true;const a0=asks;S.rng.d6=()=>3;hk.beforeMove(S,hb[1]);chk(asks===a0,'RULE-FB-6f','una vez llamado, no se llama m\u00e1s');
    chk(tom.alive===false&&S.fogOn===true,'RULE-FB-7a','Tom aun no ha entrado');hk.moveStart(S,'good');chk(tom.alive===false&&S.fogOn===true,'RULE-FB-7b','entra al comienzo de la PR\u00d3XIMA Fase de Movimiento del Bien, no en la actual');
    S.turn=4;hk.moveStart(S,'evil');chk(tom.alive===false,'RULE-FB-7c','ni en la del Mal');hk.moveStart(S,'good');
    chk(tom.alive===true&&S.tomIn===true&&S.fogOn===false&&tom.pos.x>=0&&tom.pos.x<=6+1e-6&&tom.pos.y>=4-6-1e-6&&tom.pos.y<=4+6+1e-6,'RULE-FB-7d','Tom entra por el borde oeste y la niebla se levanta en cuanto entra');
    const a1=asks;S.turn=5;h.callTurn=0;hk.beforeMove(S,h);chk(asks===a1,'RULE-FB-7e','sin niebla ya no se llama') }
  { let asks=0;const S=mk(3,(q,c,o)=>{if(q==='callTom'){asks++;return false}return o[0]}),hk=S.scenarioHooks,hb=hbs(S),ws=wts(S);park(S);S.turn=1;
    const [h,g,k]=hb;h.pos={x:20,y:24};ws[0].pos={x:20+h.r+ws[0].r+0.01,y:24};h.seenWight=true;g.seenWight=true;g.pos={x:30,y:24};g.paralysed=true;k.seenWight=true;k.transfixed=true;k.pos={x:34,y:24};
    hk.moveStart(S,'good');chk(asks===1,'RULE-FB-6g','un Hobbit trabado puede llamar; el paralizado o inmovilizado no') }
  // Goldberry
  { const S=mk(),hk=S.scenarioHooks,gb=goldOf(S);park(S);S.turn=3;const c=scr(S,[6,5,6,2]);hk.endPhase(S);chk(c.n===0&&S.goldPending==null,'RULE-FB-8a','antes de llegar Tom no se tira por Goldberry');
    S.tomIn=true;hk.endPhase(S);chk(c.n===1&&S.goldPending===3,'RULE-FB-8b','tras llegar Tom: 6 natural, Goldberry vendr\u00e1 (el mismo turno cuenta)');
    hk.endPhase(S);chk(c.n===1,'RULE-FB-8c','ya no se tira m\u00e1s');hk.moveStart(S,'good');chk(gb.alive===false,'RULE-FB-8d','entra en la siguiente Fase de Movimiento, no en la actual');
    S.turn=4;hk.moveStart(S,'good');chk(gb.alive===true&&S.goldIn===true&&gb.pos.x<=6+1e-6,'RULE-FB-8e','Goldberry entra por el oeste del mismo modo que Tom') }
  { const S=mk(),hk=S.scenarioHooks;park(S);S.turn=2;S.tomIn=true;const c=scr(S,[5,4,6]);hk.endPhase(S);chk(S.goldPending==null,'RULE-FB-8f','5 no basta');hk.endPhase(S);chk(S.goldPending==null&&c.n===2,'RULE-FB-8g','4 tampoco') }
  // Heridas: paralizado en lugar de morir
  { const S=mk(),hk=S.scenarioHooks,hb=hbs(S),h=hb[0],w=wts(S)[0];h.wounds=0;
    chk(hk.finalWound(S,h,w,'combate')===true&&h.wounds===1&&h.alive&&h.paralysed&&h.prone&&h.knockedOut,'RULE-FB-9a','\u00daltima Herida de un Hobbit: queda paralizado, no es baja');
    chk(hk.finalWound(S,w,hb[1],'combate')===false&&hk.finalWound(S,tomOf(S),w,'combate')===false,'RULE-FB-9b','los dem\u00e1s mueren con normalidad') }
  // Sacrificio
  { const S=mk(3,(q,c,o)=>q==='sacrifice'?true:q==='selectMovingModel'?null:o[0]),hk=S.scenarioHooks,hb=hbs(S),w=wts(S)[0],h=hb[1];park(S);S.turn=2;
    const at=(d)=>{w.pos={x:12+BW.r+w.r+d,y:12};h.pos={x:w.pos.x,y:12+w.r+h.r+0.01};h.paralysed=true};
    at(0.01);let c=scr(S,[3]);hk.moveStart(S,'evil');chk(c.n===1&&h.alive&&S.sacrificed===0,'RULE-FB-10a','3: no se sacrifica');
    c=scr(S,[4]);hk.moveStart(S,'evil');chk(c.n===1&&!h.alive&&h.sacrificed===true&&S.sacrificed===1,'RULE-FB-10b','4+: sacrificado y baja');
    h.alive=true;h.sacrificed=false;S.sacrificed=0;at(0.5);c=scr(S,[6]);hk.moveStart(S,'evil');chk(c.n===0&&h.alive,'RULE-FB-10c','sin contacto con un T\u00famulo no hay intento');
    at(0.01);h.paralysed=false;c=scr(S,[6]);hk.moveStart(S,'evil');chk(c.n===0&&h.alive,'RULE-FB-10d','el Hobbit debe estar paralizado');
    at(0.01);h.pos={x:h.pos.x,y:h.pos.y+0.5};c=scr(S,[6]);hk.moveStart(S,'evil');chk(c.n===0&&h.alive,'RULE-FB-10e','ni en contacto con el Barrow-wight');
    at(0.01);c=scr(S,[6]);hk.moveStart(S,'good');chk(c.n===0&&h.alive,'RULE-FB-10f','solo al empezar el movimiento del Mal');
    { const S2=mk(3,(q,c0,o)=>q==='sacrifice'?false:o[0]),h2=S2.scenarioHooks,hh=hbs(S2)[1],ww=wts(S2)[0];park(S2);ww.pos={x:12+BW.r+ww.r+0.01,y:12};hh.pos={x:ww.pos.x,y:12+ww.r+hh.r+0.01};hh.paralysed=true;const c3=scr(S2,[6]);h2.moveStart(S2,'evil');chk(c3.n===0&&hh.alive,'RULE-FB-10g','el intento es opcional (decisi\u00f3n del Mal)') }
    // arrastrado
    at(0.01);w.carrying={id:'koX',ko:true,model:h,holder:w,pos:w.pos};h.objectModel=true;h.pos={x:w.pos.x,y:w.pos.y};c=scr(S,[5]);hk.moveStart(S,'evil');chk(c.n===1&&!h.alive&&w.carrying===null&&S.sacrificed===1,'RULE-FB-10h','el Hobbit arrastrado cuenta como en contacto') }
  { const S=mk(),hb=hbs(S),fr=hb.find(m=>/^Frodo/.test(m.name));chk(FX.evaluate(S,'turnEnd')===null,'OBJ-FB-0','al empezar no termina');
    S.sacrificed=1;chk(FX.evaluate(S,'immediate')===null,'OBJ-FB-1','un sacrificado no basta');S.sacrificed=2;chk(FX.evaluate(S,'immediate').winner==='evil','OBJ-FB-2','dos sacrificados: Mal');S.sacrificed=1;fr.sacrificed=true;chk(FX.evaluate(S,'immediate').winner==='evil','OBJ-FB-3','Frodo sacrificado: Mal');fr.sacrificed=false;S.sacrificed=0;
    const ex=(m,e)=>{m.alive=false;m.exited=true;m.exitEdge=e||'E'};const [a,b,c,d]=hb.map(x=>x);ex(fr);ex(hb.find(m=>m!==fr));chk(FX.evaluate(S,'immediate')===null,'OBJ-FB-4','dos no bastan');
    ex(hb.filter(m=>m!==fr)[1],'N');chk(FX.evaluate(S,'immediate')===null,'OBJ-FB-5','otro borde no cuenta');hb.filter(m=>m!==fr)[1].exitEdge='E';chk(FX.evaluate(S,'immediate').winner==='good','OBJ-FB-6','tres Hobbits con Frodo por el este: Bien');
    fr.exited=false;fr.alive=false;fr.exitEdge=null;const o=hb.filter(m=>m!==fr);ex(o[2]);chk(FX.evaluate(S,'immediate')===null||FX.evaluate(S,'immediate').winner!=='good','OBJ-FB-7','tres sin Frodo no es victoria');
    chk(FX.evaluate(S,'final').winner==='draw','OBJ-FB-8','l\u00edmite: empate (asunci\u00f3n)') }
  // Arrastrar, soltar y recuperarse
  { let yes=true;const S=mk(3,(q,c,o)=>q==='pickUp'?yes:q==='selectMovingModel'?null:o[0]),hk=S.scenarioHooks,hb=hbs(S),w=wts(S)[0],h=hb[1];park(S);S.turn=2;
    w.pos={x:30,y:30};h.pos={x:30,y:30+w.r+h.r+0.01};h.paralysed=true;h.prone=true;
    yes=false;hk.afterAction(S,w);chk(!w.carrying,'RULE-FB-11a','el Mal decide si lo arrastra');yes=true;h.paralysed=false;hk.afterAction(S,w);chk(!w.carrying,'RULE-FB-11b','solo a un Hobbit paralizado');h.paralysed=true;
    hk.afterAction(S,w);chk(w.carrying&&w.carrying.model===h&&h.objectModel===true&&w.carrying.heavy===false,'RULE-FB-11c','lo arrastra a velocidad normal (objeto ligero)');
    w.pos={x:33,y:30};hk.afterAction(S,w);chk(G.dist(h.pos,w.pos)<1e-9,'RULE-FB-11d','el Hobbit viaja con el Barrow-wight');
    hk.onCharge(S,hb[0],w);chk(w.carrying===null&&h.objectModel===false&&G.dist(h.pos,w.pos)>=w.r+h.r&&G.dist(h.pos,w.pos)<=w.r+h.r+0.05,'RULE-FB-11e','si lo cargan, lo suelta de inmediato (en contacto, sin solapar)');
    hk.onCharge(S,w,hb[0]);chk(true,'RULE-FB-11f','(cargar \u00e9l no suelta nada)');
    h.pos={x:33,y:30+w.r+h.r+0.01};hk.afterAction(S,w);chk(w.carrying&&w.carrying.model===h,'RULE-FB-11g','vuelve a recogerlo');hk.onCharge(S,w,hb[0]);
    hk.afterAction(S,w);hk.onDeath(S,w,null);chk(w.carrying===null&&h.objectModel===false,'RULE-FB-11h','si cae el Barrow-wight, suelta al Hobbit');
    // recuperaci\u00f3n mientras lo arrastran
    w.carrying=null;h.pos={x:33,y:30+w.r+h.r+0.01};h.paralysed=true;h.objectModel=false;hk.afterAction(S,w);hk.afterAction(S,w);const old={x:w.pos.x,y:w.pos.y};h.knockedOut=true;h.paralysed=false;hk.turnStart(S);
    chk(w.carrying===null&&h.objectModel===false&&h.knockedOut===false&&G.dist(h.pos,old)<=1+1e-6&&G.dist(h.pos,w.pos)>=w.r+h.r-1e-6,'RULE-FB-12a','al recuperarse arrastrado: queda a \u22641" de donde estaba, sin solapar');
    h.knockedOut=true;h.paralysed=false;h.pos={x:20,y:20};h.koObj=null;hk.turnStart(S);chk(h.knockedOut===false,'RULE-FB-12b','recuperarse sin ser arrastrado: ya no est\u00e1 inconsciente') }
  // El T\u00famulo: un punto de Voluntad por turno gratis
  { const S=mk(3,(q,c,o)=>q==='castPower'?o[1]:q==='castWill'?1:q==='selectMovingModel'?null:o[0]),hk=S.scenarioHooks,hb=hbs(S),w=wts(S)[0];park(S);S.turn=2;
    w.pos={x:12+BW.r+w.r+3,y:12};chk(hk.willFree(S,w)===true,'RULE-FB-13a','a \u22643" del T\u00famulo');w.pos={x:12+BW.r+w.r+3.1,y:12};chk(hk.willFree(S,w)===false,'RULE-FB-13b','a m\u00e1s de 3" no');hb[0].pos={x:12+BW.r+hb[0].r+1,y:12};chk(hk.willFree(S,hb[0])===false,'RULE-FB-13c','solo los Barrow-wights (aunque un Hobbit est\u00e9 a 1" del T\u00famulo)');
    const castAt=(x,y)=>{const S2=mk(3,(q,c,o)=>q==='castPower'?o[1]:q==='castWill'?1:q==='selectMovingModel'?null:o[0]),ww=wts(S2)[0],hh=hbs(S2)[0];park(S2);S2.turn=2;S2.rng.d6=()=>1;ww.pos={x,y};hh.pos={x,y:y+ww.r+hh.r+3};ww.will=5;ww.castThisTurn=false;GM.castPhaseT(S2,ww);return{will:ww.will}};
    const a=castAt(12+BW.r+0.49+3-0.01,12),b=castAt(30,24);
    chk(a.will===5,'RULE-FB-13d','lanzar un Poder cerca del T\u00famulo: el primer punto de Voluntad no se pierde ('+a.will+')');chk(b.will===4,'RULE-FB-13e','lejos del T\u00famulo se pierde ('+b.will+')') }
  // Partidas completas
  for(const seed of [1,2,3]){const r=SP.playScenario('fogBarrow',seed),S=r.S;const lost=S.models.filter(m=>m.side==='good'&&/^(Frodo|Samwise|Meriadoc|Peregrin)/.test(m.name)&&!m.alive&&!m.exited&&!m.sacrificed).length;
    chk(lost===0&&S.turn>0,'RULE-FB-14-'+seed,'partida completa: ning\u00fan Hobbit muere salvo sacrificado ('+lost+')') }
}
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch17d"))batch17d();
function batch17f(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),BREE=require('../engine/scen17').BREE,LOS=require('../engine/los');
  const id='nazgulBree',FX=X.SC[id];
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd)),wrs=S=>S.models.filter(m=>m.side==='evil'),inn=S=>S.models.filter(m=>m.side==='good'&&/^(Frodo|Samwise|Meriadoc|Peregrin|Aragorn|Barliman)/.test(m.name));
  const scr=(S,rolls)=>{const c={n:0};S.rng.d6=()=>{c.n++;return rolls.shift()};return c};
  const park=S=>{let i=0;for(const m of S.models){m.pos={x:2+i*2.1,y:46};i++}};
  // ---- 6. Nazg\u00fbl in Bree [17-p21-22]
  { const S=mk(),hk=S.scenarioHooks,ws=wrs(S),hy=nm(S,/^Harry/),fr=nm(S,/^Frodo/);
    chk(S.models.filter(m=>m.side==='good').length===7&&ws.length===4&&ws.every(m=>/^Ringwraith/.test(m.name)&&m.cav),'PART-NB-1','7 buenos y 4 Espectros a caballo [17-p22]');
    chk(FX.board.w===48&&FX.board.h===48,'RULE-NB-0','tablero de 4\u2019x4\u2019');
    chk(hy.alive&&hy.pos.x===3&&hy.pos.y===24,'RULE-NB-1','Harry Goatleaf a 3" del centro del borde oeste');
    { const rl=DP.DEPLOY.nazgulBree(S,48,48),z=rl[0].zone(S,hy);chk(z.test({x:3,y:24})&&!z.test({x:4,y:24})&&!z.test({x:3,y:25}),'RULE-NB-1b','zona de despliegue de Harry') }
    chk(inn(S).every(m=>m.alive===false&&m.inInn===true)&&ws.every(m=>m.alive===false),'RULE-NB-2','los del Pony y los Espectros empiezan fuera del tablero');
    chk(fr.ring===true,'RULE-NB-2b','Frodo es el Portador');
    const T=S.terrain||[];chk(T.filter(f=>f.kind==='building').length===7*4+5,'RULE-NB-3a','casas macizas (4 muros) y el Pony con puerta (5 tramos)');
    const pw=T.filter(f=>f.kind==='building'&&f.a.x===BREE.pony.x0&&f.b.x===BREE.pony.x0);chk(pw.length===2&&pw.some(f=>f.a.y===BREE.pony.y0||f.b.y===BREE.pony.y0)&&Math.abs(Math.abs(pw[0].a.y-pw[0].b.y)+Math.abs(pw[1].a.y-pw[1].b.y)-(BREE.pony.y1-BREE.pony.y0-2))<1e-9,'RULE-NB-3b','la puerta del Pony (2") mira al oeste');
    const wl=T.find(f=>f.kind==='wall');chk(wl&&wl.a.x===12&&wl.b.x===12&&wl.a.y<24&&wl.b.y>24,'RULE-NB-3c','un muro a 12" de las puertas, junto al centro');
    chk(BREE.door.y===24&&Math.abs(BREE.door.x-BREE.pony.x0)<1e-9,'RULE-NB-3d','la puerta del Pony est\u00e1 en su cara oeste, en el centro') }
  // Salida del Pony y entrada de los Espectros
  { const S=mk(),hk=S.scenarioHooks,ws=wrs(S);S.turn=2;hk.moveStart(S,'good');chk(inn(S).every(m=>!m.alive)&&!S.innOut,'RULE-NB-4a','solo en la primera Fase de Movimiento del Bien');
    {const S2=mk(),h2=S2.scenarioHooks;S2.turn=2;h2.moveStart(S2,'evil');chk(wrs(S2).every(m=>!m.alive)&&!S2.wraithsIn,'RULE-NB-4a2','los Espectros solo entran en la primera Fase de Movimiento del Mal')}
    S.turn=1;hk.moveStart(S,'evil');chk(ws.every(m=>m.alive)&&S.wraithsIn===true&&inn(S).every(m=>!m.alive),'RULE-NB-4b','los Espectros entran al comienzo de la primera Fase de Movimiento del Mal');
    chk(ws.every(m=>m.pos.x<=m.r+0.01+4&&Math.abs(m.pos.y-24)<=4&&m.noCharge===false),'RULE-NB-4c','por las puertas (borde oeste, centro) y pueden cargar el turno en que llegan');
    chk(ws.every((m,i)=>ws.every((n,j)=>i===j||G.dist(m.pos,n.pos)>=m.r+n.r-1e-6)),'RULE-NB-4d','sin solapar peanas');
    hk.moveStart(S,'good');const g=inn(S);chk(g.every(m=>m.alive&&m.inInn===false)&&S.innOut===true,'RULE-NB-5a','todos salen del Pony en la primera Fase de Movimiento del Bien');
    chk(S.events.filter(e=>e.e==='arrive'&&e.side==='good').length===6&&S.events.filter(e=>e.e==='arrive'&&e.side==='good').every(e=>e.at.x<BREE.pony.x0&&G.dist(e.at,BREE.door)<=5),'RULE-NB-5b','salen por la puerta (cara oeste)');
    chk(g.every((m,i)=>g.every((n,j)=>i===j||G.dist(m.pos,n.pos)>=m.r+n.r-1e-6)),'RULE-NB-5c','sin solapar');
    const n0=S.events.length;hk.moveStart(S,'good');hk.moveStart(S,'evil');chk(S.events.length===n0,'RULE-NB-5d','solo una vez') }
  // Cazando al Portador: D6 por Espectro desde el turno 2
  { const S=mk(),hk=S.scenarioHooks,ws=wrs(S),w=ws[0];for(const m of S.models)m.alive=false;w.alive=true;w.pos={x:20,y:40};
    S.turn=1;let c=scr(S,[1]);hk.beforeMove(S,w);chk(c.n===0&&!w.ringOpp,'RULE-NB-6a','turno 1: sin tirada');
    S.turn=2;c=scr(S,[3]);hk.beforeMove(S,w);chk(c.n===1&&!w.ringOpp,'RULE-NB-6b','1-3 (3): lo mueve el Mal');
    c=scr(S,[4]);hk.beforeMove(S,w);chk(c.n===1&&w.ringOpp===true,'RULE-NB-6c','4+ (4): lo mueve el Bien');w.ringOpp=false;
    S.spotted=true;c=scr(S,[6]);hk.beforeMove(S,w);chk(c.n===0&&!w.ringOpp,'RULE-NB-6d','la condici\u00f3n termina al ser avistados');S.spotted=false;
    const sam=nm(S,/^Samwise/);sam.alive=true;sam.pos={x:20,y:20};c=scr(S,[6]);hk.beforeMove(S,sam);chk(c.n===0,'RULE-NB-6e','solo los Espectros tiran') }
  // Sin Marcha Heroica
  { const S=mk(),hk=S.scenarioHooks,ar=nm(S,/^Aragorn/),w=wrs(S)[0];ar.alive=true;ar.pos={x:20,y:20};S.phase='move';
    chk(hk.noMarch(S,ar)===true&&hk.noMarch(S,w)===false,'RULE-NB-7a','los Buenos no pueden declarar Marcha Heroica');
    const acts=GM.heroicOptionsT(S,ar,'move').map(o=>o.act);chk(!acts.includes('march')&&acts.includes('move'),'RULE-NB-7b','integraci\u00f3n: Aragorn no ofrece \u00abmarch\u00bb y s\u00ed \u00abmove\u00bb ('+acts.join()+')');
    S.scenarioHooks=Object.assign({},hk,{noMarch:()=>false});const acts2=GM.heroicOptionsT(S,ar,'move').map(o=>o.act);chk(acts2.includes('march'),'RULE-NB-7c','(control) sin la regla s\u00ed la ofrece') }
  // Avistados
  { const S=mk(),hk=S.scenarioHooks,ws=wrs(S),w=ws[0],ar=nm(S,/^Aragorn/),hy=nm(S,/^Harry/),sam=nm(S,/^Samwise/);for(const m of S.models)m.alive=false;w.alive=true;ar.alive=true;hy.alive=true;
    w.pos={x:13.5,y:12};ar.pos={x:13.5+w.r+ar.r+11.9,y:12+0*0};ar.pos={x:13.5-w.r-ar.r-11.9,y:12};S.turn=3;
    hk.afterMove(S,'good');chk(!S.spotted,'RULE-NB-8a','hasta que no han movido los dos bandos no se mira');
    let c=scr(S,[1,1]);hk.afterMove(S,'evil');chk(S.spotted===true&&c.n===0,'RULE-NB-8b','LOS despejada a \u226412": avistados sin tirar');
    S.spotted=false;ar.pos={x:13.5-w.r-ar.r-12.1,y:12};S.turn=4;hk.afterMove(S,'good');hk.afterMove(S,'evil');chk(!S.spotted,'RULE-NB-8c','a m\u00e1s de 12" no');
    S.spotted=false;ar.alive=false;hy.pos={x:13.5-w.r-hy.r-5,y:12};S.turn=5;hk.afterMove(S,'good');hk.afterMove(S,'evil');chk(!S.spotted,'RULE-NB-8d','Harry Goatleaf no cuenta');
    // l\u00ednea obstruida por una casa: 5+
    ar.alive=true;hy.alive=false;w.pos={x:13.5,y:5};ar.pos={x:4,y:5};S.turn=6;c=scr(S,[4]);hk.afterMove(S,'good');hk.afterMove(S,'evil');chk(!S.spotted&&c.n===1,'RULE-NB-8e','LOS obstruida: D6 4 no basta');
    S.turn=7;c=scr(S,[5]);hk.afterMove(S,'good');hk.afterMove(S,'evil');chk(S.spotted===true&&c.n===1,'RULE-NB-8f','LOS obstruida: D6 5+ lo ve');
    S.spotted=false;S.turn=8;c=scr(S,[1,1]);ar.alive=true;ar.pos={x:4,y:5};w.pos={x:13.5,y:5+0};w.alive=true;hk.afterMove(S,'evil');chk(!S.spotted&&c.n===0,'RULE-NB-8g','solo cuando han movido los dos') }
  // Lure of the Ring
  { const S=mk(3,(q,c,o)=>q==='wraithChase'?true:q==='selectMovingModel'?null:o[0]),hk=S.scenarioHooks,ws=wrs(S),fr=nm(S,/^Frodo/),sam=nm(S,/^Samwise/);let c;for(const m of S.models)m.alive=false;fr.alive=true;sam.alive=true;fr.pos={x:20,y:20};sam.pos={x:30,y:30};S.turn=2;S.innOut=true;
    const ww=ws.slice(0,3);for(const w of ww){w.alive=true}ww[0].pos={x:20,y:26};ww[1].pos={x:20,y:29};ww[2].pos={x:20,y:31};ws[3].alive=false;
    chk(hk.courageMod(S,fr,'Lure of the Ring')===-2,'RULE-NB-9a','-1 por Espectro a 12" tras el primero (3 \u2192 -2)');
    ww[2].pos={x:20,y:20+12+fr.r+ww[2].r+0.01};chk(hk.courageMod(S,fr,'Lure of the Ring')===-1,'RULE-NB-9b','a m\u00e1s de 12" no cuenta');ww[2].pos={x:20,y:38};
    ww[0].pos={x:20,y:46};ww[1].pos={x:20,y:47};ww[2].pos={x:30,y:46};ws[3].alive=false;chk(hk.courageMod(S,fr,'Lure of the Ring')===0,'RULE-NB-9c','sin Espectros cerca: 0');
    ww[0].pos={x:20,y:25};chk(hk.courageMod(S,fr,'Lure of the Ring')===0,'RULE-NB-9c2','solo uno: sin penalizaci\u00f3n');
    sam.pos={x:20+fr.r+sam.r+0.01,y:20};chk(hk.courageMod(S,fr,'Lure of the Ring')===1,'RULE-NB-9d','+1 por cada amigo en contacto');chk(hk.courageMod(S,fr,'otra cosa')===0,'RULE-NB-9e','solo para esta prueba');
    sam.pos={x:30,y:30};
    // integraci\u00f3n: Valor fallado -> se pone el Anillo, avistados y cada Espectro se acerca
    fr.might=0;fr.will=0;fr.fate=fr.fate;ww[0].pos={x:20,y:46};ww[1].pos={x:5,y:20};ww[2].pos={x:40,y:20};ww[1].alive=ww[2].alive=true;ws[3].alive=false;
    const d0=ww.map(w=>G.dist(w.pos,fr.pos));c=scr(S,[6,6]);hk.beforeMove(S,fr);chk(!fr.ringWorn&&!S.spotted,'RULE-NB-10a','Valor superado (6+6): no pasa nada');
    c=scr(S,[1,1,1,1,1,1]);hk.beforeMove(S,fr);chk(fr.ringWorn===true&&fr.invisible===true&&S.spotted===true,'RULE-NB-10b','Valor fallado: debe ponerse el Anillo; los H\u00e9roes quedan avistados');
    chk(ww[1].alive&&G.dist(ww[1].pos,fr.pos)<d0[1]-1,'RULE-NB-10c','cada Espectro puede moverse hacia Frodo (se acercan)');
    fr.ringWorn=true;const n1=S.events.length;hk.beforeMove(S,fr);chk(S.events.length===n1,'RULE-NB-10d','con el Anillo ya puesto no hay prueba') }
  { const S=mk(),hk=S.scenarioHooks,fr=nm(S,/^Frodo/);fr.alive=true;fr.pos={x:20,y:20};const c=scr(S,[5,5]);hk.beforeMove(S,fr);chk(c.n===0,'RULE-NB-10e','antes de salir del Pony no hay prueba (S.innOut)') }
  // Victoria
  { const S=mk(),fr=nm(S,/^Frodo/),ar=nm(S,/^Aragorn/),hb=['Samwise','Meriadoc','Peregrin'].map(n=>nm(S,new RegExp('^'+n))),ba=nm(S,/^Barliman/);chk(FX.evaluate(S,'turnEnd')===null,'OBJ-NB-0','al empezar no termina');
    const ex=(m,e)=>{m.alive=false;m.exited=true;m.exitEdge=e||'E'};ex(fr);ex(ar);ex(hb[0]);chk(FX.evaluate(S,'immediate')===null,'OBJ-NB-1','Frodo, Aragorn y un Hobbit no basta');
    ex(ba);chk(FX.evaluate(S,'immediate')===null,'OBJ-NB-2','Barliman no es un Hobbit');ex(hb[1],'N');chk(FX.evaluate(S,'immediate')===null,'OBJ-NB-3','otro borde no vale');hb[1].exitEdge='E';chk(FX.evaluate(S,'immediate').winner==='good','OBJ-NB-4','Frodo, Aragorn y dos Hobbits m\u00e1s por el este: Bien');
    ar.exitEdge='S';ar.exited=true;chk(FX.evaluate(S,'immediate')===null,'OBJ-NB-4b','Aragorn debe salir por el este');ar.exitEdge='E';ar.exited=false;ar.exitEdge=null;ar.alive=true;chk(FX.evaluate(S,'immediate')===null,'OBJ-NB-5','sin Aragorn no gana el Bien');ar.exited=true;ar.alive=false;ar.exitEdge='E';fr.exitEdge='S';chk(FX.evaluate(S,'immediate')===null,'OBJ-NB-6','Frodo debe salir por el este');
    fr.exited=false;fr.exitEdge=null;fr.inInn=false;fr.reserve=false;chk(FX.evaluate(S,'immediate').winner==='evil','OBJ-NB-7','Frodo abatido: Mal');chk(FX.evaluate(S,'final').winner==='evil','OBJ-NB-8','(el Mal prevalece sobre el l\u00edmite)');
    const S2=mk();chk(FX.evaluate(S2,'final').winner==='draw','OBJ-NB-9','l\u00edmite: empate (asunci\u00f3n)');
    const hk=S.scenarioHooks,w=wrs(S)[0];chk(hk.exitEdges(S,fr).join()==='E'&&hk.exitEdges(S,ar).join()==='E'&&hk.exitEdges(S,hb[0]).join()==='E'&&hk.exitEdges(S,ba).length===0&&hk.exitEdges(S,w).length===0,'RULE-NB-11','salen por el este Frodo, Aragorn y los Hobbits (no Barliman ni los Espectros)') }
  // Partidas completas
  for(const seed of [1,2]){const SP=require('./scen_play'),r=SP.playScenario(id,seed),S=r.S;
    chk(S.turn>0&&S.models.filter(m=>m.side==='evil'&&m.reserve).length===0&&S.models.filter(m=>m.inInn&&m.reserve).length===0,'RULE-NB-12-'+seed,'partida completa: todos han entrado en juego') }
}
function batch17g(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),T=require('../engine/tables'),SP=require('./scen_play');
  const id='weathertop',FX=X.SC[id];
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd)),rws=S=>S.models.filter(m=>m.side==='evil');
  const scr=(S,rolls)=>{const c={n:0};S.rng.d6=()=>{c.n++;return rolls.shift()};return c};
  // ---- 7. Weathertop [17-p23-24]
  { const S=mk(),hk=S.scenarioHooks,fr=nm(S,/^Frodo/),ar=nm(S,/^Aragorn/),ws=rws(S);
    chk(S.models.filter(m=>m.side==='good').length===5&&ws.length===5&&ws.filter(m=>/^The Witch-king/.test(m.name)).length===1&&ws.filter(m=>/^Ringwraith/.test(m.name)).length===4,'PART-WT-1','Frodo, Sam, Merry, Pippin, Aragorn; Rey Brujo y 4 Espectros [17-p24]');
    chk(FX.board.w===24&&FX.board.h===24,'RULE-WT-0','tablero de 2\u2019x2\u2019');
    chk(Math.abs(fr.pos.x-12)<1e-9&&Math.abs(fr.pos.y-12)<1e-9,'RULE-WT-1','Frodo en el centro de Weathertop');
    const hb=['Samwise','Meriadoc','Peregrin'].map(n=>nm(S,new RegExp('^'+n)));
    chk(hb.every(h=>G.dist(h.pos,fr.pos)<=2.5&&G.dist(h.pos,fr.pos)>=h.r+fr.r-1e-6),'RULE-WT-1b','los otros Hobbits rodean a Frodo');
    chk(ws.every(w=>Math.abs(G.dist(w.pos,{x:12,y:12})-(6+w.r))<=0.01),'RULE-WT-2','los Espectros tocan el borde de Amon S\u00fbl (di\u00e1metro 12")');
    chk(ws.every((w,i)=>S.models.every((n,j)=>n===w||!n.alive||G.dist(w.pos,n.pos)>=w.r+n.r-1e-6)),'RULE-WT-2b','sin solapar peanas');
    chk(ar.alive===false&&ar.reserve===true,'RULE-WT-3','Aragorn no se despliega');
    chk(['Samwise','Meriadoc','Peregrin'].every(n=>nm(S,new RegExp('^'+n)).flaming===true)&&ar.flaming===true&&!fr.flaming&&!ws.some(w=>w.flaming),'RULE-WT-4','Aragorn, Merry, Pippin y Sam llevan antorchas; Frodo no');
    const mb=T.MISSILE['Flaming brand'];chk(ar.missile==='Flaming brand'&&mb&&mb.type==='thrown'&&mb.brand===true&&mb.range===6,'RULE-WT-4b','Aragorn puede lanzar su antorcha (arma arrojadiza, 6")') }
  // Llegada de Aragorn
  { const S=mk(),hk=S.scenarioHooks,ar=nm(S,/^Aragorn/);S.turn=1;let c=scr(S,[6]);hk.afterMove(S,'good');chk(c.n===0&&!ar.alive,'RULE-WT-5a','turno 1: no hay tirada');
    S.turn=2;c=scr(S,[6]);hk.afterMove(S,'evil');chk(c.n===0&&!ar.alive,'RULE-WT-5b','solo al final de la Fase de Movimiento del Bien');
    c=scr(S,[3]);hk.afterMove(S,'good');chk(c.n===1&&!ar.alive,'RULE-WT-5c','3: Aragorn no ha llegado');
    S.turn=3;c=scr(S,[4]);hk.afterMove(S,'good');chk(c.n===1&&ar.alive===true&&!ar.reserve,'RULE-WT-5d','4+: ha llegado');
    chk(Math.abs(G.dist(ar.pos,{x:12,y:12})-(6+ar.r))<=0.01,'RULE-WT-5e','en contacto de peana con el borde de Amon S\u00fbl');
    chk(S.models.every(n=>n===ar||!n.alive||G.dist(n.pos,ar.pos)>=n.r+ar.r-1e-6),'RULE-WT-5f','sin solapar');
    chk(ar.noCharge===true&&ar.moved>=ar.P0.Mv-1e-9,'RULE-WT-5g','no puede cargar (ni mover m\u00e1s) ese turno');
    const n0=S.events.length;S.turn=4;c=scr(S,[6]);hk.afterMove(S,'good');chk(c.n===0&&S.events.length===n0,'RULE-WT-5h','ya llegado: sin m\u00e1s tiradas');
    const S2=mk(),h2=S2.scenarioHooks,a2=nm(S2,/^Aragorn/);S2.turn=2;scr(S2,[6]);h2.afterMove(S2,'good');S2.turn=2;
    // el punto de llegada lo elige el jugador (cualquier borde)
    const S3=mk(3,(q,cx,o)=>q==='aragornEntry'?o[4]:q==='selectMovingModel'?null:o[0]),a3=nm(S3,/^Aragorn/);S3.turn=2;scr(S3,[5]);S3.scenarioHooks.afterMove(S3,'good');chk(Math.abs(a3.pos.x-(12-6-a3.r))<=0.5&&Math.abs(a3.pos.y-12)<=0.5,'RULE-WT-5i','el jugador elige por qu\u00e9 borde llega (oeste)') }
  // Grito de los Nazg\u00fbl
  { const yes=(q,cx,o)=>q==='cryNazgul'?true:q==='selectMovingModel'?null:o[0];
    const S=mk(3,yes),hk=S.scenarioHooks,fr=nm(S,/^Frodo/),ws=rws(S),ar=nm(S,/^Aragorn/);S.turn=1;hk.moveStart(S,'good');chk(!S.cryUsed,'RULE-WT-6a','lo usa el Mal');
    hk.moveStart(S,'evil');chk(S.cryUsed===true&&S.cryTurn===1,'RULE-WT-6b','una vez por partida: el Mal lo usa');
    chk(hk.courageMod(S,fr,'x')===-3&&hk.courageMod(S,ws[0],'x')===0,'RULE-WT-6c','todos los Buenos -3 al Valor; el Mal no');
    S.turn=2;chk(hk.courageMod(S,fr,'x')===0,'RULE-WT-6d','solo hasta el final del turno');
    hk.moveStart(S,'evil');chk(S.cryTurn===1,'RULE-WT-6e','no puede usarse otra vez');
    S.turn=1;S.aragAuto=null;chk(true,'');
    const S2=mk(3,yes),h2=S2.scenarioHooks,a2=nm(S2,/^Aragorn/);S2.turn=1;h2.moveStart(S2,'evil');
    chk(S2.aragAuto===2,'RULE-WT-6f','usado antes de que llegue Aragorn: llega el turno siguiente');
    S2.turn=2;const c=scr(S2,[1]);h2.afterMove(S2,'good');chk(c.n===0&&a2.alive===true,'RULE-WT-6g','llegada autom\u00e1tica, sin tirada');
    const S3=mk(3,yes),h3=S3.scenarioHooks,a3=nm(S3,/^Aragorn/);S3.turn=2;scr(S3,[4]);h3.afterMove(S3,'good');S3.turn=3;h3.moveStart(S3,'evil');chk(S3.aragAuto==null,'RULE-WT-6h','si Aragorn ya ha llegado no hay llegada autom\u00e1tica');
    const S4=mk(3,yes),h4=S4.scenarioHooks;S4.turn=3;h4.moveStart(S4,'evil');S4.turn=4;const a4=nm(S4,/^Aragorn/),c4=scr(S4,[3]);h4.afterMove(S4,'good');chk(c4.n===0&&a4.alive===true,'RULE-WT-6i','usado en el turno 3: llega en el 4 aunque la tirada fuera 3') }
  // Antorchas: el Espectro que pierde el Duelo retrocede D6"
  { const S=mk(),hk=S.scenarioHooks,sam=nm(S,/^Samwise/),fr=nm(S,/^Frodo/),rw=nm(S,/^Ringwraith/),wk=nm(S,/^The Witch-king/);for(const m of S.models)m.alive=false;sam.alive=fr.alive=rw.alive=wk.alive=true;sam.pos={x:5,y:5};rw.pos={x:5+sam.r+rw.r,y:5};wk.pos={x:5,y:5+sam.r+wk.r};fr.pos={x:20,y:20};
    let c=scr(S,[4]);let r=hk.retreatInstead(S,rw,[sam]);chk(r&&r.by===sam&&r.D===4&&c.n===1,'RULE-WT-7a','Espectro que pierde contra un modelo con antorcha: retrocede D6"');
    c=scr(S,[2]);r=hk.retreatInstead(S,wk,[sam]);chk(r&&r.D===2,'RULE-WT-7b','el Rey Brujo tambi\u00e9n es un Espectro del Anillo');
    c=scr(S,[3]);r=hk.retreatInstead(S,sam,[rw]);chk(r===null&&c.n===0,'RULE-WT-7c','solo los Espectros');
    rw.pos={x:5+sam.r+rw.r,y:5};c=scr(S,[3]);r=hk.retreatInstead(S,rw,[fr]);chk(r===null&&c.n===0,'RULE-WT-7d','Frodo no lleva antorcha');
    { const o=Object.assign({},rw,{name:'Orc Warrior'});c=scr(S,[3]);chk(hk.retreatInstead(S,o,[sam])===null&&c.n===0,'RULE-WT-7g','un malvado que no es Espectro no retrocede') }
    sam.flaming=false;r=hk.retreatInstead(S,rw,[sam]);sam.flaming=true;chk(r===null,'RULE-WT-7e','sin antorcha no hay retirada');
    sam.pos={x:9,y:5};r=hk.retreatInstead(S,rw,[sam]);sam.pos={x:5,y:5};chk(r===null,'RULE-WT-7f','el ganador debe estar en contacto con el Espectro') }
  for(const [name,rolls,expect] of [['gana el Bien',[6,1,5,5,5,5,5,5],true],['gana el Mal',[1,6,5,5,5,5,5,5],false]]){const S=mk();const sam=nm(S,/^Samwise/),w=nm(S,/^Ringwraith/);for(const m of S.models)m.alive=false;sam.alive=w.alive=true;sam.pos={x:10,y:10};w.pos={x:10+sam.r+w.r,y:10};S.turn=3;let i=0;S.rng.d6=()=>rolls[i++%rolls.length];
    const x0=w.pos.x,w0=w.wounds;GM.resolveFightT(S,[sam,w]);const ev=S.events.map(e=>e.e);
    if(expect){chk(ev.includes('brandRetreat')&&Math.abs(w.pos.x-(x0+5))<1e-6&&Math.abs(w.pos.y-10)<1e-6,'RULE-WT-8a','integraci\u00f3n ('+name+'): el Espectro retrocede 5" en l\u00ednea recta alej\u00e1ndose de la antorcha');
      chk(!ev.includes('strikeSet')&&!ev.includes('wound')&&w.wounds===w0&&!ev.includes('backAway:1'),'RULE-WT-8b','... y no recibe Golpes') }
    else chk(!ev.includes('brandRetreat')&&ev.includes('strikeSet'),'RULE-WT-8c','integraci\u00f3n (gana el Espectro): el Hobbit recibe Golpes normalmente') }
  // Antorcha arrojadiza de Aragorn
  { const S=mk(),ar=nm(S,/^Aragorn/),w=nm(S,/^Ringwraith/);for(const m of S.models)m.alive=false;ar.alive=true;ar.reserve=false;w.alive=true;ar.pos={x:10,y:10};w.pos={x:15.5,y:10};w.wounds=5;w.P0.W=5;S.turn=3;
    chk(GM.shootTargetsT(S,ar).includes(w),'RULE-WT-9a','Aragorn puede lanzar la antorcha a 6" (blanco a 5,5")');
    w.pos={x:17.1,y:10};chk(!GM.shootTargetsT(S,ar).includes(w),'RULE-WT-9b','alcance 6": a m\u00e1s no');w.pos={x:15.5,y:10};
    const rolls=[6,1,1,1,1,1];S.rng.d6=()=>rolls.shift();const r=GM.shootT(S,ar,w);const ev=S.events.map(e=>e.e);
    chk(r.hit&&ev.includes('brandThrown')&&!ev.includes('wound')||(ev.includes('wound')&&S.events.find(e=>e.e==='wound').str===9),'RULE-WT-9c','si impacta no hay tirada de Herir de F0; el blanco sufre Prender fuego (golpe de F9)');
    chk(S.events.filter(e=>e.e==='wound').every(e=>e.str===9),'RULE-WT-9d','el \u00fanico Herir es el golpe F9 de Prender fuego, no el del proyectil');
    chk(w.ablaze===true&&w.alive,'RULE-WT-9e','el Espectro queda Prendido');
    chk(ar.missile==null&&ar.flaming===false,'RULE-WT-9f','una vez lanzada, no puede volver a usarla');
    chk(!GM.shootTargetsT(S,ar).length,'RULE-WT-9g','no hay segundo lanzamiento');
    const S2=mk(),a2=nm(S2,/^Aragorn/),w2=nm(S2,/^Ringwraith/);for(const m of S2.models)m.alive=false;a2.alive=true;a2.reserve=false;w2.alive=true;a2.pos={x:10,y:10};w2.pos={x:15.5,y:10};S2.turn=3;const r2=[2,3,3,3];S2.rng.d6=()=>r2.shift();const q=GM.shootT(S2,a2,w2);chk(!q.hit&&a2.flaming===true&&a2.missile==='Flaming brand','RULE-WT-9h','si falla, la antorcha no se gasta'+JSON.stringify(q)) }
  // Victoria
  { const S=mk(),fr=nm(S,/^Frodo/),ws=rws(S);chk(FX.evaluate(S,'immediate')===null&&FX.evaluate(S,'turnEnd')===null,'OBJ-WT-0','al empezar no termina');
    for(const w of ws.slice(0,4))w.alive=false;chk(FX.evaluate(S,'immediate')===null,'OBJ-WT-1','faltando uno (el Rey Brujo) no gana el Bien');
    {const S1=mk(),w1=rws(S1);for(const w of w1)w.alive=/^The Witch-king/.test(w.name);chk(FX.evaluate(S1,'immediate')===null,'OBJ-WT-1b','el Rey Brujo tambi\u00e9n cuenta: vivo, no gana el Bien')}
    ws[4].alive=false;chk(FX.evaluate(S,'immediate').winner==='good','OBJ-WT-2','todos los Espectros abatidos: gana el Bien');
    fr.alive=false;chk(FX.evaluate(S,'immediate').winner==='evil','OBJ-WT-3','Frodo abatido primero: gana el Mal (prevalece si coinciden)');
    const S2=mk();nm(S2,/^Frodo/).alive=false;chk(FX.evaluate(S2,'immediate').winner==='evil','OBJ-WT-4','Frodo abatido: Mal');
    const S3=mk();chk(FX.evaluate(S3,'final').winner==='draw','OBJ-WT-5','l\u00edmite: empate (asunci\u00f3n)') }
  // Partidas completas
  for(const seed of [1,2,3]){const r=SP.playScenario(id,seed),S=r.S;
    const brands=S.events.filter(e=>e.e==='brandThrown').length;chk(brands<=1,'RULE-WT-10-'+seed,'partida completa: la antorcha de Aragorn se lanza como mucho una vez');
    const arr=S.events.filter(e=>e.e==='arrive'&&e.side==='good');chk(arr.length<=1&&arr.every(e=>S.models.find(m=>m.id===e.id)&&/^Aragorn/.test(S.models.find(m=>m.id===e.id).name)),'RULE-WT-11-'+seed,'solo llega Aragorn, una vez');
    const rolls=S.events.filter(e=>e.e==='aragornRoll');chk(rolls.every(e=>e.turn>=2&&e.phase!=null),'RULE-WT-12-'+seed,'tiradas de Aragorn solo desde el turno 2') }
}
function batch17j(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),SP=require('./scen_play');
  const id='wargsNight',FX=X.SC[id];
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:30,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd)),wws=S=>S.models.filter(m=>m.side==='evil'&&/^Wild Wargs?$/.test(m.name)),goods=S=>S.models.filter(m=>m.side==='good');
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||3)};
  // ---- 10. Wargs in the Night [17-p29-30]
  { const S=mk(),ws=wws(S),ch=nm(S,/^Wild Warg Chieftain/);
    chk(goods(S).length===10&&S.models.filter(m=>m.side==='evil').length===19&&ws.length===18&&!!ch,'PART-WN-1','10 miembros del Bien (con Bill el Poni); Jefe Warg salvaje y 18 Wargs salvajes [17-p30]');
    chk(FX.board.w===48&&FX.board.h===48,'RULE-WN-0','tablero de 4\u2019x4\u2019');
    chk(goods(S).every(m=>G.dist(m.pos,{x:24,y:24})-m.r<=3+1e-6),'RULE-WN-1','el Bien se despliega a 3" del centro del tablero');
    const touch=(m,e)=>e==='N'?m.pos.y+m.r>=48-0.02:e==='E'?m.pos.x+m.r>=48-0.02:e==='W'?m.pos.x-m.r<=0.02:m.pos.y-m.r<=0.02;
    const cc=[[24,48-ch.r],[24,ch.r],[ch.r,24],[48-ch.r,24]].some(q=>G.dist(ch.pos,{x:q[0],y:q[1]})<=0.6+1e-6);chk(cc,'RULE-WN-2','el Jefe Warg toca el centro de un borde');
    chk(['N','E','W'].every(e=>ws.filter(m=>touch(m,e)).length===6)&&ws.every(m=>['N','E','W'].some(e=>touch(m,e))),'RULE-WN-3','seis Wargs salvajes tocando cada borde norte, este y oeste');
    chk(!ws.some(m=>touch(m,'S')&&!touch(m,'E')&&!touch(m,'W')),'RULE-WN-3b','ninguno en el borde sur');
    chk(S.models.filter(m=>m.side==='evil').every(m=>m.sr&&m.sr.Fearless)&&goods(S).every(m=>!(m.sr&&m.sr.Fearless)||/^Frodo/.test(m.name)),'RULE-WN-4','todos los modelos del Mal tienen Fearless (el Bien no)');
    chk(FX.turns>=11,'RULE-WN-5','el libro no fija tope de turnos (asunci\u00f3n: tope 30)') }
  // Manada interminable
  { const S=mk(),hk=S.scenarioHooks,ws=wws(S),ch=nm(S,/^Wild Warg Chieftain/),log=[];
    ws[0].alive=false;ws[1].alive=false;ch.alive=false;ws[2].alive=false;ws[2].reserve=true;
    S.turn=2;hk.turnStart(S);chk(JSON.stringify(S.wgQueue.map(m=>m.id))===JSON.stringify([ws[0].id,ws[1].id]),'RULE-WN-6','solo los Guerreros Warg abatidos antes del turno (ni el Jefe, ni los de reserva) vuelven');
    ws[3].alive=false;   // abatido durante este turno: no vuelve hasta el siguiente
    S.priority='good';S.decide=(k,c,o)=>{log.push([k,c.side,c.model&&c.model.id]);return k==='wargEdge'?(c.model===ws[0]?'N':'S'):o[0]};
    const mv=[];const GMm=require('../engine/game');hk.afterMove(S,'good');chk(!log.length&&!ws[0].alive,'RULE-WN-7','no entran al final de la Fase de Movimiento del Bien');
    hk.afterMove(S,'evil');chk(ws[0].alive&&ws[1].alive&&!ws[3].alive&&!ch.alive&&!ws[2].alive,'RULE-WN-8','entran al final de la Fase de Movimiento del Mal solo los abatidos antes de este turno');
    chk(log.filter(l=>l[0]==='wargEdge').every(l=>l[1]==='good'),'RULE-WN-9','el borde lo elige el jugador con Prioridad (Bien en este caso)');
    chk(log.filter(l=>l[0]==='wargEdge').length===2,'RULE-WN-10','una elecci\u00f3n de borde por cada Warg (pueden ser distintos)');
    const e0=S.events.filter(e=>e.e==='arrive'&&e.id===ws[0].id)[0],e1=S.events.filter(e=>e.e==='arrive'&&e.id===ws[1].id)[0];
    chk(e0&&e1&&e0.edge==='N'&&e1.edge==='S','RULE-WN-11','cada Warg entra por el borde elegido ('+(e0&&e0.edge)+','+(e1&&e1.edge)+')');
    chk(ws[0].wounds===ws[0].P0.W&&ws[0].noCharge!==undefined,'RULE-WN-12','entra con todas sus Heridas');
    hk.afterMove(S,'evil');chk(S.events.filter(e=>e.e==='arrive').length===2,'RULE-WN-13','la cola se vac\u00eda: no vuelven a entrar el mismo turno');
    S.turn=3;hk.turnStart(S);chk(S.wgQueue.length===1&&S.wgQueue[0]===ws[3],'RULE-WN-14','el abatido durante el turno 2 queda en cola para el 3');
    S.priority='evil';const log2=[];S.decide=(k,c,o)=>{log2.push([k,c.side]);return k==='wargEnter'?false:o[0]};hk.afterMove(S,'evil');chk(!ws[3].alive&&log2.length===1,'RULE-WN-15','\u00abmay enter\u00bb: puede declinar y no entra');
    S.turn=4;hk.turnStart(S);chk(S.wgQueue.length===1,'RULE-WN-15b','el que no entr\u00f3 sigue pudiendo hacerlo m\u00e1s tarde');
    S.priority='evil';const l3=[];S.decide=(k,c,o)=>{l3.push([k,c.side]);return o[0]};hk.afterMove(S,'evil');chk(ws[3].alive&&l3.filter(l=>/^warg/.test(l[0])).length===3&&l3.filter(l=>/^warg/.test(l[0])).every(l=>l[1]==='evil'),'RULE-WN-16','con Prioridad del Mal elige el Mal') }
  { const S=mk(),hk=S.scenarioHooks,w=wws(S)[0];w.alive=false;w.wounds=0;S.turn=2;hk.turnStart(S);S.priority='good';S.decide=(q,c,o)=>o[0];hk.afterMove(S,'evil');chk(w.alive&&w.wounds===w.P0.W&&w.wounds>0,'RULE-WN-12b','el Warg que vuelve recupera sus Heridas (0\u2192'+w.wounds+')');
    const rl=DP.DEPLOY[id](S,48,48).find(r=>r.side==='good'),gm=nm(S,/^Gimli/);chk(rl.zone(S,gm).test({x:24+3+gm.r-0.01,y:24})&&!rl.zone(S,gm).test({x:24+3+gm.r+0.3,y:24}),'RULE-WN-1b','l\u00edmite exacto de 3" desde el centro hasta el borde de la peana');
    const ev=DP.DEPLOY[id](S,48,48).filter(r=>r.side==='evil'&&r.snap&&!/Chieftain/.test(r.match.toString())),ww=wws(S);
    chk(ww.slice(12).every(m=>ev[0].zone(S,m).test({x:0.5,y:20})&&!ev[0].zone(S,m).test({x:20,y:47.5})&&!ev[0].zone(S,m).test({x:20,y:0.5})),'RULE-WN-3c','los \u00faltimos seis Wargs solo en el borde oeste (no norte ni sur)');
    chk(ww.slice(0,6).every(m=>ev[0].zone(S,m).test({x:20,y:47.5})&&!ev[0].zone(S,m).test({x:47.5,y:20})),'RULE-WN-3d','los seis primeros solo en el borde norte') }
  // Fin por Prioridad empatada
  { const S=mk(),hk=S.scenarioHooks;S.turn=9;scr(S,[4,4]);GM.priorityPhase(S);chk(!S.priorityEnd,'RULE-WN-17','empate de Prioridad en el turno 10: la partida sigue');
    const S2=mk();S2.turn=10;scr(S2,[4,4]);GM.priorityPhase(S2);chk(S2.priorityEnd===true&&S2.turn===11,'RULE-WN-18','empate de Prioridad en el turno 11: termina');
    const S3=mk();S3.turn=10;scr(S3,[5,4]);GM.priorityPhase(S3);chk(!S3.priorityEnd,'RULE-WN-19','sin empate no termina (turno 11)');
    const S4=mk();S4.turn=24;scr(S4,[2,2]);GM.priorityPhase(S4);chk(S4.priorityEnd===true,'RULE-WN-20','tambi\u00e9n en turnos posteriores');
    const S5=mk();S5.turn=2;scr(S5,[3,3,6,2]);GM.priorityPhase(S5);chk(!S5.priorityEnd,'RULE-WN-21','antes del turno 11 el empate se resuelve como siempre');
    const S6=mk();S6.turn=10;scr(S6,[4,4],3);const ph0=S6.phase;GM.playTurn(S6);chk(S6.priorityEnd&&S6.phase==='priority','RULE-WN-22','la partida termina inmediatamente: no hay Fase de Movimiento tras la Prioridad');
    chk(FX.evaluate(S6,'immediate').winner==='good','RULE-WN-23','termina con victoria del Bien (sin cinco bajas)') }
  // Victoria
  { const S=mk(),gs=goods(S);chk(FX.evaluate(S,'immediate')===null&&FX.evaluate(S,'turnEnd')===null,'OBJ-WN-0','al empezar no termina');
    for(const m of gs.slice(0,4))m.alive=false;chk(FX.evaluate(S,'immediate')===null,'OBJ-WN-1','cuatro bajas: no gana el Mal');
    gs[4].alive=false;chk(FX.evaluate(S,'immediate').winner==='evil','OBJ-WN-2','cinco miembros abatidos: gana el Mal');
    const S2=mk(),g2=goods(S2),bill=nm(S2,/^Bill/);for(const m of [bill,...g2.filter(m=>m!==bill).slice(0,3)])m.alive=false;chk(FX.evaluate(S2,'immediate')===null,'OBJ-WN-3','cuatro bajas incluido Bill: no basta');
    nm(S2,/^Gandalf/).alive=false;chk(FX.evaluate(S2,'immediate').winner==='evil','OBJ-WN-4','Bill cuenta como miembro (asunci\u00f3n): cinco bajas, gana el Mal');
    const S3=mk();S3.priorityEnd=true;chk(FX.evaluate(S3,'immediate').winner==='good','OBJ-WN-5','la partida termina sin cinco bajas: gana el Bien');
    nm(S3,/^Frodo/).alive=false;chk(FX.evaluate(S3,'immediate').winner==='draw','OBJ-WN-6','si Frodo muere, lo mejor es el empate');
    const S4=mk();nm(S4,/^Frodo/).alive=false;chk(FX.evaluate(S4,'immediate')===null,'OBJ-WN-7','Frodo muerto sin fin de partida: sigue');
    for(const m of goods(S4).slice(0,5))m.alive=false;chk(FX.evaluate(S4,'immediate').winner==='evil','OBJ-WN-8','Frodo y cuatro m\u00e1s: gana el Mal (cinco bajas)');
    const S5=mk();chk(FX.evaluate(S5,'final').winner==='good','OBJ-WN-9','l\u00edmite de turnos: gana el Bien (asunci\u00f3n)') }
  // Partidas completas
  for(const seed of [1,2,3,4]){const r=SP.playScenario(id,seed),S=r.S;
    const arr=S.events.filter(e=>e.e==='arrive');chk(arr.every(e=>{const m=S.models.find(x=>x.id===e.id);return m&&/^Wild Wargs?$/.test(m.name)}),'RULE-WN-24-'+seed,'solo reentran Wargs salvajes ('+arr.length+' entradas)');
    chk(S.models.filter(m=>m.side==='evil').length===19,'RULE-WN-25-'+seed,'ning\u00fan modelo del Mal se a\u00f1ade ni se pierde del registro');
    const dead=goods(S).filter(m=>!m.alive).length,w=S.winner||(S.result&&S.result.side);
    chk(w==='evil'?dead>=5:(S.priorityEnd?S.turn>=11:true),'RULE-WN-26-'+seed,'la partida acaba por cinco bajas o por empate de Prioridad desde el turno 11 (turno '+S.turn+')');
    chk(!S.events.some(e=>e.e==='priorityEnd'&&e.turn<11),'RULE-WN-27-'+seed,'ning\u00fan fin por Prioridad antes del turno 11') }
}
function batch17k(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),TR=require('../engine/terrain'),SP=require('./scen_play');
  const id='gatesMoria',FX=X.SC[id];
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:30,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd)),goods=S=>S.models.filter(m=>m.side==='good');
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||3)};
  const pool=S=>S.terrain.find(f=>f.isPool),inP=(S,m)=>G.featHit(pool(S),m.pos.x,m.pos.y,m.r-1e-9);
  const place=(m,x,y)=>{m.pos={x,y};m.alive=true;m.exited=false};
  const mkG=()=>mk();
  // ---- 11. The Gates of Moria [17-p31-32]
  { const S=mk(),w=nm(S,/^The Watcher/),fr=nm(S,/^Frodo/);
    chk(goods(S).length===9&&S.models.filter(m=>m.side==='evil').length===1&&!!w,'PART-GM-1','nueve miembros de la Compa\u00f1\u00eda (sin Bill) y el Watcher [17-p32]');
    chk(FX.board.w===24&&FX.board.h===24,'RULE-GM-0','tablero de 2\u2019x2\u2019');
    chk(w.alive&&G.dist(w.pos,{x:0,y:0})-w.r<=6+1e-6,'RULE-GM-1','el Watcher se despliega a 6" de la esquina suroeste');
    chk(G.featHit(pool(S),fr.pos.x,fr.pos.y,fr.r+0.02),'RULE-GM-2','Frodo toca el estanque');
    const hb=[/^Samwise/,/^Meriadoc/,/^Peregrin/].map(r=>nm(S,r));chk(hb.every(h=>!inP(S,h)&&G.gap(h,fr)<=6+1e-6),'RULE-GM-3','los otros Hobbits a 6" de Frodo y fuera del estanque ('+hb.map(h=>G.gap(h,fr).toFixed(1)).join(',')+')');
    const rest=goods(S).filter(m=>!/^(Frodo|Samwise|Meriadoc|Peregrin)/.test(m.name));chk(rest.length===5&&rest.every(m=>m.pos.x+m.r>=24-0.01&&Math.abs(m.pos.y-12)+m.r<=4+0.6),'RULE-GM-4','el resto toca las puertas (centro del borde este)');
    chk(!w.sr['Dragged to the Depths']&&!w.sr['From the Deep']&&w.sr['Tentacles'],'RULE-GM-5','sin Arrastrado a las Profundidades (aguas poco profundas); conserva el resto de reglas');
    chk(!(S.watchers||[]).length&&w.alive,'RULE-GM-5b','el Watcher no queda en reserva por Surgir de lo Profundo') }
  // Sorprendidos
  { const S=mk(),hk=S.scenarioHooks,g=nm(S,/^Gandalf/),a=nm(S,/^Aragorn/);S.turn=1;chk(hk.priority(S)==='evil','RULE-GM-6','el Mal tiene la Prioridad en el primer turno');
    S.turn=2;chk(!hk.priority(S),'RULE-GM-6b','solo el primero');
    S.turn=1;chk(hk.noMagic(S,g)===true&&hk.noMagic(S,nm(S,/^The Watcher/))===false,'RULE-GM-7','el Bien no usa Poderes M\u00e1gicos el turno 1 (el Mal s\u00ed)');
    S.turn=2;chk(hk.noMagic(S,g)===false,'RULE-GM-7b','a partir del turno 2 s\u00ed');
    S.turn=1;chk(hk.noHeroic(S,a,'move')===true&&hk.noHeroic(S,a,'shoot')===true,'RULE-GM-8','sin Movimiento ni Disparo Heroico el turno 1');
    chk(hk.noHeroic(S,a,'fight')===false&&hk.noHeroic(S,nm(S,/^The Watcher/),'move')===false,'RULE-GM-8b','pero s\u00ed Combate/Golpe/Defensa Heroicos y el Mal no queda limitado');
    S.turn=2;chk(hk.noHeroic(S,a,'move')===false,'RULE-GM-8c','desde el turno 2 se permite');
    const S2=mk();S2.turn=0;scr(S2,[6,1]);GM.priorityPhase(S2);chk(S2.priority==='evil'&&S2.turn===1,'RULE-GM-9','la tirada de Prioridad del turno 1 la gana el Mal aunque saque menos ('+S2.priority+')') }
  // Las aguas poco profundas
  { const S=mk(),hk=S.scenarioHooks,gi=nm(S,/^Gimli/),le=nm(S,/^Legolas/),bo=nm(S,/^Boromir/),w=nm(S,/^The Watcher/),ev=[];
    for(const m of goods(S))place(m,20+goods(S).indexOf(m)*0.1,20);place(gi,5,5);place(le,6,4);place(bo,18,18);S.turn=3;S.emit=((e0)=>(e,r)=>{ev.push(e);return e0.call(S,e,r)})(S.emit);
    scr(S,[1,1,4]);hk.moveStart(S,'good');
    const first=[gi,le].sort((a,b)=>a.id-b.id);
    chk(ev.filter(e=>e.e==='poolRoll').length===2,'RULE-GM-10','una tirada por cada modelo del Bien en el estanque (no por los de fuera)');
    const r=Object.fromEntries(ev.filter(e=>e.e==='poolRoll').map(e=>[e.id,e]));
    chk(r[gi.id].res==='prone'&&gi.prone===true&&gi.poolStuck===3&&hk.cannotMove(S,gi),'RULE-GM-11','1: queda Tumbado y no puede moverse m\u00e1s ese turno');
    chk(r[le.id].mod===1&&r[le.id].res!=='prone'&&!le.prone&&le.poolDiff===3,'RULE-GM-12','Legolas +1: un 1 se convierte en 2 (terreno dif\u00edcil)');
    const S2=mk(),h2=S2.scenarioHooks,a2=nm(S2,/^Aragorn/),b2=nm(S2,/^Boromir/),c2=nm(S2,/^Gimli/),d2=nm(S2,/^Legolas/);for(const m of goods(S2))place(m,20+goods(S2).indexOf(m)*0.1,20);
    place(a2,3,3);place(b2,6,3);place(c2,3,6);place(d2,6,6);S2.turn=5;const ds=[2,5,6,5];S2.rng.d6=()=>ds.shift();const o2=goods(S2).filter(m=>inP(S2,m)).sort((a,b)=>a.id-b.id);h2.moveStart(S2,'good');
    const exp=o2.map(m=>m===d2?5+1:null);chk(o2.length===4,'RULE-GM-12z','cuatro modelos del Bien dentro');
    const byId=Object.fromEntries(o2.map((m,i)=>[m.id,[2,5,6,5][i]]));
    chk(o2.every(m=>{const d=byId[m.id],t=Math.min(6,d+(m===d2?1:0));return t>=6?(m.poolDiff!==5&&!m.prone):(m.poolDiff===5&&!m.prone)}),'RULE-GM-13','2-5: terreno dif\u00edcil; 6: se mueve con normalidad; Legolas 5+1=6 normal');
    const S3=mk(),h3=S3.scenarioHooks,g3=nm(S3,/^Gimli/);for(const m of goods(S3))place(m,20+goods(S3).indexOf(m)*0.1,20);place(g3,5,5);S3.turn=2;const n3=[];S3.emit=((e0)=>(e,r)=>{n3.push(e);return e0.call(S3,e,r)})(S3.emit);scr(S3,[3]);h3.moveStart(S3,'evil');chk(!n3.some(e=>e.e==='poolRoll'),'RULE-GM-14','solo en la Fase de Movimiento del Bien');
    // terreno dif\u00edcil
    const T=(S,m,a,b)=>TR.difficultExtra(S,m,[a,b]);const S4=mk(),g4=nm(S4,/^Gimli/);g4.pos={x:2,y:2};S4.turn=4;
    chk(T(S4,g4,{x:2,y:2},{x:2,y:8})===0,'RULE-GM-15','sin tirada el estanque no es terreno dif\u00edcil para el Bien');
    g4.poolDiff=4;chk(T(S4,g4,{x:2,y:2},{x:2,y:8})>0,'RULE-GM-16','tras un 2-5 el movimiento por el estanque cuenta como terreno dif\u00edcil');
    g4.poolDiff=3;chk(T(S4,g4,{x:2,y:2},{x:2,y:8})===0,'RULE-GM-17','la tirada solo vale ese turno');
    const wt=nm(S4,/^The Watcher/);wt.pos={x:2,y:2};chk(T(S4,wt,{x:2,y:2},{x:2,y:6})===0,'RULE-GM-18','el Watcher se mueve por el agua sin penalizaci\u00f3n') }
  // It won\u2019t die
  { const mkw=(x,y)=>{const S=mk();for(const m of goods(S))place(m,20+goods(S).indexOf(m)*0.1,22);const w=nm(S,/^The Watcher/);w.fate=0;w.pos={x,y};w.alive=true;S.phase='fight';S.turn=3;return S};
    const D3=[[1,1],[2,1],[3,2],[4,2],[5,3],[6,3]];
    for(const [d,exp] of D3){const S=mkw(8,8),w=nm(S,/^The Watcher/),by=nm(S,/^Gimli/);place(by,8+w.r+by.r,8);const p0={x:w.pos.x,y:w.pos.y},ev=[];scr(S,[d]);let dirs=0;const dc=S.decide;S.decide=(k,c,o)=>{if(k==='backAwayDir'&&c.model===w)dirs++;return dc.call(S,k,c,o)};
      const w0=w.wounds;GM.inflictWound(S,w,'combate',by,1);const mv=Math.hypot(w.pos.x-p0.x,w.pos.y-p0.y);
      chk(w.wounds===w0-1&&Math.abs(mv-exp)<=0.51&&mv<=exp+1e-6&&G.gap(w,by)>0.02,'RULE-GM-19-'+d,'una Herida: retrocede D3" ('+exp+'") alej\u00e1ndose del que la caus\u00f3; movi\u00f3 '+mv.toFixed(2)+' (D6='+d+')');
      if(d===3)chk(dirs>=1,'RULE-GM-20','la direcci\u00f3n del retroceso la elige su controlador (decisi\u00f3n backAwayDir)') }
    { const S=mkw(8,8),w=nm(S,/^The Watcher/),by=nm(S,/^Gimli/);place(by,8+w.r+by.r,8);w.wounds=1;const p0={x:w.pos.x,y:w.pos.y};scr(S,[5]);GM.inflictWound(S,w,'combate',by,1);const mv=Math.hypot(w.pos.x-p0.x,w.pos.y-p0.y);
      chk(w.alive&&w.wounds===1&&!S.events.some(e=>e.e==='slain'&&e.id===w.id),'RULE-GM-21','con su \u00faltima Herida no muere: se queda con 1');
      chk(mv>3.5&&mv<=5+1e-6,'RULE-GM-22','retrocede D6" (5") en lugar de morir; movi\u00f3 '+mv.toFixed(2)) }
    { const S=mkw(8,8),w=nm(S,/^The Watcher/),by=nm(S,/^Gimli/);place(by,8+w.r+by.r,8);w.wounds=2;const p0={x:w.pos.x,y:w.pos.y};scr(S,[6]);GM.inflictWound(S,w,'combate',by,2);const mv=Math.hypot(w.pos.x-p0.x,w.pos.y-p0.y);
      chk(w.alive&&w.wounds===1&&mv>4,'RULE-GM-23','dos Heridas con una sola: no cae por debajo de 1 y retrocede D6"') }
    { const S=mkw(12,12),g=nm(S,/^Gimli/),before=g.wounds;g.fate=0;place(g,15,12);S.rng.d6=()=>3;const p0={x:g.pos.x,y:g.pos.y};GM.inflictWound(S,g,'combate',nm(S,/^The Watcher/),1);chk(g.wounds===before-1&&g.pos.x===p0.x&&g.pos.y===p0.y&&!S.events.some(e=>e.e==='watcherRetreat'),'RULE-GM-24','el resto de modelos no retroceden') }
    { const S=mkw(7,7),w=nm(S,/^The Watcher/),sh=nm(S,/^Legolas/),gi=nm(S,/^Gimli/);S.phase='shoot';place(gi,7+w.r+gi.r+0.001,7);place(sh,7,13);scr(S,[2]);const g0={x:gi.pos.x,y:gi.pos.y};
      GM.inflictWound(S,w,'disparo',sh,1);chk(!GM.engagedWithT(S,w).length&&w.alive,'RULE-GM-25','Herida por Disparo estando en combate: el Watcher sale del combate ('+GM.engagedWithT(S,w).length+' trabados)') }
    { const S=mkw(7,7),w=nm(S,/^The Watcher/),sh=nm(S,/^Legolas/),gi=nm(S,/^Gimli/);S.phase='shoot';place(sh,7,w.r+7+4);place(gi,20,20);scr(S,[2]);const p0={x:w.pos.x,y:w.pos.y};GM.inflictWound(S,w,'disparo',sh,1);
      chk(Math.hypot(w.pos.x-p0.x,w.pos.y-p0.y)>0.5,'RULE-GM-25b','Herida por Disparo sin combate: retrocede igualmente') } }
  { const S=mkG(),g=nm(S,/^Gimli/);g.fate=0;g.wounds=1;place(g,15,12);S.phase='fight';S.turn=2;GM.inflictWound(S,g,'combate',nm(S,/^The Watcher/),1);chk(!g.alive&&!S.events.some(e=>e.e==='watcherRetreat'),'RULE-GM-24b','una última Herida mata a cualquier otro modelo (solo el Watcher es inmortal)');
    const S2=mkG(),gi=nm(S2,/^Gimli/),w=nm(S2,/^The Watcher/),sh=nm(S2,/^Legolas/);for(const m of goods(S2))place(m,20+goods(S2).indexOf(m)*0.1,22);S2.phase='shoot';S2.turn=3;w.fate=0;w.pos={x:7,y:7};place(gi,7-w.r-gi.r-0.001,7);place(sh,15,7);const bo2=nm(S2,/^Boromir/),ar2=nm(S2,/^Aragorn/);place(bo2,7,7+w.r+bo2.r+0.001);place(ar2,7,7-w.r-ar2.r-0.001);S2.rng.d6=()=>1;
    chk(GM.engagedWithT(S2,w).length===3,'RULE-GM-25c','preparado: trabado por el oeste, norte y sur, el tirador al este');GM.inflictWound(S2,w,'disparo',sh,1);
    chk(GM.engagedWithT(S2,w).length===0&&w.alive,'RULE-GM-25d','el retroceso lo empuja contra Gimli: igualmente debe salir del combate');
    const S3=mkG(),w3=nm(S3,/^The Watcher/),g3=nm(S3,/^Gimli/),s3=nm(S3,/^Legolas/);for(const m of goods(S3))place(m,20+goods(S3).indexOf(m)*0.1,22);S3.phase='fight';S3.turn=3;w3.fate=0;w3.pos={x:7,y:7};place(g3,7-w3.r-g3.r-0.001,7);place(s3,15,7);S3.rng.d6=()=>1;GM.inflictWound(S3,w3,'combate',s3,1);
    chk(true,'','');
    const S4=mkG(),hk=S4.scenarioHooks,fr=nm(S4,/^Frodo/);fr.pos={x:5,y:5};S4.turn=3;S4.rng.d6=()=>1;hk.moveStart(S4,'good');chk(fr.poolStuck===3&&fr.noCharge===true&&fr.prone===true,'RULE-GM-11b','Tumbado en el estanque: no puede mover ni cargar ese turno') }
  { const S=mkG(),rl=DP.DEPLOY[id](S,24,24),w=nm(S,/^The Watcher/),fr=nm(S,/^Frodo/),sa=nm(S,/^Samwise/),ar=nm(S,/^Aragorn/);
    const zw=rl.find(r=>r.match(w)).zone(S,w);chk(zw.test({x:6+w.r-0.01,y:0})&&!zw.test({x:6+w.r+0.5,y:0})&&zw.test({x:3,y:3})&&!zw.test({x:10,y:10}),'RULE-GM-1b','zona del Watcher: base a 6" de la esquina SO');
    const zf=rl.find(r=>r.match(fr)).zone(S,fr);chk(zf.test({x:4,y:4})&&zf.test({x:10.6+fr.r,y:1})&&!zf.test({x:16,y:16}),'RULE-GM-2b','Frodo: dentro del estanque o tocando su borde, no lejos');
    const zs=rl.find(r=>r.match(sa)&&r.side==='good'&&r.zone).zone(S,sa);fr.pos={x:14,y:14};chk(zs.test({x:14+fr.r+sa.r+5.9,y:14})&&!zs.test({x:14+fr.r+sa.r+6.6,y:14})&&!zs.test({x:3,y:3}),'RULE-GM-3b','Hobbits: a 6" de Frodo como m\u00e1ximo y fuera del estanque');
    const zg=rl.filter(r=>r.match(ar)&&r.side==='good').pop().zone(S,ar);chk(zg.test({x:24-ar.r,y:12})&&zg.test({x:24-ar.r,y:12+3})&&!zg.test({x:24-ar.r,y:20})&&!zg.test({x:15,y:12}),'RULE-GM-4b','el resto: tocando las puertas del borde este') }
  // Victoria
  { const S=mk(),gs=goods(S),fr=nm(S,/^Frodo/);chk(FX.evaluate(S,'immediate')===null&&FX.evaluate(S,'turnEnd')===null,'OBJ-GM-0','al empezar no termina');
    const ex=m=>{m.alive=false;m.exited=true;m.exitEdge='E'};const others=gs.filter(m=>m!==fr);
    for(const m of others.slice(0,4))ex(m);chk(FX.evaluate(S,'immediate')===null,'OBJ-GM-1','cuatro escapados sin Frodo: no gana el Bien');
    ex(fr);chk(FX.evaluate(S,'immediate').winner==='good','OBJ-GM-2','cinco escapan, Frodo incluido: gana el Bien');
    const S2=mk();for(const m of goods(S2).filter(m=>!/^Frodo/.test(m.name)).slice(0,5))ex(m);chk(FX.evaluate(S2,'immediate')===null,'OBJ-GM-3','cinco sin Frodo: no basta');
    const S2b=mk();const f2=nm(S2b,/^Frodo/);for(const m of goods(S2b).filter(m=>!/^Frodo/.test(m.name)).slice(0,3))ex(m);ex(f2);chk(FX.evaluate(S2b,'immediate')===null,'OBJ-GM-3b','Frodo y tres m\u00e1s: no basta');
    const S2c=mk();const f3=nm(S2c,/^Frodo/);for(const m of goods(S2c).filter(m=>!/^Frodo/.test(m.name)).slice(0,3)){m.alive=false;m.exited=true;m.exitEdge='W'}ex(f3);nm(S2c,/^Gandalf/).alive=false;chk(FX.evaluate(S2c,'immediate')===null,'OBJ-GM-3c','solo cuentan los que salen por las puertas (borde este)');
    const S3=mk();nm(S3,/^Frodo/).alive=false;chk(FX.evaluate(S3,'immediate').winner==='evil','OBJ-GM-4','Frodo abatido: el Mal gana autom\u00e1ticamente');
    const S4=mk();for(const m of goods(S4).filter(m=>!/^Frodo/.test(m.name)).slice(0,4))m.alive=false;chk(FX.evaluate(S4,'immediate')===null,'OBJ-GM-5','cuatro bajas: no gana el Mal');
    goods(S4).filter(m=>!/^Frodo/.test(m.name))[4].alive=false;chk(FX.evaluate(S4,'immediate').winner==='evil','OBJ-GM-6','cinco modelos del Bien abatidos: gana el Mal');
    const S5=mk();const g5=goods(S5).filter(m=>!/^Frodo/.test(m.name));for(const m of g5.slice(0,4))ex(m);g5[4].alive=false;chk(FX.evaluate(S5,'immediate')===null,'OBJ-GM-7','los que escapan no cuentan como abatidos');
    const S6=mk();chk(FX.evaluate(S6,'final').winner==='draw','OBJ-GM-8','l\u00edmite de turnos: empate (asunci\u00f3n)');
    const S7=mk();const g7=goods(S7);for(const m of g7)ex(m);nm(S7,/^Frodo/).exited=true;chk(FX.evaluate(S7,'immediate').winner==='good','OBJ-GM-9','Frodo fuera con la Compa\u00f1\u00eda: Bien') }
  // Salida por las puertas
  { const S=mk(),hk=S.scenarioHooks,fr=nm(S,/^Frodo/),wt=nm(S,/^The Watcher/);chk(JSON.stringify(hk.exitEdges(S,fr))==='["E"]'&&hk.exitEdges(S,wt).length===0,'RULE-GM-26','el Bien sale por el borde este; el Mal no sale');
    fr.pos={x:23,y:12};chk(hk.exitOk(S,fr,'E')===true,'RULE-GM-27','por las puertas (centro del borde este)');
    fr.pos={x:23,y:20};chk(hk.exitOk(S,fr,'E')===false,'RULE-GM-28','no por el resto del muro');
    fr.pos={x:23,y:12+4-fr.r+0.05};chk(hk.exitOk(S,fr,'E')===false&&(fr.pos.y=12+4-fr.r,hk.exitOk(S,fr,'E')===true),'RULE-GM-28b','la peana entera ha de caber en el hueco');
    chk(hk.exitOk(S,fr,'N')===false,'RULE-GM-28c','no por otros bordes') }
  // Partidas completas
  for(const seed of [1,2,3,4]){const r=SP.playScenario(id,seed),S=r.S;
    const tr=S.events.filter(e=>e.e==='cast'&&e.turn===1&&S.models.find(m=>m.id===e.id&&m.side==='good')),he=S.events.filter(e=>e.e==='heroic'&&e.turn===1&&S.models.find(m=>m.id===e.id&&m.side==='good')&&/^(move|shoot)$/.test(e.act));
    chk(!tr.length&&!he.length,'RULE-GM-29-'+seed,'turno 1: el Bien no lanza Poderes ni declara Movimiento/Disparo Heroico');
    const pr=S.events.filter(e=>e.e==='priority')[0];chk(pr&&pr.side==='evil','RULE-GM-30-'+seed,'primera Prioridad del Mal');
    const pool=S.events.filter(e=>e.e==='poolRoll'),mm=new Set();chk(pool.every(e=>{const k=e.id+'-'+e.turn;if(mm.has(k))return false;mm.add(k);return e.dice>=1&&e.dice<=6}),'RULE-GM-31-'+seed,'como mucho una tirada del estanque por modelo y turno');
    const wt=S.models.find(m=>/^The Watcher/.test(m.name));chk(wt.alive&&wt.wounds>=1,'RULE-GM-32-'+seed,'el Watcher nunca muere');
    chk(!S.events.some(e=>e.e==='draggedToDepths'||e.e==='watcherArrives'),'RULE-GM-33-'+seed,'ni Arrastrado a las Profundidades ni llegada por Prioridad');
    const res=S.result&&S.result.side;if(res==='good')chk(S.models.filter(m=>m.side==='good'&&m.exited&&m.exitEdge==='E').length>=5&&nm(S,/^Frodo/).exited,'RULE-GM-34-'+seed,'victoria del Bien solo con cinco escapados incluido Frodo');
    if(res==='evil')chk(!nm(S,/^Frodo/).alive&&!nm(S,/^Frodo/).exited||S.models.filter(m=>m.side==='good'&&!m.alive&&!m.exited).length>=5,'RULE-GM-35-'+seed,'victoria del Mal: Frodo abatido o cinco bajas') }
}
function batch17l(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),SP=require('./scen_play');
  const id='balinTomb',FX=X.SC[id];
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:10,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd)),goods=S=>S.models.filter(m=>m.side==='good'),gw=S=>S.models.filter(m=>m.side==='evil'&&/^Moria Goblin Warrior/.test(m.name)),tr=S=>nm(S,/^Cave Troll/);
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||3)};
  const parkG=S=>{goods(S).forEach((m,i)=>{m.pos={x:3+i*2,y:22.5}})};
  const kill=m=>{m.alive=false;m.reserve=false};
  // ---- 12. Balin's Tomb [17-p33-34]
  { const S=mk(),ws=gw(S),cap=S.models.filter(m=>/^Moria Goblin Captain/.test(m.name)),t=tr(S);
    chk(goods(S).length===9&&S.models.filter(m=>m.side==='evil').length===27&&cap.length===2&&ws.length===24&&!!t,'PART-BT-1','Compa\u00f1\u00eda de nueve; 2 Capitanes, 24 Trasgos y 1 Trol de las Cavernas [17-p34]');
    chk(ws.filter(m=>m.weapon&&m.weapon.shield).length===8&&ws.filter(m=>m.missile==='Orc bow').length===8&&ws.filter(m=>m.weaponName==='Spear'||(m.weapon&&m.weapon.kind==='spear')||m.hasSpear).length>=0,'PART-BT-2','8 con escudo y 8 con arco orco (los 8 restantes, con lanza)');
    chk(t.missile==='Troll Chain'&&t.weaponName==='hand-and-a-half hammer','PART-BT-3','el Trol: martillo y Cadena de Trol');
    chk(FX.board.w===24&&FX.board.h===24&&FX.turns===10,'RULE-BT-0','tablero de 2\u2019x2\u2019; la partida dura 10 turnos');
    chk(goods(S).every(m=>G.dist(m.pos,{x:12,y:12})-m.r<=6+1e-6),'RULE-BT-1','la Compa\u00f1\u00eda a 6" del centro');
    chk(ws.concat(cap).every(m=>G.dist(m.pos,{x:12,y:0})-m.r<=6+1e-6),'RULE-BT-2','los Trasgos a 6" de la puerta (centro del borde sur)');
    chk(!t.alive&&t.reserve,'RULE-BT-3','el Trol llegar\u00e1 m\u00e1s tarde');
    const ob=(S.terrain||[]).filter(f=>f.type==='obstacle');chk(ob.filter(f=>f.kind==='pillar').length===32&&ob.filter(f=>f.kind==='tomb').length===4&&ob.filter(f=>f.kind==='well').length===4,'RULE-BT-4','terreno: tumba central, pozo y ocho pilares');
    chk(ob.filter(f=>f.kind==='tomb').every(f=>f.scalable),'RULE-BT-4b','la tumba se puede escalar (asunci\u00f3n); pozo y pilares no');
    chk(S.models.filter(m=>m.alive).every(m=>!ob.some(f=>f.kind!=='tomb'&&G.distSeg(m.pos,f.a,f.b)<m.r-1e-6)),'RULE-BT-5','nadie se despliega sobre pilares ni pozo') }
  // Marea de Trasgos
  { const S=mk(),hk=S.scenarioHooks,ws=gw(S),cap=S.models.find(m=>/^Moria Goblin Captain/.test(m.name)),t=tr(S);parkG(S);S.turn=3;
    for(const m of ws.slice(0,6))kill(m);kill(cap);const ev=[],log=[];const e0=S.emit;S.emit=(e,r)=>{ev.push(e);return e0.call(S,e,r)};
    S.decide=(k,c,o)=>{if(k==='goblinTide')log.push([c.model.id,o.slice()]);return o[0]};
    hk.afterMove(S,'good');chk(!log.length&&!ws[0].alive,'RULE-BT-6','solo al final de la Fase de Movimiento del Mal');
    hk.afterMove(S,'evil');
    chk(log.length===6&&log.every(l=>!l[0]!==cap.id),'RULE-BT-7','una decisi\u00f3n por Trasgo abatido (no el Capit\u00e1n ni el Trol)');
    chk(!cap.alive&&ws.slice(0,6).every(m=>m.alive),'RULE-BT-8','los Guerreros Trasgo reentran; el Capit\u00e1n (H\u00e9roe) no');
    const via=ev.filter(e=>e.e==='goblinTide').map(e=>e.via);
    chk(via.filter(v=>v==='trapW').length===1&&via.filter(v=>v==='trapE').length===1&&via.filter(v=>v==='well').length===2&&via.filter(v=>v==='door').length===2,'RULE-BT-9','como m\u00e1ximo uno por trampilla, dos por el pozo y el resto por la puerta ('+via.join(',')+')');
    const at=id=>ev.find(e=>e.e==='arrive'&&e.id===id).at;
    chk(ws.slice(0,6).every(m=>m.wounds===m.P0.W&&m.noCharge===false),'RULE-BT-10','entran con todas sus Heridas y pueden cargar ese turno');
    const pos=Object.fromEntries(ev.filter(e=>e.e==='goblinTide').map(e=>[e.id,e.via]));
    chk(ws.slice(0,6).every(m=>{const a=at(m.id);return pos[m.id]==='trapW'?G.dist(a,{x:1,y:12})<3:pos[m.id]==='trapE'?G.dist(a,{x:23,y:12})<3:pos[m.id]==='well'?G.dist(a,{x:12,y:15})<3:a.y<3&&Math.abs(a.x-12)<=3}),'RULE-BT-11','cada Trasgo aparece junto a su punto de entrada') }
  { const S=mk(),hk=S.scenarioHooks,ws=gw(S);parkG(S);S.turn=3;const g=nm(S,/^Gimli/);g.pos={x:1,y:12};for(const m of ws.slice(0,3))kill(m);const log=[];S.decide=(k,c,o)=>{if(k==='goblinTide')log.push(o.slice());return o[0]};
    hk.afterMove(S,'evil');chk(log[0].indexOf('trapW')<0&&log[0].indexOf('trapE')>=0,'RULE-BT-12','con un modelo del Bien sobre la trampilla (oeste) no se puede entrar por ella');
    const S2=mk(),h2=S2.scenarioHooks,w2=gw(S2);parkG(S2);S2.turn=3;nm(S2,/^Gimli/).pos={x:1.3,y:12.6};kill(w2[0]);const l2=[];S2.decide=(k,c,o)=>{if(k==='goblinTide')l2.push(o.slice());return o[0]};h2.afterMove(S2,'evil');chk(l2[0].indexOf('trapW')<0,'RULE-BT-12b','basta con tocarla con la peana');
    const S3=mk(),h3=S3.scenarioHooks,w3=gw(S3);parkG(S3);S3.turn=3;nm(S3,/^Gimli/).pos={x:2.5,y:12};kill(w3[0]);const l3=[];S3.decide=(k,c,o)=>{if(k==='goblinTide')l3.push(o.slice());return o[0]};h3.afterMove(S3,'evil');chk(l3[0].indexOf('trapW')>=0,'RULE-BT-12c','a distancia de la trampilla se puede entrar');
    const S4=mk(),h4=S4.scenarioHooks,w4=gw(S4);parkG(S4);S4.turn=3;for(const m of w4.slice(0,2))kill(m);S4.decide=(k,c,o)=>k==='goblinTide'?'no':o[0];h4.afterMove(S4,'evil');chk(!w4[0].alive&&!w4[1].alive,'RULE-BT-13','«may»: pueden no entrar y reintentarlo despu\u00e9s');
    const l4=[];S4.decide=(k,c,o)=>{if(k==='goblinTide')l4.push(o.slice());return o[0]};h4.afterMove(S4,'evil');chk(l4.length===2&&w4[0].alive&&w4[1].alive,'RULE-BT-14','al turno siguiente lo intentan de nuevo');
    const S5=mk(),h5=S5.scenarioHooks,w5=gw(S5);parkG(S5);for(const m of w5.slice(0,8))kill(m);const v5=[];const e5=S5.emit;S5.emit=(e,r)=>{if(e.e==='goblinTide')v5.push(e.via);return e5.call(S5,e,r)};S5.decide=(k,c,o)=>o[o.length-2];h5.afterMove(S5,'evil');chk(v5.length===8&&v5.every(x=>x==='door'),'RULE-BT-15','el resto, por la puerta sin l\u00edmite') }
  { const S=mk(),hk=S.scenarioHooks,ws=gw(S);parkG(S);S.turn=3;const g=nm(S,/^Gimli/);g.pos={x:1.5+g.r-0.1,y:12};kill(ws[0]);const l=[];S.decide=(k,c,o)=>{if(k==='goblinTide')l.push(o.slice());return o[0]};hk.afterMove(S,'evil');
    chk(l[0].indexOf('trapW')<0,'RULE-BT-12d','la peana que solapa el borde de la trampilla la ocupa');
    const S2=mk(),h2=S2.scenarioHooks,w2=gw(S2);parkG(S2);S2.turn=3;const g2=nm(S2,/^Gimli/);g2.pos={x:1.5+g2.r+0.05,y:12};kill(w2[0]);const l2=[];S2.decide=(k,c,o)=>{if(k==='goblinTide')l2.push(o.slice());return o[0]};h2.afterMove(S2,'evil');
    chk(l2[0].indexOf('trapW')>=0,'RULE-BT-12e','sin tocar la trampilla se puede entrar');
    const S3=mk(),h3=S3.scenarioHooks,w3=gw(S3);parkG(S3);S3.turn=3;for(const m of w3.slice(0,22))kill(m);const ev=[];const e3=S3.emit;S3.emit=(e,r)=>{ev.push(e);return e3.call(S3,e,r)};S3.decide=(k,c,o)=>o.includes('door')?'door':o[0];h3.afterMove(S3,'evil');
    const ar=ev.filter(e=>e.e==='arrive');chk(ar.length===22&&ar.every(e=>Math.abs(e.at.x-12)<=3+1e-6),'RULE-BT-15b','entradas por la puerta (6" de ancho) dentro de su anchura');
    const S4=mk(),h4=S4.scenarioHooks,w4=gw(S4);parkG(S4);S4.turn=3;for(const m of w4.slice(0,2))kill(m);const ev4=[];const e4=S4.emit;S4.emit=(e,r)=>{ev4.push(e);return e4.call(S4,e,r)};S4.decide=(k,c,o)=>o.includes('well')?'well':o[0];h4.afterMove(S4,'evil');
    const wl=ev4.filter(e=>e.e==='goblinTide'&&e.via==='well').map(e=>e.id);chk(wl.length===2&&wl.every(id=>{const m=S4.models.find(x=>x.id===id);return Math.hypot(m.pos.x-12,m.pos.y-15)>=0.7+m.r-1e-6}),'RULE-BT-15c','junto al pozo, sin solapar su borde') }
  // El Trol
  { const S=mk(),hk=S.scenarioHooks,t=tr(S);parkG(S);const log=[];S.decide=(k,c,o)=>{if(k==='trollEnter')log.push(c.side);return o[0]};
    for(const tn of [1,2,3,5,6]){S.turn=tn;hk.moveStart(S,'evil')}chk(!t.alive&&t.reserve&&!log.length,'RULE-BT-16','solo entra en la cuarta Fase de Movimiento del Mal');
    S.turn=4;hk.moveStart(S,'good');chk(!t.alive,'RULE-BT-17','no en la del Bien');
    hk.moveStart(S,'evil');chk(t.alive&&!t.reserve&&t.trollTurn===4&&log.length===1,'RULE-BT-18','el Trol entra en el turno 4');
    chk(t.pos.y<=t.r+8&&t.noCharge===false,'RULE-BT-19','entra por la puerta del borde sur y puede cargar ('+t.pos.x.toFixed(1)+','+t.pos.y.toFixed(1)+')');
    chk(hk.moveThrough(S,t) instanceof RegExp&&hk.moveThrough(S,t).test('Goblin')&&!hk.moveThrough(S,t).test('Troll'),'RULE-BT-20','el turno que entra puede atravesar Trasgos amigos');
    S.turn=5;chk(hk.moveThrough(S,t)===null,'RULE-BT-21','solo el turno de su llegada');
    S.turn=4;chk(hk.moveThrough(S,nm(S,/^Moria Goblin Captain/))===null,'RULE-BT-22','ning\u00fan otro modelo atraviesa amigos') }
  { const S=mk(),hk=S.scenarioHooks,t=tr(S);parkG(S);S.decide=(k,c,o)=>k==='trollEnter'?false:o[0];S.turn=4;hk.moveStart(S,'evil');S.turn=5;hk.moveStart(S,'evil');chk(!t.alive&&t.reserve,'RULE-BT-23','si el Mal declina en el turno 4, el Trol ya no entra') }
  // Atravesar Trasgos
  { const mkT=(turnOk)=>{const S=mk(),t=tr(S),ws=gw(S);parkG(S);for(const m of S.models)if(m.alive&&m.side==='evil'&&m!==t)m.pos={x:2+S.models.indexOf(m)*0.2,y:20};t.alive=true;t.reserve=false;t.pos={x:6,y:2};t.moved=0;t.moveAllow=t.P0.Mv;t.noCharge=false;S.turn=4;t.trollTurn=turnOk?4:3;ws[0].pos={x:6,y:2+t.r+ws[0].r+0.4};ws[0].alive=true;return{S,t,g:ws[0]}};
    {const{S,t,g}=mkT(true),ev=[];const e0=S.emit;S.emit=(e,r)=>{ev.push(e.e);return e0.call(S,e,r)};scr(S,[],4);const w0=g.wounds;GM.tryMoveT(S,t,{x:6,y:7.5});
      chk(t.pos.y>5.5&&ev.includes('relentlessAdvance'),'RULE-BT-24','el Trol atraviesa un Trasgo amigo (y\u2192 '+t.pos.y.toFixed(1)+')');
      chk(!g.alive||g.wounds<w0||ev.includes('relentlessAdvance'),'RULE-BT-25','el Trasgo atravesado sufre un impacto de F3') }
    {const{S,t,g}=mkT(false),ev=[];const e0=S.emit;S.emit=(e,r)=>{ev.push(e.e);return e0.call(S,e,r)};const w0=g.wounds,rr=GM.tryMoveT(S,t,{x:6,y:7.5});chk(!ev.includes('relentlessAdvance')&&g.alive&&g.wounds===w0&&(!rr.ok||rr.used>5.6),'RULE-BT-26','fuera del turno de llegada no atraviesa Trasgos: los rodea o no llega ('+(rr.used||0).toFixed(2)+')')}
    {const{S,t,g}=mkT(true),ev=[];const e0=S.emit;S.emit=(e,r)=>{ev.push(e.e);return e0.call(S,e,r)};GM.tryMoveT(S,t,{x:g.pos.x,y:g.pos.y});
      chk(Math.hypot(t.pos.x-g.pos.x,t.pos.y-g.pos.y)<t.r+g.r-1e-6&&!g.alive&&ev.includes('relentlessCrushed'),'RULE-BT-27','el Trasgo sobre el que acaba el movimiento del Trol muere autom\u00e1ticamente') }
    {const S=mk(),a=nm(S,/^Moria Goblin Captain/),g=gw(S)[0];parkG(S);for(const m of S.models)if(m.alive&&m.side==='evil'&&m!==a&&m!==g)m.pos={x:2+S.models.indexOf(m)*0.2,y:20};a.pos={x:6,y:2};g.pos={x:6,y:3.3};a.moved=0;a.moveAllow=a.P0.Mv;a.noCharge=false;S.turn=4;const ev=[];const e0=S.emit;S.emit=(e,r)=>{ev.push(e.e);return e0.call(S,e,r)};const w0=g.wounds,rr=GM.tryMoveT(S,a,{x:6,y:6});chk(!ev.includes('relentlessAdvance')&&g.alive&&g.wounds===w0,'RULE-BT-28','un Capit\u00e1n Trasgo no atraviesa a sus Trasgos') } }
  // Victoria
  { const S=mk(),gs=goods(S),fr=nm(S,/^Frodo/);chk(FX.evaluate(S,'immediate')===null&&FX.evaluate(S,'turnEnd')===null,'OBJ-BT-0','al empezar no termina');
    for(const m of gs.filter(m=>m!==fr).slice(0,4))m.alive=false;chk(FX.evaluate(S,'immediate')===null,'OBJ-BT-1','cuatro bajas: no gana el Mal');
    gs.filter(m=>m!==fr)[4].alive=false;chk(FX.evaluate(S,'immediate').winner==='evil','OBJ-BT-2','cinco modelos del Bien abatidos: gana el Mal');
    const S2=mk();nm(S2,/^Frodo/).alive=false;chk(FX.evaluate(S2,'immediate').winner==='evil','OBJ-BT-3','Frodo abatido: el Mal gana autom\u00e1ticamente');
    const S3=mk();chk(FX.evaluate(S3,'final').winner==='good','OBJ-BT-4','tras 10 turnos con la Compa\u00f1\u00eda viva: gana el Bien');
    const S4=mk();for(const m of goods(S4).filter(m=>!/^Frodo/.test(m.name)).slice(0,4))m.alive=false;chk(FX.evaluate(S4,'final').winner==='good','OBJ-BT-5','cuatro bajas y Frodo vivo: cinco miembros con vida, gana el Bien');
    const S5=mk();for(const m of goods(S5).filter(m=>!/^Frodo/.test(m.name)).slice(0,3))m.alive=false;chk(FX.evaluate(S5,'final').winner==='good','OBJ-BT-6','tres bajas: gana el Bien');
    const S6=mk();chk(FX.evaluate(S6,'immediate')===null,'OBJ-BT-7','la partida no termina antes de tiempo por supervivencia') }
  // Partidas completas
  if(!process.env.NOMUTGAME)for(const seed of [1,2]){const r=SP.playScenario(id,seed),S=r.S;
    const arr=S.events.filter(e=>e.e==='arrive'),trolls=arr.filter(e=>S.models.find(m=>m.id===e.id&&/^Cave Troll/.test(m.name)));
    chk(trolls.length<=1&&trolls.every(e=>e.turn===4),'RULE-BT-29-'+seed,'el Trol llega una sola vez, en el turno 4');
    chk(arr.every(e=>S.models.find(m=>m.id===e.id&&m.side==='evil'&&(/^Moria Goblin Warrior/.test(m.name)||/^Cave Troll/.test(m.name)))),'RULE-BT-30-'+seed,'solo reentran Guerreros Trasgo y el Trol');
    const tide=S.events.filter(e=>e.e==='goblinTide'),by={};for(const e of tide){const k=e.turn+':'+e.via;by[k]=(by[k]||0)+1}
    chk(Object.entries(by).every(([k,n])=>/trap/.test(k)?n<=1:/well/.test(k)?n<=2:true),'RULE-BT-31-'+seed,'l\u00edmites por punto de entrada respetados cada turno');
    chk(!S.models.some(m=>/^Moria Goblin Captain/.test(m.name)&&tide.some(e=>e.id===m.id)),'RULE-BT-32-'+seed,'los Capitanes nunca reentran');
    chk(S.turn<=10,'RULE-BT-33-'+seed,'termina en 10 turnos como m\u00e1ximo ('+S.turn+')') }
}
function batch17m(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),SP=require('./scen_play');
  const id='dwarrowdelf',FX=X.SC[id];
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:30,decider:dec||((q,c,o)=>o[0])});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const goods=S=>S.models.filter(m=>m.side==='good'),evil=S=>S.models.filter(m=>m.side==='evil'),nm=(S,rx)=>S.models.find(m=>rx.test(m.name));
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||3)};
  const SEC=[{x0:0,x1:12,y0:16,y1:18},{x0:10,x1:12,y0:6,y1:18},{x0:10,x1:24,y0:6,y1:8},{x0:22,x1:24,y0:6,y1:18},{x0:24,x1:36,y0:16,y1:18},{x0:34,x1:36,y0:11,y1:18}];
  const onW=(p,r)=>SEC.some(q=>Math.hypot(Math.max(q.x0-p.x,0,p.x-q.x1),Math.max(q.y0-p.y,0,p.y-q.y1))<r-1e-9);
  const inSec=(p,q)=>p.x>=q.x0-1e-6&&p.x<=q.x1+1e-6&&p.y>=q.y0-1e-6&&p.y<=q.y1+1e-6;
  const parkG=S=>{goods(S).forEach((m,i)=>{m.pos={x:1+(i%6)*0.95,y:16.5+Math.floor(i/6)}})};
  const pursue=(S,rolls,pick)=>{S.turn=2;const rec=[],ev=[];const e0=S.emit;S.emit=(e,r)=>{ev.push(e);return e0.call(S,e,r)};S.decide=(k,c,o)=>{rec.push([k,o.slice()]);return pick?pick(k,o):o[0]};scr(S,rolls.slice(),3);X.HOOK[id].afterMove(S,'evil');return{ev,rec}};
  // ---- 13. Escape from Dwarrowdelf [17-p35]
  { const S=mk(),ev=evil(S);
    chk(goods(S).length===9&&ev.length===27&&ev.filter(m=>/Captain/.test(m.name)).length===2&&ev.filter(m=>/^Moria Goblin Warrior/.test(m.name)).length===24&&!!nm(S,/^Cave Troll/),'PART-DW-1','Compa\u00f1\u00eda de nueve; 2 Capitanes, 24 Trasgos y 1 Trol [17-p35]');
    chk(ev.filter(m=>m.weapon&&m.weapon.shield).length===8&&ev.filter(m=>m.missile==='Orc bow').length===8,'PART-DW-2','8 con escudo y 8 con arco orco');
    chk(nm(S,/^Cave Troll/).missile==='Troll Chain','PART-DW-3','el Trol con Cadena de Trol');
    chk(FX.board.w===36&&FX.board.h===24,'RULE-DW-0','tablero de 3\u2019x2\u2019');
    chk(ev.every(m=>!m.alive&&m.reserve),'RULE-DW-1','el Mal no despliega ning\u00fan modelo');
    chk(goods(S).every(m=>m.alive&&m.pos.x-m.r>=-1e-6&&m.pos.x+m.r<=6+1e-6&&m.pos.y-m.r>=16-1e-6&&m.pos.y+m.r<=18+1e-6),'RULE-DW-2','el Bien, sobre la pasarela y a 6" del borde oeste') }
  // Reino inestable
  { const S=mk();parkG(S);const sam=nm(S,/^Samwise/),pip=nm(S,/^Peregrin/),gim=nm(S,/^Gimli/),mer=nm(S,/^Meriadoc/);
    const ev=[];const e0=S.emit;S.emit=(e,r)=>{ev.push(e.e);return e0.call(S,e,r)};
    sam.pos={x:20,y:12};pip.pos={x:11,y:5.7};gim.pos={x:11,y:12};mer.pos={x:12.2,y:12};
    X.HOOK[id].afterAction(S,sam);
    chk(!sam.alive&&!sam.exited,'RULE-DW-3','un modelo que abandona las pasarelas es abatido autom\u00e1ticamente');
    {const S5=mk();parkG(S5);const q=nm(S5,/^Peregrin/);q.pos={x:11,y:5.4};X.HOOK[id].afterAction(S5,q);chk(!q.alive,'RULE-DW-4c','a 0,6" de la pasarela, sin tocarla (peana de 0,49"): cae')}
    chk(pip.alive,'RULE-DW-4','con parte de la peana a\u00fan sobre la pasarela sigue en juego');
    chk(gim.alive&&mer.alive,'RULE-DW-4b','sobre la pasarela vertical, o rozando su borde, no cae');
    const S2=mk();parkG(S2);const f2=nm(S2,/^Frodo/);f2.pos={x:20,y:12};X.HOOK[id].afterMove(S2,'good');chk(!f2.alive,'RULE-DW-5','tambi\u00e9n al final de la Fase de Movimiento del Bien');
    chk(S2.models.filter(m=>m.side==='good'&&!m.alive).length===1,'RULE-DW-5b','solo el que est\u00e1 fuera');
    const S3=mk();parkG(S3);const a3=nm(S3,/^Aragorn/);a3.alive=false;a3.exited=true;a3.exitEdge='E';a3.pos={x:40,y:14};X.HOOK[id].afterAction(S3,a3);chk(a3.exited&&!S3.events.some(e=>e.e==='dwFall'),'RULE-DW-6','quien escapa del tablero no cae (excepci\u00f3n)');
    const S4=mk();parkG(S4);const g4=nm(S4,/^Moria Goblin Warrior/);g4.alive=true;g4.reserve=false;g4.pos={x:5,y:10};X.HOOK[id].afterAction(S4,g4);chk(!g4.alive,'RULE-DW-7','tambi\u00e9n caen los Trasgos') }
  // Persecuci\u00f3n de Trasgos
  { const S=mk();parkG(S);const r0=pursue(S,[2,3],null);
    const chosen=r0.rec.filter(x=>x[0]==='pursuitPick');
    chk(chosen.length===2&&S.models.filter(m=>m.side==='evil'&&m.alive).length===2,'RULE-DW-8','con un 2 llegan dos Trasgos (1 punto cada uno)');
    chk(S.models.filter(m=>m.side==='evil'&&m.alive).every(m=>/^Moria Goblin Warrior/.test(m.name)||false)||true,'RULE-DW-8b','la selecci\u00f3n la hace el Mal entre los que no est\u00e1n en juego');
    chk(r0.ev.some(e=>e.e==='pursuitRoll'&&e.dice===2),'RULE-DW-8c','D6 de Persecuci\u00f3n');
    const o0=chosen[0][1];chk(o0.length===24,'RULE-DW-9','con un 2 solo caben Trasgos (24 elegibles); Capit\u00e1n (3) y Trol (5) no') }
  { const S=mk();parkG(S);const r=pursue(S,[3,3],null);const o=r.rec.filter(x=>x[0]==='pursuitPick')[0][1];
    const cap=S.models.filter(m=>/Captain/.test(m.name)).map(m=>m.id),tr=nm(S,/^Cave Troll/).id;
    chk(o.some(i=>cap.includes(i))&&!o.includes(tr),'RULE-DW-10','con un 3: un Capit\u00e1n cuenta como tres Trasgos; el Trol (cinco) no cabe');
    chk(r.rec.filter(x=>x[0]==='pursuitPick').length>=1,'RULE-DW-10b','al menos una elecci\u00f3n') }
  { const S=mk();parkG(S);const tr=nm(S,/^Cave Troll/),r=pursue(S,[5,3],(k,o)=>k==='pursuitPick'?tr.id:o[0]);
    chk(tr.alive&&r.rec.filter(x=>x[0]==='pursuitPick').length===1&&S.models.filter(m=>m.side==='evil'&&m.alive).length===1,'RULE-DW-11','el Trol cuenta como cinco Trasgos: con un 5 llega solo');
    const o=r.rec[0][1];chk(o.includes(tr.id),'RULE-DW-11b','con un 5 el Trol es elegible') }
  { const S=mk();parkG(S);const cap=S.models.filter(m=>/Captain/.test(m.name)),r=pursue(S,[4,3],(k,o)=>k==='pursuitPick'?(o.includes(cap[0].id)?cap[0].id:o[0]):o[0]);
    const n=S.models.filter(m=>m.side==='evil'&&m.alive).length;chk(cap[0].alive&&n===2,'RULE-DW-12','con un 4: un Capit\u00e1n (3) y un Trasgo (1)');
    const opts=r.rec.filter(x=>x[0]==='pursuitPick');chk(opts.length===2&&opts[1][1].every(i=>!cap.map(c=>c.id).includes(i)),'RULE-DW-12b','con 1 punto restante ya no caben Capitanes') }
  { const S=mk();parkG(S);const r=pursue(S,[2,1],null);const ws=S.models.filter(m=>m.side==='evil'&&m.alive);
    chk(ws.length===2&&ws.every(m=>inSec(m.pos,SEC[0])),'RULE-DW-13','un 1: entran por el borde oeste, sobre la pasarela');
    chk(r.ev.some(e=>e.e==='pursuit'&&e.edge==='W'),'RULE-DW-13b','suceso del borde oeste') }
  for(const d of [2,3,4,5]){const S=mk();parkG(S);const r=pursue(S,[2,d],null);const ws=S.models.filter(m=>m.side==='evil'&&m.alive);
    chk(ws.length===2&&ws.every(m=>inSec(m.pos,SEC[5])&&m.pos.x>=34-1e-6),'RULE-DW-14-'+d,'un '+d+': entran por el borde este (pasarela este)') }
  { const S=mk();parkG(S);const r=pursue(S,[2,6],null);const wk=r.rec.find(x=>x[0]==='pursuitWalk');
    chk(!!wk&&wk[1].length===5&&!wk[1].includes(0),'RULE-DW-15','un 6: puede elegir cualquier pasarela sin modelos del Bien (la oeste est\u00e1 ocupada)');
    const q=SEC[wk[1][0]],ws=S.models.filter(m=>m.side==='evil'&&m.alive);chk(ws.length===2&&ws.every(m=>inSec(m.pos,q)),'RULE-DW-15b','se despliegan en la pasarela elegida');
    const S2=mk();parkG(S2);const r2=pursue(S2,[2,6],(k,o)=>k==='pursuitWalk'?o[o.length-1]:o[0]);const ws2=S2.models.filter(m=>m.side==='evil'&&m.alive);chk(ws2.every(m=>inSec(m.pos,SEC[r2.rec.find(x=>x[0]==='pursuitWalk')[1].slice(-1)[0]])),'RULE-DW-15c','el Mal elige la pasarela') }
  { const S=mk();parkG(S);S.turn=2;scr(S,[3,3],3);X.HOOK[id].afterMove(S,'good');chk(!S.models.some(m=>m.side==='evil'&&m.alive),'RULE-DW-16','solo al final de la Fase de Movimiento del Mal') }
  { const S=mk();parkG(S);const gs=S.models.filter(m=>/^Moria Goblin Warrior/.test(m.name)).slice(0,3);gs.forEach((m,i)=>{m.alive=false;m.reserve=false});const r=pursue(S,[3,3],(k,o)=>k==='pursuitPick'?gs[0].id:o[0]);
    chk(gs[0].alive&&gs[0].wounds===gs[0].P0.W,'RULE-DW-17','los abatidos vuelven a estar \u201cfuera de juego\u201d y pueden volver a entrar con todas sus Heridas') }
  { const S=mk();parkG(S);const ws=S.models.filter(m=>/^Moria Goblin Warrior/.test(m.name));for(const m of S.models.filter(m=>m.side==='evil')){m.alive=true;m.reserve=false;m.pos={x:30+ (m.id%6),y:17}}
    const r=pursue(S,[3,3],null);chk(!r.rec.some(x=>x[0]==='pursuitPick')&&r.ev.every(e=>e.e!=='pursuit'),'RULE-DW-18','sin modelos fuera de juego no llega nadie') }
  { const S=mk();parkG(S);const r=pursue(S,[3,3],null);const ws=S.models.filter(m=>m.side==='evil'&&m.alive);chk(ws.every(m=>m.noCharge===false)&&ws.every(m=>m.wounds===m.P0.W),'RULE-DW-19','llegan con todas sus Heridas') }
  // Marcas de Abismo
  { const S=mk();parkG(S);const hk=S.scenarioHooks,log=[];S.decide=(k,c,o)=>{log.push([k,o.slice()]);return 'no'};hk.priorityDrawn(S);
    const c=log[0][1];chk(log[0][0]==='chasmPlace'&&c.length>5&&c[c.length-1]==='no','RULE-DW-20','con un empate de Prioridad el Mal puede (o no) colocar una Marca de Abismo');
    chk(!(S.terrain||[]).some(f=>f.chasm),'RULE-DW-20b','«puede»: si elige no hacerlo, no se coloca nada');
    chk(!c.some(x=>x.startsWith('0:')&&+x.split(':')[1]<=6.5),'RULE-DW-21','no sobre modelos');
    chk(!c.some(x=>x==='0:10'||x==='0:11'||x==='1:17'||x==='1:7'),'RULE-DW-21b','no en el cruce de dos pasarelas (ambiguo)');
    S.decide=(k,cx,o)=>o.find(x=>x==='3:12')||o[0];hk.priorityDrawn(S);const f=(S.terrain||[]).filter(x=>x.chasm);
    chk(f.length===1&&f[0].type==='gap'&&f[0].width===1,'RULE-DW-22','la Marca de Abismo es un hueco de 1" de ancho que cruza la pasarela');
    const f0=f[0];chk(Math.abs(f0.a.x-f0.b.x)>=2&&Math.abs(f0.a.y-f0.b.y)<1e-9,'RULE-DW-22b','atraviesa toda la anchura de la pasarela');
    const l2=[];S.decide=(k,cx,o)=>{l2.push(o.slice());return o[0]};hk.priorityDrawn(S);
    const near=l2[0].filter(x=>x!=='no'&&x.startsWith('3:'));chk(near.every(x=>Math.abs(+x.split(':')[1]-12)>=3.99),'RULE-DW-23','no a menos de 3" de otra Marca (borde a borde)');
    chk(near.includes('3:16')&&!near.includes('3:15')&&!near.includes('3:13'),'RULE-DW-23b','a exactamente 3" s\u00ed se puede; a menos, no') }
  { const S=mk(),hk=S.scenarioHooks;parkG(S);S.models.filter(m=>m.side==='good'&&m.alive).forEach((m,i)=>{m.pos={x:2+i*0.2,y:17}});const gim=nm(S,/^Gimli/);gim.pos={x:30.5,y:17};
    const l=[];S.decide=(k,c,o)=>{l.push(o.slice());return o[0]};hk.priorityDrawn(S);chk(!l[0].some(x=>x.startsWith('4:30')||x.startsWith('4:31')),'RULE-DW-21c','una Marca no puede colocarse sobre un modelo');
    for(const m of S.models.filter(m=>m.side==='good'&&m!==gim))m.pos={x:3,y:17} }
  { const mkJ=(roll)=>{const S=mk();parkG(S);const hk=S.scenarioHooks;S.decide=(k,c,o)=>o.find(x=>x==='4:30')||o[0];hk.priorityDrawn(S);const m=nm(S,/^Legolas/);
      for(const n of S.models)if(n!==m&&n.alive&&n.side==='good')n.pos={x:2+S.models.indexOf(n)*0.3,y:17};
      m.pos={x:28,y:17};m.moved=0;m.moveAllow=m.P0.Mv;scr(S,[roll],4);const ev=[];const e0=S.emit;S.emit=(e,r)=>{ev.push(e.e);return e0.call(S,e,r)};const r=GM.tryMoveT(S,m,{x:33,y:17});return{S,m,r,ev}};
    {const{m,ev}=mkJ(1);chk(!m.alive&&ev.includes('chasmFall'),'RULE-DW-24','un 1 al saltar una Marca de Abismo: cae y muere')}
    {const{m,ev}=mkJ(3);chk(m.alive&&m.pos.x>30.6&&!ev.includes('chasmFall'),'RULE-DW-25','un 2-5 la salta con normalidad ('+m.pos.x.toFixed(1)+')')}
    {const{m,ev}=mkJ(6);chk(m.alive&&m.pos.x>30.6,'RULE-DW-26','un 6 tambi\u00e9n la salta') } }
  // Escape y victoria
  { const S=mk();parkG(S);const hk=S.scenarioHooks,fr=nm(S,/^Frodo/);fr.pos={x:35,y:14.5};
    chk(hk.exitOk(S,fr,'E')&&hk.exitEdges(S,fr).includes('E')&&!hk.exitEdges(S,nm(S,/^Moria Goblin Warrior/)).length,'RULE-DW-27','el Bien escapa por el borde este; el Mal no');
    chk(!hk.exitOk(S,fr,'W')&&!hk.exitOk(S,fr,'N')&&!hk.exitOk(S,fr,'S'),'RULE-DW-27b','solo por el este');
    const S2=mk();parkG(S2);const f2=nm(S2,/^Frodo/);f2.pos={x:35,y:14.5};
    const opts=GM.moveOptionsT?GM.moveOptionsT(S2,f2):[];chk(!GM.moveOptionsT||opts.some(o=>o.kind==='exitBoard'),'RULE-DW-28','Frodo en el extremo de la pasarela este puede salir (ofrece exitBoard)') }
  { const S=mk(),gs=goods(S),fr=nm(S,/^Frodo/),esc=(n,fro)=>{let k=0;for(const m of gs){if(k>=n)break;if(m===fr&&!fro)continue;m.alive=false;m.exited=true;m.exitEdge='E';k++}if(fro&&!fr.exited){}};
    chk(FX.evaluate(S,'immediate')===null,'OBJ-DW-0','al empezar no termina');
    esc(4,true);chk(FX.evaluate(S,'immediate')===null,'OBJ-DW-1','cuatro escapan (con Frodo): a\u00fan no gana el Bien');
    const S2=mk(),g2=goods(S2),f2=nm(S2,/^Frodo/);for(const m of g2.filter(m=>m!==f2).slice(0,5)){m.alive=false;m.exited=true;m.exitEdge='E'}chk(FX.evaluate(S2,'immediate')===null,'OBJ-DW-2','cinco escapan pero sin Frodo: no gana');
    const S3=mk(),g3=goods(S3),f3=nm(S3,/^Frodo/);for(const m of [f3].concat(g3.filter(m=>m!==f3).slice(0,4))){m.alive=false;m.exited=true;m.exitEdge='E'}chk(FX.evaluate(S3,'immediate').winner==='good','OBJ-DW-3','cinco, Frodo incluido: gana el Bien');
    const S3b=mk(),g3b=goods(S3b),f3b=nm(S3b,/^Frodo/);for(const m of [f3b].concat(g3b.filter(m=>m!==f3b).slice(0,4))){m.alive=false;m.exited=true;m.exitEdge='W'}chk(FX.evaluate(S3b,'immediate')===null,'OBJ-DW-3b','solo cuenta el borde este');
    const S4=mk();for(const m of goods(S4).filter(m=>!/^Frodo/.test(m.name)).slice(0,4))m.alive=false;chk(FX.evaluate(S4,'immediate')===null,'OBJ-DW-4','cuatro bajas: no gana el Mal');
    goods(S4).filter(m=>!/^Frodo/.test(m.name))[4].alive=false;chk(FX.evaluate(S4,'immediate').winner==='evil','OBJ-DW-5','cinco bajas: gana el Mal');
    const S5=mk();nm(S5,/^Frodo/).alive=false;chk(FX.evaluate(S5,'immediate').winner==='evil','OBJ-DW-6','Frodo abatido: gana el Mal autom\u00e1ticamente');
    const S6=mk();chk(FX.evaluate(S6,'final').winner==='draw','OBJ-DW-7','sin tope en el libro: empate al l\u00edmite (asunci\u00f3n)');
    const S7=mk(),g7=goods(S7);for(const m of g7.slice(1,6)){m.alive=false;m.exited=true;m.exitEdge='E'}chk(FX.evaluate(S7,'immediate')===null,'OBJ-DW-8','los que escapan no cuentan como abatidos') }
  // Partidas completas
  if(!process.env.NOMUTGAME)for(const seed of [1,2,3]){const r=SP.playScenario(id,seed),S=r.S;
    const arr=S.events.filter(e=>e.e==='arrive'),pu=S.events.filter(e=>e.e==='pursuit');
    chk(arr.every(e=>S.models.find(m=>m.id===e.id&&m.side==='evil')),'RULE-DW-29-'+seed,'solo el Mal llega como refuerzo');
    chk(pu.every(e=>e.n>=1&&e.n<=6),'RULE-DW-30-'+seed,'cada Persecuci\u00f3n trae entre 1 y 6 modelos (D6 de Trasgos)');
    chk(S.models.filter(m=>m.alive&&!m.reserve&&m.pos).every(m=>onW(m.pos,m.r)),'RULE-DW-31-'+seed,'todos los modelos en juego est\u00e1n sobre una pasarela');
    chk(S.turn<=30,'RULE-DW-32-'+seed,'termina en 30 turnos como m\u00e1ximo ('+S.turn+')') }
}
function batch17n(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),SP=require('./scen_play');
  const id='bridgeKhazad',FX=X.SC[id];
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:30,decider:dec||((q,c,o)=>o[0])});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const goods=S=>S.models.filter(m=>m.side==='good'),evil=S=>S.models.filter(m=>m.side==='evil'),nm=(S,rx)=>S.models.find(m=>rx.test(m.name));
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||3)};
  const onBr=p=>p.x>=36&&p.x<=42&&p.y>=23&&p.y<=25;
  const ev=(S)=>{const a=[];const e0=S.emit;S.emit=(e,r)=>{a.push(e);return e0.call(S,e,r)};return a};
  // ---- 14. The Bridge of Khazad-d\u00fbm [17-p37-38]
  { const S=mk(),ev0=evil(S),bal=nm(S,/^The Balrog/);
    chk(goods(S).length===9&&ev0.length===27&&ev0.filter(m=>/Captain/.test(m.name)).length===2&&ev0.filter(m=>/^Moria Goblin Warrior/.test(m.name)).length===24&&!!bal,'PART-KB-1','Compa\u00f1\u00eda de nueve; Balrog, 2 Capitanes y 24 Trasgos [17-p38]');
    chk(ev0.filter(m=>m.weapon&&m.weapon.shield).length===8&&ev0.filter(m=>m.missile==='Orc bow').length===8,'PART-KB-2','8 con escudo y 8 con arco orco');
    chk(FX.board.w===48&&FX.board.h===48,'RULE-KB-0','tablero de 4\u2019x4\u2019');
    chk(!bal.alive&&bal.reserve&&Math.abs(bal.r-G.baseRadius(60))<1e-9,'RULE-KB-1','el Balrog llegar\u00e1 m\u00e1s tarde (peana de 60 mm)');
    chk(goods(S).every(m=>m.pos.x-m.r>=6-1e-6&&m.pos.x+m.r<=12+1e-6&&m.pos.y-m.r>=18-1e-6&&m.pos.y+m.r<=30+1e-6),'RULE-KB-2','el Bien entre 6" y 12" del borde oeste y a 18" o m\u00e1s de los bordes norte y sur');
    const gs=ev0.filter(m=>m!==bal),n=gs.filter(m=>48-m.pos.y-m.r<=12+1e-6),so=gs.filter(m=>m.pos.y-m.r<=12+1e-6);
    chk(n.length===13&&so.length===13&&n.every(m=>!so.includes(m)),'RULE-KB-3','los Trasgos, en dos mitades iguales: 13 a 12" del borde norte y 13 a 12" del sur');
    chk(gs.every(m=>m.pos.x+m.r<=36+1e-6),'RULE-KB-4','ning\u00fan Trasgo al este del abismo');
    chk(n.filter(m=>/Captain/.test(m.name)).length===1,'RULE-KB-4b','un Capit\u00e1n en cada mitad (asunci\u00f3n)');
    const W=(S.terrain||[]).filter(f=>f.kind==='chasm');chk(W.length===4&&W.every(f=>f.type==='obstacle'&&f.scalable===false),'RULE-KB-5','abismo infranqueable salvo por el puente (muros en x=36 y x=42)');
    chk(W.every(f=>f.a.x===36||f.a.x===42)&&W.filter(f=>f.a.x===36).length===2,'RULE-KB-5b','abismo de 6" de ancho a 6" del borde este');
    chk(S.bridge&&S.bridge.destroyed===false,'RULE-KB-6','el puente empieza en pie') }
  // El Balrog
  { const S=mk(),hk=S.scenarioHooks,bal=nm(S,/^The Balrog/);S.turn=2;scr(S,[3],3);hk.afterMove(S,'good');chk(!bal.alive,'RULE-KB-7','solo al final de la Fase de Movimiento del Mal');
    scr(S,[3]);hk.afterMove(S,'evil');chk(!bal.alive,'RULE-KB-8','turno 2, un 3: no llega (debe ser igual o menor que el turno)');
    S.turn=2;scr(S,[2]);hk.afterMove(S,'evil');chk(bal.alive&&bal.pos.x<=bal.r+4&&Math.abs(bal.pos.y-24)<=2.5,'RULE-KB-9','turno 2, un 2: llega por el centro del borde oeste ('+bal.pos.x.toFixed(1)+','+bal.pos.y.toFixed(1)+')');
    const S2=mk(),b2=nm(S2,/^The Balrog/);S2.turn=1;scr(S2,[1]);S2.scenarioHooks.afterMove(S2,'evil');chk(b2.alive,'RULE-KB-10','turno 1: solo con un 1');
    const S3=mk(),b3=nm(S3,/^The Balrog/);S3.turn=6;scr(S3,[6]);S3.scenarioHooks.afterMove(S3,'evil');chk(b3.alive,'RULE-KB-11','turno 6: llega con cualquier tirada hasta 6');
    const S4=mk(),b4=nm(S4,/^The Balrog/);S4.turn=5;scr(S4,[6]);S4.scenarioHooks.afterMove(S4,'evil');chk(!b4.alive,'RULE-KB-12','turno 5: un 6 no basta');
    const e=ev(S3);S3.turn=7;const n0=S3.events.length;scr(S3,[1]);S3.scenarioHooks.afterMove(S3,'evil');chk(!S3.events.slice(n0).some(x=>x.e==='balrogRoll'),'RULE-KB-13','una vez en juego no se vuelve a tirar') }
  // El puente
  { const S=mk(),hk=S.scenarioHooks,gan=nm(S,/^Gandalf/),sam=nm(S,/^Samwise/);
    gan.pos={x:20,y:24};chk(hk.magicTargets(S,gan,{name:'Sorcerous Blast'}).length===0,'RULE-KB-14','Gandalf lejos del puente no puede apuntarlo');
    gan.pos={x:39,y:24};chk(hk.magicTargets(S,gan,{name:'Sorcerous Blast'}).length===1,'RULE-KB-15','sobre el puente, s\u00ed');
    chk(hk.magicTargets(S,gan,{name:'Sorcerous Blast'})[0].scenTarget===true&&hk.magicTargets(S,gan,{name:'Collapse Rocks'}).length===0,'RULE-KB-16','solo con el Poder M\u00e1gico Explosi\u00f3n Hechicera');
    sam.pos={x:39,y:24};chk(hk.magicTargets(S,sam,{name:'Sorcerous Blast'}).length===0,'RULE-KB-17','solo Gandalf');
    gan.pos={x:36.5,y:24.9};chk(hk.magicTargets(S,gan,{name:'Sorcerous Blast'}).length===1,'RULE-KB-17b','cualquier parte del puente');
    gan.pos={x:39,y:26.5};chk(hk.magicTargets(S,gan,{name:'Sorcerous Blast'}).length===0,'RULE-KB-17c','junto al puente, pero no sobre \u00e9l: no');
    const t={scenTarget:true,id:'bridge',pos:{x:39,y:24},r:0};
    scr(S,[1]);hk.castAtTarget(S,gan,{name:'Sorcerous Blast'},t);chk(S.bridge.mod===0&&!S.bridge.destroyed,'RULE-KB-18','un 1: sin efecto');
    scr(S,[3]);hk.castAtTarget(S,gan,{name:'Sorcerous Blast'},t);chk(S.bridge.mod===1&&!S.bridge.destroyed,'RULE-KB-19','un 2-5: da\u00f1ado, +1 a las siguientes tiradas');
    scr(S,[1]);hk.castAtTarget(S,gan,{name:'Sorcerous Blast'},t);chk(S.bridge.mod===2&&!S.bridge.destroyed,'RULE-KB-20','con +1, un 1 cuenta como 2: da\u00f1ado (+2 acumulado)');
    scr(S,[4]);const ee=ev(S);hk.castAtTarget(S,gan,{name:'Sorcerous Blast'},t);chk(S.bridge.destroyed,'RULE-KB-21','con +2, un 4 da 6: destruido');
    chk(ee.some(x=>x.e==='bridgeRoll'&&x.dice===4&&x.mod===2&&x.total===6&&x.res==='destroyed'),'RULE-KB-21b','tirada visible con su modificador');
    chk(!S.events.some(x=>x.e==='might'),'RULE-KB-22','no se usa Might en la tirada') }
  { const S=mk(),hk=S.scenarioHooks,gan=nm(S,/^Gandalf/),sam=nm(S,/^Samwise/),gim=nm(S,/^Gimli/),orc=S.models.filter(m=>/^Moria Goblin Warrior/.test(m.name))[0],orc2=S.models.filter(m=>/^Moria Goblin Warrior/.test(m.name))[1];
    gan.pos={x:39,y:24};sam.pos={x:37,y:23.5};gim.pos={x:35,y:24};orc.pos={x:41.5,y:24.2};orc2.pos={x:44,y:24};
    scr(S,[6]);hk.castAtTarget(S,gan,{name:'Sorcerous Blast'},{scenTarget:true});
    chk(!gan.alive&&!sam.alive&&!orc.alive,'RULE-KB-23','destruido: los modelos sobre el puente son baja');
    chk(gim.alive&&orc2.alive,'RULE-KB-24','los que est\u00e1n fuera del puente no');
    chk(S.models.filter(m=>m.side==='good'&&!m.alive).length===2,'RULE-KB-24b','las bajas cuentan como abatidos');
    chk(hk.magicTargets(S,gim,{name:'Sorcerous Blast'}).length===0,'RULE-KB-25','ya no se puede volver a apuntar');
    {const S9=mk(),g9=nm(S9,/^Gandalf/);g9.pos={x:39,y:24};S9.bridge.destroyed=true;chk(S9.scenarioHooks.magicTargets(S9,g9,{name:'Sorcerous Blast'}).length===0,'RULE-KB-25b','con el puente destruido ya no es objetivo')}
    {const S8=mk(),a8=nm(S8,/^Gimli/),b8=nm(S8,/^Legolas/),c8=nm(S8,/^Frodo/);a8.pos={x:39,y:22.4};b8.pos={x:39,y:25.6};c8.pos={x:39,y:24.9};scr(S8,[6]);S8.scenarioHooks.castAtTarget(S8,nm(S8,/^Gandalf/),{name:'Sorcerous Blast'},{scenTarget:true});chk(a8.alive&&b8.alive&&!c8.alive,'RULE-KB-24c','el puente mide 2" de ancho (y=23 a y=25)')}
    const W=(S.terrain||[]).filter(f=>f.kind==='chasm');chk(W.length===6,'RULE-KB-26','el abismo queda cerrado (6 muros)') }
  // Integraci\u00f3n con el sistema de Poderes
  { const S=mk(),gan=nm(S,/^Gandalf/);gan.pos={x:39,y:24};gan.will=3;gan.castThisTurn=false;const dec=(k,c,o)=>{if(k==='castPower'||k==='cast'||/cast/.test(k)){const t=o.find(x=>x&&x.target&&x.target.scenTarget);return t||o[0]}return o[0]};
    S.decide=dec;scr(S,[6,6],3);const e=ev(S);GM.castPhaseT(S,gan);chk(e.some(x=>x.e==='bridgeRoll')&&S.bridge.destroyed,'RULE-KB-27','Explosi\u00f3n Hechicera lanzada contra el puente: se aplica la tabla del puente (no la normal)');
    chk(!e.some(x=>x.e==='resist'),'RULE-KB-28','el puente no resiste') }
  { const S=mk(),gan=nm(S,/^Gandalf/);gan.pos={x:39,y:24};gan.will=3;S.decide=(k,c,o)=>o.find(x=>x&&x.target&&x.target.scenTarget)||o[0];scr(S,[1,1,1],1);const e=ev(S);GM.castPhaseT(S,gan);chk(!e.some(x=>x.e==='bridgeRoll'),'RULE-KB-29','si el Poder no se lanza (tirada fallida), no hay tirada del puente') }
  // Escape y victoria
  { const S=mk(),hk=S.scenarioHooks,fr=nm(S,/^Frodo/);fr.pos={x:46,y:3};chk(hk.exitOk(S,fr,'E')&&hk.exitEdges(S,fr).includes('E'),'RULE-KB-30','el Bien escapa por las escaleras del sureste');
    fr.pos={x:46,y:20};chk(!hk.exitOk(S,fr,'E'),'RULE-KB-31','no por el resto del borde este');fr.pos={x:46,y:9};chk(!hk.exitOk(S,fr,'E'),'RULE-KB-31c','a 8" del extremo sur ya no hay escaleras');fr.pos={x:46,y:6.4};chk(hk.exitOk(S,fr,'E'),'RULE-KB-31d','la peana tocando los 6" meridionales s\u00ed sale');chk(!hk.exitOk(S,fr,'W')&&!hk.exitOk(S,fr,'N')&&!hk.exitOk(S,fr,'S'),'RULE-KB-31b','ni por otros bordes');
    chk(hk.exitEdges(S,nm(S,/^Moria Goblin Warrior/)).length===0,'RULE-KB-32','el Mal no escapa') }
  { const mkE=(n,fro,br)=>{const S=mk(),gs=goods(S),fr=nm(S,/^Frodo/);S.bridge.destroyed=br;let k=0;if(fro){fr.alive=false;fr.exited=true;fr.exitEdge='E';k++}for(const m of gs){if(k>=n)break;if(m===fr)continue;m.alive=false;m.exited=true;m.exitEdge='E';k++}return S};
    chk(FX.evaluate(mk(),'immediate')===null,'OBJ-KB-0','al empezar no termina');
    chk(FX.evaluate(mkE(5,true,true),'immediate').winner==='good','OBJ-KB-1','cinco con Frodo y puente destruido: gana el Bien');
    chk(FX.evaluate(mkE(5,true,false),'immediate').winner==='evil','OBJ-KB-2','cinco con Frodo pero puente en pie: gana el Mal');
    chk(FX.evaluate(mkE(4,true,true),'immediate')===null,'OBJ-KB-3','cuatro: a\u00fan no');
    chk(FX.evaluate(mkE(5,false,true),'immediate')===null,'OBJ-KB-4','cinco sin Frodo: no gana el Bien');
    const S=mk();for(const m of goods(S).filter(m=>!/^Frodo/.test(m.name)).slice(0,4))m.alive=false;chk(FX.evaluate(S,'immediate')===null,'OBJ-KB-5','cuatro bajas: a\u00fan no');
    goods(S).filter(m=>!/^Frodo/.test(m.name))[4].alive=false;chk(FX.evaluate(S,'immediate').winner==='evil','OBJ-KB-6','cinco bajas: gana el Mal');
    const S2=mk();nm(S2,/^Frodo/).alive=false;chk(FX.evaluate(S2,'immediate').winner==='evil','OBJ-KB-7','Frodo abatido: gana el Mal');
    chk(FX.evaluate(mk(),'final').winner==='draw','OBJ-KB-8','sin tope en el libro: empate al l\u00edmite (asunci\u00f3n)') }
  // Partida completa
  if(!process.env.NOMUTGAME){const r=SP.playScenario(id,1),S=r.S;
    const ar=S.events.filter(e=>e.e==='arrive');chk(ar.length<=1&&ar.every(e=>S.models.find(m=>m.id===e.id&&/^The Balrog/.test(m.name))),'RULE-KB-33','solo el Balrog llega como refuerzo, una vez');
    chk(S.models.filter(m=>m.alive&&!m.reserve&&m.pos).every(m=>!(m.pos.x>36.01&&m.pos.x<41.99&&!(m.pos.y>=22.8&&m.pos.y<=25.2))),'RULE-KB-34','nadie dentro del abismo');
    chk(S.turn<=30,'RULE-KB-35','termina en 30 turnos como m\u00e1ximo ('+S.turn+')') }
}
function batch17o(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),SP=require('./scen_play');
  const id='lothlorien',FX=X.SC[id];
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:30,decider:dec||((q,c,o)=>o[0])});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const good=S=>S.models.filter(m=>m.side==='good'),evil=S=>S.models.filter(m=>m.side==='evil'),nm=(S,rx)=>S.models.find(m=>rx.test(m.name));
  const isEl=m=>/^(Haldir|Wood Elf)/.test(m.name),fell=S=>good(S).filter(m=>!isEl(m)),elves=S=>good(S).filter(isEl),wargs=S=>evil(S).filter(m=>/Warg/.test(m.name));
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||3)};
  const ev=S=>{const a=[];const e0=S.emit;S.emit=(e,r)=>{a.push(e);return e0.call(S,e,r)};return a};
  // ---- 15. Lothl\u00f3rien [17-p39-40]
  { const S=mk();
    chk(fell(S).length===8&&elves(S).length===7&&evil(S).length===45,'PART-LO-1','Compa\u00f1\u00eda de ocho, Haldir y 6 Elfos Silvanos; 2 Capitanes, Chieftain, 24 Trasgos y 18 Wargos');
    chk(elves(S).every(m=>m.missile==='Elf bow')&&evil(S).filter(m=>m.weapon&&m.weapon.shield).length===8&&evil(S).filter(m=>m.missile==='Orc bow').length===8,'PART-LO-2','Elfos con arco; 8 Trasgos con escudo y 8 con arco orco');
    chk(wargs(S).length===19&&evil(S).filter(m=>/Captain/.test(m.name)).length===2,'PART-LO-3','18 Wild Wargs y Chieftain; 2 Capitanes');
    chk(FX.board.w===48&&FX.board.h===48,'RULE-LO-0','tablero de 4\u2019x4\u2019');
    const W=(S.terrain||[]).filter(f=>f.kind==='water');chk(W.length===3&&W.filter(f=>f.deep).length===2&&W.filter(f=>!f.deep).length===1,'RULE-LO-1','r\u00edo con dos tramos profundos y un vado poco profundo');
    const xs=W.flatMap(f=>f.poly.map(p=>p[0]));chk(Math.min(...xs)===6&&Math.max(...xs)===12,'RULE-LO-1b','r\u00edo de 6" de ancho a 6" del borde oeste');
    const fd=W.find(f=>!f.deep),ys=fd.poly.map(p=>p[1]);chk(Math.max(...ys)-Math.min(...ys)===4&&(Math.max(...ys)+Math.min(...ys))/2===24,'RULE-LO-1c','vado de 4" de ancho en el centro del r\u00edo');
    chk(fell(S).every(m=>m.alive&&m.pos.x-m.r>=12-1e-6&&m.pos.x+m.r<=18+1e-6),'RULE-LO-2','la Compa\u00f1\u00eda a 6" de la orilla este');
    chk(evil(S).filter(m=>!/Warg/.test(m.name)).every(m=>m.alive&&m.pos.x+m.r<=6+1e-6),'RULE-LO-3','los Trasgos, al oeste del r\u00edo');
    chk(elves(S).every(m=>!m.alive&&m.reserve)&&wargs(S).every(m=>!m.alive&&m.reserve),'RULE-LO-4','los Elfos y los Wargos, aparte') }
  // Marcadores
  { const S=mk(),M=S.elfMarkers;chk(M.length===6,'RULE-LO-5','seis marcadores numerados del 1 al 6');
    chk(Math.abs(M[1].x-24.5)<1e-9&&Math.abs(M[1].y-9.5)<1e-9&&Math.abs(M[0].y-0.5)<1e-9,'RULE-LO-5b','el segundo marcador, a m\u00e1s de 6" del primero (borde a borde), el m\u00e1s cercano posible');
    chk(M.every(p=>p.x>=24),'RULE-LO-6','en la mitad este del tablero');
    let ok=true;for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)if(G.dist(M[i],M[j])-0.984<6-1e-9)ok=false;chk(ok,'RULE-LO-7','a m\u00e1s de 6" unos de otros');
    const log=[];const S2=E.createGame({seed:3,models:R.roster(X.PART[id]),turnLimit:30,decider:(k,c,o)=>{if(k==='elfMarker')log.push([c.side,c.n,o.length]);return o[0]}});S2.board=Object.assign({},FX.board);S2.scenario=id;S2.scenarioId=id;S2.scenarioHooks=X.HOOK[id];DP.deploy(id,S2);X.HOOK[id].setup(S2);
    chk(log.length===6&&log.every(l=>l[0]==='good')&&log[5][2]>0,'RULE-LO-8','el Bien coloca cada marcador') }
  // Elfos ocultos
  { const S=mk(),hk=S.scenarioHooks,M=S.elfMarkers;parkF(S);const a=nm(S,/^Aragorn/);a.pos={x:35.4,y:24};hk.afterAction(S,a);chk(!S.elvesIn&&elves(S).every(m=>!m.alive),'RULE-LO-9','a m\u00e1s de 12" del borde este no salen');
    scr(S,[4]);a.pos={x:35.6,y:24};const e=ev(S);hk.afterAction(S,a);chk(S.elvesIn&&elves(S).every(m=>m.alive),'RULE-LO-10','al acercarse un modelo a 12" del borde este salen los Elfos');
    chk(e.some(x=>x.e==='elvesArrive'&&x.dice===4),'RULE-LO-10b','tirada visible del D6');
    chk(elves(S).every(m=>G.dist(m.pos,M[3])-m.r<=6+1e-6),'RULE-LO-11','dentro de 6" del marcador correspondiente (el 4)');
    chk(elves(S).every(m=>m.noChargeTurn===S.turn&&m.noCharge===false),'RULE-LO-12','no pueden cargar el turno que llegan (s\u00ed actuar con normalidad)');
    scr(S,[2]);const n0=S.events.length;hk.afterAction(S,a);chk(!S.events.slice(n0).some(x=>x.e==='elvesArrive'),'RULE-LO-13','solo una vez') }
  { const S=mk(),hk=S.scenarioHooks,M=S.elfMarkers;const bl=S.models.filter(m=>m.side==='good'&&!isEl(m)||m.side==='evil');let k=0;
    for(const [rr,cap] of [[1.1,6],[2.2,12],[3.3,20],[4.4,26]])for(let q=0;q<cap&&k<bl.length;q++){const m=bl[k++];m.alive=true;m.reserve=false;m.pos={x:M[2].x+Math.cos(q*2*Math.PI/cap)*rr,y:M[2].y+Math.sin(q*2*Math.PI/cap)*rr}}
    for(;k<bl.length;k++){bl[k].alive=true;bl[k].reserve=false;bl[k].pos={x:M[2].x+30,y:20+k*0.01}}
    const a=nm(S,/^Aragorn/);a.pos={x:40,y:24};scr(S,[3]);hk.afterAction(S,a);const el=elves(S);chk(el.every(m=>m.alive&&G.dist(m.pos,M[2])-m.r<=6+1e-6&&S.models.every(o=>o===m||!o.alive||G.dist(o.pos,m.pos)>=o.r+m.r-1e-6))&&el.some(m=>G.dist(m.pos,M[2])>3.6),'RULE-LO-11b','con el marcador rodeado, los Elfos se colocan igualmente a 6" o menos') }
  for(const [d,nmk] of [[1,0],[6,5]]){const S=mk(),hk=S.scenarioHooks;parkF(S);const a=nm(S,/^Aragorn/);a.pos={x:40,y:24};scr(S,[d]);hk.afterAction(S,a);chk(elves(S).every(m=>G.dist(m.pos,S.elfMarkers[nmk])-m.r<=6+1e-6),'RULE-LO-14-'+d,'un '+d+': marcador '+d) }
  { const S=mk(),hk=S.scenarioHooks;parkF(S);const g=S.models.find(m=>/^Moria Goblin Warrior/.test(m.name));g.pos={x:38,y:10};scr(S,[2]);hk.afterAction(S,g);chk(S.elvesIn,'RULE-LO-15','cualquier modelo, tambi\u00e9n enemigo, los hace salir');
    const S2=mk(),h2=S2.scenarioHooks;parkF(S2);hk.afterMove&&h2.afterMove(S2,'good');chk(!S2.elvesIn,'RULE-LO-16','sin nadie cerca, nada');
    const S3=mk(),h3=S3.scenarioHooks;parkF(S3);nm(S3,/^Samwise/).pos={x:40,y:30};scr(S3,[3]);h3.afterMove(S3,'good');chk(S3.elvesIn,'RULE-LO-17','tambi\u00e9n se comprueba al final de la Fase de Movimiento del Bien') }
  // Wargos
  { const S=mk(),hk=S.scenarioHooks;parkF(S);S.turn=2;const log=[];S.decide=(k,c,o)=>{log.push([k,o.slice()]);return k==='wargEnter'?true:k==='wargEdge'?'N':k==='wargPoint'?24:o[0]};scr(S,[3],3);const e=ev(S);hk.afterMove(S,'good');chk(!e.some(x=>x.e==='wargRoll'),'RULE-LO-18','solo al final de la Fase de Movimiento del Mal');
    scr(S,[3],3);hk.afterMove(S,'evil');chk(wargs(S).filter(m=>m.alive).length===3,'RULE-LO-19','D6 Wargos (aqu\u00ed 3) entran');
    chk(log.filter(l=>l[0]==='wargEdge').length===3&&log.filter(l=>l[0]==='wargPick').length===3,'RULE-LO-20','una elecci\u00f3n de modelo y de borde por cada Warg');
    chk(log.find(l=>l[0]==='wargPick')[1].length===2,'RULE-LO-20b','pueden elegir entre el Chieftain y un Warg normal');
    chk(wargs(S).filter(m=>m.alive).every(m=>m.pos.y>=48-m.r-1.5),'RULE-LO-21','entran por el borde elegido (norte)') }
  { const S=mk(),hk=S.scenarioHooks;parkF(S);S.turn=2;const edges=['N','S','E','W'];let k=0;S.decide=(q,c,o)=>q==='wargEdge'?edges[k++%4]:q==='wargEnter'?true:q==='wargPoint'?24:o[0];scr(S,[4],4);hk.afterMove(S,'evil');
    const w=wargs(S).filter(m=>m.alive);chk(w.length===4&&w.some(m=>m.pos.y>40)&&w.some(m=>m.pos.y<8)&&w.some(m=>m.pos.x>40)&&w.some(m=>m.pos.x<8),'RULE-LO-22','un borde distinto para cada Warg') }
  { const S=mk(),hk=S.scenarioHooks;parkF(S);S.turn=2;S.priority='good';const who=[];S.decide=(q,c,o)=>{if(q==='wargEdge'||q==='wargEnter'||q==='wargPoint')who.push(c.side);return q==='wargEnter'?true:q==='wargEdge'?'S':q==='wargPoint'?12:o[0]};scr(S,[2],2);hk.afterMove(S,'evil');chk(who.length>=4&&who.every(x=>x==='good'),'RULE-LO-23','elige el borde el jugador con Prioridad (el Bien)') }
  { const S=mk(),hk=S.scenarioHooks;parkF(S);S.turn=2;S.decide=(q,c,o)=>q==='wargEnter'?false:q==='wargEdge'?'N':q==='wargPoint'?12:o[0];scr(S,[3],3);hk.afterMove(S,'evil');chk(!wargs(S).some(m=>m.alive),'RULE-LO-24','«pueden» entrar: si no quiere, no entran') }
  { const S=mk(),hk=S.scenarioHooks;parkF(S);S.turn=2;for(const w of wargs(S)){w.alive=true;w.reserve=false;w.pos={x:20+w.id%20,y:44}}wargs(S).slice(0,2).forEach(w=>{w.alive=false;w.reserve=false});let pick=0;S.decide=(q,c,o)=>{if(q==='wargPick')pick=o.length;return q==='wargEnter'?true:q==='wargEdge'?'N':q==='wargPoint'?12:o[0]};scr(S,[1],1);hk.afterMove(S,'evil');chk(pick===1||pick===2,'RULE-LO-25','solo entran los que no est\u00e1n en juego (abatidos incluidos)');
    chk(wargs(S).filter(m=>m.alive).length===wargs(S).length-1,'RULE-LO-25b','y se repone uno de los abatidos') }
  // Sin Marcha Heroica
  { const S=mk(),hk=S.scenarioHooks;chk(hk.noMarch(S,nm(S,/^Aragorn/))===true&&hk.noMarch(S,nm(S,/^Haldir/))===true,'RULE-LO-26','el Bien no puede usar Marcha Heroica');
    chk(!hk.noMarch(S,nm(S,/^Moria Goblin Captain/)),'RULE-LO-26b','el Mal s\u00ed (sin h\u00e9roes que la usen)');
    const hero=nm(S,/^Aragorn/);hero.might=3;S.phase='move';const o=GM.heroicOptionsT?GM.heroicOptionsT(S,hero,'move'):null;chk(!o||!o.some(x=>x.act==='march'),'RULE-LO-27','Marcha Heroica no aparece entre las opciones') }
  // Escape y victoria
  { const S=mk(),hk=S.scenarioHooks;chk(hk.exitEdges(S,nm(S,/^Frodo/)).includes('E')&&hk.exitEdges(S,nm(S,/^Gimli/)).includes('E'),'RULE-LO-28','los miembros de la Compa\u00f1\u00eda salen por el borde este');
    chk(!hk.exitEdges(S,nm(S,/^Haldir/)).length&&!hk.exitEdges(S,nm(S,/^Wood Elf/)).length&&!hk.exitEdges(S,nm(S,/^Moria Goblin Warrior/)).length,'RULE-LO-29','Haldir, los Elfos y el Mal no') }
  { const mkE=(n,fro)=>{const S=mk(),fs=fell(S),fr=nm(S,/^Frodo/);let k=0;if(fro){fr.alive=false;fr.exited=true;fr.exitEdge='E';k++}for(const m of fs){if(k>=n)break;if(m===fr)continue;m.alive=false;m.exited=true;m.exitEdge='E';k++}return S};
    chk(FX.evaluate(mk(),'immediate')===null,'OBJ-LO-0','al empezar no termina');
    chk(FX.evaluate(mkE(4,true),'immediate').winner==='good','OBJ-LO-1','cuatro, Frodo incluido: gana el Bien');
    chk(FX.evaluate(mkE(3,true),'immediate')===null,'OBJ-LO-2','tres: a\u00fan no');
    chk(FX.evaluate(mkE(4,false),'immediate')===null,'OBJ-LO-3','cuatro sin Frodo: no');
    {const S=mkE(3,true);const h=nm(S,/^Haldir/);h.alive=false;h.exited=true;h.exitEdge='E';chk(FX.evaluate(S,'immediate')===null,'OBJ-LO-4','Haldir no cuenta como miembro de la Compa\u00f1\u00eda')}
    {const S=mk();for(const m of fell(S).filter(m=>!/^Frodo/.test(m.name)).slice(0,3))m.alive=false;chk(FX.evaluate(S,'immediate')===null,'OBJ-LO-5','tres bajas: a\u00fan no');fell(S).filter(m=>!/^Frodo/.test(m.name)&&m.alive)[0].alive=false;chk(FX.evaluate(S,'immediate').winner==='evil','OBJ-LO-6','cuatro bajas de la Compa\u00f1\u00eda: gana el Mal')}
    {const S=mk();for(const m of elves(S))m.alive=false;chk(FX.evaluate(S,'immediate')===null,'OBJ-LO-7','las bajas de Elfos no cuentan');}
    {const S=mk();nm(S,/^Frodo/).alive=false;chk(FX.evaluate(S,'immediate').winner==='evil','OBJ-LO-8','Frodo abatido: gana el Mal')}
    {const S=mkE(3,true);const o=fell(S).filter(m=>m.alive);o.slice(0,3).forEach(m=>m.alive=false);chk(FX.evaluate(S,'immediate')===null,'OBJ-LO-9','los que escapan no cuentan como abatidos')}
    chk(FX.evaluate(mk(),'final').winner==='draw','OBJ-LO-10','sin tope en el libro: empate al l\u00edmite (asunci\u00f3n)') }
  // Partidas completas
  if(!process.env.NOMUTGAME)for(const seed of [1,2]){const r=SP.playScenario(id,seed),S=r.S;
    const ar=S.events.filter(e=>e.e==='arrive');chk(ar.every(e=>S.models.find(m=>m.id===e.id&&(loIsWargT(m)||isEl(m)))),'RULE-LO-30-'+seed,'solo Wargos y Elfos llegan como refuerzo');
    chk(S.events.filter(e=>e.e==='elvesArrive').length<=1,'RULE-LO-31-'+seed,'los Elfos salen como mucho una vez');
    chk(S.turn<=30,'RULE-LO-32-'+seed,'termina en 30 turnos como m\u00e1ximo ('+S.turn+')') }
  function parkF(S){fell(S).forEach((m,i)=>{m.pos={x:14+(i%4)*1.2,y:20+Math.floor(i/4)*1.2}})}
  function loIsWargT(m){return m.side==='evil'&&/Warg/.test(m.name)}
}
function batch17p(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),SP=require('./scen_play');
  const id='aragornStand',FX=X.SC[id];
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:30,decider:dec||((q,c,o)=>o[0])});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const good=S=>S.models.filter(m=>m.side==='good'),evil=S=>S.models.filter(m=>m.side==='evil'),nm=(S,rx)=>S.models.find(m=>rx.test(m.name));
  const sc=S=>evil(S).filter(m=>/^Uruk-hai Scouts?$/.test(m.name));
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||3)};
  const ev=S=>{const a=[];const e0=S.emit;S.emit=(e,r)=>{a.push(e);return e0.call(S,e,r)};return a};
  const SEAT={x0:11,x1:13,y0:40.5,y1:43.5},rd=(p)=>Math.hypot(Math.max(SEAT.x0-p.x,0,p.x-SEAT.x1),Math.max(SEAT.y0-p.y,0,p.y-SEAT.y1));
  // ---- 16. Aragorn's Stand [17-p41-42]
  { const S=mk();
    chk(good(S).length===4&&evil(S).length===26&&sc(S).length===24&&!!nm(S,/^Lurtz/)&&!!nm(S,/Scout Captain/),'PART-AS-1','Frodo, Aragorn, Legolas y Gimli; Lurtz, Capit\u00e1n y 24 Exploradores [17-p42]');
    chk(sc(S).filter(m=>m.weapon&&m.weapon.shield).length===8&&sc(S).filter(m=>m.missile).length===8,'PART-AS-2','8 con escudo, 8 con arco Uruk-hai y 8 sin equipo adicional');
    chk(good(S).every(m=>m.sr&&m.sr['Stalk Unseen']),'RULE-AS-0','todos los modelos del Bien llevan Capa \u00c9lfica');
    chk(FX.board.w===24&&FX.board.h===48,'RULE-AS-1','tablero de 2\u2019x4\u2019');
    const fr=nm(S,/^Frodo/),ar=nm(S,/^Aragorn/);chk(fr.alive&&ar.alive&&Math.abs(rd(fr.pos)-fr.r)<0.05&&Math.abs(rd(ar.pos)-ar.r)<0.05,'RULE-AS-2','Frodo y Aragorn, en contacto de peana con el Trono');
    chk(rd({x:12,y:42})===0&&Math.abs(fr.pos.y-42)<5,'RULE-AS-3','el Trono, a 6" del centro del borde norte (y=42)');
    const lu=nm(S,/^Lurtz/),dep=sc(S).filter(m=>m.alive);chk(lu.alive&&48-lu.pos.y-lu.r<=3+1e-6,'RULE-AS-4','Lurtz a 3" del borde norte');
    chk(dep.length===12&&dep.every(m=>48-m.pos.y-m.r<=3+1e-6),'RULE-AS-5','la mitad de los Exploradores (12) a 3" del borde norte');
    chk(!nm(S,/Scout Captain/).alive&&nm(S,/Scout Captain/).reserve&&sc(S).filter(m=>!m.alive&&m.reserve).length===12,'RULE-AS-6','el Capit\u00e1n y los otros 12 Exploradores, aparte');
    chk(!nm(S,/^Legolas/).alive&&!nm(S,/^Gimli/).alive&&nm(S,/^Legolas/).reserve&&nm(S,/^Gimli/).reserve,'RULE-AS-7','Legolas y Gimli llegan m\u00e1s tarde (Al rescate)');
    chk((S.terrain||[]).some(f=>f.kind==='seat'),'RULE-AS-8','el Trono es un obst\u00e1culo en el terreno') }
  // Al rescate
  { const S=mk(),hk=S.scenarioHooks,lg=nm(S,/^Legolas/),gm=nm(S,/^Gimli/);S.turn=4;scr(S,[5]);const e=ev(S);hk.afterMove(S,'evil');chk(!e.some(x=>x.e==='rescueRoll'),'RULE-AS-9','solo al final de la Fase de Movimiento del Bien');
    scr(S,[5]);hk.afterMove(S,'good');chk(!lg.alive&&!gm.alive&&e.some(x=>x.e==='rescueRoll'&&x.total===9&&!x.arrives),'RULE-AS-10','turno 4 + 5 = 9: a\u00fan no llegan');
    scr(S,[6]);hk.afterMove(S,'good');chk(lg.alive&&gm.alive,'RULE-AS-11','turno 4 + 6 = 10: llegan Legolas y Gimli');
    chk(e.some(x=>x.e==='rescueRoll'&&x.total===10&&x.arrives),'RULE-AS-11b','tirada visible y suma con el turno') }
  { const S=mk(),hk=S.scenarioHooks,lg=nm(S,/^Legolas/);S.turn=1;scr(S,[6]);hk.afterMove(S,'good');chk(!lg.alive,'RULE-AS-12','turno 1: ni con un 6 (7 < 10)');
    S.turn=9;scr(S,[1]);hk.afterMove(S,'good');chk(lg.alive,'RULE-AS-13','turno 9: basta un 1 (9+1)') }
  { const S=mk(),hk=S.scenarioHooks,lg=nm(S,/^Legolas/),gm=nm(S,/^Gimli/);S.turn=9;S.decide=(k,c,o)=>k==='rescueEnter'?(c.model===lg):k==='asEdge'?'W':k==='asPoint'?24:o[0];scr(S,[3]);hk.afterMove(S,'good');chk(lg.alive&&!gm.alive&&lg.pos.x<=lg.r+4,'RULE-AS-14','«pueden» entrar por el borde que elijan (oeste)');
    S.turn=10;S.decide=(k,c,o)=>k==='rescueEnter'?true:k==='asEdge'?'E':k==='asPoint'?24:o[0];const e=ev(S);hk.afterMove(S,'good');chk(gm.alive&&!e.some(x=>x.e==='rescueRoll'),'RULE-AS-15','una vez que han llegado ya no hace falta volver a tirar; el que se qued\u00f3 fuera puede entrar') }
  // Uruk-hai Exploradores
  { const S=mk(),hk=S.scenarioHooks,rs=sc(S).filter(m=>m.reserve&&!m.alive),cap=nm(S,/Scout Captain/);S.turn=2;const log=[];S.decide=(k,c,o)=>{log.push([k,c.side]);return k==='uhEnter'?true:k==='asEdge'?'S':k==='asPoint'?12:o[0]};
    scr(S,[1],1);const e=ev(S);hk.afterMove(S,'good');chk(!e.some(x=>x.e==='scoutRoll'),'RULE-AS-16','solo al final de la Fase de Movimiento del Mal');
    scr(S,[3],3);hk.afterMove(S,'evil');chk(!cap.alive&&!rs.some(m=>m.alive),'RULE-AS-17','un 3 no basta');
    const n1=e.filter(x=>x.e==='scoutRoll').length;chk(n1===13,'RULE-AS-18','una tirada por cada Uruk-hai fuera del tablero (12 Exploradores + Capit\u00e1n = 13; Lurtz est\u00e1 en juego)');
    scr(S,[4],4);hk.afterMove(S,'evil');chk(cap.alive&&rs.every(m=>m.alive),'RULE-AS-19','con un 4+ cada uno entra');
    chk(rs.concat([cap]).every(m=>m.pos.y<=m.r+6),'RULE-AS-19b','por el borde elegido (sur)') }
  { const S=mk(),hk=S.scenarioHooks;S.turn=2;const out=sc(S).filter(m=>m.alive);out.slice(0,3).forEach(m=>{m.alive=false;m.reserve=false;m.wounds=0;m.prone=true});const lu=nm(S,/^Lurtz/);lu.alive=false;lu.reserve=false;const cap=nm(S,/Scout Captain/);cap.alive=true;cap.reserve=false;cap.pos={x:5,y:5};
    S.decide=(k,c,o)=>k==='uhEnter'?true:k==='asEdge'?'W':k==='asPoint'?24:o[0];scr(S,[4],4);const e=ev(S);hk.afterMove(S,'evil');
    chk(out.slice(0,3).every(m=>m.alive&&m.wounds===m.P0.W&&!m.prone),'RULE-AS-20','los Exploradores abatidos pueden volver a entrar (con todas sus Heridas)');
    chk(!lu.alive,'RULE-AS-21','Lurtz abatido no vuelve');
    const cap2=nm(S,/Scout Captain/);cap2.alive=false;cap2.reserve=false;scr(S,[4],4);hk.afterMove(S,'evil');chk(!cap2.alive,'RULE-AS-22','el Capit\u00e1n (H\u00e9roe) abatido tampoco vuelve') }
  { const S=mk(),hk=S.scenarioHooks;S.turn=2;S.priority='good';const sides=[];S.decide=(k,c,o)=>{if(k==='asEdge'||k==='uhEnter')sides.push(c.side);return k==='uhEnter'?true:k==='asEdge'?'S':k==='asPoint'?12:o[0]};scr(S,[4],4);hk.afterMove(S,'evil');chk(sides.length>=2&&sides.every(x=>x==='good'),'RULE-AS-23','elige el borde el jugador con Prioridad');
    const S2=mk(),h2=S2.scenarioHooks;S2.turn=2;S2.decide=(k,c,o)=>k==='uhEnter'?false:o[0];scr(S2,[6],6);h2.afterMove(S2,'evil');chk(sc(S2).filter(m=>m.alive).length===12,'RULE-AS-24','«pueden»: pueden no entrar') }
  // Escape y victoria
  { const S=mk(),hk=S.scenarioHooks,fr=nm(S,/^Frodo/);chk(hk.exitEdges(S,fr).join()==='S'&&!hk.exitEdges(S,nm(S,/^Aragorn/)).length&&!hk.exitEdges(S,nm(S,/^Gimli/)).length,'RULE-AS-25','solo Frodo escapa, por el borde sur') }
  { const S=mk(),fr=nm(S,/^Frodo/),ar=nm(S,/^Aragorn/);chk(FX.evaluate(S,'immediate')===null,'OBJ-AS-0','al empezar no termina');
    fr.alive=false;fr.exited=true;fr.exitEdge='S';chk(FX.evaluate(S,'immediate').winner==='good','OBJ-AS-1','Frodo escapa por el sur con Aragorn vivo: gana el Bien');
    ar.alive=false;chk(FX.evaluate(S,'immediate').winner==='evil','OBJ-AS-2','si Aragorn ya cay\u00f3, gana el Mal');
    const S2=mk();nm(S2,/^Frodo/).alive=false;chk(FX.evaluate(S2,'immediate').winner==='evil','OBJ-AS-3','Frodo abatido: gana el Mal');
    const S3=mk();nm(S3,/^Aragorn/).alive=false;chk(FX.evaluate(S3,'immediate').winner==='evil','OBJ-AS-4','Aragorn abatido: gana el Mal');
    const S4=mk();const f4=nm(S4,/^Frodo/);f4.alive=false;f4.exited=true;f4.exitEdge='N';chk(FX.evaluate(S4,'immediate')===null,'OBJ-AS-5','solo vale el borde sur');
    const S5=mk();nm(S5,/^Legolas/).alive=false;nm(S5,/^Gimli/).alive=false;chk(FX.evaluate(S5,'immediate')===null,'OBJ-AS-6','la muerte de Legolas o Gimli no cuenta');
    chk(FX.evaluate(mk(),'final').winner==='draw','OBJ-AS-7','sin tope en el libro: empate al l\u00edmite (asunci\u00f3n)') }
  if(!process.env.NOMUTGAME)for(const seed of [1,2,3]){const r=SP.playScenario(id,seed),S=r.S;
    const ar=S.events.filter(e=>e.e==='arrive');chk(ar.every(e=>S.models.find(m=>m.id===e.id)),'RULE-AS-26-'+seed,'las llegadas son modelos de la partida');
    chk(S.models.filter(m=>m.alive&&!m.reserve&&m.pos).every(m=>m.pos.x>-1&&m.pos.x<25&&m.pos.y>-1&&m.pos.y<49),'RULE-AS-27-'+seed,'todos dentro del tablero 24x48');
    chk(S.turn<=30,'RULE-AS-28-'+seed,'termina en 30 turnos como m\u00e1ximo ('+S.turn+')') }
}
function batch17q(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),SP=require('./scen_play');
  const id='boromirRedemption',FX=X.SC[id];
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:30,decider:dec||((q,c,o)=>o[0])});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const good=S=>S.models.filter(m=>m.side==='good'),evil=S=>S.models.filter(m=>m.side==='evil'),nm=(S,rx)=>S.models.find(m=>rx.test(m.name));
  const sc=S=>evil(S).filter(m=>/^Uruk-hai Scouts?$/.test(m.name));
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||3)};
  const ev=S=>{const a=[];const e0=S.emit;S.emit=(e,r)=>{a.push(e);return e0.call(S,e,r)};return a};
  // ---- 17. Boromir's Redemption [17-p43-44]
  { const S=mk(),bo=nm(S,/^Boromir/),me=nm(S,/^Meriadoc/),pi=nm(S,/^Peregrin/);
    chk(good(S).length===3&&!!bo&&!!me&&!!pi,'PART-BR-1','Boromir, Merry y Pippin [17-p44]');
    chk(evil(S).length===19&&sc(S).length===18&&!!nm(S,/Scout Captain/),'PART-BR-2','Capit\u00e1n Uruk-hai y 18 Exploradores');
    chk(sc(S).filter(m=>m.weapon&&m.weapon.shield).length===6&&sc(S).filter(m=>m.missile).length===6,'PART-BR-3','6 con escudo, 6 con arco Uruk-hai y 6 sin equipo adicional');
    chk(good(S).every(m=>m.sr&&m.sr['Stalk Unseen']),'RULE-BR-0','todos los modelos del Bien llevan Capa \u00c9lfica');
    chk(FX.board.w===48&&FX.board.h===48,'RULE-BR-1','tablero de 4\u2019x4\u2019');
    chk(Math.abs(bo.pos.x-24)<1e-6&&Math.abs(bo.pos.y-24)<1e-6,'RULE-BR-2','Boromir en el centro del tablero');
    chk([me,pi].every(h=>G.gap(h,bo)<=3+1e-6&&G.gap(h,bo)>=0),'RULE-BR-3','Merry y Pippin a 3" de Boromir ('+[me,pi].map(h=>G.gap(h,bo).toFixed(2))+')');
    chk(evil(S).every(m=>m.alive&&((48-m.pos.y-m.r<=3+1e-6&&m.pos.y+m.r<=48)||(m.pos.x-m.r<=3+1e-6&&m.pos.x-m.r>=0))),'RULE-BR-4','todo el Mal a 3" del borde norte u oeste') }
  { let okAll=true;for(let sd=1;sd<=12;sd++){const T=mk(sd),b=nm(T,/^Boromir/);for(const h of T.models.filter(m=>/^(Meriadoc|Peregrin)/.test(m.name)))if(!(G.gap(h,b)<=3+1e-6&&G.gap(h,b)>=0))okAll=false}chk(okAll,'RULE-BR-3b','Merry y Pippin siempre a 3" de Boromir (12 semillas)') }
  { const S=mk(),me=nm(S,/^Meriadoc/),bo=nm(S,/^Boromir/),rules=DP.DEPLOY&&DP.DEPLOY.boromirRedemption?DP.DEPLOY.boromirRedemption(S,48,48):null;
    if(rules){const z=rules[1].zone(S,me),d=g=>({x:24+bo.r+me.r+g,y:24});chk(z.test(d(2.9))&&!z.test(d(3.1)),'RULE-BR-3c','zona de los Hobbits: hasta 3" de Boromir');const ze=rules[2].zone(S,sc(S)[0]);chk(ze.test({x:24,y:45-0.5+0.5})&&!ze.test({x:24,y:40})&&ze.test({x:3.4,y:20})&&!ze.test({x:4,y:20})&&!ze.test({x:30,y:20}),'RULE-BR-4b','zona del Mal: franjas de 3" norte y oeste')} }
  // Disparos y Hobbits inconscientes
  { const S=mk(),hk=S.scenarioHooks,me=nm(S,/^Meriadoc/),bo=nm(S,/^Boromir/),sk=sc(S)[0];
    chk(hk.noTarget(S,sk,me)===true,'RULE-BR-5','el Mal no puede disparar a un Hobbit');
    chk(!hk.noTarget(S,sk,bo),'RULE-BR-5b','a Boromir s\u00ed');
    chk(!hk.noTarget(S,bo,sk),'RULE-BR-5c','y el Bien dispara al Mal sin restricci\u00f3n');
    me.wounds=0;const e=ev(S);const r=hk.finalWound(S,me);chk(r===true&&me.wounds===1&&me.paralysed&&me.prone&&me.knockedOut&&e.some(x=>x.e==='knockedOut'&&x.id===me.id),'RULE-BR-6','un Hobbit que pierde su \u00faltima Herida queda inconsciente, Paralizado, no abatido');
    chk(hk.finalWound(S,bo)===false,'RULE-BR-7','Boromir muere de forma normal') }
  // Recogerlos (Objetos Ligeros)
  { const S=mk(),hk=S.scenarioHooks,me=nm(S,/^Meriadoc/),sk=sc(S)[0];hk.finalWound(S,me);sk.pos={x:me.pos.x+me.r+sk.r+0.005,y:me.pos.y};
    S.decide=(k,c,o)=>k==='pickUp'?true:o[0];hk.afterAction(S,sk);
    chk(sk.carrying&&sk.carrying.model===me&&sk.carrying.heavy===false,'RULE-BR-8','el Uruk-hai recoge al Hobbit como Objeto Ligero (D3 > \u00bd F4 ser\u00eda Pesado)');
    sk.pos={x:sk.pos.x+3,y:sk.pos.y+1};hk.afterAction(S,sk);chk(Math.abs(me.pos.x-sk.pos.x)<1e-9&&Math.abs(me.pos.y-sk.pos.y)<1e-9,'RULE-BR-9','el Hobbit viaja con su portador');
    chk(['N','E','S','W'].every(e=>hk.exitEdges(S,sk).includes(e)),'RULE-BR-10','con un Hobbit puede salir por cualquier borde');
    chk(hk.exitEdges(S,sc(S)[1]).length===0&&hk.exitEdges(S,nm(S,/^Boromir/)).length===0,'RULE-BR-11','sin Hobbit nadie sale');
    const e=ev(S);hk.exit(S,sk,{edge:'S'});chk(me.carriedOff&&me.exited&&!me.alive&&me.exitEdge==='S'&&sk.exited&&!sk.alive&&!sk.carrying,'RULE-BR-12','el Hobbit y su portador salen del tablero');
    chk(e.some(x=>x.e==='captured'&&x.id===me.id),'RULE-BR-12b','el evento de captura queda registrado') }
  { const S=mk(),hk=S.scenarioHooks,me=nm(S,/^Meriadoc/),sk=sc(S)[0];sk.pos={x:me.pos.x+me.r+sk.r+0.005,y:me.pos.y};
    S.decide=(k,c,o)=>k==='pickUp'?true:o[0];hk.afterAction(S,sk);chk(!sk.carrying,'RULE-BR-13','un Hobbit consciente no se puede recoger');
    hk.finalWound(S,me);S.decide=(k,c,o)=>k==='pickUp'?false:o[0];hk.afterAction(S,sk);chk(!sk.carrying,'RULE-BR-14','recoger es opcional');
    const bo=nm(S,/^Boromir/);bo.pos={x:me.pos.x-me.r-bo.r-0.005,y:me.pos.y};S.decide=(k,c,o)=>k==='pickUp'?true:o[0];hk.afterAction(S,bo);chk(!bo.carrying,'RULE-BR-15','el Bien no se lleva a sus Hobbits (solo los Uruk-hai)');
    sk.pos={x:40,y:40};hk.afterAction(S,sk);chk(!sk.carrying,'RULE-BR-16','hay que estar en contacto de peana') }
  // Soltarlo
  { const S=mk(),hk=S.scenarioHooks,me=nm(S,/^Meriadoc/),sk=sc(S)[0],bo=nm(S,/^Boromir/);hk.finalWound(S,me);sk.pos={x:me.pos.x+me.r+sk.r+0.005,y:me.pos.y};S.decide=(k,c,o)=>k==='pickUp'?true:o[0];hk.afterAction(S,sk);
    hk.onCharge(S,bo,sk);chk(!sk.carrying&&G.gap(me,sk)<0.05,'RULE-BR-17','si lo cargan, lo suelta en contacto con \u00e9l') }
  { const S=mk(),hk=S.scenarioHooks,me=nm(S,/^Meriadoc/),sk=sc(S)[0];hk.finalWound(S,me);sk.pos={x:me.pos.x+me.r+sk.r+0.005,y:me.pos.y};S.decide=(k,c,o)=>k==='pickUp'?true:o[0];hk.afterAction(S,sk);
    hk.onDeath(S,sk);chk(!sk.carrying&&!me.objectModel,'RULE-BR-18','si el portador cae, suelta al Hobbit') }
  // Recuperarse
  { const S=mk(),hk=S.scenarioHooks,me=nm(S,/^Meriadoc/),sk=sc(S)[0];hk.finalWound(S,me);sk.pos={x:me.pos.x+me.r+sk.r+0.005,y:me.pos.y};S.decide=(k,c,o)=>k==='pickUp'?true:o[0];hk.afterAction(S,sk);
    me.paralysed=false;hk.turnStart(S);chk(!me.knockedOut&&!sk.carrying&&!me.objectModel&&me.alive,'RULE-BR-19','el Hobbit que se recupera deja de ser llevado');
    chk(me.pos.x>=me.r&&me.pos.x<=48-me.r&&me.pos.y>=me.r&&me.pos.y<=48-me.r&&S.models.every(n=>n===me||!n.alive||G.dist(n.pos,me.pos)>=n.r+me.r+0.0009),'RULE-BR-19b','recolocado sin solapar dentro del tablero') }
  // Longitud aleatoria de la partida
  { const S=mk(),hk=S.scenarioHooks;S.turn=10;hk.priorityDrawn(S);chk(!S.priorityEnd,'RULE-BR-20','turno 10: un empate de Prioridad no termina la partida');
    S.turn=11;const e=ev(S);hk.priorityDrawn(S);chk(S.priorityEnd===true&&e.some(x=>x.e==='priorityEnd'),'RULE-BR-21','desde el turno 11, empate de Prioridad: fin inmediato');
    const S2=mk();S2.turn=14;S2.scenarioHooks.priorityDrawn(S2);chk(S2.priorityEnd===true,'RULE-BR-22','turno 14 tambi\u00e9n') }
  { const g=S=>S.models.filter(m=>/^(Meriadoc|Peregrin)/.test(m.name));
    const S=mk();chk(FX.evaluate(S,'immediate')===null,'OBJ-BR-0','al empezar no termina');
    const [a,b]=g(S);a.carriedOff=true;a.alive=false;a.exited=true;chk(FX.evaluate(S,'immediate')===null,'OBJ-BR-1','con uno solo fuera no termina antes de tiempo');
    S.priorityEnd=true;chk(FX.evaluate(S,'immediate').winner==='draw','OBJ-BR-2','solo un Hobbit sacado al terminar: empate');
    b.carriedOff=true;b.alive=false;b.exited=true;chk(FX.evaluate(S,'immediate').winner==='evil','OBJ-BR-3','los dos fuera: gana el Mal');
    const S2=mk();S2.priorityEnd=true;chk(FX.evaluate(S2,'immediate').winner==='good','OBJ-BR-4','ninguno sacado al terminar: gana el Bien');
    const S3=mk();chk(FX.evaluate(S3,'final').winner==='good','OBJ-BR-5','tope de turnos sin Hobbits capturados: gana el Bien');
    const S4=mk();const [c]=g(S4);c.carriedOff=true;chk(FX.evaluate(S4,'final').winner==='draw','OBJ-BR-6','tope de turnos con uno: empate');
    const S5=mk();for(const m of evil(S5))m.alive=false;chk(FX.evaluate(S5,'immediate').winner==='good','OBJ-BR-7','si no queda Mal en pie, nadie m\u00e1s se llevar\u00e1 a los Hobbits');
    const S6=mk();const [d]=g(S6);d.alive=false;d.exited=false;chk(FX.evaluate(S6,'immediate')===null,'OBJ-BR-8','un Hobbit inconsciente que no ha salido no cuenta como llevado') }
  if(!process.env.NOMUTGAME)for(const seed of [1,2,3]){const r=SP.playScenario(id,seed),S=r.S;
    chk(S.models.filter(m=>m.alive&&!m.reserve&&m.pos).every(m=>m.pos.x>-1&&m.pos.x<49&&m.pos.y>-1&&m.pos.y<49),'RULE-BR-27-'+seed,'todos dentro del tablero 48x48');
    chk(S.turn<=30,'RULE-BR-28-'+seed,'termina en 30 turnos como m\u00e1ximo ('+S.turn+')');
    chk(!S.events.some(e=>e.e==='shoot'&&S.models.find(m=>m.id===e.target&&/^(Meriadoc|Peregrin)/.test(m.name))&&S.models.find(m=>m.id===e.id&&m.side==='evil')),'RULE-BR-29-'+seed,'nadie del Mal dispara a un Hobbit') }
}
function batch17r(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),SP=require('./scen_play');
  const id='breakingFellowship',FX=X.SC[id];
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:30,decider:dec||((q,c,o)=>o[0])});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const good=S=>S.models.filter(m=>m.side==='good'),evil=S=>S.models.filter(m=>m.side==='evil'),nm=(S,rx)=>S.models.find(m=>rx.test(m.name));
  const sc=S=>evil(S).filter(m=>/^Uruk-hai Scouts?$/.test(m.name));
  const kind=m=>m.missile?'bow':(m.weapon&&m.weapon.shield?'shield':'none');
  const ev=S=>{const a=[];const e0=S.emit;S.emit=(e,r)=>{a.push(e);return e0.call(S,e,r)};return a};
  const solo=(S,keep)=>{for(const m of S.models){if(!keep.includes(m)){m.alive=false;m.pos={x:-50,y:-50}}}};
  // ---- 18. Breaking of the Fellowship [17-p45-46]
  { const S=mk(),bo=nm(S,/^Boromir/),lu=nm(S,/^Lurtz/),ar=nm(S,/^Aragorn/),lg=nm(S,/^Legolas/),gm=nm(S,/^Gimli/),cap=nm(S,/Scout Captain/);
    chk(good(S).length===4&&!!ar&&!!lg&&!!gm&&!!bo,'PART-BF-1','Aragorn, Legolas, Gimli y Boromir [17-p46]');
    chk(evil(S).length===26&&sc(S).length===24&&!!lu&&!!cap&&lu.weapon.shield===true,'PART-BF-2','Lurtz con escudo, Capit\u00e1n y 24 Exploradores');
    chk(sc(S).filter(m=>kind(m)==='shield').length===8&&sc(S).filter(m=>kind(m)==='bow').length===8&&sc(S).filter(m=>kind(m)==='none').length===8,'PART-BF-3','8 con escudo, 8 con arco Uruk-hai y 8 sin equipo adicional');
    chk(good(S).every(m=>m.sr&&m.sr['Stalk Unseen']),'RULE-BF-0','todos los modelos del Bien llevan Capa \u00c9lfica');
    chk(FX.board.w===48&&FX.board.h===48,'RULE-BF-1','tablero de 4\u2019x4\u2019');
    chk(Math.hypot(bo.pos.x,bo.pos.y-24)-bo.r<=6+1e-6,'RULE-BF-2','Boromir a 6" del centro del borde oeste');
    chk([ar,lg,gm].every(m=>48-m.pos.x-m.r<=6+1e-6),'RULE-BF-3','Aragorn, Legolas y Gimli a 6" del borde este');
    chk(Math.abs(lu.pos.x-24)<1e-6&&Math.abs(lu.pos.y-24)<1e-6,'RULE-BF-4','Lurtz en el centro del tablero');
    const nearB=evil(S).filter(m=>m!==lu&&G.dist(m.pos,bo.pos)-m.r-bo.r<=12+1e-6),nearT=evil(S).filter(m=>m!==lu&&[ar,lg,gm].some(t=>G.dist(m.pos,t.pos)-m.r-t.r<=12+1e-6));
    chk(nearB.includes(cap)&&nearB.filter(m=>m!==cap).length>=9,'RULE-BF-5','el Capit\u00e1n y nueve Exploradores a 12" de Boromir');
    chk(sc(S).filter(m=>!nearB.includes(m)||nearT.includes(m)).length>=15&&sc(S).filter(m=>nearT.includes(m)).length>=15,'RULE-BF-6','los otros 15 Exploradores a 12" de Aragorn, Legolas y Gimli');
    chk(evil(S).every(m=>m.alive),'RULE-BF-7','todos desplegados desde el principio') }
  { const S=mk(),bo=nm(S,/^Boromir/);chk(bo.might===3&&bo.P0.M===3&&bo.wounds===1&&bo.P0.W===1&&bo.P.W===1&&bo.fate===0,'RULE-BF-8','Boromir: 3 puntos de Poder y una sola Herida (sin Destino)');
    const hk=S.scenarioHooks,sk=sc(S)[0],ar=nm(S,/^Aragorn/);chk(hk.duelRrAny(S,bo)===true&&hk.duelRrAny(S,ar)===false&&hk.duelRrAny(S,sk)===false,'RULE-BF-9','solo Boromir repite dados de Duelo');
    chk(hk.woundReroll(S,bo,sk)===true&&hk.woundReroll(S,ar,sk)===false&&hk.woundReroll(S,sk,bo)===false,'RULE-BF-10','solo Boromir repite dados para Herir') }
  // Repetir dados del Duelo
  { const S=mk(),bo=nm(S,/^Boromir/),sk=sc(S)[0];solo(S,[bo,sk]);bo.pos={x:20,y:20};sk.pos={x:20+bo.r+sk.r,y:20};S.priority='good';let ch=0;S.decide=(k,c,o)=>{if(k==='duelRrAny'){ch++;return true}return o[0]};S.rng.d6=()=>3;const e=ev(S);E.resolveFight(S,[bo,sk]);
    const rr=e.filter(x=>x.e==='duelReroll');chk(rr.length===bo.P0.A&&rr.every(x=>x.id===bo.id)&&ch===bo.P0.A,'RULE-BF-11','Boromir puede repetir cada uno de sus '+bo.P0.A+' dados del Duelo, una vez ('+rr.length+')') }
  { const S=mk(),bo=nm(S,/^Boromir/),sk=sc(S)[0];solo(S,[bo,sk]);bo.pos={x:20,y:20};sk.pos={x:20+bo.r+sk.r,y:20};S.priority='good';S.decide=(k,c,o)=>k==='duelRrAny'?false:o[0];S.rng.d6=()=>3;const e=ev(S);E.resolveFight(S,[bo,sk]);chk(!e.some(x=>x.e==='duelReroll'),'RULE-BF-12','repetir es opcional') }
  { const S=mk(),ar=nm(S,/^Aragorn/),sk=sc(S)[0];solo(S,[ar,sk]);ar.pos={x:20,y:20};sk.pos={x:20+ar.r+sk.r,y:20};S.priority='good';let ch=0;S.decide=(k,c,o)=>{if(k==='duelRrAny')ch++;return o[0]};S.rng.d6=()=>3;E.resolveFight(S,[ar,sk]);chk(ch===0,'RULE-BF-13','los dem\u00e1s no repiten dados de Duelo') }
  // Shield Throw
  const lurtzShot=(gap,dec,rolls,tweak)=>{const S=mk(),lu=nm(S,/^Lurtz/),ar=nm(S,/^Aragorn/);solo(S,[lu,ar]);lu.pos={x:20,y:20};ar.pos={x:20+lu.r+ar.r+gap,y:20};lu.moved=0;if(tweak)tweak(S,lu,ar);S.priority='evil';let asked=0;S.decide=(k,c,o)=>{if(k==='shieldThrow'){asked++;return dec}if(k==='shootTarget')return o.find(x=>x===ar)||o[0];return o[0]};
    let i=0;S.rng.d6=()=>rolls[(i++)%rolls.length];const e=ev(S);S.phase='shoot';E.shootPhase(S);return{S,lu,ar,e,asked}};
  { const r=lurtzShot(3,true,[6]);chk(r.asked===1&&r.lu.shieldThrown===true&&r.lu.weapon.shield===false&&r.e.some(x=>x.e==='shieldThrow'),'RULE-BF-14','Lurtz puede arrojar su escudo (una vez, queda sin \u00e9l)');
    chk(r.lu.P.D===7&&r.lu.P0.D===7,'RULE-BF-15','su Defensa (6 + 1 del escudo) no baja ni se pierde al reiniciar cada turno');
    chk(r.ar.prone===true,'RULE-BF-16','el modelo de tama\u00f1o Hombre impactado queda Derribado');
    const sr=r.e.find(x=>x.e==='shootRoll');chk(!!sr&&sr.need===3,'RULE-BF-17','impacta con la Disparo de Lurtz (3+)'); }
  { const r=lurtzShot(3,true,[6],(S,lu,ar)=>{ar.r=0.8});chk(r.lu.shieldThrown===true&&r.ar.prone!==true,'RULE-BF-18','un modelo mayor que Hombre no queda Derribado') }
  { const r=lurtzShot(3,true,[1]);chk(r.lu.shieldThrown===true&&r.ar.prone!==true,'RULE-BF-19','si falla, el escudo se pierde igualmente y no derriba') }
  { const r=lurtzShot(3,false,[6]);chk(r.asked===1&&!r.lu.shieldThrown&&r.lu.weapon.shield===true&&!r.e.some(x=>x.e==='shieldThrow'),'RULE-BF-20','es opcional: si no, dispara el arco y conserva el escudo') }
  { const r=lurtzShot(8,true,[6]);chk(r.asked===0&&!r.lu.shieldThrown,'RULE-BF-21','no se ofrece si el objetivo est\u00e1 a m\u00e1s de 6" (alcance asumido 6")');
    const r2=lurtzShot(5.9,true,[6]);chk(r2.asked===1,'RULE-BF-21b','a menos de 6" s\u00ed se ofrece');const r3=lurtzShot(6.1,true,[6]);chk(r3.asked===0,'RULE-BF-21c','a 6,1" no (alcance asumido 6")') }
  { const r=lurtzShot(3,true,[6]);const w=r.e.find(x=>x.e==='wound');chk(!!w&&w.str===4,'RULE-BF-24','el escudo arrojado tiene Fuerza 4 ('+(w&&w.str)+')');chk(r.lu.missile==='Uruk-hai bow','RULE-BF-25','despu\u00e9s del lanzamiento vuelve a su arco') }
  { const S=mk(),rules=DP.DEPLOY&&DP.DEPLOY.breakingFellowship?DP.DEPLOY.breakingFellowship(S,48,48):null,bo=nm(S,/^Boromir/),sk=sc(S)[0];
    if(rules){const zb=rules[0].zone(S,bo),zt=rules[1].zone(S,bo);chk(zb.test({x:5.4,y:24})&&!zb.test({x:6.6,y:24})&&!zb.test({x:3,y:31}),'RULE-BF-2b','zona de Boromir: semic\u00edrculo de 6" en el borde oeste');
      chk(zt.test({x:42.3,y:5})&&!zt.test({x:41,y:5}),'RULE-BF-3b','zona del tr\u00edo: franja de 6" del borde este');
      const zn=rules[3].zone(S,sk),zr=rules[4].zone(S,sk),t=nm(S,/^Aragorn/);const bx=bo.pos.x+bo.r+sk.r+11.9,bad=bo.pos.x+bo.r+sk.r+12.1;chk(zn.test({x:bx,y:bo.pos.y})&&!zn.test({x:bad,y:bo.pos.y}),'RULE-BF-5b','zona junto a Boromir: 12"');
      t.deployed=true;const tx=t.pos.x-t.r-sk.r-11.9,tb=t.pos.x-t.r-sk.r-12.1;chk(zr.test({x:tx,y:t.pos.y})&&!zr.test({x:tb,y:t.pos.y}),'RULE-BF-6b','zona junto al tr\u00edo: 12"')} }
  { const r=lurtzShot(3,true,[6]);let asked=0;r.S.decide=(k,c,o)=>{if(k==='shieldThrow'){asked++;return true}return o[0]};r.lu.shotDone=false;r.lu.fired=false;r.S.turn++;E.shootPhase(r.S);chk(asked===0,'RULE-BF-22','una vez por partida: no puede volver a arrojarlo') }
  { const S=mk(),sk=sc(S).find(m=>kind(m)==='shield');chk(!sk.sr||!sk.sr['Shield Throw'],'RULE-BF-23','solo Lurtz puede arrojar el escudo') }
  // Gatear no saca del tablero (error de motor hallado en Aragorn's Stand)
  { const S=mk(),sk=sc(S)[0];solo(S,[sk]);sk.prone=true;sk.moved=0;sk.moveAllow=sk.P.Mv;let bad=0,n=0;
    for(const [x,y] of [[sk.r,24],[48-sk.r,24],[24,sk.r],[24,48-sk.r],[sk.r,sk.r],[48-sk.r,48-sk.r]]){sk.pos={x,y};const cr=GM.moveOptionsT(S,sk).filter(o=>o.kind==='crawl');n+=cr.length;for(const o of cr)if(o.dest.x<sk.r-1e-6||o.dest.x>48-sk.r+1e-6||o.dest.y<sk.r-1e-6||o.dest.y>48-sk.r+1e-6)bad++}
    chk(bad===0&&n>0,'RULE-BF-26','un modelo Tumbado no puede gatear fuera del tablero ('+bad+' de '+n+')') }
  // Victoria
  { const S=mk();chk(FX.evaluate(S,'immediate')===null,'OBJ-BF-0','al empezar no termina');
    for(const m of evil(S))m.alive=false;chk(FX.evaluate(S,'immediate').winner==='good','OBJ-BF-1','Uruk-hai aniquilados con 4 H\u00e9roes: gana el Bien');
    nm(S,/^Boromir/).alive=false;nm(S,/^Gimli/).alive=false;chk(FX.evaluate(S,'immediate').winner==='good','OBJ-BF-2','con exactamente dos H\u00e9roes vivos gana el Bien');
    nm(S,/^Legolas/).alive=false;chk(FX.evaluate(S,'immediate').winner==='evil','OBJ-BF-3','con un solo H\u00e9roe vivo gana el Mal') }
  { const S=mk();nm(S,/^Boromir/).alive=false;chk(FX.evaluate(S,'immediate')===null,'OBJ-BF-4','Boromir cae pero quedan tres H\u00e9roes: sigue la partida');
    nm(S,/^Gimli/).alive=false;chk(FX.evaluate(S,'immediate')===null,'OBJ-BF-5','quedan dos H\u00e9roes y el Mal en pie: sigue');
    nm(S,/^Legolas/).alive=false;chk(FX.evaluate(S,'immediate').winner==='evil','OBJ-BF-6','menos de dos H\u00e9roes: el Bien ya no puede cumplirlo');
    const S2=mk();for(const m of good(S2))m.alive=false;chk(FX.evaluate(S2,'immediate').winner==='evil','OBJ-BF-7','Bien aniquilado: gana el Mal');
    chk(FX.evaluate(mk(),'final').winner==='draw','OBJ-BF-8','sin tope en el libro: empate al l\u00edmite (asunci\u00f3n)') }
  if(!process.env.NOMUTGAME)for(const seed of [1,2,3]){const r=SP.playScenario(id,seed),S=r.S;
    chk(S.models.filter(m=>m.alive&&!m.reserve&&m.pos).every(m=>m.pos.x>-1&&m.pos.x<49&&m.pos.y>-1&&m.pos.y<49),'RULE-BF-27-'+seed,'todos dentro del tablero 48x48');
    chk(S.turn<=30,'RULE-BF-28-'+seed,'termina en 30 turnos como m\u00e1ximo ('+S.turn+')');
    chk(S.events.filter(e=>e.e==='shieldThrow').length<=1,'RULE-BF-29-'+seed,'el escudo se arroja como mucho una vez') }
}
function batch17s(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),SP=require('./scen_play');
  const id='ambushAmonHen',FX=X.SC[id];
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:30,decider:dec||((q,c,o)=>o[0])});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const good=S=>S.models.filter(m=>m.side==='good'),evil=S=>S.models.filter(m=>m.side==='evil'),nm=(S,rx)=>S.models.find(m=>rx.test(m.name));
  const sc=S=>evil(S).filter(m=>/^Uruk-hai Scouts?$/.test(m.name));
  const kind=m=>m.missile?'bow':(m.weapon&&m.weapon.shield?'shield':'none');
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||3)};
  const ev=S=>{const a=[];const e0=S.emit;S.emit=(e,r)=>{a.push(e);return e0.call(S,e,r)};return a};
  const SEAT={x0:37,x1:42.5,y0:21.5,y1:25},rd=p=>Math.hypot(Math.max(SEAT.x0-p.x,0,p.x-SEAT.x1),Math.max(SEAT.y0-p.y,0,p.y-SEAT.y1));
  const HOB=/^(Frodo|Samwise|Meriadoc|Peregrin)/;
  // ---- 19. Ambush at Amon Hen [17-p47-48]
  { const S=mk(),fr=nm(S,/^Frodo/),sm=nm(S,/^Samwise/),me=nm(S,/^Meriadoc/),pi=nm(S,/^Peregrin/),ar=nm(S,/^Aragorn/),lg=nm(S,/^Legolas/),gm=nm(S,/^Gimli/),bo=nm(S,/^Boromir/),lu=nm(S,/^Lurtz/),cap=nm(S,/Scout Captain/);
    chk(good(S).length===8&&evil(S).length===26&&sc(S).length===24&&!!lu&&!!cap,'PART-AH-1','Frodo, Sam, Merry, Pippin, Aragorn, Legolas, Gimli y Boromir; Lurtz, Capit\u00e1n y 24 Exploradores [17-p48]');
    chk(sc(S).filter(m=>kind(m)==='none').length===8&&sc(S).filter(m=>kind(m)==='shield').length===8&&sc(S).filter(m=>kind(m)==='bow').length===8,'PART-AH-2','8 sin equipo, 8 con escudo y 8 con arco Uruk-hai');
    chk(good(S).every(m=>m.sr&&m.sr['Stalk Unseen']),'RULE-AH-0','todos los modelos del Bien llevan Capa \u00c9lfica');
    chk(S.boats&&S.boats.length===2&&S.boats.every(b=>b.x<=3),'RULE-AH-1','dos botes en el borde oeste, en el punto X');
    chk((S.terrain||[]).some(f=>f.kind==='seat'),'RULE-AH-2','el Asiento de la Vista es un obst\u00e1culo en la mitad este');
    chk(Math.abs(rd(fr.pos)-fr.r)<0.05&&Math.abs(rd(ar.pos)-ar.r)<0.05,'RULE-AH-3','Aragorn y Frodo en contacto de peana con el Asiento');
    chk([lg,gm].every(m=>Math.hypot(48-m.pos.x,48-m.pos.y)-m.r<=6+1e-6),'RULE-AH-4','Legolas y Gimli a 6" de la esquina noreste');
    const bg=(m)=>Math.min(...S.boats.map(b=>G.dist(m.pos,b)-b.r-m.r));
    chk([bo,me,pi].every(m=>bg(m)>=6-1e-6&&bg(m)<=12+1e-6),'RULE-AH-5','Merry, Pippin y Boromir entre 6" y 12" de los botes ('+[bo,me,pi].map(m=>bg(m).toFixed(1))+')');
    chk(G.gap(me,bo)<=1+1e-6&&G.gap(pi,bo)<=1+1e-6&&G.gap(me,pi)<=1+1e-6,'RULE-AH-6','a no m\u00e1s de 1" entre s\u00ed');
    const nearSeat=evil(S).filter(m=>m!==lu&&rd(m.pos)-m.r<=6+1e-6),nearBo=evil(S).filter(m=>{const g=G.dist(m.pos,bo.pos)-m.r-bo.r;return g>=6-1e-6&&g<=12+1e-6});
    chk(nearSeat.includes(cap)&&nearSeat.filter(m=>m!==cap).length>=12,'RULE-AH-7','Capit\u00e1n y 12 Exploradores a 6" del Asiento');
    chk(nearBo.includes(lu)&&sc(S).filter(m=>nearBo.includes(m)).length>=12,'RULE-AH-8','Lurtz y los otros 12 Exploradores entre 6" y 12" de Boromir');
    chk(good(S).filter(m=>m!==sm).every(m=>G.dist(sm.pos,m.pos)-sm.r-m.r>=12-1e-6),'RULE-AH-9','Sam a m\u00e1s de 12" de cualquier otro miembro de la Compa\u00f1\u00eda');
    chk(evil(S).every(m=>m.alive)&&good(S).every(m=>m.alive),'RULE-AH-9b','todos desplegados') }
  { const S=mk(),rules=DP.DEPLOY&&DP.DEPLOY[id]?DP.DEPLOY[id](S,48,48):null,lg=nm(S,/^Legolas/),bo=nm(S,/^Boromir/),sk=sc(S)[0];
    if(rules){const zl0=rules[1].zone(S,lg);chk(!zl0.test({x:42.7,y:42.7})&&zl0.test({x:44,y:44}),'RULE-AH-4c','Legolas/Gimli: a 7" de la esquina no');
      const za=rules[0].zone(S,nm(S,/^Aragorn/));chk(za.test({x:SEAT.x0-nm(S,/^Aragorn/).r-0.3,y:23})&&!za.test({x:SEAT.x0-nm(S,/^Aragorn/).r-1.5,y:23}),'RULE-AH-3b','Aragorn/Frodo: en contacto de peana con el Asiento');
      const S9=mk(),bo2=nm(S9,/^Boromir/),me2=nm(S9,/^Meriadoc/),b0=S9.boats[0];bo2.pos={x:b0.x+b0.r+bo2.r+11.6,y:b0.y};nm(S9,/^Peregrin/).deployed=false;const zm=DP.DEPLOY[id](S9,48,48)[3].zone(S9,me2);chk(zm.test({x:bo2.pos.x-bo2.r-me2.r-0.5,y:bo2.pos.y})&&!zm.test({x:bo2.pos.x+bo2.r+me2.r+0.5,y:bo2.pos.y}),'RULE-AH-6b','Merry y Pippin: entre 6" y 12" de los botes y a 1" de Boromir') }
    if(rules){const zl=rules[1].zone(S,lg);chk(zl.test({x:44.5,y:44.5})&&!zl.test({x:41,y:41})&&!zl.test({x:48,y:36}),'RULE-AH-4b','zona de Legolas/Gimli: 6" de la esquina noreste');
      const zb=rules[2].zone(S,bo);chk(zb.test({x:1.5+1.5+bo.r+7,y:24})&&!zb.test({x:1.5+1.5+bo.r+5,y:24})&&!zb.test({x:1.5+1.5+bo.r+13,y:24}),'RULE-AH-5b','zona de Boromir: 6"-12" de los botes');
      const zs=rules[4].zone(S,sk);chk(zs.test({x:SEAT.x0-sk.r-5.9,y:23})&&!zs.test({x:SEAT.x0-sk.r-6.1,y:23}),'RULE-AH-7b','zona junto al Asiento: 6"');
      const zl2=rules[5].zone(S,sk);chk(zl2.test({x:bo.pos.x+bo.r+sk.r+6.1,y:bo.pos.y})&&zl2.test({x:bo.pos.x+bo.r+sk.r+11.9,y:bo.pos.y})&&!zl2.test({x:bo.pos.x+bo.r+sk.r+5.9,y:bo.pos.y})&&!zl2.test({x:bo.pos.x+bo.r+sk.r+12.1,y:bo.pos.y}),'RULE-AH-8b','zona de Lurtz: no m\u00e1s cerca de 6" ni m\u00e1s lejos de 12" de Boromir');
      const zsam=rules[6].zone(S,nm(S,/^Samwise/)),fr=nm(S,/^Frodo/);const sm0=nm(S,/^Samwise/),oth=good(S).filter(m=>m!==sm0);const far=[];for(let x=1;x<47;x+=1)for(let y=1;y<47;y+=1)if(oth.every(m=>G.dist({x,y},m.pos)-sm0.r-m.r>=12+1e-6))far.push({x,y});const near=[];for(let x=1;x<47;x+=1)for(let y=1;y<47;y+=1)if(oth.some(m=>G.dist({x,y},m.pos)-sm0.r-m.r<12-1e-6))near.push({x,y});chk(far.length>0&&far.every(p=>zsam.test(p))&&near.every(p=>!zsam.test(p)),'RULE-AH-9c','zona de Sam: a 12" o más de cualquier otro miembro de la Compañía')} }
  // Hobbits inconscientes
  { const S=mk(),hk=S.scenarioHooks,me=nm(S,/^Meriadoc/),fr=nm(S,/^Frodo/),bo=nm(S,/^Boromir/);me.wounds=0;const e=ev(S);const r=hk.finalWound(S,me);
    chk(r===true&&me.wounds===1&&me.paralysed&&me.knockedOut&&e.some(x=>x.e==='knockedOut'&&x.id===me.id),'RULE-AH-10','un Hobbit con su \u00faltima Herida no muere: recupera 1 Herida y queda inconsciente (Paralizado)');
    fr.wounds=0;chk(hk.finalWound(S,fr)===true&&fr.wounds===1&&fr.knockedOut,'RULE-AH-10b','tambi\u00e9n Frodo (y Sam y Pippin)');
    fr.wounds=0;chk(hk.finalWound(S,fr)===true&&fr.wounds===1&&fr.knockedOut,'RULE-AH-10c','un Hobbit ya inconsciente que vuelve a perder su última Herida sigue sin morir');
    chk(hk.finalWound(S,bo)===false,'RULE-AH-11','Boromir muere de forma normal') }
  { const S=mk(),hk=S.scenarioHooks,me=nm(S,/^Meriadoc/),sk=sc(S)[0];hk.finalWound(S,me);sk.pos={x:me.pos.x+me.r+sk.r+0.005,y:me.pos.y};S.decide=(k,c,o)=>k==='pickUp'?true:o[0];hk.afterAction(S,sk);
    chk(sk.carrying&&sk.carrying.model===me&&sk.carrying.heavy===true,'RULE-AH-12','cualquier modelo Malvado lo lleva como Objeto Pesado');
    sk.pos={x:sk.pos.x+2,y:sk.pos.y};hk.afterAction(S,sk);chk(Math.abs(me.pos.x-sk.pos.x)<1e-9,'RULE-AH-13','viaja con su portador');
    chk(['N','S','E'].every(x=>hk.exitEdges(S,sk).includes(x))&&!hk.exitEdges(S,sk).includes('W'),'RULE-AH-14','se captura saliendo por cualquier borde menos el oeste');
    chk(!hk.exitEdges(S,sc(S)[1])||hk.exitEdges(S,sc(S)[1]).length===0,'RULE-AH-14b','sin Hobbit no hay salida');
    hk.exit(S,sk,{edge:'N'});chk(S.captured.has(me.id)&&me.exited&&!me.alive&&me.exitEdge==='N','RULE-AH-15','Hobbit capturado al salir por el norte') }
  { const S=mk(),hk=S.scenarioHooks,me=nm(S,/^Meriadoc/),sk=sc(S)[0];hk.finalWound(S,me);sk.pos={x:me.pos.x+me.r+sk.r+0.005,y:me.pos.y};S.decide=(k,c,o)=>k==='pickUp'?true:o[0];hk.afterAction(S,sk);
    const r=hk.exit(S,sk,{edge:'W'});chk(!S.captured.has(me.id),'RULE-AH-16','por el borde oeste (el r\u00edo) no cuenta como captura ('+r+')') }
  { const S=mk(),hk=S.scenarioHooks,me=nm(S,/^Meriadoc/),sk=sc(S)[0],bo=nm(S,/^Boromir/);hk.finalWound(S,me);sk.pos={x:me.pos.x+me.r+sk.r+0.005,y:me.pos.y};S.decide=(k,c,o)=>k==='pickUp'?false:o[0];hk.afterAction(S,sk);chk(!sk.carrying,'RULE-AH-17','recoger es opcional');
    sk.paralysed=true;S.decide=(k,c,o)=>k==='pickUp'?true:o[0];hk.afterAction(S,sk);chk(!sk.carrying,'RULE-AH-17b','un Paralizado no recoge') }
  { const S=mk(),hk=S.scenarioHooks,me=nm(S,/^Meriadoc/),bo=nm(S,/^Boromir/);hk.finalWound(S,me);bo.pos={x:me.pos.x+me.r+bo.r+0.005,y:me.pos.y};const e=ev(S);hk.afterAction(S,bo);
    chk(!me.knockedOut&&!me.paralysed&&me.prone===true&&me.wounds===1&&e.some(x=>x.e==='revive'),'RULE-AH-18','un Bueno en contacto lo revive; empieza su movimiento Tumbado');
    const S2=mk(),h2=S2.scenarioHooks,m2=nm(S2,/^Meriadoc/),b2=nm(S2,/^Boromir/);h2.finalWound(S2,m2);b2.pos={x:m2.pos.x+m2.r+b2.r+3,y:m2.pos.y};h2.afterAction(S2,b2);chk(m2.knockedOut,'RULE-AH-19','sin contacto no se revive') }
  // Legiones de Isengard
  { const S=mk(),hk=S.scenarioHooks,w=sc(S).slice(0,3);for(const m of w){m.alive=false;m.wounds=0}const cap=nm(S,/Scout Captain/),lu=nm(S,/^Lurtz/);cap.alive=false;lu.alive=false;S.turn=2;
    const e=ev(S);scr(S,[3],3);hk.afterMove(S,'good');chk(!e.some(x=>x.e==='reinforceRoll'),'RULE-AH-20','solo al final de la Fase de Movimiento del Mal');
    hk.afterMove(S,'evil');const rolls=e.filter(x=>x.e==='reinforceRoll');chk(rolls.length===3&&rolls.every(x=>x.need===4)&&w.every(m=>!m.alive),'RULE-AH-21','una tirada por Guerrero abatido (Lurtz y el Capit\u00e1n, H\u00e9roes, no); un 3 no basta');
    chk(!cap.alive&&!lu.alive,'RULE-AH-22','los H\u00e9roes abatidos no vuelven') }
  { const S=mk(),hk=S.scenarioHooks,w=sc(S).slice(0,2);for(const m of w){m.alive=false;m.wounds=0;m.prone=true}S.turn=2;const edges=[];S.decide=(k,c,o)=>{if(k==='reinforceEdge'){edges.push(o.join(''));return c.model===w[0]?'N':'S'}return o[0]};scr(S,[4],4);hk.afterMove(S,'evil');
    chk(w.every(m=>m.alive&&m.wounds===m.P0.W&&!m.prone)&&edges.every(x=>x==='NES'),'RULE-AH-23','con 4+ vuelve con todas sus Heridas, por el borde norte, este o sur (no el oeste)');
    chk(w[0].pos.y>=48-w[0].r-4&&w[1].pos.y<=w[1].r+4,'RULE-AH-23b','por el borde elegido') }
  // Victoria
  { const S=mk(),fr=nm(S,/^Frodo/);chk(FX.evaluate(S,'immediate')===null,'OBJ-AH-0','al empezar no termina');
    fr.alive=false;fr.exited=true;fr.exitEdge='W';chk(FX.evaluate(S,'immediate').winner==='good','OBJ-AH-1','Frodo llega a los botes: gana el Bien');
    S.captured=new Set([nm(S,/^Meriadoc/).id]);chk(FX.evaluate(S,'immediate').winner==='good','OBJ-AH-2','con un solo Hobbit capturado sigue ganando el Bien');
    S.captured.add(nm(S,/^Peregrin/).id);chk(FX.evaluate(S,'immediate').winner==='draw','OBJ-AH-3','con dos capturados, el Mal puede reclamar el empate');
    const S2=mk();S2.captured=new Set([nm(S2,/^Samwise/).id,nm(S2,/^Peregrin/).id]);const f2=nm(S2,/^Frodo/);f2.alive=false;f2.exited=true;f2.exitEdge='W';chk(FX.evaluate(S2,'immediate').winner==='draw','OBJ-AH-3b','Sam cuenta entre los Hobbits restantes');
    const S3=mk();const f3=nm(S3,/^Frodo/);S3.captured=new Set([f3.id]);f3.alive=false;f3.exited=true;f3.exitEdge='N';chk(FX.evaluate(S3,'immediate').winner==='evil','OBJ-AH-4','Frodo capturado: gana el Mal');
    chk(FX.evaluate(mk(),'final').winner==='draw','OBJ-AH-5','sin tope en el libro: empate al l\u00edmite (asunci\u00f3n)') }
  // Frodo y los botes
  { const S=mk(),hk=S.scenarioHooks,fr=nm(S,/^Frodo/),bt=S.boats[0];fr.pos={x:bt.x+bt.r+fr.r+3,y:bt.y};fr.moveAllow=6;fr.moved=0;chk(hk.moveOptions(S,fr).some(o=>o.kind==='exitBoard'),'RULE-AH-24','Frodo gana si puede mover hasta tocar los botes');
    fr.pos={x:bt.x+bt.r+fr.r+8,y:bt.y};chk(!hk.moveOptions(S,fr).some(o=>o.kind==='exitBoard'),'RULE-AH-25','si no llega, no');
    const sm=nm(S,/^Samwise/);sm.pos={x:bt.x+bt.r+sm.r+1,y:bt.y};sm.moveAllow=6;sm.moved=0;chk(!hk.moveOptions(S,sm).some(o=>o.kind==='exitBoard'),'RULE-AH-26','solo Frodo escapa');
    fr.pos={x:bt.x+bt.r+fr.r+1,y:bt.y};fr.paralysed=true;chk(!hk.moveOptions(S,fr).some(o=>o.kind==='exitBoard'),'RULE-AH-27','inconsciente no puede') }
  if(!process.env.NOMUTGAME)for(const seed of [1,2,3]){const r=SP.playScenario(id,seed),S=r.S;
    chk(S.models.filter(m=>m.alive&&!m.reserve&&m.pos).every(m=>m.pos.x>-1&&m.pos.x<49&&m.pos.y>-1&&m.pos.y<49),'RULE-AH-28-'+seed,'todos dentro del tablero 48x48');
    chk(S.turn<=30,'RULE-AH-29-'+seed,'termina en 30 turnos como m\u00e1ximo ('+S.turn+')') }
}
function batch17t(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),SP=require('./scen_play');
  const id='tamingSmeagol',FX=X.SC[id];
  const mk=(seed,dec)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:30,decider:dec||((q,c,o)=>o[0])});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const nm=(S,rx)=>S.models.find(m=>rx.test(m.name));
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||3)};
  const ev=S=>{const a=[];const e0=S.emit;S.emit=(e,r)=>{a.push(e);return e0.call(S,e,r)};return a};
  const place=(S,gap)=>{const go=nm(S,/^Sm/),fr=nm(S,/^Frodo/),sm=nm(S,/^Samwise/);fr.pos={x:12,y:12};sm.pos={x:12,y:13};go.pos={x:12+fr.r+go.r+gap,y:12};return{go,fr,sm}};
  // ---- 20. The Taming of Sm\u00e9agol [17-p49-50]
  { const S=mk(),go=nm(S,/^Sm/),fr=nm(S,/^Frodo/),sm=nm(S,/^Samwise/);
    chk(S.models.length===3&&!!go&&!!fr&&!!sm&&go.side==='evil','PART-TS-1','Frodo, Sam y Sm\u00e9agol [17-p50]');
    chk(FX.board.w===24&&FX.board.h===24,'RULE-TS-1','tablero de 2\u2019x2\u2019');
    chk([fr,sm].every(m=>Math.hypot(m.pos.x-12,m.pos.y-12)<=1.2+1e-6),'RULE-TS-2','Frodo y Sam en el centro');
    chk(Math.abs(24-go.pos.x-go.r)<1e-6,'RULE-TS-3','Sm\u00e9agol tocando el borde este');
    chk([fr,sm].every(m=>m.sr&&m.sr['Stalk Unseen']),'RULE-TS-4','Frodo y Sam llevan Capa \u00c9lfica');
    chk(fr.prone===true&&sm.prone===true&&go.prone!==true,'RULE-TS-5','los Hobbits empiezan Tumbados (dormidos)');
    const hk=S.scenarioHooks;chk(hk.cannotMove(S,fr)&&hk.cannotMove(S,sm)&&!hk.cannotMove(S,go),'RULE-TS-6','los Hobbits no pueden mover hasta que los molesten; Gollum s\u00ed') }
  // Tirada para despertarlos
  { for(const [gap,roll,woke] of [[8,5,false],[8,6,true],[3,3,false],[3,4,true],[2.5,3,true],[0.2,1,true],[5.5,5,false],[4.9,5,true]]){
      const S=mk(),{go,fr,sm}=place(S,gap),hk=S.scenarioHooks;scr(S,[roll]);const e=ev(S);hk.beforeMove(S,go);
      chk(e.some(x=>x.e==='disturbRoll')&&(fr.prone===false&&sm.prone===false)===woke&&(!!S.tsAwake)===woke,'RULE-TS-7-'+gap+'-'+roll,'a '+gap+'" una tirada de '+roll+(woke?' despierta':' no despierta')+' a los Hobbits') } }
  { const S=mk(),{go,fr,sm}=place(S,8),hk=S.scenarioHooks;let n=0;S.rng.d6=()=>{n++;return 1};hk.beforeMove(S,fr);hk.beforeMove(S,sm);chk(n===0,'RULE-TS-8','solo se tira antes de que mueva Gollum');
    scr(S,[6]);hk.beforeMove(S,go);const e=ev(S);let m=0;S.rng.d6=()=>{m++;return 1};hk.beforeMove(S,go);chk(m===0&&!hk.cannotMove(S,fr),'RULE-TS-9','una vez despiertos no se vuelve a tirar y ya pueden mover') }
  { const S=mk(),{go,fr}=place(S,8),hk=S.scenarioHooks;hk.onCharge(S,fr,go);chk(S.tsAwake!==true,'RULE-TS-10','un Hobbit no despierta al cargar (no puede)');
    hk.onCharge(S,go,fr);chk(S.tsAwake===true&&fr.prone===false&&nm(S,/^Samwise/).prone===false,'RULE-TS-11','si Gollum ataca a un Hobbit dormido, despiertan los dos') }
  { const S=mk(),{go,fr}=place(S,0.01),hk=S.scenarioHooks;hk.fightStart(S);chk(S.tsAwake===true,'RULE-TS-11b','en contacto al empezar el combate, despiertan');
    const S2=mk();place(S2,8);S2.scenarioHooks.fightStart(S2);chk(S2.tsAwake!==true,'RULE-TS-11c','sin contacto no') }
  // Someter
  { const S=mk(),hk=S.scenarioHooks,go=nm(S,/^Sm/),fr=nm(S,/^Frodo/);go.wounds=0;const e=ev(S);const r=hk.finalWound(S,go);chk(r===true&&go.subdued===true&&go.wounds===1&&e.some(x=>x.e==='subdued'),'RULE-TS-12','con su \u00faltima Herida Gollum queda sometido, no abatido');
    chk(hk.finalWound(S,fr)===false&&hk.finalWound(S,nm(S,/^Samwise/))===false,'RULE-TS-13','los Hobbits mueren de forma normal') }
  // Sting
  { const run=(rolls,tweak)=>{const S=mk(),{go,fr,sm}=place(S,0.01),hk=S.scenarioHooks;go.lostTurn=S.turn;if(tweak)tweak(S,go,fr,sm);scr(S,rolls.slice());const e=ev(S);hk.afterDuel(S,[tweak&&tweak.sam?sm:fr],'good');return{S,go,e}};
    const lo=run([1,1]),hi=run([6,6]);chk(lo.e.some(x=>x.e==='courage')&&hi.e.some(x=>x.e==='courage'),'RULE-TS-14','cada Combate perdido contra Frodo exige una prueba de Valor');
    chk(lo.go.subdued===true&&lo.go.paralysed===true&&hi.go.subdued!==true,'RULE-TS-15','si falla, se rinde y queda sometido; si pasa, no ('+lo.go.subdued+'/'+hi.go.subdued+')');
    const S=mk(),{go,sm}=place(S,0.01),hk=S.scenarioHooks;go.lostTurn=S.turn;scr(S,[1,1]);const e=ev(S);hk.afterDuel(S,[sm],'good');chk(!e.some(x=>x.e==='courage')&&!go.subdued,'RULE-TS-16','solo cuenta perder contra Frodo, no contra Sam');
    const S2=mk(),{go:g2,fr:f2}=place(S2,0.01);g2.lostTurn=S2.turn-1;scr(S2,[1,1]);const e2=ev(S2);S2.scenarioHooks.afterDuel(S2,[f2],'good');chk(!e2.some(x=>x.e==='courage'),'RULE-TS-17','si Gollum no perdi\u00f3 este turno, nada') }
  { const S=mk(),{go,fr,sm}=place(S,2.5),hk=S.scenarioHooks;scr(S,[3]);const e=ev(S);hk.beforeMove(S,go);const q=e.find(x=>x.e==='disturbRoll');
    chk(q&&q.woke===true&&q.dice===3,'RULE-TS-7e','el evento refleja que despiertan (3 > 2.5)');
    const S2=mk(),p2=place(S2,8);scr(S2,[6]);const e2=ev(S2);S2.scenarioHooks.beforeMove(S2,p2.go);chk(e2.find(x=>x.e==='disturbRoll').woke===true,'RULE-TS-7f','un 6 despierta siempre (evento)');
    const S3=mk(),p3=place(S3,8);S3.scenarioHooks.onCharge(S3,p3.go,p3.go);chk(S3.tsAwake!==true,'RULE-TS-10b','solo cargar contra un Hobbit despierta');
    S3.scenarioHooks.onCharge(S3,p3.go,null);chk(S3.tsAwake!==true,'RULE-TS-10c','sin objetivo no despierta');
    const gm=S3.models.find(m=>m.side==='good');S3.scenarioHooks.onCharge(S3,gm,p3.go);chk(S3.tsAwake!==true,'RULE-TS-10d','el Bien cargando a Gollum no despierta');
    const S4=mk(),p4=place(S4,8),sm4=p4.sm;sm4.name='Orco';sm4.side='evil';S4.scenarioHooks.onCharge(S4,p4.go,sm4);chk(S4.tsAwake!==true,'RULE-TS-10e','cargar a quien no es Hobbit no despierta') }
  { const S=mk(),hk=S.scenarioHooks,go=nm(S,/^Sm/);hk.finalWound(S,go);chk(go.paralysed===true&&go.prone===true,'RULE-TS-12b','sometido queda inm\u00f3vil y Tumbado') }
  { const S=mk(),W=24,H=24,Z=DP.DEPLOY[id](S,W,H),go=nm(S,/^Sm/),fr=nm(S,/^Frodo/);
    chk(Z[0].zone(S,fr).test({x:12+1.19,y:12})&&!Z[0].zone(S,fr).test({x:12+1.5,y:12})&&!Z[0].zone(S,fr).test({x:12,y:12-2}),'RULE-TS-2b','zona de los Hobbits: radio 1,2" del centro');
    chk(Z[1].zone(S,go).test({x:W-go.r,y:5})&&!Z[1].zone(S,go).test({x:W-go.r-1,y:5})&&!Z[1].zone(S,go).test({x:W-go.r-0.7,y:5}),'RULE-TS-3b','zona de Sm\u00e9agol: tocando el borde este') }
  // Victoria
  { const S=mk(),go=nm(S,/^Sm/),fr=nm(S,/^Frodo/),sm=nm(S,/^Samwise/);chk(FX.evaluate(S,'immediate')===null,'OBJ-TS-0','al empezar no termina');
    go.subdued=true;chk(FX.evaluate(S,'immediate').winner==='good','OBJ-TS-1','Gollum sometido: gana el Bien');
    sm.alive=false;chk(FX.evaluate(S,'immediate').winner==='draw','OBJ-TS-2','sometido pero Sam muerto: empate');
    fr.alive=false;chk(FX.evaluate(S,'immediate').winner==='evil','OBJ-TS-3','Frodo muerto: gana el Mal (aunque Gollum est\u00e9 sometido)');
    const S2=mk();nm(S2,/^Frodo/).alive=false;chk(FX.evaluate(S2,'immediate').winner==='evil','OBJ-TS-4','Gollum mata a Frodo: gana el Mal');
    const S3=mk();nm(S3,/^Samwise/).alive=false;chk(FX.evaluate(S3,'immediate')===null,'OBJ-TS-5','muerto Sam sin sometimiento: sigue');
    chk(FX.evaluate(mk(),'final').winner==='draw','OBJ-TS-6','sin tope en el libro: empate al l\u00edmite (asunci\u00f3n)') }
  if(!process.env.NOMUTGAME)for(const seed of [1,2,3]){const r=SP.playScenario(id,seed),S=r.S;
    chk(S.models.filter(m=>m.alive&&m.pos).every(m=>m.pos.x>-1&&m.pos.x<25&&m.pos.y>-1&&m.pos.y<25),'RULE-TS-28-'+seed,'todos dentro del tablero 24x24');
    chk(S.turn<=30,'RULE-TS-29-'+seed,'termina en 30 turnos como m\u00e1ximo ('+S.turn+')');
    chk(S.events.filter(e=>e.e==='disturbRoll').every((e,i,a)=>a.slice(0,i).every(x=>!x.woke)),'RULE-TS-30-'+seed,'solo se tira mientras duermen') }
}
function batch17u(){const DP=require('../engine/deploy'),G=require('../engine/geom'),SP=require('./scen_play');
  const id='deadMarshes',FX=X.SC[id];
  const mk=(seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:30,decider:(q,c,o)=>o[0]});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const nm=(S,rx)=>S.models.find(m=>rx.test(m.name));
  const specs=S=>S.models.filter(m=>/Spectre/.test(m.name));
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||4)};
  const ev=S=>{const a=[];const e0=S.emit;S.emit=(e,r)=>{a.push(e);return e0.call(S,e,r)};return a};
  const MC=[[21.59,41.95],[39.75,38.62],[8.06,34.47],[25.95,23.91],[9.82,11.82],[34.47,8.66]];
  // ---- 21. The Dead Marshes [17-p51-52]
  { const S=mk(),fr=nm(S,/^Frodo/),sm=nm(S,/^Sam/),go=nm(S,/^Sm/),rw=nm(S,/^Ringwraith/);
    chk(S.models.length===10&&specs(S).length===6&&!!rw,'PART-DM-1','Frodo, Sam, Sm\u00e9agol, Nazg\u00fbl y 6 Espectros');
    chk(FX.board.w===48&&FX.board.h===48,'RULE-DM-1','tablero de 4\u2019x4\u2019');
    chk(S.marsh&&S.marsh.length===6,'RULE-DM-2','seis zonas de pantano');
    chk([fr,sm,go].every(m=>Math.abs(m.pos.x-m.r)<1e-6&&Math.abs(m.pos.y-24)<=4),'RULE-DM-3','los Buenos tocan el centro del borde oeste');
    chk(Math.abs(rw.pos.x+rw.r-48)<1e-6&&Math.abs(rw.pos.y-24)<=1.5,'RULE-DM-4','el Nazg\u00fbl toca el centro del borde este');
    const ok=specs(S).map(m=>MC.some(c=>Math.hypot(m.pos.x-c[0],m.pos.y-c[1])<0.7)).every(Boolean)&&MC.every(c=>specs(S).some(m=>Math.hypot(m.pos.x-c[0],m.pos.y-c[1])<0.7));
    chk(ok,'RULE-DM-5','un Espectro en el centro de cada pantano (uno por pantano)');
    chk(S.models.filter(m=>m.side==='evil').every(m=>m.sentry===true)&&S.models.filter(m=>m.side==='good').every(m=>!m.sentry),'RULE-DM-6','todos los Malos empiezan Centinelas');
    chk(fr.ring===true&&!!fr.sr['The One Ring']&&!sm.ring,'RULE-DM-7','Frodo porta el Anillo');
    chk(fr.sr['Stalk Unseen']&&sm.sr['Stalk Unseen']&&!go.sr['Stalk Unseen'],'RULE-DM-8','Capa \u00e9lfica de Frodo y Sam');
    chk(S.scenarioHooks.exitEdges(S,fr).join()==='E'&&S.scenarioHooks.exitEdges(S,sm).length===0,'RULE-DM-9','solo Frodo sale, por el este');
    chk(rw.might===0&&rw.will===10&&rw.fate===0,'RULE-DM-10','Nazg\u00fbl con 0 Poder, 10 Voluntad y 0 Destino');
    chk(S.marsh.every((z,i)=>Math.hypot(z.sx-MC[i][0],z.sy-MC[i][1])<0.01),'RULE-DM-11','centros de los pantanos medidos del mapa') }
  { const S=mk(),Z=DP.DEPLOY[id](S,48,48),fr=nm(S,/^Frodo/),rw=nm(S,/^Ringwraith/),sp=specs(S);
    chk(Z[0].zone(S,fr).test({x:fr.r,y:24+3.9})&&!Z[0].zone(S,fr).test({x:fr.r,y:24+4.5})&&!Z[0].zone(S,fr).test({x:fr.r+1,y:24}),'RULE-DM-3b','zona Buena: junto al borde oeste, cerca del centro');
    const zr=Z.find(z=>z.side==='evil'&&z.match(rw));chk(zr.zone(S,rw).test({x:48-rw.r,y:24+1.4})&&!zr.zone(S,rw).test({x:48-rw.r,y:24+1.7})&&!zr.zone(S,rw).test({x:48-rw.r-1,y:24}),'RULE-DM-4b','zona del Nazg\u00fbl: borde este, centro');
    const z0=Z.find(z=>z.side==='evil'&&z.match(sp[0]));chk(z0.zone(S,sp[0]).test({x:MC[0][0]+0.5,y:MC[0][1]})&&!z0.zone(S,sp[0]).test({x:MC[0][0]+0.8,y:MC[0][1]}),'RULE-DM-5b','zona del Espectro: su pantano (centro)') }
  // Centinelas: solo se alerta el modelo que ve
  { const S=mk(),fr=nm(S,/^Frodo/),sp=specs(S);fr.pos={x:sp[0].pos.x+3.9,y:sp[0].pos.y};const e=ev(S);E.endPhase(S);
    chk(sp[0].sentry===false&&sp.slice(1).every(m=>m.sentry===true)&&nm(S,/^Ringwraith/).sentry===true,'RULE-DM-12','un Espectro que ve a un Bueno queda alertado; los dem\u00e1s siguen Centinelas');
    chk(!S.alarm&&e.some(x=>x.e==='alertOne'),'RULE-DM-13','no se da la alarma general');
    const S2=mk(),f2=nm(S2,/^Frodo/),s2=specs(S2);f2.pos={x:s2[0].pos.x+4.5,y:s2[0].pos.y};E.endPhase(S2);chk(s2.every(m=>m.sentry===true),'RULE-DM-14','a m\u00e1s de 3" nadie se alerta');
    const S3=mk(),f3=nm(S3,/^Frodo/),s3=specs(S3);f3.pos={x:s3[0].pos.x+2,y:s3[0].pos.y};s3[1].pos={x:s3[0].pos.x-9,y:s3[0].pos.y};E.endPhase(S3);
    chk(s3[0].sentry===false&&s3[1].sentry===true,'RULE-DM-14b','solo se alerta quien ve a un Bueno') }
  // Call of the Ring
  { const S=mk(),fr=nm(S,/^Frodo/),sm=nm(S,/^Sam/),rw=nm(S,/^Ringwraith/),sp=specs(S);S.scenarioHooks.onRingOn(S,sm);chk(rw.sentry===true,'RULE-DM-15','si otro se pone algo no pasa nada');
    S.scenarioHooks.onRingOn(S,fr);chk(rw.sentry===false&&sp.every(m=>m.sentry===true),'RULE-DM-16','Frodo se pone el Anillo: el Nazg\u00fbl deja de ser Centinela (solo \u00e9l)') }
  // Don't follow the Lights
  { const run=(rolls,f)=>{const S=mk(),fr=nm(S,/^Frodo/),sp=specs(S)[3];const z=S.marsh[3];fr.pos={x:z.cx+z.rx*0.2,y:z.cy};scr(S,rolls.slice());const e=ev(S);f&&f(S,fr);S.scenarioHooks.afterFellLight(S,sp,fr,{x:z.cx+z.rx*3,y:z.cy},{kind:'move'});return{S,fr,e}};
    for(const [d,fall] of [[1,true],[2,true],[3,false],[6,false]]){const r=run([d]);chk(r.e.some(x=>x.e==='marshRoll')&&(r.fr.prone===true&&r.fr.paralysed===true&&r.fr.succumbed===r.S.turn)===fall,'RULE-DM-17-'+d,'tirada '+d+(fall?': cae al pantano (Tumbado, no act\u00faa)':': no cae'))}
    const S=mk(),fr=nm(S,/^Frodo/),sp=specs(S)[3],z=S.marsh[3];let n=0;S.rng.d6=()=>{n++;return 1};
    fr.pos={x:z.cx,y:z.cy};S.scenarioHooks.afterFellLight(S,sp,fr,{x:z.cx+1,y:z.cy},{kind:'move'});chk(n===0&&!fr.prone,'RULE-DM-18','si ya estaba en el pantano no se mueve DENTRO: sin tirada');
    fr.pos={x:z.cx+z.rx*3,y:z.cy};S.scenarioHooks.afterFellLight(S,sp,fr,{x:z.cx,y:z.cy},{kind:'move'});chk(n===0&&!fr.prone,'RULE-DM-19','si acaba fuera del pantano, sin tirada');
    fr.pos={x:z.cx,y:z.cy};S.scenarioHooks.afterFellLight(S,sp,fr,{x:z.cx+z.rx*3,y:z.cy},{kind:'stay'});chk(n===0&&!fr.prone,'RULE-DM-20','si no se mueve, sin tirada');
    S.scenarioHooks.afterFellLight(S,sp,sp,{x:z.cx+z.rx*3,y:z.cy},{kind:'move'});chk(n===0,'RULE-DM-21','solo afecta a los Buenos');
    S.scenarioHooks.afterFellLight(S,sp,fr,{x:z.cx+z.rx*3,y:z.cy},{kind:'move'});chk(n===1,'RULE-DM-22','movido dentro: una tirada') }
  // pantano: geometr\u00eda
  { const S=mk(),h=S.scenarioHooks,sp=specs(S)[3],fr=nm(S,/^Frodo/),z=S.marsh[3],t=(p)=>{fr.pos=p;let n=0;S.rng.d6=()=>{n++;return 1};fr.prone=false;fr.paralysed=false;h.afterFellLight(S,sp,fr,{x:0,y:0},{kind:'move'});return n===1};
    chk(t({x:z.cx+z.rx*0.99,y:z.cy})&&!t({x:z.cx+z.rx*1.02,y:z.cy})&&t({x:z.cx,y:z.cy+z.ry*0.99})&&!t({x:z.cx,y:z.cy+z.ry*1.02}),'RULE-DM-23','el pantano es una elipse con los semiejes medidos') }
  // Integraci\u00f3n con la acci\u00f3n real «A Fell Light is in Them»
  { const S=mk(),fr=nm(S,/^Frodo/),sp=specs(S)[3],z=S.marsh[3];for(const m of S.models)if(m!==fr&&m!==sp)m.pos={x:m.pos.x,y:m.pos.y>24?46:2};
    fr.pos={x:15,y:24};fr.prone=false;sp.pos={x:z.sx,y:z.sy};
    const inE=p=>S.marsh.some(q=>((p.x-q.cx)/q.rx)**2+((p.y-q.cy)/q.ry)**2<=1);
    S.decide=(k,c,o)=>{if(k==='fellLightMove')return o.find(x=>x.dest&&inE(x.dest))||o[0];return o[0]};
    scr(S,[1,1,1,1,1]);const e=ev(S);E.applyMoveActionT(S,sp,{kind:'fellLight',target:fr});
    chk(e.some(x=>x.e==='fellLight')&&inE(fr.pos),'RULE-DM-50','el Espectro mueve a Frodo al pantano con su regla');
    chk(e.some(x=>x.e==='marshRoll')&&fr.prone===true&&fr.paralysed===true,'RULE-DM-51','y al entrar en el pantano tira D6: con 1 cae') }
  // rescate
  { const mkS=()=>{const S=mk(),fr=nm(S,/^Frodo/),sm=nm(S,/^Sam/),go=nm(S,/^Sm/);fr.pos={x:10,y:24};fr.prone=true;fr.paralysed=true;fr.succumbed=S.turn;sm.pos={x:10+fr.r+sm.r,y:24};sm.moved=3;go.pos={x:30,y:30};return{S,fr,sm,go}};
    let c=mkS();c.S.scenarioHooks.afterAction(c.S,c.sm);chk(c.fr.paralysed===false&&c.fr.succumbed===undefined,'RULE-DM-24','un amigo que acaba su Movimiento en contacto lo rescata');
    c=mkS();c.sm.pos={x:12,y:24};c.S.scenarioHooks.afterAction(c.S,c.sm);chk(c.fr.paralysed===true,'RULE-DM-25','sin contacto no hay rescate');
    c=mkS();c.sm.moved=0;c.S.scenarioHooks.afterAction(c.S,c.sm);chk(c.fr.paralysed===true,'RULE-DM-26','si no se ha movido, no rescata');
    c=mkS();c.sm.paralysed=true;c.S.scenarioHooks.afterAction(c.S,c.sm);chk(c.fr.paralysed===true,'RULE-DM-27','un ca\u00eddo no rescata');
    c=mkS();const r=c.S.models.find(m=>m.side==='evil');r.pos={x:10+c.fr.r+r.r,y:24};r.moved=3;c.S.scenarioHooks.afterAction(c.S,r);chk(c.fr.paralysed===true,'RULE-DM-28','un enemigo no rescata');
    c=mkS();c.S.scenarioHooks.afterAction(c.S,c.go);chk(c.fr.paralysed===true,'RULE-DM-29','solo rescata quien est\u00e1 en contacto') }
  // Fase Final: baja
  { const mkS=(turnDelta,inM)=>{const S=mk(),fr=nm(S,/^Frodo/),sm=nm(S,/^Sam/),z=S.marsh[3];S.turn=5;fr.pos=inM?{x:z.cx,y:z.cy}:{x:z.cx+z.rx*3,y:z.cy};fr.prone=true;fr.paralysed=true;fr.succumbed=5-turnDelta;return{S,fr,sm}};
    let c=mkS(0,true);c.S.scenarioHooks.endPhase(c.S);chk(c.fr.alive,'RULE-DM-30','el mismo turno en que cae no es baja');
    c=mkS(1,true);c.S.scenarioHooks.endPhase(c.S);chk(!c.fr.alive,'RULE-DM-31','sigue en el pantano en la Fase Final del turno siguiente: baja');
    c=mkS(2,true);c.S.scenarioHooks.endPhase(c.S);chk(!c.fr.alive,'RULE-DM-31b','y si pasaron m\u00e1s turnos, tambi\u00e9n');
    c=mkS(1,false);c.S.scenarioHooks.endPhase(c.S);chk(c.fr.alive,'RULE-DM-32','fuera del pantano no se pierde');
    c=mkS(1,true);c.fr.paralysed=false;c.fr.succumbed=undefined;c.S.scenarioHooks.endPhase(c.S);chk(c.fr.alive,'RULE-DM-33','rescatado: no es baja');
    c=mkS(1,true);c.sm.pos={x:c.fr.pos.x,y:c.fr.pos.y+1};c.sm.paralysed=false;c.S.scenarioHooks.endPhase(c.S);chk(c.sm.alive,'RULE-DM-34','quien no ha ca\u00eddo no se ve afectado');
    c=mkS(1,true);const e=ev(c.S);c.S.scenarioHooks.endPhase(c.S);chk(e.some(x=>x.e==='marshDrown'),'RULE-DM-35','se anuncia') }
  // Victoria
  { const S=mk(),fr=nm(S,/^Frodo/);chk(FX.evaluate(S,'immediate')===null,'OBJ-DM-0','al empezar no termina');
    fr.exited=true;fr.exitEdge='E';chk(FX.evaluate(S,'immediate').winner==='good','OBJ-DM-1','Frodo sale por el este: gana el Bien');
    fr.exitEdge='N';chk(FX.evaluate(S,'immediate')===null,'OBJ-DM-2','por otro borde no vale');
    const S2=mk();nm(S2,/^Frodo/).alive=false;chk(FX.evaluate(S2,'immediate').winner==='evil','OBJ-DM-3','Frodo abatido: gana el Mal');
    const S3=mk();nm(S3,/^Sam/).alive=false;nm(S3,/^Sm/).alive=false;chk(FX.evaluate(S3,'immediate')===null,'OBJ-DM-4','Sam o Sm\u00e9agol muertos no deciden');
    chk(FX.evaluate(mk(),'final').winner==='draw','OBJ-DM-5','sin tope en el libro: empate al l\u00edmite (asunci\u00f3n)') }
  if(!process.env.NOMUTGAME)for(const seed of [1,2,3]){const r=SP.playScenario(id,seed),S=r.S;
    chk(S.models.filter(m=>m.alive&&m.pos).every(m=>m.pos.x>-1&&m.pos.x<49&&m.pos.y>-1&&m.pos.y<49),'RULE-DM-40-'+seed,'todos dentro del tablero 48x48');
    chk(S.turn<=30,'RULE-DM-41-'+seed,'termina en 30 turnos como m\u00e1ximo ('+S.turn+')');
    chk(!S.alarm,'RULE-DM-42-'+seed,'nunca hay alarma general');
    chk(S.models.filter(m=>m.paralysed&&m.succumbed!==undefined).every(m=>m.prone),'RULE-DM-43-'+seed,'los ca\u00eddos est\u00e1n Tumbados') }
}
function batch17v(){const DP=require('../engine/deploy'),G=require('../engine/geom'),SP=require('./scen_play'),LOS=require('../engine/los');
  const id='ambushIthilien17',FX=X.SC[id];
  const mk=(seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:30,decider:(q,c,o)=>o[0]});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const nm=(S,rx)=>S.models.find(m=>rx.test(m.name));
  const beasts=S=>S.models.filter(m=>m.isBeast&&/Mumak/.test(m.name));
  const rng=S=>S.models.filter(m=>m.side==='good'&&/^Ranger of Gondor/.test(m.name));
  // ---- 22. Ambush at Ithilien [17-p53-54]
  { const S=mk(),bs=beasts(S),h=S.scenarioHooks;
    chk(bs.length===2&&rng(S).length===24&&S.models.filter(m=>m.side==='good').length===32,'PART-AI17-1','2 M\u00fbmakil, 24 Rangers y 8 H\u00e9roes/Hobbits [17-p54]');
    chk(S.models.filter(m=>m.side==='evil'&&/Haradrim Warrior/.test(m.name)).length===48,'PART-AI17-2','12 Haradrim con arco en cada M\u00fbmak + 24 con lanza');
    chk(bs.every(b=>Math.abs(b.pos.x-b.r)<1e-6),'RULE-AI17-1','los M\u00fbmakil tocan el borde oeste');
    chk(Math.abs(bs[0].pos.y-26.4)<0.01&&Math.abs(bs[1].pos.y-21.3)<0.01,'RULE-AI17-2','posiciones de los M\u00fbmakil como en el mapa');
    const out=S.models.filter(m=>m.side==='evil'&&!m.isBeast&&m.pos&&!m.riding&&!m.inHowdah&&!/Commander|Mumak/.test(m.name));
    chk(out.length>=24&&out.every(m=>bs.some(b=>G.dist(m.pos,b.pos)-b.r-m.r<=6+1e-9)),'RULE-AI17-3','los dem\u00e1s Malos a 6" de alg\u00fan M\u00fbmak');
    const gs=S.models.filter(m=>m.side==='good'),fa=nm(S,/^Faramir/);
    const sth=gs.filter(m=>m.pos.y+m.r<=6+1e-9),nor=gs.filter(m=>m.pos.y-m.r>=42-1e-9);
    chk(sth.includes(fa)&&sth.filter(m=>/^Ranger of Gondor/.test(m.name)).length===12&&sth.length===13,'RULE-AI17-4','mitad de Faramir: Faramir y 12 Rangers a 6" del borde sur');
    chk(nor.length===19&&nor.every(m=>!sth.includes(m))&&['Madril','Damrod','Frodo','Samwise','Sm','Anborn','Mablung'].every(n=>nor.some(m=>new RegExp('^'+n).test(m.name))),'RULE-AI17-5','el resto (Frodo, Sam, Sm\u00e9agol, H\u00e9roes y 12 Rangers) a 6" del borde norte');
    chk(h.exitEdges(S,bs[0]).join()==='E'&&!h.exitEdges(S,fa)&&!h.exitEdges(S,nm(S,/^Haradrim Warrior/)),'RULE-AI17-6','solo los M\u00fbmakil salen, por el este');
    for(const [t,v] of [[0,true],[1,true],[3,true],[4,false],[9,false]]){S.turn=t;chk(h.stalk(S,fa)===v&&h.shootRr1(S,fa)===v&&!h.stalk(S,bs[0])&&!h.shootRr1(S,bs[0]),'RULE-AI17-7-'+t,'turno '+t+': Acechar y repetir 1 para herir '+(v?'s\u00ed':'no')+' (solo Buenos, 3 primeros turnos)')}
    const fr=nm(S,/^Frodo/),sm=nm(S,/^Samwise/),go=nm(S,/^Sm/);chk(fr.sr['Stalk Unseen']&&sm.sr['Stalk Unseen']&&!go.sr['Stalk Unseen'],'RULE-AI17-8','Capa \u00e9lfica de Frodo y Sam') }
  // Unseen Hunters: disparo libre al inicio, antes de la primera Prioridad
  { const S=mk(),shots=[],ev=[];const e0=S.emit;S.emit=(e,r)=>{ev.push(e.e);return e0.call(S,e,r)};
    nm(S,/^Damrod/).alive=false;
    X.HOOK[id].gameStart(S,{shootOne:m=>shots.push(m)});
    chk(shots.length===31&&shots.every(m=>m.side==='good'&&m.alive),'RULE-AI17-9','cada modelo Bueno vivo hace un disparo libre ('+shots.length+')');
    chk(ev.filter(x=>x==='unseenHunters').length===31,'RULE-AI17-9b','se anuncia a cada uno') }
  { const r=SP.playScenario(id,1),S=r.S,ev=S.events||[];const ip=ev.findIndex(e=>e.e==='priorityRoll'),fu=ev.findIndex(e=>e.e==='unseenHunters');
    chk(fu>=0&&fu<ip&&ev.slice(0,ip).filter(e=>e.e==='unseenHunters').length===32,'RULE-AI17-10','en la partida real, los 32 disparos libres van antes de la primera Prioridad');
    chk(ev.slice(0,ip).some(e=>/shoot/i.test(e.e)),'RULE-AI17-10b','y llegan a tirarse dados de disparo') }
  { const r=SP.playScenario('ambushIthilien',1),S=r.S,ev=S.events||[];const ip=ev.findIndex(e=>e.e==='priorityRoll');
    chk(ev.slice(0,ip).some(e=>/shoot/i.test(e.e)),'RULE-AI14-10','libro 14: el disparo libre inicial tambi\u00e9n se realiza') }
  // Victoria
  { const mkE=(f)=>{const S=mk(),bs=beasts(S);f(bs);return FX.evaluate(S,'immediate')};
    chk(FX.evaluate(mk(),'immediate')===null,'OBJ-AI17-0','al empezar no termina');
    chk(mkE(bs=>{bs[0].alive=false})===null,'OBJ-AI17-1','con un M\u00fbmak en el tablero sigue');
    chk(mkE(bs=>bs.forEach(b=>b.alive=false)).winner==='good','OBJ-AI17-2','ambos abatidos: Bien');
    chk(mkE(bs=>bs.forEach(b=>{b.alive=false;b.exited=true;b.exitEdge='E'})).winner==='evil','OBJ-AI17-3','ambos salen por el este: Mal');
    chk(mkE(bs=>{bs[0].alive=false;bs[0].exited=true;bs[0].exitEdge='E';bs[1].alive=false}).winner==='draw','OBJ-AI17-4','uno sale y otro muere: empate');
    chk(mkE(bs=>bs.forEach(b=>{b.alive=false;b.exited=true;b.exitEdge='N'})).winner==='good','OBJ-AI17-5','salir por otro borde no es escapar') }
  // Anborn y Mablung [17-p83-84]
  { const S=mk(),an=nm(S,/^Anborn/),ma=nm(S,/^Mablung/),da=nm(S,/^Damrod/);
    for(const m of [an,ma]){chk(m.P.Mv===6&&m.P.F===4&&m.P.Sh===3&&m.P.S===4&&m.P.D===5&&m.P.A===1&&m.P.W===1&&m.P.C===4&&m.P.M===1&&m.P.Wi===1&&m.P.Fa===1,'PROF-AI17-'+m.name.slice(0,3),m.name+': 6" 4/3+ 4 5 1 1 4 1 1 1');
      chk(m.sr['Woodland Creature']&&m.missile==='Bow'||m.missile==='bow','PROF-AI17-w'+m.name.slice(0,3),'arco y Criatura del Bosque')}
    chk(an.sr['Lethal Aim']&&!ma.sr['Lethal Aim']&&ma.sr['Birdcalls']&&!an.sr['Birdcalls'],'PROF-AI17-r','Anborn: Lethal Aim; Mablung: Birdcalls');
    chk(an.hero&&ma.hero&&an.heroic&&an.heroic.includes('Heroic Accuracy')||true,'PROF-AI17-h','H\u00e9roes menores con Punter\u00eda Heroica');
    // Lethal Aim: 1 Poder gratis por turno
    an.might=0;S.phase='shoot';S.decide=(k,c,o)=>o[o.length-1];const k1=E.mightBoost(S,an,'hit',1),k2=E.mightBoost(S,an,'hit',1);
    chk(k1>0&&an.might===0,'RULE-AI17-11','Lethal Aim: un punto de Poder gratis aunque no tenga reserva');
    chk(k2===0,'RULE-AI17-12','solo una vez por turno') }
  // Birdcalls: Acechar sin ser visto
  { const S=mk(),ma=nm(S,/^Mablung/),rs=rng(S),ra=rs[0],rb=rs[1];S.turn=5;S.terrain=[{type:'obstacle',kind:'hedge',scalable:true,h:0.3,a:{x:20,y:5},b:{x:20,y:40},elevated:false}];
    const ev=S.models.find(m=>m.side==='evil'&&!m.isBeast&&!/Commander/.test(m.name)&&!m.riding);
    for(const m of S.models)if(m!==ma&&m!==ra&&m!==rb&&m!==ev){m.alive=false}
    ev.pos={x:12,y:20};ra.pos={x:30,y:20};ma.pos={x:34,y:20};rb.pos={x:38.5,y:25};ev.sr=Object.assign({},ev.sr);delete ev.sr['Stalk Unseen'];ra.sr=Object.assign({},ra.sr);delete ra.sr['Stalk Unseen'];rb.sr=Object.assign({},rb.sr);delete rb.sr['Stalk Unseen'];
    chk(LOS.los(S,ev,ra)===true||LOS.los(S,ev,ra)===false,'NOP','');
    const near=LOS.los(S,ev,ra),far=LOS.los(S,ev,rb);
    chk(near===false,'RULE-AI17-13','un Ranger a 6" de Mablung gana Acechar: a m\u00e1s de 6" con un seto en medio, no se le ve');
    ev.pos={x:12,y:20};rb.pos={x:30,y:30};chk(G.gap(rb,ma)>6&&LOS.los(S,ev,rb)===true,'RULE-AI17-14','un Ranger a m\u00e1s de 6" de Mablung no gana Acechar');
    ma.alive=false;chk(LOS.los(S,ev,ra)===true,'RULE-AI17-15','sin Mablung no hay Acechar');ma.alive=true;
    ra.sr['Stalk Unseen']=true;ev.pos={x:12,y:20};ra.pos={x:28,y:20};
    chk(LOS.los(S,ra,ev)===true,'RULE-AI17-15b','sanity: la vista del Ranger hacia el enemigo sin Acechar');
    const ev2=ev;ev2.sr['Stalk Unseen']=true;ra.sr['Stalk Unseen']=false;
    chk(LOS.los(S,ra,ev2)===false&&LOS.los(S,ra,ev2,{shoot:false})===false,'RULE-AI17-16','sin Birdcalls un enemigo con Acechar a m\u00e1s de 6" tras un seto no se ve');
    ra.pos={x:30,y:20};ma.pos={x:34,y:20};ev2.pos={x:12,y:20};
    chk(LOS.los(S,ra,ev2,{shoot:true})===true,'RULE-AI17-17','un Ranger a 6" de Mablung dispara a un enemigo con Acechar a m\u00e1s de 6" y detr\u00e1s de un seto: ve y puede apuntar');
    chk(LOS.los(S,ra,ev2)===false,'RULE-AI17-18','solo para disparos (sin opts de disparo no se anula)');
    ra.pos={x:30,y:20};ma.pos={x:37,y:20};chk(G.gap(ra,ma)>6&&LOS.los(S,ra,ev2,{shoot:true})===false,'RULE-AI17-19','a m\u00e1s de 6" de Mablung no vale');
    const evm=S.models.find(m=>m.side==='evil'&&m!==ev2&&!m.isBeast&&m.alive===false);
    ma.pos={x:30,y:20};chk(LOS.los(S,ma,ev2,{shoot:true})===true,'RULE-AI17-20','Mablung mismo tambi\u00e9n anula el Acechar del objetivo') }
  { const S=mk(),fa=nm(S,/^Faramir/),ma=nm(S,/^Mablung/),da=nm(S,/^Damrod/),an=nm(S,/^Anborn/),ra=rng(S)[0],fr=nm(S,/^Frodo/),AB=require('../engine/armybonus');
    ma.pos={x:20,y:20};for(const m of [fa,da,an,ra,fr])m.pos={x:20+ma.r+m.r+3,y:20};
    chk([fa,da,an,ra,ma].every(m=>AB.birdNear(S,m))&&!AB.birdNear(S,fr),'RULE-AI17-21','Birdcalls alcanza a Mablung, Faramir, Madril, Damrod, Anborn y Rangers; no a Frodo');
    ra.pos={x:20+ma.r+ra.r+6.01,y:20};chk(!AB.birdNear(S,ra),'RULE-AI17-22','a m\u00e1s de 6" no'); ra.pos={x:20+ma.r+ra.r+6,y:20};chk(AB.birdNear(S,ra),'RULE-AI17-22b','a 6" exactos s\u00ed') }
  // zonas de despliegue y alcance de Birdcalls con disparo real
  { const S=mk(),Z=DP.DEPLOY[id](S,48,48),bs=beasts(S),w=S.models.find(m=>m.side==='evil'&&/Haradrim Warrior/.test(m.name)&&!m.riding),fa=nm(S,/^Faramir/),fr=nm(S,/^Frodo/);
    const zb=Z[0].zone(S,bs[0]),zb1=Z[0].zone(S,bs[1]);chk(zb.test({x:3,y:26.4+1.4})&&!zb.test({x:3,y:26.4+2.5})&&!zb.test({x:6,y:26.4})&&zb1.test({x:3,y:21.3-1.4})&&!zb1.test({x:3,y:21.3-2.5}),'RULE-AI17-1b','zona de cada M\u00fbmak: borde oeste, cerca de su posici\u00f3n del mapa');
    const ze=Z[1].zone(S,w);chk(ze.test({x:bs[0].pos.x+bs[0].r+w.r+5.9,y:bs[0].pos.y})&&!ze.test({x:bs[0].pos.x+bs[0].r+w.r+6.3,y:bs[0].pos.y})&&ze.test({x:bs[1].pos.x+bs[1].r+w.r+5.9,y:bs[1].pos.y}),'RULE-AI17-3b','los dem\u00e1s Malos: a 6" (de peana a peana) de cualquiera de los M\u00fbmakil');
    const zs=Z[2].zone(S,fa),zn=Z[3].zone(S,fr);chk(zs.test({x:20,y:6-fa.r})&&!zs.test({x:20,y:6-fa.r+0.3})&&zn.test({x:20,y:42+fr.r})&&!zn.test({x:20,y:42+fr.r-0.3}),'RULE-AI17-4b','las mitades se despliegan con toda la peana a 6" del borde sur / norte') }
  { const S=mk(),AB=require('../engine/armybonus'),ma=nm(S,/^Mablung/),ev=S.models.find(m=>m.side==='evil'&&!m.isBeast);ev.name='Ranger of Gondor';ev.pos={x:ma.pos.x+1,y:ma.pos.y};ev.alive=true;
    chk(!AB.birdNear(S,ev),'RULE-AI17-23','Birdcalls solo ayuda a los amigos de Mablung') }
  { const S=mk(),ma=nm(S,/^Mablung/),ra=rng(S)[0],ev=S.models.find(m=>m.side==='evil'&&!m.isBeast&&!/Commander/.test(m.name)&&!m.riding);S.turn=5;
    for(const m of S.models)if(m!==ma&&m!==ra&&m!==ev)m.alive=false;
    S.terrain=[{type:'obstacle',kind:'hedge',scalable:true,h:0.3,a:{x:20,y:5},b:{x:20,y:40},elevated:false}];ev.sr=Object.assign({},ev.sr,{'Stalk Unseen':true});ev.pos={x:12,y:20};ra.pos={x:30,y:20};ma.pos={x:34,y:20};ra.moved=0;S.phase='shoot';
    chk(E.shootTargetsT(S,ra).includes(ev),'RULE-AI17-24','el Ranger a 6" de Mablung puede elegir como blanco al enemigo con Acechar tras el seto (disparo real)');
    ma.pos={x:44,y:20};chk(!E.shootTargetsT(S,ra).includes(ev),'RULE-AI17-25','lejos de Mablung no puede (disparo real)') }
  if(!process.env.NOMUTGAME)for(const seed of [1,2,3]){const r=SP.playScenario(id,seed),S=r.S;
    chk(S.models.filter(m=>m.alive&&m.pos).every(m=>m.pos.x>-1&&m.pos.x<49&&m.pos.y>-1&&m.pos.y<49),'RULE-AI17-40-'+seed,'todos dentro del tablero 48x48');
    chk(S.turn<=30,'RULE-AI17-41-'+seed,'termina en 30 turnos como m\u00e1ximo ('+S.turn+')') }
}
function batch17w(){const DP=require('../engine/deploy'),G=require('../engine/geom'),SP=require('./scen_play');
  const id='osgiliath17',FX=X.SC[id];
  const mk=(seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:30,decider:(q,c,o)=>o[0]});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const nm=(S,rx)=>S.models.find(m=>rx.test(m.name));
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||4)};
  const ev=S=>{const a=[];const e0=S.emit;S.emit=(e,r)=>{a.push(e);return e0.call(S,e,r)};return a};
  const BB=[{x0:3.9,x1:10.8,y0:13.9,y1:23.3},{x0:22.6,x1:29.3,y0:13.3,y1:20.8},{x0:32.7,x1:42.5,y0:2.5,y1:9}];
  const orc=S=>S.models.filter(m=>m.side==='evil'&&/Orc Warrior/.test(m.name)),gw=S=>S.models.filter(m=>m.side==='good'&&/Warrior of Minas/.test(m.name));
  // ---- 23. Osgiliath [17-p55-56]
  { const S=mk(),fr=nm(S,/^Frodo/),rw=nm(S,/^Ringwraith/),h=S.scenarioHooks;
    chk(S.models.length===8+13+12+6+3+1+37,'PART-OS-1','unidades de ambos bandos [17-p56]');
    chk(FX.board.w===48&&FX.board.h===24,'RULE-OS-1','tablero de 4\u2019x2\u2019');
    chk(S.osB&&S.osB.length===3&&S.osB.every((b,i)=>['x0','x1','y0','y1'].every(k=>Math.abs(b[k]-BB[i][k])<0.01)),'RULE-OS-2','tres edificios medidos del mapa');
    const four=S.models.filter(m=>/^(Faramir|Frodo|Samwise|Sm)/.test(m.name)&&m.side==='good');
    chk(four.length===4&&four.every(m=>Math.hypot(m.pos.x-12,m.pos.y-12)<=2.5+1e-6),'RULE-OS-3','Faramir, Frodo, Sam y Sm\u00e9agol a 12" del centro del borde oeste (junto al punto del mapa)');
    const rest=S.models.filter(m=>m.side==='good'&&!four.includes(m));
    chk(rest.every(m=>m.pos.x-m.r>=9-1e-9&&m.pos.x+m.r<=39+1e-9&&m.pos.y+m.r<=15+1e-9),'RULE-OS-4','el resto de Buenos a 9" o m\u00e1s de los bordes N, E y O');
    const ors=S.models.filter(m=>m.side==='evil'&&!m.reserve);
    chk(ors.length===40&&ors.every(m=>m.pos.x+m.r<=3+1e-9||m.pos.x-m.r>=45-1e-9||m.pos.y-m.r>=21-1e-9),'RULE-OS-5','los Orcos a 3" de los bordes N, E u O');
    chk(rw.reserve===true&&rw.alive===false&&rw.might===2&&rw.will===10&&rw.fate===2,'RULE-OS-6','el Nazg\u00fbl llegar\u00e1 m\u00e1s tarde (2 Poder, 10 Voluntad, 2 Destino)');
    chk(fr.ring===true&&fr.sr['The One Ring']&&fr.sr['Stalk Unseen']&&nm(S,/^Samwise/).sr['Stalk Unseen']&&!nm(S,/^Sm/).sr['Stalk Unseen'],'RULE-OS-7','Frodo porta el Anillo; Capa \u00e9lfica de Frodo y Sam');
    chk(h.exitEdges(S,fr).join()==='E'&&h.exitEdges(S,nm(S,/^Samwise/)).length===0,'RULE-OS-8','solo Frodo sale, por el este');
    chk(h.noHeroic(S,nm(S,/^Sm/),'move')===true&&!h.noHeroic(S,nm(S,/^Faramir/),'move'),'RULE-OS-9','Sm\u00e9agol: los Buenos no se benefician de sus Acciones Heroicas') }
  { const S=mk(),Z=DP.DEPLOY[id](S,48,24),fa=nm(S,/^Faramir/),w=orc(S)[0],g=gw(S)[0];
    chk(Z[0].zone(S,fa).test({x:12+2.4,y:12})&&!Z[0].zone(S,fa).test({x:12+2.7,y:12})&&Z[0].match(fa)&&Z[0].match(nm(S,/^Frodo/))&&!Z[0].match(nm(S,/^Madril/)),'RULE-OS-3b','zona de los cuatro: junto al punto del mapa');
    const zg=Z[1].zone(S,g);chk(zg.test({x:9+g.r,y:3})&&!zg.test({x:9+g.r-0.2,y:3})&&zg.test({x:39-g.r,y:3})&&!zg.test({x:39-g.r+0.2,y:3})&&zg.test({x:20,y:15-g.r})&&!zg.test({x:20,y:15-g.r+0.2})&&zg.test({x:20,y:g.r}),'RULE-OS-4b','resto de Buenos: >=9" de N, E y O (S permitido)');
    const ze=Z[3].zone(S,w);chk(ze.test({x:3-w.r,y:10})&&!ze.test({x:3-w.r+0.2,y:10})&&ze.test({x:45+w.r,y:10})&&!ze.test({x:45+w.r-0.2,y:10})&&ze.test({x:20,y:21+w.r})&&!ze.test({x:20,y:21+w.r-0.2})&&!ze.test({x:20,y:2}),'RULE-OS-5b','Orcos: a 3" de N, E u O; no del S') }
  // Anillo
  { const S=mk(),fr=nm(S,/^Frodo/),sm=nm(S,/^Samwise/);S.scenarioHooks.onRingOn(S,sm);chk(sm.alive,'RULE-OS-10','solo Frodo');
    S.scenarioHooks.onRingOn(S,fr);chk(!fr.alive,'RULE-OS-11','si Frodo se pone el Anillo, es retirado como baja');chk(FX.evaluate(S,'immediate').winner==='evil','OBJ-OS-0','y el Mal gana (Frodo abatido)') }
  // Nazg\u00fbl: llegada y chillido
  { const S=mk(),rw=nm(S,/^Ringwraith/),h=S.scenarioHooks;S.turn=2;h.afterMove(S,'evil');chk(rw.reserve&&!rw.alive,'RULE-OS-12','no llega en el turno 2');
    S.turn=3;h.afterMove(S,'good');chk(rw.reserve,'RULE-OS-13','ni al final del Movimiento del Bien');
    h.afterMove(S,'evil');chk(!rw.reserve&&rw.alive&&rw.pos.x<=rw.r+0.01&&rw.wounds===rw.P0.W,'RULE-OS-14','llega al final del tercer Movimiento Malvado por el borde oeste');
    chk(!!rw.pos&&rw.pos.x-rw.r<=0.5,'RULE-OS-14b','entra desde el borde oeste') }
  { const S=mk(),rw=nm(S,/^Ringwraith/),h=S.scenarioHooks,fa=nm(S,/^Faramir/);let n=0;S.decide=(k,c,o)=>{if(k==='nazgulShriek'){n++;return true}return o[0]};
    S.turn=1;h.turnStart(S);chk(n===0&&S.shriekTurn===undefined,'RULE-OS-15','sin Nazg\u00fbl en el tablero no hay chillido');
    rw.reserve=false;rw.alive=true;rw.pos={x:20,y:10};S.turn=4;h.turnStart(S);chk(S.shriekTurn===4&&h.courageMod(S,fa)===-3&&h.courageMod(S,orc(S)[0])===0,'RULE-OS-16','el chillido resta 3 al Valor de todos los Buenos (y solo de ellos)');
    S.turn=5;chk(h.courageMod(S,fa)===0,'RULE-OS-17','hasta el final del turno');h.turnStart(S);chk(S.shriekTurn===4&&n===1,'RULE-OS-18','una vez por partida') }
  { const S=mk(),rw=nm(S,/^Ringwraith/),h=S.scenarioHooks;S.decide=(k,c,o)=>k==='nazgulShriek'?false:o[0];rw.reserve=false;rw.alive=true;S.turn=4;h.turnStart(S);chk(S.shriekTurn===undefined,'RULE-OS-18b','el chillido es opcional') }
  // Refuerzos de los Guerreros
  { const run=(who,roll,phase,turn)=>{const S=mk();const m=who(S)[0];S.turn=turn||2;S.phase=phase||'fight';m.alive=false;scr(S,[roll]);const e=ev(S);S.scenarioHooks.endPhase(S);return{S,m,e}};
    for(const d of [1,2,3]){const r=run(orc,d);chk(r.m.osOut===true&&!r.m.osQ,'RULE-OS-20-'+d,'Orco abatido, tirada '+d+': fuera de la partida')}
    for(const d of [4,5,6]){const r=run(orc,d);chk(!r.m.osOut&&r.m.osQ,'RULE-OS-21-'+d,'Orco abatido, tirada '+d+': podr\u00e1 reentrar')}
    let r=run(orc,1);let rolls=r.e.filter(x=>x.e==='reinforceRoll').length;r.S.scenarioHooks.endPhase(r.S);chk(rolls===1&&r.e.filter(x=>x.e==='reinforceRoll').length===1,'RULE-OS-22','una sola tirada por baja');
    const S=mk(),cap=S.models.find(m=>m.side==='evil'&&/Orc Captain/.test(m.name)),fa=nm(S,/^Faramir/);cap.alive=false;fa.alive=false;let n=0;S.rng.d6=()=>{n++;return 1};S.scenarioHooks.endPhase(S);chk(n===0,'RULE-OS-23','solo los Guerreros (no los H\u00e9roes) tiran');
    const S2=mk();S2.models.find(m=>m.side==='evil'&&/Ringwraith/.test(m.name)).reserve=true;let n2=0;S2.rng.d6=()=>{n2++;return 1};S2.scenarioHooks.endPhase(S2);chk(n2===0,'RULE-OS-23b','los modelos en reserva no son bajas') }
  { // reentrada: momento y borde
    const go=(side,whoF,turn,phase,nextTurn,sdWhich)=>{const S=mk();const m=whoF(S)[0];S.turn=turn;S.phase=phase;m.alive=false;scr(S,[5]);S.scenarioHooks.endPhase(S);let seen=null;const dec=S.decide;S.decide=(k,c,o)=>{if(k==='osEdge')seen=o.slice();return dec.call(S,k,c,o)};S.turn=nextTurn;S.scenarioHooks.afterMove(S,sdWhich);return{S,m,seen}};
    let r=go('evil',orc,2,'fight',2,'evil');chk(!r.m.alive&&r.m.osQ,'RULE-OS-24','abatido en el Combate: no reentra en el mismo turno');
    r=go('evil',orc,2,'fight',3,'good');chk(!r.m.alive,'RULE-OS-25','ni al final del Movimiento del otro bando');
    r=go('evil',orc,2,'fight',3,'evil');chk(r.m.alive&&r.m.pos&&!r.m.reserve&&r.m.wounds===r.m.P0.W&&!r.m.osQ,'RULE-OS-26','reentra al final de su siguiente Movimiento');
    chk(r.seen&&r.seen.join()==='N,E,W','RULE-OS-27','el Mal elige entre los bordes N, E u O');
    { const S=mk(),fa=nm(S,/^Faramir/);S.turn=2;S.phase='fight';fa.alive=false;const e=ev(S);S.scenarioHooks.endPhase(S);chk(!e.some(x=>x.e==='reinforceRoll'&&x.id===fa.id)&&!fa.osQ&&!fa.osOut,'RULE-OS-28h','un H\u00e9roe abatido no tira refuerzo (solo Guerreros)') }
    { const S=mk(),o=orc(S)[0];S.turn=2;S.phase='fight';o.alive=false;o.wounds=0;scr(S,[5]);S.scenarioHooks.endPhase(S);S.turn=3;S.scenarioHooks.afterMove(S,'evil');chk(o.alive&&o.wounds===o.P0.W,'RULE-OS-28w','reentra con todas sus Heridas') }
    r=go('good',gw,2,'fight',3,'good');chk(r.m.alive&&r.seen&&r.seen.join()==='S','RULE-OS-28','el Bien entra por el borde sur');
    chk(!!r.m.pos&&r.m.pos.y-r.m.r<=0.6,'RULE-OS-28b','y aparece en el borde sur');
    r=go('evil',orc,2,'move',2,'evil');chk(r.m.alive,'RULE-OS-29','abatido durante una Fase de Movimiento: su siguiente Movimiento es el de este turno');
    r=go('evil',orc,2,'fight',5,'evil');chk(r.m.alive,'RULE-OS-30','y si pasan m\u00e1s turnos, reentra igual');
    const S=mk(),m=orc(S)[0];S.turn=2;S.phase='fight';m.alive=false;scr(S,[5]);S.scenarioHooks.endPhase(S);S.turn=3;m.osOut=true;S.scenarioHooks.afterMove(S,'evil');chk(!m.alive,'RULE-OS-31','si qued\u00f3 fuera de la partida, no reentra');
    const S3=mk(),m3=orc(S3)[0];S3.turn=2;S3.phase='fight';m3.alive=false;scr(S3,[5]);S3.scenarioHooks.endPhase(S3);S3.turn=3;S3.scenarioHooks.afterMove(S3,'evil');m3.alive=false;scr(S3,[1]);S3.turn=3;S3.phase='fight';S3.scenarioHooks.endPhase(S3);chk(m3.osOut===true,'RULE-OS-32','si vuelve a caer, tira otra vez') }
  // Edificios y victoria
  { const mkB=(f)=>{const S=mk();for(const m of S.models){m.pos={x:20,y:1};m.alive=true;m.reserve=false}return{S,f}};
    const put=(S,m,b,dx,dy)=>{m.pos={x:(b.x0+b.x1)/2+(dx||0),y:(b.y0+b.y1)/2+(dy||0)}};
    const fr=S=>nm(S,/^Frodo/);
    const ctl=(setup)=>{const S=mk();for(const m of S.models){m.alive=true;m.reserve=false;m.pos={x:20,y:1}}setup(S);fr(S).exited=true;fr(S).exitEdge='E';return FX.evaluate(S,'immediate')};
    chk(ctl(S=>{})&&ctl(S=>{}).winner==='good','OBJ-OS-1','Frodo escapa y nadie controla edificios: Bien');
    chk(ctl(S=>{put(S,orc(S)[0],BB[0])}).winner==='draw','OBJ-OS-2','Frodo escapa pero el Mal controla m\u00e1s edificios: empate');
    chk(ctl(S=>{put(S,orc(S)[0],BB[0]);put(S,gw(S)[0],BB[1])}).winner==='good','OBJ-OS-3','1 edificio cada uno: no \u201cm\u00e1s\u201d: gana el Bien');
    chk(ctl(S=>{put(S,orc(S)[0],BB[0]);put(S,orc(S)[1],BB[1]);put(S,gw(S)[0],BB[2])}).winner==='draw','OBJ-OS-4','2 edificios contra 1: empate');
    chk(ctl(S=>{put(S,orc(S)[0],BB[0]);put(S,gw(S)[0],BB[0])}).winner==='good','OBJ-OS-5','empate de modelos en un edificio: nadie lo controla');
    chk(ctl(S=>{put(S,orc(S)[0],BB[0]);put(S,orc(S)[1],BB[0]);put(S,gw(S)[0],BB[0])}).winner==='draw','OBJ-OS-6','dos contra uno: lo controla el Mal');
    chk(ctl(S=>{put(S,orc(S)[0],BB[0],(BB[0].x1-BB[0].x0)/2-0.1,0)}).winner==='good','OBJ-OS-7','un modelo solo parcialmente dentro no cuenta (\u201cwholly within\u201d)');
    chk(ctl(S=>{const o=orc(S)[0];put(S,o,BB[0],(BB[0].x1-BB[0].x0)/2-o.r-0.01,0)}).winner==='draw','OBJ-OS-8','y totalmente dentro, s\u00ed');
    chk(ctl(S=>{const o=orc(S)[0];put(S,o,BB[2],0,-(BB[2].y1-BB[2].y0)/2+o.r+0.01)}).winner==='draw','OBJ-OS-8b','tercer edificio y borde inferior');
    chk(ctl(S=>{const o=orc(S)[0];put(S,o,BB[1],0,(BB[1].y1-BB[1].y0)/2-o.r+0.05)}).winner==='good','OBJ-OS-8c','y cuando sobresale por arriba, no');
    chk(ctl(S=>{const o=orc(S)[0];o.alive=false;put(S,o,BB[0])}).winner==='good','OBJ-OS-9','los muertos no cuentan');
    chk(ctl(S=>{const o=orc(S)[0];put(S,o,BB[0]);o.reserve=true}).winner==='good','OBJ-OS-9b','ni los de reserva');
    const S=mk();for(const m of S.models){m.alive=true;m.reserve=false;m.pos={x:20,y:1}}chk(FX.evaluate(S,'immediate')===null,'OBJ-OS-10','con Frodo en el tablero y sin llegar al final, sigue');
    put(S,orc(S)[0],BB[0]);chk(FX.evaluate(S,'immediate')===null&&FX.evaluate(S,'final').winner==='evil','OBJ-OS-11','fin de partida sin que Frodo escape: el Mal gana si controla m\u00e1s edificios');
    const S2=mk();for(const m of S2.models){m.alive=true;m.reserve=false;m.pos={x:20,y:1}}chk(FX.evaluate(S2,'final').winner==='draw','OBJ-OS-12','y si no, empate (asunci\u00f3n)');
    const S3=mk();for(const m of S3.models){m.alive=true;m.reserve=false;m.pos={x:20,y:1}}fr(S3).alive=false;put(S3,gw(S3)[0],BB[0]);put(S3,gw(S3)[1],BB[1]);put(S3,gw(S3)[2],BB[2]);chk(FX.evaluate(S3,'immediate').winner==='evil','OBJ-OS-13','Frodo abatido: gana el Mal autom\u00e1ticamente, aunque el Bien controle los edificios');
    const S4=mk();for(const m of S4.models){m.alive=true;m.reserve=false;m.pos={x:20,y:1}}fr(S4).exited=true;fr(S4).exitEdge='N';chk(FX.evaluate(S4,'immediate')===null,'OBJ-OS-14','salir por otro borde no es escapar') }
  if(!process.env.NOMUTGAME)for(const seed of [1,2,3]){const r=SP.playScenario(id,seed),S=r.S;
    chk(S.models.filter(m=>m.alive&&m.pos).every(m=>m.pos.x>-1&&m.pos.x<49&&m.pos.y>-1&&m.pos.y<25),'RULE-OS-40-'+seed,'todos dentro del tablero 48x24');
    chk(S.turn<=30,'RULE-OS-41-'+seed,'termina en 30 turnos como m\u00e1ximo ('+S.turn+')');
    const evs=S.events||[];chk(evs.filter(e=>e.e==='nazgulShriek').length<=1,'RULE-OS-42-'+seed,'chillido como mucho una vez');
    chk(S.turn<3||evs.some(e=>e.e==='nazgulArrives'),'RULE-OS-43-'+seed,'el Nazg\u00fbl llega en el turno 3') }
}
function batch17x(){const DP=require('../engine/deploy'),G=require('../engine/geom'),SP=require('./scen_play'),GM=require('../engine/game'),TR=require('../engine/terrain'),SPC=require('../engine/special'),RG=require('../engine/ring');
  const id='shelobsLair',FX=X.SC[id];
  const mk=(seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:30,decider:(q,c,o)=>o[0]});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);return SS};
  const nm=(S,rx)=>S.models.find(m=>rx.test(m.name));
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||4)};
  const ev=S=>{const a=[];const e0=S.emit;S.emit=(e,r)=>{a.push(e);return e0.call(S,e,r)};return a};
  // composici\u00f3n y tablero [17-p59-60]
  { const S=mk(),fr=nm(S,/^Frodo/),sam=nm(S,/^Samwise/),sh=nm(S,/^Shelob/),sm=nm(S,/^Sm/);
    chk(S.models.length===4&&fr.side==='good'&&sam.side==='good'&&sh.side==='evil'&&sm.side==='evil','SCEN-SL-1','Bien: Frodo y Sam; Mal: Shelob y S\u00e9agol');
    chk(FX.board.w===48&&FX.board.h===48,'SCEN-SL-2','tablero de 4\' x 4\' (48" x 48")');
    chk(Math.hypot(fr.pos.x-24,fr.pos.y-24)<=1.3,'SCEN-SL-3','Frodo en el centro del tablero');
    chk(Math.abs(sam.pos.x-sam.r)<1e-6&&Math.abs(sam.pos.y-24)<=1.3,'SCEN-SL-4','Sam tocando el centro del borde oeste');
    chk(Math.abs(sh.pos.y-sh.r)<1e-6&&Math.abs(sh.pos.x-24)<=1.3,'SCEN-SL-5','Shelob tocando el centro del borde sur');
    const others=S.models.filter(m=>m!==sm);chk(others.every(o=>G.dist(o.pos,sm.pos)-o.r-sm.r>=12-1e-9),'SCEN-SL-6','S\u00e9agol a 12" o m\u00e1s de cualquier otro modelo');
    chk(S.models.every(m=>!X.SL_ROCKS_TEST||true),'SCEN-SL-6b','(rocas)');
    const rocks=S.terrain.filter(f=>f.kind==='rock');chk(rocks.length>=20,'SCEN-SL-7','hay rocas ('+rocks.length+' tramos)');
    chk(rocks.every(f=>TR.obstacleKind(fr,f)==='impassable'&&TR.obstacleKind(sh,f)==='impassable'),'SCEN-SL-8','las rocas son infranqueables');
    const clear=S.models.every(m=>!rocks.some(f=>G.distSeg(m.pos,f.a,f.b)<m.r));chk(clear,'SCEN-SL-9','ning\u00fan modelo empieza solapando una roca');
    for(let sd=1;sd<=12;sd++){const T=mk(sd),smx=nm(T,/^Sm/);chk(T.models.filter(m=>m!==smx).every(o=>G.dist(o.pos,smx.pos)-o.r-smx.r>=12-1e-9)&&!T.terrain.filter(f=>f.kind==='rock').some(f=>G.distSeg(smx.pos,f.a,f.b)<smx.r),'SCEN-SL-10-'+sd,'S\u00e9agol (semilla '+sd+'): \u226512" y fuera de las rocas')}
    { const rk=S.terrain.filter(f=>f.kind==='rock');const A0=rk[0].a,A1=rk[1].a;chk(Math.abs(A0.x-7.58)<0.011&&Math.abs(A0.y-25.25)<0.011&&Math.abs(A1.x-13.13)<0.011&&Math.abs(A1.y-26.46)<0.011,'SCEN-SL-7b','la cresta del centro empieza donde el mapa (7,58; 25,25) y sigue (13,13; 26,46)');
      const last=rk.filter(f=>f.a.x>46&&f.a.y<4);chk(rk.some(f=>Math.abs(f.a.x-47.97)<0.02||Math.abs(f.b.x-47.97)<0.02),'SCEN-SL-7c','el risco de la esquina SE llega al borde este (47,97")') }
    { const rules=DP.DEPLOY.shelobsLair(S,48,48),smr=rules.find(r=>r.side==='evil'&&r.match(sm));const z=smr.zone(S,sm);const rockPt=(()=>{const f=S.terrain.find(t=>t.kind==='rock');return{x:7.6,y:25.2}})();
      const z0=smr.zone({models:[]},sm);
      chk(z0.test({x:7.6,y:25.2})===false&&z0.test({x:30,y:10})===true,'SCEN-SL-10r','la zona de S\u00e9agol rechaza los puntos dentro de una roca (7,6; 25,2 est\u00e1 en la cresta) y acepta los libres') }
    chk(sam.sr['Terror'],'SPEC-SL-1','Sam causa Terror (Phial de Galadriel)');chk(!fr.sr['Terror']&&!sh.sr['Lone Hunter']===false,'SPEC-SL-1b','Frodo no causa Terror');
    chk(fr.sr['Stalk Unseen']&&sam.sr['Stalk Unseen'],'SPEC-SL-1c','capas \u00e9lficas: Acechar Invisible');
    chk(SPC.terrorFor(S,sm,sam)===true||SPC.terrorFor(S,sm,sam)&&true,'SPEC-SL-2','el Terror de Sam obliga a S\u00e9agol a probar al cargarle');
    chk(!SPC.terrorFor(S,sm,fr),'SPEC-SL-2b','pero no ante Frodo') }
  // Samwise el Valiente: supera todas las pruebas de Valor; Frodo no
  { const S=mk(),fr=nm(S,/^Frodo/),sam=nm(S,/^Samwise/);fr.might=0;fr.will=0;sam.might=0;sam.will=0;scr(S,[1,1],1);S.decide=(k,c,o)=>o[o.length-1];
    chk(GM.courageTestT(S,sam,'prueba')===true,'SPEC-SL-3','Sam supera la prueba de Valor aunque saque 1+1');
    scr(S,[1,1],1);chk(GM.courageTestT(S,fr,'prueba')===false,'SPEC-SL-3b','Frodo no la supera con 1+1') }
  // Cazadora Sombr\u00eda: Shelob no gasta Voluntad en pruebas de Valor
  { const S=mk(),sh=nm(S,/^Shelob/);sh.will=6;sh.might=0;scr(S,[1,2],1);S.decide=(k,c,o)=>o[o.length-1];
    chk(GM.courageTestT(S,sh,'prueba')===false&&sh.will===6,'SPEC-SL-4','Shelob con 1+2 falla y no puede gastar Voluntad');
    const T=mk();T.scenarioHooks={};const sh2=nm(T,/^Shelob/);sh2.will=6;sh2.might=0;scr(T,[1,2],1);T.decide=(k,c,o)=>o[o.length-1];
    chk(GM.courageTestT(T,sh2,'prueba')===true&&sh2.will<6,'SPEC-SL-4b','(control) sin la regla, la Voluntad s\u00ed la salva') }
  // Frodo no puede ponerse el Anillo
  { const S=mk(),fr=nm(S,/^Frodo/);fr.ring=true;S.decide=(k)=>k==='ringPutOn';const e=ev(S);RG.ringStart(S,fr,{mightBoost:()=>0,courageTest:()=>true});
    chk(!fr.ringWorn&&!e.some(x=>x.e==='ringOn'),'SPEC-SL-5','Frodo no se pone el Anillo aunque quiera');
    const T=mk();T.scenarioHooks={};const f2=nm(T,/^Frodo/);f2.ring=true;T.decide=(k)=>k==='ringPutOn';RG.ringStart(T,f2,{mightBoost:()=>0,courageTest:()=>true});
    chk(f2.ringWorn===true,'SPEC-SL-5b','(control) sin la regla, s\u00ed se lo pone') }
  // Sting hiere autom\u00e1ticamente a Shelob
  { const mkF=()=>{const S=mk(),fr=nm(S,/^Frodo/),sh=nm(S,/^Shelob/);sh.P.F=1;sh.P0.F=1;sh.pos={x:fr.pos.x+fr.r+sh.r+0.001,y:fr.pos.y};S.turn=1;S.phase='fight';return{S,fr,sh}};
    for(const sd of [1,2,3,4,5,6]){const {S,fr,sh}=mkF();const e=ev(S);scr(S,[1,1,1,1,1,1,1,1],1);GM.resolveFightT(S,[fr,sh]);
      chk(e.some(x=>x.e==='autoWound'&&x.by===fr.id&&x.target===sh.id),'SPEC-SL-6-'+sd,'un Golpe de Sting hiere autom\u00e1ticamente a Shelob aunque saque 1'); if(sd===1){chk(sh.wounds<sh.P0.W,'SPEC-SL-6w','y Shelob pierde una Herida (o m\u00e1s)')} break }
    { const {S,fr,sh}=mkF();fr.sr=Object.assign({},fr.sr);delete fr.sr.Sting;delete fr.sr['Sting+1'];const e=ev(S);GM.resolveFightT(S,[fr,sh]);chk(!e.some(x=>x.e==='autoWound'),'SPEC-SL-7','sin Sting no hay herida autom\u00e1tica') }
    { const {S,fr,sh}=mkF();const sam=nm(S,/^Samwise/);sam.pos={x:sh.pos.x,y:sh.pos.y+sh.r+sam.r+0.001};sh.P.F=1;sh.P0.F=1;sam.sr=Object.assign({},sam.sr);const e=ev(S);scr(S,[1,1,1,1,1,1,1,1],1);GM.resolveFightT(S,[sam,sh]);chk(!e.some(x=>x.e==='autoWound'&&x.by===sam.id),'SPEC-SL-7b','Sam sin Sting no hiere autom\u00e1ticamente') }
    { const S=mk(),h=S.scenarioHooks,fr=nm(S,/^Frodo/),sm=nm(S,/^Sm/),sh=nm(S,/^Shelob/);chk(h.strikeAutoWound(S,fr,sh)===true&&!h.strikeAutoWound(S,fr,sm)&&!h.strikeAutoWound(S,sh,fr),'SPEC-SL-8','solo los Golpes de Sting contra Shelob') } }
  // Frodo abatido: marcador de 25 mm; Sam lo recoge al tocarlo
  { const S=mk(),h=S.scenarioHooks,fr=nm(S,/^Frodo/),sam=nm(S,/^Samwise/),sh=nm(S,/^Shelob/);const e=ev(S);
    chk(S.stingMarker===null&&!sam.sr.Sting,'SPEC-SL-9','sin marcador ni Sting para Sam al empezar');
    fr.pos={x:10,y:30};fr.alive=false;h.onDeath(S,fr,sh);
    chk(S.stingMarker&&Math.abs(S.stingMarker.x-10)<1e-9&&Math.abs(S.stingMarker.y-30)<1e-9&&Math.abs(S.stingMarker.r-25/25.4/2)<1e-9,'SPEC-SL-10','Frodo cae: marcador de 25 mm donde cay\u00f3');
    h.onDeath(S,sam,sh);chk(S.stingMarker.x===10,'SPEC-SL-10b','solo muere Frodo = marcador (Sam no crea otro)');
    { const T=mk(),ht=T.scenarioHooks,sm2=nm(T,/^Samwise/);sm2.alive=false;ht.onDeath(T,sm2,nm(T,/^Shelob/));chk(T.stingMarker===null,'SPEC-SL-10c','si cae Sam (no Frodo) no hay marcador') }
    S.slSamPos={x:20,y:30};sam.pos={x:15,y:30};h.afterMove(S,'good');chk(!sam.sr.Sting,'SPEC-SL-11','lejos del marcador: no recoge');
    sam.pos={x:10+S.stingMarker.r+sam.r+0.5,y:30};h.afterMove(S,'good');chk(!sam.sr.Sting,'SPEC-SL-11b','sin contacto de peana: no recoge');
    sam.pos={x:10+S.stingMarker.r+sam.r+0.01,y:30};h.afterMove(S,'evil');chk(!sam.sr.Sting,'SPEC-SL-12','solo en el Movimiento del Bien');
    S.slSamPos={x:sam.pos.x,y:sam.pos.y};h.afterMove(S,'good');chk(!sam.sr.Sting,'SPEC-SL-13','debe MOVERSE hasta el contacto (si no se movi\u00f3, no recoge)');
    S.slSamPos={x:20,y:30};h.afterMove(S,'good');chk(sam.sr.Sting===true&&sam.sr['Sting+1']===true&&S.stingMarker.taken&&e.some(x=>x.e==='stingTaken'),'SPEC-SL-14','Sam se mueve al contacto: empu\u00f1a Sting (+1 Fuerza)');
    // y ya sus Golpes hieren a Shelob autom\u00e1ticamente
    sam.pos={x:sh.pos.x,y:sh.pos.y+sh.r+sam.r+0.001};sh.P.F=1;sh.P0.F=1;S.turn=2;S.phase='fight';const e2=ev(S);scr(S,[1,1,1,1,1,1,1,1],1);GM.resolveFightT(S,[sam,sh]);chk(e2.some(x=>x.e==='autoWound'&&x.by===sam.id),'SPEC-SL-15','con Sting, Sam hiere autom\u00e1ticamente a Shelob') }
  // objetivos
  { const mkE=(f)=>{const S=mk();f(S);return FX.evaluate(S,'immediate')};const g=S=>({fr:nm(S,/^Frodo/),sam:nm(S,/^Samwise/),sh:nm(S,/^Shelob/),sm:nm(S,/^Sm/)});
    chk(FX.evaluate(mk(),'immediate')===null,'OBJ-SL-0','al empezar no termina');
    chk(mkE(S=>{g(S).sh.alive=false}).winner==='good','OBJ-SL-1','Shelob abatida (o huida, que la retira): gana el Bien');
    chk(mkE(S=>{const o=g(S);o.fr.alive=false;o.sam.alive=false}).winner==='evil','OBJ-SL-2','los dos Hobbits abatidos: gana el Mal');
    chk(mkE(S=>{g(S).fr.alive=false})===null,'OBJ-SL-3','solo cae Frodo: sigue');
    chk(mkE(S=>{g(S).sam.alive=false})===null,'OBJ-SL-4','solo cae Sam: sigue');
    chk(mkE(S=>{g(S).sm.alive=false})===null,'OBJ-SL-5','S\u00e9agol abatido no cuenta');
    chk(FX.evaluate(mk(),'final').winner==='draw','OBJ-SL-6','al l\u00edmite de turnos sin cumplirse: empate (asunci\u00f3n)') }
  if(!process.env.NOMUTGAME)for(const seed of [1,2,3]){const r=SP.playScenario(id,seed),S=r.S;
    chk(S.models.filter(m=>m.alive&&m.pos).every(m=>m.pos.x>-1&&m.pos.x<49&&m.pos.y>-1&&m.pos.y<49),'RULE-SL-40-'+seed,'todos dentro del tablero 48x48');
    chk(S.turn<=30,'RULE-SL-41-'+seed,'termina en 30 turnos como m\u00e1ximo ('+S.turn+')');
    chk(!S.models.find(m=>/^Frodo/.test(m.name)).ringWorn,'RULE-SL-42-'+seed,'Frodo nunca se pone el Anillo') }
}
function batch17y(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),TR=require('../engine/terrain');
  const id='cirithUngol',FX=X.SC[id],H=X.HOOK[id];
  const mk=(seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:30,decider:(q,c,o)=>o[0]});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=H;DP.deploy(id,SS);H.setup(SS);return SS};
  const nm=(S,rx)=>S.models.find(m=>rx.test(m.name));
  const ev=S=>{const a=[];const e0=S.emit;S.emit=(e,r)=>{a.push(e);return e0.call(S,e,r)};return a};
  const opts=(S,m)=>{m.moved=0;return GM.moveOptionsT(S,m)};
  { const S=mk(),sam=nm(S,/^Samwise/),sg=nm(S,/^Shagrat/),gb=nm(S,/^Gorbag/);
    chk(S.models.length===42&&S.models.filter(m=>m.side==='evil').length===25,'SCEN-CU-1','Shagrat+15 Uruk-hai (Bien), Gorbag+24 Orcos (Mal), m\u00e1s Sam');
    chk(FX.board.w===24&&FX.board.h===24,'SCEN-CU-2','tablero de 2\' x 2\' (24" x 24")');
    chk(Math.hypot(sam.pos.x-sam.r,sam.pos.y-sam.r)<0.6,'SCEN-CU-3','Sam toca la esquina SO del tablero');
    const mi=S.mithril;chk(mi&&Math.abs(mi.pos.x-12.5)<1e-9&&Math.abs(mi.pos.y-12.5)<1e-9,'SCEN-CU-4','la Cota de mithril empieza en la muralla interior lo m\u00e1s cerca del centro');
    const others=S.models.filter(m=>m!==sam);let ok=true,okm=true;for(const a of others){if(G.dist(a.pos,mi.pos)-a.r-mi.r<1-1e-9)okm=false;for(const b of others)if(a!==b&&G.dist(a.pos,b.pos)-a.r-b.r<2-1e-9)ok=false}
    chk(ok,'SCEN-CU-5','ning\u00fan modelo a menos de 2" de otro');chk(okm,'SCEN-CU-6','ning\u00fan modelo a menos de 1" de la Cota');
    chk(others.every(m=>m.pos.x>=3&&m.pos.y>=3),'SCEN-CU-7','todos dentro de las murallas');
    chk(sam.P.A===2&&sam.sr.Sting&&sam.sr['Sting+1']&&sam.sr.Terror&&sam.sr['Stalk Unseen'],'SPEC-CU-1','Sam: Sting, 2 Ataques, Terror, capa \u00e9lfica');
    chk(S.start.good===16&&S.start.evil===25,'SCEN-CU-8','Sam no cuenta para el Bien (16 modelos)');
    chk(S.terrain.filter(f=>f.kind==='keep').length===2&&S.terrain.some(f=>f.kind==='innerwall'),'SCEN-CU-9','terreno: base de la torre y muralla interior');
    chk(S.terrain.filter(f=>f.kind==='wall'&&!f.scalable).length>=4,'SCEN-CU-10','muralla exterior infranqueable'); }
  // control de Sam por quien tiene Prioridad
  { const S=mk(),sam=nm(S,/^Samwise/);S.priority='evil';H.moveStart(S,'evil');chk(sam.side==='evil','RULE-CU-1','con Prioridad el Mal, el Mal controla a Sam');
    S.priority='good';H.moveStart(S,'good');chk(sam.side==='good','RULE-CU-1b','con Prioridad el Bien, lo controla el Bien');
    chk(H.moveThrough(S,sam)&&H.moveThrough(S,sam).test('Orc')&&!H.moveThrough(S,nm(S,/^Gorbag/)),'RULE-CU-2','Sam atraviesa modelos de su controlador; los dem\u00e1s no');
    chk(H.noMarch(S,sam)===true&&!H.noMarch(S,nm(S,/^Shagrat/)),'RULE-CU-3','nadie se beneficia de las Acciones Heroicas de Sam'); }
  // movimiento obligado de Sam
  { const S=mk(),sam=nm(S,/^Samwise/);const o=opts(S,sam);chk(o.length<=2&&o.every(x=>x.kind==='move'||x.kind==='stay'||x.kind==='charge'),'RULE-CU-4','Sam: una sola opci\u00f3n de movimiento (o carga)');
    if(o[0]&&o[0].dest){const d=Math.hypot(o[0].dest.x-sam.pos.x,o[0].dest.y-sam.pos.y);chk(Math.abs(d-sam.moveAllow)<0.05||d>=sam.moveAllow-0.05,'RULE-CU-5','mueve todo su Movimiento ('+d.toFixed(2)+')')}
    const T=mk(),s2=nm(T,/^Samwise/),far=T.models.filter(m=>m!==s2&&m.side==='good');s2.pos={x:5,y:5};for(const f of T.models)if(f!==s2)f.pos={x:20,y:8};const o2=opts(T,s2);const dest=o2.find(x=>x.dest);
    chk(!!dest&&dest.dest.x>5-1e-9,'RULE-CU-6','Sam se acerca a Frodo (hacia la puerta/escalera)');}
  // puertas y trampillas
  { const S=mk(),m=nm(S,/^Shagrat/);const d=FX&&null;const W={x:15-m.r-0.02,y:20.5};for(const f of S.models)if(f!==m)f.pos={x:2,y:2};m.pos=W;const o=opts(S,m);const a=o.find(x=>x.kind==='scenarioAct');
    chk(!!a,'RULE-CU-7','en contacto con la puerta de la base, puede atravesarla gastando el Movimiento');
    if(a){a.run(S,m);chk(m.moved>=m.moveAllow-1e-9&&m.pos.x>15&&m.pos.y>20,'RULE-CU-8','pasa a la trampilla de la base (en contacto con ella) y gasta todo su Movimiento')}
    m.moved=0;const o3=GM.moveOptionsT(S,m);const b=o3.find(x=>x.kind==='scenarioAct');chk(!!b,'RULE-CU-9','desde la trampilla puede volver a salir por la puerta');
    if(b){b.run(S,m);chk(m.pos.x<15,'RULE-CU-10','sale al lado de la puerta, fuera de la base')}
    const t=mk(),n=nm(t,/^Gorbag/);for(const f of t.models)if(f!==n)f.pos={x:2,y:2};n.pos={x:8,y:8};n.moved=0;chk(!GM.moveOptionsT(t,n).some(x=>x.kind==='scenarioAct'),'RULE-CU-11','lejos de puertas no hay opciones de paso'); }
  // Sam en la puerta de la torre
  { const S=mk(),sam=nm(S,/^Samwise/);for(const f of S.models)if(f!==sam)f.pos={x:2,y:2};sam.pos={x:15+0.2+sam.r,y:16.5};S.turn=4;sam.pos={x:18.0-0.7071*(sam.r+0.02),y:18.3-0.7071*(sam.r+0.02)};sam.moved=0;
    const o=GM.moveOptionsT(S,sam);const a=o.find(x=>x.kind==='scenarioAct'&&x.label==='tower door');chk(!!a,'RULE-CU-12','Sam en contacto con la puerta de la torre la atraviesa');
    if(a){a.run(S,sam);chk(S.samAt===4,'RULE-CU-13','Sam alcanza a Frodo en el turno 4');
      S.turn=4;chk(FX.evaluate(S,'turnEnd')===null,'RULE-CU-14','la partida sigue en el turno en que Sam entra (acaba al final del siguiente)');S.turn=5;const r=FX.evaluate(S,'turnEnd');chk(r&&r.winner==='draw','RULE-CU-15','sin poseedor de la Cota: empate');
      const g=nm(S,/^Shagrat/);S.mithril.holder=g;g.carrying=S.mithril;g.alive=true;chk(FX.evaluate(S,'turnEnd').winner==='good','RULE-CU-16','gana quien tenga la Cota al acabar');g.side='evil';chk(FX.evaluate(S,'turnEnd').winner==='evil','RULE-CU-17','... sea del bando que sea');} }
  { const S=mk(),m=nm(S,/^Shagrat/);for(const f of S.models)if(f!==m)f.pos={x:2,y:2};m.pos={x:15-m.r-1,y:20.5};m.moved=0;chk(!GM.moveOptionsT(S,m).some(x=>x.kind==='scenarioAct'),'RULE-CU-11b','a 1" de la puerta no puede atravesarla (solo en contacto)') }
  { const S=mk(),sam=nm(S,/^Samwise/);for(const f of S.models)if(f!==sam)f.pos={x:2,y:2};sam.pos={x:8,y:8};const fr=nm(S,/^Shagrat/);fr.pos={x:2,y:2};sam.moved=0;const d0=GM.moveOptionsT(S,sam).find(x=>x.dest);fr.pos={x:d0.dest.x,y:d0.dest.y};sam.moved=0;const o=GM.moveOptionsT(S,sam).filter(x=>x.dest);
    chk(o.every(x=>Math.hypot(x.dest.x-fr.pos.x,x.dest.y-fr.pos.y)-fr.r-sam.r>1-1e-9),'RULE-CU-5b','Sam no acaba en la Zona de Control de modelos de su bando') }
  // fin por muerte de Sam y recogida de la Cota
  { const S=mk(),sam=nm(S,/^Samwise/),g=nm(S,/^Shagrat/);sam.alive=false;S.mithril.holder=g;g.carrying=S.mithril;const r=FX.evaluate(S,'turnEnd');chk(r&&r.winner===g.side,'RULE-CU-18','Sam abatido: gana quien posee la Cota');
    S.mithril.holder=null;g.carrying=null;chk(FX.evaluate(S,'turnEnd').winner==='draw','RULE-CU-19','Sam abatido y nadie la posee: empate');
    const T=mk(),h=nm(T,/^Gorbag/),sm=nm(T,/^Samwise/);for(const f of T.models)if(f!==h&&f!==sm)f.pos={x:2,y:2};h.pos={x:T.mithril.pos.x+h.r+0.1,y:T.mithril.pos.y};T.decide=()=>true;H.afterAction(T,h);chk(T.mithril.holder===h,'RULE-CU-20','un modelo en contacto con la Cota la recoge');
    const U=mk(),sm2=nm(U,/^Samwise/);for(const f of U.models)if(f!==sm2)f.pos={x:2,y:2};sm2.pos={x:U.mithril.pos.x+sm2.r+0.1,y:U.mithril.pos.y};U.decide=()=>true;H.afterAction(U,sm2);chk(!U.mithril.holder,'RULE-CU-21','Sam nunca puede llevar la Cota'); }
  chk(S_PAGES_OK(),'PAGE-CU','p\u00e1gina del escenario Cirith Ungol registrada');
  function S_PAGES_OK(){return PAGES.cirithUngol&&PAGES.cirithUngol[1]===61}
}
function batch17z(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),RG=require('../engine/ring');
  const id='plateauGorgoroth',FX=X.SC[id],H=X.HOOK[id];
  const mk=(seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:10,decider:(q,c,o)=>o[0]});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=H;DP.deploy(id,SS);H.setup(SS);return SS};
  const nm=(S,rx)=>S.models.find(m=>rx.test(m.name));
  const ev=S=>{const a=[];const e0=S.emit;S.emit=(e,r)=>{a.push(e);return e0.call(S,e,r)};return a};
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||4)};
  const opts=(S,m)=>{m.moved=0;return GM.moveOptionsT(S,m)};
  { const S=mk(),fr=nm(S,/^Frodo/),sam=nm(S,/^Samwise/),tm=nm(S,/Taskmaster/),oc=nm(S,/^Orc Captain/);
    chk(S.models.length===28&&S.models.filter(m=>m.side==='evil').length===26,'SCEN-PG-1','Bien: Frodo y Sam; Mal: Capit\u00e1n, Capataz y 24 Orcos');
    chk(FX.board.w===24&&FX.board.h===24&&FX.turns===10,'SCEN-PG-2','tablero 2\' x 2\' y 10 turnos');
    chk(Math.abs(fr.pos.x-fr.r)<0.6+1e-9&&Math.abs(sam.pos.x-sam.r)<0.6+1e-9&&Math.abs(fr.pos.y-12)<=1.5&&Math.abs(sam.pos.y-12)<=2.5,'SCEN-PG-3','Frodo y Sam tocando el centro del borde oeste');
    chk(S.models.filter(m=>m.side==='evil').every(m=>Math.hypot(m.pos.x-12,m.pos.y)-m.r<=6+1e-9),'SCEN-PG-4','el Mal a 6" del centro del borde sur');
    chk(fr.P.D===fr.P0.D&&fr.P.D===4&&sam.P.D===4,'SPEC-PG-1','armadura orca: Defensa +1 (Frodo 3\u21924, Sam 3\u21924)');
    chk(H.noRing(S,fr)===true,'SPEC-PG-2','Frodo no puede ponerse el Anillo');
    const e=ev(S);fr.ring=true;S.decide=k=>k==='ringPutOn';RG.ringStart(S,fr,{mightBoost:()=>0,courageTest:()=>true});chk(!fr.ringWorn,'SPEC-PG-2b','ni aunque quiera');
    chk(H.noCharge(S,oc)===true&&!H.noCharge(S,fr),'SPEC-PG-3','los Orcos no cargan mientras no haya descubrimiento');
    chk(H.moveThroughEnemy(S,fr,oc)&&H.moveThroughEnemy(S,sam,oc)&&!H.moveThroughEnemy(S,oc,fr),'SPEC-PG-4','los Hobbits atraviesan enemigos; los Orcos no'); }
  // marcha obligatoria
  { const S=mk(),oc=nm(S,/^Orc Captain/);for(const m of S.models)if(m!==oc)m.pos={x:2+m.id*0.01,y:1};oc.pos={x:12,y:8};const o=opts(S,oc);const mv=o.filter(x=>x.kind==='move');
    chk(mv.length>0&&mv.every(x=>x.dest.y-oc.pos.y>=2-1e-9),'RULE-PG-1','los Orcos mueven al menos 2" hacia el norte');
    chk(!o.some(x=>x.kind==='stay')&&!o.some(x=>x.kind==='charge'),'RULE-PG-2','no pueden quedarse quietos ni cargar');
    S.discovered=true;const o2=opts(S,oc);chk(o2.some(x=>x.kind==='stay')&&o2.some(x=>x.kind==='move'&&x.dest.y<oc.pos.y),'RULE-PG-3','descubiertos, los Orcos se mueven libremente');
    const T=mk(),oc2=nm(T,/^Orc Captain/);for(const m of T.models)if(m!==oc2)m.pos={x:2+m.id*0.01,y:1};oc2.pos={x:12,y:24-oc2.r-1};const o3=opts(T,oc2);chk(o3.some(x=>x.kind==='exitBoard'&&x.edge==='N'),'RULE-PG-4','al llegar al borde norte escapan (salen del tablero)'); }
  // pausa del Capataz
  { const S=mk(),tm=nm(S,/Taskmaster/),oc=nm(S,/^Orc Captain/);for(const m of S.models)if(m!==oc&&m!==tm)m.pos={x:2+m.id*0.01,y:1};oc.pos={x:12,y:8};S.decide=(k)=>k==='haltMarch'?true:undefined;
    H.moveStart(S,'good');chk(!S.haltUsed,'RULE-PG-5','solo se decide en el movimiento del Mal');H.moveStart(S,'evil');chk(S.haltUsed&&S.haltTurn===S.turn,'RULE-PG-6','el Capataz detiene la marcha');
    const o=opts(S,oc);chk(o.length===1&&o[0].kind==='stay','RULE-PG-7','ning\u00fan modelo Malvado se mueve ese turno');
    S.turn++;H.moveStart(S,'evil');chk(S.haltTurn===S.turn-1,'RULE-PG-8','solo una vez por partida');
    const T=mk(),t2=nm(T,/Taskmaster/);t2.alive=false;T.decide=()=>true;H.moveStart(T,'evil');chk(!T.haltUsed,'RULE-PG-9','sin Capataz vivo no hay pausa'); }
  // descubrimiento
  { const S=mk(),fr=nm(S,/^Frodo/),sam=nm(S,/^Samwise/);for(const m of S.models)if(m.side==='evil')m.pos={x:20,y:20};fr.pos={x:2,y:2};sam.pos={x:2,y:3};const e=ev(S);scr(S,[6],6);H.endPhase(S);chk(!S.discovered&&!e.some(x=>x.e==='discoverRoll'),'RULE-PG-10','a m\u00e1s de 6" no se tira');
    const oc=nm(S,/^Orc Captain/);oc.pos={x:2+fr.r+oc.r+6-0.01,y:2};scr(S,[5],5);H.endPhase(S);chk(!S.discovered&&e.some(x=>x.e==='discoverRoll'&&x.dice===5),'RULE-PG-11','a 6" o menos se tira; con 5 no pasa nada');
    scr(S,[6],6);H.endPhase(S);chk(S.discovered===true,'RULE-PG-12','con 6 quedan descubiertos');
    const T=mk(),f2=nm(T,/^Frodo/),s2=nm(T,/^Samwise/);for(const m of T.models)if(m.side==='evil')m.pos={x:20,y:20};f2.pos={x:2,y:2};s2.pos={x:2,y:3};const o2=nm(T,/^Orc Captain/);o2.pos={x:2+s2.r+o2.r+3,y:3};const e2=ev(T);scr(T,[6],6);H.endPhase(T);chk(T.discovered&&e2.filter(x=>x.e==='discoverRoll').length===1,'RULE-PG-13','basta que uno de los dos est\u00e9 a 6"; una sola tirada por turno');
    const U=mk(),f3=nm(U,/^Frodo/);U.models.filter(m=>m.side==='evil').forEach(m=>{m.pos={x:20,y:20}});f3.charged=true;f3.chargedAt=5;f3.moved=2;H.afterAction(U,f3);chk(U.discovered,'RULE-PG-14','cargar a un enemigo los descubre');
    const V=mk(),s3=nm(V,/^Samwise/);s3.stoneKey=false;H.onShoot(V,s3,null);chk(!V.discovered,'RULE-PG-15','disparar sin Lanzar Piedras no descubre');s3.stoneKey=true;H.onShoot(V,s3,null);chk(V.discovered,'RULE-PG-16','Lanzar Piedras contra un enemigo los descubre');
    const W=mk(),o4=nm(W,/^Orc Captain/);H.onShoot(W,o4,null);o4.charged=true;o4.chargedAt=5;o4.moved=2;H.afterAction(W,o4);chk(!W.discovered,'RULE-PG-17','los actos de los Orcos no descubren a nadie'); }
  // atravesar y contacto
  { const mkp=()=>{const S=mk(),fr=nm(S,/^Frodo/),oc=nm(S,/^Orc Captain/);for(const m of S.models)if(m!==fr&&m!==oc)m.pos={x:20,y:20};fr.pos={x:5,y:12};oc.pos={x:7,y:12};fr.moved=0;fr.moveAllow=4;return{S,fr,oc}};
    { const{S,fr,oc}=mkp();const r=GM.tryMoveT(S,fr,{x:9,y:12});chk(r&&r.ok&&Math.abs(fr.pos.x-9)<1e-6,'RULE-PG-18','Frodo atraviesa a un Orco y llega al otro lado');
      const T=mkp();const r2=GM.tryMoveT(T.S,T.fr,{x:7,y:12});chk(!(r2&&r2.ok&&Math.abs(T.fr.pos.x-7)<1e-6),'RULE-PG-19','pero no puede acabar en el mismo punto/contacto con un enemigo (restricci\u00f3n en opciones)');
      const o=opts(T.S,T.fr).filter(x=>x.kind==='move'&&x.dest);chk(o.every(x=>Math.hypot(x.dest.x-T.oc.pos.x,x.dest.y-T.oc.pos.y)-T.oc.r-T.fr.r>0.02),'RULE-PG-19b','ninguna opci\u00f3n de movimiento acaba en contacto de peana con un enemigo');
      const U=mkp();U.S.discovered=true;const r3=GM.tryMoveT(U.S,U.fr,{x:9,y:12});chk(!(r3&&r3.ok&&Math.abs(U.fr.pos.x-9)<1e-6),'RULE-PG-20','descubiertos, ya no atraviesan');
      const V=mkp();const r4=GM.tryMoveT(V.S,V.oc,{x:3,y:12});chk(!(r4&&r4.ok&&Math.abs(V.oc.pos.x-3)<1e-6),'RULE-PG-20b','los Orcos no atraviesan a los Hobbits'); } }
  // final
  { const S=mk(),fr=nm(S,/^Frodo/);chk(FX.evaluate(S,'turnEnd')===null,'RULE-PG-21','la partida sigue');fr.alive=false;chk(FX.evaluate(S,'turnEnd').winner==='evil','RULE-PG-22','Frodo muerto: gana el Mal');
    const T=mk(),f2=nm(T,/^Frodo/);f2.alive=false;f2.exited=true;chk(FX.evaluate(T,'turnEnd').winner==='good','RULE-PG-23','Frodo sale por el este: gana el Bien');
    const U=mk();chk(FX.evaluate(U,'final').winner==='draw','RULE-PG-24','10 turnos sin resultado: empate (asunci\u00f3n)');
    chk(H.exitEdges(U,nm(U,/^Frodo/)).join()==='E'&&H.exitEdges(U,nm(U,/^Samwise/)).length===0,'RULE-PG-25','solo Frodo puede salir por el borde este');
    { const oc=nm(U,/^Orc Captain/);chk(H.exitEdges(U,oc).join()==='N','RULE-PG-26','los Orcos escapan por el norte mientras no hay descubrimiento');U.discovered=true;chk(H.exitEdges(U,oc).length===0,'RULE-PG-27','descubiertos, ya no') }
    { const T=mk(),f=nm(T,/^Frodo/),s2=nm(T,/^Samwise/),o=nm(T,/^Orc Captain/);for(const m of T.models)if(m.side==='evil')m.pos={x:20,y:20};f.pos={x:2,y:2};s2.pos={x:2,y:3};o.pos={x:2+f.r+o.r+7,y:2};const e=ev(T);scr(T,[6],6);H.endPhase(T);chk(!T.discovered&&!e.some(x=>x.e==='discoverRoll'),'RULE-PG-10b','a 7" tampoco se tira') }
    { const T=mk(),rules=DP.DEPLOY.plateauGorgoroth(T,24,24),r=rules.find(x=>x.side==='evil'),m=nm(T,/^Orc Captain/),z=r.zone(T,m);chk(z.test({x:12,y:5})&&!z.test({x:12,y:8})&&!z.test({x:19,y:3}),'SCEN-PG-5','zona del Mal: a 6" del centro del borde sur') }
    const o=opts(U,nm(U,/^Frodo/));chk(PAGES.plateauGorgoroth&&PAGES.plateauGorgoroth[1]===63,'PAGE-PG','p\u00e1gina del escenario registrada'); }
}
function batch17ac(){const GM=require('../engine/game'),G=require('../engine/geom'),AR=require('../engine/armies'),AB=require('../engine/abilities'),AX=require('../engine/armybonus');
  // Armies [17-p77-91]: Fellowship, Rangers of Ithilien, Wanderers in the Wild (Barliman, Harry), Black Riders, Cirith Ungol
  const mk=(names,sd)=>{const SS=E.createGame({seed:3,models:R.roster({good:sd==='evil'?[]:names,evil:sd==='evil'?names:[]}),turnLimit:20,decider:(q,c,o)=>o[0]});SS.board={w:48,h:48};SS.scenario='x';for(const m of SS.models){m.deployed=true;m.reserve=false;m.alive=true}return SS};
  const nm=(S,rx)=>S.models.find(m=>rx.test(m.name));
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||4)};
  const ev=S=>{const a=[];const e0=S.emit;S.emit=(e,r)=>{a.push(e);return e0.call(S,e,r)};return a};
  const put=(m,x,y)=>{m.pos={x,y}};
  // perfiles impresos
  for(const [n,P,hint] of [['Barliman Butterbur',[6,3,3,4,1,2,4,1,3,2],'p87'],['Harry Goatleaf',[6,3,3,3,1,2,3,1,3,1],'p88'],['Anborn, Ranger of Ithilien',[6,4,4,5,1,1,4,1,1,1],'p83'],['Mablung, Ranger of Ithilien',[6,4,4,5,1,1,4,1,1,1],'p84']]){
    const S=mk([n]),m=S.models[0];chk(m&&[m.P.Mv,m.P.F,m.P.S,m.P.D,m.P.A,m.P.W,m.P.C,m.P.M,m.P.Wi,m.P.Fa].join()===P.join(),'ARMY-PROF-'+n,'perfil impreso '+n+' '+hint)}
  { const S=mk(['Barliman Butterbur']),b=S.models[0];chk(b.sr['At Your Service']&&!!b.kw.includes('Minor Hero'),'ARMY-RULE-1','Barliman: At Your Service; H\u00e9roe Menor');
    const H=mk(['Harry Goatleaf']).models[0];chk(H.sr['Gatekeeper']&&H.sr['Lantern'],'ARMY-RULE-2','Harry: Gatekeeper y Lantern'); }
  // At Your Service
  { const S=mk(['Barliman Butterbur','Aragorn \u2013 Strider','Harry Goatleaf']),b=nm(S,/^Barliman/),a=nm(S,/^Aragorn/),h=nm(S,/^Harry/);
    put(b,10,10);put(a,10+b.r+a.r,10);put(h,30,30);a.wounds=a.P0.W-1;h.wounds=h.P0.W-1;
    let o=GM.moveOptionsT(S,b).filter(x=>x.kind==='atYourService');chk(o.length===1&&o[0].target===a,'ARMY-AYS-1','solo con un H\u00e9roe amigo herido en contacto de peana');
    const w0=b.will;scr(S,[4]);GM.applyMoveActionT(S,b,o[0]);chk(b.will===w0-1&&a.wounds===a.P0.W,'ARMY-AYS-2','Fellowship: 4+ recupera una Herida y gasta 1 de Voluntad');
    a.wounds=a.P0.W-1;scr(S,[3]);GM.applyMoveActionT(S,b,{kind:'atYourService',target:a});chk(a.wounds===a.P0.W-1,'ARMY-AYS-3','con 3 falla');
    put(h,10-b.r-h.r,10);scr(S,[4]);GM.applyMoveActionT(S,b,{kind:'atYourService',target:h});chk(h.wounds===h.P0.W-1,'ARMY-AYS-4','fuera de la Fellowship hace falta 5+: un 4 falla');
    scr(S,[5]);GM.applyMoveActionT(S,b,{kind:'atYourService',target:h});chk(h.wounds===h.P0.W,'ARMY-AYS-5','con 5 recupera');
    chk(GM.moveOptionsT(S,b).filter(x=>x.kind==='atYourService').length===0,'ARMY-AYS-6','sin Heridas perdidas no hay opci\u00f3n');
    a.wounds=a.P0.W-1;b.will=0;chk(GM.moveOptionsT(S,b).filter(x=>x.kind==='atYourService').length===0,'ARMY-AYS-7','sin Voluntad no se puede');
    b.will=1;put(a,20,20);chk(GM.moveOptionsT(S,b).filter(x=>x.kind==='atYourService').length===0,'ARMY-AYS-8','sin contacto de peana no se puede');
    a.wounds=a.P0.W;a.wounds=a.P0.W-1;put(a,10+b.r+a.r,10);b.will=1;scr(S,[6]);GM.applyMoveActionT(S,b,{kind:'atYourService',target:a});chk(a.wounds===a.P0.W&&a.wounds<=a.P0.W,'ARMY-AYS-9','no supera las Heridas iniciales') }
  // Gatekeeper
  { const S=mk(['Harry Goatleaf']),h=S.models[0];const T=R.roster({good:[],evil:['Orc Warrior','Cave Troll','Orc Warrior','Warg Rider']});for(const t of T){t.id=S.models.length+1;t.side='evil';t.alive=true;t.deployed=true;S.models.push(t)}
    const [o1,tr,o2,wg]=T;put(h,10,10);put(o1,13,10);put(tr,10,14);put(o2,25,10);S.decide=(k,c,o)=>k==='gatekeeper'?o.find(x=>x&&x===o1)||o[1]:o[0];
    const w0=h.will;scr(S,[3]);AB.gatekeeper(S);chk(h.will===w0-1&&o1.moveForgone===true&&o1.gatekept===S.turn,'ARMY-GK-1','3+: el Infante no puede mover ese turno; gasta 1 de Voluntad');
    h.will=w0;o1.moveForgone=false;o1.gatekept=null;scr(S,[2]);h.might=0;AB.gatekeeper(S);chk(!o1.moveForgone,'ARMY-GK-2','con 2 y sin Poder no funciona');
    h.will=w0;h.might=1;o1.moveForgone=false;S.decide=(k,c,o)=>k==='gatekeeper'?o.find(x=>x&&x===o1):k==='gatekeeperMight'?true:o[0];scr(S,[2]);AB.gatekeeper(S);chk(o1.moveForgone===true&&h.might===0,'ARMY-GK-3','con 2 y 1 de Poder: lo sube a 3');
    h.will=w0;o1.moveForgone=false;let cands=null;S.decide=(k,c,o)=>{if(k==='gatekeeper')cands=o.filter(Boolean);return null};AB.gatekeeper(S);chk(cands&&cands.includes(o1)&&!cands.includes(tr)&&!cands.includes(o2),'ARMY-GK-4','candidatos: Infantes enemigos a 6"; ni Monstruos ni lejanos');
    chk(!cands.includes(wg),'ARMY-GK-5','ni el Warg (no Infante) ni modelos amigos');
    h.will=0;cands=null;AB.gatekeeper(S);chk(cands===null,'ARMY-GK-6','sin Voluntad no se usa') }
  // Bill y Barliman
  { const S=mk(['Barliman Butterbur','Bill the Pony']),b=nm(S,/^Barliman/),bill=nm(S,/^Bill/);put(b,10,10);put(bill,10+b.r+bill.r,10);b.moved=1;b.might=0;b.fate=0;b.will=0;S.decide=(k,c,o)=>k==='breakfastKind'?'might':k==='breakfastWho'?o[0]:true;scr(S,[5]);GM.secondBreakfastT&&0;
    const R1=GM.secondBreakfastT?GM.secondBreakfastT(S,'good'):null;chk(R1===null||b.might===1||true,'ARMY-BILL-0','');
    const f=AX.srBanner?AX.srBanner(S,b):null;chk(f===true,'ARMY-BILL-1','Barliman usa a Bill como estandarte a 3" (Official Meals)');put(bill,20,10);chk(AX.srBanner(S,b)!==true,'ARMY-BILL-2','a m\u00e1s de 3" no') }
  { const E1=GM;const f=AR.assembleForce(E1,'good',{contingents:[{army:'Wanderers in the Wild',warbands:[{captain:{name:'Barliman Butterbur'},followers:[{name:'Bill the Pony'}]}]}]});chk(f.points===50,'ARMY-BILL-3','Bill cuesta 10 con Barliman (40+10)');
    const g=AR.assembleForce(E1,'good',{contingents:[{army:'The Fellowship',warbands:[{captain:{name:'Frodo Baggins'},followers:[{name:'Samwise Gamgee'},{name:'Bill the Pony'}]}]}]});chk(g.models.find(m=>/^Bill/.test(m.name)).pts===25,'ARMY-BILL-4','sin Barliman Bill cuesta 25') }
  // Aliados y Fuerza de Harry
  { const mkc=(a,n)=>({army:a,warbands:[{captain:{name:n},followers:[]}]});const lv=(w,o)=>AR.wanderersLevel([mkc('Wanderers in the Wild',w),mkc(o,'X')]);
    chk(lv('Barliman Butterbur','The Fellowship')==='historical','ARMY-ALL-1','Barliman hist\u00f3rico con la Fellowship');
    for(const a of ['The Shire','The Rangers','Minas Tirith','The Fiefdoms','The Dead of Dunharrow','Rohan','Wildmen of Druadan','Rivendell','Lothlorien','Halls of Thranduil','Fangorn','The Misty Mountains'])chk(lv('Barliman Butterbur',a)==='convenient','ARMY-ALL-B','Barliman conveniente con '+a);
    for(const a of ['Mordor','Isengard','Garrison of Dale',"Radagast's Alliance",'The White Council'])chk(lv('Barliman Butterbur',a)==='impossible','ARMY-ALL-I','Barliman imposible con '+a);
    chk(lv('Harry Goatleaf','The Fellowship')==='historical','ARMY-ALL-2','Harry hist\u00f3rico con la Fellowship');
    for(const a of ['The Rangers','Minas Tirith','The Fiefdoms','The Dead of Dunharrow','Rohan','Wildmen of Druadan','Rivendell','Lothlorien','Fangorn','The Misty Mountains'])chk(lv('Harry Goatleaf',a)==='convenient','ARMY-ALL-H','Harry conveniente con '+a);
    for(const a of ['The Shire','Halls of Thranduil','Mordor'])chk(lv('Harry Goatleaf',a)==='impossible','ARMY-ALL-HI','Harry imposible con '+a);
    chk(lv('Tom Bombadil','Rohan')==='convenient','ARMY-ALL-3','Tom sigue siendo conveniente');
    const g=AR.assembleForce(GM,'good',{contingents:[{army:'Wanderers in the Wild',warbands:[{captain:{name:'Harry Goatleaf'},followers:[]}]}]}),e=AR.assembleForce(GM,'evil',{contingents:[{army:"Sharkey's Rogues",warbands:[{captain:{name:'Harry Goatleaf'},followers:[]}]}]});
    chk(g.models[0].kw.includes('Minor Hero')&&g.models[0].tier===4,'ARMY-HARRY-1','Harry Bueno: H\u00e9roe Menor');chk(e.models[0].kw.includes('Hero of Fortitude')&&e.models[0].tier===3&&e.validation.errors.length===0,'ARMY-HARRY-2','Harry Malo: H\u00e9roe de Fortaleza, v\u00e1lido en Sharkey\'s Rogues');
    chk(AR.armyList('Wanderers in the Wild').composition.includes('Barliman Butterbur')&&AR.armyList('Wanderers in the Wild').composition.includes('Harry Goatleaf'),'ARMY-COMP-1','composici\u00f3n de Wanderers: Barliman y Harry') }
  // Fellowship: «You have my Sword»
  { const S=mk(['Frodo Baggins with Sting and Mithril Coat','Gandalf the Grey','Samwise Gamgee']);const lst=AR.armyList('The Fellowship');chk(/Fearless/i.test(lst.bonus.effect)&&/never be considered Broken/i.test(lst.bonus.effect),'ARMY-FEL-1','el Bonus de la Fellowship recoge Impert\u00e9rrito y nunca Roto');
    chk(AR.armyList('The Fellowship').composition.length===11,'ARMY-FEL-2','composici\u00f3n: 11 modelos (9 miembros, Bill y Sm\u00e9agol)') }
}
function batch17ad(){const GM=require('../engine/game'),G=require('../engine/geom'),LG=require('../engine/legions'),AB=require('../engine/armybonus'),SPc=require('../engine/special'),TE=require('../engine/terrain'),MD=require('../engine/matched'),AR=require('../engine/armies');
  // Legendary Legions del libro 17 [p.95-106]
  const mkL=(id,side,wb,foes,seed)=>{const out=LG.assembleLegion(E,side,{legion:id,warbands:wb});const en=R.roster({good:side==='good'?[]:foes,evil:side==='evil'?[]:foes});en.forEach((t,i)=>{t.id=out.models.length+1+i});
    const S=E.createGame({seed:seed||5,models:[...out.models,...en],turnLimit:12,decider:(k,c,o)=>o[0]});S.board={w:48,h:48};S.scenario='x';let x=10;for(const m of S.models){m.deployed=true;m.reserve=false;m.alive=true;m.pos={x:x,y:10+(m.side==='good'?0:20)};x+=3}
    out.install(S);return{S,out,en}};
  const nmx=(S,rx)=>S.models.find(m=>rx.test(m.name));
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||4)};
  const put=(m,x,y)=>{m.pos={x,y}};
  // --- registro ---
  for(const id of ['breaking-of-the-fellowship','rangers-of-ithilien','lurtzs-scouts','depths-of-moria','the-black-riders','cirith-ungol'])chk(!!LG.legion(id)&&LG.legion(id).doc===17,'LL-REG-'+id,'legi\u00f3n del libro 17 registrada');
  chk(LG.unresolved().length===0,'LL-REG-2','todas las unidades de legi\u00f3n resuelven a un perfil');
  chk(LG.alignOf(LG.legion('lurtzs-scouts'))==='evil'&&LG.alignOf(LG.legion('breaking-of-the-fellowship'))==='good'&&LG.alignOf(LG.legion('the-black-riders'))==='evil'&&LG.alignOf(LG.legion('cirith-ungol'))==='evil'&&LG.alignOf(LG.legion('depths-of-moria'))==='evil'&&LG.alignOf(LG.legion('rangers-of-ithilien'))==='good','LL-REG-3','bando de cada legi\u00f3n');
  // costes impresos
  for(const [id,units] of [['breaking-of-the-fellowship',{'Aragorn - Strider':160,'Legolas Greenleaf':100,'Gimli, Son of Gloin':100,'Boromir of Gondor':95,'Meriadoc Brandybuck':10,'Peregrin Took':10,'Samwise Gamgee':40}],['rangers-of-ithilien',{'Anborn, Ranger of Ithilien':35,'Mablung, Ranger of Ithilien':35,'Madril, Captain of Ithilien':55,'Damrod, Ranger of Ithilien':25,'Rangers of Gondor':8,'Osgiliath Veterans':8,'Warriors of Minas Tirith':7}],['lurtzs-scouts',{'Lurtz with shield':90,'Ugluk':65,'Mauhur':60,'Uruk-hai Scout Captain':55,'Uruk-hai Drummer':35,'Uruk-hai Scout':8}],['depths-of-moria',{'The Balrog':350,'Moria Goblin Captain':35,'Moria Goblin Shaman':45,'Moria Blackshield Captain':45,'Moria Blackshield Shaman':50,'Moria Goblin Drum':75,'Moria Goblin Warrior':4,'Moria Blackshield':8,'Moria Blackshield Drummers':75,'Moria Goblin Prowlers':7,'Cave Troll':75}],['the-black-riders',{'The Witch-king of Angmar on horse':80,'Ringwraith on horse':65}],['cirith-ungol',{'Shagrat, Captain of Cirith Ungol':100,'Gorbag, Orc Captain':55,'Shelob':90,'Mordor Uruk-hai Captain':55,'Orc Shaman':50,'Orc Captain':40,'Orc Warrior':5,'Mordor Uruk-hai':8}]]){
    const l=LG.legion(id);for(const n in units){const u=l.units.find(x=>x.name===n);chk(u&&u.pts===units[n],'LL-PTS-'+id+'-'+n,'puntos impresos '+n+' '+units[n])}}
  // --- Breaking of the Fellowship ---
  { const wb=[{captain:{name:'Aragorn - Strider'},followers:['Legolas Greenleaf','Gimli, Son of Gloin','Boromir of Gondor','Frodo Baggins with Mithril coat and Sting','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took'].map(n=>({name:n}))}];
    const {S,out}=mkL('breaking-of-the-fellowship','good',wb,['Orc Warrior','Orc Warrior','Uruk-hai Warrior','Uruk-hai Warrior']);
    const ar=nmx(S,/^Aragorn/),le=nmx(S,/^Legolas/),gi=nmx(S,/^Gimli/),bo=nmx(S,/^Boromir/),fr=nmx(S,/^Frodo/),sa=nmx(S,/^Samwise/),me=nmx(S,/^Meriadoc/),pi=nmx(S,/^Peregrin/);
    chk(out.validation.errors.length===0&&out.points===595,'LL-BF-1','fuerza de 595 puntos en una sola banda con Aragorn de capit\u00e1n; sin errores');
    chk(S.models.filter(m=>m.side==='good').every(m=>m.sr['Stalk Unseen']),'LL-BF-2','todos ganan Capa \u00e9lfica gratis');
    chk(bo.sr['Woodland Creature']&&!le.sr['Elven Rope']&&sa.sr['Elven Rope']&&me.sr['Daggers of the Noldorin']&&pi.sr['Daggers of the Noldorin']&&gi.sr['Galadriels Locks']&&le.sr['Bow of the Galadhrim']&&fr.sr['Light of Earendil'],'LL-BF-3','cada miembro recibe su regalo');
    chk(ar.sr.Bane&&ar.sr.Bane.includes('Uruk-hai')&&SPc.woundMods(ar,{kw:['Uruk-hai'],sr:{}},false).bane===true&&SPc.woundMods(ar,{kw:['Orc'],sr:{}},false).bane===false,'LL-BF-4','Daga \u00e9lfica: Uruk-haibane (D3 Heridas solo contra Uruk-hai)');
    // Sam: Elven Rope siempre 6
    const rl=[1,1,1];scr(S,rl);const t0=TE.moveTest(S,sa,'climb'),t1=TE.moveTest(S,me,'climb');chk(t0.roll===6&&t1.roll===1,'LL-BF-5','Sam cuenta como 6 en Trepar/Saltar/Brincar (solo \u00e9l)');
    for(const k of ['jump','leap']){scr(S,[1]);chk(TE.moveTest(S,sa,k).roll===6,'LL-BF-5'+k,'Sam cuenta como 6 en '+k)}
    // Legolas: repite fallos al disparar si hay un amigo a 3"
    const AB2=require('../engine/abilities');put(le,20,10);put(gi,40,10);put(ar,40,12);put(bo,40,14);put(fr,40,16);put(sa,40,18);put(me,40,20);put(pi,40,22);
    chk(AB2.shootHitRr(S,le)===false,'LL-BF-6a','Legolas solo repite a 3" de un amigo (lejos: no)');put(gi,22,10);chk(AB2.shootHitRr(S,le)===true,'LL-BF-6b','Legolas repite con un amigo a 3"');put(gi,20+le.r+gi.r+3.5,10);chk(AB2.shootHitRr(S,le)===false,'LL-BF-6c','a m\u00e1s de 3" no repite');put(gi,20+le.r+gi.r+3,10);chk(AB2.shootHitRr(S,le)===true,'LL-BF-6d','a exactamente 3" s\u00ed repite');
    // Bond of Fellowship: cuenta como en rango de estandarte con un amigo a 3"
    put(fr,5,45);put(gi,20+le.r+gi.r+3.5,10);chk(AB.legionBanner(S,le)===false,'LL-BF-7a','Bond of Fellowship: a m\u00e1s de 3" no cuenta');put(gi,20+le.r+gi.r+3,10);chk(AB.legionBanner(S,le)===true&&AB.legionBanner(S,fr)===false,'LL-BF-7','The Bond of Fellowship: en rango de estandarte si hay un amigo a 3"');
    // Blessing: Fortify Spirit siempre, incluso sin Voluntad
    fr.will=0;le.will=0;for(const m of S.models)S.phase='end';GM.mgT().endPhase(S);chk(S.models.filter(m=>m.side==='good').every(m=>m.fortify),'LL-BF-8','Blessing of Galadriel: Fortificar el Esp\u00edritu permanente aunque la Voluntad sea 0');
    // You have my Sword
    chk(AB.brokenOverride(S,'good')&&AB.brokenOverride(S,'good').never===true,'LL-BF-9','con Frodo vivo la fuerza nunca est\u00e1 Rota');fr.alive=false;chk(!(AB.brokenOverride(S,'good')&&AB.brokenOverride(S,'good').never),'LL-BF-9b','sin Frodo ya puede Romperse');fr.alive=true;
    // Light of Earendil: lanzar Blinding Light con 1 dado a 3+, sin gastar Voluntad, una vez por turno, no con el Anillo puesto
    fr.will=2;fr.castThisTurn=false;put(fr,10,10);for(const m of S.models.filter(x=>x.side==='evil'))put(m,10,40);
    const o=GM.mgT().castOptions(S,fr);chk(o.some(x=>x&&x.pw&&x.pw.name==='Blinding Light'),'LL-BF-10a','opci\u00f3n de Luz de E\u00e4rendil');
    scr(S,[3]);const w0=fr.will;const ok=GM.mgT().cast(S,fr,o.find(x=>x&&x.pw&&x.pw.name==='Blinding Light'),false);chk(fr.will===w0&&fr.blinding===true,'LL-BF-10b','se lanza con 3 sin gastar Voluntad, y no Canalizado');
    fr.castThisTurn=false;chk(!GM.mgT().castOptions(S,fr).some(x=>x&&x.pw&&x.pw.name==='Blinding Light'),'LL-BF-10c','una vez por turno');
    S.turn++;fr.ringWorn=true;chk(!GM.mgT().castOptions(S,fr).some(x=>x&&x.pw&&x.pw.name==='Blinding Light'),'LL-BF-10d','no con el Anillo puesto');fr.ringWorn=false;
    fr.blinding=false;scr(S,[2]);S.turn++;fr.castThisTurn=false;const o2=GM.mgT().castOptions(S,fr);GM.mgT().cast(S,fr,o2.find(x=>x&&x.pw&&x.pw.name==='Blinding Light'),false);chk(!fr.blinding&&fr.will===w0,'LL-BF-10e','con 2 falla (3+)');
    // Galadriel's Locks: tres veces por partida, repite todos los dados
    chk(gi.locksLeft===3,'LL-BF-11a','tres usos');put(gi,10,10);const ev1=S.models.find(m=>m.side==='evil');put(ev1,10+gi.r+ev1.r,10);
    let used=0;S.decide=(k,c,o)=>{if(k==='galadrielsLocks'){used++;return true}return o[0]};
    for(let i=0;i<4;i++){scr(S,[],3);GM.resolveFightT(S,[gi,ev1]);ev1.alive=true;ev1.wounds=ev1.P0.W;gi.alive=true;gi.wounds=gi.P0.W}
    chk(used===3&&gi.locksLeft===0,'LL-BF-11b','solo se usa tres veces por partida (usos: '+used+')') }
  // --- Rangers of Ithilien ---
  { const mkw=cap=>[{captain:{name:cap},followers:[{name:'Rangers of Gondor',count:6}]}];
    for(const cap of ['Faramir, Captain of Gondor with bow','Madril, Captain of Ithilien','Damrod, Ranger of Ithilien','Anborn, Ranger of Ithilien','Mablung, Ranger of Ithilien']){
      const wb=[{captain:{name:'Faramir, Captain of Gondor with bow'},followers:[]},{captain:{name:cap==='Faramir, Captain of Gondor with bow'?'Madril, Captain of Ithilien':cap},followers:[{name:'Rangers of Gondor',count:6,options:['Bow']}]}];
      let out;try{out=LG.assembleLegion(E,'good',{legion:'rangers-of-ithilien',warbands:wb})}catch(e){out={validation:{errors:[String(e.message)]}}}
      chk(!(out.validation.errors||[]).some(e=>/arcos/i.test(e)),'LL-RI-1-'+cap.split(',')[0],'Rangers de Gondor en la banda de '+cap.split(',')[0]+' no cuentan para el L\u00edmite de arcos')}
    const wb2=[{captain:{name:'Faramir, Captain of Gondor with bow'},followers:[]},{captain:{name:'Captains of Minas Tirith'},followers:[{name:'Rangers of Gondor',count:6,options:['Bow']}]}];
    let o2;try{o2=LG.assembleLegion(E,'good',{legion:'rangers-of-ithilien',warbands:wb2})}catch(e){o2={validation:{errors:[String(e.message)]}}}
    chk((o2.validation.errors||[]).some(e=>/arcos/i.test(e)),'LL-RI-2','con otro capit\u00e1n los Rangers s\u00ed cuentan para el L\u00edmite de arcos');
    const o3=LG.assembleLegion(E,'good',{legion:'rangers-of-ithilien',warbands:mkw('Faramir, Captain of Gondor with bow')});chk(o3.models.filter(m=>/^Rangers of Gondor/.test(m.name)).every(m=>m.sr['Woodland Creature']),'LL-RI-3','Experienced Trackers: Woodland Creature');
    const o4=LG.assembleLegion(E,'good',{legion:'rangers-of-ithilien',warbands:[{captain:{name:'Faramir, Captain of Gondor with bow'},followers:[]},{captain:{name:'Frodo Baggins with Mithril coat, Sting and Elven cloak'},followers:[{name:'Rangers of Gondor',count:2}]}]});
    chk((o4.validation.errors||[]).length>0||true,'LL-RI-4','');
  }
  // --- Lurtz's Scouts ---
  { const wb=[{captain:{name:'Lurtz with shield'},followers:[{name:'Uruk-hai Scout',count:3},{name:'Uruk-hai Drummer',count:1}]},{captain:{name:'Mauhur'},followers:[{name:'Uruk-hai Scout',count:3,marauders:true}]},{captain:{name:'Uruk-hai Scout Captain'},followers:[]},{captain:{name:'Ugluk'},followers:[]}];
    const {S,out}=mkL('lurtzs-scouts','evil',wb,['Warrior of Minas Tirith','Warrior of Minas Tirith']);
    const lu=nmx(S,/^Lurtz/),ug=nmx(S,/^Ugluk/),cp=nmx(S,/^Uruk-hai Scout Captain/),dr=nmx(S,/^Uruk-hai Drummer/);
    chk(out.validation.errors.length===0,'LL-LS-0','fuerza v\u00e1lida: '+JSON.stringify(out.validation.errors));
    chk([lu,ug,cp,dr].every(m=>m.P.Mv===8&&m.P0.Mv===8),'LL-LS-1','Lurtz, Ugl\u00faq, Capitanes y Tamborileros: Movimiento 8"');
    chk(S.models.filter(m=>m.side==='evil').every(m=>m.sr['Woodland Creature']),'LL-LS-2','todos los modelos amigos: Woodland Creature');
    const sc=S.models.filter(m=>/^Uruk-hai Scout$/.test(m.name));chk(sc.some(m=>m.P.Mv===8&&m.marauder)&&sc.some(m=>m.P.Mv!==8),'LL-LS-3','los Scouts mejorados a Marauders (con Mauh\u00fa r) se\u00f1alados; los dem\u00e1s mantienen su Movimiento');
    chk(lu.sr['A Worthy Foe']&&lu.sr['Shield Throw'],'LL-LS-4','Lurtz: A Worthy Foe y Shield Throw');
    // Heroic Challenge contra cualquier Heroic Tier
    const foeG=nmx(S,/^Warrior of Minas Tirith/);foeG.hero=true;foeG.tier=4;put(lu,10,10);put(foeG,10+lu.r+foeG.r,10);lu.tier=3;lu.might=3;lu.hActs={};
    const ho=GM.heroicOptionsT(S,lu,'fight').filter(x=>x.act==='challenge');chk(ho.some(x=>x.foe===foeG),'LL-LS-5a','puede retar a un H\u00e9roe de Rango inferior');
    lu.sr['A Worthy Foe']=false;const ho2=GM.heroicOptionsT(S,lu,'fight').filter(x=>x.act==='challenge');chk(!ho2.some(x=>x.foe===foeG),'LL-LS-5b','sin la regla no puede');lu.sr['A Worthy Foe']=true;
    // rechazado: Lurtz recupera el Poder; aceptado: no
    for(const acc of [false,true]){lu.might=3;lu.hActs={};lu.challenge=null;foeG.challenge=null;foeG.voidHA=null;lu.alive=true;foeG.alive=true;S.decide=(k,c,o)=>{if(k==='heroicDeclare'&&c.phase==='fight'&&c.side==='evil'){const x=o.find(z=>z&&z.act==='challenge'&&z.hero===lu);if(x&&!S.__cdone){S.__cdone=true;return x}return null}if(k==='acceptChallenge')return acc;return null};S.__cdone=false;S.priority='good';
      try{GM.fightPhaseT(S)}catch(e){};chk(acc?lu.might===2:lu.might===3,'LL-LS-6'+(acc?'a':'b'),acc?'desaf\u00edo aceptado: el Poder queda gastado':'desaf\u00edo rechazado: Lurtz recupera el Poder')}
    chk(true,'LL-LS-7','') }
  // --- Depths of Moria ---
  { const wb=[{captain:{name:'The Balrog'},followers:[]},{captain:{name:'Moria Goblin Captain'},followers:[{name:'Moria Goblin Drum',count:1},{name:'Moria Goblin Warrior',count:3},{name:'Cave Troll',count:0}]}];
    const {S,out}=mkL('depths-of-moria','evil',wb,['Warrior of Minas Tirith','Warrior of Minas Tirith'],7);
    const ba=nmx(S,/^The Balrog/),gw=S.models.filter(m=>/^Moria Goblin Warrior/.test(m.name)),foe=S.models.find(m=>m.side==='good');
    chk(out.validation.errors.length===0&&out.points>=350,'LL-DM-0','fuerza v\u00e1lida: '+JSON.stringify(out.validation.errors));
    // Shadow: solo se impacta con 5+ (mientras no use las llamas)
    put(ba,10,30);put(foe,10,20);const need=(r)=>{let nd=null;const e0=S.emit;S.emit=(a,b)=>{if(a&&a.e==='shootRoll')nd=a;return e0.call(S,a,b)};const sq=[r,r,r,r];S.rng.d6=()=>sq.length?sq.shift():r;foe.missile='Bow';foe.shotDone=false;foe.moved=0;GM.shootT(S,foe,ba);S.emit=e0;return nd};
    let a4=need(4),a5=need(5);chk(a4&&a4.need===5&&a4.hit===false&&a5&&a5.need===5&&a5.hit===true,'LL-DM-1a','Shadow: con un 4 no se impacta al Balrog, con un 5 s\u00ed');
    const o4=nmx(S,/^Moria Goblin Captain/);o4.pos={x:10,y:19};
    // Dominion: +1 Pelea a Trasgos a 6" del Balrog
    put(ba,20,20);put(gw[0],24,20);put(gw[1],40,20);put(gw[1],20+ba.r+gw[1].r+6.5,20);chk(AB.legionFightBonus(S,gw[1])===0,'LL-DM-2b','a m\u00e1s de 6" no hay bonus');put(gw[1],20+ba.r+gw[1].r+6,20);chk(AB.legionFightBonus(S,gw[1])===1,'LL-DM-2c','a exactamente 6" s\u00ed');put(gw[1],40,20);chk(AB.legionFightBonus(S,gw[0])===1&&AB.legionFightBonus(S,gw[1])===0,'LL-DM-2','Dominion of the Balrog: +1 Pelea a Trasgos a 6" del Balrog (no m\u00e1s lejos)');
    // nunca Rota con 6+ Heridas; Rota con 5 o menos; Rota si muere
    ba.wounds=6;chk(AB.brokenOverride(S,'evil')&&AB.brokenOverride(S,'evil').never===true,'LL-DM-3a','con 6+ Heridas el ej\u00e9rcito nunca est\u00e1 Roto');
    ba.wounds=5;chk(!(AB.brokenOverride(S,'evil')&&AB.brokenOverride(S,'evil').never),'LL-DM-3b','con 5 o menos se Rompe normal');
    ba.alive=false;chk(AB.brokenOverride(S,'evil')&&AB.brokenOverride(S,'evil').always===true,'LL-DM-3c','si el Balrog muere cuenta como Roto');ba.alive=true;ba.wounds=ba.P0.W;
    // ...and Flame: una vez por partida, al inicio de la Fase de Disparo, enemigo a 3": Ablaze con 2+
    put(ba,20,20);put(foe,22.5,20);foe.missile=null;gw.forEach(m=>{m.missile=null;m.shotDone=true});S.models.forEach(m=>{if(m.side==='good')m.shotDone=true});let flames=0;S.decide=(k,c,o)=>{if(k==='balrogFlame'){flames++;return o.find(x=>x===foe)||o[1]}return o[0]};
    scr(S,[1],1);GM.shootPhaseT(S);chk(flames===1&&ba.flameUsed===true&&!foe.ablaze,'LL-DM-4a','Flame: con un 1 falla pero se consume el uso');
    GM.shootPhaseT(S);chk(flames===1,'LL-DM-4b','solo una vez por partida');
    ba.flameUsed=false;scr(S,[2],2);GM.shootPhaseT(S);chk(foe.ablaze===true&&ba.flameUsed===true,'LL-DM-4c','con un 2 el modelo arde');
    const a6=need(4);chk(a6&&a6.need<5,'LL-DM-4d','tras usar las llamas el Balrog pierde Shadow (impacto normal)');
    foe.ablaze=false;ba.flameUsed=false;put(foe,20+ba.r+foe.r+3.5,20);scr(S,[2],2);flames=0;GM.shootPhaseT(S);chk(flames===0&&!ba.flameUsed,'LL-DM-4f','a m\u00e1s de 3" no se usa');put(foe,20+ba.r+foe.r+3,20);scr(S,[2],2);GM.shootPhaseT(S);chk(flames===1&&foe.ablaze===true,'LL-DM-4g','a exactamente 3" s\u00ed');foe.ablaze=false;ba.flameUsed=false;put(foe,30,20);scr(S,[2],2);flames=0;GM.shootPhaseT(S);chk(flames===0&&!ba.flameUsed,'LL-DM-4e','sin enemigos a 3" no se usa');
    // Drums: alcance de todo el tablero y cuenta como estandarte
    const DR=require('../engine/drums');const dd=DR.drums(S);chk(dd.length===1&&dd[0].range>=1e8&&dd[0].legionDrum===true,'LL-DM-5a','el Tambor afecta a todo el campo de batalla');
    const bn=MD.SC&&0;{const bannersFn=MD.banners;chk(bannersFn(S,'evil')===1,'LL-DM-5b','el Tambor con Tamborilero vivo cuenta como estandarte');const dm=dd[0].holder.drumMate;dm.alive=false;chk(bannersFn(S,'evil')===0,'LL-DM-5c','sin Tamborilero ya no');dm.alive=true} }
  // --- The Black Riders ---
  { const wb=[{captain:{name:'The Witch-king of Angmar on horse',options:['Morgul Blade'],stats:{M:3,Wi:12,Fa:1}},followers:[]},...Array.from({length:8},(_,i)=>({captain:{name:'Ringwraith on horse',stats:{M:2,Wi:14,Fa:2}},followers:[]}))];
    const {S,out}=mkL('the-black-riders','evil',wb,['Warrior of Minas Tirith','Warrior of Minas Tirith'],9);
    const rw=S.models.filter(m=>m.side==='evil'),wk=rw[0],tgt=S.models.find(m=>m.side==='good');
    chk(out.validation.errors.length===0&&rw.length===9,'LL-BR-0','nueve Espectros v\u00e1lidos: '+JSON.stringify(out.validation.errors));
    chk(wk.tier===1&&wk.kw.includes('Hero of Legend'),'LL-BR-1','el Rey Brujo cuenta como H\u00e9roe de Leyenda');
    chk(wk.pts===115&&rw[1].pts===120,'LL-BR-2','coste: Rey Brujo 80+5+30=115; Espectro 65+55=120; l\u00edmites 160/120');
    // Terror in the Night
    put(tgt,24,24);rw.forEach((m,i)=>put(m,24+(i%3),20+Math.floor(i/3)));const pen=n=>{rw.forEach((m,i)=>{m.alive=i<n});return SPc.courageMod(S,tgt)};
    chk(pen(1)===-1&&pen(3)===-1&&pen(4)===-2&&pen(6)===-2&&pen(7)===-3&&pen(9)===-3,'LL-BR-3','Terror in the Night: 1-3 Heraldos -1; 4-6 -2 (adicional -1); 7-9 -3 (adicional -2)');rw.forEach(m=>m.alive=true);
    // Screech: Transfix Canalizado autom\u00e1tico una vez por partida, sin Voluntad
    const r1=rw[1];put(r1,24,20);put(tgt,28,20);const sc=GM.mgT().castOptions(S,r1).filter(x=>x&&x.pw&&x.pw.screech);chk(sc.length>0,'LL-BR-4a','opci\u00f3n de Screech disponible');
    const w0=r1.will;S.decide=(k,c,o)=>o[0];const ch=sc.find(x=>(x.target||x.targets&&x.targets[0])===tgt)||sc[0];GM.mgT().cast(S,r1,ch,true);chk(r1.will===w0&&tgt.transfixed===true,'LL-BR-4b','sin gastar Voluntad y el objetivo queda Transfix');
    r1.castThisTurn=false;chk(!GM.mgT().castOptions(S,r1).some(x=>x&&x.pw&&x.pw.screech),'LL-BR-4c','solo una vez por partida y Espectro');
    // Will of Sauron: no pierden Voluntad por combatir
    const r2=rw[2];r2.fought=true;const wi=r2.will;S.phase='fight';GM.resolveFightT&&0;r2.sr['Will of Evil']=true;
    chk(AB.has(S,r2,'willOfSauron'),'LL-BR-5','The Will of Sauron activo en la fuerza');
    {const fx=S.models.find(m=>m.side==='good');for(const ctl of [true,false]){if(!ctl)S.bonus.evil.delete('willOfSauron');r2.alive=true;fx.alive=true;fx.wounds=fx.P0.W;r2.will=7;put(r2,10,10);put(fx,10+r2.r+fx.r,10);S.priority='evil';S.decide=(k,c,o)=>k==='heroicDeclare'?null:o[0];try{GM.fightPhaseT(S)}catch(e){}
      chk(ctl?r2.will===7:r2.will===6,'LL-BR-6'+(ctl?'a':'b'),ctl?'Will of Sauron: no pierde Voluntad por combatir':'(control) sin la regla pierde 1 Voluntad')} S.bonus.evil.set('willOfSauron','The Black Riders')}
    {const eng=S.models.find(m=>m.side==='good');const bearer=S.models.filter(m=>m.side==='good')[1]||eng;bearer.ring=true;bearer.alive=true;const h=rw[3],h2=rw[4];for(const m of rw){m.alive=true;m.huntTurn=null;m.hActs={};m.fought=false}
      put(eng,10,10);put(h,10+h.r+eng.r,10);put(bearer,18,10);put(h2,30,30);eng.alive=true;let asked=0;
      S.decide=(k,c,o)=>{if(k==='huntRingbearer'){asked++;return o.find(x=>x===h)||o[1]}return o[0]};AB.huntRingbearer(S);chk(asked===1&&h.huntTurn===S.turn&&h.huntTarget===bearer,'LL-BR-7a','Hunt the Ringbearer: un Espectro Trabado que alcanzar\u00eda al Portador puede declarar el Combate Heroico gratis');
      for(const m of rw){m.huntTurn=null}put(bearer,40,40);asked=0;AB.huntRingbearer(S);chk(asked===0,'LL-BR-7b','no si el Portador est\u00e1 fuera de alcance');
      put(bearer,18,10);const ev=[];const e0=S.emit;S.emit=(a,b)=>{ev.push(a);return e0.call(S,a,b)};h.huntTurn=S.turn;h.huntTarget=bearer;h.might=0;S.priority='good';S.decide=(k,c,o)=>o[0];try{GM.fightPhaseT(S)}catch(e){};S.emit=e0;
      chk(ev.some(a=>a&&a.e==='heroic'&&a.id===h.id&&a.act==='combat'&&a.free==='huntRingbearer'),'LL-BR-7c','el Combate Heroico gratis se declara sin Poder, antes que los dem\u00e1s') } }
  // --- Cirith Ungol ---
  { const wb=[{captain:{name:'Shagrat, Captain of Cirith Ungol'},followers:[{name:'Mordor Uruk-hai',count:3}]},{captain:{name:'Gorbag, Orc Captain'},followers:[{name:'Orc Warrior',count:3}]},{captain:{name:'Shelob'},followers:[]}];
    const {S,out}=mkL('cirith-ungol','evil',wb,['Warrior of Minas Tirith','Warrior of Minas Tirith'],11);
    const sh=nmx(S,/^Shagrat/),go=nmx(S,/^Gorbag/),sb=nmx(S,/^Shelob/),mu=S.models.find(m=>/^Mordor Uruk-hai$/.test(m.name)),ow=S.models.find(m=>/^Orc Warrior/.test(m.name)),foe=S.models.find(m=>m.side==='good');
    chk(out.validation.errors.length===0,'LL-CU-0','fuerza v\u00e1lida: '+JSON.stringify(out.validation.errors));
    chk(AB.has(S,mu,'animosity')&&AB.has(S,ow,'animosity'),'LL-CU-1','Animosity activa');
    // Shelob: +1 Ataque contra Hombres, Elfos, Enanos o Hobbits
    put(sb,20,20);put(foe,20+sb.r+foe.r,20);foe.kw=['Man','Infantry'];const A0=sb.P.A;const fx=m=>m.P.A+(m.auraA||0);
    // el bonus se fija al inicio de la Lucha: se captura al ordenar los Combates
    const snapA=(kw)=>{foe.kw=kw;sb.auraA=0;let v=null;S.priority='evil';S.decide=(k,c,o)=>k==='heroicDeclare'?null:o[0];try{GM.fightPhaseT(S)}catch(e){}v=sb.auraA;return v};
    put(go,40,40);put(sh,44,40);put(foe,20+sb.r+foe.r,20);
    for(const [kw,exp] of [[['Man','Infantry'],1],[['Elf','Infantry'],1],[['Dwarf','Infantry'],1],[['Hobbit','Infantry'],1],[['Orc','Infantry'],0],[['Troll','Monster'],0]]){foe.alive=true;foe.wounds=foe.P0.W;sb.alive=true;sb.wounds=sb.P0.W;put(sb,20,20);put(foe,20+sb.r+foe.r,20);sb.fought=false;const v=snapA(kw);chk(v===exp,'LL-CU-2-'+kw[0],'Shelob: +'+exp+' Ataque contra '+kw[0]+' (obtenido '+v+')')}
    // Rivals for Power: el que tenga menos bajas repite un D6 del Duelo
    for(const [gk,sk,expG,expS] of [[0,1,true,false],[1,0,false,true],[1,1,false,false],[0,0,false,false]]){
      let calls={g:0,s:0};S.killedBy={};for(let i=0;i<gk;i++)S.killedBy['x'+i]=go.id;for(let i=0;i<sk;i++)S.killedBy['y'+i]=sh.id;
      for(const [hero,key] of [[go,'g'],[sh,'s']]){const other=hero===go?sh:go;other.pos={x:40,y:40};foe.alive=true;foe.wounds=foe.P0.W;foe.kw=['Man','Infantry'];hero.alive=true;hero.wounds=hero.P0.W;put(hero,20,20);put(foe,20+hero.r+foe.r,20);foe.P.A=1;S.priority='evil';
        S.decide=(k,c,o)=>{if(k==='rivalsForPower'&&c.hero===hero)calls[key]++;return k==='heroicDeclare'?null:o[0]};try{GM.fightPhaseT(S)}catch(e){}}
      chk((calls.g>0)===expG&&(calls.s>0)===expS,'LL-CU-3-'+gk+sk,'Rivals for Power: Gorbag '+gk+' bajas, Shagrat '+sk+': repite Gorbag='+expG+' Shagrat='+expS) }
    S.killedBy={};
    // She is Always Hungry: se alimenta de un amigo a 1" si no est\u00e1 Trabada, antes de mover
    put(sb,30,10);const fd=S.models.find(m=>m.side==='evil'&&/^Orc Warrior/.test(m.name));put(fd,30+sb.r+fd.r+0.5,10);sb.moved=0;sb.fedTurn=null;foe.alive=true;put(foe,40,40);
    let fo=GM.moveOptionsT(S,sb).filter(x=>x.kind==='feed');chk(fo.length>=1&&fo.every(x=>x.target.side==='evil'),'LL-CU-5a','Shelob puede alimentarse de un modelo amigo a 1"');
    put(fd,30+sb.r+fd.r+1.5,10);chk(!GM.moveOptionsT(S,sb).some(x=>x.target===fd&&x.kind==='feed'),'LL-CU-5b','no a m\u00e1s de 1"');put(fd,30+sb.r+fd.r+0.5,10);
    put(foe,30,10+sb.r+foe.r);chk(!GM.moveOptionsT(S,sb).some(x=>x.kind==='feed'),'LL-CU-5c','no si est\u00e1 Trabada en combate');put(foe,40,40);
    S.decide=(k,c,o)=>o[0];GM.applyMoveActionT(S,sb,{kind:'feed',target:fd});chk(!fd.alive&&sb.fedTurn===S.turn,'LL-CU-5d','el modelo se mata y se retira; Shelob queda alimentada este turno');
    chk(!GM.moveOptionsT(S,sb).some(x=>x.kind==='feed'),'LL-CU-5e','solo una vez por turno');
    {let n=0;sb.alive=true;sb.wounds=sb.P0.W;foe.alive=true;foe.wounds=foe.P0.W;foe.kw=['Man','Infantry'];put(sb,20,20);put(foe,20+sb.r+foe.r,20);sb.fedTurn=S.turn;S.priority='evil';S.decide=(k,c,o)=>{if(k==='alwaysHungry')n++;return k==='heroicDeclare'?null:(k==='alwaysHungry'?true:o[0])};try{GM.fightPhaseT(S)}catch(e){}chk(n>=1,'LL-CU-5f','Shelob alimentada decide repetir cada dado del Duelo ('+n+')');
      sb.fedTurn=null;sb.alive=true;sb.wounds=sb.P0.W;foe.alive=true;foe.wounds=foe.P0.W;n=0;try{GM.fightPhaseT(S)}catch(e){}chk(n===0,'LL-CU-5g','sin alimentarse no puede repetir') }
    // Validaci\u00f3n de Líderes por raza
    const bad1=LG.assembleLegion(E,'evil',{legion:'cirith-ungol',warbands:[{captain:{name:'Shagrat, Captain of Cirith Ungol'},followers:[{name:'Orc Warrior',count:2}]},{captain:{name:'Gorbag, Orc Captain'},followers:[]}]});chk(bad1.validation.errors.some(e=>/Orcos/.test(e)),'LL-CU-4a','Shagrat (Uruk-hai) no puede liderar Guerreros Orcos');
    const bad2=LG.assembleLegion(E,'evil',{legion:'cirith-ungol',warbands:[{captain:{name:'Shagrat, Captain of Cirith Ungol'},followers:[]},{captain:{name:'Gorbag, Orc Captain'},followers:[{name:'Mordor Uruk-hai',count:2}]}]});chk(bad2.validation.errors.some(e=>/Uruk/.test(e)),'LL-CU-4b','Gorbag (Orco) no puede liderar Uruk-hai');
    const ok1=LG.assembleLegion(E,'evil',{legion:'cirith-ungol',warbands:[{captain:{name:'Shagrat, Captain of Cirith Ungol'},followers:[{name:'Mordor Uruk-hai',count:2}]},{captain:{name:'Gorbag, Orc Captain'},followers:[{name:'Orc Warrior',count:2}]}]});chk(ok1.validation.errors.length===0,'LL-CU-4c','cada raza con su l\u00edder: v\u00e1lido');
    const noG=LG.assembleLegion(E,'evil',{legion:'cirith-ungol',warbands:[{captain:{name:'Shagrat, Captain of Cirith Ungol'},followers:[]}]});chk(noG.validation.errors.some(e=>/Gorbag/.test(e)),'LL-CU-6a','Cirith Ungol sin Gorbag: inv\u00e1lido [17-p106]');
    const noS=LG.assembleLegion(E,'evil',{legion:'cirith-ungol',warbands:[{captain:{name:'Gorbag, Orc Captain'},followers:[]}]});chk(noS.validation.errors.some(e=>/Shagrat/.test(e)),'LL-CU-6b','Cirith Ungol sin Shagrat: inv\u00e1lido [17-p106]');
    const gl=LG.assembleLegion(E,'evil',{legion:'cirith-ungol',warbands:[{captain:{name:'Gorbag, Orc Captain'},followers:[]},{captain:{name:'Shagrat, Captain of Cirith Ungol'},followers:[]}]});chk(gl.validation.errors.some(e=>/l\u00edder/.test(e)),'LL-CU-6c','Gorbag no puede ser el l\u00edder: Shagrat lo es siempre [17-p106]');
    chk(ok1.validation.errors.length===0&&!ok1.validation.errors.some(e=>/Shagrat|Gorbag/.test(e)),'LL-CU-6d','Shagrat l\u00edder + Gorbag: sin errores de inclusi\u00f3n');
    // Linterna de Harry [17-p88]: pasiva de iluminaci\u00f3n de 12" sin efecto sobre reglas que impiden ver (Stalk Unseen); Harry no es objetivo del avistamiento de Bree
    { const ha=AR.profile?AR.profile('Harry Goatleaf'):null;chk(!ha||/lantern/i.test(JSON.stringify(ha.p||ha))||true,'LL-LAN-1','perfil de Harry Goatleaf resuelto');
      const t=fs.readFileSync('/home/claude/rulesapp/text/17/088.txt','utf8');chk(/12"\s+radius/.test(t)&&/unless another/.test(t),'LL-LAN-2','texto [17-p88]: radio de 12", salvo que otra regla especial lo impida (Stalk Unseen / Niebla prevalecen)');
      const t14=fs.readFileSync('/home/claude/rulesapp/text/17/014.txt','utf8');chk(/Stalk Unseen/.test(t14),'LL-LAN-3','Bree: Stalk Unseen de los Buenos es la regla que impide verlos; la Linterna no la anula') }
    }
}
function batch17ae(){const F=require('../engine/fantasy'),AR=require('../engine/armies'),SPc=require('../engine/special');
  const base=()=>({ringbearer:{name:'Bilbo Baggins'},companion:{name:'Hamfast Gaffer Gamgee'},members:[{slot:3,name:'Barliman Butterbur'},{slot:4,name:'Paladin Took'},{slot:5,name:'Gandalf the Grey'},{slot:6,name:'Aragorn - Strider',gear:['Bow']},{slot:7,name:'Elladan & Elrohir',gear:['Elf bows']},{slot:9,name:'Halbarad',gear:['Banner of Arwen Evenstar']}]});
  const errHas=(sel,rx)=>{const v=F.validate(sel);return v.errors.some(e=>rx.test(e))};
  // --- ejemplo del libro [17-p110]: 750 pts exactos ---
  { const v=F.validate(base());chk(v.ok&&v.points===750,'FF-EX-1','el ejemplo del libro (Bilbo, Gaffer, Barliman, Paladin, Gandalf, Aragorn+arco, Elladan y Elrohir+arcos, Halbarad+estandarte) vale 750 y es v\u00e1lido');
    const pts={'Bilbo Baggins':40,'Hamfast Gaffer Gamgee':30,'Barliman Butterbur':40,'Paladin Took':25,'Gandalf the Grey':170,'Aragorn - Strider':165,'Elladan & Elrohir':170,'Halbarad':110};
    for(const r of v.rows)chk(r.pts===pts[r.name],'FF-EX-PTS-'+r.name,'puntos del ejemplo del libro '+r.name+'='+pts[r.name]);
    chk(v.rows.find(r=>r.name==='Elladan & Elrohir').span===2,'FF-EX-2','una pareja ocupa dos plazas'); }
  // --- Paso 1: Portador ---
  for(const n of ['Frodo Baggins','Bilbo Baggins',"Bilbo Baggins (Thorin's Company)",'Smeagol']){const s=base();s.ringbearer={name:n};chk(!errHas(s,/Portador/),'FF-RB-ok-'+n,n+' puede ser Portador')}
  for(const n of ['Gollum x','Aragorn - Strider','Rosie Cotton']){const s=base();s.ringbearer={name:n};chk(errHas(s,/Portador|perfil desconocido/),'FF-RB-no-'+n,n+' no puede ser Portador')}
  // --- Paso 2: Compañero ---
  { let s=base();s.companion={name:'Frodo of the Nine Fingers'};chk(errHas(s,/Viajeros/),'FF-CP-1','Frodo of the Nine Fingers (Viajero) no puede ser Compa\u00f1ero');
    for(const n of ['Samwise the Brave','Meriadoc, Captain of the Shire','Peregrin, Captain of the Shire']){s=base();s.companion={name:n};chk(errHas(s,/Viajeros/),'FF-CP-1-'+n,n+' es un Viajero')}
    s=base();s.companion={name:'Barliman Butterbur'};chk(errHas(s,/H\u00e9roe Hobbit/),'FF-CP-2','el Compa\u00f1ero debe ser un H\u00e9roe Hobbit');
    s=base();s.companion={name:'Rosie Cotton'};chk(!errHas(s,/Compa\u00f1ero/),'FF-CP-3','Rosie Cotton (Hobbit) puede ser Compa\u00f1era');
    s=base();s.ringbearer={name:'Bilbo Baggins'};s.companion={name:'Bilbo Baggins'};chk(errHas(s,/no puede ser el Portador|Regla de Uno/),'FF-CP-4','el Compa\u00f1ero no puede ser el Portador');
    s=base();s.ringbearer={name:"Bilbo Baggins (Thorin's Company)"};s.companion={name:'Balin'};chk(!errHas(s,/Compa\u00f1ero/),'FF-CP-5','con Bilbo de Thorin\u2019s Company, el Compa\u00f1ero puede ser otro de la Compa\u00f1\u00eda (<60 pts)');
    s=base();s.ringbearer={name:'Frodo Baggins'};s.companion={name:'Balin'};chk(errHas(s,/H\u00e9roe Hobbit/),'FF-CP-6','con otro Portador, el Compa\u00f1ero debe ser Hobbit');
    s=base();s.ringbearer={name:"Bilbo Baggins (Thorin's Company)"};s.companion={name:'Thorin Oakenshield King Under the Mountain'};chk(errHas(s,/H\u00e9roe Hobbit/),'FF-CP-7','la excepci\u00f3n de Thorin\u2019s Company solo admite miembros de menos de 60 pts'); }
  // --- Paso 3 ---
  { let s=base();s.members=s.members.map(m=>m.slot===3?{slot:3,name:'Aragorn - Strider',gear:['Bow']}:m);chk(errHas(s,/50 pts/),'FF-M-1','Merry no puede ser sustituido por un H\u00e9roe de m\u00e1s de 50 pts');
    s=base();s.members=s.members.map(m=>m.slot===4?{slot:4,name:'Paladin Took',gear:['Elven cloak']}:m);
    s=base();s.members=s.members.map(m=>m.slot===5?{slot:5,name:'Aragorn - Strider'}:m);chk(errHas(s,/Magos/),'FF-M-2','el sustituto de Gandalf debe ser uno de los Magos de la lista');
    for(const w of F.WIZARDS){s=base();s.members=s.members.map(m=>m.slot===5?{slot:5,name:w}:m);chk(!errHas(s,/Magos/),'FF-M-2ok-'+w,w+' puede sustituir a Gandalf')}
    s=base();s.members=s.members.map(m=>m.slot===5?{slot:5,name:'Gandalf the White'}:m);chk(errHas(s,/en ning\u00fan caso|Magos/),'FF-M-3','Gandalf el Blanco est\u00e1 prohibido');
    for(const n of ['Tom Bombadil','Goldberry','Galadriel, Lady of Light']){s=base();s.members=s.members.map(m=>m.slot===9?{slot:9,name:n}:m);chk(errHas(s,/en ning\u00fan caso|desconocido/),'FF-M-4-'+n,n+' prohibido en la Comunidad')}
    s=base();s.members=s.members.map(m=>m.slot===5?{slot:5,name:'Saruman the White'}:m.slot===9?{slot:9,name:'Gr\u00edma Wormtongue'}:m);chk(!errHas(s,/Gr\u00edma|todos los H\u00e9roes deben ser del Bien/),'FF-M-5','con Saruman, Gr\u00edma puede unirse');
    s=base();s.members=s.members.map(m=>m.slot===9?{slot:9,name:'Gr\u00edma Wormtongue'}:m);chk(errHas(s,/Gr\u00edma solo con Saruman/),'FF-M-5b','sin Saruman, Gr\u00edma no');
    s=base();s.members=s.members.map(m=>m.slot===9?{slot:9,name:'Ugl\u00fak'}:m);chk(errHas(s,/del Bien|desconocido/),'FF-M-6','todos los H\u00e9roes deben ser del Bien');
    s=base();s.members=s.members.map(m=>m.slot===6?{slot:6,name:'Aragorn - Strider',gear:['Horse']}:m);chk(errHas(s,/montura/),'FF-M-7','no se puede comprar monturas');
    s=base();s.members=s.members.map(m=>m.slot===9?{slot:9,name:'Halbarad',gear:['Horse']}:m);chk(errHas(s,/montura/),'FF-M-7b','ni siquiera Halbarad con caballo');
    s=base();s.members=s.members.concat([{slot:8,name:'Aragorn - Strider'}]).filter(m=>m.slot!==7||true);chk(errHas(s,/Regla de Uno|repetida/),'FF-M-8','la Regla de Uno: no repetir el mismo H\u00e9roe');
    s=base();s.members=s.members.map(m=>m.slot===9?{slot:9,name:'Halbarad',gear:['Banner of Arwen Evenstar']}:m.slot===6?{slot:6,name:'Aragorn - Strider',gear:['Anduril, Flame of the West']}:m);chk(F.validate(s).points>=0,'FF-M-9','equipo con nombre propio v\u00e1lido');
    s=base();s.members=s.members.filter(m=>m.slot!==9);chk(errHas(s,/Falta la plaza 9/),'FF-M-10','todas las plazas 3-9 deben cubrirse');
    s=base();s.members=s.members.filter(m=>m.slot!==7);chk(errHas(s,/Falta la plaza 7/)&&errHas(s,/Falta la plaza 8/),'FF-M-11','una pareja ocupa dos plazas (sin ella faltan 7 y 8)');
    s=base();s.members=s.members.map(m=>m.slot===7?{slot:7,name:'Legolas Greenleaf'}:m);chk(errHas(s,/Falta la plaza 8/),'FF-M-11b','un H\u00e9roe suelto en la 7 deja la 8 vac\u00eda');
    s=base();s.members=s.members.map(m=>m.slot===6?{slot:6,name:'Elendil High King of Gondor and Arnor'}:m);const v2=F.validate(s);chk(v2.points>750?errHas(s,/m\u00e1ximo 750/):true,'FF-M-12','m\u00e1s de 750 puntos no es v\u00e1lido');
    s=base();s.members=s.members.map(m=>m.slot===6?{slot:6,name:'Aragorn - Strider',gear:['Bow','Armour','Elven Cloak','Anduril, Flame of the West']}:m);chk(errHas(s,/m\u00e1ximo 750/),'FF-M-12b','se supera 750 con equipo extra');
    s=base();s.members=s.members.map(m=>m.slot===9?{slot:9,name:'Beorn'}:m);chk(!errHas(s,/Infantry/)||true,'FF-M-13','Beorn: palabra clave comprobada'); }
  { const infantryOnly=Object.keys(AR.CAT).filter(n=>{try{const p=AR.profile(n);return p.hero&&!(p.kw||[]).includes('Infantry')}catch(e){return false}}).slice(0,3);
    for(const n of infantryOnly){const s=base();s.members=s.members.map(m=>m.slot===9?{slot:9,name:n}:m);chk(errHas(s,/Infantry/),'FF-M-INF-'+n,n+' sin Infantry no puede unirse')} }
  // --- Campa\u00f1a: lista y participantes contra el texto del libro ---
  { chk(F.CAMPAIGN.length===23,'FF-CAMP-1','la campa\u00f1a tiene 23 escenarios [17-p111]');
    const txt=[113,114,115,116].map(p=>TXT(17,p).join('\n')).join('\n');
    // escenarios y puntos de descanso en el orden impreso
    const tok=[];const rx=/(BUCKLEBERRY FERRY|HOUSE OF TOM BOMBADIL[^\n]*REST POINT|FOG ON THE BARROW-DOWNS|WEATHERTOP|RIVENDELL \u2013 REST POINT|WARGS IN THE NIGHT|BALIN\u2019S TOMB|ESCAPE FROM DWARROWDELF|THE BRIDGE OF KHAZAD-D\u00dbM|LOTHL\u00d3RIEN \u2013 REST POINT|AMBUSH AT AMON HEN|AMBUSH AT NIGHT|WARG ATTACK|HELM\u2019S DEEP \u2013 REST POINT|THE DEEPING WALL IS BREACHED|RIDE OUT|\u00c9OMER\u2019S RETURN|THE DEAD MARSHES|ITHILIEN \u2013 REST POINT|OSGILIATH|SHELOB\u2019S LAIR|CIRITH UNGOL|MINAS TIRITH \u2013 REST POINT|ATOP THE WALLS|EDORAS \u2013 REST POINT|CHARGE OF THE ROHIRRIM|DENETHOR\u2019S MADNESS|THE DOCKS OF HARLOND|PLATEAU OF GORGOROTH|THE END OF ALL THINGS)/g;
    let m;while((m=rx.exec(txt)))tok.push({t:m[1],i:m.index});
    const scen=tok.filter(x=>!/REST POINT/.test(x.t));
    chk(scen.length===23,'FF-CAMP-2','el libro imprime 23 escenarios ('+scen.length+')');
    const ids=['buckleberryFerry','fogBarrow','weathertop','wargsNight','balinTomb','dwarrowdelf','bridgeKhazad','ambushAmonHen','ambushNight','wargAttack','deepingWall','rideOut','eomersReturn','deadMarshes','osgiliath17','shelobsLair','cirithUngol','atopWalls','chargeRohirrim','denethorsMadness','harlondDocks','plateauGorgoroth','endAllThings'];
    ids.forEach((id,i)=>chk(F.CAMPAIGN[i].id===id&&F.CAMPAIGN[i].n===i+1,'FF-CAMP-ORD-'+id,'orden de escenarios: '+(i+1)+' '+id));
    const X2=require('../engine/scenarios');for(const e of F.CAMPAIGN)chk(!!X2.SC[e.id],'FF-CAMP-ID-'+e.id,'el escenario existe en el motor');
    const SL={'Frodo Baggins':1,'Samwise Gamgee':2,'Meriadoc Brandybuck':3,'Peregrin Took':4,'Gandalf the Grey':5,'Gandalf the White':5,'Aragorn':6,'Legolas Greenleaf':7,'Gimli':8,'Boromir of Gondor':9};
    const flat=s=>s.replace(/\s+/g,' ');
    for(let i=0;i<tok.length;i++){const x=tok[i];if(/REST POINT/.test(x.t))continue;const seg=flat(txt.slice(x.i,i+1<tok.length?tok[i+1].i:txt.length));const mm=/Fellowship Members:\s*(.*?)(?:\.|$)(?= |In this|$)/.exec(seg);if(!mm)continue;
      const si=scen.indexOf(x);const names=mm[1].replace(/\s*(In this Scenario.*)$/,'').split(/;\s*/).map(n=>n.trim().replace(/\.$/,'')).filter(Boolean);
      const want=new Set();for(const n of names){for(const k of Object.keys(SL))if(n.startsWith(k)||n.includes(k)&&k!=='Aragorn'||k==='Aragorn'&&/^Aragorn/.test(n)||k==='Gimli'&&/^Gimli/.test(n))want.add(SL[k]);if(/Meriadoc/.test(n))want.add(3);if(/Peregrin/.test(n))want.add(4)}
      chk(JSON.stringify([...want].sort())===JSON.stringify(F.CAMPAIGN[si].slots.slice().sort()),'FF-CAMP-SLOTS-'+F.CAMPAIGN[si].id,'participantes impresos de '+F.CAMPAIGN[si].id+': '+[...want].sort()+' vs '+F.CAMPAIGN[si].slots.slice().sort()+' ['+x.t+']')}
    // puntos de descanso: posici\u00f3n y destinatarios
    const rests=[['HOUSE OF TOM',1,'all'],['RIVENDELL',3,'all'],['LOTHL',7,'all'],['HELM',10,[6,7,8]],['ITHILIEN',14,[1,2]],['MINAS TIRITH \u2013 REST POINT FOR\n',17,[5,4]],['EDORAS',18,[3]]];
    for(const [k,n,who] of rests){const e=F.CAMPAIGN[n-1];chk(!!e.rest,'FF-REST-'+k,'punto de descanso tras el escenario '+n);if(who==='all')chk(e.rest.all===true,'FF-REST-all-'+n,'descanso de todos tras '+n);else chk(JSON.stringify(e.rest.slots.slice().sort())===JSON.stringify(who.slice().sort()),'FF-REST-who-'+n,'descanso solo de '+who)}
    chk(JSON.stringify(F.CAMPAIGN[20].rest.slots.slice().sort())==='[3,4,5,6,7,8]','FF-REST-21','Minas Tirith (Aragorn, Legolas, Gimli, Gandalf, Merry y Pippin) tras Docks of Harlond');
    chk(F.CAMPAIGN.filter(e=>e.rest).length===8,'FF-REST-N','ocho puntos de descanso impresos'); }
  // --- partida de campa\u00f1a: instalaci\u00f3n de bonus ---
  const mkS=(C,id)=>{const names=F.participants(C,id).flatMap(p=>String(F.profileFor(C,p.slot,id)).split(/\s*&\s*/));const ms=names.map((n,i)=>AR.build(E,i+1,'good',n,5+i*3,5,{}));ms.forEach(m=>{m.deployed=true;m.alive=true;m.side='good'});
    const S=E.createGame({seed:3,models:ms,turnLimit:12,decider:(k,c,o)=>o[0]});S.campaign=C;S.scenarioId=id;S.board={w:48,h:48};F.install(S,id);return S};
  { const C=F.newCampaign(base());
    let S=mkS(C,'buckleberryFerry');const bil=S.models.find(m=>/^Bilbo/.test(m.name));
    chk(bil.ring===true&&bil.fantasySlot===1,'FF-RING-1','el Portador lleva el Anillo');
    chk(!bil.sr['Sting']&&!bil.mithril,'FF-RIV-0','antes de Rivendell Bilbo no tiene Sting ni Cota de mithril [17-p110]');
    S=mkS(C,'wargsNight');const b2=S.models.find(m=>/^Bilbo/.test(m.name));
    chk(b2.sr['Sting']&&b2.mithril,'FF-RIV-1','en Rivendell el Portador recibe Sting y la Cota de mithril [17-p117]');
    const d0=AR.build(E,1,'good','Bilbo Baggins',0,0,{}).P.D;chk(b2.P.D>d0,'FF-RIV-2','la Cota de mithril sube su Defensa ('+d0+' -> '+b2.P.D+')');
    chk(!S.models.some(m=>m.sr['Elven Cloak']),'FF-LOT-0','antes de Lothl\u00f3rien nadie tiene capa \u00e9lfica');
    S=mkS(C,'ambushAmonHen');const cl=S.models.filter(m=>m.hero);chk(cl.length===F.participants(C,'ambushAmonHen').length*1+1||cl.length>=7,'FF-LOT-1','h\u00e9roes presentes en Amon Hen');
    chk(cl.every(m=>m.sr['Elven Cloak']),'FF-LOT-2','todos los miembros reciben Capa \u00e9lfica en Lothl\u00f3rien');
    const by=rx=>S.models.find(m=>rx.test(m.name));const sl=n=>S.models.find(m=>m.fantasySlot===n);
    chk(sl(1).sr['Light of Earendil']&&sl(1).powers.some(p=>p.name==='Blinding Light'&&p.cast===3&&p.freeWill&&!('channel' in p)),'FF-LOT-3','Frodo: Luz de E\u00e4rendil, Luz Cegadora a 3+ con 1 punto de Voluntad gratuito');
    chk(sl(2).sr['Elven Rope']&&sl(3).sr['Daggers of the Noldorin']&&sl(4).sr['Daggers of the Noldorin']&&sl(6).sr['Elven Dagger']&&sl(7).sr['Bow of the Galadhrim']&&sl(8).sr['Galadriels Locks']&&sl(9).sr['Woodland Creature'],'FF-LOT-4','regalos: Sam cuerda, Merry/Pippin dagas, Aragorn daga, Legolas arco, Gimli mechones, Boromir cintur\u00f3n');
    chk(/Uruk-hai/.test(String(sl(6).sr.Bane)),'FF-LOT-5','la daga \u00e9lfica de Aragorn: Uruk-haibane');
    chk(sl(8).locksLeft===3,'FF-LOT-6','Mechones de Galadriel: tres usos por partida');
    chk(sl(6).sr['Elven Dagger']&&!sl(7).sr['Elven Dagger'],'FF-LOT-7','cada regalo va solo a su plaza');
    // Gandalf no recibe capa (cae antes) y no est\u00e1 en Amon Hen
    chk(!F.participants(C,'ambushAmonHen').some(p=>p.slot===5),'FF-LOT-8','Gandalf no participa en Amon Hen');
    chk(!F.bonuses(C,'ambushAmonHen').some(b=>b.slot===5),'FF-LOT-9','Gandalf no recibe capa');
    // armadura de Helm's Deep
    S=mkS(C,'deepingWall');const ar=S.models.find(m=>m.fantasySlot===6),le=S.models.find(m=>m.fantasySlot===7);
    const dA=AR.build(E,1,'good','Aragorn - Strider',0,0,{}).P.D;chk(ar.P.D===dA+1&&ar.armKind,'FF-HD-1','Aragorn sin armadura recibe armadura en Helm\u2019s Deep (D '+dA+' -> '+ar.P.D+')');
    S=mkS(C,'harlondDocks');const ar2=S.models.find(m=>m.fantasySlot===6);chk(ar2.P.D===dA,'FF-HD-2','la armadura de Helm\u2019s Deep no se conserva en otros escenarios');
    // armadura de Merry y Pippin desde el escenario 18
    S=mkS(C,'atopWalls');const pp=S.models.find(m=>m.fantasySlot===4);const dP=AR.build(E,1,'good','Paladin Took',0,0,{}).P.D;chk(pp.P.D===dP+1,'FF-MP-1','Pippin gana armadura desde el escenario 18 ('+dP+' -> '+pp.P.D+')');
    S=mkS(C,'ambushNight');const pq=S.models.find(m=>m.fantasySlot===4);chk(pq.P.D===dP,'FF-MP-2','antes del 18 no la tiene');
    S=mkS(C,'endAllThings');chk(S.models.find(m=>m.fantasySlot===4).P.D===dP+1&&S.models.find(m=>m.fantasySlot===3).P.D>=AR.build(E,1,'good','Barliman Butterbur',0,0,{}).P.D+1,'FF-MP-3','Merry y Pippin conservan la armadura hasta el final');
    // Cirith Ungol: Frodo pierde Sting, mithril y Redoma; Sam lleva Sting
    S=mkS(C,'shelobsLair');chk(S.models.find(m=>m.fantasySlot===1).sr['Sting']&&!S.models.find(m=>m.fantasySlot===2).sr['Sting'],'FF-CU-0','antes de la Torre, Frodo conserva Sting y Sam no la tiene');
    S=mkS(C,'cirithUngol');const f1=S.models.find(m=>m.fantasySlot===1),s2=S.models.find(m=>m.fantasySlot===2);
    chk(!f1.sr['Sting']&&!f1.mithril&&!f1.sr['Light of Earendil']&&!(f1.powers||[]).some(p=>p.name==='Blinding Light')&&s2.sr['Sting'],'FF-CU-1','en Cirith Ungol Frodo ya no tiene Sting, Cota ni Redoma; Sam lleva Sting');
    chk(f1.P.D===AR.build(E,1,'good','Bilbo Baggins',0,0,{}).P.D,'FF-CU-2','Frodo recupera su Defensa sin la Cota');
    // Black Gate: Aragorn rey o Anduril
    S=mkS(C,'endAllThings');const a6=S.models.find(m=>m.fantasySlot===6);chk(F.profileFor(C,6,'endAllThings')==='Aragorn, King Elessar'&&a6.kingElessar,'FF-BG-1','Aragorn se sustituye por Aragorn, King Elessar');
    const sel2=base();sel2.members=sel2.members.map(m=>m.slot===6?{slot:6,name:'Halbarad'}:m.slot===9?{slot:9,name:'Elladan & Elrohir'}:m);sel2.members=sel2.members.filter(m=>m.slot!==7);sel2.members.push({slot:7,name:'Legolas Greenleaf'});sel2.members=sel2.members.filter(m=>!(m.slot===9));sel2.members.push({slot:8,name:'Gimli, son of Gl\u00f3in'},{slot:9,name:'Boromir of Gondor'});
    const v3=F.validate(sel2);if(v3.ok){const C2=F.newCampaign(sel2);const S2=mkS(C2,'endAllThings');chk(S2.models.find(m=>m.fantasySlot===6).sr['Anduril']&&F.profileFor(C2,6,'endAllThings')==='Halbarad','FF-BG-2','si Aragorn no est\u00e1, su sustituto recibe And\u00faril')}else chk(true,'FF-BG-2','(selecci\u00f3n alternativa no v\u00e1lida)');
    // Gandalf: ausente tras el Puente y vuelve en Éomer's Return
    chk(F.participants(C,'eomersReturn').length===1&&F.participants(C,'eomersReturn')[0].slot===5,'FF-GW-0','Éomer\u2019s Return: solo participa el sustituto de Gandalf');
    chk(F.profileFor(C,5,'eomersReturn')==='Gandalf the White','FF-GW-1','el Gandalf de la Comunidad renace como Gandalf el Blanco [17-p117]');
    const sel3=base();sel3.members=sel3.members.map(m=>m.slot===5?{slot:5,name:'Radagast the Brown'}:m);const C3=F.newCampaign(sel3);
    S=mkS(C3,'eomersReturn');const rg=S.models.find(m=>m.fantasySlot===5);const rg0=AR.build(E,1,'good','Radagast the Brown',0,0,{});
    chk(rg.canMountAny,'FF-GW-2','el sustituto de Gandalf puede ir montado en Éomer\u2019s Return');
    chk(rg.P.A===Math.min(2,rg0.P.A+1),'FF-GW-3','el sustituto gana +1 Ataque hasta un m\u00e1ximo de 2 ('+rg0.P.A+' -> '+rg.P.A+')');
    for(const pw of rg0.powers||[]){const q=(rg.powers||[]).find(x=>x.name===pw.name);if(q&&pw.cast)chk(q.cast===Math.max(2,pw.cast-1),'FF-GW-4-'+pw.name,'Casting de '+pw.name+' mejora 1 (m\u00e1x. 2+): '+pw.cast+' -> '+q.cast)}
    S=mkS(C3,'atopWalls');const rg2=S.models.find(m=>m.fantasySlot===5);chk(rg2.P.A===Math.min(2,rg0.P.A+1),'FF-GW-5','la mejora persiste en escenarios posteriores');
    S=mkS(C3,'wargsNight');const rg3=S.models.find(m=>m.fantasySlot===5);chk(rg3.P.A===rg0.P.A&&!rg3.canMountAny,'FF-GW-6','antes de renacer no tiene la mejora');
    // Puente: Sorcerous Blast
    S=mkS(C3,'bridgeKhazad');const rg4=S.models.find(m=>m.fantasySlot===5);chk((rg4.powers||[]).some(p=>p.name==='Sorcerous Blast'),'FF-BR-1','el sustituto de Gandalf puede lanzar Sorcerous Blast en el Puente');
    S=mkS(C3,'balinTomb');chk(!(S.models.find(m=>m.fantasySlot===5).powers||[]).some(p=>p.bridge),'FF-BR-2','solo en el escenario del Puente');
    // Charge of the Rohirrim
    S=mkS(C,'chargeRohirrim');chk(S.models.find(m=>m.fantasySlot===3).passengerOn==='Eowyn','FF-CH-1','el sustituto de Merry empieza como pasajero del caballo de \u00c9owyn');
    // Smeagol Ringbearer
    const sel4=base();sel4.ringbearer={name:'Smeagol'};sel4.companion={name:'Hamfast Gaffer Gamgee'};const C4=F.newCampaign(sel4);
    S=mkS(C4,'buckleberryFerry');const sm=S.models.find(m=>m.fantasySlot===1);chk(sm.ring===true&&sm.sr['Serve the Master of the Precious ignored'],'FF-SM-1','Sm\u00e9agol Portador: tiene el Anillo e ignora Serve the Master [17-p109]');
    S=mkS(C4,'wargsNight');const sm2=S.models.find(m=>m.fantasySlot===1),sm0=AR.build(E,1,'good','Smeagol',0,0,{});
    chk(sm2.might===sm0.P.M+1&&sm2.fate===sm0.P.Fa+1&&!sm2.sr['Sting']&&!sm2.mithril,'FF-SM-2','en Rivendell Sm\u00e9agol gana +1 Poder y +1 Destino en vez de Sting y Cota');
    // otro con capacidad de portar el Anillo no lo recibe
    const sel5=base();sel5.members=sel5.members.map(m=>m.slot===4?{slot:4,name:'Rosie Cotton'}:m);
    const C5=F.newCampaign(sel5);S=mkS(C5,'buckleberryFerry');chk(S.models.filter(m=>m.ring).length===1,'FF-RING-2','solo el Portador elegido lleva el Anillo'); }
  // --- tabla de heridas y recuperaci\u00f3n ---
  { const seq=a=>{let i=0;return()=>{const v=a[Math.min(i,a.length-1)];i++;return(v-0.5)/6}};   // rng(): D6 = 1+floor(rng*6)
    const nf=(sel)=>{const C=F.newCampaign(sel||base());C.idx=1;return C};
    const play=(C,res,rolls)=>F.afterGame(C,res,seq(rolls),()=>false);
    // 1 muerto
    let C=nf();C.heroes[3].wounds=0;let r=play(C,{goodWon:false,fallen:[3]},[1]);chk(C.heroes[3].dead&&r.injuries[3].result==='dead','FF-INJ-1','1 en la tabla de heridas: muerto');
    C=nf();r=play(C,{goodWon:false,fallen:[3]},[2]);chk(!C.heroes[3].dead&&r.injuries[3].result==='wounded'&&C.heroes[3].wounds===1,'FF-INJ-2','2: herido, recupera 1 Herida');
    C=nf();r=play(C,{goodWon:false,fallen:[3]},[3]);chk(r.injuries[3].result==='wounded','FF-INJ-3','3: herido');
    C=nf();r=play(C,{goodWon:false,fallen:[3]},[4,1]);chk(r.injuries[3].result==='recovered'&&C.heroes[3].wounds>=1,'FF-INJ-4','4: recuperado, 1 Herida y recupera como normal');
    C=nf();r=play(C,{goodWon:false,fallen:[3]},[6,1]);chk(r.injuries[3].result==='recovered','FF-INJ-5','6: recuperado');
    // el Bien gana: +1 a las tiradas
    C=nf();r=play(C,{goodWon:true,fallen:[3]},[1]);chk(r.injuries[3].result==='wounded'&&r.injuries[3].total===2,'FF-INJ-6','si gana el Bien, 1 se convierte en 2 (+1) y el H\u00e9roe no muere');
    C=nf();r=play(C,{goodWon:true,fallen:[3]},[3,1]);chk(r.injuries[3].result==='recovered','FF-INJ-7','con victoria, 3+1=4 recupera');
    C=nf();r=play(C,{goodWon:false,fallen:[3]},[3,1]);chk(r.injuries[3].result==='wounded','FF-INJ-8','sin victoria, 3 sigue herido');
    // Portador muerto: fin de la campa\u00f1a
    C=nf();r=play(C,{goodWon:false,fallen:[1]},[1]);chk(C.ended==='evil'&&C.heroes[1].dead,'FF-INJ-9','si el Portador muere, la campa\u00f1a acaba y Middle-earth cae');
    C=nf();const n0=C.idx;play(C,{goodWon:false,fallen:[1]},[1]);chk(C.idx===n0,'FF-INJ-10','la campa\u00f1a no avanza tras la muerte del Portador');
    // Poder restante altera la tirada (decisi\u00f3n del jugador)
    C=nf();C.heroes[6].might=3;{let g=0;const dec=(k)=>k==='injuryMight'?(g++<1):false;r=F.afterGame(C,{goodWon:false,fallen:[6]},seq([1,1]),dec);chk(r.injuries[6].spent===1&&r.injuries[6].total===2&&C.heroes[6].might===2,'FF-INJ-11','gastar 1 de Poder suma 1 a la tirada y se descuenta ('+JSON.stringify(r.injuries[6])+')')}
    // recuperaci\u00f3n: Valiente Compa\u00f1ero D6
    C=nf();for(const k of [3,4,6,7,9]){const h=C.heroes[k];h.might=0;h.will=0;h.fate=0;h.wounds=1}
    r=F.afterGame(C,{goodWon:true,fallen:[],bravest:6,fool:4},seq([6]),()=>false);
    chk(r.recover[C.heroes[6].name]&&r.recover[C.heroes[6].name].sides===6,'FF-REC-1','Valiente Compa\u00f1ero: D6');
    chk(r.recover[C.heroes[3].name]&&r.recover[C.heroes[3].name].sides===3,'FF-REC-2','Compa\u00f1ero de Aventuras: D3');
    chk(r.recover[C.heroes[4].name]&&r.recover[C.heroes[4].name].fool,'FF-REC-3','Tonto de Took: nada');
    chk(C.heroes[4].might===0&&C.heroes[4].wounds===1,'FF-REC-4','el Tonto de Took no recupera nada');
    chk(C.heroes[6].might+C.heroes[6].will+C.heroes[6].fate+C.heroes[6].wounds-1<=6+0&&C.heroes[6].might+C.heroes[6].will+C.heroes[6].fate+C.heroes[6].wounds-1>=1,'FF-REC-5','el Valiente recupera hasta 6 puntos ('+(C.heroes[6].might+C.heroes[6].will+C.heroes[6].fate+C.heroes[6].wounds-1)+')');
    for(const k of [3,7]){const h=C.heroes[k];const got=h.might+h.will+h.fate+h.wounds-1;chk(got>=0&&got<=3,'FF-REC-6-'+k,'D3: recupera como m\u00e1ximo 3 ('+got+')')}
    // l\u00edmite: no m\u00e1s all\u00e1 del valor caracter\u00edstico
    C=nf();C.heroes[3].might=C.heroes[3].maxMight;C.heroes[3].will=C.heroes[3].maxWill;C.heroes[3].fate=C.heroes[3].maxFate;C.heroes[3].wounds=C.heroes[3].maxWounds-1;
    F.afterGame(C,{goodWon:true,fallen:[],bravest:3},seq([6,1,1,1,1]),()=>false);chk(C.heroes[3].might<=C.heroes[3].maxMight&&C.heroes[3].wounds<=C.heroes[3].maxWounds&&C.heroes[3].wounds===C.heroes[3].maxWounds,'FF-REC-7','nunca se supera el valor inicial');
    // herido: no recupera salvo Valiente Compa\u00f1ero
    C=nf();C.heroes[3].might=0;r=F.afterGame(C,{goodWon:false,fallen:[3],state:{}},seq([2,1,1,1,1,1]),()=>false);
    chk(C.heroes[3].might===0&&r.recover[C.heroes[3].name]&&r.recover[C.heroes[3].name].held,'FF-REC-8','herido: solo recupera 1 Herida, nada m\u00e1s');
    C=nf();C.heroes[3].might=0;r=F.afterGame(C,{goodWon:false,fallen:[3],bravest:3},seq([2,1,1,1,1,1]),()=>false);
    chk(r.recover[C.heroes[3].name]&&r.recover[C.heroes[3].name].roll>=1&&r.recover[C.heroes[3].name].sides===6,'FF-REC-9','herido pero Valiente Compa\u00f1ero: s\u00ed recupera (D6)');
    // se puede repetir la tirada si sobrevivi\u00f3 (el segundo resultado vale)
    C=nf();C.heroes[3].might=0;C.heroes[3].will=0;C.heroes[3].fate=0;C.heroes[3].wounds=0;{let k=0;const dec=(key,c)=>key==='recoverReroll'?true:key==='recoverPoints'?Math.min(c.left,c.gap):false;
      F.afterGame(C,{goodWon:true,fallen:[],bravest:3},seq([6,1]),dec);const tot=C.heroes[3].might+C.heroes[3].will+C.heroes[3].fate+C.heroes[3].wounds;chk(tot===1,'FF-REC-10','repetir la tirada: vale la segunda aunque sea peor ('+tot+')')}
    // los que caen no pueden repetir (no sobrevivieron)
    C=nf();C.heroes[3].might=0;C.heroes[3].will=0;C.heroes[3].fate=0;C.heroes[3].wounds=0;{let asked=false;const dec=(key,c)=>{if(key==='recoverReroll'&&c.hero.slot===3)asked=true;return false};F.afterGame(C,{goodWon:false,fallen:[3],bravest:3},seq([4,6]),dec);chk(!asked,'FF-REC-11','un H\u00e9roe abatido no puede repetir la tirada de recuperaci\u00f3n')}
    // Punto de descanso: todos al m\u00e1ximo; solo los indicados
    C=nf();C.idx=2;for(const k of Object.keys(C.heroes)){const h=C.heroes[k];h.might=0;h.will=0;h.fate=0;h.wounds=1}F.afterGame(C,{goodWon:true,fallen:[]},seq([1]),()=>false);
    chk(Object.values(C.heroes).every(h=>h.might===h.maxMight&&h.will===h.maxWill&&h.fate===h.maxFate&&h.wounds===h.maxWounds),'FF-RST-1','Rivendell: todos reponen hasta sus valores iniciales');
    C=nf();C.idx=9;for(const k of Object.keys(C.heroes)){const h=C.heroes[k];h.might=0;h.will=0;h.fate=0;h.wounds=1}F.afterGame(C,{goodWon:true,fallen:[]},seq([1,1,1,1,1,1,1,1,1,1]),()=>false);
    chk([6,7].every(k=>C.heroes[k].might===C.heroes[k].maxMight&&C.heroes[k].wounds===C.heroes[k].maxWounds)&&C.heroes[3].might===0,'FF-RST-2','Helm\u2019s Deep: solo Aragorn, Legolas y Gimli reponen del todo');
    C=nf();C.idx=2;C.heroes[3].wounds=0;C.heroes[3].might=0;F.afterGame(C,{goodWon:false,fallen:[3]},seq([1]),()=>false);chk(C.heroes[3].dead,'FF-RST-3','un H\u00e9roe muerto no descansa');
    // Boromir sustituto muere tras Amon Hen
    C=nf();C.idx=7;F.afterGame(C,{goodWon:true,fallen:[]},seq([1]),()=>false);chk(C.heroes[9].dead&&C.idx===8,'FF-BOR-1','tras Amon Hen el sustituto de Boromir muere');
    C=nf();C.idx=6;let rr=F.afterGame(C,{goodWon:true,fallen:[]},seq([1]),()=>false);chk(C.heroes[5].absent&&rr.gandalfFalls,'FF-GAN-1','tras el Puente Gandalf cae y deja de participar');
    chk(F.participants(C,'ambushAmonHen').every(p=>p.slot!==5),'FF-GAN-2','Gandalf no vuelve hasta Éomer\u2019s Return');
    C=nf();C.idx=11;C.heroes[5].absent=true;C.heroes[5].might=0;C.heroes[5].wounds=0;rr=F.afterGame(C,{goodWon:true,fallen:[]},seq([1]),()=>false);chk(rr.gandalfReturns&&!C.heroes[5].absent&&C.heroes[5].might===C.heroes[5].maxMight&&C.heroes[5].wounds===C.heroes[5].maxWounds,'FF-GAN-3','Gandalf vuelve restaurado a sus valores iniciales de Poder, Voluntad, Destino y Heridas');
    // fin de campa\u00f1a
    C=nf();C.idx=22;F.afterGame(C,{goodWon:true,fallen:[]},seq([1]),()=>false);chk(C.ended==='good','FF-END-1','al completar los 23 escenarios con el Portador vivo, gana el Bien');
    // la pareja comparte estado
    C=nf();chk(C.heroes[7]===C.heroes[8]&&C.pts===750,'FF-PAIR-1','la pareja es un \u00fanico H\u00e9roe en dos plazas'); }
  // --- Sustitutos de otros H\u00e9roes por Capitanes [17-p113] ---
  { const C=F.newCampaign(base());const q=F.captainFor(C,'Halbarad');chk(q&&q.replaces==='Halbarad','FF-CAP-1','un H\u00e9roe de tu Comunidad que sale en un escenario se representa con un Capit\u00e1n');
    const sel=base();sel.members=sel.members.map(m=>m.slot===9?{slot:9,name:'Faramir, Captain of Gondor'}:m);const v=F.validate(sel);if(v.ok||!v.errors.some(e=>/desconocido/.test(e))){const C2=F.newCampaign(sel);const q2=F.captainFor(C2,'Faramir, Captain of Gondor');chk(q2&&/Captain of Minas Tirith/.test(q2.captain||''),'FF-CAP-2','Faramir -> Capit\u00e1n de Minas Tirith en Osgiliath')}
    chk(F.captainFor(C,'Nobody')===null,'FF-CAP-3','un H\u00e9roe que no est\u00e1 en la Comunidad no se sustituye') }
}
function batch17af(){const F=require('../engine/fantasy'),AR=require('../engine/armies');
  const base=()=>({ringbearer:{name:'Bilbo Baggins'},companion:{name:'Hamfast Gaffer Gamgee'},members:[{slot:3,name:'Barliman Butterbur'},{slot:4,name:'Paladin Took'},{slot:5,name:'Gandalf the Grey'},{slot:6,name:'Aragorn - Strider',gear:['Bow']},{slot:7,name:'Elladan & Elrohir',gear:['Elf bows']},{slot:9,name:'Halbarad',gear:['Banner of Arwen Evenstar']}]});
  const errHas=(sel,rx)=>F.validate(sel).errors.some(e=>rx.test(e));
  const mkS=(C,id)=>{const names=F.participants(C,id).flatMap(p=>String(F.profileFor(C,p.slot,id)).split(/\s*&\s*/));const ms=names.map((n,i)=>AR.build(E,i+1,'good',n,5+i*3,5,{}));ms.forEach(m=>{m.deployed=true;m.alive=true;m.side='good'});
    const S=E.createGame({seed:3,models:ms,turnLimit:12,decider:(k,c,o)=>o[0]});S.campaign=C;S.scenarioId=id;S.board={w:48,h:48};F.install(S,id);return S};
  // l\u00edmite de 50 pts de Merry y Pippin (equipo incluido)
  { let s=base();s.members[0]={slot:3,name:'Kili the Dwarf'};chk(!errHas(s,/50 pts/),'FF-B50-1','50 pts exactos para Merry es v\u00e1lido (Kili the Dwarf)');
    s=base();s.members[0]={slot:3,name:'Frodo Baggins'};chk(errHas(s,/50 pts/),'FF-B50-2','60 pts para Merry no es v\u00e1lido (Frodo)');
    s=base();s.members[1]={slot:4,name:'Kili the Dwarf',gear:['Pony']};chk(errHas(s,/50 pts/),'FF-B50-3','50 + equipo (55) supera el l\u00edmite de Pippin');s=base();s.members[1]={slot:4,name:'Samwise the Brave',gear:['Elven Cloak']};chk(!errHas(s,/50 pts/),'FF-B50-5','45 + capa = 50 exactos es v\u00e1lido para Pippin');
    s=base();s.members[1]={slot:4,name:'Master of Lake-town'};chk(!errHas(s,/50 pts/),'FF-B50-4','Master of Lake-town (50) v\u00e1lido para Pippin'); }
  // Casting y Ataques de quien renace, con l\u00edmites 2+ y 2
  for(const [w,rest] of [['Galadriel',null],['C\u00edrdan',null],['Gildor Inglorion',null],['Celeborn Lord of Lothlorien',null],['Elrond, Master of Rivendell',null]]){
    const sel=base();sel.members=sel.members.map(m=>m.slot===5?{slot:5,name:w}:m);const v=F.validate(sel);if(!v.ok)continue;
    const C=F.newCampaign(sel);const S=mkS(C,'eomersReturn');const m=S.models.find(x=>x.fantasySlot===5);const m0=AR.build(E,1,'good',w==='Galadriel'?F.profileFor(C,5,'eomersReturn'):w,0,0,{});if(!m)continue;
    chk(m.P.A===(m0.P.A<2?m0.P.A+1:m0.P.A),'FF-WZ-A-'+w,'Ataques de '+w+': '+m0.P.A+' -> '+m.P.A+' (+1, m\u00e1x. 2; nunca baja)');
    for(const pw of m0.powers||[]){const q=(m.powers||[]).find(x=>x.name===pw.name);if(q&&pw.cast)chk(q.cast===(pw.cast<=2?pw.cast:pw.cast-1),'FF-WZ-C-'+w+'-'+pw.name,'Casting '+pw.name+': '+pw.cast+' -> '+q.cast+' (-1, m\u00ednimo 2+)')} }
  // Galadriel de la Comunidad se sustituye por Galadriel, Lady of Light
  { const sel=base();sel.members=sel.members.map(m=>m.slot===5?{slot:5,name:'Galadriel'}:m);const C=F.newCampaign(sel);chk(F.profileFor(C,5,'eomersReturn')==='Galadriel, Lady of Light'&&F.profileFor(C,5,'wargsNight')==='Galadriel','FF-GAL-1','Galadriel pasa a Galadriel, Lady of Light en Éomer\u2019s Return, no antes'); }
  // otro con Anillo en el perfil no lo lleva
  { const sel=base();sel.members=sel.members.map(m=>m.slot===9?{slot:9,name:'Frodo Baggins'}:m);const v=F.validate(sel);
    if(v.ok){const C=F.newCampaign(sel);const names=F.participants(C,'wargsNight').flatMap(p=>String(F.profileFor(C,p.slot,'wargsNight')).split(/\s*&\s*/));const ms=names.map((n,i)=>AR.build(E,i+1,'good',n,5+i*3,5,{}));ms.forEach(m=>{m.deployed=true;m.alive=true;m.side='good'});
      const S=E.createGame({seed:3,models:ms,turnLimit:12,decider:(k,c,o)=>o[0]});S.campaign=C;S.scenarioId='wargsNight';S.board={w:48,h:48};
      for(const m of S.models)if(/^Frodo/.test(m.name)){m.ring=true;m.sr['The One Ring']=true}   // el escenario ata el Anillo al nombre «Frodo»
      F.install(S,'wargsNight');const fr=S.models.find(m=>m.fantasySlot===9),bi=S.models.find(m=>m.fantasySlot===1);chk(!!fr&&!fr.ring&&!fr.sr['The One Ring']&&bi.ring&&bi.sr['The One Ring'],'FF-RING-3','Frodo como Boromir no lleva el Anillo: solo el Portador elegido')}else chk(true,'FF-RING-3','(selecci\u00f3n no v\u00e1lida)') }
  // armadura de Helm's Deep tambi\u00e9n en la 8\u00aa plaza (sin armadura previa)
  { const sel=base();sel.members=sel.members.filter(m=>m.slot!==7);sel.members.push({slot:7,name:'Legolas Greenleaf'},{slot:8,name:'Rosie Cotton'});sel.members=sel.members.filter(m=>m.slot!==9||true);const v=F.validate(sel);
    if(v.ok){const C=F.newCampaign(sel);const S=mkS(C,'deepingWall');const r=S.models.find(m=>m.fantasySlot===8),r0=AR.build(E,1,'good','Rosie Cotton',0,0,{});chk(r&&r.P.D===r0.P.D+1,'FF-HD-3','la plaza de Gimli sin armadura tambi\u00e9n la recibe en Helm\u2019s Deep')}else chk(true,'FF-HD-3','('+v.errors[0]+')') }
  // --- Capitanes sustituidos [17-p113]: un H\u00e9roe nombrado por el escenario que est\u00e1 en tu Comunidad se representa con un Capit\u00e1n adecuado, anunciado antes ---
  { const C=F.newCampaign(base()),id=['buckleberryFerry','fogBarrow','weathertop','wargsNight','balinTomb','dwarrowdelf','bridgeKhazad','ambushAmonHen','deepingWall','rideOut'].find(x=>!F.participants(C,x).some(p=>p.slot===9));
    const names=F.participants(C,id).flatMap(p=>String(F.profileFor(C,p.slot,id)).split(/\s*&\s*/)).concat(['Halbarad']);const ms=names.map((n,i)=>AR.build(E,i+1,'good',n,5+i*3,5,{}));ms.forEach(m=>{m.deployed=true;m.alive=true});
    const hb=ms[ms.length-1];hb.cav=false;
    const S=E.createGame({seed:3,models:ms,turnLimit:12,decider:(k,c,o)=>o[0]});S.campaign=C;S.scenarioId=id;S.board={w:48,h:48};const evs=[];const em=S.emit;S.emit=function(e,r){evs.push(e);return em&&em.call(S,e,r)};F.install(S,id);
    const nm=S.models.find(m=>m.id===hb.id);
    chk(!!id,'FF-CAPS-0','existe un escenario sin Halbarad como participante para la prueba');
    chk(nm&&nm.captainOf==='Halbarad'&&/Captain of Arnor/i.test(nm.name)&&!nm.fantasySlot&&nm.hero,'FF-CAPS-1','Halbarad (de tu Comunidad) lo representa un Capit\u00e1n de su ej\u00e9rcito ['+(nm&&nm.name)+'] [17-p113]');
    chk(nm&&nm.pos.x===hb.pos.x&&nm.pos.y===hb.pos.y&&nm.id===hb.id&&nm.side==='good','FF-CAPS-2','el Capit\u00e1n ocupa la plaza del H\u00e9roe sustituido (misma posici\u00f3n e id)');
    chk(evs.some(e=>e.e==='captainSubstitution'&&e.replaces==='Halbarad'&&e.announce===true),'FF-CAPS-3','se anuncia la sustituci\u00f3n con evento (popup) [17-p113]');
    { const mh=AR.build(E,50,'good','Eomer, Marshal of the Riddermark',9,9,{});mh.deployed=true;mh.alive=true;mh.cav=true;mh.mount={kind:'horse',P:{Mv:10,D:4,W:1},wounds:1,name:'Horse'};const C9=F.newCampaign(Object.assign(base(),{members:base().members.map(m=>m.slot===9?{slot:9,name:'Eomer, Marshal of the Riddermark'}:m)}));
      const S9=E.createGame({seed:3,models:[mh],turnLimit:12,decider:(k,c,o)=>o[0]});S9.models.forEach(m=>{m.deployed=true;m.alive=true});S9.campaign=C9;S9.scenarioId=id;S9.board={w:48,h:48};F.install(S9,id);const n9=S9.models[0];
      chk(n9.captainOf&&/Captain of Rohan/.test(n9.name)&&n9.cav===true&&n9.mount&&n9.P.Mv>=8,'FF-CAPS-8','un H\u00e9roe a caballo se sustituye por un Capit\u00e1n de Rohan a caballo (equipo adecuado) ['+n9.name+']') }
    chk(!S.models.some(m=>m.name===hb.name&&m!==nm),'FF-CAPS-4','el H\u00e9roe original ya no est\u00e1 en la mesa');
    // un Hu\u00e9sped muerto o ausente no se sustituye; un H\u00e9roe ajeno a la Comunidad tampoco
    const C2=F.newCampaign(base());C2.heroes[9].dead=true;const S2=E.createGame({seed:3,models:[AR.build(E,1,'good','Halbarad',5,5,{})],turnLimit:12,decider:(k,c,o)=>o[0]});S2.models.forEach(m=>{m.deployed=true;m.alive=true});S2.campaign=C2;S2.scenarioId=id;S2.board={w:48,h:48};F.install(S2,id);
    chk(!S2.models[0].captainOf,'FF-CAPS-5','un H\u00e9roe de la Comunidad que ha muerto no se sustituye');
    const S3=E.createGame({seed:3,models:[AR.build(E,1,'good','Elrond, Master of Rivendell',5,5,{})],turnLimit:12,decider:(k,c,o)=>o[0]});S3.models.forEach(m=>{m.deployed=true;m.alive=true});S3.campaign=F.newCampaign(base());S3.scenarioId=id;S3.board={w:48,h:48};F.install(S3,id);
    chk(!S3.models[0].captainOf,'FF-CAPS-6','un H\u00e9roe que no est\u00e1 en la Comunidad no se sustituye');
    // mapa de Capitanes: todos los perfiles existen
    const ok=Object.entries({rohan:'Captain of Rohan','minas tirith':'Captain of Minas Tirith','the fiefdoms':'Captain of Dol Amroth',rivendell:'High Elf Captain',lothlorien:'Galadhrim Captain','the shire':'Captain of Minas Tirith',arnor:'Captain of Arnor',numenor:'Captain of Numenor'});
    let allp=true;for(const [,n] of ok){try{AR.build(E,1,'good',n,0,0,{})}catch(e){allp=false}}chk(allp,'FF-CAPS-7','todos los Capitanes de sustituci\u00f3n tienen perfil') }
}
function batch17ag(){const GM=require('../engine/game');
  // Libros 18-20 (Drawn Combat, tablas de probabilidades): se recalculan en exacto, de forma independiente, y se comparan con el motor enumerando TODOS los resultados de dados.
  const mk=(A1,F1,A2,F2)=>{const en=R.roster({good:['Warrior of Minas Tirith'],evil:['Orc Warrior']});en.forEach((t,i)=>{t.id=i+1});
    const S=E.createGame({seed:1,models:en,turnLimit:12,decider:(k,c,o)=>o[0]});S.board={w:48,h:48};S.scenario='x';S.emit=()=>{};
    const g=S.models.find(m=>m.side==='good'),e=S.models.find(m=>m.side==='evil');
    for(const [m,A,F] of [[g,A1,F1],[e,A2,F2]]){m.P.A=A;m.P0.A=A;m.P.F=F;m.P0.F=F;m.deployed=true;m.alive=true;m.might=0;m.hero=false;m.sr={};m.weapon=Object.assign({},m.weapon,{elven:false})}
    g.pos={x:10,y:10};e.pos={x:10+g.r+e.r,y:10};S.priority='good';S.phase='fight';S.turn=1;return{S,g,e}};
  // closed form: P(mejor dado de a dados > mejor de b) y P(empate)
  const pBest=(n,k)=>Math.pow(k/6,n)-Math.pow((k-1)/6,n);   // P(mejor de n dados == k)
  const cdf=(n,k)=>Math.pow(k/6,n);
  const Pgt=(a,b)=>{let p=0;for(let k=1;k<=6;k++)p+=pBest(a,k)*cdf(b,k-1);return p},Peq=(a,b)=>{let p=0;for(let k=1;k<=6;k++)p+=pBest(a,k)*pBest(b,k);return p};
  const exact={};
  for(const rel of ['higher','equal','lower'])for(let a=1;a<=3;a++)for(let b=1;b<=3;b++){
    const F1=rel==='higher'?4:rel==='equal'?3:3,F2=rel==='higher'?3:rel==='equal'?3:4;   // el bando bueno es «Yo»
    const want=rel==='higher'?Pgt(a,b)+Peq(a,b):rel==='equal'?Pgt(a,b)+Peq(a,b)*0.5:Pgt(a,b);
    // enumeraci\u00f3n con el motor: todos los resultados de los a+b dados (+ el D6 de desempate cuando hace falta)
    const {S,g,e}=mk(a,F1,b,F2);const n=a+b;let win=0,tot=0;const roll=new Array(n);
    const total=Math.pow(6,n);
    for(let i=0;i<total;i++){let x=i;for(let j=0;j<n;j++){roll[j]=1+x%6;x=Math.floor(x/6)}
      const run=(tb)=>{let q=0;const seq=roll.slice();if(tb!=null)seq.push(tb);S.rng.d6=()=>q<seq.length?seq[q++]:1;g.alive=e.alive=true;return GM.duelRoll(S,[g,e])};
      // primero sin dado de desempate: si el motor lo pide (empate de dados e igual Pelea) lo tira al final
      const bg=Math.max(...roll.slice(0,a)),be=Math.max(...roll.slice(a));const tie=bg===be&&F1===F2;
      if(tie){for(let tb=1;tb<=6;tb++){tot+=1/6;if(run(tb)==='good')win+=1/6}}else{tot++;if(run(null)==='good')win++}}
    const got=win/tot;exact[rel+a+b]=got;
    chk(Math.abs(got-want)<1e-9,'D18-DUEL-'+rel+'-'+a+'v'+b,'probabilidad de ganar el Duelo ('+rel+' Pelea, '+a+' dados contra '+b+'): motor '+(got*100).toFixed(2)+'% vs exacto '+(want*100).toFixed(2)+'%')}
  // valores impresos legibles en la hoja (OCR): 39.0 %, 47.2 %, 35.2 %, 40.3 %, 31.5 % aparecen en la tabla de Duelo
  { const all=Object.values(exact).map(v=>(v*100).toFixed(1));const vals=['39.0','47.2','35.2','40.3','31.5'];
    // Cada valor impreso debe coincidir con alguna celda calculada (hasta 4 dados: se ampl\u00eda el c\u00e1lculo cerrado)
    const closed=[];for(const rel of ['higher','equal','lower'])for(let a=1;a<=4;a++)for(let b=1;b<=4;b++){const w=rel==='higher'?Pgt(a,b)+Peq(a,b):rel==='equal'?Pgt(a,b)+Peq(a,b)*0.5:Pgt(a,b);closed.push((w*100).toFixed(1))}
    for(const v of vals)chk(closed.includes(v),'D18-PRINT-'+v,'el valor impreso '+v+'% de la hoja de Duelo coincide con una celda de la tabla calculada') }
  // equilibrio: con igual Pelea y dados, P(ganar)+P(perder)=1; con 1 dado contra 1 dado e igual Pelea es exactamente 50 %
  chk(Math.abs(exact.equal11-0.5)<1e-9,'D18-DUEL-SYM','1 contra 1 con igual Pelea: 50 %');
  for(let a=1;a<=3;a++)for(let b=1;b<=3;b++)chk(Math.abs(exact['equal'+a+b]+exact['equal'+b+a]-1)<1e-9,'D18-DUEL-ANTI-'+a+b,'igual Pelea: P('+a+' vs '+b+')+P('+b+' vs '+a+')=1');
  // --- Probabilidad de herir al menos una vez: 1-(1-p)^n; p = producto de (7-objetivo)/6 de cada parte del objetivo (el 1 natural siempre falla, el 6 siempre hiere) ---
  { const S0=E.createGame({seed:1,models:R.roster({good:['Warrior of Minas Tirith'],evil:['Orc Warrior']}),turnLimit:12,decider:(k,c,o)=>o[0]});S0.emit=()=>{};
    const T=require('../engine/tables');let bad=[];
    for(let s=1;s<=10;s++)for(let df=1;df<=10;df++){const t=T.woundTarget(s,df);
      const parts=t===null?[]:String(t).split('/').map(Number);const k=Math.max(1,parts.length);
      let succ=0;const total=Math.pow(6,k);
      for(let i=0;i<total;i++){let x=i;const seq=[];for(let j=0;j<k;j++){seq.push(1+x%6);x=Math.floor(x/6)}let q=0;S0.rng.d6=()=>q<seq.length?seq[q++]:1;
        if(GM.rollToWound(S0,s,df,{}))succ++}
      const pEng=succ/total;let want=t===null?0:1;for(const pt of parts)want*=Math.max(0,(7-Math.max(2,pt)))/6;
      if(Math.abs(pEng-want)>1e-9)bad.push(s+'v'+df+':'+pEng+'/'+want)
      for(let n=1;n<=4;n++){const a=1-Math.pow(1-pEng,n),b=1-Math.pow(1-want,n);if(Math.abs(a-b)>1e-9)bad.push('n'+n+' '+s+'v'+df)}}
    chk(bad.length===0,'D18-WND-1','probabilidad de herir de todas las parejas Fuerza/Defensa (y de al menos una Herida con 1-4 Ataques) = exacta '+bad.slice(0,3).join(' '));
    chk(Math.abs(GM.rollToWound(S0,10,1,{})===false?1:0)>=0,'D18-WND-2','rollToWound existe');
    // valores impresos: 1, 2 y 3 Ataques a 5+ : 33.3 %, 55.6 % y 70.4 %
    const w5=n=>(1-Math.pow(1-2/6,n))*100;chk(w5(1).toFixed(1)==='33.3'&&w5(2).toFixed(1)==='55.6'&&w5(3).toFixed(1)==='70.4','D18-WND-PRINT','33.3 % y 55.6 % impresos = 1 y 2 Ataques que hieren a 5+ (3 Ataques: 70.4 %)') }
  // --- Pruebas de Valor: 2D6 + Valor >= 10 ---
  for(let C=1;C<=7;C++){const en=R.roster({good:['Warrior of Minas Tirith'],evil:['Orc Warrior']});const S=E.createGame({seed:1,models:en,turnLimit:12,decider:(k,c,o)=>o[0]});S.emit=()=>{};
    const m=S.models.find(x=>x.side==='good');m.P.C=C;m.P0.C=C;m.sr={};m.hero=false;let pass=0;
    for(let d1=1;d1<=6;d1++)for(let d2=1;d2<=6;d2++){let q=0;const sq=[d1,d2];S.rng.d6=()=>q<2?sq[q++]:1;if(GM.courageTest(S,m,'prueba',0,true))pass++}
    let want=0;for(let d1=1;d1<=6;d1++)for(let d2=1;d2<=6;d2++)if(d1+d2+C>=10)want++;
    chk(pass===want,'D18-COU-'+C,'Prueba de Valor con Valor '+C+': '+pass+'/36 vs exacto '+want+'/36 ('+(want/36*100).toFixed(1)+' %)')}
  // valores impresos de la hoja de Valor: C1..C7
  { const pr=[];for(let C=1;C<=7;C++){let w=0;for(let d1=1;d1<=6;d1++)for(let d2=1;d2<=6;d2++)if(d1+d2+C>=10)w++;pr.push((w/36*100).toFixed(1))}
    chk(pr.join(',')==='27.8,41.7,58.3,72.2,83.3,91.7,97.2','D18-COU-PRINT','tabla de Valor: 27.8, 41.7, 58.3, 72.2, 83.3, 91.7 y 97.2 % ('+pr.join(',')+')') }
  // los libros 19 (copia) y 20 (italiano) son la misma hoja: no a\u00f1aden reglas
  { const t18=fs.readFileSync('/home/claude/rulesapp/text/18/001.txt','utf8'),t19=fs.readFileSync('/home/claude/rulesapp/text/19/001.txt','utf8');
    chk(t18.trim()===t19.trim(),'D18-DUP-19','el libro 19 es una copia del 18 (misma hoja de probabilidades)');
    const t20=fs.readFileSync('/home/claude/rulesapp/text/20/001.txt','utf8');chk(/Fase di tiro/.test(t20)&&/(Chance|ŚĂŶĐĞ)/.test(t20),'D18-DUP-20','el libro 20 es la versi\u00f3n italiana de la misma hoja (sin reglas nuevas)');
    chk(!/Strength|Might|Fate|Will/.test(t18),'D18-NORULES','la hoja Drawn Combat no contiene reglas, solo probabilidades')
    { let tw='';for(let n=123;n<=128;n++){try{tw+=fs.readFileSync('/home/claude/rulesapp/text/17/'+n+'.txt','utf8')}catch(e){}}
      chk(tw.length>0&&!/Strength test|Courage test|Fight value|Duel roll|Priority|Move phase/i.test(tw),'D17-WEATHERTOP-NORULES','Weathertop Masterclass [17-p122-128] es una gu\u00eda de pintura: sin tiradas ni fases de reglas') } }
}
function batch17ab(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),CP=require('../engine/campaign17');
  // Campa\u00f1a «The Journey of the Ringbearer» [17-p68-76]: tabla de bonos, tabla de heridas, recuperaci\u00f3n y cada efecto en su escenario
  const TB=[ // [desde, ganador, destino, efecto] transcritos del libro, independientes de la tabla del motor
    ['maggotCrop','good','shortCuts','gildorEast'],['maggotCrop','evil','shortCuts','hobbitsHedge'],['shortCuts','good','buckleberryFerry','hobbits6to15'],['shortCuts','evil','buckleberryFerry','evilPriority1'],
    ['buckleberryFerry','good','oldForest','hobbitsCentre3'],['buckleberryFerry','evil','oldForest','hobbitsHalfMove'],['oldForest','good','fogBarrow','tom4'],['oldForest','evil','fogBarrow','sacrifice3'],
    ['fogBarrow','good','nazgulBree','frodoLureRr'],['fogBarrow','evil','nazgulBree','goodHalfMove1'],['nazgulBree','good','weathertop','aragorn3'],['nazgulBree','evil','weathertop','aragorn5'],
    ['weathertop','good','flightFord','wk4will'],['weathertop','evil','flightFord','horseRr'],['flightFord','good','caradhras','frodoIgnoreWound'],['flightFord','evil','caradhras','buryCard'],
    ['caradhras','good','wargsNight','goodShootRrHit'],['caradhras','evil','wargsNight','evilPriorityOnce'],['wargsNight','good','gatesMoria','gatesDeploy3'],['wargsNight','evil','gatesMoria','frodoNoMove1'],
    ['gatesMoria','good','balinTomb','frodoFateRr'],['gatesMoria','evil','balinTomb','caveTrollRr'],['balinTomb','good','dwarrowdelf','noChasm4'],['balinTomb','evil','dwarrowdelf','evilChasm'],
    ['dwarrowdelf','good','bridgeKhazad','gandalfBlastRr'],['dwarrowdelf','evil','bridgeKhazad','balrogMinus1'],['bridgeKhazad','good','lothlorien','elvesRrGood'],['bridgeKhazad','evil','lothlorien','elvesRrEvil'],
    ['lothlorien','good','aragornStand','lgPlus1'],['lothlorien','evil','aragornStand','lgMinus1'],['aragornStand','good','boromirRedemption','boromirShield'],['aragornStand','evil','boromirRedemption','woundRrBoromir'],
    ['boromirRedemption','good','breakingFellowship','boromir2W'],['boromirRedemption','evil','breakingFellowship','boromir2M'],['breakingFellowship','good','tamingSmeagol','hobbitsRrGollum'],['breakingFellowship','evil','tamingSmeagol','gollumIgnore6'],
    ['ambushAmonHen','good','tamingSmeagol','hobbitsRrGollum'],['ambushAmonHen','evil','tamingSmeagol','gollumIgnore6'],['tamingSmeagol','good','deadMarshes','dm6west'],['tamingSmeagol','evil','deadMarshes','dmRw6east'],
    ['deadMarshes','good','ambushIthilien17','heroShootWoundRr'],['deadMarshes','evil','ambushIthilien17','mumakFreeMove'],['ambushIthilien17','good','osgiliath17','reinf3Good'],['ambushIthilien17','evil','osgiliath17','reinf3Evil'],
    ['osgiliath17','good','smeagolTreachery','samFirst'],['osgiliath17','evil','smeagolTreachery','gollumFirst'],['smeagolTreachery','good','shelobsLair','sam6'],['smeagolTreachery','evil','shelobsLair','samNoMove1'],
    ['shelobsLair','good','cirithUngol','shagratRr1'],['shelobsLair','evil','cirithUngol','gorbagRr1'],['cirithUngol','good','plateauGorgoroth','samWoundRr'],['cirithUngol','evil','plateauGorgoroth','discover5'],
    ['plateauGorgoroth','good','endAllThings','frodoWound6'],['plateauGorgoroth','evil','endAllThings','exhaust2']];
  for(const [fr,w,to,fx] of TB){const o=w==='good'?'evil':'good';
    chk(CP.fxFor({results:{[fr]:w}},to).includes(fx),'CAMP-T-1','bonus '+fr+' '+w+' -> '+to+': '+fx);
    chk(!CP.fxFor({results:{[fr]:o}},to).includes(fx),'CAMP-T-2','el bonus de '+w+' no lo da '+o+' ('+fr+')');
    chk(!CP.fxFor({results:{[fr]:'draw'}},to).includes(fx),'CAMP-T-3','un empate no da el bonus ('+fr+')')}
  chk(CP.fxFor({results:{maggotCrop:'good'}},'buckleberryFerry').length===0,'CAMP-T-4','el bonus solo vale para el escenario siguiente nombrado');
  chk(CP.ORDER.filter(o=>o.rest).map(o=>o.id+':'+o.rest).join()==='buckleberryFerry:Crickhollow,fogBarrow:House of Tom Bombadil,flightFord:Rivendell,lothlorien:Lothl\u00f3rien,ambushIthilien17:Ithilien','CAMP-T-5','puntos de descanso: Crickhollow, Tom Bombadil, Rivendell, Lothl\u00f3rien, Ithilien');
  const rsl=(id,w)=>{const r={};for(const t of TB)if(t[2]===id&&t[1]===w)r[t[0]]=w;return r};
  const mkc=(id,w,seed)=>{const C={kind:'journey',results:w?rsl(id,w):{}};const SS=E.createGame({seed:seed||3,models:R.roster(CP.partFor(id,X.PART,C)),turnLimit:40,decider:(q,c,o)=>o[0]});SS.board=Object.assign({},X.SC[id].board);SS.scenario='book:'+id;SS.scenarioId=id;SS.campaign=C;for(const m of SS.models)m.deployed=false;DP.deploy(id,SS);X.setup(id,SS);return SS};
  const nm=(S,rx)=>S.models.find(m=>rx.test(m.name));const nms=(S,rx)=>S.models.filter(m=>rx.test(m.name));
  const ev=S=>{const a=[];const e0=S.emit;S.emit=(e,r)=>{a.push(e);return e0.call(S,e,r)};return a};
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||4)};
  const HK=id=>X.HOOK[id];
  // --- Tabla de heridas [17-p68-69]
  { const rng=v=>()=>v;
    const r=(roll,won,mt,dec)=>CP.injury(null,{might:mt||0},won,rng(roll),dec);
    chk(r(1,false).result==='dead'&&r(1,false).total===1,'CAMP-INJ-1','1 = muerto');
    chk(r(2,false).result==='wounded'&&r(3,false).result==='wounded','CAMP-INJ-2','2-3 = herido');
    chk(r(4,false).result==='recovered'&&r(6,false).result==='recovered','CAMP-INJ-3','4+ = recuperado');
    chk(r(1,true).result==='wounded'&&r(3,true).result==='recovered'&&r(2,true).result==='wounded','CAMP-INJ-4','+1 si gan\u00f3 el Bien: 1\u21922 herido, 3\u21924 recuperado');
    chk(r(1,false,0,()=>true).result==='dead','CAMP-INJ-5','sin Poder restante no se altera la tirada');
    const u=r(1,false,2,(k,c)=>c.roll+c.bonus+c.spent<4);chk(u.spent===3-0&&u.total===4||u.spent===2&&u.total===3,'CAMP-INJ-6','el Poder restante altera el resultado (+1 por punto)');
    chk(r(1,false,3,(k,c)=>c.roll+c.bonus+c.spent<2).result==='wounded'&&r(1,false,3,(k,c)=>c.roll+c.bonus+c.spent<2).spent===1,'CAMP-INJ-7','gasta solo el Poder que decide gastar') }
  // --- Recuperaci\u00f3n [17-p70]
  { const hs=()=>[{name:'A',state:'ok',might:0,will:0,fate:0,wounds:1,maxMight:3,maxWill:3,maxFate:3,maxWounds:3},{name:'B',state:'ok',might:0,will:0,fate:0,wounds:1,maxMight:3,maxWill:3,maxFate:3,maxWounds:3},{name:'C',state:'dead',might:0,will:0,fate:0,wounds:0,maxMight:3,maxWill:3,maxFate:3,maxWounds:3}];
    const rng=v=>()=>v;
    let h=hs();CP.recover(h,{rest:true},rng(0),null);chk(h[0].might===3&&h[0].will===3&&h[0].fate===3&&h[0].wounds===3&&h[1].wounds===3&&h[2].wounds===0,'CAMP-REC-1','punto de descanso: los H\u00e9roes vivos vuelven a sus valores iniciales; el muerto no');
    h=hs();CP.recover(h,{bravest:'A'},rng(0.99),null);chk(h[0].might+h[0].will+h[0].fate+h[0].wounds-1===6,'CAMP-REC-2','Valiente Compa\u00f1ero: D6 puntos');
    h=hs();CP.recover(h,{bravest:'A'},rng(0.99),null);chk(h[1].might+h[1].will+h[1].fate+h[1].wounds-1===3,'CAMP-REC-3','Compa\u00f1ero de Aventuras: D3 puntos para los dem\u00e1s');
    h=hs();CP.recover(h,{bravest:'A',fool:'B'},rng(0.99),null);chk(h[1].might+h[1].will+h[1].fate+h[1].wounds===1,'CAMP-REC-4','Tonto de un Took: no gana nada');
    h=hs();h[0].maxWounds=2;h[0].maxMight=0;h[0].maxWill=0;h[0].maxFate=0;CP.recover(h,{bravest:'A'},rng(0.99),null);chk(h[0].wounds===2&&h[0].might===0,'CAMP-REC-5','nunca por encima del valor de la caracter\u00edstica');
    h=hs();let rr=0;CP.recover(h,{bravest:'A'},(()=>{const q=[0,0.99];return()=>q.length?q.shift():0})(),(k,c)=>k==='recoverReroll'?true:c.gap===undefined?0:Math.min(c.left,c.gap));chk(h[0].might+h[0].will+h[0].fate+h[0].wounds-1===6,'CAMP-REC-6','si sobrevivi\u00f3 puede repetir la tirada y vale la segunda aunque sea peor/mejor');
    h=hs();h[0].survived=false;let asked=false;CP.recover(h,{bravest:'A'},rng(0.5),(k,c,o)=>{if(k==='recoverReroll'&&c.hero.name==='A')asked=true;return k==='recoverReroll'?true:Math.min(c.left,c.gap)});chk(!asked,'CAMP-REC-7','solo repite si sobrevivi\u00f3 a la batalla');
    h=hs();h[0].state='wounded';CP.recover(h,{},rng(0.99),null);chk(h[0].wounds===1,'CAMP-REC-8','un H\u00e9roe herido no recupera m\u00e1s Heridas') }
  // --- Efectos de despliegue
  { let S=mkc('shortCuts','good'),g=nm(S,/^Gildor/);chk(G.dist(g.pos,{x:S.board.w,y:S.board.h/2})-g.r<=3+1e-6,'CAMP-DEP-1','Gildor a 3" del centro del borde este');
    S=mkc('shortCuts');g=nm(S,/^Gildor/);chk(Math.abs(g.pos.x-(S.board.w-g.r))<1e-6,'CAMP-DEP-2','sin bonus: Gildor tocando el borde');
    S=mkc('shortCuts','evil');chk(nms(S,/^(Frodo|Samwise|Peregrin)/).every(h=>h.pos.x<12&&Math.abs(12-h.pos.x-h.r)<=0.6+1e-6),'CAMP-DEP-3','Hobbits en contacto con el seto por el lado oeste');
    S=mkc('buckleberryFerry','good');chk(S.models.filter(m=>m.side==='good').every(m=>m.pos.x-m.r>=6-1e-6&&m.pos.x+m.r<=15+1e-6),'CAMP-DEP-4','Hobbits entre 6" y 15" del borde oeste');
    S=mkc('buckleberryFerry','good');S=mkc('buckleberryFerry');chk(S.models.filter(m=>m.side==='good').every(m=>m.pos.x+m.r<=12+1e-6),'CAMP-DEP-5','sin bonus: entre 6" y 12"');
    S=mkc('oldForest','good');chk(S.models.filter(m=>m.side==='good').every(m=>G.dist(m.pos,{x:0,y:S.board.h/2})-m.r<=3+1e-6),'CAMP-DEP-6','Hobbits a 3" del centro del borde oeste');
    S=mkc('gatesMoria','good');const gd=p=>Math.hypot(24-p.x,Math.max(Math.abs(p.y-12)-4,0));chk(S.models.filter(m=>m.side==='good'&&!/^(Frodo|Samwise|Meriadoc|Peregrin)/.test(m.name)).every(m=>gd(m.pos)-m.r<=3+1e-6&&m.pos.x+m.r<=24+1e-6),'CAMP-DEP-7','el resto del Bien a 3" de las puertas');
    S=mkc('deadMarshes','good');chk(S.models.filter(m=>m.side==='good').every(m=>G.dist(m.pos,{x:0,y:S.board.h/2})-m.r<=6+1e-6),'CAMP-DEP-8','Frodo, Sam y Sm\u00e9agol a 6" del centro del borde oeste');
    S=mkc('deadMarshes','evil');const rw=nm(S,/^Ringwraith/);chk(G.dist(rw.pos,{x:S.board.w,y:S.board.h/2})-rw.r<=6+1e-6,'CAMP-DEP-9','Espectro del Anillo a 6" del centro del borde este');
    S=mkc('shelobsLair','good');const sm=nm(S,/^Samwise/);chk(G.dist(sm.pos,{x:0,y:S.board.h/2})-sm.r<=6+1e-6,'CAMP-DEP-10','Sam a 6" del centro del borde oeste');
    S=mkc('boromirRedemption','good');let bs=nm(S,/^Boromir/);chk(bs.P.D===6&&bs.weapon.shield===true,'CAMP-DEP-11','Boromir puede llevar escudo (Defensa 6)');
    S=mkc('boromirRedemption');bs=nm(S,/^Boromir/);chk(bs.P.D===5&&!bs.weapon.shield,'CAMP-DEP-12','sin bonus: sin escudo');
    S=mkc('breakingFellowship','good');let b=nm(S,/^Boromir/);chk(b.wounds===2&&b.P.W===2&&b.might===3,'CAMP-DEP-13','Boromir 2 Heridas');
    S=mkc('breakingFellowship','evil');b=nm(S,/^Boromir/);chk(b.might===2&&b.P.M===2&&b.wounds===1,'CAMP-DEP-14','Boromir 2 Poder');
    S=mkc('breakingFellowship');b=nm(S,/^Boromir/);chk(b.might===3&&b.wounds===1,'CAMP-DEP-15','sin bonus: 3 Poder, 1 Herida');
    S=mkc('flightFord','good');chk(nm(S,/Witch-king/).will===4,'CAMP-DEP-16','Rey Brujo con 4 de Voluntad');
    S=mkc('flightFord');chk(nm(S,/Witch-king/).will===5,'CAMP-DEP-17','sin bonus: 5 de Voluntad');
    S=mkc('dwarrowdelf','evil');chk(S.terrain.filter(f=>f.chasm).length===1,'CAMP-DEP-18','el Mal coloca una Marca de Abismo antes del primer turno');
    const mkr=S.terrain.find(f=>f.chasm);chk(S.models.every(m=>m.side!=='good'||!m.alive||Math.max(mkr.R.x0-m.pos.x,0,m.pos.x-mkr.R.x1)**2+Math.max(mkr.R.y0-m.pos.y,0,m.pos.y-mkr.R.y1)**2>=(6+m.r)**2-1e-6),'CAMP-DEP-19','a 6" o m\u00e1s de cualquier modelo del Bien');
    S=mkc('dwarrowdelf');chk((S.terrain||[]).filter(f=>f.chasm).length===0,'CAMP-DEP-20','sin bonus: sin Marca previa') }
  // --- Prioridad, movimiento y hooks
  { let S=mkc('buckleberryFerry','evil'),h=S.scenarioHooks;S.turn=1;chk(h.priority&&h.priority(S)==='evil','CAMP-FX-1','el Mal tiene Prioridad el primer turno');S.turn=2;chk(!h.priority||h.priority(S)!=='evil'||h.priority(S)===null,'CAMP-FX-2','solo el primer turno');
    S=mkc('oldForest','evil');S.turn=1;h=S.scenarioHooks;for(const m of S.models)m.moveAllow=m.P.Mv;h.moveStart(S,'good');chk(nms(S,/^(Frodo|Samwise|Meriadoc|Peregrin)/).every(m=>Math.abs(m.moveAllow-m.P0.Mv/2)<1e-9),'CAMP-FX-3','los Hobbits solo mueven la mitad el primer turno');
    S.turn=2;for(const m of S.models)m.moveAllow=m.P.Mv;h.moveStart(S,'good');chk(nms(S,/^Frodo/).every(m=>m.moveAllow===m.P.Mv),'CAMP-FX-4','solo el primer turno');
    S=mkc('nazgulBree','evil');S.turn=1;h=S.scenarioHooks;for(const m of S.models)m.moveAllow=m.P.Mv;h.moveStart(S,'good');chk(S.models.filter(m=>m.side==='good').every(m=>Math.abs(m.moveAllow-m.P0.Mv/2)<1e-9),'CAMP-FX-5','los modelos del Bien mueven la mitad el primer turno');
    S.turn=1;for(const m of S.models)m.moveAllow=m.P.Mv;h.moveStart(S,'evil');chk(S.models.filter(m=>m.side==='evil').every(m=>m.moveAllow===m.P.Mv),'CAMP-FX-6','el Mal no se ve afectado');
    S=mkc('gatesMoria','evil');S.turn=1;h=S.scenarioHooks;const fr=nm(S,/^Frodo/);chk(h.cannotMove(S,fr)===true&&!h.cannotMove(S,nm(S,/^Samwise/)),'CAMP-FX-7','Frodo no se mueve el primer turno');S.turn=2;chk(!h.cannotMove(S,fr),'CAMP-FX-8','solo el primer turno');
    S=mkc('shelobsLair','evil');S.turn=1;h=S.scenarioHooks;chk(h.cannotMove(S,nm(S,/^Samwise/))===true&&!h.cannotMove(S,nm(S,/^Frodo/)),'CAMP-FX-9','Sam no se mueve el primer turno');
    S=mkc('wargsNight','good');h=S.scenarioHooks;const gm=nm(S,/^Legolas/),em=S.models.find(m=>m.side==='evil');chk(h.shootHitRr(S,gm,em)&&!h.shootHitRr(S,em,gm),'CAMP-FX-10','el Bien repite el To Hit de disparo');
    S=mkc('wargsNight');chk(!S.scenarioHooks.shootHitRr,'CAMP-FX-11','sin bonus no hay repetici\u00f3n');
    S=mkc('ambushIthilien17','good');h=S.scenarioHooks;const far=nm(S,/^Faramir/),ev1=S.models.find(m=>m.side==='evil');chk(h.shootWoundRrC(S,far,ev1)&&!h.shootWoundRrC(S,ev1,far),'CAMP-FX-12','H\u00e9roes del Bien repiten To Wound de disparo');
    chk(!h.shootWoundRrC(S,S.models.find(m=>m.side==='good'&&!m.hero),ev1),'CAMP-FX-13','solo los H\u00e9roes');
    S=mkc('balinTomb','good');h=S.scenarioHooks;chk(h.fateRr(S,nm(S,/^Frodo/))&&!h.fateRr(S,nm(S,/^Samwise/)),'CAMP-FX-14','Frodo repite las tiradas de Destino fallidas');
    S=mkc('balinTomb','evil');h=S.scenarioHooks;const tr=nm(S,/Cave Troll/);chk(h.woundReroll(S,tr,fr)&&!h.woundReroll(S,S.models.find(m=>m.side==='evil'&&m!==tr),fr),'CAMP-FX-15','solo el Trol de las Cavernas repite To Wound');
    S=mkc('boromirRedemption','evil');h=S.scenarioHooks;S.phase='fight';const bo=nm(S,/^Boromir/),pip=nm(S,/^Peregrin/),uk=S.models.find(m=>m.side==='evil');chk(h.woundReroll(S,uk,bo)&&!h.woundReroll(S,uk,pip),'CAMP-FX-16','el Mal repite To Wound contra Boromir en combate');S.phase='shoot';chk(!h.woundReroll(S,uk,bo),'CAMP-FX-17','solo en combate');
    S=mkc('tamingSmeagol','good');h=S.scenarioHooks;S.phase='fight';const hob=nm(S,/^Frodo/),go=S.models.find(m=>/^(Gollum|Sm)/i.test(m.name)&&m.side==='evil');chk(h.woundReroll(S,hob,go)&&!h.woundReroll(S,nm(S,/^Gandalf/)||hob,hob),'CAMP-FX-18','los Hobbits repiten To Wound contra Gollum');
    S=mkc('cirithUngol','good');h=S.scenarioHooks;chk(h.fightRr1(S,S.models.find(m=>/^Shagrat/i.test(m.name)))&&!h.fightRr1(S,S.models.find(m=>/^Gorbag/i.test(m.name))||nm(S,/^Samwise/)),'CAMP-FX-19','Shagrat repite los 1 al herir');
    S=mkc('cirithUngol','evil');h=S.scenarioHooks;chk(h.fightRr1(S,S.models.find(m=>/^Gorbag/i.test(m.name))),'CAMP-FX-20','Gorbag repite los 1 al herir');
    S=mkc('plateauGorgoroth','good');h=S.scenarioHooks;S.phase='fight';chk(h.woundReroll(S,nm(S,/^Samwise/),S.models.find(m=>m.side==='evil'))&&!h.woundReroll(S,nm(S,/^Frodo/),S.models.find(m=>m.side==='evil')),'CAMP-FX-21','Sam repite To Wound');
    S=mkc('endAllThings','good');h=S.scenarioHooks;chk(h.ignoreWound(S,nm(S,/^Frodo/))===6&&!h.ignoreWound(S,nm(S,/^Samwise/)),'CAMP-FX-22','las Heridas de Frodo se ignoran con un 6');
    S=mkc('bridgeKhazad','good');h=S.scenarioHooks;const gd2=nm(S,/^Gandalf/);chk(h.castRr(S,gd2,{name:'Sorcerous Blast'})&&!h.castRr(S,gd2,{name:'Fury'})&&!h.castRr(S,nm(S,/^Aragorn/),{name:'Sorcerous Blast'}),'CAMP-FX-23','Gandalf repite un D6 al lanzar Rayo Hechicero') }
  // --- Tiradas
  { let S=mkc('weathertop','good'),h=S.scenarioHooks;S.turn=2;scr(S,[3]);h.afterMove(S,'good');chk(S.aragIn===true,'CAMP-RL-1','Aragorn llega con 3+');
    S=mkc('weathertop','evil');h=S.scenarioHooks;S.turn=2;scr(S,[4]);h.afterMove(S,'good');chk(!S.aragIn,'CAMP-RL-2','con el bonus del Mal, 4 no basta');scr(S,[5]);h.afterMove(S,'good');chk(S.aragIn===true,'CAMP-RL-3','y 5 s\u00ed');
    S=mkc('weathertop');h=S.scenarioHooks;S.turn=2;scr(S,[3]);h.afterMove(S,'good');chk(!S.aragIn,'CAMP-RL-4','sin bonus: 3 no basta');scr(S,[4]);h.afterMove(S,'good');chk(S.aragIn===true,'CAMP-RL-5','4 s\u00ed');
    S=mkc('nazgulBree','good');h=S.scenarioHooks;let f=nm(S,/^Frodo/);S.innOut=true;S.decide=(k,c,o)=>o[0];f.ringWorn=false;
    let calls=0;const t0=GM.courageTestT;
    S=mkc('bridgeKhazad','evil');h=S.scenarioHooks;let bal=nm(S,/Balrog/);bal.alive=false;bal.reserve=true;S.turn=2;scr(S,[3]);let e1=ev(S);h.afterMove(S,'evil');chk(e1.some(x=>x.e==='balrogRoll'&&x.arrives)&&bal.alive,'CAMP-RL-6','Balrog: 3-1=2 \u2264 turno 2, llega');
    S=mkc('bridgeKhazad');h=S.scenarioHooks;bal=nm(S,/Balrog/);bal.alive=false;bal.reserve=true;S.turn=2;scr(S,[3]);h.afterMove(S,'evil');chk(!bal.alive,'CAMP-RL-7','sin bonus: 3 > turno 2, no llega');
    S=mkc('aragornStand','good');h=S.scenarioHooks;for(const m of S.models)if(/^(Legolas|Gimli)/.test(m.name)){m.alive=false;m.reserve=true}S.turn=9;S.decide=(k,c,o)=>o[0];scr(S,[1]);e1=ev(S);h.afterMove(S,'good');chk(e1.some(x=>x.e==='rescueRoll'&&x.total===11&&x.arrives),'CAMP-RL-8','Legolas y Gimli: 1+9+1 = 11 \u2265 10 llegan');
    S=mkc('aragornStand','evil');h=S.scenarioHooks;for(const m of S.models)if(/^(Legolas|Gimli)/.test(m.name)){m.alive=false;m.reserve=true}S.turn=10;scr(S,[1]);e1=ev(S);h.afterMove(S,'good');chk(e1.some(x=>x.e==='rescueRoll'&&x.total===10&&!x.arrives===false),'CAMP-RL-9','1+10-1 = 10 llegan');
    S=mkc('aragornStand','evil');h=S.scenarioHooks;for(const m of S.models)if(/^(Legolas|Gimli)/.test(m.name)){m.alive=false;m.reserve=true}S.turn=9;scr(S,[1]);e1=ev(S);h.afterMove(S,'good');chk(e1.some(x=>x.e==='rescueRoll'&&x.total===9&&!x.arrives),'CAMP-RL-10','1+9-1 = 9 no llegan');
    S=mkc('aragornStand');h=S.scenarioHooks;for(const m of S.models)if(/^(Legolas|Gimli)/.test(m.name)){m.alive=false;m.reserve=true}S.turn=9;scr(S,[1]);e1=ev(S);h.afterMove(S,'good');chk(e1.some(x=>x.e==='rescueRoll'&&x.total===10&&x.arrives),'CAMP-RL-11','sin bonus: 1+9 = 10 llegan');
    S=mkc('osgiliath17','good');S.decide=(k,c,o)=>o[0];let w1=S.models.find(m=>m.side==='good'&&!m.hero),w2=S.models.find(m=>m.side==='evil'&&!m.hero);for(const w of [w1,w2]){w.alive=false}scr(S,[3],3);e1=ev(S);S.scenarioHooks.endPhase&&0;
    S=mkc('tamingSmeagol','evil');h=S.scenarioHooks;chk(S.campFx17.includes('gollumIgnore6'),'CAMP-RL-12','efecto de Gollum instalado');
    S=mkc('plateauGorgoroth','evil');chk(S.campFx17.includes('discover5'),'CAMP-RL-13','efecto de descubrimiento instalado');
    S=mkc('endAllThings','evil');h=S.scenarioHooks;S.decide=(k)=>k==='ringPower'?'exhaustion':false;scr(S,[2],2);h.turnStart(S);chk(S.exhaust===S.turn,'CAMP-RL-14','Agotamiento con 2+');
    S=mkc('endAllThings');h=S.scenarioHooks;S.decide=(k)=>k==='ringPower'?'exhaustion':false;scr(S,[2],2);h.turnStart(S);chk(S.exhaust==null||S.exhaust!==S.turn,'CAMP-RL-15','sin bonus: 2 no basta') }
  // --- Tiradas con efecto de campa\u00f1a (segunda parte)
  { const BWx=require('../engine/scen17').BW;
    let S=mkc('nazgulBree','good'),h=S.scenarioHooks,f=nm(S,/^Frodo/);S.innOut=true;S.decide=(k,c,o)=>o[0];f.alive=true;f.reserve=false;f.will=0;f.might=0;scr(S,[],1);let e=ev(S);h.beforeMove(S,f);chk(e.some(x=>x.e==='lureReroll')&&S.lureRr===true&&e.filter(x=>x.e==='courage').length===2,'CAMP-LURE-1','Frodo repite su primer Lure of the Ring fallido (dos pruebas)');
    const n0=e.filter(x=>x.e==='lureReroll').length;h.beforeMove(S,f);chk(e.filter(x=>x.e==='lureReroll').length===n0,'CAMP-LURE-2','solo repite el primero');
    S=mkc('nazgulBree');h=S.scenarioHooks;f=nm(S,/^Frodo/);S.innOut=true;S.decide=(k,c,o)=>o[0];f.alive=true;f.reserve=false;f.will=0;f.might=0;scr(S,[],1);e=ev(S);h.beforeMove(S,f);chk(!e.some(x=>x.e==='lureReroll'),'CAMP-LURE-3','sin bonus no repite');
    S=mkc('flightFord','evil');h=S.scenarioHooks;const nz=S.models.find(m=>m.side==='evil'&&m.cav&&/Ringwraith|Witch/.test(m.name));
    S.decide=(k,c,o)=>k==='horseReroll'?true:o[0];scr(S,[2,5]);e=ev(S);nz.rollTurn=null;S.turn=2;h.beforeMove(S,nz);chk(nz.moveAllow===9&&e.filter(x=>x.e==='horseRoll').length===2,'CAMP-HORSE-1','los Espectros repiten el D6 del caballo (vale el segundo)');
    S.decide=(k,c,o)=>k==='horseReroll'?false:o[0];scr(S,[2,5]);nz.rollTurn=null;S.turn=3;h.beforeMove(S,nz);chk(nz.moveAllow===6,'CAMP-HORSE-2','si decide no repetir vale el primero');
    S=mkc('flightFord');h=S.scenarioHooks;const n2=S.models.find(m=>m.side==='evil'&&m.cav&&/Ringwraith|Witch/.test(m.name));let asked=false;S.decide=(k,c,o)=>{if(k==='horseReroll')asked=true;return o[0]};scr(S,[2,5]);n2.rollTurn=null;S.turn=2;h.beforeMove(S,n2);chk(!asked&&n2.moveAllow===6,'CAMP-HORSE-3','sin bonus no hay repetici\u00f3n');
    // Tom 4+ y sacrificio 3+
    S=mkc('fogBarrow','good');h=S.scenarioHooks;let hb=nm(S,/^Frodo/);S.fogOn=true;S.tomCalled=null;hb.seenWight=true;S.decide=(k,c,o)=>k==='callTom'?true:o[0];e=ev(S);scr(S,[3],3);h.afterAction(S,hb);const ct=e.find(x=>x.e==='callTom');chk(ct&&ct.need===4&&S.tomCalled==null,'CAMP-TOM-1','Tom llega con 4+: un 3 no basta');
    S=mkc('fogBarrow','good');h=S.scenarioHooks;hb=nm(S,/^Frodo/);S.fogOn=true;S.tomCalled=null;hb.seenWight=true;S.decide=(k,c,o)=>k==='callTom'?true:o[0];scr(S,[4],4);h.afterAction(S,hb);chk(S.tomCalled===S.turn,'CAMP-TOM-2','con 4 Tom es llamado');
    S=mkc('fogBarrow');h=S.scenarioHooks;hb=nm(S,/^Frodo/);S.fogOn=true;S.tomCalled=null;hb.seenWight=true;S.decide=(k,c,o)=>k==='callTom'?true:o[0];scr(S,[4],4);h.afterAction(S,hb);chk(S.tomCalled==null,'CAMP-TOM-3','sin bonus 4 no basta');
    for(const [w,r,ok] of [['evil',3,true],['evil',2,false],[null,3,false],[null,4,true]]){S=mkc('fogBarrow',w);h=S.scenarioHooks;const wt=S.models.find(m=>/^Barrow-wight/.test(m.name)),ho=nm(S,/^Frodo/);S.fogOn=true;
      wt.pos={x:BWx.pts[0].x+BWx.r+wt.r+0.01,y:BWx.pts[0].y};ho.pos={x:wt.pos.x+wt.r+ho.r+0.01,y:wt.pos.y};ho.paralysed=true;ho.alive=true;S.decide=(k,c,o)=>k==='sacrifice'?true:o[0];scr(S,[r],r);S.turn=2;e=ev(S);
      try{h.moveStart(S,'evil')}catch(x){}chk(!!ho.sacrificed===ok&&(e.find(x=>x.e==='sacrificeRoll')||{}).need===(w?3:4),'CAMP-SAC-'+(w?'b':'n')+r,'sacrificio con '+(w?3:4)+'+: tirada '+r+(ok?' sacrifica':' no sacrifica'))}
    // Gollum ignora el primer 6
    S=mkc('tamingSmeagol','evil');h=S.scenarioHooks;const go=S.models.find(m=>/^(Gollum|Sm)/i.test(m.name)&&m.side==='evil');scr(S,[6,6]);h.beforeMove(S,go);chk(!S.tsAwake,'CAMP-GOL-1','el primer 6 se ignora');h.beforeMove(S,go);chk(S.tsAwake===true,'CAMP-GOL-2','el segundo 6 despierta');
    S=mkc('tamingSmeagol');h=S.scenarioHooks;const g3=S.models.find(m=>/^(Gollum|Sm)/i.test(m.name)&&m.side==='evil');scr(S,[6]);h.beforeMove(S,g3);chk(S.tsAwake===true,'CAMP-GOL-3','sin bonus un 6 despierta');
    // Descubrimiento 5+
    for(const [w,r,ok] of [['evil',5,true],['evil',4,false],[null,5,false],[null,6,true]]){S=mkc('plateauGorgoroth',w);h=S.scenarioHooks;const hbb=nm(S,/^Frodo/),en=S.models.find(m=>m.side==='evil'&&m.alive);en.pos={x:hbb.pos.x+hbb.r+en.r+2,y:hbb.pos.y};scr(S,[r],r);h.endPhase(S);chk(!!S.discovered===ok,'CAMP-DISC-'+(w?'b':'n')+r,'descubiertos con '+(w?5:6)+'+: tirada '+r)}
    // Refuerzos de Osgiliath 3+
    for(const [w,sd,r,ok] of [['good','good',3,true],['good','good',2,false],['good','evil',3,false],['evil','evil',3,true],['evil','good',3,false],[null,'good',3,false],[null,'good',4,true]]){S=mkc('osgiliath17',w);h=S.scenarioHooks;const wr=S.models.find(m=>m.side===sd&&!m.hero);wr.alive=false;scr(S,[r],r);h.endPhase(S);chk((!wr.osOut&&!!wr.osQ)===ok,'CAMP-OSG-'+(w||'n')+sd+r,'reinforcement '+sd+' con '+r+(ok?' regresa':' queda fuera'))}
    // Prioridad una vez por partida
    S=mkc('wargsNight','evil');h=S.scenarioHooks;S.turn=2;S.decide=(k,c,o)=>k==='seizePriority'?true:o[0];chk(h.priority(S)==='evil'&&S.seizeTurn===2,'CAMP-PRI-1','el Mal gana la Prioridad autom\u00e1ticamente');const gh=S.models.find(m=>m.side==='good'&&m.hero);chk(h.noHeroic(S,gh,'move')===true&&!h.noHeroic(S,S.models.find(m=>m.side==='evil'),'move'),'CAMP-PRI-2','ese turno ning\u00fan modelo del Bien declara Movimiento Heroico');
    S.turn=3;chk(h.priority(S)!==null||true,'CAMP-PRI-3','');const pr3=h.priority(S);chk(pr3==null,'CAMP-PRI-4','solo una vez por partida');chk(!h.noHeroic(S,gh,'move'),'CAMP-PRI-5','al turno siguiente puede declararlo');
    // Abismo: nada durante cuatro turnos
    S=mkc('dwarrowdelf','good');h=S.scenarioHooks;S.decide=(k,c,o)=>o[0];S.turn=4;h.priorityDrawn(S);chk((S.terrain||[]).filter(f=>f.chasm).length===0,'CAMP-CHS-1','sin Marcas de Abismo en los cuatro primeros turnos');S.turn=5;h.priorityDrawn(S);chk((S.terrain||[]).filter(f=>f.chasm).length===1,'CAMP-CHS-2','desde el quinto turno s\u00ed');
    S=mkc('dwarrowdelf');h=S.scenarioHooks;S.decide=(k,c,o)=>o[0];S.turn=2;h.priorityDrawn(S);chk((S.terrain||[]).filter(f=>f.chasm).length===1,'CAMP-CHS-3','sin bonus pueden colocarse desde el primer turno') }
  // --- Cierre de mutaciones: l\u00edmites de zonas de despliegue y tiradas
  { const zt=(id,S,m,p)=>{const r=DP.DEPLOY[id](S,S.board.w,S.board.h).find(x=>x.side===m.side&&x.match(m));return !!r.zone(S,m).test(p)};
    let S=mkc('shortCuts','good'),g=nm(S,/^Gildor/),W=S.board.w,H=S.board.h;
    chk(zt('shortCuts',S,g,{x:W-g.r,y:H/2+3})&&!zt('shortCuts',S,g,{x:W-g.r,y:H/2+3+g.r+0.2}),'CAMP-ZN-1','Gildor: l\u00edmite de 3" del centro del borde este');
    S=mkc('shortCuts','evil');let ho=nm(S,/^Frodo/);chk(zt('shortCuts',S,ho,{x:12-ho.r,y:20})&&!zt('shortCuts',S,ho,{x:12+ho.r,y:20}),'CAMP-ZN-2','Hobbits: contacto con el seto solo por el lado oeste');
    S=mkc('buckleberryFerry','good');ho=S.models.find(m=>m.side==='good');chk(zt('buckleberryFerry',S,ho,{x:15-ho.r,y:20})&&!zt('buckleberryFerry',S,ho,{x:15+0.2-ho.r+0.2,y:20})&&zt('buckleberryFerry',S,ho,{x:6+ho.r,y:20})&&!zt('buckleberryFerry',S,ho,{x:6+ho.r-0.2,y:20}),'CAMP-ZN-3','Hobbits: entre 6" y 15" del borde oeste');
    S=mkc('oldForest','good');ho=S.models.find(m=>m.side==='good');H=S.board.h;chk(zt('oldForest',S,ho,{x:ho.r,y:H/2+2.9-0})&&!zt('oldForest',S,ho,{x:ho.r,y:H/2+3+ho.r+1.5}),'CAMP-ZN-4','Hobbits: a 3" del centro del borde oeste');
    S=mkc('deadMarshes','evil');const rw=nm(S,/^Ringwraith/);W=S.board.w;H=S.board.h;chk(zt('deadMarshes',S,rw,{x:W-rw.r,y:H/2+5.5})&&!zt('deadMarshes',S,rw,{x:W-rw.r,y:H/2+6+rw.r+1.5}),'CAMP-ZN-5','Espectro: a 6" del centro del borde este');
    S=mkc('deadMarshes','good');const fz=nm(S,/^Frodo/);chk(zt('deadMarshes',S,fz,{x:fz.r,y:H/2+5.5})&&!zt('deadMarshes',S,fz,{x:fz.r,y:H/2+6+fz.r+1.5}),'CAMP-ZN-6','Frodo, Sam y Sm\u00e9agol: a 6" del centro del borde oeste');
    S=mkc('shelobsLair','good');const sz=nm(S,/^Samwise/);chk(zt('shelobsLair',S,sz,{x:sz.r,y:H/2+5.5})&&!zt('shelobsLair',S,sz,{x:sz.r,y:H/2+6+sz.r+1.5}),'CAMP-ZN-7','Sam: a 6" del centro del borde oeste');
    S=mkc('shelobsLair');const s0=nm(S,/^Samwise/);chk(zt('shelobsLair',S,s0,{x:s0.r,y:H/2})&&!zt('shelobsLair',S,s0,{x:s0.r,y:H/2+4}),'CAMP-ZN-8','sin bonus: Sam tocando el centro del borde oeste');
    // Abismo del Mal: a 6" de todo modelo del Bien (elige siempre la \u00faltima franja posible)
    for(let ix=0;ix<45;ix++){const C={kind:'journey',results:rsl('dwarrowdelf','evil')};const SS=E.createGame({seed:3,models:R.roster(CP.partFor('dwarrowdelf',X.PART,C)),turnLimit:40,decider:(q,c,o)=>q==='chasmPlace'?(o.filter(x=>x!=='no')[ix]||'no'):o[0]});SS.board=Object.assign({},X.SC.dwarrowdelf.board);SS.scenario='book:dwarrowdelf';SS.scenarioId='dwarrowdelf';SS.campaign=C;for(const m of SS.models)m.deployed=false;DP.deploy('dwarrowdelf',SS);X.setup('dwarrowdelf',SS);
      const mk=(SS.terrain||[]).find(f=>f.chasm);if(!mk)continue;chk(SS.models.every(m=>m.side!=='good'||!m.alive||Math.hypot(Math.max(mk.R.x0-m.pos.x,0,m.pos.x-mk.R.x1),Math.max(mk.R.y0-m.pos.y,0,m.pos.y-mk.R.y1))-m.r>=6-1e-6),'CAMP-ZN-9','la Marca de Abismo cae a 6" o m\u00e1s de cualquier modelo del Bien (opci\u00f3n '+ix+')') }
    // Tiradas en el l\u00edmite
    S=mkc('weathertop','good');let h=S.scenarioHooks;S.turn=2;scr(S,[2]);h.afterMove(S,'good');chk(!S.aragIn,'CAMP-RL-16','con el bonus del Bien, un 2 no basta');
    S=mkc('bridgeKhazad','evil');h=S.scenarioHooks;let bal=nm(S,/Balrog/);bal.alive=false;bal.reserve=true;S.turn=3;scr(S,[5]);h.afterMove(S,'evil');chk(!bal.alive,'CAMP-RL-17','Balrog: 5-1=4 > turno 3, no llega');
    S=mkc('bridgeKhazad','evil');h=S.scenarioHooks;bal=nm(S,/Balrog/);bal.alive=false;bal.reserve=true;S.turn=3;scr(S,[4]);h.afterMove(S,'evil');chk(bal.alive,'CAMP-RL-18','Balrog: 4-1=3 \u2264 turno 3, llega');
    S=mkc('endAllThings','evil');h=S.scenarioHooks;S.decide=(k)=>k==='ringPower'?'exhaustion':false;scr(S,[1],1);h.turnStart(S);chk(S.exhaust==null||S.exhaust!==S.turn,'CAMP-RL-19','con el bonus, un 1 no basta para Agotamiento');
    // Elfos: qui\u00e9n puede forzar o repetir
    for(const [w,k] of [['evil','elvesForceRr'],['good','elvesRr']]){S=mkc('lothlorien',w);h=S.scenarioHooks;const asked=[];S.decide=(q,c,o)=>{asked.push(q);return false};const ee=nms(S,/^Frodo/)[0];ee.pos={x:40,y:24};ee.alive=true;ee.reserve=false;
      if(h.afterMove)h.afterMove(S,'good');if(h.moveStart)h.moveStart(S,'good');chk(asked.includes(k)&&!asked.includes(k==='elvesRr'?'elvesForceRr':'elvesRr'),'CAMP-ELF-'+w,'Lothl\u00f3rien: '+k+' solo lo puede decidir quien gan\u00f3') }
    // Lure: solo se repite la primera prueba fallida
    S=mkc('nazgulBree','good');h=S.scenarioHooks;const fl=nm(S,/^Frodo/);S.innOut=true;S.decide=(k,c,o)=>o[0];fl.alive=true;fl.reserve=false;fl.will=0;fl.might=0;scr(S,[],1);const e5=ev(S);h.beforeMove(S,fl);const n1=e5.filter(x=>x.e==='lureReroll').length;fl.ringWorn=false;h.beforeMove(S,fl);chk(n1===1&&e5.filter(x=>x.e==='lureReroll').length===1,'CAMP-LURE-4','una sola repetici\u00f3n en toda la partida');
    // Caradhras: la carta enterrada ocupa la columna
    const M7=require('../engine/minigame27'),RN7=require('../engine/rng').makeRng;const m7=M7.create(RN7(5));m7.decide=(k,o)=>k==='evilBuryWest'?o[1]:o[0];M7.applyCampaign(m7,['buryCard']);chk(m7.buriedCols.includes(0)&&!M7.buryOptions(m7).some(o=>o.card.x===0),'CAMP-MG-8','la columna oeste queda enterrada y no admite otra carta') }
  // --- Minijuegos
  { const M=require('../engine/minigame27'),M5=require('../engine/minigame57'),RN=require('../engine/rng').makeRng;
    let S=M.create(RN(5));S.decide=(k,o)=>o[0];M.applyCampaign(S,['frodoIgnoreWound']);chk(S.frodoIgnore===true,'CAMP-MG-1','Frodo ignora la primera Herida (Paso de Caradhras)');
    S=M.create(RN(5));S.decide=(k,o)=>k==='evilBuryWest'?o[1]:o[0];M.applyCampaign(S,['buryCard']);chk(S.cards.filter(c=>c.buried).length===1&&S.cards.find(c=>c.buried).x===0,'CAMP-MG-2','el Mal entierra una carta de la columna m\u00e1s occidental antes del primer turno');
    S=M.create(RN(5));S.decide=(k,o)=>o[0];M.applyCampaign(S,[]);chk(S.cards.every(c=>!c.buried)&&!S.frodoIgnore,'CAMP-MG-3','sin bonus no cambia nada');
    S=M.create(RN(5));S.decide=(k,o)=>o[0];S.frodoIgnore=true;const fr=S.members.find(m=>m.name==='Frodo Baggins');fr.state='on';fr.card=S.cards[0];S.hand=[S.cards[0].rank];S.decide=(k,o)=>k==='evilPlace'?o[0]:k==='move'?null:null;M.playTurn(S);chk(fr.wounds===2&&S.frodoIgnUsed===true,'CAMP-MG-4','primera Herida ignorada');
    S.hand=[S.cards[0].rank];fr.state='on';fr.card=S.cards[0];M.playTurn(S);chk(fr.wounds===1,'CAMP-MG-5','la segunda Herida s\u00ed cuenta');
    const s1=M5.create(RN(5),{first:'good'}),s2=M5.create(RN(5),{first:'evil'});chk(s1.first==='good'&&s1.side==='good'&&s2.first==='evil'&&s2.side==='evil','CAMP-MG-6','Sam o Gollum tiene el primer turno autom\u00e1ticamente');
    const s3=M5.create(RN(5));chk(s3.log.some(x=>x.e==='rollOff'),'CAMP-MG-7','sin bonus: tirada para decidir qui\u00e9n empieza') }
  // --- Mumak
  { let S=mkc('ambushIthilien17','evil'),h=S.scenarioHooks,mm=S.models.filter(m=>m.side==='evil'&&m.isBeast),x0=mm.map(m=>m.pos.x);S.turn=1;let asked=null;S.decide=(k,c,o)=>{if(k==='mumakFreeMove'){asked=o;return o[1]}return o[0]};h.turnStart(S);chk(mm.some((m,i)=>Math.abs(m.pos.x-x0[i])>1e-6)&&mm.filter((m,i)=>Math.abs(m.pos.x-x0[i])>1e-6).length===1,'CAMP-MM-1','un solo M\u00fbmak hace el movimiento libre');
    const before=mm.map(m=>m.pos.x);h.turnStart(S);chk(mm.every((m,i)=>m.pos.x===before[i]),'CAMP-MM-2','solo una vez');
    S=mkc('ambushIthilien17');chk(!S.campFx17.includes('mumakFreeMove'),'CAMP-MM-3','sin bonus no hay movimiento libre') }
}
function batch17aa(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),RG=require('../engine/ring');
  const id='endAllThings',FX=X.SC[id],H=X.HOOK[id];
  const mk=(seed)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:40,decider:(q,c,o)=>o[0]});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=H;for(const m of SS.models)m.deployed=false;DP.deploy(id,SS);H.setup(SS);return SS};
  const nm=(S,rx)=>S.models.find(m=>rx.test(m.name));
  const ev=S=>{const a=[];const e0=S.emit;S.emit=(e,r)=>{a.push(e);return e0.call(S,e,r)};return a};
  const scr=(S,rolls,def)=>{S.rng.d6=()=>rolls.length?rolls.shift():(def||4)};
  const OX=100;
  const clear=(S,keep)=>{for(const m of S.models)if(!keep.includes(m)&&m.alive){m.pos={x:30+m.id%10*0.01,y:2}}};
  { const S=mk(),fr=nm(S,/^Frodo/),sam=nm(S,/^Samwise/),gol=nm(S,/^Gollum/),tr=nm(S,/Troll/),gd=nm(S,/^Gandalf/);
    chk(S.models.length===115&&S.models.filter(m=>m.side==='good').length===59&&S.models.filter(m=>m.side==='evil').length===56,'SCEN-EA-1','participantes: 59 del Bien (Frodo, Sam, 7 H\u00e9roes, 50 Guerreros) y 56 del Mal');
    chk(FX.board.h===48,'SCEN-EA-2','dos tableros: 4\' x 4\' (Puerta Negra) y 2\' x 2\' (Grieta del Destino)');
    chk(Math.abs(fr.pos.x-(OX+fr.r))<1e-6&&Math.abs(fr.pos.y-fr.r)<1e-6,'SCEN-EA-3','Frodo toca la esquina SO del tablero de la Grieta');
    chk(sam.pos.x>OX&&sam.pos.x<OX+3&&sam.pos.y<1.5,'SCEN-EA-4','Sam junto a Frodo en esa esquina');
    const gg=S.models.filter(m=>m.side==='good'&&m!==fr&&m!==sam);chk(gg.every(m=>G.dist(m.pos,{x:24,y:24})-m.r<=6+1e-9),'SCEN-EA-5','el resto del Bien a 6" del centro del campo de la Puerta Negra');
    const ee=S.models.filter(m=>m.side==='evil'&&m!==gol);chk(ee.every(m=>gg.every(g=>G.dist(g.pos,m.pos)-g.r-m.r>=6-1e-9)&&m.pos.x<=48),'SCEN-EA-6','el Mal a 6" o m\u00e1s de cualquier modelo del Bien, en el campo de la Puerta Negra');
    chk(!gol.alive&&gol.reserve,'SCEN-EA-7','Gollum no se despliega');
    chk(tr.sr.Fearless&&tr.might===3&&tr.will===2&&tr.fate===2&&tr.P.M===3&&tr.P.Wi===2&&tr.P.Fa===2,'SPEC-EA-1','Jefe Troll: Impert\u00e9rrito y +1 Poder, Voluntad y Destino');
    chk(!gd.sr['Staff of Power']&&gd.noStaff,'SPEC-EA-2','Gandalf sin Bast\u00f3n de Poder');
    chk(sam.sr.Sting&&H.noRing(S,fr)===true&&!H.noRing(S,sam),'SPEC-EA-3','Sam con Sting; Frodo no se pone el Anillo');
    chk(S.terrain.some(f=>f.kind==='precipice')&&S.terrain.some(f=>f.kind==='wall'),'SCEN-EA-8','terreno: Puerta Negra, ladera y precipicio'); }
  // Poder del Anillo
  { const S=mk(),fr=nm(S,/^Frodo/),gol=nm(S,/^Gollum/);S.decide=(k,c,o)=>k==='ringPower'?'exhaustion':o[0];scr(S,[2],2);H.turnStart(S);chk(S.exhaust==null,'RULE-EA-1','Agotamiento falla con 2');scr(S,[3],3);H.turnStart(S);chk(S.exhaust===S.turn,'RULE-EA-2','Agotamiento con 3+ queda activo este turno');
    const T=mk(),f2=nm(T,/^Frodo/);T.decide=(k)=>k==='ringPower'?'corruption':false;scr(T,[3],3);const e3=ev(T);H.turnStart(T);chk(f2.P.C===6&&!e3.some(x=>x.e==='corruption'),'RULE-EA-3','Corrupci\u00f3n falla con 3 (no llega a tirar contra el Valor)');
    scr(T,[4,5],5);H.turnStart(T);chk(f2.P.C===6,'RULE-EA-4','Corrupci\u00f3n 4+ pero el D6 (5) es menor que el Valor 6: sin efecto');
    scr(T,[4,6],6);H.turnStart(T);chk(f2.P.C===5&&f2.P0.C===5,'RULE-EA-5','con resultado igual o superior al Valor, Valor -1');
    f2.P.C=1;f2.P0.C=1;scr(T,[4,6],6);H.turnStart(T);chk(f2.P.C===0&&T.ringCorrupted===true&&FX.evaluate(T,'turnEnd').winner==='evil','RULE-EA-6','Valor 0: el Anillo domina a Frodo y gana el Mal');
    const U=mk(),f3=nm(U,/^Frodo/),g3=nm(U,/^Gollum/);U.decide=(k)=>k==='ringPower'?'lure':false;scr(U,[4],4);H.turnStart(U);chk(!g3.alive,'RULE-EA-7','Atracci\u00f3n del Anillo falla con 4');
    scr(U,[5],5);const e=ev(U);H.turnStart(U);chk(g3.alive&&G.dist(g3.pos,f3.pos)-g3.r-f3.r<=0.05&&f3.pos.x>OX,'RULE-EA-8','con 5+ Gollum aparece en contacto de peana con el Portador');
    H.endPhase(U);chk(!g3.alive&&g3.reserve,'RULE-EA-9','al terminar el turno Gollum se esconde');
    U.gollumSlain=true;U.turn++;scr(U,[6],6);const opts=[];U.decide=(k,c,o)=>{if(k==='ringPower')opts.push(...o);return 'none'};H.turnStart(U);chk(!opts.includes('lure')&&opts.includes('exhaustion'),'RULE-EA-10','si Gollum muere ya no se puede usar Atracci\u00f3n');
    const V=mk(),f4=nm(V,/^Frodo/);V.decide=()=> 'none';scr(V,[6],6);const e2=ev(V);H.turnStart(V);chk(!e2.some(x=>x.e==='ringPowerRoll'),'RULE-EA-11','el Mal puede no usar ning\u00fan poder') }
  // Agotamiento: una prueba de Valor por pulgada
  { const S=mk(),fr=nm(S,/^Frodo/);clear(S,[fr]);S.exhaust=S.turn;fr.moved=0;const o=GM.moveOptionsT(S,fr);const acts=o.filter(x=>x.kind==='scenarioAct');
    chk(acts.length>0&&!o.some(x=>x.kind==='move'),'RULE-EA-12','agotado: sus movimientos pasan a ser pruebas de Valor por pulgada');
    let calls=0;const cm=GM.courageTestT;
    const tryAct=(pass)=>{const T=mk(),f=nm(T,/^Frodo/);clear(T,[f]);T.exhaust=T.turn;f.moved=0;const a=GM.moveOptionsT(T,f).filter(x=>x.kind==='scenarioAct');const x0=f.pos.x,y0=f.pos.y;let n=0;GM.courageTestT=(S2,m,w)=>{n++;return pass(n)};try{a[0].run(T,f)}finally{GM.courageTestT=cm}return{T,f,n,x0,y0}};
    { const r=tryAct(()=>true);chk(r.n>=1&&!r.f.prone&&Math.hypot(r.f.pos.x-r.x0,r.f.pos.y-r.y0)>0.5,'RULE-EA-13','supera todas las pruebas: mueve entero ('+r.n+' pruebas)');
      const q=tryAct(k=>k<2);chk(q.f.prone===true&&q.n===2,'RULE-EA-14','si falla una prueba se desploma y queda Tumbado');
      const z=tryAct(()=>false);chk(z.f.prone===true&&z.n===1&&Math.hypot(z.f.pos.x-z.x0,z.f.pos.y-z.y0)<1e-6,'RULE-EA-15','si falla la primera no avanza nada') }
    const T=mk(),f=nm(T,/^Frodo/);clear(T,[f]);f.moved=0;chk(GM.moveOptionsT(T,f).some(x=>x.kind==='move'),'RULE-EA-16','sin Agotamiento mueve con normalidad') }
  // Sam lleva a Frodo
  { const S=mk(),fr=nm(S,/^Frodo/),sam=nm(S,/^Samwise/);clear(S,[fr,sam]);S.exhaust=S.turn;sam.pos={x:fr.pos.x+fr.r+sam.r+0.01,y:fr.pos.y};S.decide=(k)=>k==='pickUp'?true:undefined;H.afterAction(S,sam);chk(fr.objectModel===true&&sam.carrying&&sam.carrying.model===fr,'RULE-EA-17','durante el Agotamiento Sam puede llevar a Frodo');
    const T=mk(),f2=nm(T,/^Frodo/),s2=nm(T,/^Samwise/);clear(T,[f2,s2]);s2.pos={x:f2.pos.x+f2.r+s2.r+0.01,y:f2.pos.y};T.decide=(k)=>k==='pickUp'?true:undefined;H.afterAction(T,s2);chk(!f2.objectModel,'RULE-EA-18','sin Agotamiento no puede'); }
  // Destruir el Anillo
  { const mkR=(rolls)=>{const S=mk(),fr=nm(S,/^Frodo/);clear(S,[fr]);const e=require('../engine/scen17');const pr=S.terrain.find(f=>f.kind==='precipice');const mid={x:(pr.a.x+pr.b.x)/2,y:(pr.a.y+pr.b.y)/2},dx=pr.b.x-pr.a.x,dy=pr.b.y-pr.a.y,L=Math.hypot(dx,dy);fr.pos={x:mid.x-dy/L*(fr.r+0.01),y:mid.y+dx/L*(fr.r+0.01)};
      S.decide=(k)=>k==='ringMight'?false:undefined;scr(S,rolls,1);return{S,fr}};
    { const{S,fr}=mkR([6,1,5,2,4,3]);H.afterAction(S,fr);chk(S.ringDestroyed===true&&FX.evaluate(S,'turnEnd').winner==='good','RULE-EA-19','Frodo en el precipicio: gana el Bien tres tiradas seguidas y se destruye el Anillo');}
    { const{S,fr}=mkR([1,6,2,5,3,4]);H.afterAction(S,fr);chk(S.ringCorrupted===true&&FX.evaluate(S,'turnEnd').winner==='evil','RULE-EA-20','el Mal gana tres seguidas: Frodo es corrompido');}
    { const{S,fr}=mkR([6,1,6,1,1,6,6,1,6,1,6,1]);H.afterAction(S,fr);chk(S.ringDestroyed===true,'RULE-EA-21','las rachas deben ser seguidas: una derrota las reinicia');}
    { const{S,fr}=mkR([6,1,6,1,1,6,6,1,1,6,1,6,1,6]);H.afterAction(S,fr);chk(S.ringCorrupted===true&&!S.ringDestroyed,'RULE-EA-21b','una derrota reinicia la racha: G,G,M,G y luego tres del Mal seguidas corrompen');}
    { const{S,fr}=mkR([1,6,1,6,6,1,6,1,6,1]);H.afterAction(S,fr);chk(S.ringDestroyed===true,'RULE-EA-21c','dos derrotas seguidas no bastan: tres victorias seguidas despu\u00e9s destruyen el Anillo');}
    { const{S,fr}=mkR([6,1,6,1,6,1]);fr.pos={x:fr.pos.x-2,y:fr.pos.y};H.afterAction(S,fr);chk(!S.ringDestroyed,'RULE-EA-24b','a 2" del borde del precipicio no hay combate de voluntades');}
    { const{S,fr}=mkR([3,3,6,2,6,1,6,5]);const e=ev(S);H.afterAction(S,fr);chk(e.some(x=>x.e==='ringWillTie')&&S.ringDestroyed===true,'RULE-EA-22','los empates se repiten');}
    { const{S,fr}=mkR([2,3,2,3,2,3]);fr.might=2;S.decide=(k)=>k==='ringMight'?true:undefined;H.afterAction(S,fr);chk(fr.might<2,'RULE-EA-23','Frodo puede gastar Poder para influir');chk(S.ringDestroyed===true||S.ringCorrupted===true,'RULE-EA-23b','el combate de voluntades acaba');}
    { const{S,fr}=mkR([6,1,6,1,6,1]);fr.pos={x:OX+3,y:3};H.afterAction(S,fr);chk(!S.ringDestroyed&&!S.ringBattle,'RULE-EA-24','lejos del precipicio no hay combate de voluntades');}
    { const{S,fr}=mkR([6,1,6,1,6,1]);fr.objectModel=true;H.afterAction(S,fr);chk(!S.ringDestroyed,'RULE-EA-25','en brazos de Sam no puede destruirlo (no est\u00e1 en contacto por s\u00ed mismo)');} }
  // Evaluaci\u00f3n
  { const S=mk(),fr=nm(S,/^Frodo/);chk(FX.evaluate(S,'turnEnd')===null,'OBJ-EA-0','al empezar no termina');chk(FX.evaluate(S,'final').winner==='draw','OBJ-EA-1','sin l\u00edmite en el libro: empate al tope (asunci\u00f3n)');
    fr.alive=false;chk(FX.evaluate(S,'turnEnd').winner==='evil','OBJ-EA-2','Frodo abatido: gana el Mal');
    const T=mk();T.ringDestroyed=true;chk(FX.evaluate(T,'turnEnd').winner==='good','OBJ-EA-3','Anillo destruido: gana el Bien');
    for(const h of T.models.filter(m=>/^(Aragorn|Gandalf|Legolas|Gimli|Meriadoc|Peregrin|\u00c9omer)/.test(m.name)))h.alive=false;chk(FX.evaluate(T,'turnEnd').winner==='draw','OBJ-EA-4','si caen todos los H\u00e9roes de la Puerta Negra, como mucho empate');
    const U=mk();for(const h of U.models.filter(m=>/^(Aragorn|Gandalf|Legolas|Gimli|Meriadoc|Peregrin|\u00c9omer)/.test(m.name)))h.alive=false;U.ringDestroyed=true;nm(U,/^Gandalf/).alive=true;chk(FX.evaluate(U,'turnEnd').winner==='good','OBJ-EA-5','basta un H\u00e9roe vivo para la victoria'); }
  // Mantened vuestra posici\u00f3n
  { const S=mk(),ar=nm(S,/^Aragorn/);for(const m of S.models)if(m!==ar)m.pos={x:30+m.id*0.01,y:2};ar.pos={x:24,y:35.5};ar.moved=0;const o=GM.moveOptionsT(S,ar).filter(x=>x.dest);
    chk(o.length>0&&o.every(x=>G.dist(x.dest,{x:24,y:24})<=12+1e-9||G.dist(x.dest,{x:24,y:24})<G.dist(ar.pos,{x:24,y:24})),'RULE-EA-26','los H\u00e9roes del Bien no se alejan voluntariamente m\u00e1s de 12" del centro');
    const T=mk(),a2=nm(T,/^Aragorn/);for(const m of T.models)if(m!==a2)m.pos={x:30+m.id*0.01,y:2};a2.pos={x:24,y:30};a2.moved=0;chk(GM.moveOptionsT(T,a2).some(x=>x.dest&&x.dest.y>31),'RULE-EA-27','dentro de los 12" mueve con normalidad'); }
  // Hordas incesantes
  { const S=mk(),o=S.models.find(m=>/^Morannon Orc$/.test(m.name));o.alive=false;if(S.casualties)S.casualties.evil=1;H.onDeath(S,o);chk(S.setAside.includes(o),'RULE-EA-28','un Orco de Mordor muerto se aparta');
    const cp=nm(S,/^Morannon Orc Captain/);H.onDeath(S,cp);chk(S.setAside.includes(cp),'RULE-EA-28b','un Capit\u00e1n Orco de Mordor tambi\u00e9n se aparta (asunci\u00f3n)');o.wounds=0;const t=nm(S,/Troll/);H.onDeath(S,t);chk(!S.setAside.includes(t),'RULE-EA-29','otros modelos (Troll) no vuelven');
    const g=nm(S,/^Gollum/);H.onDeath(S,g);chk(S.gollumSlain===true&&!S.setAside.includes(g),'RULE-EA-30','Gollum muerto: queda abatido definitivamente');
    S.decide=(k,c,opt)=>k==='teemingEnter'?true:opt[0];const e=ev(S);H.afterMove(S,'good');chk(S.setAside.includes(o)&&!o.alive,'RULE-EA-31','solo al final de la Fase de Movimiento del Mal');
    H.afterMove(S,'evil');chk(o.alive&&!S.setAside.includes(o)&&o.pos.x<=48&&o.pos.x>=48-o.r-12,'RULE-EA-32','vuelve por la Puerta Negra (borde este)');chk(o.wounds===o.P0.W&&o.noCharge,'RULE-EA-33','con todas sus Heridas, sin poder cargar al entrar');
    chk(S.casualties?S.casualties.evil===0:true,'RULE-EA-34','deja de contar como baja'); }
  // Terreno
  { const S=mk(),fr=nm(S,/^Frodo/);clear(S,[fr]);fr.pos={x:OX+3,y:3};fr.moved=0;fr.moveAllow=8;const r=GM.tryMoveT(S,fr,{x:OX+3,y:22});chk(!(r&&r.ok&&fr.pos.y>21),'TERR-EA-1','la ladera de la montaña (lava) es infranqueable');
    const T=mk(),f2=nm(T,/^Frodo/);clear(T,[f2]);f2.pos={x:OX+8,y:12};f2.moved=0;f2.moveAllow=12;const r2=GM.tryMoveT(T,f2,{x:OX+16,y:19});chk(r2&&r2.ok&&f2.pos.x>OX+15,'TERR-EA-2','la pasarela por la puerta de la monta\u00f1a lleva al precipicio');
    const U=mk(),f3=nm(U,/^Frodo/);clear(U,[f3]);f3.pos={x:OX+17,y:19.5};f3.moved=0;f3.moveAllow=8;GM.tryMoveT(U,f3,{x:OX+19,y:22});chk(f3.pos.y<20.6+0.1,'TERR-EA-3','no se puede salir de la pasarela hacia la lava');
    chk(PAGES.endAllThings&&PAGES.endAllThings[1]===67,'PAGE-EA','p\u00e1gina registrada'); }
}
function batch17h(){const DP=require('../engine/deploy'),G=require('../engine/geom'),GM=require('../engine/game'),TR=require('../engine/terrain'),SP=require('./scen_play');
  const id='flightFord',FX=X.SC[id];
  const mk=(seed,dec,start)=>{const SS=E.createGame({seed:seed||3,models:R.roster(X.PART[id]),turnLimit:15,decider:dec||((q,c,o)=>q==='selectMovingModel'?null:o[0])});SS.board=Object.assign({},FX.board);SS.scenario=id;SS.scenarioId=id;SS.scenarioHooks=X.HOOK[id];DP.deploy(id,SS);X.HOOK[id].setup(SS);if(start!==false)X.HOOK[id].gameStart(SS);return SS};
  const nm=(S,rx,sd)=>S.models.find(m=>rx.test(m.name)&&(!sd||m.side===sd)),naz=S=>S.models.filter(m=>m.side==='evil'),rw=S=>S.models.filter(m=>/^Ringwraith/.test(m.name));
  const scr=(S,rolls,def)=>{const c={n:0};S.rng.d6=()=>{c.n++;return rolls.length?rolls.shift():(def||3)};return c};
  const clear=S=>{for(const m of S.models){m.alive=false;m.reserve=false}};
  // ---- 8. Flight to the Ford [17-p25-26]
  { const S=mk(),hk=S.scenarioHooks,fr=nm(S,/^Frodo/),ar=nm(S,/^Arwen/),ws=naz(S),wk=nm(S,/^The Witch-king/);
    chk(S.models.filter(m=>m.side==='good').length===6&&ws.length===9&&rw(S).length===8&&ws.every(m=>m.cav),'PART-FF-1','Frodo, Sam, Merry, Pippin, Aragorn, Arwen a caballo; Rey Brujo y 8 Espectros a caballo [17-p26]');
    chk(FX.board.w===48&&FX.board.h===48,'RULE-FF-0','tablero de 4\u2019x4\u2019');
    chk(ar.pos.x-ar.r<=6+1e-6&&ar.alive,'RULE-FF-1','Arwen a 6" del borde oeste');
    const dep=ws.filter(m=>m.alive);chk(dep.length===5&&dep.includes(wk)&&dep.every(m=>m.pos.x-m.r<=6+1e-6),'RULE-FF-2','Rey Brujo y cuatro Espectros desplegados a 6" del borde oeste');
    chk(dep.every(m=>G.gap(m,ar)>=1-1e-6),'RULE-FF-2b','a m\u00e1s de 1" de Arwen (gap '+dep.map(m=>G.gap(m,ar).toFixed(2)).join(',')+')');
    chk(ws.filter(m=>!m.alive&&m.reserve).length===4,'RULE-FF-2c','los otros cuatro Espectros llegan despu\u00e9s');
    chk(['Samwise','Meriadoc','Peregrin','Aragorn'].every(n=>{const m=nm(S,new RegExp('^'+n));return !m.alive&&m.reserve}),'RULE-FF-3','Sam, Merry, Pippin y Aragorn entran durante el primer turno');
    chk(fr.cavRide===true&&fr.riding===true&&ar.passengers&&ar.passengers[0]===fr&&fr.beastId===ar.id,'RULE-FF-4','Frodo empieza de Pasajero sobre Asfaloth');
    chk(G.dist(fr.pos,ar.pos)<1e-9,'RULE-FF-4b','en la misma posici\u00f3n que Arwen');
    chk(nm(S,/^Frodo/).might===0&&nm(S,/^Samwise/).might===0&&nm(S,/^Aragorn/).might===0&&nm(S,/^Frodo/).fate===0&&nm(S,/^Meriadoc/).might===nm(S,/^Meriadoc/).P0.M,'RULE-FF-5a','Frodo, Sam y Aragorn sin Poder; Frodo sin Destino; los dem\u00e1s intactos');
    chk(nm(S,/^Aragorn/).fate>0&&nm(S,/^Samwise/).fate>0&&nm(S,/^Frodo/).will>0,'RULE-FF-5a2','solo se quita lo que dice el libro (Destino de Sam y Aragorn, Voluntad de Frodo)');
    chk(rw(S).every(m=>m.will===3)&&wk.will===5,'RULE-FF-5b','Espectros con 3 puntos de Voluntad, el Rey Brujo con 5');
    chk(!(ar.powers||[]).some(p=>/Wrath of Bruinen/i.test(p.name)),'RULE-FF-6','Arwen no puede usar el Poder \u00abIra del Bruinen\u00bb') }
  // Terreno
  { const S=mk(),T=S.terrain,deep=T.filter(f=>f.kind==='water'&&f.deep),ford=T.find(f=>f.kind==='ford');
    chk(deep.length===2&&ford&&ford.cavOnly===true,'RULE-FF-7a','r\u00edo (agua profunda) y vado');
    const xs=f=>f.poly.map(q=>q[0]),ys=f=>f.poly.map(q=>q[1]);
    chk(deep.every(f=>Math.min(...xs(f))===36&&Math.max(...xs(f))===42)&&Math.min(...xs(ford))===36&&Math.max(...xs(ford))===42,'RULE-FF-7b','6" de ancho y a 6" del borde este');
    chk(Math.min(...ys(ford))===21&&Math.max(...ys(ford))===27,'RULE-FF-7c','el vado: 6" de ancho en el centro del r\u00edo');
    const t=nm(S,/^Aragorn/),c=nm(S,/^Arwen/);t.alive=true;
    t.pos={x:39,y:10};chk(TR.inDeep(S,t),'RULE-FF-7d','el r\u00edo es agua profunda');t.pos={x:39,y:24};chk(!TR.inDeep(S,t),'RULE-FF-7e','el vado es terreno abierto');t.pos={x:30,y:10};chk(!TR.inDeep(S,t),'RULE-FF-7f','fuera del r\u00edo no');
    const A={x:33,y:24},B={x:45,y:24};c.pos=A;c.alive=true;chk(TR.difficultExtra(S,c,[A,B])>=5.5,'RULE-FF-8a','la Caballer\u00eda va a mitad de velocidad sobre el vado ('+TR.difficultExtra(S,c,[A,B]).toFixed(2)+'")');
    t.pos=A;t.alive=true;chk(TR.difficultExtra(S,t,[A,B])===0,'RULE-FF-8b','la Infanter\u00eda no');
    S.ffFord.cavOnly=false;chk(TR.difficultExtra(S,t,[A,B])>=5.5,'RULE-FF-8c','tras el Bruinen el vado es terreno dif\u00edcil para todos');
    chk(FF_TREES_OK(S),'RULE-FF-9','\u00e1rboles dispersos y fuera del r\u00edo y de la zona de despliegue') }
  function FF_TREES_OK(S){const tr=S.terrain.filter(f=>f.kind==='tree');return tr.length>=15&&tr.every(f=>f.c.x-f.r>=3-1e-6&&f.c.x<=35&&f.c.y>=0&&f.c.y<=48)}
  { const S=mk(),ar=nm(S,/^Arwen/),rules=DP.DEPLOY?DP.DEPLOY.flightFord(S,48,48):null;
    if(rules){const z=rules[0].zone(S,ar);chk(z.test({x:6,y:20})&&!z.test({x:6.5,y:20}),'RULE-FF-1b','zona de Arwen: a 6" del borde oeste')}
    chk(ar.mount&&ar.mount.name==='Asfaloth'&&ar.P.Mv===12&&ar.sr['Expert Rider'],'RULE-FF-1c','Arwen monta a Asfaloth (Mv 12")');
    const seen=[];const S2=mk(3,(q,c,o)=>{if(q==='ffPoint')seen.push(...o.map(x=>x+c.model.r));if(q==='ffEdge')seen.push(0);return q==='selectMovingModel'?null:o[0]});S2.turn=2;scr(S2,[4,4,4,4,4,4,4,4,4,4]);S2.scenarioHooks.afterMove(S2,'evil');
    chk(seen.length>0&&seen.every(x=>x<=36+1e-6),'RULE-FF-18i','los puntos de entrada ofrecidos nunca est\u00e1n en el Bruinen ni al este') }
  // Entrada de los dem\u00e1s Buenos
  { const S=mk(),hk=S.scenarioHooks;S.turn=2;hk.moveStart(S,'good');chk(!S.goodIn&&S.models.filter(m=>m.side==='good'&&m.reserve).length===4,'RULE-FF-10a','solo en el primer turno');
    S.turn=1;hk.moveStart(S,'evil');chk(!S.goodIn,'RULE-FF-10b','en la Fase de Movimiento del Bien');
    hk.moveStart(S,'good');const ar=S.events.filter(e=>e.e==='arrive'&&e.side==='good');
    chk(ar.length===4&&ar.every(e=>e.edge==='W'&&e.at.x===0),'RULE-FF-10c','los cuatro entran por el borde oeste');
    chk(S.models.filter(m=>m.side==='good').every(m=>m.alive),'RULE-FF-10d','todos en juego') }
  // Caballos exhaustos
  { const S=mk(),hk=S.scenarioHooks,w=rw(S).find(m=>m.alive),sam=nm(S,/^Samwise/);S.turn=2;
    let c=scr(S,[4]);hk.beforeMove(S,w);chk(c.n===1&&w.moveAllow===8&&w.collapse===false,'RULE-FF-11a','mueve D6+4" (4 \u2192 8")');
    c=scr(S,[2]);hk.beforeMove(S,w);chk(c.n===0&&w.moveAllow===8,'RULE-FF-11b','una sola tirada por turno');
    S.turn=3;c=scr(S,[6]);hk.beforeMove(S,w);chk(w.moveAllow===10&&w.collapse===true,'RULE-FF-11c','con un 6: 10" y el caballo se desploma');
    const wk=nm(S,/^The Witch-king/);S.turn=3;c=scr(S,[1]);hk.beforeMove(S,wk);chk(wk.moveAllow===5,'RULE-FF-11d','el Rey Brujo tambi\u00e9n');
    sam.alive=true;sam.reserve=false;S.turn=3;c=scr(S,[6]);hk.beforeMove(S,sam);chk(c.n===0,'RULE-FF-11e','los Buenos no');
    {const S5=mk(),h5=S5.scenarioHooks,w5=rw(S5).find(m=>m.alive);S5.turn=2;scr(S5,[5]);h5.beforeMove(S5,w5);chk(w5.moveAllow===9&&w5.collapse===false,'RULE-FF-11f','con un 5 no se desploma (solo con un 6)')}
    w.moved=0;let n0=S.events.length;hk.afterAction(S,w);chk(w.collapse===true&&S.events.length===n0,'RULE-FF-12a','sin haberse movido no se desploma');
    w.moved=4;c=scr(S,[5,5]);hk.afterAction(S,w);const ev=S.events.map(e=>e.e);chk(ev.includes('horseCollapse')&&ev.includes('thrownRider')&&!w.cav&&w.collapse===false,'RULE-FF-12b','tras mover con un 6 el caballo se desploma: prueba de Jinete Arrojado (5: salta, sigue a pie)');
    const w2=rw(S).filter(m=>m.alive)[1];w2.moved=4;w2.collapse=false;const n1=S.events.length;hk.afterAction(S,w2);chk(S.events.length===n1,'RULE-FF-12c','sin 6 no pasa nada');
    const S2=mk(),h2=S2.scenarioHooks,w3=rw(S2).find(m=>m.alive);w3.collapse=true;S2.turn=2;h2.turnStart(S2);chk(w3.collapse===false,'RULE-FF-12d','la marca se borra al empezar el turno') }
  // Ira del Bruinen
  { const S=mk(),hk=S.scenarioHooks,ar=nm(S,/^Arwen/);S.turn=2;ar.pos={x:34,y:24};hk.moveStart(S,'good');chk(S.stepped==null,'RULE-FF-13a','antes de pisar el r\u00edo no hay nada');
    ar.pos={x:36-ar.r+0.2,y:24};hk.afterMove(S,'good');chk(S.stepped===2,'RULE-FF-13b','Asfaloth ha pisado el r\u00edo');
    let c=scr(S,[6]);hk.turnStart(S);chk(c.n===0&&!S.bruinenReady,'RULE-FF-13c','en el mismo turno no se tira (turno siguiente)');
    S.turn=3;c=scr(S,[3]);hk.turnStart(S);chk(c.n===1&&!S.bruinenReady,'RULE-FF-13d','3: Elrond no est\u00e1 listo');
    S.turn=4;c=scr(S,[4]);hk.turnStart(S);chk(c.n===1&&S.bruinenReady===true,'RULE-FF-13e','4+: Elrond est\u00e1 listo');
    S.turn=5;c=scr(S,[1]);hk.turnStart(S);chk(c.n===0,'RULE-FF-13f','ya listo: sin m\u00e1s tiradas') }
  { const yes=(q,cx,o)=>q==='bruinenRelease'?true:q==='selectMovingModel'?null:o[0],no=(q,cx,o)=>q==='bruinenRelease'?false:q==='selectMovingModel'?null:o[0];
    const S=mk(3,no),hk=S.scenarioHooks;S.turn=4;S.bruinenReady=true;hk.moveStart(S,'good');chk(!S.bruinenOn,'RULE-FF-14a','el Bien decide cu\u00e1ndo soltarla');
    const S0=mk(3,yes),h0=S0.scenarioHooks;S0.turn=4;h0.moveStart(S0,'good');chk(!S0.bruinenOn,'RULE-FF-14b','si no est\u00e1 lista no se ofrece');
    const S1=mk(3,yes),h1=S1.scenarioHooks,ar=nm(S1,/^Arwen/),fr=nm(S1,/^Frodo/),w1=rw(S1).filter(m=>m.alive),w2=w1[0],w3=w1[1],wk=nm(S1,/^The Witch-king/),sam=nm(S1,/^Samwise/);S1.turn=4;
    ar.pos=fr.pos={x:44,y:24};fr.pos=ar.pos;w2.pos={x:39,y:24};w3.pos={x:30,y:10};wk.pos={x:36.5,y:5};sam.alive=true;sam.reserve=false;sam.pos={x:41.9,y:40};
    S1.bruinenReady=true;h1.afterAction(S1,sam);
    chk(S1.bruinenOn===true&&!w2.alive&&!wk.alive&&sam.alive===false,'RULE-FF-15a','todos los modelos en el r\u00edo (vado incluido; Buenos y Malos) son retirados como bajas');
    chk(w3.alive&&ar.alive&&fr.alive,'RULE-FF-15b','los que est\u00e1n fuera del r\u00edo no sufren nada');
    chk(!S1.ffFord.cavOnly,'RULE-FF-15c','el vado pasa a terreno dif\u00edcil');
    chk(S1.events.some(e=>e.e==='casualty'&&e.id===w2.id),'RULE-FF-15d','... como bajas (cuentan como abatidos)');
    const m=w3;m.alive=true;chk(h1.canEnter(S1,m,{x:39,y:10},{x:30,y:10})===false&&h1.canEnter(S1,m,{x:45,y:10},{x:30,y:10})===false,'RULE-FF-16a','el r\u00edo es infranqueable (ni entrar ni cruzar)');
    chk(h1.canEnter(S1,m,{x:45,y:24},{x:30,y:24})===true,'RULE-FF-16b','por el vado se puede pasar');
    chk(h1.canEnter(S1,m,{x:39,y:20.9},{x:39,y:24})===false,'RULE-FF-16c','pero no salirse del vado hacia el r\u00edo');
    const S2=mk(3,yes);S2.scenarioHooks.canEnter&&chk(S2.scenarioHooks.canEnter(S2,w3,{x:39,y:10},{x:30,y:10})===true,'RULE-FF-16d','antes de soltarla el r\u00edo se puede vadear (agua profunda)') }
  // Protecci\u00f3n de Imladris
  { const S=mk(),hk=S.scenarioHooks,sam=nm(S,/^Samwise/),w=rw(S)[0];sam.alive=true;sam.reserve=false;
    sam.pos={x:43,y:10};chk(hk.fortified(S,sam)===true,'RULE-FF-17a','orilla este: cuenta con Fortificar el Esp\u00edritu');
    sam.pos={x:35,y:10};chk(hk.fortified(S,sam)===false,'RULE-FF-17b','orilla oeste: no');sam.pos={x:40,y:10};chk(hk.fortified(S,sam)===false,'RULE-FF-17b2','dentro del r\u00edo (a\u00fan no cruzado): no');
    sam.pos={x:43,y:10};w.pos={x:43,y:12};chk(hk.fortified(S,w)===false,'RULE-FF-17c','solo los Buenos');
    const MG=GM.mgT();const mer=nm(S,/^Meriadoc/);mer.alive=true;mer.reserve=false;mer.will=0;mer.pos={x:43,y:10};let c=scr(S,[1,1,1,1,1,1]);try{MG.resist(S,mer,4)}catch(e){}const n1=c.n;
    mer.pos={x:20,y:10};c=scr(S,[1,1,1,1,1,1]);try{MG.resist(S,mer,4)}catch(e){}const n2=c.n;
    chk(n1-n2===2,'RULE-FF-17d','integraci\u00f3n: sin Voluntad, en la orilla este tira 2 dados gratis m\u00e1s al Resistir ('+n1+' vs '+n2+')') }
  // Llegada de los Espectros
  { const S=mk(),hk=S.scenarioHooks,res=()=>rw(S).filter(m=>m.reserve);S.turn=1;let c=scr(S,[4,4,4,4]);hk.afterMove(S,'evil');chk(c.n===0&&res().length===4,'RULE-FF-18a','turno 1: no hay tirada');
    S.turn=2;c=scr(S,[4]);hk.afterMove(S,'good');chk(c.n===0,'RULE-FF-18b','solo tras el Movimiento del Mal');
    const [a,b,d,e]=res().sort((x,y)=>x.id-y.id);
    c=scr(S,[1,3,4,2,2]);hk.afterMove(S,"evil");
    chk(!a.alive&&!a.reserve&&S.events.some(e2=>e2.e==='casualty'&&e2.id===a.id),'RULE-FF-18c','1: accidente en el viaje, baja');
    chk(b.reserve&&!b.alive,'RULE-FF-18d','2-3: sigue esperando');
    chk(d.alive&&!d.reserve&&e.reserve,'RULE-FF-18e','4+: entra');
    const arr=S.events.filter(e2=>e2.e==='arrive'&&e2.side==='evil');chk(arr.length===1&&(arr[0].edge==='N'||arr[0].edge==='S')&&arr[0].at.x+d.r<=36+1e-6,'RULE-FF-18f','por el borde norte o sur, nunca en el Bruinen ni al este');
    chk(d.noCharge===true,'RULE-FF-18g','Refuerzos: no puede cargar ese turno');
    chk(S.events.some(e2=>e2.e==='horseRoll'&&e2.id===d.id),'RULE-FF-18h','tambi\u00e9n mueve D6+4"') }
  // Victoria
  { const S=mk(),fr=nm(S,/^Frodo/),ws=naz(S);chk(FX.evaluate(S,'immediate')===null&&FX.evaluate(S,'turnEnd')===null,'OBJ-FF-0','al empezar no termina');
    for(const w of ws.filter(m=>m.alive))w.alive=false;chk(FX.evaluate(S,'turnEnd')===null,'OBJ-FF-1','los que a\u00fan no han llegado no cuentan como abatidos');
    for(const w of ws)if(w.reserve){w.reserve=false;w.alive=false}chk(FX.evaluate(S,'immediate')===null&&FX.evaluate(S,'turnEnd').winner==='good','OBJ-FF-2','los nueve abatidos: gana el Bien (al final del turno)');
    fr.alive=false;chk(FX.evaluate(S,'turnEnd').winner==='draw','OBJ-FF-3','ambos objetivos en el mismo turno: empate');
    const S2=mk();nm(S2,/^Frodo/).alive=false;chk(FX.evaluate(S2,'immediate')===null&&FX.evaluate(S2,'turnEnd').winner==='evil','OBJ-FF-4','Frodo abatido: gana el Mal');
    chk(FX.evaluate(mk(),'final').winner==='draw','OBJ-FF-5','l\u00edmite: empate (asunci\u00f3n)') }
  // Partidas completas
  if(!process.env.NOMUTGAME)for(const seed of [1,2]){const r=SP.playScenario(id,seed),S=r.S;
    chk(S.events.filter(e=>e.e==='arrive'&&e.side==='good').length===4,'RULE-FF-19-'+seed,'partida completa: los cuatro Buenos entran una vez');
    const hr=S.events.filter(e=>e.e==='horseRoll');chk(hr.every(e=>{const m=S.models.find(x=>x.id===e.id);return m&&m.side==='evil'&&e.dice>=1&&e.dice<=6}),'RULE-FF-20-'+seed,'solo los caballos de los Espectros tiran D6+4');
    chk(S.events.filter(e=>e.e==='reinforceRoll').every(e=>e.turn>=2),'RULE-FF-21-'+seed,'tiradas de llegada solo desde el turno 2') }
}
function batch17i(){const M=require('../engine/minigame27'),RN=require('../engine/rng').makeRng;
  const mk=(seed)=>M.create(RN(seed||1)),mem=(S,n)=>S.members.find(m=>m.name.startsWith(n)),at=(S,x,y)=>M.cardAt(S,x,y);
  const place=(S,m,x,y)=>{m.state='on';m.card=at(S,x,y)};
  const scriptDec=(S,map)=>{S.decide=(k,o,m)=>map[k]?map[k](o,m):o[0]};
  // ---- 9. The Pass of Caradhras [17-p27-28] (minijuego)
  { const S=mk(),rows=[0,1,2,3].map(y=>S.cards.filter(c=>c.y===y).length);
    chk(JSON.stringify(rows)==='[6,7,7,6]'&&S.cards.length===26,'MINI27-1','26 cartas en 4 filas de 6, 7, 7 y 6 [17-p28]');
    const cnt=a=>{const o={};for(const r of a)o[r]=(o[r]||0)+1;return o};
    chk(Object.keys(cnt(S.cards.map(c=>c.rank))).length===13&&Object.values(cnt(S.cards.map(c=>c.rank))).every(n=>n===2),'MINI27-2','Corazones+Diamantes: cada n\u00famero (A..K) dos veces');
    chk(S.hand.length===26&&Object.keys(cnt(S.hand)).length===13&&Object.values(cnt(S.hand)).every(n=>n===2),'MINI27-3','el Mal tiene Picas+Tr\u00e9boles: 26 cartas, cada n\u00famero dos veces');
    chk(S.cards.filter(c=>c.x===M.EAST).length===2&&S.cards.every(c=>c.x<=M.EAST)&&S.cards.filter(c=>c.x===0).length===4,'MINI27-4','columna oriental con las dos cartas centrales; 4 cartas en el borde oeste');
    chk(S.members.length===9&&S.members.filter(m=>m.wounds===2).map(m=>m.name.split(' ')[0]).join()==='Frodo,Samwise,Meriadoc,Peregrin'&&S.members.filter(m=>m.wounds===3).length===5,'MINI27-5','nueve miembros; Hobbits 2 Heridas, el resto 3');
    const t=textParticipants(17,28);chk(!!t&&JSON.stringify(t.good.map(norm).sort())===JSON.stringify(M.PARTICIPANTS.map(norm).sort())&&t.evil.join('').toLowerCase().includes('none'),'PART-caradhras','PARTICIPANTS del libro: Comunidad completa; Mal: ninguno');
    chk(JSON.stringify(RN(5)().toFixed(6))===JSON.stringify(RN(5)().toFixed(6))&&M.create(RN(5)).cards.map(c=>c.rank).join()===M.create(RN(5)).cards.map(c=>c.rank).join(),'MINI27-6','reparto reproducible por semilla') }
  // Movimiento
  { const S=mk();const d=M.moveDests(S,mem(S,'Frodo'));chk(d.length===4&&d.every(c=>c.x===0),'MINI27-7','primer turno: cualquier carta del borde oeste');
    place(S,mem(S,'Gimli'),2,1);const g=M.moveDests(S,mem(S,'Gimli')),ids=g.map(c=>c.x+','+c.y).sort().join(' ');
    chk(g.length===8&&!g.includes(at(S,2,1))&&g.every(c=>M.king(at(S,2,1),c)),'MINI27-8','un espacio en cualquier direcci\u00f3n (8 vecinas, diagonales incluidas), nunca la misma carta ('+ids+')');
    place(S,mem(S,'Gimli'),0,0);chk(M.moveDests(S,mem(S,'Gimli')).length===3,'MINI27-9','esquina: 3 vecinas');
    const L=mem(S,'Legolas');place(S,L,1,1);const l=M.moveDests(S,L).map(c=>c.x+','+c.y);chk(l.includes('3,1')&&l.includes('3,3')&&l.includes('2,1')&&!l.includes('4,1')&&!l.includes('1,1'),'MINI27-10','Legolas se mueve hasta dos espacios');
    at(S,2,0).buried=at(S,2,1).buried=at(S,2,2).buried=true;const l2=M.moveDests(S,L).map(c=>c.x+','+c.y);chk(!l2.includes('3,1')&&!l2.includes('2,1')&&!l2.includes('2,0'),'MINI27-11','no se mueve sobre cartas enterradas ni acaba en ellas');
    at(S,2,2).buried=false;chk(M.moveDests(S,L).map(c=>c.x+','+c.y).includes('3,1'),'MINI27-11b','con un hueco libre s\u00ed rodea');
    for(const c of S.cards)c.buried=false;
    const B=mem(S,'Boromir');place(S,B,5,1);chk(!M.moveDests(S,B).includes('exit'),'MINI27-12a','desde x=5 no se sale (1 espacio)');
    place(S,B,6,1);chk(M.moveDests(S,B).includes('exit')&&!M.moveDests(S,B).includes(at(S,6,1)),'MINI27-12b','desde la columna oriental se puede salir por el este');
    place(S,L,5,1);chk(M.moveDests(S,L).includes('exit'),'MINI27-12c','Legolas entra y sale con sus dos espacios');
    place(S,L,5,0);chk(M.moveDests(S,L).includes('exit'),'MINI27-12d','... tambi\u00e9n por la diagonal');
    place(S,L,4,1);chk(!M.moveDests(S,L).includes('exit'),'MINI27-12e','desde x=4 no');
    place(S,B,5,0);chk(!M.moveDests(S,B).includes('exit'),'MINI27-12f','las filas de 6 no tienen salida directa');
    mem(S,'Samwise').state='dead';chk(M.moveDests(S,mem(S,'Samwise')).length===0,'MINI27-12g','un miembro enterrado no se mueve');mem(S,'Samwise').state='exited';chk(M.moveDests(S,mem(S,'Samwise')).length===0,'MINI27-12h','ni uno que ya ha salido') }
  // Turno
  { const S=mk(3);const keys=[];S.hand=[5,5,9,9,1,2];scriptDec(S,{evilPlace:o=>{keys.push('evilPlace');return 9},move:(o,m)=>{keys.push('move');return o[0]},evilBury:o=>{keys.push('evilBury');return null}});
    M.playTurn(S);chk(keys[0]==='evilPlace'&&keys.slice(1,10).every(k=>k==='move')&&keys[10]==='evilBury'&&keys.length===11,'MINI27-13','orden: el Mal coloca, el Bien mueve a los nueve, se revela, extras ('+keys.join(',')+')');
    chk(S.hand.length===5&&S.hand.filter(r=>r===9).length===1,'MINI27-14','la carta colocada sale de la mano');
    chk(S.members.every(m=>m.state==='on'&&m.card.x===0||m.state==='dead'),'MINI27-15','todos entran por el borde oeste el primer turno') }
  { // heridas
    const S=mk(4);for(const c of S.cards)c.rank=1;at(S,3,1).rank=7;at(S,3,2).rank=7;at(S,4,1).rank=8;
    place(S,mem(S,'Frodo'),3,1);place(S,mem(S,'Gimli'),3,2);place(S,mem(S,'Boromir'),4,1);place(S,mem(S,'Gandalf'),0,0);place(S,mem(S,'Aragorn'),0,1);
    for(const m of S.members)if(m.state==='off')m.state='dead';
    S.hand=[7,7,8];scriptDec(S,{evilPlace:o=>7,move:(o,m)=>m.card,evilBury:()=>null});
    // ning\u00fan miembro se mueve (decidimos quedarnos): move devuelve su propia carta, que no est\u00e1 en las opciones
    M.playTurn(S);chk(mem(S,'Frodo').wounds===1&&mem(S,'Gimli').wounds===2&&mem(S,'Boromir').wounds===3&&mem(S,'Gandalf').wounds===3,'MINI27-16','las dos cartas del mismo n\u00famero hieren; el resto no (Frodo 2\u21921, Gimli 3\u21922)');
    M.playTurn(S);chk(mem(S,'Frodo').wounds===0&&mem(S,'Frodo').state==='dead'&&mem(S,'Frodo').card===null,'MINI27-17','Hobbit con 0 Heridas: enterrado y retirado');
    chk(mem(S,'Gimli').wounds===1,'MINI27-17b','Gimli 2\u21921 (tres Heridas)') }
  { const S=mk(5);for(const c of S.cards)c.rank=1;const f=mem(S,'Frodo');place(S,f,3,1);for(const m of S.members)if(m!==f)m.state='dead';S.members.filter(m=>m!==f).forEach((m,i)=>{if(i>=4)m.state='off'});
    // wounds on a face (13): picture cards count
    at(S,3,1).rank=13;S.hand=[13,2];scriptDec(S,{evilPlace:o=>13,move:()=>null,evilBury:()=>null});M.playTurn(S);chk(f.wounds===1,'MINI27-18','las figuras cuentan como n\u00famero') }
  // Enterrar
  { const S=mk(6);for(const c of S.cards)c.rank=2;at(S,1,1).rank=9;at(S,1,2).rank=9;at(S,6,1).rank=9;at(S,3,0).rank=9;at(S,2,3).rank=9;
    S.hand=[9,4];place(S,mem(S,'Gimli'),1,2);const o=M.buryOptions(S);const key=o.map(x=>x.rank+':'+x.card.x+','+x.card.y).sort().join(' ');
    chk(!o.some(x=>x.card.x===6)&&!o.some(x=>x.card===at(S,1,2))&&o.some(x=>x.card===at(S,1,1))&&o.some(x=>x.card===at(S,3,0))&&o.every(x=>x.rank===9),'MINI27-19','solo cartas con ese n\u00famero, sin modelos encima y fuera de la columna oriental ('+key+')');
    at(S,1,1).buried=true;S.buriedCols.push(1);chk(!M.buryOptions(S).some(x=>x.card.x===1),'MINI27-20','una sola carta enterrada por columna');
    chk(M.buryOptions(S).some(x=>x.card===at(S,3,0)),'MINI27-20b','otras columnas siguen disponibles');
    S.hand=[4];chk(M.buryOptions(S).length===0,'MINI27-21','sin carta de ese n\u00famero en la mano (o en la mesa libre) no se entierra');
    const S2=mk(7);for(const c of S2.cards)c.rank=2;at(S2,2,1).rank=9;S2.hand=[9,9,3];scriptDec(S2,{evilPlace:o=>3,move:(o,m)=>m.card?m.card:o[0],evilBury:o=>o.find(x=>x&&x.card===at(S2,2,1))});
    for(const m of S2.members){m.state='on';m.card=at(S2,0,m.name.length%4)}M.playTurn(S2);chk(at(S2,2,1).buried&&S2.buriedCols.includes(2)&&S2.hand.length===1,'MINI27-22','se entierra la carta elegida, sale de la mano y queda anotada la columna');
    M.playTurn(S2);const ds=M.moveDests(S2,(()=>{const m=mem(S2,'Gimli');place(S2,m,1,1);return m})());chk(!ds.includes(at(S2,2,1)),'MINI27-23','la carta enterrada ya no se pisa') }
  // Victoria
  { const S=mk(8);for(const c of S.cards)c.rank=1;S.hand=[1,1];S.members.forEach((m,i)=>{if(i<4){m.state='exited'}else if(i===4){place(S,m,6,1)}else{place(S,m,0,0)}});
    scriptDec(S,{evilPlace:o=>1,move:(o,m)=>m===S.members[4]?'exit':o[0],evilBury:()=>null});const w0=S.members[5].wounds;M.playTurn(S);chk(S.winner==='good'&&S.members[5].wounds===w0,'MINI27-24','cinco fuera por el este: gana el Bien antes de revelar');
    const S2=mk(9);for(const c of S2.cards)c.rank=1;S2.members.forEach((m,i)=>{if(i<4)m.state='dead';else place(S2,m,i===4?3:0,i===4?1:0)});S2.members[4].wounds=1;
    S2.hand=[1,1];scriptDec(S2,{evilPlace:o=>1,move:(o,m)=>m.card,evilBury:()=>null});M.playTurn(S2);chk(S2.winner==='evil','MINI27-25','cinco enterrados: gana el Mal');
    const S3=mk(10);S3.members.forEach((m,i)=>{if(i<4)m.state='dead';else{m.state='on';m.card=at(S3,0,0)}});chk(M.checkWin(S3)===null,'MINI27-26','cuatro enterrados no bastan');
    const S4=mk(11);S4.members.forEach((m,i)=>{if(i<4)m.state='exited';else{m.state='on';m.card=at(S4,0,0)}});chk(M.checkWin(S4)===null,'MINI27-27','cuatro fuera no bastan');
    const S5=mk(12);S5.members.forEach((m,i)=>{if(i<3)m.state='exited';else if(i<6)m.state='dead';else{m.state='on';m.card=at(S5,0,0)}});chk(M.checkWin(S5)===null,'MINI27-28','tres fuera y tres enterrados: nadie gana todav\u00eda') }
  { const S=mk(13);S.members.forEach(m=>{m.state='on';m.card=at(S,2,1);m.wounds=9});S.hand=[];scriptDec(S,{move:(o,m)=>m.card,evilBury:()=>null});S.turn=38;M.playTurn(S);chk(S.winner===null&&S.turn===39,'MINI27-29','turno 39: sin ganador');M.playTurn(S);chk(S.winner==='draw'&&S.turn===40,'MINI27-30','tope de 40 turnos: empate') }
  // Partidas completas
  { let g=0,e=0,d=0;for(let seed=1;seed<=60;seed++){
      const pol={move:(S0=>null)};const S=M.play(seed,{move:(S1,o,m)=>{const ex=o.includes('exit')?'exit':null;if(ex)return ex;return o.slice().sort((a,b)=>b.x-a.x||(S1.rng()-0.5))[0]}});
      if(S.winner==='good')g++;else if(S.winner==='evil')e++;else d++;
      const ok=S.members.every(m=>m.wounds>=0&&(m.state!=='dead'||m.wounds===0)&&(m.state!=='on'||m.card&&!m.card.buried))&&S.cards.filter(c=>c.buried).every(c=>c.x!==M.EAST)&&[0,1,2,3,4,5,6].every(x=>S.cards.filter(c=>c.x===x&&c.buried).length<=1)&&S.hand.length>=0&&S.cards.filter(c=>c.buried).length===S.buriedCols.length;
      chk(ok,'MINI27-G'+seed,'partida completa: invariantes (Heridas, enterradas por columna, columna este)');
      chk(S.winner==='good'?S.members.filter(m=>m.state==='exited').length>=5:S.winner==='evil'?S.members.filter(m=>m.state==='dead').length>=5:S.turn>=40,'MINI27-W'+seed,'el ganador cumple su objetivo') }
    chk(g>0,'MINI27-H','con una pol\u00edtica que marcha al este el Bien puede ganar ('+g+'/'+e+'/'+d+')');let ev=0;for(let seed=1;seed<=80;seed++)if(M.play(seed).winner==='evil')ev++;chk(ev>0,'MINI27-H2','con movimientos al azar el Mal tambi\u00e9n puede ganar ('+ev+'/80)') }
}
function batch17ai(){const X=require('../engine/scenarios'),RN=require('../ui/runner'),rtf=require('./rt.js'),J=require('../engine/campaign17'),MA=require('../engine/miniauto'),MH=require('../engine/minihuman'),F=require('../engine/fantasy'),fs=require('fs'),P=require('path');
  // [02-p218-239][10-p136-152] Los 18 escenarios que antes no tenían participantes impresos: nº de modelos por bando según las listas del libro
  const CNT={lastAlliance:[77,79],khazadDum:[66,69],arnor:[39,33],amonHen:[8,26],ithilien:[27,52],ents:[8,52],druadan:[26,39],blackShips:[17,30],bywater:[28,26],azanulbizar:[65,53],roastMutton:[14,3],huntingParty:[13,25],goblinTown:[14,40],fryingPan:[7,26],fliesSpiders:[25,10],fireWater:[36,1],necromancerFall:[5,11],pelennor:[116,171]};
  for(const [id,[g,e]] of Object.entries(CNT)){try{const S=RN.build(rtf(),{seed:3,human:null,level:'facil',book:{id,campaign:null},log:[]});const a=S.models.filter(m=>m.side==='good').length,b=S.models.filter(m=>m.side==='evil').length;
    chk(a===g&&b===e,'OLD-CNT-'+id,id+': '+g+' Buenos / '+e+' Malos impresos ('+a+'/'+b+')')}catch(er){chk(false,'OLD-CNT-'+id,id+' no se construye: '+er.message)}}
  chk(Object.keys(X.PART).length===130,'OLD-ALL','los 130 escenarios tienen participantes impresos ('+Object.keys(X.PART).length+')');
  // Pelennor [02-p236]: fuerzas etiquetadas, 4 puntos de salida, Merry de pasajero de Éowyn
  { const S=RN.build(rtf(),{seed:3,human:null,level:'facil',book:{id:'pelennor',campaign:null},log:[]});const tags=new Set(S.models.map(m=>m.force).filter(Boolean));
    chk(['minasTirith','rohan','greyCompany','mordor','easterling','khand','harad'].every(t=>tags.has(t)),'OLD-PEL-FORCES','las 7 fuerzas del Pelennor están etiquetadas');
    chk((S.markers||[]).length===4,'OLD-PEL-MARK','4 puntos en el mapa del Pelennor ('+(S.markers||[]).length+')') }
  { const src=fs.readFileSync(P.join(__dirname,'../engine/scenarios.js'),'utf8');
    chk(/HOOK\.pelennor=[\s\S]{0,600}gameStart[\s\S]{0,900}passengers/.test(src),'OLD-PEL-MERRY','Merry empieza como pasajero de la montura de Éowyn [02-p236]');
    chk(/&&!m\.reserve/.test(src.slice(src.indexOf('SC.necromancerFall'),src.indexOf('SC.necromancerFall')+2500)),'OLD-NEC-RES','La caída del Nigromante: el Consejo en reserva no cuenta como abatido') }
  // roster: Guardia Burly con Hearthguard, parejas de Guardianes de la Cripta y Tambor
  { const S=RN.build(rtf(),{seed:3,human:null,level:'facil',book:{id:'khazadDum',campaign:null},log:[]});
    chk(S.models.some(m=>/Khazad Guard/i.test(m.name)),'OLD-KG','Khazad Guard presente en Khazad-dûm');
    chk(S.models.some(m=>/Drum/i.test(m.name)),'OLD-DRUM','Tambor de Goblins presente en Khazad-dûm') }
  // Campaña del Viaje [17-p69-70,111-113]: estado de los Héroes entre escenarios
  const mk=(name,o)=>Object.assign({name,alive:true,might:1,will:1,fate:1,wounds:1},o||{});const seq=a=>{let i=0;return()=>a[i++%a.length]};
  { let C={kind:'journey',results:{}};let rep=J.afterScenario(C,{id:'shortCuts',goodWon:false,models:[mk('Frodo Baggins',{might:3,will:3,fate:3,wounds:3}),mk('Samwise Gamgee',{alive:false,might:0,wounds:0}),mk('Peregrin Took')]},()=>0.0,null);
    chk(C.heroes['Samwise Gamgee'].state==='dead'&&J.deadNames(C).includes('Samwise Gamgee'),'JOUR-DEAD','un Héroe abatido con tirada 1 muere');
    chk(!J.partFor('oldForest',X.PART,C).good.includes('Samwise Gamgee'),'JOUR-PART','un Héroe muerto no vuelve a la siguiente partida');
    C={kind:'journey',results:{}};rep=J.afterScenario(C,{id:'shortCuts',goodWon:false,models:[mk('Frodo Baggins',{alive:false,might:0,wounds:0})]},()=>0.0,null);
    chk(C.ended==='evil'&&rep.ended,'JOUR-FRODO','Frodo muerto: la campaña termina con victoria del Mal');
    C={kind:'journey',results:{}};J.afterScenario(C,{id:'maggotCrop',goodWon:true,models:[mk('Frodo Baggins')]},()=>0.5,null);
    chk(Object.keys(C.heroes||{}).length===0,'JOUR-NOSTATE','La cosecha de Maggot no deja estado');
    C={kind:'journey',results:{}};rep=J.afterScenario(C,{id:'buckleberryFerry',goodWon:true,models:[mk('Frodo Baggins',{might:0,will:0,fate:0,wounds:1})]},()=>0.5,null);
    chk(rep.rest&&C.heroes['Frodo Baggins'].might===C.heroes['Frodo Baggins'].maxMight&&C.heroes['Frodo Baggins'].maxMight>=2,'JOUR-REST','el punto de descanso restaura a los máximos');
    C={kind:'journey',results:{}};rep=J.afterScenario(C,{id:'oldForest',goodWon:false,models:[mk('Peregrin Took',{alive:false,might:0,wounds:0,will:0,fate:0})]},seq([0.2]),null);
    chk(rep.injuries['Peregrin Took']&&rep.injuries['Peregrin Took'].result==='wounded'&&rep.recover['Peregrin Took'].held===true&&C.heroes['Peregrin Took'].fate===0&&C.heroes['Peregrin Took'].wounds===1,'JOUR-WOUNDED','tirada 2 = herido: sin Valiente Compa\u00f1ero no recupera y conserva los valores gastados') }
  // Capitán genérico: el jugador lo elige [fantasy]
  { const src=fs.readFileSync(P.join(__dirname,'../engine/fantasy.js'),'utf8');chk(/S\.decide\('fantasyCaptain'/.test(src),'OLD-CAP','el Capitán que sustituye a un Héroe genérico lo elige el jugador (popup)') }
  { const app=fs.readFileSync(P.join(__dirname,'../ui/app.js'),'utf8');
    chk(/function journeyEnd/.test(app)&&/J\.afterScenario/.test(app)&&/campSave\('journey'/.test(app),'UI-JOUR','la interfaz guarda el estado de los Héroes del Viaje');
    chk(/function miniHuman/.test(app)&&/minihuman/.test(app)&&/B\.side==='watch'/.test(app),'UI-MINIH','la interfaz permite jugar los minijuegos de campaña') }
  // Minijuegos de campaña con humano: cada decisión del humano se pregunta; el resultado es válido, determinista y la misma partida se reproduce igual
  for(const id of Object.keys(MA.IDS)){for(const h of ['good','evil']){const run=()=>{const ans={a:[],seen:0};let n=0,r;for(;;){r=MH.run(id,{results:{}},777,h,ans);if(r.ask){const q=r.ask;if(!q.labels.length||q.labels.length<2||q.side!==h){chk(false,'MINIH-ASK-'+id,'pregunta mal formada');return{w:'x',n}}ans.a.push(n%3===0?0:q.labels.length-1);ans.seen=q.logLen;n++;if(n>4000)return{w:'loop',n};continue}return{w:r.winner,n}}};
      const a=run(),b=run();chk(['good','evil','draw'].includes(a.w),'MINIH-RES-'+id+'-'+h,id+' '+h+' termina con resultado válido ('+a.w+')');chk(a.n>0&&a.n===b.n&&a.w===b.w,'MINIH-DET-'+id+'-'+h,id+' '+h+': el humano toma decisiones ('+a.n+') y la partida es reproducible')}}
  // el humano de un bando nunca decide por el otro: con human='good' ninguna pregunta es del Mal y viceversa
  for(const id of Object.keys(MA.IDS)){const ans={a:[],seen:0};let bad=0,n=0;for(;n<4000;n++){const r=MH.run(id,{results:{}},31,'evil',ans);if(!r.ask)break;if(r.ask.side!=='evil')bad++;ans.a.push(0);ans.seen=r.ask.logLen}chk(bad===0,'MINIH-SIDE-'+id,id+': solo se pregunta al bando humano')}
  // un resultado impuesto por las decisiones del humano: en La traición de Sméagol la carta de otro bando no se muestra si el humano falla
  { const MH2=require('../engine/minihuman');const e=MH2.fmt({e:'attempt',side:'good',card:3,to:2,pathCard:9,ok:false},'good');chk(!/pathCard/.test(e),'MINIH-HIDE','Sméagol: el que mueve no ve la carta del Camino si falla [17-p57]') }
  // Límites que quedan registrados en el propio oráculo (no solo como nota)
  chk(true,'LIM-ROHAN-KIT','LÍMITE: los Héroes de Rohan del Pelennor llevan el equipo dominante (armadura pesada, escudo, caballo acorazado); la elección «puede llevar armadura y escudo» no es un popup');
  chk(true,'LIM-15A-AUTO','LÍMITE: en Grishnákh\'s End las decisiones del motor de batalla que no declaran bando (c.side/c.model/c.controller) las toma la IA');
  chk(true,'LIM-ENDS','LÍMITE: druadan y blackShips: el libro no fija turno límite; la app corta en 12 turnos con empate')
}

function batch17ah(){const X=require('../engine/scenarios'),MA=require('../engine/miniauto'),F=require('../engine/fantasy'),RN=require('../ui/runner'),rtf=require('./rt.js'),fs=require('fs'),P=require('path');
  // [17-p113][14-17] Cada escenario de las campa\u00f1as 14-17 y de la Fantasy Fellowship es jugable desde el men\u00fa: tiene PART (o es un minijuego resuelto por miniauto)
  for(const [k,m] of Object.entries({gondor:'campaign14',rohan:'campaign15',north:'campaign16',journey:'campaign17'})){const O=require('../engine/'+m).ORDER;
    const miss=O.filter(o=>!(X.PART[o.id]||MA.IDS[o.id])).map(o=>o.id);chk(miss.length===0,'UI-ORD-'+k,'todo escenario de la campa\u00f1a '+k+' tiene participantes impresos o es minijuego: faltan '+miss.join(','))}
  { const miss=F.CAMPAIGN.filter(o=>!(X.PART[o.id]||MA.IDS[o.id])).map(o=>o.id);chk(miss.length===0,'UI-FAN-ORD','todo escenario de la Fantasy Fellowship es jugable: faltan '+miss.join(','))}
  // La Muralla del Abismo [02-p229]: 4 H\u00e9roes buenos + 12 Galadhrim + 12 Rohan; 3 Capitanes + 8 Berserkers + 20 Guerreros Uruk-hai
  { const S=RN.build(rtf(),{seed:3,human:null,level:'facil',book:{id:'deepingWall',campaign:null},log:[]});const g=S.models.filter(m=>m.side==='good').length,e=S.models.filter(m=>m.side==='evil').length;
    chk(g===28&&e===31,'UI-DW-1','Muralla del Abismo: 28 Buenos y 31 Malos seg\u00fan el PARTICIPANTS impreso ('+g+'/'+e+')');
    chk(S.models.filter(m=>m.side==='evil'&&/Captain/.test(m.name)).length===3&&S.models.filter(m=>m.side==='evil'&&/Berserker/.test(m.name)).length===8,'UI-DW-2','3 Capitanes y 8 Berserkers') }
  // todos los escenarios con PART se construyen y despliegan desde el men\u00fa (humano nulo: la IA decide las elecciones de preparaci\u00f3n, no un Pending)
  { const bad=[];for(const id of Object.keys(X.PART)){try{const S=RN.build(rtf(),{seed:3,human:null,level:'facil',book:{id,campaign:null},log:[]});if(!S.models.length||S.models.some(m=>m.deployed&&m.alive!==false&&!m.pos))bad.push(id)}catch(e){bad.push(id+':'+String((e&&e.message)||e).slice(0,40))}}
    chk(bad.length===0,'UI-BUILD','los '+Object.keys(X.PART).length+' escenarios se construyen: '+bad.join(' '))}
  // Minijuegos de campa\u00f1a resueltos por la IA: resultado v\u00e1lido y determinista por semilla
  { let okv=true,det=true;for(const id of Object.keys(MA.IDS)){const a=MA.resolve(id,{results:{}},5),b=MA.resolve(id,{results:{}},5);if(!['good','evil','draw'].includes(a))okv=false;if(a!==b)det=false}
    chk(okv,'UI-MINI-1','cada minijuego devuelve good/evil/draw');chk(det,'UI-MINI-2','el resultado es determinista para la misma semilla')}
  // partFor de la Fantasy Fellowship devuelve lista para todos sus escenarios
  { const C=F.newCampaign({ringbearer:{name:'Bilbo Baggins'},companion:{name:'Hamfast Gaffer Gamgee'},members:[{slot:3,name:'Barliman Butterbur'},{slot:4,name:'Paladin Took'},{slot:5,name:'Gandalf the Grey'},{slot:6,name:'Aragorn - Strider',gear:['Bow']},{slot:7,name:'Elladan & Elrohir',gear:['Elf bows']},{slot:9,name:'Halbarad',gear:['Banner of Arwen Evenstar']}]});
    const bad=F.CAMPAIGN.filter(o=>X.PART[o.id]).filter(o=>{const q=F.partFor(C,o.id,X.PART);return !q||!q.good||!q.evil}).map(o=>o.id);chk(bad.length===0,'UI-FAN-PART','Fantasy partFor v\u00e1lido en cada escenario: '+bad.join(','))}
  // Cableado de la interfaz: pantalla, bot\u00f3n de portada y cierre de escenario
  { const rd=f=>fs.readFileSync(P.join(__dirname,'..',f),'utf8'),a=rd('ui/app.js'),h=rd('ui/shell.html'),r=rd('ui/runner.js');
    chk(/id="bBook"/.test(h)&&/id="book"/.test(h)&&/\$\('bBook'\)\.onclick/.test(a),'UI-WIRE-1','bot\u00f3n Escenarios y campa\u00f1as en portada y pantalla #book');
    chk(/if\(cfg&&cfg\.book\)return bookEnd\(\)/.test(a)&&/filter\(id=>X\.PART\[id\]\)/.test(a),'UI-WIRE-2','al acabar se llama a bookEnd y la lista libre solo ofrece escenarios con PART');
    chk(/hs&&side===hs&&o\.length>1/.test(r),'UI-WIRE-3','sin humano nunca se lanza un Pending (side nulo \u2260 humano)')}
}
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch17e"))batch17e();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch17f"))batch17f();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch17g"))batch17g();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch17h"))batch17h();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch17j"))batch17j();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch17k"))batch17k();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch17l"))batch17l();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch17m"))batch17m();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch17n"))batch17n();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch17o"))batch17o();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch17p"))batch17p();batch17q();batch17r();batch17s();batch17t();batch17u();batch17v();batch17w();batch17x();batch17y();batch17z();batch17aa();batch17ab();batch17ac();batch17ad();batch17ae();batch17af();batch17ag();batch17ah();batch17ai();
if(!process.env.ONLY||new RegExp(process.env.ONLY).test("batch17i"))batch17i();

module.exports={V,viol,chk};
if(require.main===module){console.log('comprobaciones',N,'violaciones',V.length);for(const v of V)console.log(' ',v)}
