import json,sys,collections,numpy as np,librosa
for name in sys.argv[1:]:
    d=json.load(open(f'/home/claude/journey/rhythm/{name}.json')); L=d['len']; st=d['start']
    y,sr=librosa.load(f'/home/claude/journey/audio/{name}.mp3',sr=22050,offset=st,duration=L); on=librosa.onset.onset_detect(y=y,sr=sr,units='time')
    row=[f"{name} {L:.0f}s"]
    for k in ['easy','normal','hard']:
        a=d[k]; c=collections.Counter(n[1] for n in a); top=max(c.values())/len(a)
        run=mx=0; pl=None
        for n in sorted(a):
            run = run+1 if n[1]==pl else 1; pl=n[1]; mx=max(mx,run)
        ts=np.array(sorted(set(n[0] for n in a))); dd=np.array([np.min(np.abs(on-t)) for t in ts])
        lv=max(1,min(12,round(len(ts)/L*3+sum(1 for n in a if len(n)>2 and n[2])/L*4+(len(a)-len(ts))/L*6)))
        row.append(f"{k} Lv{lv} {len(a)}개 쏠림{top:.0%} 연속{mx} 길게{sum(1 for n in a if len(n)>2 and n[2]>0)} 쓸기{sum(1 for n in a if len(n)>2 and n[2]<0)} 소리맞음{np.mean(dd<.035):.0%}")
    print(' | '.join(row))
