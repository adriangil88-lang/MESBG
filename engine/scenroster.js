'use strict';
// Construye los participantes de un escenario del libro a partir de su lista impresa (PART) y prepara la partida.
const E=require('./game'),A=require('./armies');
const ALIAS={'Holfoot Bracegirdle, Shirriff-leader':'Holfoot Bracegirdle','Robin Smallburrow, Hobbit Shirriff':'Robin Smallburrow','Sid Briarthorn, Ruffian Chief':'Sid Briarthorn','Rowan Thistlewood, Ruffian Enforcer':'Rowan Thistlewood','Farmer Maggot with Grip, Fang and Wolf':'Farmer Maggot'};
const BREE={Mv:6,F:1,Sh:5,S:3,D:3,A:1,W:1,C:2};   // Bree Villagers [13-p11]: 6" 1/5+ S3 D3 A1 W1 C2
function parse(str){const m=/^(\d+)\s+(.*)$/.exec(str.trim());const n=m?+m[1]:1;let name=(m?m[2]:str).trim();let opt=null;
  const w=/^(.*?)\s+with\s+(whip|bow)$/i.exec(name);if(w){name=w[1];opt=w[2][0].toUpperCase()+w[2].slice(1).toLowerCase()}
  name=name.replace(/s$/,m=>m);const sing=name.replace(/^Ruffians$/,'Ruffian').replace(/^Hobbit (Militia|Shirriffs|Archers)$/,(a,b)=>'Hobbit '+b.replace(/s$/,'')).replace(/^Bree Villagers$/,'Bree Villager');
  return{n,name:ALIAS[name]||sing,opt}}
function roster(part,startId=1){const out=[];let id=startId;
  for(const side of ['good','evil'])for(const s of part[side]){const p=parse(s);
    if(s.startsWith('Farmer Maggot with')){out.push(A.build(E,id++,side,'Farmer Maggot',0,0,{}));for(const d of ['Grip','Fang','Wolf']){const m=A.build(E,id++,side,"Farmer Maggot's Dogs (Grip, Fang, Wolf)",0,0,{});m.name=d;out.push(m)}continue}
    for(let i=0;i<p.n;i++){let m;
      if(p.name==='Bree Villager'){m=E.mkModel(id++,side,'Bree Villager',BREE,0,0,{kw:['Man','Infantry'],weapon:{type:'dagger'}});}
      else{m=A.build(E,id++,side,p.name,0,0,{});if(p.opt)A.applyOptions(m,p.name,[p.opt])}
      m.side=side;out.push(m)}}
  return out}
module.exports={roster,parse};
