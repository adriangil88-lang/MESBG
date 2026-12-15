import json,sys
def setp(page,pp):
    R=[json.loads(l) for l in open('armies_rules.jsonl')]
    for o in R:
        if o['page']==page: o['verified']=True;o['per_profile']=pp
    open('armies_rules.jsonl','w').write('\n'.join(json.dumps(o,ensure_ascii=False) for o in R)+'\n')
