'use strict';
const fs=require('fs');const path=require('path');const assert=require('assert');const {Policy}=require('../ai/policy');
const L=JSON.parse(fs.readFileSync(path.join(__dirname,'../ai/levels.json'),'utf8'));
for(const k of ['facil','medio','dificil']){assert(L[k]&&L[k].temp>0,k);const p=Policy.load(path.join(__dirname,'../ai',L[k].weights));assert(p.w.moveAction&&p.w.selectMovingModel,k)}
assert(L.facil.temp>L.medio.temp&&L.medio.temp>L.dificil.temp);
console.log('ai levels ok');
