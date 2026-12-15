// Torre de Señales de Azog [doc10-p94]: cuatro partes (Estandarte de Dol Guldur, de Gundabad, de Angmar y Cuerno de Gorgoroth), cada una Defensa 10 y 3 Heridas,
// cada una un blanco de Campo de Batalla aparte (se reutiliza el marco de asedio: m.siege con hp y 'disabled'; un enemigo que pase el turno en contacto sin hacer nada la desactiva).
// Cada parte debe estar tripulada por un Lugarteniente de Azog en contacto de peana; sin tripular o desactivada, su efecto se pierde.
const G=require('./geom');
const KEYS=['Dol Guldur','Gundabad','Angmar','Gorgoroth'];
const NAMES={'Dol Guldur':'Banner of Dol Guldur','Gundabad':'Banner of Gundabad','Angmar':'Banner of Angmar','Gorgoroth':'Horn of Gorgoroth'};
function install(H){
  // Coloca la torre y sus siete Lugartenientes [doc10-p94]: sobre el campo, no se mueve. pos = centro de la torre.
  function place(S,side,pos,idBase){
    const parts=[],lts=[];let id=idBase||9000;
    KEYS.forEach((k,i)=>{const m=H.mkModel(id++,side,'Signal Tower: '+NAMES[k],{Mv:0,F:0,Sh:7,S:0,D:10,A:0,W:3,C:10,M:0,Wi:0,Fa:0},pos.x+i*2.2,pos.y,{});
      m.siege={large:true,str:0,range:0,hp:3,volley:false,family:'tower',tower:k,static:true};m.towerPart=k;S.models.push(m);parts.push(m)});
    const P={Mv:6,F:4,Sh:5,S:4,D:5,A:1,W:1,C:4,M:1,Wi:1,Fa:1};
    for(let i=0;i<7;i++){const part=parts[i%4];const l=H.mkModel(id++,side,"Azog's Lieutenant",P,part.pos.x,part.pos.y+part.r+0.5*(1+Math.floor(i/4))+0.01,{hero:true,kw:['Orc','Gundabad','Infantry','Hero'],sr:{'Ancient Enemies':['Dwarf','Elf']}});
      l.towerLt=true;S.models.push(l);lts.push(l)}
    S.tower={side,parts,lts};return S.tower}
  const manned=(S,part)=>S.models.some(l=>l.alive&&l.towerLt&&l.side===part.side&&G.gap(l,part)<=0.1);
  const active=(S,side,key)=>{const T=S.tower;if(!T||T.side!==side)return false;const p=T.parts.find(x=>x.towerPart===key);return !!(p&&p.alive&&!p.siege.disabled&&manned(S,p))};
  const gund=m=>(m.kw||[]).some(k=>/^Gundabad$/i.test(k));
  return{
    place,active,manned,
    dolGuldur:(S,m)=>gund(m)&&active(S,m.side,'Dol Guldur'),                                     // cuenta como en alcance de un estandarte
    marchFree:(S,h)=>h.hero&&gund(h)&&active(S,h.side,'Gundabad'),                               // Marcha Heroica sin gastar Poder
    // Estandarte de Angmar (Gundabad: 6 ignora la Herida) y Insensible al Dolor (Berserker: 6, o 5+ con el Estandarte de Angmar activo) [doc10-p94, p98]; no acumulables: se usa una sola tirada
    angmarSave:(S,m)=>{const obl=!!(m.sr&&m.sr['Oblivious to Pain']),ang=gund(m)&&active(S,m.side,'Angmar');if(!obl&&!ang)return false;
      const need=obl&&ang?5:6;const r=S.rng.d6();S.emit({e:obl?'obliviousToPain':'angmarBanner',id:m.id,dice:r,need},'doc10-p94');return r>=need},
    horn:(S,m)=>active(S,m.side,'Gorgoroth'),                                                    // cuenta como Cuerno de guerra
    hornPenalty:(S,m)=>{const T=S.tower;return T&&T.side!==m.side&&active(S,T.side,'Gorgoroth')?1:0}  // todos los enemigos: -1 al Valor (no acumulable)
  }}
module.exports={install,KEYS};
