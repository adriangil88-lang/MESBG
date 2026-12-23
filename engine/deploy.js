'use strict';
// Despliegues de escenarios del libro [02-p218..p243]. Norte = y alto, sur = y=0, oeste = x=0.
// Cada regla: {side, match(m), zone:{test(p,r)} , prone?}. Se aplican en orden (orden de despliegue del libro).
// autoDeploy coloca de forma legal (sin solapes) y determinista; el jugador humano podrá recolocar con un popup (decisión 'deployPoint').
const G=require('./geom');
const E={N:(W,H,d)=>({test:p=>p.y>=H-d}),S:(W,H,d)=>({test:p=>p.y<=d}),W:(W,H,d)=>({test:p=>p.x<=d}),E:(W,H,d)=>({test:p=>p.x>=W-d})};
const within=(c,r)=>({test:p=>G.dist(p,c)<=r});
const band=(lo,hi,axisFrom)=>({test:(p)=>{const d=axisFrom==='S'?p.y:axisFrom==='N'?null:null;return d!==null&&d>=lo&&d<=hi}});
const inBoard=(W,H,p,r)=>p.x>=r&&p.y>=r&&p.x<=W-r&&p.y<=H-r;
function place(S,m,zone,W,H,step){   // primer punto libre de la zona, recorriendo en espiral desde su centro de masa aproximado
  const pts=[];for(let x=step/2;x<W;x+=step)for(let y=step/2;y<H;y+=step){const p={x,y};if(zone.test(p,m.r)&&inBoard(W,H,p,m.r))pts.push(p)}
  if(!pts.length)return false;
  const cx=pts.reduce((a,p)=>a+p.x,0)/pts.length,cy=pts.reduce((a,p)=>a+p.y,0)/pts.length;pts.sort((a,b)=>G.dist(a,{x:cx,y:cy})-G.dist(b,{x:cx,y:cy}));
  for(const p of pts){if(S.models.every(o=>o===m||!o.alive||o.deployed!==true||G.dist(o.pos,p)>=o.r+m.r+0.01)){m.pos={x:p.x,y:p.y};m.deployed=true;return true}}
  return false}
function nudgeFree(S,m){const o=S.models.filter(n=>n!==m&&n.alive);if(o.every(n=>G.dist(n.pos,m.pos)>=n.r+m.r))return;for(let k=1;k<60;k++){const p={x:m.pos.x+((k%2)?1:-1)*Math.ceil(k/2)*m.r*2,y:m.pos.y};if(o.every(n=>G.dist(n.pos,p)>=n.r+m.r)){m.pos=p;return}}}
function autoDeploy(S,rules){const W=(S.board&&S.board.w)||48,H=(S.board&&S.board.h)||48;const missing=[];
  for(const r of rules){const ms=S.models.filter(m=>m.side===r.side&&!m.deployed&&!m.reserve&&!m.traitorPending&&r.match(m));
    for(const m of ms.sort((a,b)=>(b.hero?1:0)-(a.hero?1:0))){const z=typeof r.zone==='function'?r.zone(S,m,W,H):r.zone;
      if(!place(S,m,z,W,H,Math.max(0.5,m.r))){missing.push(m.id)}else{if(r.snap)r.snap(S,m,W,H);if(r.prone)m.prone=true;if(r.onWall)m.onWall=true}}}
  // Gríma, A Traitor Within [02-p172]: se coloca como miembro de la banda enemiga elegida, justo tras desplegarla
  for(const g of S.models.filter(x=>x.traitorPending&&x.alive)){const foes=S.models.filter(x=>x.alive&&x.side!==g.side&&x.deployed!==false&&x.pos&&!x.inert);
    const wbs=[...new Set(foes.map(x=>x.warband))];if(!foes.length){missing.push(g.id);continue}
    const wb=wbs.length>1?S.decide('traitorWarband',{model:g,S},wbs):wbs[0];const anchor=foes.find(x=>x.warband===wb&&x.hero)||foes.find(x=>x.warband===wb)||foes[0];
    require("./game").attachTraitorT(S,g,anchor);nudgeFree(S,g);g.deployed=true;g.traitorPending=false}
  return missing}
const nm=re=>m=>re.test(m.name),any=()=>true,force=f=>m=>m.force===f;
const DEPLOY={
  lastAlliance:(S,W,H)=>[{side:'evil',match:m=>!/Sauron/i.test(m.name),zone:E.N(W,H,12)},{side:'good',match:any,zone:E.S(W,H,12)}],
  arnor:(S,W,H)=>[{side:'good',match:any,zone:within({x:W/2,y:H/2},6)},{side:'evil',match:any,zone:{test:p=>p.x<=6||p.y<=6||p.x>=W-6||p.y>=H-6}}],
  druadan:(S,W,H)=>[{side:'evil',match:any,zone:{test:p=>p.y>=12&&p.y<=24}},{side:'good',match:any,zone:E.N(W,H,12)}],
  blackShips:(S,W,H)=>{S.ships=[1,2,3].map(i=>({id:i,cx:W-6,cy:H*i/4,len:12,wid:4,escaped:null,crew:[]}));
    const corsairs=S.models.filter(m=>m.side==='evil'),per=Math.ceil(corsairs.length/3);
    S.ships.forEach((sh,i)=>{corsairs.slice(i*per,(i+1)*per).forEach((m,k)=>{m.pos={x:sh.cx-5+(k%6)*2,y:sh.cy-1+Math.floor(k/6)*2};m.deployed=true;sh.crew.push(m.id)})});
    return[{side:'good',match:any,zone:E.S(W,H,12)}]},
  khazadDum:(S,W,H)=>{S.chasm={y0:H/2-3,y1:H/2+3};return[{side:'good',match:any,zone:{test:(p,r)=>p.y<=H/2-3-r}},{side:'evil',match:any,zone:{test:(p,r)=>p.y>=H/2+3+r}}]},
  amonHen:(S,W,H)=>{S.seat={x:W*0.78,y:H*0.45};S.boats=[{x:1.5,y:H*0.46,r:1.5},{x:1.5,y:H*0.54,r:1.5}];   // mapa p225: Asiento de la Vista al este, botes en el borde oeste (posiciones aproximadas del mapa)
    const nearSeat=d=>({test:p=>G.dist(p,S.seat)<=d});const byN=re=>m=>re.test(m.name);
    const bor=()=>S.models.find(m=>/Boromir/i.test(m.name));
    return[{side:'good',match:m=>/^(Aragorn|Frodo)/i.test(m.name),zone:{test:(p,r)=>G.dist(p,S.seat)<=r+1.2+0.01&&G.dist(p,S.seat)>=1.2}},   // en contacto con el Asiento (radio ~1.2")
      {side:'good',match:m=>/Legolas|Gimli/i.test(m.name),zone:{test:p=>p.x>=W-6&&p.y>=H-6}},
      {side:'good',match:m=>/Meriadoc|Peregrin|Boromir/i.test(m.name),zone:{test:p=>S.boats.some(b=>{const d=G.dist(p,b);return d>=6&&d<=12})}},
      {side:'evil',match:m=>/Scout Captain/i.test(m.name),zone:nearSeat(6)},
      {side:'evil',match:m=>/Lurtz/i.test(m.name),zone:{test:p=>{const b=bor();return b&&G.dist(p,b.pos)<=12&&G.dist(p,b.pos)>=6}}},
      {side:'evil',match:any,zone:(S2,m)=>{const n=S2.models.filter(x=>x.side==='evil'&&x.deployed&&!/Lurtz/i.test(x.name)&&/Scout/i.test(x.name)).length;   // primeros 12 Exploradores junto al Asiento, los otros 12 cerca de Boromir
        return n<11?nearSeat(6):{test:p=>{const b=bor();return b&&G.dist(p,b.pos)<=12&&G.dist(p,b.pos)>=6}}}},
      {side:'good',match:m=>/Samwise/i.test(m.name),zone:{test:p=>S.models.every(x=>!x.alive||x.side!=='good'||/Samwise/i.test(x.name)||!x.deployed||G.dist(p,x.pos)>=12)}}]},
  bywater:(S,W,H)=>[{side:'evil',match:m=>/Ruffian/i.test(m.name),zone:within({x:0,y:H/2},6)},   // mapa p239; Sharkey y Worm en reserva
    {side:'good',match:m=>/^(Frodo|Samwise)|Shirriff/i.test(m.name),zone:within({x:W,y:H/2},6)},
    {side:'good',match:m=>/Meriadoc|Battlin/i.test(m.name),zone:within({x:W/2,y:H},6)},
    {side:'good',match:m=>/Peregrin|Tookish/i.test(m.name),zone:within({x:W/2,y:0},6)}],
  deepingWall:(S,W,H)=>{S.hole={x:W/2,y:1.5};S.stairs=[{top:{x:2,y:3},bottom:{x:2,y:7},r:1},{top:{x:W-2,y:3},bottom:{x:W-2,y:7},r:1}];   // mapa p229: muro y<=3, hueco de 4" al centro, agua baja a 6" del centro del borde sur
    const wall={test:(p,r)=>p.y<=3&&Math.abs(p.x-W/2)>=2+r},water={test:(p,r)=>G.dist(p,{x:W/2,y:0})<=6&&(p.y>=r+3.01||Math.abs(p.x-W/2)<=2-r)};   // el agua baja es la zona al norte del muro (semicírculo)
    const gim=()=>S.models.find(m=>/Gimli/i.test(m.name));
    const cap=(re,n)=>{let c=0;return m=>re.test(m.name)&&c++<n};
    return[{side:'good',match:m=>/Galadhrim/i.test(m.name),zone:E.N(W,H,2)},
      {side:'good',match:m=>/Haldir|Legolas|Warriors? of Rohan/i.test(m.name),zone:wall,prone:true,onWall:true},
      {side:'good',match:m=>/Aragorn/i.test(m.name),zone:within({x:W/2,y:H/2},0.5),prone:true},
      {side:'good',match:m=>/Gimli/i.test(m.name),zone:water,prone:true},
      {side:'evil',match:cap(/Uruk-hai Captain/i,1),zone:{test:(p,r)=>water.test(p,r)&&gim()&&G.dist(p,gim().pos)>=gim().r+r+1}},
      {side:'evil',match:cap(/Berserker/i,2),zone:{test:(p,r)=>water.test(p,r)&&gim()&&G.dist(p,gim().pos)>=gim().r+r+1}},
      {side:'evil',match:cap(/Uruk-hai Warrior/i,10),zone:{test:(p,r)=>water.test(p,r)&&gim()&&G.dist(p,gim().pos)>=gim().r+r+1}}]},
  ents:(S,W,H)=>{S.dam=Object.assign({D:10,wounds:5,r:2},S.dam||{},{pos:{x:2,y:H/2}});   // la presa está en el centro del borde oeste (mapa p231); radio 2" ASUNCIÓN
    return[{side:'good',match:any,zone:E.E(W,H,6)},{side:'evil',match:any,zone:{test:(p,r)=>p.x<=24&&G.dist(p,S.dam.pos)>=S.dam.r+r+0.5}}]},
  ithilien:(S,W,H)=>{const mum=S.models.filter(m=>/Mumak/i.test(m.name));mum.forEach((m,i)=>{m.pos={x:m.r+0.01,y:H*(i+1)/(mum.length+1)};m.deployed=true});
    const near=(S2,m)=>({test:p=>mum.some(k=>G.dist(p,k.pos)<=6+k.r)});
    const rangers=S.models.filter(m=>m.side==='good'&&/Ranger/i.test(m.name)).slice(0,12).map(m=>m.id);
    return[{side:'evil',match:m=>!/Mumak/i.test(m.name),zone:near},{side:'good',match:m=>/Faramir/i.test(m.name)||rangers.includes(m.id),zone:E.S(W,H,6)},{side:'good',match:any,zone:E.N(W,H,6)}]},
  pelennor:(S,W,H)=>[
    {side:'evil',match:force('mordor'),zone:{test:p=>p.y>=H-48&&p.y<=H-24&&p.x>=24&&p.x<=W-24}},
    {side:'evil',match:m=>m.force==='easterling'||m.force==='khand',zone:{test:p=>p.y>=12&&p.y<=24&&p.x>=24&&p.x<=W-24}},
    {side:'good',match:force('greyCompany'),zone:{test:p=>p.x<=6&&p.y>=24&&p.y<=H-24}},
    {side:'good',match:force('rohan'),zone:E.E(W,H,6)}]};
// ---- Libro de El Hobbit [10-p138..p152]: despliegues impresos (antes ausentes: todos los modelos quedaban en (0,0)) ----
const edgeTouch=(W,H,e)=>({test:(p,r)=>e==='N'?p.y>=H-r-0.3:e==='S'?p.y<=r+0.3:e==='E'?p.x>=W-r-0.3:p.x<=r+0.3});
const edgeSnap=e=>(S,m,W,H)=>{const q={x:m.pos.x,y:m.pos.y};if(e==='N')q.y=H-m.r;else if(e==='S')q.y=m.r;else if(e==='E')q.x=W-m.r;else q.x=m.r;if(S.models.every(o=>o===m||!o.alive||o.deployed!==true||!o.pos||G.dist(o.pos,q)>=o.r+m.r))m.pos=q};
const edgeMid=(W,H,e,d)=>({test:(p,r)=>edgeTouch(W,H,e).test(p,r)&&((e==='N'||e==='S')?Math.abs(p.x-W/2)<=d:Math.abs(p.y-H/2)<=d)});
const farFrom=(S,side,d)=>({test:(p,r)=>S.models.every(o=>!o.alive||o.side!==side||o.deployed!==true||G.dist(o.pos,p)-o.r-r>d)});
const notNear=(S,side,d)=>({test:(p,r)=>S.models.every(o=>!o.alive||o.side!==side||o.deployed!==true||G.dist(o.pos,p)-o.r-r>=d)});
Object.assign(DEPLOY,{
  azanulbizar:(S,W,H)=>[{side:'evil',match:nm(/^Azog/),zone:(S2,m)=>within(S.dimrillGate||{x:0,y:H/2},3)},{side:'good',match:any,zone:E.E(W,H,12)},{side:'evil',match:any,zone:E.W(W,H,12)}],   // [10-p138] Azog a 3" de la Puerta de Dimrill
  roastMutton:(S,W,H)=>{S.campfire=S.campfire||{x:W/2,y:H/2,r:0.5};const c=S.campfire;S.kiliEdge=S.kiliEdge||'E';   // [10-p139] Hoguera en el centro
    const bill=()=>S.models.find(m=>/^Bill the Troll/i.test(m.name));
    return[{side:'evil',match:nm(/Troll/i),zone:within(c,3)},
      {side:'good',match:nm(/^Bilbo/i),zone:{test:(p,r)=>{const b=bill();return b&&G.dist(p,b.pos)-b.r-r<=3}}},
      {side:'good',match:nm(/^K[ií]li/i),zone:edgeMid(W,H,S.kiliEdge,1),snap:edgeSnap(S.kiliEdge)}]},
  huntingParty:(S,W,H)=>[{side:'evil',match:any,zone:within({x:W/2,y:H/2},6)},{side:'good',match:any,zone:farFrom(S,'evil',10)}],   // [10-p141]
  goblinTown:(S,W,H)=>{S.throne=S.throne||{x:W/2,y:H*0.75+3,r:1.5};
    return[{side:'good',match:m=>!/^Gandalf/i.test(m.name),zone:within({x:W/2,y:H*0.75},6)},
      {side:'evil',match:nm(/Goblin King/i),zone:{test:(p,r)=>G.dist(p,S.throne)-S.throne.r-r<=0.05}},
      {side:'evil',match:any,zone:notNear(S,'good',3)}]},   // [10-p143] mapa: plataforma central (aprox.), el Rey en contacto con su trono
  fryingPan:(S,W,H)=>[{side:'evil',match:any,zone:E.W(W,H,6)},{side:'good',match:nm(/^Thorin/i),zone:within({x:W-4,y:H/2},2)}],   // [10-p145] resto de Buenos, más tarde
  fliesSpiders:(S,W,H)=>[{side:'good',match:m=>!/Legolas|Tauriel|Ranger/i.test(m.name),zone:within({x:W/2,y:H/2},6)},{side:'evil',match:any,zone:farFrom(S,'good',10)}],   // [10-p147]
  fireWater:(S,W,H)=>[{side:'good',match:nm(/^Bard/i),zone:edgeTouch(W,H,'E'),snap:edgeSnap('E')},
    {side:'good',match:nm(/^(Bain|Sigrid|Tilda|Tauriel|K[ií]li|F[ií]li|Bofur|O[ií]n)/i),zone:edgeTouch(W,H,'W'),snap:edgeSnap('W')},
    {side:'good',match:nm(/^(The Master|Alfrid|Braga)/i),zone:edgeTouch(W,H,'S'),snap:edgeSnap('S')},
    {side:'good',match:any,zone:{test:()=>true}},{side:'evil',match:any,zone:within({x:W/2,y:H/2},6)}],   // [10-p149] la Guardia en cualquier punto; Smaug sin posición impresa: centro
  necromancerFall:(S,W,H)=>[{side:'good',match:nm(/^Gandalf/i),zone:within({x:W/2,y:H/2},1)},{side:'evil',match:nm(/Keeper of the Dungeons/i),zone:(S2,m)=>{const g=S.models.find(x=>/^Gandalf/i.test(x.name));return within(g.pos,3+g.r+m.r)}},
    {side:'good',match:nm(/^Galadriel/i),zone:{test:(p,r)=>p.x<=r+0.3||p.y<=r+0.3||p.x>=W-r-0.3||p.y>=H-r-0.3},snap:(S2,m)=>{const ds=[[m.pos.x,'W'],[W-m.pos.x,'E'],[m.pos.y,'S'],[H-m.pos.y,'N']].sort((a,b)=>a[0]-b[0]);edgeSnap(ds[0][1])(S2,m,W,H)}}]   // [10-p151] los demás, aparte
});
require('./scen13').deploy(DEPLOY,{E,within,any,G});require('./scen14').deploy(DEPLOY,{E,within,any,G});require('./scen15').deploy(DEPLOY,{E,within,any,G});require('./scen16').deploy(DEPLOY,{E,within,any,G});require('./scen16app').deploy(DEPLOY,{E,within,any,G});require('./scen17').deploy(DEPLOY,{E,within,any,G});
function deploy(id,S){const W=(S.board&&S.board.w)||48,H=(S.board&&S.board.h)||48;const f=DEPLOY[id];if(!f)return null;const miss=autoDeploy(S,f(S,W,H));if(S.afterDeploy){const fn=S.afterDeploy;S.afterDeploy=null;fn()}return miss}
module.exports={nudgeFree,autoDeploy,deploy,DEPLOY,E,place};
