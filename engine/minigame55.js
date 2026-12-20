'use strict';
// Minijuego «¡Eso solo cuenta como uno!» (Legolas sobre el Mûmak) [14-p54-56]. Reglas propias, NO usa el motor de batalla.
// TEXTO: Legolas 6 AP, Disparo 3+, Combate 2, 3 Heridas, Arco élfico 3+ / Dagas 4+, Agilidad Élfica (1 AP, 2+ ignora la herida). Haradrim con arco 1 AP, 4+, C1, 1 H, arco 5+ (repite 1 al disparar), daga 6+.
// Haradrim con lanza 1 AP, C1, 1 H, lanza 5+ (repite 1 al luchar). Jefe 3 AP, C2, 2 H, lanza 5+, repite todas las tiradas de herir al luchar. 1 AP = mover 1" o subir/bajar un nivel; disparar o luchar 1 AP (un dado de Disparo / C dados).
// Disparar a un nivel superior: la herida se ignora con 4+. Luchar: enemigo a 1" y en el mismo nivel. Turnos de 4; Legolas gana si mata a todos los Haradrim y llega al frente (X) antes del final del turno 4; el Mal gana si lo abate o no lo logra.
// ASUNCIONES (el libro no da medidas; el diagrama es un dibujo): Howdah = elipse de semiejes 3" (x) y 4,5" (y) centrada en B=(0,4); A=(0,0) (inicio de Legolas), X=(0,8) (frente); 3 niveles por anillos (ρ≤0,3 nivel 3, ρ≤0,6 nivel 2, resto nivel 1);
// peanas de 1": «a 1"» = hueco entre peanas ≤1"; todos se ven entre sí; un modelo activado gasta ≥1 AP y puede parar; «llegar a X» = a ≤1" de X en el nivel 1; «repite todas» = repite las tiradas de herir fallidas; el Mal despliega por defecto 6 arqueros en el nivel 2 y 6 lanceros en el nivel 1.
const AX=3,AY=4.5,B={x:0,y:4},A={x:0,y:0},X={x:0,y:8},BASE=1,TURNS=4;
const rho=p=>Math.hypot(p.x/AX,(p.y-B.y)/AY);
const bandOf=lv=>lv===3?[0,0.3]:lv===2?[0.3,0.6]:[0.6,1];
const inLevel=(p,lv)=>{const r=rho(p),[lo,hi]=bandOf(lv);return r<=hi+1e-9&&(lv===3||r>lo-1e-9)};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const PROF={legolas:{ap:6,shoot:3,C:2,W:3,bow:3,melee:4},bow:{ap:1,shoot:4,C:1,W:1,bow:5,melee:6},spear:{ap:1,shoot:null,C:1,W:1,bow:null,melee:5},chief:{ap:3,shoot:null,C:2,W:2,bow:null,melee:5}};
function mk(id,type,side,x,y,lvl){const P=PROF[type];return{id,type,side,x,y,lvl,ap:0,W:P.W,alive:true}}
function create(rng,opts){opts=opts||{};const S={rng,d6:()=>rng.d6(),turn:0,winner:null,log:[],models:[],legolasAP:opts.legolasAP||0};
  S.models.push(mk('L','legolas','good',A.x,A.y,1),mk('C','chief','evil',B.x,B.y,3));
  const bows=[0,1,2,3,4,5].map(i=>{const a=Math.PI/2+ (i+0.5)*Math.PI/3;return[B.x+0.45*AX*Math.cos(a),B.y+0.45*AY*Math.sin(a)]});
  const spears=[0,1,2,3,4,5].map(i=>{const a=Math.PI/2+Math.PI/6+i*Math.PI/3;return[B.x+0.8*AX*Math.cos(a),B.y+0.8*AY*Math.sin(a)]});
  bows.forEach((p,i)=>S.models.push(mk('b'+i,'bow','evil',p[0],p[1],2)));spears.forEach((p,i)=>S.models.push(mk('s'+i,'spear','evil',p[0],p[1],1)));
  S.decide=defaultDecide(S);return S}
// política por defecto (pruebas y partidas aleatorias): pelea > dispara > se acerca (Legolas, al frente X cuando no quedan enemigos)
function defaultDecide(S){return(k,o,m,canStop)=>{if(k==='agility')return true;if(k==='activate')return o[S.rng.d6()%o.length];
  if(k==='action'){const f=o.filter(a=>a.k==='fight'),sh=o.filter(a=>a.k==='shoot');if(f.length)return f[S.rng.d6()%f.length];if(sh.length)return sh[S.rng.d6()%sh.length];
    const foes=live(S).filter(x=>x.side!==m.side);const goal=foes.length?foes.reduce((b,x)=>dist(m,x)<dist(m,b)?x:b):X;const mv=o.filter(a=>a.k==='move'||(a.k==='level'&&foes.length&&a.lvl===goal.lvl));
    if(!mv.length)return o[0];return mv.reduce((b,a)=>dist(a.to,goal)<dist(b.to,goal)?a:b)}return o[0]}}
const live=S=>S.models.filter(m=>m.alive);
const free=(S,p,self)=>live(S).every(o=>o===self||dist(o,p)>=BASE-1e-9);
const nearestFree=(S,m,lv)=>{let best=null,bd=1e9;for(let x=-AX;x<=AX;x+=0.25)for(let y=B.y-AY;y<=B.y+AY;y+=0.25){const p={x,y};if(!inLevel(p,lv)||!free(S,p,m))continue;const d=dist(p,m);if(d<bd-1e-9){bd=d;best=p}}return best};
const gap=(a,b)=>dist(a,b)-BASE;
function actions(S,m){const o=[];if(!m.alive||m.ap<1)return o;
  for(let k=0;k<8;k++){const a=k*Math.PI/4,p={x:m.x+Math.cos(a),y:m.y+Math.sin(a)};if(inLevel(p,m.lvl)&&free(S,p,m))o.push({k:'move',to:p})}
  for(const d of [1,-1]){const lv=m.lvl+d;if(lv<1||lv>3)continue;const p=nearestFree(S,m,lv);if(p)o.push({k:'level',lvl:lv,to:p})}
  const foes=live(S).filter(f=>f.side!==m.side);
  if(PROF[m.type].shoot)for(const f of foes)o.push({k:'shoot',t:f});
  for(const f of foes)if(f.lvl===m.lvl&&gap(m,f)<=1+1e-9)o.push({k:'fight',t:f});
  return o}
function suffer(S,t,by){ // una herida sobre t
  if(t.type==='legolas'&&t.ap>=1&&S.decide('agility',[true,false])){t.ap--;const r=S.d6();S.log.push({e:'agility',r});if(r>=2)return}
  t.W--;S.log.push({e:'wound',id:t.id});if(t.W<=0){t.alive=false;S.log.push({e:'slain',id:t.id})}}
function woundRoll(S,m,need,rr){let r=S.d6();if(r<need&&rr==='1'&&r===1)r=S.d6();else if(r<need&&rr==='all')r=S.d6();return r>=need}
function apply(S,m,a){m.ap--;
  if(a.k==='move'){m.x=a.to.x;m.y=a.to.y}
  else if(a.k==='level'){m.lvl=a.lvl;m.x=a.to.x;m.y=a.to.y}
  else if(a.k==='shoot'){const P=PROF[m.type],r=S.d6();S.log.push({e:'shoot',by:m.id,t:a.t.id,r});if(r>=P.shoot){const rr=m.type==='bow'?'1':null;if(woundRoll(S,m,P.bow,rr)){if(a.t.lvl>m.lvl){const ig=S.d6();S.log.push({e:'highGround',ig});if(ig>=4)return}suffer(S,a.t,m)}}}
  else if(a.k==='fight'){const P=PROF[m.type];const rr=m.type==='spear'?'1':m.type==='chief'?'all':null;for(let i=0;i<P.C&&a.t.alive;i++)if(woundRoll(S,m,P.melee,rr))suffer(S,a.t,m)}
  if(!S.models[0].alive)S.winner='evil';else if(!live(S).some(x=>x.side==='evil')&&S.models[0].lvl===1&&dist(S.models[0],X)<=1+1e-9)S.winner='good'}
// un turno: se reparten los AP; alterna empezando por el Bien; cada activación gasta ≥1 AP
function playTurn(S){if(S.winner)return S.winner;S.turn++;for(const m of live(S))m.ap=(m.type==='legolas'&&S.legolasAP)?S.legolasAP:PROF[m.type].ap;   // campaña [14-p72]: 7 PA en lugar de 6
  let side='good';
  while(!S.winner){const can=s=>live(S).filter(m=>m.side===s&&m.ap>=1&&actions(S,m).length);if(!can('good').length&&!can('evil').length)break;
    if(!can(side).length){side=side==='good'?'evil':'good'}
    const m=S.decide('activate',can(side));let spent=0;
    while(!S.winner&&m.alive&&m.ap>=1){const acts=actions(S,m);if(!acts.length)break;const a=S.decide('action',acts,m,spent>=1);if(!a)break;apply(S,m,a);spent++}
    if(spent===0&&m.alive&&m.ap>=1&&actions(S,m).length){const a=actions(S,m)[0];apply(S,m,a)}      // debe gastar al menos 1 AP
    side=side==='good'?'evil':'good'}
  if(!S.winner&&S.turn>=TURNS)S.winner='evil';return S.winner}
function play(S,maxTurns){while(!S.winner&&S.turn<(maxTurns||TURNS))playTurn(S);return S.winner}
module.exports={create,actions,apply,playTurn,play,suffer,inLevel,rho,dist,gap,PROF,A,B,X,TURNS};
