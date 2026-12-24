import json,os
from PIL import Image
S='/home/claude/journey/spr/'
W={}
def width(ai,pose):
    k=(ai,pose)
    if k in W: return W[k]
    cand=[]
    if pose in('sit','kneel','arms'): cand.append(f'{ai}_{pose}_hd.png')
    cand+= [f'{ai}_hd.png']
    for c in cand:
        if os.path.exists(S+c):
            im=Image.open(S+c).convert('RGBA'); a=im.split()[3]; b=im.getbbox()
            # 몸통 폭: 중간 높이 줄들에서 불투명 폭의 중앙값
            px=a.load(); ws=[]
            for y in range(b[1]+int((b[3]-b[1])*.35), b[1]+int((b[3]-b[1])*.75)):
                xs=[x for x in range(b[0],b[2]) if px[x,y]>100]
                if xs: ws.append(xs[-1]-xs[0])
            ws.sort(); core=ws[len(ws)//2] if ws else b[2]-b[0]
            W[k]=(core/3,(b[2]-b[0])/3); return W[k]
    W[k]=(9,12); return W[k]
D=json.load(open('/tmp/scnA.json'))+json.load(open('/tmp/scnB.json'))
bad=[]
for sc in D:
    cs=[c for c in sc['cast'] if c['ai']]
    for i in range(len(cs)):
        for j in range(i+1,len(cs)):
            a,b=cs[i],cs[j]; wa,_=width(a['ai'],a['pose']); wb,_=width(b['ai'],b['pose'])
            ov=min(a['x']+wa/2,b['x']+wb/2)-max(a['x']-wa/2,b['x']-wb/2)
            if ov>0.3*min(wa,wb): bad.append((sc['file'],a['id'],a['x'],a['pose'],b['id'],b['x'],b['pose'],round(ov,1)))
for x in bad: print(x)
print(len(D),'scenes',len(bad),'overlaps')
