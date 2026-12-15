import os,re,json,base64,io,sys
from PIL import Image
R='/home/claude/out/renders4k'
cat=json.load(open('/home/claude/mesbg/data/catalog.json'))
def tok(s):
    s=re.sub(r"[^a-z0-9 ]"," ",s.lower().replace('û','u').replace('ô','o').replace('é','e').replace('ë','e').replace('í','i').replace('á','a'))
    return [w for w in s.split() if w not in ('the','of','a','an','and','w','mm','x')]
files=[]
for side in ('good','evil'):
    for f in os.listdir(f'{R}/{side}'):
        if f.endswith('_front.png'):
            n=re.sub(r'^\d+_','',f[:-10]);
            if re.fullmatch(r'unit|\d+ ?mm|\d+x\d+ ?mm',n.strip()) or n.strip()=='unit': continue
            files.append((n,tok(n),f'{R}/{side}/{f}'))
def find(name):
    t=tok(name);ts=set(t);mounted=any(w in ts for w in ('mounted','horse','warg','mount'))
    best=None;bs=-1
    for n,rt,p in files:
        rs=set(rt)
        if not rs:continue
        rm='mounted' in rs
        if rm and not mounted:continue
        if rs<=ts: sc=100+len(rs)           # render más específico contenido en el nombre
        elif ts<=rs: sc=50-len(rs-ts)       # nombre genérico: el render más cercano
        else: continue
        if sc>bs:bs=sc;best=p
    return best
out={};miss=[]
for name in cat:
    p=find(name)
    if not p:miss.append(name);continue
    try:
        im=Image.open(p).convert('RGBA');bb=im.getchannel('A').getbbox()
        if not bb:continue
        im=im.crop(bb);w,h=im.size;s=max(w,h);sq=Image.new('RGBA',(s,s),(0,0,0,0));sq.paste(im,((s-w)//2,(s-h)//2))
        sq=sq.resize((88,88),Image.LANCZOS);b=io.BytesIO();sq.save(b,'WEBP',quality=68,method=6)
        out[name]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    except Exception as e:miss.append(name+' ERR '+str(e))
json.dump(out,open('/home/claude/mesbg/ui/tokens.json','w'))
print(len(out),'of',len(cat),'missing',len(miss),miss[:25]);print(sum(len(v) for v in out.values())//1024,'KB')
