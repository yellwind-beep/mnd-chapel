# 채보 2.0 — 멜로디(음높이 윤곽)를 따라 줄을 정하고, 실제 소리가 시작되는 곳(온셋)에만 음표를 놓는다.
# 8분 격자(어려움은 16분)에 맞추고, 길게 이어지는 소리는 롱노트, 가장 센 박은 두 줄 동시.
import librosa, numpy as np, json, sys
src, key, S, LEN = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); DIV = int(sys.argv[5]) if len(sys.argv) > 5 else 1
y, sr = librosa.load(src, sr=22050, mono=True)
y = y[int(S * sr): int((S + LEN) * sr)]
hop = 256
env = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop); te = librosa.times_like(env, sr=sr, hop_length=hop)
tempo, beats = librosa.beat.beat_track(onset_envelope=env, sr=sr, hop_length=hop, units='time')
beats = np.array(beats)[::DIV] if DIV > 1 else np.array(beats)
bp = float(np.median(np.diff(beats)))
ons = librosa.onset.onset_detect(onset_envelope=env, sr=sr, hop_length=hop, units='time', backtrack=False, delta=0.04)
rms = librosa.feature.rms(y=y, hop_length=hop)[0]; tr = librosa.times_like(rms, sr=sr, hop_length=hop)
# 음높이: 멜로디 대역(200~2000Hz) 크로마 + 스펙트럼 중심을 섞은 '높낮이' 값
S_ = np.abs(librosa.stft(y, hop_length=hop)); freqs = librosa.fft_frequencies(sr=sr)
band = (freqs > 180) & (freqs < 2200)
peakf = freqs[band][np.argmax(S_[band], axis=0)]; tp = librosa.times_like(peakf, sr=sr, hop_length=hop)
def at(arr, ts, t): return float(arr[min(len(arr) - 1, np.searchsorted(ts, t))])
def strength(t): return at(env, te, t)
def pitch(t): return np.log2(max(60.0, at(peakf, tp, t + 0.04)))
def grid(t, sub):  # 가장 가까운 격자점으로
    k = np.searchsorted(beats, t); b0 = beats[max(0, k - 1)] if k > 0 else beats[0] - bp
    step = bp / sub; g = b0 + round((t - b0) / step) * step
    return g if abs(g - t) < step * .45 else t
envn = env / (np.percentile(env, 98) + 1e-9)
def build(sub, pct, mingap, chordp, holdmin, holds=True):
    thr = np.percentile(env, pct)
    cand = sorted(set(round(grid(o, sub), 3) for o in ons if strength(o) >= thr and 1.6 <= o <= LEN - 1.6))
    # 박 위의 센 소리도 놓치지 않게 (음이 없는 구간 방지): 박마다 강도 확인
    for b in beats:
        if 1.6 <= b <= LEN - 1.6 and strength(b) >= thr * .9: cand.append(round(float(b), 3))
    cand = sorted(set(cand)); notes = []; last = -9
    for t in cand:
        if t - last < mingap: continue
        notes.append(t); last = t
    out = []; lane = 1; pv = None; chordthr = np.percentile([strength(t) for t in notes], chordp) if notes else 9
    for i, t in enumerate(notes):
        ph = pitch(t)
        if pv is not None:
            d = ph - pv
            if d > .08: lane = min(2, lane + 1) if lane < 2 else 0      # 올라가면 오른쪽으로 (끝이면 처음으로 돌아 계단)
            elif d < -.08: lane = max(0, lane - 1) if lane > 0 else 2   # 내려가면 왼쪽으로
            else: lane = lane if (i % 3) else (2 - lane if lane != 1 else (0 if i % 2 else 2))  # 같은 음 반복은 같은 줄, 가끔 반대편
        pv = ph
        n = [round(t, 3), lane]
        nxt = notes[i + 1] if i + 1 < len(notes) else LEN - 1.6
        gap = nxt - t
        if holds and gap >= holdmin:
            k0 = np.searchsorted(tr, t); k1 = np.searchsorted(tr, t + gap * .8)
            seg = rms[k0:k1]
            if len(seg) and seg.min() > rms[k0] * .45: n.append(round(min(gap - .22, 2.2), 2))
        out.append(n)
        if chordp < 100 and strength(t) >= chordthr and len(n) == 2: out.append([round(t, 3), (lane + (1 if lane < 2 else -2)) % 3])
    return out
easy = build(1, 55, .62, 100, 1.4)
normal = build(2, 50, .30, 96, 1.1)
hard = build(4, 40, .17, 90, .9)
def dens(a): return round(len(set(x[0] for x in a)) / LEN, 2)
json.dump({'src': key, 'start': S, 'len': LEN, 'bpm': round(60 / bp, 1), 'easy': easy, 'normal': normal, 'hard': hard}, open(f'/home/claude/journey/rhythm/{key}.json', 'w'))
gaps = np.diff(sorted(set(x[0] for x in normal)))
print(key, 'bpm', round(60 / bp), '| easy', len(easy), dens(easy), '| normal', len(normal), dens(normal), 'holds', sum(len(x) > 2 for x in normal), 'gaps', np.round(np.percentile(gaps, [10, 50, 90]), 2), '| hard', len(hard), dens(hard))
