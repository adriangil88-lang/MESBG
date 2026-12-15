import json,sys,os,csv,io,subprocess
from PIL import Image
doc=sys.argv[1];base=f'/home/claude/rulesapp/out/img/{doc}'
P=json.load(open(f'/home/claude/hobbit/prof_{doc}.json'));have={p['page'] for p in P}
new=[]
for f in sorted(os.listdir(base)):
    pg=f[:-4]
    if pg in have:continue
    im=Image.open(f'{base}/{f}').convert('L');im=im.resize((im.width*2,im.height*2),Image.LANCZOS);im.save('/tmp/h2.png')
    t=subprocess.run(['tesseract','/tmp/h2.png','-','--psm','3','tsv'],capture_output=True,text=True).stdout
    rows=list(csv.DictReader(io.StringIO(t),delimiter='\t',quoting=csv.QUOTE_NONE))
    for r in rows:
        if r['text'] and r['text'].upper().startswith('WARGEAR'):new.append({'page':pg,'y':int(r['top'])//2,'x':int(r['left'])//2})
json.dump(new,open(f'/home/claude/mesbg/data/hits2_{doc}.json','w'))
print(doc,len(new),sorted({n['page'] for n in new}))
