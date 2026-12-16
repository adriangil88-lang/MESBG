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
function segHitsCircle(p,q,c,r){const dx=q.x-p.x,dy=q.y-p.y;const L2=dx*dx+dy*dy;if(L2<1e-12)return Math.hypot(c.x-p.x,c.y-p.y)<r;let t=((c.x-p.x)*dx+(c.y-p.y)*dy)/L2;t=Math.max(0,Math.min(1,t));return Math.hypot(p.x+t*dx-c.x,p.y+t*dy-c.y)<r-1e-9}
// Camino más corto evitando círculos (grafo de visibilidad con tangentes aproximadas por polígonos circunscritos)
function shortestPath(from,to,obstacles,margin=0){
  // solo obstáculos cercanos al segmento (rendimiento)
  const L=Math.hypot(to.x-from.x,to.y-from.y);
  obstacles=obstacles.filter(o=>{const dx=to.x-from.x,dy=to.y-from.y,L2=dx*dx+dy*dy;let t=L2?((o.pos.x-from.x)*dx+(o.pos.y-from.y)*dy)/L2:0;t=Math.max(0,Math.min(1,t));return Math.hypot(from.x+t*dx-o.pos.x,from.y+t*dy-o.pos.y)<o.r+o.extra+margin+L*0.35+1});
  if(!obstacles.some(o=>segHitsCircle(from,to,o.pos,o.r+o.extra+margin)))return{length:L,path:[from,to]};
  // memoria entre repeticiones deterministas de una partida (la interfaz repite la partida tras cada decisión humana)
  const MM=(typeof globalThis!=='undefined')&&globalThis.__pathMemo;let mk;
  if(MM){mk=from.x+','+from.y+','+to.x+','+to.y+','+margin+'|'+obstacles.map(o=>o.pos.x+','+o.pos.y+','+(o.r+o.extra)).join(';');const h=MM.get(mk);if(h!==undefined)return h}
  const res=shortestPath0(from,to,obstacles,margin);if(MM){if(MM.size>150000)MM.clear();MM.set(mk,res)}return res}
function shortestPath0(from,to,obstacles,margin){
  const pts=[from,to];const circ=obstacles.map(o=>({c:o.pos,r:o.r+o.extra+margin}));
  for(const o of circ){const R=o.r/Math.cos(Math.PI/8);for(let k=0;k<8;k++){const ang=(k+0.5)*Math.PI/4;pts.push({x:o.c.x+R*Math.cos(ang),y:o.c.y+R*Math.sin(ang)})}}
  const vis=(p,q)=>!circ.some(o=>segHitsCircle(p,q,o.c,o.r));
  const n=pts.length,H=pts.map(q=>Math.hypot(q.x-to.x,q.y-to.y)),D=new Array(n).fill(Infinity),prev=new Array(n).fill(-1),done=new Array(n).fill(false);D[0]=0;
  for(let it=0;it<n;it++){let u=-1,fu=0;for(let i=0;i<n;i++)if(!done[i]&&D[i]<Infinity){const f=D[i]+H[i];if(u<0||f<fu){u=i;fu=f}}if(u<0||D[u]===Infinity)break;done[u]=true;if(u===1)break;
    for(let v=0;v<n;v++){if(done[v])continue;const w=Math.hypot(pts[u].x-pts[v].x,pts[u].y-pts[v].y);if(D[u]+w<D[v]&&vis(pts[u],pts[v])){D[v]=D[u]+w;prev[v]=u}}}
  if(D[1]===Infinity)return null;const path=[];for(let v=1;v!==-1;v=prev[v])path.unshift(pts[v]);return{length:D[1],path};
}
function distSeg(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy||1;let t=((p.x-a.x)*dx+(p.y-a.y)*dy)/L;t=Math.max(0,Math.min(1,t));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)}
// Rasgos de terreno difícil: círculo {c,r} o polígono {poly:[[x,y]..]} (escombros del mapa, forma exacta). Peana (x,y,rm) "dentro" = alguna parte de la peana toca el rasgo [01-p27]
function inPolyPt(x,y,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function polyEdgeDist(x,y,P){let d=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[j],b=P[i];d=Math.min(d,distSeg({x,y},{x:a[0],y:a[1]},{x:b[0],y:b[1]}))}return d}
function featHit(f,x,y,rm){if(f.poly)return inPolyPt(x,y,f.poly)||polyEdgeDist(x,y,f.poly)<rm;return Math.hypot(x-f.c.x,y-f.c.y)<f.r+rm}
function featFits(f,x,y,rm){if(f.poly)return inPolyPt(x,y,f.poly)&&polyEdgeDist(x,y,f.poly)>=rm-1e-9;return Math.hypot(x-f.c.x,y-f.c.y)+rm<=f.r+1e-9}
module.exports={featHit,featFits,inPolyPt,polyEdgeDist,distSeg,baseRadius,dist,gap,inCZ,touching,CZ,segHitsCircle,shortestPath};
