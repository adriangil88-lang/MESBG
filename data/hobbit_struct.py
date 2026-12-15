import json,re,collections
import os
rows=[json.loads(l) for l in open('/home/claude/mesbg/data/hobbit_rules_raw.jsonl')]
if os.path.exists('/home/claude/mesbg/data/hobbit_rules_raw_extra.jsonl'):rows+=[json.loads(l) for l in open('/home/claude/mesbg/data/hobbit_rules_raw_extra.jsonl')]
cat=json.load(open('/home/claude/mesbg/data/catalog.json'))
std=set()
for e in cat.values():
    for s in e.get('sr',[]):std.add(re.sub(r'\s*\(.*$','',re.sub(r'\*$','',s)).strip().lower())
HA={'heroic strike','heroic strength','heroic defence','heroic combat','heroic accuracy','heroic march','heroic move','heroic resolve','heroic channelling','heroic challenge','heroic shoot'}
def split_rules(t):
    # separa en reglas por "Nombre — texto" / "Nombre ACTIVE|PASSIVE"
    t=re.sub(r'\n(?=[a-z(])',' ',t)   # une líneas partidas (continúan en minúscula)
    lines=[l.strip() for l in t.split('\n') if l.strip()]
    rules=[];cur=None
    for l in lines:
        m=re.match(r"^([A-Z][A-Za-z'’\-! ,&]{2,45}?)\s*(?:[—–~-]{1,2}|ACTIVE|PASSIVE)\s*(.*)$",l)
        if m and not l.lower().startswith(('if ','when ','whilst','while ','at the','models ','a ','the ','each ','once ')):
            cur={'name':m.group(1).strip(),'text':m.group(2).strip()};rules.append(cur)
        elif cur:cur['text']+=(' ' if cur['text'] else '')+l
        else:
            m2=re.match(r"^([A-Z][A-Za-z'’\- ]{2,40})$",l)
            if m2:cur={'name':m2.group(1).strip(),'text':''};rules.append(cur)
    return rules
out=open('/home/claude/mesbg/data/hobbit_rules.jsonl','w');nr=0;stdc=collections.Counter()
for r in rows:
    s=r['sec'];d={'doc':r['doc'],'idx':r['idx'],'page':r['page']}
    if r.get('name'):d['name']=r['name']
    d['wargear']=re.sub(r'\s+',' ',s.get('WARGEAR','')).strip().strip('.,; ')
    ha=[re.sub(r'^[*•>\s]+','',x).strip() for x in s.get('HEROIC ACTIONS','').split('\n')]
    d['heroic']=[h for h in ha if h and h.lower() in HA]
    rules=split_rules(s.get('SPECIAL RULES',''))
    d['rules']=[];d['std']=[]
    for ru in rules:
        base=re.sub(r'\s*\(.*$','',ru['name']).strip().lower()
        if base in std and len(ru['text'])<60:d['std'].append(ru['name'])
        else:d['rules'].append(ru)
    d['options']=s.get('OPTIONS','');d['mount']=s.get('MOUNT','');d['powers']=s.get('MAGICAL POWERS','')
    out.write(json.dumps(d,ensure_ascii=False)+'\n');nr+=len(d['rules'])
print(len(rows),nr)
