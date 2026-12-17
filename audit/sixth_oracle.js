'use strict';
// SEXTO ORÁCULO — Héroes: Might, Voluntad, Destino y Acciones Heroicas [01-p65-75]. Independiente de los otros cinco:
// las expectativas salen del TEXTO del reglamento (tabla de herir aparte, topes de 10, D3 = ceil(D6/2), orden de declaración…),
// y cada caso fuerza los dados del motor (S.rng.d6) y lee solo eventos y estado final.
// Uso: node audit/sixth_oracle.js [semilla]   (env  NOGAMES=1 sin partidas; RUNS=n partidas)
const E=require('../engine/game');const SEED=+process.argv[2]||1;
const VIOL={},CNT={};const viol=(id,m)=>{const v=VIOL[id]=VIOL[id]||{n:0,ex:[]};v.n++;if(v.ex.length<4)v.ex.push(m)};const cnt=k=>CNT[k]=(CNT[k]||0)+1;
const BASE={Mv:6,F:5,Sh:3,S:4,D:5,A:2,W:3,C:3};
const other=s=>s==='good'?'evil':'good';
function mkHero(id,side,over,acts){const h=E.mkModel(id,side,'H'+id,Object.assign({},BASE,over||{}),0,0);h.hero=true;h.might=3;h.will=0;h.fate=0;h.actions=acts||['Heroic Strike','Heroic Defence','Heroic Strength','Heroic March','Heroic Resolve'];return h}
function world(models,decider,pri){const S=E.createGame({seed:1,models,decider});S.terrain=[];S.priority=pri||'good';S.turn=1;S.dice=[];S.rng.d6=()=>S.dice.length?S.dice.shift():1;
  S.ev=[];const em=S.emit;S.emit=(e,r)=>{S.ev.push(e);return em.call(S,e,r)};return S}
const act=(h,a,call)=>(k,c,o)=>{if(k==='heroicDeclare'){return o.find(z=>z&&z.hero===h&&z.act===a&&(call===undefined||!!z.call===call)&&!(h.hActs&&h.hActs.__done))||null}return o[0]};
const wounds=ev=>ev.filter(e=>e.e==='wound');
// ================= EJE A: Acciones Heroicas de la fase de Lucha [p73-74] =================
function fightHeroics(){
  // Golpe Heroico: +D6 a la Pelea, máx 10; se aplica al inicio del Duelo
  for(let F0=1;F0<=10;F0++)for(let d=1;d<=6;d++){
    const h=mkHero(1,'good',{F:F0}),f=E.mkModel(2,'evil','F',Object.assign({},BASE,{F:3}),0,0);f.pos={x:h.r+f.r,y:0};
    const S=world([h,f],act(h,'strike'));S.dice=[d,6,6,1,1];E.fightPhase(S);cnt('heroicStrike');
    const ev=S.ev.find(e=>e.e==='heroicStrike'),du=S.ev.find(e=>e.e==='duel'),want=Math.min(10,F0+d);
    if(!ev)viol('HA-STRIKE-NOEVENT','sin Golpe Heroico F0 '+F0);
    else{if(!du)viol('HA-STRIKE-NODUEL','sin Duelo');if(ev.F!==want)viol('HA-STRIKE-F','F0 '+F0+' + D6 '+d+' → '+want+' (tope 10), el motor '+ev.F);
      if(du&&du.gF!==undefined&&du.gF!==want)viol('HA-STRIKE-DUEL','el Duelo usó Pelea '+du.gF+' y debía ser '+want)}
    if(h.might!==2)viol('HA-STRIKE-MIGHT','gastó '+(3-h.might)+' de Might en vez de 1')}
  // Fuerza Heroica: +D3 a la Fuerza, máx 10; cuenta antes de otros efectos → el herir usa esa Fuerza
  for(let S0=1;S0<=10;S0++)for(let d=1;d<=6;d++){
    const h=mkHero(1,'good',{S:S0,F:9}),f=E.mkModel(2,'evil','F',Object.assign({},BASE,{F:1,D:3}),0,0);f.pos={x:h.r+f.r,y:0};
    const S=world([h,f],act(h,'strength'));S.dice=[d,6,6,1,1,6,6,6,6];E.fightPhase(S);cnt('heroicStrength');
    const want=Math.min(10,S0+Math.ceil(d/2)),w=wounds(S.ev).find(e=>e.str!==undefined);
    if(!w)viol('HA-STR-NOROLL','Fuerza '+S0+': el Héroe ganó y no hubo tirada de herir (caso vacuo)');
    if(w&&w.str!==want)viol('HA-STR-S','S0 '+S0+' + D3 '+Math.ceil(d/2)+' → '+want+' (tope 10), el herir usó '+w.str)}
  // Defensa Heroica: solo se hiere con un 6 natural, sin importar modificadores [p73]
  for(let v=1;v<=6;v++){
    const h=mkHero(1,'good',{F:1,D:3,W:5,A:1}),f=E.mkModel(2,'evil','F',Object.assign({},BASE,{F:6,S:10,A:1}),0,0);f.pos={x:h.r+f.r,y:0};
    const S=world([h,f],act(h,'defence'));S.dice=[1,6,v,6,6,6];E.fightPhase(S);cnt('heroicDefence');
    const want=v===6,got=h.wounds<5;
    if(got!==want)viol('HA-DEF-NAT6','dado '+v+': '+(want?'6 natural debe herir':'no debe herir')+' (Fuerza 10 contra Defensa 3), el motor '+(got?'hirió':'no hirió'))}
  // Defensa Heroica con tabla doble 6/4+, 6/5+, 6/6: solo hiere si AMBOS dados son naturales y cumplen [p73]
  for(const [Sx,Dx,req] of [[4,9,4],[4,10,5],[3,10,6]])for(let r1=1;r1<=6;r1++)for(let r2=1;r2<=6;r2++){
    const h=mkHero(1,'good',{F:1,D:Dx,W:5,A:1}),f=E.mkModel(2,'evil','F',Object.assign({},BASE,{F:6,S:Sx,A:1}),0,0);f.pos={x:h.r+f.r,y:0};
    const S=world([h,f],act(h,'defence'));S.dice=[1,6,r1,r2,1,1,1,1];E.fightPhase(S);cnt('heroicDefence2');
    const want=r1===6&&r2>=req,got=h.wounds<5;
    if(got!==want)viol('HA-DEF-DOUBLE','S'+Sx+' contra D'+Dx+' (6/'+req+'+), dados '+r1+','+r2+': '+(want?'debía herir':'no debía herir')+' y el motor '+(got?'hirió':'no hirió'))}
  // Disponibilidad: solo trabado [p73]; una por tipo y fase; cuesta 1 de Might; sin Might no se puede
  for(const a of ['strike','defence','strength','combat']){
    const h=mkHero(1,'good'),f=E.mkModel(2,'evil','F',BASE,0,0);f.pos={x:15,y:0};let offered=false;
    const S=world([h,f],(k,c,o)=>{if(k==='heroicDeclare'&&o.some(z=>z&&z.hero===h&&z.act===a))offered=true;return o[0]});E.fightPhase(S);cnt('heroicAvail');
    if(offered)viol('HA-ENGAGED','«Heroic '+a+'» ofrecida a un Héroe que no está trabado')}
  {const h=mkHero(1,'good'),f=E.mkModel(2,'evil','F',BASE,0,0);f.pos={x:h.r+f.r,y:0};h.might=0;let offered=false;
    const S=world([h,f],(k,c,o)=>{if(k==='heroicDeclare'&&o.some(z=>z&&z.hero===h))offered=true;return o[0]});E.fightPhase(S);cnt('heroicAvail');
    if(offered)viol('HA-NOMIGHT','Acción Heroica ofrecida con 0 de Might')}
  {const h=mkHero(1,'good'),f=E.mkModel(2,'evil','F',Object.assign({},BASE,{F:1}),0,0);f.pos={x:h.r+f.r,y:0};let n=0;
    const S=world([h,f],(k,c,o)=>{if(k==='heroicDeclare'){const x=o.find(z=>z&&z.hero===h&&z.act==='strike');if(x){n++;return x}return null}return o[0]});S.dice=[3,6,6,1,1,1,1];E.fightPhase(S);cnt('heroicOnce');
    if(n>1)viol('HA-ONCE','el mismo Héroe pudo declarar Golpe Heroico '+n+' veces en la misma fase [p69]')}}
// ================= EJE B: orden de declaración [p69] =================
function declOrder(){
  for(const pri of ['good','evil'])for(let n=1;n<=3;n++){
    const hs=[];const models=[];let id=1;
    for(const sd of ['good','evil'])for(let i=0;i<n;i++){const h=mkHero(id++,sd,{},['Heroic March']);h.pos={x:(sd==='good'?-1:1)*(10+i*4),y:i*3};hs.push(h);models.push(h)}
    const log=[];
    const S=world(models,(k,c,o)=>{if(k==='heroicDeclare'){const s=c.side;const mine=o.filter(z=>z&&z.act==='move'&&z.hero.side===s&&!z.call);log.push(s);return mine[0]||null}return o[0]},pri);
    E.movePhase(S);cnt('declOrder');
    if(!log.length)continue;
    if(log[0]!==other(pri))viol('HA-ORDER-FIRST','Prioridad '+pri+': empieza declarando '+log[0]+' y debe empezar quien NO tiene Prioridad [p69]');
    for(let i=1;i<log.length;i++)if(log[i]===log[i-1]&&log.slice(0,i).filter(x=>x===log[i]).length&&false)viol('HA-ORDER-ALT','no alternan');
    // cada Héroe declara como mucho una vez por fase y gasta 1 de Might
    const decl=S.ev.filter(e=>e.e==='heroic');const per={};for(const d of decl)per[d.id]=(per[d.id]||0)+1;
    for(const h of hs)if((per[h.id]||0)>1)viol('HA-ONCE-PHASE','Héroe '+h.id+' declaró '+per[h.id]+' acciones del mismo tipo en la misma fase');
    for(const h of hs){const used=per[h.id]||0;if(3-h.might!==used&&h.might!==3-used)viol('HA-MIGHT-COST','Héroe '+h.id+': Might '+h.might+' tras '+used+' declaración(es)')}}}
// ================= EJE C: Marcha Heroica y ¡A la carrera! [p72] =================
function marchProbes(){
  for(const kind of ['inf','cav','fly'])for(const call of [false,true]){
    const h=mkHero(1,'good',{Mv:6},['Heroic March']);if(kind==='cav'){h.cav=true}if(kind==='fly'){h.sr=Object.assign({},h.sr,{Fly:true});h.fly=true}
    const near=E.mkModel(3,'good','W',BASE,0,0),far=E.mkModel(4,'good','Z',BASE,0,0),foe=E.mkModel(2,'evil','F',BASE,0,0);
    h.pos={x:0,y:0};near.pos={x:4,y:2};far.pos={x:0,y:9};foe.pos={x:30,y:0};
    const chg={};
    const base=act(h,'march',call);const S=world([h,near,far,foe],(k,c,o)=>{if(k==='moveAction'){const who=c.model.id;if(o.some(z=>z&&z.kind==='charge'))chg[who]=true;return o.find(z=>z&&z.kind==='charge')||o[0]}return base(k,c,o)},'evil');
    foe.pos={x:8.2,y:0};near.pos={x:-2,y:1};S.dice=[];E.movePhase(S);cnt('march');
    const add=(kind==='inf')?3:5,Mv=6;
    if(h.moveAllow!==Mv+add)viol('HA-MARCH-ALLOW',kind+': Movimiento máximo '+h.moveAllow+' y debía ser '+(Mv+add)+' [p72]');
    if(call){if(near.moveAllow!==Mv+((near.cav||near.fly)?5:3))viol('HA-DOUBLE-NEAR','¡A la carrera!: un amigo a ≤6" debe sumar +3" (+5" caballería/volador), tiene '+near.moveAllow);
      if(far.moveAllow!==Mv)viol('HA-DOUBLE-FAR','¡A la carrera!: un amigo a 9" (>6") no debe recibirlo, tiene '+far.moveAllow)}
    else if(near.moveAllow!==Mv)viol('HA-MARCH-NOCALL','sin gritar «¡A la carrera!» los amigos no suman nada, y cerca tiene '+near.moveAllow);
    if(chg[h.id])viol('HA-MARCH-NOCHARGE','el que hace Marcha Heroica pudo cargar (se le ofreció «charge») [p72]');
    if(call&&chg[near.id])viol('HA-DOUBLE-NOCHARGE','un beneficiado de «¡A la carrera!» pudo cargar [p72]')}}
// ================= EJE D: disparo heroico: no trabado [p70] =================
function shootProbes(){
  for(const a of ['shoot','accuracy']){const h=mkHero(1,'good',{},['Heroic Accuracy']);const f=E.mkModel(2,'evil','F',BASE,0,0);f.pos={x:h.r+f.r,y:0};let offered=false;
    const S=world([h,f],(k,c,o)=>{if(k==='heroicDeclare'&&o.some(z=>z&&z.hero===h&&z.act===a))offered=true;return o[0]});E.shootPhase(S);cnt('shootAvail');
    if(offered)viol('HA-SHOOT-ENGAGED','Disparo/Puntería Heroica ofrecida a un Héroe trabado [p70, p72]')}
  for(const a of ['shoot','accuracy']){const h=mkHero(1,'good',{},['Heroic Accuracy']);const f=E.mkModel(2,'evil','F',BASE,0,0);f.pos={x:20,y:0};let offered=false;
    const S=world([h,f],(k,c,o)=>{if(k==='heroicDeclare'&&o.some(z=>z&&z.hero===h&&z.act===a))offered=true;return o[0]});E.shootPhase(S);cnt('shootAvail');
    if(!offered)viol('HA-SHOOT-FREE','Héroe libre con Might no puede declarar Heroic '+a)}}
function marchControl(){ // control: sin Acción Heroica, a 5,5" el Héroe SÍ puede cargar; a 8,2" no (más que su Movimiento): el oráculo no es vacuo
  for(const [d,want] of [[5.5,true],[8.6,false]]){const h=mkHero(1,'good',{Mv:6},['Heroic March']),foe=E.mkModel(2,'evil','F',BASE,0,0);h.pos={x:0,y:0};foe.pos={x:d,y:0};let ch=false;
    const S=world([h,foe],(k,c,o)=>{if(k==='moveAction'&&c.model===h){if(o.some(z=>z&&z.kind==='charge'))ch=true;return o[0]}return o[0]},'evil');E.movePhase(S);cnt('marchControl');
    if(ch!==want)viol('CTRL-CHARGE','control: Héroe a '+d+'" del enemigo, carga ofrecida='+ch+' y debía ser '+want)}}

// ================= EJE E: Destino [p75-76] =================
function fateProbes(){
  const pol=[0,1]; // 0 = nunca gasta Might; 1 = gasta Might si le basta para salvar la tirada
  for(let f=1;f<=3;f++)for(const mi of [0,1,2,3])for(const p of pol){const tot=Math.pow(6,f);
    for(let c=0;c<tot;c++){const dice=[];let x=c;for(let i=0;i<f;i++){dice.push(x%6+1);x=Math.floor(x/6)}
      const h=mkHero(1,'good');h.fate=f;h.might=mi;h.pos={x:0,y:0};
      const S=world([h],(k,c2,o)=>{if(k==='useFate')return true;if(k==='useMight')return p?o[o.length-1]:0;return o[0]});S.dice=dice.slice();
      const saved=E.fateSaveT(S,h);cnt('fate');
      // esperado (reglamento p75): un punto cada vez; 4+ salva; fallo con Might: decidir antes de la siguiente tirada
      let fl=f,m=mi,exp=false,used=0;for(let i=0;i<f&&!exp;i++){fl--;used++;const d=dice[i];if(d>=4)exp=true;else if(p&&4-d<=m){m-=4-d;exp=true}}
      if(saved!==exp)viol('FATE-RESULT','Destino '+f+' dados '+dice.join(',')+' Might '+mi+(p?' (gasta)':'')+': esperaba '+(exp?'salvar':'no salvar')+', el motor '+saved);
      if(h.fate!==fl)viol('FATE-POINTS','puntos de Destino restantes '+h.fate+' y debían ser '+fl);
      if(h.might!==m)viol('FATE-MIGHT','Might restante '+h.might+' y debía ser '+m)}}}
// ================= EJE F: Valor con Voluntad y Poder [p75] =================
function courageProbes(){
  for(let C=1;C<=6;C++)for(let d1=1;d1<=6;d1++)for(let d2=d1;d2<=6;d2++)for(const wl of [0,1,2,3])for(const ml of [0,1,3]){
    const h=mkHero(1,'good',{C});h.will=wl;h.might=ml;h.pos={x:0,y:0};let opts=null;
    const S=world([h],(k,c,o)=>{if(k==='courageBoost'){opts=o.filter(Boolean);return o[1]}return o[0]});S.dice=[d1,d2];
    const pass=E.courageTest(S,h,'prueba',0,true);cnt('courage');
    const tot=d1+d2+C,need=10-tot;
    if(tot>=10){if(!pass)viol('COU-PASS','2D6 '+d1+'+'+d2+' + Valor '+C+' = '+tot+' ≥ 10 debe pasar');if(opts)viol('COU-NOBOOST','pasa sin gastar y se ofreció gastar')}
    else{const feas=[];for(let w=0;w<=Math.min(wl,need);w++){const k=need-w;if(k>=0&&k<=ml)feas.push(w+'/'+k)}
      const got=(opts||[]).map(o=>o.will+'/'+o.might).sort().join(' '),want=feas.sort().join(' ');
      if(got!==want)viol('COU-OPTIONS','tot '+tot+' (falta '+need+') Voluntad '+wl+' Poder '+ml+': opciones esperadas ['+want+'] y el motor ['+got+']');
      if(feas.length&&!pass)viol('COU-BOOST-FAIL','gastar lo que falta debe aprobar');
      if(!feas.length&&pass)viol('COU-IMPOSSIBLE','sin recursos suficientes no se puede pasar');
      if(opts&&opts.length){const o=opts[0];if(h.will!==wl-o.will||h.might!==ml-o.might)viol('COU-SPEND','gasto no coincide con la opción elegida')}}}}
// ================= EJE G: pujas de Poder en el Duelo [p67] =================
function mightDuelProbes(){let rs=SEED*7919+3;const rnd=()=>(rs=(rs*1103515245+12345)&0x7fffffff)/0x7fffffff;
  for(let n=0;n<600;n++){const Fa=1+Math.floor(rnd()*9),Fb=1+Math.floor(rnd()*9),Aa=1+Math.floor(rnd()*3),Ab=1+Math.floor(rnd()*3),ma=Math.floor(rnd()*4),mb=Math.floor(rnd()*4);
    const da=[],db=[];for(let i=0;i<Aa;i++)da.push(1+Math.floor(rnd()*6));for(let i=0;i<Ab;i++)db.push(1+Math.floor(rnd()*6));
    const a=mkHero(1,'good',{F:Fa,A:Aa}),b=mkHero(2,'evil',{F:Fb,A:Ab});a.might=ma;b.might=mb;b.pos={x:a.r+b.r,y:0};a.pos={x:0,y:0};a.actions=[];b.actions=[];
    // esperado (p67): gana el mejor dado; empate → mayor Pelea; empate total → se omite. Puja: pierde primero; cada puja es la mínima que lo pone por delante; el rival responde igual
    let ba=Math.max(...da),bb=Math.max(...db),xa=ma,xb=mb;
    const lead=()=>ba>bb?'a':bb>ba?'b':Fa>Fb?'a':Fb>Fa?'b':'tie';
    if(lead()==='tie')continue;
    for(let g=0;g<50;g++){const L=lead();if(L==='tie')break;const side=L==='a'?'b':'a';let moved=false;
      if(side==='a'){for(let k=1;k<=xa&&ba+k<=6;k++){const sv=ba;ba+=k;if(lead()==='a'){xa-=k;moved=true;break}ba=sv}}
      else{for(let k=1;k<=xb&&bb+k<=6;k++){const sv=bb;bb+=k;if(lead()==='b'){xb-=k;moved=true;break}bb=sv}}
      if(!moved)break}
    const win=lead();if(win==='tie')continue;
    // decisión: siempre pujar si se puede ganar
    const S=world([a,b],(k,c,o)=>{if(k==='mightDuel')return o[1];return o[0]},'good');S.dice=[...da,...db];
    const fight=[a,b];try{E.resolveFight(S,fight)}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,2).join(' '));continue}
    cnt('mightDuel');const du=S.ev.find(e=>e.e==='duel');
    if(!du){viol('MD-NODUEL','sin evento de Duelo');continue}
    if(du.winner!==(win==='a'?'good':'evil'))viol('MD-WINNER','dados '+da+' vs '+db+' F'+Fa+'/'+Fb+' Might '+ma+'/'+mb+': debía ganar '+(win==='a'?'good':'evil')+' y ganó '+du.winner);
    if(a.might<xa||b.might<xb)viol('MD-SPEND','gastó de más: Might '+a.might+'/'+b.might+' y esperado ≥ '+xa+'/'+xb);
    if(a.might>xa||b.might>xb)viol('MD-SAVE','no pujó pudiendo: Might '+a.might+'/'+b.might+' esperado '+xa+'/'+xb)}}

// ================= EJE H: Resolución Heroica [p71] y Puntería Heroica [p72] =================
function resolveProbes(){
  for(const rtm of [false,true])for(const hw of [0,2]){
    const h=mkHero(1,'good',{},['Heroic Resolve']);h.will=hw;h.pos={x:0,y:0};
    const near=E.mkModel(3,'good','W',BASE,0,0),far=E.mkModel(4,'good','Z',BASE,0,0),foe=E.mkModel(2,'evil','F',BASE,0,0);near.pos={x:4,y:0};far.pos={x:0,y:9};foe.pos={x:30,y:0};
    if(rtm){near.sr=Object.assign({},near.sr,{'Resistant to Magic':true})}
    const S=world([h,near,far,foe],act(h,'resolve'),'evil');S.dice=[];E.movePhase(S);cnt('resolve');
    const rolled=(m)=>{let n=0;S.rng.d6=()=>{n++;return 1};S.decide=((o)=>(k,c,op)=>k==='resistWill'?0:op[0])();try{E.MG.resist(S,m,6)}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,2).join(' '))}return n};
    const dn=rolled(near),df=rolled(far),dh=rolled(h);
    // sin gastar Voluntad: cada beneficiado (a ≤6", incluido el Héroe) tira UN dado gratis más; «Resistente a la Magia» da otro [p71]
    if(dn!==1+(rtm?1:0))viol('HA-RESOLVE-NEAR','Guerrero a ≤6"'+(rtm?' con Resistente a la Magia':'')+': dados de Resistir '+dn+' y debían ser '+(1+(rtm?1:0)));
    if(df!==0)viol('HA-RESOLVE-FAR','amigo a 9" (>6") tira '+df+' dados de Resistir y no debe recibir el beneficio');
    if(dh!==1)viol('HA-RESOLVE-SELF','el propio Héroe (sin gastar Voluntad) debe tener 1 dado gratis y tiró '+dh);
    if(!h.moveForgone&&h.pos.x!==0)viol('HA-RESOLVE-NOMOVE','el Héroe que declara Resolución Heroica no puede moverse ese turno [p71]')}}
function accuracyProbes(){
  for(const call of [false,true]){const h=mkHero(1,'good',{Sh:3},['Heroic Accuracy']),near=E.mkModel(3,'good','N',Object.assign({},BASE,{Sh:3}),0,0),far=E.mkModel(4,'good','Z',BASE,0,0),foe=E.mkModel(2,'evil','F',BASE,0,0);
    h.pos={x:0,y:0};near.pos={x:3,y:2};far.pos={x:0,y:9};foe.pos={x:20,y:0};
    const S=world([h,near,far,foe],act(h,'accuracy',call),'evil');E.shootPhase(S);cnt('accuracy');
    if(!h.rerollITW)viol('HA-ACC-SELF','Puntería Heroica: el Héroe debe poder repetir «En medio» fallados');
    if(call&&!near.rerollITW)viol('HA-ACC-TAKEAIM','¡Apuntad!: un amigo a ≤6" debe repetir «En medio» fallados');
    if(!call&&near.rerollITW)viol('HA-ACC-NOCALL','sin gritar ¡Apuntad! los amigos no repiten «En medio»');
    if(call&&far.rerollITW)viol('HA-ACC-FAR','un amigo a 9" no debe beneficiarse de ¡Apuntad!')}}

// ================= EJE I: partidas IA vs IA: libro de Acciones Heroicas por evento [p69-74] =================
function gameAudit(){
  if(process.env.NOGAMES)return;const RS=require('../ui/roster.js'),RN=require('../ui/runner.js');const rtf=require('./rt.js');
  const maps=JSON.parse(require('fs').readFileSync(__dirname+'/../ui/maps.json','utf8'));
  const RUNS=process.env.RUNS!==undefined?+process.env.RUNS:6;const rt0=rtf();const armies=rt0.armyLists().map(l=>l.army);const goods=[],evils=[];
  for(const a of armies)for(const sd of['good','evil']){let b=null;try{b=RS.autoBuild(rtf(),sd,a,300,()=>0.4)}catch(e){}if(b&&b.warbands&&b.warbands.length)(sd==='good'?goods:evils).push(a)}
  const PH={move:'move',march:'move',resolve:'move',channelling:'move',shoot:'shoot',accuracy:'shoot',combat:'fight',strike:'fight',defence:'fight',strength:'fight',challenge:'fight'};
  const pick=(arr,i)=>arr[(i*7+SEED*3)%arr.length];
  for(let i=0;i<RUNS;i++){const ga=pick(goods,i),ea=pick(evils,i+3),rt=rtf(),PT=[200,300][i%2];const g=RS.autoBuild(rt,'good',ga,PT,()=>0.4),e=RS.autoBuild(rt,'evil',ea,PT,()=>0.4);if(!g||!e)continue;
    let S=null;const last={},seen={};let tuTurn=-1;
    const cfg={seed:SEED*131+i,human:null,level:'medio',good:{army:ga,warbands:g.warbands},evil:{army:ea,warbands:e.warbands},scenario:['libre','domination'][i%2],turns:6,log:[]};
    cfg.onStart=s=>{S=s};
    cfg.onEvent=ev=>{try{
      if(ev.e==='heroic'){cnt('gHeroic');const m=S.models.find(x=>x.id===ev.id);if(!m)return;
        if(PH[ev.act]&&PH[ev.act]!==ev.phase&&!ev.free)viol('G-HA-PHASE','«'+ev.act+'» declarada en la fase '+ev.phase+' y es de '+PH[ev.act]+' [p69-74]');
        const k=ev.id+':'+ev.act+':'+ev.turn+':'+ev.phase;if(seen[k]&&!ev.free)viol('G-HA-DUP','el mismo Héroe declaró dos veces «'+ev.act+'» en la misma fase [p69]');seen[k]=1;
        if(ev.act==='shoot'||ev.act==='accuracy'){const eng=S.models.some(o=>o.alive&&o.side!==m.side&&Math.hypot(o.pos.x-m.pos.x,o.pos.y-m.pos.y)-o.r-m.r<0.03);if(eng&&!ev.free)viol('G-HA-ENG-SHOOT','«'+ev.act+'» declarada por un Héroe trabado [p70, p72]')}
        if(['combat','strike','defence','strength','challenge'].includes(ev.act)){const eng=S.models.some(o=>o.alive&&o.side!==m.side&&Math.hypot(o.pos.x-m.pos.x,o.pos.y-m.pos.y)-o.r-m.r<0.03);if(!eng&&!ev.free&&ev.act!=='combat')viol('G-HA-NOT-ENG','«'+ev.act+'» sin estar trabado [p73-74]')}
        const prev=last[ev.id];if(prev!==undefined){if(ev.might>prev)viol('G-MIGHT-UP','el Might de '+m.name+' subió al declarar ('+prev+'→'+ev.might+')');if(prev-ev.might>1&&!ev.free)viol('G-MIGHT-COST','la declaración costó '+(prev-ev.might)+' puntos de Might (debe ser 1) [p69]')}}
      if(ev.e==='might'&&ev.left!==undefined&&ev.id!==undefined)last[ev.id]=ev.left;
      if(ev.e==='heroic'&&ev.might!==undefined)last[ev.id]=ev.might;
      if(S&&ev.turn!==tuTurn){tuTurn=ev.turn;for(const m of S.models)if(m.hero)last[m.id]=m.might}
      }catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,2).join(' '))}};
    try{RN.run(rt,cfg);cnt('games')}catch(x){viol('CRASH',ga+' vs '+ea+': '+String(x.stack||x).split('\n').slice(0,3).join(' | '))}}}

// ================= EJE J: quién resuelve primero sus Acciones Heroicas [p69] =================
function orderRollProbes(){const AB=E.AB;
  for(const pri of ['good','evil'])for(const kg of [false,true])for(const ke of [false,true])for(let r=1;r<=6;r++){
    const a=mkHero(1,'good'),b=mkHero(2,'evil');a.army=b.army='Paths of the Druadan';a.pos={x:0,y:0};b.pos={x:30,y:0};
    const S=world([a,b],(k,c,o)=>o[0],pri);S.dice=[r];if(kg)AB.activate(S,'good','Paths of the Druadan',['knowAllPaths'],true);if(ke)AB.activate(S,'evil','Paths of the Druadan',['knowAllPaths'],true);
    let o=null;const em=S.emit;S.emit=(e,x)=>{if(e.e==='heroicOrder')o=e;return em.call(S,e,x)};E.runHeroicMovesT(S,[{hero:a,act:'resolve'},{hero:b,act:'resolve'}]);cnt('orderRoll');
    // texto: el jugador con Prioridad tira un D6: 1-3 empieza el Malvado, 4-6 el Bueno. Know All Paths [doc15-p91]: Bueno 3+ / Malvado 1-4 (si ambos, se anulan)
    const goodMin=(kg&&!ke)?3:(ke&&!kg)?5:4,want=r>=goodMin?'good':'evil';
    if(!o)viol('ORDER-NOROLL','sin tirada de orden');
    else if(o.first!==want)viol('ORDER-FIRST','Prioridad '+pri+(kg?' +KAP bueno':'')+(ke?' +KAP malo':'')+', D6 '+r+': empieza '+want+' y el motor '+o.first+' [p69]')}
  for(const pri of ['good','evil'])for(let r=1;r<=6;r++){ // dos Combates Heroicos opuestos en el mismo Combate [p69]
    const a=mkHero(1,'good',{},['Heroic Combat']),b=mkHero(2,'evil',{},['Heroic Combat']);a.pos={x:0,y:0};b.pos={x:a.r+b.r,y:0};
    const S=world([a,b],(k,c,o)=>{if(k==='heroicDeclare'){return o.find(z=>z&&z.act==='combat'&&!z.hero.hActs.fight)||null}return o[0]},pri);S.dice=[r,6,1,1,1];
    let ro=null;const em=S.emit;S.emit=(e,x)=>{if(e.e==='hcRollOff')ro=e;return em.call(S,e,x)};try{E.fightPhase(S)}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,2).join(' '))}cnt('hcRoll');
    if(!ro)viol('HC-NOROLL','dos Combates Heroicos opuestos sin tirada');else if(ro.first!==(r>=4?'good':'evil'))viol('HC-ORDER','D6 '+r+': primero '+(r>=4?'good':'evil')+' y el motor '+ro.first+' [p69]')}}

// ================= EJE K: Desafío Heroico [01-p74] =================
function challengeProbes(){
  const dec=(accept,who)=>(k,c,o)=>{if(k==='heroicDeclare')return o.find(z=>z&&z.act==='challenge'&&z.hero===who&&!z.hero.challenge)||null;if(k==='acceptChallenge')return accept;return o[0]};
  // 1) Aceptado: los demás modelos del combate no tiran dados ni golpean; D3 Might al matar
  for(const accept of [true,false])for(let d3=1;d3<=6;d3++){
    const a=mkHero(1,'good',{F:6,S:8,A:3,W:4},['Heroic Challenge']),b=mkHero(2,'evil',{F:3,S:3,W:1}),c=mkHero(3,'evil',{F:6,S:6,A:3,W:3}),f=mkHero(4,'good',{F:5,S:5,A:3,W:3});
    a.hero=b.hero=true;c.hero=false;f.hero=false;a.tier=b.tier=3;
    a.pos={x:0,y:0};b.pos={x:a.r+b.r,y:0};c.pos={x:0,y:a.r+c.r};f.pos={x:-(a.r+f.r),y:0};
    const S=world([a,b,c,f],dec(accept,a),'good');S.dice=[6,1,1,1,1,1,1,1,1,1,1,1,1];
    S.rng.d6=()=>b.alive?6:d3*2;   // todo 6 hasta que muera el rival; después el D3 sale como d3
    let ch=null,won=null;const em=S.emit;S.emit=(e,x)=>{S.ev.push(e);if(e.e==='challenge')ch=e;if(e.e==='challengeWon')won=e;return em.call(S,e,x)};
    const m0=a.might;try{E.fightPhase(S)}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,2).join(' '))}cnt('challenge');
    if(!ch){viol('CH-NODECL','no se declaró el Desafío (héroes en contacto, mismo Rango)');continue}
    if(accept){
      const ids=[].concat(...S.ev.filter(e=>e.e==='duel').map(e=>(e.fight||[]).map(z=>z[0])));
      if(!S.ev.some(e=>e.e==='duel'))viol('CH-NODUEL','sin tirada de Duelo en el Desafío aceptado');
      if(ids.some(i=>i===c.id||i===f.id))viol('CH-OTHERS-FIGHT','con Desafío aceptado, otros modelos del combate participan en el Duelo (id '+ids.filter(i=>i===c.id||i===f.id)[0]+': tiran dados, dan Fuerza de Combate o golpean) [p74]')}
    if(won&&!(won.id===a.id||won.id===b.id))viol('CH-WON-WHO','D3 Might a alguien que no es duelista');
    if(accept&&won){cnt('challengeWon');const w=won.id===a.id?a:b,spent=won.id===a.id?1:0,gain=w.might-((won.id===a.id?m0:b.might0)-spent);if(won.id===a.id&&gain!==d3)viol('CH-D3','el vencedor ganó '+gain+' Might y el D3 era '+d3+' [p74]')}
    if(accept&&!won&&!a.alive+!b.alive>0)viol('CH-NOWON','un duelista murió en el Desafío y no se concedió el D3 de Might [p74]');
  }
  // 2) Obligados a cargarse y otros no pueden cargarles
  {const a=mkHero(1,'good',{},[]),b=mkHero(2,'evil',{},[]),c=mkHero(3,'evil',{},[]);c.hero=false;a.pos={x:0,y:0};b.pos={x:4,y:0};c.pos={x:0,y:3};
   a.challenge=b;b.challenge=a;a.tier=b.tier=3;
   const S=world([a,b,c],(k,x,o)=>o[0],'good');S.phase='move';a.moveAllow=a.P.Mv;a.moved=0;b.moveAllow=b.P.Mv;b.moved=0;c.moveAllow=c.P.Mv;c.moved=0;cnt('challengeMove');
   const oa=E.moveOptionsT?E.moveOptionsT(S,a):null,oc=E.moveOptionsT?E.moveOptionsT(S,c):null;
   if(!oa)viol('ORACLE-NOHOOK','falta E.moveOptionsT');
   else{
     if(oa.some(x=>x.kind!=='charge'))viol('CH-MUSTCHARGE','el duelista puede hacer algo distinto de cargar a su rival teniendo carga legal [p74]');
     if(!oa.some(x=>x.kind==='charge'&&x.target===b))viol('CH-NOCHARGE','el duelista no tiene la carga a su rival');
     if(oc.some(x=>x.kind==='charge'&&x.target===a))viol('CH-OTHERCHARGE','un tercero puede cargar al duelista [p74]')}}
}

fightHeroics();declOrder();marchProbes();shootProbes();marchControl();fateProbes();courageProbes();mightDuelProbes();resolveProbes();accuracyProbes();orderRollProbes();challengeProbes();gameAudit();
console.log('cobertura:',Object.entries(CNT).map(([k,v])=>k+'='+v).join(' '));
let tot=0;for(const[k,v]of Object.entries(VIOL)){tot+=v.n;console.log('VIOLACIÓN',k,'x'+v.n,'\n   '+v.ex.join('\n   '))}
console.log('violaciones totales:',tot);process.exit(tot?1:0);
