'use strict';
// Objetos Ligeros [01-p110], artefacto (Escenario 7 [05-p18]), reliquia (Escenario 10 [05-p22]), Recuperación [05-p26], salida de tablero
const G=require('./geom');
const other=s=>s==='good'?'evil':'good';
function install(H){
  const bw=S=>(S.board&&S.board.w)||48,bh=S=>(S.board&&S.board.h)||48;
  const touch=(m,p)=>G.dist(m.pos,p)<=m.r+0.02;
  const posOf=o=>o.holder&&o.holder.alive?o.holder.pos:o.pos;
  // [01-p110] recoger: moviéndose a contacto de peana; la Caballería debe desmontar salvo Jinete Experto
  function canPick(S,m,o){return m.alive&&!(m.sr&&m.sr['River-daughter'])&&!o.holder&&!o.destroyed&&!m.carrying&&(o.ko?G.dist(m.pos,o.model.pos)<=m.r+o.model.r+0.02:touch(m,o.pos))&&(!m.cav||(m.sr&&m.sr['Expert Rider'])&&!o.heavy)&&!m.prone}
  function pickUp(S,m,o){if(o.ko&&o.model&&o.model.P)o.heavy=o.model.P.D>m.P.S/2;   // [01-p111] modelo: Ligero si su Defensa ≤ ½ Fuerza del portador; si no, Pesado
  o.holder=m;m.carrying=o;S.emit({e:'pickUp',id:m.id,obj:o.id},'01-p110')}
  // [01-p110] pasar: contacto de peana, ninguno trabado, una vez por Fase de Movimiento; ni voluntaria ni involuntariamente estando trabado
  function canPass(S,from,to,o){return o.holder===from&&!o.noDrop&&(o.ps||0)<1&&from.alive&&to.alive&&from.side===to.side&&!to.carrying&&G.dist(from.pos,to.pos)<=from.r+to.r+0.02&&!H.isEngaged(S,from)&&!H.isEngaged(S,to)&&(!to.cav||(to.sr&&to.sr['Expert Rider']))}
  function pass(S,from,to,o){o.holder=to;to.carrying=o;from.carrying=null;o.ps=(o.ps||0)+1;S.emit({e:'passObject',from:from.id,to:to.id},'01-p110')}
  function canDrop(S,m,o){return o.holder===m&&!o.noDrop&&!H.isEngaged(S,m)}
  function drop(S,m,o){let best={x:m.pos.x+m.r,y:m.pos.y};for(let i=0;i<16;i++){const an=i*Math.PI/8,p={x:m.pos.x+Math.cos(an)*(m.r+0.01),y:m.pos.y+Math.sin(an)*(m.r+0.01)};if(S.models.every(n=>!n.alive||n===m||G.dist(n.pos,p)>=n.r+0.01)){best=p;break}}   // [06-p43] en contacto de peana, sin solapar otra peana
    o.pos=best;o.holder=null;m.carrying=null;S.emit({e:'dropObject',id:m.id},'01-p110')}
  // [01-p110] el que mata en combate se queda con el objeto; si muere de otro modo, cae donde estaba
  function onDeath(S,victim,by,why){const o=victim.carrying;if(!o)return;victim.carrying=null;
    if(by&&by.alive&&why==='combate'&&G.dist(by.pos,victim.pos)<=by.r+victim.r+0.05&&!by.carrying&&(!by.cav||(by.sr&&by.sr['Expert Rider']))){o.holder=by;by.carrying=o;S.emit({e:'takeObject',id:by.id},'01-p110')}
    else{o.pos={x:victim.pos.x,y:victim.pos.y};o.holder=null}}   // cae donde estaba el muerto [06-p43]
  // opciones de movimiento extra del portador
  function extraOptions(S,m){const o=[];const ob=m.carrying;if(!ob)return o;
    if(canDrop(S,m,ob))o.push({kind:'dropObj'});
    for(const n of S.models)if(n!==m&&n.alive&&canPass(S,m,n,ob))o.push({kind:'passObj',to:n});
    return o}
  // tras la acción de movimiento de un modelo
  function afterAction(S,m){if(S.scenarioHooks&&S.scenarioHooks.afterAction)S.scenarioHooks.afterAction(S,m);
    if(!m.alive||m.transfixed||m.paralysed)return;   // [06-p2] Inmovilizado no interactúa con objetivos
    S.turnFlags=S.turnFlags||{};
    // Escenario 7 – excavar el artefacto [05-p18]: Infantería en contacto al final de su movimiento; 4+ sin Poder; un modelo por bando y turno
    const a=S.artefact;if(a&&a.marker&&!a.obj&&!m.cav&&touch(m,a.marker)){const key='dig'+m.side+S.turn;
      if(!S.turnFlags[key]&&S.decide('dig',{model:m,S},[false,true])){S.turnFlags[key]=true;const r=S.rng.d6();S.emit({e:'dig',id:m.id,dice:r,need:4},'05-p18');
        if(r>=4){a.obj={id:'artefact',pos:{x:a.marker.x,y:a.marker.y},holder:null}}}}
    for(const mi of S.mirrors||[])if(mi.side===m.side&&canPick(S,m,mi)&&S.decide('pickUp',{model:m,S},[false,true]))pickUp(S,m,mi);   // Espejo [02-p87]: cualquier modelo de la banda de Galadriel puede llevarlo
    if(a&&a.obj&&canPick(S,m,a.obj)&&S.decide('pickUp',{model:m,S},[true,false]))pickUp(S,m,a.obj)
    // Escenario 10 – buscar la reliquia [05-p22]: Infantería sin trabar, la primera vez cada turno (por bando)
    if(S.scenario==='heirloom'&&!S.relicObj&&!m.cav&&!H.isEngaged(S,m)){const key='srch'+m.side+S.turn;
      const ob=(S.objectives||[]).find(o=>!o.removed&&touch(m,o));
      if(ob&&!S.turnFlags[key]&&S.decide('search',{model:m,S},[false,true])){S.turnFlags[key]=true;
        const left=(S.objectives||[]).filter(o=>!o.removed).length;let found=left===1;   // el último es la reliquia sin tirar
        if(!found){const r=S.rng.d6();S.emit({e:'search',id:m.id,dice:r},'05-p22');found=r===6}
        if(found){ob.removed=true;S.relicObj={id:'relic',pos:{x:ob.x,y:ob.y},holder:m,noDrop:true};m.carrying=S.relicObj;S.relic={holder:m,pos:S.relicObj.pos};S.emit({e:'relicFound',id:m.id},'05-p22')}
        else{ob.removed=true;S.emit({e:'objectiveRemoved'},'05-p22')}}}
    // Recuperación: reliquia propia no se puede recoger hasta que el rival la haya cogido [05-p26]
    if(S.scenario==='retrieval'&&!m.carrying&&!m.cav){for(const side of ['good','evil']){const r=(S.relics||{})[side];if(!r||r.holder&&r.holder.alive)continue;
      if(side===m.side&&!r.takenByEnemy)continue;if(touch(m,r.pos)&&S.decide('pickUp',{model:m,S},[true,false])){r.holder=m;m.carrying=r;if(side!==m.side)r.takenByEnemy=true}}}}
  // Reliquia de poder: al inicio de cada turno, antes de la Prioridad, D6; 1 = Paralizado como Transfix; sin Poder [05-p22]
  function turnStart(S){if(S.scenario==='heirloom'&&S.relicObj&&S.relicObj.holder&&S.relicObj.holder.alive){const h=S.relicObj.holder,r=S.rng.d6();S.emit({e:'relicPower',id:h.id,dice:r},'05-p22');if(r===1){h.transfixed=true;h.transfixHalf=false}}}
  // Salida del tablero con objeto [05-p18/p26]: debe moverse hasta quedar completamente fuera por un borde permitido
  function exitEdges(S,m){const W=bw(S),Hh=bh(S),side=m.side,o=[];if(S.scenarioHooks&&S.scenarioHooks.exitEdges){const e=S.scenarioHooks.exitEdges(S,m);if(e)return e}
    if(S.scenario==='seize'&&m.carrying===(S.artefact&&S.artefact.obj))o.push(side==='good'?'N':'S');   // el borde del rival (bueno abajo y=0, malo arriba)
    if(S.scenario==='retrieval'&&S.relics&&m.carrying===S.relics[other(side)]){const M=require('./matched');for(const e of ['N','S','E','W']){const p=e==='N'?{x:W/2,y:Hh}:e==='S'?{x:W/2,y:0}:e==='E'?{x:W,y:Hh/2}:{x:0,y:Hh/2};if(M.zoneOfPublic&&M.zoneOfPublic(S,p)===side)o.push(e)}}
    return o}
  function exitOptions(S,m){const res=[];if(H.isEngaged(S,m))return res;
    if(S.scenario==='reconnoitre'){const Hh=bh(S),rem=m.moveAllow-m.moved,e=m.side==='good'?'N':'S',d=e==='N'?Hh-m.pos.y:m.pos.y;if(d-m.r<=rem+1e-9)res.push({kind:'exitBoard',edge:e});return res}   // [05-p16] cualquier modelo puede escapar por el borde rival
    if(!m.carrying&&!(S.scenarioHooks&&S.scenarioHooks.exitEdges&&(S.scenarioHooks.exitEdges(S,m)||[]).length))return res;const W=bw(S),Hh=bh(S),rem=m.moveAllow-m.moved;
    for(const e of exitEdges(S,m)){const d=e==='N'?Hh-m.pos.y:e==='S'?m.pos.y:e==='E'?W-m.pos.x:m.pos.x;if(d-m.r<=rem+1e-9&&(!(S.scenarioHooks&&S.scenarioHooks.exitOk)||S.scenarioHooks.exitOk(S,m,e)))res.push({kind:'exitBoard',edge:e})}   // exitOk: el escenario limita por dónde del borde se puede salir (p. ej. solo por las puertas)
    return res}
  function applyExit(S,m,a){if(S.scenarioHooks&&S.scenarioHooks.exit&&S.scenarioHooks.exit(S,m,a))return;if(S.scenario==='reconnoitre'){m.alive=false;m.exited=true;S.escaped=S.escaped||{good:0,evil:0};S.escaped[m.side]++;S.emit({e:'escape',id:m.id},'05-p16');return}const ob=m.carrying;if(!ob){m.alive=false;m.exited=true;m.exitEdge=a.edge;if(S.scenarioHooks&&S.scenarioHooks.onExit)S.scenarioHooks.onExit(S,m);S.emit({e:'exitBoard',id:m.id,edge:a.edge},'02-escenario');return}m.alive=false;m.exited=true;m.carrying=null;ob.holder=null;ob.escaped=m.side;
    if(S.scenario==='seize')S.artefact.escapedBy=m.side;if(S.scenario==='retrieval')ob.escaped=m.side;S.emit({e:'exitBoard',id:m.id,edge:a.edge},'05-p18')}
  return{canPick,pickUp,canPass,pass,canDrop,drop,onDeath,extraOptions,afterAction,turnStart,exitOptions,applyExit,posOf}}
module.exports={install};
