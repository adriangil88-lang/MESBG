'use strict';
// Construye los participantes de un escenario del libro a partir de su lista impresa (PART) y prepara la partida.
const E=require('./game'),A=require('./armies');
const ALIAS={'Sharkey & Worm':'Sharkey','Holfoot Bracegirdle, Shirriff-leader':'Holfoot Bracegirdle','Robin Smallburrow, Hobbit Shirriff':'Robin Smallburrow','Sid Briarthorn, Ruffian Chief':'Sid Briarthorn','Rowan Thistlewood, Ruffian Enforcer':'Rowan Thistlewood','Farmer Maggot with Grip, Fang and Wolf':'Farmer Maggot'};
const BREE={Mv:6,F:1,Sh:5,S:3,D:3,A:1,W:1,C:2};   // Bree Villagers [13-p11]: 6" 1/5+ S3 D3 A1 W1 C2
function parse(str){const m=/^(\d+)\s+(.*)$/.exec(str.trim());const n=m?+m[1]:1;let name=(m?m[2]:str).trim();let opt=null;
  const opts=[];let mm;
  while((mm=/^(.*?)\s+(?:with|on)\s+(whip|bow|shield|pony)$/i.exec(name))){name=mm[1];const o=mm[2][0].toUpperCase()+mm[2].slice(1).toLowerCase();opts.push(o);if(/^(Whip|Bow)$/.test(o))opt=o}
  const op2=opts.filter(o=>o!==opt);
  name=name.replace(/s$/,m=>m);const sing=name.replace(/^Ruffians$/,'Ruffian').replace(/^Hobbit (Militia|Shirriffs|Archers)$/,(a,b)=>'Hobbit '+b.replace(/s$/,'')).replace(/^Bree Villagers$/,'Bree Villager');
  return{n,name:ALIAS[name]||sing,opt,opts:op2}}
// Variantes de los libros: Battlin' Brandybucks = Hobbit Militia con Fuerza 3 (Merry); Tookish Hunters = Hobbit Archers con Pelea 3/3+ (Pippin) [13-p52]
const VAR={"battlin' brandybuck":{base:'Hobbit Militia',P:{S:3}},"battlin' brandybucks":{base:'Hobbit Militia',P:{S:3}},"tookish hunter":{base:'Hobbit Archer',P:{F:3}},"tookish hunters":{base:'Hobbit Archer',P:{F:3}}};
function buildOne(side,id,p){const v=VAR[p.name.toLowerCase().replace(/[‘’]/g,"'")];
  if(v){const m=A.build(E,id,side,v.base,0,0,{});Object.assign(m.P,v.P);m.P0=Object.assign({},m.P0||{},v.P);m.name=p.name.replace(/s$/,'').replace(/[‘’]/g,"'");return m}
  const m=A.build(E,id,side,p.name,0,0,{});const opts=[...(p.opts||[])];if(p.opt)opts.push(p.opt);if(opts.length)A.applyOptions(m,p.name,opts);return m}
function roster(part,startId=1){const out=[];let id=startId;
  for(const side of ['good','evil'])for(const s of part[side]){const p=parse(s);
    if(s==='Sharkey & Worm'){out.push(A.build(E,id++,side,'Sharkey',0,0,{}));out.push(A.build(E,id++,side,'Worm',0,0,{}));continue}
    if(s.startsWith('Farmer Maggot with')){out.push(A.build(E,id++,side,'Farmer Maggot',0,0,{}));for(const d of ['Grip','Fang','Wolf']){const m=A.build(E,id++,side,"Farmer Maggot's Dogs (Grip, Fang, Wolf)",0,0,{});m.name=d;out.push(m)}continue}
    for(let i=0;i<p.n;i++){let m;
      if(p.name==='Bree Villager'){m=E.mkModel(id++,side,'Bree Villager',BREE,0,0,{kw:['Man','Infantry'],weapon:{type:'dagger'}});}
      else{m=buildOne(side,id++,p)}
      m.side=side;out.push(m)}}
  return out}
module.exports={roster,parse};
