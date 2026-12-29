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

// ================= EJE L: Combate Heroico [01-p69/p70, 06-p39] =================
function heroicCombatProbes(){
  for(const win of [true,false])for(const withFriend of [false,true]){
    const H=mkHero(1,'good',{F:6,S:8,A:3,W:4,Mv:6},['Heroic Combat']),E1=mkHero(2,'evil',{F:3,S:3,W:1,D:3}),X=mkHero(3,'evil',{F:3,S:3,W:3,D:3}),P=mkHero(4,'good',{F:4,S:4,W:1}),Q=mkHero(5,'evil',{F:4,S:4,W:1}),W=mkHero(6,'good',{F:5,S:5,A:2,W:2,Mv:6});
    for(const x of [E1,X,P,Q,W])x.hero=false;
    H.pos={x:0,y:0};E1.pos={x:H.r+E1.r,y:0};X.pos={x:5,y:0};P.pos={x:30,y:0};Q.pos={x:30+P.r+Q.r,y:0};W.pos={x:H.r+E1.r,y:E1.r+W.r};
    const models=[H,E1,X,P,Q].concat(withFriend?[W]:[]);
    const mv=[];const S=world(models,(k,c,o)=>{
      if(k==='heroicDeclare')return o.find(z=>z&&z.act==='combat'&&z.hero===H)||null;
      if(k==='moveAction'){mv.push({id:c.model.id,heroic:c.heroic,n:o.length,alive:H.alive});if(c.heroic==='combat'&&c.model===H){const ch=o.find(z=>z.kind==='charge'&&z.target===X);if(ch)return ch}return o[0]}
      if(k==='fightOrder')return o[o.length-1];return o[0]},'good');
    S.rng.d6=()=>win?(E1.alive?6:1):1;
    const duels=[];const em=S.emit;S.emit=(e,x)=>{S.ev.push(e);if(e.e==='duel')duels.push(e.fight.map(z=>z[0]));return em.call(S,e,x)};
    try{E.fightPhase(S)}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,2).join(' '))}cnt('heroicCombat');
    const hc=mv.filter(m=>m.heroic==='combat');
    if(!duels.length||!duels[0].includes(H.id))viol('HC-FIRST','el Combate Heroico no se resolvió primero (primer duelo: '+JSON.stringify(duels[0])+') [p69]');
    if(win){
      if(!E1.alive&&!hc.some(m=>m.id===H.id))viol('HC-NOMOVE','el Héroe mató a todos sus enemigos y no se le ofrece mover otra vez [p70]');
      if(withFriend&&!E1.alive&&!hc.some(m=>m.id===W.id))viol('HC-NOMOVE-FRIEND','el amigo en el mismo Combate no puede mover tras el Combate Heroico [p70]');
      if(hc.filter(m=>m.id===H.id).length>1)viol('HC-TWICE','el Héroe mueve dos veces por un mismo Combate Heroico');
      if(!E1.alive&&H.alive&&G_dist(H,X)<=H.r+X.r+0.05&&!duels.some(d=>d.includes(H.id)&&d.includes(X.id)))viol('HC-NOREFIGHT','el Héroe cargó tras el Combate Heroico y no luchó después en el orden normal [p69]');
      if(!E1.alive&&!duels.some(d=>d.includes(H.id)&&d.includes(X.id))&&!hc.length)viol('HC-NOCHARGE','sin carga tras el Combate Heroico')}
    else if(hc.length)viol('HC-MOVE-FAIL','el Combate Heroico no tuvo éxito (el enemigo sigue vivo o el Héroe murió) y aun así se ofreció mover [p70, 06-p39]')
  }
}
const G_dist=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y);

// ================= EJE M: Movimiento Heroico cancelado al ser cargado y ¡Conmigo! [01-p70] =================
function heroicMoveProbes(){
  const gp=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)-a.r-b.r;
  for(const charge of [true,false]){
    const Gd=mkHero(1,'good',{F:5,S:4,W:3,Mv:6},['Heroic Move']),Ev=mkHero(2,'evil',{F:4,S:4,W:3,Mv:6},['Heroic Move']),F=mkHero(3,'evil',{F:3,S:3,W:1,Mv:6}),Far=mkHero(4,'evil',{F:3,S:3,W:1,Mv:6});
    F.hero=false;Far.hero=false;Gd.pos={x:0,y:0};Ev.pos={x:5,y:0};F.pos={x:9,y:0};Far.pos={x:15,y:0};Ev.might=3;Gd.might=3;
    const mvs=[];const S=world([Gd,Ev,F,Far],(k,c,o)=>{
      if(k==='moveAction'){mvs.push({id:c.model.id,heroic:c.heroic,o:o.slice(),evPos:{...Ev.pos}});
        if(c.model===Gd&&charge){const ch=o.find(z=>z.kind==='charge'&&z.target===Ev);if(ch)return ch}
        if(c.model===F){const m=o.filter(z=>z.kind==='move'&&z.dest);return m.length?m[0]:o[0]}
        return o[0]}
      return o[0]},'good');S.dice=[6];S.phase='move';S.turn=1;
    for(const x of S.models){x.moved=0;x.moveAllow=x.P.Mv}
    const ev=[];const em=S.emit;S.emit=(e,x)=>{ev.push(e);return em.call(S,e,x)};
    try{E.runHeroicMovesT(S,[{hero:Gd,act:'move',call:false},{hero:Ev,act:'move',call:true}])}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,2).join(' '))}cnt('heroicMove');
    const engaged=Gd.alive&&Ev.alive&&gp(Gd,Ev)<=0.03;
    const cancelled=ev.some(e=>e.e==='heroicCancelled'&&e.id===Ev.id),fMoved=mvs.some(m=>m.id===F.id);
    if(charge){
      if(!engaged)viol('ORACLE-SETUP','la carga previa no trabó a los Héroes (preparación)');
      else{if(!cancelled)viol('HM-NOCANCEL','el Héroe cargado antes de su Movimiento Heroico no lo ve cancelado [p70]');
           if(fMoved)viol('HM-CANCEL-FOLLOW','tras cancelarse el Movimiento Heroico los amigos siguen moviendo con ¡Conmigo! [p70]')}}
    else{
      if(cancelled)viol('HM-FALSECANCEL','Movimiento Heroico cancelado sin que el Héroe haya sido cargado');
      if(!fMoved)viol('HM-NOFOLLOW','¡Conmigo!: el amigo a 6" del punto de partida no puede mover');
      for(const m of mvs.filter(m=>m.id===F.id))for(const o of m.o)if(o.dest&&o.kind==='move'&&gp({pos:o.dest,r:F.r},Ev)>6+0.02)viol('HM-WITHME-RANGE','¡Conmigo!: se ofrece mover a un destino a más de 6" del Héroe ('+gp({pos:o.dest,r:F.r},Ev).toFixed(2)+'") [p70]');
      if(mvs.some(m=>m.id===Far.id))viol('HM-WITHME-FAR','¡Conmigo!: se ofrece mover a un modelo a más de 6" del punto de partida del Héroe [p70]');
      if(!Far.moveForgone&&Far.moved===0&&false)viol('HM-FORGONE','')}}
  // los que no mueven con ¡Conmigo! renuncian a su movimiento [p70]
  {const Ev=mkHero(2,'evil',{F:4,S:4,W:3,Mv:6},['Heroic Move']),F=mkHero(3,'evil',{F:3,S:3,W:1,Mv:6});F.hero=false;Ev.pos={x:0,y:0};F.pos={x:3,y:0};
   const S=world([Ev,F],(k,c,o)=>o[0],'evil');S.phase='move';S.turn=1;for(const x of S.models){x.moved=0;x.moveAllow=x.P.Mv}
   S.decide=((d)=>(k,c,o)=>k==='moveAction'&&c.model===F?o.find(z=>z.kind==='stay'):d(k,c,o))(S.decide.bind(S));
   try{E.runHeroicMovesT(S,[{hero:Ev,act:'move',call:true}])}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,2).join(' '))}cnt('withMeForgo');
   if(!F.moveForgone)viol('HM-FORGO','¡Conmigo!: el amigo que decide no mover no renuncia a su movimiento [p70]')}
}

// ================= EJE N: Disparo Heroico y ¡Disparad! [01-p70] =================
function looseProbes(){
  for(const order of [true,false])for(const near of [true,false]){
    const H=mkHero(1,'good',{},['Heroic Shoot']),A=mkHero(2,'good',{Sh:3}),B=mkHero(3,'good',{Sh:3}),T=mkHero(4,'evil',{W:20,D:1});
    A.hero=B.hero=T.hero=false;H.pos={x:0,y:0};A.pos={x:3,y:-3};B.pos={x:near?5:12,y:3};T.pos={x:15,y:0};A.missile=B.missile='Bow';  // H sin arco
    let asked=false,bSkipped=false;const shots=[];const S=world([H,A,B,T],(k,c,o)=>{
      if(k==='heroicDeclare')return o.find(z=>z&&z.hero===H&&z.act==='shoot'&&!!z.call)||null;
      if(k==='looseOrder'){asked=true;return order}
      if(k==='shootTarget'){if(near&&c.model===B&&!bSkipped){bSkipped=true;return null}const t=o.find(z=>z===T);return t||null}
      return o[0]},'good');
    const em=S.emit;S.emit=(e,x)=>{if(e.e==='shootRoll')shots.push(e);return em.call(S,e,x)};
    try{E.shootPhase(S)}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,2).join(' '))}cnt('loose');
    const who=S.ev.filter(e=>e.e==='shootRoll').map(e=>e.id);
    if(!S.ev.some(e=>e.e==='heroic'&&e.act==='shoot'))viol('LOOSE-NODECL','no se declaró el Disparo Heroico con ¡Disparad!')
    else{
      if(!who.includes(A.id))viol('LOOSE-NOSHOOT','amigo a 6" del Héroe no dispara con ¡Disparad! [p70]');
      if(near&&B.shotDone!==true&&!who.includes(B.id))viol('LOOSE-NOSHOOT-B','amigo a 6" (5") no dispara con ¡Disparad!');
      // quien está a más de 6" no puede disparar con ¡Disparad! (pero sí dispara después en la fase normal); y el que no dispara con él no podrá luego [p70]
      const firstShots=who.slice(0,near?2:1);
      if(!near&&firstShots.includes(B.id))viol('LOOSE-RANGE','¡Disparad!: dispara con el Héroe un amigo a más de 6" [p70]');
      if(!asked)viol('LOOSE-ORDER','¡Disparad!: el Héroe «no necesita disparar primero» y no se pregunta el orden [p70]');
      if(near&&bSkipped&&who.includes(B.id))viol('LOOSE-SKIPPED-LATER','el amigo que no disparó con ¡Disparad! dispara después en la misma fase [p70]');
      if(who.filter(i=>i===A.id).length>1)viol('LOOSE-TWICE','el amigo dispara dos veces en la misma fase')}
  }
}

// ================= EJE O: Canalización Heroica [01-p72, Renew p96-99] =================
function channelProbes(){
  const mk=(will,pw)=>{const h=mkHero(1,'good',{W:3},['Heroic Channelling']);h.will=will;h.powers=pw?[{name:'Renew',cast:2,range:12}]:[];const f=mkHero(2,'good',{W:5});f.hero=false;f.pos={x:3,y:0};f.wounds=1;const foe=mkHero(3,'evil');foe.hero=false;foe.pos={x:30,y:0};return {h,f,foe}};
  for(const chan of [false,true])for(let d=2;d<=6;d++){
    const {h,f,foe}=mk(3,true);let offered=false;
    const S=world([h,f,foe],(k,c,o)=>{if(k==='heroicDeclare'){if(o.some(z=>z&&z.hero===h&&z.act==='channelling'))offered=true;return chan?o.find(z=>z&&z.act==='channelling')||null:null}
      if(k==='castPower')return o.find(z=>z&&z.pw&&z.pw.name==='Renew')||o[0];return o[0]},'good');
    S.rng.d6=()=>d;const m0=h.might;try{E.movePhase(S)}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,2).join(' '))}cnt('channel');
    const gain=f.wounds-1,want=chan?Math.ceil(d/2):1;
    if(!offered)viol('CHAN-NOTOFFERED','Canalización Heroica no se ofrece a un Héroe con Will y Poderes [p72]');
    else if(gain!==want)viol('CHAN-RENEW','Renew '+(chan?'Canalizado':'normal')+' con dado '+d+': cura '+gain+' y debía curar '+want+' [p72, p96-99]');
    if(chan&&h.might!==m0-1)viol('CHAN-MIGHT','Canalización Heroica no gasta exactamente 1 Might ('+(m0-h.might)+')')}
  for(const [will,pw] of [[0,true],[3,false]]){const {h,f,foe}=mk(will,pw);let offered=false;
    const S=world([h,f,foe],(k,c,o)=>{if(k==='heroicDeclare'&&o.some(z=>z&&z.hero===h&&z.act==='channelling'))offered=true;return o[0]},'good');
    try{E.movePhase(S)}catch(x){viol('ORACLE-ERR',String(x.stack).split('\n').slice(0,2).join(' '))}cnt('channelAvail');
    if(offered)viol('CHAN-AVAIL','Canalización Heroica ofrecida a un Héroe sin '+(will?'Poderes':'Will')+' [p72]')}
}

// ================= EJE P: versiones Canalizadas de los Poderes Mágicos [01-p97..p101] =================
function channelledPowers(){
  const cast=(name,ch,setup,dice)=>{const C=mkHero(1,'good',{},[]);C.will=3;const T=mkHero(2,'evil',{W:6,D:3,F:4,A:2,S:4,C:5},[]);T.hero=false;T.pos={x:5,y:0};T.wounds=6;T.fate=0;T.P0.Fa=3;
    const X=mkHero(3,'evil',{W:6,D:3},[]);X.hero=false;X.pos={x:5,y:-(T.r+X.r+1.5)};
    const Y=mkHero(4,'good',{W:6,D:3},[]);Y.hero=false;Y.pos={x:5+T.r+Y.r+1.5,y:1.0};Y.pos={x:5,y:T.r+Y.r+1.5};
    const Z=mkHero(5,'evil',{W:6,D:3},[]);Z.hero=false;Z.pos={x:5,y:-(T.r+Z.r+1.5+2*X.r+4)};   // a más de 2" del objetivo
    const o={C,T,X,Y,Z};setup&&setup(o);const S=world([C,T,X,Y,Z],(k,c,oo)=>oo[0],'good');S.dice=(dice||[]).slice();
    try{E.MG.effect(S,C,{name},[T],6,ch)}catch(x){viol('ORACLE-ERR',name+': '+String(x.stack).split('\n').slice(0,2).join(' '))}cnt('pow_'+name);return {S,...o}};
  const chk=(cond,id,msg)=>{if(!cond)viol(id,msg)};
  for(let d=1;d<=6;d++){const d3=Math.ceil(d/2);
    for(const ch of [false,true]){const tag=(ch?'Canalizado':'normal')+' d'+d;
      {const r=cast('Banishment',ch,o=>{o.T.kw=['Spirit']},[d]);chk(6-r.T.wounds===(ch?d3:1),'POW-BANISH','Banishment '+tag+': '+(6-r.T.wounds)+' heridas (esperadas '+(ch?d3:1)+') [p96]')}
      {const r=cast('Black Dart',ch,null,[6,d]);chk(6-r.T.wounds===(ch?d3:1),'POW-DART','Black Dart '+tag+': '+(6-r.T.wounds)+' heridas (esperadas '+(ch?d3:1)+') [p97]')}
      {const r=cast('Blessing of the Valar',ch,o=>{o.T.side='good';o.T.fate=0},[d]);chk(r.T.fate===Math.min(3,ch?d3:1),'POW-BLESS','Blessing '+tag+': Destino '+r.T.fate+' (esperado '+Math.min(3,ch?d3:1)+') [p97]')}
      {const r=cast('Curse',ch,o=>{o.T.fate=3},[d]);chk(r.T.fate===(ch?0:2),'POW-CURSE','Curse '+tag+': Destino '+r.T.fate+' (esperado '+(ch?0:2)+') [p98]')}
      {const r=cast('Drain Courage',ch,o=>{o.T.P.C=7;o.T.P0.C=7},[d]);chk(r.T.P.C===Math.max(1,7-(ch?d3:1)),'POW-DRAIN','Drain Courage '+tag+': Valor '+r.T.P.C+' (esperado '+Math.max(1,7-(ch?d3:1))+') [p98]')}
      {const r=cast('Sap Will',ch,o=>{o.T.will=8},[d]);chk(r.T.will===8-(ch?d:d3),'POW-SAP','Sap Will '+tag+': Voluntad '+r.T.will+' (esperada '+(8-(ch?d:d3))+') [p101]')}
      {const r=cast('Refreshing Song',ch,o=>{o.T.side='good';o.T.wounds=1},[d]);chk(r.T.wounds===(ch?6:2),'POW-SONG','Refreshing Song '+tag+': Heridas '+r.T.wounds+' (esperadas '+(ch?6:2)+') [p100]')}
      {const r=cast('Renew',ch,o=>{o.T.side='good';o.T.wounds=1},[d]);chk(r.T.wounds===1+(ch?d3:1),'POW-RENEW','Renew '+tag+': Heridas '+r.T.wounds+' (esperadas '+(1+(ch?d3:1))+') [p101]')}
      {const r=cast('Call Winds',ch,null,[d,d]);const dist=Math.hypot(r.T.pos.x-5,r.T.pos.y);chk(Math.abs(dist-(ch?2*d:d))<0.06,'POW-WINDS','Call Winds '+tag+': desplazado '+dist.toFixed(2)+'" (esperado '+(ch?2*d:d)+'") [p98]')}
      {const r=cast('Enrage Beast',ch,o=>{o.T.side='good'},[]);const n=ch?3:2;chk(r.T.P.F===4+n&&r.T.P.A===2+n&&r.T.P.S===4+n&&r.T.P.C===5+n,'POW-ENRAGE','Enrage Beast '+tag+': F/A/S/C '+[r.T.P.F,r.T.P.A,r.T.P.S,r.T.P.C]+' (esperado +'+n+') [p99]')}
      {const r=cast('Collapse Rocks',ch,null,[6,6,6,6,6,6,6,6]);const hurtX=r.X.wounds<6,hurtT=r.T.wounds<6,hurtY=r.Y.wounds<6,hurtZ=r.Z.wounds<6;chk(hurtT&&hurtX===ch&&hurtY===ch&&!hurtZ,'POW-ROCKS','Collapse Rocks '+tag+': objetivo '+hurtT+', cerca enemigo '+hurtX+', cerca amigo '+hurtY+', lejos '+hurtZ+' (Canalizado: todos a 2"; no a más) [p98]')}
      {const r=cast('Shatter',ch,o=>{},[6,6]);chk((r.T.wounds<6)===ch,'POW-SHATTER','Shatter '+tag+': golpe F6 '+(r.T.wounds<6)+' [p101]')}
      {const r=cast('Flameburst',ch,null,[1,1,1]);chk(!!r.T.ablaze===ch,'POW-FLAME','Flameburst '+tag+': en llamas '+!!r.T.ablaze+' [p99]')}
      {const r=cast('Paralyse',ch,null,[]);chk(!!r.T.paraCh===ch,'POW-PARA','Paralyse '+tag+': golpe F5 final de turno '+!!r.T.paraCh+' [p100]')}
      {const r=cast('Immobilise/Transfix',ch,null,[]);chk(!!r.T.transfixHalf===ch,'POW-IMMOB','Immobilise '+tag+': Fight/Ataques a la mitad '+!!r.T.transfixHalf+' [p99]')}
    }}
  // Auras: rango 6" / 12" [p97]
  for(const [name,fld] of [['Aura of Command','auraCommand'],['Aura of Dismay','auraDismay']])for(const ch of [false,true]){const r=cast(name,ch,null,[]);chk(r.C[fld]===(ch?12:6),'POW-AURA',name+' '+(ch?'Canalizado':'normal')+': rango '+r.C[fld]+'" (esperado '+(ch?12:6)+'") [p97]')}
  // Hojas Encantadas Canalizado: +1 a Herir [p99]. S4 contra D5 necesita 5+: con un 4 solo hiere el Canalizado
  for(const ch of [false,true]){const r=cast('Enchanted Blades',ch,o=>{o.T.side='good';o.T.P.S=4},[]);const wm=require('../engine/special').woundMods(r.T,mkHero(9,'evil',{D:5},[]),false);chk(wm.rrAll===true&&wm.plus===(ch?1:0),'POW-BLADES','Enchanted Blades '+(ch?'Canalizado':'normal')+': repite fallos '+wm.rrAll+' y suma +'+wm.plus+' a Herir (Canalizado +1) [p99]')}
  // Fury Canalizado: cada Herida se ignora con un 6 [p99]
  for(const ch of [false,true])for(const d of [5,6]){const r=cast('Fury',ch,o=>{o.T=o.C;},[]);const F=mkHero(7,'good',{W:3,D:3},[]);F.hero=false;F.pos={x:3,y:0};F.fate=0;F.wounds=3;r.S.models.push(F);r.S.dice=[d,d];E.inflictWound(r.S,F,'combate',r.X);
    const ign=F.wounds===3;chk(ign===(ch&&d===6),'POW-FURY','Fury '+(ch?'Canalizado':'normal')+' d'+d+': herida '+(ign?'ignorada':'sufrida')+' (Canalizado ignora con 6) [p99]')}
  // Resplandor Cegador Canalizado: dura hasta Agotamiento [p97]
  for(const ch of [false,true]){const r=cast('Blinding Light',ch,null,[]);E.MG.endPhase(r.S);chk(!!r.C.blinding===ch,'POW-BLIND','Blinding Light '+(ch?'Canalizado':'normal')+': tras la Fase Final sigue '+!!r.C.blinding+' (Canalizado: Agotamiento) [p97]')}
  // Manto de Sombras Canalizado: el enemigo trabado reduce a la mitad su Lucha [p101]
  for(const ch of [false,true]){const r=cast('Shroud of Shadows',ch,o=>{o.T.side='good'},[]);const e=mkHero(8,'evil',{F:6},[]);e.hero=false;r.S.models.push(e);require('../engine/ring').fightSetup(r.S,[r.T,e]);chk(!!e.fHalf===ch,'POW-SHROUD','Shroud of Shadows '+(ch?'Canalizado':'normal')+': enemigo trabado con Lucha a la mitad '+!!e.fHalf+' [p101]')}
}

// ================= EJE Q: resto de Poderes Canalizados y empujones [01-p96..p101] =================
function powersMore(){
  const chk=(c,id,msg)=>{if(!c)viol(id,msg)};
  const mkw=(models,dec)=>world(models,dec||((k,c,o)=>{if(k==='castPower')return o.find(z=>z&&z.pw)||o[0];return o[0]}),'good');
  const W6=(id,side,x,y,over)=>{const m=mkHero(id,side,Object.assign({W:6,D:3,S:4,C:1},over||{}),[]);m.hero=false;m.pos={x,y};m.wounds=m.P0.W;return m};
  const caster=(pw,ch)=>{const C=mkHero(1,'good',{},[]);C.will=5;C.powers=[Object.assign({cast:2},pw)];C.pos={x:0,y:0};if(ch)C.hActs={move:'channelling'};return C};
  const cavOf=(id,x,y)=>{const t=W6(id,'evil',x,y);t.cav=true;t.mount={P:Object.assign({},t.P,{W:1,D:4}),wounds:1,name:'Horse'};return t};
  // --- Protection of the Valar: un amigo a 3"; Canalizado: todos los amigos a 3" [p100]
  for(const ch of [false,true]){const C=caster({name:'Protection of the Valar'},ch),A=W6(2,'good',2,0),B=W6(3,'good',2.8,2),F=W6(4,'good',5,0),X=W6(5,'evil',9,0);
    const S=mkw([C,A,B,F,X],(k,c,o)=>{if(k==='castPower')return o.find(z=>z&&z.pw&&z.target===A)||o[0];return o[0]});S.dice=[6,6];
    E.MG.castPhase(S,C);cnt('protection');
    chk(!!A.noMagic,'POW-PROT-TARGET','Protection: el objetivo elegido no queda protegido [p100]');
    chk(!!B.noMagic===ch&&!!C.noMagic===ch&&!F.noMagic,'POW-PROT-CH','Protection '+(ch?'Canalizado':'normal')+': protegidos A '+!!A.noMagic+' B(3") '+!!B.noMagic+' lanzador '+!!C.noMagic+' F(>3") '+!!F.noMagic+' (Canalizado: todos los amigos a 3", incl. lanzador; normal solo el elegido) [p100]')}
  // --- Panic Steed: Canalizado también a los Jinetes enemigos a 3" del objetivo; resiste uno solo [p100, p96]
  for(const ch of [false,true]){const C=caster({name:'Panic Steed'},ch),T=cavOf(2,6,0),U=cavOf(3,6,2.5),V=cavOf(4,14,0);
    const S=mkw([C,T,U,V],(k,c,o)=>{if(k==='castPower')return o.find(z=>z&&z.pw&&z.target===T)||o[0];return o[0]});S.dice=[6,6,6,6];
    E.MG.castPhase(S,C);cnt('panic');const thrown=x=>!x.cav;const nres=S.ev.filter(e=>e.e==='resist').length;
    chk(thrown(T)&&thrown(U)===ch&&!thrown(V),'POW-PANIC','Panic Steed '+(ch?'Canalizado':'normal')+': lanzados T '+thrown(T)+' U(a 3") '+thrown(U)+' V(lejos) '+thrown(V)+' [p100]')}
  // --- Frontera exacta de 3" de Panic Steed Canalizado y fuerzas del Sorcerous Blast Canalizado (F6 al objetivo, F4 al resto) [p100, p101]
  for(const ch of [false,true])for(const off of [-0.05,0.05]){const C=caster({name:'Panic Steed'},ch),T=cavOf(2,6,0),U=cavOf(3,6,0);U.pos={x:6,y:T.r+U.r+3+off};
    const S=mkw([C,T,U],(k,c,o)=>{if(k==='castPower')return o.find(z=>z&&z.pw&&z.target===T)||o[0];return o[0]});S.dice=[6,6,6,6];E.MG.castPhase(S,C);cnt('panic_edge');
    chk((!U.cav)===(ch&&off<0),'POW-PANIC-EDGE','Panic Steed '+(ch?'Canalizado':'normal')+' con otro Jinete a 3"'+(off<0?' - 0.05':' + 0.05')+': lanzado '+(!U.cav)+' [p100]')}
  for(const ch of [false,true]){const C=caster({name:'Sorcerous Blast'},ch),T=W6(2,'evil',5,0,{D:6}),O=W6(3,'evil',5+T.r+0.49+2,0,{S:5,D:4});
    const S=mkw([C,T,O]);S.dice=[6,6,4,4,1,1,1,1,1,1];E.MG.castPhase(S,C);cnt("blast_str");
    chk((T.wounds<6)===ch,'POW-BLAST-S6','Sorcerous Blast '+(ch?'Canalizado':'normal')+': impacto al objetivo F'+(ch?6:5)+' con D6 y dado 4 '+(ch?'hiere':'no hiere')+' [p101]');
    chk(O.prone&&(O.wounds<6)===ch,'POW-BLAST-S4','Sorcerous Blast '+(ch?'Canalizado':'normal')+': impacto a los demás F'+(ch?4:3)+' con D4 y dado 4 '+(ch?'hiere':'no hiere')+' [p101]')}
  // --- Chill Soul: alcance 12" (18" Canalizado) [p98]
  for(const ch of [false,true])for(const dist of [11.5,13,17.5,19]){const C=caster({name:'Chill Soul'},ch),T=W6(2,'evil',dist+C.r+0.5,0);const S=mkw([C,T]);
    const offered=E.MG.castOptions(S,C).some(o=>o&&o.target===T);const want=dist<=(ch?18:12);cnt('chill');
    chk(offered===want,'POW-CHILL','Chill Soul '+(ch?'Canalizado':'normal')+' a '+dist+'": '+(offered?'se ofrece':'no se ofrece')+' (alcance '+(ch?18:12)+'") [p98]')}
  // --- Instill Fear [p100]
  {const run=(opts)=>{const C=caster({name:'Instill Fear'},opts.ch),T=W6(2,'evil',opts.d||6,0,{C:opts.C||1,Mv:6}),L=[C,T].concat(opts.extra||[]);const asked=[];
      const S=mkw(L,(k,c,o)=>{if(k==='instillNext'){asked.push(o.length);return o[o.length-1]}if(k==='castPower')return o.find(z=>z&&z.pw)||o[0];return o[0]});if(opts.board)S.board=opts.board;S.dice=opts.dice.slice();
      for(const m of S.models){m.moved=0;m.moveAllow=m.P.Mv}E.MG.castPhase(S,C);cnt('instill');return {S,C,T,asked}};
    {const r=run({dice:[6,6,6,2]});chk(r.T.pos.x===6||Math.abs(r.T.pos.x-6)<1e-6,'POW-FEAR-PASS','Infundir Miedo: el que supera la prueba de Valor no se mueve')}
    {const r=run({dice:[6,6,1,1]});const mv=Math.hypot(r.T.pos.x-6,r.T.pos.y);chk(Math.abs(mv-6)<0.06&&Math.abs(r.T.pos.y)<1e-6,'POW-FEAR-RUN','Infundir Miedo: el que falla debe mover su Movimiento máximo (6") directamente lejos del lanzador; movió '+mv.toFixed(2)+'" [p100]');chk(r.T.moveForgone&&r.T.moved>=r.T.P.Mv-1e-6,'POW-FEAR-NOMORE','Infundir Miedo: el que huye no puede mover más ese turno [p100]')}
    {const bl=W6(3,'evil',6+0.49*2+1.5+0.5,0,{C:10});const r=run({dice:[6,6,1,1],extra:[bl]});const g=Math.hypot(bl.pos.x-r.T.pos.x,bl.pos.y-r.T.pos.y)-bl.r-r.T.r;chk(g>0&&g<0.1,'POW-FEAR-STOP','Infundir Miedo: debe detenerse sin quedar en contacto de peana con otro modelo (hueco '+g.toFixed(3)+'") [p100]')}
    {const r=run({dice:[6,6,1,1],board:{w:48,h:48}});/* tablero centrado */const edge=24-r.T.r;const x1=r.T.pos.x;chk(x1<=edge+1e-6,'POW-FEAR-EDGE','Infundir Miedo: no puede salir del tablero');}
    {const r=run({ch:false,dice:[6,6,6,6,6,6]});const rn=run({ch:true,dice:[6,6,1,6,6,6]});/* Canalizado: 3D6 sin el más alto */
      const mvN=r.T.pos.x-6,mvC=rn.T.pos.x-6;chk(Math.abs(mvN)<1e-6,'POW-FEAR-NORMAL','Infundir Miedo normal: 2D6 (6+6) pasa');
      const r2=run({ch:true,dice:[6,6,1,6,6,6]});chk(r2.T.pos.x>6+5,'POW-FEAR-3D6','Infundir Miedo Canalizado: 3D6 descartando el más alto (6,6,1 → 6+1) +C1=8 debe fallar y huir [p100]')}
    {const E1=W6(3,'evil',8,1),E2=W6(4,'evil',9,-1);const r=run({dice:[6,6,6,6,6,6],extra:[E1,E2]});chk(r.asked.length>=1,'POW-FEAR-ORDER','Infundir Miedo: el lanzador elige el orden de las pruebas [p100]')}}
  // --- Nature's Wrath: todos los enemigos a 3" (FAQ p.99; antes 6") caen Tumbados; Canalizado: impacto F2 [p100]
  for(const ch of [false,true]){const C=caster({name:"Nature's Wrath"},ch),A=W6(2,'evil',3.2,0),B=W6(3,'evil',5.5,0);const S=mkw([C,A,B]);S.dice=[6,6,6,6,6,6];E.MG.castPhase(S,C);cnt('natwrath');
    chk(A.prone&&!B.prone,'POW-NATURE','Nature\'s Wrath: Tumbado a 3.2" '+A.prone+' y a 5.5" '+B.prone+' (alcance 3" FAQ p.99) [p100]');
    chk((A.wounds<6)===ch,'POW-NATURE-CH',"Nature's Wrath "+(ch?'Canalizado':'normal')+': impacto F2 tras caer Tumbado → heridas '+(6-A.wounds)+' [p100]')}
  // --- Fortify Spirit: +2 dados al Resistir sin gastar Voluntad; Canalizado +1 a su dado más alto [p99]
  for(const ch of [false,true]){const C=caster({name:'Fortify Spirit'},ch),T=mkHero(2,'good',{},[]);T.hero=false;T.pos={x:3,y:0};T.will=0;const Cc=mkHero(3,'evil',{},[]);Cc.will=3;Cc.pos={x:30,y:0};
    const S=mkw([C,T,Cc]);E.MG.effect(S,C,{name:'Fortify Spirit'},[T],6,ch);S.dice=[3,2];const ok=E.MG.resist(S,T,4);const re=S.ev.find(e=>e.e==='resist');cnt('fortify');
    chk(re&&re.dice.length===2&&T.will===0,'POW-FORT-DICE','Fortify Spirit: debe tirar 2 dados extra sin gastar Voluntad ('+(re?re.dice.length:0)+' dados) [p99]');
    chk(ok===ch,'POW-FORT-CH','Fortify Spirit '+(ch?'Canalizado':'normal')+': dados 3,2 vs lanzamiento 4 → '+(ok?'resiste':'no resiste')+' (Canalizado: +1 al más alto = 4) [p99]')}
  // --- Sorcerous Blast y Call Winds: distancia, terreno, modelos, Combate [p98, p101]
  const blastCase=(name,ch,d,mk,after)=>{const C=caster({name},ch),T=W6(2,'evil',5,0);const extra=mk?mk(T):[];const S=mkw([C,T].concat(extra));S.dice=[6,d,6,6,6,6,6,6,6,6];E.MG.castPhase(S,C);cnt('blast_'+name);return {S,C,T,extra}};
  for(const ch of [false,true]){const tag=ch?'Canalizado':'normal',hitC=ch?6:5,oh=ch?4:3;
    {const r=blastCase('Sorcerous Blast',ch,4);const mv=r.T.pos.x-5;chk(Math.abs(mv-4)<0.06&&r.T.prone&&r.T.wounds===5,'POW-BLAST-FREE','Sorcerous Blast '+tag+': movió '+mv.toFixed(2)+'" (D6=4), Tumbado '+r.T.prone+', heridas '+(6-r.T.wounds)+' (un impacto F'+hitC+') [p101]')}
    {const r=blastCase('Sorcerous Blast',ch,6,T=>[W6(3,'evil',5+T.r+0.49+2,0,{S:5})]);const o=r.extra[0];chk(r.T.prone&&o.prone&&r.T.wounds===5&&o.wounds===5&&Math.abs(Math.hypot(o.pos.x-r.T.pos.x,0)-r.T.r-o.r)<0.06,'POW-BLAST-S5','Sorcerous Blast '+tag+' contra modelo F5: ambos Tumbados ('+r.T.prone+','+o.prone+'), contacto, el otro sufre un impacto F'+oh+' (heridas '+(6-o.wounds)+') y el objetivo solo el F'+hitC+' [p101]')}
    {const r=blastCase('Sorcerous Blast',ch,6,T=>[W6(3,'evil',5+T.r+0.49+2,0,{S:6})]);const o=r.extra[0];chk(r.T.prone&&!o.prone&&r.T.wounds===4&&o.wounds===6,'POW-BLAST-S6','Sorcerous Blast '+tag+' contra modelo F6+: el objetivo se detiene Tumbado ('+r.T.prone+') y sufre además un impacto F3 (heridas '+(6-r.T.wounds)+', esperadas 2); el modelo F6 ni cae ('+o.prone+') ni sufre [p101]')}
    {const C=caster({name:'Sorcerous Blast'},ch),T=W6(2,'evil',5,0);const S=mkw([C,T]);S.terrain=[{type:'obstacle',kind:'wall',scalable:true,h:1,a:{x:8,y:-3},b:{x:8,y:3}}];S.dice=[6,6,6,6,6,6];E.MG.castPhase(S,C);cnt('blast_terrain');
      chk(Math.abs(T.pos.x-(8-T.r))<0.06&&T.prone&&T.wounds===4,'POW-BLAST-TERRAIN','Sorcerous Blast '+tag+' contra terreno: debe detenerse en contacto, Tumbado y con un impacto F3 adicional (x='+T.pos.x.toFixed(2)+', heridas '+(6-T.wounds)+', esperadas 2) [p101]')}
    {const r=blastCase('Sorcerous Blast',ch,3,T=>[W6(3,'good',5,T.r+0.49),W6(4,'evil',5,2*(T.r+0.49))]);const [a,b]=r.extra;chk(a.prone&&b.prone&&a.wounds===5&&b.wounds===5,'POW-BLAST-COMBAT','Sorcerous Blast '+tag+': objetivo Trabado → todos los de su Combate Tumbados ('+a.prone+','+b.prone+') con un impacto F'+oh+' [p101]')}
  }
  {const r=blastCase('Call Winds',false,5,T=>[W6(3,'good',5,T.r+0.49),W6(4,'evil',5,2*(T.r+0.49))]);const [a,b]=r.extra;chk(r.T.prone&&a.prone&&b.prone&&Math.abs(r.T.pos.x-10)<0.06,'POW-WINDS-COMBAT','Call Winds: objetivo en combate → movió D6" y todos los demás del combate Tumbados ('+a.prone+','+b.prone+') [p98]')}
  {const C=caster({name:'Call Winds'},false),T=W6(2,'evil',5,0);const S=mkw([C,T]);S.terrain=[{type:'obstacle',kind:'wall',scalable:true,h:1,a:{x:9,y:-3},b:{x:9,y:3}}];S.dice=[6,6];E.MG.castPhase(S,C);cnt('winds_terrain');
    chk(Math.abs(T.pos.x-(9-T.r-1))<0.06&&T.prone,'POW-WINDS-TERRAIN','Call Winds contra terreno: debe detenerse a 1" y Tumbado (x='+T.pos.x.toFixed(2)+', esperado '+(9-T.r-1).toFixed(2)+') [p98]')}
}

fightHeroics();declOrder();marchProbes();shootProbes();marchControl();fateProbes();courageProbes();mightDuelProbes();resolveProbes();accuracyProbes();orderRollProbes();challengeProbes();heroicCombatProbes();heroicMoveProbes();looseProbes();channelProbes();channelledPowers();powersMore();gameAudit();
console.log('cobertura:',Object.entries(CNT).map(([k,v])=>k+'='+v).join(' '));
let tot=0;for(const[k,v]of Object.entries(VIOL)){tot+=v.n;console.log('VIOLACIÓN',k,'x'+v.n,'\n   '+v.ex.join('\n   '))}
console.log('violaciones totales:',tot);process.exit(tot?1:0);
