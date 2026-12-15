import json,sys
# uso: python3 -I add.py <<EOF  (líneas: pág|nombre|pts|kw|Mv|F|S|D|A|W|C|M|Wi|Fa)
n=0
with open('/home/claude/mesbg/data/armies_stats.jsonl','a') as f:
    for l in sys.stdin:
        l=l.strip()
        if not l:continue
        p,nm,pts,kw,mv,F,S,D,A,W,C,M,Wi,Fa=l.split('|')
        num=lambda x:int(x) if x.isdigit() else x
        f.write(json.dumps(dict(page=int(p),name=nm,pts=num(pts) if pts else None,kw=[k.strip() for k in kw.split(',') if k.strip()],Mv=int(mv) if mv else None,F=F,S=num(S),D=num(D),A=num(A),W=num(W),C=num(C),M=num(M) if M else None,Wi=num(Wi) if Wi else None,Fa=num(Fa) if Fa else None),ensure_ascii=False)+'\n');n+=1
print(n,'añadidos')
