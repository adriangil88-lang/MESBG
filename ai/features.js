'use strict';
// Características de cada decisión opcional. La IA NO tiene reglas fijas: solo puntúa opciones con pesos aprendidos por autojuego.
const E=require('../engine/game');const T=require('../engine/tables');const G=require('../engine/geom');
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const pW=(S_,D)=>{const t=T.woundTarget(Math.max(1,Math.min(10,S_)),Math.max(1,Math.min(10,D)));if(t===null)return 0;const p=t.split('/').map(Number);return p.reduce((a,x)=>a*(7-x)/6,1)};
const near=(S,m)=>{let b=null,bd=1e9;for(const n of E.enemies(S,m)){const d=dist(m.pos,n.pos);if(d<bd){bd=d;b=n}}return{n:b,d:bd}};
const cnt=(S,pos,side,rad)=>S.models.reduce((a,x)=>a+(x.alive&&x.side===side&&dist(pos,x.pos)<=rad?1:0),0);
const centroid=(S,side)=>{const l=S.models.filter(x=>x.alive&&x.side===side);if(!l.length)return{x:0,y:0};return{x:l.reduce((a,x)=>a+x.pos.x,0)/l.length,y:l.reduce((a,x)=>a+x.pos.y,0)/l.length}};
const ACT=['move','march','resolve','shoot','accuracy','combat','strike','defence','strength','challenge'];
const KIND=['stay','move','charge','standUp','lieDown','crawl'];
const MK=['duelo','herir','impactar','destino','enmedio','valor'];
function fMove(S,m,o){const dest=o.dest||m.pos,en=near(S,m),f=[];
  for(const k of KIND)f.push(o.kind===k?1:0);
  let d1=1e9;for(const n of E.enemies(S,m))d1=Math.min(d1,dist(dest,n.pos));if(d1===1e9)d1=0;
  const en0=en.d===1e9?0:en.d;
  const own=m.side,foe=own==='good'?'evil':'good';
  const cf=centroid(S,own),ce=centroid(S,foe);
  f.push((en0-d1)/6,d1/12,cnt(S,dest,foe,6)/8,cnt(S,dest,foe,3)/6,cnt(S,dest,own,3)/6,cnt(S,dest,own,6)/8,dist(dest,cf)/12,dist(dest,ce)/24,
    (cnt(S,dest,own,3)-cnt(S,dest,foe,3))/6,m.hero?1:0,(m.hero?1:0)*(d1<3?1:0),Math.min(1,m.wounds/5),
    Math.abs(dest.x)/24,Math.abs(dest.y)/24,(o.kind==='move'?1:0)*(m.missile?1:0)*(d1<18?1:0));
  if(o.kind==='charge'){const t=o.target;f.push(pW(m.P.S,t.P.D),t.hero?1:0,t.wounds/4,pW(t.P.S,m.P.D),cnt(S,t.pos,foe,3)/6,cnt(S,t.pos,own,3)/6,Math.min(1,m.P.A/3))}
  else f.push(0,0,0,0,0,0,0);
  f.push(1);
  // --- Objetivos, retirada, amenaza y posicionamiento (añadidos al final: los pesos antiguos siguen valiendo) ---
  {const objs=S.objectives||[];let od=0,oi=0,ownN=0,foeN=0,on3=0,owned=0,contested=0,has=0;
   if(objs.length){has=1;let bo=null,bd=1e9;for(const ob of objs){const dd=dist(dest,ob);if(dd<bd){bd=dd;bo=ob}}
     od=bd/24;oi=(dist(m.pos,bo)-bd)/6;ownN=cnt(S,bo,own,6)/6;foeN=cnt(S,bo,foe,6)/6;on3=bd<=3?1:0;owned=bo.owner===own?1:0;contested=(cnt(S,bo,own,6)>0&&cnt(S,bo,foe,6)>0)?1:0}
   const retreat=(dist(dest,cf)-dist(m.pos,cf))/6;   // <0 = se acerca a los suyos (retirada)
   f.push(has,od,oi,ownN,foeN,on3,owned,contested,retreat,cnt(S,dest,foe,12)/10,cnt(S,dest,own,12)/10,(m.wounds<=1?1:0)*(d1<6?1:0),has*oi*(m.hero?1:0))}
  // --- Sacrificio, cebo y forzar al rival (unidad prescindible = poco valor; su avance atrae/frena al enemigo) ---
  {const val=(m.hero?1:0)+m.wounds/4+m.might/3+m.P.A/6+(m.P.F>=5?0.3:0),exp=1-Math.min(1,val/2);
   const foeH=E.alive(S,foe).filter(x=>x.hero),ownH=E.alive(S,own).filter(x=>x.hero&&x!==m);
   const hNear=foeH.filter(x=>dist(dest,x.pos)<=12).length,hNow=foeH.filter(x=>dist(m.pos,x.pos)<=12).length;
   const screen=ownH.filter(x=>dist(dest,x.pos)<=6).length,lane=ownH.filter(x=>dist(dest,x.pos)<dist(m.pos,x.pos)&&dist(x.pos,ce)>dist(dest,ce)).length;
   const draw=(cnt(S,dest,foe,12)-cnt(S,m.pos,foe,12))/10;
   if(process.env.NOSAC)f.push(0,0,0,0,0,0,0,0,0);else f.push(exp,exp*(d1<6?1:0),exp*hNear/3,exp*(hNear-hNow)/3,exp*screen/3,exp*lane/3,exp*draw,exp*(cnt(S,dest,own,3)>=2?1:0),exp*(m.wounds<=1&&d1<3?1:0))}
  {const hz=S.scenarioHooks&&S.scenarioHooks.hazard;f.push(hz&&o.dest&&o.kind!=='stay'&&hz(S,m,o.dest)?1:0)}   // terreno mortal en el destino (p. ej. caer de una pasarela): el autoaprendizaje lo evita
  return f}
function fShoot(S,m,t){if(!t)return[1,0,0,0,0,0,0,0,0];const own=m.side;
  return[0,1,pW(E.TR?(require('../engine/tables').MISSILE[m.missile]||{str:2}).str:2,t.P.D),dist(m.pos,t.pos)/24,t.hero?1:0,t.wounds/4,E.isEngaged(S,t)?1:0,
    cnt(S,t.pos,own,1.5)/4,E.modelsInWay(S,m,t).length/3]}
function fStrike(S,m,t){return[1,pW(m.P.S,t.P.D),t.wounds/4,t.hero?1:0,t.might/3,t.fate/3,t.prone?1:0,t.P.A/3]}
function fFight(S,f){const side=S.priority,mine=f.filter(x=>x.side===side),th=f.filter(x=>x.side!==side);
  const att=a=>a.reduce((s,x)=>s+x.P.A,0);
  return[mine.length/4,th.length/4,att(mine)/6,att(th)/6,f.some(x=>x.hero&&x.side===side)?1:0,f.some(x=>x.hero&&x.side!==side)?1:0,f.some(x=>x.prone)?1:0,1]}
// ¿puede cargar? Memoria por estado del tablero: en melés densas se pregunta por cada modelo pendiente tras cada elección (coste cuadrático)
function canChargeCached(S,o){let sg=S.turn+'|'+S.phase+'|'+o.id+'|';for(const n of S.models)sg+=(n.alive?1:0)+(n.prone?1:0)+(n.noCharge?1:0)+(n.charged?1:0)+(n.fled?1:0)+','+(n.pos?n.pos.x.toFixed(4)+','+n.pos.y.toFixed(4):'')+','+(n.moved||0).toFixed(3)+';';
  const M=S.__lcMemo||(S.__lcMemo=new Map());if(M.size>4000)M.clear();let v=M.get(sg);if(v===undefined){v=E.legalCharges(S,o,true).length>0;M.set(sg,v)}return v}
function featurize(kind,S,ctx,o,idx,n){
  switch(kind){
    case 'selectMovingModel':{if(!o)return[1,0,0,0,0,0,0,(ctx.left||0)/10,1/Math.max(1,ctx.left||1)];const en=near(S,o);return[0,1,en.d/12,o.hero?1:0,o.missile?1:0,canChargeCached(S,o)?1:0,o.P.Mv/8,0,0]}
    case 'moveAction':return fMove(S,ctx.model,o);
    case 'shootTarget':return fShoot(S,ctx.model,o);
    case 'strikeTarget':return fStrike(S,ctx.model,o);
    case 'fightOrder':return fFight(S,o);
    case 'useMight':{const m=ctx.model;const v=o>0?1:0;const f=[1,v,v*o/3,v*m.might/3,v*(m.hero?1:0)];for(const k of MK)f.push(v&&ctx.kind===k?1:0);f.push(v*ctx.deficit/3);return f}
    case 'useMountFate':{const m=ctx.model,u=m.mount||{},v=o?1:0;return[1,v,v*(u.fate||0)/3,v*(u.wounds||0)/4,v*(u.might||0)/3]}
    case 'useFate':{const m=ctx.model,v=o?1:0;return[1,v,v*m.fate/3,v*m.wounds/4,v*m.might/3]}
    case 'courageBoost':{if(!o)return[1,0,0,0,0];const m=ctx.model;return[0,1,o.will/3,o.might/3,m.might/3]}
    case 'mightDuel':{if(!o)return[1,0,0,0];return[0,1,o.k/3,o.h.might/3]}
    case 'heroicDeclare':{if(!o)return[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];const h=o.hero,f=[0,1];for(const a of ACT)f.push(o.act===a?1:0);
      f.push(o.call?1:0,h.might/3,E.alive(S,h.side).filter(x=>G.dist(h.pos,x.pos)<=6).length/8,E.isEngaged(S,h)?1:0);return f}
    case 'acceptChallenge':{const v=o?1:0,a=ctx.challenger,b=ctx.foe;return[1,v,v*(b.wounds-a.wounds)/4,v*(b.P.F-a.P.F)/4,v*(b.P.S-a.P.S)/4,v*(b.might-a.might)/3]}
    case 'backAwayDir':{const m=ctx.model;let d=1e9;for(const n of E.enemies(S,m))d=Math.min(d,dist(o,n.pos));return[1,d===1e9?0:d/6,cnt(S,o,m.side,3)/5]}
    case 'makeWay':{return o?[0,1,o.model.hero?1:0]:[1,0,0]}
    case 'masterOfReserves':{const r=ctx.roll,v=o;return[1,v>0?1:0,v<0?1:0,r*v/6,(r+v>=4?1:0),(r<4&&r+v>=4?1:0)]}
    case 'breakWallsCharge':return[1,o/6];
    case 'waypointPlace':{const c=(S.board&&S.board.w||48)/2;const own=E.alive(S,ctx.side).filter(x=>x.kw&&x.kw.includes('Rohan'));let k=0;for(const x of own)if(dist(o,x.pos)<=8)k++;
      const terr=(S.terrain||[]).filter(f=>f.type==='difficult'&&Math.hypot(o.x-f.c.x,o.y-f.c.y)<f.r+6).length;return[1,dist(o,{x:c,y:c})/24,k/8,terr/3,(ctx.placed||[]).length?dist(o,ctx.placed[0])/24:0]}
    case 'stoicDuel':return o?[0,1,(7-o.v)/6]:[1,0,0];
    default:{const v=(o===null||o===false||o===0||o===undefined)?0:1;
      const act=ctx.model||ctx.hero||ctx.brand||ctx.gothmog||ctx.oin||ctx.h||ctx.owner||ctx.charge||ctx.engine||null;const side=act&&act.side||ctx.side||S.priority;
      const mine=E.alive(S,side).length,theirs=E.alive(S,side==='good'?'evil':'good').length;
      return[1,idx/Math.max(1,n-1),v*mine/Math.max(1,mine+theirs),v*Math.min(12,S.turn||0)/12,v*(act&&act.might?act.might:0)/3,v*(act&&act.wounds?act.wounds:0)/4,v*(act&&act.pos?cnt(S,act.pos,side==='good'?'evil':'good',6):0)/6,v]}}}
module.exports={featurize,pW,near,dist};
