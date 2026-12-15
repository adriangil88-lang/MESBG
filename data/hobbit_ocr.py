import json,sys,subprocess,os
from PIL import Image
doc=sys.argv[1]
P=json.load(open(f'/home/claude/hobbit/prof_{doc}.json'))
byp={}
for i,p in enumerate(P):byp.setdefault(p['page'],[]).append((p['y'],p['x'],i))
out=open(f'/home/claude/mesbg/data/hobbit_text_{doc}.jsonl','w')
for page,L in sorted(byp.items()):
    im=Image.open(f'/home/claude/rulesapp/out/img/{doc}/{page}.jpg').convert('L');W,H=im.size
    L.sort()
    for k,(y,x,i) in enumerate(L):
        top=max(0,y-170)
        bot=(L[k+1][0]-170) if k+1<len(L) else H
        left=max(0,x-30) if x>300 else 0
        right=W if x>300 else min(W,x+520)
        if x>300: left=max(0,x-30)
        c=im.crop((left,top,right,bot));c=c.resize((c.width*3,c.height*3),Image.LANCZOS);c.save('/tmp/ocr_c.png')
        t=subprocess.run(['tesseract','/tmp/ocr_c.png','-','--psm','4'],capture_output=True,text=True).stdout
        out.write(json.dumps({'doc':doc,'idx':i,'page':page,'box':[left,top,right,bot],'text':t},ensure_ascii=False)+'\n')
out.close();print(doc,len(P))
