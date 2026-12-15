const g=require('../engine/geom');const assert=require('assert');
const A={pos:{x:0,y:0},r:g.baseRadius(25),extra:g.CZ};
assert(Math.abs(g.gap({pos:{x:0,y:0},r:.5},{pos:{x:3,y:0},r:.5})-2)<1e-9);
const p=g.shortestPath({x:-3,y:0},{x:3,y:0},[{pos:{x:0,y:0},r:.5,extra:1}]);
assert(p&&p.length>6&&p.length<7.4,'rodeo de zona de control: '+p.length);
const q=g.shortestPath({x:-3,y:0},{x:3,y:0},[]);assert(Math.abs(q.length-6)<1e-9);
console.log('geom ok',p.length.toFixed(3));
