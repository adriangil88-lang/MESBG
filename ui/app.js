'use strict';
// ====== Interfaz jugable ======
const $=id=>document.getElementById(id);
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}};
const isNum=x=>typeof x==='number'&&isFinite(x);
const isModel=x=>!!(x&&typeof x==='object'&&x.P&&x.pos&&isNum(x.pos.x)&&x.id!==undefined&&'alive' in x);
const SIDE={good:'Buenos',evil:'Malvados'};
const COL={good:'#5b8fc7',evil:'#b5483a'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hum=s=>String(s).replace(/([a-z0-9])([A-Z])/g,'$1 $2').replace(/_/g,' ').replace(/^./,c=>c.toUpperCase());
let RT0=null;const rt0=()=>RT0||(RT0=newRuntime());
let RT=null,cfg=null,cur=null,seenEv=0,D=null,busy=false,specTurn=1;
// ---- imágenes de fichas ----
const IMG={};function tok(name){if(!name)return null;let k=TOKENS[name]?name:null;
  if(!k){const b=String(name).replace(/\s*\(.*$/,'').trim();if(TOKENS[b])k=b;else{const c=Object.keys(TOKENS).find(x=>b.startsWith(x)||x.startsWith(b));if(c)k=c}}
  if(!k)return null;if(!IMG[k]){const i=new Image();i.src=TOKENS[k];i.onload=()=>draw();IMG[k]=i}return IMG[k]}
const tokSrc=name=>{const i=tok(name);return i?i.src:''};
function show(id){document.querySelectorAll('.screen').forEach(e=>e.classList.toggle('on',e.id===id))}
function toast(t,ms=1800){const e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',ms)}
// ====== Carátula ======
(function(){const ring=$('ring');const art=COVER.length?COVER:Object.values(TOKENS).slice(0,6);const n=art.length||1;
  art.forEach((src,i)=>{const im=new Image();im.src=src;im.style.transform=`rotateY(${i*360/n}deg) translateZ(${Math.round(70+n*16)}px)`;ring.appendChild(im)});
  $('bPlay').onclick=()=>{buildSetup();show('setup')};
  const sv=LS('mesbg_save');if(sv){$('bCont').style.display='';$('bCont').onclick=()=>{try{cfg=JSON.parse(sv);if(cfg.v!==2){LS('mesbg_save',null);$('bCont').style.display='none';toast('La partida guardada es de una versión anterior');return}startGame(true)}catch(e){toast('Partida guardada ilegible')}}}})();
// ====== Ajustes ======
let SU=null;
const armyNames=()=>[...new Set(rt0().armyLists().map(l=>l.army))];
const alignOf=a=>rt0().AR.alignmentOf(a);
const RS=()=>rt0().require('/ui/roster');
function counts(wbs){const c={};for(const w of wbs){c[w.captain]=(c[w.captain]||0)+1;for(const [n,k] of Object.entries(w.followers||{}))c[n]=(c[n]||0)+k}return c}
function genArmy(side,army,pts){const rs=RS();for(let t=0;t<6;t++){const b=rs.autoBuild(rt0(),side,army,pts,Math.random);if(b)return{army,warbands:b.warbands,counts:counts(b.warbands),force:b.force}}return{army,warbands:[],counts:{},force:null}}
// reparte las unidades elegidas en bandas válidas (cada héroe es capitán de su banda)
function distribute(side,army,cnt){const rs=RS(),U=rs.unitsOf(rt0(),army),hero=new Set(U.filter(u=>u.hero).map(u=>u.name));
  const heroes=U.filter(u=>u.hero&&cnt[u.name]>0).sort((a,b)=>(a.tier||9)-(b.tier||9)).map(u=>u.name);
  const wbs=heroes.map(h=>({captain:h,followers:{}}));let unplaced=0;
  if(!wbs.length)return{army,warbands:[],counts:cnt,force:null,err:['Necesitas al menos un héroe']};
  for(const u of U.filter(u=>!u.hero&&cnt[u.name]>0))for(let i=0;i<cnt[u.name];i++){let ok=false;
    for(let j=0;j<wbs.length&&!ok;j++){const w=wbs[j];w.followers[u.name]=(w.followers[u.name]||0)+1;const f=rs.assemble(rt0(),side,army,wbs);if(rs.ok(f))ok=true;else{w.followers[u.name]--;if(!w.followers[u.name])delete w.followers[u.name]}}
    if(!ok)unplaced++}
  const f=rs.assemble(rt0(),side,army,wbs);const err=[];if(!f)err.push('Ejército no válido');else err.push(...f.validation.errors);if(unplaced)err.push(unplaced+' unidad(es) no caben (límites de banda/arcos)');
  return{army,warbands:wbs,counts:cnt,force:f,err}}
function buildSetup(){
  if(!SU){const a=armyNames();const good=a.filter(x=>alignOf(x)==='good'),evil=a.filter(x=>alignOf(x)==='evil');
    SU={side:'good',pts:400,level:'medio',scenario:'libre',mapa:'',turns:8,seed:(Math.random()*1e6)|0,good:genArmy('good','Rivendell',400),evil:genArmy('evil','Isengard',400),goodList:good,evilList:evil}}
  render()}
function render(){const el=$('setupIn');const S=SU;const mySide=S.side==='evil'?'evil':'good';
  const armyCard=(side,title)=>{const A=S[side],list=side==='good'?S.goodList:S.evilList;const U=RS().unitsOf(rt0(),A.army);
    const err=(A.err||(A.force?A.force.validation.errors:['Sin ejército']));
    return `<div class="card"><h3>${title}</h3><select data-army="${side}">${list.map(a=>`<option ${a===A.army?'selected':''}>${esc(a)}</option>`).join('')}</select>
    <div style="display:flex;gap:8px;margin:8px 0;align-items:center"><button class="btn" data-gen="${side}">Generar ${S.pts} pts</button><span style="color:var(--mut)">${A.force?A.force.points+' pts · '+A.force.models.length+' modelos':''}</span></div>
    ${err.length?`<div class="err">${err.map(esc).join('<br>')}</div>`:''}
    <details><summary>Editar unidades</summary>${U.map(u=>`<div class="unit">${tokSrc(u.name)?`<img src="${tokSrc(u.name)}">`:'<span style="width:36px"></span>'}<span class="n">${esc(u.name)} <small style="color:var(--mut)">${u.pts} pts${u.hero?' · héroe':''}</small></span><button data-m="${side}|${esc(u.name)}">−</button><span class="c">${A.counts[u.name]||0}</span><button data-p="${side}|${esc(u.name)}">＋</button></div>`).join('')}</details></div>`};
  el.innerHTML=`<h2 style="color:var(--gold);margin:6px 0">Prepara la batalla</h2>
  <div class="card"><h3>Tu bando</h3><div class="seg" id="sgSide"><button data-v="good" class="${S.side==='good'?'on':''}">Buenos</button><button data-v="evil" class="${S.side==='evil'?'on':''}">Malvados</button><button data-v="watch" class="${S.side==='watch'?'on':''}">Solo mirar</button></div></div>
  ${armyCard('good','Ejército de los Buenos')}${armyCard('evil','Ejército de los Malvados')}
  <div class="card"><h3>Dificultad de la IA</h3><div class="seg" id="sgLevel">${[['facil','Fácil'],['medio','Medio'],['dificil','Difícil']].map(([v,t])=>`<button data-v="${v}" class="${S.level===v?'on':''}">${t}</button>`).join('')}</div></div>
  <div class="card"><h3>Campo de batalla</h3><select id="selMap"><option value="">Clásico (terreno del libro)</option>${typeof MAPT!=='undefined'?Object.entries(MAPT).sort((x,y)=>x[1].title.localeCompare(y[1].title)).map(([v,m])=>`<option value="${v}" ${S.mapa===v?'selected':''}>${m.title}</option>`).join(''):''}</select></div>
  <div class="card"><h3>Escenario</h3><select id="selScn">${[['libre','Batalla campal (sin objetivos)'],['domination','Dominación (3 objetivos)'],['holdground','Mantener la posición'],['capture','Capturar y mantener'],['asedio','Asalto a la fortaleza (experimental)']].map(([v,t])=>`<option value="${v}" ${S.scenario===v?'selected':''}>${t}</option>`).join('')}</select>
  ${S.scenario==='asedio'?`<p style="color:var(--mut);margin:8px 0 0">Los atacantes son los ${SIDE[S.attacker||'evil']}. Antes de empezar asignarás quién lleva las escalas y el ariete.</p><div class="seg" id="sgAtt" style="margin-top:8px"><button data-v="evil" class="${(S.attacker||'evil')==='evil'?'on':''}">Atacan los Malvados</button><button data-v="good" class="${S.attacker==='good'?'on':''}">Atacan los Buenos</button></div>`:''}
  <details><summary>Más opciones</summary><label>Turnos<select id="selTurns">${[6,8,10,12].map(n=>`<option ${S.turns===n?'selected':''}>${n}</option>`).join('')}</select></label>
  <label>Puntos<select id="selPts">${[200,300,400,500,600,700].map(n=>`<option ${S.pts===n?'selected':''}>${n}</option>`).join('')}</select></label>
  <label>Semilla<input id="inSeed" type="number" value="${S.seed}"></label></details></div>`;
  el.querySelectorAll('[data-army]').forEach(s=>s.onchange=()=>{const side=s.dataset.army;S[side]=genArmy(side,s.value,S.pts);render()});
  el.querySelectorAll('[data-gen]').forEach(b=>b.onclick=()=>{const side=b.dataset.gen;S[side]=genArmy(side,S[side].army,S.pts);render()});
  const chg=(k,d)=>{const [side,name]=k.split('|');const A=S[side];const c=Object.assign({},A.counts);const u=RS().unitsOf(rt0(),A.army).find(x=>x.name===name);
    c[name]=Math.max(0,(c[name]||0)+d);if(u&&u.hero)c[name]=Math.min(1,c[name]);S[side]=distribute(side,A.army,c);render()};
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>chg(b.dataset.p,1));el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>chg(b.dataset.m,-1));
  el.querySelectorAll('#sgSide button').forEach(b=>b.onclick=()=>{S.side=b.dataset.v;render()});
  el.querySelectorAll('#sgLevel button').forEach(b=>b.onclick=()=>{S.level=b.dataset.v;render()});
  el.querySelectorAll('#sgAtt button').forEach(b=>b.onclick=()=>{S.attacker=b.dataset.v;render()});
  $('selScn').onchange=e=>{S.scenario=e.target.value;render()};const sm=$('selMap');if(sm)sm.onchange=e=>{S.mapa=e.target.value};const t=$('selTurns');if(t)t.onchange=e=>{S.turns=+e.target.value};
  const p=$('selPts');if(p)p.onchange=e=>{S.pts=+e.target.value};const sd=$('inSeed');if(sd)sd.onchange=e=>{S.seed=+e.target.value||1}}
$('bStart').onclick=()=>{const S=SU;if(!S.good.force||!S.evil.force||(S.good.err&&S.good.err.length)||(S.evil.err&&S.evil.err.length)||S.good.force.validation.errors.length||S.evil.force.validation.errors.length){toast('Corrige los ejércitos (ver avisos en rojo)');return}
  cfg={seed:S.seed,human:S.side==='watch'?null:S.side,level:S.level,scenario:S.scenario,mapa:S.scenario==='asedio'?'':(S.mapa||''),turns:S.turns,attacker:S.attacker||'evil',
    good:{army:S.good.army,warbands:S.good.warbands},evil:{army:S.evil.army,warbands:S.evil.warbands},log:[]};
  if(cfg.scenario==='asedio'&&cfg.human&&cfg.human===cfg.attacker){assignSiege(()=>startGame(false));return}
  startGame(false)};
// ====== Asignar portadores de escalas y ariete ======
function assignSiege(done){const rt=newRuntime();const S=rt.require('/ui/runner').build(rt,Object.assign({},cfg,{siege:null,log:[]}));
  const att=cfg.attacker,cands=S.models.filter(m=>m.side===att&&!m.hero&&!m.cav&&!m.siege&&m.alive);
  const slots=[{k:'l0',t:'Escala izquierda',max:6},{k:'l1',t:'Escala derecha',max:6},{k:'ram',t:'Ariete',max:8}];
  const sel={l0:[],l1:[],ram:[]};
  const sug=()=>{const used=new Set();const take=(n,x)=>cands.filter(m=>!used.has(m.id)).sort((a,b)=>Math.abs(a.pos.x-x)-Math.abs(b.pos.x-x)).slice(0,n).map(m=>{used.add(m.id);return m.id});sel.l0=take(2,-9);sel.l1=take(2,9);sel.ram=take(4,0)};sug();
  const body=()=>`<div class="sub">Toca para marcar quién lleva cada objeto pesado. Una escala con 2 o más portadores se mueve sin penalización y se alza sola al tocar el muro. El ariete golpea la puerta si todos sus portadores la tocan: Fuerza del más fuerte +1 por cada portador extra [01-p124].</div>`+
    slots.map(s=>`<div style="margin:8px 0"><b>${s.t}</b> <small>(${sel[s.k].length} portadores)</small><div>${cands.map(m=>`<button class="opt" data-s="${s.k}" data-id="${m.id}" style="display:inline-flex;width:auto;margin:3px;padding:5px 8px;${sel[s.k].includes(m.id)?'background:var(--gold)':''}${Object.keys(sel).some(k=>k!==s.k&&sel[k].includes(m.id))?';opacity:.35':''}">${tokSrc(m.name)?`<img src="${tokSrc(m.name)}" style="width:26px;height:26px">`:''}${esc(m.name)} #${m.id}</button>`).join('')}</div></div>`).join('');
  const p=popup({title:'Asedio: portadores',body:body(),foot:[{t:'Sugerir',cls:'',fn:()=>{sug();p.setBody(body());wire()}},{t:'Listo',cls:'btn',fn:()=>{
    if(!sel.l0.length&&!sel.l1.length&&!sel.ram.length){toast('Asigna al menos a un portador');return}
    cfg.siege={ladders:[sel.l0,sel.l1],ram:sel.ram};p.close();done()}}],drag:true,pos:'top'});
  function wire(){p.el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const k=b.dataset.s,id=+b.dataset.id;const o=Object.keys(sel).find(x=>x!==k&&sel[x].includes(id));if(o)return;const a=sel[k];const i=a.indexOf(id);if(i>=0)a.splice(i,1);else if(a.length<slots.find(s=>s.k===k).max)a.push(id);p.setBody(body());wire()})}wire()}
// ====== Ventanas arrastrables ======
let zTop=30;
function popup({title,body,foot,drag=true,pos='bottom',cls='',min=false,onClose}){
  const el=document.createElement('div');el.className='pop '+cls;el.style.zIndex=++zTop;
  el.innerHTML=`<div class="hd"><span class="t">${esc(title||'')}</span>${min?'<button data-min>▾</button>':''}</div><div class="bd"></div><div class="ft"></div>`;
  const bd=el.querySelector('.bd'),ft=el.querySelector('.ft'),hd=el.querySelector('.hd');
  const api={el,close(){el.remove();onClose&&onClose()},setBody(h){if(typeof h==='string')bd.innerHTML=h;else{bd.innerHTML='';bd.appendChild(h)}},setTitle(t){hd.querySelector('.t').textContent=t}};
  api.setBody(body||'');(foot||[]).forEach(f=>{const b=document.createElement('button');b.className=f.cls||'';b.textContent=f.t;b.onclick=f.fn;ft.appendChild(b)});if(!(foot||[]).length)ft.style.display='none';
  document.body.appendChild(el);
  const W=window.innerWidth,H=window.innerHeight;const w=el.offsetWidth,h=el.offsetHeight;
  el.style.left=Math.max(6,(W-w)/2)+'px';el.style.top=(pos==='top'?70:Math.max(60,H-h-76))+'px';
  if(min)hd.querySelector('[data-min]').onclick=e=>{e.stopPropagation();el.classList.toggle('min');if(el.classList.contains('min'))el.style.top=Math.max(60,H-120)+'px'};
  if(drag){let sx,sy,ox,oy,on=false;hd.addEventListener('pointerdown',e=>{if(e.target.tagName==='BUTTON')return;on=true;sx=e.clientX;sy=e.clientY;ox=el.offsetLeft;oy=el.offsetTop;hd.setPointerCapture(e.pointerId);el.style.zIndex=++zTop});
    hd.addEventListener('pointermove',e=>{if(!on)return;el.style.left=Math.min(Math.max(-w+80,ox+e.clientX-sx),window.innerWidth-80)+'px';el.style.top=Math.min(Math.max(0,oy+e.clientY-sy),window.innerHeight-50)+'px'});
    const up=()=>{on=false};hd.addEventListener('pointerup',up);hd.addEventListener('pointercancel',up)}
  return api}
function closeAllPops(keep){document.querySelectorAll('.pop').forEach(e=>{if(e!==keep)e.remove()})}
// ====== Nombres, dados y eventos ======
const nmOf=id=>{const m=cur&&cur.S.models.find(x=>String(x.id)===String(id));return m?`<b style="color:${m.side==='good'?'#2f5f94':'#9a3326'}">${esc(m.name)}</b>`:`#${esc(id)}`};
const sideName=s=>s==='good'?'Buenos':s==='evil'?'Malvados':esc(s);
const FACES='⚀⚁⚂⚃⚄⚅';
function dice(arr,need,anim=true){arr=[].concat(arr);return `<span class="dice">${arr.map(d=>{const cl=need!==undefined&&need!==null?(d>=need||d===6?(d===1?'miss':'hit'):'miss'):'';return `<span class="d ${anim?'roll':''} ${cl}">${isNum(d)&&d>=1&&d<=6?d:esc(d)}</span>`}).join('')}</span>`}
function fmtEv(e){const n=nmOf;
  switch(e.e){
    case'priorityRoll':return `Prioridad: Buenos ${dice(e.good)} · Malvados ${dice(e.evil)}`;
    case'priority':return `Tiene la Prioridad: <b>${sideName(e.side)}</b>`;
    case'charge':return `${n(e.id)} carga contra ${e.target!=null?n(e.target):'…'} <small>(${e.len}")</small>`;
    case'move':return `${n(e.id)} se mueve <small>${e.len}"</small>`;
    case'duel':return `<b>Duelo</b> — Buenos ${dice(e.good.dice)} (mejor ${e.good.best}+${e.gF}) · Malvados ${dice(e.evil.dice)} (mejor ${e.evil.best}+${e.eF}) → gana <b>${sideName(e.winner)}</b>`;
    case'wound':return `Herir (F${e.str} contra D${e.def}) a ${n(e.target)}: ${dice(e.dice,null)} ${e.ok?'✔ herida':'✘ sin efecto'}`;
    case'casualty':return `☠ ${n(e.id)} cae <small>(${esc(e.why||'')})</small>`;
    case'fate':return `Destino de ${n(e.id)}: ${dice(e.dice)} ${e.ok?'✔ se salva':'✘ falla'} <small>(quedan ${e.left})</small>`;
    case'courage':return `Valor de ${n(e.id)} (${esc(e.why||'')}): ${dice(e.dice)} +${e.C} = ${e.total} ${e.pass?'✔ supera':'✘ falla'}`;
    case'shootRoll':return `${n(e.id)} dispara a ${n(e.target)}: necesita ${e.need}+ ${dice(e.dice,e.need)} ${e.hit?'✔ impacta':'✘ falla'}`;
    case'backAway':return `${n(e.id)} se retira ${e.dist}"`;
    case'tieBreak':return `Desempate ${dice(e.dice)}`;
    case'knockedToGround':return `${n(e.id)} cae al suelo`;
    case'standUp':return `${n(e.id)} se levanta`;
    case'heroic':return `Acción heroica de ${n(e.id)}: ${esc(e.act)}`;
    case'heroicCancelled':return e.charged?`${n(e.id)} fue cargado antes de su Movimiento Heroico: se cancela y pierde el punto de Might`:`Movimiento Heroico de ${n(e.id)} cancelado (se mueve con ¡Conmigo!)`;
    case'heroicOrder':return `Orden de acciones heroicas ${dice(e.dice)}: empieza ${sideName(e.first)}`;
    case'ladderRaised':return `🪜 Se alza una escala`;case'ladderRide':return `🪜 ${n(e.id)} sube por la escala cargando`;
    case'climbLadder':return `🪜 ${n(e.id)} trepa por la escala${e.fight?' y trabará combate':''}`;
    case'gateWound':return `🚪 La puerta recibe una Herida (quedan ${e.left})`;case'gateDestroyed':return `🚪 ¡La puerta cae!`;
    case'moveDenied':return `⛔ ${n(e.id)}: ${esc(e.why)}`;
    case'ramHit':return `🐏 Ariete (F${e.str}): ${e.ok?'✔ hiere la puerta':'✘ no hiere'}`;
    case'ladderFall':return `${n(e.id)} puede caer de la escala ${dice(e.dice)}`;
    case'terrorFail':return `${n(e.id)} huye de Terror`;case'standFast':return `${n(e.id)} resiste (Mantener la posición)`;
    case'carryTogether':return `Portadores llevan el objeto pesado (${e.n})`;
    default:{const parts=[];for(const [k,v] of Object.entries(e)){if(['turn','phase','rule','e'].includes(k))continue;
      if(k==='dice'||k==='roll'||k==='raw')parts.push(dice(v));else if(k==='id'||k==='target'||k==='by'||k==='victim')parts.push(n(v));else if(typeof v==='number'||typeof v==='string'||typeof v==='boolean')parts.push(`${esc(k)}: ${esc(v)}`)}
      return `${esc(hum(e.e))} ${parts.join(' · ')}`}}}
const PH={priority:'Prioridad',move:'Movimiento',shoot:'Disparo',fight:'Combate',end:'Fin de turno'};
function showReport(events,title){if(!events.length)return;let last=null;
  const html=events.slice(-60).map(e=>{let h='';if(e.turn!==last||(last&&e.phase!==last2)){h=`<div class="ev" style="background:#0001;font-weight:700">Turno ${e.turn} · ${PH[e.phase]||esc(e.phase||'')}</div>`;last=e.turn;last2=e.phase}
    return h+`<div class="ev">${fmtEv(e)}${e.rule?` <small>[${esc(e.rule)}]</small>`:''}</div>`}).join('');
  var last2;let p;p=popup({title:title||'Lo que ha pasado',body:html,foot:[{t:'OK',cls:'btn',fn:()=>p.close()}],pos:'top'});return p}
// ====== Cámara y dibujo ======
const cv=$('cv');let ctx=null;let view={cx:0,cy:0,k:12};let DPR=1;
v3init();if(!V3.ok)ctx=cv.getContext('2d');   // vista 3D (única); si el dispositivo no tiene WebGL se usa el plano 2D de respaldo
function resize(){if(V3.ok){v3resize();return}DPR=window.devicePixelRatio||1;const r=cv.getBoundingClientRect();cv.width=Math.max(1,Math.round(r.width*DPR));cv.height=Math.max(1,Math.round(r.height*DPR));draw()}
window.addEventListener('resize',resize);
const bd=()=>({w:(cur&&cur.S.board&&cur.S.board.w)||48,h:(cur&&cur.S.board&&cur.S.board.h)||48});
function fit(){const b=bd(),W=cv.width/DPR,H=cv.height/DPR;let x0=-b.w/2,x1=b.w/2,y0=-b.h/2,y1=b.h/2;
  if(cur){const ms=cur.S.models.filter(m=>m.alive);if(ms.length){x0=Math.min(...ms.map(m=>m.pos.x))-4;x1=Math.max(...ms.map(m=>m.pos.x))+4;y0=Math.min(...ms.map(m=>m.pos.y))-4;y1=Math.max(...ms.map(m=>m.pos.y))+4;
    for(const o of cur.S.objectives||[]){x0=Math.min(x0,o.x-3);x1=Math.max(x1,o.x+3);y0=Math.min(y0,o.y-3);y1=Math.max(y1,o.y+3)}
    for(const f of cur.S.terrain||[]){if(f.a){x0=Math.min(x0,f.a.x,f.b.x);x1=Math.max(x1,f.a.x,f.b.x);y0=Math.min(y0,f.a.y,f.b.y);y1=Math.max(y1,f.a.y,f.b.y)}}}}
  view.cx=(x0+x1)/2;view.cy=(y0+y1)/2;
  if(V3.ok){const c=V3.cam3,asp=(cv.clientWidth||1)/(cv.clientHeight||1),tv=Math.tan(V3.cam.fov*Math.PI/360);const wx=(x1-x0),wy=(y1-y0);
    const ca=Math.abs(Math.cos(c.yaw)),sa=Math.abs(Math.sin(c.yaw)),ex=wx*ca+wy*sa,ey=(wx*sa+wy*ca)*Math.sin(c.pitch)+4;   // ancho y fondo visibles según el giro
    c.dist=Math.max(ex/(2*tv*asp),ey/(2*tv))*1.12;camApply();draw();return}
  view.k=Math.min(80,Math.max(4,Math.min(W/(x1-x0),H/(y1-y0))));draw()}
const w2s=(x,y)=>[(x-view.cx)*view.k+cv.width/DPR/2,(view.cy-y)*view.k+cv.height/DPR/2];
const s2w=(sx,sy)=>V3.ok?v3s2w(sx,sy):[(sx-cv.width/DPR/2)/view.k+view.cx,view.cy-(sy-cv.height/DPR/2)/view.k];
function hud(){const S=cur.S;const tInfo=`Turno ${S.turn||1}/${cfg.turns} · ${PH[S.phase]||S.phase||''}${S.priority?' · Prioridad: '+SIDE[S.priority]:''}`;$('tInfo').textContent=tInfo;
  let vp='';try{if(S.scenario&&RT.M.winner){const w=RT.M.winner(S);if(w&&w.vp)vp=`PV ${w.vp.good||0}–${w.vp.evil||0}`}}catch(e){}$('tVp').textContent=vp}
function draw(){if(!cur)return;if(V3.ok){hud();v3schedule();return}draw2D()}
function draw2D(){if(!cur)return;const S=cur.S,c=ctx;c.setTransform(DPR,0,0,DPR,0,0);const W=cv.width/DPR,H=cv.height/DPR;
  c.fillStyle='#2b3a22';c.fillRect(0,0,W,H);const b=bd();
  let [x0,y0]=w2s(-b.w/2,b.h/2),[x1,y1]=w2s(b.w/2,-b.h/2);c.fillStyle='#6b7d44';c.fillRect(x0,y0,x1-x0,y1-y0);
  c.strokeStyle='#ffffff18';c.lineWidth=1;for(let g=-b.w/2;g<=b.w/2+0.01;g+=6){let [a,bb]=w2s(g,b.h/2),[a2,b2]=w2s(g,-b.h/2);c.beginPath();c.moveTo(a,bb);c.lineTo(a2,b2);c.stroke()}
  for(let g=-b.h/2;g<=b.h/2+0.01;g+=6){let [a,bb]=w2s(-b.w/2,g),[a2,b2]=w2s(b.w/2,g);c.beginPath();c.moveTo(a,bb);c.lineTo(a2,b2);c.stroke()}
  c.strokeStyle='#3b2a14';c.lineWidth=3;c.strokeRect(x0,y0,x1-x0,y1-y0);
  for(const f of S.terrain||[]){if(f.poly&&f.type==='difficult'){c.fillStyle=f.kind==='water'?'#4c7fa8aa':'#8a7a5aaa';c.beginPath();f.poly.forEach((q,i)=>{const [x,y]=w2s(q[0],q[1]);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.fill()}else if(f.c){const [x,y]=w2s(f.c.x,f.c.y);c.fillStyle=f.kind==='water'?'#4c7fa8aa':f.kind==='wood'?'#2f5a2faa':'#8a7a5aaa';c.beginPath();c.arc(x,y,f.r*view.k,0,7);c.fill()}
    else if(f.a){const [ax,ay]=w2s(f.a.x,f.a.y),[bx,by]=w2s(f.b.x,f.b.y);c.lineCap='round';
      if(f.gate){c.strokeStyle='#8b5a2b';c.lineWidth=Math.max(5,view.k*0.6)}else if(/wall|muro/.test(f.kind||'')){c.strokeStyle='#7d7568';c.lineWidth=Math.max(5,view.k*0.55)}else{c.strokeStyle='#5a4630';c.lineWidth=Math.max(2,view.k*0.25)}
      c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke()}}
  for(const o of S.objectives||[]){if(o.removed)continue;const [x,y]=w2s(o.x,o.y);c.strokeStyle=o.owner?COL[o.owner]:'#e0a84a';c.lineWidth=3;c.beginPath();c.arc(x,y,1.5*view.k,0,7);c.stroke();c.fillStyle='#e0a84a55';c.fill()}
  // escalas alzadas
  for(const l of S.ladders||[]){if(l.destroyed||!l.raised||!l.top)continue;const [x,y]=w2s(l.top.x,l.top.y),[fx,fy]=w2s(l.top.x,l.top.y+(l.wall&&l.top.y<l.wall.a.y?-1:-1));c.strokeStyle='#d9b26a';c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.lineTo(fx,fy+view.k*0.0);c.stroke();c.fillStyle='#d9b26a';c.fillRect(x-view.k*0.35,y-view.k*0.1,view.k*0.7,view.k*1.3)}
  const elig=D?D.eligible:null;const ms=S.models.filter(m=>m.alive).sort((a,b)=>(a.prone?-1:0)-(b.prone?-1:0));
  for(const m of ms)drawModel(c,m,elig);
  if(D&&D.dests)for(const d of D.dests){const [x,y]=w2s(d.x,d.y);c.fillStyle='#ffd35acc';c.strokeStyle='#3a2a10';c.lineWidth=2;c.beginPath();c.arc(x,y,Math.max(7,view.k*0.45),0,7);c.fill();c.stroke()}
  if(D&&D.sel){const m=D.sel;const [x,y]=w2s(m.pos.x,m.pos.y);c.strokeStyle='#fff';c.lineWidth=3;c.setLineDash([6,4]);c.beginPath();c.arc(x,y,m.r*view.k+6,0,7);c.stroke();c.setLineDash([])}
  const tInfo=`Turno ${S.turn||1}/${cfg.turns} · ${PH[S.phase]||S.phase||''}${S.priority?' · Prioridad: '+SIDE[S.priority]:''}`;$('tInfo').textContent=tInfo;
  let vp='';try{if(S.scenario&&RT.M.winner){const w=RT.M.winner(S);if(w&&w.vp)vp=`PV ${w.vp.good||0}–${w.vp.evil||0}`}}catch(e){}$('tVp').textContent=vp}
function drawModel(c,m,elig){const [x,y]=w2s(m.pos.x,m.pos.y);const r=Math.max(5,m.r*view.k);const isE=elig&&elig.has(m);
  c.save();c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=m.prone?'#555':(m.side==='good'?'#27415f':'#5a231c');c.fill();
  const im=tok(m.name)||(m.mount&&tok(m.mount.name));c.save();c.clip();if(im&&im.complete&&im.naturalWidth){c.globalAlpha=m.prone?0.5:1;const s=r*2*1.05;c.drawImage(im,x-s/2,y-s/2,s,s)}else{c.fillStyle='#fff';c.font=`bold ${Math.max(9,r)}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText((m.name||'?').slice(0,2),x,y)}c.restore();
  c.lineWidth=m.hero?3.5:2.5;c.strokeStyle=m.hero?'#f5d271':COL[m.side];c.beginPath();c.arc(x,y,r,0,7);c.stroke();
  if(m.hero){c.lineWidth=1.5;c.strokeStyle=COL[m.side];c.beginPath();c.arc(x,y,r+2.5,0,7);c.stroke()}
  if(m.carrying){c.lineWidth=3;c.strokeStyle='#d9b26a';c.setLineDash([3,3]);c.beginPath();c.arc(x,y,r+5,0,7);c.stroke();c.setLineDash([])}
  if(m.onLadder){c.fillStyle='#d9b26a';c.fillRect(x+r*0.6,y-r*1.1,r*0.5,r*0.9)}
  const W=(m.P0&&m.P0.W)||m.P.W||1;if(W>1&&r>=7){for(let i=0;i<W;i++){c.fillStyle=i<m.wounds?'#e04a3a':'#00000099';c.beginPath();c.arc(x-(W-1)*3+i*6,y+r+4,2.4,0,7);c.fill()}}
  if(isE){const t=(Date.now()%1200)/1200;c.strokeStyle=`rgba(255,235,120,${0.55+0.45*Math.sin(t*6.28)})`;c.lineWidth=4;c.beginPath();c.arc(x,y,r+6,0,7);c.stroke()}
  c.restore()}
(function loopAnim(){if(D&&D.eligible&&D.eligible.size&&$('game').classList.contains('on'))draw();setTimeout(loopAnim,160)})();
// ---- gestos ----
const ptr=new Map();let moved=false,pinch=null;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY});moved=false;if(ptr.size===2){const [a,b]=[...ptr.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),k:view.k,dist:V3.ok?V3.cam3.dist:0,ang:Math.atan2(b.y-a.y,b.x-a.x),yaw:V3.ok?V3.cam3.yaw:0}}});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(ptr.size===2&&pinch){const [a,b]=[...ptr.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);moved=true;
    if(V3.ok){V3.cam3.dist=pinch.dist*pinch.d/d;V3.cam3.yaw=pinch.yaw-(Math.atan2(b.y-a.y,b.x-a.x)-pinch.ang);camApply();draw();return}
    view.k=Math.min(80,Math.max(4,pinch.k*d/pinch.d));draw();return}
  if(Math.hypot(p.x-p.sx,p.y-p.sy)>7)moved=true;
  if(moved&&ptr.size===1){if(V3.ok){const c=V3.cam3,f=1/view.k,sp=Math.sin(c.pitch);const rx=Math.cos(c.yaw),rz=-Math.sin(c.yaw),fx=-Math.sin(c.yaw),fz=-Math.cos(c.yaw);   // arrastrar mueve el tablero con el dedo
      const tx=view.cx-dx*f*rx+dy*f/sp*fx,tz=-view.cy-dx*f*rz+dy*f/sp*fz;view.cx=tx;view.cy=-tz;camApply();draw()}else{view.cx-=dx/view.k;view.cy+=dy/view.k;draw()}}});
cv.addEventListener('pointerup',e=>{const p=ptr.get(e.pointerId);ptr.delete(e.pointerId);if(ptr.size<2)pinch=null;if(p&&!moved&&ptr.size===0){const r=cv.getBoundingClientRect();const [wx,wy]=s2w(e.clientX-r.left,e.clientY-r.top);onTap(wx,wy)}});
cv.addEventListener('pointercancel',e=>{ptr.delete(e.pointerId);pinch=null});
cv.addEventListener('wheel',e=>{e.preventDefault();const f=e.deltaY<0?1.15:1/1.15;if(V3.ok){V3.cam3.dist/=f;camApply();draw();return}view.k=Math.min(80,Math.max(4,view.k*f));draw()},{passive:false});
$('bZin').onclick=()=>{if(V3.ok){V3.cam3.dist/=1.3;camApply()}else view.k=Math.min(80,view.k*1.3);draw()};$('bZout').onclick=()=>{if(V3.ok){V3.cam3.dist*=1.3;camApply()}else view.k=Math.max(4,view.k/1.3);draw()};$('bFit').onclick=fit;
$('bRotL').onclick=()=>{if(V3.ok){V3.cam3.yaw-=Math.PI/6;camApply();draw()}};$('bRotR').onclick=()=>{if(V3.ok){V3.cam3.yaw+=Math.PI/6;camApply();draw()}};
$('bTilt').onclick=()=>{if(V3.ok){const c=V3.cam3;c.pitch=c.pitch>1.2?0.55:c.pitch+0.3;camApply();draw()}};
// ====== Toques sobre el tablero ======
function onTap(wx,wy){if(!cur)return;
  if(D&&D.dests&&D.dests.length){const tol=Math.max(1.3,26/view.k);let best=null,bd2=1e9;for(const d of D.dests){const q=Math.hypot(d.x-wx,d.y-wy);if(q<bd2){bd2=q;best=d}}if(best&&bd2<=tol){choose(best.i);return}}
  const hits=cur.S.models.filter(m=>m.alive&&Math.hypot(m.pos.x-wx,m.pos.y-wy)<=m.r+Math.max(0.25,6/view.k)).sort((a,b)=>Math.hypot(a.pos.x-wx,a.pos.y-wy)-Math.hypot(b.pos.x-wx,b.pos.y-wy));
  if(D&&D.byModel&&D.byModel.size){const el=hits.filter(m=>D.byModel.has(m));
    if(el.length===1){pickModel(el[0]);return}
    if(el.length>1){stackPicker(el);return}}
  if(hits.length)modelCard(hits[0])}
function pickModel(m){const idxs=D.byModel.get(m);if(idxs.length===1){choose(idxs[0]);return}
  let p;p=popup({title:m.name,body:`<div class="sub">¿Qué hacer con ${esc(m.name)}?</div>`+idxs.map(i=>`<button class="opt" data-i="${i}">${esc(describe(D.p.options[i],D.p.kind))}</button>`).join(''),foot:[{t:'✕',fn:()=>p.close()}],pos:'bottom'});
  p.el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{p.close();choose(+b.dataset.i)})}
function stackPicker(ms){let p;p=popup({title:'Elige la ficha',body:`<div class="sub">Hay varias fichas aquí.</div>`+ms.map((m,i)=>`<div class="opt" style="cursor:default">${tokSrc(m.name)?`<img src="${tokSrc(m.name)}">`:''}<span style="flex:1">${esc(m.name)} <small>#${m.id}</small></span><button class="btn" data-k="${i}">Elegir</button></div>`).join(''),foot:[{t:'✕',fn:()=>p.close()}],pos:'bottom'});
  p.el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{p.close();pickModel(ms[+b.dataset.k])})}
function modelCard(m){const P=m.P||{};const st=['Mv','F','S','D','A','W','C'].filter(k=>P[k]!==undefined).map(k=>`<span>${k} ${P[k]}</span>`).join('');
  const hs=m.hero?`<span>Poder ${m.might}</span><span>Voluntad ${m.will}</span><span>Destino ${m.fate}</span>`:'';
  const sr=m.sr?Object.keys(m.sr).slice(0,14).join(', '):'';let p;
  p=popup({title:m.name,body:`${tokSrc(m.name)?`<img src="${tokSrc(m.name)}" style="width:64px;float:right">`:''}<div class="statline">${st}<span>Heridas ${m.wounds}</span>${hs}</div><div class="sub">${SIDE[m.side]}${m.prone?' · Tumbado':''}${m.carrying?' · Lleva objeto pesado':''}</div>${sr?`<div style="font-size:.85rem">${esc(sr)}</div>`:''}`,foot:[{t:'Cerrar',fn:()=>p.close()}],pos:'bottom'})}
// ====== Decisiones ======
const KIND={brutalFirst:'Varios Monstruos pueden usar un Ataque de Poder Brutal en este Combate: ¿cuál lo usa primero?',fantasyCaptain:'Elige el Capit\u00e1n que sustituye a este H\u00e9roe',looseOrder:'¡Disparad!: ¿dispara primero el Héroe? (Sí = el Héroe primero; No = primero sus amigos)',strikePassenger:'¿Golpear al pasajero en vez de al jinete?',useMountFate:'¿Gastar un punto de Destino de la montura contra la Herida?',mpDismount:'Merry y Pippin: ¿desmontan de Treebeard?',mpRemount:'Merry y Pippin: ¿vuelven a montar en Treebeard?',pallOfDarkness:'Pall of Darkness: ¿gastar 1 Voluntad?',selectMovingModel:'Elige qué modelo mover',moveAction:'¿Qué hace?',specialStrike:'Golpe especial',heroicDeclare:'Acción heroica',strikeTarget:'Elige objetivo del golpe',weaponMode:'Modo de arma',backAwayDir:'Retirada: elige hacia dónde',fightOrder:'Orden de los combates',castPower:'Lanzar un poder mágico',foresight:'Presagio',pairFights:'Emparejar combates',useMight:'¿Gastar Poder?',useFate:'¿Usar Destino?',shootTarget:'Elige objetivo del disparo',joinFight:'¿Unirse al combate?',cavPart:'Jinete o montura',siegeTarget:'Máquina de asedio: objetivo',attackGate:'¿Atacar la puerta?',attackLadder:'¿Atacar la escala?',lordWestDuel:'Duelo del Señor del Oeste',lordWestWound:'Herida del Señor del Oeste',makeWay:'Dejar paso',pickUp:'¿Recoger el objeto?',ambushReserve:'¿Emboscada?',rerollMove:'¿Repetir la prueba?'};
const MV={passMount:'Subir como pasajero (prueba de Saltar)',passDismount:'Bajar al pasajero',stay:'Quedarse quieto',lieDown:'Tumbarse',dismount:'Desmontar',pushLadder:'Empujar la escala',climbLadder:'Trepar por la escala',dropObj:'Soltar el objeto',passObj:'Pasar el objeto',charge:'Cargar',move:'Mover',standUp:'Levantarse',pushLadder2:'Empujar'};
function describe(o,kind){
  if(o===null||o===undefined)return {selectMovingModel:'Terminar movimiento',moveAction:'Nada',castPower:'No lanzar',heroicDeclare:'Ninguna',specialStrike:'Golpe normal'}[kind]||'Ninguno / no hacer nada';
  if(o===true)return'Sí';if(o===false)return'No';
  if(isNum(o)){if(kind==='foresight')return(o>0?'+':'')+o;if(kind==='useMight')return o?`Gastar ${o} de Poder`:'No gastar';return String(o)}
  if(typeof o==='string')return hum(o);
  if(isModel(o))return`${o.name} (#${o.id}, ${o.wounds} H)`;
  if(typeof o==='object'){let t=MV[o.kind]||(o.kind?hum(o.kind):'');
    if(o.kind==='charge'&&o.target)t=`Cargar contra ${o.target.name||''}`;
    if(o.hero&&o.act)return`${o.hero.name}: ${hum(o.act)}${o.call?' (llamada)':''}`;
    const bits=[];for(const [k,v] of Object.entries(o)){if(k==='kind'||k==='dest'||k==='S')continue;
      if(isModel(v))bits.push(`${hum(k)} ${v.name}`);else if(typeof v==='string'||isNum(v)||typeof v==='boolean')bits.push(`${hum(k)}: ${v===true?'sí':v===false?'no':v}`);else if(v&&isNum(v.x)&&isNum(v.y))bits.push(`(${v.x.toFixed(1)}, ${v.y.toFixed(1)})`)}
    return(t?t+' ':'')+bits.join(' · ')||'Opción'}
  return String(o)}
// ====== Avisos (norma): acción automática → popup con OK ANTES; tirada → tabla + número a sacar, luego los dados ruedan ======
const EVL={wound:'Tirada para herir',shootRoll:'Disparo: tirada para impactar',inTheWay:'En medio',inTheWayCombat:'En medio (disparo a un combate)',courage:'Prueba de Valor',fate:'Tirada de Destino',duel:'Duelo',cast:'Lanzar un Poder',resist:'Resistir un Poder',thrownRider:'Tabla de Jinete Arrojado',cavHit:'¿Jinete o montura?',priorityRoll:'Prioridad',crushingBlow:'Golpe Aplastante (automático)',accursed:'Maldito (automático)',relentlessAdvance:'Avance Implacable (automático)',relentlessCrushed:'Avance Implacable: aplastado (automático)',backAway:'Retirada (automática)',terrorFail:'Terror (automático)',passengerDismount:'Pasajero desmonta',passengerMount:'Pasajero monta',pallOfDarkness:'Pall of Darkness'};
const EXPL={wound:'Se compara la Fuerza del atacante con la Defensa del objetivo en la tabla de Herir.',shootRoll:'Tirada de 1D6 contra el número de Disparo del tirador (modificado por distancia, movimiento y cobertura).',inTheWay:'1D6: con 4+ el modelo estorbando no es alcanzado; con menos recibe el disparo.',courage:'2D6 + Valor del modelo; con 9 o más se supera la prueba.',fate:'1D6 por Punto de Destino gastado: se necesita el número indicado para evitar la Herida.',duel:'Cada bando tira un dado por Ataque; cuenta el mejor dado más la Pelea del modelo.',thrownRider:'1: Derribado (F3 y Tumbado); 2-5: se levanta del polvo (sin hacer nada más ese turno, aunque sí cuenta en el Duelo); 6: salta a la acción.',cast:'2D6 contra el Valor de lanzamiento del Poder.',resist:'Duelo de dados entre quien lanza y quien resiste.',priorityRoll:'El bando con el dado más alto tiene la Prioridad.'};
function ackTable(ev){let h='';
  try{if(ev.e==='wound'){const T=RT.require('/engine/tables').WOUND,Sx=Math.max(1,Math.min(10,ev.str)),Dx=Math.max(1,Math.min(10,ev.def));
      h+=`<div class="sub">Tabla de Herir — fila Fuerza ${ev.str}</div><div style="display:grid;grid-template-columns:repeat(10,1fr);gap:2px;text-align:center;font-size:.8rem;margin:4px 0">`+
        Array.from({length:10},(_,i)=>`<div style="opacity:.6">D${i+1}</div>`).join('')+
        Array.from({length:10},(_,i)=>{const v=T[Sx-1][i];return `<div style="border-radius:6px;padding:3px 0;${i+1===Dx?'background:#c9a24a;font-weight:700;color:#000':'background:#0001'}">${v>6?'–':v+'+'}</div>`}).join('')+`</div>`}}catch(e){}
  const need=ev.need!==undefined&&ev.need!==null?ev.need:null;
  if(need!==null&&ev.e!=='courage')h+=`<div style="font-size:1.05rem;margin:6px 0">Necesitas <b>${need}+</b> en el dado.</div>`;
  if(ev.e==='courage')h+=`<div style="font-size:1.05rem;margin:6px 0">Valor <b>${ev.C}</b>${ev.mod?` ${ev.mod>0?'+':''}${ev.mod}`:''} + 2D6 → necesitas un total de <b>9 o más</b> (te hacen falta <b>${Math.max(2,9-(ev.C||0)-(ev.mod||0))}</b> o más con los dados).</div>`;
  if(ev.e==='wound'&&need!==null&&ev.str!==undefined)h+=`<div class="sub">F${ev.str} contra D${ev.def}</div>`;
  return h}
function presentAck(p){const ev=p.ctx.ev,S=cur.S;const rolls=ev.dice!==undefined&&ev.dice!==null||ev.e==='duel';
  const title=EVL[ev.e]||hum(ev.e);const who=ev.id!==undefined&&ev.id!==null?nmOf(ev.id):'';const tgt=ev.target!==undefined&&ev.target!==null?nmOf(ev.target):'';
  const head=`<div style="margin-bottom:6px">${who?who:''}${tgt?' → '+tgt:''}</div>`;
  const pre=`<div class="sub">${esc(EXPL[ev.e]||(rolls?'Se va a tirar el dado.':'El motor va a hacer esto automáticamente.'))}</div>`+ackTable(ev);
  let pop;const done=()=>{closeAllPops();if(!D||busy)return;const d=D;D=null;cfg.log.push(-1);LS('mesbg_save',JSON.stringify(cfg));advance()};
  const showRoll=()=>{pop.setTitle(title);pop.setBody(head+`<div style="text-align:center;font-size:1.2rem;margin:8px 0">${fmtEv(ev)}</div>`);const ft=pop.el.querySelector('.ft');ft.style.display='flex';ft.innerHTML='';const b=document.createElement('button');b.className='btn';b.textContent='OK';b.onclick=done;ft.appendChild(b)};
  pop=popup({title,body:head+pre,foot:[{t:rolls?'🎲 Tirar':'OK',cls:'btn',fn:()=>{if(rolls)showRoll();else done()}}],pos:'bottom',drag:true,cls:'decision ack'});
  D={p,ack:true,byModel:new Map(),dests:[],list:[],eligible:new Set(),sel:null,pop};draw()}
function present(p){if(p.kind==='ack')return presentAck(p);closeAllPops();const S=cur.S,ctx=p.ctx||{},kind=p.kind;
  D={p,byModel:new Map(),dests:[],list:[],eligible:new Set(),sel:ctx.model&&isModel(ctx.model)?ctx.model:null};
  const add=(m,i)=>{if(!D.byModel.has(m))D.byModel.set(m,[]);D.byModel.get(m).push(i);D.eligible.add(m)};
  p.options.forEach((o,i)=>{
    if(isModel(o))add(o,i);
    else if(o&&o.dest&&isNum(o.dest.x))D.dests.push({x:o.dest.x,y:o.dest.y,i});
    else if(o&&isNum(o.x)&&isNum(o.y)&&!o.P)D.dests.push({x:o.x,y:o.y,i});
    else{D.list.push(i);if(o&&o.target&&isModel(o.target))add(o.target,i)}});
  const sel=D.sel;const head=sel?`<div style="display:flex;gap:8px;align-items:center">${tokSrc(sel.name)?`<img src="${tokSrc(sel.name)}" style="width:44px;height:44px;object-fit:contain">`:''}<div><b>${esc(sel.name)}</b><div class="statline">${['Mv','F','S','D','A','W'].map(k=>`<span>${k} ${sel.P[k]}</span>`).join('')}<span>Heridas ${sel.wounds}</span></div></div></div>`:'';
  const spatial=D.dests.length?`<div class="sub">${D.dests.length>1?'Toca un punto dorado del tablero.':'Toca el punto dorado.'}</div>`:'';
  const modelHint=D.byModel.size&&kind!=='moveAction'?`<div class="sub">Toca una ficha resaltada del tablero o elige abajo.</div>`:'';
  const boardMode=D.dests.length>0||D.byModel.size>3;
  const listBtns=D.list.map(i=>`<button class="opt" data-i="${i}">${esc(describe(p.options[i],kind))}</button>`).join('');
  const modelBtns=kind!=='moveAction'?[...D.byModel.keys()].filter(m=>D.list.every(i=>!(p.options[i]&&p.options[i].target===m))).map(m=>`<button class="opt" data-i="${D.byModel.get(m)[0]}">${tokSrc(m.name)?`<img src="${tokSrc(m.name)}">`:''}${esc(m.name)} <small>#${m.id} · ${m.wounds} H</small></button>`).join(''):'';
  const body=head+spatial+modelHint+(boardMode?'':listBtns)+modelBtns;
  const pop=popup({title:KIND[kind]||hum(kind),body,foot:[],min:true,pos:'bottom',drag:true,cls:'decision'});D.pop=pop;
  if(boardMode&&listBtns){const ft=pop.el.querySelector('.ft');ft.style.display='flex';ft.style.flexWrap='wrap';ft.style.justifyContent='flex-start';ft.innerHTML=listBtns.replace(/class="opt"/g,'class="opt sm"')}
  pop.el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>choose(+b.dataset.i));
  if(boardMode&&(D.byModel.size>3||kind==='moveAction')){pop.el.classList.add('min');pop.el.style.top=Math.max(60,window.innerHeight-(listBtns?190:128))+'px'}
  if(sel){const [x,y]=[sel.pos.x,sel.pos.y];if(Math.hypot(x-view.cx,y-view.cy)>(Math.min(cv.width,cv.height)/DPR/2/view.k)*0.8){view.cx=x;view.cy=y;}}
  draw()}
function choose(i){if(!D||busy)return;const p=D.p;D=null;closeAllPops();cfg.log.push(i);LS('mesbg_save',JSON.stringify(cfg));advance()}
// ====== Bucle de partida ======
const tick=()=>new Promise(r=>setTimeout(r,25));
async function advance(){busy=true;$('busy').style.display='block';await tick();
  try{RT=newRuntime();const prev=cur&&cur.S?cur.S.events.length:0;const t0=performance.now();
    const rn=RT.require('/ui/runner');const c2=Object.assign({},cfg);if(!cfg.human)c2.turns=specTurn;cur=rn.run(RT,c2);cur.ms=performance.now()-t0;
    busy=false;$('busy').style.display='none';handle()}
  catch(e){busy=false;$('busy').style.display='none';console.error(e);popup({title:'Error del motor',body:`<div class="err">${esc(e.message||e)}</div><div class="sub">Puedes deshacer la última decisión o volver al menú.</div>`,foot:[{t:'Deshacer',fn:()=>{closeAllPops();undo()}},{t:'Menú',fn:()=>{closeAllPops();menu()}}],pos:'top'})}}
function handle(){const S=cur.S;fit0();draw();
  const ev=seenEv===null?[]:S.events.slice(seenEv);
  if(cur.pending){const p=cur.pending;const quiet=ev.filter(e=>e.e!=='foresight'&&!(p.kind==='ack'&&e===p.ctx.ev));present(p);if(quiet.length){showReport(quiet,'Lo que ha pasado')}seenEv=S.events.length;return}
  seenEv=S.events.length;
  if(!cfg.human){const last=specTurn>=cfg.turns||cur.winner;spec(ev,last);return}
  end()}
let fitted=false;function fit0(){if(!fitted){fit();fitted=true}}
function spec(ev,last){showReport(ev,`Turno ${specTurn}`);if(!last){const b=popup({title:'Modo espectador',body:'<div class="sub">La IA juega ambos bandos.</div>',foot:[{t:'Siguiente turno',cls:'btn',fn:()=>{closeAllPops();specTurn++;advance()}}],pos:'bottom'})}else end()}
function end(){if(cfg&&cfg.book)return bookEnd();const S=cur.S;let w=cur.winner,txt='';let vp='';try{if(S.scenario){const r=RT.M.winner(S);if(r){vp=r.vp?`Puntos de victoria: Buenos ${r.vp.good||0} – Malvados ${r.vp.evil||0}`:'';if(w==='draw'&&r.side&&r.side!=='draw')w=r.side}}}catch(e){}
  txt=w==='good'?'¡Ganan los Buenos!':w==='evil'?'¡Ganan los Malvados!':'Empate';
  const cas=S.casualties||{};LS('mesbg_save',null);
  let p;p=popup({title:'Fin de la partida',body:`<div style="font-size:1.3rem;font-weight:700;margin-bottom:6px">${txt}</div><div class="sub">${vp}</div><div>Bajas: Buenos ${cas.good||0} · Malvados ${cas.evil||0}</div>`,foot:[{t:'Informe',fn:()=>showReport(S.events,'Informe completo')},{t:'Menú',cls:'btn',fn:()=>{p.close();toMenu()}}],pos:'top'})}
function startGame(resume){if(cfg)cfg.v=2;closeAllPops();show('game');fitted=false;seenEv=resume?null:0;specTurn=1;if(!resume)LS('mesbg_save',JSON.stringify(cfg));cur=null;resize();advance()}
function undo(){if(!cfg||!cfg.log.length){toast('Nada que deshacer');return}while(cfg.log.length&&cfg.log[cfg.log.length-1]===-1)cfg.log.pop();cfg.log.pop();while(cfg.log.length&&cfg.log[cfg.log.length-1]===-1)cfg.log.pop();closeAllPops();seenEv=null;D=null;LS('mesbg_save',JSON.stringify(cfg));advance()}
function toMenu(){closeAllPops();D=null;cur=null;show('cover')}
function menu(){let p;p=popup({title:'Menú',body:'',foot:[],pos:'top'});const bd=p.el.querySelector('.bd');
  const add=(t,fn,cls)=>{const b=document.createElement('button');b.className='opt '+(cls||'');b.textContent=t;b.onclick=()=>{p.close();fn()};bd.appendChild(b)};
  add('Informe completo',()=>showReport(cur?cur.S.events:[],'Informe completo'));add('Deshacer última decisión',undo);add('Encuadrar tablero',fit);
  add('Abandonar y volver a la portada',()=>{LS('mesbg_save',JSON.stringify(cfg));toMenu();$('bCont').style.display='';$('bCont').onclick=()=>{startGame(true)}});
  const f=document.createElement('div');f.className='sub';f.textContent='Versión '+BUILD;bd.appendChild(f);const g=document.createElement('div');g.className='sub';g.textContent='Miniaturas 3D: '+(typeof MINI==='undefined'?'—':MINI.ready?'cargadas ('+MINI.tpl.size+' modelos en uso)':MINI.fail?'ERROR '+(MINI.err||''):'cargando…')+(MINI&&MINI.err&&MINI.ready?' · aviso: '+MINI.err:'');bd.appendChild(g)}
$('bUndo').onclick=undo;$('bMenu').onclick=menu;$('bLog').onclick=()=>showReport(cur?cur.S.events:[],'Informe completo');
resize();
// ====== Escenarios del libro y campañas (libros 14-17 + Fantasy Fellowship) ======
const CAMPS=[
  {k:'free',t:'Escenario suelto',sub:'Cualquiera de los 130 escenarios impresos'},
  {k:'gondor',t:'Gondor at War',sub:'25 escenarios · libro 14',mod:'/engine/campaign14',mk:()=>({results:{}})},
  {k:'rohan',t:'War in Rohan',sub:'18 escenarios · libro 15',mod:'/engine/campaign15',mk:()=>({kind:'rohan',results:{}})},
  {k:'north',t:'Defence of the North',sub:'18 escenarios · libro 16',mod:'/engine/campaign16',mk:()=>({kind:'north',results:{}})},
  {k:'journey',t:'Journey of the Ringbearer',sub:'27 escenarios · libro 17',mod:'/engine/campaign17',mk:()=>({kind:'journey',results:{}})},
  {k:'fantasy',t:'Fantasy Fellowship',sub:'Tu propia Comunidad (750 pts) · 23 escenarios · libro 17'}];
let BK=null;
const campSave=(k,C)=>LS('mesbg_camp_'+k,C?JSON.stringify(C):null);
const campLoad=k=>{try{const v=LS('mesbg_camp_'+k);return v?JSON.parse(v):null}catch(e){return null}};
const scnName=id=>{try{const sc=rt0().require('/engine/scenarios').SC[id];return sc?sc.name:hum(id)}catch(e){return hum(id)}};
const fanMod=()=>rt0().require('/engine/fantasy');
const miniMod=()=>rt0().require('/engine/miniauto');
const campOrder=k=>{const c=CAMPS.find(x=>x.k===k);if(k==='fantasy')return fanMod().CAMPAIGN.map(e=>({id:e.id,n:e.n,rest:e.rest}));return rt0().require(c.mod).ORDER.map(e=>({id:e.id,n:e.n,name:e.name,rest:e.rest,mini:!!miniMod().IDS[e.id]}))};
const resTxt=r=>r==='good'?'Ganaron los Buenos':r==='evil'?'Ganaron los Malvados':r==='draw'?'Empate':'';
function bookInit(){if(BK)return;BK={tab:'free',side:'good',level:'medio',scn:'celebrant',seed:(Math.random()*1e6)|0};for(const c of CAMPS)if(c.k!=='free'&&c.k!=='fantasy'){BK[c.k]=campLoad(c.k)}BK.fantasy=campLoad('fantasy');BK.fsel=null}
function bookRender(){bookInit();const el=$('bookIn'),B=BK,tab=CAMPS.find(c=>c.k===B.tab);
  const seg=(id,vals,cur)=>`<div class="seg" id="${id}">${vals.map(([v,t])=>`<button data-v="${v}" class="${cur===v?'on':''}">${t}</button>`).join('')}</div>`;
  let h=`<div style="display:flex;align-items:center;gap:10px"><button class="btn ghost" id="bBookBack">‹ Portada</button><h2 style="color:var(--gold);margin:6px 0;flex:1">Escenarios y campañas</h2></div>
  <div class="card"><div class="tabsx">${CAMPS.map(c=>`<button class="opt ${B.tab===c.k?'on':''}" data-tab="${c.k}" style="display:block;width:100%;text-align:left;margin:4px 0;${B.tab===c.k?'background:var(--gold);color:var(--ink)':''}"><b>${esc(c.t)}</b><br><small>${esc(c.sub)}${c.k!=='free'&&B[c.k]&&c.k!=='fantasy'?' · '+Object.keys(B[c.k].results||{}).length+' jugados':''}</small></button>`).join('')}</div></div>
  <div class="card"><h3>Tu bando</h3>${seg('bkSide',[['good','Buenos'],['evil','Malvados'],['watch','Espectador']],B.side)}
  <h3 style="margin-top:10px">Dificultad de la IA</h3>${seg('bkLevel',[['facil','Fácil'],['medio','Medio'],['dificil','Difícil']],B.level)}</div>`;
  if(B.tab==='free'){const X=rt0().require('/engine/scenarios'),ids=Object.keys(X.SC).filter(id=>X.PART[id]).sort((a,b)=>X.SC[a].name.localeCompare(X.SC[b].name));
    h+=`<div class="card"><h3>Escenario</h3><select id="bkScn">${ids.map(id=>`<option value="${id}" ${B.scn===id?'selected':''}>${esc(X.SC[id].name)}</option>`).join('')}</select>
    <div class="sub" style="margin-top:6px">Participantes, despliegue y reglas especiales: los impresos en el libro.</div></div>
    <div class="sticky"><button class="btn big" id="bkGo">Jugar escenario</button></div>`}
  else if(B.tab==='fantasy')h+=fanRender();
  else h+=campRender(B.tab);
  el.innerHTML=h;bookWire()}
function campRender(k){const B=BK,C=B[k];const ord=campOrder(k);
  if(!C)return `<div class="card"><h3>${esc(CAMPS.find(c=>c.k===k).t)}</h3><div class="sub">El resultado de cada escenario da un bonus o una penalización en los siguientes. Tu progreso se guarda en este dispositivo.</div><div style="margin-top:10px"><button class="btn big" id="bkNew">Empezar campaña</button></div></div>`;
  const done=id=>C.results&&C.results[id];const next=ord.find(o=>!done(o.id));
  return `<div class="card"><h3>${esc(CAMPS.find(c=>c.k===k).t)}</h3><div class="sub">${next?'Siguiente: <b>'+esc(next.name||scnName(next.id))+'</b>':'Campaña terminada'}</div>
    ${ord.map(o=>{const r=done(o.id),nm=o.name||scnName(o.id);return `<div class="unit" style="align-items:center"><span class="n" style="flex:1">${o.n}. ${esc(nm)}${o.mini?' <small style="color:var(--mut)">· minijuego (lo resuelve la IA)</small>':''}${r?`<br><small style="color:var(--gold)">${resTxt(r)}</small>`:''}</span><button class="btn ${next&&next.id===o.id?'':'ghost'}" data-play="${o.id}">${r?'Repetir':next&&next.id===o.id?'Jugar':'Jugar'}</button></div>`}).join('')}
    ${k==='journey'&&C.heroes&&Object.keys(C.heroes).length?`<div style="margin-top:10px"><b>Héroes de la Comunidad</b>${Object.values(C.heroes).map(h=>`<div class="unit"><span class="n" style="flex:1">${esc(h.name)}${h.state==='dead'?' ☠':h.state==='wounded'?' (herido)':''}<br><small style="color:var(--mut)">Poder ${h.might}/${h.maxMight} · Voluntad ${h.will}/${h.maxWill} · Destino ${h.fate}/${h.maxFate} · Heridas ${h.wounds}/${h.maxWounds}</small></span></div>`).join('')}</div>`:''}
    <div style="margin-top:10px"><button class="btn ghost" id="bkReset">Reiniciar campaña</button></div></div>`}
// ---- Fantasy Fellowship ----
const HERO_CACHE={};
function fanHeroes(){if(HERO_CACHE.l)return HERO_CACHE.l;const F=fanMod(),AR=rt0().AR,set=new Set();
  for(const l of rt0().armyLists()){if(alignOf(l.army)!=='good')continue;for(const u of RS().unitsOf(rt0(),l.army))if(u.hero)set.add(u.name)}
  const out=[...set].filter(n=>{try{const p=AR.find(n);return p&&(p.kw||[]).includes('Infantry')&&F.sideOf(n)==='good'&&!F.BANNED.some(b=>b.toLowerCase()===n.toLowerCase())}catch(e){return false}}).sort((a,b)=>a.localeCompare(b));
  return HERO_CACHE.l=out}
function fanSel(){const B=BK;if(!B.fsel)B.fsel={ringbearer:{name:'Frodo Baggins',gear:[]},companion:{name:'Hamfast Gaffer Gamgee',gear:[]},members:[3,4,5,6,7,8,9].map(s=>({slot:s,name:''}))};return B.fsel}
const SUGG={ringbearer:{name:'Bilbo Baggins (The Shire)',gear:[]},companion:{name:'Hamfast Gaffer Gamgee',gear:[]},members:[{slot:3,name:'Barliman Butterbur'},{slot:4,name:'Paladin Took'},{slot:5,name:'Gandalf the Grey'},{slot:6,name:'Aragorn - Strider',gear:['Bow']},{slot:7,name:'Elladan & Elrohir',gear:['Elf bows']},{slot:9,name:'Halbarad',gear:['Banner of Arwen Evenstar']}]};
function fanRender(){const B=BK,F=fanMod(),C=B.fantasy;
  if(C){const ord=F.CAMPAIGN,e=ord[C.idx];const hs=[...new Set(Object.values(C.heroes))];
    return `<div class="card"><h3>Fantasy Fellowship</h3><div class="sub">${C.ended?(C.ended==='good'?'¡Campaña ganada por los Buenos!':'La campaña ha terminado: ganan los Malvados'):'Escenario '+(C.idx+1)+' de '+ord.length+': <b>'+esc(scnName(e.id))+'</b>'+(e.rest?' · descanso: '+esc(e.rest.name):'')}</div>
      <div style="margin:8px 0">${hs.map(h=>`<div class="unit"><span class="n" style="flex:1">${esc(h.name)}${h.dead?' ☠':h.absent?' (ausente)':''}<br><small style="color:var(--mut)">Poder ${h.might}/${h.maxMight} · Voluntad ${h.will}/${h.maxWill} · Destino ${h.fate}/${h.maxFate} · Heridas ${h.wounds}/${h.maxWounds}</small></span></div>`).join('')}</div>
      ${ord.map((x,i)=>`<div class="unit" style="align-items:center"><span class="n" style="flex:1">${i+1}. ${esc(scnName(x.id))}${C.results[x.id]?`<br><small style="color:var(--gold)">${resTxt(C.results[x.id])}</small>`:''}</span>${!C.ended&&i===C.idx?'<button class="btn" data-play="'+x.id+'">Jugar</button>':''}</div>`).join('')}
      <div style="margin-top:10px"><button class="btn ghost" id="bkReset">Abandonar y crear otra Comunidad</button></div></div>`}
  const sel=fanSel(),all=fanHeroes(),v=F.validate({ringbearer:sel.ringbearer,companion:sel.companion,members:sel.members.filter(m=>m.name).map(m=>m.gear&&m.gear.length?m:{slot:m.slot,name:m.name})});const optsOf=n=>{try{return((rt0().AR.find(String(n).split('&')[0].trim())||{}).options||[])}catch(e){return[]}};
  const heroSel=(id,cur,list,blank)=>`<select data-fh="${id}">${blank?'<option value="">— vacío —</option>':''}${list.map(n=>`<option ${n===cur?'selected':''}>${esc(n)}</option>`).join('')}</select>`;
  const gear=(id,o)=>{const op=optsOf(o.name);return op.length?`<details><summary>Equipo</summary>${op.map(x=>`<label style="display:block"><input type="checkbox" data-fg="${id}" value="${esc(x.name)}" ${(o.gear||[]).includes(x.name)?'checked':''}> ${esc(x.name)} <small>(${x.pts||0} pts)</small></label>`).join('')}</details>`:''};
  const names={3:'Merry (plaza 3)',4:'Pippin (plaza 4)',5:'Gandalf (plaza 5)',6:'Aragorn (plaza 6)',7:'Legolas (plaza 7)',8:'Gimli (plaza 8)',9:'Boromir (plaza 9)'};
  return `<div class="card"><h3>Tu Comunidad Fantástica</h3><div class="sub">Máximo 750 puntos. Elige al Portador del Anillo, su compañero y los demás miembros; los Viajeros (Frodo, Sam, Merry, Pippin) pueden reservarse para ellos.</div>
    <div style="margin:8px 0"><button class="btn ghost" id="fanSugg">Usar la Comunidad de ejemplo del libro</button></div>
    <div class="unit" style="flex-direction:column;align-items:stretch"><b>Portador del Anillo</b>${heroSel('rb',sel.ringbearer.name,F.RINGBEARERS)}</div>
    <div class="unit" style="flex-direction:column;align-items:stretch"><b>Compañero del Portador</b>${heroSel('cp',sel.companion.name,all)}${gear('cp',sel.companion)}</div>
    ${sel.members.filter(m=>!(m.slot===8&&sel.members.find(x=>x.slot===7&&x.name&&F.isPair(x.name)))).map(m=>`<div class="unit" style="flex-direction:column;align-items:stretch"><b>${names[m.slot]||'Plaza '+m.slot}</b>${heroSel('m'+m.slot,m.name,m.slot===5?F.WIZARDS:all,true)}${m.name?gear('m'+m.slot,m):''}</div>`).join('')}
    <div style="margin:8px 0"><b>${v.points} / 750 pts</b></div>${v.errors.length?`<div class="err">${v.errors.map(esc).join('<br>')}</div>`:'<div class="sub" style="color:var(--gold)">Comunidad válida</div>'}</div>
    <div class="sticky"><button class="btn big" id="fanStart" ${v.ok?'':'style="opacity:.5"'}>Empezar campaña</button></div>`}
function fanFromUi(el){const sel=fanSel(),F=fanMod();
  el.querySelectorAll('[data-fh]').forEach(s=>s.onchange=()=>{const id=s.dataset.fh,n=s.value;if(id==='rb'){sel.ringbearer={name:n,gear:[]}}else if(id==='cp'){sel.companion={name:n,gear:[]}}else{const sl=+id.slice(1);const m=sel.members.find(x=>x.slot===sl);m.name=n;m.gear=[];if(sl===7&&n&&F.isPair(n)){const m8=sel.members.find(x=>x.slot===8);if(m8){m8.name='';m8.gear=[]}}}bookRender()});
  el.querySelectorAll('[data-fg]').forEach(c=>c.onchange=()=>{const id=c.dataset.fg,tgt=id==='cp'?sel.companion:sel.members.find(x=>x.slot===+id.slice(1));const g=new Set(tgt.gear||[]);if(c.checked)g.add(c.value);else g.delete(c.value);tgt.gear=[...g];bookRender()})}
function fanStart(){const F=fanMod(),sel=fanSel();const m2=sel.members.filter(m=>m.name).map(m=>m.gear&&m.gear.length?m:{slot:m.slot,name:m.name});
  const full={ringbearer:sel.ringbearer,companion:sel.companion,members:m2};const v=F.validate(full);if(!v.ok){toast('Corrige la Comunidad (avisos en rojo)');return}
  BK.fantasy=F.newCampaign(full);campSave('fantasy',BK.fantasy);bookRender()}
function bookWire(){const el=$('bookIn'),B=BK;
  $('bBookBack').onclick=()=>show('cover');
  el.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{B.tab=b.dataset.tab;bookRender()});
  el.querySelectorAll('#bkSide button').forEach(b=>b.onclick=()=>{B.side=b.dataset.v;bookRender()});
  el.querySelectorAll('#bkLevel button').forEach(b=>b.onclick=()=>{B.level=b.dataset.v;bookRender()});
  const sc=$('bkScn');if(sc)sc.onchange=e=>{B.scn=e.target.value};
  const go=$('bkGo');if(go)go.onclick=()=>bookPlay(B.scn,null,null);
  const nw=$('bkNew');if(nw)nw.onclick=()=>{const c=CAMPS.find(x=>x.k===B.tab);B[B.tab]=c.mk();campSave(B.tab,B[B.tab]);bookRender()};
  const rs=$('bkReset');if(rs)rs.onclick=()=>{if(B.tab==='fantasy'){B.fantasy=null;campSave('fantasy',null)}else{B[B.tab]=null;campSave(B.tab,null)}bookRender()};
  el.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>bookPlay(b.dataset.play,B.tab,B.tab==='fantasy'?B.fantasy:B[B.tab]));
  if(B.tab==='fantasy'){fanFromUi(el);const sg=$('fanSugg');if(sg)sg.onclick=()=>{BK.fsel=JSON.parse(JSON.stringify(Object.assign({},SUGG,{members:[3,4,5,6,7,8,9].map(s=>SUGG.members.find(m=>m.slot===s)||{slot:s,name:''})})));bookRender()};const fs=$('fanStart');if(fs)fs.onclick=fanStart}}
// Jugar un escenario (suelto o de campaña). Los minijuegos de campaña los resuelve la IA con aviso.
function bookPlay(id,ck,C){const B=BK,mini=ck&&miniMod().IDS[id];
  if(mini){if(B.side==='watch'||!B.side){const w=miniMod().resolve(id,C,(Math.random()*1e6)|0);miniEnd(id,ck,C,w,'Este minijuego de la campa\u00f1a lo juega la IA por los dos bandos.');return}
    miniHuman(id,ck,C,B.side,(Math.random()*1e6)|0);return}
  cfg={v:2,seed:B.seed=(Math.random()*1e6)|0,human:B.side==='watch'?null:B.side,level:B.level,book:{id,ck:ck||null,campaign:C||null},turns:12,log:[]};startGame(false)}
// Minijuegos de campaña con jugador humano: se reproduce desde el principio con las respuestas dadas; cada decisión del humano sale como popup con el estado y las tiradas nuevas
function miniEnd(id,ck,C,w,intro,log){const lg=log&&log.length?`<div class="sub" style="max-height:30vh;overflow:auto;margin:6px 0">${log.map(esc).join('<br>')}</div>`:'';
  const p=popup({title:'Minijuego: '+miniMod().IDS[id].name,body:`<div class="sub">${intro}</div>${lg}<div style="font-size:1.2rem;font-weight:700;margin:8px 0">${w==='good'?'Ganan los Buenos':w==='evil'?'Ganan los Malvados':'Empate'}</div>`,foot:[{t:'Aceptar',cls:'btn',fn:()=>{p.close();C.results[id]=w;campSave(ck,C);bookRender()}}],pos:'top'})}
function miniHuman(id,ck,C,side,seed){const MH=rt0().require('/engine/minihuman'),ans={a:[],seen:0};
  const step=()=>{let r;try{r=MH.run(id,JSON.parse(JSON.stringify(C)),seed,side,ans)}catch(e){console.error(e);const w=miniMod().resolve(id,C,seed);miniEnd(id,ck,C,w,'No se pudo abrir el minijuego interactivo; lo resuelve la IA.');return}
    if(r.winner){miniEnd(id,ck,C,r.winner,'Fin del minijuego. '+esc(r.view||''),r.log);return}
    const q=r.ask;const lg=q.log.length?`<div class="sub" style="max-height:26vh;overflow:auto;margin:6px 0;text-align:left">${q.log.map(esc).join('<br>')}</div>`:'';
    const p=popup({title:'Minijuego: '+miniMod().IDS[id].name,body:`<div style="font-weight:700">${esc(q.title)}</div><div class="sub" style="margin:4px 0">${esc(q.view)}</div>${lg}`,foot:[],pos:'top'});
    const ft=p.el.querySelector('.ft');ft.style.display='flex';ft.style.flexWrap='wrap';ft.style.maxHeight='34vh';ft.style.overflow='auto';
    q.labels.forEach((t,idx)=>{const b=document.createElement('button');b.className='btn';b.textContent=t;b.onclick=()=>{p.close();ans.a.push(idx);ans.seen=q.logLen;step()};ft.appendChild(b)})};
  step()}
// Fin de partida de un escenario del libro: resultado, registro en la campaña y (Fantasy) heridas y recuperación
function bookEnd(){const S=cur.S,rn=RT.require('/ui/runner');let r;try{r=rn.bookResult(S)}catch(e){r={winner:cur.winner||'draw'}}
  const w=r&&r.winner||'draw';const bk=cfg.book,ck=bk.ck,C=bk.campaign;LS('mesbg_save',null);
  const txt=w==='good'?'¡Ganan los Buenos!':w==='evil'?'¡Ganan los Malvados!':'Empate',cas=S.casualties||{};
  const detail=r&&r.vp?`Puntos de victoria: Buenos ${r.vp.good||0} – Malvados ${r.vp.evil||0}`:'';
  const back=()=>{closeAllPops();D=null;cur=null;bookInit();BK.tab=ck||'free';bookRender();show('book')};
  const fin=(extra)=>{const p=popup({title:'Fin del escenario',body:`<div style="font-size:1.3rem;font-weight:700;margin-bottom:6px">${txt}</div><div class="sub">${esc(scnName(bk.id))}</div><div class="sub">${detail}</div><div>Bajas: Buenos ${cas.good||0} · Malvados ${cas.evil||0}</div>${extra||''}`,foot:[{t:'Informe',fn:()=>showReport(S.events,'Informe completo')},{t:ck?'A la campaña':'Escenarios',cls:'btn',fn:()=>{p.close();back()}}],pos:'top'})};
  if(!ck||!C){fin();return}
  if(ck==='journey'){journeyEnd(S,w,C,fin);return}
  if(ck!=='fantasy'){C.results[bk.id]=w;campSave(ck,C);BK[ck]=C;fin('<div class="sub" style="margin-top:6px">Resultado guardado en la campaña.</div>');return}
  fanEnd(S,w,C,fin)}
function fanEnd(S,w,C0,fin){const F=fanMod();const heroes=[...new Set(Object.values(C0.heroes))].filter(h=>!h.dead&&!h.absent);
  const bySlot={};for(const m of S.models)if(m.fantasySlot)bySlot[m.fantasySlot]=m;
  const fallen=[],state={};for(const [sl,m] of Object.entries(bySlot)){if(!m.alive)fallen.push(+sl);state[sl]={might:m.might,will:m.will,fate:m.fate,wounds:Math.max(0,m.wounds)}}
  const survivors=heroes.filter(h=>h.slots.some(s=>bySlot[s]&&bySlot[s].alive));
  const ask=(done)=>{if(!survivors.length)return done(null,null);
    const opt=`<option value="">Ninguno</option>`+survivors.map(h=>`<option value="${h.slot}">${esc(h.name)}</option>`).join('');
    const p=popup({title:'Fin del escenario: honores',body:`<div class="sub">Si algún Compañero destacó, elige quién fue el Valiente Compañero y el Tonto de Took (opcional).</div><label style="display:block;margin:8px 0">Valiente Compañero<select id="fnBr">${opt}</select></label><label style="display:block;margin:8px 0">Tonto de Took<select id="fnFool">${opt}</select></label>`,foot:[{t:'Continuar',cls:'btn',fn:()=>{const b=p.el.querySelector('#fnBr').value,f=p.el.querySelector('#fnFool').value;p.close();done(b?+b:null,f?+f:null)}}],pos:'top'})};
  ask((bravest,fool)=>{const ans=[];const seed=(cfg.seed*7919+C0.idx)|0;
    const attempt=()=>{const C=JSON.parse(JSON.stringify(C0));const rng=mulberry2(seed);let i=0;
      const decide=(k,c,o)=>{if(i<ans.length)return o[ans[i++]];throw{ask:{k,c,o}}};
      try{const rep=F.afterGame(C,{goodWon:w==='good',fallen,state,bravest,fool,survivors:survivors.map(h=>h.slot)},rng,decide);return{C,rep}}catch(e){if(e&&e.ask)return{q:e.ask};throw e}};
    const step=()=>{const a=attempt();if(a.q){const q=a.q,lbl={injuryMight:'Tabla de heridas: ¿gastar 1 de Poder para mejorar la tirada?',recoverReroll:'Recuperación: ¿repetir la tirada?',recoverPoints:'Recuperación: puntos a repartir'}[q.k]||q.k;
        const hn=q.c&&q.c.hero?(q.c.hero.name||q.c.hero):'';const extra=q.k==='recoverPoints'?` en ${({wounds:'Heridas',might:'Poder',will:'Voluntad',fate:'Destino'})[q.c.key]||q.c.key} (quedan ${q.c.left}, hueco ${q.c.gap})`:q.c&&q.c.roll!=null?` (tirada ${q.c.roll})`:'';
        const p=popup({title:'Fantasy Fellowship',body:`<div style="font-weight:700">${esc(lbl)}</div><div class="sub">${esc(hn)}${esc(extra)}</div>`,foot:[],pos:'top'});const ft=p.el.querySelector('.ft');ft.style.display='flex';
        q.o.forEach((o,idx)=>{const b=document.createElement('button');b.className='btn';b.textContent=typeof o==='boolean'?(o?'Sí':'No'):String(o);b.onclick=()=>{p.close();ans.push(idx);step()};ft.appendChild(b)});return}
      BK.fantasy=a.C;campSave('fantasy',a.C);const rep=a.rep;
      const ln=[];for(const [s,r] of Object.entries(rep.injuries||{}))ln.push(`${esc(a.C.heroes[s].name)}: ${esc(r.result)}`);
      if(rep.boromirDoomed)ln.push('Boromir muere tras Amon Hen');if(rep.gandalfFalls)ln.push('Gandalf cae en el Puente: ausente hasta Éomer\'s Return');if(rep.gandalfReturns)ln.push('Gandalf regresa restaurado');if(rep.rest)ln.push('Punto de descanso: '+esc(rep.rest));if(rep.ended)ln.push(rep.ended==='good'?'¡Campaña completada!':'La campaña termina: ganan los Malvados');
      fin(ln.length?'<div style="margin-top:8px">'+ln.join('<br>')+'</div>':'')};
    step()})}
// Campa\u00f1a del Viaje [17-p69-70]: estado de los H\u00e9roes, Tabla de Heridas, Valiente Compa\u00f1ero, Tonto de Took y Puntos de Descanso (decisiones por popup; el resto se repite desde la semilla)
function journeyEnd(S,w,C0,fin){const J=RT.require('/engine/campaign17');
  const models=S.models.filter(m=>m.side==='good'&&m.hero&&!m.isMount&&!m.noCount).map(m=>({name:m.name,alive:!!m.alive,exited:!!m.exited,reserve:!!m.reserve&&!m.alive&&!m.exited,might:m.might,will:m.will,fate:m.fate,wounds:Math.max(0,m.wounds)}));
  const survivors=models.filter(m=>(m.alive||m.exited)&&!m.reserve);
  const ask=(done)=>{if(!survivors.length||J.NOHONOURS)return done(null,null);
    const opt=`<option value="">Ninguno</option>`+survivors.map(m=>`<option value="${esc(m.name)}">${esc(m.name)}</option>`).join('');
    const p=popup({title:'Fin del escenario: honores',body:`<div class="sub">Si alg\u00fan Compa\u00f1ero destac\u00f3, elige al Valiente Compa\u00f1ero y al Tonto de Took (opcional).</div><label style="display:block;margin:8px 0">Valiente Compa\u00f1ero<select id="jnBr">${opt}</select></label><label style="display:block;margin:8px 0">Tonto de Took<select id="jnFool">${opt}</select></label>`,foot:[{t:'Continuar',cls:'btn',fn:()=>{const b=p.el.querySelector('#jnBr').value,f=p.el.querySelector('#jnFool').value;p.close();done(b||null,(f&&f!==b)?f:null)}}],pos:'top'})};
  ask((bravest,fool)=>{const ans=[];const seed=(cfg.seed*7919+Object.keys(C0.results||{}).length)|0;
    const attempt=()=>{const C=JSON.parse(JSON.stringify(C0));const rng=mulberry2(seed);let i=0;
      const decide=(k,c,o)=>{if(i<ans.length)return o[ans[i++]];throw{ask:{k,c,o}}};
      try{const rep=J.afterScenario(C,{id:cfg.book.id,goodWon:w==='good',draw:w==='draw',models,bravest,fool},rng,decide);return{C,rep}}catch(e){if(e&&e.ask)return{q:e.ask};throw e}};
    const step=()=>{const a=attempt();if(a.q){const q=a.q,lbl={injuryMight:'Tabla de heridas: \u00bfgastar 1 de Poder para mejorar la tirada?',recoverReroll:'Recuperaci\u00f3n: \u00bfrepetir la tirada?',recoverPoints:'Recuperaci\u00f3n: puntos a repartir'}[q.k]||q.k;
        const hn=q.c&&(q.c.name||(q.c.hero&&q.c.hero.name))||'';const extra=q.k==='recoverPoints'?` en ${({wounds:'Heridas',might:'Poder',will:'Voluntad',fate:'Destino'})[q.c.key]||q.c.key} (quedan ${q.c.left}, hueco ${q.c.gap})`:q.c&&q.c.roll!=null?` (tirada ${q.c.roll})`:'';
        const p=popup({title:'Campa\u00f1a del Viaje',body:`<div style="font-weight:700">${esc(lbl)}</div><div class="sub">${esc(hn)}${esc(extra)}</div>`,foot:[],pos:'top'});const ft=p.el.querySelector('.ft');ft.style.display='flex';
        q.o.forEach((o,idx)=>{const b=document.createElement('button');b.className='btn';b.textContent=typeof o==='boolean'?(o?'S\u00ed':'No'):String(o);b.onclick=()=>{p.close();ans.push(idx);step()};ft.appendChild(b)});return}
      BK.journey=a.C;campSave('journey',a.C);const rep=a.rep;const ln=[];
      for(const [n,r] of Object.entries(rep.injuries||{}))ln.push(`${esc(n)}: ${esc(({dead:'muere',wounded:'herido',recovered:'recuperado'})[r.result]||r.result)}`);
      if(rep.rest)ln.push('Punto de descanso: '+esc(rep.rest));if(rep.ended)ln.push('Frodo ha ca\u00eddo: la campa\u00f1a termina y Tierra Media cae en la oscuridad');
      fin(ln.length?'<div style="margin-top:8px">'+ln.join('<br>')+'</div>':'<div class="sub" style="margin-top:6px">Resultado y estado de los H\u00e9roes guardados en la campa\u00f1a.</div>')};
    step()})}
const mulberry2=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
$('bBook').onclick=()=>{bookRender();show('book')};
// ====== Actualización automática (GitHub Pages + service worker) ======
try{if('serviceWorker' in navigator&&location.protocol.startsWith('http')){navigator.serviceWorker.register('sw.js').then(reg=>{
  const ask=w=>{$('upd').style.display='flex';$('updBtn').onclick=()=>{w.postMessage('skip');};};
  if(reg.waiting)ask(reg.waiting);reg.addEventListener('updatefound',()=>{const n=reg.installing;n&&n.addEventListener('statechange',()=>{if(n.state==='installed'&&navigator.serviceWorker.controller)ask(n)})});
  navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload());reg.update&&setInterval(()=>reg.update(),60000)}).catch(()=>{})}}catch(e){}
window.MESBG_TEST={onTap,w2s,get view(){return view},get cfg(){return cfg},get cur(){return cur},get D(){return D},choose,advance,undo,startGame,setCfg:c=>{cfg=c}};

// Aviso visible si las miniaturas 3D no cargan (así se ve el motivo sin abrir el menú)
function miniBanner(){let el=document.getElementById('miniBanner');if(typeof MINI==='undefined'||MINI.ready){if(el)el.remove();return}
  if(!MINI.fail)return;if(!el){el=document.createElement('div');el.id='miniBanner';el.style.cssText='position:fixed;left:8px;right:8px;top:44px;z-index:30;background:#5a231cee;color:#fff;padding:8px 12px;border-radius:12px;font:13px sans-serif';document.body.appendChild(el)}
  el.textContent='Miniaturas 3D sin cargar: '+(MINI.err||'error')+' · reintentando…'}
