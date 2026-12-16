const E=require('../engine/game'),L=require('../engine/los'),assert=require('assert');
const P={Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:5,M:0,Wi:0,Fa:0};
const mk=(sr)=>{const a=E.mkModel(1,'good','A',P,0,0,{}),b=E.mkModel(2,'evil','B',P,10,0,{sr:sr||{}});const S=E.createGame({seed:1,models:[a,b],decider:(k,c,o)=>o[0]});return{a,b,S}};
{const{a,b,S}=mk();assert(L.los(S,a,b));
 S.terrain=[{type:'block',c:{x:5,y:0},r:1.5,h:3}];assert(!L.los(S,a,b),'bloque alto');
 S.terrain=[{type:'obstacle',a:{x:5,y:-3},b:{x:5,y:3},h:0.5}];assert(L.los(S,a,b),'seto bajo no bloquea');
 S.terrain=[{type:'obstacle',a:{x:5,y:-3},b:{x:5,y:3},h:2}];assert(!L.los(S,a,b),'muro alto');
 S.terrain=[{type:'block',c:{x:5,y:0},r:1.5,h:3}];b.pos={x:5,y:0};assert(L.los(S,a,b),'dentro de la zona se ve')}
{const{a,b,S}=mk({'Stalk Unseen':true});S.terrain=[{type:'obstacle',a:{x:5,y:-3},b:{x:5,y:3},h:0.5}];assert(!L.los(S,a,b),'Sigilo: oculto a >6"')}
{const{a,b,S}=mk();S.terrain=[{type:'block',c:{x:5,y:0},r:1.5,h:3}];assert(!L.los(S,a,b));a.sr={'Fell Sight':true};assert(L.los(S,a,b,{charge:true}))}
// [01-p16,p37] vista de ojo: un tronco/follaje bajo tapa solo si está en medio y a la altura de la línea; un bosque no bloquea por serlo
{const{a,b,S}=mk();const sq=[[4,-1.2],[6,-1.2],[6,1.2],[4,1.2]];
 S.terrain=[{type:'sight',poly:sq,lo:0.1,hi:1.6}];assert(!L.los(S,a,b),'tronco ancho en medio tapa');
 S.terrain=[{type:'sight',poly:sq,lo:1.7,hi:2.5}];assert(L.los(S,a,b),'copa por encima de la línea no tapa');
 S.terrain=[{type:'sight',poly:[[4,3],[6,3],[6,5],[4,5]],lo:0.1,hi:1.6}];assert(L.los(S,a,b),'tronco fuera de la línea no tapa');
 b.pos={x:5,y:0};S.terrain=[{type:'sight',poly:sq,lo:0.1,hi:1.6}];assert(L.los(S,a,b),'dentro del follaje se ve');b.pos={x:10,y:0};
 S.terrain=[{type:'difficult',kind:'wood',c:{x:5,y:0},r:3}];assert(L.los(S,a,b),'bosque sin troncos no bloquea')}
// la misma línea ha de esquivar a la vez el seto y el follaje: pasar bajo la copa y a través de un muro alto no cuenta
{const{a,b,S}=mk();const sq=[[4,-1.2],[6,-1.2],[6,1.2],[4,1.2]];
 S.terrain=[{type:'sight',poly:sq,lo:.7,hi:1.6},{type:'obstacle',a:{x:3,y:-3},b:{x:3,y:3},h:2}];assert(!L.los(S,a,b),'bajo la copa pero tras un muro alto: no se ve');
 S.terrain=[{type:'sight',poly:sq,lo:.7,hi:1.6}];assert(L.los(S,a,b),'bajo la copa, sin muro: se ve')}
console.log('línea de visión ok');
