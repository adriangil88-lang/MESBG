'use strict';
// Escenarios del libro y campañas desde la interfaz: ui/runner.buildBook (IA vs IA y con jugador humano), resultado y campañas 14-17 + Fantasy Fellowship
const assert=require('assert');const RN=require('../ui/runner.js'),rtf=require('../audit/rt.js');
const F=require('../engine/fantasy');
const base=()=>({ringbearer:{name:'Bilbo Baggins'},companion:{name:'Hamfast Gaffer Gamgee'},members:[{slot:3,name:'Barliman Butterbur'},{slot:4,name:'Paladin Took'},{slot:5,name:'Gandalf the Grey'},{slot:6,name:'Aragorn - Strider',gear:['Bow']},{slot:7,name:'Elladan & Elrohir',gear:['Elf bows']},{slot:9,name:'Halbarad',gear:['Banner of Arwen Evenstar']}]});
const cases=[['libre',null,'celebrant'],['gondor',{results:{}},'defenceOsgiliath14'],['north',{kind:'north',results:{}},null],['journey',{kind:'journey',results:{}},'maggotCrop'],['fantasy',F.newCampaign(base()),'buckleberryFerry']];
for(const [nm,C,id0] of cases){
  let id=id0;if(!id){const O=require('../engine/campaign16').ORDER;id=O[0].id}
  const cfg={seed:5,human:null,level:'facil',book:{id,campaign:C},turns:12,log:[]};
  const S=RN.build(rtf(),cfg);assert(S.models.length>2,nm+': modelos');assert.strictEqual(S.scenarioId,id);
  const und=S.models.filter(m=>m.alive&&!m.deployed&&!m.reserve);
  const out=S.models.filter(m=>m.alive&&!m.reserve&&(!m.pos||Math.abs(m.pos.x)>S.board.w||Math.abs(m.pos.y)>S.board.h));
  assert.strictEqual(out.length,0,nm+': todos los modelos desplegados dentro del tablero');
  const r=RN.run(rtf(),cfg);assert(!r.pending&&r.winner!==undefined,nm+': partida IA vs IA termina');
  const res=RN.bookResult(r.S);assert(res&&['good','evil','draw'].includes(res.winner),nm+': resultado '+JSON.stringify(res&&res.winner));
  console.log(nm,id,'turno',r.S.turn,'ganador',res.winner,'sin desplegar',und.length)}
// fantasy: los sustitutos están en el tablero con el nombre de su perfil y sin Héroes originales sustituidos
{const C=F.newCampaign(base()),S=RN.build(rtf(),{seed:5,human:null,level:'facil',book:{id:'weathertop',campaign:C},turns:3,log:[]});
  const names=S.models.filter(m=>m.side==='good'&&m.hero).map(m=>m.name);
  assert(names.some(n=>/Bilbo/.test(n))&&!names.some(n=>/^Frodo/.test(n)),'Bilbo (Portador) en lugar de Frodo: '+names);
  assert(S.models.filter(m=>m.side==='good'&&m.hero).every(m=>m.deployed!==false&&m.pos),'héroes desplegados')}
// con humano: aparecen decisiones y avisos
{const cfg={seed:3,human:'good',level:'facil',book:{id:'celebrant',campaign:null},turns:12,log:[]};let n=0,pend=0,acks=0;
  while(n++<40){const r=RN.run(rtf(),cfg);if(!r.pending)break;pend++;if(r.pending.kind==='ack'){acks++;cfg.log.push(-1)}else cfg.log.push(0)}
  assert(pend>0,'el jugador humano recibe decisiones o avisos');console.log('humano: pendientes',pend,'avisos',acks)}
console.log('ui_book ok');
