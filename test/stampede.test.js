'use strict';
// [01-p82] Estampida y choque de Bestias
const E=require('../engine/game'),W=require('../engine/warbeast');
let fails=0;const ok=(c,m)=>{if(!c){console.log('FALLO',m);fails++}};
function mk(seed){
  const S=E.createGame({seed,models:[],decider:(k,c,o)=>o[0]});
  const beast=E.mkModel('b','evil','Mumak',{Mv:6,F:6,S:9,D:7,A:3,W:6,C:6,Mi:0,Wi:0,Fa:0},20,20);
  const cmd=E.mkModel('c','evil','Comandante',{Mv:6,F:4,S:4,D:5,A:2,W:2,C:5,Mi:0,Wi:0,Fa:0},20,20);
  beast.warBeast={hits:3,crew:[cmd]};cmd.inHowdah=true;cmd.beastId='b';
  S.models.push(beast,cmd);return {S,beast,cmd};
}
{const {S,beast,cmd}=mk(1);
 ok(W.driver(beast)===cmd,'conductor = Comandante');
 cmd.alive=false;
 ok(W.driver(beast)===beast,'sin tripulación la Bestia es su propio conductor');
}
{ // el borde de la mesa detiene el pisotón
 const {S,beast}=mk(2);beast.pos={x:1,y:20};beast.moveAllow=6;beast.moved=0;
 const used=W.trample(S,beast,Math.PI,{rollToWound:()=>false,hurt(){},inflictWound(){},TR:{},clamp:(S2,m,d)=>({x:Math.max(m.r,d.x),y:d.y}),segSegHit:()=>null});
 ok(beast.pos.x>=beast.r-1e-6,'no sale de la mesa en su turno');
}
{ // estampida: la mueve el rival y, si sale de la mesa, Bestia y tripulación son baja
 const events=[];
 const S=E.createGame({seed:3,models:[],decider:(k,c,o)=>{if(k==='moveAction'){ok(c.controller==='good','mueve el rival');return o.find(a=>a.kind==='trample'&&Math.abs(Math.cos(a.ang)-1)<1e-6)||o[0]}return o[0]}});
 const beast=E.mkModel('b','evil','Mumak',{Mv:6,F:6,S:9,D:7,A:3,W:6,C:6,Mi:0,Wi:0,Fa:0},21,0);
 const cmd=E.mkModel('c','evil','Comandante',{Mv:6,F:4,S:4,D:5,A:2,W:2,C:5,Mi:0,Wi:0,Fa:0},21,0);
 beast.warBeast={hits:3,crew:[cmd]};cmd.inHowdah=true;cmd.beastId='b';S.models.push(beast,cmd);
 beast.moveAllow=6;beast.moved=0;beast.stampedeNext=true;S.turn=1;
 E.stampedePhaseT(S,'evil');
 ok(!beast.stampedeNow,'revierte al dueño');
 ok(!beast.alive&&!cmd.alive,'sale de la mesa: Bestia y tripulación son baja');
}
{ // choque con una puerta de Defensa 10: 3 impactos de F9 a cada lado
 const F=require('../engine/fortress');const ev=[];
 const S=E.createGame({seed:5,models:[],decider:(k,c,o)=>o[0]});
 F.addGate(S,{a:{x:5,y:-5},b:{x:5,y:5},D:10,W:3,owner:'good'});
 const beast=E.mkModel('b','evil','Mumak',{Mv:8,F:6,S:9,D:7,A:3,W:12,C:6,Mi:0,Wi:0,Fa:0},0,0);
 beast.warBeast={hits:3,crew:[]};S.models.push(beast);beast.moveAllow=8;beast.moved=0;
 const w0=beast.wounds;let g=0;S.emit0=S.emit;S.emit=(e,r)=>{if(e.e==='beastClash'&&e.gate)g++;return S.emit0(e,r)};
 const T=require('../engine/terrain');
 W.trample(S,beast,0,{rollToWound:()=>true,hurt(){},inflictWound:(S2,m,why)=>{m.wounds--},TR:T,clamp:(S2,m,d)=>d,segSegHit:(p,q,A,B)=>T.segIntersect(p,q,A,B),gateWound:(S2,f,by)=>F.wound(S2,f,'t',by)});
 ok(g===1,'choque con puerta registrado');ok(beast.wounds===w0-3,'la Bestia recibe 3 impactos');
 ok(beast.pos.x<5,'se detiene ante la puerta');
}
console.log(fails?'FALLOS '+fails:'OK stampede');process.exit(fails?1:0);
