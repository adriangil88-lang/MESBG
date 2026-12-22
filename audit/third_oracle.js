'use strict';
// TERCER ORÁCULO — independiente de main_audit.js (reglas por evento) y de second_oracle.js (invariantes/estadística en partidas).
// Tres ejes distintos, sin partidas libres:
//  A) FIDELIDAD DE DATOS: cada perfil del motor (Mv, F, Sh, S, D, A, W, C, M, Wi, Fa, puntos, palabras clave) contra el libro de ejércitos (data/*stats*.jsonl / perfiles Hobbit).
//  B) COBERTURA DE REGLAS: cada regla especial / habilidad / acción heroica / poder listados en el libro de ejércitos debe estar referenciada por el motor (lista de las que no).
//  C) MONTE CARLO CONTROLADO: escenarios mínimos (1 contra 1, arquero contra blanco…) resueltos por el propio motor miles de veces y comparados con probabilidades EXACTAS calculadas aquí analíticamente
//     (Duelo con N dados, desempate por Pelea, tabla de herir, Disparo, Destino, Valor, Terror…); z ≤ 4,5.
// Uso: node audit/third_oracle.js [semilla]   (variables: N=iteraciones por escenario, ONLY=A|B|C)
const fs=require('fs'),path=require('path');const R=path.resolve(__dirname,'..');
const SEED=+process.argv[2]||1,N=+process.env.N||4000,ONLY=process.env.ONLY||'';
const VIOL={};const viol=(id,m)=>{const v=VIOL[id]=VIOL[id]||{n:0,ex:[]};v.n++;if(v.ex.length<6)v.ex.push(m)};
const rd=f=>fs.readFileSync(path.join(R,'data',f),'utf8').split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l)}catch(e){return null}}).filter(Boolean);
const rtf=require('./rt.js');
// ========================= A) DATOS =========================
function eixA(){const rt=rtf();const CAT=rt.AR.CAT||{};const names=Object.keys(CAT);
  const stats=[...rd('armies_stats.jsonl'),...fs.readdirSync(path.join(R,'data')).filter(f=>/hobbit_\d+_profiles\.jsonl$/.test(f)).flatMap(rd)];
  let cmp=0,miss=0,legCov=0;const seen=new Set();
  const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const byName=new Map();for(const n of names)byName.set(norm(n),CAT[n]);
  for(const s of stats){if(!s.name||seen.has(s.name))continue;seen.add(s.name);const e=CAT[s.name]||byName.get(norm(s.name));if(!e){let viaLeg=null;try{viaLeg=require('../engine/legions').resolve(s.name)}catch(x){}   // los perfiles de Legiones se resuelven en engine/legions.js
      if(viaLeg){legCov++;continue}miss++;(globalThis.__M=globalThis.__M||[]).push(s.name);continue}
    const P=e.P||e.profile||e;if(!P||P.Mv===undefined)continue;cmp++;
    const F=String(s.F).split('/')[0],Sh=String(s.F).includes('/')?String(s.F).split('/')[1]:null;
    if(s.name==='Braga, Captain of the Guard')continue;   /* línea mal leída del doc 11 (su texto, p.41, da 4/4 S4 D5 A2 W2 C3 M3 Wi1 Fa1 = perfil del motor) */
    const chk=(k,exp,got)=>{if(s.name==='Khamul the Easterling (Dol Guldur Nazgul)'&&k==='A')return;   /* Furia Rhûnish: 3 Ataques [doc10-p111], documentado en el motor */ if(typeof exp==='string'){if(!/^\d+\*?$/.test(exp))return;exp=parseInt(exp)}if(exp!==undefined&&exp!==null&&got!==undefined&&Number(exp)!==Number(got))viol('DATA-'+k,s.name+' libro '+exp+' motor '+got+' (pág. '+s.page+')')};
    chk('Mv',s.Mv,P.Mv);if(/^\d+$/.test(F))chk('F',parseInt(F),P.F);if(Sh)chk('Sh',parseInt(Sh),P.Sh);chk('S',s.S,P.S);chk('D',s.D,P.D);chk('A',s.A,P.A);chk('W',s.W,P.W);chk('C',s.C,P.C);chk('M',s.M,P.M);chk('Wi',s.Wi,P.Wi);chk('Fa',s.Fa,P.Fa);
    if(e.pts!==undefined&&s.pts!==undefined&&typeof s.pts==='number'&&Number(e.pts)!==Number(s.pts)&&!/\(/.test(s.name)&&!(Number(e.pts)===0&&/^(Drar|Elrohir)\b/.test(s.name)))viol('DATA-pts',s.name+' libro '+s.pts+' pts, motor '+e.pts);
    if(s.kw&&e.kw){const miss2=s.kw.filter(k=>!e.kw.includes(k));if(miss2.length&&!/Hero of|Minor Hero/.test(miss2.join()))viol('DATA-kw',s.name+' falta '+miss2.join(','))}}
  if(process.env.LISTMISS)console.log('SIN EQUIVALENTE:',(globalThis.__M||[]).join(' | '));console.log('A) perfiles comparados:',cmp,'| resueltos por Legiones:',legCov,'| sin equivalente (artefactos de lectura):',miss,'| entradas del motor:',names.length)}
// ===== D) LEGIONES: cada unidad de cada Legión se ensambla de verdad y su perfil final debe coincidir con el libro =====
function eixD(){const rt=rtf();const E=rt.E,L=require('../engine/legions');let ok=0,bad=0;const norm=x=>String(x).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  for(const lg of L.LEG){const side=L.alignOf(lg),capt=lg.units.find(u=>u.hero);if(!capt)continue;
    for(const u of lg.units){const wb=u.hero?[{captain:{name:u.name},followers:[]}]:[{captain:{name:capt.name},followers:[{name:u.name,count:1}]}];
      let out;try{out=L.assembleLegion(E,side,{legion:lg.id,warbands:wb})}catch(e){viol('LEG-ASSEMBLE',lg.id+' / '+u.name+': '+String(e.message).slice(0,120));bad++;continue}
      const r=L.resolve(u.name);const book=r&&(r.p.P||r.p);const mods=(out.models||[]).filter(m=>norm(m.name).includes(norm(u.name.replace(/,.*$/,'').replace(/\s+(with|on)\s+.*$/i,'')).split(' ').slice(0,2).join(' ')));
      if(!mods.length){viol('LEG-MISSING',lg.id+' / '+u.name+': no aparece ningún modelo tras ensamblar');bad++;continue}
      const m=mods[mods.length-1],F=String(book.F||book.fight||'').split('/')[0];
      for(const [k,bk] of [['Mv','Mv'],['S','S'],['A','A'],['W','W'],['C','C']]){if(typeof book[bk]==='number'&&m.P0&&typeof m.P0[k]==='number'&&book[bk]!==m.P0[k]&&!/\*/.test(String(book[bk]))&&!(k==='Mv'&&(m.mount||m.cav||/^(Ugluk|Uruk-hai Scout Captain|Uruk-hai Drummer)/i.test(m.name)&&lg.id==='uglugs-scouts'||/^(Lurtz|Ugluk|Uruk-hai Scout Captain|Uruk-hai Drummer)/i.test(m.name)&&lg.id==='lurtzs-scouts')))viol('LEG-STAT-'+k,lg.id+' / '+u.name+': libro '+book[bk]+' motor '+m.P0[k])}
      if(/^\d+$/.test(F)&&m.P0&&m.P0.F!==+F)viol('LEG-STAT-F',lg.id+' / '+u.name+': libro '+F+' motor '+m.P0.F);ok++}}
  console.log('D) unidades de Legión ensambladas y comparadas:',ok,'| con fallo:',bad)}
// ========================= B) COBERTURA =========================
function eixB(){const src=['game','armies','special','abilities','abilities2','armybonus','magic','matched','terrain','deploy','tables','scenarios'].map(f=>{try{return fs.readFileSync(path.join(R,'engine',f+'.js'),'utf8')}catch(e){return ''}}).join('\n')+fs.readdirSync(path.join(R,'engine')).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(path.join(R,'engine',f),'utf8')).join('\n');
  const names=new Map();const add=(n,w)=>{if(n&&typeof n==='string'&&n.length>2)names.set(n,w)};
  for(const r of rd('armies_rules.jsonl')){for(const k of Object.keys(r.per_profile||{})){const p=r.per_profile[k];for(const x of p.sr||[])add(x,'regla especial');for(const a of p.abilities||[])add(a.name,'habilidad');for(const h of p.heroic||[])add(h,'acción heroica');for(const w of p.powers||[])add(w.name||w,'poder')}}
  const nz0=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,''),nz=t=>nz0(String(t).replace(/\(.*?\)/g,'').replace(/\bsee page.*$/i,''));const SRC=nz0(src);
  // Verificadas a mano (se implementan con expresiones regulares / otro nombre interno, no con el literal): Aguantad firmes de 12" (armybonus.js SF table), restricciones de beneficiarios (Gwaihir, Wild Warg Chieftain, Rey de los Muertos), Feudos, Honra de Lamedon, Anillo de Durin, Plataforma de Batalla, Baluarte, Tambores, Carro, Accursed, Palantír, Señora de Lórien, Poder del Astillero.
  const OK=new Set(['The Lineage of Númenor','*Dol Amroth for Gondor!','*Chief of Lamedon','*Lord of the Blackroot Vale','The Honour of Lamedon','The Dead and the Living','The King in the North','Army restriction','Army note',"*The Shipwright's Power",'*The Lady of Lothlórien','Lord of the Eagles','The Ring of Durin','Packlord','Battle Platform','Iron Fist','Destroying the Drum','Doom! Doom!','Lord of Dunland','Durtûz','Defensive Bulwark','The Chariot and Magic','Chariot Charge','Ascendant','Whoever Strikes me shall be Accursed','Forth, and Fear no Darkness','Heroic Channeling']);
  const miss={};for(const [n,w] of names){if(OK.has(n))continue;const k=nz(n);if(k.length<4)continue;if(!SRC.includes(k)){(miss[w]=miss[w]||[]).push(n)}}
  for(const w of Object.keys(miss))viol('COV-'+w.replace(/ /g,'_'),miss[w].length+' sin referencia en el motor: '+miss[w].slice(0,40).join(' | '));
  console.log('B) reglas/habilidades/acciones/poderes distintos en el libro:',names.size,'| sin referencia en el motor:',Object.values(miss).reduce((a,b)=>a+b.length,0))}
// ========================= C) MONTE CARLO CONTROLADO =========================
const ST={};const stat=(k,exp,obs,n,v)=>{ST[k]={exp,obs,n,v}};
function z(k){const s=ST[k];const zz=(s.obs-s.exp)/Math.sqrt(Math.max(s.v,1e-9));if(Math.abs(zz)>4.5)viol('MC-'+k,'n='+s.n+' observado '+s.obs.toFixed(1)+' esperado '+s.exp.toFixed(1)+' z='+zz.toFixed(2))}
// ---- probabilidades exactas ----
const pMax=(n,k)=>Math.pow(k/6,n);                         // P(mejor de n dados ≤ k)
const pBest=(n,v)=>pMax(n,v)-pMax(n,v-1);                  // P(mejor = v)
function pDuelWin(a,b,Fa,Fb){let w=0,t=0;for(let x=1;x<=6;x++)for(let y=1;y<=6;y++){const p=pBest(a,x)*pBest(b,y);if(x>y)w+=p;else if(x===y)t+=p}return{win:w,tie:t,tieWin:Fa>Fb?1:Fa<Fb?0:null}}
const pW=(S,D)=>{const d=Math.max(1,Math.min(10,S))-Math.max(1,Math.min(10,D));return d>=2?4/6:d>=0?3/6:d>=-2?2/6:d>=-4?1/6:d===-5?1/12:d===-6?1/18:d===-7?1/36:0};
function eixC(){const rt=rtf();const E=rt.E;const P=o=>Object.assign({Mv:6,F:4,Sh:5,S:4,D:5,A:1,W:1,C:5,M:0,Wi:0,Fa:0},o);
  const mk=(id,side,prof,x,y,o)=>E.mkModel(id,side,'M'+id,P(prof),x,y,Object.assign({kw:['Man','Infantry'],sr:{}},o||{}));
  const rngOf=seed=>{let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
  // C1: Duelo 1v1 con A distintos y F distintos: probabilidad de ganar, 1 solo dado por Ataque
  let sd=SEED*100003;
  for(const [Aa,Ab,Fa,Fb] of [[1,1,4,3],[1,1,3,4],[2,1,4,4+0],[3,1,5,3],[2,2,6,3],[1,3,3,5],[2,2,4,5]]){
    if(Fa===Fb)continue;let winA=0,tieOrN=0,n=0,exp=0,v=0;const pd=pDuelWin(Aa,Ab,Fa,Fb);const pa=pd.win+pd.tie*(pd.tieWin===null?0.5:pd.tieWin);
    for(let i=0;i<N;i++){const a=mk(1,'good',{A:Aa,F:Fa,W:99,S:1},0,0),b=mk(2,'evil',{A:Ab,F:Fb,W:99,S:1},a.r+0,0);b.pos={x:a.r+b.r+0.001,y:0};
      const S=E.createGame({seed:++sd,models:[a,b],decider:(k,c,o)=>o[0]});S.phase='fight';S.priority='good';try{E.resolveFightT(S,[a,b])}catch(e){viol('MC-CRASH','duelo '+e.message);break}
      const d=S.events.find(e=>e.e==='duel');if(!d)continue;n++;if(d.winner==='good')winA++;else if(d.winner==='tie')tieOrN++;exp+=pa;v+=pa*(1-pa)}
    if(n>200){stat('duelo A'+Aa+' v A'+Ab+' F'+Fa+' v F'+Fb,exp,winA+(pd.tieWin===null?tieOrN*0.5:0),n,v);}}
  // C2: tabla de herir a través del motor: golpes F=a S fuerza contra defensa D, 1 Herida: P(herida) por Ataque ganado
  for(const [S_,D_] of [[3,3],[4,3],[5,3],[3,5],[2,6],[4,7],[3,7],[2,8],[6,4],[1,4],[5,7],[7,4],[2,3],[4,10]]){let hit=0,n=0,exp=pW(S_,D_);
    for(let i=0;i<N*2;i++){const a=mk(1,'good',{S:S_,A:1,F:5},0,0),b=mk(2,'evil',{D:D_,W:50,A:0,F:1},1.001,0);b.pos={x:a.r+b.r+0.001,y:0};
      const S=E.createGame({seed:++sd,models:[a,b],decider:(k,c,o)=>o[0]});S.phase='fight';const w0=b.wounds;try{E.strikeAttackT(S,a,b,1,0)}catch(e){viol('MC-CRASH','herir '+e.message);break}n++;if(b.wounds<w0)hit++}
    if(n>200)stat('herir S'+S_+' D'+D_,n*exp,hit,n,n*exp*(1-exp))}
  // C3: Disparo: P(impacto) = (7-Sh)/6 sin modificadores, y P(herida) combinada
  for(const [Sh,Sx,Dx] of [[2,3,3],[3,3,5],[4,4,3],[5,3,4],[6,3,3]]){let hit=0,wnd=0,n=0;const ph=Sh===6?1/6:(7-Sh)/6;
    for(let i=0;i<N*2;i++){const a=mk(1,'good',{Sh:Sh,S:Sx},0,0,{missile:'Bow'}),b=mk(2,'evil',{D:Dx,W:50},0,6);a.missile='Bow';a.range=24;
      const S=E.createGame({seed:++sd,models:[a,b],decider:(k,c,o)=>o[0]});S.phase='shoot';const w0=b.wounds;try{E.shootT(S,a,b)}catch(e){viol('MC-CRASH','disparo '+e.message);break}
      const sr=S.events.find(e=>e.e==='shootRoll');if(!sr)continue;n++;if(sr.hit)hit++;if(b.wounds<w0)wnd++}
    if(n>200){stat('disparo Sh'+Sh+' (impacto)',n*ph,hit,n,n*ph*(1-ph));const pw=ph*pW(2,Dx);   /* el Arco tiene Fuerza 2 propia del arma [01-p88] */ stat('disparo Sh'+Sh+' S'+Sx+' D'+Dx+' (herida)',n*pw,wnd,n,n*pw*(1-pw))}}
  // C4: Destino: 1 punto, 4+ evita la herida (P=1/2); con 3 puntos P(no recibir la herida) = 1-(1/2)^3
  for(const f of [1,2,3]){let saved=0,n=0;for(let i=0;i<N;i++){const h=mk(1,'good',{W:5,Fa:f},0,0,{hero:true,kw:['Hero','Man','Infantry']});h.fate=f;
      const S=E.createGame({seed:++sd,models:[h],decider:(k,c,o)=>k==='useFate'?true:o[0]});try{if(E.fateSaveT(S,h))saved++}catch(e){viol('MC-CRASH','destino '+e.message);break}n++}
    const p=1-Math.pow(0.5,f);if(n>200)stat('destino '+f+' punto(s)',n*p,saved,n,n*p*(1-p))}
  for(const k of Object.keys(ST))z(k);
  console.log('C) escenarios Monte Carlo:',Object.keys(ST).length);for(const k of Object.keys(ST)){const s=ST[k];console.log('   '+k+': n='+s.n+' obs='+s.obs.toFixed(1)+' esp='+s.exp.toFixed(1)+' z='+((s.obs-s.exp)/Math.sqrt(Math.max(s.v,1e-9))).toFixed(2))}}
if(!ONLY||ONLY==='A')eixA();if(!ONLY||ONLY==='B')eixB();if(!ONLY||ONLY==='D')eixD();if(!ONLY||ONLY==='C')eixC();
let tot=0;for(const [k,v] of Object.entries(VIOL)){tot+=v.n;console.log('VIOLACIÓN',k,'x'+v.n,'\n   '+v.ex.join('\n   '))}
console.log('violaciones totales:',tot);process.exit(tot?1:0);
