# 바구니 내리기(성벽 탈출) 배경음악 'wall' — 숫자로 직접 합성(외부 음원 없음).
# D 프리지안 도미넌트(중동 느낌) · 100BPM · 24마디(57.6초) 이음매 없는 반복.
# 사용: python3 wall.py out.wav  → ffmpeg 로 mp3
import sys, numpy as np
SR = 44100; BPM = 100; BEAT = 60 / BPM; BAR = BEAT * 4; NB = 24; L = int(NB * BAR * SR); TAIL = int(3 * SR)
rng = np.random.default_rng(7)
out = np.zeros((L + TAIL, 2))
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def put(sig, t, pan=0.0, g=1.0):
    i = int(t * SR); n = min(len(sig), len(out) - i)
    if n <= 0: return
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    out[i:i + n, 0] += sig[:n] * l * g; out[i:i + n, 1] += sig[:n] * r * g
def env(n, a, d, s=0.0, rel=None):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * (s + (1 - s) * np.exp(-t / d))
    if rel: e *= np.minimum(1, (n / SR - t) / rel)
    return e
def lp(x, fc):  # 한 극 저역 통과
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y
def pluck(f, dur, bright=.5):  # 카플러스-스트롱(우드 비슷한 뜯는 소리)
    n = int(dur * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); buf = lp(buf, 2000 + 5000 * bright)
    y = np.empty(n); idx = 0; dec = .996
    for i in range(n):
        y[i] = buf[idx]; nx = (idx + 1) % p; buf[idx] = dec * .5 * (buf[idx] + buf[nx]); idx = nx
    return y * env(n, .002, dur * .6)
def saw(f, n, det=0.0):
    t = np.arange(n) / SR; s = 0
    for d in (-det, 0, det): s = s + 2 * ((t * f * (1 + d)) % 1) - 1
    return s / 3
# --- 1. 낮은 지속음(D1+D2), 숨 쉬듯 부풀었다 줄어듦 ---
t = np.arange(L + TAIL) / SR
dr = .55 * np.sin(2 * np.pi * hz(26) * t) + .35 * np.sin(2 * np.pi * hz(38) * t + .3) + .12 * np.sin(2 * np.pi * hz(45) * t)
dr *= .5 + .25 * np.sin(2 * np.pi * t / (BAR * 2)) ** 2
out[:, 0] += dr * .32; out[:, 1] += dr * .32
# --- 2. 심장 박동(쿵-쿵), 마디마다 ---
def kick(g=1.0):
    n = int(.35 * SR); tt = np.arange(n) / SR; f = 40 + 70 * np.exp(-tt * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) * g
for b in range(NB):
    put(kick(1), b * BAR); put(kick(.7), b * BAR + BEAT * .62)
    if 8 <= b < 20: put(kick(.55), b * BAR + BEAT * 2); put(kick(.4), b * BAR + BEAT * 2.62)
# --- 3. 발소리 같은 짧은 틱(뒷박), 프레임 드럼 ---
def tick(g, f=5000):
    n = int(.06 * SR); x = rng.uniform(-1, 1, n); x = x - lp(x, f); return x * np.exp(-np.arange(n) / SR * 70) * g
def tom(g, f0=110):
    n = int(.4 * SR); tt = np.arange(n) / SR; f = f0 * (1 + .5 * np.exp(-tt * 25)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * lp(rng.uniform(-1, 1, n), 900)
    return x * np.exp(-tt * 10) * g
for b in range(NB):
    for k in range(8):
        if k % 2 == 1: put(tick(.15 if b >= 4 else .09), b * BAR + k * BEAT / 2, pan=.4 if k % 4 == 1 else -.4)
    if 4 <= b < 22 and b % 2 == 1: put(tom(.35, 98), b * BAR + BEAT * 3.5, -.2); put(tom(.28, 82), b * BAR + BEAT * 3.75, .2)
# --- 4. 뜯는 소리 오스티나토(8분음표), D 프리지안 도미넌트 ---
OST = [[50, 50, 51, 50, 54, 50, 51, 50], [50, 50, 51, 50, 55, 54, 51, 50], [50, 50, 51, 50, 54, 50, 51, 49], [50, 57, 55, 54, 51, 50, 51, 50]]
for b in range(4, 22):
    pat = OST[b % 4]
    for k, m in enumerate(pat):
        g = .32 if k % 2 == 0 else .22
        if b >= 20: g *= (22 - b) / 2.5
        put(pluck(hz(m), .5, .35 + .1 * (k == 0)), b * BAR + k * BEAT / 2, pan=-.25, g=g)
# --- 5. 현악 같은 화음(느리게 들어옴): Dm · B♭ · Gm · A(긴장) ---
CH = [[50, 53, 57], [46, 50, 53], [43, 50, 55], [45, 49, 52]]
for b in range(8, 22, 2):
    ch = CH[(b // 2) % 4]; n = int(BAR * 2 * SR) + int(.8 * SR)
    for m in ch:
        s = saw(hz(m), n, .004); s = lp(s, 900); s *= env(n, 1.1, 99, 1, .8)
        put(s, b * BAR, pan=-.5 + .5 * ch.index(m), g=.11 if b < 20 else .07)
# --- 6. 우드 선율(가끔, 구간 가운데) ---
MEL = [(12, 0, 62, 1), (12, 1.5, 63, .5), (12, 2, 66, 1.5), (13, 0, 67, 1), (13, 1, 66, .5), (13, 1.5, 63, .5), (13, 2, 62, 2),
       (16, 0, 69, 1), (16, 1, 70, .5), (16, 1.5, 69, .5), (16, 2, 67, 1), (16, 3, 66, 1), (17, 0, 63, 1.5), (17, 1.5, 66, .5), (17, 2, 62, 2),
       (18, 0, 62, .5), (18, .5, 63, .5), (18, 1, 66, .5), (18, 1.5, 67, .5), (18, 2, 69, 1), (18, 3, 70, 1), (19, 0, 69, 3)]
for b, bt, m, d in MEL:
    put(pluck(hz(m), d * BEAT + .6, .7), b * BAR + bt * BEAT, pan=.3, g=.3)
    put(pluck(hz(m) * 1.003, d * BEAT + .6, .5), b * BAR + bt * BEAT + .012, pan=.45, g=.12)
# --- 7. 구간 사이 숨 들이쉬는 소리(커지는 바람) ---
for b in (4, 8, 12, 16, 20):
    n = int(BAR * SR); x = rng.uniform(-1, 1, n); x = lp(x, 1800) - lp(x, 300); e = (np.arange(n) / n) ** 3
    put(x * e * .5, (b - 1) * BAR, 0)
# --- 리버브(합성 잔향) ---
ir_n = int(1.8 * SR); ir = rng.uniform(-1, 1, ir_n) * np.exp(-np.arange(ir_n) / SR * 3.2); ir[0] = 0
def conv(x):
    N = 1 << int(np.ceil(np.log2(len(x) + ir_n))); return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[:len(x)]
wet = np.stack([conv(out[:, 0]), conv(out[:, 1])], 1); wet /= np.max(np.abs(wet)) + 1e-9
out = out / (np.max(np.abs(out)) + 1e-9) + wet * .18
# --- 이음매: 끝에 넘친 꼬리를 앞에 더해 반복이 끊기지 않게 ---
loop = out[:L].copy(); loop[:TAIL] += out[L:L + TAIL]
fade = int(.02 * SR); loop[-fade:] *= np.linspace(1, .98, fade)[:, None]
from scipy.signal import butter, sosfiltfilt
loop = sosfiltfilt(butter(4, 7000, 'low', fs=SR, output='sos'), loop, axis=0)  # 귀에 거슬리는 높은 소리 줄이기
loop /= np.max(np.abs(loop)) * 1.12
n = int(.012 * SR); r = np.linspace(0, 1, n)[:, None]; loop[-n:] = loop[-n:] * (1 - r) + loop[:1] * r  # 끝을 처음 소리에 이어 붙임(딸깍 소리 없음)
import wave
w = wave.open(sys.argv[1] if len(sys.argv) > 1 else 'wall.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(loop, -1, 1) * 32767).astype('<i2').tobytes()); w.close(); print('ok', len(loop) / SR)
