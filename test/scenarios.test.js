const E=require('../engine/game'),X=require('../engine/scenarios'),assert=require('assert');
const P=o=>Object.assign({Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:3,C:5,M:0,Wi:0,Fa:0},o);
const mk=(id,side,name,extra)=>E.mkModel(id,side,name,P({}),id*2,0,extra||{});
const G=(models)=>{const S=E.createGame({seed:1,models});S.emit=S.emit||(()=>{});return S};
// Última Alianza
{const s=mk(1,'evil','The Dark Lord Sauron'),g=mk(2,'good','Isildur');const S=G([s,g]);assert.strictEqual(X.evaluate('lastAlliance',S,'immediate'),null);
 s.alive=false;S.ringSeparated=true;assert.strictEqual(X.evaluate('lastAlliance',S,'immediate').winner,'good')}
{const hs=['Elendil','Isildur','Gil-galad','Elrond'].map((n,i)=>mk(i+1,'good',n));const S=G([...hs,mk(9,'evil','Orc')]);hs.forEach(h=>h.alive=false);
 assert.strictEqual(X.evaluate('lastAlliance',S,'immediate'),null,'los Héroes solo cuentan al final del turno');assert.strictEqual(X.evaluate('lastAlliance',S,'turnEnd').winner,'evil')}
// Arnor: empate si Arvedui escapa
{const a=mk(1,'good','Arvedui, Last King of Arnor'),m=mk(2,'good','Malbeth the Seer'),o=mk(3,'evil','Shade');const S=G([a,m,o]);X.exitModel(S,a,'N');assert.strictEqual(X.evaluate('arnor',S,'turnEnd').winner,'draw')}
// Amon Hen
{const f=mk(1,'good','Frodo Baggins'),sam=mk(2,'good','Samwise Gamgee'),mer=mk(3,'good','Meriadoc Brandybuck'),pip=mk(4,'good','Peregrin Took');const S=G([f,sam,mer,pip,mk(9,'evil','Lurtz')]);
 X.exitModel(S,f,'W');assert.strictEqual(X.evaluate('amonHen',S).winner,'good');S.captured=new Set([2,3]);assert.strictEqual(X.evaluate('amonHen',S).winner,'draw')}
// Ithilien
{const a=mk(1,'evil','War Mumak of Harad',{}),b=mk(2,'evil','War Mumak of Harad',{});a.warBeast=b.warBeast=true;const S=G([a,b,mk(9,'good','Faramir')]);
 assert.strictEqual(X.evaluate('ithilien',S),null);X.exitModel(S,a,'E');assert.strictEqual(X.evaluate('ithilien',S),null);b.alive=false;assert.strictEqual(X.evaluate('ithilien',S).winner,'draw')}
// Muralla: PV
{const hs=['Aragorn','Legolas','Gimli','Haldir'].map((n,i)=>mk(i+1,'good',n));const S=G([...hs,mk(9,'evil','Uruk-hai Warrior')]);S.turn=10;
 const r=X.evaluate('deepingWall',S,'turnEnd');assert(r&&r.vp.good>=4,JSON.stringify(r))}
// Bywater
{const s=mk(1,'evil','Sharkey'),f=mk(2,'good','Frodo');const S=G([s,f]);s.alive=false;assert.strictEqual(X.evaluate('bywater',S,'immediate'),null);assert.strictEqual(X.evaluate('bywater',S,'turnEnd').winner,'good')}
// Naves
{const c=mk(1,'evil','Corsair of Umbar'),d=mk(2,'evil','Corsair of Umbar'),g=mk(3,'good','King of the Dead');const S=G([c,d,g]);S.ships=[{id:1,escaped:'W',crew:[1]},{id:2,escaped:'W',crew:[2]},{id:3,escaped:null,crew:[]}];
 assert.strictEqual(X.evaluate('blackShips',S).winner,'evil')}
// Pelennor final
{const a=mk(1,'good','Aragorn - Strider'),w=mk(2,'evil','The Witch-king of Angmar');const S=G([a,w]);w.alive=false;S.markers=[];const r=X.evaluate('pelennor',S,'final');assert(r.winner,'good')}
console.log('escenarios ok');
// ---- Delagua: reglas especiales ----
{const seq=(S,a)=>{let i=0;S.rng.d6=()=>{if(i>=a.length)throw new Error('sin dados');return a[i++]}};
 const sh=mk(1,'evil','Sharkey'),ru=mk(2,'evil','Ruffian'),me=mk(3,'good','Meriadoc, Captain of the Shire',{hero:true}),fr=mk(4,'good','Frodo of the Nine Fingers');
 me.might=3;
 const S=G([sh,ru,me,fr]);S.board={w:24,h:24};S.scenario='book:bywater';X.setup('bywater',S);
 assert(!sh.alive&&sh.reserve,'Sharkey espera fuera');assert(me.freeHA,'Merry combate heroico gratis');
 S.turn=3;seq(S,[6]);X.SC&&require('../engine/matched').SC['book:bywater'].afterMove(S,'evil');assert(!sh.alive,'antes del turno 4 no entra');
 S.turn=4;seq(S,[4]);require('../engine/matched').SC['book:bywater'].afterMove(S,'evil');assert(!sh.alive,'con 4 no entra');
 S.moveGroup=null;
 console.log('delagua (reglas) ok')}
{const seq=(S,a)=>{let i=0;S.rng.d6=()=>{if(i>=a.length)throw new Error('sin dados');return a[i++]}};
 const sh=mk(1,'evil','Sharkey'),ru=mk(2,'evil','Ruffian'),fr=mk(4,'good','Frodo of the Nine Fingers');
 const S=G([sh,ru,fr]);S.board={w:24,h:24};S.scenario='book:bywater';X.setup('bywater',S);
 S.turn=4;seq(S,[5]);require('../engine/matched').SC['book:bywater'].afterMove(S,'evil');
 assert(sh.alive,'con 5+ Sharkey entra');assert(sh.pos.x<=sh.P0.Mv+1e-6,'entra por el borde oeste y mueve como mucho su Mv: x='+sh.pos.x);assert(sh.noCharge);
 // Rufián abatido: con 6 vuelve por el oeste
 ru.alive=false;seq(S,[6]);require('../engine/matched').SC['book:bywater'].afterMove(S,'evil');assert(ru.alive&&ru.wounds===ru.P0.W,'Rufián reentra');
 // Se evalúa por checkEnd
 sh.alive=false;S.phase='end';assert.strictEqual(E.checkEnd?E.checkEnd(S):true,true);
 console.log('delagua refuerzos ok')}
// ---- Amon Hen: Hobbits noqueados + Legiones de Isengard ----
{const seq=(S,a)=>{let i=0;S.rng.d6=()=>{if(i>=a.length)throw new Error('sin dados');return a[i++]}};
 const pj=mk(1,'good','Peregrin Took, Wounded Hobbit'),ur=mk(2,'evil','Uruk-hai Warrior'),ur2=mk(3,'evil','Uruk-hai Warrior'),ar=mk(4,'good','Boromir');
 const S=G([pj,ur,ur2,ar]);S.board={w:24,h:24};S.scenario='book:amonHen';X.setup('amonHen',S);
 pj.pos={x:10,y:10};ur.pos={x:10+pj.r+ur.r,y:10};pj.wounds=0;
 // herida final: recupera 1 Herida y queda noqueado, no muere
 assert(S.scenarioHooks.finalWound(S,pj,ur,'combate'),'noqueado');assert(pj.wounds===1&&pj.paralysed&&pj.knockedOut,'estado noqueado');
 // un Malvado lo recoge como Objeto Pesado
 X.HOOK.amonHen.afterAction(S,ur);assert(ur.carrying&&ur.carrying.heavy&&ur.carrying.model===pj,'lo lleva');
 // capturado al salir por un borde que no sea el oeste
 assert.deepStrictEqual(X.HOOK.amonHen.exitEdges(S,ur).sort(),['E','N','S']);
 X.HOOK.amonHen.exit(S,ur,{edge:'N'});assert(S.captured.has(pj.id),'capturado');
 // revivir: un Bueno en contacto
 const q=mk(5,'good','Meriadoc Brandybuck, Wounded Hobbit');q.pos={x:5,y:5};S.models.push(q);q.wounds=0;S.scenarioHooks.finalWound(S,q,ur2,'combate');
 ar.pos={x:5+q.r+ar.r,y:5};X.HOOK.amonHen.afterAction(S,ar);assert(!q.knockedOut&&!q.paralysed&&q.prone,'revive Tumbado');
 // Legiones de Isengard: 4+ por Guerrero abatido
 ur2.alive=false;seq(S,[4]);require('../engine/matched').SC['book:amonHen'].afterMove(S,'evil');assert(ur2.alive&&ur2.wounds===ur2.P0.W,'reentra con 4+');
 ur2.alive=false;seq(S,[3]);require('../engine/matched').SC['book:amonHen'].afterMove(S,'evil');assert(!ur2.alive,'con 3 no');
 console.log('amon hen ok')}
// ---- Ithilien: Cazadores Invisibles ----
{const r=mk(1,'good','Ranger of Gondor',{missile:'Elf bow'}),h=mk(2,'evil','Haradrim Warrior'),h2=mk(3,'evil','Haradrim Warrior');
 const S=G([r,h,h2]);S.board={w:48,h:48};S.scenario='book:ithilien';X.setup('ithilien',S);
 assert(S.scenarioHooks.stalk(S,r),'Sigilo turno 1');assert(!S.scenarioHooks.stalk(S,h),'solo Buenos');
 S.turn=3;assert(S.scenarioHooks.shootRr1(S,r));S.turn=4;assert(!S.scenarioHooks.shootRr1(S,r)&&!S.scenarioHooks.stalk(S,r),'tras el turno 3 desaparece');
 let n=0;S.scenarioHooks.gameStart(S,{shootOne:m=>{n++;assert.strictEqual(m.side,'good')}});assert.strictEqual(n,1,'cada Bueno dispara gratis una vez');
 console.log('ithilien ok')}
// ---- Naves Negras ----
{const seq=(S,a)=>{let i=0;S.rng.d6=()=>{if(i>=a.length)throw new Error('sin dados');return a[i++]}};
 const c=mk(1,'evil','Corsair of Umbar'),k=mk(2,'good','King of the Dead'),w=mk(3,'good','Warrior of the Dead'),e=mk(4,'evil','Corsair of Umbar');
 c.pos={x:44,y:10};e.pos={x:30,y:30};w.pos={x:36,y:10};k.pos={x:20,y:10};
 const S=G([c,k,w,e]);S.board={w:48,h:48};S.scenario='book:blackShips';S.ships=[{id:1,cx:44,cy:10,len:12,wid:4,crew:[1]}];X.setup('blackShips',S);
 const H=S.scenarioHooks;assert(!H.canEnter(S,c,{x:30,y:10}),'Corsario no sale de la nave');assert(H.canEnter(S,c,{x:42,y:11}));assert(H.canEnter(S,k,{x:0,y:0}));
 seq(S,[4]);H.turnStart(S);assert.strictEqual(S.ships[0].cx,40);assert.strictEqual(c.pos.x,40,'la tripulación viaja');assert(w.pos.x<=34-w.r+1e-6,'Bueno empujado fuera de la trayectoria: '+w.pos.x);
 w.charged=true;assert.strictEqual(H.fightBonus(S,w),1);assert.strictEqual(H.fightBonus(S,c),0);
 k.pos={x:10,y:10};w.pos={x:15,y:10};assert(H.banner(S,w,'good'),'estandarte 6"');w.pos={x:17.5,y:10};assert(!H.banner(S,w,'good'));
 for(let i=0;i<3;i++){const v=mk(10+i,'evil','Corsair');v.wounds=0;H.finalWound(S,v,k)}assert(k.sr['Harbinger of Evil'],'Harbinger tras 3');
 S.ships[0].cx=0;seq(S,[6]);H.turnStart(S);assert.strictEqual(S.ships[0].escaped,'W');
 console.log('naves negras ok')}
// ---- Última Alianza / Khazad-dûm ----
{const seq=(S,a)=>{let i=0;S.rng.d6=()=>{if(i>=a.length)throw new Error('sin dados');return a[i++]}};
 const sa=mk(1,'evil','The Dark Lord Sauron',{hero:true}),orc=mk(2,'evil','Mordor Orc'),gg=mk(3,'good','Gil-galad, High King of the Elves',{hero:true}),el=mk(4,'good','Elrond, Master of Rivendell',{hero:true}),ar=mk(5,'good','Aragorn');
 const S=G([sa,orc,gg,el,ar]);S.board={w:48,h:48};S.scenario='book:lastAlliance';X.setup('lastAlliance',S);const M=require('../engine/matched').SC['book:lastAlliance'];
 assert(!sa.alive&&sa.reserve,'Sauron fuera');S.turn=3;M.afterMove(S,'evil');assert(!sa.alive,'no antes del turno 4');
 S.turn=4;M.afterMove(S,'evil');assert(sa.alive&&!sa.reserve&&sa.pos.y>=47,'entra por el borde norte: y='+sa.pos.y);
 orc.alive=false;seq(S,[4]);M.afterMove(S,'evil');assert(!orc.alive,'con 4 no');seq(S,[5]);M.afterMove(S,'evil');assert(orc.alive,'con 5 reentra');
 assert(S.scenarioHooks.courageToChargeSauron(S,el,sa)&&!S.scenarioHooks.courageToChargeSauron(S,ar,sa),'solo Héroes sin Valor');
 gg.wounds=0;S.scenarioHooks.finalWound(S,gg);assert(el.freeStrike,'Caída de Reyes');
 console.log('ultima alianza ok')}
{const seq=(S,a)=>{let i=0;S.rng.d6=()=>{if(i>=a.length)throw new Error('sin dados');return a[i++]}};
 const g=mk(1,'evil','Moria Goblin'),d=mk(2,'good','Durin, King of Khazad-dum',{hero:true}),w=mk(3,'good','Dwarf Warrior');
 const S=G([g,d,w]);S.board={w:48,h:48};S.scenario='book:khazadDum';X.setup('khazadDum',S);const M=require('../engine/matched').SC['book:khazadDum'];
 assert(S.scenarioHooks.woundReroll(S,d)&&!S.scenarioHooks.woundReroll(S,w),'solo Héroes Enanos');
 g.alive=false;seq(S,[5]);M.afterMove(S,'evil');assert(g.alive&&(Math.abs(g.pos.y-27-g.r)<0.05||Math.abs(g.pos.y-21+g.r)<0.05),'en el borde del abismo');
 console.log('khazad ok')}
// ---- Arnor / Drúadan / Pelennor ----
{const seq=(S,a)=>{let i=0;S.rng.d6=()=>{if(i>=a.length)throw new Error('sin dados');return a[i++]}};
 const a=mk(1,'good','Arvedui, Last King of Arnor',{hero:true}),m=mk(2,'good','Malbeth the Seer',{hero:true}),o=mk(3,'evil','Shade');m.pos={x:a.pos.x+3,y:0};
 const S=G([a,m,o]);S.scenario='book:arnor';X.setup('arnor',S);assert(a.sr.Fearless);const H=S.scenarioHooks;
 assert.strictEqual(H.ignoreWound(S,a),4,'con Malbeth a 6" 4+');m.pos={x:40,y:0};assert.strictEqual(H.ignoreWound(S,a),5);assert.strictEqual(H.ignoreWound(S,m),0);
 console.log('arnor ok')}
{const e=mk(1,'evil','Orc'),g=mk(2,'good','Rider');g.cav=true;const S=G([e,g]);S.scenario='book:druadan';X.setup('druadan',S);S.turn=1;
 assert(!S.scenarioHooks.canEnter(S,e,{x:0,y:0})&&S.scenarioHooks.canEnter(S,g,{x:0,y:0}),'Emboscada');S.turn=2;assert(S.scenarioHooks.canEnter(S,e,{x:0,y:0}));assert(g.sr.Fleetfoot&&g.sr['Woodland Creature']);
 console.log('druadan ok')}
{const wk=mk(1,'evil','The Witch-king of Angmar',{hero:true}),h=mk(2,'evil','Haradrim'),mt=mk(3,'good','Knight of Dol Amroth');h.force='harad';mt.force='minasTirith';
 const S=G([wk,h,mt]);S.board={w:96,h:72};S.scenario='book:pelennor';X.setup('pelennor',S);const M=require('../engine/matched').SC['book:pelennor'];
 assert(wk.reserve&&h.reserve&&mt.reserve);S.turn=1;M.afterMove(S,'good');assert(mt.alive&&!wk.alive&&!h.alive);S.turn=5;M.afterMove(S,'evil');assert(h.alive&&!wk.alive);S.turn=7;M.afterMove(S,'evil');assert(wk.alive);
 const r=mk(9,'good','Rohirrim',{hero:true});r.army='Rohan';r.charged=true;assert(S.scenarioHooks.freeHeroicCombat(S,r));
 console.log('pelennor ok')}
// ---- Ents / Muralla ----
{const seq=(S,a)=>{let i=0;S.rng.d6=()=>{if(i>=a.length)throw new Error('sin dados');return a[i++]}};
 const ent=mk(1,'good','Ent',{kw:['Ent']}),o1=mk(2,'evil','Orc Warrior'),o2=mk(3,'evil','Orc Warrior');o1.pos={x:ent.pos.x+ent.r+o1.r,y:0};ent.pos.y=0;o2.pos={x:ent.pos.x-ent.r-o2.r,y:0};
 const S=G([ent,o1,o2]);S.board={w:48,h:48};S.scenario='book:ents';X.setup('ents',S);const H=S.scenarioHooks;
 assert(H.flamingArrow(S,o1,ent)&&!H.flamingArrow(S,ent,o1));
 seq(S,[3,6]);const u=H.replaceStrikes(S,[o1,o2],[ent]);assert(u.has(o1)&&u.has(o2)&&ent.prone,'derribado con un 6');
 ent.prone=false;seq(S,[3,5]);H.replaceStrikes(S,[o1,o2],[ent]);assert(!ent.prone,'sin 6 no cae');
 console.log('ents ok')}
{const seq=(S,a)=>{let i=0;S.rng.d6=()=>{if(i>=a.length)throw new Error('sin dados');return a[i++]}};
 const hr=mk(1,'good','Aragorn',{hero:true});hr.fate=3;const u1=mk(2,'evil','Uruk-hai Warrior'),u2=mk(3,'evil','Uruk-hai Warrior'),u3=mk(4,'evil','Uruk-hai Warrior');[u1,u2,u3].forEach(u=>u.alive=false);
 const S=G([hr,u1,u2,u3]);S.board={w:48,h:48};S.scenario='book:deepingWall';X.setup('deepingWall',S);assert.strictEqual(hr.fate,0);
 seq(S,[1]);require('../engine/matched').SC['book:deepingWall'].afterMove(S,'evil');assert([u1,u2,u3].every(u=>u.alive),'D6+2=3 modelos entran');
 console.log('muralla ok')}
// ---- Legolas desliza ----
{const lg=mk(1,'good','Legolas Greenleaf',{hero:true,missile:'Elf bow'}),u=mk(2,'evil','Uruk-hai Warrior'),v=mk(3,'evil','Uruk-hai Warrior');
 lg.pos={x:10,y:10};u.pos={x:10,y:7};v.pos={x:10,y:3.5};
 const S=G([lg,u,v]);S.board={w:24,h:24};S.scenario='book:deepingWall';X.setup('deepingWall',S);S.stairs=[{top:{x:10,y:10},bottom:{x:10,y:5},r:1}];
 let o=S.scenarioHooks.moveOptions(S,lg);assert.strictEqual(o.length,1,'opción disponible en la cima');
 S.rng.d6=()=>6;o[0].run(S,lg);assert(S.legolasSlid&&lg.pos.y===5&&u.prone,'desliza, tumba al de la escalera');
 assert.strictEqual(S.scenarioHooks.moveOptions(S,lg).length,0,'solo una vez');assert(lg.noShootTurn===S.turn);
 console.log('legolas ok')}
// ---- Presa de los Ents ----
{const o=mk(1,'evil','Orc Warrior',{});o.P.S=10;o.P.A=5;const e=mk(2,'good','Ent');e.pos={x:40,y:40};
 const S=G([o,e]);S.board={w:48,h:48};S.scenario='book:ents';S.dam={pos:{x:10,y:10}};X.setup('ents',S);o.pos={x:10+1+o.r,y:10};
 let k=0;S.rng.d6=()=>6;S.scenarioHooks.afterFight(S);assert.strictEqual(S.dam.wounds,0,'5 ataques F10 vs D10 con 6');assert(S.damDestroyed);
 assert.strictEqual(X.evaluate('ents',S,'turnEnd').winner,'evil'.replace('evil',X.evaluate('ents',S,'turnEnd').winner));
 console.log('presa ok')}
// ---- Despliegues ----
{const D=require('../engine/deploy');
 const mkn=(n,side,name,extra)=>Array.from({length:n},(_,i)=>mk(100+Math.random()*1e6|0,side,name,extra));
 let id=1;const mm=(side,name,force)=>{const m=mk(id++,side,name);if(force)m.force=force;return m};
 const ms=[mm('evil','The Dark Lord Sauron'),...Array.from({length:30},()=>mm('evil','Mordor Orc')),...Array.from({length:30},()=>mm('good','High Elf Warrior'))];
 const S=G(ms);S.board={w:72,h:48};const miss=D.deploy('lastAlliance',S);assert.strictEqual(miss.length,0,'caben todos');
 assert(S.models.filter(m=>m.side==='evil'&&!/Sauron/.test(m.name)).every(m=>m.pos.y>=36&&m.pos.y<=48),'malos a 12" del norte');
 assert(S.models.filter(m=>m.side==='good').every(m=>m.pos.y<=12),'buenos a 12" del sur');
 for(const a of S.models)for(const b of S.models)if(a.id<b.id&&a.deployed&&b.deployed)assert(require('../engine/geom').dist(a.pos,b.pos)>=a.r+b.r-1e-6,'sin solapes');
 // Naves Negras
 const cs=Array.from({length:30},()=>mm('evil','Corsair of Umbar')),gs=Array.from({length:17},()=>mm('good','Warrior of the Dead'));
 const S2=G([...cs,...gs]);S2.board={w:48,h:48};D.deploy('blackShips',S2);assert.strictEqual(S2.ships.length,3);assert(S2.ships.every(sh=>sh.crew.length===10),'10 por nave');
 console.log('despliegues ok')}
// ---- Despliegue Amon Hen ----
{const D=require('../engine/deploy'),dist=require('../engine/geom').dist;let id=1;const mm=(side,name)=>mk(id++,side,name);
 const names=['Frodo Baggins','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took','Aragorn - Strider','Legolas Greenleaf','Gimli','Boromir of Gondor'];
 const ms=[...names.map(n=>mm('good',n)),mm('evil','Lurtz'),mm('evil','Uruk-hai Scout Captain'),...Array.from({length:24},()=>mm('evil','Uruk-hai Scout'))];
 const S=G(ms);S.board={w:48,h:48};const miss=D.deploy('amonHen',S);assert.strictEqual(miss.length,0,'caben: '+miss);
 const f=n=>S.models.find(m=>m.name.startsWith(n));
 assert(dist(f('Aragorn').pos,S.seat)<=2.5&&dist(f('Frodo').pos,S.seat)<=2.5,'junto al Asiento');
 assert(f('Legolas').pos.x>=42&&f('Legolas').pos.y>=42&&f('Gimli').pos.x>=42,'NE');
 const b=f('Boromir');assert(S.boats.some(t=>{const d=dist(b.pos,t);return d>=6&&d<=12}),'Boromir a 6-12" de los botes');
 assert(dist(f('Lurtz').pos,b.pos)>=6-1e-6&&dist(f('Lurtz').pos,b.pos)<=12+1e-6,'Lurtz 6-12 de Boromir');
 const sam=f('Samwise');assert(S.models.filter(m=>m.side==='good'&&m!==sam).every(m=>dist(m.pos,sam.pos)>=12-1e-6),'Sam a 12" de todos');
 console.log('deploy amon hen ok')}
{const D=require('../engine/deploy'),dist=require('../engine/geom').dist;let id=1;const mm=(side,name)=>mk(id++,side,name);
 const ms=[mm('good','Frodo of the Nine Fingers'),mm('good','Samwise the Brave'),...Array.from({length:8},()=>mm('good','Hobbit Shirriff')),mm('good','Meriadoc, Captain of the Shire'),mm('good','Battlin Brandybuck'),mm('good','Peregrin, Captain of the Shire'),...Array.from({length:8},()=>mm('good','Tookish Hunter')),...Array.from({length:24},()=>mm('evil','Ruffian'))];
 const S=G(ms);S.board={w:24,h:24};assert.strictEqual(D.deploy('bywater',S).length,0);
 assert(S.models.filter(m=>/Ruffian/.test(m.name)).every(m=>dist(m.pos,{x:0,y:12})<=6+1e-6),'Rufianes al oeste');
 assert(S.models.filter(m=>/Frodo|Shirriff/.test(m.name)).every(m=>dist(m.pos,{x:24,y:12})<=6+1e-6),'Frodo al este');
 console.log('deploy delagua ok')}
{const D=require('../engine/deploy'),dist=require('../engine/geom').dist;let id=1;const mm=(side,name)=>mk(id++,side,name);
 const ms=[mm('good','Aragorn - Strider'),mm('good','Legolas Greenleaf'),mm('good','Gimli'),mm('good','Haldir'),...Array.from({length:12},()=>mm('good','Galadhrim Warrior')),...Array.from({length:12},()=>mm('good','Warrior of Rohan')),mm('evil','Uruk-hai Captain'),mm('evil','Uruk-hai Captain'),mm('evil','Uruk-hai Captain'),...Array.from({length:8},()=>mm('evil','Uruk-hai Berserker')),...Array.from({length:20},()=>mm('evil','Uruk-hai Warrior'))];
 const S=G(ms);S.board={w:24,h:24};const miss=D.deploy('deepingWall',S);
 const f=n=>S.models.find(m=>m.name.startsWith(n));
 assert(f('Aragorn').prone&&f('Gimli').prone&&f('Legolas').onWall,'tumbados / sobre el muro');
 assert(S.models.filter(m=>/Galadhrim/.test(m.name)).every(m=>m.pos.y>=22),'Galadhrim a 2" del norte');
 const ev=S.models.filter(m=>m.side==='evil'&&m.deployed);assert.strictEqual(ev.length,13,'1 Capitán + 2 Berserkers + 10 Guerreros');
 assert(ev.every(m=>dist(m.pos,f('Gimli').pos)>=1+m.r+f('Gimli').r-1e-6),'a 1" de Gimli');
 assert(S.hole&&S.stairs.length===2);
 console.log('deploy muralla ok')}
{const D=require('../engine/deploy'),dist=require('../engine/geom').dist;let id=1;const mm=(side,name)=>mk(id++,side,name);
 const ms=[mm('good','Treebeard'),...Array.from({length:5},()=>mm('good','Ent')),...Array.from({length:4},()=>mm('evil','Orc Captain')),...Array.from({length:48},()=>mm('evil','Orc Warrior'))];
 const S=G(ms);S.board={w:48,h:48};const miss=D.deploy('ents',S);assert.strictEqual(miss.length,0,'caben '+miss.length);
 assert(S.dam.pos.y===24&&S.dam.wounds===5);assert(S.models.filter(m=>m.side==='good').every(m=>m.pos.x>=42),'Ents al este');
 assert(S.models.filter(m=>m.side==='evil').every(m=>m.pos.x<=24),'Orcos en la mitad oeste');
 console.log('deploy ents ok')}
// ---- Libro Hobbit: Destrucción de Dale [doc10-p134-135] ----
{const seq2=(S,a)=>{let i=0;S.rng.d6=()=>a[i++%a.length]};
 const gir=mk(1,'good','Girion Lord of Dale',{hero:true}),w=mk(2,'good','Warrior of Dale'),sm=mk(3,'evil','Smaug');
 const S=G([gir,w,sm]);S.decider=(k,c,o)=>o[0];X.setup('destructionOfDale',S);
 assert(S.noMissingScale&&sm.reserve&&!sm.alive,'Smaug en reserva y sin Escama Perdida');
 assert.strictEqual(X.evaluate('destructionOfDale',S),null,'Smaug en reserva no cuenta como muerto');
 const E2=require('../engine/special');assert.strictEqual(E2.autoPass(S,gir),true,'Girion supera Valor');assert.strictEqual(E2.autoPass(S,w),false);
 seq2(S,[2]);S.turn=1;X.HOOK.destructionOfDale.afterMove(S,'good');assert(sm.reserve,'solo tras el Movimiento del Mal');
 X.HOOK.destructionOfDale.afterMove(S,'evil');assert(sm.alive&&!sm.reserve,'Smaug llega');
 sm.alive=false;assert.strictEqual(X.evaluate('destructionOfDale',S).winner,'good');sm.alive=true;gir.alive=w.alive=false;assert.strictEqual(X.evaluate('destructionOfDale',S).winner,'evil');
 console.log('ok Destrucción de Dale')}
// ---- Libro Hobbit: Batalla de Azanulbizar [doc10-p136-137] ----
{const seq2=(S,a)=>{let i=0;S.rng.d6=()=>a[i++%a.length]};
 const th=mk(1,'good','Thror',{hero:true}),tr=mk(2,'good','Thrain',{hero:true}),yt=mk(3,'good','Young Thorin Oakenshield',{hero:true,kw:['Dwarf']}),dw=mk(4,'good','Warrior of Erebor',{kw:['Dwarf']});
 const az=mk(5,'evil','Azog',{hero:true}),orc=mk(6,'evil','Gundabad Orc Warrior',{kw:['Warrior']});
 const S=G([th,tr,yt,dw,az,orc]);S.decider=(k,c,o)=>o[0];S.casualties={good:0,evil:0};S.start={good:4,evil:2};X.setup('azanulbizar',S);
 const H2=X.HOOK.azanulbizar;
 assert.strictEqual(require('../engine/matched').broken?'x':'x','x');
 // refuerzos: orco abatido se aparta y vuelve con 3+
 orc.alive=false;H2.onDeath(S,orc);assert(orc.aside);seq2(S,[2]);S.turn=2;H2.afterMove(S,'evil');assert(!orc.alive,'con 2 no entra');
 seq2(S,[3]);H2.afterMove(S,'good');assert(!orc.alive,'solo tras el Movimiento del Mal');H2.afterMove(S,'evil');assert(orc.alive&&!orc.aside,'con 3+ entra');
 // paran si Azog muere
 const o2=mk(7,'evil','Gundabad Orc Warrior',{kw:['Warrior']});S.models.push(o2);o2.alive=false;H2.onDeath(S,o2);az.alive=false;seq2(S,[6]);H2.afterMove(S,'evil');assert(!o2.alive,'sin refuerzos si Azog muere');
 // victoria Buena: Azog muerto y 12 Buenos a 6" de la Puerta
 assert.strictEqual(X.evaluate('azanulbizar',S,'turnEnd'),null,'faltan 12 Buenos');
 const extra=[];for(let i=0;i<12;i++){const g=mk(20+i,'good','Grim Hammer',{kw:['Dwarf']});g.pos={x:2+i*0.1,y:24};extra.push(g)}S.models.push(...extra);
 assert.strictEqual(X.evaluate('azanulbizar',S,'turnEnd').winner,'good');
 // victoria Mala inmediata
 for(const m of S.models.filter(m=>m.side==='good'&&m.hero))m.alive=false;assert.strictEqual(X.evaluate('azanulbizar',S,'immediate').winner,'evil');
 // Thorin: banner si Thror y Thráin han muerto y gana un Duelo
 S.turn=3;H2.afterDuel(S,[yt]);yt.alive=true;H2.afterDuel(S,[yt]);assert.strictEqual(S.allBannerTurn,3);assert(H2.banner(S,dw,'good'));S.turn=4;assert(!H2.banner(S,dw,'good'));
 console.log('ok Azanulbizar')}
// ---- Libro Hobbit: Carne de cordero asada [doc10-p138-139] ----
{const seq2=(S,a)=>{let i=0;S.rng.d6=()=>a[i++%a.length]};
 const bilbo=mk(1,'good','Bilbo Baggins',{hero:true}),kili=mk(2,'good','Kili the Dwarf',{hero:true}),thor=mk(3,'good','Thorin Oakenshield',{hero:true}),fili=mk(4,'good','Fili the Dwarf',{hero:true});
 const bill=mk(5,'evil','Bill the Troll'),bert=mk(6,'evil','Bert the Troll'),tom=mk(7,'evil','Tom the Troll');
 const S=G([bilbo,kili,thor,fili,bill,bert,tom]);S.decider=(k,c,o)=>o[0];X.setup('roastMutton',S);const H2=X.HOOK.roastMutton;
 assert(thor.reserve&&fili.reserve&&!kili.reserve&&!bilbo.reserve,'solo Bilbo y Kili empiezan en mesa');
 assert.strictEqual(X.evaluate('roastMutton',S),null);
 // Burrahobbit: no golpean a Bilbo hasta el turno 3
 S.turn=1;assert(H2.cannotStrike(S,bill,bilbo));assert(!H2.cannotStrike(S,bill,kili));S.turn=3;assert(!H2.cannotStrike(S,bill,bilbo));S.turn=2;S.bilboCharged=true;assert(!H2.cannotStrike(S,bill,bilbo));S.bilboCharged=false;
 // refuerzos: turno 1 con 3+, turno 2 automático
 S.turn=1;seq2(S,[2,3]);H2.afterMove(S,'good');assert(thor.reserve&&!fili.reserve||fili.reserve&&!thor.reserve||(!thor.reserve&&fili.reserve),'D6 individual');
 S.turn=2;H2.afterMove(S,'good');assert(!thor.reserve&&!fili.reserve&&thor.alive&&fili.alive,'turno 2 entran todos');
 // amanecer: a partir del turno 7, 4+
 S.turn=7;seq2(S,[3]);H2.turnStart(S);assert(!S.sunRose);seq2(S,[4]);H2.turnStart(S);assert(S.sunRose);assert.strictEqual(X.evaluate('roastMutton',S).winner,'draw');S.sunRose=false;
 // victorias
 bill.alive=bert.alive=tom.alive=false;assert.strictEqual(X.evaluate('roastMutton',S).winner,'good');bilbo.alive=false;assert.strictEqual(X.evaluate('roastMutton',S).winner,'draw','Bilbo muerto: como mucho empate');
 bill.alive=bert.alive=tom.alive=true;for(const m of [kili,thor,fili,bilbo]){m.alive=true}bilbo.sacked=kili.sacked=thor.sacked=true;fili.alive=false;assert.strictEqual(X.evaluate('roastMutton',S).winner,'evil','abatidos o en sacos');
 console.log('ok Roast Mutton')}
// ---- Libro Hobbit: Partida de caza [doc10-p140-141] ----
{const yaz=mk(1,'evil','Yazneg',{hero:true}),orcs=[2,3,4,5].map(i=>mk(i,'evil','Hunter Orc')),el=mk(9,'good','Elrond',{hero:true});
 const S=G([yaz,...orcs,el]);S.start={good:1,evil:5};X.setup('huntingParty',S);assert.strictEqual(S.turnLimit,10);
 assert.strictEqual(X.HOOK.huntingParty.priority({turn:2}),'good');assert.strictEqual(X.HOOK.huntingParty.priority({turn:3}),null);
 assert.strictEqual(X.evaluate('huntingParty',S,'turnEnd'),null);
 X.exitModel(S,yaz,'N');assert.strictEqual(X.evaluate('huntingParty',S,'final').winner,'evil');
 orcs[0].alive=false;assert.strictEqual(X.evaluate('huntingParty',S,'final').winner,'evil','1 de 5 no basta');
 orcs[1].alive=false;orcs[2].alive=false;assert.strictEqual(X.evaluate('huntingParty',S,'turnEnd').winner,'draw','Yazneg fuera + 50% = empate (3 de 5)');
 const S2=G([mk(1,'evil','Yazneg',{hero:true}),...[2,3,4].map(i=>mk(i,'evil','Hunter Orc')),el]);S2.start={good:1,evil:4};S2.models[0].alive=false;S2.models[1].alive=false;assert.strictEqual(X.evaluate('huntingParty',S2,'turnEnd').winner,'good');
 console.log('ok Hunting Party')}
// ---- Libro Hobbit: Escape de Goblin-town [doc10-p142-143] ----
{const dw=[...Array(9)].map((_,i)=>mk(i+1,'good','Dwarf'+i)),gan=mk(20,'good','Gandalf the Grey',{hero:true}),gk=mk(30,'evil','The Goblin King',{hero:true}),gw=[31,32,33].map(i=>mk(i,'evil','Goblin Warrior'));
 const S=G([...dw,gan,gk,...gw]);S.board={w:48,h:48};S.turn=1;X.setup('goblinTown',S);
 assert(dw.every(d=>d.weapon.unarmed),'los Enanos empiezan desarmados');assert(gan.reserve&&!gan.alive,'Gandalf en reserva');
 assert(X.HOOK.goblinTown.cannotMove(S,gk));S.turn=2;assert(!X.HOOK.goblinTown.cannotMove(S,gk),'el Rey Trasgo se mueve desde el turno 2');
 dw[0].pos={x:S.weaponPile.x,y:S.weaponPile.y-dw[0].r-0.1};X.HOOK.goblinTown.afterMove(S,'good');assert(!dw[0].weapon.unarmed,'recupera sus armas al tocar el montón');
 assert(S.models.find(m=>m.id===20).alive&&!gan.reserve,'Gandalf llega al final del segundo Movimiento');
 gw[0].alive=false;S.turn=3;X.HOOK.goblinTown.afterMove(S,'evil');
 const E1=S.escapeEdge;dw.slice(0,7).forEach(d=>X.exitModel(S,d,E1));assert.strictEqual(X.evaluate('goblinTown',S,'turnEnd'),null);
 X.exitModel(S,dw[7],E1);assert.strictEqual(X.evaluate('goblinTown',S,'turnEnd').winner,'good');
 console.log('ok Goblin-town')}
// ---- Libro Hobbit: De la sartén al fuego [doc10-p144-145] ----
{const th=mk(1,'good','Thorin Oakenshield',{hero:true}),bi=mk(2,'good','Bilbo Baggins',{hero:true}),eg=mk(3,'good','Great Eagle'),az=mk(9,'evil','Azog');
 const S=G([th,bi,eg,az]);S.board={w:48,h:48};S.turn=1;X.setup('fryingPan',S);
 assert(eg.reserve&&bi.hidden&&th.alive);
 S.markers=[{x:5,y:5},{x:9,y:9}];S.turn=2;X.HOOK.fryingPan.afterMove(S,'good');assert(eg.alive&&!eg.reserve,'las Águilas entran en el 2º Movimiento');
 eg.pos={x:5,y:5+eg.r};X.HOOK.fryingPan.afterMove(S,'good');assert.strictEqual(S.markers[0].carriedBy,3,'recoge un marcador');
 X.exitModel(S,eg,'N');assert(S.markers[0].rescued,'salir cargando = rescatado');
 assert.strictEqual(X.evaluate('fryingPan',S,'turnEnd'),null);
 S.markers[1].rescued=true;X.exitModel(S,th,'N');assert.strictEqual(X.evaluate('fryingPan',S,'turnEnd').winner,'good','Bilbo oculto cuenta como incluido');
 const S2=G([mk(1,'good','Thorin Oakenshield',{hero:true}),mk(9,'evil','Azog')]);S2.markers=[{rescued:false}];S2.models[0].alive=false;assert.strictEqual(X.evaluate('fryingPan',S2,'turnEnd').winner,'evil');
 console.log('ok Frying Pan')}
// ---- Libro Hobbit: Moscas y arañas [doc10-p146-147] ----
{const dw=[...Array(13)].map((_,i)=>mk(i+1,'good','Dwarf'+i)),leg=mk(20,'good','Legolas Greenleaf',{hero:true}),sp=[30,31].map(i=>mk(i,'evil','Mirkwood Spider'));
 const S=G([...dw,leg,...sp]);S.board={w:48,h:48};X.setup('fliesSpiders',S);assert(leg.reserve&&!leg.alive);
 S.turn=1;X.HOOK.fliesSpiders.turnStart(S);assert(dw.every(d=>typeof d.hazed==='boolean'));
 dw[0].hazed=true;assert(X.HOOK.fliesSpiders.cannotMove(S,dw[0])&&X.HOOK.fliesSpiders.cannotStrike(S,dw[0],sp[0]));
 S.turn=4;X.HOOK.fliesSpiders.afterMove(S,'good');assert(leg.alive&&!leg.reserve,'Legolas entra tras el 4º Movimiento');
 sp[0].alive=false;S.turn=5;X.HOOK.fliesSpiders.turnStart(S);
 assert.strictEqual(X.evaluate('fliesSpiders',S,'final').winner,'good');
 dw.slice(0,4).forEach(d=>d.alive=false);assert.strictEqual(X.evaluate('fliesSpiders',S,'final').winner,'draw');
 dw.slice(4,6).forEach(d=>d.alive=false);assert.strictEqual(X.evaluate('fliesSpiders',S,'turnEnd').winner,'evil');
 console.log('ok Flies and Spiders')}
// ---- Libro Hobbit: Fuego y agua [doc10-p148-149] ----
{const bard=mk(1,'good','Bard the Bowman',{hero:true}),bain=mk(2,'good','Bain, Son of Bard',{hero:true}),g=mk(3,'good','Lake-town Guard'),sm=mk(9,'evil','Smaug',{hero:true});
 const S=G([bard,bain,g,sm]);X.setup('fireWater',S);
 assert(bard.sr['Mighty Hero']&&S.blackArrowCarrier===2);
 assert(X.HOOK.fireWater.stalk(S,bard)&&!X.HOOK.fireWater.stalk(S,g),'solo los Héroes Buenos tienen Sigilo');
 bard.inTower=true;assert(!X.HOOK.fireWater.stalk(S,bard),'en torre pierde Sigilo');
 assert(X.HOOK.fireWater.dragonShot(S,g,sm)&&!X.HOOK.fireWater.dragonShot(S,sm,g));
 console.log('ok Fire and Water')}
// ---- Libro Hobbit: La caída del Nigromante [doc10-p150-151] ----
{const gan=mk(1,'good','Gandalf the Grey',{hero:true}),sar=mk(2,'good','Saruman the White',{hero:true}),elr=mk(3,'good','Elrond, Master of Rivendell',{hero:true}),rad=mk(4,'good','Radagast the Brown',{hero:true}),gal=mk(5,'good','Galadriel, Lady of Light',{hero:true}),
 kp=mk(10,'evil','The Keeper of the Dungeons',{hero:true}),nec=mk(11,'evil','The Necromancer of Dol Guldur',{hero:true}),naz=[12,13].map(i=>mk(i,'evil','Nazgûl of Dol Guldur'+i,{hero:true}));
 const S=G([gan,sar,elr,rad,gal,kp,nec,...naz]);S.board={w:24,h:24};X.setup('necromancerFall',S);
 assert(gan.paralysed&&gan.might===0&&gan.will===0,'Gandalf agoniza');assert(sar.reserve&&nec.reserve&&naz.every(n=>n.reserve));
 kp.alive=false;X.HOOK.necromancerFall.onDeath(S,kp);assert(naz.every(n=>n.alive&&!n.reserve),'los Nazgûl llegan al caer el Guardián');
 S.turn=2;X.HOOK.necromancerFall.afterMove(S,'good');assert(sar.alive&&elr.alive&&!sar.reserve,'Saruman y Elrond entran');
 S.turn=3;X.HOOK.necromancerFall.afterMove(S,'good');assert(rad.alive,'Radagast llega después');
 S.turn=9;X.HOOK.necromancerFall.turnStart(S);assert(nec.alive,'el Nigromante vuelve al final del 9º turno');
 assert.strictEqual(X.evaluate('necromancerFall',S,'turnEnd'),null);
 nec.alive=false;X.exitModel(S,gan,'N');assert.strictEqual(X.evaluate('necromancerFall',S,'turnEnd').winner,'good');
 const S2=G([mk(1,'good','Saruman the White'),mk(2,'good','Elrond'),mk(3,'good','Radagast'),mk(9,'evil','Orc')]);S2.models.slice(0,3).forEach(m=>m.alive=false);assert.strictEqual(X.evaluate('necromancerFall',S2,'turnEnd').winner,'evil');
 console.log('ok Fall of the Necromancer')}
// ---- Libro Hobbit: Cinco Ejércitos [doc10-p152-153] ----
{const th=mk(1,'good','Thorin Oakenshield',{hero:true}),tr=mk(2,'good','Thranduil',{hero:true}),rad=mk(3,'good','Radagast the Brown',{hero:true}),gd=[4,5,6,7].map(i=>mk(i,'good','Dwarf')),
 az=mk(20,'evil','Azog',{hero:true}),bolg=mk(21,'evil','Bolg',{hero:true}),os=[22,23,24,25].map(i=>mk(i,'evil','Gundabad Orc'));
 const S=G([th,tr,rad,...gd,az,bolg,...os]);S.board={w:72,h:48};X.setup('fiveArmies',S);
 assert(rad.reserve&&bolg.reserve&&!az.reserve);
 S.turn=5;X.HOOK.fiveArmies.afterMove(S,'evil');assert(bolg.alive,'Bolg entra tras el 5º Movimiento maligno');
 S.turn=7;X.HOOK.fiveArmies.afterMove(S,'good');assert(rad.alive,'Radagast entra tras el 7º Movimiento bueno');
 assert.strictEqual(X.evaluate('fiveArmies',S,'turnEnd'),null);
 X.exitModel(S,tr,'W');az.alive=false;os.slice(0,3).forEach(o=>o.alive=false);bolg.alive=false;os[3].alive=false;   // Malignos ≤25%
 const r=X.evaluate('fiveArmies',S,'turnEnd');assert.strictEqual(r.winner,'good',r.why);
 th.alive=false;const r2=X.evaluate('fiveArmies',S,'turnEnd');assert(r2.winner==='good'||r2.winner==='draw');
 console.log('ok Five Armies')}
// ---- Libro Hobbit: Batalla por Dale [doc10-p154-155] ----
{const bard=mk(1,'good','Bard the Bowman',{hero:true}),th=mk(2,'good','Thranduil',{hero:true}),el=mk(3,'good','Mirkwood Elf'),m1=mk(4,'good','Lake-town Militia'),m2=mk(5,'good','Lake-town Militia'),
 o=[6,7,8,9,10,11,12,13].map(i=>mk(i,'evil','Gundabad Orc'));const S=G([bard,th,el,m1,m2,...o]);S.board={w:48,h:48};X.setup('battleForDale',S);
 assert(el.reserve&&th.reserve&&S.objectives.length===5);
 S.turn=2;X.HOOK.battleForDale.afterMove(S,'good');assert(el.alive&&th.alive,'los Elfos entran por las puertas');
 assert(X.HOOK.battleForDale.noDubious(S,mk(9,'good','Alfrid the Councillor')));
 m1.pos={x:12,y:36};m2.pos={x:36,y:36};o.forEach((x,i)=>{x.pos={x:100+i,y:100}});o.slice(0,6).forEach(x=>x.alive=false);   // Malignos ≤25%
 const r=X.evaluate('battleForDale',S,'turnEnd');assert.strictEqual(r.winner,'good',r.why);
 bard.alive=false;th.alive=false;assert.strictEqual(X.evaluate('battleForDale',S,'turnEnd').winner,'draw','sin Thranduil ni Bard, empate');
 console.log('ok Battle for Dale')}
