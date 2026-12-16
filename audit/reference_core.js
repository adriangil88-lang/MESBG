'use strict';
// MOTOR DE REFERENCIA INDEPENDIENTE (núcleo del combate). No importa nada del motor para calcular lo esperado:
// reconstruye desde las reglas [01-p41, p44-p48] el resultado de un Combate (duelo, desempate, retroceso, golpes, Atrapado, heridas)
// a partir del registro de dados que realmente tiró el motor, y exige que coincida en ganador, nº de dados consumidos y heridas.
// Perfiles simples (sin Poder/Voluntad/Destino ni reglas especiales). Uso: node audit/reference_core.js [semilla] (N=configuraciones)
const E=require('../engine/game');
const SEED=+process.argv[2]||1,N=+process.env.N||4000;
let rs=SEED*2654435761>>>0;const rnd=()=>{rs=(rs+0x6D2B79F5)>>>0;let t=rs;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const VIOL={};const viol=(id,m)=>{const v=VIOL[id]=VIOL[id]||{n:0,ex:[]};v.n++;if(v.ex.length<5)v.ex.push(m)};
// --- Reglas escritas aparte (tabla de herir p41) ---
const need=(s,d)=>{const df=Math.min(10,Math.max(1,s))-Math.min(10,Math.max(1,d));return df>=2?[3]:df>=0?[4]:df>=-2?[5]:df>=-4?[6]:df===-5?[6,4]:df===-6?[6,5]:df===-7?[6,6]:null};
const P=o=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:3,M:0,Wi:0,Fa:0},o);
function reference(L,cfg,ord){   // L: dados registrados; devuelve {winner,pool,used} o null si el registro no cuadra
  const{lone,att,k,loneSide,priSide}=cfg;let i=0;const take=()=>{if(i>=L.length)throw new Error('faltan dados');return L[i++]};
  const dl=[],da=[];
  const rollLone=()=>{for(let j=0;j<lone.A;j++)dl.push(take())},rollAtt=()=>{for(let j=0;j<k*att.A;j++)da.push(take())};
  if(ord===0){rollLone();rollAtt()}else{rollAtt();rollLone()}
  const ml=Math.max(...dl),ma=Math.max(...da);let w;
  if(ml!==ma)w=ml>ma?'lone':'att';
  else if(lone.F!==att.F)w=lone.F>att.F?'lone':'att';
  else{const q=take();const sideWin=q<=3?'evil':'good';w=sideWin===loneSide?'lone':'att'}
  const trapped=(w==='att'&&k>=4);   // lone rodeado por 4 (N,E,S,O): no cabe 1" de retroceso → Atrapado [01-p46]
  const W=w==='lone'?lone:att,V=w==='lone'?att:lone;let pool=w==='lone'?k*att.W:lone.W;
  const nd=need(W.S,V.D);const nStrikeAtt=(w==='lone'?lone.A:k*att.A);
  for(let a=0;a<nStrikeAtt&&pool>0;a++){
    const reps=trapped?2:1;   // Atrapado: cada Ataque son DOS Golpes sobre el mismo objetivo [01-p48]. El segundo dado no cambia nada si el objetivo ya cayó, así que se admite que el motor no lo tire
    for(let r=0;r<reps&&pool>0;r++){if(!nd)continue;const d1=take();let ok=d1>=nd[0];if(nd.length>1&&d1>=6){const d2=take();ok=d2>=nd[1]}else if(nd.length>1)ok=false;if(ok)pool--}}
  return{winner:w,pool,used:i}}
let ran=0,unmatched=0;
for(let n=0;n<N;n++){
  const k=[1,2,4][ri(0,2)],lone=P({F:ri(1,7),S:ri(2,8),D:ri(2,8),A:ri(1,3),W:ri(1,3)}),att=P({F:ri(1,7),S:ri(2,8),D:ri(2,8),A:ri(1,3),W:ri(1,2)});
  const loneSide=rnd()<.5?'good':'evil',attSide=loneSide==='good'?'evil':'good';
  const L0=E.mkModel(1,loneSide,'Lone',lone,0,0,{});const r=L0.r,ms=[L0];
  const ang=k===1?[0]:k===2?[0,Math.PI]:[0,Math.PI/2,Math.PI,3*Math.PI/2];
  ang.forEach((a,i)=>ms.push(E.mkModel(10+i,attSide,'Att',att,Math.cos(a)*(2*r+0.001),Math.sin(a)*(2*r+0.001),{})));
  const S=E.createGame({seed:n+1,models:ms,decider:(kd,c,o)=>o.includes(null)?null:o.includes(false)?false:o[0]});
  S.priority=rnd()<.5?'good':'evil';
  const log=[];let sr=rs;const base=S.rng.d6;S.rng.d6=()=>{const v=ri(1,6);log.push(v);return v};
  const fight=ms.slice();
  try{E.resolveFightT(S,fight)}catch(e){viol('REF-CRASH',e.message);continue}
  ran++;
  const loserPool=ms.filter(m=>m.alive!==false).reduce((t,m)=>t+(m.side===loneSide?0:0),0);
  const attW=ms.slice(1).reduce((t,m)=>t+(m.alive===false?0:Math.max(0,m.wounds)),0),loneW=L0.alive===false?0:Math.max(0,L0.wounds);
  const cfg={lone,att,k,loneSide,priSide:S.priority};
  let okAny=false,msgs=[];
  for(const ord of [0,1]){let ref;try{ref=reference(log,cfg,ord)}catch(e){msgs.push('ord'+ord+': '+e.message);continue}
    if(ref.used!==log.length){msgs.push('ord'+ord+': dados '+ref.used+' vs motor '+log.length);continue}
    const expLone=ref.winner==='att'?ref.pool:lone.W,expAtt=ref.winner==='lone'?ref.pool:k*att.W;
    if(loneW!==expLone||attW!==expAtt){msgs.push('ord'+ord+': heridas lone '+loneW+'/'+expLone+' att '+attW+'/'+expAtt);continue}
    okAny=true;break}
  if(!okAny){unmatched++;viol('REF-FIGHT','k='+k+' lone F'+lone.F+' S'+lone.S+' D'+lone.D+' A'+lone.A+' W'+lone.W+' | att F'+att.F+' S'+att.S+' D'+att.D+' A'+att.A+' W'+att.W+' dados '+log.join('')+' :: '+msgs.join(' | ')+' [01-p44..48]')}
}
console.log('combates comparados',ran,'sin cuadrar',unmatched);
const ks=Object.keys(VIOL);if(!ks.length)console.log('violaciones totales: 0');else{for(const k of ks){console.log(k,VIOL[k].n);VIOL[k].ex.forEach(x=>console.log('   ',x))}process.exitCode=1}

// ---------- Referencia de DISPARO [01-p36..p40, p89] escrita aparte ----------
{const T=require('../engine/tables');   // solo para leer la tabla de armas ya verificada contra el libro (oráculo 4, eje A)
 let n=0;const bad=(m)=>viol('REF-SHOOT',m);
 for(const wep of ['Bow','Great bow','Orc bow','Dwarf bow'])for(let Sh=2;Sh<=6;Sh++)for(const mv of [0,2.9,3,3.1])for(const gapOff of [-0.5,0,0.01])for(const st of ['ok','prone','engaged'])for(let d1=1;d1<=6;d1++){
   const W=T.MISSILE[wep];const gap=W.range+gapOff;
   const a=E.mkModel(1,'good','Sh',P({Sh,Mv:6,S:4}),0,0,{});a.missile=wep;a.moved=mv;
   const b=E.mkModel(2,'evil','Tg',P({D:3,W:3}),a.r+gap+0.5,0,{});
   const ms=[a,b];if(st==='prone')a.prone=true;
   if(st==='engaged'){const c=E.mkModel(3,'evil','En',P({}),0,2*a.r+0.001,{});ms.push(c)}
   const S=E.createGame({seed:1,models:ms,decider:(k,c,o)=>o.includes(null)?null:o.includes(false)?false:o[0]});
   const dice=[d1,6,6,6];let i=0;S.rng.d6=()=>dice[i++%4];
   // esperado según el libro
   const canMove=mv<=a.P.Mv/2+1e-9,inRange=(Math.hypot(b.pos.x-a.pos.x,b.pos.y-a.pos.y)-a.r-b.r)<=W.range+1e-9;
   const eligible=canMove&&inRange&&st==='ok';
   const tg=E.shootTargetsT(S,a).includes(b);n++;
   if(tg!==eligible){bad(wep+' Sh'+Sh+' movió '+mv+' hueco '+gap.toFixed(2)+' '+st+': motor '+(tg?'permite':'prohíbe')+' esperado '+(eligible?'permite':'prohíbe'));continue}
   if(eligible){const need=Math.min(6,Sh+(mv>0?1:0));const hit=d1===6||d1>=need;const w0=b.wounds;E.shootT(S,a,b);
     const used=i;const expUsed=hit?2:1;   // un dado de impactar; si impacta, uno para herir (S del arma vs D3: 6 siempre hiere con S>=D)
     if(used<1||(!hit&&b.wounds!==w0)||(hit&&used<2))bad(wep+' Sh'+Sh+' mv'+mv+' dado '+d1+': '+(hit?'debía impactar':'debía fallar')+' y usó '+used+' dados');
     if(hit&&b.wounds===w0&&W.str>=1&&used>=2&&need<=6){/* el dado de herir fue 6: siempre hiere si hay tabla */const nd=need_(W.str,3);if(nd&&6>=nd[0]&&(nd.length<2||6>=nd[1])&&b.wounds===w0)bad(wep+' impactó y el 6 de herir no hirió')}}}
 function need_(s,d){return need(s,d)}
 console.log('disparos comparados',n)}
{const ks=Object.keys(VIOL);if(!ks.length)console.log('violaciones disparo: 0');else{for(const k of ks)if(/SHOOT/.test(k)){console.log(k,VIOL[k].n);VIOL[k].ex.forEach(x=>console.log('   ',x))}}}
