#!/usr/bin/env python3
"""Empaqueta miniaturas 3D ligeras (malla simplificada + textura reducida) a partir de los mods de TTS para la vista 3D del juego.
Salida: ui/models3d.json (índice) + ui/models3d.bin (datos).  Uso: python3 make_models3d.py [--tris 1400] [--tex 128]"""
import ctypes, json, re, os, sys, math, io, hashlib, argparse
import numpy as np
from PIL import Image
import meshoptimizer as mo


import ctypes as C
from meshoptimizer.simplifier import lib as _lib
_f=_lib.meshopt_simplifyWithAttributes
_f.restype=C.c_size_t
_f.argtypes=[C.c_void_p,C.c_void_p,C.c_size_t,C.c_void_p,C.c_size_t,C.c_size_t,C.c_void_p,C.c_size_t,C.c_void_p,C.c_size_t,C.c_void_p,C.c_size_t,C.c_float,C.c_uint,C.c_void_p]
def simplify_attr(idx,pos,attrs,weights,target_idx,err=0.05):
    idx=np.ascontiguousarray(idx,dtype=np.uint32);pos=np.ascontiguousarray(pos,dtype=np.float32);attrs=np.ascontiguousarray(attrs,dtype=np.float32);weights=np.ascontiguousarray(weights,dtype=np.float32)
    dst=np.zeros(len(idx),dtype=np.uint32)
    k=_f(dst.ctypes.data,idx.ctypes.data,len(idx),pos.ctypes.data,len(pos),12,attrs.ctypes.data,8,weights.ctypes.data,len(weights),None,target_idx,err,0,None)
    return dst[:k]

ap = argparse.ArgumentParser()
ap.add_argument('--tris', type=int, default=1400)
ap.add_argument('--tex', type=int, default=128)
ap.add_argument('--q', type=int, default=55)
ap.add_argument('--only')
a = ap.parse_args()
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = '/home/claude/out'
CATS = [(f'{OUT}/lib', f'{OUT}/lib/catalog_good.json'), (f'{OUT}/lib', f'{OUT}/lib/catalog_evil.json'), (f'{OUT}/lib_ftc', f'{OUT}/lib_ftc/catalog_ftc.json')]

def toks(s):
    s = s.lower().replace("'", '').replace('û', 'u').replace('ú', 'u').replace('â', 'a').replace('é', 'e').replace('ë', 'e').replace('ô', 'o')
    return [t for t in re.findall(r'[a-z0-9]+', s) if t not in ('the', 'of', 'a', 'an', 'and', 'to')]

# ---- unidades del mod ----
mod = {}
for lib, cf in CATS:
    for u in json.load(open(cf))['units']:
        n = u.get('name') or ''
        if n and not re.match(r'^\d+(x\d+)? ?mm$', n.strip()) and (u.get('mesh') or u.get('children')):
            mod.setdefault(n, []).append((lib, u))
eng = json.load(open('/tmp/engine_names.json'))

def best(e):
    te = set(toks(e)); bs = (0, None)
    for n in mod:
        tn = set(toks(n))
        if not tn: continue
        inter = len(te & tn)
        sc = inter / len(tn) * 0.6 + inter / max(len(te), 1) * 0.4
        if inter and sc > bs[0]: bs = (sc, n)
    return bs
match = {}
for e in eng:
    s, n = best(e)
    if s >= 0.6: match[e] = n
need = sorted(set(match.values()))
if a.only: need = [n for n in need if a.only.lower() in n.lower()]
print('unidades del motor', len(eng), 'con miniatura', len(match), 'mallas distintas', len(need), file=sys.stderr)

# ---- OBJ ----
_oc = {}
def load_obj(path):
    if path in _oc: return _oc[path]
    V = []; VT = []; F = []
    for l in open(path, 'r', errors='ignore'):
        if l.startswith('v '): V.append(l.split()[1:4])
        elif l.startswith('vt '): VT.append(l.split()[1:3])
        elif l.startswith('f '):
            p = l.split()[1:]
            idx = []
            for s in p:
                q = s.split('/')
                idx.append((int(q[0]), int(q[1]) if len(q) > 1 and q[1] else 0))
            for k in range(1, len(idx) - 1): F.append((idx[0], idx[k + 1], idx[k]))   # espejo en X: se invierte el sentido
    V = np.array(V, dtype=np.float64).reshape(-1, 3); VT = np.array(VT, dtype=np.float64).reshape(-1, 2)
    if not F: _oc[path] = None; return None
    F = np.array(F, dtype=np.int64)            # (nf,3,2)
    vi = F[:, :, 0]; ti = F[:, :, 1]
    vi = np.where(vi < 0, len(V) + vi, vi - 1); ti = np.where(ti < 0, len(VT) + ti, np.where(ti > 0, ti - 1, -1))
    key = vi * (len(VT) + 2) + (ti + 1)
    uk, inv = np.unique(key.ravel(), return_inverse=True)
    uv_i = (uk // 1) % (len(VT) + 2) - 1; v_i = uk // (len(VT) + 2)
    pos = V[v_i] * np.array([-1, 1, 1])
    uv = np.where((uv_i >= 0)[:, None], VT[np.clip(uv_i, 0, max(len(VT) - 1, 0))] if len(VT) else np.zeros((len(uk), 2)), 0.0)
    r = (pos, uv, inv.reshape(-1, 3).astype(np.uint32)); _oc[path] = r; return r

def rotm(rx, ry, rz):   # three.js Euler 'YXZ' (grados): R = Ry * Rx * Rz
    cx, sx = math.cos(rx), math.sin(rx); cy, sy = math.cos(ry), math.sin(ry); cz, sz = math.cos(rz), math.sin(rz)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Ry @ Rx @ Rz
def local_m(part, top=False):
    p = part.get('position') or [0, 0, 0]; r = part.get('rotation') or [0, 0, 0]; s = part.get('scale') or [1, 1, 1]
    d = math.pi / 180
    M = np.eye(4); R = rotm(r[0] * d, -r[1] * d, -r[2] * d) @ np.diag([s[0] or 1, s[1] or 1, s[2] or 1])
    M[:3, :3] = R; M[:3, 3] = [-p[0], p[1], p[2]] if not top else 0
    return M
def parts_of(lib, part, M, out, top=False):
    M = M @ local_m(part, top)
    if part.get('mesh'):
        out.append((lib, part, M))
    for c in part.get('children') or []: parts_of(lib, c, M, out)

def tex_bytes(lib, rel, cache={}):
    if not rel: return None
    if rel in cache: return cache[rel]
    try:
        im = Image.open(f'{lib}/{rel}').convert('RGB'); w0, h0 = im.size; k = min(1.0, a.tex / max(w0, h0))
        if k < 1.0: im = im.resize((max(1, round(w0 * k)), max(1, round(h0 * k))), Image.LANCZOS)
        b = io.BytesIO(); im.save(b, 'JPEG', quality=a.q, optimize=True); cache[rel] = b.getvalue()
    except Exception as e:
        cache[rel] = None
    return cache[rel]

import hashlib
os.makedirs(f'{HERE}/m3', exist_ok=True)
index = {}; total = 0
class Buf:
    def __init__(s): s.b = io.BytesIO(); s.off = 0; s.tex = {}
    def put(s, b):
        o = s.off; s.b.write(b); s.off += len(b); pad = (-s.off) % 4; s.b.write(b'\0' * pad); s.off += pad
        return [o, len(b)]
    def puttex(s, b):
        k = hashlib.md5(b).hexdigest()
        if k not in s.tex: s.tex[k] = s.put(b)
        return s.tex[k]
BUF = None
def put(b): return BUF.put(b)
for ni, n in enumerate(need):
    lib, u = mod[n][0]
    plist = []; parts_of(lib, u, np.eye(4), plist, top=True)
    P = []
    for (lb, part, M) in plist:
        r = load_obj(f'{lb}/{part["mesh"]}')
        if r is None: continue
        pos, uv, idx = r
        P.append([pos @ M[:3, :3].T + M[:3, 3], uv, idx, tex_bytes(lb, part.get('diffuse')), part.get('color_diffuse')])
    if not P: continue
    allp = np.concatenate([p[0] for p in P]); lo = allp.min(0); hi = allp.max(0); h = hi[1] - lo[1]
    if h <= 0: continue
    # radio de la peana: franja inferior; base mínima = 0.6 × mitad de la huella
    sl = allp[allp[:, 1] < lo[1] + 0.04 * h]; cx = (lo[0] + hi[0]) / 2; cz = (lo[2] + hi[2]) / 2
    Rb = max((sl[:, 0].max() - sl[:, 0].min()) / 2, (sl[:, 2].max() - sl[:, 2].min()) / 2, 0.6 * max(hi[0] - lo[0], hi[2] - lo[2]) / 2)
    BUF = Buf(); tot = sum(len(p[2]) for p in P); parts_out = []
    for (pos, uv, idx, tb, col) in P:
        pos = (pos - np.array([cx, lo[1], cz])) / Rb
        tgt = max(60, int(a.tris * len(idx) / tot))
        if a.tris > 0 and len(idx) > tgt:
            idx2 = simplify_attr(idx.ravel(), pos, uv, np.array([0.6, 0.6]), tgt * 3).reshape(-1, 3)
        else: idx2 = idx
        used, inv = np.unique(idx2.ravel(), return_inverse=True)
        pos2 = pos[used]; uv2 = uv[used]; idx3 = inv.reshape(-1, 3)
        pmax = max(1e-6, np.abs(pos2).max()); q = np.round(pos2 / pmax * 32767).astype(np.int16)
        umin = uv2.min(0); umax = uv2.max(0); span = np.maximum(umax - umin, 1e-6)
        uq = np.round((uv2 - umin) / span * 65535).astype(np.uint16)
        d = {'nv': int(len(used)), 'nt': int(len(idx3)), 'pm': float(pmax), 'u0': umin.tolist(), 'us': span.tolist()}
        d['p'] = put(q.tobytes()); d['u'] = put(uq.tobytes())
        d['i'] = put(idx3.astype(np.uint16).tobytes() if len(used) < 65536 else idx3.astype(np.uint32).tobytes()); d['i32'] = len(used) >= 65536
        if tb: d['t'] = BUF.puttex(tb)
        elif col: d['c'] = [col.get('r', 1), col.get('g', 1), col.get('b', 1)]
        parts_out.append(d)
    slug = re.sub(r'[^a-z0-9]+', '-', n.lower()).strip('-')[:60] + '-' + hashlib.md5(n.encode()).hexdigest()[:6]
    open(f'{HERE}/m3/{slug}.bin', 'wb').write(BUF.b.getvalue()); total += BUF.off
    index[n] = {'h': float(h / Rb), 'f': f'm3/{slug}.bin', 'parts': parts_out}
    if ni % 20 == 0: print(ni, '/', len(need), n, round(total / 1e6, 2), 'MB', file=sys.stderr, flush=True)
json.dump({'match': match, 'units': index}, open(f'{HERE}/models3d_full.json', 'w'), separators=(',', ':'))
print('total', round(total / 1e6, 2), 'MB; unidades', len(index), file=sys.stderr)
