# 채보 6 (2026-12-31) — map5 를 바탕으로:
#  · 보통·어려움에서 줄을 한 칸씩 옮기던 줄(왼쪽 줄 → 가운데로 쏠림, 보통 70~87% 한 줄)을 없앰
#  · 줄 고르기: 한 줄 45% 이하, 같은 줄 연속은 쉬움 2·보통/어려움 3번까지
#  · 길게 누르기·쓸기를 곡 길이에 맞춘 목표 개수로(오래 끄는 음·구절 끝부터)
#  · 연습 곡(practice): 한 박에 하나, 줄을 천천히 옮기고 길게·쓸기를 하나씩 소개
#  · 나눈 소리는 /tmp/sep2/out/htdemucs/<key>/ (곡 구간 [start, start+len] 을 잘라 나눈 것 → 노트 시간 = 구간 기준, 게임이 start 부터 틀어 맞음)
# 채보 4.0 — 음원 분리(demucs) 결과로 '실제 멜로디'를 따라가는 채보.
# 멜로디 음이 시작하는 순간에 음표, 음 높이에 따라 줄(낮음·가운데·높음), 길게 끄는 음은 롱노트,
# 드럼이 크게 치는 강박은 동시누르기, 프레이즈 끝·심벌은 위로 쓸기(플릭, d=-1).
# 사용법: python3 map6.py <key> <start> <len> [practice]
import librosa, numpy as np, json, sys, random, collections
key, S, LEN = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
PRACTICE = len(sys.argv) > 4 and sys.argv[4] == 'practice'
random.seed(key + '6')
SR, HOP = 22050, 256
D = f'/tmp/sep2/out/htdemucs/{key}/'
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
SUS = {}
TARGET = {'easy': dict(hold=(5, 7), flick=(2, 3), run=2), 'normal': dict(hold=(9, 12), flick=(4, 6), run=3), 'hard': dict(hold=(15, 22), flick=(6, 8), run=3)}
def finish(out, lv):
    T = TARGET[lv]; k = LEN / 66
    out.sort(key=lambda n: (n[0], n[1]))
    times = collections.Counter(n[0] for n in out)
    # 1) 줄 고르기 (동시누르기는 그대로)
    cnt = collections.Counter(); run_l, run_n = None, 0; last = {0: -9, 1: -9, 2: -9}
    for idx, n in enumerate(out):
        t = n[0]
        if times[t] > 1:
            cnt[n[1]] += 1; last[n[1]] = t; run_l, run_n = None, 0; continue
        tot = sum(cnt.values()) + 1
        over = (run_l == n[1] and run_n >= T['run']) or (tot > 8 and (cnt[n[1]] + 1) / tot > .45)
        if over:
            alt = [L for L in range(3) if L != n[1] and t - last[L] >= .2]
            if alt: n[1] = min(alt, key=lambda L: (cnt[L], abs(L - n[1])))
        if n[1] == run_l: run_n += 1
        else: run_l, run_n = n[1], 1
        cnt[n[1]] += 1; last[n[1]] = t
    # 2) 길게 누르기: 오래 끄는 음부터 목표 개수만큼
    want = int(round(random.uniform(*T['hold']) * k)); singles = [i for i, n in enumerate(out) if times[n[0]] == 1]
    nxt_any = lambda i: next((m[0] for m in out[i + 1:] if m[0] > out[i][0]), LEN - 1)
    nxt_same = lambda i: next((m[0] for m in out[i + 1:] if m[1] == out[i][1] and m[0] > out[i][0]), LEN - 1)
    sus = {i: SUS.get((out[i][0], i), 0) for i in singles}
    cands = sorted(singles, key=lambda i: -sus[i]); held = []
    for thr in (1.0, .7, .45):
        for i in cands:
            if len(held) >= want: break
            if i in held or sus[i] < thr * bp or out[i][0] < 2: continue
            room = (nxt_same(i) - out[i][0] - .12) if lv == 'hard' else (nxt_any(i) - out[i][0] - bp * .5)
            d = round(min(max(sus[i], bp * 1.0), room, bp * (2 if lv == 'hard' else 3)), 2)
            if d < bp * .9: continue
            if any(abs(out[h][0] - out[i][0]) < bp * 2 for h in held): continue
            held.append(i); out[i].append(d)
        if len(held) >= want: break
    # 그래도 모자라면(쉬움·보통): 오래 끄는 음 바로 뒤 1~2개를 빼서 길게 누를 자리를 만든다
    if len(held) < want and lv != 'hard':
        for i in cands:
            if len(held) >= want: break
            if i in held or sus[i] < .45 * bp or out[i][0] < 2 or len(out[i]) > 2: continue
            if any(abs(out[h][0] - out[i][0]) < bp * 2.5 for h in held): continue
            t0 = out[i][0]; end = t0 + bp * 1.5
            blk = [m for m in out if t0 < m[0] <= end + bp * .5]
            if len(blk) > 2 or any(len(m) > 2 or times[m[0]] > 1 for m in blk): continue
            for m in blk: m.append('x')
            out[i].append(round(bp * 1.5, 2)); held.append(i)
        keep = [m for m in out if 'x' not in m]
        held = [keep.index(out[h]) for h in held if out[h] in keep]; out[:] = keep
        singles = [i for i, n in enumerate(out) if times[n[0]] == 1]
    # 길게 누르는 동안 같은 줄에 오는 노트는 다른 줄로(어려움), 쉬움·보통은 위에서 빈 구간만 골랐음
    for h in held:
        t0, L, d = out[h][0], out[h][1], out[h][2]
        for m in out:
            if m is out[h] or not (t0 < m[0] <= t0 + d + .05) or m[1] != L: continue
            alt = [x for x in range(3) if x != L and not any(o[0] == m[0] and o[1] == x for o in out)]
            if alt: m[1] = random.choice(alt)
    # 3) 쓸기: 구절 끝(다음 음까지 쉼)의 단음, 6초 이상 간격
    wantf = int(round(random.uniform(*T['flick']) * k)); ts = sorted(set(n[0] for n in out)); lastf = -9; fl = 0
    ends = sorted([i for i in singles if len(out[i]) == 2 and out[i][0] > 4], key=lambda i: -((ts[ts.index(out[i][0]) + 1] if ts.index(out[i][0]) + 1 < len(ts) else LEN) - out[i][0]) * (.6 + energy(out[i][0]) * .8))
    for i in ends:
        if fl >= wantf: break
        k2 = ts.index(out[i][0]); gapn = (ts[k2 + 1] - out[i][0]) if k2 + 1 < len(ts) else 9
        if gapn < (1.0 if lv == 'hard' else 1.3) * bp: continue
        if any(len(out[j]) > 2 and out[j][2] < 0 and abs(out[j][0] - out[i][0]) < 6 for j in range(len(out))): continue
        out[i].append(-1); fl += 1
    return out
def practice():
    # 연습 곡: 박마다 하나(처음 8박은 두 박에 하나), 0→1→2→1 천천히, 12초 뒤 길게 2개, 22초 뒤 쓸기 2개
    bts = [b for b in beats if 2 <= b <= LEN - 2]; out = []; seq = [1, 0, 1, 2]
    for i, b in enumerate(bts):
        if i % 2: continue  # 두 박에 하나
        out.append([round(float(b), 3), seq[(i // 2) % len(seq)]])
    def put_hold(t_min):
        for j, n in enumerate(out):
            if n[0] >= t_min and len(n) == 2 and j + 2 < len(out):
                d = round(out[j + 2][0] - n[0] - bp * .4, 2); del out[j + 1]; n.append(d); return n[0]
    def put_flick(t_min):
        for j, n in enumerate(out):
            if n[0] >= t_min and len(n) == 2 and j + 1 < len(out):
                del out[j + 1]; n.append(-1); return n[0]
    a = put_hold(12); b = put_hold(a + 5); c = put_flick(max(22, b + 4)); put_flick(c + 5)
    return out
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
    out = []; lane = 1; prevp = None; hold_end = {0: -9, 1: -9, 2: -9}; SUS.clear()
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
        n = [t, lane]; SUS[(t, len(out))] = c['sus']
        out.append(n)
        # 동시누르기: 드럼이 아주 센 강박
        if C['chord'] and len(n) == 2 and on_beat(c['g']) and ((c.get('mode') == 'chord') or (drum_s(c['t']) > (.55 if C['chord'] == 1 else .65) and (is_down(c['g']) or C['chord'] == 2))):
            ol = [l for l in range(3) if l != lane and hold_end[l] <= t - .05 and not any(m[1] == l and abs(m[0] - t) < .24 for m in out[-6:])]
            if ol: out.append([t, random.choice(ol)])
    return finish(out, lv)
M = {lv: chart(lv) for lv in ('easy', 'normal', 'hard')}
if PRACTICE: M['easy'] = practice()
json.dump({'src': key, 'start': S, 'len': LEN, 'bpm': round(60 / bp, 1), 'v': 6, **({'practice': 1} if PRACTICE else {}), **M}, open(f'/home/claude/journey/rhythm/{key}.json', 'w'))
def info(a):
    ts = sorted(set(x[0] for x in a))
    return f"{len(a)} {len(ts) / LEN:.2f}/s 롱{sum(len(x) > 2 and x[2] > 0 for x in a)} 플릭{sum(len(x) > 2 and x[2] < 0 for x in a)} 동시{len(a) - len(ts)}"
print(key, round(60 / bp), 'bpm 멜로디', 'vocal' if mel is voc else 'other', len(cand), '음 |', ' | '.join(f'{lv} {info(M[lv])}' for lv in M))
