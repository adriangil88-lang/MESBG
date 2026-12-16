"""Paredes físicas de las piezas a partir de sus mallas de colisión (las del propio autor del mapa)"""
import numpy as np,math,json,glob,os,hashlib
V='/home/claude/valar';OUT='/home/claude/mesbg/ui'
idx={}
for l in open(f'{V}/assets/index.tsv'): h,u=l.rstrip('\n').split('\t'); idx[u]=f'{V}/assets/{h}.dat'
_c={}
def obj_tris(path):
    if path in _c: return _c[path]
    Vs=[];F=[]
    for l in open(path,'r',errors='ignore'):
        if l.startswith('v '): Vs.append(l.split()[1:4])
        elif l.startswith('f '):
            p=[int(s.split('/')[0]) for s in l.split()[1:]]
            for k in range(1,len(p)-1): F.append((p[0],p[k],p[k+1]))
    if not F: _c[path]=None;return None
    Vs=np.array(Vs,dtype=np.float64).reshape(-1,3);F=np.array(F,dtype=np.int64);F=np.where(F<0,len(Vs)+F,F-1)
    r=Vs[F];_c[path]=r;return r   # (n,3,3) triángulos en coordenadas crudas de Unity
_g={}
def obj_group_tris(path,rx):
    """triángulos crudos de los objetos ('o'/'g') del OBJ cuyo nombre cumple rx (los vértices son globales en el OBJ)"""
    import re
    k=(path,rx.pattern)
    if k in _g: return _g[k]
    Vs=[];F=[];cur=False;hdr=False
    for l in open(path,'r',errors='ignore'):
        if l.startswith('#') and rx.search(l.strip('# \r\n')): cur=hdr=True   # el autor nombró el archivo (p. ej. 'difficult terrain - rubble.blend')
        if l.startswith('v '): Vs.append(l.split()[1:4])
        elif l.startswith('o ') or l.startswith('g '): cur=hdr or bool(rx.search(l[2:].strip()))
        elif l.startswith('f ') and cur:
            p=[int(s.split('/')[0]) for s in l.split()[1:]]
            for j in range(1,len(p)-1): F.append((p[0],p[j],p[j+1]))
    if not F: _g[k]=None;return None
    Vs=np.array(Vs,dtype=np.float64).reshape(-1,3);F=np.array(F,dtype=np.int64);F=np.where(F<0,len(Vs)+F,F-1)
    _g[k]=Vs[F];return _g[k]
_s={}
def scen_tris(key):
    if key in _s: return _s[key]
    sc=SC[key];p=sc['part'];b=open(f'{OUT}/{sc["f"]}','rb').read()
    q=np.frombuffer(b,dtype=np.int16,count=p['nv']*3,offset=p['p'][0]).reshape(-1,3).astype(float)/32767*p['pm']
    ix=np.frombuffer(b,dtype=np.uint32 if p['i32'] else np.uint16,count=p['nt']*3,offset=p['i'][0]).reshape(-1,3).astype(int)
    pos=q*np.array([-1,1,1]);_s[key]=pos[ix];return _s[key]   # ya espejado en X (como la vista 3D)
SC=json.load(open(f'{OUT}/scenery.json'))
def walls_from_tris(tr,vt=0.1):
    """tr: (n,3,3) en coordenadas de motor (x,y,alt)->devuelve lista de (ax,ay,bx,by,top) sin fusionar"""
    out=[]
    e1=tr[:,1]-tr[:,0];e2=tr[:,2]-tr[:,0];n=np.cross(e1,e2);ln=np.linalg.norm(n,axis=1)+1e-12;n=n/ln[:,None]
    vert=np.abs(n[:,2])<vt
    for t in tr[vert]:
        xy=t[:,:2];z=t[:,2]
        top=float(z.max())
        if top<0.3: continue
        d=xy[:,None,:]-xy[None,:,:];dd=(d**2).sum(2);i,j=np.unravel_index(dd.argmax(),dd.shape)
        if dd[i,j]<1e-6: continue
        out.append((xy[i,0],xy[i,1],xy[j,0],xy[j,1],top,float(z.min())))
    return out
def merge(segs,tol=0.06,minlen=0.3):
    """fusiona segmentos colineales solapados con alturas parecidas"""
    if not segs: return []
    S=np.array(segs);dx=S[:,2]-S[:,0];dy=S[:,3]-S[:,1];ang=np.arctan2(dy,dx)%math.pi;ang=np.where(ang>=math.pi-1e-9,0,ang)
    L=np.hypot(dx,dy);keep=L>1e-3;S=S[keep];ang=ang[keep]
    ca=np.cos(ang);sa=np.sin(ang);off=-S[:,0]*sa+S[:,1]*ca
    ka=np.round(ang/math.radians(3)).astype(int);ko=np.round(off/tol).astype(int);kh=np.round(S[:,4]/0.5).astype(int)
    groups={}
    for i in range(len(S)):
        for oo in (ko[i],ko[i]+1):
            pass
        groups.setdefault((ka[i]%60,ko[i],kh[i]),[]).append(i)
    out=[]
    for (a,o,h),ids in groups.items():
        th=float(np.mean(ang[ids]));c,s=math.cos(th),math.sin(th)
        iv=[]
        for i in ids:
            t0=S[i,0]*c+S[i,1]*s;t1=S[i,2]*c+S[i,3]*s;iv.append((min(t0,t1),max(t0,t1),S[i,5]))
        iv.sort();cur=list(iv[0]);res=[]
        for a0,b0,z0 in iv[1:]:
            if a0<=cur[1]+0.08: cur[1]=max(cur[1],b0);cur[2]=min(cur[2],z0)
            else: res.append(cur);cur=[a0,b0,z0]
        res.append(cur)
        po=float(np.mean(off[ids]));top=float(S[ids,4].max())
        for a0,b0,z0 in res:
            if b0-a0<minlen or z0>1.0: continue
            # punto = t*(c,s) + po*(-s,c)
            out.append((a0*c-po*s,a0*s+po*c,b0*c-po*s,b0*s+po*c,top))
    return out
