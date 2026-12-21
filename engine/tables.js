// Tablas del reglamento. Cada entrada cita su fuente: documento-página PDF.
// Tabla Saltar [01-p29]: 1 fallo; 2-5 éxito (no puede mover más); 6 éxito con movimiento restante.
const JUMP=r=>r===1?'fail':r===6?'bound':'ok';
// Tabla Salto de hueco [01-p30]
const LEAP=r=>r===1?'fall':r===6?'bound':'ok';
// Tabla Trepar [01-p31]
const CLIMB=r=>r===1?'fall':r===6?'swift':'ok';
// Tabla "In The Way" [01-p38]: 5+ fortificaciones; 4+ muros, modelos, etc.; 3+ vallas endebles
const INTHEWAY={fortification:5,wall:4,fence:4,model:4,flimsy:3};   // [01-p38] valla resistente 4+, endeble (listones/barras, hueca y delgada) 3+: ver tools/make_terrain.py is_flimsy
// Armas de proyectil [01-p37 / p88]
const MISSILE={ 'Flaming brand':{range:6,str:0,type:'thrown',brand:true}, // [01-p89] tabla verificada contra la imagen de la página; type: bow = mover <= mitad; crossbow = no mover; thrown = siempre; sling = quieto 2 disparos
'Spider Webs':{range:8,str:0,type:'thrown',web:true},'Shield Throw':{range:6,str:4,type:'thrown',shieldThrow:true,knockMan:true},'Troll Chain':{range:3,str:5,type:'thrown'},'Smoke Bombs':{range:6,str:1,type:'thrown',smoke:true},'Tentacles':{range:6,str:3,type:'thrown',lash:true,tentacle:true},'Fiery Lash':{range:8,str:7,type:'thrown',lash:true},'Scourge':{range:2,str:2,type:'thrown'},'Goblin Projectile':{range:12,str:8,type:'thrown',proj:true},'Breathe Fire':{range:18,str:10,type:'bow',fire:true},'Blowpipe':{range:12,str:2,type:'bow',poisoned:true},'Bow':{range:24,str:2,type:'bow'},'Crossbow':{range:24,str:4,type:'crossbow'},'Dwarf bow':{range:18,str:3,type:'bow'},
'Dwarf longbow':{range:24,str:2,type:'bow'},'Elf bow':{range:24,str:3,type:'bow'},'Esgaroth bow':{range:24,str:3,type:'bow'},'Great bow':{range:24,str:4,type:'bow'},
'Longbow':{range:24,str:3,type:'bow'},'Orc bow':{range:18,str:2,type:'bow'},'Short bow':{range:18,str:2,type:'bow'},'Slingshot':{range:12,str:1,type:'sling'},
'Throwing spear':{range:8,str:3,type:'thrown'},'Whip':{range:2,str:1,type:'thrown'},'Throwing spears':{range:8,str:3,type:'thrown'},'Throwing axes':{range:6,str:3,type:'thrown'},'Throwing daggers':{range:6,str:3,type:'thrown'},'Throwing weapon':{range:6,str:3,type:'thrown'},'Uruk-hai bow':{range:18,str:3,type:'bow'}};
// Tabla de Herir [01-p41, transcrita de la imagen de la página; filas=Fuerza 1..10, columnas=Defensa 1..10]
// número = mínimo en 1 dado; 'a/b' = un 6 seguido de b+; null = no puede herir
const WOUND=[
['4','5','5','6','6','6/4','6/5','6/6',null,null],
['4','4','5','5','6','6','6/4','6/5','6/6',null],
['3','4','4','5','5','6','6','6/4','6/5','6/6'],
['3','3','4','4','5','5','6','6','6/4','6/5'],
['3','3','3','4','4','5','5','6','6','6/4'],
['3','3','3','3','4','4','5','5','6','6'],
['3','3','3','3','3','4','4','5','5','6'],
['3','3','3','3','3','3','4','4','5','5'],
['3','3','3','3','3','3','3','4','4','5'],
['3','3','3','3','3','3','3','3','4','4']];
function woundTarget(S,D){S=Math.max(1,Math.min(10,S));D=Math.max(1,Math.min(10,D));return WOUND[S-1][D-1]}
module.exports={WOUND,woundTarget,JUMP,LEAP,CLIMB,INTHEWAY,MISSILE};
