'use strict';
// Ejecuta una partida de forma determinista y la "repite" desde el principio cada vez que el jugador humano decide.
// El motor es síncrono: cuando necesita una decisión humana que aún no está en el registro, lanza Pending; la interfaz la muestra,
// añade la respuesta (índice de opción) al registro y vuelve a ejecutar la partida desde cero con la misma semilla.
const R=require('./roster');
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const sideOf=(S,kind,ctx)=>{const a=ctx.model||ctx.hero||ctx.brand||ctx.gothmog||ctx.oin||ctx.h||ctx.charge||ctx.engine||ctx.challenger;return a&&a.side?a.side:ctx.side?ctx.side:S.priority};
class Pending{constructor(d){this.pending=true;Object.assign(this,d)}}
const SCN={libre:null,asedio:null,domination:'domination',holdground:'holdground',capture:'capture'};
const OBJ=id=>id==='holdground'?[{x:0,y:0}]:id==='capture'?[{x:0,y:-7,owner:null},{x:0,y:7,owner:null},{x:0,y:0,owner:null}]:id==='domination'?[{x:0,y:0},{x:-6,y:-9},{x:6,y:9}]:[];
// colocación: filas enfrentadas; héroes al frente y centrados, modelos grandes con más separación
function layout(side,models,xFront){const dir=side==='good'?1:-1;const ms=models.slice().sort((a,b)=>(b.hero?1:0)-(a.hero?1:0));
  const perCol=Math.max(6,Math.ceil(Math.sqrt(ms.length*1.6)));let col=0,row=0,cy=0;const cols=[];
  ms.forEach((m,i)=>{const c=Math.floor(i/perCol);(cols[c]=cols[c]||[]).push(m)});
  cols.forEach((arr,c)=>{const sp=Math.max(1.25,...arr.map(m=>m.r*2+0.35));const x=-dir*0+ (side==='good'?-xFront:xFront)-dir*c*sp;
    arr.forEach((m,k)=>{const y=(k-(arr.length-1)/2)*sp;m.pos={x,y}})})}
// Asalto a la fortaleza (experimental): muro con puerta; atacantes al sur con escalas y ariete, defensores tras el muro
function layoutV(models,yFront,dir){const ms=models.slice().sort((a,b)=>(b.hero?1:0)-(a.hero?1:0));const perRow=Math.max(8,Math.ceil(ms.length/4));
  const rows=[];ms.forEach((m,i)=>{const r=Math.floor(i/perRow);(rows[r]=rows[r]||[]).push(m)});
  rows.forEach((arr,r)=>{const sp=Math.max(1.25,...arr.map(m=>m.r*2+0.35));arr.forEach((m,k)=>{m.pos={x:(k-(arr.length-1)/2)*sp,y:yFront+dir*r*sp}})})}
function siegeLayout(cfg,forces){const att=cfg.attacker||'evil',def=att==='evil'?'good':'evil';
  layoutV(forces[att].models,-10,-1);layoutV(forces[def].models,2.2,1)}
function siegeSetup(S,cfg,forces){const att=cfg.attacker||'evil',def=att==='evil'?'good':'evil',FT=S.__FT;
  const W=(a,b)=>({type:'obstacle',kind:'wall',scalable:false,h:4,a,b});
  S.terrain=(S.terrain||[]).concat([W({x:-20,y:0},{x:-2,y:0}),W({x:2,y:0},{x:20,y:0})]);FT.addGate(S,{a:{x:-2,y:0},b:{x:2,y:0},D:8,W:3,owner:def});
  const inf=forces[att].models.filter(m=>!m.hero&&!m.cav&&!m.siege&&m.alive);const sg=cfg.siege||{};const used=new Set();
  const pick=(n,x,ids)=>{let ms=(ids||[]).map(id=>S.models.find(m=>m.id===id)).filter(m=>m&&m.alive&&!used.has(m.id));
    if(!ms.length)ms=inf.filter(m=>!used.has(m.id)).sort((a,b)=>Math.abs(a.pos.x-x)-Math.abs(b.pos.x-x)).slice(0,n);ms.forEach(m=>used.add(m.id));return ms};
  const L=[-9,9];S.ladders=[];for(let i=0;i<2;i++){const ms=pick(2,L[i],(sg.ladders||[])[i]);if(!ms.length)continue;const l=FT.newLadder(S,{side:att,h:4,pos:{x:L[i],y:-8}});FT.carryTogether(S,l,ms)}
  const rm=pick(4,0,sg.ram);if(rm.length)FT.addRam(S,rm);S.siegeInfo={attacker:att,defender:def}}
// Escenografía por defecto de las batallas campales (libro p136: bosques, colinas/rocas, agua, muros y vallas), simétrica y sin azar para que las partidas guardadas se reproduzcan igual
function defaultTerrain(){const O=(kind,h,a,b)=>({type:'obstacle',kind,scalable:false,h,a,b});
  return[{type:'difficult',kind:'wood',c:{x:-1,y:12},r:4.5},{type:'difficult',kind:'wood',c:{x:1,y:-12},r:4.5},
    {type:'difficult',kind:'rocks',c:{x:5,y:2},r:3},{type:'difficult',kind:'rocks',c:{x:-5,y:-2},r:3},
    {type:'difficult',kind:'water',c:{x:-7,y:-14},r:3},{type:'difficult',kind:'water',c:{x:7,y:14},r:3},
    O('wall',1.6,{x:-3,y:5},{x:3,y:5}),O('wall',1.6,{x:-3,y:-5},{x:3,y:-5}),O('fence',1,{x:8,y:-7},{x:8,y:-1}),O('fence',1,{x:-8,y:1},{x:-8,y:7})]}
// Mapas de la colección Valar FTC: el terreno del mapa sustituye al terreno por defecto; las miniaturas y objetivos que caigan dentro de un obstáculo se desplazan al hueco libre más cercano
function inPoly(p,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p.y)!==(b[1]>p.y)&&p.x<(b[0]-a[0])*(p.y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function segDist(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy||1e-9;let t=((p.x-a.x)*dx+(p.y-a.y)*dy)/L2;t=Math.max(0,Math.min(1,t));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)}
function blockedAt(S,p,r){for(const f of S.terrain||[]){if(f.type!=='obstacle')continue;if(f.poly&&inPoly(p,f.poly))return true;const d=segDist(p,f.a,f.b);if(f.scalable===false?d<r+.15:d<r*.5)return true}return false}
// [FAQ feb 2024, p.142] No se despliega un modelo en/sobre terreno que los demás no puedan alcanzar (pilar, acantilado liso, recinto cerrado por muros infranqueables).
// Mallado de 0,5": una celda es transitable si no la bloquea un obstáculo infranqueable ni una zona roja (peana mínima r=0,4"; lo escalable se puede cruzar con prueba de Trepar). Las regiones se etiquetan por conexión.
function hardAt(S,p,r){for(const f of S.terrain||[]){if(f.type!=='obstacle')continue;if(f.poly&&inPoly(p,f.poly))return true;if(f.scalable===false&&segDist(p,f.a,f.b)<r+.15)return true}return false}
const __reach={};
function reachGrid(S){const B=S.board||{w:48,h:48},key=(S.mapa||'')+'|'+B.w+'|'+B.h+'|'+(S.terrain||[]).length;if(__reach[key])return __reach[key];
  const c=.5,nx=Math.ceil(B.w/c),ny=Math.ceil(B.h/c),lab=new Int32Array(nx*ny).fill(-1),cell=(i,j)=>({x:-B.w/2+(i+.5)*c,y:-B.h/2+(j+.5)*c});
  const blk=new Uint8Array(nx*ny);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)blk[i*ny+j]=hardAt(S,cell(i,j),.4)?1:0;
  let n=0;const size=[];
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const k=i*ny+j;if(blk[k]||lab[k]>=0)continue;const st=[k];lab[k]=n;let s=0;
    while(st.length){const q=st.pop();s++;const qi=(q/ny)|0,qj=q%ny;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=qi+di,b=qj+dj;if(a<0||b<0||a>=nx||b>=ny)continue;const r=a*ny+b;if(blk[r]||lab[r]>=0)continue;lab[r]=n;st.push(r)}}
    size.push(s);n++}
  return __reach[key]={B,c,nx,ny,lab,size,at(p){const i=Math.floor((p.x+B.w/2)/c),j=Math.floor((p.y+B.h/2)/c);return i<0||j<0||i>=nx||j>=ny?-1:lab[i*ny+j]}}}
function adaptReach(S,models){const G=reachGrid(S),live=models.filter(m=>m.pos&&m.alive!==false&&!m.riding&&!m.passenger);
  const enemyComps=side=>{const s=new Set();for(const o of live)if(o.side!==side){const l=G.at(o.pos);if(l>=0)s.add(l)}return s};
  const comps={good:enemyComps('good'),evil:enemyComps('evil')};
  const B=S.board||{w:48,h:48},lim=Math.min(B.w,B.h)/2-.6,clamp=v=>Math.max(-lim,Math.min(lim,v));
  const freeAt=(p,r,self)=>!blockedAt(S,p,r)&&!live.some(o=>o!==self&&Math.hypot(o.pos.x-p.x,o.pos.y-p.y)<o.r+r-.05);
  for(const m of live){const l=G.at(m.pos);if(l<0||comps[m.side].has(l))continue;   // su región no la alcanza ningún enemigo
    const o={x:m.pos.x,y:m.pos.y};let best=null;
    for(let R=.5;R<=30&&!best;R+=.5)for(let k=0;k<32;k++){const a=k/32*6.2832,p={x:clamp(o.x+Math.cos(a)*R),y:clamp(o.y+Math.sin(a)*R)};if(comps[m.side].has(G.at(p))&&freeAt(p,m.r,m)){best=p;break}}
    if(best)m.pos=best}
  const all=new Set([...comps.good,...comps.evil]);
  for(const ob of S.objectives||[]){const l=G.at(ob);if(l<0||all.has(l))continue;let best=null;
    for(let R=.5;R<=30&&!best;R+=.5)for(let k=0;k<32;k++){const a=k/32*6.2832,p={x:clamp(ob.x+Math.cos(a)*R),y:clamp(ob.y+Math.sin(a)*R)};if(all.has(G.at(p))&&!blockedAt(S,p,1.2)){best=p;break}}
    if(best){ob.x=best.x;ob.y=best.y}}}
function adaptMap(S,models){const B=S.board||{w:48,h:48},lim=Math.min(B.w,B.h)/2-.6;const clamp=v=>Math.max(-lim,Math.min(lim,v));
  const free=(p,r,self)=>!blockedAt(S,p,r)&&!models.some(o=>o!==self&&o.alive!==false&&o.pos&&!o.riding&&!o.passenger&&Math.hypot(o.pos.x-p.x,o.pos.y-p.y)<o.r+r-.05);
  for(const m of models){if(!m.pos||m.riding||m.passenger||!blockedAt(S,m.pos,m.r))continue;const o={x:m.pos.x,y:m.pos.y};let best=null;
    for(let R=.5;R<=14&&!best;R+=.5)for(let k=0;k<24;k++){const a=k/24*6.2832,p={x:clamp(o.x+Math.cos(a)*R),y:clamp(o.y+Math.sin(a)*R)};if(free(p,m.r,m)){best=p;break}}
    if(best)m.pos=best}
  for(const ob of S.objectives||[]){let best=null;if(!blockedAt(S,ob,1.2))continue;const o={x:ob.x,y:ob.y};
    for(let R=.5;R<=14&&!best;R+=.5)for(let k=0;k<24;k++){const a=k/24*6.2832,p={x:clamp(o.x+Math.cos(a)*R),y:clamp(o.y+Math.sin(a)*R)};if(!blockedAt(S,p,1.2)){best=p;break}}
    if(best){ob.x=best.x;ob.y=best.y}}}
// ---- Escenarios del libro y campañas: cfg.book={id, campaign|null} ----
// Los participantes salen de la lista impresa del escenario (y de los bonus/penalizaciones de la campa\u00f1a); el despliegue y las reglas especiales son los del escenario.
function campaignMod(C){const k=C&&C.kind;return k==='journey'?require('../engine/campaign17'):k==='north'?require('../engine/campaign16'):k==='rohan'?null:k==='fantasy'?null:C?require('../engine/campaign14'):null}
function buildBook(rt,cfg){const bk=cfg.book,X=require('../engine/scenarios'),Rr=require('../engine/scenroster'),Dp=require('../engine/deploy');
  const sc=X.SC[bk.id];if(!sc)throw new Error('Escenario desconocido: '+bk.id);const C=bk.campaign||null;
  let part=X.PART[bk.id];const cm=campaignMod(C);if(cm&&cm.partFor)part=cm.partFor(bk.id,X.PART,C);
  if(C&&C.kind==='fantasy')part=require('../engine/fantasy').partFor?require('../engine/fantasy').partFor(C,bk.id,X.PART):part;
  const models=Rr.roster(part);
  const level=cfg.level||'medio',Policy=rt.Policy,lv=rt.levels[level],W=rt.weights[lv.weights];
  const hs=cfg.human||null;const decs={};
  for(const side of['good','evil']){if(side===hs)continue;const p=new Policy(JSON.parse(JSON.stringify(W)));p.temp=lv.temp;p.rng=mulberry(cfg.seed*977+(side==='good'?1:2));decs[side]=p.decider(side,null)}
  let S,hi=0;const log=cfg.log||[];
  const decider=(kind,ctx,o)=>{const side=sideOf(S,kind,ctx);
    if(hs&&side===hs&&o.length>1){const i=hi++;if(i<log.length)return o[Math.min(log[i],o.length-1)];throw new Pending({kind,ctx,options:o,side,index:i})}
    if(o.length===1)return o[0];const d=decs[side]||decs[hs==='good'?'evil':'good'];return d(kind,Object.assign({S},ctx),o)};
  S=rt.E.createGame({seed:cfg.seed,models,turnLimit:sc.turns||12,decider,log:cfg.onEvent});
  if(hs&&cfg.avisos!==false){const AN=require('./announce');S.announce=ev=>{if(!AN.wants(ev))return;const i=hi++;if(i<log.length)return;throw new Pending({kind:'ack',ctx:{ev},options:[true],side:hs,index:i})}}
  S.board=Object.assign({},sc.board);S.scenario='book:'+bk.id;S.scenarioId=bk.id;if(C)S.campaign=C;
  for(const m of S.models)m.deployed=false;
  const FF=C&&C.kind==='fantasy'?require('../engine/fantasy'):null,undo=FF?FF.withOriginalNames(S,C,bk.id):null;
  const miss=Dp.deploy(bk.id,S);if(undo)undo();X.setup(bk.id,S);if(!S.start)S.start={good:S.models.filter(m=>m.side==='good').length,evil:S.models.filter(m=>m.side==='evil').length};
  S.__book=bk;S.__miss=miss;return S}
// Resultado del escenario del libro tras acabar la partida: {winner:'good'|'evil'|'draw', ...}
function bookResult(S){const X=require('../engine/scenarios'),id=S.scenarioId,sc=X.SC[id];return require('../engine/campaign16').fixDraw(S,id,sc.evaluate(S,'final'))}
function build(rt,cfg){
  if(cfg.book)return buildBook(rt,cfg);
  const forces={};for(const side of['good','evil']){const sp=cfg[side];
    const f=R.assemble(rt,side,sp.army,sp.warbands);if(!f)throw new Error('Ejército no válido: '+sp.army);forces[side]=f;
    for(const m of f.models)if(side==='evil')m.id+=1000;layout(side,f.models,cfg.front||9)}
  const models=[...forces.good.models,...forces.evil.models];
  const level=cfg.level||'medio',Policy=rt.Policy,lv=rt.levels[level],W=rt.weights[lv.weights];
  if(cfg.scenario==='asedio')siegeLayout(cfg,forces);
  const hs=cfg.human||null;const decs={};
  for(const side of['good','evil']){if(side===hs)continue;const p=new Policy(JSON.parse(JSON.stringify(W)));p.temp=lv.temp;p.rng=mulberry(cfg.seed*977+(side==='good'?1:2));decs[side]=p.decider(side,null)}
  let S,hi=0;const log=cfg.log||[];
  const decider=(kind,ctx,o)=>{const side=sideOf(S,kind,ctx);
    if(hs&&side===hs&&o.length>1){const i=hi++;if(i<log.length)return o[Math.min(log[i],o.length-1)];throw new Pending({kind,ctx,options:o,side,index:i})}
    if(o.length===1)return o[0];const d=decs[side]||decs[hs==='good'?'evil':'good'];return d(kind,Object.assign({S},ctx),o)};
  S=rt.E.createGame({seed:cfg.seed,models,turnLimit:cfg.turns||8,decider,log:cfg.onEvent});
  if(hs&&cfg.avisos!==false){const AN=require('./announce');S.announce=ev=>{if(!AN.wants(ev))return;const i=hi++;if(i<log.length)return;throw new Pending({kind:'ack',ctx:{ev},options:[true],side:hs,index:i})}}   // aviso con OK (acción automática) o tirada con tabla
  forces.good.install(S);forces.evil.install(S);if(cfg.onStart)cfg.onStart(S);
  const sc=SCN[cfg.scenario||'libre'];
  if(sc){S.scenario=sc;S.objectives=OBJ(sc).map(o=>Object.assign({},o));const SCm=rt.M.SC[sc];
    for(const side of['good','evil']){const h=models.find(m=>m.side===side&&m.hero);if(h)h.leader=true}
    if(SCm&&SCm.setup)SCm.setup(S)}
  if(cfg.scenario==='asedio'){S.__FT=rt.E.FT;siegeSetup(S,cfg,forces)}
  if(cfg.mapa&&cfg.scenario!=='asedio'){const mt=cfg.mapTerrain||(typeof MAPT!=='undefined'&&MAPT[cfg.mapa]&&MAPT[cfg.mapa].terrain);if(mt){S.mapa=cfg.mapa;S.terrain=JSON.parse(JSON.stringify(mt));adaptMap(S,S.models);adaptReach(S,S.models)}}
  if(cfg.terreno!==false&&cfg.scenario!=='asedio'&&!(S.terrain&&S.terrain.length))S.terrain=defaultTerrain();
  S.__forces=forces;return S}
// Devuelve {S, pending|null, winner|null}
function run(rt,cfg){const S=build(rt,cfg);
  try{const w=rt.E.playGame(S);return{S,pending:null,winner:w}}
  catch(e){if(e&&e.pending)return{S,pending:e,winner:null};throw e}}
module.exports={run,build,buildBook,bookResult,Pending,sideOf,SCN,OBJ,reachGrid};
