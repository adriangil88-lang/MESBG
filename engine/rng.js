// RNG con semilla (mulberry32) para reproducir partidas y entrenar la IA.
function makeRng(seed){let a=seed>>>0;const f=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};f.d6=()=>1+Math.floor(f()*6);f.state=()=>a;return f}
module.exports={makeRng};
