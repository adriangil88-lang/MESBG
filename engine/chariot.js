'use strict';
// Carros: Iron Hills Chariot [doc10-p32-34] y Khandish Chariot [02-p193]. Un carro es un modelo con m.warBeast={chariot:'ih'|'khandish',hits,str,crew,...}:
// reutiliza la infraestructura de Bestias de Guerra (no se Derriba, no Retrocede, tripulación en m.warBeast.crew con inHowdah) y añade giro de 45º, avance en línea recta
// en tramos, Defensa/En medio repartidos entre carro y tripulación y suma de Ataques/Lucha de la tripulación al Duelo.
const G=require('./geom');const WB=require('./warbeast');
const P45=Math.PI/4;
const isCh=m=>!!(m&&m.warBeast&&m.warBeast.chariot);
const crew=m=>(m.warBeast.crew||[]).filter(c=>c.alive);
const driver=m=>WB.driver(m);
// Tramo de cada avance en línea recta y ángulo de giro por tramo: IH 4"+4" con giro de 45º tras un avance completo de 4"; Khand 10" con giro de 45º tras cada 3" completas [doc10-p33][02-p193]
const LEG=m=>m.warBeast.chariot==='ih'?{len:4,last:k=>4}:{len:3,last:k=>Math.max(0,10-3*(k-1))};
// Opciones de movimiento: giro previo de hasta 45º; luego avance en línea recta; tras avanzar un tramo completo puede girar otros 45º [doc10-p33][02-p193]; o renunciar al avance para girar a cualquier dirección.
// angs = ángulo de cada tramo; los tramos intermedios miden exactamente LEG.len y el último hasta lo que quede del Mv.
function options(S,m){const o=[];const f=m.face==null?0:m.face,kmax=m.warBeast.chariot==='ih'?2:4,D=[-P45,0,P45];
  const rec=(angs)=>{o.push({kind:'trample',chariot:true,ang:angs[0],angs:angs.slice()});if(angs.length<kmax)for(const d of D)rec([...angs,angs[angs.length-1]+d])};
  for(const d of D)rec([f+d]);
  // Renunciar al avance para girar a cualquier dirección: las 16 direcciones de la brújula y de frente a cada enemigo en mesa
  const seen=[];const addP=a=>{a=((a%(2*Math.PI))+2*Math.PI)%(2*Math.PI);if(seen.some(x=>Math.abs(x-a)<1e-6||Math.abs(Math.abs(x-a)-2*Math.PI)<1e-6))return;seen.push(a);o.push({kind:'chariotPivot',ang:a})};
  for(let i=0;i<16;i++)addP(i*Math.PI/8);
  for(const n of S.models)if(n.alive&&n.side!==m.side&&n.pos&&n.pos.x>-50&&!n.inHowdah)addP(Math.atan2(n.pos.y-m.pos.y,n.pos.x-m.pos.x));
  return o}
// Ballesta de repetición [doc10-p33]: D6 disparos, campo de 45º a izquierda o derecha (SUPUESTO documentado: cono de 45º centrado a ±90º del frente)
const inArc=(S,m,n)=>{const ch=S.models.find(x=>x.id===m.chariotCrew);if(!ch)return true;const side=m.boltSide||1;
  const a=Math.atan2(n.pos.y-ch.pos.y,n.pos.x-ch.pos.x),c=(ch.face||0)+side*Math.PI/2;let d=Math.abs(((a-c+3*Math.PI)%(2*Math.PI))-Math.PI);return d<=Math.PI/8+1e-9};
function fireBolt(S,ch,H){const op=ch.warBeast.bolt;if(!op||!op.alive||op.inert||op.boltDone===S.turn)return;
  op.missile='Crossbow';op.chariotCrew=ch.id;op.boltDone=S.turn;
  let best=null;
  for(const sd of [1,-1]){op.boltSide=sd;op.boltMode=true;const n=(S.models.filter(x=>x.alive&&x.side!==op.side).filter(x=>inArc(S,op,x)).length);if(!best||n>best.n)best={sd,n}}
  if(H.isEngaged&&H.isEngaged(S,ch))ch.warBeast.boltBusy=S.turn;   // disparar Trabado: el artillero no suma Ataques ni Pelea ni hace Golpes en la Fase de Lucha siguiente [doc10-p32]
  op.boltSide=S.decide('boltSide',{model:ch,S},[best.sd,-best.sd]);op.boltMode=true;
  const n=S.rng.d6();S.emit({e:'boltShots',id:ch.id,dice:n,side:op.boltSide},'doc10-p33');
  try{for(let k=0;k<n;k++){const ts=H.shootTargets(S,op);if(!ts.length)break;const t=S.decide('shootTarget',{model:op,S},[null,...ts]);if(!t)break;H.shoot(S,op,t)}}
  finally{op.boltMode=false}}
module.exports={inArc,fireBolt,isCh,crew,driver,LEG,options,P45};
