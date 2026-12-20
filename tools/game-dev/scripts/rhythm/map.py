import librosa, numpy as np, json, sys
src, key, S, LEN = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); DIV = int(sys.argv[5]) if len(sys.argv) > 5 else 1
y,sr=librosa.load(src,sr=22050,mono=True)
tempo,beats=librosa.beat.beat_track(y=y,sr=sr,units='time')
on_env=librosa.onset.onset_strength(y=y,sr=sr); tt=librosa.times_like(on_env,sr=sr)
on=librosa.onset.onset_detect(onset_envelope=on_env,sr=sr,units='time')
cent=librosa.feature.spectral_centroid(y=y,sr=sr)[0]; ct=librosa.times_like(cent,sr=sr)
def strength(t): return float(on_env[np.argmin(abs(tt-t))])
def lane(t):
    c=cent[np.argmin(abs(ct-t))]; return c
B=[b for b in beats if S+1.5<=b<=S+LEN-2]
cs=np.array([lane(b) for b in B]); q1,q2=np.percentile(cs,[33,66])
def L(t,prev):
    c=lane(t); l=0 if c<q1 else 1 if c<q2 else 2
    if prev is not None and l==prev: l=(l+[1,2][int(t*7)%2])%3
    return l
def build(sel, extra=False, doubles=False, pct=80):
    out=[]; prev=None
    ts=list(sel)
    if extra:
        for o in on:
            if S+1.5<=o<=S+LEN-2 and min(abs(o-b) for b in B)>0.18 and strength(o)>np.percentile(on_env,pct): ts.append(o)
    ts=sorted(ts)
    for t in ts:
        l=L(t,prev); prev=l; out.append([round(t-S,3),l])
        if doubles and strength(t)>np.percentile(on_env,93): out.append([round(t-S,3),(l+1)%3])
    return out
BA=B; B=B[::DIV]
easy=build(B[::2]); normal=build(B)
pct=80
while True:
    hard=build(B,extra=True,doubles=True,pct=pct)
    if len(hard)/LEN<=3.6 or pct>=99: break
    pct+=2
json.dump({'src':key,'start':S,'len':LEN,'bpm':round(float(tempo[0] if hasattr(tempo,'__len__') else tempo),1),'easy':easy,'normal':normal,'hard':hard},open(f'/home/claude/journey/rhythm/{key}.json','w'))
print(key,len(easy),len(normal),len(hard))
