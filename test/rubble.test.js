'use strict';
// [Manual 2024 p.27] los escombros son terreno difícil (la distancia cuenta doble dentro); forma exacta (polígono), no círculo
const assert=require('assert'),G=require('../engine/geom'),TR=require('../engine/terrain');
const f={type:'difficult',kind:'rubble',c:{x:0,y:0},r:3,poly:[[-2,-.5],[2,-.5],[2,.5],[-2,.5]]};
assert(G.featHit(f,0,0,.4),'dentro');assert(G.featHit(f,0,.8,.4),'peana toca el borde');assert(!G.featHit(f,0,1.0,.4),'fuera: el círculo envolvente sí lo tocaría');
assert(Math.hypot(0,1.0)<f.r+.4);
const S={terrain:[f]},m={pos:{x:-4,y:0},r:.4,sr:{}};
const e=TR.difficultExtra(S,m,[{x:-4,y:0},{x:4,y:0}]);   // cruza 4" + peana .4 por lado = 4.8" dentro -> extra = 4.8
assert(Math.abs(e-4.8)<.1,'extra '+e);
assert(TR.difficultExtra(S,m,[{x:-4,y:3},{x:4,y:3}])===0,'fuera de la huella no cuesta');
assert(G.featFits(f,0,0,.4)&&!G.featFits(f,1.8,0,.4));
console.log('rubble ok');
