'use strict';
// Oráculo de reglas (esqueleto): partidas con decisor ávido, captura de eventos
// Prueba de robustez: partidas con decisiones aleatorias y fuerzas reales (ejércitos Hobbit); busca excepciones y cuelgues.
// Uso: node test/stress.js [partidas] [semilla]
const E=require('../engine/game');const AR=require('../engine/armies');const {makeRng}=require('../engine/rng');
const N=+process.argv[2]||12,SEED=+process.argv[3]||1;
const F=(n,c)=>({name:n,count:c});
const LISTS=[
 {side:'good',army:"Thorin's Company",wb:[{captain:{name:'Thorin Oakenshield'},followers:['Balin the Dwarf','Dwalin the Dwarf','Kili the Dwarf','Fili the Dwarf','Gandalf the Grey'].map(n=>F(n,1))}]},
 {side:'good',army:'Rivendell',wb:[{captain:{name:'Elrond Master of Rivendell'},followers:[F('Rivendell Knight',3),F('High Elf Warrior',3)]},{captain:{name:'Glorfindel Lord of the West'},followers:[F('High Elf Warrior',3)]}]},
 {side:'good',army:'Iron Hills',wb:[{captain:{name:'Dain Ironfoot Lord of the Iron Hills'},followers:[F('Iron Hills Dwarf',6)]}]},
 {side:'good',army:'Army of Thror',wb:[{captain:{name:'Thror'},followers:[F('Warrior of Erebor',6)]}]},
 {side:'good',army:'Halls of Thranduil',wb:[{captain:{name:'Mirkwood Ranger Captain'},followers:[F('Wood Elf Sentinel',3),F('Mirkwood Ranger',3)]}]},
 {side:'evil',army:'Goblin-town',wb:[{captain:{name:'Goblin Mercenary Captain'},followers:[F('Goblin Mercenary',8)]}]},
 {side:'evil',army:"Azog's Legion",wb:[{captain:{name:'Azog'},followers:[F('Gundabad Orc Warrior',6),F('Catapult Troll',1)]}]},
 {side:'evil',army:"Azog's Hunters",wb:[{captain:{name:'Bolg'},followers:[F('Hunter Orc',6)]}]},
 {side:'evil',army:"Azog's Legion",wb:[{captain:{name:'Gundabad Orc Captain'},followers:[F('Gundabad Orc Warrior',6),F('Troll Brute',1)]}]},

 {side:'evil',army:"Azog's Legion",wb:[{captain:{name:'Gundabad Orc Captain'},followers:[F('Gundabad Orc Warrior',4),F('Troll Brute',3)]}]},
];
// decisor ávido: carga si puede, si no avanza hacia el enemigo más cercano; el resto, al azar
const rnd=(r,o)=>o[Math.floor(r.d6()/7*o.length*0.999)%o.length];
function greedy(S,r,k,c,o){
  if(k==='moveAction'){const ch=o.filter(a=>a&&a.kind==='charge');if(ch.length)return ch[0];
    const m=c.model,foes=S.models.filter(x=>x.alive&&x.side!==m.side);if(!foes.length)return o[0];
    const dd=p=>Math.min(...foes.map(f=>Math.hypot(f.pos.x-p.x,f.pos.y-p.y)));
    const mv=o.filter(a=>a&&a.kind==='move');if(mv.length)return mv.reduce((b,a)=>dd(a.dest)<dd(b.dest)?a:b);return o[0]}
  if(k==='heroicDeclare'&&o[0]===null&&r.d6()<=4)return null;   // conserva Poder para cubrir su uso en tiradas
  if(k==='brutal'){global.__br=(global.__br||0)+1;const pr=o.filter(x=>x&&(x.type==='hurl'||x.type==='barge'));if(pr.length)return pr[Math.floor(r.d6()/7*pr.length*0.999)%pr.length]}   // cubre Lanzar/Empujar
  if(k==='useMight'){global.__um=(global.__um||0)+1;return o[o.length-1]}   // fuerza el uso de Poder para cubrir sus reglas
  if(k==='ambushReserve'||k==='ambushArrive')return true;
  if(k==='siegeTarget'||k==='sentinelSong'||k==='castPower')return o.length>1?o[1]:o[0];
  return rnd(r,o)}

// ===== ORÁCULO (independiente de tables.js/game.js: reglas recalculadas desde el texto del reglamento) =====
const VIOL={};let CUR='';
const RING=[];function viol(id,msg){msg+=' || '+RING.slice(-3).map(e=>JSON.stringify(e).slice(0,140)).join(' ; ');const k=id;(VIOL[k]=VIOL[k]||{n:0,ex:[]}).n++;if(VIOL[k].ex.length<3)VIOL[k].ex.push(CUR+' '+msg)}
// [01-p41] Tabla de Herir recalculada por diferencia F-D: >=2 → 3+; 0..1 → 4+; -1,-2 → 5+; -3,-4 → 6+; -5 → 6 y luego 4+; -6 → 6/5+; -7 → 6/6; menos → imposible
function woundNeed(S_,D_){S_=Math.max(1,Math.min(10,S_));D_=Math.max(1,Math.min(10,D_));const d=S_-D_;
  if(d>=2)return'3';if(d>=0)return'4';if(d>=-2)return'5';if(d>=-4)return'6';if(d===-5)return'6/4';if(d===-6)return'6/5';if(d===-7)return'6/6';return null}
let prevPri=null,SS=null,snap=new Map(),lastTurn=0;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)-a.r-b.r;
function takeSnap(){snap=new Map(SS.models.map(m=>[m.id,{x:m.pos.x,y:m.pos.y,alive:m.alive}]))}
const TRACE=+process.env.TRACE||0;const COV={};process.on('SIGTERM',()=>{console.log('INTERRUMPIDO (timeout): informe parcial');console.log('cobertura:',Object.entries(COV).map(([k,v])=>k+'='+v).join(' '));for(const k of Object.keys(VIOL).sort())console.log(k,VIOL[k].n,'\n   '+VIOL[k].ex.join('\n   '));process.exit(2)});function oracle(ev){if(!SS)return;COV[ev.e]=(COV[ev.e]||0)+1;RING.push(ev);if(RING.length>6)RING.shift();if(TRACE&&(ev.id===TRACE||ev.target===TRACE)){const m=SS.models.find(x=>x.id===TRACE);console.log('TR',JSON.stringify(ev).slice(0,200),'pos',m.pos.x.toFixed(2),m.pos.y.toFixed(2))}CUR='t'+ev.turn+' '+ev.e;
  const M=id=>SS.models.find(m=>m.id===id);
  switch(ev.e){
  case'priorityRoll':{if(ev.turn===1){prevPri=null;SS.__seen={good:new Set(),evil:new Set()}}
    if(SS.__seen){for(const m of SS.models)SS.__seen[m.side].add(m.id);SS.__init={good:SS.__seen.good.size,evil:SS.__seen.evil.size};SS.__broken={};for(const sd of['good','evil']){const cas=SS.__init[sd]-SS.models.filter(m=>m.side===sd&&m.alive).length;SS.__broken[sd]=cas>SS.__init[sd]/2}}   // [01-p55] Rota si las bajas superan la mitad al inicio del turno
SS.__roll={good:ev.good,evil:ev.evil};break}
  case'foresight':{SS.__fore=true;break}
  case'mountStays':{SS.__sepNudge=true;break}   // la Montura Separada aparece en la peana del jinete y se desplazan para no solaparse (sin evento): tolerancia de una peana en el movimiento de esa acción
  case'priority':{const r=SS.__roll;if(r&&!ev.forced&&!ev.override&&!SS.__fore){   // [01-p22] mayor tirada; empate: pasa al jugador que no la tuvo el turno anterior
      let exp=r.good>r.evil?'good':r.evil>r.good?'evil':(prevPri?(prevPri==='good'?'evil':'good'):null);
      if(exp&&ev.side!==exp)viol('PRI-WIN','tiradas good '+r.good+' evil '+r.evil+' previa '+prevPri+' motor '+ev.side+' esperado '+exp+' [01-p22]')}
    prevPri=ev.side;SS.__roll=null;SS.__fore=false;break}
  case'move':case'charge':{const m=M(ev.id);if(!m)break;if(SS.__tf&&SS.__tf[ev.id]===(ev.turn||SS.turn)&&ev.e==='charge')viol('TERROR-FAILMOVE',m.name+' carga tras fallar la prueba de Terror en el mismo turno [01-p108]');const p0=snap.get(ev.id);
    if(p0){const d=Math.hypot(ev.to.x-p0.x,ev.to.y-p0.y);const tolN=SS.__sepNudge?0.8:0.02;SS.__sepNudge=false;
      if(d>(ev.len||0)+tolN)viol('MOV-LEN','distancia recta '+d.toFixed(2)+' > recorrido '+ev.len+' ('+m.name+' #'+m.id+' de '+p0.x.toFixed(2)+','+p0.y.toFixed(2)+' a '+ev.to.x.toFixed(2)+','+ev.to.y.toFixed(2)+') [01-p24]');
      if(ev.e==='move'||ev.e==='charge'){const woods=(SS.terrain||[]).filter(f=>f.type==='difficult'&&f.c&&f.r>0&&f.kind==='wood');   // [01-p26] terreno difícil: el movimiento dentro cuenta doble
        if(woods.length&&!(m.sr&&m.sr.Fly)){let ins=0;const N=200;for(let i=0;i<N;i++){const t=(i+0.5)/N,x=p0.x+(ev.to.x-p0.x)*t,y=p0.y+(ev.to.y-p0.y)*t;if(woods.some(w=>Math.hypot(x-w.c.x,y-w.c.y)<w.r-m.r-0.02))ins+=d/N}
          const kf=m.cav?4:2;   // [01-p26] doble; [01-p58] Caballería: cuádruple
          if(ins>0.05&&ev.len+0.06<d+(kf-1)*ins&&!(m.sr&&(m.sr['Mountain Dweller']||m.sr['Woodland Creature']||m.sr['Stalk Unseen']||m.sr['Hunt Master']||m.sr['One with Nature']))&&!(m.cav&&m.cavalry===false))viol(m.cav?'MOV-DIFFICULT-CAV':'MOV-DIFFICULT',m.name+' recorre '+d.toFixed(2)+'" con '+ins.toFixed(2)+'" en bosque pero cobra solo '+ev.len+'" (debe contar x'+kf+') [01-p26/58]')}}
      const mx=Math.max(m.P0.Mv*2,12);if((ev.len||0)>mx+1e-3)viol('MOV-MAX','recorrido '+ev.len+' > máximo posible '+mx+' ('+m.name+') [01-p24]')}
    for(const o of SS.models){if(o===m||!o.alive)continue;const g=gap(m.pos,{x:o.pos.x,y:o.pos.y,r:o.r});const gg=Math.hypot(m.pos.x-o.pos.x,m.pos.y-o.pos.y)-m.r-o.r;
      if(gg<-1e-3&&!m.flying&&!(m.carrying&&m.carrying===o))viol('MOV-OVERLAP',m.name+' solapa con '+o.name+' ('+gg.toFixed(2)+') [01-p23]'+(process.env.OVDBG?' DBG m='+JSON.stringify([m.pos,m.r,m.moved,ev.e,ev.crushStop])+' o='+JSON.stringify([o.pos,o.r,o.alive,o.side===m.side])+' p0='+JSON.stringify(p0):''))}
    if(ev.e==='charge'){const t=M(ev.target);if(t&&t.sr&&t.sr.Terror===true&&!(m.sr&&(m.sr.Terror||m.sr.Fearless))&&!m.kw?.includes('Spirit')&&!(SS.__couOK&&SS.__couOK[m.id+':'+ev.turn])&&!m.ringOpp)viol('TERROR-NOTEST',m.name+' carga a '+t.name+' (Terror) sin pasar antes una prueba de Valor [01-p108]');if(t){const gg=Math.hypot(m.pos.x-t.pos.x,m.pos.y-t.pos.y)-m.r-t.r;if(gg>0.02)viol('CHG-CONTACT',m.name+' carga a '+t.name+' y acaba a '+gg.toFixed(2)+'" [01-p25]')}}
    else{ // [01-p25] nadie entra en la Zona de Control (1") enemiga sin cargar, salvo que ya estuviera dentro y no se acerque
      for(const o of SS.models){if(!o.alive||o.side===m.side||o.inert||o.prone||o.invisible)continue;if(SS.models.some(q=>q.alive&&q.side!==o.side&&Math.hypot(q.pos.x-o.pos.x,q.pos.y-o.pos.y)-q.r-o.r<=0.02))continue;   // [01-p26] un modelo Trabado cancela su Zona de Control
      const g1=Math.hypot(m.pos.x-o.pos.x,m.pos.y-o.pos.y)-m.r-o.r;
        if(g1<1-1e-6&&g1>=-1e-6){const g0=p0?Math.hypot(p0.x-o.pos.x,p0.y-o.pos.y)-m.r-o.r:99;if(g0>=1-1e-6)viol('CZ-ENTER',m.name+' #'+m.id+' entra en ZC de '+o.name+' #'+o.id+' sin cargar (gap '+g1.toFixed(2)+', antes '+g0.toFixed(2)+', len '+ev.len+', Mv '+m.P0.Mv+', fly '+(m.sr&&m.sr.Fly?1:0)+', cav '+(m.cav?1:0)+', prone enemigo '+(o.prone?1:0)+') [01-p25]')}}}
    break}

  case'thrownRider':if(ev.dice<6)(SS.__thr=SS.__thr||{})[ev.id]=ev.turn;break;   // [01-p62] 1-5: solo no puede mover/disparar/Golpear/Poderes; el Duelo sí
  case'courageBoost':if(ev.pass&&ev.id!==undefined)(SS.__couOK=SS.__couOK||{})[ev.id+':'+ev.turn]=true;break;
  case'courage':{if(ev.why==='fuerza rota'&&SS.__broken){const m=M(ev.id);if(m){   // [01-p55] solo fuerzas Rotas; los Trabados no prueban
      if(!SS.__broken[m.side]&&!SS.models.some(x=>x.side===m.side&&x.sr&&(x.sr['Head Taker']||x.sr['Shattered Spirit'])))viol('BRK-NOTBROKEN',m.name+' prueba por Fuerza Rota sin estar Rota (bajas '+(SS.__init[m.side]-SS.models.filter(q=>q.side===m.side&&q.alive).length)+' de '+SS.__init[m.side]+') [01-p55]');
      if(SS.models.some(q=>q.alive&&q.side!==m.side&&Math.hypot(q.pos.x-m.pos.x,q.pos.y-m.pos.y)-q.r-m.r<=0.02))viol('BRK-ENGAGED',m.name+' Trabado prueba por Fuerza Rota [01-p55]')}}
    if(ev.pass&&ev.id!==undefined){(SS.__couOK=SS.__couOK||{})[ev.id+':'+ev.turn]=true}if(ev.dice&&ev.total!==undefined){const sum=ev.dice.reduce((a,b)=>a+b,0)+(ev.C||0)+(ev.mod||0);if(ev.dice.length===2&&sum!==ev.total)viol('COU-SUM','2D6+C='+sum+' motor '+ev.total+' [01-p53]');
    if(ev.dice.length===2&&ev.pass!==(ev.total>=10))viol('COU-PASS','total '+ev.total+' pass='+ev.pass+' [01-p53] (10 o más supera)')}break}
  case'shootRoll':{if(typeof ev.need==='number'&&typeof ev.dice==='number'){const mb=ev.mightBonus||0;const hit=ev.dice===6||(ev.dice+mb>=ev.need);if(hit!==ev.hit)viol('SHT-HIT','need '+ev.need+' dado '+ev.dice+' hit='+ev.hit+' [01-p37][01-p40] (un 6 siempre impacta)')}
    {const sh=M(ev.id),tg=M(ev.target);
      if(sh&&tg){const eng=x=>SS.models.some(q=>q.alive&&q.side!==x.side&&Math.hypot(q.pos.x-x.pos.x,q.pos.y-x.pos.y)-q.r-x.r<=0.02);
        if(sh.side==='good'&&tg.side!==sh.side&&eng(tg)&&!(sh.sr&&sh.sr['Fire Arrows']))viol('SHT-INTO-COMBAT','un modelo Bueno dispara contra '+tg.name+' trabado en combate [01-p40]');
        if(eng(sh)&&!ev.siege)viol('SHT-ENGAGED',sh.name+' dispara estando Trabado [01-p37]');
        if(sh.prone)viol('SHT-PRONE',sh.name+' dispara estando Tumbado [01-p37]');
        if(sh.side===tg.side)viol('SHT-FRIEND',sh.name+' apunta a un aliado [01-p37]')}}
    {const sh=M(ev.id),tg=M(ev.target);const CH={'Bow':[24,2],'Dwarf bow':[18,3],'Elf bow':[24,3],'Great bow':[24,4],'Orc bow':[18,2]};   // [01-p37] tabla de Armas de Proyectil p88
      if(sh&&tg&&CH[sh.missile]){const g=Math.hypot(sh.pos.x-tg.pos.x,sh.pos.y-tg.pos.y)-sh.r-tg.r;if(g>CH[sh.missile][0]+1e-6)viol('SHT-RANGE',sh.name+' ('+sh.missile+') dispara a '+g.toFixed(2)+'" > '+CH[sh.missile][0]+' [01-p37]')}
      if(sh&&sh.moved>(sh.P0.Mv/2)+1e-6&&!(sh.sr&&(sh.sr.Fly||sh.sr['Marksman']))&&sh.missile&&/bow/i.test(sh.missile))viol('SHT-MOVEHALF',sh.name+' movió '+sh.moved.toFixed(2)+' > mitad de su Movimiento '+(sh.P0.Mv/2)+' y disparó [01-p37]')}
    const sh=M(ev.id);if(sh&&sh.P0&&typeof sh.P0.Sh==='number'&&sh.moved>1e-6&&ev.need<sh.P0.Sh+1&&!sh.sr?.['Marksman']&&false)viol('SHT-MOVED','tiró tras mover con need '+ev.need);break}
  case'duel':{SS.__bs=null;SS.__barge=false;const g=ev.good,e=ev.evil;if(g&&e){
      if((g.best<1&&g.dice.length)||g.best>6||(e.best<1&&e.dice.length)||e.best>6)viol('DUEL-RANGE','mejor dado fuera de 1-6: '+g.best+'/'+e.best+' [01-p44]');
      const w=g.best>e.best?'good':e.best>g.best?'evil':(ev.gF>ev.eF?'good':ev.eF>ev.gF?'evil':null);   // [01-p44] empate: gana la mayor Pelea; si sigue empatado, 1-3 Malvados / 4-6 Buenos [01-p45]
      if(!w&&SS.__tie){const t=SS.__tie;const exp=t.dice>=t.goodMin?'good':'evil';if(ev.winner!==exp)viol('DUEL-TIE','desempate dado '+t.dice+' (buenos con '+t.goodMin+'+): motor '+ev.winner+' [01-p45]');if(t.goodMin===4&&t.dice<=3&&ev.winner!=='evil')viol('DUEL-TIE2','1-3 ganan los Malvados [01-p45]')}
      if(Array.isArray(ev.fight)){const ids=new Set(ev.fight.map(x=>x[0]));   // [01-p44] todo enemigo en contacto de peana debe luchar; [01-p47-48] un dado por Ataque de cada modelo
        // (el Emparejamiento [01-p27] permite que un modelo toque a enemigos de otro Combate: no se exige pertenencia conexa)
        for(const side of['good','evil']){const exp=ev.fight.filter(([id])=>{const m=M(id);return m&&m.side===side&&(!m.inert||(SS.__thr&&SS.__thr[id]===ev.turn))&&!m.paralysed}).reduce((t,[,A])=>t+A,0),got=(side==='good'?g:e).dice.length;
          if(got!==exp&&!SS.models.some(m=>m.hazed))viol('DUEL-DICE-COUNT',side+' tira '+got+' dados y la suma de Ataques es '+exp+' ['+ev.fight.map(([id,A])=>{const q=M(id);return q?q.name+':A'+A+(q.inert?' inerte':'')+(q.prone?' tumbado':'')+(q.paralysed?' paralizado':''):id}).join(', ')+'] [01-p47-48]')}}
      SS.__tie=null;
      if(w&&ev.winner!==w)viol('DUEL-WIN','good '+g.best+' F'+ev.gF+' evil '+e.best+' F'+ev.eF+' ganador motor '+ev.winner+' esperado '+w+' [01-p44]');
      if(!w&&!(SS.events.length&&true))viol('DUEL-TIE','empate sin desempate');
      if(g.dice.some(d=>d<1||d>6)||e.dice.some(d=>d<1||d>6))viol('DUEL-DICE','dado fuera de rango');}break}
  case'jumpTest':case'leapTest':case'climbTest':{const sm=M(ev.id);if(sm&&sm.sr&&(sm.sr['Cave Dweller']||sm.sr['Supreme Agility']))break;   // modificadores no visibles en el evento
    const d=ev.dice;const exp=ev.e==='jumpTest'?(d===1?'fail':d===6?'bound':'ok'):ev.e==='leapTest'?(d===1?'fall':d===6?'bound':'ok'):(d===1?'fall':d===6?'swift':'ok');   // [01-p29][01-p30][01-p31]
    if(exp!==ev.res)viol('JLC-TABLE',ev.e+' dado '+d+': motor '+ev.res+' esperado '+exp+' [01-p29-31]');break}
  case'backAway':{const m=M(ev.id),p0=snap.get(ev.id);if(m&&p0){const d=Math.hypot(m.pos.x-p0.x,m.pos.y-p0.y);   // [01-p45] retrocede 1" (no más)
      {const tch=SS.models.find(o=>o.alive&&o.side!==m.side&&Math.hypot(o.pos.x-m.pos.x,o.pos.y-m.pos.y)-o.r-m.r<=0.001);if(tch&&d>0.01)viol('BACK-CONTACT',m.name+' acaba el retroceso en contacto con '+tch.name+' [01-p45]')}
      const lim=SS.__barge?3:1;if(ev.dist>lim+1e-6)viol('BACK-DIST','retrocede '+ev.dist+'" > 1" [01-p45]');if(d>lim+0.02)viol('BACK-MOVED',m.name+' desplazado '+d.toFixed(2)+'" al retroceder (>1") [01-p45]')}break}
  case'fallDmg':{const m=M(ev.id);   // [01-p32] derribado; si cae más que su altura: 1 impacto F3 + 1 por cada 1" extra
    const H=ev.H,exp=ev.drop<=H+1e-9?0:1+Math.floor(ev.drop-H+1e-9);
    if(m&&!m.cav&&Math.abs((m.height||1)-H)>1e-9)viol('FALL-H','altura usada '+H+' != '+(m.height||1)+' [01-p32]');
    if(ev.done!==exp&&!ev.died)viol('FALL-HITS',(m?m.name:ev.id)+' cae '+ev.drop+'" (altura '+H+'): '+ev.done+' impactos, esperado '+exp+' [01-p32]');
    if(m&&m.alive&&!m.prone&&!m.cav)viol('FALL-PRONE',m.name+' vivo tras caer y no está Tumbado [01-p32]');break}
  case'barrierStrike':{if(SS.__bs&&SS.__bs.won&&!SS.__bs.done&&!SS.__bs.exempt)viol('BAR-ITW','Golpe del atacante vencedor sin prueba En medio [01-p49]');const m=M(ev.id);SS.__bs={won:ev.attackerWon,done:false,exempt:!!(m&&m.sr&&m.sr['Supreme Agility'])};break}
  case'leapAttempt':{const m=M(ev.id);   // [01-p30] hueco <= 2x altura y debe caber en su Movimiento máximo
    if(ev.width>2*(m&&m.height||ev.H)+1e-9)viol('LEAP-WIDTH',ev.width+'" > 2 x altura '+ev.H+' [01-p30]');
    if(ev.before+ev.width>ev.allow+1e-6)viol('LEAP-REACH','alcance '+(ev.before+ev.width).toFixed(2)+' > Movimiento '+ev.allow+' [01-p30]');
    if(m&&m.cav===undefined&&false)break;break}
  case'terrorFail':{SS.__tf=SS.__tf||{};SS.__tf[ev.id]=ev.turn||SS.turn;COV.terrorFail=(COV.terrorFail||0)+1;break}
  case'hurl':{const mo=M(ev.id),tg=M(ev.target);COV.hurl=(COV.hurl||0)+1;   // [01-p79] distancia = D3 + (Fuerza Monstruo − Fuerza objetivo); objetivo con Fuerza menor
    if(ev.d3<1||ev.d3>3)viol('HURL-D3','D3 '+ev.d3+' fuera de 1-3 [01-p79]');
    if(mo&&tg&&!(mo.sr&&Object.keys(mo.sr).some(k=>k.startsWith('Metal Gauntlets')))){if(ev.dist!==ev.d3+(mo.P.S-tg.P.S))viol('HURL-DIST','Arrojar: dist '+ev.dist+' != D3 '+ev.d3+' + ('+mo.P.S+'-'+tg.P.S+') [01-p79]');if(tg.P.S>=mo.P.S)viol('HURL-STR','objetivo con Fuerza '+tg.P.S+' >= Monstruo '+mo.P.S+' [01-p79]')}break}
  case'bargeMove':{COV.barge=(COV.barge||0)+1;const mo=M(ev.id);if(ev.dist<1||ev.dist>6)viol('BARGE-D6','mueve '+ev.dist+' fuera de D6 [01-p80]');break}
  case'brutal':{{const bm=M(ev.id);if(bm&&bm.warBeast&&!(bm.sr&&(bm.sr['Crushing Strength']||bm.sr.Bludgeon||bm.sr['Gaping Maw'])))viol('BRUTAL-WARBEAST',bm.name+' (Bestia de guerra) usa Poder Brutal '+ev.type+' [01-p81]')}if(ev.type==='barge')SS.__barge=true;COV.brutal=(COV.brutal||0)+1;break}
  case'crawl':{const m=M(ev.id),p0=snap.get(ev.id);if(m&&p0&&Math.hypot(m.pos.x-p0.x,m.pos.y-p0.y)>1+0.02)viol('CRAWL-DIST',m.name+' gatea más de 1" [01-p33]');break}
  case'might':{if(ev.kind==='destino')SS.__fm=(SS.__fm||0)+ev.spent;{const h=M(ev.id);if(h){if(!(ev.spent>=1))viol('MIGHT-SPENT','gasto de Might '+ev.spent+' [01-p66]');if(h.might!==ev.left)viol('MIGHT-LEFT',h.name+' Might '+h.might+' != '+ev.left+' tras gastar '+ev.spent+' [01-p66]');if(h.P0&&ev.left>h.P0.M+3)viol('MIGHT-MAX',h.name+' Might '+ev.left+' > '+h.P0.M)}}break}
  case'fate':{const fm=SS.__fm||0;SS.__fm=0;if(typeof ev.dice==='number'&&typeof ev.ok==='boolean'&&!ev.mod&&!ev.might&&ev.dice>=1){const fmm=M(ev.id),thr=(fmm&&fmm.sr&&fmm.sr['Arkenstone'])?3:4;   // Arkenstone [doc10-p19]: Destino con 3+
      if(ev.ok!==(ev.dice+fm>=thr)&&!ev.altered)viol('FATE-4',"Destino: dado "+ev.dice+' ok='+ev.ok+' [01-p76] (4+ anula la herida)')}break}
  case'strikeSet':{   // [01-p46][01-p47][01-p48] un Golpe por Ataque; x2 contra Atrapado; el ganador no golpea a un aliado; un Tumbado ganador no golpea
    if(ev.n!==1&&ev.n!==2)viol('STK-N','Golpes por Ataque = '+ev.n+' [01-p48]');
    if(ev.no>ev.A)viol('STK-COUNT','Ataque nº '+ev.no+' > Ataques '+ev.A+' [01-p46]');
    if(ev.side===ev.tside)viol('STK-FRIEND','golpea a un modelo de su propio bando [01-p46]');
    if(ev.prone)viol('STK-PRONE','un modelo Tumbado golpea tras ganar [01-p45]');
    if(ev.tprone&&ev.n!==2)viol('STK-TRAPPED-PRONE','objetivo Tumbado debe contar como Atrapado (x2) [01-p46]');break}
  case'inTheWay':{if(ev.barrier&&SS.__bs){if(!SS.__bs.won)viol('BAR-ITW-DEF','el defensor que gana no hace En medio [01-p49]');SS.__bs.done=true}if(typeof ev.need==='number'){const ok=ev.dice+(ev.mightBonus||0)>=ev.need;if(ok!==ev.pass)viol('ITW-PASS','En el Camino: dado '+ev.dice+' +might '+(ev.mightBonus||0)+' need '+ev.need+' pass='+ev.pass+' [01-p38]');
      if(!ev.barrier&&ev.need!==4)viol('ITW-NEED','modelo en el camino requiere 4+, motor '+ev.need+' [01-p38]');if(ev.need<3||ev.need>5)viol('ITW-RANGE','umbral '+ev.need+' fuera de 3-5 [01-p38]')}break}
  case'tieBreak':{SS.__tie=ev;break}
  case'cast':{if(Array.isArray(ev.dice)&&typeof ev.cast==='number'){const mx=Math.max(0,...ev.dice)+(ev.mightBonus||0);   // [01-p95] cualquier dado >= valor de Lanzamiento
      if(ev.ok!==(mx>=ev.cast)&&!ev.altered)viol('CAST-OK','dados '+ev.dice+' +might '+(ev.mightBonus||0)+' vs '+ev.cast+'+: ok='+ev.ok+' [01-p95]');
      if(ev.dice.length<ev.spend)viol('CAST-DICE','gastó '+ev.spend+' Voluntad y tiró '+ev.dice.length+' dados [01-p95]');
      const h=M(ev.id);if(h&&h.will<0)viol('CAST-WILL',h.name+' Voluntad negativa')}break}
  case'resist':{if(Array.isArray(ev.dice)&&typeof ev.best==='number'){const mx=Math.max(0,...ev.dice);   // [01-p96] cualquier dado >= tirada de Lanzamiento resiste
      if(ev.best<mx)viol('RES-BEST','mejor '+ev.best+' < dado máximo '+mx+' [01-p96]');
      const ok=ev.dice.length>0&&ev.best+(ev.mightBonus||0)>=ev.castRoll;if(ok!==ev.ok)viol('RES-OK','dados '+ev.dice+' best '+ev.best+' +might '+(ev.mightBonus||0)+' vs lanzamiento '+ev.castRoll+': ok='+ev.ok+' [01-p96]');
      if(ev.dice.length<ev.spend)viol('RES-DICE','gastó '+ev.spend+' y tiró '+ev.dice.length+' [01-p96]')}break}
  case'wound':{if(SS.__bs&&SS.__bs.won&&!SS.__bs.done&&!SS.__bs.exempt){viol('BAR-ITW','herida tras Golpe sobre barrera sin En medio [01-p49]');SS.__bs.done=true}const need=woundNeed(ev.str,ev.def);if(need!==ev.target)viol('WND-TABLE','F'+ev.str+' vs D'+ev.def+': motor '+ev.target+' esperado '+need+' [01-p41]');
    if(need&&Array.isArray(ev.dice)&&ev.dice.length===1&&typeof ev.need==='number'&&!ev.heroicDefence){const tn=+need.split('/')[ev.idx||0];if(ev.need!==tn&&!(ev.cap&&ev.need===Math.min(tn,ev.cap)))viol('WND-NEED','parte '+(ev.idx||0)+' de '+need+' esperada '+tn+' motor '+ev.need+' [01-p41]');
      const ok=ev.dice[0]+(ev.mightBonus||0)+(ev.plus||0)>=ev.need;if(ok!==ev.ok)viol('WND-RESULT','need '+ev.need+' dado '+ev.dice[0]+' +might '+ev.mightBonus+' +plus '+ev.plus+' ok='+ev.ok+' [01-p41]')}
    if(!need&&ev.ok)viol('WND-IMPOSSIBLE','F'+ev.str+' vs D'+ev.def+' no puede herir pero hirió [01-p41]');break}
  }
  for(const m of SS.models){   // invariantes de estado [01-p41][01-p65]
    if(m.alive&&m.P0&&(m.wounds<1||m.wounds>m.P0.W+1e-9)&&!m.hv&&!m.sr?.['Ever-regenerating'])viol('INV-WOUNDS',m.name+' vivo con '+m.wounds+' heridas (máx '+m.P0.W+') [01-p41]');
    if(m.alive&&(m.might<0||m.will<0||m.fate<0))viol('INV-RES',m.name+' might/will/fate negativo '+m.might+'/'+m.will+'/'+m.fate+' [01-p66]');
    if(m.alive&&(!isFinite(m.pos.x)||!isFinite(m.pos.y)))viol('INV-POS',m.name+' posición no finita')}
  takeSnap()}

// ---- Comprobaciones estáticas de tablas (las 100 casillas de la Tabla de Herir) ----
{const T=require('../engine/tables');let bad=0;for(let S_=1;S_<=10;S_++)for(let D_=1;D_<=10;D_++){if(T.woundTarget(S_,D_)!==woundNeed(S_,D_)){bad++;viol('TAB-WOUND','F'+S_+' D'+D_+': motor '+T.woundTarget(S_,D_)+' oráculo '+woundNeed(S_,D_)+' [01-p41]')}}
 console.log('Tabla de Herir: 100 casillas comparadas, discrepancias:',bad)}

// ---- Puntos de Victoria de escenario recalculados desde el texto [01-p139-142] ----
function checkVP(S,tag){if(!S||!['domination','holdground'].includes(S.scenario))return;const MV=require('../engine/matched');const evp=(S.result&&S.result.vp)||MV.SC[S.scenario].vp(S);   // PV finales, o el cálculo del motor sobre el estado final
  const oth=x=>x==='good'?'evil':'good',brk=sd=>S.casualties[sd]>S.start[sd]/2,L=sd=>S.models.find(m=>m.side===sd&&m.leader);
  const near=(o,sd,R)=>S.models.filter(m=>m.alive&&m.side===sd&&Math.hypot(m.pos.x-o.x,m.pos.y-o.y)-m.r-0.4921<=R+1e-9).length;
  const exp={good:0,evil:0};
  for(const sd of['good','evil']){const o=oth(sd),ld=L(o),killed=ld&&!ld.alive,hit=S.leaderHit&&S.leaderHit[o];
    if(S.scenario==='domination'){for(const ob of S.objectives||[]){const a=near(ob,sd,3),b=near(ob,o,3);if(a>0&&b===0)exp[sd]+=2;else if(a>b)exp[sd]+=1}   // [01-p139] 2 PV solo propios; 1 PV si hay más propios
      if(hit||killed)exp[sd]+=1;if(brk(o))exp[sd]+=1}
    else{const ob=(S.objectives||[])[0];if(ob){const a=near(ob,sd,6),b=near(ob,o,6);if(a>b)exp[sd]+=b===0||a>=3*b?7:a>=2*b?5:3}   // [01-p142] 3/5/7
      if(killed)exp[sd]+=2;else if(hit)exp[sd]+=1;if(brk(o))exp[sd]+=brk(sd)?1:3}}
  COV.vp=(COV.vp||0)+1;for(const sd of['good','evil'])if(exp[sd]!==evp[sd])viol('VP-'+S.scenario.toUpperCase(),tag+' '+sd+': motor '+evp[sd]+' PV, esperado '+exp[sd]+' [01-p139-142]')}
const SAMPLE={};let fails=0,done=0;const EVC={};
for(let i=0;i<N;i++){const r=makeRng(SEED*1000+i);
  const good=LISTS.filter(l=>l.side==='good'),evil=LISTS.filter(l=>l.side==='evil');
  const pick=(a)=>a[Math.floor(r.d6()/7*a.length*0.999)%a.length];
  const lg=pick(good),le=pick(evil);const models=[],forces=[];let x0=0;
  for(const [l,side] of [[lg,'good'],[le,'evil']]){
    const out=AR.assembleForce(E,side,{contingents:[{army:l.army,warbands:l.wb.map(w=>({captain:{name:w.captain.name},followers:w.followers.map(f=>({name:f.name,count:f.count}))}))}]});
    const sx=side==='good'?-14:14;out.models.forEach((m,k)=>{m.pos={x:sx+(side==='good'?1:-1)*Math.floor(k/4)*1.3,y:-6+(k%4)*3};m.id=m.id+(side==='good'?0:1000)});
    if(out.models[0]){out.models[0].leader=true}
    models.push(...out.models);forces.push(out)}
  let S;
  try{S=E.createGame({seed:SEED*1000+i,models,turnLimit:8,log:ev=>{try{oracle(ev)}catch(x){viol('ORACLE-ERR',String(x.message))};EVC[ev.e]=(EVC[ev.e]||0)+1;if(!SAMPLE[ev.e])SAMPLE[ev.e]=ev},decider:(k,c,o)=>greedy(S,r,k,c,o)});
    for(const f of forces)f.install(S);SS=S;takeSnap();
    E.playGame(S);done++}
  catch(e){fails++;console.log(`FALLO partida ${i} (${lg.army} vs ${le.army}):`,String(e.stack||e).split('\n').slice(0,4).join(' | '))}}

// ---- Segunda tanda: ejércitos del Señor de los Anillos y del Hobbit vía runner (IA contra IA) ----
if(!process.env.NORUN){
  globalThis.__pathMemo=new Map();
  const fs=require('fs');const RS=require('../ui/roster.js'),RN=require('../ui/runner.js');
  const newRt=()=>{const RT=require('../ui/runtime.js');return RT.newRuntime?RT.newRuntime():null};
  let rtf=require('./rt.js');
  if(rtf){const rt0=rtf();const G=[],V=[];
    const armies=rt0.armyLists().map(l=>l.army);const goods=[],evils=[];
    for(const a of armies){for(const sd of['good','evil']){let b=null;try{b=RS.autoBuild(rtf(),sd,a,300,()=>0.4)}catch(e){}if(b&&b.warbands&&b.warbands.length){(sd==='good'?goods:evils).push(a)}}}
    console.log('ejércitos buenos',goods.length,'malos',evils.length);
    const R=+process.env.RUNS||12;let seedc=SEED*77;
    for(let i=0;i<R;i++){const rt=rtf();const gp=process.env.GOODARMY?goods.filter(a=>new RegExp(process.env.GOODARMY,'i').test(a)):goods,ep=process.env.EVILARMY?evils.filter(a=>new RegExp(process.env.EVILARMY,'i').test(a)):evils;const ga=gp[(i*7+SEED)%gp.length],ea=ep[(i*5+SEED)%ep.length];
      const g=RS.autoBuild(rt,'good',ga,+process.env.PTS||300,()=>0.4),e=RS.autoBuild(rt,'evil',ea,+process.env.PTS||300,()=>0.4);if(!g||!e)continue;
      const cfg={seed:seedc++,human:null,level:'medio',good:{army:ga,warbands:g.warbands},evil:{army:ea,warbands:e.warbands},scenario:['libre','domination','holdground','capture'][i%4],turns:8,log:[],onStart:S=>{SS=S;if(!process.env.NOTERRAIN&&!S.terrain)S.terrain=[{type:'obstacle',kind:'wall',a:{x:-4,y:-8},b:{x:-4,y:-2},h:0.6,scalable:true},{type:'obstacle',kind:'wall',a:{x:3,y:2},b:{x:3,y:8},h:1.4,scalable:true},{type:'obstacle',kind:'rock',a:{x:-1,y:3},b:{x:2,y:3},h:3,scalable:true},{type:'difficult',kind:'wood',c:{x:0,y:-5},r:2.5},{type:'difficult',kind:'wood',c:{x:-8,y:6},r:2},{type:'gap',a:{x:-9,y:-1},b:{x:-1,y:-1},width:1.5,depth:3},{type:'gap',a:{x:4,y:-6},b:{x:8,y:-6},width:2,depth:1.5}];takeSnap()},onEvent:ev=>{try{oracle(ev)}catch(x){viol('ORACLE-ERR',String(x.message))}}};
      try{RN.run(rt,cfg);done++;checkVP(SS,'runner '+i)}catch(x){fails++;console.log('FALLO runner',ga,'vs',ea,String(x.stack||x).split('\n').slice(0,3).join(' | '))}}}}
const keys=['cast','resist','fate','might','inTheWay','strikeSet','duel','courage','siegeRoll','catapultMalfunction','ambushArrive','crushingBlow','wound','charge','enchantingSong','madrigalMoved','ironHillsMod','lordWestDuel','ambushTest'];console.log('eventos:',keys.map(k=>k+'='+(EVC[k]||0)).join(' '));
console.log('héroes con Poder>0 en la última partida:',SS&&SS.models.filter(m=>m.hero&&m.P0.M>0).length,'de',SS&&SS.models.filter(m=>m.hero).length);console.log(`stress: ${done}/${N} partidas completas, ${fails} fallos`);console.log("decisiones useMight:",global.__um||0,"brutal:",global.__br||0);console.log(JSON.stringify(global.__mb));
console.log('cobertura (eventos comprobados):',['cast','resist','fate','might','inTheWay','strikeSet','duel','wound','shootRoll','courage','move','charge','backAway','jumpTest','climbTest','leapTest','priority','vp','terrorFail','hurl','barge','brutal'].map(k=>k+'='+(COV[k]||0)).join(' '));console.log('--- violaciones del oráculo ---');for(const k of Object.keys(VIOL).sort())console.log(k,VIOL[k].n,'\n   '+VIOL[k].ex.join('\n   '));
if(process.env.KEYS&&SS)console.log(JSON.stringify(Object.keys(SS.models[0]))+JSON.stringify(SS.models[0].P0));if(process.env.DUMP)for(const k in SAMPLE)console.log(JSON.stringify(SAMPLE[k]).slice(0,240));
process.exit(fails?1:0);
