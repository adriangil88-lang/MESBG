'use strict';
// Partida Igualada: bandas, Tiers, Líder, Puntos de Victoria y Escenarios [01-p130..p141; 05 Guía de Partida Igualada (prevalece)]
const G=require('./geom');
// Héroes que se compran en pareja [01-p131]: el jugador elige cuál es el capitán y el otro es su seguidor aunque sea Héroe. El primero paga ambos (Elladan y Elrohir 160 los dos; Mûrin y Drár 140 los dos)
const PAIRS=[['Elladan','Elrohir'],['Murin','Drar']];const pairOf=(a,b)=>PAIRS.some(p=>p.includes(a)&&p.includes(b)&&a!==b);
const FOLLOWERS={1:18,2:15,3:12,4:6,5:0};          // [01-p133]
const other=s=>s==='good'?'evil':'good';
// Valida un ejército: [{captain:Model, followers:[Model]}]. Devuelve lista de errores.
function validate(warbands,opts){opts=opts||{};const err=[];
  // opts.captainless(w)->true si el Bonus de ejército permite una banda sin Héroe (un Guerrero hace de capitán solo para el despliegue) [02 Bonus de ejército]
  const all=[],wbEx=new Set();for(const w of warbands){if(opts.bowExemptWb)for(const m of [w.captain,...(w.followers||[])])if(m&&opts.bowExemptWb(w,m))wbEx.add(m);if(w.captain&&!w.captain.hero&&opts.captainless&&opts.captainless(w)){all.push(w.captain,...w.followers);continue}
    if(!w.captain||!w.captain.hero){err.push('Toda banda necesita un Héroe capitán [01-p131]');continue}
    if(opts.heroWarband&&opts.heroWarband(w)){   // Thorin's Company [doc10-p8]: una única banda solo de Héroes, sin límite de modelos; capitán = Héroe de mayor Rango
      const ms=[w.captain,...w.followers],best=Math.min(...ms.map(m=>m.tier==null?9:m.tier));
      if(ms.some(m=>!m.hero))err.push('Thorin\'s Company: la banda debe estar formada solo por Héroes [doc10-p8]');
      if((w.captain.tier==null?9:w.captain.tier)>best)err.push('Thorin\'s Company: el capitán debe ser el Héroe de mayor Rango [doc10-p8]');
      if(warbands.length>1)err.push('Thorin\'s Company: siempre es una única banda [doc10-p8]');
      all.push(...ms);continue}
    const max=(opts.maxFollowers&&opts.maxFollowers(w))||(opts.multiHero&&opts.multiHero(w)?20:0)||FOLLOWERS[w.captain.tier==null?3:w.captain.tier];if(w.followers.length>max)err.push(`${w.captain.name}: máximo ${max} seguidores por su Tier [01-p133]`);
    for(const f of w.followers){if(f.hero&&!(w.captain.tier<5&&f.tier===5)&&!w.pair&&!(opts.multiHero&&opts.multiHero(w))&&!pairOf(w.captain.name,f.name))err.push(`${f.name}: solo un Héroe por banda (capitán), salvo Independientes [01-p131/133]`)}
    all.push(w.captain,...w.followers)}
  for(const pr of PAIRS){const wbs=warbands.filter(w=>[w.captain,...(w.followers||[])].filter(Boolean).some(m=>pr.includes(m.name)));
    for(const w of wbs){const ns=[w.captain,...(w.followers||[])].filter(Boolean).map(m=>m.name);if(!pr.every(n=>ns.includes(n)))err.push(`${pr[0]} y ${pr[1]} se compran juntos en la misma banda: uno es el capitán y el otro su seguidor [01-p131]`)}}
  if(opts.check)err.push(...opts.check(warbands));
  const warriors=all.filter(m=>!m.hero&&!m.noBowLimit&&!wbEx.has(m)&&!(opts.bowExempt&&opts.bowExempt(m))),bows=warriors.filter(m=>m.missile&&/bow/i.test(m.missile)).length;
  const lim=Math.ceil(warriors.length*(opts.bowFrac||1/3)-1e-9);if(bows>lim)err.push(`Límite de arcos: ${bows} > ${lim} [01-p132]`);   // un tercio, redondeando arriba
  {const eng=all.filter(m=>m.siege&&m.engine!==false&&!m.siegeOf).length;   // [01-p132] un Motor de asedio por cada Héroe de Fortaleza o superior (el Veterano/Ingeniero del propio motor no cuenta)
   const hs=all.filter(m=>m.hero&&!m.siegeOf&&!m.veteran&&!m.captain&&m.tier!=null&&m.tier<=3).length;if(eng>hs)err.push(`Motores de asedio: ${eng} > ${hs} Héroes de Fortaleza o superior [01-p132]`)}
  const names=all.filter(m=>m.named).map(m=>m.name);if(new Set(names).size!==names.length)err.push('Regla del Uno: solo un personaje con nombre repetido [01-p132]');
  const heroes=all.filter(m=>m.hero);if(!heroes.length&&!opts.noLeaderOk)err.push('El ejército necesita un líder [01-p134]');
  return err}
// Líder: el Héroe de mayor Tier (empate: elige el jugador) [01-p134]
function pickLeader(S,side,models){const hs=models.filter(m=>m.hero&&m.tier<5&&m.tier!==4||m.hero&&m.tier===4&&false);
  const cand=models.filter(m=>m.hero&&m.tier<=3);const pool=cand.length?cand:models.filter(m=>m.hero);
  const best=Math.min(...pool.map(m=>m.tier));const top=pool.filter(m=>m.tier===best);
  const l=top.length>1?S.decide('chooseLeader',{side,S},top):top[0];l.leader=true;
  require('./armybonus').legionLeader(S,l);
  if(l.tier===1){l.lastStand=true}   // [01-p133] Última Resistencia
  return l}
// Punto de Ruptura: mitad de los modelos iniciales [01-p55]
const broken=(S,side)=>!(S.noBreak&&S.noBreak[side])&&(S.impossible&&S.impossible[side]?require('./armybonus').anyArmyBroken(S,side):S.casualties[side]>S.start[side]/2);   // Azanulbizar [doc10-p137]: el Mal no puede Romperse
const reserveN=(S,side)=>((S.reserve||{})[side]||[]).reduce((n,w)=>n+w.models.length,0);   // [05-p25] bandas sin llegar cuentan como en el campo
const brokenWhole=(S,side)=>!(S.noBreak&&S.noBreak[side])&&S.casualties[side]>S.start[side]/2;   // FAQ p.134: el dado de fin de partida se tira cuando la fuerza ENTERA (no una sección de Alianza Imposible) está Rota
const quarter=(S,side)=>{const alive=S.models.filter(m=>(m.alive||m.exited)&&m.side===side).length+reserveN(S,side);   // [06-p3] los que han salido del tablero cuentan como presentes
  return alive<=S.start[side]*0.25};
const leaderOf=(S,side)=>S.models.find(m=>m.side===side&&m.leader);
const banners=(S,side)=>S.models.filter(m=>m.alive&&m.side===side&&m.banner).length+require('./drums').drums(S).filter(d=>d.legionDrum&&d.holder.side===side&&d.holder.drumMate&&d.holder.drumMate.alive).length;   // Depths of Moria — Drums in the Deep: el Tambor con un Tamborilero vivo cuenta como estandarte [17-p102]
// ---- Escenarios ----
const SC={};
const OBJ_R=0.4921;   // [01-p17][01-p130] marcadores de Objetivo de 25 mm: se mide al borde más cercano del marcador
const inRange=(S,o,side)=>S.models.filter(m=>m.alive&&m.side===side&&G.dist(m.pos,o)-m.r-OBJ_R<=3+1e-9).length;
// Escenario 1 – Dominación [05-p12]
SC.domination={name:'Dominación',turnEnd:S=>quarter(S,'good')||quarter(S,'evil'),
  vp(S){const v={good:0,evil:0};
    for(const o of S.objectives||[]){const g=inRange(S,o,'good'),e=inRange(S,o,'evil');
      if(g>0&&e===0)v.good+=2;else if(e>0&&g===0)v.evil+=2;else if(g>e)v.good+=1;else if(e>g)v.evil+=1}
    for(const s of ['good','evil']){const o=other(s);if(S.leaderHit&&S.leaderHit[o]||(leaderOf(S,o)&&!leaderOf(S,o).alive))v[s]+=1;if(broken(S,o))v[s]+=1}
    return v}};
// Escenario 2 – ¡A muerte! [05-p13]
SC.todeath={name:'¡A muerte!',turnEnd:S=>quarter(S,'good')||quarter(S,'evil'),
  vp(S){const v={good:0,evil:0};
    for(const s of ['good','evil']){const o=other(s),L=leaderOf(S,o);
      if(L&&!L.alive)v[s]+=3;else if(S.leaderHit&&S.leaderHit[o])v[s]+=1;
      if(broken(S,o))v[s]+=broken(S,s)?3:5;
      const b=banners(S,s),bo=banners(S,o);if(b>0)v[s]+=bo===0?2:1;
      if(quarter(S,o))v[s]+=2}
    return v}};
const within=(S,o,side,R)=>S.models.filter(m=>m.alive&&m.side===side&&G.dist(m.pos,o)-m.r-OBJ_R<=R+1e-9).length;
// bloque común del líder y Ruptura con valores (herido, muerto, rota, rota y sin romper)
function leaderBroken(S,v,lh,lk,bk,bkU){for(const s of ['good','evil']){const o=other(s),L=leaderOf(S,o);
  if(L&&!L.alive)v[s]+=lk;else if(S.leaderHit&&S.leaderHit[o])v[s]+=lh;
  if(broken(S,o))v[s]+=broken(S,s)?bkU:bk}}   // [01-p137..] Rota el enemigo: base 1 PV; si además la propia no está Rota, más (bk) — (bk = valor con la propia sin romper, bkU = base)
const tier3=(a,b,x3)=>a>b?(b===0||a>=3*b?7:a>=2*b?5:3):0;   // 3 / 5 / 7 PV por superioridad
// Escenario 3 – Mantener el terreno [05-p14]
SC.holdground={name:'Mantener el terreno',turnEnd:S=>false,endsAfterBroken:true,
  vp(S){const v={good:0,evil:0};const o=(S.objectives||[])[0];
    if(o){const g=within(S,o,'good',6),e=within(S,o,'evil',6);v.good+=tier3(g,e);v.evil+=tier3(e,g)}
    leaderBroken(S,v,1,2,3,1);return v}};
// Escenario 4 – Señores de la batalla [05-p15]: Cuenta de Heridas
SC.lordsofbattle={name:'Señores de la batalla',turnEnd:S=>false,endsAfterBroken:true,
  vp(S){const v={good:0,evil:0},T=S.tally||{good:0,evil:0};
    const alive=s=>S.models.some(m=>m.alive&&m.side===s);
    for(const s of ['good','evil']){const o=other(s);const a=T[s],b=T[o];if(a>b)v[s]+=(b===0||a>=3*b||!alive(o))?7:a>=2*b?5:3}
    leaderBroken(S,v,1,2,3,1);return v}};
// Escenario 5 – Reconocimiento [05-p16]: S.escaped[side] = modelos que han salido por el borde rival
SC.reconnoitre={name:'Reconocimiento',turnEnd:S=>quarter(S,'good')||quarter(S,'evil'),
  vp(S){const v={good:0,evil:0},E=S.escaped||{good:0,evil:0};
    for(const s of ['good','evil']){const o=other(s),a=E[s],b=E[o];
      if(a>b){v[s]+=3;if(a>=2&&a>=2*b)v[s]+=2;if(a>=3&&a>=3*b)v[s]+=2}}   // 3, luego 5, luego 7 en total
    leaderBroken(S,v,1,2,3,1);return v}};
// Refuerzos del Escenario 5 [05-p16]: 1-3 no llega (+1 la próxima vez); 4-6 entra por el borde propio (≥6" de una esquina); en el turno 4 llega sola
SC.reconnoitre=SC.reconnoitre;SC.reconnoitre.afterMove=(S,side)=>reinforce(S,side);
function reinforce(S,side){const R=(S.reserve||{})[side];if(!R||!R.length)return;const W=(S.board&&S.board.w)||48,H=(S.board&&S.board.h)||48;S.rbonus=S.rbonus||{good:{},evil:{}};
  for(const wb of R.slice()){const cap=wb.captain,k=cap.id;let r=S.rng.d6()+(S.rbonus[side][k]||0);
    let g=0;while(S.turn<4&&cap&&cap.might>0&&g++<6){const a=S.decide('maelstromMight',{side,roll:r,S},[0,1,-1]);if(!a)break;const n=Math.min(6,Math.max(1,r+a));if(n===r)break;cap.might--;r=n}
    r=require('./abilities').masterOfReserves(S,side,cap,r);   // Guritz [doc14-p90]
    if(cap&&require('./armybonus').has(S,cap,'ironHillsReinf')){const d=S.decide('ironHillsMod',{side,roll:r,S},[0,1,-1]);if(d){r=Math.min(6,Math.max(1,r+d));S.emit({e:'ironHillsMod',side,mod:d,dice:r},'doc10-p26')}}   // «Tronfoot has come!»: +1/-1 a la tirada de Refuerzos
    if(cap&&cap.sr&&cap.sr['Find the Halflings']){const c=S.decide('lurtzChoose',{side,roll:r,S},[6,5,4,3,2,1]);if(c){r=c;S.emit({e:'lurtzChoose',side,dice:r},'02-p173')}}   // Lurtz: elige el resultado en vez de tirar
    else if((cap&&cap.sr&&cap.sr['Master of Ambush'])||S.models.some(x=>x.alive&&x.side===side&&x.sr&&x.sr['Master of Ambush'])){const d=S.decide('madrilMod',{side,roll:r,S},[0,1,-1]);if(d){r=Math.min(6,Math.max(1,r+d));S.emit({e:'madrilMod',side,mod:d,dice:r},'02-p42')}}   // Madril: ±1 a la tirada de Refuerzos
    S.emit({e:'reinforce',side,dice:r},'05-p16');
    if(r<=3&&S.turn<4){S.rbonus[side][k]=(S.rbonus[side][k]||0)+1;continue}
    const edge=S.reconEdge&&S.reconEdge[side]||(side==='good'?'S':'N');const pts=[];for(let x=6;x<=W-6+1e-9;x+=1)pts.push({x,y:edge==='S'?0:H,edge});
    const pt=S.decide('maelstromPoint',{side,forSide:side,S},pts);
    const inx=pt.edge==='S'?{x:0,y:1}:{x:0,y:-1};
    wb.models.forEach((m,i)=>{const row=Math.floor(i/6),kk=i%6,d=m.r+row*2*m.r,l=(kk-2.5)*2*m.r;m.pos={x:Math.min(W-m.r,Math.max(m.r,pt.x+l)),y:pt.y+inx.y*d};m.noCharge=!require('./armybonus').has(S,m,'ambush');m.moved=0;S.models.push(m)});
    S.reserve[side]=S.reserve[side].filter(x=>x!==wb);S.emit({e:'arrive',side,n:wb.models.length,at:pt},'05-p16');require('./game').moveGroup(S,side,wb.models)}}
// Escenario 6 – Combate a la luz de la luna [05-p17]
SC.moonlight={name:'Combate a la luz de la luna',setup:S=>{S.darkNight=true},turnEnd:S=>quarter(S,'good')||quarter(S,'evil'),
  vp(S){const v={good:0,evil:0},L=S.heroLost||{good:0,evil:0};
    for(const s of ['good','evil']){const o=other(s),ld=leaderOf(S,o);
      if(ld&&!ld.alive)v[s]+=2;else if(S.leaderHit&&S.leaderHit[o])v[s]+=1;
      if(broken(S,o))v[s]+=broken(S,s)?3:5;   // [05-p17] 3 PV; 5 si la propia no está Rota
      const mine=S.models.filter(m=>m.alive&&m.side===s&&m.hero).length,theirs=S.models.filter(m=>m.alive&&m.side===o&&m.hero).length;
      if(mine>0){v[s]+=theirs===0?5:(L[o]>L[s]?3:1)}}   // killed more Heroes = héroes enemigos perdidos > propios
    return v}};
// Gancho de muertes: Cuenta de bajas del líder (Escenario 8) y Poder recuperado (Escenarios 4 y 8)
function onKill(S,victim,by,why){
  if(by.leader&&why==='combate'){S.leaderKills=S.leaderKills||{good:0,evil:0};S.leaderKills[by.side]++}   // [05-p19] solo combate
  if(S.scenario==='lordsofbattle'&&victim.hero&&by.hero&&by.might<Math.max(by.P0.M||0,by.mightPeak||0)){by.might++;S.emit({e:'timeOfHeroes',id:by.id},'05-p15')}   // Tiempo de Héroes (simplificado: el matador)
  if(S.scenario==='contest'&&by.leader&&(victim.hero||victim.P0.W>1)&&by.might<Math.max(by.P0.M||0,by.mightPeak||0)){by.might++;S.emit({e:'lastStand',id:by.id},'05-p19')}}
// ¿pos está en la mitad de tablero de side? (bueno abajo y=0, malo arriba) [05-p18]
const ownHalf=(S,pos,side)=>{const h=(S.board&&S.board.h)||48;return side==='good'?pos.y<h/2:pos.y>=h/2};
const offBoard=(S,pos,side)=>{const h=(S.board&&S.board.h)||48;return side==='good'?pos.y>=h:pos.y<0};
// Escenario 7 – Aferrar el premio [05-p18]. S.artefact={carrier:model|null, escapedBy:side|null}
SC.seize={name:'Aferrar el premio',turnEnd:S=>{const a=S.artefact||{};return !!a.escapedBy||(quarter(S,'good')&&quarter(S,'evil'))},
  vp(S){const v={good:0,evil:0},a=S.artefact||{};
    for(const s of ['good','evil']){const c=a.obj?a.obj.holder:a.carrier;
      if(a.escapedBy===s)v[s]+=7;else if(c&&c.alive&&c.side===s){v[s]+=ownHalf(S,c.pos,s)?3:5}}
    leaderBroken(S,v,1,2,3,1);return v}};
// Escenario 8 – Contienda de campeones [05-p19]
SC.contest={name:'Contienda de campeones',turnEnd:S=>quarter(S,'good')||quarter(S,'evil'),
  vp(S){const v={good:0,evil:0},K=S.leaderKills||{good:0,evil:0};
    for(const s of ['good','evil']){const o=other(s),a=K[s],b=K[o];
      if(a>b){v[s]+=3;if(a>=2&&a>=2*b)v[s]+=2;if(a>=3&&a>=3*b)v[s]+=2}
      const L=leaderOf(S,o),loc=!!L&&(L.kw||[]).includes('Gondor')&&!!L.hero&&S.models.some(h=>h.alive&&h.side===o&&!h.reserve&&!h.exited&&h.sr&&h.sr['Line of Command']);   // Hurin [doc14-p79]: el rival no puntúa por abatir al líder Héroe de Gondor mientras Hurin siga en el tablero
      if(L&&!L.alive&&S.leaderKilledBy&&S.leaderKilledBy[o]===s&&!loc)v[s]+=3;else if(S.leaderHitByLeader&&S.leaderHitByLeader[o])v[s]+=1;
      if(broken(S,o))v[s]+=broken(S,s)?1:2}   // Ruptura: 1 PV; 2 si la propia no lo está [05-p19]
    return v}};
// Escenario 9 – Capturar y controlar [05-p20]. S.objectives=[{x,y,owner:null|side}] ; se actualiza en la Fase Final
SC.capture={name:'Capturar y controlar',turnEnd:S=>false,endsAfterBroken:true,
  endPhase(S){for(const o of S.objectives||[]){const g=S.models.some(m=>m.alive&&m.side==='good'&&G.dist(m.pos,o)<=m.r+OBJ_R+0.02),e=S.models.some(m=>m.alive&&m.side==='evil'&&G.dist(m.pos,o)<=m.r+OBJ_R+0.02);
      if(g&&e)o.owner=null;else if(g)o.owner='good';else if(e)o.owner='evil'}},
  vp(S){const v={good:0,evil:0};for(const o of S.objectives||[])if(o.owner)v[o.owner]+=2;
    for(const s of ['good','evil']){const o=other(s),L=leaderOf(S,o);if((L&&!L.alive)||(S.leaderHit&&S.leaderHit[o]))v[s]+=1;if(broken(S,o))v[s]+=1}return v}};
const bannerVP=(S,v)=>{for(const s of ['good','evil']){const o=other(s),b=banners(S,s),bo=banners(S,o);if(b>0)v[s]+=bo===0?2:1}};
const entirely=(m,c,r)=>G.dist(m.pos,c)+m.r<=r+1e-9;
// Escenario 10 – Reliquia de eras pasadas [05-p21]. S.relic={holder:model|null,pos:{x,y}}
SC.heirloom={name:'Reliquia de eras pasadas',turnEnd:S=>quarter(S,'good')||quarter(S,'evil'),
  vp(S){const v={good:0,evil:0},r=S.relic||{};
    for(const s of ['good','evil']){const o=other(s);
      const rp=r.holder&&r.holder.alive?r.holder.pos:r.pos;
      if(r.holder&&r.holder.alive&&r.holder.side===s)v[s]+=6;
      else if(!(r.holder&&r.holder.alive)&&rp&&within(S,rp,s,3)>within(S,rp,o,3))v[s]+=3}   // [06-p4] los 3 PV solo si nadie posee la reliquia
    leaderBroken(S,v,1,2,2,1);bannerVP(S,v);return v}};
// Escenario 11 – Niebla de guerra [05-p23]. S.secret[side]={own:model,target:model,terrain:{c,r}}
SC.fog={name:'Niebla de guerra',turnEnd:S=>false,endsAfterBroken:true,
  vp(S){const v={good:0,evil:0},X=S.secret||{};
    for(const s of ['good','evil']){const o=other(s),x=X[s]||{};
      if(x.own&&x.own.alive)v[s]+=x.own.everWounded?1:3;   // [06-p3] curado sigue contando como herido
      if(x.target){if(!x.target.alive)v[s]+=3;else if(x.target.everWounded)v[s]+=1}
      if(x.terrain){const f=x.terrain,mine=S.models.filter(m=>m.alive&&m.side===s&&entirely(m,f.c,f.r)).length,theirs=S.models.filter(m=>m.alive&&m.side===o&&entirely(m,f.c,f.r)).length;
        if(mine>0&&theirs===0)v[s]+=3;else if(mine>theirs)v[s]+=1}
      if(broken(S,o))v[s]+=broken(S,s)?1:3}
    return v}};
// Escenario 12 – Asalto al campamento [05-p24]. S.camp={good:{c,r:12},evil:{c,r:12}}; S.captured={good:bool,evil:bool} (bool = ese bando ha capturado el campamento rival)
SC.camp={name:'Asalto al campamento',turnEnd:S=>quarter(S,'good')||quarter(S,'evil'),
  // Errata [06-p4]: el campamento está capturado si AL FINAL DE LA PARTIDA tienes más modelos enteros dentro del campamento rival
  vp(S){const v={good:0,evil:0},C={};for(const s of ['good','evil']){const o=other(s),c=S.camp[o];
      const mine=S.models.filter(m=>m.alive&&m.side===s&&entirely(m,c.c,c.r)).length,theirs=S.models.filter(m=>m.alive&&m.side===o&&entirely(m,c.c,c.r)).length;C[s]=mine>theirs}
    S.captured=C;
    for(const s of ['good','evil']){const o=other(s);if(C[s])v[s]+=C[o]?3:6}
    leaderBroken(S,v,1,3,3,1);return v}};
// ---- Escenarios 13-18 [05-p25..p30] ----
const inQuarter=(S,m,q)=>{const W=(S.board&&S.board.w)||48,H=(S.board&&S.board.h)||48,x0=q&1?W/2:0,y0=q&2?H/2:0;
  return m.pos.x-m.r>=x0-1e-9&&m.pos.x+m.r<=x0+W/2+1e-9&&m.pos.y-m.r>=y0-1e-9&&m.pos.y+m.r<=y0+H/2+1e-9};
// Escenario 13 – Dominar el campo [05-p25]. Tierra inútil: modelos totalmente a ≤12" del centro no cuentan en ningún cuarto
SC.command={name:'Dominar el campo de batalla',turnEnd:S=>quarter(S,'good')||quarter(S,'evil'),
  vp(S){const v={good:0,evil:0},W=(S.board&&S.board.w)||48,H=(S.board&&S.board.h)||48,C={x:W/2,y:H/2};
    for(let q=0;q<4;q++){const n={good:0,evil:0};
      for(const m of S.models)if(m.alive&&!entirely(m,C,12)&&inQuarter(S,m,q))n[m.side]++;
      for(const s of ['good','evil']){const a=n[s],b=n[other(s)];if(a>b)v[s]+=a>=2*b?2:1}}
    leaderBroken(S,v,1,2,2,1);return v}};
// Tabla Maelstrom of Battle [05-p25]: 1 no llega; 2/4 el rival elige norte/sur; 3/5 el rival elige este/oeste (según tabla); 6 elige el propio jugador
// (la tabla de resultados está en la imagen; aquí solo se aplica la regla: nadie carga el turno que llega)
// Escenario 14 – Recuperación [05-p26]. S.relics={good:{pos,orig,holder,escaped},evil:{...}} (la reliquia propia de cada bando); S.corners={good:{x,y},evil:{x,y}}
const zoneOf=(S,pos)=>{const W=(S.board&&S.board.w)||48,H=(S.board&&S.board.h)||48,cs=S.corners;if(!cs)return null;
  const all=[{x:0,y:0},{x:W,y:0},{x:W,y:H},{x:0,y:H}].filter(c=>!(c.x===cs.good.x&&c.y===cs.good.y)&&!(c.x===cs.evil.x&&c.y===cs.evil.y));
  const [p,q]=all;const side=pt=>(q.x-p.x)*(pt.y-p.y)-(q.y-p.y)*(pt.x-p.x);   // línea diagonal entre las dos esquinas no elegidas
  return Math.sign(side(pos))===Math.sign(side(cs.good))?'good':'evil'};
SC.retrieval={name:'Recuperación',turnEnd:S=>false,endsAfterBroken:true,
  vp(S){const v={good:0,evil:0};
    for(const s of ['good','evil']){const o=other(s),r=(S.relics||{})[o];
      if(r){const h=r.holder&&r.holder.alive&&r.holder.side===s?r.holder:null,p=h?h.pos:r.pos;
        if(r.escaped===s)v[s]+=7;else if(h)v[s]+=zoneOf(S,h.pos)===s?5:3;
        else if(p&&r.orig&&G.dist(p,r.orig)>1e-9)v[s]+=1}}
    leaderBroken(S,v,1,2,3,1);return v}};
// Escenario 15 – Ruptura [05-p27]. S.objectives=[{x,y,zone:'good'|'evil'|null}] (zone = zona de despliegue en la que está)
SC.breakthrough={name:'Ruptura',turnEnd:S=>quarter(S,'good')||quarter(S,'evil'),
  vp(S){const v={good:0,evil:0};
    for(const o of S.objectives||[])for(const s of ['good','evil']){const e=other(s),a=within(S,o,s,3),b=within(S,o,e,3);
      if(o.zone===s){if(a>b)v[s]+=1}
      else if(o.zone===e){if(a>0&&b===0)v[s]+=4;else if(a>b)v[s]+=2}
      else{if(a>0&&b===0)v[s]+=2;else if(a>b)v[s]+=1}}
    for(const s of ['good','evil']){const o=other(s),L=leaderOf(S,o);if(L&&!L.alive)v[s]+=2;else if(S.leaderHit&&S.leaderHit[o])v[s]+=1;if(broken(S,o))v[s]+=1}
    return v}};
// Escenario 16 – Destruir los suministros [05-p28]. S.supplies={good:[{x,y,destroyed}],evil:[...]}
SC.supplies={name:'Destruir los suministros',turnEnd:S=>quarter(S,'good')||quarter(S,'evil'),
  preEnd(S){for(const s of ['good','evil']){const o=other(s);
      for(const sp of (S.supplies||{})[o]||[]){if(sp.destroyed)continue;
        const ok=S.models.some(m=>m.alive&&m.side===s&&G.dist(m.pos,sp)<=m.r+0.02&&!m.castThisTurn&&!m.fired&&!m.shotDone&&!m.fought&&!m.paralysed&&!m.transfixed&&!m.prone);   // [06-p4] un Tumbado no destruye
        if(ok){sp.destroyed=true;S.emit({e:'supplyDestroyed',side:o},'05-p28')}}}},   // antes de que la Fase Final reinicie los indicadores del turno
  vp(S){const v={good:0,evil:0};
    for(const s of ['good','evil']){const o=other(s);v[s]+=2*((S.supplies||{})[o]||[]).filter(x=>x.destroyed).length}
    leaderBroken(S,v,1,2,2,1);bannerVP(S,v);return v}};
// Escenario 17 – Divide y vencerás [05-p29]. S.objectives[0].centre=true
SC.divide={name:'Divide y vencerás',turnEnd:S=>false,endsAfterBroken:true,
  vp(S){const v={good:0,evil:0};
    for(const o of S.objectives||[])for(const s of ['good','evil']){const a=within(S,o,s,3),b=within(S,o,other(s),3),alone=a>0&&b===0;
      if(o.centre){if(alone)v[s]+=5;else if(a>b)v[s]+=3}else{if(alone)v[s]+=2;else if(a>b)v[s]+=1}}
    for(const s of ['good','evil']){const o=other(s),L=leaderOf(S,o);if(L&&!L.alive)v[s]+=2;else if(S.leaderHit&&S.leaderHit[o])v[s]+=1;if(broken(S,o))v[s]+=1}
    return v}};
// Escenario 18 – Asesinato [05-p30]. S.assassin[side], S.target[side] (modelos anotados en secreto)
SC.assassination={name:'Asesinato',turnEnd:S=>false,endsAfterBroken:true,
  vp(S){const v={good:0,evil:0};
    for(const s of ['good','evil']){const t=(S.target||{})[s],a=(S.assassin||{})[s];
      if(t&&a){const dealt=(S.dealtOn||{})[a.id+'>'+t.id]||0;
        if(!t.alive)v[s]+=(S.killedBy||{})[t.id]===a.id?7:5;
        else if(t.everWounded)v[s]+=dealt>0?3:1}}
    leaderBroken(S,v,1,2,3,1);return v}};
// Maelstrom of Battle [05-p25]: S.reserve[side]=[{captain,models:[...]}] (las bandas no desplegadas)
function edgePoints(S,edges){const W=(S.board&&S.board.w)||48,H=(S.board&&S.board.h)||48,o=[];
  const ns=edges!=='ew',ew=edges!=='ns';
  for(let x=6;x<=W-6+1e-9;x+=1){if(ns){o.push({x,y:0,edge:'S'});o.push({x,y:H,edge:'N'})}}
  for(let y=6;y<=H-6+1e-9;y+=1){if(ew){o.push({x:0,y,edge:'W'});o.push({x:W,y,edge:'E'})}}
  return o}
function maelstrom(S,side){const R=(S.reserve||{})[side];if(!R||!R.length)return;
  const W=(S.board&&S.board.w)||48,H=(S.board&&S.board.h)||48;
  for(const wb of R.slice()){
    S.mbonus=S.mbonus||{good:{},evil:{}};const cap=wb.captain;const fth=!!(cap&&cap.sr&&cap.sr['Find the Halflings']);let r=fth?S.decide('findTheHalflings',{side,model:cap,S},[6,5,4,3,2,1]):Math.min(6,S.rng.d6()+((cap&&S.mbonus[side][cap.id])||0));   // Find the Halflings (Lurtz) [doc10]: la banda que lidera no tira; Lurtz elige el resultado
    if(fth)S.emit({e:'findTheHalflings',id:cap.id,roll:r},'doc10-lurtz');   // [01-p34] +1 tras no poder entrar
    // el capitán puede usar Poder para subir o bajar la tirada
    let g=0;while(!fth&&cap&&cap.alive!==false&&cap.might>0&&g++<6){const a=S.decide('maelstromMight',{side,roll:r,S},[0,1,-1]);
      if(!a)break;const n=Math.min(6,Math.max(1,r+a));if(n===r)break;cap.might--;r=n;S.emit({e:'maelstromMight',id:cap.id,roll:r},'05-p25')}
    S.emit({e:'maelstrom',side,dice:r},'05-p25');
    if(r===1)continue;
    const chooser=r<=3?other(side):side,edges=r===6?'any':(r===2||r===4)?'ns':'ew';
    const pts=edgePoints(S,edges);const fits=pt0=>{const inx0=pt0.edge==='S'?{x:0,y:1}:pt0.edge==='N'?{x:0,y:-1}:pt0.edge==='W'?{x:1,y:0}:{x:-1,y:0},lat0={x:-inx0.y,y:inx0.x};
      return wb.models.every((m,i)=>{const row=Math.floor(i/6),k=i%6,d=m.r+row*2*m.r,l=(k-2.5)*2*m.r,x=pt0.x+inx0.x*d+lat0.x*l,y=pt0.y+inx0.y*d+lat0.y*l;
        return x-m.r>=-1e-9&&y-m.r>=-1e-9&&x+m.r<=W+1e-9&&y+m.r<=H+1e-9&&S.models.every(o=>!o.alive||Math.hypot(o.pos.x-x,o.pos.y-y)>=o.r+m.r-1e-9)})};
    const okPts=pts.filter(fits);if(!okPts.length){if(cap)S.mbonus[side][cap.id]=(S.mbonus[side][cap.id]||0)+1;S.emit({e:'maelstromBlocked',side},'01-p34');continue}   // [06-p38] solo se pueden elegir puntos donde quepa toda la banda
    const pt=S.decide('maelstromPoint',{side:chooser,forSide:side,S},okPts);
    // los modelos se mueven hasta su Movimiento desde el punto, enteros dentro del tablero
    const inx=pt.edge==='S'?{x:0,y:1}:pt.edge==='N'?{x:0,y:-1}:pt.edge==='W'?{x:1,y:0}:{x:-1,y:0},lat={x:-inx.y,y:inx.x};
    wb.models.forEach((m,i)=>{const row=Math.floor(i/6),k=i%6,d=m.r+row*2*m.r,l=(k-2.5)*2*m.r;
      m.pos={x:pt.x+inx.x*d+lat.x*l,y:pt.y+inx.y*d+lat.y*l};
      m.pos.x=Math.min(W-m.r,Math.max(m.r,m.pos.x));m.pos.y=Math.min(H-m.r,Math.max(m.r,m.pos.y));
      m.noCharge=!require('./armybonus').has(S,m,'ambush');m.moved=0;m.arrivedTurn=S.turn;S.models.push(m)});
    S.reserve[side]=S.reserve[side].filter(x=>x!==wb);S.emit({e:'arrive',side,n:wb.models.length,at:pt},'05-p25');
    require('./game').moveGroup(S,side,wb.models)}}   // [01-p34] después pueden mover (sin cargar)
SC.command.afterMove=(S,side)=>maelstrom(S,side);
// Despliegue por bandas [05-p12..p30]: se tira D6 (mayor elige zona y despliega primero), se alternan bandas dentro de la zona (a X" del borde),
// cada modelo a ≤6" de su capitán [05-p27]. S.board={w,h}; el bueno usa el borde y=0, el malo y=H.
function deployZone(S,side,depth){const H=(S.board&&S.board.h)||48;return side==='good'?{y0:0,y1:depth}:{y0:H-depth,y1:H}}
function deploy(S,warbands,depth){const W=(S.board&&S.board.w)||48;let a,b;
  const ihMod=(side,r)=>{const hit=(warbands[side]||[]).some(wb=>wb.captain&&require('./armybonus').has(S,wb.captain,'ironHillsReinf'));   // «Tronfoot has come!»: ±1 a la tirada de zona de despliegue [doc10-p26]
    if(!hit)return r;const d=S.decide('ironHillsDeployMod',{side,roll:r,S},[0,1,-1]);if(d){S.emit({e:'ironHillsMod',side,mod:d,dice:r+d,deploy:true},'doc10-p26');return r+d}return r};
  do{a=ihMod('good',S.rng.d6());b=ihMod('evil',S.rng.d6())}while(a===b);   // empate: se repite
  const win=a>b?'good':'evil';S.emit({e:'deployRoll',good:a,evil:b},'05-p27');
  const sideZ=S.decide('chooseZone',{side:win,S},['good','evil']);   // el ganador elige zona de despliegue
  const zoneSide={[win]:sideZ,[other(win)]:other(sideZ)};
  const queue={good:warbands.good.slice(),evil:warbands.evil.slice()};let turn=win;
  const CH=S.scenario==='contest',ROLL=CH||S.scenario==='capture';   // [05-p19][05-p20] Contienda de campeones y Capturar y controlar: D6 por banda; contienda: el líder a ≤3" del centro
  if(CH)for(const sd of ['good','evil'])queue[sd].sort((x,y)=>(y.captain.leader?1:0)-(x.captain.leader?1:0));   // la banda del líder se despliega primero
  const lead={good:false,evil:false},H1=(S.board&&S.board.h)||48,CX=W/2,CY=H1/2;
  const placed=[];
  const free=(pt,r)=>(S.models.concat(placed)).every(o=>!o.alive||o.alive===undefined||Math.hypot(o.pos.x-pt.x,o.pos.y-pt.y)>=o.r+r+1e-9);
  const isEng=m=>m.siege&&m.engine!==false&&!m.siegeOf;
  const ldrEng=(wb,m)=>CH&&isEng(m)&&wb.models.some(c=>c.siegeOf===m.id&&c.leader);   // FAQ [05-p18]: el Motor de asedio del líder (Contienda) se despliega con él, no en el borde
  if(CH){const f=queue[win].findIndex(w=>w.captain.leader),g=queue[other(win)].findIndex(w=>w.captain.leader);   // ambos líderes primero, el ganador antes
    if(f>0)queue[win].unshift(queue[win].splice(f,1)[0]);if(g>0)queue[other(win)].unshift(queue[other(win)].splice(g,1)[0])}
  while(queue.good.length||queue.evil.length){const sd=queue[turn].length?turn:other(turn),wb=queue[sd].shift(),z=deployZone(S,zoneSide[sd],depth);
    const isLead=CH&&!lead[sd]&&wb.captain.leader;if(isLead)lead[sd]=true;
    let near=false;if(ROLL&&!isLead){const q=S.rng.d6();near=q<=3;S.emit({e:'warbandDeploy',side:sd,dice:q,near},CH?'05-p19':'05-p20')}   // 1-3: a ≤12" de la línea central; 4-6: en cualquier parte de la zona
    const nearOK=(p,r)=>!near||Math.abs(p.y-CY)-r<=12+1e-9;
    const cand=(c,R)=>{const o=[];for(let x=c.x-R;x<=c.x+R+1e-9;x+=1)for(let y=c.y-R;y<=c.y+R+1e-9;y+=1){
        if(x<wb.captain.r||x>W-wb.captain.r||y-wb.captain.r<z.y0-1e-9||y+wb.captain.r>z.y1+1e-9)continue;   // [06-p3] siempre completamente dentro
        if(Math.hypot(x-c.x,y-c.y)>R+1e-9)continue;o.push({x,y})}return o};
    const H0=(S.board&&S.board.h)||48,zc={x:W/2,y:(z.y0+z.y1)/2};
    const caps=cand(zc,Math.max(W,H0)).filter(p=>free(p,wb.captain.r)&&p.x%2===0&&p.y%2===0&&nearOK(p,wb.captain.r)&&(!isLead||Math.hypot(p.x-CX,p.y-CY)<=3+1e-9));   // [05-p19] el líder a ≤3" del centro del tablero
    const cp=S.decide('deployPlace',{model:wb.captain,side:sd,S},caps);wb.captain.pos={x:cp.x,y:cp.y};wb.captain.alive=true;placed.push(wb.captain);
    for(const m of wb.models){if(m===wb.captain)continue;   // [05-p27] a ≤6" del capitán
      if(isEng(m)&&!ldrEng(wb,m)){   // [01-p116] Motor de asedio: siempre a ≤6" del borde de mesa de su controlador, sea cual sea el escenario
        const ey=zoneSide[sd]==='good'?0:H1,ce=[];for(let x=m.r;x<=W-m.r+1e-9;x+=1)for(let y=0;y<=H1;y+=1){if(Math.abs(y-ey)-m.r>6+1e-9||y-m.r<-1e-9||y+m.r>H1+1e-9)continue;ce.push({x,y})}
        const c2=ce.filter(p=>free(p,m.r)&&p.y-m.r>=z.y0-1e-9&&p.y+m.r<=z.y1+1e-9&&Math.hypot(p.x-cp.x,p.y-cp.y)-wb.captain.r-m.r>=0);
        if(c2.length){const pt=S.decide('deployPlace',{model:m,side:sd,S,captain:wb.captain,siegeEdge:true},c2);m.pos={x:pt.x,y:pt.y};placed.push(m);continue}}
      const c=cand(cp,6+wb.captain.r+m.r).filter(p=>nearOK(p,m.r)&&free(p,m.r)&&p.y-m.r>=z.y0-1e-9&&p.y+m.r<=z.y1+1e-9&&p.x-m.r>=0&&p.x+m.r<=W&&Math.hypot(p.x-cp.x,p.y-cp.y)-wb.captain.r-m.r<=6+1e-9);   // [06-p3] 6" medidos a cualquier parte de la peana del capitán
      const pt=S.decide('deployPlace',{model:m,side:sd,S,captain:wb.captain},c);m.pos={x:pt.x,y:pt.y};placed.push(m)}
    for(const m of wb.models)if(!S.models.includes(m))S.models.push(m);
    turn=other(sd)}
  return zoneSide}
function winner(S){const sc=SC[S.scenario];if(!sc)return null;const v=sc.vp(S);
  const side=v.good>v.evil?'good':v.evil>v.good?'evil':'draw';
  return {side,vp:v,crushing:side!=='draw'&&v[side]>=2*v[other(side)]}}   // [01-p137] el doble o más = Victoria Aplastante
module.exports={PAIRS,pairOf,deploy,deployZone,zoneOfPublic:(S,p)=>zoneOf(S,p),reserveN,maelstrom,onKill,ownHalf,offBoard,validate,pickLeader,broken,brokenWhole,quarter,leaderOf,banners,SC,winner,FOLLOWERS};
