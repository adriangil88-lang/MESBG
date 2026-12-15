import sys
from PIL import Image
a=[s.split(':') for s in sys.argv[1:3]]
t=[Image.open(f'/home/claude/rulesapp/out/img/{d}/{p}.jpg').convert('RGB') for d,p in a]
S=Image.new('RGB',(2000,1376),'white')
for i,x in enumerate(t):S.paste(x,(i*1000,0))
S.save('/tmp/v.png')
