import json,re,sys
stats=[json.loads(l) for l in open('armies_stats.jsonl')]
rules={}
norm=lambda t:re.sub(r'[^a-z0-9]','',t.lower())
for l in open('armies_rules.jsonl'):
    d=json.loads(l)
    for n,v in (d.get('per_profile') or {}).items(): rules.setdefault((d['page'],norm(n)),v)
TIER={'Hero of Legend':1,'Hero of Valour':2,'Hero of Fortitude':3,'Minor Hero':4,'Independent Hero':5}
def num(x,default=0):
    if x is None: return default
    m=re.match(r'\s*(\d+)',str(x)); return int(m.group(1)) if m else default
cat={}; warn=[]
for s in stats:
    f=str(s['F']); a,b=(f.split('/')+['-'])[:2]
    fv=num(a,None); sh=num(b,7) if b.strip()[:1].isdigit() else 7
    P={'Mv':num(s['Mv']),'F':fv if fv is not None else 0,'Sh':sh,'S':num(s['S']),'D':num(s['D']),'A':num(s['A']),'W':num(s['W']),'C':num(s['C']),'M':num(s['M']),'Wi':num(s['Wi']),'Fa':num(s['Fa'])}
    for k in ('Mv','S','D','A','W','C'):
        if s[k] is not None and not re.match(r'^\d+',str(s[k])): warn.append((s['name'],k,s[k]))
    kw=s['kw']; tier=next((TIER[k] for k in kw if k in TIER),0)
    r=rules.get((s['page'],norm(s['name'])),{})
    e={'page':s['page'],'pts':s['pts'],'kw':kw,'P':P,'hero':any(k in kw for k in ('Hero',)) or tier>0,'tier':tier,
       'wargear':r.get('wargear'),'heroic':r.get('heroic',[]),'options':r.get('options',[]),'sr':r.get('sr',[]),'abilities':r.get('abilities',[]),'powers':r.get('powers',[]),'raw_stats':{k:s[k] for k in ('Mv','F','S','D','A','W','C','M','Wi','Fa')}}
    for k in ('restriction','howdah','allies','note','black_dragon','drum','cavalry_rules','mount','model_note','commander','powers_note'):
        if k in r: e[k]=r[k]
    key=s['name']
    if key in cat: key=f"{s['name']} (p{s['page']})"
    cat[key]=e
    if not r: warn.append((s['name'],'sin reglas verificadas',s['page']))
json.dump(cat,open('catalog.json','w'),indent=0,ensure_ascii=False)
print(len(cat),'perfiles');print('avisos',len(warn));
for w in warn[:40]: print(w)
