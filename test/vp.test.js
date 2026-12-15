// Puntos de Victoria por Fuerza Rota [01-p142 Mantener el terreno, p143 Señores]: 1 PV si el enemigo está Roto; 3 PV si además la propia no lo está
const E=require('../engine/game'),M=require('../engine/matched'),assert=require('assert');
const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:5,M:0,Wi:0,Fa:0};
const S=E.createGame({seed:1,models:[{side:'good',name:'A',P,x:-5,y:0},{side:'evil',name:'B',P,x:5,y:0}],turnLimit:8});
S.scenario='holdground';S.objectives=[];S.start={good:10,evil:10};
S.casualties={good:0,evil:6};let v=M.SC.holdground.vp(S);assert.strictEqual(v.good,3,'enemigo Roto, propia entera: 3 PV');assert.strictEqual(v.evil,0);
S.casualties={good:6,evil:6};v=M.SC.holdground.vp(S);assert.strictEqual(v.good,1,'ambas Rotas: 1 PV');assert.strictEqual(v.evil,1);
console.log('vp.test OK');
// (todeath suma +2 por fuerza reducida a 25% al no haber modelos)
// Tabla de PV por Fuerza Rota de cada escenario del libro: [propia entera, ambas Rotas] — comprueba el valor con la propia sin romper (bonus) y con ambas Rotas (base)
const TAB={holdground:[3,1],lordsofbattle:[3,1],reconnoitre:[3,1],moonlight:[5,3],seize:[3,1],contest:[2,1],heirloom:[2,1],fog:[3,1],camp:[3,1],todeath:[7,5],domination:[1,1],capture:[1,1]};
for(const [id,[unb,both]] of Object.entries(TAB)){
  const mk=(cg,ce)=>{const S=E.createGame({seed:1,models:[{side:'good',name:'A',P,x:-5,y:0},{side:'evil',name:'B',P,x:5,y:0}],turnLimit:8});
    S.scenario=id;S.objectives=[];S.start={good:10,evil:10};S.casualties={good:cg,evil:ce};S.camp={good:{c:{x:-90,y:-90},r:1},evil:{c:{x:90,y:90},r:1}};S.secret={};
    S.models.forEach(m=>{m.alive=false});   // sin modelos: solo cuenta la Rotura (evita PV por héroes vivos u objetivos)
    return S};
  const a=M.SC[id].vp(mk(0,6)),b=M.SC[id].vp(mk(6,6));
  assert.strictEqual(a.good,unb,id+': enemigo Roto, propia entera');assert.strictEqual(b.good,both,id+': ambas Rotas');}
console.log('vp tabla OK');
