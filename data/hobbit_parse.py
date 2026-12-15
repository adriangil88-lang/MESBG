import json,re,sys,glob
SEC=['WARGEAR','HEROIC ACTIONS','SPECIAL RULES','OPTIONS','MOUNT','MAGICAL POWERS','CREW']
def clean(t):
    t=re.sub(r'[|_~—]{2,}','',t)
    return t
def parse(t):
    t=clean(t);up=t.upper()
    pos=[]
    for s in SEC:
        for m in re.finditer(r'(?m)^[^A-Za-z0-9]{0,3}'+s+r'\b',up):pos.append((m.start(),s));break
    pos.sort()
    d={}
    for i,(p,s) in enumerate(pos):
        e=pos[i+1][0] if i+1<len(pos) else len(t)
        body=t[p+len(s):e].strip(' \n:')
        d[s]=re.sub(r'\n{2,}','\n',body).strip()
    return d
out=open('/home/claude/mesbg/data/hobbit_rules_raw.jsonl','w');n=0
for f in sorted(glob.glob('/home/claude/mesbg/data/hobbit_text_*.jsonl')):
    for l in open(f):
        r=json.loads(l);d=parse(r['text'])
        if 'WARGEAR' not in d and 'SPECIAL RULES' not in d and 'HEROIC ACTIONS' not in d:continue
        out.write(json.dumps({'doc':r['doc'],'idx':r['idx'],'page':r['page'],'sec':d},ensure_ascii=False)+'\n');n+=1
print(n)
