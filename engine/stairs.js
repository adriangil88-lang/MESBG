'use strict';
// Escaleras (de edificio) [01-p122]: «Un modelo que pierde un Combate en una escalera y tiene que Retroceder escaleras abajo puede caer: antes de que el Atacante haga Golpes,
// el perdedor tira un D6; con 1-3 resbala, cae y queda Tumbado.» Zonas con sentido de subida: S.stairs (Deeping Wall: cápsula del pie a lo alto) y las escaleras medidas del mapa.
const G=require('./geom');
const ZONES={
  fallBackKeep:[{rect:{x0:0,x1:3,y0:9,y1:15},up:{x:-1,y:0}}],   // escalera de 3"x6" delante de las puertas del torreón (borde oeste): se sube hacia ellas
  cirithUngol:[{rect:{x0:19.6,x1:23.5,y0:9.5,y1:12},up:{x:0,y:1}},{rect:{x0:10.6,x1:12,y0:19.6,y1:24},up:{x:1,y:0}}]};   // escaleras a la muralla interior
function zones(S){const z=(ZONES[S.scenarioId]||[]).slice();for(const t of S.stairs||[]){const dx=t.top.x-t.bottom.x,dy=t.top.y-t.bottom.y,L=Math.hypot(dx,dy)||1;z.push({cap:t,up:{x:dx/L,y:dy/L}})}return z}
const inZone=(z,p)=>z.rect?(p.x>=z.rect.x0-1e-9&&p.x<=z.rect.x1+1e-9&&p.y>=z.rect.y0-1e-9&&p.y<=z.rect.y1+1e-9):G.distSeg(p,z.cap.bottom,z.cap.top)<=(z.cap.r||1)+1e-9;
function upOf(S,m){for(const z of zones(S))if(inZone(z,m.pos))return z.up;return null}
const hgt=(p,up)=>p.x*up.x+p.y*up.y;
// ¿tiene que retroceder escaleras abajo? Sí si está en la escalera y el ganador que lo empuja está más arriba
function downBack(S,l,from){if(!from)return false;const up=upOf(S,l);return !!up&&hgt(from.pos,up)>hgt(l.pos,up)+1e-6}
module.exports={upOf,downBack,zones};
