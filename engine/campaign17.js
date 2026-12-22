'use strict';
// Campaña «The Journey of the Ringbearer» [17-p68-76]: 27 escenarios enlazados (más «Ambush at Amon Hen» como alternativa a los tres anteriores); el ganador de cada uno da un bonus o una penalización en el siguiente.
// Uso: S.campaign = { kind:'journey', results:{ <id>:'good'|'evil'|'draw' }, heroes:{ <nombre>:{might,will,fate,wounds} } }.
// ASUNCIONES (el libro no las aclara): el bloque de bonus está bajo el nombre del escenario ORIGEN (su ganador da el bonus del escenario que se nombra); un empate no da bonus ni penalización;
// «Ambush at Amon Hen» sustituye a Aragorn's Stand + Boromir's Redemption + The Breaking of the Fellowship y da los bonus de The Taming of Sméagol; los Puntos de Descanso se aplican tras el escenario indicado;
// los resultados de los minijuegos (Pass of Caradhras y Sméagol's Treachery) se pasan igual en results; en la tabla de heridas, el Poder restante de un Héroe abatido altera el resultado en +1 o -1 por punto (decisión del jugador).
const ORDER=[
  {n:1,id:'maggotCrop',rest:false},{n:2,id:'shortCuts'},{n:3,id:'buckleberryFerry',rest:'Crickhollow'},{n:4,id:'oldForest'},{n:5,id:'fogBarrow',rest:'House of Tom Bombadil'},
  {n:6,id:'nazgulBree'},{n:7,id:'weathertop'},{n:8,id:'flightFord',rest:'Rivendell'},{n:9,id:'caradhras',mini:true},{n:10,id:'wargsNight'},{n:11,id:'gatesMoria'},
  {n:12,id:'balinTomb'},{n:13,id:'dwarrowdelf'},{n:14,id:'bridgeKhazad'},{n:15,id:'lothlorien',rest:'Lothl\u00f3rien'},{n:16,id:'aragornStand'},{n:17,id:'boromirRedemption'},
  {n:18,id:'breakingFellowship'},{n:18.5,id:'ambushAmonHen',alt:true},{n:19,id:'tamingSmeagol'},{n:20,id:'deadMarshes'},{n:21,id:'ambushIthilien17',rest:'Ithilien'},
  {n:22,id:'osgiliath17'},{n:23,id:'smeagolTreachery',mini:true},{n:24,id:'shelobsLair'},{n:25,id:'cirithUngol'},{n:26,id:'plateauGorgoroth'},{n:27,id:'endAllThings'}];
// [desde, ganador, destino, efecto, página impresa]
const T=[
  ['maggotCrop','good','shortCuts','gildorEast','70'],['maggotCrop','evil','shortCuts','hobbitsHedge','70'],
  ['shortCuts','good','buckleberryFerry','hobbits6to15','70'],['shortCuts','evil','buckleberryFerry','evilPriority1','70'],
  ['buckleberryFerry','good','oldForest','hobbitsCentre3','70'],['buckleberryFerry','evil','oldForest','hobbitsHalfMove','70'],
  ['oldForest','good','fogBarrow','tom4','70'],['oldForest','evil','fogBarrow','sacrifice3','70'],
  ['fogBarrow','good','nazgulBree','frodoLureRr','71'],['fogBarrow','evil','nazgulBree','goodHalfMove1','71'],
  ['nazgulBree','good','weathertop','aragorn3','71'],['nazgulBree','evil','weathertop','aragorn5','71'],
  ['weathertop','good','flightFord','wk4will','71'],['weathertop','evil','flightFord','horseRr','71'],
  ['flightFord','good','caradhras','frodoIgnoreWound','71'],['flightFord','evil','caradhras','buryCard','71'],
  ['caradhras','good','wargsNight','goodShootRrHit','72'],['caradhras','evil','wargsNight','evilPriorityOnce','72'],
  ['wargsNight','good','gatesMoria','gatesDeploy3','72'],['wargsNight','evil','gatesMoria','frodoNoMove1','72'],
  ['gatesMoria','good','balinTomb','frodoFateRr','72'],['gatesMoria','evil','balinTomb','caveTrollRr','72'],
  ['balinTomb','good','dwarrowdelf','noChasm4','72'],['balinTomb','evil','dwarrowdelf','evilChasm','72'],
  ['dwarrowdelf','good','bridgeKhazad','gandalfBlastRr','72'],['dwarrowdelf','evil','bridgeKhazad','balrogMinus1','72'],
  ['bridgeKhazad','good','lothlorien','elvesRrGood','73'],['bridgeKhazad','evil','lothlorien','elvesRrEvil','73'],
  ['lothlorien','good','aragornStand','lgPlus1','73'],['lothlorien','evil','aragornStand','lgMinus1','73'],
  ['aragornStand','good','boromirRedemption','boromirShield','73'],['aragornStand','evil','boromirRedemption','woundRrBoromir','73'],
  ['boromirRedemption','good','breakingFellowship','boromir2W','73'],['boromirRedemption','evil','breakingFellowship','boromir2M','73'],
  ['breakingFellowship','good','tamingSmeagol','hobbitsRrGollum','73'],['breakingFellowship','evil','tamingSmeagol','gollumIgnore6','73'],
  ['ambushAmonHen','good','tamingSmeagol','hobbitsRrGollum','74'],['ambushAmonHen','evil','tamingSmeagol','gollumIgnore6','74'],
  ['tamingSmeagol','good','deadMarshes','dm6west','74'],['tamingSmeagol','evil','deadMarshes','dmRw6east','74'],
  ['deadMarshes','good','ambushIthilien17','heroShootWoundRr','75'],['deadMarshes','evil','ambushIthilien17','mumakFreeMove','75'],
  ['ambushIthilien17','good','osgiliath17','reinf3Good','75'],['ambushIthilien17','evil','osgiliath17','reinf3Evil','75'],
  ['osgiliath17','good','smeagolTreachery','samFirst','75'],['osgiliath17','evil','smeagolTreachery','gollumFirst','75'],
  ['smeagolTreachery','good','shelobsLair','sam6','75'],['smeagolTreachery','evil','shelobsLair','samNoMove1','75'],
  ['shelobsLair','good','cirithUngol','shagratRr1','76'],['shelobsLair','evil','cirithUngol','gorbagRr1','76'],
  ['cirithUngol','good','plateauGorgoroth','samWoundRr','76'],['cirithUngol','evil','plateauGorgoroth','discover5','76'],
  ['plateauGorgoroth','good','endAllThings','frodoWound6','76'],['plateauGorgoroth','evil','endAllThings','exhaust2','76']];
const byKey=k=>ORDER.find(o=>o.n===k||o.id===k);
const raw=(C,id)=>{const r=C&&C.results;if(!r)return null;const o=byKey(id),v=r[id]||(o&&r[o.n]);return v==='good'||v==='evil'?v:null};
function fxFor(C,id){const out=[];for(const [from,win,to,fx] of T){if(to!==id)continue;if(raw(C,from)===win&&!out.includes(fx))out.push(fx)}return out}   // sin duplicados: Amon Hen o los tres escenarios que sustituye dan el mismo bonus
const has=(S,k)=>!!(S&&S.campaign&&S.campaign.kind==='journey'&&fxFor(S.campaign,S.scenarioId).includes(k));
// Composición: Boromir puede llevar escudo en «Boromir's Redemption» [17-p73]
function partFor(id,PART,C){const p=PART[id];if(!p||!C)return p;const dead=deadNames(C).map(nrm);if(!dead.length&&!fxFor(C,id).length)return p;const q={good:p.good.filter(n=>!dead.some(d=>nrm(n)===d||nrm(n).startsWith(d+' '))),evil:p.evil.slice()};   // un H\u00e9roe muerto en la campa\u00f1a no vuelve a participar [17-p69]
  return q}
function fixDraw(S,id,r){return r}
function add(S,name,fn,mode){const H=S.scenarioHooks;const old=H[name];
  H[name]=(...a)=>{const r=old?old(...a):undefined;const q=fn(...a);
    if(mode==='or')return r||q;if(mode==='sum')return(r||0)+(q||0);if(mode==='first')return r||q;return q!==undefined&&q!==null&&q!==false&&q!==0?q:r}}
function install(S,id){const C=S.campaign;if(!C)return;S.campFx17=fxFor(C,id);S.scenarioHooks=Object.assign({},S.scenarioHooks||{});
  // estado de los Héroes que vienen de partidas anteriores
  if(C.heroes)for(const m of S.models.filter(x=>x.side==='good'&&x.hero)){const st=C.heroes[m.name];if(!st)continue;
    for(const k of ['might','will','fate','wounds'])if(st[k]!=null)m[k]=Math.min(st[k],{might:m.P0.M,will:m.P0.Wi,fate:m.P0.Fa,wounds:m.P0.W}[k]);}
  const fx=S.campFx17;if(!fx.length)return;
  const H=S.scenarioHooks,has2=k=>fx.includes(k),G=require('./geom');
  const named=(rx,sd)=>(S2,m)=>m.side===sd&&rx.test(m.name||'');
  if(has2('boromirShield'))for(const m of S.models.filter(x=>x.side==='good'&&/^Boromir/i.test(x.name||''))){   // «Boromir may have a shield»: elecci\u00f3n del jugador (+1 Defensa)
    if(S.decide('boromirShield',{S,model:m,side:'good'},[true,false])){m.P.D++;if(m.P0)m.P0.D=m.P.D;m.weapon=Object.assign({},m.weapon,{shield:true});S.emit({e:'boromirShield',id:m.id},'17-p73')}}
  if(has2('evilPriority1'))add(S,'priority',S2=>S2.turn===1?'evil':null,'first');
  if(has2('hobbitsHalfMove')||has2('goodHalfMove1'))add(S,'moveStart',(S2,sd)=>{if(S2.turn!==1||sd!=='good')return;
      for(const m of S2.models.filter(x=>x.alive&&x.side==='good'&&(has2('goodHalfMove1')||/^(Frodo|Samwise|Meriadoc|Peregrin)/i.test(x.name||''))))m.moveAllow=Math.min(m.moveAllow,m.P0.Mv/2)},'first');
  if(has2('frodoNoMove1'))add(S,'cannotMove',(S2,m)=>S2.turn===1&&m.side==='good'&&/^Frodo/i.test(m.name||''),'or');
  if(has2('samNoMove1'))add(S,'cannotMove',(S2,m)=>S2.turn===1&&m.side==='good'&&/^Samwise/i.test(m.name||''),'or');
  if(has2('goodShootRrHit'))add(S,'shootHitRr',(S2,m)=>m.side==='good','or');
  if(has2('heroShootWoundRr'))add(S,'shootWoundRrC',(S2,m)=>m.side==='good'&&!!m.hero,'or');
  if(has2('frodoFateRr'))add(S,'fateRr',named(/^Frodo/i,'good'),'or');
  if(has2('caveTrollRr'))add(S,'woundReroll',(S2,m)=>m.side==='evil'&&/^Cave Troll/i.test(m.name||''),'or');
  if(has2('woundRrBoromir'))add(S,'woundReroll',(S2,m,t)=>m.side==='evil'&&!!t&&t.side==='good'&&/^Boromir/i.test(t.name||'')&&S2.phase==='fight','or');
  if(has2('hobbitsRrGollum'))add(S,'woundReroll',(S2,m,t)=>m.side==='good'&&/^(Frodo|Samwise|Meriadoc|Peregrin)/i.test(m.name||'')&&!!t&&/^(Gollum|Sm[e\u00e9]agol)/i.test(t.name||'')&&S2.phase==='fight','or');
  if(has2('gandalfBlastRr'))add(S,'castRr',(S2,m,pw)=>m.side==='good'&&/^Gandalf/i.test(m.name||'')&&!!pw&&pw.name==='Sorcerous Blast','or');
  if(has2('shagratRr1'))add(S,'fightRr1',named(/^Shagrat/i,'good'),'or');
  if(has2('gorbagRr1'))add(S,'fightRr1',named(/^Gorbag/i,'evil'),'or');
  if(has2('samWoundRr'))add(S,'woundReroll',(S2,m)=>m.side==='good'&&/^Samwise/i.test(m.name||'')&&S2.phase==='fight','or');
  if(has2('frodoWound6'))add(S,'ignoreWound',(S2,m)=>m.side==='good'&&/^Frodo/i.test(m.name||'')?6:0,'first');
  if(has2('frodoIgnoreWound')){S.campFrodoIgnore=true}
  if(has2('mumakFreeMove'))add(S,'turnStart',S2=>{if(S2.turn!==1||S2.mumakFree)return;S2.mumakFree=true;   // un M\u00fbmak hace un movimiento «gratis» antes del primer turno [17-p75]
      const GM=require('./game'),bs=S2.models.filter(m=>m.side==='evil'&&m.isBeast&&/Mumak/i.test(m.name||'')&&m.alive);if(!bs.length)return;
      const m=bs.length===1?bs[0]:S2.decide('mumakPick',{S:S2,side:'evil'},bs);m.moved=0;m.moveAllow=m.P.Mv;
      const o=GM.moveOptionsT(S2,m).filter(x=>x.kind!=='stay');S2.emit({e:'freeMove',id:m.id},'17-p75');if(!o.length)return;
      const ch=S2.decide('mumakFreeMove',{S:S2,model:m,side:'evil'},[null,...o]);if(ch){GM.applyMoveActionT(S2,m,ch);S2.emit({e:'freeMoveDone',id:m.id},'17-p75')}m.moved=0},'first');
  const seize=[];if(has2('evilPriorityOnce'))seize.push('evil');
  if(seize.length){S.seize=S.seize||{};
    add(S,'priority',(S2)=>{for(const sd of seize){if(S2.seize[sd])continue;if(!S2.decide('seizePriority',{side:sd,S:S2},[false,true]))continue;S2.seize[sd]=true;S2.seizeTurn=S2.turn;S2.emit({e:'seizePriority',side:sd},'17-p72');return sd}return null},'first');
    add(S,'noHeroic',(S2,h,ph)=>S2.seizeTurn===S2.turn&&h.side==='good'&&ph==='move','or')}   // ese turno, ning\u00fan modelo del Bien declara Movimiento Heroico
}
// ===== Entre partidas [17-p68-69] =====
// Tabla de heridas de campaña: D6 (+1 si ganó el Bien); 1 muerto, 2-3 herido (recupera 1 Herida), 4+ recuperado (1 Herida y recupera como normal). El Poder que le queda al abatido puede alterar la tirada.
function injury(S,hero,goodWon,rng,decide){let d=rng();const b=goodWon?1:0;let might=hero.might||0,spent=0;
  const val=()=>d+b+spent;
  if(decide)while(might>0&&val()<=6&&decide('injuryMight',{hero,roll:d,bonus:b,spent},[false,true])){might--;spent++}
  const v=val();return{roll:d,spent,total:v,result:v<=1?'dead':v<=3?'wounded':'recovered'}}
// Recuperar fuerzas: Valiente Compañero (D6), Compañero de Aventuras (D3), Tonto de Took (nada); los que sobrevivieron pueden repetir la tirada.
function recover(heroes,opts,rng,decide){const out={};
  const rollFor=(h,sides,survived)=>{let r=1+Math.floor(rng()*sides);if(survived&&decide&&decide('recoverReroll',{hero:h,roll:r,sides},[false,true]))r=1+Math.floor(rng()*sides);return r};
  for(const h of heroes){if(h.state==='dead'){out[h.name]=null;continue}
    const cap={might:h.maxMight,will:h.maxWill,fate:h.maxFate,wounds:h.maxWounds};
    if(opts.rest){for(const k of Object.keys(cap))h[k]=cap[k];out[h.name]={rest:true};continue}
    if(h.state==='wounded'&&opts.bravest!==h.name){out[h.name]={held:true};continue}   // herido: no recupera nada más salvo que sea el Valiente Compañero
    if(opts.fool===h.name){out[h.name]={fool:true};continue}
    const sides=opts.bravest===h.name?6:3,n=rollFor(h,sides,h.survived!==false);let left=n;
    for(const k of ['wounds','might','will','fate']){const gap=cap[k]-h[k];if(gap<=0)continue;const pick=decide?decide('recoverPoints',{hero:h,key:k,left,gap},Array.from({length:Math.min(left,gap)+1},(_,i)=>i)):Math.min(left,gap);const x=Math.max(0,Math.min(pick,left,gap));h[k]+=x;left-=x}
    out[h.name]={roll:n,sides}}
  return out}
// ===== Entre escenarios de la campa\u00f1a del Viaje [17-p69-70]: estado de los H\u00e9roes Buenos =====
// Se anotan Poder, Voluntad, Destino y Heridas; un H\u00e9roe abatido tira en la Tabla de Heridas de campa\u00f1a; luego Valiente Compa\u00f1ero, Compa\u00f1ero de Aventuras, Tonto de Took y Puntos de Descanso.
// El escenario 1 (Cosecha de Maggot) cambia las caracter\u00edsticas de los Hobbits por una regla propia y no deja estado [17-p12].
const NOSTATE=new Set(['maggotCrop']);
const nrm=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function deadNames(C){return Object.values(C&&C.heroes||{}).filter(h=>h.state==='dead').map(h=>h.name)}
function afterScenario(C,res,rng,decide){const e=ORDER.find(x=>x.id===res.id),rep={id:res.id,injuries:{},recover:{},rest:null};
  C.results=C.results||{};C.results[res.id]=res.goodWon?'good':res.draw?'draw':'evil';C.heroes=C.heroes||{};
  if(NOSTATE.has(res.id))return rep;
  const A=require('./armies');
  for(const m of res.models||[]){let P={};try{P=A.find(m.name).P}catch(x){}
    const h=C.heroes[m.name]||(C.heroes[m.name]={name:m.name,maxMight:P.M||0,maxWill:P.Wi||0,maxFate:P.Fa||0,maxWounds:P.W||1,might:P.M||0,will:P.Wi||0,fate:P.Fa||0,wounds:P.W||1,state:'alive'});
    if(h.state==='dead')continue;
    if(m.reserve)continue;   // no lleg\u00f3 a entrar: nada que anotar
    for(const [k,v] of [['might',m.might],['will',m.will],['fate',m.fate],['wounds',m.wounds]])if(v!=null)h[k]=Math.max(0,Math.min(v,h['max'+k[0].toUpperCase()+k.slice(1)]));
    h.survived=!!m.alive||!!m.exited;
    if(!h.survived){const r=injury(null,{might:h.might},res.goodWon,()=>1+Math.floor(rng()*6),decide?(k,c,o)=>decide(k,Object.assign({name:h.name},c),o):null);
      h.might=Math.max(0,h.might-r.spent);rep.injuries[h.name]=r;
      if(r.result==='dead'){h.state='dead';if(/^Frodo/i.test(h.name)){C.ended='evil';rep.ended='evil'}}
      else{h.wounds=Math.min(1,h.maxWounds);h.state=r.result==='wounded'?'wounded':'alive'}}}
  if(C.ended)return rep;
  const live=Object.values(C.heroes).filter(h=>h.state!=='dead'&&(res.models||[]).some(m=>m.name===h.name&&!m.reserve));
  const rest=e&&e.rest;
  if(rest){C17r(live,{rest:true},rng,decide);rep.rest=rest}
  else rep.recover=recover(live,{bravest:res.bravest||null,fool:res.fool||null},()=>rng(),decide);
  for(const h of live)h.state=h.state==='dead'?'dead':'alive';
  return rep}
function C17r(hs,opts,rng,decide){return recover(hs,opts,()=>rng(),decide)}
const miniFx=(C,id)=>fxFor(C,id);
module.exports={miniFx,ORDER,T,fxFor,has,partFor,fixDraw,install,byKey,injury,recover,afterScenario,deadNames};
