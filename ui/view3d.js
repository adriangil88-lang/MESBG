// ====== Vista 3D (Three.js): tablero, terreno y miniaturas del mod [norma del usuario: el juego solo se ve en 3D] ======
// Coordenadas: motor (x,y) → Three (x, 0, -y); la cámara mira al norte (+y del motor) por defecto. Tamaños en pulgadas.
const V3={ok:false,dirty:true,raf:0,models:new Map(),terrainKey:'',front:Math.PI};
const MINI_ROT={"Alfrid the Councillor:": 180, "Bain, Son of Bard:": 180, "Balin the Dwarf, Champion of Erebor:": 180, "Balin the Dwarf:": 180, "Barliman Butterbur": 180, "Black Guard": 90, "Bofur the Dwarf:": 180, "Celeborn, Lord of Lothlorien:": 90, "Dori the Dwarf, Champion of Erebor:": 180, "Dori the Dwarf:": 180, "Durin": 90, "Elendil, High King of Gondor and Arnor:": 180, "Farmer Cotton": 180, "Gil-Galad": 180, "Gimli, Son of Gloin:": 180, "Gloin the Dwarf, Champion of Erebor:": 180, "Gloin the Dwarf:": 180, "Goldberry": 180, "Golfimbul": 180, "Grim Hammer Captain:": 180, "Grima Wormtongue:": 180, "Haradrim Warrior": 180, "Hunter Orc Captain:": 180, "Kardûsh the Firecaller:": 180, "Kili the Dwarf, Champion of Erebor:": 180, "King of Men": 180, "Lotho Sackville-Baggins": 180, "Nazgul of Dol Guldur The Abyssal Knight:": 180, "Nazgul of Dol Guldur The Slayer of Men:": 180, "Nazgul of Dol Guldur Witch King:": 180, "Saruman the White": 180, "Sigrid:": 180, "Young Balin the Dwarf:": 180, "The Mouth of Sauron": 180, "Angmar Warg Rider": -90, "Warg Rider": -90, "Wild Warg": -90, "Wild Warg Chieftain": -90, "Erebor Dwarf Warrior: Spear": -90, "Faramir": -90, "Fredegar Bolger": 90, "Frodo": -90, "Frodo of the Nine Fingers": -90};
const MINI={idx:null,bin:null,tpl:new Map(),ready:false,fail:false};
function v3init(){
  try{if(typeof THREE==='undefined')throw new Error('sin THREE');
    const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'high-performance'});
    r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.setClearColor(0x1f2a1a);
    V3.r=r;V3.scene=new THREE.Scene();V3.scene.fog=new THREE.Fog(0x1f2a1a,120,420);
    V3.cam=new THREE.PerspectiveCamera(38,1,0.5,900);
    V3.scene.add(new THREE.HemisphereLight(0xdfe8ff,0x4a4030,1.05));
    const sun=new THREE.DirectionalLight(0xfff1dc,2.1);sun.position.set(-22,40,26);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
    const sc=sun.shadow.camera;sc.left=-40;sc.right=40;sc.top=40;sc.bottom=-40;sc.near=5;sc.far=140;sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.03;
    V3.scene.add(sun,sun.target);V3.sun=sun;
    V3.root=new THREE.Group();V3.scene.add(V3.root);V3.terrain=new THREE.Group();V3.root.add(V3.terrain);V3.dyn=new THREE.Group();V3.root.add(V3.dyn);
    V3.ground=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({map:grassTex(),roughness:1}));V3.ground.rotation.x=-Math.PI/2;V3.ground.receiveShadow=true;V3.root.add(V3.ground);
    V3.ray=new THREE.Raycaster();V3.plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
    V3.geo={ring:new THREE.TorusGeometry(1,.06,8,40),disc:new THREE.CylinderGeometry(1,1,.12,24),cone:new THREE.ConeGeometry(.28,.6,12),pil:new THREE.CylinderGeometry(1,1,5,28,1,true),ladder:new THREE.BoxGeometry(.35,4.4,.12)};
    V3.mat={pulse:new THREE.MeshBasicMaterial({color:0xffeb78,transparent:true}),yellow:new THREE.MeshBasicMaterial({color:0xffeb78}),dest:new THREE.MeshBasicMaterial({color:0xffd35a}),destRim:new THREE.MeshBasicMaterial({color:0x3a2a10}),white:new THREE.MeshBasicMaterial({color:0xffffff}),gold:new THREE.MeshBasicMaterial({color:0xd9b26a}),
      good:new THREE.MeshBasicMaterial({color:0x4b86c9}),evil:new THREE.MeshBasicMaterial({color:0xc2493a}),neutral:new THREE.MeshBasicMaterial({color:0xe0a84a}),
      pg:new THREE.MeshBasicMaterial({color:0x4b86c9,transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false}),pe:new THREE.MeshBasicMaterial({color:0xc2493a,transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false}),pn:new THREE.MeshBasicMaterial({color:0xe0a84a,transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false}),ladder:new THREE.MeshStandardMaterial({color:0xd9b26a})};
    V3.cam3={yaw:0,pitch:0.95,dist:60};V3.ok=true;
    loadMinis();scInit();
  }catch(e){V3.ok=false;console.warn('3D no disponible',e)}}
function grassTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#6b7d44';x.fillRect(0,0,256,256);
  let s=7;const rn=()=>{s=(s*16807)%2147483647;return s/2147483647};
  for(let i=0;i<5200;i++){const g=rn();x.fillStyle=g<.5?'rgba(70,96,40,.35)':g<.8?'rgba(120,140,70,.30)':'rgba(90,80,45,.18)';x.fillRect(rn()*256,rn()*256,1+rn()*3,1+rn()*3)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
// ---- miniaturas del mod ----
function getBuf(url){return fetch(url,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(url+' HTTP '+r.status);return r.arrayBuffer()}).catch(e1=>new Promise((ok,ko)=>{const x=new XMLHttpRequest();x.open('GET',url);x.responseType='arraybuffer';x.onload=()=>x.status===200?ok(x.response):ko(new Error(url+' XHR '+x.status+' (fetch: '+(e1&&e1.message)+')'));x.onerror=()=>ko(new Error(url+' sin red (fetch: '+(e1&&e1.message)+')'));x.send()}))}
async function loadMinis(try_){try_=try_||0;MINI.fail=false;
  try{const j=await getBuf('models3d.json').then(b=>JSON.parse(new TextDecoder().decode(b)));
    let b=null;if(!Object.values(j.units).some(u=>u.f)){try{b=await getBuf('models3d.bin')}catch(e){b=await getBuf('models3d.bin.txt')}}
    if(b&&b.byteLength<1e6)throw new Error('models3d.bin incompleto ('+b.byteLength+' bytes)');
    MINI.idx=j;MINI.bin=b;MINI.ready=true;MINI.err=null;rebuildModels(true);draw()}
  catch(e){MINI.fail=true;MINI.err=String(e&&e.message||e);if(try_<3)setTimeout(()=>loadMinis(try_+1),2500*(try_+1))}
  if(typeof miniBanner==='function')miniBanner()}
// Unidades que el mod de Tabletop Simulator no incluye: se usa la miniatura del mod más cercana (misma figura base)
const MINI_ALIAS={'Samwise Gamgee':'Samwise the Brave','Hobbit Shirriff':'Robin Smallburrow, hobbit sherriff','Folco Boffin':'Hobbit Militia','Holfoot Bracegirdle':'Hobbit Militia','Riders of the Dead':'Warrior of the Dead','Son of Eorl':'Rider of Rohan',
  'Ringwraith':'Nazgul of Dol Guldur (Dark Headsman):','Bat Swarm':'War Bat:','Haradrim Raider':'Haradrim Warrior','Serpent Guard':'Haradrim Warrior','Mahud Raider':'Mahud Warrior','Warg (Warg Marauder)':'Wild Warg','Mirkwood Cavalry':'Mirkwood Elf Captain:',
  'Thror':'Dwarf King','Thrain':'Dwarf King','Thrain the Broken':'Dwarf King','Percy':'Lake-town Militia: Bow','Azogs Lieutenant':'Bolg, Spawn of Azog:','Yazneg':'Hunter Orc Captain:','Narzug':'Hunter Orc Captain:','Gollum':'Smeagol','Beorning':'Beorn Man:',
  'Angbor the Fearless':'Knight of the White Tower','Cirdan':'Celeborn','Isengard Assault Ballista':'Dwarf Ballista','Easterling Kataphrakts':'Easterling Captain Mounted','Tom Bombadil':'Bilbo Baggins, Ageing Hobbit: Mithril Coat','Bilbo Baggins Master Burglar':'Bilbo Baggins, Ageing Hobbit: Mithril Coat',
  'Vault Warden Team - Iron Shield (25 pts con 1 Iron Shield y 1 Foe Spear)':'Iron Hills Ballista:','Vault Warden Team - Foe Spear (25 pts con 1 Iron Shield y 1 Foe Spear)':'Iron Hills Ballista:'};
function miniTpl(name){if(!MINI.ready)return null;const M=MINI.idx.match;const key=M[name]||M[String(name).replace(/\s*\(.*$/,'').trim()]||MINI_ALIAS[String(name).replace(/\s*\(.*$/,'').trim()];if(!key)return null;
  if(MINI.tpl.has(key))return MINI.tpl.get(key);const u=MINI.idx.units[key];if(!u){MINI.tpl.set(key,null);return null}
  let bin=MINI.bin;if(u.f){if(!u.buf){if(!u.loading){u.loading=1;getBuf(u.f).then(b=>{u.buf=b;MINI.tpl.delete(key);rebuildModels(true);draw()}).catch(e=>{u.loading=0;MINI.err=String(e&&e.message||e);setTimeout(()=>{u.loading=0},3000)})}return null}bin=u.buf}
  const g=new THREE.Group();
  for(const p of u.parts){const n=p.nv,q=new Int16Array(bin,p.p[0],n*3),uu=new Uint16Array(bin,p.u[0],n*2),pos=new Float32Array(n*3),uv=new Float32Array(n*2);
    for(let i=0;i<n*3;i++)pos[i]=q[i]/32767*p.pm;for(let i=0;i<n;i++){uv[i*2]=p.u0[0]+uu[i*2]/65535*p.us[0];uv[i*2+1]=p.u0[1]+uu[i*2+1]/65535*p.us[1]}
    const idx=p.i32?new Uint32Array(bin,p.i[0],p.nt*3):new Uint16Array(bin,p.i[0],p.nt*3);
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(new THREE.BufferAttribute(idx,1));geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.72,metalness:.04,side:THREE.DoubleSide});
    if(p.t){const img=new Image();img.onload=()=>{tex.needsUpdate=true;draw()};img.src=URL.createObjectURL(new Blob([new Uint8Array(bin,p.t[0],p.t[1])],{type:'image/jpeg'}));const tex=new THREE.Texture(img);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;mat.map=tex}
    else if(p.c)mat.color.setRGB(p.c[0],p.c[1],p.c[2]);
    const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=false;g.add(m)}
  g.userData.h=u.h;g.userData.rot=(MINI_ROT[key]||0)*Math.PI/180;MINI.tpl.set(key,g);return g}
// ---- terreno y objetos fijos (escenografía modelada: bosques, rocas, colinas, muros con almenas, puertas, vallas, agua) ----
const hash=(a,b)=>{let h=(a*374761393+b*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296};
const TXC={};
function ctex(key,w,h,fn){if(TXC[key])return TXC[key];const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');fn(x,w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return TXC[key]=t}
const rn=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647});
function stoneTex(){return ctex('stone',256,256,(x,w,h)=>{const r=rn(11);x.fillStyle='#8a8374';x.fillRect(0,0,w,h);
  for(let row=0;row<8;row++){const y=row*32,off=(row%2)*32;for(let col=-1;col<5;col++){const bx=col*64+off,g=110+r()*50|0;x.fillStyle=`rgb(${g+18},${g+10},${g-6})`;x.fillRect(bx+2,y+2,60,28);
    for(let k=0;k<30;k++){x.fillStyle=`rgba(${r()<.5?'0,0,0':'255,255,255'},${.03+r()*.07})`;x.fillRect(bx+2+r()*58,y+2+r()*26,2+r()*5,1+r()*3)}}}
  x.strokeStyle='rgba(40,34,28,.8)';x.lineWidth=2;for(let row=0;row<=8;row++){x.beginPath();x.moveTo(0,row*32);x.lineTo(w,row*32);x.stroke()}})}
function plankTex(){return ctex('plank',128,128,(x,w,h)=>{const r=rn(5);for(let i=0;i<6;i++){const g=70+r()*40|0;x.fillStyle=`rgb(${g+40},${g+14},${g-14})`;x.fillRect(i*21.3,0,21.3,h);
  for(let k=0;k<40;k++){x.fillStyle=`rgba(30,15,5,${.05+r()*.1})`;x.fillRect(i*21.3+r()*20,r()*h,1,6+r()*30)}x.fillStyle='rgba(20,10,4,.85)';x.fillRect(i*21.3,0,1.5,h)}})}
function rockTex(){return ctex('rock',128,128,(x,w,h)=>{const r=rn(3);x.fillStyle='#8e8a80';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){const g=90+r()*90|0;x.fillStyle=`rgba(${g},${g-4},${g-12},.35)`;x.fillRect(r()*w,r()*h,1+r()*5,1+r()*5)}})}
function leafTex(c1,c2,key){return ctex(key,64,64,(x,w,h)=>{const r=rn(9);x.fillStyle=c1;x.fillRect(0,0,w,h);for(let i=0;i<300;i++){x.fillStyle=r()<.5?c2:'rgba(0,0,0,.18)';x.fillRect(r()*w,r()*h,1+r()*3,1+r()*3)}})}
function rippleTex(){return ctex('ripple',256,256,(x,w,h)=>{const r=rn(21);x.fillStyle='#3b78a8';x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=1.2;for(let i=0;i<46;i++){x.beginPath();x.ellipse(r()*w,r()*h,6+r()*22,2+r()*6,0,0,6.3);x.stroke()}})}
function lumpy(geo,amp,seed){const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+(hash(Math.round(x*97)+seed,Math.round(y*53)+Math.round(z*89))-.5)*amp;p.setXYZ(i,x*k,y*k,z*k)}geo.computeVertexNormals();return geo}
const TG={};   // geometrías compartidas
function tgeo(){if(TG.ok)return TG;TG.ok=1;TG.rock=lumpy(new THREE.IcosahedronGeometry(1,1),.5,1);TG.rock2=lumpy(new THREE.IcosahedronGeometry(1,1),.45,7);TG.trunk=new THREE.CylinderGeometry(.09,.14,1,6);TG.cone=new THREE.ConeGeometry(1,1,8);TG.crown=lumpy(new THREE.IcosahedronGeometry(1,1),.35,4);TG.box=new THREE.BoxGeometry(1,1,1);
  TG.mats={rock:new THREE.MeshStandardMaterial({map:rockTex(),color:0xbfb8aa,roughness:1,flatShading:true}),trunk:new THREE.MeshStandardMaterial({color:0x5a3d22,roughness:1}),
    pine:new THREE.MeshStandardMaterial({map:leafTex('#27502a','rgba(80,130,60,.5)','pine'),roughness:1,flatShading:true}),leaf:new THREE.MeshStandardMaterial({map:leafTex('#3f6b2c','rgba(130,170,70,.45)','leaf'),roughness:1,flatShading:true}),
    bush:new THREE.MeshStandardMaterial({map:leafTex('#2f5a26','rgba(110,150,60,.5)','bush'),roughness:1,flatShading:true}),dirt:new THREE.MeshStandardMaterial({color:0x5b4a2e,roughness:1}),
    moss:new THREE.MeshStandardMaterial({map:leafTex('#587a3c','rgba(120,160,70,.4)','moss'),roughness:1}),wood:new THREE.MeshStandardMaterial({map:plankTex(),roughness:.9}),iron:new THREE.MeshStandardMaterial({color:0x2a2a2e,roughness:.5,metalness:.6})};
  return TG}
function addMesh(geo,mat,x,y,z,sx,sy,sz,ry,cast){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);if(ry)m.rotation.y=ry;m.castShadow=cast!==false;m.receiveShadow=true;V3.terrain.add(m);return m}
function boulder(x,z,s,seed){const G=tgeo();const g=seed%2?G.rock:G.rock2;const m=addMesh(g,G.mats.rock,x,s*.42,z,s*(1+hash(seed,1)*.5),s*(.62+hash(seed,2)*.3),s*(1+hash(seed,3)*.5),hash(seed,4)*6.28);return m}
function pineTree(x,z,s,seed){const G=tgeo();addMesh(G.trunk,G.mats.trunk,x,.45*s,z,s,.9*s,s);
  for(let k=0;k<3;k++){const w=(1-k*.26)*.75*s,h=(1-k*.12)*1.1*s;addMesh(G.cone,G.mats.pine,x,(.8+k*.62)*s+.4*s,z,w,h,w,hash(seed,k)*6)}}
function leafTree(x,z,s,seed){const G=tgeo();addMesh(G.trunk,G.mats.trunk,x,.7*s,z,1.3*s,1.4*s,1.3*s);addMesh(G.crown,G.mats.leaf,x,1.75*s,z,.95*s,.8*s,.95*s,hash(seed,5)*6);
  addMesh(G.crown,G.mats.leaf,x+.35*s,1.45*s,z+.15*s,.6*s,.55*s,.6*s,1);}
// ---- escenografía de los mods de TTS (Weathertop, Bree, Lago-ciudad): piezas reales cargadas bajo demanda ----
const SC={idx:null,tpl:new Map(),busy:new Set(),t:0};
const SC_TINT={'51a34b6fac':0x58903f,'70222ce224':0x4d8a3a,'96a140637c':0x5a9440,'9c599a4573':0x2f6238,'217fc61878':0x2c5a34,'d55142c1f1':0x2f5f37,'531a29d927':0x2a5632,'428148c52c':0x6d5b46,
 'd3c5910483':0x9d998f,'bd38ed3cc5':0x9d998f,'c38c27abec':0xa5a196,'6601eab349':0xa5a196};
const SC_TREES=['51a34b6fac','217fc61878','70222ce224','d55142c1f1','96a140637c','531a29d927','9c599a4573'];
const SC_ROCKS=['0b7b5a2bba','6b1d43d5cd'];
const SC_HOUSES=['2d35a1e917','a600a8c6eb','dfcebab0ba','fd9608d96d','63c77b24bf','5250b9e260'];
const SC_RUINS=['deba2158e7','f2ac311c2c','fe541258c6','613a5f48a1','bd38ed3cc5','d3c5910483','c38c27abec','6601eab349'];
function scInit(){if(SC.idx||SC.busy.has('idx'))return;SC.busy.add('idx');getBuf('scenery.json').then(b=>{SC.idx=JSON.parse(new TextDecoder().decode(b));scDirty()}).catch(e=>{SC.busy.delete('idx');MINI.err=String(e&&e.message||e)})}
function scDirty(){clearTimeout(SC.t);SC.t=setTimeout(()=>{V3.terrainKey='';try{draw()}catch(e){}},250)}
function scGet(id){if(!SC.idx){scInit();return null}const t=SC.tpl.get(id);if(t!==undefined)return t;const u=SC.idx[id];if(!u){SC.tpl.set(id,null);return null}
  if(SC.busy.has(id))return null;SC.busy.add(id);
  getBuf(u.f).then(bin=>{const p=u.part,n=p.nv,q=new Int16Array(bin,p.p[0],n*3),uu=new Uint16Array(bin,p.u[0],n*2),pos=new Float32Array(n*3),uv=new Float32Array(n*2);
    for(let i=0;i<n*3;i++)pos[i]=q[i]/32767*p.pm;for(let i=0;i<n;i++){uv[i*2]=p.u0[0]+uu[i*2]/65535*p.us[0];uv[i*2+1]=p.u0[1]+uu[i*2+1]/65535*p.us[1]}
    const ix=p.i32?new Uint32Array(bin,p.i[0],p.nt*3):new Uint16Array(bin,p.i[0],p.nt*3),g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(ix,1));g.computeVertexNormals();g.computeBoundingBox();
    const mat=new THREE.MeshStandardMaterial({color:SC_TINT[id]!==undefined?SC_TINT[id]:0xffffff,roughness:.85,metalness:.02,side:THREE.DoubleSide});
    const finish=()=>{const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;m.userData.h=Math.max(.01,g.boundingBox.max.y-g.boundingBox.min.y);m.userData.w=Math.max(g.boundingBox.max.x-g.boundingBox.min.x,g.boundingBox.max.z-g.boundingBox.min.z);SC.tpl.set(id,m);scDirty()};
    if(p.t){const img=new Image();img.onload=()=>{const tx=new THREE.Texture(img);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.needsUpdate=true;mat.map=tx;finish()};img.onerror=finish;img.src=URL.createObjectURL(new Blob([new Uint8Array(bin,p.t[0],p.t[1])],{type:p.ta?'image/png':'image/jpeg'}));if(p.ta){mat.alphaTest=.5}}else finish()
  }).catch(e=>{SC.tpl.set(id,null)});return null}
function scPlace(id,x,z,h,ry,y0){const t=scGet(id);if(!t)return false;const m=t.clone();const s=h/t.userData.h;m.scale.setScalar(s);m.position.set(x,y0||0,z);m.rotation.y=ry||0;V3.terrain.add(m);return true}
function scFence(id,ax,az,bx,bz,h){const t=scGet(id);if(!t)return false;const L=Math.hypot(bx-ax,bz-az)||.01,s=h/t.userData.h,pl=t.userData.w*s,n=Math.max(1,Math.round(L/pl)),th=Math.atan2(bx-ax,bz-az);
  for(let i=0;i<n;i++){const k=(i+.5)/n,m=t.clone();m.scale.set(s,s,s*(L/n)/pl);m.position.set(ax+(bx-ax)*k,0,az+(bz-az)*k);m.rotation.y=th;V3.terrain.add(m)}return true}
// ---- mapas de la colección Valar FTC (TTS): piezas reales colocadas con su matriz original ----
const MAPS={idx:null,busy:false,gt:new Map()};
function mapInit(){if(MAPS.idx||MAPS.busy)return;MAPS.busy=true;getBuf('maps.json').then(b=>{MAPS.idx=JSON.parse(new TextDecoder().decode(b));scDirty()}).catch(()=>{MAPS.busy=false})}
function mapGround(g){let e=MAPS.gt.get(g.img);if(e===undefined){e=null;MAPS.gt.set(g.img,e);const img=new Image();img.onload=()=>{const tx=new THREE.Texture(img);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;tx.wrapS=THREE.RepeatWrapping;tx.repeat.x=-1;tx.offset.x=1;tx.needsUpdate=true;MAPS.gt.set(g.img,tx);scDirty()};img.src=g.img}return e}
function buildMap(S){const mp=MAPS.idx&&MAPS.idx[S.mapa];if(!mp){mapInit();return false}
  if(mp.ground){const tx=mapGround(mp.ground);if(tx){V3.ground.visible=false;const m=new THREE.Mesh(new THREE.PlaneGeometry(mp.ground.w,mp.ground.h),new THREE.MeshStandardMaterial({map:tx,roughness:1}));m.rotation.x=-Math.PI/2;m.rotation.z=-(mp.ground.ry||0)*Math.PI/180;m.position.set(mp.ground.x,.015,mp.ground.z);m.receiveShadow=true;V3.terrain.add(m)}}
  for(const [k,a,col] of mp.pieces){const t=scGet(k);if(!t)continue;const m=t.clone();m.matrixAutoUpdate=false;m.matrix.set(a[0],a[1],a[2],a[3],a[4],a[5],a[6],a[7],a[8],a[9],a[10],a[11],0,0,0,1);m.matrixWorldNeedsUpdate=true;
    if(!t.material.map){m.material=t.material.clone();m.material.color.setHex(col)}V3.terrain.add(m)}
  V3.emit=[];for(const [k,x,y,z,s] of mp.emit||[])buildEmitter(k,x,y,z,s||1);
  return true}
// Emisores de partículas del bundle original (fogata «Fire/Smoke/Glow/Sparks», vapor «Steam»): vida, tamaño, tasa, gravedad y máximos tomados de su sistema de partículas
function softTex(c0,c1){const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,c0);gr.addColorStop(1,c1);g.fillStyle=gr;g.fillRect(0,0,64,64);const tx=new THREE.CanvasTexture(cv);return tx}
function buildEmitter(kind,x,y,z,s){const defs=kind==='fire'?[
  {n:10,life:[.7,1],size:[1,2],h:1.2,sc:.45,tex:softTex('rgba(255,210,90,1)','rgba(255,90,0,0)'),add:true,rise:1.1,spread:.12,op:.9},
  {n:80,life:[4,5],size:[.8,1.2],h:3.2,sc:.35,tex:softTex('rgba(70,70,70,.5)','rgba(70,70,70,0)'),add:false,rise:.8,spread:.2,op:.35,grow:2.2},
  {n:6,life:[1.5,2],size:[2,3.2],h:0,sc:.3,tex:softTex('rgba(255,160,60,.7)','rgba(255,100,0,0)'),add:true,rise:0,spread:0,op:.45},
  {n:60,life:[1.2,2.5],size:[.1,.25],h:2.5,sc:.2,tex:softTex('rgba(255,230,150,1)','rgba(255,150,0,0)'),add:true,rise:1.1,spread:.6,op:.9}]:[
  {n:20,life:[2.5,4],size:[1.2,2.2],h:3,sc:.5,tex:softTex('rgba(255,255,255,.55)','rgba(255,255,255,0)'),add:false,rise:.9,spread:.35,op:.35,grow:2}];
  const grp=new THREE.Group();grp.position.set(x,y,z);V3.terrain.add(grp);
  for(const d of defs){const arr=[];for(let i=0;i<d.n;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:d.tex,transparent:true,depthWrite:false,blending:d.add?THREE.AdditiveBlending:THREE.NormalBlending,opacity:0}));grp.add(sp);arr.push({sp,ph:Math.random(),a:Math.random()*6.283,r:Math.random(),sz:Math.random()})}
    V3.emit.push({d,arr,s})}}
function tickEmit(t){if(!V3.emit||!V3.emit.length)return false;for(const E of V3.emit){const d=E.d;for(const p of E.arr){const life=d.life[0]+(d.life[1]-d.life[0])*p.sz,u=((t/1000)/life+p.ph)%1;
    const sz=(d.size[0]+(d.size[1]-d.size[0])*p.sz)*d.sc*E.s*(1+(d.grow||0)*u*.5)*(d.h?1:1);p.sp.scale.set(sz,sz,1);
    p.sp.position.set(Math.cos(p.a)*d.spread*p.r*E.s*(1+u),d.h?d.rise*u*d.h*E.s+.05*E.s:.4*E.s,Math.sin(p.a)*d.spread*p.r*E.s*(1+u));
    p.sp.material.opacity=d.op*Math.sin(Math.PI*u)}}return true}
function buildWood(f,ti){const G=tgeo(),cx=f.c.x,cz=-f.c.y,r=f.r;
  const gr=new THREE.Mesh(new THREE.CircleGeometry(r,40),G.mats.moss);gr.rotation.x=-Math.PI/2;gr.position.set(cx,.03,cz);gr.receiveShadow=true;V3.terrain.add(gr);
  const n=Math.min(70,Math.max(8,Math.round(r*r*.7)));
  for(let i=0;i<n;i++){const a=hash(ti,i)*6.283,d=Math.sqrt(hash(i,ti+9))*(r-.7),x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d,s=.85+hash(i+3,ti)*.8;const sid=SC_TREES[Math.floor(hash(i,ti+11)*SC_TREES.length)];if(i%3===0||!scPlace(sid,x,z,(3.1+hash(i,ti+6)*1.6)*(i%3===0?.9:1),hash(i,ti)*6.28))(hash(i,ti+4)<.62?pineTree:leafTree)(x,z,s,ti*100+i)}
  for(let i=0;i<Math.round(n*.6);i++){const a=hash(ti+7,i)*6.283,d=Math.sqrt(hash(i,ti+5))*(r-.3),s=.3+hash(i,ti+2)*.35;addMesh(G.crown,G.mats.bush,cx+Math.cos(a)*d,s*.5,cz+Math.sin(a)*d,s*1.3,s*.8,s*1.3,hash(i,3)*6)}
  for(let i=0;i<Math.round(r*1.5);i++){const a=hash(ti+2,i)*6.283,d=r*(.55+hash(i,ti+8)*.45);boulder(cx+Math.cos(a)*d,cz+Math.sin(a)*d,.22+hash(i,ti)*.25,ti*50+i)}}
function buildHill(f,ti){const G=tgeo(),cx=f.c.x,cz=-f.c.y,r=f.r;
  const mound=new THREE.Mesh(lumpy(new THREE.SphereGeometry(1,28,14,0,6.283,0,1.45),.12,ti*13),G.mats.moss);mound.scale.set(r,Math.max(.8,r*.26),r);mound.position.set(cx,0,cz);mound.castShadow=true;mound.receiveShadow=true;V3.terrain.add(mound);
  const nb=Math.max(5,Math.round(r*2.2));for(let i=0;i<nb;i++){const a=hash(ti,i)*6.283,d=r*(.25+hash(i,ti+3)*.7),s=.35+hash(i+1,ti)*.75*Math.min(1.6,r/3);const hy=Math.max(.8,r*.26)*Math.max(0,1-(d/r)**2)*.85;const bx0=cx+Math.cos(a)*d,bz0=cz+Math.sin(a)*d;if(i%2===0&&scPlace(SC_ROCKS[i%SC_ROCKS.length],bx0,bz0,.7+s*1.4,hash(i,ti)*6.28,hy*.9))continue;const m=boulder(bx0,bz0,s,ti*70+i);m.position.y+=hy*.9}
  for(let i=0;i<Math.round(r);i++){const a=hash(ti+4,i)*6.283,d=Math.sqrt(hash(i,ti+6))*r*.8,s=.25+hash(i,ti+9)*.25,hy=Math.max(.8,r*.26)*(1-(d/r)**2);addMesh(G.crown,G.mats.bush,cx+Math.cos(a)*d,hy+s*.3,cz+Math.sin(a)*d,s*1.3,s*.8,s*1.3,hash(i,2)*6)}}
function buildWater(f,ti){const r=f.r,cx=f.c.x,cz=-f.c.y,rt=rippleTex().clone();rt.needsUpdate=true;rt.repeat.set(r/5,r/5);
  const sh=new THREE.Mesh(new THREE.CircleGeometry(r*1.08,40),new THREE.MeshStandardMaterial({color:0x8a7a52,roughness:1}));sh.rotation.x=-Math.PI/2;sh.position.set(cx,.02,cz);sh.receiveShadow=true;V3.terrain.add(sh);
  const m=new THREE.Mesh(new THREE.CircleGeometry(r,48),new THREE.MeshStandardMaterial({map:rt,color:f.deep?0x2a5f8c:0x4f94c0,transparent:true,opacity:.86,roughness:.12,metalness:.25}));m.rotation.x=-Math.PI/2;m.position.set(cx,.05,cz);V3.terrain.add(m);
  for(let i=0;i<Math.round(r*1.4);i++){const a=hash(ti,i)*6.283;boulder(cx+Math.cos(a)*r*1.1,cz+Math.sin(a)*r*1.1,.18+hash(i,ti+1)*.2,ti*30+i);}
  for(let i=0;i<Math.round(r*1.2);i++){const a=hash(ti+3,i)*6.283,d=r*1.02,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;addMesh(G_.trunk,G_.mats.bush,x,.35,z,.45,.7,.45)}}
function buildWaterPoly(f){const sh=new THREE.Shape();f.poly.forEach((q,i)=>i?sh.lineTo(q[0],q[1]):sh.moveTo(q[0],q[1]));
  const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshStandardMaterial({color:f.deep?0x2a5f8c:0x4f94c0,transparent:true,opacity:.86,roughness:.12,metalness:.25,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(0,.05,0);V3.terrain.add(m)}   // río rectangular: la rotación lleva y a z=-y
const G_={get trunk(){return tgeo().trunk},get mats(){return tgeo().mats}};
function buildWall(f){const G=tgeo(),ax=f.a.x,az=-f.a.y,bx=f.b.x,bz=-f.b.y,L=Math.hypot(bx-ax,bz-az)||.01,h=f.gate?(f.h||5):(f.h||4),th=.7,ry=-Math.atan2(bz-az,bx-ax),mx=(ax+bx)/2,mz=(az+bz)/2;
  const grp=new THREE.Group();grp.position.set(mx,0,mz);grp.rotation.y=ry;V3.terrain.add(grp);
  const st=stoneTex().clone();st.needsUpdate=true;st.repeat.set(Math.max(1,L/4),Math.max(1,h/4));const sm=new THREE.MeshStandardMaterial({map:st,roughness:.95});
  const add=(geo,mat,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;grp.add(m);return m};
  if(f.gate){const pw=Math.min(1.1,L*.22);   // puerta: dos pilares de piedra con dintel y hojas de madera con herrajes
    const tm=new THREE.MeshStandardMaterial({map:stoneTex(),roughness:.95});
    add(G.box,tm,-L/2+pw/2,h*.6,0,pw,h*1.2,th*1.5);add(G.box,tm,L/2-pw/2,h*.6,0,pw,h*1.2,th*1.5);add(G.box,tm,0,h*1.02,0,L,.45,th*1.4);
    const wt=plankTex().clone();wt.needsUpdate=true;wt.repeat.set(Math.max(1,L/3),Math.max(1,h/3));
    add(G.box,new THREE.MeshStandardMaterial({map:wt,roughness:.9}),0,(h-.3)/2,0,L-2*pw,h-.3,.38);
    for(const yy of [.25,.6,.88])add(G.box,G.mats.iron,0,h*yy,.22,L-2*pw,.14,.06);
    for(let i=0;i<Math.max(2,Math.round(L/1.2));i++)add(G.box,tm,-L/2+pw+.3+i*((L-2*pw-.6)/Math.max(1,Math.round(L/1.2)-1||1)),h*1.2+.22,0,.45,.45,th*1.4)}
  else{add(G.box,sm,0,h/2,0,L,h,th);add(G.box,new THREE.MeshStandardMaterial({color:0x9a9384,roughness:1}),0,h+.05,0,L,.12,th*1.15);   // muro con adarve y almenas
    const n=h<2.5?0:Math.max(2,Math.round(L/1.3));for(let i=0;i<n;i++){const x=-L/2+(i+.5)*(L/n);add(G.box,sm,x,h+.46,th*.38,L/n*.5,.7,.2)}}}
function buildFence(f){const G=tgeo(),ax=f.a.x,az=-f.a.y,bx=f.b.x,bz=-f.b.y,L=Math.hypot(bx-ax,bz-az)||.01,ry=-Math.atan2(bz-az,bx-ax),h=Math.min(1.4,f.h||1.1);if(scFence('e277714ac2',ax,az,bx,bz,1.5))return;
  const grp=new THREE.Group();grp.position.set((ax+bx)/2,0,(az+bz)/2);grp.rotation.y=ry;V3.terrain.add(grp);
  const add=(geo,mat,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;grp.add(m)};
  const n=Math.max(2,Math.round(L/1.1));for(let i=0;i<=n;i++)add(G.trunk,G.mats.trunk,-L/2+i*L/n,h*.5,0,1.1,h,1.1);
  for(const yy of [.38,.78])add(G.box,G.mats.wood,0,h*yy,0,L,.09,.07)}
function buildTerrain(S){V3.terrain.clear();V3.emit=[];const b=bd();tgeo();V3.ground.visible=true;
  if(S.mapa){const og=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshStandardMaterial({color:0x6c8a4c,roughness:1}));og.rotation.x=-Math.PI/2;og.position.y=-.06;og.receiveShadow=true;V3.terrain.add(og);V3.ground.scale.set(b.w,b.h,1);buildMap(S);V3.terrainKey=JSON.stringify([b,(S.terrain||[]).length,S.mapa]);return}
  V3.ground.scale.set(b.w,b.h,1);V3.ground.material.map.repeat.set(b.w/8,b.h/8);V3.ground.material.map.needsUpdate=true;
  const bm=new THREE.MeshStandardMaterial({color:0x3b2a14,roughness:.9});
  for(const [w,h,x,z] of [[b.w+2,1,0,-b.h/2-.5],[b.w+2,1,0,b.h/2+.5],[1,b.h,-b.w/2-.5,0],[1,b.h,b.w/2+.5,0]]){const m=new THREE.Mesh(new THREE.BoxGeometry(w,1.2,h),bm);m.position.set(x,.1,z);m.receiveShadow=true;V3.terrain.add(m)}
  {const og=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshStandardMaterial({color:0x6c8a4c,roughness:1}));og.rotation.x=-Math.PI/2;og.position.y=-.06;og.receiveShadow=true;V3.terrain.add(og)
   const W=b.w/2,H=b.h/2,off=7;let k=0;
   for(let i=0;i<5;i++){const x=-W+(i+.5)*b.w/5,id=SC_HOUSES[(i*2)%SC_HOUSES.length],hh=id==='63c77b24bf'?9:(4.6+hash(i,31)*1.4);scPlace(id,x+hash(i,3)*3-1.5,-H-off-hash(i,5)*3,hh,Math.PI+(hash(i,9)-.5)*.5)}
   for(let i=0;i<4;i++){const x=-W+(i+.5)*b.w/4;scPlace(SC_RUINS[(i*3+1)%SC_RUINS.length],x+hash(i,13)*3-1.5,H+off*.8+hash(i,15)*2,3.2+hash(i,17)*1.2,(hash(i,19)-.5)*.6)}
   for(let i=0;i<3;i++){const z=-H+(i+.5)*b.h/3;scPlace(SC_HOUSES[(i+2)%SC_HOUSES.length],-W-off-hash(i,23)*2,z,4.8+hash(i,29),Math.PI/2+(hash(i,7)-.5)*.4);scPlace(SC_RUINS[(i*2+3)%SC_RUINS.length],W+off*.8+hash(i,27)*2,z,3.4+hash(i,33),-Math.PI/2+(hash(i,5)-.5)*.5)}
   scPlace('178a0bccf9',0,H+off*2.2,2.2,0)}
  let ti=0;for(const f of S.terrain||[]){ti++;
    if(f.poly&&f.kind==='water')buildWaterPoly(f);
    else if(f.c){if(f.kind==='water')buildWater(f,ti);else if(f.kind==='wood')buildWood(f,ti);else buildHill(f,ti)}
    else if(f.a){const wall=/wall|muro/.test(f.kind||'')||f.gate;if(wall)buildWall(f);else buildFence(f)}}
  V3.terrainKey=JSON.stringify([b,(S.terrain||[]).length,S.mapa||0])}
// ---- modelos ----
function sideCol(m){return m.side==='good'?0x4b86c9:0xc2493a}
function makeModel(m){const g=new THREE.Group();const r=m.r||.5;
  const base=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.09,28),new THREE.MeshStandardMaterial({color:m.side==='good'?0x27415f:0x5a231c,roughness:.8}));base.position.y=.045;base.receiveShadow=true;g.add(base);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.055,8,32),new THREE.MeshBasicMaterial({color:m.hero?0xf5d271:sideCol(m)}));ring.rotation.x=Math.PI/2;ring.position.y=.1;g.add(ring);
  const fig=new THREE.Group();g.add(fig);let mini=null;
  let tpl=null;try{tpl=miniTpl(m.name)||(m.mount&&miniTpl(m.mount.name))}catch(e){MINI.err=String(e&&e.message||e);tpl=null}
  if(tpl){mini=tpl.clone();const s=r*1.0;mini.scale.set(s,s,s);mini.position.y=.09;mini.rotation.y=V3.front+(tpl.userData.rot||0);fig.add(mini)}
  else{const im=tok(m.name)||(m.mount&&tok(m.mount.name));const h=Math.max(1.5,r*3.2);
    const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=m.side==='good'?'#27415f':'#5a231c';x.beginPath();x.arc(64,64,62,0,7);x.fill();
    if(im&&im.complete&&im.naturalWidth){x.save();x.beginPath();x.arc(64,64,60,0,7);x.clip();x.drawImage(im,2,2,124,124);x.restore()}else{x.fillStyle='#fff';x.font='bold 34px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText((m.name||'?').slice(0,2),64,64)}
    const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const pl=new THREE.Mesh(new THREE.PlaneGeometry(r*2.1,r*2.1),new THREE.MeshBasicMaterial({map:tx,transparent:true,side:THREE.DoubleSide}));pl.position.y=r*1.1+.1;pl.userData.billboard=true;pl.castShadow=true;fig.add(pl)}
  g.userData={m,fig,mini,hl:null,key:''};V3.dyn.add(g);return g}
function pipSprite(m){const W=(m.P0&&m.P0.W)||m.P.W||1;if(W<=1)return null;const c=document.createElement('canvas');c.width=16*W+8;c.height=24;const x=c.getContext('2d');
  for(let i=0;i<W;i++){x.fillStyle=i<m.wounds?'#e04a3a':'#000000aa';x.beginPath();x.arc(12+i*16,12,6,0,7);x.fill();x.strokeStyle='#fff8';x.lineWidth=1;x.stroke()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(c.width/24*.55,.55,1);s.renderOrder=5;return s}
function rebuildModels(force){if(!V3.ok||!cur)return;const S=cur.S;
  if(force){for(const g of V3.models.values())V3.dyn.remove(g);V3.models.clear()}
  const alive=new Set();
  for(const m of S.models){if(!m.alive||m.riding)continue;alive.add(m.id);let g=V3.models.get(m.id);if(!g){g=makeModel(m);V3.models.set(m.id,g)}else g.userData.m=m}
  for(const [id,g] of [...V3.models]){if(!alive.has(id)){V3.dyn.remove(g);V3.models.delete(id)}}}
// ---- cámara ----
function camApply(){const c=V3.cam3,p=V3.cam;c.pitch=Math.min(1.45,Math.max(0.35,c.pitch));c.dist=Math.min(170,Math.max(7,c.dist));
  const tx=view.cx,tz=-view.cy;p.position.set(tx+Math.sin(c.yaw)*Math.cos(c.pitch)*c.dist,Math.sin(c.pitch)*c.dist,tz+Math.cos(c.yaw)*Math.cos(c.pitch)*c.dist);p.lookAt(tx,0,tz);
  const H=cv.clientHeight||1;view.k=H/(2*c.dist*Math.tan(p.fov*Math.PI/360))}
function v3resize(){if(!V3.ok)return;const r=cv.getBoundingClientRect();V3.r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));V3.r.setSize(Math.max(1,r.width),Math.max(1,r.height),false);V3.cam.aspect=Math.max(.1,r.width/Math.max(1,r.height));V3.cam.updateProjectionMatrix();draw()}
function v3s2w(sx,sy){const r=cv.getBoundingClientRect();const nd=new THREE.Vector2(sx/r.width*2-1,-(sy/r.height)*2+1);V3.ray.setFromCamera(nd,V3.cam);const out=new THREE.Vector3();
  if(!V3.ray.ray.intersectPlane(V3.plane,out))return [view.cx,view.cy];return [out.x,-out.z]}
// ---- dibujado ----
function v3render(){V3.raf=0;if(!V3.ok||!cur)return;const S=cur.S,t=Date.now();
  const key=JSON.stringify([bd(),(S.terrain||[]).length,S.mapa||0]);if(key!==V3.terrainKey)buildTerrain(S);
  rebuildModels(false);camApply();
  const elig=D&&D.eligible?D.eligible:null;
  // objetivos, escalas y marcadores dinámicos (geometrías y materiales compartidos)
  if(V3.marks)V3.dyn.remove(V3.marks);const mk=V3.marks=new THREE.Group();V3.dyn.add(mk);const G=V3.geo,MT=V3.mat;
  const add=(geo,mat,x,y,z,sx,sy,sz,rx)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);if(rx)o.rotation.x=rx;mk.add(o);return o};
  for(const o of S.objectives||[]){if(o.removed)continue;const side=o.owner;add(G.ring,side==='good'?MT.good:side==='evil'?MT.evil:MT.neutral,o.x,.12,-o.y,1.5,1.5,1.5,Math.PI/2);add(G.pil,side==='good'?MT.pg:side==='evil'?MT.pe:MT.pn,o.x,2.5,-o.y,1.5,1,1.5)}
  for(const l of S.ladders||[]){if(l.destroyed||!l.raised||!l.top)continue;add(G.ladder,MT.ladder,l.top.x,2.1,-l.top.y,1,1,1,.22)}
  const front=m=>{let bd2=1e9,e=null;for(const o of S.models){if(!o.alive||o.side===m.side||o.riding)continue;const d=(o.pos.x-m.pos.x)**2+(o.pos.y-m.pos.y)**2;if(d<bd2){bd2=d;e=o}}return e};
  for(const [id,g] of V3.models){const m=g.userData.m;g.position.set(m.pos.x,0,-m.pos.y);
    const e=front(m);if(e&&!m.prone){const ang=Math.atan2(e.pos.x-m.pos.x,-(e.pos.y-m.pos.y));g.userData.fig.rotation.y=ang}
    const fig=g.userData.fig;if(m.prone){fig.rotation.x=-Math.PI/2*.96;fig.position.y=(m.r||.5)*.6}else{fig.rotation.x=0;fig.position.y=0}
    for(const ch of fig.children)if(ch.userData.billboard){ch.rotation.y=Math.atan2(V3.cam.position.x-g.position.x,V3.cam.position.z-g.position.z)-fig.rotation.y}
    const pk=m.wounds+'/'+((m.P0&&m.P0.W)||m.P.W);if(g.userData.key!==pk){g.userData.key=pk;if(g.userData.pip){g.remove(g.userData.pip);g.userData.pip=null}const sp=pipSprite(m);if(sp){g.userData.pip=sp;g.add(sp)}}
    if(g.userData.pip)g.userData.pip.position.set(0,(g.userData.mini?(g.userData.mini.userData.h||2.4)*(m.r||.5)*1.0:(m.r||.5)*3.4)+.6,0);
    const mr=m.r||.5,hh=g.userData.mini?(g.userData.mini.userData.h||2.4)*mr:mr*3.4;
    if(m.carrying)add(G.ring,MT.gold,g.position.x,.16,g.position.z,mr+.12,mr+.12,mr+.12,Math.PI/2);
    if(elig&&elig.has(m)){add(G.ring,MT.pulse,g.position.x,.14,g.position.z,mr+.28,mr+.28,mr+.28,Math.PI/2);const ar=add(G.cone,MT.yellow,g.position.x,hh+1.3+.2*Math.sin(t/190),g.position.z,1,1,1,Math.PI)}}
  MT.pulse.opacity=.55+.45*Math.sin(t/190);
  if(D&&D.dests)for(const d of D.dests){add(G.disc,MT.dest,d.x,.1,-d.y,.62,1,.62);add(G.ring,MT.destRim,d.x,.16,-d.y,.62,.62,.62,Math.PI/2)}
  if(D&&D.sel){const m=D.sel,r=(m.r||.5)+.2;add(G.ring,MT.white,m.pos.x,.18,-m.pos.y,r,r,r,Math.PI/2)}
  V3.sun.target.position.set(view.cx,0,-view.cy);
  V3.r.render(V3.scene,V3.cam);
  if(tickEmit(t)||(elig&&elig.size))v3schedule()}
function v3schedule(){if(V3.raf)return;V3.raf=requestAnimationFrame(v3render)}
