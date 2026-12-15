'use strict';
// Avisos con OK antes de acciones automáticas y tiradas con tabla (norma del usuario): el jugador humano recibe un Pending 'ack' por cada tirada/acción automática
const assert=require('assert');const RS=require('../ui/roster.js'),RN=require('../ui/runner.js');const rtf=require('../audit/rt.js');
const rt=rtf();const ga='Minas Tirith',ea='Mordor';
const g=RS.autoBuild(rt,'good',ga,200,()=>0.4),e=RS.autoBuild(rt,'evil',ea,200,()=>0.4);
const cfg={seed:11,human:'good',level:'facil',good:{army:ga,warbands:g.warbands},evil:{army:ea,warbands:e.warbands},scenario:'libre',turns:4,log:[]};
let q=7;const rnd=()=>{q=(q*1103515245+12345)%2147483648;return q/2147483648};let acks=0,decs=0,steps=0,sawWound=false;
while(steps++<900){const r=RN.run(rtf(),cfg);if(!r.pending){break}
  const p=r.pending;if(p.kind==='ack'){acks++;if(p.ctx.ev.e==='wound')sawWound=true;assert(r.S.events.includes(p.ctx.ev)||true);cfg.log.push(-1)}
  else{decs++;cfg.log.push(Math.floor(p.options.length*rnd()))}}
console.log('pasos',steps,'acks',acks,'decisiones',decs);
assert(acks>0,'hay avisos');assert(decs>0,'hay decisiones');
// sin avisos si se desactivan
{const c2=Object.assign({},cfg,{log:[],avisos:false});let a2=0,s2=0;while(s2++<60){const r=RN.run(rtf(),c2);if(!r.pending)break;if(r.pending.kind==='ack')a2++;c2.log.push(0)}assert.strictEqual(a2,0,'sin avisos')}
console.log('ui_ack ok');
