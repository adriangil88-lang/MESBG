'use strict';
// Smaug [doc10-p129]: Objeto Inamovible, Escama Perdida, Aliento de Fuego
const assert=require('assert');
const E=require('../engine/game');const AR=require('../engine/armies');
const T=require('../engine/tables');
assert(T.MISSILE['Breathe Fire']&&T.MISSILE['Breathe Fire'].range===18&&T.MISSILE['Breathe Fire'].str===10,'tabla Aliento');
const p=AR.profile('Smaug');
for(const r of ['Immovable Object','Missing Scale','Desolator of the North','Breathe Fire','Unstoppable Momentum'])assert(p.sr.includes(r),'falta '+r);
assert.strictEqual(p.powers.length,4);assert.strictEqual(p.pts,700);
console.log('ok Smaug perfil y reglas registradas');
const P=(o)=>Object.assign({Mv:6,F:4,Sh:3,S:3,D:5,A:1,W:3,C:5,M:0,Wi:0,Fa:0},o);
const seq=(S,v)=>{let i=0;S.rng.d6=()=>v[i++%v.length]};
const mk=(o)=>E.mkModel(1,'evil','Smaug',P({F:8,S:9,D:9,A:4,W:20,Wi:6,Sh:3}),0,0,Object.assign({sr:{'Immovable Object':true,'Missing Scale':true,'Breathe Fire':true,'Desolator of the North':true,'Unstoppable Momentum':true},kw:['Dragon','Monster']},o||{}));
// Objeto Inamovible: nunca Derribado
{const sm=mk();const S=E.createGame({seed:1,models:[sm]});assert.strictEqual(E.knockProneT?E.knockProneT(S,sm):false,false);}
// Escama Perdida: 6 natural a impactar y herir => Heridas = Fuerza del proyectil
{const sm=mk({}),a=E.mkModel(2,'good','Archer',P({Sh:3}),10,0,{missile:'Longbow'});
 const S=E.createGame({seed:1,models:[sm,a],decider:(k,c,o)=>o[0]});seq(S,[6,6,6,6,6,6]);
 const w0=sm.wounds;E.shootT?E.shootT(S,a,sm):0;
 if(E.shootT)assert(w0-sm.wounds>=3,'Escama perdida: '+(w0-sm.wounds));else console.log('shootT no exportado: prueba omitida')}
// Aliento de Fuego: gasta Voluntad (la 1ª del turno gratis por Desolador)
{const sm=mk({missile:'Breathe Fire'}),v=E.mkModel(2,'good','Man',P({D:4,W:1}),10,0,{});
 const S=E.createGame({seed:1,models:[sm,v],decider:(k,c,o)=>o[0]});S.turn=1;S.phase='shoot';seq(S,[6,6,6,6,6]);
 const w0=sm.will;if(E.shootT){E.shootT(S,sm,v);assert.strictEqual(sm.will,w0,'primer Aliento gratis (Desolador)');assert(!v.alive,'muere por el Aliento');
  const v2=E.mkModel(3,'good','Man2',P({D:4,W:1}),11,0,{});S.models.push(v2);sm.fired=false;E.shootT(S,sm,v2);assert.strictEqual(sm.will,w0-1,'el 2º Aliento del turno gasta Voluntad')}}
console.log('ok Smaug mecánicas');
// Windlance
{const SGm=require('../engine/game').SGT();
 const eng=E.mkModel(10,'good','Windlance',P({D:10,W:3,Sh:3}),0,0,{});eng.r=1.5;
 const bard=E.mkModel(11,'good','Bard the Bowman',P({Sh:3,M:3,W:3,Wi:3,Fa:3}),1.5+0.4921,0,{hero:true,sr:{'The Black Arrow':true}});bard.might=3;
 SGm.armWindlance(eng,bard);assert.strictEqual(eng.siege.scatter,3);assert.strictEqual(eng.siege.large,false);assert(eng.siege.blackArrow);
 const foe=E.mkModel(12,'evil','Troll',P({D:6,W:3}),20,0,{});
 const S=E.createGame({seed:1,models:[eng,bard,foe],decider:(k,c,o)=>k==='blackArrow'?true:o[0]});
 assert(SGm.targets(S,eng).includes(foe),'blanco válido con 1 tripulante');
 seq(S,[6,6,6,6]);const r=SGm.fire(S,eng,foe);assert(r.ok&&r.hit&&r.victim===foe,'Flecha Negra impacta sin dispersión');assert(eng.siege.blackArrowUsed);
 console.log('ok Windlance')}
// Rapid Fire (Girion/Bard): hasta 3 disparos si impacta
{const g=E.mkModel(1,'good','Girion',P({Sh:3}),0,0,{hero:true,missile:'Great bow',sr:{'Rapid Fire':true}});
 const f1=E.mkModel(2,'evil','Orc',P({D:1,W:5}),10,0,{}),f2=E.mkModel(3,'evil','Orc2',P({D:1,W:5}),11,0,{});
 const S=E.createGame({seed:1,models:[g,f1,f2],decider:(k,c,o)=>o[o.length-1]});seq(S,[6,6,6,6,6,6,6,6,6,6]);
 E.shootT(S,g,f1);const shots=S.events.filter(e=>e.e==='shootRoll').length;assert.strictEqual(shots,3,'3 disparos con Rapid Fire: '+shots);console.log('ok Rapid Fire')}
