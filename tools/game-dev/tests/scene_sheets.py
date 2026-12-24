import json
from PIL import Image, ImageDraw
D=json.load(open('/tmp/scnA.json'))+json.load(open('/tmp/scnB.json'))
per=12; cols=3; tw,th=500,314
for s in range(0,len(D),per):
    grp=D[s:s+per]; W=Image.new('RGB',(cols*tw,((len(grp)+cols-1)//cols)*(th+16)),(20,20,20)); d=ImageDraw.Draw(W)
    for i,sc in enumerate(grp):
        im=Image.open(sc['file']).convert('RGB').resize((tw,th)); x=(i%cols)*tw; y=(i//cols)*(th+16)
        W.paste(im,(x,y+16)); d.text((x+3,y+2),f"{sc['ep']}_{sc['n']:03d} "+' '.join(f"{c['id']}:{c['pose'] or 's'}" for c in sc['cast'])[:80],fill=(255,255,0))
    W.save(f'/tmp/sheet_{s//per:02d}.png')
print((len(D)+per-1)//per)
