import json,re,sys,subprocess,os
sys.path.insert(0,'/home/claude/mesbg/data')
import importlib.util
def load(n):
    sp=importlib.util.spec_from_file_location(n,f'/home/claude/mesbg/data/{n}.py');return sp
pages={}
for l in open('/home/claude/mesbg/data/hobbit_pages.jsonl'):
    d=json.loads(l);pages[(d['doc'],d['page'])]=d['text']
miss=json.loads(subprocess.run(['node','-e',"const H=require('/home/claude/mesbg/engine/hobbit').load();console.log(JSON.stringify(H.all.filter(p=>!p.rules).map(p=>({doc:p.doc,idx:p.idx,name:p.name}))))"],capture_output=True,text=True).stdout)
SEC=['WARGEAR','HEROIC ACTIONS','SPECIAL RULES','OPTIONS','MOUNT','MAGICAL POWERS','CREW']
def secs(t):
    up=t.upper();pos=[]
    for s in SEC:
        m=re.search(r'(?m)^[^A-Za-z0-9]{0,3}'+s+r'\b',up)
        if m:pos.append((m.start(),s))
    pos.sort();d={}
    for i,(p,s) in enumerate(pos):
        e=pos[i+1][0] if i+1<len(pos) else len(t);d[s]=t[p+len(s):e].strip(' \n:')
    return d
found=0;res=[]
for m in miss:
    base=re.sub(r'\(.*?\)','',m['name']).split(',')[0].strip().upper()
    best=None
    for (doc,pg),t in pages.items():
        if doc!=m['doc']:continue
        up=t.upper();i=up.find(base[:16])
        if i>=0 and (best is None or True):
            # segmento: desde el nombre hasta el siguiente 'POINTS' tras la sección de reglas o 2500 chars
            seg=t[i:i+3500];best=(pg,seg);break
    if best:found+=1;res.append({'doc':m['doc'],'idx':m['idx'],'name':m['name'],'page':best[0],'text':best[1]})
ex=open('/home/claude/mesbg/data/hobbit_rules_raw_extra.jsonl','w')
for r in res:
    t=r['text'];m2=re.compile(r'(?m)^[A-Z][A-Z0-9 ,\'’\-\(\)]{5,60}\n+(?:\(.*\)\n+)?\s*(?:WARGEAR|Mv\b)').search(t,40)
    if m2:t=t[:m2.start()]
    ex.write(json.dumps({'doc':r['doc'],'idx':r['idx'],'page':r['page'],'name':r['name'],'sec':secs(t)},ensure_ascii=False)+'\n')
ex.close()
print(len(miss),found)
