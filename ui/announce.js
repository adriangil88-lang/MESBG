'use strict';
// Avisos del motor al jugador humano [norma del usuario]: (1) toda acción automática se anuncia con un popup y botón OK ANTES de ocurrir;
// (2) toda tirada se anuncia con la tabla/número que hay que sacar, y luego se ven rodar los dados.
// El motor emite el evento justo cuando ya tiene el resultado (determinista por semilla); la interfaz lo enseña en dos tiempos (tabla → tirada).
const AUTO=new Set(['crushingBlow','relentlessAdvance','relentlessCrushed','accursed','backAway','trample','trampleHits','hurled','bargeMove','bargeProne',
 'knockedToGround','terrorFail','rampage','deathTouch','explosion','passengerDismount','passengerMount','pallOfDarkness','supplyDestroyed','drumDestroyed',
 'arrive','ambushArrive','nazgulArrive','breatheFire','whirlies','pluck','flameOfUdun','mountFlees','chariotFrozen','standFast','unstoppable']);
const SKIP=new Set(['maelstromMight','ironHillsMod','foresight','heroicOrder','deployRoll']);
function wants(ev){if(!ev||!ev.e||SKIP.has(ev.e))return false;if(AUTO.has(ev.e)||ev.e==='duel')return true;return ev.dice!==undefined&&ev.dice!==null}
module.exports={wants,AUTO,SKIP};
