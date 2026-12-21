'use strict';
// Apéndice del libro 16 «Defence of the North» (pp.99-110): cuatro escenarios de Narrative Play. Cada uno cita su página impresa [16-pNN].
// ASUNCIONES documentadas: las posiciones «como muestra el mapa» no están en el texto; el tablero es 48"x48" salvo indicación; sin límite de turnos en el libro: tope de seguridad y empate (asunción).
// Norte = borde y=H, sur = borde y=0, oeste = x=0, este = x=W.
const G=require('./geom');
module.exports=function install(SC,HOOK,H){
const{side,board}=H;
const PART={};
const evAlive=S=>S.models.filter(m=>m.side==='evil'&&!m.isMount&&!m.sepMount&&m.alive&&!m.exited).length;

// ---- A4. The High Pass [16-p108-109] ----
PART.highPass={good:['Beorn','Grimbeorn','12 Beornings: 8 with hand-and-a-half axe, 4 with great bow'],
  evil:['3 Orc Captains with shield','36 Orc Warriors: 12 with shield, 12 with spear, 6 with two-handed weapon, 6 with Orc bow']};
SC.highPass={name:'El Paso Alto',board:{w:48,h:48},turns:15,   // el libro: «la partida dura hasta que una fuerza cumple su objetivo»; tope de 15 turnos (asunci\u00f3n)
  evaluate(S,when){const out=S.models.filter(m=>m.side==='evil'&&!m.isMount&&!m.sepMount&&m.exited&&m.exitEdge==='E').length;
    if(out>=12)return{winner:'evil',why:out+' Malvados han escapado por el borde este (12 o m\u00e1s) [16-p109]'};
    if(out+evAlive(S)<12)return{winner:'good',why:'imposible que escapen 12 Malvados [16-p109]'};
    return when==='final'?{winner:'draw',why:'l\u00edmite de turnos sin objetivo cumplido (asunci\u00f3n)'}:null}};
HOOK.highPass={
  setup(S){S.start={good:side(S,'good').length,evil:side(S,'evil').length};S.fog=true},   // Thick Fog: no se ve (ni se dispara ni se carga) a m\u00e1s de 12"; a m\u00e1s de 6" hace falta un D6 de 4+ [16-p109]
  exitEdges(S,m){return m.side==='evil'?['E']:[]}};

return PART};

module.exports.deploy=function(DEPLOY,D){const{within,any,G:GG}=D;
  DEPLOY.highPass=(S,W,H)=>[{side:'evil',match:any,zone:(S2,m)=>({test:p=>GG.dist(p,{x:0,y:H/2})-m.r<=12+1e-6})},   // el Mal a \u226412" del centro del borde oeste
    {side:'good',match:m=>/^Beorn$/i.test(m.name||''),zone:(S2,m)=>({test:p=>GG.dist(p,{x:W/2,y:H-m.r})<=0.75})},   // Beorn tocando el centro del borde norte
    {side:'good',match:m=>/^Grimbeorn/i.test(m.name||''),zone:(S2,m)=>({test:p=>GG.dist(p,{x:W/2,y:m.r})<=0.75})},   // Grimbeorn tocando el centro del borde sur
    {side:'good',match:any,zone:(S2,m)=>({test:p=>GG.dist(p,{x:W,y:H/2})-m.r<=12+1e-6})}];   // los Beornings a \u226412" del centro del borde este
};
