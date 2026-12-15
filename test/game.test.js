const E=require('../engine/game');const assert=require('assert');
const gob={Mv:5,F:2,Sh:5,S:3,D:4,A:1,W:1,C:2},warr={Mv:6,F:4,Sh:3,S:4,D:6,A:2,W:2,C:5};
const mk=(seed)=>{const models=[];let id=0;
  for(let i=0;i<4;i++)models.push(E.mkModel(id++,'good','Guerrero',{Mv:6,F:4,Sh:3,S:4,D:5,A:1,W:1,C:3},-6+i*1.2,-3+i*0.1,{missile:'Bow'}));
  for(let i=0;i<8;i++)models.push(E.mkModel(id++,'evil','Goblin',gob,8+i*1.0,2-i*0.5,{missile:'Orc bow'}));
  return E.createGame({seed,models,decider:(k,c,o)=>{
    if(k==='moveAction'){const ch=o.filter(a=>a.kind==='charge');if(ch.length)return ch[0];const e=E.enemies(c.S,c.model)[0];if(!e)return o[0];
      const dx=e.pos.x-c.model.pos.x,dy=e.pos.y-c.model.pos.y,L=Math.hypot(dx,dy),A=c.model.moveAllow;return{kind:'move',dest:{x:c.model.pos.x+dx/L*Math.min(A,L-1.2),y:c.model.pos.y+dy/L*Math.min(A,L-1.2)}}}
    if(k==='shootTarget')return o[1];return o[0]}})};
let wins={good:0,evil:0,draw:0};
for(let s=1;s<=12;s++){const S=mk(s);const w=E.playGame(S);wins[w]++;assert(S.turn<=S.turnLimit)}
console.log('12 partidas sin errores',wins);
// reglas puntuales
{const S=E.createGame({seed:3,models:[],decider:()=>null});let c=0;for(let i=0;i<6000;i++){}
 const t=require('../engine/tables');assert.strictEqual(t.woundTarget(3,3),'4');assert.strictEqual(t.woundTarget(1,9),null);}
{ // prioridad: empate pasa al que no la tuvo
 const S=E.createGame({seed:1,models:[]});S.turn=1;S.lastPriority='good';S.rng=()=>0;S.rng.d6=()=>3;const w=E.priorityPhase(S);assert.strictEqual(w,'evil')}
{ // Valor: 2D6+C>=10
 const S=E.createGame({seed:1,models:[]});const m=E.mkModel(1,'good','x',{Mv:6,F:3,Sh:3,S:3,D:3,A:1,W:1,C:4},0,0);let n=0,p=0;for(let i=0;i<5000;i++){n++;if(E.courageTest(S,m,'t'))p++}
 const exp=(6+5+4+3.0*0+0)/36; // P(2D6>=6)=26/36
 assert(Math.abs(p/n-26/36)<0.03,'valor '+p/n)}
console.log('reglas puntuales ok');
