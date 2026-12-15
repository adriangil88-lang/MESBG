import os,re,json,base64,io
from PIL import Image
R='/home/claude/out/renders4k'
want=['Gandalf the White','Aragorn','Legolas','Gimli','The Dark Lord Sauron','Witch King','Saruman','Uruk','Balrog','Lurtz']
found=[]
for side in ('good','evil'):
    for f in sorted(os.listdir(f'{R}/{side}')):
        if not f.endswith('_front.png'):continue
        n=re.sub(r'^\d+_','',f[:-10])
        for w in want:
            if n.lower().startswith(w.lower()) and 'mounted' not in n.lower() and not any(w==x[0] for x in found):
                found.append((w,f'{R}/{side}/{f}'))
out=[]
for w,p in found[:8]:
    im=Image.open(p).convert('RGBA');bb=im.getchannel('A').getbbox();im=im.crop(bb);W,H=im.size;s=max(W,H)
    sq=Image.new('RGBA',(int(s*0.66),s),(0,0,0,0)) if False else im
    sq.thumbnail((220,340),Image.LANCZOS);b=io.BytesIO();sq.save(b,'WEBP',quality=72,method=6)
    out.append('data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode());print(w,sq.size)
json.dump(out,open('/home/claude/mesbg/ui/cover.json','w'));print(sum(len(x) for x in out)//1024,'KB')
