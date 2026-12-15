const R=require('path').resolve(__dirname,'..');
module.exports=function newRuntime(){for(const k of Object.keys(require.cache))if(k.startsWith(R+'/engine')||k.startsWith(R+'/ai'))delete require.cache[k];
  const E=require(R+'/engine/game'),AR=require(R+'/engine/armies'),M=require(R+'/engine/matched'),{Policy}=require(R+'/ai/policy');
  const lists=require('fs').readFileSync(R+'/data/armies_lists.jsonl','utf8').split('\n').filter(Boolean).map(JSON.parse);
  const levels=require(R+'/ai/levels.json');const weights={};for(const k of Object.keys(levels))weights[levels[k].weights]=require(R+'/ai/'+levels[k].weights);
  return{E,AR,M,Policy,levels,weights,armyLists:()=>lists}}
