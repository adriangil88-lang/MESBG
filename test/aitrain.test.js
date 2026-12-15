'use strict';
// Liga de entrenamiento: train.js con WDIR entrena una copia y no toca ai/weights_latest.json
const fs=require('fs');const cp=require('child_process');const path=require('path');const assert=require('assert');
const d=fs.mkdtempSync('/tmp/aitr-');fs.copyFileSync(path.join(__dirname,'../ai/weights_1500.json'),d+'/weights_latest.json');fs.copyFileSync(path.join(__dirname,'../ai/weights_1500.json'),d+'/weights_1500.json');
const before=fs.readFileSync(path.join(__dirname,'../ai/weights_latest.json'),'utf8');
const out=cp.execFileSync('node',[path.join(__dirname,'../ai/train.js'),'6','777','0.05'],{env:Object.assign({},process.env,{WDIR:d}),encoding:'utf8'});
assert(/entrenadas 6 /.test(out),out);
assert.notStrictEqual(fs.readFileSync(d+'/weights_latest.json','utf8'),fs.readFileSync(path.join(__dirname,'../ai/weights_1500.json'),'utf8'));
assert.strictEqual(fs.readFileSync(path.join(__dirname,'../ai/weights_latest.json'),'utf8'),before);
console.log('ai train league ok');
