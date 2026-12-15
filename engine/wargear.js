'use strict';
// Mejoras de armadura y escudo [01-p92]: devuelve el bonus de Defensa. have = armadura que ya lleva: null|'armour'|'heavy'|'dwarf'|'heavydwarf'
function armourBonus(buy,have){
  if(buy==='armour')return 1;
  if(buy==='heavy'||buy==='dwarf')return have?1:2;                       // +2, o +1 si ya lleva armadura
  if(buy==='heavydwarf'){if(have==='heavy'||have==='dwarf'||have==='heavydwarf')return 1;return have?2:3}
  return 0}
const shieldBonus=1; // [01-p92] si no está ya en el perfil
module.exports={armourBonus,shieldBonus};
