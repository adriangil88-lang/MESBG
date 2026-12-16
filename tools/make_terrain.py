#!/usr/bin/env python3
"""Deriva el terreno de juego (obstáculos lineales, zonas difíciles) de cada mapa a partir de las zonas de color de los propios mapas
(rojo=infranqueable, verde=bosque/difícil, azul=trepable) y, donde no las hay, de la geometría de las piezas. Añade 'terrain' a ui/maps.json."""
import json,glob,math,pickle,sys,io,re
import numpy as np
from shapely.geometry import Polygon
from shapely.ops import unary_union
import collider_walls as CW
V='/home/claude/valar';OUT='/home/claude/mesbg/ui'
P=pickle.load(open(f'{V}/pieces_pts.pkl','rb'));PTS=P['pts'];AVG=P['avg']
maps=json.load(open(f'{OUT}/maps.json'))
def walk(o):
    for s in o:
        yield s
        if 'ContainedObjects' in s: yield from walk(s['ContainedObjects'])
def rotm(rx,ry,rz):
    rx,ry,rz=map(math.radians,(rx,ry,rz))
    Rx=np.array([[1,0,0],[0,math.cos(rx),-math.sin(rx)],[0,math.sin(rx),math.cos(rx)]]);Ry=np.array([[math.cos(ry),0,math.sin(ry)],[0,1,0],[-math.sin(ry),0,math.cos(ry)]]);Rz=np.array([[math.cos(rz),-math.sin(rz),0],[math.sin(rz),math.cos(rz),0],[0,0,1]])
    return Ry@Rx@Rz
SKIPRE=re.compile(r'Knight of Arnor|Wildman|Warden|Samwise|Gamgee|camera',re.I)
def zone_kind(c):
    r,g,b=c['r'],c['g'],c['b']
    if r>.6 and g<.4 and b<.4: return 'red'
    if g>.6 and r<.4 and b<.4: return 'green'
    if b>.6 and r<.4 and g<.4: return 'blue'
    return None
def rect_poly(cx,cy,w,d,ang):
    c,s=math.cos(ang),math.sin(ang);return [[round(cx+sx*w/2*c-sy*d/2*s,3),round(cy+sx*w/2*s+sy*d/2*c,3)] for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]
def rect_segs(cx,cy,w,d,ang):
    c,s=math.cos(ang),math.sin(ang);pts=[]
    for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1)):
        x=sx*w/2;y=sy*d/2;pts.append({'x':round(cx+x*c-y*s,3),'y':round(cy+x*s+y*c,3)})
    return [(pts[i],pts[(i+1)%4]) for i in range(4)]
def obst(kind,h,a,b,scal): return {'type':'obstacle','kind':kind,'scalable':scal,'h':round(h,2),'a':a,'b':b,'map':1}
RUB=re.compile(r'^(Rubble|Rubbles_.*)\s*$|difficult terrain - rubble',re.I)   # escombros: [Manual 2024] terreno difícil ("crumbling rubble"); 'RubbleWall' es un muro, no entra
def rubble_feats(te):
    ps=[]
    for tri in te:
        q=Polygon(tri[:,:2])
        if q.area>1e-6: ps.append(q if q.is_valid else q.buffer(0))
    if not ps: return []
    U=unary_union(ps).buffer(0.01).simplify(0.03);out=[]
    for g in (U.geoms if hasattr(U,'geoms') else [U]):
        if g.area<0.15: continue
        pts=[[round(x,3),round(y,3)] for x,y in list(g.exterior.coords)[:-1]]
        cx,cy=g.centroid.x,g.centroid.y;r=max(math.hypot(x-cx,y-cy) for x,y in pts)
        out.append({'type':'difficult','kind':'rubble','c':{'x':round(cx,3),'y':round(cy,3)},'r':round(r,3),'poly':pts,'map':1})
    return out
def circ(kind,x,y,r): return {'type':'difficult','kind':kind,'c':{'x':round(x,3),'y':round(y,3)},'r':round(r,3),'map':1}
def circles_for_rect(kind,cx,cy,w,d,ang):
    L=max(w,d);W=min(w,d);ax=ang if w>=d else ang+math.pi/2;n=max(1,int(math.ceil(L/(W*1.2))));r=max(W/2,.5)*1.0;out=[]
    for i in range(n):
        t=(i+.5)/n-.5;out.append(circ(kind,cx+math.cos(ax)*L*t,cy+math.sin(ax)*L*t,max(r,L/n*.6)))
    return out

from PIL import Image,ImageDraw
def solidity(te):
    """Silueta frontal (plano vertical a lo largo del eje horizontal mayor): fracción del rectángulo ocupada por geometría + grosor. Una valla de listones/barras es mucho más hueca que un muro."""
    P=te.reshape(-1,3);xy=P[:,:2];c=xy.mean(0);u,sv,vt=np.linalg.svd(xy-c,full_matrices=False)
    a=(xy-c)@vt[0];b=(xy-c)@vt[1];z=P[:,2]
    L=float(a.max()-a.min());Tk=float(b.max()-b.min());H=float(z.max()-z.min())
    if L<1e-3 or H<1e-3: return 1.0,Tk,H
    W,Hh=160,64;im=Image.new('L',(W,Hh),0);d=ImageDraw.Draw(im)
    A=a.reshape(-1,3);Z=z.reshape(-1,3)
    for i in range(len(A)):
        d.polygon([((A[i,k]-a.min())/L*(W-1),(1-(Z[i,k]-z.min())/H)*(Hh-1)) for k in range(3)],fill=255)
    return float(np.asarray(im).mean()/255),Tk,H
def is_flimsy(te):
    so,tk,h=solidity(te)
    return h<=1.3 and tk<0.4 and so<0.6,round(so,2),round(tk,2),round(h,2)
CLASS={}
stats={}
for f in sorted(glob.glob(f'{V}/[0-9]*.json')):
    mid=f.split('/')[-1][:-5];j=json.load(open(f));mp=maps[mid];T=[];zones=0
    for s in walk(j['ObjectStates']):
        if s['Name'] in('BlockSquare','BlockRectangle'):
            t=s['Transform'];c=s['ColorDiffuse']
            if t['scaleX']>40 or t['scaleZ']>40 or c.get('a',1)>.5: continue
            k=zone_kind(c)
            if not k: continue
            zones+=1
            cx=-t['posX'];cy=-t['posZ'];ang=-math.radians(-t['rotY'])  # tres: x=-x_tts, z=z_tts; motor y=-z
            w,d=t['scaleX'],t['scaleZ'];ang=math.radians(t['rotY'])  # giro en el plano de juego (se invierte por el espejo en X y por y=-z: dos inversiones)
            if k=='red':
                P_=rect_poly(cx,cy,w,d,ang)
                for a,b in rect_segs(cx,cy,w,d,ang): o=obst('wall',max(2.0,t['scaleY']),a,b,False);o['poly']=P_;T.append(o)
            elif k=='blue':
                for a,b in rect_segs(cx,cy,w,d,ang): T.append(obst('wall',max(1.0,t['scaleY']),a,b,True))
            else: T+=circles_for_rect('wood',cx,cy,w,d,ang)
    RB=[]
    for so in walk(j['ObjectStates']):   # escombros (terreno difícil, Manual 2024): objetos 'Rubble' de las mallas, huella exacta
        if so['Name']!='Custom_Model' or SKIPRE.search(so.get('Nickname','')): continue
        pth=CW.idx.get(so['CustomMesh']['MeshURL'])
        if not pth: continue
        try: tr=CW.obj_group_tris(pth,RUB)
        except Exception: tr=None
        if tr is None: continue
        t=so['Transform'];R=rotm(t['rotX'],t['rotY'],t['rotZ']);Sc=np.array([t['scaleX'],t['scaleY'],t['scaleZ']]);off=np.array([t['posX'],t['posY']-1.0,t['posZ']])
        pw=(tr.reshape(-1,3)*Sc)@R.T+off;te=np.stack([-pw[:,0],-pw[:,2],pw[:,1]],1).reshape(-1,3,3)
        if np.isfinite(te).all(): RB+=rubble_feats(te)
    T+=RB
    if zones==0 or True:
        hz=zones>0
        trees=[];SIGHT=[]
        for k,a,col in mp['pieces']:
            if k not in PTS: continue
            Mx=np.array(a).reshape(3,4);p=PTS[k].astype(float)@Mx[:,:3].T+Mx[:,3]
            x=p[:,0];z=p[:,2];h=float(p[:,1].max());lo=float(p[:,1].min())
            if h-0<.35: continue
            xy=np.stack([x,-z],1);c=xy.mean(0);q=xy-c
            u,sv,vt=np.linalg.svd(q,full_matrices=False);ax=vt[0];ay=vt[1]
            pa=q@ax;pb=q@ay;L=float(pa.max()-pa.min());Wd=float(pb.max()-pb.min());area=L*Wd
            avg=AVG.get(k,[128,128,128]);green=avg[1]>avg[0]*1.08 and avg[1]>avg[2]*1.15
            ang=math.atan2(ax[1],ax[0]);cx=float(c[0]+ax[0]*(pa.max()+pa.min())/2+ay[0]*(pb.max()+pb.min())/2);cy=float(c[1]+ax[1]*(pa.max()+pa.min())/2+ay[1]*(pb.max()+pb.min())/2)
            # línea de visión (Manual p.16: vista de ojo de modelo): lo que realmente tapa a esa altura (troncos, follaje bajo, arbustos)
            sl=p[(p[:,1]>=0.15)&(p[:,1]<=1.6)]
            if len(sl)>=4 and (green or re.search(r'tree|bush|oak',k,re.I) or h>1.0) and max(L,Wd)<8:
                try:
                    from shapely.geometry import MultiPoint
                    hl=MultiPoint([(float(a_),float(-b_)) for a_,b_ in zip(sl[:,0],sl[:,2])]).convex_hull
                    if hl.geom_type=='Polygon' and hl.area>0.01:
                        SIGHT.append({'type':'sight','poly':[[round(float(a_),3),round(float(b_),3)] for a_,b_ in hl.exterior.coords[:-1]],'lo':round(float(sl[:,1].min()),2),'hi':round(float(min(h,1.6)),2)})
                except Exception: pass
            if hz: continue   # con zonas del propio mapa: se respetan tal cual (lo no listado se puede cruzar)
            if h>1.6 and max(L,Wd)<4.5 and green: trees.append((cx,cy,max(L,Wd)/2));continue

        T+=SIGHT
        if not hz:
            walls=[];cwalls=[];fwalls=[]
            for so in walk(j['ObjectStates']):
                if so['Name']!='Custom_Model' or SKIPRE.search(so.get('Nickname','')): continue
                cm=so['CustomMesh'];cu=cm.get('ColliderURL','') or ''
                path=CW.idx.get(cu) if cu and cu in CW.idx else CW.idx.get(cm['MeshURL'])
                if not path: continue
                tr=CW.obj_tris(path)
                if tr is None: continue
                t=so['Transform'];R=rotm(t['rotX'],t['rotY'],t['rotZ']);Sc=np.array([t['scaleX'],t['scaleY'],t['scaleZ']]);off=np.array([t['posX'],t['posY']-1.0,t['posZ']])
                def toeng(tr_):
                    pw=(tr_.reshape(-1,3)*Sc)@R.T+off;return np.stack([-pw[:,0],-pw[:,2],pw[:,1]],1).reshape(-1,3,3)
                te=toeng(tr)
                if not np.isfinite(te).all(): continue
                usecol=bool(cu) and te[:,:,2].max()>=0.5      # el colisionador del autor solo vale si es un volumen alto; los planos bajos no representan muros
                if not usecol and CW.idx.get(cm['MeshURL']):
                    trm=CW.obj_tris(CW.idx[cm['MeshURL']])
                    if trm is not None:
                        te=toeng(trm)
                        if not np.isfinite(te).all(): continue
                nk=so.get('Nickname','') or ''
                mk='wood' if re.search(r'woodland',nk,re.I) else 'rocks' if re.search(r'rocky',nk,re.I) else None
                if mk:
                    xy=te.reshape(-1,3)[:,:2];c0=xy.mean(0);u_,s_,vt_=np.linalg.svd(xy-c0,full_matrices=False);pa=(xy-c0)@vt_[0];pb=(xy-c0)@vt_[1]
                    ctr=c0+vt_[0]*(pa.max()+pa.min())/2+vt_[1]*(pb.max()+pb.min())/2
                    T+=circles_for_rect(mk,float(ctr[0]),float(ctr[1]),float(pa.max()-pa.min()),float(pb.max()-pb.min()),math.atan2(vt_[0][1],vt_[0][0]))
                if re.search(r'tree|oak|bush|grass',nk,re.I): continue
                ws=CW.walls_from_tris(te,0.4 if usecol else 0.1)
                if not ws: continue
                W=np.array(ws);ext=np.array([W[:,[0,2]].max()-W[:,[0,2]].min(),W[:,[1,3]].max()-W[:,[1,3]].min()])
                if ext.max()<1.0: continue
                trr=CW.obj_tris(CW.idx[cm['MeshURL']]) if CW.idx.get(cm['MeshURL']) else None
                fl=is_flimsy(toeng(trr)) if trr is not None and np.isfinite(toeng(trr)).all() else (False,0,0,0)
                CLASS.setdefault('N:'+nk,[]).append(fl)
                (fwalls if fl[0] else cwalls if re.search(r'climbable',nk,re.I) else walls).extend(ws)
            for k,a,col in mp['pieces']:
                if not k.startswith('va') or k not in CW.SC: continue
                if AVG.get(k) and AVG[k][1]>AVG[k][0]*1.08 and AVG[k][1]>AVG[k][2]*1.15: continue
                tr=CW.scen_tris(k);Mx=np.array(a).reshape(3,4);p3=tr.reshape(-1,3)@Mx[:,:3].T+Mx[:,3]
                te=np.stack([p3[:,0],-p3[:,2],p3[:,1]],1).reshape(-1,3,3);ws=CW.walls_from_tris(te)
                if not ws: continue
                W=np.array(ws);ext=np.array([W[:,[0,2]].max()-W[:,[0,2]].min(),W[:,[1,3]].max()-W[:,[1,3]].min()])
                if ext.max()<1.0: continue
                fl=is_flimsy(te);CLASS.setdefault('P:'+k,[]).append(fl)
                (fwalls if fl[0] else walls).extend(ws)
            # [01-p31] escalable salvo superficie lisa (muro de fortaleza): >=3" de alto y sin agarres = infranqueable; lo marcado 'Climbable' por el autor siempre es escalable
            for lst,force,fk in((walls,None,None),(cwalls,True,None),(fwalls,None,'flimsy')):
                for ax_,ay_,bx_,by_,top in CW.merge(lst,tol=0.15,minlen=1.5):
                    if top<0.7: continue
                    T.append(obst(fk or ('wall' if top>1.2 else 'fence'),top,{'x':round(ax_,3),'y':round(ay_,3)},{'x':round(bx_,3),'y':round(by_,3)},True if force else top<3.0))
        # bosques: agrupar árboles
        used=[False]*len(trees)
        for i,(x0,y0,r0) in enumerate(trees):
            if used[i]: continue
            grp=[i];used[i]=True;st=[i]
            while st:
                a=st.pop()
                for b2,(x1,y1,r1) in enumerate(trees):
                    if not used[b2] and math.hypot(trees[a][0]-x1,trees[a][1]-y1)<3.2: used[b2]=True;grp.append(b2);st.append(b2)
            if len(grp)<2: T.append(circ('wood',x0,y0,max(1.0,r0*1.1)));continue
            gx=sum(trees[g][0] for g in grp)/len(grp);gy=sum(trees[g][1] for g in grp)/len(grp)
            T.append(circ('wood',gx,gy,max(math.hypot(trees[g][0]-gx,trees[g][1]-gy)+trees[g][2] for g in grp)))
    mp['terrain']=T;stats[mid]=(zones,len(T))
    print(mid,mp['title'][:30],'zonas',zones,'rasgos',len(T))
json.dump(maps,open(f'{OUT}/maps.json','w'),separators=(',',':'))

import pickle as _p;_p.dump(CLASS,open('/tmp/class.pkl','wb'))
