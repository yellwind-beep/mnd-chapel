import json
P='/home/claude/journey/story/chapters.js'
def load():
    c=open(P).read(); st=c.index('const STORY = ')+len('const STORY = ')
    obj,end=json.JSONDecoder().raw_decode(c[st:]); return c,st,end,obj
def save(c,st,end,obj):
    open(P,'w').write(c[:st]+json.dumps(obj,ensure_ascii=False,indent=1)+c[st+end:])
def find(seq,pred):
    return next(i for i,x in enumerate(seq) if pred(x))
def talk(who,title,rounds,win,lose,need=3,key=None,adj=None,count=None):
    t={"who":who,"title":title,"need":need,"rounds":[{"say":s,"cards":c} for s,c in rounds],"win":win,"lose":lose}
    if key: t["key"]=key
    if adj: t["adj"]=adj
    if count: t["count"]=count
    return {"talk":t}
