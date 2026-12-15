'use strict';
// Prueba de robustez: partidas con decisiones aleatorias y fuerzas reales (ejércitos Hobbit); busca excepciones y cuelgues.
// Uso: node test/stress.js [partidas] [semilla]
const E=require('../engine/game');const AR=require('../engine/armies');const {makeRng}=require('../engine/rng');
const N=+process.argv[2]||12,SEED=+process.argv[3]||1;
const F=(n,c)=>({name:n,count:c});
const LISTS=[
 {side:'good',army:"Thorin's Company",wb:[{captain:{name:'Thorin Oakenshield'},followers:['Balin the Dwarf','Dwalin the Dwarf','Kili the Dwarf','Fili the Dwarf','Gandalf the Grey'].map(n=>F(n,1))}]},
 {side:'good',army:'Rivendell',wb:[{captain:{name:'Elrond Master of Rivendell'},followers:[F('Rivendell Knight',3),F('High Elf Warrior',3)]},{captain:{name:'Glorfindel Lord of the West'},followers:[F('High Elf Warrior',3)]}]},
 {side:'good',army:'Iron Hills',wb:[{captain:{name:'Dain Ironfoot Lord of the Iron Hills'},followers:[F('Iron Hills Dwarf',6)]}]},
 {side:'good',army:'Army of Thror',wb:[{captain:{name:'Thror'},followers:[F('Warrior of Erebor',6)]}]},
 {side:'good',army:'Halls of Thranduil',wb:[{captain:{name:'Mirkwood Ranger Captain'},followers:[F('Wood Elf Sentinel',3),F('Mirkwood Ranger',3)]}]},
 {side:'evil',army:'Goblin-town',wb:[{captain:{name:'Goblin Mercenary Captain'},followers:[F('Goblin Mercenary',8)]}]},
 {side:'evil',army:"Azog's Legion",wb:[{captain:{name:'Azog'},followers:[F('Gundabad Orc Warrior',6),F('Catapult Troll',1)]}]},
 {side:'evil',army:"Azog's Hunters",wb:[{captain:{name:'Bolg'},followers:[F('Hunter Orc',6)]}]},
 {side:'evil',army:"Azog's Legion",wb:[{captain:{name:'Gundabad Orc Captain'},followers:[F('Gundabad Orc Warrior',6),F('Troll Brute',1)]}]},
];
// decisor ávido: carga si puede, si no avanza hacia el enemigo más cercano; el resto, al azar
const rnd=(r,o)=>o[Math.floor(r.d6()/7*o.length*0.999)%o.length];
function greedy(S,r,k,c,o){
  if(k==='moveAction'){const ch=o.filter(a=>a&&a.kind==='charge');if(ch.length)return ch[0];
    const m=c.model,foes=S.models.filter(x=>x.alive&&x.side!==m.side);if(!foes.length)return o[0];
    const dd=p=>Math.min(...foes.map(f=>Math.hypot(f.pos.x-p.x,f.pos.y-p.y)));
    const mv=o.filter(a=>a&&a.kind==='move');if(mv.length)return mv.reduce((b,a)=>dd(a.dest)<dd(b.dest)?a:b);return o[0]}
  if(k==='ambushReserve'||k==='ambushArrive')return true;
  if(k==='siegeTarget'||k==='sentinelSong'||k==='castPower')return o.length>1?o[1]:o[0];
  return rnd(r,o)}
let fails=0,done=0;const EVC={};
for(let i=0;i<N;i++){const r=makeRng(SEED*1000+i);
  const good=LISTS.filter(l=>l.side==='good'),evil=LISTS.filter(l=>l.side==='evil');
  const pick=(a)=>a[Math.floor(r.d6()/7*a.length*0.999)%a.length];
  const lg=pick(good),le=pick(evil);const models=[],forces=[];let x0=0;
  for(const [l,side] of [[lg,'good'],[le,'evil']]){
    const out=AR.assembleForce(E,side,{contingents:[{army:l.army,warbands:l.wb.map(w=>({captain:{name:w.captain.name},followers:w.followers.map(f=>({name:f.name,count:f.count}))}))}]});
    const sx=side==='good'?-14:14;out.models.forEach((m,k)=>{m.pos={x:sx+(side==='good'?1:-1)*Math.floor(k/4)*1.3,y:-6+(k%4)*3};m.id=m.id+(side==='good'?0:1000)});
    if(out.models[0]){out.models[0].leader=true}
    models.push(...out.models);forces.push(out)}
  let S;
  try{S=E.createGame({seed:SEED*1000+i,models,turnLimit:8,log:ev=>{EVC[ev.e]=(EVC[ev.e]||0)+1},decider:(k,c,o)=>greedy(S,r,k,c,o)});
    for(const f of forces)f.install(S);
    E.playGame(S);done++}
  catch(e){fails++;console.log(`FALLO partida ${i} (${lg.army} vs ${le.army}):`,String(e.stack||e).split('\n').slice(0,4).join(' | '))}}
const keys=['siegeRoll','catapultMalfunction','ambushArrive','crushingBlow','wound','charge','enchantingSong','madrigalMoved','ironHillsMod','lordWestDuel','ambushTest'];console.log('eventos:',keys.map(k=>k+'='+(EVC[k]||0)).join(' '));
console.log(`stress: ${done}/${N} partidas completas, ${fails} fallos`);
process.exit(fails?1:0);
