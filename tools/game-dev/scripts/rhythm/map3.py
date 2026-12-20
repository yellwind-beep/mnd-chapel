# 채보 3.0 — 마디(4박)마다 곡의 세기에 맞는 '리듬 틀'을 골라 놓고, 실제 소리가 센 자리를 더 잘 맞는 틀을 고른다.
# 쉼표·당김음(3-3-2)·연타·롱노트·동시누르기가 섞이고, 줄은 멜로디 높낮이를 따라 계단/지그재그로 움직인다.
import librosa, numpy as np, json, sys, random
src, key, S, LEN = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
random.seed(key)
y, sr = librosa.load(src, sr=22050, mono=True); y = y[int(S * sr): int((S + LEN) * sr)]
hop = 256
env = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop); te = librosa.times_like(env, sr=sr, hop_length=hop)
tempo, beats = librosa.beat.beat_track(onset_envelope=env, sr=sr, hop_length=hop, units='time'); beats = np.array(beats, float)
bp = float(np.median(np.diff(beats)))
while 60 / bp > 140: beats = beats[::2]; bp *= 2
while 60 / bp < 72: beats = np.sort(np.concatenate([beats, beats[:-1] + np.diff(beats) / 2])); bp /= 2
rms = librosa.feature.rms(y=y, hop_length=hop)[0]; tr = librosa.times_like(rms, sr=sr, hop_length=hop)
Sx = np.abs(librosa.stft(y, hop_length=hop)); freqs = librosa.fft_frequencies(sr=sr); band = (freqs > 180) & (freqs < 2200)
peakf = freqs[band][np.argmax(Sx[band], axis=0)]
def at(arr, ts, t): return float(arr[min(len(arr) - 1, max(0, np.searchsorted(ts, t)))])
def st(t): return max(at(env, te, t + d) for d in (-.03, 0, .03))
def pitch(t): return np.log2(max(60.0, at(peakf, te, t + .05)))
# 첫 강박 찾기: 4박 묶음 시작점 가운데 세기 합이 가장 큰 쪽
off = max(range(4), key=lambda o: sum(st(b) for b in beats[o::4]))
bars = [beats[i:i + 4] for i in range(off, len(beats) - 4, 4)]
E = [float(np.mean(rms[(tr >= b[0]) & (tr < b[-1] + bp)])) for b in bars]
lo, hi = np.percentile(E, [35, 75])
T = {  # 8칸(8분음표) 마디 틀: (칸, 길이칸) — 길이칸>0 이면 롱노트
 'calm': [[(0, 4), (4, 0), (6, 0)], [(0, 0), (4, 4)], [(0, 0), (3, 0), (4, 4)], [(0, 6)], [(0, 0), (2, 0), (4, 4)], [(0, 4), (6, 0)]],
 'mid': [[(0, 0), (2, 0), (4, 0), (6, 0)], [(0, 0), (3, 0), (6, 0)], [(0, 0), (2, 0), (3, 0), (4, 0), (6, 0)], [(0, 0), (1, 0), (2, 0), (4, 3)], [(0, 0), (2, 0), (5, 0), (6, 0)], [(0, 0), (3, 0), (4, 0), (6, 0)]],
 'high': [[(0, 0), (1, 0), (2, 0), (4, 0), (5, 0), (6, 0)], [(0, 0), (2, 0), (3, 0), (4, 0), (6, 0), (7, 0)], [(0, 0), (3, 0), (4, 0), (6, 0), (7, 0)], [(0, 0), (1, 0), (2, 0), (3, 0), (4, 0), (6, 0)], [(0, 0), (2, 0), (3, 0), (5, 0), (6, 0)]],
 'fill': [[(0, 0), (2, 0), (4, 0), (5, 0), (6, 0), (7, 0)], [(0, 0), (2, 0), (3, 0), (4, 0), (5, 0), (6, 0), (7, 0)]]
}
EASY = {'calm': [[(0, 6)], [(0, 0), (4, 4)], [(0, 4), (6, 0)]], 'mid': [[(0, 0), (4, 0), (6, 0)], [(0, 0), (2, 0), (4, 0)], [(0, 0), (3, 0), (6, 0)]], 'high': [[(0, 0), (2, 0), (4, 0), (6, 0)], [(0, 0), (2, 0), (4, 0), (5, 0), (6, 0)]], 'fill': [[(0, 0), (2, 0), (4, 0), (6, 0)]]}
def slot_t(b, k, sub=8): q = bp * 4 / sub; return float(b[0] + k * q)
def chart(level):
    out = []; prevT = None; lane = 1; pv = None; dirn = 1
    for bi, b in enumerate(bars):
        if b[0] < 1.5 or b[0] + bp * 4 > LEN - 1.2: continue
        cls = 'calm' if E[bi] < lo else 'high' if E[bi] > hi else 'mid'
        if bi + 1 < len(E) and E[bi + 1] > E[bi] * 1.35 and cls != 'calm': cls = 'fill'
        if level == 'hard': cls = {'calm': 'mid', 'mid': 'high'}.get(cls, cls)
        pool = (EASY if level == 'easy' else T)[cls]
        sc = []
        for tp in pool:
            s = sum(st(slot_t(b, k)) for k, _ in tp) / len(tp)
            if tp == prevT: s *= .55
            sc.append(s * (0.85 + random.random() * .3))
        tp = pool[int(np.argmax(sc))]; prevT = tp
        seq = list(tp)
        if level == 'hard':  # 16분 꾸밈음: 센 소리가 있는 칸 뒤에 짧은 앞꾸밈
            extra = []
            for k, h in seq:
                if h == 0 and k + 1 < 8 and (k + 1) not in [x for x, _ in seq]:
                    t16 = slot_t(b, k * 2 + 1, 16)
                    if st(t16) > np.percentile(env, 55): extra.append((k + .5, 0))
            seq = sorted(seq + extra)
            seq = [(k, h if h < 4 else 2) for k, h in seq]
        run = 0
        for j, (k, h) in enumerate(seq):
            t = round(slot_t(b, k), 3); ph = pitch(t)
            consecutive = j > 0 and k - seq[j - 1][0] <= 1
            run = run + 1 if consecutive else 0
            if run >= 1:  # 연달아 오는 8분음은 한 방향 계단 → 끝에서 되돌아 지그재그
                nl = lane + dirn
                if nl < 0 or nl > 2: dirn = -dirn; nl = lane + dirn
                lane = nl
            elif pv is not None:
                d = ph - pv
                if abs(d) > .1: dirn = 1 if d > 0 else -1; nl = lane + dirn; lane = nl if 0 <= nl <= 2 else (lane - dirn)
                else: lane = (lane + random.choice([0, 1, 2])) % 3
            else: lane = random.choice([0, 1, 2])
            pv = ph
            n = [t, lane]
            if h: n.append(round(h * bp / 2 - .12, 2))
            out.append(n)
            # 동시누르기: 마디 첫 박이 아주 셀 때(보통은 4마디마다, 어려움은 더 자주)
            if level != 'easy' and k == 0 and h == 0 and ((level == 'hard' and cls in ('high', 'fill')) or (bi % 4 == 0 and cls == 'high')):
                out.append([t, (lane + 1 + random.randint(0, 1)) % 3 if True else lane])
    # 같은 시각·같은 줄 중복 제거
    seen = set(); res = []
    for n in out:
        kk = (n[0], n[1])
        if kk in seen: continue
        seen.add(kk); res.append(n)
    return res
M = {lv: chart(lv) for lv in ('easy', 'normal', 'hard')}
json.dump({'src': key, 'start': S, 'len': LEN, 'bpm': round(60 / bp, 1), **M}, open(f'/home/claude/journey/rhythm/{key}.json', 'w'))
def info(a):
    ts = sorted(set(x[0] for x in a)); g = np.diff(ts)
    return f"{len(a)}개 {len(ts) / LEN:.2f}/초 롱{sum(len(x) > 2 for x in a)} 동시{len(a) - len(ts)} 간격종류{len(set(np.round(g / (bp / 2)).astype(int)))}"
print(key, round(60 / bp), 'bpm', len(bars), '마디 |', ' | '.join(f'{lv} {info(M[lv])}' for lv in M))
