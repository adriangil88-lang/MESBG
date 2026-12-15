'use strict';
// Construcción de ejércitos para la interfaz: lista de unidades de un ejército y generador automático validado por el propio motor.
const nz=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const sing=w=>w.replace(/ies$/,'y').replace(/ves$/,'f').replace(/(ch|sh|x|ss)es$/,'$1').replace(/s$/,'');
let CAT_N=null;
function resolve(rt,raw){const CAT=rt.AR.CAT;if(!CAT_N||CAT_N.src!==CAT){CAT_N={src:CAT,map:new Map(Object.keys(CAT).map(k=>[nz(k),k]))}}
  const base=String(raw).replace(/\s*\(.*$/,'').trim();const parts=base.split(/ & | and /).map(x=>x.trim()).filter(Boolean);const out=[];
  for(const p of (parts.length>1&&!CAT_N.map.has(nz(base))?parts:[base])){const n=nz(p),w=n.split(' '),i=w.indexOf('of');
    const vs=[n,w.map(sing).join(' ')];if(i>0)vs.push([...w.slice(0,i-1),sing(w[i-1]),...w.slice(i)].join(' '));vs.push(sing(n));
    for(const v of vs){if(CAT_N.map.has(v)){out.push(CAT_N.map.get(v));break}}
    if(out.length===0||out[out.length-1]===undefined){}
    // prefijo (p. ej. "Elrond, Master of Rivendell" ya normalizado)
  }
  return out}
function unitsOf(rt,army){
  const L=rt.armyLists().find(l=>l.army===army);if(!L)return[];const CAT=rt.AR.CAT,seen=new Set(),out=[];
  for(const raw of L.composition||[])for(const n of resolve(rt,raw)){const c=CAT[n];
    if(c&&!seen.has(n)){seen.add(n);out.push({name:n,pts:c.pts||0,hero:!!c.hero,tier:c.tier||0})}}
  return out}
// spec: {warbands:[{captain:'nombre',followers:{nombre:n}}]}  ->  especificación del motor
function toSpec(army,warbands){return{contingents:[{army,warbands:warbands.map(w=>({captain:{name:w.captain},followers:Object.entries(w.followers||{}).filter(([,n])=>n>0).map(([name,count])=>({name,count}))}))}]}}
function assemble(rt,side,army,warbands){try{return rt.AR.assembleForce(rt.E,side,toSpec(army,warbands))}catch(e){return null}}
const ok=f=>f&&f.validation&&f.validation.errors.length===0;
const MM=require('../engine/matched'),partnerOf=n=>{const p=MM.PAIRS.find(q=>q[0]===n);return p?{[p[1]]:1}:{}},isSecond=n=>MM.PAIRS.some(q=>q[1]===n);   // [01-p131] Héroes en pareja: el primero es capitán y trae al segundo
function autoBuild(rt,side,army,budget,rnd){
  rnd=rnd||Math.random;const U=unitsOf(rt,army);const heroes=U.filter(u=>u.hero).sort((a,b)=>(a.tier||9)-(b.tier||9));
  const troops=U.filter(u=>!u.hero&&u.pts>0);let wbs=null,force=null;
  const cands=heroes.filter(h=>h.pts<=budget&&!isSecond(h.name));if(!cands.length)return null;
  for(let t=0;t<12&&!wbs;t++){const cap=cands[Math.floor(rnd()*Math.min(cands.length,4))];const tw=[{captain:cap.name,followers:partnerOf(cap.name)}];const f=assemble(rt,side,army,tw);if(ok(f)){wbs=tw;force=f}}
  if(!wbs)return null;
  let fails=0;
  while(force.points<budget&&fails<40){
    const room=budget-force.points;const pool=troops.filter(u=>u.pts<=room);const hpool=heroes.filter(h=>h.pts<=room&&!isSecond(h.name)&&!wbs.some(w=>w.captain===h.name));
    let tryW=wbs.map(w=>({captain:w.captain,followers:Object.assign({},w.followers)}));
    if(hpool.length&&(rnd()<0.12||!pool.length))(()=>{const hn=hpool[Math.floor(rnd()*hpool.length)].name;tryW.push({captain:hn,followers:partnerOf(hn)})})();
    else if(pool.length){const u=pool[Math.floor(rnd()*pool.length)];const w=tryW[Math.floor(rnd()*tryW.length)];w.followers[u.name]=(w.followers[u.name]||0)+1}
    else break;
    const f=assemble(rt,side,army,tryW);if(ok(f)&&f.points<=budget){wbs=tryW;force=f;fails=0}else fails++}
  return{army,warbands:wbs,force}}
module.exports={unitsOf,toSpec,assemble,ok,autoBuild};
