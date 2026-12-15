// Wanderers in the Wild [02-p110-112]: fuera de la Matriz; aliados según el perfil
const assert=require('assert'),E=require('../engine/game'),A=require('../engine/armies');
const mk=(army,cap)=>({army,warbands:[{captain:{name:cap,options:[]},followers:cap==='Murin'?[{name:'Drar',count:1}]:[]}]});
const lv=(cs)=>{try{return A.assembleForce(E,'good',{contingents:cs}).validation}catch(e){return{errors:[e.message]}}};
let v=lv([mk('Wanderers in the Wild','Tom Bombadil')]);assert(v.errors.some(e=>/Menores/.test(e)),'Tom (Independiente) no puede ser el líder [01-p133]');
v=lv([mk('Wanderers in the Wild','Tom Bombadil'),mk('Rohan','Théoden, King of Rohan')]);console.log(v.level,v.errors);assert.strictEqual(v.level,'convenient');
v=lv([mk('Wanderers in the Wild','Murin')]);assert(!v.errors.length,String(v.errors));
v=lv([mk('Wanderers in the Wild','Murin'),mk('Rohan','Théoden, King of Rohan')]);assert.strictEqual(v.level,'convenient');
v=lv([mk('Wanderers in the Wild','Murin'),mk('Minas Tirith','Cirion, Lieutenant of Amon Barad')]);assert.strictEqual(v.level,'historical','Mûrin y Drár: Históricos con Minas Tirith si está Cirion');
v=lv([mk('Wanderers in the Wild','Murin'),mk('Minas Tirith','Denethor, Steward of Gondor')]);assert.strictEqual(v.level,'convenient');
v=lv([mk('Wanderers in the Wild','Murin'),mk('Army of Lake-town','Bard the Bowman')]);assert.strictEqual(v.level,'impossible','Mûrin y Drár: Imposibles con el resto');
console.log('wanderers ok');
// [01-p131] Héroes en pareja: Elladan y Elrohir, Mûrin y Drár se compran juntos (el otro es seguidor)
{const M=require('../engine/matched');const h=(n,t)=>({name:n,hero:true,tier:t,named:true});
 assert(M.validate([{captain:h('Murin',3),followers:[]}],{}).some(e=>/juntos/.test(e)),'Mûrin solo no vale');
 assert(!M.validate([{captain:h('Murin',3),followers:[h('Drar',3)]}],{}).length,'Mûrin con Drár vale');
 assert(!M.validate([{captain:h('Drar',3),followers:[h('Murin',3)]}],{}).length,'el capitán puede ser cualquiera');
 assert(M.validate([{captain:h('Elladan',3),followers:[h('Gimli',3)]}],{}).length>0,'otros Héroes siguen sin poder ser seguidores');}
console.log('pairs ok');
