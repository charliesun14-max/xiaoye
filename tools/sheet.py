import sys
from PIL import Image
fs=sys.argv[2:]; ims=[Image.open(f) for f in fs]; w,h=ims[0].size; c=2; r=(len(ims)+1)//2
o=Image.new('RGB',(w*c,h*r))
for i,m in enumerate(ims): o.paste(m,((i%c)*w,(i//c)*h))
o.save(sys.argv[1],quality=85)
