#!/usr/bin/env python3
"""Convierte los mapas de la colección 'Valar FTC Maps' (TTS) a piezas 3D + colocaciones para la vista 3D.
Salida: ui/scen/v<id>.bin (pieza: malla completa + textura<=2048), ui/scenery.json (+piezas), ui/maps.json (colocaciones por mapa)"""
import json,glob,io,os,re,hashlib,math,sys
import numpy as np
from PIL import Image
sys.path.insert(0,'/home/claude/maps')
V='/home/claude/valar';OUT='/home/claude/mesbg/ui'
idx={}
for l in open(f'{V}/assets/index.tsv'): h,u=l.rstrip('\n').split('\t'); idx[u]=f'{V}/assets/{h}.dat'
titles={x['publishedfileid']:x['title'].strip() for x in json.load(open('/home/claude/maps/valar.json'))}
authors={}
def load_obj(path):
    Vs=[];VT=[];F=[]
    for l in open(path,'r',errors='ignore'):
        if l.startswith('v '): Vs.append(l.split()[1:4])
        elif l.startswith('vt '): VT.append(l.split()[1:3])
        elif l.startswith('f '):
            p=l.split()[1:];ix=[]
            for s in p:
                q=s.split('/');ix.append((int(q[0]),int(q[1]) if len(q)>1 and q[1] else 0))
            for k in range(1,len(ix)-1): F.append((ix[0],ix[k+1],ix[k]))
    if not F: return None
    Vs=np.array(Vs,dtype=np.float64).reshape(-1,3);VT=np.array(VT,dtype=np.float64).reshape(-1,2)
    F=np.array(F,dtype=np.int64);vi=F[:,:,0];ti=F[:,:,1]
    vi=np.where(vi<0,len(Vs)+vi,vi-1);ti=np.where(ti<0,len(VT)+ti,np.where(ti>0,ti-1,-1))
    key=vi*(len(VT)+2)+(ti+1);uk,inv=np.unique(key.ravel(),return_inverse=True)
    uv_i=uk%(len(VT)+2)-1;v_i=uk//(len(VT)+2)
    pos=Vs[v_i]*np.array([-1,1,1])
    uv=np.where((uv_i>=0)[:,None],VT[np.clip(uv_i,0,max(len(VT)-1,0))] if len(VT) else np.zeros((len(uk),2)),0.0)
    return pos,uv,inv.reshape(-1,3).astype(np.uint32)
def tex(p,mx=2048,q=85,alpha=False):
    """JPEG opaco; si la imagen tiene transparencia real (follaje, flores) PNG a <=1024 con alfa. Devuelve (bytes,es_png)"""
    try:
        im=Image.open(p)
        if alpha and (im.mode in('RGBA','LA') or (im.mode=='P' and 'transparency' in im.info)):
            im=im.convert('RGBA');a=np.asarray(im.split()[3])
            if (a<200).mean()>0.01:
                w,h=im.size;k=min(1.0,1024/max(w,h))
                if k<1: im=im.resize((max(1,round(w*k)),max(1,round(h*k))),Image.LANCZOS)
                b=io.BytesIO();im.save(b,'PNG');return b.getvalue(),True
        if im.mode in('RGBA','LA','P'): bg=Image.new('RGB',im.size,(255,255,255));im=im.convert('RGBA');bg.paste(im,mask=im.split()[3]);im=bg
        else: im=im.convert('RGB')
        w,h=im.size;k=min(1.0,mx/max(w,h))
        if k<1: im=im.resize((max(1,round(w*k)),max(1,round(h*k))),Image.LANCZOS)
        b=io.BytesIO();im.save(b,'JPEG',quality=q,optimize=True);return b.getvalue(),False
    except Exception as e: return None,False
def walk(o):
    for s in o:
        yield s
        if 'ContainedObjects' in s: yield from walk(s['ContainedObjects'])
def rotm(rx,ry,rz):
    rx,ry,rz=map(math.radians,(rx,ry,rz))
    Rx=np.array([[1,0,0],[0,math.cos(rx),-math.sin(rx)],[0,math.sin(rx),math.cos(rx)]])
    Ry=np.array([[math.cos(ry),0,math.sin(ry)],[0,1,0],[-math.sin(ry),0,math.cos(ry)]])
    Rz=np.array([[math.cos(rz),-math.sin(rz),0],[math.sin(rz),math.cos(rz),0],[0,0,1]])
    return Ry@Rx@Rz
M=np.diag([-1.0,1,1,1])
SKIP=re.compile(r'Knight of Arnor|Wildman|Warden|Samwise|Gamgee|camera',re.I)
scen=json.load(open(f'{OUT}/scenery.json')) if os.path.exists(f'{OUT}/scenery.json') else {}
scen={k:v for k,v in scen.items() if not k.startswith('v')}
os.makedirs(f'{OUT}/scen',exist_ok=True)
pieces={};maps={};stats={'tris':0,'tex':0};PTS={};AVG={}
def piece(mesh,diff):
    key='v'+hashlib.md5((mesh+'|'+(diff or '')).encode()).hexdigest()[:9]
    if key in pieces: return key
    if mesh not in idx: pieces[key]=None;return None
    r=load_obj(idx[mesh])
    if r is None: pieces[key]=None;return None
    pos,uv,ix=r
    PTS[key]=pos[::max(1,len(pos)//600)].astype(np.float32)
    pmax=max(1e-6,float(np.abs(pos).max()))
    q=np.round(pos/pmax*32767).astype(np.int16)
    umin=uv.min(0);umax=uv.max(0);span=np.maximum(umax-umin,1e-6);uq=np.round((uv-umin)/span*65535).astype(np.uint16)
    buf=io.BytesIO();off=[0]
    def put(b):
        o=off[0];buf.write(b);off[0]+=len(b);pad=(-off[0])%4;buf.write(b'\0'*pad);off[0]+=pad;return [o,len(b)]
    d={'nv':int(len(pos)),'nt':int(len(ix)),'pm':pmax,'u0':umin.tolist(),'us':span.tolist()}
    d['p']=put(q.tobytes());d['u']=put(uq.tobytes());d['i32']=len(pos)>=65536
    d['i']=put(ix.astype(np.uint32 if d['i32'] else np.uint16).tobytes())
    if diff and diff in idx:
        tb,ispng=tex(idx[diff],alpha=True)
        if tb:
            d['t']=put(tb);stats['tex']+=1
            if ispng: d['ta']=1
            try: AVG[key]=np.asarray(Image.open(io.BytesIO(tb)).convert('RGB').resize((8,8)),dtype=float).reshape(-1,3).mean(0).tolist()
            except Exception: pass
    open(f'{OUT}/scen/{key}.bin','wb').write(buf.getvalue())
    scen[key]={'name':'valar','src':'valar','size':[0,0,0],'f':f'scen/{key}.bin','part':d,'tri':int(len(ix)),'raw':1}
    pieces[key]=1;stats['tris']+=len(ix);return key
for f in sorted(glob.glob(f'{V}/[0-9]*.json')):
    mid=os.path.basename(f)[:-5];j=json.load(open(f));pl=[];ground=None;others=0
    for s in walk(j['ObjectStates']):
        n=s.get('Name');t=s['Transform']
        if n=='Custom_Model':
            if SKIP.search(s.get('Nickname','')): continue
            cm=s['CustomMesh'];k=piece(cm['MeshURL'],cm.get('DiffuseURL'))
            if not k: continue
            S=np.diag([t['scaleX'],t['scaleY'],t['scaleZ'],1.0]);Wm=np.eye(4);Wm[:3,:3]=rotm(t['rotX'],t['rotY'],t['rotZ']);Wm[:3,3]=[t['posX'],t['posY']-1.0,t['posZ']]
            T=M@Wm@S@M
            if not np.isfinite(T).all(): print('NaN',mid,s.get('Nickname'),t); continue
            c=s.get('ColorDiffuse',{});col=int(round(c.get('r',1)*255))<<16|int(round(c.get('g',1)*255))<<8|int(round(c.get('b',1)*255))
            pl.append([k,[round(float(x),4) for x in T[:3,:].ravel()],col])
        elif n=='Custom_Tile' and not ground:
            u=s.get('CustomImage',{}).get('ImageURL')
            if u in idx and t['scaleX']>8:
                g='g'+hashlib.md5(u.encode()).hexdigest()[:9]
                if g not in scen:
                    tb,_=tex(idx[u],2048,88)
                    if tb: open(f'{OUT}/scen/{g}.jpg','wb').write(tb)
                if os.path.exists(f'{OUT}/scen/{g}.jpg'): ground={'img':f'scen/{g}.jpg','w':round(2*t['scaleX'],2),'h':round(2*t['scaleZ'],2),'x':round(-t['posX'],2),'z':round(t['posZ'],2),'ry':round(t['rotY'],2)}
    maps[mid]={'title':titles.get(mid,mid),'ground':ground,'pieces':pl}
    print(mid,len(pl),bool(ground),flush=True)
json.dump(scen,open(f'{OUT}/scenery.json','w'),separators=(',',':'))
json.dump(maps,open(f'{OUT}/maps.json','w'),separators=(',',':'))
print(stats,len(scen))

import pickle;pickle.dump({'pts':PTS,'avg':AVG},open('/home/claude/valar/pieces_pts.pkl','wb'))
