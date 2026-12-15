// ====== Vista 3D (Three.js): tablero, terreno y miniaturas del mod [norma del usuario: el juego solo se ve en 3D] ======
// Coordenadas: motor (x,y) → Three (x, 0, -y); la cámara mira al norte (+y del motor) por defecto. Tamaños en pulgadas.
const V3={ok:false,dirty:true,raf:0,models:new Map(),terrainKey:'',front:Math.PI};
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
    loadMinis();
  }catch(e){V3.ok=false;console.warn('3D no disponible',e)}}
function grassTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#6b7d44';x.fillRect(0,0,256,256);
  let s=7;const rn=()=>{s=(s*16807)%2147483647;return s/2147483647};
  for(let i=0;i<5200;i++){const g=rn();x.fillStyle=g<.5?'rgba(70,96,40,.35)':g<.8?'rgba(120,140,70,.30)':'rgba(90,80,45,.18)';x.fillRect(rn()*256,rn()*256,1+rn()*3,1+rn()*3)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
// ---- miniaturas del mod ----
async function loadMinis(){try{const [j,b]=await Promise.all([fetch('models3d.json').then(r=>{if(!r.ok)throw 0;return r.json()}),fetch('models3d.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>fetch('models3d.bin.txt').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}))]);
    MINI.idx=j;MINI.bin=b;MINI.ready=true;rebuildModels(true);draw()}catch(e){MINI.fail=true}}
function miniTpl(name){if(!MINI.ready)return null;const M=MINI.idx.match;const key=M[name]||M[String(name).replace(/\s*\(.*$/,'').trim()];if(!key)return null;
  if(MINI.tpl.has(key))return MINI.tpl.get(key);const u=MINI.idx.units[key];if(!u){MINI.tpl.set(key,null);return null}
  const g=new THREE.Group(),bin=MINI.bin;
  for(const p of u.parts){const n=p.nv,q=new Int16Array(bin,p.p[0],n*3),uu=new Uint16Array(bin,p.u[0],n*2),pos=new Float32Array(n*3),uv=new Float32Array(n*2);
    for(let i=0;i<n*3;i++)pos[i]=q[i]/32767*p.pm;for(let i=0;i<n;i++){uv[i*2]=p.u0[0]+uu[i*2]/65535*p.us[0];uv[i*2+1]=p.u0[1]+uu[i*2+1]/65535*p.us[1]}
    const idx=p.i32?new Uint32Array(bin,p.i[0],p.nt*3):new Uint16Array(bin,p.i[0],p.nt*3);
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(new THREE.BufferAttribute(idx,1));geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.72,metalness:.04,side:THREE.DoubleSide});
    if(p.t){const img=new Image();img.onload=()=>{tex.needsUpdate=true;draw()};img.src=URL.createObjectURL(new Blob([new Uint8Array(bin,p.t[0],p.t[1])],{type:'image/jpeg'}));const tex=new THREE.Texture(img);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;mat.map=tex}
    else if(p.c)mat.color.setRGB(p.c[0],p.c[1],p.c[2]);
    const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=false;g.add(m)}
  g.userData.h=u.h;MINI.tpl.set(key,g);return g}
// ---- terreno y objetos fijos ----
const hash=(a,b)=>{let h=(a*374761393+b*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296};
function buildTerrain(S){V3.terrain.clear();const b=bd();
  V3.ground.scale.set(b.w,b.h,1);V3.ground.material.map.repeat.set(b.w/8,b.h/8);V3.ground.material.map.needsUpdate=true;
  const bm=new THREE.MeshStandardMaterial({color:0x3b2a14,roughness:.9});
  for(const [w,h,x,z] of [[b.w+2,1,0,-b.h/2-.5],[b.w+2,1,0,b.h/2+.5],[1,b.h,-b.w/2-.5,0],[1,b.h,b.w/2+.5,0]]){const m=new THREE.Mesh(new THREE.BoxGeometry(w,1.2,h),bm);m.position.set(x,.1,z);m.receiveShadow=true;V3.terrain.add(m)}
  let ti=0;for(const f of S.terrain||[]){ti++;
    if(f.c){const r=f.r,cx=f.c.x,cz=-f.c.y;
      if(f.kind==='water'){const m=new THREE.Mesh(new THREE.CircleGeometry(r,40),new THREE.MeshStandardMaterial({color:0x3f77a8,transparent:true,opacity:.82,roughness:.15,metalness:.2}));m.rotation.x=-Math.PI/2;m.position.set(cx,.04,cz);V3.terrain.add(m)}
      else if(f.kind==='wood'){const gr=new THREE.Mesh(new THREE.CircleGeometry(r,40),new THREE.MeshStandardMaterial({color:0x365a2b,roughness:1,transparent:true,opacity:.75}));gr.rotation.x=-Math.PI/2;gr.position.set(cx,.03,cz);gr.receiveShadow=true;V3.terrain.add(gr);
        const n=Math.min(46,Math.max(6,Math.round(r*r*0.5)));const tm=new THREE.MeshStandardMaterial({color:0x2d5a2a,roughness:.9}),tk=new THREE.MeshStandardMaterial({color:0x5a3d22});
        for(let i=0;i<n;i++){const a=hash(ti,i)*6.283,d=Math.sqrt(hash(i,ti+9))*(r-.6),x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d,s=.8+hash(i+3,ti)*0.7;
          const t=new THREE.Mesh(new THREE.CylinderGeometry(.08*s,.12*s,.8*s,5),tk);t.position.set(x,.4*s,z);t.castShadow=true;V3.terrain.add(t);
          const c=new THREE.Mesh(new THREE.ConeGeometry(.65*s,2.2*s,7),tm);c.position.set(x,1.5*s+.3,z);c.castShadow=true;V3.terrain.add(c)}}
      else{const m=new THREE.Mesh(new THREE.SphereGeometry(r,28,10,0,6.283,0,1.2),new THREE.MeshStandardMaterial({color:0x8a7a5a,roughness:1,flatShading:true}));m.scale.set(1,.28,1);m.position.set(cx,0,cz);m.castShadow=true;m.receiveShadow=true;V3.terrain.add(m)}}
    else if(f.a){const ax=f.a.x,az=-f.a.y,bx=f.b.x,bz=-f.b.y,L=Math.hypot(bx-ax,bz-az)||.01,wall=/wall|muro/.test(f.kind||''),h=f.gate?(f.h||3):wall?(f.h||4):1.1,th=f.gate?.7:wall?.6:.25;
      const m=new THREE.Mesh(new THREE.BoxGeometry(L,h,th),new THREE.MeshStandardMaterial({color:f.gate?0x8b5a2b:wall?0x8d8678:0x6a5030,roughness:.95}));
      m.position.set((ax+bx)/2,h/2,(az+bz)/2);m.rotation.y=-Math.atan2(bz-az,bx-ax);m.castShadow=true;m.receiveShadow=true;V3.terrain.add(m)}}
  V3.terrainKey=JSON.stringify([b,(S.terrain||[]).length])}
// ---- modelos ----
function sideCol(m){return m.side==='good'?0x4b86c9:0xc2493a}
function makeModel(m){const g=new THREE.Group();const r=m.r||.5;
  const base=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.09,28),new THREE.MeshStandardMaterial({color:m.side==='good'?0x27415f:0x5a231c,roughness:.8}));base.position.y=.045;base.receiveShadow=true;g.add(base);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.055,8,32),new THREE.MeshBasicMaterial({color:m.hero?0xf5d271:sideCol(m)}));ring.rotation.x=Math.PI/2;ring.position.y=.1;g.add(ring);
  const fig=new THREE.Group();g.add(fig);let mini=null;
  const tpl=miniTpl(m.name)||(m.mount&&miniTpl(m.mount.name));
  if(tpl){mini=tpl.clone();const s=r*1.0;mini.scale.set(s,s,s);mini.position.y=.09;mini.rotation.y=V3.front;fig.add(mini)}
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
  const key=JSON.stringify([bd(),(S.terrain||[]).length]);if(key!==V3.terrainKey)buildTerrain(S);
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
  if(elig&&elig.size)v3schedule()}
function v3schedule(){if(V3.raf)return;V3.raf=requestAnimationFrame(v3render)}
