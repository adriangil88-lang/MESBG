import json,sys
# uso: hobbit_add.py DOC "idx|name|kw|Mv|F|S|D|A|W|C|M|Wi|Fa" ...  (líneas leídas de las imágenes y verificadas visualmente)
doc=sys.argv[1]
f=open(f'/home/claude/mesbg/data/hobbit_{doc}_profiles.jsonl','a')
for l in sys.argv[2:]:
    a=l.split('|');idx,name,kw=a[0],a[1],a[2];v=a[3:]
    d={'doc':doc,'idx':int(idx),'name':name,'kw':[k.strip() for k in kw.split(',')],'Mv':int(v[0]),'F':v[1],'S':int(v[2]),'D':int(v[3]),'A':int(v[4]),'W':int(v[5]),'C':int(v[6]),'M':int(v[7]),'Wi':int(v[8]),'Fa':int(v[9])}
    f.write(json.dumps(d,ensure_ascii=False)+'\n')
