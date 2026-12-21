// Geometría en pulgadas. Cada modelo es un círculo (peana). [01-024..030]
const MM=25.4;
function baseRadius(mm){return (mm/MM)/2}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
// distancia borde a borde entre dos modelos (las medidas se hacen entre peanas)
function gap(m,n){return dist(m.pos,n.pos)-m.r-n.r}
// [01-025] Zona de Control: anillo de 1" desde el borde de la peana
const CZ=1;
function inCZ(m,n){return gap(m,n)<CZ-1e-9}
// Contacto de peanas (con tolerancia)
function touching(m,n){return gap(m,n)<=0.02}
// Visibilidad: ¿el segmento p-q cruza el círculo c (centro, radio r)?
function segHitsCircle(p,q,c,r){if(c.x+r<=(p.x<q.x?p.x:q.x)||c.x-r>=(p.x>q.x?p.x:q.x)||c.y+r<=(p.y<q.y?p.y:q.y)||c.y-r>=(p.y>q.y?p.y:q.y))return false;const dx=q.x-p.x,dy=q.y-p.y;const L2=dx*dx+dy*dy;if(L2<1e-12)return Math.hypot(c.x-p.x,c.y-p.y)<r;let t=((c.x-p.x)*dx+(c.y-p.y)*dy)/L2;t=Math.max(0,Math.min(1,t));const ex=p.x+t*dx-c.x,ey=p.y+t*dy-c.y;return Math.sqrt(ex*ex+ey*ey)<r-1e-9}
// Camino más corto evitando círculos (grafo de visibilidad con tangentes aproximadas por polígonos circunscritos)
function segSegDist(p,q,a,b){const d1x=q.x-p.x,d1y=q.y-p.y,d2x=b.x-a.x,d2y=b.y-a.y,den=d1x*d2y-d1y*d2x;
  if(Math.abs(den)>1e-12){const t=((a.x-p.x)*d2y-(a.y-p.y)*d2x)/den,u=((a.x-p.x)*d1y-(a.y-p.y)*d1x)/den;if(t>=0&&t<=1&&u>=0&&u<=1)return 0}
  return Math.min(distSeg(p,a,b),distSeg(q,a,b),distSeg(a,p,q),distSeg(b,p,q))}
// walls: [{a,b}] infranqueables; wr: radio de la peana (el centro debe quedar a >= wr de cualquier muro)
function shortestPath(from,to,obstacles,margin=0,walls,wr=0){
  // solo obstáculos cercanos al segmento (rendimiento)
  const L=Math.hypot(to.x-from.x,to.y-from.y);
  obstacles=obstacles.filter(o=>{const dx=to.x-from.x,dy=to.y-from.y,L2=dx*dx+dy*dy;let t=L2?((o.pos.x-from.x)*dx+(o.pos.y-from.y)*dy)/L2:0;t=Math.max(0,Math.min(1,t));return Math.hypot(from.x+t*dx-o.pos.x,from.y+t*dy-o.pos.y)<o.r+o.extra+margin+L*0.35+1});
  const TOL=0.02,wallHit=(p,q,w)=>segSegDist(p,q,w.a,w.b)<wr-TOL;
  let W=null;
  if(walls&&walls.length){const R=Math.max(8,L*0.6+wr);W=walls.filter(w=>segSegDist(from,to,w.a,w.b)<R);if(!W.length)W=null}
  const circBlocked=obstacles.some(o=>segHitsCircle(from,to,o.pos,o.r+o.extra+margin));
  if(!circBlocked&&!(W&&W.some(w=>wallHit(from,to,w))))return{length:L,path:[from,to]};
  // memoria entre repeticiones deterministas de una partida (la interfaz repite la partida tras cada decisión humana)
  const MM=(typeof globalThis!=='undefined')&&globalThis.__pathMemo;let mk;
  if(MM){mk=from.x+','+from.y+','+to.x+','+to.y+','+margin+'|'+obstacles.map(o=>o.pos.x+','+o.pos.y+','+(o.r+o.extra)).join(';')+(W?'|W'+wr+':'+W.length+':'+W.map(w=>w.a.x+','+w.a.y+','+w.b.x+','+w.b.y).join(';'):'');const h=MM.get(mk);if(h!==undefined)return h}
  // muros: se activan solo los que estorban (los del trayecto directo y, de forma iterativa, los que estorben al camino hallado)
  let act=W?W.filter(w=>wallHit(from,to,w)):null,res=null;
  for(let it=0;it<10;it++){
    res=shortestPath0(from,to,obstacles,margin,act&&act.length?act:null,wr,wallHit);
    if(res&&res.path.length>2){let fine=null;      // refina los círculos rodeados: el octógono alarga el rodeo hasta un 8%
      for(let rf=0;rf<2;rf++){const fs=new Set(fine||[]);const before=fs.size;
        obstacles.forEach((o,oi)=>{const R=(o.r+o.extra+margin);if(res.path.some((p,i)=>i>0&&i<res.path.length-1&&Math.abs(Math.hypot(p.x-o.pos.x,p.y-o.pos.y)-R/Math.cos(Math.PI/(fs.has(oi)?144:8)))<1e-6))fs.add(oi)});
        if(fs.size===before&&rf>0)break;fine=fs;const r2=shortestPath0(from,to,obstacles,margin,act&&act.length?act:null,wr,wallHit,fine);if(r2&&r2.length<res.length-1e-9)res=r2;else break}}
    if(!res||!W)break;
    const extra=W.filter(w=>!act.includes(w)&&res.path.some((p,i)=>i+1<res.path.length&&wallHit(p,res.path[i+1],w)));
    if(!extra.length)break;act=act.concat(extra)}
  if(MM){if(MM.size>150000)MM.clear();MM.set(mk,res)}return res}
function shortestPath0(from,to,obstacles,margin,W,wr,wallHit,fine){
  const pts=[from,to];const circ=obstacles.map(o=>({c:o.pos,r:o.r+o.extra+margin}));
  {const dx=from.x-to.x,dy=from.y-to.y;if(!circ.some(o=>segHitsCircle(from,to,o.c,o.r))&&!(W&&W.some(w=>wallHit(from,to,w))))return{length:Math.sqrt(dx*dx+dy*dy),path:[from,to]}}   // línea recta libre: es el camino más corto (A* lo devolvería tras expandir todos los nodos); mismo resultado, sin O(n²·m)
  circ.forEach((o,oi)=>{const nv=fine&&fine.has(oi)?144:8,R=o.r/Math.cos(Math.PI/nv);for(let k=0;k<nv;k++){const ang=(k+0.5)*2*Math.PI/nv;pts.push({x:o.c.x+R*Math.cos(ang),y:o.c.y+R*Math.sin(ang)})}});   // polígono circunscrito: 8 lados; 48 en los obstáculos que el camino rodea (el rodeo mide casi lo mismo que el arco exacto)
  if(W){const seen=new Set();for(const w of W)for(const e of [w.a,w.b]){const k=e.x+','+e.y;if(seen.has(k))continue;seen.add(k);const R=(wr+0.02)/Math.cos(Math.PI/8);for(let k2=0;k2<8;k2++){const ang=(k2+0.5)*Math.PI/4;pts.push({x:e.x+R*Math.cos(ang),y:e.y+R*Math.sin(ang)})}}}
  const vis=(p,q)=>{const x0=Math.min(p.x,q.x),x1=Math.max(p.x,q.x),y0=Math.min(p.y,q.y),y1=Math.max(p.y,q.y);for(let i=0;i<circ.length;i++){const o=circ[i];if(o.c.x+o.r<x0||o.c.x-o.r>x1||o.c.y+o.r<y0||o.c.y-o.r>y1)continue;if(segHitsCircle(p,q,o.c,o.r))return false}return!(W&&W.some(w=>wallHit(p,q,w)))};   // poda por caja envolvente: mismo resultado, mucho más rápido con multitudes
  const sq=Math.sqrt,n=pts.length,H=pts.map(q=>sq((q.x-to.x)*(q.x-to.x)+(q.y-to.y)*(q.y-to.y))),D=new Array(n).fill(Infinity),prev=new Array(n).fill(-1),done=new Array(n).fill(false);D[0]=0;
  for(let it=0;it<n;it++){let u=-1,fu=0;for(let i=0;i<n;i++)if(!done[i]&&D[i]<Infinity){const f=D[i]+H[i];if(u<0||f<fu){u=i;fu=f}}if(u<0||D[u]===Infinity)break;done[u]=true;if(u===1)break;
    for(let v=0;v<n;v++){if(done[v])continue;const ddx=pts[u].x-pts[v].x,ddy=pts[u].y-pts[v].y,w=sq(ddx*ddx+ddy*ddy);if(D[u]+w<D[v]&&vis(pts[u],pts[v])){D[v]=D[u]+w;prev[v]=u}}}
  if(D[1]===Infinity)return null;const path=[];for(let v=1;v!==-1;v=prev[v])path.unshift(pts[v]);return{length:D[1],path};
}
function distSeg(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy||1;let t=((p.x-a.x)*dx+(p.y-a.y)*dy)/L;t=Math.max(0,Math.min(1,t));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)}
// Rasgos de terreno difícil: círculo {c,r} o polígono {poly:[[x,y]..]} (escombros del mapa, forma exacta). Peana (x,y,rm) "dentro" = alguna parte de la peana toca el rasgo [01-p27]
function inPolyPt(x,y,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function polyEdgeDist(x,y,P){let d=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[j],b=P[i];d=Math.min(d,distSeg({x,y},{x:a[0],y:a[1]},{x:b[0],y:b[1]}))}return d}
function featHit(f,x,y,rm){if(f.poly)return inPolyPt(x,y,f.poly)||polyEdgeDist(x,y,f.poly)<rm;return Math.hypot(x-f.c.x,y-f.c.y)<f.r+rm}
function featFits(f,x,y,rm){if(f.poly)return inPolyPt(x,y,f.poly)&&polyEdgeDist(x,y,f.poly)>=rm-1e-9;return Math.hypot(x-f.c.x,y-f.c.y)+rm<=f.r+1e-9}
module.exports={segSegDist,featHit,featFits,inPolyPt,polyEdgeDist,distSeg,baseRadius,dist,gap,inCZ,touching,CZ,segHitsCircle,shortestPath};
