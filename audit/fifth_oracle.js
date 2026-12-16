'use strict';
// QUINTO ORÁCULO — independiente de los otros cuatro y del código de geometría/terreno del motor (no importa engine/geom, terrain ni los).
// Eje: TERRENO, MOVIMIENTO Y LÍNEA DE VISIÓN en los mapas reales, recalculados aquí desde el TEXTO del reglamento
//   [01-p26-31] terreno abierto/difícil, obstáculos (altura < ½ del modelo: libre; ≤ su altura: salto; mayor: trepar), huecos, Caballería ×4 en difícil [01-p58]
//   [01-p16/p37] Línea de Visión = vista desde el ojo: si se ve parte del blanco, se puede disparar.
//   [FAQ p.142] despliegue solo en terreno que los demás puedan alcanzar.
// Solo usa los DATOS del mapa (S.terrain) y las posiciones de los eventos; toda la geometría es propia.
// Uso: RUNS=8 node audit/fifth_oracle.js <semilla>     (MAPS=id1,id2 para elegir mapas; DUMP=1 para ver ejemplos)
const RS=require('../ui/roster.js'),RN=require('../ui/runner.js');const rtf=require('./rt.js');
const SEED=+process.argv[2]||1,RUNS=process.env.RUNS!==undefined?+process.env.RUNS:8;
const maps=JSON.parse(require('fs').readFileSync(__dirname+'/../ui/maps.json','utf8'));
const VIOL={},CNT={};const viol=(id,m)=>{const v=VIOL[id]=VIOL[id]||{n:0,ex:[]};v.n++;if(v.ex.length<4)v.ex.push(m)};const cnt=k=>CNT[k]=(CNT[k]||0)+1;
// ---------- geometría propia ----------
const hyp=Math.hypot;
function pSeg(px,py,a,b){const dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy;let t=L?((px-a.x)*dx+(py-a.y)*dy)/L:0;t=Math.max(0,Math.min(1,t));return hyp(px-(a.x+dx*t),py-(a.y+dy*t))}
function inPoly(x,y,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
function pPolyEdge(x,y,P){let d=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++)d=Math.min(d,pSeg(x,y,{x:P[j][0],y:P[j][1]},{x:P[i][0],y:P[i][1]}));return d}
// ¿toca el punto (centro de peana, radio r) la zona difícil f? (cualquier parte de la peana dentro)
function inDiff(f,x,y,r){if(f.poly)return inPoly(x,y,f.poly)||pPolyEdge(x,y,f.poly)<r;return hyp(x-f.c.x,y-f.c.y)<f.r+r}
function segX(p,q,a,b){const d=(q.x-p.x)*(b.y-a.y)-(q.y-p.y)*(b.x-a.x);if(Math.abs(d)<1e-12)return null;
  const t=((a.x-p.x)*(b.y-a.y)-(a.y-p.y)*(b.x-a.x))/d,u=((a.x-p.x)*(q.y-p.y)-(a.y-p.y)*(q.x-p.x))/d;return(t>=0&&t<=1&&u>=0&&u<=1)?t:null}
// ---------- estado del oráculo ----------
let SS=null,DEP=false;const POS=new Map(),PEND={};const RING=[];
const heightOf=m=>m.height||1;
function snapPos(){POS.clear();for(const m of SS.models)POS.set(m.id,{x:m.pos.x,y:m.pos.y})}
function tests(id){return PEND[id]=PEND[id]||{jump:0,climb:0,leap:0,prog:0,fall:0,fail:0}}
// ---------- MOV: cada movimiento, contra el texto ----------
function checkMove(ev){const m=SS.models.find(x=>x.id===ev.id),p0=POS.get(ev.id);if(!m||!p0||!ev.to)return;cnt('move');
  const T=SS.terrain||[],fr={x:p0.x,y:p0.y},to=ev.to,straight=hyp(to.x-fr.x,to.y-fr.y),len=ev.len;
  const tt=tests(ev.id);const hadTests=tt.climb||tt.jump||tt.leap||tt.prog||tt.fall||tt.fail;
  if(typeof len!=='number'||!isFinite(len)){viol('MV-LEN','longitud no finita en '+m.name);return}
  if(len<straight-0.06)viol('MV-SHORTER','recorrido '+len.toFixed(2)+' menor que la distancia recta '+straight.toFixed(2)+' ('+m.name+')');
  const routed=len>straight+0.15;      // el motor rodeó un muro: no hay camino recto que contrastar
  const fly=m.sr&&((m.sr||{})['Fly']||m.sr['Flight']||m.sr['Winged']);
  // [p26-27] terreno difícil: la distancia recorrida dentro cuenta doble (Caballería ×4 [p58]); recto: se muestrea el tramo con paso de 0.02"
  if(!routed&&!hadTests&&!fly&&straight>0.01){let inside=0;const n=Math.max(2,Math.ceil(straight/0.02)),dl=straight/n;
    const wc=m.sr&&(m.sr['Woodland Creature']||m.sr['Woodland Stride']);
    for(let i=0;i<n;i++){const t=(i+.5)/n,x=fr.x+(to.x-fr.x)*t,y=fr.y+(to.y-fr.y)*t;let hit=false;for(const f of T){if(f.type!=='difficult')continue;if(wc&&f.kind==='wood')continue;if(inDiff(f,x,y,m.r||.5)){hit=true;break}}if(hit)inside+=dl}
    const k=m.cav?3:1,cost=len+k*inside;cnt('moveTerr');if(inside>0.05)cnt('moveInDifficult');
    const Mv=m.P0?m.P0.Mv:m.P.Mv,allow=(ev.target!=null?2:1)*Math.max(Mv,m.P.Mv)+(MARCH===ev.turn?((m.cav||m.fly)?5:3):0);
    // el presupuesto exacto de la pieza no se conoce desde fuera (bonos de Poder/Marcha): tope duro = doble de Mv
    if(cost>2*Math.max(Mv,m.P.Mv)+0.15)viol('MV-BUDGET','coste '+cost.toFixed(2)+'" (largo '+len.toFixed(2)+' + dentro de terreno difícil '+inside.toFixed(2)+') supera el doble de Mv '+Mv+' en '+m.name);
    else if(ev.target==null&&cost>allow+0.15&&!(m.sr||{})['Heroic March']&&!(S_hm(m)))viol('MV-BUDGET-1','coste '+cost.toFixed(2)+'" supera Mv '+Mv+'" (largo '+len.toFixed(2)+', dentro '+inside.toFixed(2)+') en '+m.name+(m.cav?' [Caballería]':''))}
  // [p29-31] obstáculos: un tramo recto no puede cruzar un obstáculo no libre sin haber tirado antes salto/trepar
  if(!routed&&!fly){const H=heightOf(m);let need=0,imp=0;
    for(const f of T){if(f.type!=='obstacle'||!f.a)continue;const t=segX(fr,to,f.a,f.b);if(t===null)continue;
      if(f.poly){imp++;continue}
      if(f.h<H/2)continue;                                         // [p29] menos de la mitad de su altura: se cruza sin penalización
      if(f.h<=H||f.h>H)need++;
      if(f.h>H&&f.scalable===false)imp++}
    if(imp&&!hadTests)viol('MV-THROUGH-WALL','recto de ('+fr.x.toFixed(1)+','+fr.y.toFixed(1)+') a ('+to.x.toFixed(1)+','+to.y.toFixed(1)+') atraviesa un obstáculo infranqueable ('+m.name+')');
    if(need&&!hadTests)viol('MV-NO-TEST','cruza '+need+' obstáculo(s) de altura ≥ ½ sin ninguna tirada de saltar/trepar ('+m.name+', H '+H+')');cnt('moveCross')}
  // posición final: no dentro de zona roja ni solapada con muro infranqueable
  for(const f of T){if(f.type!=='obstacle'||!f.a)continue;
    if(f.poly&&inPoly(to.x,to.y,f.poly)&&!(m.sr||{})['Fly'])viol('MV-END-RED','termina dentro de una zona infranqueable ('+m.name+')');
    if(f.scalable===false&&f.h>heightOf(m)&&!f.poly){const d=pSeg(to.x,to.y,f.a,f.b);if(d<(m.r||.5)-0.06)viol('MV-END-WALL','termina solapado con un muro infranqueable a '+d.toFixed(2)+'" ('+m.name+', r '+(m.r||.5)+')')}}
  for(const k of Object.keys(tt))tt[k]=0}
let MARCH=-1;const S_hm=m=>false;
// ---------- LdV: cada disparo, contra la vista de ojo [p16] ----------
function visFrac(a,b,T,SSx){const e=heightOf(a)*0.9,H=heightOf(b),r=b.r||.5;const ins=(m,f)=>f.c&&hyp(m.pos.x-f.c.x,m.pos.y-f.c.y)<f.r;let clear=0,tested=0;
  for(const hz of [H,H*.85,H*.7,H*.55,H*.4,H*.25,H*.1])for(const [lat,fw,ax_,ay_] of [[0,0],[-.9,0],[.9,0],[-.5,0],[.5,0],[0,-.9],[0,-.5],[-.6,-.6],[.6,-.6],[0,0,.9,0],[0,0,-.9,0],[0,0,0,.9],[0,0,0,-.9]]){
    const dx=b.pos.x-a.pos.x,dy=b.pos.y-a.pos.y,L=hyp(dx,dy)||1,q={x:b.pos.x-dy/L*r*lat+dx/L*r*fw+(ax_||0)*r,y:b.pos.y+dx/L*r*lat+dy/L*r*fw+(ay_||0)*r};tested++;
    let bl=false;
    for(const f of T){
      if(f.type==='obstacle'&&f.a&&f.b){const t=segX(a.pos,q,f.a,f.b);if(t!==null&&e+(hz-e)*t<=f.h){bl=true;break}}
      else if(f.type==='sight'&&f.poly){if(inPoly(a.pos.x,a.pos.y,f.poly)||inPoly(b.pos.x,b.pos.y,f.poly))continue;
        {const ts=[];for(let i=0,j=f.poly.length-1;i<f.poly.length;j=i++){const tt=segX(a.pos,q,{x:f.poly[j][0],y:f.poly[j][1]},{x:f.poly[i][0],y:f.poly[i][1]});if(tt!==null)ts.push(tt)}
          if(ts.length){const t0=Math.min(...ts),t1=Math.max(...ts),h0=e+(hz-e)*t0,h1=e+(hz-e)*t1;if(Math.max(h0,h1)>=f.lo&&Math.min(h0,h1)<=f.hi){bl=true;break}}}}
      else if((f.type==='block'||(f.type==='difficult'&&f.h))&&f.c&&!f.poly){if(ins(a,f)||ins(b,f))continue;
        for(let i=0;i<=40;i++){const t=i/40,x=a.pos.x+(q.x-a.pos.x)*t,y=a.pos.y+(q.y-a.pos.y)*t;if(hyp(x-f.c.x,y-f.c.y)<f.r&&e+(hz-e)*t<=f.h){bl=true;break}}if(bl)break}}
    if(!bl)clear++}
  return{clear,tested}}
function checkShot(ev){const a=SS.models.find(x=>x.id===ev.id),b=SS.models.find(x=>x.id===ev.target);if(!a||!b||a.side===b.side)return;cnt('shot');
  if(a.sr&&(a.sr['Master of Birds']||a.sr['Fell Sight']))return;
  const v=visFrac(a,b,SS.terrain||[]);
  if(v.clear===0)viol('LOS-SHOT-BLOCKED','[motor.los='+require('../engine/los').los(SS,a,b)+'] disparo de '+a.name+' a '+b.name+' con TODAS las líneas ('+v.tested+') tapadas por terreno (mapa '+SS.mapa+', a=('+a.pos.x.toFixed(1)+','+a.pos.y.toFixed(1)+') b=('+b.pos.x.toFixed(1)+','+b.pos.y.toFixed(1)+'))')}
// EJE C: sondeos de línea de visión sobre cada mapa: motor vs vista de ojo calculada aquí
function losProbes(){const E=require('../engine/game'),LS=require('../engine/los');const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:5,M:0,Wi:0,Fa:0};const N=+process.env.LOSPROBES||150;let rs=SEED*104729+7;const rnd=()=>(rs=(rs*1103515245+12345)&0x7fffffff)/0x7fffffff;
  for(const id of (process.env.MAPS?process.env.MAPS.split(','):Object.keys(maps))){const T=maps[id].terrain||[];
    const a=E.mkModel(1,'good','a',P,0,0,{}),b=E.mkModel(2,'evil','b',P,5,0,{});a.height=1;b.height=1.2;const S=E.createGame({seed:1,models:[a,b],decider:()=>null});S.terrain=T;
    for(let n=0;n<N;n++){a.pos={x:(rnd()-.5)*40,y:(rnd()-.5)*40};const ang=rnd()*6.283,d=2+rnd()*14;b.pos={x:a.pos.x+Math.cos(ang)*d,y:a.pos.y+Math.sin(ang)*d};
      const v=visFrac(a,b,T),eng=LS.los(S,a,b);cnt('losProbe');
      if(eng&&v.clear===0)viol('LOSP-ENGINE-SEES-BLOCKED',id+' '+maps[id].title+': el motor ve, pero las '+v.tested+' líneas están tapadas (a '+a.pos.x.toFixed(1)+','+a.pos.y.toFixed(1)+' b '+b.pos.x.toFixed(1)+','+b.pos.y.toFixed(1)+')');
      if(!eng&&v.clear/v.tested>=.7){cnt('losEngineStrict');viol('LOSP-ENGINE-MISSES-VISIBLE',id+' '+maps[id].title+': el motor no ve, pero '+v.clear+'/'+v.tested+' líneas están libres (a '+a.pos.x.toFixed(1)+','+a.pos.y.toFixed(1)+' b '+b.pos.x.toFixed(1)+','+b.pos.y.toFixed(1)+')')}}}}
if(!process.env.NOPROBES){try{losProbes()}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,3).join(' | '))}}
// ---------- despliegue: [FAQ p.142] región alcanzable por el rival (rejilla propia 0.5") ----------
function checkDeploy(S){const T=S.terrain||[];if(!T.length)return;const B=S.board||{w:48,h:48},lib=!S.board;const x0=lib?-B.w/2:0,y0=lib?-B.h/2:0,G=.5,W=Math.round(B.w/G),Hh=Math.round(B.h/G);
  const bad=(x,y)=>{for(const f of T){if(f.type!=='obstacle'||!f.a)continue;if(f.poly){if(inPoly(x,y,f.poly))return true}else if(f.scalable===false&&pSeg(x,y,f.a,f.b)<.3)return true}return false};
  const lab=new Int32Array(W*Hh);let n=0;
  for(let i=0;i<W*Hh;i++){if(lab[i])continue;const cx=x0+(i%W+.5)*G,cy=y0+(Math.floor(i/W)+.5)*G;if(bad(cx,cy)){lab[i]=-1;continue}n++;const st=[i];lab[i]=n;
    while(st.length){const c=st.pop(),ci=c%W,cj=Math.floor(c/W);for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const ni=ci+di,nj=cj+dj;if(ni<0||nj<0||ni>=W||nj>=Hh)continue;const k=nj*W+ni;if(lab[k])continue;const x=x0+(ni+.5)*G,y=y0+(nj+.5)*G;if(bad(x,y)){lab[k]=-1;continue}lab[k]=n;st.push(k)}}}
  const at=m=>{const i=Math.floor((m.pos.x-x0)/G),j=Math.floor((m.pos.y-y0)/G);if(i<0||j<0||i>=W||j>=Hh)return 0;return lab[j*W+i]};
  const regs={good:new Set(),evil:new Set()};for(const m of S.models)if(m.alive&&!m.reserve&&!m.riding)regs[m.side].add(at(m));
  for(const m of S.models){if(!m.alive||m.reserve||m.riding)continue;const r=at(m);if(r<=0)continue;cnt('deployChecked');if(!regs[m.side==='good'?'evil':'good'].has(r)&&!(m.sr&&(m.sr||{})['Fly']))viol('DEP-UNREACHABLE',m.name+' desplegado en una región que ningún enemigo puede alcanzar')}}
// ---------- eventos ----------
function onEvent(ev){RING.push(ev);if((ev.e==='heroic'&&/march/i.test(String(ev.act||ev.name||'')))||ev.e==='warDrum'||ev.e==='heroicMarch')MARCH=ev.turn;if(RING.length>12)RING.shift();
  if(ev.e==='jumpTest')tests(ev.id).jump++;else if(ev.e==='climbTest')tests(ev.id).climb++;else if(ev.e==='leapTest'||ev.e==='leap')tests(ev.id).leap++;
  else if(ev.e==='climbProgress')tests(ev.id).prog++;else if(ev.e==='fall'||ev.e==='fallDamage')tests(ev.id).fall++;else if(ev.e==='moveFailed')tests(ev.id).fail++;
  if(!SS)return;
  if(!DEP){DEP=true;snapPos();checkDeploy(SS)}
  if(ev.e==='move'){checkMove(ev);const p=SS.models.find(x=>x.id===ev.id);if(p)POS.set(ev.id,{x:p.pos.x,y:p.pos.y})}
  else if(ev.e==='shootRoll')checkShot(ev);
  else if(ev.e==='charge'||ev.e==='bargeMove'||ev.e==='dismount'||ev.e==='deploy'){snapPos()}
  else if(Math.random&&false){}
  // las posiciones cambian también por empujones/retrocesos: se refrescan al terminar la fase
  if(ev.e!=='move'&&ev.e!=='shootRoll'&&ev.phase&&ev.phase!==onEvent.ph){onEvent.ph=ev.phase;snapPos()}}

// ---------- EJE B: sondeos dirigidos de movimiento sobre el terreno real de cada mapa (esperado calculado aquí, desde el texto) ----------
function probes(){const E=require('../engine/game');const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:3};const N=+process.env.PROBES||120;let rs=SEED*7919+13;const rnd=()=>(rs=(rs*1103515245+12345)&0x7fffffff)/0x7fffffff;
  for(const id of (process.env.MAPS?process.env.MAPS.split(','):Object.keys(maps))){const T=maps[id].terrain||[];
    for(const cav of [false,true]){
      const a=E.mkModel(1,'good','a',P,0,0);a.height=1;if(cav)a.cav=true;const S=E.createGame({seed:1,models:[a],decider:()=>null});S.terrain=T;S.rng.d6=()=>6;
      const r=a.r||.5;
      for(let n=0;n<N;n++){
        const x=(rnd()-.5)*40,y=(rnd()-.5)*40,ang=rnd()*6.283,Mv=3+Math.floor(rnd()*10),D=.5+rnd()*Mv*(cav?.8:1.8);
        const to={x:x+Math.cos(ang)*D,y:y+Math.sin(ang)*D};const fr={x,y};
        // fuera del tablero libre ±24: se descarta; inicio y destino sin solape con ningún obstáculo ni zona roja
        if(Math.abs(to.x)>23||Math.abs(to.y)>23||Math.abs(x)>23||Math.abs(y)>23)continue;
        let skip=false;for(const f of T){if(f.type!=='obstacle'||!f.a)continue;
          if(f.poly&&(inPoly(x,y,f.poly)||inPoly(to.x,to.y,f.poly)||pPolyEdge(x,y,f.poly)<r+.1||pPolyEdge(to.x,to.y,f.poly)<r+.1)){skip=true;break}
          if(pSeg(x,y,f.a,f.b)<r+.1||pSeg(to.x,to.y,f.a,f.b)<r+.1){skip=true;break}
          if(segX(fr,to,f.a,f.b)!==null||pSegSeg(fr,to,f.a,f.b)<r+.1){skip=true;break}}
        if(skip)continue;
        for(const f of T){if(f.type==='gap'){skip=true;break}}if(skip)continue;
        let inside=0;const st=Math.max(2,Math.ceil(D/.005)),dl=D/st;
        for(let i=0;i<st;i++){const t=(i+.5)/st,px=x+(to.x-x)*t,py=y+(to.y-y)*t;for(const f of T){if(f.type!=='difficult')continue;if(inDiff(f,px,py,r)){inside+=dl;break}}}
        const cost=D+(cav?3:1)*inside;if(Math.abs(cost-Mv)<.1)continue;     // casos de borde: la muestra de 0.005" no los decide
        a.pos={x,y};a.moved=0;a.moveAllow=Mv;a.moveStart=undefined;a.jumped=false;a.climbState=null;
        let res;try{res=E.tryMove(S,a,to)}catch(e){viol('PRB-CRASH',id+' '+e.message);continue}cnt('probe'+(cav?'Cav':''));if(inside>.05)cnt('probeInDifficult'+(cav?'Cav':''));
        const reached=hyp(a.pos.x-to.x,a.pos.y-to.y)<.03;
        if(cost<Mv&&!(res&&res.ok&&reached))viol('PRB-REACH-'+(cav?'CAV':'INF'),id+' '+maps[id].title+': coste '+cost.toFixed(2)+' < Mv '+Mv+' (largo '+D.toFixed(2)+', dentro '+inside.toFixed(2)+') y no llegó: '+JSON.stringify({ok:res&&res.ok,pos:[+a.pos.x.toFixed(2),+a.pos.y.toFixed(2)],to:[+to.x.toFixed(2),+to.y.toFixed(2)]}));
        if(cost>Mv&&res&&res.ok&&reached)viol('PRB-OVERREACH-'+(cav?'CAV':'INF'),id+' '+maps[id].title+': coste '+cost.toFixed(2)+' > Mv '+Mv+' (largo '+D.toFixed(2)+', dentro '+inside.toFixed(2)+') y llegó');
        if(a.moved>Mv+.06)viol('PRB-MOVED-OVER',id+': moved '+a.moved.toFixed(2)+' > Mv '+Mv);
        if(res&&res.ok&&reached&&Math.abs(a.moved-cost)>.08)viol('PRB-COST',id+' '+maps[id].title+': esperado '+cost.toFixed(2)+' registrado '+a.moved.toFixed(2)+(cav?' [cab]':''))}}}}
function pSegSeg(p,q,a,b){if(segX(p,q,a,b)!==null)return 0;return Math.min(pSeg(p.x,p.y,a,b),pSeg(q.x,q.y,a,b),pSeg(a.x,a.y,p,q),pSeg(b.x,b.y,p,q))}
if(!process.env.NOPROBES){try{probes()}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,3).join(' | '))}}

// ---------- EJE D: obstáculos aislados con dado forzado (p.28-29): esperado escrito aquí desde el texto ----------
function jumpProbes(){const E=require('../engine/game');const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:3};let rs=SEED*15485863+3;const rnd=()=>(rs=(rs*1103515245+12345)&0x7fffffff)/0x7fffffff;const N=+process.env.JPROBES||400;
  for(let n=0;n<N;n++){const Mv=3+Math.floor(rnd()*9),H=[1,1.5][n%2],h=[.2,.49*H,.5*H,.75*H,H][Math.floor(rnd()*5)],X=.8+rnd()*(Mv+1.5),D=X+.6+rnd()*5,die=1+Math.floor(rnd()*6),cav=false;
    const a=E.mkModel(1,'good','a',Object.assign({},P,{Mv}),0,0);a.height=H;const r=a.r;const S=E.createGame({seed:1,models:[a],decider:()=>null});
    S.terrain=[{type:'obstacle',kind:'wall',scalable:true,h,a:{x:X,y:-8},b:{x:X,y:8}}];S.rng.d6=()=>die;a.moveAllow=Mv;a.moved=0;
    const res=E.tryMove(S,a,{x:D,y:0});const cx=X-r,reach=cx<=Mv+1e-6;cnt('jumpProbe');
    if(h<H/2-1e-9){ // [p28] menos de la mitad de su altura: se cruza sin tirada ni penalización
      const ok=D<=Mv+1e-6;if(ok&&!(res.ok&&Math.abs(a.pos.x-D)<.03&&Math.abs(a.moved-D)<.05))viol('JMP-FREE','h '+h+' < ½H '+H/2+': esperaba cruzar libre hasta '+D.toFixed(2)+' y quedó en '+a.pos.x.toFixed(2)+' (moved '+a.moved.toFixed(2)+')');
      if(!ok&&res.ok&&Math.abs(a.pos.x-D)<.03)viol('JMP-FREE-OVER','h bajo: llegó a '+D.toFixed(2)+' con Mv '+Mv);continue}
    // [p28-29] de la mitad hasta su altura: Saltar. Se llega hasta tocar el obstáculo (X−r); 1: se queda delante y acaba; 2-5: al otro lado tocándolo y acaba; 6: sigue
    if(!reach){if(res.ok&&a.pos.x>X-r+.05)viol('JMP-CONTACT','no alcanza el obstáculo ('+cx.toFixed(2)+' > Mv '+Mv+') y lo cruzó');continue}
    if(die===1){if(a.pos.x>X-r+.05||a.pos.x<X-r-.6)viol('JMP-1','dado 1: debía quedarse delante del obstáculo (x≈'+(X-r).toFixed(2)+'), quedó en '+a.pos.x.toFixed(2));if(a.moved<Mv-.05)viol('JMP-1-END','dado 1: su movimiento termina (moved '+a.moved.toFixed(2)+' de '+Mv+')')}
    else if(die<=5){if(a.pos.x<X+r-.06||a.pos.x>X+r+.6)viol('JMP-2-5','dado '+die+': debía quedar al otro lado tocándolo (x≈'+(X+r).toFixed(2)+'), quedó en '+a.pos.x.toFixed(2)+' (h '+h+' H '+H+')');if(a.moved<Mv-.05)viol('JMP-2-5-END','dado '+die+': no mueve más (moved '+a.moved.toFixed(2)+' de '+Mv+')')}
    else{if(D<=Mv+1e-6&&!(Math.abs(a.pos.x-D)<.05))viol('JMP-6','dado 6: debía seguir hasta '+D.toFixed(2)+', quedó en '+a.pos.x.toFixed(2))}}}
if(!process.env.NOPROBES){try{jumpProbes()}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,3).join(' | '))}}

// ---------- EJE E: huecos [p30] y trepar [p31] con dado forzado ----------
function gapProbes(){const E=require('../engine/game');const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:3};let rs=SEED*32452843+5;const rnd=()=>(rs=(rs*1103515245+12345)&0x7fffffff)/0x7fffffff;const N=+process.env.GPROBES||300;
  for(let n=0;n<N;n++){const Mv=3+Math.floor(rnd()*9),H=[1,1.5][n%2],X=.8+rnd()*(Mv),w=.3+rnd()*3.2,die=1+Math.floor(rnd()*6);const D=X+w+.7+rnd()*4;
    const a=E.mkModel(1,'good','a',Object.assign({},P,{Mv}),0,0);a.height=H;const r=a.r;const S=E.createGame({seed:1,models:[a],decider:()=>null});
    S.terrain=[{type:'gap',a:{x:X,y:-8},b:{x:X,y:8},width:w}];S.rng.d6=()=>die;a.moveAllow=Mv;a.moved=0;
    const res=E.tryMove(S,a,{x:D,y:0});cnt('gapProbe');const far=X+w+r,can=w<=2*H&&far<=Mv+1e-6;
    if(Math.abs(far-Mv)<.05||Math.abs(w-2*H)<.03)continue;
    if(!can){if(a.pos.x>X+w-.01)viol('GAP-NOCROSS','hueco '+w.toFixed(2)+' (2H='+2*H+'), X '+X.toFixed(2)+', Mv '+Mv+': no debía poder cruzar y quedó en x='+a.pos.x.toFixed(2));continue}
    if(die===1){if(a.pos.x>X+.2)viol('GAP-1','dado 1: se cae, no cruza; quedó en '+a.pos.x.toFixed(2))}
    else if(die<=5){if(Math.abs(a.pos.x-far)>.08)viol('GAP-2-5','dado '+die+': debía quedar al otro lado tocándolo (x≈'+far.toFixed(2)+'), quedó en '+a.pos.x.toFixed(2))}
    else if(D<=Mv+1e-6&&Math.abs(a.pos.x-D)>.08)viol('GAP-6','dado 6: debía seguir hasta '+D.toFixed(2)+', quedó en '+a.pos.x.toFixed(2))}
  // [p31] la Caballería no trepa; la infantería con pared trepable (agarres) más alta que ella sí lo intenta
  for(let n=0;n<100;n++){const H=1,h=1.2+rnd()*2,X=1+rnd()*3;const a=E.mkModel(1,'good','a',Object.assign({},P,{Mv:8}),0,0);a.height=H;a.cav=a.cavalry=true;const S=E.createGame({seed:1,models:[a],decider:()=>null});
    S.terrain=[{type:'obstacle',kind:'wall',scalable:true,h,a:{x:X,y:-8},b:{x:X,y:8}}];S.rng.d6=()=>6;a.moveAllow=8;a.moved=0;E.tryMove(S,a,{x:X+3,y:0});cnt('cavClimbProbe');
    if(a.pos.x>X)viol('CAV-CLIMB','la Caballería trepó un obstáculo de altura '+h.toFixed(2)+' > '+H)}}
if(!process.env.NOPROBES){try{gapProbes()}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,3).join(' | '))}}

// ---------- EJE F: trepar [p31] y caer [p32] con dado forzado ----------
function climbProbes(){const E=require('../engine/game'),TR=require('../engine/terrain');const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:30,C:3};let rs=SEED*49979687+9;const rnd=()=>(rs=(rs*1103515245+12345)&0x7fffffff)/0x7fffffff;const N=+process.env.CPROBES||400;
  for(let n=0;n<N;n++){const Mv=4+Math.floor(rnd()*9),H=[1,1.5][n%2],h=H+.1+rnd()*(n%5===0?5:2.5),X=.8+rnd()*3,die=1+Math.floor(rnd()*6),D=X+4+rnd()*3;
    const a=E.mkModel(1,'good','a',Object.assign({},P,{Mv}),0,0);a.height=H;const r=a.r;const S=E.createGame({seed:1,models:[a],decider:()=>null});const ev=[];const em=S.emit;S.emit=function(e,...x){ev.push(e);return em.call(S,e,...x)};
    S.terrain=[{type:'obstacle',kind:'wall',scalable:true,h,a:{x:X,y:-8},b:{x:X,y:8}}];S.rng.d6=()=>die;a.moveAllow=Mv;a.moved=0;
    const res=E.tryMove(S,a,{x:D,y:0});cnt('climbProbe');const R=Mv-(X-r),need=2*h;    // [p26/p31] trepar es terreno difícil: cada pulgada de altura cuesta 2
    if(R<-1e-9||Math.abs(R-need)<.06){continue}
    if(R<0){if(a.pos.x>X-r+.05)viol('CLM-REACH','no llega al pie ('+(X-r).toFixed(2)+' > Mv '+Mv+') y avanzó a '+a.pos.x.toFixed(2));continue}
    const tests=ev.filter(e=>e.e==='climbTest');if(tests.length!==1)viol('CLM-TEST','esperaba 1 prueba de trepar y hubo '+tests.length+' (h '+h.toFixed(2)+' > H '+H+')');
    if(die===1){if(a.pos.x>X-r+.06||!a.prone)viol('CLM-1','dado 1: cae al pie y queda Tumbado (x '+a.pos.x.toFixed(2)+', prone '+a.prone+')');if(ev.some(e=>e.e==='fallDmg'&&e.done>0))viol('CLM-1-DMG','dado 1 desde el suelo: sin daño')}
    else{const pr=ev.find(e=>e.e==='climbProgress');
      if(R<need-.06){ // no llega arriba: avanza R/2 pulgadas de altura y acaba
        if(!pr||Math.abs(pr.prog-R/2)>.06)viol('CLM-PROG','dado '+die+': con '+R.toFixed(2)+'" sube '+(R/2).toFixed(2)+'" de '+h.toFixed(2)+', el motor anota '+(pr?pr.prog:'nada'));
        if(a.pos.x>X-r+.06)viol('CLM-NOTOP','no llegó arriba pero pasó el pie del obstáculo');if(a.moved<Mv-.06)viol('CLM-END','no llega arriba: gasta todo su movimiento')}
      else{ // llega arriba
        if(a.pos.x<X-.1)viol('CLM-TOP','dado '+die+': con '+R.toFixed(2)+'" ≥ '+need.toFixed(2)+' debía llegar arriba, quedó en x '+a.pos.x.toFixed(2));
        if(die<=5&&a.moved<Mv-.06)viol('CLM-2-5-END','dado '+die+': tras subir no mueve más (moved '+a.moved.toFixed(2)+' de '+Mv+')');
        if(die===6&&a.pos.x>X+r+(R-need)+.15)viol('CLM-6-OVER','dado 6: tras subir solo le quedan '+(R-need).toFixed(2)+'" y llegó a x '+a.pos.x.toFixed(2))}}}
  // [p32] caída: más que su altura → 1 impacto F3 + 1 por cada pulgada de más; hasta su altura, sin daño; siempre Tumbado
  for(let n=0;n<200;n++){const H=[1,1.5][n%2],drop=rnd()*7;const a=E.mkModel(1,'good','a',Object.assign({},P),0,0);a.height=H;const S=E.createGame({seed:1,models:[a],decider:()=>null});let fd=null;const em=S.emit;S.emit=function(e,...x){if(e.e==='fallDmg')fd=e;return em.call(S,e,...x)};
    TR.fallDamage(S,a,drop,()=>{});cnt('fallProbe');if(Math.abs(drop-H)<.02||Math.abs((drop-H)-Math.round(drop-H))<.02)continue;
    const exp=drop<=H?0:1+Math.floor(drop-H);if(!a.prone)viol('FALL-PRONE','caída de '+drop.toFixed(2)+' no lo deja Tumbado');if(!fd||fd.done!==exp)viol('FALL-HITS','caída '+drop.toFixed(2)+'" (H '+H+') debía dar '+exp+' impactos de F3 y dio '+(fd&&fd.done))}}
if(!process.env.NOPROBES){try{climbProbes()}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,3).join(' | '))}}

// ---------- EJE G: Zonas de Control y Cargas [p25-26] ----------
function zocProbes(){const E=require('../engine/game');const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:3};let rs=SEED*86028121+11;const rnd=()=>(rs=(rs*1103515245+12345)&0x7fffffff)/0x7fffffff;const N=+process.env.ZPROBES||500;
  const gapAt=(p,e,r)=>hyp(p.x-e.pos.x,p.y-e.pos.y)-r-e.r;
  for(let n=0;n<N;n++){const Mv=4+Math.floor(rnd()*7),kind=n%3;
    const a=E.mkModel(1,'good','a',Object.assign({},P,{Mv}),0,0),e=E.mkModel(2,'evil','e',Object.assign({},P),0,0);const r=a.r;
    const S=E.createGame({seed:1,models:[a,e],decider:()=>null});S.terrain=[];
    const ang=rnd()*6.283,dE=1.5+rnd()*8;e.pos={x:Math.cos(ang)*dE,y:Math.sin(ang)*dE};
    if(kind===0){ // sin cargar: ningún movimiento termina en la Zona de Control (1" desde la peana) de un enemigo, y uno limpio llega
      const a2=rnd()*6.283,D=.5+rnd()*(Mv-.5),to={x:Math.cos(a2)*D,y:Math.sin(a2)*D};a.pos={x:0,y:0};a.moveAllow=Mv;a.moved=0;
      let min=1e9;const st=Math.ceil(D/.01);for(let i=0;i<=st;i++){const q={x:to.x*i/st,y:to.y*i/st};min=Math.min(min,gapAt(q,e,r))}
      if(gapAt({x:0,y:0},e,r)<1.05)continue;
      const res=E.tryMove(S,a,to);cnt('zocFree');const g=gapAt(a.pos,e,r);
      if(g<1-.03)viol('ZOC-ENTER','terminó a '+g.toFixed(2)+'" de un enemigo sin cargar (Zona de Control 1")');
      if(min>1.06&&res.ok&&hyp(a.pos.x-to.x,a.pos.y-to.y)>.03)viol('ZOC-CLEAN','trayecto limpio de ZdC y no llegó');if(min>1.06&&!res.ok)viol('ZOC-CLEAN-DENIED','trayecto limpio (mín '+min.toFixed(2)+') denegado: '+res.why)}
    else if(kind===1){ // ya dentro de una ZdC sin trabarse: "Alejarse" solo si no se acerca más al enemigo
      const g0=.15+rnd()*.7,d0=g0+r+e.r;a.pos={x:e.pos.x+Math.cos(ang+3.14159)*d0,y:e.pos.y+Math.sin(ang+3.14159)*d0};const s0={x:a.pos.x,y:a.pos.y};
      const a2=rnd()*6.283,D=.5+rnd()*(Mv-.5),to={x:s0.x+Math.cos(a2)*D,y:s0.y+Math.sin(a2)*D};a.moveAllow=Mv;a.moved=0;
      // camino más corto que no entra en el disco de radio d0 (distancia inicial) alrededor del enemigo: recta o rodeo por tangentes
      const R=d0+r*0,ex=e.pos.x,ey=e.pos.y,ds=hyp(s0.x-ex,s0.y-ey),dt=hyp(to.x-ex,to.y-ey);
      if(gapAt(to,e,r)<g0-.02&&hyp(to.x-ex,to.y-ey)<R-.02){ // el destino está más cerca del enemigo que el origen: nunca
        const res=E.tryMove(S,a,to);cnt('zocCloserEnd');if(hyp(a.pos.x-to.x,a.pos.y-to.y)<.03)viol('ZOC-CLOSER-END','dentro de una ZdC, acabó más cerca del enemigo ('+gapAt(to,e,r).toFixed(2)+' < '+g0.toFixed(2)+') y se le permitió');continue}
      const segMin=(()=>{let m0=1e9;const st=Math.ceil(D/.01);for(let i=0;i<=st;i++)m0=Math.min(m0,hyp(s0.x+(to.x-s0.x)*i/st-ex,s0.y+(to.y-s0.y)*i/st-ey));return m0})();
      let L;if(segMin>=R-.01)L=D;else{const a1=Math.atan2(s0.y-ey,s0.x-ex),a2_=Math.atan2(to.y-ey,to.x-ex);let da=Math.abs(a1-a2_);if(da>Math.PI)da=2*Math.PI-da;const th=da-Math.acos(Math.min(1,R/ds))-Math.acos(Math.min(1,R/dt));L=Math.sqrt(Math.max(0,ds*ds-R*R))+Math.sqrt(Math.max(0,dt*dt-R*R))+R*Math.max(0,th)}
      if(Math.abs(L-Mv)<.15)continue;if(dt<R+.03)continue;   // destino en el borde del disco: ambiguo por tolerancias
      const res=E.tryMove(S,a,to);cnt('zocAway');const reached=hyp(a.pos.x-to.x,a.pos.y-to.y)<.03;
      if(L<Mv&&!reached&&process.env.DBG)console.log('ZD'+JSON.stringify({s0,to,e:e.pos,Mv,L,ds,dt,R,g0,r}));
      if(L<Mv&&!reached)viol('ZOC-AWAY','alejarse (camino que no se acerca: '+L.toFixed(2)+'" ≤ Mv '+Mv+') debía poder y no llegó ('+(res.why||'')+')');
      if(L>Mv&&reached)viol('ZOC-AWAY-OVER','alejarse: el camino que no se acerca mide '+L.toFixed(2)+'" > Mv '+Mv+' y llegó')}
    else { // carga: llega a contacto de peana si el contacto está a ≤ Mv, en línea recta sin otros enemigos
      a.pos={x:0,y:0};a.moveAllow=Mv;a.moved=0;const d=hyp(e.pos.x,e.pos.y),contact=d-r-e.r;if(contact<1.1)continue;if(Math.abs(contact-Mv)<.06)continue;
      const to={x:e.pos.x-e.pos.x/d*(r+e.r),y:e.pos.y-e.pos.y/d*(r+e.r)};const res=E.tryMove(S,a,to,{chargeTarget:e});cnt('charge');const g=gapAt(a.pos,e,r);
      if(contact<=Mv&&!(res.ok&&g<.05))viol('CHG-REACH','contacto a '+contact.toFixed(2)+'" ≤ Mv '+Mv+' y no cargó (gap final '+g.toFixed(2)+')');
      if(contact>Mv&&res.ok&&g<.05)viol('CHG-OVER','contacto a '+contact.toFixed(2)+'" > Mv '+Mv+' y cargó')}}}
if(!process.env.NOPROBES){try{zocProbes()}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,3).join(' | '))}}

// ---------- EJE H: nadar [p110] y cargas con terreno [p25-29] ----------
function swimProbes(){const E=require('../engine/game'),TR=require('../engine/terrain');const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:3};let rs=SEED*67867967+17;const rnd=()=>(rs=(rs*1103515245+12345)&0x7fffffff)/0x7fffffff;
  // Tabla de Nadar: D6 + modificadores (+1 montado; −1 armadura pesada o de enano; −1 armadura pesada de enano; −1 escudo; −1 estandarte): 1 hunde, 2-5 mitad, 6 todo
  const AR=[null,'heavy','dwarf','heavydwarf'];
  for(const ar of AR)for(const cav of [false,true])for(const sh of [false,true])for(const bn of [false,true])for(let d=1;d<=6;d++)for(const ex of [0,-1]){
    const a=E.mkModel(1,'good','a',P,0,0);if(cav)a.cav=true;if(ar)a.armKind=ar;a.weapon=Object.assign({},a.weapon||{},{shield:sh});a.banner=bn;
    const S=E.createGame({seed:1,models:[a],decider:()=>null});S.rng.d6=()=>d;
    // modificador según el texto: heavydwarf = armadura pesada de enano (−1 por «pesada o de enano») y además −1 propio
    const mod=(cav?1:0)-(ar?1:0)-(ar==='heavydwarf'?1:0)-(sh?1:0)-(bn?1:0)+ex,tot=Math.min(6,d+mod),exp=tot<=1?'sink':tot>=6?'full':'half';
    const got=TR.swimTest(S,a,ex);cnt('swimChart');if(got!==exp)viol('SWIM-CHART','d6 '+d+' mod '+mod+' (arm '+ar+', cab '+cav+', escudo '+sh+', est. '+bn+', extra '+ex+') → '+exp+', motor '+got)}
  // Entrada en agua profunda al moverse: prueba inmediata; 1 se ahoga; 2-5 la mitad y 6 todo lo que le queda
  for(let n=0;n<400;n++){const Mv=4+Math.floor(rnd()*9),Rw=1+rnd()*4,X=Rw+.5+rnd()*5,die=1+Math.floor(rnd()*6),charge=n%4===0;
    const a=E.mkModel(1,'good','a',Object.assign({},P,{Mv}),0,0),r=a.r;const S=E.createGame({seed:1,models:[a],decider:()=>null});S.rng.d6=()=>die;
    const de0=X-Rw-r,Dsel=de0+(Mv-de0)*(.15+.85*rnd());const e=charge?E.mkModel(2,'evil','e',Object.assign({},P),Dsel+r+r,0):null;if(e){S.models.push(e)}
    S.terrain=[{type:'difficult',kind:'water',deep:true,c:{x:X,y:0},r:Rw}];a.moveAllow=Mv;a.moved=0;
    const de=X-Rw-r,D=Dsel;const to={x:D,y:0};     // de = recorrido hasta tocar el agua (la peana entra al tocarla)
    if(de<.3||de>=Mv-.3)continue;const rem=Mv-de;const total=D;const need=total-de;
    const res=E.tryMove(S,a,to,charge?{chargeTarget:e}:undefined);cnt('swimEntryProbe'+(charge?'Charge':''));
    if(die===1){if(a.alive)viol('SWIM-SINK','dado 1 al entrar en agua profunda: debía ahogarse y sigue vivo'+(charge?' (cargando)':'')+' Mv '+Mv+' Rw '+Rw.toFixed(2)+' X '+X.toFixed(2)+' de '+de.toFixed(2)+' D '+D.toFixed(2)+' pos '+a.pos.x.toFixed(2)+' ok '+res.ok+' '+(res.why||''));continue}
    if(!a.alive){viol('SWIM-ALIVE','dado '+die+': no debía ahogarse');continue}
    const cap=die===6?rem:rem/2;if(Math.abs(need-cap)<.15)continue;
    const reached=hyp(a.pos.x-to.x,a.pos.y-to.y)<.05;
    if(need<=cap&&!(res.ok&&reached)&&!charge)viol('SWIM-REACH','dado '+die+': le quedan '+cap.toFixed(2)+'" en el agua y el destino está a '+need.toFixed(2)+'", no llegó (x '+a.pos.x.toFixed(2)+')');
    if(need>cap&&reached)viol('SWIM-OVER','dado '+die+': solo puede mover '+cap.toFixed(2)+'" y recorrió '+need.toFixed(2)+'"');
    if(charge){const g=hyp(a.pos.x-e.pos.x,a.pos.y-e.pos.y)-r-e.r;if(need>cap&&g<.05)viol('SWIM-CHARGE-OVER','carga a través de agua profunda que no alcanza ('+need.toFixed(2)+' > '+cap.toFixed(2)+') y contactó');if(need<=cap&&g>.05)viol('SWIM-CHARGE-FAIL','carga que sí alcanza ('+need.toFixed(2)+' ≤ '+cap.toFixed(2)+') y no contactó (gap '+g.toFixed(2)+')')}}
  // Cargas y terreno difícil: el coste de la carga cuenta el doble dentro de él [p27]; llega al contacto si cabe en el Movimiento
  for(let n=0;n<400;n++){const Mv=4+Math.floor(rnd()*9),cav=n%2===1;const a=E.mkModel(1,'good','a',Object.assign({},P,{Mv}),0,0);if(cav)a.cav=true;const r=a.r;const dE=2.5+rnd()*8;const e=E.mkModel(2,'evil','e',Object.assign({},P),dE,0);
    const S=E.createGame({seed:1,models:[a,e],decider:()=>null});const Rf=.6+rnd()*2.4,cx=1+rnd()*(dE-1.5),cy=(rnd()-.5)*1.5;S.terrain=[{type:'difficult',kind:'rocks',c:{x:cx,y:cy},r:Rf}];
    a.moveAllow=Mv;a.moved=0;const D=dE-r-e.r;let inside=0;const st=Math.ceil(D/.005);for(let i=0;i<st;i++){const x=D*(i+.5)/st;if(hyp(x-cx,0-cy)<Rf+r)inside+=D/st}
    const cost=D+(cav?3:1)*inside;if(Math.abs(cost-Mv)<.1)continue;if(dE<2*(r+e.r)+1.2)continue;
    const res=E.tryMove(S,a,{x:D,y:0},{chargeTarget:e});cnt('chargeTerrain'+(cav?'Cav':''));const g=hyp(a.pos.x-e.pos.x,a.pos.y-e.pos.y)-r-e.r;
    if(cost<Mv&&!(res.ok&&g<.05))viol('CHG-TERR-REACH','coste de carga '+cost.toFixed(2)+' (recta '+D.toFixed(2)+' + difícil '+inside.toFixed(2)+(cav?' ×4':'')+') < Mv '+Mv+' y no contactó');
    if(cost>Mv&&res.ok&&g<.05)viol('CHG-TERR-OVER','coste de carga '+cost.toFixed(2)+' > Mv '+Mv+' y contactó')}
  // Cargas y obstáculos: saltar durante una carga: 1 se queda delante (no carga), 2-5 queda al otro lado tocándolo y no mueve más (solo carga si ya toca al objetivo), 6 sigue hasta el contacto
  for(let n=0;n<400;n++){const Mv=5+Math.floor(rnd()*7),die=1+Math.floor(rnd()*6);const a=E.mkModel(1,'good','a',Object.assign({},P,{Mv}),0,0);a.height=1;const r=a.r;const Xw=1.2+rnd()*3,gapT=rnd()<.3?0:.8+rnd()*3;
    const e=E.mkModel(2,'evil','e',Object.assign({},P),Xw+r+r+gapT+.01,0);e.height=1;const S=E.createGame({seed:1,models:[a,e],decider:()=>null});S.rng.d6=()=>die;
    S.terrain=[{type:'obstacle',kind:'wall',scalable:true,h:.5+rnd()*.5,a:{x:Xw,y:-8},b:{x:Xw,y:8}}];a.moveAllow=Mv;a.moved=0;
    const D=e.pos.x-e.r-r,res=E.tryMove(S,a,{x:D,y:0},{chargeTarget:e});cnt('chargeJump');const g=hyp(a.pos.x-e.pos.x,a.pos.y-e.pos.y)-r-e.r,toWall=Xw-r,landed=Xw+r;
    if(toWall>Mv)continue;const touchAfterLand=hyp(landed-e.pos.x,0)-r-e.r<.03;if(Math.abs(D-Mv)<.1)continue;
    if(die===1&&g<.05)viol('CHG-JUMP-1','dado 1 saltando en una carga: no debía llegar a contactar');
    if(die>=2&&die<=5&&g<.05&&!touchAfterLand)viol('CHG-JUMP-2-5','dado '+die+': al otro lado sin poder mover más, el objetivo a '+gapT.toFixed(2)+'" del obstáculo: no debía contactar');
    if(die>=2&&die<=5&&touchAfterLand&&g>.05)viol('CHG-JUMP-2-5-TOUCH','dado '+die+': cae tocando al objetivo y la carga no se completó');
    if(die===6&&D<=Mv&&!(g<.05))viol('CHG-JUMP-6','dado 6: seguía y debía contactar (recorrido '+D.toFixed(2)+' ≤ Mv '+Mv+')')}}
if(!process.env.NOPROBES){try{swimProbes()}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,3).join(' | '))}}

// ---------- EJE I: Retroceder y Atrapado [p45-46] ----------
function backProbes(){const E=require('../engine/game');const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:3};let rs=SEED*98764321+23;const rnd=()=>(rs=(rs*1103515245+12345)&0x7fffffff)/0x7fffffff;const N=+process.env.BPROBES||600;
  for(let n=0;n<N;n++){const loser=E.mkModel(1,'good','l',P,0,0),win=E.mkModel(2,'evil','w',P,0,0);const r=loser.r;
    const th=rnd()*6.283;win.pos={x:Math.cos(th)*(r+win.r),y:Math.sin(th)*(r+win.r)};   // en contacto de peana
    const others=[];const k=rnd()<.5?Math.floor(rnd()*7):5+Math.floor(rnd()*8);
    for(let i=0;i<k;i++){const o=E.mkModel(10+i,rnd()<.5?'good':'evil','o'+i,P,0,0);const a=rnd()*6.283,d=r+o.r+.02+rnd()*(k>6?.2:1.6);o.pos={x:Math.cos(a)*d,y:Math.sin(a)*d};
      if(hyp(o.pos.x-win.pos.x,o.pos.y-win.pos.y)<o.r+win.r+.02)continue;others.push(o)}
    const walls=[];const nw=rnd()<.5?Math.floor(rnd()*4):0;for(let i=0;i<nw;i++){const a=rnd()*6.283,d=.3+rnd()*1.4,ang=rnd()*3.1416,L=2+rnd()*6;const cx=Math.cos(a)*d,cy=Math.sin(a)*d;walls.push({type:'obstacle',kind:'wall',scalable:true,h:.3+rnd()*2,a:{x:cx-Math.cos(ang)*L/2,y:cy-Math.sin(ang)*L/2},b:{x:cx+Math.cos(ang)*L/2,y:cy+Math.sin(ang)*L/2}})}
    if(walls.some(w=>pSeg(0,0,w.a,w.b)<r+.02||pSeg(win.pos.x,win.pos.y,w.a,w.b)<win.r+.02))continue;
    const S=E.createGame({seed:1,models:[loser,win,...others],decider:(k,c,o)=>o[0]});S.terrain=walls;
    const start={x:0,y:0},d0=hyp(win.pos.x,win.pos.y);
    // esperado: ¿existe una dirección con 1" libre? (rejilla de 1440 direcciones; márgenes de 0.03 contra los bordes decididos por tolerancias)
    const feas=(mg)=>{for(let i=0;i<1440;i++){const a=i*2*Math.PI/1440,d={x:Math.cos(a),y:Math.sin(a)};
        if(hyp(d.x-win.pos.x,d.y-win.pos.y)<=d0+mg)continue;if(hyp(d.x-win.pos.x,d.y-win.pos.y)<win.r+r+.02+mg)continue;   // el ganador es enemigo: no acabar en contacto de peana [p45]
        if(walls.some(w=>segX(start,d,w.a,w.b)!==null))continue;
        if(others.some(o=>hyp(d.x-o.pos.x,d.y-o.pos.y)<o.r+r-mg||(o.side!==loser.side&&hyp(d.x-o.pos.x,d.y-o.pos.y)<o.r+r+.02+mg)))continue;
        return true}return false};
    const fStrict=feas(.04),fLoose=feas(-.04);if(fStrict!==fLoose)continue;
    const dist=E.backAwayT(S,loser,win);cnt('backAway'+(fStrict?'Free':'Trapped'));
    const moved=hyp(loser.pos.x,loser.pos.y);
    if(fStrict&&Math.abs(dist-1)>1e-9){viol('BACK-FULL','había una dirección con 1" libre y retrocedió '+dist.toFixed(2)+' ('+others.length+' modelos, '+walls.length+' obstáculos)');if(process.env.DBG)console.log('BF'+JSON.stringify({win:win.pos,o:others.map(o=>[o.side,o.pos]),w:walls,r}))}
    if(!fStrict&&dist>=1-1e-9){viol('BACK-NOROOM','no había dirección con 1" libre y retrocedió 1"');if(process.env.DBG)console.log(JSON.stringify({win:win.pos,l:loser.pos,o:others.map(o=>[o.side,o.pos,o.r]),w:walls,r}))};
    if(Math.abs(moved-dist)>1e-6)viol('BACK-DIST','dist informada '+dist.toFixed(2)+' ≠ recorrido '+moved.toFixed(2));
    if(dist>0&&hyp(loser.pos.x-win.pos.x,loser.pos.y-win.pos.y)<=d0+1e-9)viol('BACK-CLOSER','retrocedió acercándose al ganador');
    if(walls.some(w=>segX(start,loser.pos,w.a,w.b)!==null))viol('BACK-WALL','retrocedió cruzando un obstáculo [p45]');
    for(const o of others)if(hyp(loser.pos.x-o.pos.x,loser.pos.y-o.pos.y)<o.r+r-1e-6)viol('BACK-OVERLAP','retrocedió solapando otra peana');
    for(const o of others)if(o.side!==loser.side&&hyp(loser.pos.x-o.pos.x,loser.pos.y-o.pos.y)<o.r+r+.005)viol('BACK-CONTACT','retrocedió a contacto de peana con un enemigo [p45]')}}
if(!process.env.NOPROBES){try{backProbes()}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,3).join(' | '))}}

// ---------- EJE J: posiciones defendidas [p49] ----------
function barrierProbes(){const E=require('../engine/game'),BR=require('../engine/barrier');const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:3};let rs=SEED*179426549+29;const rnd=()=>(rs=(rs*1103515245+12345)&0x7fffffff)/0x7fffffff;const N=+process.env.DPROBES||800;
  for(let n=0;n<N;n++){const Ha=[.8,1,1.5,2.5][Math.floor(rnd()*4)],Hd=[.8,1,1.5][Math.floor(rnd()*3)],h=.2+rnd()*2.4;
    const att=E.mkModel(1,'evil','att',P,0,0),def=E.mkModel(2,'good','def',P,0,0);att.height=Ha;def.height=Hd;
    const dd=rnd()*1.8,onSame=rnd()<.15;                       // el atacante cruza la barrera en x=0: defensor a un lado tocándola, atacante al otro tocándola
    def.pos={x:def.r+.02,y:0};att.pos={x:onSame?def.r+.02:-(att.r+.02),y:Math.sqrt(Math.max(0,Math.pow(dd+att.r+def.r,2)-Math.pow(def.pos.x-att.pos.x,2)))*(rnd()<.5?1:-1)};
    const charged=rnd()<.85;att.charged=charged;att.chargedAt=def.id;
    const S=E.createGame({seed:1,models:[att,def],decider:()=>null});S.terrain=[{type:'obstacle',kind:'wall',scalable:true,h,a:{x:0,y:-8},b:{x:0,y:8}}];
    const gap=hyp(att.pos.x-def.pos.x,att.pos.y-def.pos.y)-att.r-def.r;
    const exp=charged&&!onSame&&h>=Ha/2&&h<=Hd&&Ha<=2*h&&gap<=1;
    if(Math.abs(h-Ha/2)<.02||Math.abs(h-Hd)<.02||Math.abs(Ha-2*h)<.02||Math.abs(gap-1)<.03)continue;
    const got=!!BR.defends(S,att,def);cnt('barrierProbe');
    if(got!==exp)viol('DEF-'+(exp?'MISSING':'EXTRA'),'barrera h '+h.toFixed(2)+', atacante H '+Ha+(charged?'':' (no cargó)')+(onSame?' (mismo lado)':'')+', defensor H '+Hd+', hueco '+gap.toFixed(2)+': esperaba '+exp+', motor '+got);
    // [p49] el atacante no puede saltar la barrera dentro de la ZC extendida (1") del defensor
    const x={x:0,y:def.pos.y+(rnd()<.5?1:-1)*rnd()*2.5};const near=hyp(x.x-def.pos.x,x.y-def.pos.y)-def.r;if(Math.abs(near-1)<.03)continue;
    if(BR.crossBlocked(S,att,S.terrain[0],x)!==(near<=1))viol('DEF-ZOC','cruce a '+near.toFixed(2)+'" del defensor: ZC extendida 1", motor '+BR.crossBlocked(S,att,S.terrain[0],x))}}
if(!process.env.NOPROBES){try{barrierProbes()}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,3).join(' | '))}}

// ---------- EJE K: Hacer Sitio [p47] ----------
function makeWayProbes(){const E=require('../engine/game');const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:3};let rs=SEED*15485863+31;const rnd=()=>(rs=(rs*1103515245+12345)&0x7fffffff)/0x7fffffff;const N=+process.env.KPROBES||300;
  for(let n=0;n<N;n++){const loser=E.mkModel(1,'good','l',P,0,0),win=E.mkModel(2,'evil','w',P,0,0);const r=loser.r,d0=r+win.r;const th=rnd()*6.283;win.pos={x:Math.cos(th)*d0,y:Math.sin(th)*d0};
    const fr=[];const k=4+Math.floor(rnd()*9);
    for(let i=0;i<k;i++){const o=E.mkModel(10+i,'good','f'+i,P,0,0);const a=rnd()*6.283,d=r+o.r+rnd()*.12;o.pos={x:Math.cos(a)*d,y:Math.sin(a)*d};
      if(hyp(o.pos.x-win.pos.x,o.pos.y-win.pos.y)<o.r+win.r+.05||fr.some(q=>hyp(q.pos.x-o.pos.x,q.pos.y-o.pos.y)<q.r+o.r))continue;fr.push(o)}
    if(!fr.length)continue;
    const en=[];for(const f of fr)if(rnd()<.55){const e=E.mkModel(40+en.length,'evil','e'+en.length,P,0,0);const a=rnd()*6.283,d=f.r+e.r+.005;e.pos={x:f.pos.x+Math.cos(a)*d,y:f.pos.y+Math.sin(a)*d};f.eng=true;
      if(hyp(e.pos.x,e.pos.y)<e.r+r+.06||hyp(e.pos.x-win.pos.x,e.pos.y-win.pos.y)<e.r+win.r||fr.some(q=>q!==f&&hyp(e.pos.x-q.pos.x,e.pos.y-q.pos.y)<e.r+q.r+.06)||en.some(q=>hyp(e.pos.x-q.pos.x,e.pos.y-q.pos.y)<e.r+q.r)){f.eng=false;continue}en.push(e)}
    const walls=[];if(rnd()<.3){const a=rnd()*6.283,d=.8+rnd()*1.5,ang=rnd()*3.1416,L=3+rnd()*5,cx=Math.cos(a)*d,cy=Math.sin(a)*d;walls.push({type:'obstacle',kind:'wall',scalable:true,h:1,a:{x:cx-Math.cos(ang)*L/2,y:cy-Math.sin(ang)*L/2},b:{x:cx+Math.cos(ang)*L/2,y:cy+Math.sin(ang)*L/2}});
      if(pSeg(0,0,walls[0].a,walls[0].b)<r+.02||pSeg(win.pos.x,win.pos.y,walls[0].a,walls[0].b)<win.r+.02||fr.some(q=>pSeg(q.pos.x,q.pos.y,walls[0].a,walls[0].b)<q.r+.02))continue}
    const free=(mg,others)=>{for(let i=0;i<720;i++){const a=i*2*Math.PI/720,d={x:Math.cos(a),y:Math.sin(a)};
        if(hyp(d.x-win.pos.x,d.y-win.pos.y)<=d0+mg)continue;if(walls.some(w=>segX({x:0,y:0},d,w.a,w.b)!==null))continue;
        if(en.some(e=>hyp(d.x-e.pos.x,d.y-e.pos.y)<e.r+r+.02+mg))continue;
        if(others.some(o=>hyp(d.x-o.pos.x,d.y-o.pos.y)<o.r+r-mg))continue;if(hyp(d.x-win.pos.x,d.y-win.pos.y)<win.r+r+.02+mg)continue;return true}return false};
    const ok0s=free(.04,fr),ok0l=free(-.04,fr);if(ok0s!==ok0l)continue;
    // ¿hay UN amigo que, moviéndose ≤1" sin cruzar obstáculos ni tocar enemigo ni solapar, deje salida?
    const can=(mg)=>{if(free(mg,fr))return true;
      for(const f of fr){if(f.eng)continue;for(let di=1;di<=20;di++)for(let ai=0;ai<72;ai++){const dd=di*.05,a=ai*2*Math.PI/72,nd={x:f.pos.x+dd*Math.cos(a),y:f.pos.y+dd*Math.sin(a)};
          if(walls.some(w=>segX(f.pos,nd,w.a,w.b)!==null))continue;
          if(hyp(nd.x-win.pos.x,nd.y-win.pos.y)<f.r+win.r+.02+Math.abs(mg))continue;if(en.some(e=>hyp(nd.x-e.pos.x,nd.y-e.pos.y)<e.r+f.r+.02+Math.abs(mg)))continue;
          if(hyp(nd.x,nd.y)<f.r+r-1e-6)continue;if(fr.some(q=>q!==f&&hyp(nd.x-q.pos.x,nd.y-q.pos.y)<f.r+q.r+Math.abs(mg)*0))continue;
          const rest=fr.map(q=>q===f?{pos:nd,r:f.r}:q);if(free(mg,rest))return true}}return false};
    const cs=can(.04),cl=can(-.04);if(cs!==cl)continue;
    const S=E.createGame({seed:1,models:[loser,win,...fr,...en],decider:(k,c,o)=>/makeWay/.test(k)?(o[1]||o[0]):o[0]});S.terrain=walls;
    const dist=E.backAwayT(S,loser,win);cnt('makeWay'+(cs?'Possible':'Impossible'));
    if(cs&&dist<1-1e-9)viol('MAKEWAY-MISSED','un amigo podía hacer sitio (≤1") y el modelo quedó Atrapado: retrocedió '+dist.toFixed(2));
    if(!cs&&dist>=1-1e-9)viol('MAKEWAY-EXTRA','ningún amigo podía hacer sitio y retrocedió 1"');
    let moved=0;for(const f of fr){if(hyp(f.pos.x,f.pos.y)>=0&&f.pos0===undefined){}}}}
if(!process.env.NOPROBES){try{makeWayProbes()}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,3).join(' | '))}}

// ---------- EJE L: Tumbado en combate [p46] ----------
function proneProbes(){const E=require('../engine/game');
  for(let A=1;A<=4;A++)for(const pa of [false,true])for(const pb of [false,true])for(const aWins of [true,false]){
    const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:9,C:3},a=E.mkModel(1,'good','a',Object.assign({},P,{A:1}),0,0),b=E.mkModel(2,'evil','b',Object.assign({},P,{A}),0,0);
    a.pos={x:0,y:0};b.pos={x:a.r+b.r,y:0};a.prone=pa;b.prone=pb;
    const S=E.createGame({seed:1,models:[a,b],decider:(k,c,o)=>o[0]});S.terrain=[];
    const dice=aWins?[6,...Array(A).fill(1)]:[1,...Array(A).fill(6)];let q=dice.slice();S.rng.d6=()=>q.length?q.shift():1;
    const ev=[];const em=S.emit;S.emit=(e,r)=>{ev.push(e);return em.call(S,e,r)};
    E.resolveFight(S,[a,b]);cnt('proneFight');
    const win=aWins?a:b,los=aWins?b:a,wasP=win===a?pa:pb,losP=los===a?pa:pb;
    const sets=ev.filter(e=>e.e==='strikeSet'),stand=ev.some(e=>e.e==='standUp'&&e.id===win.id);
    const sep=hyp(a.pos.x-b.pos.x,a.pos.y-b.pos.y)-a.r-b.r;
    if(wasP){if(sets.length)viol('PRONE-WIN-STRIKES','el Tumbado que gana no hace Golpes [p46]');if(!stand||win.prone)viol('PRONE-WIN-STAND','el Tumbado que gana debe poder levantarse')}
    else{const nA=win===a?1:A;const want=losP?2*nA:null;if(!sets.length&&nA>0)viol('PRONE-NOSTRIKE','el ganador en pie no golpeó');const tot=sets.reduce((s,x)=>s+x.n,0);if(want&&tot!==want)viol('PRONE-DOUBLE','contra un Tumbado: '+want+' Golpes (siempre Atrapado), el motor '+tot);if(!losP&&tot!==nA)viol('PRONE-SINGLE','contra uno en pie y libre: '+nA+' Golpes, el motor '+tot)}
    if(losP&&!los.prone&&!(wasP&&false))viol('PRONE-LOSER-STANDS','el Tumbado que pierde sigue Tumbado tras retroceder [p46]');
    if(wasP&&losP&&sep<0)viol('PRONE-SEP','ambos Tumbados: el perdedor debe separarse 1"')}}
if(!process.env.NOPROBES){try{proneProbes()}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,3).join(' | '))}}

// ---------- EJE M: combate a través de una barrera [p49]: "En medio" y quién retrocede ----------
function barrierFightProbes(){const E=require('../engine/game');
  const NEED={fortification:5,wall:4,fence:4,flimsy:3};
  for(const kind of ['wall','fence','fortification','flimsy'])for(const attWins of [true,false])for(let itd=1;itd<=6;itd++)for(const A of [1,2,3]){
    const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:9,C:3},att=E.mkModel(1,'evil','att',Object.assign({},P,{A}),0,0),def=E.mkModel(2,'good','def',Object.assign({},P,{A}),0,0);
    def.pos={x:def.r+.02,y:0};att.pos={x:-(att.r+.02),y:0.5};att.charged=true;att.chargedAt=def.id;
    const S=E.createGame({seed:1,models:[att,def],decider:(k,c,o)=>o[0]});S.terrain=[{type:'obstacle',kind,scalable:true,h:.7,a:{x:0,y:-8},b:{x:0,y:8}}];
    const BR=require('../engine/barrier');if(!BR.defends(S,att,def))continue;
    const fights=E.buildFights?E.buildFights(S):null;const fg=fights&&fights.find(f=>f.includes(att)&&f.includes(def));if(!fg||!fg.barrier){viol('BARFIGHT-NOBARRIER','el combate no se trató como barrera');continue}
    // dado de duelo: gana el atacante o el defensor; luego un dado "En medio" por Golpe y 6 para herir
    const q=[];const A1=A;const first=fg[0]===att?(attWins?6:1):(attWins?1:6);const per=[];
    // duelRoll tira un dado por Ataque de cada modelo en el orden del combate; ponemos 6/1 por bando
    for(const m of fg)for(let i=0;i<A;i++)q.push(m===att?(attWins?6:1):(attWins?1:6));
    for(let i=0;i<A;i++){q.push(itd);if(attWins?itd>=NEED[kind]:true)q.push(6,6,6)}
    let qq=q.slice();S.rng.d6=()=>qq.length?qq.shift():1;
    const ev=[];const em=S.emit;S.emit=(e,r)=>{ev.push(e);return em.call(S,e,r)};
    E.resolveFight(S,fg);cnt('barrierFight');
    const itw=ev.filter(e=>e.e==='inTheWay');const winner=attWins?att:def,loser=attWins?def:att;
    if(attWins){if(itw.length!==A)viol('BARFIGHT-ITW-COUNT','ganó el atacante con '+A+' Golpes: esperaba '+A+' pruebas «En medio», el motor '+itw.length);
      if(itw.some(e=>e.need!==NEED[kind]))viol('BARFIGHT-ITW-NEED',kind+': necesita '+NEED[kind]+'+, el motor '+itw[0].need);
      if(itw.some(e=>e.pass!==(itd>=NEED[kind])))viol('BARFIGHT-ITW-PASS',kind+' dado '+itd+': debía '+(itd>=NEED[kind]?'pasar':'fallar'));
      const wounded=ev.filter(e=>e.e==='strikeWounds').length;if(itd<NEED[kind]&&wounded)viol('BARFIGHT-ITW-DAMAGE','el Golpe falló «En medio» y aun así hirió')}
    else if(itw.length)viol('BARFIGHT-DEF-ITW','el defensor ganó: sus Golpes no hacen «En medio»');
    // retroceso: si el defensor sobrevive, siempre retrocede el ATACANTE, ganara quien ganara [p49]
    const dMoved=hyp(def.pos.x-(def.r+.02),def.pos.y),aMoved=hyp(att.pos.x+(att.r+.02),att.pos.y-.5);
    if(def.alive&&dMoved>1e-6)viol('BARFIGHT-DEF-MOVED','el defensor no retrocede tras un combate de barrera');
    if(def.alive&&att.alive&&aMoved<1e-6)viol('BARFIGHT-ATT-STAYED','el atacante debe retroceder si el defensor sigue vivo')}}
if(!process.env.NOPROBES){try{barrierFightProbes()}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,3).join(' | '))}}

// ---------- EJE N: combates múltiples [p48] ----------
function multiProbes(){const E=require('../engine/game');let rs=SEED*32452843+37;const rnd=()=>(rs=(rs*1103515245+12345)&0x7fffffff)/0x7fffffff;
  for(let n=0;n<400;n++){const k=2+Math.floor(rnd()*3),A0=1+Math.floor(rnd()*3),loneWins=rnd()<.5;
    const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:9,C:3},lone=E.mkModel(1,'good','L',Object.assign({},P,{A:A0}),0,0);const foes=[];
    for(let i=0;i<k;i++){const f=E.mkModel(10+i,'evil','f'+i,Object.assign({},P,{A:1+Math.floor(rnd()*2)}),0,0);const a=.3+i*1.0;f.pos={x:Math.cos(a)*(lone.r+f.r),y:Math.sin(a)*(lone.r+f.r)};foes.push(f)}
    lone.pos={x:0,y:0};
    const S=E.createGame({seed:1,models:[lone,...foes],decider:(kk,c,o)=>o[0]});S.terrain=[];
    const fg=E.buildFights(S).find(f=>f.includes(lone));if(!fg||fg.length!==k+1)continue;
    // dados del duelo en el orden del combate; sólo cuenta el mejor de cada bando; el bando perdedor saca 6 salvo… ponemos mejor dado 6 al ganador y 1 al otro, con dados bajos extra para el ganador
    const q=[];for(const m of fg){const A=m.P.A;for(let i=0;i<A;i++){const win=(m===lone)===loneWins;q.push(win?(i===0?6:1):1)}}
    // Golpes: 1 para fallar siempre (sin muertes)
    const qq=q.slice();S.rng.d6=()=>qq.length?qq.shift():1;
    const ev=[];const em=S.emit;S.emit=(e,r)=>{ev.push(e);return em.call(S,e,r)};
    E.resolveFight(S,fg);cnt('multiFight');
    const d=ev.find(e=>e.e==='duel');const back=ev.filter(e=>e.e==='backAway').map(e=>e.id);
    const winnerGood=d&&d.winner==='good';
    if(!d||winnerGood!==loneWins)viol('MULTI-WINNER','el mejor dado de cada bando decide: ganaba '+(loneWins?'el solitario':'el grupo')+' y el motor dio '+(d&&d.winner));
    else if(loneWins){const miss=foes.filter(f=>!back.includes(f.id));if(miss.length)viol('MULTI-LONE-WINS-BACK','el solitario gana: todos los enemigos retroceden; no retrocedieron '+miss.length+' de '+k);if(back.includes(lone.id))viol('MULTI-LONE-BACKS','el solitario ganó y retrocedió')}
    else{if(!back.includes(lone.id))viol('MULTI-GROUP-WINS-BACK','el grupo gana: el solitario retrocede');if(foes.some(f=>back.includes(f.id)))viol('MULTI-WINNER-BACKS','un ganador retrocedió')}
    const sets=ev.filter(e=>e.e==='strikeSet'||e.e==='strike');
    const tot=ev.filter(e=>e.e==='strikeSet').reduce((s,x)=>s+x.n,0);
    const wantAtt=loneWins?A0:foes.reduce((s,f)=>s+f.P.A,0);
    // un Golpe por Ataque (x2 si el objetivo quedó Atrapado)
    if(tot<wantAtt||tot>2*wantAtt)viol('MULTI-STRIKES','Golpes totales '+tot+' fuera de ['+wantAtt+', '+2*wantAtt+'] (un Golpe por Ataque; doble si Atrapado)')}}
if(!process.env.NOPROBES){try{multiProbes()}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,3).join(' | '))}}
// ---------- partidas en mapas reales ----------
const rt0=rtf();const armies=rt0.armyLists().map(l=>l.army);const goods=[],evils=[];
for(const a of armies)for(const sd of['good','evil']){let b=null;try{b=RS.autoBuild(rtf(),sd,a,300,()=>0.4)}catch(e){}if(b&&b.warbands&&b.warbands.length)(sd==='good'?goods:evils).push(a)}
const ids=process.env.MAPS?process.env.MAPS.split(','):Object.keys(maps);const pick=(arr,i)=>arr[(i*7+SEED*3)%arr.length];
let done=0,fails=0;
for(let i=0;i<RUNS;i++){const ga=pick(goods,i),ea=pick(evils,i+3),id=ids[(i*5+SEED*11)%ids.length];
  const rt=rtf(),PT=[120,200,300][i%3],g=RS.autoBuild(rt,'good',ga,PT,()=>0.4),e=RS.autoBuild(rt,'evil',ea,PT,()=>0.4);if(!g||!e)continue;
  const cfg={seed:SEED*977+i,human:null,level:'medio',good:{army:ga,warbands:g.warbands},evil:{army:ea,warbands:e.warbands},scenario:['libre','domination'][i%2],turns:+process.env.TURNS||6,log:[],mapa:id,mapTerrain:maps[id].terrain};
  for(const k in PEND)delete PEND[k];
  DEP=false;cfg.onStart=S=>{SS=S;snapPos()};cfg.onEvent=ev=>{try{onEvent(ev)}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,2).join(' '))}};
  try{RN.run(rt,cfg);done++;console.log('partida',i,id,maps[id].title,'|',ga,'vs',ea)}catch(x){fails++;viol('CRASH',id+' '+ga+' vs '+ea+': '+String(x.stack||x).split('\n').slice(0,3).join(' | '))}}
console.log('partidas',done,'fallos',fails,'| cobertura:',Object.entries(CNT).map(([k,v])=>k+'='+v).join(' '));
let tot=0;for(const[k,v]of Object.entries(VIOL)){tot+=v.n;console.log('VIOLACIÓN',k,'x'+v.n,'\n   '+v.ex.join('\n   '))}
console.log('violaciones totales:',tot);process.exit(tot?1:0);
