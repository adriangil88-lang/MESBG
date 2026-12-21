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
return PART};
module.exports.deploy=function(DEPLOY,D){const{G:GG}=D;
  const near=(R,m,p)=>rectDist(p,R)>=m.r-1e-6&&rectDist(p,R)<=m.r+0.02;   // en contacto de peana con el rectángulo (sin solaparlo)
  DEPLOY.maggotCrop=(S,W,H)=>[{side:'good',match:m=>isDogRe.test(m.name||''),zone:(S2,m)=>({test:p=>rectDist(p,FM.kennel)>=m.r-1e-6&&rectDist(p,FM.kennel)<=m.r+0.6}),snap:(S2,m)=>{const R=FM.kennel,q={x:Math.min(Math.max(m.pos.x,R.x0),R.x1),y:Math.min(Math.max(m.pos.y,R.y0),R.y1)},d=Math.hypot(m.pos.x-q.x,m.pos.y-q.y)||1;   // la rejilla de despliegue es gruesa: se pega la peana a la perrera
      m.pos={x:q.x+(m.pos.x-q.x)/d*(m.r+0.01),y:q.y+(m.pos.y-q.y)/d*(m.r+0.01)}}},                      // Grip, Fang y Wolf tocando la perrera
    {side:'evil',match:()=>true,zone:(S2,m)=>({test:p=>GG.dist(p,FM.stash)+m.r<=3+1e-6})}];                                                    // los cuatro Hobbits a ≤3" del Marcador de Alijo
};
const isDogRe=/Maggot's Dogs|^(Grip|Fang|Wolf)/i;
module.exports.FM=FM;
