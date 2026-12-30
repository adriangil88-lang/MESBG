'use strict';
// Poderes Mágicos [01-p94..p102]. install(H) recibe utilidades del motor para evitar dependencia circular.
const G=require('./geom');
function install(H){
  const AB=require('./armybonus');
  const {S_alive,enemies,mightBoost,inflictWound,rollToWound,hurt,hit3,engagedWith,isEngaged,thrownRider}=H;
  const dist=G.dist;
  // Definición de los poderes: tgt = 'enemy'|'friend'|'self'|'allEnemies'|'selfOrFriend3'; dur; range por defecto 12" (la ficha puede fijarlo)
  const POW={
    'Black Dart':{tgt:'enemy',dur:'instant'},'Banishment':{tgt:'enemy',dur:'instant',filter:x=>(x.kw&&x.kw.includes('Spirit'))||!!x.spiritTarget},'Chill Soul':{tgt:'enemy',dur:'instant'},'Flameburst':{tgt:'enemy',dur:'instant'},
    'Sap Will':{tgt:'enemy',dur:'instant'},'Curse':{tgt:'enemy',dur:'instant'},'Drain Courage':{tgt:'enemy',dur:'instant'},'Wither':{tgt:'enemy',dur:'instant'},
    'Call Winds':{tgt:'enemy',dur:'instant'},'Sorcerous Blast':{tgt:'enemy',dur:'instant'},'Paralyse':{tgt:'enemy',dur:'instant'},'Panic Steed':{tgt:'enemy',dur:'instant'},
    'Immobilise/Transfix':{tgt:'enemy',dur:'temporary'},'Command/Compel':{tgt:'enemy',dur:'temporary'},
    'Instill Fear':{tgt:'allEnemies',dur:'instant'},'Decay':{tgt:'tree',dur:'instant'},'Break Stone':{tgt:'ruin',dur:'instant'},'Nature\'s Wrath':{tgt:'allEnemies',dur:'instant',range:3},
    'Strengthen Will':{tgt:'friend',dur:'instant'},'Renew':{tgt:'friend',dur:'instant'},'Refreshing Song':{tgt:'friend',dur:'instant'},'Blessing of the Valar':{tgt:'friend',dur:'instant'},
    'Bladewrath':{tgt:'friend',dur:'temporary'},'Enchanted Blades':{tgt:'friend',dur:'temporary'},'Shroud of Shadows':{tgt:'friend',dur:'temporary',filter:x=>!x.warBeast},
    'Fortify Spirit':{tgt:'friend',dur:'exhaustion'},'Aura of Command':{tgt:'self',dur:'exhaustion'},'Aura of Dismay':{tgt:'self',dur:'exhaustion'},
    'Blinding Light':{tgt:'self',dur:'temporary'},'Terrifying Aura':{tgt:'self',dur:'exhaustion'},'Wrath of Bruinen':{tgt:'allEnemies',dur:'instant',range:3},'Enrage Beast':{tgt:'friend',dur:'temporary',filter:x=>!x.cav&&x.kw&&(x.kw.includes('Warg')||x.kw.includes('Bat')||x.kw.includes('Spider'))},'Shatter':{tgt:'enemy',dur:'instant'},'Collapse Rocks':{tgt:'enemy',dur:'instant',filter:x=>false,rocky:true},'Your Staff Is Broken':{tgt:'enemy',dur:'instant',filter:x=>x.weapon&&x.weapon.kind==='staff'},'Tremor':{tgt:'enemy',dur:'instant'},'Fury':{tgt:'self',dur:'exhaustion'},'Protection of the Valar':{tgt:'selfOrFriend3',dur:'temporary'}};
  const rangeOf=(c,pw,m)=>{const d=POW[pw.name];return (pw.range||d.range||12)+(c&&pw.name==='Aura of Command'?6:0)+(c&&pw.name==='Chill Soul'?6:0)};   // [01-p98] Chill Soul Canalizado: alcance +6"
  // Punto de Voluntad gratuito 1/turno: Staff of Power, Lady of Lothlórien, Shipwright's Power [doc10-p66], Wise Council (Elrond con Lindir a 6") [doc10-p66]
  function freeWillSrc(S,m){if(!m.sr||m.ladyTurn===S.turn)return false;
    if(S.scenarioHooks&&S.scenarioHooks.willFree&&S.scenarioHooks.willFree(S,m))return true;   // escenario: un punto de Voluntad gratis por turno (p. ej. Túmulo)
    if(m.sr['Lady of Lothlorien']||m.sr['The Lord of the Rings']||m.sr['Staff of Power']||m.sr["Shipwright's Power"]||m.sr['Wyrmtongue'])return true;
    if(m.sr['Foresight of the Eldar']&&S.models.some(o=>o.alive&&o.side===m.side&&o.sr&&o.sr['Wise Council']&&Math.hypot(o.pos.x-m.pos.x,o.pos.y-m.pos.y)-o.r-m.r<=6+1e-9))return true;return false}
  const free=(m,S)=>(m.resistBonus||0)+((S&&m.sr&&m.sr['Blood of Numenor']&&!(m.sr['Resistant to Magic'])&&S.models.some(o=>o.alive&&o!==m&&o.side===m.side&&/^(Elendil|Isildur|Anarion|Anárion)/i.test(o.name||'')&&Math.hypot(o.pos.x-m.pos.x,o.pos.y-m.pos.y)-o.r-m.r<=6+1e-9))?1:0)+((m.sr&&(m.sr['Resistant to Magic']||m.sr['Helm of the Dragon Emperor']))?1:0)+((S&&!(m.sr&&m.sr['Resistant to Magic'])&&(m.kw||[]).includes('Eagle')&&S.models.some(o=>o.alive&&o.side===m.side&&o.sr&&o.sr['Master of Birds']&&Math.hypot(o.pos.x-m.pos.x,o.pos.y-m.pos.y)-o.r-m.r<=12+1e-9))?1:0)   // Master of Birds [doc10-p79]: Águilas a 12" de Radagast son Resistentes a la Magia
  +((S&&!(m.sr&&m.sr['Resistant to Magic'])&&(m.kw||[]).includes('Rivendell')&&S.models.some(o=>o.alive&&o.side===m.side&&o.sr&&o.sr['Song to Elbereth']&&Math.hypot(o.pos.x-m.pos.x,o.pos.y-m.pos.y)-o.r-m.r<=6+1e-9))?1:0);   // Song to Elbereth [doc10-p66]: Rivendell a 6" de Lindir ganan Resistente a la Magia
   // [01-p107]
  // Prueba de Resistir [01-p96]: se gasta Voluntad antes de tirar; +dados gratis; 6 natural en Voluntad gastada la recupera
  function resist(S,tgt,castRoll){const h=tgt.hero;const cfr=S.campfire&&/^(Bill|Bert|Tom) the Troll/i.test(tgt.name||'')&&Math.hypot(S.campfire.x-tgt.pos.x,S.campfire.y-tgt.pos.y)-tgt.r-(S.campfire.r||0.5)<=6+1e-9?1:0;   // Campfire [doc10-p125]: Resistente a la Magia a 6" de la Hoguera
  const freeDice=cfr+free(tgt,S)+((tgt.fortify||(tgt.sr&&tgt.sr['Unbending Resolve'])||(S.scenarioHooks&&S.scenarioHooks.fortified&&S.scenarioHooks.fortified(S,tgt)))?2:0)+((tgt.kw&&tgt.kw.includes('Spirit')&&S.models.some(o=>o.alive&&o.side===tgt.side&&o.sr&&o.sr['Pennant of the Dead']&&Math.hypot(o.pos.x-tgt.pos.x,o.pos.y-tgt.pos.y)-o.r-tgt.r<=3+1e-9&&!(tgt.sr&&tgt.sr['Resistant to Magic'])))?1:0);   // Pennant of the Dead [14-p87]
    const gsR=h?require('./abilities').goodSortLend(S,tgt,'will'):()=>{};   // A Good Sort Really [doc10-p42]
    const mu=tgt.cav&&tgt.mount?H.mountInit(tgt.mount):null;const mw=mu?mu.will||0:0;   // [01-p64] jinete o montura pueden gastar Voluntad para resistir (la reserva se reparte: primero el jinete)
    const opts=[0];for(let i=1;i<=((h?tgt.will:0)+mw);i++)opts.push(i);
    const spend=opts.length>1?S.decide('resistWill',{model:tgt,castRoll,S},opts):0;
    let fromMount=0;if(spend>0){const own=h?tgt.will:0;fromMount=Math.max(0,spend-own);if(fromMount>0)mu.will-=fromMount}
    tgt.will-=spend-fromMount;if(spend>=1&&tgt.sr&&freeWillSrc(S,tgt)){tgt.ladyTurn=S.turn;tgt.will++;S.emit({e:'ladyOfLothlorien',id:tgt.id},'doc10-p86')}const n=spend+freeDice;let best=0,sixes=0;const dice=[];
    for(let i=0;i<n;i++){const r=S.rng.d6();dice.push(r);if(r>best)best=r;if(r===6&&i<spend){if(i<spend-fromMount)tgt.will++;else mu.will++;sixes++}}
    gsR();
    if(tgt.fortifyBonus&&n>0)best+=1;
    if(n>0&&require('./armybonus').has(S,tgt,'whiteCouncilResist')&&S.models.some(o=>o!==tgt&&o.alive&&o.side===tgt.side&&o.army===tgt.army&&Math.hypot(o.pos.x-tgt.pos.x,o.pos.y-tgt.pos.y)-o.r-tgt.r<=6+1e-9)){best+=1;S.emit({e:'whiteCouncilResist',id:tgt.id},'doc10-p84')}   // «Are you in need of assistance?»: +1 a la tirada de Resistir con otro miembro del Consejo a 6"
    if(n>0&&best<castRoll&&tgt.sr&&tgt.sr['Lord of the Istari']&&S.decide('istariReroll',{model:tgt,S},[true,false])){   // Señor de los Istari: repite un dado al Resistir
      let li=0;for(let i=1;i<dice.length;i++)if(dice[i]<dice[li])li=i;dice[li]=S.rng.d6();if(dice[li]===6&&li<spend){if(li<spend-fromMount)tgt.will++;else mu.will++}best=Math.max(...dice)+(tgt.fortifyBonus?1:0);S.emit({e:'istariReroll',id:tgt.id,dice:dice.slice()},'doc10-p85')}
    let ok=n>0&&best>=castRoll;
    let rmb=0;if(!ok&&tgt.hero&&n>0){const sp=mightBoost(S,tgt,'resistir',castRoll-best);if(sp){ok=true;rmb=sp}}
    S.emit({e:'resist',id:tgt.id,castRoll,spend,free:freeDice,dice,ok,best,mightBonus:rmb},'01-p96');
    if(!ok&&tgt.sr&&tgt.sr.Steadfast){let r=S.rng.d6();if(r<2&&tgt.hero){const sp=mightBoost(S,tgt,'steadfast',2-r);if(sp)r+=sp}ok=r>=2;S.emit({e:'steadfast',id:tgt.id,dice:r,ok},'doc10-bofur')}   // Bofur: Steadfast, despues de Resistir
    return ok}
  const hasLOS=(S,a,b)=>require('./los').los(S,a,b);
  // [01-p97] Collapse Rocks: solo sobre un modelo dentro de ruina, edificio de piedra/ladrillo, cueva, montón de rocas o terreno similar
  const inRockTerrain=(S,x)=>(S.terrain||[]).some(f=>f.c&&/^(rocks|ruin|ruins|building|cave|rockpile|stone)$/.test(f.kind||'')&&Math.hypot(x.pos.x-f.c.x,x.pos.y-f.c.y)<f.r+x.r);
  function targetsFor(S,m,pw){const T=targetsFor0(S,m,pw).concat(S.scenarioHooks&&S.scenarioHooks.magicTargets?(S.scenarioHooks.magicTargets(S,m,pw)||[]).map(t=>({pw,target:t})):[]);return T.filter(x=>!(x&&x.target&&x.target.sr&&(x.target.sr['River-daughter']||(x.target.sr['Tom is Master']&&x.target.side!==m.side)))).filter(t=>!(m.sr&&m.sr['Spider-kin']&&pw.name==='Shroud of Shadows'&&!((t.target&&t.target.kw)||[]).includes('Spider')))}
  function targetsFor0(S,m,pw){const d=POW[pw.name];if(!d)return[];const R=rangeOf(!!(m.hActs&&m.hActs.move==='channelling'||m.channelling),pw,m);const inR=x=>dist(m.pos,x.pos)-m.r-x.r<=(S.fog?Math.min(R,12):S.darkNight&&!(S.isLit?S.isLit(x):x.blinding)&&!(m.sr&&m.sr['Cave Dweller'])?Math.min(R,12):R)+1e-9;
    const en=enemies(S,m).filter(x=>!(x.shattered&&x.origSide==='good'&&m.side==='good'&&d.tgt==='enemy'&&d.dmg!==false)&&inR(x)&&!x.noMagic&&(!x.invisible||(m.sr&&m.sr['Will of Evil']&&x.ringWorn&&!x.shroudCh))&&hasLOS(S,m,x));   // [01-p94] necesita Línea de Visión
    const fr=S_alive(S,m.side).filter(x=>inR(x)&&x!==m&&(!d.filter||d.filter(x)));
    if(d.tgt==='ruin')return(S.dgRuins||[]).filter(t=>t.alive&&dist(m.pos,t.pos)-m.r-t.r<=(pw.range||3)+1e-9).map(t=>({pw,target:t}));   // [16-p43] Break Stone: solo las ruinas de Dol Guldur, alcance 3"
    if(d.tgt==='tree'){const t=S.mallornM;return t&&t.alive&&t.pos&&dist(m.pos,t.pos)-m.r-t.r<=(pw.range||6)+1e-9?[{pw,target:t}]:[]}   // [16-p37] Decay: solo el árbol Mallorn, alcance 6"
    if(d.rocky)return en.filter(x=>inRockTerrain(S,x)).map(t=>({pw,target:t}));
    if(d.tgt==='enemy')return en.filter(x=>!d.filter||d.filter(x)).map(t=>({pw,target:t}));
    if(d.tgt==='friend')return fr.concat(d.filter&&!d.filter(m)?[]:[m]).map(t=>({pw,target:t}));
    if(d.tgt==='allEnemies')return en.length?[{pw,targets:en}]:[];
    if(d.tgt==='selfOrFriend3')return [m,...fr.filter(x=>dist(m.pos,x.pos)-m.r-x.r<=3)].map(t=>({pw,target:t}));
    return [{pw,target:m}]}
  function castOptions(S,m){const o=[null];if(m.willMen)return o;if(S.scenarioHooks&&S.scenarioHooks.noMagic&&S.scenarioHooks.noMagic(S,m))return o;if(!m.powers||!m.powers.length||m.castThisTurn||(m.will<=(m.sr&&m.sr['Will of Evil']?1:0)&&!(m.decayWill>0)&&!m.powers.some(p=>(p.free||p.freeWill)&&!p.used))||isEngaged(S,m)||m.inert||m.transfixed||m.paralysed||m.prone)return o;   // [06-p41] Tumbado no lanza
    for(const pw of m.powers){if(pw.used||(pw.freeWill&&(pw.turn===S.turn||m.ringWorn))||(m.will<=0&&!pw.free&&!pw.freeWill&&!(pw.name==='Decay'&&m.decayWill>0)))continue;for(const t of targetsFor(S,m,pw))o.push(t)}return o}
  const hit=(S,t,str,why)=>hit3(S,t,str);
  const KPm=(S,x)=>x&&x.warBeast?false:H.knockProne(S,x);   // [doc10-p33][02-p193] la magia no Tumba ni mueve a un Carro
  const chariotOf=(S,x)=>x&&x.inHowdah?S.models.find(c=>c.alive&&c.warBeast&&(c.warBeast.crew||[]).includes(x)):null;
  const WBd=c=>require('./warbeast').driver(c);
  // Soplo / Viento [01-p98][01-p101]: el objetivo es empujado d" directamente lejos del lanzador. Se detiene al contacto con otro modelo o con terreno (Obstáculo, seto, casa, roca) —a 1" de distancia en Llamar a los Vientos—. Devuelve {stop,terrain,group}
  const fightGroup=(S,x)=>{const seen=new Set([x]),q=[x];while(q.length){const a=q.pop();for(const b of engagedWith(S,a))if(!seen.has(b)){seen.add(b);q.push(b)}}return [...seen]};
  const segD=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy,t=L2>1e-12?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/L2)):0;return Math.hypot(p.x-(a.x+dx*t),p.y-(a.y+dy*t))};
  function blast(S,tgt,from,d,note){
    if(tgt.warBeast)return null;                                   // [01-p82] no se mueve ni cae
    if(tgt.inHowdah&&(c0=>c0&&c0.warBeast.chariot)(chariotOf(S,tgt)))return null;   // [doc10-p33][02-p193] el Soplo no mueve ni Tumba al Carro ni a su tripulación
    if(tgt.inHowdah){const r=S.rng.d6();S.emit({e:'howdahBlast',id:tgt.id,dice:r},'01-p82');if(r<=3)tgt.prone=true;else{tgt.prone=true;   // 4+: cae de la Bestia: deja el Howdah (y la tripulación), se coloca junto a ella y sufre daño de caída [01-p82]
      const bb=S.models.find(c=>c.alive&&c.warBeast&&!c.warBeast.chariot&&(c.warBeast.crew||[]).includes(tgt));
      if(bb){bb.warBeast.crew=bb.warBeast.crew.filter(x=>x!==tgt);tgt.inHowdah=false;tgt.beastId=null;let q=null;
        for(let k=0;k<60&&!q;k++){const rr=bb.r+tgt.r+k*0.15;for(let i=0;i<16&&!q;i++){const an=i*Math.PI/8+k*0.7,p={x:bb.pos.x+Math.cos(an)*rr,y:bb.pos.y+Math.sin(an)*rr};if(S.models.every(n2=>!n2.alive||n2===tgt||!n2.pos||n2.inHowdah||Math.hypot(p.x-n2.pos.x,p.y-n2.pos.y)>=n2.r+tgt.r-1e-6))q=p}}
        tgt.pos=q||{x:bb.pos.x,y:bb.pos.y}}
      H.fallHit&&H.fallHit(S,tgt,3)}return null}   // 1-3 Tumbado en su sitio; 4+ cae de la Bestia y sufre daño de caída
    const group=fightGroup(S,tgt);   // si el objetivo (o un modelo derribado) está Trabado, todos los de su Combate caen Tumbados
    const dx=tgt.pos.x-from.pos.x,dy=tgt.pos.y-from.pos.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,gap=note==='callwinds'?1:0;
    let travel=d,stop=null,terrain=false;for(const n of S.models){if(!n.alive||n===tgt||n===from)continue;const rx=n.pos.x-tgt.pos.x,ry=n.pos.y-tgt.pos.y,t=rx*ux+ry*uy;if(t<=0||t>d+n.r+tgt.r+gap)continue;
      if(Math.abs(rx*uy-ry*ux)<n.r+tgt.r+gap&&t<travel+0){travel=Math.max(0,t-n.r-tgt.r-gap);stop=n;}}
    const segs=(S.terrain||[]).filter(f=>f.type==='obstacle'&&f.a&&f.b&&Math.min(f.a.x,f.b.x)-d-2<=tgt.pos.x&&tgt.pos.x<=Math.max(f.a.x,f.b.x)+d+2&&Math.min(f.a.y,f.b.y)-d-2<=tgt.pos.y&&tgt.pos.y<=Math.max(f.a.y,f.b.y)+d+2);
    if(segs.length){const lim=tgt.r+gap;for(const f of segs){let prev=segD(tgt.pos,f.a,f.b);for(let s=0.02;s<=travel+1e-9;s+=0.02){const p={x:tgt.pos.x+ux*s,y:tgt.pos.y+uy*s},q=segD(p,f.a,f.b);if(q<=lim&&prev>lim&&prev>q){if(s<travel){travel=Math.max(0,s-0.01);stop=null;terrain=true}break}prev=q}}}
    tgt.pos={x:tgt.pos.x+ux*travel,y:tgt.pos.y+uy*travel};KPm(S,tgt);
    if(note==='callwinds')for(const x of group)if(x!==tgt&&x.alive)KPm(S,x);   // [01-p98] el objetivo en combate: todos los demás del Combate caen Tumbados
    return {stop,terrain,group}}
  // aplica el efecto; ch = canalizado (Acción Heroica Canalizar)
  function effect(S,m,pw,tgts,roll,ch){const name=pw.name;
    const free=tgts.filter(x=>!AB.entImmune(S,x,name));   // [02 Fangorn] Ents inmunes
    if(free.length!==tgts.length){S.emit({e:'entImmune',power:name,ids:tgts.filter(x=>!free.includes(x)).map(x=>x.id)},'02-Fangorn');tgts=free}
    const t=tgts[0];
    if(!t&&!['Aura of Command','Aura of Dismay','Blinding Light','Fury','Terrifying Aura'].includes(name))return;
    const wound=(x,n)=>{for(let i=0;i<n&&x.alive;i++)inflictWound(S,x,name,m)};
    switch(name){
      case 'Black Dart':{const part=t.cav?S.decide('cavPart',{model:m,target:t,S},['rider','mount']):'rider';
        if(rollToWound(S,9,part==='mount'?t.mount.P.D:t.P.D,{victim:{}})){const n=ch?Math.ceil(S.rng.d6()/2):1;if(part==='mount'){for(let i=0;i<n;i++)hurt(S,t,'mount',name)}else wound(t,n)}break}
      case 'Chill Soul':{const part=t.cav&&t.mount?S.decide('cavPart',{model:m,target:t,S},['rider','mount']):'rider';if(part==='mount')hurt(S,t,'mount',name);else wound(t,1);break}   // [01-p98] contra Caballería el atacante elige jinete o montura
      case 'Banishment':{if(!(t.kw&&t.kw.includes('Spirit'))&&!(t.spiritTarget&&/^Galadriel/i.test(m.name)))break;   // [01-p96] 1 Herida (D3 Canalizada), como en combate; Galadriel puede apuntar al Guardián [doc10-p151]
        const n=ch?Math.ceil(S.rng.d6()/2):1;const part=t.cav?S.decide('cavPart',{model:m,target:t,S},['rider','mount']):'rider';if(part==='mount'){for(let i=0;i<n;i++)hurt(S,t,'mount',name)}else wound(t,n);break}
      case 'Flameburst':if(ch)H.setAblaze(S,t);else if(rollToWound(S,6,t.P.D,{victim:t}))wound(t,1);break;
      case 'Sap Will':{const n=ch?Math.ceil(S.rng.d6()):Math.ceil(S.rng.d6()/2);   // [01-p102] Caballería: el lanzador elige si pierde Voluntad el jinete o la montura
        const u=t.cav&&t.mount?H.mountInit(t.mount):null;if(u&&S.decide('cavPart',{model:m,target:t,S},['rider','mount'])==='mount'){u.will=Math.max(0,(u.will||0)-n);break}
        t.will=Math.max(0,t.will-n);break}
      case 'Curse':{const u=t.cav&&t.mount&&((t.mount.P.Fa||0)>0)?H.mountInit(t.mount):null;if(u&&S.decide('cavPart',{model:m,target:t,S},['rider','mount'])==='mount')u.fate=ch?0:Math.max(0,u.fate-1);else t.fate=ch?0:Math.max(0,t.fate-1);break}   // [01-p97] jinete o montura a elección del lanzador
      case 'Drain Courage':{const d=ch?Math.ceil(S.rng.d6()/2):1,part=t.cav&&t.mount?S.decide('cavPart',{model:m,target:t,S},['rider','mount']):'rider';   // [01-p98] contra Caballería el lanzador elige jinete o montura
        if(part==='mount'){t.mount.P=Object.assign({},t.mount.P,{C:Math.max(1,(t.mount.P.C||1)-d)})}else{t.P.C=Math.max(1,t.P.C-d);t.P0.C=t.P.C}break}
      case 'Wither':{const d=ch?Math.ceil(S.rng.d6()/2):1;   // [01-p102] Caballería: el lanzador elige si pierde Fuerza el jinete o la montura
        if(t.cav&&t.mount&&S.decide('cavPart',{model:m,target:t,S},['rider','mount'])==='mount'){t.mount.P.S=Math.max(1,t.mount.P.S-d);break}
        t.P.S=Math.max(1,t.P.S-d);t.P0.S=t.P.S;break}
      case 'Call Winds':{const d=ch?S.rng.d6()+S.rng.d6():S.rng.d6();blast(S,t,m,d,'callwinds');break}
      case 'Sorcerous Blast':{const d=S.rng.d6();if(AB.entBlastHitOnly(S,t,name)){S.emit({e:'entImmune',power:name,ids:[t.id],note:'solo sufre el impacto'},'02-Fangorn');if(rollToWound(S,ch?6:5,t.P.D,{victim:t,by:m}))wound(t,1);break}
        // [01-p101] empujado D" y Tumbado; el objetivo sufre un impacto F5 (F6 Canalizado); los demás derribados, un impacto F3 (F4 Canalizado)
        const R=blast(S,t,m,d,'sb')||{stop:null,terrain:false,group:[t]};if(rollToWound(S,ch?6:5,t.P.D,{victim:t,by:m}))wound(t,1);
        const prone=new Set();const add=x=>{if(x&&x!==t&&x.alive&&KPm(S,x))prone.add(x)};
        if(R.stop&&R.stop.alive&&R.stop.P.S<=5){add(R.stop);for(const x of fightGroup(S,R.stop))add(x)}   // contra un modelo F5 o menos: ambos Tumbados
        for(const x of R.group)add(x);                                                                       // objetivo Trabado: todos los de su Combate
        if(t.alive&&((R.stop&&R.stop.alive&&R.stop.P.S>=6)||R.terrain))hit3(S,t,3);                          // contra terreno o un modelo F6+: se detiene Tumbado y sufre un impacto F3
        for(const x of prone)if(x.alive)hit3(S,x,ch?4:3);break}
      case 'Paralyse':t.prone=true;t.paralysed=true;if(ch)t.paraCh=true;break;
      case 'Panic Steed':for(const x of tgts)if(x.alive&&x.cav){x.mount.wounds=0;thrownRider(S,x,0)}break;
      case 'Immobilise/Transfix':{const cz=chariotOf(S,t);   // El Carro y la Magia [02-p193]: solo afectar al Conductor frena al Carro
        if(t.warBeast){S.emit({e:'chariotNoFreeze',id:t.id},'02-p193');break}
        t.transfixed=true;t.transfixHalf=ch;if(cz&&WBd(cz)===t){cz.transfixed=true;cz.transfixHalf=ch;S.emit({e:'chariotFrozen',id:cz.id},'02-p193')}break}
      case 'Command/Compel':if(t.warBeast){S.emit({e:'chariotNoFreeze',id:t.id},'02-p193');break}{const cz=chariotOf(S,t);if(cz&&WBd(cz)===t&&H.commandMove)H.commandMove(S,m,cz)}if(H.commandMove)H.commandMove(S,m,t);t.transfixed=true;t.transfixHalf=ch;if(!t.warBeast)t.compelled=true;break;   // [06-p41] las Bestias de Guerra no son obligadas a moverse por poderes
      case 'Instill Fear':{const left=tgts.filter(x=>x.alive);   // [01-p100] cada modelo afectado hace una prueba de Valor, en el orden que elija el lanzador; Canalizado: 3D6 descartando el más alto
        while(left.length){const x=left.length>1?S.decide('instillNext',{model:m,S},left.slice()):left[0];left.splice(left.indexOf(x),1);if(!x.alive)continue;
          if(x.warBeast||x.chariot||x.immovable){S.emit({e:'courage',id:x.id,total:99,pass:true,why:'Infundir Miedo (no se le puede mover)'},'06-p43');continue}   // [06-p43]
          if(!H.courageC(S,x,'Infundir Miedo',!!ch))H.fearRun(S,m,x)}break}
      case 'Nature\'s Wrath':for(const x of tgts){if(!x.alive)continue;const cavx=!!(x.cav&&x.mount);const nb=S.models.length;KPm(S,x);   // [01-p100] Caballería: «Derribado» automático (lo aplica knockProne); jinete y montura quedan Tumbados
     const grp=[x];if(cavx){const sm=S.models.slice(nb).find(q=>q.sepMount&&q.alive);if(sm){sm.prone=true;grp.push(sm)}}
     if(ch)for(const q of grp)if(q.alive)hit3(S,q,2)}break;   // [01-p100] Canalizado: un impacto F2 a todos tras caer Tumbados (también Caballería, ya desmontada)
      case 'Strengthen Will':if(t.sr&&t.sr['Consuming Rivalry']&&/^Gandalf the Grey/i.test(m.name))break;{const n=ch?Math.ceil(S.rng.d6()/2):1,u=t.cav&&t.mount?H.mountInit(t.mount):null;if(u&&S.decide('cavPart',{model:m,target:t,S},['rider','mount'])==='mount')u.will+=n;else t.will+=n}break;
      case 'Renew':{const n=ch?Math.ceil(S.rng.d6()/2):1;const rl=t.wounds<t.P0.W,ml=!!(t.cav&&t.mount&&t.mount.wounds>0&&t.mount.wounds<t.mount.P.W);   // [01-p101] Caballería: el lanzador elige si recupera la Herida el jinete o la montura
        const part=rl&&ml?S.decide('cavPart',{model:m,target:t,S},['rider','mount']):(ml&&!rl?'mount':'rider');
        if(part==='mount')t.mount.wounds=Math.min(t.mount.P.W,t.mount.wounds+n);else t.wounds=Math.min(t.P0.W,t.wounds+n);break}
      case 'Refreshing Song':{t.wounds=ch?t.P0.W:Math.min(t.P0.W,t.wounds+1);t.might=Math.min(t.P0.M||0,t.might+1);t.will=Math.min(t.P0.Wi||0,t.will+1);t.fate=Math.min(t.P0.Fa||0,t.fate+1);
        t.transfixed=false;t.paralysed=false;break}
      case 'Blessing of the Valar':{const n=ch?Math.ceil(S.rng.d6()/2):1,u=t.cav&&t.mount&&((t.mount.P.Fa||0)>0)?H.mountInit(t.mount):null;if(u&&S.decide('cavPart',{model:m,target:t,S},['rider','mount'])==='mount')u.fate=Math.min(u.P.Fa||0,u.fate+n);else t.fate=Math.min(t.P0.Fa||0,t.fate+n);break}   // [01-p96] contra Caballería el lanzador elige jinete o montura
      case 'Bladewrath':t.bladewrath=ch?10:6;break;
      case 'Enchanted Blades':t.rrWound=true;t.ebPlus=!!ch;break;   // [01-p99] Canalizado: además +1 a Herir (acumulable con arma a dos manos)
      case 'Shroud of Shadows':t.invisible=true;t.shroudCh=!!ch;break;   // [01-p101] Canalizado: el enemigo Trabado con el objetivo reduce a la mitad su Fuerza de Combate en el Duelo
      case 'Fortify Spirit':t.fortify=true;t.fortifyBonus=ch;m.fortifyOwner=m;break;
      case 'Aura of Command':m.auraCommand=ch?12:6;break;
      case 'Aura of Dismay':m.auraDismay=ch?12:6;break;
      case 'Blinding Light':m.blinding=true;m.blindingEx=!!ch;break;   // [01-p97] Canalizado: la duración pasa a Agotamiento
      case 'Fury':m.furyOn=true;m.furyCh=!!ch;if(m.sr&&m.sr['Master of the Dark Wild'])m.furyAny=['Bat','Spider','Warg'];if(m.sr&&m.sr['Spider-kin'])m.furyKw=['Spider'];break;   // Drûzhag [02-p157]: él y Bat/Spider/Warg; Ashrâk: Fury (Spider)
      case 'Protection of the Valar':for(const x of tgts)x.noMagic=true;break
      case 'Terrifying Aura':m.terrorAura=true;m.tAuraCh=!!ch;break;
      case 'Wrath of Bruinen':for(const x of tgts){if(!x.alive)continue;const wc=x.cav&&x.mount;KPm(S,x);if(wc);
          const water=(S.terrain||[]).some(f=>f.kind==='water'&&(f.poly?G.featHit(f,x.pos.x,x.pos.y,x.r):Math.hypot(x.pos.x-f.c.x,x.pos.y-f.c.y)<=f.r+x.r));hit3(S,x,ch?(water?9:3):(water?8:2))}break;
      case 'Enrage Beast':{const n=ch?3:2;for(const k of ['F','A','S','C'])t.P[k]+=n;t.enraged=true;t.enrageN=(t.enrageN||0)+n;break}
      case 'Collapse Rocks':{hit(S,t,5);if(ch){for(const o of S.models.filter(o=>o.alive&&o!==t&&Math.hypot(o.pos.x-t.pos.x,o.pos.y-t.pos.y)-o.r-t.r<=2+1e-9))hit(S,o,5)}break}
      case 'Shatter':{const opts=[];if(t.weapon&&!t.weapon.unarmed&&!(t.sr&&t.sr['Metal Gauntlets']))opts.push('weapon');if(t.weapon&&t.weapon.shield)opts.push('shield');if(t.missile)opts.push('missile');if(t.banner)opts.push('banner');
        if(opts.length){const k=opts.length>1?S.decide('shatterPick',{model:m,target:t,S},opts):opts[0];
          if(k==='weapon')t.weapon=Object.assign({},t.weapon,{kind:'unarmed',unarmed:true,grip:'1h',master:false,elven:false,lance:false,shield:t.weapon.shield});   // [01-p102] «todas las reglas especiales asociadas al objeto se pierden»
          else if(k==='shield'){t.weapon=Object.assign({},t.weapon,{shield:false});t.P.D=Math.max(1,t.P.D-1);t.P0.D=Math.max(1,t.P0.D-1)}
          else if(k==='missile')t.missile=null;else if(k==='banner')t.banner=false}
        if(ch)hit3(S,t,6);break}
      case 'Your Staff Is Broken':if(!(t.sr&&(t.sr['Metal Gauntlets']||t.sr['Strangler'])))t.weapon=Object.assign({},t.weapon,{kind:'unarmed',unarmed:true,grip:'1h',master:false,elven:false,lance:false});if(ch)hit3(S,t,7);break
      case 'Tremor':for(const x of tgts){if(!x.alive)continue;const wc=x.cav&&x.mount;KPm(S,x);if(wc);hit3(S,x,6)}break}
    S.emit({e:'powerEffect',id:m.id,power:name,target:t&&t.id},'01-p97')}
  function cast(S,m,ch,channelled){S.inCast=(S.inCast||0)+1;try{return cast0(S,m,ch,channelled)}finally{S.inCast--}}
  function cast0(S,m,ch,channelled){ // ch = opción elegida {pw,target|targets}
    const pw=ch.pw;m.castThisTurn=true;let tg=ch.targets||[ch.target];
    const dw=(pw.name==='Decay'?(m.decayWill||0):0);const woeLast=(m.sr&&m.sr['Will of Evil']&&!pw.free&&!pw.freeWill)?1:0;   // FAQ p.107: Voluntad del Mal no puede usar su último punto de Voluntad para lanzar y quedar eliminado
    const opts=[];for(let i=1;i<=m.will+dw-woeLast;i++)opts.push(i);   // [16-p37] Decay: el punto de Voluntad gratuito por turno solo vale para este Poder
    const free=!!pw.free;if(free)pw.used=true;const fw=!!pw.freeWill;if(fw)pw.turn=S.turn;const spend=free?0:(fw?1:(opts.length>1?S.decide('castWill',{model:m,pw,S},opts):1));if(!fw){const fromD=Math.min(dw,spend);m.decayWill=dw-fromD;m.will-=spend-fromD}   // [01-p95] cuántos puntos antes de tirar
    if(spend>=1&&m.sr&&freeWillSrc(S,m)){m.ladyTurn=S.turn;m.will++;S.emit({e:'ladyOfLothlorien',id:m.id},'doc10-p86')}   // La Dama de Lothlórien: un punto de Voluntad por turno gratis
    if(S.scenarioHooks&&S.scenarioHooks.castCheck&&S.scenarioHooks.castCheck(S,m)){const r=S.rng.d6();S.emit({e:'staffRoll',id:m.id,dice:r},'doc10-p156');if(r<=2)return true}   // Radagast's Staff: con 1-2 el Poder no se lanza y la Voluntad se pierde
    const necroFree=spend>=1&&/^The Necromancer of Dol Guldur/i.test(m.name||'')&&require('./armybonus').has(S,m,'necroFreeWill')?1:0;   // «His Spirit has lost none of its potency» [doc10-p108]: +1 punto de Voluntad gratis en la tirada
    const dice=[];let best=0;for(let i=0;i<spend+necroFree;i++){const r=S.rng.d6();dice.push(r);best=Math.max(best,r)}
    const cb=((S.scenarioHooks&&S.scenarioHooks.castBonus?S.scenarioHooks.castBonus(S,m):0)|0);   // campaña [14-p69-72]: +1 a la tirada de Lanzamiento
    if(best+cb<pw.cast&&m.sr&&m.sr['Lord of the Istari']&&dice.length&&S.decide('istariReroll',{model:m,pw,S},[true,false])){   // Señor de los Istari [doc10-p85]: repite un dado al Lanzar
      let li=0;for(let i=1;i<dice.length;i++)if(dice[i]<dice[li])li=i;dice[li]=S.rng.d6();best=Math.max(...dice);S.emit({e:'istariReroll',id:m.id,dice:dice.slice()},'doc10-p85')}
    if(free){dice.push(6);best=6;S.emit({e:'circlet',id:m.id,power:pw.name},'doc10-p72')}   // Circlet of Kings: se lanza automáticamente contando como 6
    if(best+cb<pw.cast&&m.sr&&m.sr['Crown of Morgul']&&dice.length&&S.decide('crownReroll',{model:m,pw,S},[true,false])){let li=0;for(let i=1;i<dice.length;i++)if(dice[i]<dice[li])li=i;dice[li]=S.rng.d6();best=Math.max(...dice);S.emit({e:'crownReroll',id:m.id,dice:dice.slice()},'02-p114')}   // Corona de Morgul: repite un dado de Lanzar
    if(best+cb<pw.cast&&dice.length&&S.scenarioHooks&&S.scenarioHooks.castRr&&S.scenarioHooks.castRr(S,m,pw)&&S.decide('campCastRr',{model:m,pw,S},[true,false])){   // campaña [14-p71]: repite UN D6 al fallar el Lanzamiento
      let li=0;for(let i=1;i<dice.length;i++)if(dice[i]<dice[li])li=i;dice[li]=S.rng.d6();best=Math.max(...dice);S.emit({e:'campCastRr',id:m.id,dice:dice.slice()},'14-p71')}
    let ok=best+cb>=pw.cast;
    // Assault on Lothlorien — Dark Magics: repetir cualquier número de D6 de la tirada de Lanzamiento (decide el jugador) [16-p98]
    if(!ok&&require('./armybonus').legionCastReroll(S,m)&&S.decide('darkMagics',{model:m,pw,dice:dice.slice(),S},[false,true])){
      for(let i=0;i<dice.length;i++)if(dice[i]<pw.cast)dice[i]=S.rng.d6();best=Math.max(...dice);ok=best+cb>=pw.cast;S.emit({e:'castReroll',id:m.id,dice:dice.slice(),ok},'16-dark-magics')}
    let cmb=0;if(!ok&&m.hero){const sp=mightBoost(S,m,'lanzar',pw.cast-best-cb);if(sp){ok=true;best=pw.cast;cmb=sp}}
    S.emit({e:'cast',id:m.id,power:pw.name,cast:pw.cast,dice,ok,spend,mightBonus:cmb,targets:tg.map(x=>x.id)},'01-p95');
    if(ok)for(const u of S.models)if(u.alive&&u!==m&&u.leechTurn===S.turn&&u.will<u.P0.Wi&&G.dist(u.pos,m.pos)-u.r-m.r<=6+1e-9){u.will++;S.emit({e:'arcanaLeechGain',id:u.id,from:m.id},'02-p142')}   // The Undying [02-p142]
    if(m.sr&&m.sr['Sorcerous Adept']&&dice.includes(6)&&m.will<m.P0.Wi){m.will++;S.emit({e:'sorcerousAdept',id:m.id},'doc16-p74')}   // recupera 1 Voluntad (se aplica al lanzar, antes de resolver el efecto; el efecto no usa Voluntad)
    if(m.sr&&m.sr['Powers of Nature']&&dice.includes(6)&&spend>0){m.will=Math.min(m.P0.Wi,m.will+spend);S.emit({e:'powersOfNature',id:m.id,back:spend},'02-p84')}   // la Voluntad gastada vuelve con un 6 natural
    if(!ok)return false;
    if(tg[0]&&tg[0].scenTarget&&S.scenarioHooks&&S.scenarioHooks.castAtTarget)return S.scenarioHooks.castAtTarget(S,m,pw,tg[0]);   // objetivo propio del escenario (p. ej. el Puente de Khazad-dûm)
    const d=POW[pw.name];
    if(d.tgt==='ruin'){const t=tg[0];t.alive=false;S.emit({e:'breakStone',id:m.id,target:t.id},'16-p43');   // [16-p43] la ruina se destruye al instante; todo modelo dentro o a ≤1" sufre un impacto de Fuerza 8
      for(const x of S.models.filter(o=>o.alive&&o.pos&&dist(o.pos,t.pos)-t.r-o.r<=1+1e-9).sort((a2,b2)=>a2.id-b2.id))if(x.alive)hit(S,x,8);return true}
    if(d.tgt==='tree'){const t=tg[0];S.emit({e:'decay',id:m.id,target:t.id},'16-p37');inflictWound(S,t,'Decay',m);t.P.D=Math.max(1,t.P.D-1);if(t.P0)t.P0.D=Math.max(1,t.P0.D-1);return true}   // [16-p37] el árbol sufre una Herida y su Defensa baja 1 el resto de la partida
    if(channelled&&pw.name==='Protection of the Valar')tg=[m].concat(S_alive(S,m.side).filter(x=>x!==m&&dist(m.pos,x.pos)-m.r-x.r<=3+1e-9));   // [01-p100] Canalizado: afecta a todos los amigos a 3"
    if(channelled&&pw.name==='Panic Steed'){const t0=tg[0];tg=[t0].concat(enemies(S,m).filter(x=>x!==t0&&x.alive&&x.cav&&!x.noMagic&&!x.invisible&&dist(t0.pos,x.pos)-t0.r-x.r<=3+1e-9))}   // [01-p100] Canalizado: también a todos los enemigos a 3" del objetivo (varios objetivos: resiste uno solo [01-p96])
    if(pw.name==='Tremor'){   // [01-p101] línea de D6" (2D6" canalizado) desde el objetivo, alejándose del lanzador; cualquier modelo afectado puede resistir [06-p2]
      const t0=tg[0],L=channelled?S.rng.d6()+S.rng.d6():S.rng.d6(),dx=t0.pos.x-m.pos.x,dy=t0.pos.y-m.pos.y,n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n;
      let aff=[t0];for(const x of S.models){if(!x.alive||x===t0)continue;const rx=x.pos.x-t0.pos.x,ry=x.pos.y-t0.pos.y,t=rx*ux+ry*uy,pd=Math.abs(rx*uy-ry*ux);if(t>=-x.r&&t<=L+x.r&&pd<x.r)aff.push(x)}
      const inFight=new Set(aff);for(const x of aff)for(const e of engagedWith(S,x))inFight.add(e);aff=[...inFight];   // los trabados en combate también
      const rs=S.decide('whoResists',{S},aff);if(rs&&resist(S,rs,best))return false;
      effect(S,m,pw,aff,best,channelled);return true}
    if(d.tgt==='enemy'||d.tgt==='allEnemies'){ // [01-p96] un solo modelo resiste por todos
      const rs=d.tgt==='enemy'&&tg.length===1?tg[0]:S.decide('whoResists',{S},tg);
      if(rs&&resist(S,rs,best)){return false}}
    effect(S,m,pw,tg,best,channelled);if(d.dur==='temporary')(m.tmpFx=m.tmpFx||[]).push({name:pw.name,tg:(Array.isArray(tg)?tg:[tg]).slice()});return true}   // para terminar los efectos si el lanzador cae [01-p96]
  function castPhase(S,m){const o=castOptions(S,m);if(o.length<2)return false;
    const ch=S.decide('castPower',{model:m,S},o);if(!ch)return false;return cast(S,m,ch,!!(ch.pw&&ch.pw.screech)||!!(m.hActs&&m.hActs.move==='channelling'||m.channelling))}
  function endPhase(S){for(const m of S.models){m.castThisTurn=false;if(m.essBoost){m.P[m.essBoost]--;m.essBoost=null}if(m.mimSave){Object.assign(m.P,m.mimSave);m.mimSave=null}m.mhUsed=false;m.laUsed=false;
    if(m.alive&&m.ablaze&&(S.terrain||[]).some(f=>f.kind==='water'&&f.c&&(f.poly?G.featHit(f,m.pos.x,m.pos.y,0):Math.hypot(m.pos.x-f.c.x,m.pos.y-f.c.y)<=f.r+1e-9))){m.ablaze=false;S.emit({e:'extinguished',id:m.id,how:'agua'},'01-p107')}   // entrar en un elemento de agua apaga el fuego
    if(m.alive&&m.ablaze){if(H.rollToWound(S,5,m.P.D,{victim:m}))H.inflictWound(S,m,'fuego')}   // [01-p107]
    m.tmpFx=[];   // temporales terminan en la Fase Final [01-p96]
    if(m.enraged){if(m.enrageN){for(const k of ['F','A','S','C'])m.P[k]-=m.enrageN;m.enrageN=0}   // [01-p99] +N «hasta la Fase Final»
      if(m.alive){m.enraged=false;hit3(S,m,10)}else m.enraged=false}   // [01-p98] Enfurecer a la Bestia: impacto F10 en la Fase Final
    m.transfixed=false;m.compelled=false;m.bladewrath=0;m.rrWound=false;m.invisible=false;m.noMagic=false;if(!(m.blindingEx&&m.will>0))m.blinding=false;m.ebPlus=false;m.shroudCh=false;
    if(m.paralysed&&m.alive){   // [01-p100] 1 dado + 1 por cada amigo en contacto que pasó la Fase de Lucha sin hacer nada más (no Trabado ni luchó; disparar en la Fase de Disparo no cuenta: «pasar la Fase de Lucha sin hacer nada más»)
      const helpers=S.models.filter(x=>x.alive&&x!==m&&x.side===m.side&&!x.paralysed&&G.touching(x,m)&&!isEngaged(S,x)&&!x.fought).length;
      const ds=[];for(let i=0;i<1+helpers;i++)ds.push(S.rng.d6());const r=Math.max(...ds);S.emit({e:'paralyseRecover',id:m.id,dice:r,all:ds},'01-p100');let rr=r;if(rr<6&&m.hero){const sp=mightBoost(S,m,'recuperar de Parálisis',6-rr);if(sp)rr=6}
      if(rr===6){m.paralysed=false;m.paraCh=false}else if(m.paraCh)hit3(S,m,5)}   // Canalizado: un impacto F5 al final de cada turno que siga Paralizado   // [06-p2] se puede usar Poder
    // Agotamiento: dura hasta que el lanzador llega a 0 de Voluntad o muere [01-p96]
    if(m.will<=0||!m.alive){m.auraCommand=0;m.auraDismay=0;m.furyOn=false;m.furyCh=false;m.terrorAura=false;m.tAuraCh=false;m.blinding=false;m.blindingEx=false}}
    for(const m of S.models)if(!S.models.some(c=>c.alive&&c.fortifyOwner===c&&c.will>0&&c.side===m.side&&dist(c.pos,m.pos)<=12))m.fortify=!!m.blessingGaladriel}
  // [01-p96] «Los efectos de un Poder Mágico terminan automáticamente si el lanzador muere o abandona el campo de batalla»: se deshacen los efectos Temporales que sigan en juego
  const TMP_CLEAR={'Immobilise/Transfix':x=>{x.transfixed=false;x.transfixHalf=false},'Command/Compel':x=>{x.transfixed=false;x.transfixHalf=false;x.compelled=false},'Bladewrath':x=>{x.bladewrath=0},'Enchanted Blades':x=>{x.rrWound=false;x.ebPlus=false},'Shroud of Shadows':x=>{x.invisible=false;x.shroudCh=false},'Protection of the Valar':x=>{x.noMagic=false}};
  function casterGone(S,c){const fx=c.tmpFx;if(!fx||!fx.length)return;c.tmpFx=[];
    for(const f of fx){const clr=TMP_CLEAR[f.name];if(!clr)continue;
      for(const x of f.tg){if(!x||typeof x!=='object')continue;if(S.models.some(o=>o!==c&&o.alive&&o.tmpFx&&o.tmpFx.some(g=>g.name===f.name&&g.tg.includes(x))))continue;clr(x);S.emit({e:'magicEnds',id:x.id,power:f.name,caster:c.id},'01-p96')}}}
  return {POW,castPhase,cast,castOptions,resist,endPhase,effect,casterGone}}
module.exports={install};
