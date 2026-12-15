import json,sys
# uso: man_add.py <json por línea en stdin> ; añade entradas a hobbit_rules_manual.jsonl (reemplaza las existentes con misma clave doc|idx|name)
f='/home/claude/mesbg/data/hobbit_rules_manual.jsonl'
cur=[json.loads(l) for l in open(f) if l.strip()]
new=[json.loads(l) for l in sys.stdin if l.strip()]
key=lambda r:(r['doc'],r['idx'],r['name'])
d={key(r):r for r in cur};[d.__setitem__(key(r),r) for r in new]
open(f,'w').write('\n'.join(json.dumps(r,ensure_ascii=False) for r in d.values())+'\n');print(len(d))
