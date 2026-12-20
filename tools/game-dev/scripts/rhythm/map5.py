# 채보 4.0 — 음원 분리(demucs) 결과로 '실제 멜로디'를 따라가는 채보.
# 멜로디 음이 시작하는 순간에 음표, 음 높이에 따라 줄(낮음·가운데·높음), 길게 끄는 음은 롱노트,
# 드럼이 크게 치는 강박은 동시누르기, 프레이즈 끝·심벌은 위로 쓸기(플릭, d=-1).
# 사용법: python3 map4.py <key> <start> <len>   (분리된 소리는 /tmp/sep/out/htdemucs/<key>/)
import librosa, numpy as np, json, sys, random
key, S, LEN = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
random.seed(key + '5')
SR, HOP = 22050, 256
D = f'/tmp/sep/out/htdemucs/{key}/'
ld = lambda n: librosa.load(D + n + '.wav', sr=SR, mono=True)[0][: int(LEN * SR)]
voc, drm, bas, oth = ld('vocals'), ld('drums'), ld('bass'), ld('other')
mix = voc + drm + bas + oth
rms = lambda y: float(np.sqrt(np.mean(y ** 2)))
mel = voc if rms(voc) > .03 else oth
if rms(voc) > .015 and mel is oth: mel = oth + voc * .8   # 노래가 조금 있으면 함께

# 박자 격자
env_mix = librosa.onset.onset_strength(y=mix, sr=SR, hop_length=HOP)
tempo, beats = librosa.beat.beat_track(onset_envelope=env_mix, sr=SR, hop_length=HOP, units='time'); beats = np.array(beats, float)
bp = float(np.median(np.diff(beats)))
while 60 / bp > 140: beats = beats[::2]; bp *= 2
while 60 / bp < 72: beats = np.sort(np.concatenate([beats, beats[:-1] + np.diff(beats) / 2])); bp /= 2
# 16분 격자 (박 사이를 4등분, 앞뒤는 평균 박 간격으로 늘림)
b2 = np.concatenate([[beats[0] - bp * k for k in range(8, 0, -1)], beats, [beats[-1] + bp * k for k in range(1, 9)]])
grid = np.concatenate([b2[i] + (b2[i + 1] - b2[i]) * np.arange(4) / 4 for i in range(len(b2) - 1)])
gpos = np.arange(len(grid))  # 16분 번호
beat0 = 8 * 4  # beats[0] 의 16분 번호
env_d = librosa.onset.onset_strength(y=drm, sr=SR, hop_length=HOP) if rms(drm) > .01 else np.zeros_like(env_mix)
# 강박(마디 첫 박) 찾기
def at(arr, t): return float(arr[min(len(arr) - 1, max(0, int(round(t * SR / HOP))))])
off = max(range(4), key=lambda o: sum(at(env_mix, b) for b in beats[o::4]))

# 멜로디 음 시작점 + 높이
env_m = librosa.onset.onset_strength(y=mel, sr=SR, hop_length=HOP)
ons = librosa.onset.onset_detect(onset_envelope=env_m, sr=SR, hop_length=HOP, backtrack=False, units='time', delta=.04, wait=2)
f0, vf, vp = librosa.pyin(mel, fmin=70, fmax=1100, sr=SR, hop_length=HOP, frame_length=2048)
tf = librosa.times_like(f0, sr=SR, hop_length=HOP)
midi = np.where(vf, librosa.hz_to_midi(np.nan_to_num(f0, nan=1.0)), np.nan)
def pitch_at(t):
    m = midi[(tf >= t + .02) & (tf < t + .16)]; m = m[~np.isnan(m)]
    return float(np.median(m)) if len(m) else None
def sustain(t, p):  # 같은 높이(±1반음)로 얼마나 이어지나
    if p is None: return 0
    i = np.searchsorted(tf, t + .05); n = 0
    while i < len(tf) and not np.isnan(midi[i]) and abs(midi[i] - p) <= 1.2: i += 1; n += 1
    return n * HOP / SR
mx = max(env_m.max(), 1e-6)
cand = []
for t in ons:
    g = int(np.argmin(np.abs(grid - t)))
    if abs(grid[g] - t) > bp * .2: continue
    p = pitch_at(t)
    cand.append({'g': g, 't': float(grid[g]), 's': at(env_m, t) / mx, 'p': p, 'sus': sustain(t, p)})
# 같은 16분 칸에 겹치면 센 것만
byg = {}
for c in cand:
    if c['g'] not in byg or c['s'] > byg[c['g']]['s']: byg[c['g']] = c
cand = sorted(byg.values(), key=lambda c: c['g'])
dmx = max(env_d.max(), 1e-6)
def drum_s(t): return max(at(env_d, t + d) for d in (-.02, 0, .02)) / dmx
def is_down(g): return (g - beat0 - off * 4) % 16 == 0
def on_beat(g): return (g - beat0) % 4 == 0
def on_8th(g): return (g - beat0) % 2 == 0
# 박에 멜로디가 비면 드럼으로 채울 후보
drums = []
if rms(drm) > .01:
    for g in gpos:
        if not on_8th(g): continue
        t = float(grid[g]); s = drum_s(t)
        if s > .35: drums.append({'g': int(g), 't': t, 's': s * .8, 'p': None, 'sus': 0, 'dr': 1})

LV = {  # 최소 간격(16분 칸), 목표 밀도(초당), 허용 칸, 롱노트 최소 길이(박)
 'easy': dict(gap=2, dens=1.35, ok=on_8th, hold=1.25, chord=0, flick=.5),
 'normal': dict(gap=1, dens=2.2, ok=lambda g: on_8th(g) or True, hold=1.2, chord=1, flick=.85),
 'hard': dict(gap=1, dens=3.5, ok=lambda g: True, hold=1.5, chord=2, flick=1),
}
ENV = librosa.feature.rms(y=mix, hop_length=HOP)[0]; ENV = ENV / max(ENV.max(), 1e-6)
def energy(t, w=1.0):
    a = int(max(0, (t - w) * SR / HOP)); b = int(min(len(ENV), (t + w) * SR / HOP)) or 1
    return float(np.mean(ENV[a:b])) if b > a else .5
def chart(lv):
    C = LV[lv]
    pool = [c for c in cand + drums if C['ok'](c['g']) and 1.5 <= c['t'] <= LEN - 1.3]
    # 강박·박 위의 음에 가산점 → 세기 순으로 뽑되 최소 간격 지키기
    def score(c): return (c['s'] * (0.75 + random.random() * .5)) * (.6 + energy(c['t']) * .8 if lv != 'easy' else 1) + (.12 if is_down(c['g']) else .04 if on_beat(c['g']) else 0) - (.3 if c.get('dr') else 0) + (.15 if c['sus'] > bp else 0)
    pool.sort(key=score, reverse=True)
    target = int(C['dens'] * (LEN - 2.8)); taken = []; used = set()
    for c in pool:
        if len(taken) >= target: break
        if any(abs(c['g'] - u) < C['gap'] for u in used): continue
        # 16분 연타는 세 개까지만 (어려움)
        if lv == 'hard' and not on_8th(c['g']) and (c['g'] - 1 in used and c['g'] - 2 in used): continue
        if lv == 'normal' and not on_8th(c['g']) and (c['s'] < .45 or c['g'] - 1 in used or c['g'] + 1 in used): continue
        # 어려움: 4박 이상 쉼 없이 몰아치지 않게 — 직전 2박이 꽉 찼으면 한 칸 쉼
        if lv == 'hard' and sum(1 for u in used if c['g'] - 8 <= u < c['g']) >= 7: continue
        taken.append(c); used.add(c['g'])
    # 빈 마디 채우기: 멜로디가 쉬는 마디에도 쉬움 1개·보통 2개·어려움 2개는 둔다
    need = {'easy': 2, 'normal': 3, 'hard': 5}[lv]
    d0 = beat0 + off * 4
    for bs in range(d0 - 16 * 8, d0 + 16 * 200, 16):
        if bs < 0 or bs + 16 >= len(grid): continue
        if grid[bs] < 1.5 or grid[bs] > LEN - 1.3 - bp * 2: continue
        have = [u for u in used if bs <= u < bs + 16]
        if len(have) >= need: continue
        opts = sorted([c for c in pool if bs <= c['g'] < bs + 16 and c['g'] not in used], key=score, reverse=True)
        opts += [{'g': g, 't': float(grid[g]), 's': 0, 'p': None, 'sus': 0, 'dr': 1} for g in ((bs, bs + 8, bs + 4, bs + 12) + ((bs + 2, bs + 10, bs + 6, bs + 14) if lv != 'easy' else ()) + ((bs + 3, bs + 11) if lv == 'hard' else ())) if g not in used and C['ok'](g)]
        for c in opts:
            if len([u for u in used if bs <= u < bs + 16]) >= need: break
            if any(abs(c['g'] - u) < max(C['gap'], 2) for u in used): continue
            taken.append(c); used.add(c['g'])
    taken.sort(key=lambda c: c['g'])
    # 줄: 주변 4초 안에서 멜로디 높이가 낮음/가운데/높음 중 어디인지
    ps = [(c['t'], c['p']) for c in taken if c['p'] is not None]
    out = []; lane = 1; prevp = None; hold_end = {0: -9, 1: -9, 2: -9}
    for i, c in enumerate(taken):
        t, p = round(c['t'], 3), c['p']
        if p is not None:
            win = [q for (tt, q) in ps if abs(tt - t) < 4]
            lo_, hi_ = np.percentile(win, [33, 67]) if len(win) >= 3 else (p - 1, p + 1)
            want = 0 if p < lo_ - .01 else 2 if p > hi_ + .01 else 1
            if prevp is not None and want == lane and abs(p - prevp) >= 1:  # 높이가 바뀌었는데 같은 줄이면 방향대로 한 칸
                want = max(0, min(2, lane + (1 if p > prevp else -1)))
            lane = want; prevp = p
        else:
            lane = (lane + random.choice([1, 2])) % 3
        if lv != 'easy':
            ph = (c['g'] - beat0) // 32  # 2마디 단위 패턴
            modes = ['melody', 'stair', 'melody', 'trill', 'chord', 'melody', 'jack', 'stair'] if lv == 'hard' else ['melody', 'melody', 'stair', 'melody']
            mode = modes[(ph + hash(key) % 5) % len(modes)]
            prevl = out[-1][1] if out else 1; prevt = out[-1][0] if out else -9
            if mode == 'stair' and t - prevt < bp * 1.1: lane = (prevl + (1 if (ph % 2 == 0) else -1)) % 3
            elif mode == 'trill' and t - prevt < bp * 1.1: lane = 2 if prevl == 0 else 0 if prevl == 2 else random.choice([0, 2])
            elif mode == 'jack' and t - prevt < bp * 1.1 and len(out) >= 2 and out[-2][1] != prevl: lane = prevl
            c['mode'] = mode
            lane = (lane + (1 if lane < 2 else -1)) % 3
        # 롱노트가 잡고 있는 줄은 피함
        if hold_end[lane] > t - .05:
            free = [l for l in range(3) if hold_end[l] <= t - .05]
            if not free: continue
            lane = min(free, key=lambda l: abs(l - lane))
        busy = lambda L: any(m[1] == L and abs(m[0] - t) < .24 for m in out[-6:]) or hold_end[L] > t - .05
        if busy(lane):
            alt = [L for L in range(3) if not busy(L)]
            if not alt: continue
            lane = min(alt, key=lambda L: abs(L - lane))
        n = [t, lane]
        nxt = taken[i + 1]['t'] if i + 1 < len(taken) else LEN - 1
        room = (LEN - 1.3 - t) if lv == 'hard' else (nxt - t - bp * .5)
        if c['sus'] >= C['hold'] * bp and (lv == 'hard' or nxt - t >= C['hold'] * bp):
            d = round(min(c['sus'], room, bp * (2 if lv == 'hard' else 4)), 2)
            if d >= bp * .9: n.append(d); hold_end[lane] = t + d
        out.append(n)
        # 동시누르기: 드럼이 아주 센 강박
        if C['chord'] and len(n) == 2 and on_beat(c['g']) and ((c.get('mode') == 'chord') or (drum_s(c['t']) > (.55 if C['chord'] == 1 else .65) and (is_down(c['g']) or C['chord'] == 2))):
            ol = [l for l in range(3) if l != lane and hold_end[l] <= t - .05 and not any(m[1] == l and abs(m[0] - t) < .24 for m in out[-6:])]
            if ol: out.append([t, random.choice(ol)])
    # 플릭: 프레이즈 끝(다음 음까지 1.5박 이상 쉼) 단음
    times = sorted(set(n[0] for n in out)); fl = 0; lastf = -9
    for n in out:
        if len(n) != 2: continue
        same = [m for m in out if m[0] == n[0]]
        if len(same) > 1: continue
        k = times.index(n[0]); gapn = (times[k + 1] - n[0]) if k + 1 < len(times) else 9
        if n[0] > 6 and gapn >= (1.0 if lv == 'hard' else 1.5) * bp and n[0] - lastf > 6 / C['flick'] and random.random() < C['flick']:
            n.append(-1); lastf = n[0]; fl += 1
    return out
M = {lv: chart(lv) for lv in ('easy', 'normal', 'hard')}
json.dump({'src': key, 'start': S, 'len': LEN, 'bpm': round(60 / bp, 1), 'v': 5, **M}, open(f'/home/claude/journey/rhythm/{key}.json', 'w'))
def info(a):
    ts = sorted(set(x[0] for x in a))
    return f"{len(a)} {len(ts) / LEN:.2f}/s 롱{sum(len(x) > 2 and x[2] > 0 for x in a)} 플릭{sum(len(x) > 2 and x[2] < 0 for x in a)} 동시{len(a) - len(ts)}"
print(key, round(60 / bp), 'bpm 멜로디', 'vocal' if mel is voc else 'other', len(cand), '음 |', ' | '.join(f'{lv} {info(M[lv])}' for lv in M))
