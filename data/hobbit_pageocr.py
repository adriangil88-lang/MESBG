import json,sys,subprocess
from PIL import Image
out=open('/home/claude/mesbg/data/hobbit_pages.jsonl','a')
for spec in sys.argv[1:]:
    doc,pg=spec.split(':')
    im=Image.open(f'/home/claude/rulesapp/out/img/{doc}/{pg}.jpg').convert('L');im=im.resize((im.width*3,im.height*3),Image.LANCZOS);im.save('/tmp/pg.png')
    t=subprocess.run(['tesseract','/tmp/pg.png','-','--psm','3'],capture_output=True,text=True).stdout
    out.write(json.dumps({'doc':doc,'page':pg,'text':t},ensure_ascii=False)+'\n');out.flush()
