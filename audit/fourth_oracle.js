'use strict';
// CUARTO ORÁCULO — independiente de los otros tres. Ejes nuevos:
//  A) TEXTO→TABLAS: tablas del libro (Armas de Proyectil p89) leídas del TEXTO del reglamento y comparadas con las del motor.
//  B) BARRIDO EXHAUSTIVO CON DADOS FORZADOS: se fuerza cada resultado posible del dado en cada combinación y se compara el
//     resultado del motor con la fórmula escrita aquí desde el texto: Herir (10 Fuerzas × 10 Defensas × todos los dados, incl. 6/x),
//     Valor (C 1..10 × 36 pares), Duelo (todos los dados 1v1, desempate por Lucha), Fuerza/Defensa fuera de 1-10.
//  C) LEGALIDAD DE MOVIMIENTO EN ARENAS SINTÉTICAS: miles de arenas aleatorias; lo que el motor acepta debe cumplir las condiciones
//     necesarias del libro (distancia, ZC, solapes, mesa, trabado) y lo que cumple las suficientes debe aceptarse.
// Uso: node audit/fourth_oracle.js [semilla]   (ONLY=A|B|C, N=arenas)
const fs=require('fs'),path=require('path');const E=require('../engine/game'),T=require('../engine/tables');
const SEED=+process.argv[2]||1,N=+process.env.N||3000,ONLY=process.env.ONLY||'';
const VIOL={};const viol=(id,m)=>{const v=VIOL[id]=VIOL[id]||{n:0,ex:[]};v.n++;if(v.ex.length<5)v.ex.push(m)};
let rs=SEED*2654435761>>>0;const rnd=()=>{rs=(rs+0x6D2B79F5)>>>0;let t=rs;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const P=o=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:3,M:0,Wi:0,Fa:0},o);
const mkS=ms=>E.createGame({seed:1,models:ms,decider:(k,c,o)=>o.includes(null)?null:o.includes(false)?false:o[0]});
const rig=(S,a)=>{let i=0;S.rng.d6=()=>{if(i>=a.length)throw new Error('sin dados forzados');return a[i++]};return()=>i};
// ---------- A) Texto → tablas ----------
if(!ONLY||ONLY==='A'){
  const txt=fs.readFileSync(path.join(__dirname,'..','..','rulesapp','rules_manual.txt'),'utf8').split(/\n=== PDF p(\d+)\n/);
  const pg={};for(let i=1;i<txt.length;i+=2)pg[+txt[i]]=txt[i+1];
  const x=pg[89]||'';const names=(x.match(/Blowpipe Bow[^\n]*Uruk-hai bow/)||[''])[0].replace(/Dwarf bow Dwarf longbow/,'Dwarf bow|Dwarf longbow').replace(/Elf bow Esgaroth bow/,'Elf bow|Esgaroth bow').replace(/Great bow Longbow/,'Great bow|Longbow').replace(/Orc bow Short bow/,'Orc bow|Short bow').replace(/Throwing spear Throwing weapon/,'Throwing spear|Throwing weapon').replace(/Blowpipe Bow Crossbow/,'Blowpipe|Bow|Crossbow').replace(/Slingshot/,'Slingshot').replace(/Uruk-hai bow/,'Uruk-hai bow');
  const list=names.split(/\||\s(?=[A-Z])/).map(s=>s.trim()).filter(Boolean);
  const rng=(x.match(/RANGE\s*\nSTRENGTH\s*\n([^\n]+)\n([^\n]+)/)||[]);const R=(rng[1]||'').match(/\d+/g)||[],St=(rng[2]||'').match(/\d+/g)||[];
  if(!R.length||R.length!==St.length)viol('A-PARSE','no se pudo leer la tabla de armas de proyectil (p89): '+R.length+'/'+St.length);
  else{const tn=['Blowpipe','Bow','Crossbow','Dwarf bow','Dwarf longbow','Elf bow','Esgaroth bow','Great bow','Longbow','Orc bow','Short bow','Slingshot','Throwing spear','Throwing weapon','Uruk-hai bow'];
    if(R.length!==tn.length)viol('A-PARSE','la tabla tiene '+R.length+' columnas, se esperaban '+tn.length);
    tn.forEach((n,i)=>{const m=T.MISSILE[n];if(!m){if(n!=='Throwing weapon')viol('A-MISSILE-MISSING',n+' no está en el motor');return}
      if(m.range!==+R[i])viol('A-MISSILE-RANGE',n+' alcance motor '+m.range+' libro '+R[i]+' [01-p89]');if(m.str!==+St[i])viol('A-MISSILE-STR',n+' fuerza motor '+m.str+' libro '+St[i]+' [01-p89]')})}
  // Tablas de un dado del libro (Saltar p33, Salto de hueco, Trepar, Estorba): 1 falla, 6 excelente, 2-5 normal
  for(let d=1;d<=6;d++){const exp=d===1?'fail':d===6?'bound':'ok';if(T.JUMP(d)!==exp)viol('A-JUMP','dado '+d+' → '+T.JUMP(d)+' esperado '+exp+' [01-p33]')}
}
// ---------- B) Barridos exhaustivos ----------
var duelN=0;
if(!ONLY||ONLY==='B'){
  // Herir [01-p41]: Fuerza-Defensa: ≥+2 → 3+, 0/+1 → 4+, -1/-2 → 5+, -3/-4 → 6+, -5 → 6/4, -6 → 6/5, -7 → 6/6, ≤-8 imposible; Fuerza y Defensa se limitan a 1-10
  const need=(s,d)=>{const df=Math.min(10,Math.max(1,s))-Math.min(10,Math.max(1,d));return df>=2?[3]:df>=0?[4]:df>=-2?[5]:df>=-4?[6]:df===-5?[6,4]:df===-6?[6,5]:df===-7?[6,6]:null};
  let cases=0;
  for(let s=1;s<=10;s++)for(let d=1;d<=10;d++){const nd=need(s,d);
    for(let d1=1;d1<=6;d1++)for(let d2=1;d2<=6;d2++){const S=mkS([]);const used=rig(S,[d1,d2]);let r;try{r=E.rollToWoundT(S,s,d,{})}catch(e){viol('B-WOUND-CRASH','S'+s+' D'+d+': '+e.message);continue}cases++;
      let exp=false;if(nd){exp=d1>=nd[0];if(exp&&nd.length>1)exp=d2>=nd[1]}
      if(nd===null&&used()>0)viol('B-WOUND-IMPOSSIBLE-ROLLS','S'+s+' D'+d+' tira dados aunque no puede herir');
      if(!!r!==exp)viol('B-WOUND','S'+s+' D'+d+' dados '+d1+'/'+d2+' motor '+(r?'hiere':'no hiere')+' esperado '+(exp?'hiere':'no hiere')+' [01-p41]');
      if(nd&&nd.length===1&&used()!==1)viol('B-WOUND-DICE','S'+s+' D'+d+' usa '+used()+' dados (esperado 1)');
      if(nd&&nd.length===2&&((d1>=6)?used()!==2:used()!==1))viol('B-WOUND-DICE','S'+s+' D'+d+' dados '+d1+'/'+d2+' usa '+used()+' [01-p41]')}}
  // Fuerza/Defensa fuera de rango (p.ej. 12 y 0) se tratan como 10 y 1
  for(const [s,d] of[[12,3],[5,14],[0,0],[-3,2]]){const S=mkS([]);rig(S,[6,6]);const r=E.rollToWoundT(S,s,d,{});const nd=need(s,d);const exp=nd?(6>=nd[0]&&(nd.length<2||6>=nd[1])):false;if(!!r!==exp)viol('B-WOUND-CLAMP','S'+s+' D'+d+' fuera de rango: motor '+r+' esperado '+exp+' [01-p16]')}
  // Valor [01-p54]: 2D6 + Valor ≥ 10
  for(let c=1;c<=10;c++)for(let d1=1;d1<=6;d1++)for(let d2=1;d2<=6;d2++){const m=E.mkModel(1,'good','t',P({C:c}),0,0,{}),S=mkS([m]);rig(S,[d1,d2]);let r;try{r=E.courageTestT(S,m,'prueba',0,true)}catch(e){viol('B-COURAGE-CRASH','C'+c+': '+e.message);continue}
    if(!!r!==(d1+d2+c>=10))viol('B-COURAGE','C'+c+' dados '+d1+'+'+d2+' motor '+(r?'pasa':'falla')+' esperado '+(d1+d2+c>=10?'pasa':'falla')+' [01-p54]')}
  // Duelo 1v1 [01-p44]: gana el dado más alto; empate: la Lucha más alta; si también empata, tirada (aquí solo se comprueba que no gana el de dado menor)
  for(let fa=1;fa<=8;fa++)for(let fb=1;fb<=8;fb++)for(let da=1;da<=6;da++)for(let db=1;db<=6;db++){
    const a=E.mkModel(1,'good','a',P({F:fa}),0,0,{}),b=E.mkModel(2,'evil','b',P({F:fb}),0.99,0,{}),S=mkS([a,b]);S.priority='good';rig(S,[da,db,1,1,1,1]);
    let w=null;const prev=S.emit;S.emit=(e,r)=>{if(e.e==='duel')w=e.winner;return prev(e,r)};
    try{E.resolveFightT(S,[a,b])}catch(e){if(!/sin dados/.test(e.message))viol('B-DUEL-CRASH','F'+fa+'/'+fb+': '+e.message);}
    if(w===null)continue;duelN++;const exp=da>db?'good':db>da?'evil':fa>fb?'good':fb>fa?'evil':null;
    if(exp&&w!==exp)viol('B-DUEL','dados '+da+'/'+db+' Lucha '+fa+'/'+fb+' ganador motor '+w+' esperado '+exp+' [01-p44]')}
}
// ---------- C) Legalidad de movimiento en arenas sintéticas ----------
if(!ONLY||ONLY==='C'){
  let acc=0,rej=0,must=0,chk=0;
  for(let it=0;it<N;it++){
    const Mv=[4,5,6,8,10][Math.floor(rnd()*5)];const mover=E.mkModel(1,'good','mover',P({Mv}),0,0,{});
    const others=[];const k=Math.floor(rnd()*4);
    for(let i=0;i<k;i++){const ang=rnd()*Math.PI*2,r=1.2+rnd()*8;others.push(E.mkModel(10+i,rnd()<0.6?'evil':'good','o'+i,P({}),Math.cos(ang)*r,Math.sin(ang)*r,{}))}
    const S=mkS([mover,...others]);mover.moveAllow=Mv;mover.moved=0;
    // [01-p50] la Zona de Control de un modelo enemigo en contacto de peana con uno nuestro no cuenta
    const czOn=o=>o.side==='evil'&&!others.some(q=>q!==o&&q.side==='good'&&Math.hypot(q.pos.x-o.pos.x,q.pos.y-o.pos.y)-q.r-o.r<=0.02);
    const engaged=others.some(o=>o.side==='evil'&&Math.hypot(o.pos.x,o.pos.y)-o.r-mover.r<=0.02);   // contacto de peana con un enemigo
    const ang=rnd()*Math.PI*2,dist=rnd()*(Mv+3);const dest={x:Math.cos(ang)*dist,y:Math.sin(ang)*dist};
    const gapTo=(o,p)=>Math.hypot(p.x-o.pos.x,p.y-o.pos.y)-o.r-mover.r;
    const startCZ=others.some(o=>czOn(o)&&gapTo(o,{x:0,y:0})<1-1e-9);
    const segMin=(o)=>{const L=Math.hypot(dest.x,dest.y)||1e-9,ux=dest.x/L,uy=dest.y/L;const t=Math.max(0,Math.min(L,o.pos.x*ux+o.pos.y*uy));return Math.hypot(o.pos.x-ux*t,o.pos.y-uy*t)-o.r-mover.r};
    const clear=others.every(o=>segMin(o)>(czOn(o)?1+0.02:0.02));   // trayectoria recta sin tocar bases ni ZC enemigas (con margen)
    const destOverlap=others.some(o=>gapTo(o,dest)<-1e-6),destInEnemyCZ=others.some(o=>czOn(o)&&gapTo(o,dest)<1-1e-9);
    const out=Math.abs(dest.x)>24||Math.abs(dest.y)>24;
    const sv={x:mover.pos.x,y:mover.pos.y};let r;try{r=E.tryMoveT(S,mover,dest,{})}catch(e){viol('C-CRASH',e.message);continue}
    chk++;
    if(r.ok){acc++;
      if(engaged)viol('C-ENGAGED-MOVED','trabado en combate y el motor le deja mover [01-p25]');
      const end=mover.pos,len=Math.hypot(end.x-sv.x,end.y-sv.y);
      if(len>Mv+1e-6)viol('C-OVERRUN','recorre '+len.toFixed(2)+' con Movimiento '+Mv+' [01-p24]');
      if(others.some(o=>Math.hypot(end.x-o.pos.x,end.y-o.pos.y)-o.r-mover.r<-1e-6))viol('C-OVERLAP','acaba solapado con otro modelo');
      if(!startCZ&&others.some(o=>czOn(o)&&gapTo(o,end)<1-1e-6))viol('C-CZ','termina en la Zona de Control enemiga sin cargar [01-p25] huecos '+others.filter(o=>o.side==='evil').map(o=>gapTo(o,end).toFixed(4)).join(',')+' dest '+dest.x.toFixed(2)+','+dest.y.toFixed(2)+' fin '+end.x.toFixed(2)+','+end.y.toFixed(2)+' modelos '+others.map(o=>o.side[0]+o.pos.x.toFixed(2)+','+o.pos.y.toFixed(2)).join(';')+' ret '+JSON.stringify(r).slice(0,120));
      if(Math.abs(end.x)>24.01||Math.abs(end.y)>24.01)viol('C-BOARD','sale de la mesa');
      if(mover.moved>Mv+1e-6)viol('C-MOVED','movimiento acumulado '+mover.moved.toFixed(2)+' > '+Mv)}
    else{rej++;
      if(!engaged&&!startCZ&&!out&&clear&&!destOverlap&&!destInEnemyCZ&&dist<=Mv-0.05&&dist>1e-3){must++;viol('C-REJECTED-LEGAL','movimiento legal rechazado: dist '+dist.toFixed(2)+'/'+Mv+' ('+(r.why||'sin motivo')+') [01-p24]')}}
  }
  console.log('arenas:',chk,'aceptados',acc,'rechazados',rej,'legales rechazados',must);
}
if(typeof duelN!=='undefined')console.log('cobertura B: duelos evaluados',duelN);
let tot=0;for(const[k,v]of Object.entries(VIOL)){tot+=v.n;console.log('VIOLACIÓN',k,'x'+v.n,'\n   '+v.ex.join('\n   '))}
console.log('violaciones totales:',tot);process.exit(tot?1:0);
