#!/usr/bin/env python3
"""Convierte los Assetbundles de Unity de los mapas (hierba, arbustos, edificios...) a piezas 3D del juego y los añade a ui/maps.json"""
import UnityPy,json,glob,io,os,math,hashlib,pickle,re,sys
import numpy as np
from PIL import Image
V='/home/claude/valar';OUT='/home/claude/mesbg/ui'
idx={}
for l in open(f'{V}/assets/index.tsv'): h,u=l.rstrip('\n').split('\t'); idx[u]=h
scen=json.load(open(f'{OUT}/scenery.json'));maps=json.load(open(f'{OUT}/maps.json'))
P=pickle.load(open(f'{V}/pieces_pts.pkl','rb'));PTS=P['pts'];AVG=P['avg']
def qmat(q):
    x,y,z,w=q;n=math.sqrt(x*x+y*y+z*z+w*w) or 1;x,y,z,w=x/n,y/n,z/n,w/n
    return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def local(t):
    m=np.eye(4);R=qmat((t.m_LocalRotation.X,t.m_LocalRotation.Y,t.m_LocalRotation.Z,t.m_LocalRotation.W)) if hasattr(t.m_LocalRotation,'X') else qmat((t.m_LocalRotation.x,t.m_LocalRotation.y,t.m_LocalRotation.z,t.m_LocalRotation.w))
    s=t.m_LocalScale;sc=np.array([getattr(s,'X',getattr(s,'x',1)),getattr(s,'Y',getattr(s,'y',1)),getattr(s,'Z',getattr(s,'z',1))])
    p=t.m_LocalPosition;pos=[getattr(p,'X',getattr(p,'x',0)),getattr(p,'Y',getattr(p,'y',0)),getattr(p,'Z',getattr(p,'z',0))]
    m[:3,:3]=R*sc[None,:];m[:3,3]=pos;return m
def tex_bytes(img,alpha):
    try:
        im=img
        if im.mode not in('RGB','RGBA'): im=im.convert('RGBA')
        if alpha and im.mode=='RGBA':
            a=np.asarray(im.split()[3])
            if (a<200).mean()>0.01:
                w,h=im.size;k=min(1.0,1024/max(w,h))
                if k<1: im=im.resize((max(1,round(w*k)),max(1,round(h*k))),Image.LANCZOS)
                b=io.BytesIO();im.save(b,'PNG');return b.getvalue(),True
        im=im.convert('RGB') if im.mode=='RGB' else Image.alpha_composite(Image.new('RGBA',im.size,(255,255,255,255)),im).convert('RGB')
        w,h=im.size;k=min(1.0,2048/max(w,h))
        if k<1: im=im.resize((max(1,round(w*k)),max(1,round(h*k))),Image.LANCZOS)
        b=io.BytesIO();im.save(b,'JPEG',quality=85,optimize=True);return b.getvalue(),False
    except Exception as e: return None,False
def parse_obj(txt):
    Vs=[];VT=[];groups={};cur='_'
    for l in txt.split('\n'):
        if l.startswith('v '): Vs.append(l.split()[1:4])
        elif l.startswith('vt '): VT.append(l.split()[1:3])
        elif l.startswith('g '): cur=l[2:].strip();groups.setdefault(cur,[])
        elif l.startswith('f '):
            p=l.split()[1:];ix=[]
            for s in p:
                q=s.split('/');ix.append((int(q[0]),int(q[1]) if len(q)>1 and q[1] else 0))
            for k in range(1,len(ix)-1): groups.setdefault(cur,[]).append((ix[0],ix[k+1],ix[k]))
    return np.array(Vs,dtype=np.float64).reshape(-1,3),np.array(VT,dtype=np.float64).reshape(-1,2),groups
def build_piece(Vs,VT,F,texb,ispng,key):
    F=np.array(F,dtype=np.int64);vi=F[:,:,0];ti=F[:,:,1]
    if len(VT)==0: ti=np.zeros_like(ti)
    vi=np.where(vi<0,len(Vs)+vi,vi-1);ti=np.where(ti<0,len(VT)+ti,np.where(ti>0,ti-1,-1))
    k=vi*(len(VT)+2)+(ti+1);uk,inv=np.unique(k.ravel(),return_inverse=True)
    uv_i=uk%(len(VT)+2)-1;v_i=uk//(len(VT)+2)
    pos=Vs[v_i]*np.array([-1,1,1]);uv=np.where((uv_i>=0)[:,None],VT[np.clip(uv_i,0,max(len(VT)-1,0))] if len(VT) else np.zeros((len(uk),2)),0.0)
    ix=inv.reshape(-1,3).astype(np.uint32)
    PTS[key]=pos[::max(1,len(pos)//600)].astype(np.float32)
    pmax=max(1e-6,float(np.abs(pos).max()));q=np.round(pos/pmax*32767).astype(np.int16)
    umin=uv.min(0);span=np.maximum(uv.max(0)-umin,1e-6);uq=np.round((uv-umin)/span*65535).astype(np.uint16)
    buf=io.BytesIO();off=[0]
    def put(b):
        o=off[0];buf.write(b);off[0]+=len(b);pad=(-off[0])%4;buf.write(b'\0'*pad);off[0]+=pad;return [o,len(b)]
    d={'nv':int(len(pos)),'nt':int(len(ix)),'pm':pmax,'u0':umin.tolist(),'us':span.tolist()}
    d['p']=put(q.tobytes());d['u']=put(uq.tobytes());d['i32']=len(pos)>=65536;d['i']=put(ix.astype(np.uint32 if d['i32'] else np.uint16).tobytes())
    if texb: d['t']=put(texb); d['ta']=1 if ispng else 0
    if not d.get('ta'): d.pop('ta',None)
    open(f'{OUT}/scen/{key}.bin','wb').write(buf.getvalue())
    scen[key]={'name':'valar-ab','src':'valar','size':[0,0,0],'f':f'scen/{key}.bin','part':d,'tri':int(len(ix)),'raw':1}
def getobj(pptr):
    try: return pptr.read()
    except Exception: return None
CUBE_OBJ="""v -0.5 -0.5 0.5
v 0.5 -0.5 0.5
v 0.5 0.5 0.5
v -0.5 0.5 0.5
v -0.5 0.5 -0.5
v 0.5 0.5 -0.5
v 0.5 -0.5 -0.5
v -0.5 -0.5 -0.5
vt 0 0
vt 1 0
vt 1 1
vt 0 1
g _
f 1/1 2/2 3/3
f 1/1 3/3 4/4
f 4/1 3/2 6/3
f 4/1 6/3 5/4
f 5/1 6/2 7/3
f 5/1 7/3 8/4
f 8/1 7/2 2/3
f 8/1 2/3 1/4
f 2/1 7/2 6/3
f 2/1 6/3 3/4
f 8/1 1/2 4/3
f 8/1 4/3 5/4
"""
class _BuiltinCube:
    m_Name='Cube'
    def export(self): return CUBE_OBJ
BUILTIN={10202:_BuiltinCube}   # malla integrada de Unity (cubo 1x1x1): no viene dentro del bundle
AB={};EM={};skipped=[]
for url in open(f'{V}/ab_urls.txt').read().split('\n'):
    if url not in idx: continue
    try: env=UnityPy.load(f'{V}/assets/{idx[url]}.dat')
    except Exception as e: skipped.append((url,'load')); continue
    objs={o.path_id:o for o in env.objects};HAS_PS=any(o.type.name=='ParticleSystem' for o in env.objects)   # los cubos auxiliares de los efectos de partículas no son escenografía
    # raíz = transform sin padre
    roots=[o for o in env.objects if o.type.name=='Transform' and o.read().m_Father.path_id==0]
    parts=[]
    def visit(tobj,Wm):
        t=tobj.read();W=Wm@local(t);go=t.m_GameObject.read()
        mf=mr=None
        for c in (go.m_Component if hasattr(go,'m_Component') else []):
            c=c[1] if isinstance(c,(tuple,list)) else getattr(c,'component',c)
            try: co=c.read();tn=type(co).__name__
            except Exception: continue
            if tn=='MeshFilter': mf=co
            elif tn=='MeshRenderer' and getattr(co,'m_Enabled',1): mr=co
        if mf and mr and (mf.m_Mesh.path_id in objs or (mf.m_Mesh.path_id in BUILTIN and len(mr.m_Materials)>0 and not HAS_PS)):
            mesh=mf.m_Mesh.read() if mf.m_Mesh.path_id in objs else BUILTIN[mf.m_Mesh.path_id]();name=go.m_Name
            if re.search(r'collision|collider|_LOD[1-9]|LOD[1-9]',name,re.I) or not getattr(mr,'m_Enabled',1): pass
            else:
                try:
                    Vs,VT,groups=parse_obj(mesh.export())
                except Exception: Vs=None
                if Vs is not None and len(Vs):
                    keys=[g for g in groups if groups[g]];sub=[g for g in keys if re.search(r'_\d+$',g)] if len(keys)>1 else keys
                    if not sub: sub=keys
                    for si,g in enumerate(sub):
                        mi=min(si,len(mr.m_Materials)-1) if len(sub)>1 else 0
                        texb=None;ispng=False;col=0xffffff;tk=''
                        mat=getobj(mr.m_Materials[mi]) if mr.m_Materials else None
                        if mat:
                            sp=mat.m_SavedProperties
                            for k,te in sp.m_TexEnvs:
                                if k in('_MainTex','_BaseMap','_BaseColorMap','_Diffuse') and te.m_Texture.path_id:
                                    t2=getobj(te.m_Texture)
                                    if t2 is not None and hasattr(t2,'image'):
                                        texb,ispng=tex_bytes(t2.image,True);tk=f'{t2.m_Name}'
                                    break
                            for k,c in sp.m_Colors:
                                if k=='_Color': col=int(round(min(1,c.r)*255))<<16|int(round(min(1,c.g)*255))<<8|int(round(min(1,c.b)*255))
                        key='va'+hashlib.md5((url+'|'+str(mesh.m_Name)+'|'+g+'|'+tk+'|'+str(len(Vs))).encode()).hexdigest()[:9]
                        if key not in scen:
                            try: build_piece(Vs,VT,groups[g],texb,ispng,key)
                            except Exception as e: print('pieza?',e);continue
                        parts.append((key,W.copy(),col if not texb else 0xffffff))
        for ch in t.m_Children: visit(ch.read() and ch.read().object_reader if False else objs[ch.path_id],W)
    try:
        for r in roots: visit(r,np.eye(4))
    except Exception as e:
        import traceback;print('ERR',url[-30:]);traceback.print_exc(limit=3)
    AB[url]=parts
    if HAS_PS and not parts:   # efectos de partículas (fogata, vapor): se dibujan con un emisor del visor, con los parámetros del propio bundle
        nm=' '.join(o.read().m_Name for o in env.objects if o.type.name=='GameObject')
        EM[url]='fire' if re.search(r'fire',nm,re.I) else 'steam' if re.search(r'steam',nm,re.I) else None
print('bundles',len(AB),'con piezas',sum(1 for v in AB.values() if v),'partes',sum(len(v) for v in AB.values()),'sin cargar',len(skipped))
pickle.dump(AB,open(f'{V}/ab_parts.pkl','wb'))
# colocaciones
def walk(o):
    for s in o:
        yield s
        if 'ContainedObjects' in s: yield from walk(s['ContainedObjects'])
def rotm(rx,ry,rz):
    rx,ry,rz=map(math.radians,(rx,ry,rz))
    Rx=np.array([[1,0,0],[0,math.cos(rx),-math.sin(rx)],[0,math.sin(rx),math.cos(rx)]]);Ry=np.array([[math.cos(ry),0,math.sin(ry)],[0,1,0],[-math.sin(ry),0,math.cos(ry)]]);Rz=np.array([[math.cos(rz),-math.sin(rz),0],[math.sin(rz),math.cos(rz),0],[0,0,1]])
    return Ry@Rx@Rz
Mx=np.diag([-1.0,1,1,1]);n=0
for f in sorted(glob.glob(f'{V}/[0-9]*.json')):
    mid=os.path.basename(f)[:-5];mp=maps[mid];mp['pieces']=[p for p in mp['pieces'] if not p[0].startswith('va')];mp.pop('emit',None)
    for s in walk(json.load(open(f))['ObjectStates']):
        if s['Name']!='Custom_Assetbundle': continue
        parts=AB.get(s['CustomAssetbundle']['AssetbundleURL'])
        ek=EM.get(s['CustomAssetbundle']['AssetbundleURL'])
        if ek and not parts:
            t=s['Transform'];mp.setdefault('emit',[]).append([ek,round(-t['posX'],3),round(t['posY']-1.0,3),round(t['posZ'],3),round(t['scaleY'],3)]);continue
        if not parts: continue
        t=s['Transform'];Sx=np.diag([t['scaleX'],t['scaleY'],t['scaleZ'],1.0]);Wm=np.eye(4);Wm[:3,:3]=rotm(t['rotX'],t['rotY'],t['rotZ']);Wm[:3,3]=[t['posX'],t['posY']-1.0,t['posZ']]
        for key,Lm,col in parts:
            T=Mx@Wm@Sx@Lm@Mx
            if not np.isfinite(T).all(): continue
            if key in PTS:
                pp=PTS[key].astype(float)@T[:3,:3].T+T[:3,3]
                if (pp.max(0)-pp.min(0)).max()>40: continue   # efectos (luz, polvo) que no son escenografía
            mp['pieces'].append([key,[round(float(x),4) for x in T[:3,:].ravel()],col]);n+=1
json.dump(scen,open(f'{OUT}/scenery.json','w'),separators=(',',':'));json.dump(maps,open(f'{OUT}/maps.json','w'),separators=(',',':'))
pickle.dump({'pts':PTS,'avg':AVG},open(f'{V}/pieces_pts.pkl','wb'))
print('colocaciones',n)
