'use strict';
// Escenarios del libro 17 «Quest of the Ringbearer» (pp.8-65). Cada uno cita su página [17-pNN] (página impresa).
// ASUNCIONES documentadas: las posiciones «como muestra el mapa» no están en el texto; se leen del mapa (tablero 48"x48" salvo que se diga otro).
// Norte = borde y=H, sur = borde y=0, oeste = x=0, este = x=W.
const G=require('./geom');
// ---- 1. Farmer Maggot's Crop [17-p10-11]: tablero 4'x4' ----
const FM={house:{x0:18,x1:30,y0:36,y1:42},        // la casa a 6" del borde norte (cara norte a y=42), centrada [17-p11]
  kennel:{x0:11.5,x1:13.5,y0:35,y1:37},             // la perrera a ≤6" de la casa (mapa: a la izquierda)
  field:{x0:21,x1:27,y0:22,y1:26},                  // campo vallado de 4" de largo (N-S) y 6" de ancho (O-E), en el centro
  stash:{x:24,y:12,r:0.5}};                         // Marcador de Alijo a 12" del centro del borde sur
const rectDist=(p,R)=>{const dx=Math.max(R.x0-p.x,0,p.x-R.x1),dy=Math.max(R.y0-p.y,0,p.y-R.y1);return Math.hypot(dx,dy)};
const wallsOf=(R,h,kind,gaps)=>{const seg=(a,b)=>({type:'obstacle',kind,scalable:false,h,a,b,elevated:false});const o=[];
  const add=(a,b,g)=>{if(!g){o.push(seg(a,b));return}const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2},d=Math.hypot(b.x-a.x,b.y-a.y),u={x:(b.x-a.x)/d,y:(b.y-a.y)/d},hg=g/2;
    o.push(seg(a,{x:mid.x-u.x*hg,y:mid.y-u.y*hg}));o.push(seg({x:mid.x+u.x*hg,y:mid.y+u.y*hg},b))};
  add({x:R.x0,y:R.y0},{x:R.x1,y:R.y0},gaps&&gaps.s);add({x:R.x1,y:R.y0},{x:R.x1,y:R.y1},gaps&&gaps.e);add({x:R.x1,y:R.y1},{x:R.x0,y:R.y1},gaps&&gaps.n);add({x:R.x0,y:R.y1},{x:R.x0,y:R.y0},gaps&&gaps.w);return o};
// Bosque denso [17-p14]: copas del mapa (px del PDF -> pulgadas), terreno difícil de 1,5" de radio (asunción de tamaño)
const SC_TREES=[[97,117],[108,113],[95,157],[185,115],[205,170],[250,118],[290,80],[293,147],[350,145],[365,70],[375,100],[235,215],[262,195],[272,185],[177,236],[250,175],[335,190],[365,195],[330,215],[375,258],[270,255],[300,265],[310,285],[85,280],[95,312],[120,300],[195,290],[200,345],[335,338],[375,360],[265,370],[255,385],[300,385]]
  .map(([x,y])=>({x:+((x-55)/7.4).toFixed(1),y:+(48-(y-57)/7.4).toFixed(1)}));
const treesOf=pts=>pts.map(t=>({type:'difficult',kind:'tree',c:{x:t.x,y:t.y},r:1.5}));
// Escape from Dwarrowdelf [17-p35]: tablero 3'x2' (36x24); pasarelas leídas del mapa (2" de ancho)
const DW_SEC=[{x0:0,x1:12,y0:16,y1:18},{x0:10,x1:12,y0:6,y1:18},{x0:10,x1:24,y0:6,y1:8},{x0:22,x1:24,y0:6,y1:18},{x0:24,x1:36,y0:16,y1:18},{x0:34,x1:36,y0:11,y1:18}];
const dwOn=(p,r)=>DW_SEC.some(q=>rectDist(p,q)<r-1e-9);   // alguna parte de la peana sobre una pasarela
const dwIn=(p,q)=>p.x>=q.x0-1e-9&&p.x<=q.x1+1e-9&&p.y>=q.y0-1e-9&&p.y<=q.y1+1e-9;
const dwStrips=(S)=>{const o=[];DW_SEC.forEach((q,i)=>{const hor=(q.x1-q.x0)>(q.y1-q.y0);const a0=hor?q.x0:q.y0,a1=hor?q.x1:q.y1;
  for(let t=a0+1;t<=a1-1+1e-9;t+=1){const R=hor?{x0:t-0.5,x1:t+0.5,y0:q.y0,y1:q.y1}:{x0:q.x0,x1:q.x1,y0:t-0.5,y1:t+0.5};
    if(DW_SEC.some((w,j)=>j!==i&&R.x0<w.x1-1e-9&&R.x1>w.x0+1e-9&&R.y0<w.y1-1e-9&&R.y1>w.y0+1e-9))continue;   // no en un cruce
    o.push({id:i+':'+t,sec:i,t,hor,R})}});return o};
const dwStripDist=(A,B)=>{const dx=Math.max(A.x0-B.x1,B.x0-A.x1,0),dy=Math.max(A.y0-B.y1,B.y0-A.y1,0);return Math.hypot(dx,dy)};
const dwWeight=m=>/Captain/i.test(m.name||'')?3:/Cave Troll/i.test(m.name||'')?5:1;
// The Bridge of Khazad-dûm [17-p37]: tablero 4'x4'; abismo de 6" de ancho entre x=36 y x=42; el puente (2" de ancho) lo cruza en el centro (y=24)
const KB_CH={x0:36,x1:42},KB_BR={x0:36,x1:42,y0:23,y1:25},KB_OPEN={y0:22.8,y1:25.2};   // la abertura de colisión es 2,4" para que quepa la peana del Balrog (asunción)
const kbWalls=(open)=>{const o=[],seg=(a,b)=>({type:'obstacle',kind:'chasm',scalable:false,h:99,a,b,elevated:false});
  for(const x of [KB_CH.x0,KB_CH.x1]){if(open){o.push(seg({x,y:0},{x,y:KB_OPEN.y0}),seg({x,y:KB_OPEN.y1},{x,y:48}))}else o.push(seg({x,y:0},{x,y:48}))}return o};
const isBalrog=m=>m.side==='evil'&&/^The Balrog/i.test(m.name||'');
const kbOnBridge=m=>m.pos&&m.pos.x>=KB_BR.x0&&m.pos.x<=KB_BR.x1&&m.pos.y>=KB_BR.y0-1e-9&&m.pos.y<=KB_BR.y1+1e-9;
// Lothlórien [17-p39-40]: tablero 4'x4'; río de 6" entre x=6 y x=12 con un vado de 4" en el centro (y=22..26)
const LO_R={x0:6,x1:12},LO_FORD={y0:22,y1:26};
const loWater=(y0,y1,deep)=>({type:'difficult',kind:'water',deep,poly:[[LO_R.x0,y0],[LO_R.x1,y0],[LO_R.x1,y1],[LO_R.x0,y1]],c:{x:9,y:(y0+y1)/2},r:Math.hypot(3,(y1-y0)/2)});
const loIsElf=m=>m.side==='good'&&/^(Haldir|Wood Elf)/i.test(m.name||'');
const loIsFell=m=>m.side==='good'&&!loIsElf(m);
const loIsWarg=m=>m.side==='evil'&&/Warg/i.test(m.name||'');
// Aragorn's Stand [17-p41-42]: tablero 2'x4' (24x48); el Trono de Amon Hen, sobre una colina a 6" del centro del borde norte
const brIsHob=m=>m.side==='good'&&/^(Meriadoc|Peregrin)/i.test(m.name||'');
const brIsBoro=m=>m.side==='good'&&/^Boromir/i.test(m.name||'');
const bfIsBoro=m=>m.side==='good'&&/^Boromir/i.test(m.name||'');
const bfIsLurtz=m=>m.side==='evil'&&/^Lurtz/i.test(m.name||'');
const bfKind=m=>m.missile?'bow':(m.weapon&&m.weapon.shield?'shield':'none');
const bfTrio=m=>m.side==='good'&&/^(Aragorn|Legolas|Gimli)/i.test(m.name||'');
const AH_SEAT={x0:37,x1:42.5,y0:21.5,y1:25};
const AH_BOATS=[{x:1.5,y:22.5,r:1.5},{x:1.5,y:25.5,r:1.5}];
const ahGap=(p,m,b)=>G.dist(p,b)-m.r-b.r;
const ahKind=m=>m.missile?'bow':(m.weapon&&m.weapon.shield?'shield':'none');
const ahName=(re)=>m=>re.test(m.name||'');
const tsIsHob=m=>m.side==='good'&&/^(Frodo|Samwise)/i.test(m.name||'');
const tsIsGol=m=>m.side==='evil'&&/^(Sm\u00e9agol|Smeagol|Gollum)/i.test(m.name||'');
// Dead Marshes [17-p51-52]: 6 zonas de pantano medidas del mapa (4'x4'), px del dibujo -> pulgadas
const DM_PX=[[245,75,243,78,82,38],[441,112,440,112,75,33],[99,158,105,165,83,50],[292,275,288,280,88,56],[118,409,125,405,82,55],[384,444,390,450,105,58]];
const dmX=px=>+((px-12)*48/518).toFixed(2),dmY=py=>+(48-(py-8)*48/532).toFixed(2);
const DM_MARSH=DM_PX.map(a=>({sx:dmX(a[0]),sy:dmY(a[1]),cx:dmX(a[2]),cy:dmY(a[3]),rx:+(a[4]*48/518).toFixed(2),ry:+(a[5]*48/532).toFixed(2)}));
const dmIn=p=>DM_MARSH.some(z=>((p.x-z.cx)/z.rx)**2+((p.y-z.cy)/z.ry)**2<=1);
const dmIsWr=m=>m.side==='evil'&&/^Ringwraith/i.test(m.name||'');const dmIsFrodo=m=>m.side==='good'&&/^Frodo/i.test(m.name||'');
const dmIsSpec=m=>m.side==='evil'&&/Spectre/i.test(m.name||'');
// Osgiliath [17-p55-56]: tablero 4'x2'; tres edificios medidos del mapa (px -> pulgadas)
const OS_B=[{x0:3.9,x1:10.8,y0:13.9,y1:23.3},{x0:22.6,x1:29.3,y0:13.3,y1:20.8},{x0:32.7,x1:42.5,y0:2.5,y1:9}];
const osWhole=(m,b)=>m.pos.x-m.r>=b.x0-1e-9&&m.pos.x+m.r<=b.x1+1e-9&&m.pos.y-m.r>=b.y0-1e-9&&m.pos.y+m.r<=b.y1+1e-9;
const osCtl=S=>{let g=0,e=0;for(const b of OS_B){const n=sd=>S.models.filter(m=>m.alive&&!m.reserve&&!m.exited&&m.side===sd&&m.pos&&osWhole(m,b)).length;const a=n('good'),c=n('evil');if(a>c)g++;else if(c>a)e++}return{good:g,evil:e}};
const osIsFrodo=m=>m.side==='good'&&/^Frodo/i.test(m.name||'');
const osIsWr=m=>m.side==='evil'&&/^Ringwraith/i.test(m.name||'');
const osIsSm=m=>m.side==='good'&&/^(Sm\u00e9agol|Smeagol)/i.test(m.name||'');
// Shelob's Lair [17-p59-60]: tablero 4'x4'; rocas infranqueables medidas del mapa (px -> pulgadas)
const SL_PX=([x,y])=>({x:+((x-30)*0.101).toFixed(2),y:+((490-y)*0.101).toFixed(2)});
const SL_ROCKS=[[[105,240],[160,228],[250,212],[330,185],[440,155],[447,185],[410,205],[330,235],[250,242],[170,246]],[[30,362],[120,352],[250,350],[215,365],[130,380],[70,392],[30,398]],
  [[360,15],[505,15],[505,100],[470,85],[420,50]],[[415,470],[440,440],[480,410],[505,380],[505,490],[430,490]],
  ...[[185,145],[262,132],[300,140],[385,300],[345,345],[322,380],[105,270],[270,430]].map(([cx,cy])=>[[cx-14,cy],[cx,cy-8],[cx+14,cy],[cx,cy+8]])].map(poly=>poly.map(SL_PX));
const slInPoly=(p,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)c=!c}return c};
const slInRock=(p,r)=>SL_ROCKS.some(poly=>slInPoly(p,poly)||poly.some((a,i)=>{const b=poly[(i+1)%poly.length],dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy)));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)<r}));
const slRockWalls=()=>{const o=[];for(const poly of SL_ROCKS)poly.forEach((a,i)=>o.push({type:'obstacle',kind:'rock',scalable:false,h:6,a,b:poly[(i+1)%poly.length],elevated:false}));return o};
const slIsFrodo=m=>m.side==='good'&&/^Frodo/i.test(m.name||'');const slIsSam=m=>m.side==='good'&&/^Samwise/i.test(m.name||'');
const slIsShelob=m=>m.side==='evil'&&/^Shelob/i.test(m.name||'');const slIsSm=m=>m.side==='evil'&&/^(Sm\u00e9agol|Smeagol)/i.test(m.name||'');
// Cirith Ungol [17-p61-62]: tablero 2'x2'; geometr\u00eda medida del mapa (px -> pulgadas, 21,67 px/")
const CU={W:24,H:24,
  octC:{x:20.3,y:20.4},octA:3.25,                                   // torre principal (oct\u00f3gono de 6,5" de lado a lado) sobre la base de 9"x9"
  base:{x0:15,x1:24,y0:15,y1:24},                                   // base de la torre: sobre la muralla interior, en la esquina NE
  doors:{W:{p:{x:15,y:20.5},out:{x:-1,y:0},trap:'T1'},S:{p:{x:20.4,y:15},out:{x:0,y:-1},trap:'T2'}},   // puertas de la base, accesibles desde la muralla interior
  traps:{T1:{x:16.1,y:22.5,door:'W',in:{x:0.7,y:-0.7}},T2:{x:22.5,y:16.2,door:'S',in:{x:-0.7,y:0.7}}},   // trampillas sobre la base
  tdoor:{p:{x:18.0,y:18.3},out:{x:-0.7071,y:-0.7071}},              // puerta de la torre, hacia el borde SO
  stairS:{x0:19.6,x1:23.5,y0:9.5,y1:12},stairW:{x0:10.6,x1:12,y0:19.6,y1:24},   // escaleras a la muralla interior
  gateIn:{x:7.2,y:7.2}};                                              // la puerta del recinto, en la esquina SO
const cuSeg=(a,b,o)=>Object.assign({type:'obstacle',scalable:false,h:6,a,b,elevated:false},o);
const cuTerrain=()=>{const T=[],P=(x,y)=>({x,y});
  // muralla exterior (3" de ancho, a 3" de los bordes O y S): bandas con la puerta en la esquina SO (el recinto queda abierto entre 3" y 8")
  for(const [a,b] of [[P(3,8),P(3,24)],[P(3,8),P(6,8)],[P(8,3),P(24,3)],[P(8,3),P(8,6)]])T.push(cuSeg(a,b,{kind:'wall'}));
  for(const [a,b] of [[P(6,8),P(6,24)],[P(8,6),P(24,6)]])T.push(cuSeg(a,b,{kind:'wall',scalable:true,h:3}));   // cara interior: se sube a las almenas
  // muralla interior (3" de alto, 3" de ancho, a 6" de la exterior): bordes escalables salvo las escaleras
  const E=(a,b)=>T.push(cuSeg(a,b,{kind:'innerwall',scalable:true,h:3}));
  E(P(12,12),P(12,CU.stairW.y0));E(P(12,12),P(CU.stairS.x0,12));E(P(CU.stairS.x1,12),P(24,12));
  // base de la torre: infranqueable (se entra por las puertas)
  T.push(cuSeg(P(15,15),P(15,24),{kind:'keep'}),cuSeg(P(15,15),P(24,15),{kind:'keep'}));
  // oct\u00f3gono de la torre (ap\u00f3tema 3,25")
  const R=CU.octA/Math.cos(Math.PI/8),v=[...Array(8).keys()].map(k=>({x:+(CU.octC.x+R*Math.cos(Math.PI/8+k*Math.PI/4)).toFixed(3),y:+(CU.octC.y+R*Math.sin(Math.PI/8+k*Math.PI/4)).toFixed(3)}));
  v.forEach((a,i)=>T.push(cuSeg(a,v[(i+1)%8],{kind:'tower'})));return T};
const cuIsSam=m=>/^Samwise/i.test(m.name||'');
const cuInBase=p=>p.x>=CU.base.x0&&p.y>=CU.base.y0;
const cuOnTop=m=>!!m.pos&&cuInBase(m.pos);
const cuTouch=(m,p,pad)=>Math.hypot(m.pos.x-p.x,m.pos.y-p.y)<=m.r+(pad==null?0.1:pad);
const cuPlace=(S,m,c)=>{for(let k=0;k<64;k++){const a=k*Math.PI/8,d=0.02+Math.floor(k/16)*m.r*2,p={x:c.x+Math.cos(a)*d,y:c.y+Math.sin(a)*d};
    if(S.models.every(n=>n===m||!n.alive||n.inert||!n.pos||Math.hypot(n.pos.x-p.x,n.pos.y-p.y)>=n.r+m.r+0.001)){m.pos=p;return true}}m.pos={x:c.x,y:c.y};return false};
const pgDiscover=(S,why)=>{if(S.discovered)return;S.discovered=true;S.emit({e:'hobbitsDiscovered',why},'17-p63')};
const GG=G;const EA_OX=100,EA_GC={x:24,y:24};   // segundo tablero (Grieta del Destino) desplazado 100" al este del de la Puerta Negra
const eaIsFr=m=>/^Frodo/.test(m.name||''),eaIsSam=m=>/^Samwise/.test(m.name||''),eaIsGol=m=>/^Gollum/.test(m.name||''),eaIsTroll=m=>/^Mordor Troll Chieftain/.test(m.name||'');
const CX=(S,k)=>require('./campaign17').has(S,k);   // bonus de campa\u00f1a «Journey of the Ringbearer» [17-p70-76]
const GM_courageTest=(S,m,w)=>require('./game').courageTestT(S,m,w);
const eaGate=m=>m.pos&&m.pos.x<60,eaMOrc=m=>m.side==='evil'&&(m.kw||[]).includes('Orc')&&(m.kw||[]).includes('Mordor');
const EA_WALK={c0:{x:EA_OX+10.5,y:15.1},c1:{x:EA_OX+17.1,y:20.2},hw:1.1};
const eaTerrain=()=>{const T=[],P=(x,y)=>({x:EA_OX+x,y}),O=cuSeg,wall=(a,b)=>T.push(O(a,b,{kind:'wall'}));
  wall({x:48,y:0},{x:48,y:48});                                     // la Puerta Negra, a lo largo del borde este
  wall({x:EA_OX,y:0},{x:EA_OX,y:24});wall({x:EA_OX,y:24},{x:EA_OX+24,y:24});                     // límites del segundo tablero
  const d={x:EA_WALK.c1.x-EA_WALK.c0.x,y:EA_WALK.c1.y-EA_WALK.c0.y},L=Math.hypot(d.x,d.y),n={x:-d.y/L,y:d.x/L},h=EA_WALK.hw;
  const l0={x:EA_WALK.c0.x+n.x*h,y:EA_WALK.c0.y+n.y*h},l1={x:EA_WALK.c1.x+n.x*h,y:EA_WALK.c1.y+n.y*h},r0={x:EA_WALK.c0.x-n.x*h,y:EA_WALK.c0.y-n.y*h},r1={x:EA_WALK.c1.x-n.x*h,y:EA_WALK.c1.y-n.y*h};
  // ladera de la montaña (el resto es lava): del borde NO a la puerta, y de la puerta al borde E; la pasarela sale por la puerta
  wall(P(0,22.5),P(5.3,19.7));wall(P(5.3,19.7),l0);wall(r0,P(16.4,11.5));wall(P(16.4,11.5),P(21.3,7));wall(P(21.3,7),P(24,4.1));
  wall(l0,l1);wall(r0,r1);T.push(O(l1,r1,{kind:'precipice'}));       // el borde del precipicio sobre la lava, al final de la pasarela
  return T};
const eaPrec=()=>{const d={x:EA_WALK.c1.x-EA_WALK.c0.x,y:EA_WALK.c1.y-EA_WALK.c0.y},L=Math.hypot(d.x,d.y),n={x:-d.y/L,y:d.x/L},h=EA_WALK.hw;return{a:{x:EA_WALK.c1.x+n.x*h,y:EA_WALK.c1.y+n.y*h},b:{x:EA_WALK.c1.x-n.x*h,y:EA_WALK.c1.y-n.y*h}}};
const eaAtEdge=(m)=>{const e=eaPrec();return GG.distSeg(m.pos,e.a,e.b)<=m.r+0.02};
const eaFreeAround=(S,m,c,r0)=>{for(let k=0;k<48;k++){const an=k*Math.PI/12+0.1,d=(r0||0)+m.r+0.02+Math.floor(k/24)*0.5,p={x:c.x+Math.cos(an)*d,y:c.y+Math.sin(an)*d};
  if(p.x>=EA_OX+m.r&&p.y>=m.r&&p.x<=EA_OX+24-m.r&&p.y<=24-m.r&&S.models.every(n=>n===m||!n.alive||!n.pos||GG.dist(n.pos,p)>=n.r+m.r+0.001)&&!S.terrain.some(f=>f.type==='obstacle'&&f.a&&f.b&&!f.scalable&&GG.distSeg(p,f.a,f.b)<m.r))return p}return{x:c.x+m.r+0.05,y:c.y}};
const dwPlaceChasm=(S,minGood)=>{   // el Mal coloca una Marca de Abismo en una pasarela (a \u2265minGood" de todo modelo del Bien) [17-p35]
  const ms=(S.terrain||[]).filter(f=>f.chasm),cand=dwStripDist&&dwStrips(S).filter(c=>!S.models.some(n=>n.alive&&!n.reserve&&n.pos&&rectDist(n.pos,c.R)<n.r-1e-9)&&ms.every(f=>dwStripDist(f.R,c.R)>=3-1e-9)&&(!minGood||S.models.every(n=>n.side!=='good'||!n.alive||n.reserve||!n.pos||rectDist(n.pos,c.R)-n.r>=minGood-1e-9)));
  if(!cand.length)return;const ch=S.decide('chasmPlace',{S,side:'evil'},cand.map(c=>c.id).concat(['no']));if(!ch||ch==='no')return;
  const c=cand.find(x=>x.id===ch);if(!c)return;const R=c.R,cx=(R.x0+R.x1)/2,cy=(R.y0+R.y1)/2;
  const a=c.hor?{x:cx,y:R.y0-1}:{x:R.x0-1,y:cy},b=c.hor?{x:cx,y:R.y1+1}:{x:R.x1+1,y:cy};
  S.terrain=(S.terrain||[]).concat([{type:'gap',kind:'chasm',chasm:true,a,b,width:1,depth:0,R}]);S.emit({e:'chasmMarker',sec:c.sec,at:{x:cx,y:cy}},'17-p35')};
const AS_SEAT={x0:11,x1:13,y0:40.5,y1:43.5};
const asIsUruk=m=>m.side==='evil'&&/^(Lurtz|Uruk-hai)/i.test(m.name||'');
const asIsWarrior=m=>m.side==='evil'&&/^Uruk-hai Scouts?$/i.test(m.name||'');
const asPts=e=>e==='N'||e==='S'?[4,8,12,16,20]:[6,12,18,24,30,36,42];
// Balin's Tomb [17-p33-34]: tablero 2'x2'; tumba en el centro, pozo, 8 pilares octogonales y trampillas leídos del mapa
const BT_TOMB={x0:11,x1:13,y0:10.5,y1:13.5},BT_WELL={x:12,y:15,r:0.7},BT_DOOR={x:12,y:0,half:3},BT_TRAP=[{id:'trapW',x:1,y:12,hx:0.5,hy:0.65},{id:'trapE',x:23,y:12,hx:0.5,hy:0.65}];
const BT_PILLARS=[4,20].flatMap(x=>[18.5,14,10,5.5].map(y=>({x,y,r:1})));
const btPoly=(c,r,n)=>{const o=[];for(let i=0;i<n;i++){const a0=Math.PI/n+i*2*Math.PI/n,a1=a0+2*Math.PI/n;o.push({type:'obstacle',kind:'pillar',scalable:false,h:3,a:{x:c.x+Math.cos(a0)*r,y:c.y+Math.sin(a0)*r},b:{x:c.x+Math.cos(a1)*r,y:c.y+Math.sin(a1)*r},elevated:false})}return o};
const btTrapOn=(S,t)=>S.models.some(m=>m.alive&&m.side==='good'&&rectDist(m.pos,{x0:t.x-t.hx,x1:t.x+t.hx,y0:t.y-t.hy,y1:t.y+t.hy})<m.r-1e-9);   // un modelo del Bien «de pie sobre» la trampilla
const GM_POOL=[[0,0],[10.6,0],[10.6,2],[10,5],[8.5,8],[6,10.5],[3,11.7],[0,12]];   // el estanque: esquina SO, leído del mapa (borde NE redondeado) [17-p32]
const GM_GATE={y:12,half:4};   // las puertas: centro del borde este; ancho 8" (asunción: el libro no da la medida)
// Un modelo se mueve hasta d" hacia otro (movimiento libre del escenario: «each Ringwraith will move up to 6" towards Frodo if able»)
function moveToward(S,w,t,d){const g=require('./game');const dx=t.pos.x-w.pos.x,dy=t.pos.y-w.pos.y,L=Math.hypot(dx,dy);if(L<=w.r+t.r+0.02)return 0;
  const go=Math.min(d,L-w.r-t.r-0.01),dest={x:w.pos.x+dx/L*go,y:w.pos.y+dy/L*go},sv={moveAllow:w.moveAllow,moved:w.moved,mr:w.mr},p0={x:w.pos.x,y:w.pos.y};
  w.mr=null;w.moveAllow=d+1e-6;w.moved=0;let r=g.tryMoveT(S,w,dest);let got=Math.hypot(w.pos.x-p0.x,w.pos.y-p0.y);
  for(let k=0;k<12&&(!r||!r.ok||r.failed)&&got<1e-6;k++){const f=1-(k+1)*0.08;r=g.tryMoveT(S,w,{x:p0.x+dx/L*go*f,y:p0.y+dy/L*go*f});got=Math.hypot(w.pos.x-p0.x,w.pos.y-p0.y)}
  w.moveAllow=sv.moveAllow;w.moved=sv.moved;w.mr=sv.mr;return got}
// Compartidos por los escenarios de los Nazgûl [17-p14, p16]: alarma por el Anillo y Cry of the Nazgûl
function ringAlarm(S,m){if(!/^Frodo/i.test(m.name||'')||m.side!=='good'||S.alarm)return;S.alarm=true;S.emit({e:'alarmRaised',by:m.id,why:'Anillo'},'17-p14');   // «the alarm is immediately raised»
  for(const w of S.models.filter(x=>x.side==='evil'&&/^Ringwraith/i.test(x.name||'')&&x.alive))moveToward(S,w,m,6)}   // cada Espectro mueve hasta 6" hacia Frodo si puede
function cryStart(S){if(S.alarm&&!S.cryUsed&&S.cryChecked!==S.turn){S.cryChecked=S.turn;   // una vez por partida, tras la Prioridad, con la alarma dada
  if(S.decide('cryNazgul',{S,side:'evil'},[false,true])){S.cryUsed=true;S.cryTurn=S.turn;S.emit({e:'cryNazgul'},'17-p14')}}}
const cryMod=(S,m)=>m.side==='good'&&S.cryTurn===S.turn?-3:0;
const BF_TREES=[[145,95],[150,110],[165,75],[195,90],[215,130],[265,128],[250,80],[115,95],[100,170],[115,200],[130,260],[180,225],[215,270],[180,260],[150,375],[180,380],[220,390],[255,370],[255,260],[225,310],[265,300],[160,190],[130,310],[95,370],[240,215],[130,130],[190,130],[205,170],[262,205]]
  .map(([x,y])=>({x:+((x-55)/7.4).toFixed(1),y:+(48-(y-57)/7.4).toFixed(1)}));
const BF={river:{x0:36,x1:42},ferry:{x:36,y:24,r:2}};   // el Brandywine a 6" del borde este y de 6" de ancho; el transbordador en el centro de la orilla oeste [17-p16]
// Túmulos de «Fog on the Barrow-downs» a 12" de una esquina (mapa); huella circular asumida de 2,5" de radio, sólida
const BW={r:2.5,pts:[{x:12,y:12},{x:36,y:12},{x:12,y:36},{x:36,y:36}]};
// «Nazgûl in Bree» [17-p21-22]: posiciones leídas del mapa (7,4 px/pulgada). El muro está a 12" de las puertas (texto; el mapa lo dibuja más lejos).
const BREE={pony:{x0:25.3,y0:18.1,x1:32.2,y1:29.9},door:{x:25.3,y:24},wall:{x:12,y0:20.5,y1:27.5},gate:{x:0,y:24},harry:{x:3,y:24},
  houses:[{x0:5.7,y0:2.7,x1:11.9,y1:7.3},{x0:13.9,y0:7.4,x1:22,y1:14.1},{x0:38.2,y0:2,x1:44.6,y1:8.6},{x0:35.8,y0:15.7,x1:39.6,y1:18.9},{x0:38.8,y0:30.9,x1:45.3,y1:35.4},{x0:7.2,y0:30.3,x1:14.2,y1:36.8},{x0:26.8,y0:39.2,x1:35.1,y1:45.8}]};
const bfRiver=()=>({type:'difficult',kind:'water',deep:true,poly:[[BF.river.x0,0],[BF.river.x1,0],[BF.river.x1,48],[BF.river.x0,48]],c:{x:39,y:24},r:Math.hypot(3,24)});
const onFerry=(S,m)=>!!S.ferry&&m.alive&&G.dist(m.pos,S.ferry.pos)<=S.ferry.r+1e-9;
function syncBoat(S){if(!S.ferry)return;for(const m of S.models)m.onBoat=onFerry(S,m)}
module.exports=function install(SC,HOOK,H){
const{byName,side,board,exitModel}=H;
const PART={};
const D6=S=>S.rng.d6();
const get=(S,re)=>byName(S,re)[0];
const isHob=m=>m.side==='evil'&&/^(Frodo|Samwise|Meriadoc|Peregrin)/i.test(m.name||'');
const isDog=m=>/Maggot's Dogs|^(Grip|Fang|Wolf)/i.test(m.name||'');
const isMag=m=>/^Farmer Maggot$/i.test(m.name||'');
const touchBox=(m,R)=>rectDist(m.pos,R)<=m.r+0.02;

// 1. Farmer Maggot's Crop [17-p10-11]
// El libro imprime solo «Farmer Maggot» (los perros Grip, Fang y Wolf se despliegan con él, «Starting Positions»; [02-p23]).
PART.maggotCrop={good:['Farmer Maggot with Grip, Fang and Wolf'],evil:['Frodo Baggins','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took']};
SC.maggotCrop={name:'La cosecha de Maggot',board:{w:48,h:48},turns:15,
  evaluate(S,when){const hobs=S.models.filter(isHob);
    if((S.plunderStash||0)>=5)return{winner:'evil',why:'Cinco Fichas de Botín en el Marcador de Alijo'};   // gana de inmediato
    if(hobs.length&&hobs.every(m=>!m.alive))return{winner:'good',why:'Todos los Hobbits han huido'};
    if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al límite (asunción)'};return null}};
HOOK.maggotCrop={
  setup(S){const b=board(S);S.terrain=(S.terrain||[]).concat(wallsOf(FM.house,4,'wall'),wallsOf(FM.kennel,1.5,'wall'),
      wallsOf(FM.field,1,'fence',{e:2,w:2}));   // casa, perrera y valla del campo con dos salidas (este y oeste, de 2") [17-p11]
    S.plunder=[];S.plunderStash=0;S.maggotAlert=false;
    for(const m of S.models){
      if(isDog(m)){m.sr=m.sr||{};m.sr.Terror=true}                                   // Maggot y sus perros tienen Terror [17-p11]
      if(isMag(m)){m.sr=m.sr||{};m.sr.Terror=true;m.alive=false;m.reserve=true;m.exited=false;S.maggotKennel=m}   // Maggot llega más tarde
      if(isHob(m)){m.P0.W=3;m.P0.M=0;m.P0.Wi=0;m.P0.Fa=0;m.P=Object.assign(m.P||{},{W:3,M:0,Wi:0,Fa:0});m.wounds=3;m.might=0;m.will=0;m.fate=0;m.ring=false;m.ringWorn=false}}},   // 3 Heridas; sin Poder, Voluntad ni Destino; Frodo no usa el Anillo
  finalWound(S,m){
    if(isHob(m)){exitModel(S,m,'flee');S.emit({e:'flee',id:m.id},'17-p11');return true}   // con 3 Heridas huye: se retira del tablero
    if(isDog(m)&&m.side==='good'){m.wounds=m.P0.W;m.kenneled=true;S.maggotAlert=true;   // una Herida a un perro: no muere; va a la perrera y Maggot se alerta
      const o=FM.kennel,cx=(o.x0+o.x1)/2,cy=(o.y0+o.y1)/2,cand=[];for(let i=0;i<48;i++){const a=i*Math.PI/24,fx=cx+Math.cos(a)*10,fy=cy+Math.sin(a)*10,qx=Math.min(Math.max(fx,o.x0),o.x1),qy=Math.min(Math.max(fy,o.y0),o.y1),d=Math.hypot(fx-qx,fy-qy)||1;   // puntos en contacto de peana alrededor de la perrera
        cand.push({x:qx+(fx-qx)/d*(m.r+0.01),y:qy+(fy-qy)/d*(m.r+0.01)})}
      const q=cand.find(p=>S.models.every(n=>n===m||!n.alive||G.dist(n.pos,p)>=n.r+m.r+0.001));
      if(q)m.pos=q;S.emit({e:'toKennel',id:m.id},'17-p11');return true}
    return false},
  cannotStrike(S,wm,l){return isHob(wm)&&isMag(l)},   // ningún Hobbit golpea a Maggot (a los perros sí: su Herida es lo que alerta al granjero)
  noSpecialStrike(S,m){return isHob(m)},                        // los Hobbits no hacen Golpes Especiales
  noTarget(S,m,n){return isHob(m)&&isMag(n)},                   // ni lanzan piedras contra Maggot
  cannotMove(S,m){return !!m.kenneled},                         // el perro de la perrera no hace nada hasta que Maggot toque la perrera
  onCharge(S,m,t){for(const x of [m,t]){if(x&&isHob(x)&&x.carrying&&x.carrying.plunder)dropToken(S,x)}},   // cargado o cargando: suelta la ficha a ≤1"
  afterMove(S,sd){if(sd!=='good'||!S.maggotAlert)return;const f=S.models.find(m=>isMag(m)&&m.reserve);if(!f)return;
    const r=D6(S);S.emit({e:'reinforceRoll',why:'Maggot oye a sus perros',id:f.id,dice:r,need:3},'17-p11');
    if(r>=3){f.reserve=false;f.alive=true;f.exited=false;f.pos={x:(FM.house.x0+FM.house.x1)/2,y:FM.house.y0-f.r-0.001};f.noCharge=true;f.moved=0;f.moveAllow=f.P0.Mv;   // «touching his house»
      if(!S.models.includes(f))S.models.push(f);S.emit({e:'arrive',side:'good',id:f.id,at:f.pos},'17-p11');
      require('./game').moveGroup(S,'good',[f])}},               // no puede cargar el turno que llega, pero actúa con normalidad
  afterAction(S,m){
    if(isMag(m)&&m.alive&&touchBox(m,FM.kennel))for(const d of S.models.filter(x=>x.kenneled)){d.kenneled=false;S.emit({e:'kennelOpen',id:d.id},'17-p11')}   // Maggot toca la perrera: los perros actúan
    if(isHob(m)&&m.alive){
      if(m.carrying&&m.carrying.plunder&&G.dist(m.pos,FM.stash)<=m.r+FM.stash.r+0.02&&S.decide('dropPlunder',{model:m,S},[true,false])){const o=m.carrying;o.holder=null;o.stashed=true;m.carrying=null;S.plunderStash=(S.plunderStash||0)+1;S.emit({e:'plunderStash',id:m.id,n:S.plunderStash},'17-p11')}
      else if(!m.carrying){const o=(S.plunder||[]).find(t=>!t.holder&&!t.stashed&&G.dist(m.pos,t.pos)<=m.r+0.02);if(o&&S.decide('pickUp',{model:m,S},[true,false])){o.holder=m;m.carrying=o}}}},
  endPhase(S){const f=FM.field;   // Loot and Plunder: Hobbit en el campo que no luchó ni disparó gana una Ficha de Botín (Objeto Ligero)
    for(const m of S.models.filter(x=>isHob(x)&&x.alive&&!x.carrying)){if(rectDist(m.pos,f)>m.r+1e-9&&!(m.pos.x>=f.x0&&m.pos.x<=f.x1&&m.pos.y>=f.y0&&m.pos.y<=f.y1))continue;   // alguna parte de la peana en el campo
      if(m.fought||m.fired)continue;const o={id:'plunder'+(S.plunder.length+1),plunder:true,heavy:false,pos:{x:m.pos.x,y:m.pos.y},holder:m,noDrop:true};S.plunder.push(o);m.carrying=o;S.emit({e:'plunderToken',id:m.id},'17-p11')}}};
function dropToken(S,m){const o=m.carrying;if(!o)return;let best={x:m.pos.x+m.r,y:m.pos.y};
  for(let i=0;i<16;i++){const an=i*Math.PI/8,p={x:m.pos.x+Math.cos(an)*(m.r+0.01),y:m.pos.y+Math.sin(an)*(m.r+0.01)};if(S.models.every(n=>!n.alive||n===m||G.dist(n.pos,p)>=n.r+0.01)){best=p;break}}
  o.pos=best;o.holder=null;m.carrying=null;S.emit({e:'dropObject',id:m.id},'17-p11')}

// 2. Short Cuts make Long Delays [17-p13-14]: tablero 4'x4'
const isFrodo=m=>m.side==='good'&&/^Frodo/i.test(m.name||'');
const isWraith=m=>m.side==='evil'&&/^Ringwraith/i.test(m.name||'');
const isHobbitG=m=>m.side==='good'&&/^(Frodo|Samwise|Peregrin|Meriadoc)/i.test(m.name||'');
PART.shortCuts={good:['Frodo Baggins','Samwise Gamgee','Peregrin Took','Gildor Inglorion'],evil:['3 Ringwraiths with no additional Might, Will or Fate']};
SC.shortCuts={name:'Atajos que alargan el camino',board:{w:48,h:48},turns:15,
  evaluate(S,when){const fr=S.models.find(isFrodo),ws=S.models.filter(isWraith);
    if(fr&&fr.exited&&fr.exitEdge==='E')return{winner:'good',why:'Frodo escapa por el borde este'};
    if(fr&&!fr.alive&&!fr.exited)return{winner:'evil',why:'Frodo abatido'};
    if(ws.length&&ws.every(m=>!m.alive))return{winner:'good',why:'Los tres Espectros del Anillo han sido abatidos'};
    if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al límite (asunción)'};return null}};
HOOK.shortCuts={
  setup(S){const b=board(S);S.terrain=(S.terrain||[]).concat([{type:'obstacle',kind:'hedge',scalable:true,h:1,a:{x:12,y:0},b:{x:12,y:b.h},elevated:false}],treesOf(SC_TREES));   // seto N-S a 12" del borde oeste; bosque denso
    for(const m of S.models)if(isFrodo(m)){m.ring=true;m.sr=m.sr||{};m.sr['The One Ring']=true}   // Frodo es el Portador [01-p91]
    for(const m of S.models){if(isWraith(m)){m.sentry=true}                                  // los Espectros siguen las reglas de Centinelas
      else if(m.side==='good'){m.sr=m.sr||{};m.sr['Stalk Unseen']=true}}},                   // todos los Buenos: Acechar sin ser visto (los Espectros no ven bien de día)
  exitEdges(S,m){return isFrodo(m)?['E']:[]},
  onRingOn(S,m){ringAlarm(S,m)},
  moveStart(S,sd){
    cryStart(S);
    if(sd==='good'&&!S.alarm)for(const m of S.models.filter(x=>x.alive&&isHobbitG(x))){   // Lost in the Woods: Valor al inicio de su movimiento; si fallan, los mueve el Malvado
      if(!require('./game').courageTestT(S,m,'Perdidos en el bosque',0)){m.ringOpp=true;S.emit({e:'lostInWoods',id:m.id},'17-p14')}}},
  courageMod(S,m){return cryMod(S,m)}};   // el grito: -3 al Valor de todos los Buenos hasta el final del turno

// 3. Buckleberry Ferry [17-p15-16]: tablero 4'x4'
PART.buckleberryFerry={good:['Frodo Baggins','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took'],evil:['3 Ringwraiths with no additional Might, Will or Fate']};
SC.buckleberryFerry={name:'El Transbordador de Gamoburgo',board:{w:48,h:48},turns:15,
  evaluate(S,when){const fr=S.models.find(isFrodo);
    if(fr&&fr.exited&&fr.exitEdge==='E')return{winner:'good',why:'Frodo escapa por el borde este'};
    if(fr&&!fr.alive&&!fr.exited)return{winner:'evil',why:'Frodo abatido'};
    if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al límite (asunción)'};return null}};
HOOK.buckleberryFerry={
  setup(S){S.terrain=(S.terrain||[]).concat([bfRiver()],treesOf(BF_TREES));S.ferry={pos:{x:BF.ferry.x,y:BF.ferry.y},r:BF.ferry.r,movedTurn:0};
    for(const m of S.models)if(isFrodo(m)){m.ring=true;m.sr=m.sr||{};m.sr['The One Ring']=true}
    for(const m of S.models)if(isWraith(m))m.sentry=true;syncBoat(S)},
  exitEdges(S,m){return isFrodo(m)?['E']:[]},
  onRingOn(S,m){ringAlarm(S,m)},
  moveStart(S,sd){cryStart(S);syncBoat(S)},
  courageMod(S,m){return cryMod(S,m)},
  canEnter(S,m,dest,from){if(!isWraith(m)||!from)return true;   // los Nazgûl no pueden entrar en el agua bajo ninguna circunstancia
    const R=BF.river,x0=R.x0-m.r,x1=R.x1+m.r;const ax=from.x,bx=dest.x;if(Math.max(ax,bx)<=x0||Math.min(ax,bx)>=x1)return true;
    return !(Math.min(ax,bx)<x1&&Math.max(ax,bx)>x0&&!onFerry(S,{pos:dest,alive:true}))},   // cualquier parte del recorrido sobre el río queda prohibida
  swimCourage(S,m){return !require('./game').courageTestT(S,m,'Vadear el Brandywine',0)},      // Valor antes de la tirada de Nadar [17-p16]
  swimBank(S,m){return m.pos.x<(BF.river.x0+BF.river.x1)/2?{x:BF.river.x0-m.r-0.01,y:m.pos.y}:{x:BF.river.x1+m.r+0.01,y:m.pos.y}},   // la orilla más cercana
  moveOptions(S,m){if(!S.ferry||!m.alive||S.ferry.movedTurn===S.turn||!onFerry(S,m)||require('./game').isEngaged(S,m))return[];   // el Transbordador solo se mueve con al menos un modelo a bordo
    return[{kind:'scenarioAct',label:'Remar el Transbordador',run(S,mv){rowFerry(S,mv)}}]},
  afterAction(S,m){syncBoat(S)},
  endPhase(S){syncBoat(S)}};
function rowFerry(S,mv){const f=S.ferry;if(!f||f.movedTurn===S.turn)return;f.movedTurn=S.turn;
  const aboard=S.models.filter(x=>onFerry(S,x));if(!aboard.length)return;
  const d=S.rng.d6(),ang=S.decide('ferryHeading',{S,model:mv,dist:d},[0,1,2,3,4,5,6,7].map(i=>i*Math.PI/4));
  let nx=f.pos.x+Math.cos(ang)*d,ny=f.pos.y+Math.sin(ang)*d;nx=Math.min(Math.max(nx,BF.river.x0),BF.river.x1);ny=Math.min(Math.max(ny,f.r),48-f.r);   // el Transbordador se queda en el río
  const dx=nx-f.pos.x,dy=ny-f.pos.y;f.pos={x:nx,y:ny};
  for(const x of aboard){x.pos={x:x.pos.x+dx,y:x.pos.y+dy};x.moved=x.moveAllow;x.moveForgone=true}   // los que van a bordo se mueven con él y no pueden moverse solos
  S.emit({e:'ferryMove',dist:d,to:f.pos},'17-p16');syncBoat(S)}
// 4. The Old Forest [17-p17-18]: tablero 2'x2'
// «Evil: None»: los Árboles (perfil impreso en «The Trees are Alive!») son los únicos modelos del Mal. Posiciones leídas del mapa; peana asumida de 50 mm.
const OF_TREES=[[75,138],[100,122],[165,122],[228,127],[266,130],[322,148],[360,168],[381,113],[112,165],[152,168],[205,145],[238,158],[275,175],[120,200],[178,190],[318,205],[385,205],[145,245],[190,238],[238,238],[278,232],[298,268],[350,232],[85,293],[137,300],[195,305],[243,300],[298,300],[330,300],[105,325],[160,347],[190,350],[245,355],[280,340],[325,345],[380,330],[75,355]].map(([x,y])=>({x:Math.round((x-55)/14.79*10)/10,y:Math.round((y-58)/14.79*10)/10}));
const isTree=m=>m.side==='evil'&&!!m.isOldTree;
const isHobOF=m=>m.side==='good'&&/^(Frodo|Samwise|Meriadoc|Peregrin)/i.test(m.name||'');
PART.oldForest={good:['Frodo Baggins','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took'],evil:[]};
SC.oldForest={name:'El Bosque Viejo',board:{w:24,h:24},turns:15,
  evaluate(S,when){const hb=S.models.filter(isHobOF);
    if(hb.length&&hb.every(m=>m.exited&&m.exitEdge==='E')&&hb.every(m=>m.exitTurn===hb[0].exitTurn))return{winner:'good',why:'Los cuatro Hobbits salen por el este en el mismo turno'};   // «in the same turn»
    if(when==='turnEnd'&&hb.length&&hb.every(m=>m.alive&&m.knockedOut&&m.paralysed))return{winner:'evil',why:'Al final del turno los cuatro Hobbits están inconscientes'};
    if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al límite (asunción)'};return null}};
HOOK.oldForest={
  setup(S){const G2=require('./game'),DPm=require('./deploy');let n=0;
    for(const t of OF_TREES){const m=G2.mkModel(S.models.length+3000+n++,'evil','Tree',{Mv:6,F:2,Sh:5,S:3,D:3,A:1,W:1,C:2,M:0,Wi:0,Fa:0},t.x,t.y,{base:50,kw:['Tree']});   // 6" 2/5+ 3 3 1 1 2 [17-p18]
      m.isOldTree=true;m.noZoC=true;m.treeGo=0;S.models.push(m);if(DPm.nudgeFree)DPm.nudgeFree(S,m)}   // «have no Control Zone»
    S.treeN=0;S.treeTurn=0},
  exitEdges(S,m){return isHobOF(m)?['E']:[]},
  onExit(S,m){m.exitTurn=S.turn},
  cannotMove(S,m){return isTree(m)&&m.treeGo!==S.turn},                       // un Árbol solo se mueve si el Mal lo ha elegido este turno
  moveStart(S,sd){
    if(S.treeTurn!==S.turn){S.treeTurn=S.turn;S.treeN=D6(S);S.emit({e:'treeRoll',dice:S.treeN},'17-p18')}   // «At the start of each turn, the Evil player rolls a D6»
    if(sd!=='evil'||S.treeChosen===S.turn)return;S.treeChosen=S.turn;
    const left=()=>S.models.filter(m=>isTree(m)&&m.alive&&m.treeGo!==S.turn);let k=S.treeN;
    while(k>0&&left().length){const pick=S.decide('treeMove',{S,left:k},[null,...left()]);if(!pick)break;   // hasta tantos árboles como indique el dado
      pick.treeGo=S.turn;pick.moved=0;pick.moveAllow=D6(S);S.emit({e:'treeAwake',id:pick.id,dist:pick.moveAllow},'17-p18');k--}},   // D6" por turno
  finalWound(S,m,by,why){
    if(isTree(m)){m.wounds=m.P0.W;m.treeWoundTurn=S.turn;let f=by&&by.alive?by:null;if(!f){let bd=1e9;for(const n of S.models)if(n.alive&&n.side!==m.side){const d=G.dist(n.pos,m.pos);if(d<bd){bd=d;f=n}}}
      if(f)require('./game').backAwayT(S,m,f,1);S.emit({e:'treeBackAway',id:m.id},'17-p18');return true}   // las Heridas no matan al Árbol: retrocede 1" por cada una (si puede)
    if(isHobOF(m)){m.wounds=1;m.paralysed=true;m.prone=true;m.knockedOut=true;S.emit({e:'knockedOut',id:m.id},'17-p18');return true}   // inconsciente = Paralizar
    return false}};

// 5. Fog on the Barrow-downs [17-p19-20]: tablero 4'x4'
// Túmulos a 12" de una esquina (mapa: (12,12), (36,12), (12,36), (36,36)); huella circular asumida de 2,5" de radio, sólida (se rodea; las peanas la tocan)
const isWight=m=>m.side==='evil'&&/^Barrow-wight/i.test(m.name||'');
const isTom=m=>m.side==='good'&&/^Tom Bombadil/i.test(m.name||'');
const isGold=m=>m.side==='good'&&/^Goldberry/i.test(m.name||'');
const barrowWalls=()=>{const o=[],R=BW.r/Math.cos(Math.PI/16);for(const c of BW.pts)for(let i=0;i<16;i++){const a0=(i-0.5)*Math.PI/8,a1=(i+0.5)*Math.PI/8;   // 16 lados que circunscriben el círculo
  o.push({type:'obstacle',kind:'barrow',scalable:false,h:2,a:{x:c.x+Math.cos(a0)*R,y:c.y+Math.sin(a0)*R},b:{x:c.x+Math.cos(a1)*R,y:c.y+Math.sin(a1)*R},elevated:false})}return o};
const barrowGap=(m)=>Math.min(...BW.pts.map(c=>G.dist(m.pos,c)-BW.r-m.r));
const touchBarrow=m=>barrowGap(m)<=0.06;
PART.fogBarrow={good:['Frodo Baggins','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took','Tom Bombadil','Goldberry'],evil:['4 Barrow-wights']};
SC.fogBarrow={name:'Niebla en los Túmulos',board:{w:48,h:48},turns:15,
  evaluate(S,when){const hb=S.models.filter(isHobbitG),fr=hb.find(isFrodo);
    const out=hb.filter(m=>m.exited&&m.exitEdge==='E');
    if(out.length>=3&&fr&&fr.exited&&fr.exitEdge==='E')return{winner:'good',why:'Tres Hobbits, Frodo incluido, salen por el este'};
    if((S.sacrificed||0)>=2)return{winner:'evil',why:'Dos Hobbits sacrificados'};
    if(fr&&fr.sacrificed)return{winner:'evil',why:'Frodo ha sido sacrificado'};
    if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al límite (asunción)'};return null}};
function koOf(h){return h.koObj||(h.koObj={id:'ko'+h.id,pos:{x:h.pos.x,y:h.pos.y},heavy:false,holder:null,model:h,ko:true})}
function dropKO(S,w){const o=w.carrying;if(!o||!o.ko)return;const h=o.model,OB=require('./game').OB;h.objectModel=false;
  let best=null;for(let i=0;i<16&&!best;i++){const an=i*Math.PI/8,p={x:w.pos.x+Math.cos(an)*(w.r+h.r+0.01),y:w.pos.y+Math.sin(an)*(w.r+h.r+0.01)};   // en contacto con quien lo arrastraba, sin solapar
    if(S.models.every(n=>n===h||!n.alive||G.dist(n.pos,p)>=n.r+h.r+0.001))best=p}
  o.holder=null;w.carrying=null;h.pos=best||{x:w.pos.x+w.r+h.r+0.01,y:w.pos.y};o.pos={x:h.pos.x,y:h.pos.y};S.emit({e:'dropKO',id:w.id,target:h.id},'17-p20')}
function updateSeen(S){if(!S.fogOn&&S.fogOn!==undefined&&S.tomIn)return;const GM=require('./game');
  for(const h of S.models.filter(x=>isHobbitG(x)&&x.alive&&!x.seenWight))for(const w of S.models.filter(x=>isWight(x)&&x.alive&&!x.objectModel)){
    if(G.gap(h,w)<=6+1e-9&&require('./los').los(S,h,w)){h.seenWight=true;S.emit({e:'seenWight',id:h.id,target:w.id},'17-p20');break}}}   // «has seen a Barrow-wight» (a ≤6" con línea de visión)
function callOffer(S,h){if(!isHobbitG(h)||!h.alive||h.paralysed||h.transfixed||!S.fogOn||S.tomCalled!=null||!h.seenWight||h.callTurn===S.turn)return;
  h.callTurn=S.turn;if(!S.decide('callTom',{model:h,S},[false,true]))return;
  const nd=CX(S,'tom4')?4:5,r=D6(S);S.emit({e:'callTom',id:h.id,dice:r,need:nd},'17-p20');if(r>=nd){S.tomCalled=S.turn}}   // 5+: Tom entra al comienzo de la próxima Fase de Movimiento del Bien
function enterHero(S,m){const ys=[4,8,12,16,20,24,28,32,36,40,44];const y=S.decide(isTom(m)?'tomEntry':'goldEntry',{model:m,S},ys);   // el jugador elige el punto del borde oeste
  m.reserve=false;m.alive=true;m.exited=false;m.wounds=m.P0.W;H.enter(S,m,'W',y)}
HOOK.fogBarrow={
  setup(S){S.terrain=(S.terrain||[]).concat(barrowWalls());S.fogOn=true;S.sacrificed=0;S.tomCalled=null;S.tomIn=false;S.goldIn=false;S.goldPending=null;
    for(const m of S.models){if(isTom(m)||isGold(m)){m.alive=false;m.reserve=true;m.exited=false}}},   // Tom y Goldberry llegan más tarde
  cannotSee(S,m,n){return !!S.fogOn&&isHobbitG(m)&&G.gap(m,n)>6+1e-9},   // «Hobbit models can only see up to 6"» (cargas)
  noTarget(S,m,n){return !!S.fogOn&&isHobbitG(m)&&G.gap(m,n)>6+1e-9},    // ...y disparos
  exitEdges(S,m){return isHobbitG(m)?['E']:[]},
  willFree(S,m){return isWight(m)&&m.alive&&barrowGap(m)<=3+1e-9},       // «The Barrow»: a ≤3" de un Túmulo, 1 punto de Voluntad por turno sin gastar
  moveStart(S,sd){updateSeen(S);
    if(sd==='good'){
      if(S.tomCalled!=null&&S.tomCalled<S.turn&&!S.tomIn){const t=S.models.find(isTom);if(t){S.tomIn=true;S.fogOn=false;S.emit({e:'fogLifts'},'17-p20');enterHero(S,t)}}   // al entrar Tom se levanta la niebla
      if(S.goldPending!=null&&S.goldPending<S.turn&&!S.goldIn){const g=S.models.find(isGold);if(g){S.goldIn=true;enterHero(S,g)}}
      for(const h of S.models.filter(isHobbitG))callOffer(S,h)}                                    // también los trabados pueden llamar
    else for(const w of S.models.filter(x=>isWight(x)&&x.alive).sort((a,b)=>a.id-b.id)){          // Sacrifice: empieza su movimiento en contacto con un Túmulo y un Hobbit paralizado
      if(!touchBarrow(w))continue;const hs=S.models.filter(h=>isHobbitG(h)&&h.alive&&h.paralysed&&(G.gap(w,h)<=0.02||(w.carrying&&w.carrying.model===h)));if(!hs.length)continue;
      const tg=hs.length===1?hs[0]:S.decide('sacrificeTarget',{model:w,S},hs);if(!S.decide('sacrifice',{model:w,S,target:tg},[false,true]))continue;
      const nd=CX(S,'sacrifice3')?3:4,r=D6(S);S.emit({e:'sacrificeRoll',id:w.id,target:tg.id,dice:r,need:nd},'17-p20');
      if(r>=nd){if(w.carrying&&w.carrying.model===tg){w.carrying.holder=null;w.carrying=null}tg.objectModel=false;tg.sacrificed=true;S.sacrificed=(S.sacrificed||0)+1;require('./game').removeModel(S,tg,'sacrificado')}}},
  beforeMove(S,m){updateSeen(S);
    if(isHobbitG(m)){if(S.fogOn){const r=D6(S);S.emit({e:'fogRoll',id:m.id,dice:r},'17-p20');if(r===1){m.ringOpp=true;m.noCharge=true;S.emit({e:'fogLost',id:m.id},'17-p20')}}   // 1: lo mueve el Mal, sin hacerle cargar
      callOffer(S,m)}},
  afterAction(S,m){updateSeen(S);
    for(const c of S.models)if(c.carrying&&c.carrying.ko&&c.alive){c.carrying.model.pos={x:c.pos.x,y:c.pos.y};c.carrying.pos={x:c.pos.x,y:c.pos.y}}   // el paralizado viaja con quien lo arrastra
    if(isHobbitG(m))callOffer(S,m);
    if(isWight(m)&&m.alive&&!m.carrying){const OB=require('./game').OB;
      const hs=S.models.filter(h=>isHobbitG(h)&&h.alive&&h.paralysed&&!h.objectModel&&G.dist(m.pos,h.pos)<=m.r+h.r+0.02);
      if(hs.length&&S.decide('pickUp',{model:m,S},[true,false])){const h=hs[0],o=koOf(h);if(OB.canPick(S,m,o)){OB.pickUp(S,m,o);o.heavy=false;h.objectModel=true;S.emit({e:'dragHobbit',id:m.id,target:h.id},'17-p20')}}}},   // «may drag a paralysed Hobbit at full speed»
  onCharge(S,m,t){if(t&&t.carrying&&t.carrying.ko)dropKO(S,t)},                                   // lo suelta de inmediato si lo cargan
  onDeath(S,m){if(m.carrying&&m.carrying.ko)dropKO(S,m)},
  turnStart(S){for(const h of S.models.filter(x=>isHobbitG(x)&&x.alive&&x.knockedOut&&!x.paralysed)){   // se recupera de la parálisis
      const w=h.koObj&&h.koObj.holder;h.knockedOut=false;h.koObj=null;
      if(w){const o=w.carrying;w.carrying=null;if(o)o.holder=null;h.objectModel=false;
        const c=[],old=h.pos;for(const d of [0.5,1])for(let i=0;i<8;i++){const an=i*Math.PI/4,p={x:old.x+Math.cos(an)*d,y:old.y+Math.sin(an)*d};if(p.x>=h.r&&p.y>=h.r&&p.x<=48-h.r&&p.y<=48-h.r&&S.models.every(n=>n===h||!n.alive||G.dist(n.pos,p)>=n.r+h.r+0.001))c.push(p)}
        if(c.length){const q=c.length===1?c[0]:S.decide('placeRecovered',{model:h,S},c);h.pos={x:q.x,y:q.y};S.emit({e:'recoverPlaced',id:h.id},'17-p20')}}}},   // «the Good player may place them within 1"»
  endPhase(S){updateSeen(S);if(S.tomIn&&!S.goldIn&&S.goldPending==null){const r=D6(S);S.emit({e:'goldberryRoll',dice:r},'17-p20');if(r===6)S.goldPending=S.turn}},   // al final de cada turno tras llegar Tom: un 6 natural
  finalWound(S,m){if(!isHobbitG(m))return false;m.wounds=1;m.paralysed=true;m.prone=true;m.knockedOut=true;S.emit({e:'knockedOut',id:m.id},'17-p20');return true}};   // en lugar de morir queda paralizado

// 6. Nazgûl in Bree [17-p21-22]: tablero 4'x4'
const isWr=m=>m.side==='evil'&&/^Ringwraith/i.test(m.name||'');
const isInn=m=>m.side==='good'&&/^(Frodo|Samwise|Meriadoc|Peregrin|Aragorn|Barliman)/i.test(m.name||'');
const isHarry=m=>m.side==='good'&&/^Harry Goatleaf/i.test(m.name||'');
const isHobB=m=>m.side==='good'&&/^(Frodo|Samwise|Meriadoc|Peregrin)/i.test(m.name||'');
const isArag=m=>m.side==='good'&&/^Aragorn/i.test(m.name||'');
PART.nazgulBree={good:['Frodo Baggins','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took','Aragorn – Strider','Barliman Butterbur','Harry Goatleaf'],evil:['4 Ringwraiths on horse with no additional Might, Will or Fate']};
SC.nazgulBree={name:'Nazgûl en Bree',board:{w:48,h:48},turns:15,
  evaluate(S,when){const fr=S.models.find(m=>isFrodo(m)),ar=S.models.find(isArag),out=S.models.filter(m=>isHobB(m)&&!isFrodo(m)&&m.exited&&m.exitEdge==='E');
    if(fr&&fr.exited&&fr.exitEdge==='E'&&ar&&ar.exited&&ar.exitEdge==='E'&&out.length>=2)return{winner:'good',why:'Frodo, Aragorn y al menos dos Hobbits más salen por el este'};
    if(fr&&!fr.alive&&!fr.exited&&!fr.inInn&&!fr.reserve)return{winner:'evil',why:'Frodo abatido'};
    if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al límite (asunción)'};return null}};
function freeSpot(S,m,c,ok){for(let k=0;k<40;k++){const rr=k*0.3;for(let i=0;i<(k?12:1);i++){const an=i*Math.PI/6,p={x:c.x+Math.cos(an)*rr,y:c.y+Math.sin(an)*rr};
    if((!ok||ok(p))&&p.x>=m.r&&p.y>=m.r&&p.x<=48-m.r&&p.y<=48-m.r&&S.models.every(n=>n===m||!n.alive||G.dist(n.pos,p)>=n.r+m.r+0.001))return p}}return c}
function enterAt(S,m,c,side,charge,ok){m.reserve=false;m.alive=true;m.exited=false;m.inInn=false;m.pos=freeSpot(S,m,c,ok);m.moved=0;m.moveAllow=m.P0.Mv;m.noCharge=!charge;if(!S.models.includes(m))S.models.push(m);
  S.emit({e:'arrive',side:m.side,id:m.id,at:m.pos},'17-p22');require('./game').moveGroup(S,side,[m])}
function forceRingOn(S,m){m.ringWorn=true;m.ringJustOn=true;m.invisible=true;S.emit({e:'ringOn',id:m.id,why:'Lure of the Ring'},'17-p22');if(S.scenarioHooks.onRingOn)S.scenarioHooks.onRingOn(S,m)}
function spotCheck(S){if(S.spotted)return;const LOS=require('./los');
  const ws=S.models.filter(m=>isWr(m)&&m.alive).sort((a,b)=>a.id-b.id),gs=S.models.filter(m=>m.side==='good'&&m.alive&&!isHarry(m)).sort((a,b)=>a.id-b.id);
  for(const w of ws)for(const g of gs){if(G.gap(w,g)>12+1e-9)continue;   // «a Good model within 12"»
    if(LOS.los(S,w,g)){S.spotted=true;S.emit({e:'spotted',by:w.id,target:g.id,how:'LOS'},'17-p22');return}
    const r=D6(S);S.emit({e:'spotRoll',id:w.id,target:g.id,dice:r,need:5},'17-p22');if(r>=5){S.spotted=true;S.emit({e:'spotted',by:w.id,target:g.id,how:'dado'},'17-p22');return}}}   // línea obstruida: 5+
HOOK.nazgulBree={
  setup(S){const T=[];for(const h of BREE.houses)T.push(...wallsOf(h,4,'building'));T.push(...wallsOf(BREE.pony,4,'building',{w:2}));   // casas macizas; el Pony con la puerta (2") al oeste
    T.push({type:'obstacle',kind:'wall',scalable:true,h:1,a:{x:BREE.wall.x,y:BREE.wall.y0},b:{x:BREE.wall.x,y:BREE.wall.y1},elevated:false});S.terrain=(S.terrain||[]).concat(T);
    S.spotted=false;S.innOut=false;S.wraithsIn=false;S.mvDone={};
    for(const m of S.models){if(isInn(m)){m.alive=false;m.reserve=true;m.inInn=true;m.pos={x:-10,y:-10};if(isFrodo(m)){m.ring=true;m.sr=m.sr||{};m.sr['The One Ring']=true}}   // dentro del Pony: aún no están en el tablero
      else if(isWr(m)){m.alive=false;m.reserve=true;m.pos={x:-10,y:-10};m.sentry=false}}},
  exitEdges(S,m){return(isHobB(m)||isArag(m))?['E']:[]},
  noMarch(S,h){return h.side==='good'},                                     // «Good models may not declare a Heroic March»
  courageMod(S,m,why){if(why!=='Lure of the Ring')return 0;
    const n=S.models.filter(w=>isWr(w)&&w.alive&&G.gap(m,w)<=12+1e-9).length,friends=S.models.filter(f=>f!==m&&f.alive&&f.side==='good'&&G.touching(f,m)).length;
    return -Math.max(0,n-1)+friends},                                        // -1 por Espectro a 12" tras el primero; +1 por amigo en contacto
  moveStart(S,sd){
    if(sd==='good'&&S.turn===1&&!S.innOut){S.innOut=true;const rem=S.models.filter(m=>m.inInn&&m.reserve);   // los del Pony salen por la puerta en la primera Fase de Movimiento del Bien
      while(rem.length){const m=rem.length===1?rem[0]:S.decide('innOrder',{S},rem);rem.splice(rem.indexOf(m),1);enterAt(S,m,{x:BREE.door.x-m.r-0.02,y:BREE.door.y},'good',true,p=>p.x<=BREE.door.x-m.r)}}
    if(sd==='evil'&&S.turn===1&&!S.wraithsIn){S.wraithsIn=true;const rem=S.models.filter(m=>isWr(m)&&m.reserve);   // los Espectros entran por las puertas y pueden cargar
      while(rem.length){const m=rem.length===1?rem[0]:S.decide('wraithOrder',{S},rem);rem.splice(rem.indexOf(m),1);enterAt(S,m,{x:m.r+0.01,y:BREE.gate.y},'evil',true,p=>p.x>=m.r)}}},
  beforeMove(S,m){
    if(isWr(m)&&S.turn>=2&&!S.spotted){const r=D6(S);S.emit({e:'huntRoll',id:m.id,dice:r},'17-p22');if(r>=4){m.ringOpp=true;S.emit({e:'huntGood',id:m.id},'17-p22')}}   // 1-3 mueve el Mal; 4+ lo mueve el Bien
    if(isFrodo(m)&&m.alive&&!m.ringWorn&&S.innOut){const GM=require('./game');if(!GM.courageTestT(S,m,'Lure of the Ring',0)&&!(CX(S,'frodoLureRr')&&!S.lureRr&&(S.lureRr=true,S.emit({e:'lureReroll',id:m.id},'17-p72'),GM.courageTestT(S,m,'Lure of the Ring',0))))forceRingOn(S,m)}},   // «Lure of the Ring»: si falla, se pone el Anillo
  onRingOn(S,m){if(!isFrodo(m))return;if(!S.spotted){S.spotted=true;S.emit({e:'spotted',by:m.id,how:'Anillo'},'17-p22')}   // los Héroes quedan avistados al instante
    for(const w of S.models.filter(x=>isWr(x)&&x.alive).sort((a,b)=>a.id-b.id)){if(S.decide('wraithChase',{model:w,S},[true,false]))moveToward(S,w,m,w.P.Mv)}},   // cada Espectro puede moverse hacia Frodo
  afterMove(S,sd){const t=(S.mvDone[S.turn]=S.mvDone[S.turn]||{});t[sd]=true;if(t.good&&t.evil)spotCheck(S)}};   // «after both sides have moved»

// ===== Escenario 7: Weathertop [17-p23-24] =====
const WT={c:{x:12,y:12},R:6};
const isRW=m=>m.side==='evil'&&/^(Ringwraith|The Witch-king)/i.test(m.name||'');
PART.weathertop={good:['Frodo Baggins','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took','Aragorn – Strider'],evil:['The Witch-king of Angmar with Morgul Blade','4 Ringwraiths, each with no additional Might, Will or Fate']};
SC.weathertop={name:'Weathertop',board:{w:24,h:24},turns:15,
  evaluate(S,when){const fr=S.models.find(m=>isFrodo(m));
    if(fr&&!fr.alive)return{winner:'evil',why:'Frodo abatido'};
    const rw=S.models.filter(isRW);if(rw.length&&rw.every(m=>!m.alive))return{winner:'good',why:'Todos los Espectros del Anillo abatidos'};
    if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al límite (asunción)'};return null}};
function edgeSpot(S,m,ang){const rr=WT.R+m.r+0.001;for(let k=0;k<=90;k++)for(const sg of(k?[1,-1]:[1])){const a=ang+sg*k*Math.PI/180*2,p={x:WT.c.x+Math.cos(a)*rr,y:WT.c.y+Math.sin(a)*rr};
    if(p.x>=m.r&&p.y>=m.r&&p.x<=24-m.r&&p.y<=24-m.r&&S.models.every(n=>n===m||!n.alive||G.dist(n.pos,p)>=n.r+m.r+0.001))return p}return null}
function aragornArrives(S,how){const m=S.models.find(isArag);if(!m||!m.reserve||S.aragIn)return;
  const angs=[0,1,2,3,4,5,6,7].map(i=>i*Math.PI/4),a=S.decide('aragornEntry',{model:m,S},angs),p=edgeSpot(S,m,a)||edgeSpot(S,m,a+Math.PI);if(!p)return;
  S.aragIn=true;m.reserve=false;m.alive=true;m.pos=p;m.moved=m.moveAllow=m.P0.Mv;m.noCharge=true;if(!S.models.includes(m))S.models.push(m);
  S.emit({e:'arrive',side:'good',id:m.id,at:p,how},'17-p24')}
HOOK.weathertop={
  setup(S){S.aragIn=false;S.cryUsed=false;S.aragAuto=null;
    for(const m of S.models){if(isArag(m)){m.alive=false;m.reserve=true;m.pos={x:-10,y:-10}}   // Aragorn no se despliega
      if(m.side==='good'&&/^(Samwise|Meriadoc|Peregrin|Aragorn)/i.test(m.name||''))m.flaming=true;   // Aragorn, Merry, Pippin y Sam llevan antorchas
      if(isArag(m))m.missile='Flaming brand'}},
  courageMod(S,m){return cryMod(S,m)},
  moveStart(S,sd){if(sd!=='evil'||S.cryUsed||S.cryChecked===S.turn)return;S.cryChecked=S.turn;   // Grito de los Nazgûl: una vez por partida
    if(S.decide('cryNazgul',{S,side:'evil'},[false,true])){S.cryUsed=true;S.cryTurn=S.turn;S.emit({e:'cryNazgul'},'17-p24');if(!S.aragIn)S.aragAuto=S.turn+1}},   // si Aragorn aún no ha llegado, llega automáticamente el turno siguiente
  afterMove(S,sd){if(sd!=='good'||S.turn<2||S.aragIn)return;   // desde el segundo turno, al final de cada Fase de Movimiento del Bien
    if(S.aragAuto!=null&&S.turn>=S.aragAuto){aragornArrives(S,'grito');return}
    const nd=CX(S,'aragorn3')?3:CX(S,'aragorn5')?5:4,r=D6(S);S.emit({e:'aragornRoll',dice:r,need:nd},'17-p24');if(r>=nd)aragornArrives(S,'dado')},
  retreatInstead(S,l,winners){if(!isRW(l))return null;   // un Espectro que pierde el Duelo contra un modelo con antorcha retrocede D6" directamente alejándose de él
    const bs=winners.filter(w=>w.alive&&w.flaming&&w.side==='good'&&G.touching(w,l)).sort((a,b)=>G.gap(l,a)-G.gap(l,b));if(!bs.length)return null;
    const d=D6(S);S.emit({e:'brandRetreatRoll',id:l.id,by:bs[0].id,dice:d},'17-p24');return{by:bs[0],D:d}}};
// ===== Escenario 8: Flight to the Ford [17-p25-26] =====
const FF={x0:36,x1:42,y0:21,y1:27};   // el Bruinen: 6" de ancho a 6" del borde este; el vado: 6" de ancho en el centro del río [17-p26]
const FF_TREES=[[170,72],[112,92],[148,105],[235,95],[240,150],[207,150],[163,143],[134,153],[215,195],[250,185],[222,225],[188,200],[125,220],[145,265],[120,290],[155,310],[118,340],[170,345],[195,345],[228,310],[262,275],[215,380],[255,380],[160,380],[110,358],[280,235],[115,190]]
  .map(([x,y])=>({x:+((x-55)/7.4).toFixed(1),y:+(48-(y-57)/7.4).toFixed(1)}));   // posiciones aproximadas leídas del mapa (el libro solo pide «árboles, setos y maleza»)
const ffPoly=(y0,y1)=>[[FF.x0,y0],[FF.x1,y0],[FF.x1,y1],[FF.x0,y1]];
const ffDeep=(y0,y1)=>({type:'difficult',kind:'water',deep:true,poly:ffPoly(y0,y1),c:{x:39,y:(y0+y1)/2},r:Math.hypot(3,(y1-y0)/2)});
const ffFord=()=>({type:'difficult',kind:'ford',cavOnly:true,poly:ffPoly(FF.y0,FF.y1),c:{x:39,y:24},r:Math.hypot(3,3)});
const inRiver=m=>m.pos.x+m.r>FF.x0&&m.pos.x-m.r<FF.x1;
const inFordOnly=(p,r)=>p.y-r>=FF.y0-1e-9&&p.y+r<=FF.y1+1e-9;
const isArwen=m=>m.side==='good'&&/^Arwen/i.test(m.name||'');
const isNaz=m=>m.side==='evil'&&/^(Ringwraith|The Witch-king)/i.test(m.name||'');
PART.flightFord={good:['Frodo Baggins','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took','Aragorn – Strider','Arwen Undómiel on Asfaloth'],evil:['The Witch-king of Angmar on horse','8 Ringwraiths on horse, each with no additional Might, Will or Fate']};
SC.flightFord={name:'Huida al Vado',board:{w:48,h:48},turns:15,
  evaluate(S,when){if(when==='immediate')return null;   // si los dos cumplen su objetivo en el mismo turno es empate: se decide al final del turno
    const fr=S.models.find(isFrodo),fSlain=!!fr&&!fr.alive&&!fr.exited&&!fr.reserve,naz=S.models.filter(isNaz),aSlain=naz.length>0&&naz.every(m=>!m.alive&&!m.exited&&!m.reserve);
    if(fSlain&&aSlain)return{winner:'draw',why:'Ambos objetivos en el mismo turno'};
    if(fSlain)return{winner:'evil',why:'Frodo abatido'};if(aSlain)return{winner:'good',why:'Los nueve Espectros abatidos'};
    if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al límite (asunción)'};return null}};
function ffRelease(S){S.bruinenOn=true;const gone=S.models.filter(m=>m.alive&&inRiver(m));S.emit({e:'bruinenUnleashed',victims:gone.map(m=>m.id)},'17-p26');
  const GMx=require('./game');for(const m of gone){if(m.passengers)for(const q of m.passengers)if(q.alive&&q.riding)GMx.removeModelT(S,q,'Bruinen');GMx.removeModelT(S,m,'Bruinen')}   // los de la corriente (buenos y malos) son retirados como bajas
  if(S.ffFord)S.ffFord.cavOnly=false}   // el vado pasa a ser terreno difícil para todos; el río, infranqueable
function ffOffer(S){if(S.bruinenReady&&!S.bruinenOn&&S.decide('bruinenRelease',{S,side:'good'},[false,true]))ffRelease(S)}
function ffSteps(S){if(S.stepped!=null)return;const a=S.models.find(m=>isArwen(m)&&m.alive);if(a&&inRiver(a)){S.stepped=S.turn;S.emit({e:'asfalothInRiver'},'17-p26')}}
function ffArrive(S,m,rollD){const edge=S.decide('ffEdge',{model:m,S},['N','S']);const xs=[3,8,13,18,23,28,33].filter(x=>x+m.r<=FF.x0);const pt=S.decide('ffPoint',{model:m,S},xs);
  m.reserve=false;m.alive=true;m.exited=false;m.wounds=m.P0.W;const mv=m.P0.Mv;m.P0.Mv=rollD+4;try{H.enter(S,m,edge,pt)}finally{m.P0.Mv=mv}}   // Refuerzos: entra y mueve D6+4"
HOOK.flightFord={
  setup(S){S.stepped=null;S.bruinenReady=false;S.bruinenOn=false;S.goodIn=false;
    S.ffFord=ffFord();S.terrain=(S.terrain||[]).concat([ffDeep(0,FF.y0),ffDeep(FF.y1,48),S.ffFord],treesOf(FF_TREES));
    const nz=S.models.filter(isNaz).sort((a,b)=>a.id-b.id);
    nz.forEach((m,i)=>{m.will=m.P.Wi=m.P0.Wi=(i===0?(CX(S,'wk4will')?4:5):3);if(i>=5){m.alive=false;m.reserve=true;m.pos={x:-10,y:-10}}});   // el Rey Brujo y cuatro Espectros empiezan desplegados; los otros cuatro llegan después
    for(const m of S.models){if(m.side!=='good')continue;
      if(/^(Frodo|Samwise|Aragorn)/i.test(m.name||'')){m.might=0;if(m.P)m.P.M=0;if(m.P0)m.P0.M=0}
      if(isFrodo(m)){m.fate=0;if(m.P)m.P.Fa=0;if(m.P0)m.P0.Fa=0}
      if(isArwen(m))m.powers=(m.powers||[]).filter(p=>!/Wrath of Bruinen/i.test(p.name||''));
      if(/^(Samwise|Meriadoc|Peregrin|Aragorn)/i.test(m.name||'')){m.alive=false;m.reserve=true;m.pos={x:-10,y:-10}}}},   // entran por el borde oeste durante el primer turno
  gameStart(S){const a=S.models.find(isArwen),f=S.models.find(isFrodo);
    if(a&&f&&a.cav&&a.mount){f.riding=true;f.inHowdah=true;f.cavRide=true;f.beastId=a.id;f.pos={x:a.pos.x,y:a.pos.y};a.passengers=[f];S.emit({e:'passengerMount',id:f.id,cav:a.id,res:'start'},'17-p26')}},   // Frodo empieza de Pasajero sobre Asfaloth
  fortified(S,m){return m.side==='good'&&m.alive&&m.pos.x>=FF.x1},   // Protección de Imladris: en la orilla este cuentan con Fortificar el Espíritu aunque no tengan Voluntad
  turnStart(S){for(const m of S.models)m.collapse=false;
    if(S.stepped!=null&&S.turn>S.stepped&&!S.bruinenReady&&!S.bruinenOn){const r=D6(S);S.emit({e:'bruinenRoll',dice:r,need:4},'17-p26');if(r>=4){S.bruinenReady=true;S.emit({e:'bruinenReady'},'17-p26')}}},
  moveStart(S,sd){
    if(sd==='good'){ffSteps(S);ffOffer(S);
      if(S.turn===1&&!S.goodIn){S.goodIn=true;const rem=S.models.filter(m=>m.side==='good'&&m.reserve);
        while(rem.length){const m=rem.length===1?rem[0]:S.decide('ffEntryOrder',{S},rem);rem.splice(rem.indexOf(m),1);
          const ys=[4,10,16,22,28,34,40,44];const y=S.decide('ffEntry',{model:m,S},ys);m.reserve=false;m.alive=true;m.exited=false;H.enter(S,m,'W',y)}}}},
  beforeMove(S,m){if(!isNaz(m)||!m.cav||m.rollTurn===S.turn)return;m.rollTurn=S.turn;   // caballos exhaustos: D6+4" por turno
    let d=D6(S);S.emit({e:'horseRoll',id:m.id,dice:d},'17-p26');if(CX(S,'horseRr')&&S.decide('horseReroll',{S,model:m,dice:d,side:'evil'},[false,true])){d=D6(S);S.emit({e:'horseRoll',id:m.id,dice:d,reroll:true},'17-p71')}   // campa\u00f1a: repiten el D6
    m.moveAllow=d+4;m.collapse=(d===6)},
  afterAction(S,m){ffSteps(S);
    if(m.collapse&&m.alive&&m.cav&&m.moved>1e-9){m.collapse=false;S.emit({e:'horseCollapse',id:m.id},'17-p26');require('./game').thrownRiderT(S,m)}   // con un 6 el caballo se desploma tras mover: Jinete Arrojado
    if(m.side==='good')ffOffer(S)},
  afterMove(S,sd){ffSteps(S);
    if(sd==='good'){ffOffer(S);return}
    if(S.turn<2)return;   // desde el segundo turno, tirada por cada Espectro que aún no ha llegado
    for(const m of S.models.filter(x=>isNaz(x)&&x.reserve).sort((a,b)=>a.id-b.id)){const r=D6(S);S.emit({e:'reinforceRoll',id:m.id,dice:r,need:4},'17-p26');
      if(r===1){m.reserve=false;m.alive=true;require('./game').removeModelT(S,m,'accidente en el viaje')}
      else if(r>=4){const d=D6(S);S.emit({e:'horseRoll',id:m.id,dice:d},'17-p26');m.rollTurn=S.turn;ffArrive(S,m,d);if(d===6&&m.alive&&m.cav&&m.moved>1e-9){S.emit({e:'horseCollapse',id:m.id},'17-p26');require('./game').thrownRiderT(S,m)}}}},
  canEnter(S,m,dest,from){if(!S.bruinenOn||!from)return true;   // tras el Bruinen el río es infranqueable (solo el vado es transitable)
    const L=Math.hypot(dest.x-from.x,dest.y-from.y),n=Math.max(1,Math.ceil(L/0.25));
    for(let k=1;k<=n;k++){const p={x:from.x+(dest.x-from.x)*k/n,y:from.y+(dest.y-from.y)*k/n};if(p.x+m.r>FF.x0&&p.x-m.r<FF.x1&&!inFordOnly(p,m.r))return false}return true},
  swimBank(S,m){return m.pos.x<(FF.x0+FF.x1)/2?{x:FF.x0-m.r-0.01,y:m.pos.y}:{x:FF.x1+m.r+0.01,y:m.pos.y}}};
// ===== Escenario 10: Wargs in the Night [17-p29-30] =====
const isWW=m=>m.side==='evil'&&/^Wild Wargs?$/i.test(m.name||'');
const wgDead=S=>S.models.filter(m=>m.side==='good'&&!m.alive&&!m.reserve).length;   // miembros de la Compañía abatidos (asunción: Bill el Poni cuenta como miembro)
PART.wargsNight={good:['Frodo Baggins with Sting and Mithril Coat','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took','Gandalf the Grey','Aragorn – Strider with bow','Legolas Greenleaf','Gimli, son of Glóin','Boromir of Gondor with shield','Bill the Pony'],evil:['Wild Warg Chieftain','18 Wild Wargs']};
SC.wargsNight={name:'Wargs in the Night',board:{w:48,h:48},turns:30,
  evaluate(S,when){const n=wgDead(S),fr=S.models.find(isFrodo),fd=fr&&!fr.alive;
    if(n>=5)return{winner:'evil',why:'Cinco miembros de la Compañía abatidos'};
    if(S.priorityEnd||when==='final')return fd?{winner:'draw',why:'Frodo ha muerto: lo mejor para el Bien es el empate'}:{winner:'good',why:S.priorityEnd?'Prioridad empatada desde el turno 11: la partida termina':'Fin de la partida sin cinco bajas (asunción: tope de turnos)'};
    return null}};
HOOK.wargsNight={
  setup(S){S.wgQueue=[];for(const m of S.models)if(m.side==='evil'){m.sr=Object.assign(m.sr||{},{Fearless:true});if(m.P0)m.P0.sr=m.sr}},   // Fearless para todo el Mal
  turnStart(S){S.wgQueue=S.models.filter(m=>isWW(m)&&!m.alive&&!m.reserve).sort((a,b)=>a.id-b.id)},   // «previously slain»: los abatidos antes de este turno
  priorityDrawn(S){if(S.turn>=11){S.priorityEnd=true;S.emit({e:'priorityEnd',turn:S.turn},'17-p29')}},   // desde el turno 11, si la Prioridad se empata la partida termina de inmediato
  afterMove(S,sd){if(sd!=='evil')return;const q=S.wgQueue||[];S.wgQueue=[];
    for(const m of q){const side=S.priority||'evil';if(!S.decide('wargEnter',{model:m,S,side},[true,false]))continue;   // «may enter»
      const edge=S.decide('wargEdge',{model:m,S,side},['N','E','S','W']),pt=S.decide('wargPoint',{model:m,S,side},[6,12,18,24,30,36,42]);   // el jugador con Prioridad elige el borde de cada Warg
      m.reserve=false;m.alive=true;m.exited=false;m.wounds=m.P0.W;m.prone=false;m.fled=false;H.enter(S,m,edge,pt)}}};
// ===== Escenario 11: The Gates of Moria [17-p31-32] =====
const GM_TREES=[[100,65],[140,75],[135,100],[265,70],[270,92],[213,130],[190,160],[215,195],[232,227],[250,215],[207,183]].map(([x,y])=>({x:+((x-40)/10.83).toFixed(1),y:+(24-(y-40)/10.83).toFixed(1)}));   // posiciones aproximadas del mapa (el libro pide «algún árbol y rocas»)
const gmPool=()=>({type:'difficult',kind:'water',deep:false,needFlag:'poolDiff',poly:GM_POOL,c:{x:5.3,y:6},r:9});   // difícil para el Bien solo tras un 2-5 (poolDiff=turno)
const inPool=(S,m)=>{const f=(S.terrain||[]).find(x=>x.isPool);return !!f&&G.featHit(f,m.pos.x,m.pos.y,m.r-1e-9)};
const isWatcher=m=>m.side==='evil'&&/Watcher/i.test(m.name||'');
const gmSlain=S=>S.models.filter(m=>m.side==='good'&&!m.alive&&!m.exited&&!m.reserve).length;
PART.gatesMoria={good:['Frodo Baggins with Sting and Mithril Coat','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took','Gandalf the Grey','Aragorn – Strider with bow','Legolas Greenleaf','Gimli, son of Glóin','Boromir of Gondor with shield'],evil:['The Watcher in the Water']};
SC.gatesMoria={name:'The Gates of Moria',board:{w:24,h:24},turns:30,
  evaluate(S,when){const fr=S.models.find(isFrodo),esc=S.models.filter(m=>m.side==='good'&&m.exited&&m.exitEdge==='E');
    if(fr&&!fr.alive&&!fr.exited)return{winner:'evil',why:'Frodo abatido: el Mal gana automáticamente'};
    if(gmSlain(S)>=5)return{winner:'evil',why:'Cinco o más modelos del Bien abatidos'};
    if(esc.length>=5&&fr&&fr.exited)return{winner:'good',why:'Cinco miembros, Frodo incluido, escapan por las puertas'};
    if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al límite (asunción)'};return null}};
HOOK.gatesMoria={
  setup(S){const pool=gmPool();pool.isPool=true;S.terrain=(S.terrain||[]).concat([pool],treesOf(GM_TREES));
    for(const m of S.models)if(isWatcher(m)){m.sr=Object.assign({},m.sr);delete m.sr['Dragged to the Depths'];delete m.sr['From the Deep'];m._wInit=true}},   // aguas poco profundas: sin Arrastrado a las Profundidades; el Watcher se despliega (no llega por Prioridad)
  priority(S){return S.turn===1?'evil':null},   // el Mal tiene la Prioridad en el primer turno
  noMagic(S,m){return S.turn===1&&m.side==='good'},   // el Bien no usa Poderes Mágicos el primer turno
  noHeroic(S,h,ph){return S.turn===1&&h.side==='good'&&(ph==='move'||ph==='shoot')},   // ni declara Movimiento o Disparo Heroico
  exitEdges(S,m){return m.side==='good'?['E']:[]},
  exitOk(S,m,e){return e==='E'&&Math.abs(m.pos.y-GM_GATE.y)+m.r<=GM_GATE.half+1e-9},   // solo por las puertas
  cannotMove(S,m){return m.poolStuck===S.turn},
  moveStart(S,sd){if(sd!=='good')return;   // «each time a Good model starts its Move within the Pool»
    for(const m of S.models.filter(x=>x.alive&&x.side==='good'&&inPool(S,x)).sort((a,b)=>a.id-b.id)){const d=D6(S),mod=/^Legolas/i.test(m.name||'')?1:0,t=Math.min(6,d+mod);
      S.emit({e:'poolRoll',id:m.id,dice:d,mod,res:t<=1?'prone':t>=6?'free':'difficult'},'17-p32');
      if(t<=1){m.prone=true;m.poolStuck=S.turn;m.noCharge=true}else if(t<=5)m.poolDiff=S.turn}},
  afterWound(S,m,by,why,n){if(!isWatcher(m)||!by||!by.alive)return;   // «retreat D3" away from the model that wounded it» (dirección: la elige su controlador, backAwayDir)
    const G2=require('./game'),eng=G2.engagedWithT(S,m).length>0,d=D6(S),D=Math.ceil(d/2);S.emit({e:'watcherRetreat',id:m.id,by:by.id,dice:d,dist:D,final:false},'17-p32');G2.backAwayT(S,m,by,D);
    if(S.phase==='shoot'&&eng)for(let k=0;k<3&&G2.engagedWithT(S,m).length;k++)G2.backAwayT(S,m,G2.engagedWithT(S,m)[0],1)},   // los Disparos en combate lo obligan a salir del combate
  finalWound(S,m,by,why){if(!isWatcher(m))return false;   // no puede morir: retrocede D6"
    m.wounds=1;const G2=require('./game'),d=D6(S);S.emit({e:'watcherRetreat',id:m.id,by:by&&by.id,dice:d,dist:d,final:true},'17-p32');const eng=G2.engagedWithT(S,m).length>0;if(by&&by.alive)G2.backAwayT(S,m,by,d);
    if(S.phase==='shoot'&&eng)for(let k=0;k<3&&G2.engagedWithT(S,m).length;k++)G2.backAwayT(S,m,G2.engagedWithT(S,m)[0],1);return true}};
// ===== Escenario 12: Balin's Tomb [17-p33-34] =====
const isGobW=m=>m.side==='evil'&&/^Moria Goblin Warrior/i.test(m.name||'');
const isTroll=m=>m.side==='evil'&&/^Cave Troll/i.test(m.name||'');
const btSlain=S=>S.models.filter(m=>m.side==='good'&&!m.alive&&!m.reserve).length;
PART.balinTomb={good:['Frodo Baggins with Sting and Mithril Coat','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took','Gandalf the Grey','Aragorn – Strider with bow','Legolas Greenleaf','Gimli, son of Glóin','Boromir of Gondor with shield'],evil:['2 Moria Goblin Captains','24 Moria Goblins: 8 with shield, 8 with spear, 8 with Orc bow','1 Cave Troll with two-handed hammer and Troll chain']};
SC.balinTomb={name:"Balin's Tomb",board:{w:24,h:24},turns:10,
  evaluate(S,when){const fr=S.models.find(isFrodo);
    if(fr&&!fr.alive)return{winner:'evil',why:'Frodo abatido: el Mal gana automáticamente'};
    if(btSlain(S)>=5)return{winner:'evil',why:'Cinco o más modelos del Bien abatidos'};
    if(when==='final'){const al=S.models.filter(m=>m.side==='good'&&m.alive).length;return al>=5&&fr&&fr.alive?{winner:'good',why:'Al final de los 10 turnos sobreviven al menos cinco miembros, Frodo incluido'}:{winner:'evil',why:'Menos de cinco miembros con vida'}}
    return null}};
function btEnter(S,m,c,ok){m.reserve=false;m.alive=true;m.exited=false;m.wounds=m.P0.W;m.prone=false;m.fled=false;
  let pos=null;for(let k=0;k<60&&!pos;k++){const rr=k*0.3;for(let i=0;i<(k?12:1)&&!pos;i++){const an=i*Math.PI/6,p={x:c.x+Math.cos(an)*rr,y:c.y+Math.sin(an)*rr};
    if(p.x>=m.r&&p.y>=m.r&&p.x<=((S.board&&S.board.w)||24)-m.r&&p.y<=((S.board&&S.board.h)||24)-m.r&&(!ok||ok(p))&&S.models.every(n=>n===m||!n.alive||G.dist(n.pos,p)>=n.r+m.r+0.001))pos=p}}
  m.pos=pos||c;m.moved=0;m.moveAllow=m.P0.Mv;m.noCharge=false;if(!S.models.includes(m))S.models.push(m);   // pueden cargar el turno que llegan
  S.emit({e:'arrive',side:m.side,id:m.id,at:m.pos},'17-p33');require('./game').moveGroup(S,m.side,[m])}
HOOK.balinTomb={
  setup(S){S.terrain=(S.terrain||[]).concat(wallsOf(BT_TOMB,1,'tomb').map(o=>Object.assign(o,{scalable:true})),wallsOf({x0:BT_WELL.x-BT_WELL.r,x1:BT_WELL.x+BT_WELL.r,y0:BT_WELL.y-BT_WELL.r,y1:BT_WELL.y+BT_WELL.r},1,'well'),...BT_PILLARS.map(q=>btPoly(q,0.91*Math.SQRT2,4)));
    for(const m of S.models)if(isTroll(m)){m.isTroll=true;m.alive=false;m.reserve=true;m.pos={x:-10,y:-10}}},   // el Trol llegará más tarde
  moveThrough(S,m){return m.isTroll&&m.trollTurn===S.turn?/^Goblin$/i:null},   // durante el turno que entra, puede «atravesar» Trasgos amigos
  moveStart(S,sd){if(sd!=='evil'||S.turn!==4)return;const t=S.models.find(m=>isTroll(m)&&m.reserve);if(!t)return;   // cuarta Fase de Movimiento del Mal
    if(!S.decide('trollEnter',{model:t,S,side:'evil'},[true,false]))return;
    t.trollTurn=S.turn;btEnter(S,t,{x:BT_DOOR.x,y:t.r+0.01},p=>Math.abs(p.x-BT_DOOR.x)<=BT_DOOR.half)},
  afterMove(S,sd){if(sd!=='evil')return;   // La Marea de Trasgos: al final de cada Fase de Movimiento del Mal
    const q=S.models.filter(m=>isGobW(m)&&!m.alive&&!m.reserve&&!m.exited).sort((a,b)=>a.id-b.id);
    const cap={trapW:1,trapE:1,well:2};
    for(const m of q){const o=[];for(const t of BT_TRAP)if(cap[t.id]>0&&!btTrapOn(S,t))o.push(t.id);if(cap.well>0)o.push('well');o.push('door');o.push('no');
      const ch=S.decide('goblinTide',{model:m,S,side:'evil'},o);if(ch==='no'||!ch)continue;
      if(cap[ch]!=null)cap[ch]--;
      const c=ch==='door'?{x:BT_DOOR.x,y:m.r+0.01}:ch==='well'?{x:BT_WELL.x,y:BT_WELL.y}:BT_TRAP.find(t=>t.id===ch);
      const ok=ch==='door'?(p=>Math.abs(p.x-BT_DOOR.x)<=BT_DOOR.half):ch==='well'?(p=>G.dist(p,BT_WELL)>=BT_WELL.r+m.r+0.01):(p=>true);
      S.emit({e:'goblinTide',id:m.id,via:ch},'17-p33');btEnter(S,m,c,ok)}}};
  // ===== Escenario 13: Escape from Dwarrowdelf [17-p35] =====
  PART.dwarrowdelf={good:['Frodo Baggins with Sting and Mithril Coat','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took','Gandalf the Grey','Aragorn \u2013 Strider with bow','Legolas Greenleaf','Gimli, son of Gl\u00f3in','Boromir of Gondor with shield'],evil:['2 Moria Goblin Captains','24 Moria Goblins: 8 with shield, 8 with spear, 8 with Orc bow','1 Cave Troll with two-handed hammer and Troll chain']};
  SC.dwarrowdelf={name:'Escape from Dwarrowdelf',board:{w:36,h:24},turns:30,
    evaluate(S,when){const fr=S.models.find(isFrodo),esc=S.models.filter(m=>m.side==='good'&&m.exited&&m.exitEdge==='E');
      if(fr&&!fr.alive&&!fr.exited)return{winner:'evil',why:'Frodo abatido: el Mal gana autom\u00e1ticamente'};
      if(gmSlain(S)>=5)return{winner:'evil',why:'Cinco o m\u00e1s modelos del Bien abatidos'};
      if(esc.length>=5&&fr&&fr.exited)return{winner:'good',why:'Cinco miembros, Frodo incluido, escapan por el borde este'};
      if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al l\u00edmite (asunci\u00f3n)'};return null}};
  const dwFall=S=>{for(const m of S.models.filter(x=>x.alive&&!x.reserve&&!x.exited&&x.pos&&!x.riding&&!x.passenger)){if(!dwOn(m.pos,m.r)){S.emit({e:'dwFall',id:m.id},'17-p35');require('./game').removeModelT(S,m,'Cae a las profundidades de Moria')}}};
  HOOK.dwarrowdelf={
    setup(S){for(const m of S.models)if(m.side==='evil'){m.alive=false;m.reserve=true;m.pos={x:-10,y:-10}}
      S.models.filter(m=>m.side==='good').sort((a,b)=>a.id-b.id).forEach((m,i)=>{m.pos={x:0.5+(i%6),y:16.5+Math.floor(i/6)}});if(CX(S,'evilChasm'))dwPlaceChasm(S,6)},   // dos filas de peanas sobre la pasarela de 2" de ancho (el Mal no despliega: llega con la Persecuci\u00f3n de Trasgos
    exitEdges(S,m){return m.side==='good'?['E']:[]},
    exitOk(S,m,e){return e==='E'&&dwOn(m.pos,m.r)&&m.pos.y>=11-m.r&&m.pos.y<=18+m.r},   // solo por la pasarela este
    afterAction(S,m){dwFall(S)},
    hazard(S,m,dest){return m.side==='good'||m.side==='evil'?!dwOn(dest,m.r):false},   // destino fuera de las pasarelas = caída mortal (para el autoaprendizaje)
    priorityDrawn(S){   // empate de Prioridad: el Mal puede colocar una Marca de Abismo
      if(CX(S,'noChasm4')&&S.turn<=4)return;   // campa\u00f1a: no se colocan Marcas de Abismo durante los cuatro primeros turnos
      dwPlaceChasm(S,0)},
    afterMove(S,sd){dwFall(S);if(sd!=='evil')return;   // Persecuci\u00f3n de Trasgos: al final de cada Fase de Movimiento del Mal
      const pool=S.models.filter(m=>m.side==='evil'&&!m.alive&&!m.exited);let budget=S.rng.d6();S.emit({e:'pursuitRoll',dice:budget},'17-p35');const chosen=[];
      for(;;){const o=pool.filter(m=>!chosen.includes(m)&&dwWeight(m)<=budget);if(!o.length)break;
        const id=S.decide('pursuitPick',{S,side:'evil',budget},o.map(m=>m.id));const m=o.find(x=>x.id===id)||o[0];chosen.push(m);budget-=dwWeight(m)}
      if(!chosen.length)return;const e=S.rng.d6();let c,ok;
      if(e===1){c={x:0.6,y:17};ok=p=>dwIn(p,DW_SEC[0])}else if(e<=5){c={x:35.4,y:14.5};ok=p=>dwIn(p,DW_SEC[5])}
      else{const free=DW_SEC.map((q,i)=>i).filter(i=>!S.models.some(n=>n.alive&&!n.reserve&&n.side==='good'&&n.pos&&rectDist(n.pos,DW_SEC[i])<n.r-1e-9));
        if(!free.length){S.emit({e:'pursuit',edge:'none',n:0},'17-p35');return}
        const w=S.decide('pursuitWalk',{S,side:'evil'},free);const q=DW_SEC[free.includes(w)?w:free[0]];c={x:(q.x0+q.x1)/2,y:(q.y0+q.y1)/2};ok=p=>dwIn(p,q)}
      S.emit({e:'pursuit',edge:e===1?'W':e<=5?'E':'walkway',dice:e,n:chosen.length},'17-p35');
      for(const m of chosen)btEnter(S,m,c,p=>ok(p))}};
    // ===== Escenario 14: The Bridge of Khazad-dûm [17-p37-38] =====
  PART.bridgeKhazad={good:['Frodo Baggins with Sting and Mithril Coat','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took','Gandalf the Grey','Aragorn \u2013 Strider with bow','Legolas Greenleaf','Gimli, son of Gl\u00f3in','Boromir of Gondor with shield'],evil:['The Balrog','2 Moria Goblin Captains','24 Moria Goblins: 8 with shield, 8 with spear, 8 with Orc bow']};
  SC.bridgeKhazad={name:'The Bridge of Khazad-d\u00fbm',board:{w:48,h:48},turns:30,
    evaluate(S,when){const fr=S.models.find(isFrodo),esc=S.models.filter(m=>m.side==='good'&&m.exited&&m.exitEdge==='E'),br=S.bridge&&S.bridge.destroyed;
      if(fr&&!fr.alive&&!fr.exited)return{winner:'evil',why:'Frodo abatido: el Mal gana autom\u00e1ticamente'};
      if(gmSlain(S)>=5)return{winner:'evil',why:'Cinco o m\u00e1s modelos del Bien abatidos'};
      if(esc.length>=5&&fr&&fr.exited)return br?{winner:'good',why:'Cinco miembros, Frodo incluido, escapan por las escaleras y el puente est\u00e1 destruido'}:{winner:'evil',why:'Escapan cinco, pero el puente no ha sido destruido'};
      if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al l\u00edmite (asunci\u00f3n)'};return null}};
  const kbBreak=S=>{S.bridge.destroyed=true;S.terrain=(S.terrain||[]).concat([{type:'obstacle',kind:'chasm',scalable:false,h:99,a:{x:KB_CH.x0,y:KB_OPEN.y0},b:{x:KB_CH.x0,y:KB_OPEN.y1},elevated:false},{type:'obstacle',kind:'chasm',scalable:false,h:99,a:{x:KB_CH.x1,y:KB_OPEN.y0},b:{x:KB_CH.x1,y:KB_OPEN.y1},elevated:false}]);
    for(const m of S.models.filter(x=>x.alive&&!x.reserve&&!x.exited&&kbOnBridge(x)))require('./game').removeModelT(S,m,'Puente destruido')};   // «Any models on the bridge are removed as a casualty»
  HOOK.bridgeKhazad={
    setup(S){S.bridge={destroyed:false,mod:0};S.terrain=(S.terrain||[]).concat(kbWalls(true));
      for(const m of S.models)if(isBalrog(m)){m.r=G.baseRadius(60);m.alive=false;m.reserve=true;m.pos={x:-10,y:-10}}},   // el Balrog llegar\u00e1 m\u00e1s tarde (peana de 60 mm)
    exitEdges(S,m){return m.side==='good'?['E']:[]},
    exitOk(S,m,e){return e==='E'&&m.pos.y-m.r<=6+1e-9},   // las escaleras est\u00e1n en el borde sureste (asunci\u00f3n: los 6" meridionales del borde este)
    magicTargets(S,m,pw){if(pw.name!=='Sorcerous Blast'||!/^Gandalf/i.test(m.name||'')||m.side!=='good'||S.bridge.destroyed||!kbOnBridge(m))return[];return[{scenTarget:true,id:'bridge',pos:{x:39,y:24},r:0}]},
    castAtTarget(S,m,pw,t){const d=S.rng.d6(),tot=d+S.bridge.mod,res=tot<=1?'none':tot>=6?'destroyed':'damaged';   // no se puede usar Poder (Might)
      S.emit({e:'bridgeRoll',id:m.id,dice:d,mod:S.bridge.mod,total:tot,res},'17-p37');
      if(res==='damaged')S.bridge.mod++;else if(res==='destroyed')kbBreak(S);return true},
    afterMove(S,sd){if(sd!=='evil')return;const b=S.models.find(m=>isBalrog(m)&&m.reserve);if(!b||b.noReturn)return;
      const d=S.rng.d6(),dm=d-(CX(S,'balrogMinus1')?1:0);S.emit({e:'balrogRoll',dice:d,mod:dm-d,turn:S.turn,arrives:dm<=S.turn},'17-p74');if(dm>S.turn)return;
      btEnter(S,b,{x:b.r+0.01,y:24},p=>p.x<=b.r+4)}};
    // ===== Escenario 15: Lothl\u00f3rien [17-p38-40] =====
  PART.lothlorien={good:['Frodo Baggins with Sting and Mithril Coat','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took','Aragorn \u2013 Strider with bow','Legolas Greenleaf','Gimli, son of Gl\u00f3in','Boromir of Gondor with shield','Haldir with Elf bow','6 Wood Elf Warriors with Elf bow'],evil:['2 Moria Goblin Captains','Wild Warg Chieftain','24 Moria Goblins: 8 with shield, 8 with spear, 8 with Orc bow','18 Wild Wargs']};
  SC.lothlorien={name:'Lothl\u00f3rien',board:{w:48,h:48},turns:30,
    evaluate(S,when){const fr=S.models.find(isFrodo),fell=S.models.filter(loIsFell),esc=fell.filter(m=>m.exited&&m.exitEdge==='E'),slain=fell.filter(m=>!m.alive&&!m.exited&&!m.reserve).length;
      if(fr&&!fr.alive&&!fr.exited)return{winner:'evil',why:'Frodo abatido: el Mal gana autom\u00e1ticamente'};
      if(slain>=4)return{winner:'evil',why:'Cuatro o m\u00e1s miembros de la Compa\u00f1\u00eda abatidos'};
      if(esc.length>=4&&fr&&fr.exited)return{winner:'good',why:'Cuatro miembros, Frodo incluido, escapan por el borde este'};
      if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al l\u00edmite (asunci\u00f3n)'};return null}};
  const loElves=S=>{if(S.elvesIn)return;const near=S.models.some(m=>m.alive&&!m.reserve&&!m.exited&&m.pos&&m.pos.x+m.r>=36-1e-9);if(!near)return;   // «as soon as any model moves within 12" of the eastern board edge»
    S.elvesIn=true;let d=S.rng.d6();if(CX(S,'elvesRrEvil')&&S.decide('elvesForceRr',{S,side:'evil'},[false,true])){d=S.rng.d6();S.emit({e:'elvesReroll',by:'evil',dice:d},'17-p74')}
    if(CX(S,'elvesRrGood')&&S.decide('elvesRr',{S,side:'good'},[false,true])){d=S.rng.d6();S.emit({e:'elvesReroll',by:'good',dice:d},'17-p74')}const mk=S.elfMarkers[d-1];S.emit({e:'elvesArrive',dice:d,at:mk},'17-p39');
    for(const m of S.models.filter(m=>loIsElf(m)&&m.reserve).sort((a,b)=>a.id-b.id)){btEnter(S,m,mk,p=>G.dist(p,mk)-m.r<=6+1e-9);m.noChargeTurn=S.turn}};   // no cargan el turno que llegan
  HOOK.lothlorien={
    setup(S){S.terrain=(S.terrain||[]).concat([loWater(0,LO_FORD.y0,true),loWater(LO_FORD.y0,LO_FORD.y1,false),loWater(LO_FORD.y1,48,true)]);
      for(const m of S.models)if(loIsElf(m)||loIsWarg(m)){m.alive=false;m.reserve=true;m.pos={x:-10,y:-10}}   // los Elfos y los Wargos esperan
      const cand=[];for(let x=24.5;x<=47.5;x+=3)for(let y=0.5;y<=47.5;y+=3)cand.push({x,y});S.elfMarkers=[];S.elvesIn=false;
      for(let k=1;k<=6;k++){const o=cand.filter(c=>S.elfMarkers.every(q=>G.dist(c,q)-0.984>=6-1e-9));if(!o.length)break;   // marcadores de 25 mm a m\u00e1s de 6" entre s\u00ed
        const i=S.decide('elfMarker',{S,side:'good',n:k},o.map((_,j)=>j));S.elfMarkers.push(o[o.indexOf(o[i])>=0?i:0])}},
    exitEdges(S,m){return loIsFell(m)?['E']:[]},
    noMarch(S,h){return h.side==='good'},   // Weary from the Chase: el Bien no usa Marcha Heroica
    afterAction(S,m){loElves(S)},
    afterMove(S,sd){if(sd==='good'){loElves(S);return}if(sd!=='evil')return;
      const n=S.rng.d6();S.emit({e:'wargRoll',dice:n},'17-p39');const side=S.priority||'evil';
      for(let i=0;i<n;i++){const pool=S.models.filter(m=>loIsWarg(m)&&!m.alive&&!m.exited).sort((a,b)=>a.id-b.id);if(!pool.length)break;
        const ch=pool.find(m=>/Chieftain/i.test(m.name)),reg=pool.find(m=>!/Chieftain/i.test(m.name)),o=[reg,ch].filter(Boolean).map(m=>m.id),id=S.decide('wargPick',{S,side:'evil'},o),m=pool.find(x=>x.id===id)||pool[0];
        if(!S.decide('wargEnter',{model:m,S,side},[true,false]))continue;
        const edge=S.decide('wargEdge',{model:m,S,side},['N','E','S','W']),pt=S.decide('wargPoint',{model:m,S,side},[6,12,18,24,30,36,42]);
        m.reserve=false;m.alive=true;m.exited=false;m.wounds=m.P0.W;m.prone=false;m.fled=false;H.enter(S,m,edge,pt)}   // Refuerzos: cada Warg, por el borde que elija el jugador con Prioridad
      loElves(S)}};
    // ===== Escenario 16: Aragorn's Stand [17-p41-42] =====
  PART.aragornStand={good:['Frodo Baggins with Sting and Mithril Coat','Aragorn \u2013 Strider with bow','Legolas Greenleaf','Gimli, son of Gl\u00f3in'],evil:['Lurtz','Uruk-hai Scout Captain with two-handed weapon','24 Uruk-hai Scouts: 8 with shield, 8 with Uruk-hai bow, 8 with no additional wargear']};
  SC.aragornStand={name:"Aragorn's Stand",board:{w:24,h:48},turns:30,
    evaluate(S,when){const fr=S.models.find(isFrodo),ar=S.models.find(m=>m.side==='good'&&/^Aragorn/i.test(m.name||''));
      if(fr&&!fr.alive&&!fr.exited)return{winner:'evil',why:'Frodo abatido: todo est\u00e1 perdido'};
      if(ar&&!ar.alive&&!ar.exited)return{winner:'evil',why:'Aragorn abatido: todo est\u00e1 perdido'};
      if(fr&&fr.exited&&fr.exitEdge==='S'&&ar&&ar.alive)return{winner:'good',why:'Frodo escapa por el borde sur con Aragorn vivo'};
      if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al l\u00edmite (asunci\u00f3n)'};return null}};
  const asEnter=(S,m,side)=>{const edge=S.decide('asEdge',{model:m,S,side},['N','E','S','W']),pt=S.decide('asPoint',{model:m,S,side},asPts(edge));
    m.reserve=false;m.alive=true;m.exited=false;m.wounds=m.P0.W;m.prone=false;m.fled=false;H.enter(S,m,edge,pt)};
  HOOK.aragornStand={
    setup(S){S.terrain=(S.terrain||[]).concat(wallsOf(AS_SEAT,1,'seat').map(o=>Object.assign(o,{scalable:true})));
      for(const m of S.models){if(m.side==='good')m.sr=Object.assign({},m.sr,{'Stalk Unseen':true});   // todos los modelos del Bien llevan Capa \u00c9lfica
        if(m.side==='good'&&/^(Legolas|Gimli)/i.test(m.name||'')||m.side==='evil'&&m.reserveStart){m.alive=false;m.reserve=true;m.pos={x:-10,y:-10}}}},
    exitEdges(S,m){return isFrodo(m)?['S']:[]},
    afterMove(S,sd){
      if(sd==='good'){const pend=S.models.filter(m=>m.side==='good'&&m.reserve&&!m.alive&&/^(Legolas|Gimli)/i.test(m.name||''));if(!pend.length)return;
        if(!S.rescueArrived){const d=S.rng.d6(),t=d+S.turn+(CX(S,'lgPlus1')?1:0)-(CX(S,'lgMinus1')?1:0);S.emit({e:'rescueRoll',dice:d,turn:S.turn,total:t,arrives:t>=10},'17-p42');if(t<10)return;S.rescueArrived=true}   // Al rescate: D6 + turno \u2265 10
        for(const m of pend.sort((a,b)=>a.id-b.id))if(S.decide('rescueEnter',{model:m,S,side:'good'},[true,false]))asEnter(S,m,'good');return}
      if(sd!=='evil')return;const side=S.priority||'evil';   // Uruk-hai Exploradores: D6 por cada Uruk-hai fuera del tablero; 4+ entra
      for(const m of S.models.filter(x=>asIsUruk(x)&&!x.alive&&!x.exited&&(x.reserve||asIsWarrior(x))).sort((a,b)=>a.id-b.id)){const d=S.rng.d6();S.emit({e:'scoutRoll',id:m.id,dice:d},'17-p42');if(d<4)continue;
        if(S.decide('uhEnter',{model:m,S,side},[true,false]))asEnter(S,m,side)}}};
  // ===== Escenario 17: Boromir's Redemption [17-p43-44]: tablero 4'x4' =====
  PART.boromirRedemption={good:['Boromir of Gondor','Meriadoc Brandybuck','Peregrin Took'],evil:['Uruk-hai Scout Captain with two-handed weapon','18 Uruk-hai Scouts: 6 with shield, 6 with Uruk-hai bow, 6 with no additional wargear']};
  SC.boromirRedemption={name:"Boromir's Redemption",board:{w:48,h:48},turns:30,
    evaluate(S,when){const hb=S.models.filter(brIsHob),off=hb.filter(h=>h.carriedOff).length;
      if(off>=2)return{winner:'evil',why:'Merry y Pippin sacados del tablero'};
      const evilGone=!S.models.some(m=>m.side==='evil'&&m.alive);
      if(S.priorityEnd||when==='final'||evilGone)return off===1?{winner:'draw',why:'Solo un Hobbit sacado del tablero'}:{winner:'good',why:S.priorityEnd?'Prioridad empatada desde el turno 11: la partida termina':evilGone?'El Mal no puede llevarse a los Hobbits':'Fin de la partida (asunci\u00f3n: tope de turnos)'};
      return null}};
  HOOK.boromirRedemption={
    setup(S){for(const m of S.models){if(m.side==='good')m.sr=Object.assign({},m.sr,{'Stalk Unseen':true});   // todos los modelos del Bien llevan Capa \u00c9lfica
        if(brIsBoro(m))m.pos={x:24,y:24}}},
    noTarget(S,m,n){return m.side==='evil'&&brIsHob(n)},   // el Mal no puede disparar a un Hobbit
    priorityDrawn(S){if(S.turn>=11){S.priorityEnd=true;S.emit({e:'priorityEnd',turn:S.turn},'17-p43')}},   // desde el turno 11, empate de Prioridad = fin inmediato
    finalWound(S,m){if(!brIsHob(m))return false;m.wounds=1;m.paralysed=true;m.prone=true;m.knockedOut=true;S.emit({e:'knockedOut',id:m.id},'17-p43');return true},   // inconsciente = Paralizar
    exitEdges(S,m){return m.side==='evil'&&m.carrying&&m.carrying.ko?['N','E','S','W']:[]},
    exit(S,m,a){const o=m.carrying;if(!(o&&o.ko))return false;const h=o.model;m.carrying=null;o.holder=null;h.objectModel=false;h.carriedOff=true;h.alive=false;h.exited=true;h.exitEdge=a.edge;
      S.emit({e:'captured',id:h.id,edge:a.edge},'17-p43');exitModel(S,m,a.edge);return true},   // el Uruk-hai se lleva al Hobbit fuera del tablero
    afterAction(S,m){const OB=require('./game').OB;
      if(m.alive&&m.side==='evil'&&!m.carrying&&!m.paralysed){const hs=S.models.filter(h=>brIsHob(h)&&h.alive&&h.paralysed&&!h.objectModel&&G.dist(m.pos,h.pos)<=m.r+h.r+0.02);
        if(hs.length&&S.decide('pickUp',{model:m,S},[true,false])){const h=hs[0],o=koOf(h);if(OB.canPick(S,m,o)){OB.pickUp(S,m,o);o.heavy=false;h.objectModel=true;S.emit({e:'carryHobbit',id:m.id,target:h.id},'17-p43')}}}   // los Hobbits son Objetos Ligeros para los Uruk-hai
      for(const c of S.models)if(c.carrying&&c.carrying.ko&&c.alive){c.carrying.model.pos={x:c.pos.x,y:c.pos.y};c.carrying.pos={x:c.pos.x,y:c.pos.y}}},
    onCharge(S,m,t){if(t&&t.carrying&&t.carrying.ko)dropKO(S,t)},
    onDeath(S,m){if(m.carrying&&m.carrying.ko)dropKO(S,m)},
    turnStart(S){for(const h of S.models.filter(x=>brIsHob(x)&&x.alive&&x.knockedOut&&!x.paralysed)){   // se recupera de la par\u00e1lisis
        const w=h.koObj&&h.koObj.holder;h.knockedOut=false;h.koObj=null;
        if(w){const o=w.carrying;w.carrying=null;if(o)o.holder=null;h.objectModel=false;
          const c=[],old=h.pos;for(const d of [0.5,1])for(let i=0;i<8;i++){const an=i*Math.PI/4,p={x:old.x+Math.cos(an)*d,y:old.y+Math.sin(an)*d};if(p.x>=h.r&&p.y>=h.r&&p.x<=48-h.r&&p.y<=48-h.r&&S.models.every(n=>n===h||!n.alive||G.dist(n.pos,p)>=n.r+h.r+0.001))c.push(p)}
          if(c.length){const q=c.length===1?c[0]:S.decide('placeRecovered',{model:h,S},c);h.pos={x:q.x,y:q.y};S.emit({e:'recoverPlaced',id:h.id},'17-p43')}}}}};
  // ===== Escenario 18: Breaking of the Fellowship [17-p45-46]: tablero 4'x4' =====
  PART.breakingFellowship={good:['Aragorn \u2013 Strider with bow','Legolas Greenleaf','Gimli, son of Gl\u00f3in','Boromir of Gondor'],evil:['Lurtz with shield','Uruk-hai Scout Captain with two-handed weapon','24 Uruk-hai Scouts: 8 with shield, 8 with Uruk-hai bow, 8 with no additional wargear']};
  SC.breakingFellowship={name:'Breaking of the Fellowship',board:{w:48,h:48},turns:30,
    evaluate(S,when){const gh=S.models.filter(m=>m.side==='good'&&m.hero&&m.alive).length,evilGone=!S.models.some(m=>m.side==='evil'&&m.alive);
      if(evilGone)return gh>=2?{winner:'good',why:'Uruk-hai aniquilados con al menos dos H\u00e9roes Buenos vivos'}:{winner:'evil',why:'Uruk-hai aniquilados pero sobrevive menos de dos H\u00e9roes Buenos'};
      if(gh<2)return{winner:'evil',why:'Menos de dos H\u00e9roes Buenos vivos: el Bien ya no puede cumplir su objetivo'};
      if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al l\u00edmite (asunci\u00f3n)'};return null}};
  HOOK.breakingFellowship={
    setup(S){for(const m of S.models){if(m.side==='good')m.sr=Object.assign({},m.sr,{'Stalk Unseen':true});   // Capa \u00e9lfica para todo el Bien
        if(bfIsBoro(m)){const bw=CX(S,'boromir2W')?2:1,bm=CX(S,'boromir2M')?2:3;m.P0.W=bw;m.P.W=bw;m.wounds=bw;m.P0.M=bm;m.P.M=bm;m.might=bm}   // Last Stand: 3 puntos de Poder y una sola Herida
        if(bfIsLurtz(m)){m.sr=Object.assign({},m.sr,{'Shield Throw':true})}}},
    duelRrAny(S,m){return bfIsBoro(m)},            // Last Stand: repite cualquier dado de la tirada de Duelo
    woundReroll(S,m,t){return bfIsBoro(m)}};       // ...y cualquier dado al Herir
  // ===== Escenario 19: Ambush at Amon Hen [17-p47-48] (versi\u00f3n del libro 17; prevalece sobre la de Return of the King) =====
  PART.ambushAmonHen={good:['Frodo Baggins with Sting and Mithril Coat','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took','Aragorn \u2013 Strider with bow','Legolas Greenleaf','Gimli, son of Gl\u00f3in','Boromir of Gondor'],evil:['Lurtz','Uruk-hai Scout Captain','24 Uruk-hai Scouts: 8 with no additional equipment, 8 with shield, 8 with Uruk-hai bow']};
  SC.ambushAmonHen={name:'Ambush at Amon Hen',board:{w:48,h:48},turns:30,
    evaluate(S,when){const r=SC.amonHen.evaluate(S);if(r)return r;
      if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al l\u00edmite (asunci\u00f3n)'};return null}};
  HOOK.ambushAmonHen=Object.assign({},HOOK.amonHen,{
    finalWound(S,m){if(m.side!=='good'||!/^(Frodo|Samwise|Meriadoc|Peregrin)/i.test(m.name||''))return false;   // un Hobbit con su \u00faltima Herida nunca muere (tampoco si ya est\u00e1 inconsciente)
      m.wounds=1;m.paralysed=true;m.prone=true;m.knockedOut=true;if(!m.koObj)m.koObj={id:'ko'+m.id,pos:{x:m.pos.x,y:m.pos.y},heavy:true,holder:null,model:m,ko:true};S.emit({e:'knockedOut',id:m.id},'17-p47');return true},
    setup(S){HOOK.amonHen.setup(S);S.boats=AH_BOATS.map(b=>Object.assign({},b));
      S.terrain=(S.terrain||[]).concat(wallsOf(AH_SEAT,1,'seat').map(o=>Object.assign(o,{scalable:true})))}});   // el Asiento de la Vista es un obst\u00e1culo
  // ===== Escenario 20: The Taming of Sm\u00e9agol [17-p49-50]: tablero 2'x2' =====
  PART.tamingSmeagol={good:['Frodo Baggins with Sting and Mithril Coat','Samwise Gamgee'],evil:['Sm\u00e9agol']};
  SC.tamingSmeagol={name:'The Taming of Sm\u00e9agol',board:{w:24,h:24},turns:30,
    evaluate(S,when){const fr=S.models.find(m=>/^Frodo/i.test(m.name)&&m.side==='good'),sm=S.models.find(m=>/^Samwise/i.test(m.name)&&m.side==='good'),go=S.models.find(tsIsGol);
      if(fr&&!fr.alive)return{winner:'evil',why:'Gollum mata a Frodo y recupera el Anillo'};
      if(go&&go.subdued)return sm&&!sm.alive?{winner:'draw',why:'Gollum sometido pero Sam ha muerto'}:{winner:'good',why:'Gollum sometido'};
      if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al l\u00edmite (asunci\u00f3n)'};return null}};
  const tsWake=(S,why)=>{if(S.tsAwake)return;S.tsAwake=true;for(const h of S.models.filter(m=>tsIsHob(m)&&m.alive))h.prone=false;S.emit({e:'hobbitsWake',why},'17-p49')};   // se levantan de inmediato
  HOOK.tamingSmeagol={
    setup(S){for(const m of S.models)if(tsIsHob(m)){m.sr=Object.assign({},m.sr,{'Stalk Unseen':true});m.prone=true}   // Capa \u00e9lfica; los Hobbits duermen Tumbados
      S.tsAwake=false},
    cannotMove(S,m){return tsIsHob(m)&&!S.tsAwake},                                // no pueden mover hasta que los molesten
    beforeMove(S,m){if(S.tsAwake||!tsIsGol(m))return;const hs=S.models.filter(h=>tsIsHob(h)&&h.alive);if(!hs.length)return;
      const d=S.rng.d6(),dist=Math.min(...hs.map(h=>G.gap(m,h))),ig=d===6&&CX(S,'gollumIgnore6')&&!S.gIgn6&&(S.gIgn6=true),wk=!ig&&(d===6||d>dist);S.emit({e:'disturbRoll',dice:d,dist:+dist.toFixed(2),woke:wk,ignored6:ig},'17-p49');
      if(wk)tsWake(S,'ruido')},                                         // D6 antes de que Gollum mueva: mayor que la distancia, o un 6
    onCharge(S,m,t){if(tsIsGol(m)&&t&&tsIsHob(t))tsWake(S,'ataque')},              // atacar a un Hobbit dormido los despierta
    fightStart(S){const go=S.models.find(tsIsGol);if(go&&go.alive&&S.models.some(h=>tsIsHob(h)&&h.alive&&G.touching(go,h)))tsWake(S,'ataque')},
    finalWound(S,m){if(!tsIsGol(m))return false;m.wounds=1;m.subdued=true;m.paralysed=true;m.prone=true;S.emit({e:'subdued',id:m.id,how:'herida'},'17-p49');return true},   // sometido, no abatido
    afterDuel(S,winners,w){const go=S.models.find(tsIsGol);if(!go||!go.alive||go.subdued||go.lostTurn!==S.turn)return;
      const fr=winners.find(m=>/^Frodo/i.test(m.name)&&m.side==='good'&&m.alive);if(!fr)return;
      if(!require('./game').courageTestT(S,go,'Sting')){go.subdued=true;go.paralysed=true;S.emit({e:'subdued',id:go.id,how:'Sting'},'17-p49')}}};   // Sting: pierde un Combate contra Frodo \u2192 prueba de Valor; si falla se rinde
  PART.deadMarshes={good:['Frodo Baggins with Sting and Mithril Coat','Samwise Gamgee','Sm\u00e9agol'],evil:['Ringwraith on Fell Beast with 0 Might, 10 Will and 0 Fate','6 Dead Marsh Spectres']};
  SC.deadMarshes={name:'The Dead Marshes',board:{w:48,h:48},turns:30,
    evaluate(S,when){const fr=S.models.find(dmIsFrodo);
      if(fr&&fr.exited&&fr.exitEdge==='E')return{winner:'good',why:'Frodo escapa por el borde este'};
      if(fr&&!fr.alive&&!fr.exited)return{winner:'evil',why:'Frodo abatido'};
      if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al l\u00edmite (asunci\u00f3n)'};return null}};
  HOOK.deadMarshes={
    alertOne:true,                                                                   // un Centinela que ve a un Bueno solo alerta a ese modelo; no hay alarma general
    setup(S){S.marsh=DM_MARSH;for(const m of S.models){if(m.side==='evil')m.sentry=true;
        else if(dmIsFrodo(m)||/^Samwise/i.test(m.name||'')){m.sr=Object.assign({},m.sr,{'Stalk Unseen':true})}   // Capa \u00e9lfica
        if(dmIsFrodo(m)){m.ring=true;m.sr=Object.assign({},m.sr,{'The One Ring':true})}}},
    exitEdges(S,m){return dmIsFrodo(m)?['E']:[]},
    onRingOn(S,m){if(!dmIsFrodo(m))return;for(const w of S.models)if(dmIsWr(w)&&w.alive&&w.sentry){w.sentry=false;S.emit({e:'alertOne',id:w.id,by:m.id,why:'Anillo'},'17-p52')}},   // Call of the Ring
    afterFellLight(S,sp,t,from,mv){if(t.side!=='good'||!t.alive||!mv||mv.kind==='stay'||!dmIn(t.pos)||dmIn(from))return;   // movido DENTRO del pantano por el Espectro
      const d=S.rng.d6();S.emit({e:'marshRoll',id:t.id,dice:d},'17-p52');
      if(d<=2){t.prone=true;t.paralysed=true;t.succumbed=S.turn;S.emit({e:'marshFall',id:t.id},'17-p52')}},
    afterAction(S,m){if(m.side!=='good'||!m.alive||m.paralysed||!(m.moved>1e-9))return;
      for(const c of S.models)if(c!==m&&c.side==='good'&&c.alive&&c.paralysed&&c.succumbed!==undefined&&G.touching(m,c)){c.paralysed=false;c.succumbed=undefined;S.emit({e:'marshRescue',id:c.id,by:m.id},'17-p52')}},   // rescate: acabar su Movimiento en contacto
    endPhase(S){for(const c of S.models)if(c.alive&&c.paralysed&&c.succumbed!==undefined&&S.turn>=c.succumbed+1&&dmIn(c.pos)){S.emit({e:'marshDrown',id:c.id},'17-p52');require('./game').removeModel(S,c,'Espectros del Pantano')}}};   // sigue en el pantano en la Fase Final del turno siguiente: baja
  PART.ambushIthilien17={good:['Faramir, Captain of Gondor with bow','Madril, Captain of Ithilien','Damrod, Ranger of Ithilien','Frodo Baggins with Sting and Mithril Coat','Samwise Gamgee','Sm\u00e9agol','Anborn, Ranger of Ithilien','Mablung, Ranger of Ithilien','24 Rangers of Gondor: 16 with no additional wargear, 8 with spear'],evil:['2 War Mumakil of Harad each with 12 Haradrim Warriors with bow','24 Haradrim Warriors with spear']};
  SC.ambushIthilien17={name:'Ambush at Ithilien',board:{w:48,h:48},
    evaluate(S,when){const bs=S.models.filter(m=>m.side==='evil'&&m.isBeast&&/Mumak/i.test(m.name));
      if(!bs.length)return null;if(bs.some(m=>m.alive))return null;    // la partida dura mientras quede alg\u00fan M\u00fbmak en el tablero
      const esc=bs.filter(m=>m.exited&&m.exitEdge==='E').length;
      return esc===bs.length?{winner:'evil',why:'Ambos M\u00fbmakil salieron por el este'}:esc===0?{winner:'good',why:'Ambos M\u00fbmakil abatidos'}:{winner:'draw',why:'Solo un M\u00fbmak escap\u00f3'}}};
  HOOK.ambushIthilien17={
    exitEdges(S,m){return m.isBeast&&m.side==='evil'&&/Mumak/i.test(m.name)?['E']:null},
    setup(S){for(const m of S.models)if(m.side==='good'&&/^(Frodo|Samwise)/i.test(m.name||''))m.sr=Object.assign({},m.sr,{'Stalk Unseen':true})},   // Capa \u00e9lfica
    stalk(S,m){return m.side==='good'&&S.turn<=3},                       // Unseen Hunters: Acechar sin ser visto los tres primeros turnos
    shootRr1(S,m){return m.side==='good'&&S.turn<=3},                    // y repiten los 1 para herir al disparar
    gameStart(S,api){for(const m of S.models.filter(x=>x.side==='good'&&x.alive)){S.emit({e:'unseenHunters',id:m.id},'17-p53');api.shootOne(m)}}};   // antes de la primera Prioridad: disparo \u00ablibre\u00bb de cada Bueno
  PART.osgiliath17={good:['Faramir, Captain of Gondor with bow','Madril, Captain of Ithilien','Damrod, Ranger of Ithilien','Anborn, Ranger of Ithilien','Mablung, Ranger of Ithilien','Frodo Baggins with Sting and Mithril Coat','Samwise Gamgee','Sm\u00e9agol','13 Warriors of Minas Tirith: 4 with shield, 4 with spear & shield, 4 with bow, 1 with banner','12 Rangers of Gondor: 4 with spear, 8 with no additional wargear','6 Osgiliath Veterans: 2 with shield, 2 with spear, 2 with bow'],evil:['3 Orc Captains with shield','1 Ringwraith on Fell Beast with 2 Might, 10 Will and 2 Fate','37 Orc Warriors: 12 with shield, 12 with spear, 6 with Orc bow, 6 with two-handed weapon, 1 with banner']};
  SC.osgiliath17={name:'Osgiliath',board:{w:48,h:24},turns:30,
    evaluate(S,when){const fr=S.models.find(osIsFrodo);if(!fr)return null;
      if(!fr.alive&&!fr.exited)return{winner:'evil',why:'Frodo abatido: gana el Mal autom\u00e1ticamente'};
      const c=osCtl(S);
      if(fr.exited&&fr.exitEdge==='E')return c.evil>c.good?{winner:'draw',why:'Frodo escapa pero el Mal controla m\u00e1s edificios'}:{winner:'good',why:'Frodo escapa por el este'};
      if(when==='final')return c.evil>c.good?{winner:'evil',why:'Fin de la partida: el Mal controla m\u00e1s edificios'}:{winner:'draw',why:'Fin de la partida sin que Frodo escape (asunci\u00f3n)'};return null}};
  const osScan=S=>{for(const m of S.models){if(m.alive||m.exited||m.reserve||m.hero||m.osOut||m.osQ||m.osCas)continue;
      m.osCas=true;const r=S.rng.d6();const nd=CX(S,m.side==='good'?'reinf3Good':'reinf3Evil')?3:4;S.emit({e:'reinforceRoll',why:'Refuerzos de Osgiliath',id:m.id,dice:r,need:nd},'17-p55');   // cada Guerrero retirado como baja: D6
      if(r<nd){m.osOut=true;S.emit({e:'osOut',id:m.id},'17-p55')}else m.osQ={turn:S.turn,phase:S.phase}}};   // 1-3: fuera de la partida; 4+: reentra al final de su pr\u00f3ximo Movimiento
  HOOK.osgiliath17={
    exitEdges(S,m){return osIsFrodo(m)?['E']:[]},
    noHeroic(S,h,ph){return osIsSm(h)},                                       // Poor S\u00e9meagol: los Buenos no se benefician de sus Acciones Heroicas
    courageMod(S,m){return m.side==='good'&&S.shriekTurn===S.turn?-3:0},      // el chillido: -3 al Valor de los Buenos hasta el final del turno
    setup(S){S.osB=OS_B;for(const m of S.models){
        if(osIsFrodo(m)){m.ring=true;m.sr=Object.assign({},m.sr,{'The One Ring':true,'Stalk Unseen':true})}
        else if(m.side==='good'&&/^Samwise/i.test(m.name||''))m.sr=Object.assign({},m.sr,{'Stalk Unseen':true});
        if(osIsWr(m)){m.alive=false;m.reserve=true;m.pos={x:-10,y:-10};m.osWr=true}}},   // llegar\u00e1 m\u00e1s tarde
    onRingOn(S,m){if(!osIsFrodo(m))return;S.emit({e:'ringForbidden',id:m.id},'17-p55');require('./game').removeModelT(S,m,'Anillo en Osgiliath')},   // si se pone el Anillo, es retirado como baja
    turnStart(S){const w=S.models.find(osIsWr);if(!w||!w.alive||S.shrieked)return;
      if(S.decide('nazgulShriek',{model:w,S},[false,true])){S.shrieked=true;S.shriekTurn=S.turn;S.emit({e:'nazgulShriek',id:w.id},'17-p55')}},   // una vez por partida, en la fase de Prioridad
    endPhase(S){osScan(S)},
    afterMove(S,sd){osScan(S);
      if(sd==='evil'&&S.turn===3){const w=S.models.find(m=>m.osWr&&m.reserve);if(w){const pt=S.decide('osPoint',{model:w,S,side:'evil'},[3,6,9,12,15,18,21]);   // llega solo, por el oeste (Refuerzos)
          w.reserve=false;w.alive=true;w.exited=false;w.wounds=w.P0.W;w.prone=false;H.enter(S,w,'W',pt);S.emit({e:'nazgulArrives'},'17-p55')}}
      for(const m of S.models.filter(x=>x.side===sd&&x.osQ&&!x.osOut)){const q=m.osQ;if(!(q.turn<S.turn||q.phase==='move'))continue;
        const edges=sd==='good'?['S']:['N','E','W'];const edge=S.decide('osEdge',{model:m,S,side:sd},edges);
        const pt=S.decide('osPoint',{model:m,S,side:sd},edge==='W'||edge==='E'?[3,6,9,12,15,18,21]:[6,12,18,24,30,36,42]);
        m.osQ=null;m.osCas=false;
        m.reserve=false;m.alive=true;m.exited=false;m.wounds=m.P0.W;m.prone=false;m.fled=false;H.enter(S,m,edge,pt);S.emit({e:'arrive',side:sd,id:m.id,edge},'17-p55')}}};
  PART.shelobsLair={good:['Frodo Baggins with Sting and Mithril Coat','Samwise Gamgee'],evil:['Shelob','Sm\u00e9agol']};   // Elven Cloak: Acechar Invisible (setup)
  SC.shelobsLair={name:"Shelob's Lair",board:{w:48,h:48},turns:30,
    evaluate(S,when){const sh=S.models.find(slIsShelob),hs=S.models.filter(m=>m.side==='good'&&(slIsFrodo(m)||slIsSam(m)));
      if(sh&&!sh.alive)return{winner:'good',why:'Shelob abatida o huye del campo'};
      if(hs.length&&hs.every(h=>!h.alive))return{winner:'evil',why:'Los dos Hobbits abatidos'};
      if(when==='final')return{winner:'draw',why:'Sin tope de turnos en el libro: empate al l\u00edmite (asunci\u00f3n)'};return null}};
  HOOK.shelobsLair={
    setup(S){S.terrain=(S.terrain||[]).concat(slRockWalls());
      for(const m of S.models){if(slIsFrodo(m)||slIsSam(m))m.sr=Object.assign({},m.sr,{'Stalk Unseen':true});   // Capa \u00e9lfica
        if(slIsSam(m)){m.sr.Terror=true;S.emit({e:'phial',id:m.id},'17-p60')}}   // Phial de Galadriel: Sam causa Terror
      S.stingMarker=null;S.slSamPos=null},
    noRing(S,m){return slIsFrodo(m)},                                                  // No aqu\u00ed, tan cerca del Ojo
    autoCourage(S,m){return slIsSam(m)},                                               // Samwise el Valiente: supera todas las pruebas de Valor
    noWillCourage(S,m){return slIsShelob(m)},                                          // Cazadora Sombr\u00eda: sin Voluntad para el Valor
    strikeAutoWound(S,wm,tgt){return!!(wm.sr&&wm.sr.Sting&&slIsShelob(tgt)&&wm.side==='good')},   // Sting: sus Golpes hieren a Shelob autom\u00e1ticamente
    onDeath(S,m){if(slIsFrodo(m)&&!S.stingMarker){S.stingMarker={x:m.pos.x,y:m.pos.y,r:25/25.4/2};S.emit({e:'stingMarker',x:+m.pos.x.toFixed(2),y:+m.pos.y.toFixed(2)},'17-p60')}},   // marcador de 25mm
    turnStart(S){const sam=S.models.find(slIsSam);S.slSamPos=sam&&sam.pos?{x:sam.pos.x,y:sam.pos.y}:null},
    afterMove(S,sd){if(sd!=='good'||!S.stingMarker||S.stingMarker.taken)return;const sam=S.models.find(slIsSam);if(!sam||!sam.alive||!sam.pos)return;
      const mk=S.stingMarker,moved=!S.slSamPos||Math.hypot(sam.pos.x-S.slSamPos.x,sam.pos.y-S.slSamPos.y)>1e-9;
      if(moved&&Math.hypot(sam.pos.x-mk.x,sam.pos.y-mk.y)-sam.r-mk.r<=0.03){mk.taken=true;sam.sr=Object.assign({},sam.sr,{Sting:true,'Sting+1':true});S.emit({e:'stingTaken',id:sam.id},'17-p60')}}};   // Sam empu\u00f1a Sting desde ese momento
  PART.cirithUngol={good:['Shagrat, Captain of Cirith Ungol','15 Mordor Uruk-hai','Samwise Gamgee'],evil:['Gorbag, Orc Captain','24 Orc Warriors: 8 with shield, 8 with spear, 4 with Orc bow and 4 with two-handed weapon']};   // el «Bien» son los Uruk-hai de Shagrat; Sam es un modelo extra controlado por quien tenga Prioridad
  SC.cirithUngol={name:'Cirith Ungol',board:{w:24,h:24},turns:30,
    evaluate(S,when){const sam=S.models.find(cuIsSam),mi=S.mithril;const poss=()=>mi&&mi.holder&&mi.holder.alive?{winner:mi.holder.side,why:'Posee la Cota de Mithril'}:{winner:'draw',why:'Nadie posee la Cota de Mithril'};
      if(sam&&!sam.alive&&!sam.climbing)return Object.assign(poss(),{how:'Sam abatido'});
      if(S.samAt!=null&&(when==='turnEnd'||when==='final')&&S.turn>=S.samAt+1)return Object.assign(poss(),{how:'Sam llega hasta Frodo'});
      if(when==='final')return Object.assign(poss(),{how:'L\u00edmite de turnos (asunci\u00f3n)'});return null}};
  const cuWalls=S=>(S.terrain||[]).filter(f=>f.type==='obstacle'&&f.a&&f.b&&!f.scalable);
  const cuDist=(S,m,a,b)=>{const r=require('./geom').shortestPath(a,b,[],0,cuWalls(S),m.r);return r?r.length:Math.hypot(a.x-b.x,a.y-b.y)+50};   // sin camino: penalización
  const cuContact=(d,r)=>({x:d.p.x+d.out.x*(r+0.02),y:d.p.y+d.out.y*(r+0.02)});
  // distancia restante de Sam hasta Frodo siguiendo la ruta obligada: puerta del recinto -> escalera -> puerta de la base -> trampilla -> puerta de la torre
  const cuRemain=(S,m,p)=>{const r=m.r;if(cuInBase(p))return cuDist(S,m,p,cuContact(CU.tdoor,r));
    const dS=cuContact(CU.doors.S,r),dW=cuContact(CU.doors.W,r),toDoor=q=>Math.min(cuDist(S,m,q,dS)+cuDist(S,m,CU.traps.T2,CU.tdoor.p)*0,cuDist(S,m,q,dW))+9;
    if(p.x>=12&&p.y>=12)return Math.min(cuDist(S,m,p,dS),cuDist(S,m,p,dW))+9;
    const stS={x:21.55,y:12.6},stW={x:12.6,y:21.8},gate=p.x<6.5||p.y<6.5;const base=gate?cuDist(S,m,p,CU.gateIn)+cuDist(S,m,CU.gateIn,stS):0;
    const viaS=(gate?base:cuDist(S,m,p,stS))+cuDist(S,m,stS,dS)+9,viaW=(gate?cuDist(S,m,p,CU.gateIn)+cuDist(S,m,CU.gateIn,stW):cuDist(S,m,p,stW))+cuDist(S,m,stW,dW)+9;
    return Math.min(viaS,viaW)};
  HOOK.cirithUngol={
    setup(S){S.terrain=(S.terrain||[]).concat(cuTerrain());const sam=S.models.find(cuIsSam);
      S.mithril={id:'mithril',pos:{x:12.5,y:12.5},r:25/25.4/2,holder:null,light:true};S.samAt=null;     // marcador: sobre la muralla interior, lo m\u00e1s cerca posible del centro
      if(sam){sam.P.A=2;sam.P0.A=2;sam.sr=Object.assign({},sam.sr,{Sting:true,'Sting+1':true,Terror:true,'Mighty Hero':true,'Stalk Unseen':true});   // Sting, Ataques 2, Terror, Poder gratuito, capa \u00e9lfica
        if(S.start&&S.start[sam.side])S.start[sam.side]--}},                                          // Sam no cuenta para la Fuerza Rota
    moveStart(S,side){const sam=S.models.find(cuIsSam);if(sam&&sam.alive&&!sam.climbing&&S.priority&&sam.side!==S.priority){sam.side=S.priority;S.emit({e:'samControl',side:S.priority},'17-p61')}},   // lo controla quien tiene Prioridad
    onDeath(S,m){if(cuIsSam(m)&&S.casualties&&S.casualties[m.side]>0)S.casualties[m.side]--},
    moveThrough(S,m){return cuIsSam(m)?/./:null},                                                      // Sam atraviesa a los modelos del bando que lo controla
    noMarch(S,h){return cuIsSam(h)},                                                                   // los dem\u00e1s nunca se benefician de sus Acciones Heroicas
    cannotMove(S,m){return cuIsSam(m)&&!!m.climbing},
    afterAction(S,m){const o=S.mithril;if(!o||o.holder||cuIsSam(m)||!m.alive||m.carrying||m.cav||m.prone||m.inert||!m.pos)return;
      if(Math.hypot(m.pos.x-o.pos.x,m.pos.y-o.pos.y)<=m.r+o.r+0.02&&S.decide('pickUp',{model:m,S},[true,false])){o.holder=m;m.carrying=o;S.emit({e:'pickUp',id:m.id,obj:o.id},'17-p61')}},   // Objeto Ligero: la Cota
    moveOptions(S,m){const o=[];if(!m.alive||m.inert||m.climbing||!m.pos||(m.moved||0)>1e-9)return o;const sam=cuIsSam(m);
      const run=(to,why,tower)=>(S2,mm)=>{const from={x:mm.pos.x,y:mm.pos.y};mm.moved=mm.moveAllow;
        if(tower){S2.samAt=S2.turn;mm.climbing=true;mm.alive=false;mm.reserve=true;mm.pos={x:-10,y:-10};S2.emit({e:'samClimbs',turn:S2.turn},'17-p61');return}
        cuPlace(S2,mm,to(mm));S2.emit({e:'doorway',id:mm.id,why,from,to:{x:+mm.pos.x.toFixed(2),y:+mm.pos.y.toFixed(2)}},'17-p61')};
      if(!cuOnTop(m)){for(const k of ['W','S']){const d=CU.doors[k];if(cuTouch(m,d.p,0.12))o.push({kind:'scenarioAct',label:'door '+k,samDoor:sam,run:run(mm=>{const t=CU.traps[d.trap],n=Math.hypot(t.in.x,t.in.y);return{x:t.x+t.in.x/n*(mm.r+0.02),y:t.y+t.in.y/n*(mm.r+0.02)}},'door '+k)})}}
      else{for(const k of ['T1','T2']){const t=CU.traps[k];if(cuTouch(m,t,0.12))o.push({kind:'scenarioAct',label:'trap '+k,samDoor:sam,run:run(mm=>cuContact(CU.doors[t.door],mm.r),'trap '+k)})}
        if(sam&&cuTouch(m,CU.tdoor.p,0.12))o.push({kind:'scenarioAct',label:'tower door',samDoor:true,run:run(null,'tower door',true)})}
      return o},
    restrictMove(S,m,o0){if(!cuIsSam(m)||!m.alive||m.climbing)return null;
      const acts=o0.filter(x=>x.kind==='scenarioAct'&&x.samDoor);if(acts.length)return acts;       // en contacto con la puerta de su ruta: la usa (se acerca a Frodo)
      const ch=o0.filter(x=>x.kind==='charge'),mv=o0.filter(x=>x.kind==='move'&&x.dest);
      const friends=S.models.filter(n=>n!==m&&n.alive&&n.side===m.side&&n.pos&&!n.inert&&!n.reserve);
      const legal=mv.filter(x=>friends.every(n=>Math.hypot(x.dest.x-n.pos.x,x.dest.y-n.pos.y)-n.r-m.r>1+1e-9));   // no puede acabar en la Zona de Control de los suyos
      const full=Math.max(0,...legal.map(x=>Math.hypot(x.dest.x-m.pos.x,x.dest.y-m.pos.y))),cand=legal.filter(x=>Math.hypot(x.dest.x-m.pos.x,x.dest.y-m.pos.y)>=full-1e-6);   // debe mover todo su Movimiento
      cand.sort((u,v)=>cuRemain(S,m,u.dest)-cuRemain(S,m,v.dest));
      const best=cand.length?[cand[0]]:[];return best.length||ch.length?ch.concat(best):[{kind:'stay'}]}};
  PART.plateauGorgoroth={good:['Frodo Baggins','Samwise Gamgee'],evil:['Orc Captain with shield','Orc Taskmaster','24 Orc Warriors: 8 with shield, 8 with spear, 4 with Orc bow and 4 with two-handed weapon']};
  SC.plateauGorgoroth={name:'Plateau of Gorgoroth',board:{w:24,h:24},turns:10,
    evaluate(S,when){const fr=S.models.find(m=>/^Frodo/.test(m.name));
      if(fr&&fr.exited)return{winner:'good',why:'Frodo escapa por el borde este'};
      if(fr&&!fr.alive)return{winner:'evil',why:'Frodo ha muerto'};
      if(when==='final')return{winner:'draw',why:'Pasan 10 turnos sin que Frodo escape ni muera (asunci\u00f3n: empate)'};return null}};
  const pgHob=m=>/^(Frodo|Samwise)/.test(m.name||'')&&m.side==='good',pgFrodo=m=>/^Frodo/.test(m.name||'');
  HOOK.plateauGorgoroth={
    setup(S){S.discovered=false;S.haltUsed=false;S.haltTurn=null;
      for(const m of S.models)if(pgHob(m)){m.P.D+=1;m.P0.D+=1}},                                      // Armadura orca: Defensa +1
    noRing(S,m){return pgFrodo(m)},                                                                   // Frodo no se pone el Anillo
    exitEdges(S,m){return pgFrodo(m)?['E']:(m.side==='evil'&&!S.discovered?['N']:[])},                // Frodo por el este; los Orcos, al norte mientras no los descubran
    moveThroughEnemy(S,m,n){return pgHob(m)&&!S.discovered},                                          // Orc Armour: atraviesan enemigos hasta ser descubiertos
    noCharge(S,m){return m.side==='evil'&&!S.discovered},                                             // On the March: los Orcos no cargan
    afterAction(S,m){if(pgHob(m)&&!S.discovered&&m.alive&&m.charged&&m.chargedAt!=null&&m.moved>1e-9)pgDiscover(S,'carga')},   // la carga declarada (no las simuladas al listar opciones)
    onShoot(S,m,t){if(pgHob(m)&&!S.discovered&&m.stoneKey)pgDiscover(S,'Throw Stones')},
    moveStart(S,side){if(side!=='evil'||S.discovered||S.haltUsed)return;const t=S.models.find(x=>x.alive&&x.side==='evil'&&/Taskmaster/.test(x.name));
      if(t&&S.decide('haltMarch',{model:t,S},[false,true])){S.haltUsed=true;S.haltTurn=S.turn;S.emit({e:'haltMarch',id:t.id,turn:S.turn},'17-p63')}},   // una vez por partida, tras la Prioridad
    restrictMove(S,m,o0){
      if(m.side==='evil'&&!S.discovered){if(S.haltTurn===S.turn)return[{kind:'stay'}];
        const ex=o0.filter(x=>x.kind==='exitBoard'&&x.edge==='N');if(ex.length)return ex.concat(o0.filter(x=>x.kind==='move'&&x.dest&&x.dest.y-m.pos.y>=2-1e-9));
        const mv=o0.filter(x=>x.kind==='move'&&x.dest&&x.dest.y-m.pos.y>=2-1e-9);return mv.length?mv:[{kind:'stay'}]}   // al menos 2" hacia el norte
      if(pgHob(m)&&!S.discovered){const en=S.models.filter(n=>n.alive&&n.side==='evil'&&n.pos);
        return o0.filter(x=>!(x.kind==='move'&&x.dest&&en.some(n=>Math.hypot(x.dest.x-n.pos.x,x.dest.y-n.pos.y)-n.r-m.r<=0.02)))}   // no acaban en contacto de peana con un enemigo
      return null},
    endPhase(S){if(S.discovered)return;const hs=S.models.filter(pgHob),en=S.models.filter(n=>n.alive&&n.side==='evil'&&n.pos);
      if(!hs.some(h=>h.alive&&en.some(n=>G.gap(h,n)<=6+1e-9)))return;
      const r=D6(S);const nd=CX(S,'discover5')?5:6;S.emit({e:'discoverRoll',dice:r,need:nd},'17-p63');if(r>=nd)pgDiscover(S,'olfato')}};
  PART.endAllThings={good:['Frodo Baggins','Samwise Gamgee','Aragorn, King Elessar','Gandalf the White','Legolas Greenleaf','Gimli, son of Gl\u00f3in','Meriadoc, Knight of the Mark, with shield','Peregrin, Guard of the Citadel','\u00c9omer, Marshal of the Riddermark','25 Warriors of Minas Tirith: 8 with shield, 8 with spear and shield, 8 with bow and 1 with banner','25 Warriors of Rohan: 8 with shield, 8 with throwing spear and shield, 8 with bow and 1 with banner'],
    evil:['Mordor Troll Chieftain','The Mouth of Sauron on armoured horse','Gollum','3 Morannon Orc Captains with shield','50 Morannon Orcs: 12 with shield, 12 with spear, 12 with spear and shield, 12 with no additional wargear and 2 with banner']};
  const eaGood=S=>S.models.filter(m=>m.side==='good'&&!eaIsFr(m)&&!eaIsSam(m)&&/^(Aragorn|Gandalf|Legolas|Gimli|Meriadoc|Peregrin|\u00c9omer)/.test(m.name));
  SC.endAllThings={name:'The End of all Things',board:{w:124,h:48},turns:40,
    evaluate(S,when){const fr=S.models.find(eaIsFr);
      if(S.ringCorrupted||(fr&&!fr.alive&&!fr.exited&&!S.ringDestroyed))return{winner:'evil',why:S.ringCorrupted?'El Anillo corrompe a Frodo':'Frodo ha muerto'};
      if(fr&&fr.alive&&fr.P.C<=0)return{winner:'evil',why:'El Anillo domina a Frodo (Valor 0)'};
      if(S.ringDestroyed)return eaGood(S).every(h=>!h.alive)?{winner:'draw',why:'Anillo destruido, pero cayeron todos los H\u00e9roes de la Puerta Negra'}:{winner:'good',why:'El Anillo es destruido'};
      if(when==='final')return{winner:'draw',why:'L\u00edmite de turnos (asunci\u00f3n: el libro no lo fija)'};return null}};
  const eaBattle=S=>{const fr=S.models.find(eaIsFr);let g=0,e=0,rounds=0;S.ringBattle=true;
    while(g<3&&e<3&&rounds<200){rounds++;let a=S.rng.d6(),b=S.rng.d6();
      if(a===b){S.emit({e:'ringWillTie',dice:a},'17-p66');continue}
      let sp=0;while(a+sp<=b&&fr.might>0&&S.decide('ringMight',{model:fr,S,need:b-(a+sp)+1},[true,false])){fr.might--;sp++;S.emit({e:'ringMight',id:fr.id},'17-p66')}   // Frodo puede usar Poder para influir en la tirada
      const ga=a+sp;S.emit({e:'ringWill',good:a,boost:sp,evil:b},'17-p66');
      if(ga>b){g++;e=0}else if(ga<b){e++;g=0}else continue}
    S.ringBattle=false;if(g>=3){S.ringDestroyed=true;S.emit({e:'ringDestroyed'},'17-p66')}else{S.ringCorrupted=true;S.emit({e:'ringCorrupts'},'17-p66')}};
  const eaCheckRing=S=>{const fr=S.models.find(eaIsFr);if(!fr||!fr.alive||fr.objectModel||S.ringDestroyed||S.ringCorrupted||S.ringBattle||!fr.pos)return;if(eaAtEdge(fr))eaBattle(S)};
  const eaGollumIn=(S,g,fr)=>{let c=fr.pos,carrier=null;if(fr.objectModel){carrier=S.models.find(x=>x.carrying&&x.carrying.model===fr);if(carrier){dropKO(S,carrier);c=fr.pos}}   // el Portador no puede ser atacado en brazos de Sam: se le suelta
    g.reserve=false;g.alive=true;g.exited=false;g.pos=eaFreeAround(S,g,c,fr.r);g.moved=0;g.moveAllow=g.P0.Mv;g.noCharge=true;g.lureTurn=S.turn;S.emit({e:'lureOfTheRing',id:g.id},'17-p67')};
  HOOK.endAllThings={
    setup(S){S.terrain=(S.terrain||[]).concat(eaTerrain());S.ringDestroyed=false;S.ringCorrupted=false;S.setAside=[];S.exhaust=null;S.gollumSlain=false;
      const tr=S.models.find(eaIsTroll);if(tr){tr.sr=Object.assign({},tr.sr,{Fearless:true});for(const [k,pk] of [['might','M'],['will','Wi'],['fate','Fa']]){tr[k]++;tr.P[pk]++;tr.P0[pk]++}}   // el Jefe Troll: Impertérrito, +1 Poder, Voluntad y Destino
      const sm=S.models.find(eaIsSam);if(sm)sm.sr=Object.assign({},sm.sr,{Sting:true,'Sting+1':true});   // Samwise con Sting
      const gd=S.models.find(m=>/^Gandalf/.test(m.name));if(gd){if(gd.sr)delete gd.sr['Staff of Power'];gd.noStaff=true}   // sin Bastón de Poder
      const g=S.models.find(eaIsGol);if(g){g.alive=false;g.reserve=true;g.pos={x:-50,y:-50}}},
    noRing(S,m){return eaIsFr(m)},
    turnStart(S){const fr=S.models.find(eaIsFr);if(!fr||!fr.alive||S.ringDestroyed||S.ringCorrupted)return;
      const g=S.models.find(eaIsGol),opts=['none','exhaustion','corruption'];if(g&&!S.gollumSlain&&!g.alive&&g.reserve)opts.push('lure');
      const pw=S.decide('ringPower',{S,model:fr},opts);if(!pw||pw==='none')return;
      const need={exhaustion:CX(S,'exhaust2')?2:3,corruption:4,lure:5}[pw],r=S.rng.d6();S.emit({e:'ringPowerRoll',power:pw,dice:r,need},'17-p67');if(r<need)return;
      if(pw==='exhaustion'){S.exhaust=S.turn;S.emit({e:'exhaustion',turn:S.turn},'17-p67')}
      else if(pw==='corruption'){const c=S.rng.d6();S.emit({e:'corruption',dice:c,courage:fr.P.C},'17-p67');if(c>=fr.P.C){fr.P.C--;fr.P0.C--;S.emit({e:'courageDown',value:fr.P.C},'17-p67');if(fr.P.C<=0){S.ringCorrupted=true;S.emit({e:'ringCorrupts'},'17-p67')}}}
      else if(pw==='lure'&&g)eaGollumIn(S,g,fr)},
    endPhase(S){const g=S.models.find(eaIsGol);if(g&&g.alive&&g.lureTurn===S.turn&&!S.gollumSlain){g.alive=false;g.reserve=true;g.pos={x:-50,y:-50};g.lureTurn=null;S.emit({e:'gollumHides',id:g.id},'17-p67')}   // tras el combate se esconde otra vez
      eaCheckRing(S)},
    onDeath(S,m){if(eaIsGol(m)){S.gollumSlain=true}
      if(eaMOrc(m)&&!S.setAside.includes(m)){S.setAside.push(m);S.emit({e:'setAside',id:m.id},'17-p67')}},
    afterAction(S,m){for(const c of S.models)if(c.carrying&&c.carrying.ko&&c.alive){c.carrying.model.pos={x:c.pos.x,y:c.pos.y};c.carrying.pos={x:c.pos.x,y:c.pos.y}}
      if(eaIsSam(m)&&m.alive&&S.exhaust===S.turn&&!m.carrying){const fr=S.models.find(eaIsFr);
        if(fr&&fr.alive&&!fr.objectModel&&GG.dist(m.pos,fr.pos)<=m.r+fr.r+0.02&&S.decide('pickUp',{model:m,S},[true,false])){const OB=require('./game').OB,o=koOf(fr);if(OB.canPick(S,m,o)){OB.pickUp(S,m,o);fr.objectModel=true;S.emit({e:'carryFrodo',id:m.id},'17-p67')}}}   // Sam lleva a Frodo como Objeto Pesado
      eaCheckRing(S)},
    onCharge(S,m,t){if(t&&t.carrying&&t.carrying.ko)dropKO(S,t)},
    afterMove(S,side){if(side!=='evil')return;const gate=S.models.filter(x=>S.setAside.includes(x));
      for(const m of gate){if(!S.decide('teemingEnter',{model:m,S},[true,false]))continue;const ys=[4,10,16,22,28,34,40,44],y=S.decide('teemingEdge',{model:m,S},ys);
        S.setAside.splice(S.setAside.indexOf(m),1);m.alive=true;m.reserve=false;m.exited=false;m.prone=false;m.fled=false;m.wounds=m.P0.W;m.might=m.P0.M||m.might;m.will=m.P0.Wi||m.will;m.fate=m.P0.Fa||m.fate;
        if(S.casualties&&S.casualties[m.side]>0)S.casualties[m.side]--;
        m.pos={x:48-m.r,y};m.noCharge=true;m.moved=0;m.moveAllow=m.P0.Mv;S.emit({e:'arrive',side:'evil',id:m.id,at:m.pos,edge:'E'},'17-p67');require('./game').moveGroup(S,'evil',[m])}},   // desde la Puerta Negra, al final de la Fase de Movimiento del Mal
    restrictMove(S,m,o0){
      if(m.side==='good'&&eaGate(m)){return o0.filter(x=>!x.dest||GG.dist(x.dest,EA_GC)<=12+1e-9||GG.dist(x.dest,EA_GC)<GG.dist(m.pos,EA_GC)-1e-9)}   // Mantened vuestra posici\u00f3n: no m\u00e1s de 12" del centro
      if(eaIsFr(m)&&S.exhaust===S.turn&&m.alive&&!m.objectModel){const mv=o0.filter(x=>x.kind==='move'&&x.dest),rest=o0.filter(x=>x.kind!=='move');
        const acts=mv.map(x=>({kind:'scenarioAct',label:'exhausted move',run:(S2,mm)=>{const from={x:mm.pos.x,y:mm.pos.y},d=GG.dist(from,x.dest),n=Math.ceil(d-1e-9);let ok=0;
          for(let i=1;i<=n;i++){if(!GM_courageTest(S2,mm,'agotamiento')){S2.emit({e:'collapse',id:mm.id,at:i},'17-p67');ok=i-1;break}ok=i}
          const f=Math.min(1,ok/d),dest=ok>=n?x.dest:{x:from.x+(x.dest.x-from.x)*f,y:from.y+(x.dest.y-from.y)*f};
          if(ok>0)require('./game').tryMoveT(S2,mm,dest);mm.moved=mm.moveAllow;if(ok<n)mm.prone=true}}));
        return rest.concat(acts)}
      return null}};
  return PART};

module.exports.deploy=function(DEPLOY,D){const{G:GG}=D;
  const near=(R,m,p)=>rectDist(p,R)>=m.r-1e-6&&rectDist(p,R)<=m.r+0.02;   // en contacto de peana con el rectángulo (sin solaparlo)
  const touchBand=(m,p,ax,v,sgn)=>0;
  DEPLOY.shortCuts=(S,W,H)=>{const ws=S.models.filter(m=>m.side==='evil').sort((x,y)=>x.id-y.id);const at=new Map([[ws[0]&&ws[0].id,'N'],[ws[1]&&ws[1].id,'S'],[ws[2]&&ws[2].id,'W']]);
    const edgePos=(e,m)=>e==='N'?{x:24,y:H-m.r}:e==='S'?{x:24,y:m.r}:e==='W'?{x:m.r,y:24}:{x:W-m.r,y:24};
    const edgeZone=(e,m)=>({test:p=>{const q=edgePos(e,m);return Math.abs(p.x-q.x)<=0.6&&Math.abs(p.y-q.y)<=0.6}});
    return[{side:'evil',match:m=>at.has(m.id),zone:(S2,m)=>edgeZone(at.get(m.id),m),snap:(S2,m)=>{m.pos=edgePos(at.get(m.id),m)}},       // un Espectro tocando el centro de cada borde N, S y O
      {side:'good',match:m=>/^Gildor/i.test(m.name||''),zone:(S2,m)=>edgeZone('E',m),snap:(S2,m)=>{m.pos=edgePos('E',m)}},                 // Gildor tocando el centro del borde este
      {side:'good',match:m=>/^(Frodo|Samwise|Peregrin)/i.test(m.name||''),zone:(S2,m)=>({test:p=>Math.abs(p.x-12)>=m.r-1e-6&&Math.abs(p.x-12)<=m.r+0.6}),
        snap:(S2,m)=>{const sg=m.pos.x>=12?1:-1;m.pos={x:12+sg*(m.r+0.01),y:m.pos.y}}}]};   // los Hobbits en contacto de peana con el seto (a uno u otro lado)
  DEPLOY.buckleberryFerry=(S,W,H)=>[{side:'evil',match:()=>true,zone:(S2,m)=>({test:p=>Math.abs(p.x-24)+m.r<=3+1e-6})},                         // los Espectros a ≤3" de la línea central N-S
    {side:'good',match:()=>true,zone:(S2,m)=>({test:p=>p.x-m.r>=6-1e-6&&p.x+m.r<=12+1e-6})}];                                          // los Hobbits entre 6" y 12" del borde oeste
  DEPLOY.maggotCrop=(S,W,H)=>[{side:'good',match:m=>isDogRe.test(m.name||''),zone:(S2,m)=>({test:p=>rectDist(p,FM.kennel)>=m.r-1e-6&&rectDist(p,FM.kennel)<=m.r+0.6}),snap:(S2,m)=>{const R=FM.kennel,q={x:Math.min(Math.max(m.pos.x,R.x0),R.x1),y:Math.min(Math.max(m.pos.y,R.y0),R.y1)},d=Math.hypot(m.pos.x-q.x,m.pos.y-q.y)||1;   // la rejilla de despliegue es gruesa: se pega la peana a la perrera
      m.pos={x:q.x+(m.pos.x-q.x)/d*(m.r+0.01),y:q.y+(m.pos.y-q.y)/d*(m.r+0.01)}}},                      // Grip, Fang y Wolf tocando la perrera
    {side:'evil',match:()=>true,zone:(S2,m)=>({test:p=>GG.dist(p,FM.stash)+m.r<=3+1e-6})}];                                                    // los cuatro Hobbits a ≤3" del Marcador de Alijo
  DEPLOY.oldForest=(S,W,H)=>[{side:'good',match:()=>true,zone:(S2,m)=>({test:p=>Math.abs(p.x-m.r)<=0.6&&Math.abs(p.y-12)<=4*m.r+0.6}),
    snap:(S2,m)=>{const hs=S2.models.filter(x=>x.side==='good'&&/^(Frodo|Samwise|Meriadoc|Peregrin)/i.test(x.name||'')).sort((x,y)=>x.id-y.id),i=hs.indexOf(m),r=m.r;m.pos={x:r,y:12+(2*i-3)*r}}}];   // tocando el borde oeste lo más cerca posible del centro
  DEPLOY.fogBarrow=(S,W,H)=>{const BWr=2.5,pts=[{x:12,y:12},{x:36,y:12},{x:12,y:36},{x:36,y:36}];
    const wl=S.models.filter(m=>m.side==='evil').sort((a,b)=>a.id-b.id),ix=m=>wl.indexOf(m);
    return[{side:'evil',match:()=>true,zone:(S2,m)=>({test:p=>{const c=pts[ix(m)],d=GG.dist(p,c);return d>=BWr+m.r-1e-6&&d<=BWr+m.r+0.6}}),
        snap:(S2,m)=>{const c=pts[ix(m)],a=Math.atan2(m.pos.y-c.y,m.pos.x-c.x),an=Math.round(a/(Math.PI/8))*Math.PI/8;m.pos={x:c.x+Math.cos(an)*(BWr+m.r+0.01),y:c.y+Math.sin(an)*(BWr+m.r+0.01)}}},   // cada Barrow-wight tocando un Túmulo distinto
      {side:'good',match:m=>/^(Frodo|Samwise|Meriadoc|Peregrin)/i.test(m.name||''),zone:(S2,m)=>({test:p=>p.x-m.r>=12-1e-6&&p.x+m.r<=24+1e-6&&pts.every(c=>GG.dist(p,c)>=BWr+m.r+0.06)})}]};   // Hobbits entre 12" y 24" del borde oeste (fuera de los Túmulos)
  DEPLOY.nazgulBree=(S,W,H)=>[{side:'good',match:m=>/^Harry Goatleaf/i.test(m.name||''),zone:(S2,m)=>({test:p=>Math.abs(p.x-3)<=0.6&&Math.abs(p.y-24)<=0.6}),snap:(S2,m)=>{m.pos={x:3,y:24}}},   // Harry Goatleaf a 3" del centro del borde oeste
    {side:'good',match:()=>true,zone:()=>({test:()=>true})},{side:'evil',match:()=>true,zone:()=>({test:()=>true})}];   // el resto entra después (Pony / puertas)
  DEPLOY.weathertop=(S,W,H)=>[{side:'good',match:m=>/^Frodo/i.test(m.name||''),zone:()=>({test:p=>GG.dist(p,{x:12,y:12})<=0.6}),snap:(S2,m)=>{m.pos={x:12,y:12}}},   // Frodo en el centro de Weathertop
    {side:'good',match:m=>/^(Samwise|Meriadoc|Peregrin)/i.test(m.name||''),zone:()=>({test:p=>GG.dist(p,{x:12,y:12})<=2.5}),snap:(S2,m)=>{const i=({S:0,M:1,P:2})[(m.name||'')[0]]||0,a=Math.PI/2+i*2*Math.PI/3,d=1.2;m.pos={x:12+Math.cos(a)*d,y:12+Math.sin(a)*d}}},   // los demás Hobbits rodeándolo
    {side:'good',match:()=>true,zone:()=>({test:()=>true})},
    {side:'evil',match:m=>/^(Ringwraith|The Witch-king)/i.test(m.name||''),zone:(S2,m)=>({test:p=>Math.abs(GG.dist(p,{x:12,y:12})-(6+m.r))<=0.5}),snap:(S2,m)=>{const a=Math.atan2(m.pos.y-12,m.pos.x-12);m.pos={x:12+Math.cos(a)*(6+m.r+0.001),y:12+Math.sin(a)*(6+m.r+0.001)}}},   // tocando el borde de Amon Sûl
    {side:'evil',match:()=>true,zone:()=>({test:()=>true})}];
  DEPLOY.flightFord=(S,W,H)=>{const ar=()=>S.models.find(m=>/^Arwen/i.test(m.name||'')&&m.side==='good'),nz=S.models.filter(m=>m.side==='evil'&&/^(Ringwraith|The Witch-king)/i.test(m.name||'')).sort((a,b)=>a.id-b.id).slice(0,5).map(m=>m.id);
    return[{side:'good',match:m=>/^Arwen/i.test(m.name||''),zone:()=>({test:p=>p.x<=6+1e-9})},   // Arwen a 6" del borde oeste
      {side:'good',match:()=>true,zone:()=>({test:()=>true})},
      {side:'evil',match:m=>nz.includes(m.id),zone:(S2,m)=>({test:p=>p.x<=6+1e-9&&(!ar()||GG.dist(p,ar().pos)-m.r-ar().r>=1)})},   // Rey Brujo y cuatro Espectros a 6" del borde oeste y a más de 1" de Arwen
      {side:'evil',match:()=>true,zone:()=>({test:()=>true})}]};
  DEPLOY.wargsNight=(S,W,H)=>{const isWW=m=>m.side==='evil'&&/^Wild Wargs?$/i.test(m.name||''),ws=S.models.filter(isWW).sort((a,b)=>a.id-b.id).map(m=>m.id),ix=m=>ws.indexOf(m.id),c={x:24,y:24};
    return[{side:'good',match:()=>true,zone:(S2,m)=>({test:p=>GG.dist(p,c)-m.r<=3+1e-6})},   // dentro de 3" del centro del tablero
      {side:'evil',match:m=>/^Wild Warg Chieftain/i.test(m.name||''),zone:(S2,m)=>({test:p=>[[24,48-m.r],[24,m.r],[m.r,24],[48-m.r,24]].some(q=>GG.dist(p,{x:q[0],y:q[1]})<=0.6)}),snap:(S2,m)=>{const qs=[[24,48-m.r-0.001],[24,m.r+0.001],[m.r+0.001,24],[48-m.r-0.001,24]].sort((a,b)=>GG.dist(m.pos,{x:a[0],y:a[1]})-GG.dist(m.pos,{x:b[0],y:b[1]}));m.pos={x:qs[0][0],y:qs[0][1]}}},   // tocando el centro de cualquier borde
      {side:'evil',match:m=>isWW(m),zone:(S2,m)=>({test:p=>{const e=['N','E','W'][Math.floor(ix(m)/6)];return e==='N'?p.y+m.r>=48-0.6:e==='E'?p.x+m.r>=48-0.6:p.x-m.r<=0.6}}),snap:(S2,m)=>{const e=['N','E','W'][Math.floor(ix(m)/6)];if(e==='N')m.pos={x:m.pos.x,y:48-m.r-0.001};else if(e==='E')m.pos={x:48-m.r-0.001,y:m.pos.y};else m.pos={x:m.r+0.001,y:m.pos.y}}},   // seis Wargs salvajes tocando cada borde norte, este y oeste
      {side:'evil',match:()=>true,zone:()=>({test:()=>true})}]};
  DEPLOY.gatesMoria=(S,W,H)=>{const isW=m=>m.side==='evil'&&/Watcher/i.test(m.name||''),fr=()=>S.models.find(m=>m.side==='good'&&/^Frodo/i.test(m.name||'')),pf=()=>({poly:GM_POOL,c:{x:5.3,y:6},r:9});
    return[{side:'evil',match:isW,zone:(S2,m)=>({test:p=>GG.dist(p,{x:0,y:0})-m.r<=6+1e-6})},   // a 6" de la esquina suroeste
      {side:'good',match:m=>/^Frodo/i.test(m.name||''),zone:(S2,m)=>({test:p=>GG.featHit(pf(),p.x,p.y,m.r+0.02)})},   // Frodo tocando el estanque
      {side:'good',match:m=>/^(Samwise|Meriadoc|Peregrin)/i.test(m.name||''),zone:(S2,m)=>({test:p=>!GG.featHit(pf(),p.x,p.y,m.r-1e-6)&&(!fr()||GG.dist(p,fr().pos)-m.r-fr().r<=6+1e-6)})},   // los demás Hobbits a 6" de Frodo (asunción: «a 6» = como máximo), fuera del estanque
      {side:'good',match:()=>true,zone:(S2,m)=>({test:p=>p.x+m.r>=24-0.6&&Math.abs(p.y-GM_GATE.y)+m.r<=GM_GATE.half+0.6}),snap:(S2,m)=>{m.pos={x:24-m.r-0.001,y:m.pos.y}}},   // el resto tocando las puertas
      {side:'evil',match:()=>true,zone:()=>({test:()=>true})}]};
  DEPLOY.balinTomb=(S,W,H)=>{const c={x:12,y:12},clear=(p,m)=>rectDist(p,BT_TOMB)>=m.r+0.001&&BT_PILLARS.every(q=>GG.dist(p,q)>=q.r+m.r+0.001)&&GG.dist(p,{x:BT_WELL.x,y:BT_WELL.y})>=BT_WELL.r+m.r+0.001;
    return[{side:'evil',match:m=>/^Cave Troll/i.test(m.name||''),zone:()=>({test:()=>true})},   // el Trol llegará más tarde
      {side:'good',match:()=>true,zone:(S2,m)=>({test:p=>GG.dist(p,c)-m.r<=6+1e-6&&clear(p,m)})},   // la Compañía a 6" del centro del tablero
      {side:'evil',match:()=>true,zone:(S2,m)=>({test:p=>GG.dist(p,{x:BT_DOOR.x,y:0})-m.r<=6+1e-6&&clear(p,m)})}]};   // los Trasgos a 6" de la puerta
  DEPLOY.dwarrowdelf=(S,W,H)=>[{side:'evil',match:()=>true,zone:()=>({test:()=>true})},
    {side:'good',match:()=>true,zone:(S2,m)=>({test:p=>p.x-m.r>=-1e-9&&p.x+m.r<=6+1e-6&&p.y>=16&&p.y<=18})}];   // la posición exacta (dos filas) se fija en setup
  DEPLOY.bridgeKhazad=(S,W,H)=>{const evs=S.models.filter(m=>m.side==='evil'&&!isBalrog(m)).sort((a,b)=>a.id-b.id),north=new Set(evs.filter((m,i)=>i%2===0).map(m=>m.id));   // el Mal reparte los Trasgos en dos mitades iguales (Capit\u00e1n y 12 Trasgos cada una)
    return[{side:'evil',match:m=>isBalrog(m),zone:()=>({test:()=>true})},
      {side:'good',match:()=>true,zone:(S2,m)=>({test:p=>p.x-m.r>=6-1e-6&&p.x+m.r<=12+1e-6&&p.y-m.r>=18-1e-6&&p.y+m.r<=30+1e-6})},   // entre 6" y 12" del borde oeste, a 18" o m\u00e1s de los bordes norte y sur
      {side:'evil',match:m=>north.has(m.id),zone:(S2,m)=>({test:p=>48-p.y-m.r<=12+1e-6&&p.y+m.r<=48&&p.x+m.r<=KB_CH.x0+1e-6})},
      {side:'evil',match:m=>!north.has(m.id),zone:(S2,m)=>({test:p=>p.y-m.r<=12+1e-6&&p.x+m.r<=KB_CH.x0+1e-6})}]};
  DEPLOY.lothlorien=(S,W,H)=>[{side:'good',match:m=>loIsElf(m),zone:()=>({test:()=>true})},{side:'evil',match:m=>loIsWarg(m),zone:()=>({test:()=>true})},
    {side:'good',match:()=>true,zone:(S2,m)=>({test:p=>p.x-m.r>=12-1e-6&&p.x+m.r<=18+1e-6})},   // la Compa\u00f1\u00eda a 6" de la orilla este del r\u00edo
    {side:'evil',match:()=>true,zone:(S2,m)=>({test:p=>p.x+m.r<=LO_R.x0+1e-6})}];   // los Trasgos al oeste del r\u00edo
  DEPLOY.aragornStand=(S,W,H)=>{const sc=S.models.filter(asIsWarrior).sort((a,b)=>a.id-b.id),half=new Set(sc.slice(0,12).map(m=>m.id));
    for(const m of S.models)if(asIsUruk(m)&&!asIsWarrior(m)&&!/^Lurtz/i.test(m.name))m.reserveStart=true;for(const m of sc)if(!half.has(m.id))m.reserveStart=true;
    const touch=(S2,m)=>{const q=AS_SEAT,cx=Math.max(q.x0,Math.min(q.x1,m.pos.x)),cy=Math.max(q.y0,Math.min(q.y1,m.pos.y)),dx=m.pos.x-cx,dy=m.pos.y-cy,L=Math.hypot(dx,dy)||1;m.pos={x:cx+dx/L*(m.r+0.01),y:cy+dy/L*(m.r+0.01)}};   // en contacto de peana con el Trono
    return[{side:'evil',match:m=>m.reserveStart,zone:()=>({test:()=>true})},{side:'good',match:m=>/^(Legolas|Gimli)/i.test(m.name||''),zone:()=>({test:()=>true})},
      {side:'good',match:()=>true,zone:(S2,m)=>({test:p=>rectDist(p,AS_SEAT)>=m.r-1e-6&&rectDist(p,AS_SEAT)<=m.r+0.6}),snap:touch},
      {side:'evil',match:()=>true,zone:(S2,m)=>({test:p=>48-p.y-m.r<=3+1e-6&&p.y+m.r<=48})}]};   // Lurtz y la mitad de los Exploradores a 3" del borde norte
  DEPLOY.boromirRedemption=(S,W,H)=>{const bor=S.models.find(brIsBoro),br=bor?bor.r:0.5;
    return[{side:'good',match:brIsBoro,zone:(S2,m)=>({test:p=>Math.hypot(p.x-24,p.y-24)<=m.r+0.5}),snap:(S2,m)=>{m.pos={x:24,y:24}}},
      {side:'good',match:()=>true,zone:(S2,m)=>({test:p=>{const d=Math.hypot(p.x-24,p.y-24)-m.r-br;return d>=0.01&&d<=3-1e-6}})},
      {side:'evil',match:()=>true,zone:(S2,m)=>({test:p=>(48-p.y-m.r<=3+1e-6&&p.y+m.r<=48)||(p.x-m.r<=3+1e-6&&p.x-m.r>=0)})}]};   // a 3" del borde norte u oeste
  DEPLOY.breakingFellowship=(S,W,H)=>{const scs=S.models.filter(asIsWarrior).sort((a,b)=>a.id-b.id),near=new Set(),cnt={};
    for(const m of scs){const k=bfKind(m);cnt[k]=(cnt[k]||0)+1;if(cnt[k]<=3)near.add(m.id)}   // 9 Exploradores (3 de cada tipo) junto a Boromir; el resto junto al resto del Bien
    const bor=()=>S.models.find(bfIsBoro),trio=()=>S.models.filter(m=>bfTrio(m)&&m.deployed);
    return[{side:'good',match:bfIsBoro,zone:(S2,m)=>({test:p=>Math.hypot(p.x,p.y-24)-m.r<=6+1e-6&&p.x-m.r>=0})},
      {side:'good',match:bfTrio,zone:(S2,m)=>({test:p=>W-p.x-m.r<=6+1e-6&&p.x+m.r<=W})},
      {side:'evil',match:bfIsLurtz,zone:(S2,m)=>({test:p=>Math.hypot(p.x-24,p.y-24)<=m.r+0.5}),snap:(S2,m)=>{m.pos={x:24,y:24}}},
      {side:'evil',match:m=>!bfIsLurtz(m)&&(near.has(m.id)||/Scout Captain/i.test(m.name)),zone:(S2,m)=>({test:p=>{const b=bor();return !!b&&G.dist(p,b.pos)-m.r-b.r<=12+1e-6}})},
      {side:'evil',match:()=>true,zone:(S2,m)=>({test:p=>trio().some(t=>G.dist(p,t.pos)-m.r-t.r<=12+1e-6)})}]};
  DEPLOY.ambushAmonHen=(S,W,H)=>{S.boats=AH_BOATS.map(b=>Object.assign({},b));
    const sc=S.models.filter(asIsWarrior).sort((a,b)=>a.id-b.id),cnt={},seatSet=new Set();
    for(const m of sc){const k=ahKind(m);cnt[k]=(cnt[k]||0)+1;if(cnt[k]<=4)seatSet.add(m.id)}   // 12 Exploradores (4 de cada tipo) junto al Asiento; los otros 12 junto a Lurtz
    const bor=()=>S.models.find(m=>m.side==='good'&&/^Boromir/i.test(m.name)&&m.deployed);
    const boatGap=(p,m)=>Math.min(...S.boats.map(b=>ahGap(p,m,b)));
    const mates=m=>S.models.filter(x=>x.side==='good'&&x.deployed&&x!==m&&/^(Boromir|Meriadoc|Peregrin)/i.test(x.name));
    const trioZone=(S2,m)=>({test:p=>{const g=boatGap(p,m);return g>=6-1e-6&&g<=12+1e-6&&mates(m).every(x=>G.dist(p,x.pos)-m.r-x.r<=1+1e-6)}});
    const nearSeat=(S2,m)=>({test:p=>rectDist(p,AH_SEAT)-m.r<=6+1e-6&&rectDist(p,AH_SEAT)>=m.r-1e-6});
    const nearBor=(S2,m)=>({test:p=>{const b=bor();if(!b)return false;const g=G.dist(p,b.pos)-m.r-b.r;return g>=6-1e-6&&g<=12+1e-6}});
    return[{side:'good',match:ahName(/^(Aragorn|Frodo)/i),zone:(S2,m)=>({test:p=>rectDist(p,AH_SEAT)>=m.r-1e-6&&rectDist(p,AH_SEAT)<=m.r+0.6}),snap:(S2,m)=>{const q=AH_SEAT,cx=Math.max(q.x0,Math.min(q.x1,m.pos.x)),cy=Math.max(q.y0,Math.min(q.y1,m.pos.y)),dx=m.pos.x-cx,dy=m.pos.y-cy,L=Math.hypot(dx,dy)||1;m.pos={x:cx+dx/L*(m.r+0.01),y:cy+dy/L*(m.r+0.01)}}},
      {side:'good',match:ahName(/^(Legolas|Gimli)/i),zone:(S2,m)=>({test:p=>Math.hypot(W-p.x,H-p.y)-m.r<=6+1e-6&&p.x+m.r<=W&&p.y+m.r<=H})},
      {side:'good',match:ahName(/^Boromir/i),zone:(S2,m)=>({test:p=>{const g=boatGap(p,m);return g>=6-1e-6&&g<=12+1e-6}})},
      {side:'good',match:ahName(/^(Meriadoc|Peregrin)/i),zone:trioZone},
      {side:'evil',match:m=>/Scout Captain/i.test(m.name)||seatSet.has(m.id),zone:nearSeat},
      {side:'evil',match:()=>true,zone:nearBor},
      {side:'good',match:ahName(/^Samwise/i),zone:(S2,m)=>({test:p=>S.models.every(x=>x===m||x.side!=='good'||!x.deployed||G.dist(p,x.pos)-m.r-x.r>=12-1e-6)})}]};
  DEPLOY.deadMarshes=(S,W,H)=>{const sp=S.models.filter(dmIsSpec);return[
    {side:'good',match:()=>true,zone:(S2,m)=>({test:p=>p.x-m.r<=0.6&&Math.abs(p.y-H/2)<=4}),snap:(S2,m)=>{m.pos={x:m.r,y:m.pos.y}}},
    ...DM_MARSH.map((z,i)=>({side:'evil',match:m=>sp[i]===m,zone:(S2,m)=>({test:p=>Math.hypot(p.x-z.sx,p.y-z.sy)<=0.6}),snap:(S2,m)=>{m.pos={x:z.sx,y:z.sy}}})),
    {side:'evil',match:m=>dmIsWr(m),zone:(S2,m)=>({test:p=>W-p.x-m.r<=0.6&&Math.abs(p.y-H/2)<=1.5}),snap:(S2,m)=>{m.pos={x:W-m.r,y:H/2}}}]};
  DEPLOY.ambushIthilien17=(S,W,H)=>{const bs=S.models.filter(m=>m.side==='evil'&&m.isBeast&&/Mumak/i.test(m.name));
    const good=S.models.filter(m=>m.side==='good'),A=new Set(good.filter(m=>/^Faramir/i.test(m.name)).concat(good.filter(m=>/^Ranger of Gondor|^Rangers? of Gondor/i.test(m.name)).slice(0,12)).map(m=>m.id));   // mitad de Faramir: Faramir + 12 Rangers
    return[{side:'evil',match:m=>m.isBeast&&/Mumak/i.test(m.name),zone:(S2,m)=>({test:p=>p.x-m.r<=1.1&&Math.abs(p.y-(bs.indexOf(m)?21.3:26.4))<=1.5}),snap:(S2,m)=>{m.pos={x:m.r,y:bs.indexOf(m)?21.3:26.4}}},   // tocando el borde oeste, como en el mapa
      {side:'evil',match:()=>true,zone:(S2,m)=>({test:p=>bs.some(b=>G.dist(p,b.pos)-b.r-m.r<=6+1e-9)})},
      {side:'good',match:m=>A.has(m.id),zone:(S2,m)=>({test:p=>p.y+m.r<=6+1e-9})},
      {side:'good',match:()=>true,zone:(S2,m)=>({test:p=>p.y-m.r>=H-6-1e-9})}]};
  DEPLOY.osgiliath17=(S,W,H)=>[
    {side:'good',match:m=>/^(Faramir|Frodo|Samwise|Sm\u00e9agol)/i.test(m.name||''),zone:(S2,m)=>({test:p=>Math.hypot(p.x-12,p.y-H/2)<=2.5})},
    {side:'good',match:()=>true,zone:(S2,m)=>({test:p=>p.x-m.r>=9-1e-9&&p.x+m.r<=W-9+1e-9&&p.y+m.r<=H-9+1e-9})},
    {side:'evil',match:m=>/^Ringwraith/i.test(m.name||''),zone:{test:()=>true}},
    {side:'evil',match:()=>true,zone:(S2,m)=>({test:p=>p.x+m.r<=3+1e-9||p.x-m.r>=W-3-1e-9||p.y-m.r>=H-3-1e-9})}];
  DEPLOY.shelobsLair=(S,W,H)=>[{side:'good',match:m=>slIsFrodo(m),zone:(S2,m)=>({test:p=>Math.hypot(p.x-W/2,p.y-H/2)<=1.2})},
    {side:'good',match:m=>slIsSam(m),zone:(S2,m)=>({test:p=>p.x-m.r<=0.6+1e-9&&Math.abs(p.y-H/2)<=1.2}),snap:(S2,m)=>{m.pos={x:m.r,y:H/2}}},                 // Sam tocando el centro del borde oeste
    {side:'evil',match:m=>slIsShelob(m),zone:(S2,m)=>({test:p=>p.y-m.r<=0.6+1e-9&&Math.abs(p.x-W/2)<=1.2}),snap:(S2,m)=>{m.pos={x:W/2,y:m.r}}},                  // Shelob tocando el centro del borde sur
    {side:'evil',match:m=>slIsSm(m),zone:(S2,m)=>({test:p=>!slInRock(p,m.r)&&S2.models.every(o=>o===m||!o.alive||!o.pos||o.deployed!==true||Math.hypot(o.pos.x-p.x,o.pos.y-p.y)-o.r-m.r>=12-1e-9)})}];   // Sm\u00e9agol a \u226512\" de cualquier otro modelo
  DEPLOY.cirithUngol=(S,W,H)=>{const sam={side:'good',match:m=>cuIsSam(m),zone:(S2,m)=>({test:p=>p.x-m.r<=0.6&&p.y-m.r<=0.6}),snap:(S2,m)=>{m.pos={x:m.r,y:m.r}}};
    const oct=(p,m)=>Math.hypot(p.x-CU.octC.x,p.y-CU.octC.y)<CU.octA/Math.cos(Math.PI/8)+m.r;
    const inside=(p,m)=>p.x-m.r>=3-1e-9&&p.y-m.r>=3-1e-9&&!(p.x<8&&p.y<8&&p.x+p.y<12)&&!oct(p,m);   // dentro de las murallas (incluidas sus almenas, la muralla interior y lo alto de la base), fuera del oct\u00f3gono y de la puerta
    const zone=(S2,m)=>({test:p=>inside(p,m)&&Math.hypot(p.x-12.5,p.y-12.5)-m.r-25/25.4/2>=1-1e-9&&S2.models.every(o=>o===m||!o.alive||!o.pos||o.deployed!==true||cuIsSam(o)||Math.hypot(o.pos.x-p.x,o.pos.y-p.y)-o.r-m.r>=2-1e-9)});
    const evil=S.models.filter(m=>m.side==='evil').sort((a,b)=>(b.hero?1:0)-(a.hero?1:0)),good=S.models.filter(m=>m.side==='good'&&!cuIsSam(m)).sort((a,b)=>(b.hero?1:0)-(a.hero?1:0));
    const rules=[sam];for(let i=0;i<Math.max(evil.length,good.length);i++){if(evil[i])rules.push({side:'evil',match:m=>m===evil[i],zone});if(good[i])rules.push({side:'good',match:m=>m===good[i],zone})}   // se alternan, empieza el Mal
    return rules};
  DEPLOY.plateauGorgoroth=(S,W,H)=>[
    {side:'good',match:m=>/^Frodo/.test(m.name),zone:(S2,m)=>({test:p=>p.x-m.r<=0.6&&Math.abs(p.y-12)<=1.5})},
    {side:'good',match:m=>/^Samwise/.test(m.name),zone:(S2,m)=>({test:p=>p.x-m.r<=0.6&&Math.abs(p.y-12)<=2.5})},
    {side:'evil',match:()=>true,zone:(S2,m)=>({test:p=>Math.hypot(p.x-12,p.y)-m.r<=6+1e-9&&p.y-m.r>=-1e-9})}];   // a 6" del centro del borde sur
  DEPLOY.endAllThings=(S,W,H)=>{const gd=m=>m.side==='good'&&!eaIsFr(m)&&!eaIsSam(m);
    const gateGood=S.models.filter(gd).sort((a,b)=>(b.hero?1:0)-(a.hero?1:0));
    const rules=[{side:'good',match:m=>eaIsFr(m),zone:(S2,m)=>({test:p=>p.x-EA_OX-m.r<=0.6&&p.y-m.r<=0.6}),snap:(S2,m)=>{m.pos={x:EA_OX+m.r,y:m.r}}},
      {side:'good',match:m=>eaIsSam(m),zone:(S2,m)=>({test:p=>p.x-EA_OX>=0&&p.x-EA_OX-m.r<=1.8&&p.y-m.r<=0.6})},
      {side:'good',match:gd,zone:(S2,m)=>({test:p=>p.x<48&&GG.dist(p,EA_GC)-m.r<=6+1e-9})},
      {side:'evil',match:m=>eaIsGol(m),zone:()=>({test:()=>true})},
      {side:'evil',match:()=>true,zone:(S2,m)=>({test:p=>p.x-m.r>=0&&p.x+m.r<=48&&p.y-m.r>=0&&p.y+m.r<=48&&S2.models.every(o=>!o.alive||!o.pos||o.side!=='good'||o.deployed!==true||o.pos.x>60||GG.dist(o.pos,p)-o.r-m.r>=6-1e-9)})}];   // en el campo de la Puerta Negra, a 6" o m\u00e1s de cualquier modelo del Bien
    return rules};
  DEPLOY.tamingSmeagol=(S,W,H)=>[{side:'good',match:()=>true,zone:(S2,m)=>({test:p=>Math.hypot(p.x-W/2,p.y-H/2)<=1.2})},
    {side:'evil',match:()=>true,zone:(S2,m)=>({test:p=>W-p.x-m.r<=0.6&&p.x+m.r<=W}),snap:(S2,m)=>{m.pos={x:W-m.r,y:m.pos.y}}}];   // Frodo y Sam en el centro; Gollum tocando el borde este
  // ===== Bonus de campa\u00f1a de despliegue [17-p70-76]: cada regla nueva se antepone a las del escenario =====
  const dpIn=(S,k)=>CX(S,k),nr=(p,c,m,d)=>GG.dist(p,c)-m.r<=d+1e-6;
  const adj={
    shortCuts:(S,W,H,r)=>{if(dpIn(S,'gildorEast'))r.unshift({side:'good',match:m=>/^Gildor/i.test(m.name||''),zone:(S2,m)=>({test:p=>nr(p,{x:W,y:H/2},m,3)&&p.x+m.r<=W&&p.y-m.r>=0&&p.y+m.r<=H})});   // Gildor a \u22643" del centro del borde este
      if(dpIn(S,'hobbitsHedge'))r.unshift({side:'good',match:m=>/^(Frodo|Samwise|Peregrin)/i.test(m.name||''),zone:(S2,m)=>({test:p=>12-p.x-m.r>=-1e-6&&12-p.x-m.r<=0.6}),snap:(S2,m)=>{m.pos={x:12-(m.r+0.01),y:m.pos.y}}})},   // en contacto con el seto, por su lado oeste
    buckleberryFerry:(S,W,H,r)=>{if(dpIn(S,'hobbits6to15'))r.unshift({side:'good',match:()=>true,zone:(S2,m)=>({test:p=>p.x-m.r>=6-1e-6&&p.x+m.r<=15+1e-6})})},   // Hobbits entre 6" y 15" del borde oeste
    oldForest:(S,W,H,r)=>{if(dpIn(S,'hobbitsCentre3'))r.unshift({side:'good',match:()=>true,zone:(S2,m)=>({test:p=>nr(p,{x:0,y:H/2},m,3)&&p.x-m.r>=0&&p.y-m.r>=0&&p.y+m.r<=H})})},   // a \u22643" del centro del borde oeste
    gatesMoria:(S,W,H,r)=>{if(dpIn(S,'gatesDeploy3')){const gd=(p)=>{const dy=Math.max(Math.abs(p.y-GM_GATE.y)-GM_GATE.half,0);return Math.hypot(24-p.x,dy)};
        const i=r.findIndex(x=>x.side==='good'&&String(x.zone).includes('GM_GATE'));if(i>=0)r.splice(i,1,{side:'good',match:()=>true,zone:(S2,m)=>({test:p=>p.x+m.r<=24+1e-6&&gd(p)-m.r<=3+1e-6})})}},   // el resto a \u22643" de las puertas
    deadMarshes:(S,W,H,r)=>{if(dpIn(S,'dm6west'))r.unshift({side:'good',match:m=>/^(Frodo|Samwise|Sm)/i.test(m.name||''),zone:(S2,m)=>({test:p=>nr(p,{x:0,y:H/2},m,6)&&p.x-m.r>=0})});
      if(dpIn(S,'dmRw6east'))r.unshift({side:'evil',match:m=>/^Ringwraith/i.test(m.name||''),zone:(S2,m)=>({test:p=>nr(p,{x:W,y:H/2},m,6)&&p.x+m.r<=W})})},
    shelobsLair:(S,W,H,r)=>{if(dpIn(S,'sam6'))r.unshift({side:'good',match:m=>slIsSam(m),zone:(S2,m)=>({test:p=>nr(p,{x:0,y:H/2},m,6)&&p.x-m.r>=0})})}};   // Sam a \u22646" del centro del borde oeste
  for(const id of Object.keys(adj)){const f0=DEPLOY[id];if(!f0)continue;DEPLOY[id]=(S,W,H)=>{const r=f0(S,W,H);adj[id](S,W,H,r);return r}}
};
const isDogRe=/Maggot's Dogs|^(Grip|Fang|Wolf)/i;
module.exports.FM=FM;module.exports.BF=BF;module.exports.BW=BW;module.exports.BREE=BREE;module.exports.rowFerry=null;
